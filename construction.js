import * as T from 'three';

// The site has its own surveyed grid in metres. Northern edge of the pad is -1100.
// One continuous material keeps truck ruts, aggregate, and grading visible from altitude.
function grade(k,rand){
  const map=k.bitmap(1536,2048,(c,W,H)=>{
    c.scale(W/620,H/920); c.translate(-480,1100);
    c.fillStyle='#be9d77';c.fillRect(480,-1100,620,920);
    const stroke=(points,w,col)=>{
      c.lineCap=c.lineJoin='round';c.beginPath();
      for(const [x,z] of points)c.lineTo(x,z);
      c.strokeStyle=col;c.lineWidth=w;c.stroke();
    };
    for(let i=0;i<1300;i++){
      const x=480+rand()*620,z=-1100+rand()*920;
      const g=c.createRadialGradient(x,z,0,x,z,rand()*60+8);
      g.addColorStop(0,['#ffe0b84c','#503e3664','#887b6962','#ffe6c557'][i%4]);g.addColorStop(1,'#ddc9ae00');
      c.fillStyle=g;c.fillRect(x-70,z-70,140,140);
    }
    for(const [x,z,w,d,col] of [[557,-701,327,410,'#998e80'],[579,-950,360,168,'#938c85'],[950,-938,115,584,'#b3a08a'],[520,-1055,380,73,'#ccb191'],[540,-274,368,59,'#ae9a84'],[510,-685,33,316,'#aba08b']]){
      c.fillStyle=col;c.fillRect(x,z,w,d);
      for(let j=0;j<w*d*.058;j++){
        c.fillStyle=['#ffffff18','#2413040c','#29242213'][j%3];c.fillRect(x+rand()*w,z+rand()*d,rand()*2.2,rand()*11);
      }
    }
    const route=(p,w=13)=>{
      stroke(p,w+5,'#937f6e8f');stroke(p,w,'#d4b895');
      for(let j=0;j<7;j++){
        const a=(rand()-.5)*(w-3),b=(rand()-.5)*(w-3);
        for(const v of [-1,1]) stroke(p.map(([x,z])=>[x+a+v,z+b+v]),rand()*.63+.28,'#66574b3a');
      }
    };
    route([[540,-180],[540,-256],[553,-279],[553,-698],[589,-744],[886,-744],[910,-704],[910,-295],[876,-258],[540,-258]],17);
    route([[890,-181],[890,-251],[920,-299],[1022,-300],[1078,-363],[1078,-966],[1038,-1061],[952,-1078],[568,-1078],[499,-1028],[499,-352],[532,-275],[561,-254]]);
    route([[480,-580],[542,-580],[553,-596]]);
    route([[507,-451],[550,-451]]);
    route([[480,-200],[519,-200],[539,-221]]);
    route([[912,-511],[973,-511],[1078,-550]]);
    route([[912,-692],[945,-644],[1061,-644]]);
    route([[1064,-936],[961,-936],[940,-905],[940,-791],[898,-749],[537,-751],[501,-711]]);
    route([[499,-856],[552,-856],[572,-917],[599,-966],[974,-966],[1068,-1006]]);
    for(let i=0;i<90;i++){
      const x=497+566*rand(),z=-1070+846*rand(),a=rand()*81;
      stroke([[x,z],[x+a,z-22],[x+a+7,z-28]],1.5,'#58473520');
    }
    const im=c.getImageData(0,0,W,H),data=im.data;
    const mask=new Float32Array(512*512);
    for(let j=0;j<mask.length;j++)mask[j]=rand()-.5;
    const n=(x,y)=>mask[((x|0)&511)+(((y|0)&511)*512)];
    function noise(x,y){const a=x%1,b=y%1;
      return (n(x,y)*(1-a)+n(x+1,y)*a)*(1-b)+(n(x,y+1)*(1-a)+n(x+1,y+1)*a)*b}
    for(let i=0;i<W*H;i++){
      const x=i%W,y=(i/W)|0;
      const f=30*(rand()-.5)+noise(x/4,y/5)*17+noise(x/16,y/33)*17+noise(x/124,y/80)*12;
      for(let a=0;a<3;a++)data[i*4+a]+=f;
    }
    c.putImageData(im,0,0);
  });
  const border=[[480,-180],[1043,-180],[1099,-347],[1099,-984],[1052,-1098],[536,-1098],[480,-1038]];
  const shape=new T.Shape(border.map(([x,z])=>new T.Vector2(x,-z)));
  const geo=new T.ShapeGeometry(shape);
  const pos=geo.attributes.position;
  for(let i=0;i<pos.count;i++)geo.attributes.uv.setXY(i,(pos.getX(i)-480)/620,(pos.getY(i)-180)/920);
  geo.rotateX(-Math.PI/2);
  k.put(geo,0,-.022,0,1,1,1,k.mat('#ffffff',{map}));
  // Close the wire fence at the corners, leaving three access gates.
  for(let i=0;i<border.length;i++){
    const [x,z]=border[i],[u,v]=border[(i+1)%border.length],l=Math.hypot(u-x,v-z);
    const s=Math.ceil(l/7);
    for(let j=0;j<s;j++){
      const a=x+(u-x)*j/s,b=z+(v-z)*j/s;
      if(i===0&&(Math.abs(a-538)<10||Math.abs(a-887)<11)||i===6&&[-200,-580].some(t=>Math.abs(b-t)<12))continue;
      k.box(a,1.16,b,.15,2.4,.15,'#596062');
      k.box(a+(u-x)/s/2,1.9,b+(v-z)/s/2,l/s,.18,.12,'#8e9496',-Math.atan2(v-z,u-x));
    }
  }
}

