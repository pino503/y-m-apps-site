import { setupArchive } from "./archive.js";
import works from "./works.json";
import notes from "./notes.json";
import data from "./details.json";
import filmInfo from "./guide.json";
import cueData from "./sounds.json";


const $=s=>document.querySelector(s);
let menu=$('nav'),toggle=$('.menu');
const openMenu=on=>{
  menu.classList.toggle('open',on);
  toggle.setAttribute('aria-expanded',on);

};
toggle.onclick=()=>openMenu(!menu.classList.contains('open'));
document.addEventListener('click',e=>{if(!toggle.contains(e.target))openMenu(false)});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&menu.classList.contains('open')){openMenu(false); toggle.focus()}
});
// All artwork uses integer cells, with one palette per time of day.
function sheet(w,h){
 const a=document.createElement('canvas'); a.width=w;a.height=h;
 a.getContext('2d').imageSmoothingEnabled=false;return a;
}
const ink='#192d44', egg='#fff7df', peach='#f6a56b', butter='#ffcf62', red='#d9584c', fir='#24515b';
function pen(g){
 return (x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
}
function tile(g,x,y,rows,swatch){
 const r=pen(g);rows.forEach((s,j)=>[...s].forEach((v,i)=>{if(swatch[v])r(x+i,y+j,1,1,swatch[v])}))
}
function disc(g,x,y,r,c){
 const block=pen(g);
 for(let i=-r;i<=r;i++){const d=Math.floor(Math.sqrt(r*r+.5*r-i*i));block(x-d,y+i,d*2+1,1,c)}
}
// Yellow cap, short whiskers, raised paw. 26 x 30, unoutlined.
function littlePino(g,x,y,frame=0,flip=false,face=false){
 g.save();g.translate(x+(flip?26:0),y);if(flip)g.scale(-1,1);
 const r=pen(g), w='#fffdf5',s='#f3e0d3',d='#d6b9bb',b='#532f28';
 const coat={w,s,d,i:'#f6bda5',p:'#ed8790',b,y:'#ffcb26',o:'#f5971d',h:'#ffe75e',a:'#bc9c8f'};
 const walk=frame===2||frame===3;
 if(!face){
  tile(g,6,17,[
  '....dsssssd.........',
  '...swwwwwwws........',
  '..swwwwwwwwws...sww.',
  '..wwwwwwwwwwws..wwws',
  '..wwwwwwwwwwws..wws.',
  '..swwwwwwwwwws.wwws.',
  '..swwwwwwwwws.wwss..',
  '...swwwwwwwwwwwsd...',
  '...sswwwwwwwssd.....',
  '....ssssssssd.......'],coat);
  const stride=walk?(frame===2?-1:1):0;
  tile(g,7+stride,26+(frame===2?-1:0),['.wwww','wwwww','swwww','.sssd'],coat);
  tile(g,13-stride,26+(frame===3?-1:0),['wwww.','wwwww','wwwws','dsss.'],coat);
  tile(g,15+stride,19, ['.sww.','swwws','swwws','swws.','.sd..'],coat);
  if(walk||frame===1)tile(g,6-stride,19,['.wws','wwws','wwws','swws','.ss.'],coat);
  else tile(g,1,17,['.wws...','wwwws..','swwwwww','.swwwww','..sswww','....ssd'],coat)
 }
 // Lean toward the next doorway while walking.
 if(walk)g.translate(-2,0);
 tile(g,1,0,[
 '............oo..........',
 '...w......yyyyyy...w....',
 '...ww...yyyyhhyyy.ww....',
 '..wiww.yyhyyyyyyyywiw...',
 '..wiwwwyhyyyyyyyyywww...',
 '..wiiwoyyyyyyyyyyywiww..',
 '.wwwwyyyoooooooyyowiiw..',
 '.wwoyyyyyyyyyyooowwwww..',
 '.wwwwooooooooowwwwwwww..',
 'wwwwwwwwwwwwwwwwwwwwwww.',
 'wwwwwwwwwwwwwwwwwwwwwww.',
 'wwwwwwwwwwwwwwwwwwwwwww.',
 'wwwwwwwwwwwwwwwwwwwwwww.',
 'wwwwwwwwwwwwwwwwwwwwwww.',
 'wwwwwwwwwwwpwwwwwwwwwww.',
 'swwwwwwwwwwbwwwwwwwwwws.',
 '.swwwwwwwwwwwwwwwwwwws..',
 '..sswwwwwwwwwwwwwwwss...',
 '....sssswwwwwwwssss.....',
 '.......dsssssssd........'],coat);
 if(walk)g.translate(-1,0);
 for(const i of [5,15]){
  if(frame===1){r(i,12,4,1,b);r(i+1,11,2,1,b)}
  else tile(g,i,9,['.bbb.','bwwbb','bwbbb','bwbbb','bwaab','.bbb.'],{b,w,a:'#98513e'});
 }
 r(9,15,1,1,b);r(15,15,1,1,b);r(10,16,2,1,b);r(13,16,2,1,b);
 if(walk)g.translate(1,0);
 for(const i of [1,20]){r(i,13,3,1,coat.a);r(i+1,15,2,1,coat.a)}
 g.restore()
}
const fontBits={
 Y:['1100011','1100011','0110110','0011100','0011100','0011100','0011100'],
 '.':['00','00','00','00','00','11','11'],
 M:['1100011','1110111','1111111','1101011','1100011','1100011','1100011'],
 ' ':['00'],
 A:['0011100','0110110','1100011','1100011','1111111','1100011','1100011'],
 p:['000000','000000','111110','110011','110011','110011','111110','110000','110000'],
 s:['000000','000000','011111','110000','011110','000011','111110'],
 S:['011111','110000','110000','011110','000011','000011','111110'],
 T:['111111','111111','001100','001100','001100','001100','001100'],
 R:['111110','110011','110011','111110','111100','110110','110011']
};
function logotype(element,word,main=false){
 const matrix=[];let x=0;
 for(const l of word){
  fontBits[l].forEach((row,y)=>[...row].forEach((c,i)=>{if(c==='1')matrix.push([x+i,y])}));
  x+=fontBits[l][0].length+1;
 }
 const a=$(element);a.width=(x-1)*2+6;a.height=main?25:word==='START'?14:18;
 const g=a.getContext('2d');const r=pen(g);
 if(main)for(const [i,j] of matrix){r(i*2+1,j*2+1,6,7,ink);r(i*2+2,j*2,4,9,ink)}
 for(const [i,j] of matrix){
  if(main)r(i*2+3,j*2+4,2,2,'#399694');
  r(i*2+3,j*2+(main?2:0),2,2,main?(j>5?'#a6ece0':j>4?'#d0f3db':egg):word==='START'?'#46292e':getComputedStyle(a).color)
 }
}
function baseColors(day){
 return day?{
 sky:'#70bdcf',low:'#9fdad7',mist:'#ffe2ac',cloud:'#fff0cb',shade:'#ffcf99',sun:'#ffdf68',
 far:'#75aaa2',hill:'#3c8781',deep:'#265e65',water:'#368fa0',ripple:'#5cbdb9',wave:'#a6e3cf',white:egg,
 dark:ink,wood:'#975252',wood2:'#ca7655',wood3:'#f2a466',wall:'#ffdb9c',glass:'#255562',light:'#98dcca',pane:'#549293',plant:'#387863',leaf:'#77b963',tip:'#c4d874',
 greens:['#235560','#378275','#63ac89'],reds:['#904451','#d4554a','#fc8a59'],blues:['#3e4161','#48749a','#77acbb']
 }:{
 sky:'#202d52',low:'#354b75',mist:'#a37b87',cloud:'#405883',shade:'#695b81',sun:'#ffe389',
 far:'#484b73',hill:'#2f3e60',deep:'#172d48',water:'#28496a',ripple:'#3a6487',wave:'#6b96aa',white:'#ffe7b6',
 dark:'#132639',wood:'#513449',wood2:'#844453',wood3:'#c3795c',wall:'#d78661',glass:'#643748',light:'#ffe38a',pane:'#e68e47',plant:'#1f4851',leaf:'#347274',tip:'#71a28a',
 greens:['#1c3545','#24515b','#337773'],reds:['#632f46','#a84451','#df6655'],blues:['#232f49','#374b70','#546793']
 }
}
function cloudBank(g,c,x,y,size=1){
 const r=pen(g);const rows=[[0,40],[4,37],[6,33],[9,30],[10,29],[14,27],[15,26],[17,23]];
 rows.forEach(([l,h],i)=>r(x+l*size,y-i*size,(h-l)*size,size,i<2?c.shade:c.cloud));
 r(x+42*size,y,6*size,size,c.shade);r(x+8*size,y+2*size,18*size,size,c.shade)
}
function skySea(g,w,c,day,horizon,t,wide=false){
 const r=pen(g),rise=wide?0:7;
 r(0,0,w,124,c.sky);r(0,horizon-33,w,33,c.low);r(0,horizon-13,w,13,c.mist);
 const sun=Math.floor(w*.851);if(eventToday()!==1||!day)disc(g,sun,15,7,c.sun);
 if(!day){
  disc(g,sun-3,12,6,c.sky);
  for(const [i,j] of [[5,34],[7,9],[12,18],[16,6],[23,18],[31,7],[52,8],[61,13],[73,5],[75,24],[81,38],[90,24],[95,34],[96,9],[41,3],[10,27],[68,7]]){
   const a=Math.floor(i*w/100);
   if((i+t)%13===0)continue;
   r(a,j,1,1,egg);if(i%3===0){r(a-1,j,3,1,c.sun);r(a,j-1,1,3,c.sun)}
  }
 }else{
  const x=Math.floor(w*.17);
  for(const [a,b] of [[x-5,14],[x+4,10]])tile(g,a,b,['ww...ww','..w.w..','...w...'],{w:egg})
 }
 cloudBank(g,c,-15,31+rise,2);cloudBank(g,c,w-30,34+rise);
 cloudBank(g,c,Math.round(w*.62),horizon-16);cloudBank(g,c,Math.round(w*.25)-18,horizon-10);
 for(let i=0;i<w;i+=3){
  const z=i/w;
  const f=Math.round(3+Math.max(0,Math.cos(z*13+3)*5+Math.cos(z*27)*3)+Math.max(0,Math.cos(z*22+.8)*5));
  r(i,horizon-f,3,f,c.far)
 }
 for(let i=0;i<w;i+=2){
  const z=i/w;
  const f=Math.round(Math.max(0,11*(1-Math.abs(z-.22)*8),9*(1-Math.abs(z-.78)*9))+Math.sin(i*.33)*.8);
  if(f>0)r(i,horizon-f,2,f,c.hill)
 }
 r(0,horizon,w,124-horizon,c.water);r(0,horizon,w,1,c.wave);
 for(let j=2;j<39;j+=2)for(let i=-1;i<w/29;i++){
  const a=i*29+(j*17+i*i*5+i*j*3+Math.floor(t/4))%23;
  const light=Math.abs(a-sun)<(j/2+3);
  if(light || (i*3+j)%4 && (i+j)%3)r(a,horizon+j,(i+4+j*3)%7+2,1,light?c.sun:(j+i)%5?c.ripple:c.wave)
 }
}
function beacon(g,c,x,y){
 const r=pen(g);r(x-10,y-2,20,2,c.deep);r(x-7,y-4,13,3,c.hill);
 r(x-3,y-15,6,12,c.white);r(x-4,y-7,8,4,c.white);r(x+2,y-14,1,9,c.wood3);
 r(x-3,y-11,6,3,c.reds[1]);r(x-1,y-6,2,3,c.deep);
 r(x-4,y-16,8,2,c.dark);r(x-3,y-20,6,4,c.dark);r(x-2,y-19,4,3,c.sun);
 r(x-4,y-21,8,2,c.reds[1]);r(x-2,y-23,4,2,c.reds[1]);r(x-1,y-24,2,1,c.dark)
}
function littleBoat(g,c,x,y){
 tile(g,x,y,['......m.....','.....wm.....','....wwma....','...wwwmaa...','..wwwwmaaa..','.wwwwwmaaaa.','......m.....','mmmmmmmmmmmm','.rrrrrrrrrr.','..bbbbbbbb..'],{m:c.dark,w:c.white,a:c.sun,r:c.reds[1],b:c.wood});
 pen(g)(x-1,y+10,14,1,c.wave)
}
function bush(g,c,x,y){
 tile(g,x,y,['....ll...','...ltt...','ll.lll.ll','ltldlldlt','.lldldll.','..ldddl..','...ddd...'],{l:c.leaf,t:c.tip,d:c.plant});
 const r=pen(g);r(x+1,y+6,7,2,c.wood3);r(x+2,y+8,5,3,c.wood2);r(x+2,y+11,5,1,c.wood)
}
function sign(g,c,i,x,y){
 const r=pen(g);
 r(x-10,y-7,20,14,c.dark);r(x-9,y-8,18,16,c.dark);
 r(x-8,y-6,16,12,[c.greens[1],c.blues[1],c.reds[1],c.greens[0]][i]);
 const marks=[
 ['wwwwwwwwwwww','w..........w','w..w....w..w','w.w......w.w','w..w....w..w','w..........w','wwwwwwwwwwww','.....ww.....','...wwwwww...'],
 ['..www..www..','.ww.wwwwwww.','wwooowwww.ww','www.wwww.www','wwwwwwwwwwww','www......www','ww........ww'],
 ['wwwwwwwwwwww','w.wwwwwwww.w','ww..wwww..ww','wwww....wwww','wwwwwwwwwwww','wwwwwwwwwwww','wwwwwwwwwwww'],
 ['.wwww..wwww.','w....ww....w','w.ww.ww.ww.w','w....ww....w','w.ww.ww.ww.w','w....ww....w','wwwww..wwwww','.....ww.....']
 ][i];
 tile(g,x-6,y-Math.floor(marks.length/2),marks,{w:egg,o:c.dark,'.':c.dark})
}
function sailAwning(g,c,x,y,n,pal){
 const r=pen(g);
 r(x-1,y+6,n*5+2,6,c.wood);
 for(let i=0;i<n;i++){
  r(x+i*5,y,5,8,i%2?c.white:pal[2]);
  r(x+i*5,y+8,5,2,i%2?c.wall:pal[1]);
  r(x+i*5+1,y+10,3,1,i%2?c.wall:pal[1])
 }
}
function windowpane(g,c,x,y,w,h){
 const r=pen(g);r(x-2,y-2,w+4,h+4,c.wood);r(x-1,y-1,w+2,h+2,c.dark);
 r(x,y,w,h,c.pane);r(x+1,y+1,w-2,h-3,c.light);
 r(x,y+Math.floor(h*.4),w,1,c.glass);r(x+Math.floor(w/2),y,1,h,c.glass);
 r(x-2,y+h+1,w+4,2,c.wood3)
}
function waterfront(g,w,day,t,hasLetter){
 const c=colors(day),r=pen(g);
 skySea(g,w,c,day,84,t);
 paintMonthSky(g,w,day,t,eventToday(),"title");
 beacon(g,c,Math.round(w*(w<200?.787:.755)),w<200?87:85);
 littleBoat(g,c,Math.round(w*(w<200?(eventToday()?.418:.45):.34))+Math.round(Math.sin(t/18)*4),94+(t%8<4?0:1));
 for(let side=0;side<=1;side++){
  g.save();if(side){g.translate(w,0);g.scale(-1,1)}
  const edge=w<200?12:25, roof=side?c.reds:c.greens;
  r(0,53,edge,53,c.wall);r(0,54,edge,5,c.wood2);
  for(let j=0;j<9;j++)r(0,37+j*2,edge-11+j*2,2,j%3===0?roof[2]:roof[1]);
  r(0,54,edge+5,3,roof[0]);r(edge-3,57,3,49,c.wood);
  windowpane(g,c,edge-21,77,14,22);
  sailAwning(g,c,edge-24,65,5,roof);
  r(edge,60,16,2,c.dark);r(edge+9,62,1,6,c.dark);
  g.restore();
  sign(g,c,side?1:3,side?w-edge-10:edge+10,72);
  bush(g,c,side?w-edge-5:edge-4,95)
 }
 // pier
 r(0,106,w,18,c.wood);r(0,106,w,1,c.white);
 for(let i=0;i<w;i+=17){r(i,107,16,7,c.wood3);r(i,111,8,1,c.wood2);r(i+8,108,2,1,c.wood2);r(i,117,15,7,c.wood2);r(i,117,15,2,c.wood)}
 r(0,114,w,1,c.wood2);r(0,115,w,2,c.dark);
 for(const i of [w*.313,w*(w<200?.737:.69),w*.807]){
  const k=Math.round(i);r(k,100,5,8,c.wood);r(k,101,3,6,c.wood2);r(k-1,99,7,2,c.wood3);r(k-1,102,7,2,c.wall)
 }
 // a little gull on the bollard and a folded letter once the postcard is unlocked
 tile(g,Math.round((w<200?.737:.69)*w)-3,92,['......ww..','.....wbwyy','.....www..','.wwwwww...','..ssww....','...www....','....y.....'],{w:egg,b:ink,y:peach,s:'#96b3b8'});
 if(hasLetter)tile(g,Math.round(.81*w)-3,92,['wwwwwwwwww','w.wwwwww.w','ww..ww..ww','wwww..wwww','wwwwwwwwww','wwwwwwwwww','wwwwwwwwww'],{w:egg,'.':red})
}


// The records office looks out over the water through a brass observatory dome.
function archiveOffice(g,c,day,t){
 const r=pen(g),wall=day?'#526387':'#383c61',roof=day?'#287682':'#284763';
 const copper=day?'#eb9b5d':'#cd7e59',gold='#ffda85',trim=day?'#82ccc0':'#50848d';
 // Dome, ribs, lantern and weather vane.
 r(49,23,2,13,c.dark);r(49,24,10,4,c.reds[1]);r(49,24,7,1,c.reds[2]);
 r(45,29,10,6,c.dark);r(46,30,8,4,gold);r(49,30,2,4,c.dark);
 for(let j=0;j<12;j++){
  const half=Math.round(Math.sqrt(1-((11-j)/12)**2)*35);
  const y=34+2*j;
  r(50-half,y,2*half,2,c.dark);r(52-half,y,2*half-4,2,roof);
  for(const k of [-.91,-.53,0,.53,.91])r(49+Math.round(half*k),y,2,2,k<0?trim:c.blues[1]);
 }
 r(10,57,80,6,c.dark);r(10,57,80,2,copper);r(12,59,76,1,gold);
 r(14,63,72,38,wall);r(14,64,72,3,c.dark);
 for(const x of [15,81]){r(x,65,4,34,c.blues[0]);r(x,65,1,33,copper)}
 // Arched transom, gilded windows and a map with red pins.
 r(56,69,21,3,c.dark);r(59,67,15,3,copper);r(62,68,9,2,gold);
 r(21,71,31,23,c.dark);r(22,72,29,21,copper);r(23,73,27,19,day?c.light:gold);
 r(25,75,23,15,day?'#fff0c1':'#efa567');
 for(const [x,y] of [[26,76],[39,77],[32,82]]){
  r(x,y,7,7,egg);r(x+1,y+2,5,1,c.wood2);r(x+1,y+4,3,1,c.wood2);r(x+2,y-1,2,2,red);
 }
 r(20,93,33,2,c.dark);r(20,93,33,1,copper);
 for(const x of [24,76]){
  r(x-3,43,7,9,c.dark);r(x-2,44,5,7,gold);r(x,44,1,7,c.wood);
  r(x-2,47,5,1,c.wood);
 }
 if(t%24<6)tile(g,32,36,['..w..','..w..','wwgww','..w..','..w..'],{w:egg,g:gold})
}
function mainStreet(g,day,t,seen){
 const c=colors(day),r=pen(g),w=streetWidth;
 skySea(g,w,c,day,77,t,true);
 paintMonthSky(g,w,day,t,eventToday(),"town");
 r(0,94,w,3,c.wood3);r(0,97,w,7,c.wood);
 for(let i=0;i<w;i+=16){r(i,94,3,9,c.wood2);r(i,94,3,1,c.wall)}
 r(0,103,w,16,day?'#efbc8a':'#937069');r(0,119,w,5,c.wood);
 for(let i=0;i<w;i+=19){
  r(i,119,18,2,c.wood3);r(i,121,18,3,c.wood2);
  r(i+2,106,3,1,c.wood3);r(i+6,106,1,1,c.wood3);
  r(i+12,115,5,1,c.wood3);r(i+14,116,2,1,c.wood3)
 }
 // 01. Workshop with a copper vent and a small outside workbench
 // 02. Cabinet arcade with a checkerboard parapet
 // 03. Harbour post with a tiled gable and letterbox
 // 04. Bookshop with second-floor flat and striped canopy
 for(let i=0;i<stores.length;i++){
  g.save();g.translate(i*100,0);
  const pal=[c.greens,c.blues,c.reds,c.greens,c.blues][i];
  r(11,102,79,3,c.wood2);r(14,53,72,50,c.wall);r(14,53,6,50,c.wood2);r(82,55,4,48,c.wood2);
  r(14,99,72,4,c.wood);r(14,97,72,2,c.wood3);
  if(i===archiveIndex){archiveOffice(g,c,day,t)}else if(i===0||i===2){
   r(23,32,9,18,c.wood);r(24,33,6,16,c.wood2);r(22,30,11,4,c.wood);r(22,30,11,1,c.wood3);
   if(!i)for(let f=0;f<3;f++){
    const a=(t+f*10)%30;r(25+Math.floor(a/5),28-a,4,2,c.cloud)
   }
   for(let j=0;j<12;j++){
    const l=44-j*3;
    r(l,30+j*2,100-l*2,2,pal[0]);r(l+2,30+j*2,100-l*2-4,2,pal[2]);
    r(l+5,31+j*2,100-l*2-10,2,pal[1])
   }
   r(10,53,80,5,pal[0]);r(10,53,80,2,pal[2]);r(14,58,72,3,c.wood2);
   if(i===0){r(19,64,63,3,pal[0]);r(19,64,63,1,pal[2])}
   else sailAwning(g,c,20,59,12,pal)
  }else if(i===1){
   r(13,37,74,26,pal[0]);r(16,40,68,20,pal[1]);r(12,36,76,2,pal[2]);
   for(let j=0;j<14;j++){r(15+j*5,39+(j%2)*4,5,4,pal[0]);r(15+j*5,58,5,2,j%2?c.reds[2]:c.sun)}
   r(11,61,78,5,c.dark);r(11,61,78,2,pal[2]);r(14,66,72,37,pal[0]);
   for(let j=0;j<3;j++){
    r(21+j*10,66,1,5,c.white); r(20+j*10,69,3,3,j===1?c.sun:c.reds[2])
   }
  }else{
   r(15,35,70,27,c.wood2);r(12,33,76,6,c.wood);r(12,33,76,2,c.wood3);
   windowpane(g,c,20,44,14,11);windowpane(g,c,66,44,14,11);
   sailAwning(g,c,10,60,16,pal)
  }
  // Entry and the shared, interchangeable shop signs
  if(i!==archiveIndex)sign(g,c,i,50,i===1?49:46);
  r(56,71,21,32,c.wood);r(58,72,17,30,c.dark);r(59,73,15,27,pal[1]);
  r(60,75,13,14,c.glass);r(61,76,11,12,c.light);r(66,76,1,12,c.glass);r(61,82,11,1,c.glass);
  r(60,91,3,2,c.sun);r(56,101,21,2,c.wood3);r(55,103,23,1,c.wood);
  if(i===1){
   for(let j=0;j<2;j++){
    const x=22+j*16,k=j?c.reds:pal;
    r(x,75,14,26,c.dark);r(x+1,76,12,24,k[1]);r(x+1,76,12,2,c.sun);r(x+2,79,10,10,c.dark);
    tile(g,x+4,82,['.w..w.','wwwwww','w.ww.w','.wwww.','w....w'],{w:j?c.reds[2]:c.greens[2]});
    r(x,90,14,2,k[2]);r(x+4,89,2,2,c.sun);r(x+9,90,2,1,c.white);r(x+5,94,4,2,c.dark)
   }
  }else if(i!==archiveIndex){
   windowpane(g,c,23,74,26,17);
   if(i===0){
    r(26,79,12,10,c.dark);r(27,80,10,7,pal[1]);r(29,82,5,1,c.white);r(29,84,2,1,c.white);
    r(41,83,6,7,c.wood);r(41,83,6,2,c.wood3);r(24,90,25,2,c.wood3)
   }
   if(i===2){
    r(19,86,13,16,c.wood);r(20,84,11,16,c.reds[1]);r(21,84,9,2,c.reds[2]);
    r(21,88,9,2,c.dark);r(23,93,5,4,egg);r(18,99,15,3,c.reds[0])
   }
   if(i===3){
    for(let j=0;j<7;j++){let h=[9,12,11,8,10,12,9][j];r(24+j*3,90-h,3,h,[c.greens[0],c.reds[1],c.wood3,c.blues[1]][j%4]);r(24+j*3,88,3,1,c.white)}
   }
  }
  // Lamp, flower boxes and souvenir flag
  r(86,70,7,2,c.wood);r(89,72,5,9,c.dark);r(90,73,3,6,c.sun);r(88,80,7,2,c.dark);
  bush(g,c,i===2?40:11,92);bush(g,c,80,93);
  if(seen.has(i)){
   r(78,24,2,23,c.dark);r(77,22,4,3,c.sun);
   r(80,26,12,9,red);r(92,28,3,7,red);
   tile(g,82,28,['.ww.ww.','wwwwwww','.wwwww.','..www..','...w...'],{w:egg})
  }
  g.restore()
 }
}
function strideAt(x){return Math.floor(x/12)%2}
function paintTown(g,w,day,t,x,offset,walking,flip,seen){
 g.save();g.translate(-offset,0);
 mainStreet(g,day,t,seen);
 portDecor(g,streetWidth,day,t,true);
 const r=pen(g);r(x-10,110,20,2,colors(day).wood2);
 const step=strideAt(x);
 littlePino(g,x-13,81-(walking?step:0),walking?step+2:t%36===32?1:0,flip);
 if(!walking){
  const y=71+(t%10<4?1:0);
  tile(g,x-5,y,['bbbbbbbbbbb','byyyyyyyyyb','.byyyyyyyb.','..byyyyyb..','...byyyb...','....byb....','.....b.....'],{b:ink,y:butter})
 }
 g.restore()
}


// 160 × 60. The shopkeeper stands on the counter at (80, 57).
function drawLibrary(g, day) {
  const ink = '#192d44', plum = '#474465', bark = '#975352', cedar = '#c77356'
  const honey = '#f5ad6d', gold = '#ffcf67', paper = '#ffedd2', white = '#fff9ea'
  const pine = '#275a61', leaf = '#439080', mint = '#82c8a0', berry = '#d85c56'
  const sky = day ? '#91d9e1' : '#202d52', sea = day ? '#62bcbc' : '#29476b'
  const back = day ? bark : plum, timber = day ? cedar : bark, edge = day ? honey : cedar
  const r = (x,y,w,h,c) => { g.fillStyle = c; g.fillRect(x,y,w,h) }
  g.save()
  r(0,0,160,60,back)

  // Open window, a crescent moon in the same place as the afternoon sun.
  r(37,4,86,20,sky)
  r(37,24,86,17,sea)
  r(96,8,6,10,day ? gold : paper)
  r(94,10,10,6,day ? gold : paper)
  r(95,9,8,8,day ? gold : paper)
  if (day) {
    r(44,15,21,2,white); r(52,13,10,2,white); r(54,11,5,2,white)
    r(82,19,13,1,white); r(87,18,5,1,white)
  } else {
    r(98,7,7,7,sky); r(100,14,4,1,sky)
    for (const [x,y] of [[49,18],[56,9],[68,16],[82,10],[91,19],[109,12]]) r(x,y,1,1,paper)
    r(73,8,3,1,gold); r(74,7,1,3,gold)
  }
  const hill = day ? leaf : ink, ridge = day ? mint : '#47749b'
  r(43,19,9,5,ridge); r(52,21,6,3,ridge); r(58,23,6,1,ridge)
  r(43,21,6,4,hill); r(49,23,5,2,hill)
  r(101,23,13,2,ridge); r(106,21,8,3,ridge); r(110,19,7,4,ridge)
  r(107,24,10,2,hill); r(111,22,6,3,hill)
  const glint = day ? '#91d9e1' : '#47749b'
  for (const [x,y,w] of [[53,26,6],[70,25,9],[87,27,6],[102,32,8],[48,36,7],[60,38,9],[93,37,6]]) r(x,y,w,1,glint)
  r(97,25,4,1,paper); r(95,28,7,1,paper); r(99,30,4,1,paper); r(95,34,5,1,glint)
  for (let i=0;i<4;i++) r(64-i,21+i*2,1+i,2,white)
  r(66,25,1,4,day ? berry : gold); r(67,27,1,2,day ? berry : gold)
  r(59,30,10,1,ink); r(60,31,8,1,ink); r(61,33,5,1,glint)

  // Tied curtains and the deep sill.
  r(36,40,88,2,edge); r(36,42,88,1,timber); r(36,43,88,2,day ? bark : ink)
  for (const side of [0,1]) {
    const fold = (x,y,w,h,c) => r(side ? 160-x-w : x,y,w,h,c)
    fold(34,4,4,36,timber)
    fold(38,5,10,6,berry); fold(38,11,9,5,berry); fold(38,16,7,5,berry)
    fold(38,21,5,5,berry); fold(38,27,5,5,berry); fold(38,32,7,7,berry)
    fold(38,6,2,32,bark); fold(43,6,2,9,'#f48066'); fold(42,15,2,4,'#f48066')
    fold(41,31,1,7,'#f48066'); fold(37,25,7,2,gold)
  }
  r(0,0,160,4,timber); r(0,3,160,1,edge); r(35,4,90,2,back)

  // Recessed shelves. Leave small gaps and mix upright and stacked books.
  for (const x of [0,124]) {
    for (const y of [4,22,39]) {
      r(x,y,36,3,day ? plum : ink)
      r(x,y+1,2,14,timber); r(x+34,y+1,2,14,timber)
    }
    for (const y of [19,36]) {
      r(x,y,36,3,timber); r(x,y,36,1,edge)
    }
  }
  const book = (x,y,w,h,c) => {
    r(x,y-h,w,h,c)
    r(x,y-h+2,w,1,c === paper ? cedar : paper)
    if (w>3) r(x+1,y-4,w-2,2,c === paper ? bark : gold)
  }
  const flat = (x,y,w,c) => {
    r(x,y,w,4,c); r(x+2,y+1,w-2,2,paper)
  }
  book(4,19,4,11,pine); book(9,19,3,10,mint); book(12,19,4,13,berry)
  flat(19,15,14,pine); flat(21,11,11,honey)
  flat(3,32,10,berry); flat(4,28,10,pine)
  book(17,36,5,12,paper); book(22,36,3,11,honey); book(26,36,5,9,leaf)
  book(3,50,4,9,mint); book(8,50,3,7,gold)
  book(143,19,4,10,gold); book(148,19,4,12,pine); book(152,19,3,12,leaf)
  book(127,36,4,12,leaf); book(132,36,3,9,honey); book(136,36,4,10,berry)
  flat(143,32,13,paper); flat(145,28,11,pine)
  book(141,50,3,10,paper); book(145,50,4,9,pine); book(151,50,5,10,berry)

  // Mantel clock at three.
  r(127,9,13,10,pine); r(129,7,9,2,pine); r(126,18,15,1,ink)
  r(129,11,9,5,paper); r(131,9,5,9,paper); r(130,10,7,7,paper)
  r(133,10,1,4,ink); r(134,13,3,1,ink); r(133,13,1,1,berry)

  // Countertop, a few books, a steaming cup and a potted sprig.
  r(0,48,160,10,edge); r(0,48,160,1,timber)
  r(0,58,160,1,day ? paper : honey); r(0,59,160,1,back)
  r(0,54,9,1,timber); r(96,55,15,1,timber); r(146,52,11,1,timber)
  r(11,55,26,1,timber)
  flat(13,51,22,pine); flat(11,47,21,berry); flat(15,43,19,gold)
  r(45,54,15,1,timber); r(46,53,13,1,paper)
  r(54,46,5,5,white); r(55,47,3,3,back)
  r(47,45,9,7,white); r(48,52,7,1,paper); r(48,45,7,1,bark)
  r(50,40,1,3,white); r(51,38,1,2,white); r(50,36,1,2,white)
  r(114,55,17,1,timber)
  r(121,37,1,10,pine); r(120,35,3,4,leaf); r(121,34,2,2,mint)
  r(116,41,5,3,pine); r(114,39,5,3,leaf); r(114,39,3,1,mint)
  r(122,43,4,2,pine); r(124,40,5,4,leaf); r(127,39,3,3,mint)
  r(116,46,11,9,pine); r(115,46,13,2,mint); r(117,48,2,6,leaf)
  g.restore()
}

// 港町のテーマ。8分音符ごとに時刻を決め、音の開始と余韻は Web Audio に任せる。
function createPortMusic(ctx) {
  // 低音、分散和音の4音、メロディー。0 は休符。
  const score = [
    [36, [60, 67, 71, 76], [76, 0, 79, 0, 86, 0, 84, 0]],
    [35, [59, 64, 67, 74], [83, 0,  0, 79,  0, 76,  0, 0]],
    [33, [57, 64, 67, 72], [ 0, 0, 76, 0, 79, 81,  0, 0]],
    [31, [55, 62, 65, 71], [74, 0,  0, 0,  0,  0,  0, 0]],
    [29, [57, 60, 64, 67], [72, 0, 76, 0, 83,  0, 81, 0]],
    [28, [55, 59, 62, 67], [79, 0,  0, 0, 76,  0, 74, 0]],
    [26, [53, 57, 60, 64], [77, 0,  0, 0,  0, 76,  0, 0]],
    [31, [55, 62, 65, 69], [74, 0,  0, 0,  0,  0,  0, 0]]
  ];
  const wave = parts => ctx.createPeriodicWave(new Float32Array(parts.length), parts);
  const chip = wave([0, 1, 0, .20, 0, .082, 0, .032]);
  const bell = wave([0, 1, .19, 0, .047, .013]);
  const sea = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 2.6), ctx.sampleRate);
  const samples = sea.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  let active;

  function play(s, node, t, end) {
    s.sources.add(node);
    node.onended = () => {
      s.sources.delete(node);
      node.disconnect();
      if (!s.sources.size && active !== s) s.out.disconnect();
    };
    node.start(t);
    if (end !== undefined) node.stop(end);
  }

  function note(s, pitch, t, length, volume, timbre, bus = s.music) {
    const osc = ctx.createOscillator(), env = ctx.createGain();
    if (timbre) osc.setPeriodicWave(timbre);
    osc.frequency.value = 440 * 2 ** ((pitch - 69) / 12);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(volume, t + (timbre ? .012 : .04));
    env.gain.exponentialRampToValueAtTime(.0001, t + length);
    env.gain.linearRampToValueAtTime(0, t + length + .015);
    osc.connect(env).connect(bus);
    play(s, osc, t, t + length + .025);
  }

  function surf(s, now) {
    const wash = ctx.createBufferSource(), low = ctx.createBiquadFilter();
    wash.buffer = sea;
    wash.loop = true;
    low.type = 'lowpass';
    low.frequency.value = s.day ? 410 : 285;
    low.Q.value = -.5;
    const swell = ctx.createGain(), tide = ctx.createOscillator(), depth = ctx.createGain();
    swell.gain.value = .065;
    depth.gain.value = .048;
    tide.frequency.value = s.day ? .142 : .11;
    tide.connect(depth).connect(swell.gain);
    wash.connect(low).connect(swell).connect(s.music);
    play(s, wash, now);
    play(s, tide, now);
  }

  function schedule(s) {
    if (s !== active || ctx.state !== 'running') return;
    const now = ctx.currentTime, beat = s.day ? 30 / 92 : 30 / 70;
    if (s.next < now) s.next = now + .025;
    while (s.next < now + .18) {
      const step = s.step % 8, [bass, chord, line] = score[(s.step >> 3) % 8];
      const t = s.next + (s.day && step % 2 ? .023 : 0);
      if (!step) note(s, bass + 12, t, beat * 6.8, .08);
      if (step % 2 === (s.day ? 1 : 0)) {
        const i = [0, 2, 1, 3][step >> 1];
        note(s, chord[i], t, beat * 4.3, s.day ? .058 : .041, bell);
      }
      // 2周目はフレーズの合間を広く取り、夜は1オクターブ下げる。
      if (line[step] && (s.step < 64 || step % 4 === 0)) {
        const pitch = line[step] - (s.day ? 0 : 12);
        note(s, pitch, t, beat * 3.4, s.day ? .083 : .064, s.day ? chip : bell);
        note(s, pitch, t + beat * 1.5, beat * 3, .016, bell);
      }
      s.step = (s.step + 1) % 128;
      s.next += beat;
    }
  }

  function stop() {
    if (!active) return;
    const s = active, t = ctx.currentTime;
    active = null;
    clearInterval(s.timer);
    s.out.gain.setTargetAtTime(0, t, .008);
    for (const source of s.sources) source.stop(t + .055);
  }

  function start(day) {
    if (ctx.state === 'closed' || active?.day === day) return;
    stop();
    const t = ctx.currentTime;
    const s = active = { day, step: 0, next: t + .045, sources: new Set(),
      music: ctx.createGain(), out: ctx.createGain() };
    s.out.gain.value = 0;
    s.out.gain.setTargetAtTime(.45, t, .07);
    s.music.connect(s.out).connect(ctx.destination);
    surf(s, t);
    schedule(s);
    s.timer = setInterval(() => schedule(s), 65);
  }

  return {start,stop};
}


