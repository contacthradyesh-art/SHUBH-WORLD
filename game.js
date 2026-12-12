import * as THREE from 'three';

const canvas = document.querySelector('#world');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x93c7ee);
scene.fog = new THREE.Fog(0x93c7ee, 120, 330);
const camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, .1, 900);
const clock = new THREE.Clock();
const keys = new Set();
const $ = (s) => document.querySelector(s);
const msg = $('#message');

scene.add(new THREE.HemisphereLight(0xdaf1ff, 0x45613b, 2.2));
const sun = new THREE.DirectionalLight(0xfff0ca, 2.4); sun.position.set(90, 130, 50); sun.castShadow = true; sun.shadow.mapSize.set(2048,2048); scene.add(sun);

const roadMat = new THREE.MeshStandardMaterial({ color: 0x242c34, roughness: .88 });
const grassMat = new THREE.MeshStandardMaterial({ color: 0x437e47, roughness: 1 });
const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0xb1b4ae, roughness: 1 });
const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf5f0dd });
const redMat = new THREE.MeshStandardMaterial({ color: 0xe14b45, emissive: 0x230000 });
const goldMat = new THREE.MeshStandardMaterial({ color: 0xf3ba35, emissive: 0x5b3500 });
const ground = mesh(new THREE.PlaneGeometry(600,600), grassMat, 0,0,0); ground.rotation.x = -Math.PI/2; ground.receiveShadow = true;

function mesh(geo, material, x=0,y=0,z=0) { const m = new THREE.Mesh(geo, material); m.position.set(x,y,z); m.castShadow = true; m.receiveShadow = true; scene.add(m); return m; }
function group(x=0,y=0,z=0) { const g=new THREE.Group(); g.position.set(x,y,z); scene.add(g); return g; }
function box(g,w,h,d,mat,x=0,y=h/2,z=0){ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m; }
function cylinder(g,r1,r2,h,mat,x=0,y=h/2,z=0){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,12),mat);m.position.set(x,y,z);m.castShadow=true;g.add(m);return m;}
function show(text, time=2200) { msg.textContent=text; msg.style.display='block'; clearTimeout(show.timer); show.timer=setTimeout(()=>msg.style.display='none',time); }

// City grid
for (let i=-240;i<=240;i+=60) {
  const h = mesh(new THREE.BoxGeometry(600,.12,16), roadMat, 0,.06,i); h.receiveShadow=true;
  const v = mesh(new THREE.BoxGeometry(16,.12,600), roadMat, i,.06,0); v.receiveShadow=true;
  for(let p=-280;p<=280;p+=16) {
    const a=mesh(new THREE.BoxGeometry(7,.03,.35),whiteMat,p,.13,i); const b=mesh(new THREE.BoxGeometry(.35,.03,7),whiteMat,i,.13,p); a.castShadow=b.castShadow=false;
  }
}
const cityColors=[0x6b7887,0xa97f66,0x597483,0x8a8e93,0x9e7762,0x607977];
for(let gx=-210;gx<=210;gx+=60) for(let gz=-210;gz<=210;gz+=60) {
  if ((Math.abs(gx)<70 && Math.abs(gz)<70) || (gx===-210 && gz===-210)) continue;
  const g=group(gx+30,0,gz+30); const n=1+((Math.abs(gx*7+gz*5)/60)|0)%3;
  for(let k=0;k<n;k++) { const w=13+(k*5)%8,d=14+(k*7)%9,h=18+((gx*3+gz*5+k*17)%47+47)%47; const m=new THREE.MeshStandardMaterial({color:cityColors[(k+gx/60+gz/60+18)%cityColors.length],roughness:.75}); box(g,w,h,d,m,-15+(k%2)*28,h/2,-13+(k>1?25:0)); }
}

