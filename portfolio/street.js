// The storefront faces +Z. Keep the hanging sign and road vehicles out of the static batches.
const district=group(scene),entry=group(district,0,0,6.16,pi);
targets.street=entry;
const traffic=[],streetFrame=seven.pine,trim=seven.green;
const glass=paint(384,768,(g,w,h)=>{
 const shine=g.createLinearGradient(0,0,0,h);
 shine.addColorStop(0,'#adffff4a');shine.addColorStop(.54,'#8eefff0c');shine.addColorStop(1,'#64d7ed47');
 fill(g,shine,0,0,w,h);
 g.rotate(.49);
 for(const [x,r] of [[212,17],[245,46],[578,11],[600,8]])fill(g,'#ffffff29',x,-220,r,1080)
},true,true);
glass.side=T.DoubleSide;
const welcome=paint(896,142,(g,w,h)=>{
 fill(g,seven.pine,0,0,w,h);
 for(const u of [74,w-74]){
  twinkle(g,u,70,30,'#ffe877');twinkle(g,u+26,38,10,cream)
 }
 txt(g,'E X I T',w/2,76,92,cream,450,'Arial',900);
},true);
box(entry,0,3.53,0,9.2,.88,.22,streetFrame);
box(entry,0,3.015,.06,8.95,.21,.16,trim);
box(entry,0,2.85,.078,2.075,.328,.148,streetFrame,.031);
plane(entry,0,2.849,.154,2.021,.305,welcome);
box(entry,0,2.617,.066,2.91,.055,.15,green);
box(entry,0,.017,0,2.98,.034,.37,silver,.014);
for(const s of [-1,1]){
 box(entry,s*4.24,1.58,0,.65,3.18,.25,wall);
 box(entry,s*2.725,.165,0,2.57,.33,.18,streetFrame);
 box(entry,s*2.725,.37,.018,2.56,.095,.26,wood,.021);
 for(const x of [1.42,2.75,3.95])box(entry,s*x,1.49,0,.104,2.98,.16,streetFrame,.012);
 plane(entry,s*2.694,1.617,-.025,2.53,2.603,glass);
 plane(entry,s*2.69,.585,.004,2.52,.149,bandMaterial);
 const p=group(district,s*.704,0,6.024);
 for(const j of [-1,1])box(p,j*.679,1.319,0,.046,2.58,.086,streetFrame,.009);
 box(p,0,.127,0,1.36,.186,.089,streetFrame,.011);
 box(p,0,2.55,0,1.36,.089,.089,trim,.009);
 plane(p,0,1.35,0,1.33,2.39,glass);
 for(const j of [-1,1]){
  for(const y of [.87,1.34])box(p,-s*.55,y,.072*j,.055,.053,.105,green,.01);
  cyl(p,-s*.55,1.106,.119*j,.033,.592,gold);
  for(const y of [.82,1.395])ball(p,-s*.55,y,.119*j,.033,.033,.033,gold)
 }
 plane(p,0,.585,-.012,1.335,.149,bandMaterial).rotation.y=pi;
 plane(p,s*.397,.585,-.017,.306,.306,sevenBadge).rotation.y=pi;
 for(const j of [-1,1])box(p,s*.24,.773+.041*j,0,.135,.028,.022,cream,.006).rotation.z=-s*j*.66;
}
hit(entry,0,1.31,.05,2.864,2.62,.203,'street');

