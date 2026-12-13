# Cómo contribuir

Abre una incidencia con el resultado esperado, el resultado observado y los pasos para reproducirlo con datos ficticios. Indica el navegador y, si se trata de un problema de diseño, el ancho aproximado de la pantalla.

Evita publicar registros reales, fotografías de obra, nombres de contratistas, datos de personas, copias JSON o exportaciones. Si detectas un problema que compromete la privacidad, comunícalo al responsable del repositorio por un canal privado.

Para proponer un cambio, crea una rama y describe en la solicitud de incorporación qué problema resuelve. Incluye pruebas cuando cambien los filtros, las reglas de estado o las copias de seguridad.

Antes de enviar el cambio, ejecuta `node --test model.test.js` y verifica en un navegador las siguientes operaciones con datos ficticios.

- Registra un caso nuevo y comprueba que solo aparezca en Mis registros.
- Revisa los conteos de vencidos antes y después de guardar una verificación.
- Filtra por obra y compara el informe con el CSV.
- Prueba una restauración en un perfil de navegador vacío.
