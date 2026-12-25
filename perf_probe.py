#!/usr/bin/env python3
import sys, os
from playwright.sync_api import sync_playwright
path = sys.argv[1]
with sync_playwright() as pw:
    b = pw.chromium.launch(
        executable_path=os.path.expanduser("~/.cache/ms-playwright/chromium-1260/chrome-linux64/chrome"),
        args=["--no-sandbox"])
    pg = b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True)
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto("file://" + path)
    pg.wait_for_timeout(900)
    pg.get_by_text("لعبة جديدة").click(); pg.wait_for_timeout(250)
    pg.get_by_text("ابدأ الرحلة").click(); pg.wait_for_timeout(250)
    pg.get_by_text("يلا نبدأ").click(); pg.wait_for_timeout(400)
    r = pg.evaluate("""()=>{
      const bench=(label,setup)=>{setup();
        let t0=performance.now();const N=90;
        for(let i=0;i<N;i++){P.x+=0.045;draw(performance.now()+i*16)}
        return label+': '+((performance.now()-t0)/N).toFixed(2)+' ms/draw (walking)'};
      const out=[];
      out.push(bench('village',()=>{P.x=46.5;P.y=51.5;S.time=300;S.wx='clear'}));
      out.push(bench('desert',()=>{P.x=60.5;P.y=66.5}));
      out.push(bench('night',()=>{P.x=46.5;P.y=51.5;S.time=1500}));
      P.x=48.5;P.y=51.5;S.time=300;draw(performance.now());
      let t0=performance.now();const N=120;
      for(let i=0;i<N;i++)draw(performance.now()+i*16);
      out.push('static: '+((performance.now()-t0)/N).toFixed(2)+' ms/draw');
      return out}""")
    print(path)
    for line in r: print(" ", line)
    print("  errors:", errs)
    b.close()
