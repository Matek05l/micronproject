import * as THREE from 'three';

const steel = '#556a7c', metal = '#b2c2cd', ink = '#122637', snow = '#f6f9fc';
const blue = '#0854d9', ice = '#00baef', yellow = '#f8c658';
const halfTurn = Math.PI, quarter = Math.PI/2;
const stop = -46, platform = .565;

// Ballast, concrete sleepers and tie plates repeat every six metres. The rails,
// plinths, platform and overhead contact system are separate physical objects.
function trackway({box,cyl,beam,glow,sign,bitmap,put,mat}) {
  const lamps = glow('#fffcdd','#fffaca');
  const ballast=bitmap(512,256,(c,w,h)=>{
    let seed=614;
    const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
    c.fillStyle='#818783'; c.fillRect(0,0,w,h);
    for(let i=0;i<18000;i++){
      const v=Math.floor(80+random()*100);
      c.fillStyle='rgb('+v+','+(v+3)+','+(v+1)+')';
      c.fillRect(random()*w,random()*h,2+random()*4,2+random()*4);
    }
    for(let x=32;x<w;x+=64){
      c.fillStyle='#515960'; c.fillRect(x-9,24,22,209);
      c.fillStyle='#b9b7a9'; c.fillRect(x-11,23,22,206);
      for(const y of [65,191]) {
        c.fillStyle='#4b4d50'; c.fillRect(x-8,y-18,16,36);
        c.fillStyle='#939190'; c.fillRect(x-4,y-15,8,30);
      }
    }
  });
  ballast.wrapS=THREE.RepeatWrapping;
  ballast.repeat.set(690,1);
  const tie=mat('#ffffff',{map:ballast});
  const sheet=new THREE.PlaneGeometry();
  box(0,-.071,108.5,4140,.28,17,'#889d61');
  box(0,.044,103.5,4140,.096,7,'#cccac3');
  for(const z of [106.16,115.84]) box(0,.076,z,4140,.16,.22,metal);
  for(const z of [109,113]) {
    box(0,.083,z,4140,.084,3.15,'#686d6e');
    put(sheet,0,.127,z,4140,3.1,1,tie,0,-quarter);
    for(const rail of [z-.75,z+.75]) {
      box(0,.143,rail,4140,.071,.24,'#445166');
      box(0,.181,rail,4140,.064,.125,'#c7d4da');
    }
    for(const [offset,w] of [[0,1.19],[1.45,1.09],[-1.45,1.09]]) {
      box(-8,.162,z+offset,4,.09,w,'#909eaa');
      for(let j=0;j<6;j++) box(-9.61+j*.64,.21,z+offset,.36,.008,w-.055,snow);
    }
    for(const x of [-2068,2068]) {
      box(x,.49,z,.26,.56,1.97,steel);
      for(const d of [-.7,0,.7]) box(x,.565,z+d,.28,.20,.29,'#fa6543');
    }
    beam([-2070,5.86,z],[2070,5.86,z],.024,'#475762',5);
  }
  for(let x=-2052; x<=2052; x+=36) {
    if(Math.abs(x+775)<7||Math.abs(x-1168)<8)continue;
    cyl(x,.37,111,.18,.59,'#83939f');
    cyl(x,3.56,111,.112,6.51,steel,10,.072);
    box(x,6.19,111,.115,.118,4.96,steel);
    for(const d of [-1,1]) {
      beam([x,6.68,111],[x,6.21,111+d*1.52],.038,steel);
      cyl(x,6.03,111+d*2,.062,.34,ink,8);
      box(x,6.1,111+d*2.35,.20,.055,.29,lamps);
    }
  }
  for(const x of [-775,1168]){
    box(x,.218,109.65,10,.072,15.2,'#848484');
    for(const z of [108.25,109.75,112.25,113.75])box(x,.26,z,10.02,.04,.155,metal);
  }
  // Opposite turnback stops at the boundaries of the campus shuttle.
  for(const s of [-1,1]) {
    const x=575*s,z=111+s*4.74;
    box(x,.22,z,60,.69,2.46,'#b7bfc1');
    box(x,.574,z-s*1.06,60,.035,.15,yellow);
    for(const dx of [-12,0,12]) cyl(x+dx,2.24,z+s*.85,.11,3.5,steel);
    box(x,4,z,25,.22,2.44,snow);
    box(x,3.86,z-s*.72,24,.08,.08,lamps);
    sign('T1',x,3.63,z+s*.97,1.6,.72,blue,snow,s>0 ? 0 : halfTurn);
  }
}

