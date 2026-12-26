// The eye of whoever lies in the bed. Between the room and the visitor there are two lids that never
// meet evenly, lashes too close to be sharp, a lens that needs a moment, and, when they are shut, blood,
// noise, and what is remembered of the room. Taken over from the game; the room itself is a picture of it.
import plates from "./plates.json";

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const ramp = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const base = "/assets/netafuri/";
// There is writing on the telephone: its picture exists once in each language.
const file = (key) => base + key + (key.endsWith("-phone") && document.documentElement.lang !== "ja" ? "-" + document.documentElement.lang : "") + ".webp";
// Which picture a scene is made of, and whose shadow falls into it.
const scenes = {
  foot: { room: "wide", shape: "tilt" },
  lean: { room: "wide", shape: "lean", next: "over" },
  hang: { room: "wide", shape: "lean", next: "over", frame: 1, turn: 1 },
};
// What shows the time in a picture: the red clock beside the bed, or the telephone under the quilt. Colour, and how much it glows.
const red = [0.34, 0.0442, 0.0102, 0.103], white = [0.62, 0.70, 0.78, 0];

const vertex = `#version 300 es
in vec2 at;out vec2 vuv;void main(){vuv=at*.5+.5;gl_Position=vec4(at,0.,1.);}`;

const fragment = `#version 300 es
precision highp float;precision highp sampler2D;
in vec2 vuv;out vec4 paint;
uniform sampler2D room,next,shape,lines,digits;
uniform vec2 size,view,shiver;
uniform vec4 cover,region,cellA,cellB,hair,led;
uniform mat3 dial;
uniform float aspect,between,dark,turn,lit,open,wide,shut,focus,fear,time,grain,calm,pulse,fresh,pen,above,burnt,gain;
uniform vec3 left,right;
uniform vec4 ringAt[5],ringTo[5],ringHow[5];
float speck(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float hush(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(speck(i),speck(i+vec2(1.,0.)),f.x),mix(speck(i+vec2(0.,1.)),speck(i+1.),f.x),f.y);}
float cloud(vec2 p){return .55*hush(p)+.30*hush(p*2.3+7.)+.15*hush(p*5.1+3.);}
// One point of the room, with the time on the clock and with whoever stands in it.
vec3 look(vec2 q,float lod){
  vec2 p=clamp(cover.xy+q*cover.zw,.0005,.9995);
  float who=0.;
  if(dark>0.){vec2 s=(p-region.xy)/region.zw;
    if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.){s=clamp(s,.004,.996);float l=min(lod,3.);
      who=smoothstep(.05,.80,mix(textureLod(shape,cellA.xy+s*cellA.zw,l).r,textureLod(shape,cellB.xy+s*cellB.zw,l).r,between))*dark;}}
  // First the figure, then the next picture: the other way round the room would shine through it for a moment.
  vec3 c=textureLod(room,p,lod).rgb*(1.-who);
  if(turn>0.)c=mix(c,textureLod(next,p,lod).rgb,turn);
  if(lit>0.){vec3 d=dial*vec3(p,1.);vec2 o=d.xy/d.z;
    if(o.x>0.&&o.x<1.&&o.y>0.&&o.y<1.)c+=led.rgb*(textureLod(digits,o,lod*.7).r+textureLod(digits,o,4.).r*led.a)*lit*(1.-who);}
  return c;
}
vec3 disk(vec2 q,float r,float a0){
  vec3 s=vec3(0.);float lod=max(0.,log2(max(1.,r*size.y*.5))-1.4);
  for(int i=0;i<TAPS;i++){float a=a0+float(i)*2.39996,k=sqrt((float(i)+.5)/float(TAPS))*r;s+=look(q+k*vec2(cos(a)*size.y/size.x,sin(a)),lod);}
  return s/float(TAPS);
}
// A sound: strokes of chalk that run outwards from the spot, one after the other, as on black water.
float ripple(vec2 v,vec4 at,vec4 to,vec4 how,float px){
  vec2 q;q.y=v.y/(to.x*to.z);q.x=v.x/to.x+to.y*q.y;float r=length(q);if(r>1.35)return 0.;
  vec2 n=q/max(r,1e-4);float steep=length(vec2(n.x,(to.y*n.x+n.y)/to.z))/to.x*px,t=at.z/how.x,sum=0.;
  vec2 at_=v/px/max(1.,min(size.x,size.y)/720.);float paper=mix(.50,1.,smoothstep(.10,.46,hush(at_*1.13+how.z*9.)))*mix(.62,1.,speck(floor(at_*1.37+how.z*31.)))*mix(.74,1.,hush(at_*.23+how.z*5.));
  float full=max(.95,.00172*min(size.x,size.y))*mix(1.,1.75,how.y)*(.84+.30*at.w),turn_=how.z*2.4,around=atan(n.y,n.x);
  for(int j=0;j<4;j++){
    float f=float(j),k=j<2?0.:f-1.,a=t-k*.050;if(a<=0.||a>=1.)continue;
    float o=how.z*5.1+k*2.3,bent=r*(1.+.034*sin(around+o)+.026*sin(2.*around+o*1.7)+.014*sin(3.*around+o*2.9)+.007*sin(5.*around+o*4.1));
    float go=mix(1.-pow(1.-a,2.5),.62,calm),R=.07+(.93-.285*k)*go;if(j==1)R*=1.045+.10*(hush(n*2.6+how.z*4.)-.42);
    float s=(bent-R)/steep,ang=around+turn_+k*1.9+f*.7;
    float cut_=.5+.5*sin(ang*(j==1?2.:3.)+1.7*sin(ang+how.z))+.42*(hush(n*2.7+how.z*2.3+f*4.7)-.5),run=smoothstep(.16,.62,cut_),w=full*(.30+.95*run)*(j==0?1.:j==1?.55:.92-.14*(k-1.));
    float line=1.-smoothstep(w*.40,w+.65,abs(s)),haze=.016*exp(-s*s/(w*w*30.+8.));
    float env=smoothstep(0.,.035,a)*(1.-smoothstep(.34,1.,a));env*=env;
    sum+=(line*smoothstep(.02,.34,run)*paper+haze*run)*env*(j==0?1.:j==1?.30:.62-.24*(k-1.));
  }
  sum+=(exp(-r*r*160.)*.80*paper+.010*exp(-r*r*3.))*smoothstep(0.,.02,t)*(1.-smoothstep(.03,.34,t))*mix(1.,.30,how.y);
  return sum*at.w;
}
void main(){
  vec2 t=(vuv*2.-1.)*view,q=vuv;
  float grit=speck(gl_FragCoord.xy+fract(time*7.13)*731.),grit2=speck(gl_FragCoord.yx+fract(time*5.77)*517.);
  // The lids. The upper one does nearly all of the moving and hangs lower at the sides.
  float x=t.x,tall=mix(min(view.y,.74),view.y,wide*wide),lift=mix(open,1.9,wide);
  float up=mix(-.030,tall*.74,lift)-(.085+.05*open)*x*x+shiver.x*(1.+.8*x)+.006*sin(x*7.+time*.7)*open;
  float low=mix(-.032,-tall*.66,lift)+(.060+.03*open)*x*x+shiver.y-.010*x;
  float su=mix(.050,.150,min(1.,open*1.4)),sl=su*.62;
  float a=clamp((up-t.y)/su+.5,0.,1.),b=clamp((t.y-low)/sl+.5,0.,1.);a=a*a*(3.-2.*a);b=b*b*(3.-2.*b);
  float slit=a*b*smoothstep(.004,.060,lift);
  // Lashes: a comb out of focus, hanging in front of the upper edge.
  float fan=atan(t.x,1.05+t.y)*17.,comb=0.;
  for(int i=0;i<3;i++){
    float cell=floor(fan)+float(i)-1.,r=speck(vec2(cell,3.7)),long_=mix(.10,.27,speck(vec2(cell,9.1)))*mix(.7,1.,open);
    float d=(fan-cell-.5-.6*(r-.5))+(up-t.y)*2.2*(r-.5),drop=(up-t.y)/long_;
    comb+=exp(-d*d*7.)*smoothstep(1.25,.05,drop)*step(-.4,drop)*(.6+.4*r);
  }
  float shade=slit*(1.-.46*clamp(comb,0.,1.)*(1.-wide))*(1.-.30*exp(-pow((t.y-low)/.07,2.))*(1.-wide));
  vec3 c=vec3(0.);
  if(slit>.002){
    // Both eyes agree on a point only after a moment.
    float two=.017*(1.-focus)*(1.-focus),edge=length(t*vec2(.80,1.05))/max(1.,view.y/.66);
    float near=1.-smoothstep(0.,.22,min(up-t.y,t.y-low));
    float r=.0006+.028*(1.-focus)+.0060*smoothstep(.42,1.2,edge)+.0070*near*(1.-wide);
    if(r<.0040)c=look(q,0.);
    if(r>.0010){
      vec3 far=disk(q+vec2(two,0.),r,grit*6.2832);
      if(two>.0008)far=.5*(far+disk(q-vec2(two,0.),r,grit2*6.2832));
      c=mix(c,far,smoothstep(.0010,.0040,r));
    }
    vec3 smear=vec3(0.);
    // Every point takes its steps from another start. With the same steps for all, outlines would show up as terraces.
    for(int i=1;i<5;i++){float k=float(i)-grit,m=float(i)-grit2;smear+=(look(q+vec2(.004*sin(t.x*31.),k*.036),3.)*exp(-k*.55)+look(q-vec2(0.,m*.036),3.)*exp(-m*.55))*.75;}
    c=mix(c,smear*.42,clamp(.10*(1.-open)+.03,0.,.5)*(1.-wide));
    c+=look(q,5.5)*.040;
    c*=1.-min(.96,fear*(.62+.30*pulse))*smoothstep(.34,1.08,edge+.20*fear*pulse);
    c*=gain;
    float l=dot(c,vec3(.2126,.7152,.0722)),rod=1./(1.+l*22.),snow=(grit+grit2-1.)*(.012+.10*sqrt(max(l,0.)))*grain;
    c=max(vec3(0.),c*(1.+snow*1.1)+snow*.0055*rod);
    c*=shade;
  }
  // Closed. Light comes through as blood, from the side it is on.
  float lid=1.-slit;
  if(lid>.002){
    vec2 drift=vec2(cos(time*.11),sin(time*.09))*.35;
    float side=smoothstep(-.85,.85,x*1.15+.10*sin(time*.23)),mott=cloud(t*1.7+drift)+.35*cloud(t*4.1-drift*1.7);
    vec3 blood=mix(left,right,side)*(.62+.62*mott)*(1.-.22*dot(t,t))*(1.+.10*pulse)*mix(.62,.40,smoothstep(.02,.35,lift));
    float throb=fear*pulse*smoothstep(.10,1.15,length(t*vec2(.85,1.1))/max(1.,view.y/.66)+.18*mott);
    blood=max(blood,vec3(0.))*(1.+fear*.30);blood+=vec3(.0400,.0036,.0030)*throb*(.55+.75*mott);
    blood+=vec3(.0030,.0026,.0034)*(.6+.8*mott);
    blood+=vec3(.75,.85,1.)*max(0.,cloud(t*2.2+vec2(time*.05,-time*.037))-.56)*.020*(1.-calm*.6);
    // Somebody over her takes away what comes from everywhere.
    blood*=mix(.26,1.,above);blood*=1.+(grit-.5)*.62*grain;blood+=(grit2-.5)*.0014*grain;
    float full=smoothstep(.72,1.,lid)*shut;
    if(full>.01){
      vec2 h=t+vec2(cloud(vec2(time*.31,1.))-.5,cloud(vec2(time*.27,5.))-.5)*.020,e=h/view*.5+.5,m=cover.xy+e*cover.zw,g=m*vec2(aspect,1.);
      float px=2.*view.y/size.y;
      // Nobody remembers a straight line. It trembles, it has thick and thin places, and it was never drawn only once.
      vec2 w1=(vec2(cloud(g*4.+vec2(time*.10,3.)),cloud(g*4.+vec2(5.,-time*.08)))-.5)*.0085,w2=vec2(hush(g*24.),hush(g*24.+9.))-.5;
      vec2 sh=m+w1+w2*.0016;
      float ink=1.25*smoothstep(mix(.20,.50,hush(g*8.+3.)),.90,textureLod(lines,sh,0.).r);
      float glow=0.;for(int i=0;i<4;i++)glow+=smoothstep(.34,.92,textureLod(lines,sh+vec2(float(i%2)*2.-1.,float(i/2)*2.-1.)*.00125,0.).r);
      ink+=.15*glow;
      ink+=.24*textureLod(lines,m+w1*.6+w2.yx*.0045+vec2(.0070,-.0045),0.).r*smoothstep(.40,.78,hush(g*3.4+17.));
      float torn=smoothstep(.30,.62,hush(g*vec2(17.,13.))+.22*hush(g*41.))*mix(.12,1.,smoothstep(.30,.58,cloud(g*2.6+4.)));
      float wander=smoothstep(.44,.74,cloud(g*1.3+vec2(time*.043,-time*.031)));
      float line=(fresh*.66*mix(.55,1.,pen)+(.26+.42*wander)*pen)*torn,rip=0.;
      for(int i=0;i<5;i++){
        if(ringAt[i].w<=0.)continue;
        float age=ringAt[i].z,d=length(t-ringAt[i].xy),R=ringTo[i].x*.8;
        float env=smoothstep(0.,.05,age)*exp(-age*1.35);
        line+=ringAt[i].w*env*1.05*exp(-d*d/(R*R*.60))*mix(torn,1.,.45);
        rip+=ripple(h-ringAt[i].xy,ringAt[i],ringTo[i],ringHow[i],px);
      }
      // Hair that hangs in from above: a few long strokes. They sway, and their tips come down to the lids.
      if(hair.z>.001){
        float sum=0.,wide_=min(view.x,.92),k=clamp((view.y-h.y)/(2.*view.y),0.,1.);
        for(int i=0;i<9;i++){
          float n=float(i),r=speck(vec2(n,2.3)),r2=speck(vec2(n,7.9)),r3=speck(vec2(n,13.1)),end=hair.x*(.46+.66*r);if(k>end+.01)continue;
          float sway=(.060*sin(time*(.6+.5*r)+n*1.7)+.022*sin(time*1.9+n*2.9))*k*k*(1.-.6*calm),x_=(((n+.5+1.1*(r2-.5))/9.-.5)*1.5+sway+.030*sin(k*(5.+4.*r3)+n*3.))*wide_+hair.y,along=k/max(end,.01),fan_=(.030+.050*r3)*wide_*(1.-along*along*.93);
          if(abs(h.x-x_)>fan_*1.5+.03)continue;
          for(int j=0;j<5;j++){
            float m_=float(j),qq=speck(vec2(n*5.+m_,4.7)),own=end*(1.-.30*qq*qq);if(k>own)continue;
            float d=abs(h.x-x_-fan_*((m_-2.)*.5+.55*(qq-.5))-.010*wide_*sin(k*(9.+7.*qq)+m_*2.1+n))/px/2.,w=(.30+.50*qq)*max(1.,min(size.x,size.y)/900.);
            sum+=(1.-smoothstep(w*.4,w+.80,d))*smoothstep(0.,.07,own-k)*mix(.16,1.,smoothstep(.20,.62,hush(vec2(n*3.1+m_*7.3,h.y*9.))))*(.40+.60*qq);
          }
        }
        blood+=vec3(.80,.88,.98)*min(sum,1.2)*hair.z*1.10*full;
      }
      blood+=(vec3(.80,.88,.98)*ink*line*.62+vec3(.90,.95,1.)*min(rip,1.5)*.92)*full;
      // What was seen last, turned round and sinking.
      if(burnt>.002)blood+=vec3(.40,.47,.36)*dot(look(vuv+vec2(.012*sin(time*.5),.02*(1.-burnt)),3.),vec3(.3,.6,.1))*burnt*burnt*.60*full;
    }
    c+=blood*lid;
  }
  c=max(c,0.);c=mix(c*12.92,1.055*pow(max(c,vec3(1e-6)),vec3(1./2.4))-.055,step(.0031308,c));
  paint=vec4(c+(grit-.5)/255.,1.);
}`;

