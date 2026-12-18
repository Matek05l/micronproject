import * as T from 'three';

// Modern Plaza. Metres in the strip between the transit street and the highway.
// Each site includes the entire podium. The five narrow towers keep the old
// office visible on the axis through the western square.
const sites = [
  // x, z, podium width, depth, crown
  [-155,205,80,58,136], [4,210,76,58,172], [118,205,84,62,244],
  [216,214,78,58,188], [329,205,77,58,108]
];
const PI=Math.PI, quarter=PI*.5;
const ivory='#e3ded2', alabaster='#e6e8e5', pewter='#92a2a7', graphite='#34424c',
  bronze='#ac8064', brass='#d7bd93', oak='#ad7951', shadow='#243943', slate='#495863';

// Pack the curved glazing and slab edges into three indexed meshes. Positions
// are in site coordinates. UV.x counts individual façade bays along a section.
function fabric(){
  const pos=[],tint=[],idx=[],uv=[];
  const palette=new Map();
  function add(p,color,u=0){
    if(!palette.has(color))palette.set(color,new T.Color(color));
    const c=palette.get(color);
    pos.push(...p);tint.push(c.r,c.g,c.b);uv.push(u,p[1]*.25);
  }
  function quad(a,b,c,d,color,i=0){
    const j=pos.length/3;
    add(a,color,i);add(b,color,i+1);add(c,color,i+1);add(d,color,i);
    idx.push(j,j+1,j+2,j,j+2,j+3);
  }
  function cap(ring,color){
    const j=pos.length/3;
    ring.forEach(p=>add(p,color));
    for(let i=1;i<ring.length-1;i++)idx.push(j,j+i,j+i+1);
  }
  function join(a,b,color){
    for(let i=0;i<a.length;i++){
      const n=(i+1)%a.length;
      quad(a[i],a[n],b[n],b[i],color,i);
    }
  }
  function finish(k,m){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(tint,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();
    k.put(g,0,0,0,1,1,1,m);
  }
  return {quad,cap,join,finish};
}

// Ray/box intersection with the neighbouring towers gives the water and the
// glass a coherent local skyline without a scene render per moving camera.
const reflectedCity=`
  uniform sampler2D plazaSky;
  uniform float plazaNight;
  varying vec3 plazaP;
  varying vec2 plazaGrid;
  float plazaHash(vec2 p){
    vec3 n=fract(p.xyx*vec3(.113,.117,.091));
    n+=dot(n,n.yzx+31.7);
    return fract((n.x+n.y)*n.z);
  }
  float facadeHit(vec3 pos,vec3 invRay,vec3 centre,vec3 halfSize){
    vec3 a=(centre-pos)*invRay;
    vec3 b=halfSize*abs(invRay);
    vec3 l=a-b,h=a+b;
    float start=max(l.x,max(l.y,l.z));
    float stop=min(h.x,min(h.y,h.z));
    return start>3.0 && stop>start?start:3500.;
  }
  vec3 skyline(vec3 p,vec3 r){
    vec3 cloud=texture2D(plazaSky,equirectUv(normalize(vec3(r.x,.078+abs(r.y)*1.48,r.z)))).rgb;
    cloud=1.42*cloud/(1.+cloud);
    vec3 sky=mix(vec3(.64,.74,.83),cloud,smoothstep(.02,.24,r.y));
    vec3 ground=mix(vec3(.083,.137,.134),vec3(.26,.32,.32),smoothstep(-.8,-.04,r.y));
    sky=mix(ground,sky,smoothstep(-.14,.11,r.y));
    vec3 invRay=sign(r)/max(abs(r),vec3(.00001));
    float d=facadeHit(p,invRay,vec3(-78.,100.,-10.),vec3(26.,100.,20.));
    d=min(d,facadeHit(p,invRay,vec3(-155.,68.,205.),vec3(25.,68.,20.)));
    d=min(d,facadeHit(p,invRay,vec3(4.,86.,210.),vec3(21.,86.,20.)));
    d=min(d,facadeHit(p,invRay,vec3(118.,118.,205.),vec3(25.,118.,20.)));
    d=min(d,facadeHit(p,invRay,vec3(216.,92.,214.),vec3(24.,92.,19.)));
    d=min(d,facadeHit(p,invRay,vec3(329.,54.,205.),vec3(21.,54.,17.)));
    if(d<1000.){
      vec3 hit=p+r*d;
      float breaks=step(.16,fract(hit.y*.25));
      float lamps=plazaHash(floor(vec2((hit.x+hit.z)*.18,hit.y*.25)));
      vec3 glass=vec3(.047,.11,.152)+cloud*vec3(.072,.144,.20);
      sky=glass*(.7+.3*breaks)+vec3(1.,.79,.49)*plazaNight*step(.61,lamps)*breaks;
    }
    return sky;
  }
`;
function optical(k,water=false){
  const m=new T.MeshStandardMaterial({color:water?'#3e8385':'#84abb9',roughness:water?.21:.16,
    vertexColors:!water,metalness:.18,envMapIntensity:1.55});
  m.customProgramCacheKey=()=>water?'plaza-fountain':'plaza-office';
  m.onBeforeCompile=s=>{
    s.uniforms.plazaSky=k.sky;s.uniforms.plazaNight=k.night;
    s.vertexShader='varying vec3 plazaP; varying vec2 plazaGrid;\n'+s.vertexShader.replace(
      '#include <project_vertex>',`
      #include <project_vertex>
      plazaP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
      plazaGrid=uv;
    `);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+reflectedCity).replace('#include <opaque_fragment>',water?`
      vec2 pp=plazaP.xz;
      float rip=sin(pp.x*1.35+pp.y*7.31+sin(pp.x*4.52))*.65+sin(pp.y*15.51-pp.x*.87)*.35;
      vec3 pView=normalize(cameraPosition-plazaP);
      vec3 pNormal=normalize(vec3(.019*sin(pp.x*4.+pp.y*6.),1.,.032*rip));
      vec3 pSky=skyline(plazaP,reflect(-pView,pNormal));
      float edge=pow(1.-clamp(dot(pView,pNormal),0.,1.),4.);
      vec3 deep=mix(vec3(.024,.158,.178),vec3(.006,.045,.066),plazaNight);
      vec3 wave=pSky*(1.-plazaNight*.57);
      outgoingLight=mix(deep,wave,.18+.78*edge)+.24*outgoingLight+.013*rip;
      #include <opaque_fragment>
    `:`
      vec3 pNorm=inverseTransformDirection(normal,viewMatrix);
      vec3 pView=normalize(cameraPosition-plazaP);
      vec3 axis=normalize(vec3(pNorm.z,0.,-pNorm.x));
      vec2 grid=plazaGrid;
      vec2 pane=fract(grid);
      vec2 id=floor(grid);
      float jitter=plazaHash(id);
      float room=plazaHash(floor(grid/vec2(3.,1.))+vec2(32.,-11.));
      vec3 warped=pNorm+axis*((jitter-.5)*.019+(pane.x-.5)*.012);
      warped.y+=(pane.y-.5)*.018+(room-.5)*.011;
      vec3 reflection=reflect(-pView,normalize(warped));
      vec3 city=skyline(plazaP,reflection);
      float angleV=clamp(dot(pView,pNorm),.01,1.);
      float fr=pow(1.-angleV,4.);
      vec2 grad=min(fwidth(plazaGrid),vec2(1.));
      float frame=(1.-smoothstep(.008,.025+grad.x,min(pane.x,1.-pane.x)))*min(1.,.06/(.0001+grad.x));
      float spandrel=1.-smoothstep(.13,.185+grad.y*.32,pane.y);
      float blinds=step(.7,room)*step(1.-fract(room*9.5)*.75,pane.y);
      vec2 uv0=vec2(mod(grid.x,3.)*1.63,pane.y*4.);
      vec2 slope=vec2(dot(pView,axis),pView.y)/max(angleV,.11);
      vec2 wallHit=mix(vec2(4.89,4.)-uv0,uv0,step(vec2(0.),slope))/max(abs(slope),vec2(.001));
      float depth=min(6.,min(wallHit.x,wallHit.y));
      vec2 inner=uv0-slope*depth;
      float ceiling=step(3.95,inner.y);
      float lights=ceiling*step(.86,fract(depth*.59+.1))*step(.35,inner.x)*step(inner.x,4.4);
      float wall=1.-smoothstep(.016,.09,abs(sin(inner.x*1.286)));
      float runoff=(.55+.45*sin(pane.x*62.))*(1.-smoothstep(.0,.56,pane.y))*smoothstep(.37,.49,abs(pane.x-.5));
      vec3 mirror=city*vColor.rgb*(.62+.49*fr)*(.81+.31*jitter);
      vec3 office=mix(vec3(.037,.068,.093)*(.58+room*.44),vec3(.215,.237,.247),.73*blinds);
      office+=vec3(.16,.15,.115)*lights;
      float reveal=(1.-.44*wall)*(1.-fr);
      vec3 day=mirror+office*reveal+.119*outgoingLight;
      day*=(1.-.33*spandrel)*(1.-.45*frame)*(1.-.15*runoff);
      vec3 lit=mix(vec3(.39,.66,.85),vec3(1.,.70,.41),step(.28,jitter));
      float power=step(.5,room)*(.15+.72*fract(room*13.));
      vec3 dusk=vec3(.003,.011,.022)+.11*mirror+lit*power*reveal*(.56+.4*ceiling+lights)*(1.-.54*blinds);
      outgoingLight=mix(day,dusk*(1.-.79*spandrel)*(1.-.66*frame),plazaNight);
      #include <opaque_fragment>
    `);
  };
  return m;
}

