// The west aisle joins the original room without a loading screen.
const displays={
 web:group(world,-5.145,0,rowFront-.517),
 source:group(world,-7.55,0,rowFront-.468),
 deals:group(world,-9.834,0,-1.65,.16),
 mag:group(world,-9.85,0,5.37,pi-.145),
 lab:group(world,-7.55,0,5.395,pi),
 about:group(world,-5.38,0,5.49,pi)
};
Object.assign(targets,displays);
const meta={},webDoors=[],pulls=[];
let webOpen=false,webHinge=0,pour=null;
const sectionOf=id=>id<appCount?'fridge':id<cashierId?'cans':id===cashierId?'checkout':meta[id]?.key;
const emptySection=key=>collections[key]?.length===0;
const colors7=[seven.orange,seven.green,seven.red];
const stockPaper='#fffae8',printInk='#113b38',sunny='#ffce3e';
function coverArt(key,a,i){
 return paint(432,544,(g,w,h)=>{
  const c=a.color;
  fill(g,c,0,0,w,h);
  if(key==='mag'){
   fill(g,stockPaper,10,10,w-20,h-20);
   txt(g,'RayTechLab',216,71,75,c,385,'Georgia',900);
   fill(g,c,24,118,384,282);
   for(let k=0;k<12;k++){
    g.save();g.translate(216,254);g.rotate(k*pi/6);
    fill(g,k%2?sunny:'#fff9d6',-14,36,28,90,14);g.restore()
   }
   disc(g,c,216,254,71);txt(g,a.mark,216,257,76,stockPaper,127);
   txt(g,a.title,216,458,51,printInk,375,'Georgia');txt(g,'ISSUE   /   '+(i+1),216,506,18,c)
  }else if(key==='about'){
   fill(g,stockPaper,9,9,w-18,h-18,24);bands(g,11,30,410,40);
   txt(g,'EMPLOYEE OF THE MONTH',216,106,26,printInk,391);
   disc(g,sunny,216,256,118);mascot(g,211,260,1.13);
   txt(g,a.title,216,426,60,c,382,'Georgia');txt(g,'★   ★   ★',216,493,36,seven.orange)
  }else if(key==='deals'){
   for(let j=-7;j<=7;j++){g.save();g.translate(j*70,0);g.rotate(-.33);fill(g,'#ffffff14',0,-200,41,1000);g.restore()}
   txt(g,a.title,216,93,73,stockPaper,395);
   g.save();g.translate(216,278);g.rotate(-.126);
   fill(g,sunny,-184,-83,368,166,14);txt(g,a.mark,0,0,104,'#a51214',340);g.restore();
   fill(g,stockPaper,0,425,w,88);txt(g,'SHELVED',216,473,52,c);
  }else{
   for(let k=0;k<18;k++){g.save();g.translate(216,288);g.rotate(k*tau/18);
    g.fillStyle='#ffffff13';g.beginPath();g.moveTo(0,0);g.lineTo(0,490);g.lineTo(89,490);g.fill();g.restore()}
   fill(g,stockPaper,0,26,w,98);
   txt(g,a.title,216,80,69,c,382);
   disc(g,stockPaper,216,278,127);disc(g,sunny,216,278,116);
   txt(g,a.mark||a.title[0],216,286,94,printInk,185);
   txt(g,({web:'FRESH   /   WEB',source:'SOURCE CHIPS',lab:'ICE   /   LAB'})[key],216,466,38,stockPaper,367);
   bands(g,0,509,w,28)
  }
  grit(g,w,h,620)
 },true)
}
function makeItem(key,a,i){
 const obj=new T.Group(),c=a.color,face=coverArt(key,a,i);
 if(key==='lab'){
  cyl(obj,0,.33,0,.203,.66,stockPaper,.282);
  for(let j=0;j<3;j++)cyl(obj,0,.081+j*.054,0,.215+j*.0065,.049,colors7[2-j],.222+j*.0065);
  cyl(obj,0,.649,0,.305,.047,c);
  ball(obj,0,.674,0,.27,.162,.27,c);
  cyl(obj,-.096,.863,0,.024,.362,seven.green).rotation.z=.246;
  plane(obj,0,.421,.262,.31,.377,face).rotation.x=.12
 }else{
  const flat=key==='mag'||key==='about',bag=key==='source',width=flat?.72:.59,depth=flat?.079:bag?.32:.463;
  const body=key==='web'?.744:.904;
  box(obj,0,body/2,0,width,body,depth,flat?stockPaper:c,bag?.114:.018);
  plane(obj,0,body/2,depth*.5+.003,width-.011,body-.018,face);
  if(key==='web'){
   for(const s of [-1,1])box(obj,0,.829,s*.117,width,.019,.293,c,.006).rotation.x=s*.635;
   box(obj,0,.953,0,width,.088,.032,c,.008);
   cyl(obj,.154,.88,.15,.069,.056,stockPaper).rotation.x=.947
  }
  if(bag)for(const y of [.043,.859]){
   box(obj,0,y,0,.635,.088,.366,c,.019);
   for(let k=-8;k<=8;k++)box(obj,k*.034,y,.182,.012,.077,.007,'#ffcf83')
  }
  if(flat)box(obj,-width*.5,.452,0,.031,.91,.083,c,.011);
  if(!flat)for(const s of [-1,1])plane(obj,width*.5*s+s*.001,.437,0,depth*.76,.43,stamp('Rayan’s Baqala',c,stockPaper,256,320,53)).rotation.y=s*pi/2
 }
 return obj
}
for(const [key,p] of Object.entries(displays)){
 const s=sections[key];
 collections[key]=s.items.map((a,i)=>{
  const id=data.length;
  data.push(itemRow(a));meta[id]={key,item:a,slot:i};
  productModels.push(makeItem(key,a,i));return id
 });
 const w=key==='about'?1.997:2.183;
 rootShadow(p,w,1);
 if(key!=='about')hit(p,0,1.35,-.075,w,2.7,.55,key);
 else hit(p,0,1.55,0,w,2.5,.65,key);
 const sx=key==='deals'?'#c92418':seven.pine;
 const inRow=key==='source'||key==='web'||key==='deals';
 const labelZ=key==='web'?.474:key==='source'?.425:.43;
 sign(p,inRow?rowTitleY:2.491,labelZ,w,rowTitleH,s.sign,sx);
 for(const z of [-1,1])box(p,.68*z,2.327,.318,.054,.25,.08,gold);
}
function portfolioLabel(p,id,x,y,z,w){
 const a=meta[id].item;
 plane(p,x,y,z,w,.121,stamp(a.title,stockPaper,printInk,512,90,68))
}
// Each website gets one carton, visible through the glass beside the handles.
{
 const p=displays.web;
 box(p,0,1.274,-.348,2.157,2.482,.177,'#c6f9ec');
 for(const s of [-1,1]){
  box(p,s*1.036,1.267,0,.115,2.509,.92,seven.red,.034);
  box(p,s*.968,1.277,.288,.026,2.242,.07,cold)
 }
 box(p,0,.144,0,2.162,.276,.905,seven.red,.036);
 for(let i=0;i<4;i++)box(p,0,.065+i*.042,.456,1.883,.018,.018,'#771e26');
 box(p,0,2.395,.01,2.143,.244,.9,seven.red,.021);
 const shelves=[1.692,1.032,.372];
 for(const y of shelves)box(p,0,y-.067,.033,1.97,.128,.81,seven.pine,.01);
 const slots=[[-.46,shelves[1]],[.46,shelves[1]],[-.46,shelves[0]]];
 collections.web.forEach((id,i)=>{
  const [x,y]=slots[i];
  putItem(p,id,x,y,.196,.48);
  portfolioLabel(p,id,x,y-.069,.452,.84);
  hit(p,x,y+.19,.36,.5,.59,.18,id)
 });
 const pane=paint(256,512,(g,w,h)=>{
  fill(g,'#98f3ff2b',0,0,w,h);g.rotate(.465);
  for(let x of [217,265])fill(g,'#ffffff4a',x,-222,x===217?34:9,850)
 },true,true);
 for(const s of [-1,1]){
  const leaf=group(scene);webDoors.push({leaf,s});
  plane(leaf,0,0,0,.987,2.028,pane);
  for(const d of [-1,1]){
   box(leaf,d*.486,0,.006,.046,2.04,.054,'#e94b25',.009);
   box(leaf,0,d*.988,.006,.96,.044,.054,'#e94b25',.009)
  }
  box(leaf,-s*.397,0,.073,.059,.532,.065,gold,.02);
  leaf.traverse(o=>o.castShadow=false)
 }
 hit(p,0,1.276,.492,2.114,2.105,.043,'webGlass')
}
// Mount the notice in front of the handles or on the face of the empty shelf.
for(const key of Object.keys(collections)){
 if(emptySection(key)){
  const z={fridge:.81,web:.64,cans:.56,lab:.66,about:.22}[key]||.5;
  const notice=group(targets[key],0,1.38,z);
  notice.name='maintenance-sign';
  notice.rotation.z=-.045;
  box(notice,0,0,0,1.61,.46,.048,printInk,.025);
  const label=paint(768,200,(g,w,h)=>{
   fill(g,stockPaper,0,0,w,h);
   for(const y of [0,h-22]){
    fill(g,sunny,0,y,w,22);
    for(let x=0;x<w;x+=48){
     g.beginPath();g.moveTo(x,y);g.lineTo(x+23,y);g.lineTo(x+43,y+22);g.lineTo(x+20,y+22);g.closePath();g.fillStyle=printInk;g.fill()
    }
   }
   txt(g,'Under maintenance',w/2,h/2,72,printInk,w-42)
  },true);
  plane(notice,0,0,.026,1.56,.41,label)
 }
}
function coolerPosition(f){
 const p=displays.web,a=p.rotation.y;
 for(const {s,leaf} of webDoors){
  const u=s*.982;
  leaf.position.set(p.position.x+u*co(a)+.508*si(a),1.27,p.position.z-u*si(a)+.508*co(a));
  leaf.rotation.y=a+s*f*1.659;
  const offset=-s*.488;
  leaf.position.x+=offset*co(leaf.rotation.y);
  leaf.position.z-=offset*si(leaf.rotation.y)
 }
}