// Roads, labels, landmarks
function sign(text,x,z,color=0x203b50){ const c=document.createElement('canvas'); c.width=512;c.height=128; const q=c.getContext('2d');q.fillStyle='#0b2035';q.fillRect(0,0,512,128);q.fillStyle='#fff';q.font='bold 48px sans-serif';q.textAlign='center';q.fillText(text,256,76); const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),color}));s.position.set(x,8,z);s.scale.set(20,5,1);scene.add(s); }
function landmark(title,x,z,color,kind) { const g=group(x,0,z); const mat=new THREE.MeshStandardMaterial({color,roughness:.65}); box(g,34,10,25,mat,0,5,0);box(g,38,2,29,whiteMat,0,11,0);sign(title,x,z-16); if(kind==='police'){ for(let i=-12;i<=12;i+=6) cylinder(g,.5,.5,4,whiteMat,i,14,0); } if(kind==='garage'){ box(g,27,7,.4,new THREE.MeshStandardMaterial({color:0x24313e}),0,4,-12.7); } }
landmark('POLICE STATION',-120,-120,0x53667a,'police'); landmark('SHUBH MANSION',-180,120,0xe7d4af); landmark('PRIVATE GARAGE',-138,120,0x445d72,'garage');
const base=group(160,-.01,-170); const sand=new THREE.MeshStandardMaterial({color:0xc4ae78,roughness:1});box(base,118,.2,90,sand,0,.1,0); for(let i=-50;i<=50;i+=20) box(base,14,10,14,new THREE.MeshStandardMaterial({color:0x60705c}),i,5,20);sign('MILITARY BASE',160,-225,0x4e603e);

function createTank(x,z){const g=group(x,1,z);const dark=new THREE.MeshStandardMaterial({color:0x405d40});box(g,16,4,9,dark,0,2,0);box(g,8,2,7,dark,0,5,0);const barrel=new THREE.Mesh(new THREE.CylinderGeometry(.65,.65,13,8),dark);barrel.rotation.z=-Math.PI/2;barrel.position.set(8,5,0);g.add(barrel);for(const s of [-1,1])for(const t of [-1,1])cylinder(g,2,2,1,new THREE.MeshStandardMaterial({color:0x161b18}),t*5,1.5,s*4).rotation.z=Math.PI/2;}
function createHeli(x,z){const g=group(x,8,z),mat=new THREE.MeshStandardMaterial({color:0x345f6e,metalness:.15}); const body=new THREE.Mesh(new THREE.SphereGeometry(4,14,10),mat);body.scale.set(1.6,.8,.8);g.add(body);box(g,10,.5,.7,mat,8,0,0); for(const r of [-1,1]){const blade=box(g,17,.13,.4,new THREE.MeshStandardMaterial({color:0x202225}),0,4,0);blade.rotation.y=r*Math.PI/2;} cylinder(g,.16,.16,4,new THREE.MeshStandardMaterial({color:0x222}),0,2,0);}
createTank(130,-165);createHeli(185,-190);

// Trees
function tree(x,z){const g=group(x,0,z);cylinder(g,.5,.75,4,new THREE.MeshStandardMaterial({color:0x65452f}),0,2,0);const leaf=new THREE.MeshStandardMaterial({color:0x276b3a});const c=new THREE.Mesh(new THREE.ConeGeometry(3.6,9,8),leaf);c.position.y=7;c.castShadow=true;g.add(c);} for(let i=0;i<50;i++)tree(-280+(i*47)%560,-280+(i*83)%560);

// Original articulated player character: head, face, shirt, arms, jeans and shoes.
const player=group(-170,0,108); const skin=new THREE.MeshStandardMaterial({color:0x8b542c,roughness:.7});const clothes=new THREE.MeshStandardMaterial({color:0x234e91,roughness:.8});const jeans=new THREE.MeshStandardMaterial({color:0x172d55,roughness:.9});const shoe=new THREE.MeshStandardMaterial({color:0x161b22,roughness:.9});
const torso=cylinder(player,.68,.82,1.7,clothes,0,3.15,0); const neck=cylinder(player,.22,.22,.32,skin,0,4.15,0);const head=new THREE.Mesh(new THREE.SphereGeometry(.68,16,12),skin);head.position.y=4.75;head.castShadow=true;player.add(head);
const hair=new THREE.Mesh(new THREE.SphereGeometry(.7,16,10,0,Math.PI*2,0,Math.PI*.4),new THREE.MeshStandardMaterial({color:0x1b1614}));hair.position.y=4.96;hair.castShadow=true;player.add(hair);
for(const x of [-.23,.23]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),new THREE.MeshStandardMaterial({color:0x171b20}));eye.position.set(x,4.78,-.62);player.add(eye);}
const limbs=[];for(const x of [-.7,.7]) {const arm=cylinder(player,.16,.2,1.55,clothes,x,3.3,0);arm.rotation.z=x*.22;const hand=new THREE.Mesh(new THREE.SphereGeometry(.2,10,8),skin);hand.position.set(x*1.18,2.5,0);player.add(hand);limbs.push(arm,hand);}
for(const x of [-.32,.32]) {const leg=cylinder(player,.22,.27,1.75,jeans,x,1.25,0);const foot=box(player,.34,.22,.62,shoe,x,.18,-.18);limbs.push(leg,foot);}
player.rotation.y=.5;

