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
 function addLayer(name,layer,kind="Vectorial"){
  const id=makeId();layer.addTo(map);overlays.set(id,{name,layer,kind,visible:true,opacity:1});renderLayers();setStatus("Capa añadida · "+name);return id;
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
 document.getElementById("geojson-file").addEventListener("change",async e=>{
  const file=e.target.files[0];if(!file)return;
  try{const data=JSON.parse(await file.text());const layer=L.geoJSON(data,{style:{color:"#176b50",weight:2,fillOpacity:.18},pointToLayer:(_,latlng)=>L.circleMarker(latlng,{radius:5,color:"#176b50"})});
   addLayer(file.name,layer,"Vectorial");if(layer.getBounds().isValid())map.fitBounds(layer.getBounds(),{padding:[20,20]});
  }catch(err){alert("No se pudo leer el GeoJSON. Verifique que el archivo sea válido.");}
  e.target.value="";
 });
 async function addRaster(source,name){
  if(typeof parseGeoraster!=="function"||typeof GeoRasterLayer!=="function")throw new Error("No se cargó el lector GeoTIFF. Recargue la página e intente nuevamente.");
  const raster=await parseGeoraster(source);
  const layer=new GeoRasterLayer({georaster:raster,opacity:0.85,resolution:256});
  addLayer(name,layer,"Raster");const bounds=layer.getBounds();if(bounds?.isValid?.())map.fitBounds(bounds,{padding:[20,20]});
 }
 document.getElementById("geotiff-file").addEventListener("change",async e=>{
  const file=e.target.files[0];if(!file)return;setStatus("Leyendo GeoTIFF…");
  try{await addRaster(await file.arrayBuffer(),file.name);setStatus("GeoTIFF cargado localmente · "+file.name)}
  catch(err){console.error(err);alert("No fue posible visualizar el GeoTIFF: "+err.message);setStatus("Error al cargar GeoTIFF")}
  e.target.value="";
 });
 document.getElementById("add-cog").addEventListener("click",async()=>{
  const url=prompt("URL HTTPS del GeoTIFF optimizado para nube (COG):");if(!url)return;
  if(!/^https:\/\//i.test(url.trim())){alert("Por seguridad, ingrese una URL HTTPS.");return}
  const name=prompt("Nombre de la capa:", "Raster COG");if(!name)return;setStatus("Conectando raster COG…");
  try{await addRaster(url.trim(),name);setStatus("Raster COG conectado · "+name)}
  catch(err){console.error(err);alert("No se pudo leer el COG. Verifique URL, permisos CORS y compatibilidad del archivo.");setStatus("Error al conectar COG")}
 });
 document.getElementById("add-wms").addEventListener("click",()=>{
  const url=prompt("URL del servicio WMS, por ejemplo https://servidor/geoserver/wms");if(!url)return;
  const clean=url.trim();const name=prompt("Nombre para mostrar:","Servicio WMS");if(!name)return;
  const layerName=prompt("Nombre técnico de la capa (parámetro LAYERS):");if(!layerName)return;
  try{const layer=L.tileLayer.wms(clean,{layers:layerName,format:"image/png",transparent:true,version:"1.1.1",attribution:"Servicio WMS externo"});addLayer(name,layer,"Servicios")}
  catch(err){alert("No se pudo crear la capa WMS. Revise la URL y el nombre de capa.")}
 });
 map.on("mousemove",e=>setStatus("Lat "+e.latlng.lat.toFixed(5)+" · Lon "+e.latlng.lng.toFixed(5)+" · Zoom "+map.getZoom()));
 map.on("zoomend",()=>{if(!map.getCenter())return;setStatus("Zoom "+map.getZoom()+" · "+map.getCenter().lat.toFixed(4)+", "+map.getCenter().lng.toFixed(4))});
 document.getElementById("zoom-home").addEventListener("click",()=>map.setView([-1.5,-78.4],6));
 window.ESTRATO_MAP={map,addLayer,overlays};
})();