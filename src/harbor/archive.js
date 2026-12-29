// The archive has its own uniform. Keep the bookshop and town sprites unchanged.
function drawInvestigator(g,blink,littlePino,tile){
 g.save();g.translate(65,28);
 const colors={
  w:'#fffdf5',s:'#f3e0d3',d:'#d6b9bb',k:'#58383a',
  c:'#d99656',h:'#ffcf88',b:'#935538',l:'#ffe0a3',
  t:'#195365',v:'#102f46',r:'#d6483d',y:'#ffd660',a:'#8dd9da'
 };
 // Tail, feet and double-breasted field coat.
 tile(g,14,20,[
  '......................wws.',
  '......................swws',
  '......................swws',
  '.....................swws.',
  '.....................swws.',
  '....................swws..',
  '...................swws...',
  '..................swws....',
  '.................swws.....',
  '................wwss......',
  '.................d........',
  '.......wwww...wwww........',
  '......wwwww...wwwww.......',
  '......swwww...wwwws.......',
  '.......sssd...dsss........'
 ],colors);
 tile(g,14,18,[
  '....bb............bb....',
  '....chh..........hhc....',
  '....chhhhw....whhhhc....',
  '..bchhlhhwwrrwwhhlhhcb..',
  'bbchhhblhhwrrwhhlbhhhcb.',
  'chhhchhbblhrrhlbbhhhchb.',
  'hhhcchhhbltrrtlbchhhchc.',
  'ccbbchhblhtrrthlbhhhchc.',
  'bb.bchhhblhtthhlbchhcsw.',
  '...bchhhhblllhhbhchhcsw.',
  '...bchhkhhblhbhhchhcwww.',
  '...bchhhhhhbchhhchhcssw.',
  '...bchhkhhhbchhkhhhcbs..',
  '..bchhhhhhhbchhhhhhhcb..',
  '..bbbbbbbbbbbbbbbbbbbb..'
 ],colors);
 // Clip, teal band, portrait and print on the ID.
 tile(g,29,23,[
  '...k...',
  'tttyttt',
  'waawwvw',
  'wttwaaw',
  'waawwww',
  'bbbbbbb'
 ],colors);
 littlePino(g,14,2,blink?1:0,false,true);
 // A brass loupe, held by the raised paw.
 tile(g,0,6,[
  '.....kkkkkk......',
  '...kkyyyyyykk....',
  '..kyylttttlyyk...',
  '.kyytaaaaaatyyk..',
  '.kytawwaaaaatyk..',
  'kytawwaaaaaaatyk.',
  'kltawaaaaaaaatlk.',
  'kltaaaaaaaaaatlk.',
  'kytaaaaaaaaaatyk.',
  'kytaaaaaaaawatyk.',
  '.kytaaaaaawatyk..',
  '.kcytaaaaaatyck..',
  '..kcyyttttyyckk..',
  '...kkcccccckkyyk.',
  '.....kkkkkk.kcyyk',
  '.............kbbk'
 ],colors);
 tile(g,12,20,[
  '.kbbk....',
  '..kbbk...',
  '..swwws..',
  '.swwwww..',
  '..swwww..',
  '...dssbk.',
  '.....kbbk',
  '......kk.'
 ],colors);
 tile(g,1,3,['..y..','..y..','yywyy','..y..','..y..'],colors);
 tile(g,39,12,['.y.','ywy','.y.'],colors);
 g.restore();
}

