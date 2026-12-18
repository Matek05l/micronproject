import * as T from 'three';

// North-west district. Coordinates and all clearances are in metres.
export function makeLogistics(k) {
  const {box,beam,put,cyl,shade,tree,bush,grove,car,glass,glow,bitmap,person}=k;
  let seed=81257;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const choose=a=>a[Math.floor(rand()*a.length)];
  const pi=Math.PI;
  const shadow='#384550', rubber='#222c32', asphalt='#555c62', asphalt2='#65696b', concrete='#b5b4ab';
  const shell='#f1f1ed',edge='#c7ced1', linen='#dfdfdc',fog='#a4acac',frame='#68737e';
  const grass='#7a8a53',paving='#d2ccc3',gold='#deac4a',lamp=glow('#f2f1e8','#ffe1a3');
  // One grayscale detail map supplies fine aggregate, membrane and soil variation.
  const aggregate=bitmap(256,256,(c,w,h)=>{
    const data=c.createImageData(w,h);
    for(let i=0;i<data.data.length;i+=4){
      const noise=rand()*255;
      data.data.set([noise,noise,noise,255],i);
    }
    c.putImageData(data,0,0);
  });
  aggregate.colorSpace=T.NoColorSpace;
  aggregate.wrapS=aggregate.wrapT=T.RepeatWrapping;
  aggregate.anisotropy=4;
  const finish=new T.MeshStandardMaterial({roughness:.89});
  const pond=new T.MeshStandardMaterial({roughness:.34,metalness:.22,vertexColors:true});
  for(const material of [finish,pond]){
    material.customProgramCacheKey=()=>material===finish?'yard01':'reservoir01';
    material.onBeforeCompile=shader=>{
      shader.uniforms.aggregate={value:aggregate};
      shader.uniforms.logSky=k.sky;
      shader.uniforms.logNight=k.night;
      shader.vertexShader='varying vec3 yardPos;\n'+shader.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        yardPos=(vec4(mvPosition.xyz,1.)*viewMatrix).xyz+cameraPosition;
      `);
      shader.fragmentShader='varying vec3 yardPos;uniform sampler2D aggregate;uniform sampler2D logSky;uniform float logNight;\n'+shader.fragmentShader;
      if(material===finish) {
        shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          vec2 uvY=yardPos.xz;
          float yN=texture2D(aggregate,.00067*uvY).x;
          yN+=.7*texture2D(aggregate,.0041*uvY).x;
          yN+=.49*texture2D(aggregate,.028*uvY).x;
          float richness=diffuseColor.g-diffuseColor.b;
          diffuseColor.rgb*=1.+(.108+.23*smoothstep(.04,.1,richness))*(yN-1.10);
        `);
      } else {
        shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
          vec2 p=yardPos.xz;
          float wave=(texture2D(aggregate,p*vec2(.007,.044)).r-.5)*.064;
          wave+=(texture2D(aggregate,p*vec2(.001,.008)).r-.5)*.022;
          vec3 V=normalize(yardPos-cameraPosition);
          vec3 R=reflect(V,normalize(vec3(wave,1.,wave*.58)));
          vec3 skyRGB=texture2D(logSky,equirectUv(normalize(vec3(R.x,max(.13,R.y),R.z)))).rgb;
          float fresnel=.058+.46*pow(1.-clamp(-V.y,0.,1.),4.);
          vec3 spec=mix(skyRGB/(.58+skyRGB),vec3(.092,.135,.21),logNight);
          outgoingLight=outgoingLight*.82+spec*(fresnel+wave*.58);
          #include <opaque_fragment>
        `);
      }
    };
  }
  const textured=color=>({surface:finish,tint:new T.Color(color)});
  const tile=(x,z,w,d,y,c)=>box(x,y-.15,z,w,.3,d,textured(c));
  const rect=(x0,z0,x1,z1,y,c)=>tile((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,y,c);
  const stripe=(x,z,w,d,y=.06,c=linen,angle=0)=>box(x,y-.01,z,w,.02,d,c,angle);
  const halo=glow('#000000','#a47645');
  halo.map=bitmap(96,96,c=>{
    const f=c.createRadialGradient(48,48,1,48,48,47);
    f.addColorStop(0,'#ffffff');f.addColorStop(.4,'#ffffff70');f.addColorStop(1,'#ffffff00');
    c.fillStyle=f;c.fillRect(0,0,96,96);
  });
  halo.blending=T.AdditiveBlending;halo.transparent=true;halo.depthWrite=false;
  const plane=new T.PlaneGeometry();
  const lightPool=(x,z,w,h,y=.16)=>put(plane,x,y,z,w,h,1,halo,0,-pi/2);
  function mast(x,z,h=9){
    cyl(x,h*.5,z,.129,h,frame,7,.074);
    box(x,h,z,3.8,.146,.29,shadow);
    for(const i of [-1,1])box(x+i*1.52,h-.098,z,.83,.089,.39,lamp);
    lightPool(x,z,h*2.7,h*1.9);
  }
  rect(-605,-570,-116,-178,-.014,grass);
  // Through streets and main drive aisles. All gates line up to the ring road.
  for(const x of [-418,-129]){
    rect(x-5.5,-575,x+5.5,-173,.03,asphalt);
    for(let z=-569;z<-179;z+=7.3){
      if(Math.abs(z+405)>8&&Math.abs(z+260)>8)stripe(x,z,.148,3.6);
    }
    for(let z=-560;z<-188;z+=44)if(Math.abs(z+405)>9&&Math.abs(z+260)>10)mast(x-6.57,z,9.1);
  }
  for(const z of [-405,-260]){
    const west=z===-405?-418:-610;
    rect(west,z-5.5,-111,z+5.5,.032,asphalt);
    for(let x=west+9;x<-118;x+=7.3)if(Math.abs(x+418)>9&&Math.abs(x+129)>8)stripe(x,z,3.6,.148);
    for(const x of [-418,-129])for(const s of [-1,1]){
      stripe(x-2.55*s,z-7*s,4.76,.46);
      if(x!==west||s===1)stripe(x+s*7,z+s*2.55,.46,4.76);
    }
  }
  for(const [x,z,a] of [[-415.8,-477,pi/2],[-420,-338,-pi/2],[-170,-407,pi],[-315,-257,0],[-477,-262,pi],[-131.55,-381,-pi/2]])car(x,z,a,true);
  rect(-599,-563,-592,-265,.008,'#939386');
  rect(-596,-563,-424,-556,.012,'#aa9f83');
  rect(-596,-432,-424,-424,.012,'#afa689');
  rect(-596,-285,-424,-278,.012,'#aba084');
  rect(-437,-556,-431,-284,.016,'#9b937e');

  // Retention cells with different water levels. Build the raised grass berm,
  // stone access shelf, sloping dark liner and meniscus as continuous strips.
  const bankP=[],bankC=[],waterP=[],waterC=[];
  function vertex(p,c,w=false){
    (w?waterP:bankP).push(...p);
    (w?waterC:bankC).push(c.r,c.g,c.b);
  }
  function reservoir(cx,cz,shape,deep){
    const layers=[
      [1,0,'#868755'],[.947,1.22,'#acaa85'],[.914,1.27,'#c7bb9c'],
      [.888,1.14,'#5a5a51'],[.865,.49,'#41474a'],[.846,.144,'#263941']
    ];
    let last=null;
    for(const [scale,y,c] of layers){
      const points=shape.map(([x,z])=>[cx+x*scale,y,cz+z*scale]);
      if(last)for(let i=0;i<points.length;i++){
        const j=(i+1)%points.length;
        const tint=new T.Color(c).multiplyScalar(.92+.15*rand());
        for(const v of [last[i],points[i],points[j],last[i],points[j],last[j]])vertex(v,tint);
      }
      last=points;
    }
    const inner=shape.map(([x,z])=>[cx+x*.774,.144,cz+z*.774]);
    const edgeTint=new T.Color('#132a2c'),waterTint=new T.Color(deep);
    for(let i=0;i<inner.length;i++){
      const j=(i+1)%inner.length;
      vertex(last[i],edgeTint,true);vertex(inner[i],waterTint,true);vertex(inner[j],waterTint,true);
      vertex(last[i],edgeTint,true);vertex(inner[j],waterTint,true);vertex(last[j],edgeTint,true);
      vertex(inner[i],waterTint,true);vertex([cx,.144,cz],waterTint,true);vertex(inner[j],waterTint,true);
    }
  }
  const corners=(w,h)=>[[-w+7,-h],[w-5,-h],[w,-h+5],[w,h-8],[w-8,h],[-w+7,h],[-w,h-7],[-w,-h+7]];
  reservoir(-514,-494,corners(73,59),'#29434a');
  reservoir(-513,-355,[[-62,-65],[65,-65],[71,-60],[71,51],[57,63],[-59,63],[-67,57],[-69,-56]],'#173d37');
  reservoir(-371,-217,[[-35,-26],[-16,-34],[12,-34],[27,-32],[39,-19],[37,-3],[22,9],[12,21],[8,32],[-27,32],[-37,25]],'#1b383b');
  function mergeSurface(pos,colors,m){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();
    put(g,0,0,0,1,1,1,m);
  }
  mergeSurface(bankP,bankC,new T.MeshStandardMaterial({vertexColors:true,roughness:.91}));
  mergeSurface(waterP,waterC,pond);
  for(const z of [-486,-343]){
    box(-444,1.39,z,23,.46,3.75,concrete);
    for(const a of [-1,1]){
      for(let j=0;j<7;j++)box(-454+j*3.48,2.1,z+a*1.63,.092,1.12,.093,frame);
      box(-444,2.59,z+a*1.63,21.5,.082,.097,frame);
      cyl(-453,.61,z+a*1.16,.19,1.64,shadow,8);
    }
    box(-444,3.14,z+8,8.52,4.23,9.42,linen);
    box(-444,5.29,z+8,9.04,.24,10.05,edge);
    for(let i=0;i<4;i++)box(-439.7,3.6,z+5.6+i*1.46,.14,1.43,1.11,frame);
    for(let j=0;j<4;j++)box(-455+j*.6,2.46,z,.4,1.65,2.1,shadow);
  }
  rect(-450,-423,-430,-415,.17,concrete);
  mast(-440,-423);
  for(let i=0;i<23;i++){
    const z=-553+i*12.6;
    grove(-603+rand()*2.2,z,4.7+rand()*4.6);
    if(i%4)grove(-427+rand()*1.34,z+4,3.74+rand()*4.26);
  }
  for(let x=-584;x<-436;x+=7.43){
    if(rand()>.15)grove(x,-567+rand()*3.24,3.7+rand()*5.87);
    if(rand()>.32)grove(x,-272+rand()*3.99,4.7+rand()*4.26);
  }
  for(let i=0;i<24;i++)grove(-404+rand()*5.4,-249+i*2.88,2.49+rand()*4.28);

  // Loading apron. Painted trailer boxes sit against the raised dock seals.
  function trailer(x,z,tractor,finish) {
    shade(x,z+7,5.42,19.1,.135,.55);
    box(x,2.38,z+7.13,2.66,2.99,13.63,finish);
    box(x,3.913,z+7.13,2.73,.125,13.73,shell);
    box(x,.859,z+7.13,2.71,.19,13.62,frame);
    box(x,.497,z+12.57,1.67,.73,.147,shadow);
    for(const s of [-1,1]) {
      box(x+1.34*s,.982,z+7.13,.061,.14,13.61,linen);
      box(x+1.13*s,.573,z+2.42,.46,1.01,2.33,rubber);
    }
    if(!tractor)return;
    const paint=choose(['#19476c','#933826',linen,'#a8b1b8']);
    box(x,1.25,z+15.99,2.63,1.52,3.86,paint);
    box(x,2.67,z+15.98,2.58,1.31,3.59,'#243944');
    box(x,3.54,z+15.57,2.65,.72,3.32,paint);
    box(x,3.27,z+17.39,2.63,.69,1.08,paint,0,.49);
    box(x,1.4,z+17.95,1.79,1.12,.112,shadow);
    for(const s of [-1,1]) {
      box(x+1.108*s,1.047,z+17.95,.36,.15,.117,lamp);
      for(const az of [13,16.96])beam([x+.94*s,.61,z+az],[x+1.37*s,.61,z+az],.563,rubber,8);
    }
  }
  function plant(x,z,y,q=1){
    const w=5*q;
    box(x,y+q*.16,z,w+.49,.36*q,9.3*q,shadow);
    box(x,y+q*1.14,z,w,1.74*q,9*q,'#c7c9c4');
    for(const side of [-1,1]){
      box(x,y+q*1.11,z+side*4.52*q,4.21*q,q,.148,frame);
      cyl(x,y+2.055*q,z+side*2.15*q,1.71*q,.211,shadow,12);
      cyl(x,y+2.169*q,z+side*2.15*q,.46*q,.125,fog,8);
      for(const tilt of [0,pi/2])box(x,y+2.21*q,z+side*2.15*q,.145,.093,q*3.47,frame,tilt);
    }
  }
  function hall(x,z,w,d,h,bays,index) {
    const f=z+d/2, l=x-w/2, r=x+w/2;
    shade(x,z,w*1.61,d*1.75,.121,.47);
    box(x,h*.5,z,w,h,d,shell);
    box(x,1.71,z,w+.18,3.36,d+.18,'#b3b5b5');
    // Subtle alternating shades of the prefabricated wall panels.
    for(let i=0;i<Math.floor(w/6);i++) {
      const px=l+3.03+i*6;
      box(px,h*.5+1.49,f+.029,5.944,h-3.8,.14,choose([shell,'#ebece9','#e6e9e9']));
    }
    for(const y of [5.94,9.65,13.76]){
      box(x,y,z,w+.219,.104,d+.236,'#b9bfc2');
    }
    for(let j=0;j<Math.floor(w/12);j++) {
      const px=l+6.03+j*12;
      box(px,h-3.34,f+.136,10.64,1.89,.155,glass);
      box(px,h-3.34,z-d/2-.138,10.64,1.89,.152,glass);
      for(const a of [-1,0,1])box(px+a*2.63,h-3.34,f+.229,.14,1.95,.132,edge);
    }
    for(const i of [-1,1]){
      for(let j=0;j<9;j++){
        const zz=f-4.1-j*(d-8)/8;
        box(x+i*w*.5,h*.5,zz,.52,h,.253,linen);
        box(x+i*(w*.5+.114),h-3.34,zz+1, .158,1.85,5.74,glass);
      }
    }
    box(x,h-.63,z,w+.9,.83,d+.86,edge);
    box(x,h+.064,z,w+.59,.28,d+.54,linen);
    tile(x,z,w-.55,d-.55,h+.424,'#e1e2df');
    for(const s of [-1,1]) {
      box(x+s*(w*.5-.133),h+.571,z,.28,.66,d,shell);
      box(x,h+.571,z+s*(d*.5-.133),w,.66,.28,shell);
    }
    // Long joints and two rows of translucent smoke vents.
    for(let i=0;i<Math.floor(w/6);i++)stripe(l+3.13+i*6,z,.087,d-.94,h+.47,'#bec6c4');
    for(let j=0;j<Math.floor(w/12);j++){
      const px=l+5.88+j*12;
      for(const s of [-1,1]){
        box(px,h+.688,z+s*d*.303,4.17,.54,2.73,edge);
        box(px,h+.977,z+s*d*.303,3.69,.122,2.12,'#b0c2c8');
      }
    }
    // Rooftop air handlers sit on a common maintenance walk.
    box(x,h+.522,z,w-26,.162,3.15,'#a0a9aa');
    for(const p of [-.38,-.16,.065,.312]){
      plant(x+p*w,z,h+.51,1.05);
      plant(x+p*w+6.67,z,h+.51,1.05);
      box(x+p*w+3.29,h+1.05,z+6.3,10.82,1.12,1.04,'#b4bdbf');
    }
    for(let j=0;j<4;j++) {
      const px=l+w*.224+j*w*.195;
      box(px,h+1,z-8.6,4.4,1.2,3.4,frame);
      for(const s of [-1,1]){
        cyl(px+s,h+2.94,z-8.6,.68,3.27,edge,10);
        cyl(px+s,h+4.63,z-8.6,.763,.25,frame,10);
      }
    }
    if(index===1) {
      // The lower warehouse carries one block of tilted solar modules.
      for(let j=0;j<4;j++)for(let i=0;i<7;i++){
        const px=x-62+i*18;
        box(px,h+1.01,z-15-j*2.9,17.6,.21,2.48,frame,0,.195);
        box(px,h+1.14,z-15-j*2.9,17.25,.049,2.15,'#2d4258',0,.195);
      }
    }
    const start=l+48;
    for(let j=0;j<bays;j++){
      const dock=start+j*7.06+(j>=bays/2?10:0);
      box(dock,2.86,f+.43,3.68,4.67,.82,shadow);
      box(dock,2.94,f+.86,3.16,3.85,.112,choose([edge,'#d7d9d7','#879399']));
      box(dock,3.21,f+.931,2.84,.49,.063,'#445868');
      box(dock,5.42,f+.414,1.13,.187,.589,lamp);
      for(const s of [-1,1]){
        box(dock+1.82*s,.775,f+1.47,.183,1.5,.183,gold);
        stripe(dock+2.039*s,f+9.71,.13,17.84,.116,linen);
      }
      if((j+index*2)%4===0||j===bays-1)trailer(dock,f+.92,j%3===0||j===bays-1,choose([shell,'#eff0ec','#7089a6',linen,'#946d56']));
      if(j%3===0)lightPool(dock,.0+f+4,11.38,12.79);
    }
    box(start+(bays-1)*3.53+5,6.69,f+1.26,bays*7.06+11,.38,3.91,frame);
    // Glazed dispatch wing, loading control room and rain canopy.
    box(l+21,5.14,f+3.52,35,10.27,9.43,glass);
    for(let j=0;j<=14;j++)box(l+3.56+j*2.49,5.21,f+8.29,.132,10.37,.234,edge);
    for(const y of [3.78,7.53,10.24])box(l+21,y,f+3.46,35.65,.51,10.19,shell);
    box(l+21,3.74,f+9.75,11,.49,4.34,frame);
    for(const s of [-1,1])box(l+21+s*4.81,1.84,f+11.47,.18,3.53,.18,edge);
    box(l+21,1.68,f+8.6,5.4,3.44,.45,shadow);
    for(const s of [-1,1])box(l+21+s*1.23,1.67,f+8.87,2.24,2.96,.171,glass);
    rect(l+1,f+7,l+41,f+15,.19,paving);
    for(const i of [6,12,32,38])bush(l+i,f+10.12,.94,.18);
    // Small service doors at the east corner.
    for(const dir of [-1,1]){
      box(r-6.64,2.55,z+dir*(d*.5+.158),5.41,5.1,.217,frame);
      box(r-6.64,2.55,z+dir*(d*.5+.28),4.97,4.77,.16,edge);
      box(r-6.64,5.49,z+dir*(d*.5+.67),6.3,.24,1.78,shadow);
    }
  }
  rect(-410,-561,-137,-266,.025,asphalt);
  rect(-400,-480,-157,-418,.089,concrete);
  rect(-401,-331,-184,-277,.089,concrete);
  for(const z of [-436,-293])for(let x=-354;x<-197;x+=15.04)stripe(x,z,.098,35.96,.098,'#928f85');
  hall(-282,-506,234,84,18.3,22,0);
  hall(-293,-352,207,80,16.4,18,1);
  // A glazed elevated link allows the warehouse staff to cross the lorry route.
  box(-379,8.35,-425.91,5.4,3.93,76.32,glass);
  for(const y of [6.43,10.39])box(-379,y,-425.91,5.83,.56,76.49,shell);
  for(let i=0;i<22;i++)for(const s of [-1,1])box(-379+2.71*s,8.36,-462.55+i*3.42,.241,3.99,.179,edge);
  for(const z of [-447,-426,-414,-396.51])for(const s of [-1,1])box(-379+2.296*s,3.17,z,.478,6.34,.476,frame);
  for(const z of [-438,-282]){
    for(const x of [-407,-166])mast(x,z,12.3);
    for(const x of [-385,-330,-269,-207]){
      if(z===-438)mast(x,-414.4,10.77);
      else mast(x,-273.3,10.77);
    }
  }
  for(const x of [-410,-151])for(const z of [-556,-501,-469,-391,-332])mast(x,z,10.2);
  // Outlying plant enclosure on the east edge of the loading apron.
  rect(-186,-390,-147,-302,.094,concrete);
  box(-167,5.1,-361,31.9,10.2,46,shell);
  box(-167,10.29,-361,32.4,.51,46.62,edge);
  for(let j=0;j<4;j++)plant(-177+j*6.49,-364,10.51,.92);
  for(let i=0;i<5;i++){
    box(-177+i*4.97,5,-337.94,4.22,5.95,.41,frame);
    for(let j=0;j<7;j++)box(-177+i*4.97,2.79+.766*j,-337.68,4.03,.236,.234,'#7f9099');
  }
  for(const x of [-178,-167,-156]){
    cyl(x,5.72,-324,4.65,11.31,linen,24);
    cyl(x,11.45,-324,4.68,.64,edge,24,1.54);
    cyl(x,11.79,-324,.76,.32,shadow,12);
    for(const y of [1.32,5.64,10.32])cyl(x,y,-324,4.702,.171,frame,24);
    beam([x,3.8,-321],[x,3.8,-313],.43,fog,8);
    box(x,2.21,-313,.51,4.41,.51,frame);
  }
  beam([-178,3.84,-313],[-156,3.84,-313],.44,fog,8);
  for(let j=0;j<6;j++){
    const x=-171+j*5.42;
    stripe(x-1.77,-439,.16,21.5,.121,gold);
    if(j!==1&&j!==3)trailer(x,-448,false,choose([shell,linen,'#8190a3']));
  }

  // Low-rise office pavilions facing the campus. Slabs are 3.92 m apart.
  function office(x,z,w,d,n) {
    const f=z+d*.5,h=3.92*n+.36;
    tile(x,z,w+7,d+7,.104,paving);
    shade(x,z,1.43*w,d*1.72,.126,.47);
    box(x,h*.5,z,w,h,d,glass);
    for(let i=0;i<n;i++){
      const y=.43+i*3.92;
      box(x,y,z,w+.534,.66,d+.56,linen);
      box(x,y+.427,z,w+.28,.166,d+.33,frame);
    }
    for(const dir of [-1,1]){
      const nx=Math.round(w/2.42),nz=Math.round(d/2.42);
      for(let j=0;j<=nx;j++)box(x+(j/nx-.5)*w,h*.5,z+dir*(d*.5+.116),.139,h,.357,edge);
      for(let j=0;j<=nz;j++)box(x+dir*(w*.5+.116),h*.5,z+(j/nz-.5)*d,.362,h,.19,edge);
      for(let j=0;j<7;j++)box(x+dir*(w*.5-1.6-j*.81),h*.5,f+.438,.57,h,.878,'#ac825b',.26);
    }
    box(x,h+.16,z,w+.91,.56,d+.91,shell);
    box(x,h+.451,z,w-1.14,.074,d-1.08,'#b1b8b8');
    box(x,h+1.79,z-3.1,w*.26,2.77,10.43,edge);
    box(x,h+3.26,z-3.1,w*.26+.94,.23,10.99,shell);
    for(const s of [-1,1])plant(x+w*.29*s,z-2,h+.49,.81);
    box(x,2.02,f+.689,10.45,3.8,1.21,shadow);
    for(const i of [-3,-1,1,3])box(x+i*1.22,2.05,f+1.356,2.17,3.56,.127,glass);
    box(x,4.23,f+2.06,15,.468,4.78,edge);
    for(const s of [-1,1]){
      box(x+s*6.92,2.12,f+4.08,.219,4.184,.22,frame);
      box(x+s*6.92,3.96,f+4.08,.3,.13,1.12,lamp);
    }
    lightPool(x,f+4,18,14);
    rect(x-4.1,f+3,x+4.1,-178,.107,paving);
    for(let i=-1;i<=1;i++)person(x+i*1.74,.116,f+4.3+i*.897,.97,i*1.19);
  }
  office(-546,-207.8,91.2,29.3,4);
  office(-461.3,-206.4,48.2,29.79,3);
  box(-493,7.44,-206.6,17.29,6.42,8.35,glass);
  for(const y of [4.23,7.21,10.56])box(-493,y,-206.6,17.49,.41,8.86,shell);
  for(let i=-3;i<=3;i++)box(-493+i*2.35,7.42,-202.32,.154,6.47,.15,frame);
  rect(-597,-189,-427,-185,.106,paving);
  for(const x of [-597.6,-571,-556,-531.3,-516,-493,-477,-447,-432.8]) {
    tree(x,-183.88,6.2+rand()*2.2,0);
    for(let i=0;i<4;i++)bush(x-2.95+i*1.519,-184.12,1.058);
  }
  for(const x of [-597,-552,-506,-453,-428])mast(x,-190,6.77);
  // Large surface lots with alternate rain-garden islands and painted lines.
  function parking(x1,x2,z,count,occupancy){
    rect(x1-4,z-9.4,x2+4,z+9.4,.03,asphalt2);
    const step=(x2-x1)/count;
    for(const s of [-1,1]) {
      for(let i=0;i<=count;i++) {
        const px=x1+i*step;
        stripe(px,z+s*6.14,.139,5.46,.069);
        if(i===count)continue;
        if(i%14===7){
          tile(px+step*.5,z+s*6.19,2.61,5.32,.219,grass);
          tree(px+step*.5,z+s*6.67,5.3+rand()*2.76,1,.223);
        } else if(rand()<occupancy) {
          car(px+step*.5+(rand()-.5)*.24,z+s*6.14+(rand()-.5)*.28,(rand()>.5?pi:-pi)/2);
        }
      }
    }
    for(let x=x1+4;x<x2;x+=31.5)mast(x,z-10.08,7.52);
  }
  parking(-584,-442,-243.5,50,.585);
  rect(-436,-247,-423,-240,.031,asphalt2);
  rect(-444,-247,-430,-240,.03,asphalt2);
  rect(-596,-260,-587,-226,.03,asphalt2);
  rect(-443,-260,-435,-238,.031,asphalt2);
  rect(-599,-229,-431,-226,.106,paving);
  for(const x of [-596,-516,-491,-431])rect(x-1.4,-229,x+1.4,-188,.105,paving);
  for(const x of [-547,-461])rect(x-2.64,-228.19,x+2.64,-218,.109,paving);
  for(const z of [-237.2,-210.9]){
    parking(-299,-155,z,51,z<-220?.613:.537);
    rect(-317,z-3.69,-299,z+3.69,.031,asphalt2);
    rect(-155,z-3.69,-132,z+3.69,.031,asphalt2);
  }
  for(const x of [-313,-146])rect(x-4,-255,x+4,-188,.03,asphalt2);
  for(const x of [-299,-246,-189,-155])mast(x,-194,8.62);
  for(let i=0;i<16;i++){
    const x=-300+i*9.67;
    tree(x,-189,5.93+rand()*4.83,0);
    grove(x+2.49,-193,2.64+rand()*2.92);
    grove(x+4.99,-188,2.54+rand()*2.92);
    if(i%3)grove(x,-223.65,4.58);
  }
  for(let x=-398;x<-134;x+=7.27)grove(x,-565+rand()*2.43,3.52+rand()*4.23);
  for(let z=-549;z<-277;z+=6.38){
    if(Math.abs(z+405)>9)grove(-120.46+rand()*1.1,z,3.58+rand()*4.12);
  }
}
