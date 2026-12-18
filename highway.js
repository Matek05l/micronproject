import * as T from 'three';
import {vehicleType} from './garden.js';

// Coordinates in metres. Traffic keeps to its right, +X on the south carriageway.
const X0=-1800, X1=2200, axis=321, bridge=1168, rotary=517;
const PI=Math.PI, Q=PI/2;
const white='#eeeeea', curb='#bfc2bd', yellow='#eec24d', alloy='#8a969d', slate='#474f58';

// Unit wheelbase and cab sections are fused once into two meshes. This keeps
// the trailer and driver moving together and avoids per-frame wheel transforms.
function trailerType(){
  const shell=[],trim=[],colors=[];
  const cube=new T.BoxGeometry().toNonIndexed(), axle=new T.CylinderGeometry(1,1,1,8).rotateX(Q).toNonIndexed();
  function part(x,y,z,w,h,d,m=null,g=cube){
    const p=g.attributes.position, t=m===null?shell:trim, col=m&&new T.Color(m);
    for(let i=0;i<p.count;i++){
      t.push(x+w*p.getX(i),y+h*p.getY(i),z+d*p.getZ(i));
      if(col)colors.push(col.r,col.g,col.b);
    }
  }
  part(-1.85,2.77,0,13.4,2.95,2.58);
  part(-1.85,4.27,0,13.51,.1,2.62,'#dddeda');
  part(-.26,1.04,0,16.67,.43,2.26,'#404650');
  part(6.76,1.69,0,3.54,1.64,2.5);
  part(6.69,2.95,0,3.42,.97,2.35,'#253846');
  part(6.55,3.68,0,3.2,.65,2.45);
  part(5.58,2.78,0,1.17,1.76,2.52);
  part(8.55,1.61,0,.13,.92,1.46,'#454e54');
  part(-8.57,2.61,0,.09,2.69,2.45,'#c7c9c4');
  for(const z of [-1,1]){
    part(-1.85,1.45,z*1.3,13.42,.12,.038,'#da7252');
    part(-8.65,2.61,z*.48,.068,2.62,.076,'#585e62');
  }
  for(const x of [-7.17,-5.95,3.13,4.36,7.36]){
    part(x,.507,0,.507,.507,2.44,'#1c2024',axle);
    part(x,.507,0,.264,.264,2.47,'#9b9b93',axle);
  }
  const geo=xyz=>{
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.computeVertexNormals();
    return g;
  };
  const a=geo(shell),b=geo(trim);
  b.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  cube.dispose();axle.dispose();
  return [a,b];
}