// The archive is lit by the lamp and the harbour moon, even in the daytime theme.
function drawRoom(g, frame, subject, {pen, tile, disc, littlePino}){
 const r=pen(g), deep='#14152c', shade='#28213a', wood='#613541', oak='#98504a',
  brass='#d7884e', gold='#ffcf69', ivory='#ffedc1', sea='#4bb8ae', red='#d5424c';
 r(0,0,180,78,deep);
 // Window, moonlit water, pines and a lonely lighthouse.
 r(51,2,78,55,'#273060');r(51,20,78,32,'#384879');r(51,31,78,15,'#646598');
 for(const [x,y] of [[58,17],[67,12],[71,16],[94,11],[112,21],[119,14],[80,24],[99,25]]){
  r(x,y,1,1,ivory)
 }
 disc(g,107,18,9,'#414e82');disc(g,107,18,7,'#7991b2');disc(g,107,18,6,'#fff1b4');
 r(95,21,10,1,'#9da2c0');r(101,22,16,1,'#7984ae');r(67,26,8,1,'#9da2c0');
 r(51,38,78,15,'#235075');
 for(let i=0;i<5;i++)r([103,101,106,104,107][i],39+i*2,7-i,'#8bbfc1');
 for(const [x,h] of [[53,17],[59,13],[65,7],[121,10],[126,19],[116,6]]){
  for(let y=0;y<h;y++){const w=Math.floor(y/4);r(x-w,40-h+y,2*w+1,1,'#1a2949')}
 }
 r(113,36,11,3,deep);r(116,30,3,6,'#c8c8cc');r(115,28,5,3,deep);
 r(116,29,3,1,frame%12<4?gold:brass);r(117,26,1,2,deep);
 r(50,47,80,5,deep);r(50,46,80,1,'#ad6254');
 for(const x of [52,86,123]){r(x,4,3,42,shade);r(x,4,1,42,wood)}
 r(51,26,78,2,shade);
 for(const x of [52,121]){
  for(let i=0;i<16;i++){
   const w=7-Math.floor(i/3),a=x<80?x:x+7-w;
   r(a,7+i*2,w,2,'#4b2547');r(a+1,7+i*2,1,2,'#85344a');
  }
  r(x<80?51:125,36,5,2,brass)
 }
 // Pinboard with a map, two photographs and a red thread.
 r(0,6,51,45,wood);r(3,9,45,38,'#46253a');r(4,10,43,36,'#8c5040');
 for(let y=12;y<45;y+=5)for(let x=5;x<46;x+=7)r(x+y%3,y,2,1,'#a66446');
 r(8,14,15,15,'#d3a479');r(10,16,11,9,'#332c46');r(10,22,11,3,'#4b586a');
 r(14,19,3,6,deep);r(15,18,1,2,deep);
 r(29,12,14,17,'#e6bd7f');r(31,15,7,1,wood);
 for(let i=0;i<4;i++)r(31,19+2*i,i%2?6:10,1,'#b27756');
 r(16,31,13,12,'#ffd993');r(17,32,11,8,'#36445b');r(19,35,5,5,shade);r(22,33,2,7,deep);
 r(34,33,10,8,'#e6aa5d');r(35,36,5,1,wood);
 function thread(x,y,u,v){
  const n=Math.max(Math.abs(u-x),Math.abs(v-y));
  for(let i=0;i<n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,1,1,'#fc5448')
 }
 thread(15,14,36,17);thread(36,17,22,31);thread(22,31,39,34);thread(22,31,15,14);
 for(const [x,y] of [[15,14],[36,17],[22,31],[39,34]]){
  r(x-1,y,3,3,wood);r(x-1,y-1,3,3,red);r(x,y-1,1,1,ivory)
 }
 // Shelves of files, metal drawers and an old television.
 r(130,5,50,51,shade);r(133,8,44,42,deep);
 for(let j=0;j<9;j++){
  const x=134+3*j,h=[14,14,11,15,16,13,14,11,12][j];
  r(x,26-h,3,h,[wood,'#35656b','#b45749','#52517b'][j%4]);r(x,28-h,2,2,'#edbb7e');r(x,23,2,1,brass)
 }
 for(const y of [10,18]){r(163,y,13,7,'#47515d');r(166,y+2,7,2,'#b29874');r(168,y+4,3,1,deep)}
 for(const y of [26,52]){r(129,y,51,4,wood);r(129,y,51,1,brass)}
 r(137,31,36,20,'#88514c');r(138,32,34,18,'#583541');r(139,33,26,16,deep);
 r(140,34,24,14,'#20606d');
 for(let y=35;y<47;y++){
  r(141,y,22,1,y%2?'#64c1b3':'#368991');
  for(let j=0;j<5;j++){
   const x=141+((j*37+y*7+frame*(y%4+1))%20);
   r(x,y,1+(j%3),1,(j+y)%2?'#bbefce':'#26677e')
  }
 }
 if(subject==='tv'&&frame%21>=17){
  r(149,39,6,7,deep);r(150,37,4,3,deep);r(147,44,10,3,deep);r(151,39,1,1,ivory)
 }
 for(const y of [36,42]){disc(g,168,y,2,deep);r(168,y-1,1,2,brass)}
 r(167,47,2,1,'#ff6853');r(50,4,3,50,wood);r(127,4,3,50,wood);
 // Desk and pool of lamplight.
 r(0,55,180,19,wood);r(0,57,180,14,oak);r(0,71,180,2,brass);r(0,73,180,2,wood);r(0,75,180,3,deep);
 for(const x of [5,26,65,89,134,165])r(x,59+x%11,8,1,'#bc6850');
 for(let i=0;i<11;i++)r(47-Math.min(i*2,12),58+i,43-Math.abs(i-5)*4,1,i<8?'#db8051':'#c56c49');
 // Leave room between the lampshade and the magnifier.
 g.save();g.translate(-8,0);
 for(let i=0;i<17;i++)r(53-Math.floor(i*.55),42+i,13+i,1,'rgba(255,185,75,.19)');
 r(36,60,16,3,wood);r(38,59,12,2,brass);r(42,37,3,22,shade);r(43,39,1,19,brass);
 r(43,36,17,3,shade);r(44,36,15,1,gold);r(58,35,3,4,brass);
 disc(g,59,43,3,ivory);
 for(let i=0;i<6;i++){r(56-i,37+i,7+i*2,1,'#23606a');r(57-i,37+i,3,1,sea)}
 r(50,43,19,1,gold);
 g.restore();
 // Evidence on the desk, a red phone and a stack of tapes.
 for(const [x,y,w,color] of [[5,60,24,deep],[7,56,23,'#2a3647'],[4,52,22,shade]]){
  r(x,y,w,4,color);r(x+2,y+1,w-7,2,'#cfaa80');r(x+4,y+1,5,1,wood)
 }
 r(54,61,19,5,'#ffda90');r(56,60,15,5,ivory);r(58,62,8,1,oak);r(61,64,10,1,oak);
 r(121,63,19,3,wood);r(123,58,17,5,'#deae72');r(125,57,16,4,ivory);r(127,59,8,1,oak);
 const ring=subject==='phone'&&frame%12<3;
 tile(g,ring?149:150,ring?54:55,[
  '...rrrrrrrrrrrr...','.rrhhhhhhhhhhhrrr.','rrrrr........rrrrr','rrrrr.rr..rr.rrrrr',
  '.....rrrrrrrr.....','....rrrwwwwrrr....','...rrrwwbbwwrrr...','..rrrrwwbbwwrrrr..',
  '..rrrrrwwwwrrrrr..','.rrrrrrrrrrrrrrrr.','.bbbbbbbbbbbbbbbb.'
 ],{r:'#b93541',h:'#ff8660',w:ivory,b:shade});
 if(ring)tile(g,144,53,['.y..y................y..y.','..y....................y..','y........................y'],{y:gold});
 if(subject==='sleep'&&frame%18<13){
  r(66,28,4,3,deep);r(65,31,6,8,deep);r(67,29,1,1,ivory);
 }
 r(80,62,23,2,wood);r(84,64,15,1,wood);
 drawInvestigator(g,frame%17===14,littlePino,tile);
 r(0,0,180,6,wood);r(0,1,180,2,oak);r(0,5,180,1,brass);
}