const url=a=>a.page||'#works/'+a.slug;
function originalImage(src,style,lazy=false){
 const img=new Image();
 img.alt='';img.className=style;
 if(lazy)img.loading='lazy';
 img.src=src;
 return img
}
function originalCover(a,detail=false,lazy=false){
 const cover=document.createElement('span');
 const layout=a.cat===3?'sticker':'';
 cover.className='cover '+layout;
 cover.append(originalImage((detail&&a.detail)||a.hero,'hero-img',lazy));
 return cover
}
const items=works.map(a=>{
 const el=document.createElement('article');

 el.innerHTML='<a class="work" href="'+url(a)+'" target="_blank" rel="noopener"><div class="meta"><h3>'+a.name+'</h3><svg aria-hidden="true" class="icon" viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13"/></svg></div><p>'+a.desc+'</p></a>';
 el.querySelector('.work').prepend(originalCover(a,false,true));
 el.querySelector('.meta').prepend(originalImage(a.icon,'original-icon',true));
 $('.gallery').append(el);
 return {el,a};
});
const districts=[{"name":"港の商店街","nav":"作品一覧","hash":"#works"},{"name":"アプリ工房","nav":"アプリ","ask":"アプリをのぞいていく？","hash":"#apps"},{"name":"ゲーム屋","nav":"ゲーム","ask":"どのゲームで遊ぶ？","hash":"#games"},{"name":"スタンプ郵便局","nav":"スタンプ","ask":"LINEスタンプを見ていく？","hash":"#stickers"},{"name":"港の本屋さん","nav":"note記事","ask":"noteの記事を読んでいく？","hash":"#writings"},
 {name:"U.R.A.調査室",nav:"怪談の報告",ask:"怪談の報告を読んでいく？",hash:"#ura"}];
const stores=districts.slice(1);
const bookshopIndex=3,archiveIndex=4,lastShop=stores.length-1,streetWidth=stores.length*100;
const shops=stores.map(s=>s.name);
const categoryByHash=hash=>districts.slice(0,4).findIndex(d=>d.hash===hash);
const buttons=Array.from(document.querySelectorAll('[data-filter]'));
let active=0;
function choose(category){
 active=category;
 $('#aisle').textContent=districts[category].name;
 buttons.forEach(btn=>btn.setAttribute("aria-pressed",String(Number(btn.dataset.filter)===category)));
 let count=0;
 for(const {el,a} of items){
  el.hidden=category!==0&&a.cat!==category;
  if(!el.hidden)count++
 }
 $("#shown").textContent="全"+count+"件";
}
choose(0);
buttons.forEach(btn=>btn.onclick=()=>{
 const n=Number(btn.dataset.filter);
 choose(n);
 history.replaceState(history.state,'',districts[n].hash)
});
for(const a of document.querySelectorAll('#nav a')){
 const n=categoryByHash(a.hash);
 if(n<0)continue;
 a.addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  choose(n);
  if(location.hash!==a.hash)history.pushState(null,'',a.hash);
  $('#works').scrollIntoView({behavior:'instant'});
  buttons[n].focus({preventScroll:true})
 })
}

let manualTime=null,audio,music,sound=false;
function portSound(){if(!sound||document.hidden||!$('#film-player').paused){music?.stop();return}if(!audio)return;music??=createPortMusic(audio);music.start(document.documentElement.hasAttribute('data-paper'))}
window.addEventListener('pagehide',()=>music?.stop());
function setHarborTime(){
 const now=new Date(),hour=now.getHours();
 syncHarborDate(now);
 const day = manualTime ?? (hour >= 6 && hour < 18);
 document.documentElement.toggleAttribute('data-paper',day);
 $('#tone').setAttribute('aria-label',day?'夜に切り替える':'朝に切り替える');
 $('#auto-tone').setAttribute('aria-pressed',manualTime===null);portSound();document.dispatchEvent(new Event('porttime'));
}
$('#tone').onclick=()=>{
 manualTime=!document.documentElement.hasAttribute('data-paper');
 setHarborTime();playFX('door',manualTime?1.15:.86)
};
$('#auto-tone').onclick=()=>{ manualTime=null;setHarborTime();playFX('cursor') };
setHarborTime();
setInterval(setHarborTime,30000);
window.addEventListener('pageshow',setHarborTime);
document.addEventListener('visibilitychange',setHarborTime);

const crossed=$('#sound-mark').getAttribute('d');
// Short, locally embedded ElevenLabs cues. Never contact a service during playback.

const levels={cursor:.14,confirm:.14,back:.17,cat:.165,paper:.28,stamp:.235,paw:.095,splash:.21,bite:.16,door:.19,reward:.205};
const cueBuffers=new Map(),liveCues=new Set();
let generation=0,previousCue='',lastCueAt=-100;
function muteCues(){
 generation++;
 for(const src of liveCues)src.stop();
 liveCues.clear()
}
function soundBuffer(name){
 if(!cueBuffers.has(name)){
  const bytes=Uint8Array.from(atob(cueData[name]),c=>c.charCodeAt(0));
  cueBuffers.set(name,audio.decodeAudioData(bytes.buffer).catch(()=>null))
 }
 return cueBuffers.get(name)
}
function cueAllowed(){
 return sound&&!document.hidden&&$('#film-player').paused&&!!window.AudioContext
}
async function playFX(name,rate=1){
 if(!cueAllowed())return;
 audio??=new AudioContext();
 if(audio.state==='suspended')audio.resume().catch(()=>{});
 const at=performance.now(),token=generation;
 if(previousCue===name&&at-lastCueAt<65)return;
 previousCue=name;lastCueAt=at;
 const footstep=name==='paw';
 const buffer=await soundBuffer(footstep?'stamp':name);
 if(!buffer||generation!==token||!cueAllowed()||performance.now()-at>500)return;
 if(footstep&&(performance.now()-at>60||pass.open||dlg.open||town.hidden||!pier.hidden||motion.matches))return;
 for(const other of liveCues)if(other.cue===name||liveCues.size>=4){other.stop();liveCues.delete(other)}
 const src=audio.createBufferSource(),gain=audio.createGain();
 src.buffer=buffer;src.cue=name;src.playbackRate.value=rate;
 gain.gain.value=levels[name];
 gain.connect(audio.destination);
 let filter;
 if(footstep){
  // A soft, short tap from the existing ElevenLabs stamp, without its sharp tail.
  filter=audio.createBiquadFilter();
  filter.type='lowpass';filter.frequency.value=1150;filter.Q.value=.35;
  src.connect(filter).connect(gain);
  gain.gain.setValueAtTime(levels.paw,audio.currentTime+.035);
  gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.092);
 }else src.connect(gain);
 src.onended=()=>{liveCues.delete(src);src.disconnect();filter?.disconnect();gain.disconnect()};
 liveCues.add(src);
 if(footstep){src.start(0,.013);src.stop(audio.currentTime+.095)}
 else src.start()
}
$('#film-player').addEventListener('play',muteCues);
window.addEventListener('pagehide',muteCues);
document.addEventListener('visibilitychange',()=>{if(document.hidden)muteCues()});

$('.sound').onclick=()=>{
 sound=!sound;$('.sound').setAttribute('aria-pressed',sound);$('.sound span').textContent=sound?'ON':'OFF';
 $('#sound-mark').setAttribute('d',sound?'M12 6h2v6h-2zm4-3h2v3h-2zm2 3h2v6h-2zm-2 6h2v3h-2z':crossed);sound?playFX('confirm'):muteCues();portSound()
};
const dlg=$('#manual'),cat=$('.cat'),picker=$('#selection');
let index=0;
const labels=['','アプリ','ゲーム','スタンプ'];

