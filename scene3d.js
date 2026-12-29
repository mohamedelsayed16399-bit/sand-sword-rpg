/* سيف الرمال — واحة صحراوية 3D حقيقية Three.js + أصول CC0 (../shared3d) تملأ شاشة البداية:
   كثبان ونخيل وبيوت على الأطراف، أبطال في ساحة مفتوحة بالمقدمة (لا شخصية تحت مبنى)،
   بركة واحة ونار مخيم. أثناء اللعب تختفي ويبقى العالم الأصلي. */
(function(){'use strict';if(!window.THREE)return;
var KEY='sandSword3D',on=localStorage.getItem(KEY)!=='0';
var btn=document.createElement('button');btn.id='btn3d';btn.textContent='🧊 3D';
btn.style.cssText='position:fixed;z-index:99990;top:calc(120px + env(safe-area-inset-top));inset-inline-start:10px;min-width:56px;min-height:44px;border-radius:14px;border:2px solid rgba(255,255,255,.5);background:rgba(42,29,18,.9);color:#ffd98a;font-weight:900;font-size:15px;padding:6px 10px';
document.body.appendChild(btn);
var renderer,scene,camera,frames=0,t0=performance.now(),heroes=[],flames=[];
function mat(c,r){return new THREE.MeshStandardMaterial({color:c,roughness:r==null?.85:r,metalness:.06})}
function box(w,h,d,c,x,y,z,p){var o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof c==='object'?c:mat(c));o.position.set(x||0,y||0,z||0);o.castShadow=true;o.receiveShadow=true;(p||scene).add(o);return o}
function hero(body,accent,x,z,ph,sword){
 var g=new THREE.Group();
 [-0.14,0.14].forEach(function(dx){box(.2,.52,.24,0x3a2a1a,dx,.26,0,g)});
 box(.54,.66,.36,body,0,.85,0,g);box(.46,.13,.4,accent,0,1.12,0,g);
 [-0.38,0.38].forEach(function(dx){box(.17,.58,.21,body,dx,.88,0,g)});
 var hd=new THREE.Mesh(new THREE.SphereGeometry(.26,14,12),mat(0xe0a878,.6));hd.position.y=1.46;hd.castShadow=true;g.add(hd);
 var helm=new THREE.Mesh(new THREE.ConeGeometry(.3,.5,10),mat(accent,.5));helm.position.y=1.76;g.add(helm);
 if(sword){var sw=box(.06,.95,.06,0xe8f0ff,.5,.95,.2,g);sw.rotation.z=-.55;box(.3,.07,.07,0xc9a24b,.42,.62,.2,g)}
 else{var staff=box(.06,1.7,.06,0x6a4420,.48,.95,.1,g);var orb=new THREE.Mesh(new THREE.SphereGeometry(.15,12,10),new THREE.MeshBasicMaterial({color:0x66ccff}));orb.position.set(.48,1.9,.1);g.add(orb)}
 g.position.set(x,0,z);g.userData={ph:ph};scene.add(g);heroes.push(g);return g}
function init(){
 renderer=new THREE.WebGLRenderer({antialias:true});renderer.domElement.id='gl3d';
 renderer.domElement.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:1;pointer-events:none';
 document.body.appendChild(renderer.domElement);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
 scene=new THREE.Scene();scene.background=new THREE.Color(0xf7cf8f);scene.fog=new THREE.Fog(0xf2d9ae,36,105);
 camera=new THREE.PerspectiveCamera(56,innerWidth/innerHeight,.1,240);
 scene.add(new THREE.HemisphereLight(0xfff0d0,0x9a7440,1.3));
 var sun=new THREE.DirectionalLight(0xffdf9e,2.5);sun.position.set(20,32,12);sun.castShadow=true;
 sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-28;sun.shadow.camera.right=28;sun.shadow.camera.top=28;sun.shadow.camera.bottom=-28;scene.add(sun);
 var sand=window.Shared3D?Shared3D.mat('sand',0xf7e7bc,26,26):mat(0xd9b86a);
 var ground=new THREE.Mesh(new THREE.CircleGeometry(70,40),sand);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
 // كثبان بعيدة
 for(var i=0;i<9;i++){var a=i/9*Math.PI*2,dune=new THREE.Mesh(new THREE.SphereGeometry(13+((i*7)%9),18,12),sand);
   dune.scale.y=.22;dune.position.set(Math.cos(a)*46,-1.2,Math.sin(a)*46-12);dune.receiveShadow=true;scene.add(dune)}
 // بركة واحة
 var pond=new THREE.Mesh(new THREE.CircleGeometry(4.6,32),new THREE.MeshStandardMaterial({color:0x2a9ac4,roughness:.12,metalness:.4,transparent:true,opacity:.92}));
 pond.rotation.x=-Math.PI/2;pond.position.set(-6.5,.04,-7);scene.add(pond);
 // نخيل وبيوت على الأطراف فقط — الساحة الوسطى مفتوحة للأبطال
 var spots=[[-11,-4],[-9,-11],[10,-6],[12,-13],[-13,-16],[7,-18],[14,2],[-14,3]];
 spots.forEach(function(p,i){
   if(window.Shared3D){(function(xx,zz,n){Shared3D.model(n,function(g){g.position.set(xx,0,zz);g.scale.setScalar(n==='palm'?2.6:2.8);g.rotation.y=xx>0?-.6:.6;scene.add(g)})})(p[0],p[1],i%3===2?'house-a':'palm')}
   else{box(3,2.6,3,0xe8d9b8,p[0],1.3,p[1],scene)}});
 if(window.Shared3D){Shared3D.model('campfire',function(g){g.position.set(3.4,0,-4.5);g.scale.setScalar(6);scene.add(g)});
  Shared3D.model('cliff',function(g){g.position.set(17,0,-22);g.scale.setScalar(5);scene.add(g)});
  Shared3D.model('bridge',function(g){g.position.set(-6.5,0,-7);g.scale.setScalar(4.5);g.rotation.y=.7;scene.add(g)});}
 var fl=new THREE.Mesh(new THREE.ConeGeometry(.34,.9,9),new THREE.MeshBasicMaterial({color:0xff9a3c}));
 fl.position.set(3.4,.75,-4.5);scene.add(fl);flames.push(fl);
 var pl=new THREE.PointLight(0xff8c3a,16,13);pl.position.set(3.4,1.6,-4.5);scene.add(pl);
 // الأبطال الثلاثة في المقدمة المفتوحة
 hero(0x8a8f9a,0xc0392b,-3.4,1.6,0,true);
 hero(0x2a4a9a,0xffd166,3.4,1.6,2.1,false);
 hero(0x2a7a4a,0xd4820a,0,3.4,4.2,true);
 // جمل بسيط على الطرف
 var camel=new THREE.Group();box(1.5,.75,.6,0xc9a05a,0,1.25,0,camel);
 [[-.55,-.2],[.55,-.2],[-.55,.2],[.55,.2]].forEach(function(p){box(.17,1.0,.17,0xb98f4e,p[0],.5,p[1],camel)});
 var neck=box(.3,1.0,.34,0xc9a05a,.92,1.85,0,camel);neck.rotation.z=-.45;
 box(.55,.3,.3,0xc9a05a,1.3,2.3,0,camel);box(.7,.34,.66,0x8a2a3a,-.1,1.78,0,camel);
 camel.position.set(7.5,0,-9);camel.rotation.y=-.7;scene.add(camel);heroes.push(camel);camel.userData={ph:1};
 if(window.Shared3D){Shared3D.env(scene,renderer,'dusk',.7,false);Shared3D.credits();Shared3D.adaptive(renderer)}
 resize();addEventListener('resize',resize);apply();requestAnimationFrame(loop);
}
function resize(){if(!renderer)return;renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
function menuVisible(){var m=document.getElementById('modal');if(!m)return true;
 return getComputedStyle(m).display!=='none'}
function apply(){btn.textContent=on?'🧊 3D':'🖼 2D';localStorage.setItem(KEY,on?'1':'0');
 var m=document.getElementById('modal');if(m)m.style.background=on?'rgba(0,0,0,.10)':'';var pn=document.getElementById('panel');if(pn)pn.style.background=on?'rgba(32,23,15,.86)':''}
btn.addEventListener('click',function(){on=!on;apply()});
function loop(now){requestAnimationFrame(loop);if(!renderer)return;
 var show=on&&menuVisible();
 renderer.domElement.style.display=show?'block':'none';
 if(!show)return;frames++;
 var t=(now-t0)/1000;
 heroes.forEach(function(h){h.position.y=Math.abs(Math.sin(t*3.2+h.userData.ph))*.07;h.rotation.y=Math.sin(t*.7+h.userData.ph)*.35});
 flames.forEach(function(f){f.scale.set(1,1+Math.sin(t*12)*.3,1)});
 camera.position.set(Math.sin(t*.14)*4.6,4.6+Math.sin(t*.2)*.7,11.5);
 camera.lookAt(0,1.3,-6);
 renderer.render(scene,camera);
}
window.__scene3d={get frames(){return frames},get on(){return on}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
