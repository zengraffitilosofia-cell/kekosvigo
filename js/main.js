
const Kekos = {
  money(value){ return new Intl.NumberFormat("es-ES",{style:"currency",currency:"EUR"}).format(value); },
  qs(sel, root=document){ return root.querySelector(sel); },
  qsa(sel, root=document){ return [...root.querySelectorAll(sel)]; },
  escape(value=""){ const d=document.createElement("div"); d.textContent=value; return d.innerHTML; },
  productById(id){ return PRODUCTS.find(p=>String(p.id)===String(id)); },
  currentId(){ return new URLSearchParams(location.search).get("id"); },
  toast(message){
    let el=document.querySelector(".toast");
    if(!el){ el=document.createElement("div"); el.className="toast"; document.body.appendChild(el); }
    el.setAttribute("role","alert"); el.setAttribute("aria-live","polite"); el.textContent=message; el.classList.add("show");
    clearTimeout(Kekos._toast); Kekos._toast=setTimeout(()=>el.classList.remove("show"),2200);
  },
  init(){
    this.renderShared();
    this.bindGlobal();
    this.renderHome();
    this.renderProductDetail();
    this.renderRelated();
    this.renderCartDrawer();
    this.updateCartBadges();
    this.initReveal();
  },
  renderShared(){
    const navCats = [...new Set(PRODUCTS.map(p=>p.categoria))];
    const mobile = document.querySelector(".category-popover");
    if(mobile){
      mobile.innerHTML = navCats.map(c=>`<a href="productos.html?categoria=${encodeURIComponent(c)}">${this.escape(c)}</a>`).join("");
    }
    const desktop = document.querySelector("[data-category-links]");
    if(desktop){
      desktop.innerHTML = navCats.map(c=>`<a href="productos.html?categoria=${encodeURIComponent(c)}">${this.escape(c)}</a>`).join("");
    }
  },
  bindGlobal(){
    const menuButton=document.querySelector("[data-mobile-menu]");
    const header=document.querySelector(".site-header");
    const nav=document.querySelector("#primary-navigation");
    const closeMobileMenu=()=>{
      if(!menuButton||!header)return;
      header.classList.remove("menu-open");
      menuButton.setAttribute("aria-expanded","false");
      menuButton.setAttribute("aria-label","Abrir menú de navegación");
    };
    if(menuButton && nav){
      menuButton.addEventListener("click",()=>{
        const open=header.classList.toggle("menu-open");
        menuButton.setAttribute("aria-expanded",String(open));
        menuButton.setAttribute("aria-label",open?"Cerrar menú de navegación":"Abrir menú de navegación");
        if(open) nav.querySelector("a")?.focus();
      });
      nav.addEventListener("click",e=>{ if(e.target.closest("a")) closeMobileMenu(); });
      document.addEventListener("keydown",e=>{ if(e.key==="Escape") { closeMobileMenu(); menuButton.focus(); } });
      document.addEventListener("click",e=>{
        if(header.classList.contains("menu-open") && !e.target.closest(".site-header")) closeMobileMenu();
      });
    }

    document.addEventListener("click", e=>{
      const placeholder=e.target.closest("[data-placeholder-link]");
      if(placeholder){
        e.preventDefault();
        const label=placeholder.dataset.placeholderLink || "Esta sección";
        this.toast(`${label} está actualmente en construcción.`);
        return;
      }
      const cartOpen = e.target.closest("[data-open-cart]");
      if(cartOpen){ this.openCart(); }
      if(e.target.closest("[data-close-cart]") || e.target.classList.contains("drawer-backdrop")) this.closeCart();
      if(e.target.closest("[data-mobile-cats]")) document.querySelector(".category-popover")?.classList.toggle("open");
      if(!e.target.closest("[data-mobile-cats]") && !e.target.closest(".category-popover")) document.querySelector(".category-popover")?.classList.remove("open");
      if(e.target.closest("[data-mobile-search]")) document.querySelector(".mobile-search-overlay")?.classList.add("open");
      if(e.target.closest("[data-close-search]")) document.querySelector(".mobile-search-overlay")?.classList.remove("open");
      const wish=e.target.closest("[data-wish]");
      if(wish){ wish.classList.toggle("active"); wish.setAttribute("aria-pressed",wish.classList.contains("active")); }
      const add=e.target.closest("[data-add-cart]");
      if(add){ const id=add.dataset.addCart; this.addToCart(id, Number(add.dataset.qty||1), add.dataset.size||""); }
    });
    document.querySelectorAll("[data-mobile-search-form]").forEach(form=>{
      form.addEventListener("submit",e=>{
        e.preventDefault();
        const q=new FormData(form).get("q")||"";
        location.href="productos.html?q="+encodeURIComponent(q);
      });
    });
    document.querySelectorAll("[data-newsletter]").forEach(form=>{
      form.addEventListener("submit",e=>{e.preventDefault(); this.toast("¡Gracias! Te has suscrito a Kekos."); form.reset();});
    });
    document.querySelectorAll("[data-contact-form]").forEach(form=>{
      form.addEventListener("submit",e=>{e.preventDefault(); this.toast("Mensaje enviado. Te responderemos lo antes posible."); form.reset();});
    });
  },
  getCart(){ try{return JSON.parse(localStorage.getItem("kekos_cart")||"[]")}catch{return[]} },
  saveCart(cart){ localStorage.setItem("kekos_cart",JSON.stringify(cart)); this.updateCartBadges(); this.renderCartDrawer(); },
  addToCart(id, qty=1, size=""){
    const p=this.productById(id); if(!p) return;
    const cart=this.getCart();
    const key=`${id}::${size}`;
    const existing=cart.find(x=>x.key===key);
    if(existing) existing.qty+=qty;
    else cart.push({key,id:String(id),qty,size});
    this.saveCart(cart); this.toast(`${p.nombre} añadido al carrito`); this.openCart();
  },
  updateCart(id,size,delta){
    const cart=this.getCart(); const key=`${id}::${size}`;
    const item=cart.find(x=>x.key===key); if(!item)return;
    item.qty+=delta; if(item.qty<=0) cart.splice(cart.indexOf(item),1); this.saveCart(cart);
  },
  removeCart(id,size){ this.saveCart(this.getCart().filter(x=>x.key!==`${id}::${size}`)); },
  cartCount(){ return this.getCart().reduce((n,x)=>n+x.qty,0); },
  updateCartBadges(){
    this.qsa("[data-cart-count]").forEach(el=>el.textContent=this.cartCount());
  },
  openCart(){ document.body.classList.add("drawer-open"); document.querySelector("[data-close-cart]")?.focus(); },
  closeCart(){ document.body.classList.remove("drawer-open"); },
  renderCartDrawer(){
    const list=document.querySelector("[data-cart-items]"); const totalEl=document.querySelector("[data-cart-total]");
    if(!list)return;
    const cart=this.getCart();
    if(!cart.length){list.innerHTML=`<div class="empty-cart"><h3>Tu carrito está vacío</h3><p>Añade tus favoritos para verlos aquí.</p><a class="btn btn-primary" href="productos.html">Ver productos</a></div>`; if(totalEl)totalEl.textContent=this.money(0); return;}
    let total=0;
    list.innerHTML=cart.map(item=>{
      const p=this.productById(item.id); if(!p)return "";
      total+=p.precio*item.qty;
      return `<article class="cart-item">
        <img src="${p.imagenes[0]}" alt="${this.escape(p.nombre)}">
        <div><h4>${this.escape(p.nombre)}</h4><p>${this.money(p.precio)}${item.size?` · Talla ${this.escape(item.size)}`:""}</p>
          <div class="cart-item-actions"><button class="mini-qty" data-cart-minus data-id="${p.id}" data-size="${this.escape(item.size)}">−</button><strong>${item.qty}</strong><button class="mini-qty" data-cart-plus data-id="${p.id}" data-size="${this.escape(item.size)}">+</button></div>
        </div>
        <button class="icon-btn" aria-label="Eliminar ${this.escape(p.nombre)}" data-cart-remove data-id="${p.id}" data-size="${this.escape(item.size)}">×</button>
      </article>`;
    }).join("");
    if(totalEl) totalEl.textContent=this.money(total);
    list.querySelectorAll("[data-cart-minus]").forEach(b=>b.addEventListener("click",()=>this.updateCart(b.dataset.id,b.dataset.size,-1)));
    list.querySelectorAll("[data-cart-plus]").forEach(b=>b.addEventListener("click",()=>this.updateCart(b.dataset.id,b.dataset.size,1)));
    list.querySelectorAll("[data-cart-remove]").forEach(b=>b.addEventListener("click",()=>this.removeCart(b.dataset.id,b.dataset.size)));
    const checkout=document.querySelector("[data-checkout]");
    if(checkout) checkout.onclick=()=>this.toast("Checkout simulado: aquí se conectaría Shopify, Stripe o tu pasarela.");
  },
  productCard(p){
    return `<article class="product-card">
      <a href="producto.html?id=${p.id}" aria-label="Ver ${this.escape(p.nombre)}">
        <div class="product-media"><img loading="lazy" src="${p.imagenes[0]}" alt="${this.escape(p.nombre)}"></div>
        <div class="product-info"><div class="product-cat">${this.escape(p.categoria)}</div><div class="product-name">${this.escape(p.nombre)}</div><div class="product-price">${this.money(p.precio)}</div></div>
      </a>
      <button class="wish" type="button" data-wish aria-label="Añadir ${this.escape(p.nombre)} a favoritos" aria-pressed="false">
        <svg class="icon" viewBox="0 0 24 24"><path d="M20.8 8.7c0 5.5-8.8 10.4-8.8 10.4S3.2 14.2 3.2 8.7A4.7 4.7 0 0 1 12 6.2a4.7 4.7 0 0 1 8.8 2.5Z"/></svg>
      </button>
    </article>`;
  },
  renderHome(){
    const featured=document.querySelector("[data-featured]");
    if(featured){ featured.innerHTML=PRODUCTS.filter(p=>p.destacado).slice(0,8).map(p=>this.productCard(p)).join(""); }
    const cats=document.querySelector("[data-home-categories]");
    if(cats){
      const seen=[]; const catProducts=[];
      PRODUCTS.forEach(p=>{if(!seen.includes(p.categoria)){seen.push(p.categoria);catProducts.push(p)}});
      cats.innerHTML=catProducts.slice(0,3).map(p=>`<a class="category-card" href="productos.html?categoria=${encodeURIComponent(p.categoria)}">
        <img loading="lazy" src="${p.imagenes[0]}" alt="${this.escape(p.categoria)}">
        <div class="category-overlay"><div><strong>${this.escape(p.categoria)}</strong><span>${PRODUCTS.filter(x=>x.categoria===p.categoria).length} productos</span></div><span>→</span></div>
      </a>`).join("");
    }
  },
  renderProductDetail(){
    const root=document.querySelector("[data-product-detail]"); if(!root)return;
    const p=this.productById(this.currentId()) || PRODUCTS[0];
    root.innerHTML=`<div class="gallery">
      <div class="gallery-main"><img data-gallery-main src="${p.imagenes[0]}" alt="${this.escape(p.nombre)}"></div>
      <div class="gallery-thumbs">${p.imagenes.map((src,i)=>`<button type="button" class="${i===0?"active":""}" data-gallery-thumb="${src}" aria-label="Ver imagen ${i+1}"><img src="${src}" alt=""></button>`).join("")}</div>
    </div>
    <div class="detail-copy">
      <div class="eyebrow">${this.escape(p.categoria)}</div><h1 style="font-size:clamp(2rem,5vw,3.4rem)">${this.escape(p.nombre)}</h1>
      <div class="price">${this.money(p.precio)}</div><p>${this.escape(p.descripcion)}</p>
      ${p.tallas.length?`<div style="margin-top:24px"><strong>Talla</strong><div class="size-options">${p.tallas.map((s,i)=>`<button type="button" class="size-btn ${i===0?"active":""}" data-size-option="${this.escape(s)}">${this.escape(s)}</button>`).join("")}</div></div>`:""}
      <div class="quantity"><button class="qty-btn" type="button" data-detail-qty-minus>−</button><span class="qty-value" data-detail-qty>1</span><button class="qty-btn" type="button" data-detail-qty-plus>+</button></div>
      <button class="btn btn-primary" style="width:100%" type="button" data-detail-add>Añadir al carrito</button>
      <div style="display:grid;gap:10px;margin-top:25px;padding-top:22px;border-top:1px solid var(--line)">
        <div><strong>Envío</strong><p style="margin:3px 0">Preparación rápida y seguimiento del pedido.</p></div>
        <div><strong>Compra segura</strong><p style="margin:3px 0">Demo preparada para conectar tu checkout real.</p></div>
      </div>
    </div>`;
    let qty=1,size=p.tallas[0]||"";
    const qv=root.querySelector("[data-detail-qty]");
    root.querySelector("[data-detail-qty-minus]").onclick=()=>{qty=Math.max(1,qty-1);qv.textContent=qty};
    root.querySelector("[data-detail-qty-plus]").onclick=()=>{qty++;qv.textContent=qty};
    root.querySelectorAll("[data-size-option]").forEach(b=>b.onclick=()=>{root.querySelectorAll("[data-size-option]").forEach(x=>x.classList.remove("active"));b.classList.add("active");size=b.dataset.sizeOption});
    root.querySelectorAll("[data-gallery-thumb]").forEach(b=>b.onclick=()=>{root.querySelectorAll("[data-gallery-thumb]").forEach(x=>x.classList.remove("active"));b.classList.add("active");root.querySelector("[data-gallery-main]").src=b.dataset.galleryThumb});
    root.querySelector("[data-detail-add]").onclick=()=>this.addToCart(p.id,qty,size);
  },
  renderRelated(){
    const root=document.querySelector("[data-related]"); if(!root)return;
    const p=this.productById(this.currentId()) || PRODUCTS[0];
    root.innerHTML=PRODUCTS.filter(x=>x.categoria===p.categoria && x.id!==p.id).slice(0,4).map(x=>this.productCard(x)).join("");
  },
  initReveal(){
    const els=this.qsa("[data-reveal]");
    if(!("IntersectionObserver" in window)){els.forEach(e=>e.classList.add("revealed"));return;}
    const io=new IntersectionObserver(entries=>entries.forEach(en=>{if(en.isIntersecting){en.target.classList.add("revealed");io.unobserve(en.target)}}),{threshold:.08});
    els.forEach(e=>io.observe(e));
  }
};
document.addEventListener("DOMContentLoaded",()=>Kekos.init());