export function crane(k,x,z,h,yaw,range,drop,color='#fcaf21'){
  const {box,beam,glow,cyl,shade}=k;
  const steel='#43484d',cable='#34383c', light=glow('#f6461e','#ff3613');
  const C=Math.cos(yaw),S=Math.sin(yaw);
  const at=(u,v,w=0)=>[x+C*u+S*w,v,z-S*u+C*w];
  const B=(u,v,w,a,b,d,c)=>box(...at(u,v,w),a,b,d,c,yaw);
  const bar=(a,b,r=.135,c=color)=>beam(at(...a),at(...b),r,c,5);
  shade(x,z,17,17,.018,.73);
  box(x,.62,z,9.7,1.4,9.7,'#858481',yaw);
  const w=1.48,m=Math.floor(h/4.5);
  for(const s of [-1,1])for(const t of [-1,1]){
    B(w*s,h/2,w*t,.33,h,.33,color);
    if(t<0)continue;
    for(let i=0;i<m;i++){
      const a=i*h/m,b=(i+1)*h/m,j=i%2?-w:w;
      bar([-j,a,s*w],[j,b,s*w],.128);
      bar([s*w,a,j],[s*w,b,-j],.128);
      if(i%2===0){B(0,b,s*w,3,.18,.2,color);B(s*w,b,0,.2,.18,3,color)}
    }
  }
  B(0,h-4,0,4,.63,4,color);B(0,h-6.7,0,4,.54,4,color);
  cyl(x,h,z,2.45,1.31,steel,12);
  B(0,h+1,0,6,.83,4.8,color);
  B(1.5,h+2.55,2.4,3.8,2.95,1.95,'#f3ede0');
  B(1.95,h+2.79,2.44,3.1,1.93,2.02,'#28414d');
  for(const l of [-1,1]){
    bar([0,h+1,l*w],[0,h+14,0],.25);
    for(const u of [-19,range*.44,range*.86])bar([0,h+14,0],[u,h+2,l*.96],.091,cable);
    B(range/2,h+1.6,l*1.1,range,.32,.31,color);
    B(-10.5,h+1.55,l*1.4,21,.58,.21,color);
  }
  B(0,h+14.28,0,.61,.53,.61,light);
  B(-10.5,h+1.38,0,21,.5,3.1,color);
  B(-9.5,h+2.6,0,7,2.3,2.65,'#d2d3c8');
  for(let i=0;i<6;i++)B(-20+i*1.08,h+1,0,.98,4.8,3.7,'#656a70');
  B(range/2,h+3.62,0,range,.26,.29,color);
  for(let i=0;i<range;i+=4){
    for(const j of [-1,1]){
      bar([i,h+1.6,j*1.1],[i+2,h+3.65,0],.11);
      bar([i+2,h+3.65,0],[i+4,h+1.6,j*1.1],.11);
    }
    B(i,h+1.6,0,.15,.23,2.24,color);
  }
  B(range,h+3.66,0,.6,.51,.51,light);
  const hook=range*.7;
  B(hook,h+1.1,0,3,.71,2.51,steel);
  for(const j of [-1,1])bar([hook+j*.79,h+1,0],[hook+j*.38,drop,0],.061,cable);
  B(hook,drop,0,1.41,1.59,.77,color);
  bar([hook,drop,0],[hook,drop-1.42,0],.13,steel);
  if(drop>59){
    for(const j of [-1,1])bar([hook,drop-1,0],[hook+j*5.8,drop-4.9,0],.05,cable);
    B(hook,drop-5.3,0,15,.84,.86,'#907059');
  }
}

