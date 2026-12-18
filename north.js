import * as T from 'three';
import {crane} from './construction.js';

// Two independently selectable parcels. Coordinates are in metres, north is -Z.
const half=Math.PI/2, shell='#e3e7e7', edge='#b4c0c6', chrome='#91a0a9';
const iron='#647681', graphite='#384853', black='#27363f', blue='#105080', cyan='#4396ae';
const amber='#eba539', orange='#d8571a', cement='#b8b5aa', rust='#934732';
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);

function fence(k,x,z,x2,z2) {
  const n=Math.ceil(Math.hypot(x2-x,z2-z)/6);
  for(let i=0;i<=n;i++)k.box(x+(x2-x)*i/n,1.22,z+(z2-z)*i/n,.135,2.52,.135,iron);
  for(const y of [.57,2.21])k.box((x+x2)/2,y,(z+z2)/2,Math.max(.15,x2-x),.13,Math.max(.15,z2-z),iron);
}
function perimeter(k,a,b,entries) {
  for(const z of [a,b])for(const [x,u] of [[-607,-403],[-383,274],[294,445]])fence(k,x,z,u,z);
  for(const x of [-607,445]){
    let z=a;
    for(const t of entries){fence(k,x,z,x,t-11);z=t+11}
    fence(k,x,z,x,b);
  }
}
function towerLights(k,x,z,h=15) {
  k.box(x,h/2,z,.24,h,.24,iron);
  k.box(x,h,z,2.6,.59,.65,graphite);
  k.box(x,h-.16,z,2.65,.23,.82,k.glow('#e2e4e6','#ffe9b6'));
  k.spill(x,.19,z,46,46);
}
function materials(k,r) {
  // Galvanized insulated panels with lap shadows, ribs and slight runoff.
  const metal=k.bitmap(1024,1024,(ctx,w,h)=>{
    ctx.fillStyle='#f4f4f2';ctx.fillRect(0,0,w,h);
    for(let i=0;i<8;i++)for(let j=0;j<12;j++){
      const x=128*i,y=j*h/12;
      ctx.fillStyle='rgba(53,68,76,'+(.065*r())+')';ctx.fillRect(x,y,128,h/12);
      ctx.fillStyle='#32485556';ctx.fillRect(x,y,128,2);ctx.fillRect(x,y,2,h/12);
      ctx.fillStyle='#ffffffad';ctx.fillRect(x+2.25,y+2,126,1);
      for(let m=0;m<8;m++){
        const u=x+6+r()*114;
        ctx.fillStyle='#424a5210';ctx.fillRect(u,y+2,r()*2,39*r());
      }
    }
    for(let i=0;i<256;i++){
      ctx.fillStyle='#82909715';ctx.fillRect(4*i,0,1,1024);
    }
  });
  const grill=k.bitmap(512,256,(c,w,h)=>{
    c.fillStyle='#41505c';c.fillRect(0,0,w,h);
    for(let i=0;i<32;i++){
      c.fillStyle='#a1acb4';c.fillRect(0,i*8,w,1.94);c.fillStyle='#212a31';c.fillRect(0,i*8+2,w,2);
    }
    for(let i=0;i<9;i++){
      c.fillStyle='#89969b';c.fillRect(i*64-2,0,4,h);c.fillStyle='#394444';c.fillRect(i*64+2,0,3,h);
    }
  });
  const rotors=k.bitmap(512,512,(c,w,h)=>{
    c.fillStyle='#a7b3b7';c.fillRect(0,0,w,h);
    c.translate(256,256);
    for(const [color,radius] of [[iron,235],[shell,227],[black,218]]){
      c.fillStyle=color;c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.fill();
    }
    for(let i=0;i<8;i++){
      c.rotate(Math.PI/4);c.fillStyle='#687c86';c.beginPath();c.moveTo(20,0);
      c.quadraticCurveTo(64,-34,205,-37);c.lineTo(209,25);c.lineTo(65,13);c.fill();
      c.fillStyle='#a8b0af';c.fillRect(0,0,224,4);
    }
    c.fillStyle='#aeb8bc';c.strokeStyle='#a2aaa9';c.lineWidth=2;
    for(let i=0;i<13;i++){
      c.beginPath();c.arc(0,0,42+i*14.5,0,Math.PI*2);if(!i)c.fill();else c.stroke();
    }
  });
  return {
    enamel:k.mat('#f4f7f8',{map:metal,bumpMap:metal,bumpScale:.061,roughness:.65,metalness:.09}),
    louver:k.mat('#e8eff2',{map:grill,roughness:.59,metalness:.18}),
    fan:k.mat('#e8eaeb',{map:rotors,roughness:.55,metalness:.24}),
    pipe:k.mat('#bdc6c7',{roughness:.36,metalness:.44})
  };
}

