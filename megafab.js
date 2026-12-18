import * as T from 'three';

// Northern fabrication complex. All dimensions in metres, with +Z toward
// the pedestrian approach. Everything is submitted to the common batcher.
export function makeMegaFab(k) {
  const {box, cyl, beam, put, mat, shade, glass, tree, bush, person, glow, bitmap} = k;
  const pi = Math.PI, E = pi/2;
  let seed = 420664;
  const rand = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
  const pick = a => a[Math.floor(rand()*a.length)];
  const white='#eef1ef', pearl='#dce2e4', tin='#c4ccd1', lead='#93a2ae', steel='#627381';
  const blue='#20577c', slate='#3c4f5b', dark='#233541', graphite='#25303a', amber='#dbac4a';
  const paint='#deded7', curb='#aeb5b6';
  const metal=mat('#bec8cd',{roughness:.43,metalness:.37});
  const inox=mat('#ced8dd',{roughness:.29,metalness:.54});
  const lamp=glow('#f3f5f2','#fff4d6'), red=glow('#d2543d','#ff4c34');
  const pipe=(a,b,r=.25,m=metal,n=10)=>beam(a,b,r,m,n);
  const drum=(x,y,z,r,h,m,t=r)=>cyl(x,y,z,r,h,m,16,t);
  const patch=(x,z,w,d,y,c)=>box(x,y-.135,z,w,.27,d,c);

  // Shared panel sheets include separate roll-forming, lap, and rain marks.
  // Break the pattern at changes of wing, flashing and mechanical floor.
  function sheet(color,cols,rows,kind='flat') {
    const map=bitmap(512,512,(c,W,H)=>{
      c.fillStyle=color;c.fillRect(0,0,W,H);
      const w=W/cols,h=H/rows;
      for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
        const x=i*w,y=j*h;
        c.fillStyle='rgba(15,35,48,'+(.085*rand())+')';c.fillRect(x,y,w,h);
        let grad=c.createLinearGradient(x,y,x,y+h);
        grad.addColorStop(0,kind==='slats'?'#17232dcd':'#3e4d582e');
        grad.addColorStop(kind==='slats'?.57:.13,'#32465308');
        grad.addColorStop(.95,kind==='slats'?'#e6eeff41':'#ffffff09');
        grad.addColorStop(1,'#12233356');
        c.fillStyle=grad;c.fillRect(x,y,w,h);
        c.fillStyle=kind==='slats'?'#17232bcd':'#1f384672';
        c.fillRect(x,y,kind==='slats'?4:1.55,h);c.fillRect(x,y,w,1.35);
        c.fillStyle='#ffffff94';c.fillRect(x+2,y+2,w-2,1.04);
        if(kind==='flat'||kind==='rib'){
          for(let a=0;a<6;a++){
            const l=x+3+rand()*(w-5);
            c.fillStyle='#3945520e';c.fillRect(l,y+2,1+2*rand(),.32*h*rand());
          }
        }
      }
      if(kind==='rib')for(let j=0;j<64;j++){
        c.fillStyle='#29405238';c.fillRect(j*8,0,1.63,H);
        c.fillStyle='#ffffffab';c.fillRect(j*8+1.7,0,1.82,H);
      }
      const pixels=c.getImageData(0,0,W,H), gain=kind==='ground'?20:7;
      for(let i=0;i<pixels.data.length;i+=4){
        const q=(rand()-.5)*gain;
        for(let j=0;j<3;j++)pixels.data[i+j]+=q;
      }
      c.putImageData(pixels,0,0);
    });
    return mat('#ffffff',{map,roughness:kind==='ground'?.89:.64,metalness:kind==='rib'?.13:0});
  }
  const enamel=sheet('#f2f4f3',5,9), fluted=sheet('#d6dddf',5,3,'rib');
  const brushed=sheet('#b2bfc8',6,3,'rib'), anthracite=sheet('#455661',4,6);
  const louver=sheet('#485661',7,27,'slats'), roof=sheet('#d3d8d8',14,8);
  const cement=sheet('#b2b4b1',9,8,'ground'), path=sheet('#ceccc5',19,10,'ground');
  const road=sheet('#555a61',1,1,'ground');
  const turf=mat('#ffffff',{map:bitmap(512,512,(c,w,h)=>{
    c.fillStyle='#879b60';c.fillRect(0,0,w,h);
    for(let i=0;i<23;i++){
      c.fillStyle=i%2?'#19331a0b':'#c6d09216';c.fillRect(i*23,0,23,h);
    }
    for(let j=0;j<4;j++)for(let i=0;i<120*(1<<j);i++){
      c.fillStyle=rand()>.5?'#59602f1a':'#78985a21';
      c.beginPath();c.arc(w*rand(),h*rand(),(.2+rand())*48/(1<<j),0,pi*2);c.fill();
    }
  }),roughness:.92});

  // Raised rim and recessed impeller share one detailed cap across the plant.
  const capGeo=new T.CircleGeometry(1,20).rotateX(-E);
  const fanCap=mat('#fff',{map:bitmap(256,256,(c,w,h)=>{
    c.fillStyle='#18252c';c.fillRect(0,0,w,h);c.translate(128,128);
    for(let i=0;i<8;i++){
      c.rotate(pi/4);
      const g=c.createLinearGradient(0,-29,0,31);
      g.addColorStop(0,'#1a2831');g.addColorStop(.8,'#6b7c87');g.addColorStop(1,'#89969f');
      c.fillStyle=g;c.beginPath();c.moveTo(12,6);c.quadraticCurveTo(41,-31,109,-26);
      c.lineTo(112,12);c.lineTo(12,12);c.fill();
    }
    c.fillStyle='#a1aeb5';c.beginPath();c.arc(0,0,23,0,pi*2);c.fill();
    c.strokeStyle='#98a6ad';c.lineWidth=1.6;
    for(let r=31;r<127;r+=10){c.beginPath();c.arc(0,0,r,0,pi*2);c.stroke()}
    for(let i=0;i<6;i++){c.rotate(pi/3);c.fillRect(0,-2,128,4)}
  }),roughness:.55,metalness:.18});
  function fan(x,y,z,r) {
    drum(x,y+.13*r,z,r,.26*r,lead,1.035*r);
    put(capGeo,x,y+.26*r+.037,z,.925*r,1,.925*r,fanCap);
  }
  function parapet(x,y,z,w,d) {
    box(x,y-.21,z,w,.42,d,roof);
    for(const s of [-1,1]){
      box(x,y+.49,z+s*(d/2-.24),w,1,.49,pearl);
      box(x+s*(w/2-.24),y+.49,z,.49,1,d-.95,tin);
      box(x,y+1.04,z+s*(d/2-.24),w+.18,.14,.67,lead);
      box(x+s*(w/2-.24),y+1.04,z,.66,.14,d-1.11,lead);
    }
  }
  function rail(x1,z1,x2,z2,y,color=steel){
    const n=Math.ceil(Math.hypot(x1-x2,z1-z2)/3.2);
    for(let i=0;i<=n;i++)box(x1+(x2-x1)*i/n,y+.56,z1+(z2-z1)*i/n,.088,1.12,.088,color);
    for(const h of [.52,1.09])pipe([x1,y+h,z1],[x2,y+h,z2],.053,color,6);
  }
  function unit(x,y,z,w,d,h,open=true){
    box(x,y+.36,z,w-.78,.72,d-.78,slate);
    box(x,y+.64+h*.5,z,w,h,d,fluted);
    box(x,y+.69+h,z,w+.31,.22,d+.3,white);
    for(const s of [-1,1]){
      box(x,y+.59+h*.5,z+s*d/2,w-.91,h*.76,.2,louver);
      box(x+s*w/2,y+.68+h*.5,z,d-.73,h*.72,.19,louver,E);
    }
    if(!open)return;
    const nx=Math.max(1,Math.floor(w/4.7)),nz=Math.max(1,Math.floor(d/4.7));
    const r=Math.min(w/nx,d/nz)*.416;
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)
      fan(x+w*((i+.5)/nx-.5),y+.8+h,z+d*((j+.5)/nz-.5),r);
  }
  // Ring road, truck courts, pedestrian crossings and perimeter planting.
  patch(179.5,-374,551,392,-.075,turf);
  patch(179.5,-374,531,372,-.041,road);
  for(const z of [-200,-451])patch(179.5,z,551,12,.003,road);
  for(const x of [-76,352])patch(x,-374,12,392,0,road);
  for(const [x,z,w,d] of [
    [139,-341.5,386,188],[83,-229,139,37],[28,-514,183,94],[237,-514,186,95],
    [406,-368,80,137],[407,-516,76,94],[338.25,-334,12.5,189],[-61,-347,12,177]
  ])patch(x,z,w,d,.039,cement);
  const mark=(x,z,w,d,c=paint,y=.044)=>box(x,y,z,w,.032,d,c);
  for(const z of [-200,-451])for(const [x,w] of [[-89,12],[138,413],[407,96]]){
    for(const s of [-1,1]){
      mark(x,z+s*.147,w,.114,'#d7b76b');
      mark(x,z+s*5.61,w,.175);
    }
  }
  for(const x of [-76,352])for(const [z,d] of [[-513.5,105],[-325.5,232],[-186.5,13]]){
    for(const s of [-1,1]){
      mark(x+s*.147,z,.114,d,'#d7b76b');
      mark(x+s*5.6,z,.16,d);
    }
  }
  for(const x of [-76,352])for(const z of [-200,-451])for(const s of [-1,1]){
    mark(x-s*2.9,z+s*9.83,5.08,.54);
    for(let j=0;j<12;j++)mark(x-5.22+j*.95,z+s*7.77,.47,2.4);
  }
  for(const x of [84,192,-19,296])for(let i=0;i<13;i++)mark(x,-205.32+i*.885,5.4,.46);
  patch(84,-186,8,16,.092,path);
  patch(84,-215,8,18,.112,path);
  function green(x,z,w,d){
    patch(x,z,w,d,.135,curb);patch(x,z,w-.68,d-.68,.18,turf);
  }
  function allee(x,z,n,dx,dz,min=6,t=0,y=.18){
    for(let j=0;j<n;j++)tree(x+dx*j+rand()*.65,z+dz*j+rand()*.65,min+rand()*2.9,t,y);
  }
  for(const [x,w] of [[1,134],[216,241],[406,81]]){
    green(x,-186,w,12);
    allee(x-w/2+6,-186,Math.floor(w/14),14,0,6.6);
  }
  for(const [x,z,d] of [[-89,-327,219],[448,-331,227],[-89,-513,96],[446,-518,92]]){
    green(x,z,10,d);allee(x,z-d/2+4,Math.floor(d/15),0,15,7,2);
  }
  for(const [x,z,w] of [[139,-563,383],[135,-440.56,352],[301,-463,42],[28,-463,153]]){
    green(x,z,w,4.8);
    for(let i=0;i<w/23;i++){
      const a=x-w/2+8+i*23;
      if(Math.min(...[5,90,163,280].map(t=>Math.abs(a-t)))>10)tree(a,z,6+rand()*2,1,.18);
    }
  }
  function pole(x,z,dir){
    cyl(x,.5,z,.29,1,curb,8);
    cyl(x,5,z,.145,10,steel,8,.084);
    box(x+dir,10,z,2.2,.12,.15,slate);
    box(x+dir*2.09,9.97,z,1.26,.19,.56,steel);
    box(x+dir*2.09,9.85,z,1.13,.09,.48,lamp);
  }
  for(const x of [-66,361])for(let i=0;i<8;i++)pole(x,-229-28*i,-1);
  for(let i=0;i<10;i++)for(const z of [-210,-442])pole(-52+i*42,z,1);

  // Main cleanroom block. Three 124-m structural modules have their own
  // service risers, roof strips and intake floor. The front is mostly solid.
  const H=45;
  box(139,22.26,-339,371.49,44.52,171.57,pearl);
  box(139,1.39,-339,372.7,2.78,172.5,steel);
  const bands=[
    [2.77,9.1,brushed],[9.1,12.4,glass],[12.4,15.31,fluted],
    [15.31,28.17,enamel],[28.17,37.56,enamel],[37.56,42.28,louver],[42.28,44.8,pearl]
  ];
  for(const s of [-1,1]){
    const z=-339+s*86, x=139+s*186;
    for(let i=0;i<24;i++){
      const q=-39.25+i*15.5;
      for(const [b,t,m] of bands)box(q,(t+b)/2,z,15.475,t-b,.64,m);
      box(q-7.75,22.16,z+s*.29,.22,44.32,.42,tin);
      for(let j=0;j<7;j++)box(q-6.64+j*2.21,10.75,z+s*.41,.103,3.37,.19,steel);
      if(i%3!==0)box(q,5.71,z+s*.395,11.46,3.45,.29,louver);
      if(i%3===0){
        box(q,1.89,z+s*.42,2.8,3.69,.49,slate);
        box(q,1.81,z+s*.71,2.4,3.36,.16,lead);
        box(q,4.06,z+s*1.52,5.92,.26,2.9,steel);
        box(q,3.88,z+s*2.79,3.31,.1,.15,lamp);
      }
    }
    for(let i=0;i<12;i++){
      const q=-425+(i+.5)*172/12;
      for(const [b,t,m] of bands)box(x,(t+b)/2,q,172/12-.025,t-b,.64,m,E);
      box(x+s*.3,22.16,q-172/24,.44,44.32,.21,tin);
      for(let j=0;j<7;j++)box(x+s*.41,10.75,q-6.15+j*2.05,.17,3.41,.1,steel);
      if(s<0||i<2||i>8)box(x+s*.38,5.77,q,.29,4.06,11.58,louver);
    }
    for(const y of [9.08,12.41,15.35,28.17,37.58,42.32]){
      const c=y===12.41?blue:y===37.58?steel:tin;
      box(139,y,z+s*.4,372.84,y===12.41?.52:.179,.48,c);
      box(x+s*.4,y,-339,.48,y===12.41?.52:.179,172.56,c);
    }
    for(let i=0;i<4;i++){
      const q=-38+i*118;
      box(q,23.01,z+s*2.31,15.59,46.01,5.64,fluted);
      box(q,46.17,z+s*2.31,16.01,.36,5.89,pearl);
      box(q-3.87,22.56,z+s*5.32,6.92,44.76,.46,anthracite);
      box(q-4.65,22.27,z+s*5.65,3.7,42.66,.25,glass);
      for(let j=0;j<11;j++)box(q-4.65,1.1+j*4.12,z+s*5.83,3.9,.26,.23,lead);
      for(const y of [7.6,32.85,40.31])box(q+3.68,y,z+s*5.26,6.46,3.61,.3,louver);
      box(q+2.55,1.88,z+s*5.36,2.83,3.71,.56,slate);
      box(q+2.55,3.97,z+s*6.37,5.31,.25,2.74,pearl);
      for(let j=0;j<3;j++)box(q-1.99+j*.54,22.3,z+s*5.94,.26,43.97,1.05,['#94ae62','#82a461','#cbea95'][j],.15);
    }
  }
  for(const [x,w] of [[-37,12],[84,112],[227,132],[308,19]])shade(x,-250,w*1.86,31,.151,.42);
  // Prefabricated service bays on the south wall. Projecting blade screens,
  // maintenance rails and open undersides cast their own contact shadows.
  for (const [x,w] of [[-9.5,39.5],[169,39.5],[258,85.5]]) {
    const n=Math.round(w/7.7);
    box(x,7.77,-250.74,w,.38,4.56,lead);
    box(x,7.43,-248.57,w,.47,.29,steel);
    box(x,16.01,-251.85,w,.32,2.09,white);
    for(let i=0;i<=n;i++){
      const a=x+w*(i/n-.5);
      box(a,4.05,-248.93,.36,7.26,.39,lead);
      pipe([a,5.51,-248.93],[a,7.64,-251.27],.11,steel,6);
      if(i===n)continue;
      const q=a+w/n*.5;
      box(q,3.54,-251.22,w/n-1.11,5.45,3.13,brushed);
      box(q,3.54,-249.59,w/n-1.51,4.62,.24,louver);
      box(q,.49,-251.19,w/n-.66,.85,3.55,slate);
    }
    for(let i=0;i<Math.floor(w*.83);i++)
      box(x-w/2+.63+i*1.205,11.86,-251.33,.16,7.87,2.9,i%9===1?tin:pearl,.24);
    rail(x-w/2,-248.61,x+w/2,-248.61,7.98);
  }
  parapet(139,H,-339,373,173.1);
  for(let j=0;j<24;j++)box(-39.25+j*15.5,H+.017,-339,.109,.047,171.95,curb);

  // Set-back glass administration wing, raised entrance and double canopy.
  box(84,13.16,-237.75,112,26.24,31.48,glass);
  box(84,1.02,-237.75,112.6,2.04,31.84,slate);
  for(let j=0;j<6;j++){
    const y=5.42+j*4.03;
    box(84,y,-237.75,112.41,.71,31.83,steel);
    box(84,y+.31,-237.75,113.12,.146,32.88,pearl);
    box(84,y+.08,-221.53,112.86,.119,.8,tin);
  }
  for(let j=0;j<=64;j++){
    const q=28+j*1.75;
    box(q,13.32,-221.86,.106,26.49,.22,slate);
    if(Math.abs(q-84)>13.83)box(q,15.83,-221.31,.145,20.2,1.36,pearl,.18);
  }
  for(const s of [-1,1]){
    for(let j=0;j<18;j++)box(84+56.07*s,13.05,-222.12-1.75*j,.19,26.06,.104,slate);
    box(84+s*35.15,3.09,-221.56,39.3,1.96,.21,glass);
    for(const dx of [13,17.1])cyl(84+s*dx,2.51,-214.15,.184,5.02,metal);
    box(84+s*3.48,1.95,-221.36,6.46,3.63,1.55,slate);
    for(let j=0;j<4;j++){
      const q=84+s*(1.215+j*1.51);
      box(q,1.9,-220.51,1.43,3.34,.14,glass);
      box(q,1.34,-220.4,1.44,.084,.085,lamp);
    }
    green(84+s*35.15,-214.48,32.94,8.75);
    allee(84+s*24,-215.21,3,s*10.36,0,5.67,1);
    for(let j=0;j<13;j++)bush(84+s*(20.89+j*2.3),-212.34+rand(),.72+rand()*.61,.18);
  }
  box(84,5.26,-217.07,36.64,.52,10.05,white);
  box(84,4.96,-217.07,36.32,.13,9.71,slate);
  for(let j=0;j<17;j++)box(68+j*2,5.63,-217.07,.116,.24,10.07,tin);
  box(84,4.86,-212.67,32.27,.09,.27,lamp);
  for(const [x,z,yaw] of [[78,-213,.45],[80,-214,2.4],[87,-215,1],[89,-216,3],[84,-207,3]])person(x,.117,z,.98,yaw);
  parapet(84,26.6,-237.72,113.75,33.52);
  for(const x of [39,54,112,127])unit(x,26.6,-238,10.7,7.82,3.26);
  for(let i=0;i<11;i++){
    box(64.3+i*3.8,27.18,-238,3.36,1.16,12.16,tin);
    box(64.3+i*3.8,27.83,-238,3.29,.21,12.08,glass,0,0,-.11);
  }

  // Parallel process lanes extend across all three modules. Large risers
  // have a square base, a stepped collar and a recessed opening at the top.
  function scrubber(x,y,z,height,secondary){
    const R=secondary?1.13:1.75;
    box(x,y+.45,z,R*2.7,.9,R*2.7,slate);
    drum(x,y+3.4,z,1.33*R,5.1,secondary?metal:tin);
    drum(x,y+6.53,z,1.33*R,1.22,metal,.78*R);
    drum(x,y+7.13+height*.5,z,.78*R,height,secondary?pearl:inox);
    for(const dy of [1.32,5.74])drum(x,y+dy,z,1.4*R,.21,steel);
    for(const dy of [7.23,height+5.88])drum(x,y+dy,z,.829*R,.19,lead);
    drum(x,y+7.14+height,z,.86*R,.39,metal,.91*R);
    drum(x,y+7.37+height,z,.774*R,.11,graphite);
    pipe([x,y+3.88,z],[x,y+3.88,z+5.91],.78*R,metal,12);
    drum(x,y+2.18,z+5.58,.81*R,4.35,metal);
  }
  for(const [z,count] of [[-393.85,4],[-355.64,3],[-321.1,5],[-280.5,3]]){
    const w=1.28*(count-1);
    for(let i=0;i<count;i++){
      const v=z+i*1.28-w/2;
      pipe([-40,H+1.6,v],[318,H+1.6,v],.474,i===1?lead:metal,12);
      for(const x of [-39.71,317.73])drum(x,H+.85,v,.475,1.72,metal);
      for(let j=0;j<20;j++)pipe([-38+18.66*j,H+1.6,v],[-37.8+18.66*j,H+1.6,v],.55,steel);
    }
    for(let i=0;i<39;i++)box(-37.9+i*9.33,H+.56,z,.48,1.17,w+1.4,lead);
  }
  for(let i=0;i<12;i++){
    const x=-31.5+31*i;
    unit(x,H,-411,24.13,11.12,6.51,false);
    for(let j=0;j<3;j++){
      const a=x-7.64+j*7.64;
      box(a,H+2.08,-401.46,4.42,3.98,7.99,metal);
      for(let l=0;l<3;l++)box(a,H+2.16,-404.03+2.83*l,4.56,4.09,.178,lead);
      drum(a,H+7.94,-411.4,2.4,1.27,steel);
      drum(a,H+8.76,-411.4,2.84,.49,tin);
    }
    // A row of paired low condensers, offset at the gallery crossings.
    const bx=x+(i%3===0?1.35:0);
    for(const dx of [-6.68,6.68]){
      unit(bx+dx,H,-339.64,10.89,17.04,4.3);
      for(let j=-1;j<=1;j+=2){
        const q=bx+dx+j*2.68;
        pipe([q,H+2.25,-332.5],[q,H+2.25,-325.32],.47);
        drum(q,H+1.18,-325.6,.47,2.39,metal);
        box(q,H+.92,-328.51,1.07,1.81,.51,lead);
      }
    }
  }
  // Opposed extract trains. Gaps are left between banks for cross aisles.
  for(let i=0;i<9;i++){
    const x=-26.3+41.33*i;
    box(x,H+1.22,-375.49,34.49,2.42,23.34,slate);
    box(x,H+2.55,-375.49,34.72,.31,23.54,tin);
    box(x,H+4.29,-366.46,33.48,3.33,4.46,brushed);
    box(x,H+4.49,-364.19,32.27,1.98,.16,louver);
    shade(x,-375.49,56.6,38.38,H+.079,.41);
    rail(x-16.97,-386.98,x+16.97,-386.98,H+2.71);
    rail(x+16.97,-386.98,x+16.97,-363.99,H+2.71);
    for(let j=0;j<5;j++){
      const a=x-12.72+j*6.37, short=(i%3===1&&j%2===0);
      scrubber(a,H+2.71,-375.95,short?5.43:8.03+(i%3)*1.15,short);
      box(a,H+5.67,-383.69,5.63,5.97,4.85,fluted);
      box(a,H+5.61,-386.16,4.59,4.41,.2,louver);
      pipe([a,H+6.63,-382.42],[a,H+6.63,-377.17],1.07,metal,12);
      fan(a,H+8.69,-383.78,1.51);
    }
    if(i<8){
      for(const sx of [19.42,20.86,22.3]){
        pipe([x+sx,H+1.86,-389.24],[x+sx,H+1.86,-359.51],.498);
        for(const z of [-389.24,-359.51])drum(x+sx,H+.95,z,.495,1.93,metal);
      }
      for(let j=0;j<6;j++)box(x+20.86,H+.69,-387+j*5.25,4.44,1.42,.51,lead);
    }
  }
  for(let i=0;i<6;i++){
    const x=-16+i*62;
    const elevation=i%3===1?10.32:8.58;
    unit(x,H,-297.96,53.42,16.18,elevation,false);
    for(let j=0;j<8;j++){
      const a=x-23.38+j*6.7;
      box(a,H+elevation+1.78,-298.31,5.74,2.05,9.3,brushed);
      box(a,H+elevation+2.86,-298.31,5.81,.19,9.52,pearl);
      box(a,H+elevation+1.73,-293.65,5.3,1.31,.16,louver);
      box(a,H+elevation*.53,-289.65,.21,elevation,.53,tin);
      if(j%2===0)continue;
      box(a,H+2.66,-310.97,5.33,5.25,10,metal);
      for(let n=0;n<3;n++)box(a,H+2.67,-308.1-3.54*n,5.46,5.38,.2,lead);
      drum(a,H+6.78,-313.77,1.83,3.04,steel);
      drum(a,H+8.42,-313.77,2.11,.47,metal);
    }
    for(const dx of [-25.61,25.61]){
      drum(x+dx,H+elevation+2.19,-298.13,.098,2.98,steel);
      drum(x+dx,H+elevation+3.79,-298.13,.206,.36,red);
    }
  }
  // A low foreground bank keeps the main roof silhouette legible from +Z.
  for(let i=0;i<24;i++){
    const x=-39.25+i*15.5;
    if(i%8===0||i===23){
      unit(x,H,-266.6,11.44,15.88,5.43,false);
      box(x,H+6.57,-266.6,9.65,.79,12.33,slate);
    }else{
      unit(x,H,-264.65,11.03,7.19,3.59);
      box(x,H+1.41,-272.67,4.73,2.71,9.33,metal);
      for(let j=0;j<3;j++)box(x,H+1.52,-269.74-j*3.23,4.89,2.81,.17,lead);
      box(x,H+1.75,-276.33,7.26,3.54,2.89,fluted);
    }
  }

  // Smaller industrial wings share the same envelope kit and base flashings.
  function hall(x,z,w,d,h,n,windows=false){
    box(x,h/2-.14,z,w-.25,h-.28,d-.22,fluted);
    box(x,1.41,z,w+.4,2.84,d+.51,lead);
    box(x,h-2.37,z,w+.56,.69,d+.58,steel);
    for(const s of [-1,1]){
      const v=z+d*s*.5;
      for(let i=0;i<n;i++){
        const a=x+w*((i+.5)/n-.5),l=w/n;
        box(a,h*.5,v,l-.04,h-.55,.23,i%4===0?fluted:enamel);
        box(a-l/2,h*.5,v+s*.14,.25,h-.5,.49,tin);
        box(a,h-5.7,v+s*.19,l-1.42,3.91,.37,louver);
        if(windows)for(const y of [6.8,12.4]){
          box(a,y,v+s*.13,l-.42,2.46,.36,glass);
          box(a,y+1.36,v+s*.37,l-.32,.17,.81,pearl);
          for(let j=1;j<6;j++)box(a+l*(j/6-.5),y,v+s*.34,.108,2.43,.166,slate);
        }
        else box(a,8,v+s*.21,l-1.9,5.54,.35,louver);
      }
      const m=Math.ceil(d/14);
      for(let i=0;i<m;i++){
        const a=z+d*((i+.5)/m-.5),u=x+w*s*.5;
        box(u,h/2,a,d/m-.04,h-.48,.26,fluted,E);
        box(u+s*.28,h-6.64,a,d/m-1.5,4.5,.4,louver,E);
      }
    }
    parapet(x,h,z,w+.8,d+.8);
  }
  // Central utilities and a bank of induced-draft cooling towers.
  hall(28,-515,168,74,24,12);
  for(let i=0;i<11;i++){
    const x=-46+14.8*i;
    unit(x,24,-539,11.72,13.43,4.15);
    for(const z of [-517,-496]){
      box(x,26.36,z,13.22,4.76,16.48,slate);
      box(x,31.56,z,12.91,5.88,16.13,fluted);
      box(x,31.58,z+8.12,11.56,4.5,.26,louver);
      box(x+6.48,31.58,z,.21,4.5,14.92,louver);
      drum(x,35.27,z,6,1.62,metal,4.79);
      fan(x,36.03,z,4.56);
    }
    for(const dx of [-3.24,3.24])pipe([x+dx,26.49,-534],[x+dx,26.49,-489],.67,metal,12);
  }
  // Receiving and wafer test. Two staggered penthouses face the yard.
  hall(236,-522,164,63,26.5,12,true);
  for(let i=0;i<10;i++){
    const x=163.7+i*16.11;
    unit(x,26.5,-539.5,12.6,12.13,4.12);
    if(i%5===0)continue;
    unit(x,26.5,-510.58,15.1,11.06,5.21,false);
    box(x,28.28,-524.11,4.76,3.56,16.81,metal);
    for(let j=0;j<5;j++)box(x,28.37,-517.28-j*3.57,4.91,3.72,.13,lead);
  }
  hall(407,-389,65,84,21,5);
  for(let i=0;i<4;i++){
    const x=385.06+i*14.77;
    unit(x,21,-417,11.3,12.4,3.93);
    for(const z of [-398,-380,-362]){
      drum(x,22.08,z,6.01,2.21,tin);
      drum(x,23.21,z,6.17,.29,steel);
      drum(x,23.39,z,5.84,.19,'#466573');
      box(x,23.78,z,1.12,.21,12.15,metal);
      drum(x,24.21,z,.94,1.08,lead);
    }
  }
  // Enclosed links cross the ring road at a clear height of 10 m.
  function bridge(x,z,len,angle,utility=false){
    const at=(u,h,v)=>[x+Math.cos(angle)*u+Math.sin(angle)*v,h,z+Math.cos(angle)*v-Math.sin(angle)*u];
    const piece=(u,h,v,w,H,d,m)=>box(...at(u,h,v),w,H,d,m,angle);
    const n=Math.ceil(len/3.2);
    piece(0,10.64,0,len,1.24,8.17,tin);
    if(!utility)piece(0,13.46,0,len,5.49,7.45,glass);
    else for(let j=-2;j<3;j++)pipe(at(-len/2,13.1,j*1.41),at(len/2,13.1,j*1.41),.59,j%2?metal:lead,12);
    for(const v of [-3.81,3.81]){
      for(let j=0;j<=n;j++){
        const a=len*(j/n-.5);
        piece(a,13.49,v,.18,5.29,.21,slate);
        if(utility&&j<n)pipe(at(a,11.08,v),at(a+len/n,15.97,v),.112,steel,6);
      }
      piece(0,15.97,v,len,.4,.39,steel);
    }
    if(!utility)piece(0,16.41,0,len,.55,8.29,pearl);
    for(const s of [-1,1]){
      const a=s*(len/2-9.83);
      for(const v of [-2.93,2.93])piece(a,5.04,v,1.08,10.13,.92,tin);
      piece(a,9.58,0,1.86,1.08,8.34,lead);
    }
  }
  bridge(5,-451.5,54,E,true);
  bridge(90,-451.5,54,E,true);
  bridge(163,-457.75,66.4,E);
  bridge(280,-457.75,66.4,E);
  bridge(349.75,-376,50.2,0,true);

  // The concrete water court, four bulk vessels and the gas pad.
  for(let i=0;i<4;i++){
    const x=378.7+i*18.85,z=-333.83;
    shade(x,z,24.3,25.9,.094,.42);
    drum(x,.66,z,7.92,1.31,lead);
    drum(x,10.22,z,7.49,17.92,pearl);
    drum(x,19.92,z,7.5,1.61,tin,1.46);
    drum(x,21.01,z,1.5,.57,metal);
    for(let j=0;j<7;j++)drum(x,1.83+j*2.83,z,7.548,.15,lead);
    drum(x,16.58,z,7.56,.86,blue);
    for(let j=0;j<20;j++){
      const pt=t=>[x+7.3*Math.cos(t),20.31,z+7.3*Math.sin(t)];
      pipe(pt(j*pi/10),pt((j+1)*pi/10),.063,steel,6);
      if(j%2===0)pipe(pt(j*pi/10),[pt(j*pi/10)[0],18.97,pt(j*pi/10)[2]],.063,steel,6);
    }
    for(const dx of [-.47,.47])pipe([x+dx,.51,z+7.77],[x+dx,20.33,z+7.77],.057,steel,6);
    for(let j=0;j<40;j++)box(x,.58+j*.5,z+7.77,.97,.077,.089,steel);
    pipe([x+6.6,13,z],[x+8.78,13,z],.41);
    drum(x+8.78,8.48,z,.41,9.21,metal);
    pipe([x+8.78,4.11,z],[x+8.78,4.11,z-14.1],.41);
  }
  for(let i=0;i<9;i++){
    const x=377+i*7.52,z=-311.92;
    const h=(i%3===0?19:15.2)+rand()*1.34;
    drum(x,.82,z,2.77,1.64,steel);
    drum(x,1.97,z,1.88,.75,metal,2.53);
    drum(x,2.35+h/2,z,2.53,h,white);
    drum(x,2.85+h,z,2.53,1.13,white,1.82);
    drum(x,3.55+h,z,1.82,.33,pearl,.64);
    drum(x,3.78+h,z,.64,.27,metal);
    for(const y of [2.67,h+1.93])drum(x,y,z,2.57,.14,lead);
    drum(x,h+.16,z,2.56,1.01,i%3===0?steel:blue);
    pipe([x,3.79+h,z],[x,3.79+h,z-3.54],.195);
    drum(x,3.11+h*.5,z-3.54,.195,h+1.44,metal);
    for(let j=0;j<4;j++)box(x,3.61+j*3.59,z-2.85,.13,.26,1.64,lead);
  }
  for(const z of [-320,-318.58]){
    pipe([370,2.38,z],[439,2.38,z],.52,metal,12);
    for(let i=0;i<12;i++)box(371+i*6,1,z,.45,1.96,1.17,slate);
  }
  // Electrical distribution yard, transformer fins and porcelain insulators.
  for(let j=0;j<3;j++){
    const z=-487.62-j*24.77;
    for(const x of [386,418]){
      box(x,.62,z,19.52,1.21,16.82,lead);
      box(x,4.67,z,12.21,6.93,9.19,brushed);
      box(x,8.32,z,12.71,.56,9.73,metal);
      for(const s of [-1,1]){
        for(let i=0;i<15;i++)box(x-5.67+i*.813,4.59,z+s*5.73,.26,6.41,2.81,steel);
        pipe([x-5.77,7.82,z+s*6.09],[x+5.68,7.82,z+s*6.09],.34,lead);
      }
      for(let i=0;i<3;i++){
        const a=x-3.5+i*3.52;
        cyl(a,10.14,z,.49,3.53,dark,8,.27);
        for(let u=0;u<5;u++)cyl(a,9.13+u*.58,z,.64-.048*u,.19,lead,8);
        pipe([a,11.86,z],[a,14.68,z-6.57],.082,steel,6);
      }
    }
    for(const x of [374,403,432]){
      for(const dx of [-1.23,1.23])box(x+dx,7.57,z-6.58,.27,15.14,.28,steel);
      for(let i=0;i<6;i++)pipe([x-1.23,2.51*i,z-6.58],[x+1.23,2.51*(i+1),z-6.58],.1,steel,6);
      if(j!==0)pipe([x,14.9,z-6.58],[x,14.9,z+18.19],.079,steel,6);
    }
    box(403,14.68,z-6.58,61.1,.38,.48,steel);
  }
  // Fencing uses horizontal rails and closely spaced interior uprights.
  function fence(x1,z1,x2,z2) {
    const n=Math.ceil(Math.hypot(x1-x2,z1-z2)/3.48);
    for(let i=0;i<=n;i++)box(x1+(x2-x1)*i/n,1.27,z1+(z2-z1)*i/n,.114,2.57,.114,steel);
    for(const y of [.37,1.39,2.38])pipe([x1,y,z1],[x2,y,z2],.067,slate,6);
  }
  fence(366,-561,441,-561);fence(441,-561,441,-468);
  fence(366,-561,366,-468);fence(366,-468,399,-468);fence(410,-468,441,-468);
  fence(365,-430,365,-385);fence(365,-367,365,-304);
  fence(365,-304,437,-304);fence(444,-429,444,-303);
  // Retention basin southeast of the gas compound.
  function basin() {
    const x=405,z=-253;
    green(x,z,78,82);
    const outline=new T.Shape();
    const points=[];
    for(let i=0;i<60;i++){
      const a=i*pi/30;
      const val=f=>Math.sign(f)*Math.pow(Math.abs(f),.56);
      points.push(new T.Vector2(val(Math.cos(a))*(31+1.7*Math.cos(a*4)),
        val(Math.sin(a))*(31+1.57*Math.sin(a*7))));
    }
    outline.setFromPoints(points);
    const geo=new T.ShapeGeometry(outline).rotateX(-E);
    const water=mat('#4b706d',{metalness:.18,roughness:.27});
    put(geo,x,.205,z,1.052,1,1.07,'#b2ae91');
    put(geo,x,.237,z,1,1,1,water);
    for(let i=0;i<22;i++){
      const p=points[Math.floor(i*60/22)];
      bush(x+p.x*1.08,z-p.y*1.093,.78+rand()*.83,.18);
    }
    allee(369,-286,7,0,9.68,6.59,2);
    allee(380,-216,6,9,0,5.6,1);
    box(406,.43,-219.21,2.83,.41,12.02,lead);
    rail(404.71,-224.81,404.71,-213.3,.65);
    rail(407.28,-224.81,407.28,-213.3,.65);
  }
  basin();

  // A low-cost two-piece car shell: glasshouse and paint share the same
  // cross-sections. All wheel rims are included in one trim geometry.
  function carShape() {
    const body=[],trim=[],colors=[];
    function face(a,b,c,finish) {
      if(!finish){body.push(...a,...b,...c);return}
      const rgb=new T.Color(finish);
      trim.push(...a,...b,...c);
      for(let i=0;i<3;i++)colors.push(rgb.r,rgb.g,rgb.b);
    }
    function quad(a,b,c,d,finish){face(a,b,c,finish);face(a,c,d,finish)}
    const ring=(y,w,front,back,corner)=>[
      [front,y,w-corner],[front-corner,y,w],[back+corner,y,w],[back,y,w-corner],
      [back,y,-w+corner],[back+corner,y,-w],[front-corner,y,-w],[front,y,-w+corner]];
    const rings=[ring(.18,.88,2.14,-2.16,.22),ring(.54,.94,2.28,-2.28,.17),
      ring(.84,.951,2.25,-2.21,.17),ring(.98,.9,1.41,-1.89,.19),
      ring(1.47,.782,.57,-1.54,.21),ring(1.53,.715,.49,-1.44,.24)];
    for(let j=0;j<5;j++)for(let i=0;i<8;i++){
      const p=rings[j],q=rings[j+1],n=(i+1)%8;
      quad(p[i],q[i],q[n],p[n],j===3?'#293f4b':j===0?'#353b40':null);
      if(j===4)face(q[i],[-.43,1.58,0],q[n]);
    }
    for(const s of [-1,1]){
      const draw=(a,b,c,d,m)=>s===1?quad(a,b,c,d,m):quad(d,c,b,a,m);
      draw([-.51,.96,s*.917],[-.5,1.48,s*.794],[-.61,1.48,s*.794],[-.62,.96,s*.917],graphite);
      for(const ax of [-1.42,1.42]){
        for(let j=0;j<8;j++){
          const a=j*pi/4,b=a+pi/4;
          const pt=(t,r)=>[ax+Math.cos(t)*r,.36+r*Math.sin(t),s*.978];
          draw(pt(a,.36),pt(b,.36),pt(b,.192),pt(a,.192),'#192026');
          const q=pt(a,.189),v=pt(b,.189);
          face(s===1?q:v,s===1?v:q,[ax,.36,s*.979],lead);
        }
      }
      const dx=s*2.286;
      for(const i of [-1,1]){
        const v=i*.62;
        draw([dx,.57,v-.166],[dx,.79,v-.166],[dx,.79,v+.166],[dx,.57,v+.166],s===1?white:'#922622');
      }
    }
    function build(list,vc){
      const shape=new T.BufferGeometry();
      shape.setAttribute('position',new T.Float32BufferAttribute(list,3));
      if(vc)shape.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      shape.computeVertexNormals();return shape;
    }
    return [build(body,false),build(trim,true),new T.MeshStandardMaterial({roughness:.58,vertexColors:true})];
  }
  const [chassis,trim,trimMat]=carShape();
  function car(x,z,ang){
    const l=.85+rand()*.24,h=rand()<.42?1.13:.98, w=.92+rand()*.14;
    const color=pick([pearl,steel,'#913a32',dark,white,white,tin,graphite,'#41607c','#242d33','#80766e']);
    put(chassis,x,.043,z,l,h,w,color,ang);
    put(trim,x,.043,z,l,h,w,trimMat,ang);
    shade(x,z,6.93,3.43,.088,.47,ang);
  }
  function parking(cx,bays){
    const W=bays*2.91;
    patch(cx,-228.76,W+1.86,35.81,.006,road);
    green(cx,-228.82,W+.47,1.81);
    for(let i=0;i<Math.floor(W/14);i++)tree(cx-W/2+6+14*i,-228.89,5.55+rand()*1.93,1,.18);
    for(const [z,s] of [[-244.07,-1],[-232.7,1],[-225.04,-1],[-213.44,1]]){
      for(let j=0;j<=bays;j++){
        const a=cx-W/2+j*2.91;
        mark(a,z,.105,5.38);
        if(j===bays)break;
        if(rand()<.74)car(a+1.46+(rand()-.5)*.24,z+(rand()-.5)*.37,s*E+(rand()-.5)*.083);
      }
    }
  }
  parking(-23.3,19);parking(187.2,21);parking(260.25,22);
  for(const x of [11.92,149.22,223.16,300.54]){
    for(const z of [-244.05,-232.6,-224.69,-213.77])green(x,z,4.91,5.51);
    for(const z of [-232.6,-213.77])tree(x,z,7.57,0,.18);
  }
  for(let j=0;j<4;j++)car(349.21,-282-j*45,E);
  car(-79.12,-311,-E);car(106,-448.1,pi);car(219,-203,0);

  // Freight apron, rubber seals, parked trailers and tractor units.
  function bay(x,z,ang,index) {
    const p=(u,v,w)=>[x+u*Math.cos(ang)+w*Math.sin(ang),v,z+w*Math.cos(ang)-u*Math.sin(ang)];
    const b=(u,v,w,W,H,D,m)=>box(...p(u,v,w),W,H,D,m,ang);
    b(0,2.87,.35,4.72,5.73,.8,slate);
    b(0,2.83,.78,3.89,5.31,.49,graphite);
    b(0,3.08,1.08,3.27,3.81,.16,brushed);
    b(0,1.08,1.21,3.44,.18,.19,amber);
    for(const dx of [-1,0,1])b(dx,3.29,1.21,.75,.35,.13,dark);
    for(const s of [-1,1]){
      b(s*2.28,.76,1.65,.18,1.52,.19,amber);
      b(s*1.92,.099,9.16,.13,.03,14.29,paint);
    }
    b(0,5.95,1.4,1.41,.2,.26,lamp);
    if(index%3===0)return;
    const tint=index%2?steel:blue;
    b(0,1.12,8.42,2.49,.38,13.41,dark);
    b(0,2.77,8.42,2.66,3.04,13.55,index%4===0?tin:white);
    b(0,1.53,8.42,2.74,.34,13.67,tint);
    b(0,4.32,8.42,2.71,.12,13.65,pearl);
    for(const dz of [2.12,3.46])pipe(p(-1.39,.6,dz),p(1.39,.6,dz),.52,graphite,12);
    for(const s of [-1,1]){
      b(s*.96,.49,12.33,.16,.99,.31,slate);
      b(s*1.24,2.56,15.3,.12,3.52,.15,lead);
      b(s*.62,2.71,15.3,.07,2.61,.12,slate);
    }
    if(index%2===0)return;
    b(0,1.12,17.31,2.5,.48,6.37,steel);
    b(0,1.98,17.34,2.49,1.64,3.74,tint);
    b(0,3.07,17.34,2.47,.97,3.48,dark);
    b(0,3.81,17.12,2.61,.61,3.03,tint);
    b(0,1.91,19.49,2.21,1.51,2.29,tint);
    b(0,1.69,20.72,1.74,1.32,.22,louver);
    for(const a of [-1,1]){
      b(1.17*a,3.21,16.44,.29,1.21,1.43,tint);
      b(1.01*a,1.48,20.71,.39,.33,.15,lamp);
    }
    for(const dz of [13.66,15.01,19.29])pipe(p(-1.31,.62,dz),p(1.31,.62,dz),.54,graphite,12);
  }
  box(326.78,6.38,-315,3.49,.61,78.52,tin);
  box(328.62,6.36,-315,.19,.65,78.53,blue);
  for(let j=0;j<12;j++)bay(325.32,-351.4+j*6.57,E,j);
  box(228,6.39,-488.62,85.63,.65,3.76,tin);
  for(let j=0;j<12;j++)bay(189.5+j*7.14,-490.37,0,j+2);

  // Freight entrance gatehouse and planted edge beside the docks.
  patch(338.32,-246,12.6,24.75,.119,path);
  box(338,1.95,-246,7.42,3.8,12.21,pearl);
  box(338,2.49,-246,7.76,1.41,12.36,glass);
  box(338,4.01,-246,9.31,.48,13.41,tin);
  for(const x of [345.26,358.69]){
    box(x,.71,-247,.59,1.38,.83,amber);
    box(x,2.91,-247,.12,4.4,.15,white);
    for(let j=0;j<4;j++)box(x,1.41+j*.92,-247,.128,.31,.16,'#b63c32');
  }
  green(324,-226.53,19.45,12.08);
  for(let j=0;j<3;j++)tree(317.3+j*6.19,-226.53,6.21+rand()*2.9,1,.18);
}