function makeTraffic(k,r){
  const cars=[vehicleType(false),vehicleType(true),trailerType()];
  const paint=['#d7dcde','#faf9f2','#a3acb0','#585e67','#242f3c','#324d65','#993830','#bcb7ab'];
  const trim=k.mat('#ffffff',{vertexColors:true,metalness:.1,roughness:.43});
  const beams=k.glow('#e7e6cc','#fff7cc'), stops=k.glow('#ae2e1d','#fd3a1c');
  const cube=new T.BoxGeometry(), plane=new T.PlaneGeometry().rotateX(-Q);
  const ao=new T.MeshBasicMaterial({transparent:true,opacity:.73,depthWrite:false,color:'#12171a',
    map:k.bitmap(64,64,c=>{
      const g=c.createRadialGradient(32,32,1,32,32,32);
      g.addColorStop(0,'#fff');g.addColorStop(.52,'#ffffffcd');g.addColorStop(1,'#ffffff00');
      c.fillStyle=g;c.fillRect(0,0,64,64);
    })});
  const lanes=[],queues=new Map();
  function queue(id,geo,mat,vehicle,local=null){
    if(!queues.has(id))queues.set(id,{geo,mat,list:[]});
    queues.get(id).list.push({vehicle,local});
  }
  for(const dir of [-1,1])for(let n=0;n<3;n++){
    const z=axis+dir*(8.625+n*3.75);
    const route=new T.CatmullRomCurve3(Array.from({length:5},(_,i)=>
      new T.Vector3((dir===1?X0:X1)+dir*i*1000,.081,z)));
    const count=51+7*n;
    const speed=[31.2,28.46,24.25][n]*(dir>0?1:.964);
    const lane={route,speed,items:[]};lanes.push(lane);
    for(let j=0;j<count;j++){
      // One speed per lane, with irregular gaps and no passing within a lane.
      // At closest approach the spacing is still at least 31 m.
      const v={s:(j+.52+(r()-.5)*.49)/count,matrix:new T.Matrix4()};
      lane.items.push(v);
      const type=n>0&&r()<(n===1?.066:.29)?2:r()>.64?1:0;
      const truck=type===2;
      const color=paint[Math.floor(r()*(truck?4:paint.length))];
      queue(type+color,cars[type][0],k.mat(color,{roughness:.34,metalness:.12}),v);
      queue(type+'trim',cars[type][1],trim,v);
      const light=(x,y,z)=>new T.Matrix4().makeScale(.074,truck?.24:.155,truck?.39:.43).setPosition(x,y,z);
      for(const s of [-1,1]){
        queue('front',cube,beams,v,light(truck?8.57:2.245,truck?1.57:.682,s*(truck?.977:.566)));
        queue('rear',cube,stops,v,light(truck?-8.635:-2.25,truck?1.42:.682,s*(truck?.93:.566)));
      }
      queue('shade',plane,ao,v,new T.Matrix4().makeScale(truck?23:6.7,1,truck?5:3.85).setPosition(0,.01,0));
    }
  }
  // All vehicles stay inside this immutable corridor, even when crossing the
  // wrap point. Dynamic instance matrices need no per-frame bounds rebuild.
  const bounds=new T.Box3(new T.Vector3(X0-10,0,299),new T.Vector3(X1+10,5,343));
  for(const q of queues.values()){
    const mesh=new T.InstancedMesh(q.geo,q.mat,q.list.length);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.boundingBox=bounds.clone();
    mesh.boundingSphere=bounds.getBoundingSphere(new T.Sphere());
    mesh.receiveShadow=!q.mat.isMeshBasicMaterial;
    mesh.name='Ruch na autostradzie';
    // A motorway click should select the road, not test moving submeshes.
    mesh.raycast=()=>{};
    k.group.add(mesh);q.mesh=mesh;
  }
  const p=new T.Vector3(),temp=new T.Matrix4();
  let last=-1;
  function update(seconds){
    if(seconds===last)return false;
    last=seconds;
    for(const lane of lanes){
      for(const v of lane.items){
        lane.route.getPoint((v.s+seconds*lane.speed/4000)%1,p);
        v.matrix.makeRotationY(p.z>axis?0:PI).setPosition(p);
      }
    }
    for(const q of queues.values()){
      for(let i=0;i<q.list.length;i++){
        const {vehicle,local}=q.list[i];
        q.mesh.setMatrixAt(i,local?temp.multiplyMatrices(vehicle.matrix,local):vehicle.matrix);
      }
      q.mesh.instanceMatrix.needsUpdate=true;
    }
    return true;
  }
  update(0);
  return update;
}