const town=$('#town'),pass=$('#logbook'),saveKey='ym-port-stamps-v4',motion=matchMedia('(prefers-reduced-motion: reduce)');
let place=0,tick=0,px=66,facing=true,shift=0,cardDay=true,paperLast=null;
const doors=[...document.querySelectorAll('[data-shop]')], seals=[...document.querySelectorAll('[data-place]')],mapKeys=[...document.querySelectorAll('[data-walk]')];
const dayNow=()=>document.documentElement.hasAttribute('data-paper');
// Keep the old book intact. Four stamps earned *after* the upgrade never unlock a card early.
function readStamps(key,limit){
 try{
  const ids=JSON.parse(localStorage.getItem(key)||'[]');
  if(Array.isArray(ids))return ids.filter(i=>Number.isInteger(i)&&i>=0&&i<limit)
 }catch{$('#memory').hidden=false}
 return []
}
const oldStamps=new Set(readStamps('ym-port-stamps-v3',4));
const previousReward=oldStamps.size===4;
const seen=new Set([...oldStamps,...readStamps(saveKey,seals.length)]);
const hasPostcard=()=>previousReward||seen.size===seals.length;
function badges(){
 const done=seen.size===seals.length,unlocked=hasPostcard();
 const progress=seen.size+'/'+seals.length;
 $('#passport b').textContent=progress;
 $('#passport span').textContent=done?'絵はがき':'旅の手帳';
 $('#passport').classList.toggle('complete',done);
 $('#letter').hidden=!unlocked||$('.title').hidden;
 $('#instructions').hidden=done;
 if(!done)$('#instructions').textContent=previousReward
  ?'これまでの絵はがきはそのまま。U.R.A.調査室で報告を開くと、最後のスタンプが押されます。'
  :'工房、ゲーム屋、郵便局で作品をひとつずつ開き、本屋さんでnote、U.R.A.調査室で報告一覧を開いてね。5つ集めると絵はがきが届きます。';
 $('#postcard').hidden=!unlocked;
 seals.forEach((b,i)=>{
  b.dataset.earned=seen.has(i);
  b.setAttribute('aria-label',shops[i]+'（'+stores[i].nav+'）'+(seen.has(i)?' 訪問済み':' 未訪問')+'。お店へ行く')
 });
 for(const b of document.querySelectorAll('.trip-status')){
  b.classList.toggle('complete',done);
  b.querySelector('span').textContent=done?'絵はがきを見る':(b.id==='book-status'&&!seen.has(bookshopIndex)?'旅の手帳':'スタンプ')+' '+progress;
  b.setAttribute('aria-label',done?'絵はがきを見る':'スタンプ '+progress+'。旅の手帳を見る')
 }
 $('#how-to').textContent=town.hidden?(picker.hidden?(done?'5つ集めた記念に、絵はがきが届きました。':previousReward?'U.R.A.調査室に新しいスタンプがあります。':'5つ集めると、絵はがきが届きます。'):(place===2?'A で開く　B で町へ':'左右で選ぶ　A で開く　B で町へ')):'左右で歩く　A で入る　B で戻る';
 $('#walk span').textContent=town.hidden?(picker.hidden?'港町を歩く':'港町へ戻る'):'タイトルへ';
 if(!pier.hidden)pierLabels()
}
function award(i){
 if(seen.has(i))return;
 seen.add(i);try{localStorage.setItem(saveKey,JSON.stringify([...seen]))}catch{$('#memory').hidden=false}
 badges();
 if(seen.size===seals.length)playFX('reward');else playFX('stamp',1+i*.03);
 const el=i===archiveIndex?$('#ura-status'):i===bookshopIndex?$('#book-status'):$('.serial');
 if(!motion.matches)el.animate([{transform:'scale(1)'},{transform:'scale(1.12) rotate(-4deg)'},{transform:'scale(1)'}],{duration:500,delay:150});
}
let lastWalkTime=0,walkFrame=0,lastTap=-Infinity,alternatePaw=false;
function walkAgain(){walkFrame=0;if(!town.hidden&&!dlg.open&&!pass.open)paint()}
function paint(){
 const day=dayNow(),compact=matchMedia('(max-width:760px)').matches,w=compact?182:256;
 const face=$('#harbor'),scene=$('#street-art'),still=motion.matches;
 if(face.width!==w){face.width=scene.width=w}
 if(day!==paperLast){
  logotype('#mark','Y.M Apps');
  drawLibrary($('#library').getContext('2d'),day);paperLast=day
 }
 const frame=still?0:tick;
 if(!pier.hidden){paintPier(w,day,frame);return}
 if(town.hidden){
  const main=face.getContext('2d');waterfront(main,w,day,frame,hasPostcard());portDecor(main,w,day,frame,false);
 }else{
  const target=66+100*place;
  const dir=Math.sign(target-px);
  if(dir)facing=dir>0;
  if(still)px=target;
  else if(dir){
   const now=performance.now();
   const elapsed=lastWalkTime?Math.max(0,Math.min(70,now-lastWalkTime)):8;
   const distance=Math.abs(target-px);
   const speed=distance>112?345:205;
   const advance=Math.min(distance,Math.floor(speed*elapsed/1000));
   if(advance){
    const wasRaised=strideAt(px);
    px+=advance*dir;lastWalkTime=now;
    // Sound only on a visible landing, skipping alternate strides during a sprint.
    if(wasRaised&&!strideAt(px)&&now-lastTap>=105&&cueAllowed()&&!pass.open&&!dlg.open){
     alternatePaw=!alternatePaw;lastTap=now;
     playFX('paw',alternatePaw?.77:.84);
    }
   }
  }
  const walking=px!==target;
  if(walking&&!walkFrame)walkFrame=requestAnimationFrame(walkAgain);
  if(!walking)lastWalkTime=0;

  shift=Math.max(0,Math.min(streetWidth-w,px-w/2));
  paintTown(scene.getContext('2d'),w,day,frame,px,shift,walking,facing,seen);
  doors.forEach((b,i)=>{
   b.style.width=(95/w*100)+'%';b.style.left=((i*100-shift+5)/w*100)+'%';
   b.tabIndex=i===place?0:-1
  });
 }
 for(const a of [$('#pino'),$('#keeper')]){
  const g=a.getContext('2d');g.clearRect(0,0,26,30);
  littlePino(g,0,0,frame%41===38?1:0)
 }
}
function setKeys(){
 if(!pier.hidden){pierLabels();paint();return}
 const map=!town.hidden;
 $('#left').setAttribute('aria-label',map?'左のお店':'前の作品');
 $('#right').setAttribute('aria-label',map?'右のお店':'次の作品');
 const {name,ask}=stores[place];
 $('#enter-shop span').textContent=ask;
 $('#enter-shop').setAttribute('aria-label',name+'。'+ask+' Aで入る');
 doors.forEach((btn,i)=>btn.classList.toggle('visiting',i===place));
 mapKeys.forEach((btn,i)=>btn.setAttribute('aria-pressed',i===place));
 badges();paint();
}
function showTown(i=0,instant=false){
 if(!pier.hidden)leavePier(false);
 const go=(i+stores.length)%stores.length;
 const wrap=i<0||i>=stores.length;
 if(town.hidden||instant||wrap){
  px=66+go*100;
  if(wrap)facing=i>=stores.length;
  else if(instant||go!==place)facing=go<stores.length-1;
 }
 lastWalkTime=0;
 town.hidden=false;$('.title').hidden=picker.hidden=true;place=go;
 setKeys()
}
function toTitle(){
 $('.title').hidden=false;town.hidden=picker.hidden=true;place=0;setKeys();playFX('back')
}
function teleport(i){
 if(pass.open)pass.close();
 $('#film-player').pause();
 if(dlg.open)dlg.close();
 history.replaceState(null,'','#top');document.title=homeTitle;
 showTown(i,true);window.scrollTo({top:0,behavior:'instant'});$('#enter-shop').focus({preventScroll:true})
}
function goInside(i){
 place=i;
 if(i===bookshopIndex||i===archiveIndex){
  showTown(i,true);
  const {hash}=stores[i];
  if(location.hash!==hash)location.hash=hash;
  $(hash).scrollIntoView({behavior:'instant'});
  $(i===archiveIndex?'#ura-return':'#return-town').focus({preventScroll:true});
  award(i);return
 }
 pick(works.findIndex(a=>a.cat===i+1))
}
function lineup(){return works.map((a,i)=>a.cat===place+1?i:-1).filter(i=>i>=0)}
function pick(n){
 if(!pier.hidden)leavePier(false);
 index=(n+works.length)%works.length;
 const a=works[index];place=a.cat-1;
 $('.title').hidden=town.hidden=true;picker.hidden=false;
 const group=lineup();
 $('#count').textContent=shops[place]+'　'+(group.indexOf(index)+1)+' / '+group.length;
 $('#game-title').textContent=a.name;
 $('#chosen').replaceChildren(originalCover(a));$('#prev').disabled=$('#next').disabled=group.length===1;
 $('#selection .help span:first-child').hidden=group.length===1;
 setKeys();playFX('cursor',.95+(index%5)*.035)
}
function step(delta){
 if(!pier.hidden){goFromPier(delta);return}
 if(!town.hidden&&((place===lastShop&&delta>0)||(place===0&&delta<0))){enterPier();return}
 if(picker.hidden){showTown(town.hidden?(delta>0?0:lastShop):place+delta);return}
 const group=lineup();if(group.length>1)pick(group[(group.indexOf(index)+delta+group.length)%group.length])
}
function genre(delta){
 if(!pier.hidden){goFromPier(delta);return}
 if(picker.hidden){step(delta);return}
 const i=(place+delta+3)%3;goInside(i)
}
function back(){
 if(!pier.hidden){leavePier();playFX('back');return}
 if(dlg.open){leaveWork();return}
 if(!picker.hidden){showTown(place);return}
 if(!town.hidden){toTitle();return}
 jump();playFX('back')
}
function decide(){
 if(!pier.hidden){castLine();return}
 if(!picker.hidden)enterWork(index);
 else if(!town.hidden)goInside(place);
 else showTown()
}
function jump(){
 cat.classList.remove('jump');void cat.offsetWidth;cat.classList.add('jump');cat.onanimationend=()=>cat.classList.remove('jump')
}
// Each card borrows the actual scene and palette from the game.
const postcards = [
 {
  id:'seaside', name:'海辺',
  draw(g,day){
   waterfront(g,224,day,2,true);
   portDecor(g,224,day,2,false);
   littlePino(g,47,80);
  },
  crop:[0,6,224,112]
 },
 {
  id:'fishing', name:'桟橋で釣り',
  draw(g,day){
   drawPier(g,224,day,17,'wait',1,eventToday());
  },
  crop:[0,8,224,112]
 },
 {
  id:'bookshop', name:'本屋さん',
  draw(g,day){
   drawLibrary(g,day);
   littlePino(g,67,25,day?0:1);
   tile(g,69,46,[
    'ggggggggg....ggggggggg',
    'gwwwwwwwwggggwwwwwwwwg',
    'gwwwwwwwwwwwwwwwwrrwwg',
    'gwwbbbbbwwwwwwbbbrrwwg',
    'gwwwwwwwwwbbwwwwwrrwwg',
    'gwwbbbbwwwbbwwbbbbwwwg',
    'gwwwwwwwwwbbwwwwwwwwwg',
    'gggggggggwwwwggggggggg',
    '.........gggg.........'
   ],{g:fir,w:egg,r:red,b:'#deb583'});
  },
  crop:[24,2,112,56]
 },
 {
  id:'studio', name:'仕事部屋',
  draw(g,day){
   drawStudio(g,day,day?8:21,day?'pc':'coffee');
  },
  crop:[10,8,160,80]
 }
];
const thankYouLetter = [
 'スタンプ全部集めてくださったんですね！',
 '自分が作ったものを、こうして誰かが見に来てくれる。',
 'やっぱり、うれしいです。',
 '遊びに来てくれて、ありがとうございました！',
];
let postcardIndex=0;
function souvenir(){
 const a=$('#souvenir'),g=a.getContext('2d'),r=pen(g);
 const card=postcards[postcardIndex];
 const scene=sheet(224,124);
 card.draw(scene.getContext('2d'),cardDay);
 g.imageSmoothingEnabled=false;
 r(0,0,a.width,a.height,'#fffaec');
 g.drawImage(scene,...card.crop,40,36,1120,560);

 // Keep the four lines and the signature in the PNG as well as the screen reader text.
 g.fillStyle=ink;
 g.font='bold 44px dot, sans-serif';
 g.textAlign='left';
 thankYouLetter.forEach((line,i)=>g.fillText(line,49,663+65*i,1102));
 g.drawImage($('#head'),930,897,78,60);
 g.textAlign='left';g.fillStyle=fir;g.font='bold 48px dot, sans-serif';
 g.fillText('PINO',1026,949);

 const which=cardDay?'朝':'夜';
 $('#card-index').textContent=(postcardIndex+1)+' / '+postcards.length;
 $('#card-title').textContent=card.name+'・'+which;
 $('#flip-time').textContent=cardDay?'夜の絵へ':'朝の絵へ';
 a.setAttribute('aria-label',card.name+'、'+which+'の絵はがき。\n'+thankYouLetter.join('\n')+'\n\nPINO');
}
function openPass(){
 playFX('paper');stopLine();refreshRecord();badges();pass.showModal();pass.scrollTop=0;
 if(hasPostcard()){
  cardDay=dayNow();
  souvenir();
  document.fonts.ready.then(()=>{if(pass.open)souvenir()});
 }
}
function turnCard(step){
 postcardIndex=(postcardIndex+step+postcards.length)%postcards.length;
 souvenir();playFX('paper');
}
$('#card-prev').onclick=()=>turnCard(-1);
$('#card-next').onclick=()=>turnCard(1);
$('#flip-time').onclick=()=>{cardDay=!cardDay;souvenir();playFX('paper')};
$('#postcard').addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();turnCard(e.key==='ArrowLeft'?-1:1);
});
let cardTouch;
$('#souvenir').addEventListener('touchstart',e=>{
 cardTouch=e.touches.length===1?e.touches[0]:null;
},{passive:true});
$('#souvenir').addEventListener('touchend',e=>{
 if(!cardTouch||e.touches.length)return;
 const dx=e.changedTouches[0].clientX-cardTouch.clientX;
 const dy=e.changedTouches[0].clientY-cardTouch.clientY;
 cardTouch=null;
 if(Math.abs(dx)>38&&Math.abs(dx)>Math.abs(dy)*1.4)turnCard(dx<0?1:-1);
},{passive:true});
$('#save-card').onclick=()=>{
 const a=document.createElement('a');
 a.download='PINO-'+postcards[postcardIndex].id+'-'+(cardDay?'morning':'night')+'.png';
 a.href=$('#souvenir').toDataURL('image/png');a.click()
};

$('#walk').onclick=()=>{if(!pier.hidden){leavePier();return}if(town.hidden)teleport(place);else toTitle()};
$('#passport').onclick=$('.serial').onclick=$('#book-status').onclick=$('#ura-status').onclick=$('#letter').onclick=openPass;
$('#shut').onclick=()=>pass.close();
pass.addEventListener('keydown',e=>{if(e.key==='b'||e.key==='B'){e.stopPropagation();pass.close()}});
pass.onclick=e=>{if(e.target!==pass)return;const r=pass.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)pass.close()};
$('#to-town').onclick=()=>{const i=shops.findIndex((s,i)=>!seen.has(i));teleport(i===-1?place:i)};
$('#return-town').onclick=()=>teleport(bookshopIndex);
$('#ura-return').onclick=()=>teleport(archiveIndex);
$('#enter-shop').onclick=()=>goInside(place);$('#go-left').onclick=()=>step(-1);$('#go-right').onclick=()=>step(1);
$('#pick-back').onclick=back;
doors.forEach((b,i)=>b.onclick=()=>goInside(i));
seals.forEach((b,i)=>b.onclick=()=>teleport(i));
mapKeys.forEach((b,i)=>b.onclick=()=>showTown(i));
$('#writings').addEventListener('click',e=>{if(e.target.closest('#read-note,#note-pin,.note-row'))award(bookshopIndex)});
$('#ura').addEventListener('click',e=>{if(e.target.closest('a'))award(archiveIndex)});
for(const a of document.querySelectorAll('a[href="#writings"]'))a.addEventListener('click',()=>award(bookshopIndex));
for(const a of document.querySelectorAll('a[href="#ura"]'))a.addEventListener('click',()=>award(archiveIndex));
// 港町の季節のおまもり。月は 1〜12、左上から 24 × 24 ドット。
function drawCharm(g,month,x=0,y=0) {
  if (!Number.isInteger(month) || month<1 || month>12) return;
  const palette={
    k:'#282640', b:'#7b4045', d:'#bb6651', m:'#d7b194', w:'#fffcf0', s:'#ffdfcc',
    a:'#fff19b', y:'#ffce3d', o:'#ff9239', j:'#dd5626', r:'#ed3844', e:'#9e2044',
    h:'#ffdeeb', p:'#ff9ebd', i:'#ee5a8c', v:'#15565b', g:'#21966d', l:'#82d458',
    c:'#b9f3a3', n:'#354e9a', t:'#337eee', u:'#70d8ff', q:'#7545b6', f:'#ae86ef',
    z:'#e5ccff'
  };
  // 重なった部品にも細い縁をつけ、組み立て済みの図柄だけを再利用する。
  const cache=drawCharm.tiles ??= [];
  if (!cache[month]) {
    const pixels=Array.from({length:24},()=>Array(24).fill('.'));
    function piece(left,top,rows,outline=true) {
      const dots=[];
      rows.forEach((row,j)=>[...row].forEach((color,i)=>{
        if (color!=='.') dots.push([left+i,top+j,color]);
      }));
      if (outline) for (const [a,b] of dots) {
        pixels[b][a-1]=pixels[b][a+1]=pixels[b-1][a]=pixels[b+1][a]='k';
      }
      for (const [a,b,color] of dots) pixels[b][a]=color;
    }
    switch (month) {
      case 1: // 鏡餅。三方の上に紅白の敷き紙と橙。
        piece(2,16,[
          'yyyyyyyyyyyyyyyyyyyy',
          'oooooooooooooooooooo',
          '...jyyyyyyyyyyyyo...',
          '...oyyyybbbbyyyyo...',
          '...oyyyybkkbyyyyo...',
          '...oyyyybbbbyyyyo...'
        ]);
        piece(2,12,[
          '....wwwwwwwwwwww....',
          '..wwwwwwwwwwwwwwss..',
          '.wwwwwwwwwwwwwwwwss.',
          '.wwwwwwwwwwwwwwwsss.',
          '..sswwwwwwwwwwssss..',
          'rrrreeerrrrrreeerrrr',
          '..rrr...errr...rrr..',
          '.........er.........'
        ]);
        piece(5,7,[
          '....wwwwww....',
          '..wwwwwwwwws..',
          '.wwwwwwwwwwws.',
          'wwwwwwwwwwwwss',
          'wwwwwwwwwwwsss',
          '.sswwwwwwssss.'
        ]);
        piece(8,1,[
          '......llgg',
          '....gllgg.',
          '..oogg....',
          '.yaoooo...',
          'oyoooooj..',
          'oooooooj..',
          '.ooojjj...'
        ]);
        break;
      case 2: // いちごとラズベリーのハートチョコ。下の縁はミルクチョコ。
        piece(8,2,[
          '..hhh....hhh..',
          '.hpppp..hpppi.',
          'hpwwpppppppppi',
          'hpwpppppppwppi',
          'pppppppppwpppi',
          'ipppppppwpppii',
          '.ipppppwpppiib',
          '..ipppwpppiib.',
          '...ippippiib..',
          '....ipppiib...',
          '.....iiibb....',
          '......bb......'
        ]);
        piece(1,7,[
          '..pppp....pppp..',
          '.prrrrp..prrrre.',
          'prwwrrrrrrrrrrre',
          'prwrrrrrrrrrrrre',
          'prrrrrrrrrrrrrre',
          'rrrrrrrrrrrrrree',
          'errrrrrrrrrrrebb',
          '.errrrrrrrrrebb.',
          '..errrrrrrrebb..',
          '...errrrrrebb...',
          '....errrrebb....',
          '.....erreebb....',
          '......eebb......',
          '.......bb.......'
        ]);
        piece(3,2,['.y.','yay','.y.'],false);
        piece(18,17,['.y.','ywy','.y.'],false);
        break;
      case 3: // ひな人形。烏帽子と笏、花の冠と扇。
        piece(1,19,['rrrrrrrrrrrrrrrrrrrrrr','eeeeeeeeeeeeeeeeeeeeee','..yy..............yy..']);
        piece(1,1,[
          '....kk....',
          '....nk....',
          '....nk....',
          '...kkkk...',
          '..knnnkk..',
          '.knkkkkkk.',
          '.kksssskk.',
          '.kwwwwwwk.',
          '.kwkwwkwk.',
          '.kpwwwwpk.',
          '..kssssk..',
          '..uwkkwu..',
          '.utuwnttu.',
          '.uttnyttt.',
          'uuttnytttn',
          'utwtnytnun',
          'tnutnytnwn',
          'nnntnnntnn',
          '.yyyyyyyy.'
        ]);
        piece(13,2,[
          '....yy....',
          '..yayyyy..',
          '...oyyo...',
          '..kkkkkk..',
          '.kqkkkkkk.',
          'kkkksskkkk',
          'kkwwwwwwkk',
          'kkwkwwkwkk',
          'kkpwwwwpkk',
          'kkksssskkk',
          'kkpwkkwpkk',
          '.pipweiii.',
          '.pieeeiri.',
          'ppiyyyyipi',
          'piyaayayir',
          'iewoyyoepi',
          'eeieooeiee',
          '.yyyyyyyy.'
        ]);
        break;
      case 4: // 桜。五枚の花びらの先をそれぞれ二つに割る。
        piece(1,2,[
          '........hh..hh........',
          '.......hwwhhwwp.......',
          '.......hwwwwwpp.......',
          '.......hwwwwhpp.......',
          '..hh...phwwwhpi...hh..',
          '.hwwhh..phwhpi..hhwwp.',
          'hwwwwwh.hphpip.hhwwwpp',
          '.hwwwwwhpppppphhwwwhp.',
          '..hwwwpppayyapppwwhp..',
          '.hwwhppayiyyiiypphwpp.',
          '.pppppiiyyyyyyiippppi.',
          '..iiiippaiyyiappiiii..',
          '.....pppiyiiypipp.....',
          '....pwhhpipiiphhpp....',
          '...pwwwhpipiipwwhpp...',
          '...hwwwhpi..iphwwhp...',
          '...hwwhpp....ipwwhp...',
          '...ph.ppi....ipp.hp...',
          '.......i......i.......'
        ]);
        break;
      case 5: // こいのぼり。風車のついた竿と、大小二匹の鯉。
        piece(1,1,[
          '..yo..',
          'y.ay.o',
          'oywwyo',
          '..yo..',
          '.o..y.',
          '..ym..',
          '..ym..',
          '..ym..',
          '..ym..',
          '..ym..',
          '..ym..',
          '..ym..',
          '..ym..',
          '..ym..',
          '..ym..',
          '..ym..',
          '..ym..',
          '..ym..',
          '..ym..',
          '..ym..',
          '..ym..',
          '..ym..'
        ]);
        piece(5,5,[
          '..uuuuuuuuuu....u.',
          '.uwwwunnnntttuuut.',
          'uwkkwutuutuutttt..',
          'uwkkwuntuntuntn...',
          '.uwwwutuutuutttt..',
          '.tttttnnntnntuuut.',
          '...nnnnnnnnnn..nt.'
        ]);
        piece(5,14,[
          '..pppppppp...p.',
          '.pwwwprrerrppr.',
          'pwkkwprprprrr..',
          'pwkkwpepeper...',
          '.pwwwprprprrr..',
          '..rrrreeerrppr.',
          '....eeee....er.'
        ]);
        break;
      case 6: { // あじさい。一つずつ、花弁の色を変えて丸い房に。
        piece(1,13,[
          'clll...............llc',
          'lcllll...........llccl',
          'glclggll......llggcllg',
          'gglclgggll..glgggclggg',
          '.gggclggggggggggclggv.',
          '.vgggclgggvvgggclggv..',
          '..vggggclgvvgclgggv...',
          '...vvggggcvcggggvv....',
          '......vvvvvvvv........'
        ]);
        piece(2,2,[
          '.......fffff........',
          '....ffqqqqqqqff.....',
          '..ffqqqqqqqqqqqff...',
          '.fqqqqqqqqqqqqqqqf..',
          '.qqqqqqqqqqqqqqqqq..',
          'qqqqqqqqqqqqqqqqqqq.',
          'qqqqqqqqqqqqqqqqqqq.',
          'qqqqqqqqqqqqqqqqqqqn',
          'nqqqqqqqqqqqqqqqqqqn',
          'nqqqqqqqqqqqqqqqqqqn',
          'nqqqqqqqqqqqqqqqqqqn',
          '.nqqqqqqqqqqqqqqqqn.',
          '..nqqqqqqqqqqqqqqn..',
          '...nnqqqqqqqqqqnn...',
          '.....nnnnnnnnnn.....'
        ]);
        function floret(a,b,light,dark) {
          piece(a,b,[
            '.'+light+light+'.'+dark+'.',
            light+light+light+dark+dark+dark,
            '.'+light+'wa'+dark+dark,
            light+dark+'ay'+light+'.',
            dark+dark+dark+light+light+dark,
            '.'+dark+'.'+dark+dark+'.'
          ],false);
        }
        floret(4,5,'u','t'); floret(9,2,'z','f'); floret(14,5,'z','f');
        floret(4,10,'f','q'); floret(13,10,'u','t'); floret(8,8,'h','f');
        break;
      }
      case 7: // 七夕。笹の葉、金の星、三色の短冊。
        piece(2,1,[
          '.............cllll..',
          '......cll..lllggg...',
          '.......lglgggg......',
          '........lgg..clllll.',
          '........lgvg..llgggg',
          '...cllllgv.gg....gg.',
          '..llggglgv..gll.....',
          '.lg...lgv....gll....',
          'g....lgv.....vgl....',
          '....lggv..clllll....',
          '...lg.gvgggggggl....',
          '..lg..gv....g..gg...',
          '......gv....g...g...',
          '......gv.........g..',
          '......gv............',
          '..clllgv............',
          '.llgggvv............',
          '.gg...gv............',
          'g.....gv............',
          '......gv............',
          '......gv............',
          '......gv............'
        ]);
        piece(2,10,['.y..','.hpi','hppr','hppi','ppri','ppir','piri','ir..']);
        piece(18,6,['.y..','auut','uuut','uutn','uutn','uttn','.tnn','..nn']);
        piece(12,14,['.y.','wwy','ayo','ayo','yyo','yoo','yo.']);
        piece(2,1,['..y..','.aya.','yywyy','.yyy.','.y.y.'],false);
        piece(18,17,['..a..','..y..','aywya','..y..','..a..'],false);
        break;
      case 8: // 夏祭り。灯りの透ける赤提灯と房飾り。
        piece(7,1,[
          '...yyyy...',
          '..y....o..',
          '.y......o.',
          'knnnnnnnkk',
          'kyyyyyyyyk'
        ]);
        piece(7,17,[
          'kyyyyyyyyk',
          '.knnnnnkk.',
          '....yo....',
          '...oyyo...',
          '...oyyo...'
        ]);
        piece(4,5,[
          '....rrrrrrrr....',
          '..rppoooooorre..',
          '.rrroooooooorre.',
          '.rpwoyyyyyyoore.',
          'erprroooooorrree',
          'rrpwooooooooorre',
          'rrpoyyyyyyyyyrre',
          'errroooooooorree',
          'rrpoyyyyyyyyyrre',
          'erpooyyyyyyooree',
          '.erroooooooorree',
          '.errooooooooree.',
          '..errrrrrrrree..',
          '....eeeeeeee....'
        ]);
        break;
      case 9: { // お月見。月と六つのお団子、風になびくすすき。
        piece(2,1,[
          '....yyyy....',
          '..yaaaaayy..',
          '.yaaaaaaayo.',
          '.yaaaaayayo.',
          'yaaaaayyyayo',
          'yaaaaayayayo',
          'yaaaaaaaayyo',
          '.yaaaaaayyo.',
          '.yyaaaayyyo.',
          '..oyyyyyyo..',
          '....oooo....'
        ]);
        piece(14,3,[
          '......ay.',
          '.ay..ayy.',
          'ayy..ay..',
          'yy..ay..a',
          'y.o.y..ay',
          '..oy..ayy',
          '...y..yy.',
          '...y.oy..',
          '...y.o...',
          '...yo....',
          '....o...l',
          '....o..l.',
          '....o.l..',
          '....ol...',
          '....og...',
          '....vg...',
          '....vg...',
          '....vg...'
        ]);
        piece(1,17,[
          'yyyyyyyyyyyyyyyy',
          'oooooooooooooooo',
          '...oyyybbyyyo...',
          '...oyybkkbyyo...',
          '...oyyybbyyyo...'
        ]);
        const rice=['.ww.', 'wwws', 'wwws', '.ss.'];
        for (const [a,b] of [[7,5],[4,9],[10,9],[2,13],[7,13],[12,13]]) piece(a,b,rice);
        break;
      }
      case 10: // ハロウィン。へたを曲げ、目と口をくり抜いたかぼちゃ。
        piece(8,1,[
          '.....llg.',
          '...llggg.',
          '..lggv...',
          '..lgv....',
          'glggvgg..'
        ]);
        piece(1,5,[
          '.......yyyyyy.........',
          '...yyyyooooyyyyyyyy...',
          '..yyaaojyooyojyyyoyy..',
          '.yyaaojyyooyyojoyoooj.',
          '.yyaojyyooyyyyojyoooj.',
          'yyyojyyoyyyyyyyojyoooj',
          'ooyojykyyyyyyyykyjoooj',
          'oyojykkkyyyyyykkkyojjj',
          'ooojkkkkkyyoykkkkkyojj',
          'ooojyyyyyykkyyyyyyoojj',
          'ooojyoyyyyyyyyyyooyojj',
          'joojykyyyyyyyyyykyoojj',
          '.joojkkyykkkkyykkjooj.',
          '.jjooojkkkkkkkkjoojjj.',
          '..jjooojkkyykkjoojjj..',
          '....jjjoooooyoojjj....',
          '.......jjjjjjjj.......'
        ]);
        break;
      case 11: // 紅葉。七つの裂片をもつもみじ。
        piece(1,1,[
          '..........y...........',
          '..........yo..........',
          '.........oyor.........',
          '.........oyor.........',
          '...y....oyyorr....y...',
          '...oyo...oyor...oyo...',
          '...oyyo.royorr.oyyr...',
          '....oyyo.oyor.oyyr....',
          '....royyooyoroyyrr....',
          'yor.royyroyoroyrrr.roy',
          '.oyyrroyrryoroyrrryyo.',
          '..oyyyrroyyoroorryyo..',
          '..roroyyrroyorryyorr..',
          '....rroroyyyyyoorr....',
          '.....rrrroyoorrrr.....',
          '...rrooooororoooorr...',
          '..rorrrrerjoerrrrror..',
          '.rrreee...jo...eeerrr.',
          '..........jo..........',
          '...........jo.........',
          '............jo........',
          '.............oo.......'
        ]);
        break;
      case 12: // 星と金のガーランド、色とりどりのオーナメント。
        piece(8,19,['..ddbb..','oyyyyyoj','jooooooe']);
        piece(2,5,[
          '.......clllgg.......',
          '......cllggggg......',
          '.....clwrgggayg.....',
          '....cllrrgayygvg....',
          '......ggayygvg......',
          '.....layygguwgg.....',
          '....cllggggutggg....',
          '...clgggpggggaayg...',
          '..clgggirggayyggvg..',
          '.cggggggayygggggvvg.',
          '...ggayygggggwrgg...',
          '..cllygguwgggrrggg..',
          '.clgggggutgggggggvg.',
          'gggggggvvggggvvgggvg',
          'vvvggvv..vvvv..vvggv'
        ]);
        piece(8,1,[
          '...yy...',
          '...ay...',
          'yaaayyyy',
          '.yaayyo.',
          '..yyyo..',
          '.yy..yo.'
        ]);
        break;
    }
    cache[month]=pixels.map(row=>row.join(''));
  }
  tile(g,x,y,cache[month],palette);
}