// The two cords and the enamel plaque swing together around one brass hook.
const exitMessage='You are here to see Rayan, not walk the city!';
const mount=group(scene,0,2.554,5.794,pi),hanger=group(mount);
cyl(mount,0,0,-.105,.026,.214,green).rotation.x=pi/2;
cyl(mount,0,0,.019,.054,.046,gold).rotation.x=pi/2;
ball(mount,-.012,.017,.041,.014,.014,.01,warm);
// Scale the plaque, cords, clickable area and shake accents together at the hook.
hanger.scale.setScalar(.67);
const board=group(hanger,0,-.663,0);
const enamel=paint(1200,480,(g,w,h)=>{
 const ivory='#fff7d8',cherry='#ce3327';
 fill(g,ivory,0,0,w,h,48);
 fill(g,cherry,10,10,w-20,h-20,41);
 fill(g,ivory,20,20,w-40,h-40,33);
 const glaze=g.createLinearGradient(0,0,0,352);
 glaze.addColorStop(0,'#f04a30');glaze.addColorStop(1,'#ba201d');
 fill(g,glaze,28,28,w-56,315,26);
 fill(g,glaze,28,275,w-56,77);
 txt(g,'YOU ARE HERE TO SEE',600,94,89,ivory,1000,'Arial',900);
 g.save();g.translate(598,225);g.transform(1,-.023,-.14,1,0,0);
 txt(g,'Rayan,',1,11,227,'#861e1d',744,'Georgia',900);
 txt(g,'Rayan,',0,0,227,'#fff8db',744,'Georgia',900);
 g.restore();
 for(const s of [-1,1]){
  twinkle(g,600+s*438,233,65,'#ffce47');
  twinkle(g,600+s*501,182,23,ivory);
  twinkle(g,600+s*508,277,14,ivory);
 }
 txt(g,'NOT WALK THE CITY!',600,408,94,'#11524e',1060,'Arial',900)
},true,true);
box(board,0,-.009,-.023,2.048,.832,.069,'#752d21',.034);
box(board,0,0,.009,2.04,.816,.062,cream,.031);
plane(board,0,0,.042,2.038,.815,enamel);
const glints=group(hanger);
for(const s of [-1,1]){
 const x=.871*s,y=-.364;
 const cord=cyl(hanger,x/2,y/2,.014,.011,Math.hypot(x,y),'#513b24',.011,10);
 cord.rotation.z=Math.atan2(x,-y);
 ring(hanger,x,y,.047,.042,.013,gold);
 ball(hanger,x,y,.049,.026,.026,.012,'#613123');
 for(let k=-1;k<=1;k++){
  const dash=box(glints,1.144*s,-.663+k*.171,.064,.155,.041,.031,mat('#ffe26a','glow'),.014);
  dash.rotation.z=s*k*.58
 }
}
hit(board,0,0,0,2.05,.83,.1,'street');
mount.traverse(o=>o.castShadow=false);
let swing=0,kick=0,spark=0,sideKick=1;
function rattle(){
 spark=.31;
 if(!reduce.matches)kick=sideKick*5.55;
 sideKick*=-1;
 say.textContent=exitMessage;
 tooltip('');invalidate()
}
function animateSign(dt){
 // Integrate a damped spring exactly so a slow frame cannot amplify a shake.
 const moving=!!(spark||kick||swing);
 if(reduce.matches){swing=0;kick=0}
 if(kick||swing){
  const a=swing,b=(kick+4.3*a)/21.5,c=co(21.5*dt),s=si(21.5*dt),decay=Math.exp(-4.3*dt);
  swing=decay*(a*c+b*s);
  kick=21.5*decay*(b*c-a*s)-4.3*swing;
  if(Math.abs(swing)+Math.abs(kick)/21.5<.0018)swing=kick=0
 }
 hanger.rotation.z=-.047+swing;
 spark=Math.max(0,spark-dt);
 glints.visible=spark>0;
 return moving
}
const paving=paint(512,512,(g,w,h)=>{
 fill(g,'#c39a78',0,0,w,h);
 for(let j=0;j<4;j++)for(let i=0;i<4;i++){
  fill(g,['#f7dcb7','#ffe8c4','#f3d8b4'][Math.floor(rnd()*3)],128*i+1,128*j+1,126,126,3);
  fill(g,'#fff2d1',128*i+2,128*j+1,122,3)
 }
 grit(g,w,h,12000)
});
paving.map.wrapS=T.RepeatWrapping;paving.map.repeat.x=24;
const sidewalk=plane(district,0,-.003,7.476,64,2.58,paving);sidewalk.rotation.x=-pi/2;
plane(district,0,-.003,16.1,64,2.58,paving).rotation.x=-pi/2;
const asphalt=paint(512,512,(g,w,h)=>{fill(g,'#68728a',0,0,w,h);grit(g,w,h,32000)});
asphalt.map.wrapS=T.RepeatWrapping;asphalt.map.repeat.x=12;
plane(district,0,-.137,11.79,72,6.64,asphalt).rotation.x=-pi/2;
for(let j=-10;j<=10;j++)box(district,j*3.2,-.133,11.79,1.58,.006,.119,cream);
for(const z of [8.75,14.84]){
 for(let j=-32;j<32;j++)box(district,j+.5,-.07,z,1,.144,.246,j%2?'#ffbd3f':cream);
 box(district,0,-.134,z+(z>10?-.39:.39),64,.005,.065,cream)
}
for(const s of [-1,1]){
 daisies(entry,s*1.97,.01,.554,1.55);
 shadow(entry,s*1.97,.017,.554,1.11,.82);
 for(let i=0;i<7;i++){
  const x=s*(2.26+3.25*i);
  shadow(district,x,.006,8.38,.88,.63);
  cyl(district,x,.325,8.38,.089,.65,streetFrame);
  cyl(district,x,.07,8.38,.148,.143,green,.105);
  cyl(district,x,.547,8.38,.092,.094,cream);
  ball(district,x,.667,8.38,.095,.089,.095,gold)
 }
 if(s===-1)continue;
 // Adjoining walls keep the pavement continuous when looking back into the shop.
 box(district,s*14,2.52,5.82,18.9,5.3,.72,'#ffbc86');
 for(let x=5;x<24;x+=3){
  box(district,s*(x+1),1.49,6.2,2.62,2.98,.13,'#44888e');
  box(district,s*(x+1),3.02,6.49,2.84,.18,.84,cream)
 }
}
const front=group(district,0,.81,6.34);
box(front,0,3.50,-.126,9.1,1.21,.17,streetFrame);
box(front,0,4.096,-.05,9.14,.107,.23,cream);
fascia(front,0,3.51,-.043,9.02,.636);
box(front,0,3.51,0,2.853,.597,.095,seven.pine,.036);
plane(front,0,3.51,.051,2.816,.568,brand());
box(front,0,2.97,.322,8.978,.135,.87,seven.white);
fascia(front,0,2.889,.745,8.984,.254);

