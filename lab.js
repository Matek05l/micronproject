import * as THREE from 'three';

// Two parallel lab wings, a glass-roofed atrium and a sheltered rain garden.
export function makeLab(kit) {
  const { glass, glow } = kit;
  const X = -176, Z = 2;
  const box = (x,y,z,...args) => kit.box(X+x,y,Z+z,...args);
  const slab = (x,y,z,...args) => kit.slab(X+x,y,Z+z,...args);
  const cyl = (x,y,z,...args) => kit.cyl(X+x,y,Z+z,...args);
  const beam = (a,b,...args) => kit.beam([X+a[0],a[1],Z+a[2]], [X+b[0],b[1],Z+b[2]], ...args);
  const white = '#f9faf9', silver = '#becdd5', fascia = '#d5e0e5', metal = '#778b9c';
  const blue = '#0663c5', navy = '#193b58', dark = '#223d4b';
  const amber = glow('#c89f7c','#ffd79c');
  const cool = glow('#82aabc','#b6e4ff');
  const led = glow('#e8f6ff','#d0f9ff');
  const halfPi = Math.PI/2;

  // Rounded rectangles with glazing bays measured along each straight and arc.
  function perimeter(x,z,w,d,r,spacing,fn) {
    for(let s=0; s<4; s++) {
      const a = s*halfPi, nx = Math.sin(a), nz = Math.cos(a);
      const b = (s%2 ? d : w)/2-r;
      const l = (s%2 ? w : d)/2;
      const n = Math.round(2*b/spacing), m = Math.ceil(halfPi*r/spacing);
      for(let j=0; j<n; j++) {
        const t = (2*j/n-1)*b;
        fn(x+nx*l+nz*t,z+nz*l-nx*t,a,2*b/n,s,j);
      }
      const cx=x+nx*(l-r)+nz*b, cz=z+nz*(l-r)-nx*b;
      for(let j=0; j<m; j++) {
        const u = a + j*halfPi/m;
        fn(cx+r*Math.sin(u),cz+r*Math.cos(u),u,0,s,j);
      }
    }
  }


  const timber=['#b57644','#bb824f','#c3895e'];
  const height=4.42;
  function belt(x,z,w,d,r,lo,hi) {
    slab(x,lo-.11,z,w-.79,.225,d-.79,r-.395,'#536c7d');
    slab(x,lo-.022,z,w-.12,.06,d-.12,r-.06,fascia);
    slab(x,(lo+hi)/2,z,w,hi-lo,d,r,white);
    slab(x,hi+.033,z,w-.26,.072,d-.26,r-.13,silver);
  }

  // Floor-by-floor curtain wall behind continuous mullions. The recessed
  // ground floor includes a weather-protected entry and steel colonnade.
  function wing(x,z,w,d,r,floors,front=false){
    const y=floors*height;
    kit.shade(X+x,Z+z,w*1.25,d*1.58,.125,.48);
    slab(x,.235,z,w-.7,.25,d-.7,r-.35,fascia);
    slab(x,2.24,z,w-4,4.22,d-4,r-2,glass);
    perimeter(x,z,w-4,d-4,r-2,1.82,(px,pz,a)=>{
      box(px,2.22,pz,.106,4.01,.22,dark,a);
    });
    for(const dir of [-1,1]){
      const zz=z+dir*(d/2-1);
      const n=Math.floor((w-r*2)/5.7);
      for(let j=0;j<=n;j++){
        const xx=x+(j/n-.5)*(w-r*2);
        if(front && dir===1 && Math.abs(xx)<7.96) continue;
        if(!front && dir===-1 && Math.abs(xx+18)<4.1) continue;
        cyl(xx,2.2,zz,.275,4.22,white);
        cyl(xx,.485,zz,.31,.26,metal);
        cyl(xx,3.83,zz,.38,.16,silver);
      }
    }
    belt(x,z,w,d,r,4.02,4.86);
    const ww=w-1.6, dd=d-1.6, rr=r-.8;
    slab(x,(y+4.42)/2,z,ww,y-4.42,dd,rr,glass);
    perimeter(x,z,ww,dd,rr,1.81,(px,pz,a,len,s,j)=>{
      const nx=Math.sin(a),nz=Math.cos(a);
      box(px+.055*nx,(y+4.45)/2,pz+.055*nz,.092,y-4.45,.17,silver,a);
      if(!len) return;
      for(let k=1;k<floors;k++){
        if((s*17+j*11+k*5+Math.floor(j/3))%13>1) continue;
        const h=(j+k)%4===0 ? 1.48 : .65;
        box(px+nz*len/2+.033*nx,height*(k+1)-.68-h/2,
          pz-nx*len/2+.033*nz,len-.09,h,.032,'#8eaab7',a);
      }
    });
    for(let k=2;k<=floors;k++){
      const high=k*height;
      const isLast=k===floors;
      const low=high-(isLast ? (front?1.98:1.23):.43);
      slab(x,low-.39,z,ww+.07,.11,dd+.07,rr+.035,dark);
      belt(x,z,w,d,r,low,high+(isLast?0:.42));
      if(!isLast) slab(x,high+.545,z,ww+.12,.25,dd+.12,rr+.06,navy);
    }
    slab(x,y+.094,z,w-.51,.09,d-.51,r-.255,'#c9d1d1');
    slab(x,y+.151,z,w-1.22,.04,d-1.22,r-.61,'#acb8bb');
  }

  // The main promenades connect at grade with the surrounding site paving.
  box(-.5,-.05,0,83,.32,70,'#cccac3');
  wing(-5,16,69,27,6.45,4,true);
  wing(1,-20,76,24,4.8,6);
  for(const [x,z,r,length] of [[-32.5,29.52,0,19],[15.4,29.52,0,15],
    [-30.3,-32.02,halfPi*2,15],[7.2,-32.02,halfPi*2,19],
    [-39.47,11.3,-halfPi,17],[29.5,18.55,halfPi,9],
    [39,-23.8,halfPi,15],[-37,-22.9,-halfPi,12]]){
    const above=z<0?25.28:15.74;
    const dx=Math.abs(Math.cos(r)),dz=Math.abs(Math.sin(r));
    for(let j=0;j<length;j++){
      box(x+j*.487*dx,(above+4.55)/2,z+j*.487*dz,.145,above-4.55,.61,timber[j%3],r+.24);
    }
  }

  // Entry portal with two automatic door pairs, canopy glazing and a soffit.
  function doorway(x,z,dir){
    const front=(dx,y,dz,w,h,d,c)=>box(x+dx,y,z+dir*dz,w,h,d,c);
    front(0,1.88,.18,5.75,3.26,.37,dark);
    for(const dx of [-2.025,-.675,.675,2.025]){
      front(dx,1.79,.39,1.26,2.85,.095,glass);
      front(dx,1.4,.455,1.26,.12,.028,led);
    }
    for(const dx of [-.16,.16]) front(dx,1.46,.545,.055,.69,.07,silver);
    front(0,3.16,.435,5.47,.08,.04,led);
    front(3.21,1.84,.22,.64,3.1,.38,silver);
    front(3.21,1.74,.44,.42,.6,.1,dark);
    front(3.21,1.79,.495,.3,.28,.02,cool);
  }
  doorway(-3.78,27.5,1);
  doorway(3.78,27.5,1);
  doorway(-18,-30,-1);
  slab(-18,3.65,-32,9.3,.28,4.4,.47,white);
  slab(-18,.236,-32.48,8.62,.25,2.9,.26,fascia);
  slab(0,3.79,31,16.6,.38,7.29,1,white);
  slab(0,3.543,31,16.45,.12,7.15,.975,blue);
  slab(0,3.458,31,16.12,.08,6.88,.81,'#a77044');
  for(let i=-11;i<=11;i++){
    box(i*.68,3.405,31,.068,.04,6.55,i%3 ? navy : led);
  }
  for(const x of [-7.52,7.52]){
    cyl(x,1.796,33.73,.14,3.37,dark);
    cyl(x,.3,33.73,.2,.4,metal);
  }
  for(let i=-3;i<=3;i++) box(i*2,.115,33,.022,.013,4,'#959790');
  box(0,.224,31.76,14,.075,6.03,'#d7d2ca',0,.042);
  kit.sign('RESEARCH LAB',X,16.73,Z+29.543,21.6,3.03,'#094c98',null);

  // The vertical blue core marks the junction with the spectroscopy labs.
  box(29.08,10.22,14.55,.94,11.4,7.45,white);
  box(29.61,10.26,14.55,.16,11.37,6.82,blue);
  const atom=new THREE.SphereGeometry(1,12,8);
  const graph=[[10.45,14.99],[12.69,13.21],[11.98,16.82],
    [8.78,12.76],[7.24,14.31],[8.65,16.59]];
  for(const [a,b] of [[0,1],[0,2],[0,3],[3,4],[0,5]]){
    beam([29.76,...graph[a]],[29.76,...graph[b]],.112,white);
  }
  graph.forEach(([y,z],i)=>{
    const r=i===0?.67:.42;
    kit.put(atom,X+29.79,y,Z+z,.138,r,r,'#f4fbff');
  });

  // North wing and front labs meet along an enclosed, daylit atrium.
  box(-8.1,7.71,-2.62,25.9,15.2,14.08,glass);
  for(let j=0;j<7;j++) box(-21.09,7.71,-7.77+j*1.68,.22,15.2,.11,silver);
  for(const y of [4.42,8.84,13.26,15.45]) box(-8.1,y,-2.62,26.24,.39,13.8,white);
  for(const side of [-1,1]){
    const z=-2.75+side*2.58;
    box(-8,16.1,z,26.2,.16,5.42,glass,0,.225*side);
    for(let i=-7;i<=7;i++){
      box(i*1.85-8,16.227,z,.11,.14,5.43,silver,0,.225*side);
    }
  }
  box(-8,16.76,-2.75,26.4,.185,.25,white);
  // Mechanical link with insulated panel joints and a screened plant roof.
  box(19,6.56,-1.77,29,12.98,14.74,fascia);
  for(let i=0;i<13;i++) box(33.54,6.59,-8.58+i*1.15,.08,12.85,.045,metal);
  for(const y of [2.78,7.2,11.62]){
    box(33.61,y,-1.65,.18,1.41,12.5,glass);
    for(let i=-3;i<=3;i++) box(33.73,y,-1.65+i*1.52,.11,1.49,.084,white);
    box(33.73,y+.78,-1.65,.36,.15,12.6,white);
  }
  box(19,13.11,-1.77,29.68,.23,15.25,white);
  box(19,13.29,-2.77,28.77,.16,10.07,'#8d9da2');
  for(const x of [6.8,31.52]){
    for(let i=0;i<8;i++) box(x,13.55+i*.28,-2.7,.29,.15,8.15,metal,0,0,-.36);
  }

  // Stepped executive level and outdoor research terrace.
  const deck=4*height+.17;
  slab(-7.5,19.7,13.3,56.8,3.8,17.55,3.4,glass);
  perimeter(-7.5,13.3,56.8,17.55,3.4,1.81,(x,z,a)=>{
    box(x,19.7,z,.095,3.8,.22,silver,a);
  });
  belt(-7.5,13.3,58.4,19.15,4.2,21.22,22.35);
  slab(-7.5,22.431,13.3,57.81,.062,18.55,3.91,white);
  slab(-7.5,22.482,13.3,56.92,.045,17.65,3.46,'#bac9cc');
  for(const x of [-31,8]) for(let i=0;i<13;i++) {
    box(x+i*.49,19.58,22.3,.16,3.55,.61,timber[i%3],.27);
  }
  const posts=[];
  perimeter(-5,16,68.14,26.14,6,2.24,(x,z)=>{
    posts.push([x,deck+1.06,z]);
    cyl(x,deck+.48,z,.04,1.18,metal,6);
  });
  posts.forEach((v,i)=>{
    const w=posts[(i+1)%posts.length];
    beam(v,w,.055,metal);
    beam([v[0],deck+.5,v[2]],[w[0],deck+.5,w[2]],.025,silver);
  });
  const shrubGeometry=new THREE.IcosahedronGeometry(1,1);
  const foliage=['#548343','#749846','#82a755','#508655'];
  function planter(x,z,n,side=false){
    const len=n*.73+.27;
    slab(x,deck+.24,z,side ? 1.14 : len,.5,side ? len : 1.14,.21,white);
    slab(x,deck+.52,z,side ? .91 : len-.18,.06,side ? len-.18 : .91,.17,'#576338');
    for(let j=0;j<n;j++){
      const t=(j-(n-1)*.5)*.73;
      const shift=Math.sin(j*23)*.1;
      kit.put(shrubGeometry,X+x+(side ? shift : t),deck+.81,Z+z+(side ? t : shift),
        .56,.52+.19*Math.sin(j*5),.49,foliage[j%4],1.27*j);
    }
  }
  for(const x of [-27.5,-11.65,4.2,18.21]) planter(x,27.56,13);
  planter(27.5,15.65,15,true);
  for(const x of [-22.8,-19.8,-16.8,-4.5,-1.5,1.5,16.3,19.3]){
    cyl(x,deck+.36,25,.06,.71,navy);
    cyl(x,deck+.74,25,.68,.095,white,20);
    for(const dz of [-1,1]){
      box(x,deck+.24,25+dz,.56,.47,.5,blue);
      box(x,deck+.62,25+dz*1.22,.56,.37,.075,blue);
    }
  }
  for(const [x,z,r] of [[-13,25,1.42],[3.92,24.3,-1.24],[4.77,24.3,1.65],
    [15,25.55,.22],[25,19.55,-.58]]){
    kit.person(X+x,deck,Z+z,.98,r);
  }

  // Tilted photovoltaic racks, with busbars and individual module frames.
  function array(x,y,z,cols){
    const tilt=.205;
    const pitch=2.025;
    box(x,y+.51,z,cols*pitch+.10,.12,3.61,white,0,tilt);
    for(let i=0;i<cols;i++){
      const lx=x+(i-(cols-1)/2)*pitch;
      box(lx,y+.603,z+.02,pitch-.068,.072,3.48,i%3 ? '#1d4568' : '#224f77',0,tilt);
      for(const row of [-1,0,1]){
        box(lx,y+.649-row*.177,z+.031+row*.852,pitch-.068,.015,.037,'#8ba9bf',0,tilt);
      }
    }
    for(let j=0;j<=4;j++){
      const dx=(j-2)*(cols*pitch-1.6)/4;
      box(x+dx,y+.366,z-1.46,.15,.79,.12,metal);
      box(x+dx,y+.104,z+1.46,.15,.23,.12,metal);
    }
  }
  for(const z of [8.36,13.27,18.18]) {
    array(-22.4,22.51,z,11);
    array(1.13,22.51,z,10);
  }
  const northRoof=height*6+.17;
  for(const z of [-27.48,-22.77,-18.06,-13.35]) array(-22,northRoof,z,11);
  function rooftopPlant(x,y,z){
    kit.shade(X+x,Z+z,9.7,6.45,y+.016,.38);
    slab(x,y+.156,z,6.77,.33,3.72,.24,metal);
    slab(x,y+.786,z,6.37,1.08,3.38,.165,white);
    for(let i=0;i<5;i++){
      box(x,y+.486+i*.144,z+1.698,5.92,.073,.04,metal);
    }
    for(const tx of [x-1.46,x+1.46]){
      cyl(tx,y+1.386,z,1.22,.15,silver,24);
      cyl(tx,y+1.456,z,1.06,.072,navy,24);
      for(let i=0;i<4;i++) box(tx,y+1.506,z,2.08,.044,.126,metal,i*Math.PI/4);
      cyl(tx,y+1.556,z,.246,.13,silver);
    }
  }
  for(const x of [12,20,28]) rooftopPlant(x,13.37,-2.61);
  for(const z of [9.58,15.5]) rooftopPlant(15.58,22.51,z);
  for(const x of [-4.33,4.25,12.83,21.41]){
    for(const z of [-25.9,-15.27]) rooftopPlant(x,northRoof,z);
    for(const side of [-1,1]){
      box(x,northRoof+.62,-20.56+side*2.35,1.43,.97,2.64,'#94a4ae');
      for(const dz of [1.32,2.43,3.54]){
        box(x,northRoof+.62,-20.56+side*dz,1.55,1.08,.079,silver);
      }
    }
  }
  box(11.9,northRoof+.82,-20.56,37,1.44,2.6,'#a5b1b8');
  for(let i=0;i<25;i++){
    box(-6+i*1.49,northRoof+.82,-20.56,.082,1.58,2.73,fascia);
  }
  for(const dz of [-1.62,1.62]){
    beam([-7,northRoof+1.31,-20.56+dz],[30,northRoof+1.31,-20.56+dz],.134,blue,10);
  }
  slab(30.36,northRoof+.835,-20.3,7.44,1.67,15.6,.41,fascia);
  for(const x of [28.67,32.05]) for(const z of [-26,-22.24,-18.48,-14.72]){
    cyl(x,northRoof+2.55,z,.62,2.1,'#e5e9ec',20);
    cyl(x,northRoof+3.06,z,.64,.21,blue,20);
    cyl(x,northRoof+3.63,z,.73,.15,metal,20);
    cyl(x,northRoof+3.715,z,.55,.04,dark,20);
  }

  // A small courtyard between the wings and the planted forecourt.
  function bed(x,z,w,d){
    slab(x,.188,z,w,.16,d,Math.min(1.66,d*.36),'#a6aba7');
    slab(x,.281,z,w-.35,.069,d-.35,Math.min(1.46,d*.32),'#7f955d');
  }
  bed(-31.75,-2.55,15,7.22);
  for(const x of [-36.3,-29.3,-25.5]) kit.tree(X+x,Z-3.1,7.8,0,.305);
  for(let i=0;i<17;i++) kit.bush(X-38.05+i*.78,Z-.57+.29*Math.sin(i),.64,.302);
  for(const [x,z,w,d] of [[-22.15,32.79,24,3.51],[18.62,32.79,19,3.51],[35.57,18.77,6.82,21.93]]){
    bed(x,z,w,d);
    for(let i=-1;i<=1;i++){
      kit.tree(X+x+i*w*.314,Z+z+i*d*.25,6.2+Math.cos(i+x)*.9,0,.31);
    }
    for(let j=-10;j<=10;j++){
      const dx=w>d?j*w*.044:Math.sin(j)*1.5;
      const dz=w>d?Math.sin(j)*.68:j*d*.043;
      kit.bush(X+x+dx,Z+z+dz,.56+.2*Math.abs(Math.cos(j)),.314);
    }
  }
  for(const x of [-8.52,8.52]){
    for(const z of [31.25,34.38]){
      cyl(x,.569,z,.093,.88,metal,10);
      cyl(x,.923,z,.099,.105,amber,10);
    }
  }
  for(const [x,z,r] of [[-4.1,31.7,2.63],[-3.1,32.23,-.83],[2.2,34.1,-.53],
    [5.46,30.18,-.98],[6.26,30.63,2.17],[-23,-1.52,1.56],[30.85,18.8,.3]]){
    kit.person(X+x,Math.abs(x)<7?.116+(35-z)*.042:.115,Z+z,1,r);
  }
}
