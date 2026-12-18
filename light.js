import * as T from 'three';

// Camera-space contact shading. Linearize the depth of a perspective projection so sample
// footprints can be measured in metres and stay stable during zoom.
export function lightPass(renderer,scene,camera,night) {
  const size=new T.Vector2();
  const target=new T.WebGLRenderTarget(1,1,{
    samples:Math.min(4,renderer.capabilities.maxSamples),
    depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),
    colorSpace:T.SRGBColorSpace
  });
  const scene2=new T.Scene(), camera2=new T.OrthographicCamera(-1,1,1,-1,0,2);
  const u={
    frames:{value:target.texture}, mapZ:{value:target.depthTexture},
    range:{value:camera.far},front:{value:camera.near},pixels:{value:new T.Vector2()},
    cone:{value:1},night
  };
  const shader=new T.ShaderMaterial({
    uniforms:u,depthTest:false,depthWrite:false,
    vertexShader:`
      varying vec2 uv0;
      void main(){ uv0=uv; gl_Position=vec4(position.xy,0.,1.); }
    `,
    fragmentShader:`
      uniform sampler2D frames, mapZ;
      uniform vec2 pixels;
      uniform float range,front,night;
      uniform float cone;
      float stepSize;
      varying vec2 uv0;
      float z(vec2 d){return range*front/(range-(range-front)*texture2D(mapZ,uv0+d*pixels).x);}
      float slope(vec2 dir,float center){
        float a=z(-dir)-center,b=center-z(dir);
        return (abs(a)<abs(b)?a:b)/stepSize;
      }
      void main() {
        vec4 c=texture2D(frames,uv0);
        float d=z(vec2(0));
        stepSize=d*cone;
        if(d<range-.2 && stepSize<2.6){
          vec3 n=normalize(vec3(-slope(vec2(1,0),d),-slope(vec2(0,1),d),1.));
          float hash=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
          float a=hash*6.283185;
          vec2 dir=vec2(cos(a),sin(a));
          float occlusion=0.;
          vec3 halo=vec3(0.);
          float outer=clamp(2.4/stepSize,6.,36.);
          for(int i=0;i<16;++i){
            float t=(float(i)+.5)/16.;
            vec2 offset=round(dir*(1.+outer*t*t));
            vec3 delta=vec3(offset*stepSize,d-z(offset));
            float r=length(delta);
            float weight=max(0.,dot(n,delta)/r-.073);
            occlusion+=weight*(1.-smoothstep(.15,4.6,r));
            if(night>.01){
              vec3 nearColor=texture2D(frames,uv0+offset*pixels).rgb;
              halo+=max(vec3(0.),nearColor-.22);
            }
            dir=mat2(-.73737,-.67549,.67549,-.73737)*dir;
          }
          c.rgb*=exp(-occlusion*vec3(.153,.132,.115));
          c.rgb+=night*halo*.028;
        }
        // Premultiply in display space for a clean edge against the page.
        gl_FragColor=vec4(c.rgb/max(c.a,.001),c.a);
        #include <colorspace_fragment>
        gl_FragColor.rgb*=gl_FragColor.a;
      }
    `
  });
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),shader);
  quad.frustumCulled=false;scene2.add(quad);
  return ()=>{
    renderer.getDrawingBufferSize(size);
    target.setSize(size.x,size.y);
    u.pixels.value.set(1/size.x,1/size.y);
    u.front.value=camera.near;
    const height=camera.view?.enabled ? size.y*camera.view.fullHeight/camera.view.height : size.y;
    u.cone.value=2*Math.tan(.5*T.MathUtils.degToRad(camera.fov))/height;
    renderer.setRenderTarget(target);renderer.render(scene,camera);
    renderer.setRenderTarget(null);renderer.render(scene2,camera2);
  }
}
