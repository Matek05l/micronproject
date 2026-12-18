import * as THREE from 'three';

// A compressed architectural interpretation of the Boise ID1 program. Metres.
// The front is +Z. The north yard handles freight, power and thermal utilities.
export function makeFab(kit) {
  const {box, cyl, beam, sign, mat, glow, shade, logo, glass, bitmap, person} = kit;
  const pi = Math.PI, east = pi/2;
  const ice='#f2f5f6', porcelain='#e5ebee', tin='#c4cdd3', precast='#b2bcc2', grey='#919fab';
  const slate='#61717b', steel='#445865', dark='#1e303d', black='#19232b';
  const blue='#0953a6', navy='#153960', line='#2b96c7', yellow='#f6b548';
  const zinc=mat('#c3cfd5',{metalness:.27,roughness:.43});
  const nickel=mat('#8c9da7',{metalness:.32,roughness:.34});
  const lamp=glow('#f2f6f7','#fff2c6'), led=glow('#82caf0','#4bbfff'), beacon=glow('#da4e36','#ff3520');
  let seed=8734;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  // Pressed metal siding. The material represents a wall cassette; seams,
  // fluted profiles and roller marks remain legible on the approach.
  function skin(base, split, highlight, cols, rows, ribCount=0) {
    const map=bitmap(512,512,(c,w,h)=>{
      c.fillStyle=base; c.fillRect(0,0,w,h);
      for(let i=0;i<cols;i++) for(let j=0;j<rows;j++){
        const x=i*w/cols,y=j*h/rows;
        c.fillStyle='rgba(25,41,61,'+(random()*.056)+')';
        c.fillRect(x,y,w/cols,h/rows);
        const grad=c.createLinearGradient(0,y,0,y+h/rows);
        grad.addColorStop(0,'rgba(32,46,57,.09)');
        grad.addColorStop(.08,'rgba(10,33,40,.016)');
        grad.addColorStop(1,'rgba(255,255,255,.04)');
        c.fillStyle=grad;c.fillRect(x,y,w/cols,h/rows);
        c.fillStyle=split;c.fillRect(x,y,w/cols,1.8);c.fillRect(x,y,1.6,h/rows);
        c.fillStyle=highlight;c.fillRect(x+2,y+2,w/cols-2,1.4);
      }
      for(let j=0;j<ribCount;j++){
        c.fillStyle='#13283830';c.fillRect(j*w/ribCount,0,1.7,h);
        c.fillStyle='#ffffffaf';c.fillRect(j*w/ribCount+1.9,0,2.1,h);
      }
      const data=c.getImageData(0,0,w,h);
      for(let j=0;j<data.data.length;j+=4){
        const amt=(random()-.5)*8;
        for(let i=0;i<3;i++) data.data[j+i]+=amt;
      }
      c.putImageData(data,0,0);
    });
    return mat('#ffffff',{map,roughness:.67,metalness:.05});
  }
  const enamel=skin('#f1f5f5','#9dabb2','#ffffff',4,4);
  const corrugated=skin('#d5dde0','#8898a4','#f4f9fa',4,2,48);
  const gasket=skin('#afbdc5','#6a7e8d','#e2e8eb',4,4,36);
  const powder=skin('#135fb1','#123f7b','#3479b7',4,5);
  const grille=skin('#556570','#20303c','#92a4b2',5,18);
  const roof=skin('#d2d7d9','#a8b3b8','#dee6e8',12,6);
  const apron=skin('#b8baba','#899397','#d0d0cc',8,8);
  const tube=(a,b,r=.075,color=zinc,n=10)=>beam(a,b,r,color,n);
  const drum=(x,y,z,r,h,color,rt=r)=>cyl(x,y,z,r,h,color,24,rt);
  function pipe(points,r,color=zinc) {
    const vs=points.map(p=>new THREE.Vector3(...p));
    let last=vs[0];
    const join=p=>{
      if(p.distanceTo(last)>.001){
        const extra=p.clone().sub(last).setLength(.2*r);
        tube(last.clone().sub(extra).toArray(),p.clone().add(extra).toArray(),r,color,12);
      }
      last=p;
    };
    for(let i=1;i<vs.length-1;i++){
      const curr=vs[i], a=vs[i-1].clone().sub(curr), b=vs[i+1].clone().sub(curr);
      const bend=Math.min(r*2.7,a.length()*.45,b.length()*.45);
      a.setLength(bend); b.setLength(bend);
      for(let j=0;j<=4;j++)join(curr.clone().addScaledVector(a,1-Math.sin(j*pi/8)).addScaledVector(b,1-Math.cos(j*pi/8)));
    }
    join(vs[vs.length-1]);
  }
  function rail(x1,z1,x2,z2,y,color=slate) {
    const n=Math.ceil(Math.hypot(x1-x2,z1-z2)/2.5);
    for(let i=0;i<=n;i++)box(x1+(x2-x1)*i/n,y+.55,z1+(z2-z1)*i/n,.073,1.1,.073,color);
    for(const dy of [.53,1.09])tube([x1,y+dy,z1],[x2,y+dy,z2],.049,color,6);
  }
  function louver(x,y,z,w,h,ang=0) {
    const add=(dx,dy,dz,W,H,D,c)=>box(x+dx*Math.cos(ang)+dz*Math.sin(ang),y+dy,z+dz*Math.cos(ang)-dx*Math.sin(ang),W,H,D,c,ang);
    add(0,0,0,w,h,.28,grille);
    for(const side of [-1,1]) add(0,side*(h*.5-.064),.078,w,.128,.33,slate);
    const count=Math.ceil(w/2.4);
    for(let i=0;i<=count;i++)add(w*(i/count-.5),0,.154,.09,h,.17,grey);
  }
  function deck(x,y,z,w,d) {
    box(x,y-.19,z,w,.38,d,roof);
    for(const s of [-1,1]){
      box(x,y+.39,z+s*(d/2-.16),w,.78,.32,porcelain);
      box(x+s*(w/2-.16),y+.39,z,.32,.78,d,tin);
      box(x,y+.82,z+s*(d/2-.16),w+.18,.115,.52,grey);
      box(x+s*(w/2-.16),y+.82,z,.52,.115,d-.7,grey);
    }
  }
  function ventFan(x,y,z,r) {
    drum(x,y+.16*r,z,r,.32*r,grey,1.055*r);
    drum(x,y+.33*r,z,.917*r,.055*r,dark);
    for(let j=0;j<6;j++){
      const a=j*pi/3;
      box(x+.515*r*Math.cos(a),y+.38*r,z-.515*r*Math.sin(a),.62*r,.053*r,.215*r,slate,a+.27);
    }
    drum(x,y+.467*r,z,.189*r,.185*r,zinc);
    box(x,y+.466*r,z,1.87*r,.045*r,.055*r,tin);
  }
  function chiller(x,y,z,s=1){
    shade(x,z,12*s,13*s,y+.043,.35);
    for(const d of [-1,1])box(x+d*2.4*s,y+.27*s,z,.65*s,.54*s,7.36*s,steel);
    box(x,y+1.89*s,z,6.8*s,2.76*s,7.19*s,porcelain);
    for(const side of [-1,1]){
      box(x,y+1.89*s,z+side*3.59*s,6.21*s,2.11*s,.14,grille);
      box(x+side*3.41*s,y+1.89*s,z,6.68*s,2.11*s,.14,grille,east);
      box(x+side*3.48*s,y+1.89*s,z,.22*s,2.31*s,.19*s,tin);
      box(x,y+1.89*s,z+side*3.66*s,.22*s,2.36*s,.2*s,tin);
    }
    box(x,y+3.32*s,z,7.02*s,.22*s,7.44*s,ice);
    for(const dx of [-1.64,1.64]) for(const dz of [-1.78,1.78])ventFan(x+dx*s,y+3.43*s,z+dz*s,1.32*s);
  }
  function ahu(x,y,z,w,d,h) {
    shade(x,z,w*1.65,d*1.85,y+.04,.35);
    box(x,y+.24,z,w-.5,.48,d-.5,steel);
    box(x,y+.38+h/2,z,w,h,d,corrugated);
    box(x,y+.39+h,z,w+.16,.17,d+.19,ice);
    louver(x,y+.5+h/2,z+d/2,w-.92,h*.65);
    louver(x+w/2,y+.46+h/2,z,d-.81,h*.65,east);
    for(let i=1;i<w/3;i++)box(x-w/2+i*3,y+.5+h,z,.097,.097,d,grey);
  }

  // Site paving. Interior access lanes meet the campus roads at the three gates.
  box(108,-.127,-52,227.92,.31,177.94,'#515760');
  box(73,.054,-20,157,.11,111.7,'#cccac3');
  box(27,.056,35.6,8,.112,2.8,'#cccac3');
  box(156.4,.039,-31.6,10.38,.05,47,apron);
  box(197,.047,-21,46,.051,109,apron);
  box(77.5,.04,-113,163,.068,48,apron);
  box(197,.04,-114,46,.067,46,apron);
  for(const s of [-1,1]){
    for(const [z,d] of [[-111.5,50],[-22.5,108.5]])box(167+s*.095,.048,z,.095,.026,d,'#d3b564');
    for(const [x,w] of [[78,160],[198,43]])box(x,.047,-82+s*.095,w,.025,.095,'#d3b564');
  }
  for(const x of [161.88,172.12]){
    for(const [z,d] of [[-114,52],[-21.5,108.5]])box(x,.046,z,.13,.025,d,'#d9dcd7');
  }
  for(const z of [-86.55,-77.45])for(const [x,w] of [[78,160],[198,43]])box(x,.045,z,w,.023,.14,'#dcdfdb');
  for(const z of [29.9,-74,-90])for(let i=0;i<12;i++)box(162.6+i*.8,.066,z,.4,.036,2.8,ice);
  for(const [x,z] of [[164.3,33],[169.7,-71],[164.3,-93]])box(x,.064,z,4.27,.04,.48,ice);
  for(const z of [-132,-94,-69,-10,28])for(const x of [160,174]){
    if(x===160 && z===-10)continue;
    const dx=x<167?1:-1;
    cyl(x,.43,z,.25,.86,precast);
    cyl(x,5,z,.108,10,slate,8,.073);
    tube([x,9.42,z],[x+dx*1.79,10.04,z],.085,slate);
    box(x+dx*2,10.03,z,1.02,.16,.53,steel);
    box(x+dx*2,9.94,z,.89,.06,.47,lamp);
  }

  // The fabrication building. Four inhabited/service levels within a tall
  // opaque process envelope, a smaller public entrance volume to the south.
  shade(75,-24,213,147,.142,.47);
  box(73.5,19.36,-26,153.66,38.72,95.3,precast);
  box(73.5,1.47,-26,154.56,2.94,96.12,slate);
  const bands=[
    [2.91,8.85,gasket],[8.85,9.18,steel],[9.18,12.27,glass],[12.27,13.07,blue],
    [13.07,13.27,line],[13.27,22.26,corrugated],[22.26,30.77,enamel],
    [30.77,34.87,gasket],[34.87,38.92,porcelain]
  ];
  for(const [bottom,top,material] of bands){
    const y=(bottom+top)*.5,h=top-bottom;
    for(const s of [-1,1]){
      for(let i=0;i<10;i++)box(4.2+i*15.4,y,-26+s*47.73,15.383,h,.61,material);
      for(let i=0;i<6;i++)box(73.5+s*76.77,y,14-i*16,16-.018,h,.58,material,east);
    }
  }
  for(const y of [8.78,12.32,22.28,30.79,34.86,38.68])box(73.5,y,-26,154.36,.18,96.42,y===12.32?navy:grey);
  for(const s of [-1,1]){
    for(let i=0;i<=10;i++){
      const x=-3.5+i*15.4,z=-26+s*48.16;
      box(x,19.42,z,.39,38.84,.44,porcelain);
      if(i===10)continue;
      louver(x+7.7,32.87,z,13.89,3.01,s>0?0:pi);
      for(let j=1;j<8;j++)box(x+j*1.925,10.75,z,.101,3.22,.19,steel);
      if(s>0&&i<4)continue;
      louver(x+7.7,5.34,z,10.04,3.48,s>0?0:pi);
      box(x+1.3,1.58,z,1.66,3.15,.42,steel);
      box(x+1.3,1.55,z+.26*s,1.43,2.83,.13,grey);
      box(x+1.3,3.54,z+.36*s,1,.17,.34,lamp);
    }
    for(let i=0;i<=6;i++){
      const x=73.5+s*77.1,z=22-i*16;
      box(x,19.42,z,.43,38.84,.37,porcelain);
      if(i===6) continue;
      louver(x,32.87,z-8,14.55,3.01,s*east);
      for(let j=1;j<8;j++)box(x,10.75,z-2*j,.21,3.14,.11,steel);
      if(s<0||i===0||i===5)louver(x,5.55,z-8,11.86,3.92,s*east);
    }
  }
  deck(73.5,39,-26,154.69,96.7);
  // Glazed return at grade, monumental folded white entrance portal.
  box(26.9,8.4,25.11,53.01,16.76,6.18,glass);
  box(26.9,27.34,26.01,53.39,21.88,8.15,enamel);
  box(26.9,16.55,26.06,53.88,.5,8.27,navy);
  box(26.9,16.31,26.12,53.83,.095,8.31,led);
  box(26.9,38.51,25.89,54.1,.55,8.72,ice);
  for(let i=0;i<=28;i++)box(.48+1.887*i,8.15,28.28,.116,16.33,.26,steel);
  for(const y of [1,4.5,8.5,12.5])box(26.9,y,28.27,52.95,.16,.24,navy);
  for(const s of [-1,1]){
    box(27+s*26.73,8.24,25.55,.97,16.44,7.92,ice);
    for(let j=0;j<8;j++)box(27+s*(11.7+j*1.81),8.09,28.81,.22,16.18,1.6,porcelain,.21*s);
    for(const dx of [6.9,10.3]){
      cyl(27+s*dx,2.62,33.08,.14,5.2,zinc);
      tube([27+s*dx,4.09,33.08],[27+s*dx,5.08,31.12],.06,zinc);
    }
    const a=27+s*2.24;
    box(a,1.89,28.69,3.93,3.58,.89,steel);
    for(const d of [-1,1]){
      box(a+d*.93,1.85,29.21,1.76,3.2,.2,glass);
      box(a+d*.93,1.43,29.34,1.76,.085,.08,led);
    }
  }
  logo(27,27.36,30.24,36.9);
  box(27,5.31,31.21,23.5,.55,7.41,ice);
  box(27,5.03,31.21,23.34,.152,7.28,navy);
  box(27,4.94,34.56,22.64,.073,.15,lamp);
  for(let i=0;i<11;i++)box(16.6+i*2.08,5.627,31.18,.107,.116,7.43,tin);
  sign('VISITOR CENTER',27,4.24,28.55,7.3,.73,ice,null);
  for(const [x,z,a] of [[25,31,.4],[28.13,32.4,2.6],[29.24,32.8,-1.7],[19.1,34,2.8]])person(x,.12,z,1,a);
  // Projecting service cores break up the long southern elevation.
  for(const x of [62.5,100.8,139.1]){
    box(x,19.75,24.3,10.51,39.5,4.59,corrugated);
    box(x,39.72,24.3,10.89,.44,4.96,tin);
    box(x-3.68,19.58,26.75,2.66,38.33,.67,glass);
    for(let j=0;j<10;j++)box(x-3.68,1.97+3.87*j,27.09,2.64,.18,.19,grey);
    for(const dx of [-5.14,-2.16])box(x+dx,19.7,26.78,.31,39.31,1.25,ice);
    box(x+1.47,1.81,26.77,2.41,3.61,.36,slate);
    box(x+1.47,3.67,27.38,4.33,.25,2.23,tin);
    box(x+1.47,3.49,28.3,2.36,.09,.16,lamp);
    if(x<120){
      for(const y of [11.53,31.25])louver(x+1.42,y,26.67,5.67,3.24);
    }else{
      box(x+1.45,23.88,26.91,7.28,31.55,.84,powder);
      sign('ID1',x+1.45,34.07,27.43,5.66,3.08,ice,null);
      box(x+1.45,8.15,26.96,7.36,.25,.93,line);
    }
  }
  for(const x of [81.6,119.8]){
    box(x,8.72,23.15,27.76,.26,2.24,grey);
    for(let j=0;j<14;j++)box(x-13+j*2,10.7,23.3,.17,3.69,2.33,porcelain,.26);
    for(let j=0;j<2;j++){
      const q=x-7.7+j*15.4;
      box(q,1.37,24.21,7.82,2.71,3.99,tin);
      louver(q,1.51,26.21,7.4,1.66);
      for(let k=0;k<4;k++)box(q-2.85+k*1.9,2.84,24.2,1.73,.26,3.4,grey);
    }
  }
  logo(150.78,23.26,-6.8,28.55,east);
  // Concrete pads, sealed loading doors and rubber dock bumpers.
  function dock(x,z,ang,index) {
    const place=(dx,y,dz,w,h,d,c)=>box(x+dx*Math.cos(ang)+dz*Math.sin(ang),y,z+dz*Math.cos(ang)-dx*Math.sin(ang),w,h,d,c,ang);
    place(0,2.75,.41,4.34,5.46,.85,steel);
    place(0,2.58,.9,3.79,5.12,.39,black);
    place(0,2.97,1.12,3,3.63,.092,tin);
    for(let i=1;i<8;i++)place(0,1.2+i*.45,1.194,3,.047,.045,slate);
    for(let i=-1;i<=1;i++)place(i*.89,3.22,1.225,.71,.3,.044,dark);
    place(0,.92,1.15,3.4,.27,.25,yellow);
    for(const dx of [-2.04,2.04]){
      place(dx,.69,1.52,.23,1.4,.23,yellow);
      place(dx,.91,1.52,.24,.21,.24,dark);
    }
    sign(String(index).padStart(2,'0'),x+1.16*Math.sin(ang),5.18,z+1.16*Math.cos(ang),1.3,.7,ice,navy,ang);
    place(0,5.8,1.53,1.7,.1,.19,lamp);
  }
  for(let i=0;i<6;i++) {
    const z=-18-i*5.7;
    dock(150.55,z,east,i+1);
    for(const s of [-1,1])box(156.73,.08,z+s*1.77,9.2,.03,.099,'#ddd7b0');
  }
  box(151.87,6.11,-32.25,2.72,.43,35.5,tin);
  box(153.26,6.13,-32.25,.17,.51,35.54,blue);

  // Vertical colored battens on charcoal, inspired by the Boise elevation.
  const blades=['#b3c738','#99b538','#679647','#407761','#e2c442'];
  for(const x of [81.6,119.8]){
    box(x,22.17,22.61,27.78,17.4,.51,'#34434c');
    for(let i=0;i<36;i++){
      const q=x+(i-17.5)*.755;
      const t=(i+Math.floor(x))%17;
      const accent=[0,3,4,8,12,13,16].includes(t);
      const h=accent?12+random()*5.32:17.44;
      const y=accent?(i%2===0?13.45+h/2:30.89-h/2):22.17;
      box(q,22.17,22.98,.125,17.4,.37,steel);
      box(q,y,23.27,accent?.41:.134,h,.65,accent?blades[(i*3)%5]:slate,.24);
    }
    for(const y of [13.35,31])box(x,y,23.02,27.81,.22,1.58,porcelain);
  }

  // Air intakes, maintenance passageways, extract plenums and pipe galleries.
  const top=39;
  for(let i=0;i<10;i++){
    const x=4.2+i*15.4;
    ahu(x,top,10.75,11.44,6.42,3.54);
    box(x,40.44,1.15,5.23,2.77,12.85,zinc);
    for(let k=0;k<5;k++)box(x,40.47,-4.76+k*2.99,5.36,2.9,.129,grey);
    box(x,40.49,-5.27,10.1,3.01,3.44,corrugated);
    for(const s of [-1,1]){
      const q=x+s*4.05;
      pipe([[q,39.15,2],[q,40.44,2],[q,40.44,10]],.4);
      drum(q,39.46,2,.81,.82,tin);
    }
  }
  for(const z of [-38.4,-35.85,-10.51]){
    for(let i=0;i<3;i++){
      const v=z+i*.69;
      tube([1,40.02,v],[145.4,40.02,v],.286,i===1?nickel:zinc,12);
      for(let j=0;j<20;j++)tube([1+7.57*j,40.02,v],[1.17+7.57*j,40.02,v],.348,steel);
    }
    for(let i=0;i<20;i++)box(1.13+7.57*i,39.43,z+.69,.33,.79,2.19,grey);
  }
  for(let i=0;i<6;i++) {
    const x=9.35+i*25.39;
    box(x,39.73,-22.43,19.7,1.45,17.9,steel);
    box(x,40.55,-22.43,20.06,.22,18.05,precast);
    box(x,42.01,-16.52,18.77,2.78,4.55,corrugated);
    louver(x,42.11,-14.21,17.42,1.88);
    rail(x-9.78,-31.17,x+9.78,-31.17,40.68);
    rail(x+9.78,-31.17,x+9.78,-13.65,40.68);
    for(let j=0;j<4;j++){
      const q=x-6.75+j*4.5;
      const z=-25.19,h=4.17+(i%3===0?1.32:0);
      drum(q,41.19,z,1.955,1.11,slate);
      drum(q,43.04,z,1.78,2.61,zinc);
      drum(q,44.88,z,1.78,1.08,zinc,1.01);
      drum(q,45.39+h/2,z,1.01,h,porcelain);
      for(const y of [41.97,44.15])drum(q,y,z,1.86,.159,grey);
      for(const y of [45.62,44.66+h])drum(q,y,z,1.065,.164,slate);
      drum(q,45.4+h,z,1.12,.26,zinc,1.17);
      drum(q,45.56+h,z,.96,.08,black);
      pipe([[q,43.07,z],[q,43.07,-20.3],[q,42.08,-20.3],[q,42.08,-18]],.827);
      drum(q,42.38,-28.76,1.06,3.38,tin);
      drum(q,44.19,-28.76,1.12,.39,nickel);
      tube([q,42.77,-28.81],[q,42.77,-26.44],.31,grey);
    }
    if(i===5)continue;
    for(let j=0;j<3;j++){
      const q=x+11.64+j*.925;
      pipe([[q,39.09,-32.16],[q,40.06,-32.16],[q,40.06,-12.58],[q,39.05,-12.58]],.32);
      for(const v of [-29,-22,-15])box(q,39.44,v,.94,.75,.19,slate);
    }
  }
  for(let i=0;i<11;i++){
    const x=5.1+i*13.53;
    chiller(x,top,-47.48,1.38);
    ahu(x,top,-64.64,10.02,9.78,4.37);
    for(const s of [-1,1]){
      pipe([[x+s*2.88,41.59,-51],[x+s*2.88,41.59,-56.6],[x+s*2.88,40.56,-56.6],[x+s*2.88,40.56,-61]],.47);
      box(x+s*2.88,39.93,-58.63,1.44,1.76,.49,grey);
      drum(x+s*2.88,44.01,-64.51,1.12,1.17,slate);
      drum(x+s*2.88,44.79,-64.51,1.43,.44,tin);
    }
  }

  // Separate low-rise service buildings enclose the north and east yards.
  function building(x,z,w,d,h,bays,type) {
    shade(x,z,w*1.52,d*1.52,.118,.35);
    box(x,h/2,z,w,h,d,corrugated);
    box(x,1.07,z,w+.33,2.12,d+.33,precast);
    box(x,h-2.86,z,w+.61,.72,d+.61,blue);
    box(x,h-3.34,z,w+.54,.135,d+.54,line);
    for(const s of [-1,1]){
      const v=z+s*(d/2+.108);
      for(let i=0;i<bays;i++){
        const q=x-w/2+w*(i+.5)/bays;
        box(q,h*.448,v,w/bays-.24,h*.647,.28,type==='probe'?enamel:corrugated);
        if(type==='probe'){
          for(let j=0;j<3;j++){
            box(q,5.1+j*6.01,v+s*.17,w/bays-.57,2.85,.29,glass);
            box(q,6.62+j*6.01,v+s*.43,w/bays-.28,.21,.9,grey);
            for(let k=0;k<=4;k++)box(q+(k-2)*(w/bays-.57)*.25,5.1+j*6.01,v+s*.355,.093,2.88,.153,steel);
          }
        }else if(type!=='store')louver(q,h*.61,v+s*.29,w/bays-1.42,h*.246,s===1?0:pi);
        box(q+w/(2*bays),h*.476,v,.29,h*.93,.6,tin);
      }
      const n=Math.ceil(d/10);
      for(let j=0;j<n;j++){
        const u=x+s*(w/2+.139),a=z-d/2+d*(j+.5)/n;
        box(u,h*.45,a,d/n-.13,h*.67,.28,corrugated,east);
        louver(u+s*.2,h*.585,a,d/n-.97,h*.21,s*east);
      }
    }
    deck(x,h,z,w+.67,d+.67);
  }
  building(198.5,13,39,34,24,5,'probe');
  building(26,-117.4,54,38,14,7,'store');
  building(106,-116,91,40,22,9,'utility');
  building(197,-116,38,40,16,5,'water');
  sign('WAFER TEST',198.5,22.58,30.54,10.42,1.54,navy,null);
  for(const x of [188,209]){
    ahu(x,24,3,11.4,6.05,2.8);
    chiller(x,24,15,1.34);
    box(x,24.84,24.2,9.01,1.68,3.49,corrugated);
    for(const s of [-1,1])tube([x+2*s,25.08,19],[x+2*s,25.08,23],.35,zinc);
  }
  box(198.5,1.91,30.56,6.43,3.64,.8,glass);
  box(198.5,3.96,31.61,11.86,.45,3.66,blue);
  for(const x of [194.26,202.74])cyl(x,1.93,32.8,.108,3.88,zinc);
  for(let i=0;i<6;i++){
    const x=3.09+i*7.64;
    dock(x,-98.2,0,7+i);
    box(x,6.3,-97.24,7.63,.32,2.66,tin);
    ahu(x,14,-125,5.52,5.49,2.42);
    for(let j=0;j<3;j++)box(x,14.33,-115+j*6.55,3.16,.71,2.18,gasket);
  }
  for(let i=0;i<8;i++){
    const x=67.57+10.98*i;
    chiller(x,22,-127.43,1.23);
    const z=-105.54;
    box(x,23.27,z,9.95,2.57,10.52,steel);
    box(x,27.32,z,9.58,5.71,10.03,corrugated);
    louver(x,27.06,z+5.08,8.48,4.1);
    drum(x,30.7,z,4.4,1.24,grey,3.71);
    ventFan(x,31.32,z,3.52);
    for(const s of [-1,1])pipe([[x+s*2.6,24,-124],[x+s*2.6,24,-116.7],[x+s*2.6,26.8,-116.7],[x+s*2.6,26.8,-109]],.6);
  }
  for(let j=0;j<3;j++){
    const x=185+j*12;
    ahu(x,16,-103.7,9.36,7.26,3.5);
    for(let i=0;i<2;i++){
      const z=-115.51-i*10.15;
      drum(x,17.27,z,3.93,2.54,tin);
      drum(x,18.62,z,4.02,.37,slate);
      drum(x,18.84,z,3.76,.12,'#39616e');
      box(x,19.14,z,.57,.23,8.87,zinc);
      drum(x,19.42,z,.72,.75,grey);
    }
  }

  // A glazed elevated link leads to wafer test; enclosed pipe racks span
  // the north road between the fab, the warehouse and the utilities plant.
  box(164.8,12.95,9.81,29.3,4.99,6.03,glass);
  for(let i=0;i<=15;i++)for(const z of [6.74,12.88])box(150.63+i*1.89,12.9,z,.14,4.98,.19,steel);
  for(const y of [10.33,15.46])box(164.8,y,9.81,29.28,.75,6.89,ice);
  for(const x of [155.76,175.45]){
    for(const z of [7.6,12.02])box(x,5.03,z,.82,10.06,.83,tin);
    box(x,9.46,9.81,1.48,.93,6.54,grey);
  }
  for(const x of [16,74,130]){
    box(x,9.12,-85.15,8.12,.57,24,tin);
    for(const dx of [-3.88,3.88]){
      for(const y of [9.56,13.71])box(x+dx,y,-85.15,.31,.44,24,steel);
      for(let k=0;k<6;k++){
        box(x+dx,11.53,-75-k*3.96,.21,4.2,.23,slate);
        tube([x+dx,9.7,-74-k*3.96],[x+dx,13.56,-77.96-k*3.96],.12,steel);
      }
    }
    if(x===16)box(x,11.64,-85.15,7.35,4.19,27,corrugated);
    else for(let j=0;j<5;j++)tube([x-2.69+j*1.34,11.47,-73.91],[x-2.69+j*1.34,11.47,-96.54],.575,j===2?grey:zinc,16);
  }

  // Three low water-storage tanks and two 185 ft gas plant columns.
  for(let i=0;i<3;i++){
    const x=200.46,z=-37.16-i*15.28;
    shade(x,z,24.51,24.51,.113,.47);
    drum(x,.46,z,7.27,.91,precast);
    drum(x,8.52,z,6.93,15.28,porcelain);
    for(let j=0;j<7;j++)drum(x,1.05+j*2.49,z,6.98,.11,grey);
    drum(x,13.98,z,7.03,.86,blue);
    drum(x,16.8,z,6.97,1.42,tin,1.08);
    drum(x,17.74,z,1.17,.57,grey);
    drum(x,18.16,z,1.37,.32,zinc);
    for(let j=0;j<24;j++){
      const a=j*pi/12,b=a+pi/12;
      const pt=t=>[x+6.85*Math.cos(t),17.31,z+6.85*Math.sin(t)];
      tube(pt(a),pt(b),.052,steel,6);
      if(j%2===0)tube(pt(a),[pt(a)[0],16.07,pt(a)[2]],.052,steel,6);
    }
    for(const d of [-.34,.34])tube([x+7.13,.53,z+d],[x+7.13,17.34,z+d],.047,steel,6);
    for(let j=0;j<34;j++)box(x+7.13,.53+j*.493,z,.084,.082,.78,slate);
    pipe([[x-6.64,12.31,z],[189.97,12.31,z],[189.97,4.14,z],[183.76,4.14,z]],.39);
    pipe([[x+6.59,14.88,z+1.36],[210.25,14.88,z+1.36],[210.25,1.04,z+1.36]],.31,nickel);
  }
  for(const x of [183.74,185.48]){
    tube([x,4.15,-29.81],[x,4.15,-75.37],.62,zinc,16);
    for(let i=0;i<10;i++)box(x,1.88,-30.41-4.9*i,1.37,3.8,.52,precast);
    pipe([[x,4.15,-74.98],[x,4.15,-75.85],[x,9.3,-75.85],[x,9.3,-97.42]],.62);
    box(x,4.57,-89.33,1.14,9.11,1.2,precast);
  }
  for(const x of [197.62,210.47]){
    const z=-15.43;
    shade(x,z,17,17,.111,.47);
    drum(x,.94,z,4.59,1.87,precast);
    drum(x,5.25,z,3.51,6.87,steel);
    drum(x,30.05,z,3.33,42.84,zinc);
    for(let j=0;j<14;j++)drum(x,9.75+j*3.13,z,3.38,.13,grey);
    drum(x,52.4,z,3.33,1.94,zinc,2.52);
    drum(x,54.29,z,2.52,1.89,porcelain,.81);
    drum(x,55.66,z,.81,.92,grey);
    drum(x,56.26,z,.43,.27,beacon);
    for(const y of [8.44,25.17,43.72,50.91]){
      drum(x,y,z,4.17,.35,slate);

      for(let j=0;j<16;j++){
        const a=j*pi/8;
        tube([x+4*Math.cos(a),y+1.2,z+4*Math.sin(a)],[x+4*Math.cos(a+pi/8),y+1.2,z+4*Math.sin(a+pi/8)],.061,yellow,6);
        box(x+4*Math.cos(a),y+.63,z+4*Math.sin(a),.069,1.17,.065,steel);
      }
    }
    for(const s of [-1,1]){
      const q=x+s*4.79;
      pipe([[x+s*2.8,48.76,z],[q,48.76,z],[q,3.08,z],[q,3.08,z-9.83]],.315,nickel);
      for(let j=0;j<10;j++)box(x+s*4.04,5.4+j*4.58,z,1.83,.24,.3,slate);
    }
    box(x,5.54,-25.23,11,11.12,4.62,corrugated);
    louver(x,7.01,-22.87,9.56,5.21);
  }
  for(let j=0;j<4;j++){
    const z=-19.73+j*3.79;
    drum(185.71,.98,z,1.72,1.96,steel);
    drum(185.71,7.92,z,1.56,11.95,ice);
    drum(185.71,14.39,z,1.56,1.06,porcelain,.71);
    drum(185.71,12.51,z,1.59,1.05,blue);
    pipe([[185.71,14.7,z],[185.71,15.63,z],[182.68,15.63,z],[182.68,.78,z]],.147);
  }

  // Local coordinates for a US semi-trailer. Rear end is at the dock.
  function freight(x,z,heading,kind,paint) {
    const dir=Math.cos(heading), side=Math.sin(heading);
    const ratio=kind==='box'?.78:1;
    const p=(u,v,w)=>[x+u*ratio*dir+w*side,v,z+w*dir-u*ratio*side];
    const b=(u,v,w,W,H,D,c)=>box(...p(u,v,w),W*ratio,H,D,c,heading);
    const wheel=u=>{
      for(const s of [-1,1]){
        tube(p(u,.57,.79*s),p(u,.57,1.29*s),.49,black,16);
        tube(p(u,.57,1.29*s),p(u,.57,1.312*s),.281,zinc,12);
        tube(p(u,.57,1.313*s),p(u,.57,1.347*s),.128,slate,12);
      }
    };
    const [X,,Z]=p(6,0,0);
    shade(X,Z,18.67,4.38,.109,.47,heading);
    b(6,.99,0,11.85,.29,2.47,steel);
    wheel(1.7);wheel(3);
    if(kind==='box'){
      b(6,2.62,0,11.87,3.01,2.56,porcelain);
      b(6,1.34,0,11.96,.29,2.62,paint);
      for(const s of [-1,1]){
        for(let i=0;i<12;i++)b(.16+i*1.061,2.67,1.3*s,.049,2.82,.043,tin);
        b(6,4.14,1.29*s,11.93,.11,.08,grey);
        b(9.71,.51,.91*s,.18,1.02,.16,slate);
        b(9.71,.093,.91*s,.4,.092,.35,black);
      }
    }else{
      tube(p(.36,2.43,0),p(11.62,2.43,0),1.205,zinc,24);
      for(let j=0;j<5;j++)tube(p(.54+j*2.66,2.43,0),p(.68+j*2.66,2.43,0),1.27,grey,24);
      b(6,3.74,0,10.59,.18,.61,tin);
      for(const s of [-1,1]){
        b(6,1.19,1.28*s,11.74,.26,.18,ice);
        b(6,1.19,1.39*s,11.55,.14,.08,paint);
      }
      wheel(10.03);wheel(11.35);wheel(14.98);
      b(13.45,1.07,0,6.84,.49,2.3,slate);
      b(13.62,1.91,0,3.17,1.84,2.51,paint);
      b(13.62,3.12,0,3.01,1.07,2.44,dark);
      b(13.42,3.91,0,2.77,.57,2.51,paint);
      b(15.91,1.77,0,1.91,1.45,2.18,paint);
      b(16.93,1.68,0,.22,1.39,1.73,grille);
      b(16.84,.86,0,.35,.37,2.49,tin);
      for(const s of [-1,1]){
        b(12.37,3,1.23*s,1.01,1.6,.12,paint);
        b(15.04,3,1.23*s,.14,1.38,.12,paint);
        b(14.69,2.86,1.55*s,.24,.55,.18,steel);
        b(16.95,1.23,s,.22,.33,.41,lamp);
      }
    }
  }
  for(const z of [-18,-35.1,-40.8])freight(151.96,z,0,'box',z===-35.1?navy:blue);
  freight(169.5,-47,-east,'tank',blue);
  freight(178.62,-32,-east,'tank',porcelain);
  for(const x of [3.09,26.01])freight(x,-96.88,-east,'box',steel);
}

