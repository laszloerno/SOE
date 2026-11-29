const demos=[
 ['login','Bejelentkezés','Felhasználónév','diak','Jelszó','demo123'],
 ['1','Felhasználó keresése','Felhasználónév','diak'],
 ['2','Rendezés','Oszlop','name'],
 ['3','Megjegyzés mentése','Felhasználó ID','1','Szöveg',"O'Reilly"],
 ['4','Azonosító keresése','ID','1'],
 ['5','Cikk keresése','Keresőkifejezés','SQL'],
 ['6','Rendelések törlése','Azonosítók','1,2'],
 ['8','Hibakezelés','Profil ID','1','Hibamód (error / üres)','error']
];
const e=id=>document.getElementById(id);
for(const d of demos){const opt=document.createElement('option');opt.value=d[0];opt.textContent=d[0]+' – '+d[1];e('example').append(opt);}
function choose(){const d=demos.find(x=>x[0]===e('example').value);e('labelA').textContent=d[2];e('a').value=d[3];e('labelB').textContent=d[4]||'';e('b').value=d[5]||'';e('second').hidden=!d[4];e('left').textContent=e('right').textContent='Futtatásra vár';}
e('example').onchange=choose;choose();
function render(id,d){const box=e(id);box.replaceChildren();const pre=document.createElement('pre');pre.textContent=d.sql+'\nParaméterek: '+JSON.stringify(d.params)+(d.error?'\nHiba: '+d.error:'')+(d.authenticated!==undefined?'\nBelépés: '+(d.authenticated?'SIKERES':'SIKERTELEN'):'')+(d.changes!==undefined?'\nMódosított rekordok: '+d.changes:'');box.append(pre);if(!d.rows)return;const p=document.createElement('p');p.textContent=d.rows.length+' rekord';box.append(p);if(!d.rows.length)return;const t=document.createElement('table'),h=t.createTHead().insertRow();for(const k of Object.keys(d.rows[0])){const th=document.createElement('th');th.textContent=k;h.append(th);}const body=t.createTBody();for(const row of d.rows){const tr=body.insertRow();for(const v of Object.values(row))tr.insertCell().textContent=String(v??'');}box.append(t);}
e('form').onsubmit=async ev=>{ev.preventDefault();try{const r=await fetch('/api/lab',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:e('example').value,a:e('a').value,b:e('b').value})});if(!r.ok)throw Error('HTTP '+r.status);const d=await r.json();render('left',d.unsafe);render('right',d.safe);}catch(err){e('left').textContent=err.message;}};

fetch('/lab-source').then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.text();}).then(t=>e('source').textContent=t).catch(()=>e('source').textContent='A forrás nem tölthető be.');