// One shaded 120 m tile including 3.75 m lanes, a narrow inner shoulder and
// the emergency lane. Broad wear, patch repairs and fine aggregate use metres.
function freeway(k,r){
  const {box:B,put,glow,spill}=k;
  const tile=k.bitmap(2048,256,(c,w,h)=>{
    const im=c.createImageData(w,h);
    for(let i=0;i<w*h;i++){
      const u=i%w,v=i>>11;
      const t=77+r()*25+Math.cos(u*.049+Math.sin(v*.12))*2+Math.sin(v*.67)*1.5;
      im.data.set([t-6,t-1,t+4,255],4*i);
    }
    c.putImageData(im,0,0);
    c.scale(w/120,h/15);
    for(let i=0;i<30;i++){
      c.fillStyle=i%2?'#1f272c22':'#b0a3971c';
      c.fillRect(114*r(),14*r(),1+r()*6,.11+r()*1.47);
    }
    for(let j=0;j<3;j++){
      const center=2.625+j*3.75;
      for(const sign of [-1,1]){
        const v=center+sign*.8;
        const g=c.createLinearGradient(0,v-.4,0,v+.4);
        g.addColorStop(0,'#383d4700');g.addColorStop(.5,'#25252640');g.addColorStop(1,'#383d4700');
        c.fillStyle=g;c.fillRect(0,v-.4,120,.8);
      }
    }
    for(const z of [4.5,8.25]){
      c.fillStyle='#eeeae1';for(let i=0;i<120;i+=12)c.fillRect(i+.2,z-.091,3.8,.182);
    }
    c.fillStyle=yellow;c.fillRect(0,.66,120,.18);
    c.fillStyle=white;c.fillRect(0,11.9,120,.2);
    c.fillStyle='#2528308c';for(let i=0;i<120;i+=.45)c.fillRect(i,12.4,.15,.29);
  });
  tile.wrapS=T.RepeatWrapping;tile.repeat.x=4000/120;
  const mat=k.mat('#ffffff',{map:tile,roughness:.89});
  const sheet=new T.PlaneGeometry();
  B(200,-.117,axis,4000,.25,47,'#9b9880');
  B(200,-.101,axis,4000,.335,12,k.grass);
  const led=glow('#f4f2dc','#fff2c4');
  for(const s of [-1,1]){
    const z=axis+s*13.5;
    B(200,-.1,z,4000,.302,15,k.asphalt);
    put(sheet,200,.078,z,4000,15,1,mat,s>0?0:PI,-Q);
    // Guard rails inside the median, breaks on bridges at the concrete piers.
    for(const [a,b] of [[X0,1164],[1172,2046],[2054,X1]]){
      const zz=axis+s*5.31;
      B((a+b)/2,.81,zz,b-a,.32,.13,alloy);
      for(let x=a+3;x<b;x+=6.5)B(x,.38,zz-s*.12,.16,.79,.18,slate);
    }
  }
  for(let x=X0+44;x<X1;x+=74){
    if(Math.abs(x-bridge)<23||Math.abs(x-2050)<22)continue;
    B(x,7.8,axis,.22,15.54,.22,slate);
    B(x,15.44,axis,.23,.22,9.47,alloy);
    for(const s of [-1,1]){
      B(x,15.37,axis+s*4.44,.69,.19,1.29,alloy);
      B(x,15.27,axis+s*4.44,.61,.09,1.24,led);
      spill(x,.125,axis+s*10,39,23);
    }
  }
  // Signs face the approaching traffic only. The gantry spans both roads.
  for(const [x,s,label] of [[558,1,'CAMPUS    ↗'],[1728,-1,'CAMPUS    ↗'],[-714,1,'TECH PARK    ↑'],[8,-1,'WEST    ↑']]){
    for(const j of [-1,1])B(x,4.41,axis+j*22.2,.31,8.72,.41,slate);
    for(const dy of [7.6,8.86])B(x,dy,axis,.32,.21,45,alloy);
    for(let i=0;i<18;i++)B(x,8.21,axis-21.25+i*2.5,.18,.16,2.77,alloy,0,i%2?.46:-.46);
    B(x-.34*s,8.44,axis+s*13.5,.18,3.81,10.8,white);
    k.sign(label,x-.49*s,8.42,axis+s*13.5,10.58,3.51,'#ffffff','#1b6557',-s*Q);
  }
  for(let i=0;i<190;i++){
    const x=X0+12+i*20.8;
    if((x>785&&x<1580)||Math.abs(x-2050)<24)continue;
    if(r()<.73)k.grove(x,351+r()*6,3+r()*6,-.18);
    if(r()<.37&&x<713)k.grove(x,297,2+r()*2,-.18);
  }
}

