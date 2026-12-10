const menuItems = [
  {id:"double-smash",name:"Double Smash",category:"Beef",price:12.90,description:"Two smashed patties, American cheese, house sauce.",image:"https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=250&q=75",tag:"BEST SELLER"},
  {id:"classic-cheese",name:"Classic Cheeseburger",category:"Cheese",price:10.50,description:"Smashed beef, aged cheddar, pickles, mustard.",image:"https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=250&q=75"},
  {id:"crispy-chicken",name:"Crispy Chicken",category:"Chicken",price:11.50,description:"Buttermilk chicken, crunchy slaw, spicy mayo.",image:"https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=250&q=75",tag:"CRUNCH TIME"},
  {id:"garden-party",name:"Garden Party",category:"Cheese",price:10.90,description:"House veggie patty, avocado, sprouts, green goddess.",image:"https://images.unsplash.com/photo-1520072959219-c595dc870360?auto=format&fit=crop&w=250&q=75",tag:"VEGGIE"},
  {id:"bbq-bacon",name:"BBQ Bacon Stack",category:"Beef",price:13.50,description:"Beef, smoky bacon, cheddar, sticky BBQ sauce.",image:"https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=250&q=75"},
  {id:"loaded-fries",name:"Loaded Hub Fries",category:"Sides",price:6.50,description:"Golden fries, cheese sauce, crispy onions, house dust.",image:"https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=250&q=75"},
  {id:"onion-rings",name:"Crispy Onion Rings",category:"Sides",price:5.00,description:"Beer-battered, golden, with ranch for dipping.",image:"https://images.unsplash.com/photo-1639024471283-03518883512d?auto=format&fit=crop&w=250&q=75"},
  {id:"house-lemonade",name:"House Lemonade",category:"Drinks",price:3.50,description:"Fresh-squeezed lemons, a little sunshine, lots of ice.",image:"https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=250&q=75"},
  {id:"duo-deal",name:"The Duo Deal",category:"Deals",price:24.90,description:"Two Double Smashes, fries to share and two cold drinks.",image:"https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=250&q=75",tag:"SAVE $7.80"}
];
const reviews=[
  {quote:"“The Double Smash is genuinely one of the best burgers I've ever had. That sauce? I dream about it.”",name:"Maya R.",detail:"Local burger enthusiast · 2 days ago",avatar:"https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=75"},
  {quote:"“Fast delivery, still crispy fries, and the friendliest people. BurgerHub is officially our Friday night ritual.”",name:"Jordan T.",detail:"Neighborhood regular · 1 week ago",avatar:"https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=75"},
  {quote:"“Finally, a veggie burger that doesn't feel like an afterthought. The Garden Party is ridiculously good.”",name:"Sam K.",detail:"Plant-powered foodie · 3 days ago",avatar:"https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=100&q=75"}
];
const cents=value=>Math.round((value+Number.EPSILON)*100);
const money=value=>`$${(cents(value)/100).toFixed(2)}`;
const getItem=id=>menuItems.find(item=>item.id===id);
let cart=[];
try{const saved=JSON.parse(localStorage.getItem("burgerhub-cart")||"[]");if(Array.isArray(saved))cart=saved.filter(row=>getItem(row.id)&&Number.isInteger(row.quantity)&&row.quantity>0)}catch(error){console.warn("Could not restore saved cart.",error)}
let activeFilter="All";
let discountCode="";
let discountRate=0;
let toastTimeout;

const menuGrid=document.querySelector("#menu-grid");
const cartDrawer=document.querySelector(".cart-drawer");
const drawerBackdrop=document.querySelector(".drawer-backdrop");
const modal=document.querySelector(".checkout-modal");
const modalBackdrop=document.querySelector(".modal-backdrop");
const formatItem=item=>`<article class="menu-item"><img src="${item.image}" alt="${item.name}" loading="lazy"><div class="menu-item-info"><h3>${item.name}</h3><p>${item.description}</p><strong>${money(item.price)}</strong></div><button class="menu-add" data-add="${item.id}" aria-label="Add ${item.name} to cart">+</button></article>`;

