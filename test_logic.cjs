const fs=require('fs'), vm=require('vm'), assert=require('assert');
const html=fs.readFileSync('./index.html','utf8'), src=fs.readFileSync('./app.js','utf8');
class Element{constructor(id){this.id=id;this.hidden=false;this.textContent='';this.innerHTML='';this.dataset={};this.events={};this.classList={toggle:()=>{}}}addEventListener(n,fn){this.events[n]=fn;}}
const els=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element(m[1])]));
const views=['menu','cart','orders'].map(x=>els[x]);const tabs=['menu','cart','orders'].map(x=>{const e=new Element(x);e.dataset.tab=x;return e;});
const mem={}, events={}, navigator={onLine:true,serviceWorker:{register:async()=>{}}};
const context=vm.createContext({document:{getElementById:id=>els[id],querySelectorAll:s=>s==='.view'?views:tabs,addEventListener:(n,f)=>events[n]=f},window:{addEventListener:(n,f)=>events[n]=f},navigator,localStorage:{getItem:k=>mem[k]??null,setItem:(k,v)=>mem[k]=v},console});
vm.runInContext(src,context);
const state=()=>vm.runInContext('({items,cart,orders,network:$("network").textContent,total:$("total").textContent,count:$("count").textContent})',context);
const out={menu:state()};
vm.runInContext('change(1,1);change(2,1);change(6,2);showTab("cart")',context);
assert.equal(els.total.textContent,'₹140');assert.equal(els.count.textContent,'4');
out.cart=JSON.parse(JSON.stringify(state()));
els.place.events.click();
assert.equal(els.count.textContent,'0');assert.equal(JSON.parse(mem['campusbite-orders'])[0].total,140);
out.orders=JSON.parse(JSON.stringify(state()));
navigator.onLine=false;events.offline();assert.equal(els.network.textContent,'Offline');assert.equal(JSON.parse(mem['campusbite-orders']).length,1);
out.offline=JSON.parse(JSON.stringify(state()));
// Reload the app code in a fresh JS context with the same persisted storage.
const ctx2=vm.createContext({...context});vm.runInContext(src,ctx2);
assert.equal(vm.runInContext('orders[0].total',ctx2),140);
assert.equal(vm.runInContext('Object.keys(cart).length',ctx2),0);
const manifest=JSON.parse(fs.readFileSync('./manifest.webmanifest','utf8'));assert.equal(manifest.display,'standalone');
for(const i of manifest.icons)assert(fs.existsSync('./'+i.src));
const sw=fs.readFileSync('./sw.js','utf8');const swEvents={};let cached=[];
const swCtx=vm.createContext({self:{addEventListener:(n,f)=>swEvents[n]=f,skipWaiting:async()=>{},clients:{claim:async()=>{}}},caches:{open:async()=>({addAll:async a=>{cached=[...a]}}),keys:async()=>['campusbite-v1'],delete:async()=>true,match:async r=>r==='cached'?'cached-response':undefined},fetch:async()=> 'network-response',console});
vm.runInContext(sw,swCtx);
(async()=>{let done;swEvents.install({waitUntil:p=>done=p});await done;for(const a of cached){if(a!=='./')assert(fs.existsSync('./'+a.slice(2)));}
let reply;swEvents.fetch({request:'cached',respondWith:p=>reply=p}); // test using real request shape below
swCtx.caches.match=async r=>r.url==='cached'?'cached-response':undefined;
swEvents.fetch({request:{method:'GET',url:'cached'},respondWith:p=>reply=p});assert.equal(await reply,'cached-response');
swEvents.fetch({request:{method:'GET',url:'uncached'},respondWith:p=>reply=p});assert.equal(await reply,'network-response');
console.log('PASS: menu, cart total/quantity, saved order, stored history after new context, simulated offline badge, manifest icons, service-worker cache paths and fetch logic. Browser installation/offline reload not verified.');})().catch(e=>{console.error(e);process.exit(1)})
