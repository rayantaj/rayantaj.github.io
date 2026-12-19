function mountPortfolio(paper,design,notify,home=false){
 const {cashier,apps,experience,sections,social}=catalog;
 const substack='https://substack.com/@'+social.substack;
 const networks=[
  ['GitHub',social.github,'https://github.com/'+social.github],
  ['X',social.x,'https://x.com/'+social.x],
  ['Substack',social.substack,substack]
 ];
 const websites=sections.web.items.filter(s=>!s.demo);
 const repos=sections.source.items.filter(item=>!item.demo);
 const writings=sections.mag.items.filter(item=>!item.demo);
 const entries={Apps:apps,Websites:websites,'Open source':repos,Experience:experience,Writings:writings,About:sections.about.items};
 const tabs=Object.keys(entries);
 const start=design==='Letter'?'Letter':'Apps';
 let state={page:start,project:-1,feature:0};
 paper.dataset.layout=design;
 const node=(parent,tag,cls='',txt='')=>{
  const n=document.createElement(tag);
  if(cls)n.className=cls;
  if(txt)n.textContent=txt;
  parent.append(n);return n
 };
 function button(parent,caption,handler,cls=''){
  const b=node(parent,'button',cls,caption);b.type='button';
  b.addEventListener('click',handler);return b
 }
 function link(parent,caption,url){
  const a=node(parent,'a','',caption?caption+(url.startsWith('#')?' →':' ↗'):'');a.href=url;
  if(url.startsWith('https:')){a.target='_blank';a.rel='noopener noreferrer'}
  return a
 }
 function go(page,project=-1,feature=state.feature){
  const previous=state.project;
  state={page,project,feature};render();notify(state);
  if(home)window.scrollTo({top:0,behavior:'instant'});
  const returned=previous>=0&&page==='Apps'&&project===-1;
  const origin=returned&&(body.querySelectorAll('.project')[previous]||body.querySelector('.read'));
  const next=origin||body.querySelector('.back,nav [aria-pressed=true]');
  next?.focus({preventScroll:!origin})
 }
 const inside=node(paper,'div','sheet');
 const mast=node(inside,'header','mast');
 if(home){
  const back=node(mast,'button','p-home','‹  Home');back.type='button';back.dataset.route='home'
 }else{
  const brand=node(mast,'span','monogram','RT');
  brand.setAttribute('aria-label',cashier.title)
 }
 const contact=node(mast,'div','p-contact');
 contact.setAttribute('role','group');contact.setAttribute('aria-label','Contact links');
 for(const [label,handle,url] of networks){
  const a=link(contact,'',url);
  a.className='p-social';a.setAttribute('aria-label',label);a.title=label+' · @'+handle;
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
  const path=document.createElementNS(svg.namespaceURI,'path');
  path.setAttribute('d',catalog.socialMarks[label]);path.setAttribute('fill-rule','evenodd');
  svg.append(path);a.append(svg)
 }
 link(contact,'Email me','mailto:'+cashier.info).className='p-email';
 const body=node(inside,'div','p-body');
 function nav(parent){
  const n=node(parent,'nav');n.setAttribute('aria-label','Portfolio sections');
  const parts=design==='Letter'?['Letter',...tabs]:tabs;
  for(const name of parts){
   const b=button(n,name,()=>go(name));
   b.setAttribute('aria-pressed',String(state.page===name));
  }
 }
 function heading(){
  const h=node(body,'div','p-heading');
  node(h,'h2','',cashier.title);
  const job=node(h,'div','job');
  node(job,'span','',cashier.role);
  node(job,'span','',cashier.location);
  if(design==='Index'&&cashier.intro)intro()
 }
 function intro(parent=body){
  const p=node(parent,'p','intro');
  for(const part of cashier.intro.split(/(\[[^\]]+\])/)){
   if(!part.startsWith('[')||!part.endsWith(']')){p.append(part);continue}
   const title=part.slice(1,-1),i=apps.findIndex(app=>app.title===title);
   if(i>=0)button(p,title,()=>go('Apps',i));
   else if(tabs.includes(title))button(p,title,()=>go(title)).setAttribute('aria-label','Explore '+title);
   else if(experience.some(job=>job.title===title))button(p,title,()=>go('Experience'));
   else p.append(title)
  }
 }
 function appIcon(parent,i){
  const img=node(parent,'img','p-app-icon');
  img.alt='';
  img.draggable=false;
  img.classList.toggle('mark',!apps[i].store);
  img.src=icons[i]
 }
 function appRows(){
  const rows=node(body,'div','rows');
  apps.forEach((app,i)=>{
   const row=button(rows,'',()=>go('Apps',i),'project');
   node(row,'span','row-num',String(i+1).padStart(2,'0'));
   appIcon(row,i);
   node(row,'strong','',app.title);
   node(row,'span','tagline',app.tag);
   node(row,'span','arrow','→').setAttribute('aria-hidden','true')
  })
 }
 function detail(){
  const i=state.project,a=apps[i];
  button(body,design==='Showcase'?'← Projects':'← All apps',()=>go('Apps'),'back');
  if(design==='Letter')button(body,'Back to letter',()=>go('Letter'),'to-letter');
  const grid=node(body,'article','case-study');
  const copy=node(grid,'div','copy'),title=node(copy,'div','case-title');
  appIcon(title,i);
  node(title,'h2','',a.title);
  node(copy,'p','',a.summary);
  node(copy,'h3','','The story');node(copy,'p','',a.story);
  node(copy,'h3','','The vision');node(copy,'p','',a.vision);
  node(copy,'small','',a.info);
  if(a.store)link(copy,'Download on the App Store',a.store);
  else node(copy,'small','','Private project');
 }
 function sourceEntry(repo){
  const piece=node(body,'article','text-entry source-entry');
  const name=node(piece,'div','source-name');
  node(name,'h3','',repo.title);
  const subtitle=repo.subtitle||websites.find(item=>item.title===repo.title)?.tag;
  if(subtitle)node(name,'small','',subtitle);
  const github=link(name,'View on GitHub',repo.url);
  github.setAttribute('aria-label','View on GitHub — '+repo.title);
  const words=node(piece,'div');
  node(words,'h4','',repo.tag);
  node(words,'p','',repo.summary);
  if(repo.code){
   const example=node(words,'div','source-example');
   if(repo.info)node(example,'small','',repo.info);
   node(node(example,'pre'),'code','',repo.code)
  }else if(repo.info)node(words,'small','',repo.info)
 }
 function list(){
  const page=state.page;
  for(const item of entries[page]){
   if(page==='Open source'){sourceEntry(item);continue}
   const piece=node(body,'article','text-entry');
   let name=node(piece,'div');
   if(page==='Experience'&&item.logo){
    name.className='employer';
    const logo=node(name,'img','company-logo');
    if(item.wordmark)logo.classList.add('wordmark');
    logo.alt='';logo.src=companyLogos[item.logo];
    name=node(name,'div')
   }
   node(name,'h3','',page==='About'?'About me':item.title);
   if(page!=='About')node(name,'small','',item.tag);
   const words=node(piece,'div');
   node(words,'p','',item.summary);
   if(page==='Websites'){
    if(item.isPortfolio)link(words,'Explore the Baqala',home?'#baqala':new URL('#baqala',item.url).href);
    else link(words,'Visit site',item.url);
    const repo=item.repository||repos.find(s=>s.title===item.title)?.url;
    if(repo)link(words,'GitHub',repo)
   }else if(page==='Writings'){
    const read=link(words,item.url?'Read on Substack':'Visit Substack',item.url||substack);
    if(item.url)read.setAttribute('aria-label','Read on Substack — '+item.title)
   }else if(page==='About'){
    for(const [label,,url] of networks)link(words,label,url)
   }
  }
 }
 function letter(){
  const note=node(body,'article','letter');
  node(note,'h2','','Hi, I’m '+cashier.title+'.');
  if(cashier.intro)intro(note);
  node(note,'div','sign-off',cashier.title.split(' ')[0]);
  nav(body)
 }
 function showcase(){
  const stage=node(body,'div','stage');
  stage.setAttribute('aria-live','polite');
  const control=node(body,'div','stepper');
  const count=node(control,'span','count');
  const paint=()=>{
   stage.replaceChildren();
   const i=state.feature,a=apps[i];
   const copy=node(stage,'div','excerpt');
   node(copy,'small','',a.tag);node(copy,'h3','',a.title);
   node(copy,'p','',a.vision);
   button(copy,'Read the story  →',()=>go('Apps',i),'read');
   // An abstract line study for each project, drawn independently of the app artwork.
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
   svg.setAttribute('viewBox','-160 -160 320 320');svg.setAttribute('aria-hidden','true');
   const turns=[2,3,5,4,7,6][i]||2;
   for(let k=0;k<58;k++){
    const line=document.createElementNS(svg.namespaceURI,'ellipse');
    const t=k/58*Math.PI*2;
    line.setAttribute('rx',53+11*Math.cos(t*turns));
    line.setAttribute('ry',94+17*Math.sin(t*turns));
    line.setAttribute('cx',65+8*Math.cos(t*turns));
    line.setAttribute('transform','rotate('+(360*k/58-26)+') rotate('+(23*Math.sin(t*turns))+' 65 0)');
    svg.append(line)
   }
   stage.append(svg);
   count.textContent=String(i+1).padStart(2,'0')+'  /  '+String(apps.length).padStart(2,'0')
  };
  if(apps.length>1)for(const [label,dir] of [['Previous app',-1],['Next app',1]]){
   const b=button(control,dir===1?'→':'←',()=>{
    state.feature=(state.feature+dir+apps.length)%apps.length;
    paint();notify(state)
   });b.setAttribute('aria-label',label)
  }
  paint()
 }
 function render(){
  body.replaceChildren();
  if(state.project>=0)return detail();
  if(state.page==='Letter')return letter();
  heading();nav(body);
  if(!entries[state.page].length){
   const empty=node(body,'p','maintenance','Under maintenance');
   if(state.page==='Writings')link(empty,'@'+social.substack+' on Substack',substack)
  }else if(state.page!=='Apps')list();
  else if(design==='Showcase')showcase();
  else appRows()
 }
 paper.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&state.project>=0){e.stopPropagation();go('Apps')}
 });
 render();
 return {
  tabs,
  restore(s){
   if(!s||!(s.page===start||tabs.includes(s.page)))return;
   const valid=i=>Number.isInteger(i)&&!!apps[i];
   const next={page:s.page,project:valid(s.project)?s.project:-1,feature:valid(s.feature)?s.feature:0};
   if(JSON.stringify(next)!==JSON.stringify(state)){state=next;render()}
  },
  current:()=>({...state})
 }
}