function carModel(type='sport', color=0xd63d36, police=false){
 const g=new THREE.Group(), bodyMat=new THREE.MeshStandardMaterial({color,metalness:.22,roughness:.32}), tire=new THREE.MeshStandardMaterial({color:0x111317,roughness:1}), glass=new THREE.MeshStandardMaterial({color:0x18374a,metalness:.5,roughness:.2});
 const dims=type==='suv'?[4.5,1.65,8]:type==='super'?[4.4,1.15,8.3]:[4,1.25,7.4];
 const body=box(g,dims[0],dims[1],dims[2],bodyMat,0,dims[1]/2,0);body.geometry.translate(0,0,0);const cabin=box(g,dims[0]*.75,dims[1]*.7,dims[2]*.46,glass,0,dims[1]*1.14,-.25);
 for(const x of [-dims[0]*.52,dims[0]*.52])for(const z of [-dims[2]*.31,dims[2]*.31]){const wheel=cylinder(g,.78,.78,.55,tire,x,.8,z);wheel.rotation.z=Math.PI/2;}
 const lightMat=new THREE.MeshStandardMaterial({color:0xfff1ad,emissive:0xffbf20,emissiveIntensity:1});box(g,dims[0]*.18,.28,.15,lightMat,-dims[0]*.28,.8,-dims[2]/2-.02);box(g,dims[0]*.18,.28,.15,lightMat,dims[0]*.28,.8,-dims[2]/2-.02);
 if(police){const bar=box(g,2.3,.25,.45,redMat,0,dims[1]*1.55,0);const blue=new THREE.MeshStandardMaterial({color:0x2676e8,emissive:0x123eaa});box(g,1.1,.28,.47,blue,-.58,dims[1]*1.55,0);box(g,1.1,.28,.47,redMat,.58,dims[1]*1.55,0);}
 return {g,dims};
}
const cars=[], traffic=[];
function spawnCar(type,color,x,z,rot=0,police=false){const o=carModel(type,color,police);scene.add(o.g);o.g.position.set(x,0,z);o.g.rotation.y=rot;const car={...o,vel:0,occupied:false,police,traffic:false};cars.push(car);return car;}
const garageCar=spawnCar('super',0xffa52f,-140,110,-Math.PI/2);spawnCar('suv',0x2f719f,-130,104,-Math.PI/2);spawnCar('sport',0xd94145,-150,104,-Math.PI/2);
function spawnTraffic(x,z,rot,speed){const car=spawnCar('sport',[0x3767aa,0xe0a33a,0x963e56,0xdad8cf][traffic.length%4],x,z,rot);car.traffic=true;car.route=rot%Math.PI===0?'x':'z';car.cruise=speed;traffic.push(car);} for(let i=-210;i<=210;i+=70){spawnTraffic(i,-8,0,15);spawnTraffic(i,8,Math.PI,12);spawnTraffic(-8,i,Math.PI/2,14);spawnTraffic(8,i,-Math.PI/2,13);}

