// Exercise the actual packaged scene with Three.js geometry and a stub renderer.
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { buildPortfolio } from './build.mjs';
const {html, catalog:config, lib:library, common, source} = buildPortfolio();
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
vm.runInContext(library,env);
env.engine={...env.BQ3,WebGLRenderer:class{shadowMap={};setSize(){}setPixelRatio(){}clear(){}clearDepth(){}render(scene,camera){scene.updateMatrixWorld();camera.updateMatrixWorld()}}};
vm.runInContext(app.replace("const T=BQ3","const T=engine").replaceAll('catch(error){directoryView(error)}','catch(error){throw error}').replace("loading.hidden=true;refresh();","loading.hidden=true;refresh();globalThis.test={tick,cats,go,action,serve,collections,play,station:()=>station,selected:()=>selected,root,scene,clickable,element:q,menu};"),env,{timeout:8000,filename:'walk-source'});
const test=env.test;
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
  const item=id<6?config.apps[id]:id<9?config.experience[id-6]:config.sections[name].items[ids.indexOf(id)];
  assert.equal(test.element('.note h2').textContent,item.title);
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
assert.equal(test.selected(),9);
test.action('close');frames();
const canvas=element('canvas');
canvas.getContext=()=>null;
vm.runInContext(app,env,{timeout:3000});
assert.equal(test.root.children[0].className,'paper-list');
assert.equal(test.root.children[0].children.length,11);
console.log('OK • 12 aisles, all receipts, 3 cats, street, cashier and WebGL fallback');
