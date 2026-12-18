import * as T from 'three';
import {CSM} from './vendor/addons/csm/CSM.js';
import {EffectComposer} from './vendor/addons/postprocessing/EffectComposer.js';
import {RenderPass} from './vendor/addons/postprocessing/RenderPass.js';
import {GTAOPass} from './vendor/addons/postprocessing/GTAOPass.js';
import {SMAAPass} from './vendor/addons/postprocessing/SMAAPass.js';
import {UnrealBloomPass} from './vendor/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from './vendor/addons/postprocessing/OutputPass.js';

export function qualityEngine(renderer,scene,camera,lib,sun,hdr,fastDraw) {
  const maxTex=renderer.capabilities.maxTextureSize;
  const gl=renderer.getContext();
  const ext=gl.getExtension('WEBGL_debug_renderer_info');
  const gpu=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'WebGL2';
  const compact=/SwiftShader|Intel|UHD|Iris|Apple|llvmpipe/i.test(gpu)||innerWidth<740;
  const supported=!!gl.getExtension('EXT_color_buffer_float');
  const info=document.body.dataset;
  info.maxTextureSize=maxTex;
  info.gpu=gpu;
  info.hdr=String(supported);
  const csm=new CSM({camera,parent:scene,cascades:4,mode:'practical',
    maxFar:5800,lightFar:12000,lightNear:2,lightMargin:650,
    lightDirection:sun.target.position.clone().sub(sun.position).normalize(),
    shadowMapSize:Math.min(compact?2048:3072,maxTex),shadowBias:-.000015});
  const materialHooks=new Map();
  scene.traverse(o=>{
    if(!o.isMesh||!o.material)return;
    const m=o.material;
    if(materialHooks.has(m)||!(m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial))return;
    const original=m.onBeforeCompile,cache=m.customProgramCacheKey();
    csm.setupMaterial(m);
    const inject=m.onBeforeCompile;
    m.customProgramCacheKey=()=>cache;
    m.onBeforeCompile=function(shader,r){
      original.call(this,shader,r);
      if(this.defines.USE_CSM)inject.call(this,shader,r);
    };
    materialHooks.set(m,original);
  });
  const pointLights=[0,1,2].map(()=>{
    const light=new T.PointLight(0xffdea6,0,31,2);
    scene.add(light);
    return light;
  });
  const spots=[[-69,6,180],[62,6,180],[118,5,243],[196,5,246],[311,6,250],
    [-151,6,246],[-46,4,103],[-78,6,22],[-416,5,-47],[84,6,-206],[740,7,-268]];
  let full=null,composer,ao,bloom,smaa,lastW=0,lastH=0,dirty=true;
  const init=()=>{
    if(composer)return;
    const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1),samples:Math.min(4,renderer.capabilities.maxSamples)});
    composer=new EffectComposer(renderer,target);
    composer.setPixelRatio(1);
    composer.addPass(new RenderPass(scene,camera));
    ao=new GTAOPass(scene,camera,1,1);
    // Reconstruct normals from the scene depth, avoiding a second scene render.
    ao.updateGtaoMaterial({radius:4.7,thickness:2.1,distanceExponent:1.55,distanceFallOff:.71,scale:1.27,samples:12});
    ao.blendIntensity=.67;
    const resize=ao.setSize.bind(ao);
    ao.setSize=(w,h)=>resize(Math.ceil(w/2),Math.ceil(h/2));
    bloom=new UnrealBloomPass(new T.Vector2(1,1),.29,.34,.92);
    smaa=new SMAAPass();
    for(const pass of [ao,bloom,smaa,new OutputPass()])composer.addPass(pass);
  };
  function set(real){
    real=!!real&&supported;
    if(real===full)return;
    full=real;
    info.quality=real?'realistic':'fast';
    if(real)init();
    sun.visible=!real;
    for(const m of materialHooks.keys()){
      if(real){m.defines.USE_CSM=1;m.defines.CSM_CASCADES=4}
      else{delete m.defines.USE_CSM;delete m.defines.CSM_CASCADES}
      m.needsUpdate=true;
    }
    for(const light of csm.lights)light.visible=real;
    for(const lamp of pointLights)lamp.visible=real;
    renderer.toneMapping=real?T.ACESFilmicToneMapping:T.NoToneMapping;
    scene.environment=real?hdr:null;
    renderer.shadowMap.needsUpdate=dirty=true;
  }
  hdr.mapping=T.EquirectangularReflectionMapping;
  renderer.info.autoReset=false;
  const dim=new T.Vector2();
  const previous=new T.Matrix4(),projection=new T.Matrix4();
  let poster=false;
  function refreshCascades(print){
    if(!full)return;
    // Keep the entire untiled frustum fixed for every tile of a poster.
    const res=Math.min(maxTex,print?(compact?4096:8192):(compact?2048:3072));
    if(csm.shadowMapSize!==res){
      csm.shadowMapSize=res;
      for(const light of csm.lights){
        const s=light.shadow;
        s.mapSize.set(res,res);
        if(s.map){s.map.dispose();s.map=null}
      }
    }
    csm.maxFar=Math.min(camera.far,camera.near*22+3920);
    csm.updateFrustums();csm.update();
    for(let i=0;i<4;i++){
      const sh=csm.lights[i].shadow;
      sh.normalBias=Math.min(.57,Math.max(.029,.45*sh.camera.right/res));
      sh.bias=-Math.max(.000002,.13*sh.camera.right/res/sh.camera.far);
      sh.radius=1.47;
    }
    previous.copy(camera.matrixWorld);projection.copy(camera.projectionMatrix);
    dirty=false;renderer.shadowMap.needsUpdate=true;
    info.cascadeSize=res;
  }
  function draw(){
    renderer.info.reset();
    if(full){
      renderer.getDrawingBufferSize(dim);
      if(lastW!==dim.x||lastH!==dim.y){
        lastW=dim.x;lastH=dim.y;
        composer.setSize(lastW,lastH);
      }
      if(!poster&&(dirty||!previous.equals(camera.matrixWorld)||!projection.equals(camera.projectionMatrix)))refreshCascades(false);
      for(const light of csm.lights){
        light.color.copy(sun.color);light.intensity=sun.intensity*.91;
      }
      scene.environmentIntensity=T.MathUtils.lerp(.32,.048,lib.night.value);
      renderer.toneMappingExposure=T.MathUtils.lerp(.94,1.08,lib.night.value);
      if(lib.night.value>0)spots.sort((a,b)=>camera.position.distanceToSquared(tmpA.fromArray(a))-camera.position.distanceToSquared(tmpB.fromArray(b)));
      pointLights.forEach((lamp,i)=>{lamp.position.fromArray(spots[i]);lamp.intensity=lib.night.value*95});
      ao.setGBuffer(composer.readBuffer.depthTexture);
      ao.enabled=!poster;
      bloom.enabled=!poster&&lib.night.value>.06;
      smaa.enabled=true;
      composer.render(0);
    }else fastDraw();
    if(!poster){
      info.calls=renderer.info.render.calls;info.triangles=renderer.info.render.triangles;
    }
  }
  const tmpA=new T.Vector3(),tmpB=new T.Vector3();
  return {draw,set,supported,get real(){return full},beginPoster(){poster=true;refreshCascades(true)},endPoster(){poster=false;dirty=true}};
}
