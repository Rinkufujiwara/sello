"""List ElevenLabs voices that suit Japanese female narration (premade + the user's library).
Needs ELEVENLABS_API_KEY (set by the user; never printed)."""
import json, os, urllib.request, urllib.error
KEY = os.environ["ELEVENLABS_API_KEY"]
def get(url):
    try:
        return json.load(urllib.request.urlopen(urllib.request.Request(url, headers={"xi-api-key": KEY}), timeout=60))
    except urllib.error.HTTPError as e:
        print("ERR", url.split("?")[0], e.code, e.read()[:300].decode(errors="replace")); return {}
mine = get("https://api.elevenlabs.io/v1/voices").get("voices", [])
for v in mine:
    lab = v.get("labels") or {}
    if lab.get("gender") == "female":
        print("mine", v["voice_id"], v["name"], lab.get("accent"), lab.get("language"), lab.get("use_case"))
shared = get("https://api.elevenlabs.io/v1/shared-voices?page_size=30&language=ja&gender=female&sort=usage_character_count_1y").get("voices", [])
for v in shared:
    print("shared", v["voice_id"], v.get("name"), v.get("accent"), v.get("use_case"), v.get("descriptive"), v.get("public_owner_id", "")[:8])