// Tessellate a family of cross-sections over metre-spaced samples. The deck,
// safety walls, and graded embankments are merged by colour in one draw.
function junction(k){
  const {box:B,shade,glow,spill}=k;
  const xyz=[],rgb=[],dark='#545c64',rubble='#8e8d75',wall='#a2a19a',silver='#c5cbcb';
  const bulb=glow('#f2f2eb','#fff0bb');
  function quad(a,b,c,d,tint){
    xyz.push(...a,...b,...c,...a,...c,...d);
    const color=new T.Color(tint);for(let n=0;n<6;n++)rgb.push(color.r,color.g,color.b);
  }
  function strip(samples,section){
    let prev=null;
    for(let i=0;i<samples.length;i++){
      const current=samples[i],a=samples[Math.max(0,i-1)],b=samples[Math.min(samples.length-1,i+1)];
      const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
      const points=section(current).map(([v,h,m])=>[[current.x+v*dz/len,h,current.z-v*dx/len],m]);
      if(prev)for(let j=1;j<points.length;j++){
        const color=points[j][1];if(!color)continue;
        quad(prev[j-1][0],prev[j][0],points[j][0],points[j-1][0],color);
      }
      prev=points;
    }
  }
  const smooth=t=>{const a=T.MathUtils.clamp(t,0,1);return a*a*(3-2*a)};
  const level=z=>.044+8.38*smooth((z-153)/138)*(1-smooth((z-351)/130));
  const deck=Array.from({length:168},(_,i)=>({x:bridge,z:153+i*2,h:level(153+i*2)}));
  strip(deck,({h,z})=>{
    const side=s=>{
      const gap=Math.abs(z-(s<0?231:221))<=5||Math.abs(z-421)<=5;
      const top=h+(gap?0:.96),pave=h+(gap?0:.14),a=gap?dark:silver;
      return [[s*4.56,h,dark],[s*4.56,pave,wall],[s*7.06,pave,a],[s*7.06,top,wall],
        [s*7.52,top,a],[s*7.52,h-1.42,wall]];
    };
    const left=side(-1);
    return [...left.map(([x,y],i)=>[x,y,left[i+1]?.[2]]).reverse(),
      [-4.14,h,dark],[-3.97,h,white],[-.18,h,dark],[-.04,h,yellow],[.05,h,dark],[.19,h,yellow],
      [3.97,h,dark],[4.14,h,white],...side(1),[-7.52,h-1.42,wall]];
  });
  for(const run of [deck.filter(p=>p.z<=291),deck.filter(p=>p.z>=351)]){
    for(const s of [-1,1])strip(run,({h})=>[[s*7.5,h-.72],[s*(8+1.15*h),-.23,rubble]]);
  }
  for(const z of [291,321,351]){
    for(const x of [bridge-4.9,bridge+4.9]){
      B(x,3.1,z,2.1,6.37,2.27,wall);B(x,.38,z,3.2,.83,3.29,silver);
    }
    B(bridge,6.48,z,14.32,1.21,3.14,wall);
    shade(bridge,z,21,6,.083,.46);
  }
  for(let z=176;z<490;z+=36){
    const s=z%72<36?-1:1,h=level(z);
    B(bridge+s*7.2,h+4.91,z,.16,9.84,.16,slate);
    B(bridge+s*6.2,h+9.75,z,2.14,.19,.26,slate);
    B(bridge+s*5.35,h+9.66,z,.9,.09,.39,bulb);
    if(Math.abs(z-axis)<29)spill(bridge+s*3,h+.08,z,16,24);
  }
  // Compact diamond interchange. The NW branch holds its tangent past the
  // existing service lots, curving in only after their eastern fence.
  for(const north of [true,false])for(const west of [true,false]){
    const s=west?-1:1, d=north?-1:1;
    const points=north&&west
      ? [[860,301.5],[934,298.2],[1063,296.5],[1093,287],[1137,239],[1164,231]]
      : [[bridge+s*330,axis+d*19.5],[bridge+s*244,axis+d*25],[bridge+s*146,axis+d*49],
         [bridge+s*70,axis+d*82],[bridge+s*29,axis+d*100],[bridge+s*4,axis+d*100]];
    const path=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)));
    const approach=points.at(-1),top=level(approach[1]);
    const samples=path.getSpacedPoints(90).map(p=>{
      const dist=Math.hypot(approach[0]-p.x,approach[1]-p.z);
      return {x:p.x,z:p.z,h:.09+(top-.09)*(1-smooth((dist-7)/(north&&west?90:133)))};
    });
    strip(samples,({h})=>[
      [-3.35-h*1.14,-.201],[-3.1,h,rubble],[-2.15,h,dark],[-1.99,h,white],
      [1.99,h,dark],[2.15,h,white],[3.1,h,dark],[3.35+h*1.14,-.201,rubble]
    ]);
    // Guard rail along the outer edge only, with recessed supports.
    const side=-s*d;
    strip(samples.slice(19,-4),({h})=>[[2.9*side,h+.56],[2.9*side,h+.88,silver]]);
    for(let i=19;i<86;i+=3){
      const p=samples[i],next=samples[i+1],dx=next.x-p.x,dz=next.z-p.z,u=side*2.9/Math.hypot(dx,dz);
      B(p.x+dz*u,p.h+.34,p.z-dx*u,.15,.79,.16,alloy);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.computeVertexNormals();
  k.put(geo,0,0,0,1,1,1,k.mat('#ffffff',{side:T.DoubleSide,vertexColors:true,roughness:.84}));
}


