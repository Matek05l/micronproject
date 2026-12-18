import * as T from 'three';
import {OrbitControls} from './vendor/OrbitControls.js';
import {HDRLoader} from './vendor/HDRLoader.js';
import {landscape} from './land.js';
import {lightPass} from './light.js';
import {qualityEngine} from './quality.js';
import {makeLibrary} from './kit.js';
import {makeGround} from './garden.js';
import {makeLab} from './lab.js';
import {makeOffice} from './office.js';
import {makeFab} from './fab.js';
import {makeTransit} from './transit.js';
import {makeResearch} from './research.js';
import {makeLogistics} from './logistics.js';
import {makeConstruction} from './construction.js';
import {makeDistrict} from './district.js';
import {makeMegaFab} from './megafab.js';
import {makePlaza} from './plaza.js';
import {makeExpansion,makeGroundworks} from './north.js';
import {makeHighway} from './highway.js';

const $=q=>document.querySelector(q);
const drawings={
  city:'<path d="M1 21h22M3 21V9l5-3v15M9 21V4l7-2v19M16 9l5 2v10M12 6v1m0 3v1m0 3v1"/>',
  road:'<path d="M7 3 2 21M17 3l5 18M12 3v3m0 4v4m0 4v3M5 8h14"/>',
  layout:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  photo:'<path d="M4 6.5h3l1.6-3h6.8l1.6 3h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-10a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="4.3"/>',
  crane:'<path d="M4 22h9M6 22V8h4v14M2 8h20L9 2 2 6zM9 2v6m9 0v7a2 2 0 1 1-2 2M6 12l4 4-4 4"/>',
  research:'<circle cx="12" cy="12" r="1.25"/><ellipse cx="12" cy="12" rx="4.3" ry="10.8" transform="rotate(42 12 12)"/><ellipse cx="12" cy="12" rx="4.3" ry="10.8" transform="rotate(-42 12 12)"/>',
  hall:'<path d="M2 21V8l10-5 10 5v13h-4V11H6v10H2Zm4-6h12M6 19h12"/>',
  sun:'<circle cx="12" cy="12" r="4.3"/><path d="M12 2V.9M12 23v-1.6M23 12h-1.6M2.6 12H1M4.6 4.6l1.2 1.2M18.3 18.3l1.15 1.15M4.6 19.4l1.2-1.2M18.3 5.7l1.15-1.15"/>',
  moon:'<path d="M20.9 13A9 9 0 0 1 11 3a9 9 0 1 0 9.9 10z"/>',
  expand:'<path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/>',
  shrink:'<path d="M9 3v6H3M15 3v6h6M21 15h-6v6M9 21v-6H3"/>',
  plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',
  home:'<path d="m3 10 9-7.5 9 7.5v9a2 2 0 0 1-2 2h-4.5v-7h-5v7H5a2 2 0 0 1-2-2Z"/>',
  orbit:'<path d="M7.5 8C4.2 8.7 2 10.1 2 12s2.2 3.3 5.5 4c1.9.4 5.1.7 8.2.15 4-.8 6.3-2.2 6.3-4.15S19.6 8.6 16 8M9 13l3.1 3.3L9 20"/><circle cx="12" cy="7" r="2"/>',
  pin:'<path d="M19.5 10c0 5.9-7.5 12-7.5 12s-7.5-6.1-7.5-12a7.5 7.5 0 0 1 15 0Z"/><circle cx="12" cy="10" r="2.65"/>',
  map:'<path d="m2 5 6-2.5L16 5l6-2.5V19l-6 2.5L8 19l-6 2.5ZM8 2.5V19M16 5v16.5"/>',
  flask:'<path d="M9 3h6m-5 0v7L4 19c-.6 1 .1 2 1 2h14c1.1 0 1.8-1 1-2l-6-9V3M7 14.5h10M11.5 17.5h.2"/>',
  office:'<rect x="4" y="2.5" width="12" height="19" rx="1.5"/><path d="M16 8h3a1 1 0 0 1 1 1v12.5h-4M8 6.5h.5m3 0h.5m-4 4h.5m3 0h.5m-4 4h.5m3 0h.5m-3 7v-3h2v3"/>',
  factory:'<path d="M2.5 21V10L9 13V9l6.5 3.5L16.6 3H20l1.5 18ZM6 17h1.1m4.2 0h1.1m4.2 0h1.1"/>',
  tram:'<rect x="5" y="4.7" width="14" height="13.8" rx="3"/><path d="M9 2h6m-3 .2v2.5M5 12.5h14m-7 0V5m-3.5 10.5h.1m6.8 0h.1M8 18.5 5.5 22M16 18.5l2.5 3.5"/>',
  x:'<path d="m6 6 12 12M6 18 18 6"/>',left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>'
};
const svg=n=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+drawings[n]+'</svg>';
for(const el of document.querySelectorAll('[data-icon]'))el.insertAdjacentHTML('afterbegin',svg(el.dataset.icon));
const places=[
  {name:'Laboratorium',icon:'flask',point:[-176,28.5,-8],dims:[-176,12,4,126,77,.53,.35],stem:52,
    text:'Dwa skrzydła badawcze łączy szklane atrium. Z tarasu na dachu widać panele fotowoltaiczne i plac przed biurowcem.'},
  {name:'Biurowiec',icon:'office',point:[-63,199,-11],dims:[-78,99,-10,154,250,.58,.055],stem:41,
    text:'Wieża ma 200 m wysokości. Nad przeszklonym lobby i piętrami konferencyjnymi wznoszą się 44 kondygnacje biurowe. Na cofniętym skrzydle, 164 m nad ziemią, znajduje się taras.'},
  {name:'Fabryka I',icon:'factory',point:[78,49,-21],dims:[98,17,-43,308,194,.39,.455],stem:36,
    text:'Układ inspirowany zakładem ID1 w Boise. Z czteropoziomową halą produkcji pamięci DRAM sąsiadują skrzydło testowania wafli, instalacje chłodnicze, stacja uzdatniania wody i strefa dostaw.'},
  {name:'Przystanek',icon:'tram',point:[-46,4.7,104],dims:[-46,3.8,107,102,48,.26,.24],stem:47,
    text:'Dwa przegubowe tramwaje kursują wzdłuż głównej alei kampusu. Z zadaszonego peronu przejście dla pieszych prowadzi na plac przed wieżą.'},
  {name:'Fabryka II',icon:'factory',point:[174,54,-355],dims:[173,19,-359,665,400,.35,.572,37],stem:38,
    text:'Główna hala ma 372 m długości i 172 m szerokości. Łączniki prowadzą do sąsiednich budynków technicznych. Na dachu widać szeregi central wentylacyjnych i instalacje odciągowe.'},
  {name:'Centrum badań',icon:'research',point:[-416,34,-74],dims:[-416,15,-42,380,226,.23,.47],stem:46,
    text:'Szklane atrium łączy dwa skrzydła z zielonymi tarasami. Kładka nad drogą prowadzi z nowego centrum do dotychczasowego laboratorium.'},
  {name:'Plac budowy',icon:'crane',point:[811,48,-417],dims:[772,18,-574,899,852,.37,.796,37],stem:47,
    text:'Na placu o powierzchni około 56 ha trwa montaż elewacji hali o wymiarach 300 × 384 m. W południowo-wschodnim narożniku widać jeszcze stalowy szkielet. Porównaj oba etapy z tej samej perspektywy.'},
  {name:'Logistyka',icon:'hall',point:[-300,21,-443],dims:[-361,6,-375,582,365,.29,.72,41],stem:29,
    text:'Dwie hale magazynowe z placami manewrowymi oraz pawilony biurowe zajmują zachodnią część kampusu. Wzdłuż dróg rozmieszczono trzy zbiorniki retencyjne.'},
  {name:'Modern Plaza',icon:'city',point:[118,242,205],dims:[85,106,210,683,376,.18,.21,38],stem:30,
    text:'Pięć szklanych wież otacza plac między tramwajem a autostradą. Najwyższa ma 244 m. Jej fasada skręca się o 36°. Na wysokości 76 m zaczyna się dwupoziomowa kładka do sąsiedniej wieży.'},
  {name:'Fabryka III',icon:'factory',point:[-69,63,-815],dims:[-81,19,-848,1250,657,.26,.629,38],stem:31,
    text:'Północna hala ma 560 m długości, 200 m szerokości i 46 m wysokości. Za nią znajduje się 440-metrowe zaplecze techniczne. Nad drogą do Fabryki II biegną rurociągi i łącznik pieszy.'},
  {name:'Budowa północna',icon:'crane',point:[-196,41,-1410],dims:[-81,9,-1427,1230,665,.25,.71,39],stem:30,
    text:'Na działce o powierzchni blisko 60 ha powstaje kolejna fabryka. W zachodniej części sześć żurawi obsługuje plac budowy, a na wschodzie wciąż widać wykop pod fundamenty.'},
  {name:'Park przemysłowy',icon:'road',point:[1168,10,321],dims:[1133,10,625,2100,933,.11,.73,39],stem:32,
    text:'Nowy węzeł łączy sześciopasmową autostradę z kampusem i parkiem przemysłowym. Na południu znajdują się magazyny, place dostaw i zbiorniki retencyjne. Po wschodniej stronie przebiega kolej.'}
];
// Supplementary exterior views. Each one uses the same scene and metre scale.
const angles=[
  [['Całość'],['Wejście',-176,10,26,68,35,.29,-.092,49]],
  [['Wieża'],['Z ulicy',-78,76,-10,152,221,.39,-.321,65],['Taras',-61,170,-4,75,47,.97,.298,44]],
  [['Całość'],['Instalacje',133,22,-71,221,163,2.14,.595,41],['Dostawy',155,7,-37,66,40,2.597,.46,48]],
  [['Przystanek'],['Peron',-43,2.1,106,38,19,-.87,.094,53]],
  [['Całość'],['Hala',138,29,-314,439,171,.47,.242,39],['Zaplecze',167,18,-477,457,217,2.92,.544,42]],
  [['Całość'],['Atrium',-416,13,-59,115,66,.055,-.109,54],['Tarasy',-511,29,-56,146,97,.53,.42,48],['Kładka',-235,9,-17,73,43,.37,.11,48]],
  [['Cały plac'],['Montaż',809,28,-345,262,161,.67,.374,43],['Żurawie',746,31,-465,565,397,.64,.452,42]],
  [['Całość'],['Hale',-282,11,-431,332,209,.36,.53,40],['Retencja',-513,3,-425,310,218,-.47,.85,42],['Biura',-513,8,-211,218,101,-.29,.34,40]],
  [['Panorama'],['Plac',62,6,245,86,44,.03,.105,49],['Łącznik',168,81,211,122,82,.08,.19,43],['Wieża',118,119,205,214,309,-.34,-.16,56]],
  [['Całość'],['Hala',-60,27,-815,701,324,.38,.42,40],['Zaplecze',-61,20,-999,603,286,2.77,.57,45]],
  [['Całość'],['Montaż',-264,15,-1396,345,219,.56,.47,45],['Wykop',124,4,-1408,311,191,.29,.68,42]],
  [['Strefa'],['Węzeł',1168,8,325,430,262,.47,.61,40],['Hale',637,9,623,677,355,.43,.48,40],['Kolej',2050,9,490,292,175,-.57,.39,42]]
];
const routes=['laboratorium','wieza','fab1','tramwaj','fab2','badania','budowa','logistyka','plaza','fab3','polnoc','park'];
const angleBar=document.createElement('div');angleBar.className='angles';
$('.focus p').after(angleBar);
let variation=0;
const canvas=$('#model');
const pressed=(id,b)=>$(id).setAttribute('aria-pressed',String(b));
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=T.MathUtils.clamp;
const lerp=T.MathUtils.lerp;
const PI=Math.PI;

