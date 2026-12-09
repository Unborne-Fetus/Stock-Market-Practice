'use strict';
(()=>{
  const get=id=>document.getElementById(id);
  const STORE='smp-class-code-v2', RECENT='smp-class-results-v2', MAX_CACHE_AGE=7*86400000;
  const API='https://stock-practice-class-service.r4f86c2gzg.chatgpt.site/api/class';
  const CODE=/^(?=.*[A-Z])(?=.*[2-9])(?:[A-HJ-NP-Z2-9]{4}|[A-HJ-NP-Z2-9]{10})$/;
  const validCode=code=>typeof code==='string'&&CODE.test(code)&&new Set(code).size>=(code.length===4?4:6);
  const ALPHABET='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let session=null,busy=false;
  try{
    const saved=JSON.parse(localStorage.getItem(STORE)||'null');
    if(saved&&['student','teacher'].includes(saved.role)&&validCode(saved.code)&&/^[0-9a-f]{64}$/.test(saved.token))session=saved;
  }catch{}
  const status=msg=>{get('classStatus').textContent=msg};
  const key=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
  const normalize=code=>code.toUpperCase().replace(/[\s-]+/g,'');
  function generatedCode(){
    for(;;){
      const code=Array.from(crypto.getRandomValues(new Uint8Array(4)),x=>ALPHABET[x%32]).join('');
      if(validCode(code))return code;
    }
  }
  function save(){try{if(session)localStorage.setItem(STORE,JSON.stringify(session));else localStorage.removeItem(STORE)}catch{status('The class couldn’t be saved on this browser.')}}
  function updateControls(){
    get('class-entry').hidden=!!session;
    get('class-shared-code').hidden=session?.role!=='teacher';
    get('class-code-display').textContent=session?.role==='teacher'?session.code:'';
    get('leaveClass').hidden=session?.role!=='student';
    get('closeClass').hidden=session?.role!=='teacher';
    get('classRefresh').disabled=!session||busy;
    for(const id of ['joinClass','createClass','leaveClass','closeClass'])get(id).disabled=busy;
  }
  async function request(action,credentials,values={}){
    const response=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,code:credentials.code,token:credentials.token,...values}),signal:AbortSignal.timeout(10000),cache:'no-store',credentials:'omit'});
    const data=await response.json();
    if(!response.ok){const error=Error(data.error||'The class could not be reached.');error.status=response.status;throw error}
    return data;
  }
  function recent(){
    try{
      const value=JSON.parse(localStorage.getItem(RECENT)||'null');
      if(value&&session&&value.code===session.code&&value.token===session.token&&Date.now()-value.time>=0&&Date.now()-value.time<MAX_CACHE_AGE&&Array.isArray(value.members))return value;
      localStorage.removeItem(RECENT);
    }catch{}
    return null;
  }
  function clearRecent(){try{localStorage.removeItem(RECENT)}catch{}}
  function render(data,cached=false){
    if(!cached&&session)try{localStorage.setItem(RECENT,JSON.stringify({code:session.code,token:session.token,time:Date.now(),members:data.members||[]}))}catch{}
    const body=get('classRows');
    body.replaceChildren();
    for(const row of data.members||[]){
      const tr=document.createElement('tr');
      for(const item of [row.name,typeof row.returnPct==='number'?row.returnPct.toFixed(2)+'%':'Not started',row.days]){const td=document.createElement('td');td.textContent=String(item);tr.append(td)}
      body.append(tr);
    }
    get('reopenClass').hidden=session?.role!=='teacher'||session?.code.length!==4;
    if(session?.role==='teacher'&&session.code.length===4)
      get('join-window').textContent=cached?'':data.joinUntil>Date.now()?'New students can join until '+new Date(data.joinUntil).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})+'.':'Joining is closed. Reopen it to admit more students.';
    status(cached?'Showing saved class results. Refresh for the latest.':session?.role==='teacher'?'Class ready. Share the code with your students.':'Joined. Only people in this class can see the shared practice results.');
  }
  function outcome(){
    if(typeof s==='undefined'||!s||!Number.isFinite(value()))return {returnPct:null,days:0};
    const pct=(value()/s.initial-1)*100;
    return {returnPct:Math.min(100000,Math.max(-100,pct)),days:Math.min(30,Math.max(0,Math.floor(((s.ended||Date.now())-s.start)/86400000)))};
  }
  async function run(task){if(busy)return;busy=true;updateControls();try{await task()}catch(e){status(e instanceof TypeError?'Class service could not be reached. Try again shortly.':e.message)}finally{busy=false;updateControls()}}
  async function refresh(){
    if(!session)return;
    return run(async()=>{
      try{render(await request(session.role==='teacher'?'list':'publish',session,session.role==='teacher'?{}:outcome()))}
      catch(error){
        if(error.status===403||error.status===404){
          session=null;clearRecent();save();get('classRows').replaceChildren();throw error;
        }
        const saved=recent();
        if(saved){render(saved,true);return}
        throw error;
      }
    });
  }
  async function enter(role){
    if(session)return;
    const code=normalize(get(role==='teacher'?'teacherCode':'classCode').value);
    if(!validCode(code)||role==='teacher'&&code.length!==4){status(role==='teacher'?'Use 4 different characters, with letters and numbers.':'Enter the class code your teacher shared.');return}
    if(role==='student'&&!confirm('Join with an automatic nickname and share your simulated gain or loss with this class?'))return;
    return run(async()=>{
      const credentials={code,token:key(),role};
      const data=await request(role==='teacher'?'create':'join',credentials);
      session=credentials;
      clearRecent();save();
      render(data);
      if(role==='student')render(await request('publish',session,outcome()));
    });
  }
  get('joinForm').addEventListener('submit',e=>{e.preventDefault();void enter('student')});
  get('teacherForm').addEventListener('submit',e=>{e.preventDefault();void enter('teacher')});
  get('generateClass').onclick=()=>{get('teacherCode').value=generatedCode()};
  get('copyClass').onclick=async()=>{try{if(session?.role==='teacher'){await navigator.clipboard.writeText(session.code);status('Class code copied.')}}catch{status('Select and copy the code shown above.')}};
  get('classRefresh').onclick=()=>void refresh();
  get('reopenClass').onclick=()=>void run(async()=>{
    if(session?.role==='teacher')render(await request('reopen',session));
  });
  get('leaveClass').onclick=()=>void run(async()=>{if(!session||session.role!=='student')return;await request('leave',session);session=null;clearRecent();save();get('classRows').replaceChildren();get('classCode').value='';status('Left class and removed your shared result.')});
  get('closeClass').onclick=()=>{if(session?.role==='teacher'&&confirm('Close this class and delete its shared results?'))void run(async()=>{await request('close',session);session=null;clearRecent();save();get('classRows').replaceChildren();get('teacherCode').value=generatedCode();status('Class closed and results removed.')})};
  if(location.protocol==='file:'){
    get('class-entry').hidden=true;
    status('Open the web version to create or join a class.');
    get('class-web').hidden=false;
    return;
  }
  get('teacherCode').value=generatedCode();
  updateControls();
  if(session){const saved=recent();if(saved)render(saved,true);void refresh()}
  setInterval(()=>void refresh(),300000);
})();