// Twin-track freight viaduct. Ballast and sleepers are one tiled material, so
// the entire 3 km line uses two textured strips rather than 10,000 sleepers.
function rail(k){
  const {box:B,beam,put,glow}=k;
  const start=-1890,end=1200,length=end-start,C=(start+end)*.5;
  const map=k.bitmap(128,512,(c,w,h)=>{
    c.fillStyle='#827e78';c.fillRect(0,0,w,h);
    for(let i=0;i<16;i++){
      c.fillStyle='#4f4940';c.fillRect(18,32*i+5,92,12);
      c.fillStyle='#9c9993';c.fillRect(17,32*i+5,92,8);
      for(const x of [37,87]){c.fillStyle='#484a4d';c.fillRect(x-6,32*i+3,12,12)}
    }
  });
  map.wrapT=T.RepeatWrapping;map.repeat.y=length/10;
  const plane=new T.PlaneGeometry().rotateX(-Q);
  const surface=k.mat('#ffffff',{map});
  B(2050,8.16,C,10.43,1.52,length,'#999d9e');
  B(2050,8.93,C,10.64,.27,length,curb);
  for(const s of [-1,1]){
    const x=2050+s*2.15;
    put(plane,x,9.12,C,3.8,1,length,surface);
    for(const a of [-.75,.75]){
      B(x+a,9.19,C,.16,.17,length,slate);
      B(x+a,9.29,C,.09,.04,length,'#beb8ad');
    }
    B(2050+s*5.13,9.42,C,.31,.89,length,'#c7c7c0');
    B(2050+s*4.77,7.37,C,.46,1.11,length,'#616d75');
    B(x,14.85,C,.041,.045,length,slate);
  }
  for(let z=axis-67*33;z<end;z+=33){
    B(2050,3.13,z,3.18,6.32,2.38,'#a5a39d');
    B(2050,6.62,z,10.24,1.47,2.45,'#bbbbba');
    B(2050,.54,z,5.04,1.16,4.27,'#92928c');
    if((z-axis)%66===0){
      B(2050,15.14,z,10.38,.19,.3,slate);
      for(const s of [-1,1])B(2050+s*4.77,12.25,z,.21,5.9,.26,slate);
    }
  }
  // An intermodal consist on the outside track with box cars, couplers and bogies.
  const freight=['#9c4630','#70868b','#d3c9b3','#385670','#785648','#b1b8ae','#2f6170'];
  for(let j=0;j<20;j++){
    const z=509+j*15.3,x=2052.15;
    B(x,9.98,z,3,.37,15.13,'#635649');
    for(const s of [-1,1])B(x,9.61,z+s*5.45,2.71,.66,3.64,'#3e3d39');
    B(x,11.67,z,2.73,2.96,13.54,freight[(j*31)%7]);
    B(x,13.17,z,2.82,.12,13.67,'#b3aca1');
    for(let i=-5;i<=5;i++)B(x,11.69,z+i*1.14,2.78,2.77,.035,'#5d6163');
  }
  B(2052.15,10.69,491,3.17,2.74,18.94,'#263848');
  B(2052.15,12.06,491,3.22,.67,18.99,'#cf7c28');
  B(2052.15,12.74,484.81,3.18,.92,6.69,'#34434a');
  B(2052.15,13.32,484.81,3.35,.34,7,alloy);
  B(2052.15,11.56,481.43,1.25,.25,.13,glow('#f7eec5','#fffbd2'));
}

