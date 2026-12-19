(()=>{
/* DATA */
/* FORMAL */
const root=document.getElementById('rayan-home'),q=s=>root.querySelector(s);
const home=q('.rt-scene'),portfolio=q('.rt-paper'),shop=q('.shop-screen');
q('.rt-title h2').textContent=catalog.cashier.title;
q('.rt-title p').textContent=catalog.cashier.role;
q('.rt-mini b').textContent=catalog.cats.length;
const bridge={active:()=>route==='baqala'};
let route=null,started=false,design='',folio;
function sectionHash(page){
 return page==='Apps'?'#portfolio':'#portfolio/'+page.toLowerCase().replaceAll(' ','-')
}
function syncSection({page}){
 if(design==='Index'&&location.hash!==sectionHash(page))history.replaceState(history.state,'',sectionHash(page))
}
function startShop(){
 /* THREE_BUNDLE */
 /* PLAY_SCRIPT */
}
const stage=q('.rt-window'),splash=q('.rt-splash');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let motion=null;
function mountShop(){
 if(!started&&bridge.active()){started=true;startShop()}
}
function showOnly(name){
 home.hidden=name!=='home';
 stage.hidden=name==='home';
 portfolio.hidden=name!=='portfolio';
 shop.hidden=name!=='baqala'
}
// Keep the page at its native aspect ratio. Crop the long edge to a square
// at the icon, then release the crop as the window fills the viewport.
function launchFrames(rect,width,height,opening,cold){
 const windowFrames=[],logoFrames=[],coverFrames=[];
 const size=rect.width,short=Math.min(width,height);
 const dx=rect.left+size/2-width/2,dy=rect.top+rect.height/2-height/2;
 for(let i=0;i<=24;i++){
  const p=opening?i/24:1-i/24,remaining=1-p;
  const scale=remaining*size/short+p;
  // Release the crop before the artwork fades so the page header stays intact.
  const crop=Math.max(0,1-p/.55)**2;
  const top=(height-short)*crop/2,side=(width-short)*crop/2;
  const radius=Math.min(size*.24+30*p,44,remaining*Math.min(108,short*.17))/scale;
  windowFrames.push({
   transform:'translate3d('+dx*remaining+'px,'+dy*remaining+'px,0) scale('+scale+')',
   clipPath:'inset('+top+'px '+side+'px round '+radius+'px)'
  });
  logoFrames.push({transform:'scale('+(size/(short*scale))*(1+p*.28)+')'});
  coverFrames.push({opacity:cold?1:Math.min(1,Math.max(0,(.55-p)/.42))})
 }
 return {windowFrames,logoFrames,coverFrames}
}
function animateLaunch(name,opening,anchor,scroll){
 const tile=q('[data-route="'+name+'"] .rt-icon'),logo=tile.querySelector('svg');
 const cold=name==='baqala'&&!started;
 root.classList.add('rt-moving');
 home.hidden=stage.hidden=false;
 const rect=anchor||tile.getBoundingClientRect();
 const width=stage.clientWidth,height=stage.clientHeight;
 const app=name==='portfolio'?portfolio:shop;
 const jobs=[];
 const active=motion={name,jobs,finish};
 function finish(){
  if(motion!==active)return;
  motion=null;
  for(const job of jobs)job.cancel();
  tile.prepend(logo);
  tile.classList.remove('rt-origin');
  app.style.removeProperty('transform');
  splash.hidden=true;
  root.classList.remove('rt-moving');
  showOnly(route);
  if(route==='baqala'&&!started)requestAnimationFrame(mountShop)
 }
 if(!width||!height||!rect.width)return finish();
 const {windowFrames,logoFrames,coverFrames}=launchFrames(rect,width,height,opening,cold);
 if(scroll)app.style.transform='translateY('+(-scroll)+'px)';
 splash.className='rt-splash '+(name==='portfolio'?'rt-case':'rt-mini');
 splash.hidden=false;
 splash.append(logo);
 tile.classList.add('rt-origin');
 const timing={
  duration:opening?(cold?410:510):430,fill:'both',
  easing:opening?'cubic-bezier(.19,.86,.25,1)':'cubic-bezier(.32,.07,.2,1)'
 };
 function play(target,frames,options=timing){
  const job=target.animate(frames,options);
  jobs.push(job);return job
 }
 const resting={transform:'scale(1)',filter:'blur(0px) brightness(1)'};
 const behind={transform:'scale(1.105)',filter:'blur(5px) brightness(.78)'};
 play(home,opening?[resting,behind]:[behind,resting]);
 play(logo,logoFrames);
 play(splash,coverFrames);
 const zoom=play(stage,windowFrames);
 zoom.onfinish=()=>{
  if(motion!==active)return;
  if(route==='home'){
   finish();
   tile.animate([{scale:1},{scale:1.045,offset:.36},{scale:1}],{duration:200,easing:'ease-out'});
   return
  }
  if(!cold){finish();return}
  // Keep the launch artwork over the scene until the first WebGL frame.
  active.revealing=true;
  mountShop();
  requestAnimationFrame(()=>{
   if(motion!==active)return;
   play(splash,[{opacity:1},{opacity:0}],{duration:175,easing:'ease-out',fill:'forwards'}).onfinish=finish
  })
 };
 zoom.oncancel=finish
}
function change(){
 const [,page,option]=location.hash.toLowerCase().match(/^#(portfolio|baqala)(?:\/([a-z-]+))?$/)||[];
 const next=page||'home',previous=route,opening=previous==='home';
 const name=opening?next:previous;
 const animate=previous&&next!==previous&&(opening||next==='home')&&!reduced.matches&&
  !document.hidden&&typeof stage.animate==='function'&&CSS.supports('clip-path','inset(0 round 1px)');
 const reversing=animate&&motion?.name===name&&!motion.revealing;
 if(!reversing)motion?.finish();
 const scroll=opening?0:window.scrollY;
 const anchor=animate&&opening&&!reversing?q('[data-route="'+next+'"] .rt-icon').getBoundingClientRect():null;
 if(previous==='baqala'&&next!==previous)bridge.pause?.();
 route=next;
 if(!reversing)showOnly(animate?name:route);
 home.inert=route!=='home';
 stage.inert=route==='home';
 window.scrollTo(0,0);
 if(route==='portfolio'){
  const layout={letter:'Letter',showcase:'Showcase'}[option]||'Index';
  if(design!==layout){
   design=layout;
   portfolio.replaceChildren();
   folio=mountPortfolio(portfolio,design,syncSection,true)
  }
  if(layout==='Index'){
   const tab=folio.tabs.find(name=>sectionHash(name)===location.hash.toLowerCase());
   folio.restore({page:tab||'Apps'})
  }
 }else if(route==='baqala'){
  if(started)bridge.resume?.();
  else if(!animate)requestAnimationFrame(mountShop)
 }
 if(reversing){
  for(const job of motion.jobs)job.reverse()
 }else if(animate){
  animateLaunch(name,opening,anchor,scroll)
 }
 const target=route==='portfolio'?q('.p-home'):route==='baqala'?q('.launch-home'):
  previous&&previous!=='home'?q('[data-route="'+previous+'"]'):null;
 target?.focus({preventScroll:true})
}
window.addEventListener('resize',()=>motion?.finish());
document.addEventListener('visibilitychange',()=>{if(document.hidden)motion?.finish()});
reduced.addEventListener('change',()=>motion?.finish());
root.addEventListener('click',e=>{
 const b=e.target.closest('[data-route]');
 if(b)location.hash=b.dataset.route
});
root.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&route==='portfolio')location.hash='home'
});
window.addEventListener('hashchange',change);
change()
})();