export function makeExpansion(k){
  const {box:B,cyl,beam,glass,glow,sign,shade,grove,car}=k;
  const r=rng(54011),{enamel,louver,fan,pipe}=materials(k,r);
  const light=glow('#f0efef','#ffedbe'), beacon=glow('#e34e25','#ff5625');
  const pad=(x,z,w,d,y,m)=>B(x,y-.15,z,w,.3,d,m);
  const line=(x,z,w,d,c=shell)=>B(x,.082,z,w,.026,d,c);
  const grille=(x,y,z,w,h)=>B(x,y,z,w,h,.28,louver);
  const rotor=(x,y,z,size)=>B(x,y+.12,z,size,.24,size,fan);
  const deck=(x,y,z,w,d)=>{
    B(x,y-.22,z,w,.45,d,'#ccd3d5');
    for(const s of [-1,1]){
      B(x,y+.46,z+s*(d/2-.16),w,.93,.35,edge);
      B(x+s*(w/2-.16),y+.46,z,.35,.93,d-.34,edge);
    }
    for(let i=1;i<w/7;i++)B(x-w/2+i*7,y+.035,z,.107,.081,d-.42,'#9babae');
  };

  // Separate lorry aprons, the two outside loading yards and a landscaped loop.
  pad(-81,-856,1058,532,-.057,k.grass);
  pad(-81,-856,992,486,-.024,k.asphalt);
  for(const [x,z,w,d] of [[-60,-822,605,240],[-60,-1028,532,99],[267,-820,76,237],
    [350,-814,101,237],[-486,-1029,125,95],[-483,-766,133,236]])pad(x,z,w,d,.003,cement);
  const X=[-576,-393,284,422],Z=[-1098,-961,-613];
  for(const x of X){
    const through=x===-393||x===284;
    pad(x,-856,14,through?532:486,.025,k.asphalt);
    for(let z=through?-1119:-1098;z<-590;z+=10){
      if(Z.some(u=>Math.abs(u-z)<10)||!through&&z>-613)continue;
      line(x,z,.13,4.7);
    }
    for(const [a,b] of [[-1089,-971],[-953,-622]])for(const s of [-1,1])line(x+s*6.65,(a+b)/2,.14,b-a);
  }
  for(const z of Z){
    pad(-81,z,z===-1098?1012:1058,14,.036,k.asphalt);
    for(let x=-568;x<420;x+=10){
      if(X.some(u=>Math.abs(x-u)<9))continue;
      line(x,z,4.7,.155);line(x,z-6.57,9.95,.16);line(x,z+6.57,9.95,.16);
    }
    for(const x of X)for(let j=-6;j<=6;j++)line(x+(x===422?-10:10),z+j,3,.44);
  }
  perimeter(k,-1119,-593,[-961,-613]);
  for(let i=0;i<62;i++){
    const x=-597+i*16.8;
    if(X.some(v=>Math.abs(x-v)<17))continue;
    for(const z of [-1111,-601]){
      if(z===-601&&[90,181].some(v=>Math.abs(v-x)<10))continue;
      grove(x,z,6+r()*5,-.05);
    }
    if(i%3===0)for(const z of [-1088,-974,-623])k.lamp(x,z,z===-1088?Math.PI:0,10);
  }
  for(let j=0;j<27;j++){
    const z=-1105+19*j;
    if(Z.some(a=>Math.abs(a-z)<13))continue;
    for(const x of [-592,436])grove(x,z,7+r()*4,-.05);
    if(j%2)for(const x of [-565,410])k.lamp(x,z,x<0?-half:half,11);
  }
  // 560 m cleanroom shell. Tall risers divide the long elevation into four bays.
  B(-60,22.94,-821,559.4,45.75,199.5,'#c7d0d5');
  B(-60,2.05,-821,561,4.1,201,iron);
  for(const s of [-1,1]){
    const z=-821+s*100,x=-60+280*s;
    for(let j=0;j<28;j++){
      const q=-330+20*j;
      B(q,24.53,z,19.97,41.28,.6,enamel);
      B(q,11.12,z+s*.34,19.97,3.98,.33,glass);
      grille(q,38.04,z+s*.38,19.77,5.75);
      B(q-9.85,24.49,z+s*.31,.31,41.15,.88,edge);
      if(j%4===0){
        B(q,4.17,z+s*.49,5.67,7.88,.18,chrome);
        B(q,2.41,z+s*.72,3.57,4.82,.33,graphite);
        B(q,5.17,z+s*1.77,6.41,.4,3.34,edge);
        B(q,4.95,z+s*2.9,4.96,.14,.33,light);
      }else grille(q,6.48,z+s*.39,13,3.26);
    }
    for(let j=0;j<10;j++){
      const u=-911+j*20;
      B(x,24.86,u,.59,41.74,19.98,enamel);
      B(x+s*.36,37.97,u,.3,5.71,19.76,louver,0);
      B(x+s*.34,11.12,u,.25,3.99,19.99,glass);
      B(x+s*.52,22.96,u+9.84,.5,45.1,.34,chrome);
    }
    for(const [y,h,c] of [[9,.77,graphite],[13.46,.79,blue],[16,.24,edge],[34.89,.51,iron],[41.18,.78,edge],[44.64,1.36,chrome]]){
      B(-60,y,z+s*.52,561.3,h,.4,c);
      B(x+s*.52,y,-821,.4,h,201.39,c);
    }
    for(const q of [-328,-195,-60,75,208]){
      B(q,23.91,z+s*2.78,15.46,47.82,6.8,edge);
      B(q-4.1,24.31,z+s*6.33,5.97,46.94,.39,graphite);
      B(q-4.1,24.28,z+s*6.61,4.62,45.03,.22,glass);
      for(let j=0;j<10;j++)B(q-4.1,4.08+j*4.44,z+s*6.89,4.68,.22,.33,chrome);
      for(let j=0;j<4;j++)B(q+1.6+j*1.51,25.51,z+s*6.85,.3,42.68,1.52,j===3?cyan:blue,.16);
      B(q,48.02,z+s*2.77,15.88,.51,7.14,shell);B(q,48.61,z+s*2.8,.61,.72,.68,beacon);
    }
    shade(-62,z,820,48,.09,.38);
  }
  deck(-60,46,-821,561.63,201.54);
  // Horizontal banks of ventilators, stack plenums, condensers and trunk ducts.
  for(let g=0;g<10;g++){
    const x=-312+g*56;
    for(const z of [-749,-895]){
      B(x,47.19,z,49,2.35,22,graphite);
      B(x,51.57,z,48.11,6.51,21.36,enamel);
      B(x,54.94,z,48.55,.39,21.74,shell);
      for(const s of [-1,1])grille(x,51.72,z+s*10.79,46.59,4.32);
      for(let j=0;j<5;j++){
        const a=x-18.2+j*9.1;
        if(z===-749){
          rotor(a,55.15,z,7.78);
          B(a,48.83,z-14.64,5.34,5.56,8.52,edge);
          for(const d of [12,16,18.42])B(a,48.86,z-d,5.52,5.81,.22,chrome);
        }else{
          B(a,56.35,z,7.28,2.62,11.11,chrome);
          B(a,57.92,z,7.48,.57,11.3,shell);
          grille(a,56.83,z+5.68,6.39,1.68);
        }
      }
    }
    for(const z of [-789,-854]){
      B(x,47.36,z,50,2.64,28,iron);
      B(x,48.88,z,50.35,.49,28.28,edge);
      B(x,52.61,z-9.91,46.64,7.17,7.31,enamel);
      grille(x,52.39,z-6.19,45.98,5.77);
      B(x,51.57,z+11.66,47.51,5,4.66,chrome);
      for(let j=0;j<4;j++){
        const a=x-17.4+j*11.6,b=z+.87;
        rotor(a,56.21,z-9.91,6.27);
        B(a,49.51,b,8.32,.8,8.12,graphite);
        const h=7+(g%2)*2.1+(j%2)*1.6;
        cyl(a,53.01,b,3.39,6.26,pipe,12);
        cyl(a,57.24,b,3.39,2.28,edge,12,1.85);
        cyl(a,58.38+h*.5,b,1.85,h,pipe,12);
        cyl(a,58.57+h,b,2.13,.46,chrome,12);
        cyl(a,58.84+h,b,1.79,.15,black,12);
        B(a,52.65,b+6.16,4.42,3.56,7.28,edge);
        B(a,52.64,b+6.4,4.6,3.82,.39,chrome);
      }
    }
    B(x,49.02,-821,46.7,6,16.9,enamel);
    grille(x,49.02,-812.48,45.7,4.81);
    for(let j=0;j<6;j++)rotor(x-18.5+7.4*j,52.05,-821,6.5);
    for(const a of [-27,27]){
      B(x+a,47.46,-821,1.19,2.98,166,chrome);
      B(x+a,49.12,-821,1.21,.43,166,edge);
    }
  }
  for(const z of [-769,-807,-835,-874]){
    for(let i=-1;i<2;i++)beam([-337,47.84,z+1.66*i],[216,47.84,z+1.66*i],.65,i?pipe:chrome,8);
    for(let i=0;i<39;i++)B(-331+i*14,46.61,z,.58,1.3,5.4,iron);
  }
  // Reception wing and two links back to the original Fab II.
  B(-204,11.86,-700,218,23.72,41.21,glass);
  for(let j=0;j<6;j++)B(-204,2+j*4.21,-700,219,.58,42.07,shell);
  for(let j=0;j<99;j++){
    const x=-311.81+j*2.2;
    B(x,12.12,-679.22,.19,23.47,.38,iron);
    if(Math.abs(x+204)>20)B(x,14.61,-678.72,.23,17.92,1.52,edge,.24);
  }
  B(-204,2.61,-677.53,18.6,5.12,4.3,glass);
  B(-204,5.63,-674,44.3,.73,12.05,shell);
  B(-204,5.23,-668.21,41.37,.17,.25,light);
  for(const x of [-224,-184])B(x,2.56,-669,.53,5.22,.53,iron);
  B(-204,17.92,-678.5,36,7.3,.92,blue);
  sign('FAB 03',-204,17.98,-677.98,29.3,5.93,'#fff',null);
  deck(-204,24,-700,219.3,42.32);
  for(let i=0;i<10;i++){
    const x=-291.3+i*19.4;
    B(x,25.76,-700,15.4,3.52,11.9,chrome);
    for(const j of [-3.61,3.61])rotor(x+j,27.54,-700,6.53);
  }
  pad(-204,-652,54,57,.136,k.walkway);
  for(const x of [-228,-180])for(let i=0;i<4;i++){
    const z=-658+i*8;
    B(x,.34,z,3.35,.46,3.35,edge);k.tree(x,z,5+r()*2,1,.57);
  }
  for(const x of [-214,-213,-198,-196,-191])k.person(x,.14,-666+14*r(),1,r()*6);
  function bridge(x,a,b,wet=false){
    const d=b-a,z=(a+b)/2;
    B(x,12.01,z,10.64,1.17,d,iron);
    if(wet)for(let j=-2;j<=2;j++)beam([x+j*1.76,14.47,a],[x+j*1.76,14.47,b],.74,j%2?edge:pipe,8);
    else B(x,15.28,z,10.1,5.52,d,glass);
    for(const s of [-1,1]){
      B(x+s*5.09,17.74,z,.36,.53,d,shell);
      const n=Math.ceil(d/5);
      for(let i=0;i<n;i++){
        const u=a+d*i/n;
        B(x+s*5.12,15.2,u,.26,5.6,.3,iron);
        if(wet)beam([x+s*5.09,12.31,u],[x+s*5.09,17.74,u+d/n],.148,chrome,5);
      }
    }
    if(!wet)B(x,18.28,z,10.87,.64,d,edge);
    if(b>-600)for(const u of [-697,-658,-631,-592,-559]){
      for(const a of [-4,4])B(x+a,5.77,u,1.06,11.55,1.14,chrome);
      B(x,11.21,u,10.65,.77,1.38,iron);
    }
  }
  bridge(90,-722,-551,true);bridge(181,-722,-553);
  // Central utilities, 440 × 56 × 28 m. Two parallel banks of cooling cells.
  B(-60,14,-1030,440,28,56,edge);
  deck(-60,28,-1030,441,57);
  for(let i=0;i<20;i++){
    const x=-269+22*i;
    for(const s of [-1,1]){
      const z=-1030+28*s;
      B(x,13.61,z,21.93,26.8,.6,enamel);
      for(const y of [6.9,20.56])grille(x,y,z+s*.37,19.69,8.61);
      B(x,31.59,z-s*13.53,19.68,7.19,18.62,iron);
      grille(x,31.58,z-s*4.12,18.11,6.16);
      cyl(x,36.57,z-s*13.53,8.59,2.81,edge,16,7.32);
      rotor(x,38.01,z-s*13.53,14.64);
    }
    B(x,14,-1001.28,.42,27.95,.37,chrome);
    B(x,29.35,-1030,1.61,2.72,46.5,edge);
  }
  for(const z of [-1032,-1028])beam([-276,31.52,z],[156,31.52,z],.97,pipe,8);
  for(const x of [-243,-128,13,118])bridge(x,-1003,-920,true);

  // East loading apron. Trailer lanes and the utility compound never share the access aisle.
  for(let i=0;i<24;i++){
    const z=-909+7.6*i;
    B(220.63,3.13,z,.59,6.23,4.77,graphite);
    B(221.1,3.26,z,.45,4.83,3.85,chrome);
    B(221.86,6.61,z,3.51,.4,6.4,edge);
    B(222.69,6.29,z,.37,.31,1.76,light);
    for(const s of [-1,1]){
      line(233,z+s*2.41,22,.15);
      B(221.77,.68,z+s*2.37,.25,1.38,.26,amber);
    }
    if(i%4===0)continue;
    B(229.12,2.66,z,14.35,3.28,2.69,i%3?shell:edge);
    B(229.12,1.29,z,14.35,.28,2.77,i%3?blue:cyan);
    for(const x of [223.33,224.61,235.11])beam([x,.62,z-1.39],[x,.62,z+1.39],.59,black,8);
    if(i%2===0)continue;
    B(238.41,1.61,z,4.06,1.29,2.62,blue);
    B(238.41,2.92,z,4,1.33,2.57,graphite);
    B(238.41,3.87,z,4.12,.61,2.68,blue);
    beam([239.26,.66,z-1.38],[239.26,.66,z+1.38],.62,black,8);
  }
  for(let i=0;i<5;i++){
    const z=-896+36*i;
    for(const x of [324,355]){
      const h=23+4*(i%2);
      cyl(x,h/2,z,12,h,enamel,20);
      cyl(x,h+1,z,12,2,edge,20,2.37);
      for(let j=1;j<=6;j++)cyl(x,h*j/7,z,12.07,.21,chrome,20);
      cyl(x,h*.75,z,12.14,1.43,blue,20);
      cyl(x,h+2.29,z,2.35,.61,iron,12);
      B(x,2.6,z+14,1.84,1.74,6.3,edge);B(x,2.61,z+16,31,1.71,1.36,edge);
    }
    for(let j=0;j<3;j++){
      const h=21+j*2,u=z-9+10*j;
      cyl(386,h/2,u,3.65,h,shell,12);
      cyl(386,h+.92,u,3.64,1.85,shell,12,1.41);
      cyl(386,h*.77,u,3.73,1.09,cyan,12);
    }
  }
  function garage(x,z,w,d,h,n){
    B(x,h/2,z,w,h,d,graphite);
    for(let i=0;i<n;i++)B(x,.8+i*h/n,z,w+.86,1.36,d+.84,shell);
    for(let j=0;j<w/10;j++)for(const side of [-1,1])B(x-w/2+5+j*10,h*.5,z+side*d*.5,.71,h,1.57,edge);
    deck(x,h,z,w+1,d+1);
    for(let j=0;j<Math.floor(w/18);j++)for(let a=0;a<Math.floor(d/18);a++){
      const X=x-w/2+10+j*18,Z=z-d/2+10+a*18;
      B(X,h+1.48,Z,.34,2.92,.38,iron);
      B(X,h+2.95,Z,16.68,.35,11.23,'#334c62',0,.13);
      for(let b=0;b<3;b++)B(X-5+b*5,h+3.16,Z,.12,.08,11.19,chrome,0,.13);
    }
  }
  garage(-484,-881,119,107,19,5);
  garage(340,-1031,126,81,16,4);
  garage(-479,-1027,123,97,16,4);
  // Retention and service parking. Keep planted islands away from paved carriageways.
  k.slab(-485,.1,-729,130,.18,142,24,'#8e9076');
  k.slab(-485,.219,-729,121,.12,133,22,'#859790');
  k.slab(-485,.294,-729,115,.06,127,19,k.mat('#3d6261',{roughness:.25,metalness:.13}));
  for(let i=0;i<12;i++){
    grove(-556,-794+i*12,6+r()*3);grove(-416,-794+i*12,6+r()*3);
  }
  for(const [x,w] of [[-305,40],[-18,38],[239,21],[358,25]]){
    const length=w*2.91;
    pad(x,-654,length+8,55,.018,k.asphalt);
    for(let j=0;j<3;j++){
      const z=-670+j*16.5;
      for(let i=0;i<=w;i++){
        const a=x-length*.5+i*2.91;
        line(a,z,.12,5.66);
        if(i===w||r()>.72)continue;
        if(i%4===0)car(a+1.46,z,half);else{
          B(a+1.46,.66,z,1.88,.84,4.49,[blue,graphite,edge,shell,iron,'#923a33'][Math.floor(r()*6)]);
          B(a+1.46,1.21,z,1.71,.56,2.76,black);
          B(a+1.46,1.52,z,1.65,.17,1.93,chrome);
        }
      }
    }
    pad(x,-628.53,length+4,5.6,.083,k.grass);
    for(let i=0;i<w/5;i++)grove(x-length/2+6+i*14.5,-628.53,5+r()*3,.085);
  }
  for(const [x,z] of [[-366,-702],[273,-912],[273,-788],[302,-704],[-407,-702],[246,-1080]])towerLights(k,x,z);
}

