const PUBLIC_ORIGIN='https://unborne-fetus.github.io';
const LIFESPAN=35*86400000;
const CODE=/^(?=.*[A-Z])(?=.*[2-9])(?:[A-HJ-NP-Z2-9]{4}|[A-HJ-NP-Z2-9]{10})$/;
const JOIN_WINDOW=30*60000;
const validCode=code=>typeof code==='string'&&CODE.test(code)&&new Set(code).size>=(code.length===4?4:6);
const KEY=/^[0-9a-f]{64}$/;
const WINDOW=60000;
const encoder=new TextEncoder();
const hash=async value=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(value))),x=>x.toString(16).padStart(2,'0')).join('');
function result(status,data,origin){
  const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Vary':'Origin'};
  if(origin===PUBLIC_ORIGIN)headers['Access-Control-Allow-Origin']=origin;
  return new Response(status===204?null:JSON.stringify(data),{status,headers});
}
async function readSmall(req){
  if(!req.body)throw Error('body');
  const reader=req.body.getReader();const decoder=new TextDecoder();
  let len=0,text='';
  for(;;){
    const {done,value}=await reader.read();if(done)break;
    if((len+=value.length)>1024){await reader.cancel();throw Error('size')}
    text+=decoder.decode(value,{stream:true});
  }
  return JSON.parse(text+decoder.decode());
}
export default {async fetch(req,env){
  const origin=req.headers.get('Origin');
  const answer=(status,data)=>result(status,data,origin);
  const path=new URL(req.url).pathname;
  if(path==='/health'&&req.method==='GET')return answer(200,{ok:true});
  if(path!=='/api/class')return answer(404,{error:'Not found.'});
  if(origin!==PUBLIC_ORIGIN)return answer(403,{error:'Open Class in Stock Market Practice.'});
  if(req.method==='OPTIONS'){
    const response=answer(204);
    response.headers.set('Access-Control-Allow-Methods','POST, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers','Content-Type');
    return response;
  }
  if(req.method!=='POST'||!req.headers.get('Content-Type')?.startsWith('application/json'))return answer(405,{error:'Use the Class page.'});
  const db=env.DB;
  if(!db)return answer(503,{error:'Class service isn’t ready.'});
  const now=Date.now();
  const window=Math.floor(now/WINDOW);
  const ip=req.headers.get('CF-Connecting-IP')||'unknown';
  try{
    const limiter=await hash('minute:'+window+':'+ip);
    const rate=await db.prepare('INSERT INTO limits(id,hits,expires) VALUES(?1,1,?2) ON CONFLICT(id) DO UPDATE SET hits=hits+1 RETURNING hits').bind(limiter,(window+1)*WINDOW).first();
    if(rate.hits>90)return answer(429,{error:'Too many requests. Try again in a minute.'});
    await db.batch([db.prepare('DELETE FROM limits WHERE expires<=?1').bind(now),db.prepare('DELETE FROM rooms WHERE expires<=?1').bind(now)]);
    let input;
    try{input=await readSmall(req)}catch{return answer(400,{error:'Could not read this request.'})}
    const {action,code,token}=input||{};
    if(!validCode(code)||typeof token!=='string'||!KEY.test(token))
      return answer(400,{error:'Enter a valid class code.'});
    const room=await hash('room:'+code);
    const member=await hash('member:'+room+':'+token);
    const owner=await hash('owner:'+room+':'+token);
    const short=code.length===4, invitation='invite:'+room;
    const openUntil=async()=>short?(await db.prepare('SELECT expires FROM limits WHERE id=?1').bind(invitation).first())?.expires??0:null;
    const joinAttempt='join-miss:'+limiter;
    async function notFound(message){
      if(short&&action==='join')await db.prepare('INSERT INTO limits VALUES(?1,1,?2) ON CONFLICT(id) DO UPDATE SET hits=hits+1').bind(joinAttempt,(window+1)*WINDOW).run();
      return answer(404,{error:message});
    }
    if(short&&action==='join'){
      const misses=await db.prepare('SELECT hits FROM limits WHERE id=?1').bind(joinAttempt).first();
      if((misses?.hits??0)>=10)return answer(429,{error:'Too many incorrect codes. Try again in a minute.'});
    }
    if(action==='create'){
      const creationLimit=await hash('create:'+Math.floor(now/86400000)+':'+ip);
      const daily=await db.prepare('INSERT INTO limits VALUES(?1,1,?2) ON CONFLICT(id) DO UPDATE SET hits=hits+1 RETURNING hits').bind(creationLimit,(Math.floor(now/86400000)+1)*86400000).first();
      if(daily.hits>12)return answer(429,{error:'Too many classes created today from this connection.'});
      const create=db.prepare('INSERT OR IGNORE INTO rooms VALUES(?1,?2,?3)').bind(room,owner,now+LIFESPAN);
      const [inserted]=short?await db.batch([create,db.prepare('INSERT INTO limits(id,hits,expires) SELECT ?1,0,?2 FROM rooms WHERE id=?3 AND owner=?4 ON CONFLICT(id) DO UPDATE SET expires=excluded.expires').bind(invitation,now+JOIN_WINDOW,room,owner)]):[await create.run()];
      if(inserted.meta.changes!==1)return answer(409,{error:'That code is already in use. Choose a new one.'});
      return answer(201,{role:'teacher',members:[],joinUntil:short?now+JOIN_WINDOW:null});
    }
    const row=await db.prepare('SELECT owner FROM rooms WHERE id=?1 AND expires>?2').bind(room,now).first();
    if(!row)return await notFound(short&&action==='join'?'Could not join. Check the code or ask your teacher to reopen joining.':'Class not found. Check the code with your teacher.');
    const teacher=row.owner===owner;
    if(action==='reopen'){
      if(!teacher||!short)return answer(403,{error:'Only the teacher who created this class can reopen joining.'});
      await db.prepare('INSERT INTO limits VALUES(?1,0,?2) ON CONFLICT(id) DO UPDATE SET expires=excluded.expires').bind(invitation,now+JOIN_WINDOW).run();
    }
    if(action==='close'){
      if(!teacher)return answer(403,{error:'Only the teacher can close the class.'});
      await db.batch([db.prepare('DELETE FROM rooms WHERE id=?1 AND owner=?2').bind(room,owner),db.prepare('DELETE FROM limits WHERE id=?1').bind(invitation)]);
      return answer(200,{closed:true});
    }
    if(action==='leave'){
      await db.prepare('DELETE FROM members WHERE room=?1 AND member=?2').bind(room,member).run();
      return answer(200,{left:true});
    }
    if(action==='join'){
      if(short&&(await openUntil())<=now&&!(await db.prepare('SELECT member FROM members WHERE room=?1 AND member=?2').bind(room,member).first()))
        return await notFound('Could not join. Check the code or ask your teacher to reopen joining.');
      // Automatic alias: no real name, account, email, or balance collected.
      const alias='Student '+member.slice(0,6).toUpperCase();
      await db.prepare('INSERT OR IGNORE INTO members(room,member,alias,result,days,updated) SELECT ?1,?2,?3,NULL,0,?4 WHERE (SELECT COUNT(*) FROM members WHERE room=?1)<150').bind(room,member,alias,now).run();
    }
    if(!teacher&&!(await db.prepare('SELECT member FROM members WHERE room=?1 AND member=?2').bind(room,member).first()))
      return answer(403,{error:action==='join'?'This class is full.':'Join the class first.'});
    if(action==='publish'){
      if(teacher)return answer(403,{error:'Join as a student to share a practice result.'});
      const {returnPct,days}=input;
      if(!(returnPct===null||typeof returnPct==='number'&&Number.isFinite(returnPct)&&returnPct>=-100&&returnPct<=100000)||!Number.isInteger(days)||days<0||days>30)
        return answer(400,{error:'Invalid practice result.'});
      await db.prepare('UPDATE members SET result=?1,days=?2,updated=?3 WHERE room=?4 AND member=?5').bind(returnPct,days,now,room,member).run();
    }else if(!['join','list','reopen'].includes(action))return answer(400,{error:'Unknown class action.'});
    const {results}=await db.prepare('SELECT alias AS name,result AS returnPct,days,updated FROM members WHERE room=?1 ORDER BY alias').bind(room).all();
    return answer(200,{role:teacher?'teacher':'student',members:results,...(teacher?{joinUntil:await openUntil()}:{})});
  }catch{
    return answer(503,{error:'Class service is temporarily unavailable. Try again shortly.'});
  }
}};
