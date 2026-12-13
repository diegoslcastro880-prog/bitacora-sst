'use strict';
const B=Bitacora;
const $=id=>document.getElementById(id);
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
  board:'M9 5H6a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3 M9 3h6v4H9z M8 13l3 3 5-6',
  chart:'M4 20V10m6 10V4m6 16v-7m5 7H2',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 5 2.3c-1.5 1.2-2 1.4-2 2.7m0 3h.01',
  layers:'m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',down:'m6 9 6 6 6-6',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',plus:'M12 4v16M4 12h16',
  print:'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6z',
  calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 6v6l4 2',
  warning:'M10.4 4a1.9 1.9 0 0 1 3.2 0l8.1 14a1.8 1.8 0 0 1-1.6 2.8H3.9a1.8 1.8 0 0 1-1.6-2.8z M12 9v4m0 4h.01',
  check:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M7.5 12l3 3 6-6',
  search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0 M16 16l5 5',
  building:'M3 21h18M5 21V3h10v18m0-13h5v13M8.5 7h3m-3 4h3m-3 4h3M10 21v-3',
  filter:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  flag:'M5 21V4c5-5 9 4 15 0v10c-6 4-10-5-15 0',
  right:'m9 6 6 6-6 6',left:'m15 6-6 6 6 6',
  close:'m6 6 12 12M6 18 18 6',device:'M8 2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2V4q0-2 2-2M11 18h2',
  upload:'M12 16V3m-5 5 5-5 5 5M4 16v4h16v-4',copy:'M8 8h13v13H8zM4 15H3V3h12v1'
};
const icon=k=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
const crane=`<svg class="crane" aria-hidden="true" viewBox="0 0 154 132" preserveAspectRatio="xMaxYMax meet" fill="none">
<g stroke="#7db2dc" opacity=".53" stroke-width="1.2"><path d="M0 132v-16h15v-16h19v10h13V89h19v43M98 132V82h22v-9h26v59M104 91h42m-42 9h42m-42 10h42m-42 10h42M113 82v50m12-59v59m11-59v59M22 106v26m6-26v26M54 93v39m6-39v39"/></g>
<g stroke="#a9d7fc" stroke-width="1.35" stroke-linejoin="round" opacity=".9"><path d="M79 132V44h12v88m-12 0 12-12-12-13 12-13-12-13 12-13-12-12 12-12m-12 0 6-28 6 20m-70 0 64-20 44 20M16 44l5-8h117v8zm5-8 7 8 7-8 7 8 7-8 7 8 7-8 7 8 7-8 7 8 7-8 7 8 7-8 7 8 7-8 7 8 7-8M91 44v13h12V44m-6 0v13m24-13v9h14v-9M37 44v21m4-21v21l-2 4v3q4 2 2 4t-5-1"/></g>
<path stroke="#ffce68" stroke-width="2" d="M16 44h122M79 44v88m12-88v88"/><rect x="28" y="79" width="19" height="6" rx="1" fill="#ffce68"/><path d="m28 79 10-4 9 4" stroke="#ffce68"/></svg>`;
const fmt=(s,long=false)=>new Intl.DateTimeFormat('es-CO',long?{dateStyle:'full',timeZone:'UTC'}:{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(s+'T12:00:00Z')).replace(/\./g,'').replace(/ de /g,long?' de ':' ');
const recordKey='bitacora.sst.v1';
let now=B.today(), data=[], sample=examples(now),demo=true,report=false, page=1, matches=[],timer,readOnly=false, lastRaw=null;
const pageSize=8;
try{
  lastRaw=localStorage.getItem(recordKey);
  if(lastRaw!==null)data=B.readBackup(lastRaw);
  demo=localStorage.getItem(recordKey+'.view')!=='personal'&&(!data.length||localStorage.getItem(recordKey+'.view')==='demo');
}catch{lock('No se pudo leer el almacenamiento del navegador. Para proteger tus datos, solo puedes probar los ejemplos. Revisa los permisos del navegador.');}
function lock(message){readOnly=true;$('problem').textContent=message;$('problem').hidden=false}
function persist(rows){
  if(readOnly)throw Error('El almacenamiento está bloqueado. Recarga la página antes de guardar.');
  if(rows.length>5000)throw Error('Se alcanzó el límite de 5.000 hallazgos.');
  if(localStorage.getItem(recordKey)!==lastRaw)throw Error('Hay cambios en otra pestaña. Recarga esta página antes de guardar.');
  const next=B.serialize(rows);
  try{localStorage.setItem(recordKey,next)}catch{throw Error('No se pudo guardar. Revisa los permisos y el espacio disponible en este navegador.')}
  lastRaw=next;data=rows;
}
function toast(msg){
  clearTimeout(timer);$('toast').textContent=msg;$('toast').hidden=false;
  timer=setTimeout(()=>$('toast').hidden=true,4100);
}
function reset(){['site','priority','search','state'].forEach(k=>$(k).value='');page=1}
function switchMode(isDemo){
  demo=isDemo;report=false;
  try{localStorage.setItem(recordKey+'.view',demo?'demo':'personal')}catch{}
  reset();render();
}
const tally=n=>n+(n===1?' hallazgo':' hallazgos');
const workspace=()=>demo?'Datos de ejemplo':'Mis registros';
const rows=()=>demo?sample:data;
const filters=()=>({q:$('search').value,site:$('site').value,priority:$('priority').value,state:$('state').value});
function badge(r){
  const s=B.status(r,now);
  return '<span class="badge s'+[...B.states,'Vencido'].indexOf(s)+'">'+s+'</span>';
}
function priority(r){
  const n=3-B.priorities.indexOf(r.priority);
  const color=['','#29805b','#db8916','#e24e51'][n];
  return '<span class="priority"><svg viewBox="0 0 16 16" aria-hidden="true">'+[1,2,3].map(i=>'<rect rx="1" x="'+(5*i-4)+'" y="'+(14-i*4)+'" width="3.4" height="'+(i*4+1)+'" fill="'+(i<=n?color:'#dbe2eb')+'"/>').join('')+'</svg>'+r.priority+'</span>';
}
function tableRow(r){
  const initials=r.owner.split(/\s+/).filter(w=>w.length>2).slice(0,2).map(w=>w[0]).join('').toUpperCase()||r.owner[0];
  return `<tr data-id="${r.id}"><td><button aria-label="Ver ${B.code(r.id)} · ${esc(r.title)}">${esc(r.title)}</button><small>${B.code(r.id)}</small></td>
    <td>${esc(r.site)}<small>${esc(r.place)}</small></td><td><span class="who"><span aria-hidden="true" class="avatar c${r.owner.length%4}">${esc(initials)}</span>${esc(r.owner)}</span></td>
    <td>${priority(r)}</td><td class="mono ${B.status(r,now)==='Vencido'?'late':''}">${fmt(r.due)}</td><td>${badge(r)}</td><td>${icon('right')}</td></tr>`;
}
function updateSummary(base,f){
  const counts=B.stats(base,now);
  const tiles=[['Total','','','',''],['En plazo','En plazo','clock','#2c75e4','#e8f2ff'],['Vencidos','Vencido','warning','#e45254','#ffeded'],['Cerrados','Cerrado','check','#12a477','#def7ef']];
  $('summary').innerHTML=tiles.map(([name,key,symbol,color,pale],i)=>
    `<button class="tile ${i?'':'total'}" aria-label="${name} · ${counts[i]}" aria-pressed="${!!f.state&&f.state===key}" data-state="${key}" style="--accent:${color};--pale:${pale}">
       <span class="label">${name}</span><span class="num">${counts[i]}</span>
       ${i?`<span class="bubble">${icon(symbol)}</span><span class="meter"><span style="width:${100*counts[i]/(counts[0]||1)}%"></span></span>`:crane}
     </button>`).join('');
}
function render(){
  now=B.today();
  const current=$('site').value;
  const sites=[...new Set(rows().map(r=>r.site))].sort((a,b)=>a.localeCompare(b,'es'));
  $('site').replaceChildren(new Option(matchMedia('(max-width: 420px)').matches?'Obra':'Todas las obras',''),...sites.map(s=>new Option(s,s)));
  if(sites.includes(current))$('site').value=current;
  const f=filters();
  matches=B.filter(rows(),f,now);
  $('space').innerHTML=icon('layers')+workspace()+icon('down');
  $('heading').textContent=report?'Informe de seguimiento':'Hallazgos de obra';
  const date=fmt(now,true);
  $('day').innerHTML=icon('calendar')+date[0].toUpperCase()+date.slice(1);
  $('listTab').setAttribute('aria-pressed',String(!report));$('reportTab').setAttribute('aria-pressed',String(report));
  $('create').hidden=report;$('print').hidden=!report;
  $('export').disabled=matches.length===0;$('print').disabled=!matches.length;
  $('report').hidden=!report;$('register').hidden=report;
  $('storage').textContent=demo?'Los ejemplos se restablecen al recargar.':'Datos guardados solo en este navegador.';
  $('backups').textContent=demo?'Ir a mis registros':'Copias de seguridad';
  updateSummary(report?matches:B.filter(rows(),{...f,state:''},now),report?{}:f);
  for(const k of ['state','site','priority'])$(k).classList.toggle('active',!!$(k).value);
  const active=Object.values(f).some(Boolean);
  $('filterNote').hidden=!active;
  $('filterNote').innerHTML='<span>'+matches.length+' de '+tally(rows().length)+'</span><button class="link" id="clear">Quitar filtros</button>';
  $('clear').onclick=()=>{reset();render()};
  if(report){showReport(f);return}
  const pages=Math.max(1,Math.ceil(matches.length/pageSize));
  page=Math.min(page,pages);
  const start=(page-1)*pageSize;
  $('rows').innerHTML=matches.slice(start,start+pageSize).map(tableRow).join('');
  $('empty').hidden=!!matches.length;
  $('empty').innerHTML=icon(active?'search':'board')+(active?'<h3>Sin coincidencias</h3><p>Prueba otro término o quita los filtros.</p>':'<h3>Tu bitácora está lista</h3><p>Selecciona «Nuevo hallazgo» para registrar tu primera observación.</p><button class="link" id="tryDemo">Ver datos de ejemplo</button>');
  if($('tryDemo'))$('tryDemo').onclick=()=>switchMode(true);
  $('pager').hidden=!matches.length;
  $('pager').innerHTML=`<span>${start+1}–${Math.min(start+pageSize,matches.length)} de ${tally(matches.length)}</span><div><button aria-label="Página anterior" id="prev" ${page===1?'disabled':''}>${icon('left')}</button><span class="pageNum">${page} / ${pages}</span><button aria-label="Página siguiente" id="next" ${page===pages?'disabled':''}>${icon('right')}</button></div>`;
  const move=n=>{page+=n;render();$('register').scrollIntoView({block:'start'})};
  $('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1);
}
function showReport(f){
  const group=new Map();
  for(const r of matches){if(!group.has(r.site))group.set(r.site,[]);group.get(r.site).push(r)}
  const label=Object.values(f).filter(Boolean).map(esc).join(' · ');
  $('report').innerHTML=`<div class="between"><strong>${workspace()} · ${tally(matches.length)}</strong><button class="link" id="changeFilters">Modificar filtros</button></div>
    <p>${label?'Filtros aplicados · '+label:'Todas las obras y estados'}</p>
    <h2>Resumen por obra</h2><article>${[...group].map(([site,items])=>{
    const [n,open,late,closed]=B.stats(items,now);
    return `<div class="group"><div class="between"><strong>${esc(site)}</strong><b>${n} en total</b></div><small>En plazo · ${open} &nbsp; Vencidos · ${late} &nbsp; Cerrados · ${closed}</small></div>`;
  }).join('')||'Sin hallazgos para incluir. Regresa al listado para revisar los filtros o crear un registro.'}</article>
    ${matches.length?'<h2>Detalle de los hallazgos</h2>':''}${matches.map(r=>`<article><div class="between">${badge(r)}${priority(r)}</div><h3>${B.code(r.id)} · ${esc(r.title)}</h3>
    <p>${esc(r.site)} · ${esc(r.place)} · ${esc(r.owner)}</p><p>Registro del ${fmt(r.date)} · Fecha límite del ${fmt(r.due)} · ${r.state}</p>
    <p><b>Acción propuesta</b> · ${esc(r.action)}</p>${r.closed?`<p><b>Cierre del ${fmt(r.closed)}</b> · ${esc(r.verifier)}</p><p>${esc(r.evidence)}</p>`:''}</article>`).join('')}`;
  $('changeFilters').onclick=()=>$('listTab').click();
}
const dialog=$('modal');
function popup(title,html,buttons='',submit){
  dialog.innerHTML=`<form id="entry"><div class="dialogtop"><h2 id="dialogTitle">${esc(title)}</h2><button type="button" id="dismiss" aria-label="Cerrar ventana">${icon('close')}</button></div>
  <div class="dialogbody">${html}<p role="alert" hidden id="error"></p></div>${buttons?'<div class="dialogfoot">'+buttons+'</div>':''}</form>`;
  $('dismiss').onclick=()=>dialog.close();
  if($('cancel'))$('cancel').onclick=()=>dialog.close();
  $('entry').onsubmit=e=>{
    e.preventDefault();
    try{if(submit)submit(Object.fromEntries(new FormData(e.target)))}
    catch(err){warn(err.message)}
  };
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
function warn(message){
  $('error').textContent=message;$('error').hidden=false;$('error').scrollIntoView({block:'center'});
}
const cancel='<button type="button" class="btn" id="cancel">Cancelar</button>';
const saveLabel=label=>cancel+'<button class="btn primary" type="submit">'+label+'</button>';
const choice=(key,symbol,title,description,selected=false)=>
  `<button type="button" class="choice ${selected?'selected':''}" id="${key}">${icon(symbol)}<span>${title}<small>${description}</small></span></button>`;
function spaces(){
  popup('Espacio de trabajo',choice('personal','board','Mis registros',tally(data.length)+' en este navegador.',!demo)+choice('example','layers','Datos de ejemplo','Explora 12 casos ficticios. Los cambios se pierden al recargar.',demo));
  $('personal').onclick=()=>{dialog.close();switchMode(false)};
  $('example').onclick=()=>{dialog.close();switchMode(true)};
}
const demoNote='<div class="notice">Caso ficticio. Los cambios del ejemplo se pierden al recargar.</div>';
function details(r){
  const pair=(label,v,wide=false)=>`<div class="${wide?'wide':''}"><dt>${label}</dt><dd>${esc(v)}</dd></div>`;
  popup(B.code(r.id)+' · '+(demo?'Ejemplo':'Detalle del hallazgo'),`
    <div class="between">${badge(r)}${priority(r)}</div><h3 class="recordTitle">${esc(r.title)}</h3>
    <dl>${pair('Obra',r.site)}${pair('Ubicación',r.place)}${pair('Responsable',r.owner)}${pair('Estado de gestión',r.state)}
    ${pair('Fecha del hallazgo',fmt(r.date))}${pair('Fecha límite',fmt(r.due))}${pair('Acción propuesta',r.action,true)}
    ${r.closed?pair('Fecha de cierre',fmt(r.closed))+pair('Verificado por',r.verifier)+pair('Verificación y evidencia',r.evidence,true):''}</dl>
    <button type="button" class="link" id="copy">${icon('copy')} Copiar resumen</button>`,
    r.closed?'<button type="button" class="btn" id="cancel">Volver</button><button type="button" class="btn primary" id="fix">Corregir cierre</button>':
    '<button type="button" class="btn" id="edit">Editar</button><button type="button" class="btn primary" id="finish">Verificar cierre</button>');
  if(r.closed)$('fix').onclick=()=>closeForm(r);
  else{$('edit').onclick=()=>editForm(r);$('finish').onclick=()=>closeForm(r)}
  $('copy').onclick=async()=>{
    const lines=[(demo?'[EJEMPLO] ':'')+B.code(r.id)+' · '+r.title,r.site+' · '+r.place,
      'Responsable · '+r.owner,'Prioridad · '+r.priority,'Estado · '+B.status(r,now)+(B.status(r,now)==='Vencido'?' ('+r.state+')':''),
      'Hallazgo del '+fmt(r.date)+' · Plazo hasta el '+fmt(r.due),'Acción propuesta · '+r.action];
    if(r.closed)lines.push('Cierre verificado el '+fmt(r.closed)+' por '+r.verifier,r.evidence);
    const summary=lines.join('\n');
    try{await navigator.clipboard.writeText(summary);$('copy').textContent='Resumen copiado'}
    catch{popup('Copia el resumen','<textarea aria-label="Resumen" readonly rows="11" id="plain">'+esc(summary)+'</textarea>');$('plain').select()}
  };
}
function commit(input,isNew=false){
  const record=B.validate(input,B.today());
  const useDemo=demo&&!isNew;
  const revised=isNew?[...data,record]:rows().map(r=>r.id===record.id?record:r);
  if(useDemo)sample=revised;else persist(revised);
  dialog.close();
  if(isNew){
    switchMode(false);
    page=Math.floor(matches.findIndex(r=>r.id===record.id)/pageSize)+1;
    render();
  }else render();
  toast((useDemo?'Ejemplo · ':'')+B.code(record.id)+(isNew?' guardado en Mis registros.':record.closed?' · Cierre guardado.':' actualizado.'));
}
const options=(list,value)=>list.map(v=>'<option '+(v===value?'selected':'')+'>'+v+'</option>').join('');
function editForm(record){
  const r=record||{title:'',site:demo?'':$('site').value,place:'',owner:'',priority:'',date:B.today(),due:'',action:'',state:'Abierto',closed:'',verifier:'',evidence:''};
  const input=(label,key,size,extra='',klass='flexible')=>`<label class="${klass}">${label}<input required name="${key}" value="${esc(r[key])}" maxlength="${size}" ${extra}></label>`;
  const sites=[...new Set((record?rows():data).map(item=>item.site))];
  popup(record?'Editar '+B.code(r.id):'Nuevo hallazgo',`
    ${demo?(record?demoNote:'<div class="notice info">Este hallazgo se guardará en <b>Mis registros</b>, separado de los ejemplos.</div>'):''}
    <div class="formgrid">
    ${input('Hallazgo observado','title',140,'placeholder="Describe brevemente la condición observada"','wide')}
    ${input('Obra','site',70,'list="sites" placeholder="Nombre de la obra"')}
    <datalist id="sites">${sites.map(s=>'<option value="'+esc(s)+'"></option>').join('')}</datalist>
    ${input('Ubicación','place',90,'placeholder="Piso, torre o zona"')}
    ${input('Responsable','owner',70,'placeholder="Cargo o equipo"')}
    <label class="flexible">Prioridad<select name="priority" required><option value="">Selecciona</option>${options(B.priorities,r.priority)}</select></label>
    <label>Fecha del hallazgo<input type="date" name="date" min="1900-01-01" max="${B.today()}" value="${r.date}" required></label>
    <label>Fecha límite<input type="date" name="due" min="${r.date}" value="${r.due}" required></label>
    <label class="wide">Acción propuesta<textarea required rows="3" name="action" maxlength="900" placeholder="¿Qué se debe corregir y cómo se comprobará?">${esc(r.action)}</textarea></label>
    <label class="wide">Estado de gestión<select name="state">${options(B.states.slice(0,2),r.state)}</select></label></div>
    <small>Todos los campos son obligatorios. Evita datos personales y confidenciales.</small>`,
    saveLabel(record?'Guardar cambios':'Guardar hallazgo'),values=>{
      const id=record?r.id:Math.max(0,...data.map(v=>v.id))+1;
      commit({...r,...values,id},!record);
    });
  const f=$('entry').elements;
  f.date.onchange=()=>f.due.min=f.date.value;
  if(record)$('cancel').onclick=()=>details(r);
}
function closeForm(r){
  popup((r.closed?'Corregir cierre · ':'Verificar cierre · ')+B.code(r.id),`
    ${demo?demoNote:''}<h3 class="recordTitle">${esc(r.title)}</h3><p>${esc(r.action)}</p>
    <div class="formgrid" style="margin-top:18px">
      <label class="wide">Corrección verificada y referencia de la evidencia<textarea required maxlength="900" name="evidence" rows="4" placeholder="Indica qué comprobaste y dónde se conserva el soporte.">${esc(r.evidence)}</textarea></label>
      <label class="flexible">Verificado por<input name="verifier" required maxlength="70" value="${esc(r.verifier)}" placeholder="Cargo o identificador"></label>
      <label class="flexible">Fecha de cierre<input name="closed" type="date" required min="${r.date}" max="${B.today()}" value="${r.closed||B.today()}"></label>
    </div><small>Registra solo verificaciones realizadas. Se guarda texto, sin adjuntos.${r.closed?' Guardar reemplaza los datos del cierre anterior.':''}</small>`,saveLabel('Guardar cierre'),values=>commit({...r,...values,state:'Cerrado'}));
  $('cancel').onclick=()=>details(r);
}
function download(file,contents,type){
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([contents],{type}));link.download=file;
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
function exportMenu(){
  popup('Exportar hallazgos',`<p>${workspace()} · ${tally(matches.length)} según los filtros actuales.</p>`+
    choice('csv','download','Descargar CSV','Abre la tabla en una hoja de cálculo.')+
    choice('previewReport','print','Ver informe para imprimir','Incluye las acciones y los cierres de todos los resultados filtrados.'));
  $('csv').onclick=()=>{download('hallazgos-'+(demo?'ejemplo-':'')+now+'.csv',B.csv(matches,demo,now),'text/csv;charset=utf-8');dialog.close()};
  $('previewReport').onclick=()=>{dialog.close();$('reportTab').click()};
}
function backups(){
  popup('Copias de seguridad',`<p>En este navegador tienes ${tally(data.length)} en «Mis registros». Guarda la copia en un lugar protegido. El archivo incluye todo el texto de tus registros.</p>
  ${data.length?choice('saveCopy','download','Descargar copia JSON','Incluye todos tus registros sin filtros ni ejemplos.'):''}
  ${choice('loadCopy','upload','Restaurar copia JSON','Podrás revisar la cantidad antes de reemplazar los registros.')}`);
  if($('saveCopy'))$('saveCopy').onclick=()=>download('bitacora-sst-'+B.today()+'.json',B.serialize(data),'application/json');
  $('loadCopy').onclick=()=>$('restore').click();
}
$('restore').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';
  if(!file)return;
  try{
    if(file.size>32*1024*1024)throw Error('El archivo supera 32 MB.');
    const imported=B.readBackup(await file.text());
    if(!imported.length)throw Error('La copia está vacía.');
    popup('Confirmar restauración',`<p class="notice">Al restaurar ${tally(imported.length)} se reemplazará el contenido actual de «Mis registros» (${tally(data.length)}). Esta acción no se puede deshacer.</p>${data.length?'<button class="link" id="preserve" type="button">Descargar registros actuales antes de continuar</button>':''}`,
        saveLabel('Restaurar copia'),()=>{persist(imported);dialog.close();switchMode(false);toast('Copia restaurada.')});
    if($('preserve'))$('preserve').onclick=()=>download('antes-de-restaurar-'+B.today()+'.json',B.serialize(data),'application/json');
  }catch(error){warn(error instanceof SyntaxError?'El archivo no es una copia JSON válida.':error.message)}
};
$('help').onclick=()=>popupHelp();
function popupHelp(){
  popup('Cómo usar Bitácora SST',`<h3>Registro y seguimiento</h3><p>Usa «Nuevo hallazgo» para guardar un caso en Mis registros. Toca una fila para editar la gestión o documentar el cierre.</p>
  <h3>Fechas y estados</h3><p>En plazo incluye casos abiertos o en curso cuya fecha límite no ha pasado. Vencidos incluye los que siguen sin cerrar después de esa fecha. Se usa la hora de Bogotá.</p>
  <h3>Alcance y privacidad</h3><p>Los ejemplos son ficticios. Tus datos permanecen en este navegador y pueden perderse al borrarlos o en navegación privada. No se sincronizan entre equipos. No ingreses datos sensibles.</p>
  <p>Esta bitácora es una ayuda de seguimiento. La verificación en campo y los registros oficiales corresponden al equipo responsable.</p>
  ${choice('copyHelp','download','Copias de seguridad','Descargar o restaurar mis registros.')}`);
  $('copyHelp').onclick=backups;
}
$('listTab').onclick=()=>{report=false;render()};
$('reportTab').onclick=()=>{report=true;render()};
$('space').onclick=spaces;$('create').onclick=()=>editForm();$('export').onclick=exportMenu;
$('backups').onclick=()=>demo?switchMode(false):backups();
$('print').onclick=()=>window.print();
$('rows').onclick=e=>{
  const row=e.target.closest('tr');
  if(row)details(rows().find(r=>r.id===Number(row.dataset.id)));
};
$('summary').onclick=e=>{
  const btn=e.target.closest('button');
  if(!btn)return;
  const key=btn.dataset.state;
  if(!key)reset();else $('state').value=$('state').value===key?'':key;
  report=false;page=1;render();
};
for(const id of ['site','priority','state','search']){
  $(id).addEventListener(id==='search'?'input':'change',()=>{page=1;render()});
}
window.addEventListener('storage',e=>{
  if(e.key===recordKey||e.key===null)lock('Los datos cambiaron en otra pestaña. Recarga esta página para ver la versión actual antes de editar.');
});
setInterval(()=>{if(!dialog.open&&now!==B.today())render()},30000);
render();
