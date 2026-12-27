"""Capture in-game text with the real simulation, language picker and renderer.
python -B tools/netafuri_shots.py <game/v11> <output directory> [language ...]
Set NIGHT_WORK to the directory with seen.html, produced by build.py --qa.
"""
import base64
from pathlib import Path
import sys

game = Path(sys.argv[1]).resolve()
dest = Path(sys.argv[2]).resolve()
dest.mkdir(exist_ok=True, parents=True)
sys.path.insert(0, str(game / 'tests'))
from preview import start, work, sync_playwright

def capture(browser, lang, width, height):
    tag = '' if lang == 'ja' else '-' + lang.lower()
    err = []
    p = browser.new_page(viewport={'width':width,'height':height}, device_scale_factor=1)
    p.on('pageerror', lambda e: err.append(str(e)))
    p.on('console', lambda m: err.append(m.text[:230]) if m.type=='error' or m.text.startswith('Not in ') else None)
    p.add_init_script("localStorage.setItem('pillow.11.bag','[0,1,2,3,4]')")
    p.goto((work/'seen.html').as_uri() + '?lang=' + lang, timeout=90000)
    p.wait_for_function('window.testNight?.ready()', timeout=60000)
    p.click('#begin')
    p.wait_for_function("testNight.playing()==='play'")
    def js(code):
        return p.evaluate("()=>{const t=testNight;"+code+"}")
    js('t.pauseFrame()')
    assert js('return t.tongue') == lang
    cdp = p.context.new_cdp_session(p)
    def shot(key):
        js('t.redo(12)')
        p.evaluate("document.fonts.ready.then(()=>document.getAnimations().forEach(a=>{if(a.effect.getTiming().iterations===1)a.finish()}))")
        p.wait_for_timeout(215)
        assert not err and not js('return t.missing'), (err,js('return t.missing'))
        data = cdp.send('Page.captureScreenshot',{'format':'webp','quality':93,'fromSurface':True})
        (dest/(key+tag+'.webp')).write_bytes(base64.b64decode(data['data']))
        print(lang,key,js('const {score,g,v,phase,aperture,msg}=t.sample();return [phase,score.clock,v.beat,aperture,msg.progress]'),flush=True)
    if width == 1280:
        js("""t.seed(421,false,false,0,0);t.playTo(s=>s.v.beat===4);
            for(let k=0;k<20;k++)t.snap(.1);t.press(1);for(let k=0;k<18;k++)t.snap(1/30,1);""")
        shot('screen-peek')
        js("""t.press(0);t.seed(421,false,false,0,2);
            t.snap(7.75,0,true);for(let k=0;k<27;k++)t.snap(1/30,0,true);""")
        assert js("return t.stage.lines.at(t.sample().elapsed).length") > 0
        shot('screen-ear')
    else:
        # The introduction draws the local time live on top of the screen.
        js("""const ctx=t.stage.pocket.screen.ink, draw=ctx.fillText.bind(ctx);
            ctx.fillText=(str,...args)=>{if(!/^\\d+:\\d\\d$/.test(str))draw(str,...args)}""")
        p.add_style_tag(content='#root > :not(#scene) {visibility:hidden!important}')
    js("""t.seed(421,false,false,0,0);t.press(2);t.playTo(s=>s.msg.progress>3.78&&s.g.level>.96);
        for(let i=0;i<4;i++)t.snap(1/30,2);""")
    assert js('const m=t.sample().msg;return m.available && m.progress>3.8 && m.progress<4'), js('return t.sample().msg')
    shot({1280:'screen-phone',2560:'w-phone',900:'t-phone'}[width])
    p.close()

with sync_playwright() as pw:
    browser=start(pw)
    try:
        for lang in sys.argv[3:] or ['ja','en','ko','zh-CN','zh-TW']:
            for width,height in [(1280,720),(900,1800),(2560,1440)]:
                capture(browser,lang,width,height)
    finally:
        browser.close()
