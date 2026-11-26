/* CRUNCH! demo storefront — GitHub Pages compatible */
const CONFIG = {
  // Добавьте ID своего счётчика Яндекс.Метрики (только цифры), чтобы включить аналитику.
  metrikaId: "YOUR_METRIKA_ID"
};

const products = [
  {id:"choco",name:"Choco Boom",desc:"Шоколадные хлопья с насыщенным вкусом какао.",price:299,weight:"300 г",tag:"ШОКОЛАДНЫЙ НАСТРОЙ",className:"pack-choco",bg:"#f2c6a7",tone:"ШОКОЛАД" },
  {id:"fruity",name:"Fruity Mix",desc:"Яркие фруктовые хлопья с разными вкусами.",price:299,weight:"300 г",tag:"ЯРКИЙ МИКС",className:"pack-fruity",bg:"#f8c7d4",tone:"ФРУКТОВЫЙ МИКС"},
  {id:"honey",name:"Honey Crunch",desc:"Хрустящие хлопья с натуральным медовым вкусом.",price:299,weight:"300 г",tag:"МЕДОВОЕ УТРО",className:"pack-honey",bg:"#f4d78c",tone:"МЕДОВЫЙ ВКУС"}
];
const $ = (s,root=document)=>root.querySelector(s);
const $$ = (s,root=document)=>[...root.querySelectorAll(s)];
let cart = JSON.parse(localStorage.getItem("crunch_cart") || "{}");
let toastTimer;

function track(name, params={}) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({event:name,...params});
  if (typeof window.ym === "function" && CONFIG.metrikaId !== "YOUR_METRIKA_ID") {
    // Для кастомных целей создайте соответствующие цели в интерфейсе Метрики.
    window.ym(Number(CONFIG.metrikaId), "reachGoal", name, params);
  }
  console.info("[CRUNCH analytics]", name, params);
}
function showToast(message) {
  const el=$("#toast"); el.textContent=message; el.classList.add("show");
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove("show"),2300);
}
function packMarkup(product) {
  const middle = product.id==="choco" ? '<div class="pack-bowl">● ● ●</div>' : product.id==="fruity" ? '<div class="fruit-dots">● ● ● ●</div>' : '<div class="honey-drip">〰</div>';
  const label = product.id==="choco" ? "CHOCO<br>BOOM" : product.id==="fruity" ? "FRUITY<br>MIX" : "HONEY<br>CRUNCH";
  const sub = product.id==="choco" ? "CHOCOLATE FLAKES" : product.id==="fruity" ? "FRUIT FLAKES" : "HONEY FLAKES";
  return `<div class="pack ${product.className}"><div class="pack-top">CRUNCH!</div><div class="pack-name">${label}</div>${middle}<small>${sub}</small><span class="pack-weight">300 г</span></div>`;
}
function renderProducts(){
  $("#productGrid").innerHTML=products.map(p=>`
    <article class="product-card">
      <div class="product-visual" style="background:${p.bg}">
        <span class="product-tag">${p.tag}</span>${packMarkup(p)}
      </div>
      <div class="product-info"><h3>${p.name}</h3><p>${p.desc}</p>
        <div class="product-meta"><b>${p.price} ₽</b><span>${p.weight}</span></div>
        <div class="product-actions"><button data-add="${p.id}">В корзину +</button><button data-details="${p.id}">О продукте</button></div>
      </div>
    </article>`).join("");
}
function saveCart(){localStorage.setItem("crunch_cart",JSON.stringify(cart));renderCart();}
function countCart(){return Object.values(cart).reduce((a,b)=>a+b,0);}
function renderCart(){
  $("#cartCount").textContent=countCart();
  const rows=Object.entries(cart).filter(([,q])=>q>0);
  if(!rows.length){$("#cartItems").innerHTML='<p class="cart-empty">Корзина пока пустая. Самое время выбрать любимый вкус!</p>';}
  else $("#cartItems").innerHTML=rows.map(([id,q])=>{
    const p=products.find(x=>x.id===id); if(!p)return "";
    return `<div class="cart-row"><div><b>${p.name}</b><small>${p.price} ₽ · ${p.weight}</small><button class="remove-item" data-remove="${id}">Удалить</button></div><div class="qty"><button data-qty="${id}" data-delta="-1" aria-label="Уменьшить">−</button><b>${q}</b><button data-qty="${id}" data-delta="1" aria-label="Увеличить">+</button></div></div>`;
  }).join("");
  const total=rows.reduce((sum,[id,q])=>sum+products.find(p=>p.id===id).price*q,0);
  $("#cartTotal").textContent=total.toLocaleString("ru-RU")+" ₽";
}
function openCart(){ $("#overlay").classList.add("active");$("#cartPanel").classList.add("active");$("#cartPanel").setAttribute("aria-hidden","false"); }
function closePanels(){ $("#overlay").classList.remove("active");$("#cartPanel").classList.remove("active");$("#cartPanel").setAttribute("aria-hidden","true");$$(".modal").forEach(m=>m.classList.remove("active")); }
function openModal(id){closePanels();$("#overlay").classList.add("active");$(id).classList.add("active");}
function captureUtm(){
  const params=new URLSearchParams(location.search);
  const keys=["utm_source","utm_medium","utm_campaign","utm_content","utm_term"];
  const data={};
  keys.forEach(k=>{if(params.has(k))data[k]=params.get(k)});
  if(Object.keys(data).length){localStorage.setItem("crunch_utm",JSON.stringify(data));track("utm_landing",data);}
}
function initMetrika(){
  if(!/^\d+$/.test(CONFIG.metrikaId)) { console.warn("Яндекс.Метрика не подключена: добавьте ID в CONFIG.metrikaId в app.js"); return; }
  (function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();k=e.createElement(t);a=e.getElementsByTagName(t)[0];k.async=1;k.src=r;a.parentNode.insertBefore(k,a)})(window,document,"script","https://mc.yandex.ru/metrika/tag.js","ym");
  window.ym(Number(CONFIG.metrikaId),"init",{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:true});
}
renderProducts();renderCart();captureUtm();initMetrika();

