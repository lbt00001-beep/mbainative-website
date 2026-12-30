# Biblioteca pública del taller
La ruta /taller agrupa experiencias autónomas, fichas documentales y vídeos.
El catálogo está en data/taller-catalog.json. Los HTML revisados viven en
taller-content y se sirven mediante /taller/recursos/[slug] en un sandbox con
una política de seguridad restrictiva. No se ejecutan con permisos del sitio.
Los vídeos se reproducen desde Drive sin almacenar MP4 en el hosting. Usar driveId
únicamente después de verificar el permiso de lector para cualquiera con el enlace
y la vista anónima. Conservar créditos y portada propia de cada obra.
Las ilustraciones SVG originales se generan con scripts/generate-taller-covers.py;
las portadas de vídeo son fotogramas atribuidos. El generador exige una escena
específica por producto, sin reutilizar una imagen genérica.
Para nuevas publicaciones: revisar datos personales, derechos de imágenes,
música, fuentes y restricciones de redistribución; preservar créditos y licencias.
No publicar enlaces privados de Biblioteca ni archivos de trabajo. Verificar
rutas, controles, vista móvil, reproducción sin sesión y cabeceras Range.
Añadir una ficha al catálogo, ejecutar typecheck, lint, pruebas y build.
Si el vídeo aún no es accesible para visitantes, publicar solo la ficha,
sin prometer reproducción. No cambiar permisos de carpetas personales.
