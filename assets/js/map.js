(() => {
 const map = L.map("map",{zoomControl:true}).setView([-1.5,-78.4],6);
 const base = {
  osm:L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'© OpenStreetMap contributors'}),
  imagery:L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",{maxZoom:19,attribution:'Tiles © Esri'}),
  topo:L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",{maxZoom:17,attribution:'© OpenTopoMap'})
 };
 let currentBase=base.osm;currentBase.addTo(map);
 const overlays=new Map();
 const status=document.getElementById("map-status");
 const setStatus=t=>{status.textContent=t};
 const makeId=()=>window.crypto?.randomUUID?crypto.randomUUID():"layer-"+Date.now()+"-"+Math.random().toString(36).slice(2);
 function featurePopup(feature,layer){
  const props=feature?.properties||{};
  const box=document.createElement("div");
  box.className="feature-popup";
  const title=document.createElement("strong");title.textContent="Atributos de la entidad";box.append(title);
  const table=document.createElement("table");
  Object.entries(props).slice(0,60).forEach(([key,value])=>{
   const tr=document.createElement("tr"),th=document.createElement("th"),td=document.createElement("td");
   th.textContent=key;td.textContent=value===null||value===undefined?"":typeof value==="object"?JSON.stringify(value):String(value);
   tr.append(th,td);table.append(tr);
  });
  if(!table.children.length){const p=document.createElement("p");p.textContent="La entidad no contiene atributos.";box.append(p)}
  else box.append(table);
  layer.bindPopup(box,{maxWidth:360});
 }
 function addLayer(name,layer,kind="Vectorial",meta={}){
  const id=makeId();layer.addTo(map);overlays.set(id,{name,layer,kind,visible:true,opacity:1,meta});renderLayers();setStatus("Capa añadida · "+name);return id;
 }
 function renderLayers(){
  const box=document.getElementById("layer-list");box.innerHTML="";
  if(!overlays.size){box.innerHTML='<p class="empty">Agregue una capa para comenzar.</p>';return}
  const groups={Raster:[],Vectorial:[],Servicios:[]};
  overlays.forEach((item,id)=>groups[item.kind==="Raster"?"Raster":item.kind==="Servicios"?"Servicios":"Vectorial"].push([id,item]));
  Object.entries(groups).forEach(([group,items])=>{
   if(!items.length)return;
   const heading=document.createElement("div");heading.className="layer-group-title";heading.textContent=group;box.append(heading);
   items.forEach(([id,item])=>{
    const row=document.createElement("div");row.className="layer-card";
    const top=document.createElement("div");top.className="layer-card-top";
    const check=document.createElement("input");check.type="checkbox";check.checked=item.visible;check.title="Mostrar u ocultar";
    check.addEventListener("change",()=>{item.visible=check.checked;if(item.visible)item.layer.addTo(map);else map.removeLayer(item.layer)});
    const name=document.createElement("span");name.className="layer-name";name.textContent=item.name;name.title=item.name;
    const zoom=document.createElement("button");zoom.className="layer-action";zoom.textContent="⌖";zoom.title="Acercar a la capa";
    zoom.addEventListener("click",()=>{const b=item.layer.getBounds?.();if(b?.isValid?.())map.fitBounds(b,{padding:[25,25]});else setStatus("La capa no proporciona una extensión consultable")});
    const remove=document.createElement("button");remove.className="layer-action remove";remove.textContent="×";remove.title="Quitar capa";
    remove.addEventListener("click",()=>{map.removeLayer(item.layer);overlays.delete(id);renderLayers();setStatus("Capa retirada")});
    top.append(check,name,zoom,remove);
    const opacity=document.createElement("div");opacity.className="opacity-control";
    const label=document.createElement("label");label.textContent="Opacidad";
    const slider=document.createElement("input");slider.type="range";slider.min="0";slider.max="100";slider.value=Math.round(item.opacity*100);
    slider.addEventListener("input",()=>{item.opacity=Number(slider.value)/100;item.layer.setOpacity?.(item.opacity);label.textContent="Opacidad · "+slider.value+"%"});
    label.textContent="Opacidad · "+slider.value+"%";opacity.append(label,slider);row.append(top,opacity);box.append(row);
   });
  });
 }
 document.getElementById("basemap").addEventListener("change",e=>{map.removeLayer(currentBase);currentBase=base[e.target.value];currentBase.addTo(map)});
 const geoStyle={color:"#0E7490",weight:2,fillColor:"#14B8A6",fillOpacity:.18};
 function addGeoJSON(data,name,meta={}){
  const layer=L.geoJSON(data,{style:geoStyle,pointToLayer:(_,latlng)=>L.circleMarker(latlng,{radius:5,color:"#0E7490",fillColor:"#14B8A6",fillOpacity:.8}),onEachFeature:featurePopup});
  addLayer(name,layer,"Vectorial",meta);if(layer.getBounds().isValid())map.fitBounds(layer.getBounds(),{padding:[20,20]});
 }
 document.getElementById("geojson-file").addEventListener("change",async e=>{
  const file=e.target.files[0];if(!file)return;
  try{addGeoJSON(JSON.parse(await file.text()),file.name,{origin:"local"})}
  catch(err){alert("No se pudo leer el GeoJSON. Verifique que el archivo sea válido.");}
  e.target.value="";
 });
 document.getElementById("shapefile-file").addEventListener("change",async e=>{
  const file=e.target.files[0];if(!file)return;
  setStatus("Procesando Shapefile ZIP…");
  try{
   if(typeof shp!=="function")throw new Error("No se ha cargado el lector Shapefile. Recargue la página.");
   const parsed=await shp(await file.arrayBuffer());
   const collections=Array.isArray(parsed)?parsed:[parsed];
   if(!collections.length)throw new Error("El ZIP no contiene capas Shapefile reconocibles.");
   collections.forEach((fc,i)=>{
    const label=fc.fileName||fc.name||file.name.replace(/\.zip$/i,"");
    addGeoJSON(fc,collections.length>1?label+" ("+(i+1)+")":label,{origin:"local",format:"Shapefile ZIP"});
   });
   setStatus("Shapefile cargado localmente · "+file.name);
  }catch(err){console.error(err);alert("No fue posible leer el ZIP. Incluya los archivos .shp, .shx y .dbf (y .prj si está disponible) en el mismo ZIP. Detalle: "+err.message);setStatus("Error al cargar Shapefile");}
  e.target.value="";
 });
 async function addRaster(source,name,meta={}){
  if(typeof parseGeoraster!=="function"||typeof GeoRasterLayer!=="function")throw new Error("No se cargó el lector GeoTIFF. Recargue la página e intente nuevamente.");
  const raster=await parseGeoraster(source);
  const layer=new GeoRasterLayer({georaster:raster,opacity:0.85,resolution:256});
  addLayer(name,layer,"Raster",meta);const bounds=layer.getBounds();if(bounds?.isValid?.())map.fitBounds(bounds,{padding:[20,20]});
 }
 document.getElementById("geotiff-file").addEventListener("change",async e=>{
  const file=e.target.files[0];if(!file)return;setStatus("Leyendo GeoTIFF…");
  try{await addRaster(await file.arrayBuffer(),file.name,{origin:"local"});setStatus("GeoTIFF cargado localmente · "+file.name)}
  catch(err){console.error(err);alert("No fue posible visualizar el GeoTIFF: "+err.message);setStatus("Error al cargar GeoTIFF")}
  e.target.value="";
 });
 document.getElementById("add-cog").addEventListener("click",async()=>{
  const url=prompt("URL HTTPS del GeoTIFF optimizado para nube (COG):");if(!url)return;
  if(!/^https:\/\//i.test(url.trim())){alert("Por seguridad, ingrese una URL HTTPS.");return}
  const name=prompt("Nombre de la capa:","Raster COG");if(!name)return;setStatus("Conectando raster COG…");
  try{await addRaster(url.trim(),name,{origin:"remote",type:"COG"});setStatus("Raster COG conectado · "+name)}
  catch(err){console.error(err);alert("No se pudo leer el COG. Verifique URL, permisos CORS y compatibilidad del archivo.");setStatus("Error al conectar COG")}
 });
 document.getElementById("add-wms").addEventListener("click",()=>{
  const url=prompt("URL del servicio WMS, por ejemplo https://servidor/geoserver/wms");if(!url)return;
  const clean=url.trim();const name=prompt("Nombre para mostrar:","Servicio WMS");if(!name)return;
  const layerName=prompt("Nombre técnico de la capa (parámetro LAYERS):");if(!layerName)return;
  try{const layer=L.tileLayer.wms(clean,{layers:layerName,format:"image/png",transparent:true,version:"1.1.1",attribution:"Servicio WMS externo"});addLayer(name,layer,"Servicios",{origin:"remote",type:"WMS"})}
  catch(err){alert("No se pudo crear la capa WMS. Revise la URL y el nombre de capa.")}
 });
 async function addPublishedLayer(item){
  const meta={origin:"catalog",source:item.source||"",year:item.year||"",scale:item.scale||"",crs:item.crs||"",description:item.description||""};
  if(item.type==="wms"){
   const layer=L.tileLayer.wms(item.url,{layers:item.layers,format:"image/png",transparent:true,version:item.version||"1.1.1",attribution:item.attribution||item.source||"Servicio WMS"});
   addLayer(item.name,layer,"Servicios",meta);
  }else if(item.type==="geojson"){
   const response=await fetch(item.url);if(!response.ok)throw new Error("HTTP "+response.status);
   addGeoJSON(await response.json(),item.name,meta);
  }else if(item.type==="cog"){
   await addRaster(item.url,item.name,meta);
  }else if(item.type==="xyz"){
   const layer=L.tileLayer(item.url,{maxZoom:item.maxZoom||19,attribution:item.attribution||item.source||""});
   addLayer(item.name,layer,"Servicios",meta);
  }else throw new Error("Tipo de servicio no soportado: "+item.type);
 }
 map.on("mousemove",e=>setStatus("Lat "+e.latlng.lat.toFixed(5)+" · Lon "+e.latlng.lng.toFixed(5)+" · Zoom "+map.getZoom()));
 map.on("zoomend",()=>{if(!map.getCenter())return;setStatus("Zoom "+map.getZoom()+" · "+map.getCenter().lat.toFixed(4)+", "+map.getCenter().lng.toFixed(4))});
 document.getElementById("zoom-home").addEventListener("click",()=>map.setView([-1.5,-78.4],6));
 window.ESTRATO_MAP={map,addLayer,addGeoJSON,addRaster,addPublishedLayer,overlays,setStatus};
})();