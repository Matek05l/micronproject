import * as T from 'three';

function randomize(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
function scatterTree(k) {
  const pos=[],uv=[],colors=[],norms=[];
  const rng=randomize(74273);
  // A leaf card texture with branch structure, not a photograph of a tree.
  const texture=k.bitmap(384,384,c=>{
    c.lineCap='round';
    function branch(x,y,angle,l,n){
      const X=x+Math.sin(angle)*l,Y=y-Math.cos(angle)*l;
      c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);
      c.lineWidth=.96+n*.69;
      c.strokeStyle='#6b6045';c.stroke();
      if(n){
        for(const a of [-.68,.04,.68])branch(X,Y,angle+a+(rng()-.5)*.49,l*(.61+.28*rng()),n-1);
      }
      if(n<=2)for(let i=0;i<15;i++){
        const d=Math.sqrt(rng()),b=rng()*Math.PI*2;
        const L=Math.floor(114+96*rng()+42*(1-Y/384));
        c.fillStyle='rgb('+L+','+L+','+Math.round(.88*L)+')';
        c.beginPath();c.ellipse(X+d*Math.cos(b)*28,Y+d*Math.sin(b)*27,3+rng()*6,1.9+rng()*3,b,0,Math.PI*2);c.fill();
      }
    }
    for(let i=0;i<5;i++)branch(192,202,Math.PI*i/2.5,39,4);
  });
  const mat=new T.MeshLambertMaterial({map:texture,alphaTest:.33,side:T.DoubleSide,vertexColors:true});
  mat.shadowSide=T.DoubleSide;
  const V=T.Vector3;
  function spray(center,dir,width,height,L){
    const u=new V(dir.z,0,-dir.x).normalize(),v=new V().crossVectors(dir,u).normalize();
    const phase=rng()*Math.PI*2;
    const a=u.clone().multiplyScalar(Math.cos(phase)).addScaledVector(v,Math.sin(phase));
    const b=u.clone().multiplyScalar(-Math.sin(phase)).addScaledVector(v,Math.cos(phase));
    for(const [x,y] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
      const q=center.clone().addScaledVector(a,(x-.5)*width).addScaledVector(b,(y-.5)*height);
      const n=dir.clone().addScaledVector(a,x-.5).addScaledVector(b,y-.5).normalize();
      const f=L*(1+q.y*.38);
      pos.push(...q.toArray());norms.push(...n.toArray());colors.push(f,f,f);uv.push(x,y);
    }
  }
  function geometry(n,kind){
    pos.length=uv.length=colors.length=norms.length=0;
    for(let i=0;i<n;i++){
      const a=i*2.39996, t=(i+.5)/n;
      const side=Math.sin(Math.acos(2*t-1)),r=.144+.078*rng();
      const dir=new V(Math.cos(a)*side,2*t-1+.28,Math.sin(a)*side).normalize();
      const p=kind===2?new V(.17*(1-t)*Math.cos(a),.28+t*.6,.17*(1-t)*Math.sin(a)):
         new V(Math.cos(a)*side*r,.646+(t-.5)*.374,Math.sin(a)*side*r);
      if(kind===1)p.y=.53+(t-.5)*.60;
      const w=kind===2?.45*(1-t)+.21:kind===3?.91:.38+.286*rng();
      spray(p,dir,w,w*(.85+rng()*.24),.83+rng()*.32);
    }
    const geo=new T.BufferGeometry();
    for(const [name,array,stride] of [['position',pos,3],['normal',norms,3],['color',colors,3],['uv',uv,2]]){
      geo.setAttribute(name,new T.Float32BufferAttribute(array,stride));
    }
    return geo;
  }
  const geo=[geometry(28,0),geometry(26,1),geometry(27,2),geometry(8,3)];
  const picks=['#799c47','#779645','#60803c','#8ba950','#7e993a','#58734a','#a7ae55','#6c964e'];
  const random=randomize(3987);
  const wood='#625444';
  function tree(x,z,h=8,type=0,y=0){
    const m=type===1?.59:type===2?.91:1;
    const c=new T.Color(type===2?'#436345':picks[Math.floor(random()*picks.length)]);
    const angle=random()*6.28;
    const height=h*(type===1?1.06:.978);
    k.put(geo[type]||geo[0],x,y,z,m*h,height,m*h,{surface:mat,tint:c},angle);
    k.cyl(x,y+.31*h,z,.0203*h,.62*h,wood,7,.009*h);
    for(let i=0;i<3;i++){
      const a=i*2.094+angle;
      k.beam([x,y+.25*h,z],[x+.176*m*h*Math.cos(a),y+.51*h,z+.176*m*h*Math.sin(a)],h*.0078,wood,5);
    }
    k.shade(x,z,h*1.22*m,h*1.22*m,y+.034,.47);
    k.shade(x,z,h*.45*m,h*.45*m,y+.035,.41);
  }
  function bush(x,z,r=.8,y=0){
    const c=new T.Color(picks[Math.floor(random()*picks.length)]);
    k.put(geo[3],x,y-.35*r,z,1.88*r,1.37*r,1.9*r,{surface:mat,tint:c},random()*6.28);
    k.shade(x,z,r*3.1,r*2.8,y+.033,.42);
  }
  return {tree,bush,grove(x,z,h,y=0){
    const c=new T.Color(picks[Math.floor(random()*picks.length)]).multiplyScalar(.82);
    k.put(geo[3],x,y-.21*h,z,h*.99,h,h*.99,{surface:mat,tint:c},x*1.93);
  }};
}

