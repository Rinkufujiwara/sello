"""Write a WebVTT caption track for each published video, word for word from its narration.

    python video/build_captions.py        # → public/videos/<id>.vtt for every video/<id>.json whose mp4 is published

The timing is the one render.py uses (each sentence starts 0.25 s into its segment; a step lasts its narration plus
a pause, or its on-screen actions if they take longer), so the captions line up with the published video.
It only reads narration already in video/out/tts: it never calls a speech service (that would cost money and
could change the timing). A video whose narration is not cached is skipped and reported.
"""
import asyncio, glob, json, os, subprocess, sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import render  # noqa: E402

from playwright.async_api import async_playwright  # noqa: E402

HERE = render.HERE
PUB = os.path.join(HERE, "..", "public", "videos")


def no_tts(*a, **k):
    raise RuntimeError("narration not cached")


render.eleven = no_tts
render.edge_tts.Communicate = no_tts


RATE = 8000


def pcm(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(RATE), "-f", "s16le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32)


def find(track, clip, lo, hi):
    """Where the clip starts in the track, searching [lo, hi) seconds (cross-correlation by FFT)."""
    a, b = int(lo * RATE), min(len(track), int(hi * RATE) + len(clip))
    seg = track[a:b]
    if len(seg) < len(clip):
        return None
    n = 1 << (len(seg) + len(clip)).bit_length()
    c = np.fft.irfft(np.fft.rfft(seg, n) * np.conj(np.fft.rfft(clip, n)), n)[: len(seg) - len(clip) + 1]
    k = int(np.argmax(c))
    score = c[k] / (np.linalg.norm(clip) * np.linalg.norm(seg[k:k + len(clip)]) + 1e-9)
    return a / RATE + k / RATE, float(score)


def align(name, segs):
    """Start of each narration clip in the published video's audio, found by matching the clip itself.
    Used when the published video was rendered before its scenes changed, so the computed timing is off."""
    track = pcm(os.path.join(PUB, f"{name}.mp4"))
    at, out = 0.0, []
    for s in segs:
        hit = find(track, pcm(s["_audio"]), at, at + 60)
        if not hit or hit[1] < 0.6:
            raise RuntimeError(f"narration not found in the video at {at:.1f}s")
        out.append(hit[0]); at = hit[0] + s["_adur"]
    return out


def ts(t):
    h, r = divmod(t, 3600)
    m, s = divmod(r, 60)
    return f"{int(h):02d}:{int(m):02d}:{s:06.3f}"


def cues(text, start, end):
    """Split long narration at sentence ends so a cue stays short; share the time by length."""
    parts = [p for p in (text.replace("。", "。\n").split("\n")) if p.strip()]
    total = sum(len(p) for p in parts) or 1
    out, t = [], start
    for p in parts:
        d = (end - start) * len(p) / total
        out.append((t, t + d, p.strip()))
        t += d
    return out


async def one(page, path):
    script = json.load(open(path, encoding="utf-8"))
    name = script["id"]
    if not os.path.exists(os.path.join(PUB, f"{name}.mp4")):
        return None
    cfg = script.get("voice", {"tts": "edge"})
    for seg in [script["title"], *script["steps"], script["end"]]:
        seg["_audio"], seg["_adur"] = await render.tts(seg["say"], cfg)
    await page.reload(); await page.wait_for_function("typeof window.seek === 'function'")
    lens = await page.evaluate("""steps => import('./stage.js').then(m => steps.map(s => m.actionsLength(s.actions)))""", script["steps"])
    GAP = script.get("gap", 0.45)
    script["title"]["dur"] = script["title"]["_adur"] + 0.25 + 0.8
    for s, L in zip(script["steps"], lens):
        s["dur"] = max(s["_adur"] + 0.25 + GAP, L + 0.6)
    script["end"]["dur"] = script["end"]["_adur"] + 1.5
    segs = [script["title"], *script["steps"], script["end"]]
    starts, at = [], 0.0
    for seg in segs:
        starts.append(at + 0.25); at += seg["dur"]
    real = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                 os.path.join(PUB, f"{name}.mp4")], capture_output=True, text=True).stdout)
    if abs(real - at) > 0.3 or "--align" in sys.argv:
        starts = align(name, segs)
    lines = ["WEBVTT", ""]
    for seg, a in zip(segs, starts):
        for s, e, text in cues(seg["say"], a, a + seg["_adur"]):
            lines += [f"{ts(s)} --> {ts(e)}", text, ""]
    open(os.path.join(PUB, f"{name}.vtt"), "w", encoding="utf-8", newline="\n").write("\n".join(lines))
    return name


async def main():
    srv = render.serve()
    done, skipped = [], []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        page = await b.new_page()
        await page.goto(f"http://127.0.0.1:{render.PORT}/stage.html")
        await page.wait_for_function("typeof window.seek === 'function'")
        for path in sorted(glob.glob(os.path.join(HERE, "*.json"))):
            try:
                n = await one(page, path)
                if n:
                    done.append(n)
            except RuntimeError as e:
                skipped.append(f"{os.path.basename(path)}: {e}")
            except (KeyError, TypeError):
                pass  # not a video script
        await b.close()
    srv.shutdown()
    print("captions:", len(done), " ".join(done))
    if skipped:
        print("skipped:", *skipped, sep="\n  ")


if __name__ == "__main__":
    asyncio.run(main())
