# Bitácora SST

Aplicación en español para registrar hallazgos de seguridad y salud en el trabajo en obras, asignar responsables y documentar la verificación del cierre. Funciona en un navegador moderno y usa la fecha de Bogotá.

## Primera prueba

1. Descarga y descomprime el proyecto. Abre `index.html` en un navegador con JavaScript habilitado. Conserva los otros archivos en la misma carpeta.
2. En **Datos de ejemplo**, selecciona **Vencidos** y abre el primer hallazgo.
3. Usa **Verificar cierre** para ensayar con información ficticia. Los ejemplos se restablecen al recargar la página.
4. Selecciona **Nuevo hallazgo** para crear un caso en **Mis registros**. Este espacio empieza vacío y está separado de los ejemplos.

Para ejecutar el proyecto con un servidor local en un equipo con Python 3, abre una terminal en la carpeta y ejecuta `python -m http.server 8080 --bind 127.0.0.1`. Abre [la aplicación local](http://127.0.0.1:8080/). Usa siempre la misma dirección y el mismo navegador para volver a tus registros. El almacenamiento al abrir archivos directamente puede variar según el navegador.

## Seguimiento

- Registra obra, ubicación, condición observada, responsable, prioridad, fechas y acción propuesta. El equipo determina la prioridad y el plazo.
- Usa **Editar** para ajustar el registro o pasar de abierto a en curso.
- Al vencer el plazo, los casos sin cierre aparecen como vencidos. El día de la fecha límite aún cuenta como en plazo.
- El cierre requiere fecha, verificador y descripción de la corrección comprobada junto con la referencia del soporte. Los archivos de evidencia se conservan aparte.
- **Informe** incluye todos los resultados filtrados, incluso los de otras páginas. Puedes imprimir el informe o descargar los datos en CSV con separador de punto y coma.
- Los ejemplos son ficticios. Las fechas y prioridades ilustran el funcionamiento del programa.

## Privacidad y límites

La aplicación guarda los datos en el almacenamiento local del navegador. No incluye sincronización, cuentas de usuario, cifrado propio, historial de ediciones ni firmas. Quien tenga acceso al mismo perfil del navegador podría ver o modificar los datos. También pueden perderse al borrar los datos del sitio o cerrar una sesión privada.

Usa cargos o identificadores internos y evita los datos sensibles. En **Mis registros**, selecciona **Copias de seguridad** para descargar el archivo JSON. Guárdalo en un lugar protegido. Para mover tus registros a otro dispositivo, abre la aplicación y restaura el JSON. La restauración reemplaza los registros del dispositivo de destino después de pedir confirmación. El límite es de 5.000 registros o el espacio disponible en el navegador, lo que ocurra primero.

Esta herramienta sirve para seguimiento personal. El equipo responsable debe verificar en campo las acciones y conservar los soportes y registros oficiales por los canales establecidos. Al corregir un cierre se reemplaza el texto anterior.

## Desarrollo

El proyecto utiliza HTML, CSS y JavaScript sin dependencias externas.

| Archivo | Función |
| --- | --- |
| `index.html` | Estructura y controles |
| `style.css` | Estilos para celular, escritorio e impresión |
| `model.js` | Validaciones, plazos, filtros, copias y exportación |
| `demo.js` | Generación de casos ficticios |
| `app.js` | Interfaz y almacenamiento local |
| `model.test.js` | Pruebas del modelo con Node.js |

Para ejecutar las pruebas con Node.js 20 o posterior, usa `node --test model.test.js`. Consulta [cómo contribuir](CONTRIBUTING.md).

## Licencia

[MIT](LICENSE)
