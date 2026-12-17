document.addEventListener("DOMContentLoaded",()=>{
 const grid=document.getElementById("catalog-grid");
 window.ESTRATO_CATALOG.forEach(item=>{
  const card=document.createElement("article");card.className="catalog-card";
  const icon=document.createElement("div");icon.className="catalog-icon";icon.textContent=item.icon;
  const title=document.createElement("h3");title.textContent=item.title;
  const desc=document.createElement("p");desc.textContent=item.description;
  card.append(icon,title,desc);grid.append(card);
 });
});