// Draw tyre ruts and the different aggregates on a single orthorectified site map.
function earth(k,r) {
  const map=k.bitmap(2048,1024,(c,w,h)=>{
    c.scale(w/1058,h/566);c.translate(610,1710);
    c.fillStyle='#be9e76';c.fillRect(-610,-1710,1058,566);
    for(let i=0;i<650;i++){
      const x=-610+1058*r(),z=-1710+566*r(),rad=18+r()*53;
      const g=c.createRadialGradient(x,z,0,x,z,rad);
      g.addColorStop(0,['#f2d2a964','#7552356b','#75635a58','#d6b8967c'][i%4]);
      g.addColorStop(1,'#c9ac9400');c.fillStyle=g;c.fillRect(x-rad,z-rad,2*rad,2*rad);
    }
    for(const [x,z,W,D,t] of [
      [-358,-1528,613,241,'#786b5d'],[-352,-1521,319,226,'#8e8d85'],
      [-367,-1678,533,83,'#918474'],[-589,-1502,158,240,'#ac9478'],
      [-353,-1212,315,55,'#a8a095'],[21,-1208,222,48,'#988d7f'],
      [311,-1437,115,157,'#9b8e7c'],[322,-1605,103,158,'#c3ab8d']
    ]){
      c.fillStyle=t;c.fillRect(x,z,W,D);
      for(let j=0;j<W*D*.027;j++){
        c.fillStyle=j%2?'#00000012':'#ffffff21';c.fillRect(x+r()*W,z+r()*D,1+r()*3,2+r()*22);
      }
    }
    c.lineJoin=c.lineCap='round';
    const stroke=(points,w,color,offset)=>{
      c.beginPath();for(const [x,z] of points)c.lineTo(x+offset,z+offset);
      c.strokeStyle=color;c.lineWidth=w;c.stroke();
    };
    const road=(p,w)=>{
      stroke(p,w+5,'#7864578e',0);stroke(p,w,'#d0b38b',0);
      for(let j=0;j<5;j++){
        const a=(r()-.5)*(w-4);
        for(const s of [-1,1])stroke(p,.46+r()*.63,'#5848385c',a+s);
      }
    };
    road([[-610,-1224],[448,-1224]],16);
    for(const X of [-393,284])road([[X,-1710],[X,-1144]],17);
    road([[-393,-1546],[-366,-1565],[255,-1565],[284,-1534]],16);
    road([[-393,-1277],[-351,-1251],[249,-1251],[284,-1297]],16);
    road([[-393,-1607],[-434,-1564],[-512,-1564],[-585,-1505],[-585,-1266],[-564,-1224]],12);
    road([[-427,-1535],[-427,-1265],[-393,-1237]],13);
    road([[-393,-1662],[-363,-1695],[168,-1695],[227,-1662],[284,-1617]],12);
    road([[284,-1285],[307,-1260],[410,-1260],[435,-1280],[435,-1560],[382,-1655],[284,-1655]],14);
    road([[294,-1447],[424,-1447],[435,-1498]],12);
    road([[-143,-1251],[-143,-1298]],10);
    road([[113,-1251],[113,-1341]],14);
    road([[284,-1389],[259,-1389]],9);
    road([[-393,-1461],[-359,-1461],[-331,-1427]],11);
    const im=c.getImageData(0,0,w,h);
    for(let j=0;j<im.data.length;j+=4){
      const grain=(r()-.5)*35;
      for(let t=0;t<3;t++)im.data[j+t]+=grain;
    }
    c.putImageData(im,0,0);
  });
  k.put(new T.PlaneGeometry(),-81,-.011,-1427,1058,566,1,k.mat('#fff',{map,roughness:.96}),0,-half);
}

