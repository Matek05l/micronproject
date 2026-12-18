import * as T from 'three';

// Two swept laboratory wings. All measurements are in metres, with Y up.
export function makeResearch(k) {
  const {box, cyl, beam, tree, bush, shade, person, put, mat, glow} = k;
  const ivory='#e9e9e1', pearl='#cad3d6', metal='#8498a3', teal='#254553';
  const slate='#34444a', aluminium='#aab8bc', bronze='#957253', oak='#aa794f';
  const granite='#c6c4bb', stone='#d4d0c3', grass='#82925d', darkGrass='#647b4f';
  const whiteLight=glow('#dddeda','#bfeaff'), warm=glow('#d6bd97','#ffe0a2');
  const skylight=mat('#80adb7',{transparent:true,opacity:.43,roughness:.19,
    metalness:.16,side:T.DoubleSide,depthWrite:false});
  const PI=Math.PI, turn=PI*2, X=-416, floor=4.1;
  let seed=21753;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const point=(p,y,r=0)=>[p.x+p.nx*r,y,p.z+p.nz*r];

  // Combine all curved edges into one indexed mesh per surface type.
  function surface(){
    const xyz=[],rgb=[],uv=[],indices=[];
    function vertex(p,c,u=0,v=0){
      xyz.push(...p); rgb.push(c.r,c.g,c.b); uv.push(u,v);
      return xyz.length/3-1;
    }
    function quad(a,b,c,d,colour,u0=0,u1=1) {
      const tint=new T.Color(colour);
      const i=vertex(a,tint,u0,0);
      vertex(b,tint,u1,0); vertex(c,tint,u1,1); vertex(d,tint,u0,1);
      indices.push(i,i+1,i+2,i,i+2,i+3);
    }
    function rim(points,y,h,r,colour) {
      points.forEach((a,i)=>{
        const b=points[(i+1)%points.length];
        quad(point(a,y,r),point(b,y,r),point(b,y+h,r),point(a,y+h,r),colour,i,i+1);
      });
    }
    function band(points,y,inner,outer,colour) {
      points.forEach((a,i)=>{
        const b=points[(i+1)%points.length];
        quad(point(a,y,outer),point(b,y,outer),point(b,y,inner),point(a,y,inner),colour);
      });
    }
    function cap(points,y,r,colour,down=false) {
      const contour=points.map(p=>new T.Vector2(p.x+p.nx*r,p.z+p.nz*r));
      const tint=new T.Color(colour),base=xyz.length/3;
      for(const p of contour) vertex([p.x,y,p.y],tint);
      for(const [a,b,c] of T.ShapeUtils.triangulateShape(contour,[])){
        const v=contour[a],w=contour[b],q=contour[c];
        const ccw=(w.x-v.x)*(q.y-v.y)>(q.x-v.x)*(w.y-v.y);
        if(ccw===down) indices.push(base+a,base+b,base+c);
        else indices.push(base+c,base+b,base+a);
      }
    }
    function finish(material){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
      g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      g.setIndex(indices);g.computeVertexNormals();
      put(g,0,0,0,1,1,1,material);
    }
    return {quad,rim,band,cap,finish};
  }
  const shell=surface(), facade=surface(), railing=surface(), ponds=surface();

  // Per-pane normal offsets, Fresnel sky reflection and intermittent blinds.
  // The actual pane index follows the arc rather than a planar projection.
  const glass=mat('#436a74',{roughness:.18,metalness:.18});
  glass.onBeforeCompile=s=>{
    s.uniforms.rdSky=k.sky;
    s.uniforms.rdNight=k.night;
    s.vertexShader='varying vec3 rdPosition; varying float rdBay;\n'+s.vertexShader.replace(
      '#include <project_vertex>',`
        #include <project_vertex>
        rdPosition=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
        rdBay=uv.x;
      `);
    s.fragmentShader=`
      varying vec3 rdPosition;
      varying float rdBay;
      uniform sampler2D rdSky;
      uniform float rdNight;
      float rdNoise(vec2 p){
        vec3 a=fract(p.xyx*vec3(.1123,.1637,.0973));
        a+=dot(a,a.yzx+31.7);
        return fract((a.x+a.y)*a.z);
      }
    `+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 cell=vec2(rdBay,rdPosition.y/4.1);
      vec2 f=fract(cell);
      float j=rdNoise(floor(cell));
      float room=rdNoise(floor(cell/vec2(3.,1.)));
      vec3 n=inverseTransformDirection(normal,viewMatrix);
      vec3 tangent=vec3(n.z,0.,-n.x);
      vec3 v=normalize(cameraPosition-rdPosition);
      vec3 warped=n+tangent*((j-.5)*.021+(f.x-.5)*.016);
      warped.y+=(f.y-.5)*.019+(room-.5)*.008;
      vec3 ray=reflect(-v,normalize(warped));
      vec3 sky=texture2D(rdSky,equirectUv(normalize(vec3(ray.x,.07+abs(ray.y)*1.48,ray.z)))).rgb;
      sky=1.42*sky/(1.+sky);
      float facing=clamp(dot(v,n),.03,1.);
      float F=pow(1.-facing,3.);
      float sun=smoothstep(-.45,.19,ray.y);
      vec3 mirror=mix(vec3(.085,.17,.19),sky,sun*.85+.12);
      mirror*=vec3(.44,.8,.93)*(.67+.34*j)*(.58+.42*F);
      float shade=step(.73,room)*step(.97-.67*fract(room*17.),f.y);
      float beamMask=1.-smoothstep(.085,.101,f.y);
      float ceiling=step(.79,f.y)*step(.78,fract((1.-f.y)*5.+.19*v.y/facing));
      vec3 inner=vec3(.021,.055,.068)*(.63+room*.44);
      inner+=ceiling*vec3(.13,.129,.113);
      inner=mix(inner,vec3(.22,.255,.25),.56*shade);
      vec3 day=mirror+inner*(1.-F)+outgoingLight*.11;
      vec3 lit=mix(vec3(.21,.56,.67),vec3(.98,.68,.39),step(.46,room));
      lit*=step(.3,room)*(.26+.43*j+.28*ceiling)*(.94-.68*shade);
      vec3 night=vec3(.005,.017,.024)+.087*mirror+lit;
      outgoingLight=mix(day,night,rdNight)*(1.-.67*beamMask);
      #include <opaque_fragment>
    `);
  };

  // Each setback follows the centre line around the curved ends.
  function spine(s,u) {
    const t=u-46, m=.13+.01*t, norm=Math.hypot(1,m);
    return {x:X+s*u,z:-85+.13*t+.005*t*t,nx:-s*m/norm,nz:1/norm,
      tx:s/norm,tz:m/norm,a:Math.atan2(-s*m,1)};
  }
  function contour(s,inset,r) {
    const all=[], lo=46+inset,hi=138-inset;
    const push=(p,a)=>{
      const nx=Math.cos(a)*p.nx+Math.sin(a)*p.tx;
      const nz=Math.cos(a)*p.nz+Math.sin(a)*p.tz;
      all.push({x:p.x+r*nx,z:p.z+r*nz,nx,nz});
    };
    const end=Math.round(PI*r/1.76);
    const nf=Math.round((hi-lo)*.56), nb=Math.round((hi-lo)*.77);
    for(let i=0;i<nf;i++)push(spine(s,lo+(hi-lo)*i/nf),0);
    for(let i=0;i<end;i++)push(spine(s,hi),PI*i/end);
    for(let i=0;i<nb;i++)push(spine(s,hi-(hi-lo)*i/nb),PI);
    for(let i=0;i<end;i++)push(spine(s,lo),PI+PI*i/end);
    return s===1 ? all : all.reverse();
  }
  function deck(points,y,offset,depth,top) {
    shell.rim(points,y-depth,depth,offset,ivory);
    shell.rim(points,y-depth-.13,.14,offset-.13,metal);
    if(top) shell.cap(points,y,offset,top);
    else shell.band(points,y,-.15,offset,pearl);
    shell.band(points,y-depth-.13,offset-.13,-.19,'#918673');
  }
  function terrace(points,y) {
    railing.rim(points,y,1.14,.47,ivory);
    shell.rim(points,y+1.12,.071,.51,aluminium);
    shell.band(points,y+1.19,.41,.53,aluminium);
    shell.rim(points,y,.48,-.02,pearl);
    shell.rim(points,y,.48,-2.36,darkGrass);
    shell.band(points,y+.48,-2.36,-.02,grass);
    points.forEach((p,i)=>{
      if(i%2===0) box(...point(p,y+.605,.46),.055,1.21,.055,metal);
      if(i%4===0) bush(p.x-p.nx*1.16,p.z-p.nz*1.16,.85+.4*rand(),y+.47);
      if(i%18===7) tree(p.x-p.nx*1.27,p.z-p.nz*1.27,3.8+1.51*rand(),1,y+.47);
    });
  }
  function wing(s) {
    const levels=s===-1?12:10;
    const zones=[[0,2,0,22],[2,6,0,24.5],[6,9,2,18.9],[9,levels,4,13.3]];
    for(const [lo,hi,setback,radius] of zones) {
      const a=contour(s,setback,radius);
      const base=lo?lo*floor:.11, top=hi*floor;
      facade.rim(a,base,top-base,0,'#ffffff');
      if(lo===0) {
        shell.cap(a,.115,1.2,stone);
        deck(a,.39,.39,.28,pearl);
      }
      a.forEach((p,i)=>{
        const angle=Math.atan2(p.nx,p.nz);
        const h=top-base, y=(base+top)/2;
        const thick=i%6===0;
        box(...point(p,y,.053),thick?.14:.067,h,thick?.29:.152,
          thick?aluminium:metal,angle);
        if(lo===0 && i%4===0) {
          cyl(...point(p,y,2.1),.29,h,ivory,10);
          cyl(...point(p,.34,2.1),.37,.41,slate,10);
        }
        if(lo!==0 && (i%24)<7 && p.nz>-.55)
          box(...point(p,y,.40),.105,h-.25,.74,i%3?bronze:oak,angle+.26);
      });
      if(lo===0) {
        shell.rim(a,3.99,.21,.067,aluminium);
        shell.rim(a,7.44,.165,.062,slate);
        deck(a,top,3.86,.77,pearl);
        shell.band(a,top-.736,3.85,3.96,metal);
      } else {
        for(let i=lo+1;i<=hi;i++) {
          const last=i===hi;
          deck(a,i*floor,last?1.18:.78,last?.79:.37,last?'#c5c6bb':null);
        }
        if(hi!==levels) terrace(a,top);
        else {
          shell.rim(a,top,.64,.64,ivory);
          shell.band(a,top+.64,.35,.64,pearl);
          shell.rim(a,top,.64,.35,slate);
          shell.band(a,top+.039,-3.22,.33,grass);
        }
      }
    }
    // The equipment is recessed behind the planting strip on the crown.
    const roof=levels*floor;
    for(let col=0;col<9;col++) {
      const p=spine(s,55+col*9.3);
      const place=(dx,y,dz,w,h,d,m,rx=0)=>box(p.x+p.tx*dx+p.nx*dz,roof+y,
        p.z+p.tz*dx+p.nz*dz,w,h,d,m,p.a,rx);
      if(col%4===0) {
        place(0,1.25,0,6.35,2.5,15,aluminium);
        place(0,2.55,0,6.55,.18,15.2,pearl);
        for(let j=0;j<8;j++) place(0,.37+.25*j,7.55,5.96,.122,.18,slate);
        for(const z of [-4.6,0,4.6]) {
          const x=p.x+p.nx*z,q=p.z+p.nz*z;
          cyl(x,roof+2.72,q,1.65,.17,metal,18);
          cyl(x,roof+2.81,q,1.46,.06,slate,18);
          for(let l=0;l<4;l++)box(x,roof+2.865,q,2.81,.052,.11,metal,l*PI/4);
        }
      } else {
        for(let row=-2;row<=2;row++){
          const z=row*3.94,w=8.74-.054*z;
          place(0,.46,z,w,.16,3.48,aluminium,.175);
          for(let i=0;i<5;i++){
            place((i-2)*w/5,.569,z+.016,w/5-.059,.07,3.36,
              i%3?'#214761':'#295068',.175);
          }
          place(0,.62,z+.025,w,.025,.054,metal,.175);
          place(0,.31,z-1.29,w*.73,.62,.082,metal);
        }
      }
    }
    for(let i=0;i<6;i++) {
      const p=spine(s,53+i*15.3);
      shade(p.x,p.z,68,72,.137,.42);
    }
  }
  wing(-1);
  wing(1);

  // The barrel vault spans a full-height shared winter garden. Its ribs
  // align with the façade supports, leaving the central entry unobstructed.
  const rise=x=>24.6+9.4*(1-(x/38)**2);
  for(let i=-10;i<10;i++){
    const a=3.8*i,b=a+3.8,ya=rise(a),yb=rise(b);
    const length=Math.hypot(3.8,yb-ya), tilt=Math.atan2(yb-ya,3.8);
    box(X+a+1.9,(ya+yb)/2,-81,length+.023,.127,48,skylight,0,0,tilt);
    for(let j=0;j<=8;j++) {
      box(X+a+1.9,(ya+yb)/2-.29,-105+j*6,length+.06,.57,.19,ivory,0,0,tilt);
    }
    box(X+a,ya-.073,-81,.104,.23,48,metal);
  }
  for(const [z,s] of [[-57,1],[-105,-1]]){
    for(let i=-20;i<20;i++){
      const a=i*1.9,b=a+1.9;
      railing.quad([X+a,.11,z],[X+b,.11,z],[X+b,rise(b),z],[X+a,rise(a),z],ivory);
      box(X+a,rise(a)/2,z+s*.068,.089,rise(a),.18,metal);
    }
    for(let j=1;j<=8;j++){
      const h=j*floor;
      box(X,h,z+s*.059,76*Math.sqrt(Math.min(1,(34-h)/9.4)),.112,.215,metal);
    }
    for(const x of [-30,-18,18,30]){
      for(const d of [-1,1]){
        beam([X+x,.28,z-s*1.8],[X+x+d*5.7,rise(x+d*5.7)-.32,z-s*1.8],.242,ivory,8);
      }
    }
    for(const x of [-7,-2.35,2.35,7]){
      box(X+x,2.22,z+s*.41,4.78,4.22,.84,teal);
      box(X+x,2.08,z+s*.89,4.52,3.91,.132,k.glass);
      for(const t of [-1.12,0,1.12])box(X+x+t,2.06,z+s*.982,.067,3.88,.085,pearl);
      box(X+x,1.55,z+s*.98,4.57,.097,.097,ivory);
      box(X+x,4.12,z+s*.965,4.58,.087,.11,warm);
    }
    for(const d of [-1,1]){
      box(X+d*12.32,2.3,z+s*.27,5.63,4.4,.61,bronze);
    }
  }
  for(const h of [8.2,16.4,24.6]) {
    box(X,h-.38,-88,59,.76,6,pearl);
    box(X,h+.58,-85,59,1.16,.088,skylight);
    box(X,h+1.16,-85,59,.092,.16,metal);
    box(X,h-.48,-84.97,59,.104,.11,warm);
    for(const s of [-1,1]) {
      box(X+s*22,h-.38,-82,7,.76,39,ivory);
      box(X+s*18.6,h+.58,-82,.08,1.16,38,skylight);
      box(X+s*18.6,h+1.15,-82,.12,.17,38,metal);
    }
  }
  for(const s of [-1,1]){
    box(X+s*37.97,12.3,-81,.13,24.6,48,skylight);
    box(X+s*15.3,13,-95,5.7,26,6.1,bronze);
    for(const z of [-100,-92,-84,-76,-68,-60]){
      cyl(X+s*24,14.58,z,.34,29,ivory,12);
      beam([X+s*24,19,z],[X+s*17.6,rise(17.6)-.42,z],.18,ivory);
      beam([X+s*24,19,z],[X+s*31,rise(31)-.42,z],.18,ivory);
    }
    for(const z of [-75,-65]){
      cyl(X+s*12,.39,z,2.1,.64,granite,16);
      tree(X+s*12,z,9.3,1,.71);
    }
    beam([X+s*6,.3,-70],[X+s*6,7.88,-85.7],1.22,slate,6);
    for(const dx of [-1,1])beam([X+s*6+dx,1.23,-70],[X+s*6+dx,9.22,-85.7],.072,metal);
    cyl(X+s*17.6,2.98,-48,.235,5.84,teal,12);
    beam([X+s*17.6,3,-48],[X+s*17.6,5.89,-52],.115,teal);
  }
  box(X,6.2,-52,39.4,.18,11.56,skylight);
  for(let i=-11;i<=11;i++)box(X+i*1.78,5.97,-52,.14,.32,11.74,slate);
  box(X,5.99,-46.17,39.5,.51,.22,aluminium);
  box(X,5.74,-46.17,39.5,.092,.17,warm);

  // A low auditorium for public events, with a circular glazed lantern.
  function oval(x,z,a,b,n) {
    return Array.from({length:n},(_,i)=>{
      const t=turn*i/n,s=Math.sin(t),c=Math.cos(t),d=Math.hypot(s/a,c/b);
      return {x:x+s*a,z:z+c*b,nx:s/(a*d),nz:c/(b*d)};
    });
  }
  const hall=oval(-519,24,30,15.8,88);
  shade(-519,24,85,49,.134,.45);
  facade.rim(hall,.1,12.2,0,ivory);
  deck(hall,4.1,2.77,.6,null);
  deck(hall,8.2,.56,.27,null);
  deck(hall,12.3,2.96,.79,grass);
  shell.band(hall,12.32,1.57,2.96,granite);
  shell.rim(hall,12.3,.46,2.91,pearl);
  hall.forEach((p,i)=>{
    const a=Math.atan2(p.nx,p.nz);
    box(...point(p,6.18,.075),.093,12.1,.167,metal,a);
    if(i%4===0)cyl(...point(p,2,1.32),.14,3.86,ivory,10);
    if(i%17<11)for(const d of [-.42,.42]){
      box(p.x+p.nx*.87+p.nz*d,7.92,p.z+p.nz*.87-p.nx*d,.17,7.7,1.12,oak,a+.28);
    }
  });
  const lantern=oval(-519,24,16,6.3,44);
  facade.rim(lantern,12.3,2.26,0,ivory);
  deck(lantern,14.55,.59,.22,'#95b8bf');
  for(let i=-7;i<=7;i++){
    const d=12.7*Math.sqrt(1-i*i/64);
    box(-519+i*2,14.66,24,.135,.21,d,aluminium);
  }
  for(const x of [-523,-519,-515]){
    box(x,1.86,39.75,4,3.6,.68,slate);
    box(x,1.82,40.13,3.72,3.34,.12,k.glass);
    box(x,1.82,40.24,.088,3.38,.114,pearl);
  }

  // Level 2 of the existing laboratory is 640 mm above the new datum.
  // Both glass walls and trusses follow the gentle gradient over the road.
  const l=-262,r=-211,span=r-l,mid=(l+r)/2;
  const slope=Math.atan(.64/span), grade=x=>8.2+.64*(x-l)/span;
  const crossing=(h,z,w,d,c)=>box(mid,8.52+h,z,span,w,d,c,0,0,slope);
  crossing(-.34,-17,.68,5.68,ivory);
  crossing(3.56,-17,.32,5.57,pearl);
  crossing(3.74,-17,.083,5.04,metal);
  for(const s of [-1,1]){
    const z=-17+s*2.39;
    crossing(1.71,z,3.48,.126,skylight);
    crossing(-.34,z+s*.48,.115,.09,whiteLight);
    crossing(3.27,z-s*.27,.08,.157,warm);
    for(let i=0;i<24;i++){
      const x=l+i*span/24;
      box(x,grade(x)+1.71,z,.08,3.51,.19,slate);
      if(i%2===0){
        const q=i%4?3.42:0;
        const next=x+span/12;
        beam([x,grade(x)+q,z+s*.171],[next,grade(next)+3.42-q,z+s*.171],.115,ivory);
      }
    }
    for(const x of [-246,-221]){
      const h=grade(x)-.54;
      cyl(x,h*.5,-17+s*1.66,.35,h,pearl,12);
      beam([x,h-.97,-17+s*1.66],[x+2.88*s,h-.09,-17+s*1.66],.18,pearl);
    }
  }

  // Site perimeter walks, the civic axis, and access paths under the eaves.
  box(-422.5,-.137, -49,365,.172,218,'#869357');
  function pave(x,z,w,d,y=.1,c=granite){
    box(x,y-.135,z,w,.27,d,c);
  }
  pave(X,-32,50,184,.094,stone);
  pave(X,-139,13,38,.103);
  pave(-422.5,54,365,8,.098);
  pave(-424,-124,340,7,.084);
  for(const x of [-592,-254]) pave(x,-34,6,176,.087);
  pave(-579.5,26,51,7,.093);
  pave(-262.5,27,45,7,.092);
  pave(-519,25,76,51,.091);
  pave(-433,-45,208,6,.081);
  pave(-467,36.1,73,6,.085);
  pave(-340,39.1,135,6,.079);
  pave(-327,-19,136,6,.078);
  pave(-288,8.5,6,58,.076);
  pave(-504,-22,5,51,.089);
  pave(X,-81,80,49,.11);
  for(const s of [-1,1]){
    const footprint=contour(s,0,22);
    shell.cap(footprint,.113+s*.004,8.33,granite);
    shell.band(footprint,.12+s*.004,6.92,7.36,metal);
  }
  // Granite coursing and linear drainage at the edges of the approach.
  for(let i=-6;i<=6;i++){
    box(X+3.85*i,.101,1,.046,.008,115,'#b1b1aa');
  }
  for(let i=-12;i<=12;i++)box(X,.102,2+4.4*i,49.94,.008,.038,'#acaea9');
  for(const s of [-1,1]){
    box(X+s*23.65,.108,0,.26,.017,112,metal);
    box(X+s*15.7,.109,0,.16,.017,112,aluminium);
  }

  // Two still basins mirror the sky. A sparse ripple field breaks up the
  // reflection in the foreground without needing a second camera pass.
  const water=mat('#517e80',{roughness:.18,metalness:.18});
  water.onBeforeCompile=s=>{
    s.uniforms.poolSky=k.sky;
    s.uniforms.poolNight=k.night;
    s.vertexShader='varying vec3 lake;\n'+s.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      lake=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
    `);
    s.fragmentShader=`
      uniform sampler2D poolSky;
      uniform float poolNight;
      varying vec3 lake;
    `+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 p=lake.xz;
      float ripple=sin(p.x*.97+p.y*4.)*.52+sin(p.y*8.14+sin(p.x*.85))*.35;
      vec3 n=normalize(vec3(.023*sin(p.y+sin(p.x)),1.,.049*ripple));
      vec3 viewDir=normalize(cameraPosition-lake);
      vec3 r=reflect(-viewDir,n);
      vec3 cloud=texture2D(poolSky,equirectUv(normalize(vec3(r.x,abs(r.y)+.08,r.z)))).rgb;
      cloud=1.46*cloud/(1.+cloud);
      float f=pow(1.-clamp(dot(viewDir,n),0.,1.),3.);
      vec3 pool=mix(vec3(.04,.216,.241)+outgoingLight*.21,cloud, .19+.48*f);
      pool+=vec3(.039,.075,.087)*ripple;
      vec3 evening=vec3(.007,.052,.082)+.053*cloud+.017*ripple;
      outgoingLight=mix(pool,evening,poolNight);
      #include <opaque_fragment>
    `);
  };
  for(const [x,z,a,b] of [[-464,-8,16.9,32.4],[-341,10,45.2,21.5]]){
    const shore=oval(x,z,a,b,76);
    shell.cap(shore,.071,3.54,granite);
    shell.rim(shore,-.06,.131,3.54,aluminium);
    shell.rim(shore,.071,.213,.7,metal);
    shell.band(shore,.284,-.26,.7,stone);
    shell.rim(shore,.28,-.19,-.26,teal);
    ponds.cap(shore,.196,0,'#ffffff');
    for(let i=-2;i<=2;i++){
      const xx=x+(a>b?i*6.28:0),zz=z+(a>b?0:i*5.3);
      const h=2.8-Math.abs(i)*.67;
      cyl(xx,.233,zz,.42,.061,whiteLight,12);
      cyl(xx,.2+h*.5,zz,.093,h,'#b3d4d7',8,.061);
      const rim=oval(xx,zz,1.17,1.17,22);
      shell.band(rim,.215,-.04,.04,'#c7e0dc');
      shell.band(rim,.21,.53,.58,'#9ccacc');
    }
  }
  // Native planting. Keep sightlines open across the two courtyards.
  const planting=(x,z,w,d,y=.1)=>{
    box(x,y+.158,z,w,.327,d,pearl);
    box(x,y+.316,z,w-.25,.044,d-.25,darkGrass);
    const n=Math.floor(Math.max(w,d)/1.44);
    for(let j=0;j<n;j++){
      const t=(j+.5)/n-.5;
      bush(x+(w>d?w*t:rand()-.5),z+(w>d?rand()-.5:d*t),.75+rand()*.45,y+.336);
    }
  };
  for(const s of [-1,1]){
    for(const z of [-35,-12,13,37]){
      const x=X+s*20.17;
      planting(x,z,3.86,12.8);
      for(const d of [-3.6,3.6]) tree(x,z+d,6+3*rand(),0,.428);
    }
  }
  for(const z of [-149,-133]){
    for(let x=-584;x<=-251;x+=10.4){
      if(Math.abs(x-X)<10)continue;
      const xx=x+rand()*2.57,zz=z+rand()*4-2;
      tree(xx,zz,6.4+rand()*6.6,rand()<.3?2:0,-.05);
      if(rand()<.69)bush(xx+2,zz+1,1.1+rand(),-.05);
    }
  }
  for(const [x,z,w,d,n] of [
    [-541,-111,74,14,16],[-294,-110,56,13,14],[-570,-82,22,23,7],
    [-274,-86,23,16,7],[-571,15,20,21,6],[-271,10,26,14,7],
    [-376,-31,30,20,7],[-347,-33,21,18,5],[-492,-13,13,33,5],
    [-471,43,43,7,5],[-331,46,74,5,8],[-267,42,19,10,5]
  ]){
    for(let i=0;i<n;i++){
      const px=x+w*((i+.5)/n-.5),pz=z+d*(rand()-.5);
      tree(px,pz,5.6+rand()*5.28,i%4===0?2:i%3===0?1:0,-.05);
      for(const q of [-1,1])bush(px+q*(rand()+1.3),pz+rand()*3-1.5,1.1+rand(),-.05);
    }
  }
  for(const x of [-600,-245]){
    for(let j=0;j<15;j++){
      const z=-144+j*13.4;
      if(Math.abs(z+17)<8||Math.abs(z-27)<5.4)continue;
      tree(x,z,6.6+rand()*4.6,1,-.05);
    }
  }
  // The small forum is offset from the accessible through route.
  cyl(-426,.348,3,4.58,.51,'#798488',40);
  cyl(-426,.643,3,4.41,.109,ivory,40);
  const hoop=new T.TorusGeometry(1,.057,8,56);
  const brushed=mat('#b9c9cd',{roughness:.28,metalness:.54});
  for(let j=-1;j<=1;j++){
    put(hoop,-426,4.774,3,3.5,4.25,3.5,brushed,.87*j,.17*j,.24*j);
  }
  function bench(x,z,y,angle){
    for(const s of [-1,1]) box(x+s*Math.cos(angle)*1.24,y+.219,z-s*Math.sin(angle)*1.24,.17,.42,.62,slate,angle);
    for(const d of [-1,0,1])box(x+d*Math.sin(angle)*.201,y+.479,z+d*Math.cos(angle)*.201,3.36,.1,.176,oak,angle);
  }
  for(const s of [-1,1]){
    for(const z of [-37,-13,14,39])bench(X+s*17.53,z,.1,PI/2);
    for(const z of [-25,-1,25,46]){
      const x=X+s*14.64;
      cyl(x,2.43,z,.087,4.66,slate,8,.072);
      box(x,4.77,z,.8,.125,.79,slate);
      box(x,4.68,z,.71,.088,.7,warm);
    }
    for(const z of [-91,-31,10,44]){
      const x=s>0?-255.7:-593.8;
      cyl(x,2.43,z,.087,4.66,slate,8,.072);
      box(x,4.77,z,.8,.125,.79,slate);
      box(x,4.68,z,.71,.088,.7,warm);
    }
    for(const j of [0,1,2])bench(-519+s*(12+j*4.5),43,.1,0);
  }
  for(const [x,z,a] of [
    [-414,-54,.12],[-411,-53,.34],[-411.7,-52.7,2.47],[-423,-51,2.4],
    [-418,-42,2.98],[-410.5,-33,2.76],[-409.6,-32.8,-1.47],[-425,-28,.43],
    [-403,3,1.18],[-419,6,-.87],[-418.6,4.8,2.31],[-428,17,.29],
    [-422,26,3.13],[-402,32,1.56],[-519,43,.13],[-518,43,-1.24],
    [-532,48,2.51],[-501,54,1.4],[-371,39,2.11],[-325,38.44,1.21]
  ])person(x,.113,z,.944+rand()*.107,a);

  shell.finish(mat('#fcfcfb',{vertexColors:true,roughness:.68,metalness:.07}));
  facade.finish(glass);
  railing.finish(skylight);
  ponds.finish(water);
}
