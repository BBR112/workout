const KEY='workout.v1';
const num=s=>{s=String(s).trim().replace(',','.');return /^\d+(\.\d{1,2})?$/.test(s)?+s:NaN};
// in Hundertstel-kg rechnen: keine Rundungsfehler
const vol=sets=>sets.reduce((a,s)=>a+Math.round(s.kg*100)*s.reps,0)/100;
const total=w=>vol(w.ex.flatMap(e=>e.sets));
const BASE=['Bankdrücken','Schrägbankdrücken','Kniebeuge','Kreuzheben','Rumänisches Kreuzheben','Schulterdrücken','Langhantelrudern','Kabelrudern','Latzug','Klimmzug','Dips','Beinpresse','Ausfallschritte','Beinbeuger','Beinstrecker','Wadenheben','Hip Thrust','Bizepscurls','Trizepsdrücken','Seitheben'];
const load=()=>{const d={own:[],hist:[],cur:null},r=localStorage.getItem(KEY);return r?{...d,...JSON.parse(r)}:d};
const save=d=>localStorage.setItem(KEY,JSON.stringify(d));
const lastKg=(d,n)=>{for(const w of [d.cur,...d.hist]){const e=w&&w.ex.find(e=>e.name===n);if(e&&e.sets.length)return e.sets.at(-1).kg}return ''};
