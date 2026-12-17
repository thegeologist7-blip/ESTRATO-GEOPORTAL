# Arquitectura técnica — ESTRATO GEOportal

## Etapa 1: frontend estático
GitHub Pages sirve HTML, CSS y JavaScript. Leaflet consume mapas base XYZ y servicios WMS. GeoJSON se carga localmente para inspección.

## Etapa 2: publicación raster
Almacenamiento de objetos compatible con S3 para COG. TiTiler genera teselas dinámicas. El frontend consume XYZ/TileJSON y metadatos.

## Etapa 3: datos vectoriales y servicios
PostGIS administra datos vectoriales. GeoServer publica WMS/WFS cuando se requiera interoperabilidad. API de catálogo registra capas, proyectos, metadatos, licencias y enlaces de descarga.

## Etapa 4: administración y seguridad
Autenticación y autorización en backend. Los proyectos privados no deben exponerse mediante URLs públicas ni secretos incluidos en JavaScript. Las descargas se autorizan en servidor y pueden utilizar URLs firmadas de corta duración.

## Reglas de publicación
Cada recurso debe documentar título, resumen, área geográfica, fecha, responsable, fuente, escala o resolución, sistema de referencia, formato, licencia, restricciones y contacto.
