/* Las fechas de los registros son días de calendario en Colombia. */
const Bitacora = (() => {
  const priorities = ['Alta','Media','Baja'];
  const states = ['Abierto','En curso','Cerrado'];
  const fields = ['id','title','site','place','owner','priority','date','due','action','state','evidence','verifier','closed'];
  const lengths = { title:140,site:70,place:90,owner:70,action:900,verifier:70,evidence:900 };
  const today = () => {
    const parts = new Intl.DateTimeFormat('en-CA',{timeZone:'America/Bogota',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
    const d = Object.fromEntries(parts.map(p=>[p.type,p.value]));
    return d.year+'-'+d.month+'-'+d.day;
  };
  function isDate(s){
    if(!/^\d{4}-\d\d-\d\d$/.test(s)||s<'1900-01-01') return false;
    const date = new Date(s+'T12:00:00Z');
    return Number.isFinite(date.valueOf()) && date.toISOString().slice(0,10)===s;
  }
  function status(row,now=today()){
    if(row.state==='Cerrado') return 'Cerrado';
    return row.due<now?'Vencido':row.state;
  }
  function validate(input,now=today()){
    if(!input || !Number.isSafeInteger(input.id) || input.id<1 || input.id>999999999)
      throw Error('El número del hallazgo no es válido.');
    const row = {id:input.id};
    for (const f of fields.slice(1)){
      if(typeof input[f]!=='string') throw Error('Faltan campos del registro.');
      row[f]=input[f].trim();
      if(row[f].length>(lengths[f]||20)) throw Error('Uno de los campos supera el máximo permitido.');
    }
    if(!['title','site','place','owner','action'].every(f=>row[f])) throw Error('Completa los campos obligatorios con texto.');
    if(!states.includes(row.state)||!priorities.includes(row.priority)) throw Error('Revisa el estado y la prioridad.');
    if(!isDate(row.date)||row.date>now) throw Error('La fecha del hallazgo debe ser válida y no puede ser futura.');
    if(!isDate(row.due)||row.due<row.date) throw Error('La fecha límite debe ser igual o posterior al hallazgo.');
    if(row.state==='Cerrado'){
      if(!row.evidence||!row.verifier) throw Error('Indica qué se verificó y quién lo verificó.');
      if(!isDate(row.closed)||row.closed<row.date||row.closed>now) throw Error('La fecha de cierre debe estar entre el hallazgo y hoy.');
    }else if(row.closed||row.evidence||row.verifier) throw Error('Los datos de cierre requieren un registro cerrado.');
    return row;
  }
  function readBackup(raw,now=today()){
    const source=JSON.parse(raw);
    if(source?.format!=='bitacora-sst-v1'||!Array.isArray(source.rows)||source.rows.length>5000)
      throw Error('Usa una copia JSON de Bitácora SST con hasta 5.000 hallazgos.');
    const rows=source.rows.map(row=>validate(row,now));
    if(new Set(rows.map(r=>r.id)).size!==rows.length) throw Error('Hay códigos duplicados en la copia.');
    return rows;
  }
  const serialize = rows => JSON.stringify({format:'bitacora-sst-v1',rows},null,2);
  const code = id=>'H-'+String(id).padStart(3,'0');
  const normal = v=>v.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  function filter(rows,{q='',site='',priority='',state=''}={},now=today()){
    return rows.filter(r=>{
      const s=status(r,now);
      return (!site||site===r.site) && (!priority||priority===r.priority)
        && (!state||(state==='En plazo'?['Abierto','En curso'].includes(s):s===state))
        && normal([code(r.id),r.title,r.site,r.place,r.owner,r.action,r.verifier,r.evidence].join(' ')).includes(normal(q.trim()));
    }).sort((a,b)=> Number(a.state==='Cerrado')-Number(b.state==='Cerrado') ||
      (a.state==='Cerrado'? b.closed.localeCompare(a.closed) : a.due.localeCompare(b.due)) || b.id-a.id);
  }
  function stats(rows,now=today()){
    const closed=rows.filter(r=>r.state==='Cerrado').length;
    const late=rows.filter(r=>status(r,now)==='Vencido').length;
    return [rows.length,rows.length-closed-late,late,closed];
  }
  function csv(rows,demo=false,now=today()){
    const header=['Origen','Código','Hallazgo','Obra','Ubicación','Responsable','Prioridad','Fecha de hallazgo','Fecha límite','Estado de gestión','Situación al '+now,'Acción propuesta','Verificación y referencia de evidencia','Verificado por','Fecha de cierre'];
    const cell=v=>{
      let s=String(v).replace(/[\r\n]+/g,' ');
      if(/^[\s\u0000-\u001f]*[=+@-]/.test(s))s="'"+s;
      return '"'+s.replace(/"/g,'""')+'"';
    };
    return '\uFEFF'+[header,...rows.map(r=>[demo?'Ejemplo':'Mis registros',code(r.id),r.title,r.site,r.place,r.owner,r.priority,r.date,r.due,r.state,status(r,now),r.action,r.evidence,r.verifier,r.closed])].map(line=>line.map(cell).join(';')).join('\r\n');
  }
  return {today,priorities,states,status,validate,readBackup,serialize,code,filter,stats,csv};
})();
if(typeof module!=='undefined') module.exports=Bitacora;