function renderMenu(){
  const query=document.querySelector("#menu-search").value.trim().toLowerCase();
  const shown=menuItems.filter(item=>(activeFilter==="All"||item.category===activeFilter)&&(item.name.toLowerCase().includes(query)||item.description.toLowerCase().includes(query)||item.category.toLowerCase().includes(query)));
  menuGrid.innerHTML=shown.map(formatItem).join("");
  document.querySelector(".empty-menu").hidden=shown.length>0;
}
function persistCart(){localStorage.setItem("burgerhub-cart",JSON.stringify(cart))}
function showToast(message){const toast=document.querySelector(".toast");toast.textContent=message;toast.classList.add("show");clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>toast.classList.remove("show"),2400)}
function addToCart(id,quantity=1){
  const item=getItem(id);if(!item)return;
  const row=cart.find(entry=>entry.id===id);
  if(row)row.quantity+=quantity;else cart.push({id,quantity});
  persistCart();renderCart();showToast(`${item.name} added to your order`);
}
function changeQuantity(id,amount){const row=cart.find(entry=>entry.id===id);if(!row)return;row.quantity+=amount;if(row.quantity<=0)cart=cart.filter(entry=>entry.id!==id);persistCart();renderCart()}
function cartSubtotal(){return cart.reduce((sum,row)=>sum+cents(getItem(row.id).price)*row.quantity,0)/100}
function discountAmount(subtotal){return Math.round(subtotal*100*discountRate)/100}
function renderCart(){
  const count=cart.reduce((sum,row)=>sum+row.quantity,0);
  document.querySelector(".cart-count").textContent=count;
  document.querySelector(".cart-items").innerHTML=cart.map(row=>{const item=getItem(row.id);return `<article class="cart-item"><img src="${item.image}" alt=""><div><h3>${item.name}</h3><span class="cart-item-price">${money(item.price*row.quantity)}</span><div class="cart-item-controls"><button data-cart-change="-1" data-id="${item.id}" aria-label="Decrease ${item.name} quantity">−</button><span>${row.quantity}</span><button data-cart-change="1" data-id="${item.id}" aria-label="Increase ${item.name} quantity">+</button></div></div><button class="remove-item" data-remove="${item.id}" aria-label="Remove ${item.name}">×</button></article>`}).join("");
  const subtotal=cartSubtotal(),discount=discountAmount(subtotal),delivery=subtotal===0||subtotal>=30?0:3.5;
  document.querySelector(".cart-subtotal").textContent=money(subtotal);
  document.querySelector(".cart-discount").textContent=`−${money(discount)}`;
  document.querySelector(".discount-line").hidden=discountRate===0;
  document.querySelector(".cart-delivery").textContent=subtotal===0?"Calculated at checkout":delivery===0?"Free":money(delivery);
  document.querySelector(".cart-total").textContent=money((cents(subtotal)-cents(discount)+cents(delivery))/100);
  document.querySelector(".cart-empty").style.display=count===0?"block":"none";
  document.querySelector(".cart-summary").style.display=count===0?"none":"block";
  document.querySelector(".checkout-button").disabled=count===0;
}
function setCartOpen(open){cartDrawer.classList.toggle("open",open);drawerBackdrop.classList.toggle("open",open);cartDrawer.setAttribute("aria-hidden",String(!open));document.body.classList.toggle("no-scroll",open)}
function setModalOpen(open){modal.classList.toggle("open",open);modalBackdrop.classList.toggle("open",open);modal.setAttribute("aria-hidden",String(!open));document.body.classList.toggle("no-scroll",open||cartDrawer.classList.contains("open"))}
function setFilter(filter){activeFilter=filter;document.querySelectorAll(".filter-chip").forEach(button=>button.classList.toggle("active",button.dataset.filter===filter));renderMenu();document.querySelector("#menu").scrollIntoView({behavior:"smooth"})}

