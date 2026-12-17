document.addEventListener("DOMContentLoaded",()=>{
 const grid=document.getElementById("catalog-grid");
 const sidebar=document.getElementById("sidebar-categories");
 const categories=window.ESTRATO_CATALOG||[];
 categories.forEach(item=>{
  const card=document.createElement("article");
  card.className="catalog-card";
  card.id="tema-"+item.id;
  const icon=document.createElement("div");
  icon.className="catalog-icon";
  icon.textContent=item.icon;
  const title=document.createElement("h3");
  title.textContent=item.title;
  const desc=document.createElement("p");
  desc.textContent=item.description;
  card.append(icon,title,desc);
  grid.append(card);

  const link=document.createElement("a");
  link.className="sidebar-category-link";
  link.href="#tema-"+item.id;
  const linkIcon=document.createElement("span");
  linkIcon.className="sidebar-category-icon";
  linkIcon.textContent=item.icon;
  const linkTitle=document.createElement("span");
  linkTitle.textContent=item.title;
  link.append(linkIcon,linkTitle);
  link.addEventListener("click",()=>{
   sidebar.querySelectorAll(".sidebar-category-link").forEach(node=>node.classList.remove("active"));
   link.classList.add("active");
  });
  sidebar.append(link);
 });
});