const items = [
 {id:1,name:"Veg Meals",description:"Rice, sambar, poriyal",price:60,icon:"🍛"},
 {id:2,name:"Masala Dosa",description:"With chutney and sambar",price:40,icon:"🥞"},
 {id:3,name:"Idli (3 pcs)",description:"Soft steamed rice cakes",price:30,icon:"🍚"},
 {id:4,name:"Veg Sandwich",description:"Toasted vegetable filling",price:35,icon:"🥪"},
 {id:5,name:"Samosa",description:"Crispy potato snack",price:15,icon:"🥟"},
 {id:6,name:"Lemon Juice",description:"Fresh and chilled",price:20,icon:"🍋"}
];
const $ = id => document.getElementById(id);
function read(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; } }
let cart = read("campusbite-cart", {}), orders = read("campusbite-orders", []);
const money = value => "₹" + value;
function save(){localStorage.setItem("campusbite-cart",JSON.stringify(cart));localStorage.setItem("campusbite-orders",JSON.stringify(orders));}
function showTab(tab){document.querySelectorAll(".view").forEach(v=>v.hidden=v.id!==tab);document.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));render();}
function change(id,delta){cart[id]=(cart[id]||0)+delta;if(cart[id]<=0)delete cart[id];save();render();}
function render(){
 $("count").textContent=Object.values(cart).reduce((a,b)=>a+b,0);
 $("menu-list").innerHTML=items.map(i=>'<article class="item"><div class="foodicon">'+i.icon+'</div><div class="iteminfo"><h3>'+i.name+'</h3><span class="desc">'+i.description+'</span><span class="price">'+money(i.price)+'</span></div><button class="add" data-add="'+i.id+'" aria-label="Add '+i.name+'">+ Add</button></article>').join("");
 const selected=items.filter(i=>cart[i.id]); 
 $("cart-list").innerHTML=selected.length?selected.map(i=>'<article class="cartrow"><div><strong>'+i.name+'</strong><span class="price">'+money(i.price*cart[i.id])+'</span></div><div class="qty"><button data-minus="'+i.id+'" aria-label="Remove one '+i.name+'">−</button><strong>'+cart[i.id]+'</strong><button data-add="'+i.id+'" aria-label="Add one '+i.name+'">+</button></div></article>').join(""):'<div class="empty">Your cart is empty. Add an item from the menu.</div>';
 $("checkout").hidden=!selected.length;
 $("total").textContent=money(selected.reduce((sum,i)=>sum+i.price*cart[i.id],0));
 $("order-list").innerHTML=orders.length?orders.map(o=>'<article class="order"><div class="orderhead"><div><h3>Order #'+o.id+'</h3><span class="muted">'+new Date(o.time).toLocaleString("en-IN")+'</span></div><span class="tag">Saved locally</span></div>'+o.lines.map(i=>'<div class="orderline"><span>'+i.name+' × '+i.quantity+'</span><span>'+money(i.price*i.quantity)+'</span></div>').join("")+'<div class="total"><span>Total</span><strong>'+money(o.total)+'</strong></div></article>').join(""):'<div class="empty">No orders saved yet.</div>';
}
document.addEventListener("click", e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.tab)showTab(b.dataset.tab);if(b.dataset.add)change(Number(b.dataset.add),1);if(b.dataset.minus)change(Number(b.dataset.minus),-1);});
$("place").addEventListener("click",()=>{
 const lines=items.filter(i=>cart[i.id]).map(i=>({name:i.name,price:i.price,quantity:cart[i.id]}));if(!lines.length)return;
 const total=lines.reduce((sum,i)=>sum+i.price*i.quantity,0);
 orders.unshift({id:1042+orders.length,time:Date.now(),lines,total});cart={};save();showTab("orders");
});
function updateNetwork(){$("network").textContent=navigator.onLine?"Online":"Offline";$("network").classList.toggle("offline",!navigator.onLine);}
window.addEventListener("online",updateNetwork);window.addEventListener("offline",updateNetwork);updateNetwork();
let deferredInstall;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;$("install").hidden=false;});
$("install").addEventListener("click",async()=>{if(deferredInstall){await deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;$("install").hidden=true;}});
window.addEventListener("appinstalled",()=>{$("install").hidden=true;});
if("serviceWorker" in navigator)navigator.serviceWorker.register("./sw.js").catch(console.error);
render();