// 港の釣り図鑑。季節は春から順に 0〜3、通年は -1。
const pierCatch = [
  {id:'aji',     name:'アジ',             season:-1, when:'day',   rare:false, bonus:false, note:'黄色いしっぽで、波に小さなサインを書いた。'},
  {id:'ishidai', name:'イシダイ',         season:-1, when:'day',   rare:false, bonus:false, note:'しましまの仲間が集まると、海の中に横断歩道ができる。'},
  {id:'mebaru',  name:'メバル',           season:-1, when:'night', rare:false, bonus:false, note:'まんまるの目に、港の明かりがひとつずつ映っている。'},
  {id:'ika',     name:'アオリイカ',       season:-1, when:'night', rare:false, bonus:false, note:'桟橋から手を振ると、十本いっぺんに振り返してくれた。'},
  {id:'madai',   name:'マダイ',           season: 0, when:'any',   rare:false, bonus:false, note:'海の底でも桜が咲いた、と小さなエビたちが騒いでいる。'},
  {id:'tobiuo',  name:'トビウオ',         season: 1, when:'any',   rare:false, bonus:false, note:'今日こそ、あの白いヨットを飛び越えるつもりだ。'},
  {id:'sanma',   name:'サンマ',           season: 2, when:'any',   rare:false, bonus:false, note:'銀色のひとすじが、夕焼けの海をすっと切り分けた。'},
  {id:'fugu',    name:'フグ',             season: 3, when:'any',   rare:false, bonus:false, note:'雪だるまに会いたくて、まんまるにふくらんできた。'},
  {id:'ryugu',   name:'リュウグウノツカイ', season:-1, when:'any', rare:true,  bonus:false, note:'長い赤いリボンの先に、竜宮城からの手紙が結んである。'},
  {id:'manbo',   name:'金のマンボウ',     season:-1, when:'any',   rare:true,  bonus:false, note:'海に落ちたお日さまかと思ったら、のんびり昼寝の途中だった。'},
  {id:'boot',    name:'片方の長靴',       season:-1, when:'any',   rare:false, bonus:true,  note:'海水をこぼすと、小さなカニが家賃を払いに出てきた。'},
  {id:'chest',   name:'宝箱',             season:-1, when:'any',   rare:true,  bonus:true,  note:'鍵穴から、小さな島を描いた地図がのぞいている。'}
];

// All drawings fit the same 32 × 22 cell. Transparent dots are never painted.
function drawCatch(g,id,x=0,y=0,shadow=false){
  const r=pen(g), shade='#536583';
  const colors={
    b:'#432c37',u:'#994d3e',p:'#ff8d7d',w:'#fff9e8',i:'#b1d4d4',
    y:'#fff48a',g:'#ffca4a',o:'#ee9137',r:'#d8584c',t:'#277b84',
    a:'#8dd5db',s:'#54adc3',f:'#798aac',d:'#354f70',k:'#202e4a'
  };
  function stamp(dx,dy,rows,extra){
    const palette={...colors,...extra};
    if(shadow)for(const key in palette)palette[key]=shade;
    tile(g,x+dx,y+dy,rows,palette);
  }
  function mark(dx,dy,w,h,c){r(x+dx,y+dy,w,h,shadow?shade:colors[c])}
  function eye(dx,dy){
    stamp(dx,dy,['.bb.','bwbb','bbub','.bb.']);
  }
  function gleam(dx,dy){
    if(!shadow)stamp(dx,dy,['..g..','..y..','gywyg','..y..','..g..']);
  }
  switch(id){
    case 'aji':
      stamp(1,3,[
        '.............td',
        '...........tttd...t',
        '..........stttd.tttd.......og',
        '.......ttssssssttttt.....ogg.',
        '.....tssaawwssssssstt...oggo.',
        '...tssaaaaaaaaaaaassst.ogggo.',
        '..saaiiiiiiiitttaaaaasogggo..',
        '.saiiiiiiiiiiggggggggggggo...',
        'iaiiiiiigggooyyygggggoogggo..',
        'iiwiiiiippwoooowwwiiiatogggo.',
        '.bbwwwwwwwwwiiooiiiaat..oggo.',
        '..iwwwwwwwwwwwwiiaatt....ogg.',
        '....iiiiiiiiiiiiaat.td.....og',
        '.......aaaaaaattt...d',
        '..........ssttd',
        '............td'
      ]);
      eye(5,9);
      break;
    case 'ishidai':
      stamp(3,1,[
        '.............t.t.t',
        '..........t.ttttttd',
        '.........ttttsssttd',
        '.......ttsssaaaassd',
        '.....ddddiiiddiiiddd',
        '....dddkiwwidkiwiddkd',
        '...daadkiwwidkiwidkkda',
        '..daaadkiwwidkiwidkkda.dtt',
        '.saiiidkiwwidkiwidkkdaddst',
        '.aiiiidkiwwidkiwidkkddsstt',
        'aiiiiidkiwwidkiwidkkddsstt',
        'bwwwwidkittstkiwidkkddsttt',
        '.iwppidkistttdiiidkkdadddt',
        '..iwwidkiwwttdiiidkda..ddd',
        '...iiiddiwwiddiiidda',
        '....aaadiiwiidiidaa',
        '......aaaaiaaiaadd',
        '........ttt..ttttd',
        '.........td....ddd'
      ]);
      eye(5,9);
      break;
    case 'mebaru':
      stamp(2,2,[
        '...........l...l..l',
        '.........l.ll.ll.ll.l',
        '........lllllllrllrrl',
        '.......rlrrrlrrrlrrrl',
        '.....llllllmmlllmllrl',
        '...llgggmmlllummllluml..llr',
        '..lmgggggmllluullmluul.llmr',
        '.lmggggggmmllulmmlluulllmmr',
        '.lmggggggmmlmmllummlllllllr',
        'llmggggggmmmluuullllulllmmr',
        'mmlgggggmpppmlrrlllumr.llmr',
        'bmmllllmmmmgmmrrrlmur...llr',
        '.lmmyyyyyyyyygrrrrur',
        '...lyywwwwwwyygggurul',
        '.....myyyyyyyggmu..ul',
        '........mmmmuuuul',
        '...........lrrrul',
        '.............lul'
      ],{l:'#bd5440',m:'#f28b43'});
      stamp(5,8,['.bbbb.','bwwbbb','bwwbbb','bbbbub','bbuubb','.bbbb.']);
      break;
    case 'ika':
      stamp(5,0,[
        '.........aa',
        '.......aaiiaa',
        '.....aaiiwwiiaa',
        '....aaaiwwwwiaaa',
        '...aaaiwwwwwwiaaa',
        '..aaaiwwwiwiwwiaaa',
        '.aaaiwwiwwwwwiwiaaa',
        '.aaiwiiwwiwiwwiiiaa',
        '.aaiwwwwwwwwwwwwiaa',
        '..siwwwwwwwwwwwwis',
        '...aiwwwwwwwwwwia',
        '....iwwwwwwwwwwi',
        '....iwppwwwwppwi',
        '....iiwwwbbwwwii',
        '.....aiiiiiiiia',
        '....wiwiwiwiwiwi',
        '...wi.wi.wi.wi.wi',
        '..wi.wwi.wi.iww.iw',
        '.wi..ia..ia..ai..iww',
        'wi................iww',
        'ia.................ai'
      ],{a:'#9686c9',s:'#6961a0',i:'#c3b9e7'});
      eye(10,9); eye(16,9);
      break;
    case 'madai':
      stamp(1,1,[
        '..............r',
        '...........r.rr.r..r',
        '.........rrrprrprrrr.r',
        '........rrppprpprpprrr',
        '......rrrrrrrrrrrrrrr',
        '.....rpppppaappppppprr.......r',
        '...rrpppppppppppapppprr....rrr',
        '..rppwwpppapppppppaprprr..rpp.',
        '.rppwwwwpppppapppppppprrrpppr.',
        '.ppwwwwwphhhhhhhhhhpppprpppr..',
        'phhwwwwwhhhrrrhhhhhhhpprrrr...',
        'hhwwwwwhhhwprrrrhhhhhpprpppr..',
        '.bwwpppwwwwwpprrrwwhpprr.rppr.',
        '..hwwwwwwwwwwwprrwhhprr...rpp.',
        '...hwwwwwwwwwwwwhhhprr......rr',
        '.....hhhwwwwwwwhhppr.r',
        '........hhhhhhppr..r',
        '..........rpppr',
        '............rr'
      ],{r:'#ce4a59',p:'#fa8081',h:'#ffbdab',a:'#9cffff'});
      eye(5,9);
      break;
    case 'tobiuo':
      stamp(0,0,[
        '.......................ta',
        '....................tttas',
        '.................tttaaas',
        '...............ttaaiaaas',
        '.............ttaaiaaaas',
        '............taaiaaasas',
        '...........taiaaasass',
        '..........taiaasssts',
        '.......dtttsssttttd...........s',
        '....dttssaaaaaaaaatttt.......ss',
        '..dtsaaaiaiiiiiiiiiaastttt..sst',
        '.saaiiiiiiiiittttttttttstttsst.',
        'iaiiiiiiiiitssaaaaaaaaasstttt..',
        'ibiiiippwwiisssiiiwaaaiiiiasst.',
        '..iwwwwwwwwwiaasssiiiiiaaassst.',
        '.....iiiiiiiwiiaassssssaaassst.',
        '........aaaaaaawwwiiiiissa.sst.',
        '.................aaaaaaiias.sst',
        '.....................ssssaaa.st',
        '..........................ss..dd',
        '...............................d'
      ]);
      eye(5,10);
      break;
    case 'sanma':
      stamp(0,5,[
        '....................dd',
        '..................dkdd......sd',
        '........ddddddddddkkdd.....sd',
        '......ddssssstssssssdddk..ssd',
        '....dssaaasaaaasssaaasddksssd',
        '...saaiiiiiiiwwiiiiiiiaasddd',
        'sssaaiiiwwwsssswwwwwiiiiaatd',
        'bbiiiippwwwwwwtwwwwiiiiaatssd',
        'yggwwwwwwwwwwwwiiiiiaaat..ssd',
        '....iiwwwwwwiiiiiaatt..dd...sd',
        '.......aaaaaaaattt.....d.....sd'
      ]);
      stamp(6,9,['bbb','bwb','bub']);
      break;
    case 'fugu':
      stamp(2,0,[
        '...........ddd',
        '..........dttd',
        '.......tttttttt',
        '.....tttaattatttt',
        '....tttaattttttatt',
        '...tattttttaattattt',
        '..ttttaaaattattttttt',
        '.ttaaiiiiittttddttttt..ttt',
        '.taiiiiiiiiaattddttttt.tttt',
        '.aiiiiiiiiiiiaattttttttssst',
        'giiwwwwwiiiiiiggggtttttsstt',
        'ogwwwwwwwwwwwggyyggttttssst',
        'ggwwwppwwwwwwwggyygtat.tttt',
        '.iwwwwwwwwwwwwwgggiii..ttt',
        '.iwwwwwwwwwwwwwwwwwii',
        '..iwwwwwwwwwwwwwwwii',
        '...iwwwwwwwwwwwwwii',
        '....iwwwwwwwwwwwii',
        '.....iiwwwwwwwiii',
        '.......iiiiiiii',
        '..........aa'
      ],{t:'#59605e',d:'#354052',a:'#bba36b',i:'#dfbd91'});
      eye(5,8);
      break;
    case 'ryugu':
      stamp(1,0,[
        '..........rrr....rrr',
        '........rrr.rrrrrr',
        '.......rr',
        '......rr..rrrrrr..rrr',
        '.....rr.rrr....rrrr',
        '.....r.rr.............rrrrr',
        '....rrrrr............rriiiirr',
        '..rraaaarr..........riawwwwiir',
        '.raiwwwwirr........riawiiiaair',
        'raiiwwwwwar.......riawiad..air',
        'aiiwwwwwiirr.....riawia.....ir',
        'bbwwwwppiaar.....riwif......ir',
        '.iaiiiwwiwiirr..riwia......ri',
        '...aaaaaiiwiirrriawia.....ri',
        '.....rr..aiiwwwwwifa.....ri',
        '.....r....aaiiiiafa.....ri',
        '.....r......aaaaa......rr',
        '.....rr...............rr',
        '......rrrrr..........rr',
        '..........rrr.........rr',
        '.......................rr'
      ],{a:'#8999c9',i:'#c3c8ef',r:'#d73f58'});
      eye(4,8);
      break;
    case 'manbo':
      stamp(4,0,[
        '..............o',
        '.............ooo',
        '............oggo',
        '...........oggyo',
        '..........ogyygo',
        '.......gggggggggo',
        '.....ggyywyygggggoo',
        '....gyywwyggggygggoo.oo',
        '...gyyyyygggggggyygooogo',
        '..gyyyyyygggggggggggoogo',
        'ogyyyyyyggggggooogggoooo',
        'gyyyyyyyyygggooyyogggooo',
        'ogyyyyyyggggggogyoogoooo',
        '..gyyyppgyyyyygooggoooo',
        '....gyyyyyyygggggggo.oo',
        '......ggyyyygggooo',
        '........ggooooogo',
        '..........oggygo',
        '...........ogygo',
        '............oggo',
        '.............ooo',
        '..............o'
      ]);
      eye(8,9); gleam(2,2); gleam(26,15);
      break;
    case 'boot':
      stamp(4,1,[
        '..........rrrrrrrrrrrrr',
        '..........rppprrrrrrrru',
        '..........rrrrrrrrrrrru',
        '...........gygggggggoo',
        '...........gygggggggoo',
        '...........gygggggggoo',
        '...........gygggggggoo',
        '...........gygggggggoo',
        '...........gggggggggoo',
        '..........ggggggggggoo',
        '.....gggggggggggggggoo',
        '...ggyyyygggggggggggoo',
        '..ggyyggggggggggggggoo',
        '.gggggggggggggggggggoo',
        '.gggggggggggggggggggoo',
        '.ogggggggggggggooooooo',
        '.oooooooooooooudduuuuu',
        '.kkkkkkkkkkkkdd..kkkkk',
        '..ddddddddddd....ddddd'
      ]);
      stamp(4,4,['.r.r..b...b..r.r','.rrr.rrrrrrr.rrr','..rrrrpprprrrrr','....rrprprrrr','...rrrrrrrrrrr','..rr.rr...rr.rr']);
      stamp(18,11,['..t..','.tat.','tatat','.tat.','..t..']);
      break;
    case 'chest':
      stamp(3,2,[
        '....oooooooooooooooooo',
        '..ogyyyyyyyyyyyyyyyyyygo',
        '.oggrrrrrrrrrrrrrrrrrrggm',
        '.ogruuuuuuuuuuuuuuuuuurgo',
        '.ogubbbbbbbbbbbbbbbbbbogo',
        '.ogubbgggbbbaabbbbggbbogo',
        '.ogubgyyygbaawabbooygbogo',
        '.ogygoggggaiawasggggyyggo',
        'ggygggggggasssssoggyggyygg',
        'gggooooooggggggggooooogggg',
        '.gorrrrrrgyyyyyyggrrrrogg',
        '.gouuuuuugggbbggoguuuuggo',
        '.gorrmrrrggbbbbgogrrrrogo',
        '.gorrmrrrogbbbbgomrrrrogo',
        '.gouuuuuuoggbbggomuuuuogo',
        '.gorrmrrruooooooumrmmrogo',
        '.gygggggggggggggggggggygo',
        '.ooooooooooooooooooooooom',
        '..uuuu..............uuuu'
      ],{m:'#b96a39',r:'#ca6542',u:'#924339',b:'#532e3d',s:'#3575b5'});
      gleam(1,0);gleam(26,3);
      break;
  }
}

