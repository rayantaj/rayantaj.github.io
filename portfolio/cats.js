// Local +Z is the nose. Body, paws, tail and ball share coordinates on the tiled floor.
const cats=[],petNames=catalog.cats.map(c=>c.name),petHomes=[[1.03,.76],[-2.86,.65],[-.86,.117]];
const petKey=k=>/^pet[012]$/.test(k);
const upright=new T.Vector3(0,1,0),axis=new T.Vector3();
function linkBones(mesh,a,b){
 axis.subVectors(b,a);mesh.position.lerpVectors(a,b,.5);
 mesh.scale.y=axis.length()*.63;
 mesh.quaternion.setFromUnitVectors(upright,axis.normalize())
}
function adopt(i,coat,patch,bib,iris,collar){
 const [x,z]=petHomes[i],id='pet'+i;
 const home=targets[id]=group(scene,x,0,z),cat=group(home);
 const dark='#21252a',nose=i===1?'#d48583':'#ce7571';
 const hairs=paint(256,160,(g,w,h)=>{
  fill(g,coat,0,0,w,h);
  const shade=g.createLinearGradient(0,0,0,h);
  shade.addColorStop(0,'#fff9e522');shade.addColorStop(.46,'#fff9e500');shade.addColorStop(1,'#48260d45');
  fill(g,shade,0,0,w,h);
  for(let k=0;k<8800;k++){
   const x=rnd()*w,y=rnd()*h;
   g.strokeStyle=rnd()>.46?'#fffada22':'#210f061c';
   g.lineWidth=.45+rnd()*.75;g.beginPath();g.moveTo(x,y);g.lineTo(x+2.2*si(x*.049)+rnd()-.5,y+2+rnd()*5);g.stroke()
  }
 });
 const torso=group(cat);
 const spine=ball(torso,0,0,0,.146,.149,.337,hairs);
 ball(torso,0,.006,-.196,.158,.176,.182,hairs);
 ball(torso,0,.014,.189,.14,.168,.164,hairs);
 ball(torso,0,-.028,.256,.103,.129,.092,bib);
 for(let k=0;k<5;k++){
  const l=ball(torso,0,.093,k*.085-.196,.134,.079,.021,patch);
  l.rotation.x=.34;l.rotation.y=si(k)*.14;
  if(i>0){l.visible=k===0||k===3;l.scale.z=.09;l.scale.x=.136}
 }
 const neck=group(torso,0,.081,.233);
 ball(neck,0,.031,.025,.113,.146,.129,hairs);
 cyl(neck,0,.049,.03,.126,.032,collar).rotation.x=.27;
 ball(neck,0,.011,.153,.026,.032,.013,gold);
 const head=group(neck,0,.11,.082);
 ball(head,0,0,0,.145,.129,.137,hairs);
 ball(head,0,-.064,.063,.111,.067,.093,bib);
 const eyes=[],ears=[],lids=[];
 for(const s of [-1,1]){
  const ear=group(head,s*.098,.082,-.026);ears.push(ear);
  ear.rotation.z=-s*.27;ear.rotation.x=-.12;
  const triangle=cyl(ear,0,.045,0,.068,.149,i===2?patch:coat,.009,8);triangle.scale.z=.67;
  const inner=cyl(ear,0,.054,.023,.046,.103,'#d69287',.004,8);inner.scale.z=.57;
  ball(head,s*.066,-.028,.065,.074,.069,.061,i===2&&s<0?patch:hairs);
  if(i===0||i===2&&s<0)for(let k=0;k<2;k++)ball(head,.116*s,.016-.034*k,.076,.026,.009,.047,patch).rotation.z=.33*s;
  if(i===0)ball(head,s*.04,.089,.087,.009,.046,.017,patch).rotation.x=-.63;
  const eye=group(head,s*.059,.008,.121,s*.38);eyes.push(eye);
  eye.rotation.z=s*.119;eye.scale.x=.91;
  const lid=ball(head,s*.059,.01,.132,.03,.0028,.004,dark);
  lid.rotation.y=s*.38;lid.rotation.z=s*.08;lids.push(lid);
  ball(eye,0,0,0,.035,.027,.012,dark);
  ball(eye,0,0,.005,.031,.024,.012,iris);
  ball(eye,0,0,.014,.011,.023,.006,'#121619');
  ball(eye,-.008,.01,.021,.005,.005,.002,warm);
  ball(head,s*.031,-.046,.134,.047,.036,.035,bib);
  for(let k=0;k<3;k++){
   const whisker=box(head,.126*s,-.049+k*.012,.154,.163,.0017,.0017,'#fff5db');
   whisker.rotation.z=s*(k-1)*.147;whisker.rotation.y=s*.19;
   ball(head,(.036+k*.01)*s,-.04-.01*(k%2),.167-.003*k,.0027,.0024,.0027,'#91735e')
  }
 }
 ball(head,0,-.024,.169,.02,.013,.011,nose);
 for(const s of [-1,1])ball(head,.014*s,-.068,.161,.016,.0027,.003,'#663e31').rotation.z=.19*s;
 ball(head,0,-.045,.169,.002,.019,.002,'#724438');
 if(i===1)ball(head,0,.002,.122,.023,.061,.021,bib);
 const legs=[];
 for(let front of [true,false])for(let s of [-1,1]){
  const top=ball(cat,0,0,0,front?.054:.069,.1,front?.058:.091,hairs);
  const low=ball(cat,0,0,0,.036,.1,.039,i===1?coat:hairs);
  const paw=ball(cat,0,0,0,.047,.035,.066,bib);
  const sock=ball(cat,0,0,0,.037,.053,.038,bib);
  const contact=shadow(cat,0,.015,0,.182,.235);
  const thigh=front?null:ball(cat,0,0,0,.068,.119,.101,hairs);
  legs.push({front,s,top,low,paw,sock,contact,thigh,hip:new T.Vector3(),joint:new T.Vector3()})
 }
 const tail=Array.from({length:16},(_,j)=>ball(cat,0,0,0,.042-.00075*j,.04,.042-.00075*j,j>13?(i===0?bib:patch):j%4===1?patch:hairs));
 const soft=shadow(cat,0,.013,0,.856,1.17);
 const toy=group(home);
 ball(toy,0,0,0,.09,.09,.09,collar);
 for(let a of [-.45,.45])ring(toy,0,0,0,.089,.005,cream).rotation.y=a;
 const floorShade=shadow(home,0,.013,0,.34,.33);
 const bounds=hit(cat,0,.313,0,.47,.673,.932,id);
 const love=paint(128,128,g=>txt(g,'♥',64,64,111,'#fc4f47',120),true,true);
 const heart=put(new T.Sprite(new T.SpriteMaterial({map:love.map,transparent:true,depthWrite:false})),cat,0,.882,0);
 heart.scale.setScalar(.25);heart.visible=false;
 home.traverse(o=>o.castShadow=false);
 const tip=new T.Vector3(),lastTip=new T.Vector3();
 let t=[0,11.8,6.4][i],getToy=0,phase=i*1.6,heading=[-.3,.4,0][i],stridePhase=0,rest=0,jump=0;
 cats.push({id,name:petNames[i],playing:()=>getToy>0,play(){getToy=3.4;tooltip(petNames[i]+'  ♥',1350);invalidate()},update(dt,focused){
  getToy=Math.max(0,getToy-dt);
  if(reduce.matches)dt=0;
  t+=dt;
  const cycle=t%23,chase=getToy>0||(!focused&&!reduce.matches&&cycle>19.6&&cycle<22.35);
  const nap=!chase&&cycle>10.5&&cycle<18.2;
  const walk=!nap&&(chase||!focused&&cycle>1.5&&cycle<10.5);
  rest+=((nap?1:0)-rest)*Math.min(1,dt*4.3);
  const px=cat.position.x,pz=cat.position.z;
  if(walk)phase+=dt*(chase?2.72:.92);
  const bx=.575*si(phase+.65),bz=.27*co(phase+.65)+.265;
  const k=Math.min(1,dt*(chase?8:4));
  cat.position.x+=((chase?.52*si(phase):walk?.615*si(phase):0)-px)*k;
  cat.position.z+=((walk?.223*co(phase):0)-pz)*k;
  const speed=dt?Math.hypot(px-cat.position.x,pz-cat.position.z)/dt:0;
  const moving=clamp(speed*3.8,0,1);
  const bearing=chase?Math.atan2(bx-cat.position.x,bz-cat.position.z):speed>.095?Math.atan2(cat.position.x-px,cat.position.z-pz):nap?1.08:i===0?-.36:i===1?.48:-.164;
  heading+=toAngle(bearing-heading)*Math.min(1,dt*(chase?11:6));
  cat.rotation.y=heading;
  stridePhase+=dt*tau*(.55*clamp(speed*4,0,1)+speed*1.69);
  jump=chase?.081*Math.max(0,si(phase*2)):0;
  const level=.331-.174*rest+jump+.01*moving*si(2*stridePhase)+.004*si(t*3.1);
  soft.scale.x=1+rest*.22;torso.position.y=level;
  spine.scale.y=.149+.005*si(t*3.1);
  neck.position.y=.089-.141*rest;
  head.rotation.y=-.86*rest+(1-rest)*(.172*si(t*1.89)-.27*si(heading));
  head.rotation.x=.025+.28*rest+(chase?.23:.043*si(t*2));
  head.rotation.z=.21*rest;
  bounds.position.y=level;
  const blink=Math.max(0,1-Math.abs(t%3.76-2.91)*8);
  for(const eye of eyes){
   eye.scale.y=Math.max(.015,1-rest-blink);eye.visible=eye.scale.y>.12
  }
  for(const lid of lids)lid.visible=rest+blink>.74;
  ears[1].rotation.x=-.12+.29*Math.pow(Math.max(0,si(t*4.7)),23);
  // Each paw stays planted during the weight-bearing part of its stride.
  for(const {s,front,top,low,paw,sock,hip,joint,contact,thigh} of legs){
   const u=(stridePhase/tau+(s>0?.5:0)+(front?0:chase?.48:.37))%1;
   const swing=clamp((u-.59)/.41,0,1);
   const reach=(u<.59?1-2*u/.59:-co(swing*pi))*(chase?.146:.107)*moving;
   const lift=(chase?.121:.066)*si(swing*pi)*moving;
   hip.set(.088*s,level+.009,front?.194:-.215);
   paw.position.set(s*.084-.068*rest,.036+lift+jump*.84,(front?.247:-.168)+reach+rest*(front?.044:.174));
   sock.position.copy(paw.position);sock.position.y+=.031*(1-rest);
   sock.position.z-=.016;
   joint.lerpVectors(hip,paw.position,.51);
   joint.z+=(front?-.052:.055)+rest*(front?.082:-.104);
   linkBones(top,hip,joint);linkBones(low,joint,paw.position);
   if(thigh){
    thigh.position.lerpVectors(hip,joint,.4);thigh.position.x+=.021*s;thigh.rotation.x=-.25+reach*2.1
   }
   contact.position.set(paw.position.x,.015,paw.position.z);
   contact.scale.setScalar(Math.max(.1,1-5*(lift+jump))*(1-.73*rest))
  }
  lastTip.set(0,level+.058,-.317);
  for(let j=0;j<tail.length;j++){
   const u=(j+1)/tail.length,ang=u*3.45;
   tip.set((.103*si(3*u+t*1.9)+.135)*u*(1-rest)-.126*(1-co(ang))*rest,
     (level+.055+.323*si(u*1.97))*(1-rest)+(.054+.133*(1-u)**3)*rest,
     (-.32-.35*si(u*2.37))*(1-rest)+(-.32-.084*si(ang)+.504*u*u)*rest);
   linkBones(tail[j],lastTip,tip);tail[j].scale.y+=.017;lastTip.copy(tip)
  }
  toy.visible=floorShade.visible=chase;
  if(chase){
   const fall=(phase*3/pi)%1;
   toy.position.set(bx,.091+.157*4*fall*(1-fall),bz);
   toy.rotation.z=-bx/.09;floorShade.position.set(bx,.013,bz)
  }
  heart.visible=getToy>2.24;
  if(heart.visible){heart.position.y=.806+(3.4-getToy)*.184;heart.material.opacity=Math.min(1,(getToy-2.24)*3)}
 }})
}
catalog.cats.forEach(({name,coat,patch,bib,eyes,collar},i)=>{
 const shortcut=q('.pets [data-action=pet'+i+']');
 shortcut.append(document.createTextNode(name));
 const face=shortcut.querySelector('path');
 face.setAttribute('fill',coat);
 if(i===1)face.setAttribute('stroke',bib);
 adopt(i,coat,patch,bib,eyes,collar)
});
