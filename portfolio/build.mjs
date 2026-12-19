import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Script } from 'node:vm';

const root = resolve(process.cwd(), 'portfolio');
const read = file => readFileSync(resolve(root, file), 'utf8');
const json = value => JSON.stringify(value).replaceAll('<', '\\u003c');
const assert = (valid, message) => { if (!valid) throw Error(message); };

function image(file){
 assert(/^[\w-]+\.(webp|svg|png|jpg)$/.test(file),'Invalid media name '+file);
 const mime={svg:'svg+xml',webp:'webp',png:'png',jpg:'jpeg'}[file.split('.')[1]];
 return 'data:image/'+mime+';base64,'+readFileSync(resolve(root,'media',file)).toString('base64')
}
export function buildPortfolio(){
 const catalog=JSON.parse(read('shop-config.json'));
 catalog.socialMarks=JSON.parse(read('social-marks.json'));
 const photos={};
 for(const id of Object.keys(JSON.parse(read('packaging/sources.json'))))photos[id]=image(id+'.webp');
 for(const [key,rows] of Object.entries(catalog.groceries)){
  assert(rows.length===5,key+' needs five rows');
  rows.forEach(row=>assert(Array.isArray(row)&&row.length&&row.every(id=>id!=='tea7'&&Object.hasOwn(photos,id)),'Check products for '+key))
 }
 const {apps,experience,cashier,sections,social,cats}=catalog;
 assert(cats?.length===3&&new Set(cats.map(c=>c.name)).size===3,'Give the three cats distinct names');
 for(const cat of cats){
  assert(cat.name?.trim()&&['coat','patch','bib','eyes','collar'].every(k=>/^#[0-9a-f]{6}$/i.test(cat[k])),'Check cat name and colors on '+cat.name)
 }
 assert(['snacks','pantry','drinks'].every(k=>Array.isArray(catalog.groceries[k])),'Include snacks, pantry and drinks');
 assert(apps.every(a=>/^[\w-]+$/.test(a.id)&&a.icon&&a.image&&a.story&&a.vision),'Check app IDs, icons, images, stories and visions');
 assert(apps.length<=6&&Array.isArray(experience)&&experience.length<=3,'Use up to 6 apps and 3 experiences');
 assert(new Set(apps.map(a=>a.id)).size===apps.length,'App IDs must be unique');
 for(const key of ['web','source','mag','lab','about','deals']){
  const s=sections[key],max=key==='about'?1:3;
  assert(s.name&&s.sign&&Array.isArray(s.items)&&s.items.length<=max,key+' expects 0 to '+max+' items')
 }
 for(const row of [...apps,...experience,cashier,...Object.values(sections).flatMap(x=>x.items)]){
  assert(row.title&&row.summary&&row.tag&&/^#[0-9a-f]{6}$/i.test(row.color),'Check title, summary, tag or color on '+row.title);
  if(row.url)assert(new URL(row.url).protocol==='https:','Use HTTPS for '+row.title);
  if(row.store)assert(new URL(row.store).origin==='https://apps.apple.com','Unexpected store domain');
 }
 assert(['github','x','substack'].every(k=>social[k]&&/^[\w.-]+$/.test(social[k]))&&/^[^\s@]+@[^\s@]+$/.test(cashier.info),'Check social handles or cashier email');
 for(const key of ['web','source','mag','lab','about','deals']){
  for(const item of sections[key].items){
   assert(item.mark&&typeof item.mark==='string','Add a short package mark to '+item.title);
   if(key==='source'||key==='web')assert(item.url,'Add a destination URL to '+item.title);
   if(item.repository)assert(new URL(item.repository).origin==='https://github.com','Check GitHub URL for '+item.title);
  }
 }
 const shots=apps.map(a=>image(a.image));
 const logos=Object.fromEntries(experience.filter(job=>job.logo).map(({logo})=>[logo,image(logo)]));
 const logoData='const companyLogos='+json(logos)+';\n';
 const common=logoData+'const catalog='+json(catalog)+',shots='+json(shots)+',icons='+json(apps.map(a=>image(a.icon)))+';\n'+
  'const profiles=Object.fromEntries(catalog.apps.map((a,i)=>[a.id,{...a,icon:icons[i]}]));\n';
 const source=['world.js','goods.js','street.js','departments.js','cats.js','play.js'].map(read).join('\n')
  .replace('/* AISLES */',()=>read('stock.js'))
  .replace('/* PACKS */',()=>json(photos));
 const lib='/*'+read('THREE-LICENSE.txt')+'*/\n'+read('lib.min.js');

 // The browser only initializes Three.js when the Baqala opens.
 const template=read('walk-template.in');
 const homeButton='<button type="button" class="round launch-home" data-route="home" aria-label="Home screen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z"/></svg><span>Home</span></button>';
 const shop=template.slice(0,template.indexOf('<script>')).replace('<div class="topline">',m=>m+homeButton);
 assert(shop.includes(homeButton),'Missing home button');
 assert(cashier.role&&cashier.location,'Add a job title and location');
 const style=read('formal.css');
 const formal=read('formal.js');
 const launch=read('home.js').replace('/* DATA */',()=>common).replace('/* FORMAL */',()=>formal)
  .replace('/* THREE_BUNDLE */',()=>lib).replace('/* PLAY_SCRIPT */',()=>source);
 new Script(launch, {filename:'portfolio.js'});
 const home=read('home-template.in').replace('/* FORMAL_STYLE */',()=>style).replace('<!-- STORE -->',()=>shop).replace('/* LAUNCH */',()=>launch);

 assert(!/<\/script/i.test(launch), 'Unexpected script closing tag in the bundle');
 return {html:home, catalog, lib, common, formal, source};
}