function streets(k,r){
  const {box:B,cyl,grove,car,lamp,glow,spill}=k;
  const roads=[264,490,716,942,1168,1394,1620,1846,2008],zs=[517,748,975];
  const G=(x,z,w,d,y,m)=>B(x,y-.15,z,w,.3,d,m);
  const stripe=(x,z,w,d,c=white)=>B(x,.052,z,w,.022,d,c);
  const rect=(x,z,vert,u,v,w,d,y,m)=>vert?G(x+v,z+u,d,w,y,m):G(x+u,z+v,w,d,y,m);
  function way(x,z,len,vert,links){
    // Local plots open onto the east-west streets. Leave breaks in the kerb
    // and pavement at each loading spur, rather than drawing an unbroken curb.
    rect(x,z,vert,len/2,0,len,9.7,vert?.019:.027,k.asphalt);
    const near=(a,b)=>links.some(p=>Math.abs(p-a)<b);
    const mark=(u,v,w,d,c)=>vert?stripe(x+v,z+u,d,w,c):stripe(x+u,z+v,w,d,c);
    for(let i=4;i<len;i+=8){
      if(near(i,8))continue;
      mark(i,0,3.2,.137,'#e1c363');
      if(!near(i,16)&&r()<.084){
        const s=r()>.5?1:-1;
        car(x+(vert?s*2.25:i),z+(vert?i:s*2.25),vert?Q*s:s>0?0:PI);
      }
    }
    const gaps=[0,...links.filter(i=>i>0&&i<len),len].sort((a,b)=>a-b);
    for(let i=1;i<gaps.length;i++){
      const left=gaps[i-1]+9,right=gaps[i]-9,mid=(right+left)*.5,w=right-left;
      if(w<=4)continue;
      for(const s of [-1,1]){
        // Vertical walks are continuous between intersections. The loading
        // access in each horizontal interval is 11 m wide.
        const edges=vert?[[left,right]]:[[left,left+12],[left+23,right]];
        for(const [a,b] of edges){
          if(b<=a)continue;
          rect(x,z,vert,(a+b)*.5,5*s,b-a,.31,.154,curb);
          rect(x,z,vert,(a+b)*.5,6.64*s,b-a,3,.14,k.walkway);
          rect(x,z,vert,(a+b)*.5,8.86*s,b-a,1.43,.014,k.grass);
        }
        for(let u=left+35;u<right-8;u+=54){
          lamp(x+(vert?s*8.78:u),z+(vert?u:s*8.78),vert?-Q*s:s>0?PI:0,8.94);
          if(r()>.3)grove(x+(vert?s*8.87:u+7),z+(vert?u+7:s*8.87),3.7+r()*2.2,-.04);
        }
      }
      for(const pos of [left-1.6,right+1.6]){
        for(let l=0;l<9;l++)mark(pos,l-4,2.41,.4,white);
      }
      if(w>60){
        for(const s of [-1,1]){
          const u=mid+s*(w/2-9),v=s*(vert?-2.4:2.4);
          mark(u,v,3.61,.21,white);
          for(const j of [-1,1]){
            const a=j*.61;
            B(x+(vert?v+.33*j:u+s),.064,z+(vert?u+s:v+.33*j),1.6,.022,.24,white,vert?Q-s*a:s*a);
          }
        }
      }
    }
  }
  for(const z of zs){
    const cuts=z===975?roads.slice(2,-1):roads;
    if(z===rotary)for(const run of [cuts.slice(0,4).concat(bridge-30),[bridge+30,...cuts.slice(5)]]){
      const x=run[0];way(x,z,run.at(-1)-x,false,run.map(i=>i-x));
    }else{
      const x=cuts[0];way(x,z,cuts.at(-1)-x,false,cuts.map(i=>i-x));
    }
  }
  for(let i=0;i<roads.length;i++){
    const x=roads[i],z=x===bridge?rotary+30:rotary,end=i>=2&&i<8?975:748;
    way(x,z,end-z,true,[0,748-z,end-z]);
  }
  cyl(bridge,-.045,rotary,31.7,.16,k.asphalt,64);
  cyl(bridge,.072,rotary,19.5,.191,curb,64);
  cyl(bridge,.153,rotary,18.92,.17,k.grass,64);
  for(let i=0;i<56;i++){
    const a=PI*i/28,c=Math.cos(a),s=Math.sin(a);
    B(bridge+c*25,.063,rotary+s*25,.18,.029,1.78,white,-a);
    if(i%14===0)continue;
    if(i%7===0){
      lamp(bridge+c*17,rotary+s*17,Q-a,9.5);
      grove(bridge+c*8,rotary+s*8,6.4+r()*2,.21);
    }
    if(i%14>1&&i%14<13){
      B(bridge+c*31.5,.054,rotary+s*31.5,.29,.12,3.65,curb,-a);
    }
  }
  for(let i=0;i<4;i++){
    const a=i*Q,c=Math.cos(a),s=Math.sin(a);
    B(bridge+15*c,1.65,rotary+15*s,2.9,.71,.18,glow(yellow,'#ffffb3'),Q-a);
    B(bridge+15*c,.84,rotary+15*s,.14,1.61,.14,alloy);
    spill(bridge+22*c,.123,rotary+22*s,11,11);
  }
}