let controlledCar=null, wanted=0, money=250000, raceIndex=-1, pulseCooldown=0;
const police=[];
function spawnPolice(){ if(police.length>=wanted) return; const angle=Math.random()*Math.PI*2;const c=spawnCar('suv',0xe7e7e7,player.position.x+Math.cos(angle)*70,player.position.z+Math.sin(angle)*70,angle+Math.PI,true);c.pursuit=true;police.push(c); }
function setWanted(n){wanted=Math.max(0,Math.min(5,n));$('#wanted').textContent=Array.from({length:5},(_,i)=>i<wanted?'★':'☆').join(' ');for(let i=0;i<wanted;i++)spawnPolice();}

const racePoints=[new THREE.Vector3(65,0,65),new THREE.Vector3(180,0,25),new THREE.Vector3(190,0,160),new THREE.Vector3(40,0,185),new THREE.Vector3(-45,0,70)];
const beacons=[]; function beacon(p,i){const g=group(p.x,.1,p.z);const ring=new THREE.Mesh(new THREE.TorusGeometry(3.5,.27,8,20),goldMat);ring.rotation.x=Math.PI/2;g.add(ring);const b={g,p,active:i===0};g.visible=i===0;beacons.push(b);}racePoints.forEach(beacon);
function startRace(){raceIndex=0;beacons.forEach((b,i)=>b.g.visible = (i===0));$('#mission').textContent='RACE STARTED — drive through the gold checkpoints!';show('Race started! Follow the gold beacon.');}
function updateRace(){if(raceIndex<0)return;const b=beacons[raceIndex];if(player.position.distanceTo(b.p)<8){b.g.visible=false;raceIndex++;if(raceIndex===beacons.length){money+=5000;$('#money').textContent=money.toLocaleString();raceIndex=-1;$('#mission').textContent='Race won! $5,000 added. Explore SHUBH WORLD.';show('RACE WON! +$5,000');}else{beacons[raceIndex].g.visible=true;show('Checkpoint!');}}}

function nearestCar(){let best=null,d=6;for(const c of cars){if(c.traffic||c.pursuit)continue;const q=player.position.distanceTo(c.g.position);if(q<d){best=c;d=q;}}return best;}
function enterExit(){if(controlledCar){const c=controlledCar;c.occupied=false;player.visible=true;player.position.copy(c.g.position).add(new THREE.Vector3(3,0,0).applyAxisAngle(new THREE.Vector3(0,1,0),c.g.rotation.y));controlledCar=null;show('On foot');return;}const c=nearestCar();if(c){controlledCar=c;c.occupied=true;player.visible=false;show('Driving '+(c.police?'police SUV':'your vehicle'));}else show('Move closer to a parked car.');}
function summon(type){const colors={sport:0xe03f34,suv:0x335f92,super:0xf6a62c};const c=spawnCar(type,colors[type],-138,94,-Math.PI/2);show(type.toUpperCase()+' delivered at your garage');$('#phone').classList.remove('show');}

function action(){if(controlledCar){if(pulseCooldown>0)return;pulseCooldown=.75;setWanted(wanted+1);const p=controlledCar.g.position;const wave=new THREE.Mesh(new THREE.RingGeometry(2,2.5,32),new THREE.MeshBasicMaterial({color:0x77d5ff,side:THREE.DoubleSide,transparent:true,opacity:.9}));wave.rotation.x=-Math.PI/2;wave.position.copy(p);scene.add(wave);let s=1;const tick=()=>{s+=.3;wave.scale.setScalar(s);wave.material.opacity-=.08;if(wave.material.opacity>0)requestAnimationFrame(tick);else scene.remove(wave);};tick();show('Pulse emitted — police alerted!');}else if(raceIndex<0&&player.position.distanceTo(racePoints[0])<22)startRace();else show('Find the glowing race start, or enter a car.');}

