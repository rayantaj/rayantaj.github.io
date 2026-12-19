const productModels=[],doors=[];
const isCarton=id=>['run4milk','planner'].includes(catalog.apps[id]?.id);
function label(i,isCan){
 const [name,, , ,bg,fg,id]=data[i];
 const job=isCan&&catalog.experience[i-appCount];
 const material=paint(1024,448,(g,w,h)=>{
 fill(g,bg,0,0,w,h);for(let x=-440;x<1100;x+=44){g.beginPath();g.moveTo(x,448);g.lineTo(x+440,0);g.strokeStyle='#ffffff0d';g.lineWidth=18;g.stroke()}
 for(const y of [10,22,426,438])fill(g,fg,0,y,w,4);
 if(isCan){
   txt(g,'★   ★   ★',512,126,42,fg,268);
   txt(g,name,512,265,73,fg,348);
   fill(g,fg,366,328,292,55,28);txt(g,'iOS ENGINEERING',512,358,27,bg,256);
 }else{
   txt(g,name,512,111,88,fg,381);
   disc(g,fg,512,256,87);disc(g,bg,512,256,77);
   if(id==='the-nook'){disc(g,fg,506,257,47);disc(g,bg,525,240,44);txt(g,'✦',548,238,29,fg)}
   else if(id==='pennythewise')txt(g,'24h',512,259,59,fg);
   else if(id==='just-for-meee')txt(g,'♥',512,261,96,fg);
   else txt(g,id==='agenthq'?'>_':name[0],512,250,64,fg);
   const tags={'the-nook':'JOURNAL',pennythewise:'SAVINGS','just-for-meee':'WISHLIST',agenthq:'MAC STUDIO'};
   txt(g,tags[id]||data[i][1].toUpperCase(),512,388,28,fg,294);
 }
 for(let x of [124,900]){
  txt(g,'B A Q A L A',x,89,23,fg);for(let j=0;j<8;j++)fill(g,fg,x-67,124+j*18,135-rnd()*38,5);
  for(let j=0;j<35;j++)fill(g,fg,x-70+j*4,312,1+rnd()*2,55)
 }
 grit(g,w,h,1900);
 });
 // The shelf and inspection models share the same curved label texture.
 if(job?.logo){
  const logo=new Image();
  logo.onload=()=>{
   const g=material.map.image.getContext('2d');
   const wide=job.wordmark,w=wide?266:128,h=wide?73:148;
   fill(g,bg,366,84,292,83);
   fill(g,'white',512-w/2-12,126-h/2-12,w+24,h+24,wide?21:40);
   g.drawImage(logo,512-w/2,126-h/2,w,h);
   material.map.needsUpdate=true;
   invalidate()
  };
  logo.src=companyLogos[job.logo]
 }
 return material
}
function packageModel(i){
 const p=new T.Group(),bg=data[i][4],fg=data[i][5];
 if(isCarton(i)){
  const milk=catalog.apps[i].id==='run4milk';
  box(p,0,.322,0,.536,.644,.52,fg,.012);
  const front=paint(384,448,(g,w,h)=>{
    fill(g,fg,0,0,w,h);txt(g,data[i][0],192,91,80,milk?green:bg,341,'Arial',900);
    if(milk)mascot(g,192,255,1.28);
    else{fill(g,bg,82,172,220,180,20);fill(g,fg,91,215,202,128,10);txt(g,'31',192,286,107,bg)}
    fill(g,bg,0,390,w,58);txt(g,milk?'GROCERY LISTS':'DAILY PLANS',192,418,25,'#fff3da',320)
  });
  plane(p,0,.325,.261,.53,.635,front);plane(p,0,.325,-.261,.53,.635,front).rotation.y=pi;
  for(let s of [-1,1]){
   let side=plane(p,s*.269,.324,0,.515,.63,stamp('Rayan’s Baqala',bg,fg,270,330,50,false));side.rotation.y=s*pi/2;
   box(p,0,.745,s*.13,.534,.024,.344,bg,.008).rotation.x=s*.655;
  }
  const ends=new T.BufferGeometry();
  ends.setAttribute('position',new T.BufferAttribute(new Float32Array([-.268,.644,.262,-.268,.644,-.262,-.268,.848,0,.268,.644,-.262,.268,.644,.262,.268,.848,0]),3));
  ends.computeVertexNormals();
  const endMaterial=mat(milk?'#e76418':'#3863b5').clone();endMaterial.side=T.DoubleSide;
  mesh(p,ends,endMaterial,0,0,0);
  box(p,0,.876,0,.53,.069,.032,bg,.006);cyl(p,.079,.79,.145,.063,.059,'#fffdec').rotation.x=.916;
 }else{
  const isCan=i>=appCount,r=isCan?.355:.302;
  const height=isCan?.94:.88;
  cyl(p,0,height*.5,0,r*.932,height, silver,r*.932,40);
  cyl(p,0,height*.5,0,r,height-.133,label(i,isCan),r,52).rotation.y=pi;
  for(let s of [-1,1]){
    cyl(p,0,height*.5+s*(height*.5-.052),0,s<0?r*.92:r,.055,isCan?gold:silver,s<0?r:r*.92,40);
    ring(p,0,height*.5+s*(height*.5-.014),0,r*.929,.014,isCan?gold:silver).rotation.x=pi/2
  }
  cyl(p,0,height,0,r*.86,.009,isCan?gold:silver);
  const tab=ring(p,0,height+.014,.015,.067,.014,isCan?silver:green);tab.rotation.x=pi/2;tab.scale.y=1.8;
 }
 return p;
}
for(let i=0;i<cashierId;i++)productModels.push(packageModel(i));
function putItem(p,id,x,y,z,k,tilt=0){
 const o=productModels[id].clone();
 o.userData.stockId=id;
 put(o,p,x,y,z);o.scale.setScalar(k);o.rotation.z=tilt;
 shadow(p,x,y+.005,z,.92*k,.68*k);return o
}
// Keep both cooler doors and the front edge of the shelving on a single plane.
const rowFront=-1.49,rowTitleY=2.433,rowTitleH=.248;
const fridge=group(world,-2.63,0,rowFront-.591),shelf=group(world,0,0,rowFront-.51),counter=group(world,2.64,0,-.95,-.32);
const targets={fridge,cans:shelf,checkout:counter};
function rootShadow(p,w,d){shadow(p,0,.012,.06,w*1.5,d*2.1);shadow(p,0,.013,.1,w*1.27,d*1.72)}
rootShadow(fridge,2.48,1.12);rootShadow(shelf,2.4,1.06);rootShadow(counter,2.44,1.12);
box(fridge,0,1.245,-.448,2.41,2.48,.15,seven.green,.063);
box(fridge,0,1.22,-.335,2.19,1.95,.086,'#b2f5f4');
for(let s of [-1,1]){
 box(fridge,1.139*s,1.24,.025,.136,2.47,1.025,seven.green,.05);
 box(fridge,1.064*s,1.21,0,.02,1.87,.92,'#bbede8');
 box(fridge,1.045*s,1.24,.409,.025,1.861,.049,cold,.006)
}
box(fridge,0,.103,0,2.407,.204,1.06,seven.green,.023);
box(fridge,0,.094,.528,2.169,.14,.028,'#14616e',.011);
for(let j=0;j<4;j++)box(fridge,0,.052+j*.028,.55,2.138,.012,.022,'#7ad6c6');
box(fridge,0,2.303,0,2.409,.396,1.06,seven.green,.05);
sign(fridge,rowTitleY,.548,2.386,rowTitleH,'APP FRIDGE',seven.pine);
point(fridge,0,1.32,.77,'#bcfaff',1.16,2.48);
const shelfY=[1.595,1.001,.409];
for(let row=0;row<3;row++){
 let y=shelfY[row];box(fridge,0,y-.045,.052,2.15,.09,.824,'#7bdaca');
 box(fridge,0,y-.064,.479,2.13,.115,.049,seven.pine,.009);
 box(fridge,0,y+.49,.364,2.097,.024,.06,cold);
}
collections.fridge.forEach(id=>{
 const y=shelfY[appCount<=2?1:Math.floor(id/2)],x=id%2?.535:-.535;
 putItem(fridge,id,x,y,.22,.49);
 plane(fridge,x,y-.066,.508,.8,.105,stamp(data[id][0],'#fffce3','#163856',512,62,49));
 hit(fridge,x,y+.174,.339,.52,.565,.29,id)
});
for(let s of [-1,1]){
 const door=group(fridge,s*1.084,1.21,.568);
 const glass=paint(224,400,(g,w,h)=>{
  fill(g,'#b3feff16',0,0,w,h);
  for(let k of [0,47]){g.beginPath();g.moveTo(0,180+k);g.lineTo(w,40+k);g.lineTo(w,74+k);g.lineTo(0,214+k);g.fillStyle='#ffffff22';g.fill()}
  g.strokeStyle='#dffbf599';g.lineWidth=6;g.strokeRect(4,4,w-8,h-8)
 },true,true);glass.side=T.DoubleSide;
 plane(door,-s*.54,0,0,1.06,1.86,glass);
 for(let dx of [.027,1.051])box(door,-s*dx,0,.01,.057,1.935,.09,seven.green,.013);
 for(let y of [-.936,.937])box(door,-s*.54,y,.011,1.08,.061,.091,seven.green,.015);
 for(let dy of [-.24,.24])box(door,-s*.971,dy,.098,.063,.061,.128,gold,.012);
 box(door,-s*.97,0,.166,.068,.562,.062,gold,.023);
 doors.push({o:door,s})
}
hit(fridge,0,1.27,.516,2.4,2.495,.271,'fridge');
for(let s of [-1,1])box(shelf,s*1.151,1.223,.014,.122,2.45,.927,wood,.025);
box(shelf,0,1.223,-.418,2.33,2.436,.099,'#bb6843');box(shelf,0,.135,.026,2.345,.26,.888,wood);
for(let y of [.276,.63,1.016,1.831,2.204]){
 box(shelf,0,y,.03,2.331,.08,.918,wood,.011);
 box(shelf,0,y-.008,.496,2.38,.098,.028,seven.green,.009);
 box(shelf,0,y+.033,.518,2.38,.012,.024,seven.orange);
}
sign(shelf,rowTitleY,.467,2.397,rowTitleH,'EXPERIENCE','#c82625');
collections.cans.forEach((id,i)=>{
 const x=(i-(collections.cans.length-1)/2)*.714;
 putItem(shelf,id,x,1.065,.163,.747);
 plane(shelf,x,1.008,.525,.66,.091,stamp(data[id][0],cream,'#643114',384,60,47));
 hit(shelf,x,1.404,.332,.705,.834,.4,id)
});
box(shelf,0,1.764,.376,2.136,.022,.045,warm);
point(shelf,0,1.805,.75,'#fff3c1',.69,2.6);
hit(shelf,0,1.291,.056,2.409,2.512,.717,'cans');
/* AISLES */
function plant(p,x,y,z,size){
 let g=group(p,x,y,z);g.scale.setScalar(size);cyl(g,0,.16,0,.133,.328,'#c75c31',.204);cyl(g,0,.281,0,.223,.078,'#e99262');cyl(g,0,.328,0,.194,.012,'#542d19');
 for(let j=0;j<12;j++){let a=tau*j/12,o=group(g,0,.33,0,a);let leaf=ball(o,0,.19,.127,.081,.218+rnd()*.15,.041,j%3===0?'#9acc4c':'#22a659');leaf.rotation.x=.28+rnd()*.56}
}
function crate(p,x,z){
 let c=group(p,x,0,z);box(c,0,.29,0,.835,.56,.804,wood,.016);
 for(let k=0;k<3;k++)box(c,0,.143+k*.18,.408,.876,.152,.038,'#e29246',.01);
 for(let row=0;row<4;row++)for(let i=0;i<4;i++)ball(c,(i-1.5)*.194,.592+.064*rnd(),(row-1.5)*.177,.106,.112,.105,i%3===0?'#ed7212':'#ff9a15');
 for(let side of [-1,1])box(c,side*.41,.352,0,.045,.68,.842,wood);
 shadow(c,0,.01,0,1.43,1.4)
}
crate(world,3.757,-.08);plant(world,-3.44,0,5.63,1.43);
box(counter,0,.46,0,2.386,.92,.986,seven.pine,.047);
for(let i=-7;i<=7;i++)box(counter,i*.155,.474,.499,.144,.777,.033,i%3===0?'#00774e':seven.green,.007);
box(counter,0,.103,.512,2.401,.094,.039,seven.pine);
plane(counter,0,.798,.526,2.385,.154,bandMaterial);
box(counter,0,.955,0,2.56,.129,1.141,seven.pine,.041);box(counter,0,1.014,0,2.575,.09,1.148,seven.white,.037);
sign(counter,.457,.583,1.618,.272,'CONTACT ME',seven.pine);
const register=group(counter,-.227,1.073,0);
box(register,0,.104,0,.887,.198,.637,cream,.048);box(register,0,.091,.323,.639,.087,.02,'#473029',.01);box(register,0,.096,.339,.228,.044,.063,gold,.013);
box(register,0,.322,-.16,.852,.386,.364,cream,.057);
const keyboard=group(register,0,.278,.103);keyboard.rotation.x=.436;
box(keyboard,0,0,0,.85,.15,.442,'#ebc48e',.026);
for(let i=0;i<6;i++)for(let j=0;j<4;j++)box(keyboard,(i-2.5)*.12,.098,(j-1.4)*.091,.099,.078,.076,i===5?red:i===4?green:j===3?'#965128':cream,.014);
box(register,.024,.562,-.159,.743,.217,.23,cream,.033);
plane(register,.023,.57,-.041,.636,.15,stamp('SAY HELLO','#092c28','#affb8c',512,120,78));
box(register,-.251,.447,.043,.236,.024,.09,'#362112');
let ticket=box(register,-.334,.471,.105,.132,.171,.016,'#fff5cc');ticket.rotation.x=.23;
for(let j=0;j<4;j++)box(register,-.334,.455+j*.023,.112+j*.0055,.093,.006,.008,'#82694c');
const phone=group(counter,.601,1.067,.121,-.19);
box(phone,0,.092,0,.514,.174,.393,red,.05);
const dial=group(phone,0,.157,.013);dial.rotation.x=.43;
box(dial,0,.01,0,.47,.13,.372,'#d83218',.05);
cyl(dial,0,.086,.022,.132,.028,cream);
ring(dial,0,.103,.022,.12,.011,gold).rotation.x=pi/2;
for(let j=0;j<10;j++)cyl(dial,.087*si(tau*j/10),.104,.022+.087*co(tau*j/10),.016,.008,green,undefined,12);
box(phone,0,.34,-.139,.551,.092,.113,'#dc3018',.043);
for(let s of [-1,1])ball(phone,s*.221,.304,-.123,.105,.093,.094,'#cb200c');
// Frozen drink next to the till, with a bent straw and a striped paper cup.
const slush=group(counter,-.98,1.065,.04,.17);
shadow(slush,0,.002,0,.58,.5);
cyl(slush,0,.205,0,.122,.41,seven.white,.171,42);
for(const [i,c] of [seven.red,seven.green,seven.orange].entries()){
 const y=.058+i*.035;
 cyl(slush,0,y,0,.123+y*.119,.032,c,.127+y*.119,40)
}
cyl(slush,0,.399,0,.179,.028,seven.orange);
cyl(slush,0,.423,0,.19,.03,seven.white);
plane(slush,0,.258,.164,.198,.198,sevenBadge).rotation.x=.11;
ball(slush,0,.426,0,.162,.142,.162,'#f32828');
for(let i=0;i<16;i++){
 const r=.031+i%3*.029;
 ball(slush,r*co(i*2.4),.534-.66*r*r,r*si(i*2.4),.048,.036,.043,i%4?'#fc3534':'#ff6757')
}
ball(slush,-.096,.497,.109,.018,.031,.011,warm).rotation.z=-.51;
const straw=group(slush,-.041,.541,0);
straw.rotation.z=.216;
cyl(straw,0,.106,0,.016,.212,seven.green);
for(let i=0;i<4;i++)cyl(straw,0,.175+i*.009,0,.019,.005,seven.pine);
cyl(straw,-.061,.233,0,.016,.139,seven.green).rotation.z=1.23;
shadow(counter,0,1.063,.01,2.1,.94);
hit(counter,0,.877,0,2.561,1.754,1.16,'checkout');
const card=new T.Group();
box(card,0,.32,0,.96,.602,.032,green,.024);
plane(card,0,.32,.018,.938,.578,paint(640,384,(g,w,h)=>{
 fill(g,'#11594e',0,0,w,h);g.lineWidth=4;g.strokeStyle='#ecc784';g.strokeRect(15,15,610,354);disc(g,'#e8ad43',138,181,92);mascot(g,138,182,.78);txt(g,catalog.cashier.title,427,142,75,'#fff1bf',337,'Georgia');txt(g,catalog.cashier.role,427,220,33,'#f1ce84',369);txt(g,'Rayan’s Baqala',320,318,46,'#ffedbb',441)
},true));plane(card,0,.32,-.018,.935,.581,stamp('Welcome!',teal,cream,512,320,76)).rotation.y=pi;
productModels.push(card);
// A pair of potted daisies beside the cold cabinet and the till.
function daisies(parent,x,y,z,s){
 const pot=group(parent,x,y,z);pot.scale.setScalar(s);
 cyl(pot,0,.122,0,.129,.244,'#ff8266',.165);cyl(pot,0,.22,0,.18,.064,'#ffae5e');cyl(pot,0,.253,0,.156,.01,'#7d4734');
 for(const k of [0,-1,1]){
  const stalk=group(pot,k*.04,.255,0,k*.43);stalk.rotation.z=k*-.44;
  const h=k===0?.44:.31;
  cyl(stalk,0,h/2,0,.012,h,'#278d52');
  for(const dir of [-1,1])ball(stalk,dir*.057,h*.32+(dir+1)*.026,0,.078,.031,.039,'#7ec538').rotation.z=dir*.71;
  for(let i=0;i<8;i++)ball(stalk,.092*co(i*pi/4),h+.092*si(i*pi/4),0,.062,.062,.035,k===0?'#fffef1':k>0?'#ff96aa':'#ffbd1f');
  ball(stalk,0,h,.024,.067,.067,.047,k?cream:'#ffc123')
 }
}
daisies(fridge,-.884,2.50,.02,.72);
daisies(world,-11.03,2.50,-.074,.75);
daisies(counter,.989,1.062,-.257,.69);