// Parcels: a gate on the local street, an unobstructed truck court, warehouses
// along the rear lot line and a small office with ribbon windows near the gate.
function industrial(k,r){
  const {box:B,cyl,grove,shade,glow,spill,glass,car}=k;
  const steel='#728087',ink='#34434a',lime='#9b9d65';
  const bulb=glow('#f4f4ee','#ffedc3');
  const top=(x,z,w,d,y,m)=>B(x,y-.15,z,w,.3,d,m);
  const columns=[264,490,716,942,1168,1394,1620,1846,2008];
  function parcel(index,row,kind){
    const front=row===2?748:517,dir=row===0?-1:1;
    const left=columns[index]+15+(index===4&&row===1?30:0);
    const right=columns[index+1]-15-(index===3&&row===1?30:0);
    const W=right-left,D=[123,196,192][row],X=(left+right)*.5;
    const Z=front+dir*(15+.5*D),laneX=left+11.5;
    const worldZ=v=>front+dir*(15+v);
    const box=(u,y,v,w,h,d,m)=>B(left+u,y,worldZ(v),w,h,d,m);
    const mark=(u,v,w,d,c=white)=>box(u,.051,v,w,.029,d,c);
    const roof=['#d9d9d4','#c3c6c7','#e7e5df','#b9bec0'][Math.floor(r()*4)];
    const wall=['#c2cacd','#d5d4cb','#b2b8b8'][index%3];
    const trim=[steel,'#577b8c','#455e72','#617b84'][kind];
    top(X,Z,W+3,D+3,-.03,lime);
    top(X,Z,W,.3+D,.019,k.asphalt);
    top(laneX,front+dir*11,10.6,13,.029,k.asphalt);
    top(X,worldZ(2.6),W-5,3.8,.086,k.grass);
    top(laneX,worldZ(2),10.6,6,.092,k.asphalt);
    const lod=new T.LOD();
    const detail=k.branch();
    lod.position.set(X,0,Z);
    detail.group.position.set(-X,0,-Z);
    lod.addLevel(detail.group,0);
    lod.addLevel(new T.Group(),800,.085);
    k.group.add(lod);
    const fine=(u,y,v,w,h,d,c)=>detail.box(left+u,y,worldZ(v),w,h,d,c);
    function fence(u,v,len,across){
      for(const h of [.67,1.96])box(u+(across?len/2:0),h,v+(across?0:len/2),across?len:.11,.124,across?.11:len,steel);
      const n=Math.ceil(len/6);
      for(let j=0;j<n;j++)fine(u+(across?len*j/n:0),1.11,v+(across?0:len*j/n),.134,2.25,.134,ink);
    }
    fence(0,0,6,true);fence(17,0,W-17,true);
    fence(0,0,D,false);fence(W,0,D,false);fence(0,D,W,true);
    for(const side of [6,17])box(side,1.18,.3,.38,2.32,.37,yellow);
    const officeH=kind===2?12:8.2,officeW=(W<157?24:31),officeU=22+.5*officeW;
    box(officeU,officeH*.5,14,officeW,officeH,16.3,wall);
    for(let i=0;i<Math.floor(officeH/4);i++){
      box(officeU,2.36+3.89*i,14,officeW+.26,2.29,16.63,glass);
      box(officeU,3.63+3.89*i,14,officeW+.51,.16,16.86,trim);
    }
    for(let i=0;i<officeW;i+=3.8)fine(22+i,officeH*.5,5.63,.19,officeH,.35,curb);
    box(officeU,officeH+.21,14,officeW+.78,.58,17.1,roof);
    box(officeU+4,officeH+1.31,14,6,1.76,3.5,alloy);
    box(officeU,3.79,4.52,10,.34,4.51,trim);
    box(officeU,1.78,5.65,4.8,3.47,.33,ink);
    const n=Math.min(19,Math.floor((W-61)/2.84));
    for(let j=0;j<=n;j++){
      const u=56+j*2.84;
      mark(u,8.56,.12,5.49);
      if(j<n&&r()<.61)car(left+u+1.4,worldZ(8.56),r()<.5?Q:-Q);
    }
    for(let i=0;i<W-22;i+=15){
      const u=22+i;
      grove(left+(Math.abs(u-officeU)<8?officeU+9:u),worldZ(2.54),4.1+r()*2.9,.073);
    }
    for(const z of [worldZ(6),worldZ(D-8)]){
      for(const x of [left+2,right-2]){
        B(x,6.23,z,.19,12.41,.19,alloy);B(x,12.47,z,1.73,.19,.77,bulb);
        spill(x,.081,z,27,26);
      }
    }
    function shed(start,width,depth,offset,height,color){
      const U=start+width/2,V=offset+depth/2;
      box(U,height/2,V,width,height,depth,wall);
      box(U,height+.16,V,width+.49,.36,depth+.53,color);
      shade(left+U,worldZ(V),width*1.53,depth*1.63,.046,.53);
      for(const v of [offset,offset+depth]){
        box(U,height+.54,v,width+.6,.86,.29,curb);
        box(U,height-1.09,v,width+.53,.54,.27,trim);
      }
      for(const u of [start,start+width])box(u,height+.55,V,.34,.86,depth,curb);
      for(let u=start+6;u<start+width;u+=10){
        fine(u,height*.5,offset-.16,.19,height,.31,'#929da0');
        fine(u,height+.38,V,.086,.061,depth,'#8f9595');
      }
      const rows=Math.max(1,Math.floor(depth/25)),cols=Math.max(1,Math.floor(width/17));
      for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
        const u=start+(i+.5)*width/cols,v=offset+(j+.5)*depth/rows;
        if(j===0&&i%3===0){
          box(u,height+1.17,v,6.68,1.69,5.43,alloy);
          box(u,height+2.06,v,6.82,.17,5.48,white);
          fine(u,height+1.35,v-2.75,5.77,.98,.12,ink);
        }else{
          box(u,height+.58,v,8.6,.41,2.97,'#81939a');
          box(u,height+.88,v,8.34,.27,2.66,'#c6d6d7');
        }
      }
      for(let i=0;i<Math.floor((width-6)/8.6);i++){
        const u=start+7.82+8.6*i;
        box(u,2.82,offset-.17,4.51,5.31,.41,ink);
        box(u,2.97,offset-.44,3.39,4.16,.22,'#85949a');
        fine(u,5.93,offset-.84,5.6,.22,1.95,trim);
        fine(u,5.67,offset-1.5,3.86,.13,.24,bulb);
        for(const s of [-1,1]){
          fine(u+s*2.16,.67,offset-.75,.21,1.34,.24,yellow);
          fine(u+s*2.28,.052,offset-9,.14,.026,14,'#dbc688');
        }
        if(r()>.36)continue;
        box(u,2.56,offset-7.8,2.59,3.07,13.4,r()>.18?'#dbdddb':'#667e8f');
        box(u,.91,offset-7.84,2.49,.51,13.19,ink);
        for(const v of [offset-3.1,offset-12.14])box(u,.53,v,2.74,1.06,2.2,'#303a3e');
        fine(u,1.44,offset-14.54,2.34,.12,.19,'#9b554b');
      }
    }
    const h=9+Math.floor(8*r()),lo=row===0?55:82;
    if(kind===1){
      const w=(W-42)/2;
      shed(14,w,D-lo-12,lo,h,roof);
      shed(w+27,w,D-lo-29,lo+17,h-1,'#c2c7c7');
    }else if(kind===2){
      shed(14,W-70,D-lo-9,lo,h,roof);
      for(let a=0;a<2;a++)for(let b=0;b<3;b++){
        const x=right-17.5-15*a,z=worldZ(58+b*(D-77)*.5);
        cyl(x,7,z,5.45,14,wall,14);
        cyl(x,14.61,z,5.65,1.25,curb,14,3.5);
        cyl(x,15.46,z,1.12,.66,alloy,8);
        for(const y of [2.4,9.8])cyl(x,y,z,5.51,.19,alloy,14);
      }
      box(W-7,8,D*.59,1.72,1.21,D*.65,alloy);
      for(let v=47;v<D-8;v+=16)box(W-7,3.87,v,.6,7.77,.67,steel);
    }else{
      shed(14,W-29,D-lo-13,lo,h,roof);
      if(kind===3&&row>0){
        for(let i=0;i<6;i++)for(let j=0;j<3;j++)
          box(79+11*i,.94,24+j*6,9,1.9,4.38,['#b1ac9c','#718a99','#a45340'][(i+j)%3]);
      }
    }
  }
  // Alternate built and vacant plots. The two central lots next to the
  // interchange remain clear for all four links and the roundabout.
  for(const [row,kinds] of [[0,[1,0,-1,-1,-1,-1,2,0]],[1,[0,3,2,1,0,-1,3,1]],[2,[-1,-1,0,2,3,1,0,-1]]]){
    kinds.forEach((kind,i)=>{if(kind>=0)parcel(i,row,kind)});
  }
  // Retention basins are offset from the perimeter kerbs.
  for(const [x,z,w,d] of [[1507,626,164,162],[558,847,239,131],[832,439,134,95]]){
    k.slab(x,-.107,z,w,.21,d,23,'#a69b81');
    k.slab(x,.006,z,w-7,.049,d-7,20,'#596f65');
    k.slab(x,.035,z,w-18,.042,d-18,18,'#3f5e66');
    for(let i=0;i<68;i++){
      const s=i%2?-1:1;
      grove(x+(r()-.5)*(w+8),z+s*(d/2+2+r()*5),3.7+r()*5,-.17);
    }
  }
}

export function makeHighway(k){
  let seed=762087;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  freeway(k,r);
  junction(k);
  rail(k);
  streets(k,r);
  industrial(k,r);
  return makeTraffic(k,r);
}

