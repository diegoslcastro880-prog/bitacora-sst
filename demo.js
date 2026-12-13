function examples(now) {
  function day(delta){
    const date = new Date(now+'T12:00:00Z');
    date.setUTCDate(date.getUTCDate()+delta);
    return date.toISOString().slice(0,10);
  }
  // Casos ficticios. Las prioridades y los plazos son solo ilustrativos.
  return [
    ['Escombros en ruta peatonal','Torre Norte','Piso 3 · Pasillo A','Cuadrilla de aseo','Alta',-2,'En curso','Retirar los escombros y comprobar que la ruta quede despejada.'],
    ['Señal de salida poco visible','Parque Central','Sótano 1 · Acceso B','Equipo de señalización','Media',-1,'Abierto','Revisar la ubicación de la señal y documentar su visibilidad desde el acceso.'],
    ['Material fuera de la zona de acopio','Torre Norte','Piso 5 · Zona común','Residente de obra','Media',0,'En curso','Trasladar el material a la zona definida y verificar el orden del área.'],
    ['Registro de inspección incompleto','Edificio Mirador','Almacén · Recepción','Auxiliar de almacén','Baja',1,'Abierto','Revisar los campos faltantes con el responsable y registrar únicamente datos verificables.'],
    ['Demarcación de paso desgastada','Parque Central','Nivel 1 · Entrada','Equipo de señalización','Media',2,'En curso','Renovar la demarcación y verificar su continuidad en el recorrido.'],
    ['Recipientes sin identificar','Torre Norte','Piso 2 · Punto ecológico','Gestión ambiental','Media',3,'Abierto','Identificar los recipientes del punto ecológico y verificar el rotulado.'],
    ['Cartelera desactualizada','Edificio Mirador','Oficina de obra','Auxiliar de obra','Baja',4,'Abierto','Reemplazar la programación anterior por la versión vigente.'],
    ['Herramientas en pasillo','Parque Central','Nivel 2 · Taller','Encargado de taller','Alta',-1,'Cerrado','Retirar las herramientas y asignar un lugar de almacenamiento.','Se verificó el pasillo despejado y las herramientas en el estante. Registro de ejemplo 08.'],
    ['Rótulo de residuos ilegible','Torre Norte','Piso 1 · Patio','Gestión ambiental','Baja',-2,'Cerrado','Sustituir el rótulo y comprobar su legibilidad.','Se comprobó que el nuevo rótulo se lee desde el acceso. Registro de ejemplo 09.'],
    ['Cajas en zona de circulación','Edificio Mirador','Bodega · Pasillo B','Auxiliar de almacén','Media',-3,'Cerrado','Reubicar las cajas en los estantes asignados.','Se verificó el paso libre en el pasillo B. Registro de ejemplo 10.'],
    ['Lista de contactos sin actualizar','Parque Central','Oficina de obra','Auxiliar de obra','Baja',-4,'Cerrado','Revisar y actualizar el listado con administración.','Se cotejó la lista con la versión vigente de administración. Registro de ejemplo 11.'],
    ['Cinta de demarcación deteriorada','Torre Norte','Patio · Acopio','Residente de obra','Media',-5,'Cerrado','Revisar y restablecer la demarcación del acopio.','Se verificó la continuidad de la demarcación. Registro de ejemplo 12.']
  ].map(([title,site,place,owner,priority,days,state,action,evidence=''],i)=>({
    id:i+1,title,site,place,owner,priority,date:day(Math.min(-1,days-4)),due:day(days),state,action,
    evidence,verifier:evidence?'Inspección SST (ejemplo)':'',closed:evidence?day(days):''
  }));
}
