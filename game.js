const $=id=>document.getElementById(id),R=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),dirv=(y,p)=>V3(-Math.sin(y)*Math.cos(p),Math.sin(p),-Math.cos(y)*Math.cos(p));
const scene=new THREE.Scene(),SKY=new THREE.Color(0x7ec8ff);scene.background=SKY.clone();scene.fog=new THREE.Fog(0x7ec8ff,80,420);
const cam=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,1500),ren=new THREE.WebGLRenderer({antialias:true});
ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.setSize(innerWidth,innerHeight);ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;document.body.prepend(ren.domElement);
addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();ren.setSize(innerWidth,innerHeight)});
const sun=new THREE.DirectionalLight(0xffd9a0,.95);sun.position.set(100,200,60);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-230,right:230,top:230,bottom:-230,near:10,far:600});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0004;scene.add(sun);const hemi=new THREE.HemisphereLight(0xbfe0ff,0x334455,.7);scene.add(hemi);
const mat=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.7,metalness:.2},o)),gm={},glow=c=>gm[c]||(gm[c]=new THREE.MeshBasicMaterial({color:c}));
const SG=new THREE.SphereGeometry(1,8,6),fireM=glow(0xffa030),fireM2=glow(0xff4a1a),smokeM=new THREE.MeshBasicMaterial({color:0x2a2a2a,transparent:true,opacity:.55});
let AC;function beep(f,d=.1,t='square',v=.04,sl=0){try{AC=AC||new AudioContext();const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime;o.type=t;o.frequency.value=f;if(sl)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+sl),n+d);g.gain.value=v;g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g).connect(AC.destination);o.start();o.stop(n+d)}catch(e){}}
// partículas e raios
const parts=[],beams=[];let shake=0;
function puff(p,v,life,s,m,k){if(parts.length>650)return;const o=new THREE.Mesh(SG,m);o.position.copy(p);o.scale.setScalar(s);scene.add(o);parts.push({m:o,v,life,max:life,s,k})}
function explode(p,z=2){boomFx(p,z);for(let i=0;i<14;i++)puff(p,V3(R(-1,1),R(-.3,1),R(-1,1)).multiplyScalar(R(4,14)*z/2),R(.4,.9),R(.4,1)*z,Math.random()<.5?fireM:fireM2,0);for(let i=0;i<4;i++)puff(p,V3(R(-1,1),R(1,3),R(-1,1)).multiplyScalar(2),R(1.5,2.5),z*R(.6,1),smokeM,1);beep(90,.25,'sawtooth',.06,-50)}
function updParts(dt){for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.life-=dt;if(p.life<=0){scene.remove(p.m);parts.splice(i,1);continue}p.m.position.addScaledVector(p.v,dt);const k=p.life/p.max;p.m.scale.setScalar(p.k?p.s*(2-k):p.s*k)}
for(let i=beams.length-1;i>=0;i--){const b=beams[i];if((b.life-=dt)<=0){scene.remove(b.l);beams.splice(i,1)}}}
const BG=new THREE.CylinderGeometry(.5,.5,1,6);
function beam(a,b,c=0xff3355,r=1){const l=new THREE.Mesh(BG,glow(c)),d=b.clone().sub(a),L=d.length();l.scale.set(r,L,r);l.position.copy(a).addScaledVector(d,.5);l.quaternion.setFromUnitVectors(V3(0,1,0),d.normalize());scene.add(l);beams.push({l,life:.25})}
function boomFx(p,z){booms.push({x:p.x,z:p.z});if(booms.length>6)booms.shift();shake=Math.min(1.2,shake+z*.12/(1+cam.position.distanceTo(p)/30));
if(p.y<6&&z>=2.5)for(const c of civs)if(!c.dead&&Math.hypot(c.x-p.x,c.z-p.z)<z*1.3+1)c.dead=1;
if(z>=4&&p.y<8)for(const c of cars)if(!c.userData.dead&&Math.hypot(c.position.x-p.x,c.position.z-p.z)<z*1.5)wreck(c)}
// cidade
const g0=new THREE.Mesh(new THREE.PlaneGeometry(1500,1500).rotateX(-Math.PI/2),mat(0x2f3a30,{roughness:1}));g0.receiveShadow=true;scene.add(g0);
const cv=document.createElement('canvas');cv.width=cv.height=64;{const x=cv.getContext('2d');x.fillStyle='#2a3240';x.fillRect(0,0,64,64);for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=Math.random()<.35?'#ffd86b':'#6f8aa8';x.fillRect(i*16+3,j*16+4,10,8)}}
const baseTex=new THREE.CanvasTexture(cv);baseTex.wrapS=baseTex.wrapT=THREE.RepeatWrapping;
// ruas (modelo 3D, ver street_model.js)
const STREETS=window.makeStreets?makeStreets(scene):{update(){}};
const blds=[],cars=[];
for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){const x=i*36,z=j*36;if(z===36&&Math.abs(x)<=36)continue;const w=R(14,22),d=R(14,22),h=R(14,42)+Math.max(0,(200-Math.hypot(x,z))/200)*R(10,50);
if(window.makeCityBuilding){const cb=makeCityBuilding(R(14,22),h);cb.m.position.set(x,cb.h/2,z);scene.add(cb.m);blds.push({m:cb.m,x,z,w:cb.w,d:cb.d,h:cb.h,s:1,tg:1,burn:false,dark:cb.dark})}else{const t=baseTex.clone();t.needsUpdate=true;t.repeat.set(Math.ceil(w/5),Math.ceil(h/5));const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(new THREE.Color().setHSL(R(.55,.65),.15,R(.55,.85)),{map:t}));m.position.set(x,h/2,z);m.castShadow=m.receiveShadow=true;scene.add(m);blds.push({m,x,z,w,d,h,s:1,tg:1,burn:false})}}
// carros (dirigem pelas ruas; podem ser destruídos e ficam em chamas)
const carBody=new THREE.BoxGeometry(4,1,1.9),carCab=new THREE.BoxGeometry(2,.8,1.7),charM=mat(0x141414,{roughness:.95,metalness:0}),glassM=mat(0x1b2530,{metalness:.8,roughness:.2}),fires=[],booms=[],obst=[];
function mkCar(col){const g=new THREE.Group(),b=new THREE.Mesh(carBody,mat(col,{metalness:.5,roughness:.35})),k=new THREE.Mesh(carCab,glassM);b.position.y=.7;k.position.set(-.2,1.5,0);b.castShadow=k.castShadow=true;g.add(b,k);g.body=b;g.cab=k;return g}
for(let i=0,n=0;n<44&&i<400;i++){const ax=Math.random()<.5,si=Math.floor(R(0,12)),line=(si-6)*36+18,s=Math.random()<.5?1:-1,p=R(-190,190),x=ax?p:line+s*1.35,z=ax?line+s*1.35:p;
if(cars.some(c=>Math.hypot(c.position.x-x,c.position.z-z)<7))continue;
const c=mkCar(new THREE.Color().setHSL(Math.random(),.65,R(.3,.55)));c.position.set(x,0,z);c.rotation.y=ax?(s>0?0:Math.PI):(s>0?-Math.PI/2:Math.PI/2);c.userData={ax,dir:s,v:8+si%3*2,dead:false};scene.add(c);cars.push(c);n++}
function wreck(c){const u=c.userData;if(u.dead)return;u.dead=true;u.vv=V3(R(-4,4),R(9,14),R(-4,4));u.sx=R(-4,4);u.sz=R(-4,4);c.body.material=c.cab.material=charM;explode(c.position.clone().setY(1),3.2);fires.push({p:c.position,t:0})}
function carsU(dt){for(const c of cars){const u=c.userData;
if(u.dead){if(u.vv){c.position.addScaledVector(u.vv,dt);u.vv.y-=28*dt;c.rotation.x+=u.sx*dt;c.rotation.z+=u.sz*dt;if(c.position.y<=0){c.position.y=0;if(u.vv.y<-3){u.vv.y*=-.35;u.vv.x*=.6;u.vv.z*=.6;u.sx*=.5;u.sz*=.5}else{u.vv=null;c.rotation.set(R(-.12,.12),c.rotation.y,R(-.25,.25))}}}continue}
if(panic){u.v*=Math.max(0,1-dt*.8);if(u.v<.4)u.v=0}const m=u.v*u.dir*dt;if(u.ax){c.position.x+=m;if(Math.abs(c.position.x)>205)c.position.x*=-.98}else{c.position.z+=m;if(Math.abs(c.position.z)>205)c.position.z*=-.98}}}
function updFires(dt){for(let i=fires.length-1;i>=0;i--){const f=fires[i];f.t+=dt;if(f.t>80){fires.splice(i,1);continue}
if(f.t<40&&Math.random()<dt*8)puff(V3(f.p.x+R(-.8,.8),1+R(0,1),f.p.z+R(-.8,.8)),V3(R(-.4,.4),R(3,5),R(-.4,.4)),R(.5,.9),R(.5,.9),Math.random()<.5?fireM:fireM2,0);
if(Math.random()<dt*2)puff(V3(f.p.x,2,f.p.z),V3(R(-.6,.6),R(2,3.5),R(-.6,.6)),R(2.5,4),R(1,2),smokeM,1)}}
let chT=3;function chaos(dt){chT-=dt;if(chT>0||stage!=='ground')return;chT=R(3,6);const ds=enemies.filter(e=>e.type==='drone'),l=cars.filter(c=>{const d=c.position.distanceTo(P.pos);return!c.userData.dead&&d>12&&d<110});if(ds.length&&l.length){const c=l[Math.random()*l.length|0],e=ds[Math.random()*ds.length|0];beam(e.m.position,c.position,0xff40ff);wreck(c)}}
// civis: caminham com calma e correm em pânico quando o ataque começa
const NC=90,_d=new THREE.Object3D(),civs=[];_d.rotation.order='YXZ';let panic=false;
const civM=(g,c,n=NC)=>{const m=new THREE.InstancedMesh(g,c,n);m.frustumCulled=false;m.castShadow=true;scene.add(m);return m},
civB=civM(new THREE.CylinderGeometry(.2,.24,.7,6),new THREE.MeshStandardMaterial({roughness:.8})),civH=civM(SG,mat(0xe0b090)),civL=civM(new THREE.BoxGeometry(.13,.72,.15).translate(0,-.36,0),mat(0x2a3040),NC*2);
{const col=new THREE.Color();for(let i=0;i<NC;i++){const ax=Math.random()<.5,line=(Math.floor(R(0,12))-6)*36+18,p=R(-130,130),off=(Math.random()<.5?-1:1)*R(3.9,5.3);
civs.push({x:ax?p:line+off,y:0,z:ax?line+off:p,yaw:ax?(Math.random()<.5?-1:1)*Math.PI/2:(Math.random()<.5?0:Math.PI),sp:R(1.1,1.6),ph:R(0,6),tm:0,dead:0,fall:0});civB.setColorAt(i,col.setHSL(Math.random(),.5,R(.3,.6)))}civB.instanceColor.needsUpdate=true}
function flee(c){let best=c.yaw,bs=-1e9;for(let k=0;k<4;k++){const y=k*Math.PI/2,fx=-Math.sin(y),fz=-Math.cos(y);let s=R(0,1.2);if(Math.abs(Math.sin((y-c.yaw)/2))<.1)s-=.8;
for(const b of booms){const dx=c.x-b.x,dz=c.z-b.z;s+=(dx*fx+dz*fz)/Math.hypot(dx,dz,1)*1.5}if(s>bs){bs=s;best=y}}c.yaw=best}
const setI=(m,i,x,y,z,rx,ry,s)=>{_d.position.set(x,y,z);_d.rotation.set(rx,ry,0);_d.scale.setScalar(s);_d.updateMatrix();m.setMatrixAt(i,_d.matrix)};
function civsU(dt){for(let i=0;i<NC;i++){const c=civs[i],fx=-Math.sin(c.yaw),fz=-Math.cos(c.yaw),rx=Math.cos(c.yaw),rz=-Math.sin(c.yaw);
if(!c.dead){const sp=panic?c.sp*3.4:c.sp,ox=c.x,oz=c.z;c.ph+=dt*sp*5;c.tm-=dt;if(panic&&c.tm<=0){c.tm=R(1.5,3.5);flee(c)}
c.x+=fx*sp*dt;c.z+=fz*sp*dt;collide(c,.4,true);if(Math.hypot(c.x-ox,c.z-oz)<sp*dt*.4){if(panic)c.tm=0;else c.yaw+=Math.PI}
if(Math.abs(c.x)>195||Math.abs(c.z)>195){c.x=clamp(c.x,-195,195);c.z=clamp(c.z,-195,195);c.yaw+=Math.PI}}else c.fall=Math.min(1,c.fall+dt*3);
const k=c.fall,lean=panic?-.3:-.05,bob=c.dead?0:Math.abs(Math.sin(c.ph))*.06,sw=Math.sin(c.ph)*(panic?.9:.5);
setI(civB,i,c.x+fx*.1*k,1.07+bob-.87*k,c.z+fz*.1*k,lean+(-1.5-lean)*k,c.yaw,1);
setI(civH,i,c.x-fx*lean*.5*(1-k)+fx*.5*k,1.59+bob-1.39*k,c.z-fz*lean*.5*(1-k)+fz*.5*k,0,0,.17);
setI(civL,2*i,c.x-rx*.09-fx*.3*k,.72+bob-.6*k,c.z-rz*.09-fz*.3*k,k?-1.5*k:sw,c.yaw,1);setI(civL,2*i+1,c.x+rx*.09-fx*.3*k,.72+bob-.6*k,c.z+rz*.09-fz*.3*k,k?-1.5*k:-sw,c.yaw,1)}
civB.instanceMatrix.needsUpdate=civH.instanceMatrix.needsUpdate=civL.instanceMatrix.needsUpdate=true}
function updBlds(dt){for(const b of blds){if(b.s>b.tg){b.s=Math.max(b.tg,b.s-dt*.5);b.m.scale.y=b.s;b.m.position.y=b.h*b.s/2}if(b.burn&&Math.random()<dt*1.5)puff(V3(b.x+R(-4,4),b.h*b.s,b.z+R(-4,4)),V3(0,R(3,6),0),R(2,3),R(1.5,3),smokeM,1);if(b.burn&&Math.random()<dt*2.5)puff(V3(b.x+R(-b.w/3,b.w/3),b.h*b.s+.3,b.z+R(-b.d/3,b.d/3)),V3(0,R(3,7),0),R(.5,.9),R(1.2,2.4),Math.random()<.5?fireM:fireM2,0)}}
// colisão de naves/voadores com prédios: empurra para fora do prédio (lateral) enquanto estiver abaixo do topo
function flyCollide(p,r,m=1.5){for(let n=0;n<2;n++)for(const b of blds){const top=b.h*b.s+m;if(p.y>=top)continue;const hx=b.w/2+r,hz=b.d/2+r,dx=p.x-b.x,dz=p.z-b.z;if(Math.abs(dx)<hx&&Math.abs(dz)<hz){if(hx-Math.abs(dx)<hz-Math.abs(dz))p.x=b.x+(dx<0?-1:1)*hx;else p.z=b.z+(dz<0?-1:1)*hz}}}
// altura mínima para sobrevoar os prédios próximos (r = folga horizontal)
function topAt(x,z,r){let t=0;for(const b of blds){if(Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r)t=Math.max(t,b.h*b.s)}return t}
// sobe suavemente para passar por cima dos prédios à frente
function liftOver(p,base,r,dt,la=0){let t=topAt(p.x,p.z,r);if(la){t=Math.max(t,topAt(p.x+la.x,p.z+la.z,r))}const need=Math.max(base,t+6);p.y+=(need-p.y)*Math.min(1,(need>p.y?6:2)*dt)}
function collapse(b){if(b.tg>.5){b.tg=R(.2,.45);b.burn=true;if(b.dark){b.dark();b.m.rotation.z=R(-.04,.04)}explode(V3(b.x,b.h*b.s,b.z),5)}}
function collide(p,r=1,nc){for(const o of obst){const dx=p.x-o.x,dz=p.z-o.z,rr=r+o.r,q=dx*dx+dz*dz;if(q<rr*rr&&q>1e-4){const d=Math.sqrt(q);p.x=o.x+dx/d*rr;p.z=o.z+dz/d*rr}}if(!nc)for(const c of cars){const dx=p.x-c.position.x,dz=p.z-c.position.z,rr=r+2.2,q=dx*dx+dz*dz;if(p.y<1.6&&q<rr*rr&&q>1e-4){const d=Math.sqrt(q);p.x=c.position.x+dx/d*rr;p.z=c.position.z+dz/d*rr}}for(const b of blds){const hx=b.w/2+r,hz=b.d/2+r,dx=p.x-b.x,dz=p.z-b.z;if(Math.abs(dx)<hx&&Math.abs(dz)<hz&&p.y<b.h*b.s){if(hx-Math.abs(dx)<hz-Math.abs(dz))p.x=b.x+Math.sign(dx||1)*hx;else p.z=b.z+Math.sign(dz||1)*hz}}}
// modelos
// ===== modelo 3D das naves alienígenas: Turret Teleporter (Quaternius), geometria embutida em turret_model.js =====
const TM=(()=>{const D=window.TURRET_DATA;if(!D)return null;const dec=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
return{k:6/D.w,m:D.m.map(m=>{const g=new THREE.BufferGeometry(),n=dec(m.q),nf=new Float32Array(n.length);for(let i=0;i<n.length;i++)nf[i]=(n[i]<<24>>24)/127;
g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(dec(m.p).buffer),3));g.setAttribute('normal',new THREE.BufferAttribute(nf,3));g.computeBoundingSphere();return{n:m.n,c:m.c,g}})}})(),tmM={};
function saucer(c=0x6a7a8a,s=1,e=0x44ff88){if(!TM)return saucerBasic(c,s,e);const g=new THREE.Group(),o=new THREE.Group();o.scale.setScalar(TM.k);
for(const p of TM.m){const key=p.n+'|'+c+'|'+e;let m=tmM[key];if(!m){m=tmM[key]=p.n==='Orange'?glow(e):p.n==='Black'?mat(new THREE.Color(p.c[0],p.c[1],p.c[2]),{metalness:.5,roughness:.5}):mat(new THREE.Color(p.c[0],p.c[1],p.c[2]).lerp(new THREE.Color(c),.45),{metalness:.6,roughness:.4})}
o.add(new THREE.Mesh(p.g,m))}g.add(o);g.scale.setScalar(s);return g}
// ===== modelos do alienígena e do robô gigante (alien_model.js / robo_model.js, geometria indexada embutida) =====
function decModel(D){if(!D)return null;const dec=t=>{const b=atob(t),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
return{h:D.h,hand:D.hand,m:D.m.map(m=>{const q=new Uint16Array(dec(m.p).buffer),p=new Float32Array(q.length),n8=dec(m.q),nf=new Float32Array(n8.length);
for(let i=0;i<q.length;i++){const a=i%3;p[i]=D.mn[a]+q[i]/65535*D.ex[a];nf[i]=(n8[i]<<24>>24)/127}
const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(nf,3));g.setIndex(new THREE.BufferAttribute(new Uint16Array(dec(m.i).buffer),1));g.computeBoundingSphere();return{n:m.n,c:m.c,g}})}}
const AM=decModel(window.ALIEN_DATA),RB=decModel(window.ROBO_DATA),mdM={};
function mdMat(k,m,f){return mdM[k+m.n]||(mdM[k+m.n]=f(new THREE.Color(m.c[0],m.c[1],m.c[2])))}
function alien(){if(!AM)return alienBasic();const g=new THREE.Group(),k=2.3/AM.h;
for(const p of AM.m){const eye=p.n==='alien-eyes',o=new THREE.Mesh(p.g,mdMat('al',p,c=>eye?mat(c,{metalness:.3,roughness:.15}):mat(c,{roughness:.5,metalness:0,emissive:0x0a3a10})));o.scale.setScalar(k);o.castShadow=true;g.add(o)}
const w=new THREE.Mesh(new THREE.BoxGeometry(.15,.15,1),glow(0xff40ff));w.position.set(AM.hand[0]*k,AM.hand[1]*k,AM.hand[2]*k-.3);g.add(w);return g}
function robotModel(){const g=new THREE.Group(),k=9.1/RB.h;for(const p of RB.m){const o=new THREE.Mesh(p.g,mdMat('rb',p,c=>mat(c,{metalness:.5,roughness:.5,side:THREE.DoubleSide})));o.scale.setScalar(k);o.castShadow=true;g.add(o)}return g}
function saucerBasic(c=0x6a7a8a,s=1,e=0x44ff88){const g=new THREE.Group(),b=new THREE.Mesh(SG,mat(c,{metalness:.7,roughness:.3}));b.scale.set(3,.8,3);g.add(b);const d=new THREE.Mesh(SG,mat(0x88ffee,{emissive:0x226655,transparent:true,opacity:.8}));d.scale.set(1.2,1,1.2);d.position.y=.5;g.add(d);
for(let i=0;i<6;i++){const a=i/6*6.283,l=new THREE.Mesh(SG,glow(e));l.scale.setScalar(.2);l.position.set(Math.cos(a)*2.7,-.1,Math.sin(a)*2.7);g.add(l)}g.scale.setScalar(s);return g}
function fighter(){const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.ConeGeometry(1.1,7,8).rotateX(-Math.PI/2),mat(0x4aa8ff,{metalness:.6,roughness:.3})));const w=new THREE.Mesh(new THREE.BoxGeometry(8,.2,2.4),mat(0xdde6f5));w.position.z=1.2;g.add(w);const e=new THREE.Mesh(SG,glow(0x35e0ff));e.scale.set(.6,.6,1);e.position.z=3.6;g.add(e);g.rotation.order='YXZ';return g}
function soldier(){const g=new THREE.Group(),B=(w,h,d,c,x,y,z,p=g,e)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c,e));m.position.set(x,y,z);p.add(m);return m};
g.legs=[-.2,.2].map(x=>{const l=new THREE.Group();l.position.set(x,.8,0);g.add(l);B(.28,.8,.3,0x3d4a2a,0,-.4,0,l);B(.3,.2,.4,0x1a1a1a,0,-.75,-.04,l);return l});
B(.8,.75,.4,0x4b5d2f,0,1.2,0);B(.86,.5,.46,0x2a3320,0,1.28,0);B(.2,.7,.25,0x4b5d2f,-.52,1.2,-.05);B(.2,.7,.25,0x4b5d2f,.5,1.2,-.25).rotation.x=-.9;
const hd=new THREE.Mesh(SG,mat(0xe0b090));hd.scale.setScalar(.24);hd.position.y=1.85;g.add(hd);const hl=new THREE.Mesh(new THREE.SphereGeometry(.29,12,8,0,6.283,0,1.7),mat(0x2f3a22));hl.position.y=1.88;g.add(hl);
B(.36,.1,.1,0x35e0ff,0,1.86,-.24,g,{emissive:0x35e0ff});B(.5,.6,.25,0x222a1c,0,1.25,.33);B(.04,.5,.04,0x111111,.2,1.8,.35);B(.12,.14,1,0x1c1c1c,.38,1.25,-.65);B(.14,.04,.5,0x35e0ff,.38,1.34,-.65,g,{emissive:0x35e0ff});
g.gun=new THREE.Object3D();g.gun.position.set(.38,1.25,-1.2);g.add(g.gun);return g}
function alienBasic(){const g=new THREE.Group(),G=(geo,m,x,y,z,s)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);if(s)o.scale.set(...s);g.add(o)},sk=mat(0x6cf05a,{emissive:0x0a3a10});
G(new THREE.CylinderGeometry(.45,.3,1.1,8),mat(0x5a2a8a),0,1,0);G(SG,sk,0,1.9,0,[.5,.65,.5]);G(SG,glow(0xff2bd6),-.2,2,-.38,[.16,.26,.1]);G(SG,glow(0xff2bd6),.2,2,-.38,[.16,.26,.1]);
G(new THREE.CylinderGeometry(.1,.1,.8),sk,-.25,.4,0);G(new THREE.CylinderGeometry(.1,.1,.8),sk,.25,.4,0);G(new THREE.BoxGeometry(.15,.15,1),glow(0xff40ff),.5,1.2,-.5);return g}
function robot(){if(RB)return robotModel();if(RM)return cloneRobot();const g=new THREE.Group(),B=(w,h,d,c,x,y,z,e)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c,e));m.position.set(x,y,z);g.add(m)};
B(1,3,1,0x4a5160,-.9,1.5,0);B(1,3,1,0x4a5160,.9,1.5,0);B(2.8,2.4,1.8,0x6a1f2a,0,4.2,0);B(1,.9,1,0x2a2f3a,0,5.9,0);B(.7,.18,.1,0xff2040,0,5.95,-.52,{emissive:0xff2040});B(.7,2.2,.7,0x4a5160,-1.8,4.4,0);B(.7,.7,2,0x2a2f3a,1.8,4.4,-.8);B(.3,.3,.4,0xff6020,1.8,4.4,-1.9,{emissive:0xff6020});g.scale.setScalar(1.4);return g}
const mother=saucer(0x2b2f45,30,0xff2bd6);mother.position.set(0,230,-150);scene.add(mother);
const me=window.makePlayerGLB?makePlayerGLB():soldier();me.visible=false;me.traverse(o=>{o.castShadow=true});scene.add(me);const ship=saucer(0x6a7a8a,1.2,0x35e0ff);ship.rotation.order='YXZ';ship.traverse(o=>{o.castShadow=true});ship.visible=false;scene.add(ship);
const crash=saucer(0x4a6a5a,2.4,0x44ff88);crash.position.set(35,2,35);crash.rotation.set(.15,0,.35);crash.visible=false;scene.add(crash);
// escudo da nave-mãe: fica ativo até o jogador derrubar todas as naves inimigas
const shG=new THREE.Group(),shA=new THREE.Mesh(new THREE.SphereGeometry(112,32,24),new THREE.MeshBasicMaterial({color:0x2f8cff,transparent:true,opacity:.1,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide})),shB=new THREE.Mesh(new THREE.IcosahedronGeometry(112.5,3),new THREE.MeshBasicMaterial({color:0x7fd0ff,wireframe:true,transparent:true,opacity:.28,blending:THREE.AdditiveBlending,depthWrite:false}));shG.add(shA,shB);shG.visible=false;scene.add(shG);let shield=false,shK=0,shHit=0;
// estado
let state='intro',stage='',lvl=0,T=0,city=100,score=0,between=false,Q={a:0,d:0,r:0},spT=0,isShip=false,core=null,room=null,intr=null;const Y0=2000;
const P={pos:V3(0,0,40),vy:0,og:true,yaw:0,pitch:.1,hp:100,max:100,fire:0,emp:0,hit:0,nh:0},keys={},enemies=[],eS=[],pS=[],meds=[];let mouseDown=false;
const LV=[0,{a:20,d:9,r:0},{a:28,d:13,r:0},{a:30,d:14,r:0},{a:18,d:8,r:2},{a:22,d:10,r:4}];
// Dificuldade reduzida da fase 3 em diante
const eZ=()=>lvl>=3,cdk=()=>eZ()?1.3:1,cityK=()=>eZ()?.35:1,hpk=()=>eZ()?.8:1,spk=()=>eZ()?.9:1;
function msg(t,ms=2500){const m=$('msg');m.textContent=t;m.style.opacity=1;clearTimeout(msg.t);if(ms)msg.t=setTimeout(()=>m.style.opacity=0,ms)}
addEventListener('keydown',e=>{keys[e.code]=1;if(e.code==='KeyE')tryBoard();if(e.code==='KeyG')emp();if(/Space|Arrow/.test(e.code))e.preventDefault()});addEventListener('keyup',e=>keys[e.code]=0);
addEventListener('mousedown',e=>{if(state!=='play')return;if(!document.pointerLockElement)ren.domElement.requestPointerLock?.();if(e.button===0)mouseDown=true;if(e.button===2)emp()});
addEventListener('mouseup',e=>{if(e.button===0)mouseDown=false});addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('mousemove',e=>{if(state==='play'&&(document.pointerLockElement||e.buttons)){P.yaw-=e.movementX*.0025;P.pitch=clamp(P.pitch-e.movementY*.0025,-1.2,(stage==='fly'||stage==='inside')?1.2:1.5)}});
// introdução
const caps=[[0,'Uma cidade tranquila, num fim de tarde comum…'],[8.5,'Mas o céu guardava uma ameaça.'],[14,'A nave-mãe chegou. Ninguém estava preparado.'],[19,'Naves alienígenas atacam sem aviso. A cidade entra em pânico.'],[27,'O exército entra em ação.']],iShips=[],jets=[],INTRO=33,ease=t=>t*t*(3-2*t),
cW=new THREE.Color(0xffc58a),cD=new THREE.Color(0x3a1a28),sW=new THREE.Color(0xffd9a0),sD=new THREE.Color(0xff6a4a);let ci=-1,spw=0,jt=0;
const lb=['t','b'].map(k=>{const d=document.createElement('div');d.className='lb '+k;document.body.append(d);return d}),ttl=document.createElement('div');ttl.id='ttl';ttl.innerHTML='INVASÃO<br>ALIENÍGENA';document.body.append(ttl);
function pick(s){s.c=s.b=null;if(Math.random()<.5){const l=cars.filter(c=>!c.userData.dead);if(l.length){s.c=l[Math.random()*l.length|0];return}}const l=blds.filter(b=>b.tg>.5);s.b=l[Math.random()*l.length|0]||blds[0]}
function introU(dt){const k=ease(clamp((T-9)/6,0,1)),c=cW.clone().lerp(cD,k);scene.background.copy(c);scene.fog.color.copy(c);sun.color.copy(sW).lerp(sD,k);sun.intensity=.95-.5*k;hemi.intensity=.75-.4*k;
if(T>=9){const u=ease(clamp((T-9)/7,0,1));mother.position.set(0,230-95*u,-150+40*u)}
if(T>14)panic=true;shake=Math.max(shake,T<10?0:T<14?(T-10)*.07:T<19?.35:.12);ttl.style.opacity=T>.6&&T<5?1:0;
// naves de ataque descem da nave-mãe e escolhem alvos (prédios ou carros)
if(T>14&&iShips.length<14&&T-spw>.4){spw=T;const m=saucer(0x6a7a8a,1.8);m.position.copy(mother.position).add(V3(R(-50,50),-14,R(-30,50)));scene.add(m);const s={m,cd:R(.8,1.8)};pick(s);iShips.push(s)}
for(const s of iShips){if(s.dead)continue;if((s.c&&s.c.userData.dead)||(s.b&&s.b.tg<=.5))pick(s);const p=s.m.position,tp=s.c?V3(s.c.position.x,24,s.c.position.z):V3(s.b.x,s.b.h+28,s.b.z),d=tp.sub(p),L=d.length();if(L>4){const st=d.clone().multiplyScalar(Math.min(1,50*dt/L));p.add(st);liftOver(p,p.y,7,dt,{x:st.x*14,z:st.z*14});flyCollide(p,4,3)}s.cd-=dt;
if(s.cd<=0&&L<55){if(s.c){beam(p,s.c.position,0xff3355);wreck(s.c)}else{beam(p,V3(s.b.x,s.b.h*s.b.s,s.b.z));collapse(s.b)}s.cd=R(1.3,2.6);pick(s)}s.m.rotation.y+=dt*2}
// caças do exército
if(T>=27&&!jets.length)for(let i=0;i<3;i++){const j=fighter();j.position.set(-260-i*35,52+i*6,24-i*10);j.userData.by=52+i*6;j.rotation.y=-Math.PI/2;scene.add(j);jets.push(j)}
for(const j of jets){j.position.x+=dt*100;liftOver(j.position,j.userData.by,6,dt,{x:30,z:0})}jt-=dt;
if(T>28.5&&jt<=0){jt=.6;const l=iShips.filter(s=>!s.dead);if(l.length){const s=l[Math.random()*l.length|0];beam(jets[Math.random()*3|0].position,s.m.position,0x35e0ff);explode(s.m.position.clone(),4);scene.remove(s.m);s.dead=true}}
// câmeras
if(T<8){const a=.8+T*.05;cam.position.set(Math.sin(a)*175,85-T*3.2,Math.cos(a)*175+30);cam.lookAt(0,10,10)}
else if(T<14){const t2=ease(clamp((T-10.5)/3.5,0,1));cam.position.set(-85+(T-8)*13,3.3,23);cam.lookAt(cam.position.x+40-t2*30,5+t2*70,18-t2*70)}
else if(T<19){cam.position.set(0,2.2,52);cam.lookAt(mother.position)}
else if(T<27){const a=T*.1;cam.position.set(Math.sin(a)*135,58+Math.sin(T*.7)*8,Math.cos(a)*135+36);cam.lookAt(0,18,30)}
else{cam.position.set(-25,2.5,62);cam.lookAt(jets[0].position)}
for(let i=caps.length-1;i>=0;i--)if(T>=caps[i][0]){if(ci!==i){ci=i;$('cap').textContent=caps[i][1]}break}
if(T>INTRO)toMeet()}
function toMeet(){if(state!=='intro')return;state='meet';T=0;panic=true;shake=0;iShips.forEach(s=>scene.remove(s.m));jets.forEach(j=>scene.remove(j));lb.forEach(d=>d.remove());ttl.remove();mother.position.set(0,135,-110);$('cap').classList.add('hidden');$('skip').classList.add('hidden');$('card').classList.remove('hidden');
me.visible=true;me.position.set(0,0,40);const c=new THREE.Color(0x4a2230);scene.background.copy(c);scene.fog.color.copy(c);sun.color.set(0xff9a70);sun.intensity=.5;hemi.intensity=.45}
function meetU(){if(me.step)me.step(.016,false,false,false,false);const a=T*.5;cam.position.set(Math.sin(a)*4.5,1.7,40+Math.cos(a)*4.5);cam.lookAt(0,1.2,40)}
$('skip').onclick=toMeet;
$('go').onclick=()=>{state='play';$('card').classList.add('hidden');$('hud').classList.remove('hidden');startLevel(1);ren.domElement.requestPointerLock?.()};
// combate
function clearAll(){allies.forEach(a=>scene.remove(a.m));allies.length=0;enemies.forEach(e=>scene.remove(e.m));enemies.length=0;[eS,pS,meds].forEach(a=>{a.forEach(o=>scene.remove(o.m));a.length=0})}
function startLevel(n){lvl=n;clearAll();setupLevel(n);between=false;P.pos.set(0,0,40);P.vy=0;P.hp=P.max;P.yaw=0;P.pitch=.1;isShip=false;me.visible=true;ship.visible=false;mouseDown=false;shield=false;shG.visible=false;if(room)room.visible=false;restoreLights();
if(n>1)city=Math.min(100,city+(n>=3?25:15));const c=new THREE.Color(0x4a2230);scene.background.copy(c);scene.fog.color.copy(c);scene.fog.near=80;scene.fog.far=420;
if(n<6){stage='ground';Q={...LV[n]};msg('FASE '+n+(n>3?' — ROBÔS GIGANTES':''))}else{stage='board';Q={a:0,d:0,r:0};crash.visible=true;msg('Alcance a nave alienígena caída e aperte E',4000)}}
function spawn(type){let pos,m,e;const a=R(0,6.283),r=R(90,130);pos=V3(clamp(P.pos.x+Math.cos(a)*r,-210,210),0,clamp(P.pos.z+Math.sin(a)*r,-210,210));
if(type==='alien'){m=alien();e={hp:Math.max(2,Math.round((3+lvl)*hpk())),sp:(5+lvl*.6)*spk(),rad:1.6,cy:1.2}}else if(type==='robot'){m=robot();e={hp:Math.round((45+lvl*10)*hpk()),sp:3.5*spk(),rad:6,cy:6}}
else{m=saucer(0x6a7a8a,1.2);const sh=stage==='fly'||stage==='inside';e={hp:Math.max(2,Math.round((3+lvl)*hpk())),sp:22*spk(),rad:3,cy:0,ho:sh?R(-8,14):R(6,14),R:sh?R(25,45):R(22,38),w:R(.3,.7)*(Math.random()<.5?1:-1)};pos.y=sh?P.pos.y+R(-15,15):60;
if(stage==='inside')pos.set(R(-70,70),Y0+R(15,60),R(-80,-20))}
m.position.copy(pos);scene.add(m);Object.assign(e,{m,type,cd:R(1,3),a:R(0,6.283),t:0,lt:0,sees:true,bl:0});enemies.push(e)}
function eShot(f,t,sp,dm,r,c){const m=new THREE.Mesh(SG,glow(c));m.scale.setScalar(r);m.position.copy(f);scene.add(m);const v=t.clone().sub(f).normalize();v.x+=R(-.03,.03);v.y+=R(-.03,.03);const o={m,v:v.multiplyScalar(sp),life:6,dm,r};eS.push(o);beep(220,.12,'sawtooth',.03,-120);return o}
function hurt(d){P.hp-=d;P.hit=.3;P.nh=0;beep(120,.15,'sawtooth',.06)}
// ===== visibilidade e caminho livre: inimigos não atacam através de prédios =====
const RG=[0,1];function slab(o,d,mn,mx){if(Math.abs(d)<1e-9)return o>=mn&&o<=mx;let u=(mn-o)/d,v=(mx-o)/d;if(u>v){const w=u;u=v;v=w}if(u>RG[0])RG[0]=u;if(v<RG[1])RG[1]=v;return RG[0]<=RG[1]}
function los(ax,ay,az,bx,by,bz){const dx=bx-ax,dy=by-ay,dz=bz-az;for(const b of blds){const top=b.h*b.s;if(ay>top&&by>top)continue;RG[0]=0;RG[1]=1;if(slab(ax,dx,b.x-b.w/2,b.x+b.w/2)&&slab(az,dz,b.z-b.d/2,b.z+b.d/2)&&slab(ay,dy,0,top))return false}return true}
const GS=4,GO=-216,GN=108,gblk=new Uint8Array(GN*GN),gdist=new Int32Array(GN*GN),gq=new Int32Array(GN*GN),FX=[1,-1,0,0,1,1,-1,-1],FZ=[0,0,1,-1,1,-1,1,-1];let gridDirty=1,flowT=0;
function buildBlocked(){gridDirty=0;gblk.fill(0);const ras=(x0,x1,z0,z1)=>{const a=Math.max(0,Math.floor((x0-GO)/GS)),b=Math.min(GN-1,Math.floor((x1-GO)/GS)),c=Math.max(0,Math.floor((z0-GO)/GS)),e=Math.min(GN-1,Math.floor((z1-GO)/GS));for(let iz=c;iz<=e;iz++)for(let ix=a;ix<=b;ix++)gblk[iz*GN+ix]=1};
for(const b of blds)ras(b.x-b.w/2-1.5,b.x+b.w/2+1.5,b.z-b.d/2-1.5,b.z+b.d/2+1.5);for(const o of obst)ras(o.x-o.r-1.5,o.x+o.r+1.5,o.z-o.r-1.5,o.z+o.r+1.5)}
function buildFlow(){if(gridDirty)buildBlocked();const sx=clamp(Math.floor((P.pos.x-GO)/GS),0,GN-1),sz=clamp(Math.floor((P.pos.z-GO)/GS),0,GN-1);gdist.fill(-1);let h=0,t=0;gq[t++]=sz*GN+sx;gdist[sz*GN+sx]=0;
while(h<t){const c=gq[h++],cx=c%GN,cz=(c/GN)|0,dc=gdist[c];for(let k=0;k<8;k++){const nx=cx+FX[k],nz=cz+FZ[k];if(nx<0||nz<0||nx>=GN||nz>=GN)continue;const ni=nz*GN+nx;if(gdist[ni]>=0||gblk[ni])continue;if(k>3&&(gblk[cz*GN+nx]||gblk[nz*GN+cx]))continue;gdist[ni]=dc+1;gq[t++]=ni}}}
function flowDir(p){const cx=clamp(Math.floor((p.x-GO)/GS),0,GN-1),cz=clamp(Math.floor((p.z-GO)/GS),0,GN-1),c=cz*GN+cx;let best=-1,bd=gdist[c]>=0?gdist[c]:1e9;
for(let k=0;k<8;k++){const nx=cx+FX[k],nz=cz+FZ[k];if(nx<0||nz<0||nx>=GN||nz>=GN)continue;const ni=nz*GN+nx,dn=gdist[ni];if(dn<0)continue;if(k>3&&(gblk[cz*GN+nx]||gblk[nz*GN+cx]))continue;if(dn<bd){bd=dn;best=ni}}
return best<0?null:{x:GO+(best%GN+.5)*GS-p.x,z:GO+(((best/GN)|0)+.5)*GS-p.z}}

