import * as T from 'three';

// Shared roads and parking fields. Widths, lot boundaries and section offsets in metres.
export function makeDistrict(k) {
  const {box:B,beam,slab,shade,asphalt,grass,walkway,tree,grove,car,lamp,glow,glass}=k;
  let seed=762833;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const chalk='#dddcd5',white='#e3e3da',metal='#7a848b',edge='#aeada0';
  // West utility corridor. Six suspended conductors follow parabolic spans.
  const steel='#707674', cable='#414a50';
  const power=[[-1760,-1762],[-1480,-1762],[-1200,-1762],[-920,-1762],[-664,-1762],[-664,-1558],[-664,-1346],[-664,-1130],[-664,-914],[-664,-698],[-664,-482],[-664,-266],[-664,-50]];
  for(let i=0;i<power.length;i++){
    const [x,z]=power[i],a=i<4?Math.PI*.5:0,c=Math.cos(a),s=Math.sin(a);
    const pt=(u,h,v)=>[x+c*u+s*v,h,z+c*v-s*u];
    for(const side of [-1,1])for(const q of [-1,1]){
      B(...pt(4*side,.5,4*q),1.31,1.4,1.31,edge);
      beam(pt(4*side,0,4*q),pt(.95*side,43,q*.95),.225,steel,5);
      for(let j=0;j<10;j++){
        const w=4-.305*j,v=w-.305;
        beam(pt(side*w,j*4.3,q*w),pt(-side*v,4.3*(j+1),q*v),.092,steel,5);
        if(side>0)beam(pt(q*w,j*4.3,side*w),pt(q*v,4.3*(j+1),-side*v),.096,steel,5);
      }
    }
    for(let n=0;n<3;n++)for(const d of [-1,1]){
      const h=27+7*n,span=(10-(n%2)*2)*d;
      beam(pt(0,h,0),pt(span,h,0),.21,steel,6);
      beam(pt(0,h-4,0),pt(span,h,0),.16,steel,6);
      beam(pt(span,h,0),pt(span,h-2,0),.18,'#394e4c',6);
      if(!i)continue;
      const [X,Z]=power[i-1],prev=i<=4?Math.PI*.5:0;
      const P=pt(span,h-2,0);
      const at=t=>[P[0]*(1-t)+(X+span*Math.cos(prev))*t,h-2-34*t*(1-t),P[2]*(1-t)+(Z-span*Math.sin(prev))*t];
      for(let j=0;j<10;j++)beam(at(j*.1),at((j+1)*.1),.064,cable,4);
    }
  }
  const bulb=glow('#f2f4e9','#ffdfa0');
  const top=(x,z,w,d,y,m,a=0)=>B(x,y-.15,z,w,.3,d,m,a);
  const mark=(x,z,w,d,c=chalk,y=.063)=>B(x,y-.018,z,w,.036,d,c);
  top(232,-57,1740,242,-.058,grass);
  top(-73,-370,1100,434,-.061,grass);
  const road=(x1,z1,x2,z2,w=10,holes=[])=>{
    const v=x1===x2,n=v?z2-z1:x2-x1;
    top((x1+x2)/2,(z1+z2)/2,v?w:n,v?n:w,v?.024:.036,asphalt);
    const start=v?z1:x1;
    for(let i=5;i<n-3;i+=8){
      if(holes.some(t=>Math.abs(t-(start+i))<9))continue;
      if(v)mark(x1,z1+i,.155,3.8);else mark(x1+i,z1,3.8,.155);
      if(r()<.068){
        const s=r()>.5?1:-1;car(x1+(v?2.36*s:i),z1+(v?i:2.36*s),v?s*Math.PI/2:s<0?Math.PI:0);
      }
    }
  };
  road(-620,-168,1108,-168,12,[-615,-418,-230,-129,-106,-76,-22,352,465,540,890,1102]);
  road(-620,-580,487,-580,12,[-615,-418,-129,-106,-76,352,465]);
  road(-615,-584,-615,74,10,[-260,-168]);
  road(-106,-580,-106,-168,10,[-451,-405,-260,-200]);
  road(465,-580,465,74,12,[-580,-451,-200,-168,-43,44]);
  road(1103,-305,1103,74,12,[-168]);
  top(1077,-305,52,10,.031,asphalt);
  road(465,-1082,531,-1082,10);
  road(540,-202,540,-133,11,[-168]);road(890,-206,890,-161,12,[-168]);
  for(const z of [-200,-580])top(476,z,19,12,.039,asphalt);
  for(const x of [-230,-22,230])top(x,-159,9.2,20,.028,asphalt);
  for(const x of [-418,-129,-76,352])for(const z of [-580,-168])top(x,z+(z<-300?7:-7),12,11,.029,asphalt);
  for(const x of [-106,465])for(const z of [-451,-200,-260,-405])top(x,z,x===465?20:22,12,.026,asphalt);
  top(84,-174,8,12,.062,walkway);top(-615,-260,20,12,.028,asphalt);
  top(-416,62,12,7,.099,walkway);top(-230,27,22,4,.028,walkway);
  top(-416,-163,8,11,.084,walkway);
  for(let j=0;j<10;j++)mark(-416,65.9+j*1.72,7.6,.69,chalk,.102);
  for(const [a,b] of [[-1104,-240],[240,1375]]){
    const x=(a+b)/2,w=b-a;
    top(x,74,w,18,.022,asphalt);top(x,85.6,w,4.2,.106,walkway);
    top(x,63,w,3.8,.116,walkway);
    top(x,96,w,13,-.003,grass);
    for(let i=a+4;i<b-4;i+=7.5){
      if([-615,-416,352,465,673,1103].some(t=>Math.abs(i-t)<9))continue;
      for(const z of [69.15,78.95])mark(i,z,4.3,.16);
      top(i,74,7.45,2.4,.119,grass);
      if(r()<.18){const west=r()<.5;car(i,west?67.42:80.33,west?Math.PI:0)}
    }
    for(let i=a+9;i<b-8;i+=17.7){
      if([-615,-416,352,465,673,1103].some(t=>Math.abs(i-t)<9))continue;
      if(i>-700&&i<920){
        tree(i,91,5.6+4.4*r(),1,.02);
        if(r()<.37)lamp(i,83.8,Math.PI,8);
      }else grove(i,91,8+r()*5,-.129);
    }
  }
  // The two primary employee parking areas use a lighter mesh per parked vehicle.
  const body=['#c2c6c6','#c6c6c7','#353d46','#a9afb3','#44484b','#29323c','#e7e5df','#e4e6df','#435568','#90959b','#6d3029'];
  function lotCar(x,z){
    const color=body[Math.floor(r()*body.length)],h=1.36+r()*.36;
    const a=(r()-.5)*.064;
    B(x,.6,z,1.88,.75,4.36,color,a);
    B(x,h*.695,z,1.74,h*.42,2.91,'#35424a',a);
    B(x,h*.929,z,1.63,.19,2.19,color,a);
    shade(x,z,3.34,6.42,.09,.75);
  }
  for(const [X,W] of [[352,192],[577,178],[783,175]]){
    top(X,-39,W+12,184,.02,asphalt);
    for(let j=0;j<8;j++){
      const Z=-114+j*21;
      if(X===783&&j>=5)continue;
      for(const side of [-1,1]){
        const mid=X+side*W*.25;
        const L=W*.5-11;
        for(let i=0;i<Math.floor(L/2.82);i++){
          const x=mid-L*.5+i*2.82;
          for(const s of [-1,1]){
            mark(x,Z+s*3.79,.125,5.12);
            if(r()<(j===1?.4:X>700?.43:.7))lotCar(x+1.4,Z+s*3.79+(r()-.5)*.33);
          }
        }
        top(mid,Z,L,2.41,.2,edge);top(mid,Z,L-.4,2.1,.23,grass);
        for(let i=8;i<L;i+=14){
          const x=mid-L*.5+i;
          if(i===36&&j%2)lamp(x,Z,0,9);
          else if(r()>.3)grove(x,Z,4+r()*2,.14);
        }
      }
      if(X===577&&j%3===0){
        // Solar canopies span pairs of rows, leaving the central aisle open.
        for(const x of [X-46,X+46]){
          for(let k=0;k<6;k++)B(x-31+k*12.4,2.1,Z,.27,4.2,.27,metal);
          B(x,4.3,Z,72,.25,12.6,'#253e54',0,.12);
          for(let k=0;k<23;k++)B(x-35.2+3.2*k,4.46,Z,.069,.056,12.6,'#a8b7bd',0,.12);
          for(let k=0;k<4;k++)B(x,4.46-(k-1.5)*.371,Z+(k-1.5)*3.1,72,.061,.079,'#9bafbf');
        }
      }
    }
    top(X,-145,W+18,11,.028,asphalt);
    for(const a of [-1,1])top(X+a*(W/2-2),-132,8.5,30,.028,asphalt);
    top(X,56,10,24,.027,asphalt);
    for(let i=0;i<10;i++)mark(X,61.51+.31*i,4.28,.14,chalk,.14);
  }
  for(const x of [248,673,885])road(x,-166,x,66,9,[-145,-43,44]);
  // Two one-storey service shops flank the southeast service court.
  for(const x of [733,836]){
    B(x,5,4,62,10,37,'#b3b9b8');
    B(x,10.22,4,63,.58,38,white);
    B(x,5,22.64,62,3,.43,glass);
    for(let i=0;i<5;i++){
      B(x-23+i*11,3,-14.53,7.88,5.96,.28,'#5e6464');
      B(x-22+i*11,11.06,5,6,1.31,9.82,metal);
    }
    for(let j=0;j<20;j++)if(r()>.3)lotCar(x-29+j*3,29);
  }
  for(const z of [-145,47])top(569,z,649,9,.033,asphalt);
  for(const x of [248,673,885])for(const z of [-114,-72,-30,12])lamp(x+5.2,z,-Math.PI/2,9);
  // Overflow run-off pond with a winding shoreline, gravel berm and reeds.
  const pond=new T.Shape();
  pond.moveTo(-86,-20);pond.bezierCurveTo(-80,-55,-38,-78,2,-73);
  pond.bezierCurveTo(41,-65,86,-62,89,-1);pond.bezierCurveTo(92,54,49,81,3,68);
  pond.bezierCurveTo(-31,52,-104,66,-86,-20);
  const pondGeo=new T.ShapeGeometry(pond,32).rotateX(-Math.PI/2);
  for(const [s,y,m] of [[1.07,-.024,'#a49e78'],[1,.021,'#6d816d'],[.961,.048,'#45686a'],[.89,.072,'#365864']]){
    k.put(pondGeo,991,y,-49,s,1,s,m);
  }
  for(let i=0;i<97;i++){
    const a=6.28*r();
    grove(991+(92+r()*8)*Math.cos(a),-49+(77+r()*13)*Math.sin(a),4+r()*7,-.14);
  }
  // Foreground traffic lanes and a strip of light industrial buildings.
  top(0,132,1250,28,-.04,grass);top(0,122,1230,2.45,.055,walkway);
  for(let i=0;i<116;i++){
    const x=-607+i*10.4;
    if((x<-100||x>22)&&Math.abs(x-62)>8)tree(x,133+r()*6,5+r()*6,i%5===0?2:0,-.045);
  }
  road(-840,152,1270,152,9);
  for(const x of [-775,1168])road(x,74,x,152,9);
  function shed(x,z,w,d,h,roof,storeys=1){
    B(x,h/2,z,w,h,d,'#bfc4c1');
    B(x,h+.12,z,w+.6,.68,d+.63,roof);
    for(let j=0;j<storeys;j++)B(x,(j+.51)*h/storeys,z+d*.5,w,2,.22,glass);
    if(storeys>1){
      for(let j=0;j<storeys;j++)B(x,(j+.51)*h/storeys,z,w+.39,2.65,d+.51,glass);
      for(let j=0;j<=w;j+=5)B(x-w*.5+j,h/2,z+d*.5,.53,h,.89,white);
    }
    for(let j=0;j<Math.floor(w/14);j++){
      const u=x-w/2+9+14*j;
      B(u,h+1.19,z,5,1.91,6,metal);B(u,h+2.17,z,5.14,.36,6.12,chalk);
      B(u,2.5,z-d*.5,3.56,5,.24,metal);
    }
    if(d>28)for(let j=0;j<w-2;j+=4)B(x-w*.5+j,h+.51,z,.12,.06,d,'#acb0af');
    shade(x,z,w*1.41,d*1.62,.065,.63);
  }
  for(const [x,w,mode] of [[-499,170,3],[-298,126,1],[520,199,0],[747,149,1],[959,194,5]]){
    const z=222+(r()-.5)*11;
    top(x,z,w+24,111,-.021,'#9b9487');
    top(x,z,w+13,101,.025,mode===0?'#ab9a84':'#707474');top(x-w*.5+3,166,10,29,.027,asphalt);
    for(let j=0;j<w/4-2;j++)if(r()>.41)lotCar(x-w*.5+5+j*4,z+43);
    switch(mode){
      case 0:
        for(let i=0;i<19;i++)for(let j=0;j<3;j++){
          if(r()<.22)continue;
          const X=x-98+i*11,Z=z-31+j*25;
          B(X,2,Z,8,4,16,['#c8c0ab','#637680','#d1d1c9','#ad9984'][i%4]);
          B(X,4.2,Z,8.06,.5,16.09,'#e1e2d9');
        }
        break;
      case 1:
        shed(x-16,z-9,w*.49,53,11,'#ebedea');
        shed(x+w*.28,z+18,w*.31,29,6,'#9fa9ad');
        for(let j=0;j<9;j++)if(r()>.14)B(x+w*.14+j*4.74,2,z-22,3.11,4.08,13,j===3?'#3c6485':white);
        break;
      case 2:
        shed(x-47,z,74,68,16,'#c7cace');
        shed(x+28,z-18,77,32,12,'#dadbd6');
        for(let j=0;j<6;j++){
          const X=x+4+j*14;
          k.cyl(X,6,z+20,5,12,'#cbcecd',12);k.cyl(X,12.4,z+20,5.26,.94,metal,12,3);
          B(X,8,z+11,14,1.24,1.41,'#aeb4b6');
        }
        break;
      case 3:
        shed(x-8,z+14,w-32,32,19,'#b2b9bc',4);
        shed(x+22,z-13,41,23,11,'#cdd1ce',2);
        for(let j=0;j<12;j++)if(r()>.18)tree(x-w*.48+j*w/12,z-40,6+r()*6,1,.05);
        break;
      case 4:
        for(let j=0;j<3;j++)shed(x-37+j*39,z+3,29,64,j===1?10:7,j===1?'#8f999c':'#d6d9d4');
        break;
      default:
        shed(x+34,z-10,99,53,12,'#969ca3');
        shed(x-53,z+6,64,39,9,'#e1e3df');
        shed(x+38,z+22,52,13,6,'#879fae');
    }
    for(let j=0;j<15;j++){
      if(r()<.48)grove(x+w*.5+13+r()*5,z-54+j*7.7,5+r()*9,-.15);
      if(j%5===3)lamp(x-w*.45+j*w*.06,z+50,0,9);
    }
  }
  // The valley road becomes the frontage of Modern Plaza.
  top(84,158.5,592,3.06,.105,walkway);
  top(-69,135,8.5,26,.091,walkway);
  top(62,135,6,26,.091,walkway);
  top(-50,121,53,4,.09,walkway);
  for(const x of [-69,62]){
    for(let i=0;i<9;i++)mark(x,148+i,.1+5,.51,chalk,.087);
    for(const s of [-1,1])lamp(x+s*5.2,146,0,6);
  }
  for(const x of [-620,465])road(x,-1725,x,-580,10,[-1720,-1133,-961,-613,-1224]);
  for(const z of [-1720,-1133])road(-625,z,470,z,11,[-620,-393,284,465]);
  for(const x of [-393,284])for(const z of [-1720,-1133,-580])top(x,z,14,z===-1133?24:21,.029,asphalt);
  for(const z of [-961,-613,-1224])for(const x of [-615,457])top(x,z,20,14,.034,asphalt);
  for(let i=0;i<42;i++){
    const x=-604+i*25.2,z=-1700+i*26.1;
    if(Math.abs(x+393)>13&&Math.abs(x-284)>13)lamp(x,-1727,0,11);
    if([-1133,-961,-613,-1224].some(v=>Math.abs(v-z)<12))continue;
    for(const X of [-627,471]){
      lamp(X,z,Math.PI/2,10);
      if(i%3!==2)grove(X+(X>0?4:-6),z+8,r()*5+5,-.2);
    }
  }
  for(let i=0;i<115;i++){
    const x=-602+i*14.77;
    if(![-418,-230,-129,-106,-76,-22,84,230,352,465,540,890].some(t=>Math.abs(x-t)<9))
      grove(x,-159,6+r()*6,-.13);
  }
}

