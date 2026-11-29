"""Render a walk-through video: narration (edge-tts) → timeline → frames (Playwright, seek(t)) → mp4 (ffmpeg).

    python video/render.py video/es-tie.json            # → video/out/es-tie.mp4 and public/videos/es-tie.mp4
    python video/render.py video/es-tie.json --still 12 # one frame at 12 s, for checking the look

The stage is served from this folder over a local http server, so the page loads its modules normally.
"""
import asyncio, hashlib, http.server, json, os, shutil, subprocess, sys, threading
from functools import partial

import edge_tts
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out")
FPS = 25
PORT = 8861


def serve():
    h = partial(http.server.SimpleHTTPRequestHandler, directory=HERE)
    http.server.ThreadingHTTPServer.allow_reuse_address = True
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), h)
    srv.RequestHandlerClass.log_message = lambda *a: None
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def duration(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path], capture_output=True, text=True)
    return float(r.stdout.strip())


def eleven(text, path, voice_id, speed, model):
    """ElevenLabs text-to-speech. The key comes from ELEVENLABS_API_KEY (set by the user; never printed)."""
    import urllib.request
    key = os.environ.get("ELEVENLABS_API_KEY")
    if not key:
        raise SystemExit("ELEVENLABS_API_KEY is not set")
    body = json.dumps({"text": text, "model_id": model,
                       "voice_settings": {"stability": 0.5, "similarity_boost": 0.8, "speed": speed}}).encode()
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}?output_format=mp3_44100_128",
                                 data=body, headers={"xi-api-key": key, "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=120) as r:
        open(path, "wb").write(r.read())


async def tts(text, cfg):
    """cfg: {"tts": "elevenlabs", "voice_id", "speed", "model", "tempo"} or {"tts": "edge", "voice", "rate"}."""
    os.makedirs(os.path.join(OUT, "tts"), exist_ok=True)
    tag = json.dumps(cfg, sort_keys=True)
    key = hashlib.sha1(f"{tag}|{text}".encode()).hexdigest()[:16]
    path = os.path.join(OUT, "tts", f"{key}.mp3")
    if not os.path.exists(path):
        if cfg.get("tts") == "elevenlabs":
            await asyncio.to_thread(eleven, text, path, cfg["voice_id"], cfg.get("speed", 1.15), cfg.get("model", "eleven_multilingual_v2"))
        else:
            await edge_tts.Communicate(text, cfg.get("voice", "ja-JP-NanamiNeural"), rate=cfg.get("rate", "+12%")).save(path)
    # trim leading and trailing silence, so the pauses are ours to set; "tempo" speeds the clip up afterwards,
    # keeping the pitch (eleven_v3 hardly follows its own speed setting)
    tempo = float(cfg.get("tempo", 1.0))
    trimmed = path.replace(".mp3", ".trim.mp3" if tempo == 1.0 else f".trim-{tempo:g}.mp3")
    if not os.path.exists(trimmed):
        af = "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,areverse"
        if tempo != 1.0:
            af += f",atempo={tempo:g}"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", path, "-af", af, trimmed], check=True)
    return trimmed, duration(trimmed)


async def main(script_path, still=None):
    script = json.load(open(script_path, encoding="utf-8"))
    cfg = script.get("voice", {"tts": "edge"})
    # 1. narration and timing
    clips, t = [], 0.0
    for seg in [script["title"], *script["steps"], script["end"]]:
        path, d = await tts(seg["say"], cfg)
        seg["_audio"], seg["_adur"] = path, d
    srv = serve()
    async with async_playwright() as p:
        b = await p.chromium.launch()
        page = await b.new_page(viewport={"width": 1920, "height": 1080})
        await page.goto(f"http://127.0.0.1:{PORT}/stage.html")
        await page.wait_for_function("typeof window.seek === 'function'")
        await page.evaluate("document.fonts.ready")
        # step length = narration + breathing room, or the actions if they take longer
        lens = await page.evaluate("""steps => import('./stage.js').then(m => steps.map(s => m.actionsLength(s.actions)))""", script["steps"])
        GAP = script.get("gap", 0.45)          # silence after each sentence
        script["title"]["dur"] = script["title"]["_adur"] + 0.25 + 0.8
        for s, L in zip(script["steps"], lens):
            s["dur"] = max(s["_adur"] + 0.25 + GAP, L + 0.6)
            s["text"] = s["say"]
        script["end"]["dur"] = script["end"]["_adur"] + 1.5
        await page.evaluate("s => window.load(s)", script)  # awaits the extra scenes file, if any
        total = script["title"]["dur"] + sum(s["dur"] for s in script["steps"]) + script["end"]["dur"]
        name = script["id"]
        if still is not None:
            await page.evaluate("t => window.seek(t)", float(still))
            path = os.path.join(OUT, f"{name}-still-{still}.png")
            await page.screenshot(path=path)
            print(path, f"total {total:.1f}s")
            await b.close(); srv.shutdown(); return
        # 2. frames
        fdir = os.path.join(OUT, f"{name}-frames")
        shutil.rmtree(fdir, ignore_errors=True); os.makedirs(fdir)
        n = int(total * FPS)
        for i in range(n):
            await page.evaluate("t => window.seek(t)", i / FPS)
            await page.screenshot(path=os.path.join(fdir, f"{i:05d}.jpg"), type="jpeg", quality=92)
            if i % 250 == 0:
                print(f"frame {i}/{n}", flush=True)
        await b.close()
    srv.shutdown()
    # 3. audio track: each narration at its segment start
    starts, at = [], 0.0
    for seg in [script["title"], *script["steps"], script["end"]]:
        starts.append((seg["_audio"], at + 0.25)); at += seg["dur"]
    inputs, filt = [], []
    for k, (a, s) in enumerate(starts):
        inputs += ["-i", a]
        filt.append(f"[{k}:a]adelay={int(s * 1000)}|{int(s * 1000)}[a{k}]")
    filt.append("".join(f"[a{k}]" for k in range(len(starts))) + f"amix=inputs={len(starts)}:normalize=0,apad=whole_dur={total}[out]")
    audio = os.path.join(OUT, f"{name}.m4a")
    subprocess.run(["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex", ";".join(filt), "-map", "[out]", "-c:a", "aac", "-b:a", "128k", "-t", f"{total}", audio], check=True)
    # 4. video
    mp4 = os.path.join(OUT, f"{name}.mp4")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-framerate", str(FPS), "-i", os.path.join(fdir, "%05d.jpg"), "-i", audio,
                    "-c:v", "libx264", "-preset", "slow", "-crf", "23", "-pix_fmt", "yuv420p", "-c:a", "copy", "-shortest", "-movflags", "+faststart", mp4], check=True)
    # videos stay in out/ until the user approves them; --publish copies into public/videos (the next deploy serves it)
    if "--publish" in sys.argv:
        dest = os.path.join(HERE, "..", "public", "videos"); os.makedirs(dest, exist_ok=True)
        shutil.copy(mp4, os.path.join(dest, f"{name}.mp4"))
    print(mp4, f"{total:.1f}s", f"{os.path.getsize(mp4) / 1e6:.1f} MB")


if __name__ == "__main__":
    still = float(sys.argv[sys.argv.index("--still") + 1]) if "--still" in sys.argv else None
    asyncio.run(main(sys.argv[1], still))
