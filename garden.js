import * as T from 'three';

// Metric site plan. The four buildings and tramway reserve their own footprints.
// All path and street textures are world-locked, including at the junctions.
function surfaces(k) {
  let n=73491;
  const rand=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
  const texture=k.bitmap(1024,1024,(c,w,h)=>{
    const im=c.createImageData(w,h);
    for(let i=0;i<im.data.length;i+=4) {
      im.data[i]=rand()*255;im.data[i+1]=rand()*255;
      im.data[i+2]=rand()*255;im.data[i+3]=255;
    }
    c.putImageData(im,0,0);
  });
  texture.colorSpace=T.NoColorSpace;
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.anisotropy=4;
  function make(color,type) {
    const m=new T.MeshStandardMaterial({color,roughness:.92});
    m.onBeforeCompile=shader=>{
      shader.uniforms.finishGrain={value:texture};
      shader.uniforms.finishType={value:type};
      shader.vertexShader='varying vec2 vFinish;\n'+shader.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        vec4 worldXZ = vec4(transformed,1.);
        #ifdef USE_INSTANCING
          worldXZ=instanceMatrix*worldXZ;
        #endif
        vFinish = (modelMatrix*worldXZ).xz;
      `);
      shader.fragmentShader='varying vec2 vFinish;uniform float finishType;uniform sampler2D finishGrain;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 p=vFinish;
        float smallNoise=texture2D(finishGrain,p*.033).r-.5;
        float midNoise=texture2D(finishGrain,p*.0015).g-.5;
        float broadNoise=texture2D(finishGrain,p*.00020).b-.5;
        float texel=1.+smallNoise*.26+midNoise*.065+broadNoise*.064;
        if(finishType<.5) {
          float stripe = .5+.5*cos(.94*(p.x+.12*p.y));
          texel += .215*midNoise + .26*broadNoise + .084*(stripe-.5);
          diffuseColor.rgb += vec3(.022, .007, .002)*broadNoise;
        } else if(finishType>1.5) {
          vec2 uv=p/vec2(1.48,.74);
          vec2 fw=max(fwidth(uv),vec2(.0001));
          vec2 q=abs(fract(uv+.5)-.5);
          vec2 seams=(1.-smoothstep(vec2(.003),fw+.004,q))*min(vec2(1.),.018/fw);
          texel -= max(seams.x,seams.y)*.45;
        }else{
          float aggregate=texture2D(finishGrain,p*.00014).r;
          texel *= 1.-.065*smoothstep(.57,.71,aggregate)-.10*smoothstep(.85,.89,aggregate);
        }
        diffuseColor.rgb *= texel;
      `).replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        roughnessFactor=clamp(roughnessFactor-.14+.24*midNoise,.34,1.);
        normal=normalize(normal+vec3(smallNoise,midNoise*.6,0.)*.078);
      `);
    };
    return m;
  }
  return {grass:make('#819754',0), asphalt:make('#515760',1), walkway:make('#cccac3',2), paving:make('#dedbd1',2)};
}

// A common triangulated shell keeps a packed car park inexpensive.
// Wheel hubs, windscreens, sills, headlamps and window pillars share a trim mesh.
export function vehicleType(suv) {
  const pos=[], trim=[], colours=[];
  function tri(a,b,c,finish) {
    if(!finish) { pos.push(...a,...b,...c);return }
    const rgb=new T.Color(finish);
    trim.push(...a,...b,...c);
    for(let i=0;i<3;i++)colours.push(rgb.r,rgb.g,rgb.b);
  }
  function quad(a,b,c,d,finish){tri(a,b,c,finish);tri(a,c,d,finish)}
  function ring(y,front,rear,w,corner) {
    return [[front,y,w-corner],[front-corner,y,w],[rear+corner,y,w],[rear,y,w-corner],
      [rear,y,-w+corner],[rear+corner,y,-w],[front-corner,y,-w],[front,y,-w+corner]];
  }
  function sides(a,b,c) {for(let j=0;j<a.length;j++){let i=(j+1)%a.length;quad(a[j],b[j],b[i],a[i],c)}}
  const h=suv?1.69:1.43;
  const a=ring(.24,2.14,-2.14,.90,.20), b=ring(.48,2.24,-2.24,.94,.18);
  const c=ring(.84,2.17,-2.19,.96,.20), d=ring(.94,1.33,suv?-2.02:-1.74,.88,.14);
  const e=ring(h-.07,.60,suv?-1.77:-1.25,.78,.19),f=ring(h,.47,suv?-1.66:-1.11,.71,.18);
  sides(a,b,'#30343a');sides(b,c);sides(c,d);sides(d,e,'#21374b');sides(e,f);
  for(let i=0;i<f.length;i++)tri(f[i],[-.44,h+.045,0],f[(i+1)%f.length]);
  for (const s of [-1,1]) {
    const z=(v)=>s*v;
    function panel(a,b,c,d,finish) {
      if(s>0)quad(a,b,c,d,finish);else quad(a,d,c,b,finish);
    }
    panel([-.46,.94,z(.9)],[-.46,h-.058,z(.79)],[-.57,h-.058,z(.79)],[-.57,.94,z(.90)],'#171c22');
    for(const j of [-1,1]){
      const head=j>0;
      const X=head?2.23:-2.24;
      const A=[X,.6,z(.35)],B=[X,.6,z(.79)],C=[X,.784,z(.79)],D=[X,.784,z(.35)];
      if(head) panel(A,D,C,B,'#eff8ff');
      else panel(A,B,C,D,'#b52f22');
    }
    for(const x of [-1.385,1.385]) for(let i=0;i<8;i++){
      const pt=(a,r,t)=>[x+r*Math.cos(a),.365+r*Math.sin(a),z(t)];
      const l=i*Math.PI/4,m=(i+1)*Math.PI/4;
      panel(pt(l,.362,.973),pt(m,.362,.973),pt(m,.195,.975),pt(l,.195,.975),'#222428');
      panel(pt(l,.366,.93),pt(l,.344,.785),pt(m,.344,.785),pt(m,.366,.93),'#232830');
      if(s>0)tri(pt(l,.195,.976),pt(m,.195,.976),[x,.365,.981],'#acb8bb');
      else tri(pt(m,.195,.976),pt(l,.195,.976),[x,.365,-.981],'#acb8bb');
    }
  }
  function create(values,colour){
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(values,3));
    if(colour)geom.setAttribute('color',new T.Float32BufferAttribute(colour,3));
    geom.computeVertexNormals();
    return geom;
  }
  return [create(pos),create(trim,colours)];
}

export function makeGround(k) {
  const {box,put,slab,cyl,shade,person,logo,glow,mat,bitmap,tree,bush}=k;
  const {grass,asphalt,walkway,paving}=surfaces(k);
  const curb='#b5bdbe', line='#e3e3da', chalk='#f4f3ef', iron='#434f55', wood='#9e6d44', blue='#1052a5', yellow='#e5b54d';
  const bulb=glow('#f7fcff','#fff3bf');
  let seed=50125;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const pick=a=>a[Math.floor(rnd()*a.length)];
  const range=(a,b)=>a+rnd()*(b-a);
  const drawGround=(x,z,w,d,y,m,r=0)=>{
    if(r>0)slab(x,y-.13,z,w,.26,d,r,m);
    else box(x,y-.13,z,w,.26,d,m);
  };
  const rect=(x1,z1,x2,z2,y,m,r=0)=>drawGround((x1+x2)/2,(z1+z2)/2,x2-x1,z2-z1,y,m,r);
  const road=(x1,z1,x2,z2)=>rect(x1,z1,x2,z2,.03,asphalt);
  const path=(x1,z1,x2,z2)=>rect(x1,z1,x2,z2,.11,walkway);
  const mark=(x,z,w,d,c=line,y=.055,a=0)=>box(x,y-.01,z,w,.02,d,c,a);
  const bed=(x,z,w,d,h=.25,r=.9)=>{
    if(w<d){bedShape(x,z,d,w,h,r,Math.PI/2)}else bedShape(x,z,w,d,h,r,0);
  };
  function bedShape(x,z,w,d,h,r,a){
    // Repeated narrow beds use a common pair of geometry buffers.
    slab(x,h/2,z,w,h,d,r,curb,a);
    slab(x,h-.04,z,w-.46,.12,d-.46,Math.max(.15,r-.23),grass,a);
  }
  const lampPlane=new T.PlaneGeometry();
  const lit=new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,map:bitmap(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,63);
    g.addColorStop(0,'#ffdea7');g.addColorStop(.42,'#ffb75880');g.addColorStop(1,'#ffac4900');c.fillStyle=g;c.fillRect(0,0,128,128);
  })});
  const spill=(x,y,z,w,d,a=0)=>put(lampPlane,x,y,z,w,d,1,lit,a,-Math.PI/2);
  function lamp(x,z,a=0,h=7){
    const sx=Math.sin(a),sz=Math.cos(a),u=h*.14;
    cyl(x,.4,z,.15,.8,iron,8);
    cyl(x,h/2,z,.108,h,iron,8,.068);
    box(x+sx*u*.5,h,z+sz*u*.5,.13,.16,u+.2,iron,a);
    box(x+sx*u,h,z+sz*u,.38,.175,.84,iron,a);
    box(x+sx*u,h-.105,z+sz*u,.31,.05,.79,bulb,a);
    spill(x+sx*u*2.35,.17,z+sz*u*2.35,h*2.54,h*2.24,a);
  }
  function bench(x,z,a=0){
    for(let i=-1;i<=1;i++){
      const off=i*.21;
      box(x+off*Math.sin(a),.58,z+off*Math.cos(a),2.75,.11,.185,wood,a);
    }
    for(const i of [-1,1])box(x+i*.9*Math.cos(a),.32,z-i*.9*Math.sin(a),.135,.49,.59,iron,a);
    shade(x,z,4.52,1.74,.16,.4,a);
  }

  const carTypes=[vehicleType(false),vehicleType(true)];
  const trimMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.085});
  const carColors=['#fcfcf7','#e1e4e6','#9aa3ae','#545f67','#2a3339','#1a2636','#f6f7fb','#b5bbbf','#68717c','#363f47','#1b3655','#356189','#af4134','#fbfaf8'];
  function car(x,z,a,detail=false,color=pick(carColors)){
    const [paint,trim]=carTypes[rnd()<.42?1:0];
    const s=range(.94,1.048);
    put(paint,x,.03,z,s,s,s,color,a);
    put(trim,x,.03,z,s,s,s,trimMat,a);
    shade(x,z,6.99,3.8,.069,.72,a);
    if(detail){
      const U=Math.cos(a),V=Math.sin(a);
      for(const side of [-.54,.54]){
        box(x+2.227*s*U+side*V,.73*s,z-2.227*s*V+side*U,.072,.126,.42,bulb,a);
        box(x-2.228*s*U+side*V,.72*s,z+2.228*s*V+side*U,.072,.136,.42,glow('#b93a27','#ff5123'),a);
      }
      spill(x+4*U,.063,z-4*V,7.36,3.7,a);
    }
  }

  // Street network. A two-lane loop carries service traffic. Four lanes on
  // the boulevard are split by a planted median with breaks for crossings.
  drawGround(0,-30,480,260,0,grass);
  road(-240,65,240,83);
  road(-235,-154.6,235,-145.4);
  for(const x of [-230,-22,230])road(x-4.6,x===-22?-160:-151,x+4.6,65);
  road(161.5,37,172.5,65);
  road(161.5,-146,172.5,-141);
  road(222,-87,231,-77);
  road(-230,-52,-22,-43);
  road(-199,-44,-189,-33);
  path(-240,83.5,240,87.6);
  path(-240,96.7,240,100);
  const links=[-230,-22,167,230];
  const crosses=[[-176,6],[-77,6.8],[-46,7.6],[27,6],[154,4]];
  const clear=(x,margin=0)=>!links.some(t=>Math.abs(x-t)<9+margin)&&!crosses.some(([t,w])=>Math.abs(x-t)<w/2+1.62+margin);
  // Narrow continuous curb at the back edge of the cycle promenade.
  mark(0,83.28,480,.46,curb,.151);
  for(const [a,b] of [[-221,-30],[-14,158],[176,221]]){
    path(a,60.9,b,64.63);
    mark((a+b)*.5,64.8,b-a,.4,curb,.156);
  }
  const triangle=new T.BufferGeometry();
  triangle.setAttribute('position',new T.Float32BufferAttribute([-.336,-.276,0,.336,-.276,0,0,.306,0],3));
  for(const [x,w] of crosses){
    for(let i=0;i<17;i++){
      const dz=(i-8)*.958;
      mark(x,74+dz,w,.49);
    }
    for(const dir of [-1,1]){
      const z=dir>0?83.83:64.17;
      mark(x,z,w,.73,yellow,.136);
      mark(x+dir*(w/2+1.58),74-dir*4.99,.53,6.69);
      const px=x+dir*(w/2+1.17);
      cyl(px,1.81,z,.07,3.55,iron,8);
      box(px,3.04,z,.77,.82,.12,blue);
      put(triangle,px,3.04,z+.071,1,1,1,chalk);
      box(px,3.036,z+.086,.065,.201,.026,iron,0,0,.152);
      cyl(px,3.184,z+.083,.048,.077,iron,6);
      for(const q of [-1,1])box(px+q*.051,2.88,z+.087,.037,.164,.024,iron,0,0,q*.61);
      box(px,2.1,z,.23,.55,.18,iron);
      cyl(px,3.65,z,.1,.08,bulb,8);
    }
    path(x-w/2,87.55,x+w/2,96.95);
  }
  // The crossing aligns with a flared, 12-metre entrance to the main platform.
  path(-52,92,-40,100);
  for(const [a,b] of [[-222,-181],[-171,-83],[-71,-52],[-40,-30],[-14,21],[33,150],[175,222]]){
    const x=(a+b)*.5;
    bed(x,74,b-a,2.4,.198,1.1);
    for(let i=a+4;i<b-2;i+=5.84)bush(i,74,.68+rnd()*.41,.205);
    for(const i of [a+.8,b-.8])cyl(i,.48,74,.071,.75,iron,6);
  }
  // White lane separators and perceptible tyre channels.
  for(const z of [68.88,79.12]){
    for(let x=-236;x<240;x+=7)if(clear(x,1.7))mark(x,z,3.23,.145);
  }
  for(const z of [65.52,72.32,75.68,82.48]){
    for(let x=-237;x<238;x+=6)if(clear(x,1.5))mark(x,z,6,.098,(z>70&&z<78)?yellow:line);
  }
  for(const x of [-230,-22,230]){
    for(let z=-143;z<60;z+=6){
      if(z>-55&&z<-40)continue;
      if(x===230&&Math.abs(z+82)<7)continue;
      if(z<-52&&x<0&&[-80,-101,-122].some(v=>Math.abs(z-v)<6))continue;
      mark(x,z,.127,2.62);
    }
    for(let s of [-1,1]) {
      const px=x+s*4.2;
      if(x!==230||s===1)mark(px,-98,.108,90);
      else {
        mark(px,-116.7,.108,57.4);
        mark(px,-64,.108,24);
      }
      mark(px,8,.108,101);
    }
    mark(x-2.37,63.89,4.14,.42);
  }
  for(let x=-221;x<224;x+=6) {
    if(Math.abs(x+22)>6&&Math.abs(x-167)>7)mark(x,-150,2.51,.123);
    if(x<-30&&Math.abs(x+194)>6)mark(x,-47.5,2.68,.125);
  }
  for(const x of [-230,-22,167,230]) for(const dir of [-1,1]){
    const px=x+dir*(x===167?5.5:4.6);
    // Flared kerb returns for larger vehicles.
    for(let j=0;j<8;j++){
      const width=3.88-Math.sqrt(3.88**2-((j+.5)*.484)**2);
      drawGround(px+dir*width/2,61.35+j*.484,width+.02,.49,.032,asphalt);
    }
    box(x+dir*5.96,.28,60.6,.16,.51,.16,iron);
  }
  for(const z of [39.6,44.4,49.2,54,58.8])mark(167,z,.145,2.42);
  for(const x of [161.94,172.06])mark(x,49.06,.146,24);
  mark(164.19,63.86,5.08,.46);
  for(const z of [84.19,64.1])for(let x=-216;x<225;x+=26.5) {
    if(!clear(x))continue;
    lamp(x,z,z>74?Math.PI:0,8.35);
  }
  for(const x of [-235.4,-16.24,235.4])for(let z=-137;z<53;z+=32)lamp(x,z,x===-235.4?Math.PI/2:-Math.PI/2,7.85);
  for(const x of [-216,-190,-126,-101,-66,-41,-6,57,79,148,185,213]){
    const z=pick([66.98,70.78,77.24,81.0]);
    car(x,z,z<74?Math.PI:0,true);
  }
  for(const x of [-229,-21,231]){
    for(const z of [-115.3,-60.4,17.1,50.4])car(x+(z>10?.89:-2.76),z,z>10?Math.PI/2:-Math.PI/2,true);
  }
  for(const x of [-212,-162,-79,44,55,127,204])car(x,-152.05,Math.PI);
  for(const x of [-203,-142,-70])car(x,-45.42,0);

  // The northern employee lots are linked to three shared aisles.
  // Planted end caps, two pedestrian spines and a canopy break up the paving.
  const lots=[[-214,-142],[-111,-39]];
  for(const z of [-80,-101,-122]){
    road(-230,z-3.77,-22,z+3.77);
    for(const x of [-223,-29]){
      mark(x,z,.188,6.87);
    }
    for(let i=0;i<8;i++)mark(-126.5,z-3.17+i*.907,4.31,.45);
  }
  for(const [a,b] of lots){
    road(a-3.2,-136,b+3.2,-68);
    road(a+1.93,-69,a+9.87,-50);
    road(b-9.87,-69,b-1.93,-50);
    for(const side of [a+5.9,b-5.9]){
      mark(side,-59.86,.13,13.93);
      mark(side,-53.09,6.59,.37);
    }
    for(const z of [-80,-101,-122]) {
      for(const s of [-1,1]){
        const midZ=z+s*6.41;
        for(let i=0;i<=26;i++)mark(a+i*2.761,midZ,.099,5.186);
        for(let i=0;i<26;i++){
          const x=a+(i+.5)*2.761;
          const ev=(z===-80&&s===1&&i>=10&&i<14);
          if(ev) {
            mark(x,midZ,2.593,5.03,'#3f8683',.047);
            box(x,1.26,midZ+2.99,.55,2.39,.38,iron);
            box(x,1.26,midZ+2.775,.46,2.31,.1,chalk);
            box(x,1.89,midZ+2.65,.24,.31,.06,blue);
            box(x,2.47,midZ+2.84,.49,.072,.44,glow('#66a978','#4bffb4'));
          }
          if(rnd()>(z===-122?.58:.27))car(x+range(-.148,.148),midZ+range(-.127,.127),pick([-Math.PI/2,Math.PI/2]));
        }
      }
    }
    for(const z of [-90.5,-111.5,-133.19]){
      bed((a+b)*.5,z,70.3,2.46,.216,1.14);
      for(let x=a+4;x<b;x+=8.18) {
        tree(x,z,range(5.3,8.65),0,.237);
      }
    }
    for(const z of [-96.3,-116.7]){
      for(const x of [a-1.71,b+1.71]) lamp(x,z,0,8.54);
    }
    // Shaded waiting zone at the EV block.
    for(const x of [a+28.6,a+35.5]) {
      box(x,1.57,-69.84,.26,3.04,.26,iron);
      box(x,2.99,-70.93,.19,.28,4.32,iron);
    }
    box(a+33.15,3.21,-71,12,.147,4.76,'#263f54',0,.1);
    for(let j=0;j<9;j++)box(a+27.25+j*1.467,3.3,-71,.055,.037,4.74,curb,0,.1);
  }
  for(const [z1,z2] of [[-143,-125.77],[-118.23,-104.77],[-97.23,-83.77],[-76.23,-52]]){
    path(-128.8,z1,-124.19,z2);
    for(const x of [-137,-116])for(let z=z1+3;z<z2-1;z+=6.2) {
      tree(x,z,range(6.6,10.44),1);
      bush(x+(x<-125?2:-2),z,1.1);
    }
  }
  for(const a of [-176,-77,-126.5]){
    for(let i=0;i<9;i++)mark(a,-51.41+i*.94,4.24,.47);
    path(a-2.54,-64,a+2.54,-52);
    if(a!==-77) path(a-2.54,-43,a+2.54,-33);
  }
  for(const [a,b] of [[-213,-199],[-188,-180],[-170,-133]])path(a,-41.24,b,-38.57);
  for(const x of [-211,-202,-187,-168,-158,-146,-137])tree(x,-36,range(6,9),1);
  for(let x=-219;x<-34;x+=9.1)tree(x,-140.45+range(-1.72,1.72),range(8.7,11.8),pick([0,2]));
  for(let x=-206;x<-40;x+=10.56){
    if([-208,-176,-147,-126,-105,-77,-45].some(c=>Math.abs(x-c)<5.3))continue;
    tree(x,-61,range(5.7,8.4),0);
    bush(x,-62.41,1.18);
  }
  // Longitudinal pedestrian links between the three building plots.
  path(-128.8,-43,-124.19,60.95);
  path(-32.8,-43,-29.4,60.95);
  for(const x of [-132.56,-35.13,-13.7])for(let z=-35.6;z<34;z+=8.65) {
    tree(x,z,range(6.24,10.73),1);
    bush(x+.83,z+1.56,1.03);
  }

  // Lab forecourt and shaded plaza between the laboratory and the tower.
  rect(-216,37,-135,45.8,.106,paving,1.25);
  rect(-183,37,-169,61.37,.13,paving);
  for(const x of [-208,-190,-159,-141]){
    bed(x,50.48,15,7.23,.37,2.1);
    for(const dx of [-4.6,.6,4.87])tree(x+dx,50.37,range(5.52,8.48),0,.39);
    for(let i=0;i<9;i++)bush(x-6.02+1.57*i,53.01,range(.56,.83),.39);
    bench(x,45.66);
  }
  path(-216,56.15,-131,59.42);
  for(const x of [-213,-166,-139])lamp(x,43,0,4.8);
  for(const x of [-164,-193,-182,-170])bench(x,38.94);
  for(const x of [-183.74,-168.26]){
    for(let z=40;z<60;z+=4.53) {
      cyl(x,.5,z,.125,.84,iron,8);
      cyl(x,.89,z,.132,.066,bulb,8);
    }
  }
  path(-220,-40,-217,60.9);
  path(-136,41,-115,45.7);
  path(-124.3,18,-118,20.78);

  // The office's stone forecourt aligns to the entrance and two crosswalks.
  rect(-119,23.96,-37,56.4,.109,paving,1.85);
  rect(-82,23.96,-72,61.27,.116,paving);
  rect(-50,33,-42,61.27,.118,paving);
  path(-119,55,-32,58.8);
  const granite='#6e787b';
  for(let i=0;i<8;i++){
    const z=25.3+4.25*i;
    mark(-78,z,79,.092,granite,.126);
  }
  for(const x of [-114,-85,-82,-72,-69,-53,-50,-42]) mark(x,40, .162,31,granite,.132);
  for(const x of [-80.83,-73.17])for(let z=31;z<58;z+=4.25){
    box(x,.15,z,.14,.08,1.36,bulb);
  }
  // Twin ellipses stand on a low island. Fresnel glancing highlights and the
  // reflected skyline on the water retain the sense of depth at shallow angles.
  const poolX=-99.45, poolZ=40.35;
  drawGround(poolX,poolZ,26.35,18.55,.29,curb,2.87);
  drawGround(poolX,poolZ,25.45,17.65,.377,'#e1e4dc',2.52);
  drawGround(poolX,poolZ,24.38,16.58,.397,granite,2.19);
  const water=new T.MeshStandardMaterial({color:'#3c8899',metalness:.1,roughness:.27});
  const night={value:0};
  water.onBeforeCompile=shader=>{
    shader.uniforms.poolNight=night;
    shader.vertexShader='varying vec3 vPool;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      vPool=(vec4(mvPosition.xyz,1.)*viewMatrix).xyz+cameraPosition;
    `);
    shader.fragmentShader='varying vec3 vPool;uniform float poolNight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 p=vPool.xz-vec2(-99.45,40.35);
      float wave=sin(p.x*3.1+p.y*7.9)*.026+sin(p.y*6.8+sin(p.x*5.))*.038;
      vec3 R=reflect(normalize(vPool-cameraPosition),normalize(vec3(wave*.45,1.,wave)));
      vec2 reflected=vPool.xy+R.xy*42./max(.02,-R.z);
      float facade=smoothstep(-117.,-108.,reflected.x)*(1.-smoothstep(-52.,-46.,reflected.x));
      vec3 tint=mix(vec3(.39,.66,.85),vec3(.056,.179,.261),facade);
      tint*=1.-.39*step(.877,fract(reflected.y*.235))*facade;
      float ring=sin(28.*length(p)+wave*7.)*.5+.5;
      float caustic=(1.-smoothstep(1.8,7.7,length(p)))*pow(ring,12.)*.123;
      outgoingLight=(.67+wave)*outgoingLight+(.37+wave)*mix(tint,vec3(.043,.194,.31),poolNight)+caustic;
      #include <opaque_fragment>
    `);
  };
  drawGround(poolX,poolZ,24.12,16.32,.428,water,2.06);
  cyl(poolX,.455,poolZ,2.56,.33,granite,42);
  cyl(poolX,.67,poolZ,2.37,.17,bulb,42);
  const ring=new T.TorusGeometry(4.75,.315,12,84);
  const steel=mat('#d9e3eb',{roughness:.265,metalness:.35});
  const enamel=mat('#1470bc',{roughness:.28,metalness:.17});
  put(ring,poolX,5.015,poolZ,1.15,1,1,steel,-.69,.55,.13);
  put(ring,poolX,5.015,poolZ,1.15,1,1,enamel,.76,-.55,-.13);
  for(let i=-1;i<=1;i+=2){
    spill(poolX+4*i,.481,poolZ,8.3,6.65);
    bench(poolX+i*6.5,50.88);bench(poolX+i*6.5,29.88);
    lamp(poolX+i*12.72,29.18,0,5.48);
    lamp(poolX+i*12.72,51.58,Math.PI,5.48);
  }
  // East court with an open, timber-fin pergola, planters and picnic seating.
  for(const z of [29.77,50.8]){
    bed(-61,z,13.2,4.07,.59,1.6);
    for(const x of [-65,-60.8,-56.6])tree(x,z,5.42+rnd()*1.8,0,.61);
    for(let i=0;i<9;i++)bush(-66.5+i*1.36,z+1.035,.689,.63);
    bench(-61,z+(z<40?2.75:-2.75));
  }
  for(const x of [-66,-61,-56]) {
    for(const z of [36.59,43.89])box(x,1.95,z,.172,3.8,.172,iron);
    box(x,3.8,40.24,.15,.25,7.82,iron);
    cyl(x,.5,40.24,.138,.8,iron);
    cyl(x,.95,40.24,1.24,.125,wood,14);
    for(const d of [-1,1])bench(x,40.24+d*1.72);
  }
  for(let j=0;j<20;j++)box(-61,4.045,36.29+j*.42,11.86,.36,.175,wood,0,.24);
  for(const z of [34,48])lamp(-40,z,-Math.PI/2,4.7);
  // Matching flanking beds, a low direction sign and broad factory approach.
  path(-14,53.73,160,56.89);
  rect(13,37,42,45,.108,paving,.99);
  rect(22.96,37,31.04,61.33,.115,paving);
  for(const dir of [-1,1]){
    const x=27+dir*11.42;
    bed(x,48.87,10.72,6.8,.36,1.5);
    for(let j=0;j<7;j++)bush(x-4.1+j*1.34,50.89,.927,.39);
    for(const a of [-2.58,2.58])tree(x+a,48.09,range(6.7,8.22),1,.38);
    bench(x,43.73);
    lamp(x,52.74);
  }
  // Visitor bays are set away from the heavy goods route.
  rect(60,37.28,161.63,53.25,.04,asphalt,2.3);
  rect(158,43.12,162.64,49.57,.049,asphalt);
  for(let i=0;i<=31;i++) {
    const x=64+i*2.83;
    mark(x,40.44,.123,5.48);
    if(i<31&&rnd()>.25)car(x+1.415,40.5,pick([-Math.PI/2,Math.PI/2]));
  }
  for(const x of [65,84,103,122,141]){
    bed(x,51.37,12.2,2.75,.247,1);
    tree(x-2.7,51.37,range(5.1,7.62),0,.27);
    tree(x+2.7,51.37,range(5.1,7.62),0,.27);
    for(let i=0;i<8;i++)bush(x-4.97+i*1.4,51.71,.891,.27);
    lamp(x+7.13,52.193,Math.PI,6.27);
  }
  path(151.2,53.25,156.8,61.8);
  for(const x of [-8,-3.6,1.14,5.83,48,53,181,190,199,208,217]){
    tree(x,43+range(-1.41,1.41),range(5.22,8.54),0);
    tree(x,58+range(-.37,.37),range(5.62,8.12),1);
    bush(x+1.38,57,1.42);
  }
  for(let i=0;i<19;i++)bush(183+i*1.71,47+Math.sin(i*.65),range(.91,1.71));
  for(const x of [-190,-158,-129,-104,-67,-38,3,36,77,118,145,192,218]){
    if(!clear(x))continue;
    tree(x,59.6,range(5.4,7.32),1);
  }
  // Linear gardens between the boulevard and the two tracks.
  for(let x=-236;x<236;x+=7.78) {
    if(crosses.some(([u])=>Math.abs(x-u)<7.96))continue;
    if(x>47&&x<80)continue;
    const z=range(90,94.82);
    tree(x,z,range(5.8,10.85),pick([0,0,0,1,2]));
    bush(x+1.64,z,.92+rnd()*.49);
    bush(x-1.42,z-.42,range(.66,1.2));
    if(rnd()<.53)bush(x-1.86,z+1.08,1.27);
  }
  // Brushed-aluminium monument facing the tram stop.
  drawGround(62,92,24,5.15,.42,granite,.57);
  drawGround(62,92,22.64,3.92,.88,chalk,.31);
  box(62,3.67,92,20.53,5.64,1.27,'#d7e1e8');
  box(62,6.49,92,20.54,.19,1.287,blue);
  for(const i of [-1,1])logo(62,3.59,92+i*.668,14.23,i===1?0:Math.PI);
  for(let i=0;i<12;i++)bush(52+i*1.75,94.92,.78);
  for(const x of [54,62,70])spill(x,.18,95.46,7,5);
  for(const x of [-66,-55,-37,-27]) {
    bench(x,98.61);lamp(x-2.29,97.33,Math.PI,4.87);
  }
  // Commuters on the walkways and at the crossings.
  for(const [x,z] of [[-176,37.8],[-172,42],[-171.1,42.4],[-165,44],[-157.56,44],[-177,49],[-180,57],[-177,66],[-176,72],[-178,84],[-127,18],[-126,39],[-127,40],[-99,28],[-95,29],[-94,28],[-84,44],[-84,45],[-94,52],[-75,32],[-79,34],[-76,36],[-77,38],[-72.35,51],[-78,55],[-78,63],[-77.8,77],[-75,85],[-63,58],[-64,58.9],[-46,36],[-43.81,44],[-45,49],[-46,54],[-46,55.25],[-49,61.78],[-47,65],[-47,73],[-45.7,83],[-46,87],[-46,96],[-47.6,97],[-51.6,98],[-54,97.8],[-63,85],[-40,85.66],[-33,98],[-33,62],[-8,62.94],[4,63.41],[25,38],[27,42.56],[26.5,43.89],[28,50],[26,54],[27,68],[19,55],[14,55.37],[52,55.8],[68,55.14],[154,60]]){
    person(x,.149,z,range(.92,1.083),range(0,6.28));
  }
  return Object.assign(t=>{lit.opacity=.32*t;night.value=t},{car,grass,asphalt,walkway,lamp,spill});
}

