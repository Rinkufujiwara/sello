"""Try a few voices on one sentence (ElevenLabs). Key from ELEVENLABS_API_KEY, never printed."""
import json, os, subprocess, sys, urllib.request, urllib.error
KEY = os.environ["ELEVENLABS_API_KEY"]
OUT = os.path.join(os.path.dirname(__file__), "out", "voicetest")
TEXT = "TIEは、入国から1か月以内に、住む県の警察で申請します。まず、外国人向けの予約サイトを開きます。"
for name, vid in [a.split("=") for a in sys.argv[1:]]:
    body = json.dumps({"text": TEXT, "model_id": "eleven_multilingual_v2", "voice_settings": {"stability": 0.5, "similarity_boost": 0.8, "speed": 1.15}}).encode()
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=mp3_44100_128", data=body, headers={"xi-api-key": KEY, "Content-Type": "application/json"})
    path = os.path.join(OUT, f"{name}.mp3")
    try:
        open(path, "wb").write(urllib.request.urlopen(req, timeout=120).read())
    except urllib.error.HTTPError as e:
        print(name, "ERR", e.code, e.read()[:250].decode(errors="replace")); continue
    d = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path], capture_output=True, text=True).stdout.strip()
    v = subprocess.run(["ffmpeg", "-i", path, "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
    mx = [l.split("max_volume:")[1].strip() for l in v.splitlines() if "max_volume" in l]
    print(name, d, "s", mx)