// The far side of the street. Windows, signage and recessed display cases are drawn at shop scale.
const shopRow=[
 ['BAKERY','#d75237','#ffbe77',4.04],
 ['FLOWERS','#e6517a','#ffa58b',6.7],
 ['COFFEE','#126c64','#f5c183',5.85],
 ['JUICE','#eb842b','#ffcf91',4.5]
];
function storefront(x,n){
 const [en,accent,stone,h]=shopRow[n],p=group(district,x,0,17.32,pi);
 box(p,0,h/2,-1.71,6.21,h,3.41,stone);
 for(const y of [h,3.61])box(p,0,y,.026,6.21,.14,.28,cream);
 box(p,0,.21,.05,6.19,.4,.12,'#ae644a');
 for(let side of [-1,1]){
  box(p,side*2.896,1.753,.106,.34,3.5,.21,cream);
  const w=group(p,1.73*side,.31,.08);
  box(w,0,1.03,0,1.92,2.18,.134,cream);
  const win=paint(256,280,(g,w,h)=>{
   const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,'#163555');a.addColorStop(.7,'#449fa4');a.addColorStop(1,'#265a65');fill(g,a,0,0,w,h);
   for(const x of [53,175]){fill(g,'#1c413b',x,0,3,57);disc(g,'#ffef9c',x,57,10);disc(g,'#fff9d655',x,57,19)}
   for(let y=157;y<275;y+=59){
    fill(g,'#dd9250',0,y,w,10);fill(g,'#ffc963',0,y,w,4);
    for(let i=0;i<5;i++){
     const x=26+51*i;
     if(!n){
      g.beginPath();g.ellipse(x,y-13,22,14,-.1,0,tau);g.fillStyle='#feb346';g.fill();
      for(let j=-1;j<=1;j++)fill(g,'#b66327',x+j*11-2,y-23,4,11,2)
     }else{
      fill(g,cream,x-13,y-29,26,29,3);fill(g,accent,x-13,y-22,26,11);
      if(n===1)for(let j=-1;j<=1;j++)disc(g,[cream,'#ff80ae','#ffa722'][j+1],x+j*10,y-37+Math.abs(j)*8,9)
     }
    }
   }
   g.rotate(.41);fill(g,'#d8ffff31',112,-150,32,450);fill(g,'#d8ffff25',158,-150,9,450);
  },true);
  plane(w,0,1.03,.07,1.785,2.037,win);
  box(w,0,-.028,.09,2.06,.12,.32,cream)
 }
 box(p,0,1.212,.067,1.45,2.41,.115,accent);
 box(p,0,1.266,.133,1.222,2.098,.047,'#256478');
 for(let j of [-1,1])box(p,j*.292,1.438,.159,.543,1.654,.029,'#58a6b8');
 box(p,.422,1.08,.196,.058,.351,.053,gold);
 for(let j=-6;j<=6;j++){
  const a=j%2?cream:accent;
  box(p,j*.432,2.573,.432,.433,.092,.982,a).rotation.x=.34;
  box(p,j*.432,2.337,.883,.433,.164,.095,a);
  cyl(p,j*.432,2.263,.883,.216,.095,a,.216,14).rotation.x=pi/2
 }
 box(p,0,3.116,.104,5.39,.83,.197,cream,.052);
 plane(p,0,3.116,.207,5.28,.733,paint(896,128,(g,W,H)=>{
  fill(g,accent,0,0,W,H);
  txt(g,en,W/2,69,85,cream,630);
  for(const u of [63,833])twinkle(g,u,64,25,'#fff7bc')
 },true));
 for(let j=-2;j<=2;j++){
  if(h>5){
   box(p,j*1.091,4.738,.024,.77,1.375,.157,'#ab633f');
   box(p,j*1.091,4.738,.106,.667,1.251,.045,'#377b8e');
   box(p,j*1.091,4.738,.147,.044,1.251,.041,cream);
   box(p,j*1.091,4.016,.155,.881,.13,.316,cream);
   box(p,j*1.091,5.433,.155,.881,.115,.316,cream);
  }
  box(p,j*1.24,h+.171,.012,.56,.23,.23,stone)
 }
 box(p,-1.64,h+.331,-1.17,1.42,.809,1.29,'#e1af78');
 for(let i=0;i<5;i++)box(p,-1.64,h+.174+i*.092,-.517,1.13,.04,.05,'#ae7755');
 shadow(p,0,.005,.37,7.22,2.31);
 plant(p,2.61,0,.766,1.23)
}
for(let j=-4;j<=4;j++)storefront(j*6.2+.82,[1,0,3,2,0,1,2,0,3][j+4]);
function palm(x,z,h){
 const p=group(district,x,0,z);
 shadow(p,0,.007,0,2.1,1.69);
 cyl(p,0,h*.5,0,.175,h,'#97523a',.115,12);
 for(let j=.25;j<h;j+=.285)cyl(p,0,j,0,.123,.15,'#bc7341',.195,12);
 for(let j=0;j<15;j++){
  const arm=group(p,0,h,0,j*2.41),rise=.83+.6*(j%3),len=2.025-.385*(j%3);
  const points=[];
  for(let k=0;k<=14;k++){
   const u=k/14,w=(.041+.298*si(u*pi))*(k%2?.73:1);
   const y=rise*u-(1.53-.117*(j%3))*u*u;
   points.push([-w,y-.124,u*len],[0,y,u*len],[w,y-.124,u*len])
  }
  const verts=[];
  for(let i=0;i<42;i+=3)for(let a of [i,i+1])for(let b of [a,a+3,a+1,a+1,a+3,a+4])verts.push(...points[b]);
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(verts),3));geo.computeVertexNormals();
  const leaf=mat(['#138455','#479e3f','#80b834'][j%3]);leaf.side=T.DoubleSide;mesh(arm,geo,leaf,0,0,0)
 }
 for(let j=0;j<6;j++)ball(p,.22*co(j),h-.23,.22*si(j),.103,.21,.122,j%2?'#ef9427':'#af4823')
}
for(const x of [-18,-11,-3.42,4.72,12.5,21])palm(x,15.55,4.62+.67*co(x));
for(let i=-5;i<=5;i++){
 const p=group(district,i*5.67,0,25+rnd()*8);
 const h=Math.abs(i)<=1?4.1+rnd()*1.1:6+rnd()*5.12;
 box(p,0,h*.5,0,4.94,h,4,i%2?'#e88a5f':'#efb17d');
 for(let k=4.42;k<h-.49;k+=1.022){
  for(let x=-2;x<=2;x++)box(p,x,k,-2.025,.488,.719,.045,'#568699')
 }
}
const sky=paint(2048,768,(g,w,h)=>{
 const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,'#9ee9ff');a.addColorStop(.3,'#57c8ff');a.addColorStop(.8,'#aeefff');a.addColorStop(1,'#fff5cf');fill(g,a,0,0,w,h);
 for(const [x,y] of [[520,452],[866,471],[1208,457],[1640,305],[975,277]]){
  fill(g,'#fefff9',x-61,y-20,122,24,14);
  disc(g,'#fefff9',x-21,y-21,18);disc(g,'#fefff9',x+13,y-23,27)
 }
 disc(g,'#ffef7e',1110,445,39);
 for(let i=0;i<40;i++){
  const x=48*i,y=515+rnd()*113;
  fill(g,'#69bace',x,y,40,290);fill(g,'#92d7e3',x+4,y,26,290);
 }
 g.translate(977,6);g.beginPath();g.moveTo(-59,h);g.lineTo(-39,415);g.quadraticCurveTo(0,584,39,415);g.lineTo(59,h);g.fillStyle='#3685b1';g.fill();
 for(let i=0;i<40;i++)fill(g,'#77bfce',-37,510+i*6,74,2);
 fill(g,'#fdfdfe',-40,411,80,8)
},true);
sky.fog=false;
plane(district,0,16,45,94,35.25,sky).rotation.y=pi;