// The original links remain the source of both the folder labels and the report index.
export function setupArchive(art, motion, onVisit){
 const root=document.querySelector('#ura');
 const scene=root.querySelector('#archive-scene');
 const g=scene.getContext('2d');
 const files=root.querySelector('.folders');
 const reports=[...root.querySelectorAll('.reports a')];
 const pageSize=3;
 let current=0,page=-1,frame=0;
 const number=n=>String(n).padStart(2,'0');
 function paint(){
  drawRoom(g,motion.matches?0:frame,reports[current].dataset.subject,art)
 }
 function select(index,visit=true){
  current=(index+reports.length)%reports.length;
  const report=reports[current];
  if(page!==Math.floor(current/pageSize)){
   page=Math.floor(current/pageSize);
   files.replaceChildren();
   reports.slice(page*pageSize,page*pageSize+pageSize).forEach((link,slot)=>{
    const i=page*pageSize+slot;
    const folder=document.createElement('button');
    folder.type='button';
    folder.className='case-file';
    folder.setAttribute('aria-label',link.textContent.trim()+'のファイルを選ぶ');
    folder.title=link.textContent.trim();
    const tab=document.createElement('span');
    tab.textContent=number(i+1);
    folder.append(tab,link.querySelector('svg').cloneNode(true));
    folder.onclick=()=>select(i);
    files.append(folder)
   })
  }
  for(const [slot,button] of [...files.children].entries()){
   button.setAttribute('aria-pressed',slot===current%pageSize)
  }
  root.querySelector('#archive-counter').textContent=number(current+1)+' / '+number(reports.length);
  root.querySelector('#file-title').textContent=report.textContent.trim();
  root.querySelector('#file-no').textContent='FILE '+number(current+1);
  root.querySelector('#file-clue').textContent=report.dataset.clue;
  root.querySelector('#read-file').href=report.href;
  frame=0;paint();
  if(visit)onVisit()
 }
 root.querySelector('#file-prev').onclick=()=>select(current-1);
 root.querySelector('#file-next').onclick=()=>select(current+1);
 files.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();
  select(current+(e.key==='ArrowLeft'?-1:1));
  files.children[current%pageSize].focus({preventScroll:true})
 };
 root.querySelector('#report-count').textContent=reports.length+'件';
 select(0,false);
 let timer,visible=false;
 function playback(){
  clearInterval(timer);
  if(!motion.matches&&!document.hidden&&visible){
   timer=setInterval(()=>{frame++;paint()},330)
  }
 }
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;playback()}).observe(scene);
 document.addEventListener('visibilitychange',playback);
 motion.addEventListener('change',()=>{paint();playback()})
}