$("#productGrid").addEventListener("click",e=>{
  const add=e.target.closest("[data-add]"), details=e.target.closest("[data-details]");
  if(add){const id=add.dataset.add;cart[id]=(cart[id]||0)+1;saveCart();track("add_to_cart",{product_id:id});showToast("Добавлено в корзину!");}
  if(details){const p=products.find(x=>x.id===details.dataset.details);showToast(`${p.name} — ${p.desc} Цена: ${p.price} ₽`);track("product_details_view",{product_id:p.id});}
});
$("#cartItems").addEventListener("click",e=>{
  const qty=e.target.closest("[data-qty]"),remove=e.target.closest("[data-remove]");
  if(qty){const id=qty.dataset.qty;cart[id]=Math.max(0,(cart[id]||0)+Number(qty.dataset.delta));if(!cart[id])delete cart[id];saveCart();track("cart_quantity_change",{product_id:id,quantity:cart[id]||0});}
  if(remove){delete cart[remove.dataset.remove];saveCart();track("remove_from_cart",{product_id:remove.dataset.remove});}
});
$("#openCart").addEventListener("click",openCart);
$("#closeCart").addEventListener("click",closePanels);
$("#overlay").addEventListener("click",closePanels);
$("#clearCart").addEventListener("click",()=>{cart={};saveCart();track("cart_cleared");showToast("Корзина очищена");});
$("#checkoutBtn").addEventListener("click",()=>{
  if(!countCart()){showToast("Сначала добавь товар в корзину");return;}
  track("begin_checkout",{items:cart,total:Object.entries(cart).reduce((s,[id,q])=>s+products.find(p=>p.id===id).price*q,0)});
  openModal("#orderModal");
});
$("#orderForm").addEventListener("submit",e=>{
  e.preventDefault();
  if(!e.currentTarget.reportValidity())return;
  // Не сохраняем и не отправляем введённые персональные данные: это статическая учебная демонстрация.
  track("generate_lead_demo",{items:cart,count:countCart()});
  $("#orderForm").hidden=true;$("#successMessage").hidden=false;
  cart={};saveCart();
});
$("#finishOrder").addEventListener("click",()=>{closePanels();$("#orderForm").reset();$("#orderForm").hidden=false;$("#successMessage").hidden=true;});
$("#openPrivacy").addEventListener("click",()=>openModal("#privacyModal"));
$("#formPrivacy").addEventListener("click",()=>openModal("#privacyModal"));
$$("[data-close-modal]").forEach(b=>b.addEventListener("click",closePanels));
$("#menuToggle").addEventListener("click",()=>$("#nav").classList.toggle("open"));
$$(".nav a").forEach(a=>a.addEventListener("click",()=>$("#nav").classList.remove("open")));
$$("[data-event]").forEach(el=>el.addEventListener("click",()=>track(el.dataset.event)));
$("#toTop").addEventListener("click",()=>window.scrollTo({top:0,behavior:"smooth"}));
window.addEventListener("scroll",()=>$("#toTop").classList.toggle("visible",window.scrollY>500));
if("IntersectionObserver" in window){
  const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("visible");io.unobserve(entry.target);}}),{threshold:.12});
  $$(".section,.product-card,.benefits article,.review-card").forEach(el=>{el.classList.add("reveal");io.observe(el);});
}
track("page_view",{page:location.pathname});
