import * as T from 'three';

// Metric sections: 16 m public base, 44 × 4 m office storeys and
// an 8 m glazed crown around the uppermost mechanical floor.
export const roofHeight=200;
export function makeOffice(k) {
  const {group,box,beam,slab,cyl,logo,shade,glow,sign,mat,person,put,bush,tree}=k;
  const pearl='#e0e5e8',inox='#8996a3',al='#c8d1d9',stone='#cecac0',graphite='#263845',seal='#122634',oak='#af7647';
  const neon=glow('#a9c5d3','#64e1ff'), warm=glow('#fff7e2','#ffe8b1');
  const red=glow('#b85049','#ff4936');
  const R=Math.PI/2;
  const rails=mat('#90bacc',{roughness:.17,metalness:.22,transparent:true,opacity:.43,depthWrite:false,side:T.DoubleSide});
  const wall=mat('#365868',{metalness:.2,roughness:.23});
  const pane=new T.PlaneGeometry();
  // Reproject a local reflection probe in world space. A screen-space
  // repeat would slide across the facade every time the observer moved.
  wall.onBeforeCompile=s=>{
    s.uniforms.probe=k.probe;
    s.uniforms.sky=k.sky;
    s.uniforms.night=k.night;
    s.vertexShader='varying vec3 world,surf;varying vec2 panel;\n'+s.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      world=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
      surf=normalize(mat3(modelMatrix*instanceMatrix)*normal);
      panel=uv*vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
    `);
    s.fragmentShader=`
      uniform samplerCube probe;
      uniform sampler2D sky;
      uniform float night;
      varying vec3 world,surf;
      varying vec2 panel;
      float rnd(vec2 p) {
        vec3 p3=fract(p.xyx*vec3(.1031,.103,.0973));
        p3+=dot(p3,p3.yzx+33.33);
        return fract((p3.x+p3.y)*p3.z);
      }
    `+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 N=normalize(surf);
      vec3 V=normalize(cameraPosition-world);
      vec3 H=normalize(vec3(N.z,0.,-N.x));
      vec2 glazingGrid=vec2(panel.x/1.5,world.y/4.);
      vec2 cell=floor(glazingGrid);
      vec2 paneUV=fract(glazingGrid);
      float jitter=rnd(cell);
      vec2 roomID=vec2(floor(cell.x/3.),cell.y);
      float office=rnd(roomID+vec2(23.,17.));
      vec3 bend=N+H*((jitter-.5)*.014+(paneUV.x-.5)*.011);
      bend.y+=(paneUV.y-.5)*.012+(rnd(cell+2.7)-.5)*.009;
      vec3 ray=reflect(-V,normalize(bend));
      vec3 O=world-vec3(-78.,58.,-10.);
      vec3 checkDir=normalize(O+ray*(world.y/max(.024,-ray.y)));
      vec3 reflection=textureCube(probe,checkDir).rgb;
      vec3 cloud=texture2D(sky,equirectUv(normalize(vec3(ray.x,abs(ray.y)*1.47+.079,ray.z)))).rgb;
      cloud=1.27*cloud/(1.+cloud);
      float cosA=clamp(dot(N,V),0.,1.);
      float fresnel=pow(1.-cosA,4.);
      vec3 horizon=mix(vec3(.12,.27,.39),vec3(.58,.68,.78),smoothstep(.0,.32,ray.y+.3));
      vec3 mirror=mix(reflection,horizon,.27);
      mirror=mix(mirror,cloud,smoothstep(-.34,.09,ray.y)*.92);
      float east=abs(N.x);
      float level=smoothstep(16.,200.,world.y);
      mirror*=vec3(.68,.81,.97)*(.55+.74*level)*(.99-.49*east);
      mirror*=vec3(.31,.746,1.08)*(.74+.22*jitter);
      // A room is broken into three adjacent 1.5 m panes. Window shades,
      // slab soffits, separatorWall lines and light strips share a storey grid.
      float u0=mod(glazingGrid.x,3.)*1.5;
      float dy=4.*paneUV.y;
      float vdir=dot(V,H)/max(.18,cosA);
      float hdir=V.y/max(.18,cosA);
      float depth=min(6.,min((vdir>0.?u0:4.5-u0)/max(.001,abs(vdir)),(hdir>0.?dy:4.-dy)/max(.001,abs(hdir))));
      float insideX=u0-vdir*depth;
      float insideY=dy-hdir*depth;
      float back=step(5.99,depth);
      float ceiling=step(3.96,insideY);
      float separatorWall=1.-smoothstep(.015,.1,abs(sin(1.38*insideX+.22)));
      float lightLine=step(.73,fract(depth*.5))*ceiling*step(.22,insideX)*step(insideX,4.24);
      float blinds=step(.79,office)*step(1.-fract(office*19.)*.76,paneUV.y);
      float slabBand=1.-smoothstep(.155,.18,paneUV.y);
      float mullion=1.-smoothstep(.005,.04,min(paneUV.x,1.-paneUV.x));
      vec3 room=vec3(.065,.102,.127)*(.42+.61*office+.14*back+.13*jitter);
      room*=1.-.4*separatorWall;
      room+=lightLine*vec3(.19,.178,.13);
      room=mix(room,vec3(.29,.34,.36),.58*blinds);
      float occupied=smoothstep(.43,.48,office);
      vec3 lamp=mix(vec3(.39,.69,.97),vec3(1.,.72,.38),smoothstep(.32,.43,rnd(roomID+5.)));
      vec3 interior=lamp*(.09+.74*rnd(roomID-11.))*(.34+.42*back+.14*jitter+.5*ceiling+.34*lightLine)*occupied;
      interior*=1.-.72*blinds;
      interior*=1.-.7*separatorWall;
      float crown=step(180.,world.y)*step(-109.,world.x)*step(world.x,-59.);
      float transmission=(1.-.88*slabBand)*(1.-.61*mullion)*(1.-crown);
      vec3 day=mirror*(.69+.19*fresnel)+room*transmission*.54+outgoingLight*.083;
      day+=vec3(.002,.021,.036)*(.51+fresnel);
      day*=1.-.33*slabBand;
      day+=pow(abs(sin(.016*world.y+.014*world.x+V.x*1.26)),12.)*vec3(.044,.075,.079)*(.28+level);
      vec3 dusk=vec3(.004,.012,.024)+.056*mirror+interior*transmission;
      outgoingLight=mix(day,dusk,night);
      #include <opaque_fragment>
    `);
  };

  function guard(x,z,y,w,a=0){
    box(x,y+.58,z,w,1.15,.048,rails,a);
    box(x,y+1.16,z,w,.071,.085,al,a);
    const n=Math.ceil(w/2);
    for(let i=0;i<=n;i++){
      const d=(i/n-.5)*w;
      box(x+d*Math.cos(a),y+.595,z-d*Math.sin(a),.045,1.17,.064,al,a);
    }
  }
  function bed(x,y,z,w,d){
    slab(x,y+.36,z,w,.72,d,.24,al);
    slab(x,y+.73,z,w-.19,.06,d-.19,.17,'#483f33');
    const n=Math.floor(w*d*.47);
    for(let i=0;i<n;i++)bush(x+(w-1.18)*Math.sin(i*53.53)*.5,z+(d-1.2)*Math.cos(i*11.37)*.5,.56+.22*Math.sin(i),y+.79);
  }
  function edges(x,z,w,d,cut,fn){
    const a=w/2,b=d/2;
    const points=[[-a+cut,b],[a-cut,b],[a,b-cut],[a,-b+cut],[a-cut,-b],[-a+cut,-b],[-a,-b+cut],[-a,b-cut]];
    for(let i=0;i<8;i++){
      const [u,v]=points[i],[U,V]=points[(i+1)%8];
      const len=Math.hypot(U-u,V-v),angle=Math.atan2(v-V,U-u);
      fn(x+(u+U)/2,z+(v+V)/2,len,angle,i);
    }
  }
  function floorPlate(x,z,w,d,c,y,h,m){
    // Chamfered floor plate: a central slab and four bevelled corners.
    const s=new T.Shape(),a=w*.5,b=d*.5;
    s.moveTo(-a+c,-b);s.lineTo(a-c,-b);s.lineTo(a,c-b);s.lineTo(a,b-c);s.lineTo(a-c,b);s.lineTo(c-a,b);s.lineTo(-a,b-c);s.lineTo(-a,c-b);s.closePath();
    const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false}).rotateX(-R);
    put(g,x,y,z,1,1,1,m);
  }

  function shaft(x,z,w,d,c,top,primary){
    const base=16;
    const H=top-base;
    edges(x,z,w,d,c,(px,pz,len,a,i)=>{
      const sx=Math.sin(a),sz=Math.cos(a);
      function strip(u,y,f,width,height,depth,m){
        box(px+u*sz+f*sx,y,pz-u*sx+f*sz,width,height,depth,m,a);
      }
      put(pane,px,base+H/2,pz,len,H,1,wall,a);
      const n=Math.round(len/1.5);
      for(let j=0;j<n;j++){
        const edge=j===0;
        const u=(j/n-.5)*len;
        const continues=!(primary&&(i===0||i===4)&&Math.abs(u)<16);
        const h=H-(continues?0:20);
        strip(u,base+h/2,.055,edge?.24:.067,h,edge?.48:.116,edge?al:'#758995');
        // Deep aluminium solar fins on the more exposed returns.
        if(i%4===2&&j%3===0)strip(u,base+h/2,.246,.14,h,.55,al);
      }
      for(let y=base;y<top;y+=4){
        if(y>180&&primary)continue;
        strip(0,y+.045,.055,len+.04,.105,.17,'#96acb7');
        strip(0,y+.596,.04,len,.082,.135,graphite);
      }
      for(const y of [64,124]){
        strip(0,y-.62,.088,len+.09,1.16,.22,graphite);
        for(let l=0;l<4;l++)strip(0,y-.18-l*.258,.21,len+.22,.084,.39,'#6c828f');
        strip(0,y-.04,.32,len+.34,.09,.13,neon);
      }
      if(primary){
        for(const y of [180.35,198.99]){
          strip(0,y,.09,len,.28,.32,al);
          strip(0,y-.12,.31,len+.15,.144,.1,neon);
        }
        strip(0,199.8,.12,len+.25,.4,.48,pearl);
        // Fritted glass screen concealing the roof plant.
        if(i===0||i===4) {
          logo(px+sx*.65,189.58,pz+sz*.65,32,a,true);
          for(let j=-4;j<=4;j++)strip(0,189.62+j*1.89,.01,len,.048,.045,'#557485');
        }
      } else {
        strip(0,top-.36,.19,len+.32,.72,.44,pearl);
        strip(0,top-.87,.19,len+.32,.2,.44,neon);
      }
    });
    const deck=primary?193:top;
    floorPlate(x,z,w-.12,d-.12,c,deck-.51,.51,'#82909a');
    if(primary){
      // Inside face of the roof screen, with a slim dark reveal at the cap.
      edges(x,z,w-.35,d-.35,c,(px,pz,len,a,i)=>{
        box(px,196.32,pz,len,6.8,.118,graphite,a);
        box(px,199.78,pz,len+.24,.42,.49,pearl,a);
        if(i%2===1)cyl(px,199.96,pz,.165,.08,red,10);
      });
      box(x-1,194.87,z-6,29,3.8,11.44,inox);
      box(x-1,196.88,z-6,29.42,.27,11.63,al);
      for(let j=0;j<7;j++){
        const q=x-15+j*5;
        box(q,194.13,z+6,4.24,2.26,6.5,al);
        for(const k of [-1,1]){
          cyl(q,195.33,z+6+k*1.6,1.38,.16,graphite,20);
          cyl(q,195.42,z+6+k*1.6,.33,.13,inox,16);
          for(let n=0;n<6;n++)box(q,195.44,z+6+k*1.6,.06,.05,2.84,inox,n*Math.PI/6);
        }
      }
      for(const x0 of [x-18,x+18])box(x0,193.56,z-3,1.52,1.14,20,al);
    }else{
      guard(x+8.94,z,deck,29.8,R);
      guard(x,z+17.92,deck,11.9);
      guard(x,z-17.92,deck,11.9);
      for(const zz of [z-10,z,z+10]){
        bed(x+6,deck,zz,2.76,8.5);
        tree(x+6,zz,4.1,1,deck+.71);
      }
      for(let i=0;i<54;i++)box(x+.87,deck+.06,z-13.25+.5*i,7.37,.11,.479,'#bf986e');
      box(x+1,deck+1.72,z-8,4,3.44,6,graphite);
      box(x+1,deck+3.46,z-8,4.5,.22,6.4,pearl);
      box(x+3.04,deck+1.4,z-7,.11,2.55,1.66,k.glass);
      box(x+3.1,deck+2.9,z-7,.13,.09,1.97,warm);
      box(x+1,deck+1.27,z-4.96,2.8,2.5,.12,k.glass);
      for(const az of [-1,0,1])box(x+1+az*1.35,deck+1.27,z-4.85,.074,2.62,.12,al);
      for(const zz of [z+2.1,z+7.86]){
        const xx=x+1.65;
        cyl(xx,deck+.64,zz,.078,1,graphite);
        cyl(xx,deck+1.12,zz,.96,.093,pearl,24);
        for(let i=0;i<4;i++){
          const a=Math.PI*.5*i+.42,qx=xx+Math.sin(a)*1.48,qz=zz+Math.cos(a)*1.48;
          cyl(qx,deck+.37,qz,.083,.46,graphite);
          box(qx,deck+.63,qz,.66,.093,.65,oak,a);
          box(qx+.32*Math.sin(a),deck+.96,qz+.32*Math.cos(a),.65,.59,.056,oak,a);
        }
      }
      for(const [a,b,yaw] of [[2.96,12,-.66],[1.75,11.63,.67],[3.75,-1.7,-1]])person(x+a,deck+.12,z+b,1.04,yaw);
      for(const zz of [z-3,z+1,z+5,z+9,z+13])box(x-2.85,deck+1.54,zz,.21,2.99,2.59,k.glass);
      for(const zz of [z-3.68,z-2.32,z+.33,z+1.67])box(x-2.68,deck+1.7,zz,.05,.95,.064,al);
    }
  }

  // A double-height transparent lobby and two recessed meeting floors.
  shade(-78,-10,102,90,.18,.55);
  slab(-78,.115,-10,82,.23,68,2.65,stone);
  slab(-78,.31,-10,78,.17,64,2.35,pearl);
  box(-78,7.88,-10,49,15.76,33,seal);
  for(const yy of [.4,7.96,11.96,15.87]){
    slab(-78,yy,-10,75,.38,60,2.36,'#a9b5b9');
    slab(-78,yy+.17,-10,75.2,.16,60.21,2.44,pearl);
    if(yy>1)slab(-78,yy-.24,-10,74.59,.094,59.56,2,neon);
  }
  const lobby=mat('#66a6bd',{opacity:.43,transparent:true,metalness:.17,roughness:.21,side:T.FrontSide,depthWrite:false});
  for(const a of [0,R,R*2,R*3]){
    const length=(a%Math.PI===0?69:54),dist=(length===69?27:34.5);
    function block(X,y,f,w,h,d,m){
      box(-78+X*Math.cos(a)+Math.sin(a)*(dist+f),y,-10-X*Math.sin(a)+Math.cos(a)*(dist+f),w,h,d,m,a);
    }
    block(0,8.21,0,length,15.43,.083,lobby);
    for(let i=0;i<=length/1.5;i++){
      const xx=i*1.5-length/2;
      block(xx,8.22,.04,.073,15.46,.138,inox);
      if(i%4===1){
        block(xx,8,-2.25,.65,15.7,.65,pearl);
        block(xx,7.6,-4.58,.22,.11,7.9,warm);
        for(const base of [8.14,12.14]){
          block(xx,base+.43,-3.69,2.65,.86,1.24,oak);
          block(xx,base+3.45,-4.5,4.14,.11,.17,warm);
        }
      }
    }
    for(const dir of [-1,1]){
      const x=dir*(length*.5-7.5);
      for(let j=-6;j<=6;j++)block(x+j*.99,8.17,.43,.27,15,.84,oak);
    }
  }
  for(const a of [-1,1]){
    for(const b of [-1,1]){
      cyl(-78+34.5*a,8.21,-10+27*b,.63,15.6,pearl);
      cyl(-78+25.8*a,4.14,-10+29*b,.43,7.4,graphite);
    }
  }
  for(const x of [-84,-80,-76,-72]){
    box(x,2.4,17.58,3.9,3.82,.81,graphite);
    box(x,2.35,18.05,3.61,3.6,.096,k.glass);
    box(x,2.31,18.15,.11,3.64,.125,al);
    box(x,1.62,18.15,3.58,.087,.11,pearl);
  }
  for(const x of [-91,-65]){
    cyl(x,3.24,23.88,.18,5.9,inox);
    beam([x,3.36,23.89],[x,6.17,20.44],.121,inox);
  }
  for(let i=0;i<15;i++)box(-92+i*2,6.49,21.5,.126,.31,9.3,graphite);
  box(-78,6.78,21.5,28.46,.21,9.59,rails);
  box(-78,6.49,26.26,28.64,.56,.32,al);
  box(-78,6.16,26.31,28.65,.108,.11,warm);
  logo(-78,10.36,17.48,11,0,true);
  for(let i=0;i<4;i++)box(-78,.52-i*.122,20.67+i*.82,23,.163,.86,pearl);
  for(let i=0;i<12;i++)person(-86+(i*7%16),.64,18.9+(i%3)*.51,.97,2.21*i);
  for(const side of [-1,1]){
    const x=-78+side*22.2;
    bed(x,.39,21.64,15.13,2.69);
    bed(x,16.18,16.55,19.5,2.22);
    for(const i of [-1,0,1])tree(x+i*7.33,16.52,3.7+.71*i,0,16.97);
    guard(x,19.12,16.16,25);
    guard(-78+side*36.46,-10,16.16,53,R);
    for(const z of [-29,-13,4])bed(-78+side*33.62,16.18,z,3.29,11.5);
  }
  guard(-78,-39.17,16.16,68.9);
  guard(-78,19.12,16.16,19.5);
  shaft(-84,-8,48,42,3,200,true);
  shaft(-57,-13,18,36,3,164,false);
  group.userData.height=roofHeight;
}