// The light that comes through the lids from either side, how bright a picture is, and how long it stays when they shut.
const night = { left: [0.0060, 0.0017, 0.0013], right: [0.0024, 0.0008, 0.0006], gain: 0.94 };
const hall = { left: [0.0056, 0.0017, 0.0013], right: [0.0078, 0.0028, 0.0013], gain: 0.94 };
const day = { left: [0.030, 0.0125, 0.0066], right: [0.0215, 0.0088, 0.0048], gain: 1.32 };
const light = { shut: night, shadow: night, phone: { ...night, stays: 0.42 }, morning: day };

// From four corners in the picture to the display of the clock, as if one stood in front of it.
function flatten(p) {
  const [a, b, c, d] = p;
  const sx = a[0] - b[0] + c[0] - d[0], sy = a[1] - b[1] + c[1] - d[1];
  const x1 = b[0] - c[0], x2 = d[0] - c[0], y1 = b[1] - c[1], y2 = d[1] - c[1], q = x1 * y2 - x2 * y1;
  const g = (sx * y2 - x2 * sy) / q, h = (x1 * sy - sx * y1) / q;
  const m = [b[0] - a[0] + g * b[0], d[0] - a[0] + h * d[0], a[0], b[1] - a[1] + g * b[1], d[1] - a[1] + h * d[1], a[1], g, h, 1];
  const [A, B, C, D, E, F, G, H, I] = m;
  const r = [E * I - F * H, C * H - B * I, B * F - C * E, F * G - D * I, A * I - C * G, C * D - A * F, D * H - E * G, B * G - A * H, A * E - B * D];
  return [r[0], r[3], r[6], r[1], r[4], r[7], r[2], r[5], r[8]]; // column by column
}
// The digits of the clock beside the bed: seven strokes each.
function strokes(ink, said) {
  const on = { 0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcdfg" };
  const w = 34, h = 74, s = 8;
  const bar = { a: [4, 0, w - 8, s], g: [4, h / 2 - s / 2, w - 8, s], d: [4, h - s, w - 8, s], f: [0, 5, s, h / 2 - 8], b: [w - s, 5, s, h / 2 - 8], e: [0, h / 2 + 3, s, h / 2 - 8], c: [w - s, h / 2 + 3, s, h / 2 - 8] };
  ink.fillStyle = "#000";
  ink.fillRect(0, 0, 256, 128);
  let x = 128 - ([...said].reduce((k, ch) => k + (ch === ":" ? 20 : w + 12), 0) - 12) / 2;
  for (const ch of said) {
    if (ch === ":") {
      ink.fillStyle = "#e0e0e0";
      ink.fillRect(x + 3, 47, s, s);
      ink.fillRect(x + 3, 73, s, s);
      x += 20;
      continue;
    }
    for (const k in bar) {
      ink.fillStyle = on[ch]?.includes(k) ? "#fff" : "#0b0b0b";
      ink.fillRect(x + bar[k][0], 27 + bar[k][1], bar[k][2], bar[k][3]);
    }
    x += w + 12;
  }
}

export class Eye {
  constructor(canvas) {
    this.canvas = canvas;
    this.o = { open: 0, wide: 0, fear: 0, pulse: 0, pen: 0.2, above: 1, calm: 0, hair: [0, 0, 0], shake: 0, zoom: 1, frame: 0, turn: 0 };
    this.rings = [];
    this.time = Math.random() * 60;
    this.focus = this.fresh = this.burnt = this.openFor = 0;
    this.scene = null;
    this.quality = 1;
    this.pictures = {};
    this.begin();
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      this.lost = true;
    });
    canvas.addEventListener("webglcontextrestored", () => {
      this.lost = false;
      this.begin();
      for (const p of Object.values(this.pictures)) if (p.image) p.sheet = this.sheet(p.image, p.kind);
    });
    this.resize();
  }
  begin() {
    const gl = (this.gl = this.canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" }));
    if (!gl) throw Error("no WebGL 2");
    this.small = Math.min(screen.width, screen.height) < 600;
    const make = (kind, text) => {
      const s = gl.createShader(kind);
      gl.shaderSource(s, text);
      gl.compileShader(s);
      return s;
    };
    const p = (this.program = gl.createProgram());
    const vs = make(gl.VERTEX_SHADER, vertex);
    const fs = make(gl.FRAGMENT_SHADER, fragment.replaceAll("TAPS", this.small ? "8" : "14"));
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(p) || "shader");
    gl.useProgram(p);
    this.u = {};
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) {
      const name = gl.getActiveUniform(p, i).name;
      this.u[name.replace("[0]", "")] = gl.getUniformLocation(p, name);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(p, "at");
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    ["room", "next", "shape", "lines", "digits"].forEach((n, i) => gl.uniform1i(this.u[n], i));
    this.face = document.createElement("canvas");
    this.face.width = 256;
    this.face.height = 128;
    this.said = {};
    this.clocks = { clock: gl.createTexture(), hour: gl.createTexture() };
    this.black = this.sheet(Object.assign(document.createElement("canvas"), { width: 2, height: 2 }), "grey");
  }
  sheet(image, kind) {
    const gl = this.gl, s = gl.createTexture();
    this.fill(s, image, kind);
    return s;
  }
  fill(s, image, kind) {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE7);
    gl.bindTexture(gl.TEXTURE_2D, s);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    if (kind === "grey") gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, image);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  // One picture, fetched once. Resolves when it can be drawn.
  fetch(name) {
    const key = this.way + "-" + name, kind = /tilt|lean|lines/.test(name) ? "grey" : "colour";
    return (this.pictures[key] ??= { kind, sheet: null, image: null, ready: null }).ready ??= new Promise((done) => {
      const image = new Image(), p = this.pictures[key];
      image.decoding = "async";
      image.onload = async () => {
        try { await image.decode(); } catch { /* it is there all the same */ }
        p.image = image;
        if (!this.lost) p.sheet = this.sheet(image, kind);
        done(true);
      };
      image.onerror = () => { p.ready = null; done(false); };
      image.src = file(key);
    });
  }
  parts(scene) {
    const s = scenes[scene];
    return s ? [s.room, s.shape, s.next].filter(Boolean) : [scene];
  }
  load(...names) {
    return Promise.all(names.flatMap((n) => this.parts(n)).map((n) => this.fetch(n)));
  }
  ready(scene) {
    return this.parts(scene).every((n) => this.pictures[this.way + "-" + n]?.sheet);
  }
  sheetOf(name) {
    return this.pictures[this.way + "-" + name]?.sheet || this.black;
  }
  show(scene) {
    this.scene = scene;
  }
  resize() {
    const w = innerWidth, h = this.canvas.clientHeight || innerHeight, most = this.small ? 1.1e6 : 3.7e6;
    const k = Math.min(devicePixelRatio || 1, this.small ? 2 : 1.5, Math.sqrt(most / (w * h))) * this.quality;
    this.canvas.width = Math.max(2, Math.round(w * k));
    this.canvas.height = Math.max(2, Math.round(h * k));
    this.aspect = w / h;
    const way = this.aspect < 0.8 ? "t" : "w", turned = this.way && way !== this.way;
    this.way = way;
    this.plate = plates[way];
    this.dials = { clock: flatten(this.plate.clock), hour: flatten(this.plate.hour) };
    // How far she can see to the sides, and up and down.
    const half = clamp(0.43 / this.aspect, 0.585, 0.90);
    this.view = [half * this.aspect, half];
    return turned;
  }
  // The part of the picture that is on the screen: all of it one way, and as much as fits the other.
  cover() {
    const p = this.plate.size[0] / this.plate.size[1], z = this.o.zoom, [fx, fy] = this.way === "w" ? [0.60, 0.50] : [0.56, 0.60];
    let w = 1, h = 1;
    if (this.aspect > p) h = p / this.aspect;
    else w = this.aspect / p;
    w /= z;
    h /= z;
    return [clamp(fx - w / 2, 0, 1 - w) + this.shakeX, clamp(fy - h / 2, 0, 1 - h) + this.shakeY, w, h];
  }
  // Where a point of the picture is on the screen (0 to 1, from the bottom left), and in the view.
  place(u, v) {
    const c = this.cover(), x = (u - c[0]) / c[2], y = (v - c[1]) / c[3];
    return { x, y, t: [(x * 2 - 1) * this.view[0], (y * 2 - 1) * this.view[1]] };
  }
  // A sound, where it was: at in the picture. near 0..1. soft: cloth or breath, not wood.
  ring(u, v, { near = 0.4, level = 0.8, soft = 0, life = 2.1 } = {}) {
    const { t } = this.place(u, v), [W, H] = this.view;
    const x = clamp(t[0], -W * 0.90, W * 0.90), y = clamp(t[1], -H * 0.62, H * 0.62);
    const size = Math.min(H, W * 1.25) * mix(0.30, 0.68, near);
    this.rings.push({ at: [x, y], age: 0, life, level, to: [size, clamp(x * 0.5, -0.5, 0.5), mix(0.42, 0.78, near), 0], how: [life, soft, Math.random() * 9 + 1, 0] });
    if (this.rings.length > 5) this.rings.shift();
    return { x: (x / W + 1) / 2, y: (y / H + 1) / 2, r: size / H / 2, pan: clamp(x / W, -1, 1) };
  }
  tell(where, said) {
    if (said === this.said[where]) return;
    this.said[where] = said;
    const ink = this.face.getContext("2d");
    if (where === "clock") strokes(ink, said);
    else {
      ink.fillStyle = "#000";
      ink.fillRect(0, 0, 256, 128);
      ink.fillStyle = "#fff";
      ink.font = '600 60px "Yu Gothic UI",Meiryo,"Hiragino Kaku Gothic ProN","Noto Sans CJK JP",sans-serif';
      ink.textBaseline = "middle";
      ink.fillText(said, 16, 64);
    }
    this.fill(this.clocks[where], this.face, "grey");
  }
  // A picture that comes too slowly is drawn with fewer points, unless that does not help.
  pace(dt) {
    if (this.settled) return;
    this.slow = mix(this.slow ?? dt, dt, 0.05);
    if ((this.frames = (this.frames || 0) + 1) < 45) return;
    this.frames = 0;
    if (this.slow < 1 / 40) return;
    if (this.before && this.slow > this.before * 0.9) {
      this.quality = Math.min(1, this.quality / 0.75);
      this.settled = true;
    } else if (this.quality < 0.5) {
      this.settled = true;
      return;
    } else {
      this.before = this.slow;
      this.quality *= 0.75;
    }
    this.slow = undefined;
    this.resize();
  }
  draw(dt) {
    const o = this.o, gl = this.gl, u = this.u;
    if (this.lost) return;
    this.time += dt;
    const T = this.time % 997, seeing = o.open > 0.05 || o.wide > 0.05;
    if (seeing) {
      this.openFor += dt;
      this.focus += (1 - this.focus) * (1 - Math.exp(-dt * (o.wide > 0.5 ? 30 : 2.6) * ramp(0, 0.25, this.openFor)));
      this.closed = false;
    } else if (!this.closed) {
      this.closed = true;
      this.burnt = ramp(0.25, 0.9, this.openFor) * (light[this.scene]?.stays ?? 1);
      this.fresh = ramp(0.15, 0.7, this.openFor);
      this.openFor = 0;
    } else {
      // Where something is to be read, nothing of the room lingers.
      this.burnt = Math.max(0, this.burnt - dt / (o.read ? 0.8 : 2.6));
      this.fresh *= Math.exp(-dt / (o.read ? 0.5 : 2.4));
      this.focus *= Math.exp(-dt / 1.4);
    }
    o.shake *= Math.exp(-dt * 3.4);
    this.shakeX = o.shake * (Math.sin(T * 61) + 0.6 * Math.sin(T * 97 + 1)) * 0.010;
    this.shakeY = o.shake * (Math.sin(T * 53 + 2) + 0.6 * Math.sin(T * 89)) * 0.013;
    const s = scenes[this.scene], room = s ? s.room : this.scene, k = o.calm ? 0.3 : 1, bind = (i, t) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
    };
    const now = light[room] || hall, was = (this.tone ??= { left: [...now.left], right: [...now.right] }), slow = 1 - Math.exp(-dt * 0.9);
    for (const side of ["left", "right"]) for (let i = 0; i < 3; i++) was[side][i] += (now[side][i] - was[side][i]) * slow;
    const where = room === "phone" ? "hour" : "clock", frame = s?.frame ?? o.frame;
    this.tell(where, room === "morning" ? "6:00" : this.clock || "5:57");
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    bind(0, room ? this.sheetOf(room) : this.black);
    bind(1, s?.next ? this.sheetOf(s.next) : this.black);
    bind(2, s ? this.sheetOf(s.shape) : this.black);
    bind(3, this.sheetOf("lines"));
    bind(4, this.clocks[where]);
    gl.uniform1f(u.aspect, this.plate.size[0] / this.plate.size[1]);
    gl.uniform2f(u.size, this.canvas.width, this.canvas.height);
    gl.uniform2f(u.view, ...this.view);
    gl.uniform4f(u.cover, ...this.cover());
    gl.uniformMatrix3fv(u.dial, false, this.dials[where]);
    gl.uniform4f(u.led, ...(where === "hour" ? white : red));
    if (s) {
      const p = this.plate[s.shape], [nx, ny] = p.grid, f = clamp(frame) * (p.n - 1), i = Math.min(p.n - 2, Math.floor(f));
      const cell = (n) => [(n % nx) / nx, 1 - (Math.floor(n / nx) + 1) / ny, 1 / nx, 1 / ny];
      gl.uniform4f(u.region, ...p.at);
      gl.uniform4f(u.cellA, ...cell(i));
      gl.uniform4f(u.cellB, ...cell(i + 1));
      gl.uniform1f(u.between, f - i);
    }
    gl.uniform1f(u.dark, s ? 1 : 0);
    gl.uniform1f(u.turn, s?.next ? s.turn ?? o.turn : 0);
    gl.uniform1f(u.lit, room ? 1 : 0);
    gl.uniform1f(u.open, o.open);
    gl.uniform1f(u.wide, o.wide);
    gl.uniform1f(u.shut, o.open < 0.02 && o.wide < 0.02 ? 1 : 0);
    gl.uniform1f(u.focus, clamp(this.focus));
    gl.uniform1f(u.fear, o.fear);
    gl.uniform1f(u.time, T);
    gl.uniform1f(u.grain, 1);
    gl.uniform1f(u.calm, o.calm ? 1 : 0);
    gl.uniform1f(u.pulse, o.pulse);
    gl.uniform1f(u.fresh, this.fresh);
    gl.uniform1f(u.pen, o.pen);
    gl.uniform1f(u.above, o.above);
    gl.uniform1f(u.burnt, this.burnt * (o.calm ? 0.5 : 1));
    gl.uniform1f(u.gain, now.gain);
    gl.uniform3f(u.left, ...was.left);
    gl.uniform3f(u.right, ...was.right);
    gl.uniform4f(u.hair, ...o.hair, 0);
    const tremble = o.open > 0.02 && o.wide < 0.5 ? k : 0;
    gl.uniform2f(u.shiver, tremble * (0.0030 + 0.0075 * o.fear) * Math.sin(T * 23.7 + 2 * Math.sin(T * 7.1)), tremble * (0.0020 + 0.004 * o.fear) * Math.sin(T * 19.1 + 1.3));
    const A = new Float32Array(20), B = new Float32Array(20), C = new Float32Array(20);
    this.rings = this.rings.filter((r) => (r.age += dt) < r.life);
    this.rings.forEach((r, i) => {
      A.set([...r.at, r.age, r.level], i * 4);
      B.set(r.to, i * 4);
      C.set(r.how, i * 4);
    });
    gl.uniform4fv(u.ringAt, A);
    gl.uniform4fv(u.ringTo, B);
    gl.uniform4fv(u.ringHow, C);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}

