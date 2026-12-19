// Product surfaces are sampled directly from the pack shots in packaging/sources.json.
// Each quad lists its corners clockwise starting at the top left, in photo-space.
const packImages=/* PACKS */;
const racks={}, models={}, printMats={};
function ink(id){
 if(printMats[id])return printMats[id];
 const photo=new Image(),map=new T.Texture();
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const m=new T.MeshLambertMaterial({map,side:T.DoubleSide});
 photo.onload=()=>{map.image=photo;map.needsUpdate=true;invalidate()};
 photo.src=packImages[id];
 return printMats[id]=m
}
function panel(p,id,corners,point,n=1,m=1){
 const positions=[],tex=[],tri=[];
 const [w,h,x0,y0,x1,y1,x2,y2,x3,y3]=corners;
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const u=i/n,v=j/m,[x,y,z,a=u,b=v]=point(u,v,i,j);
  positions.push(x,y,z);
  const mix=(p,q,r,s)=>((p*(1-a)+q*a)*(1-b)+(s*(1-a)+r*a)*b);
  tex.push(mix(x0,x1,x2,x3)/w,1-mix(y0,y1,y2,y3)/h);
  if(i<n&&j<m){const k=i+j*(n+1);tri.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(positions),3));
 geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(tex),2));
 geo.setIndex(tri);geo.computeVertexNormals();
 return mesh(p,geo,ink(id),0,0,0)
}
const rect=(w,h,x,y,r,b)=>[w,h,x,y,r,y,r,b,x,b];
function article(id,w,h,d){
 const model=new T.Group();
 models[id]={model,w,h,d};
 return model
}
function carton(id,w,h,d,color,face,side,cap){
 const p=article(id,w,h,d),z=d/2+.00055;
 const H=cap?h-.028:h;
 box(p,0,H/2,0,w,H,d,color,.003);
 const front=(u,v)=>[(u-.5)*w,H*(1-v),z];
 panel(p,id,face,front,4,4);
 panel(p,id==='tea2'?'tea7':id,id==='tea2'?[185,185,8,21,159,17,159,168,11,155]:face,front,4,4).rotation.y=pi;
 const nutrition=paint(84,192,(g,W,L)=>{
  fill(g,color,0,0,W,L);fill(g,'#fffcee',6,19,72,95,2);
  for(let i=0;i<10;i++)fill(g,'#224057',10,25+8*i,63,i%4?1:3);
  fill(g,'#223349',53,28,1,76);fill(g,'#fff',8,138,68,40);
  for(let i=0;i<24;i++)fill(g,'#192334',12+i*2.5,142,i%4?.9:2,30)
 });
 for(const s of [-1,1]){
  if(side&&side[0]===s)panel(p,id,side.slice(1),(u,v)=>[(u-.5)*d,(1-v)*H,w/2+.00055],3,3).rotation.y=s*pi/2;
  else plane(p,s*(w/2+.00055),H/2,0,d*.974,H*.98,nutrition).rotation.y=s*pi/2
 }
 box(p,0,H+.0008,0,w*.93,.002,d*.082,color);
 if(cap){
  cyl(p,0,H+.002,d*.18,w*.213,.009,cream);
  cyl(p,0,H+.015,d*.18,w*.199,.021,cap);
  cyl(p,0,H+.026,d*.18,w*.18,.002,cap)
 }
}
carton('tea2',.235,.202,.117,'#ffd521',rect(185,185,9,25,175,168));
carton('milk3',.15,.362,.14,'#0a68a5',[185,185,72,31,133,20,133,156,72,172],[-1,185,185,52,22,69,31,69,171,52,158],'#1967aa');
carton('choco3',.123,.225,.098,'#56281d',[185,185,71,41,124,36,124,148,71,161]);
carton('suntop4',.134,.201,.095,'#fc8520',rect(185,185,31,8,154,178));
carton('juice4',.134,.201,.095,'#ce143b',[111,190,39,7,105,7,103,178,41,185],[-1,111,190,3,7,37,7,38,184,6,180]);
carton('tomato3',.109,.203,.094,'#d31e27',[185,185,53,34,107,40,107,151,53,145],[1,185,185,110,41,126,37,126,146,110,152]);
carton('cookies0',.282,.345,.128,'#0256a7',[184,185,3,9,151,23,139,183,6,140],[1,184,185,153,24,181,15,172,155,143,182]);
// Pillow packs: pinched shoulders, inflated faces, welded fins and crimped edges.
function pouch(id,w,h,d,base,uv,inset,across=false){
 const p=article(id,w,h,d);
 for(const sign of [1,-1]){
  panel(p,id,uv,(u,v,i,j)=>{
   const a=across?v:u,b=across?u:v;
   const along=si(pi*b),cross=si(pi*a);
   const bulge=Math.pow(Math.max(0,si(pi*clamp((b-.062)/.876,0,1))),.36);
   const crease=(si(a*43+b*4)+.54*si(a*71-6*b))*(1-.82*along);
   const side=(a-.5)*(1-.13*bulge+.028*si(b*13+id.length)*along)+.009*bulge*si(13*b);
   const end=(b-.5)*(1-.027*cross+(b===0||b===1?.007*((i+j)%2):0));
   const x=across?end:side,y=across?side:end;
   const z=.5*d*bulge*Math.pow(Math.max(cross,0),.45)*(1+.069*crease+.017*si(30*b+a*9));
   const insetUV=inset*along;
   const aa=.5+(a-.5)*(1-2*insetUV);
   return [x*w,h*(.5-y),z*sign,across?b:aa,across?aa:b]
  },18,16);
 }
 // The foil seam catches light at the heat seal.
 for(const s of [-1,1]){
  const seam=box(p,across?s*w*.476:0,across?h*.5:h*(.5+s*.476),0,across?w*.02:w*.94,across?h*.91:h*.013,.0016,base);
  seam.castShadow=false
 }
}
pouch('oman0',.242,.313,.143,'#a32422',rect(185,185,43,29,144,155),.061);
pouch('pepper1',.222,.355,.134,'#1f73ae',rect(152,190,36,10,116,179),.043);
pouch('pasta0',.192,.307,.145,'#c8191e',rect(185,185,46,10,140,175),0);
pouch('sugar0',.181,.306,.142,'#209ec9',rect(139,190,29,20,108,165),0);
pouch('ramen5',.279,.192,.11,'#ffefd4',rect(185,185,25,42,160,137),0,true);
pouch('ramen2',.279,.192,.11,'#dc3026',rect(139,190,6,51,133,138),0,true);
pouch('cookies4',.291,.075,.074,'#055b9f',rect(185,185,33,123,151,151),0,true);
// Cylindrical labels are inverse-projected, so the photographed type stays legible.
function tin(id,w,h,coords,top,bottom,lid){
 const p=article(id,w,h,w),r=w/2;
 const coffee=id==='coffee2',jar=coffee||id==='oats1';
 const radius=t=>coffee?1-.21*Math.exp(-((t-.18)**2)/.031)-.06*(t**9):1;
 for(const s of [1,-1]){
  panel(p,id,coords,(u,v)=>{
   const theta=(u-.5)*pi,rad=radius(v);
   return [r*rad*si(theta),h-top-(h-top-bottom)*v,r*rad*co(theta),.5+.493*si(theta)*rad,v]
  },20,coffee?14:3).rotation.y=s===1?0:pi
 }
 const metal=jar?lid:silver;
 const shoulder=id==='up2'?'#1fb063':id==='soda8'?'#0464af':metal;
 cyl(p,0,bottom/2,0,r*.925,bottom,metal,r*(coffee?.94:1));
 cyl(p,0,h-top*.66,0,r*radius(0),top*.73,shoulder,r*.891);
 if(shoulder===metal)cyl(p,0,h-top*.45,0,r*.941,top*.9,metal,r*.928,32);
 else cyl(p,0,h-top*.22,0,r*.895,top*.44,shoulder,r*.836,32);
 cyl(p,0,h-.002,0,r*.902,.004,metal);
 if(!jar){
  for(const y of [.004,h-.004])ring(p,0,y,0,r*.935,.0047,silver).rotation.x=pi/2;
  ring(p,0,h+.002,.009,r*.184,.0028,mat('#81888e','metal')).rotation.x=pi/2
 }else cyl(p,0,h-top+.006,0,r*1.005,.006,lid)
}
tin('up2',.149,.278,rect(185,185,49,27,137,163),.021,.013);
tin('soda8',.149,.278,rect(139,190,30,20,117,165),.021,.013);
tin('rainbow0',.148,.17,rect(185,185,39,35,153,153),.011,.009);
tin('fruit3',.121,.323,rect(185,185,60,10,125,176),.014,.008);
tin('oats1',.213,.333,rect(185,185,39,40,145,178),.052,.009,'#ffbd20');
tin('coffee2',.161,.309,rect(185,185,52,44,129,162),.057,.012,'#30282c');

