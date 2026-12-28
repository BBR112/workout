let D,view='home',name=null,edit=null,shown=null;
const $=s=>document.querySelector(s),esc=s=>s.replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
const kg=n=>n.toLocaleString('de-DE',{maximumFractionDigits:2});
const day=t=>new Date(t).toLocaleDateString('de-DE',{weekday:'short',day:'2-digit',month:'2-digit',year:'numeric'});
const btn=(a,t,c='',v='')=>`<button class="${c}" data-a="${a}" data-v="${esc(String(v))}">${t}</button>`;
function commit(){try{save(D)}catch{alert('Speichern fehlgeschlagen. Ist der Speicher voll?')}}
function go(v){view=v;edit=null;render();scrollTo(0,0)}
function render(){
let h='';
if(view==='home'){
 h=`<h1>Workouts</h1>${D.hist.map((w,i)=>btn('show',`<span>${day(w.start)}</span><b>${kg(total(w))} kg</b>`,'row',i)).join('')||'<p>Noch keine Workouts. Starte unten dein erstes.</p>'}${D.hist.length?btn('csv','Als CSV exportieren','wide'):''}${btn('import','CSV importieren','wide')}<input id="file" type="file" accept=".csv,text/csv" hidden><p><small>Version 3</small></p>
 <footer>${btn(D.cur?'resume':'start',D.cur?'Workout fortsetzen':'Workout starten','main')}</footer>`;
}else if(view==='pick'){
 const all=[...BASE,...D.own].sort((a,b)=>a.localeCompare(b,'de'));
 h=`<h1>Übung wählen</h1><div class="line"><input id="neu" placeholder="Eigene Übung" maxlength="50">${btn('add','Anlegen')}</div>${all.map(n=>btn('pick',esc(n),'row',n)).join('')}<footer>${btn('resume','Zurück','main')}</footer>`;
}else if(view==='run'){
 h=`<h1>Laufendes Workout</h1><p class="big">${kg(total(D.cur))} kg</p>${D.cur.ex.map(e=>btn('pick',`<span>${esc(e.name)}<small>${e.sets.length} Sätze</small></span><b>${kg(vol(e.sets))} kg</b>`,'row',e.name)).join('')}${btn('choose','Übung hinzufügen','wide')}${btn('drop','Workout verwerfen','link')}${btn('home','Zum Verlauf','link')}<footer>${btn('end','Workout beenden','main')}</footer>`;
}else if(view==='sets'){
 const e=D.cur.ex.find(e=>e.name===name),s=e?e.sets:[],x=edit!==null?s[edit]:null;
 const w=x?x.kg:lastKg(D,name);
 h=`<h1>${esc(name)}</h1><p>Gesamtgewicht eintragen (zwei Hanteln zusammen).</p>${s.map((q,i)=>btn('edit',`<span>Satz ${i+1}</span><b>${kg(q.kg)} kg × ${q.reps}</b>`,'row'+(i===edit?' on':''),i)).join('')}${x?btn('del','Satz löschen','link')+btn('cancel','Abbrechen','link'):''}
 <footer><div class="line"><label>kg<input id="kg" inputmode="decimal" value="${String(w).replace('.',',')}"></label><label>Wdh.<input id="reps" inputmode="numeric" value="${x?x.reps:''}"></label></div>${btn('set',x?'Änderung speichern':'Satz speichern','main')}${btn('resume','Übung fertig','wide')}</footer>`;
}else{
 const w=D.hist[shown];
 h=`<h1>Übersicht</h1><p>${day(w.start)}</p><p class="big">${kg(total(w))} kg</p>${w.ex.map(e=>`<section><div class="row"><span>${esc(e.name)}<small>${e.sets.length} Sätze, ${day(w.start)}</small></span><b>${kg(vol(e.sets))} kg</b></div><p>${e.sets.map(s=>`${kg(s.kg)} × ${s.reps}`).join(', ')}</p></section>`).join('')}${btn('remove','Workout löschen','link')}<footer>${btn('home','Zum Verlauf','main')}</footer>`;
}
$('main').innerHTML=h;
}
function csv(){
 const z=n=>String(n).replace('.',','),p=n=>String(n).padStart(2,'0');
 const text=s=>`"${(/^[=+\-@]/.test(s)?"'":'')+s.replace(/"/g,'""')}"`;
 const rows=['Datum;Uhrzeit;Workout_ID;Übung;Satz;Gewicht_kg;Wiederholungen;Volumen_kg'];
 for(const w of [...D.hist].reverse()){const t=new Date(w.start);
  for(const e of w.ex)e.sets.forEach((s,i)=>rows.push([`${t.getFullYear()}-${p(t.getMonth()+1)}-${p(t.getDate())}`,`${p(t.getHours())}:${p(t.getMinutes())}`,w.start,text(e.name),i+1,z(s.kg),s.reps,z(vol([s]))].join(';')))}
 return '\ufeff'+rows.join('\r\n')+'\r\n';
}
function fields(line){
 return [...line.matchAll(/("(?:[^"]|"")*"|[^;]*)(;|$)/g)].map(m=>m[1].startsWith('"')?m[1].slice(1,-1).replace(/""/g,'"'):m[1]);
}
// prüft erst die ganze Datei, übernimmt nur unbekannte Workouts
function importCsv(text){
 const [head,...lines]=text.replace(/^\ufeff/,'').split(/\r?\n/).filter(l=>l.trim());
 if(!head||!head.startsWith('Datum;Uhrzeit;Workout_ID;'))throw Error('Das ist keine Export-Datei dieser App.');
 const found=new Map();
 lines.forEach((l,i)=>{
  const c=fields(l),id=+c[2],name=(c[3]||'').replace(/^'(?=[=+\-@])/,''),k=num(c[5]||''),r=+c[6];
  if(!Number.isInteger(id)||id<1e12||!name||isNaN(k)||!Number.isInteger(r)||r<1)throw Error(`Zeile ${i+2} ist ungültig.`);
  if(!found.has(id))found.set(id,{start:id,ex:[]});
  const w=found.get(id);let e=w.ex.find(e=>e.name===name);if(!e)w.ex.push(e={name,sets:[]});
  e.sets.push({kg:k,reps:r});
 });
 const neu=[...found.values()].filter(w=>w.start!==D.cur?.start&&!D.hist.some(h=>h.start===w.start));
 for(const w of neu)for(const e of w.ex)if(!BASE.includes(e.name)&&!D.own.includes(e.name))D.own.push(e.name);
 D.hist=[...D.hist,...neu].sort((a,b)=>b.start-a.start);commit();
 return neu.length;
}
document.addEventListener('change',async e=>{
 if(e.target.id!=='file'||!e.target.files[0])return;
 try{const n=importCsv(await e.target.files[0].text());render();alert(`${n} Workout(s) importiert.`)}catch(x){alert('Import abgebrochen. '+x.message)}
});
const act={
 import(){$('#file').click()},
 async csv(){
  const f=new File([csv()],'workouts.csv',{type:'text/csv'});
  if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
 },
 start(){D.cur={start:Date.now(),ex:[]};commit();go('pick')},
 resume(){go('run')},home(){go('home')},choose(){go('pick')},
 pick(n){name=n;go('sets')},
 add(){const n=$('#neu').value.trim();if(!n)return;const f=[...BASE,...D.own].find(x=>x.toLowerCase()===n.toLowerCase());if(!f){D.own.push(n);commit()}act.pick(f||n)},
 set(){const k=num($('#kg').value),r=num($('#reps').value);
  if(isNaN(k)||!Number.isInteger(r)||r<1)return alert('Bitte Gewicht (z. B. 62,5) und ganze Wiederholungen eingeben.');
  let e=D.cur.ex.find(e=>e.name===name);if(!e)D.cur.ex.push(e={name,sets:[]});
  if(edit===null)e.sets.push({kg:k,reps:r});else e.sets[edit]={kg:k,reps:r};
  commit();edit=null;render()},
 edit(i){edit=+i;render()},cancel(){edit=null;render()},
 del(){if(!confirm('Satz löschen?'))return;const e=D.cur.ex.find(e=>e.name===name);e.sets.splice(edit,1);if(!e.sets.length)D.cur.ex.splice(D.cur.ex.indexOf(e),1);commit();edit=null;render()},
 end(){if(!D.cur.ex.length)return alert('Noch keine Sätze eingetragen.');D.hist.unshift(D.cur);D.cur=null;commit();shown=0;go('sum')},
 drop(){if(confirm('Laufendes Workout verwerfen?')){D.cur=null;commit();go('home')}},
 show(i){shown=+i;go('sum')},
 remove(){if(confirm('Dieses Workout endgültig löschen?')){D.hist.splice(shown,1);commit();go('home')}}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)act[b.dataset.a](b.dataset.v)});
D=load();if(D.cur)view='run';render();
navigator.storage?.persist?.();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
