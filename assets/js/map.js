(() => {
 const map = L.map("map",{zoomControl:true}).setView([-1.5,-78.4],6);
 const base = {
  osm:L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'© OpenStreetMap contributors'}),
  imagery:L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",{maxZoom:19,attribution:'Tiles © Esri'}),
  topo:L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",{maxZoom:17,attribution:'© OpenTopoMap contributors'})
 };
 let currentBase=base.osm; currentBase.addTo(map);
 const overlays = new Map();
 function addLayer(name,layer){layer.addTo(map);const id=crypto.randomUUID();overlays.set(id,{name,layer});renderLayers();return id}
 function renderLayers(){
  const box=document.getElementById("layer-list");box.innerHTML="";
  if(!overlays.size){box.innerHTML='<p class="empty">Todavía no hay capas agregadas.</p>';return}
  overlays.forEach((item,id)=>{
   const row=document.createElement("div");row.className="layer-row";
   const check=document.createElement("input");check.type="checkbox";check.checked=map.hasLayer(item.layer);
   check.addEventListener("change",()=>check.checked?item.layer.addTo(map):map.removeLayer(item.layer));
   const label=document.createElement("span");label.textContent=item.name;
   const remove=document.createElement("button");remove.textContent="×";remove.title="Quitar capa";
   remove.addEventListener("click",()=>{map.removeLayer(item.layer);overlays.delete(id);renderLayers()});
   row.append(check,label,remove);box.append(row);
  });
 }
 document.getElementById("basemap").addEventListener("change",e=>{map.removeLayer(currentBase);currentBase=base[e.target.value];currentBase.addTo(map)});
 document.getElementById("geojson-file").addEventListener("change",async e=>{
  const file=e.target.files[0];if(!file)return;
  try{const data=JSON.parse(await file.text());const layer=L.geoJSON(data,{style:{color:"#176b50",weight:2,fillOpacity:.18},pointToLayer:(_,latlng)=>L.circleMarker(latlng,{radius:5,color:"#176b50"})});
   addLayer(file.name,layer);if(layer.getBounds().isValid())map.fitBounds(layer.getBounds(),{padding:[20,20]});
  }catch(err){alert("No se pudo leer el GeoJSON. Verifique que el archivo tenga geometría y sintaxis válidas.");}
  e.target.value="";
 });
 document.getElementById("add-wms").addEventListener("click",()=>{
  const url=prompt("URL base del servicio WMS (ejemplo: https://servidor/ geoserver/wms):");if(!url)return;
  const clean=url.trim().replace(/\s+/g,"");const name=prompt("Nombre para la capa:","Servicio WMS");if(!name)return;
  const layerName=prompt("Nombre técnico de la capa (LAYERS):");if(!layerName)return;
  try{addLayer(name,L.tileLayer.wms(clean,{layers:layerName,format:"image/png",transparent:true,version:"1.1.1",attribution:"Servicio WMS externo"}));}
  catch(e){alert("No se pudo crear la capa WMS. Revise la URL y el nombre de capa.");}
 });
 document.getElementById("zoom-home").addEventListener("click",()=>map.setView([-1.5,-78.4],6));
 window.ESTRATO_MAP={map,addLayer};
})();