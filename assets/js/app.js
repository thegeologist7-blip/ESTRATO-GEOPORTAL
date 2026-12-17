document.addEventListener("DOMContentLoaded",async()=>{
 const host=document.getElementById("published-layers");
 const categories=window.ESTRATO_CATALOG||[];
 const published=[];
 try{
  const response=await fetch("assets/data/layers.json",{cache:"no-store"});
  if(!response.ok)throw new Error("HTTP "+response.status);
  const catalog=await response.json();
  if(Array.isArray(catalog.layers))published.push(...catalog.layers);
 }catch(err){
  host.textContent="No fue posible leer el catálogo de cartografía: "+err.message;
  return;
 }
 host.innerHTML="";
 if(!published.length){
  const note=document.createElement("p");
  note.className="catalog-note";
  note.textContent="Las capas geográficas se incorporarán progresivamente. Selecciona una temática para consultar la información que se publique.";
  host.append(note);
 }
 categories.forEach(category=>{
  const items=published.filter(layer=>(layer.category||"base")===category.id);
  const section=document.createElement("section");
  section.className="theme-layers";
  section.id="grupo-"+category.id;
  const heading=document.createElement("div");
  heading.className="theme-layers-heading";
  const nameWrap=document.createElement("div");
  nameWrap.className="theme-name-wrap";
  const icon=document.createElement("span");
  icon.className="theme-icon";
  icon.textContent=category.icon;
  const title=document.createElement("h3");
  title.textContent=category.title;
  nameWrap.append(icon,title);
  const total=document.createElement("span");
  total.textContent=items.length+" "+(items.length===1?"capa":"capas");
  heading.append(nameWrap,total);
  section.append(heading);
  if(items.length){
   const list=document.createElement("div");
   list.className="published-layers";
   items.forEach(item=>{
    const card=document.createElement("article");
    card.className="published-card";
    const layerName=document.createElement("h4");
    layerName.textContent=item.name||"Capa sin nombre";
    const description=document.createElement("p");
    description.textContent=item.description||"";
    const details=document.createElement("p");
    details.className="published-meta";
    details.textContent=[item.source||item.institution,item.year,item.scale,item.crs].filter(Boolean).join(" · ");
    const button=document.createElement("button");
    button.className="secondary-button";
    button.textContent="Añadir al visor";
    button.addEventListener("click",async()=>{
     try{
      button.disabled=true;
      button.textContent="Cargando…";
      await window.ESTRATO_MAP.addPublishedLayer(item);
      document.getElementById("visor").scrollIntoView({behavior:"smooth"});
     }catch(err){
      alert("No se pudo cargar la capa: "+err.message);
     }finally{
      button.disabled=false;
      button.textContent="Añadir al visor";
     }
    });
    card.append(layerName,description,details,button);
    list.append(card);
   });
   section.append(list);
  }
  host.append(section);
 });
});