function drawPier(g,w,day,t,phase,progress,month){
 const c=colors(day),r=pen(g),round=Math.round,sin=Math.sin;
 const sea=64,end=round(w*.41),pole=round(w*.075),light=round(w*.90);
 const biting=phase==='bite',pull=phase==='reel',landed=phase==='caught',p=Math.min(1,Math.max(0,progress));
 const dark=c.dark,foam=day?'#d7f3dc':'#abd3d2',gold=day?'#ffcd69':'#ffb858';
 const tide=day?'#267f90':'#213e5e',depth=day?'#206d82':'#1c3654',shadow=day?'#164e61':'#10263d';
 g.save();
 skySea(g,w,c,day,sea,t);
 paintMonthSky(g,w,day,t,month,'pier');
 // Houses on the headland, with a little ribbon of light under the beacon.
 for(let x=w-2;x>=light-14;x-=3){
  const h=round(6+(x-light)*.25+sin(x)*1.5);
  r(x,sea-h,3,h+3,c.deep)
 }
 for(let j=0;j<3;j++){
  const x=light+5+j*7,y=sea-7-j%2*2;
  r(x,y,6,5,day?c.wall:c.hill);r(x-1,y,8,1,c.wood);r(x,y-1,6,1,c.reds[1]);r(x+1,y-2,4,1,c.reds[2]);
  r(x+1,y+1,1,2,c.light);r(x+4,y+1,1,2,c.light)
 }
 if(!day){
  g.save();g.globalAlpha=.12;
  for(let i=1;i<=26;i++){
   const h=1+Math.floor(i/6);
   r(light-3-i,sea-15-h+round(i*sin(t/25)/5),1,2*h,c.sun)
  }
  g.restore()
 }
 beacon(g,c,light,sea+3);
 r(light-11,sea+3,w-light+11,1,c.ripple);r(light-8,sea+3,9,1,c.wave);
 const boat=round(w*.748+sin(t/27)*4),sailY=sea+1+round(sin(t/4));
 littleBoat(g,c,boat,sailY);
 r(boat+1,sailY+12,7,1,c.ripple);r(boat+5,sailY+14,3,1,c.wave);
 if(day)for(const [x,y] of [[.59,36],[.646,32]]){
  const up=sin(t/3+x*14)>.2;
  tile(g,round(w*x+sin(t/30)*5),y+round(sin(t/7)),up?['dd...dd','..d.d..','...d...']:['.dd.dd.','d..d..d'],{d:c.deep})
 }
 // Below the sunlit shallows.
 r(0,87,w,37,tide);r(0,109,w,15,depth);
 for(let j=0;j<13;j++)for(let i=-1;i<w/24;i++){
  const x=i*24+((i*17+j*13+j*i+104)%23)+round(sin(t/8+j*4+i)*3),y=86+j*3-(i&1);
  r(x,y,2+(j*11+i*7+9)%9,1,j>=9?tide:j<2||(i+j)%4?c.water:c.ripple)
 }
 for(let j=0;j<14;j++){
  const a=j*4+t/7,x=light+round(sin(a)*(.5+j*.45)),y=sea+5+j*2;
  r(x-1,y,2+round(1+sin(a*2)),1,j%4===1?c.wave:day?c.sun:j>9?c.wood3:c.sun)
 }
 const glint=(x,y,clr)=>{r(x,y-2,1,5,clr);r(x-1,y,3,1,clr)};
 for(let j=0;j<9;j++){
  const f=(t+j*17)%48,x=round((.44+.54*((j*17)%10)/10)*w),y=74+(13*j)%43;
  if(f<3)glint(x,y,foam);else if(f<6)r(x,y,1,1,c.wave)
 }
 // Fish swim under the planks, never over the posts.
 const aim=round(w*.715),bob=95+round(sin(t/3)),wave=round(sin(t/2));
 function shoal(x,y,s,left){
  g.save();g.translate(round(x),round(y));if(left)g.scale(-1,1);
  const tail=s?wave:0;
  tile(g,-5,-2,s?['.....ss....','s..ssssss..','.ssssssssss','s..ssssss..','......s....']:['s..sss.','.ssssss','s..sss.'],{s:shadow});
  if(s){r(-6,-2+tail,1,2,shadow);r(-6,1+tail,1,2,shadow)}
  g.restore()
 }
 for(let j=0;j<3;j++)shoal(w+10-((Math.floor(t*.75)+j*12+26)%(w+30)),[117,114,119][j]+sin(t/7+j),!j,true);
 shoal(aim+(biting?1:11)+sin(t/4)*2,(biting?104:108)+sin(t/3),true,true);
 for(let j=0;j<3;j++){
  const f=(t+j*11)%33;
  if(f<25){
   const x=aim+15+round(sin(f/5+j)*3),y=106-Math.floor(f*.55);
   if(j===0)tile(g,x,y,['.o.','o.o','.o.'],{o:c.ripple});else r(x,y,1,1,c.wave)
  }
 }
 // Wooden pier, piles and the swinging mooring line.
 r(0,93,end-2,17,shadow);r(0,110,end-10,2,depth);
 for(const x of [pole,end-10]){
  for(let n=0;n<14;n++){r(x-14+n,99+n,5,2,dark);r(x-14+n,99+n,3,1,c.wood)}
  r(x-5,94,11,21,dark);r(x-4,101,8,13,c.wood);r(x+1,102,2,11,c.wood2);r(x-2,102,1,9,c.wood2);
  r(x-4,112,8,2,c.deep);r(x-7+wave,114,10,1,c.ripple);r(x+1,115,6,1,c.wave);
  r(x-4,117,6,1,shadow);r(x+wave,119,4,1,shadow)
 }
 for(let i=pole;i<end-10;i++){
  const u=(i-pole)/(end-10-pole),y=101+round(7*4*u*(1-u));
  r(i,y,1,2,c.wood);r(i,y,1,1,c.wood3)
 }
 r(0,88,end,13,dark);r(0,88,end,1,c.wall);r(0,89,end,5,c.wood2);r(0,94,end,1,c.wall);
 for(let x=end-1;x>0;x-=13){
  r(x-12,89,12,4,c.wood3);r(x-10,91,5,1,c.wood2);
  r(x-12,95,12,4,c.wood2);r(x-9,97,6,1,c.wood);r(x-1,96,1,1,c.wall)
 }
 for(const x of [pole,end-10]){
  r(x-5,98,10,4,c.wood);r(x-4,98,8,3,c.wood2);
  r(x-4,98,8,1,c.wood3);r(x-2,99,1,1,dark);r(x+2,99,1,1,dark)
 }
 // A lantern bracket with a hanging life ring.
 const lx=pole+15;
 r(pole-4,33,8,57,dark);r(pole-3,34,6,56,c.wood);r(pole,34,3,56,c.wood2);r(pole+2,37,1,47,c.wood3);
 r(pole-5,32,10,3,c.wood);r(pole-5,32,10,1,c.wall);
 for(let i=1;i<12;i++){r(pole+2+i,49-i,2,3,dark);r(pole+2+i,49-i,1,2,c.wood2)}
 r(pole-5,36,26,4,dark);r(pole-4,36,24,3,c.wood2);r(pole-4,36,24,1,c.wood3);
 for(const y of [37,57,59,82,84])r(pole-4,y,8,1,c.wall);
 r(lx,40,1,5,dark);
 if(!day){
  g.save();g.globalAlpha=.15;disc(g,lx,51,13,gold);disc(g,lx,51,9,gold);g.restore();
  for(let i=0;i<4;i++){
   const a=t/12+i*1.8;
   r(lx+sin(a)*(i+8),52+Math.cos(a*1.3)*10,1,1,c.sun)
  }
 }
 tile(g,lx-5,43,['....kkk....','...kkkkk...','..kgggggk..','.kkkkkkkkk.','kkgggggggkk','.kggwwwggk.','.kgwwwwwgk.','.kgwwwwwgk.','.kgwwwwwgk.','.kggwwwggk.','.kgggggggk.','.kkkkkkkkk.','..kgggggk..','..kkkkkkk..','....kkk....'],{k:dark,g:day?c.wood3:gold,w:day?c.wall:egg});
 const ringY=71;
 for(let i=-7;i<=7;i++)for(let j=-7;j<=7;j++){
  const d=i*i+j*j;
  if(d>=14&&d<=59)r(pole-4+i,ringY+j,1,1,d>50||d<17?c.wood:Math.min(Math.abs(i),Math.abs(j))<=2?c.white:j>2?c.reds[1]:c.reds[2])
 }
 const box=pole+6,bw=Math.min(19,end-48-box);
 if(bw>7){
  r(box-1,79,bw+2,12,dark);r(box,80,bw,10,c.wood);r(box+1,81,bw-2,8,c.wood2);
  for(let i=0;i<bw;i++)r(box+i,88-round(8*i/bw),1,2,c.wood3);
  r(box,80,bw,1,c.wall);r(box,89,bw,1,c.wood3);
  tile(g,box+Math.floor(bw/2)-5,71,['......ww..','.....wbwyy','.....www..','.wwwwww...','..ssww....','...www....','...y.y....','..yy.yy...'],{w:c.white,b:ink,y:peach,s:c.blues[2]})
 }
 // Tackle box with a brass latch.
 const bx=end-46;
 r(bx-2,91,16,2,c.wood);
 tile(g,bx,81,['...kkkkkkk...','...k.....k...','.kkkkkkkkkkk.','kwwwwwwwwwwwk','kssssgggssssk','kkkkkgkgkkkkk','kttttgggttttk','ktttttttttttk','ktttttttttttk','kdddddddddddk','.kkkkkkkkkkk.'],{k:dark,w:c.white,s:c.wall,g:gold,t:c.greens[2],d:c.greens[1]});
 // A single curved bamboo rod. Its tip and the line share the same anchor.
 const hx=end-5,hy=82,rest=phase==='idle'||phase==='miss'||landed;
 const cast=phase==='cast',ease=cast?p*p*(3-2*p):rest?0:1;
 const arc=cast?sin(Math.PI*p):0,lift=pull?p*(2-p):0;
 const tx=hx+round(23+16*ease-10*arc-17*lift);
 const ty=round(46+8*ease-6*arc+(biting?10+wave:pull?10-22*lift:sin(t/6)));
 const fx=round(hx+28+(aim-hx-28)*ease-(aim-hx-30)*lift+(biting?wave:0));
 const fy=round(70+(bob-70)*ease-34*arc+(biting?8+wave:pull?8-38*lift:0));
 function curve(ax,ay,cx,cy,ex,ey,paint){
  const n=2*Math.ceil(Math.abs(ex-ax)+Math.abs(ey-ay)+1);
  for(let j=0;j<=n;j++){
   const u=j/n,v=1-u;
   paint(round(v*v*ax+2*v*u*cx+u*u*ex),round(v*v*ay+2*v*u*cy+u*u*ey),u)
  }
 }
 if((phase==='wait'||biting||pull)&&lift<.1){
  const spread=9+round((t%16)/3);
  r(fx-spread,bob,spread*2,1,c.wave);r(fx-spread+4,bob+2,spread,1,c.ripple);
  if(biting){
   for(const side of [-1,1]){
    for(let j=0;j<4;j++){
     const n=(t+j*3)%9,y=bob-2-round((8-n)*n*.42);
     r(fx+side*(4+n+j),y,2,2,foam)
    }
    r(fx+side*6-3,bob-1,6,2,foam)
   }
  }
 }
 const strand=day?dark:'#cbe1d9';
 const dx=fx-tx,dy=fy-4-ty,steps=Math.max(1,Math.abs(dx),Math.abs(dy));
 for(let i=0;i<=steps;i++){
  const u=i/steps,sag=biting||pull?0:Math.min(6,steps-Math.min(Math.abs(dx),Math.abs(dy)))*u*(1-u);
  r(tx+u*dx,ty+u*dy+sag,1,1,strand)
 }
 g.save();if(biting||pull&&p<.08)g.globalAlpha=.62;
 tile(g,fx-4,fy-8,['....k....','...kkk...','..krrrk..','.krwrrrk.','krwrrrrrk','krrrrrrrk','kwwwwwwwk','.kwwwwwk.','..kkkkk..'],{k:dark,r:'#ff5347',w:'#fffbe5'});
 g.restore();
 if(biting||pull&&p<.08){
  r(fx-6,bob+1,13,1,foam);r(fx-5,bob+2,11,1,c.ripple);r(fx-3,fy+2,6,1,c.water)
 }
 const bend=(fn)=>curve(hx,hy,hx+round((tx-hx)*.52),ty-5,tx,ty,fn);
 bend((x,y,u)=>r(x-1,y-1,u<.74?3:2,3,dark));
 bend((x,y,u)=>r(x,y,1,1,u<.13||u>.42&&u<.48||u>.76&&u<.80?c.reds[2]:gold));
 r(tx-1,ty-1,3,3,dark);r(tx,ty,1,1,egg);
 r(hx-4,hy+2,4,4,dark);disc(g,hx+2,hy+1,3,dark);disc(g,hx+2,hy+1,2,c.wood3);r(hx+2,hy+1,1,1,gold);
 r(end-25,92,20,2,c.wood2);
 littlePino(g,end-28,63,0,true);
 if(biting){
  const x=end-15,y=42+wave;
  tile(g,x-7,y,['...kkkkkkkkk...','.kkwwwwwwwwwkk.','.kwwwwwwwwwwwk.','kwwwwwrrrwwwwwk','kwwwwwrrrwwwwwk','kwwwwwrrrwwwwwk','kwwwwwrrrwwwwwk','kwwwwwrrrwwwwwk','kwwwwwwrwwwwwwk','kwwwwwwwwwwwwwk','kwwwwwrrrwwwwwk','kwwwwwrrrwwwwwk','.kwwwwwwwwwwwk.','.kkwwwwwwwwwkk.','...kkkkwwwkkk..','......kwwk.....','......kwk......','......kk.......'],{k:dark,r:'#e1443b',w:'#fffbe5'})
 }
 if(landed){glint(end-31,64+wave,c.sun);glint(end,58-wave,c.sun)}
 g.restore()
}

function colors(day){
 const c=baseColors(day),m=eventToday();
 if(!m)return c;
 const seasons={
  winter:day?['#83b9cf','#b0ddd9','#ffdfbe','#84b2be','#4f8e96','#377d99']:['#24325a','#3e517a','#bf8392','#545b85','#314368','#234567'],
  blossom:day?['#7abdd3','#b2dfdd','#ffe3c5','#e8a599','#9d747c','#428f9f']:['#332d55','#5c4b78','#b76e82','#925975','#664c70','#323f69'],
  rain:day?['#799aac','#a1c3cc','#d9ddca','#709a9d','#3c7779','#367a8a']:['#202b4a','#374c6a','#7b8197','#4a5274','#2a4863','#253b59'],
  fall:day?['#72b6c5','#b6daca','#ffd8a4','#d8925c','#955254','#388396']:['#332954','#564867','#cf735e','#85465c','#50375a','#373c60'],
  spooky:day?['#ac89b1','#e0a089','#ffd283','#ad6b63','#714a68','#52688a']:['#251d46','#493663','#d67562','#633958','#402d51','#313455']
 };
 const chosen=m===10?'spooky':m===11?'fall':m===6?'rain':[3,4].includes(m)?'blossom':[12,1,2].includes(m)?'winter':null;
 if(chosen)[c.sky,c.low,c.mist,c.far,c.hill,c.water]=seasons[chosen];
 if(m===1&&day){c.sky='#f5ac8a';c.low='#ffd197';c.mist='#ffedaf'}
 if(m===9){c.sun='#fff5af';if(!day)c.sky='#222850'}
 return c
}
function starDot(g,x,y,hue,size=1){
 const r=pen(g);r(x-size,y,size*2+1,1,hue);r(x,y-size,1,size*2+1,hue)
}
function skyBurst(g,x,y,t,radius,hues){
 const r=pen(g),phase=(t%32)/32;
 if(phase<.18){const a=y+Math.round((.18-phase)*160);r(x,a,1,3,'#ffe886');r(x,a+4,1,2,'#f7996c');return}
 if(phase>.93)return;
 const age=(phase-.18)/.75,length=(1-Math.pow(1-age,3))*radius;
 for(let i=0;i<16;i++){
  if(age>.72&&i%2)continue;
  const a=Math.PI*i/8,s=i%2?.77:1,d=length*s;
  const xx=x+Math.cos(a)*d,yy=y+Math.sin(a)*d+age*age*6;
  r(xx,yy,age<.5?2:1,age<.5?2:1,hues[i%hues.length]);
  if(age<.78)r(xx-Math.cos(a)*3,yy-Math.sin(a)*3-1,1,1,hues[1]);
  if(i%4===0&&age>.42&&age<.69)starDot(g,Math.round(xx),Math.round(yy),egg,1)
 }
 if(age<.34)starDot(g,x,y,'#fff6b3',2)
}
function stripeCarp(g,x,y,color,t){
 const wag=t%10<5?0:1,r=pen(g);
 tile(g,x,y,['wwcccccccccc..','wbwccwccwccccc','wwccccwccwcccc','cccccwccwccccc','wwcccccccccc..'],{c:color,w:egg,b:ink});
 tile(g,x+13,y+wag,['..cc','ccc.','cc..','ccc.','..cc'],{c:color});
 r(x-1,y-1,1,7,egg)
}
function monthGrove(g,w,t,sakura){
 const r=pen(g),pal=sakura?['#ad5d72','#ec8b9e','#ffb4be','#ffe0ce']:['#8c4244','#c4543c','#f28b40','#ffc455'];
 for(const end of [0,1]){
  g.save();if(end){g.translate(w,0);g.scale(-1,1)}
  r(0,6,32,3,'#613841');r(18,9,7,3,'#613841');r(24,12,9,2,'#613841');
  for(let i=0;i<15;i++){
   const x=i*3-4,y=1+(i*97+end*2)%10;
   disc(g,x,y,7,pal[i%2]);disc(g,x,y-3,6,pal[2]);r(x-3,y-4,4,2,pal[3]);
   r(x+4,y+6,2,2,pal[2])
  }
  g.restore()
 }
}
function paintMonthSky(g,w,day,t,m,where){
 if(!m)return;
 const r=pen(g),c=colors(day),compact=w<200;
 const edge=Math.round(w*.116),high=where==='town'?24:20;
 if(m===1&&day){
  const x=Math.round(w*.84);
  disc(g,x,high+1,12,'#ffde8a');disc(g,x,high+1,10,'#f36049');r(x-16,high+5,21,2,'#ffe4ac');r(x+4,high+7,12,1,egg)
 }
 if(m===3||m===4||m===11)monthGrove(g,w,t,m!==11);
 if(m===5){
  const x=edge-10,y=12+Math.round(Math.sin(t/8));
  r(x-1,y,2,35,c.wood);disc(g,x,y-2,2,butter);
  for(let n=0;n<3;n++)stripeCarp(g,x+2,y+2+n*8,['#283752','#df4f43','#4978ac'][n],t+n*2)
 }
 if(m===7){
  for(let i=0;i<w;i+=2){
   const y=33-i*31/w+Math.sin(i/15)*5+(i*i*7%29)-15;
   r(i,y,1,1,[c.sun,egg,'#a4dbdd'][i%3]);
   if((i+t)%30===0)starDot(g,i,y,egg,1)
  }
 }
 if(m===8){
  const clock=motion.matches?18:t;
  skyBurst(g,edge,high,clock,compact?13:18,['#fd655b',egg,'#ffca5a']);
  skyBurst(g,w-edge,high+4,motion.matches?16:clock+12,compact?12:16,day?['#b4407c',egg,'#fa945e']:['#9de5cc',egg,'#ffa7b1'])
 }
 if(m===9){
  const x=Math.round(w*.851);disc(g,x,15,12,c.sun);r(x+2,10,4,2,'#ffe494');r(x-6,18,5,2,'#ffe494')
 }
 if(m===10)for(let n=0;n<6;n++){
  const x=w-((n*49+t*2)%(w+20)),y=8+(n*17)%28+Math.round(Math.sin((n+t)*.4)*2);
  tile(g,x,y,((t+n)%6<3)?['bb......bb','.bbb..bbb.','..bbbbbb..','....bb....']:['....bb....','..bbbbbb..','.bb....bb.','b........b'],{b:day?'#533056':'#13182f'})
 }
 if(m===12||m===8||m===10||m===3){
  const colors=m===10?['#ffaf47','#e78756','#a986dd']:m===3?['#ff909d','#ffe9ad','#ffcca6']:['#ffcd58','#f57c70','#8edcbb','#fff5d6'];
  for(let j=0;j<w;j++){
   const y=Math.round(1+4*Math.abs(Math.sin(j*Math.PI/46)));r(j,y,1,1,'#35464c');
   if(j%9===5){
    const n=Math.floor(j/9),bulb=colors[n%colors.length];
    r(j,y+1,1,2,'#4d3a44');r(j-1,y+3,3,3,bulb);
    r(j,y+6,1,1,bulb);r(j-1,y+3,1,1,egg);
    if(!day&&((t>>2)+n)%7===1)starDot(g,j,y+4,egg,2)
   }
  }
 }
}
function monthDrift(g,w,h,t,m){
 const r=pen(g);
 if(![1,2,3,4,6,11,12].includes(m))return;
 const snow=m===12||m===1,rain=m===6;
 for(let i=0;i<w*(snow?.34:rain?.38:.1);i++){
  const f=(t*(rain?5:snow?.6+i%3*.27:.83)+i*47)%(h+8),x=(i*71+2.7*i*i+Math.sin((f+i)*.08)*5)%(w+4),y=f-5;
  if(rain){r(x,y,1,3,'#bbddea');r(x-1,y+3,1,1,'#94c8da');continue}
  if(snow){
   const size=i%8===1?2:1;r(x,y,size,size,i%4?'#e3f6ff':'#ffffec');
   if(i%27===0)starDot(g,x,y,egg);continue
  }
  if(m===2){tile(g,Math.round(x),Math.round(y),['.p.p.','ppppp','.ppp.','..p..'],{p:i%2?'#ff8797':'#ffd1b9'});continue}
  const palette=m===11?['#de5937','#ffc54e','#ee8d34']:['#ffced4','#ffacc2','#fff2d8'];
  r(x,y,2,2,palette[i%3]);r(x+2,y-1,1,2,palette[(i+1)%3])
 }
}
function portDecor(g,w,day,t,townView){
 const m=eventToday(),r=pen(g);
 if(!m)return;
 if(m===12||m===1){
  const caps=(x,y,n)=>{r(x,y,n,2,'#b9e0ec');r(x,y-1,n,2,'#fff8ec');for(let i=3;i<n;i+=11)r(x+i,y-2,5,1,'#fff8ec')};
  if(townView){
   for(const x of [0,200]){
    for(let j=0;j<11;j++){
     r(x+43-j*3,29+j*2,5,2,egg);r(x+52+j*3,29+j*2,5,2,egg)
    }
    caps(x+43,29,14);caps(x+22,30,11);caps(x+10,53,80)
   }
   caps(112,35,76);caps(312,32,76);caps(archiveIndex*100+10,57,80);
   for(let x=8;x<w;x+=49)caps(x,110+x%5,12)
  }else{
   for(const x of [0,w-23])caps(x,54,23);
   for(let i=0;i<7;i++){
    const n=(w<200?2:15)+i*2;
    r(0,37+i*2,n,2,'#deeef7');r(w-n,37+i*2,n,2,'#deeef7')
   }
   for(let x=0;x<w;x+=32)caps(x,106,17)
  }
 }
 if(townView){
  for(let i=0;i<stores.length;i++){
   const x=100*i+6;
   drawCharm(g,m,x-3,80)
  }
 }else{
  const mid=Math.round(w*(w<200?.594:.554));
  r(mid-10,112,20,2,day?'#904d4d':'#553646');
  drawCharm(g,m,mid-12,90);
 }
 monthDrift(g,w,115,t,m)
}


// The harbor follows the visitor's local calendar. A light switch does not change the date.
function syncHarborDate(now){
 const month=now.getMonth()+1;
 // 元旦、バレンタイン、ひなまつり、桜開き、こどもの日、あじさい、七夕、花火、港の月見、ハロウィン、紅葉、クリスマス
 const days=[1,14,3,1,5,11,7,8,9,31,15,25];
 const root=document.documentElement;
 const m=days[month-1]===now.getDate()?month:0;
 if(eventToday()!==m){
  if(m)root.dataset.event=String(m);
  else delete root.dataset.event;
  if(document.querySelector('#logbook[open] #postcard:not([hidden])'))souvenir()
 }
 const next=new Date(now.getFullYear(),month-1,now.getDate()+1);
 clearTimeout(syncHarborDate.timer);
 syncHarborDate.timer=setTimeout(setHarborTime,Math.max(1,next-now))
}
function eventToday(){return Number(document.documentElement.dataset.event)||0}
const currentMonth=()=>new Date().getMonth()+1;
const fishbook=$('#fishbook'),pier=$('#pier'),catchKey='ym-port-finds-1';
function temporaryRecord(){for(const p of document.querySelectorAll('.store-alert'))p.hidden=false}
function savedPort(key,def){
 try{const obj=JSON.parse(localStorage.getItem(key)||'null');return obj&&typeof obj==='object'?obj:def}catch{temporaryRecord();return def}
}
function persistPort(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch{temporaryRecord()}}
function iconCanvas(width,height){
 const c=document.createElement('canvas');c.width=width;c.height=height;c.setAttribute('aria-hidden','true');return c
}
function refreshRecord(){
 const total=pierCatch.filter(f=>finds[f.id]).length;
 $('#book-fish b').textContent=total+'/12'
}