document.addEventListener("click",event=>{
  const add=event.target.closest("[data-add],[data-quick-add]");
  if(add){const card=add.closest(".product-card");const quantity=card?Number(card.querySelector(".qty-control span").textContent):1;addToCart(add.dataset.add||add.dataset.quickAdd,quantity);return}
  const qty=event.target.closest("[data-qty]");
  if(qty){const output=qty.parentElement.querySelector("span");output.textContent=Math.max(1,Number(output.textContent)+Number(qty.dataset.qty));return}
  const category=event.target.closest("[data-category]");
  if(category){setFilter(category.dataset.category==="Deals"?"Deals":category.dataset.category);return}
  const cartChange=event.target.closest("[data-cart-change]");
  if(cartChange){changeQuantity(cartChange.dataset.id,Number(cartChange.dataset.cartChange));return}
  const remove=event.target.closest("[data-remove]");
  if(remove){cart=cart.filter(row=>row.id!==remove.dataset.remove);persistCart();renderCart();return}
  if(event.target.closest(".cart-button")){setCartOpen(true);return}
  if(event.target.closest(".close-drawer")||event.target===drawerBackdrop){setCartOpen(false);return}
  if(event.target.closest(".continue-shopping")){setCartOpen(false);document.querySelector("#menu").scrollIntoView({behavior:"smooth"});return}
  if(event.target.closest(".checkout-button")&&cart.length){setCartOpen(false);setModalOpen(true);return}
  if(event.target.closest(".close-modal")||event.target===modalBackdrop){setModalOpen(false);return}
  if(event.target.closest(".done-order")){setModalOpen(false);document.querySelector(".checkout-form-wrap").hidden=false;document.querySelector(".order-confirmation").hidden=true;return}
  if(event.target.closest(".search-toggle")){document.querySelector(".search-panel").classList.toggle("open");document.querySelector("#site-search").focus();return}
  if(event.target.closest(".mobile-menu-toggle")){const nav=document.querySelector(".main-nav");nav.classList.toggle("open");event.target.closest("button").setAttribute("aria-expanded",String(nav.classList.contains("open")));return}
  if(event.target.closest(".review-next")||event.target.closest(".review-prev")){const direction=event.target.closest(".review-next")?1:-1;const current=Number(document.querySelector("#review-index").textContent)-1;renderReview((current+direction+reviews.length)%reviews.length);return}
  if(event.target.closest("[data-deal-filter]")){activeFilter="Deals";document.querySelectorAll(".filter-chip").forEach(button=>button.classList.toggle("active",button.dataset.filter==="Deals"));renderMenu()}
});
document.querySelectorAll(".main-nav a").forEach(link=>link.addEventListener("click",()=>{document.querySelector(".main-nav").classList.remove("open");document.querySelector(".mobile-menu-toggle").setAttribute("aria-expanded","false")}));
document.querySelectorAll(".filter-chip").forEach(button=>button.addEventListener("click",()=>{activeFilter=button.dataset.filter;document.querySelectorAll(".filter-chip").forEach(chip=>chip.classList.toggle("active",chip===button));renderMenu()}));
document.querySelector("#menu-search").addEventListener("input",renderMenu);
document.querySelector("#site-search").addEventListener("input",event=>{document.querySelector("#menu-search").value=event.target.value;renderMenu();if(event.target.value)document.querySelector("#menu").scrollIntoView({behavior:"smooth"})});
document.querySelector(".apply-promo").addEventListener("click",()=>{
  const input=document.querySelector(".promo-input"),message=document.querySelector(".promo-message"),code=input.value.trim().toUpperCase();
  if(code==="BURGER10"||code==="FIRSTBITE"){discountCode=code;discountRate=code==="FIRSTBITE"?.15:.10;message.textContent=`${code} applied — ${Math.round(discountRate*100)}% off your order!`;message.style.color="var(--green)";renderCart()}
  else{discountCode="";discountRate=0;message.textContent="That code isn't valid. Try BURGER10.";message.style.color="#ff9070";renderCart()}
});
document.querySelectorAll('input[name="fulfillment"]').forEach(input=>input.addEventListener("change",()=>{
  const address=document.querySelector(".address-field"),isDelivery=document.querySelector('input[name="fulfillment"]:checked').value==="Delivery";
  address.hidden=!isDelivery;address.querySelector("input").required=isDelivery;
}));
document.querySelector(".checkout-form").addEventListener("submit",event=>{
  event.preventDefault();if(!cart.length)return;
  const form=new FormData(event.currentTarget),customerName=form.get("customerName").trim(),fulfillment=form.get("fulfillment"),subtotal=cartSubtotal(),discount=discountAmount(subtotal),delivery=fulfillment==="Delivery"&&subtotal<30?3.5:0,total=(cents(subtotal)-cents(discount)+cents(delivery))/100;
  const itemSummary=cart.map(row=>`${row.quantity} × ${getItem(row.id).name}`).join("<br>");
  document.querySelector(".confirmation-copy").textContent=`Thanks, ${customerName}! Your ${fulfillment.toLowerCase()} order summary is ready. This demo doesn't send orders to the restaurant or collect payment.`;
  document.querySelector(".confirmation-summary").innerHTML=`${itemSummary}<br><br>${discountCode?`Promo ${discountCode} · ${Math.round(discountRate*100)}% off<br>`:""}${fulfillment==="Delivery"?`Delivery · ${delivery===0?"Free":money(delivery)}<br>`:"Pickup<br>"}<strong>Total · ${money(total)}</strong>`;
  document.querySelector(".checkout-form-wrap").hidden=true;document.querySelector(".order-confirmation").hidden=false;
  cart=[];discountCode="";discountRate=0;document.querySelector(".promo-input").value="";document.querySelector(".promo-message").textContent="";persistCart();renderCart();event.currentTarget.reset();
  document.querySelector(".address-field").hidden=false;document.querySelector(".address-field input").required=true;
});
document.querySelector(".contact-form").addEventListener("submit",event=>{event.preventDefault();event.currentTarget.reset();showToast("Thanks for reaching out! We'll be in touch soon.")});
function renderReview(index){const review=reviews[index];document.querySelector("#review-quote").textContent=review.quote;document.querySelector("#review-name").textContent=review.name;document.querySelector("#review-detail").textContent=review.detail;document.querySelector("#review-avatar").src=review.avatar;document.querySelector("#review-index").textContent=String(index+1).padStart(2,"0")}
function updateCountdown(){const now=new Date(),end=new Date(now);end.setDate(now.getDate()+((7-now.getDay())%7||7));end.setHours(23,59,59,999);const remaining=Math.max(0,end-now);const days=Math.floor(remaining/86400000),hours=Math.floor(remaining%86400000/3600000),minutes=Math.floor(remaining%3600000/60000),seconds=Math.floor(remaining%60000/1000);document.querySelector("#countdown").textContent=[days,hours,minutes,seconds].map(value=>String(value).padStart(2,"0")).join(" : ")}
document.addEventListener("keydown",event=>{if(event.key==="Escape"){setCartOpen(false);setModalOpen(false);document.querySelector(".search-panel").classList.remove("open")}});
renderMenu();renderCart();updateCountdown();setInterval(updateCountdown,1000);