// Raised cut surround: a ring mesh has open sides on top and a smooth access ramp
// in the south. The modelled lowest point remains above the surrounding map plane.
function excavation(k,r){
  const pos=[],rgb=[],idx=[];
  const n=48,count=n*4;
  const rings=[
    [109,99,.17,'#614e3d'],[114,104,1.96,'#736354'],[118,108,2.1,'#a88e6e'],
    [122,112,4.87,'#957456'],[125,115,5.1,'#c2a883'],[128,118,7.63,'#ae906f'],
    [132,122,7.44,'#cfb08c'],[140,130,-.08,'#a48260']
  ];
  for(let i=0;i<rings.length;i++){
    const [W,D,Y,color]=rings[i];
    for(let j=0;j<count;j++){
      const t=2*(j%n)/n-1,s=Math.floor(j/n);
      const u=[t,1,-t,-1][s],v=[-1,t,1,-t][s];
      const f=1-.036*Math.pow(Math.abs(u*v),13)+.006*(r()-.5);
      const x=113+W*u*f,z=-1408+D*v*f;
      const entry=s===2?T.MathUtils.smoothstep(Math.abs(x-113),7,18):1;
      const y=Y*entry+(r()-.42)*.34*entry;
      const c=new T.Color(color).multiplyScalar(.78+r()*.36);
      pos.push(x,y,z);rgb.push(c.r,c.g,c.b);
      if(i){
        const a=(i-1)*count+j,b=(i-1)*count+(j+1)%count;
        idx.push(a,b,a+count,a+count,b,b+count);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.setIndex(idx);geo.computeVertexNormals();
  k.put(geo,0,0,0,1,1,1,new T.MeshStandardMaterial({vertexColors:true,roughness:.97,side:T.DoubleSide}));
  const B=k.box;
  B(113,.023,-1408,228,.14,207,'#786555');
  B(113,.106,-1408,201,.09,183,'#947f64');
  // Continuous grade beams and rebar cages in several stages of concrete work.
  for(let j=0;j<11;j++){
    const x=26+j*17;
    if(j<5)B(x,.38,-1408,1.43,.48,163,'#b1a695');
    for(let i=0;i<10;i++){
      const z=-1489+18*i;
      if(j>=8&&i>=4||j>=5&&i>=8)continue;
      if(j===0)B(60,.39,z,69,.49,1.42,'#baae9b');
      B(x,.39,z,7.32,.56,7.32,'#a29a8c');
      if(j<6){
        B(x,1.2,z,5.35,1.37,5.39,cement);
        for(const a of [-1,1])for(const b of [-1,1])B(x+a*1.05,3.54,z+b*1.05,.14,3.3,.14,rust);
        for(let l=0;l<3;l++)B(x,2.52+l*.97,z,2.27,.09,2.28,rust);
      }else{
        for(const a of [-1,1]){
          B(x+a*2.88,1.34,z,.21,1.51,5.97,rust);
          B(x,1.34,z+a*2.88,5.96,1.51,.21,rust);
        }
      }
    }
  }
  for(let i=0;i<18;i++)for(const z of [-1528,-1288]){
    const x=-3+i*13.62;
    if(Math.abs(x-113)<21&&z===-1288)continue;
    B(x,7.74,z,12.6,.64,.31,i%2?orange:shell);
    for(const q of [-5,5])B(x+q,7.19,z,.13,2.3,.1,iron);
  }
}

function frame(k,r){
  const B=k.box;
  B(-192,.26,-1408,315,.55,218,'#989793');
  for(let j=0;j<26;j++)for(let i=0;i<18;i++){
    const x=-342+j*12,z=-1510+12*i;
    B(x,.58,z,11.86,.19,11.9,['#b1b2af','#b8b8b5','#bcbab5','#bfbcb7'][Math.floor(r()*4)]);
  }
  // Four incomplete structural levels retreat west; the eastern grid remains at slab level.
  const floors=[20,16,12,8];
  for(let i=0;i<19;i++)for(let j=0;j<=26;j++){
    const x=-348+j*12,z=-1516+12*i;
    const stages=floors.filter(a=>j<=a).length;
    B(x,.99,z,3.54,1.03,3.53,edge);
    if(!stages){
      const h=2+5*r();
      B(x,h*.5+1.23,z,1.4,h,1.4,cement);
      B(x,h+1.33,z,1.48,.46,1.46,orange);
      continue;
    }
    B(x,1.29+stages*5.25,z,.91,stages*10.54,.92,j%4?iron:rust);
    for(let f=0;f<stages;f++){
      const y=10.4*(f+1)+.57;
      if(j<floors[f])B(x+6,y,z,12,.94,.46,rust);
      if(i<18)B(x,y,z+6,.58,1.02,12,graphite);
      if((!i||i===18)&&j%4===0&&j<floors[f]){
        k.beam([x,y-9.76,z],[x+12,y-.6,z],.23,rust,5);
        k.beam([x,y-.6,z],[x+12,y-9.76,z],.21,rust,5);
      }
      if(j===floors[f]&&i<18&&i%3===0)k.beam([x,y-9.76,z],[x,y-.6,z+12],.23,iron,5);
    }
  }
  for(let f=0;f<4;f++){
    const y=10.4*(f+1)+.57,w=floors[f]*12;
    // Narrow flanges and closely spaced purlins on the exposed leading edge.
    for(let j=0;j<4;j++){
      const x=-348+w-6-12*j;
      for(let i=0;i<18;i++)for(const d of [4,8]){
        const z=-1516+12*i+d;
        B(x,y+.04,z,12,.56,.27,iron);
        B(x,y+.37,z,12,.118,.63,chrome);
      }
    }
    if(f<3){
      B(-348+(w-48)*.5,y+.66,-1408,w-48,.27,216,cement);
      for(const z of [-1516,-1300]){
        B(-348+w*.5,y+1.22,z,w,.73,.11,orange);
        B(-348+w*.5,y+1.84,z,w,.089,.22,amber);
      }
    }
  }
  for(const [x,z,h] of [[-316,-1449,44],[-291,-1335,37],[-196,-1478,26],[-152,-1361,15]]){
    B(x,h*.5,z,16.17,h,14.4,'#aea99c');
    B(x,h-2.67,z,17.4,3.23,15.46,orange);
    B(x,h-.63,z,17.88,.5,15.75,edge);
    for(let i=0;i<h/5;i++)B(x,2+i*4.77,z+7.26,3.94,3.54,.21,graphite);
    for(const s of [-1,1])for(let i=0;i<5;i++)B(x-6+i*3,h+.73,z+6*s,.18,2.25,.18,rust);
  }
}

function vehicles(k){
  const rubber='#393536',stone='#876d56';
  return function machine(x,z,a,type=0,y=0){
    const u=Math.cos(a),v=Math.sin(a);
    const p=(s,h,t)=>[x+u*s+v*t,y+h,z-v*s+u*t];
    const b=(s,h,t,w,H,d,m)=>k.box(...p(s,h,t),w,H,d,m,a);
    const line=(q,w,h,m)=>k.beam(p(...q),p(...w),h,m,8);
    k.shade(x,z,13,7,y+.041,.53,a);
    if(type===0){
      for(const t of [-1.6,1.6]){
        b(-.2,.81,t,6.5,1.46,1.19,rubber);
        for(let i=-2;i<=2;i++)line([i*1.29-.2,.81,t-.66],[i*1.29-.2,.81,t+.66],.57,iron);
      }
      b(-.62,2.05,0,5.91,1.38,4.1,amber);
      b(-2.41,3.19,0,2.2,1.06,4.1,amber);
      b(.47,3.81,1.19,2.43,2.27,1.69,black);
      b(.47,5.02,1.19,2.56,.23,1.81,amber);
      line([.4,2.81,-.63],[3.22,7.45,-.63],.59,amber);
      line([3.22,7.45,-.63],[7.6,8.36,-.63],.49,amber);
      line([7.6,8.36,-.63],[9.2,1.97,-.63],.44,amber);
      line([1.62,2.77,-.06],[3.82,7.36,-.06],.176,edge);
      line([4.32,8.06,-.61],[7.68,8.79,-.61],.15,iron);
      line([8,8.53,-.42],[9.78,1.74,-.42],.23,chrome);
      b(9.43,1.42,-.57,1.28,2.33,2.73,stone);
      b(8.65,.23,-.57,2.83,.41,2.89,stone);
    }else{
      b(0,1.35,0,10.44,.68,3.34,graphite);
      b(3.62,2.3,0,3.18,1.84,3.45,type===1?amber:shell);
      b(3.56,3.71,0,2.92,1.04,3.42,black);
      b(3.56,4.36,0,3.21,.31,3.62,type===1?amber:shell);
      b(5.23,2.1,0,.26,.92,2.21,black);
      for(const u of [-4.18,-1.92,3.62]){
        line([u,1,-1.96],[u,1,1.96],.97,rubber);line([u,1,-2],[u,1,2],.54,iron);
      }
      if(type===1){
        b(-1.85,2.52,0,7.61,1.95,4.34,amber);
        b(-1.85,3.71,0,7.31,.53,4.08,stone);
        for(const t of [-1,1]){
          b(-1.85,3.67,t*2.14,7.69,1.02,.16,amber);
          for(let j=0;j<6;j++)b(-5.13+j*1.3,3.18,t*2.25,.19,2.07,.17,'#be782c');
        }
      }else{
        line([-4.17,3,0],[.45,3.59,0],1.51,shell);
        line([-3.04,3.12,0],[-1.95,3.28,0],1.55,cyan);
        line([-4.17,3,0],[-5.47,3.87,0],.78,edge);
        b(-5.22,2.12,0,.53,2.47,2.72,chrome);
      }
    }
  };
}

export function makeGroundworks(k){
  const {box:B,beam,glow,shade,car}=k, r=rng(423127);
  const machine=vehicles(k),windows=glow('#3b5365','#ffdaa5');
  earth(k,r);excavation(k,r);frame(k,r);
  perimeter(k,-1707,-1147,[-1224]);
  // A staggered set of booms keeps loads over the current work fronts.
  for(const [x,z,h,yaw,range,drop,color] of [
    [-365,-1392,92,.42,84,66],[-261,-1280,77,1.19,76,62,'#ee6d27'],
    [-158,-1537,71,-1.27,80,54],[-65,-1282,65,2.13,72,41],
    [258,-1467,59,3.46,76,32,'#eb7027'],[-291,-1588,57,1.52,64,31]
  ])crane(k,x,z,h,yaw,range,drop,color);
  // North utility strip under formwork.
  B(-103,.26,-1636,479,.59,77,'#8d8a80');
  for(let i=0;i<22;i++)for(let j=0;j<4;j++){
    const x=-318+20*i,z=-1662+18*j;
    B(x,.71,z,19.5,.51,17.54,i%3?cement:'#9d9e97');
    for(const t of [-1,1]){
      B(x+t*5,1.68,z,5,1.55,5,edge);
      if(i>10){
        B(x+t*5,4.48,z,1.69,4.54,1.73,cement);
        B(x+t*5,7.04,z,1.78,.67,1.78,rust);
      }else for(const s of [-1,1])B(x+t*5+s*2.45,2.35,z,.28,2.95,5.17,orange);
    }
  }
  // Worker village and muster yard.
  for(let i=0;i<8;i++)for(let j=0;j<4;j++){
    const x=-336+i*41,z=-1201+12.86*j;
    if((i===4||i===5)&&j>=2)continue;
    B(x,1.74,z,33.47,3.49,7.92,'#cccac0');
    B(x,3.61,z,34,.26,8.16,j%2?shell:edge);
    B(x,2.17,z+3.99,30,1.44,.18,windows);
    for(let t=0;t<6;t++)B(x-12.5+5*t,1.87,z+4.13,1.17,3.06,.22,shell);
    B(x+15,1.43,z+4.13,1.43,2.84,.22,blue);
    for(let u=-1;u<2;u++)B(x+u*10,4.16,z,2.74,.94,2.28,chrome);
    shade(x,z,43,13,.041,.53);
  }
  for(const x of [-393,284])for(const z of [-1162,-1690]){
    B(x+14,1.36,z,7,2.77,11,shell);B(x+14,2.78,z,7.16,1.64,11.1,windows);
    B(x+14,3.82,z,8.62,.49,12,blue);
    for(const t of [-1,1])for(let j=0;j<7;j++)B(x+t*8,.54,z-12+j*4,1,1.16,3.88,j%2?orange:shell);
  }
  for(let j=0;j<3;j++)for(let i=0;i<53;i++){
    const x=37+i*3.67,z=-1199+j*16.5;
    if(r()<.73)car(x,z,half*(j%2?-1:1));
  }
  // Stacked forms, steel packs and contractor containers west of the footing grid.
  for(let i=0;i<6;i++)for(let j=0;j<16;j++){
    const x=-561+i*22,z=-1497+j*14.9;
    if(i===2&&j>8||r()<.13)continue;
    if(j<7){
      const n=r()>.62?2:1;
      for(let p=0;p<n;p++){
        B(x,1.46+2.92*p,z,12.4,2.9,2.77,[blue,'#a2573b',edge,'#366672'][Math.floor(r()*4)]);
        for(const s of [-1,1])B(x+6.03*s,1.47+2.92*p,z,.22,2.93,2.83,edge);
        B(x,2.95+2.92*p,z,12.39,.12,2.77,chrome);
      }
    }else{
      for(let t=0;t<5;t++)B(x,.83,z-4+t*1.77,17.3,1.68,1.42,i%2?rust:iron);
      for(const s of [-1,1])B(x+4.8*s,.97,z-.4,.44,1.59,8.96,edge);
    }
  }
  for(let i=0;i<5;i++)for(let j=0;j<8;j++){
    const x=324+i*22,z=-1423+j*18;
    if(i%2)for(let t=0;t<5;t++)beam([x-8,1.11,z-5+t*2.32],[x+8,1.11,z-5+t*2.32],1.05,chrome,10);
    else B(x,1.56,z,15.17,3.13,11.44,j%3?cement:edge);
  }
  // Stockpiled earth is instanced from four rough radial sections.
  const piles=[];
  for(let i=0;i<4;i++){
    const shape=new T.CylinderGeometry(.13+r()*.25,1,1,17,5);
    const p=shape.attributes.position;
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
      const m=1+.101*Math.sin(i+14*x+6*z-7*y)+.069*Math.cos(z*16-y*10);
      p.setXYZ(j,x*m,y+.057*Math.sin(13*(x-z)+i),z*m);
    }
    shape.computeVertexNormals();piles.push(shape);
  }
  function pile(x,z,w,d,h){
    k.put(piles[Math.floor(4*r())],x,h*.43,z,w*.5,h,d*.5,['#b08f69','#9b7d5a','#847263','#b08a67'][Math.floor(r()*4)],r()*.36-.18);
    shade(x,z,w*1.42,d*1.43,.04,.48);
  }
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)pile(-579+i*30,-1670+37*j,25+13*r(),32+r()*12,7+r()*11);
  for(let i=0;i<6;i++)pile(383,-1601+24*i,61+17*r(),34+6*r(),10+r()*7);
  for(let j=0;j<3;j++)pile(183,-1648+j*32,57,32,8+r()*4);
  for(const [x,z,a,type,y] of [
    [-459,-1574,.71,0],[-517,-1542,-.92,1],[-490,-1576,1.81,0],[-443,-1553,.34,1],
    [334,-1551,.1,0],[322,-1558,half,1],[341,-1497,-.46,0],[313,-1508,1.28,1],
    [213,-1603,2.66,0],[235,-1595,.2,1],[188,-1414,2.45,0,.15],[204,-1411,.15,1,.15],
    [141,-1340,2.31,0,.15],[167,-1332,1.63,1,.15],[107,-1299,-half,1,.05],
    [-97,-1274,.24,2],[-112,-1282,2.84,2],[-322,-1273,2.64,2],
    [-374,-1482,half,1],[-392,-1472,-half,2],[-429,-1352,half,1],[-197,-1255,.03,1],
    [-42,-1585,3.11,2],[-18,-1585,3.13,2],[281,-1502,half,1],[283,-1484,half,1],
    [-393,-1206,-half,1],[114,-1229,Math.PI,1],[206,-1220,0,2],[339,-1229,Math.PI,1]
  ])machine(x,z,a,type,y);
  for(const [x,z] of [[-59,-1291],[-270,-1293],[-108,-1274],[-183,-1167],[-80,-1587],[175,-1382],[-373,-1321]]){
    for(let i=0;i<3;i++){
      const X=x+3*r(),Z=z+4*r(),Y=x>0?.16:0;
      k.person(X,Y,Z,1,i*2.04);B(X,Y+1.27,Z,.46,.54,.36,i?amber:orange);
      B(X,Y+1.3,Z,.49,.108,.39,shell);k.cyl(X,Y+1.76,Z,.16,.13,shell,9);
    }
  }
  for(const z of [-1551,-1261,-1212])for(const x of [-589,-378,-242,-122,38,201,304,432])towerLights(k,x,z);
  for(const x of [-379,266])for(let i=0;i<3;i++)towerLights(k,x,-1485+i*79);
}
