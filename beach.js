// beach.js — Playa realista procedural (sin texturas externas)
// Namespace: BeachWorld  ·  Uso:  const beach = BeachWorld.create(scene, renderer, { sun, hemi });
import * as THREE from 'three';

const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp;
function rockRandSafe(i,s){let x=(i+1)*374761393+(s+7)*668265263;x=Math.imul(x^(x>>>13),1274126177);return ((x^(x>>>16))>>>0)/4294967295;}
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }


function sharedPalmRandom(seed){let a=seed>>>0;return()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function sharedPalmBarkTexture(){const c=document.createElement('canvas');c.width=128;c.height=512;const g=c.getContext('2d'),rnd=sharedPalmRandom(21);g.fillStyle='#7a634c';g.fillRect(0,0,128,512);for(let i=0;i<260;i++){const x=rnd()*128,w=1+rnd()*2.2;g.fillStyle=rnd()<.5?'rgba(40,30,22,.12)':'rgba(190,170,140,.1)';g.fillRect(x,0,w,512);}for(let y=4;y<512;y+=15+rnd()*7){g.strokeStyle='rgba(38,28,20,.78)';g.lineWidth=3+rnd()*2;g.beginPath();g.moveTo(0,y);for(let x=0;x<=128;x+=16)g.lineTo(x,y+Math.sin(x*.09+y)*1.6);g.stroke();g.strokeStyle='rgba(175,155,125,.35)';g.lineWidth=2;g.beginPath();g.moveTo(0,y+4);for(let x=0;x<=128;x+=16)g.lineTo(x,y+4+Math.sin(x*.09+y)*1.6);g.stroke();}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,3);return t;}
function sharedPalmLeafTexture(){const c=document.createElement('canvas');c.width=256;c.height=512;const g=c.getContext('2d'),rnd=sharedPalmRandom(33),cx=128;g.clearRect(0,0,256,512);g.strokeStyle='#6a8a30';g.lineWidth=4;g.beginPath();g.moveTo(cx,512);g.lineTo(cx,4);g.stroke();const cols=['#3b6a20','#487a26','#33601e','#5a8a2f','#406f22'];for(let i=0;i<64;i++){const t=i/63;if(t<.07)continue;const y=512-14-t*486,lp=Math.pow(Math.sin(Math.PI*Math.max(0,Math.min(1,(t+.04)/1.04))),.6);for(const sd of [-1,1]){const len=256*.48*lp*(.9+rnd()*.18),ex=cx+sd*len,ey=y-len*(.5+rnd()*.2);g.fillStyle=cols[Math.floor(rnd()*cols.length)];g.beginPath();g.moveTo(cx,y+3);g.lineTo(ex,ey);g.lineTo(cx,y-3);g.closePath();g.fill();}}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
function buildSharedOriginalPalm(seed=101){const rnd=sharedPalmRandom(seed),H=7.0+rnd()*4.0,lean=.25+rnd()*3.6,bend=rnd()<.5?-1:1,side=(rnd()-.5)*2.4,P0=new THREE.Vector3(),P1=new THREE.Vector3(bend*lean*(.08+rnd()*.48),H*(.35+rnd()*.3),side*(.15+rnd()*.55)),P2=new THREE.Vector3(bend*lean,H,side),bez=(t,o)=>{const u=1-t;return o.set(u*u*P0.x+2*u*t*P1.x+t*t*P2.x,u*u*P0.y+2*u*t*P1.y+t*t*P2.y,u*u*P0.z+2*u*t*P1.z+t*t*P2.z);},tang=(t,o)=>o.set(2*(1-t)*(P1.x-P0.x)+2*t*(P2.x-P1.x),2*(1-t)*(P1.y-P0.y)+2*t*(P2.y-P1.y),2*(1-t)*(P1.z-P0.z)+2*t*(P2.z-P1.z)).normalize();
const RAD=10,ROWS=20,tp=[],tuv=[],ti=[],c=new THREE.Vector3(),T=new THREE.Vector3(),prev=new THREE.Vector3(),n1=new THREE.Vector3(),n2=new THREE.Vector3(),ref=new THREE.Vector3();let acc=0;
for(let r=0;r<=ROWS;r++){const t=r/ROWS;bez(t,c);tang(t,T);ref.set(Math.abs(T.z)>.9?1:0,0,Math.abs(T.z)>.9?0:1);n1.crossVectors(ref,T).normalize();n2.crossVectors(T,n1).normalize();const rad=THREE.MathUtils.lerp(.30,.165,t)*(1+.9*Math.exp(-t*14))*(1+.04*Math.sin(t*40));if(r>0)acc+=c.distanceTo(prev);prev.copy(c);for(let j=0;j<=RAD;j++){const a=j/RAD*Math.PI*2,ca=Math.cos(a)*rad,sa=Math.sin(a)*rad;tp.push(c.x+n1.x*ca+n2.x*sa,c.y+n1.y*ca+n2.y*sa,c.z+n1.z*ca+n2.z*sa);tuv.push(j/RAD,acc/3);}}
for(let r=0;r<ROWS;r++)for(let j=0;j<RAD;j++){const a=r*(RAD+1)+j,b=a+RAD+1;ti.push(a,b,a+1,a+1,b,b+1);}
const trunkGeo=new THREE.BufferGeometry();trunkGeo.setAttribute('position',new THREE.Float32BufferAttribute(tp,3));trunkGeo.setAttribute('uv',new THREE.Float32BufferAttribute(tuv,2));trunkGeo.setIndex(ti);trunkGeo.computeVertexNormals();
const fp=[],fuv=[],fi=[],S=12,nF=14+Math.floor(rnd()*3),up=new THREE.Vector3(0,1,0),origin=P2.clone().add(new THREE.Vector3(0,.05,0));
for(let f=0;f<nF;f++){const ph=f/nF*Math.PI*2+rnd()*.35,dx=Math.cos(ph),dz=Math.sin(ph),L=3.1+rnd(),rise=f%3===0?.15+rnd()*.25:.45+rnd()*.5,droop=.55+rnd()*.7,W=1.55+rnd()*.3,pts=[];for(let q=0;q<=S;q++){const t=q/S;pts.push(new THREE.Vector3(origin.x+dx*L*t,origin.y+L*(rise*t-droop*t*t),origin.z+dz*L*t));}const base=fp.length/3;for(let q=0;q<=S;q++){const t=q/S,a=pts[Math.max(q-1,0)],b=pts[Math.min(q+1,S)],tg=new THREE.Vector3().subVectors(b,a).normalize(),sv=new THREE.Vector3().crossVectors(tg,up).normalize(),p=pts[q],drop=W*.30;fp.push(p.x-sv.x*W/2,p.y-sv.y*W/2-drop,p.z-sv.z*W/2,p.x,p.y,p.z,p.x+sv.x*W/2,p.y+sv.y*W/2-drop,p.z+sv.z*W/2);fuv.push(0,t,.5,t,1,t);}for(let q=0;q<S;q++){const b=base+q*3;fi.push(b,b+3,b+1,b+1,b+3,b+4,b+1,b+4,b+2,b+2,b+4,b+5);}}
const frondGeo=new THREE.BufferGeometry();frondGeo.setAttribute('position',new THREE.Float32BufferAttribute(fp,3));frondGeo.setAttribute('uv',new THREE.Float32BufferAttribute(fuv,2));frondGeo.setIndex(fi);frondGeo.computeVertexNormals();
const root=new THREE.Group(),bark=sharedPalmBarkTexture(),leaf=sharedPalmLeafTexture(),trunkMat=new THREE.MeshStandardMaterial({map:bark,bumpMap:bark,bumpScale:1.5,roughness:.92,side:THREE.DoubleSide}),leafMat=new THREE.MeshStandardMaterial({map:leaf,alphaTest:.35,roughness:.62,side:THREE.DoubleSide,emissive:0x0a1f08,emissiveIntensity:.5});
const trunk=new THREE.Mesh(trunkGeo,trunkMat),fronds=new THREE.Mesh(frondGeo,leafMat);trunk.castShadow=fronds.castShadow=true;trunk.receiveShadow=fronds.receiveShadow=true;root.add(trunk,fronds);root.userData.originalPalm=true;return root;}
function hash2(ix, iz) { let h = Math.imul(ix, 374761393) + Math.imul(iz, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
function vnoise(x, z) {
  const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz;
  const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz), b = hash2(ix + 1, iz), c = hash2(ix, iz + 1), d = hash2(ix + 1, iz + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm2(x, z) { let s = 0, a = .5; for (let i = 0; i < 4; i++) { s += a * vnoise(x, z); x = x * 2.03 + 11.7; z = z * 2.03 + 5.3; a *= .5; } return s; }

function shoreZ(x) { return -35 + 5 * Math.sin(x * .022 + 1.3) + 2.2 * Math.sin(x * .07 + .4) + 1.1 * Math.sin(x * .19) + .62 * Math.sin(x * .43 + 2.4) + .28 * Math.sin(x * .91 + 1.1); }

const CAVE_DEFAULT_X = -48;
const CAVE_RH = 14.2;
const CAVE_OX = -1.8, CAVE_OZ = 1.6;
const CAVE_ARC_MAIN = -0.96, CAVE_ARC_MAIN_HALF = 0.76;
const CAVE_ARC_BACK = -2.18, CAVE_ARC_BACK_HALF = 0.40;

function dAngWrap(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return d;
}

function caveOpeningFactorAt(x, z, cx = CAVE_DEFAULT_X, cz = null) {
  const centerZ = cz ?? (shoreZ(cx) + 2.2);
  const lx = x - cx;
  const lz = z - centerZ;

  const q = Math.hypot((lx - CAVE_OX) * 0.88, (lz - CAVE_OZ) * 1.12);
  const holeRadius = 3.55 + fbm2(lx * 0.5, lz * 0.5) * 0.95;
  const holeOpen = 1 - ss(holeRadius - 0.65, holeRadius + 0.55, q);

  const ang = Math.atan2(lz, lx);
  const radMid = Math.hypot(lx, lz);
  const radialFade = 1 - ss(CAVE_RH * 1.45, CAVE_RH * 1.95, radMid);

  const dMain = Math.abs(dAngWrap(ang, CAVE_ARC_MAIN));
  const mainOpen = (1 - ss(CAVE_ARC_MAIN_HALF - 0.08, CAVE_ARC_MAIN_HALF + 0.14, dMain)) * radialFade;

  const dBack = Math.abs(dAngWrap(ang, CAVE_ARC_BACK));
  const backOpen = (1 - ss(CAVE_ARC_BACK_HALF - 0.07, CAVE_ARC_BACK_HALF + 0.12, dBack)) * radialFade;

  return Math.max(holeOpen, mainOpen, backOpen);
}

export function isCaveSandCoverOpenAt(x, z, cx = CAVE_DEFAULT_X, cz = null) {
  return caveOpeningFactorAt(x, z, cx, cz) > 0.35;
}

function caveHillDeltaH(x, z) {
  const cx = CAVE_DEFAULT_X;
  const cz = shoreZ(cx) + 2.2;
  const dx = x - cx;
  const dz = z - cz;
  const r = Math.hypot(dx, dz);

  const outerMask = ss(CAVE_RH * 0.82, CAVE_RH * 1.12, r);
  const maxR = 32.5;
  if (r >= maxR || outerMask <= 0) return 0;

  const openFactor = caveOpeningFactorAt(x, z, cx, cz);
  const keepMount = 1 - openFactor;
  if (keepMount <= 0) return 0;

  const t = 1 - r / maxR;
  const smoothProfile = t * t * (3 - 2 * t);
  const crest = 15.8 * Math.pow(smoothProfile, 1.08);
  const undulation = (fbm2(x * 0.048 + 7.2, z * 0.048 - 3.4) - 0.48) * 1.35 * smoothProfile;
  return Math.max(0, crest + undulation) * outerMask * keepMount;
}

export function caveSandCoverHeightAt(x, z, cx = CAVE_DEFAULT_X, cz = null) {
  if (cx === CAVE_DEFAULT_X && (cz === null || Math.abs(cz - (shoreZ(cx) + 2.2)) < 0.001)) {
    return terrainH(x, z);
  }
  const centerZ = cz ?? (shoreZ(cx) + 2.2);
  const r = Math.hypot(x - cx, z - centerZ);
  const outerMask = ss(CAVE_RH * 0.82, CAVE_RH * 1.12, r);
  const maxR = 32.5;
  if (r >= maxR || outerMask <= 0) return terrainH(x, z);
  const keepMount = 1 - caveOpeningFactorAt(x, z, cx, centerZ);
  if (keepMount <= 0) return terrainH(x, z);
  const t = 1 - r / maxR;
  const smoothProfile = t * t * (3 - 2 * t);
  const crest = 15.8 * Math.pow(smoothProfile, 1.08);
  const undulation = (fbm2(x * 0.048 + 7.2, z * 0.048 - 3.4) - 0.48) * 1.35 * smoothProfile;
  return terrainH(x, z) + Math.max(0, crest + undulation) * outerMask * keepMount;
}

let activeTerrainEdits = [];
function terrainEditDeltaAt(x,z){let d=0;for(const e of activeTerrainEdits){const r=Math.max(.1,Number(e.radius)||1),q=Math.hypot(x-e.x,z-e.z)/r;if(q<1){const f=1-q*q*(3-2*q);d+=(Number(e.amount)||0)*f;}}return d;}
// Terraza costera ancha y baja, integrada en la isla: no crea un cono ni una montaña.
 // La meseta es una plataforma alargada; el canal la atraviesa y termina en un corte hacia el mar bajo.
function waterfallTerrainDeltaAt(x,z){
  const dx=Math.abs(x-76);
  const dz=Math.abs(z+13.5);
  const shelfX=1-ss(22,38,dx);
  const shelfZ=1-ss(10,18,dz);
  const coastalShelf=6.45*shelfX*shelfZ;

  // Canal somero excavado dentro de la propia meseta, bajo la lámina de agua superior.
  const channelAcross=1-ss(2.4,5.0,dx);
  const channelAlong=(1-ss(-5.0,-2.5,z))*ss(-22.5,-19.5,z);
  const channel=-.95*channelAcross*channelAlong;

  // Cuenca sumergida al pie del borde: queda por debajo del océano normal (y=0).
  const basinQ=Math.hypot((x-76)/7.2,(z+23.0)/4.8);
  const lowerSeaBasin=-8.5*(1-ss(.72,1.22,basinQ));
  return coastalShelf+channel+lowerSeaBasin;
}

function terrainH(x, z) {
  const d = z - shoreZ(x);
  let h;
  if (d < 0) {
    // Fondo oceánico con mayor profundidad y pozos naturales alejados de la costa.
    h = -10 * (1 - Math.exp(d * .012));
    if (d < -12) {
      const pitA = Math.pow((x + 72) / 13, 2) + Math.pow((z - (shoreZ(-72) - 62)) / 18, 2);
      const pitB = Math.pow((x - 18) / 17, 2) + Math.pow((z - (shoreZ(18) - 82)) / 23, 2);
      const pitC = Math.pow((x - 88) / 12, 2) + Math.pow((z - (shoreZ(88) - 54)) / 16, 2);
      const pitD = Math.pow((x - 126) / 20, 2) + Math.pow((z - (shoreZ(126) - 104)) / 25, 2);
      const trench = Math.pow((x + 118) / 25, 2) + Math.pow((z - (shoreZ(-118) - 112)) / 12, 2);
      h -= 3.6 * Math.exp(-pitA) + 4.2 * Math.exp(-pitB) + 3.1 * Math.exp(-pitC) + 4.6 * Math.exp(-pitD) + 2.4 * Math.exp(-trench);
    }
  }
  else {
    h = 1.2 * (1 - Math.exp(-d * .035));
    const k = ss(25, 70, d);
    if (k > 0) h += k * Math.max(0, fbm2(x * .012, z * .012) - .25) * 5.5;
  }
  h += caveHillDeltaH(x, z);

  // Relieve general de isla: mesetas anchas y cordones conectados.
  // Se elimina el antiguo pico central; las cotas altas ocupan sectores extensos
  // y descienden gradualmente hacia la bahía sur y la terraza de la cascada.
  const northPlateauQ = Math.hypot((x - 58) / 118, (z - 126) / 92);
  const northPlateauMask = 1 - ss(.48, 1.22, northPlateauQ);
  const northPlateauNoise = (fbm2(x * .026 + 13, z * .026 - 6) - .5) * 2.3
    + .65 * Math.sin(x * .035 + z * .018);
  h += northPlateauMask * (14.2 + northPlateauNoise);

  // Hombro oriental: conecta la meseta norte con la terraza costera de la cascada.
  // Su influencia se desvanece antes de llegar a la lámina de agua elevada.
  const eastShoulderQ = Math.hypot((x - 112) / 112, (z - 56) / 88);
  const eastShoulderMask = 1 - ss(.46, 1.24, eastShoulderQ);
  const eastShoulderGate = ss(-1, 28, z);
  const eastShoulderNoise = (fbm2(x * .031 - 4, z * .031 + 12) - .5) * 1.4;
  h += eastShoulderGate * eastShoulderMask * (5.0 + eastShoulderNoise);

  // Cordón de acantilados del oeste: una elevación alargada, no una montaña cónica.
  const westRidgeQ = Math.hypot((x + 118) / 31, (z - 56) / 112);
  const westRidgeMask = 1 - ss(.46, 1.20, westRidgeQ);
  const westRidgeNoise = (fbm2(x * .038 + 21, z * .038 + 3) - .5) * 2.0;
  h += westRidgeMask * (17.0 + westRidgeNoise);

  // Dos lomos bajos y redondeados para dar variedad al suelo de la selva central.
  const jungleRidgeA = Math.hypot((x + 72) / 92, (z - 76) / 66);
  const jungleRidgeB = Math.hypot((x - 8) / 86, (z - 142) / 54);
  h += 5.0 * (1 - ss(.42, 1.22, jungleRidgeA));
  h += 3.8 * (1 - ss(.48, 1.20, jungleRidgeB));
  // Borde exterior de la isla: la tierra cae suavemente bajo el nivel del mar
  // y el ruido añade pequeñas irregularidades para evitar una forma geométrica perfecta.
  const islandEdgeNoise=(fbm2(x*.035+17,z*.035-9)-.5)*.055;
  const islandEdge=Math.sqrt((x/250)*(x/250)+((z-42)/195)*((z-42)/195))+islandEdgeNoise;
  const islandShoreFade=ss(.82,1.0,islandEdge);
  h=lerp(h,-12,islandShoreFade);
  return h + terrainEditDeltaAt(x,z) + waterfallTerrainDeltaAt(x,z);
}

const GLSL_NOISE = `
float bwHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float bwNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(bwHash(i),bwHash(i+vec2(1.,0.)),f.x),mix(bwHash(i+vec2(0.,1.)),bwHash(i+vec2(1.,1.)),f.x),f.y);}
float bwFbm(vec2 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*bwNoise(p);p=p*2.03+17.1;a*=.5;}return s;}
`;
const GLSL_SHORE = `
float bwShoreZ(float x){return -35.+5.*sin(x*.022+1.3)+2.2*sin(x*.07+.4)+1.1*sin(x*.19)+.62*sin(x*.43+2.4)+.28*sin(x*.91+1.1);}
float bwTerrH(vec2 p){
 float d=p.y-bwShoreZ(p.x);
 if(d<0.){
   float h=-10.*(1.-exp(d*.012));
   if(d < -12.){
     float a=pow((p.x+72.)/13.,2.)+pow((p.y-(bwShoreZ(-72.)-62.))/18.,2.);
     float b=pow((p.x-18.)/17.,2.)+pow((p.y-(bwShoreZ(18.)-82.))/23.,2.);
     float c=pow((p.x-88.)/12.,2.)+pow((p.y-(bwShoreZ(88.)-54.))/16.,2.);
     float e=pow((p.x-126.)/20.,2.)+pow((p.y-(bwShoreZ(126.)-104.))/25.,2.);
     float t=pow((p.x+118.)/25.,2.)+pow((p.y-(bwShoreZ(-118.)-112.))/12.,2.);
     h-=3.6*exp(-a)+4.2*exp(-b)+3.1*exp(-c)+4.6*exp(-e)+2.4*exp(-t);
   }
   return h;
 }
 return 1.2*(1.-exp(-d*.035));
}
`;
const GLSL_SKY = `
vec3 bwSky(vec3 d){
  float y=max(d.y,0.);
  vec3 col=mix(uHorizon,uZenith,pow(y,.42));
  float s=max(dot(d,uSunDir),0.);
  col+=uSunCol*(pow(s,6.)*.10+pow(s,60.)*.22+pow(s,2500.)*2.5+pow(s,30000.)*30.);
  if(d.y>.012){
    // Nubes cúmulo con volumen: masas grandes, bordes rotos y detalle interno.
    vec2 uv=d.xz/(d.y+.20)*1.12+vec2(uTime*.009,uTime*.003);
    float broad=bwFbm(uv*.62+vec2(4.1,8.7));
    float billow=bwFbm(uv*1.28+vec2(-2.4,5.3));
    float detail=bwFbm(uv*3.1+vec2(9.2,-3.8));
    float shape=broad*.58+billow*.29+detail*.13;
    float horizonFade=smoothstep(.012,.16,d.y);
    float cloud=smoothstep(.535,.715,shape)*horizonFade;
    float inner=clamp((billow-.38)*2.1+(detail-.48)*.45,0.,1.);
    float sunLight=clamp(dot(normalize(vec3(d.x,.55,d.z)),uSunDir)*.5+.58,0.,1.);
    float underside=.70+.18*inner;
    float topLight=.88+.20*sunLight+.10*inner;
    vec3 cloudCol=mix(vec3(.48,.56,.67),vec3(1.0,.99,.96),clamp(underside*.48+topLight*.52,0.,1.));
    cloudCol=mix(vec3(.57,.64,.74),cloudCol,smoothstep(.02,.22,d.y));
    col=mix(col,cloudCol,cloud*.94);
  }
  return col;
}
`;

const SKY_VERT = `varying vec3 vDir;void main(){vDir=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const SKY_FRAG = `
uniform float uTime;uniform vec3 uSunDir;uniform vec3 uSunCol;uniform vec3 uZenith;uniform vec3 uHorizon;uniform vec3 fogColor;
varying vec3 vDir;
${GLSL_NOISE}
${GLSL_SKY}
void main(){
  vec3 d=normalize(vDir);
  vec3 c=d.y>=0.?bwSky(d):uHorizon*.9;
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  float hz=1.-smoothstep(-.02,.20,d.y);
  gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,clamp(hz,0.,1.));
}`;

const WATER_VERT = `
uniform float uTime;
varying vec3 vWorld;
varying float vWaveHeight;
#include <fog_pars_vertex>
${GLSL_NOISE}
${GLSL_SHORE}
void bwGerstner(inout vec3 p3,vec2 p,vec2 dir,float lam,float amp,float steep){
  vec2 dn=normalize(dir);float k=6.2831853/lam;float omega=sqrt(9.81*k);
  float phase=k*dot(dn,p)-omega*uTime;float qa=steep*amp;
  p3.x+=dn.x*qa*cos(phase);p3.z+=dn.y*qa*cos(phase);p3.y+=amp*sin(phase);
}
void main(){
  vec3 displaced=position;
  vec3 baseWorld=(modelMatrix*vec4(position,1.)).xyz;
  vec2 p=baseWorld.xz;float depth=max(0.,-bwTerrH(p));
  // La ola conserva movimiento en aguas someras: no se apaga antes de alcanzar la arena.
  float shoreFade=mix(.42,1.,smoothstep(.0,2.8,depth));
  vec2 d1=normalize(vec2(.15,1.)),d2=normalize(vec2(-.45,1.));
  float k1=6.2831853/64.,k2=6.2831853/32.;
  float ph1=k1*dot(d1,p)-sqrt(9.81*k1)*uTime;
  float ph2=k2*dot(d2,p)-sqrt(9.81*k2)*uTime;
  float h=(.40*sin(ph1)+.20*sin(ph2))*shoreFade;
  bwGerstner(displaced,p,vec2(.15,1.),64.,.40*shoreFade,.55);
  bwGerstner(displaced,p,vec2(-.45,1.),32.,.20*shoreFade,.48);
  vec4 wp=modelMatrix*vec4(displaced,1.);vWorld=wp.xyz;vWaveHeight=h;
  vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
}`;
const WATER_FRAG = `
uniform float uTime;uniform vec3 uSunDir;uniform vec3 uSunCol;uniform vec3 uZenith;uniform vec3 uHorizon;
varying vec3 vWorld;
varying float vWaveHeight;
#include <fog_pars_fragment>
${GLSL_NOISE}
${GLSL_SKY}
${GLSL_SHORE}
void bwWave(inout vec2 g,vec2 p,vec2 dir,float lam,float amp){
  vec2 dn=normalize(dir);
  float k=6.28318/lam;
  float ph=k*dot(dn,p)-sqrt(9.81*k)*uTime;
  g+=dn*k*amp*cos(ph);
}
void main(){
  vec2 p=vWorld.xz;
  float depth=-bwTerrH(p);
  if(depth<.004) discard;
  vec3 toCam=cameraPosition-vWorld;
  float dist=length(toCam);
  vec3 V=toCam/dist;
  float hf=1.-.7*smoothstep(50.,400.,dist);

  vec2 g=vec2(0.);
  bwWave(g,p,vec2(.15,1.),64.,.40);
  bwWave(g,p,vec2(-.45,1.),32.,.20);
  bwWave(g,p,vec2(.55,1.),12.,.055);
  bwWave(g,p,vec2(-.2,1.),4.8,.028*hf);
  bwWave(g,p,vec2(.8,.6),2.3,.013*hf);
  bwWave(g,p,vec2(-.7,.7),1.1,.006*hf);
  g+=(vec2(bwNoise(p*.8+uTime*.3),bwNoise(p*.8+17.-uTime*.25))-.5)*.10*hf;
  float bigSet=pow(max(0.,sin(uTime*.19+p.x*.018)),10.);
  g*=mix(.35,1.,smoothstep(0.,4.,depth))*(1.+bigSet*1.35);
  vec3 N=normalize(vec3(-g.x,1.,-g.y));

  float cosT=clamp(dot(N,V),0.,1.);
  float fr=.02+.98*pow(1.-cosT,5.);
  vec3 R=reflect(-V,N);R.y=abs(R.y);
  vec3 refl=bwSky(R);

  vec3 shallow=vec3(.035,.48,.55);
  vec3 deep=vec3(.008,.105,.34);
  vec3 abyss=vec3(.003,.035,.16);
  float depthMix=pow(smoothstep(.15,9.,depth),.72);
  vec3 body=mix(shallow,deep,depthMix);
  body=mix(body,abyss,smoothstep(16.,27.,depth)*.58);
  body*=.72+.48*max(uSunDir.y,0.);
  vec3 col=mix(body,refl,fr);
  vec3 Hh=normalize(V+uSunDir);
  col+=uSunCol*pow(max(dot(N,Hh),0.),700.)*2.5;
  // Desde debajo de la superficie, el agua deja de reflejar el cielo y adquiere un tono profundo con luz filtrada.
  if(cameraPosition.y<-.02){
    float caustic=pow(max(0.,sin(p.x*.34+p.y*.27+uTime*1.7)*sin(p.y*.41-p.x*.19-uTime*1.25)),5.);
    vec3 underwaterCol=mix(vec3(.004,.055,.085),vec3(.018,.22,.27),clamp(depth/18.,0.,1.));
    col=mix(underwaterCol,vec3(.24,.62,.61),caustic*.22);
    col*=.72+.28*clamp(uSunDir.y+.35,0.,1.);
  }

  // Borde de costa irregular: ruido en varias escalas rompe la línea recta
  // y evita las bandas sinusoidales repetidas en la espuma.
  float d0=p.y-bwShoreZ(p.x);
  float shorelineNoise=(bwFbm(p*.19+vec2(3.7,-uTime*.018))-.5)*1.05
                     +(bwNoise(p*1.15+vec2(uTime*.035,8.1))-.5)*.34;
  float q=max(-(d0+shorelineNoise),0.);
  float n=bwFbm(p*.48+vec2(uTime*.055,-uTime*.032));
  float micro=bwFbm(p*2.8+vec2(13.2,-7.4));
  float runup=1.8+1.65*sin(uTime*.62-q*.24+p.x*.025);
  float edge=(1.-smoothstep(.015,2.0,depth))*(.18+.82*n);
  float bandDist=abs(q-(runup+1.7*n));
  float brokenBand=(1.-smoothstep(.08,1.55,bandDist))*(1.-smoothstep(5.5,19.,q));
  float lace=(bwFbm(p*1.8+vec2(uTime*.075,4.))-.40)*1.05;
  float surf=brokenBand*smoothstep(.12,.46,micro+lace);
  surf*=1.-smoothstep(10.,29.,q);
  surf*=1.+bigSet*1.05;
  float crestFoam=smoothstep(.08,.22,vWaveHeight)*(1.-smoothstep(.32,.48,vWaveHeight));
  crestFoam*=smoothstep(.0,1.8,depth);
  float foam=clamp(edge*.88+surf*1.55+crestFoam*.48,0.,1.);
  // Blanco mate y opaco: espuma visible, no un simple reflejo brillante.
  vec3 foamWhite=vec3(.96,.985,1.);
  col=mix(col,foamWhite,clamp(foam*.96,0.,.96));
  // Variación orgánica y muy sutil de luz bajo el agua, sin mosaicos visibles.
  float waterGrain=bwFbm(p*.42+vec2(uTime*.025,5.));
  col*=.97+.06*waterGrain;

  float shoreFade=smoothstep(.001,.20,depth);
  float a=clamp(.34+depth*.46,0.,.96)*shoreFade;
  a=max(a,foam*.78*smoothstep(.002,.055,depth));
  gl_FragColor=vec4(col,a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;

function makeCanvasTexture(w, h, draw, { srgb = true, repeat = true, aniso = 4 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = aniso;
  return t;
}
function sandAlbedo(g, w, h) {
  // Arena nueva: grano fino aleatorio, sin ondas sinusoidales ni motivos periódicos.
  const img=g.createImageData(w,h),rnd=mulberry32(73021);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const n=(rnd()-.5)*.105;
    const warm=(rnd()-.5)*.025;
    const i=(y*w+x)*4;
    img.data[i]=clamp(220*(1+n+warm),0,255);
    img.data[i+1]=clamp(204*(1+n),0,255);
    img.data[i+2]=clamp(171*(1+n-warm),0,255);
    img.data[i+3]=255;
  }
  g.putImageData(img,0,0);
  // Granos y pequeños fragmentos distribuidos de forma no periódica.
  for(let i=0;i<26000;i++){
    const x=rnd()*w,y=rnd()*h,r=.3+rnd()*1.55;
    const dark=rnd()<.58;
    g.fillStyle=dark?`rgba(112,91,62,${.07+rnd()*.15})`:`rgba(255,245,218,${.08+rnd()*.18})`;
    g.beginPath();g.ellipse(x,y,r*1.4,r,rnd()*Math.PI,0,Math.PI*2);g.fill();
  }
}
// Textura de suelo selvático: tierra orgánica, manchas y briznas finas en varias tonalidades.
function jungleGrassAlbedo(g, w, h) {
  const img = g.createImageData(w, h), rnd = mulberry32(91827);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const n = rnd(), broad = Math.sin(x * .047 + Math.sin(y * .031) * 2.1) * .5 + Math.sin(y * .039 + x * .018) * .5;
    const patch = Math.sin(x * .013 + y * .021) * .5 + .5, v = .78 + n * .25 + broad * .075 + patch * .12;
    const i = (y * w + x) * 4;
    img.data[i] = clamp((48 + patch * 15) * v, 0, 255);
    img.data[i + 1] = clamp((88 + patch * 29) * v, 0, 255);
    img.data[i + 2] = clamp((31 + patch * 12) * v, 0, 255);
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  for (let i = 0; i < 18000; i++) {
    const x = rnd() * w, y = rnd() * h, len = 2 + rnd() * 13, hue = rnd(), light = rnd();
    g.strokeStyle = hue < .22 ? `rgba(25,48,17,${.18 + light * .22})` : hue > .82 ? `rgba(133,151,55,${.16 + light * .24})` : `rgba(65,105,31,${.20 + light * .30})`;
    g.lineWidth = .45 + rnd() * 1.25;
    g.beginPath(); g.moveTo(x, y);
    g.quadraticCurveTo(x + (rnd() - .5) * 5, y - len * .55, x + (rnd() - .5) * 9, y - len);
    g.stroke();
  }
  for (let i = 0; i < 950; i++) {
    const x = rnd() * w, y = rnd() * h, r = .5 + rnd() * 2.4;
    g.fillStyle = rnd() < .5 ? 'rgba(38,31,18,.20)' : 'rgba(164,139,75,.16)';
    g.beginPath(); g.ellipse(x, y, r * 1.7, r, rnd() * Math.PI, 0, Math.PI * 2); g.fill();
  }
}

function sandNormal(g,w,h) {
  // Relieve granular isotrópico; elimina las estrías largas y repetidas.
  const H=new Float32Array(w*h),rnd=mulberry32(99173);
  for(let i=0;i<H.length;i++)H[i]=(rnd()-.5)*.9;
  const img=g.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const at=y*w+x;
    const xl=H[y*w+(x+w-1)%w],xr=H[y*w+(x+1)%w];
    const yu=H[((y+h-1)%h)*w+x],yd=H[((y+1)%h)*w+x];
    let nx=(xl-xr)*.72,ny=(yu-yd)*.72,nz=1,l=Math.hypot(nx,ny,nz);
    nx/=l;ny/=l;nz/=l;
    const i=at*4;img.data[i]=(nx*.5+.5)*255;img.data[i+1]=(ny*.5+.5)*255;img.data[i+2]=(nz*.5+.5)*255;img.data[i+3]=255;
  }
  g.putImageData(img,0,0);
}
function barkTex(g, w, h) {
  const rnd = mulberry32(21);
  g.fillStyle = '#7a634c'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) {
    const x = rnd() * w, lw = 1 + rnd() * 2.2;
    g.fillStyle = rnd() < .5 ? `rgba(40,30,22,${.06 + rnd() * .12})` : `rgba(190,170,140,${.05 + rnd() * .10})`;
    g.fillRect(x, 0, lw, h);
  }
  for (let y = 4; y < h; y += 15 + rnd() * 7) {
    g.strokeStyle = 'rgba(38,28,20,.78)'; g.lineWidth = 3 + rnd() * 2;
    g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * .09 + y) * 1.6);
    g.stroke();
    g.strokeStyle = 'rgba(175,155,125,.35)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, y + 4);
    for (let x = 0; x <= w; x += 16) g.lineTo(x, y + 4 + Math.sin(x * .09 + y) * 1.6);
    g.stroke();
  }
}
function frondTex(g, w, h) {
  const rnd = mulberry32(33), cx = w / 2;
  g.clearRect(0, 0, w, h);
  g.strokeStyle = '#6a8a30'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(cx, h); g.lineTo(cx, 4); g.stroke();
  const cols = ['#3b6a20', '#487a26', '#33601e', '#5a8a2f', '#406f22'];
  const N = 64;
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1); if (t < .07) continue;
    const y = h - 14 - t * (h - 26);
    const lp = Math.pow(Math.sin(Math.PI * clamp((t + .04) / 1.04, 0, 1)), .6);
    for (const sd of [-1, 1]) {
      const len = (w * .48) * lp * (.9 + rnd() * .18);
      const ex = cx + sd * len, ey = y - len * (.50 + rnd() * .2);
      g.fillStyle = cols[(rnd() * cols.length) | 0];
      g.beginPath(); g.moveTo(cx, y + 3); g.lineTo(ex, ey); g.lineTo(cx, y - 3); g.closePath(); g.fill();
    }
  }
}
function grassTex(g, w, h) {
  const rnd = mulberry32(44);
  g.clearRect(0, 0, w, h);
  for (let i = 0; i < 20; i++) {
    const bx = 14 + rnd() * (w - 28), top = 10 + rnd() * h * .55, lean = (rnd() - .5) * 46;
    const gr = g.createLinearGradient(0, h, 0, top);
    gr.addColorStop(0, '#3a5a22'); gr.addColorStop(.6, '#7d9a3a'); gr.addColorStop(1, '#c2c273');
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(bx - 3.5, h); g.quadraticCurveTo(bx + lean * .3, h * .55, bx + lean, top); g.quadraticCurveTo(bx + lean * .3 + 2, h * .55, bx + 3.5, h); g.closePath(); g.fill();
  }
}