function station({box,cyl,beam,slab,mat,glow,sign,shade,person,put,bitmap}) {
  const glass=mat('#7fc4e5',{transparent:true,opacity:.43,roughness:.18,depthWrite:false,side:THREE.DoubleSide});
  const roof=mat('#73bfe2',{transparent:true,opacity:.66,roughness:.20,depthWrite:false,side:THREE.DoubleSide});
  const lights=glow('#fffdf0','#ffe4a8');
  const walnut='#ae7248';
  const pool=glow('#000000','#a3804b');
  pool.map=bitmap(128,128,c=>{
    const f=c.createRadialGradient(64,64,1,64,64,64);
    f.addColorStop(0,'#fff'); f.addColorStop(.4,'#ffffff8a'); f.addColorStop(1,'#ffffff00');
    c.fillStyle=f; c.fillRect(0,0,128,128);
  });
  pool.blending=THREE.AdditiveBlending; pool.transparent=true; pool.depthWrite=false;
  const tile=new THREE.PlaneGeometry();
  const lightPool=(x,z,w,d)=>put(tile,x,.596,z,w,d,1,pool,0,-quarter);
  const pave=(x,z,w,d)=>{
    box(x,.267,z,w,.545,d,'#9daebd');
    box(x,.541,z,w,.048,d,'#dfe5eb');
  };
  // The wide, gently sloping entrance meets the sidewalk at y=.11.
  pave(stop,106.62,64,1.76);
  for(const s of [-1,1]){
    pave(stop+s*19,102.87,26,5.74);
    for(let i=1;i<17;i++) box(stop+s*(6+i*1.5),.568,103.75,.024,.005,7.44,'#b3c2cd');
    cyl(stop+s*6.12,1.42,101,.058,2.2,steel,10);
    box(stop+s*6.12,2.83,101,.9,.9,.12,blue);
    for(const a of [-1,1]) sign('T',stop+s*6.12,2.83,101+a*.072,.76,.98,snow,null,a>0 ? 0 : halfTurn);
  }
  const slope=Math.atan((platform-.11)/5.74);
  box(stop,.268,102.87,12,.139,5.74/Math.cos(slope),'#cccac3',0,-slope);
  pave(stop,115.75,64,2.5);
  const crossSlope=Math.atan((platform-.214)/4);
  for(const [z,d,dir] of [[103.75,7.5,1],[115.75,2.5,-1]]) {
    const edge=z+dir*(d/2-.155);
    box(stop,.576,edge,64,.032,.29,snow);
    box(stop,.58,edge-dir*.33,64,.028,.235,yellow);
    for(let i=0;i<80;i++) box(stop-31.6+i*.8,.598,edge-dir*.33,.56,.014,.086,'#dca044');
    box(-12,.325,z,4/Math.cos(crossSlope),.132,d,'#cbd2d6',0,0,-crossSlope);
    box(-8,.165,z,4,.10,d,'#cbd2d6');
  }
  for(const x of [-74,-56,-35,-17]) {
    cyl(x,2.59,116.75,.074,4.14,steel,10);
    box(x,4.62,116.12,.14,.12,1.48,steel);
    box(x,4.53,115.69,.22,.07,.63,lights);
    lightPool(x,115.8,8,3.6);
  }
  for(const x of [-73,-22]) {
    box(x,1.97,116.82,5.33,2.8,.07,glass);
    box(x,1.72,116.81,5.35,.085,.098,ice);
    for(const d of [-1,1]) box(x+d*2.68,1.94,116.82,.11,2.83,.11,steel);
  }
  // Paired glazed canopies, with an unobstructed path between them.
  for(const s of [-1,1]) {
    const x=stop+s*17, z=103.86;
    shade(x,z,24,6.6,.57,.31);
    slab(x,4.69,z,20.5,.16,4.34,.42,roof);
    for(const dz of [-2.14,2.14]){
      box(x,4.65,z+dz,20.55,.28,.126,snow);
      box(x,4.59,z+dz,20.57,.117,.146,blue);
      box(x,4.48,z+dz,20.15,.06,.10,lights);
    }
    for(let i=-4;i<=4;i++) {
      const px=x+i*2.5;
      box(px,4.735,z,.132,.122,4.26,snow);
      if(i%2!==0) continue;
      box(px,2.54,102.8,.156,3.96,.21,steel);
      box(px,.665,102.8,.39,.2,.4,metal);
      box(px,4.497,z,.165,.141,4.32,steel);
      beam([px,3.33,102.8],[px,4.454,105.61],.064,steel);
      beam([px,3.33,102.8],[px,4.454,101.82],.064,steel);
    }
    for(const dx of [-7.5,7.5]) {
      const px=x+dx;
      box(px,2.265,102.8,4.97,3.08,.06,glass);
      box(px,1.795,102.8,4.97,.094,.079,ice);
      box(px,3.255,102.8,4.97,.077,.079,snow);
      shade(px,103.54,5.7,1.34,.573,.31);
      for(const d of [-1.52,1.52]) {
        box(px+d,.815,103.45,.125,.51,.55,steel);
        box(px+d,1.135,103.26,.12,1.09,.076,steel);
      }
      for(let i=0;i<4;i++) box(px,1.072,103.23+i*.14,3.97,.081,.12,walnut);
      for(let i=0;i<3;i++) box(px,1.34+i*.158,103.31,3.97,.129,.072,walnut);
    }
    for(const dx of [-6,0,6]) lightPool(x+dx,104.7,11,7);
    box(x,4.19,105.75,7.5,.78,.15,blue);
    sign('Kampus Micron',x,4.19,105.84,6.55,.77,snow,null);
    box(x+6.6,3.79,105.16,4.61,.97,.18,ink);
    for(const d of [5.2,8]) cyl(x+d,4.355,105.16,.04,.48,steel,8);
    sign('T1   CENTRUM',x+6.6,3.81,105.27,4.04,.55,'#ffd768',null);
    box(x-3.85,1.651,103.26,1.03,2.17,.54,blue);
    box(x-3.85,1.927,103.54,.79,.87,.054,ink);
    box(x-3.85,2.025,103.58,.66,.48,.039,lights);
    box(x-3.85,1.155,103.54,.55,.13,.04,steel);
    sign('BILETY',x-3.85,2.545,103.554,.81,.19,snow,null);
    cyl(x+s*11.74,1.049,104.17,.32,.96,steel,12);
    cyl(x+s*11.74,1.475,104.17,.337,.085,metal,12);
    cyl(x+s*11.74,1.515,104.17,.215,.035,ink,12);
  }
  for(const [dx,z,r] of [[-25,106,.63],[-22,104.39,.38],[-11,104.71,-.53],
    [-18,102.2,1.85],[8,105.52,-.9],[8.95,105.21,2.8],[19,103.1,-.28],
    [24,106.1,-.54],[17,104.71,.41],[29,102.13,-2.62],[27,116.22,2.77],
    [-18.75,115.75,2.9],[-8,115.82,-2.42],[4.3,115.51,2.1],[12,116.22,-2.42]]) {
    person(stop+dx,platform,z,.99,r);
  }
}

