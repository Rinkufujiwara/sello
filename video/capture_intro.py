"""Capture the real Sello screens for the introduction video, with the boxes of the things the cursor points at.

    python video/capture_intro.py            # → video/shots/intro-*.png and video/scenes-intro.js

Unlike the walk-throughs of official sites (scenes.js, redrawn), the introduction shows Sello itself, so each scene
is a real screenshot of the live site at the stage's page size (1280 px wide, shown at ×1.375). Invisible boxes are
laid over each picture where the buttons really are, so the script's move / click / hl actions work as usual.
A fresh browser is used, with the site's own sample person (例で試す); nobody's real answers are involved.
"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
SHOTS = os.path.join(HERE, "shots")
URL = "https://sello-b1z.pages.dev/"
W, H, SCALE = 1280, 566, 1.375   # the stage shows 1280 css px across 1760 px, and 566 css px down

scenes = {}


async def shot(page, name, spots, *, full=False):
    """Screenshot the page and record the box (css px, page coordinates) of each named locator."""
    await page.wait_for_timeout(700)
    path = os.path.join(SHOTS, f"intro-{name}.png")
    await page.screenshot(path=path, full_page=full)
    boxes = {}
    for key, loc in spots.items():
        b = None
        for k in range(await loc.count()):   # the first visible match
            b = await loc.nth(k).bounding_box()
            if b and b["width"] > 0: break
        if not b:
            print(f"  ! {name}: {key} not found", flush=True); continue
        sy = await page.evaluate("scrollY")
        boxes[key] = [round(b["x"]), round(b["y"] + (sy if full else 0)), round(b["width"]), round(b["height"])]
    h = await page.evaluate("document.documentElement.scrollHeight") if full else H
    scenes[name] = {"img": f"shots/intro-{name}.png", "h": h, "boxes": boxes}
    print(f"{name}: {len(boxes)} boxes, h={h}", flush=True)


async def main():
    os.makedirs(SHOTS, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        page = await b.new_page(viewport={"width": W, "height": H}, device_scale_factor=SCALE)
        page.on("dialog", lambda d: asyncio.ensure_future(d.accept()))  # the sample button asks before replacing answers
        await page.goto(URL); await page.wait_for_timeout(1200)
        T = lambda t: page.get_by_text(t, exact=True)
        # 0. first use: how to keep the answers (passphrase, or nothing kept)
        await page.evaluate("document.activeElement && document.activeElement.blur()")
        await shot(page, "gate", {"lock": page.get_by_role("button", name="合言葉で鍵をかけて、この端末に保存"),
                                  "session": page.get_by_role("button", name="保存しない（タブを閉じると消える）"),
                                  "notes": page.locator(".gate-notes")})
        await page.get_by_role("button", name="保存しない（タブを閉じると消える）").click(); await page.wait_for_timeout(600)

        # 1. where and why: the country box narrows as you type
        await shot(page, "start", {"country": page.get_by_placeholder("入力して絞り込む", exact=False)})
        box = page.get_by_placeholder("入力して絞り込む", exact=False)
        await box.click(); await box.type("すぺ", delay=80)
        await shot(page, "typed", {"country": box, "spain": page.locator("#a2ui-1-list-0")})
        await page.locator("#a2ui-1-list-0").click()
        for t in ["18歳以上", "有効なものがある"]:
            await T(t).first.click()
        await shot(page, "answered", {"adult": T("18歳以上"), "pp": T("有効なものがある"),
                                      "next": page.get_by_role("button", name="次へ")})
        # 2. the plan card
        await page.get_by_role("button", name="次へ").click(); await page.wait_for_timeout(900)
        await page.get_by_placeholder("数字で").fill("10")
        await T("しない").first.click(); await T("東京の大使館").first.click()
        await shot(page, "plan", {"card": page.locator(".card").first, "months": page.get_by_placeholder("数字で"),
                                  "tokyo": T("東京の大使館"), "later": page.get_by_role("button", name="あとで書く"),
                                  "next": page.get_by_role("button", name="次へ")})

        # the rest uses the site's sample person
        await page.get_by_text("例で試す").first.click(); await page.wait_for_timeout(1200)
        # 3. overview
        await page.get_by_text("全体図", exact=True).first.click()
        await shot(page, "overview", {"visa": page.get_by_text("留学ビザ", exact=True), "visa_short": page.get_by_text("授業の2か月前までに", exact=False),
                                      "phase": page.get_by_text("出発の前", exact=True), "form_row": page.get_by_text("ビザ申請書", exact=True),
                                      "docs": page.locator("aside, .side, #docs").first,
                                      "visa_card": page.get_by_text("スペインのビザ申請書", exact=True),
                                      "pdf": page.get_by_role("button", name="PDF")}, full=True)
        # 4. steps and sources
        await page.get_by_text("手順と根拠", exact=True).first.click()
        await shot(page, "sources", {"steps": page.locator("main ol, ol").first, "link1": page.get_by_text("↗", exact=True),
                                     "official": page.get_by_text("公式ページ", exact=True)}, full=True)
        # 5. the check catches a passport that runs out before the stay ends (Spain: valid for the whole stay)
        await page.evaluate("""() => { const s = JSON.parse(sessionStorage.getItem('sello.v3s')); s.answers.pp_expiry = '2028-01-31';
                                       sessionStorage.setItem('sello.v3s', JSON.stringify(s)); }""")
        await page.reload(); await page.wait_for_timeout(1200)
        await page.get_by_role("tab", name="チェック").or_(page.locator("button, a", has_text="チェック")).first.click()
        await shot(page, "check", {"finding": page.get_by_text("パスポートの満了日", exact=False), "fix": page.get_by_role("button", name="直す"),
                                   "src": page.get_by_text("根拠", exact=False)})
        print("CHECK TEXT:", (await page.inner_text("body"))[:700].replace("\n", " | "), flush=True)
        # 6. the answers stay on this device (back to the sample's own passport date, on the clean overview)
        await page.evaluate("""() => { const s = JSON.parse(sessionStorage.getItem('sello.v3s')); s.answers.pp_expiry = '2032-03-01';
                                       sessionStorage.setItem('sello.v3s', JSON.stringify(s)); }""")
        await page.reload(); await page.wait_for_timeout(1200)
        await page.get_by_text("全体図", exact=True).first.click()
        await shot(page, "private", {"note": page.get_by_text("答えはこの端末の外に送りません", exact=False)})
        await b.close()

    # scenes file: each picture with its invisible boxes; the stage scales the page ×1.375
    lines = ["// Generated by capture_intro.py: real screenshots of the live Sello site, with the boxes the cursor uses.",
             "// The badge text is replaced here, since these are Sello's own screens, not redrawn official sites.",
             "const BADGE = '<style>#badge{font-size:0}#badge::after{content:\"Sello の実際の画面です\";font-size:18px}</style>';",
             "const pic = (img, h, boxes) => `${BADGE}<div style=\"position:relative;width:1280px;height:${h}px\"><img src=\"${img}\" style=\"width:1280px;display:block\">${Object.entries(boxes).map(([id, [x, y, w, hh]]) => `<div id=\"${id}\" style=\"position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${hh}px\"></div>`).join('')}</div>`;",
             "export const SCENES = {"]
    for name, s in scenes.items():
        lines.append(f"  intro_{name}: {{ url: 'https://sello-b1z.pages.dev/', html: () => pic('{s['img']}', {s['h']}, {json.dumps(s['boxes'])}) }},")
    lines.append("};")
    open(os.path.join(HERE, "scenes-intro.js"), "w", encoding="utf-8").write("\n".join(lines) + "\n")
    print("wrote scenes-intro.js")

asyncio.run(main())