function moveCar(c,dt,ai=false){const forward=(ai?1:(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0));const steer=(ai?0:(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0));if(ai)c.vel=c.cruise||20;else{c.vel+=forward*34*dt;c.vel*=Math.pow(.18,dt);c.vel=THREE.MathUtils.clamp(c.vel,-12,48);c.g.rotation.y-=steer*dt*1.75*Math.min(1,Math.abs(c.vel)/8)*(c.vel>=0?1:-1);} c.g.translateZ(-c.vel*dt);c.g.position.x=THREE.MathUtils.clamp(c.g.position.x,-285,285);c.g.position.z=THREE.MathUtils.clamp(c.g.position.z,-285,285);}
function updateTraffic(c,dt){moveCar(c,dt,true);if(c.route==='x'){if(Math.abs(c.g.position.x)>280)c.g.position.x*=-1;}else if(Math.abs(c.g.position.z)>280)c.g.position.z*=-1;}
function updatePolice(c,dt){const target=controlledCar?controlledCar.g.position:player.position;const desired=Math.atan2(target.x-c.g.position.x,target.z-c.g.position.z);let diff=((desired-c.g.rotation.y+Math.PI)%(Math.PI*2))-Math.PI;c.g.rotation.y+=diff*dt*1.4;c.vel=22+wanted*2;c.g.translateZ(-c.vel*dt);if(c.g.position.distanceTo(target)<7&&wanted>0&&!controlledCar){setWanted(Math.max(0,wanted-1));show('Police stopped you. Wanted level lowered.');}}
let camYaw=.55,camPitch=.38,drag=false,last={x:0,y:0};
canvas.addEventListener('pointerdown',e=>{drag=true;last={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);});canvas.addEventListener('pointermove',e=>{if(!drag)return;camYaw-=(e.clientX-last.x)*.006;camPitch=THREE.MathUtils.clamp(camPitch+(e.clientY-last.y)*.004,.16,.8);last={x:e.clientX,y:e.clientY};});canvas.addEventListener('pointerup',()=>drag=false);
function updateCamera(dt){const target=controlledCar?controlledCar.g.position:player.position;const dist=controlledCar?15:11;const offset=new THREE.Vector3(Math.sin(camYaw)*Math.cos(camPitch)*dist,Math.sin(camPitch)*dist+3,Math.cos(camYaw)*Math.cos(camPitch)*dist);camera.position.lerp(target.clone().add(offset),1-Math.pow(.001,dt));camera.lookAt(target.x,target.y+(controlledCar?1.5:2),target.z);}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);}addEventListener('resize',resize);resize();
addEventListener('keydown',e=>{keys.add(e.code);if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();if(e.code==='KeyE')enterExit();if(e.code==='KeyF')$('#phone').classList.toggle('show');if(e.code==='Space')action();});addEventListener('keyup',e=>keys.delete(e.code));
$('#close-phone').onclick=()=>$('#phone').classList.remove('show');document.querySelectorAll('#phone [data-car]').forEach(b=>b.onclick=()=>summon(b.dataset.car));
document.querySelectorAll('#touch button[data-key]').forEach(b=>{const k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();if(k==='KeyE')enterExit();else if(k==='KeyF')$('#phone').classList.toggle('show');else if(k==='Space')action();else keys.add(k);});['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,()=>keys.delete(k)));});

function animate(){const dt=Math.min(clock.getDelta(),.05);let walking=false;if(controlledCar){moveCar(controlledCar,dt);player.position.copy(controlledCar.g.position);}else{const f=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0),s=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0);const v=new THREE.Vector3(s,0,-f);if(v.lengthSq()){walking=true;v.normalize().applyAxisAngle(new THREE.Vector3(0,1,0),camYaw);player.position.addScaledVector(v,dt*11);player.rotation.y=Math.atan2(v.x,v.z);}player.position.x=THREE.MathUtils.clamp(player.position.x,-286,286);player.position.z=THREE.MathUtils.clamp(player.position.z,-286,286);}const gait=walking?Math.sin(clock.elapsedTime*11)*.48:0;limbs[0].rotation.x=gait;limbs[2].rotation.x=-gait;limbs[4].rotation.x=-gait;limbs[6].rotation.x=gait;traffic.forEach(c=>updateTraffic(c,dt));police.forEach(c=>updatePolice(c,dt));pulseCooldown=Math.max(0,pulseCooldown-dt);updateRace();updateCamera(dt);$('#speed').textContent=controlledCar?`${Math.round(Math.abs(controlledCar.vel)*4)} KM/H`:'ON FOOT';renderer.render(scene,camera);requestAnimationFrame(animate);}animate();
show('Welcome home. Enter a car, start a race, or open the phone.',4500);
