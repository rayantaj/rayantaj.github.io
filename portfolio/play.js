// All batch roots are at the origin. Doors and wheels animate in their own groups.
function batchStatic(layer){
layer.updateMatrixWorld(true);
const batches=new Map();
layer.traverse(o=>{
 if(!o.isMesh||!o.visible||o.material.transparent||o.material.isMeshBasicMaterial&&o.material.map&&o.material.map.image.width>768)return;
 if(doors.some(d=>o.parent===d.o))return;
 // Hand-built flags and car windows have no UVs. Only combine matching attribute layouts.
 const attrs=Object.entries(o.geometry.attributes).map(([name,a])=>name+':'+a.itemSize+':'+a.array.constructor.name+':'+a.normalized);
 const key=o.material.id+'|'+attrs.sort().join('|');
 if(!batches.has(key))batches.set(key,[]);
 batches.get(key).push(o)
});
for(const list of batches.values()){
 if(list.length<3)continue;
 const m=list[0].material;
 const pieces=list.map(obj=>{
  const geo=obj.geometry.index?obj.geometry.toNonIndexed():obj.geometry.clone();
  return geo.applyMatrix4(obj.matrixWorld)
 });
 const merged=T.mergeGeometries(pieces);
 if(merged){mesh(layer,merged,m,0,0,0);list.forEach(obj=>obj.removeFromParent())}
 pieces.forEach(geo=>geo.dispose())
}
}
batchStatic(world);batchStatic(district);
district.traverse(o=>o.castShadow=false);
// Keep the shop in view through a soft daylight wash, with a paper sun behind the product.
const curtain=new T.Scene();
const wash=paint(128,256,(g,w,h)=>{
 const grad=g.createLinearGradient(0,0,0,h);
 grad.addColorStop(0,'#ccf9ff');grad.addColorStop(.54,'#fff5d3');grad.addColorStop(1,'#ffe6ae');
 fill(g,grad,0,0,w,h)
},true,true);wash.opacity=.81;
const glassPane=plane(curtain,0,0,-4,1,1,wash);
const seal=paint(768,768,g=>{
 const x=384,y=384;
 g.shadowColor='#aa691e33';g.shadowOffsetY=15;g.shadowBlur=12;
 disc(g,'#fffef2',x,y,295);g.shadowColor='transparent';
 const f=g.createLinearGradient(0,128,0,678);
 f.addColorStop(0,'#ffed8a');f.addColorStop(1,'#ffbc40');disc(g,f,x,y,283);
 g.save();g.translate(x,y);g.rotate(.19);
 for(let j=0;j<22;j++){g.rotate(tau/22);g.beginPath();g.moveTo(0,0);g.arc(0,0,282,0,tau/44);g.fillStyle='#fff8b352';g.fill()}
 g.restore();g.save();g.translate(x,y+213);g.scale(1,.18);
 const shadowTone=g.createRadialGradient(0,0,38,0,0,165);shadowTone.addColorStop(0,'#c3752677');shadowTone.addColorStop(1,'#b6661900');disc(g,shadowTone,0,0,165);g.restore();
 for(const [u,v,r,c] of [[121,200,57,'#ff7549'],[165,127,22,'#ffb72e'],[646,518,53,'#10afa1'],[605,590,24,'#ff6c48'],[582,173,34,'#fff'],[193,462,26,'#fff']]){
  twinkle(g,u,v,r*1.22,'#fffff2');twinkle(g,u,v,r*.92,c)
 }
},true,true);
const medallion=plane(curtain,0,0,-2.21,1,1,seal);medallion.renderOrder=1;
const holder=group(overlay);
const inspectionModels=productModels.map((original,i)=>{
 let o=original.clone();o.position.y=i===cashierId?-.32:i<appCount?-.446:-.47;
 o.traverse(child=>{if(child.isMesh)child.renderOrder=10});
 holder.add(o);o.visible=false;return o
});
overlay.add(new T.HemisphereLight('#fff4da','#ffe3c9',1.85));put(new T.DirectionalLight('#fff9e3',2.03),overlay,-3,6,3);
put(new T.DirectionalLight('#fff5dd',1.24),overlay,3,1,-3);
const quick=q('.quick'),context=q('.contextbar'),use=q('.use'),guide=q('.guide'),index=q('.selector'),toast=q('.toast'),aim=q('.aim'),pad=q('.pad'),detail=q('.inspect'),img=q('.appshot'),home=q('.topline [data-action=home]'),say=q('.announcement');
const shopStops=[
 ['fridge','App fridge','M6 2h12v20H6zM6 10h12M9 6v1m0 6v3'],
 ['web','Websites','M2 4h20v14H2zM3 8h18M8 21h8m-4-3v3'],
 ['cans','Experience','M5 5v14c0 4 14 4 14 0V5C19 1 5 1 5 5Zm0 0c0 4 14 4 14 0M5 11h14M5 16h14'],
 ['source','Open source','m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18'],
 ['mag','Substack','M4 4h16M4 8h16M4 12h16v10l-8-5-8 5z'],
 ['lab','Experiments','M4 7h16M6 8l2 14h8l2-14M12 7l2-5h4M8 13h8'],
 ['about','About me','M3 4h18v16H3zM8 9a2 2 0 1 0 4 0a2 2 0 1 0-4 0M6 16q4-6 8 0m2-7h2m-2 5h2'],
 ['checkout','Cashier','M3 15h18v6H3zM5 15l2-7h10l2 7M7 8V3h10v5M10 18h4'],
 ['deals','Discounts','M3 3h9l10 10-9 9L3 12ZM7 7h1M10 14l5-4'],
 ['snacks','Snacks','M5 2h14l-1 9 1 11H5l1-11ZM5 6h14M5 18h14M10 12h4'],
 ['drinks','Drinks','M9 2h6v5l3 4v11H6V11l3-4ZM6 12h12M6 18h12'],
 ['pantry','Pantry','M4 8h16l-2 13H6ZM8 8l4-6 4 6M10 12v5m4-5v5']
];
const directory=q('.directory'),aislesButton=q('.groceries');
for(const [i,[key,name,path]] of shopStops.entries()){
 const b=document.createElement('button');b.dataset.action=key;
 b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>';
 b.append(document.createTextNode(sections[key]?.name||name));
 q('.stop-grid').append(b)
}
function menu(open){
 directory.hidden=!open;
 aislesButton.setAttribute('aria-expanded',String(open));
 resetInput();tooltip('');index.hidden=true;refresh();
 if(open){
  for(const b of q('.stop-grid').children)b.classList.toggle('here',b.dataset.action===station);
  q('.stop-grid button').focus({preventScroll:true})
 }else aislesButton.focus({preventScroll:true})
}
const visited=[];
const player={x:0,y:1.5,z:4.36,yaw:0,pitch:.012,lens:51};
const keys=new Set();
let ratio=1.6,narrow=false,width=0,height=0,station='',journey=null,opened=false,hinge=0,selected=-1,picture=false,drag=null,stick=null,sx=0,sy=0,dirty=true,clockTime=0,walkTime=0,last=0,still=0,inspectYaw=0,inspectTilt=0,taken=0,wake=0;
let tipTimer,lastToast='',hasMoved=false;
let driving=!reduce.matches,inFrame=true,pushingDoor=false;
const toAngle=a=>Math.atan2(si(a),co(a)),ease=t=>t*t*(3-2*t);
const closed=()=>selected<0&&guide.hidden&&index.hidden&&directory.hidden&&pour===null;
const defaultView=()=>({x:-1.17,y:1.49,z:5.365,yaw:0,pitch:.022,lens:clamp(55.5*Math.pow(1.64/ratio,.815),55,88)});
let aisleZoom=null;
const nextRack={snacks:'pantry',pantry:'drinks',drinks:'snacks'};
const rackNames={snacks:'Snacks',pantry:'Pantry',drinks:'Drinks'};
function viewPoint(name){
 if(petKey(name)){
  const p=targets[name].position;
  return {x:p.x,y:.662,z:p.z+2.014,yaw:0,pitch:-.143,lens:clamp(47/ratio,43,78)}
 }
 if(displays[name]){
  const p=displays[name],a=p.rotation.y,d=3.485+Math.max(0,1-ratio)*.57;
  return {x:p.position.x+si(a)*d,y:1.32,z:p.position.z+co(a)*d,yaw:a,pitch:.015,lens:clamp(56*Math.pow(1.06/ratio,.57),56,73)}
 }
 if(name==='checkout'){
  const tight=clamp((1.05-ratio)/.38,0,1);
  const compact=height<410;
  return {x:2.707+.176*tight,y:1.606,z:compact?1.82:2.47,yaw:0,pitch:compact?-.046:-.13,lens:compact?52:57}
 }
 if(name==='street'){
  const wide=clamp((ratio-.69)/.92,0,1);
  return {x:0,y:1.455,z:3.007-.226*wide,yaw:pi,pitch:.013,lens:78-wide*16}
 }
 if(!targets[name])return defaultView();
 const p=targets[name],y=p.rotation.y;
 if(racks[name]){
  const d=aisleZoom?1.51:3.52;
  const shift=aisleZoom?aisleZoom.u:0;
  const f=aisleZoom?46:2*Math.atan(Math.max(1.79,(name==='pantry'?1.63:1.51)/ratio)/(d-.41))*180/pi;
  return {x:p.position.x+si(y)*d,y:aisleZoom?aisleZoom.v:1.337,z:p.position.z-si(y)*shift,yaw:y,pitch:aisleZoom?-.016:-.024,lens:clamp(f,40,85)}
 }
 const distance=(name==='fridge'?3.452:3.375)+Math.max(0,.97-ratio)*1.8;
 return {x:p.position.x+si(y)*distance,y:name==='fridge'?1.245:1.34,z:p.position.z+co(y)*distance,yaw:y,pitch:name==='fridge'?-.003:.012,lens:clamp((name==='cans'?51:55)*Math.pow(1.25/ratio,.55),name==='cans'?51:55,69)}
}
function resize(){
 // The launcher scales the whole window. Keep rendering in unscaled layout pixels.
 if(!el.clientWidth||!el.clientHeight)return;
 width=el.clientWidth;height=el.clientHeight;ratio=width/height;narrow=width<566;
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6,1440/width));
 renderer.setSize(width,height,false);camera.aspect=eye.aspect=ratio;
 if(!hasMoved&&!journey)Object.assign(player,defaultView());
 if(station&&!journey)Object.assign(player,viewPoint(station));
 eye.updateProjectionMatrix();camera.updateProjectionMatrix();layoutItem();invalidate()
}
function layoutItem(){
 if(selected<0)return;
 const half=Math.tan(eye.fov*pi/360)*2.2;
 let centerX=width*(width<=750?.21:.24),centerY=height*.5;
 if(narrow){centerX=width*.5;centerY=(height-q('.note').offsetHeight-20)*.53;img.style.top=centerY+'px'}
 else img.style.top='';
 const app=selected<appCount;
 if(app){
   centerX=narrow?width/2:width*(width<=750?.195:.21);
   centerY=narrow?151:height*.46;
   img.style.top=centerY+'px'
 }
 const span=app?(narrow?156:Math.min(height*.48,width*.252)):narrow?Math.min(centerY*1.25,width*.51):Math.min(height*.5,width*.27);
 glassPane.scale.set(half*ratio*4,half*4,1);
 if(app&&!narrow)detail.style.setProperty('--peek-top',Math.min(height-64,centerY+span*.82+14)+'px');
 holder.position.set((centerX/width*2-1)*ratio*half,(1-2*centerY/height)*half,-2.2);
 const units=span/height*2*half;
 medallion.position.set(holder.position.x*2.21/2.2,holder.position.y*2.21/2.2,-2.21);
 medallion.scale.setScalar(units*(narrow?1.69:1.87));
 holder.scale.setScalar(units*(selected===cashierId?1.04:1.07))
}
function invalidate(){dirty=true;if(!wake)wake=requestAnimationFrame(tick)}
function tooltip(value,temporary=0){
 if(value===lastToast&&!temporary)return;
 clearTimeout(tipTimer);toast.textContent=value;toast.hidden=!value;lastToast=value;
 if(temporary)tipTimer=setTimeout(()=>tooltip(''),temporary)
}
function resetInput(){pushingDoor=false;keys.clear();stick=null;drag=null;sx=sy=0;q('.pad div').style.transform=''}
function refresh(){
 const browsing=selected<0&&guide.hidden&&directory.hidden&&pour===null;
 quick.hidden=!browsing||!!station||!!journey;
 context.hidden=!browsing||!station||!!journey;
 home.hidden=!hasMoved||!!station;
 q('.topline').hidden=!browsing;
 pad.hidden=!(matchMedia('(pointer:coarse)').matches&&browsing&&!journey&&!station);
 aim.hidden=!!station||!closed()||!!journey;
 q('.groceries').hidden=!!journey;
 const street=station==='street',back=q('.contextbar [data-action=home]');
 q('.street').hidden=!!station||!!journey||!index.hidden;
 const pause=q('.traffic');
 pause.hidden=!street||!!journey;
 pause.setAttribute('aria-label',driving?'Pause traffic':'Resume traffic');
 q('.traffic path').setAttribute('d',driving?'M6 5h4v14H6zM14 5h4v14h-4z':'M7 4l12 8-12 8z');
 q('.contextbar span').hidden=!street;
 back.setAttribute('aria-label',street?'Back to shop':'Walk back to the entrance');
 q('[data-action=browse]').hidden=!collections[station]||collections[station].length<2;
 use.textContent=street?'Open door':racks[station]?(aisleZoom?'Step back':rackNames[nextRack[station]]+' →'):station==='fridge'?(opened?'Close fridge':'Open fridge'):station==='cans'?'Pick a can':'Contact me';
 use.disabled=emptySection(station);
 if(use.disabled)use.textContent='Under maintenance';
 else if(station==='web')use.textContent=webAction();
 else if(displays[station])use.textContent=station==='lab'?'Pull a lever':station==='about'?'Meet Rayan':station==='mag'?'Read an issue':station==='deals'?'Check discounts':'Open a pack';
 if(petKey(station))use.textContent='Play with '+petNames[+station[3]];
 el.style.cursor='grab';invalidate()
}
function go(name,zoom=null){
 if(!closed())return;
 aisleZoom=zoom;
 const target=viewPoint(name),start={...player};
 start.yaw=target.yaw+toAngle(start.yaw-target.yaw);
 journey={name,start,target,t:0,duration:reduce.matches?.01:clamp(.32+Math.hypot(target.x-player.x,target.z-player.z)*.225,.43,1.25)};
 hasMoved=true;station='';if(name!=='fridge')opened=false;if(name!=='web')webOpen=false;
 resetInput();tooltip('');refresh()
}
function tryEntrance(){
 if(journey||!closed())return;
 if(station==='street'){rattle();return}
 go('street');journey.knock=true
}
function webAction(){
 return webOpen?'Close web fridge':'Open web fridge'
}
function toggleWeb(){
 if(emptySection('web'))return;
 webOpen=!webOpen;index.hidden=true;
 say.textContent=webOpen?'Web fridge open. Choose a juice carton.':'Web fridge closed.';
 tooltip(webOpen?'Pick a juice carton':'',1300);refresh()
}
function serve(id){
 if(pour)return;
 if(sectionOf(id)==='lab'&&!reduce.matches){
  pour={id,t:0};index.hidden=true;tooltip('');resetInput();refresh();return
 }
 pick(id)
}
function playCat(id){
 const cat=cats[+id[3]];
 if(station===id){cat.play();say.textContent=cat.name+' is chasing a ball.'}
 else {go(id);if(journey)journey.toy=true}
}
function toggleDoor(){
 if(emptySection('fridge'))return;
 opened=!opened;index.hidden=true;say.textContent=opened?'The fridge is open. Pick a drink.':'Fridge closed.';
 tooltip(opened?'Pick a drink':'',1500);refresh()
}
function browse(){
 if(station==='checkout'){pick(cashierId);return}
 if(!collections[station]?.length)return;
 if(collections[station].length===1){serve(collections[station][0]);return}
 if(station==='web'&&!webOpen){webOpen=true;webHinge=1}
 if(station==='fridge'&&!opened){opened=true;hinge=1}
 index.hidden=!index.hidden;
 tooltip('');resetInput();
 if(!index.hidden){
  index.replaceChildren();
  const ids=collections[station];
  for(let id of ids){const btn=document.createElement('button');btn.textContent=data[id][0];btn.dataset.product=id;index.append(btn)}
  index.querySelector('button').focus({preventScroll:true})
 }
 refresh()
}
function action(name){
 if(name==='menu'){menu(directory.hidden);return}
 if(!directory.hidden)menu(false);
 if(name==='use'&&emptySection(station))return;
 if(name==='use'&&petKey(station)){playCat(station);return}
 if(name==='use'&&displays[station]){
   if(station==='web')toggleWeb();
   else if(station==='lab'){const ids=collections.lab;serve(ids[Math.floor(rnd()*ids.length)])}
   else browse();return
 }
 if(name==='close'){putBack();return}
 if(name==='help'){
  guide.hidden=!guide.hidden;index.hidden=true;
  resetInput();tooltip('');refresh();
  if(!guide.hidden)q('.guide button').focus({preventScroll:true});return
 }
 if(name==='picture'||name==='peek'){
   if(selected!==cashierId){setPicture(!picture)}
   else putBack();return
 }
 if(name==='next'){
  const ids=collections[sectionOf(selected)];pick(ids[(ids.indexOf(selected)+1)%ids.length]);return
 }
 if(name==='traffic'){driving=!driving;say.textContent=driving?'Traffic resumed.':'Traffic paused.';refresh();return}
 if(name==='use'&&station==='street'){tryEntrance();return}
 if(name==='use'&&racks[station]){go(aisleZoom?station:nextRack[station]);return}
 if(name==='use'){if(station==='fridge')toggleDoor();else if(station==='cans')browse();else if(station==='checkout')pick(cashierId);return}
 if(name==='browse'){browse();return}
 if(name==='home'||targets[name]){index.hidden=true;go(name==='home'?'':name)}
}
function setPicture(show){
 picture=show;img.hidden=!show;holder.visible=!show;
 q('[data-action=picture]').textContent='Back to shop';
 const app=catalog.apps[selected];
 q('.peek path').setAttribute('d',app?.desktop?'M4 4h16q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V6q0-2 2-2ZM12 17v4m-4 0h8':'M8.5 2h7q3 0 3 3v14q0 3-3 3h-7q-3 0-3-3V5q0-3 3-3ZM10 18.5h4');
 q('.peek span').textContent=show?'View drink':app?.desktop?'View board':'View app';
 q('.private-label').textContent=show&&app?.previewNote?'Private project · '+app.previewNote:'Private project';
 q('.peek').setAttribute('aria-pressed',String(show));medallion.visible=!show;
 if(show){img.src=shots[selected];img.alt=app.title+(app.desktop?' task board':' app preview')}
 layoutItem();invalidate()
}
function fillProfile(id){
 const item=data[id],info=profiles[item[6]],app=!!info;
 play.classList.toggle('app-open',app);detail.classList.toggle('product',app);
 for(const sel of ['.ticket-head','.app-icon','.app-copy','.peek'])q(sel).hidden=!app;
 const link=q('.store-link');
 link.removeAttribute('href');link.hidden=true;
 q('.private-label').hidden=true;
 const m=meta[id],a=m?.item,external=q('.item-link');
 play.classList.toggle('extra-reading',!!m);
 q('.lesson').hidden=!a?.lesson;q('.lesson').textContent=a?.lesson?'Lesson learned — '+a.lesson:'';
 q('.example').hidden=!a?.code;q('.example').textContent=a?.code||'';
 external.hidden=true;external.removeAttribute('href');
 if(m){
  const url=a.url||(m.key==='mag'?contacts[3][2]:'');
  if(url){
   const local=bridge&&a.isPortfolio;
   external.href=local?'#portfolio':url;external.hidden=false;
   external.target=local?'_self':'_blank';
   external.textContent=local?'Open the index →':({web:'Visit website ↗',source:'View on GitHub ↗',mag:a.url?'Read article ↗':'Substack ↗',about:'Portfolio ↗'})[m.key]||'Open ↗'
  }
  if(a.demo)q('.note small').textContent='DEMO  /  '+a.tag
 }
 if(!app)return;
 q('.item-no').textContent='FRIDGE  /  '+String(id+1).padStart(2,'0')+' OF '+String(appCount).padStart(2,'0');
 const icon=q('.app-icon');
 icon.src=info.icon;icon.alt=item[0]+' icon';icon.classList.toggle('mark',!info.store);
 q('.origin').textContent=info.story;q('.vision').textContent=info.vision;
 if(info.store){
   link.href=info.store;link.hidden=false;
   link.setAttribute('aria-label','Download '+item[0]+' on the App Store')
 }else q('.private-label').hidden=false
}
function pick(id){
 if(!(id>=0&&id<data.length))return;
 selected=id;resetInput();index.hidden=true;detail.hidden=false;
 play.classList.add('reading');inspectionModels.forEach((o,i)=>o.visible=i===id);
 const a=data[id];q('.note small').textContent=a[1];q('.note h2').textContent=a[0];fillProfile(id);
 if(id!==cashierId&&!visited.includes(id))visited.push(id);
 detail.classList.toggle('contact',id===cashierId);q('.tally').hidden=id!==cashierId||!visited.length;
 q('.tally').textContent='Your basket · '+visited.slice(-3).map(n=>data[n][0]).join(' / ')+(visited.length>3?' + '+(visited.length-3):'');
 q('.story').textContent=a[2];q('.tech').textContent=a[3];
 q('[data-action=picture]').hidden=id!==cashierId;
 q('[data-action=next]').hidden=id===cashierId||collections[sectionOf(id)]?.length===1;
 q('[data-action=next]').textContent=id<appCount?'Next drink →':id<cashierId?'Next can →':'Next →';
 inspectYaw=id===cashierId?-.14:isCarton(id)?-.36:-.09;inspectTilt=.13;taken=reduce.matches?1:0;
 tooltip('');say.textContent=a[0]+' — '+a[2];
 setPicture(false);resize();refresh();
 q('.putback').focus({preventScroll:true})
}
function putBack(){
 selected=-1;detail.hidden=true;img.hidden=true;play.classList.remove('reading','app-open','extra-reading');
 drag=null;picture=false;refresh();resize()
}
function toLocal(p,x,z){
 const a=p.rotation.y,u=x-p.position.x,v=z-p.position.z;
 return [u*co(a)-v*si(a),u*si(a)+v*co(a)]
}
function free(x,z){
 if(x< -10.426||x>3.31||z>5.65||z< -1.12)return false;
 if(x< -4.02&&(z<-.685||z>4.39))return false;
 if(webHinge>.1){
  const [u,v]=toLocal(displays.web,x,z);
  if(v<1.91&&Math.abs(u)>.701&&Math.abs(u)<1.375)return false
 }
 if(z>4.95&&Math.abs(x)>1.51&&Math.abs(x)<2.42)return false;
 for(let p of [fridge,shelf,counter]){
  const [u,v]=toLocal(p,x,z);
  if(Math.abs(u)<1.49&&v<(p===counter?.94:.97))return false;
  if(p===fridge&&hinge>.1&&Math.abs(u)>.82&&Math.abs(u)<1.49&&v<1.96)return false
 }
 if(x>3.03&&z<.68||Math.hypot(x+3.44,z-5.63)<.63)return false;
 return true
}
function walkTo(x,z){
 const from={...player},d=Math.hypot(x-from.x,z-from.z);
 if(d<.08)return;
 let u=player.x,v=player.z;
 for(let i=1,n=Math.ceil(d/.055);i<=n;i++){
   let nx=from.x+(x-from.x)*i/n,nz=from.z+(z-from.z)*i/n;
   if(!free(nx,nz))break;u=nx;v=nz
 }
 if(Math.hypot(u-from.x,v-from.z)<.06)return;
 station='';hasMoved=true;tooltip('');journey={name:null,start:from,target:{...from,x:u,z:v,y:1.5,pitch:clamp(from.pitch,-.19,.16),lens:defaultView().lens},t:0,duration:reduce.matches?.01:clamp(d*.32,.35,1.65)};
 refresh()
}
// Use real links projected over the four painted icons. Moving the camera must not follow a link.
for(const spot of contactSpots){
 const a=spot.link=document.createElement('a');
 a.href=spot.href;a.hidden=true;a.draggable=false;
 if(!spot.href.startsWith('mailto:')){a.target='_blank';a.rel='noopener noreferrer'}
 const caption=spot.label+' · '+spot.handle;
 a.setAttribute('aria-label',caption);
 q('.contact-icons').append(a);
 a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')tooltip(caption)});
 a.addEventListener('pointerleave',()=>tooltip(''));
 a.addEventListener('focus',()=>tooltip(caption));
 a.addEventListener('blur',()=>tooltip(''));
 a.addEventListener('pointerdown',e=>{a.dataset.moved='';grab(e)});
 a.addEventListener('pointermove',e=>{
  if(drag&&drag.id===e.pointerId){move(e);if(drag?.shift)a.dataset.moved='1'}
 });
 a.addEventListener('pointerup',()=>{drag=null});
 a.addEventListener('lostpointercapture',()=>drag=null);
 a.addEventListener('click',e=>{if(a.dataset.moved&&e.detail)e.preventDefault();tooltip('')})
}
function positionContacts(){
 const available=closed()&&!journey&&(!station||station==='checkout');
 for(const {link,area} of contactSpots){
  if(!available){link.hidden=true;continue}
  const {width:w,height:h,depth:d}=area.geometry.parameters;
  const project=(x,y)=>new T.Vector3(x,y,d/2).applyMatrix4(area.matrixWorld).project(camera);
  const c=project(0,0);
  if(Math.abs(c.z)>1||Math.abs(c.x)>1||Math.abs(c.y)>1||raycast(c.x,c.y)?.id!==area.userData.id){link.hidden=true;continue}
  const a=project(-w/2,h/2),b=project(w/2,-h/2);
  const dx=(b.x-a.x)*width/2,dy=(a.y-b.y)*height/2;
  const min=station==='checkout'?44:0;
  link.hidden=dx<1||dy<1||(!min&&dx<(matchMedia('(pointer:coarse)').matches?44:23));
  if(link.hidden)continue;
  const bw=Math.max(dx,min),bh=Math.max(dy,min);
  link.style.width=bw+'px';link.style.height=bh+'px';
  link.style.left=((1+c.x)*width-bw)/2+'px';
  link.style.top=((1-c.y)*height-bh)/2+'px'
 }
}
const itemButtons=clickable.filter(o=>typeof o.userData.id==='number').map(o=>{
 const b=document.createElement('button'),id=o.userData.id;
 b.setAttribute('aria-label','Pick up '+data[id][0]);b.dataset.product=id;b.hidden=true;
 q('.shelf-items').append(b);
 b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')tooltip(data[id][0])});
 b.addEventListener('pointerleave',()=>tooltip(''));
 b.addEventListener('pointerdown',e=>{b.dataset.moved='';grab(e)});
 b.addEventListener('pointermove',e=>{if(drag&&drag.id===e.pointerId){move(e);if(drag?.shift)b.dataset.moved='1'}});
 b.addEventListener('lostpointercapture',()=>drag=null);
 b.addEventListener('pointerup',()=>{drag=null});
 b.addEventListener('click',e=>{if(b.dataset.moved&&e.detail>0)e.stopPropagation()});
 return {b,id,o}
});
let lastProjection='';
function placeButtons(){
 // Animated pets and passing cars don't move the shelf overlays.
 const projection=[width,height,...Object.values(player),station,!!journey,closed(),opened&&hinge>.96,webOpen&&webHinge>.96].join('|');
 if(projection===lastProjection)return;
 lastProjection=projection;
 positionContacts();
 const show=closed()&&!journey&&!!collections[station]&&(station!=='fridge'||hinge>.96&&opened)&&(station!=='web'||webHinge>.96&&webOpen);
 for(const {b,id,o} of itemButtons){
  b.hidden=!show||sectionOf(id)!==station;
  if(b.hidden)continue;
  const rect=o.geometry.parameters,hw=rect.width*.5,hh=rect.height*.5;
  const pt=(x,y)=>new T.Vector3(x,y,rect.depth*.5).applyMatrix4(o.matrixWorld).project(camera);
  const a=pt(-hw,hh),c=pt(hw,-hh);
  if(a.z>1||c.z>1||c.x<a.x||c.y>a.y){b.hidden=true;continue}
  b.style.left=(1+a.x)*width*.5+'px';b.style.top=(1-a.y)*height*.5+'px';
  b.style.width=(c.x-a.x)*width*.5+'px';b.style.height=(a.y-c.y)*height*.5+'px'
 }
}
function raycast(nx,ny){
 ray.setFromCamera({x:nx,y:ny},camera);
 const hits=ray.intersectObjects([...clickable,ground],false);
 for(const h of hits){
  if(h.object===ground)return Math.abs(h.point.x)<1.31&&h.point.z>5.56?{id:'street'}:{id:'walk',p:h.point};
  const id=h.object.userData.id;
  if(id==='webGlass'){
   if(webOpen&&webHinge>.75)continue;
   return {id:'web'}
  }
  if(typeof id==='number'){
    if(sectionOf(id)==='web'&&(!webOpen||webHinge<.75))continue;
    if(id<appCount&&(!opened||hinge<.74))continue;
    return {id}
  }
  if(racks[id])return {id,p:h.point};
  if(id==='fridge'&&opened){
    const item=hits.find(k=>typeof k.object.userData.id==='number'&&k.object.userData.id<appCount);
    if(item&&hinge>.72)return {id:item.object.userData.id}
  }
  return {id}
 }
 return null
}
function lookAtPointer(e){
 const r=el.getBoundingClientRect();return raycast((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2)
}
function nearby(groupName){
 if(groupName===station)return true;
 const [u,v]=toLocal(targets[groupName],player.x,player.z);
 return Math.abs(u)<1.55&&v<3.29
}
function interact(hit){
 if(journey||!hit||!closed())return;
 const {id,p}=hit;
 if(id==='frame'){if(station!=='checkout')go('checkout');return}
 if(typeof id==='string'&&id.startsWith('social')){
  const spot=contactSpots[+id.slice(6)];
  if(spot.link.hidden)go('checkout');else spot.link.click();
  return
 }
 if(id==='street'){tryEntrance();return}
 if(id==='walk'){walkTo(p.x,p.z);return}
 if(petKey(id)){playCat(id);return}
 const area=typeof id==='number'?meta[id]?.key:id;
 if(displays[area]){
  if(station!==area){go(area);return}
  if(typeof id==='number')serve(id);
  else if(area==='web')toggleWeb();
  else browse();return
 }
 if(racks[id]){
  if(station!==id||aisleZoom){go(id);return}
  const [u]=toLocal(racks[id],p.x,p.z),edge=id==='drinks'?.76:id==='snacks'?.98:1.08;
  go(id,{u:clamp(u,-edge,edge),v:clamp(p.y,.56,1.99)});return
 }
 const type=typeof id==='number'?sectionOf(id):id;
 if(!nearby(type)){go(type);return}
 if(station!==type){station=type;refresh()}
 if(typeof id==='number'){pick(id);return}
 if(type==='fridge'){toggleDoor();return}
 if(type==='checkout'){pick(cashierId);return}
 browse()
}
function nameOf(hit){
 if(!hit||hit.id==='walk')return '';
 const k=hit.id;
 if(k==='frame')return station==='checkout'?'':'Contact Rayan';
 if(typeof k==='string'&&k.startsWith('social'))return contactSpots[+k.slice(6)].label;
 if(k==='street')return 'Open door';
 if(petKey(k))return 'Play with '+petNames[+k[3]];
 if(emptySection(k))return 'Under maintenance';
 if(displays[k])return k==='web'&&station==='web'?webAction():sections[k].name;
 if(typeof k==='number')return data[k][0];
 if(racks[k])return station===k?(aisleZoom?'Step back':'Look closer'):'Browse '+rackNames[k].toLowerCase();
 if(!nearby(k))return {fridge:'Walk to the fridge',cans:'Browse experience cans',checkout:'Walk to the cashier'}[k];
 return k==='fridge'?opened?'Close fridge':'Open fridge':k==='cans'?'Pick a can':'Contact Rayan'
}
function grab(e){
 if(!e.isPrimary||e.button!==0||journey)return;
 if(!index.hidden){index.hidden=true;refresh();return}
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,b:player.yaw,p:player.pitch,yaw:inspectYaw,tilt:inspectTilt,shift:false};
 e.currentTarget.setPointerCapture(e.pointerId);tooltip('')
}
function move(e){
 if(!drag){
  if(e.pointerType!=='touch'&&closed()&&!journey){
   let text=nameOf(lookAtPointer(e));el.style.cursor=text?'pointer':'grab';tooltip(text)
  }
  return
 }
 if(e.pointerId!==drag.id)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!drag.shift&&Math.hypot(dx,dy)<5)return;
 drag.shift=true;
 if(selected>=0){inspectYaw=drag.yaw+dx*.016;inspectTilt=clamp(drag.tilt+dy*.01,-.6,.7)}
 else{
  player.yaw=drag.b+dx/width*2.35;player.pitch=clamp(drag.p+dy/height*1.68,-1.09,.93);
  if(station){station='';refresh()}
  hasMoved=true;home.hidden=false
 }
 invalidate()
}
function release(e){
 if(!drag||e.pointerId!==drag.id)return;
 const tap=!drag.shift&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6;
 drag=null;
 if(tap&&selected<0)interact(lookAtPointer(e));
 else if(tap&&selected>=0){inspectYaw+=pi*.5;invalidate()}
}
for(let node of [el,q('.itemspace')]){
 node.addEventListener('pointerdown',grab);
 node.addEventListener('pointermove',move);
 node.addEventListener('pointerup',release);
 node.addEventListener('lostpointercapture',()=>drag=null);
 node.addEventListener('pointerleave',()=>{if(!drag)tooltip('')})
}
function joystick(e){
 if(stick!==e.pointerId)return;
 const r=pad.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;
 const k=Math.max(22,Math.hypot(dx,dy));
 sx=dx/k;sy=-dy/k;
 q('.pad div').style.transform='translate('+sx*20+'px,'+-sy*20+'px)';invalidate()
}
pad.addEventListener('pointerdown',e=>{stick=e.pointerId;pad.setPointerCapture(stick);joystick(e)});
pad.addEventListener('pointermove',joystick);pad.addEventListener('lostpointercapture',()=>{resetInput()});
root.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.dataset.route)return;
 if(b.dataset.product!==undefined)serve(+b.dataset.product);
 else action(b.dataset.action)
});
function key(e){
 if(textOnly||bridge&&!bridge.active())return;
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 const k=e.key.toLowerCase();
 if(!directory.hidden){
   if(k==='escape'){menu(false);return}
   if(k==='tab'){
    const buttons=Array.from(directory.querySelectorAll('button'));
    const delta=e.shiftKey?-1:1;
    buttons[(buttons.indexOf(document.activeElement)+delta+buttons.length)%buttons.length].focus({preventScroll:true});e.preventDefault()
   }
   return
 }
 if(k==='escape'){
   if(selected>=0)putBack();else if(!guide.hidden)action('help');else if(!index.hidden){index.hidden=true;refresh()}else if(racks[station]&&aisleZoom)go(station);else if(station||journey||hasMoved)go('');
   return
 }
 if(selected>=0){if(k==='arrowright'||k==='arrowleft'){inspectYaw+=k==='arrowright'?.35:-.35;invalidate();e.preventDefault()}return}
 if(!closed())return;
 if(k==='e'&&!e.repeat){
   if(emptySection(station))return;
   if(petKey(station))playCat(station);
   else if(station==='web'&&!webOpen)toggleWeb();
   else if(station==='fridge'&&!opened)toggleDoor();
   else if(collections[station]?.length===1||(station==='fridge'&&raycast(0,0)?.id==='fridge'))browse();
   else interact(raycast(0,0));return
 }
 if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){
  e.preventDefault();if(!e.repeat){keys.add(k);invalidate()}
 }
}
window.addEventListener('keydown',key);
window.addEventListener('keyup',e=>{keys.delete(e.key.toLowerCase());if(!keys.size)pushingDoor=false});
window.addEventListener('blur',()=>{resetInput()});
function stride(dt){
 let ky=Number(keys.has('arrowleft'))-Number(keys.has('arrowright'));
 let u=sx+Number(keys.has('d'))-Number(keys.has('a')),v=sy+Number(keys.has('w')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown'));
 if(!ky&&!u&&!v)return false;
 // A held key or steady joystick press gives the door one knock.
 const towardDoor=-v*co(player.yaw)-u*si(player.yaw);
 if(!ky&&towardDoor>.35&&co(player.yaw)<-.67&&Math.abs(player.x)<1.19&&(station==='street'||player.z>=3.93)){
  if(!pushingDoor){tryEntrance();pushingDoor=true}
  return false
 }
 pushingDoor=false;
 if(station||journey||!hasMoved){hasMoved=true;station='';journey=null;refresh()}
 player.yaw+=ky*dt*1.84;
 player.y+= (1.5-player.y)*Math.min(1,dt*7);player.lens+=(defaultView().lens-player.lens)*Math.min(1,dt*7);
 const d=dt*prefs.walkSpeed/Math.max(1,Math.hypot(u,v)),dx=(u*co(player.yaw)-v*si(player.yaw))*d,dz=(-v*co(player.yaw)-u*si(player.yaw))*d;
 if(free(player.x+dx,player.z))player.x+=dx;
 if(free(player.x,player.z+dz))player.z+=dz;
 if(Math.abs(u)+Math.abs(v)>.01)walkTime+=dt*11;
 tooltip(nameOf(raycast(0,0)));return true
}
function tick(time){
 if(textOnly||bridge&&!bridge.active()){wake=last=0;return}
 try{drawFrame(time)}catch(error){directoryView(error)}
}
function drawFrame(time){
 wake=0;
 const dt=last?clamp((time-last)/1000,0,.05):.016;last=time;
 let active=false,bob=0;
 if(closed()&&(keys.size||stick!==null)&&stride(dt)){
  active=true;if(!reduce.matches)bob=.018*si(walkTime)
 }
 if(journey){
  const j=journey;
  j.t=clamp(j.t+dt/j.duration,0,1);const t=ease(j.t);
  for(let k in player)player[k]=j.start[k]+(j.target[k]-j.start[k])*t;
  if(!reduce.matches)bob=.022*si(t*pi*5)*si(t*pi);
  if(j.t===1){
   station=j.name||'';journey=null;hasMoved=j.name!=='';
   refresh();
   if(j.name==='')say.textContent='Inside the shop.';
   if(station==='street'){
    if(j.knock)rattle();
    else say.textContent='A sign hangs on the glass doors. '+exitMessage
   }
   if(station==='checkout')say.textContent='Choose GitHub, email, X or Substack above the register, or open my contact card.';
   if(collections[station]){
    const name=sections[station]?.name||(station==='fridge'?'App fridge':'Experience');
    say.textContent=name+'. '+use.textContent+'.'
   }
   if(petKey(station)){
    const animal=cats[+station[3]];
    say.textContent='Meet '+animal.name;
    if(j.toy)animal.play()
   }
   if(racks[station])say.textContent=aisleZoom?'Close-up of the shelf. Tap again to step back.':rackNames[station]+'. Tap a pack to zoom in.';
  }
  active=true
 }
 if(animateSign(dt))active=true;
 // Skip the outdoor draw calls and stop requesting frames when facing into the shop.
 const fovX=Math.atan(Math.tan(player.lens*pi/360)*ratio);
 const streetVisible=Math.abs(toAngle(player.yaw-pi))<pi/2+fovX+.18;
 district.visible=streetVisible;
 mount.visible=streetVisible;
 for(const v of traffic)v.p.visible=streetVisible;
 if(streetVisible&&driving&&inFrame&&!document.hidden&&closed()){
  drive(dt);active=true
 }
 if(opened&&!station&&!journey){
   const [u,v]=toLocal(fridge,player.x,player.z);
   if(v>4.7||Math.abs(u)>2.4)opened=false
 }
 if(hinge!==Number(opened)){
   hinge=reduce.matches?Number(opened):clamp(hinge+dt*1.59*(opened?1:-1),0,1);
   active=true
 }
 for(const door of doors)door.o.rotation.y=door.s*ease(hinge)*pi*.566;
 if(selected>=0&&taken<1){taken=reduce.matches?1:Math.min(1,taken+dt*2.1);active=true}
 if(webHinge!==Number(webOpen)){
  webHinge=reduce.matches?Number(webOpen):clamp(webHinge+dt*1.65*(webOpen?1:-1),0,1);active=true
 }
 coolerPosition(ease(webHinge));
 if(pour){
  pour.t+=dt;
  const tap=pulls.find(a=>a.id===pour.id);
  tap.lever.rotation.x=-.85*si(pi*clamp(pour.t/.49,0,1));
  if(pour.t>=.49){const id=pour.id;pour=null;pick(id)}
  active=true
 }
 const roam=!document.hidden&&inFrame&&closed()&&(!station||petKey(station));
 for(const c of cats)c.update(roam?dt:0,station===c.id);
 if(roam&&(!reduce.matches||cats.some(c=>c.playing())))active=true;
 if(dirty||active){
  dirty=false;camera.position.set(player.x,player.y+bob,player.z);
  camera.rotation.set(player.pitch,player.yaw,0,'YXZ');
  camera.fov=player.lens;camera.updateProjectionMatrix();
  renderer.clear();renderer.render(scene,camera);placeButtons();
  if(selected>=0){
    renderer.clearDepth();renderer.render(curtain,eye);
    const bounce=si(taken*pi)*si(taken*tau);
    const lift=1-ease(taken);
    const item=inspectionModels[selected];
    item.scale.setScalar(1-lift*.29-bounce*.18);
    item.position.y=-(selected===cashierId?.32:selected<appCount?.446:.47)*item.scale.y;
    holder.rotation.set(inspectTilt,inspectYaw+lift*.85,-.071+.135*bounce,'XYZ');
    renderer.render(overlay,eye)
  }
 }
 if(active)invalidate();else last=0
}
const prefs={walkSpeed:2.12};
resize();new ResizeObserver(resize).observe(play);
Object.assign(player,viewPoint(station));
document.addEventListener('visibilitychange',invalidate);
if(typeof IntersectionObserver!=='undefined')new IntersectionObserver(([e])=>{inFrame=e.isIntersecting;invalidate()}).observe(play);
reduce.addEventListener('change',()=>{driving=!reduce.matches;refresh()});
if(bridge){
 bridge.pause=()=>{resetInput();tooltip('')};
 bridge.resume=()=>{if(!textOnly){resize();refresh()}}
}
loading.hidden=true;refresh();
}catch(error){directoryView(error)}
})();
