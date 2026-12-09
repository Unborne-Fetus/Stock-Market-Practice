const test=require('node:test');
const assert=require('node:assert/strict');
const {DatabaseSync}=require('node:sqlite');
const fs=require('node:fs');
const path=require('node:path');
const source=path.join(__dirname,'..');
const ORIGIN='https://unborne-fetus.github.io';
const code='QF74RX9J3K';
const second='MK8HS2ZP9R';
const key=x=>x.repeat(64);
function fixture(){
  const sql=new DatabaseSync(':memory:');
  sql.exec('PRAGMA foreign_keys=ON;');
  sql.exec(fs.readFileSync(path.join(source,'class-service/drizzle/0000_classes.sql'),'utf8'));
  let db={prepare(statement){
    return {bind(...params){
      let args=[];let query=statement.replace(/\?(\d+)/g,(_,i)=>(args.push(params[Number(i)-1]),'?'));
      let stmt=sql.prepare(query);
      return {first:()=>Promise.resolve(stmt.get(...args)),all:()=>Promise.resolve({results:stmt.all(...args)}),run:()=>Promise.resolve({meta:{changes:stmt.run(...args).changes}})};
    }};
  },batch:queries=>Promise.all(queries.map(query=>query.run()))};
  return {db,sql};
}
async function call(worker,db,action,code,token,p={},origin=ORIGIN){
  return worker.fetch(new Request('https://test.invalid/api/class',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','CF-Connecting-IP':'192.0.2.14'},body:JSON.stringify({action,code,token,...p})}),{DB:db});
}
test('teacher creates code, two browsers share fictional results without accounts, and leave and close remove data',async()=>{
  const {default:worker}=await import('../class-service/worker.mjs');
  const {db,sql}=fixture();
  assert.equal((await call(worker,db,'join',code,key('a'))).status,404);
  assert.equal((await call(worker,db,'create',code,key('f'))).status,201);
  assert.equal((await call(worker,db,'create',code,key('e'))).status,409);
  assert.equal((await call(worker,db,'create',second,key('e'))).status,201);
  assert.equal((await call(worker,db,'list',code,key('a'))).status,403);
  let first=await (await call(worker,db,'join',code,key('a'),{name:'Ignored'})).json();
  assert.match(first.members[0].name,/^Student [0-9A-F]{6}$/);
  assert.equal(first.members[0].returnPct,null);
  let result=await call(worker,db,'publish',code,key('a'),{returnPct:7.25,days:3,balance:100000});
  assert.equal(result.status,200);
  assert.equal(result.headers.get('Access-Control-Allow-Origin'),ORIGIN);
  assert.equal(result.headers.get('Cache-Control'),'no-store');
  assert.equal((await call(worker,db,'close',code,key('a'))).status,403);
  assert.equal((await call(worker,db,'join',code,key('b'))).status,200);
  let shared=await (await call(worker,db,'list',code,key('f'))).json();
  assert.equal(shared.members.length,2);
  const gained=shared.members.find(row=>row.returnPct===7.25);
  assert.equal(gained.days,3);
  assert.deepEqual(Object.keys(gained).sort(),['days','name','returnPct','updated']);
  assert.equal((await (await call(worker,db,'list',second,key('e'))).json()).members.length,0);
  assert.equal((await call(worker,db,'leave',code,key('a'))).status,200);
  assert.equal((await (await call(worker,db,'list',code,key('f'))).json()).members.length,1);
  assert.equal((await call(worker,db,'close',code,key('f'))).status,200);
  assert.equal((await call(worker,db,'join',code,key('b'))).status,404);
  assert.equal(sql.prepare('SELECT COUNT(*) AS total FROM members').get().total,0);
});
test('denies foreign origins, weak codes, and oversized or expired requests',async()=>{
  const {default:worker}=await import('../class-service/worker.mjs');
  const {db,sql}=fixture();
  assert.equal((await call(worker,db,'create',code,key('a'),{},'https://elsewhere.invalid')).status,403);
  assert.equal((await call(worker,db,'create','AAAAAA2222',key('a'))).status,400);
  assert.equal((await call(worker,db,'create',code,key('a'),{big:'x'.repeat(1100)})).status,400);
  assert.equal((await call(worker,db,'create',code,key('a'))).status,201);
  assert.equal((await call(worker,db,'join',code,key('b'))).status,200);
  sql.exec('UPDATE rooms SET expires=0;');
  assert.equal((await call(worker,db,'list',code,key('a'))).status,404);
  assert.equal(sql.prepare('SELECT COUNT(*) AS total FROM members').get().total,0);
});
test('web Class has only a code for students and no server address field',()=>{
  const html=fs.readFileSync(path.join(source,'index.html'),'utf8');
  assert.match(html,/<form id="joinForm"[\s\S]*?id="classCode"[\s\S]*?<\/form>/);
  assert.match(html,/id="teacherCode"/);
  assert.doesNotMatch(html,/id="classServer"|id="className"/);
});

test('class cache reopens only the current membership and is removed when leaving',()=>{
  const js=fs.readFileSync(path.join(source,'class.js'),'utf8');
  assert.match(js,/MAX_CACHE_AGE=7\*86400000/);
  assert.match(js,/value.code===session.code&&value.token===session.token/);
  assert.match(js,/if\(session\)\{const saved=recent\(\);if\(saved\)render\(saved,true\);void refresh\(\)\}/);
  assert.match(js,/await request\('leave',session\);session=null;clearRecent\(\);save\(\)/);
});

test('offline class cache accepts just under a week and discards seven-day-old data',()=>{
  const js=fs.readFileSync(path.join(source,'class.js'),'utf8');
  const start=js.indexOf('  function recent(){');
  const end=js.indexOf('  function clearRecent()',start);
  assert.ok(start>=0&&end>start);
  let timestamp=700000000-7*86400000+1, removed=false;
  const result=require('node:vm').runInNewContext(js.match(/RECENT='[^']+', MAX_CACHE_AGE=[^;]+/)[0].replace(/^/,'const ')+';'+js.slice(start,end)+'; recent', {
    session:{code:'QF74RX9J3K',token:'same-browser-secret'},
    Date:{now:()=>700000000},
    localStorage:{
      getItem:()=>JSON.stringify({code:'QF74RX9J3K',token:'same-browser-secret',time:timestamp,members:[]}),
      removeItem:()=>{removed=true}
    }
  });
  assert.ok(result());
  timestamp--;
  assert.equal(result(),null);
  assert.equal(removed,true);
});

test('four-character codes open briefly; teachers can reopen without ejecting students',async()=>{
  const {default:worker}=await import('../class-service/worker.mjs');
  const {db,sql}=fixture();
  const short='J7KP';
  const r=await call(worker,db,'create',short,key('f'));
  assert.equal(r.status,201);
  const data=await r.json();
  assert.ok(data.joinUntil>Date.now()+29*60000);
  assert.equal((await call(worker,db,'join',short,key('a'))).status,200);
  sql.exec("UPDATE limits SET expires=0 WHERE id LIKE 'invite:%'");
  assert.equal((await call(worker,db,'join',short,key('b'))).status,404);
  assert.equal((await call(worker,db,'list',short,key('a'))).status,200);
  assert.equal((await call(worker,db,'reopen',short,key('a'))).status,403);
  assert.equal((await call(worker,db,'reopen',short,key('f'))).status,200);
  assert.equal((await call(worker,db,'join',short,key('b'))).status,200);
  assert.equal((await call(worker,db,'close',short,key('f'))).status,200);
  assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM members').get().n,0);
});
test('browser creates four-character codes and still accepts existing long codes',()=>{
  const js=fs.readFileSync(path.join(source,'class.js'),'utf8');
  assert.match(js,/getRandomValues\(new Uint8Array\(4\)\)/);
  assert.match(js,/validCode\(saved.code\)/);
  assert.match(js,/role==='teacher'&&code.length!==4/);
});
