# Biblioteca pública del taller
La ruta /taller agrupa experiencias autónomas, fichas documentales y vídeos.
El catálogo está en data/taller-catalog.json. Los HTML revisados viven en
taller-content y se sirven mediante /taller/recursos/[slug] en un sandbox con
una política de seguridad restrictiva. No se ejecutan con permisos del sitio.
Las dos muestras CGI iniciales se sirven como MP4 progresivo con soporte Range;
son copias optimizadas. Para sustituirlas por Drive, usar driveId únicamente
después de verificar la reproducción anónima del archivo, y conservar créditos.
El reproductor de Drive se carga a petición del visitante.

Para nuevas publicaciones: revisar datos personales, derechos de imágenes,
música, fuentes y restricciones de redistribución; preservar créditos y licencias.
No publicar enlaces privados de Biblioteca ni archivos de trabajo. Verificar
rutas, controles, vista móvil, reproducción sin sesión y cabeceras Range.
Añadir una ficha al catálogo, ejecutar typecheck, lint, pruebas y build.
Si el vídeo aún no es accesible para visitantes, publicar solo la ficha,
sin prometer reproducción. No cambiar permisos de carpetas personales.
