(() => {
const root=document.getElementById('rayan-market'),q=s=>root.querySelector(s),el=q('canvas'),play=q('.play'),loading=q('.loading');
const tau=Math.PI*2,pi=Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(v,b)),co=Math.cos,si=Math.sin;
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
// Keep the content and links available on devices without a working 3D renderer.
let textOnly=false;
function directoryView(error){
 if(textOnly)return;
 textOnly=true;
 if(error)console.warn('Shop preview',error.message);
 const {apps,experience,sections,cashier,social}=catalog;
 const issue='https://substack.com/@'+social.substack;
 const list=document.createElement('section');list.className='paper-list';
 const add=(parent,tag,text)=>{
  const child=document.createElement(tag);child.textContent=text;parent.append(child);return child
 };
 const link=(parent,label,href)=>{
  const a=add(parent,'a',label);a.href=href;a.target='_blank';a.rel='noopener noreferrer'
 };
 add(list,'h2','Rayan’s Baqala');
 add(list,'p','3D is unavailable here. Explore the shop by section.');
 for(const [name,items] of [['App fridge',apps],['Experience',experience],...Object.values(sections).map(s=>[s.name,s.items]),['Cashier',[cashier]]]){
  const group=add(list,'details','');
  add(group,'summary',name);
  if(!items.length)add(group,'p','Under maintenance');
  for(const item of items){
   add(group,'h3',(item.demo?'Demo · ':'')+item.title);
   add(group,'strong',item.tag);
   for(const field of ['summary','story','vision','lesson','code','info'])if(item[field])add(group,field==='code'?'pre':'p',item[field]);
   if(item.store)link(group,'App Store ↗',item.store);
   if(bridge&&item.isPortfolio)add(group,'a','Open the index →').href='#portfolio';
   else if(item.url)link(group,'Visit ↗',item.url);
   else if(items===sections.mag.items)link(group,'Substack ↗',issue)
  }
  if(items[0]===cashier){
   link(group,'Email','mailto:'+cashier.info);link(group,'GitHub','https://github.com/'+social.github);
   link(group,'X','https://x.com/'+social.x);link(group,'Substack',issue)
  }
 }
 if(bridge)list.prepend(q('.launch-home'));
 root.replaceChildren(list)
}
try{
const T=BQ3;
el.addEventListener('webglcontextlost',()=>directoryView());
const {sections}=catalog;
const itemRow=a=>[a.title,a.tag,a.summary,a.info||'',a.color,a.ink||'#fff9df',a.id];
const data=[...catalog.apps,...catalog.experience,catalog.cashier].map(itemRow);
const appCount=catalog.apps.length,cashierId=data.length-1;
const collections={
 fridge:catalog.apps.map((_,i)=>i),
 cans:catalog.experience.map((_,i)=>appCount+i)
};
const gl=el.getContext('webgl2',{alpha:false,antialias:true});
if(!gl){directoryView();return}
const renderer=new T.WebGLRenderer({canvas:el,context:gl,antialias:true,alpha:false});
renderer.outputColorSpace=T.SRGBColorSpace;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFShadowMap;
renderer.shadowMap.autoUpdate=false;
renderer.shadowMap.needsUpdate=true;
renderer.autoClear=false;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.035,66),overlay=new T.Scene(),eye=new T.PerspectiveCamera(36,1,.02,10);
scene.background=new T.Color('#9ee9ff'); scene.fog=new T.Fog('#ffeecf',10,43);
const ray=new T.Raycaster(),world=new T.Group();scene.add(world);
function put(o,parent,x=0,y=0,z=0){o.position.set(x,y,z);parent.add(o);return o}
function group(parent,x=0,y=0,z=0,a=0){const g=put(new T.Group(),parent,x,y,z);g.rotation.y=a;return g}
const mats=new Map(),shapes=new Map();
function mat(c,kind='soft'){
 if(c.isMaterial)return c;
 const key=c+kind;if(mats.has(key))return mats.get(key);
 const m=kind==='glow'?new T.MeshBasicMaterial({color:c}):kind==='metal'?new T.MeshStandardMaterial({color:c,roughness:.34,metalness:.28}):new T.MeshLambertMaterial({color:c});
 mats.set(key,m);return m
}
const shape=(key,fn)=>{if(!shapes.has(key))shapes.set(key,fn());return shapes.get(key)};
function mesh(p,g,m,x,y,z){let o=put(new T.Mesh(g,mat(m)),p,x,y,z);o.castShadow=!o.material.transparent&&!o.material.isMeshBasicMaterial;o.receiveShadow=true;return o}
function box(p,x,y,z,w,h,d,c,r=0){
 let g=shape(['b',w,h,d,r].join(),()=>r?new T.RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d));
 return mesh(p,g,c,x,y,z)
}
function cyl(p,x,y,z,r,h,c,top=r,n=24){return mesh(p,shape(['c',r,h,top,n].join(),()=>new T.CylinderGeometry(top,r,h,n)),c,x,y,z)}
function ball(p,x,y,z,w,h,d,c){const o=mesh(p,shape('o',()=>new T.SphereGeometry(1,16,12)),c,x,y,z);o.scale.set(w,h,d);return o}
function ring(p,x,y,z,r,t,c){return mesh(p,shape(['r',r,t].join(),()=>new T.TorusGeometry(r,t,8,32)),c,x,y,z)}
function plane(p,x,y,z,w,h,m){return mesh(p,shape(['p',w,h].join(),()=>new T.PlaneGeometry(w,h)),m,x,y,z)}
function paint(w,h,fn,unlit=false,alpha=false){
 const a=document.createElement('canvas');a.width=w;a.height=h;
 const g=a.getContext('2d');fn(g,w,h);
 const texture=new T.CanvasTexture(a);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
 const args={map:texture,transparent:alpha,depthWrite:!alpha};
 return unlit?new T.MeshBasicMaterial(args):new T.MeshLambertMaterial(args)
}
let seed=214;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
function fill(g,c,x,y,w,h,r=0){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
function disc(g,c,x,y,r){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
function txt(g,t,x,y,size,col,max=1800,font='Arial',weight=800){
 g.font=weight+' '+size+'px '+font;g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y,max)
}
function grit(g,w,h,num=1800){for(let i=0;i<num;i++)fill(g,rnd()>.5?'#ffffff14':'#2815070b',rnd()*w,rnd()*h,rnd()*2+1,rnd()*3)}
function stamp(t,back,ink,w=512,h=128,sz=74,lit=true){return paint(w,h,g=>{fill(g,back,0,0,w,h);txt(g,t,w/2,h/2+3,sz,ink,w*.93);grit(g,w,h,150)},lit)}
const cream='#fffae4',teal='#18b5ac',green='#114e57',red='#fa5542',orange='#ff862f',gold=mat('#ffbd46','metal'),silver=mat('#e3f3f3','metal'),warm=mat('#fffad3','glow'),cold=mat('#ddffff','glow');
const wood=paint(512,256,(g,w,h)=>{fill(g,'#eda362',0,0,w,h);for(let i=0;i<440;i++){const x=rnd()*w,y=rnd()*h;fill(g,rnd()>.45?'#98491711':'#ffe89224',x,y,3+rnd()*280,.4+rnd()*3)}grit(g,w,h)});
const wall=paint(512,512,(g,w,h)=>{fill(g,'#fff2cd',0,0,w,h);grit(g,w,h,12000)});
const shade=paint(128,128,g=>{let f=g.createRadialGradient(64,64,0,64,64,63);f.addColorStop(0,'#180b03ad');f.addColorStop(.6,'#260f0555');f.addColorStop(1,'#35120200');fill(g,f,0,0,128,128)},true,true);
function shadow(p,x,y,z,w,d){let o=plane(p,x,y,z,w,d,shade);o.rotation.x=-pi/2;return o}
function glow(p,x,y,z,w,h,col){
 const m=paint(64,64,g=>{let f=g.createRadialGradient(32,32,0,32,32,32);f.addColorStop(0,col+'91');f.addColorStop(.35,col+'38');f.addColorStop(1,col+'00');fill(g,f,0,0,64,64)},true,true);
 const o=put(new T.Sprite(new T.SpriteMaterial({map:m.map,transparent:true,blending:T.AdditiveBlending,depthWrite:false})),p,x,y,z);o.scale.set(w,h,1);return o
}
function point(p,x,y,z,col,intensity,dist){return put(new T.PointLight(col,intensity,dist,1.7),p,x,y,z)}
function mascot(g,x,y,scale=1){
 g.save();g.translate(x,y);g.scale(scale,scale);g.rotate(-.13);g.lineJoin='round';g.lineWidth=7;g.strokeStyle='#391906';
 function poly(c,a){g.fillStyle=c;g.beginPath();a.forEach(([u,v])=>g.lineTo(u,v));g.closePath();g.fill();g.stroke()}
 poly('#ff771d',[[-69,-49],[-43,-85],[49,-85],[68,-48],[68,75],[-40,85],[-69,65]]);
 poly('#fff1c0',[[-42,-49],[68,-48],[68,75],[-42,85]]);
 poly('#ffeab6',[[-43,-86],[-40,-99],[50,-99],[49,-86]]);
 poly('#ffc344',[[-69,-49],[-43,-85],[-42,-49]]);
 for(let k of [-1,1]){disc(g,'#291608',13+28*k,-8,8);disc(g,'white',15+28*k,-11,2.6);disc(g,'#ffae68',13+38*k,9,6)}
 g.beginPath();g.arc(14,6,14,0,pi);g.fillStyle='#291608';g.fill();disc(g,'#f86917',13,49,15);polyDrop(g,13,29);
 g.restore()
}
function polyDrop(g,x,y){g.beginPath();g.moveTo(x,y-3);g.lineTo(x+13,y+14);g.lineTo(x-13,y+14);g.closePath();g.fillStyle='#f86917';g.fill()}
function twinkle(g,x,y,r,col){
 g.save();g.translate(x,y);g.fillStyle=col;g.beginPath();g.moveTo(0,-r);
 for(let k=0;k<4;k++){g.quadraticCurveTo(r*.14,-r*.14,r,0);g.rotate(pi/2)}g.fill();g.restore()
}
// Shared enamel, light boxes and vinyl bands for the corner store.
const seven={pine:'#005a42',green:'#00865c',red:'#ed2c26',orange:'#ff8015',white:'#fffef4'};
function bands(g,x,y,w,h){
 fill(g,seven.white,x,y,w,h);
 for(const [j,c] of [seven.orange,seven.green,seven.red].entries())fill(g,c,x,y+(j*.321+.035)*h,w,h*.285)
}
function sevenMark(g,x,y,d){
 g.save();g.translate(x,y);g.scale(d/250,d/250);
 fill(g,seven.green,0,0,250,250,16);
 g.fillStyle='#ffffff';
 g.fill(new Path2D('M22 26Q20 15 33 15H101V6H149V15H217Q230 15 228 26L205 225Q204 235 194 235H149V244H101V235H56Q46 235 45 225Z'));
 g.fillStyle=seven.orange;
 g.fill(new Path2D('M50 31H178Q151 50 138 75H50Z'));
 g.fillStyle=seven.red;
 g.fill(new Path2D('M199 31V81C161 107 147 155 147 225H94C95 132 130 68 199 31Z'));
 fill(g,'#fff',46,121,159,43);
 txt(g,'ELEVEn',125,145,43,seven.green,161,'Arial',1000);
 g.restore()
}
const sevenBadge=paint(384,384,g=>sevenMark(g,0,0,384),true,true);
const bandMaterial=paint(32,144,(g,w,h)=>bands(g,0,0,w,h),true);
function fascia(p,x,y,z,w,h){
 box(p,x,y,z,w,h,.13,seven.white,.016);
 plane(p,x,y,z+.066,w-.013,h-.023,bandMaterial);
 box(p,x,y-h/2,z+.023,w,.024,.117,seven.pine)
}
function brand(){return paint(1120,224,(g,w,h)=>{
 fill(g,seven.pine,0,0,w,h);
 fill(g,seven.white,9,9,w-18,h-18,14);
 sevenMark(g,22,18,188);
 txt(g,'RAYAN’S BAQALA',654,119,103,seven.pine,848,'Arial',900)
},true)}
function sign(p,y,z,w,h,name,col){
 box(p,0,y-.007,z-.022,w+.031,h+.038,.144,seven.pine,.02);
 box(p,0,y,z,w,h,.145,seven.white,.016);
 const label=paint(1024,Math.round(1024*h/w),(g,W,H)=>{
  fill(g,seven.white,0,0,W,H);
  const edge=Math.min(94,H*.84);
  for(const x of [0,W-edge])bands(g,x,H*.21,edge,H*.58);
  txt(g,name,W/2,H*.54,H*.69,col,W-2*edge-64,'Arial',900)
 },true);
 plane(p,0,y,z+.074,w-.015,h-.008,label)
}
const clickable=[];
function hit(p,x,y,z,w,h,d,id){const o=box(p,x,y,z,w,h,d,teal);o.visible=false;o.userData.id=id;clickable.push(o);return o}
const roomH=3.86;
const floor=paint(1024,1024,(g,w,h)=>{
 fill(g,'#edd6af',0,0,w,h);
 for(let j=0;j<8;j++)for(let i=0;i<8;i++){let x=i*128,y=j*128;fill(g,(i+j)%2?'#a4dac0':'#fffcef',x+1.3,y+1.3,125.4,125.4,2);fill(g,'#fff7cc49',x+2,y+2,122,1.6);fill(g,'#5b36231d',x+2,y+125,123,1.5)}
 grit(g,w,h,15000)
});
floor.map.wrapS=floor.map.wrapT=T.RepeatWrapping;floor.map.repeat.set(3.58,2);
const ground=plane(world,-3.55,0,1.7,16.1,9,floor);ground.rotation.x=-pi/2;
box(world,-3.55,roomH+.07,1.7,16.2,.14,9.1,'#fff9df').castShadow=false;
for(let j=0;j<4;j++){
 const side=group(world,[ -3.55,-7.1,-8.05,0 ][j],0,1.7,j*pi/2);
 side.scale.x=[16.1/9,1,7.1/9,1][j];
 box(side,0,1.93,-4.56,9,3.86,.12,wall);
 box(side,0,.72,-4.454,9,1.44,.085,seven.green);
 box(side,0,1.44,-4.398,9,.076,.14,wood,.009);
 box(side,0,.09,-4.39,9,.18,.16,green);
 box(side,0,3.747,-4.391,9,.121,.125,seven.pine);
 fascia(side,0,3.421,-4.335,8.99,.54);
 for(let i=-9;i<=9;i++)box(side,i*.48,.76,-4.4,.022,1.26,.03,seven.pine);
}
for(let z=-1.25;z<=6;z+=1.55)box(world,-3.55,3.821,z,16.065,.079,.16,'#f8cd88',.025);
function lamp(p,x,z,y){
 cyl(p,x,(3.85+y)/2,z,.017,3.85-y,'#312820');
 cyl(p,x,y+.15,z,.094,.2,gold);
 cyl(p,x,y,z,.355,.23,x<0?seven.red:x>0?seven.green:seven.orange,.14,32);
 cyl(p,x,y-.088,z,.329,.024,cream,.307,32);
 cyl(p,x,y-.122,z,.36,.025,gold);
 cyl(p,x,y-.138,z,.313,.013,warm);
 ball(p,x,y-.15,z,.104,.106,.104,warm);
 glow(p,x,y-.19,z,1.1,.64,'#ffda71')
}
lamp(world,2.54,-.65,2.9);lamp(world,-2.54,-.65,2.97);
for(const x of [-5.31,-7.56,-9.82])for(const z of [-.63,4.29])lamp(world,x,z,3.025);
lamp(world,0,2.2,3.16);lamp(world,0,5.2,3.28);
scene.add(new T.HemisphereLight('#f6ffff','#ffede1',2.17));
put(new T.DirectionalLight('#eaffff',.58),scene,-4,1.8,5);
const sun=put(new T.DirectionalLight('#fff0cd',1.64),scene,6.5,6.7,3.2);
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-6;sun.shadow.camera.right=6;sun.shadow.camera.top=6;sun.shadow.camera.bottom=-6;sun.shadow.camera.near=.4;sun.shadow.camera.far=20;sun.shadow.bias=-.0006;sun.shadow.normalBias=.012;
point(scene,2.46,2.58,-.49,'#fff1b8',2.35,4.8);point(scene,-2.44,2.69,-.55,'#fff9d2',1.83,4);point(scene,0,2.9,2.7,'#fff7c8',2.2,6);
const labelGroup=group(world,0,3.382,-2.452);
box(labelGroup,0,0,0,2.39,.512,.174,seven.pine,.027);
plane(labelGroup,0,0,.09,2.364,.485,brand());
for(const x of [-.91,.91])cyl(labelGroup,x,.36,0,.015,.224,gold);
// Pennants follow a sagging cord. Each flag is folded along its centre seam.
function garland(z,y,sag,n,origin=0,span=8.94){
 const colors=[seven.orange,seven.green,seven.red,seven.white,seven.green];
 const cord=mat('#945d31'),bulb=mat('#ffffeb','glow');
 const flags=new T.BufferGeometry();
 flags.setAttribute('position',new T.BufferAttribute(new Float32Array([-.5,0,0, 0,-1,.14, 0,0,.067, 0,0,.067, 0,-1,.14, .5,0,0]),3));flags.computeVertexNormals();
 const at=t=>y-sag*si(pi*t);
 for(let j=0;j<n;j++){
  const dy=at((j+1)/n)-at(j/n),dx=span/n,x=(j+.5)*dx-span*.5+origin;
  const p=group(world,x,(at(j/n)+at((j+1)/n))/2,z);
  p.rotation.z=Math.atan2(dy,dx);
  box(p,0,0,0,Math.hypot(dy,dx)+.006,.014,.014,cord);
  const fabric=mat(colors[(j+(z>1?2:0))%5],'fabric');fabric.side=T.DoubleSide;
  const flag=mesh(p,flags,fabric,0,0,0);flag.scale.set(dx*.76,dx*.94,dx*.65);flag.rotation.y=.2*co(j*2);
  box(p,-dx*.5,-.042,0,.027,.066,.027,cord);
  ball(p,-dx*.5,-.104,0,.043,.054,.043,bulb)
 }
}
garland(.22,3.73,.21,23);
garland(.22,3.73,.21,18,-8.03,7.08);
garland(3.38,3.765,.22,16,-8.03,7.08);
garland(3.38,3.765,.22,18);
function skyline(p,w,h){
 const daylight=paint(768,512,(g,W,H)=>{
  const sky=g.createLinearGradient(0,0,0,475);sky.addColorStop(0,'#3fbfff');sky.addColorStop(.56,'#9eeaff');sky.addColorStop(1,'#fff4b5');fill(g,sky,0,0,W,H);
  disc(g,'#ffffd563',184,132,83);disc(g,'#fffeee',184,132,63);disc(g,'#ffda48',184,132,55);
  function cloud(x,y,s){g.save();g.translate(x,y);g.scale(s,s);fill(g,'#fffefa',-90,-19,184,32,20);for(const [u,v,r] of [[-40,-11,28],[-2,-26,43],[38,-12,31]])disc(g,'#fffefa',u,v,r);g.restore()}
  cloud(102,213,.95);cloud(629,121,.79);cloud(340,70,.66);cloud(361,259,.52);
  for(let i=0;i<17;i++){let x=i*49-12,y=240+rnd()*101;fill(g,i%3?'#87c8e4':'#65b7dc',x,y,50,350);for(let j=0;j<6;j++)fill(g,'#c5edf2',x+5,y+12+j*14,39,4)}
  let x=W*.65;g.beginPath();g.moveTo(x-56,H);g.lineTo(x-38,91);g.quadraticCurveTo(x,307,x+38,91);g.lineTo(x+56,H);g.fillStyle='#3b94bf';g.fill();g.strokeStyle='#eaffff';g.lineWidth=6;g.stroke();fill(g,'#f6ffff',x-41,90,82,8);
  for(let j=0;j<18;j++)fill(g,'#70cbdd',x-35,215+12*j,70,4);
  for(let i=0;i<11;i++){let x=i*75-12,y=338+rnd()*52;fill(g,i%3?'#ffd292':'#ffa877',x,y,76,190);fill(g,cream,x,y,76,9);for(let j=0;j<3;j++)fill(g,'#b87758',x+11+j*20,y+21,11,33,5)}
  for(let [u,v] of [[76,276],[659,240],[293,333]]){
   g.save();g.translate(u,v);g.strokeStyle='#985a32';g.lineWidth=15;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(4,110,39,300);g.stroke();
   for(let j=-3;j<=3;j++){g.save();g.rotate(j*.68);g.fillStyle=j%2?'#16846e':'#31b575';g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-42,-86,0,-117+Math.abs(j)*6);g.quadraticCurveTo(1,-65,0,0);g.fill();g.restore()}g.restore()
  }
 },true);
 box(p,0,0,-.05,w+.15,h+.15,.1,green);plane(p,0,0,.01,w,h,daylight);for(let x of [-.5,0,.5])box(p,x*w,0,.049,.063,h+.1,.1,teal);
 box(p,0,h*.33,.05,w,.061,.08,teal);box(p,0,-h*.5,.08,w+.22,.11,.26,wood,.025)
}
// Enamel contact buttons mounted on the wall behind the till.
const contacts=[
 ['GitHub','@'+catalog.social.github,'https://github.com/'+catalog.social.github,'#222d41'],
 ['Email',catalog.cashier.info,'mailto:'+catalog.cashier.info,'#db4234'],
 ['X','@'+catalog.social.x,'https://x.com/'+catalog.social.x,'#16272d'],
 ['Substack','@'+catalog.social.substack,'https://substack.com/@'+catalog.social.substack,'#f75a1b']
];
const contactFrame=group(world,2.955,2.403,-2.643);
const contactX=i=>(i-(contacts.length-1)/2)*.613;
box(contactFrame,0,-.025,-.04,2.782,1.416,.169,'#974e2c',.068);
box(contactFrame,0,0,0,2.758,1.386,.178,seven.pine,.042);
box(contactFrame,0,0,.055,2.654,1.288,.121,seven.orange,.033);
box(contactFrame,0,0,.106,2.571,1.198,.049,cream,.024);
plane(contactFrame,0,0,.132,2.543,1.174,paint(1280,592,(g,w,h)=>{
 fill(g,'#fff5cf',0,0,w,h);
 fill(g,seven.green,0,0,w,141);
 fill(g,seven.orange,0,141,w,7);
 txt(g,catalog.cashier.title,640,76,102,seven.white,794,'Georgia',900);
 for(const s of [-1,1]){
  twinkle(g,640+s*516,69,43,seven.orange);twinkle(g,640+s*449,51,21,cream);
 }
 contacts.forEach(([name],i)=>{
  const x=640+contactX(i)*w/2.543;
  if(i)fill(g,'#f5d79f',x-157,194,5,331,3);
  txt(g,name,x,489,69,green,276)
 });
 grit(g,w,h,2400)
},true));
for(const x of [-1.331,1.331])for(const y of [-.638,.638])ball(contactFrame,x,y,.092,.025,.025,.024,gold);
function contactMark(i,color){
 return paint(384,384,g=>{
  disc(g,color,192,192,191);
  g.translate(54,54);g.scale(11.5,11.5);
  g.fillStyle='#fffef3';
  if(i===1){
   fill(g,'#fffef3',.5,3.65,23,16.7,2.7);
   g.lineWidth=1.52;g.strokeStyle=color;g.lineJoin='round';
   g.stroke(new Path2D('M0 5L12 14 24 5'))
  }else g.fill(new Path2D(catalog.socialMarks[contacts[i][0]]),'evenodd')
 },true,true)
}
hit(contactFrame,0,0,.15,2.72,1.35,.038,'frame');
const contactSpots=contacts.map(([label,handle,href,color],i)=>{
 const x=contactX(i);
 for(const [r,y,z,c] of [[.26,-.051,.153,'#d19049'],[.253,-.033,.177,gold],[.231,-.025,.197,color]]){
  cyl(contactFrame,x,y,z,r,.055,c,r,40).rotation.x=pi/2
 }
 plane(contactFrame,x,-.025,.227,.462,.462,contactMark(i,color));
 const area=hit(contactFrame,x,-.122,.235,.574,.803,.021,'social'+i);
 return {label,handle,href,area}
});
skyline(group(world,4.35,2.29,4.33,-pi/2),3.06,2.4);
const awning=group(world,0,3.338,5.895,pi);
fascia(awning,0,0,0,8.82,.575);
const rug=paint(768,512,(g,w,h)=>{
 fill(g,seven.pine,0,0,w,h);
 bands(g,0,188,w,136);
 sevenMark(g,208,80,352);
 grit(g,w,h,12500)
});
plane(world,0,.009,4.56,3.45,2.3,rug).rotation.x=-pi/2;
