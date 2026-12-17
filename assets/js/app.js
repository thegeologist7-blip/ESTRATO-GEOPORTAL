document.addEventListener("DOMContentLoaded",async()=>{
 const grid=document.getElementById("catalog-grid");
 const host=document.getElementById("published-layers");
 const categories=window.ESTRATO_CATALOG||[];
 const categoryNames=new Map(categories.map(item=>[item.id,item.title]));
 const published=[];
 try{
  const response=await fetch("assets/data/layers.json",{cache:"no-store"});
  if(!response.ok)throw new Error("HTTP "+response.status);
  const catalog=await response.json();
  if(Array.isArray(catalog.layers))published.push(...catalog.layers);
 }catch(err){
  host.textContent="No fue posible leer el catálogo de cartografía: "+err.message;
 }
 categories.forEach(item=>{
  const card=document.createElement("article");
  card.className="catalog-card";
  card.id="tema-"+item.id;
  const icon=document.createElement("div");icon.className="catalog-icon";icon.textContent=item.icon;
  const title=document.createElement("h3");title.textContent=item.title;
  const desc=document.createElement("p");desc.textContent=item.description;
  const count=document.createElement("span");count.className="category-count";
  const items=published.filter(layer=>(layer.category||"base")===item.id);
  count.textContent=items.length+" capas disponibles";
  card.append(icon,title,desc,count);grid.append(card);
 });
 host.innerHTML="";
 categories.forEach(category=>{
  const items=published.filter(layer=>(layer.category||"base")===category.id);
  const section=document.createElement("section");section.className="theme-layers";section.id="grupo-"+category.id;
  const heading=document.createElement("div");heading.className="theme-layers-heading";
  const title=document.createElement("h3");title.textContent=category.title;
  const total=document.createElement("span");total.textContent=items.length+" capas";
  heading.append(title,total);section.append(heading);
  if(!items.length){
   const empty=document.createElement("p");empty.className="empty";empty.textContent="Aún no hay capas publicadas en esta temática.";section.append(empty);
  }else{
   const list=document.createElement("div");list.className="published-layers";
   items.forEach(item=>{
    const card=document.createElement("article");card.className="published-card";
    const name=document.createElement("h4");name.textContent=item.name||"Capa sin nombre";
    const description=document.createElement("p");description.textContent=item.description||"";
    const details=document.createElement("p");details.className="published-meta";
    details.textContent=[item.source||item.institution,item.year,item.scale,item.crs].filter(Boolean).join(" · ");
    const button=document.createElement("button");button.className="secondary-button";button.textContent="Añadir al visor";
    button.addEventListener("click",async()=>{
     try{button.disabled=true;button.textContent="Cargando…";await window.ESTRATO_MAP.addPublishedLayer(item);document.getElementById("visor").scrollIntoView({behavior:"smooth"});}
     catch(err){alert("No se pudo cargar la capa: "+err.message);}
     finally{button.disabled=false;button.textContent="Añadir al visor";}
    });
    card.append(name,description,details,button);list.append(card);
   });
   section.append(list);
  }
  host.append(section);
 });
 if(!published.length){
  const note=document.createElement("p");note.className="catalog-note";note.textContent="El catálogo está organizado por temáticas. Las capas aparecerán aquí cuando se incorporen sus servicios geoespaciales verificados.";
  host.prepend(note);
 }
});