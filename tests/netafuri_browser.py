"""Local-only checks for the built introduction and the bundled game.

Run npm run build, then python -B tests/netafuri_browser.py [--edge].
Requires Playwright for Python and its Chromium browser. No deployment.
"""
import argparse
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit
import sys
from playwright.sync_api import sync_playwright

site = Path(__file__).resolve().parents[1]
locales = {'ja':'寝たふり', 'en':'Fake Asleep', 'ko':'자는 척', 'zh-CN':'装睡', 'zh-TW':'裝睡'}
def link(lang):
    return '/works/netafuri' + ('' if lang=='ja' else '/'+lang.lower())

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.path == '/favicon.ico':
            self.send_response(204)
            self.end_headers()
            return
        super().do_GET()

@contextmanager
def preview():
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler, directory=str(site/'dist'))) as server:
        thread=Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            yield 'http://127.0.0.1:'+str(server.server_port)
        finally:
            server.shutdown()
            thread.join()

def launch(pw, edge=False, extra=None):
    flags=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'] if sys.platform=='win32' else ['--enable-unsafe-swiftshader']
    return pw.chromium.launch(headless=True,channel='msedge' if edge else None,
        args=flags+['--mute-audio','--disable-background-timer-throttling']+(extra or []))

def page(browser, size, issues, **kw):
    width,height=size
    touch=kw.pop('touch',width<1000)
    p=browser.new_page(viewport={'width':width,'height':height},is_mobile=touch,has_touch=touch,device_scale_factor=1,**kw)
    p.set_default_timeout(25000)
    p.on('pageerror',lambda e:issues.append(str(e)[:260]))
    p.on('response',lambda r:issues.append(str(r.status)+' '+r.url[:155]) if r.status>=400 else None)
    p.on('console',lambda m:issues.append(m.text[:260]) if m.type=='error' or m.text.startswith('Not in ') else None)
    # Exercise offline system font fallback. No external pages or data are needed.
    def local(route):
        url=urlsplit(route.request.url)
        if url.hostname in ('fonts.googleapis.com','fonts.gstatic.com'):
            route.fulfill(status=200,content_type='text/css',body='')
        elif url.hostname=='127.0.0.1':
            route.continue_()
        else:
            issues.append('unexpected request '+route.request.url[:160])
            route.abort()
    p.route('**/*',local)
    return p

def ready(p,base,lang):
    p.goto(base+link(lang))
    p.wait_for_selector('#gate.in')
    p.evaluate('document.fonts.ready')
    p.wait_for_function('window.night && night.eye.ready("shut")')

def image(p, out, name):
    if out:
        p.screenshot(path=out/(name+'.png'))