async function start(){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
  renderer.setClearColor(0,0);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.needsUpdate=true;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,3.8,15000);
  scene.fog=new T.Fog('#d0e0ec',490,2700);
  const controls=new OrbitControls(camera,canvas);
  controls.enableDamping=true;
  controls.dampingFactor=.115;
  controls.screenSpacePanning=true;
  controls.rotateSpeed=.69;
  controls.zoomSpeed=1.07;
  controls.minPolarAngle=.001;
  controls.maxPolarAngle=PI*.82;
  controls.minDistance=22;controls.maxDistance=11900;
  controls.autoRotateSpeed=.67;
  const hemi=new T.HemisphereLight('#e7f2ff','#e0e6ea',1.72);
  const sun=new T.DirectionalLight('#fff4dd',2.24);
  sun.target.position.set(224,0,-411);
  sun.position.copy(sun.target.position).add(new T.Vector3(-574,501,374).multiplyScalar(2.15));
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-1150,right:1150,bottom:-770,top:830,near:300,far:3400});
  sun.shadow.camera.updateProjectionMatrix();
  const ss=innerWidth<620?2048:Math.min(4096,renderer.capabilities.maxTextureSize);
  sun.shadow.mapSize.set(ss,ss);
  sun.shadow.bias=-.000041;sun.shadow.normalBias=.164;sun.shadow.radius=1.6;
  scene.add(hemi,sun,sun.target);
  const hdr=await new HDRLoader().loadAsync('./assets/sky.hdr');
  const lib=await makeLibrary(scene,hdr);
  const fastDraw=lightPass(renderer,scene,camera,lib.night);
  const groundLOD=landscape(scene,lib,hdr,renderer.capabilities.maxTextureSize);
  const groundTime=makeGround(Object.assign(lib.batch(),{tree:lib.tree,bush:lib.bush}));
  const projectKit=()=>Object.assign(lib.batch(),groundTime,{tree:lib.tree,bush:lib.bush,grove:lib.grove});
  makeDistrict(projectKit());
  const targets=[];
  for(const [idx,fn] of [makeLab,makeOffice,makeFab,makeTransit,makeMegaFab,makeResearch,makeConstruction,makeLogistics,makePlaza,makeExpansion,makeGroundworks,makeHighway].entries()){
    const k=projectKit();
    k.group.name=places[idx].name;
    targets.push(k.group);
    places[idx].update=fn(k);
  }
  lib.finish();
  document.body.classList.add('over');
  let selected=-1,labels=true,plan=false,nightGoal=0,lightT=0,auto=false;
  let tween=null,offsetX=0,offsetY=0,last=0,elapsed=0,progress=0,dirty=true;
  let W=innerWidth,H=innerHeight,base=0;
  let interacting=false;
  for(const [i,p] of places.entries()){
    const b=document.createElement('button');
    b.className='surface pin pin-'+routes[i];b.innerHTML='<b>'+svg(p.icon)+'</b><span>'+p.name+'</span>';
    if([0,1,2,3,4,7,11].includes(i))b.classList.add('minor');
    b.setAttribute('aria-label',p.name);
    b.title='Pokaż z bliska – '+p.name;
    b.onclick=()=>focus(i);
    $('#pins').append(b);p.button=b;p.anchor=new T.Vector3(...p.point);
  }
  for(const i of [8,5,1,0,2,4,9,7,6,10,3,11]){
    const b=document.createElement('button'),p=places[i];
    b.innerHTML=svg(p.icon)+'<span>'+p.name+'</span>';
    b.onclick=()=>{$('#places').hidePopover();focus(i)};
    $('#places').append(b);
  }
  function time(t){
    lib.setTime(t);groundTime(t);
    hemi.color.set('#cadfff').lerp(new T.Color('#96bbff'),t);
    hemi.groundColor.set('#c7c2b9').lerp(new T.Color('#678ac1'),t);
    hemi.intensity=lerp(1.52,.43,t);
    sun.color.set('#fff0d4').lerp(new T.Color('#87baff'),t);
    sun.intensity=lerp(3.08,.48,t);
    scene.fog.color.set('#c6dcef').lerp(new T.Color('#20365b'),t);
  }
  function setNight(on) {
    nightGoal=on?1:0;pressed('#night',on);pressed('#day',!on);
    document.body.classList.toggle('dark',on);
  }
  function dropOrbit(){
    auto=false;pressed('#orbit',false);controls.autoRotate=false;
  }
  function spherical(){
    const a=new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    return {yaw:a.theta,pitch:PI/2-a.phi,look:controls.target.clone(),z:base/a.radius,fov:camera.fov,dx:offsetX,dy:offsetY};
  }
  function offset(dx,dy){
    offsetX=dx;offsetY=dy;
    camera.setViewOffset(W,H,-dx,-dy,W,H);
  }
  function apply(v){
    controls.target.copy(v.look);
    camera.position.setFromSphericalCoords(base/v.z,PI/2-v.pitch,v.yaw).add(v.look);
    camera.position.y=Math.max(2.4,camera.position.y);
    camera.fov=v.fov;offset(v.dx,v.dy);camera.updateProjectionMatrix();camera.lookAt(v.look);
    controls.update();dirty=true;
  }
  function orient(v,instant=false,ms=.92){
    tween=null;
    const was=controls.enableDamping;
    controls.enableDamping=false;controls.autoRotate=false;controls.update();controls.enableDamping=was;
    if(instant||reduced){apply(v);return}
    const from=spherical();
    const diff=v.yaw-from.yaw;
    v.yaw=from.yaw+Math.atan2(Math.sin(diff),Math.cos(diff));
    tween={from,v,duration:ms,t:0};
  }
  function preset(){
    let yaw=.318,pitch=.565,z=1,look=new T.Vector3(130,20,-390),dx=0,dy=0,fov=36;
    if(W/H<.93){
      yaw=-.16; pitch=.82; z=1.04; look.set(190,24,-540);
    }
    if(selected>=0){
      const [x,y,a,w,h,theta,angle,angleFov]=variation?angles[selected][variation].slice(1):places[selected].dims;
      look.set(x,y,a);yaw=theta;pitch=angle;
      const side=W>690;
      const occupied=side?(W>850?318:245):0;
      dx=occupied*.46;dy=side?0:Math.min(68,H*.063);
      if(selected===3&&!variation)dy+=.092*H;
      if(selected===1&&!variation)dy+=side?-.026*H:.033*H;
      fov=angleFov||(selected===3?41:35);
      const span=Math.max(w*H/(W-occupied-30),h*H/(H-(side?83:Math.min(H*.37,280))));
      z=base*2*Math.tan(fov*PI/360)/span;
      if(selected===1&&variation===1){pitch=-Math.asin(69*z/base);dy+=.033*H;if(!side)yaw=.026}
      if(!side&&selected===1&&variation===0)z*=.924;
    }
    if(plan){
      pitch=PI/2-.001;
      yaw=0;fov=W/H<.82?42:19;
      look.set(660,0,-325);dy=0;
      const span=Math.max(3150*H/(W-25),2850*H/(H-(H>610?174:124)));
      z=base*2*Math.tan(fov*PI/360)/span;
    }
    return {yaw,pitch,z:clamp(z,base/11700,base/25),look,dx,dy,fov};
  }
  function fit(){
    W=innerWidth;H=innerHeight;
    renderer.setPixelRatio(Math.min(2,Math.max(1.1,devicePixelRatio),Math.sqrt(3.1e6/(W*H))));
    renderer.setSize(W,H,false);
    base=Math.max(2200,2280*H/W/(2*Math.tan(18*PI/180)));
    camera.aspect=W/H;
    camera.updateProjectionMatrix();
    orient(preset(),true);
  }
  function anglesFor(i){
    angleBar.replaceChildren();
    angles[i].forEach(([name],n)=>{
      const el=document.createElement('button');
      el.textContent=name;el.setAttribute('aria-pressed',String(n===variation));
      el.onclick=()=>{
        variation=n;dropOrbit();
        for(const [j,item] of Array.from(angleBar.children).entries())item.setAttribute('aria-pressed',String(j===n));
        orient(preset(),false,1.14);
      };
      angleBar.append(el);
    });
  }
  function focus(i,angle=0,instant=false){
    if(i===3 && selected!==3) {
      elapsed=progress=0;
      places[3].update(0);
    }
    variation=angle;
    selected=i; plan=false;dropOrbit();pressed('#plan',false);
    pressed('#tags',i<0&&labels);
    $('.focus').hidden=i<0;
    $('#compare').hidden=i!==6;
    if(i>=0){
      const p=places[i];anglesFor(i);
      $('.focus h2').textContent=p.name;
      $('#focus-ico').innerHTML=svg(p.icon);
      $('.focus p').textContent=p.text;
      $('.focus-nav span').textContent=String(i+1).padStart(2,'0')+' / '+places.length;
    }
    orient(preset(),instant);dirty=true;
  }
  for(const [i,b] of [...document.querySelectorAll('#compare button')].entries()){
    b.onclick=()=>{
      const ready=i===1;
      places[6].update(ready);
      pressed('#build',!ready);pressed('#built',ready);
      renderer.shadowMap.needsUpdate=true;dirty=true;
    };
  }
  function setPlan(on){
    plan=on;dropOrbit();variation=0;selected=-1;
    $('.focus').hidden=true;pressed('#plan',plan);pressed('#tags',labels);
    orient(preset());
  }
  function toggleAuto(){
    if(auto){dropOrbit();return}
    if(plan){setPlan(false)}
    auto=true;pressed('#orbit',true);
  }
  function zoomBy(f){
    const v=spherical();v.z=clamp((tween?.v.z||v.z)*f,base/controls.maxDistance,base/controls.minDistance);
    orient(v,false,.28);
  }
  function toggleTags(){
    if(selected>=0){focus(-1);labels=true}else labels=!labels;
    pressed('#tags',labels);dirty=true;
  }
  function updateProjection(){
    const occupied=[];
    camera.updateMatrixWorld();
    const small=W<=690;

    const {yaw}=spherical();
    $('#compass svg').style.transform='rotate('+(yaw*180/PI)+'deg)';
    const d=controls.getDistance();
    groundLOD(camera);
    camera.near=clamp(d*.042,.45,235);
    camera.updateProjectionMatrix();
    $('#pins').classList.toggle('overview',plan||d>1220);
    for(const i of [8,10,9,6,5,1,11,4,7,0,2,3]){
      const p=places[i],b=p.button;
      const v=p.anchor.clone().project(camera);
      const x=(v.x+1)*.5*W,y=(1-v.y)*.5*H;
      const w=b.offsetWidth,h=b.offsetHeight;
      let stem=plan?(small?11:22):Math.min(p.stem,Math.max(22,H*.063))*(small?.58:1);
      if(b.classList.contains('minor')&&(plan||d>1220))stem=small?7:13;
      let left=clamp(x,w/2+6,W-w/2-6);
      if(small&&d>1220&&!plan){
        if(i===1||i===6)left=clamp(x+32,w/2+5,W-w/2-5);
        if(i===4||i===5)left=clamp(x-32,w/2+5,W-w/2-5);
        if(i===5)stem=12;
        if(i===4)stem=7;
        if(i===6)stem=47;
      }
      if(small&&i===1&&!plan)stem+=20;
      if(W/H<.72&&i===3&&!plan)stem=11;
      if(W/H<.81&&i===2&&!plan)stem+=10;
      const topLimit=(x-w/2<Math.min(448,W*.35)||x+w/2>W*.77)?Math.min(98,H*.125):7;
      stem=Math.min(stem,y-h-topLimit);
      let visible=w>0&&v.z<1&&v.z>0&&labels&&selected===-1&&x>2&&x<W-2&&y>h+topLimit+7&&y<H-8;
      if(!plan&&d>1480&&[0,2,3,4,7].includes(i))visible=false;
      if(visible){
        let attempts=0;
        while(occupied.some(q=>Math.abs(q.x-left)<(w+q.w)/2+4 && Math.abs(q.y-y+stem+h/2)<h+4)&&attempts<4) {
          stem+=h+5;attempts++;
        }
        if(y-stem-h<topLimit-1)visible=false;
        if(visible)occupied.push({x:left,y:y-stem-h/2,w});
      }
      b.classList.toggle('invisible',!visible);b.tabIndex=visible?0:-1;
      b.setAttribute('aria-hidden',String(!visible));
      if(!visible)continue;
      b.style.left=left.toFixed(1)+'px';b.style.top=y.toFixed(1)+'px';b.style.setProperty('--stem',stem.toFixed(1)+'px');
      b.style.setProperty('--shift',(x-left).toFixed(1)+'px');
    }
    $('#in').disabled=d<=controls.minDistance+.015;
    $('#out').disabled=d>=controls.maxDistance-.015;
    scene.fog.near=Math.max(130,d-340);
    scene.fog.far=scene.fog.near+(plan?7600:4370);
  }
  $('#day').onclick=()=>setNight(false);$('#night').onclick=()=>setNight(true);
  $('#orbit').onclick=toggleAuto;
  $('#tags').onclick=toggleTags;
  $('#plan').onclick=()=>setPlan(!plan);
  $('#in').onclick=()=>zoomBy(1.3);$('#out').onclick=()=>zoomBy(1/1.3);
  $('#close').onclick=$('#reset').onclick=()=>focus(-1);
  $('#prev').onclick=()=>focus((selected+places.length-1)%places.length);$('#next').onclick=()=>focus((selected+1)%places.length);
  $('#compass').onclick=()=>{
    dropOrbit();const v=spherical();v.yaw=0;orient(v);
  };
  if(!document.fullscreenEnabled)$('#expand').style.display='none';
  $('#expand').onclick=async()=>{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  };
  document.addEventListener('fullscreenchange',()=>{
    const full=!!document.fullscreenElement;
    $('#expand').innerHTML=svg(full?'shrink':'expand');
    $('#expand').title=full?'Zamknij pełny ekran':'Pełny ekran';
    $('#expand').setAttribute('aria-label',$('#expand').title);
  });
  controls.addEventListener('start',()=>{dropOrbit();tween=null;interacting=true});
  controls.addEventListener('end',()=>{interacting=false});
  controls.addEventListener('change',()=>{
    if(camera.position.y<2.4){
      camera.position.y=2.4;
      camera.lookAt(controls.target);
    }
    if(plan&&!tween&&interacting&&controls.getPolarAngle()>.009){plan=false;pressed('#plan',false)}
    dirty=true;
  });
  window.addEventListener('keydown',e=>{
    if(exporting)return;
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    const key=e.key.toLowerCase();
    if(key==='r'||key==='escape')focus(-1);
    if(key==='+'||key==='=')zoomBy(1.22);
    if(key==='-')zoomBy(1/1.22);
    if(selected>=0&&key==='arrowleft')$('#prev').click();
    if(selected>=0&&key==='arrowright')$('#next').click();
    if(/^[1-9]$/.test(key))focus(Number(key)-1);
  });
  let down;
  const raycaster=new T.Raycaster();
  canvas.addEventListener('pointerdown',e=>{down=down?null:{x:e.clientX,y:e.clientY,id:e.pointerId}});
  canvas.addEventListener('pointercancel',()=>down=null);
  canvas.addEventListener('pointerup',e=>{
    const d=down;down=null;
    if(!d||d.id!==e.pointerId||e.button!==0||Math.hypot(e.clientX-d.x,e.clientY-d.y)>4)return;
    raycaster.setFromCamera(new T.Vector2(e.clientX/W*2-1,1-e.clientY/H*2),camera);
    const hit=raycaster.intersectObjects(targets,true).find(r=>r.object.material.opacity>.35&&r.object.parent.visible);
    if(hit){
      let o=hit.object;while(o.parent!==scene)o=o.parent;
      const i=targets.indexOf(o);if(i!==selected)focus(i);
    }
  });
  let live=false,exporting=false;
  window.addEventListener('resize',()=>{if(!exporting)fit()});
  time(0);fit();
  function openLink(){
    const [page,view]=location.hash.slice(1).split('/');
    const n=routes.indexOf(page);
    if(page==='plan'){setPlan(true);return}
    focus(n,angles[n]?.[Number(view)]?Number(view):0,true);
  }
  if(location.hash)openLink();
  window.addEventListener('hashchange',openLink);
  // Bake one daylight reflection probe. No extra six-view pass during orbit.
  const capture=new T.WebGLCubeRenderTarget(384,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,colorSpace:T.SRGBColorSpace});
  const probe=new T.CubeCamera(.6,7680,capture);
  probe.position.set(-78,58,-10);
  targets[1].visible=false;
  probe.update(renderer,scene);
  targets[1].visible=true;
  renderer.shadowMap.needsUpdate=true;
  lib.probe.value=capture.texture;
  const engine=qualityEngine(renderer,scene,camera,lib,sun,hdr,fastDraw);
  function quality(real){
    engine.set(real);
    pressed('#fast',!engine.real);pressed('#real',engine.real);
    dirty=true;
  }
  const paint=engine.draw;
  $('#real').disabled=!engine.supported;
  $('#fast').onclick=()=>quality(false);$('#real').onclick=()=>quality(true);
  quality(!location.search.includes('fast'));
  // Render the live geometry in overlapping tiles. Each tile has a 40px border
  // for the contact shading kernel. Only the visible inner pixels reach the PNG.
  const dialog=$('#exposure');
  $('#cancel').onclick=()=>dialog.close();
  $('#photo').onclick=async()=>{
    if(exporting||!live)return;
    exporting=true;
    const status=dialog.querySelector('p'),meter=dialog.querySelector('progress');
    status.textContent='Renderowanie 8K';meter.value=0;meter.hidden=false;
    $('#cancel').textContent='Anuluj';
    dialog.showModal();
    const landscape=W>=H,width=landscape?7680:4320,height=landscape?4320:7680;
    const tw=width/4,th=height/4,pad=40;
    const out=document.createElement('canvas'),ratio=renderer.getPixelRatio();
    const saved=spherical();
    let failed=false;
    try{
      out.width=width;out.height=height;
      const ctx=out.getContext('2d',{alpha:false});
      if(!ctx)throw Error('Brak pamięci na obraz 8K');
      renderer.setPixelRatio(1);
      renderer.setSize(tw+pad*2,th+pad*2,false);
      const desired=width/height;
      const factor=Math.max(1,(W-(selected>=0&&W>690?318:0))/H/desired);
      camera.fov=T.MathUtils.radToDeg(2*Math.atan(Math.tan(T.MathUtils.degToRad(saved.fov)*.5)*factor));
      for(let j=0;j<4;j++)for(let i=0;i<4;i++){
        await new Promise(resolve=>setTimeout(resolve,10));
        if(!dialog.open)return;
        camera.setViewOffset(width,height,i*tw-pad,j*th-pad,tw+2*pad,th+2*pad);
        paint();
        ctx.drawImage(canvas,pad,pad,tw,th,i*tw,j*th,tw,th);
        meter.value=j*4+i+1;
      }
      status.textContent='Zapisywanie obrazu PNG…';
      const file=await new Promise(resolve=>out.toBlob(resolve,'image/png'));
      if(!file)throw Error('Nie udało się utworzyć obrazu');
      if(!dialog.open)return;
      const link=document.createElement('a');
      link.href=URL.createObjectURL(file);
      link.download='Micron-'+(routes[selected]||'kampus')+'-8K.png';
      link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    }catch(error){
      failed=true;meter.hidden=true;$('#cancel').textContent='Zamknij';
      status.textContent='Nie udało się zapisać obrazu 8K. '+error.message;
    }finally{
      out.width=out.height=1;
      renderer.setPixelRatio(ratio);renderer.setSize(W,H,false);
      apply(saved);updateProjection();paint();
      exporting=false;
      if(W!==innerWidth||H!==innerHeight)fit();
      if(!failed)dialog.close();
    }
  };
  let trafficTime=0;
  function frame(ms) {
    requestAnimationFrame(frame);
    const delta=last?Math.min(.27,(ms-last)/1000):0;last=ms;
    if(document.hidden||exporting)return;
    if(tween){
      const {from,v,duration}=tween;
      tween.t=Math.min(1,tween.t+delta/duration);
      const t=tween.t, u=t*t*t*(t*(t*6-15)+10);
      apply({fov:lerp(from.fov,v.fov,u),yaw:lerp(from.yaw,v.yaw,u),pitch:lerp(from.pitch,v.pitch,u),look:from.look.clone().lerp(v.look,u),z:Math.exp(lerp(Math.log(from.z),Math.log(v.z),u)),dx:lerp(from.dx,v.dx,u),dy:lerp(from.dy,v.dy,u)});
      if(t>=1)tween=null;
    }else{
      controls.autoRotate=auto;
      controls.update(delta);
    }
    if(lightT!==nightGoal) {
      lightT=reduced?nightGoal:clamp(lightT+Math.sign(nightGoal-lightT)*delta*1.72,0,1);
      time(lightT);dirty=true;
    }
    if(!reduced){
      elapsed+=delta;trafficTime+=delta;
      if(elapsed-progress>1/32){
        if(places[3].update(elapsed))dirty=true;
        if(places[11].update(trafficTime))dirty=true;
        progress=elapsed;
      }
    }
    if(!dirty)return;
    updateProjection();
    paint();
    dirty=false;
    if(!live){
      live=true;
      $('#loading').classList.add('loaded');document.body.dataset.ready='true';
      setTimeout(()=>$('#loading').hidden=true,500);
    }
  }
  requestAnimationFrame(frame);
}
start().catch(e=>{
  console.error(e);$('#loading div').style.display='none';
  $('#loading p').textContent='Nie można otworzyć modelu. Sprawdź obsługę WebGL 2 i odśwież stronę. '+e.message;
});