// The same number of bays at the top and bottom keeps a continuous glazed
// skin on the tapering tower, including around all four curved corners.
function outline(w,d,r){
  const a=w/2-r,b=d/2-r,points=[];
  const size=(q)=>Math.max(1,Math.round(q/1.76));
  for(let f=0;f<4;f++){
    const u=f*quarter, v=u+quarter;
    const c=Math.cos(u),s=Math.sin(u);
    const x=(f===0||f===1)?a:-a,z=(f===0||f===3)?b:-b;
    const L=2*(f%2?b:a),n=size(L);
    for(let i=0;i<n;i++)points.push([x+r*s-(1-i/n)*L*c,z+r*c+(1-i/n)*L*s,s,c]);
    const q=size(quarter*r);
    for(let i=0;i<q;i++){
      const t=u+(v-u)*i/q,X=Math.sin(t),Z=Math.cos(t);
      points.push([x+r*X,z+r*Z,X,Z]);
    }
  }
  return points;
}

export function makePlaza(k) {
  const {box:B,beam,cyl,shade,tree,bush,person,sign,glow,lamp,spill,grass,walkway,put}=k;
  const wall=fabric(),trim=fabric(),edge=fabric();
  const white=glow('#d6dfe1','#fff1ce'),warm=glow('#e2ccad','#ffd784'),beacon=glow('#dc542d','#ff3c23');
  const handrail=k.mat('#82a4ad',{metalness:.21,roughness:.16,transparent:true,opacity:.45,depthWrite:false,side:T.DoubleSide});
  let seed=38127;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const local=(x,z,a)=>(u,y,v,w,h,d,m)=>B(x+u*Math.cos(a)+v*Math.sin(a),y,z-u*Math.sin(a)+v*Math.cos(a),w,h,d,m,a);
  const flat=(x,z,w,d,y,m)=>B(x,y-.15,z,w,.3,d,m);
  function bushBed(x,z,y,w,d,n=0){
    B(x,y+.22,z,w,.44,d,ivory);
    B(x,y+.461,z,w-.25,.048,d-.25,grass);
    const N=Math.floor(Math.max(w,d)/1.77);
    for(let i=0;i<N;i++){
      const t=(i+.5)/N-.5;
      bush(x+(w>d?w*t:rnd()-.5),z+(w>d?rnd()-.5:d*t),.7+.51*rnd(),y+.48);
    }
    for(let i=0;i<n;i++){
      const t=(i+.5)/n-.5;
      tree(x+(w>d?w*t:0),z+(w>d?0:d*t),3.7+rnd()*2.2,1,y+.48);
    }
  }
  function balcony(x,z,y,w,a=0){
    const b=local(x,z,a);
    b(0,y+.61,0,w,1.22,.095,handrail);
    b(0,y+1.23,0,w,.117,.15,pewter);
    const n=Math.ceil(w/2.5);
    for(let i=0;i<=n;i++)b(w*(i/n-.5),y+.61,0,.066,1.22,.133,slate);
  }
  function plant(x,z,y,w=15){
    B(x,y+2.6,z,w,5.2,14,'#939c9e');
    B(x,y+5.25,z,w+.32,.37,14.4,ivory);
    B(x,y+2.8,z+7,w-2,3.8,.24,graphite);
    for(let i=0;i<8;i++)B(x,y+1.3+.46*i,z+7.13,w-2,.16,.41,pewter);
    for(const s of [-1,1])for(const u of [-1,1]){
      const X=x+u*w*.22,Z=z+s*3;
      cyl(X,y+5.57,Z,2.38,.29,alabaster,16);
      cyl(X,y+5.71,Z,2.17,.23,graphite,16);
      for(let j=0;j<4;j++)B(X,y+5.85,Z,4.26,.051,.23,pewter,j*quarter*.5);
    }
    for(const s of [-1,1])for(let i=0;i<3;i++){
      const X=x+s*(w/2+3.46),Z=z+5.3*(i-1);
      B(X,y+1.07,Z,4,2.14,4.39,'#b0b4b1');B(X,y+2.21,Z,4.21,.19,4.59,ivory);
      cyl(X,y+2.32,Z,1.51,.14,slate,12);
    }
  }
  function podium(id){
    const [x,z,w,d]=sites[id],W=w-5.8,D=d-5.8;
    const c=id%2?brass:ivory;
    shade(x,z,w+23,d+27,.12,.43);
    for(const y of [.23,6,11.67]){
      B(x,y,z,w,.41,d,c);
      B(x,y-.18,z,w+.04,.14,d+.04,graphite);
      if(y>3)B(x,y-.31,z,w-.24,.11,d-.24,warm);
    }
    B(x,11.927,z,w-.83,.146,d-.83,walkway);
    B(x,5.9,z,W-8,11.6,D-8,'#2d393f');
    for(let f=0;f<4;f++){
      const a=f*quarter,b=local(x,z,a),span=f%2?D:W,v=(f%2?W:D)/2;
      const n=Math.ceil(span/2.1);
      const point=(u,y)=>[x+u*Math.cos(a)+v*Math.sin(a),y,z-u*Math.sin(a)+v*Math.cos(a)];
      for(let i=0;i<n;i++){
        const l=span*(i/n-.5),r=l+span/n;
        wall.quad(point(l,.36),point(r,.36),point(r,11.74),point(l,11.74),'#8faebc',i);
        b(l,6.04,v+.064,.089,11.44,.15,pewter);
        if(i%4===0&&(f%2||Math.abs(l)>7.1)){
          b(l,5.83,v+1.73,.54,11.34,.59,c);
          b(l,.78,v+1.73,.57,.72,.61,graphite);
        }
        if(Math.abs(l)>span*.32&&f%2===0){
          for(let t=0;t<3;t++)b(l+.68*t,6,v+.59,.19,11.24,.94,bronze);
        }
      }
      if(f%2===0){
        for(const u of [-4.3,0,4.3]){
          b(u,2.37,v+.38,4.26,4.11,.75,graphite);
          b(u,2.37,v+.81,3.95,3.89,.092,k.glass);
          b(u,2.37,v+.98,.082,3.96,.14,ivory);
          b(u,1.58,v+.98,3.9,.091,.11,ivory);
        }
        b(0,5.1,v+4,23.5,.256,8.35,handrail);
        b(0,4.96,v+8.23,23.58,.44,.28,c);
        b(0,4.69,v+8.23,23.5,.11,.15,white);
        for(let i=-6;i<=6;i++)b(i*1.9,4.98,v+4,.129,.31,8.3,graphite);
        for(const u of [-10.3,10.3])b(u,2.5,v+6.46,.21,4.8,.22,graphite);
        b(0,.325,v+2,18,.24,4,ivory);b(0,.22,v+4.4,18,.18,.82,c);
        spill(x,.16,z+Math.cos(a)*(v+6.5),19,9);
      }
    }
    for(const s of [-1,1]){
      balcony(x,z+s*(d/2-.84),12,w-1.6);
      balcony(x+s*(w/2-.84),z,12,d-1.6,quarter);
      for(const q of [-1,1]){
        bushBed(x+s*(w/2-3.46),z+q*(d/2-11.8),12,2.94,15.56,2);
        bushBed(x+s*(w/2-14.58),z+q*(d/2-2.28),12,18.3,2.22,1);
      }
    }
    for(const u of [-1,1])for(const v of [-1,1]){
      const p=x+u*(w*.5-8),q=z+v*(d*.5-7.9);
      B(p,12.55,q,4.5,1.1,.94,oak);
      B(p,12.36,q-v,4.44,.72,1.12,ivory);
    }
    for(let j=0;j<3;j++)person(x-7+2.73*j,.105,z+d/2+7.1+j*.54,.96+.07*rnd(),j*2);
  }


  // Assemble an envelope between two floor plates. Only the central tower
  // twists, with a continuous 36 degree sweep around its core.
  function shaft(id,x,z,base,top,w,d,r,glass,style,crown=true){
    const path=outline(w,d,r);
    const twist=id===2;
    const ring=(y,offset=0)=>{
      const s=twist?(y-12)/212:0;
      const theta=.628*s-.112, c=twist?Math.cos(theta):1,t=twist?Math.sin(theta):0;
      const a=1-.18*s;
      return path.map(([u,v,n,m])=>{
        const X=u*a+n*offset,Z=v*a+m*offset;
        return [x+c*X+t*Z,y,z-t*X+c*Z];
      });
    };
    const fascia=(y,depth,width,col,light=false)=>{
      const low=ring(y-depth,width),high=ring(y,width);
      trim.join(low,high,col);
      trim.join(high,ring(y,-.2),alabaster);
      trim.join(ring(y-depth,-.2),low,pewter);
      if(light)edge.join(ring(y-depth-.129,width-.06),ring(y-depth,width-.06),ivory);
    };
    const roof=top-(crown?(twist?20:8):0);
    if(twist){
      for(let y=base;y<roof;y+=4){
        const lo=ring(y),hi=ring(y+4);
        wall.join(lo,hi,glass);
        const strong=(y+4)%40===0;
        fascia(y+4,strong?.68:.237,strong?.74:.39,strong?ivory:pewter,strong);
        // Fins along the corners follow the turning floor plates.
        const lower=ring(y,.36),upper=ring(y+4,.36);
        for(let i=0;i<lo.length;i+=6)trim.quad(lo[i],lower[i],upper[i],hi[i],alabaster);
      }
    }else{
      wall.join(ring(base),ring(roof),glass);
      const h=roof-base;
      for(let i=0;i<path.length;i++){
        const [u,v,n,m]=path[i],a=Math.atan2(n,m);
        const tangent=(style==='east'?i%4===0:i%3===0);
        const accent=style==='west'?bronze:style==='garden'?brass:style==='east'?alabaster:pewter;
        B(x+u+.067*n,base+h/2,z+v+.067*m,.083,h,.161,pewter,a);
        if(tangent){
          const width=style==='west'?.32:.19;
          B(x+u+.381*n,base+h/2,z+v+.381*m,width,h,.84,accent,a);
        }
      }
      for(let y=base+4;y<=roof;y+=4){
        if(y===roof)fascia(y,.58,.82,ivory,true);
        else if(style==='oval')fascia(y,.43,.98,ivory,y%24===0);
        else if(style==='garden'&&y%12===0)fascia(y,.39,.69,brass);
        else if(style==='west'&&y%8===0)fascia(y,.29,.45,pewter);
        else if(style==='east'&&y%40===0)fascia(y,.63,.94,graphite,true);
      }
    }
    trim.cap(ring(roof,-.012),crown?'#92999b':'#c3c4b8');
    if(!crown)return;
    const highX=Math.max(...ring(roof,.17).map(p=>p[0]));
    const edgeHeight=(p)=>twist?top-(highX-p[0])*.291:top;
    const upper=(offset,dh)=>ring(roof,offset).map(p=>[p[0],edgeHeight(p)+dh,p[2]]);
    wall.join(ring(roof),upper(0,0),'#a2bfcd');
    trim.join(upper(-.46,0),ring(roof,-.46),slate);
    trim.join(upper(.17,0),upper(-.46,0),ivory);
    trim.join(upper(.17,-.35),upper(.17,0),alabaster);
    edge.join(upper(.13,-.58),upper(.13,-.35),ivory);
    const frame=ring(roof,.14);
    for(let i=0;i<frame.length;i+=2){
      const p=frame[i],height=edgeHeight(p)-roof;
      const n=path[i],angle=Math.atan2(n[2],n[3])+(twist?.516:0);
      B(p[0],roof+height*.5,p[2],.145,height,.31,style==='west'?brass:pewter,angle);
      if(i%24===0)cyl(p[0],roof+height-.28,p[2],.17,.23,beacon,8);
    }
    plant(x,z,roof,id===3?10:14);
  }
  sites.forEach((v,i)=>podium(i));
  // A pair of terraced office blocks flanks the pedestrian connection.
  shaft(0,-155,205,12,136,51,43,9,'#a6b0bd','west');
  shaft(1,4,210,12,84,53,43,4,'#7baeb7','garden',false);
  shaft(1,7,209,84,132,44,37,4,'#7baeb7','garden',false);
  shaft(1,10,208,132,172,34,32,4,'#7baeb7','garden');
  for(const [x,z,y,w] of [[-19,210,84,37],[-11,209,132,31]]){
    balcony(x-2.85,z,y,w,quarter);
    for(const s of [-1,1]){
      bushBed(x-.15,z+s*w*.25,y,2.4,w*.42,2);
      balcony(x+.4,z+s*w*.5,y,6.36);
    }
  }
  // C. Brushed aluminium over a continuous helical curtain wall.
  shaft(2,118,205,12,244,62,44,14,'#72b0cf','twist');
  // D. Two offset leaves, the lower one carries a private garden.
  shaft(3,205,214,12,188,30,40,2.5,'#8eacbf','east');
  shaft(3,232,214,12,144,24,36,3.8,'#a0b7bc','east',false);
  for(const s of [-1,1]){
    bushBed(231,214+14.2*s,144,16,2.24,2);
    balcony(231,214+s*16.36,144,20);
  }
  balcony(242.14,214,144,28,quarter);
  B(222.51,145.9,214,5.61,3.8,8,graphite);
  B(222.51,147.98,214,6.08,.38,8.3,alabaster);
  // E. Rounded hotel with projecting horizontal sunshades.
  shaft(4,329,205,12,108,49,39,18.3,'#9bafae','oval');

  // Two-storey glazed bridge with a planted promenade at 84 metres.
  const linkX=168,linkZ=211,span=51;
  B(linkX,75.61,linkZ,span,.86,11.42,graphite);
  B(linkX,83.8,linkZ,span,.55,11.44,ivory);
  B(linkX,80.03,linkZ,span,.29,10.48,pewter);
  for(const s of [-1,1]){
    const z=linkZ+s*5;
    B(linkX,80,z,span,7.77,.16,handrail);
    B(linkX,75.26,z+s*.46,span,.124,.21,warm);
    B(linkX,83.39,z+s*.24,span,.1,.17,white);
    for(let i=0;i<24;i++){
      const x=linkX+(i/24-.5)*span;
      B(x,79.8,z,.093,7.83,.21,graphite);
      if(i%3===0){
        const y=i%2?76:83.72;
        beam([x,y,z+s*.23],[x+span/8,159.72-y,z+s*.23],.223,ivory);
      }
      B(x,83.27,z-s*1.35,1.66,.08,.23,warm);
    }
    balcony(linkX,z,84.07,span);
    for(let i=-1;i<=1;i++)bushBed(linkX+11*i,z-s*1.38,84.08,9,1.46,1);
  }
  for(const x of [155,156.1,172,175,182])person(x,84.08,211+rnd(),.95,6*rnd());

  // Fluted stone stairs, parallel pedestrian routes and the south water gardens.
  flat(85.5,222.5,587,125,.028,grass);
  flat(85.5,162.6,587,5.2,.09,walkway);
  flat(85.5,248.5,587,12,.098,walkway);
  flat(85.5,277.6,587,5.3,.092,walkway);
  for(const x of [-203,-69,62,170,274,374]){
    flat(x,220,9.3,120,.094,walkway);
  }
  for(const [x,z,w,d] of sites){
    flat(x,z,w+14,d+16,.104,walkway);
    flat(x,171,w-7,17,.087,walkway);
    flat(x,244,w+4,18,.103,walkway);
    for(const s of [-1,1]){
      const X=x+s*(w*.5-7.3);
      bushBed(X,168.4,.09,14.4,2.91,2);
      bushBed(X,z+d/2+3.46,.11,11.4,2.32,1);
      B(X,.54,z+d/2+5.23,9.53,.67,.91,ivory);
      B(X,.939,z+d/2+5.23,9.76,.14,1.04,oak);
    }
  }
  for(const [x,w] of [[-69,70],[59,36],[168.5,17],[274,36]]){
    flat(x,222,w,114,.107,walkway);
    if(x===168.5)continue;
    for(const s of [-1,1]){
      const X=x+s*(w/2-5.3);
      for(const z of [178,201,224]){
        if(x===59&&z===224)continue;
        bushBed(X,z,.106,4.76,14.76,2);
        B(X-s*2.85,.277,z,.74,.36,9.92,ivory);
        B(X-s*2.85,.514,z,.83,.116,9.99,oak);
        lamp(X-s*2.65,z+7.86,s*quarter,5.4);
      }
    }
  }
  // Service bollards and recessed granite drainage bands at each entry.
  for(const X of [-69,62,170,274]){
    for(let i=-3;i<=3;i++){
      if(!i)continue;
      cyl(X+i*1.84,.548,162,.114,.91,graphite,8);
      cyl(X+i*1.84,.928,162,.131,.078,white,8);
    }
    for(const s of [-1,1])flat(X+s*5.87,205,.19,80,.126,pewter);
  }
  for(let i=0;i<54;i++){
    const x=-201+10.78*i;
    if([-69,62,170,274].some(u=>Math.abs(u-x)<13))continue;
    tree(x,281.6,rnd()*3+5,1,.028);
    if(i%2===0)lamp(x,275.67,0,5.8);
  }
  for(const x of [-185,-172,-140,-126,-106,-88,-48,-25,0,23,36,90,130,148,190,204,238,247,297,315,346,363]){
    if(x>=21&&x<=104)continue;
    tree(x,261.19,7+rnd()*3,0,.03);
    for(let i=-2;i<=2;i++)bush(x+1.3*i,264.5+rnd()*.88,.87+rnd()*.44,.03);
    if(x%2===0)lamp(x,253.88,PI,6.2);
  }
  for(const x of [-69,274]){
    // Short pergolas flank the two secondary gardens.
    for(const s of [-1,1]){
      const X=x+s*(x<0?16:9);
      for(const u of [-2,2])for(const v of [-10,0,10])B(X+u,2.28,204+v,.23,4.33,.23,graphite);
      for(const t of [-2,2])B(X+t,4.42,204,.29,.37,23.13,graphite);
      for(let j=0;j<28;j++)B(X,4.743,193.2+j*.8,6.41,.295,.154,oak);
      for(const v of [-7,6]){
        B(X,.282,204+v,1.45,.36,5.31,ivory);
        B(X,.54,204+v,1.51,.15,5.45,oak);
      }
    }
  }
  const water=optical(k,true);
  function pool(x,z,w,d){
    flat(x,z,w+1.74,d+1.74,.309,slate);
    flat(x,z,w,d,.332,water);
    for(const s of [-1,1]){
      flat(x+s*(w*.5+.52),z,1,d+2,.469,ivory);
      flat(x,z+s*(d*.5+.52),w,1,.469,ivory);
      B(x,.447,z+s*(d*.5+1.049),w,.064,.089,white);
    }
    shade(x,z,w*1.41,d*1.55,.137,.37);
  }
  pool(62,266,77,12.7);
  pool(168.5,207,8.6,58);
  for(const s of [-1,1])for(let i=0;i<6;i++){
    const x=62+s*(15.9+i*3.67);
    const y=1.44+Math.sin((i+1)*PI/7)*1.7;
    cyl(x,y*.5+.34,266,.077,y,'#bde6eb',7,.05);
    cyl(x,.414,266,.47,.13,white,12);
    cyl(x,.36,266,1.16,.031,'#89b7bc',20);
  }
  // Sandstone name wall on the water's edge, with backlit reveals.
  B(62,1.69,270.12,26.8,2.72,1.66,graphite);
  B(62,3.106,270.12,27.14,.161,1.87,brass);
  B(62,.63,271.01,26.82,.095,.15,warm);
  sign('M O D E R N   P L A Z A',62,1.822,270.987,24.14,2.04,'#f8f2e6',null);
  sign('MODERN PLAZA',118,8.64,233.32,24.45,3.53,'#f6efe1','#263f4c');
  for(const x of [47,77])spill(x,.13,274,13,9);

  // A folded ribbon in brushed bronze marks the central fountain court.
  const art=new T.TorusKnotGeometry(4.44,1.11,142,12,2,3);
  art.rotateX(.13);
  art.computeBoundingBox();
  cyl(62,.41,230,8.65,.62,slate,52);
  cyl(62,.74,230,8.52,.12,ivory,52);
  put(art,62,.79-art.boundingBox.min.y,230,1,1,1,k.mat('#d69358',{metalness:.64,roughness:.27,envMapIntensity:1.55}),-.2);
  for(let i=0;i<15;i++){
    const a=2*PI*i/15;
    cyl(62+7.68*Math.cos(a),.842,230+7.68*Math.sin(a),.19,.063,warm,8);
  }
  for(const [x,z] of [[47,223],[52,231],[59,243],[62,242],[69,241],[75,230],[71,216],[44,246],
    [177,244],[159,231],[-64,242],[-81,222],[280,246],[62,181]]){
    person(x,.113,z,.96+rnd()*.12,rnd()*6);
    if(rnd()<.42)person(x+.98,.113,z+.51,.93+rnd()*.12,rnd()*6);
  }
  wall.finish(k,optical(k));
  trim.finish(k,new T.MeshStandardMaterial({color:'#fffdf8',vertexColors:true,metalness:.27,roughness:.33}));
  edge.finish(k,white);
  k.group.userData.towers=sites.map(([x,z,w,d,height])=>({x,z,height}));
}