const previousFinds=savedPort(catchKey,{});
const finds=Object.fromEntries(pierCatch.map(f=>[f.id,Number.isSafeInteger(previousFinds[f.id])&&previousFinds[f.id]>0?previousFinds[f.id]:0]));
let pierPhase='idle',pierTimer=0,phaseTime=0,lastFind=pierCatch.findIndex(f=>finds[f.id]),lastCast=null;
function paintPier(w,day,t){
 const canvas=$('#pier-art');
 if(canvas.width!==w)canvas.width=w;
 const elapsed=(performance.now()-phaseTime)/(pierPhase==='cast'?600:540);
 const p=motion.matches?1:Math.min(1,Math.max(0,elapsed));
 const g=canvas.getContext('2d');
 const m=eventToday();
 drawPier(g,w,day,t,pierPhase,p,m);
 if(m){drawCharm(g,m,Math.round(w*.165),70);monthDrift(g,w,54,t,m)}
}
function pierLabels(){
 const hints={idle:'ちょっと釣りしていく？',cast:'ポチャン！',wait:'「！」が出るまで待ってね',bite:'今だ！　引き上げる！',reel:'何かな…',caught:'もう一度釣る',miss:'もう一度挑戦'};
 $('#cast span').textContent=hints[pierPhase];
 $('#pier').dataset.phase=pierPhase;
 $('#walk span').textContent=town.hidden&&picker.hidden?'タイトルへ':'港町へ戻る';
 $('#how-to').textContent=pierPhase==='miss'?(lastCast==='early'?'まだ早かった！「！」が合図だよ。':'逃げちゃった！「！」が出たらすぐに A だよ。'):'A で釣る　「！」が出たらもう一度 A';
 $('#fish span').textContent='図鑑を見る';
 $('#left').setAttribute('aria-label','港の本屋さんへ');
 $('#right').setAttribute('aria-label','アプリ工房へ');
 $('#select').setAttribute('aria-label','おさかな図鑑を開く');
 $('#a').setAttribute('aria-label','A '+hints[pierPhase]);
}
function setPierPhase(next,delay,after){
 clearTimeout(pierTimer);
 pierPhase=next;phaseTime=performance.now();
 $('#catch-card').hidden=next!=='caught';
 if(!pier.hidden){pierLabels();paint()}
 if(after)pierTimer=setTimeout(()=>{if(!pier.hidden&&pierPhase===next)after()},delay)
}
function stopLine(){
 if(!pier.hidden&&['cast','wait','bite','reel'].includes(pierPhase))setPierPhase('idle')
}
function enterPier(){
 if(fishbook.open)fishbook.close();
 if(pass.open)pass.close();
 if(dlg.open){history.replaceState(null,'','#top');readRoute()}
 if(!picker.hidden)showTown(place,true);
 pier.hidden=false;
 setPierPhase('idle');
 const glass=$('.case').getBoundingClientRect();
 if(glass.top<0||glass.bottom>innerHeight)$('.case').scrollIntoView({block:'center',behavior:'instant'});
 $('#cast').focus({preventScroll:true})
}
function leavePier(reset=true){
 clearTimeout(pierTimer);pier.hidden=true;pierPhase='idle';
 $('#fish span').textContent='釣りに行く';
 $('#a').setAttribute('aria-label','A 決定');
 $('#select').setAttribute('aria-label','おまかせで作品を選ぶ');
 if(reset){
  setKeys();(!town.hidden?$('#enter-shop'):$('#start')).focus({preventScroll:true})
 }
}
function goFromPier(delta){
 leavePier(false);showTown(delta>0?0:lastShop,true);$('#enter-shop').focus({preventScroll:true})
}
function chooseCatch(){
 const season=Math.floor(currentMonth()%12/3),light=dayNow()?'day':'night';
 const eligible=pierCatch.filter(f=>(f.season===-1||f.season===season)&&(f.when==='any'||f.when===light));
 const fresh=eligible.filter(f=>!finds[f.id]&&!f.bonus&&!f.rare);
 const pool=fresh.length&&(!Object.values(finds).some(Boolean)||Math.random()<.57)?fresh:eligible;
 const weighted=pool.flatMap(f=>Array((f.rare?1:f.bonus?3:7)*(finds[f.id]?1:2)).fill(f));
 return weighted[Math.floor(Math.random()*weighted.length)]
}
function landFish(){
 const fish=chooseCatch();
 lastFind=pierCatch.indexOf(fish);
 ++finds[fish.id];persistPort(catchKey,finds);
 const card=$('#catch-card'),g=card.querySelector('canvas').getContext('2d');
 g.clearRect(0,0,32,22);drawCatch(g,fish.id);
 card.querySelector('small').textContent=(finds[fish.id]===1?'初めての発見！':finds[fish.id]+' 回目')+(fish.rare?'　★ レア':'');
 card.querySelector('strong').textContent=fish.name;
 card.querySelector('span').textContent=fish.bonus?'海のおまけを拾った！':'釣れたよ！';
 setPierPhase('caught');refreshRecord();playFX('reward')
}
function castLine(){
 if(pier.hidden||pierPhase==='reel')return;
 if(pierPhase==='bite'){playFX('cursor');setPierPhase('reel',540,landFish);return}
 if(pierPhase==='cast'||pierPhase==='wait'){
  lastCast='early';setPierPhase('miss');playFX('back');return
 }
 playFX('splash');setPierPhase('cast',600,()=>setPierPhase('wait',1150+Math.random()*2100,()=>{
  playFX('bite');
  setPierPhase('bite',motion.matches?4500:2450,()=>{lastCast='late';setPierPhase('miss');playFX('back',.9)})
 }))
}
function selectFind(i){
 const f=pierCatch[i],known=finds[f.id];
 const g=$('#specimen canvas').getContext('2d');g.clearRect(0,0,32,22);drawCatch(g,f.id,0,0,!known);
 const season=f.season===-1?'一年中':['春（3〜5月）','夏（6〜8月）','秋（9〜11月）','冬（12〜2月）'][f.season];
 const clock={any:'朝も夜も',day:'朝〜夕方',night:'夜'}[f.when];
 $('#specimen small').textContent=season+'・'+clock+(f.rare?'　★ レア':'');
 $('#specimen h3').textContent=known?f.name+'　× '+known:'？？？';
 $('#specimen p').textContent=known?f.note:(f.bonus?'海の底には魚以外のものも。':f.when==='any'?'この影の正体は、釣り上げてからのお楽しみ。':'港の朝と夜を切り替えて、もう一度釣ってみよう。');
 [...$('#collection').children].forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)))
}
function openCollection(){
 playFX('paper');stopLine();
 const grid=$('#collection');grid.replaceChildren();
 for(const [i,f] of pierCatch.entries()){
  const b=document.createElement('button'),c=iconCanvas(32,22),name=document.createElement('span');
  b.type='button';b.classList.toggle('caught',!!finds[f.id]);name.textContent=finds[f.id]?f.name:'？？？';
  b.setAttribute('aria-label','No.'+(i+1)+' '+(finds[f.id]?f.name:'未発見'));
  drawCatch(c.getContext('2d'),f.id,0,0,!finds[f.id]);b.append(c,name);
  b.onclick=()=>{playFX('cursor');selectFind(i);fishbook.scrollTop=0};grid.append(b)
 }
 const n=pierCatch.filter(f=>finds[f.id]).length;
 $('#collection-score').textContent=n===12?'全種類発見！':n+' / 12';
 $('#catch-sum').textContent='合計 '+Object.values(finds).reduce((a,b)=>a+b,0)+' 回';
 selectFind(Math.max(0,lastFind));fishbook.showModal();fishbook.scrollTop=0
}
function setupFishing(){
 for(const c of document.querySelectorAll('#fish canvas,#map-fish canvas,#book-fish canvas'))drawCatch(c.getContext('2d'),'aji');
 $('#fishbook .port-x').onclick=()=>fishbook.close();
 fishbook.addEventListener('keydown',e=>{
  if(e.key.toLowerCase()==='b'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){e.preventDefault();e.stopPropagation();fishbook.close()}
 });
 $('#fish').onclick=()=>pier.hidden?enterPier():openCollection();
 $('#map-fish').onclick=$('#fish-on').onclick=enterPier;
 $('#pier-prev').onclick=()=>goFromPier(-1);$('#pier-next').onclick=()=>goFromPier(1);
 $('#pier-exit').onclick=()=>{leavePier();playFX('back')};
 $('#cast').onclick=$('#pier-art').onclick=castLine;
 $('#pier-album').onclick=$('#book-fish').onclick=openCollection;
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopLine()});
 document.addEventListener('scroll',()=>{if(!pier.hidden&&$('.case').getBoundingClientRect().bottom<0)stopLine()},{passive:true})
}

// 180 × 94. The desk faces the harbour; each toy has its own short loop.
function drawStudio(g,day,t,mode){
  const r=pen(g), c=baseColors(day), tick=Math.floor(t);
  const navy='#182c42', plum='#4a3546', red='#d7564c', orange='#ff955b';
  const gold='#ffcb5f', cream='#fff2cc', mint='#a4e0c2', green='#206461';
  const oak=day?'#c87552':'#a35248', grain=day?'#e48550':'#bc6045';
  const rim=day?'#ffc17b':'#ea8a55', wood=day?'#91494a':'#703944';
  const edge=day?'#663f47':'#412e44', shade=day?'#bb5641':'#944036';
  const wall=day?'#80b0a0':'#38425a', shelf=day?'#573d44':'#352c40';
  const mark=(x,y,color)=>{r(x-1,y,3,1,color);r(x,y-1,1,3,color)};
  const round=(x,y,w,h,color)=>{
    r(x+2,y,w-4,h,color);r(x+1,y+1,w-2,h-2,color);r(x,y+2,w,h-4,color);
  };
  g.save();
  r(0,0,180,94,wall);
  // Light on the plaster, dark beams and a deep wooden window recess.
  for(let y=26;y<69;y+=3){
    const span=6+Math.floor((y-26)/4);
    r(156-span,y,2*span,3,day?'#a7c4a1':'#80504d');
  }
  r(0,0,180,7,edge);r(0,0,180,4,wood);
  r(54,0,91,57,edge);r(56,0,87,56,oak);
  r(59,2,81,51,wood);r(60,3,79,48,navy);
  r(61,4,77,47,c.sky);r(61,21,77,10,c.low);r(61,31,77,6,c.mist);
  disc(g,79,15,5,c.sun);
  if(day){
    tile(g,99,12,['ww...ww','..w.w..','...w...'],{w:cream});
    tile(g,108,9,['ww...ww','..w.w..','...w...'],{w:cream});
    r(87,24,21,2,cream);r(92,22,12,2,cream);r(95,20,6,2,cream);
    r(62,18,11,2,cream);r(64,16,6,2,cream);
  }else{
    disc(g,81,13,4,c.sky);
    for(const [x,y] of [[64,12],[69,9],[88,18],[94,7],[110,14],[118,10],[132,16],[134,8]]){
      r(x,y,1,1,cream);
    }
    mark(104,10,tick%16<7?gold:cream);
    mark(71,20,cream);
  }
  // Two headlands and the village below the studio.
  for(const [x,h,w] of [[61,9,8],[69,11,5],[74,9,5],[79,7,4],[83,5,4],[87,4,4],[91,2,6],[97,1,8],[105,2,5],[110,4,5],[115,6,6],[121,5,7],[128,7,5],[133,9,5]]){
    r(x,37-h,w,h,c.far);
  }
  r(61,37,77,14,c.water);r(61,37,77,1,c.wave);
  for(const [x,y,w] of [[72,43,4],[80,40,7],[90,45,4],[95,39,5],[104,49,7],[110,41,5],[118,45,4],[130,48,4],[128,39,6]]){
    r(x+Math.floor((tick+x)/5)%3,y,w,1,c.ripple);
  }
  for(const x of [61,72,83]){
    const y=x===72?30:33;
    r(x,y,9,7,c.wall);r(x-1,y-2,11,2,c.reds[1]);r(x+1,y-4,7,2,c.reds[2]);
    r(x+1,y+1,2,3,c.glass);r(x+5,y+1,2,3,c.glass);
    r(x+1,y+1,2,2,c.light);r(x+5,y+1,2,2,c.light);
  }
  r(61,39,33,2,c.deep);r(61,41,28,1,c.hill);
  beacon(g,c,125,39);
  if(!day){
    if(tick%24<5)r(121,20,8,2,cream);
    r(124,40,3,1,gold);r(122+tick%2,42,6,1,c.sun);r(124,45,5,1,c.sun);
  }
  littleBoat(g,c,98,35+(tick%12<6?0:1));
  r(58,4,2,47,rim);r(140,3,2,48,edge);
  r(51,51,97,5,wood);r(51,51,97,2,rim);r(52,56,95,2,edge);
  // Pulled-up woven blind, short pull cord and its wooden bead.
  r(54,0,91,3,wood);r(54,3,91,2,oak);r(54,5,91,1,rim);
  r(55,6,89,1,edge);r(64,5,1,15,wood);r(63,19,3,4,red);
  // Bookcase. A tiny radio, records, paperbacks and an old ball.
  r(0,0,52,67,shelf);
  for(const x of [0,48]){r(x,0,4,67,wood);r(x,0,2,67,oak)}
  for(const y of [0,20,41,61]){
    r(0,y,52,4,wood);r(0,y,52,2,oak);r(0,y,52,1,rim);
    r(3,y+4,45,2,edge);
  }
  const book=(x,y,w,h,color)=>{
    r(x,y-h,w,h,color);
    r(x,y-h+2,w,1,color===cream?oak:cream);
    if(w>=4)r(x+1,y-4,w-2,2,color===cream?wood:gold);
  };
  book(5,20,4,14,green);book(10,20,3,12,mint);book(14,20,4,15,red);
  book(18,20,3,13,orange);
  for(let i=0;i<5;i++)r(22+i,17-i*3,4,3,i===3?wood:cream);
  r(31,11,15,9,navy);r(32,11,13,8,'#438d86');
  r(33,12,5,6,green);r(34,12,1,6,navy);r(36,12,1,6,navy);
  r(39,12,5,2,gold);r(42,12,1,2,red);r(40,16,2,2,cream);
  r(34,8,9,1,navy);r(34,9,1,2,navy);r(42,9,1,2,navy);
  disc(g,10,36,4,cream);r(7,35,1,3,red);r(8,33,1,2,red);r(8,38,1,2,red);
  r(12,35,1,3,red);r(11,33,1,2,red);r(11,38,1,2,red);
  book(16,41,4,15,'#558eaa');book(21,41,3,12,red);book(25,41,3,15,mint);
  book(29,41,5,12,'#44877d');book(35,41,3,14,orange);book(38,41,4,13,cream);
  for(const [x,y,w,k] of [[5,57,17,red],[6,53,16,green],[4,49,14,orange]]){
    r(x,y,w,4,k);r(x+2,y+1,w-2,2,cream);
  }
  if(!day)r(0,0,52,69,'#1d234440');
  // Copper pendant above the coffee.
  r(155,0,2,16,navy);r(153,13,6,4,wood);disc(g,156,25,3,day?gold:cream);
  tile(g,145,16,[
    '........ddddddd........',
    '......dtttttttttd......',
    '.....dtthhttgttttd.....',
    '....dtthhttgggttttd....',
    '...dtthhttgggggttttd...',
    '..dttttttgggggggttttd..',
    '.dttttttgggggggggttttd.',
    'ddddddddddddddddddddddd',
    '.yyyyyyyyyyyyyyyyyyyyy.'
  ],{d:navy,t:'#38867f',g:green,h:'#91c7a7',y:day?gold:cream});
  // A broad-leaf plant in a terracotta pot.
  const pot={g:'#28635c',h:'#82bd75',m:'#48976c',d:'#204a50',t:'#b8d884'};
  r(170,34,2,24,pot.d);r(167,43,3,2,pot.d);r(166,41,2,3,pot.d);r(172,39,3,2,pot.d);
  tile(g,166,27,['...hhhmm','..hhtmmm','.hhtmmmg','.hmhmmgg','hmmmmggg','hmmmgdg.','.mggdg..','..gdg...','...d....'],pot);
  tile(g,156,35,['thhhmmm....','hhmhhmmmm..','hmmmmmgmmm.','.mmggmmggmg','..mmmggmggg','...mgggggdd','......gggdd'],pot);
  tile(g,172,33,['.....hhh','...hhmht','..hmmhmm','.mmghgmg','mmggggg.','mggdgg..','ggd.....'],pot);
  tile(g,158,46,['...hhhhmmmm..','.hhmmmmmmgggg','hmmmgmmmgggdd','mmggggggg....','mgggggg......','gg...........'],pot);
  tile(g,172,44,['....mmhh','..mmmmmh','.mmggghm','mgggmmgg','gggg....'],pot);
  r(162,54,17,14,wood);r(163,56,12,11,oak);r(160,52,20,4,red);
  r(160,52,20,1,rim);r(161,55,19,1,wood);r(166,57,2,9,rim);
  r(161,67,19,2,edge);r(161,67,19,1,orange);
  // Desk chair and the original littlePino sprite, occluded by the desktop.
  round(65,48,38,28,edge);round(67,49,34,27,red);
  round(68,51,32,24,'#b34448');r(69,51,30,1,orange);
  const happy=mode==='pino';
  const jump=happy?[1,2,3,2,1,0,0,0][tick%8]:0;
  littlePino(g,71,45-jump,happy||tick%34===29?1:0);
  if(happy){
    const gap=tick%8<4?0:1;
    mark(69-gap,46,gold);mark(98+gap,46,cream);mark(101+gap,50,gold);
    tile(g,87,36-jump,['.rr..rr.','rprrrrrr','rrrrrrrr','.rrrrrr.','..rrrr..','...rr...'],{p:cream,r:'#ff6260'});
  }
  // Wide, sun-warmed desktop.
  r(0,69,180,25,wood);r(0,69,180,20,day?'#f6a25f':'#dc7a4c');
  r(0,69,180,2,rim);r(0,89,180,2,rim);r(0,91,180,2,oak);
  if(!day){
    r(137,69,40,13,'#f59454');r(134,72,46,8,'#f59454');r(141,82,32,3,'#f59454');
    r(146,69,23,3,rim);
  }
  r(161,69,19,1,grain);
  for(const [x,y,w] of [[0,73,20],[14,79,25],[26,86,15],[41,87,29],[72,72,12],[85,85,14],[95,75,7],[101,87,17],[134,86,22],[160,72,14],[170,81,10]]){
    r(x,y,w,1,grain);
  }
  // Old CRT, with a smiling boot screen or a scrolling program.
  r(20,73,51,2,shade);r(23,75,42,1,grain);
  round(23,34,45,37,plum);round(24,35,43,35,'#bb8370');
  round(25,33,40,36,'#efc596');round(25,33,39,34,cream);
  r(33,69,24,3,plum);r(30,71,30,2,'#d6a783');r(30,71,28,1,cream);
  round(28,37,33,25,'#9d7169');round(29,38,32,24,navy);
  round(30,39,30,22,mode==='pc'?'#143147':'#214b55');
  if(mode==='pc'){
    const colors=['#88e0c1','#ffc45c','#ff8b75','#85c6eb'];
    for(let line=0;line<6;line++){
      const i=(line+Math.floor(tick/3))%9, y=41+line*3, x=32+(i%3)*2;
      r(x,y,3+i%4,1,colors[i%4]);r(x+7,y,5+(i*5)%7,1,colors[(i+1)%4]);
      if(i%2===0)r(x+17,y,3,1,cream);
    }
    if(tick%6<3)r(32,59,4,1,mint);
  }else{
    const blink=tick%41===36;
    for(const x of [38,49])r(x,blink?49:46,3,blink?1:4,mint);
    r(37,52,2,2,mint);r(51,52,2,2,mint);r(39,54,12,2,mint);
    r(35,51,3,1,orange);r(52,51,3,1,orange);
  }
  for(let i=0;i<6;i++)r(29+i*2,64,1,2,wood);
  r(53,64,6,1,plum);r(60,64,2,2,mode==='pc'?red:'#50ae82');
  // Keyboard and an open graph-paper notebook.
  r(44,84,44,2,shade);round(43,76,44,9,'#a26355');round(44,75,42,8,cream);
  for(let j=0;j<3;j++)for(let i=0;i<12;i++){
    r(46+i*3+(j%2),76+j*2,2,1,i===11&&j===1?red:'#9d7e7c');
  }
  r(56,82,17,1,'#b98a74');
  r(4,86,24,1,shade);r(2,75,25,11,green);r(3,74,23,10,cream);r(14,74,1,10,'#d2ad89');
  for(let i=0;i<3;i++)r(5,76+i*2,i===2?5:7,1,'#8bb9b1');
  r(18,76,5,4,'#78b8ba');r(19,77,2,1,cream);r(22,80,2,2,red);
  // Pocket console. A little star jumps over a scrolling platform.
  const gaming=mode==='game', lift=gaming&&tick%6<3?1:0;
  r(101,86,31,2,shade);
  round(100,72-lift,32,15,navy);round(100,71-lift,32,14,green);
  r(102,71-lift,28,1,'#71bcb0');round(108,73-lift,15,10,navy);
  r(109,74-lift,13,8,gaming?'#a1e6ca':'#6a9e98');
  r(102,77-lift,5,2,cream);r(104,75-lift,2,6,cream);
  r(125,78-lift,2,2,red);r(128,75-lift,2,2,gold);
  if(gaming){
    r(109,80-lift,13,2,green);r(120-tick%12,78-lift,2,2,red);
    mark(113,77-lift-(tick%12>=5&&tick%12<=9?2:0),navy);
    mark(103,66-lift,cream);mark(129,67-lift,gold);
  }else{
    r(111,75,5,1,mint);r(111,76,2,1,mint);r(115,79,5,1,green);
  }
  // Coffee, handle and a curl of steam above the rim.
  r(138,83,24,2,shade);round(137,81,24,3,'#c69276');r(138,81,22,1,cream);
  round(154,72,7,8,cream);r(156,74,3,4,grain);
  round(141,70,16,12,'#e9c5a7');round(141,70,14,11,cream);
  r(142,70,14,3,cream);r(143,71,12,1,plum);r(143,72,11,1,wood);
  tile(g,146,75,['.r.r.','rrrrr','.rrr.','..r..'],{r:red});
  const drift=Math.floor(tick/3)%4;
  for(let i=0;i<4;i++)r(148+(i+drift)%3,67-2*i,1,2,cream);
  if(mode==='coffee'){
    tile(g,144,51-drift,['.rrr..rrr.','rppprrrrrr','rprrrrrrrr','rrrrrrrrrr','.rrrrrrrr.','..rrrrrr..','...rrrr...','....rr....'],{r:'#fd685c',p:cream});
    mark(156,54-drift,gold);mark(142,59-drift,cream);
  }
  g.restore();
}

