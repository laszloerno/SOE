import http from 'node:http';
import {runLab} from './lab.mjs';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {randomUUID, scryptSync, timingSafeEqual, randomBytes} from 'node:crypto';
const db=new DatabaseSync(':memory:');
const sessions=new Map();
const hash=(p,s)=>scryptSync(p,s,32);
const salt=randomBytes(16).toString('hex');
db.exec(`CREATE TABLE users(id INTEGER PRIMARY KEY, username TEXT UNIQUE, role TEXT, password_hash TEXT);
CREATE TABLE products(id INTEGER PRIMARY KEY, name TEXT, category TEXT, price INTEGER);
INSERT INTO products VALUES (1,'Monitor','Elektronika',62000),(2,'Billentyűzet','Elektronika',12000),(3,'O''Reilly könyv','Könyv',8900),(4,'Egér','Elektronika',6500),(5,'Jegyzetfüzet','Papíráru',1500);`);
const insert=db.prepare('INSERT INTO users VALUES (?,?,?,?)');
insert.run(1,'diak','student',hash('demo123',salt).toString('hex'));
insert.run(2,'oktato','teacher',hash('oktato-demo',salt).toString('hex'));
const html=readFileSync(new URL('./app.html',import.meta.url));
const loginSql='SELECT id, username, role, password_hash FROM users WHERE username = ?';
const searchSql="SELECT id, name, category, price FROM products WHERE name LIKE ? ORDER BY id";
function json(res,status,body,headers={}){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...headers});res.end(JSON.stringify(body));}
function getSession(req){const token=(req.headers.cookie||'').match(/(?:^|; )lab=([a-f0-9-]+)/)?.[1];return sessions.get(token);}
async function body(req){let s='';for await(const chunk of req){s+=chunk;if(s.length>8192)throw new Error('Túl hosszú kérés');}return JSON.parse(s||'{}');}
const examples={
login:{title:'Hitelesítési feltétel megváltozása',unsafe:'SELECT ... FROM users WHERE [a bemenet megváltoztatja a feltételt]',effect:'Szimulált következmény: egy nem megfelelően hitelesített rekordot is elfogadhatna az alkalmazás.',safe:loginSql,lesson:'A jelszót külön, a tárolt hash alapján kell ellenőrizni.'},
error:{title:'Részletes adatbázishiba',unsafe:'Hibás SQL-szerkezet (rögzített példa)',effect:'A részletes hibaüzenet táblanevet és belső adatbázis-információt árulhat el.',safe:'A kliens csak általános hibaüzenetet kap.',lesson:'A részletes hibát csak az oktatói diagnosztikai panel mutatja.'},
search:{title:'Keresési feltétel megváltozása',unsafe:'SELECT ... FROM products WHERE [módosított feltétel]',effect:'Szimulált következmény: a keresési feltételen kívüli rekordok is megjelenhetnek.',safe:searchSql,lesson:'A keresési értéket külön paraméterként kell átadni.'}};
http.createServer(async(req,res)=>{
try{
const url=new URL(req.url,'http://127.0.0.1');
if(req.method==='GET'&&url.pathname==='/'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});return res.end(html);}
if(req.method==='GET'&&['/app.js','/styles.css'].includes(url.pathname)){const file=url.pathname==='/app.js'?'app.js':'styles.css';res.writeHead(200,{'Content-Type':file.endsWith('.js')?'text/javascript; charset=utf-8':'text/css; charset=utf-8','Cache-Control':'no-store'});return res.end(readFileSync(new URL('./'+file,import.meta.url)));}
if(req.method==='GET'&&['/lab','/lab.js'].includes(url.pathname)){const file=url.pathname==='/lab'?'lab.html':'lab.js';res.writeHead(200,{'Content-Type':file.endsWith('.js')?'text/javascript; charset=utf-8':'text/html; charset=utf-8'});return res.end(readFileSync(new URL('./'+file,import.meta.url)));}
if(req.method==='GET'&&url.pathname==='/lab-source'){res.writeHead(200,{'Content-Type':'text/plain; charset=utf-8'});return res.end(readFileSync(new URL('./lab.mjs',import.meta.url)));}
if(req.method==='POST'&&url.pathname==='/api/lab'){const b=await body(req);return json(res,200,{unsafe:runLab(b.id,b,false),safe:runLab(b.id,b,true)});}
if(req.method==='GET'&&url.pathname==='/api/examples'){return json(res,200,examples);}
if(req.method==='POST'&&url.pathname==='/api/login'){
const b=await body(req);const username=String(b.username??'').slice(0,100),password=String(b.password??'').slice(0,200);
const u=db.prepare(loginSql).get(username);
const ok=u&&timingSafeEqual(hash(password,salt),Buffer.from(u.password_hash,'hex'));
if(!ok)return json(res,401,{message:'Hibás felhasználónév vagy jelszó.',sql:loginSql,params:[username],result:'Hitelesítés sikertelen'});
const token=randomUUID();sessions.set(token,{id:u.id,username:u.username,role:u.role});
return json(res,200,{user:sessions.get(token),sql:loginSql,params:[username],result:'Hitelesítés sikeres'},{'Set-Cookie':'lab='+token+'; HttpOnly; SameSite=Strict; Path=/'});
}
if(req.method==='POST'&&url.pathname==='/api/logout'){const token=(req.headers.cookie||'').match(/(?:^|; )lab=([a-f0-9-]+)/)?.[1];sessions.delete(token);return json(res,200,{ok:true},{'Set-Cookie':'lab=; Max-Age=0; Path=/; HttpOnly; SameSite=Strict'});}
if(req.method==='GET'&&url.pathname==='/api/search'){
if(!getSession(req))return json(res,401,{message:'Jelentkezz be!'});
const q=(url.searchParams.get('q')||'').slice(0,100);const params=['%'+q+'%'];
return json(res,200,{rows:db.prepare(searchSql).all(...params),sql:searchSql,params,result:'Valódi SQLite-lekérdezés'});
}
if(req.method==='GET'&&url.pathname==='/api/schema'){
return json(res,200,{tables:db.prepare("SELECT name, sql FROM sqlite_master WHERE type = 'table' ORDER BY name").all(),users:db.prepare('SELECT id,username,role FROM users').all()});
}
if(req.method==='GET'&&url.pathname==='/api/error-demo'){
let diagnostic;try{db.prepare('SELECT missing_column FROM products').all();}catch(e){diagnostic=e.message;}
return json(res,200,{publicMessage:'A művelet nem sikerült.',diagnostic,sql:'SELECT missing_column FROM products',note:'Rögzített, szándékosan hibás lekérdezés; nincs felhasználói SQL-végrehajtás.'});
}
return json(res,404,{message:'Nem található'});
}catch(e){return json(res,400,{message:'A kérés nem feldolgozható.'});}
}).listen(3000,'127.0.0.1',()=>console.log('SQL Injection Lab: http://127.0.0.1:3000'));