def play(p, selector, lang, calm, touch, out, name):
    activate = p.tap if touch else p.click
    activate(selector)
    p.wait_for_url(lambda url: urlsplit(url).path.rstrip('/')=='/games/netafuri')
    p.wait_for_function("""document.getElementById('enter') && (!document.getElementById('enter').hidden ||
        document.body.dataset.mode==='title' || !document.getElementById('reload').hidden)""",timeout=90000)
    assert not p.is_visible('#reload'), p.inner_text('#status')
    if p.is_visible('#enter'):
        activate('#enter')
    p.wait_for_function("document.body.dataset.mode==='title'")
    assert p.evaluate('typeof testNight')=='undefined'
    assert p.evaluate('document.documentElement.lang')==lang
    assert p.title()==locales[lang]+' | Y.M Apps', p.title()
    assert p.input_value('#tongue')==lang
    assert p.locator('#tongue option').all_text_contents()==['日本語','English','한국어','简体中文','繁體中文']
    assert p.evaluate("""performance.getEntriesByType('resource').filter(e=>e.name.endsWith('.bin')).length""")==9
    p.wait_for_timeout(1800)
    image(p,out,name+'-game')
    activate('#settings')
    assert p.input_value('#captionLanguage')==lang
    assert p.locator('#reduced').is_checked()==calm
    image(p,out,name+'-settings')
    activate('#primary')
    activate('#begin')
    p.wait_for_function("document.body.dataset.mode==='play'")
    p.wait_for_timeout(1250)
    assert p.is_visible('#hud') and p.is_visible('#pause')
    assert p.evaluate("matchMedia('(pointer:coarse)').matches") == touch
    hint=p.locator('#hold').inner_text().strip()
    peek={'ja':'薄目','en':'Peek','ko':'실눈','zh-CN':'偷看','zh-TW':'偷看'}
    assert (hint==peek[lang] if touch else 'Space' in hint), (lang, touch, hint)
    if touch:
        # Her eyes are on the left, at the foot of the screen, where a finger does not cover the picture.
        name_=p.locator('#hold').bounding_box(); size_=p.viewport_size
        assert name_['x']+name_['width']<size_['width']/2 and name_['y']>size_['height']*.75, (lang, name_)
    image(p,out,name+'-night')
    activate('#pause')
    activate('#pauseSettings')
    order=list(locales)
    other=order[(order.index(lang)+1)%len(order)]
    p.select_option('#captionLanguage',other)
    assert p.input_value('#tongue')==other
    assert p.evaluate('document.documentElement.lang')==other
    assert urlsplit(p.url).query=='lang='+other and (urlsplit(p.url).fragment=='calm')==calm
    p.select_option('#captionLanguage',lang)
    activate('#primary')
    activate('#primary')
    p.wait_for_selector('#break',state='hidden')
    activate('#pause')
    activate('#leave')
    p.wait_for_function("document.body.dataset.mode==='title'")
    assert p.input_value('#tongue')==lang

def check(p,base,lang,touch,out):
    name=lang+('-mobile' if touch else '-desktop')
    # Deliberately start with a different choice in the save.
    old='ja' if lang!='ja' else 'ko'
    p.add_init_script("""if(!localStorage.getItem('pillow.11.tongue'))
        localStorage.setItem('pillow.11.tongue',JSON.stringify('%s'))"""%old)
    ready(p,base,lang)
    assert p.evaluate("document.documentElement.lang")==lang
    assert p.title()==locales[lang]+' | Y.M Apps'
    assert p.locator('h1').text_content()==locales[lang]
    expected={l:link(l) for l in locales if l!=lang}
    for menu in ['.tongue a', '.more a[lang]']:
        assert p.locator(menu).evaluate_all("a=>Object.fromEntries(a.map(v=>[v.hreflang,v.pathname]))")==expected
    tags=p.locator('link[rel=alternate]').evaluate_all("a=>Object.fromEntries(a.map(v=>[v.hreflang,new URL(v.href).pathname]))")
    assert tags=={**{l:link(l) for l in locales},'x-default':link('ja')},tags
    assert p.locator('link[rel=canonical]').get_attribute('href')=='https://ymapps.app'+link(lang)
    assert p.locator('[property="og:title"]').get_attribute('content')==locales[lang]
    card=urlsplit(p.locator('[property="og:image"]').get_attribute('content')).path
    suffix='' if lang=='ja' else '-'+lang.lower()
    assert card=='/assets/netafuri/share'+suffix+'.jpg'
    assert p.evaluate("""async src=>{const i=new Image();i.src=src;await i.decode();return i.naturalWidth===1200 && i.naturalHeight===630}""",card)
    activate=p.tap if touch else p.click
    p.wait_for_timeout(950)
    image(p,out,name+'-gate')
    def buttons(calm):
        urls=p.locator('a.play').evaluate_all("els=>els.map(e=>e.href)")
        assert urls==[base+'/games/netafuri?lang='+lang+('#calm' if calm else '')]*3,urls
    buttons(False)
    activate('#weak')
    buttons(True)
    if touch:
        activate('#plain')
        p.wait_for_selector('html.plain #facts h2')
        p.wait_for_selector('#gate',state='hidden')
        p.evaluate("""() =>Promise.all([...document.querySelectorAll('.shots img')].map(i=>{i.loading='eager';return i.decode()}))""")
        assert p.locator('.shots img').evaluate_all('els=>els.map(i=>i.getAttribute("src"))')==[
            '/assets/netafuri/screen-'+scene+suffix+'.webp' for scene in ['peek','phone','ear']]
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        # Full-page screenshots can disable touch emulation on Windows. Keep the
        # same input device from the introduction through the first night.
        image(p,out,name+'-details')
        trigger='#facts .play'
    else:
        activate('#weak')
        buttons(False)
        trigger='#gate .play'
    play(p,trigger,lang,touch,touch,out,name)