// Active steelwork on the eastern end of the hall. Close the skin only once the roof is installed.
function hall(k,work,closed,rng){
  const {box:B,glow,glass}=k;
  const steel='#626b71',dark='#364452',iron='#8f4431',orange='#f16921',white='#e1e3df';
  const l=glow('#e2e8ec','#ffdfa0');
  const tint=['#ccd1d2','#dde0de','#d4d7d4','#cfd5d6'];
  const roof='#babcb9';
  B(716,.3,-498,313,.72,397,'#978f82');
  B(716,.72,-498,304,.53,388,'#abaeac');
  B(716,23,-550,300,46,280,'#bcc2c3');
  B(658,23,-358,184,46,104,'#cad0ce');
  for(const [X,Z,w,d] of [[716,-550,300,280],[658,-358,184,104]]){
    B(X,46.24,Z,w,.58,d,roof);
    for(let a=4;a<w;a+=7)B(X-w/2+a,46.57,Z,.18,.11,d,'#9b9d9a');
  }
  function facade(batch,x,z,n,a){
    const c=Math.cos(a),s=Math.sin(a);
    const panel=(u,y,v,w,h,d,m)=>batch.box(x+c*u+s*v,y,z-s*u+c*v,w,h,d,m,a);
    for(let i=0;i<n;i++){
      const W=4,base=W*(i+.5);
      panel(base,23.7,.32,W-.055,44.7,.71,tint[i%9===0?0:Math.floor(1+rng()*3)]);
      if(i%6===0)panel(base-1.85,24,.81,.62,46,.57,'#a5aeb1');
    }
    const w=n*4;
    for(const y of [5,10,15,20,25,30,35,40,45])panel(w/2,y,.72,w,.115,.1,'#8f999c');
    panel(w/2,3.3,.74,w,5.2,.22,'#859295');
    panel(w/2,46.6,.04,w,1.65,1.6,white);
    panel(w/2,44.35,.8,w,.58,.23,'#738998');
    for(let j=8;j<w-7;j+=36){
      panel(j,2.53,.92,3.5,4,.28,'#3f505b');
      panel(j,4.87,1.87,5.2,.28,2.75,white);
      panel(j,4.6,2.26,3.8,.14,.53,l);
    }
  }
  facade(k,566,-306,46,0);facade(k,566,-690,96,-Math.PI/2);
  facade(k,866,-410,70,Math.PI/2);facade(k,866,-690,75,Math.PI);
  facade(closed,750,-306,29,0);facade(closed,866,-306,26,Math.PI/2);
  // A glazed operations wing wraps the finished corner.
  B(654,12.25,-291,149,24.5,29,glass);
  for(let i=0;i<=5;i++)B(654,1+i*4.77,-291,150,.7,30,'#d2d5d4');
  for(let i=0;i<=37;i++)B(580+i*4,12.4,-276.2,.28,23.5,.75,'#8f9ea8');
  for(let i=0;i<7;i++){
    const X=591+i*21;
    B(X,25.9,-291,9,2.3,6,'#909b9d');B(X,27.15,-291,9.4,.29,6.3,white);
  }
  for(const x of [582,604,702,726])B(x,12.7,-276.1,3.9,25.1,2.1,white);
  B(650,6.6,-272,42,1.08,11,'#7494a0');
  for(const x of [632,668])B(x,3.04,-268.7,.5,6.11,.5,dark);
  // Service penthouses in various stages of fit-out.
  for(let j=0;j<5;j++){
    const z=-655+j*52;
    const end=j===4?5:7;
    B(579+end*17.4,46.51,z,end*34.8,.2,32,'#959e9f');
    for(let i=0;i<end;i++){
      const x=596+i*34.8;
      if(i>4&&j>=2){
        for(let t=0;t<6;t++)B(x-10+4*t,47.54,z,2.94,1.65,17,t%2?'#b8bbb7':'#d5d3c9');
        continue;
      }
      B(x,49.34,z,32,5.47,23,white);
      B(x,52.13,z,32.6,.54,23.6,'#d3d5d4');
      B(x,49.6,z+11.58,30,3.24,.19,'#58636b');
      for(let t=0;t<5;t++)B(x,48.32+t*.61,z+11.88,30,.19,.52,'#96a3ae');
      for(let t=0;t<4;t++){
        B(x-12+8*t,52.54,z,5.2,.44,8,'#838d93');
        k.cyl(x-12+8*t,52.9,z,2.26,.55,'#465461',12);
      }
      if(j%2===0&&i<4){
        B(x,49,z-16,23,5,6,'#a5afb4');
        for(let t=0;t<3;t++){
          const a=x+7*(t-1);
          k.cyl(a,55,z-16,1.53,7,'#c7c9c4',12,1.19);k.cyl(a,58.56,z-16,1.07,.2,dark,12);
        }
      }
    }
    for(let t=0;t<4;t++)B(579+end*17.4,47.21,z+16+1.73*t,end*34.8,1.02,1.12,t%2?'#899398':'#c3c4c0');
  }
  for(const z of [-371,-332])for(let i=0;i<5;i++){
    const x=593+i*32;
    B(x,46.9,z,29,.68,22,'#a1aaad');B(x,47.84,z,24,1.27,19,'#d7d7ce');
    for(let j=0;j<4;j++)B(x-8+j*5,48.54,z,4.6,.24,16,'#9da5a2');
  }
  // 116 x 104 m section is open, including four accessible decks and the roof trusses.
  const dx=116/8,dz=13;
  for(let i=0;i<=8;i++)for(let j=0;j<=8;j++){
    const x=750+dx*i,z=-410+dz*j;
    B(x,23.9,z,1.04,46.1,1.05,steel);
    B(x,2,z,1.51,2,1.53,'#959491');
    if(i===8||j===8)B(x,24,z,.54,44.4,1.34,'#c8d0d0');
  }
  B(752,22,-358,3.7,43,103,'#737d80');B(807,22,-409,116,43,2,'#616970');
  for(let f=1;f<=4;f++){
    const y=f*11.35;
    for(let i=0;i<=8;i++){
      const x=750+dx*i,z=-410+dz*i;
      B(x,y,-358,.68,1.45,104.7,steel);
      B(808,y,z,116.8,1.53,.65,f===4?iron:steel);
      if(i<8){
        if(i%3===0){
          k.beam([x,y-10.74,-305.95],[x+dx,y-.57,-305.95],.27,iron,5);
          k.beam([866,y-10.74,z],[866,y-.57,z+dz],.27,iron,5);
        }
        for(let j=1;j<=3;j++)B(x+dx*j/4,y+.2,-358,.27,.87,104,f===4?iron:steel);
      }
    }
    if(f<4){
      B(808,y+.76,-358,116,.35,104,'#9a9b97');
      for(const t of [0,1]){
        work.box(808,y+1.12+t*.9,-305.6,116,.25,.23,orange);
        work.box(866.4,y+1.12+t*.9,-358,.23,.25,104,orange);
      }
      for(let j=0;j<23;j++){
        work.box(750+j*5.25,y+1.55,-305.54,.1,1.04,.1,orange);
        work.box(866.4,y+1.55,-410+j*4.71,.1,1.04,.1,orange);
      }
      for(let j=0;j<11;j++){
        const x=761+rng()*97,z=-399+rng()*84;
        B(x,y+2,z,5,2.32,2.7,j%4?'#a9967f':'#e07036');
        B(x,y+9.65,z,8,.19,.28,l);
      }
    }
  }
  B(773,46.27,-358,46,.62,104,'#a5a7a3');
  B(831,46.27,-391,70,.62,38,'#a7acaa');
  closed.box(831,46.27,-339,70,.62,66,'#b6beba');
  for(let i=0;i<4;i++)closed.box(816+i*11,48,-350,9,3.14,25,'#d6dbd6');
  // Cladding fixed at the lower levels, two floors still behind temporary orange mesh.
  for(let i=0;i<9;i++){
    work.box(752+i*4,12.13,-304.98,3.91,22.69,.67,white);
    work.box(866.96,6.12,-408+i*4,.67,10.38,3.9,'#bbc7c9');
  }
  for(let j=0;j<2;j++){
    const edge=j?858:837;
    work.box(edge,17,-303.15,3.15,34,2.43,'#d05726');
    for(let f=0;f<11;f++)work.box(edge,1.8+3*f,-301.8,2.57,2.64,.18,'#65382d');
    work.box(edge,11.8+j*10,-300.22,5.48,3.1,2.9,'#e16922');
  }
}

