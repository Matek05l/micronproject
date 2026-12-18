import * as T from 'three';

export async function makeLibrary(scene,hdr) {
  const logoImage = new Image(1308,492);
  logoImage.src = './assets/micron.svg';
  await logoImage.decode();
  const materials = new Map(), geometries = new Map(), sets = [], lit = [];
  const night = {value:0}, sky={value:hdr}, probe={value:null};
  const white = new T.MeshStandardMaterial({roughness:.81});
  const cube = new T.BoxGeometry(), plane = new T.PlaneGeometry();
  const up = new T.Vector3(0,1,0), dummy = new T.Object3D();
  const mat = (color,options={})=>{
    if(options.map) return new T.MeshStandardMaterial({color,...options});
    const key = color+JSON.stringify(options);
    if(!materials.has(key)) materials.set(key,new T.MeshStandardMaterial({color,...options}));
    return materials.get(key);
  };
  function glow(day,afterDark) {
    const key = 'glow'+day+afterDark;
    if(!materials.has(key)) {
      const m = new T.MeshBasicMaterial({color:day});
      materials.set(key,m); lit.push([m,new T.Color(day),new T.Color(afterDark)]);
    }
    return materials.get(key);
  }
  // General-purpose curtain wall. The procedural horizon and sky streaks
  // follow the reflected view direction, including on rounded corners.
  const glass = mat('#3177a3',{roughness:.23,metalness:.14});
  glass.onBeforeCompile = shader=>{
    shader.uniforms.night=night;
    shader.vertexShader='varying vec3 vWorld;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      vWorld = (vec4(mvPosition.xyz,1.)*viewMatrix).xyz; 
      vWorld += cameraPosition;
    `);
    shader.fragmentShader='uniform float night; varying vec3 vWorld;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 R = inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      float strip = sin(dot(vWorld.xz,vec2(.13,.19)) + R.x*7. - .09*vWorld.y) * .5 + .5;
      float horizon = smoothstep(-.4,.98,R.y*.5+vWorld.y*.042);
      vec3 sky = mix(vec3(.004,.023,.052),vec3(.096,.352,.58),horizon);
      sky *= .64 + .57*strip + .26*smoothstep(.83,1.,strip);
      vec3 V=abs(inverseTransformDirection(normal,viewMatrix));
      float east=smoothstep(.41,.72,V.x);
      float factory=step(15.,vWorld.x);
      float U=mix(vWorld.x/1.76,vWorld.z/1.76,east);
      float L=(vWorld.y-5.65)/3.8;
      if(factory>.5) {
        U=mix((vWorld.x-17.75)/1.5,(vWorld.z-5.35)/1.5,east);
        L=(vWorld.y-.45)/4.89;
      } else if(vWorld.x<-126.) {
        L=vWorld.y/4.42;
      }
      vec2 cell=floor(vec2(U,L));
      float rand = fract(sin(dot(cell,vec2(97.1,43.2)))*16432.417);
      float curtain=smoothstep(.01,.025,fract(U))*(1.-smoothstep(.974,1.,fract(U)));
      float inside=smoothstep(.04,.21,fract(L))*(1.-.48*step(.74,fract(L)));
      vec3 tint=(sky*.72 + outgoingLight*.245)*(.68+.54*rand)*(.82+.18*curtain);
      float streak = vWorld.x*.041-vWorld.y*.023+vWorld.z*.055+R.x*.64;
      tint+=smoothstep(.61,.73,fract(streak))*(1.-smoothstep(.73,.92,fract(streak)))*.052*vec3(.53,.87,1.);
      vec3 light=mix(vec3(.18,.45,.77),vec3(1.,.68,.30),smoothstep(.63,.67,rand));
      vec3 room=light*smoothstep(.31,.38,rand)*(.11+rand*.77)*(.51+.49*inside)*(.67+.33*curtain);
      float signage=0.;
      outgoingLight = mix(tint, .12*tint + room*(1.-signage), night);
      #include <opaque_fragment>
    `);
  };
  function bitmap(w,h,draw) {
    const canvas=document.createElement('canvas');
    canvas.width=w; canvas.height=h; draw(canvas.getContext('2d'),w,h);
    const tex=new T.CanvasTexture(canvas);
    tex.colorSpace=T.SRGBColorSpace; tex.anisotropy=8;
    return tex;
  }
  const aoTex=bitmap(128,128,(c,w,h)=>{
    const g=c.createRadialGradient(64,64,1,64,64,64);
    g.addColorStop(0,'#fff');g.addColorStop(.28,'#ffffffaa');g.addColorStop(.68,'#ffffff35');g.addColorStop(1,'#ffffff00');
    c.fillStyle=g;c.fillRect(0,0,w,h);
  });
  const soft = new Map();
  function geo(key,make) {
    if(!geometries.has(key))geometries.set(key,make());
    return geometries.get(key);
  }
  function batch(parent=scene,dynamic=false) {
    const group=new T.Group(); parent.add(group);
    const pools = new Map();
    sets.push({group,pools,dynamic});
    function put(geometry,x,y,z,w,h,d,color,ry=0,rx=0,rz=0){
      const m=color?.surface || (color?.isMaterial ? color : white);
      const key=geometry.id+':'+m.id;
      if(!pools.has(key))pools.set(key,{geometry,m,transforms:[],colors:[]});
      const pool=pools.get(key);
      dummy.position.set(x,y,z);
      dummy.scale.set(w,h,d);
      if(ry?.isQuaternion) dummy.quaternion.copy(ry);
      else dummy.rotation.set(rx,ry,rz,'YXZ');
      dummy.updateMatrix();
      pool.transforms.push(dummy.matrix.clone());
      if(color?.surface)pool.colors.push(color.tint); else if(m===white)pool.colors.push(new T.Color(color));
    }
    function box(x,y,z,w,h,d,color,ry,rx,rz){put(cube,x,y,z,w,h,d,color,ry,rx,rz)}
    function cyl(x,y,z,r,h,color,n=16,rt=r){
      const a=rt/r;
      const shape=geo('c'+n+':'+a,()=>new T.CylinderGeometry(a,1,1,n));
      put(shape,x,y,z,r,h,r,color);
    }
    function beam(a,b,r,color,n=8){
      const v=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a));
      const len=v.length(); if(len<.00001)return;
      const shape=geo('c'+n+':1',()=>new T.CylinderGeometry(1,1,1,n));
      put(shape,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,len,r,color,new T.Quaternion().setFromUnitVectors(up,v.normalize()));
    }
    function slab(x,y,z,w,h,d,r,color,ry=0) {
      r=Math.min(w*.5,d*.5,r);
      if(r<=.001){box(x,y,z,w,h,d,color,ry);return}
      const shape=geo('s'+[w,d,r],()=>{
        const s=new T.Shape(), a=w/2, b=d/2;
        s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.absarc(a-r,-b+r,r,-Math.PI/2,0);
        s.lineTo(a,b-r);s.absarc(a-r,b-r,r,0,Math.PI/2);
        s.lineTo(-a+r,b);s.absarc(-a+r,b-r,r,Math.PI/2,Math.PI);
        s.lineTo(-a,-b+r);s.absarc(-a+r,-b+r,r,Math.PI,1.5*Math.PI);
        return new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false,curveSegments:5}).translate(0,0,-.5).rotateX(-Math.PI/2);
      });
      put(shape,x,y,z,1,h,1,color,ry);
    }
    function shade(x,z,w,d,y=.025,opacity=.35,ry=0){
      const key=Math.round(opacity*32);
      if(!soft.has(key))soft.set(key,new T.MeshBasicMaterial({map:aoTex,color:'#112939',opacity:key/32,transparent:true,depthWrite:false}));
      put(plane,x,y,z,w,d,1,soft.get(key),ry,-Math.PI/2);
    }
    function panel(key,x,y,z,w,h,ry,texture){
      if(!materials.has(key)){
        const luminous=key==='logofalse'||key.startsWith('RESEARCH LAB,')||key.startsWith('FAB 01,');
        const m=new T.MeshBasicMaterial({map:texture(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
        if(luminous){
          m.map=bitmap(m.map.image.width,m.map.image.height,(c,W,H)=>{
            c.drawImage(m.map.image,0,0,W,H);
            c.globalCompositeOperation='source-in';c.fillStyle='#ffffff';c.fillRect(0,0,W,H);
          });
          const start=new T.Color(key==='logofalse'?'#0956c6':'#094c98');
          m.color.copy(start);
          lit.push([m,start,new T.Color('#bfe7ff')]);
        }
        materials.set(key,m);
      }
      put(plane,x,y,z,w,h,1,materials.get(key),ry);
    }
    function logo(x,y,z,w,ry=0,light=false){
      panel('logo'+light,x,y,z,w,w*82/218,ry,()=>bitmap(1308,492,(c,w,h)=>{
        c.drawImage(logoImage,0,0,w,h);
        if(light){c.globalCompositeOperation='source-in';c.fillStyle='#fff';c.fillRect(0,0,w,h)}
      }));
    }
    function sign(text,x,y,z,w,h,fg,bg,ry=0){
      const a=w/h;
      panel([text,fg,bg,a].join(','),x,y,z,w,h,ry,()=>bitmap(Math.min(2048,Math.round(a*160)),160,(c,W,H)=>{
        if(bg){c.fillStyle=bg;c.fillRect(0,0,W,H)}
        c.fillStyle=fg;c.font='bold 119px Arial';c.textAlign='center';c.textBaseline='middle';
        c.fillText(text,W/2,H*.54,W*.94);
      }));
    }
    function person(x,y,z,s=1,ry=0) {
      const v=Math.abs(Math.floor(177.19*x+77.49*z));
      const top=['#d9d7c6','#293b54','#ae582e','#465364','#478288','#8d403a','#7f898d','#355f89'][v%8];
      const trousers=['#202a39','#465466','#353839','#695748'][v%4];
      const skin=['#d29e7b','#bd8463','#e5b394','#784b34'][(v>>2)%4];
      const hair=['#382c21','#2a221e','#7c5235','#996843'][(v>>3)%4];
      const shape=geo('human',()=>new T.SphereGeometry(1,8,6));
      const pos=(u,h,d)=>[x+s*(Math.cos(ry)*u+Math.sin(ry)*d),y+s*h,z+s*(Math.cos(ry)*d-Math.sin(ry)*u)];
      const ball=(u,h,d,a,b,c,m)=>put(shape,...pos(u,h,d),s*a,s*b,s*c,m,ry);
      const stride=v%3===0?.146:.032;
      shade(x,z,1.42*s,1.18*s,y+.025,.56);
      for(const j of [-1,1]){
        const hip=pos(.099*j,.915,0),knee=pos(.117*j,.512,.075+stride*.52*j),foot=pos(.13*j,.081,stride*j);
        beam(hip,knee,.089*s,trousers,7);
        beam(knee,foot,.068*s,trousers,7);
        ball(.136*j,.065,stride*j+.054,.073,.064,.148,v%3?'#17222a':'#d5d4cb');
        const elbow=pos(.24*j,1.177,-.06-stride*j*.34);
        beam(pos(.166*j,1.40,0),elbow,.072*s,top,7);
        beam(elbow,pos(.212*j,.966,.06-stride*j*.78),.053*s,top,7);
        ball(.21*j,.924,.073-stride*j*.78,.048,.077,.046,skin);
      }
      ball(0,.91,-.017,.19,.153,.127,trousers);
      ball(0,1.14,0,.185,.294,.13,top);
      ball(0,1.346,0,.235,.133,.137,top);
      cyl(x,y+s*1.47,z,s*.077,s*.15,skin,8);
      ball(0,1.62,.019,.115,.149,.13,skin);
      ball(0,1.709,-.009,.122,.091,.132,hair);
      ball(0,1.639,-.076,.12,.099,.075,hair);
      if(v%3===0)ball(0,1.517,-.129,.105,.174,.059,hair);
      if(v%4===0)ball(0,1.22,-.146,.146,.214,.094,'#26343d');
    }
    return {night,sky,probe,group,box,cyl,slab,beam,mat,glow,glass,shade,logo,sign,person,put,bitmap,batch:()=>batch(group,true),branch:()=>batch(group,false)};
  }
  function finish(){
    for(const {group,pools,dynamic} of sets){
      for(const {geometry,m,transforms,colors} of pools.values()){
        const mesh=new T.InstancedMesh(geometry,m,transforms.length);
        transforms.forEach((v,i)=>mesh.setMatrixAt(i,v));
        colors.forEach((c,i)=>mesh.setColorAt(i,c));
        mesh.instanceMatrix.needsUpdate=true;
        if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
        mesh.castShadow=!dynamic&&!m.transparent&&!m.isMeshBasicMaterial;
        mesh.receiveShadow=!m.isMeshBasicMaterial;
        mesh.computeBoundingSphere();group.add(mesh);
      }
      pools.clear();
    }
  }
  function setTime(t){night.value=t; for(const [m,a,b] of lit)m.color.lerpColors(a,b,t)}
  return {batch,finish,setTime,night,probe};
}