// 180 × 76. ポスト (67,40)、投函口 (67,28)、カモメ (111,43)。
function drawPostScene(g,day,t=0,progress=0) {
  const r=pen(g), round=Math.round, sin=Math.sin, pi=Math.PI;
  const ink='#20263e', cream='#fff8dc', pearl='#fffdf0', gold='#ffd35d';
  const sky=day?'#82cee3':'#242956', haze=day?'#bde5dc':'#4a5185';
  const glow=day?'#ffdeb0':'#c57d85', horizon=day?'#ffefc8':'#efab85';
  const sea=day?'#3196aa':'#234471', chop=day?'#5bc2c1':'#35618b';
  const foam=day?'#bcf2da':'#6996ac', hill=day?'#569694':'#344c6d';
  const pine=day?'#216865':'#153549', mint=day?'#69aa72':'#387668';
  const wood=day?'#a55a46':'#603d50', plank=day?'#d98959':'#86545d';
  const honey=day?'#ffc17b':'#ce8065', shade=day?'#83454a':'#382e47';
  const red=day?'#ee3537':'#d52c40', ruby=day?'#b82038':'#8f2042';
  const lip=day?'#ff7850':'#ff6247', wine='#6d2036';
  const p=Math.max(0,Math.min(1,progress)), flying=p>0&&p<1;
  const wave=(period,phase=0)=>sin(t*2*pi/period+phase);
  const star=(x,y,c)=>{r(x-1,y,3,1,c);r(x,y-1,1,3,c)};
  g.save();
  g.beginPath();g.rect(0,0,180,76);g.clip();

  // 潮風にほどける雲。低い空に朝日と月が交代で昇る。
  r(0,0,180,36,sky);r(0,18,180,18,day?'#9cdada':'#364074');
  r(0,25,180,11,haze);r(0,30,180,6,glow);r(0,34,180,2,horizon);
  disc(g,35,13,8,day?'#ffea99':'#fff1b6');
  if(day) disc(g,35,13,6,'#fff7c8');
  else {
    disc(g,38,10,7,sky);
    for(const [x,y] of [[5,4],[15,13],[23,7],[43,3],[55,8],[74,3],[85,10],[92,5],
      [102,14],[112,7],[122,11],[137,4],[145,14],[162,6],[174,17],[176,3]]) {
      if((x+t)%35<3)star(x,y,gold);else r(x,y,1,1,cream);
    }
  }
  const cloud=day?'#fff5d9':'#655b87', pale=day?'#ffdca5':'#8b6686';
  for(const [x,y,w] of [[-8,9,24],[16,21,28],[79,5,24],[113,17,22],[156,11,26]]) {
    const a=x+round(4*wave(136,x));
    r(a+7,y-3,7,2,cloud);r(a+4,y-2,w-9,2,cloud);
    r(a,y,w,1,cloud);r(a+3,y+1,w-7,1,pale);r(a+w+2,y,3,1,cloud);
  }
  r(0,26,17,1,pale);r(91,23,12,1,pale);r(103,22,5,1,pale);

  // 左岸の家々と半島。
  for(const [x,y,w] of [[0,19,6],[6,21,5],[11,24,6],[17,26,4],[21,29,9],[30,32,8],
    [38,34,7],[75,33,6],[81,31,7],[88,32,4],[92,34,8],[122,33,10],[132,31,8],
    [140,28,13],[153,26,12],[165,22,9],[174,19,6]]) r(x,y,w,36-y,hill);
  for (const [x,y,w] of [[0,26,7],[7,29,6],[13,31,10],[23,34,5],[133,34,10],
    [143,31,19],[162,29,8],[170,25,10]]) r(x,y,w,37-y,pine);
  for(const [x,y,roof] of [[-2,23,ruby],[7,28,day?'#44748b':'#34466c'],[14,31,ruby],
    [164,30,ruby],[172,26,day?'#44748b':'#34466c']]) {
    r(x,y,7,36-y,day?'#ffe1a6':'#765269');r(x+5,y,2,36-y,day?'#da956e':'#523f5c');
    r(x-1,y-1,9,2,roof);r(x+1,y-3,5,2,roof);r(x+3,y-4,1,1,roof);
    r(x+2,y+2,2,2,day?ink:gold);
  }
  r(0,36,180,27,sea);r(0,36,180,2,chop);r(0,39,180,1,chop);
  r(0,51,180,12,day?'#297e92':'#193961');
  for(let n=0;n<44;n++) {
    const x=(n*71)%184-4+round(wave(27,n)*2), y=38+(n*7)%22;
    r(x,y,2+(n*11)%8,1,n%6===0?foam:chop);
  }
  for(let n=0;n<8;n++){
    const x=32+(n*5)%7+round(wave(18,n)*2),y=37+n*3;
    r(x-4,y,10-n%4,1,n%2?foam:day?cream:gold);
    if(n%3===0)r(x+6,y+1,2,1,horizon);
  }
  for(const [x,y] of [[12,42],[45,50],[80,42],[125,47],[141,41],[159,53]])
    if((x+t)%29<4)star(x,y,cream);

  // 岬の灯台。光は海側をゆっくり掃く。
  if(!day) {
    const sweep=round(wave(72)*5);
    g.save();g.globalAlpha=.23;
    for(let n=0;n<20;n++){
      const spread=Math.floor(n/5);
      r(147-2*n,15+round(n*sweep/20)-spread,2,spread*2+2,'#ffd67b');
    }
    g.restore();
  }
  r(133,36,47,2,ink);r(140,38,40,1,pine);r(139,34,40,2,mint);
  r(145,31,16,4,ink);r(146,30,14,3,day?cream:'#a9adc0');
  r(147,24,12,8,day?pearl:'#d1c3c7');r(148,18,10,7,day?pearl:'#d1c3c7');
  r(155,19,3,6,day?'#cec7c0':'#827b97');r(156,24,3,8,day?'#cec7c0':'#827b97');
  r(147,23,12,4,red);r(155,23,4,4,ruby);r(151,20,2,2,ink);
  r(151,29,3,4,ink);r(152,30,1,2,gold);
  r(146,17,14,2,ink);r(148,12,10,5,ink);r(149,13,8,4,day?'#ffe791':'#fff6b5');
  r(152,13,1,4,ink);r(155,13,1,4,wood);
  r(147,11,12,2,ruby);r(149,9,8,2,red);r(151,8,4,1,lip);r(152,5,1,3,ink);
  if(!day&&wave(72)>.7)star(149,14,pearl);
  r(160,29,3,6,pine);r(159,27,4,5,mint);r(160,25,2,2,mint);
  r(133,39,11,1,foam);r(147,41,8,1,chop);
  if(!day) for(let i=0;i<4;i++)r(150+round(wave(25,i)*2),39+i*3,6-i,1,i%2?honey:gold);

  // 帆は風をはらみ、小舟は波に合わせて上下する。
  const boatX=27+round(wave(128)*5),boatY=48+round(wave(23));
  tile(g,boatX-9,boatY-14,[
    '.........krrr.....',
    '........wkrr......',
    '........wk........',
    '.......wwk.w......',
    '......wwwk.ww.....',
    '......wwwk.ww.....',
    '.....wwwwk.www....',
    '....wwwwwk.wwww...',
    '....wwwwwk.wwww...',
    '...wwwwwwk.wwwww..',
    '..sssssssk.ssssss.',
    '.........k........',
    'rrrrrrrrrrrrrrrrrr',
    '.kkkkkkkkkkkkkkkk.',
    '...kkkkkkkkkkkk...'
  ],{k:ink,r:day?'#d9493d':'#f1a35a',w:day?pearl:'#e8d2c7',s:day?'#ffdda3':'#bb9fad'});
  r(boatX-11,boatY+1,23,1,foam);r(boatX+1,boatY+3,7,1,chop);

  // 桟橋。杭の手前にロープを渡す。
  r(0,59,180,17,shade);r(0,60,180,15,plank);
  for(let j=0;j<3;j++){
    const y=60+j*6;
    r(0,y,180,1,honey);r(0,y+4,180,1,wood);r(0,y+5,180,1,shade);
    for(let x=13-j*11;x<180;x+=40) {
      r(x,y,1,5,shade);r(x+2,y+2,1,1,shade);
      r(x+8,y+2,11,1,wood);r(x+23,y+1,5,1,honey);r(x+32,y+3,6,1,wood);
    }
  }
  for(const [left,right] of [[7,45],[45,111],[111,157],[157,192]]) {
    for(let x=left;x<right;x++) {
      const drop=round(5*sin((x-left)*pi/(right-left)));
      r(x,52+drop,1,2,shade);r(x,52+drop,1,1,day?'#f6cf85':'#c39873');
    }
  }
  for(const x of [7,45,157]) {
    r(x-3,49,7,13,shade);r(x-2,50,4,11,wood);r(x-2,51,2,9,plank);
    r(x-4,48,9,3,shade);r(x-3,48,7,2,honey);r(x-4,53,9,2,day?'#e6b170':'#9c755f');
  }
  r(100,66,28,2,shade);r(104,55,15,11,shade);r(105,56,11,10,wood);
  r(106,57,4,9,plank);r(113,58,1,8,shade);
  r(102,53,19,4,shade);r(103,53,17,2,honey);r(105,54,11,1,plank);
  r(103,59,17,3,day?'#e6af6b':'#b58062');r(103,59,17,1,day?'#ffe69f':'#e9ae71');
  for(let x=104;x<120;x+=4)r(x,60,1,2,wood);

  // 丸型ポスト。鋳鉄の台座、赤いほうろうの反射、白い〒印。
  r(50,68,42,2,shade);r(53,70,33,1,wood);
  r(56,64,23,5,ink);r(54,66,27,3,ink);r(56,66,22,1,'#686070');
  r(60,60,15,5,wine);r(62,61,10,4,ruby);r(63,61,3,3,red);
  r(54,56,27,6,wine);r(56,61,23,2,wine);
  r(55,57,24,4,ruby);r(56,57,20,3,red);r(57,57,4,3,lip);
  r(53,22,29,36,wine);r(54,22,26,34,ruby);r(56,23,21,33,red);
  r(55,24,2,30,lip);r(58,25,1,17,'#ff9e5f');r(58,46,1,6,lip);
  r(79,26,1,28,'#881d3f');r(53,54,29,2,wine);
  r(52,55,31,2,ruby);r(54,55,23,1,lip);r(55,55,6,1,'#ffae66');
  r(53,23,29,2,ruby);
  for(const [a,y,h] of [[7,12,2],[11,14,2],[14,16,2],[16,18,3],[17,21,2]]) {
    r(67-a,y,2*a+1,h,wine);r(68-a,y,2*a-2,h,ruby);
    r(68-a,y,2*a-5,h,red);r(69-a,y,a-1,h,lip);
  }
  r(64,10,7,3,wine);r(65,10,5,2,lip);r(66,10,2,1,cream);
  r(52,19,29,2,red);r(51,21,33,2,wine);r(51,20,32,1,lip);
  r(57,16,4,1,'#ffd5a1');r(55,17,3,1,'#ffd5a1');r(62,14,4,1,'#ffc57b');
  r(57,26,21,7,wine);r(58,27,19,4,ink);
  r(57,26,21,1,day?'#ffac69':lip);r(59,31,17,1,ruby);
  r(61,36,13,2,cream);r(61,40,13,2,cream);r(66,42,3,6,cream);
  r(62,50,11,3,wine);r(63,50,9,2,day?'#ffcf76':'#ffc06c');
  r(64,51,1,1,wood);r(70,51,1,1,wood);

  // 花は根元を固定して、茎の先だけを風に揺らす。
  for(const side of [0,1]) {
    g.save();
    if(side){g.translate(180,0);g.scale(-1,1)}
    for(let i=0;i<17;i++) {
      const a=i*2,b=60+((i*7+side)%5)+Math.floor(i*.8);
      disc(g,a,b+4,5,pine);disc(g,a,b+1,3,mint);
      r(a-1,b-2,3,1,day?'#a5ca62':'#6f9b63');
    }
    for(const [a,b,color] of [[2,53,cream],[9,56,'#ff8976'],[16,60,gold],[23,66,cream],
      [30,69,'#ff8a73'],[4,67,gold],[12,71,cream],[19,73,'#f47f65']]) {
      const u=wave(26,a*.14+side)>0?1:0, x=a+(side?-u:u);
      r(a,b+3,1,6,pine);r(x,b+1,1,3,pine);r(a-2,b+5,2,1,mint);r(a+1,b+4,2,1,mint);
      tile(g,x-2,b-2,['..p..','.ppp.','ppypp','.ppp.','..p..'],{p:color,y:color===gold?wood:'#f6ae3b'});
    }
    g.restore();
  }

  // くちばしは体の中心から左へ14ドット。投函中だけ封筒を独立して動かす。
  const unit=u=>Math.min(1,Math.max(0,u)), ease=u=>u*u*(3-2*u);
  const out=unit(p/.39), back=unit((p-.58)/.42);
  const flight=ease(out)-ease(back);
  const bx=round(111-27*flight+5*sin(back*pi));
  const by=round(43-25*flight-7*sin(out*pi)-8*sin(back*pi));
  const flap=flying&&p>.025&&p<.965, blink=!flying&&t%48===41;
  const flapFrame=flap?Math.floor(p*16)%4:0;
  const bird={k:ink,w:pearl,s:day?'#d1e4e2':'#b3cfe1',b:day?'#85adbc':'#7696bb',
    d:'#486388',y:'#ffd244',o:'#f4953f',h:'#ffb394'};
  if(!flying||p>.955||p<.035){
    r(107,51,2,3,bird.o);r(114,51,2,3,bird.o);r(105,53,4,1,bird.o);r(112,53,4,1,bird.o);
  }
  g.save();g.translate(bx,by);
  if(p>.585&&p<.90)g.scale(-1,1);
  if(flap&&flapFrame<2)tile(g,-4,-14,[
    'kk........','kwkk......','kwwwkk....','.kwwwwkk..','.kswwwwwk.',
    '..kswwwwwk','...kswwwwk','....ksswwk','.....ksssk'
  ],bird);
  tile(g,-12,-12,[
    '....kkkkkk.................',
    '..kkwwwwwwkk...............',
    '.kwwwwwwwwwwk..............',
    'kwwwwwwwwwwwwk.............',
    'kwwwwwwwwwwwwk.............',
    'kwwwwwwwwwwwwk.............',
    'kwwwwwwwwwwwwwk............',
    'kwwwwwwwwwwwwwk............',
    'kwwwwwwhhhwwwwkk...........',
    '.kwwwwwwwwwwwwwwkkkk.......',
    '.kwwwwwwwwwwwwwwwwwwkkkkkkk',
    '.kwwwwwwwwwwwwwwwwwwwbbddk.',
    '.kwwwwwwwwwwwwwwwwwwwsskk..',
    '.kwwwwwwwwwwwwwwwwwwssk....',
    '..kwwwwwwwwwwwwwwwwssk.....',
    '..kwwwwwwwwwwwwwwwssk......',
    '...kswwwwwwwwwwwsssk.......',
    '....ksswwwwwwsssskk........',
    '.....kksssssssskk..........',
    '.......kkkkkkkk............'
  ],bird);
  if(blink)r(-7,-6,4,1,ink);
  else tile(g,-7,-8,['.kk.','kwkk','kkkk','.kk.'],bird);
  tile(g,-17,-6,['....kkk','..kkyyy','kkyyyyy','koooyyo','.kkkkk.'],bird);
  if(flap&&flapFrame===0)tile(g,0,-15,[
    '.........kk..','.......kkwk..','.....kkwwwk..','....kwwwwwk..',
    '...kwwwwwsk..','..kwwwwwsk...','.kwwwwwwsk...','.kwwwwwsk....',
    'kwwwwwssk....','kwwwwssk.....','kwwwsssk.....','kwssssk......',
    'kssssk.......','.kkk.........'
  ],bird);
  else if(flap&&flapFrame===2)tile(g,0,-2,[
    '..ssskk.....','.sssssskk...','kssssssssk..','kbbsssssssk.',
    '.kbbsssssssk','..kbbsssssbd','...kbbsssbdk','....kbbsssdk',
    '.....kbbssdk','......kbbbdk','.......kkkk.'
  ],bird);
  else tile(g,0,flap?-6:-4,[
    '..ssssss.......','.swwwwssss.....','sswwwwwwssbbb..',
    'sbssssssssbbddk','.bbssssssbbddk.','..dbbbbbddkk...',
    '....ddddd......'
  ],bird);
  g.restore();

  if(p<.56||p>.965) {
    const drop=unit((p-.4)/.16), reload=unit((p-.965)/.035);
    const mx=bx-17, my=by+3+round(13*drop*drop);
    g.save();
    if(p>=.4&&p<.56){g.beginPath();g.rect(0,0,180,30);g.clip()}
    if(p>.965)g.globalAlpha=reload;
    tile(g,mx-7,my-5,[
      'kkkkkkkkkkkkkkk','kwwwwwwwwwwwwwk','kbwwwwwwwwwwwbk',
      'kwbbwwwwwwwbbwk','kwwwbbwwwbbwwwk','kwwwwwrrrwwwwwk',
      'kwwwwwwrwwwwwwk','kwwwwwwwwwwwwwk','ksssssssssssssk',
      'kkkkkkkkkkkkkkk'
    ],{k:ink,w:cream,s:'#f6c68b',b:'#bd7960',r:'#db3146'});
    g.restore();
  }
  if(p>.53&&p<.80) {
    const age=(p-.53)/.27, d=round(6*age);
    star(47-d,24-d,cream);star(78+d,10-d,gold);
    if(age<.7)star(50-d,34+d,gold);
  }
  g.restore();
}

function setupCoast(){
 const room=$('#studio-view').getContext('2d'),post=$('#post-view').getContext('2d');
 const toys=[...document.querySelectorAll('.spot')];
 const bird=$('#seabird');
 let mode='',frame=0,flight=null,landed=false,roomVisible=true,postVisible=true;
 const drawRoom=()=>drawStudio(room,dayNow(),motion.matches?0:frame,mode);
 function drawPost(now){
  const p=flight===null?0:Math.min(1,(now-flight)/1800);
  if(p>=.55&&!landed){
   landed=true;playFX('stamp');
  }
  if(p>=1){
   flight=null;bird.setAttribute('aria-busy','false')
  }
  drawPostScene(post,dayNow(),motion.matches?0:frame,motion.matches&&landed?.66:p)
 }
 function redraw(){
  const light=dayNow()?'夜にする':'朝にする';
  $('#studio-time').setAttribute('aria-label','窓辺のランプで'+light);
  drawRoom();drawPost(performance.now())
 }
 for(const b of toys)b.onclick=()=>{
  mode=b.dataset.toy;
  for(const toy of toys)toy.setAttribute('aria-pressed',String(toy===b));
  playFX(({pc:'cursor',pino:'cat',game:'confirm',coffee:'splash'})[mode]);
  drawRoom()
 };
 $('#studio-time').onclick=()=>$('#tone').click();
 bird.onclick=()=>{
  if(flight!==null)return;
  if(motion.matches){
   landed=!landed;
   drawPost(performance.now());playFX(landed?'stamp':'paper');return
  }
  flight=performance.now();landed=false;bird.setAttribute('aria-busy','true');playFX('paper')
 };
 if('IntersectionObserver' in window){
  const visible=new IntersectionObserver(entries=>{
   for(const entry of entries){
    if(entry.target===bird)postVisible=entry.isIntersecting;
    else roomVisible=entry.isIntersecting
   }
   if(roomVisible)drawRoom();
   if(postVisible)drawPost(performance.now())
  });
  visible.observe(bird);visible.observe($('#studio-view'))
 }
 document.addEventListener('porttime',redraw);
 motion.addEventListener('change',()=>{flight=null;landed=false;bird.setAttribute('aria-busy','false');redraw()});
 setInterval(()=>{
  if(document.hidden||motion.matches||dlg.open||pass.open||fishbook.open||(!roomVisible&&!postVisible&&flight===null))return;
  frame++;if(roomVisible)drawRoom();
  if(postVisible||flight!==null)drawPost(performance.now())
 },125);
 redraw()
}
setupCoast();

function setupLetter(){
 const form=$('#contact-form'),composer=$('#cf-compose'),review=$('#cf-review');
 const name=$('#cf-name'),email=$('#cf-email'),body=$('#cf-message');
 const send=$('#cf-submit'),fresh=$('#cf-new'),result=$('#cf-result');
 const previews=[...form.querySelectorAll('[data-preview]')];
 const reveal=elem=>{
  elem.focus({preventScroll:true});
  const box=elem.getBoundingClientRect();
  if(box.top<8||box.bottom>innerHeight-8)elem.scrollIntoView({block:'center',behavior:'instant'})
 };
 function fieldError(input,text){
  const help=$('#'+input.id+'-error');
  help.textContent=text;help.hidden=!text;
  if(text)input.setAttribute('aria-invalid','true');
  else input.removeAttribute('aria-invalid')
 }
 for(const input of [email,body])input.addEventListener('input',()=>fieldError(input,''));
 function compose(){
  send.disabled=true;review.hidden=true;composer.hidden=false;
  playFX('paper');reveal(name)
 }
 $('#cf-check').onclick=()=>{
  if($('#cf-trap').value)return;
  for(const input of [name,email,body])input.value=input.value.trim();
  const invalidEmail=email.value&&(!email.validity.valid||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email.value));
  fieldError(email,invalidEmail?'メールアドレスの形式をご確認ください。':'');
  fieldError(body,!body.value?'メッセージを入力してください。':'');
  if(invalidEmail||!body.value){reveal(invalidEmail?email:body);return}
  for(const item of previews){
   const input=document.getElementById(item.dataset.preview);
   item.textContent=input.value;item.parentElement.hidden=!input.value
  }
  composer.hidden=true;review.hidden=false;send.hidden=false;send.disabled=false;fresh.hidden=true;
  result.textContent='送信すると、別のタブでGoogleフォームの受付結果が開きます。';
  playFX('paper');reveal($('#cf-heading'))
 };
 $('#cf-edit').onclick=compose;
 fresh.onclick=()=>{form.reset();compose()};
 form.addEventListener('submit',event=>{
  if(review.hidden||send.disabled||event.submitter!==send||$('#cf-trap').value){
   event.preventDefault();return
  }
  if(previews.some(item=>item.textContent!==document.getElementById(item.dataset.preview).value)){
   event.preventDefault();compose();return
  }
  // The Google confirmation tab is authoritative. Keep the letter here for retry.
  send.disabled=true;send.hidden=true;fresh.hidden=false;
  result.textContent='別のタブで受付結果をご確認ください。届かなかった場合は「書き直す」から再送できます。';
  playFX('stamp')
 });
}
setupLetter();

setupFishing();
logotype('#word','Y.M Apps',true);logotype('#start canvas','START');
littlePino($('#head').getContext('2d'),0,0,0,false,true);
setupArchive({pen,tile,disc,littlePino},motion,()=>award(archiveIndex));
setKeys();
window.addEventListener('resize',paint);
document.addEventListener('porttime',paint);
motion.addEventListener('change',paint);
setInterval(()=>{
 if(document.hidden||motion.matches||pass.open||dlg.open)return;
 if($('.case').getBoundingClientRect().bottom<0){const shop=$('#shopkeeper').getBoundingClientRect();if(shop.bottom<0||shop.top>innerHeight)return}
 if(!fishbook.open){tick++;paint()}
},95);


const bindings=['#325876','#ab463c','#137060','#6a496a','#963954','#406d44','#a44922'];
const rack=$('.rack');
const noteIcons=[['.w.w.','wwwww','wwwww','.www.','..w..'],['..w..','..w..','wwwww','.www.','w...w'],['.www.','ww...','ww...','ww..w','.www.'],['..w..','.www.','wwwww','..w..','.www.'],['w...w','wwwww','w.w.w','wwwww','.www.']].map(rows=>{const sym=sheet(5,5);tile(sym.getContext('2d'),0,0,rows,{w:egg});return '<img alt="" width="14" height="14" style="image-rendering:pixelated" src="'+sym.toDataURL()+'">'})
let noteIndex=0, shelf=-1, bookmarks=new Set();
const bookmarksKey='ym-harbor-note-bookmarks';
try {const saved=JSON.parse(localStorage.getItem(bookmarksKey)||'[]');bookmarks=new Set(notes.filter(n=>saved.includes(n.url)).map(n=>n.url))}catch{}
const two=n=>String(n).padStart(2,'0');
function updateSaved(){
 const saved=$('#saved-notes>div');
 saved.replaceChildren();
 notes.forEach((n,i)=>{
  if(!bookmarks.has(n.url))return;
  const btn=document.createElement('button');
  btn.textContent=n.title;
  btn.onclick=()=>{showNote(i);$('#writings').scrollIntoView();$('#read-note').focus({preventScroll:true})};
  saved.append(btn)
 });
 $('#saved-notes').hidden=!saved.childElementCount;
 for(const b of rack.children)b.classList.toggle('marked',bookmarks.has(notes[b.dataset.index].url));
 const isSaved=bookmarks.has(notes[noteIndex].url);
 const pin=$('#note-pin');
 pin.setAttribute('aria-pressed',isSaved);
 pin.title=isSaved?'しおりを外す':'しおりを挟む';
 pin.setAttribute('aria-label',pin.title);
}
function showNote(i,quiet=false){
 noteIndex=(i+notes.length)%notes.length;
 const n=notes[noteIndex];
 if(shelf!==Math.floor(noteIndex/7)){
  shelf=Math.floor(noteIndex/7);
  rack.replaceChildren();
  notes.slice(shelf*7,shelf*7+7).forEach((note,slot)=>{
   const j=shelf*7+slot;
   const btn=document.createElement('button');
   btn.className='spine';btn.dataset.index=j;
   btn.setAttribute('aria-label',note.title);btn.title=note.title;
   btn.style.setProperty('--binding',bindings[(shelf*3+slot)%7]);
   btn.style.setProperty('--height',[73,82,68,78,70,84,76][(shelf+slot)%7]+'%');
   btn.innerHTML='<b>'+two(j+1)+'</b>'+noteIcons[j%5]+'<i class="flag"></i>';
   btn.onclick=()=>showNote(j);
   rack.append(btn)
  })
 }
 for(const b of rack.children)b.setAttribute('aria-pressed',Number(b.dataset.index)===noteIndex);
 $('#page-no').textContent=two(noteIndex+1)+' / '+notes.length;
 $('#note-title').textContent=n.title;
 $('#note-description').textContent=n.summary;
 $('#note-genre').textContent=n.genre;
 $('#note-date').dateTime=n.date;$('#note-date').textContent=n.date.replaceAll('-','.');
 $('#read-note').href=n.url;
 updateSaved();
 if(!quiet){award(bookshopIndex);
  playFX('paper',.94+(noteIndex%5)*.04);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   $('.note-info').animate([{opacity:.3,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:190});
   $('#shopkeeper').animate([{transform:'translateY(0)'},{transform:'translateY(-9%)'},{transform:'translateY(0)'}],{duration:280,easing:'steps(5)'})
  }
 }
}
$('#next-note').onclick=()=>showNote(noteIndex+1);
$('#prev-note').onclick=()=>showNote(noteIndex-1);
$('#random-note').onclick=$('#shopkeeper').onclick=()=>showNote(noteIndex+1+Math.floor(Math.random()*(notes.length-1)));
$('#note-pin').onclick=()=>{
 const key=notes[noteIndex].url;
 if(bookmarks.has(key))bookmarks.delete(key);else bookmarks.add(key);
 try{localStorage.setItem(bookmarksKey,JSON.stringify([...bookmarks]))}catch{}
 updateSaved();playFX(bookmarks.has(key)?'stamp':'paper')
};
rack.onkeydown=e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();e.stopPropagation();
  showNote(noteIndex+(e.key==='ArrowLeft'?-1:1));
  rack.children[noteIndex%7].focus()
 }
};
$('#total-notes').textContent=notes.length+'件';
for(const n of notes){
 const link=document.createElement('a');link.className='note-row';link.href=n.url;
 link.target='_blank';link.rel='noopener';
 link.innerHTML='<time></time><span></span><svg aria-hidden="true" class="icon " viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13"/></svg>';
 link.firstChild.textContent=n.date.replaceAll('-','.');
 link.querySelector('span').textContent=n.title;
 $('.all-list').append(link)
}
showNote(0,true);


