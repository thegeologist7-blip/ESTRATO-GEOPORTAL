document.addEventListener("DOMContentLoaded",async()=>{
 const grid=document.getElementById("catalog-grid");
 (window.ESTRATO_CATALOG||[]).forEach(item=>{
  const card=document.createElement("article");card.className="catalog-card";
  const icon=document.createElement("div");icon.className="catalog-icon";icon.textContent=item.icon;
  const title=document.createElement("h3");title.textContent=item.title;
  const desc=document.createElement("p");desc.textContent=item.description;
  card.append(icon,title,desc);grid.append(card);
 });
 const host=document.getElementById("published-layers");
 try{
  const response=await fetch("assets/data/layers.json",{cache:"no-store"});
  if(!response.ok)throw new Error("HTTP "+response.status);
  const catalog=await response.json();
  const layers=Array.isArray(catalog.layers)?catalog.layers:[];
  host.innerHTML="";
  if(!layers.length){const empty=document.createElement("p");empty.className="empty";empty.textContent="Aun no hay capas publicadas. El catalogo esta preparado para registrar servicios WMS, GeoJSON, COG y XYZ.";host.append(empty);return;}
  layers.forEach(item=>{
   const card=document.createElement("article");card.className="published-card";
   const title=document.createElement("h4");title.textContent=item.name||"Capa sin nombre";
   const description=document.createElement("p");description.textContent=item.description||"";
   const details=document.createElement("p");details.className="published-meta";
   details.textContent=[item.institution||item.source,item.year,item.scale,item.crs].filter(Boolean).join(" · ");
   const button=document.createElement("button");button.className="secondary-button";button.textContent="Añadir al visor";
   button.addEventListener("click",async()=>{
    try{button.disabled=true;button.textContent="Cargando…";await window.ESTRATO_MAP.addPublishedLayer(item);document.getElementById("visor").scrollIntoView({behavior:"smooth"});}
    catch(err){alert("No se pudo cargar la capa: "+err.message);}
    finally{button.disabled=false;button.textContent="Añadir al visor";}
   });
   card.append(title,description,details,button);host.append(card);
  });
 }catch(err){host.textContent="No fue posible leer el catálogo público de capas: "+err.message;}
});