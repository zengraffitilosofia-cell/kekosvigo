
document.addEventListener("DOMContentLoaded",()=>{
  const root=document.querySelector("[data-products-list]"); if(!root)return;
  const qInput=document.querySelector("[data-filter-q]");
  const minInput=document.querySelector("[data-filter-min]");
  const maxInput=document.querySelector("[data-filter-max]");
  const sort=document.querySelector("[data-filter-sort]");
  const resultCount=document.querySelector("[data-result-count]");
  const noResults=document.querySelector("[data-no-results]");
  const categoryBox=document.querySelector("[data-category-box]");
  const params=new URLSearchParams(location.search);
  const initialQ=params.get("q")||"";
  qInput.value=initialQ;
  const categories=[...new Set(PRODUCTS.map(p=>p.categoria))];
  categoryBox.innerHTML=categories.map(c=>`<label class="check"><input type="checkbox" value="${c}" data-category-check> ${c}</label>`).join("");
  const initialCat=params.get("categoria");
  if(initialCat) categoryBox.querySelectorAll("input").forEach(i=>{if(i.value===initialCat)i.checked=true});
  function render(){
    const q=(qInput.value||"").trim().toLowerCase();
    const min=parseFloat(minInput.value); const max=parseFloat(maxInput.value);
    const cats=[...categoryBox.querySelectorAll(":checked")].map(i=>i.value);
    let items=PRODUCTS.filter(p=>{
      const text=(p.nombre+" "+p.descripcion+" "+p.categoria).toLowerCase();
      return (!q||text.includes(q)) && (!cats.length||cats.includes(p.categoria)) && (Number.isNaN(min)||p.precio>=min) && (Number.isNaN(max)||p.precio<=max);
    });
    const mode=sort.value;
    if(mode==="price-asc")items.sort((a,b)=>a.precio-b.precio);
    if(mode==="price-desc")items.sort((a,b)=>b.precio-a.precio);
    if(mode==="name-asc")items.sort((a,b)=>a.nombre.localeCompare(b.nombre,"es"));
    if(mode==="name-desc")items.sort((a,b)=>b.nombre.localeCompare(a.nombre,"es"));
    root.innerHTML=items.length?items.map(p=>Kekos.productCard(p)).join(""):"";
    noResults.hidden=!!items.length;
    resultCount.textContent=`${items.length} ${items.length===1?"producto":"productos"}`;
  }
  [qInput,minInput,maxInput,sort].forEach(el=>el.addEventListener(el.tagName==="INPUT"?"input":"change",render));
  categoryBox.addEventListener("change",render);
  document.querySelector("[data-clear-filters]").addEventListener("click",()=>{
    qInput.value="";minInput.value="";maxInput.value="";sort.value="relevance";
    categoryBox.querySelectorAll("input").forEach(i=>i.checked=false);render();
  });
  render();
});