for(const key of ['source','deals','mag']){
 const p=displays[key],sale=key==='deals',mag=key==='mag',c=sale?'#d83227':mag?seven.pine:'#275164';
 box(p,0,1.18,-.289,2.156,2.353,.133,mag?wood:c,.026);
 box(p,0,.152,.004,2.154,.289,.84,c,.026);
 plane(p,0,.162,.43,2.061,.13,bandMaterial);
 for(const v of [-1,1])box(p,1.033*v,1.266,-.004,.1,2.225,.818,c,.021);
 const levels=[1.724,1.05,.376],ids=collections[key];
 for(const y of levels){
  box(p,0,y-.079,.005,2.059,.143,.884,sale?sunny:wood,.014);
  box(p,0,y-.064,.453,2.049,.142,.021,c);
  if(mag)box(p,0,y+.025,.39,1.955,.028,.033,gold);
 }
 ids.forEach((id,i)=>{
  const y=levels[ids.length===1?1:i];
  const item=putItem(p,id,0,y,mag?.33:.246,.565);
  if(mag)item.rotation.x=-.14;
  else if(sale)plane(p,.792,y-.066,.472,.349,.19,stamp(meta[id].item.mark,sunny,'#ac1814',224,118,86)).rotation.z=.123;
  else box(p,0,y+.02,.392,.529,.035,.048,silver);
  portfolioLabel(p,id,0,y-.065,.468,.84);
  hit(p,0,y+.228,.364,.72,.653,.221,id)
 });
 box(p,0,2.308,.01,2.09,.085,.881,c)
}
// Each experiment adds a hopper, a lever and a cup to the shared machine.
{
 const p=displays.lab;
 box(p,0,.493,0,2.08,.98,.934,seven.pine,.055);
 box(p,0,1.534,-.212,1.951,1.872,.337,silver,.053);
 box(p,0,1.007,.06,2.185,.114,1.053,cream,.029);
 box(p,0,1.103,.252,1.985,.106,.73,printInk,.03);
 for(let k=-11;k<=11;k++)box(p,k*.082,1.16,.281,.039,.017,.585,silver);
 plane(p,0,.853,.471,2.033,.158,bandMaterial);
 if(!emptySection('lab'))plane(p,0,.444,.473,1.688,.383,stamp('PULL A LEVER',seven.pine,stockPaper,704,173,76));
 box(p,0,2.316,.032,2.079,.134,.826,printInk,.047);
 collections.lab.forEach((id,i)=>{
  const x=(i-(collections.lab.length-1)/2)*.658,a=meta[id].item;
  box(p,x,1.989,.16,.591,.583,.619,a.color,.105);
  box(p,x-.228,1.963,.467,.016,.344,.012,'#ffeece');
  for(let k=0;k<31;k++)ball(p,x+rnd()*.396-.192,1.901+rnd()*.278,.46,.019,.021,.015,k%2?'#ffe896':stockPaper);
  box(p,x,2.255,.149,.617,.084,.657,seven.pine,.028);
  box(p,x,1.692,.135,.611,.139,.718,printInk,.022);
  portfolioLabel(p,id,x,1.821,.513,.572);
  cyl(p,x,1.551,.339,.067,.184,printInk);
  const lever=group(scene,p.position.x-x,1.572,p.position.z-.396,pi);
  box(lever,0,.017,.127,.047,.059,.306,silver,.013);
  box(lever,0,.063,.247,.298,.115,.103,a.color,.039);
  lever.traverse(o=>o.castShadow=false);
  pulls.push({id,lever});
  putItem(p,id,x,1.169,.318,.301);
  hit(p,x,1.802,.525,.628,1.225,.306,id)
 })
}
{
 const p=displays.about,id=collections.about[0];
 box(p,0,1.378,-.136,1.842,2.322,.367,wood,.057);
 box(p,0,1.416,.105,1.722,1.821,.141,seven.pine,.038);
 box(p,0,.42,.132,2.02,.126,.86,wood,.02);
 for(const s of [-1,1])daisies(p,s*.813,.488,.354,.771);
 if(!emptySection('about')){
  putItem(p,id,0,.61,.307,1.836,-.026);
  hit(p,0,1.451,.405,1.626,1.777,.13,id);
  plane(p,0,.21,.106,1.717,.168,stamp('TEAM   /   01',seven.pine,cream,512,64,45))
 }
}