// Sweep rounded cross sections with a receding nose above the belt line.
// The broad dark windshield continues around both cabs into the window strip.
function shells({group,mat}) {
  const pos=[], colors=[];
  function triangle(a,b,c,color) {
    pos.push(...a,...b,...c);
    const v=new THREE.Color(color);
    for(let i=0;i<3;i++) colors.push(v.r,v.g,v.b);
  }
  for(const part of [-2,-1,0,1,2]) {
    const end=Math.abs(part)===2 ? Math.sign(part) : 0;
    const offset=(part-end)*10.75;
    const ring=(y,halfWidth,nose)=>{
      const points=[];
      for(let corner=0;corner<4;corner++){
        const sx=corner===0 || corner===3 ? 1 : -1;
        const sz=corner<2 ? 1 : -1;
        const r=sx===end ? 1.04 : .17;
        const x=end===0 ? sx*5 : end*(sx===end ? nose : 5.75);
        for(let i=0;i<=7;i++){
          const a=(corner+i/7)*quarter;
          points.push([offset+x+r*(Math.cos(a)-sx),y,sz*(halfWidth-r)+r*Math.sin(a)]);
        }
      }
      return points;
    };
    let last;
    for(const [y,halfWidth,nose,color] of [
      [.495,1.22,15.71,null],[.63,1.33,15.92,ink],
      [1.18,1.35,15.95,blue],[1.30,1.35,15.95,ice],
      [1.55,1.35,15.89,snow],[3.07,1.35,15.31,'#112638'],
      [3.19,1.35,15.28,snow],[3.43,1.32,15.23,blue],
      [3.55,1.24,15.18,'#086be9']
    ]) {
      const current=ring(y,halfWidth,nose);
      for(let i=0;i<current.length;i++) {
        const j=(i+1)%current.length;
        if(last){
          triangle(last[i],current[i],current[j],color);
          triangle(last[i],current[j],last[j],color);
        }
        if(y===3.55) triangle([offset+end*10.4,y,0],current[j],current[i],'#e8eff4');
      }
      last=current;
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const mesh=new THREE.Mesh(geo,mat('#ffffff',{vertexColors:true,roughness:.43}));
  mesh.receiveShadow=true;
  group.add(mesh);
}

function tram(vehicle,dir) {
  const {box,beam,slab,shade,glow,sign,batch}=vehicle;
  const left=batch(), right=batch(), forward=batch(), backward=batch();
  const lit=glow('#f9fffa','#fffbd9'), red=glow('#e94841','#ff4735');
  const glass=glow('#264765','#ffd793'), glint=glow('#3e5f7c','#fff0b2');
  const cab=glow('#1e415e','#89694a');
  const step=glow('#ffcf50','#ffd680');
  shells(vehicle);
  shade(0,0,62,5.63,.222,.54);
  for(const s of [-1,1]) {
    // Corrugated articulations.
    for(const joint of [s*5.375,s*16.125]) {
      slab(joint,1.996,0,.76,2.77,2.40,.1,'#243342');
      for(let j=-2;j<=2;j++) slab(joint+j*.142,1.996,0,.074,2.89,2.54,.034,'#647586');
    }
    // Bogie wheel faces and brake covers.
    for(const x of [s*2.39,s*7.36,s*13.4,s*18.11,s*23.44]) {
      box(x,.49,0,2.16,.33,1.91,ink);
      for(const d of [-.77,.77]) {
        beam([x+d,.539,-1.09],[x+d,.539,1.09],.319,'#2a3843',14);
        beam([x+d,.539,-1.117],[x+d,.539,1.117],.177,metal,12);
      }
    }
    for(const side of [-1,1]) {
      // The leading cab carries white lights, the trailing cab red.
      const ry=quarter*s-side*.32*s;
      box(s*26.65,1.014,.68*side,.49,.204,.065,ink,ry);
      for(const [front,lights] of [[1,forward],[-1,backward]]) {
        lights.box(s*26.686,1.018,.697*side,.412,.101,.032,s===front ? lit : red,ry);
      }
      beam([s*26.57,1.82,.33*side],[s*26.44,2.10,.66*side],.022,'#506478');
    }
    sign('T1  MICRON',s*26.26,2.78,0,1.64,.307,'#ffe07d',null,s*quarter);

    // Inset side glazing, slim reflected bands and tiny sliding transoms.
    for(const [x,w] of [[0,2.79],[4.01,1.45],[6.76,1.47],[8.46,1.48],[11.85,1.46],[13.55,1.53],[15.03,1.02],[17.51,1.47],[19.21,1.48],[22.6,1.46],[24.3,1.53]]) {
      for(const d of x===0?[1]:[-1,1]) {
        box(x*d,2.297,s*1.352,w,1.294,.014,x>24 ? cab : glass);
        box(x*d,2.747,s*1.364,w,.142,.014,glint);
        if(x!==0) box(x*d,2.616,s*1.366,w,.035,.015,ink);
      }
    }
    box(0,2.282,s*1.369,.067,1.37,.024,ink);
    box(0,2.719,s*1.373,2.79,.027,.02,ink);
    for(const d of [-1,1]) {
      box(d*23.48,1.876,s*1.358,.18,2.53,.036,snow);
      box(d*6.79,2.671,s*1.384,1.54,.451,.05,ink);
      sign('T1   MICRON',d*6.79,2.692,s*1.418,1.33,.247,'#ffd77c',null,s===1?0:halfTurn);
      box(d*8.46,.888,s*1.349,.86,.036,.047,snow);
    }
    // Sliding leaves share two animated batches. Only the platform side opens.
    for(const x of [-20.9,-10.15,-2.36,2.36,10.15,20.9]) {
      box(x,1.871,s*1.354,1.643,2.512,.036,ink);
      box(x,.7,s*1.379,1.50,.07,.037,step);
      box(x,1.80,s*1.381,.047,2.23,.03,yellow);
      box(x,2.962,s*1.381,1.50,.073,.03,lit);
      for(const d of [-1,1]) {
        const leaf=s<0 ? vehicle : d<0 ? left : right;
        const xd=x+d*.392;
        leaf.box(xd,1.866,s*1.411,.753,2.448,.052,ice);
        leaf.box(xd,1.938,s*1.444,.644,2.197,.024,ink);
        leaf.box(xd,2.081,s*1.462,.52,1.653,.019,cab);
        leaf.box(xd,1.57,s*1.48,.46,.045,.02,yellow);
      }
    }
  }
  // Roof air-conditioning grilles and electrical cabinets.
  for(const x of [-21.15,-10.4,-2.77,2.77,10.4,21.15]) {
    slab(x,3.696,0,3.77,.29,1.977,.16,'#c7d4da');
    for(let j=-4;j<=4;j++) box(x+.33*j,3.85,0,.179,.04,1.52,'#8294a0');
  }
  // Diamond pantograph, shoe at the contact wire.
  for(const s of [-1,1]) {
    const z=.56*s;
    beam([0,3.65,z],[-1.42,4.76,z],.05,ink);
    beam([0,3.65,z],[1.42,4.76,z],.05,ink);
    beam([-1.42,4.76,z],[0,5.76,z],.05,steel);
    beam([1.42,4.76,z],[0,5.76,z],.05,steel);
  }
  box(0,3.65,0,1.65,.18,1.43,steel);
  box(0,5.80,0,.195,.09,1.79,ink);

  vehicle.group.rotation.y=dir<0 ? halfTurn : 0;
  let previousX=NaN,previousDoor=NaN;
  const smooth=t=>{ t=Math.max(0,Math.min(1,t)); return t*t*(3-2*t); };
  // Twelve seconds of acceleration and braking around a constant-speed leg.
  function travel(t){
    if(t<=0) return 0;
    if(t>=46) return 1;
    if(t<12) return t*t/(24*34);
    if(t>34) return 1-(46-t)**2/(24*34);
    return (t-6)/34;
  }
  return function update(elapsedSeconds) {
    // A synchronized pair of 53.4 m shuttles links the interchange to the
    // opposite ends of the line, changing cabs at each 24 s turnback.
    const t=(elapsedSeconds+17+(dir<0 ? 89 : 0))%178;
    const away=travel(t-62)-travel(t-132);
    const opening=smooth((t-1)/1.3)-smooth((t-59)/1.3)
      +smooth((t-109)/1.3)-smooth((t-129)/1.3);
    const x=stop+(dir*575-stop)*away;
    const outbound=t<120;
    const dirty=x!==previousX || opening!==previousDoor || outbound!==forward.group.visible;
    if(dirty){
      forward.group.visible=outbound;
      backward.group.visible=!outbound;
      left.group.position.set(-.76*opening,0,.065*opening);
      right.group.position.set(.76*opening,0,.065*opening);
      vehicle.group.position.set(x,0,111+dir*2);
      previousX=x;
      previousDoor=opening;
    }
    return dirty;
  };
}

export function makeTransit(kit) {
  trackway(kit);
  station(kit);
  const east=tram(kit.batch(),1);
  const west=tram(kit.batch(),-1);
  const update=t=>{
    const a=east(t), b=west(t);
    return a || b;
  };
  update(0);
  return update;
}
