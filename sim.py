#!/usr/bin/env python3
"""Headless play simulation + screenshots for sand-sword-rpg at 390x844.
Usage: sim.py <prefix>   (prefix e.g. before / after)"""
import sys, os, json
from playwright.sync_api import sync_playwright

PREFIX = sys.argv[1] if len(sys.argv) > 1 else "sim"
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "screenshots")
os.makedirs(OUT, exist_ok=True)
errors = []

with sync_playwright() as pw:
    b = pw.chromium.launch(
        executable_path=os.path.expanduser(
            "~/.cache/ms-playwright/chromium-1260/chrome-linux64/chrome"),
        args=["--autoplay-policy=no-user-gesture-required", "--no-sandbox"])
    pg = b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                    is_mobile=True, has_touch=True)
    pg.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type == "error" else None)
    pg.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
    pg.goto("file://" + os.path.join(HERE, "index.html"))
    pg.wait_for_timeout(1200)
    ready = pg.evaluate("window.__ready===1")
    pg.screenshot(path=f"{OUT}/{PREFIX}-1-title.png")
    # new game flow
    pg.get_by_text("لعبة جديدة").click(); pg.wait_for_timeout(400)
    pg.screenshot(path=f"{OUT}/{PREFIX}-2-class.png")
    pg.get_by_text("ابدأ الرحلة").click(); pg.wait_for_timeout(400)
    pg.get_by_text("يلا نبدأ").click(); pg.wait_for_timeout(600)
    pg.screenshot(path=f"{OUT}/{PREFIX}-3-village.png")
    # walk east then south (human pace)
    pg.keyboard.down("d"); pg.wait_for_timeout(1400); pg.keyboard.up("d")
    pg.keyboard.down("s"); pg.wait_for_timeout(900)
    pg.screenshot(path=f"{OUT}/{PREFIX}-4-walk.png")
    pg.keyboard.up("s"); pg.wait_for_timeout(300)
    pos1 = pg.evaluate("[P.x,P.y,S.hp,S.gold]")
    # teleport to a desert tile with a scorpion nearby, screenshot desert
    spot = pg.evaluate("""()=>{for(let y=8;y<H-8;y++)for(let x=8;x<W-8;x++){
      if(tile[idx(x,y)]===T.DESERT&&tile[idx(x+2,y)]===T.DESERT&&tile[idx(x,y+2)]===T.DESERT)
        return[x+.5,y+.5]}return[48.5,51.5]}""")
    pg.evaluate(f"graceUntil=performance.now()+1e9;P.x={spot[0]};P.y={spot[1]};S.time=300;S.wx='clear'")
    pg.wait_for_timeout(700)
    pg.screenshot(path=f"{OUT}/{PREFIX}-5-desert.png")
    # walk in desert (walk-cycle / dust check)
    pg.keyboard.down("d"); pg.wait_for_timeout(1000)
    pg.screenshot(path=f"{OUT}/{PREFIX}-6-desert-walk.png")
    pg.keyboard.up("d")
    # ruins / oasis views
    pg.evaluate("P.x=POI.ruins.x+.5;P.y=POI.ruins.y+4.5"); pg.wait_for_timeout(600)
    pg.screenshot(path=f"{OUT}/{PREFIX}-7-ruins.png")
    pg.evaluate("P.x=POI.oasis.x+.5;P.y=POI.oasis.y+4.5"); pg.wait_for_timeout(600)
    pg.screenshot(path=f"{OUT}/{PREFIX}-8-oasis.png")
    pg.evaluate("P.x=POI.port.x+.5;P.y=POI.port.y+4.5"); pg.wait_for_timeout(600)
    pg.screenshot(path=f"{OUT}/{PREFIX}-8b-port.png")
    pg.evaluate("P.x=48.5;P.y=52.5;S.time=1500"); pg.wait_for_timeout(600)
    pg.screenshot(path=f"{OUT}/{PREFIX}-8c-night.png")
    pg.evaluate("S.time=300")
    # battle: scorpion, then attack twice
    pg.evaluate("graceUntil=0;P.x=48.5;P.y=54.5;startBattle({i:9991,id:'scorpion',lvl:2,x:P.x+1,y:P.y,boss:0})")
    pg.wait_for_timeout(600)
    pg.screenshot(path=f"{OUT}/{PREFIX}-9-battle.png")
    pg.get_by_text("هجوم").first.click(); pg.wait_for_timeout(210)
    pg.screenshot(path=f"{OUT}/{PREFIX}-10a-battle-swing.png")
    pg.wait_for_timeout(1400)
    pg.screenshot(path=f"{OUT}/{PREFIX}-10-battle-atk.png")
    bstate = pg.evaluate("({busy:B?B.busy:null,enHp:B?B.en.hp:null,myHp:S.hp,modal:MODAL})")
    # flee / close battle, save + reload persistence check
    pg.evaluate("if(B){B.over=true;B=null}closeModal();save()")
    saved = pg.evaluate("!!localStorage.getItem('sandsword_v1')")
    pg.reload(); pg.wait_for_timeout(1000)
    pg.get_by_text("متابعة اللعب").click(); pg.wait_for_timeout(700)
    pg.screenshot(path=f"{OUT}/{PREFIX}-11-reloaded.png")
    pos2 = pg.evaluate("[P.x,P.y,S.name,S.cls]")
    werr = pg.evaluate("window.__err||null")
    b.close()

print(json.dumps({"ready": ready, "posAfterWalk": pos1, "desertSpot": spot,
                  "battle": bstate, "saved": saved, "afterReload": pos2,
                  "windowErr": werr, "errors": errors}, ensure_ascii=False, indent=1))