// Naufragio principal: modelo GLB liviano con texturas integradas.
function createShipwreck(scene, opts = {}) {
  const group = new THREE.Group();
  group.name = 'shipwreck';
  scene.add(group);

  // El escenario puede cargar el naufragio por sí mismo si no recibe un loader externo.
  const loader = opts.gltfLoader || new GLTFLoader();
  const modelUrl = new URL('./shipwreck.glb', import.meta.url).href;

  const x = opts.x ?? 12;
  const z = opts.z ?? (shoreZ(x) + 1.5);
  const targetLength = 12.0;

  loader.load(modelUrl, (gltf) => {
    const model = gltf.scene;
    model.name = 'shipwreck-model';
    // El casco debe verse prácticamente derecho; solo conserva una leve inclinación natural.
    model.rotation.set(opts.pitch ?? 0, opts.yaw ?? 0.35, opts.tiltRoll ?? 0.025);
    model.updateMatrixWorld(true);

    let bounds = new THREE.Box3().setFromObject(model);
    const size = bounds.getSize(new THREE.Vector3());
    const horizontal = Math.max(size.x, size.z);
    if (!Number.isFinite(horizontal) || horizontal < 0.001) {
      console.warn('Naufragio: el modelo no tiene dimensiones válidas.');
      return;
    }

    model.scale.setScalar(targetLength / horizontal);
    bounds = new THREE.Box3().setFromObject(model);
    const center = bounds.getCenter(new THREE.Vector3());
    model.position.x -= center.x;
    model.position.z -= center.z;
    model.updateMatrixWorld(true);
    bounds = new THREE.Box3().setFromObject(model);
    const finalSize = bounds.getSize(new THREE.Vector3());

    model.traverse((obj) => {
      if (!obj.isMesh) return;
      obj.castShadow = true;
      obj.receiveShadow = true;
      // Algunos naufragios descargados incluyen una base enorme de arena.
      // Quitamos solo superficies casi planas y muy anchas para evitar que se superpongan con la playa del juego.
      const meshBounds = new THREE.Box3().setFromObject(obj);
      const meshSize = meshBounds.getSize(new THREE.Vector3());
      if (meshSize.x > 8 && meshSize.z > 8 && meshSize.y < 0.35) {
        obj.visible = false;
        console.info('Naufragio: se ocultó la base plana de arena del modelo.');
      }
    });

    group.position.set(x, terrainH(x, z) - (opts.sink ?? 0.18) - bounds.min.y, z);
    group.add(model);
    group.updateMatrixWorld(true);

    // Volumen de colisión sencillo para impedir atravesar el casco.
    if (Array.isArray(opts.colliders)) {
      opts.colliders.push({
        x, z,
        r: Math.max(1.8, Math.min(finalSize.x, finalSize.z) * 0.42),
        rx: Math.max(2.2, finalSize.x * 0.43),
        rz: Math.max(2.2, finalSize.z * 0.43),
        rock: true,
        bottom: group.position.y + bounds.min.y,
        top: group.position.y + bounds.max.y,
        mesh: model
      });
    }
    console.info('Naufragio cargado:', 'shipwreck.glb');
  }, undefined, (error) => {
    console.error('No se pudo cargar shipwreck.glb desde', modelUrl, error);
  });

  return group;
}