const lb=$('#lightbox');
let current=0,viewing=0;
const hashFor=a=>'#works/'+a.slug;
const homeTitle=document.title;
const album=$('.album'), roll=$('#album-shots'), sideList=$('#wide-index');
const stepBack=$('#prev-shot'),stepNext=$('#next-shot'),albumJump=$('#jump-album');
const pan=$('#view-pan'),viewImg=$('#view-pan img'),zoomSwitch=$('#view-size');
let shotStart=0,focusedShot=0,zoomed=false,lastSize='';
const backToTitle=$('#back-to-title'),stampStatus=$('#manual .serial'),viewGuide=$('#view-guide');
function syncBar(){
 const down=dlg.scrollTop>$('.work-hero').offsetHeight-24;
 if(backToTitle.hidden===down){
  const transfer=document.activeElement===(down?stampStatus:backToTitle);
  backToTitle.hidden=!down;stampStatus.hidden=down;
  if(transfer)(down?backToTitle:stampStatus).focus({preventScroll:true})
 }
}
dlg.addEventListener('scroll',syncBar,{passive:true});
backToTitle.onclick=()=>{
 $('#detail-name').focus({preventScroll:true});
 dlg.scrollTo({top:0,behavior:motion.matches?'instant':'smooth'})
};
const activePhotos=()=>data[works[current].slug].shots;
function pinoPhoto(blink=false){
 const g=$('#pino-photo').getContext('2d');
 g.clearRect(0,0,33,32);
 littlePino(g,4,1,blink?1:0);
 tile(g,0,17,['...ggg.......','..ggggg......','tgggggggggggt','gtttttttttttg','gttyttdddtmtg','gttttdgggdttg','gttttdgwgdttg','gttttdgggdttg','gtttttdddtttg','ggggggggggggg'],{g:'#19374a',d:'#6ea9af',t:'#305574',w:'#fff9dc',m:'#eb6951',y:'#ffdf88'});
 if(blink)tile(g,0,11,['..y..','..y..','yyyyy','..y..','..y..'],{y:'#ffa826'})
}
let winkTimer;
function photoWink(){
 if(motion.matches)return;
 clearTimeout(winkTimer);pinoPhoto(true);
 winkTimer=setTimeout(()=>pinoPhoto(),230)
}
function visibleSlots(){
 return Math.min(roll.children.length,Number(getComputedStyle(roll).getPropertyValue('--per'))||1)
}
function updateRoll(index){
 const total=roll.children.length;
 if(!total)return;
 const slots=visibleSlots(),last=total-slots;
 const first=shotStart=Math.min(Math.max(index,0),last);
 stepBack.hidden=stepNext.hidden=last===0;
 const count=last===0?'全'+total+'枚':two(first+1)+(slots>1?' – '+two(first+slots):'')+' / '+two(total);
 if($('#album-count').textContent!==count)$('#album-count').textContent=count;
 for(const [i,button] of Array.from(sideList.children).entries()) button.setAttribute('aria-current',String(i===first))
}
function positionOf(i){
 return roll.children[i].getBoundingClientRect().left-roll.children[0].getBoundingClientRect().left
}
function goShot(i,animate=true){
 if(!roll.children.length||album.hidden)return;
 const last=roll.children.length-visibleSlots();
 const n=i<0?last:i>last?0:i;
 roll.scrollTo({left:positionOf(n),behavior:animate&&!motion.matches?'smooth':'instant'});
 updateRoll(n);if(animate)photoWink();
}
function revealShot(i){
 if(i<shotStart||i>=shotStart+visibleSlots())goShot(Math.min(roll.children.length-visibleSlots(),i),false)
}
let rollTick;
roll.addEventListener('scroll',()=>{
 cancelAnimationFrame(rollTick);rollTick=requestAnimationFrame(()=>{
  if(!dlg.open||!roll.clientWidth||roll.children.length<2)return;
  const stride=positionOf(1);
  if(stride)updateRoll(Math.round(roll.scrollLeft/stride))
 })
},{passive:true});
new ResizeObserver(()=>{
 if(!dlg.open||!roll.clientWidth||!roll.children.length)return;
 const key=roll.clientWidth+'-'+visibleSlots();
 if(lastSize!==key){
  lastSize=key;goShot(Math.min(shotStart,roll.children.length-visibleSlots()),false)
 }
}).observe(roll);
stepBack.onclick=()=>goShot(shotStart-1);
stepNext.onclick=()=>goShot(shotStart+1);
album.onkeydown=e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
 e.preventDefault();
 const was=Array.from(roll.children).indexOf(e.target);
 const n=roll.children.length;
 const inc=e.key==='ArrowLeft'?-1:1;
 if(was>=0){
  const i=e.key==='Home'?0:e.key==='End'?n-1:(was+n+inc)%n;
  revealShot(i);roll.children[i].focus({preventScroll:true});
 }else goShot(e.key==='Home'?0:e.key==='End'?n-visibleSlots():shotStart+inc)
};
albumJump.onclick=()=>{
 const top=dlg.scrollTop+album.getBoundingClientRect().top-$('.detail-bar').offsetHeight;
 album.focus({preventScroll:true});dlg.scrollTo({top,behavior:motion.matches?'instant':'smooth'})
};
function buildAlbum(a,d){
 const n=d.shots.length,stamp=a.cat===3;
 backToTitle.querySelector('span').textContent=a.name;
 backToTitle.setAttribute('aria-label',a.name+'の紹介に戻る');
 backToTitle.querySelector('img')?.remove();
 backToTitle.prepend(originalImage(a.icon,'bar-icon'));
 backToTitle.hidden=true;stampStatus.hidden=false;
 const name=stamp?'スタンプ見本':a.cat===2?'プレイ画面':'アプリの画面';
 albumJump.hidden=album.hidden=!n;
 roll.replaceChildren();sideList.replaceChildren();lastSize='';shotStart=0;
 if(!n)return;
 $('#album-title span').textContent=name;
 $('#jump-album span').textContent=name+'を見る';
 album.dataset.layout=stamp?'stamps':d.sizes.some(([w,h])=>w>=h)?'wide':'tall';
 album.dataset.total=n;
 album.dataset.project=a.slug;
 sideList.hidden=n<2||album.dataset.layout!=='wide';
 const old=album.querySelector('.shot-notice');if(old)old.remove();
 if(d.notice){const notice=document.createElement('p');notice.className='shot-notice';notice.textContent=d.notice;album.append(notice)}
 for(const [i,[src,caption]] of d.shots.entries()){
  const [w,h]=d.sizes[i],btn=document.createElement('button');
  btn.type='button';btn.setAttribute('aria-label',caption+'を拡大');btn.setAttribute('aria-haspopup','dialog');
  btn.className=h>w?'portrait':'landscape';
  btn.innerHTML='<span class="shot"></span><span class="still-caption"><em></em><b></b><svg aria-hidden="true" class="icon " viewBox="0 0 24 24"><path d="M9.5 3a6.5 6.5 0 1 0 .01 13.01A6.5 6.5 0 1 0 9.5 3ZM15 15l6 6M6 9.5h7M9.5 6v7"/></svg></span>';
  const img=originalImage(src,'still');
  img.width=w;img.height=h;img.draggable=false;
  const frame=btn.firstChild;
  frame.style.setProperty('--ratio',w/h);
  frame.append(img);
  btn.querySelector('em').textContent=two(i+1);
  btn.querySelector('b').textContent=caption;
  btn.onclick=()=>showImage(i);
  roll.append(btn);
  if(!sideList.hidden){
   const thumb=document.createElement('button');
   thumb.type='button';thumb.setAttribute('aria-controls','album-shots');
   thumb.innerHTML='<span><em></em><b></b></span>';
   thumb.prepend(originalImage(src,'small-still'));
   thumb.querySelector('em').textContent=two(i+1);
   thumb.querySelector('b').textContent=caption;
   thumb.onclick=()=>goShot(i);
   sideList.append(thumb)
  }
 }
 const start=matchMedia('(max-width:599px)').matches?d.phoneFirst||0:0;
 goShot(start,false);pinoPhoto()
}
function setZoom(state,x=.5,y=.5){
 zoomed=state;
 zoomSwitch.setAttribute('aria-pressed',String(state));
 zoomSwitch.querySelector('span').textContent=state?'全体を表示':'2倍に拡大';
 zoomSwitch.querySelector('path').setAttribute('d','M9.5 3a6.5 6.5 0 1 0 .01 13.01A6.5 6.5 0 1 0 9.5 3ZM15 15l6 6M6 9.5h7'+(state?'':'M9.5 6v7'));
 const [w,h]=data[works[current].slug].sizes[viewing];
 const scale=Math.min(pan.clientWidth/w,pan.clientHeight/h)*(state?2:1);
 viewImg.style.width=Math.floor(w*scale)+'px';viewImg.style.height=Math.floor(h*scale)+'px';
 pan.classList.toggle('magnified',state);
 pan.scrollLeft=pan.scrollWidth*x-pan.clientWidth/2;
 pan.scrollTop=pan.scrollHeight*y-pan.clientHeight/2
}
function showImage(n){
 const photos=activePhotos();
 viewing=(n+photos.length)%photos.length;
 const [src,caption]=photos[viewing];
 if(!lb.open){
  focusedShot=current;
  $('#film-player').pause();
  $('#view-title').textContent=works[current].name;
  lb.dataset.stamps=String(works[current].cat===3);
  lb.showModal();
  $('#lightbox .exit').focus({preventScroll:true})
 }
 viewImg.src=src;viewImg.alt=caption;
 $('.zoomnav b').textContent=two(viewing+1)+' / '+two(photos.length);
 $('.zoomnav span').textContent=caption;
 for(const control of $('.zoomnav').querySelectorAll(':scope > button'))control.hidden=photos.length<2;
 const ch=data[works[current].slug].chapters?.[viewing];
 viewGuide.hidden=ch==null;
 if(ch!=null){
  const part=filmInfo.chapters[ch];
  viewGuide.querySelector('strong').textContent=clockLabel(part.time);
  viewGuide.setAttribute('aria-label','全機能ガイドの「'+part.title+'」を動画で見る');
  viewGuide.onclick=()=>{focusedShot=-1;lb.close();openFilm(part.time)}
 }
 setZoom(false)
}
new ResizeObserver(()=>{if(lb.open&&pan.clientHeight)setZoom(zoomed)}).observe(pan);
zoomSwitch.onclick=()=>setZoom(!zoomed);
$('#lightbox .exit').onclick=()=>lb.close();
$('.zoomnav > button:first-child').onclick=()=>showImage(viewing-1);
$('.zoomnav > button:last-child').onclick=()=>showImage(viewing+1);
lb.addEventListener('close',()=>{
 if(dlg.open&&focusedShot===current&&roll.children[viewing]){
  revealShot(viewing);
  roll.children[viewing].focus({preventScroll:true})
 }
});
lb.onkeydown=e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();showImage(viewing+(e.key==='ArrowLeft'?-1:1))}
 if(['+','=','-','0'].includes(e.key)){e.preventDefault();setZoom(e.key==='+'||e.key==='=')}
};
let pointer=null;
pan.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return;
 pointer={x:e.clientX,y:e.clientY,id:e.pointerId,left:pan.scrollLeft,top:pan.scrollTop,onImage:e.target===viewImg};
 pan.setPointerCapture(e.pointerId)
});
pan.addEventListener('pointermove',e=>{
 if(pointer?.id!==e.pointerId||!zoomed||e.pointerType!=='mouse')return;
 pan.scrollLeft=pointer.left+pointer.x-e.clientX;
 pan.scrollTop=pointer.top+pointer.y-e.clientY
});
pan.addEventListener('pointercancel',()=>{pointer=null});
pan.addEventListener('pointerup',e=>{
 if(pointer?.id!==e.pointerId)return;
 const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y,hit=pointer.onImage;pointer=null;
 if(!zoomed&&Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.3){showImage(viewing+(dx<0?1:-1));return}
 if(Math.hypot(dx,dy)>8)return;
 if(!hit){if(!zoomed)lb.close();return}
 const rc=viewImg.getBoundingClientRect();
 setZoom(!zoomed,(e.clientX-rc.left)/rc.width,(e.clientY-rc.top)/rc.height)
});


const filmPlayer=$('#film-player'), filmSection=$('#film');
const filmIndex=$('#film-index'), filmShortcut=$('#film-start'), filmList=$('#chapter-list');
const inkIndex=works.findIndex(w=>w.slug==='inkpress');
const clockLabel=t=>Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0');
let subTrack, activeChapter=-1;
function updateCC(){
 const on=subTrack?.mode==='showing';
 $('#captions').textContent=on?'字幕 ON':'字幕 OFF';
 $('#captions').setAttribute('aria-pressed',String(on))
}
function initFilm(){
 if(filmPlayer.hasAttribute('src'))return;
 filmPlayer.poster=works[inkIndex].hero;
 filmPlayer.src=filmInfo.src;
 if(window.VTTCue && filmPlayer.addTextTrack){
  subTrack=filmPlayer.addTextTrack('captions','日本語','ja');
  subTrack.mode='hidden';
  for(const line of filmInfo.cues)subTrack.addCue(new VTTCue(line.start,line.end,line.text));
  filmPlayer.textTracks.addEventListener('change',updateCC);
  $('#captions').onclick=()=>{subTrack.mode=subTrack.mode==='showing'?'hidden':'showing';updateCC()};
  updateCC()
 }else $('#captions').hidden=true
}
function openFilm(at){
 initFilm();
 $('#film-error').hidden=true;
 if(typeof at==='number')filmPlayer.currentTime=at;
 else if(filmPlayer.ended)filmPlayer.currentTime=0;
 const head=filmSection.querySelector('.film-titlebar');
 const top=dlg.scrollTop+head.getBoundingClientRect().top-$('.detail-bar').offsetHeight-15;
 dlg.scrollTo({top:Math.max(0,top),behavior:'instant'});
 filmPlayer.focus({preventScroll:true});
 const play=filmPlayer.play();
 if(play)play.catch(err=>{if(err.name!=='AbortError')$('#film-error').hidden=false})
}
function followFilm(force=false){
 let n=0;
 filmInfo.chapters.forEach((ch,i)=>{if(ch.time<=filmPlayer.currentTime+.01)n=i});
 if(n===activeChapter&&!force)return;
 activeChapter=n;
 const selected=filmList.children[n];
 for(let i=0;i<filmList.children.length;i++)filmList.children[i].setAttribute('aria-current',String(i===n));
 $('#film-current').textContent=two(n+1)+'　'+filmInfo.chapters[n].title;
 if(filmIndex.open&&!filmList.contains(document.activeElement)){
  const y=selected.offsetTop;
  if(y<filmList.scrollTop||y+selected.offsetHeight>filmList.scrollTop+filmList.clientHeight)filmList.scrollTop=Math.max(0,y-filmList.clientHeight/3);
 }
}
for(const ch of filmInfo.chapters){
 const btn=document.createElement('button'), time=document.createElement('b'), name=document.createElement('span');
 time.textContent=clockLabel(ch.time);name.textContent=ch.title;
 btn.append(time,name);btn.onclick=()=>openFilm(ch.time);filmList.append(btn)
}
function videoFor(work){
 filmPlayer.pause();
 const visible=work.slug==='inkpress';
 filmShortcut.hidden=filmSection.hidden=!visible;
 if(visible){
  initFilm();followFilm(true)
 }
}
filmIndex.addEventListener('toggle',()=>{if(filmIndex.open)followFilm(true)});
filmPlayer.addEventListener('timeupdate',()=>followFilm());
filmPlayer.addEventListener('seeked',()=>followFilm(true));
filmPlayer.addEventListener('play',()=>music?.stop());
filmPlayer.addEventListener('pause',portSound);
filmPlayer.addEventListener('error',()=>{$('#film-error').hidden=false});
dlg.addEventListener('close',()=>filmPlayer.pause());
filmShortcut.onclick=()=>openFilm();
const filmBadge=document.createElement('button');
filmBadge.className='film-badge flex';filmBadge.id='film-quick';filmBadge.setAttribute('aria-label','InkPressの全機能ガイドを再生、11分25秒');
filmBadge.innerHTML='<svg aria-hidden="true" viewBox="0 0 10 12"><path d="M1 0v12l9-6Z" fill="currentColor"/></svg>全機能ガイド <b>11:25</b>';
filmBadge.onclick=()=>{enterWork(inkIndex);openFilm()};
items[inkIndex].el.append(filmBadge);


function fillGuide(box,list){
 box.replaceChildren();
 list.forEach(([title,body],i)=>{
  const part=document.createElement('div');
  part.innerHTML='<span aria-hidden="true"></span><h4></h4><p></p>';
  part.firstChild.textContent=two(i+1);
  part.querySelector('h4').textContent=title;
  part.querySelector('p').textContent=body;
  box.append(part)
 });
}
function renderWork(n){
 stopLine();
 current=n;
 const a=works[n],d=data[a.slug];
 document.title=a.name+' ｜ Y.M Apps';
 dlg.dataset.cat=a.cat;
 videoFor(a);
 award(a.cat-1);
 $('#format').textContent=d.platform;
 $('#detail-name').textContent=a.name;
 $('#lead').textContent=d.lead;
 $('#kind').textContent=d.kind;
 $('#kind').prepend(originalImage(a.icon,'original-icon'));
 $('.jacket').replaceChildren(originalCover(a,true));
 const dest=$('#destinations');dest.replaceChildren();
 d.links.forEach(([label,href],i)=>{
  if(href==='#news'){
   const jump=document.createElement('button');
   jump.type='button';jump.className='flex sub-link';
   jump.textContent=label;jump.insertAdjacentHTML('beforeend','<svg aria-hidden="true" class="icon " viewBox="0 0 24 24"><path d="M12 4v16m-7-7 7 7 7-7"/></svg>');
   jump.onclick=()=>{$('#news').scrollIntoView({behavior:'instant'});$('#news').focus({preventScroll:true})};
   dest.append(jump);
   return;
  }
  const link=document.createElement('a');
  link.className=i===0?'cta primary':'flex sub-link';
  link.href=href;link.target='_blank';link.rel='noopener';
  link.textContent=label;link.insertAdjacentHTML('beforeend','<svg aria-hidden="true" class="icon " viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13"/></svg>');
  dest.append(link);
 });
 if(d.status){const paused=document.createElement('strong');paused.textContent=d.status;dest.append(paused)}
 $('.guide .guide-head span').textContent=['','できること','遊び方','こんなときに'][a.cat];
 fillGuide($('#guide-content'),d.features);
 $('#news').hidden=!d.news;
 $('#news-title span').textContent=d.news?.title??'';
 $('#news-date').textContent=d.news?.date??'';
 fillGuide($('#news-content'),d.news?.items??[]);
 const next=works[(current+1)%works.length];
 $('#turn-page span').textContent=next.name;
 $('#next-jacket').replaceChildren(originalCover(next));
 $('#work-no').textContent=two(n+1)+' / '+two(works.length);
 $('#cartridge-id').textContent='Y.M  —  '+two(n+1);
 $('#detail-name').classList.toggle('long-title',Array.from(a.name).filter(c=>c.charCodeAt(0)>255).length>8);
 if(!dlg.open)dlg.showModal();
 buildAlbum(a,d);
 dlg.scrollTop=0;
 $('#detail-name').focus({preventScroll:true});
}
// A work with a page of its own (works.json, page) opens that page. Its stamp is given before leaving.
function leaveFor(a,replace){
 award(a.cat-1);
 if(replace)location.replace(a.page);else location.href=a.page
}
function turnWork(i){
 const n=(works.length+i)%works.length;
 if(works[n].page){leaveFor(works[n]);return}
 history.replaceState(history.state,'',hashFor(works[n]));renderWork(n);playFX('cursor');
}
function enterWork(n){
 if(works[n].page){playFX('confirm');leaveFor(works[n]);return}
 history.pushState({fromHome:true},'',hashFor(works[n]));
 renderWork(n);playFX('confirm')
}
function readRoute(){
 const aisle=categoryByHash(location.hash);
 if(aisle>=0){choose(aisle);if(aisle>0)$('#works').scrollIntoView({behavior:'instant'})}
 if(location.hash==='#writings')award(bookshopIndex);
 if(location.hash==='#ura')award(archiveIndex);
 const n=works.findIndex(a=>hashFor(a)===location.hash);
 if(lb.open)lb.close();
 if(n>=0&&works[n].page){leaveFor(works[n],true);return}
 if(n>=0){if(!dlg.open||current!==n)renderWork(n);return}
 if(dlg.open)dlg.close();
 document.title=homeTitle;
}
function leaveWork(){
 if(history.state?.fromHome){history.back();return}
 history.replaceState(null,'','#works');readRoute();$('#works').scrollIntoView()
}

items.forEach(({el,a},n)=>{
 const link=el.querySelector('a');
 link.href=url(a);link.removeAttribute('target');link.removeAttribute('rel');
 link.querySelector('.icon').outerHTML='<svg aria-hidden="true" class="icon " viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
 link.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();enterWork(n)};
});
dlg.addEventListener('cancel',e=>{e.preventDefault();leaveWork()});
dlg.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||lb.open||pass.open||e.target.closest('#film,.album'))return;
 if(e.key==='b'||e.key==='B'){e.preventDefault();leaveWork()}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turnWork(current+(e.key==='ArrowLeft'?-1:1))}
});
$('#return').onclick=leaveWork;
$('#to-works').onclick=()=>{
 history.replaceState(null,'','#works');readRoute();
 $('#works').scrollIntoView();
};
$('#prev-work').onclick=()=>turnWork(current-1);
$('#next-work').onclick=$('#turn-page').onclick=()=>turnWork(current+1);
window.addEventListener('hashchange',readRoute);
window.addEventListener('popstate',readRoute);
readRoute();

$('#a').onclick=$('#chosen').onclick=$('#startkey').onclick=decide;
$('#start').onclick=()=>showTown(0);
$('#b').onclick=back;
$('#select').onclick=()=>!pier.hidden?openCollection():pick((index+1+Math.floor(Math.random()*(works.length-1)))%works.length);
$('#gameshop').onclick=()=>goInside(1);
$('#prev').onclick=$('#left').onclick=()=>step(-1);
$('#next').onclick=$('#right').onclick=()=>step(1);
$('#up').onclick=()=>genre(-1);$('#down').onclick=()=>genre(1);
cat.onclick=()=>{jump();playFX('cat')};


document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||dlg.open||pass.open||fishbook.open||menu.classList.contains('open')||e.target.closest?.('#writings,#harbor-end'))return;
 if($('.case').getBoundingClientRect().bottom<50)return;
 if(e.key==='Enter'&&document.activeElement.matches('a,button')&&(!document.activeElement.closest('.case')||document.activeElement.matches('.shop,#select,.cat,#letter,#map-fish,#pier button,.store-front,[data-walk],#go-right,#go-left,#pick-back,#prev,#next,#b,#left,#right,#up,#down')))return;
 if(!pier.hidden&&e.key===' '&&!e.target.closest('button,a')){e.preventDefault();if(!e.repeat)castLine();return}
 if(!pier.hidden&&e.repeat)return;
 const keys={ArrowLeft:'left',ArrowRight:'right',ArrowDown:'down',ArrowUp:'up',Enter:'a',a:'a',b:'b',Escape:'b'};
 const key=keys[e.key];if(!key)return;
 e.preventDefault();const btn=$('#'+key);
 btn.classList.add('hit');setTimeout(()=>btn.classList.remove('hit'),115);btn.click();
});
let tx,ty;
$('.glass').addEventListener('touchstart',e=>{tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
$('.glass').addEventListener('touchend',e=>{
 let dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;
 if(!pier.hidden)return;
 if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.5)step(dx>0?-1:1);
},{passive:true});