def replay(p,base,lang,touch,out):
    # A real second visit. The old end must not finish again on the first frame back at the top.
    ready(p,base,lang)
    activate=p.tap if touch else p.click
    activate('#mute')
    w=p.wait_for_function
    w("night.state.started && night.lids.open>.82")
    for attempt in range(2):
        p.locator('#end').evaluate('e=>e.scrollIntoView({block:"center",behavior:"instant"})')
        w('night.end.mode==="run"')
        w('night.end.mode==="done"',timeout=45000)
        w('night.end.last.classList.contains("said") && !night.end.links.inert')
        assert p.evaluate("""night.end.last.querySelector('.sr').textContent===
            JSON.parse(document.getElementById("cues").textContent).whisper.join(JSON.parse(document.getElementById("cues").textContent).joint)""")
        if attempt==0:
            activate('#again')
            w("night.eye.scene==='shadow'&&scrollY===0&&night.lids.open>.8")
            p.wait_for_timeout(1300)
            assert p.evaluate('night.end.mode==="wait" && night.end.links.inert && !night.end.last.textContent && night.peek.stage===0')
    p.wait_for_timeout(1650)
    assert p.evaluate("""()=>{
        const links=document.querySelector('#end-links')
        const label=document.querySelector('#end-last .down').getBoundingClientRect()
        const actions=links.getBoundingClientRect()
        const inside=r=>r.top>=-1 && r.bottom<=innerHeight+1 && r.left>=-1 && r.right<=innerWidth+1
        const separated=label.bottom<=actions.top+1 || label.right<=actions.left+1 || actions.right<=label.left+1
        return Number(getComputedStyle(links).opacity)>.95 && inside(label) && inside(actions) && separated
    }"""), (lang, p.viewport_size)
    image(p,out,lang+'-end-twice')
    assert p.locator('#end-links a.play').get_attribute('href')==base+'/games/netafuri?lang='+lang
    play(p,'#end-links a.play',lang,False,touch,out,lang+'-from-end')

def main():
    args=argparse.ArgumentParser()
    args.add_argument('--replay', action='store_true',help='Play the last scene twice, then launch the game from the ending.')
    args.add_argument('--edge', action='store_true')
    args.add_argument('--shots',type=Path)
    args.add_argument('--langs',nargs='+',default=list(locales))
    args.add_argument('--sizes',nargs='+',default=['1280x720','390x844'])
    opts=args.parse_args()
    if opts.shots:opts.shots.mkdir(exist_ok=True,parents=True)
    with preview() as base,sync_playwright() as pw:
        b=launch(pw,opts.edge)
        try:
            for lang in opts.langs:
                for size in opts.sizes:
                    size=tuple(map(int,size.split('x')))
                    issues=[]
                    p=page(b,size,issues)
                    try:
                        if opts.replay:
                            replay(p,base,lang,size[0]<1000,opts.shots)
                        else:
                            check(p,base,lang,size[0]<1000,opts.shots)
                        assert not issues,issues
                        print(lang,size,'replay and game OK' if opts.replay else 'entry, links, images, title, settings, first night and resume OK',flush=True)
                    except Exception:
                        print('Failure:',lang,size,p.url,issues[:3])
                        image(p,opts.shots,'failed-'+lang+'-'+str(size[0]))
                        raise
                    finally:
                        p.close()
        finally:
            b.close()

if __name__=='__main__':
    main()