export function makeConstruction(k){
  let seed=2178;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const {box:B,cyl,beam,shade,glow,person,spill}=k;
  const white='#e1e2db',steel='#505962',ink='#292e31',rubber='#302e2c',window='#293e49',gold='#ec961b',orange='#e86d24';
  const bulb=glow('#fcf2d6','#fff4ba'), amber=glow('#fc9d22','#ff840d');
  grade(k,rand);
  const work=k.branch(),closed=k.branch();
  hall(k,work,closed,rand);
  crane(work,886,-342,86,2.77,84,66);
  crane(work,777,-290,75,1.27,76,51,'#ef791e');
  crane(work,886,-598,93,3.55,92,72);
  crane(work,549,-485,82,-.68,76,59);
  crane(k,818,-769,72,1.16,80,48,'#ec8023');
  crane(k,647,-943,66,-.32,68,35);
  // North utility gallery: precast decks, incomplete steel bays and service recesses.
  B(757,.13,-864,333,.47,144,'#939493');
  for(let i=0;i<3;i++){
    const x=653+101*i;
    B(x,8.35,-867,95,16.3,124,'#a9aca7');
    B(x,16.57,-867,95.7,.45,125,'#848989');
    for(let j=0;j<=9;j++){
      B(x-45+10*j,22.3,-867,.64,.76,121,steel);
      for(const s of [-1,1]){
        B(x-45+10*j,13.2,-867+s*60,.8,26.4,.8,'#babbb4');
        B(x-45+10*j,9,-867+s*62.2,3.9,11,.77,steel);
      }
    }
    for(let j=0;j<7;j++){
      B(x,26.6,-927+j*20,91,.58,.77,steel);
      for(let u=0;u<4;u++)B(x-45+30*u,21.5,-927+j*20,.76,10,.71,steel);
      if(j===6)break;
      for(let u=0;u<3;u++){
        const X=x-30+30*u,Z=-917+j*20;
        if(i===2&&j>=2){
          B(X,17.4,Z,22,1.22,5,'#c7c2b8');
          for(let s=-1;s<2;s++)B(X+s*9,26.51,Z,.35,.47,20,steel);
        }else{
          B(X,27,Z,29.9,.61,19.82,white);
          B(X,28.21,Z,19,2.1,14,'#a8b1b2');
          for(const s of [-1,1]){
            cyl(X+s*4.8,29.7,Z,4.2,1.6,'#d7d8d0',14);
            cyl(X+s*4.8,30.55,Z,3.62,.24,'#465156',14);
            cyl(X+s*4.8,30.85,Z,.72,.44,'#bcc2be',10);
          }
        }
      }
    }
  }
  for(const x of [683,847]){
    for(let j=0;j<4;j++)B(x+2.7*j,10.48,-746,1.27,1.29,114,j%2?'#e7e4dc':'#8c979b');
    for(let j=0;j<7;j++){
      B(x+4,9.3,-700-j*16,13,.82,1,steel);
      for(const s of [-2,10])B(x+s,4.66,-700-j*16,.77,9.3,.77,steel);
    }
  }
  // Aggregate piles built from deformed rings with shared materials.
  function heap(x,z,w,d,h,colour){
    const geo=new T.CylinderGeometry(.13+rand()*.28,1,1,17,5);
    const p=geo.attributes.position;
    for(let i=0;i<p.count;i++){
      const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i), f=1+.1*Math.sin(X*21+Z*14+Y*4)+.065*Math.cos(12*Z+Y*11);
      p.setXYZ(i,X*f,Y+Math.sin((X+Z)*14)*.047,Z*f);
    }
    geo.computeVertexNormals();k.put(geo,x,h*.43,z,w*.5,h,d*.5,colour,(rand()-.5)*.24);
    shade(x,z,1.42*w,1.43*d,.006,.56);
  }
  for(let j=0;j<8;j++){
    if(j!==4)heap(571+56*j,-1024+15*rand(),31+rand()*29,36+rand()*23,5+rand()*12,['#997558','#a88866','#928378','#75685b'][j%4]);
    if(j<5)heap(524,-941+43*j,21+rand()*11,27+rand()*17,5+rand()*6,'#ad8b6a');
  }
  for(let j=0;j<6;j++)heap(1004,-608+j*14,42+rand()*31,21+rand()*13,5+rand()*6,j%3===0?'#8a7966':'#b09172');
  for(let j=0;j<4;j++)heap(993,-233-j*12,56,23,5+rand()*4,j%2?'#8b8177':'#aa8160');
  // Excavators face +x. Hydraulics are attached to the same chassis as the cab.
  function machine(x,z,a,digger=true){
    const c=Math.cos(a),s=Math.sin(a);
    const p=(u,v,w)=>[x+c*u+s*w,v,z-s*u+c*w];
    const b=(u,v,w,l,h,d,m)=>B(...p(u,v,w),l,h,d,m,a);
    const r=(u,v,d,m)=>beam(p(...u),p(...v),d,m,8);
    shade(x,z,12,7,.011,.64,a);
    if(digger){
      for(const v of [-1.4,1.4]){
        b(0,.71,v,5.83,1.27,1,rubber);
        for(let i=-2;i<=2;i++)r([i,.65,v-.55],[i,.65,v+.55],.45,steel);
      }
      b(-.76,1.99,0,5.45,1.33,3.62,gold);b(-2.87,2.8,0,1.3,.61,3.63,gold);
      b(.47,3.42,1.04,2.04,2.12,1.4,window);b(.48,4.56,1.03,2.27,.23,1.56,gold);
      r([.63,2.16,-.38],[3.17,6.52,-.38],.55,gold);
      r([3.17,6.52,-.38],[6.68,7.77,-.38],.47,gold);
      r([6.7,7.91,-.38],[8.65,1.42,-.38],.41,gold);
      r([1.98,2.13,.14],[4.12,6.53,.14],.17,'#ced4d9');
      r([3.77,7.12,-.36],[7.12,8.03,-.36],.17,steel);
      r([6.99,7.87,-.37],[9.33,2.13,-.37],.15,steel);
      b(8.44,1.1,-.38,1.51,1.88,2.39,'#755842');b(7.5,.18,-.38,2,.29,2.4,'#755842');
    }else{
      b(0,1.43,0,9.6,.79,3.11,ink);b(3.2,2.61,0,3.32,1.97,3.34,gold);
      b(3.2,3.92,0,2.9,1.13,3.27,window);b(3.15,4.57,0,3.36,.21,3.53,gold);
      b(-1.85,2.25,0,6.85,.64,3.81,gold);
      for(const v of [-1.81,1.81]){
        b(-1.85,3.13,v,6.78,1.93,.2,gold);
        for(let j=0;j<6;j++)b(-4.81+j*1.16,3.23,v*1.06,.16,1.91,.1,'#c07727');
      }
      b(-1.86,3,0,6.34,1.13,3.48,'#786450');
      for(const v of [-4.18,-2.09,3.51]){
        r([v,1,-1.92],[v,1,1.92],1,rubber);
        r([v,1,-1.96],[v,1,1.96],.52,'#828489');
      }
    }
  }
  for(const [x,z,a] of [[955,-558,-.32],[955,-225,-.52],[785,-994,1.1],[539,-827,1.33],[919,-430,2.6],[1050,-572,3.4],[802,-273,2.17],[941,-733,.2]]){
    machine(x,z,a);machine(x+5,z+13,a+.4,false);
  }
  for(let i=0;i<8;i++)machine(938+rand()*7,-367-i*16,1.57,false);
  // Portable buildings, stacked shipping containers, rebar, crated plant and pipe storage.
  for(let j=0;j<5;j++)for(let i=0;i<6;i++){
    if(j===0&&i===5||j===3&&i===2||j===2&&i===2)continue;
    const x=592+42*i,z=-193-j*11;
    B(x,1.8,z,33,3.61,6.83,'#d6d3ca');B(x,3.75,z,33.59,.31,7.52,j%3?white:'#c5c6bf');
    B(x,2,z+3.45,30,1.43,.17,rand()>.45?window:glow(window,'#e5af67'));
    for(let n=0;n<3;n++)B(x-12+10*n,4.35,z,2.3,.94,2.41,'#8c9295');
    for(let u=-14;u<=14;u+=4)B(x+u,1.79,z+3.55,1.48,3.3,.21,white);
    B(x+7,1.62,z+3.6,1.55,3.22,.21,'#406278');
    shade(x,z,49,12,.028,.45);
  }
  for(let j=0;j<6;j++)for(let i=0;i<8;i++){
    const x=962+14.2*j,z=-903+7*i;
    for(let y=0;y<1+(rand()>.53);y++){
      const Y=1.48+y*2.9;
      B(x,Y,z,12.25,2.9,2.65,['#895445','#c4c6bf','#337b90','#994331','#335478'][Math.floor(rand()*5)]);
      B(x,Y+1.47,z,12.3,.11,2.71,'#a99d8d');
      for(const s of [-1,1])B(x+s*5.96,Y,z,.18,2.94,2.79,steel);
    }
  }
  for(let j=0;j<6;j++)for(let i=0;i<8;i++){
    const x=967+j*16.5,z=-817+20*i;
    if(j%2){
      for(let s=0;s<6;s++)B(x-4+s*1.53,1.1,z,1.33,2.2,14,s%2?'#985239':'#737878');
    }else{
      for(let s=0;s<4;s++)beam([x-3+s*2.1,1,z-8],[x-3+s*2.1,1,z+8],.96,'#89979a',10);
    }
    shade(x,z,18,24,.007,.5);
  }
  for(let i=0;i<7;i++)for(let j=0;j<6;j++){
    const x=958+i*14,z=-472+j*20;
    B(x,2,z,12,4,16,'#a6a8a2'); B(x,4.25,z,12.2,.52,16.2,'#d2d3cb');
    for(const s of [-1,1])B(x+s*4,2.2,z,1,4.76,16.4,'#818688');
  }
  for(let i=0;i<13;i++)for(let j=0;j<4;j++){
    const x=746+i*9,z=-281+j*6.66;
    if(i>=5&&i<=8||i<5&&j===3||rand()<.085)continue;
    const h=.63+Math.floor(rand()*5)*.3;
    work.box(x,h/2,z,7.42,h,4.18,i%5===0?'#b46139':'#b3b0a7');
    for(const s of [-1,1])work.box(x+2.35*s,h/2,z,.135,h+.08,4.24,steel);
    for(let n=1;n<h/.31;n++)work.box(x,.31*n,z,7.51,.045,4.22,'#605e58');
    work.shade(x,z,11,7,.009,.52);
  }
  for(let i=0;i<19;i++)for(let j=0;j<5;j++){
    const x=518+j*2.81,z=-673+i*15.3;
    if(z>-605&&z<-555||z>-468&&z<-431)continue;
    B(x,1,z,2.55,2,12.58,j%2?'#b1ac9c':'#949992');
  }
  for(const x of [540,890]){
    B(x-12,2,-187,8,4,7,white);B(x-12,2.69,-187,8.2,1.88,7.22,window);B(x-12,4.31,-187,9.2,.78,8.2,'#505962');
    for(const s of [-1,1])for(let i=0;i<7;i++){
      const X=x+8*s,Z=-182-4*i;B(X,.52,Z,.75,1.04,3.91,i%2?white:orange);
    }
    for(let j=0;j<6;j++)k.car(x+13+3.5*j,-196,1.57);
  }
  for(const [x,z] of [[833,-292],[869,-243],[738,-286],[882,-723],[533,-218],[1004,-346],[585,-274]]){
    for(let j=0;j<4;j++){
      const X=x+rand()*4,Z=z+rand()*4;
      person(X,.02,Z,.99,j);
      B(X,1.29,Z,.47,.49,.33,j%2?'#f0ad0a':orange);B(X,1.26,Z,.48,.076,.35,white);
      cyl(X,1.78,Z,.16,.13,gold,9);
    }
  }
  for(const x of [508,896,1061])for(let j=0;j<9;j++){
    const z=-332-j*79;
    cyl(x,9,z,.19,18,steel,6);B(x,18,z,3.3,1.65,.43,steel);B(x,18,z+.28,3.06,1.46,.21,bulb);
    B(x,19,z,.25,.27,.25,amber);
    spill(x,.085,z+6,53,62);
  }
  for(const [x,z] of [[570,-227],[721,-247],[897,-248],[915,-283],[756,-274],[908,-702],[732,-746],[953,-695],[953,-936],[561,-942],[1008,-961]]){
    cyl(x,7,z,.14,14,steel,7);B(x,14,z,3.4,1.12,.4,bulb);
    spill(x,.08,z+5,43,47);
  }
  closed.group.visible=false;
  return complete=>{work.group.visible=!complete;closed.group.visible=complete};
}