// Where there is no WebGL 2: the same pictures between two black edges.
export class PlainEye {
  constructor(canvas) {
    this.o = { open: 0, wide: 0, fear: 0, pulse: 0, pen: 0, above: 1, calm: 0, hair: [0, 0, 0], shake: 0, zoom: 1, frame: 0, turn: 0 };
    this.box = document.createElement("div");
    this.box.id = "eye";
    this.box.setAttribute("aria-hidden", "true");
    canvas.replaceWith(this.box);
    this.pictures = {};
    this.resize();
  }
  picture(name) {
    return name === "foot" ? "door" : name === "lean" || name === "hang" ? "over" : name;
  }
  load(...names) {
    return Promise.all(names.map((n) => (this.pictures[this.way + this.picture(n)] ??= new Promise((done) => {
      const i = new Image();
      i.onload = i.onerror = () => done(true);
      i.src = file(`${this.way}-${this.picture(n)}`);
    }))));
  }
  ready() {
    return true;
  }
  show(scene) {
    this.scene = scene;
    this.box.style.setProperty("--picture", `url(${file(`${this.way}-${this.picture(scene)}`)})`);
  }
  resize() {
    const way = innerWidth / innerHeight < 0.8 ? "t" : "w", turned = this.way && way !== this.way;
    this.way = way;
    return turned;
  }
  place(u, v) {
    return { x: u, y: v, t: [u * 2 - 1, v * 2 - 1] };
  }
  ring(u, v) {
    return { x: clamp(u, 0.1, 0.9), y: clamp(v, 0.2, 0.8), pan: clamp(u * 2 - 1, -1, 1) };
  }
  pace() {}
  draw() {
    this.box.style.setProperty("--open", clamp(Math.max(this.o.open, this.o.wide * 1.5), 0, 1.5).toFixed(3));
  }
}
