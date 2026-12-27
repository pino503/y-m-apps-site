"""Check the built /works/netafuri pages without waiting for animation timers.

Run python -B tests/netafuri_layout.py after npm run build. For a real-time
playthrough and the transition into the game, use netafuri_browser.py.
"""
from netafuri_browser import launch, locales, page, preview, ready, sync_playwright

sizes = [
    (1440,900), (390,844), (360,640), (320,568), (344,882), (280,653),
    (844,390), (667,375), (568,320), (768,1024), (1024,768), (1280,720),
    (740,360), (915,412), (640,360), (480,800), (512,512), (480,320),
    (640,480), (540,540), (600,544), (720,540), (800,600), (430,490),
    (375,470), (1024,510), (640,532), (425,768), (320,635), (390,690),
    (960,500), (480,670), (820,1180), (1366,768), (1024,600), (1280,540),
    (1600,660), (940,570), (720,522), (540,521), (390,512), (344,540),
    (400,440), (480,360), (512,370), (432,376), (414,450), (443,414),
    (430,560), (800,560), (1920,800), (1680,680), (1280,620), (1920,1080),
    (2560,1440), (1024,560), (412,480), (1080,640), (540,600), (360,610),
    (924,627),
]

# Keep the built CSS. Only make transient states observable until measured.
freeze = """
* {transition:none!important; animation:none!important}
.held,.corner,.hint,.name {opacity:1!important; visibility:visible!important; filter:none!important}
html,body {overflow:visible!important}
"""

measure = r"""() => {
  const $ = (s) => document.querySelector(s);
  const cues = JSON.parse($('#cues').textContent);
  const problems = [];
  const bounds = (el) => {
    const {left,top,right,bottom} = el.getBoundingClientRect();
    return [left,top,right,bottom].map(Math.round);
  };
  function check(scene, selectors) {
    const previous = new Map();
    for (const selector of selectors) {
      const el = $(selector);
      if (!el) throw Error('Missing ' + selector);
      if (!el.getBoundingClientRect().height) continue; // e.g. a keyboard hint on touch
      const [x,y,r,b] = bounds(el);
      if (x < -1 || y < -1 || r > innerWidth+1 || b > innerHeight+1)
        problems.push([scene,selector,'outside',[x,y,r,b]]);
      for (const [other,[x0,y0,r0,b0]] of previous) {
        if (r-x0>3 && r0-x>3 && b-y0>3 && b0-y>3)
          problems.push([scene,other,selector,'overlap']);
      }
      previous.set(selector,[x,y,r,b]);
    }
  }
  const gate = $('#gate');
  gate.hidden = false;
  const wide = [...gate.querySelectorAll('a,button,.row')].some(e=>e.scrollWidth>e.clientWidth+2);
  if (wide || gate.scrollWidth>gate.clientWidth+1 || gate.scrollHeight>gate.clientHeight+1)
    problems.push(['gate','overflow']);
  check('gate',['.tongue','#gate-text','#gate .ways','#gate label','#gate nav']);
  gate.hidden = true;

  // Same row and vertical-letter markup as put() and utter() in page.js.
  function fill(id, text, voice=false) {
    const element = $(id), parent = voice ? document.createElement('span') : element;
    element.replaceChildren();
    element.className = voice ? 'answer voice said' : 'answer in';
    if (voice) {
      parent.className='down';
      element.append(parent);
    }
    for (const line of [text].flat()) {
      const row = document.createElement('span');
      row.className='row';
      if (voice) {
        for (const sign of line) {
          const letter=document.createElement('span');
          letter.textContent=sign;
          row.append(letter);
        }
      } else {
        line.split('|').forEach((part,i)=>{
          if (i) row.append(document.createElement('wbr'));
          row.append(part);
        });
      }
      parent.append(row);
    }
  }
  function frame(id, name, ...selectors) {
    $(id).scrollIntoView({block:id==='#title'?'start':'center',behavior:'instant'});
    check(name, [...selectors,'.home','#sound']);
  }
  frame('#title','title','.name h1','.name p','.hint');
  $('#peek').classList.remove('done');
  for (const line of cues.peek.seen) {
    fill('#peek-out',line);
    frame('#peek','peek','.ask h2','.ask p','#peek-out .row','#peek-hold','.key');
  }
  $('#peek').classList.add('done');
  fill('#peek-out',cues.peek.caught,true);
  frame('#peek','caught','#peek-out .down');
  fill('#peek-out',cues.peek.after);
  frame('#peek','after','#peek-out .row');
  $('#still-head').classList.add('gone');
  $('#still-again').hidden=true;
  fill('#still-out',cues.still.gone);
  fill('#still-more',cues.still.safe);
  frame('#still','safe','#still-out','#still-more');
  $('#still-again').hidden=false;
  $('#still-again').classList.add('in');
  fill('#still-out',cues.still.moved,true);
  fill('#still-more',cues.still.over);
  frame('#still','moved','#still-out .down','#still-more','#still-again');
  fill('#end-night',cues.end.night);
  frame('#end','night','#end-night .row');
  fill('#end-last',cues.end.last,true);
  $('#end-links').classList.add('in');
  frame('#end','last','#end-last .down','#end-links');
  return problems;
}"""

def main():
    errors=[]
    with preview() as base, sync_playwright() as pw:
        browser=launch(pw, extra=['--disable-webgl'])
        try:
            for lang in locales:
                for touch in [True,False]:
                    p=page(browser,(1280,720),errors,touch=touch)
                    ready(p,base,lang)
                    p.add_style_tag(content=freeze)
                    p.evaluate("document.documentElement.classList.remove('wait')")
                    for w,h in sizes:
                        p.set_viewport_size({'width':w,'height':h})
                        problems=p.evaluate(measure)
                        if problems:
                            errors.append((lang,w,h,'touch' if touch else 'mouse',problems))
                    p.close()
        finally:
            browser.close()
    count=len(sizes)*len(locales)*2
    for error in errors[:12]:
        print(error)
    assert not errors, f'{len(errors)} layout or resource failures in {count} checks'
    print(f'{count} checks passed, including touch and mouse, gate, title, peeking, staying still and ending.')

if __name__=='__main__':
    main()