export function landscape(scene,lib,hdr,maxTextureSize) {
  const rng=randomize(766);
  const k=lib.batch(),{put,box,slab,cyl,shade,glow}=k;
  const forest=scatterTree(k);
  Object.assign(lib,forest);
  const sky=new T.Mesh(new T.SphereGeometry(8600,36,22),new T.ShaderMaterial({
    uniforms:{night:lib.night,panorama:{value:hdr}},
    side:T.BackSide,depthWrite:false,
    vertexShader:`
      varying vec3 direction;
      void main(){
        direction=position;
        gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position.z=gl_Position.w;
      }
    `,
    fragmentShader:`
      #include <common>
      varying vec3 direction;
      uniform sampler2D panorama;
      uniform float night;
      void main(){
        vec3 D=normalize(direction);
        vec3 q=texture2D(panorama,equirectUv(normalize(vec3(D.x,D.y*1.37+.15,D.z)))).rgb;
        q=q*vec3(1.33,1.51,1.63)/(.61+q);
        vec3 sky=mix(vec3(.657,.793,.899),q,smoothstep(-.059,.166,D.y));
        vec3 eve=mix(vec3(.076,.124,.214),vec3(.002,.006,.02),smoothstep(-.1,.24,D.y));
        gl_FragColor=vec4(mix(sky,eve+.021*q,night),1.);
        #include <colorspace_fragment>
      }`
  }));
  sky.frustumCulled=false;sky.renderOrder=5000;scene.add(sky);
  // Continuous valley basin, erosion-shaped mountains and lower foothills.
  const seed=new Float32Array(512*512);for(let i=0;i<seed.length;i++)seed[i]=rng();
  const g=(i,j)=>seed[(i&511)+512*(j&511)];
  function noise(x,z){
    const i=Math.floor(x),j=Math.floor(z);
    let u=x-i,v=z-j;u*=u*(3-2*u);v*=v*(3-2*v);
    return (g(i,j)*(1-u)+g(i+1,j)*u)*(1-v)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*v;
  }
  const smooth=(a,b,x)=>{const t=T.MathUtils.clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
  function elevation(x,z){
    // Blend graded streets and plots into dry steppe without clipping pavements.
    const d=Math.hypot(x-202,(z+360)*.93);
    const toRect=(a,b,c,e)=>Math.max(a-x,x-b,c-z,z-e);
    const ramp=Math.min(toRect(-708,1145,-1780,315),toRect(-1330,1640,-10,365),
      toRect(-1900,2250,256,404),toRect(140,2240,362,1130),Math.abs(x-2050)-35,
      toRect(-1760,-690,-1260,-450),toRect(-1770,1760,62,165));
    if(ramp<=30)return -.215;
    const field=smooth(30,200,ramp);
    const undulation=field*((noise(x/150,z/150)-.47)*8+(noise(x/62,z/60)-.4)*2+noise(x/21,z/21));
    if(d<2350)return -.215+undulation;
    const t=smooth(2350,3710,d),w=noise(x*.0013,z*.0013);
    let n=0,f=.0015,am=1;
    for(let i=0;i<6;i++){
      n+=am*(1-Math.abs(2*noise(x*f+w,z*f+.78*w)-1));am*=.52;f*=2.02;
    }
    const slope=142*t*(.3+w)*(.26+.82*smooth(1020,2200,d));
    return -.215+undulation+field*(slope*(.19+n)*1.43+166*smooth(2350,3900,d)*(.23+.53*n)+37*smooth(2350,2990,d)*(noise(x/80,z/80)-.45));
  }
  const grid=358, mesh=new T.PlaneGeometry(1,1,grid,grid).rotateX(-Math.PI/2);
  const p=mesh.getAttribute('position'),tints=[];
  const ochre=new T.Color('#bda469'),faded=new T.Color('#d4be86'),fern=new T.Color('#737b4c'),earth=new T.Color('#7b745e');
  for(let i=0;i<p.count;i++){
    const radial=t=>t*(4540+Math.max(0,Math.abs(t)-.36)*38600);
    const x=radial(p.getX(i)),z=radial(p.getZ(i));
    const y=elevation(x,z);
    p.setXYZ(i,x,y,z);
    const d=Math.hypot(x,z);
    const c=ochre.clone().lerp(faded,noise(x*.003,z*.004)).lerp(fern,noise(x*.007,z*.008)*.73);
    c.lerp(earth,smooth(190,700,y)*.86);
    c.multiplyScalar(.79+.23*noise(x*.017,z*.017)+rng()*.091);
    if(d<2060)c.lerp(new T.Color('#777b53'),.27+.54*noise(x*.007,z*.008));
    if(y>4)c.lerp(new T.Color('#5b6770'),.14+.66*smooth(35,284,y));
    tints.push(c.r,c.g,c.b);
  }
  mesh.setAttribute('color',new T.Float32BufferAttribute(tints,3));mesh.computeVertexNormals();
  const arid=k.bitmap(512,512,c=>{
    const pix=c.createImageData(512,512);
    for(let i=0;i<512*512;i++){
      const x=i%512,y=i>>9;
      const L=148+noise(x/8,y/8)*47+noise(x/64,y/64)*37+rng()*47;
      pix.data.set([L,L,L-6,255],i*4);
    }
    c.putImageData(pix,0,0);
  });
  arid.wrapS=arid.wrapT=T.RepeatWrapping;arid.repeat.set(75,75);
  // A single-channel 16K-wide surface. Four independent 4K samples in one
  // atlas cost 64 MiB before mipmapping, rather than a 1 GiB RGBA square.
  const width=Math.min(16384,maxTextureSize),height=width/4;
  const bytes=new Uint8Array(width*height);
  const words=new Uint32Array(bytes.buffer);
  let state=981236717;
  for(let i=0;i<words.length;i++){
    state^=state<<13;state^=state>>>17;state^=state<<5;words[i]=state;
  }
  const gravel=new T.DataTexture(bytes,width,height,T.RedFormat);
  gravel.wrapT=gravel.wrapS=T.RepeatWrapping;
  gravel.minFilter=T.LinearMipmapLinearFilter;gravel.magFilter=T.LinearFilter;
  gravel.generateMipmaps=true;gravel.needsUpdate=true;
  document.body.dataset.terrain=width+'×'+height;
  const valley=new T.MeshStandardMaterial({vertexColors:true,map:arid,roughness:.89});
  valley.onBeforeCompile=s=>{
    s.vertexShader='varying vec2 soilXZ;\n'+s.vertexShader.replace('#include <project_vertex>',`
      soilXZ = position.xz;
      #include <project_vertex>
    `);
    s.uniforms.soilDetail={value:gravel};
    s.fragmentShader='uniform sampler2D soilDetail; varying vec2 soilXZ;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 p=soilXZ;
      float patchTint=texture2D(map,p*.00147).r;
      float scrub=texture2D(map,p*.00463).g;
      float trace=texture2D(map,p*.01682).r;
      float s=smoothstep(.48,.71,patchTint*.47+scrub*.41+trace*.12);
      float gravelEdge=smoothstep(.71,.95,trace*scrub*1.6);
      float blade=texture2D(soilDetail,p/vec2(655.36,163.84)).r-.5;
      float cut=texture2D(soilDetail,p/vec2(2048.,512.)+.13).r-.5;
      vec3 dry=mix(vec3(.69,.75,.73),vec3(1.32,1.14,1.03),s);
      dry=mix(dry,vec3(.86,.95,1.25),gravelEdge*.4);
      diffuseColor.rgb*=dry*(.88+trace*.23+blade*.35+cut*.24);
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      normal=normalize(normal+vec3(blade*.126,cut*.11,0.));
      roughnessFactor=clamp(roughnessFactor+cut*.18,.55,1.);
    `);
  };
  const terrain=new T.Mesh(mesh,valley);
  terrain.receiveShadow=true;scene.add(terrain);



  // Outlying warehouses and tree belts avoid the large, surveyed plateau.
  for(let i=0;i<320;i++){
    const x=rng()*4400-1910,z=rng()*3560-2130;
    if(x>-1860&&x<2310&&z>-1900&&z<1220)continue;
    const h=7+rng()*13;
    if(i%4===0){
      const hangar=['#a7a5a2','#c6bdab','#b7ad9c','#7e8489'][i%4];
      for(let j=0;j<(i%3)+1;j++){
        const X=x+21*j;
        const Y=elevation(X,z);
        const H=h*(.33+rng()*.71),d=12+rng()*17;
        box(X,Y+H/2-3,z,19,H+6,d,hangar);
        box(X,Y+H,z,19.5,.65,d+.51,'#d7cdb5');
        box(X,Y+H+1,z,3.8,1.6,6.35,'#9b9fa1');
      }
    }
    for(let j=0;j<19;j++){
      const X=x+(rng()-.5)*140,Z=z+(rng()-.5)*120;
      forest.grove(X,Z,5+rng()*14,elevation(X,Z));
    }
  }
  for(let i=0;i<139;i++){
    const x=rng()*2490-1030,z=rng()*1660-1320;
    if(x>-690&&x<1180&&z>-1840&&z<363||z>255||z>-10&&z<215||x<-720&&z<-440)continue;
    for(let j=0;j<7;j++){
      const X=x+(rng()-.5)*53,Z=z+(rng()-.5)*33;
      forest.grove(X,Z,5+rng()*9,elevation(X,Z));
    }
  }
  // Old field boundaries, irregular farm lanes and bare trails beyond the road.
  function trail(points,w=4,m='#b7a280'){
    let last;
    for(const [x,z] of points){
      if(last){
        const [u,v]=last,a=Math.atan2(z-v,x-u),d=Math.hypot(x-u,z-v);
        box((x+u)/2,-.192,(v+z)/2,d+1,.105,w,m,-a);
        for(let i=0;i<d/19;i++){
          const r=rng();
          if(rng()<.24)forest.grove(u+(x-u)*r+Math.sin(a)*8,v+(z-v)*r-Math.cos(a)*8,5+rng()*7,-.19);
        }
      }
      last=[x,z];
    }
  }
  // Valley retention system west of the industrial zone.
  for(const [x,z,w,d] of [[-1110,-885,216,149],[-905,-711,166,135],[-876,-952,157,240]]){
    slab(x,-.193,z,w,.135,d,19,'#aa936d');
    slab(x,-.124,z,w-9,.075,d-9,16,'#7c8470');
    slab(x,-.072,z,w-18,.078,d-18,11,'#465f5f');
    for(let i=0;i<21;i++)forest.grove(x+(rng()-.5)*w,z+.53*d+rng()*8,6+rng()*7,-.15);
  }
  trail([[-618,-579],[-782,-579],[-1033,-581],[-1247,-635],[-1270,-1103],[-618,-1105]]);
  trail([[-780,-583],[-780,-1105]]);
  trail([[-1018,-581],[-1018,-792],[-1259,-792]]);
  trail([[-1270,-1090],[-1552,-872],[-1648,-575]]);
  // Sagebrush and sparse cottonwoods are confined to undisturbed land.
  for(let i=0;i<2850;i++){
    const x=rng()*4000-1800,z=rng()*3000-1900;
    if(z>252&&z<395||z>380&&x>110||x>-683&&x<1160&&z<268&&z>-1770||
       x>1120&&x<1620&&z>-30||Math.abs(x-2050)<30||z>5&&z<180||
       x<-600&&z<-470&&z>-1144||x<-600&&z>-1780&&z<-1100&&x>-770)continue;
    const h=(i%14?1.1:4.2)*(1+1.24*rng());
    forest.grove(x,z,h,elevation(x,z));
  }
  // Alpha-tested blades appear only around a street-level observer.
  const blades=k.bitmap(128,128,c=>{
    for(let i=0;i<53;i++){
      const x=35+rng()*58;
      c.beginPath();c.moveTo(x,128);c.lineTo(x-3,128);c.lineTo(x+(rng()-.5)*71,4+rng()*88);
      c.fillStyle=i%3?'#ae9b64':'#8c8449';c.fill();
    }
  });
  const mat=new T.MeshLambertMaterial({map:blades,alphaTest:.5,side:T.DoubleSide});
  const proto=new T.PlaneGeometry(1,1);
  const patches=[];
  for(const [X,Z] of [[-860,211],[-1000,-140],[78,473],[152,527],[-399,518],[1376,-435],[1510,-910],[803,-1397],[-999,766]]){
    const patch=lib.batch();
    for(let j=0;j<590;j++){
      const x=X+155*(rng()-.5),z=Z+68*(rng()-.5),h=.22+.51*rng();
      patch.put(proto,x,elevation(x,z)+h*.38,z,h*1.9,h,1,mat,6.28*rng());
    }
    patch.group.visible=false;patches.push([X,Z,patch.group]);
  }
  return camera=>{for(const [x,z,g] of patches)g.visible=Math.hypot(camera.position.x-x,camera.position.y,camera.position.z-z)<300};
}