function create(scene, renderer, opts = {}) {
  activeTerrainEdits = Array.isArray(opts.mapData?.terrainEdits) ? opts.mapData.terrainEdits : [];
  const sun = opts.sun || null, hemi = opts.hemi || null;
  const aniso = renderer.capabilities?.getMaxAnisotropy?.() || 4;
  const uTime = { value: 0 };
  const sunDir = (opts.sunDir ? opts.sunDir.clone() : new THREE.Vector3(-.75, .5, -.35)).normalize();

  const fogColor = new THREE.Color().setRGB(.70, .82, .92, THREE.LinearSRGBColorSpace);
  scene.fog = new THREE.FogExp2(fogColor, .0042);
  scene.background = scene.fog.color;
  renderer.toneMappingExposure = .8;
  if (sun) { sun.color.set(0xfff1da); sun.intensity = 3.0; }
  if (hemi) { hemi.color.set(0xbfdcff); hemi.groundColor.set(0xd8c49a); hemi.intensity = .3; }

  const skyUniforms = {
    uTime, uSunDir: { value: sunDir }, uSunCol: { value: new THREE.Vector3(1, .88, .70) },
    uZenith: { value: new THREE.Vector3(.06, .24, .62) }, uHorizon: { value: new THREE.Vector3(.52, .74, .90) },
    fogColor: { value: scene.fog.color }
  };
  const skyMat = new THREE.ShaderMaterial({ uniforms: skyUniforms, vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, depthTest: false, depthWrite: false, fog: false });
  const domeGeo = new THREE.SphereGeometry(1, 32, 16);
  const dome = new THREE.Mesh(domeGeo, skyMat);
  dome.renderOrder = -1000; dome.frustumCulled = false;
  scene.add(dome);

  if (!opts.noEnv) {
    try {
      const pm = new THREE.PMREMGenerator(renderer);
      const envScene = new THREE.Scene();
      const envDome = new THREE.Mesh(domeGeo, skyMat); envDome.frustumCulled = false; envScene.add(envDome);
      scene.environment = pm.fromScene(envScene, 0, .1, 10).texture;
      pm.dispose();
    } catch (e) { console.warn('Beach: no se pudo generar el entorno', e); }
  }

  const SIZE = 700, SEG = 320;
  const tgeo = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG); tgeo.rotateX(-Math.PI / 2);
  const pos = tgeo.attributes.position, col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), h = terrainH(x, z), d = z - shoreZ(x);
    pos.setY(i, h);
    const t = 1.0; // Evita que la arena cambie de tono por parches de color del terreno.
    let r = t, g = t, b = t * .97;
    const uplandNorth = 1 - ss(105, 150, Math.hypot((x - 58) * .92, (z - 126) * .90));
    const uplandWest = 1 - ss(42, 78, Math.hypot((x + 185) * .92, (z - 56) * .88));
    const uplandZone = Math.max(uplandNorth, uplandWest);
    const veg = ss(55, 110, d) * ss(.35, .6, fbm2(x * .02 - 30, z * .02 + 8)) * (1 - uplandZone);
    r *= 1 - .28 * veg; g *= 1 - .10 * veg; b *= 1 - .45 * veg;
    // La montaña conserva la misma arena que la playa; no se mezcla con el material gris de roca.
    // Los granitos y fragmentos minerales se generan en el shader de arena a escala mundial.
    if (h < 0) { const k = .78 + .22 * Math.exp(h * .5); r *= k; g *= k; b *= k * 1.02; }
    col[i * 3] = r; col[i * 3 + 1] = g; col[i * 3 + 2] = b;
  }
  tgeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  tgeo.computeVertexNormals();
  // La misma arena se aplica a toda la isla: escala amplia para que el patrón base no se repita a simple vista.
  const sandMap = makeCanvasTexture(512, 512, sandAlbedo, { aniso }); sandMap.repeat.set(.72, .72);
  const sandNrm = makeCanvasTexture(256, 256, sandNormal, { srgb: false, aniso }); sandNrm.repeat.set(1.45, 1.45);
  const sandMat = new THREE.MeshStandardMaterial({ map: sandMap, normalMap: sandNrm, normalScale: new THREE.Vector2(.7, .7), roughness: .95, metalness: 0, vertexColors: true });
  // Shader sencillo de arena húmeda: evita referencias a máscaras retiradas
  // y mantiene visible la playa con una transición suave junto al mar.
  sandMat.onBeforeCompile = sh => {
    sh.uniforms.uTime = uTime;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSandWorld;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSandWorld=(modelMatrix*vec4(position,1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vSandWorld;uniform float uTime;
        float sandHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
        float sandNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
          return mix(mix(sandHash(i),sandHash(i+vec2(1.,0.)),f.x),
                     mix(sandHash(i+vec2(0.,1.)),sandHash(i+vec2(1.,1.)),f.x),f.y);}
        float sandShore(float x){return -35.+5.*sin(x*.022+1.3)+2.2*sin(x*.07+.4)+1.1*sin(x*.19)+.62*sin(x*.43+2.4)+.28*sin(x*.91+1.1);}
      `)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 sp=vSandWorld.xz;
        float broad=sandNoise(sp*.075+vec2(13.7,4.2));
        float middle=sandNoise(sp*.72+vec2(8.1,21.4));
        float grain=sandNoise(sp*7.2+vec2(31.2,7.8));
        float speck=sandNoise(sp*25.0+vec2(4.7,43.1));
        float pebbleField=sandNoise(sp*15.5+vec2(41.3,19.7));
        float pebbleEdge=smoothstep(.66,.88,pebbleField);
        float fineGrain=sandNoise(sp*72.0+vec2(12.4,63.1));
        float mineral=sandNoise(sp*34.0+vec2(-17.2,29.4));
        float natural=.955+broad*.035+middle*.035+(grain-.5)*.105+(speck-.5)*.085+(fineGrain-.5)*.105;
        // Granos visibles y pequeñas piedritas claras/oscuras, con la misma densidad en playa y ladera.
        natural-=pebbleEdge*.14;
        natural+=(mineral-.5)*.075;
        diffuseColor.rgb*=natural;
        // La humedad depende de la distancia real a la costa, no de la altura del terreno.
        float shoreD=sp.y-sandShore(sp.x);
        float wetNoise=(sandNoise(sp*.31+vec2(uTime*.012,17.))-.5)*1.35;
        float wet=1.-smoothstep(.35+wetNoise,9.5+wetNoise,shoreD);
        diffuseColor.rgb*=mix(1.,.90,wet*.55); // La arena mojada conserva el mismo grano y no se convierte en una franja lisa.
        // Interior: manchas de tierra orgánica y roca expuesta, sin convertir toda la isla en césped.
        float inlandMask=smoothstep(9.,30.,shoreD);
        float soilNoise=sandNoise(sp*.13+vec2(27.4,-18.2));
        float soilMask=inlandMask*smoothstep(.43,.76,soilNoise)*.42;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.275,.18),soilMask);
        float exposedRock=smoothstep(7.5,15.,vSandWorld.y)*inlandMask;
        float rockPattern=sandNoise(sp*.39+vec2(61.,9.));
        float rockMask=exposedRock*smoothstep(.48,.82,rockPattern)*.38;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.39,.385,.35),rockMask);
        // Barro oscuro y húmedo en la zona baja de la cascada y su salida al mar.
        float cascadeMud=exp(-((sp.x-76.)*(sp.x-76.)/155.+(sp.y+23.)*(sp.y+23.)/92.));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.22,.205,.145),cascadeMud*.28);

        // Espuma fragmentada que avanza y retrocede sobre la arena mojada.
        float tide=uTime*.48+sp.x*.045+sin(sp.x*.075)*.7;
        float foamNoise=sandNoise(sp*1.18+vec2(tide,-tide*.41));
        float washCenter=2.0+1.65*sin(tide);
        float foamEdge=shoreD-(washCenter+wetNoise*.85);
        float foamBand=1.-smoothstep(.10,1.25,abs(foamEdge+(foamNoise-.5)*1.8));
        float foamBreak=smoothstep(.32,.68,foamNoise);
        float lace=sandNoise(sp*3.5+vec2(-tide*.8,sp.x*.018));
        float foamThreads=1.-smoothstep(.12,.72,sandNoise(sp*6.8+vec2(tide*.7,11.)));
        float foam=clamp(foamBand*foamBreak*mix(.65,1.,lace)+foamBand*foamThreads*.32,0.,.98);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.94,.97,.96),foam*.98);
      `)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor=mix(roughnessFactor,.90,wet*.65); // Mantiene rugosidad granular también junto al agua.
        roughnessFactor=mix(roughnessFactor,.82,foam);`);
  };
  const terrain = new THREE.Mesh(tgeo, sandMat);
  terrain.receiveShadow = true; // Permite que palmeras, árboles y rocas proyecten sombras suaves sobre el suelo.
  terrain.castShadow = false; // La malla extensa no proyecta sombras: mejora el rendimiento.
  scene.add(terrain);

  // No se crea una segunda capa de arena en la orilla.
  // El terreno principal ya tiene la arena granulada; una malla superpuesta
  // provocaba que la superficie lisa tapara visualmente esa textura.

  const waterGeo = new THREE.PlaneGeometry(6000, 6000, 512, 512); waterGeo.rotateX(-Math.PI / 2);
  const waterMat = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
      uTime: { value: 0 }, uSunDir: { value: sunDir }, uSunCol: { value: new THREE.Vector3(1, .88, .70) },
      uZenith: { value: new THREE.Vector3(.06, .24, .62) }, uHorizon: { value: new THREE.Vector3(.52, .74, .90) }
    }]),
    vertexShader: WATER_VERT, fragmentShader: WATER_FRAG, transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide
  });
  waterMat.uniforms.uTime = uTime;
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.frustumCulled = false; water.renderOrder = 2;
  scene.add(water);

  // Los reflejos por raycasting se desactivan: intersectar toda la escena causaba tirones.

  const trunkTex = makeCanvasTexture(128, 512, barkTex, { aniso });
  const frondTexture = makeCanvasTexture(256, 512, frondTex, { aniso, repeat: false });
  const swayCommon = '\nuniform float uTime;';
  const trunkMat = new THREE.MeshStandardMaterial({ map: trunkTex, bumpMap: trunkTex, bumpScale: 1.5, roughness: .92, side: THREE.DoubleSide });
  trunkMat.onBeforeCompile = sh => {
    sh.uniforms.uTime = uTime;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>' + swayCommon)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float swT=pow(max(position.y,0.)/9.,2.);
        float swP=uTime*.9+instanceMatrix[3].x*.21+instanceMatrix[3].z*.17;
        transformed.x+=sin(swP)*.05*swT;transformed.z+=cos(swP*.8)*.03*swT;`);
  };
  const frondMat = new THREE.MeshStandardMaterial({ map: frondTexture, alphaTest: .35, roughness: .62, side: THREE.DoubleSide, emissive: 0x0a1f08, emissiveIntensity: .5 });
  frondMat.onBeforeCompile = sh => {
    sh.uniforms.uTime = uTime;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>' + swayCommon)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float swT=pow(max(position.y,0.)/9.,2.);
        float swP=uTime*.9+instanceMatrix[3].x*.21+instanceMatrix[3].z*.17;
        transformed.x+=sin(swP)*.05*swT;transformed.z+=cos(swP*.8)*.03*swT;
        float tipw=uv.y*uv.y;
        transformed+=vec3(sin(swP*2.3+position.x*3.)*.10,sin(swP*1.9+position.z*2.)*.12,cos(swP*2.1+position.y)*.09)*tipw;`);
  };
  const colliders = [];
  const rockMeshes = [];
  const wreckWalkableMeshes = [];
  const shipwreckGroup = createShipwreck(scene, {
    x: 12,
    z: shoreZ(12) + 1.5,
    yaw: 0.35,
    tiltRoll: 0.025,
    pitch: 0,
    sink: 0.18,
    scale: 1.0,
    walkableMeshes: wreckWalkableMeshes,
    colliders,
    gltfLoader: opts.gltfLoader || null,
  });

  const rockRaycaster = new THREE.Raycaster();
  const rockRayOrigin = new THREE.Vector3();
  const rockRayDown = new THREE.Vector3(0,-1,0);
  const rockSideRaycaster = new THREE.Raycaster();
  const rockMoveOrigin = new THREE.Vector3(), rockMoveDir = new THREE.Vector3();
  const harvestPalms = [];
  const terrainUp = new THREE.Vector3(0, 1, 0);
  function terrainNormalAt(x, z) {
    const e = .32;
    const dx = (terrainH(x + e, z) - terrainH(x - e, z)) / (2 * e);
    const dz = (terrainH(x, z + e) - terrainH(x, z - e)) / (2 * e);
    return new THREE.Vector3(-dx, 1, -dz).normalize();
  }

  const rockGeo = new THREE.DodecahedronGeometry(1, 2);
  const rockPos = rockGeo.attributes.position;
  for (let i = 0; i < rockPos.count; i++) {
    const x = rockPos.getX(i), y = rockPos.getY(i), z = rockPos.getZ(i);
    const n = .88 + .10 * Math.sin(x * 8.7 + y * 4.1) * Math.cos(z * 7.3 - y * 5.2)
      + .045 * Math.sin((x + z) * 19.);
    rockPos.setXYZ(i, x * n, y * n, z * n);
  }
  rockGeo.computeVertexNormals();
  const rockCanvas=document.createElement('canvas');rockCanvas.width=rockCanvas.height=512;const rctx=rockCanvas.getContext('2d');
  rctx.fillStyle='#77766e';rctx.fillRect(0,0,512,512);
  for(let i=0;i<26000;i++){const x=rockRandSafe(i,17)*512,y=rockRandSafe(i,31)*512,a=.025+rockRandSafe(i,47)*.17;rctx.fillStyle=rockRandSafe(i,61)>.52?`rgba(224,218,197,${a})`:`rgba(25,35,34,${a})`;rctx.beginPath();rctx.arc(x,y,.3+rockRandSafe(i,73)*2.4,0,Math.PI*2);rctx.fill();}
  for(let i=0;i<95;i++){const x=rockRandSafe(i,83)*512,y=rockRandSafe(i,97)*512;rctx.strokeStyle=`rgba(42,49,45,${.06+rockRandSafe(i,101)*.12})`;rctx.lineWidth=1+rockRandSafe(i,109)*4;rctx.beginPath();rctx.moveTo(x,y);rctx.bezierCurveTo(x+25,y-18,x-18,y+30,x+45,y+55);rctx.stroke();}
  const rockTex=new THREE.CanvasTexture(rockCanvas);rockTex.colorSpace=THREE.SRGBColorSpace;rockTex.wrapS=rockTex.wrapT=THREE.RepeatWrapping;rockTex.repeat.set(1.4,1.2);rockTex.anisotropy= Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const rockBump=new THREE.CanvasTexture(rockCanvas);rockBump.wrapS=rockBump.wrapT=THREE.RepeatWrapping;rockBump.repeat.copy(rockTex.repeat);
  const rockMat = new THREE.MeshStandardMaterial({ map:rockTex, bumpMap:rockBump, bumpScale:.075, color:0xb1afa4, roughness:.91, metalness:.01 });
  const wetRockMat = new THREE.MeshStandardMaterial({ map:rockTex, bumpMap:rockBump, bumpScale:.055, color:0x727e7d, roughness:.24, metalness:.035, envMapIntensity:1.1 });

  // CASCADA NUEVA: una ensenada del propio mar sobre una terraza natural elevada.
  // La geometría del terreno se define en waterfallTerrainDeltaAt y también alimenta las colisiones.
  const waterfallGroup = new THREE.Group();
  waterfallGroup.name = 'coastal-terrace-waterfall';
  waterfallGroup.userData.mapIcon='💧';
  waterfallGroup.userData.mapLabel='Cascada';
  waterfallGroup.userData.mapPosition={x:76,z:-23};
  scene.add(waterfallGroup);

  const waterfallX=76, lipZ=-20.25, poolX=76, poolZ=-23.0;
  const seaLevelTop=6.65;
  const poolY=.045; // la poza coincide con el nivel del mar inferior.
  const fallTop=seaLevelTop, fallBottom=poolY+.18;
  const cliffW=10.8, cliffCols=28, cliffRows=18, cliffPos=[], cliffUv=[], cliffIdx=[];
  for(let j=0;j<=cliffRows;j++){
    const v=j/cliffRows;
    for(let i=0;i<=cliffCols;i++){
      const u=i/cliffCols, x=waterfallX+(u-.5)*cliffW;
      const edge=Math.abs(u-.5)*2;
      const y=THREE.MathUtils.lerp(fallBottom-.12,fallTop,v)
        +Math.sin(u*13.0+j*1.7)*.10+Math.sin(u*27.0-j*2.1)*.045;
      const z=lipZ+edge*.34+Math.sin(u*9.0+j*1.4)*.10;
      cliffPos.push(x,y,z);cliffUv.push(u,v);
    }
  }
  for(let j=0;j<cliffRows;j++)for(let i=0;i<cliffCols;i++){
    const a=j*(cliffCols+1)+i,b=a+cliffCols+1;
    cliffIdx.push(a,b,a+1,a+1,b,b+1);
  }
  const cliffGeo=new THREE.BufferGeometry();
  cliffGeo.setAttribute('position',new THREE.Float32BufferAttribute(cliffPos,3));
  cliffGeo.setAttribute('uv',new THREE.Float32BufferAttribute(cliffUv,2));
  cliffGeo.setIndex(cliffIdx);cliffGeo.computeVertexNormals();
  const cliff=new THREE.Mesh(cliffGeo,sandMat);
  cliff.name='waterfall-eroded-sand-cliff';cliff.castShadow=true;cliff.receiveShadow=true;
  waterfallGroup.add(cliff);

  // Ensenada superior con la MISMA malla/material animado del océano.
  // La forma se estrecha naturalmente hacia el labio de la cascada.
  const inletShape=new THREE.Shape();
  inletShape.moveTo(69,5.0);
  inletShape.bezierCurveTo(65,9.0,67,16.0,72,18.2);
  inletShape.bezierCurveTo(77,20.0,84,17.0,85,11.0);
  inletShape.bezierCurveTo(86,7.0,83,3.0,81,0.5);
  inletShape.bezierCurveTo(79,2.0,79,7.0,80,11.0);
  inletShape.lineTo(79,20.25);
  inletShape.lineTo(73,20.25);
  inletShape.lineTo(72,11.0);
  inletShape.bezierCurveTo(72,7.0,73,3.0,71,1.0);
  inletShape.bezierCurveTo(69,2.5,68,3.5,69,5.0);
  // ShapeGeometry usa X/Y; al rotarla -90°, su Y pasa a Z negativo.
  const inletGeo=new THREE.ShapeGeometry(inletShape,64);
  inletGeo.rotateX(-Math.PI/2);
  const raisedSeaMat=waterMat.clone();
  raisedSeaMat.uniforms.uTime=uTime;
  const raisedSea=new THREE.Mesh(inletGeo,raisedSeaMat);
  raisedSea.name='elevated-ocean-cove';
  raisedSea.position.set(0,seaLevelTop,0);
  raisedSea.renderOrder=3;raisedSea.frustumCulled=false;
  waterfallGroup.add(raisedSea);

  // Salida baja que conecta la poza con el océano normal, a nivel del mar.
  const outletShape=new THREE.Shape();
  outletShape.moveTo(73.8,24.0);
  outletShape.bezierCurveTo(73.0,27.0,73.0,32.0,73.2,36.0);
  outletShape.lineTo(78.8,36.0);
  outletShape.bezierCurveTo(79.0,32.0,79.0,27.0,78.2,24.0);
  outletShape.closePath();
  const outletGeo=new THREE.ShapeGeometry(outletShape,24);
  outletGeo.rotateX(-Math.PI/2);
  const outletSea=new THREE.Mesh(outletGeo,waterMat);
  outletSea.name='waterfall-outlet-to-ocean';
  outletSea.position.set(0,.035,0);
  outletSea.renderOrder=3;outletSea.frustumCulled=false;
  waterfallGroup.add(outletSea);

  // Labio húmedo y espuma en el punto exacto donde el mar abandona la terraza.
  const lipFoam=new THREE.Mesh(new THREE.TorusGeometry(3.5,.095,7,64),
    new THREE.MeshBasicMaterial({color:0xeaffff,transparent:true,opacity:.68,depthWrite:false}));
  lipFoam.rotation.x=Math.PI/2;
  lipFoam.position.set(waterfallX,seaLevelTop-.025,lipZ+.04);
  lipFoam.scale.set(1.32,.52,1);waterfallGroup.add(lipFoam);

  // Caída vertical diferenciada del agua horizontal.
  const fallGeo=new THREE.PlaneGeometry(5.8,Math.max(2,fallTop-fallBottom),28,52);
  const fallMat=new THREE.ShaderMaterial({
    uniforms:{uTime:{value:0}},
    vertexShader:`uniform float uTime;varying vec2 vUv;
      void main(){vUv=uv;vec3 p=position;
        p.x+=sin(uv.y*19.0-uTime*2.8)*.075+sin(uv.y*41.0-uTime*3.6)*.025;
        p.z+=sin(uv.y*14.0-uTime*2.4)*.045;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}`,
    fragmentShader:`uniform float uTime;varying vec2 vUv;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
      void main(){
        float n=noise(vec2(vUv.x*12.0+sin(vUv.y*7.0-uTime)*.4,vUv.y*32.0-uTime*4.8));
        float streak=smoothstep(.20,.82,n)*.42;
        float edge=smoothstep(0.0,.06,vUv.x)*(1.0-smoothstep(.94,1.0,vUv.x));
        float strands=.5+.5*sin(vUv.x*95.0+sin(vUv.y*10.0-uTime*2.2)*3.0);
        float alpha=(.60+streak+strands*.13)*edge;
        vec3 c=mix(vec3(.08,.43,.52),vec3(.88,.99,1.0),clamp(streak+strands*.26,0.0,.95));
        gl_FragColor=vec4(c,alpha);
      }`,
    transparent:true,depthWrite:false,side:THREE.DoubleSide
  });
  const fallSheet=new THREE.Mesh(fallGeo,fallMat);
  fallSheet.name='waterfall-vertical-flow';
  fallSheet.position.set(waterfallX,(fallTop+fallBottom)*.5,lipZ-.22);
  waterfallGroup.add(fallSheet);

  // Poza de impacto inferior, con remolino y espuma.
  const poolMat=new THREE.ShaderMaterial({
    uniforms:{uTime:{value:0}},
    vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader:`uniform float uTime;varying vec2 vUv;
      void main(){vec2 p=(vUv-.5)*2.0;float r=length(p);
        float ripple=sin(r*35.0-uTime*3.5)+.3*sin(r*61.0-uTime*4.8);
        float foam=(1.0-smoothstep(.10,.34,r))*.55;
        float edge=1.0-smoothstep(.84,1.0,r);
        vec3 c=mix(vec3(.018,.20,.27),vec3(.10,.52,.61),.52+.20*ripple);
        c=mix(c,vec3(.86,.98,.97),foam);
        gl_FragColor=vec4(c,edge*.88);
      }`,
    transparent:true,depthWrite:false,side:THREE.DoubleSide
  });
  const pool=new THREE.Mesh(new THREE.CircleGeometry(1,72),poolMat);
  pool.name='waterfall-impact-pool';pool.rotation.x=-Math.PI/2;
  pool.position.set(poolX,poolY,poolZ);pool.scale.set(5.7,4.25,1);
  waterfallGroup.add(pool);

  const impactRing=new THREE.Mesh(new THREE.TorusGeometry(1.55,.085,7,56),
    new THREE.MeshBasicMaterial({color:0xeaffff,transparent:true,opacity:.72,depthWrite:false}));
  impactRing.rotation.x=Math.PI/2;
  impactRing.position.set(poolX,poolY+.10,poolZ+.25);waterfallGroup.add(impactRing);

  const sprayCount=88,sprayPositions=new Float32Array(sprayCount*3),sprayGeo=new THREE.BufferGeometry();
  sprayGeo.setAttribute('position',new THREE.BufferAttribute(sprayPositions,3));
  const sprayMat=new THREE.PointsMaterial({color:0xe7ffff,size:.15,transparent:true,opacity:.72,depthWrite:false,sizeAttenuation:true});
  const spray=new THREE.Points(sprayGeo,sprayMat);
  spray.name='waterfall-base-mist';waterfallGroup.add(spray);

  function updateWaterfall(time){
    fallMat.uniforms.uTime.value=time;poolMat.uniforms.uTime.value=time;
    const p=sprayGeo.attributes.position.array;
    for(let i=0;i<sprayCount;i++){
      const phase=(time*.72+i/sprayCount)%1,a=i*2.399963;
      const radius=.35+phase*2.8;
      p[i*3]=poolX+Math.cos(a+time*.22)*radius;
      p[i*3+1]=poolY+.16+Math.sin(phase*Math.PI)*1.45;
      p[i*3+2]=poolZ+.25+Math.sin(a+time*.22)*radius*.58;
    }
    sprayGeo.attributes.position.needsUpdate=true;
    const pulse=1+.10*Math.sin(time*2.1);
    impactRing.scale.set(pulse,pulse,pulse);
    impactRing.material.opacity=.52+.18*Math.sin(time*2.6);
  }
  waterfallGroup.userData.update=updateWaterfall;
  updateWaterfall(0);

  // Motas de polvo iluminadas y pequeñas hojas que flotan con la brisa.
  const airCount=54,leafAirCount=16;
  const airPositions=new Float32Array(airCount*3),leafAirPositions=new Float32Array(leafAirCount*3);
  const airPhases=Array.from({length:airCount},(_,i)=>i*2.399963);
  const leafPhases=Array.from({length:leafAirCount},(_,i)=>i*2.17+.4);
  const airGeo=new THREE.BufferGeometry();airGeo.setAttribute('position',new THREE.BufferAttribute(airPositions,3));
  const airMat=new THREE.PointsMaterial({color:0xffe8bd,size:.075,transparent:true,opacity:.34,depthWrite:false,sizeAttenuation:true});
  const airMotes=new THREE.Points(airGeo,airMat);airMotes.name='sunlit-air-dust';airMotes.frustumCulled=false;scene.add(airMotes);
  const leafAirGeo=new THREE.BufferGeometry();leafAirGeo.setAttribute('position',new THREE.BufferAttribute(leafAirPositions,3));
  const leafAirMat=new THREE.PointsMaterial({color:0x9eae69,size:.13,transparent:true,opacity:.46,depthWrite:false,sizeAttenuation:true});
  const leafAir=new THREE.Points(leafAirGeo,leafAirMat);leafAir.name='floating-leaf-specks';leafAir.frustumCulled=false;scene.add(leafAir);
  function updateAmbientAir(playerPos,time){
    for(let i=0;i<airCount;i++){
      const a=airPhases[i],r=5+(i%7)*2.15,drift=time*(.10+(i%5)*.012);
      airPositions[i*3]=playerPos.x+Math.sin(a+drift)*r;
      airPositions[i*3+1]=playerPos.y+1.0+(i%9)*.48+Math.sin(time*.55+a)*.32;
      airPositions[i*3+2]=playerPos.z+Math.cos(a+drift*.83)*r;
    }
    for(let i=0;i<leafAirCount;i++){
      const a=leafPhases[i],r=7+(i%4)*3.0,drift=time*(.16+(i%3)*.025);
      leafAirPositions[i*3]=playerPos.x+Math.sin(a+drift)*r;
      leafAirPositions[i*3+1]=playerPos.y+1.4+(i%5)*.62+Math.sin(time*.38+a)*.5;
      leafAirPositions[i*3+2]=playerPos.z+Math.cos(a+drift*.72)*r;
    }
    airGeo.attributes.position.needsUpdate=true;leafAirGeo.attributes.position.needsUpdate=true;
    airMotes.visible=playerPos.y>-.8;leafAir.visible=playerPos.y>-.8;
  }
  updateAmbientAir({x:0,y:2,z:0},0);

  const rockRand = mulberry32(84321);
  const rockGroups = [
    { x: -112, count: 13, spread: 13 }, { x: -62, count: 9, spread: 9 },
    { x: 34, count: 12, spread: 12 }, { x: 91, count: 15, spread: 15 },
    { x: 132, count: 8, spread: 9 }
  ];
  for (const group of rockGroups) {
    for (let i = 0; i < group.count; i++) {
      const x = group.x + (rockRand() - .5) * group.spread * 2;
      const d = -2.8 + rockRand() * 8.5;
      const z = shoreZ(x) + d;
      const sx = .65 + rockRand() * 2.15, sy = .45 + rockRand() * 1.25, sz = .7 + rockRand() * 1.9;
      const submerged = d < 1.0;
      const rock = new THREE.Mesh(rockGeo, submerged ? wetRockMat : rockMat);
      rock.position.set(x, terrainH(x, z) - sy * (.22 + rockRand() * .22), z);
      rock.scale.set(sx, sy, sz);
      rock.rotation.set((rockRand() - .5) * .32, rockRand() * Math.PI * 2, (rockRand() - .5) * .3);
      rock.castShadow = true; rock.receiveShadow = true;
      scene.add(rock);
      rock.updateMatrixWorld(true);
      rockMeshes.push(rock);
      if (Math.max(sx,sz) > .95 && d > -4.8) colliders.push({ x, z, r: Math.max(.48, Math.min(sx,sz) * .62), rx: sx * .76, rz: sz * .76, rock: true, bottom: rock.position.y-sy, top: rock.position.y + sy, mesh: rock });
    }
  }

  // --- BIOMAS Y LUGARES DIFERENCIADOS DE LA ISLA ---
  // Los árboles y palmeras grandes siguen siendo colocación manual desde el editor.
  // Aquí solo se añaden elementos de bajo coste, senderos y puntos de referencia.
  const biomeGroup = new THREE.Group();
  biomeGroup.name = 'island-biome-landmarks';
  scene.add(biomeGroup);

  const trailMat = new THREE.MeshStandardMaterial({ color:0x66503a, roughness:1, polygonOffset:true, polygonOffsetFactor:-1 });
  function addTerrainTrail(points, width, name) {
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(p[0],0,p[1])));
    const steps = 100, positions = [], indices = [];
    for(let i=0;i<=steps;i++){
      const t=i/steps, p=curve.getPoint(t), tangent=curve.getTangent(t).normalize();
      const side=new THREE.Vector3(-tangent.z,0,tangent.x).normalize();
      for(const sign of [-1,1]){
        const x=p.x+side.x*width*.5*sign, z=p.z+side.z*width*.5*sign;
        positions.push(x,terrainH(x,z)+.055,z);
      }
      if(i<steps){const a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geo.setIndex(indices);geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,trailMat);mesh.name=name;mesh.frustumCulled=false;
    biomeGroup.add(mesh);
  }

  // Sendero principal: bahía -> selva -> meseta de ruinas.
  addTerrainTrail([[10,-31],[1,-12],[-18,5],[-42,24],[-68,43],[-54,65],[-20,84],[18,105],[58,126]],2.15,'trail-bay-jungle-ruins');
  // Ramal hacia el mirador occidental y otro hacia la cascada oriental.
  addTerrainTrail([[-68,43],[-91,48],[-112,58],[-124,73]],1.8,'trail-western-wind-lookout');
  addTerrainTrail([[58,126],[83,103],[105,77],[112,44],[93,10],[76,-17]],1.85,'trail-eastern-waterfall');

  // Playa principal: pequeño campamento de deriva, separado del barco naufragado.
  const driftwoodMat=new THREE.MeshStandardMaterial({color:0x705039,roughness:.96});
  const campX=-12,campZ=shoreZ(-12)+5,campY=terrainH(campX,campZ);
  const logGeo=new THREE.CylinderGeometry(.16,.22,1,7);
  for(let i=0;i<3;i++){
    const log=new THREE.Mesh(logGeo,driftwoodMat);
    log.position.set(campX+(i-1)*1.05,campY+.22,campZ+(i===1?1.05:-.45));
    log.rotation.set(.04,(i-1)*.12,Math.PI/2+(i-1)*.045);
    log.scale.set(1,2.5,.9);log.castShadow=true;log.receiveShadow=true;
    biomeGroup.add(log);
    colliders.push({x:log.position.x,z:log.position.z,r:.48,rx:1.35,rz:.34,bottom:campY,top:campY+.48,biomeProp:true});
  }
  const campStoneMat=new THREE.MeshStandardMaterial({color:0x77776d,roughness:1});
  for(let i=0;i<7;i++){
    const a=i/7*Math.PI*2,rad=1.05;
    const stone=new THREE.Mesh(new THREE.DodecahedronGeometry(.25,0),campStoneMat);
    stone.position.set(campX+Math.cos(a)*rad,campY+.16,campZ+Math.sin(a)*rad);
    stone.scale.set(1,.7,.85);stone.castShadow=true;biomeGroup.add(stone);
    colliders.push({x:stone.position.x,z:stone.position.z,r:.27,rx:.28,rz:.28,bottom:campY,top:campY+.35,biomeProp:true});
  }

  // Selva centro-oeste: helechos bajos y raíces visibles. No se genera césped ni árboles automáticos.
  const fernMat=new THREE.MeshStandardMaterial({color:0x426b36,roughness:.95,side:THREE.DoubleSide});
  const fernGeo=new THREE.ConeGeometry(.105,1.0,5,1);
  const fernCount=84, fernInstances=new THREE.InstancedMesh(fernGeo,fernMat,fernCount);
  const fernDummy=new THREE.Object3D(), fernRand=mulberry32(61427);
  let fernPlaced=0, fernTries=0;
  while(fernPlaced<fernCount && fernTries<fernCount*12){
    fernTries++;
    const x=-112+fernRand()*92,z=20+fernRand()*76;
    if(Math.hypot(x+48,z-(shoreZ(-48)+2.2))<17)continue;
    if(Math.hypot(terrainH(x+1,z)-terrainH(x-1,z),terrainH(x,z+1)-terrainH(x,z-1))>2.2)continue;
    const y=terrainH(x,z);
    fernDummy.position.set(x,y+.34,z);
    fernDummy.rotation.set((fernRand()-.5)*.28,fernRand()*Math.PI*2,(fernRand()-.5)*.28);
    fernDummy.scale.set(.72+fernRand()*.5,.55+fernRand()*.6,.72+fernRand()*.5);
    fernDummy.updateMatrix();fernInstances.setMatrixAt(fernPlaced++,fernDummy.matrix);
  }
  fernInstances.count=fernPlaced;fernInstances.castShadow=true;fernInstances.receiveShadow=true;
  fernInstances.frustumCulled=false;biomeGroup.add(fernInstances);

  // Acantilado occidental: afloramientos rocosos escalonados y un mirador sencillo.
  const cliffRand=mulberry32(88913);
  const lookoutX=-123,lookoutZ=72,lookoutY=terrainH(lookoutX,lookoutZ);
  for(let i=0;i<15;i++){
    const x=-139+cliffRand()*25,z=28+cliffRand()*82;
    const slope=Math.hypot(terrainH(x+1,z)-terrainH(x-1,z),terrainH(x,z+1)-terrainH(x,z-1));
    if(slope>3.2)continue;
    const sx=1.4+cliffRand()*2.4,sy=1.0+cliffRand()*2.1,sz=1.5+cliffRand()*2.5;
    const rock=new THREE.Mesh(rockGeo,rockMat);
    rock.position.set(x,terrainH(x,z)-sy*.12,z);rock.scale.set(sx,sy,sz);
    rock.rotation.set((cliffRand()-.5)*.3,cliffRand()*Math.PI*2,(cliffRand()-.5)*.25);
    rock.castShadow=true;rock.receiveShadow=true;biomeGroup.add(rock);rock.updateMatrixWorld(true);rockMeshes.push(rock);
    colliders.push({x,z,r:Math.max(.7,Math.min(sx,sz)*.62),rx:sx*.78,rz:sz*.78,bottom:rock.position.y-sy,top:rock.position.y+sy,rock:true,biomeProp:true,mesh:rock});
  }
  const lookoutStone=new THREE.Mesh(new THREE.CylinderGeometry(1.5,1.9,.42,7),wetRockMat);
  lookoutStone.position.set(lookoutX,lookoutY+.21,lookoutZ);lookoutStone.castShadow=true;lookoutStone.receiveShadow=true;
  biomeGroup.add(lookoutStone);
  colliders.push({x:lookoutX,z:lookoutZ,r:1.45,rx:1.55,rz:1.55,bottom:lookoutY,top:lookoutY+.5,biomeProp:true});

  // Meseta alta: pequeño conjunto de ruinas antiguas, de piedra erosionada.
  const ruinGroup=new THREE.Group();ruinGroup.name='ancient-ruins-high-plateau';
  ruinGroup.userData.mapIcon='🏛️';ruinGroup.userData.mapLabel='Ruinas';
  ruinGroup.userData.mapPosition={x:58,z:126};
  biomeGroup.add(ruinGroup);
  const ruinX=58,ruinZ=126,ruinBase=terrainH(ruinX,ruinZ);
  const ruinStoneMat=new THREE.MeshStandardMaterial({color:0x77796c,roughness:.98});
  const mossMat=new THREE.MeshStandardMaterial({color:0x435d39,roughness:1});
  const pillarGeo=new THREE.CylinderGeometry(.42,.58,3.4,7,1);
  const pillarSpots=[[-3.2,-2.2],[3.2,-2.2],[-3.2,2.2],[3.2,2.2]];
  for(let i=0;i<pillarSpots.length;i++){
    const [ox,oz]=pillarSpots[i],x=ruinX+ox,z=ruinZ+oz,y=terrainH(x,z);
    const pillar=new THREE.Mesh(pillarGeo,ruinStoneMat);
    pillar.position.set(x,y+1.7,z);pillar.rotation.z=(i%2?-.035:.025);
    pillar.castShadow=true;pillar.receiveShadow=true;ruinGroup.add(pillar);
    colliders.push({x,z,r:.58,rx:.62,rz:.62,bottom:y,top:y+3.5,biomeProp:true});
    const moss=new THREE.Mesh(new THREE.BoxGeometry(.16,.75,.62),mossMat);
    moss.position.set(x+.43,y+1.0,z-.08);moss.rotation.z=.12;ruinGroup.add(moss);
  }
  const lintel=new THREE.Mesh(new THREE.BoxGeometry(7.3,.58,.9),ruinStoneMat);
  lintel.position.set(ruinX,ruinBase+3.48,ruinZ-2.2);lintel.castShadow=true;lintel.receiveShadow=true;ruinGroup.add(lintel);
  const brokenLintel=new THREE.Mesh(new THREE.BoxGeometry(3.8,.42,.82),ruinStoneMat);
  brokenLintel.position.set(ruinX+1.7,terrainH(ruinX+1.7,ruinZ+2.2)+.55,ruinZ+2.2);
  brokenLintel.rotation.z=.18;brokenLintel.rotation.y=.12;ruinGroup.add(brokenLintel);
  colliders.push({x:ruinX,z:ruinZ-2.2,r:3.8,rx:3.8,rz:.55,bottom:ruinBase+3.0,top:ruinBase+4.0,biomeProp:true});

  // La poza/cascada existente conserva su geometría y animación; añadimos rocas húmedas
  // alrededor de la orilla, sin invadir el canal ni la superficie de baño.
  const fallsRand=mulberry32(57221);
  for(let i=0;i<9;i++){
    const a=i/9*Math.PI*2,rx=6.5+fallsRand()*1.0,rz=4.8+fallsRand()*.8;
    const x=76+Math.cos(a)*rx,z=-23+Math.sin(a)*rz;
    const sy=.35+fallsRand()*.42,sx=.75+fallsRand()*.75,sz=.8+fallsRand()*.7;
    const rock=new THREE.Mesh(rockGeo,wetRockMat);
    rock.position.set(x,terrainH(x,z)-sy*.12,z);rock.scale.set(sx,sy,sz);
    rock.rotation.set((fallsRand()-.5)*.25,fallsRand()*Math.PI*2,(fallsRand()-.5)*.2);
    rock.castShadow=true;rock.receiveShadow=true;biomeGroup.add(rock);rock.updateMatrixWorld(true);rockMeshes.push(rock);
    colliders.push({x,z,r:Math.max(.48,Math.min(sx,sz)*.62),rx:sx*.75,rz:sz*.75,bottom:rock.position.y-sy,top:rock.position.y+sy,rock:true,biomeProp:true,mesh:rock});
  }

  // La cueva existente en la costa suroeste se conserva intacta como gruta de exploración.


  // --- REFUERZO VISUAL DE LOS CUATRO BIOMAS ---
  // Geometría ligera: sin palmeras ni árboles altos automáticos.
  const shoreRockMat2=new THREE.MeshStandardMaterial({color:0x77766c,roughness:.98});
  const oldWoodMat2=new THREE.MeshStandardMaterial({color:0x60432f,roughness:.96});
  const leafMatA=new THREE.MeshStandardMaterial({color:0x294f2c,roughness:.96,side:THREE.DoubleSide});
  const leafMatB=new THREE.MeshStandardMaterial({color:0x47753a,roughness:.96,side:THREE.DoubleSide});
  const leafMatC=new THREE.MeshStandardMaterial({color:0x718b49,roughness:.98,side:THREE.DoubleSide});

  // BAHÍA: muelle roto, tablones y rocas erosionadas en los extremos de la playa.
  const pierX=17,pierZ=shoreZ(pierX)-1.2;
  const pierDeckMat=new THREE.MeshStandardMaterial({color:0x72563b,roughness:1});
  for(let row=0;row<7;row++){
    const z=pierZ-row*1.55,y=Math.max(.08,terrainH(pierX,z)+.22);
    const plank=new THREE.Mesh(new THREE.BoxGeometry(3.5,.22,1.42),pierDeckMat);
    plank.position.set(pierX+(row>4?(row-4)*.2:0),y,z);plank.rotation.y=row%2?-.025:.018;
    plank.castShadow=true;plank.receiveShadow=true;biomeGroup.add(plank);
  }
  for(const side of [-1,1])for(let row=0;row<4;row++){
    const x=pierX+side*1.38,z=pierZ-row*2.25;
    const post=new THREE.Mesh(new THREE.CylinderGeometry(.16,.22,1.7,6),oldWoodMat2);
    post.position.set(x,Math.max(-.1,terrainH(x,z))+.4,z);post.castShadow=true;biomeGroup.add(post);
    colliders.push({x,z,r:.25,rx:.26,rz:.26,bottom:post.position.y-.86,top:post.position.y+.86,biomeProp:true});
  }
  for(let n=0;n<5;n++){
    const x=pierX+(n-2)*.78,z=pierZ-11-(n%2)*.6;
    const plank=new THREE.Mesh(new THREE.BoxGeometry(.68,.18,2.7),oldWoodMat2);
    plank.position.set(x,Math.max(.12,terrainH(x,z)+.18),z);plank.rotation.y=(n-2)*.12;plank.rotation.z=n%2?-.08:.05;
    plank.castShadow=true;biomeGroup.add(plank);
  }
  for(let n=0;n<24;n++){
    const side=n%2?1:-1,x=side*(25+(n*17)%24),z=shoreZ(x)+1.4+(n*13)%10;
    const sx=1.2+(n%4)*.42,sy=.6+(n%3)*.34,sz=1.1+(n%5)*.35;
    const b=new THREE.Mesh(new THREE.DodecahedronGeometry(1,1),shoreRockMat2);
    b.position.set(x,terrainH(x,z)+sy*.25,z);b.scale.set(sx,sy,sz);b.rotation.set(.08*(n%3),n*.71,.06*(n%4));
    b.castShadow=true;b.receiveShadow=true;biomeGroup.add(b);
    colliders.push({x,z,r:Math.max(.55,Math.min(sx,sz)*.58),rx:sx*.72,rz:sz*.72,bottom:b.position.y-sy,top:b.position.y+sy,biomeProp:true});
  }

  // SELVA: sotobosque tropical denso por capas; helechos, arbustos y hojas anchas.
  const jungleBoostRand=mulberry32(981273),jungleCone=new THREE.ConeGeometry(1,1,6,1);
  const jungleLayers=[{count:190,h:1.0,w:.9,mat:leafMatA},{count:150,h:1.55,w:1.2,mat:leafMatB},{count:82,h:2.0,w:1.35,mat:leafMatC}];
  for(const cfg of jungleLayers){
    const inst=new THREE.InstancedMesh(jungleCone,cfg.mat,cfg.count),dmy=new THREE.Object3D();let placed=0,tries=0;
    while(placed<cfg.count&&tries<cfg.count*18){
      tries++;const x=-111+jungleBoostRand()*92,z=24+jungleBoostRand()*83;
      if(Math.hypot(x+48,z-(shoreZ(-48)+2.2))<19||Math.hypot(x+123,z-72)<13)continue;
      if(Math.hypot(terrainH(x+1,z)-terrainH(x-1,z),terrainH(x,z+1)-terrainH(x,z-1))>2.45)continue;
      const h=cfg.h*(.72+jungleBoostRand()*.7),w=cfg.w*(.72+jungleBoostRand()*.72);
      dmy.position.set(x,terrainH(x,z)+h*.35,z);dmy.rotation.set((jungleBoostRand()-.5)*.3,jungleBoostRand()*Math.PI*2,(jungleBoostRand()-.5)*.3);
      dmy.scale.set(w*.8,h,w);dmy.updateMatrix();inst.setMatrixAt(placed++,dmy.matrix);
    }
    inst.count=placed;inst.frustumCulled=false;biomeGroup.add(inst);
  }
  const broadGeo=new THREE.SphereGeometry(1,7,5),broadInst=new THREE.InstancedMesh(broadGeo,leafMatB,190),broadDmy=new THREE.Object3D();
  let broadPlaced=0,broadTries=0;
  while(broadPlaced<190&&broadTries<3800){
    broadTries++;const x=-108+jungleBoostRand()*87,z=28+jungleBoostRand()*75;
    if(Math.hypot(x+48,z-(shoreZ(-48)+2.2))<18)continue;
    if(Math.hypot(terrainH(x+1,z)-terrainH(x-1,z),terrainH(x,z+1)-terrainH(x,z-1))>2.4)continue;
    const h=1+jungleBoostRand()*1.4;broadDmy.position.set(x,terrainH(x,z)+h*.6,z);
    broadDmy.rotation.set((jungleBoostRand()-.5)*.5,jungleBoostRand()*Math.PI*2,(jungleBoostRand()-.5)*.5);
    broadDmy.scale.set(.3+jungleBoostRand()*.3,h,.85+jungleBoostRand()*.85);broadDmy.updateMatrix();broadInst.setMatrixAt(broadPlaced++,broadDmy.matrix);
  }
  broadInst.count=broadPlaced;broadInst.frustumCulled=false;biomeGroup.add(broadInst);

  // ACANTILADOS: grandes bloques de roca escalonados que coronan el cordón occidental.
  const cliffBoostRand=mulberry32(551903);
  for(let n=0;n<42;n++){
    const t=n/41,x=-143+cliffBoostRand()*30,z=18+t*98+(cliffBoostRand()-.5)*13;
    const ground=terrainH(x,z),sx=2.2+cliffBoostRand()*3.2,sy=2.4+cliffBoostRand()*4.8,sz=2.4+cliffBoostRand()*3.7;
    const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(1,1),shoreRockMat2);
    rock.position.set(x,ground+sy*.22,z);rock.scale.set(sx,sy,sz);rock.rotation.set((cliffBoostRand()-.5)*.24,cliffBoostRand()*Math.PI*2,(cliffBoostRand()-.5)*.2);
    rock.castShadow=true;rock.receiveShadow=true;biomeGroup.add(rock);rock.updateMatrixWorld(true);rockMeshes.push(rock);
    colliders.push({x,z,r:Math.max(1.1,Math.min(sx,sz)*.62),rx:sx*.76,rz:sz*.76,bottom:ground-sy*.3,top:ground+sy*1.3,rock:true,biomeProp:true,mesh:rock});
  }
  const lookoutY2=terrainH(-123,72),lookoutDeck=new THREE.Mesh(new THREE.CylinderGeometry(5.8,6.3,.65,10),shoreRockMat2);
  lookoutDeck.position.set(-123,lookoutY2+.34,72);lookoutDeck.castShadow=true;lookoutDeck.receiveShadow=true;biomeGroup.add(lookoutDeck);
  for(let n=0;n<9;n++){
    const a=n/8*Math.PI*1.25-Math.PI*.62,x=-123+Math.cos(a)*5.1,z=72+Math.sin(a)*5.1;
    const post=new THREE.Mesh(new THREE.CylinderGeometry(.18,.24,1.2,6),oldWoodMat2);
    post.position.set(x,lookoutY2+1.05,z);post.castShadow=true;biomeGroup.add(post);
    colliders.push({x,z,r:.24,rx:.25,rz:.25,bottom:lookoutY2+.4,top:lookoutY2+1.7,biomeProp:true});
  }
  const lookoutBoard=new THREE.Mesh(new THREE.BoxGeometry(2.8,1.05,.16),oldWoodMat2);
  lookoutBoard.position.set(-123,lookoutY2+2,77.1);lookoutBoard.castShadow=true;biomeGroup.add(lookoutBoard);

  // RUINAS: recinto arqueológico mayor, seis columnas, muros derruidos y arco.
  const ruinBoost=new THREE.Group();ruinBoost.name='expanded-ancient-ruins';biomeGroup.add(ruinBoost);
  const ruinBoostMat=new THREE.MeshStandardMaterial({color:0x858477,roughness:.99});
  const ruinMossBoost=new THREE.MeshStandardMaterial({color:0x526d3b,roughness:1});
  const ruinCols=[[-8,-5],[-8,5],[8,-5],[8,5],[-2,-9],[5,9]];
  for(let n=0;n<ruinCols.length;n++){
    const [ox,oz]=ruinCols[n],x=58+ox,z=126+oz,y=terrainH(x,z),h=5.2+(n%3)*1.05;
    const col=new THREE.Mesh(new THREE.CylinderGeometry(.62,.88,h,8,1),ruinBoostMat);
    col.position.set(x,y+h*.5,z);col.rotation.z=n%2?-.045:.035;col.castShadow=true;col.receiveShadow=true;ruinBoost.add(col);
    const cap=new THREE.Mesh(new THREE.BoxGeometry(1.55,.42,1.5),ruinBoostMat);cap.position.set(x,y+h+.12,z);cap.rotation.y=n*.12;cap.castShadow=true;ruinBoost.add(cap);
    colliders.push({x,z,r:.82,rx:.88,rz:.88,bottom:y,top:y+h+.4,biomeProp:true});
    if(n%2===0){const vine=new THREE.Mesh(new THREE.BoxGeometry(.16,1.7,.12),ruinMossBoost);vine.position.set(x+.58,y+h*.48,z+.12);vine.rotation.z=.08;ruinBoost.add(vine);}
  }
  const ruinWalls2=[{x:53,z:118,w:13,h:2.8,d:.72,r:0},{x:65,z:127,w:11,h:2.3,d:.7,r:.12},{x:57,z:135,w:15,h:2.5,d:.72,r:-.08}];
  for(const w of ruinWalls2){
    const y=terrainH(w.x,w.z),wall=new THREE.Mesh(new THREE.BoxGeometry(w.w,w.h,w.d),ruinBoostMat);
    wall.position.set(w.x,y+w.h*.5,w.z);wall.rotation.y=w.r;wall.castShadow=true;wall.receiveShadow=true;ruinBoost.add(wall);
    colliders.push({x:w.x,z:w.z,r:Math.max(w.w,w.d)*.48,rx:w.w*.5,rz:w.d*.7,bottom:y,top:y+w.h,biomeProp:true});
  }
  const archY2=terrainH(59,113);
  for(const ox of [-3.2,3.2]){
    const leg=new THREE.Mesh(new THREE.BoxGeometry(1,4.8,1),ruinBoostMat);leg.position.set(59+ox,archY2+2.4,113);leg.castShadow=true;ruinBoost.add(leg);
    colliders.push({x:59+ox,z:113,r:.72,rx:.72,rz:.72,bottom:archY2,top:archY2+5,biomeProp:true});
  }
  const archTop2=new THREE.Mesh(new THREE.BoxGeometry(7.6,.85,1.2),ruinBoostMat);archTop2.position.set(59,archY2+5,113);archTop2.rotation.z=-.06;archTop2.castShadow=true;ruinBoost.add(archTop2);
  for(let n=0;n<24;n++){
    const a=n*2.399,rad=5+(n%5)*2.2,x=58+Math.cos(a)*rad,z=126+Math.sin(a)*rad,y=terrainH(x,z);
    const block=new THREE.Mesh(new THREE.BoxGeometry(.9+(n%3)*.45,.55+(n%4)*.22,.8+(n%2)*.4),ruinBoostMat);
    block.position.set(x,y+.3,z);block.rotation.set(.05*n,.7*n,.08*(n%4));block.castShadow=true;ruinBoost.add(block);
  }

  // Paleta y puntos de referencia para las seis zonas: playa, cascada, selva,
  // acantilado/mirador, gruta y ruinas. Los props nuevos tienen colisión propia.
  biomeGroup.userData.biomes=[
    {name:'Bahía tranquila',x:10,z:-31},
    {name:'Cascada y poza esmeralda',x:76,z:-23},
    {name:'Selva centro-oeste',x:-68,z:43},
    {name:'Mirador del viento',x:-123,z:72},
    {name:'Gruta costera',x:-48,z:shoreZ(-48)+2.2},
    {name:'Ruinas antiguas',x:58,z:126}
  ];

  // Se eliminó la generación automática de hierba: las palmeras siguen siendo manuales.
  const grassList = [];


  // Selva profunda: queda detrás de la cordillera de dunas, en el extremo opuesto de la playa de palmeras.
  // La vegetación se agrupa en instancias para mantener un coste razonable en equipos modestos.
  const jungleGroup = new THREE.Group();
  jungleGroup.name = 'deep-jungle';
  scene.add(jungleGroup);
  const jungleRand = mulberry32(731942);
  const jungleCenter = { x: 94, z: shoreZ(94) + 20 };
  const jungleTrees = [];
  const jungleTreeCount = 0; // Árboles de la selva ocultos temporalmente.
  const jungleTrunkGeo = new THREE.CylinderGeometry(.24, .62, 1, 9, 3);
  const jungleTrunkMat = new THREE.MeshStandardMaterial({ color: 0x59402b, roughness: .96 });
  const canopyGeo = new THREE.IcosahedronGeometry(1, 2);
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0x31552b, roughness: .94, vertexColors: true });
  const understoryGeo = new THREE.IcosahedronGeometry(1, 1);
  const understoryMat = new THREE.MeshStandardMaterial({ color: 0x456b32, roughness: 1, vertexColors: true });
  const trees = [];
  for (let tries = 0; trees.length < jungleTreeCount && tries < 5000; tries++) {
    const a = jungleRand() * Math.PI * 2;
    const r = Math.sqrt(jungleRand());
    const x = jungleCenter.x + Math.cos(a) * r * 76;
    const z = jungleCenter.z + Math.sin(a) * r * 25;
    if (z < 111 || z > 149 || x < 14 || x > 174) continue;
    // Dejar un claro de llegada para que el personaje no aparezca dentro de un tronco.
    if (Math.hypot(x - 94, z - 145) < 10.5) continue;
    if (trees.some(p => Math.hypot(p.x - x, p.z - z) < 3.7)) continue;
    const ground = terrainH(x, z);
    const slopeX = terrainH(x + 1, z) - terrainH(x - 1, z);
    const slopeZ = terrainH(x, z + 1) - terrainH(x, z - 1);
    if (Math.hypot(slopeX, slopeZ) > 2.0) continue;
    trees.push({ x, z, y: ground - .12, h: 10.5 + jungleRand() * 7.5, rot: jungleRand() * Math.PI * 2, crown: 3.1 + jungleRand() * 1.8 });
  }
  const jungleTrunks = new THREE.InstancedMesh(jungleTrunkGeo, jungleTrunkMat, trees.length);
  const canopyInstances = trees.length * 6;
  const jungleCanopy = new THREE.InstancedMesh(canopyGeo, canopyMat, canopyInstances);
  const undergrowth = new THREE.InstancedMesh(understoryGeo, understoryMat, trees.length * 3);
  const jungleMatrix = new THREE.Matrix4(), junglePos = new THREE.Vector3(), jungleScale = new THREE.Vector3(), jungleQuat = new THREE.Quaternion();
  let canopyIndex = 0, underIndex = 0;
  const leafColors = [0x244a25, 0x315b2c, 0x3d6833, 0x496f36, 0x294f2b];
  const underColors = [0x3e642f, 0x587b39, 0x31552c, 0x6b8741];
  trees.forEach((tree, ti) => {
    junglePos.set(tree.x, tree.y + tree.h * .5, tree.z);
    jungleScale.set(1, tree.h, 1);
    jungleQuat.setFromAxisAngle(new THREE.Vector3(0, 1, 0), tree.rot);
    jungleMatrix.compose(junglePos, jungleQuat, jungleScale);
    jungleTrunks.setMatrixAt(ti, jungleMatrix);
    colliders.push({ x: tree.x, z: tree.z, r: .52, rx: .58, rz: .58, bottom: tree.y, top: tree.y + tree.h });
    for (let k = 0; k < 6; k++) {
      const ang = k / 6 * Math.PI * 2 + tree.rot;
      const spread = tree.crown * (.35 + (k % 3) * .12);
      junglePos.set(tree.x + Math.cos(ang) * spread, tree.y + tree.h * (.73 + (k % 2) * .055), tree.z + Math.sin(ang) * spread);
      jungleScale.set(tree.crown * (.72 + jungleRand() * .24), tree.crown * (.52 + jungleRand() * .20), tree.crown * (.72 + jungleRand() * .24));
      jungleQuat.setFromEuler(new THREE.Euler((jungleRand() - .5) * .22, jungleRand() * Math.PI, (jungleRand() - .5) * .22));
      jungleMatrix.compose(junglePos, jungleQuat, jungleScale);
      jungleCanopy.setMatrixAt(canopyIndex, jungleMatrix);
      jungleCanopy.setColorAt(canopyIndex, new THREE.Color(leafColors[(jungleRand() * leafColors.length) | 0]));
      canopyIndex++;
    }
    for (let k = 0; k < 3; k++) {
      const ang = jungleRand() * Math.PI * 2;
      junglePos.set(tree.x + Math.cos(ang) * (1.3 + jungleRand() * 1.2), tree.y + .48 + jungleRand() * .5, tree.z + Math.sin(ang) * (1.3 + jungleRand() * 1.2));
      const size = 1.1 + jungleRand() * 1.0;
      jungleScale.set(size * 1.25, .75 + jungleRand() * .45, size);
      jungleQuat.setFromEuler(new THREE.Euler(jungleRand() * .3, ang, jungleRand() * .3));
      jungleMatrix.compose(junglePos, jungleQuat, jungleScale);
      undergrowth.setMatrixAt(underIndex, jungleMatrix);
      undergrowth.setColorAt(underIndex, new THREE.Color(underColors[(jungleRand() * underColors.length) | 0]));
      underIndex++;
    }
  });
  jungleTrunks.castShadow = jungleTrunks.receiveShadow = true;
  jungleCanopy.castShadow = jungleCanopy.receiveShadow = true;
  undergrowth.castShadow = true;
  jungleTrunks.frustumCulled = jungleCanopy.frustumCulled = undergrowth.frustumCulled = false;
  jungleCanopy.count = canopyIndex;
  undergrowth.count = underIndex;
  jungleGroup.add(jungleTrunks, jungleCanopy, undergrowth);

  // Troncos caídos y vegetación baja rompen la regularidad del bosque.
  const fallenGeo = new THREE.CylinderGeometry(.28, .38, 1, 8);
  const fallenMat = new THREE.MeshStandardMaterial({ color: 0x493b2b, roughness: 1 });
  const fallenLogs = new THREE.InstancedMesh(fallenGeo, fallenMat, 16);
  for (let k = 0; k < 16; k++) {
    const x = 28 + jungleRand() * 132, z = shoreZ(x) + 9 + jungleRand() * 25;
    const y = terrainH(x, z) + .25, length = 2.2 + jungleRand() * 3.6;
    junglePos.set(x, y, z); jungleScale.set(.8 + jungleRand() * .4, length, .8 + jungleRand() * .4);
    jungleQuat.setFromEuler(new THREE.Euler(0, jungleRand() * Math.PI * 2, Math.PI / 2 + (jungleRand() - .5) * .18));
    jungleMatrix.compose(junglePos, jungleQuat, jungleScale); fallenLogs.setMatrixAt(k, jungleMatrix);
  }
  fallenLogs.castShadow = true; fallenLogs.receiveShadow = true; fallenLogs.frustumCulled = false;
  fallenLogs.count = 0; // Retirar troncos y restos vegetales de la franja costera.
  jungleGroup.add(fallenLogs);


  // Plantas GLB reales aportadas para la nueva zona selvática.
  // Se cargan una vez y se clonan con variaciones de escala/rotación para cuidar el rendimiento.
  const jungleAssetLoader = opts.gltfLoader || new GLTFLoader();
  // Espaciado compartido entre cargas asíncronas: evita que los árboles se amontonen.
  const forestTreeSpots = [], forestPlantSpots = [];
  function scatterJungleAsset(gltf, fileName, count, minHeight, maxHeight, seed, isTree = false) {
    const source = gltf.scene;
    source.name = fileName.replace('.glb', '-source');
    source.updateMatrixWorld(true);
    const sourceBounds = new THREE.Box3().setFromObject(source);
    const sourceHeight = Math.max(.001, sourceBounds.max.y - sourceBounds.min.y);
    const rand = mulberry32(seed);
    const plantGroup = new THREE.Group();
    plantGroup.name = fileName.replace('.glb', '-scatter');
    let placed = 0, tries = 0;
    const spacing = isTree ? 5.6 : .82;
    const spots = isTree ? forestTreeSpots : forestPlantSpots;
    while (placed < count && tries < count * 70) {
      tries++;
      // La selva vive detrás de la montaña de arena, en la meseta interior.
      // No se coloca vegetación sobre la duna ni sobre sus laderas.
      const x = 20 + rand() * 154;
      const z = 116 + rand() * 40;
      const mountainRadius = Math.hypot((x - 76) / 58, (z - 82) / 66);
      if (mountainRadius < .78) continue;
      const slope = Math.hypot(terrainH(x + 1, z) - terrainH(x - 1, z), terrainH(x, z + 1) - terrainH(x, z - 1));
      if (slope > (isTree ? 1.55 : 1.85)) continue;
      // Claro de entrada para que el jugador aparezca en el bosque sin quedar dentro de un modelo.
      if (Math.hypot(x - 94, z - 145) < (isTree ? 9.2 : 3.4)) continue;
      if (spots.some(p => Math.hypot(p.x - x, p.z - z) < spacing)) continue;
      if (!isTree && forestTreeSpots.some(p => Math.hypot(p.x - x, p.z - z) < 1.8)) continue;
      const plant = source.clone(true);
      const targetHeight = minHeight + rand() * (maxHeight - minHeight);
      const scale = targetHeight / sourceHeight;
      plant.scale.setScalar(scale);
      const plantYaw = rand() * Math.PI * 2;
      const plantNormal = terrainNormalAt(x, z);
      plant.quaternion.setFromUnitVectors(terrainUp, plantNormal);
      plant.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(terrainUp, plantYaw));
      plant.updateMatrixWorld(true);
      const bounds = new THREE.Box3().setFromObject(plant);
      plant.position.set(x, terrainH(x, z) - bounds.min.y, z);
      plant.updateMatrixWorld(true);
      const placedBounds = new THREE.Box3().setFromObject(plant);
      const placedSize = placedBounds.getSize(new THREE.Vector3());
      if (isTree) {
        // El GLB se mide ya escalado y rotado. La colisión usa el tronco bajo,
        // nunca la copa completa, para que las ramas no bloqueen el paso.
        const treeHeight = Math.max(.1, placedSize.y);
        let trunkRadius = THREE.MathUtils.clamp(treeHeight * .035, .30, .78);
        let trunkX = x, trunkZ = z, trunkSamples = 0;
        plant.traverse(obj => {
          if (!obj.isMesh || !obj.geometry) return;
          const meshBox = new THREE.Box3().setFromObject(obj);
          const meshSize = meshBox.getSize(new THREE.Vector3());
          const meshCenter = meshBox.getCenter(new THREE.Vector3());
          const horizontal = Math.max(meshSize.x, meshSize.z);
          if (meshCenter.y <= placedBounds.min.y + treeHeight * .46 &&
              meshSize.y > horizontal * 1.15 && horizontal < treeHeight * .32) {
            trunkRadius = Math.max(trunkRadius, Math.min(.95, horizontal * .42));
            trunkX += meshCenter.x; trunkZ += meshCenter.z; trunkSamples++;
          }
        });
        if (trunkSamples) { trunkX /= trunkSamples + 1; trunkZ /= trunkSamples + 1; }
        colliders.push({ x: trunkX, z: trunkZ, r: trunkRadius, bottom: placedBounds.min.y, top: placedBounds.max.y, glbAuto: fileName });
      }
      spots.push({ x, z });
      plant.traverse(obj => {
        if (!obj.isMesh) return;
        obj.castShadow = true;
        obj.receiveShadow = true;
        // No se sustituyen los materiales ni las texturas originales de los GLB.
      });
      plantGroup.add(plant);
      placed++;
    }
    jungleGroup.add(plantGroup);
    console.info(`Selva: ${fileName} colocadas ${placed}/${count} plantas.`);
  }
  // Selva tropical real detrás de la montaña de arena. Los GLB conservan sus materiales y texturas.
  // Carga asíncrona: no bloquea el inicio del juego.
  function loadJungleAsset(path, count, minHeight, maxHeight, seed, isTree = false) {
    const url = new URL(path, import.meta.url).href;
    jungleAssetLoader.load(url, gltf => {
      scatterJungleAsset(gltf, path.split('/').pop(), count, minHeight, maxHeight, seed, isTree);
    }, undefined, error => console.warn('No se pudo cargar vegetación selvática:', path, error));
  }
  // Vegetación automática desactivada: colocación manual desde el editor.
  // Vegetación automática desactivada: colocación manual desde el editor.
  // Vegetación automática desactivada: colocación manual desde el editor.
  // Vegetación automática desactivada: colocación manual desde el editor.
  // Vegetación automática desactivada: colocación manual desde el editor.
  // Vegetación automática desactivada: colocación manual desde el editor.
  // Vegetación automática desactivada: colocación manual desde el editor.
  // Vegetación automática desactivada: colocación manual desde el editor.
  // Vegetación automática desactivada: colocación manual desde el editor.

  // Sin pasto automático ni prado de prueba.

  let audio = null, muted = false;
  function startAudio(ctx) {
    if (audio || !ctx) return;
    try {
      const len = ctx.sampleRate * 3, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; b0 = .997 * b0 + w * .029591; b1 = .985 * b1 + w * .032534; b2 = .95 * b2 + w * .048056; d[i] = (b0 + b1 + b2 + w * .1) * .5; }
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100;
      const swell = ctx.createGain(); swell.gain.value = .5;
      const lfo = ctx.createOscillator(); lfo.frequency.value = .11;
      const ld = ctx.createGain(); ld.gain.value = .5; lfo.connect(ld).connect(swell.gain);
      const master = ctx.createGain(); master.gain.value = 0;
      src.connect(lp).connect(swell).connect(master).connect(ctx.destination);
      src.start(); lfo.start();
      audio = { ctx, master };
    } catch (e) { console.warn(e); }
  }
  function setMuted(m) { muted = !!m; }

  // Altura física compartida con el shader de olas Gerstner.
  function waveHeightAt(x,z,time=0) {
    const depth=Math.max(0,-terrainH(x,z)),fade=ss(.05,3.8,depth);
    const d1=Math.hypot(.15,1),d2=Math.hypot(-.45,1);
    const k1=Math.PI*2/64,k2=Math.PI*2/32;
    const p1=k1*((.15/d1)*x+(1/d1)*z)-Math.sqrt(9.81*k1)*time;
    const p2=k2*((-.45/d2)*x+(1/d2)*z)-Math.sqrt(9.81*k2)*time;
    return fade*(.40*Math.sin(p1)+.20*Math.sin(p2));
  }
  const SWIM = -19.4; // Profundidad normal de entrada al agua.
  // En la costa del claro con pasto se permite avanzar bastante más mar adentro.
  function localSwimDepth(x) { return SWIM - 24 * ss(12, 34, Math.abs(x - 94)); }
  // Las olas que pueden derribar al jugador solo actúan mar adentro,
  // cuando el nivel del agua ya supera aproximadamente su cintura.
  let waveImpactCooldown=0, waveImpactPending=null, nextBigWaveAt=22+Math.random()*18;
  const foamPool=[];
  const foamMat=new THREE.MeshBasicMaterial({color:0xf3fbff,transparent:true,opacity:.72,depthWrite:false,side:THREE.DoubleSide});
  const foamGeo=new THREE.CircleGeometry(1,9);
  for(let i=0;i<30;i++){const mesh=new THREE.Mesh(foamGeo,foamMat.clone());mesh.rotation.x=-Math.PI/2;mesh.visible=false;scene.add(mesh);foamPool.push({mesh,vel:new THREE.Vector3(),life:0,max:1,scale:.1});}
  let foamCursor=0;
  function burstFoam(x,z,power,time){
    for(let i=0;i<22;i++){
      const f=foamPool[foamCursor++%foamPool.length],a=Math.random()*Math.PI*2,rad=.25+Math.random()*1.35;
      f.mesh.position.set(x+Math.cos(a)*rad,Math.max(.025,terrainH(x,z)+.035)+Math.random()*.12,z+Math.sin(a)*rad);
      f.vel.set(Math.cos(a)*(.45+power*1.1),.35+Math.random()*.85,Math.sin(a)*(.45+power*1.1));
      f.life=f.max=.55+Math.random()*.65;f.scale=.12+Math.random()*.24;f.mesh.scale.setScalar(f.scale);f.mesh.visible=true;f.mesh.material.opacity=.68;
    }
  }
  function updateFoam(dt){for(const f of foamPool){if(!f.mesh.visible)continue;f.life-=dt;if(f.life<=0){f.mesh.visible=false;continue;}f.vel.y-=2.8*dt;f.mesh.position.addScaledVector(f.vel,dt);f.mesh.scale.multiplyScalar(1+dt*1.1);f.mesh.material.opacity=.68*(f.life/f.max);}}

  function rockSurfaceInfoAt(x,z,referenceY=Infinity) {
    if (!rockMeshes.length) return null;
    const rayY = Number.isFinite(referenceY) ? referenceY + 1.2 : 80;
    rockRayOrigin.set(x, rayY, z);
    rockRaycaster.set(rockRayOrigin, rockRayDown);
    rockRaycaster.near = 0; rockRaycaster.far = 110;
    const hits = rockRaycaster.intersectObjects(rockMeshes, false);
    if (!hits.length) return null;
    const hit = hits[0];
    if (Number.isFinite(referenceY) && hit.point.y > referenceY + .34) return null;
    return { height: hit.point.y, normal: hit.face ? hit.face.normal.clone().transformDirection(hit.object.matrixWorld) : new THREE.Vector3(0,1,0), object: hit.object, point: hit.point.clone() };
  }
  function rockTopAt(x,z,referenceY=Infinity) { return rockSurfaceInfoAt(x,z,referenceY)?.height ?? -Infinity; }

  function wreckSurfaceInfoAt(x,z,referenceY=Infinity) {
    if (!wreckWalkableMeshes.length) return null;
    const rayY = Number.isFinite(referenceY) ? referenceY + 1.4 : 80;
    rockRayOrigin.set(x, rayY, z);
    rockRaycaster.set(rockRayOrigin, rockRayDown);
    rockRaycaster.near = 0; rockRaycaster.far = 110;
    const hits = rockRaycaster.intersectObjects(wreckWalkableMeshes, false);
    if (!hits.length) return null;
    const hit = hits[0];
    if (Number.isFinite(referenceY) && hit.point.y > referenceY + .55) return null;
    return { height: hit.point.y, normal: hit.face ? hit.face.normal.clone().transformDirection(hit.object.matrixWorld) : new THREE.Vector3(0,1,0), type:'wood', wet:(z-shoreZ(x))<2.4, object:hit.object, point: hit.point.clone() };
  }

  function surfaceHeightAt(x,z,referenceY=Infinity) {
    const base = terrainH(x, z);
    const rockH = rockTopAt(x, z, referenceY);
    const wreckH = wreckSurfaceInfoAt(x, z, referenceY)?.height ?? -Infinity;
    const h = Math.max(base, rockH, wreckH);
    return Number.isFinite(h) ? h : base;
  }

  function surfaceInfoAt(x,z,referenceY=Infinity) {
    const terrain = terrainH(x,z);
    const rock = rockSurfaceInfoAt(x,z,referenceY);
    const wreck = wreckSurfaceInfoAt(x,z,referenceY);
    const bestNonTerrain = [rock, wreck].filter(Boolean).sort((a,b) => b.height - a.height)[0];
    if (bestNonTerrain && bestNonTerrain.height >= terrain - .015) {
      return { height:bestNonTerrain.height, normal:bestNonTerrain.normal, type:bestNonTerrain.type, wet:(z-shoreZ(x))<2.4, object:bestNonTerrain.object };
    }
    const e=.14, dx=(terrainH(x+e,z)-terrainH(x-e,z))/(2*e), dz=(terrainH(x,z+e)-terrainH(x,z-e))/(2*e);
    const normal=new THREE.Vector3(-dx,1,-dz).normalize();
    return { height:terrain, normal, type:'sand', wet:(z-shoreZ(x))<2.4, object:terrain };
  }

  function constrain(p, previous=null) {
    if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.z)) return p;
    p.x = clamp(p.x, -150, 150); p.z = clamp(p.z, -420, 150);
    if (!Number.isFinite(p.y)) p.y = terrainH(p.x, p.z);
    const sz = shoreZ(p.x) + localSwimDepth(p.x); if (p.z < sz) p.z = sz;
    let sweptRockHit=false;
    const R_BODY = 0.42;
    if(previous && rockMeshes.length){
      const dx=p.x-previous.x,dz=p.z-previous.z,dist=Math.hypot(dx,dz);
      if(dist>.0001 && dist < 12){
        rockMoveDir.set(dx/dist,0,dz/dist);
        for(const h of [.25,.65,1.10,1.55]){
          rockMoveOrigin.set(previous.x,p.y+h,previous.z);
          rockSideRaycaster.set(rockMoveOrigin,rockMoveDir);rockSideRaycaster.near=0;rockSideRaycaster.far=dist+R_BODY;
          const hits=rockSideRaycaster.intersectObjects(rockMeshes,false);
          const hit=hits.find(v=>{const n=v.face?v.face.normal.clone().transformDirection(v.object.matrixWorld):null;return n&&Math.abs(n.y)<.82;});
          if(hit){const allowed=Math.max(0,hit.distance-R_BODY-.01);p.x=previous.x+rockMoveDir.x*allowed;p.z=previous.z+rockMoveDir.z*allowed;sweptRockHit=true;break;}
        }
      }
    }
    if (rockMeshes.length) {
      for (let iter = 0; iter < 2; iter++) {
        for (let a = 0; a < 8; a++) {
          const ang = (a / 8) * Math.PI * 2;
          rockMoveDir.set(Math.cos(ang), 0, Math.sin(ang));
          rockMoveOrigin.set(p.x, p.y + 0.85, p.z);
          rockSideRaycaster.set(rockMoveOrigin, rockMoveDir);
          rockSideRaycaster.near = 0; rockSideRaycaster.far = R_BODY;
          const hits = rockSideRaycaster.intersectObjects(rockMeshes, false);
          const hit = hits.find(v => {
            const n = v.face ? v.face.normal.clone().transformDirection(v.object.matrixWorld) : null;
            return n && Math.abs(n.y) < 0.82;
          });
          if (hit && hit.distance < R_BODY) {
            const push = R_BODY - hit.distance + 0.01;
            p.x -= rockMoveDir.x * push;
            p.z -= rockMoveDir.z * push;
            sweptRockHit = true;
          }
        }
      }
    }
    for (const c of colliders) {
      if(c.mapTrunk) {
        if(p.y>=c.bottom-.2 && p.y<c.top-.78) {
          const dx=p.x-c.x,dz=p.z-c.z,rr=c.r+.35,dd=dx*dx+dz*dz;
          if(dd<rr*rr){const l=Math.sqrt(dd)||.001;p.x=c.x+dx/l*rr;p.z=c.z+dz/l*rr;}
        }
        continue;
      }
      if(!c.rock) { const dx=p.x-c.x,dz=p.z-c.z,rr=c.r+.35,dd=dx*dx+dz*dz;if(dd<rr*rr){const l=Math.sqrt(dd)||.001;p.x=c.x+dx/l*rr;p.z=c.z+dz/l*rr;} continue; }
      if(sweptRockHit) continue;
      const rx=c.rx||c.r, rz=c.rz||c.r, nx=(p.x-c.x)/rx,nz=(p.z-c.z)/rz,q=nx*nx+nz*nz;
      if(q<.88 && p.y<c.top-.78){const l=Math.sqrt(q)||.001;p.x=c.x+(nx/l)*rx*1.035;p.z=c.z+(nz/l)*rz*1.035;}
    }
    return p;
  }

  function fellPalm(id) {
    const p = harvestPalms.find(t => t.id === id);
    if (!p || p.felled) return false;
    p.felled = true;
    const zero = new THREE.Matrix4().compose(new THREE.Vector3(p.x, -1000, p.z), new THREE.Quaternion(), new THREE.Vector3(.0001,.0001,.0001));
    p.tm.setMatrixAt(p.instance, zero); p.fm.setMatrixAt(p.instance, zero);
    p.tm.instanceMatrix.needsUpdate = true; p.fm.instanceMatrix.needsUpdate = true;
    if (p.collider) { const i = colliders.indexOf(p.collider); if (i >= 0) colliders.splice(i,1); }
    return true;
  }

  function update(dt, time, pp, camera, stormIntensity=0) {
    const safeDt = Number.isFinite(dt) ? Math.min(dt, 0.1) : 0.016;
    const safeTime = Number.isFinite(time) ? time : 0;
    const storm=THREE.MathUtils.clamp(Number.isFinite(stormIntensity) ? stormIntensity : 0,0,1);
    uTime.value = safeTime * (1 + storm * .055);
    waterfallGroup.userData.update(safeTime);
    updateAmbientAir(pp,safeTime);
    waveImpactCooldown=Math.max(0,waveImpactCooldown-safeDt);
    const shelteredInCave = typeof api.isInsideCave === 'function' && api.isInsideCave(pp.x, pp.z);
    const shoreDist=pp.z-shoreZ(pp.x), swell=(Math.sin(safeTime*.47+pp.x*.065)+.32*Math.sin(safeTime*.91+pp.x*.12))*(1+storm*.34);
    const waistSubmerged=pp.y<=-.95; // El mar llega por encima del ombligo (superficie del agua: y=0).
    const inWaterReach=!shelteredInCave && waistSubmerged && shoreDist>-20.5 && shoreDist<-12;
    const bigSetDue=safeTime>=nextBigWaveAt;
    // Las olas comunes son poco frecuentes; las grandes llegan con bastante separación.
    const ordinaryHit=swell>(1.24-storm*.18) && Math.random()<.12;
    if(!shelteredInCave && waveImpactCooldown<=0 && inWaterReach && (bigSetDue || ordinaryHit)){
      const deepFactor=clamp((-shoreDist-12)/8.5,0,1);
      const strength=bigSetDue ? clamp(.72+Math.random()*.48+deepFactor*.22+storm*.24,.72,1.55) : clamp((swell-(1.24-storm*.18))*1.15+storm*.08,.12,.78);
      const dirX=clamp(-.22*Math.sin(pp.x*.07+safeTime*.2)+(.5-Math.random())*.10,-.30,.30),dirZ=1;
      pp.z+=.12+strength*.32;
      waveImpactPending={strength,dirX,dirZ,x:pp.x,z:pp.z-.15,big:bigSetDue};
      burstFoam(pp.x,pp.z-.15,strength,safeTime);
      waveImpactCooldown=bigSetDue?14+Math.random()*9:10+Math.random()*8;
      if(bigSetDue)nextBigWaveAt=safeTime+28+Math.random()*24;
    }
    updateFoam(safeDt);
    if (camera?.position) dome.position.copy(camera.position);
    if (sun) {
      sun.position.set(pp.x + sunDir.x * 60, pp.y + sunDir.y * 60, pp.z + sunDir.z * 60);
      sun.target.position.set(pp.x, pp.y, pp.z); sun.target.updateMatrixWorld();
    }
    if (audio) {
      const dw = Math.max(0, pp.z - shoreZ(pp.x)); const fade = 1 - THREE.MathUtils.smoothstep(dw, 28, 155); const vol = muted ? 0 : .115 * fade * fade;
      audio.master.gain.setTargetAtTime(vol, audio.ctx.currentTime, .3);
    }
  }

  function consumeWaveImpact(){const v=waveImpactPending;waveImpactPending=null;return v;}
  // Objetos GLB del mapa compartido: se cargan para todos los jugadores.
  const sharedMapGroup = new THREE.Group(); sharedMapGroup.name = 'shared-map-objects'; sharedMapGroup.userData.mapGroup=true; scene.add(sharedMapGroup);
  const sharedMapLoader = opts.gltfLoader || new GLTFLoader();
  for (const item of (Array.isArray(opts.mapData?.objects) ? opts.mapData.objects : [])) {
    if (!item || typeof item.url !== 'string') continue;
    const attach = root => {
      root.name='shared-map-object-'+(item.id||'item');
      root.position.set(Number(item.x)||0,Number(item.y)||0,Number(item.z)||0);
      root.rotation.set(Number(item.rx)||0,Number(item.ry)||0,Number(item.rz)||0);
      root.scale.set(Math.max(.01,Number(item.sx)||1),Math.max(.01,Number(item.sy)||1),Math.max(.01,Number(item.sz)||1));
      root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
      sharedMapGroup.add(root);root.updateMatrixWorld(true);
      if (item.url === '__original_palm_v1__') {
        // Solo el tronco bloquea el paso; las hojas no deben crear una colision gigante.
        colliders.push({x:root.position.x,z:root.position.z,r:.27,bottom:root.position.y,top:root.position.y+11,mapObject:true,palm:true,mesh:root});
      } else if (item.trunkCollision && Number.isFinite(Number(item.trunkCollision.radius)) && Number.isFinite(Number(item.trunkCollision.height))) {
        // Colisión manual/automática guardada desde el editor: cilindro estrecho en el tronco.
        const c=item.trunkCollision,local=new THREE.Vector3(Number(c.x)||0,0,Number(c.z)||0);
        const world=root.localToWorld(local.clone()),radius=Math.max(.05,Number(c.radius)||.35)*Math.max(root.scale.x,root.scale.z);
        const height=Math.max(.2,Number(c.height)||3)*root.scale.y;
        colliders.push({x:world.x,z:world.z,r:radius,bottom:root.position.y,top:root.position.y+height,mapObject:true,mapTrunk:true,mesh:root});
      } else {
        const bounds=new THREE.Box3().setFromObject(root),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
        colliders.push({x:center.x,z:center.z,r:Math.max(.35,size.x*.5,size.z*.5),rx:Math.max(.35,size.x*.5),rz:Math.max(.35,size.z*.5),bottom:bounds.min.y,top:bounds.max.y,mapObject:true,mesh:root});
      }
    };
    if(item.url==='__original_palm_v1__'){attach(buildSharedOriginalPalm(item.seed||101));continue;}
    sharedMapLoader.load(item.url,gltf=>{const root=new THREE.Group();root.add(gltf.scene);attach(root);},undefined,err=>console.warn('No se pudo cargar objeto del mapa compartido:',item.url,err));
  }
  const api = { sunDir, rockMeshes, wreckWalkableMeshes, shipwreckGroup, waterfallGroup, getMapObjects:()=>sharedMapGroup.children, isInsideCave: null, heightAt: terrainH, surfaceHeightAt, surfaceInfoAt, rockTopAt, shoreZ, waveHeightAt, constrain, update, consumeWaveImpact, startAudio, setMuted, colliders, harvestPalms, grassPatches: grassList, fellPalm, terrain, water, dome };
  return api;
}

export const BeachWorld = { create, shoreZ, terrainH };