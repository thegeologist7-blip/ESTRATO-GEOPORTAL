# ESTRATO GEOportal

Geoportal técnico de ESTRATO GEOESTUDIOS & LABORATORIO S.A.S.

## Primera versión
- Visor Leaflet con mapas base OSM, Esri World Imagery y OpenTopoMap.
- Carga local de GeoJSON.
- Incorporación manual de servicios WMS.
- Catálogo inicial de productos cartográficos.
- Diseño adaptable a dispositivos móviles.

## Publicación en GitHub Pages
1. Crear un repositorio público llamado `ESTRATO-GEOPORTAL`.
2. Subir el contenido completo de esta carpeta a la raíz de la rama `main`.
3. Abrir **Settings → Pages**.
4. En **Build and deployment**, elegir **Deploy from a branch**.
5. Seleccionar `main` y `/ (root)`, guardar.
6. Esperar la publicación. La URL habitual será `https://USUARIO.github.io/ESTRATO-GEOPORTAL/`.

## Estructura
- `index.html`: interfaz principal.
- `assets/css/styles.css`: estilos.
- `assets/js/map.js`: visor y carga de capas.
- `assets/js/catalog.js`: catálogo demostrativo.
- `assets/js/app.js`: inicialización de interfaz.
- `assets/img/`: identidad gráfica.

## Limitaciones y siguientes etapas
Esta versión es un frontend estático. La carga GeoJSON es local al navegador y no publica archivos para otros usuarios. El formulario WMS agrega servicios públicos o accesibles desde el navegador; el servidor debe permitir CORS.

No incorporar datos privados, credenciales, tokens ni archivos sensibles al repositorio público.

Para publicar ortofotos, DEM y hillshade de gran tamaño se recomienda convertirlos a Cloud Optimized GeoTIFF (COG) y servirlos con TiTiler o un servicio equivalente. Para capas vectoriales multiusuario, administración, autenticación y descargas controladas se requiere backend, almacenamiento y base de datos espacial (por ejemplo PostGIS).

## Datos de demostración
El catálogo contiene categorías ilustrativas, no datos cartográficos oficiales. Añadir fuente, fecha, escala/resolución, CRS, licencia y responsable antes de publicar cada conjunto de datos.

## Licencia
Definir licencia del código y condiciones de uso de los datos antes de una publicación operativa.