// Stock in runs of the same product. Leave the odd facing half-empty.
const prices={up2:2.5,soda8:2.5,suntop4:1,juice4:1,choco3:2,tea2:14.5,coffee2:18,fruit3:2.5,oman0:1.5,pepper1:3,pasta0:5,sugar0:5,milk3:6,rainbow0:3.5,oats1:12,ramen2:2,ramen5:2,tomato3:1.5,cookies0:14,cookies4:4};
const priceTags={};
function tag(id){
 return priceTags[id]??=paint(192,72,(g,w,h)=>{
  fill(g,'#fffdee',0,0,w,h);fill(g,'#ffd657',0,0,66,72);
  txt(g,'ر.س',32,32,23,'#342310',58);
  txt(g,prices[id].toFixed(2),128,28,38,'#152f36',113);
  for(let i=0;i<25;i++)fill(g,'#162932',78+i*4,52,1+i%3,12)
 },true)
}
function arrange(parent,y,width,depth,ids,headroom,tagged){
 const step=width/ids.length;
 for(let run=0;run<ids.length;run++){
  const id=ids[run],{model,w,h,d}=models[id];
  const center=-width/2+(run+.5)*step;
  const maxScale=Math.min(1,headroom/h);
  const num=Math.max(1,Math.floor(step/(w*maxScale+.006)+.22));
  const stride=step/num,scale=Math.min(maxScale,(stride-.008)/w);
  const ht=h*scale,dp=d*scale;
  const layers=id==='cookies4'?Math.max(1,Math.floor(headroom/(ht+.004))):id==='rainbow0'&&headroom>.35?2:1;
  for(let k=0;k<num;k++){
   const xx=center+stride*(k-(num-1)/2);
   const pushed=k===num-1&&num>=3&&rnd()<.54;
   const zz=depth-dp*.5-rnd()*.035-(pushed?.088:0);
   const yaw=(rnd()-.5)*Math.min(.17,(stride-w*scale)*1.8/dp);
   const copies=tagged&&id!=='cookies4'&&dp<.195?2:1;
   for(let z=0;z<copies;z++){
    for(let layer=0;layer<layers;layer++){
     const o=model.clone();
     o.position.set(xx,y+ht*layer,zz-z*(dp+.027));
     o.rotation.y=yaw+(rnd()-.5)*.025+(id==='tea2'&&((run+k)%3===1)?pi:0);
     o.scale.setScalar(scale);parent.add(o)
    }
   }
  }
  shadow(parent,center,y+.0009,depth-dp*.6,step*1.42,dp*2.6);
  if(tagged){
   box(parent,center,y-.043,.425,.186,.074,.012,green,.005);
   plane(parent,center,y-.043,.432,.171,.064,tag(id))
  }
 }
}
// Keep the central band free for the three experience cans.
arrange(shelf,.318,2.16,.441,['pasta0','tomato3','milk3','sugar0'],.248,false);
arrange(shelf,.672,2.16,.436,['oman0','ramen5','pepper1','ramen2'],.287,false);
arrange(shelf,1.873,2.16,.444,['tea2','coffee2','suntop4','juice4'],.27,false);
// Perforated backing, shadow under the shelf above, and a narrow metal price rail.
const backing=paint(768,128,(g,w,h)=>{
 const c=g.createLinearGradient(0,0,0,h);
 c.addColorStop(0,'#764b31');c.addColorStop(.36,'#bd8253');c.addColorStop(1,'#8b542e');
 fill(g,c,0,0,w,h);
 for(let i=0;i<44;i++)for(let j=0;j<6;j++)disc(g,'#61382688',10+i*17.5,j*19+12,1.7)
});
function stock(key,p,w,rows){
 racks[key]=p;targets[key]=p;
 box(p,0,1.25,-.231,w,2.5,.065,'#985832');
 const [name,c]={
  snacks:['SNACKS','#d6432d'],
  drinks:['DRINKS',seven.pine],
  pantry:['PANTRY',seven.pine]
 }[key];
 sign(p,2.613,.232,1.374,.222,name,c);
 for(const s of [-1,1])box(p,s*.42,2.502,.17,.05,.11,.10,gold);
 for(let s of [-1,1])box(p,s*w/2,1.25,0,.09,2.51,.74,green);
 for(let j=0;j<=5;j++){
  const y=.2+.45*j;
  box(p,0,y,0,w,.069,.786,wood);
  box(p,0,y,.402,w,.082,.021,seven.green);
  if(j===0||j===5)plane(p,0,y,.415,w,.075,bandMaterial);
  box(p,0,y+.033,.416,w,.009,.009,cream);
  if(j<5){
   plane(p,0,y+.225,-.195,w-.062,.387,backing);
   arrange(p,y+.035,w-.115,.372,rows[j],.356,true)
  }
 }
 rootShadow(p,w,.74);
 hit(p,0,1.282,.209,w,2.46,.451,key)
}
stock('snacks',group(world,-11.17,0,.944,pi/2),2.66,catalog.groceries.snacks);
stock('pantry',group(world,-11.17,0,3.837,pi/2),2.94,catalog.groceries.pantry);
stock('drinks',group(world,4.09,0,1.55,-pi/2),2.18,catalog.groceries.drinks);