// ===== armas alienígenas, naves caídas, exército aliado, robôs =====
const WP={px9:{n:'Fuzil PX-9',r:.09,dm:1,c:0xffee55,sp:130,k:1,sd:0},plasma:{n:'Plasma Alien',r:.11,dm:2.2,c:0x6cf05a,sp:150,k:1,sd:.01,a:90},scatter:{n:'Escopeta Alien',r:.65,dm:1.4,c:0xff40ff,sp:120,k:6,sd:.08,a:28},rail:{n:'Canhão de Trilho',r:1.1,dm:9,a:10}},own={px9:1},ammo={},WK=['px9','plasma','scatter','rail'],AMM={plasma:90,scatter:28,rail:10};let cw='px9';
{const w=document.createElement('div');w.id='wep';$('hud').append(w)}
const slots=document.createElement('div');slots.id='slots';WK.forEach((k,i)=>{const d=document.createElement('div');d.className='sl';d.innerHTML='<b>'+(i+1)+'</b><div class="nm"></div><div class="am"></div>';slots.append(d)});$('hud').append(slots);let slKey='';
function updSlots(){const key=isShip+'|'+cw+'|'+WK.map(k=>(own[k]?1:0)+':'+(ammo[k]??'')).join(',');if(key===slKey)return;slKey=key;slots.style.display=isShip?'none':'flex';
WK.forEach((k,i)=>{const d=slots.children[i],o=own[k],w=WP[k];d.className='sl'+(o?' own':'')+(k===cw?' cur':'')+(o&&w.a&&ammo[k]<=0?' empty':'');d.children[1].textContent=o?w.n:'Bloqueada';d.children[2].textContent=o?(w.a?ammo[k]:'∞'):'—'})}
addEventListener('keydown',e=>{if(state!=='play'||isShip)return;const k=WK[+e.code.slice(5)-1];if(/^Digit[1-4]$/.test(e.code)&&own[k]){cw=k;msg(WP[k].n,900)}if(e.code==='KeyQ'){const l=WK.filter(x=>own[x]&&(!WP[x].a||ammo[x]>0));cw=l[(l.indexOf(cw)+1)%l.length];msg(WP[cw].n,900)}});
function dmgE(e,n){if(e.hp<=0)return;e.hp-=n;e.hurt=true;if(e.hp<=0)kill(e)}
function groundFire(d){const w=WP[cw];if(w.a&&ammo[cw]<=0){cw='px9';return}P.fire=w.r;const mp=gunPos(),aim=cam.position.clone().addScaledVector(d,70);
if(cw==='rail'){const o=cam.position;for(const e of enemies.slice()){const t=e.m.position.clone().setY(e.m.position.y+e.cy).sub(o),pr=t.dot(d);if(pr>0&&pr<150&&t.sub(d.clone().multiplyScalar(pr)).length()<e.rad+.6)dmgE(e,w.dm)}beep(120,.3,'sawtooth',.08,300);beam(mp,o.clone().addScaledVector(d,120),0x35e0ff,.3);shake=Math.max(shake,.5)}
else for(let i=0;i<w.k;i++){const v=aim.clone().add(V3(R(-1,1),R(-1,1),R(-1,1)).multiplyScalar(w.sd*70)).sub(mp).normalize().multiplyScalar(w.sp),m=new THREE.Mesh(SG,glow(w.c));m.scale.setScalar(w.k>1?.2:.15);m.position.copy(mp);scene.add(m);pS.push({m,v,life:1.5,dm:w.dm})}
if(w.a&&--ammo[cw]<=0){msg('Munição esgotada — Fuzil PX-9');cw='px9'}}
// naves alienígenas abatidas com armas para pegar
const crashes=[],pcol={plasma:0x6cf05a,scatter:0xff40ff,rail:0x35e0ff};
function setupLevel(n){gridDirty=1;crashes.forEach(c=>{scene.remove(c.g);scene.remove(c.p)});crashes.length=0;obst.length=0;
for(let i=0;i<4+Math.min(n,4);i++)spawnAlly(V3(R(-10,10),0,R(30,50)));if(n>=6)return;
for(let i=0;i<3;i++){const ax=Math.random()<.5,line=(Math.floor(R(0,12))-6)*36+18,q=R(-120,120),x=ax?q:line,z=ax?line:q;if(Math.hypot(x,z-40)<20){i--;continue}
const g=saucer(0x4a6a5a,1.6,0x44ff88),t=['plasma','scatter','rail'][(n+i)%3],p=new THREE.Group(),b=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,40,6),new THREE.MeshBasicMaterial({color:pcol[t],transparent:true,opacity:.3}));
g.position.set(x,1.1,z);g.rotation.set(R(.1,.25),R(0,6),R(.2,.4));g.traverse(o=>{o.castShadow=true});scene.add(g);b.position.y=19;p.add(new THREE.Mesh(new THREE.OctahedronGeometry(.7),glow(pcol[t])),b);p.position.set(x,2.6,z);scene.add(p);
crashes.push({g,p,t});obst.push({x,z,r:5});fires.push({p:g.position,t:0});for(const c of cars)if(Math.hypot(c.position.x-x,c.position.z-z)<7)wreck(c)}}
function updCrashes(dt){for(const c of crashes){if(!c.p.visible)continue;c.p.children[0].rotation.y+=dt*2;c.p.children[0].position.y=Math.sin(T*3)*.3;
if(!isShip&&Math.hypot(P.pos.x-c.p.position.x,P.pos.z-c.p.position.z)<7.4){own[c.t]=1;ammo[c.t]=AMM[c.t];cw=c.t;c.p.visible=false;msg('Arma alienígena: '+WP[c.t].n+' (tecla '+(WK.indexOf(c.t)+1)+')',3000);beep(900,.2,'sine',.06,500)}}}
// exército humano (bots)
const allies=[];
function spawnAlly(pos){const m=window.makeGLBSoldier?makeGLBSoldier():soldier();m.traverse(o=>{if(o.material&&o.material.color&&o.material.color.getHex()===0x4b5d2f)o.material.color.set(0x2f4f7a);o.castShadow=true});m.position.copy(pos);collide(m.position,.9);scene.add(m);allies.push({m,hp:35,cd:R(.3,1),o:R(0,6.283),s:Math.random()<.5?1:-1,ph:0,t:null,rt:0,aim:0,rc:0,mv:0})}
function eFire(f,sp,dm,r,c){const pt=V3(P.pos.x,P.pos.y+(isShip?0:1.2),P.pos.z);let t=pt;if(allies.length&&Math.random()<.5)t=allies[Math.random()*allies.length|0].m.position.clone().setY(1.2);
if(!los(f.x,f.y,f.z,t.x,t.y,t.z)){if(t===pt||!los(f.x,f.y,f.z,pt.x,pt.y,pt.z))return null;t=pt}return eShot(f,t,sp,dm,r,c)}
// cada aliado escolhe um alvo visível, evitando os que outros já estão atacando
function pickT(a,p){const c=[];for(const e of enemies){const d=e.m.position.distanceTo(p);if(d<(e.type==='drone'?85:70)){let n=0;for(const o of allies)if(o!==a&&o.t===e)n++;c.push({e,s:d+n*60-(e===a.t?15:0)})}}c.sort((x,y)=>x.s-y.s);
for(let i=0;i<c.length&&i<4;i++){const e=c[i].e,q=e.m.position;if(los(p.x,1.4,p.z,q.x,q.y+e.cy,q.z))return e}return null}
function updAllies(dt){for(let i=allies.length-1;i>=0;i--){const a=allies[i],m=a.m,p=m.position;if(a.hp<=0){explode(p.clone().setY(1),1.2);scene.remove(m);allies.splice(i,1);continue}
a.cd-=dt;a.rt-=dt;if(a.t&&(a.t.hp<=0||!enemies.includes(a.t)))a.t=null;if(a.rt<=0){a.rt=.3+Math.random()*.2;a.t=pickT(a,p)}const t=a.t;
let mx=0,mz=0,sp=6.5;
if(t){const dx=t.m.position.x-p.x,dz=t.m.position.z-p.z,hd=Math.hypot(dx,dz)||1;m.rotation.y=Math.atan2(-dx,-dz);if(hd>30){mx=dx/hd;mz=dz/hd}else if(hd<14){mx=-dx/hd;mz=-dz/hd}else{mx=-dz/hd*a.s;mz=dx/hd*a.s;sp=3.5}
if(a.cd<=0){a.cd=R(.45,.9);a.rc=.12;const c=t.m.position.clone();c.y+=t.cy;const f=p.clone().setY(1.4);if(los(f.x,f.y,f.z,c.x,c.y,c.z)){beam(f,c,0x7fd0ff,.12);puff(f,V3(),.08,.4,fireM,0);if(Math.random()<(t.type==='drone'?.22:.5))dmgE(t,.7)}else a.t=null}}
else{const gx=P.pos.x+Math.cos(a.o)*9-p.x,gz=P.pos.z+Math.sin(a.o)*9-p.z,hd=Math.hypot(gx,gz);if(hd>2.5){mx=gx/hd;mz=gz/hd;sp=hd>20?11:6.5;m.rotation.y=Math.atan2(-mx,-mz)}}
p.x=clamp(p.x+mx*sp*dt,-200,200);p.z=clamp(p.z+mz*sp*dt,-200,200);collide(p,.9);a.ph+=dt*sp*2;const mvg=(mx||mz)?1:0;
if(m.shins){// soldado GLB: pernas com joelho, braços mirando e leve balanço do corpo
a.mv+=(mvg-a.mv)*Math.min(1,dt*10);a.aim+=((t?1:0)-a.aim)*Math.min(1,dt*9);a.rc=Math.max(0,a.rc-dt);const w=Math.sin(a.ph)*.75*a.mv,w2=-w;
m.legs[0].rotation.x=w;m.legs[1].rotation.x=w2;m.shins[0].rotation.x=Math.max(0,w)*1.3+.05;m.shins[1].rotation.x=Math.max(0,w2)*1.3+.05;
m.inner.position.y=Math.abs(Math.sin(a.ph))*.07*a.mv;m.inner.rotation.x=-.06*a.mv;
const up=.75+.7*a.aim+a.rc*1.6,sw=Math.sin(a.ph)*.12*a.mv*(1-a.aim);
m.arms[0].rotation.x=-up+sw;m.arms[1].rotation.x=-up-sw-a.rc*.4;m.arms[0].rotation.y=.2+.25*a.aim;m.arms[1].rotation.y=-.2-.25*a.aim;
m.forearms[0].rotation.x=m.forearms[1].rotation.x=-.55*(1-a.aim)}
else{m.legs[0].rotation.x=mvg?Math.sin(a.ph)*.7:0;m.legs[1].rotation.x=-m.legs[0].rotation.x}}}
let reinT=15;function reinf(dt){reinT-=dt;if(reinT>0||stage!=='ground')return;reinT=14;if(allies.length<5+lvl){const a=R(0,6.283);spawnAlly(V3(clamp(P.pos.x+Math.cos(a)*45,-190,190),0,clamp(P.pos.z+Math.sin(a)*45,-190,190)));msg('Reforços do exército chegaram!',1500)}}
// robôs gigantes: modelo do Blender (robot.glb, opcional) e ataques tecnológicos
let RM=null;const ROBOT_FLIP=Math.PI;
function cloneRobot(){const g=new THREE.Group(),m=RM.clone(true);m.rotation.y=ROBOT_FLIP;g.add(m);g.scale.setScalar(1.4*RM.userData.k);return g}
{const sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js';sc.onload=()=>{try{new THREE.GLTFLoader().load('robot.glb',gl=>{const o=gl.scene,bx=new THREE.Box3().setFromObject(o),r=new THREE.Group();o.position.set(-(bx.min.x+bx.max.x)/2,-bx.min.y,-(bx.min.z+bx.max.z)/2);o.traverse(x=>{x.castShadow=true});r.add(o);r.userData.k=6.5/Math.max(.01,bx.max.y-bx.min.y);RM=r},undefined,()=>{})}catch(e){}};sc.onerror=()=>{};document.head.append(sc)}
const L3=new THREE.Line3(),_cp=V3(),segD=(a,b,q)=>{L3.set(a,b);L3.closestPointToPoint(q,true,_cp);return _cp.distanceTo(q)};
function robotAI(e,fd,tg,dt){const p=e.m.position,o=p.clone().setY(5.5),t=e.tele;e.mx=e.mx||e.hp;if(e.hp<e.mx*.4&&!e.en){e.en=1;e.sp*=1.35;msg('O robô entrou em fúria!',2000)}
if(t){t.t-=dt;if(t.k==='laser')beam(o,t.p,0xff2040,.08);else if(t.k==='wave'&&Math.random()<dt*30)puff(V3(p.x+R(-14,14),.3,p.z+R(-14,14)),V3(0,2,0),.4,.8,fireM2,0);
if(t.t<=0){e.tele=null;
if(t.k==='laser'){const d=t.p.clone().sub(o).normalize(),end=o.clone().addScaledVector(d,140),q=V3(P.pos.x,P.pos.y+1.2,P.pos.z);beam(o,end,0xff5060,1.6);explode(t.p.clone().setY(1),3);if(segD(o,end,q)<2.8&&los(o.x,o.y,o.z,q.x,q.y,q.z))hurt(e.en?45:35);for(const a of allies)if(segD(o,end,a.m.position)<2.8&&los(o.x,o.y,o.z,a.m.position.x,1.2,a.m.position.z))a.hp-=80;shake=Math.max(shake,.7)}
else if(t.k==='wave'){for(let i=0;i<40;i++){const a=i/40*6.283;puff(V3(p.x,.5,p.z),V3(Math.cos(a)*30,1,Math.sin(a)*30),.5,1,glow(0x35e0ff),0)}beep(70,.5,'sawtooth',.1,-30);shake=Math.max(shake,1);if(Math.hypot(P.pos.x-p.x,P.pos.z-p.z)<15&&P.pos.y<1.6&&los(p.x,1.5,p.z,P.pos.x,P.pos.y+1.2,P.pos.z)){hurt(30);P.vy=8;P.og=false}for(const a of allies)if(a.m.position.distanceTo(p)<15&&los(p.x,1.5,p.z,a.m.position.x,1.2,a.m.position.z))a.hp-=60}
else for(let i=0;i<3;i++){const s=eShot(o.clone().add(V3((i-1)*2.4,1,0)),tg,26,14,.7,0xff6020);s.h=1;s.life=5.5}}return}
if(e.cd>0||fd>95||!e.sees)return;const k=fd<15&&Math.random()<.75?'wave':Math.random()<.5?'laser':'missile';e.cd=(e.en?1.8:3)*cdk();e.tele={k,t:k==='wave'?.9:k==='laser'?1.1:.5,p:tg.clone()};
if(k==='wave')msg('⚠ PULSO DE CHOQUE — PULE!',900);if(k==='laser')msg('⚠ LASER — SAIA DA LINHA!',900);beep(300,.15,'square',.05,200)}
function gunPos(){return me.gun.getWorldPosition(V3())}
function shoot(){if(P.fire>0)return;const d=dirv(P.yaw,P.pitch);
if(isShip){P.fire=.12;for(const s of[-1,1]){const p=P.pos.clone().add(V3(Math.cos(P.yaw),0,-Math.sin(P.yaw)).multiplyScalar(s*1.6)).addScaledVector(d,4),m=new THREE.Mesh(SG,glow(0x35e0ff));m.scale.set(.3,.3,2);m.position.copy(p);m.rotation.set(-P.pitch,P.yaw,0,'YXZ');scene.add(m);pS.push({m,v:d.clone().multiplyScalar(230),life:2})}}
else groundFire(d);
beep(700+R(0,100),.05,'square',.02,-300)}
function emp(){if(state!=='play'||isShip||P.emp>0)return;P.emp=5;for(let i=0;i<30;i++){const a=i/30*6.283;puff(V3(P.pos.x,P.pos.y+1,P.pos.z),V3(Math.cos(a)*25,2,Math.sin(a)*25),.5,.8,glow(0x35e0ff),0)}beep(60,.4,'sine',.1,200);
for(const e of enemies.slice())if(e.m.position.distanceTo(P.pos)<28){e.hp-=8;if(e.hp<=0)kill(e)}}
function kill(e){explode(e.m.position.clone().setY(e.m.position.y+e.cy),e.type==='robot'?9:e.type==='drone'?3:2);scene.remove(e.m);enemies.splice(enemies.indexOf(e),1);score++;if(stage==='fly'){const n=enemies.length;if(n)msg('Nave inimiga abatida! Restam '+n,1600);beep(500,.15,'triangle',.05,200)}
if(!isShip&&Math.random()<(e.type==='robot'?1:.18)){const m=new THREE.Mesh(new THREE.BoxGeometry(.7,.7,.7),glow(0x5dff8a));m.position.set(e.m.position.x,.8,e.m.position.z);scene.add(m);meds.push({m})}}
function updEnemies(dt){const tg=V3(P.pos.x,P.pos.y+(isShip?0:1.2),P.pos.z);
for(const e of enemies){const m=e.m,p=m.position;e.cd-=dt;e.t+=dt;const fl=tg.clone().sub(p),fd=Math.hypot(fl.x,fl.z);
e.lt-=dt;if(e.lt<=0){e.lt=.15+Math.random()*.1;e.sees=los(p.x,p.y+(e.type==='robot'?5.5:e.type==='drone'?0:1.3),p.z,tg.x,tg.y,tg.z)}
if(e.type==='drone'){e.a+=dt*e.w;if(e.an){const pd=p.distanceTo(tg);if(!e.eng&&(pd<135||e.hurt))e.eng=true;else if(e.eng&&!e.hurt&&pd>210)e.eng=false}const gnd=stage==='ground'||stage==='board',ang=gnd?Math.atan2(-Math.cos(P.yaw),-Math.sin(P.yaw))+Math.sin(e.a)*.9:e.a,ds=e.an&&!e.eng?V3(e.an.x+Math.cos(e.a)*e.pr,e.an.y+Math.sin(e.a*.7)*8,e.an.z+Math.sin(e.a)*e.pr):V3(P.pos.x+Math.cos(ang)*e.R,P.pos.y+e.ho,P.pos.z+Math.sin(ang)*e.R),d=ds.sub(p);if(gnd&&!e.sees){const w=flowDir(p);if(w){const wl=Math.hypot(w.x,w.z)||1,hl=Math.max(Math.hypot(d.x,d.z),12);d.x=w.x/wl*hl;d.z=w.z/wl*hl}}const L=d.length();const spd=e.an&&!e.eng?e.sp*.45:e.sp;p.addScaledVector(d,Math.min(1,spd*dt/Math.max(L,.01)));if(stage!=='inside')flyCollide(p,3,1.5);m.rotation.y+=dt*2;
if(stage==='inside'){p.x=clamp(p.x,-90,90);p.z=clamp(p.z,-90,90);p.y=clamp(p.y,Y0+5,Y0+85)}
if(!e.sees){e.bl+=dt;if(e.bl>.6){e.bl=0;e.a+=R(.5,1.5)*(Math.random()<.5?1:-1);e.R=R(10,32);e.ho=Math.min(e.ho+R(3,6),(stage==='fly'||stage==='inside')?75:20)}}else e.bl=0;
if(e.cd<=0&&L<200&&(!e.an||e.eng))e.cd=eFire(p,40,6,.4,0xff4060)?R(1.6,3)*cdk():.3;if(stage==='ground')city-=.08*cityK()*dt}
else{if(stage==='ground')city-=.03*cityK()*dt;let wx=fl.x,wz=fl.z,wd=fd;if(!e.sees){const w=flowDir(p);if(w){wx=w.x;wz=w.z;wd=Math.hypot(wx,wz)||1}}m.rotation.y=Math.atan2(-wx,-wz);const stop=e.type==='robot'?24:14;
if(!e.sees||fd>stop){p.x+=wx/wd*e.sp*dt;p.z+=wz/wd*e.sp*dt}else{p.x+=fl.z/fd*e.sp*.5*dt*(Math.sin(e.a)>0?1:-1);p.z-=fl.x/fd*e.sp*.5*dt*(Math.sin(e.a)>0?1:-1)}
collide(p,1);if(e.type==='alien')p.y=Math.abs(Math.sin(e.t*8))*.15;
if(e.type==='alien'){if(fd<2.5&&e.cd<=0){hurt(8);e.cd=1}else if(fd<45&&e.cd<=0)e.cd=eFire(p.clone().setY(1.3),30,5,.3,0xff40ff)?R(2,3.5)*cdk():.4}
else robotAI(e,fd,tg,dt);}}
for(let i=eS.length-1;i>=0;i--){const s=eS[i];s.life-=dt;if(s.h)s.v.lerp(tg.clone().sub(s.m.position).normalize().multiplyScalar(s.v.length()),Math.min(1,dt*2.2));s.m.position.addScaledVector(s.v,dt);{const sp=s.m.position;for(const b of blds)if(sp.y<b.h*b.s&&Math.abs(sp.x-b.x)<b.w/2&&Math.abs(sp.z-b.z)<b.d/2){s.life=0;puff(sp,V3(),.25,.8,fireM2,0);break}}if(s.life>0&&s.m.position.distanceTo(tg)<s.r+1.3){hurt(s.dm);s.life=0}for(const a of allies)if(s.life>0&&s.m.position.distanceTo(a.m.position.clone().setY(1.2))<s.r+1){a.hp-=s.dm*2;s.life=0}if(s.life<=0||s.m.position.y<0){scene.remove(s.m);eS.splice(i,1)}}}
function updShots(dt){for(let i=pS.length-1;i>=0;i--){const s=pS[i];s.life-=dt;s.m.position.addScaledVector(s.v,dt);let hit=s.life<=0||s.m.position.y<0;
if(!hit)for(const e of enemies){const c=e.m.position.clone();c.y+=e.cy;if(s.m.position.distanceTo(c)<e.rad+.3){hit=true;puff(s.m.position,V3(),.2,.5,fireM,0);dmgE(e,s.dm||1);break}}
if(!hit&&core&&stage==='inside'&&s.m.position.distanceTo(core.position)<9){core.hp--;hit=true;puff(s.m.position,V3(),.2,1.5,fireM2,0);if(core.hp<=0)win()}
if(hit){scene.remove(s.m);pS.splice(i,1)}}}
function tryBoard(){if(state==='play'&&stage==='board'&&P.pos.distanceTo(crash.position)<14){stage='fly';isShip=true;clearAll();me.visible=false;ship.visible=true;crash.visible=false;P.pos.copy(crash.position).y+=4;P.hp=P.max;
const d=mother.position.clone().sub(P.pos);P.yaw=Math.atan2(-d.x,-d.z);P.pitch=Math.asin(d.y/d.length())*.9;msg('Nave capturada! Derrube as naves inimigas para derrubar o escudo da nave-mãe!',4500);beep(200,.6,'sine',.08,600);shield=true;shK=1;shG.visible=true;scene.fog.near=150;scene.fog.far=720;spawnSky()}}
// ===== fase de combate aéreo: naves inimigas espalhadas pelo céu, cada uma patrulhando o seu ponto =====
function spawnSky(){const A=[];let sep=135;for(let tr=0;A.length<10&&tr<1200;tr++){if(tr&&tr%150===0)sep*=.85;const q=V3(R(-420,420),R(48,170),R(-420,300));if(q.distanceTo(mother.position)<170||Math.hypot(q.x-P.pos.x,q.z-P.pos.z)<150)continue;if(A.some(o=>o.distanceTo(q)<sep))continue;A.push(q)}
for(const q of A){const m=saucer(0x5a4350,1.5,0xff3355),e={hp:Math.max(6,Math.round(14*hpk())),sp:24*spk(),rad:3.8,cy:0,ho:R(-8,14),R:R(28,48),w:R(.3,.6)*(Math.random()<.5?1:-1),an:q,pr:R(18,40),eng:false,hurt:false,m,type:'drone',cd:R(1.5,3),a:R(0,6.283),t:0,lt:0,sees:true,bl:0};m.position.set(q.x+Math.cos(e.a)*e.pr,q.y,q.z+Math.sin(e.a)*e.pr);scene.add(m);enemies.push(e)}}
// escudo: bloqueia a entrada enquanto houver naves inimigas; cai quando a última é abatida
function shieldU(dt,d,left){shG.position.copy(mother.position);shG.rotation.y+=dt*.1;shHit=Math.max(0,shHit-dt);
if(left>0){shK=1;if(d<112){const n=P.pos.clone().sub(mother.position).normalize();P.pos.copy(mother.position).addScaledVector(n,112);shHit=.7;msg('ESCUDO ATIVO — derrube todas as naves inimigas!',1600);beep(150,.12,'square',.04,-60)}}
else if(shield){shield=false;msg('Escudo desativado! Entre na nave-mãe!',3500);beep(700,.5,'sine',.06,500)}
if(!shield)shK=Math.max(0,shK-dt*.7);shG.visible=shK>0;shA.material.opacity=(.1+.05*Math.sin(T*3)+shHit*.5)*shK;shB.material.opacity=(.28+shHit*.6)*shK}
// seta/marcador na tela apontando para a nave inimiga mais próxima
{const t=document.createElement('div');t.id='tgt';t.className='hidden';t.innerHTML='<i></i><div></div>';$('hud').append(t)}
function updTgt(){const t=$('tgt');let b=null,bd=1e9;if(stage==='fly'&&state==='play')for(const e of enemies){const d=e.m.position.distanceTo(P.pos);if(d<bd){bd=d;b=e}}
if(!b){t.classList.add('hidden');return}
const v=b.m.position.clone().project(cam);let x=v.x,y=v.y;const bh=v.z>1;if(bh){x=-x;y=-y}
const off=bh||Math.abs(x)>.9||Math.abs(y)>.85;if(off){if(bh&&Math.abs(x)<.05&&Math.abs(y)<.05)y=-1;const k=Math.max(Math.abs(x)/.9,Math.abs(y)/.85,1e-4);x/=k;y/=k}
t.classList.remove('hidden');t.style.left=50+x*50+'%';t.style.top=50-y*50+'%';t.firstChild.textContent=off?'➤':'◇';t.firstChild.style.transform=off?'rotate('+Math.atan2(-y,x)+'rad)':'none';t.lastChild.textContent=Math.round(bd)+' m'}
let LS=null;function restoreLights(){if(!LS)return;sun.intensity=LS.s;sun.color.copy(LS.sc);hemi.intensity=LS.h;hemi.color.copy(LS.hc);hemi.groundColor.copy(LS.hg);LS=null}
function enterInside(){stage='inside';clearAll();shield=false;shG.visible=false;
if(!room){const I=makeMotherInterior(Y0);intr=I;room=I.group;core=I.core;scene.add(room)}room.visible=true;
core.hp=40;core.cd=2;P.pos.set(0,Y0+20,70);P.yaw=0;P.pitch=.15;P.hp=Math.max(P.hp,60);
if(!LS)LS={s:sun.intensity,sc:sun.color.clone(),h:hemi.intensity,hc:hemi.color.clone(),hg:hemi.groundColor.clone()};
sun.intensity=.12;hemi.intensity=.55;hemi.color.set(0x4a6fb0);hemi.groundColor.set(0x070b16);
const c=new THREE.Color(0x03060d);scene.background.copy(c);scene.fog.color.copy(c);scene.fog.near=140;scene.fog.far=460;
$('flash').style.opacity=.8;setTimeout(()=>$('flash').style.opacity=0,100);msg('SALA DE CONTROLE — destrua o núcleo de energia!',4000)}
function win(){state='win';$('flash').style.transition='opacity 2s';let n=0;const iv=setInterval(()=>{explode(core.position.clone().add(V3(R(-30,30),R(-20,20),R(-30,30))),R(8,16));if(++n>12)clearInterval(iv)},180);
setTimeout(()=>{$('flash').style.opacity=1},1200);setTimeout(()=>endPanel('VITÓRIA!','A nave-mãe foi destruída e a Terra está salva. Abates: '+score,'Jogar de novo',()=>location.reload()),3200)}
function lose(){if(state!=='play')return;state='lose';$('tgt').classList.add('hidden');mouseDown=false;document.exitPointerLock?.();endPanel('Derrota','A cidade não resistiu… mas a resistência continua.','Tentar de novo',()=>{$('end').classList.add('hidden');city=Math.max(city,60);state='play';startLevel(lvl)})}
function endPanel(t,p,b,f){$('et').textContent=t;$('ep').textContent=p;$('eb').textContent=b;$('eb').onclick=f;$('end').classList.remove('hidden');document.exitPointerLock?.()}
// loop do jogo
function playU(dt){P.fire-=dt;P.emp-=dt;P.hit=Math.max(0,P.hit-dt);P.nh+=dt;if(P.nh>=10&&P.hp>0&&P.hp<P.max)P.hp=Math.min(P.max,P.hp+2*dt);const sh=stage==='fly'||stage==='inside',h=(a,b)=>(keys[a]?1:0)-(keys[b]?1:0);
if(sh){P.yaw+=(h('KeyA','KeyD')+h('ArrowLeft','ArrowRight'))*1.8*dt;P.pitch=clamp(P.pitch+(h('KeyW','KeyS')+h('ArrowUp','ArrowDown'))*1.3*dt,-1.2,1.2);
P.pos.addScaledVector(dirv(P.yaw,P.pitch),(keys.ShiftLeft?85:38)*dt);if(stage==='fly'){P.pos.y=Math.max(4,P.pos.y);P.pos.x=clamp(P.pos.x,-700,700);P.pos.z=clamp(P.pos.z,-700,700);flyCollide(P.pos,3.5,1)}
else{P.pos.x=clamp(P.pos.x,-92,92);P.pos.z=clamp(P.pos.z,-92,92);P.pos.y=clamp(P.pos.y,Y0+3,Y0+85);for(const q of intr.pillars){const dx=P.pos.x-q.x,dz=P.pos.z-q.z,rr=q.r+3.5,dd=dx*dx+dz*dz;if(dd<rr*rr&&dd>1e-4){const k=rr/Math.sqrt(dd);P.pos.x=q.x+dx*k;P.pos.z=q.z+dz*k}}}ship.position.copy(P.pos);ship.rotation.set(P.pitch,P.yaw,h('KeyA','KeyD')*.5);}
else{P.yaw+=h('ArrowLeft','ArrowRight')*2*dt;P.pitch=clamp(P.pitch+h('ArrowUp','ArrowDown')*1.2*dt,-.7,1.5);
const f=V3(-Math.sin(P.yaw),0,-Math.cos(P.yaw)),r=V3(Math.cos(P.yaw),0,-Math.sin(P.yaw)),mv=V3();if(keys.KeyW)mv.add(f);if(keys.KeyS)mv.sub(f);if(keys.KeyD)mv.add(r);if(keys.KeyA)mv.sub(r);
const mvg=mv.lengthSq()>0;if(mvg)mv.normalize().multiplyScalar(keys.ShiftLeft?13:8);P.pos.x=clamp(P.pos.x+mv.x*dt,-200,200);P.pos.z=clamp(P.pos.z+mv.z*dt,-200,200);
P.vy-=30*dt;P.pos.y+=P.vy*dt;if(P.pos.y<=0){P.pos.y=0;P.vy=0;P.og=true}if(keys.Space&&P.og){P.vy=11;P.og=false}collide(P.pos,.8);
me.position.copy(P.pos);me.rotation.y=P.yaw;if(me.step)me.step(dt,mvg,keys.ShiftLeft,!P.og,P.fire>0);else{me.legs[0].rotation.x=mvg?Math.sin(T*12)*.7:0;me.legs[1].rotation.x=-me.legs[0].rotation.x}}
if(mouseDown||keys.KeyF)shoot();
spT-=dt;if(spT<=0){spT=.8;if(stage==='ground'){const rem=Q.a+Q.d+Q.r;if(rem>0&&enemies.length<(eZ()?14+lvl*2:18+lvl*3)){const ts=['a','d','r'].filter(k=>Q[k]>0),k=ts[Math.random()*ts.length|0];Q[k]--;spawn({a:'alien',d:'drone',r:'robot'}[k])}}
else if(stage==='board'&&enemies.length<4)spawn('alien');else if(stage==='inside'&&enemies.length<4)spawn('drone')}
if(stage==='ground'||stage==='board'){flowT-=dt;if(flowT<=0||gridDirty){flowT=.4;buildFlow()}}updEnemies(dt);chaos(dt);updAllies(dt);updCrashes(dt);reinf(dt);updShots(dt);for(let i=meds.length-1;i>=0;i--){const m=meds[i].m;m.rotation.y+=dt*2;if(m.position.distanceTo(P.pos)<2.2){P.hp=Math.min(P.max,P.hp+25);scene.remove(m);meds.splice(i,1);beep(900,.15,'sine',.05,300)}}
if(stage==='ground'){const rem=Q.a+Q.d+Q.r+enemies.length;$('obj').textContent='Inimigos: '+rem;if(rem===0&&!between){between=true;msg(lvl===5?'Caminho livre! Prepare-se…':'Fase concluída!');setTimeout(()=>{if(state==='play'&&between)startLevel(lvl+1)},2800)}}
else if(stage==='board'){const d=P.pos.distanceTo(crash.position);$('obj').textContent='Embarque na nave caída ('+Math.round(d)+' m)';if(d<14)msg('Aperte E para embarcar',300)}
else if(stage==='fly'){const d=P.pos.distanceTo(mother.position),left=enemies.length;shieldU(dt,d,left);
if(left>0)$('obj').textContent='Naves inimigas: '+left+' · Escudo da nave-mãe ativo';else{$('obj').textContent='Distância da nave-mãe: '+Math.round(d)+' m';if(d<95)enterInside()}}
else if(stage==='inside'){$('obj').textContent='Núcleo: '+Math.max(0,core.hp)+' / 40';core.scale.setScalar(1+Math.sin(T*6)*.06);core.cd-=dt;intr.update(T,dt);if(core.cd<=0&&state==='play'){eShot(core.position,V3(P.pos.x,P.pos.y,P.pos.z),40,7,1,0xff3b5c);core.cd=1.1}}
// câmera
const d=dirv(P.yaw,P.pitch);if(sh){const t=P.pos.clone().addScaledVector(d,-15);t.y+=4;cam.position.lerp(t,1-Math.exp(-8*dt));cam.lookAt(P.pos.clone().addScaledVector(d,30))}
else{cam.position.set(P.pos.x,P.pos.y+1.8,P.pos.z).addScaledVector(d,-5.5).addScaledVector(V3(Math.cos(P.yaw),0,-Math.sin(P.yaw)),1.1);cam.position.y=Math.max(.6,cam.position.y);cam.lookAt(cam.position.clone().addScaledVector(d,20))}
// HUD
$('hp').style.width=clamp(P.hp,0,100)/P.max*100+'%';$('city').style.width=clamp(city,0,100)+'%';$('lv').textContent=lvl<6?'FASE '+lvl+' / 6':'FASE FINAL';
updTgt();$('emp').textContent=isShip?'':P.emp>0?'EMP: '+Math.ceil(P.emp)+'s':'EMP pronto [G]';$('dmg').style.opacity=P.hit*2;$('wep').textContent=isShip?'':'Aliados: '+allies.length;updSlots();$('hp').style.filter=P.nh>=10&&P.hp<P.max?'brightness(1.5)':'';
$('help').textContent=sh?'Mouse/WASD: pilotar · Clique/F: atirar · Shift: turbo':'WASD: mover · Mouse: mirar · Clique/F: atirar · G/botão direito: EMP · Espaço: pular · Shift: correr';
if(P.hp<=0||city<=0)lose()}
let last=performance.now();
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;T+=dt;STREETS.update(cam.position);updParts(dt);updBlds(dt);updFires(dt);civsU(dt);carsU(dt);
if(state==='intro')introU(dt);else if(state==='meet')meetU();else if(state==='play')playU(dt);
if(state==='play'&&stage==='ground'&&city<100)for(let i=0;i<blds.length;i++)if(city<100-(i+1)*(100/blds.length)*1.6&&blds[i].tg>.5){collapse(blds[i]);break}
shake*=Math.pow(.03,dt);const sk=state==='intro'?shake:shake*.35;if(sk>.005)cam.position.add(V3(R(-1,1),R(-1,1),R(-1,1)).multiplyScalar(sk));ren.render(scene,cam)}
requestAnimationFrame(loop);
