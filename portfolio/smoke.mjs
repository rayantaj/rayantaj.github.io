// Exercise the actual packaged scene with Three.js geometry and a stub renderer.
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { buildPortfolio } from './build.mjs';
const {html, catalog:config, lib:library, common, formal, source} = buildPortfolio();
const app = '(()=>{'+common+'const bridge=null;'+source+'})();';
assert.ok(html.includes('id="rayan-home"') && html.includes('data-route="baqala"') && html.includes('data-route="portfolio"'));
assert.ok(html.includes('id="rayan-market"') && html.includes('class="round launch-home"'));
const ignore=()=>{}, rect=()=>({width:1024,height:625,left:0,top:0});
const fallback=(obj)=>new Proxy(obj,{get:(o,k)=>k in o?o[k]:ignore});
const context=fallback({createRadialGradient:()=>fallback({}),createLinearGradient:()=>fallback({}),measureText:t=>({width:t.length*8})});
const elements=new Map();
function element(k){
 if(elements.has(k))return elements.get(k);
 const e=fallback({clientWidth:1024,clientHeight:625,style:fallback({}),classList:fallback({}),dataset:{},children:[],hidden:true,replaceChildren(...nodes){this.children=nodes},querySelector:element,querySelectorAll:()=>[],getBoundingClientRect:rect,getContext:()=>context,append(...items){this.children.push(...items)}});
 elements.set(k,e);return e
}
const document=fallback({hidden:false,getElementById:element,querySelector:element,createElement:()=>element(Symbol()),createTextNode:t=>t,createElementNS:()=>element(Symbol())});
const env={document,window:fallback({__THREE__:undefined}),devicePixelRatio:1,performance,console,setTimeout:ignore,clearTimeout:ignore,Image:class {},Path2D:class {},URL,ResizeObserver:class {observe(){}},matchMedia:()=>({matches:false,addEventListener:ignore}),requestAnimationFrame:()=>1};
vm.createContext(env);
// Exercise the formal portfolio with the same catalog and embedded assets as the site.
function renderIndex(page,posts){
 const paper=element(Symbol());
 const mount=vm.runInNewContext('(()=>{'+common+formal+';catalog.sections.mag.items=posts;return mountPortfolio})()', {document,posts});
 const index=mount(paper,'Index',ignore);
 index.restore({page});
 assert.equal(index.current().page,page);
 const descendants=n=>[n,...(n.children||[]).flatMap(descendants)];
 return descendants(paper)
}
const profile='https://substack.com/@'+config.social.substack;
const emptyWriting=renderIndex('Writings',[]);
assert.ok(emptyWriting.some(n=>n.className==='maintenance'&&n.textContent==='Under maintenance'&&n.children.some(a=>a.href===profile)));
const post={title:'Test article',tag:'Test issue',summary:'Test summary',url:'https://example.org/article'};
const writings=renderIndex('Writings',[post,{...post,title:'Unpublished',demo:true}]);
assert.ok(writings.some(n=>n.textContent===post.title)&&writings.some(n=>n.href===post.url));
assert.ok(!writings.some(n=>n.textContent==='Unpublished'));
const logos=renderIndex('Experience',[]).filter(n=>n.className==='company-logo');
assert.equal(logos.length,config.experience.filter(job=>job.logo).length);
for(const logo of logos)assert.match(logo.src,/^data:image\//);
elements.clear();
vm.runInContext(library,env);
env.engine={...env.BQ3,WebGLRenderer:class{shadowMap={};setSize(){}setPixelRatio(){}clear(){}clearDepth(){}render(scene,camera){scene.updateMatrixWorld();camera.updateMatrixWorld()}}};
function loadShop(script){
 vm.runInContext(script.replace("const T=BQ3","const T=engine").replaceAll('catch(error){directoryView(error)}','catch(error){throw error}').replace("loading.hidden=true;refresh();","loading.hidden=true;refresh();globalThis.test={tick,cats,go,action,serve,collections,play,station:()=>station,selected:()=>selected,root,scene,clickable,element:q,menu,targets,opened:()=>opened||webOpen,key,interact,catalog};"),env,{timeout:8000,filename:'walk-source'});
 return env.test
}
let test=loadShop(app);
assert.ok(test,'The walkthrough did not initialize');
let time=20;
function frames(count=1){for(let n=0;n<count;n++)test.tick(time+=50)}
frames();
assert.deepEqual(Array.from(test.cats,c=>c.name),config.cats.map(c=>c.name));
const stop=name=>{
 test.menu(true);test.action(name);frames(30);
 assert.equal(test.station(),name)
};
for(const cat of test.cats){
 stop(cat.id);test.action('use');frames(3);
 assert.ok(cat.playing());
 frames(70);assert.ok(!cat.playing())
}
for(const [name,ids] of Object.entries(test.collections)){
 stop(name);
 if(name==='fridge'||name==='web'){test.action('use');frames(15)}
 for(const id of ids){
  test.serve(id);frames(13);
  assert.equal(test.selected(),id);
  const items=name==='fridge'?config.apps:name==='cans'?config.experience:config.sections[name].items;
  const item=items[ids.indexOf(id)];
  assert.equal(test.element('.note h2').textContent,item.title);
  assert.equal(test.element('[data-action=next]').hidden,ids.length===1);
  if(name==='fridge'){
   assert.ok(test.element('.item-no').textContent.endsWith(' OF '+String(ids.length).padStart(2,'0')));
   assert.equal(test.element('.store-link').hidden,!item.store);
   assert.equal(test.element('.private-label').hidden,!!item.store);
   assert.equal(test.element('.peek span').textContent,item.desktop?'View board':'View app');
   test.action('peek');
   if(item.previewNote)assert.ok(test.element('.private-label').textContent.includes(item.previewNote));
   test.action('peek');
   assert.equal(test.element('.private-label').textContent,'Private project')
  }
  if(item.demo)assert.match(test.element('.note small').textContent,/DEMO/);
  if(item.url)assert.equal(test.element('.item-link').href,item.url);
  if(item.store)assert.equal(test.element('.store-link').href,item.store);
  if(ids.length>1){
   test.action('next');frames();assert.equal(test.selected(),ids[(ids.indexOf(id)+1)%ids.length])
  }
  test.action('close');frames();
  assert.equal(test.selected(),-1)
 }
}
for(const name of ['snacks','drinks','pantry','street','checkout'])stop(name);
test.action('use');frames();
assert.equal(test.selected(),config.apps.length+config.experience.length);
test.action('close');frames();
function checkDisplays(){
 const {apps,experience,sections}=test.catalog;
 const entries={fridge:apps,cans:experience,...Object.fromEntries(Object.entries(sections).map(([key,s])=>[key,s.items]))};
 for(const [name,items] of Object.entries(entries)){
  const ids=Array.from(test.collections[name]),target=test.targets[name];
  const models=Array.from(target.children,o=>o.userData.stockId).filter(Number.isInteger);
  const hits=test.clickable.filter(o=>o.parent===target&&Number.isInteger(o.userData.id));
  assert.equal(ids.length,items.length,name);
  assert.deepEqual(models,ids,name+' models');
  assert.deepEqual(Array.from(hits,o=>o.userData.id),ids,name+' pickups');
  assert.equal(!!target.getObjectByName('maintenance-sign'),items.length===0,name);
  stop(name);
  assert.equal(test.element('.use').disabled,!items.length,name);
  assert.equal(test.element('[data-action=browse]').hidden,ids.length<2,name);
  if(!items.length){
   assert.equal(test.element('.use').textContent,'Under maintenance');
   test.action('use');test.action('browse');test.interact({id:name});test.key({key:'e'});frames(15);
   assert.equal(test.opened(),false);
   assert.equal(test.selected(),-1);
   assert.equal(test.station(),name)
  }else if(items.length===1){
   if(name==='web'||name==='fridge'){test.action('use');frames(16);assert.ok(test.opened())}
   test.key({key:'e'});frames(15);
   assert.equal(test.selected(),ids[0],name);
   assert.equal(test.element('.note h2').textContent,items[0].title);
   assert.equal(test.element('[data-action=next]').hidden,true);
   test.action('close');frames()
  }
 }
 for(const name of ['snacks','drinks','pantry','checkout']){
  stop(name);
  assert.equal(test.element('.use').disabled,false);
  assert.equal(test.targets[name].getObjectByName('maintenance-sign'),undefined)
 }
 test.action('use');frames();
 assert.equal(test.element('.note h2').textContent,test.catalog.cashier.title);
 test.action('close')
}
checkDisplays();
for(const limit of [1,0]){
 elements.clear();
 const truncate='for(const items of [catalog.apps,catalog.experience,...Object.values(catalog.sections).map(s=>s.items)])items.splice('+limit+');';
 test=loadShop(app.replace('const bridge=null;',truncate+'const bridge=null;'));
 time=20;frames();
 checkDisplays()
}
elements.clear();
const canvas=element('canvas');
canvas.getContext=()=>null;
vm.runInContext(app,env,{timeout:3000});
assert.equal(element('rayan-market').children[0].className,'paper-list');
assert.equal(element('rayan-market').children[0].children.length,11);
console.log('OK • 12 aisles, all receipts, single and empty displays, 3 cats, street, cashier and WebGL fallback');