// Build a sloped windscreen and rear window from two chamfered profiles.
function cabin(p,back,front,h,c){
 const glass=mat('#24536b','metal');
 const profile=(left,right,y,z)=>[[left,y,-z+.13],[left+.15,y,-z],[right-.15,y,-z],[right,y,-z+.13],[right,y,z-.13],[right-.15,y,z],[left+.15,y,z],[left,y,z-.13]];
 const a=profile(-1.411,1.026,.837,.748),b=profile(back,front,h,.637),points=[];
 for(let k=0;k<8;k++){
  const j=(k+1)%8;points.push(...a[k],...b[k],...a[j],...b[k],...b[j],...a[j])
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(points),3));geo.computeVertexNormals();
 mesh(p,geo,glass,0,0,0);
 for(const s of [-1,1]){
  for(const [l,r] of [[-1.297,back+.122],[-.23,-.23],[.918,front-.117]]){
   const t=group(p,(l+r)/2,(.837+h)*.5,.699*s);
   t.rotation.x=-s*.172;t.rotation.z=Math.atan2(l-r,h-.837);
   box(t,0,0,0,.081,Math.hypot(l-r,h-.837),.061,l===-.23?'#132d44':c)
  }
  for(let j=0;j<2;j++){
   const t=group(p,-.821+j*1.046,1.144,.709*s);
   t.rotation.x=-s*.172;t.rotation.z=-.58;
   box(t,0,0,0,.044,.365,.011,'#6599a8')
  }
 }
}
const taxiLabel=stamp('TAXI','#ffdc56','#11283b',192,74,57);
function vehicle(color,type){
 const p=group(scene),body=group(p),wheels=[],c=mat(color,'metal');
 const suv=type===1,taxi=type===2,h=suv?1.571:1.405,back=suv?-1.309:-.988,front=suv?.609:.474;
 shadow(p,0,.008,.02,5.99,2.85);shadow(p,0,.009,0,4.84,2.32);
 box(body,0,.355,0,3.57,.253,1.498,'#162d3a',.116);
 box(body,0,.596,0,3.853,.651,1.626,c,.203);
 box(body,-.071,.837,0,3.577,.178,1.561,c,.087);
 cabin(body,back,front,h,c);
 box(body,(front+back)*.5,h-.005,0,front-back+.098,.104,1.314,suv?cream:c,.048);
 if(suv){
  for(const s of [-1,1]){
   box(body,-.35,h+.099,.463*s,1.42,.058,.058,'#2e454e',.024);
   for(const x of [-.97,.27])box(body,x,h+.067,.463*s,.102,.075,.066,'#2e454e')
  }
 }
 if(taxi){
  box(body,-.33,h+.137,0,.464,.186,.361,'#ffcd2d',.044);
  for(const j of [-1,1])plane(body,-.33,h+.134,j*.182,.406,.146,taxiLabel).rotation.y=j>0?0:pi;
 }
 for(const s of [-1,1]){
  box(body,1.834,.664,s*.518,.217,.164,.416,mat('#fff4bd','glow'),.066);
  box(body,-1.876,.629,s*.584,.133,.245,.325,'#ce2434',.053);
  if(s===1)box(body,1.917,.48,0,.052,.178,.884,green,.021);
  box(body,1.941*s,.488,0,.037,.115,.448,cream);
  box(body,1.888*s,.366,0,.067,.058,1.192,silver,.021);
  box(body,0,.351,.807*s,2.04,.074,.03,suv?'#27404b':silver);
  box(body,-.226,.65,.812*s,.014,.466,.011,'#354451');
  box(body,.767,1.003,.821*s,.239,.129,.207,c,.046);
  for(const x of [-.94,-.072])box(body,x,.762,.821*s,.191,.041,.033,silver,.011);
  if(taxi)for(let i=-4;i<=4;i++)box(body,i*.114,.572+.057*(i%2),.819*s,.112,.093,.01,cream);
  for(const x of [-1.202,1.21]){
   const wheel=group(p,x,.333,s*.765);wheels.push(wheel);
   cyl(wheel,0,0,0,.333,.194,'#1a2632').rotation.x=pi/2;
   cyl(wheel,0,0,s*.102,.226,.019,silver).rotation.x=pi/2;
   cyl(wheel,0,0,s*.117,.167,.022,'#415566').rotation.x=pi/2;
   for(let j=0;j<3;j++)box(wheel,0,0,s*.137,.049,.395,.019,silver).rotation.z=j*pi/3;
   cyl(wheel,0,0,s*.151,.061,.017,cream).rotation.x=pi/2
  }
 }
 batchStatic(body);
 p.traverse(o=>{o.castShadow=false;o.receiveShadow=false});
 return {p,wheels}
}
for(let lane=0;lane<2;lane++){
 const colors=lane?['#ffb324','#468bea','#ffead0','#f7504a','#21aa83']:['#fff5d9','#17a77d','#ff5031','#268ac9','#ffbf2e'];
 for(let i=0;i<5;i++){
  const v=vehicle(colors[i],colors[i]==='#17a77d'||colors[i]==='#21aa83'?2:[1,0,0,1,0][(i+lane*2)%5]);
  v.p.position.set(12*i-24+(lane?5:0)+[0,-1,0,1.6,-.7][i],-.137,lane?13.23:10.35);
  v.p.rotation.y=lane?0:pi;
  v.speed=lane?4.63:-5.35;
  traffic.push(v)
 }
}
function drive(dt){
 for(const {p,wheels,speed} of traffic){
  p.position.x+=speed*dt;
  if(p.position.x>30)p.position.x-=60;
  if(p.position.x< -30)p.position.x+=60;
  for(const wheel of wheels)wheel.rotation.z-=Math.abs(speed)*dt/.333
 }
}
