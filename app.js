(function(){
var VERSION='v80 · 31 декабря 2026';
(function(){var c='width=device-width, initial-scale=1.0, viewport-fit=cover',v=document.querySelectorAll('meta[name="viewport"]');for(var i=0;i<v.length;i++)v[i].setAttribute('content',c);
  var sa=window.navigator.standalone===true||(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches);
  var r=document.getElementById('ca-root');if(!sa||!r)return;
  r.classList.add('ca-standalone');document.documentElement.classList.add('ca-lock');
  function fit(){var land=window.matchMedia&&window.matchMedia('(orientation: landscape)').matches,
      sh=land?Math.min(screen.width,screen.height):Math.max(screen.width,screen.height),ih=window.innerHeight,gap=sh-ih;
    r.style.setProperty('--ca-h',Math.max(ih,sh)+'px');document.documentElement.style.setProperty('--ca-full',Math.max(ih,sh)+'px');r.style.setProperty('--ca-top',(gap>0&&gap<90?gap:0)+'px');window.scrollTo(0,0)}
  fit();window.addEventListener('resize',fit);window.addEventListener('orientationchange',function(){setTimeout(fit,300)})})();
var CFG={url:'https://gslgggiricazluyinvqj.supabase.co',key:'sb_publishable_5D0xql2UX91MEr7_f_QOBw_ic0ZNXN2',
  rt:'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js'};
var FEED_PFX='coachapp-feed-',HID_KEY='coachapp-hidden',KEY='coachapp-proto-v2',ACC_KEY='coachapp-accounts-v1',THEME_KEY='coachapp-theme',CACHE='coachapp-cache-';
var n=0;function uid(){return 'i'+Date.now().toString(36)+(n++)+Math.random().toString(36).slice(2,5)}
function rnd(){var a=new Uint8Array(16);(window.crypto||window.msCrypto).getRandomValues(a);var s='';for(var i=0;i<a.length;i++)s+=(a[i]<16?'0':'')+a[i].toString(16);return s}
function lsGet(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function lsDel(k){try{localStorage.removeItem(k)}catch(e){}}
function pad(x){return (x<10?'0':'')+x}
function keyOf(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function keyOff(off){var d=new Date();d.setDate(d.getDate()+off);return keyOf(d)}
function todayKey(){return keyOf(new Date())}
function dayAt(off,h,m){var d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+off);d.setHours(h,m||0);return d.toISOString()}
function toMin(t){var p=t.split(':');return Number(p[0])*60+Number(p[1])}
function fromMin(m){return pad(Math.floor(m/60))+':'+pad(m%60)}
function mk(l){return l.map(function(x){return {at:dayAt(x[0],19),v:x[1],by:'client'}})}
function seed(){
  var anna={id:uid(),name:'Анна Смирнова',goals:[{id:'g-a1',title:'Уверенно вести переговоры о зарплате',status:'active',deadline:keyOff(75),marks:mk([[-28,3],[-21,4],[-14,4],[-7,5],[-1,6]]),ord:1},{id:'g-a2',title:'Вернуть баланс работы и отдыха',status:'active',deadline:null,marks:mk([[-14,2],[-7,3]]),ord:2},{id:'g-a3',title:'Пробежать полумарафон',status:'paused',deadline:keyOff(160),marks:mk([[-21,4]]),ord:3}],
    tasks:[{id:uid(),title:'Записать 3 ситуации, где я отстояла своё мнение',done:true,doneBy:'client',rx:['🎉'],comment:'Получилось две, третья в процессе',coachComment:'Здорово! Третью разберём на сессии.',goal:'g-a1',s:0},{id:uid(),title:'Прочитать главу о переговорах из книги',done:false,comment:'',goal:'g-a1',deadline:keyOff(-2),s:0},{id:uid(),title:'Один вечер без рабочего чата',done:false,comment:'',goal:'g-a2',deadline:keyOff(2),s:1},{id:uid(),title:'Подготовить вопрос к руководителю о повышении',done:false,comment:'',goal:'g-a1',deadline:keyOff(4),s:1,steps:[{id:'st1',t:'Собрать цифры по своим проектам',done:true},{id:'st2',t:'Написать три тезиса',done:false},{id:'st3',t:'Отрепетировать разговор',done:false}]},{id:uid(),title:'Прогуляться час без телефона',done:false,comment:'',by:'client',goal:'g-a2',s:1}],
    intake:{sent:true,answers:{q1:'Хочу увереннее вести переговоры о зарплате и не теряться, когда на меня давят.',q2:'Спокойно провела разговор о повышении и получила его.',q3:'Читала книги, но в моменте всё забывается.',q4:'Удобнее вечером, после 18:00.'}},
    sessions:[{id:uid(),date:dayAt(-14,19),dur:60,status:'confirmed',note:'Первая встреча. Запрос: уверенность в переговорах.'},{id:uid(),date:dayAt(-7,19),dur:90,status:'confirmed',note:'Хороший прогресс, мешает страх оценки.',
      sn:{draft:'Главное с сессии: вы уже умеете держать паузу. Попробуйте на неделе хотя бы раз не отвечать сразу, а сказать «Мне нужно подумать».',text:'Главное с сессии: вы уже умеете держать паузу. Попробуйте на неделе хотя бы раз не отвечать сразу, а сказать «Мне нужно подумать».',sentAt:dayAt(-7,21),rx:['❤️','🙏'],at:dayAt(-7,21)},
      cs:{draft:'Поняла, что боюсь не отказа, а того, что меня сочтут жадной. Хочу разобрать это в следующий раз.',text:'Поняла, что боюсь не отказа, а того, что меня сочтут жадной. Хочу разобрать это в следующий раз.',sentAt:dayAt(-6,10),rx:['💡'],at:dayAt(-6,10)},
      pn:{text:'Пауза реально работает. Записать три фразы, которые помогают тянуть время.',at:dayAt(-7,22)}},{id:uid(),date:dayAt(2,18),dur:90,status:'confirmed',fmt:'offline',note:'',comment:'Хочу обсудить, как не теряться, когда на меня давят.',crx:['👍']},{id:uid(),date:dayAt(5,19),dur:90,status:'pending',wait:'client',by:'coach',note:'',ccomment:'Предлагаю отдельную встречу: подготовимся к разговору о повышении.'}]};
  var igor={id:uid(),name:'Игорь Петров',goals:[{id:'g-i1',title:'Запустить свой проект',status:'active',deadline:keyOff(120),marks:mk([[-19,2],[-5,3]]),ord:1}],
    tasks:[{id:uid(),title:'Описать идею проекта на одной странице',done:false,comment:'',goal:'g-i1',s:1},{id:uid(),title:'Поговорить с тремя потенциальными клиентами',done:false,comment:'',goal:'g-i1',deadline:keyOff(6),s:1}],
    sessions:[{id:uid(),date:dayAt(-12,11),dur:90,status:'cancelled',was:'confirmed',late:true,note:''},{id:uid(),date:dayAt(-5,11),dur:90,status:'confirmed',note:'Много идей, нужна одна точка фокуса.'},{id:uid(),date:dayAt(4,11),dur:90,status:'pending',note:'',comment:'Могу опоздать минут на десять.'}]};
  var maria={id:uid(),name:'Мария Ким',goals:[{id:'g-m1',title:'Сменить профессию',status:'active',deadline:keyOff(150),marks:mk([[-2,5]]),ord:1}],tasks:[],
    sessions:[{id:uid(),date:dayAt(-9,18),dur:60,status:'confirmed',noshow:true,note:''},{id:uid(),date:dayAt(-2,18),dur:60,status:'confirmed',note:'Знакомство, договорились о формате.'},{id:uid(),date:dayAt(3,18),dur:60,status:'cancelled',was:'confirmed',reason:'Срочная командировка, вернусь через неделю.',note:''}]};
  function day(off,from,to,busy,x){var d={id:uid(),key:keyOff(off),from:from,to:to,own:!!from,busy:(busy||[]).map(function(b){return {id:uid(),from:b[0],to:b[1]}})};if(x)d.off=true;return d}
  var olga={id:uid(),name:'Ольга Новикова',goals:[],tasks:[],sessions:[]};
  function more(name,list){return {id:uid(),name:name,goals:[],tasks:[],sessions:list.map(function(x){return {id:uid(),date:dayAt(x[0],x[1]),dur:60,status:'confirmed',note:x[2]||''}})}}
  var extra=[more('Дмитрий Орлов',[[-24,12,'Разобрали страх публичных выступлений.'],[-10,12,'Готовит доклад, нужна обратная связь по структуре.']]),
    more('Екатерина Белова',[[-21,17,'Про выгорание: вернуть выходные.'],[8,17]]),
    Object.assign(more('Сергей Волков',[[-40,10,'Знакомство.'],[-30,10,'Цели на квартал.']]),{archived:dayAt(-20,12)}),
    more('Алина Захарова',[[-16,15,'Смена работы: составили список критериев.']]),
    more('Павел Соколов',[])];
  var soon=null;for(var hh=21;hh>=9&&!soon;hh--){var cand=new Date(dayAt(1,hh));if(cand-Date.now()<=29*36e5)soon=cand}if(!soon)soon=new Date(dayAt(0,Math.min(21,Math.max(9,new Date().getHours()+3))));
  anna.sessions.push({id:uid(),date:soon.toISOString(),dur:60,status:'confirmed',note:'',by:'coach',comment:'',ccomment:''});anna.every=7;igor.every=7;
  [anna,igor].forEach(function(c){c.tasks.forEach(function(t,i){t.sid=c.sessions[t.s].id;delete t.s;t.ord=i+1;t.steps=t.steps||[]})});
  anna.about={text:'Руководитель отдела маркетинга, 6 лет в компании. Муж Сергей, дочь Лиза (7 лет). Важно: в начале сессии 5 минут на «как вы», иначе закрывается.',at:dayAt(-7,20)};
  var notes=[{id:uid(),by:'coach',cid:null,sid:null,title:'Идеи упражнений',text:'Колесо баланса, «пустой стул» для разговора с начальником, письмо себе через год.',at:dayAt(-3,9)},
    {id:uid(),by:'coach',cid:igor.id,sid:null,text:'Гипотеза: Игорь откладывает запуск, потому что боится, что идея окажется не лучшей. Проверить на сессии.',at:dayAt(-4,12)},
    {id:uid(),by:'client',cid:anna.id,sid:null,text:'Мысли между встречами: заметила, что легче говорить о деньгах письменно. Может, начать разговор о повышении с письма?',at:dayAt(-2,20)}];
  var pt='Три фразы, чтобы потянуть время',px='1. Дайте подумать до завтра.\n2. Какие у вас варианты?\n3. Давайте вернёмся к этому в пятницу.';
  notes.push({id:uid(),by:'client',cid:anna.id,sid:anna.sessions[1].id,title:pt,text:px,at:dayAt(-6,21),sentAt:dayAt(-6,21),shTitle:pt,shText:px,rx:['👍']});
  extra[0].every=14;var at=anna.tasks,as=anna.sessions;
  anna.pkgs=[{id:'pk-a1',name:'',n:5,dur:90,price:22000,at:keyOff(-14),paid:true,paidAt:dayAt(-14,20)}];igor.sessions[1].paid=false;maria.sessions[0].paid=true;extra[0].sessions[1].paid=true;
  anna.contact='@anna_demo';anna.tz='Europe/Moscow';igor.contact='+7 900 000-00-00';igor.tz='Asia/Novosibirsk';
  anna.fbs=[];anna.rq=dayAt(-1,10);
  igor.rq=dayAt(-9,12);igor.fbs=[{id:'rv-'+igor.id,sid:null,stars:5,text:'Работаем два месяца, и я наконец запустил свой проект. Нравится, что между встречами есть задания и поддержка, а не только разговоры.',pub:true,at:dayAt(-3,12)}];
  maria.rq=dayAt(-12,12);maria.fbs=[{id:'rv-'+maria.id,sid:null,stars:4,text:'Полезно, но хотелось бы больше конкретики по шагам.',pub:false,at:dayAt(-8,14)}];
  anna.diary=[[-6,3,'Тяжёлый день, начальник опять давил на сроки. Но я сказала «мне нужно подумать» и не согласилась сразу!',true],[-5,4,'',false],[-4,4,'Читала главу про переговоры. Записала две фразы.',false],[-3,2,'Не выспалась, всё раздражает.',false],[-2,4,'Написала черновик письма о повышении. Страшно, но уже не так.',true],[-1,5,'Отличная пробежка утром и спокойный рабочий день.',false]].map(function(x){return {day:keyOff(x[0]),mood:x[1],text:x[2],shared:x[3],at:dayAt(x[0],22)}});
  var ph=demoPhoto(['1. Не согласилась на дедлайн','   в пятницу, попросила вторник.','2. Сказала «мне нужно подумать».','3. ...']);
  var imgs=ph?[{id:'im-demo1',cid:anna.id,tid:at[0].id,by:'client',at:dayAt(-8,20),w:ph.w,h:ph.h,th:ph.th,data:ph.data}]:[];
  [anna,igor,maria,olga].concat(extra).forEach(function(c){c.sessions.forEach(function(x){if(!x.by&&x.status==='confirmed')x.by='coach'})});
  var prof={contact:'@coach_demo',tz:'Europe/Moscow',about:'Сертифицированный коуч ICF (ACC), 6 лет практики. До коучинга 10 лет руководил командами в IT.',approach:'Карьерный коучинг и переговоры. Работаю через ясные цели и маленькие шаги между встречами.',format:'Онлайн в Zoom или лично в Москве',prices:[{id:'tr-1',n:1,dur:90,price:5000,name:''},{id:'tr-2',n:1,dur:60,price:3500,name:'Короткая сессия'},{id:'tr-3',n:5,dur:90,price:22000,name:''}],rules:'Перенести или отменить можно бесплатно за 24 часа до начала. Позже сессия считается проведённой.'};
  var fresh={cid:anna.id,coach:['rv:'+igor.id,'dy:'+anna.id+'-'+keyOff(-2),'s:'+igor.sessions[2].id,'t:'+at[4].id,'cs:'+as[1].id,'in:'+anna.id,['t:'+at[0].id,{cm:''}],['g:g-a1',{ma:''}]],
    client:['rq:'+anna.id,'s:'+as[3].id,'sn:'+as[1].id,'t:'+at[3].id,['t:'+at[0].id,{rx:0}],['s:'+as[2].id,{st:'pending',w:'coach'}]]};
  return {fresh:fresh,prof:prof,imgs:imgs,coachName:'Ирина Лебедева',clients:[anna,igor,maria,olga].concat(extra),currentClientId:anna.id,other:[],links:{},intake:defIntake(),notes:notes,
    settings:{duration:90,buffer:0,maxM:360,week:[{id:uid(),days:[0,1,2,3,4],from:'10:00',to:'20:00',brk:{from:'14:00',to:'15:00'}},{id:uid(),days:[5],from:'11:00',to:'15:00'}]},
    days:[day(1,null,null,[['16:00','18:00']]),day(2,'12:00','21:00'),day(3,null,null,null,true)]};
}
var INTAKE_Q=['С каким запросом вы приходите? Что хотите изменить в своей жизни или работе?','Как вы поймёте, что коучинг сработал? Какой результат хотите увидеть через 3 месяца?','Что вы уже пробовали, чтобы с этим справиться?','Что важно знать коучу о вас и удобном формате работы?'];
function defIntake(){return {on:true,questions:INTAKE_Q.map(function(t,i){return {id:'q'+(i+1),text:t}})}}
function emptyS(){return {coachName:'',prof:{},imgs:[],docs:[],clients:[],currentClientId:null,other:[],links:{},notes:[],settings:{duration:60,buffer:0,week:[]},days:[],intake:{on:false,questions:[]}}}

/* accounts on this device */
var A=lsGet(ACC_KEY);
if(!A||!A.list||!A.list.length)A={list:[{id:'demo',mode:'demo'}],cur:'demo',demoRole:'coach'};
function saveA(){lsSet(ACC_KEY,A)}
function acc(){for(var i=0;i<A.list.length;i++)if(A.list[i].id===A.cur)return A.list[i];return A.list[0]}
function live(){return acc().mode!=='demo'}
var S=null,ui={role:'coach',tab:{coach:'clients',client:'home'},stack:[],sheet:null,anim:null,toast:null,bookDay:null,sync:'ok'};
var STEP=30,HID=lsGet(HID_KEY)||{};
function loadS(){
  var a=acc();
  if(a.mode==='demo'){
    S=lsGet(KEY);if(!S||!S.clients||!S.days)S=seed();
    if(S.coachName==='Владимир Шатров')S.coachName='Ирина Лебедева';S.other=S.other||[];S.links={};S.notes=S.notes||[];S.imgs=S.imgs||[];S.prof=S.prof||{};if(!S.intake)S.intake=defIntake();S.clients.forEach(normC);
    ui.role=A.demoRole==='client'?'client':'coach';purgeTrash();
  }else{
    var c=lsGet(CACHE+a.id);S=c&&c.clients?c:emptyS();S.imgs=S.imgs||[];S.prof=S.prof||{};S.clients.forEach(normC);S.loading=!(c&&c.clients);S.notes=S.notes||[];
    ui.role=a.mode;ui.sync='ok';startLive();
  }
}
function save(){if(FEED.key&&FEED.key===feedKey())feedSync(false);if(live()){lsSet(CACHE+acc().id,S);return}
  try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){if(!ui.lsWarn){ui.lsWarn=1;setTimeout(function(){toast('В браузере закончилось место для демо-данных. Удалите лишние фото',true)},50)}}}

/* server */
function rpc(fn,body){
  return auToken().then(function(tok){var h={apikey:CFG.key,'Content-Type':'application/json'};if(tok)h.Authorization='Bearer '+tok;
    return fetch(CFG.url+'/rest/v1/rpc/'+fn,{method:'POST',headers:h,body:JSON.stringify(body)})})
  .then(function(r){return r.text().then(function(t){var j=null;try{j=JSON.parse(t)}catch(e){}if(!r.ok){var er=new Error((j&&j.message)||('HTTP '+r.status));er.login=/login required/.test(er.message);er.fresh=/login required \(new\)/.test(er.message);throw er}return j})});
}
/* package 20: sign-in by e-mail and password (Supabase Auth), one account per device.
   A cabinet or an invite claimed by an account opens only after sign-in (schema v15). */
var AUTH_KEY='coachapp-auth-v1',AU=lsGet(AUTH_KEY),auRef=null;
function auSave(x){AU=x;if(x)lsSet(AUTH_KEY,x);else lsDel(AUTH_KEY)}
function authFetch(path,method,body,tok){var h={apikey:CFG.key,'Content-Type':'application/json'};if(tok)h.Authorization='Bearer '+tok;
  return fetch(CFG.url+'/auth/v1/'+path,{method:method,headers:h,body:body?JSON.stringify(body):undefined}).then(function(r){return r.text().then(function(t){var j=null;try{j=JSON.parse(t)}catch(e){}
    if(!r.ok){var er=new Error((j&&(j.msg||j.error_description||j.message))||('HTTP '+r.status));er.code=(j&&(j.error_code||j.error))||'';er.status=r.status;throw er}return j})})}
function auFrom(j,email){return j&&j.access_token?{email:(j.user&&j.user.email)||email,at:j.access_token,rt:j.refresh_token,exp:Date.now()+((Number(j.expires_in)||3600)-60)*1000}:null}
function auToken(){if(!AU)return Promise.resolve(null);if(Date.now()<AU.exp)return Promise.resolve(AU.at);
  if(!auRef){var rt=AU.rt,em=AU.email;auRef=authFetch('token?grant_type=refresh_token','POST',{refresh_token:rt}).then(function(j){auRef=null;if(AU&&AU.rt===rt)auSave(auFrom(j,em));return AU&&AU.at},
    function(e){auRef=null;if(e.status>=400&&e.status<500&&AU&&AU.rt===rt){auSave(null);safeRender()}return null})}
  return auRef}
function signIn(email,pw){return authFetch('token?grant_type=password','POST',{email:email,password:pw}).then(function(j){auSave(auFrom(j,email));return AU})}
function signUp(email,pw,pend){var b={email:email,password:pw};if(pend)b.data={ca_pend:pend};return authFetch('signup?redirect_to='+encodeURIComponent(baseUrl()),'POST',b).then(function(j){var x=auFrom(j,email);if(x)auSave(x);return x})}
function doSignOut(){var em=AU&&AU.email;A.list.filter(function(x){return x.own&&x.own===em}).forEach(function(x){lsDel(CACHE+x.id);feedReset(x.id+'-')});
    var wasOwn=acc().own===em;A.list=A.list.filter(function(x){return !(x.own&&x.own===em)});if(!A.list.some(function(x){return x.id==='demo'}))A.list.unshift({id:'demo',mode:'demo'});signOut();
    ui.sync=ui.sync==='auth'?'ok':ui.sync;if(wasOwn||!A.list.some(function(x){return x.id===A.cur})){A.demoOk=false;ui.welcome=null;switchTo('demo')}else{ui.sheet=null;render()}}
function signOut(){var t=AU&&AU.at;auSave(null);if(t)authFetch('logout','POST',null,t).catch(function(){})}
function setPassword(pw){return auToken().then(function(t){if(!t)throw new Error('Войдите ещё раз');return authFetch('user','PUT',{password:pw},t)})}
function resendConfirm(email){return authFetch('resend?redirect_to='+encodeURIComponent(baseUrl()),'POST',{type:'signup',email:email})}
function recoverPw(email){return authFetch('recover?redirect_to='+encodeURIComponent(baseUrl()),'POST',{email:email})}
function authErr(e){var m=String(e&&e.message||''),c=String(e&&e.code||'');
  if(/invalid_credentials|Invalid login/i.test(c+m))return 'Неверная почта или пароль';
  if(/user_already_exists|already registered/i.test(c+m))return 'Эта почта уже зарегистрирована. Войдите с паролем';
  if(/weak_password|at least/i.test(c+m))return 'Пароль слишком простой: нужно не меньше 6 символов';
  if(/email_not_confirmed|not confirmed/i.test(c+m))return 'Сначала подтвердите почту по ссылке из письма';
  if(/over_email_send_rate_limit|email rate limit/i.test(c+m))return 'Писем отправлено слишком много. Попробуйте через час, а пока поищите прошлое письмо, в том числе в «Спаме»';
  if(/rate_limit|rate limit|seconds/i.test(c+m))return 'Слишком много попыток подряд. Подождите минуту и повторите';
  if(/same_password|different from the old/i.test(c+m))return 'Новый пароль совпадает со старым';
  if(/signup_disabled/i.test(c+m))return 'Регистрация сейчас выключена';
  if(/email_address_invalid|invalid format|Unable to validate email/i.test(c+m))return 'Проверьте адрес почты';
  if(/taken/.test(m))return 'Этот кабинет уже закреплён за другим аккаунтом';
  if(/own client/.test(m))return 'Это кабинет вашего клиента: закрепить его за собой нельзя';
  if(/Failed to fetch|NetworkError|Load failed/i.test(m))return 'Нет связи с сервером. Проверьте интернет или VPN';
  return 'Не получилось: '+m}
/* password reset: one letter a minute per address (Supabase limit); the countdown survives a reload */
var RST_KEY='coachapp-reset',RST_GAP=60,rstT=null;
function rstLeft(email){var r=lsGet(RST_KEY);if(!r||r.email!==email)return 0;return Math.max(0,Math.ceil((r.until-Date.now())/1000))}
function rstMark(email,sec){lsSet(RST_KEY,{email:email,until:Date.now()+sec*1000})}
function rstFmt(n){return Math.floor(n/60)+':'+pad(n%60)}
function rstTick(){clearInterval(rstT);rstT=setInterval(function(){var sh=ui.sheet,b=document.getElementById('ca-rst');
  if(!sh||sh.type!=='login'||(sh.sent!=='reset'&&sh.sent!=='confirm')){clearInterval(rstT);return}var n=rstLeft(sh.email);
  if(b){b.disabled=n>0;b.textContent=n>0?'Отправить ещё раз через '+rstFmt(n):'Отправить письмо ещё раз'}if(!n)clearInterval(rstT)},1000)}
function rstWait(e){var m=String(e&&e.message||''),c=String(e&&e.code||''),k=m.match(/after (\d+) seconds?/i);
  if(k)return {sec:Number(k[1]),hour:false};if(/over_email_send_rate_limit|email rate limit/i.test(c+m))return {sec:3600,hour:true};
  if(e&&e.status===429||/rate_limit|rate limit/i.test(c+m))return {sec:RST_GAP,hour:false};return null}
function sendReset(sh){var em=sh.email;sh.busy=true;sh.err=null;render();
  recoverPw(em).then(function(){sh.busy=false;sh.sent='reset';sh.at=Date.now();rstMark(em,RST_GAP);toast('Письмо отправлено на '+em);rstTick()},
    function(e){sh.busy=false;var w=rstWait(e);
      if(w){sh.sent='reset';rstMark(em,w.sec);sh.err=w.hour?'Писем на этот адрес за последний час отправлено слишком много. Новое можно будет запросить позже. Ссылка из последнего письма по-прежнему работает: поищите его, в том числе в «Спаме».':'Письмо на этот адрес уже отправлено недавно. Новое можно запросить, когда закончится отсчёт. Пока проверьте почту, в том числе «Спам».';render();rstTick();return}
      render();toast(authErr(e),true)})}
function loginWith(sh){var le=val('sh-email').toLowerCase(),lp=(fld('sh-pw')||{}).value||'';sh.email=le;
  if(!validEmail(le))return toast('Укажите почту',true);if(lp.length<6)return toast('Пароль: не меньше 6 символов',true);
  sh.busy=true;render();
  (sh.mode==='up'?signUp(le,lp,pendData(le)).catch(function(e){if(/user_already_exists|already registered/i.test(e.code+e.message))return signIn(le,lp);throw e}):signIn(le,lp)).then(function(x){
    if(!x){pendSet(le);if(sh===ui.welcome){ui.sheet={type:'login',mode:'in',why:'plain'};sh.busy=false;sh=ui.sheet}confirmSent(sh,le);return 'wait'}
    return afterLogin(sh)}).then(function(r){if(r==='wait')return;if(ui.sheet===sh)ui.sheet=null;sh.busy=false;render()},function(e){sh.busy=false;
      if(/email_not_confirmed|not confirmed/i.test(String(e&&e.code)+String(e&&e.message))){if(sh===ui.welcome){ui.sheet={type:'login',mode:'in',why:'plain',email:le};sh=ui.sheet}sh.sent='confirm';sh.email=le;sh.err='Почта ещё не подтверждена. Найдите письмо или отправьте его ещё раз.';render();rstTick();return}
      render();toast(authErr(e),true)})}
function sendAsk(sh){var em=val('sh-email').toLowerCase();if(!validEmail(em))return toast('Укажите почту, на неё придёт ссылка',true);if(sh.busy)return;sh.email=em;
  if(rstLeft(em)>0){sh.sent='reset';sh.err=null;render();rstTick();return}sendReset(sh)}
function pwField(id,ph,ac,enter){return '<div class="ca-row ca-pwrow"><input class="ca-input" id="'+id+'" type="password" placeholder="'+ph+'" autocomplete="'+ac+'"'+(enter?' data-enter="'+enter+'"':'')+'>'+
  '<button type="button" class="ca-eye" data-act="pw-eye" data-v="'+id+'" aria-label="Показать пароль" aria-pressed="false">'+ic.eye+'</button></div>'}
/* start screen for a new device: sign-in first, demo on request */
function welcomeOn(){return (location.protocol!=='file:'||lsGet('coachapp-welcome-test'))&&!AU&&acc().mode==='demo'&&!ui.demoLink}
function welcomeHtml(){var w=ui.welcome=ui.welcome||{type:'login',mode:'in',why:'plain'};
  return '<div class="ca-screen ca-welcome"><main class="ca-scroll"><div class="ca-wtop"><div class="ca-wlogo">'+ic.users+'</div><h1 class="ca-large" style="padding:0">Вход</h1><div class="ca-sub">Для коучей, психологов и их клиентов</div></div>'+
    group('','<div class="ca-row"><input class="ca-input" id="sh-email" type="email" placeholder="Почта" value="'+esc(w.email||'')+'" autocomplete="email" autocapitalize="off"></div>'+pwField('sh-pw','Пароль','current-password','w-login')+
      '<button class="ca-row ca-accent ca-wmain" data-act="w-login"'+(w.busy?' disabled':'')+'><b>'+(w.busy?'Входим…':'Войти')+'</b></button>'+
      '<button class="ca-row ca-accent ca-wmain" data-act="w-forgot">Забыли пароль?</button>')+
    group('Впервые здесь?',[['coach',ic.users,'Я коуч','Создать аккаунт'],['psy',ic.users,'Я психолог','Создать аккаунт'],['client',ic.person,'Я клиент','Открыть приглашение от коуча или психолога']].map(function(r){
      return '<button class="ca-row" data-act="'+(r[0]==='client'?'w-client':'new-space')+'" data-v="'+r[0]+'"><span class="ca-accent">'+svgc(r[1],'ca-ico')+'</span><div class="ca-grow"><b>'+r[2]+'</b><div class="ca-sub">'+r[3]+'</div></div>'+ic.chev+'</button>'}).join(''))+
    (function(){var l=A.list.filter(function(x){return x.mode!=='demo'});return l.length?group('Аккаунты на этом устройстве',l.map(function(x){return '<button class="ca-row ca-accent" data-act="switch" data-v="'+esc(x.id)+'"><div class="ca-grow">'+esc(x.name||'Аккаунт')+'<div class="ca-sub">'+esc(accType(x))+'</div></div>'+ic.chev+'</button>'}).join('')):''})()+
    '<p class="ca-gf" style="text-align:center">Версия '+VERSION+'</p></main></div>'}
function validEmail(e){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)}
/* v65: an invitation pasted by hand (the whole link or just the code), on the sign-in screen or via «Добавить кабинет по ссылке» */
function isSA(){return window.navigator.standalone===true||!!(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)}
function parseInv(t){t=String(t||'').trim();var m=t.match(/join=([A-Za-z0-9-]+)/);if(m)return {t:'client',code:m[1]};m=t.match(/coach=([A-Za-z0-9-]+)/);if(m)return {t:'coach',code:m[1]};
  var c=t.replace(/[\s.,;:'"«»]/g,'').toLowerCase();return /^c[0-9a-f]{32}$/.test(c)?{t:'client',code:c}:null}
function invInput(){return '<div class="ca-row"><input class="ca-input" id="sh-inv" placeholder="Ссылка или код приглашения" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-enter="inv-open"></div>'+
  (navigator.clipboard&&navigator.clipboard.readText?'<button class="ca-row ca-accent" data-act="inv-paste"><span style="width:22px">'+ic.link+'</span><div class="ca-grow">Вставить ссылку из буфера</div></button>':'')+
  '<button class="ca-row ca-accent" data-act="inv-open"><span style="width:22px">'+ic.chev+'</span><div class="ca-grow">Открыть приглашение</div></button>'}
function openInv(t){var x=parseInv(t);if(!x)return toast(String(t||'').trim()?'Не похоже на ссылку-приглашение. Скопируйте ссылку из сообщения целиком':'Вставьте ссылку или код приглашения',true);
  ui.sheet=null;if(x.t==='client')joinClient(x.code);else joinCoach(x.code)}
function invMsg(sh){return 'Здравствуйте, '+sh.name+'! Приглашаю вас в приложение, где будут наши сессии, '+W('задания','задачи')+' и запись ко мне.\n\n'+sh.link+'\n\n'+
  'Откройте ссылку и придумайте почту и пароль: по ним вы войдёте в свой кабинет с любого устройства. Если ссылка открылась не там (например, приложение уже добавлено на экран «Домой»), скопируйте её, в приложении на экране «Вход» нажмите «Я клиент» и вставьте.'}
function invWho(inv){inv=inv||{};return (inv.name?esc(first(inv.name))+', ':'')+(inv.coach?(inv.psy?'психолог ':'коуч ')+esc(inv.coach)+' приглашает':'вас пригласили')+' вас в приложение.'}
function claimCur(){var a=acc();if(a.mode==='demo'||!AU)return Promise.resolve(false);
  return rpc(a.mode==='coach'?'ca_claim_space':'ca_claim_link',a.mode==='coach'?{p_code:a.code}:{p_ccode:a.ccode}).then(function(){a.own=AU.email;saveA();return true})}
/* v43: cabinets hidden by the user («Убрать из списка»): kept in the account (user_metadata.ca_hidden), the coach's data stays */
function hidList(){return (AU&&AU.hidden)||[]}
function hiddenGet(){return auToken().then(function(t){if(!t)return [];return authFetch('user','GET',null,t).then(function(u){var h=(u&&u.user_metadata&&u.user_metadata.ca_hidden)||[];if(AU){AU.hidden=h;auSave(AU)}return h})}).catch(function(){return hidList()})}
function hiddenSet(h){return auToken().then(function(t){if(!t)throw new Error('Войдите ещё раз');return authFetch('user','PUT',{data:{ca_hidden:h}},t)}).then(function(){if(AU){AU.hidden=h;auSave(AU)}})}
function syncMe(){return hiddenGet().then(function(hid){return rpc('ca_me',{}).then(function(rows){var first0=null;if(hid.length){A.list=A.list.filter(function(x){return x.id===A.cur||hid.indexOf(x.id)<0})}(rows||[]).forEach(function(r){if(hid.indexOf(r.code)>=0)return;
    var ex=A.list.filter(function(x){return x.id===r.code})[0];
    if(!ex){ex=r.role==='coach'?{id:r.code,mode:'coach',code:r.code,name:r.name||'Коуч'}:{id:r.code,mode:'client',ccode:r.code,cid:r.cid,name:r.name||'Клиент',coachName:r.coach_name||''};A.list.push(ex)}
    ex.own=AU&&AU.email;first0=first0||ex});
    var got=(rows||[]).map(function(r){return r.code});A.list=A.list.filter(function(x){return x.id===A.cur||!x.own||x.own!==(AU&&AU.email)||got.indexOf(x.id)>=0});saveA();return first0})})}
/* registration with e-mail confirmation: what to do once the address is confirmed (create a cabinet or claim this one) */
var PEND_KEY='coachapp-pending';
/* v37: the pending step is also stored in the account (user_metadata.ca_pend), because the link from the letter often opens in another browser (the mail app's) */
function pendData(email,space){var a=acc(),sh=ui.sheet,x={email:email};space=space||(sh&&sh.spaceName);if(space){x.space=space;if(sh&&sh.spec==='psy')x.spec='psy'}else if(sh&&(sh.why==='joinpsy'||sh.why==='joininv')&&sh.code)x.claim={mode:'client',code:sh.code};else if(live()&&!a.own)x.claim={mode:a.mode,code:a.mode==='coach'?a.code:a.ccode};return x}
function pendSet(email){lsSet(PEND_KEY,pendData(email))}
var pendClaimed=null;
function runPending(meta){var x=lsGet(PEND_KEY);if(!x||!AU||x.email!==AU.email)x=meta;if(!x||!AU||x.email!==AU.email)return Promise.resolve(null);lsDel(PEND_KEY);
  if(x.space){var ps=x.spec==='psy',code=(ps?'p':'k')+rnd();return rpc('ca_me',{}).then(function(rows){if((rows||[]).some(function(r){return r.role==='coach'&&/^p/.test(r.code)===ps}))return 'had';return rpc('ca_create_space',{p_code:code}).then(function(){return rpc('ca_claim_space',{p_code:code})}).then(function(){initSpace(code,x.space,ps?newPsy():null);return 'space'})})}
  if(x.claim)return rpc(x.claim.mode==='coach'?'ca_claim_space':'ca_claim_link',x.claim.mode==='coach'?{p_code:x.claim.code}:{p_ccode:x.claim.code}).then(function(){var a=A.list.filter(function(y){return y.id===x.claim.code})[0];pendClaimed=x.claim.code;if(a){a.own=AU.email;saveA()}return 'claim'},function(){return null});
  return Promise.resolve(null)}
function confirmSent(sh,email){sh.busy=false;sh.mode='in';sh.sent='confirm';sh.email=email;sh.err=null;sh.at=Date.now();rstMark(email,RST_GAP);render();rstTick()}
function afterLogin(sh){var a=acc(),why=sh&&sh.why;
  /* v63 (P-6): a psychologist's invitation opens only after it is pinned to an account */
  if((why==='joinpsy'||why==='joininv')&&sh.code){var jc=sh.code;lsDel(PEND_KEY);return rpc('ca_claim_link',{p_ccode:jc}).then(function(){return true},function(e){return e}).then(function(okc){var ex=A.list.filter(function(x){return x.ccode===jc})[0];
    if(okc!==true){ui.sheet=null;toast(invErr(okc),true);return}
    ui.sheet=null;if(ex){ex.own=AU.email;saveA();ui.sync='ok';if(acc()===ex)refresh();else switchTo(ex.id);toast('Вы вошли');return}joinClient(jc,'new')})}
  var p=runPending().then(function(r){if(r==='space')return 'space';return why==='protect'&&live()&&!acc().own?claimCur():false});
  return p.then(function(cl0){if(cl0==='space'){ui.sheet=null;return}return syncMe().then(function(f){specFill();
    if(why==='join'&&sh.code){var j=A.list.filter(function(x){return x.id===sh.code})[0];if(j){switchTo(j.id);toast('Вы вошли');return}toast('Этот кабинет закреплён за другим аккаунтом',true);return}
    var mine=!!a.own&&a.own===(AU&&AU.email)&&A.list.indexOf(a)>=0;
    if(ui.sync==='auth'&&mine){ui.sync='ok';ui.sheet=null;refresh();toast('Вы вошли');return}
    if(pickNeeded()){ui.sheet=null;ui.pick=true;toast('Вы вошли');return}
    if((a.mode==='demo'||ui.sync==='auth')&&f&&f.id!==a.id){switchTo(f.id);toast('Вы вошли');return}
    if(!f&&acc().mode==='demo'&&cl0!=='had'){ui.sheet={type:'space'};render();toast('Вы вошли. Кабинета у этой почты пока нет: создайте его. Клиенту нужна ссылка-приглашение от коуча');return}
    ui.sheet=null;toast(cl0?'Готово: кабинет открывается только после входа':'Вы вошли');})})}
function needLogin(e){if(ui.sync==='auth')return;ui.sync='auth';var a=acc();if(!ui.sheet)ui.sheet=e&&e.fresh&&a.mode==='client'?{type:'login',mode:AU?'in':'up',why:'joinpsy',code:a.ccode,email:AU?AU.email:''}:{type:'login',mode:'in',why:'locked',email:AU?AU.email:''};safeRender()}
function fromRows(rows,a){
  var s=emptyS(),cm={},notes={},sn={},cs={},pn={},about={};
  function shared(d){return {draft:d.draft!=null?d.draft:(d.text||''),text:d.text||'',sentAt:d.sentAt||null,rx:Array.isArray(d.rx)?d.rx:[],at:d.at||d.sentAt||null,title:d.title||'',draftT:d.draftT!=null?d.draftT:(d.title||'')}}
  rows.forEach(function(r){if(r.kind==='client'){var c={id:r.id,name:r.data.name||'Без имени',archived:r.data.archived||null,every:r.data.every!=null?Number(r.data.every):null,ava:r.data.ava||'',contact:r.data.contact||'',tz:r.data.tz||'',rq:r.data.rq||null,rvArch:r.data.rvArch||null,pkgs:Array.isArray(r.data.pkgs)?r.data.pkgs:[],goals:[],tasks:[],sessions:[],fbs:[],diary:[]};cm[r.id]=c;s.clients.push(c)}});
  rows.forEach(function(r){var d=r.data||{},c=cm[d.cid];
    if(r.kind==='profile'){s.coachName=d.coachName||'';s.prof=d.prof&&typeof d.prof==='object'?d.prof:{};if(d.settings)s.settings={duration:d.settings.duration||60,buffer:d.settings.buffer||0,maxM:Number(d.settings.maxM)||0,week:Array.isArray(d.settings.week)?d.settings.week:[]};if(d.intake)s.intake={on:!!d.intake.on,questions:d.intake.questions||[]}}
    else if(r.kind==='day')s.days.push({id:r.id,key:d.key,from:d.from||null,to:d.to||null,busy:d.busy||[],off:!!d.off,own:d.own!==false&&!!d.from});
    else if(r.kind==='goal'&&c)c.goals.push({id:r.id,title:d.title||'',status:d.status||null,deadline:d.deadline||null,marks:Array.isArray(d.marks)?d.marks:null,marksAt:d.marksAt||null,doneAt:d.doneAt||null,statusAt:d.statusAt||null,statusBy:d.statusBy||null,refl:d.refl||'',reflAt:d.reflAt||null,arch:d.arch||null,archAt:d.archAt||null,archBy:d.archBy||null,by:d.by==='client'?'client':'coach',editAt:d.editAt||null,editBy:d.editBy||null,prevT:d.prevT||'',history:d.history||[],ord:d.ord||0});
    else if(r.kind==='task'&&c){var tk={id:r.id,title:d.title,done:!!d.done,comment:d.comment||'',ord:d.ord||0,by:d.by==='client'?'client':'coach',coachComment:d.coachComment||'',sid:d.sid,goal:d.goal||null,deadline:d.deadline||null,steps:Array.isArray(d.steps)?d.steps:[],stepsAt:d.stepsAt||null,doneAt:d.doneAt||null,doneBy:d.doneBy||null,rx:Array.isArray(d.rx)?d.rx:[],dn:Number(d.dn)||null,dfrom:d.dfrom||null,editAt:d.editAt||null,editBy:d.editBy||null,prevT:d.prevT||''};
      if(d.deleted){tk.deleted=d.deleted;if(d.delBy==='coach')tk.delBy='coach';if(a.mode!=='client'||(tk.by==='client'&&!tk.delBy))trashOf(c).push(tk)}else c.tasks.push(tk)}
    else if(r.kind==='session'){if(c)c.sessions.push({id:r.id,date:d.date,dur:d.dur||60,status:d.status||'confirmed',late:!!d.late,noshow:!!d.noshow,was:d.was||null,movedFrom:d.movedFrom||null,note:'',noteAt:null,crx:Array.isArray(d.crx)?d.crx:[],comment:d.comment||'',ccomment:d.ccomment||'',by:d.by==='coach'?'coach':'client',wait:d.wait==='client'?'client':'coach',declinedBy:d.declinedBy||null,visit:d.visit||null,fmt:d.fmt==='offline'?'offline':'online',place:d.place||'',addr:d.addr||'',reason:d.reason||'',edited:d.edited||null,paid:d.paid===true||d.paid===false||d.paid==='free'?d.paid:null,paidAt:d.paidAt||null,payRem:d.payRem||null,nopkg:!!d.nopkg,cby:d.cby==='coach'?'coach':null,keep:!!d.keep});else s.other.push({date:d.date,dur:d.dur||60,status:d.status||'confirmed'})}
    else if(r.kind==='note'){
      if(r.id==='ck-tpl')s.ckl=d.ckl||null;
      else if(r.id==='tk-tpl')s.tpls=Array.isArray(d.tpls)?d.tpls:null;
      else if(r.id==='n-'+d.sid)notes[d.sid]=d;
      else if(r.id==='nc-'+d.cid)about[d.cid]={title:d.title||'',text:d.text||'',at:d.at||null};
      else s.notes.push({id:r.id,by:'coach',cid:d.cid||null,sid:d.sid||null,title:d.title||'',text:d.text||'',at:d.at||r.updated_at||null})}
    else if(r.kind==='pnote'){
      if(a.mode!=='coach'&&d.sid&&r.id==='pn-'+d.sid)pn[d.sid]={title:d.title||'',text:d.text||'',at:d.at||null};
      else s.notes.push({id:r.id,by:'client',cid:d.cid||null,sid:d.sid||null,title:d.title||'',text:d.text||'',at:d.at||d.sentAt||r.updated_at||null,sentAt:d.sentAt||null,shTitle:d.shTitle||'',shText:d.shText||'',rx:Array.isArray(d.rx)?d.rx:[]})}
    else if(r.kind==='snote')sn[d.sid]=shared(d);
    else if(r.kind==='csnote')cs[d.sid]=shared(d);
    else if(r.kind==='intake'&&c)c.intake={answers:d.answers||{},sent:!!d.sent};
    else if(r.kind==='fb'&&c)c.fbs.push({id:r.id,sid:d.sid||null,stars:d.stars||null,text:d.text||'',pub:!!d.pub,at:d.at||r.updated_at});
    else if(r.kind==='diary'&&c)c.diary.push({day:d.day,mood:d.mood||null,title:d.title||'',text:d.text||'',shared:!!d.shared,at:d.at||r.updated_at});
    else if(r.kind==='obs'&&c)(c.obs=c.obs||[]).push({id:r.id,day:d.day||'',sit:d.sit||'',th:d.th||'',feel:d.feel||'',fe:d.fe!=null?Number(d.fe):null,body:d.body||'',act:d.act||'',shared:!!d.shared,at:d.at||r.updated_at});
    else if(r.kind==='doc')s.docs.push({id:r.id,name:d.name||'Документ',mime:d.mime||'',size:d.size||0,at:d.at||r.updated_at,share:!!d.share,th:d.th||''});
    else if(r.kind==='img'&&c)s.imgs.push({id:r.id,cid:c.id,tid:d.tid,by:d.by==='coach'?'coach':'client',at:d.at||r.updated_at,w:d.w||0,h:d.h||0,th:d.th||''});
  });
  function byOrd(x,y){return (x.ord||0)-(y.ord||0)}
  s.clients.forEach(function(c){c.goals.sort(byOrd);c.tasks.sort(byOrd);if(about[c.id])c.about=about[c.id];normC(c);
    c.sessions.forEach(function(x){if(notes[x.id]){x.note=notes[x.id].text||'';x.noteT=notes[x.id].title||'';x.noteAt=notes[x.id].at||null;if(notes[x.id].ck)x.ck=notes[x.id].ck}if(sn[x.id])x.sn=sn[x.id];if(cs[x.id])x.cs=cs[x.id];if(pn[x.id])x.pn=pn[x.id]})});
  s.clients.sort(function(x,y){return x.name<y.name?-1:1});
  if(a.mode==='client'){s.clients=s.clients.filter(function(c){return c.id===a.cid||s.clients.length===1});s.currentClientId=s.clients[0]&&s.clients[0].id}
  return s;
}
function ser(kind,o,c){
  switch(kind){
  case 'profile':return ['profile',{coachName:S.coachName,settings:S.settings,intake:S.intake,prof:S.prof||{}}];
  case 'client':return [o.id,{name:o.name,archived:o.archived||null,every:o.every!=null?o.every:null,ava:o.ava||'',contact:o.contact||'',tz:o.tz||'',rq:o.rq||null,rvArch:o.rvArch||null,pkgs:o.pkgs||[]}];
  case 'fb':return [o.id,{cid:c.id,sid:null,stars:o.stars||null,text:o.text||'',pub:!!o.pub&&!psy()}];
  case 'diary':return ['dy-'+c.id+'-'+o.day,{cid:c.id,day:o.day,mood:o.mood||null,title:o.title||'',text:o.text||'',shared:!!o.shared}];
  case 'obs':return [o.id,{cid:c.id,day:o.day,sit:o.sit||'',th:o.th||'',feel:o.feel||'',fe:o.fe!=null?o.fe:null,body:o.body||'',act:o.act||'',shared:!!o.shared}];
  case 'doc':var dd={name:o.name||'Документ',mime:o.mime||'',size:o.size||0,at:o.at,share:!!o.share,th:o.th||''};if(o.up)dd.data=o.up;return [o.id,dd];
  case 'img':return [o.id,{cid:o.cid,tid:o.tid,w:o.w,h:o.h,th:o.th,data:o.data||IMGC[o.id]||''}];
  case 'goal':return [o.id,{cid:c.id,title:o.title,status:gStatus(o),deadline:o.deadline||null,marks:o.marks||[],marksAt:o.marksAt||null,doneAt:o.doneAt||null,statusAt:o.statusAt||null,statusBy:o.statusBy||null,refl:o.refl||'',reflAt:o.reflAt||null,arch:o.arch||null,archAt:o.archAt||null,archBy:o.archBy||null,ord:o.ord||0,by:o.by==='client'?'client':'coach',editAt:o.editAt||null,editBy:o.editBy||null,prevT:o.prevT||null}];
  case 'task':return [o.id,{cid:c.id,title:o.title,done:o.done,comment:o.comment,ord:o.ord||0,by:o.by==='client'?'client':'coach',coachComment:o.coachComment||'',deleted:o.deleted||null,sid:o.sid||null,goal:o.goal||null,deadline:o.deadline||null,steps:o.steps||[],stepsAt:o.stepsAt||null,doneAt:o.doneAt||null,doneBy:o.doneBy||null,rx:o.rx||[],dn:o.dn||null,dfrom:o.dfrom||null,delBy:o.delBy||null,editAt:o.editAt||null,editBy:o.editBy||null,prevT:o.prevT||null}];
  case 'session':var sd={cid:c.id,date:o.date,dur:o.dur,status:o.status||'confirmed'};if(o.late)sd.late=true;if(o.noshow)sd.noshow=true;if(o.movedFrom)sd.movedFrom=o.movedFrom;if(o.was)sd.was=o.was;sd.comment=o.comment||'';sd.ccomment=o.ccomment||'';sd.by=o.by==='coach'?'coach':'client';sd.wait=o.wait==='client'?'client':'coach';if(o.declinedBy)sd.declinedBy=o.declinedBy;if(o.crx&&o.crx.length)sd.crx=o.crx;if(o.visit)sd.visit=o.visit;sd.fmt=o.fmt==='offline'?'offline':'online';if(o.place&&sd.fmt==='offline')sd.place=String(o.place).slice(0,200);if(o.addr&&sd.fmt==='offline')sd.addr=String(o.addr).slice(0,300);if(o.reason)sd.reason=o.reason;if(o.edited)sd.edited=o.edited;if(o.paid!=null){sd.paid=o.paid;sd.paidAt=o.paidAt||null}if(o.payRem)sd.payRem=o.payRem;if(o.nopkg)sd.nopkg=true;if(o.cby)sd.cby=o.cby;if(o.keep)sd.keep=true;return [o.id,sd];
  case 'intake':return ['in-'+c.id,{cid:c.id,answers:(c.intake||{}).answers||{},sent:!!(c.intake||{}).sent}];
  case 'note':var nd1={cid:c.id,sid:o.id,title:o.noteT||'',text:o.note||'',at:o.noteAt||null};if(o.ck)nd1.ck=o.ck;return ['n-'+o.id,nd1];
  case 'ckl':return ['ck-tpl',{cid:null,sid:null,title:'',text:'',ckl:S.ckl||null},'note'];
  case 'tpls':return ['tk-tpl',{cid:null,sid:null,title:'',text:'',tpls:S.tpls||null},'note'];
  case 'about':return ['nc-'+c.id,{cid:c.id,title:(c.about||{}).title||'',text:(c.about||{}).text||'',at:(c.about||{}).at||null},'note'];
  case 'fnote':var fd={cid:o.cid||null,sid:o.sid||null,title:o.title||'',text:o.text||'',at:o.at||null};if(o.by==='client'){fd.sentAt=o.sentAt||null;fd.shTitle=o.sentAt?o.shTitle||'':'';fd.shText=o.sentAt?o.shText||'':''}return [o.id,fd,o.by==='client'?'pnote':'note'];
  case 'pnrx':return [o.id,{rx:o.rx||[]},'pnote'];
  case 'snote':case 'csnote':var x=o[kind==='snote'?'sn':'cs'];return [(kind==='snote'?'sn-':'cs-')+o.id,{cid:c.id,sid:o.id,draft:x.draft||'',text:x.text||'',draftT:x.draftT||'',title:x.sentAt?x.title||'':'',sentAt:x.sentAt||null,rx:x.rx||[],at:x.at||null}];
  case 'pnote':return ['pn-'+o.id,{cid:c.id,sid:o.id,title:(o.pn||{}).title||'',text:(o.pn||{}).text||''}];
  case 'day':var oh=ownHours(o);return [o.id,{key:o.key,from:oh?o.from:null,to:oh?o.to:null,busy:o.busy,off:!!o.off,own:oh}];
  }
}
var pending={},inflight=0,flushT=null,needRefresh=false,wseq=0;
function put(kind,o,c,delay){save();if(!live())return;wseq++;var x=ser(kind,o,c);pending[x[0]]={kind:x[2]||kind,data:x[1]};clearTimeout(flushT);flushT=setTimeout(flush,delay||0)}
function delItem(id){save();if(!live())return;wseq++;pending[id]={del:true};clearTimeout(flushT);flushT=setTimeout(flush,0)}
function busy(){return inflight>0||Object.keys(pending).length>0}
function flush(){
  clearTimeout(flushT);flushT=null;var a=acc();if(a.mode==='demo'){pending={};return}
  Object.keys(pending).forEach(function(id){
    var it=pending[id];delete pending[id];inflight++;
    var p=it.del?(a.mode==='coach'?rpc('ca_del',{p_code:a.code,p_id:id}):rpc('ca_client_del',{p_ccode:a.ccode,p_id:id})):a.mode==='coach'?rpc('ca_put',{p_code:a.code,p_id:id,p_kind:it.kind,p_data:it.data}):rpc('ca_client_put',{p_ccode:a.ccode,p_id:id,p_kind:it.kind,p_data:it.data});
    p.then(function(){if(ui.sync!=='ok'){ui.sync='ok';safeRender()}},function(e){if(e&&e.login)return needLogin(e);ui.sync='err';toast('Не сохранилось. Проверьте интернет или VPN',true)})
     .then(function(){inflight--;if(!busy()){notify();if(needRefresh){needRefresh=false;refresh()}}});
  });
}
var gen=0;
function refresh(){
  var a=acc();if(a.mode==='demo')return;
  if(busy()){needRefresh=true;return}
  var my=++gen,ws=wseq;
  var p=a.mode==='coach'?Promise.all([rpc('ca_get',{p_code:a.code}),rpc('ca_links_list',{p_code:a.code})]):rpc('ca_client_get',{p_ccode:a.ccode}).then(function(r){return [r,null]});
  p.then(function(res){
    if(my!==gen||acc()!==a)return;
    if(busy()){needRefresh=true;return}
    if(ws!==wseq){soon();return}
    var rows=res[0]||[];
    if(a.mode==='client'&&!rows.some(function(r){return r.kind==='client'})){S=emptyS();ui.sync='gone';safeRender();return}
    var ns=fromRows(rows,a);
    if(res[1])res[1].forEach(function(l){ns.links[l.client_id]=l.ccode});
    S=ns;ui.sync='ok';purgeTrash();feedSync(true);
    if(a.mode==='client'){var m=S.clients[0];if(m&&(a.name!==m.name||a.coachName!==S.coachName)){a.name=m.name;a.coachName=S.coachName;saveA()}}
    else if(a.name!==S.coachName&&S.coachName){a.name=S.coachName;saveA()}
    save();rtEnsure(channels());autoTz();syncAva();xbusyLoad(a);safeRender();
  }).catch(function(e){if(my!==gen)return;if(e&&e.login){if(S.loading)S.loading=false;return needLogin(e)}ui.sync='err';if(S.loading)S.loading=false;safeRender()});
}
var refT=null;function soon(){clearTimeout(refT);refT=setTimeout(refresh,350)}
/* realtime: a "something changed" signal, then each side re-reads */
var RT={c:null,ch:{},loading:false,failed:false};
function loadRT(cb){
  if(window.supabase&&window.supabase.createClient)return cb();
  if(RT.failed)return;var q=RT.q=RT.q||[];q.push(cb);if(RT.loading)return;RT.loading=true;
  var s=document.createElement('script');s.src=CFG.rt;s.async=true;
  s.onload=function(){RT.loading=false;(RT.q||[]).splice(0).forEach(function(f){try{f()}catch(e){}})};
  s.onerror=function(){RT.loading=false;RT.failed=true};document.head.appendChild(s);
}
function channels(){var a=acc();if(a.mode==='coach'){var r=['ca:'+a.code];for(var k in S.links)r.push('ca:'+S.links[k]);return r}if(a.mode==='client')return ['ca:'+a.ccode];return []}
function rtEnsure(names){
  if(!names.length)return;
  loadRT(function(){
    try{
      if(!RT.c)RT.c=window.supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
      names.forEach(function(nm){if(RT.ch[nm])return;var ch=RT.c.channel(nm,{config:{broadcast:{self:false}}});ch.on('broadcast',{event:'chg'},function(){soon()});ch.subscribe();RT.ch[nm]=ch});
    }catch(e){}
  });
}
function rtStop(){if(RT.c){for(var k in RT.ch){try{RT.c.removeChannel(RT.ch[k])}catch(e){}}}RT.ch={}}
function notify(){for(var k in RT.ch){try{RT.ch[k].send({type:'broadcast',event:'chg',payload:{t:Date.now()}})}catch(e){}}}
var poll=null;
function startLive(){rtStop();clearInterval(poll);refresh();poll=setInterval(function(){if(!document.hidden)refresh()},20000)}
function stopLive(){rtStop();clearInterval(poll);poll=null;gen++}
document.addEventListener('visibilitychange',function(){if(document.hidden){pickSeen();return}if(pickDue()&&!ui.sheet){ui.pick=true;render();return}if(live())refresh()});
window.addEventListener('pagehide',function(){pickSeen()});

/* theme */
var THEMES=[['system','Как в системе','Днём Лён, ночью Графит'],['linen','Лён','Тёплый светлый','#F5F2EC','#FFFFFF','#8A7560'],['sage','Шалфей','Светлый, зеленоватый','#F1F2EE','#FBFBF9','#6F7D6A'],['mist','Туман','Холодный светлый','#EFF1F3','#FFFFFF','#5E6E7E'],['graphite','Графит','Тёмный, шампань','#1C1C1E','#2A2A2C','#C2B49A'],['mocha','Мокко','Тёплый тёмный','#221E1B','#2E2925','#B08D6E']];
function thNorm(v){v={auto:'system',light:'linen',dark:'graphite'}[v]||v;return THEMES.some(function(t){return t[0]===v})?v:'linen'}
var TH=thNorm(lsGet(THEME_KEY)),mq=window.matchMedia?window.matchMedia('(prefers-color-scheme: dark)'):null;
function thKey(){return TH==='system'?(mq&&mq.matches?'graphite':'linen'):TH}
function applyTheme(){var r=document.getElementById('ca-root');if(!r)return;var k=thKey(),d=k==='graphite'||k==='mocha';THEMES.forEach(function(t){r.classList.toggle('th-'+t[0],t[0]===k)});r.classList.toggle('ca-dark',d);var bg=(THEMES.filter(function(t){return t[0]===k})[0]||[])[3];var mc=document.querySelector('meta[name=theme-color]');if(mc&&bg)mc.setAttribute('content',bg);if(r.classList.contains('ca-standalone')){document.documentElement.style.background=document.body.style.background=bg||'#F5F2EC'}}
/* v58: appearance — accent colour and font pair on top of the theme, stored on this device */
var LOOK_KEY='coachapp-look',LOOK=lsGet(LOOK_KEY)||{};
var ACCENTS=[['','Из темы'],['#8A7560','Орех'],['#6F7D6A','Шалфей'],['#5E6E7E','Сланец'],['#2F7F86','Бирюза'],['#5856D6','Индиго'],['#A0577A','Слива'],['#C2703D','Терракота'],['#B8913A','Охра']];
var FONTS=[['classic','Классика','Заголовки с засечками, текст без засечек','ui-serif,"New York","Iowan Old Style",Georgia,serif',''],
  ['modern','Современный','Всё без засечек, строго и чисто','-apple-system,BlinkMacSystemFont,"SF Pro Display","Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif',''],
  ['soft','Мягкий','Скруглённые буквы, дружелюбно','ui-rounded,"SF Pro Rounded","Nunito","Varela Round",-apple-system,BlinkMacSystemFont,sans-serif','ui-rounded,"SF Pro Rounded","Nunito",-apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif']];
function lookFont(){return FONTS.filter(function(f){return f[0]===LOOK.font})[0]||FONTS[0]}
function hexRgba(h,a){var n=parseInt(h.slice(1),16);return 'rgba('+(n>>16&255)+','+(n>>8&255)+','+(n&255)+','+a+')'}
function applyLook(){var r=document.getElementById('ca-root');if(!r)return;var a=LOOK.acc&&/^#[0-9a-f]{6}$/i.test(LOOK.acc)?LOOK.acc:'',f=lookFont();
  ['--accent','--accent-soft','--coach','--client'].forEach(function(k){r.style.removeProperty(k)});
  if(a){r.style.setProperty('--accent',a);r.style.setProperty('--accent-soft',hexRgba(a,.14))}
  if(f[0]==='classic')r.style.removeProperty('--serif');else r.style.setProperty('--serif',f[3]);
  r.style.fontFamily=f[4]||'';r.classList.toggle('ca-fsoft',f[0]==='soft');r.classList.toggle('ca-fmodern',f[0]==='modern')}
if(mq){if(mq.addEventListener)mq.addEventListener('change',applyTheme);else if(mq.addListener)mq.addListener(applyTheme)}

/* helpers */
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var FD=new Intl.DateTimeFormat('ru-RU',{weekday:'short',day:'numeric',month:'long'});
var FW=new Intl.DateTimeFormat('ru-RU',{weekday:'short'});
function hm(d){return pad(d.getHours())+':'+pad(d.getMinutes())}
function range(iso,dur){var d=new Date(iso),e=new Date(d.getTime()+(dur||60)*60000);return hm(d)+'–'+hm(e)}
function fmtS(s){return FD.format(new Date(s.date))+', '+range(s.date,s.dur)}
function dayLabel(k){var t=k===todayKey()?'Сегодня, ':k===keyOff(1)?'Завтра, ':'';return t+FD.format(new Date(k+'T00:00'))}
function fmtDur(m){var h=Math.floor(m/60),r=m%60;return (h?h+' ч':'')+(h&&r?' ':'')+(r?r+' мин':'')||'0 мин'}
function now(){return Date.now()}
function st(s){return s.status||'confirmed'}
/* pkg 17: format (online / in person), reason of cancel or move */
function fmtOf(s){return s&&s.fmt==='offline'?'offline':'online'}
function fmtTxt(s){return fmtOf(s)==='offline'?'Лично':'Онлайн'}
function fmtIco(f){return svgc(f==='offline'?ic.pin:ic.video,'ca-fmti')}
function fmtLbl(s,low){var t=fmtTxt(s);return '<span class="ca-fmt">'+fmtIco(fmtOf(s))+(low?t.toLowerCase():t)+'</span>'}
function fmtTag(s){return '<span class="ca-tag fmt'+(fmtOf(s)==='offline'?' off':'')+'">'+fmtLbl(s)+'</span>'}
var OFFLINE_NOTE='Личную встречу коуч подтверждает отдельно: место и время.';
/* v53: meeting place for in-person sessions (optional), set by the coach, shown to both */
function placeBlk(c,s){if(fmtOf(s)!=='offline'||!active(s))return '';var a=' data-c="'+c.id+'" data-s="'+s.id+'" rows="1"';
  return group('Место встречи','<div class="ca-plab">Место</div><textarea class="ca-ta ca-plta" data-input="splace"'+a+' maxlength="200" placeholder="Например: кафе «Зерно» · необязательно">'+esc(s.place||'')+'</textarea>'+
    '<div class="ca-plab ca-plsep">Адрес</div><textarea class="ca-ta ca-plta" data-input="saddr"'+a+' maxlength="300" placeholder="Например: Тверская, 12, 2 этаж · необязательно">'+esc(s.addr||'')+'</textarea>','Клиент увидит место и адрес в своей карточке сессии.','coach')}
function placeView(s){var r='';if(s.place)r+='<div class="ca-row" style="display:block;line-height:1.4"><div class="ca-sub" style="margin:0 0 2px">Место</div><div style="white-space:pre-wrap">'+esc(s.place)+'</div></div>';
  if(s.addr)r+='<div class="ca-row" style="display:block;line-height:1.4"><div class="ca-sub" style="margin:0 0 2px">Адрес</div><div style="white-space:pre-wrap">'+esc(s.addr)+'</div></div>';return r}
function offNote(txt){return '<div class="ca-row ca-offnote" style="align-items:flex-start"><span class="ca-orange" style="margin:0">'+svgc(ic.warn,'ca-ico')+'</span><div class="ca-grow ca-sub" style="margin:0;line-height:1.4">'+txt+'</div></div>'}
function reasonLine(s){return s.reason?'<div class="ca-sub ca-cq ca-rsn">Причина: «'+esc(s.reason)+'»</div>':''}
function active(s){var x=st(s);return x!=='declined'&&x!=='cancelled'}
function lateNow(s){return st(s)==='confirmed'&&new Date(s.date)-now()<864e5}
function cl(id){for(var i=0;i<S.clients.length;i++)if(S.clients[i].id===id)return S.clients[i];return null}
function find(arr,id){for(var i=0;i<arr.length;i++)if(arr[i].id===id)return arr[i];return null}
function dayBy(k){for(var i=0;i<S.days.length;i++)if(S.days[i].key===k)return S.days[i];return null}
function byDate(a,b){return new Date(a.date)-new Date(b.date)}
/* working time: week template + per-date exceptions (day items) */
var WDN=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
function wdOf(k){return (new Date(k+'T00:00').getDay()+6)%7}
function week(){return (S.settings&&S.settings.week)||[]}
function ruleFor(k){var w=wdOf(k),r=week().filter(function(x){return x.days.indexOf(w)>=0});return r[0]||null}
function ownHours(d){return !!(d&&!d.off&&d.own!==false&&d.from&&d.to)}
function workOf(k){
  var d=dayBy(k),r=ruleFor(k);if(d&&d.off)return null;
  var own=ownHours(d),w=own?{from:d.from,to:d.to,src:'own'}:r?{from:r.from,to:r.to,src:'tmpl'}:null;if(!w)return null;
  var b=(d&&d.busy||[]).slice();if(!own&&r&&r.brk&&r.brk.from&&r.brk.to)b.push({id:'brk',from:r.brk.from,to:r.brk.to,brk:true});
  w.busy=b.sort(function(x,y){return toMin(x.from)-toMin(y.from)});w.day=d;w.rule=r;return w}
function ensureDay(k){var d=dayBy(k);if(!d){d={id:uid(),key:k,from:null,to:null,busy:[],off:false,own:false};S.days.push(d)}return d}
function tidyDay(d){if(!isExc(d)&&!d.busy.length){S.days=S.days.filter(function(x){return x!==d});delItem(d.id)}else put('day',d)}
function isExc(d){return !!(d&&(d.off||ownHours(d)))}
function daysLabel(days){var a=days.slice().sort();if(a.length===7)return 'Каждый день';if(a.join()==='0,1,2,3,4')return 'Будни';if(a.join()==='5,6')return 'Выходные';
  var out=[],i=0;while(i<a.length){var j=i;while(j+1<a.length&&a[j+1]===a[j]+1)j++;out.push(j-i>=2?WDN[a[i]]+'–'+WDN[a[j]]:a.slice(i,j+1).map(function(x){return WDN[x]}).join(', '));i=j+1}return out.join(', ')||'Дни не выбраны'}
function excSig(d){return d.off?'off':d.from+'-'+d.to}
function excGroups(ex){var out=[],cur=null;ex.forEach(function(d){if(cur&&excSig(d)===cur.s&&addDays(cur.d[cur.d.length-1].key,1)===d.key)cur.d.push(d);else{cur={s:excSig(d),d:[d]};out.push(cur)}});return out}
var FDM=new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long'});
function periodLbl(a,b){if(a===b)return cap(FD.format(new Date(a+'T00:00')));var da=new Date(a+'T00:00'),db=new Date(b+'T00:00');
  return da.getMonth()===db.getMonth()&&da.getFullYear()===db.getFullYear()?da.getDate()+'–'+FDM.format(db):FDM.format(da)+' – '+FDM.format(db)}
function keysIn(a,b){var r=[],k=a;while(k<=b&&r.length<92){r.push(k);k=addDays(k,1)}return r}
/* v66 (pkg 21, COACH-178): sessions that ended up on a day off, a vacation or outside working hours */
function offWork(s,req){if(!active(s)||new Date(s.date)<=now()||(!req&&st(s)==='pending'&&!waitsClient(s)))return false;var d=new Date(s.date),k=keyOf(d),dd=dayBy(k),exc=isExc(dd);
  /* exceptions (day off, vacation, other hours) check every session; the week template only client bookings:
     the coach may put a session outside the template on purpose, a client could book only inside it */
  if(!exc&&(s.by==='coach'||!week().length))return false;
  var w=workOf(k);if(!w)return true;var m0=d.getHours()*60+d.getMinutes();return m0<toMin(w.from)||m0+(s.dur||60)>toMin(w.to)}
function offList(all){var r=[];S.clients.forEach(function(c){c.sessions.forEach(function(s){if(offWork(s)&&(all||!s.keep))r.push({c:c,s:s,date:s.date})})});return r.sort(byDate)}
function offWhy(s){var k=keyOf(new Date(s.date)),w=workOf(k),d=dayBy(k);return !w?(d&&d.off?'Выходной или отпуск':'Нерабочий день по шаблону'):'Вне рабочего времени '+w.from+'–'+w.to}
function offBtns(c,s){var a=' data-c="'+c.id+'" data-s="'+s.id+'"';return '<div class="ca-ndbtns"><button class="ca-mini" data-act="off-keep"'+a+'>Оставить</button><button class="ca-mini" data-act="off-cancel"'+a+'>Отменить</button><button class="ca-mini pri" data-act="off-move"'+a+'>Перенести</button></div>'}
function offRow(u){return '<div class="ca-row" style="display:block"><div class="ca-ndrow ca-tap" data-act="open-note" data-c="'+u.c.id+'" data-s="'+u.s.id+'" role="button">'+cAva(u.c,36)+'<div class="ca-grow" style="min-width:0"><div class="ca-head">'+esc(u.c.name)+'</div><div class="ca-sub">'+fmtS(u.s)+(st(u.s)==='pending'?' · не подтверждена':'')+'</div><div class="ca-sub ca-orange" style="margin:0">'+offWhy(u.s)+'</div></div></div>'+offBtns(u.c,u.s)+'</div>'}
function offView(){var l=offList(),kept=offList(true).filter(function(u){return u.s.keep}),body='<div style="height:12px"></div>';
  body+=l.length?group('Нужно решить · '+l.length,l.map(offRow).join(''),'Перенести: клиенту уйдёт предложение нового времени, он подтвердит или отклонит. Отменить: клиент увидит отмену и причину, с пакета сессия не спишется. Оставить: сессия остаётся как есть, приложение больше не напоминает.')
    :'<div class="ca-empty">'+ic.check+'<b>Всё разобрано</b>На выходные и в нерабочее время записей нет.</div>';
  if(kept.length)body+=group('Вы оставили',kept.map(function(u){return '<button class="ca-row" data-act="open-note" data-c="'+u.c.id+'" data-s="'+u.s.id+'">'+cAva(u.c,32)+'<div class="ca-grow"><div>'+esc(u.c.name)+'</div><div class="ca-sub">'+fmtS(u.s)+' · '+offWhy(u.s)+'</div></div>'+ic.chev+'</button>'}).join(''));
  return {title:'Сессии в нерабочее время',left:backBtn,body:body}}
/* after a change of working time: show the affected sessions right away */
function offAfter(before,msg){var n=offList().length;if(n>before){ui.sheet=null;var top=ui.stack[ui.stack.length-1];if(!top||top.type!=='offwork')ui.stack.push({type:'offwork'});ui.anim='push';
  toast((msg?msg+'. ':'')+'На эти даты есть записи: '+n+'. Решите, что с ними',true);return true}return false}
/* v67 (pkg 22, COACH-176): app feedback goes to ca_app_feedback and on to the Notion board (schema v20) */
function platLbl(){var u=navigator.userAgent||'',d=/iPhone/.test(u)?'iPhone':/iPad/.test(u)?'iPad':/Android/.test(u)?'Android':/Macintosh|Mac OS/.test(u)?'Mac':/Windows/.test(u)?'Windows':/Linux/.test(u)?'Linux':'другое';
  var pwa=false;try{pwa=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true}catch(e){}return 'веб, '+d+(pwa?', с экрана «Домой»':'')}
/* v72 (pkg 24, COACH-165): the same feedback by voice, up to 3 minutes, no transcript (schema v22). VR = the recording in progress */
var VR=null,VR_MAX=180;
function vrCan(){return !!(window.MediaRecorder&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)}
function vrMime(){var l=['audio/mp4;codecs=mp4a.40.2','audio/mp4','audio/webm;codecs=opus','audio/webm','audio/ogg;codecs=opus'];for(var i=0;i<l.length;i++){try{if(MediaRecorder.isTypeSupported(l[i]))return l[i]}catch(e){}}return ''}
function vrTime(n){return Math.floor(n/60)+':'+pad(n%60)}
function vrSec(v){return Math.min(VR_MAX,Math.max(1,Math.round((Date.now()-v.t0)/1000)))}
function vrFree(v){clearInterval(v.iv);v.st.getTracks().forEach(function(t){t.stop()})}
function vrDrop(){var v=VR;if(!v)return;VR=null;v.drop=true;try{v.mr.stop()}catch(e){}vrFree(v)}
function vrStop(){var v=VR;if(!v||v.end)return;v.end=vrSec(v);try{v.mr.stop()}catch(e){vrDrop();render()}}
function vrStart(sh){if(VR||sh.vask)return;sh.vask=true;
  navigator.mediaDevices.getUserMedia({audio:true}).then(function(st){sh.vask=false;
    if(ui.sheet!==sh){st.getTracks().forEach(function(t){t.stop()});return}
    var m=vrMime(),mr,o={audioBitsPerSecond:32000};if(m)o.mimeType=m;
    try{mr=new MediaRecorder(st,o)}catch(e){st.getTracks().forEach(function(t){t.stop()});return toast('На этом устройстве запись не работает. Напишите текстом',true)}
    var v=VR={sh:sh,st:st,mr:mr,ch:[],t0:Date.now()};
    mr.ondataavailable=function(e){if(e.data&&e.data.size)v.ch.push(e.data)};
    mr.onstop=function(){var sec=v.end||vrSec(v);vrFree(v);if(VR===v)VR=null;if(v.drop||ui.sheet!==sh)return;
      var bl=new Blob(v.ch,{type:mr.mimeType||m||'audio/mp4'}),fr=new FileReader();
      fr.onload=function(){var u=String(fr.result),i=u.indexOf(';base64,'),ty=(u.slice(5,i<0?5:i).split(';')[0]||'').replace('video/','audio/').replace('x-m4a','mp4');
        if(i<0||bl.size<500){render();return toast('Запись не получилась. Попробуйте ещё раз',true)}
        sh.aud='data:'+ty+u.slice(i);sh.asec=sec;sh.dirty=true;render()};
      fr.onerror=function(){render();toast('Запись не получилась. Попробуйте ещё раз',true)};fr.readAsDataURL(bl)};
    mr.start(1000);
    v.iv=setInterval(function(){if(VR!==v)return clearInterval(v.iv);var n=vrSec(v),e=document.getElementById('ca-vrt');if(e)e.textContent=vrTime(n)+' из '+vrTime(VR_MAX);if(n>=VR_MAX)vrStop()},250);render()},
  function(e){sh.vask=false;toast(e&&/NotAllowed|Security/.test(e.name)?'Нет доступа к микрофону. Разрешите его в настройках браузера или напишите текстом':'Микрофон не найден. Напишите текстом',true)})}
function vrRow(sh){
  if(!vrCan())return '';
  if(!AU)return '<div class="ca-row ca-sub" style="margin:0">Голосом можно после входа в аккаунт</div>';
  if(VR&&VR.sh===sh)return '<div class="ca-row"><i class="ca-vrdot"></i><div class="ca-grow">Идёт запись<div class="ca-sub" id="ca-vrt">'+vrTime(vrSec(VR))+' из '+vrTime(VR_MAX)+'</div></div><button class="ca-mini pri" data-act="vr-stop">Стоп</button></div>';
  if(sh.aud)return '<div class="ca-row" style="flex-wrap:wrap"><div class="ca-grow">Запись, '+vrTime(sh.asec)+'</div><button class="ca-mini" data-act="vr-del">Удалить</button><audio class="ca-vra" controls preload="metadata" src="'+esc(sh.aud)+'"></audio></div>';
  return '<button class="ca-row ca-accent" data-act="vr-start"><span style="width:22px">'+svgc(ic.mic,'ca-ico')+'</span><div class="ca-grow">Записать голосом</div><span class="ca-val">до 3 минут</span></button>'}
/* the link «Прослушать» from the Notion card: #voice=<key> */
function voicePage(tok){var app=document.getElementById('ca-app');
  function show(h){app.innerHTML='<div class="ca-scroll" style="padding:48px 0 24px">'+h+'</div>'}
  show('<div class="ca-empty">Загружаю запись…</div>');
  rpc('ca_app_feedback_audio',{p_token:tok}).then(function(x){
    if(!x||!/^data:audio\/[a-z0-9]+;base64,/.test(x.audio||''))return show('<div class="ca-empty">'+ic.mic+'<b>Записи нет</b>Ссылка неверная, или запись уже удалили.</div>');
    show(group('Отзыв о приложении голосом','<div class="ca-row" style="flex-wrap:wrap"><div class="ca-grow"><div class="ca-head">'+({coach:'Коуч',client:'Клиент',psy:'Психолог'}[x.role]||'Пользователь')+' · '+vrTime(Number(x.sec)||0)+'</div><div class="ca-sub">'+fmtWhen(x.at)+' · запись №'+Number(x.id)+'</div></div><audio class="ca-vra" controls preload="metadata" src="'+esc(x.audio)+'"></audio></div>'+(x.body?'<div class="ca-row" style="display:block;line-height:1.4;white-space:pre-wrap">'+esc(x.body)+'</div>':''),'Имя автора есть в карточке Notion. Не пересылайте ссылку: по ней запись откроет любой.'))},
  function(){show('<div class="ca-empty">'+ic.warn+'<b>Не удалось загрузить</b>Проверьте интернет или VPN и обновите страницу.</div>')})}
function ruleSync(sh){if(!sh||!sh.groups)return;sh.groups.forEach(function(g,i){var f=fld('sh-from-'+i);if(!f)return;g.from=val('sh-from-'+i);g.to=val('sh-to-'+i);g.bf=val('sh-bf-'+i);g.bt=val('sh-bt-'+i)})}
function ruleSub(r){return r.from+'–'+r.to+(r.brk&&r.brk.from?' · перерыв '+r.brk.from+'–'+r.brk.to:'')}
function lastPast(c){var l=c.sessions.filter(isPast).sort(byDate);return l.length?l[l.length-1]:null}
function liveCl(){return S.clients.filter(function(c){return !c.archived})}
function archCl(){return S.clients.filter(function(c){return c.archived})}
function rankedClients(){
  return liveCl().sort(function(a,b){var na=nextSession(a),nb=nextSession(b);
    if(na||nb){if(!na)return 1;if(!nb)return -1;return byDate(na,nb)}
    var la=lastPast(a),lb=lastPast(b);if(la||lb){if(!la)return 1;if(!lb)return -1;return byDate(lb,la)}
    return a.name<b.name?-1:1})}
function nextSession(c){var f=c.sessions.filter(function(s){return active(s)&&new Date(s.date)>now()}).sort(byDate);return f.length?f[0]:null}
function upcomingSessions(){var r=[];S.clients.forEach(function(c){c.sessions.forEach(function(s){if(st(s)==='confirmed'&&new Date(s.date)>now())r.push({c:c,s:s,date:s.date})})});return r.sort(byDate)}
function waitsClient(s){return st(s)==='pending'&&s.wait==='client'}
function endOf(s){return new Date(s.date).getTime()+(s.dur||60)*60000}
function isPast(s){return st(s)==='confirmed'&&endOf(s)<=now()}
function requests(){var r=[];S.clients.forEach(function(c){c.sessions.forEach(function(s){if(st(s)==='pending'&&!waitsClient(s)&&new Date(s.date)>now())r.push({c:c,s:s,date:s.date})})});return r.sort(byDate)}
function sessionsOn(k,skip){var r=[];S.clients.forEach(function(c){c.sessions.forEach(function(s){var d=new Date(s.date);if(active(s)&&s.id!==skip&&keyOf(d)===k)r.push({c:c,s:s,start:d.getHours()*60+d.getMinutes(),dur:s.dur||60})})});return r.sort(function(a,b){return a.start-b.start})}
/* pkg 19: daily limit of session time (settings.maxM minutes, 0 = none) */
function maxM(){return (S.settings&&Number(S.settings.maxM))||0}
function dayLoad(k,skip){var m=0;sessionsOn(k,skip).forEach(function(x){m+=x.dur});
  (S.other||[]).forEach(function(o){if(o.status==='declined'||o.status==='cancelled'||o.id===skip)return;if(keyOf(new Date(o.date))===k)m+=o.dur||60});return m}
function dayFull(k,skip,dur){var l=maxM();return !!(l&&dayLoad(k,skip)+(dur||0)>l)}
/* v63 (P-6): sessions in the other cabinets of the same person (coach and psychologist), times only, schema v18 */
var XBUSY=[];
function xbusyLoad(a){if(!a||a.mode==='demo')return;(a.mode==='coach'?rpc('ca_busy',{p_code:a.code}):rpc('ca_client_busy',{p_ccode:a.ccode})).then(function(r){if(acc()!==a)return;XBUSY=(r||[]).map(function(x){return {date:x.date,dur:Number(x.dur)||60,status:'confirmed'}})},function(){XBUSY=[]})}
function xClash(k,m0,dur){return XBUSY.filter(function(o){var d=new Date(o.date);if(keyOf(d)!==k)return false;var s0=d.getHours()*60+d.getMinutes();return m0<s0+o.dur&&m0+dur>s0})[0]||null}
/* free start times for a session on this day */
function options(k,skip,dur0){
  var d=workOf(k);if(!d)return [];
  if(dayFull(k,skip,dur0||S.settings.duration))return [];
  var dur=dur0||S.settings.duration,buf=S.settings.buffer,from=toMin(d.from),to=toMin(d.to);
  var blocks=d.busy.map(function(b){return [toMin(b.from),toMin(b.to)]});
  sessionsOn(k,skip).forEach(function(x){blocks.push([x.start-buf,x.start+x.dur+buf])});
  (S.other||[]).concat(XBUSY).forEach(function(o){if(o.status==='declined'||o.status==='cancelled')return;var dd=new Date(o.date);if(keyOf(dd)!==k)return;var s0=dd.getHours()*60+dd.getMinutes();blocks.push([s0-buf,s0+(o.dur||60)+buf])});
  var t0=todayKey(),nowM=k===t0?new Date().getHours()*60+new Date().getMinutes():(k<t0?1e9:-1);
  var res=[];
  for(var t=from;t+dur<=to;t+=STEP){
    if(t<=nowM)continue;
    var e=t+dur,clash=false;
    for(var i=0;i<blocks.length;i++)if(t<blocks[i][1]&&e>blocks[i][0]){clash=true;break}
    if(!clash)res.push(t);
  }
  return res;
}
function first(name){return String(name||'').split(' ')[0]}
function initials(name){return String(name||'?').split(' ').filter(Boolean).slice(0,2).map(function(w){return w.charAt(0)}).join('')||'?'}
function trashOf(c){return c.trash||(c.trash=[])}
/* v64: the coach can also delete a task the client set for themself (delBy 'coach', schema v19); it goes to the coach's trash */
function myTrash(c){return trashOf(c).filter(function(t){return ui.role==='client'?t.by==='client'&&t.delBy!=='coach':t.by!=='client'||t.delBy==='coach'})}
var TRASH_DAYS=30;
function purgeTrash(){var lim=Date.now()-TRASH_DAYS*864e5;(S.clients||[]).forEach(function(c){myTrash(c).forEach(function(t){if(new Date(t.deleted).getTime()<lim){c.trash=c.trash.filter(function(x){return x!==t});delItem(t.id)}})})}
function trashRow(c){var n=myTrash(c).length;return n?'<button class="ca-row ca-accent" data-act="open-trash" data-c="'+c.id+'"><span style="width:22px">'+ic.trash+'</span><div class="ca-grow">Недавно удалённые</div><span class="ca-sub" style="margin:0">'+n+'</span>'+ic.chev+'</button>':''}
function doneCount(c){return curTasks(c).filter(function(t){return t.done}).length}
function pct(c){var n=curTasks(c).length;return n?Math.round(doneCount(c)*100/n):0}
function progHtml(c,hint){var n=curTasks(c).length,d=doneCount(c),p=pct(c),from=ui.barFrom!=null?ui.barFrom:p;
  return '<div class="ca-prog'+(p===100?' full':'')+'"><div class="ca-prog-t"><span>'+(p===100?'Все '+W('задания','задачи')+' выполнены':'Выполнено '+d+' из '+n)+'</span><b>'+p+'%</b></div><div class="ca-bar ca-pbar"><i style="width:'+from+'%" data-to="'+p+'"></i></div>'+(hint?'<p class="ca-gf" style="padding:8px 0 0">'+hint+'</p>':'')+'</div>'}
var CELE_KEY='coachapp-cele';
function sKey(c,t){return t.sid&&find(c.sessions,t.sid)?t.sid:''}
function sessTasksOf(c,sid){return c.tasks.filter(function(t){return sKey(c,t)===(sid||'')})}
function checkCele(c,t){if(!t)return;var l=sessTasksOf(c,sKey(c,t));if(!l.length||l.some(function(x){return !x.done}))return;
  var sig=l.map(function(x){return x.id}).sort().join(','),C=lsGet(CELE_KEY)||{},k=ui.role+':'+c.id+':'+sKey(c,t);if(C[k]===sig)return;C[k]=sig;lsSet(CELE_KEY,C);
  var lbl=sKey(c,t)?'к сессии '+fmtDay(find(c.sessions,t.sid).date):'до первой сессии';
  setTimeout(function(){celebrate(ui.role==='client'?'Все '+W('задания','задачи')+' '+lbl+' выполнены!':first(c.name)+': все '+W('задания','задачи')+' '+lbl+' выполнены!',ui.role==='client'?(l.length>1?'Все '+l.length+' '+plural(l.length,W('задание','задача'),W('задания','задачи'),W('заданий','задач'))+' готовы':W('Задание готово','Задача готова'))+'. Коуч увидит это в вашей карточке.':'Можно поздравить клиента реакцией под '+W('заданием','задачей')+'.')},550)}
function reduced(){return window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches}
var FX=null;function fx(){var app=document.getElementById('ca-app');if(!FX){FX=document.createElement('div');FX.className='ca-fx'}if(FX.parentNode!==app)app.appendChild(FX);return FX}
var CCOL=['#5856D6','#34C759','#FF9500','#FF2D55','#5AC8FA','#FFCC00'];
function sparks(el,big){if(reduced()||psy())return;var app=document.getElementById('ca-app'),a=app.getBoundingClientRect(),r=el.getBoundingClientRect(),cx=r.left+r.width/2-a.left,cy=r.top+r.height/2-a.top,L=fx();
  var N=big?18:10;for(var i=0;i<N;i++){var s=document.createElement('i'),ang=i/N*Math.PI*2+Math.random()*.4,dist=(big?34:22)+Math.random()*(big?22:14);s.className='ca-spark';s.style.left=(cx-3.5)+'px';s.style.top=(cy-3.5)+'px';s.style.background=CCOL[i%CCOL.length];s.style.setProperty('--dx',Math.cos(ang)*dist+'px');s.style.setProperty('--dy',Math.sin(ang)*dist+'px');L.appendChild(s);(function(x){setTimeout(function(){x.remove()},800)})(s)}}
function celebrate(h,tx){var app=document.getElementById('ca-app');if(!app||psy())return;var L=fx();
  if(!reduced()){var cf=document.createElement('div');cf.className='ca-conf';var ch='';for(var i=0;i<90;i++){ch+='<i style="left:'+(Math.random()*100)+'%;background:'+CCOL[i%CCOL.length]+';animation-duration:'+(1.6+Math.random()*1.4).toFixed(2)+'s;animation-delay:'+(Math.random()*.5).toFixed(2)+'s;--x:'+Math.round(Math.random()*120-60)+'px;--r:'+Math.round(Math.random()*720-360)+'deg;'+(i%3?'':'border-radius:50%;width:9px;height:9px')+'"></i>'}cf.innerHTML=ch;L.appendChild(cf);setTimeout(function(){cf.remove()},3600)}
  var cd=document.createElement('div');cd.className='ca-cele';cd.innerHTML='<div>🎉</div><b>'+(h||'Всё сделано до сессии!')+'</b><span>'+(tx||'Вы выполнили все '+W('задания','задачи')+'. Коуч увидит это в вашей карточке.')+'</span>';L.appendChild(cd);
  var gone=false;function out(){if(gone)return;gone=true;cd.classList.add('out');setTimeout(function(){cd.remove()},450)}cd.addEventListener('click',out);setTimeout(out,3400)}
function plural(n,a,b,c){var m=n%10,h=n%100;return m===1&&h!==11?a:m>=2&&m<=4&&(h<12||h>14)?b:c}
function me(){return cl(S.currentClientId)||S.clients[0]||null}

/* pkg 8: feed «Новое». Each side keeps a snapshot of what it has seen; whatever the other side changed becomes an event */
var FEED={key:null,snap:null,ev:[],rem:{}};
function feedKey(){return acc().id+'-'+(ui.role==='client'?'client-'+(me()?me().id:''):'coach')}
function feedStore(){lsSet(FEED_PFX+FEED.key,{snap:FEED.snap,ev:FEED.ev,rem:FEED.rem})}
function feedFacts(){
  var f={},list=ui.role==='client'?(me()?[me()]:[]):S.clients;
  list.forEach(function(c){
    c.sessions.forEach(function(x){f['s:'+x.id]={c:c.id,st:st(x),d:x.date,dur:x.dur||60,w:x.wait||'coach',b:x.by||'client',v:x.visit?1:0,db:x.declinedBy||'',l:x.late?1:0,r:x.reason||'',cb:x.cby||'',pr:x.paid===false&&x.payRem||''};
      if(x.cs&&x.cs.sentAt)f['cs:'+x.id]={c:c.id,at:x.cs.sentAt,d:x.date};
      if(x.sn&&x.sn.sentAt)f['sn:'+x.id]={c:c.id,at:x.sn.sentAt,d:x.date}});
    c.tasks.forEach(function(t){f['t:'+t.id]={c:c.id,ti:t.title,b:t.by==='client'?'client':'coach',dn:t.done?1:0,db:t.doneBy||'',rx:(t.rx||[]).length,cm:t.comment||'',cc:t.coachComment||'',cst:(t.steps||[]).filter(function(x){return x.by==='coach'}).map(function(x){return x.id}),stx:(t.steps||[]).filter(function(x){return x.by==='coach'&&x.eb==='client'}).map(function(x){return x.id+x.t}),dl:t.deadline||'',gl:t.goal||'',gt:(goalOf(c,t.goal)||{}).title||'',ea:t.editBy==='client'?t.editAt:''}});
    c.goals.forEach(function(g){var m=g.marks||[],lm=m[m.length-1];f['g:'+g.id]={c:c.id,ti:g.title,st:gStatus(g),sb:g.statusBy||'',ma:lm?lm.at:'',mb:lm?(lm.by||'client'):'',mv:lm?lm.v:0,ra:g.reflAt||'',ar:g.arch?1:0,ab:g.archBy||'',b:g.by==='client'?'client':'coach',dl:g.deadline||'',ea:g.editBy==='client'?g.editAt:''}});
    if(ui.role!=='coach')pkgOf(c).forEach(function(p){f['pk:'+p.id]={c:c.id,pr:!p.paid&&p.payRem||'',nm:pkgName(p),m:p.price||0}});
    if(c.intake&&c.intake.sent)f['in:'+c.id]={c:c.id};
    if(ui.role==='coach')c.sessions.forEach(function(x){pnShared(x.id).forEach(function(n){f['pn:'+n.id]={c:c.id,s:x.id,at:n.sentAt,d:x.date}})});
    if(ui.role!=='coach'&&c.rq)f['rq:'+c.id]={c:c.id,at:c.rq};
    if(ui.role==='coach'){var rv0=fbOf(c,null);if(rv0)f['rv:'+c.id]={c:c.id,at:rv0.at,v:rv0.stars||0};
      (c.diary||[]).forEach(function(x){if(x.shared)f['dy:'+c.id+'-'+x.day]={c:c.id,at:x.at,k:x.day}});
      (c.obs||[]).forEach(function(x){if(x.shared)f['ob:'+x.id]={c:c.id,at:x.at,k:x.day}})}
    (S.imgs||[]).forEach(function(m){if(m.cid!==c.id)return;var tk=find(c.tasks,m.tid);if(tk)f['im:'+m.id]={c:c.id,t:m.tid,b:m.by,ti:tk.title}});
  });
  return f;
}
function feedDiff(o,n){
  var co=ui.role==='coach',out=[];
  function ev(k,tid,cid,txt){if(psy())txt=String(txt).replace(/\s*«[^»]*»/g,'').replace(/ · причина: .*$/,'').replace(/[:\s]+$/,'');out.push({id:uid(),at:isoNow(),k:k,tid:tid,cid:cid,txt:txt,read:false})}
  function when(f){return fmtS({date:f.d,dur:f.dur})}
  Object.keys(n).forEach(function(key){
    var a=o[key],b=n[key],i=key.indexOf(':'),ty=key.slice(0,i),id=key.slice(i+1);
    if(ty==='s'){
      if(co){
        if(!a){if(b.st==='pending'&&b.w==='coach'&&b.b==='client')ev('s',id,b.c,'Просит запись: '+when(b));return}
        if(a.d!==b.d&&b.st==='pending'&&b.w==='coach')return ev('s',id,b.c,'Просит перенести на '+when(b)+(b.l?' · меньше чем за 24 ч':'')+(b.r?' · причина: '+b.r:''));
        if(a.st!==b.st){
          if(a.st==='pending'&&a.w==='client'&&b.st==='confirmed')return ev('s',id,b.c,'Принято ваше предложение: '+when(b));
          if(b.st==='declined'&&b.db==='client')return ev('s',id,b.c,'Отклонено ваше предложение: '+when(b));
          if(b.st==='cancelled'&&b.cb==='coach')return;
          if(b.st==='cancelled')return ev('s',id,b.c,(a.st==='pending'?'Отменён запрос: ':'Отменена запись: ')+when(b)+(b.l&&a.st==='confirmed'?' · поздняя отмена':'')+(b.r?' · причина: '+b.r:''));
        }
        if(!a.v&&b.v)ev('s',id,b.c,'Подтверждён визит: '+when(b));
      }else{
        if(b.pr&&(a||{}).pr!==b.pr)ev('s',id,b.c,'Коуч напоминает об оплате: сессия '+when(b));
        if(!a){if(new Date(b.d)<=now())return;if(b.st==='pending'&&b.w==='client')ev('s',id,b.c,'Предлагает запись: '+when(b));else if(b.st==='confirmed')ev('s',id,b.c,'Новая запись: '+when(b));return}
        if(a.d!==b.d&&b.st==='pending'&&b.w==='client')return ev('s',id,b.c,'Предлагает перенести на '+when(b)+(b.r?' · '+b.r:''));
        if((a.d!==b.d||a.dur!==b.dur)&&b.st==='confirmed'&&a.st==='confirmed'&&new Date(b.d)<=now())return ev('s',id,b.c,'Коуч исправил время сессии: '+when(b));
        if(a.st!==b.st){
          if(b.st==='confirmed'&&a.w!=='client')return ev('s',id,b.c,'Запись подтверждена: '+when(b));
          if(b.st==='declined'&&b.db!=='client')return ev('s',id,b.c,'Время не подошло: '+when(b));
          if(b.st==='cancelled')return ev('s',id,b.c,(b.cb==='coach'?'Коуч отменил сессию: ':'Запись отменена: ')+when(b)+(b.cb==='coach'&&b.r?' · '+b.r:''));
        }
      }
    }else if(ty==='t'){
      var q='«'+b.ti+'»';
      if(co){
        if(!a){if(b.b==='client')ev('t',id,b.c,W('Новое задание','Новая задача')+': '+q);return}
        if(b.b!=='client'&&b.ea&&a.dl!=null&&a.ea!==b.ea){
          if(a.ti!==b.ti)ev('t',id,b.c,psy()?'Клиент изменил текст '+W('задания','задачи'):W('Клиент изменил задание «','Клиент изменил задачу «')+a.ti+'». Теперь: '+q);
          if(a.gl!==b.gl)ev('t',id,b.c,b.gt?psy()?W('Клиент привязал задание ','Клиент привязал задачу ')+'к запросу':W('Клиент привязал задание ','Клиент привязал задачу ')+q+' к цели «'+b.gt+'»':psy()?'Клиент отвязал '+W('задание','задача')+' от запроса':W('Клиент отвязал от цели задание ','Клиент отвязал от цели задачу ')+q);
          if(a.dl!==b.dl)ev('t',id,b.c,'Клиент '+(b.dl?'поставил дедлайн '+fmtDay(b.dl+'T00:00')+': ':'убрал дедлайн: ')+q)}
        if((b.stx||[]).some(function(x){return (a.stx||[]).indexOf(x)<0}))ev('t',id,b.c,'Клиент изменил шаг в '+W('задании','задаче')+' '+q);
        if(!a.dn&&b.dn&&b.db==='client')ev('t',id,b.c,W('Выполнено задание ','Выполнена задача ')+q);
        else if(b.cm&&a.cm!==b.cm)ev('t',id,b.c,'Комментарий к '+W('заданию','задаче')+' '+q);
      }else{
        if(!a){if(b.b!=='client')ev('t',id,b.c,W('Новое задание','Новая задача')+': '+q);return}
        if(!a.dn&&b.dn&&b.db==='coach')ev('t',id,b.c,'Отмечено выполненным: '+q);
        else if(b.rx>a.rx)ev('t',id,b.c,W('🎉 за задание ','🎉 за задачу ')+q);
        else if((b.cst||[]).some(function(x){return (a.cst||[]).indexOf(x)<0})){var nst=b.cst.filter(function(x){return (a.cst||[]).indexOf(x)<0}).length;ev('t',id,b.c,(nst>1?'Новые шаги ('+nst+') в '+W('задании','задаче')+' ':'Новый шаг в '+W('задании','задаче')+' ')+q)}
        else if(b.cc&&a.cc!==b.cc)ev('t',id,b.c,'Комментарий к '+W('заданию','задаче')+' '+q);
      }
    }else if(ty==='g'){
      var gq='«'+b.ti+'»';
      if(a&&(a.ar||0)!==b.ar&&b.ab&&b.ab!==ui.role){ev('g',id,b.c,(b.ar?'Цель убрана в архив: ':'Цель возвращена из архива: ')+gq);return}
      if(co&&a&&b.ra&&a.ra!==b.ra&&a.st===b.st){ev('g',id,b.c,'Итоги по цели '+gq);return}
      if(co&&!a){if(b.b==='client')ev('g',id,b.c,'Клиент добавил цель '+gq);return}
      if(!co&&!a&&b.b==='client')return;
      if(co&&b.ea&&a.dl!=null&&a.ea!==b.ea){
        if(a.ti!==b.ti)ev('g',id,b.c,psy()?'Клиент изменил текст запроса':'Клиент изменил цель «'+a.ti+'». Теперь: '+gq);
        if(a.dl!==b.dl)ev('g',id,b.c,'Клиент '+(b.dl?'поставил дедлайн '+fmtDay(b.dl+'T00:00')+': ':'убрал дедлайн: ')+gq)}
      if(co){if(a&&a.st!==b.st&&b.sb==='client')ev('g',id,b.c,(b.st==='done'?'Цель достигнута: ':b.st==='paused'?'Цель отложена: ':'Цель снова в работе: ')+gq);
        else if(a&&b.ma&&a.ma!==b.ma&&b.mb==='client')ev('g',id,b.c,'Самооценка по цели '+gq+': '+b.mv+' из 10')}
      else if(!a)ev('g',id,b.c,'Новая цель: '+gq);
      else if(a.st!==b.st&&b.sb!=='client')ev('g',id,b.c,(b.st==='done'?'Цель достигнута: ':b.st==='paused'?'Цель отложена: ':'Цель снова в работе: ')+gq);
      else if(b.ma&&a.ma!==b.ma&&b.mb==='coach')ev('g',id,b.c,'Оценка по цели '+gq+': '+b.mv+' из 10');
    }else if(ty==='pk'){if(b.pr&&(a||{}).pr!==b.pr)ev('pk',id,b.c,'Коуч напоминает об оплате: '+b.nm+(b.m?', '+rub(b.m):''))}
    else if(ty==='cs'&&co){if(!a||a.at!==b.at)ev('cs',id,b.c,'Заметка к сессии '+fmtDay(b.d))}
    else if(ty==='pn'&&co){if(!a||a.at!==b.at)ev('cs',b.s,b.c,'Заметка к сессии '+fmtDay(b.d))}
    else if(ty==='sn'&&!co){if(!a||a.at!==b.at)ev('sn',id,b.c,'Заметка к сессии '+fmtDay(b.d))}
    else if(ty==='in'&&co&&!a)ev('in',b.c,b.c,'Заполнена анкета знакомства');
    else if(ty==='rv'&&co){if(!a||a.at!==b.at)ev('fb','rv-'+id,b.c,(a?'Изменён отзыв':'Новый отзыв')+(b.v?': '+b.v+' из 5':''))}
    else if(ty==='rq'&&!co){if(!a||a.at!==b.at)ev('fb','rq-'+id,b.c,'Коуч просит оставить отзыв')}
    else if(ty==='ob'&&co){if(!a)ev('ob',id,b.c,'Самонаблюдение: запись за '+dyDay(b.k).toLowerCase())}
    else if(ty==='dy'&&co){if(!a||a.at!==b.at)ev('dy','dy-'+id,b.c,'Запись в дневнике: '+dyDay(b.k).toLowerCase())}
    else if(ty==='im'){if(!a&&b.b!==ui.role)ev('t',b.t,b.c,'Фото к '+W('заданию','задаче')+' «'+b.ti+'»')}
  });
  if(co)Object.keys(o).forEach(function(key){if(key.slice(0,3)==='rv:'&&!n[key])ev('fb','rv-'+key.slice(3),o[key].c,'Клиент удалил отзыв')});
  if(!co)Object.keys(o).forEach(function(key){var a=o[key];if(key.slice(0,2)==='s:'&&!n[key]&&(a.st==='confirmed'||a.st==='pending')&&new Date(a.d)>now())ev('s',key.slice(2),a.c,'Запись отменена: '+when(a))});
  return out;
}
function feedSync(gen){
  if(!S||S.loading)return;
  var k=feedKey();
  if(FEED.key!==k){var x=lsGet(FEED_PFX+k)||{};FEED.key=k;FEED.snap=x.snap||null;FEED.ev=Array.isArray(x.ev)?x.ev:[];FEED.rem=x.rem||{};gen=true}
  var f=feedFacts();
  if(!FEED.snap){
    var role=ui.role==='client'?'client':'coach',fr=acc().mode==='demo'&&S.fresh&&(role==='coach'||(me()&&me().id===S.fresh.cid))?S.fresh[role]:null;
    if(!fr){FEED.snap=f;feedStore();return}
    FEED.snap=JSON.parse(JSON.stringify(f));
    fr.forEach(function(x){if(typeof x==='string')delete FEED.snap[x];else if(FEED.snap[x[0]])Object.assign(FEED.snap[x[0]],x[1])});
    delete S.fresh[role];lsSet(KEY,S);gen=true;
  }
  if(gen)feedDiff(FEED.snap,f).filter(ntOn).forEach(function(e){if(!FEED.ev.some(function(y){return !y.read&&y.tid===e.tid&&y.txt===e.txt}))FEED.ev.unshift(e)});
  remSync();
  var cut=now()-30*864e5;FEED.ev=FEED.ev.filter(function(e){return new Date(e.at)>cut}).slice(0,80);
  FEED.snap=f;feedStore();
}
function feedReset(prefix){try{Object.keys(localStorage).forEach(function(k){if(k.indexOf(FEED_PFX+prefix)===0)localStorage.removeItem(k)})}catch(e){}FEED.key=null}
function evNew(e){return !e.read||(e.readAt&&e.readAt>=ui.viewStart)}
function unreadEv(fn){return FEED.ev.filter(function(e){return !e.read&&(!fn||fn(e))})}
function newTag(tid){return FEED.ev.some(function(e){return e.tid===tid&&!e.rem&&evNew(e)})?'<span class="ca-new">Новое</span>':''}
function seeEv(fn){var ch=false,t=Date.now();FEED.ev.forEach(function(e){if(!e.read&&fn(e)){e.read=true;e.readAt=t;ch=true}});if(ch&&FEED.key)feedStore()}
/* v73 (COACH-86): what to notify about, kept on the device next to the feed itself. dl = days before a deadline (-1 off), br = hours before a session (0 off).
   Bookings, moves, cancellations and payment reminders always come */
var NT_K={coach:{t:'tg',g:'tg',cs:'nd',dy:'nd',ob:'nd',fb:'fb'},client:{t:'tg',g:'tg',sn:'nd'}};
function ntGet(){return Object.assign({tg:1,nd:1,fb:1,dl:1,br:24},lsGet('coachapp-notif:'+feedKey())||{})}
function ntSet(k,v){var n=ntGet();n[k]=v;lsSet('coachapp-notif:'+feedKey(),n)}
function ntOn(e){var g=NT_K[ui.role==='coach'?'coach':'client'][e.k];return !g||!!ntGet()[g]}
/* v73 (COACH-79): deadlines of the client's tasks and goals. Three steps, each reminded once: soon, today, passed (up to 3 days) */
function dayDiff(k){return Math.round((new Date(k+'T12:00')-new Date(todayKey()+'T12:00'))/864e5)}
function dueList(c){var n=ntGet().dl,r=[];if(!c||n<0)return r;
  function add(x,k){if(!x.deadline)return;var d=dayDiff(x.deadline),s=d<0?(d>=-3?'over':''):d===0?'today':d<=n?'soon':'';if(s)r.push({x:x,k:k,d:d,rk:'d:'+x.id+':'+x.deadline+':'+s})}
  c.tasks.forEach(function(t){if(!t.done&&!t.deleted)add(t,'t')});c.goals.forEach(function(g){if(gStatus(g)==='active'&&!g.arch)add(g,'g')});
  return r.sort(function(a,b){return a.d-b.d})}
function dueWhen(u){return u.d<0?'срок прошёл '+fmtDL(u.x.deadline):(u.d===0?'сегодня, ':u.d===1?'завтра, ':'')+fmtDL(u.x.deadline)}
function dueTxt(u){return 'Срок '+(u.k==='t'?W('задания','задачи'):psy()?'запроса':'цели')+(psy()?'':' «'+u.x.title+'»')+': '+(u.d<0?'прошёл '+fmtDL(u.x.deadline):dueWhen(u))}
function dueCard(c){var l=dueList(c).filter(function(u){return !HID[u.rk]});if(!l.length)return '';
  return group('','<div class="ca-ndit" style="padding-left:16px;padding-bottom:4px"><b>'+(l.every(function(u){return u.d<0})?'Срок прошёл':'Подходит срок')+'</b></div>'+l.map(function(u){return '<button class="ca-row" data-act="'+(u.k==='t'?'open-task':'open-goal')+'" data-c="'+c.id+'" data-'+u.k+'="'+u.x.id+'"><div class="ca-grow" style="min-width:0">'+esc(u.x.title)+'<div class="ca-sub'+(u.d<0?' ca-red':'')+'">'+cap(dueWhen(u))+'</div></div>'+ic.chev+'</button>'}).join('')+
    '<div class="ca-ndit" style="padding-left:16px"><div class="ca-ndbtns"><button class="ca-mini" data-act="due-hide">Понятно</button></div></div>')}
function remSync(){var live={},co=ui.role==='coach',l=[];
  if(co){var h=ntGet().br;if(h)upcomingSessions().forEach(function(u){if(u.c.archived||new Date(u.s.date)-now()>h*36e5)return;var ns=nextSession(u.c);if(!ns||ns.id!==u.s.id)return;
    l.push({rk:'b:'+u.s.id+':'+u.s.date,k:'s',tid:u.s.id,cid:u.c.id,txt:'Сводка к сессии '+fmtS(u.s)+' готова: '+briefLine(u.c)})})}
  else if(me())l=dueList(me()).map(function(u){return {rk:u.rk,k:u.k,tid:u.x.id,cid:me().id,txt:dueTxt(u)}});
  l.forEach(function(x){live[x.rk]=1;if(FEED.rem[x.rk])return;FEED.rem[x.rk]=now();FEED.ev.unshift({id:uid(),at:isoNow(),k:x.k,tid:x.tid,cid:x.cid,txt:x.txt,read:false,rem:x.rk})});
  FEED.ev=FEED.ev.filter(function(e){return !e.rem||e.read||live[e.rem]});
  Object.keys(FEED.rem).forEach(function(k){if(!live[k]&&now()-FEED.rem[k]>60*864e5)delete FEED.rem[k]})}
function notifView(){var co=ui.role==='coach',n=ntGet();
  function sw(k,t,sub){return '<label class="ca-row"><span class="ca-grow">'+t+'<div class="ca-sub">'+sub+'</div></span><span class="ca-switch"><input type="checkbox" data-input="ntf" data-v="'+k+'"'+(n[k]?' checked':'')+'><span></span></span></label>'}
  function pick(k,o){return '<div class="ca-row ca-segrow" style="display:block">'+seg('ntf-'+k,String(n[k]),o)+'</div>'}
  var body='<div style="height:12px"></div>';
  body+=co?group('Сводка перед сессией',pick('br',[['0','Нет'],['3','За 3 ч'],['24','За день'],['48','За 2 дня']]),'Напомним заглянуть в сводку: что клиент сделал и что написал. Сама сводка всегда есть на экране ближайшей сессии.')
    :group('Сроки '+W('заданий','задач')+' и целей',pick('dl',[['-1','Нет'],['0','В день'],['1','За день'],['3','За 3 дня']]),'Напомним заранее, в день срока и один раз, если срок прошёл.');
  body+=group('О чём сообщать',sw('tg',W('Задания','Задачи')+' и цели',co?'Что клиент выполнил, добавил или изменил':'Новые '+W('задания','задачи')+', цели и ответы коуча')+(co?sw('nd','Заметки и дневник','Когда клиент поделился записью')+sw('fb','Отзывы','Новый или изменённый отзыв'):sw('nd','Заметки коуча','Когда коуч поделился заметкой')),
    'Записи, переносы, отмены'+(co?' и анкеты':' и напоминания об оплате')+' приходят всегда. Настройки действуют на этом устройстве.');
  return {title:'Уведомления',left:backBtn,body:body}}
/* v73 (COACH-79): the coach's summary before the next session: tasks, what the client shared since the last one, own last note */
function briefData(c){var lp=lastPast(c),from=lp?new Date(lp.date).getTime():0;function nw(at){return at&&new Date(at).getTime()>from}
  return {lp:lp,open:c.tasks.filter(function(t){return !t.done}).sort(function(a,b){return String(a.deadline||'9').localeCompare(String(b.deadline||'9'))}),
    done:c.tasks.filter(function(t){return t.done&&(nw(t.doneAt)||(lp&&t.sid===lp.id)||!lp)}),
    dy:dyList(c,true).filter(function(e){return nw(e.at)}),
    marks:c.goals.filter(function(g){return !g.arch}).map(function(g){var m=g.marks||[],l=m[m.length-1];return l&&nw(l.at)?{g:g,a:m.length>1?m[m.length-2].v:null,b:l.v}:null}).filter(Boolean),
    notes:c.sessions.filter(function(x){return x.cs&&nw(x.cs.sentAt)}).map(function(x){return {sid:x.id,title:x.cs.title,text:x.cs.text,at:x.cs.sentAt}}).concat(S.notes.filter(function(n){return n.by==='client'&&n.cid===c.id&&n.sid&&nw(n.sentAt)}).map(function(n){return {sid:n.sid,title:n.shTitle||n.title,text:n.shText||n.text,at:n.sentAt}}))}}
function briefLine(c){var b=briefData(c),n=b.done.length+b.open.length,p=[];
  p.push(n?'сделано '+b.done.length+' из '+n+' '+plural(n,W('задания','задачи'),W('заданий','задач'),W('заданий','задач')):W('заданий','задач')+' нет');
  if(b.notes.length)p.push(b.notes.length+' '+plural(b.notes.length,'заметка','заметки','заметок'));
  if(b.dy.length)p.push('дневник: '+b.dy.length);return p.join(', ')}
function briefBlk(c,s){var ns=nextSession(c);if(!ns||ns.id!==s.id)return '';var b=briefData(c),h='';
  function row(act,ico,t,sub){return '<button class="ca-row" '+act+' style="align-items:flex-start"><span class="ca-accent">'+svgc(ico,'ca-ico')+'</span><div class="ca-grow" style="min-width:0"><div>'+t+'</div>'+(sub?'<div class="ca-sub ca-clamp3">'+sub+'</div>':'')+'</div>'+ic.chev+'</button>'}
  var bl=b.open.slice(0,5).concat(b.done.slice(0,5)),tr=bl.length?gtHead('Сводка к сессии','сделано '+b.done.length+' из '+(b.open.length+b.done.length))+gtPart(c,bl,{k:'b:',st:'near'}):'';
  if(b.open.length>5||b.done.length>5)h+='<button class="ca-row ca-accent" data-act="open-tasks" data-c="'+c.id+'"><div class="ca-grow">Все '+W('задания','задачи')+'</div>'+ic.chev+'</button>';
  var r='';
  b.marks.forEach(function(m){r+=row('data-act="open-goal" data-c="'+c.id+'" data-g="'+m.g.id+'"',ic.target,esc(m.g.title),(psy()?SCALE_W.was:'Оценка: ')+(m.a!=null&&m.a!==m.b?'было '+m.a+', стало '+m.b:m.b+' из 10'))});
  b.notes.forEach(function(n){if(n.sid!==s.id)r+=row('data-act="open-note" data-c="'+c.id+'" data-s="'+n.sid+'"',ic.note,'Заметка клиента, '+fmtDay(n.at),withT(n.title,n.text))});
  if(b.dy.length)r+=row('data-act="open-diary" data-c="'+c.id+'"',ic.smile,'Дневник: '+b.dy.length+' '+plural(b.dy.length,'запись','записи','записей'),b.dy.slice(0,3).map(function(e){return dyDay(e.day)+(e.mood?': '+MOODN[e.mood-1].toLowerCase():'')}).join(', '));
  if(!b.lp&&c.intake&&c.intake.sent)r+=row('data-act="open-about" data-c="'+c.id+'"',ic.pen,'Анкета знакомства заполнена','Прочитайте ответы перед первой встречей');
  if(b.lp&&(String(b.lp.note||'').trim()||String(b.lp.noteT||'').trim()))r+=row('data-act="open-note" data-c="'+c.id+'" data-s="'+b.lp.id+'"',ic.note,'Ваша заметка с прошлой сессии',withT(b.lp.noteT,b.lp.note));
  if(r)h+=(h?'<div class="ca-subh">'+(b.lp?'С прошлой сессии':'О клиенте')+'</div>':'')+r;
  if(tr&&!h)return tr;
  return tr+group(tr?'':'Сводка к сессии',h||'<div class="ca-row ca-sub" style="margin:0">'+W('Заданий','Задач')+' и новых записей пока нет</div>',b.lp?'Что изменилось после сессии '+fmtDay(b.lp.date)+'. Видите только вы.':'Видите только вы.')}
/* v73 (COACH-29, 54, 55): checklists of the coach. The lists = private note ck-tpl (the server never sends notes of kind «note» to clients),
   the ticks = ck{} of the session's private note. An untouched default item ticks itself by the data, a tap overrides it */
var CKN={first:'Чек-лист знакомства',after:'Чек-лист после сессии'};
function ckDef(k){var p=psy();return k==='first'?[{id:'f1',t:'Рассказать, как проходят встречи'},{id:'f2',t:'Договориться о конфиденциальности'},{id:'f3',t:'Спросить, с чем клиент пришёл и какой результат хочет'},{id:'f4',t:p?'Сформулировать запрос вместе с клиентом':'Поставить первую большую цель'},{id:'f5',t:'Договориться, как часто встречаться'},{id:'f6',t:'Обсудить оплату, отмену и перенос'}]
  :[{id:'a1',t:'Записать заметки для себя'},{id:'a2',t:'Поделиться итогами с клиентом'},{id:'a3',t:p?'Дать домашнее задание':'Договориться о '+W('заданиях','задачах')},{id:'a4',t:'Отметить оплату'},{id:'a5',t:'Записать на следующую сессию'}]}
function ckGet(k){var x=S.ckl&&S.ckl[k];return x&&Array.isArray(x.items)?x:{on:true,items:ckDef(k)}}
function ckEdit(k,fn){var x=JSON.parse(JSON.stringify(ckGet(k)));fn(x);S.ckl=Object.assign({},S.ckl||{});S.ckl[k]=x}
function ckAuto(c,s,k,x){if(!ckDef(k).some(function(y){return y.id===x.id&&y.t===x.t}))return false;
  switch(x.id){case 'f4':return c.goals.length>0;case 'f5':return c.every!=null;case 'a1':return !!String(s.note||'').trim();case 'a2':return !!(s.sn&&s.sn.sentAt);
    case 'a3':return c.tasks.some(function(t){return t.sid===s.id});case 'a4':var p=payOf(c,s);return p.pkg?p.paid:s.paid===true||s.paid==='free';case 'a5':return !!nextSession(c)}return false}
function ckOn(c,s,k,x){var v=s.ck&&s.ck[x.id];return v!=null?!!v:ckAuto(c,s,k,x)}
function isFirstSess(c,s){return !c.sessions.some(function(x){return x.id!==s.id&&isPast(x)&&!x.noshow&&x.date<s.date})}
function ckBlk(c,s,k){var l=ckGet(k);if(!l.on||!l.items.length)return '';var d=l.items.filter(function(x){return ckOn(c,s,k,x)}).length,all=d===l.items.length;
  var mk='ck-'+k+'-'+s.id,op=ui.more&&ui.more[mk]!=null?ui.more[mk]:k==='first'&&!isPast(s)&&!all;
  return group('','<button class="ca-row" data-act="ck-open" data-v="'+mk+'" data-on="'+(op?1:0)+'" aria-expanded="'+!!op+'"><span class="'+(all?'ca-green':'ca-accent')+'">'+svgc(ic.check,'ca-ico')+'</span><div class="ca-grow">'+CKN[k]+'</div><span class="ca-val">'+d+' из '+l.items.length+'</span><span style="display:inline-flex;transform:rotate('+(op?90:0)+'deg)">'+ic.chev+'</span></button>'+
    (op?l.items.map(function(x){var v=ckOn(c,s,k,x);return '<button class="ca-row" data-act="ck-tog" data-c="'+c.id+'" data-s="'+s.id+'" data-k="'+k+'" data-v="'+x.id+'" role="checkbox" aria-checked="'+v+'"><span class="ca-check'+(v?' on':'')+'">'+(v?ic.on:ic.off)+'</span><div class="ca-grow'+(v?' ca-done':'')+'">'+esc(x.t)+'</div></button>'}).join('')+
      '<button class="ca-row ca-accent" data-act="open-ckl"><span style="width:28px;display:flex;justify-content:center">'+svgc(ic.pen,'ca-ico')+'</span><div class="ca-grow">Изменить пункты</div></button>':''),op?'Видите только вы. Часть пунктов отмечается сама, когда дело сделано в приложении.':'')}
function ckBlks(c,s){var x=st(s);if(x!=='confirmed'&&x!=='pending'||s.noshow)return '';return (isFirstSess(c,s)?ckBlk(c,s,'first'):'')+(isPast(s)?ckBlk(c,s,'after'):'')}
function cklView(){var body='<div style="height:12px"></div>';
  ['first','after'].forEach(function(k){var l=ckGet(k);
    body+=group(CKN[k],'<label class="ca-row"><span class="ca-grow">Показывать в сессиях</span><span class="ca-switch"><input type="checkbox" data-input="ck-on" data-k="'+k+'"'+(l.on?' checked':'')+'><span></span></span></label>'+
      l.items.map(function(x){return '<div class="ca-row"><textarea class="ca-input ca-ckt" rows="'+Math.ceil(x.t.length/28)+'" data-input="ck-t" data-k="'+k+'" data-v="'+x.id+'" maxlength="200" aria-label="Пункт">'+esc(x.t)+'</textarea><button class="ca-icobtn" data-act="ck-del" data-k="'+k+'" data-v="'+x.id+'" aria-label="Удалить">'+ic.trash+'</button></div>'}).join('')+
      '<div class="ca-row"><input class="ca-input" id="ca-ck-'+k+'" maxlength="200" placeholder="Новый пункт" data-enter="ck-add" data-k="'+k+'"><button class="ca-link" data-act="ck-add" data-k="'+k+'">Добавить</button></div>'+
      (S.ckl&&S.ckl[k]?'<button class="ca-row ca-accent" data-act="ck-reset" data-k="'+k+'"><div class="ca-grow">Вернуть пункты по умолчанию</div></button>':''),
      k==='first'?'Появляется в первой сессии с клиентом.':'Появляется в каждой прошедшей сессии.')});
  return {title:'Чек-листы',left:backBtn,body:body+'<p class="ca-gf" style="margin:0 16px 24px">Чек-листы видите только вы. Изменения сразу действуют во всех сессиях.</p>'}}
/* visit confirmation (30 h before) and the next booking after a session */
var EVERY={7:'Раз в неделю',14:'Раз в 2 недели',28:'Раз в месяц',0:'По договорённости'};
function needVisit(x){var d=new Date(x.date)-now();return st(x)==='confirmed'&&!x.visit&&d>0&&d<=30*36e5}
function rebookDue(c){if(c.archived||c.every===0)return null;var lp=lastPast(c);if(!lp)return null;
  if(c.sessions.some(function(x){return active(x)&&new Date(x.date)>now()}))return null;
  var e=now()-endOf(lp);return e>=36e5&&e<=14*864e5?lp:null}
function slotFrom(d){var m=d.getHours()*60+d.getMinutes();
  for(var i=0;i<14;i++){var x=new Date(d);x.setDate(x.getDate()+i);var k=keyOf(x),o=options(k);if(!o.length)continue;
    var best=o[0];o.forEach(function(t){if(Math.abs(t-m)<Math.abs(best-m))best=t});return {k:k,t:best}}
  return null}
function slotLbl(g){var d=new Date(g.k+'T00:00');return FD.format(d)+', '+fromMin(g.t)}
function nextSugg(c){
  var lp=rebookDue(c);if(!lp||HID[(ui.role==='coach'?'cnb-':'nb-')+lp.id])return null;
  var ev=c.every;if(ev==null){if(ui.role==='coach')return {lp:lp,ask:true};ev=7}
  var d=new Date(lp.date);do{d.setDate(d.getDate()+ev)}while(d.getTime()<now()+2*36e5);
  var g=slotFrom(d);return g?{lp:lp,k:g.k,t:g.t,every:c.every}:null}
function clientActions(){var c=me();if(!c)return [];var r=[];
  c.sessions.forEach(function(x){if(new Date(x.date)<=now())return;if(waitsClient(x))r.push({k:'offer',s:x,tid:x.id});else if(needVisit(x))r.push({k:'visit',s:x,tid:x.id})});
  var nb=nextSugg(c);if(nb)r.push({k:'next',g:nb,tid:'nb-'+nb.lp.id});
  return r}
function bellCount(){if(!S||S.loading)return 0;var ids={};unreadEv().forEach(function(e){ids[e.tid]=1});
  (ui.role==='coach'?requests().map(function(u){return u.s.id}):clientActions().map(function(x){return x.tid})).forEach(function(t){ids[t]=1});return Object.keys(ids).length}
function bellBtn(){var n=bellCount();return '<button class="ca-bell" data-act="open-feed" aria-label="Уведомления'+(n?': '+n:'')+'">'+ic.bell+(n?'<span class="ca-bdot">'+n+'</span>':'')+'</button>'}
function visitCard(x){var d=new Date(x.date)-now(),free=new Date(new Date(x.date).getTime()-864e5);
  return '<div class="ca-row" style="flex-wrap:wrap;padding:14px 16px"><span class="ca-accent" style="margin:0">'+svgc(ic.clock,'ca-ico')+'</span><div class="ca-grow"><div class="ca-head">'+(keyOf(new Date(x.date))===todayKey()?'Сегодня':'Завтра')+' сессия, '+range(x.date,x.dur)+'</div><div class="ca-sub">Подтвердите, что придёте. '+(d>864e5?'Бесплатно отменить или перенести можно до '+fmtShort(free.toISOString())+'.':'До сессии меньше суток: отмена будет поздней.')+'</div></div>'+
    '<div class="ca-rowstack" style="width:100%;justify-content:flex-end;flex-wrap:wrap"><button class="ca-mini" data-act="no-visit" data-s="'+x.id+'">Не приду</button><button class="ca-mini pri" data-act="visit-ok" data-s="'+x.id+'">Приду</button></div></div>'}
function nextCard(g){
  return '<div class="ca-row" style="flex-wrap:wrap;padding:14px 16px"><span class="ca-accent" style="margin:0">'+svgc(ic.calPlus,'ca-ico')+'</span><div class="ca-grow"><div class="ca-head">Запишитесь на следующую встречу</div><div class="ca-sub">'+(g.every?'Коуч предлагает встречаться '+EVERY[g.every].toLowerCase()+'. ':'')+'Ближайшее подходящее время: '+slotLbl(g)+'.</div></div>'+
    '<div class="ca-rowstack" style="width:100%;justify-content:flex-end;flex-wrap:wrap"><button class="ca-mini" data-act="nb-hide" data-s="'+g.lp.id+'">Не сейчас</button><button class="ca-mini" data-act="tab" data-v="booking">Другое время</button><button class="ca-mini pri" data-act="book" data-k="'+g.k+'" data-t="'+g.t+'">Записаться</button></div></div>'}
function rebookRow(c,g){
  var sub='Последняя сессия '+fmtShort(g.lp.date)+' · '+(g.ask?'как часто встречаетесь?':EVERY[g.every].toLowerCase());
  var btns=g.ask?'<button class="ca-mini" data-act="cnb-hide" data-s="'+g.lp.id+'">Позже</button>'+[7,14,28].map(function(v){return '<button class="ca-mini" data-act="every-set" data-c="'+c.id+'" data-v="'+v+'">'+{7:'Неделя',14:'2 недели',28:'Месяц'}[v]+'</button>'}).join('')
    :'<button class="ca-mini" data-act="cnb-hide" data-s="'+g.lp.id+'">Позже</button><button class="ca-mini pri" data-act="propose-next" data-c="'+c.id+'" data-k="'+g.k+'" data-t="'+g.t+'">Предложить '+fmtDay(g.k+'T12:00')+', '+fromMin(g.t)+'</button>';
  return '<div class="ca-row" style="flex-wrap:wrap">'+cAva(c,40)+'<div class="ca-grow ca-tap" data-act="open-client" data-c="'+c.id+'" role="button"><div class="ca-head">'+esc(c.name)+'</div><div class="ca-sub">'+sub+'</div></div><div class="ca-rowstack '+(g.ask?'ca-btns4':'ca-btns2')+'" style="width:100%;justify-content:flex-end;flex-wrap:nowrap">'+btns+'</div></div>'}
function rebookList(){return liveCl().map(function(c){return {c:c,g:nextSugg(c)}}).filter(function(x){return x.g}).sort(function(a,b){return new Date(a.g.lp.date)-new Date(b.g.lp.date)})}
function rebookView(){var rb=rebookList();
  var body='<div style="height:8px"></div>'+(rb.length?group('',rb.map(function(x){return rebookRow(x.c,x.g)}).join(''),'Сверху те, кто ждёт дольше всех. «Позже» убирает клиента из списка до следующей сессии. Частоту встреч можно поменять в карточке клиента.'):'<div class="ca-empty">'+ic.cal+'<b>Всех записали</b>Здесь появятся клиенты, у которых прошла сессия, а следующей записи нет.</div>');
  return {title:'Пора записать снова'+(rb.length?' · '+rb.length:''),left:backBtn,body:body}}
function evTitle(e){if(e.rem&&ui.role==='client')return 'Напоминание';if(ui.role==='coach'){var c=cl(e.cid);return c?c.name:'Клиент'}return S.coachName||'Коуч'}
function evRow(e){var nw=evNew(e);return '<button class="ca-row'+(nw?' ca-evnew':'')+'" data-act="ev-open" data-e="'+e.id+'" style="align-items:flex-start">'+(ui.role==='client'?coachAva(40):cl(e.cid)?cAva(cl(e.cid),40):avatar(evTitle(e),40))+'<div class="ca-grow" style="min-width:0"><div class="ca-head">'+esc(evTitle(e))+'</div><div class="ca-sub">'+esc(e.txt)+'</div></div><span class="ca-evt">'+(nw?'<i class="ca-dot"></i>':'')+fmtWhen(e.at)+'</span></button>'}
function feedView(){
  var co=ui.role==='coach',body='<div style="height:12px"></div>',acts=[];
  if(co){requests().forEach(function(u){acts.push('<button class="ca-row" data-act="ev-go" data-c="'+u.c.id+'" data-s="'+u.s.id+'">'+cAva(u.c,40)+'<div class="ca-grow"><div class="ca-head">'+esc(u.c.name)+'</div><div class="ca-sub">'+(u.s.movedFrom?'Перенос на ':'Запрос на ')+fmtS(u.s)+' · '+fmtLbl(u.s,1)+'</div></div><span class="ca-tag pend">Ответить</span></button>')});
    rebookList().forEach(function(x){acts.push(rebookRow(x.c,x.g))})}
  else clientActions().forEach(function(x){
    if(x.k==='offer')acts.push('<button class="ca-row" data-act="open-csess" data-s="'+x.s.id+'"><span class="ca-accent">'+svgc(ic.cal,'ca-ico')+'</span><div class="ca-grow"><div class="ca-head">Коуч предлагает время</div><div class="ca-sub">'+fmtS(x.s)+'</div></div><span class="ca-tag acc">Ответить</span></button>');
    else if(x.k==='visit')acts.push(visitCard(x.s));else acts.push(nextCard(x.g))});
  if(acts.length)body+=group('Ждут ответа',acts.join(''));
  var nw=FEED.ev.filter(function(e){return !e.read}),old=FEED.ev.filter(function(e){return e.read});
  seeEv(function(){return true});
  if(nw.length)body+=group('Новое',nw.map(evRow).join(''));
  if(old.length)body+=group(nw.length?'Раньше':'Последние события',old.map(evRow).join(''));
  if(!acts.length&&!FEED.ev.length)body+='<div class="ca-empty">'+ic.bell+'<b>Пока ничего нового</b>'+(co?'Здесь появятся запросы на запись, новые '+W('задания','задачи')+' и заметки клиентов.':'Здесь появятся ответы коуча, новые '+W('задания','задачи')+' и напоминания о сессиях.')+'</div>';
  body+='<p class="ca-gf" style="margin:0 16px 24px">Изменения от '+(co?'клиентов':'коуча')+' за 30 дней. Нажмите, чтобы открыть. Пуш-уведомления на телефон появятся в приложении для iPhone.</p>'+group('','<button class="ca-row ca-accent" data-act="open-notif"><span style="width:22px">'+ic.gear+'</span><div class="ca-grow">Настроить уведомления</div>'+ic.chev+'</button>');
  return {title:'Уведомления',left:backBtn,body:body};
}

/* icons */
function I(p,fill){return '<svg viewBox="0 0 24 24" fill="'+(fill||'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'}
var ic={
 more:I('<circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none"/>'),
 back:I('<path d="M15 4.5 7.5 12l7.5 7.5" stroke-width="2.6"/>'),
 eye:I('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),eyeOff:I('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="m4 4 16 16"/>'),
 chev:'<svg class="ca-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>',
 down:I('<path d="m6 9.5 6 6 6-6" stroke-width="2.6"/>'),
 plus:I('<path d="M12 5v14M5 12h14" stroke-width="2.2"/>'),
 users:I('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><circle cx="17" cy="9" r="2.6"/><path d="M16.5 14c2.9.2 5 2.4 5 5.5"/>'),
 cal:I('<rect x="3" y="4.5" width="18" height="16.5" rx="3"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>'),
 calPlus:I('<rect x="3" y="4.5" width="18" height="16.5" rx="3"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4M12 12.5v6M9 15.5h6"/>'),
 home:I('<path d="M3.5 10.5 12 3.5l8.5 7V20a1 1 0 0 1-1 1h-5v-6h-5v6h-5a1 1 0 0 1-1-1z"/>'),
 chart:I('<path d="M3 20.5h18M4 16l5-5 4 3 7-8"/><path d="M15 6h5v5"/>'),
 gear:I('<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
 on:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="m7.5 12.3 3 3 6-6.3" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 off:I('<circle cx="12" cy="12" r="9.5" stroke-width="1.6"/>'),
 trash:I('<path d="M4 7h16M9.5 7V4.5h5V7M6 7l1 13.5h10L18 7"/>'),
 target:I('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>'),
 mic:I('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>'),
 pen:I('<path d="M4 20h4L19 9l-4-4L4 16z"/>'),
 check:I('<path d="m5 12.5 4.5 4.5L19 7.5" stroke-width="2.4"/>'),
 warn:I('<circle cx="12" cy="12" r="9.5"/><path d="M12 7.5v5.5M12 16.5v.01" stroke-width="2.2"/>'),
 person:I('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>'),
 link:I('<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4L12 5.6"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/>'),
 cloud:I('<path d="M7 18.5h10.5a4 4 0 0 0 .6-8 6 6 0 0 0-11.6 1.6A3.3 3.3 0 0 0 7 18.5z"/>'),
clock:I('<circle cx="12" cy="12" r="9.5"/><path d="M12 7v5.2l3.4 2"/>'),
 reset:I('<path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5M4 4v4.5h4.5"/>'),
 note:I('<path d="M6 3h9l4 4v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14.5 3v4.5H19M8.5 12h7M8.5 16h5"/>'),
 send:I('<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>'),
 search:I('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5" stroke-width="2"/>'),
 bell:I('<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2H4.5z"/><path d="M10 21h4"/>'),
 box:I('<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/>'),
 video:I('<rect x="2.5" y="6" width="13" height="12" rx="2.5"/><path d="m15.5 10.5 5.2-3.2c.4-.2.8 0 .8.5v8.4c0 .5-.4.7-.8.5l-5.2-3.2"/>'),
 pin:I('<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>'),
 paint:I('<path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.7-.8 1.7-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.8-1.7 1.7-1.7H16a5 5 0 0 0 5-5c0-4-4-7.2-9-7.2z"/><circle cx="7.5" cy="11" r="1.2" fill="currentColor"/><circle cx="10" cy="7" r="1.2" fill="currentColor"/><circle cx="15" cy="7.5" r="1.2" fill="currentColor"/>'),
 camera:I('<path d="M3.5 8.5A1.5 1.5 0 0 1 5 7h2.5L9 5h6l1.5 2H19a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5z"/><circle cx="12" cy="13" r="3.5"/>'),
 star:I('<path d="m12 3.5 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/>'),
 smile:I('<circle cx="12" cy="12" r="9.5"/><path d="M8.5 14.5c.9 1.2 2.1 1.8 3.5 1.8s2.6-.6 3.5-1.8M9 9.5v.5M15 9.5v.5" stroke-width="2"/>')
};
function svgc(svg,cls){return svg.replace('<svg','<svg class="'+cls+'"')}
function avatar(name,size,role,img){return '<div class="ca-avatar'+(role==='coach'?' coach':'')+(img?' img':'')+'" style="width:'+size+'px;height:'+size+'px;font-size:'+Math.round(size*.38)+'px">'+(img?'<img src="'+esc(img)+'" alt="">':esc(initials(name)))+'</div>'}
function chart(h){
  var W=300,H=90,p=8,n=h.length,x=function(i){return p+(W-2*p)*(n===1?.5:i/(n-1))},y=function(v){return H-p-(H-2*p)*v/10};
  var pts=h.map(function(v,i){return x(i).toFixed(1)+','+y(v).toFixed(1)}).join(' ');
  var g=[0,5,10].map(function(v){return '<line x1="0" x2="'+W+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="var(--sep)" stroke-width=".6" stroke-dasharray="'+(v===0?'':'3 3')+'"/>'}).join('');
  var dots=h.map(function(v,i){return '<circle cx="'+x(i)+'" cy="'+y(v)+'" r="'+(i===n-1?4.5:3)+'" fill="var(--accent)"/>'}).join('');
  var area='<polygon points="'+x(0)+','+y(0)+' '+pts+' '+x(n-1)+','+y(0)+'" fill="var(--accent-soft)"/>';
  return '<svg class="ca-chart" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none">'+g+area+'<polyline points="'+pts+'" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>'+dots+'</svg>';
}
function group(head,rows,foot,who,cls){var from=who&&who!==ui.role;return '<section class="ca-group'+(who?' by-'+who+(from?' from':''):'')+(cls?' '+cls:'')+'">'+(head?'<h3 class="ca-gh">'+head+(from?'<span class="ca-role '+who+'">'+(who==='coach'?'от коуча':'от клиента')+'</span>':'')+'</h3>':'')+'<div class="ca-card">'+rows+'</div>'+(foot?'<p class="ca-gf">'+foot+'</p>':'')+'</section>'}
function navBtn(act,html,extra){return '<button class="ca-btn-nav" data-act="'+act+'"'+(extra||'')+'>'+html+'</button>'}
function stepper(act,val,min,max,attrs){attrs=attrs||'';return '<div class="ca-stepper"><button data-act="'+act+'"'+attrs+' data-v="-1" '+(val<=min?'disabled':'')+' aria-label="Меньше">−</button><button data-act="'+act+'"'+attrs+' data-v="1" '+(val>=max?'disabled':'')+' aria-label="Больше">+</button></div>'}
var backBtn=navBtn('back',ic.back+'<span>Назад</span>');
function statusTag(s){var x=st(s);return x==='pending'?'<span class="ca-tag pend">'+(waitsClient(s)?'Ждёт клиента':s.movedFrom?'Перенос':'Ждёт подтверждения')+'</span>'+(s.late?' <span class="ca-tag busy">Меньше 24 ч</span>':''):x==='declined'?'<span class="ca-tag decl">'+(s.declinedBy==='client'?'Клиент отклонил':'Отклонена')+'</span>':x==='cancelled'?(s.late?'<span class="ca-tag busy">Поздняя отмена</span>':'<span class="ca-tag decl">Отменена клиентом</span>'):''}
function fmtShort(iso){var d=new Date(iso);return FD.format(d)+', '+hm(d)}
function loadingBody(){return '<div class="ca-empty">'+ic.cloud+'<b>Загружаем кабинет…</b>Данные приходят из общей базы.</div>'}

/* notes: shared notes, reactions, free notes */
var RX=['👍','❤️','🙏','💡','🤔','🔥'],TRX=['🎉','👏','🔥','💪','❤️','👍'];
var FSD=new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'short'});
function fmtDay(iso){return FSD.format(new Date(iso)).replace('.','')}
function fmtWhen(iso){return fmtDay(iso)+' '+hm(new Date(iso))}
function isoNow(){return new Date().toISOString()}
function firstLine(t){t=String(t||'').trim();var i=t.indexOf('\n');return i<0?t:t.slice(0,i)}
/* list: emojis of one person; edit: the current user is that person; who: shown when someone else reacted */
var TA_MAX=10;
function taKey(el){var d=el.dataset;return 'ta-'+(el.getAttribute('data-input')||el.id)+(d.c||'')+(d.s||'')+(d.t||'')+(d.n||'')+(d.q||'')+(d.k||'')}
function fitTa(el){var k=taKey(el),full=(ui.more&&ui.more[k])||document.activeElement===el,sc=el.closest('.ca-scroll'),top=sc?sc.scrollTop:0;
  el.style.height='auto';var h=el.scrollHeight;if(!h)return;
  var lh=parseFloat(getComputedStyle(el).lineHeight)||24,cap=Math.round(lh*TA_MAX+24),nx=el.nextElementSibling,btn=nx&&nx.classList.contains('ca-more')?nx:null;
  if(!full&&h>cap+lh){el.style.height=cap+'px';el.classList.add('ca-cut');if(!btn)el.insertAdjacentHTML('afterend','<button class="ca-more" data-act="more-txt" data-k="'+k+'">Показать всё</button>')}
  else{el.style.height=h+'px';el.classList.remove('ca-cut');if(btn)btn.remove()}
  if(sc)sc.scrollTop=top}
function fitAll(box){Array.prototype.forEach.call(box.querySelectorAll('textarea.ca-ckt'),function(el){el.rows=1;el.style.height='auto';el.style.height=el.scrollHeight+'px'});
  Array.prototype.forEach.call(box.querySelectorAll('textarea.ca-ta'),fitTa);
  Array.prototype.forEach.call(box.querySelectorAll('.ca-clampn'),function(el){var nx=el.nextElementSibling;if(nx&&nx.classList.contains('ca-more'))return;
    if(el.scrollHeight>el.clientHeight+2)el.insertAdjacentHTML('afterend','<button class="ca-more" data-act="more-txt" data-k="'+el.getAttribute('data-mk')+'">Показать всё</button>');else el.classList.remove('ca-clampn')})}
function longTxt(t,k,cls){var o=ui.more&&ui.more[k];return '<div class="ca-pre'+(o?'':' ca-clampn')+(cls?' '+cls:'')+'" data-mk="'+k+'">'+esc(t)+'</div>'}
function prepLine(s){return s.ccomment?'<div class="ca-cq"><b>'+svgc(ic.pen,'ca-ico-s')+'Подготовить:</b> '+esc(s.ccomment)+'</div>':''}
function prepHead(){return svgc(ic.pen,'ca-ico-s')+'Что подготовить к сессии'}
function rxHtml(list,who,edit,key,attrs,set){
  list=list||[];set=set||RX;if(!list.length&&!edit)return '';
  var open=edit&&ui.rxOpen===key;
  var h='<div class="ca-rx">'+list.map(function(e){return edit?'<button class="ca-rxc mine" data-act="rx" data-e="'+e+'"'+attrs+' aria-label="Убрать реакцию '+e+'">'+e+'</button>':'<span class="ca-rxc">'+e+'</span>'}).join('')+
    (edit?'<button class="ca-rxc add'+(open?' on':'')+'" data-act="rx-open" data-k="'+key+'" aria-label="Поставить реакцию">'+ic.smile+'<span>'+(open?'×':'+')+'</span></button>':'')+
    (!edit&&who?'<span class="ca-rxw">'+esc(who)+'</span>':'')+'</div>';
  if(open)h+='<div class="ca-rxpick">'+set.map(function(e){return '<button class="'+(list.indexOf(e)>=0?'on':'')+'" data-act="rx" data-e="'+e+'"'+attrs+'>'+e+'</button>'}).join('')+'</div>';
  return h;
}
/* t: 'sn' (coach note for the client) or 'cs' (client note for the coach) */
function shareInner(t,s,c){
  var o=s[t]||{},coach=t==='sn',to=coach?'клиенту':'коучу',who=coach?first(c.name):'Коуч';
  var d=(o.draft||'').trim(),sent=!!o.sentAt,chg=sent&&((o.draft||'')!==(o.text||'')||(o.draftT||'')!==(o.title||''));
  var at=' data-t="'+t+'" data-c="'+c.id+'" data-s="'+s.id+'"';
  var line=sent?'<div class="ca-grow"><div class="ca-green ca-shok">'+svgc(ic.send,'ca-ico-s')+'Отправлено '+to+', '+fmtWhen(o.sentAt)+'</div>'+(chg?'<div class="ca-sub">Есть правки. '+esc(who)+' видит прошлую версию, пока вы их не отправите</div>':'')+'</div>'
    :'<div class="ca-grow ca-sub" style="margin:0">'+(d?'Черновик. '+esc(who)+' не увидит заметку, пока вы не поделитесь':'Напишите заметку и нажмите «Поделиться»')+'</div>';
  var btn=sent?(chg?'<button class="ca-mini pri" data-act="share-n"'+at+(d?'':' disabled')+'>Отправить изменения</button>':'')+'<button class="ca-mini" data-act="revoke-n"'+at+'>Отозвать</button>'
    :'<button class="ca-mini pri" data-act="share-n"'+at+(d?'':' disabled')+'>Поделиться</button>';
  return line+'<div class="ca-rowstack">'+btn+'</div>';
}
/* v74 (COACH-100): an optional title above every note; the date of the session stands in for an empty one */
function titleInp(k,v,s,a){return '<div class="ca-row"><input class="ca-input ca-ntitle sm" data-input="'+k+'"'+a+' maxlength="200" placeholder="'+(s?'Сессия '+fmtDay(s.date):'Заголовок')+'" value="'+esc(v||'')+'" aria-label="Заголовок заметки" autocomplete="off"></div>'}
function titleHtml(t){t=String(t||'').trim();return t?'<div class="ca-nt" style="margin-bottom:4px">'+esc(t)+'</div>':''}
function withT(t,x){t=String(t||'').trim();return t?'<b>'+esc(t)+'</b>'+(String(x||'').trim()?'. '+esc(x):''):esc(x)}
function shareBlock(t,s,c){return '<div class="ca-row ca-shb" id="shb-'+t+'-'+s.id+'">'+shareInner(t,s,c)+'</div>'}
function updShare(t,s,c){var el=document.getElementById('shb-'+t+'-'+s.id);if(el)el.innerHTML=shareInner(t,s,c)}
/* client's note from «Заметки» bound to a session: shared with the coach as a snapshot (shTitle, shText, sentAt, rx) */
function pnShared(sid){return S.notes.filter(function(n){return n.by==='client'&&n.sid===sid&&n.sentAt})}
function fnChg(n){return !!n.sentAt&&(String(n.title||'')!==String(n.shTitle||'')||String(n.text||'')!==String(n.shText||''))}
function fnShareInner(n){
  var has=!!(String(n.text||'').trim()||String(n.title||'').trim()),at=' data-n="'+n.id+'"',chg=fnChg(n);
  var line=n.sentAt?'<div class="ca-grow"><div class="ca-green ca-shok">'+svgc(ic.send,'ca-ico-s')+'Отправлено коучу, '+fmtWhen(n.sentAt)+'</div>'+(chg?'<div class="ca-sub">Есть правки. Коуч видит прошлую версию, пока вы их не отправите</div>':'')+'</div>'
    :'<div class="ca-grow ca-sub" style="margin:0">'+(has?'Коуч не увидит заметку, пока вы не поделитесь':'Напишите заметку и нажмите «Поделиться»')+'</div>';
  var btn=n.sentAt?(chg?'<button class="ca-mini pri" data-act="share-fn"'+at+(has?'':' disabled')+'>Отправить изменения</button>':'')+'<button class="ca-mini" data-act="revoke-fn"'+at+'>Отозвать</button>'
    :'<button class="ca-mini pri" data-act="share-fn"'+at+(has?'':' disabled')+'>Поделиться</button>';
  return line+'<div class="ca-rowstack">'+btn+'</div>'}
function updFnShare(n){var el=document.getElementById('shb-fn-'+n.id);if(el)el.innerHTML=fnShareInner(n)}
function pnCoachBlock(c,s){var l=pnShared(s.id).sort(function(a,b){return new Date(a.sentAt)-new Date(b.sentAt)});if(!l.length)return '';
  return group(l.length>1?'Заметки клиента из раздела «Заметки»':'Заметка клиента из раздела «Заметки»',l.map(function(n){var nt=String(n.shTitle||'').trim();
    return '<div class="ca-row" style="display:block;line-height:1.4">'+(nt?'<div class="ca-nt" style="margin-bottom:4px">'+esc(nt)+'</div>':'')+longTxt(n.shText||'','pn-'+n.id)+'<div class="ca-sub" style="margin-top:6px">Отправлено '+fmtWhen(n.sentAt)+'</div>'+rxHtml(n.rx,'',true,'pn-'+n.id,' data-t="pn" data-n="'+n.id+'" data-c="'+c.id+'" data-s="'+s.id+'"')+'</div>'}).join(''),'Клиент поделился заметкой. Вместо ответа можно поставить реакцию.','client')}
function fnoteRow(n){var nt=String(n.title||'').trim();return '<button class="ca-row" data-act="open-fnote" data-n="'+n.id+'"><span class="ca-accent" style="margin:0">'+svgc(ic.note,'ca-ico')+'</span><div class="ca-grow" style="min-width:0"><div class="ca-clamp1'+(nt?' ca-nt':'')+'">'+esc(nt||firstLine(n.text))+'</div><div class="ca-sub">'+(n.at?fmtDay(n.at):'')+(n.sentAt?' · <span class="ca-green">'+svgc(ic.send,'ca-ico-s')+'отправлено коучу</span>':'')+'</div></div>'+ic.chev+'</button>'}
function linkedNotes(sid){var l=S.notes.filter(function(n){return n.sid===sid&&n.by===ui.role&&(String(n.text||'').trim()||String(n.title||'').trim())});return l.length?group('Ещё заметки к этой сессии',l.map(fnoteRow).join('')):''}
function noteEntries(){
  var r=[],coach=ui.role==='coach',m=me();
  function add(e){if(String(e.text||'').trim()||String(e.title||'').trim())r.push(e)}
  (coach?S.clients:(m?[m]:[])).forEach(function(c){
    if(coach&&c.about)add({cid:c.id,title:c.about.title,text:c.about.text,at:c.about.at,label:'О клиенте',free:true,open:'open-about',a:' data-c="'+c.id+'"'});
    c.sessions.forEach(function(s){
      var sa=' data-c="'+c.id+'" data-s="'+s.id+'"',op=coach?'open-note':'open-csess',lab='Сессия '+fmtDay(s.date);
      if(coach){
        add({cid:c.id,sid:s.id,title:s.noteT,text:s.note,at:s.noteAt||s.date,label:lab+' · для себя',open:op,a:sa});
        if(s.sn)add({cid:c.id,sid:s.id,title:s.sn.draftT,text:s.sn.draft||s.sn.text,at:s.sn.at||s.sn.sentAt||s.date,label:lab+' · для клиента',sent:!!s.sn.sentAt,open:op,a:sa});
        if(s.cs&&s.cs.sentAt)add({cid:c.id,sid:s.id,title:s.cs.title,text:s.cs.text,at:s.cs.sentAt,label:lab+' · от клиента',from:true,open:op,a:sa});
      }else{
        if(s.sn&&s.sn.sentAt)add({sid:s.id,title:s.sn.title,text:s.sn.text,at:s.sn.sentAt,label:lab+' · от коуча',from:true,open:op,a:sa});
        if(s.cs)add({sid:s.id,title:s.cs.draftT,text:s.cs.draft||s.cs.text,at:s.cs.at||s.cs.sentAt||s.date,label:lab+' · для коуча',sent:!!s.cs.sentAt,open:op,a:sa});
        if(s.pn)add({sid:s.id,title:s.pn.title,text:s.pn.text,at:s.pn.at||s.date,label:lab+' · для себя',open:op,a:sa});
      }
    });
  });
  S.notes.forEach(function(n){
    if(coach&&n.by==='client'){var pc=n.sentAt&&n.cid&&cl(n.cid),ps=pc&&n.sid&&find(pc.sessions,n.sid);if(ps)add({cid:n.cid,sid:n.sid,title:n.shTitle,text:n.shText,at:n.sentAt,label:'Сессия '+fmtDay(ps.date)+' · от клиента',from:true,open:'open-note',a:' data-c="'+n.cid+'" data-s="'+n.sid+'"'});return}
    if(n.by!==ui.role)return;if(!coach&&m&&n.cid&&n.cid!==m.id)return;
    var oc=coach?(n.cid&&cl(n.cid)):m,s=n.sid&&oc?find(oc.sessions,n.sid):null;
    add({cid:coach?n.cid:null,sid:s?n.sid:null,title:n.title,text:n.text,at:n.at,label:s?'Сессия '+fmtDay(s.date)+' · заметка':'Свободная',free:!s,sent:!coach&&!!(s&&n.sentAt),open:'open-fnote',a:' data-n="'+n.id+'"'});
  });
  r.sort(function(a,b){return new Date(b.at||0)-new Date(a.at||0)});
  return r;
}
function noteRow(e){
  var nt=String(e.title||'').trim(),line=nt||firstLine(e.text);
  return '<button class="ca-row ca-nrow" data-act="'+e.open+'"'+e.a+' data-q="'+esc((nt+' '+e.text+' '+e.label).toLowerCase())+'"><span class="'+(e.from?'ca-green':'ca-accent')+'" style="margin:0">'+svgc(e.from?ic.person:e.free?ic.note:ic.cal,'ca-ico')+'</span>'+
    '<div class="ca-grow" style="min-width:0"><div class="ca-clamp1'+(nt?' ca-nt':'')+'">'+esc(line)+'</div>'+(nt&&String(e.text||'').trim()?'<div class="ca-sub ca-clamp1" style="margin:0">'+esc(firstLine(e.text))+'</div>':'')+'<div class="ca-sub ca-clamp1">'+(e.at&&!e.sid?fmtDay(e.at)+' · ':'')+esc(e.label)+(e.sent?' · <span class="ca-green">'+svgc(ic.send,'ca-ico-s')+'отправлено</span>':'')+'</div></div>'+ic.chev+'</button>';
}
/* v31: вкладка клиента «Дневник», как в iOS: переключатель «Записи дня» / «Заметки» */
function ndClientDiary(){var n=ui.dseg==='n',sg='<div class="ca-nfilter">'+seg('nd-dseg',n?'n':'d',[['d','Записи дня'],['n','Заметки']])+'</div>';
  if(S.loading)return {title:'Дневник',large:true,body:loadingBody()};
  var sc=n?notesTab():diaryView(null);sc.title='Дневник';sc.large=true;sc.left='';sc.body=sg+String(sc.body||'').replace(/^<div style="height:12px"><\/div>/,'');return sc}
function notesTab(){
  if(S.loading)return {title:'Заметки',large:true,body:loadingBody()};
  var coach=ui.role==='coach',f=ui.nf||'all',all=noteEntries(),list=all.filter(function(e){return f==='all'||(f==='free'?e.free:!e.free)});
  var body='<div class="ca-nsearch">'+svgc(ic.search,'ca-ico-s')+'<input class="ca-input" type="search" data-input="nsearch" placeholder="Поиск по заметкам" value="'+esc(ui.nq||'')+'" autocomplete="off"></div>';
  body+='<div class="ca-nfilter">'+seg('nfilter',f,[['all','Все'],['sess','К сессиям'],['free','Свободные']])+'</div>';
  if(!list.length)body+='<div class="ca-empty">'+ic.note+'<b>'+(all.length?'Здесь пока пусто':'Заметок пока нет')+'</b>Заметки к сессии пишутся в её карточке. Свободную заметку'+(coach?', например гипотезы или идеи упражнений,':'')+' создайте кнопкой +.</div>';
  else if(coach){var groups={},order=[];list.forEach(function(e){var k=e.cid&&cl(e.cid)?e.cid:'_';if(!groups[k]){groups[k]=[];order.push(k)}groups[k].push(e)});
    order.forEach(function(k){body+=group(k==='_'?'Общие':esc(cl(k).name),groups[k].map(noteRow).join(''))})}
  else body+=group('',list.map(noteRow).join(''));
  body+='<div class="ca-empty ca-nnone" style="display:none">'+ic.search+'<b>Ничего не нашлось</b>Попробуйте другое слово.</div>';
  body+='<p class="ca-gf" style="margin:-8px 16px 0">'+(coach?'Свободные заметки и заметки «для себя» видите только вы. Отметка «отправлено» значит, что клиент видит заметку.':'Заметки «для себя» и свободные видите только вы. Отметка «отправлено» значит, что коуч видит заметку.')+'</p>';
  return {title:'Заметки',large:true,titleBtn:'<button class="ca-lbtn" data-act="new-fnote" aria-label="Новая заметка">'+ic.plus+'</button>',body:body};
}
function applyNoteSearch(){applySearch(ui.nq)}
function applySearch(q0){
  var app=document.getElementById('ca-app');if(!app)return;
  var q=(q0||'').trim().toLowerCase(),rows=app.querySelectorAll('.ca-nrow'),any=false;if(!rows.length)return;
  Array.prototype.forEach.call(rows,function(r){var ok=!q||r.getAttribute('data-q').indexOf(q)>=0;r.style.display=ok?'':'none';if(ok)any=true});
  Array.prototype.forEach.call(app.querySelectorAll('.ca-group'),function(g){if(!g.querySelector('.ca-nrow'))return;g.style.display=Array.prototype.some.call(g.querySelectorAll('.ca-nrow'),function(r){return r.style.display!=='none'})?'':'none'});
  var nn=app.querySelector('.ca-nnone');if(nn)nn.style.display=any?'none':'';
}
function intakeAnswers(c){var ia=c.intake&&c.intake.sent?c.intake.answers||{}:null,qs=(S.intake&&S.intake.questions)||[];
  if(!ia)return '';return qs.map(function(q){return '<div class="ca-row" style="display:block"><div class="ca-sub" style="margin:0 0 3px">'+esc(q.text)+'</div>'+(ia[q.id]?longTxt(ia[q.id],'ia-'+c.id+q.id):'<div class="ca-pre"><span class="ca-sub">Без ответа</span></div>')+'</div>'}).join('')}
function aboutView(cid){
  var c=cl(cid);if(!c)return {title:'',left:backBtn,body:''};seeEv(function(e){return e.tid===cid&&e.k==='in'});var ab=c.about||{},body='<div style="height:12px"></div>';
  body+=group('Имя и фамилия','<div class="ca-row"><input class="ca-input" data-input="clname" data-c="'+cid+'" value="'+esc(c.name)+'" placeholder="Имя и фамилия" autocomplete="off"></div>','Клиент тоже может поменять имя у себя в профиле.');
  if(c.contact||c.tz)body+=group('Контакты',(c.contact?'<div class="ca-row"><span class="ca-grow">Связь</span><span class="ca-val">'+contactHtml(c.contact)+'</span></div>':'')+(c.tz?'<div class="ca-row" style="align-items:flex-start"><span class="ca-grow">Часовой пояс</span><span class="ca-val" style="text-align:right;max-width:62%">'+esc(tzLine(c.tz))+'</span></div>':''),'Клиент заполняет это в своём профиле.');
  var iq=S.intake&&S.intake.on&&S.intake.questions.length,ans=intakeAnswers(c);
  return {title:'Данные о клиенте',left:backBtn,body:body+group('Заметки о клиенте',titleInp('aboutt',ab.title,null,' data-c="'+cid+'"')+'<textarea class="ca-ta" data-input="about" data-c="'+cid+'" placeholder="Имена близких, работа, важные события, гипотезы, договорённости о формате">'+esc(ab.text||'')+'</textarea>',
    'Видите только вы, клиенту не отправляется. Сохраняется само'+(ab.at?'. Изменено '+fmtWhen(ab.at):'')+'.','coach')+
    (ans||iq?group('Анкета знакомства',ans||'<div class="ca-row ca-sub" style="margin:0">Клиент ещё не заполнил анкету</div>',ans?(c.intake.sent?'Ответы клиента, видите только вы.':''):'Анкета появится у клиента в приложении сама. Вопросы меняются в настройках.',ans?'client':''):'')+statsBlock(c)};
}
function fnoteView(id){
  var n=find(S.notes,id);if(!n)return {title:'',left:backBtn,body:'<div class="ca-empty"><b>Заметка не найдена</b>Возможно, её удалили на другом устройстве.</div>'};
  var coach=ui.role==='coach',oc=coach?(n.cid&&cl(n.cid)):me(),rows='',body='<div style="height:12px"></div>';
  body+=group('','<div class="ca-row"><input class="ca-input ca-ntitle" data-input="ftitle" data-n="'+id+'" maxlength="200" placeholder="Заголовок" value="'+esc(n.title||'')+'" aria-label="Заголовок"></div><textarea class="ca-ta" rows="5" data-input="ftext" data-n="'+id+'" placeholder="'+(coach?'Гипотезы, идеи упражнений, наблюдения':'Мысли между встречами')+'">'+esc(n.text)+'</textarea>','',n.by||ui.role);
  if(coach)rows+=field('Клиент','<select class="ca-tin" data-input="fcid" data-n="'+id+'"><option value="">Без клиента</option>'+S.clients.map(function(o){return '<option value="'+o.id+'"'+(o.id===n.cid?' selected':'')+'>'+esc(o.name)+'</option>'}).join('')+'</select>');
  if(oc){var ss=oc.sessions.filter(active).sort(byDate).reverse();
    rows+=field('Сессия','<select class="ca-tin" data-input="fsid" data-n="'+id+'"><option value="">Без сессии</option>'+ss.map(function(s){return '<option value="'+s.id+'"'+(s.id===n.sid?' selected':'')+'>'+fmtDay(s.date)+', '+hm(new Date(s.date))+'</option>'}).join('')+'</select>');
    if(n.sid&&find(oc.sessions,n.sid))rows+='<button class="ca-row ca-accent" data-act="open-sess-of" data-n="'+id+'"><span style="width:22px">'+ic.cal+'</span><div class="ca-grow">Открыть сессию</div>'+ic.chev+'</button>'}
  var fs=!coach&&oc&&n.sid&&find(oc.sessions,n.sid);
  body+=group('Привязка',rows,coach?'Заметку можно привязать к клиенту и его сессии, а потом отвязать.':'Заметку можно привязать к сессии или оставить свободной.');
  if(fs)body+=group('Поделиться с коучем','<div class="ca-row ca-shb" id="shb-fn-'+id+'">'+fnShareInner(n)+'</div>'+(n.sentAt&&n.rx&&n.rx.length?'<div class="ca-row" style="display:block">'+rxHtml(n.rx,'Коуч',false)+'</div>':''),'Коуч увидит заметку в карточке сессии '+fmtDay(fs.date)+' только после «Поделиться». Отозвать можно в любой момент.');
  else if(!coach&&n.sentAt)body+=group('','<div class="ca-row ca-sub" style="margin:0">Заметка была отправлена коучу, но сессия больше не найдена.</div>');
  body+=group('','<button class="ca-row ca-red" style="justify-content:center" data-act="del-fnote" data-n="'+id+'">Удалить заметку</button>',coach?'Свободные заметки видите только вы, клиенту они не отправляются.':fs?'Пока вы не поделились, заметку видите только вы.':'Свободные заметки видите только вы, коуч их не видит. Чтобы отправить заметку коучу, привяжите её к сессии.');
  return {title:n.sid?'Заметка к сессии':'Заметка',left:backBtn,body:body};
}

/* who is in the app */
function rolePill(role){if(role==='psy')return keepText('<span class="ca-role coach psy">'+ic.users+'Психолог</span>');return role==='coach'?'<span class="ca-role coach">'+ic.users+'Коуч</span>':'<span class="ca-role client">'+ic.person+'Клиент</span>'}
function whoName(){if(ui.role==='coach')return S.coachName||acc().name||'Коуч';var m=me();return m?m.name:(acc().name||'Клиент')}
function whoRole(){
  var a=acc(),r=ui.role==='coach'?'Коуч':'Клиент'+(S.coachName?' · коуч '+first(S.coachName):'');
  if(a.mode==='demo')r+=' · демо';
  return r;
}
function whoExtra(){var a=acc(),r=ui.role==='client'&&S.coachName?(psy()?'психолог ':'коуч ')+first(S.coachName):'';if(a.mode==='demo')r+=(r?' · ':'')+'демо';return r}
function meChip(){
  var err=live()&&(ui.sync==='err'||ui.sync==='auth');
  return '<button class="ca-me" data-act="me" aria-label="Кто в приложении: '+esc(whoName())+', '+(ui.role==='coach'?'коуч':'клиент')+'">'+avatar(whoName(),34,ui.role,myAva())+'<span class="ca-me-t"><span class="ca-me-n">'+esc(whoName())+'</span><span class="ca-me-r'+(err?' err':'')+'">'+(err?(ui.sync==='auth'?'Нужно войти':'Нет связи с сервером'):rolePill(myRole())+(whoExtra()?' '+esc(whoExtra()):''))+'</span></span>'+ic.down+'</button>';
}
/* v69 (COACH-211): «Аккаунт коуча / психолога / клиента»; the specialist's role comes from the account itself, not from the cabinet open now */
function proWord(x){return x.spec==='psy'?'психолог':'коуч'}
function accType(x){return x.mode==='coach'?(isPsyAcc(x)?'Аккаунт психолога':'Аккаунт коуча'):'Аккаунт клиента'+(x.coachName?' · '+proWord(x)+' '+x.coachName:'')}
/* accounts that came from the server have no specialist type yet: read it from the specialist's profile once */
function specFill(){A.list.forEach(function(x){if(x.mode!=='client'||x.spec!==undefined||!x.own||!AU||x.own!==AU.email)return;
  rpc('ca_client_get',{p_ccode:x.ccode}).then(function(rows){var p=(rows||[]).filter(function(r){return r.kind==='profile'})[0];if(!p)return;x.spec=p.data.prof&&p.data.prof.spec||'';saveA();if(ui.pick||ui.sheet&&ui.sheet.type==='acc')render();else safeRender()},function(){})})}
function accLabel(a){
  if(a.mode==='demo')return {name:'Демо-режим',role:'demo',extra:'Тестовые данные в этом браузере'};
  if(a.mode==='coach')return isPsyAcc(a)?{name:a.name||'Психолог',role:'psy',extra:'Аккаунт психолога'}:{name:a.name||'Коуч',role:'coach',extra:'Аккаунт коуча'};
  return {name:a.name||'Клиент',role:'client',extra:accType(a)};
}

/* coach screens */
function coachClients(){
  if(S.loading)return {title:'Клиенты',large:true,body:loadingBody()};
  var body='',req=requests();
  if(req.length)body+=group('Запросы на запись · '+req.length,req.map(function(u){
    return '<div class="ca-row" style="flex-wrap:wrap">'+cAva(u.c,40)+'<div class="ca-grow ca-tap" data-act="open-req" data-c="'+u.c.id+'" data-s="'+u.s.id+'" role="button"><div class="ca-head">'+esc(u.c.name)+newTag(u.s.id)+'</div><div class="ca-sub">'+fmtS(u.s)+' '+fmtTag(u.s)+'</div>'+(u.s.movedFrom?'<div class="ca-sub">Перенос с '+fmtShort(u.s.movedFrom)+(u.s.late?' · <span class="ca-red">меньше чем за 24 ч</span>':'')+'</div>'+reasonLine(u.s):'')+(u.s.comment?'<div class="ca-sub ca-cq">«'+esc(u.s.comment)+'»</div>':'')+'</div><span class="ca-reqchev">'+ic.chev+'</span>'+
      '<div class="ca-rowstack" style="width:100%;justify-content:flex-end;padding-left:52px"><button class="ca-mini" data-act="decline-s" data-c="'+u.c.id+'" data-s="'+u.s.id+'">Отклонить</button><button class="ca-mini pri" data-act="confirm-s" data-c="'+u.c.id+'" data-s="'+u.s.id+'">Подтвердить</button></div></div>'}).join(''),
    'Клиент выбрал время сам. Пока вы не подтвердили, это время занято для других. Нажмите на запрос, чтобы открыть его целиком и написать заметки.');
  var canc=[];S.clients.forEach(function(c){c.sessions.forEach(function(s){if(st(s)==='cancelled'&&s.was!=='pending'&&s.cby!=='coach'&&new Date(s.date)>now())canc.push({c:c,s:s,date:s.date})})});canc.sort(byDate);
  if(canc.length)body+=group('Отменены клиентами',canc.map(function(u){return '<button class="ca-row" data-act="open-client" data-c="'+u.c.id+'">'+cAva(u.c,40)+'<div class="ca-grow"><div class="ca-head">'+esc(u.c.name)+'</div><div class="ca-sub ca-done">'+fmtS(u.s)+'</div>'+reasonLine(u.s)+'</div>'+statusTag(u.s)+'</button>'}).join(''),'Отменённое время снова свободно для записи. Поздняя отмена: меньше чем за 24 часа до начала.');
  body+=payHome();
  var rb=rebookList();
  if(rb.length)body+=group('Пора записать снова'+(rb.length>HOME_N?' · '+rb.length:''),rb.slice(0,HOME_N).map(function(x){return rebookRow(x.c,x.g)}).join('')+(rb.length>HOME_N?'<button class="ca-row ca-accent" data-act="open-rebook"><span style="width:22px">'+ic.users+'</span><div class="ca-grow">Показать всех</div><span class="ca-val">'+rb.length+'</span>'+ic.chev+'</button>':''),'Прошёл час после сессии, а следующей записи нет. Клиент тоже видит предложение записаться. Частоту встреч можно поменять в карточке клиента.');
  var upa=upcomingSessions(),up=upa.slice(0,HOME_N);
  if(up.length)body+=group('Ближайшие сессии',up.map(function(u){return '<button class="ca-row" data-act="open-client" data-c="'+u.c.id+'"><span class="ca-accent">'+svgc(ic.cal,'ca-ico')+'</span><div class="ca-grow"><div class="ca-head">'+esc(u.c.name)+'</div><div class="ca-sub">'+fmtS(u.s)+'</div></div>'+(u.s.visit?'<span class="ca-tag ok">Придёт</span>':'')+ic.chev+'</button>'}).join('')+(upa.length>HOME_N?'<button class="ca-row ca-accent" data-act="open-allsess" data-v="fut"><span style="width:22px">'+ic.cal+'</span><div class="ca-grow">Показать все</div><span class="ca-val">'+upa.length+'</span>'+ic.chev+'</button>':''));
  if(!S.clients.length)body+='<div class="ca-empty">'+ic.users+'<b>Клиентов пока нет</b>Нажмите + вверху, чтобы добавить первого, и отправьте ему приглашение.</div>';
  else{var rk=rankedClients(),nc=rk.length,na=archCl().length;
    body+=group('Клиенты',(nc?rk.slice(0,HOME_N).map(function(c){return clientRow(c,true)}).join(''):'<div class="ca-row ca-sub" style="margin:0">Все клиенты в архиве</div>')+
      (nc>HOME_N||na?'<button class="ca-row ca-accent" data-act="open-allcl"><span style="width:22px">'+ic.users+'</span><div class="ca-grow">Все клиенты</div><span class="ca-val">'+nc+'</span>'+ic.chev+'</button>':''),
      (nc>HOME_N?'Сверху те, у кого скоро сессия, потом с кем виделись недавно. ':'')+(nc?'Смахните клиента влево, чтобы убрать его в архив.':''))}
  var past=allSess().filter(function(u){return isPast(u.s)}).reverse();
  if(past.length)body+=group('Прошедшие сессии',past.slice(0,3).map(sessRow).join('')+
    ('<button class="ca-row ca-accent" data-act="open-allsess" data-v="past"><span style="width:22px">'+ic.cal+'</span><div class="ca-grow">Показать все</div><span class="ca-val">'+past.length+'</span>'+ic.chev+'</button>'));
  if(S.clients.length){var cs0=coachTotals();body+=group('','<button class="ca-row" data-act="open-stats"><span class="ca-accent">'+svgc(ic.chart,'ca-ico')+'</span><div class="ca-grow"><div class="ca-head">Статистика</div><div class="ca-sub">'+cs0.s+' '+plural(cs0.s,'сессия','сессии','сессий')+' · '+hrs(cs0.min)+' ч · '+W('задания','задачи')+' '+cs0.ctd+' из '+cs0.ct+'</div></div>'+ic.chev+'</button>')}
  return {title:'Клиенты',large:true,titleBtn:'<button class="ca-lbtn" data-act="add-client" aria-label="Добавить клиента">'+ic.plus+'</button>',body:body};
}
var HOME_N=3;
function clientRow(c,home){
  var ns=nextSession(c),lp=lastPast(c),sub=ns?'Следующая: '+fmtShort(ns.date)+(st(ns)==='pending'?' · ждёт ответа':''):lp?'Последняя: '+fmtShort(lp.date):'Сессий пока не было';
  if(home&&c.tasks.length)sub+=' · '+W('задания','задачи')+' '+doneCount(c)+'/'+c.tasks.length;
  return '<div class="ca-swr ca-arch ca-nrow" data-swipe="row" data-q="'+esc(c.name.toLowerCase())+'"><button class="ca-swbtn" data-act="arch-cl" data-c="'+c.id+'">В архив</button><div class="ca-swc ca-row ca-tap" data-act="open-client" data-c="'+c.id+'" role="button">'+cAva(c,40)+'<div class="ca-grow"><div class="ca-head">'+esc(c.name)+'</div><div class="ca-sub">'+sub+'</div></div>'+(function(n){return n?'<span class="ca-cnt">'+n+'</span>':''})(unreadEv(function(e){return e.cid===c.id}).length)+ic.chev+'</div></div>'}
function archView(){
  var l=archCl().sort(function(a,b){return String(b.archived).localeCompare(String(a.archived))});
  var rows=l.map(function(c){return '<div class="ca-row ca-tap" data-act="open-client" data-c="'+c.id+'" role="button">'+cAva(c,40)+'<div class="ca-grow" style="min-width:0"><div class="ca-head">'+esc(c.name)+'</div><div class="ca-sub">В архиве с '+fmtDay(c.archived)+'</div></div><button class="ca-mini pri" data-act="unarch-cl" data-c="'+c.id+'">Вернуть</button></div>'}).join('');
  return {title:'Архив',left:backBtn,body:'<div style="height:12px"></div>'+(l.length?group('',rows,'Клиенты в архиве не видны на главной, в списке клиентов и при записи на сессию. Их сессии, цели, '+W('задания','задачи')+' и заметки сохраняются. Вернуть клиента можно в любой момент.'):'<div class="ca-empty">'+ic.box+'<b>Архив пуст</b>Сюда попадают клиенты, которых вы убрали из списка.</div>')};
}
/* pkg 18: prices, packages, payment (COACH-159..161) */
var PAY_CLIENT={left:true,paid:true},PAY_ASK_DAYS=14;
function rub(n){n=Math.round(Number(n)||0);return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' ₽'}
function tariffs(){var l=prof().prices;return Array.isArray(l)?l.filter(function(t){return t&&t.price>0&&t.n>0}):[]}
function tarName(t){return t.name||(t.n>1?'Пакет из '+t.n+' '+plural(t.n,'сессии','сессий','сессий'):'Одна сессия')}
function tarSub(t){return t.n>1?t.n+' × '+fmtDur(t.dur)+' · '+rub(t.price/t.n)+' за сессию':fmtDur(t.dur)}
function tarRows(act){var l=tariffs().slice().sort(function(a,b){return a.n-b.n||a.dur-b.dur});return l.map(function(t){var inner='<div class="ca-grow"><div>'+esc(tarName(t))+'</div><div class="ca-sub">'+tarSub(t)+'</div></div><span class="ca-val ca-price">'+rub(t.price)+'</span>';
  return act?'<button class="ca-row" data-act="tar-edit" data-v="'+t.id+'">'+inner+ic.chev+'</button>':'<div class="ca-row">'+inner+'</div>'}).join('')}
function bookDurs(){var a=[S.settings.duration];tariffs().forEach(function(t){if(a.indexOf(t.dur)<0)a.push(t.dur)});return a.sort(function(x,y){return x-y})}
function bookDur(){return bookDurs().indexOf(ui.bookDur)>=0?ui.bookDur:S.settings.duration}
function durPrice(d){var l=tariffs().filter(function(t){return t.n===1}),m=l.filter(function(t){return t.dur===d})[0];return m?m.price:0}
function sessPrice(s){var l=tariffs().filter(function(t){return t.n===1});return durPrice(s.dur||60)||(l[0]?l[0].price:0)}
function pkgOf(c){return c&&Array.isArray(c.pkgs)?c.pkgs:[]}
function pkgName(p){return p.name||'Пакет из '+p.n+' '+plural(p.n,'сессии','сессий','сессий')}
function pkgUse(c){var ps=pkgOf(c).slice().sort(function(a,b){return String(a.at).localeCompare(String(b.at))}),u={},by={};ps.forEach(function(p){u[p.id]=0});
  if(ps.length)c.sessions.filter(function(s){return isPast(s)&&!s.nopkg}).sort(byDate).forEach(function(s){var k=keyOf(new Date(s.date));for(var i=0;i<ps.length;i++){var p=ps[i];if(u[p.id]<p.n&&k>=p.at){u[p.id]++;by[s.id]={p:p,i:u[p.id]};return}}});
  return {list:ps,used:u,by:by}}
function pkgActive(c,u){u=u||pkgUse(c);return u.list.filter(function(p){return u.used[p.id]<p.n})}
function payOf(c,s,u){u=u||pkgUse(c);var b=u.by[s.id];if(b)return {pkg:b.p,i:b.i,paid:!!b.p.paid};return {paid:s.paid}}
function payAsk(c,u){u=u||pkgUse(c);return c.sessions.filter(function(s){return isPast(s)&&!u.by[s.id]&&s.paid==null&&now()-endOf(s)<PAY_ASK_DAYS*864e5}).sort(byDate)}
function payDue(c,u){u=u||pkgUse(c);return c.sessions.filter(function(s){return isPast(s)&&!u.by[s.id]&&s.paid===false}).sort(byDate)}
function pkgDue(c){return pkgOf(c).filter(function(p){return !p.paid})}
function dueSum(c,u){var m=0;payDue(c,u).forEach(function(s){m+=sessPrice(s)});pkgDue(c).forEach(function(p){m+=p.price||0});return m}
function payTag(x){return x.paid===true?'<span class="ca-tag ok">Оплачено</span>':x.paid==='free'?'<span class="ca-tag">Бесплатно</span>':x.paid===false?'<span class="ca-tag pend">Не оплачено</span>':''}
/* v71 (COACH-213): the coach reminds of a payment, x = session or package; payRem = when. At most once a day */
function remToday(x){return !!x.payRem&&keyOf(new Date(x.payRem))===todayKey()}
function remSub(x){return x.payRem?'<div class="ca-sub">'+(remToday(x)?'Напомнили сегодня в '+hm(new Date(x.payRem)):'Напомнили '+fmtDay(x.payRem))+'</div>':''}
function remBtn(c,s,p){return remToday(s||p)?'':'<button class="ca-mini" data-act="pay-rem" data-c="'+c.id+'"'+(s?' data-s="'+s.id+'"':' data-v="'+p.id+'"')+'>Напомнить</button>'}
function remKey(x){return 'pr-'+x.id+'-'+x.payRem}
function payRemCards(c){var u=pkgUse(c),h='';
  function card(x,t,sum,act){if(!x.payRem||HID[remKey(x)])return;h+=group('','<div class="ca-ndit" style="padding-left:16px"><div'+(act?' class="ca-tap" role="button" '+act:'')+'><b>Коуч напоминает об оплате</b>'+newTag(x.id)+'<div class="ca-sub">'+t+(sum?' · '+rub(sum):'')+'</div><div class="ca-sub">'+PAY_HOW+'</div></div><div class="ca-ndbtns"><button class="ca-mini" data-act="pay-rem-hide" data-v="'+esc(remKey(x))+'">Понятно</button></div></div>')}
  payDue(c,u).forEach(function(s){card(s,'Сессия '+fmtS(s),sessPrice(s),'data-act="open-csess" data-s="'+s.id+'"')});
  pkgDue(c).forEach(function(p){card(p,esc(pkgName(p)),p.price,'')});return h}
var PAY_HOW='Оплата идёт напрямую коучу. Когда деньги придут, коуч отметит «Оплачено».';
function setPaid(c,s,v){s.paid=v;s.paidAt=v==null?null:isoNow();put('session',s,c)}
function pkgRow(c,p,u,coach){var used=u.used[p.id]||0,left=p.n-used;
  var inner='<span class="ca-accent">'+svgc(ic.box,'ca-ico')+'</span><div class="ca-grow"><div class="ca-head">'+esc(pkgName(p))+'</div><div class="ca-sub">'+(left>0?'Осталось '+left+' из '+p.n:'Все '+p.n+' '+plural(p.n,'сессия','сессии','сессий')+' прошли')+' · с '+fmtDay(p.at)+(coach&&p.price?' · '+rub(p.price):'')+'</div>'+(coach&&!p.paid?remSub(p):'')+'<div class="ca-bar" style="margin-top:6px"><i style="width:'+Math.round(used*100/p.n)+'%"></i></div></div>'+(coach||PAY_CLIENT.paid?(p.paid?'<span class="ca-tag ok">Оплачен</span>':'<span class="ca-tag pend">Не оплачен</span>'):'');
  return coach?'<button class="ca-row" data-act="pkg-menu" data-c="'+c.id+'" data-v="'+p.id+'">'+inner+'</button>':'<div class="ca-row">'+inner+'</div>'}
function payBlock(c){var u=pkgUse(c),ps=u.list.slice().reverse(),act=pkgActive(c,u),old=ps.filter(function(p){return act.indexOf(p)<0&&p.paid}),rows='';
  ps.filter(function(p){return act.indexOf(p)>=0||!p.paid}).forEach(function(p){rows+=pkgRow(c,p,u,true)});
  if(old.length)rows+='<div class="ca-row ca-sub" style="margin:0">Завершённых пакетов: '+old.length+'</div>';
  payDue(c,u).forEach(function(s){rows+='<div class="ca-row" style="flex-wrap:wrap"><div class="ca-grow ca-tap" data-act="open-note" data-c="'+c.id+'" data-s="'+s.id+'" role="button" style="min-width:0"><div>'+fmtS(s)+'</div><div class="ca-sub">Не оплачена'+(sessPrice(s)?' · '+rub(sessPrice(s)):'')+'</div>'+remSub(s)+'</div><div class="ca-rowstack" style="width:100%;justify-content:flex-end">'+remBtn(c,s)+'<button class="ca-mini pri" data-act="pay-yes" data-c="'+c.id+'" data-s="'+s.id+'">Оплачено</button></div></div>'});
  rows+='<button class="ca-row ca-accent" data-act="new-pkg" data-c="'+c.id+'"><span style="width:22px">'+ic.plus+'</span>Добавить пакет сессий</button>';
  var due=dueSum(c,u);
  return group('Оплата и пакеты'+(due?' · долг '+rub(due):''),rows,'Сессии списываются с пакета по порядку, начиная с даты пакета. Неявка тоже списывается. Оплату отмечаете вы, когда получили деньги.'+(PAY_CLIENT.left||PAY_CLIENT.paid?' Клиент видит '+(PAY_CLIENT.left&&PAY_CLIENT.paid?'остаток пакета и отметки об оплате.':PAY_CLIENT.left?'остаток пакета.':'отметки об оплате.'):' Клиент этого не видит.'))}
function sessPayBlock(c,s){var u=pkgUse(c),x=payOf(c,s,u),sa=' data-c="'+c.id+'" data-s="'+s.id+'"',rows;
  if(x.pkg)rows='<div class="ca-row"><span class="ca-accent">'+svgc(ic.box,'ca-ico')+'</span><div class="ca-grow"><div>'+esc(pkgName(x.pkg))+'</div><div class="ca-sub">'+x.i+'-я из '+x.pkg.n+'</div></div>'+(x.paid?'<span class="ca-tag ok">Оплачен</span>':'<span class="ca-tag pend">Не оплачен</span>')+'</div>';
  else rows='<div class="ca-row"><span class="ca-grow">Оплата'+(sessPrice(s)?'<div class="ca-sub">'+rub(sessPrice(s))+'</div>':'')+'</span>'+seg('pay-set',String(s.paid),[['true','Оплачено'],['false','Нет'],['free','Бесплатно']]).replace('class="ca-seg"','class="ca-seg"'+sa).replace(/data-act="pay-set"/g,'data-act="pay-set"'+sa)+'</div>';
  if(pkgOf(c).length)rows+='<label class="ca-row"><span class="ca-grow">Не списывать с пакета</span><span class="ca-switch"><input type="checkbox" data-input="nopkg"'+sa+(s.nopkg?' checked':'')+'><span></span></span></label>';
  return group('Оплата',rows,x.pkg?'Сессия списана с пакета. Оплата отмечается у пакета в карточке клиента.':'Оплаты внутри приложения нет: отметьте, заплатил ли клиент. Неоплаченные видны на главной и в карточке клиента.')}
function payHome(){var ask=[],due=[];S.clients.forEach(function(c){var u=pkgUse(c);payAsk(c,u).forEach(function(s){ask.push({c:c,s:s,date:s.date})});payDue(c,u).forEach(function(s){due.push({c:c,s:s,date:s.date})});pkgDue(c).forEach(function(p){due.push({c:c,p:p,date:p.at})})});
  var body='';ask.sort(byDate).reverse();due.sort(function(a,b){return String(a.date).localeCompare(String(b.date))});
  if(ask.length)body+=group('Клиент оплатил сессию?',ask.map(function(u){return '<div class="ca-row" style="flex-wrap:wrap">'+cAva(u.c,40)+'<div class="ca-grow ca-tap" data-act="open-note" data-c="'+u.c.id+'" data-s="'+u.s.id+'" role="button"><div class="ca-head">'+esc(u.c.name)+'</div><div class="ca-sub">'+fmtS(u.s)+(sessPrice(u.s)?' · '+rub(sessPrice(u.s)):'')+'</div></div>'+
    '<div class="ca-rowstack" style="width:100%;justify-content:flex-end;padding-left:52px"><button class="ca-mini" data-act="pay-no" data-c="'+u.c.id+'" data-s="'+u.s.id+'">Пока нет</button><button class="ca-mini pri" data-act="pay-yes" data-c="'+u.c.id+'" data-s="'+u.s.id+'">Оплачено</button></div></div>'}).join(''),'Вопрос появляется после каждой проведённой сессии, если она не по пакету. Бесплатную сессию можно отметить в самой сессии.');
  if(due.length){var sum=0;due.forEach(function(u){sum+=u.p?(u.p.price||0):sessPrice(u.s)});
    body+=group('Ждут оплаты'+(sum?' · '+rub(sum):''),due.map(function(u){return '<div class="ca-row" style="flex-wrap:wrap">'+cAva(u.c,40)+'<div class="ca-grow ca-tap" data-act="'+(u.p?'open-client':'open-note')+'" data-c="'+u.c.id+'"'+(u.s?' data-s="'+u.s.id+'"':'')+' role="button"><div class="ca-head">'+esc(u.c.name)+'</div><div class="ca-sub">'+(u.p?esc(pkgName(u.p))+(u.p.price?' · '+rub(u.p.price):''):fmtS(u.s)+(sessPrice(u.s)?' · '+rub(sessPrice(u.s)):''))+'</div></div>'+
      '<div class="ca-rowstack" style="width:100%;justify-content:flex-end">'+remBtn(u.c,u.s,u.p)+(u.p?'<button class="ca-mini pri" data-act="pkg-paid" data-c="'+u.c.id+'" data-v="'+u.p.id+'">Оплачено</button>':'<button class="ca-mini pri" data-act="pay-yes" data-c="'+u.c.id+'" data-s="'+u.s.id+'">Оплачено</button>')+'</div></div>'}).join(''))}
  return body}
function clientPay(c){var u=pkgUse(c),rows='';if(!PAY_CLIENT.left&&!PAY_CLIENT.paid)return '';
  if(PAY_CLIENT.left)pkgActive(c,u).forEach(function(p){rows+=pkgRow(c,p,u,false)});
  if(PAY_CLIENT.paid){var d=payDue(c,u);if(d.length)rows+='<div class="ca-row"><span class="ca-tag pend">Не оплачено</span><div class="ca-grow ca-sub" style="margin:0">'+d.length+' '+plural(d.length,'сессия','сессии','сессий')+': '+d.map(function(s){return fmtDay(s.date)}).join(', ')+'</div></div>'}
  return rows?group('Пакет и оплата',rows,'Оплата идёт напрямую коучу, и отметку о ней ставит коуч. В приложении платить не нужно.'):''}
function cStats(c){var held=c.sessions.filter(function(s){return isPast(s)&&!s.noshow}),min=0;held.forEach(function(s){min+=s.dur||60});
  var tl=c.tasks,ct=tl.filter(function(t){return t.by!=='client'});
  return {s:held.length,min:min,ns:c.sessions.filter(function(s){return isPast(s)&&s.noshow}).length,g:c.goals.length,gd:c.goals.filter(function(g){return gStatus(g)==='done'}).length,
    t:tl.length,td:tl.filter(function(t){return t.done}).length,ct:ct.length,ctd:ct.filter(function(t){return t.done}).length,own:tl.length-ct.length,rx:tl.filter(function(t){return t.done&&(t.rx||[]).length}).length}}
function coachTotals(){var r={s:0,min:0,ns:0,g:0,gd:0,t:0,td:0,ct:0,ctd:0,own:0,rx:0};S.clients.forEach(function(c){var x=cStats(c);for(var k in r)r[k]+=x[k]});return r}
function hrs(m){return String(Math.round(m/6)/10).replace('.',',')}
function tile(v,l){return '<div class="ca-tile"><b>'+v+'</b><span>'+l+'</span></div>'}
function tiles(a){return '<div class="ca-tiles">'+a.join('')+'</div>'}
function ofN(a,b){return a+'<small> из '+b+'</small>'}
function pbar(a,b){return b?'<div class="ca-row" style="display:block"><div style="display:flex;justify-content:space-between"><span>Выполнено</span><span class="ca-num">'+Math.round(a*100/b)+'%</span></div><div class="ca-bar"><i style="width:'+Math.round(a*100/b)+'%"></i></div></div>':''}
function statsBlock(c){var x=cStats(c),coach=ui.role==='coach';
  return group('Статистика<span class="ca-ghs">За всё время</span>',tiles([tile(x.s,coach?'Сессий проведено':'Сессий пройдено'),tile(hrs(x.min),'Часов сессий'),tile(ofN(x.gd,x.g),'Больших целей достигнуто'),tile(ofN(x.td,x.t),W('Заданий','Задач')+' выполнено')]),
    '')}
function statsView(){
  var x=coachTotals(),body='<div style="height:12px"></div>';
  body+=group('Сессии',tiles([tile(x.s,'Проведено'),tile(hrs(x.min),'Часов'),tile(x.ns,'Неявок'),tile(liveCl().length,'Клиентов'+(archCl().length?' · '+archCl().length+' в архиве':''))]),'За всё время, включая клиентов в архиве. Неявки в проведённые не входят.');
  body+=group(W('Задания','Задачи'),tiles([tile(x.ct,'Выдано вами'),tile(ofN(x.ctd,x.ct),'Выполнили клиенты')])+pbar(x.ctd,x.ct)+'<div class="ca-row"><span class="ca-grow">Клиенты поставили себе сами</span><span class="ca-val">'+x.own+'</span></div><div class="ca-row"><span class="ca-grow">Ваши реакции на выполненные</span><span class="ca-val">'+x.rx+'</span></div>','Удалённые '+W('задания','задачи')+' не считаются.');
  body+=group('Большие цели',tiles([tile(x.g,'Поставлено'),tile(x.gd,psy()?'Завершено':'Достигнуто')]));
  var l=S.clients.slice().map(function(c){return {c:c,x:cStats(c)}}).sort(function(a,b){return b.x.s-a.x.s||(a.c.name<b.c.name?-1:1)});
  body+=group('По клиентам',l.map(function(u){return '<button class="ca-row" data-act="open-client" data-c="'+u.c.id+'">'+cAva(u.c,36)+'<div class="ca-grow" style="min-width:0"><div class="ca-head">'+esc(u.c.name)+(u.c.archived?' <span class="ca-tag">Архив</span>':'')+'</div><div class="ca-sub">'+u.x.s+' '+plural(u.x.s,'сессия','сессии','сессий')+' · '+hrs(u.x.min)+' ч'+(u.x.t?' · '+W('задания','задачи')+' '+u.x.td+' из '+u.x.t:'')+(u.x.g?' · цели '+u.x.gd+' из '+u.x.g:'')+'</div></div>'+ic.chev+'</button>'}).join(''),'Сверху те, с кем проведено больше сессий.');
  return {title:'Статистика',left:backBtn,body:body};
}
function allClients(){
  var srt=ui.csort||'recent',list=srt==='abc'?liveCl().sort(function(a,b){return a.name<b.name?-1:1}):rankedClients();
  var body='<div style="height:8px"></div><div class="ca-nsearch">'+svgc(ic.search,'ca-ico-s')+'<input class="ca-input" type="search" data-input="csearch" placeholder="Поиск по имени" value="'+esc(ui.cq||'')+'" autocomplete="off"></div>';
  body+='<div class="ca-nfilter">'+seg('csort',srt,[['recent','По последней сессии'],['abc','По алфавиту']])+'</div>';
  body+=group('',list.map(function(c){return clientRow(c)}).join('')+'<button class="ca-row ca-accent" data-act="add-client"><span style="width:22px">'+ic.plus+'</span>Добавить клиента</button>','Смахните клиента влево, чтобы убрать его в архив.');
  body+='<div class="ca-empty ca-nnone" style="display:none">'+ic.search+'<b>Никого не нашлось</b>Проверьте, как написано имя.</div>';
  var na=archCl().length;if(na)body+=group('','<button class="ca-row ca-accent" data-act="open-arch"><span style="width:22px">'+ic.box+'</span><div class="ca-grow">Архив</div><span class="ca-val">'+na+'</span>'+ic.chev+'</button>');
  return {title:'Все клиенты · '+liveCl().length,left:backBtn,right:'<button class="ca-btn-nav" data-act="add-client" aria-label="Добавить клиента">'+ic.plus+'</button>',body:body};
}
function allSess(){var r=[];S.clients.forEach(function(c){c.sessions.forEach(function(s){r.push({c:c,s:s,date:s.date})})});return r.sort(byDate)}
function sessKind(s){var x=st(s);if(x==='cancelled'||x==='declined')return 'canc';return endOf(s)<=now()?(x==='confirmed'?'past':'canc'):'fut'}
function sessFlags(u){var s=u.s,f='';
  if(s.note||s.noteT||(s.sn&&s.sn.sentAt)||S.notes.some(function(n){return n.sid===s.id&&n.by==='coach'&&String(n.text||n.title||'').trim()}))f+='<span class="ca-flag" title="Есть заметки">'+ic.note+'</span>';
  if((s.cs&&s.cs.sentAt)||pnShared(s.id).length)f+='<span class="ca-flag cl" title="Есть заметка клиента">'+ic.person+'</span>';
  return f}
function sessTag(s){var x=st(s);
  if(s.noshow)return '<span class="ca-tag busy">Неявка</span>';
  if(x==='cancelled')return '<span class="ca-tag '+(s.late?'busy':'decl')+'">'+(s.cby==='coach'?'Отменили вы':s.late?'Поздняя отмена':'Отменена')+'</span>';
  if(x==='declined')return '<span class="ca-tag decl">'+(s.declinedBy==='client'?'Отклонил клиент':'Отклонена')+'</span>';
  if(x==='pending')return endOf(s)<=now()?'<span class="ca-tag decl">Не подтверждена</span>':statusTag(s);
  if(x==='confirmed'&&endOf(s)>now()&&new Date(s.date)<=now())return '<span class="ca-tag acc">Идёт</span>';
  return ''}
function sessRow(u){var s=u.s;return '<button class="ca-row ca-nrow" data-act="open-note" data-c="'+u.c.id+'" data-s="'+s.id+'" data-q="'+esc((u.c.name+' '+(s.note||'')).toLowerCase())+'">'+cAva(u.c,36)+'<div class="ca-grow" style="min-width:0"><div class="ca-head">'+esc(u.c.name)+'</div><div class="ca-sub">'+FD.format(new Date(s.date))+', '+range(s.date,s.dur)+' · '+fmtDur(s.dur||60)+'</div></div>'+sessFlags(u)+sessTag(s)+ic.chev+'</button>'}
function allSessions(){
  var f=ui.sf||'past',fc=ui.sfc||'',list=allSess().filter(function(u){return sessKind(u.s)===f&&(!fc||u.c.id===fc)});
  if(f!=='fut')list.reverse();
  var body='<div style="height:8px"></div><div class="ca-nfilter">'+seg('sfilter',f,[['past','Прошедшие'],['fut','Будущие'],['canc','Отменённые']])+'</div>';
  body+='<div class="ca-nsearch">'+svgc(ic.search,'ca-ico-s')+'<input class="ca-input" type="search" data-input="ssearch" placeholder="Поиск по клиенту или заметке" value="'+esc(ui.sq||'')+'" autocomplete="off"></div>';
  body+='<div class="ca-nfilter"><select class="ca-tin ca-sel" data-input="sfc"><option value="">Все клиенты</option>'+S.clients.slice().sort(function(a,b){return a.name<b.name?-1:1}).map(function(c){return '<option value="'+c.id+'"'+(c.id===fc?' selected':'')+'>'+esc(c.name)+'</option>'}).join('')+'</select></div>';
  if(!list.length)body+='<div class="ca-empty">'+ic.cal+'<b>'+(f==='past'?'Проведённых сессий нет':f==='fut'?'Будущих сессий нет':'Отменённых сессий нет')+'</b>'+(fc?'Попробуйте выбрать «Все клиенты».':'')+'</div>';
  else{var groups=[],cur=null;list.forEach(function(u){var m=cap(FM.format(new Date(u.date)).replace(' г.',''));if(!cur||cur.m!==m){cur={m:m,r:[]};groups.push(cur)}cur.r.push(u)});
    groups.forEach(function(g){body+=group(g.m+' · '+g.r.length,g.r.map(sessRow).join(''))})}
  body+='<div class="ca-empty ca-nnone" style="display:none">'+ic.search+'<b>Ничего не нашлось</b>Попробуйте другое слово.</div>';
  body+='<p class="ca-gf" style="margin:-8px 16px 0">'+svgc(ic.note,'ca-ico-s')+'есть ваши заметки, '+svgc(ic.person,'ca-ico-s')+'клиент поделился заметкой. Поздняя отмена: меньше чем за 24 часа до начала. Неявку отмечают в карточке прошедшей сессии.</p>';
  return {title:'Все сессии',left:backBtn,body:body};
}
function calSettings(){
  var st0=S.settings,body='<div style="height:12px"></div>',w=week();
  var ol=offList();if(ol.length)body+=group('','<button class="ca-row" data-act="open-offwork"><span class="ca-orange" style="width:22px;margin:0">'+ic.warn+'</span><div class="ca-grow">Сессии в нерабочее время<div class="ca-sub">Перенести, отменить или оставить</div></div><span class="ca-val">'+ol.length+'</span>'+ic.chev+'</button>');
  body+=group('Рабочая неделя',w.map(function(r){return '<div class="ca-row"><div class="ca-grow ca-tap" data-act="edit-rule" data-r="'+r.id+'" role="button"><div>'+daysLabel(r.days)+'</div><div class="ca-sub">'+ruleSub(r)+'</div></div><button class="ca-ib" data-act="rule-del-ask" data-r="'+r.id+'" aria-label="Убрать из шаблона">'+ic.trash+'</button><span class="ca-tap" data-act="edit-rule" data-r="'+r.id+'" role="button">'+ic.chev+'</span></div>'}).join('')+
    (w.length?'':'<div class="ca-row ca-sub" style="margin:0">Шаблон пока пустой. Выберите готовый вариант или добавьте свои дни.</div>')+
    '<button class="ca-row ca-accent" data-act="add-rule"><span style="width:22px">'+ic.plus+'</span>Добавить дни и время</button>',
    'Шаблон действует каждую неделю, пока вы его не поменяете. Из него считаются свободные окна для записи клиентов. В одной карточке можно задать сразу несколько групп дней, например будни и субботу.');
  body+='<section class="ca-group"><h3 class="ca-gh">Быстро заполнить</h3><div class="ca-chips"><button class="ca-chip sm" data-act="preset" data-v="wd">Будни 10–20</button><button class="ca-chip sm" data-act="preset" data-v="all">Каждый день 10–20</button></div><p class="ca-gf">Заменит шаблон недели. Исключения на отдельные даты останутся.</p></section>';
  body+=group('Сессия',
    '<div class="ca-row"><div class="ca-grow">Длительность <div class="ca-sub">'+fmtDur(st0.duration)+'</div></div>'+stepper('dur',st0.duration,30,240)+'</div>'+
    '<div class="ca-row"><div class="ca-grow">Перерыв между сессиями <div class="ca-sub">'+(st0.buffer?fmtDur(st0.buffer):'Без перерыва')+'</div></div>'+stepper('buf',st0.buffer,0,60)+'</div>'+
    '<div class="ca-row" id="ca-maxm"><div class="ca-grow">Не больше сессий в день <div class="ca-sub">'+(maxM()?fmtDur(maxM()):'Без лимита')+'</div></div>'+stepper('maxm',maxM(),0,720)+'</div>',
    'Клиент выбирает начало с шагом 30 минут, а вы подтверждаете запись. Приложение само проверяет, что вся сессия помещается в рабочее время и не пересекается с занятым. Когда записей в день набралось на лимит, клиенты этот день больше не видят свободным. Сами вы можете вписать сессию и сверх лимита.');
  var t0=todayKey(),ex=S.days.filter(function(d){return d.key>=t0&&isExc(d)}).sort(function(a,b){return a.key<b.key?-1:1});
  body+=group('Исключения',excGroups(ex).map(function(g){var d=g.d[0],one=g.d.length===1;return '<button class="ca-row" data-act="'+(one?'day-menu':'exc-range')+'" data-k="'+d.key+'" data-k2="'+g.d[g.d.length-1].key+'"><div class="ca-grow"><div>'+(one?cap(dayLabel(d.key)):periodLbl(d.key,g.d[g.d.length-1].key)+' · '+g.d.length+' '+plural(g.d.length,'день','дня','дней'))+'</div><div class="ca-sub">'+(d.off?'Выходной':'Другое время: '+d.from+'–'+d.to)+(function(){var n=offList().filter(function(u){var k=keyOf(new Date(u.s.date));return k>=d.key&&k<=g.d[g.d.length-1].key}).length;return n?' · <span class="ca-orange" style="margin:0">'+n+' '+plural(n,'сессия','сессии','сессий')+' не разобраны</span>':''})()+'</div></div>'+(d.off?'<span class="ca-tag busy">Выходной</span>':'<span class="ca-val">'+d.from+'–'+d.to+'</span>')+ic.chev+'</button>'}).join('')+
    '<button class="ca-row ca-accent" data-act="add-exc"><span style="width:22px">'+ic.plus+'</span>Выходной или другое время на даты</button>',
    'Отпуск, выходной или другие часы на день или на период «с … по …». Шаблон эти даты не трогает. Один день удобно ставить прямо в календаре: нажмите «Рабочее время» над шкалой дня.');
  return {title:'Настройки календаря',left:backBtn,body:body};
}
var FM=new Intl.DateTimeFormat('ru-RU',{month:'long',year:'numeric'}),FDL=new Intl.DateTimeFormat('ru-RU',{weekday:'long',day:'numeric',month:'long'});
var H0=7,H1=23,PX=56;
function cap(t){return t.charAt(0).toUpperCase()+t.slice(1)}
function addDays(k,n){var d=new Date(k+'T00:00');d.setDate(d.getDate()+n);return keyOf(d)}
function mondayOf(k){var d=new Date(k+'T00:00');d.setDate(d.getDate()-(d.getDay()+6)%7);return keyOf(d)}
function ty(min){return Math.max(0,Math.min((H1-H0)*PX,(min/60-H0)*PX))}
function coachCalendar(){
  if(S.loading)return {title:'Календарь',body:loadingBody()};
  var k=ui.calDay||(ui.calDay=todayKey()),mon=mondayOf(k),t0=todayKey(),i;
  var body='<div class="ca-calsticky"><div class="ca-calhead"><b>'+cap(FM.format(new Date(k+'T00:00')).replace(' г.',''))+'</b><span style="display:flex;gap:8px;align-items:center">'+(k!==t0?'<button class="ca-mini" data-act="cal-today">Сегодня</button>':'')+'<button class="ca-lbtn ca-gearb" style="margin-top:0" data-act="open-calset" aria-label="Настройки календаря">'+ic.gear+'</button><button class="ca-lbtn" style="margin-top:0" data-act="cal-new" aria-label="Новая сессия">'+ic.plus+'</button></span></div>';
  var wk='';for(i=0;i<7;i++){var dk=addDays(mon,i),dd=new Date(dk+'T00:00'),has=sessionsOn(dk).length>0,wo=!workOf(dk);
    wk+='<button class="ca-wd'+(wo?' off':'')+(dk===k?' on':'')+(dk===t0?' today':'')+'" data-act="cal-day" data-k="'+dk+'" aria-label="'+FDL.format(dd)+'"><small>'+FW.format(dd)+'</small><b>'+dd.getDate()+'</b><i class="'+(has?'dot':'')+'"></i></button>'}
  body+='<div class="ca-week" data-swipe="week"><button class="ca-wnav" data-act="cal-shift" data-v="-7" aria-label="Прошлая неделя">'+ic.back+'</button>'+wk+'<button class="ca-wnav" data-act="cal-shift" data-v="7" aria-label="Следующая неделя" style="transform:scaleX(-1)">'+ic.back+'</button></div>';
  var day=workOf(k),ses=sessionsOn(k),n=ses.length,dx=dayBy(k);
  if(ui.nd)return {title:'Календарь',body:body+'</div>'+ndAgenda(k,day,ses,dx)};
  body+='<div class="ca-dayl"><div class="ca-grow" style="min-width:0">'+cap(FDL.format(new Date(k+'T00:00')))+' · '+(n?n+' '+plural(n,'сессия','сессии','сессий'):'сессий нет')+(maxM()&&day&&dayLoad(k)>=maxM()?' · <span class="ca-orange" style="margin:0">лимит набран</span>':'')+'</div><button class="ca-mini ca-wtb'+(isExc(dx)?' exc':'')+'" data-act="day-menu" data-k="'+k+'">'+svgc(ic.clock,'ca-ico-s')+(day?day.from+'–'+day.to:'Выходной')+'</button></div></div>';
  var tl='';
  if(day){tl+='<div class="ca-work" style="top:'+ty(toMin(day.from))+'px;height:'+(ty(toMin(day.to))-ty(toMin(day.from)))+'px"></div>';
    day.busy.forEach(function(b){tl+='<button class="ca-busy'+(b.brk?' brk':'')+'" data-act="busy-menu" data-k="'+k+'" data-b="'+b.id+'" style="top:'+ty(toMin(b.from))+'px;height:'+(ty(toMin(b.to))-ty(toMin(b.from)))+'px">'+(b.brk?'Перерыв ':'Занято ')+b.from+'–'+b.to+'</button>'})}
  for(i=H0;i<H1;i++)tl+='<div class="ca-hr" style="top:'+(i-H0)*PX+'px"><span>'+pad(i)+':00</span></div>';
  ses.forEach(function(x){var p=st(x.s)==='pending',h=Math.max(26,ty(x.start+x.dur)-ty(x.start)-2);
    tl+='<button class="ca-ev'+(p?' pend':'')+'" data-act="open-client" data-c="'+x.c.id+'" style="top:'+(ty(x.start)+1)+'px;height:'+h+'px"><b>'+esc(x.c.name)+'</b><span>'+fromMin(x.start)+'–'+fromMin(x.start+x.dur)+(fmtOf(x.s)==='offline'?' · '+fmtLbl(x.s,1):'')+(p?(waitsClient(x.s)?' · ждёт клиента':' · ждёт подтверждения'):'')+'</span></button>'});
  if(k===t0){var nm=new Date().getHours()*60+new Date().getMinutes();if(nm>=H0*60&&nm<=H1*60)tl+='<div class="ca-nowl" style="top:'+ty(nm)+'px"></div>'}
  body+='<div class="ca-tl" data-swipe="day" style="height:'+((H1-H0)*PX+10)+'px">'+tl+'</div>';
  body+='<p class="ca-gf" style="margin:8px 16px 0">Белое поле: рабочее время. Пунктир: запись ждёт подтверждения. Нажмите на свободное время, чтобы записать клиента. Смахните влево или вправо, чтобы сменить день. Часы над шкалой меняют рабочее время этого дня, шестерёнка открывает шаблон недели.</p>';
  return {title:'Календарь',body:body};
}
/* v29: день в календаре коуча списком, как в iOS: сессии, свободные окна, занятое время */
function ndAgenda(k,day,ses,dx){var t0=todayKey(),past=k<t0,items=[],load=dayLoad(k),full=!!(maxM()&&day&&load>=maxM()),n=new Date();
  ses.forEach(function(x){items.push({a:x.start,b:x.start+x.dur,x:x})});
  if(day)day.busy.forEach(function(b){if(!(past&&b.brk))items.push({a:toMin(b.from),b:toMin(b.to),busy:b})});
  if(day&&!past&&!full){var lo=toMin(day.from),hi=toMin(day.to),cur=lo;if(k===t0)cur=Math.max(lo,Math.ceil((n.getHours()*60+n.getMinutes())/30)*30);
    var occ=items.map(function(i){return [i.a,i.b]}).sort(function(a,b){return a[0]-b[0]});
    occ.forEach(function(o){if(o[0]-cur>=30)items.push({a:cur,b:o[0],free:1});cur=Math.max(cur,o[1])});if(hi-cur>=30)items.push({a:cur,b:hi,free:1})}
  items.sort(function(a,b){return a.a-b.a||(a.free?1:0)-(b.free?1:0)});
  var tm=function(a,b){return '<span class="ca-agt"><b>'+fromMin(a)+'</b><small>'+fromMin(b)+'</small></span>'};
  var rows=items.map(function(i){
    if(i.x){var s=i.x.s,p=st(s)==='pending';return '<button class="ca-row ca-agr" data-act="open-note" data-c="'+i.x.c.id+'" data-s="'+s.id+'">'+tm(i.a,i.b)+'<div class="ca-grow"><div class="ca-head">'+esc(i.x.c.name)+'</div><div class="ca-sub">'+fmtLbl(s)+(p?' <span class="ca-tag pend">'+(waitsClient(s)?'Ждёт клиента':'Ждёт подтверждения')+'</span>':'')+(isPast(s)&&s.noshow?' <span class="ca-tag busy">Неявка</span>':'')+'</div></div>'+ic.chev+'</button>'}
    if(i.free)return '<button class="ca-row ca-agr" data-act="tl-tap" data-t="'+i.a+'">'+tm(i.a,i.b)+'<div class="ca-grow ca-accent">Свободно</div><span class="ca-accent">'+ic.plus+'</span></button>';
    return '<button class="ca-row ca-agr" data-act="busy-menu" data-k="'+k+'" data-b="'+i.busy.id+'">'+tm(i.a,i.b)+'<div class="ca-grow ca-sub" style="margin:0">'+(i.busy.brk?'Перерыв':'Занято')+'</div>'+(past?'':'<span class="ca-sub" style="margin:0">'+ic.more+'</span>')+'</button>'}).join('');
  var sub=[day?day.from+'–'+day.to:'выходной'];if(isExc(dx))sub.push('своё время');if(load)sub.push('сессий на '+fmtDur(load));
  var h='<div class="ca-agh"><div class="ca-grow"><div class="ca-ndwhen">'+cap(FDL.format(new Date(k+'T00:00')))+'</div><div class="ca-sub">'+cap(sub.join(' · '))+'</div></div>'+(past?'':'<button class="ca-btn-nav" data-act="day-menu" data-k="'+k+'" aria-label="Настроить день">'+ic.more+'</button>')+'</div>';
  if(full&&!past)h+=group('','<div class="ca-row ca-sub" style="margin:0">Лимит '+fmtDur(maxM())+' набран. Клиенты не могут записаться, вы можете.</div>');
  if(rows)h+=group('',rows,'',null,'ca-agenda');
  if(!day)h+=group('','<div class="ca-empty" style="padding:24px 16px"><b>Выходной</b>'+(past?'':'Клиенты не могут записаться на этот день')+'</div>');
  else if(!rows||(!past&&!full&&!items.some(function(i){return i.free})))h+=group('','<div class="ca-row ca-sub" style="margin:0">'+(past?'Сессий не было':'Свободных окон больше нет')+'</div>');
  if(!past)h+='<div style="margin:0 16px 24px"><button class="ca-ndbook" data-act="cal-new">'+ic.plus+'Записать на другое время</button></div>';
  return '<div data-swipe="day">'+h+'</div>'}
function calTarget(){var k=ui.calDay,day=workOf(k),ses=sessionsOn(k),m=ses.length?ses[0].start:day?toMin(day.from):9*60;return ty(Math.max(H0*60,m-60))}
/* goals and tasks after sessions (v10) */
var REFL_PH='Что помогло достичь цели? Что мешало? Что возьмёте с собой дальше?';
var GST={active:'В работе',done:'Достигнута',paused:'Отложена'};
var PGST={active:'В работе',done:'Завершён',paused:'В работе'};
function gstName(s){return (psy()?PGST:GST)[s]}
function gStatus(g){var s=GST[g.status]?g.status:'active';return s==='paused'&&psy()?'active':s} /* v69: a request is either in work or finished */
function gTag(g){var s=gStatus(g);return '<span class="ca-tag '+(s==='done'?'ok':s==='active'?'acc':'')+'">'+gstName(s)+'</span>'}
/* «Задания» read as «Задачи» for a coach and the coach's clients (Volodya, 30.12); a psychologist keeps «задания». W(psychologist, coach) */
function W(p,c){return psy()?p:c}
function goalOf(c,id){return id?find(c.goals,id):null}
function archGoals(c){return c.goals.filter(function(g){return g.arch}).sort(function(a,b){return String(b.arch).localeCompare(String(a.arch))})}
function goalsSorted(c,keep){var o={active:0,paused:1,done:2};return c.goals.filter(function(g){return !g.arch||g.id===keep}).sort(function(a,b){return (o[gStatus(a)]-o[gStatus(b)])||((a.ord||0)-(b.ord||0))})}
function activeGoals(c){return c.goals.filter(function(g){return !g.arch&&gStatus(g)==='active'})}
function goalCheck(c,g){if(psy())return '';var on=gStatus(g)==='done';return '<button class="ca-check ca-gcheck '+(on?'on':'')+'" data-act="goal-done" data-c="'+c.id+'" data-g="'+g.id+'" data-t="'+g.id+'" aria-label="'+(on?'Снять отметку «достигнута»':'Цель достигнута')+'">'+(on?ic.on:ic.off)+'</button>'}
/* v70 (COACH-205, 206): text, deadline and the goal of a task are edited by both sides, the newer edit wins (editAt; schema v21).
   prevT = the specialist's words before the client changed them */
function edited(x,ti){var t=Date.now(),p=x.editAt?new Date(x.editAt).getTime()+1:0;
  if(ti!=null&&ti!==x.title){if(ui.role==='client'&&x.by!=='client'){if(x.editBy!=='client'||!x.prevT)x.prevT=x.title;if(x.prevT===ti)x.prevT=''}x.title=ti}
  x.editAt=new Date(Math.max(t,p)).toISOString();if(ui.role!=='client')x.prevT='';x.editBy=ui.role==='client'?'client':'coach'}
function editNote(c,x){if(x.editBy!=='client'||x.by==='client'||!x.editAt)return '';
  return '<div class="ca-row"><div class="ca-grow"><div class="ca-sub" style="margin:0">'+(ui.role==='coach'?'Клиент изменил ':'Вы изменили ')+fmtWhen(x.editAt)+'</div>'+(x.prevT?'<div class="ca-sub">Было: «'+esc(x.prevT)+'»</div>':'')+'</div></div>'}
function editBtn(act,txt,ga){return '<button class="ca-row ca-accent" data-act="'+act+'"'+ga+'><span style="width:22px">'+ic.pen+'</span><div class="ca-grow">'+txt+'</div></button>'}
function setGoalStatus(c,g,v){if(gStatus(g)===v)return;g.status=v;g.doneAt=v==='done'?isoNow():null;g.statusAt=isoNow();g.statusBy=ui.role;put('goal',g,c)}
function goalDone(c,g,v){
  if(!v){setGoalStatus(c,g,gStatus(g)==='done'?'active':gStatus(g));toast('Цель снова в работе');return}
  setGoalStatus(c,g,'done');ui.pop=g.id;
  if(ui.role==='client')ui.sheet={type:'refl',c:c.id,g:g.id};
  render();if(ui.role==='coach')toast('Цель достигнута. Клиент увидит это у себя');
  if(!reduced())setTimeout(function(){var ov=document.querySelector('#ca-app .ca-sheet');if(!ov)celebrate('Цель достигнута!','«'+esc(g.title)+'»')},ui.role==='client'?0:300)}
function archRow(c){var n=archGoals(c).length;return n?'<button class="ca-row" data-act="open-garch" data-c="'+c.id+'"><span class="ca-sub" style="width:22px;margin:0">'+svgc(ic.box,'ca-ico')+'</span><div class="ca-grow">Архив целей</div><span class="ca-val">'+n+'</span>'+ic.chev+'</button>':''}
function garchView(cid){var c=cl(cid);if(!c)return {title:'',left:backBtn,body:''};var l=archGoals(c);
  var rows=l.map(function(g){return '<div class="ca-row" style="align-items:flex-start"><div class="ca-grow ca-tap" style="min-width:0" data-act="open-goal" data-c="'+c.id+'" data-g="'+g.id+'" role="button"><div>'+esc(g.title)+'</div><div class="ca-sub">В архиве с '+fmtDay(g.arch)+(g.archBy&&g.archBy!==ui.role?(g.archBy==='coach'?' · убрал коуч':' · убрал клиент'):'')+(gTasks(c,g).length?' · '+W('заданий','задач')+': '+gTasks(c,g).length:'')+'</div></div><button class="ca-mini pri" data-act="unarch-goal" data-c="'+c.id+'" data-g="'+g.id+'">Вернуть</button></div>'}).join('');
  return {title:'Архив целей',left:backBtn,body:'<div style="height:12px"></div>'+(l.length?group(ui.role==='coach'?esc(c.name):'',rows,'Цель в архиве не видна в списках, её оценки и '+W('задания','задачи')+' сохраняются. Вернуть цель могут и клиент, и коуч.'):'<div class="ca-empty">'+svgc(ic.box,'')+'<b>Архив пуст</b>Сюда попадают удалённые клиентом большие цели.</div>')}}
function gTasks(c,g){return c.tasks.filter(function(t){return t.goal===g.id})}
function lastMark(g){var m=g.marks||[];return m.length?m[m.length-1]:null}
function fmtDL(k){return FSD.format(new Date(k+'T00:00')).replace('.','')}
function dlHtml(k,done){if(!k)return '';var over=!done&&k<todayKey();return '<span class="'+(over?'ca-red':'')+'">'+(over?'просрочено, ':'до ')+fmtDL(k)+'</span>'}
function pastSessions(c){return c.sessions.filter(isPast).sort(byDate)}
function sessLbl(c,sid){var s=sid&&find(c.sessions,sid);return s?'после сессии '+fmtDay(s.date):'до первой сессии'}
function sidFor(c,ms){var l=pastSessions(c).filter(function(s){return endOf(s)<=ms});return l.length?l[l.length-1].id:null}
function curTasks(c){var l=lastPast(c);return c.tasks.filter(function(t){return !t.done||!l||t.sid===l.id})}
/* v74 (COACH-208): all words of the 0–10 scale of a request in one place. Neutral wording until psychologists confirm it; before: «Насколько беспокоит» */
var SCALE_W={title:'Влияние на жизнь',was:'Влияние на жизнь: ',row:'влияние ',askCo:'Насколько это сейчас влияет на жизнь клиента?',ask:'Насколько это сейчас влияет на вашу жизнь?',lo:'0 совсем не влияет',hi:'10 очень сильно',tap:'Нажмите на запрос, чтобы отметить, насколько он сейчас влияет на вашу жизнь.'};
/* v62 (P-5, COACH-199): homework templates of a psychologist; «Вести дневник N дней» ticks its steps by diary days */
var PSY_TPL=[{t:'Вести дневник самонаблюдения',dn:7},{t:'Дыхание 4-7-8: два раза в день по 4 цикла'},{t:'Ловить автоматические мысли: записать 3 ситуации и мысль в каждой'},{t:'Каждый день одно приятное дело, отметить настроение до и после'},{t:'Прогулка 20 минут без телефона, замечать, что вокруг'}];
/* v74 (COACH-214): the specialist's own templates = private note tk-tpl (clients never get kind «note»). null = the defaults: five for a psychologist, none for a coach.
   dn = the template makes «День N» steps that the diary ticks */
var TPL_MAX=30;
function tplGet(){return Array.isArray(S.tpls)?S.tpls:psy()?PSY_TPL.map(function(x,i){return Object.assign({id:'d'+i},x)}):[]}
function tplEdit(fn){var l=JSON.parse(JSON.stringify(tplGet()));S.tpls=fn(l)||l;}
function tplAdd(t){t=String(t||'').replace(/\s+/g,' ').trim().slice(0,300);var l=tplGet();if(!t)return '';if(l.some(function(x){return x.t.toLowerCase()===t.toLowerCase()}))return 'Такой шаблон уже есть';if(l.length>=TPL_MAX)return 'Не больше '+TPL_MAX+' шаблонов';
  tplEdit(function(x){x.push({id:'u'+uid(),t:t})});put('tpls');return ''}
function tplView(){var l=tplGet(),body='<div style="height:12px"></div>';
  body+=group('Шаблоны',l.map(function(x){return '<div class="ca-row"><div class="ca-grow" style="min-width:0"><textarea class="ca-input ca-ckt" rows="'+Math.ceil(x.t.length/28)+'" data-input="tpl-t" data-v="'+x.id+'" maxlength="300" aria-label="Шаблон">'+esc(x.t)+'</textarea>'+(x.dn?'<div class="ca-sub">Шаги по дням дневника, обычно '+x.dn+'</div>':'')+'</div><button class="ca-icobtn" data-act="tpl-del" data-v="'+x.id+'" aria-label="Удалить шаблон">'+ic.trash+'</button></div>'}).join('')+
    (l.length?'':'<div class="ca-row ca-sub" style="margin:0">Шаблонов пока нет. '+W('Добавьте задание, которое даёте часто','Добавьте задачу, которую даёте часто')+'.</div>')+
    '<div class="ca-row"><input class="ca-input" id="ca-new-tpl" maxlength="300" placeholder="Новый шаблон" data-enter="tpl-add" autocomplete="off"><button class="ca-link" data-act="tpl-add">Добавить</button></div>'+
    (psy()&&Array.isArray(S.tpls)?'<button class="ca-row ca-accent" data-act="tpl-reset"><div class="ca-grow">Вернуть готовые шаблоны</div></button>':''),
    'Нажмите на шаблон, чтобы изменить текст. Шаблоны видите только вы, уже выданные '+W('задания','задачи')+' не поменяются.',null,'ca-ndkeepf');
  return {title:'Шаблоны '+W('заданий','задач'),left:backBtn,body:body}}
function diaryDays(c,from){var d={};(c.diary||[]).forEach(function(e){if(e.day>=from&&dyHas(e))d[e.day]=1});
  (c.obs||[]).forEach(function(o){if(o.day>=from&&OBF.some(function(f){return String(o[f[0]]||'').trim()}))d[o.day]=1});return Object.keys(d).length}
function diarySync(c){if(!c||ui.role!=='client')return;c.tasks.forEach(function(t){if(!t.dn||t.deleted||!(t.steps||[]).length)return;
  var k=diaryDays(c,t.dfrom||'0000'),ch=false;t.steps=t.steps.map(function(x,i){var v=i<k;if(!!x.done!==v){ch=true;return Object.assign({},x,{done:v})}return x});
  if(!ch)return;t.stepsAt=isoNow();var all=stepsDone(t)===t.steps.length;if(all&&!t.done)setDone(c,t,true,true);else if(!all&&t.done)setDone(c,t,false,true);put('task',t,c)})}
function addStep(c,t,v){t.steps=(t.steps||[]).concat([{id:uid(),t:v,done:false,by:ui.role==='client'?'client':'coach'}]);t.stepsAt=isoNow();if(t.done)setDone(c,t,false,true);put('task',t,c)}
function stepsDone(t){return (t.steps||[]).filter(function(x){return x.done}).length}
function stepsPct(t){var n=(t.steps||[]).length;return n?Math.round(stepsDone(t)*100/n):0}
function isOpenT(t){var k=ui.keep&&ui.keep[t.id];return k!==undefined?k:!t.done}
function sessTime(c,sid){var s=sid&&find(c.sessions,sid);return s?new Date(s.date).getTime():-1}
function bySess(c,l){var by={},order=[];l.forEach(function(t){var k=t.sid&&find(c.sessions,t.sid)?t.sid:'';if(!by[k]){by[k]=[];order.push(k)}by[k].push(t)});
  order.sort(function(a,b){return sessTime(c,b)-sessTime(c,a)});return order.map(function(k){return {sid:k,title:cap(sessLbl(c,k)),list:by[k]}})}
function recentDone(c,n){return c.tasks.filter(function(t){return !isOpenT(t)}).sort(function(a,b){return String(b.doneAt||'').localeCompare(String(a.doneAt||''))||(b.ord||0)-(a.ord||0)}).slice(0,n)}
function stepTree(c,t){var ta=' data-c="'+c.id+'" data-t="'+t.id+'"',sl=t.steps||[],SN=4,open=ui.sx&&ui.sx[t.id],sh=sl;
  if(sl.length>SN&&!open){var un=sl.filter(function(x){return !x.done});sh=(un.length?un:sl).slice(0,3)}
  var more=sl.length-sh.length;
  return '<div class="ca-step ca-steph">Шаги · '+stepsDone(t)+' из '+sl.length+'</div>'+sh.map(function(x){return '<div class="ca-row ca-step"><button class="ca-check '+(x.done?'on':'')+'" data-act="step-tog"'+ta+' data-i="'+x.id+'" aria-label="Отметить шаг">'+(x.done?ic.on:ic.off)+'</button><div class="ca-grow'+(x.done?' ca-done':'')+'">'+esc(x.t)+'</div></div>'}).join('')+(more>0?'<button class="ca-step ca-more ca-accent" data-act="steps-more"'+ta+'>Показать все шаги ('+sl.length+')</button>':sl.length>SN&&open?'<button class="ca-step ca-more ca-accent" data-act="steps-more"'+ta+'>Свернуть шаги</button>':'')}
function sessPct(c,sid){var l=sessTasksOf(c,sid);return l.length?Math.round(l.filter(function(x){return x.done}).length*100/l.length):0}
function sessProg(c,sid){var l=sessTasksOf(c,sid),n=l.length;if(!n)return '';var d=l.filter(function(x){return x.done}).length,p=Math.round(d*100/n),f=ui.barFromS&&ui.barFromS[sid||'']!=null?ui.barFromS[sid||'']:p;
  return '<div class="ca-row ca-sprog'+(p===100?' full':'')+'"><div class="ca-prog-t"><span>'+(p===100?'Все '+W('задания','задачи')+' выполнены':'Выполнено '+d+' из '+n)+'</span><b>'+p+'%</b></div><div class="ca-bar ca-pbar"><i style="width:'+f+'%" data-to="'+p+'"></i></div></div>'}
function tprog(t){var p=stepsPct(t);return '<div class="ca-tprog'+(p===100?' full':'')+'"><div class="ca-bar"><i style="width:'+p+'%"></i></div><span>'+p+'%</span></div>'}
function normC(c){
  if(!Array.isArray(c.fbs))c.fbs=[];if(!Array.isArray(c.diary))c.diary=[];if(!Array.isArray(c.obs))c.obs=[];
  (c.goals||[]).forEach(function(g){
    if(!g.status){g.status='active';var h=g.history||[],n=h.length;if(!g.marks)g.marks=h.map(function(v,i){return {at:new Date(Date.now()-(n-1-i)*7*864e5).toISOString(),v:Number(v)||1,by:'client'}})}
    if(!Array.isArray(g.marks))g.marks=[];delete g.score;delete g.history});
  (c.tasks||[]).concat(c.trash||[]).forEach(function(t){
    if(t.sid===undefined){var ms=t.ord>1e12?Math.min(t.ord,Date.now()):Date.now(),lp=lastPast(c);t.sid=sidFor(c,ms)||(lp&&lp.id)||null}
    if(!Array.isArray(t.steps))t.steps=[]});
}
function setDone(c,t,v,quiet){if(!!t.done===v)return;ui.keep=ui.keep||{};if(ui.keep[t.id]===undefined)ui.keep[t.id]=!t.done;ui.barFrom=pct(c);ui.barFromS=ui.barFromS||{};var k0=sKey(c,t);if(ui.barFromS[k0]==null)ui.barFromS[k0]=sessPct(c,k0);t.done=v;t.doneAt=isoNow();t.doneBy=v?ui.role:null;put('task',t,c);if(v){if(!quiet)ui.pop=t.id;if(!goalAsk(c,t))checkCele(c,t)}}
/* v69 (COACH-194): when the last task of a goal is done, ask; the goal never closes by itself */
function goalAsk(c,t){var g=t.goal&&find(c.goals,t.goal);if(!g||g.arch||gStatus(g)==='done'||(ui.role==='client'&&psy()))return false;
  if(gTasks(c,g).some(function(x){return !x.done}))return false;ui.sheet={type:'goalq',c:c.id,g:g.id};return true}
function markChart(m){
  var W=300,H=96,p=10,n=m.length,t0=new Date(m[0].at).getTime(),sp=(new Date(m[n-1].at).getTime()-t0)||1;
  function xp(i){return n===1?50:6+88*(new Date(m[i].at).getTime()-t0)/sp}
  var lo=psy()?0:1;function y(v){return H-p-(H-2*p)*(v-lo)/(10-lo)}
  var X=function(i){return xp(i)*W/100};
  var pts=m.map(function(o,i){return X(i).toFixed(1)+','+y(o.v).toFixed(1)}).join(' ');
  var g=[lo,(lo+10)/2,10].map(function(v){return '<line x1="0" x2="'+W+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="var(--sep)" stroke-width=".6" stroke-dasharray="'+(v===lo?'':'3 3')+'"/>'}).join('');
  var area=n>1?'<polygon points="'+X(0)+','+y(lo)+' '+pts+' '+X(n-1)+','+y(lo)+'" fill="var(--accent-soft)"/>':'';
  var dots=m.map(function(o,i){return '<circle cx="'+X(i)+'" cy="'+y(o.v)+'" r="'+(i===n-1?4.5:3)+'" fill="var(--accent)" vector-effect="non-scaling-stroke"/>'}).join('');
  var idx=[],last=-99;m.forEach(function(o,i){var x=xp(i);if(i===n-1&&idx.length&&x-last<16)idx.pop();if(x-last>=16||i===n-1){idx.push(i);last=x}});
  var lab=idx.map(function(i){return '<span class="ca-cxd" style="left:'+xp(i).toFixed(1)+'%">'+fmtDay(m[i].at)+'</span><span class="ca-cxv" style="left:'+xp(i).toFixed(1)+'%;top:'+(y(m[i].v)/H*96).toFixed(0)+'px">'+m[i].v+'</span>'}).join('');
  return '<div class="ca-chartw"><svg class="ca-chart" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none">'+g+area+(n>1?'<polyline points="'+pts+'" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>':'')+dots+'</svg>'+lab+'</div>';
}
function noGoal(c,t){var g=t.goal&&find(c.goals,t.goal);return !g||!!g.arch}
/* v75: goals, tasks and steps as one tree. Goal card → tasks → steps indented under the task's text (v80: no tint). What is open is remembered on the device;
   until the person folds something, the goal with the nearest task is open (chosen once per visit, so ticking does not fold it) */
var GT_KEY='coachapp-fold';
function gtColor(c,g){if(!g)return 'gcn';var l=c.goals.slice().sort(function(a,b){return (a.ord||0)-(b.ord||0)});return 'gc'+(l.indexOf(g)%4)}
function gtByDl(a,b){var x=a.deadline||'9999',y=b.deadline||'9999';return x<y?-1:x>y?1:(a.ord||0)-(b.ord||0)}
function gtNear(c){return c.tasks.filter(function(t){var g=goalOf(c,t.goal);return isOpenT(t)&&!t.done&&(noGoal(c,t)||gStatus(g)!=='done')}).sort(gtByDl)[0]||null}
function gtMem(){if(!ui.gtm)ui.gtm=lsGet(GT_KEY)||{};return ui.gtm}
function gtDef(c){ui.gtd=ui.gtd||{};if(!ui.gtd[c.id]){var t=gtNear(c),o={};if(t){o[noGoal(c,t)?'none-'+c.id:t.goal]=1;if((t.steps||[]).length)o[t.id]=1}ui.gtd[c.id]=o}return ui.gtd[c.id]}
function gtOpen(c,id){var m=gtMem()[id];return m===undefined?!!gtDef(c)[id]:!!m}
function gtIs(id,def){var m=gtMem()[id];return m===undefined?!!def:!!m}
function gtSet(ids,v){var m=gtMem();ids.forEach(function(id){delete m[id];m[id]=v?1:0});var k=Object.keys(m);if(k.length>400)k.slice(0,k.length-400).forEach(function(x){delete m[x]});lsSet(GT_KEY,m)}
function gtKeys(c){var ids=goalsSorted(c).filter(function(g){return gStatus(g)!=='done'}).map(function(g){return g.id});if(c.tasks.some(function(t){return noGoal(c,t)}))ids.push('none-'+c.id);return ids}
function gtTag(c,g,t){return '<button class="ca-sub ca-gtag '+gtColor(c,g)+'" data-act="gt-jump" data-c="'+c.id+'" data-g="'+g.id+'" data-t="'+t.id+'" aria-label="Показать '+esc(t.title)+' под целью '+esc(g.title)+'"><i></i>'+esc(g.title)+'</button>'}
function gtPlus(cls,cap0,act,at,lbl){return '<div class="ca-gtcap '+cls+'"><span>'+cap0+'</span><button data-act="'+act+'"'+at+' aria-label="'+lbl+'"><i>'+ic.plus+'</i></button></div>'}
function gtFold(id,open,cnt,what){return '<button class="ca-gtfold'+(open?' on':'')+'" data-act="gt-fold" data-i="'+id+'" data-v="'+(open?0:1)+'" aria-expanded="'+open+'" aria-label="'+(open?'Свернуть':'Развернуть')+': '+what+'"><span>'+cnt+'</span>'+ic.chev+'</button>'}
function gtSteps(c,t){var ta=' data-c="'+c.id+'" data-t="'+t.id+'"',sl=t.steps||[],SN=5,all=ui.sx&&ui.sx[t.id],sh=sl;
  if(sl.length>SN&&!all){var un=sl.filter(function(x){return !x.done});sh=(un.length?un:sl).slice(0,SN-1)}
  return '<div class="ca-gtsteps">'+gtPlus('',"Шаги",'new-step',ta,'Добавить шаг')+sh.map(function(x){return '<div class="ca-gts'+(x.done?' is-done':'')+'"><button class="ca-gtck'+(x.done?' on':'')+'" data-act="step-tog"'+ta+' data-i="'+x.id+'" aria-label="Отметить шаг">'+GTCK+'</button><div class="ca-grow">'+esc(x.t)+'</div></div>'}).join('')+
    (sh.length<sl.length?'<button class="ca-gtmore" data-act="steps-more"'+ta+'>Показать все шаги ('+sl.length+')</button>':sl.length>SN?'<button class="ca-gtmore" data-act="steps-more"'+ta+'>Свернуть шаги</button>':'')+'</div>'}
var GTCK='<span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>';
function gtTask(c,t,near,o){var coach=ui.role==='coach',fk=(o?o.k:'')+t.id,ta=' data-c="'+c.id+'" data-t="'+t.id+'"',n=(t.steps||[]).length,open=!t.done&&(o?gtIs(fk,n&&(o.st==='all'||o.st==='near'&&near&&near.id===t.id)):gtOpen(c,t.id)),sub=[],np=imgsOf(t.id).length;
  if(near&&near.id===t.id)sub.push('<b class="ca-gtnear">'+W('ближайшее','ближайшая')+'</b>');
  if(t.deadline)sub.push(dlHtml(t.deadline,t.done));
  if(t.by==='client')sub.push(coach?'от клиента':'добавили вы');if(np)sub.push(np+' фото');
  if(coach){if(t.comment)sub.push('«'+esc(t.comment)+'»');if(t.coachComment)sub.push('<span class="ca-accent">есть ваш комментарий</span>')}
  else{if(t.comment)sub.push('есть комментарий');if(t.coachComment)sub.push('<span class="ca-accent">коуч ответил</span>');if(t.done&&t.doneBy==='coach')sub.push('отметил коуч');if(t.done&&(t.rx||[]).length)sub.push('<span class="ca-accent">'+t.rx.join('')+' от коуча</span>')}
  var cheer=coach&&t.done?'<button class="ca-cheer'+((t.rx||[]).length?' on':'')+'" data-act="task-cheer"'+ta+' aria-label="Реакция 🎉">'+((t.rx||[]).length?t.rx.join(''):'🎉')+'</button>':'';
  return '<div class="ca-gtt'+(t.done?' is-done':'')+(ui.gthl===t.id?' ca-gthl':'')+'"><button class="ca-gtck'+(t.done?' on':'')+'" data-act="toggle"'+ta+' aria-label="Отметить">'+GTCK+'</button><div class="ca-gttx ca-tap" data-act="'+(coach?'open-ctask':'open-task')+'"'+ta+' role="button"><div class="ca-gtn">'+esc(t.title)+newTag(t.id)+'</div>'+(sub.length?'<div class="ca-sub">'+sub.join(' · ')+'</div>':'')+'</div>'+cheer+
    (t.done?'':gtFold(fk,open,n?stepsDone(t)+' из '+n:'шаги',esc(t.title)))+'</div>'+(open?gtSteps(c,t):'')}
function gtCard(c,g,near){var gid=g?g.id:'none-'+c.id,l=c.tasks.filter(function(t){return g?t.goal===g.id:noGoal(c,t)}),open=gtOpen(c,gid),at=' data-c="'+c.id+'" data-g="'+(g?g.id:'')+'"',sub=[],lm=g&&lastMark(g);
  var op=l.filter(isOpenT).sort(gtByDl),dn=l.filter(function(t){return !isOpenT(t)}).sort(function(a,b){return String(b.doneAt||'').localeCompare(String(a.doneAt||''))}),dc=l.filter(function(t){return t.done}).length,nx=op.filter(function(t){return !t.done})[0];
  if(g){sub.push(g.by!=='client'?'от коуча':ui.role==='client'?'добавили вы':'от клиента');if(lm)sub.push((psy()?SCALE_W.row:'оценка ')+lm.v+' из 10');if(g.deadline)sub.push(dlHtml(g.deadline))}
  var next=open?'':nx?'Дальше: '+esc(nx.title)+(nx.deadline?', '+dlHtml(nx.deadline):''):l.length?'Все '+W('задания','задачи')+' выполнены':'';
  var ck=g&&!psy()?'<button class="ca-gtck" data-act="goal-done"'+at+' data-t="'+g.id+'" aria-label="Цель достигнута">'+GTCK+'</button>':'<span class="ca-gtdot"><i></i></span>';
  var h='<div class="ca-gtg">'+ck+'<div class="ca-gttx ca-tap" '+(g?'data-act="open-goal"'+at:'data-act="gt-fold" data-i="'+gid+'" data-v="'+(open?0:1)+'"')+' role="button"><div class="ca-gtn">'+(g?esc(g.title)+newTag(g.id):'Без цели')+(g&&gStatus(g)==='paused'?' '+gTag(g):'')+'</div>'+(sub.length?'<div class="ca-sub">'+cap(sub.join(' · '))+'</div>':'')+(next?'<div class="ca-sub">'+next+'</div>':'')+'</div>'+gtFold(gid,open,l.length?dc+' из '+l.length:'',g?esc(g.title):'Без цели')+'</div>';
  if(open){var more=ui.gx&&ui.gx[gid];
    h+=gtPlus('',W('Домашние задания','Задачи'),'new-task',at,W('Добавить домашнее задание','Добавить задачу'))+op.map(function(t){return gtTask(c,t,near)}).join('')+
      (dn.length?'<button class="ca-gtmore" data-act="goal-more" data-g="'+gid+'">'+(more?'Скрыть выполненные':'Выполненные: '+dn.length)+'</button>'+(more?dn.map(function(t){return gtTask(c,t,near)}).join(''):''):'')}
  return '<section class="ca-group ca-gt '+gtColor(c,g)+'"><div class="ca-card">'+h+'</div></section>'}
/* v76: the same structure on every screen that shows only a part of the tasks (home, a session, all tasks, a goal page).
   o.k = prefix of the fold keys, so a screen folds on its own; o.st = whose steps are open (all, near, none); o.s = session for a new task; o.more = say how many open tasks are left out */
function gtPart(c,l,o){var by={},ord=[],near=l.filter(function(t){return !t.done}).sort(gtByDl)[0]||null;
  l.forEach(function(t){var k=noGoal(c,t)?'':t.goal;if(!by[k]){by[k]=[];ord.push(k)}by[k].push(t)});
  ord.sort(function(a,b){return !a?1:!b?-1:0});
  return ord.map(function(k){var g=k?goalOf(c,k):null,fk=o.k+(k||'none-'+c.id),open=gtIs(fk,true),dn=g&&gStatus(g)==='done',tl=by[k],all=g?gTasks(c,g):c.tasks.filter(function(t){return noGoal(c,t)}),
      left=o.more?all.filter(function(t){return isOpenT(t)&&tl.indexOf(t)<0}).length:0,cn=o.more?all:tl,at=' data-c="'+c.id+'" data-g="'+k+'"';
    var ck=g&&!psy()?'<button class="ca-gtck'+(dn?' on':'')+'" data-act="goal-done"'+at+' data-t="'+k+'" aria-label="'+(dn?'Снять отметку «достигнута»':'Цель достигнута')+'">'+GTCK+'</button>':'<span class="ca-gtdot"><i></i></span>';
    return '<section class="ca-group ca-gt '+gtColor(c,g)+'"><div class="ca-card"><div class="ca-gtg">'+ck+'<div class="ca-gttx ca-tap" '+(g?'data-act="open-goal"'+at:'data-act="gt-fold" data-i="'+fk+'" data-v="'+(open?0:1)+'"')+' role="button"><div class="ca-gtn">'+(g?esc(g.title)+newTag(g.id)+(gStatus(g)==='paused'?' '+gTag(g):''):'Без цели')+'</div></div>'+gtFold(fk,open,cn.filter(function(t){return t.done}).length+' из '+cn.length,g?esc(g.title):'Без цели')+'</div>'+
      (open?gtPlus('',W('Домашние задания','Задачи'),'new-task',at+(o.s?' data-s="'+o.s+'"':''),W('Добавить домашнее задание','Добавить задачу'))+gtRows(c,tl,near,o)+
        (left?'<button class="ca-gtmore" data-act="gt-jump" data-c="'+c.id+'" data-g="'+(k||'none-'+c.id)+'">Ещё открытых: '+left+'</button>':''):'')+'</div></section>'}).join('')}
function gtRows(c,l,near,o){return l.filter(isOpenT).sort(gtByDl).concat(l.filter(function(t){return !isOpenT(t)})).map(function(t){return gtTask(c,t,near,o)}).join('')}
function gtHead(t,sub){return '<div class="ca-gthead"><h3 class="ca-gh">'+t+'</h3>'+(sub?'<span class="ca-gtsum">'+sub+'</span>':'')+'</div>'}
function gtTree(c){var on=goalsSorted(c).filter(function(g){return gStatus(g)!=='done'}),ks=gtKeys(c),near=gtNear(c),no=c.tasks.some(function(t){return noGoal(c,t)}),shut=ks.some(function(k){return !gtOpen(c,k)});
  return (on.length||no?'<div class="ca-gthead"><h3 class="ca-gh">'+(on.length?'Большие цели':W('Домашние задания','Задачи'))+'</h3><button class="ca-ndlink" data-act="gt-all" data-c="'+c.id+'" data-v="'+(shut?1:0)+'">'+(shut?'Развернуть всё':'Свернуть всё')+'</button></div>':'')+
    on.map(function(g){return gtCard(c,g,near)}).join('')+(no?gtCard(c,null,near):'')+
    group('',gtPlus('big','Большая цель','new-goal',' data-c="'+c.id+'"','Добавить большую цель')+(no?'':gtPlus('big',W('Домашнее задание без цели','Задача без цели'),'new-task',' data-c="'+c.id+'"',W('Добавить домашнее задание','Добавить задачу'))))}
function goalRow(c,g,big){var tl=gTasks(c,g),d=tl.filter(function(t){return t.done}).length,lm=lastMark(g),sub=[g.by!=='client'?'от коуча':ui.role==='client'?'добавили вы':'от клиента'];
  if(tl.length)sub.push(W('Задания','Задачи')+': '+d+' из '+tl.length);if(lm)sub.push((psy()?SCALE_W.row:'оценка ')+lm.v+' из 10');if(g.deadline)sub.push(dlHtml(g.deadline,gStatus(g)==='done'));
  var dn=gStatus(g)==='done';if(dn&&g.doneAt)sub.splice(1,0,(psy()?'завершён ':'достигнута ')+fmtDay(g.doneAt));
  return '<div class="ca-row ca-goal ca-tap'+(dn?' is-done':'')+'" data-act="open-goal" data-c="'+c.id+'" data-g="'+g.id+'" role="button"><div class="ca-goalh">'+goalCheck(c,g)+'<span class="ca-grow'+(dn?' ca-done':'')+'">'+esc(g.title)+newTag(g.id)+'</span>'+(gStatus(g)==='paused'?gTag(g):'')+ic.chev+'</div>'+(sub.length?'<div class="ca-sub">'+cap(sub.join(' · '))+'</div>':'')+
    (tl.length&&!dn&&!psy()?'<div class="ca-bar"><i style="width:'+Math.round(d*100/tl.length)+'%"></i></div>':'')+(big&&(g.marks||[]).length>1?markChart(g.marks):'')+'</div>'}
function taskRow(c,t,o){o=o||{};var coach=ui.role==='coach',own=t.by==='client',sub=[],g=o.goal===false?null:goalOf(c,t.goal),ns=(t.steps||[]).length;
  if(o.sess)sub.push(cap(sessLbl(c,t.sid)));
  if(t.deadline)sub.push(dlHtml(t.deadline,t.done));
  var np=imgsOf(t.id).length;if(np)sub.push(np+' фото');
  if(coach){if(t.comment)sub.push('«'+esc(t.comment)+'»');if(t.coachComment)sub.push('<span class="ca-accent">есть ваш комментарий</span>')}
  else{if(t.comment)sub.push('есть комментарий');if(t.coachComment)sub.push('<span class="ca-accent">коуч ответил</span>');if(t.done&&t.doneBy==='coach')sub.push('отметил коуч');if(t.done&&(t.rx||[]).length)sub.push('<span class="ca-accent">'+t.rx.join('')+' от коуча</span>')}
  var cheer=coach&&t.done?'<button class="ca-cheer'+((t.rx||[]).length?' on':'')+'" data-act="task-cheer" data-c="'+c.id+'" data-t="'+t.id+'" aria-label="Реакция 🎉">'+((t.rx||[]).length?t.rx.join(''):'🎉')+'</button>':'';
  return '<div class="ca-row ca-tap" data-act="'+(coach?'open-ctask':'open-task')+'" data-c="'+c.id+'" data-t="'+t.id+'" role="button" style="align-items:flex-start"><button class="ca-check '+(t.done?'on':'')+'" data-act="toggle" data-c="'+c.id+'" data-t="'+t.id+'" aria-label="Отметить">'+(t.done?ic.on:ic.off)+'</button><div class="ca-grow" style="padding-top:3px;min-width:0"><div class="'+(t.done?'ca-done':'')+'">'+esc(t.title)+newTag(t.id)+'<span class="ca-role '+(own?'client':'coach')+' ca-self">'+(own?'от клиента':'от коуча')+'</span></div>'+(g?gtTag(c,g,t):'')+(sub.length?'<div class="ca-sub">'+cap(sub.join(' · '))+'</div>':'')+(ns?tprog(t):'')+'</div>'+cheer+ic.chev+'</div>'+(ns&&o.tree?stepTree(c,t):'')}
function addTaskBtn(c,extra){return '<button class="ca-row ca-accent" data-act="new-task" data-c="'+c.id+'"'+(extra||'')+'><span style="width:22px">'+ic.plus+'</span>'+(ui.role==='coach'?W('Добавить задание','Добавить задачу'):W('Добавить своё задание','Добавить свою задачу'))+'</button>'}
function allTasksBtn(c){return c.tasks.length?'<button class="ca-row ca-accent" data-act="open-tasks" data-c="'+c.id+'"><span style="width:22px">'+ic.check+'</span><div class="ca-grow">Все '+W('задания','задачи')+'</div><span class="ca-sub" style="margin:0">'+c.tasks.length+'</span>'+ic.chev+'</button>':''}
function curTasksBlock(c,foot){var op=c.tasks.filter(isOpenT),rd=recentDone(c,3),cur=curTasks(c),rows='';
  bySess(c,op).forEach(function(gr){rows+='<div class="ca-subh">'+gr.title+'</div>'+gr.list.map(function(t){return taskRow(c,t,{tree:true})}).join('')+sessProg(c,gr.sid)});
  if(!c.tasks.length)rows='<div class="ca-row ca-sub" style="margin:0">'+(ui.role==='coach'?W('Заданий','Задач')+' пока нет':'Коуч пока не добавил '+W('заданий','задач'))+'</div>';
  else if(!op.length)rows='<div class="ca-row ca-sub" style="margin:0">Все '+W('задания','задачи')+' выполнены</div>';
  if(rd.length)rows+='<div class="ca-subh">Недавно выполненные</div>'+rd.map(function(t){return taskRow(c,t,{sess:true})}).join('');
  rows+=addTaskBtn(c)+allTasksBtn(c)+trashRow(c);
  return '<section class="ca-group"><h3 class="ca-gh">'+W('Задания','Задачи')+'</h3><div class="ca-card">'+rows+'</div><p class="ca-gf">'+foot+'</p></section>'}
function sessTasks(c,s){var l=c.tasks.filter(function(t){return t.sid===s.id}),d=l.filter(function(t){return t.done}).length;
  var add=addTaskBtn(c,' data-s="'+s.id+'"'),h=W('Задания','Задачи')+' после сессии';
  if(!l.length)return group(h,'<div class="ca-row ca-sub" style="margin:0">'+W('Заданий','Задач')+' после этой сессии нет</div>'+add);
  return gtHead(h,d+' из '+l.length)+gtPart(c,l,{k:'s'+s.id+':',st:'all',s:s.id})+group('',sessProg(c,s.id)+add)}
function tasksPage(cid){
  var c=cl(cid);if(!c)return {title:'',left:backBtn,body:''};
  var body='<div style="height:12px"></div>';
  function byDl(a,b){var x=a.deadline||'9999',y=b.deadline||'9999';return x<y?-1:x>y?1:(a.ord||0)-(b.ord||0)}
  function byDn(a,b){return String(b.doneAt||'').localeCompare(String(a.doneAt||''))||(b.ord||0)-(a.ord||0)}
  if(!c.tasks.length)body+=group('','<div class="ca-row ca-sub" style="margin:0">'+W('Заданий','Задач')+' пока нет</div>');
  body+=group('',addTaskBtn(c));
  bySess(c,c.tasks).forEach(function(gr){var l=gr.list.slice().sort(byDn).sort(function(a,b){return isOpenT(a)&&isOpenT(b)?byDl(a,b):isOpenT(a)?-1:isOpenT(b)?1:0});
    body+=gtHead(gr.title,l.filter(function(t){return t.done}).length+' из '+l.length)+gtPart(c,l,{k:'a'+(gr.sid||'')+':',st:'none',s:gr.sid})+group('',sessProg(c,gr.sid))});
  var tr=trashRow(c);if(tr)body+=group('',tr);
  return {title:'Все '+W('задания','задачи'),left:backBtn,body:body};
}
function goalView(cid,gid){
  var c=cl(cid),g=c&&find(c.goals,gid);if(!g)return {title:'',left:backBtn,body:'<div class="ca-empty"><b>Цель не найдена</b></div>'};seeEv(function(e){return e.tid===gid});
  var coach=ui.role==='coach',s=gStatus(g),ga=' data-c="'+cid+'" data-g="'+gid+'"',body='<div style="height:12px"></div>';
  var head,dn=s==='done';
  if(g.arch)body+=group('','<div class="ca-row"><span class="ca-sub" style="margin:0">'+svgc(ic.box,'ca-ico')+'</span><div class="ca-grow">В архиве с '+fmtDay(g.arch)+'<div class="ca-sub">'+(g.archBy==='coach'?(coach?'Вы убрали':'Коуч убрал'):(coach?esc(first(c.name))+' убрал(а)':'Вы убрали'))+' цель из списков</div></div><button class="ca-mini pri" data-act="unarch-goal"'+ga+'>Вернуть</button></div>');
  var doneRow='<label class="ca-row ca-gdone"><span class="ca-grow">Цель достигнута'+(dn&&g.doneAt?'<div class="ca-sub">'+fmtDay(g.doneAt)+'</div>':'')+'</span><span class="ca-switch"><input type="checkbox" data-input="gdone"'+ga+' '+(dn?'checked':'')+'><span></span></span></label>'+
    (dn?'':'<button class="ca-row ca-accent" data-act="gstatus" data-v="'+(s==='paused'?'active':'paused')+'"><span style="width:22px">'+(s==='paused'?ic.reset:ic.clock)+'</span><div class="ca-grow">'+(s==='paused'?'Вернуть в работу':'Отложить цель')+'</div>'+(s==='paused'?gTag(g):'')+'</button>');
  if(psy())doneRow=dn?'<div class="ca-row"><span class="ca-grow">Запрос завершён'+(g.doneAt?'<div class="ca-sub">'+fmtDay(g.doneAt)+'</div>':'')+'</span>'+(coach?'<button class="ca-mini" data-act="goal-done"'+ga+'>Вернуть в работу</button>':'')+'</div>'
    :coach?'<button class="ca-row ca-accent" data-act="goal-done"'+ga+'><span style="width:22px">'+ic.check+'</span><div class="ca-grow">Завершить запрос</div></button>':'';
  if(coach)head='<div class="ca-row"><input class="ca-input ca-head'+(dn?' ca-done':'')+'" data-input="gtitle"'+ga+' value="'+esc(g.title)+'" aria-label="Цель"></div>'+doneRow+
    dlField('g-'+gid,g.deadline,ga);
  else head='<div class="ca-row"><div class="ca-grow ca-head'+(dn?' ca-done':'')+'">'+esc(g.title)+'</div></div>'+doneRow+(g.deadline?'<div class="ca-row"><span class="ca-grow">Дедлайн</span><span class="ca-val">'+dlHtml(g.deadline,dn)+'</span></div>':'')+(g.arch?'':editBtn('edit-goal','Изменить цель',ga));
  head+='<div class="ca-row"><span class="ca-grow">Кто добавил</span><span class="ca-val">'+(g.by==='client'?(coach?'Клиент':'Вы'):(coach?'Вы':'Коуч'))+'</span></div>'+editNote(c,g);
  var sby=!psy()&&g.statusAt&&g.statusBy?(g.statusBy===ui.role?'':(coach?first(c.name)+' сменил(а) статус ':'Коуч сменил статус ')+fmtWhen(g.statusAt)+'. '):'';
  body+=group('',head,sby+(!coach&&psy()?'Завершает запрос психолог, когда вы решите, что работа над ним закончена.':coach?'Менять цель можете и вы, и клиент. Статус может менять и клиент, вы увидите это в уведомлениях. Одновременно в работе лучше держать от одной до трёх целей.':'Менять цель, отметить её достигнутой или отложить можете и вы, и коуч. Коуч увидит изменение.'),null,'ca-ndtitle');
  if(dn){var rf=String(g.refl||'');
    if(coach)body+=group('Что помогло, что мешало',rf.trim()?'<div class="ca-row" style="display:block;line-height:1.4">'+longTxt(rf,'rf-'+gid)+(g.reflAt?'<div class="ca-sub" style="margin-top:6px">'+fmtWhen(g.reflAt)+'</div>':'')+'</div>':'<div class="ca-row ca-sub" style="margin:0">Клиент пока не написал итоги</div>','Клиент пишет итоги, когда цель достигнута.','client');
    else body+=group('Что помогло, что мешало','<textarea class="ca-ta" data-input="grefl"'+ga+' maxlength="2000" placeholder="'+REFL_PH+'">'+esc(rf)+'</textarea>','Коуч увидит ваши итоги. Дописать можно в любой момент.','client')}
  var tl=gTasks(c,g),d=tl.filter(function(t){return t.done}).length,m=g.marks||[],lm=lastMark(g);
  var P=psy(),tm=lm&&keyOf(new Date(lm.at))===todayKey()?lm.v:null;
  var pr=(tl.length?'<div class="ca-row" style="display:block"><div style="display:flex;justify-content:space-between"><span>'+W('Задания','Задачи')+' выполнены</span><span class="ca-num">'+d+' из '+tl.length+'</span></div>'+(P?'':'<div class="ca-bar"><i style="width:'+Math.round(d*100/tl.length)+'%"></i></div>')+'</div>':'')+
    '<div class="ca-row" style="display:block"><div>'+(P?(coach?SCALE_W.askCo:SCALE_W.ask):coach?'Насколько клиент, по его ощущениям, приблизился к цели?':'Насколько, по вашим ощущениям, вы приблизились к цели?')+'</div>'+
      '<div class="ca-sub">'+(m.length?(m.length>1?'Было <b>'+m[0].v+'</b> · сейчас <b>'+lm.v+'</b> из 10':'Первая оценка: <b>'+lm.v+'</b> из 10')+', '+fmtDay(lm.at):'Оценки пока нет')+'</div>'+
      '<div class="ca-scale'+(P?' p':'')+'" role="group" aria-label="Оценка">'+(P?[0]:[]).concat([1,2,3,4,5,6,7,8,9,10]).map(function(n){return '<button data-act="mark-set"'+ga+' data-v="'+n+'" class="'+(n===tm?'on':'')+'" aria-pressed="'+(n===tm)+'">'+n+'</button>'}).join('')+'</div>'+
      '<div class="ca-scl"><span>'+(P?SCALE_W.lo:'1 пока далеко')+'</span><span>'+(P?SCALE_W.hi:'10 цель достигнута')+'</span></div>'+(m.length>1?markChart(m):'')+'</div>';
  var progG=group(P?SCALE_W.title:'Прогресс',pr,'Нажмите на цифру, оценка сохранится сразу. В течение дня её можно поменять, а повторное нажатие уберёт. '+(coach?'Спрашивайте клиента на сессии: из оценок строится график.':'Отмечайте на каждой сессии: из оценок строится график, его видит и коуч.'));
  var by={},order=[];tl.forEach(function(t){var k=t.sid||'';if(!by[k]){by[k]=[];order.push(k)}by[k].push(t)});
  order.sort(function(a,b){var x=a&&find(c.sessions,a),y=b&&find(c.sessions,b);return (y?new Date(y.date).getTime():0)-(x?new Date(x.date).getTime():0)});
  if(!tl.length)body+=group(W('Задания','Задачи'),'<div class="ca-row ca-sub" style="margin:0">К этой цели пока нет '+W('заданий','задач')+'</div>'+addTaskBtn(c,' data-g="'+gid+'"'));
  else{order.forEach(function(k,i){body+=group((i?'':W('Задания','Задачи')+' · ')+cap(sessLbl(c,k)),gtRows(c,by[k],null,{k:'g:',st:'all'})+(i===0?addTaskBtn(c,' data-g="'+gid+'"'):''),'',null,'ca-gt '+gtColor(c,g))})}
  body+=progG;
  if(coach)body+=group('','<button class="ca-row ca-red" style="justify-content:center" data-act="del-goal"'+ga+'>Удалить цель</button>',W('Задания','Задачи')+' останутся, только без цели.');
  else if(!g.arch)body+=group('','<button class="ca-row ca-red" style="justify-content:center" data-act="arch-goal"'+ga+'>Удалить цель</button>','Цель уйдёт в архив вместе с оценками. Вернуть её можно из «Архива целей» во вкладке «'+W('Задания','Задачи')+'».');
  return {title:'Большая цель',left:backBtn,body:body};
}
function clientDetail(cid){
  var c=cl(cid);if(!c)return {title:'',left:backBtn,body:'<div class="ca-empty"><b>Клиент не найден</b></div>'};
  seeEv(function(e){return e.cid===cid});
  var ns=nextSession(c),body='';
  var head='<div class="ca-row" style="padding:14px 16px">'+cAva(c,58)+'<div class="ca-grow"><div style="font-size:20px;font-weight:600">'+esc(c.name)+'</div><div class="ca-sub">'+(ns?'Следующая: '+fmtS(ns)+(st(ns)==='pending'?' (ждёт подтверждения)':''):'Нет записи на сессию')+'</div></div></div>';
  var inv=reqRows(c),foot='';
  if(acc().mode==='coach'){inv+='<button class="ca-row ca-accent" data-act="invite" data-c="'+c.id+'"><span style="width:22px">'+ic.link+'</span><div class="ca-grow">'+(S.links[c.id]?'Ссылка-приглашение':'Пригласить в приложение')+'</div>'+ic.chev+'</button>';foot=S.links[c.id]?'Приглашение уже создано. Ссылку можно отправить ещё раз.':'Клиент получит ссылку и зайдёт в свой кабинет со своего телефона.'}
  else if(acc().mode==='demo')foot='Приглашения работают в общем кабинете: его можно создать в настройках.';
  body+=group('',head+inv,foot);
  var nb=nextSugg(c);if(nb&&!c.archived)body+=group('',rebookRow(c,nb));
  if(c.archived)body=group('','<div class="ca-row"><span class="ca-sub" style="margin:0">'+svgc(ic.box,'ca-ico')+'</span><div class="ca-grow">В архиве с '+fmtDay(c.archived)+'<div class="ca-sub">Клиент не виден в списках и при записи</div></div><button class="ca-mini pri" data-act="unarch-cl" data-c="'+c.id+'">Вернуть</button></div>')+body;
  var ab=c.about&&(String(c.about.text||'').trim()||String(c.about.title||'').trim())?c.about:null,iqs=S.intake&&S.intake.on&&S.intake.questions.length,isent=c.intake&&c.intake.sent;
  body+=group('Данные о клиенте','<button class="ca-row" data-act="open-about" data-c="'+c.id+'" style="align-items:flex-start"><span class="ca-accent">'+svgc(ic.person,'ca-ico')+'</span><div class="ca-grow" style="min-width:0"><div class="ca-head">Заметки и анкета'+newTag(c.id)+'</div>'+(ab?'<div class="ca-clamp3 ca-sub">'+withT(ab.title,ab.text)+'</div>':'<div class="ca-sub">Имена близких, работа, важные события, гипотезы</div>')+
    '<div class="ca-sub">'+(isent?'Анкета заполнена':iqs?'Анкету пока не заполнил':'Анкета выключена')+(ab&&ab.at?' · заметки изменены '+fmtWhen(ab.at):'')+'</div></div>'+ic.chev+'</button>','Заметки о клиенте, ответы на анкету, имя и статистика. Видите только вы.');
  var dl=dyList(c,true),rv=fbOf(c,null),lm=dl[0];
  body+=group('От клиента',(dl.length?'<button class="ca-row" data-act="open-diary" data-c="'+c.id+'"><span class="ca-moodi">'+(lm&&lm.mood?MOODS[lm.mood-1]:'📔')+'</span><div class="ca-grow"><div>Дневник'+newTag('dy-'+c.id+'-'+(lm?lm.day:''))+'</div><div class="ca-sub">'+dl.length+' '+plural(dl.length,'запись','записи','записей')+', последняя '+dyDay(lm.day).toLowerCase()+'</div></div>'+ic.chev+'</button>':'<div class="ca-row"><span class="ca-moodi">📔</span><div class="ca-grow"><div>Дневник</div><div class="ca-sub">Клиент пока не делился записями</div></div></div>')+
    (psy()?obsCoachRow(c):'')+rvCoachRow(c),'Клиент ведёт дневник у себя и сам решает, какими записями поделиться. Отзыв клиент может оставить, только когда вы его попросите.');
  body+=group('Большие цели',goalsSorted(c).map(function(g){return goalRow(c,g)}).join('')+'<button class="ca-row ca-accent" data-act="new-goal" data-c="'+c.id+'"><span style="width:22px">'+ic.plus+'</span>Добавить большую цель</button>'+archRow(c),'Галочка слева отмечает цель достигнутой. Нажмите на цель, чтобы поменять дедлайн, записать оценку клиента и посмотреть '+W('задания','задачи')+' к ней.');
  body+=curTasksBlock(c,'Галочку ставит клиент, но можете поставить и вы. Метка «от клиента» значит, что '+W('клиент поставил задание себе сам, «от коуча» — что его дали вы. Задание с шагами','клиент поставил задачу себе сам, «от коуча» — что её дали вы. Задачу с шагами')+' можно отмечать по шагам прямо здесь. Под списком три последних выполненных, остальные во «Всех '+W('заданиях','задачах')+'».');
  var fut=c.sessions.filter(function(s){return new Date(s.date)>now()&&active(s)}).sort(byDate),past=c.sessions.filter(function(s){return new Date(s.date)<=now()}).sort(byDate).reverse();
  var frows=(fut.length?fut.map(function(s){return cSessRow(c,s)}).join(''):'<div class="ca-row ca-sub" style="margin:0">Будущих сессий нет</div>');
  frows+='<button class="ca-row ca-accent" data-act="new-sess" data-c="'+c.id+'"><span style="width:20px">'+ic.plus+'</span>Добавить сессию</button>';
  frows+='<button class="ca-row" data-act="every-menu" data-c="'+c.id+'"><span class="ca-accent" style="width:20px">'+ic.clock+'</span><div class="ca-grow">Частота встреч</div><span class="ca-val">'+(c.every!=null?EVERY[c.every]:'Не задана')+'</span>'+ic.chev+'</button>';
  body+=group('Запланированные сессии'+(fut.length?' · '+fut.length:''),frows,'Будущую запись клиент подтвердит сам, если не включить «Уже договорились». Сессию в прошлом можно добавить для истории: она сразу считается проведённой.');
  var prows=past.length?past.slice(0,HOME_N).map(function(s){return cSessRow(c,s)}).join(''):'<div class="ca-row ca-sub" style="margin:0">Пока ни одной</div>';
  if(past.length>HOME_N)prows+='<button class="ca-row ca-accent" data-act="open-allsess" data-v="past" data-c="'+c.id+'"><span style="width:20px">'+ic.cal+'</span><div class="ca-grow">Показать все</div><span class="ca-val">'+past.length+'</span>'+ic.chev+'</button>';
  body+=group('Прошедшие сессии'+(past.length?' · '+past.length:''),prows,'Нажмите на сессию, чтобы открыть заметки и '+W('задания','задачи')+'. Отменённые записи в «Все сессии → Отменённые».');
  body+=payBlock(c);
  body+=c.archived?group('','<button class="ca-row ca-accent" style="justify-content:center" data-act="unarch-cl" data-c="'+c.id+'">Вернуть из архива</button>'):group('','<button class="ca-row ca-red" style="justify-content:center" data-act="arch-cl" data-c="'+c.id+'">Убрать клиента в архив</button>','Клиент пропадёт из списков, а все данные сохранятся. Вернуть можно из архива.');
  return {title:first(c.name),left:backBtn,right:'<button class="ca-btn-nav" data-act="open-about" data-c="'+c.id+'">Изменить</button>',body:body};
}
function cSessRow(c,s){var p=st(s)==='pending'&&new Date(s.date)>now(),pc=pnShared(s.id).length;
  var py=isPast(s)?payOf(c,s):{};return '<button class="ca-row" data-act="open-note" data-c="'+c.id+'" data-s="'+s.id+'"><div class="ca-grow" style="min-width:0"><div>'+fmtS(s)+newTag(s.id)+(py.pkg?' <span class="ca-tag fmt">пакет '+py.i+'/'+py.pkg.n+'</span>':py.paid===false?' <span class="ca-tag fmt pend">не оплачена</span>':'')+(s.visit&&new Date(s.date)>now()?' <span class="ca-tag ok">Придёт</span>':'')+'</div><div class="ca-sub" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+(st(s)!=='confirmed'||s.noshow?sessTag(s)+' ':'')+(s.comment?'«'+esc(s.comment)+'» ':'')+(s.note?esc(s.note):(p||s.comment?'':(s.cs&&s.cs.sentAt)||pc?'Есть заметка клиента':'Без заметок'))+'</div></div>'+ic.chev+'</button>'}
function reqRows(c){return c.sessions.filter(function(s){return st(s)==='pending'&&new Date(s.date)>now()&&!waitsClient(s)}).sort(byDate).map(function(s){
  return '<div class="ca-row ca-req" style="flex-wrap:wrap"><span class="ca-tag pend">'+(s.movedFrom?'Перенос':'Запрос')+'</span><div class="ca-grow ca-tap" style="min-width:0" data-act="open-req" data-c="'+c.id+'" data-s="'+s.id+'" role="button"><div>Просит подтвердить время</div><div class="ca-sub">'+fmtS(s)+(s.comment?' · «'+esc(s.comment)+'»':'')+'</div></div><span class="ca-reqchev">'+ic.chev+'</span>'+
    '<div class="ca-rowstack" style="width:100%;justify-content:flex-end"><button class="ca-mini" data-act="decline-s" data-c="'+c.id+'" data-s="'+s.id+'">Отклонить</button><button class="ca-mini pri" data-act="confirm-s" data-c="'+c.id+'" data-s="'+s.id+'">Подтвердить</button></div></div>'}).join('')}
function sessionNote(cid,sid){
  if(ui.nd)return ndSession(cid,sid);
  var c=cl(cid),s=c&&find(c.sessions,sid);if(!s)return {title:'',left:backBtn,body:''};seeEv(function(e){return e.tid===sid||e.tid==='fb-'+sid});
  var body='<div style="height:12px"></div>',fut=new Date(s.date)>now(),sa=' data-c="'+cid+'" data-s="'+sid+'"';
  var below=ui.stack[ui.stack.length-2],fromCl=below&&below.type==='client'&&below.c===cid;
  body+=group('','<'+(fromCl?'div':'button data-act="open-client" data-c="'+cid+'"')+' class="ca-row" style="padding:12px 16px">'+cAva(c,40)+'<div class="ca-grow"><div class="ca-head">'+fmtS(s)+'</div><div class="ca-sub">'+esc(c.name)+' · '+fmtLbl(s)+(isPast(s)?' · проведена':'')+'</div></div>'+(st(s)!=='confirmed'?statusTag(s):'')+(fromCl?'</div>':ic.chev+'</button>'));
  if(isPast(s))body+=sessPayBlock(c,s);
  if(isPast(s))body+=sessTasks(c,s);
  if(s.reason&&(st(s)==='cancelled'||(st(s)==='pending'&&s.movedFrom)))body+=group('Причина '+(st(s)==='cancelled'?'отмены':'переноса'),'<div class="ca-row" style="display:block;line-height:1.4">'+longTxt(s.reason,'rs-'+sid)+'</div>','','client');
  body+=placeBlk(c,s);if(fut&&active(s)&&fmtOf(s)==='offline'&&!s.place&&!s.addr)body+=group('',offNote('Личная встреча. Договоритесь с '+esc(first(c.name))+' о месте и подтвердите время.'));
  if(fut&&st(s)==='confirmed'){var hv=(new Date(s.date)-now())/36e5;if(s.visit)body+=group('','<div class="ca-row"><span class="ca-tag ok">Придёт</span><div class="ca-grow ca-sub" style="margin:0">'+esc(first(c.name))+' подтвердил(а) визит '+fmtWhen(s.visit)+'</div></div>');
    else body+=group('','<div class="ca-row"><span class="ca-sub" style="margin:0">'+svgc(ic.clock,'ca-ico')+'</span><div class="ca-grow ca-sub" style="margin:0">'+(hv<=30?esc(first(c.name))+' пока не подтвердил(а) визит. Напоминание уже пришло.':'За 30 часов до начала клиент получит напоминание и подтвердит, что придёт.')+'</div></div>')}
  var isReq=st(s)==='pending'&&fut&&!waitsClient(s);
  if(isReq)body+=group('','<div class="ca-row ca-reqhead"><span class="ca-accent" style="margin:0">'+svgc(ic.clock,'ca-ico')+'</span><div class="ca-grow"><div>'+esc(first(c.name))+' '+(s.movedFrom?'просит перенести сессию':'просит подтвердить время')+'</div>'+(s.movedFrom?'<div class="ca-sub">Было: '+fmtShort(s.movedFrom)+(s.late?' · <span class="ca-red">меньше чем за 24 ч</span>':'')+'</div>':'')+'</div></div><div class="ca-row ca-btns2" style="justify-content:flex-end;gap:8px"><button class="ca-mini" data-act="decline-s" data-c="'+cid+'" data-s="'+sid+'">Отклонить</button><button class="ca-mini pri" data-act="confirm-s" data-c="'+cid+'" data-s="'+sid+'">Подтвердить</button></div>','Пока вы не подтвердили, это время занято для других. Заметки ниже сохранятся и после ответа.');
  if(waitsClient(s)&&fut)body+=group('','<div class="ca-row"><span class="ca-tag pend">Ждёт клиента</span><div class="ca-grow ca-sub" style="margin:0">'+esc(first(c.name))+' подтвердит или отклонит время</div></div>');
  if(st(s)==='declined'&&s.declinedBy==='client')body+=group('','<div class="ca-row ca-sub" style="margin:0">'+esc(first(c.name))+' отклонил(а) это время. Оно снова свободно.</div>');
  if(s.comment)body+=group('Клиент написал','<div class="ca-row" style="display:block;line-height:1.4">'+longTxt(s.comment,'cm-'+sid)+rxHtml(s.crx,'',true,'crx-'+sid,' data-t="crx"'+sa)+'</div>','Вместо ответа можно поставить реакцию, клиент её увидит.','client');
  if(fut&&active(s))body+=group(prepHead(),'<textarea class="ca-ta" maxlength="500" data-input="sccomment" data-c="'+cid+'" data-s="'+sid+'" placeholder="Например: возьмите блокнот, вспомните, что получилось за неделю">'+esc(s.ccomment)+'</textarea>','Клиент сразу увидит это в карточке записи. После сессии поле пропадает, итоги пишите в «Заметки для клиента».','coach','ca-prep');
  var csn=s.cs&&s.cs.sentAt?s.cs:null;
  if(csn)body+=group('Заметка клиента','<div class="ca-row" style="display:block;line-height:1.4">'+titleHtml(csn.title)+longTxt(csn.text,'cs-'+sid)+'<div class="ca-sub" style="margin-top:6px">Отправлено '+fmtWhen(csn.sentAt)+'</div>'+rxHtml(csn.rx,'',true,'cs-'+sid,' data-t="cs"'+sa)+'</div>','Вместо ответа можно поставить реакцию.','client');
  body+=pnCoachBlock(c,s);
  body+=group('Заметки для себя',titleInp('notet',s.noteT,s,' data-c="'+cid+'" data-s="'+sid+'"')+'<textarea class="ca-ta" data-input="note" data-c="'+cid+'" data-s="'+sid+'" placeholder="Что важного было на сессии">'+esc(s.note)+'</textarea>','Видите только вы, клиенту они не отправляются никогда.','coach');
  var sno=s.sn||{};
  body+=group('Заметки для клиента',titleInp('sntitle',sno.draftT,s,' data-c="'+cid+'" data-s="'+sid+'"')+'<textarea class="ca-ta" data-input="sndraft" data-c="'+cid+'" data-s="'+sid+'" placeholder="Итоги встречи, план, ссылки для клиента">'+esc(sno.draft||'')+'</textarea>'+shareBlock('sn',s,c)+
    (sno.sentAt&&sno.rx&&sno.rx.length?'<div class="ca-row" style="display:block">'+rxHtml(sno.rx,first(c.name),false)+'</div>':''),
    'Клиент увидит заметку в карточке сессии после «Поделиться». Отозвать можно в любой момент.','coach');
  if(isPast(s))body+=group('','<button class="ca-row ca-accent" data-act="sedit" data-c="'+cid+'" data-s="'+sid+'"><span style="width:22px">'+svgc(ic.clock,'ca-ico')+'</span><div class="ca-grow">Изменить дату и время</div></button>',(s.edited?'Исправлено '+fmtWhen(s.edited.at)+', было: '+fmtShort(s.edited.from)+'. ':'')+'Если при записи ошиблись. '+W('Задания','Задачи')+' и заметки останутся у этой сессии, клиент получит уведомление.');
  if(isPast(s))body+=group('','<label class="ca-row"><span class="ca-grow">Клиент не пришёл</span><span class="ca-switch"><input type="checkbox" data-input="noshow" data-c="'+cid+'" data-s="'+sid+'" '+(s.noshow?'checked':'')+'><span></span></span></label>','Неявка видна в списке «Все сессии». Клиенту эта отметка не показывается.');
  body+=linkedNotes(sid);
  body+=group('','<button class="ca-row ca-red" style="justify-content:center" data-act="del-sess" data-c="'+cid+'" data-s="'+sid+'">Удалить сессию</button>',s.by==='coach'?'Если добавили по ошибке.':'Сессия пропадёт и у клиента.');
  return {title:isReq?'Запрос на запись':'Сессия',left:backBtn,body:body};
}

/* v28: экран сессии коуча как в iOS: шапка-карточка, заметки сверху, редкое в «…» */
function ndPayTxt(c,s){var x=payOf(c,s);if(x.pkg)return x.i+'-я из '+x.pkg.n+' в пакете';return s.paid===true?'оплачена':s.paid===false?'не оплачена':s.paid==='free'?'бесплатно':'оплата не отмечена'}
function ndSessTags(c,s){var t=statusTag(s),fut=new Date(s.date)>now();
  if(isPast(s)&&s.noshow)t+=' <span class="ca-tag busy">Неявка</span>';
  if(fut&&st(s)==='confirmed'&&s.visit)t+=' <span class="ca-tag ok">Придёт</span>';
  if(isPast(s)){var x=payOf(c,s);if(x.pkg)t+=' <span class="ca-tag">Пакет '+x.i+'/'+x.pkg.n+'</span>';else if(s.paid===false)t+=' <span class="ca-tag pend">Не оплачена</span>'}
  return t?'<div class="ca-ndtags">'+t+'</div>':''}
function ndSessMenuItems(c,s){var sa=' data-c="'+c.id+'" data-s="'+s.id+'"',b='';
  if(isPast(s)){b+='<button data-act="sedit"'+sa+'>'+ic.clock+'Изменить дату и время</button>';
    var x=payOf(c,s);if(!x.pkg)[['true','Оплачено'],['false','Не оплачено'],['free','Бесплатно']].forEach(function(o){var on=String(s.paid)===o[0];b+='<button data-act="nds-pay" data-v="'+o[0]+'"'+sa+(on?' class="bold"':'')+'>'+(on?ic.check:'')+o[1]+'</button>'});
    if(!x.pkg&&s.paid===false&&!remToday(s))b+='<button data-act="pay-rem"'+sa+'>'+ic.bell+'Напомнить об оплате</button>';
    if(pkgOf(c).length)b+='<button data-act="nds-nopkg"'+sa+'>'+ic.box+(s.nopkg?'Списывать с пакета':'Не списывать с пакета')+'</button>';
    b+='<button data-act="nds-noshow"'+sa+'>'+ic.person+(s.noshow?'Клиент пришёл':'Клиент не пришёл')+'</button>'}
  b+='<button class="danger" data-act="del-sess"'+sa+'>Удалить сессию</button>';
  return b}
function ndSession(cid,sid){
  var c=cl(cid),s=c&&find(c.sessions,sid);if(!s)return {title:'Сессия',left:backBtn,body:'<div class="ca-empty"><b>Сессия удалена</b></div>'};seeEv(function(e){return e.tid===sid||e.tid==='fb-'+sid});
  var fut=new Date(s.date)>now(),sa=' data-c="'+cid+'" data-s="'+sid+'"',isReq=st(s)==='pending'&&fut&&!waitsClient(s);
  var below=ui.stack[ui.stack.length-2],fromCl=below&&below.type==='client'&&below.c===cid,fn=first(c.name),hv=(new Date(s.date)-now())/36e5;
  var visit=fut&&st(s)==='confirmed'&&!s.visit?'<div class="ca-sub" style="margin-top:8px">'+(hv<=30?fn+' пока не подтвердил(а) визит. Напоминание уже пришло.':'Примерно за 30 часов до начала клиент получит напоминание подтвердить визит')+'</div>':'';
  var body='<div style="height:8px"></div>'+group('','<'+(fromCl?'div':'button data-act="open-client" data-c="'+cid+'"')+' class="ca-row ca-ndsp">'+cAva(c,44)+'<div class="ca-grow ca-head">'+esc(c.name)+'</div>'+(fromCl?'</div>':ic.chev+'</button>')+
    '<div class="ca-ndsh"><div class="ca-ndwhen">'+fmtS(s)+'</div><div class="ca-sub">'+fmtDur(s.dur||60)+' · '+fmtLbl(s,1)+(isPast(s)?' · '+ndPayTxt(c,s):'')+'</div>'+ndSessTags(c,s)+
    (s.edited?'<div class="ca-sub" style="margin-top:8px">Время исправлено, было '+fmtShort(s.edited.from)+'</div>':'')+visit+'</div>','',null,'ca-ndhead');
  if(psy()&&fut)body+=obsToDiscuss(c,s);
  if(isReq)body+=group('','<div class="ca-row ca-reqhead"><span class="ca-accent" style="margin:0">'+svgc(ic.clock,'ca-ico')+'</span><div class="ca-grow"><div>'+esc(fn)+' '+(s.movedFrom?'просит перенести сессию':'просит подтвердить время')+'</div>'+(s.movedFrom?'<div class="ca-sub">Было: '+fmtShort(s.movedFrom)+(s.late?' · <span class="ca-red">меньше чем за 24 ч</span>':'')+'</div>':'')+'</div></div><div class="ca-row ca-btns2" style="justify-content:flex-end;gap:8px"><button class="ca-mini" data-act="decline-s"'+sa+'>Отклонить</button><button class="ca-mini pri" data-act="confirm-s"'+sa+'>Подтвердить</button></div>');
  if(waitsClient(s)&&fut)body+=group('','<div class="ca-row"><div class="ca-grow ca-sub" style="margin:0">'+esc(fn)+' подтвердит или отклонит время</div></div>');
  if(st(s)==='declined'&&s.declinedBy==='client')body+=group('','<div class="ca-row ca-sub" style="margin:0">'+esc(fn)+' отклонил(а) это время. Оно снова свободно.</div>');
  if(s.comment||s.reason&&(st(s)==='cancelled'||(st(s)==='pending'&&s.movedFrom)))body+=group('Клиент написал',(s.comment?'<div class="ca-row" style="display:block;line-height:1.4">'+longTxt(s.comment,'cm-'+sid)+rxHtml(s.crx,'',true,'crx-'+sid,' data-t="crx"'+sa)+'</div>':'')+
    (s.reason&&(st(s)==='cancelled'||(st(s)==='pending'&&s.movedFrom))?'<div class="ca-row" style="display:block;line-height:1.4"><div class="ca-sub" style="margin:0 0 2px">Причина '+(st(s)==='cancelled'?'отмены':'переноса')+'</div>'+longTxt(s.reason,'rs-'+sid)+'</div>':''),'','client');
  body+=ckBlks(c,s)+briefBlk(c,s);
  body+=placeBlk(c,s);if(fut&&active(s)&&fmtOf(s)==='offline'&&!s.place&&!s.addr)body+=group('',offNote('Личная встреча. Договоритесь с '+esc(fn)+' о месте и подтвердите время.'));
  if(fut&&active(s))body+=group(prepHead(),'<textarea class="ca-ta" maxlength="500" data-input="sccomment"'+sa+' placeholder="Например: возьмите блокнот, вспомните, что получилось за неделю">'+esc(s.ccomment)+'</textarea>','Клиент увидит это у себя на главной','coach','ca-prep ca-ndkeepf');
  var csn=s.cs&&s.cs.sentAt?s.cs:null;
  if(csn)body+=group('Заметка клиента','<div class="ca-row" style="display:block;line-height:1.4">'+titleHtml(csn.title)+longTxt(csn.text,'cs-'+sid)+'<div class="ca-sub" style="margin-top:6px">Отправлено '+fmtWhen(csn.sentAt)+'</div>'+rxHtml(csn.rx,'',true,'cs-'+sid,' data-t="cs"'+sa)+'</div>','','client');
  body+=pnCoachBlock(c,s);
  body+=group('Заметки для себя',titleInp('notet',s.noteT,s,' data-c="'+cid+'" data-s="'+sid+'"')+'<textarea class="ca-ta" data-input="note"'+sa+' placeholder="Что важного было на сессии. Видите только вы">'+esc(s.note)+'</textarea>','','coach');
  var sno=s.sn||{};
  body+=group('Заметки для клиента',titleInp('sntitle',sno.draftT,s,' data-c="'+cid+'" data-s="'+sid+'"')+'<textarea class="ca-ta" data-input="sndraft"'+sa+' placeholder="Итоги встречи, план, ссылки для клиента">'+esc(sno.draft||'')+'</textarea>'+shareBlock('sn',s,c)+
    (sno.sentAt&&sno.rx&&sno.rx.length?'<div class="ca-row" style="display:block">'+rxHtml(sno.rx,fn,false)+'</div>':''),'','coach');
  if(isPast(s))body+=sessTasks(c,s);
  body+=linkedNotes(sid);
  var m=ndSessMenuItems(c,s);
  return {title:isReq?'Запрос на запись':'Сессия',left:backBtn,right:m?'<button class="ca-btn-nav" data-act="nds-menu"'+sa+' aria-label="Ещё">'+ic.more+'</button>':'',body:body};
}
/* client screens */
function sessStatus(s){
  var x=st(s);
  if(x==='pending'&&s.wait==='client')return {tag:'<span class="ca-tag acc">Предложение</span>',sub:'Коуч предлагает это время'};
  if(x==='pending')return {tag:'<span class="ca-tag pend">'+(s.movedFrom?'Перенос':'Запрос')+'</span>',sub:'Ждёт подтверждения коуча'};
  if(x==='declined')return {tag:'<span class="ca-tag decl">Не подошло</span>',sub:'Коуч не смог в это время'};
  if(x==='cancelled')return {tag:'<span class="ca-tag decl">Отменена</span>',sub:s.cby==='coach'?'Отменил коуч':s.late?'Поздняя отмена':'Отменена'};
  return {tag:'',sub:(s.by==='coach'?'Коуч записал вас':'Подтверждена')+' · коуч '+esc(S.coachName)};
}
function intakeNeeded(c){return S.intake&&S.intake.on&&S.intake.questions.length&&!(c.intake&&c.intake.sent)&&!c.sessions.some(function(x){return st(x)==='confirmed'&&new Date(x.date)<now()})}
function clientHome(){
  if(S.loading)return {title:'Сессии',large:true,body:loadingBody()};
  if(ui.sync==='gone')return {title:'Сессии',large:true,body:'<div class="ca-empty">'+ic.warn+'<b>Приглашение не действует</b>Попросите коуча прислать новую ссылку.</div>'+group('','')};
  var c=me();if(!c)return {title:'Сессии',large:true,body:''};
  var body=group('','<button class="ca-row ca-accent" data-act="open-booking"><span style="width:22px">'+ic.calPlus+'</span><div class="ca-grow" style="font-weight:600">Записаться на сессию</div>'+ic.chev+'</button>');
  if(intakeNeeded(c)){var qn=S.intake.questions.length;body+=group('','<button class="ca-row" data-act="open-intake" style="padding:14px 16px"><span class="ca-accent">'+svgc(ic.pen,'ca-ico')+'</span><div class="ca-grow"><div class="ca-head">Анкета знакомства</div><div class="ca-sub">'+qn+' '+plural(qn,'вопрос','вопроса','вопросов')+' от коуча. Заполните до первой встречи, так сессия пройдёт продуктивнее.</div></div>'+ic.chev+'</button>')}
  clientActions().forEach(function(x){if(x.k==='visit')body+=group('',visitCard(x.s));else if(x.k==='next')body+=group('',nextCard(x.g))});
  body+=payRemCards(c);
  if(rqDue(c))body+=group('',rqCard(c));
  var list=c.sessions.filter(function(s){return new Date(s.date)>now()&&st(s)!=='cancelled'&&s.declinedBy!=='client'&&!HID[s.id]}).sort(byDate);
  if(!list.length)body+=group('Мои записи','<button class="ca-row" data-act="tab" data-v="booking"><div class="ca-grow ca-sub" style="margin:0">Пока нет записи.</div><span class="ca-accent">Записаться</span></button>');
  else body+=group('Мои записи',list.map(function(s){
    var x=sessStatus(s),closed=st(s)==='declined';
    if(waitsClient(s))return '<div class="ca-row ca-tap" data-act="open-csess" data-s="'+s.id+'" role="button" style="flex-wrap:wrap"><span class="ca-accent" style="margin:0">'+svgc(ic.cal,'ca-ico')+'</span><div class="ca-grow"><div class="ca-head">'+fmtS(s)+newTag(s.id)+'</div><div class="ca-sub">'+x.tag+' '+x.sub+'</div>'+prepLine(s)+'</div>'+
      '<div class="ca-rowstack" style="width:100%;justify-content:flex-end;padding-left:36px"><button class="ca-mini" data-act="reject-s" data-s="'+s.id+'">Отклонить</button><button class="ca-mini pri" data-act="accept-s" data-s="'+s.id+'">Подтвердить</button></div></div>';
    return '<div class="ca-swr" data-swipe="row"><button class="ca-swbtn" data-act="'+(closed?'hide-s':'open-chg')+'" data-s="'+s.id+'">'+(closed?'Убрать':'Изменить')+'</button>'+
      '<div class="ca-swc ca-row ca-tap" data-act="open-csess" data-s="'+s.id+'" role="button"><span class="'+(closed?'ca-sub':'ca-accent')+'" style="margin:0">'+svgc(ic.cal,'ca-ico')+'</span><div class="ca-grow"><div class="ca-head'+(closed?' ca-done':'')+'">'+fmtS(s)+newTag(s.id)+'</div><div class="ca-sub">'+fmtLbl(s)+' · '+x.sub+(s.visit&&st(s)==='confirmed'?' · вы подтвердили визит':'')+'</div>'+(closed?'':prepLine(s))+'</div>'+x.tag+'</div></div>'}).join(''),
    'Нажмите на запись, чтобы открыть её. Перенести или отменить можно там же или смахнув запись влево.');
  body+=clientPay(c);
  var past=c.sessions.filter(isPast).sort(byDate).reverse();
  if(past.length)body+=group('Прошедшие сессии',past.slice(0,3).map(pastRow).join('')+(past.length>3?'<button class="ca-row ca-accent" style="justify-content:center" data-act="open-past">Все прошедшие ('+past.length+')</button>':''));
  body+=diaryCard(c);
  return {title:'Сессии',large:true,body:body};
}
function pastRow(s){return '<button class="ca-row" data-act="open-csess" data-s="'+s.id+'"><span class="ca-sub" style="margin:0">'+svgc(ic.check,'ca-ico')+'</span><div class="ca-grow"><div>'+fmtS(s)+newTag(s.id)+'</div><div class="ca-sub">'+fmtDur(s.dur||60)+(s.sn&&s.sn.sentAt?' · <span class="ca-accent">заметка коуча</span>':s.comment?' · есть комментарий':'')+'</div></div>'+ic.chev+'</button>'}
function pastList(){var c=me();if(!c)return {title:'',left:backBtn,body:''};var past=c.sessions.filter(isPast).sort(byDate).reverse();
  return {title:'Прошедшие сессии',left:backBtn,body:'<div style="height:12px"></div>'+group('',past.length?past.map(pastRow).join(''):'<div class="ca-row ca-sub" style="margin:0">Пока ни одной</div>','Здесь только проведённые сессии. Отменённые и отклонённые в историю не попадают.')}}
function clientSession(sid){
  var c=me(),s=c&&find(c.sessions,sid);if(!s)return {title:'',left:backBtn,body:'<div class="ca-empty"><b>Сессия не найдена</b></div>'};seeEv(function(e){return e.tid===sid});
  var x=sessStatus(s),fut=new Date(s.date)>now(),pst=isPast(s),body='<div style="height:12px"></div>';
  body+=group('','<div class="ca-row" style="padding:14px 16px"><span class="'+(pst?'ca-sub':'ca-accent')+'" style="margin:0">'+svgc(pst?ic.check:ic.cal,'ca-ico')+'</span><div class="ca-grow"><div class="ca-head">'+fmtS(s)+'</div><div class="ca-sub">'+fmtDur(s.dur||60)+' · '+fmtLbl(s)+' · '+(pst?'Проведена':x.sub)+'</div></div>'+(pst?'':x.tag)+'</div>'+(s.edited?'<div class="ca-row ca-sub" style="margin:0">Коуч исправил время, было: '+fmtShort(s.edited.from)+'</div>':''));
  if(fmtOf(s)==='offline'&&active(s)&&(s.place||s.addr))body+=group('Место встречи',placeView(s));else if(fut&&active(s)&&fmtOf(s)==='offline')body+=group('',offNote(OFFLINE_NOTE));
  if(st(s)==='cancelled'&&s.reason)body+=group('Причина отмены','<div class="ca-row" style="display:block;line-height:1.4">'+longTxt(s.reason,'rs-'+sid)+'</div>','','client');
  if(pst&&PAY_CLIENT.paid){var cpx=payOf(c,s);if(cpx.pkg||cpx.paid!=null||now()-endOf(s)<PAY_ASK_DAYS*864e5)body+=group('','<div class="ca-row"><span class="ca-grow">Оплата'+(cpx.pkg?'<div class="ca-sub">'+esc(pkgName(cpx.pkg))+', '+cpx.i+'-я из '+cpx.pkg.n+'</div>':cpx.paid==null?'<div class="ca-sub">Коуч ещё не отметил</div>':'')+'</span>'+payTag(cpx)+'</div>',cpx.paid?'':PAY_HOW)}
  if(pst)body+=sessTasks(c,s);
  if(needVisit(s))body+=group('',visitCard(s));
  else if(s.visit&&fut&&st(s)==='confirmed')body+=group('','<div class="ca-row"><span class="ca-tag ok">Приду</span><div class="ca-grow ca-sub" style="margin:0">Вы подтвердили визит '+fmtWhen(s.visit)+'</div></div>');
  if(waitsClient(s)&&fut)body+=group('','<div class="ca-row" style="justify-content:flex-end;gap:8px;flex-wrap:wrap"><button class="ca-mini" data-act="reject-s" data-s="'+sid+'">Отклонить</button><button class="ca-mini" data-act="resched" data-s="'+sid+'">Другое время</button><button class="ca-mini pri" data-act="accept-s" data-s="'+sid+'">Подтвердить</button></div>','Коуч предложил это время. Если не подходит, предложите своё: коуч его подтвердит.');
  if(s.ccomment&&fut)body+=group(prepHead(),'<div class="ca-row" style="display:block;line-height:1.4">'+longTxt(s.ccomment,'pr-'+sid)+'</div>','Коуч просит подготовить это к встрече.','coach','ca-prep');
  var canEdit=fut&&st(s)==='pending'&&!waitsClient(s);
  if(canEdit)body+=group('Ваш комментарий коучу','<textarea class="ca-ta" maxlength="500" data-input="scomment" data-s="'+sid+'" placeholder="Что хотите обсудить">'+esc(s.comment)+'</textarea>','Можно поправить, пока коуч не подтвердил запись.','client');
  else if(s.comment)body+=group('Ваш комментарий коучу','<div class="ca-row" style="display:block;line-height:1.4">'+longTxt(s.comment,'cm-'+sid)+rxHtml(s.crx,'Коуч',false)+'</div>','','client');
  if(canEdit&&s.crx&&s.crx.length)body+='<div style="margin:-22px 16px 22px">'+rxHtml(s.crx,'Коуч',false)+'</div>';
  if(st(s)==='confirmed'||st(s)==='pending'){
    var sa=' data-c="'+c.id+'" data-s="'+sid+'"',sno=s.sn&&s.sn.sentAt?s.sn:null,cso=s.cs||{};
    if(sno)body+=group('Заметка коуча','<div class="ca-row" style="display:block;line-height:1.4">'+titleHtml(sno.title)+longTxt(sno.text,'sn-'+sid)+'<div class="ca-sub" style="margin-top:6px">'+fmtWhen(sno.sentAt)+'</div>'+rxHtml(sno.rx,'',true,'sn-'+sid,' data-t="sn"'+sa)+'</div>','Ответьте реакцией: коуч её увидит.','coach');
    body+=group('Заметки для коуча',titleInp('cstitle',cso.draftT,s,sa)+'<textarea class="ca-ta" data-input="csdraft"'+sa+' placeholder="'+(pst?'Что забираю с собой после встречи':'О чём хочу поговорить')+'">'+esc(cso.draft||'')+'</textarea>'+shareBlock('cs',s,c)+
      (cso.sentAt&&cso.rx&&cso.rx.length?'<div class="ca-row" style="display:block">'+rxHtml(cso.rx,'Коуч',false)+'</div>':''),'Коуч увидит заметку только после «Поделиться». Отозвать можно в любой момент.','client');
    body+=group('Заметки для себя',titleInp('pnotet',(s.pn||{}).title,s,sa)+'<textarea class="ca-ta" data-input="pnote"'+sa+' placeholder="Мысли, выводы, что запомнить">'+esc((s.pn||{}).text||'')+'</textarea>','Видите только вы, коуч их не видит.','client');
    body+=linkedNotes(sid);
  }
  if(canChg(s))body+=group('','<button class="ca-row ca-accent" style="justify-content:center" data-act="open-chg" data-s="'+sid+'">'+(st(s)==='pending'?'Изменить или отменить запрос':'Перенести или отменить')+'</button>',lateNow(s)?'До сессии меньше 24 часов: перенос или отмена будут считаться поздними.':'');
  return {title:'Сессия',left:backBtn,body:body};
}
function canChg(s){return new Date(s.date)>now()&&(st(s)==='confirmed'||(st(s)==='pending'&&!waitsClient(s)))}
function chgView(sid,nv){
  var c=me(),s=c&&find(c.sessions,sid);
  if(!s||!canChg(s))return {title:'Изменить запись',left:backBtn,body:'<div class="ca-empty">'+ic.cal+'<b>Эту запись уже нельзя изменить</b>Она прошла или отменена.</div>'};
  var pend=st(s)==='pending',late=!pend&&lateNow(s),free=new Date(new Date(s.date).getTime()-864e5),x=sessStatus(s),body='<div style="height:12px"></div>';
  if(nv)body+='<p class="ca-gf" style="margin:0 16px 12px;padding:0 16px">Не получается прийти? Перенесите сессию на другое время или отмените её. Коуч сразу узнает.</p>';
  body+=group('','<div class="ca-row" style="padding:14px 16px"><span class="ca-accent" style="margin:0">'+svgc(ic.cal,'ca-ico')+'</span><div class="ca-grow"><div class="ca-head">'+fmtS(s)+'</div><div class="ca-sub">'+fmtDur(s.dur||60)+' · '+fmtLbl(s)+' · '+x.sub+'</div></div>'+x.tag+'</div>');
  var rule=pend?'Коуч ещё не подтвердил время, поэтому перенос и отмена ничего не стоят.':late?'<span class="ca-red">До сессии меньше 24 часов.</span> Перенос или отмена будут поздними: коуч увидит пометку, и по его правилам сессия может считаться проведённой.':'Бесплатно перенести или отменить можно до '+fmtShort(free.toISOString())+'. Позже перенос и отмена считаются поздними.';
  body+=group('Правило 24 часов','<div class="ca-row" style="align-items:flex-start"><span class="'+(late?'ca-red':'ca-sub')+'" style="margin:0">'+svgc(ic.clock,'ca-ico')+'</span><div class="ca-grow ca-sub ca-rule24" style="margin:0;line-height:1.4">'+rule+'</div></div>');
  body+=group('Причина','<textarea class="ca-ta" maxlength="300" data-input="chgr" placeholder="Необязательно. Например: заболел, срочная командировка">'+esc(ui.chgR||'')+'</textarea>','Коуч увидит причину вместе с переносом или отменой.','client');
  body+=group('','<button class="ca-row ca-accent" style="justify-content:center;font-weight:600" data-act="resched" data-s="'+sid+'">Перенести на другое время</button><button class="ca-row ca-red" style="justify-content:center" data-act="cancel-s" data-s="'+sid+'">'+(pend?'Отменить запрос':'Отменить сессию')+'</button>');
  return {title:nv?'Не приду':'Изменить запись',left:backBtn,body:body};
}
function intakeView(){
  var c=me();if(!c)return {title:'',left:backBtn,body:''};
  var ans=(c.intake&&c.intake.answers)||{},sent=c.intake&&c.intake.sent;
  var body='<div style="height:12px"></div>';
  body+='<p class="ca-gf" style="margin:0 16px 16px;padding:0 16px">Коуч '+esc(S.coachName)+' прочитает ответы до первой сессии. Пишите как есть, коротко или подробно.</p>';
  S.intake.questions.forEach(function(q,i){body+=group((i+1)+'. '+esc(q.text),'<textarea class="ca-ta" data-input="intake" data-q="'+q.id+'" placeholder="Ваш ответ">'+esc(ans[q.id]||'')+'</textarea>','','client')});
  body+=group('','<button class="ca-row ca-accent" style="justify-content:center;font-weight:600" data-act="send-intake">'+(sent?'Отправить ещё раз':'Отправить коучу')+'</button>',sent?'Анкета отправлена. Если что-то поменяется, исправьте и отправьте снова.':'Черновик сохраняется сам.');
  return {title:'Анкета знакомства',left:backBtn,body:body};
}
function taskView(cid,tid){
  var c=cl(cid),t=c&&find(c.tasks,tid);if(!t)return {title:'',left:backBtn,body:''};seeEv(function(e){return e.tid===tid});
  var coach=ui.role==='coach',own=t.by==='client',mine=coach?!own:own,ta=' data-c="'+cid+'" data-t="'+tid+'"',body='<div style="height:12px"></div>';
  var who=t.done&&t.doneBy&&t.doneBy!==ui.role?'<div class="ca-sub">Отметил'+(t.doneBy==='coach'?' коуч':' клиент')+(t.doneAt?' '+fmtWhen(t.doneAt):'')+'</div>':'';
  body+=group('',(mine?'<div class="ca-row"><input class="ca-input ca-head" data-input="ttitle"'+ta+' value="'+esc(t.title)+'" aria-label="'+W('Задание','Задача')+'"></div>':'<div class="ca-row ca-head">'+esc(t.title)+'</div>'+(coach?'':editBtn('edit-task','Изменить текст',ta)))+editNote(c,t)+
    '<label class="ca-row"><span class="ca-grow">Выполнено'+who+'</span><span class="ca-switch"><input type="checkbox" data-input="done"'+ta+' '+(t.done?'checked':'')+'><span></span></span></label>',coach&&own?'Клиент '+W('поставил это задание себе сам','поставил эту задачу себе сам')+'.':'',null,'ca-ndtitle');
  if(t.done&&coach)body+=group('Реакция клиенту','<div class="ca-row" style="display:block;padding-top:2px">'+rxHtml(t.rx,'',true,'trx-'+tid,' data-tk="1"'+ta,TRX)+'</div>','Клиент увидит реакцию '+W('под выполненным заданием','под выполненной задачей')+'.','coach');
  else if(t.done&&(t.rx||[]).length)body+=group('Реакция коуча','<div class="ca-row" style="display:block;padding-top:2px">'+rxHtml(t.rx,'Коуч',false)+'</div>','','coach');
  var g0=goalOf(c,t.goal),det;
  var gl=goalsSorted(c,t.goal).filter(function(g){return gStatus(g)!=='done'||g.id===t.goal}),ps=pastSessions(c).reverse();
    det=field('Сессия',coach&&ps.length?'<select class="ca-tin" data-input="tsid"'+ta+'>'+(t.sid&&find(c.sessions,t.sid)?'':'<option value="">До первой сессии</option>')+ps.map(function(s){return '<option value="'+s.id+'"'+(s.id===t.sid?' selected':'')+'>После '+fmtDay(s.date)+'</option>'}).join('')+'</select>':'<span class="ca-val">'+cap(sessLbl(c,t.sid))+'</span>')+
      field('Большая цель','<select class="ca-tin" data-input="tgoal"'+ta+'><option value="">Без цели</option>'+gl.map(function(g){return '<option value="'+g.id+'"'+(g.id===t.goal?' selected':'')+'>'+esc(g.title)+'</option>'}).join('')+'</select>')+
      dlField('t-'+t.id,t.deadline,ta);
  if(g0)det+='<button class="ca-row ca-accent" data-act="open-goal" data-c="'+cid+'" data-g="'+g0.id+'"><span style="width:22px">'+ic.target+'</span><div class="ca-grow">Открыть большую цель</div>'+ic.chev+'</button>';
  body+=group('',det,coach?'':own?'':'Цель и дедлайн можете менять и вы, и коуч. Коуч увидит изменение.');
  var sl=t.steps||[],sd=stepsDone(t);
  var srows=sl.map(function(x){return '<div class="ca-row"><button class="ca-check '+(x.done?'on':'')+'" data-act="step-tog"'+ta+' data-i="'+x.id+'" aria-label="Отметить шаг">'+(x.done?ic.on:ic.off)+'</button><div class="ca-grow'+(x.done?' ca-done':'')+' ca-tap" role="button" data-act="edit-step"'+ta+' data-i="'+x.id+'">'+esc(x.t)+'</div><button class="ca-icobtn" data-act="edit-step"'+ta+' data-i="'+x.id+'" aria-label="Изменить шаг">'+ic.pen+'</button><button class="ca-icobtn" data-act="del-step"'+ta+' data-i="'+x.id+'" aria-label="Удалить шаг">'+ic.trash+'</button></div>'}).join('');
  if(sl.length)srows='<div class="ca-row" style="display:block"><div style="display:flex;justify-content:space-between"><span>Выполнено</span><span class="ca-num">'+stepsPct(t)+'%</span></div><div class="ca-bar"><i style="width:'+stepsPct(t)+'%"></i></div></div>'+srows;
  srows+='<div class="ca-row"><input class="ca-input" id="ca-new-step" placeholder="Новый шаг" data-enter="add-step"><button class="ca-link" data-act="add-step"'+ta+'>Добавить</button></div>';
  var stepsG=group('Шаги'+(sl.length?' · '+sd+' из '+sl.length:''),srows,sl.length?t.dn?'Дни отмечаются сами по записям в дневнике. Когда отмечены все, '+W('задание выполнено','задача выполнена')+'.':'Когда отмечены все шаги, приложение спросит, '+W('выполнено ли задание','выполнена ли задача')+'. Шаги видят и коуч, и клиент.':W('Если в задании несколько действий, разбейте его','Если в задаче несколько действий, разбейте её')+' на шаги: так виден прогресс.');
  body+=stepsG+photoBlock(c,t);
  if(coach){if(t.comment)body+=group('Комментарий клиента','<div class="ca-row" style="display:block;line-height:1.4">'+longTxt(t.comment,'tc-'+tid)+'</div>','','client');
    body+=group('Ваш комментарий','<textarea class="ca-ta" data-input="ccomment"'+ta+' placeholder="Поддержите, уточните или предложите следующий шаг">'+esc(t.coachComment)+'</textarea>','Клиент увидит комментарий под '+W('заданием','задачей')+'.','coach')}
  else{body+=group('Комментарий для коуча','<textarea class="ca-ta" data-input="comment"'+ta+' placeholder="Что получилось, что было трудно, что заметили">'+esc(t.comment)+'</textarea>','Коуч увидит комментарий в вашей карточке.','client');
    if(t.coachComment)body+=group('Комментарий коуча','<div class="ca-row" style="display:block;line-height:1.4">'+longTxt(t.coachComment,'tcc-'+tid)+'</div>','','coach')}
  if(mine||coach)body+=group('','<button class="ca-row ca-red" style="justify-content:center" data-act="'+(coach?'del-task-back':'del-mytask')+'"'+ta+'>'+W('Удалить задание','Удалить задачу')+'</button>',coach&&own?W('Удалённое задание','Удалённая задача')+' пропадёт и у клиента и не попадёт в статистику.':own?W('Это задание вы поставили себе сами. Коуч его видит','Эту задачу вы поставили себе сами. Коуч её видит')+' и может прокомментировать.':'');
  return {title:W('Задание','Задача'),left:backBtn,body:body};
}
function trashView(cid){
  var c=cl(cid);if(!c)return {title:'',left:backBtn,body:''};
  var l=myTrash(c).slice().sort(function(a,b){return new Date(b.deleted)-new Date(a.deleted)});
  var rows=l.map(function(t){var left=Math.max(1,TRASH_DAYS-Math.floor((Date.now()-new Date(t.deleted).getTime())/864e5));
    return '<div class="ca-row" style="align-items:flex-start"><div class="ca-grow" style="min-width:0"><div>'+esc(t.title)+'</div><div class="ca-sub">Удалено '+fmtWhen(t.deleted)+' · ещё '+left+' '+plural(left,'день','дня','дней')+'</div></div><button class="ca-mini pri" data-act="restore-task" data-c="'+c.id+'" data-t="'+t.id+'">Восстановить</button></div>'}).join('');
  return {title:'Недавно удалённые',left:backBtn,body:'<div style="height:12px"></div>'+(l.length?group(ui.role==='coach'?esc(c.name):'',rows,'Удалённые '+W('задания','задачи')+' хранятся здесь '+TRASH_DAYS+' дней, потом исчезают насовсем. '+W('Восстановленное задание возвращается','Восстановленная задача возвращается')+' с галочкой и комментариями.'):'<div class="ca-empty">'+ic.trash+'<b>Здесь пусто</b>Удалённые '+W('задания','задачи')+' будут лежать здесь '+TRASH_DAYS+' дней.</div>')};
}
function clientProgress(){
  if(S.loading)return {title:W('Задания','Задачи'),large:true,body:loadingBody()};
  var c=me(),body='';if(!c)return {title:W('Задания','Задачи'),large:true,body:''};
  var gs=goalsSorted(c),on=gs.filter(function(g){return gStatus(g)!=='done'}),dn=gs.filter(function(g){return gStatus(g)==='done'});
  if(!gs.length)body+='<div class="ca-empty">'+ic.target+'<b>Больших целей пока нет</b>'+(psy()?'Добавьте запрос сами или сформулируйте вместе с психологом на сессии.':'Добавьте цель сами или поставьте вместе с коучем на сессии.')+'</div>';
  body+=gtTree(c);
  if(dn.length)body+=group('Достигнутые цели',dn.map(function(g){return goalRow(c,g)}).join(''),'Нажмите на цель, чтобы записать, что помогло и что мешало.');
  var xr=allTasksBtn(c)+archRow(c)+trashRow(c);if(xr)body+=group('',xr);
  body+=statsBlock(c);
  return {title:W('Задания','Задачи'),large:true,body:body};
}
function booking(){
  if(S.loading)return {title:'Запись',left:backBtn,body:loadingBody()};
  var keys=[],i;for(i=0;i<21;i++)keys.push(keyOff(i));
  var rs=ui.resched&&find(me().sessions,ui.resched);if(!rs)ui.resched=null;
  if(ui.bookDur==null)ui.bookDur=rs?rs.dur:S.settings.duration;var bd=bookDur(),bds=bookDurs();
  var avail={};keys.forEach(function(k){avail[k]=options(k,ui.resched,bd).length>0});
  if(!ui.bookDay||!avail[ui.bookDay]){ui.bookDay=null;for(i=0;i<keys.length;i++)if(avail[keys[i]]){ui.bookDay=keys[i];break}}
  if(ui.bookFmt!=='online'&&ui.bookFmt!=='offline')ui.bookFmt=rs?fmtOf(rs):'online';
  var fmtBlk=group('Формат встречи','<div class="ca-row"><span class="ca-grow">Как встречаемся</span>'+seg('book-fmt',ui.bookFmt,[['online',fmtIco('online')+'Онлайн'],['offline',fmtIco('offline')+'Лично']])+'</div>'+(ui.bookFmt==='offline'?offNote(OFFLINE_NOTE):''),ui.bookFmt==='offline'?'':'Коуч пришлёт ссылку на видеозвонок.');
  var body='<div style="height:12px"></div>'+(rs?group('','<div class="ca-row"><span class="ca-accent">'+svgc(ic.cal,'ca-ico')+'</span><div class="ca-grow"><div class="ca-head">Перенос записи</div><div class="ca-sub">Сейчас: '+fmtS(rs)+'. Выберите новое время.</div></div><button class="ca-mini" data-act="resched-off">Отмена</button></div>',lateNow(rs)?'До сессии меньше 24 часов: перенос будет считаться поздним, коуч это увидит.':''):'')+fmtBlk;
  if(bds.length>1)body+=group('Длительность','<div class="ca-row"><span class="ca-grow">Сессия'+(durPrice(bd)?'<div class="ca-sub">'+rub(durPrice(bd))+'</div>':'')+'</span>'+seg('book-dur',String(bd),bds.map(function(x){return [String(x),fmtDur(x)]}))+'</div>');
  body+='<div class="ca-days">'+keys.map(function(k){var d=new Date(k+'T00:00');return '<button class="ca-day'+(k===ui.bookDay?' on':'')+'" data-act="pick-day" data-k="'+k+'" '+(avail[k]?'':'disabled')+'><small>'+FW.format(d)+'</small><b>'+d.getDate()+'</b></button>'}).join('')+'</div>';
  if(!ui.bookDay)body+='<div class="ca-empty">'+ic.cal+'<b>Свободных окон нет</b>Коуч ещё не открыл запись.</div>';
  else{
    var dur=bd,opts=options(ui.bookDay,ui.resched,bd);
    body+='<h3 class="ca-gh">'+dayLabel(ui.bookDay)+' · сессия '+fmtDur(dur)+'</h3><div class="ca-chips">'+opts.map(function(t){return '<button class="ca-chip" data-act="book" data-k="'+ui.bookDay+'" data-t="'+t+'">'+fromMin(t)+'–'+fromMin(t+dur)+'</button>'}).join('')+'</div>'+
      '<p class="ca-gf" style="margin:0 16px">Коуч: '+esc(S.coachName)+'. Показано только время, в которое помещается вся сессия. После выбора коуч подтвердит запись.</p>';
  }
  return {title:rs?'Перенос':'Запись на сессию',left:backBtn,body:body};
}

function intakeEditor(){
  var iq=S.intake,rows=iq.questions.map(function(q,i){return '<div class="ca-row" style="align-items:flex-start"><span class="ca-num" style="padding-top:2px;width:18px">'+(i+1)+'.</span><div class="ca-grow">'+esc(q.text)+'</div><button class="ca-icobtn" data-act="del-q" data-q="'+q.id+'" aria-label="Удалить">'+ic.trash+'</button></div>'}).join('');
  rows+='<div class="ca-row"><input class="ca-input" id="ca-new-q" placeholder="Новый вопрос" data-enter="add-q"><button class="ca-link" data-act="add-q">Добавить</button></div>';
  return {title:'Анкета',left:backBtn,body:'<div style="height:12px"></div>'+group('Вопросы клиенту',rows,'Пишите вопросы так, как задали бы их на первой встрече. Клиент отвечает текстом.')+group('','<button class="ca-row ca-accent" style="justify-content:center" data-act="reset-q">Вернуть вопросы по умолчанию</button>')};
}
/* settings */
function lookName(){var t=THEMES.filter(function(x){return x[0]===TH})[0];return (t?t[1]:'')+(LOOK.acc||LOOK.font&&LOOK.font!=='classic'?' · своё':'')}
function lookView(){var body='<div style="height:12px"></div>';
  body+=group('Тема','<div class="ca-thgrid">'+THEMES.map(function(t){var sw=t[0]==='system'?'<b style="background:linear-gradient(135deg,'+THEMES[1][3]+' 50%,'+THEMES[4][3]+' 50%)"></b>':'<b style="background:'+t[3]+'"><i style="background:'+t[4]+'"></i></b>';
    return '<button class="ca-thtile'+(TH===t[0]?' on':'')+'" data-act="theme" data-v="'+t[0]+'">'+sw+'<span>'+t[1]+'</span></button>'}).join('')+'</div>','Как в системе: днём Лён, ночью Графит.');
  body+=group('Акцентный цвет','<div class="ca-accgrid">'+ACCENTS.map(function(a){var on=(LOOK.acc||'')===a[0];return '<button class="ca-accdot'+(on?' on':'')+'" data-act="look-acc" data-v="'+a[0]+'" aria-label="'+a[1]+'" title="'+a[1]+'">'+(a[0]?'<i style="background:'+a[0]+'"></i>':'<i class="ca-acctheme"></i>')+'</button>'}).join('')+'</div>','Цвет кнопок, ссылок и отметок. «Из темы» — цвет, подобранный к теме.');
  body+=group('Шрифт',FONTS.map(function(f){return '<button class="ca-row" data-act="look-font" data-v="'+f[0]+'"><span class="ca-fontab" style="font-family:'+esc(f[3])+'">Аа</span><div class="ca-grow"><div style="font-family:'+esc(f[3])+';font-weight:600">'+f[1]+'</div><div class="ca-sub">'+f[2]+'</div></div><span class="ca-thchk">'+(lookFont()[0]===f[0]?ic.check:'')+'</span></button>'}).join(''),'Тема, цвет и шрифт хранятся на этом устройстве.');
  return {title:'Оформление',left:backBtn,body:body}}
function themeGroup(){return group('Тема',THEMES.map(function(t){var sw=t[0]==='system'?[THEMES[1],THEMES[4]].map(function(x){return '<i style="background:'+x[5]+'"></i>'}).join(''):'<i style="background:'+t[3]+'"></i><i style="background:'+t[4]+'"></i><i style="background:'+t[5]+'"></i>';return '<button class="ca-row" data-act="theme" data-v="'+t[0]+'"><span class="ca-thsw">'+sw+'</span><div class="ca-grow"><div>'+t[1]+'</div><div class="ca-sub">'+t[2]+'</div></div><span class="ca-thchk">'+(TH===t[0]?ic.check:'')+'</span></button>'}).join(''),'Тема хранится на этом устройстве.')}
function seg(act,cur,opts){return '<div class="ca-seg">'+opts.map(function(o){return '<button data-act="'+act+'" data-v="'+o[0]+'" class="'+(o[0]===cur?'on':'')+'">'+o[1]+'</button>'}).join('')+'</div>'}
/* pkg 11: profile, avatars, feedback, diary, task photos */
var TZS=[['Europe/Kaliningrad','Калининград'],['Europe/Moscow','Москва'],['Europe/Samara','Самара'],['Asia/Yekaterinburg','Екатеринбург'],['Asia/Omsk','Омск'],['Asia/Novosibirsk','Новосибирск'],['Asia/Krasnoyarsk','Красноярск'],['Asia/Irkutsk','Иркутск'],['Asia/Yakutsk','Якутск'],['Asia/Vladivostok','Владивосток'],['Asia/Magadan','Магадан'],['Asia/Kamchatka','Камчатка']];
function devTz(){try{return Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){return ''}}
function tzOff(tz){try{var d=new Date(),a=new Date(d.toLocaleString('en-US',{timeZone:tz})),u=new Date(d.toLocaleString('en-US',{timeZone:'UTC'}));return Math.round((a-u)/36e5)}catch(e){return null}}
function tzName(tz){if(!tz)return '';var m=TZS.filter(function(x){return x[0]===tz})[0],o=tzOff(tz);return (m?m[1]:tz.split('/').pop().replace(/_/g,' '))+(o!=null?' (UTC'+(o>=0?'+':'−')+Math.abs(o)+')':'')}
function tzNow(tz){try{return new Intl.DateTimeFormat('ru-RU',{hour:'2-digit',minute:'2-digit',timeZone:tz}).format(new Date())}catch(e){return ''}}
function tzDiff(tz){var a=tzOff(tz),b=tzOff(devTz()||'Europe/Moscow');if(a==null||b==null||a===b)return '';var d=a-b;return Math.abs(d)+' ч '+(d>0?'позже':'раньше')+' вас'}
function tzLine(tz){if(!tz)return '';var df=tzDiff(tz);return tzName(tz)+' · сейчас '+tzNow(tz)+(df?' · на '+df:'')}
function tzSelect(cur){var l=TZS.slice();if(cur&&!l.some(function(x){return x[0]===cur}))l.push([cur,cur]);var dv=devTz();if(dv&&!l.some(function(x){return x[0]===dv}))l.push([dv,dv]);
  return '<select class="ca-tin" data-input="ptz">'+l.map(function(x){return '<option value="'+esc(x[0])+'"'+(x[0]===cur?' selected':'')+'>'+esc(tzName(x[0]))+'</option>'}).join('')+'</select>'}
function contactHref(v){v=String(v||'').trim();if(/^@[A-Za-z0-9_]{3,}$/.test(v))return 'https://t.me/'+v.slice(1);if(/^https?:\/\//.test(v))return v;var p=v.replace(/[^\d+]/g,'');if(p.length>=10&&/^[\d+\s()-]+$/.test(v))return 'tel:'+p;return ''}
function webHref(v){v=String(v||'').trim();if(!v||/\s/.test(v))return '';if(!/^https?:\/\//i.test(v)){if(/^[a-z]+:/i.test(v))return '';v='https://'+v}return /^https?:\/\/[^\/]+\.[^\/]+/i.test(v)?v:''}
function webShow(v){return String(v||'').trim().replace(/^https?:\/\//i,'').replace(/\/$/,'')}
function contactHtml(v){var h=contactHref(v);return h?'<a class="ca-accent" href="'+esc(h)+'" target="_blank" rel="noopener">'+esc(v)+'</a>':esc(v)}
function prof(){S.prof=S.prof||{};return S.prof}
function myAva(){return ui.role==='coach'?prof().ava:(me()||{}).ava}
function coachAva(size){return avatar(S.coachName||'К',size,'coach',prof().ava)}
function cAva(c,size){return avatar(c.name,size,null,c.ava)}
/* images: pick, scale, crop */
var IMGC={},IMGL={};
function pickImage(cb){
  var inp=document.getElementById('ca-file');if(inp)inp.remove();
  inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.id='ca-file';inp.style.display='none';document.body.appendChild(inp);
  inp.addEventListener('change',function(){var f=inp.files&&inp.files[0];if(!f)return;var r=new FileReader();
    r.onload=function(){var im=new Image();im.onload=function(){cb(im)};im.onerror=function(){toast('Не получилось открыть фото',true)};im.src=r.result};r.readAsDataURL(f)});
  inp.click();
}
function scaleImg(im,max,q,lim){var w=im.naturalWidth||im.width,h=im.naturalHeight||im.height,k=Math.min(1,max/Math.max(w,h)),cv=document.createElement('canvas');
  cv.width=Math.max(1,Math.round(w*k));cv.height=Math.max(1,Math.round(h*k));var x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);x.drawImage(im,0,0,cv.width,cv.height);
  var d=cv.toDataURL('image/jpeg',q);while(lim&&d.length>lim&&q>.35){q-=.1;d=cv.toDataURL('image/jpeg',q)}return {data:d,w:cv.width,h:cv.height}}
var CROP=null,CV=260;
function cropBase(){var w=CROP.naturalWidth,h=CROP.naturalHeight;return CV/Math.min(w,h)}
function cropClamp(s){var k=cropBase()*s.z,mx=Math.max(0,(CROP.naturalWidth*k-CV)/2),my=Math.max(0,(CROP.naturalHeight*k-CV)/2);s.x=Math.max(-mx,Math.min(mx,s.x));s.y=Math.max(-my,Math.min(my,s.y))}
function cropStyle(s){var k=cropBase()*s.z,w=CROP.naturalWidth*k,h=CROP.naturalHeight*k;return 'width:'+w+'px;height:'+h+'px;left:'+(CV/2+s.x-w/2)+'px;top:'+(CV/2+s.y-h/2)+'px'}
function cropApply(){var el=document.querySelector('.ca-cropbox img');if(el&&ui.sheet&&ui.sheet.type==='crop')el.setAttribute('style',cropStyle(ui.sheet))}
function cropDone(){var s=ui.sheet,O=176,f=O/CV,k=cropBase()*s.z,w=CROP.naturalWidth*k,h=CROP.naturalHeight*k,cv=document.createElement('canvas');cv.width=cv.height=O;
  var x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,O,O);x.drawImage(CROP,(CV/2+s.x-w/2)*f,(CV/2+s.y-h/2)*f,w*f,h*f);
  var q=.85,d=cv.toDataURL('image/jpeg',q);while(d.length>13000&&q>.4){q-=.1;d=cv.toDataURL('image/jpeg',q)}return d}
function setAvaHere(d){if(ui.role==='coach'){prof().ava=d;put('profile')}else{var m=me();if(!m)return;m.ava=d;put('client',m)}}
function setAva(d){setAvaHere(d);if(acc().mode!=='demo')acctAvaSet(d)}
/* v57: one photo for all cabinets of the same account on this device (coach and client): the last one set wins */
var AVA_KEY='coachapp-ava-v1';
function acctAvaGet(){if(!AU||!AU.email)return null;var m=lsGet(AVA_KEY)||{};return Object.prototype.hasOwnProperty.call(m,AU.email)?m[AU.email]:null}
function acctAvaSet(d){if(!AU||!AU.email)return;var m=lsGet(AVA_KEY)||{};m[AU.email]=d||'';lsSet(AVA_KEY,m)}
function syncAva(){var a=acc();if(a.mode==='demo'||S.loading||!AU||!AU.email)return;if(ui.role==='client'&&!me())return;var g=acctAvaGet(),cur=myAva()||'';
  if(g===null){if(cur)acctAvaSet(cur)}else if(g!==cur)setAvaHere(g)}
/* v59: coach documents (certificates, diplomas): images or PDF up to 2 MB, «Показывать клиентам» per document (schema v16) */
var DOCC={},DOCL={},DOC_MAX=2*1024*1024;
function docsAll(){return (S.docs||[]).slice().sort(function(a,b){return a.at<b.at?1:-1})}
function docsSeen(){return ui.role==='coach'?docsAll():docsAll().filter(function(x){return x.share})}
function docPdf(x){return /pdf/.test(x.mime||'')}
function docSrc(x){return x.data||DOCC[x.id]||null}
function docLoad(x){if(docSrc(x)||DOCL[x.id]||!live())return;var a=acc();DOCL[x.id]=1;
  (a.mode==='coach'?rpc('ca_doc',{p_code:a.code,p_id:x.id}):rpc('ca_client_doc',{p_ccode:a.ccode,p_id:x.id})).then(function(d){if(d){DOCC[x.id]=d;safeRender()}},function(){delete DOCL[x.id]})}
function docSize(n){return n>=1048576?(n/1048576).toFixed(1).replace('.',',')+' МБ':Math.max(1,Math.round(n/1024))+' КБ'}
function docThumb(x,sz){return x.th?'<img class="ca-docth" style="width:'+sz+'px;height:'+sz+'px" src="'+esc(x.th)+'" alt="">':'<span class="ca-docth ca-docpdf" style="width:'+sz+'px;height:'+sz+'px">'+ic.note+'<b>PDF</b></span>'}
function docRow(x){var co=ui.role==='coach';return '<button class="ca-row" data-act="open-doc" data-n="'+x.id+'">'+docThumb(x,44)+'<div class="ca-grow" style="min-width:0"><div class="ca-clamp2">'+esc(x.name)+'</div><div class="ca-sub">'+(co?(x.share?'Видят клиенты':'Только вы')+' · ':'')+(docPdf(x)?'PDF':'Фото')+(x.size?' · '+docSize(x.size):'')+'</div></div>'+ic.chev+'</button>'}
function docsView(){var l=docsAll(),body='<div style="height:12px"></div>';
  body+=group(l.length?'Документы':'',(l.length?l.map(docRow).join(''):'<div class="ca-row ca-sub" style="margin:0">Пока пусто. Добавьте фото или PDF сертификатов и дипломов.</div>')+
    '<button class="ca-row ca-accent" data-act="doc-add"><span style="width:22px">'+ic.plus+'</span>Добавить документ</button>','Фото или PDF до 2 МБ. Клиенты видят только документы с отметкой «Показывать клиентам», в разделе «Мой коуч».');
  return {title:'Документы',left:backBtn,body:body}}
function docView(id){var x=find(S.docs||[],id),co=ui.role==='coach';if(!x||(!co&&!x.share))return {title:'Документ',left:backBtn,body:'<div class="ca-empty">'+ic.note+'<b>Документа нет</b>Коуч удалил его или скрыл.</div>'};
  docLoad(x);var src=docSrc(x),body='<div style="height:12px"></div>';
  body+=group('','<div class="ca-docview">'+(docPdf(x)?docThumb(x,96)+(src?'<button class="ca-mini pri" data-act="doc-pdf" data-n="'+x.id+'">Открыть PDF</button>':'<div class="ca-sub">Загружаю…</div>'):(src||x.th?'<img src="'+esc(src||x.th)+'" alt="">':'<div class="ca-sub">Загружаю…</div>'))+'</div>');
  if(co){body+=group('Название','<div class="ca-row"><input class="ca-input" data-input="docname" data-n="'+x.id+'" value="'+esc(x.name)+'" maxlength="120" placeholder="Например: Сертификат ICF ACC"></div>');
    body+=group('','<label class="ca-row"><span class="ca-grow">Показывать клиентам<div class="ca-sub">В разделе «Мой коуч»</div></span><span class="ca-switch"><input type="checkbox" data-input="docshare" data-n="'+x.id+'"'+(x.share?' checked':'')+'><span></span></span></label>');
    body+=group('','<button class="ca-row ca-red" style="justify-content:center" data-act="doc-del" data-n="'+x.id+'">Удалить документ</button>')}
  else body+=group('','<div class="ca-row" style="display:block"><div>'+esc(x.name)+'</div><div class="ca-sub">'+fmtDay(x.at)+'</div></div>');
  return {title:co?'Документ':esc(x.name),left:backBtn,body:body}}
function pickDoc(cb){var inp=document.getElementById('ca-file');if(inp)inp.remove();
  inp=document.createElement('input');inp.type='file';inp.accept='image/*,application/pdf';inp.id='ca-file';inp.style.display='none';document.body.appendChild(inp);
  inp.addEventListener('change',function(){var f=inp.files&&inp.files[0];if(!f)return;var pdf=/pdf$/i.test(f.type)||/\.pdf$/i.test(f.name);
    if(pdf&&f.size>DOC_MAX)return toast('Файл больше 2 МБ. Сожмите PDF или сфотографируйте документ',true);
    var r=new FileReader();r.onload=function(){var nm=String(f.name||'Документ').replace(/\.[a-z0-9]+$/i,'').slice(0,120);
      if(pdf)return cb({name:nm,mime:'application/pdf',data:String(r.result).replace(/^data:[^;]*;/,'data:application/pdf;'),th:''});
      var im=new Image();im.onload=function(){var big=scaleImg(im,2000,.85,1900000),th=scaleImg(im,240,.7);cb({name:nm,mime:'image/jpeg',data:big.data,th:th.data})};im.onerror=function(){toast('Не получилось открыть файл',true)};im.src=r.result};
    r.readAsDataURL(f)});
  inp.click()}
function docOpenPdf(x){var src=docSrc(x);if(!src)return;try{var b=atob(src.split(',')[1]),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
  var url=URL.createObjectURL(new Blob([u],{type:'application/pdf'})),w=window.open(url,'_blank');if(!w){var a=document.createElement('a');a.href=url;a.download=(x.name||'document')+'.pdf';document.body.appendChild(a);a.click();a.remove()}}catch(e){toast('Не получилось открыть PDF',true)}}
function imgsOf(tid){return (S.imgs||[]).filter(function(m){return m.tid===tid}).sort(function(a,b){return a.at<b.at?-1:1})}
function imgSrc(m){return m.data||IMGC[m.id]||null}
function imgLoad(m){if(imgSrc(m)||IMGL[m.id]||!live())return;var a=acc();IMGL[m.id]=1;
  (a.mode==='coach'?rpc('ca_img',{p_code:a.code,p_id:m.id}):rpc('ca_client_img',{p_ccode:a.ccode,p_id:m.id})).then(function(d){if(d){IMGC[m.id]=d;safeRender()}},function(){delete IMGL[m.id]})}
function photoBlock(c,t){var l=imgsOf(t.id),ta=' data-c="'+c.id+'" data-t="'+t.id+'"';
  var cells=l.map(function(m){return '<button class="ca-ph" data-act="img-open" data-i="'+m.id+'" aria-label="Открыть фото"><img src="'+esc(m.th||imgSrc(m)||'')+'" alt=""></button>'}).join('')+
    '<button class="ca-ph add" data-act="img-add"'+ta+' aria-label="Добавить фото">'+ic.camera+'<span>Добавить</span></button>';
  return group('Фото'+(l.length?' · '+l.length:''),'<div class="ca-phgrid">'+cells+'</div>',ui.role==='coach'?'Фото видите вы и клиент. Удалить можно только свои.':'Сфотографируйте результат или прикрепите скриншот. Фото увидит коуч. Удалить можно только свои.')}
function imgSheet(){var m=find(S.imgs||[],ui.sheet.i);if(!m)return '';imgLoad(m);var src=imgSrc(m),c=cl(m.cid),mine=m.by===ui.role;
  return '<div class="ca-ov ca-photo" data-act="close"><div class="ca-photobar"><button class="ca-btn-nav" data-act="close">Закрыть</button>'+(mine?'<button class="ca-btn-nav ca-red" data-act="img-del" data-i="'+m.id+'">Удалить</button>':'')+'</div>'+
    '<img class="'+(src?'':'ca-blur')+'" src="'+esc(src||m.th||'')+'" alt="Фото к '+W('заданию','задаче')+'">'+
    '<div class="ca-photocap">'+(m.by==='coach'?(ui.role==='coach'?'Вы':'Коуч'):(ui.role==='client'?'Вы':esc(c?first(c.name):'Клиент')))+' · '+fmtWhen(m.at)+(src?'':' · загружается…')+'</div></div>'}
/* feedback */
function stars(n,act,extra,big){var r='';for(var i=1;i<=5;i++)r+=act?'<button class="ca-star'+(i<=(n||0)?' on':'')+(big?' big':'')+'" data-act="'+act+'" data-v="'+i+'"'+(extra||'')+' aria-label="'+i+' из 5">'+ic.star+'</button>':'<span class="ca-star'+(i<=(n||0)?' on':'')+'">'+ic.star+'</span>';return '<span class="ca-stars">'+r+'</span>'}
function fbOf(c,sid){return (c.fbs||[]).filter(function(f){return sid?f.sid===sid:!f.sid})[0]||null}
function rqDue(c){if(!c||!c.rq||HID['rq-'+c.rq])return false;var f=fbOf(c,null);return !f||f.at<c.rq}
function rqCard(c){var upd=!!fbOf(c,null);return '<div class="ca-row ca-fbcard" style="flex-wrap:wrap;padding:14px 16px"><span class="ca-accent" style="margin:0">'+svgc(ic.star,'ca-ico')+'</span><div class="ca-grow"><div class="ca-head">'+(upd?'Коуч просит обновить отзыв':'Коуч просит отзыв')+newTag('rq-'+c.id)+'</div><div class="ca-sub">'+esc(S.coachName||'Коуч')+' будет рад узнать, как вам работа с ним. Оцените и напишите пару слов, отзыв увидит только коуч.</div></div>'+
  '<div class="ca-rowstack" style="width:100%;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">'+(upd?'<button class="ca-mini pri" data-act="open-review">Открыть отзыв</button>':stars(0,'rv-go','',true))+'<button class="ca-mini" data-act="rq-hide">Не сейчас</button></div></div>'}
function pubLine(f){return f.pub?'<span class="ca-tag ok pub">Можно публиковать</span>':''}
function rvCoachRow(c){var rv=fbOf(c,null),q=c.rq,fresh=q&&(!rv||rv.at<q);
  var r=rv?'<button class="ca-row" data-act="open-rv" data-c="'+c.id+'" style="align-items:flex-start"><span class="ca-accent" style="width:22px">'+ic.star+'</span><div class="ca-grow" style="min-width:0"><div>Отзыв'+newTag('rv-'+c.id)+(fbArch(c,rv)?' <span class="ca-tag">В архиве</span>':'')+'</div><div>'+stars(rv.stars)+' '+pubLine(rv)+'</div><div class="ca-sub ca-clamp3">'+(rv.text?esc(rv.text):'Без текста')+'</div></div>'+ic.chev+'</button>':'';
  if(fresh)r+='<div class="ca-row"><span class="ca-sub" style="width:22px;margin:0">'+ic.star+'</span><div class="ca-grow"><div>'+(rv?'Попросили обновить отзыв':'Отзыв запрошен')+'</div><div class="ca-sub">'+fmtWhen(q)+' · ждём ответа</div></div><button class="ca-mini" data-act="rq-cancel" data-c="'+c.id+'">Отменить</button></div>';
  else if(!rv)r+='<button class="ca-row ca-accent" data-act="rq-send" data-c="'+c.id+'"><span style="width:22px">'+ic.star+'</span>Запросить отзыв</button>';
  return r}
function fbArch(c,f){return !!(c&&f&&c.rvArch&&c.rvArch===f.at)}
function liveFb(){return allFb().filter(function(x){return !fbArch(x.c,x.f)})}
function allFb(){var r=[];S.clients.forEach(function(c){var f=fbOf(c,null);if(f)r.push({c:c,f:f})});return r.sort(function(a,b){return a.f.at<b.f.at?1:-1})}
function avgStars(l){var v=l.filter(function(x){return x.f.stars}).map(function(x){return x.f.stars});return v.length?(v.reduce(function(a,b){return a+b},0)/v.length):null}
function reviewsView(){seeEv(function(e){return e.k==='fb'});var all=allFb(),l=all.filter(function(x){return !fbArch(x.c,x.f)}),arc=all.filter(function(x){return fbArch(x.c,x.f)}),body='<div style="height:12px"></div>',av=avgStars(l),
    wait=S.clients.filter(function(c){var f=fbOf(c,null);return c.rq&&!f}).sort(function(a,b){return a.rq<b.rq?1:-1});
  if(!all.length&&!wait.length)return {title:'Отзывы',left:backBtn,body:'<div class="ca-empty">'+ic.star+'<b>Отзывов пока нет</b>Клиент может оставить отзыв, только когда вы попросите. Откройте карточку клиента и нажмите «Запросить отзыв» в блоке «От клиента».</div>'};
  if(av)body+=group('','<div class="ca-row" style="padding:14px 16px"><div class="ca-grow"><div style="font-size:28px;font-weight:700">'+av.toFixed(1).replace('.',',')+'</div><div class="ca-sub">Средняя оценка · '+l.length+' '+plural(l.length,'отзыв','отзыва','отзывов')+'</div></div>'+stars(Math.round(av))+'</div>');
  function row(x){return '<button class="ca-row" style="align-items:flex-start" data-act="open-rv" data-c="'+x.c.id+'">'+cAva(x.c,36)+'<div class="ca-grow" style="min-width:0"><div class="ca-head">'+esc(x.c.name)+newTag('rv-'+x.c.id)+'</div><div>'+stars(x.f.stars)+' '+pubLine(x.f)+'</div>'+(x.f.text?'<div class="ca-sub ca-clamp3">'+esc(x.f.text)+'</div>':'')+'<div class="ca-sub">'+fmtWhen(x.f.at)+'</div></div>'+ic.chev+'</button>'}
  if(l.length)body+=group('Отзывы клиентов',l.map(row).join(''),'Отзыв и оценка о вас как о коуче. Клиент может изменить или удалить свой отзыв.');
  if(arc.length)body+=group('Архив',arc.map(row).join(''),'Эти отзывы не учитываются в средней оценке. Если клиент обновит отзыв, он снова попадёт в общий список.');
  if(wait.length)body+=group('Ждём отзыва',wait.map(function(c){return '<button class="ca-row" data-act="open-client" data-c="'+c.id+'">'+cAva(c,36)+'<div class="ca-grow"><div>'+esc(c.name)+'</div><div class="ca-sub">Запрошен '+fmtWhen(c.rq)+'</div></div>'+ic.chev+'</button>'}).join(''),'Клиент видит просьбу на главной. Отменить запрос можно в его карточке.');
  return {title:'Отзывы',left:backBtn,body:body}}
function rvcView(cid){var c=cl(cid),f=c&&fbOf(c,null);if(!c)return {title:'',left:backBtn,body:''};seeEv(function(e){return e.tid==='rv-'+cid});
  if(!f)return {title:'Отзыв',left:backBtn,body:'<div class="ca-empty">'+ic.star+'<b>Отзыва нет</b>Клиент удалил отзыв или ещё не написал его.</div>'+group('','<button class="ca-row ca-accent" style="justify-content:center" data-act="open-client" data-c="'+c.id+'">Открыть карточку клиента</button>')};
  var body='<div style="height:12px"></div>';
  body+=group('','<button class="ca-row" data-act="open-client" data-c="'+c.id+'">'+cAva(c,44)+'<div class="ca-grow"><div class="ca-head">'+esc(c.name)+'</div><div class="ca-sub">Открыть карточку клиента</div></div>'+ic.chev+'</button>');
  body+=group('Отзыв'+newTag('rv-'+c.id),'<div class="ca-row" style="display:block;line-height:1.45">'+stars(f.stars)+(f.text?'<div class="ca-mt6" style="white-space:pre-wrap">'+esc(f.text)+'</div>':'<div class="ca-sub ca-mt6">Клиент поставил оценку без текста</div>')+'<div class="ca-sub" style="margin-top:8px">'+fmtWhen(f.at)+'</div></div>',null,'client');
  if(!psy())body+=group('Публикация',f.pub?'<div class="ca-row"><div class="ca-grow">Клиент разрешил публиковать отзыв в соцсетях</div><span class="ca-tag ok">Можно</span></div>'+(f.text?'<button class="ca-row ca-accent" data-act="rv-copy" data-c="'+c.id+'"><span style="width:22px">'+ic.pen+'</span>Скопировать текст для поста</button>':''):
    '<div class="ca-row"><div class="ca-grow ca-sub" style="margin:0">Клиент не давал разрешения публиковать отзыв. Без согласия отзыв видите только вы.</div></div>');
  var q=c.rq&&c.rq>f.at,ar=fbArch(c,f);
  body+=group('',ar?'<div class="ca-row"><div class="ca-grow"><div>Отзыв в архиве</div><div class="ca-sub">Не учитывается в средней оценке</div></div><button class="ca-mini" data-act="rv-arch" data-c="'+c.id+'" data-v="0">Вернуть</button></div>':'<button class="ca-row ca-accent" data-act="rv-arch" data-c="'+c.id+'" data-v="1"><span style="width:22px">'+ic.box+'</span>Убрать в архив</button>',ar?'':'Отзыв останется у вас, но не будет учитываться в средней оценке. Клиент об этом не узнает.');
  body+=group('',q?'<div class="ca-row"><div class="ca-grow"><div>Попросили обновить отзыв</div><div class="ca-sub">'+fmtWhen(c.rq)+' · ждём ответа</div></div><button class="ca-mini" data-act="rq-cancel" data-c="'+c.id+'">Отменить</button></div>':'<button class="ca-row ca-accent" data-act="rq-send" data-c="'+c.id+'"><span style="width:22px">'+ic.star+'</span>Попросить обновить отзыв</button>','Например, через несколько месяцев работы. Клиент увидит просьбу на главной.');
  return {title:'Отзыв',left:backBtn,body:body}}
function reviewView(){var c=me();if(!c)return {title:'',left:backBtn,body:''};var f=fbOf(c,null),d=ui.rvd,body='<div style="height:12px"></div>';seeEv(function(e){return e.k==='fb'});
  if(!f&&!c.rq)return {title:'Отзыв о коуче',left:backBtn,body:'<div class="ca-empty">'+ic.star+'<b>Пока не нужно</b>Когда коуч попросит отзыв, вы увидите просьбу на главной.</div>'};
  if(!f&&!d)d=ui.rvd={stars:0,text:'',pub:false};
  if(d){
    body+=group('Ваша оценка коучу','<div class="ca-row" style="justify-content:center">'+stars(d.stars,'rv-star','',true)+'</div>','Оценка работы '+esc(S.coachName||'коуча')+' как специалиста, а не отдельной сессии.');
    body+=group('Отзыв','<textarea class="ca-ta" maxlength="1000" rows="4" data-input="rvtext" placeholder="Что изменилось за время работы, что ценно, что можно улучшить">'+esc(d.text||'')+'</textarea>'+
      (psy()?'':'<label class="ca-row"><span class="ca-grow">Коуч может опубликовать отзыв в соцсетях<div class="ca-sub">С вашим именем. Можно выключить в любой момент</div></span><span class="ca-switch"><input type="checkbox" data-input="rvpub" '+(d.pub?'checked':'')+'><span></span></span></label>'),'Отзыв увидит только коуч, с вашим именем. Изменить или удалить его можно в любой момент.');
    body+=group('','<button class="ca-row ca-accent" style="justify-content:center;font-weight:600" data-act="rv-send">'+(d.edit?'Сохранить':'Отправить отзыв')+'</button>'+(d.edit||c.rq?'<button class="ca-row" style="justify-content:center" data-act="rv-cancel">Отмена</button>':''));
    return {title:d.edit?'Изменить отзыв':'Отзыв о коуче',left:backBtn,body:body}}
  body+=group('Ваш отзыв','<div class="ca-row" style="display:block;line-height:1.45">'+stars(f.stars)+(f.text?longTxt(f.text,'rv-me','ca-mt6'):'<div class="ca-sub ca-mt6">Без текста</div>')+'<div class="ca-sub" style="margin-top:8px">Отправлен '+fmtWhen(f.at)+'</div></div>'+
    '<div class="ca-row"><div class="ca-grow ca-sub" style="margin:0">'+(f.pub?'Вы разрешили коучу публиковать отзыв в соцсетях':'Публиковать отзыв коуч не может')+'</div></div>',rqDue(c)?'Коуч просит обновить отзыв: нажмите «Изменить».':'Отзыв видит только коуч.','client');
  body+=group('','<button class="ca-row ca-accent" style="justify-content:center" data-act="rv-edit">Изменить</button><button class="ca-row ca-red" style="justify-content:center" data-act="rv-del-ask">Удалить отзыв</button>');
  return {title:'Отзыв о коуче',left:backBtn,body:body}}
/* diary */
var MOODS=['😞','😕','😐','🙂','😄'],MOODN=['Очень плохо','Так себе','Нормально','Хорошо','Отлично'];
/* v74 (COACH-181): optional title of a diary entry. Volodya and Zhenya have not agreed on it: false hides the field and the titles */
var DY_TITLE=true;
function dyT(e){return DY_TITLE&&e?String(e.title||'').trim():''}
function dyHas(e){return !!(e&&(e.mood||String(e.text||'').trim()||dyT(e)))}
function dyOf(c,k){return (c.diary||[]).filter(function(x){return x.day===k})[0]||null}
function dyEnsure(c,k){var e=dyOf(c,k);if(!e){e={day:k,mood:null,text:'',shared:false,at:isoNow()};c.diary=c.diary||[];c.diary.push(e)}return e}
function dyDay(k){var d=new Date(k+'T00:00');return k===todayKey()?'Сегодня':k===keyOff(-1)?'Вчера':cap(FD.format(d))}
function moodPick(e,k){return '<div class="ca-moods">'+MOODS.map(function(m,i){return '<button class="ca-mood'+(e&&e.mood===i+1?' on':'')+'" data-act="dy-mood" data-k="'+k+'" data-v="'+(i+1)+'" aria-label="'+MOODN[i]+'">'+m+'</button>'}).join('')+'</div>'}
function dyList(c,co){return (c.diary||[]).filter(function(e){return dyHas(e)&&(!co||e.shared)}).sort(function(a,b){return a.day<b.day?1:-1})}
function moodStrip(c,co){var l=[];for(var i=13;i>=0;i--){var k=keyOff(-i),e=dyOf(c,k);if(co&&e&&!e.shared)e=null;l.push('<div class="ca-mcol" title="'+k+'"><i style="height:'+(e&&e.mood?6+e.mood*8:3)+'px" class="'+(e&&e.mood?'m'+e.mood:'')+'"></i><span>'+new Date(k+'T00:00').getDate()+'</span></div>')}
  return '<div class="ca-row" style="display:block"><div class="ca-sub" style="margin:0 0 6px">Настроение за 2 недели</div><div class="ca-mstrip">'+l.join('')+'</div></div>'}
function dyRow(c,e,co){return '<button class="ca-row" data-act="open-dentry" data-c="'+c.id+'" data-n="'+e.day+'" style="align-items:flex-start"><span class="ca-moodi">'+(e.mood?MOODS[e.mood-1]:'·')+'</span><div class="ca-grow" style="min-width:0"><div class="ca-head">'+dyDay(e.day)+(co?newTag('dy-'+c.id+'-'+e.day):'')+'</div><div class="ca-sub ca-clamp3">'+(dyT(e)||String(e.text||'').trim()?withT(dyT(e),e.text):e.mood?MOODN[e.mood-1]:'')+'</div>'+(!co&&e.shared?'<div class="ca-sub ca-accent">видит коуч</div>':'')+'</div>'+ic.chev+'</button>'}
function diaryView(cid){var co=ui.role==='coach',c=co?cl(cid):me();if(!c)return {title:'',left:backBtn,body:''};
  var body='<div style="height:12px"></div>',l=dyList(c,co);
  if(co){seeEv(function(e){return e.k==='dy'&&e.cid===c.id});
    if(!l.length)return {title:'Дневник',left:backBtn,body:'<div class="ca-empty">'+ic.smile+'<b>Записей пока нет</b>Здесь появятся записи, которыми '+esc(first(c.name))+' поделится с вами.</div>'};
    body+=group(esc(c.name),moodStrip(c,true)+l.map(function(e){return dyRow(c,e,true)}).join(''),'Только записи, которыми клиент поделился. Остальные видит только он.');
    return {title:'Дневник',left:backBtn,body:body}}
  var t=todayKey(),te=dyOf(c,t);
  body+=group('Сегодня, '+FD.format(new Date()),'<div class="ca-row" style="display:block">'+moodPick(te,t)+'</div><button class="ca-row ca-accent" data-act="open-dentry" data-c="'+c.id+'" data-n="'+t+'"><span style="width:22px">'+ic.pen+'</span><div class="ca-grow">'+(te&&(dyT(te)||String(te.text||'').trim())?'Дописать запись':'Записать мысли')+'</div>'+ic.chev+'</button>','Отметьте настроение и запишите, что произошло, что поняли, за что благодарны.');
  var old=l.filter(function(e){return e.day!==t||dyT(e)||String(e.text||'').trim()});
  if(psy())body+=obsBlock(c);
  if(l.length)body+=group('Записи',moodStrip(c,false)+old.map(function(e){return dyRow(c,e,false)}).join(''),'Записи видите только вы. Если хотите, откройте запись и покажите её коучу.');
  return {title:'Дневник',left:backBtn,body:body}}
function dentryView(cid,k){var co=ui.role==='coach',c=co?cl(cid):me();if(!c)return {title:'',left:backBtn,body:''};var e=dyOf(c,k);
  if(co){if(!e||!e.shared)return {title:'',left:backBtn,body:'<div class="ca-empty"><b>Запись недоступна</b></div>'};
    return {title:dyDay(k),left:backBtn,body:'<div style="height:12px"></div>'+group('',(e.mood?'<div class="ca-row"><span class="ca-moodi">'+MOODS[e.mood-1]+'</span><div class="ca-grow">'+MOODN[e.mood-1]+'</div></div>':'')+(dyT(e)||String(e.text||'').trim()?'<div class="ca-row" style="display:block;line-height:1.45">'+titleHtml(dyT(e))+(String(e.text||'').trim()?longTxt(e.text,'dy-'+k):'')+'</div>':''),'Изменено '+fmtWhen(e.at),'client')}}
  var body='<div style="height:12px"></div>';
  body+=group('Настроение','<div class="ca-row" style="display:block">'+moodPick(e,k)+'</div>');
  body+=group('Запись',(DY_TITLE?'<div class="ca-row"><input class="ca-input ca-ntitle sm" data-input="dytitle" data-k="'+k+'" maxlength="200" placeholder="Заголовок, необязательно" value="'+esc(e?e.title||'':'')+'" aria-label="Заголовок записи" autocomplete="off"></div>':'')+'<textarea class="ca-ta" rows="5" data-input="dytext" data-k="'+k+'" placeholder="Что сегодня произошло? Что получилось, что было трудно, что поняли?">'+esc(e?e.text:'')+'</textarea>','Сохраняется само.');
  body+=group('','<label class="ca-row"><span class="ca-grow">Показать коучу</span><span class="ca-switch"><input type="checkbox" data-input="dyshared" data-k="'+k+'" '+(e&&e.shared?'checked':'')+'><span></span></span></label>','Коуч увидит эту запись в вашей карточке. Выключите, и она снова станет только вашей.');
  if(dyHas(e))body+=group('','<button class="ca-row ca-red" style="justify-content:center" data-act="dy-del" data-k="'+k+'">Удалить запись</button>');
  return {title:dyDay(k),left:backBtn,body:body}}
/* v61 (P-4, COACH-198): «Самонаблюдение», a second kind of diary entry for clients of a psychologist (kind 'obs', schema v17) */
var OBF=[['sit','Ситуация','Где я был, что происходило?'],['th','Мысли','Что я подумал в этот момент?'],['feel','Чувства','Что я почувствовал?'],['body','Тело','Что было в теле: напряжение, дыхание, сердце?'],['act','Что я сделал','Как я поступил и что было потом?']];
function obsOf(c,id){return find(c.obs||[],id)}
function obsList(c,co){return (c.obs||[]).filter(function(o){return (!co||o.shared)&&OBF.some(function(f){return String(o[f[0]]||'').trim()})}).sort(function(a,b){return String(b.at).localeCompare(String(a.at))})}
function obsTitle(o){var t=String(o.sit||o.th||o.feel||'').trim().split('\n')[0];return t?esc(t.length>60?t.slice(0,60)+'…':t):'Без описания'}
function obsRow(c,o,co){return '<button class="ca-row" data-act="open-obs" data-c="'+c.id+'" data-n="'+o.id+'" style="align-items:flex-start"><span class="ca-accent">'+svgc(ic.note,'ca-ico')+'</span><div class="ca-grow" style="min-width:0"><div class="ca-head ca-clamp3">'+obsTitle(o)+'</div><div class="ca-sub">'+dyDay(o.day)+(o.fe!=null?' · чувства '+o.fe+' из 10':'')+(!co&&o.shared?' · <span class="ca-accent">видит психолог</span>':'')+'</div></div>'+ic.chev+'</button>'}
function obsBlock(c){var l=obsList(c,false);
  return group('Самонаблюдение',l.slice(0,5).map(function(o){return obsRow(c,o,false)}).join('')+'<button class="ca-row ca-accent" data-act="new-obs"><span style="width:22px">'+ic.plus+'</span>Новая запись</button>'+(l.length>5?'<button class="ca-row ca-accent" data-act="open-obsl" data-c="'+c.id+'"><span style="width:22px"></span><div class="ca-grow">Все записи</div><span class="ca-sub" style="margin:0">'+l.length+'</span>'+ic.chev+'</button>':''),'Когда что-то задело, запишите ситуацию, мысли, чувства, тело и что вы сделали. Записи видите только вы, пока не поделитесь.')}
function obsListView(cid){var co=ui.role==='coach',c=co?cl(cid):me();if(!c)return {title:'',left:backBtn,body:''};var l=obsList(c,co);
  if(!l.length)return {title:'Самонаблюдение',left:backBtn,body:'<div class="ca-empty">'+ic.note+'<b>Записей пока нет</b>'+(co?'Здесь появятся записи самонаблюдения, которыми '+esc(first(c.name))+' поделится с вами.':'Запишите первую ситуацию.')+'</div>'};
  return {title:'Самонаблюдение',left:backBtn,body:'<div style="height:12px"></div>'+group(co?esc(c.name):'',l.map(function(o){return obsRow(c,o,co)}).join(''),co?'Только записи, которыми клиент поделился.':'')}}
function obsView(cid,id){var co=ui.role==='coach',c=co?cl(cid):me(),o=c&&obsOf(c,id);
  if(!o||(co&&!o.shared))return {title:'',left:backBtn,body:'<div class="ca-empty"><b>Запись недоступна</b></div>'};
  var body='<div style="height:12px"></div>',a=' data-n="'+o.id+'"';
  if(co){seeEv(function(e){return e.k==='ob'&&e.tid===o.id});body+=group('',OBF.map(function(f){var v=String(o[f[0]]||'').trim();return v||f[0]==='feel'&&o.fe!=null?'<div class="ca-row" style="display:block;line-height:1.45"><div class="ca-sub" style="margin:0 0 4px">'+f[1]+(f[0]==='feel'&&o.fe!=null?' · '+o.fe+' из 10':'')+'</div>'+(v?longTxt(v,'ob-'+o.id+f[0]):'')+'</div>':''}).join(''),'Изменено '+fmtWhen(o.at),'client');
    return {title:dyDay(o.day),left:backBtn,body:body}}
  OBF.forEach(function(f){body+=group(f[1],'<textarea class="ca-ta" rows="3" maxlength="2000" data-input="obtxt" data-f="'+f[0]+'"'+a+' placeholder="'+f[2]+'">'+esc(o[f[0]]||'')+'</textarea>'+
    (f[0]==='feel'?'<div class="ca-row"><div class="ca-grow">Насколько сильно <span class="ca-num">'+(o.fe!=null?o.fe+' из 10':'не отмечено')+'</span></div>'+stepper('ob-fe',o.fe==null?5:o.fe,o.fe==null?-1:0,10,a)+'</div>':''))});
  body+=group('','<label class="ca-row"><span class="ca-grow">Поделиться с психологом</span><span class="ca-switch"><input type="checkbox" data-input="obshared"'+a+' '+(o.shared?'checked':'')+'><span></span></span></label>','Психолог увидит запись в вашей карточке и перед ближайшей сессией. Выключите, и она снова станет только вашей.');
  body+=group('','<button class="ca-row ca-red" style="justify-content:center" data-act="ob-del"'+a+'>Удалить запись</button>');
  return {title:dyDay(o.day),left:backBtn,body:body}}
function obsCoachRow(c){var l=obsList(c,true),lo=l[0];return '<button class="ca-row" data-act="open-obsl" data-c="'+c.id+'"><span class="ca-accent">'+svgc(ic.note,'ca-ico')+'</span><div class="ca-grow"><div>Самонаблюдение</div><div class="ca-sub">'+(l.length?l.length+' '+plural(l.length,'запись','записи','записей')+', последняя '+dyDay(lo.day).toLowerCase():'Клиент пока не делился записями')+'</div></div>'+ic.chev+'</button>'}
/* entries shared since the last past session, for the next session */
function obsToDiscuss(c,s){var ns=nextSession(c);if(!ns||ns.id!==s.id)return '';var lp=lastPast(c),from=lp?new Date(lp.date).getTime():0;
  var l=obsList(c,true).filter(function(o){return new Date(o.at).getTime()>from});if(!l.length)return '';
  return group('Что обсудить',l.map(function(o){return obsRow(c,o,true)}).join(''),'Записи самонаблюдения, которыми клиент поделился после прошлой сессии.')}
function diaryCard(c){var t=todayKey(),te=dyOf(c,t);
  return group('Дневник','<div class="ca-row" style="display:block"><div class="ca-sub" style="margin:0 0 8px">'+(te&&te.mood?'Сегодня: '+MOODN[te.mood-1].toLowerCase()+'. Можно записать пару строк.':'Как вы сегодня?')+'</div>'+moodPick(te,t)+'</div><button class="ca-row ca-accent" data-act="open-diary"><span style="width:22px">'+ic.pen+'</span><div class="ca-grow">Открыть дневник</div>'+ic.chev+'</button>')}
/* coach page for the client, profile */
function coachPage(){var p=prof(),co=ui.role==='coach',body='<div style="height:12px"></div>';
  body+='<div class="ca-profhead">'+coachAva(96)+'<div class="ca-profn">'+esc(S.coachName||'Коуч')+'</div>'+'</div>';
  var cr='';if(p.contact)cr+='<div class="ca-row"><span class="ca-grow">Связь</span><span class="ca-val">'+contactHtml(p.contact)+'</span></div>';
  if(webHref(p.web))cr+='<div class="ca-row"><span class="ca-grow">Сайт</span><a class="ca-val ca-accent" style="max-width:60%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" href="'+esc(webHref(p.web))+'" target="_blank" rel="noopener">'+esc(webShow(p.web))+'</a></div>';
  if(p.tz)cr+='<div class="ca-row" style="align-items:flex-start"><span class="ca-grow">Часовой пояс</span><span class="ca-val" style="text-align:right;max-width:60%">'+esc(tzLine(p.tz))+'</span></div>';
  if(cr)body+=group('',cr);
  if(p.about)body+=group('О себе','<div class="ca-row" style="display:block;line-height:1.45">'+longTxt(p.about,'pf-about')+'</div>','','coach');
  if(p.approach)body+=group('Специализация и подход','<div class="ca-row" style="display:block;line-height:1.45">'+longTxt(p.approach,'pf-approach')+'</div>','','coach');
  var fr='<div class="ca-row"><span class="ca-grow">Длительность сессии</span><span class="ca-val">'+fmtDur(S.settings.duration)+'</span></div>';
  if(p.format)fr+='<div class="ca-row" style="align-items:flex-start"><span class="ca-grow">Формат</span><span class="ca-val" style="text-align:right;max-width:60%">'+esc(p.format)+'</span></div>';
  if(p.price&&!tariffs().length)fr+='<div class="ca-row" style="align-items:flex-start"><span class="ca-grow">Стоимость</span><span class="ca-val" style="text-align:right;max-width:60%">'+esc(p.price)+'</span></div>';
  body+=group('Формат работы',fr);
  if(tariffs().length)body+=group('Стоимость',tarRows(false),'Оплата напрямую коучу. Пакет оплачивается сразу, сессии из него списываются по мере встреч.');
  if(p.rules)body+=group('Правила переноса и отмены','<div class="ca-row" style="display:block;line-height:1.45">'+longTxt(p.rules,'pf-rules')+'</div>','','coach');
  var dl=docsAll().filter(function(x){return x.share});if(dl.length)body+=group('Документы',dl.map(docRow).join(''),co?'Клиенты видят здесь только документы с отметкой «Показывать клиентам».':'Сертификаты и дипломы коуча.');
  if(!co)body+=group('','<button class="ca-row ca-accent" data-act="tab" data-v="booking"><span style="width:22px">'+ic.calPlus+'</span><div class="ca-grow">Записаться на сессию</div>'+ic.chev+'</button>'+(me()&&(fbOf(me(),null)||me().rq)?'<button class="ca-row ca-accent" data-act="open-review"><span style="width:22px">'+ic.star+'</span><div class="ca-grow">'+(fbOf(me(),null)?'Мой отзыв':'Оставить отзыв')+'</div>'+ic.chev+'</button>':''));
  else body+='<p class="ca-gf" style="margin:0 16px 24px">Так ваш профиль видят клиенты. Поменять можно в «Профиле».</p>';
  return {title:co?'Как видят клиенты':'Мой коуч',left:backBtn,body:body}}
function settings(){
  var a=acc(),body='',nm=whoName(),co=ui.role==='coach',p=prof(),m=me(),ct=co?p.contact:(m&&m.contact),tz=co?p.tz:(m&&m.tz);
  var hasAva=!!myAva();
  body+='<div class="ca-profhead"><button class="ca-avabtn" data-act="ava-menu" aria-label="Фото профиля">'+avatar(nm,96,ui.role,myAva())+'<span class="ca-avacam">'+ic.camera+'</span></button>'+
    '<input class="ca-input ca-profname" data-input="myname" value="'+esc(nm)+'" placeholder="Ваше имя" aria-label="Имя"><div class="ca-sub" style="text-align:center">'+rolePill(myRole())+(whoExtra()?' '+esc(whoExtra()):'')+'</div>'+
    '<button class="ca-link" data-act="ava-menu">'+(hasAva?'Изменить фото':'Добавить фото')+'</button></div>';
  body+=group('Контакты','<div class="ca-row"><span style="width:110px;flex:none">Связь</span><input class="ca-input" data-input="pcontact" value="'+esc(ct||'')+'" placeholder="Телефон или @telegram" maxlength="200"></div>'+(co?'<div class="ca-row"><span style="width:110px;flex:none">Ссылка</span><input class="ca-input" data-input="pweb" type="url" inputmode="url" autocapitalize="off" value="'+esc(p.web||'')+'" placeholder="Сайт или страница, например mysite.ru" maxlength="300"></div>':'')+
    field('Часовой пояс',tzSelect(tz||devTz())),co?'Клиенты видят это в разделе «Мой коуч». Время сессий в приложении всегда показывается по часам телефона.':'Коуч видит это в вашей карточке, чтобы знать, как с вами связаться и который у вас час.');
  if(co){var wk0=week(),ol0=offList();
    body+=group('Работа','<button class="ca-row" data-act="open-calset"><span class="ca-accent" style="width:22px">'+ic.clock+'</span><div class="ca-grow">Рабочее время и календарь<div class="ca-sub">'+(wk0.length?wk0.map(function(r){return daysLabel(r.days)+' '+r.from+'–'+r.to}).join(', '):'Не задано')+'</div></div>'+(ol0.length?'<span class="ca-val ca-orange">'+ol0.length+' не разобр.</span>':'')+ic.chev+'</button>'+
      '<button class="ca-row" data-act="focus-rules"><span class="ca-accent" style="width:22px">'+ic.note+'</span><div class="ca-grow">Правила отмены и переноса</div><span class="ca-val">'+(String(p.rules||'').trim()?'Заданы':'<span class="ca-orange">Не заданы</span>')+'</span>'+ic.chev+'</button>',
      'Шаблон недели, выходные, отпуск, длительность сессии. Сюда же ведёт шестерёнка в календаре.');
    body+=group('О себе','<textarea class="ca-ta" maxlength="2000" data-input="pabout" placeholder="Коротко о себе: опыт, образование, с чем приходят клиенты">'+esc(p.about||'')+'</textarea>');
    body+=group('Специализация и подход','<textarea class="ca-ta" maxlength="1000" data-input="papproach" placeholder="'+(psy()?'Например: КПТ, работа с тревогой и самооценкой, взрослые от 18 лет':'Например: карьерный коучинг, ICF, работаю через цели и маленькие шаги')+'">'+esc(p.approach||'')+'</textarea>');
    body+=group('Стоимость',tarRows(true)+(p.price&&!tariffs().length?'<div class="ca-row" style="display:block"><div class="ca-sub" style="margin:0">Сейчас клиенты видят текст: «'+esc(p.price)+'». Добавьте варианты, и он заменится.</div></div>':'')+
      '<button class="ca-row ca-accent" data-act="tar-new"><span style="width:22px">'+ic.plus+'</span>Добавить вариант</button>','Цена и длительность задаются отдельно. Пакет: несколько сессий по одной цене. Если у вариантов разная длительность, клиент выберет её при записи.');
    body+=group('Формат и расписание','<div class="ca-row"><span style="width:110px;flex:none">Формат</span><input class="ca-input" data-input="pformat" value="'+esc(p.format||'')+'" placeholder="Онлайн в Zoom или лично" maxlength="200"></div>'+
      '<button class="ca-row" data-act="open-calset"><div class="ca-grow">Длительность и расписание</div><span class="ca-val">'+fmtDur(S.settings.duration)+'</span>'+ic.chev+'</button>','Длительность из расписания подставляется в запись по умолчанию. Оплаты в приложении нет: отмечайте её в сессиях.');
    body+=group('Правила отмены и переноса','<textarea class="ca-ta" id="ca-prules" maxlength="1000" data-input="prules" placeholder="Например: бесплатно за 24 часа, позже сессия считается проведённой">'+esc(p.rules||'')+'</textarea>','Клиенты видят правила в разделе «Мой коуч» и при записи.');
    var fl=liveFb(),av=avgStars(fl);
    body+=group('','<button class="ca-row" data-act="open-coachp"><span class="ca-accent" style="width:22px">'+ic.person+'</span><div class="ca-grow">Как меня видят клиенты</div>'+ic.chev+'</button>'+
      '<button class="ca-row" data-act="open-reviews"><span class="ca-accent" style="width:22px">'+ic.star+'</span><div class="ca-grow">Отзывы'+(unreadEv(function(e){return e.k==='fb'}).length?'<span class="ca-new">Новое</span>':'')+'</div><span class="ca-val">'+(av?av.toFixed(1).replace('.',',')+' ★ · ':'')+fl.length+'</span>'+ic.chev+'</button>'+
      '<button class="ca-row" data-act="open-docs"><span class="ca-accent" style="width:22px">'+ic.note+'</span><div class="ca-grow">Документы<div class="ca-sub">Сертификаты и дипломы</div></div><span class="ca-val">'+(S.docs||[]).length+'</span>'+ic.chev+'</button>');
  }else if(m){
    var rv=fbOf(m,null);
    body+=group('','<button class="ca-row" data-act="open-coachp">'+coachAva(36)+'<div class="ca-grow"><div>Мой коуч</div><div class="ca-sub">'+esc(S.coachName||'Коуч')+'</div></div>'+ic.chev+'</button>'+
      '<button class="ca-row" data-act="open-diary"><span class="ca-accent" style="width:22px">'+ic.smile+'</span><div class="ca-grow">Дневник</div><span class="ca-val">'+dyList(m).length+'</span>'+ic.chev+'</button>'+
      (S.intake&&S.intake.questions.length||m.intake?'<button class="ca-row" data-act="open-intake"><span class="ca-accent" style="width:22px">'+ic.pen+'</span><div class="ca-grow">Анкета знакомства</div><span class="ca-val">'+(m.intake&&m.intake.sent?'Отправлена':'Не заполнена')+'</span>'+ic.chev+'</button>':'')+
      (rv||m.rq?'<button class="ca-row" data-act="open-review"><span class="ca-accent" style="width:22px">'+ic.star+'</span><div class="ca-grow">Отзыв о коуче</div><span class="ca-val">'+(rv&&rv.stars?rv.stars+' ★':'Коуч просит')+'</span>'+ic.chev+'</button>':''));
  }
  body+=group('','<button class="ca-row" data-act="app-fb"><span class="ca-accent" style="width:22px">'+ic.send+'</span><div class="ca-grow">Написать отзыв о приложении</div>'+ic.chev+'</button>','Что неудобно, чего не хватает, что понравилось. Читают разработчики приложения.');
  body+=group('','<button class="ca-row" data-act="open-look"><span class="ca-accent" style="width:22px">'+ic.paint+'</span><div class="ca-grow">Оформление</div><span class="ca-val">'+esc(lookName())+'</span>'+ic.chev+'</button>','Тема, акцентный цвет и шрифт.');
  body+=group('','<button class="ca-row" data-act="open-notif"><span class="ca-accent" style="width:22px">'+ic.bell+'</span><div class="ca-grow">Уведомления</div>'+ic.chev+'</button>'+(co?'<button class="ca-row" data-act="open-ckl"><span class="ca-accent" style="width:22px">'+ic.check+'</span><div class="ca-grow">Чек-листы<div class="ca-sub">Знакомство и после сессии</div></div>'+ic.chev+'</button><button class="ca-row" data-act="open-tpls"><span class="ca-accent" style="width:22px">'+svgc(ic.pen,'ca-ico')+'</span><div class="ca-grow">Шаблоны '+W('заданий','задач')+'<div class="ca-sub">'+W('Задания','Задачи')+', которые вы даёте часто</div></div><span class="ca-val">'+tplGet().length+'</span>'+ic.chev+'</button>':''));
  if(co){var iq=S.intake||{on:false,questions:[]};
    body+=group('Анкета перед первой сессией','<label class="ca-row"><span class="ca-grow">Выдавать новым клиентам</span><span class="ca-switch"><input type="checkbox" data-input="intake-on" '+(iq.on?'checked':'')+'><span></span></span></label>'+
      '<button class="ca-row" data-act="open-qedit"><div class="ca-grow">Вопросы</div><span class="ca-val">'+iq.questions.length+'</span>'+ic.chev+'</button>',
      'Новый клиент получит анкету сразу после приглашения. Ответы появятся в его карточке до первой встречи, и на сессии не нужно тратить время на знакомство.');}
  var rsw=roleSwitch();if(rsw)body+=group('Роль',rsw,keepText('Переключает между вашими аккаунтами. Клиенты и записи у каждого свои.'));
  if(co&&a.mode==='coach'&&AU&&!psy()&&!roleAccs('psy').length)body+=group('Психолог','<button class="ca-row ca-accent" data-act="new-psy"><span style="width:22px">'+ic.plus+'</span><div class="ca-grow">Создать аккаунт психолога</div>'+ic.chev+'</button>',
    'Если вы ещё и психолог: отдельный аккаунт под этой же почтой, со своими клиентами, ценами и расписанием. Переключаться можно здесь, в «Роль».');
  body+=loginGroup(a);
  if(a.mode==='demo'){
    body+=group('Режим работы','<div class="ca-row"><span class="ca-accent">'+svgc(ic.person,'ca-ico')+'</span><div class="ca-grow">Демо-режим<div class="ca-sub">Тестовые данные хранятся только в этом браузере</div></div></div>'+
      '<button class="ca-row ca-accent" data-act="new-space"><span style="width:22px">'+ic.cloud+'</span><div class="ca-grow">Создать общий кабинет</div>'+ic.chev+'</button>',
      'Общий кабинет хранится в облаке. Клиенты заходят по ссылке-приглашению со своих телефонов и видят только свои '+W('задания','задачи')+', цели и запись. Пока это тестовый сервер: не вносите настоящие данные клиентов.');
    body+=group('','<button class="ca-row ca-red" style="justify-content:center" data-act="reset">Сбросить демо-данные</button>');
  }else if(a.mode==='coach'){
    var ok=ui.sync!=='err';
    body+=group('Общий кабинет','<div class="ca-row"><span class="'+(ok?'ca-green':'ca-red')+'">'+svgc(ic.cloud,'ca-ico')+'</span><div class="ca-grow">Синхронизация<div class="ca-sub">'+(ok?'Работает: изменения видны клиентам':'Нет связи с сервером')+'</div></div></div>'+
      '<button class="ca-row ca-accent" data-act="coach-link"><span style="width:22px">'+ic.link+'</span><div class="ca-grow">Войти с другого устройства</div>'+ic.chev+'</button>',
      'Ссылка для входа коуча открывает весь кабинет. Не отправляйте её клиентам.');
    body+=group('','<button class="ca-row ca-red" style="justify-content:center" data-act="forget">Выйти: убрать кабинет с этого устройства</button>');
  }else{
    body+=group('Синхронизация','<div class="ca-row"><span class="'+(ui.sync==='err'?'ca-red':'ca-green')+'">'+svgc(ic.cloud,'ca-ico')+'</span><div class="ca-grow">'+(ui.sync==='err'?'Нет связи с сервером':'Работает')+'</div></div>');
    body+=group('','<button class="ca-row ca-red" style="justify-content:center" data-act="forget">Выйти из кабинета на этом устройстве</button>');
  }
  body+='<p class="ca-gf ca-ndkeep" style="text-align:center;margin:-8px 16px 0">Версия '+VERSION+'</p>';
  return {title:'Профиль',large:true,body:body};
}
function loginGroup(a){
  var row=function(act,label,cls,v,w){return '<button class="ca-row '+(cls||'ca-accent')+'" data-act="'+act+'"'+(v?' data-v="'+v+'"':'')+(w?' data-w="'+w+'"':'')+'><span style="width:22px">'+ic.person+'</span><div class="ca-grow">'+label+'</div>'+ic.chev+'</button>'};
  if(AU){var rows='<div class="ca-row"><div class="ca-grow">Аккаунт<div class="ca-sub">'+esc(AU.email)+'</div></div></div>';
    if(a.mode!=='demo'&&!a.own)rows+=row('claim','Закрепить этот кабинет за аккаунтом');
    if(hidList().length)rows+=row('unhide','Вернуть скрытые кабинеты ('+hidList().length+')');
    rows+=row('pw-change','Сменить пароль')+row('signout','Выйти из аккаунта','ca-red');
    return group('Вход',rows,a.mode!=='demo'&&!a.own?'Этот кабинет пока открывается по ссылке без пароля. Закрепите его, и открыть его сможете только вы.':'Кабинеты аккаунта открываются только после входа по почте и паролю.')}
  if(a.mode==='demo')return group('Вход',row('login','Войти по почте и паролю','','in','plain'),'Если у вас уже есть кабинет с паролем, войдите, и он появится на этом устройстве.');
  if(a.own)return group('Вход',row('login','Войти снова','','in','locked'),'Кабинет защищён паролем, а вход на этом устройстве закончился.');
  return group('Вход',row('login','Защитить вход паролем','','up','protect')+row('login','У меня уже есть аккаунт','','in','protect'),
    a.mode==='coach'?'Сейчас кабинет открывается по ссылке, и любой, у кого она есть, видит все данные. С паролем ссылка без входа перестанет работать.':'Сейчас ваш кабинет открывается по ссылке-приглашению. С паролем её не откроет никто, кроме вас, даже коуч.')}
function demoPhoto(lines){try{var W=720,H=900,cv=document.createElement('canvas');cv.width=W;cv.height=H;var x=cv.getContext('2d');
  var g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#fbf8ef');g.addColorStop(1,'#efe9d8');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.strokeStyle='rgba(80,120,200,.35)';x.lineWidth=2;for(var y=150;y<H;y+=56){x.beginPath();x.moveTo(0,y);x.lineTo(W,y);x.stroke()}
  x.strokeStyle='rgba(220,80,80,.45)';x.beginPath();x.moveTo(90,0);x.lineTo(90,H);x.stroke();
  x.fillStyle='#24346b';x.font='italic 38px Georgia, serif';lines.forEach(function(t,i){x.fillText(t,110,140+56*(i+1)-12)});
  var d=cv.toDataURL('image/jpeg',.7),t=document.createElement('canvas');t.width=192;t.height=240;t.getContext('2d').drawImage(cv,0,0,192,240);
  return {data:d,th:t.toDataURL('image/jpeg',.7),w:W,h:H}}catch(e){return null}}
function autoTz(){var a=acc(),dv=devTz();if(a.mode==='demo'||!dv||S.loading)return;
  if(a.mode==='coach'){if(!prof().tz&&S.coachName){prof().tz=dv;put('profile')}}else{var m=me();if(m&&!m.tz){m.tz=dv;put('client',m)}}}

/* sheets */
function field(label,input){return '<label class="ca-row"><span class="ca-grow">'+label+'</span>'+input+'</label>'}
/* v68 (COACH-204): own calendar for an optional deadline. The iPhone one puts today's date in as soon as it opens, and its Reset does not clear. */
function dlField(id,v,attrs,min){var o=ui.dl&&ui.dl.id===id&&(id!=='sh'||ui.dl.sh===ui.sheet),a=attrs+' data-v="'+id+'"';
  return '<div class="ca-row"><span class="ca-grow">Дедлайн</span><button type="button" class="ca-tin ca-dlb'+(v?'':' none')+'" data-act="dl-open"'+a+' data-k="'+(v||'')+'" aria-expanded="'+!!o+'">'+(v?fmtDay(v+'T00:00'):'Не выбран')+'</button></div>'+(o?dlCal(v,a,min):'')}
function dlCal(v,a,min){var m=ui.dl.m,y=Number(m.slice(0,4)),mo=Number(m.slice(5)),n=new Date(y,mo,0).getDate(),lead=(new Date(y,mo-1,1).getDay()+6)%7,t0=todayKey(),h='';
  ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].forEach(function(w){h+='<i>'+w+'</i>'});for(var i=0;i<lead;i++)h+='<span></span>';
  for(var d=1;d<=n;d++){var k=m+'-'+pad(d);h+='<button type="button" data-act="dl-set"'+a+' data-k="'+k+'" class="'+(k===v?'on':'')+(k===t0?' now':'')+'"'+(min&&k<min?' disabled':'')+(k===v?' aria-pressed="true"':'')+'>'+d+'</button>'}
  return '<div class="ca-row ca-dlcal"><div class="ca-dlh"><button type="button" class="ca-link" data-act="dl-nav" data-k="-1" aria-label="Прошлый месяц"'+(min&&m<=min.slice(0,7)?' disabled':'')+'>‹</button><b>'+cap(FM.format(new Date(y,mo-1,1)).replace(' г.',''))+'</b><button type="button" class="ca-link" data-act="dl-nav" data-k="1" aria-label="Следующий месяц">›</button></div><div class="ca-dlg">'+h+'</div>'+
    (v?'<button type="button" class="ca-link ca-dlx" data-act="dl-set"'+a+' data-k="">Без дедлайна</button>':'')+'</div>'}
function dlSet(d){var c=d.c&&cl(d.c),x,k=d.k||null;
  if(d.v==='sh'){if(ui.sheet){ui.sheet.dl=k;ui.sheet.dirty=true}}
  else if(d.g){x=c&&find(c.goals,d.g);if(x){x.deadline=k;edited(x);put('goal',x,c)}}
  else{x=c&&find(c.tasks,d.t);if(x){x.deadline=k;edited(x);put('task',x,c)}}
  ui.dl=null}
/* v68: what the person typed survives a redraw. If the redraw itself changed a field (a template, a preset), the new value wins. */
var lastSheet=null,AUTH_SH=/^(login|space|newpw)$/;
function fDef(e){if(e.type==='checkbox')return e.defaultChecked;if(e.tagName==='SELECT'){var o=e.querySelector('option[selected]')||e.options[0];return o?o.value:''}return e.defaultValue}
function fVal(e){return e.type==='checkbox'?e.checked:e.value}
function formSnap(app,key){var ov=app.querySelector('.ca-ov'),sh=ui.sheet,o={f:[],same:!!sh&&!!ov&&(sh===lastSheet||(lastSheet&&AUTH_SH.test(sh.type)&&AUTH_SH.test(lastSheet.type)))},ae=document.activeElement;
  function take(box,sel,pre){Array.prototype.forEach.call(box.querySelectorAll(sel),function(e){var d=fDef(e),v=fVal(e);if(v!==d||e===ae)o.f.push({q:pre+'#'+e.id,d:d,v:v,foc:e===ae&&/^(text|email|password|number|search|url|tel|textarea)$/.test(e.type),a:e.selectionStart,b:e.selectionEnd})})}
  if(o.same&&sh.type!=='rule')take(ov,'input[id^="sh-"],textarea[id^="sh-"],select[id^="sh-"]','.ca-ov ');
  if(o.same){var bx=ov.querySelector('.ca-sheet');o.top=bx?bx.scrollTop:0}
  if(key===lastKey)take(app,'input[id^="ca-new-"]','');
  return o}
function formBack(app,o){o.f.forEach(function(x){var e=app.querySelector(x.q);if(!e||e.readOnly)return;
    if(fDef(e)===x.d){if(e.type==='checkbox')e.checked=x.v;else e.value=x.v}
    if(x.foc){try{e.focus({preventScroll:true});if(x.a!=null)e.setSelectionRange(x.a,x.b)}catch(er){}}});
  var bx=o.same&&app.querySelector('.ca-ov .ca-sheet');if(bx){bx.style.animation='none';app.querySelector('.ca-ov').style.animation='none';bx.scrollTop=o.top}
  var fm=app.querySelector('.ca-ov #sh-fmt'),pr=app.querySelector('#ca-placerow');if(fm&&pr)pr.style.display=fm.value==='offline'?'':'none'}
/* a form on screen: background updates wait until it is closed, otherwise the redraw closes the phone's date or list picker */
function formOpen(){return !!ui.sheet&&ui.sheet===lastSheet&&!!document.querySelector('#ca-app .ca-ov input:not([readonly]),#ca-app .ca-ov textarea,#ca-app .ca-ov select')}
function actSheet(title,sub,buttons,cancelBold,cancelText){return '<div class="ca-ov" data-act="close"><div class="ca-act"><div class="ca-card"><div class="ca-act-t"><b>'+title+'</b>'+sub+'</div>'+buttons+'</div><div class="ca-card"><button '+(cancelBold?'class="bold" ':'')+'data-act="close">'+(cancelText||'Отмена')+'</button></div></div></div>'}
function bigSheet(title,okAct,okText,content){return '<div class="ca-ov" data-act="close"><div class="ca-sheet" style="max-height:88%;overflow-y:auto"><div class="ca-grab"></div><div class="ca-sheetbar"><div style="justify-self:start">'+(okAct?navBtn('close','Отмена'):'')+'</div><div class="ca-nav-t">'+title+'</div><div style="justify-self:end">'+navBtn(okAct||'close','<b>'+(okText||'Готово')+'</b>')+'</div></div>'+content+'</div></div>'}
function accRow(act,v,name,role,extra){return '<button class="ca-row" data-act="'+act+'" data-v="'+esc(v)+'">'+(role==='demo'?'<div class="ca-avatar" style="width:40px;height:40px;background:var(--fill);color:var(--sec)">'+svgc(ic.person,'ca-ico')+'</div>':avatar(name,40,role==='psy'?'coach':role))+'<div class="ca-grow"><div>'+esc(name)+'</div><div class="ca-sub">'+(extra==='демо'?rolePill(role)+' ':'')+esc(extra||'')+'</div></div>'+ic.chev+'</button>'}
function accSheet(){
  var a=acc(),cur='<div class="ca-row" style="padding:12px 16px">'+avatar(whoName(),48,ui.role,myAva())+'<div class="ca-grow"><div class="ca-head" style="font-size:19px">'+esc(whoName())+'</div><div class="ca-sub">'+rolePill(myRole())+(whoExtra()?' '+esc(whoExtra()):'')+'</div></div><span class="ca-now">'+ic.check+'</span></div>';
  var coaches=[],psys=[],clients=[],other=[],sh0=ui.sheet||{};
  if(a.mode==='demo'){
    if(ui.role==='client')coaches.push(accRow('demo-as','coach',S.coachName,'coach','демо'));
    S.clients.forEach(function(c){if(ui.role==='client'&&me()&&c.id===me().id)return;clients.push(accRow('demo-as',c.id,c.name,'client','демо'))});
  }
  A.list.forEach(function(x){if(x.id===a.id||x.mode==='demo')return;var l=accLabel(x),row=accRow('switch',x.id,l.name,l.role,l.extra);(l.role==='coach'?coaches:l.role==='psy'?psys:l.role==='client'?clients:other).push(row)});
  var mr=myRole(),content=group(mr==='demo'?'Сейчас в приложении':'Сейчас вы '+(mr==='psy'?'психолог':mr==='coach'?'коуч':'клиент'),cur);
  if(coaches.length)content+=group('Войти как коуч',coaches.join(''));
  if(psys.length)content+=group('Войти как психолог',psys.join(''));
  if(a.mode!=='demo'&&clients.length>1&&!sh0.cg){var cx=A.list.filter(function(x){return x.id!==a.id&&x.mode==='client'})[0];
    clients=['<button class="ca-row" data-act="cl-group">'+avatar(cx.name,40,'client')+'<div class="ca-grow"><div>'+esc(cx.name)+'</div><div class="ca-sub">Аккаунт клиента · '+clients.length+' '+plural(clients.length,'специалист','специалиста','специалистов')+'</div></div>'+svgc(ic.down,'ca-chev')+'</button>']}
  if(clients.length)content+=group('Войти как клиент',clients.join(''),a.mode==='demo'?'В демо-режиме можно посмотреть приложение глазами коуча или любого клиента.':'');
  if(other.length)content+=group('Другое',other.join(''));
  if(A.list.some(function(x){return x.id!==a.id&&x.mode!=='demo'}))content+=group('','<button class="ca-row ca-accent ca-wmain" data-act="hide-list">Убрать лишний аккаунт из списка</button>');
  content+=group('',(a.mode!=='demo'||AU?'<button class="ca-row ca-accent" data-act="add-inv"><span style="width:22px">'+ic.plus+'</span><div class="ca-grow">Добавить специалиста по приглашению</div>'+ic.chev+'</button>':'')+(AU?'':'<button class="ca-row ca-accent" data-act="login" data-v="in" data-w="plain"><span style="width:22px">'+ic.link+'</span><div class="ca-grow">Войти по почте и паролю</div>'+ic.chev+'</button>')+'<button class="ca-row ca-accent" data-act="tab" data-v="settings"><span style="width:22px">'+ic.person+'</span><div class="ca-grow">Мой профиль</div>'+ic.chev+'</button>');
  return keepText(bigSheet('Кто в приложении',null,'Готово',content));
}
/* v69 (COACH-210): the invitation; right after adding a client it waits until the client is saved on the server */
function idle(fn,n){n=n||0;if(!busy()||n>80)fn();else setTimeout(function(){idle(fn,n+1)},125)}
function inviteFor(c,sh){function show(code){S.links[c.id]=code;rtEnsure(channels());if(sh&&ui.sheet!==sh)return;ui.sheet={type:'invite',fresh:!!sh,link:baseUrl()+'#join='+code,code:code,name:first(c.name)};render()}
  if(S.links[c.id])return show(S.links[c.id]);
  rpc('ca_invite',{p_code:acc().code,p_client_id:c.id,p_new:'c'+rnd()}).then(show,function(){if(sh&&ui.sheet===sh)ui.sheet=null;toast('Не удалось создать приглашение. Откройте карточку клиента и попробуйте ещё раз',true)})}
function linkSheet(title,link,foot,extra){
  return bigSheet(title,null,'Готово',group('','<div class="ca-row"><input class="ca-input" id="sh-link" readonly value="'+esc(link)+'" style="font-size:15px;color:var(--sec)"></div>'+
    '<button class="ca-row ca-accent" data-act="copy"><span style="width:22px">'+ic.link+'</span>Скопировать ссылку</button>'+
    (navigator.share?'<button class="ca-row ca-accent" data-act="share"><span style="width:22px">'+ic.plus+'</span>'+(ui.sheet.type==='invite'?'Отправить…':'Поделиться…')+'</button>':'')+(extra||''),foot));
}
function cmtBox(){var rs=ui.resched&&me()&&find(me().sessions,ui.resched);return '<textarea class="ca-cmt" id="sh-cmt" maxlength="500" placeholder="Комментарий коучу, необязательно. Например, что хотите обсудить">'+esc(rs?rs.comment:'')+'</textarea>'}
function nsessSheet(cid,k,t){var n=new Date(),m=t!=null?t:(k===todayKey()?Math.min(21*60,(n.getHours()+1)*60):10*60);return {type:'nsess',fixed:cid,cid:cid||(liveCl()[0]&&liveCl()[0].id),k:k,from:fromMin(m),dur:S.settings.duration,agreed:true,cmt:''}}
function sheetHtml(){
  var sh=ui.sheet;if(!sh)return '';
  if(sh.type==='acc')return accSheet();
  if(sh.type==='hidelist'){var cu=acc(),rows=A.list.filter(function(x){return x.id!==cu.id&&x.mode!=='demo'}).map(function(x){var l=accLabel(x);
      return '<div class="ca-row">'+avatar(l.name,40,l.role==='psy'?'coach':l.role)+'<div class="ca-grow"><div>'+esc(l.name)+'</div><div class="ca-sub">'+keepText(esc(accType(x)))+'</div></div><button class="ca-pill-btn ca-red" data-act="acc-hide" data-v="'+esc(x.id)+'">Убрать</button></div>'}).join('');
    return bigSheet('Убрать из списка',null,'Готово',group('',rows||'<div class="ca-row ca-sub">Убирать нечего</div>','Кабинет пропадёт из списка «Кто в приложении» на всех ваших устройствах. Данные у коуча останутся, вернуть можно в Профиле.'))}
  if(sh.type==='hide'){var hx=A.list.filter(function(x){return x.id===sh.id})[0];if(!hx)return '';var hl=accLabel(hx);
    return actSheet('Убрать «'+esc(hl.name)+'» из списка?',keepText(esc(accType(hx))+'.'),'<button class="danger" data-act="confirm-hide">Убрать</button>')}
  if(sh.type==='taskq'){var qtc=cl(sh.c),qt=qtc&&find(qtc.tasks,sh.t);if(!qt)return '';return actSheet('Все шаги готовы',W('Считать задание «','Считать задачу «')+esc(qt.title)+W('» выполненным?','» выполненной?'),'<button data-act="taskq-yes"><b>Да, выполнено</b></button><button data-act="taskq-more">Добавить ещё шаг</button>',false,'Пока нет')}
  if(sh.type==='goalq'){var qgc=cl(sh.c),qg=qgc&&find(qgc.goals,sh.g);if(!qg)return '';return actSheet(psy()?'Все '+W('задания','задачи')+' к запросу выполнены':'Все '+W('задания','задачи')+' к цели выполнены',psy()?'Завершить запрос «'+esc(qg.title)+'»?':'Цель «'+esc(qg.title)+'» достигнута?','<button data-act="goalq-yes"><b>'+(psy()?'Завершить запрос':'Да, достигнута')+'</b></button><button data-act="goalq-more">'+W('Добавить ещё задание','Добавить ещё задачу')+'</button>',false,'Пока нет')}
  if(sh.type==='img')return imgSheet();
  if(sh.type==='ruledel'){var rdx=find(week(),sh.r);if(!rdx)return '';return actSheet('Убрать из шаблона?',daysLabel(rdx.days)+', '+ruleSub(rdx)+'. Эти дни станут нерабочими, записанные сессии останутся.','<button class="danger" data-act="confirm-ruledel">Убрать</button>')}
  if(sh.type==='ndsm'){var qc=cl(sh.c),qs=qc&&find(qc.sessions,sh.s);if(!qs)return '';return actSheet('Сессия',fmtS(qs)+(isPast(qs)&&!payOf(qc,qs).pkg?'. Оплату отмечаете вы, клиент видит эту отметку.':''),ndSessMenuItems(qc,qs))}
  if(sh.type==='ndcm'){var mc=cl(sh.c);if(!mc)return '';return actSheet(esc(mc.name),'','<button data-act="open-about" data-c="'+mc.id+'">'+ic.pen+'Имя, анкета и данные</button>'+(acc().mode==='coach'?'<button data-act="invite" data-c="'+mc.id+'">'+ic.link+(S.links[mc.id]?'Ссылка-приглашение':'Пригласить в приложение')+'</button>':'')+'<button data-act="every-menu" data-c="'+mc.id+'">'+ic.clock+'Частота встреч</button>'+(mc.archived?'<button data-act="unarch-cl" data-c="'+mc.id+'">'+ic.box+'Вернуть из архива</button>':'<button class="ca-red" data-act="arch-cl" data-c="'+mc.id+'">'+ic.box+'Убрать в архив</button>'))}
  if(sh.type==='avam')return actSheet('Фото профиля','Фото увидит '+(ui.role==='coach'?'каждый ваш клиент':'ваш коуч')+'.','<button data-act="ava-pick">'+ic.camera+'Выбрать или снять фото</button>'+(myAva()?'<button class="ca-red" data-act="ava-del">'+ic.trash+'Удалить фото</button>':''));
  if(sh.type==='crop'&&CROP)return bigSheet('Фото профиля','crop-ok','Готово','<div class="ca-cropwrap"><div class="ca-cropbox"><img src="'+CROP.src+'" style="'+cropStyle(sh)+'" alt="" draggable="false"></div></div>'+
    '<div class="ca-card" style="margin:0 16px"><div class="ca-row" style="gap:12px"><span class="ca-sub" style="margin:0">−</span><input type="range" class="ca-range" min="1" max="4" step="0.01" value="'+sh.z+'" data-input="cropz" aria-label="Масштаб"><span class="ca-sub" style="margin:0">+</span></div></div>'+
    '<p class="ca-gf" style="margin:8px 16px 0;text-align:center">Передвиньте фото пальцем и выберите масштаб. В круг попадёт то, что внутри.</p>');
  if(sh.type==='joinas')return bigSheet('Приглашение',null,'Отмена',group('','<div class="ca-row ca-sub" style="margin:0;display:block">'+invWho(sh.inv)+' Сейчас на этом устройстве вы вошли как <b>'+esc(AU?AU.email:'')+'</b>.</div>'+
      '<button class="ca-row ca-accent" data-act="inv-here"'+(sh.busy?' disabled':'')+'><div class="ca-grow"><b>'+(sh.busy?'Открываем…':'Открыть в этом аккаунте')+'</b></div></button>'+
      '<button class="ca-row ca-accent" data-act="inv-other"><div class="ca-grow">Войти в другой аккаунт</div></button>','Приглашение закрепится за аккаунтом, и кабинет будет открываться только по его почте и паролю. Если это не ваше приглашение, нажмите «Отмена».'));
  if(sh.type==='inhome')return bigSheet('Готово',null,'Понятно',group('','<div class="ca-row ca-sub" style="margin:0;display:block">Кабинет закреплён за почтой <b>'+esc(sh.email||'')+'</b>. Теперь он откроется на любом устройстве после входа с этой почтой.</div>',
      'Если вы уже добавили приложение на экран «Домой», откройте его оттуда и войдите с этой почтой: кабинет будет и там. У приложения на экране «Домой» своя память, поэтому ссылка от коуча открывается в браузере, а не в нём.'));
  if(sh.type==='addinv')return keepText(bigSheet(sh.w?'Я клиент':'Приглашение','inv-open','Открыть',group('',invInput(),sh.w?'Коуч или психолог присылает клиенту ссылку-приглашение. Откройте её или вставьте сюда: дальше вы придумаете почту и пароль. Ссылки нет? Попросите её у своего специалиста. Если аккаунт уже есть, вернитесь и войдите по почте.':'Вставьте ссылку-приглашение из сообщения коуча или психолога либо только код из неё. Специалист добавится к вашему аккаунту.')));
  if(sh.type==='invite'&&sh.wait)return bigSheet('Клиент добавлен',null,'Готово',group('','<div class="ca-row ca-sub" style="margin:0">Готовим ссылку-приглашение…</div>'));
  if(sh.type==='invite')return linkSheet(sh.fresh?'Клиент добавлен':'Приглашение',sh.link,'Отправьте ссылку клиенту ('+esc(sh.name)+') в мессенджере. По ней клиент откроет приложение, придумает почту и пароль и увидит только свои '+W('задания','задачи')+', цели и запись к вам. «Скопировать сообщение» добавит к ссылке короткую инструкцию: что делать, если ссылка откроется не там.','<button class="ca-row ca-accent" data-act="copy-msg"><span style="width:22px">'+ic.pen+'</span>Скопировать сообщение с инструкцией</button>');
  if(sh.type==='clink')return linkSheet('Вход коуча',sh.link,''+(acc().own?'Кабинет защищён паролем: на другом устройстве откройте приложение и войдите по почте '+esc(acc().own)+'. Ссылка без пароля не откроет данные.':'Откройте ссылку на другом устройстве, чтобы вести тот же кабинет. Это ключ от всех данных: не отправляйте его клиентам. Чтобы ссылка без пароля ничего не открывала, включите вход по паролю в профиле.'));
  if(sh.type==='sess'){var ss=find(me().sessions,sh.s);if(!ss)return '';var sx=sessStatus(ss);
    if(st(ss)==='declined')return actSheet(fmtS(ss),sx.sub+'. Выберите другое время или уберите запись из списка.','<button class="bold" data-act="tab" data-v="booking">'+ic.calPlus+'Выбрать другое время</button><button data-act="hide-s" data-s="'+ss.id+'">Убрать из списка</button>');
    return actSheet(fmtS(ss),sx.sub+(lateNow(ss)?'<br>До сессии меньше 24 часов: перенос или отмена будут считаться поздними.':''),'<button data-act="resched" data-s="'+ss.id+'">'+ic.cal+'Перенести на другое время</button><button class="danger" data-act="cancel-s" data-s="'+ss.id+'">'+ic.trash+'Отменить запись</button>');}
  if(sh.type==='cancel'){var cs=find(me().sessions,sh.s);if(!cs)return '';var pend=st(cs)==='pending';
    return actSheet(pend?'Отменить запрос?':'Отменить сессию?',fmtS(cs)+'<br>'+(pend?'Коуч ещё не подтвердил время, запрос просто исчезнет.':lateNow(cs)?'До сессии меньше 24 часов. Это поздняя отмена: коуч увидит пометку, и по его правилам сессия может считаться проведённой.':'До сессии больше 24 часов, отмена бесплатная. Коуч увидит, что вы отменили.')+(ui.chgR&&ui.chgR.trim()?'<br>Причина: «'+esc(ui.chgR.trim())+'»':''),'<button class="danger" data-act="confirm-cancel">'+(pend?'Отменить запрос':'Отменить сессию')+'</button>',true,'Не отменять');}
  if(sh.type==='book')return actSheet(ui.resched?'Перенести сессию?':'Записаться на сессию?',dayLabel(sh.k)+', '+fromMin(sh.t)+'–'+fromMin(sh.t+bookDur())+' · '+(ui.bookFmt==='offline'?'лично':'онлайн')+'<br>'+(ui.resched?'Коуч получит запрос на перенос и подтвердит новое время.':'Коуч получит запрос и подтвердит время.')+(ui.bookFmt==='offline'?'<br>'+OFFLINE_NOTE:'')+(ui.resched&&ui.chgR&&ui.chgR.trim()?'<br>Причина: «'+esc(ui.chgR.trim())+'»':'')+cmtBox(),'<button class="bold" data-act="confirm-book">'+(ui.resched?'Перенести':'Отправить запрос')+'</button>');
  if(sh.type==='daymenu'){var mk=sh.k,mw=workOf(mk),md=dayBy(mk),mr=ruleFor(mk);
    var msub=mw?'Рабочее время '+mw.from+'–'+mw.to+(mw.src==='tmpl'?', как в шаблоне недели.':', только в этот день.'):(md&&md.off?'Выходной только в этот день.':'Нерабочий день по шаблону недели.');
    if(sessionsOn(mk).length)msub+='<br>Уже записанные сессии останутся как есть.';
    return actSheet(cap(dayLabel(mk)),msub,'<button data-act="day-hours" data-k="'+mk+'">'+ic.clock+(mw?'Другое время на этот день':'Сделать рабочим днём')+'</button>'+
      (mw?'<button data-act="add-busy" data-k="'+mk+'">'+ic.plus+'Добавить занятое время</button>':'')+
      (isExc(md)?'<button data-act="day-reset" data-k="'+mk+'">'+ic.back+(mr?'Вернуть как в шаблоне ('+mr.from+'–'+mr.to+')':'Убрать исключение')+'</button>':'')+
      (mw?'<button class="danger" data-act="day-off" data-k="'+mk+'">'+ic.trash+'Сделать выходным</button>':'')+
      '<button data-act="open-calset">'+ic.gear+'Шаблон недели</button>')}
  if(sh.type==='excrange'){var rk=keysIn(sh.k,sh.k2),rd0=dayBy(sh.k),rn=0;rk.forEach(function(x){rn+=sessionsOn(x).length});
    return actSheet(periodLbl(sh.k,sh.k2),(rd0&&rd0.off?'Выходной':'Другое время'+(rd0?': '+rd0.from+'–'+rd0.to:''))+' на '+rk.length+' '+plural(rk.length,'день','дня','дней')+'.'+(rn?'<br>В эти дни есть записи: '+rn+'. Они остаются как есть.':''),
      '<button data-act="exc-edit">'+ic.clock+'Изменить период</button><button class="danger" data-act="range-reset">'+ic.trash+'Убрать исключение на весь период</button>')}
  if(sh.type==='busymenu'){var bw=workOf(sh.k),bb=bw&&find(bw.busy,sh.b);if(!bb)return '';
    if(bb.brk)return actSheet('Перерыв '+bb.from+'–'+bb.to,'Перерыв из шаблона недели, повторяется каждую неделю.','<button data-act="open-calset">'+ic.gear+'Изменить шаблон недели</button>');
    return actSheet('Занято '+bb.from+'–'+bb.to,cap(dayLabel(sh.k))+'. В это время к вам нельзя записаться.','<button class="danger" data-act="confirm-delbusy">'+ic.trash+'Удалить занятое время</button>',true)}
  if(sh.type==='every'){var ec2=cl(sh.c);if(!ec2)return '';return actSheet('Как часто встречаетесь с '+esc(first(ec2.name))+'?','Через час после сессии, если следующей записи нет, клиент увидит предложение записаться через этот срок, а вы получите напоминание.',
    [7,14,28,0].map(function(v){return '<button'+(ec2.every===v?' class="bold"':'')+' data-act="every-set" data-c="'+ec2.id+'" data-v="'+v+'">'+EVERY[v]+(ec2.every===v?' ✓':'')+'</button>'}).join(''))}
  if(sh.type==='decline')return actSheet('Отклонить запись?',esc(sh.name)+', '+sh.when+'. Клиент увидит, что время не подошло, и сможет выбрать другое.','<button class="danger" data-act="confirm-decline">Отклонить</button>',true);
  if(sh.type==='signout')return actSheet('Выйти из аккаунта?','Кабинеты, закреплённые за '+esc(AU?AU.email:'')+', уберём с этого устройства. Данные останутся на сервере, вернуться можно, войдя по почте и паролю.','<button class="danger" data-act="confirm-signout">Выйти</button>');
  if(sh.type==='forget')return actSheet(acc().mode==='coach'?'Убрать кабинет с этого устройства?':'Выйти из кабинета?',acc().mode==='coach'?'Данные останутся на сервере, но вернуться получится только по ссылке «Войти с другого устройства». Сначала скопируйте её.':'Вернуться можно по ссылке-приглашению от коуча.','<button class="danger" data-act="confirm-forget">'+(acc().mode==='coach'?'Убрать':'Выйти')+'</button>',true);
  if(sh.type==='reset')return actSheet('Сбросить демо-данные?','Все изменения в демо-режиме пропадут, вернутся тестовые клиенты.','<button class="danger" data-act="confirm-reset">Сбросить</button>',true);
  if(sh.type==='reject'){var rj=me()&&find(me().sessions,sh.s);if(!rj)return '';return actSheet('Отклонить предложение?',fmtS(rj)+'<br>Время освободится, коуч увидит, что вы отказались. Своё время можно выбрать во вкладке «Запись».','<button class="danger" data-act="confirm-reject">Отклонить</button>',true)}
  if(sh.type==='delsess'){var dc=cl(sh.c),ds=dc&&find(dc.sessions,sh.s);if(!ds)return '';return actSheet('Удалить сессию?',fmtS(ds)+'. Заметки к ней тоже удалятся.'+(ds.by!=='coach'&&new Date(ds.date)>now()&&active(ds)?'<br>Клиент записался сам: сессия пропадёт и у него, предупредите его.':''),'<button class="danger" data-act="confirm-delsess">Удалить</button>',true)}
  if(sh.type==='revoke'&&sh.fn)return actSheet('Отозвать заметку?','Коуч больше не увидит эту заметку. Если её уже прочитали, этого не отменить. Реакции на заметку удалятся, а сама заметка останется у вас.','<button class="danger" data-act="confirm-revoke">Отозвать</button>',true,'Не отзывать');
  if(sh.type==='revoke'){var rc=cl(sh.c),coachN=sh.t==='sn';if(!rc)return '';
    return actSheet('Отозвать заметку?',(coachN?esc(first(rc.name))+' больше не увидит':'Коуч больше не увидит')+' эту заметку. Если её уже прочитали, этого не отменить. Реакции на заметку удалятся, а текст останется у вас черновиком.','<button class="danger" data-act="confirm-revoke">Отозвать</button>',true,'Не отзывать')}
  if(sh.type==='rvdel')return actSheet('Удалить отзыв?','Коуч больше не увидит ваш отзыв и оценку. Если коуч уже опубликовал его, сам пост это не уберёт.','<button class="danger" data-act="rv-del">Удалить</button>',true,'Не удалять');
  if(sh.type==='archcl'){var acl=cl(sh.c);if(!acl)return '';var fu=acl.sessions.filter(function(x){return active(x)&&new Date(x.date)>now()}).length;
    return actSheet('Убрать '+esc(acl.name)+' в архив?','Клиент пропадёт с главной и из списка клиентов. Сессии, цели, '+W('задания','задачи')+' и заметки сохранятся, вернуть клиента можно в «Все клиенты → Архив».'+(fu?' Будущие записи ('+fu+') останутся в календаре, отмените их отдельно, если нужно.':''),'<button class="danger" data-act="confirm-archcl">Убрать в архив</button>',true)}
  if(sh.type==='deltask'){var dc=cl(sh.c),dt=dc&&find(dc.tasks,sh.t);if(!dt)return '';
    return actSheet(W('Удалить задание','Удалить задачу')+'?','«'+esc(dt.title)+'».'+(ui.role==='coach'&&dt.by==='client'?' '+W('Клиент поставил его себе сам, у него задание тоже пропадёт','Клиент поставил её себе сам, у него задача тоже пропадёт')+'.':'')+W(' Его можно будет восстановить в «',' Её можно будет восстановить в «')+'Недавно удалённых» в течение '+TRASH_DAYS+' дней.','<button class="danger" data-act="confirm-deltask">Удалить</button>',true)}
  if(sh.type==='archgoal'){var agc0=cl(sh.c),agg0=agc0&&find(agc0.goals,sh.g);if(!agg0)return '';return actSheet('Удалить цель?','«'+esc(agg0.title)+'» уйдёт в архив. Оценки и '+W('задания','задачи')+' сохранятся, вернуть цель можно из «Архива целей». Коуч увидит это.','<button class="danger" data-act="confirm-archgoal">Убрать в архив</button>',true)}
  if(sh.type==='refl'){var rfc=cl(sh.c),rfg=rfc&&find(rfc.goals,sh.g);if(!rfg)return '';
    return '<div class="ca-ov" data-act="close"><div class="ca-sheet"><div class="ca-grab"></div><div class="ca-sheetbar"><div style="justify-self:start">'+navBtn('refl-later','Потом')+'</div><div class="ca-nav-t">Цель достигнута 🎉</div><div style="justify-self:end">'+navBtn('sheet-ok','<b>Готово</b>')+'</div></div>'+
      group('Что помогло, что мешало','<div class="ca-row" style="padding:0"><textarea class="ca-ta" id="sh-refl" maxlength="2000" rows="5" placeholder="'+REFL_PH+'">'+esc(rfg.refl||'')+'</textarea></div>','«'+esc(rfg.title)+'». Запишите итоги, пока свежо: коуч их увидит. Можно пропустить и дописать потом на экране цели.','client')+'</div></div>'}
  if(sh.type==='delgoal'){var gdc=cl(sh.c),gdg=gdc&&find(gdc.goals,sh.g);if(!gdg)return '';return actSheet('Удалить цель?','«'+esc(gdg.title)+'». Оценки клиента удалятся, '+W('задания','задачи')+' останутся без цели.','<button class="danger" data-act="confirm-delgoal">Удалить</button>',true)}
  if(sh.type==='delnote'){var dnn=find(S.notes,sh.n);return actSheet('Удалить заметку?','Восстановить её не получится.'+(dnn&&dnn.sentAt&&ui.role==='client'?' Коуч тоже перестанет её видеть.':''),'<button class="danger" data-act="confirm-delnote">Удалить</button>',true)}
  if(sh.type==='pkgm'){var mc=cl(sh.c),mp=mc&&find(pkgOf(mc),sh.p);if(!mp)return '';var mu=pkgUse(mc).used[mp.id]||0;
    return actSheet(esc(pkgName(mp)),'С '+fmtDay(mp.at)+' · прошло '+mu+' из '+mp.n+(mp.price?' · '+rub(mp.price):'')+(mp.paid&&mp.paidAt?'<br>Оплачен '+fmtWhen(mp.paidAt):!mp.paid&&mp.payRem?'<br>Напомнили об оплате '+fmtWhen(mp.payRem):''),(mp.paid?'<button data-act="pkg-unpaid">'+ic.back+'Отметить неоплаченным</button>':'<button class="bold" data-act="pkg-paid">'+ic.check+'Отметить оплаченным</button>'+(remToday(mp)?'':'<button data-act="pay-rem" data-c="'+mc.id+'" data-v="'+mp.id+'">'+ic.bell+'Напомнить об оплате</button>'))+'<button class="danger" data-act="pkg-del">'+ic.trash+'Удалить пакет</button>')}
  var title,content,foot='',extra='';
  if(sh.type==='tar'){title=sh.edit?'Вариант стоимости':'Новый вариант';var tdurs=[],tns=[];for(var tm=15;tm<=240;tm+=15)tdurs.push('<option value="'+tm+'"'+(tm===sh.dur?' selected':'')+'>'+fmtDur(tm)+'</option>');for(var tn=1;tn<=20;tn++)tns.push('<option value="'+tn+'"'+(tn===sh.n?' selected':'')+'>'+(tn===1?'Одна':tn)+'</option>');
    content=field('Сессий','<select class="ca-tin" id="sh-n">'+tns.join('')+'</select>')+field('Длительность','<select class="ca-tin" id="sh-dur">'+tdurs.join('')+'</select>')+
      field('Цена, ₽','<input class="ca-tin" type="number" inputmode="numeric" min="0" step="100" id="sh-price" value="'+esc(String(sh.price||''))+'" placeholder="5000">')+
      '<div class="ca-row"><input class="ca-input" id="sh-name" maxlength="60" value="'+esc(sh.name)+'" placeholder="Название, необязательно" autocomplete="off"></div>';
    foot='Цена за весь вариант: за пакет из 5 сессий укажите цену всего пакета. Без названия будет «Одна сессия» или «Пакет из N сессий».';
    if(sh.edit)extra='<section class="ca-group"><div class="ca-card"><button class="ca-row ca-red" style="justify-content:center" data-act="del-tar">Удалить вариант</button></div></section>'}
  else if(sh.type==='npkg'){title='Пакет сессий';var pcl=cl(sh.c),pres=tariffs().filter(function(t){return t.n>1});
    content='<div class="ca-row"><span class="ca-grow">Клиент</span><span class="ca-val">'+esc(pcl?pcl.name:'')+'</span></div>'+
      (pres.length?'<div class="ca-row" style="flex-wrap:wrap;gap:8px">'+pres.map(function(t){return '<button class="ca-mini'+(sh.tar===t.id?' pri':'')+'" data-act="npkg-pre" data-v="'+t.id+'">'+esc(tarName(t))+'</button>'}).join('')+'<button class="ca-mini'+(!sh.tar?' pri':'')+'" data-act="npkg-pre" data-v="">Свой</button></div>':'')+
      field('Сессий','<input class="ca-tin" type="number" inputmode="numeric" min="2" max="50" id="sh-n" value="'+sh.n+'">')+
      field('Цена, ₽','<input class="ca-tin" type="number" inputmode="numeric" min="0" step="100" id="sh-price" value="'+esc(String(sh.price||''))+'" placeholder="22000">')+
      field('Считать с','<input class="ca-tin" type="date" id="sh-at" value="'+sh.at+'">')+
      '<label class="ca-row"><span class="ca-grow">Уже оплачен</span><span class="ca-switch"><input type="checkbox" id="sh-paid" '+(sh.paid?'checked':'')+'><span></span></span></label>';
    foot='С пакета списываются проведённые сессии начиная с этой даты, по порядку. Если пакет купили раньше, поставьте дату первой сессии из него.'}
  else if(sh.type==='nsess'){title='Новая сессия';
    var durs=[];for(var dm=30;dm<=240;dm+=15)durs.push('<option value="'+dm+'"'+(dm===sh.dur?' selected':'')+'>'+fmtDur(dm)+'</option>');
    content=(sh.fixed?'<div class="ca-row"><span class="ca-grow">Клиент</span><span class="ca-val">'+esc((cl(sh.fixed)||{}).name||'')+'</span></div>':field('Клиент','<select class="ca-tin" id="sh-cl">'+liveCl().map(function(o){return '<option value="'+o.id+'"'+(o.id===sh.cid?' selected':'')+'>'+esc(o.name)+'</option>'}).join('')+'</select>'))+
      field('Дата','<input class="ca-tin" type="date" id="sh-date" value="'+sh.k+'">')+field('Начало','<input class="ca-tin" type="time" id="sh-from" step="900" value="'+sh.from+'">')+
      field('Длительность','<select class="ca-tin" id="sh-dur">'+durs.join('')+'</select>')+
      field('Формат','<select class="ca-tin" id="sh-fmt"><option value="online">Онлайн</option><option value="offline"'+(sh.fmt==='offline'?' selected':'')+'>Лично</option></select>')+'<div id="ca-placerow"'+(sh.fmt==='offline'?'':' style="display:none"')+'>'+field('Место','<input class="ca-tin" id="sh-place" maxlength="200" placeholder="Необязательно" value="'+esc(sh.place||'')+'">')+field('Адрес','<input class="ca-tin" id="sh-addr" maxlength="300" placeholder="Необязательно" value="'+esc(sh.addr||'')+'">')+'</div>'+
      '<label class="ca-row"><span class="ca-grow">Уже договорились<div class="ca-sub">Сессия сразу подтверждена</div></span><span class="ca-switch"><input type="checkbox" id="sh-agreed" '+(sh.agreed?'checked':'')+'><span></span></span></label>'+
      '<div class="ca-row" style="padding:0"><textarea class="ca-ta" id="sh-cmt" maxlength="500" placeholder="Что подготовить к сессии, необязательно">'+esc(sh.cmt)+'</textarea></div>';
    foot='Время можно поставить и вне рабочих часов. Если выключить «Уже договорились», клиент сам подтвердит или отклонит время. Сессия в прошлом сохранится как проведённая, клиенту ничего не придёт.'}
  else if(sh.type==='sedit'){title='Дата и время';var ec=cl(sh.c),es=ec&&find(ec.sessions,sh.s);if(!es)return '';var ed=new Date(es.date),edurs=[];
    for(var em=15;em<=240;em+=15)edurs.push('<option value="'+em+'"'+(em===(es.dur||60)?' selected':'')+'>'+fmtDur(em)+'</option>');
    content='<div class="ca-row"><span class="ca-grow">Клиент</span><span class="ca-val">'+esc(ec.name)+'</span></div>'+field('Дата','<input class="ca-tin" type="date" id="sh-date" value="'+keyOf(ed)+'" max="'+todayKey()+'">')+
      field('Начало','<input class="ca-tin" type="time" id="sh-from" step="300" value="'+hm(ed)+'">')+field('Длительность','<select class="ca-tin" id="sh-dur">'+edurs.join('')+'</select>');
    foot='Сейчас: '+fmtS(es)+'. Сессия должна остаться в прошлом. '+W('Задания','Задачи')+' и заметки останутся у неё, клиент получит уведомление.'}
  else if(sh.type==='ngoal'){title='Новая большая цель';var nac=activeGoals(cl(sh.c)||{goals:[]}).length;
    content='<div class="ca-row"><input class="ca-input" id="sh-gt" maxlength="200" placeholder="Например, сменить работу к лету" data-enter="sheet-ok" autocomplete="off"></div>'+dlField('sh',sh.dl,'',todayKey());
    foot=ui.role==='client'?(psy()?'То, с чем вы хотите разобраться за несколько сессий. Психолог увидит запрос. Дедлайн необязателен.':'То, к чему вы хотите прийти за несколько сессий. Коуч увидит цель. Дедлайн необязателен.'):'Большая цель, к которой клиент идёт несколько сессий. Ставите её вместе с клиентом, дедлайн необязателен.'+(nac>=3?' В работе уже '+nac+' '+plural(nac,'цель','цели','целей')+', лучше держать не больше трёх.':'')}
  else if(sh.type==='egoal'){var eg0=find((cl(sh.c)||{goals:[]}).goals,sh.g);if(!eg0)return '';title='Изменить цель';sh.edit=true;
    content='<div class="ca-row"><textarea class="ca-ta" id="sh-gt" maxlength="200" rows="2" aria-label="Цель">'+esc(eg0.title)+'</textarea></div>'+dlField('sh',sh.dl,'');
    foot=eg0.by==='client'?'Коуч увидит изменение.':'Текст написал коуч. Он увидит, что было и что стало.'}
  else if(sh.type==='etask'){var et0=find((cl(sh.c)||{tasks:[]}).tasks,sh.t);if(!et0)return '';title=W('Изменить задание','Изменить задачу');sh.edit=true;
    content='<div class="ca-row"><textarea class="ca-ta" id="sh-tt" maxlength="300" rows="3" aria-label="'+W('Задание','Задача')+'">'+esc(et0.title)+'</textarea></div>';
    foot=W('Это задание дал коуч','Эту задачу дал коуч')+'. Он увидит, что было и что стало.'}
  else if(sh.type==='estep'){var es1=find((cl(sh.c)||{tasks:[]}).tasks,sh.t),es2=es1&&find(es1.steps||[],sh.i);if(!es2)return '';title='Изменить шаг';sh.edit=true;
    content='<div class="ca-row"><textarea class="ca-ta" id="sh-st" maxlength="200" rows="2" aria-label="Шаг">'+esc(es2.t)+'</textarea></div>';
    foot='Шаги видят и коуч, и клиент.'}
  else if(sh.type==='nstep'){var nsc=cl(sh.c),nst0=nsc&&find(nsc.tasks,sh.t);if(!nst0)return '';title='Новый шаг';
    content='<div class="ca-row"><input class="ca-input" id="sh-st" maxlength="200" placeholder="Что сделать" data-enter="sheet-ok" autocomplete="off"></div>';
    foot=W('К заданию','К задаче')+' «'+esc(nst0.title)+'». Шаги видят и коуч, и клиент.'}
  else if(sh.type==='ntask'){title=W('Новое задание','Новая задача');var tcl=cl(sh.c),coach0=ui.role==='coach',ps0=tcl?pastSessions(tcl).reverse():[],sid0=sh.s||(ps0[0]&&ps0[0].id)||'',gl0=tcl?goalsSorted(tcl).filter(function(g){return gStatus(g)!=='done'}):[];
    var tpls0=coach0?tplGet():[],tpl0=sh.tpl!=null?find(tpls0,sh.tpl):null;
    content=(tpls0.length?'<div class="ca-row" style="display:block"><div class="ca-sub" style="margin:0 0 6px">Шаблоны</div><div class="ca-tpls">'+tpls0.map(function(x){return '<button class="ca-tpl'+(sh.tpl===x.id?' on':'')+'" data-act="tpl" data-v="'+x.id+'">'+esc(x.t)+'</button>'}).join('')+'</div></div>':'')+
      '<div class="ca-row"><input class="ca-input" id="sh-tt" maxlength="300" placeholder="Что сделать до следующей встречи" data-enter="sheet-ok" autocomplete="off"'+(tpl0?' value="'+esc(tpl0.t)+'"':'')+'></div>'+
      (tpl0&&tpl0.dn?field('Дней','<select class="ca-tin" id="sh-dn">'+[3,5,7,10,14].map(function(n){return '<option value="'+n+'"'+(n===tpl0.dn?' selected':'')+'>'+n+'</option>'}).join('')+'</select>'):'')+
      (coach0&&ps0.length?field('Сессия','<select class="ca-tin" id="sh-sid">'+ps0.map(function(s){return '<option value="'+s.id+'"'+(s.id===sid0?' selected':'')+'>После '+fmtDay(s.date)+'</option>'}).join('')+'</select>'):'<div class="ca-row"><span class="ca-grow">Сессия</span><span class="ca-val">'+cap(sessLbl(tcl||{sessions:[]},sid0))+'</span></div>')+
      (gl0.length?field('Большая цель','<select class="ca-tin" id="sh-goal"><option value="">Без цели</option>'+gl0.map(function(g){return '<option value="'+g.id+'"'+(g.id===sh.g?' selected':'')+'>'+esc(g.title)+'</option>'}).join('')+'</select>'):'')+
      dlField('sh',sh.dl,'')+(coach0&&!tpl0?'<label class="ca-row"><span class="ca-grow">Сохранить как шаблон</span><span class="ca-switch"><input type="checkbox" id="sh-svt"><span></span></span></label>':'');
    foot=tpl0&&tpl0.dn?'Шаг засчитывается за каждый день, когда клиент сделал запись в дневнике или запись самонаблюдения. Все шаги отмечены = '+W('задание выполнено','задача выполнена')+'.':coach0?W('Задание относится','Задача относится')+' к проведённой сессии. Цель и дедлайн необязательны, шаги можно добавить '+W('в самом задании','в самой задаче')+'. Шаблоны меняются в профиле.':W('Своё задание относится к последней проведённой сессии. Коуч его увидит','Своя задача относится к последней проведённой сессии. Коуч её увидит')+'.'}
  else if(sh.type==='client'){title='Новый клиент';content='<div class="ca-row"><input class="ca-input" id="sh-name" placeholder="Имя и фамилия" data-enter="sheet-ok" autocomplete="off"></div>'}
  else if(sh.type==='space'){title='Новый аккаунт';content='<div class="ca-row">'+seg('space-spec',sh.spec==='psy'?'psy':'coach',[['coach','Я коуч'],['psy','Я психолог']])+'</div><div class="ca-row"><input class="ca-input" id="sh-name" placeholder="Ваше имя" value="'+esc(S.coachName||'')+'" data-enter="sheet-ok" autocomplete="off"></div>'+
      (AU?'<div class="ca-row ca-sub" style="margin:0">Аккаунт откроется по почте '+esc(AU.email)+'</div>':'<div class="ca-row"><input class="ca-input" id="sh-email" type="email" placeholder="Почта для входа" autocomplete="email" autocapitalize="off"></div>'+pwField('sh-pw','Пароль, от 6 символов','new-password','sheet-ok')+'');
    foot=(AU?'':'По почте и паролю вы войдёте с любого устройства, а без них никто не войдёт. ')+'Создадим пустой аккаунт '+(sh.spec==='psy'?'психолога':'коуча')+' с рабочим временем «будни 10–20», его можно поменять в настройках календаря. Потом добавьте клиента и отправьте ему приглашение.'}
  else if(sh.type==='login'&&sh.sent==='confirm'){var cl1=rstLeft(sh.email);title='Подтвердите почту';
    content='<div class="ca-row" style="display:block;line-height:1.45"><div class="ca-head" style="margin-bottom:6px">Письмо для подтверждения отправлено</div><div>Адрес: <b>'+esc(sh.email||'')+'</b></div>'+(sh.at?'<div class="ca-sub">Отправлено в '+hm(new Date(sh.at))+'</div>':'')+'</div>'+
      (sh.err?'<div class="ca-row ca-sub" style="margin:0;display:block;color:var(--orange,#c76a00)">'+esc(sh.err)+'</div>':'')+
      '<div class="ca-row ca-sub" style="margin:0;display:block;line-height:1.45">1. Откройте почту на этом телефоне или компьютере и найдите письмо от <b>no-reply@shatrovphoto.ru</b>. Если его нет через пару минут, проверьте «Спам» и «Промоакции».<br>2. Нажмите ссылку в письме: приложение откроется, вы войдёте автоматически'+(sh.spaceName?', и кабинет будет создан':'')+'.</div>'+
      '<button class="ca-row ca-accent ca-wmain" id="ca-rst" data-act="cf-resend"'+(cl1>0?' disabled':'')+'>'+(cl1>0?'Отправить ещё раз через '+rstFmt(cl1):'Отправить письмо ещё раз')+'</button>'+
      '<button class="ca-row ca-accent ca-wmain" data-act="pw-other">Уже подтвердил(а): войти</button>';
    foot='Без подтверждения войти нельзя: так мы знаем, что почта ваша и на неё придёт ссылка, если забудете пароль.'}
  else if(sh.type==='login'&&sh.sent==='ask'){title='Сброс пароля';
    content='<div class="ca-row ca-sub" style="margin:0;display:block;line-height:1.45">Пришлём на почту ссылку. По ней вы зададите новый пароль, старый перестанет действовать.</div>'+
      '<div class="ca-row"><input class="ca-input" id="sh-email" type="email" placeholder="Почта" value="'+esc(sh.email||'')+'" autocomplete="email" autocapitalize="off" data-enter="sheet-ok"></div>'+
      '<button class="ca-row ca-accent ca-wmain" data-act="sheet-ok"'+(sh.busy?' disabled':'')+'><b>'+(sh.busy?'Отправляем…':'Отправить ссылку для сброса')+'</b></button>'+
      '<button class="ca-row ca-accent ca-wmain" data-act="pw-other">Я вспомнил пароль</button>';
    foot='Письмо обычно приходит за минуту-две, иногда дольше. Повторно отправить можно раз в минуту.'}
  else if(sh.type==='login'&&sh.sent==='reset'){var rl=rstLeft(sh.email);title='Проверьте почту';
    content='<div class="ca-row" style="display:block;line-height:1.45"><div class="ca-head" style="margin-bottom:6px">Письмо '+(sh.err?'уже отправлено':'отправлено')+'</div>'+
      '<div>Адрес: <b>'+esc(sh.email||'')+'</b></div>'+(sh.at?'<div class="ca-sub">Отправлено в '+hm(new Date(sh.at))+'</div>':'')+'</div>'+
      (sh.err?'<div class="ca-row ca-sub" style="margin:0;display:block;color:var(--orange,#c76a00)">'+esc(sh.err)+'</div>':'')+
      '<div class="ca-row ca-sub" style="margin:0;display:block;line-height:1.45">1. Откройте почту на этом телефоне или компьютере. Телефон может не показать уведомление, поэтому загляните в почту сами.<br>2. Найдите письмо от <b>no-reply@shatrovphoto.ru</b>. Если его нет через пару минут, проверьте «Спам» и «Промоакции».<br>3. Нажмите ссылку в письме и задайте новый пароль. Ссылка действует час, работает последняя присланная.</div>'+
      '<button class="ca-row ca-accent ca-wmain" id="ca-rst" data-act="pw-resend"'+(rl>0?' disabled':'')+'>'+(rl>0?'Отправить ещё раз через '+rstFmt(rl):'Отправить письмо ещё раз')+'</button>'+
      '<button class="ca-row ca-accent ca-wmain" data-act="pw-other">Указать другую почту</button>';
    foot='Повторно отправить письмо можно раз в минуту. Частые повторы сервер ненадолго блокирует.'}
  else if(sh.type==='login'){var up=sh.mode==='up';title=sh.why==='protect'?'Вход по паролю':up?'Регистрация':'Вход';
    if(sh.why==='joininv')title=up?'Регистрация':'Вход';
    content=(sh.why==='joininv'?'<div class="ca-row ca-sub" style="margin:0;display:block">'+invWho(sh.inv)+' Придумайте почту и пароль: по ним вы откроете свой кабинет с любого устройства, в том числе из приложения на экране «Домой».</div>':'')+(sh.why==='joinpsy'?'<div class="ca-row ca-sub" style="margin:0;display:block">⁣Психолог пригласил вас. Чтобы ваши записи видели только вы и он, кабинет открывается только по почте и паролю. Создайте аккаунт или войдите в свой.⁣</div>':'')+
      (sh.why==='locked'||sh.why==='join'?'<div class="ca-row ca-sub" style="margin:0;display:block">Кабинет защищён паролем. Войдите в свой аккаунт.</div>':'')+

      '<div class="ca-row"><input class="ca-input" id="sh-email" type="email" placeholder="Почта" value="'+esc(sh.email||'')+'" autocomplete="email" autocapitalize="off"></div>'+
      pwField('sh-pw',up?'Придумайте пароль, от 6 символов':'Пароль',up?'new-password':'current-password','sheet-ok')+
      '<button class="ca-row ca-accent" data-act="login-mode">'+(up?'Уже есть аккаунт? Войти':'Нет аккаунта? Зарегистрироваться')+'</button>'+
      (up?'':'<button class="ca-row ca-accent ca-wmain" data-act="pw-forgot">Забыли пароль?</button>');
    foot=sh.why==='joininv'?(up?'Если у вас уже есть аккаунт (например, у другого коуча), нажмите «Войти»: приглашение добавится к нему.':'Приглашение добавится к этому аккаунту.'):sh.why==='protect'?(ui.role==='coach'?'После этого ссылка «Войти с другого устройства» без пароля не откроет кабинет. Клиенты входят по своим приглашениям, как раньше.':'Почта и пароль нужны, чтобы входить в кабинет с любого устройства. Ссылка-приглашение без пароля перестанет открывать ваши данные, даже у коуча.'):'Войдите, и на этом устройстве появятся все кабинеты, закреплённые за аккаунтом.'}
  else if(sh.type==='newpw'){title=sh.rec?'Новый пароль':'Сменить пароль';
    content=(AU?'<div class="ca-row ca-sub" style="margin:0">'+esc(AU.email)+'</div>':'')+pwField('sh-pw','Новый пароль, от 6 символов','new-password')+pwField('sh-pw2','Повторите пароль','new-password','sheet-ok');
    foot='Пароль сменится на всех устройствах. Там, где вы уже вошли, вход сохранится.'}
  else if(sh.type==='day'){title=sh.pick?'Исключение':'Время на этот день';sh.edit=true;
    content=(sh.pick?field('С','<input class="ca-tin" type="date" id="sh-date" value="'+sh.k+'" min="'+todayKey()+'">')+field('По','<input class="ca-tin" type="date" id="sh-date2" value="'+(sh.k2||sh.k)+'" min="'+todayKey()+'">'):'<div class="ca-row"><span class="ca-grow">'+cap(dayLabel(sh.k))+'</span></div>')+
      (sh.pick?'<label class="ca-row"><span class="ca-grow">Выходной (отпуск)</span><span class="ca-switch"><input type="checkbox" id="sh-off" '+(sh.off?'checked':'')+'><span></span></span></label>':'')+
      field('С','<input class="ca-tin" type="time" id="sh-from" step="900" value="'+sh.from+'">')+field('До','<input class="ca-tin" type="time" id="sh-to" step="900" value="'+sh.to+'">');
    var dr=sh.pick?null:ruleFor(sh.k);
    foot=(sh.pick?'Для одного дня оставьте «По» той же датой. Для отпуска укажите период и включите «Выходной». ':'')+'Меняет время только на '+(sh.pick?'эти даты':'эту дату')+', шаблон недели остаётся прежним.'+(dr?' По шаблону: '+dr.from+'–'+dr.to+'.':'')+' Занятое время внутри дня добавляется отдельно.'}
  else if(sh.type==='rule'){title=sh.edit?'Дни и время':'Добавить дни';
    var oth=week().filter(function(r){return !(sh.edit&&r.id===sh.r)}),many=sh.groups.length>1;
    content=sh.groups.map(function(g,gi){var mv=[];oth.forEach(function(r){var x=g.days.filter(function(w){return r.days.indexOf(w)>=0});if(x.length)mv.push(daysLabel(x)+' сейчас в строке «'+daysLabel(r.days)+' '+r.from+'–'+r.to+'» и '+(x.length>1?'перейдут':'перейдёт')+' сюда')});
      return (gi?'<div class="ca-rgsep"></div>':'')+(many?'<div class="ca-row"><b class="ca-grow">Группа '+(gi+1)+'</b><button class="ca-mini" data-act="rule-del-g" data-g="'+gi+'">Убрать</button></div>':'')+
      '<div class="ca-row ca-wdts">'+WDN.map(function(n,i){return '<button class="ca-wdt'+(g.days.indexOf(i)>=0?' on':'')+'" data-act="rule-wd" data-g="'+gi+'" data-v="'+i+'" aria-pressed="'+(g.days.indexOf(i)>=0)+'">'+n+'</button>'}).join('')+'</div>'+
      (mv.length?'<div class="ca-row ca-sub ca-orange" style="margin:0">'+mv.join('. ')+'.</div>':'')+
      field('С','<input class="ca-tin" type="time" id="sh-from-'+gi+'" step="900" value="'+g.from+'">')+field('До','<input class="ca-tin" type="time" id="sh-to-'+gi+'" step="900" value="'+g.to+'">')+
      field('Перерыв с','<input class="ca-tin" type="time" id="sh-bf-'+gi+'" step="900" value="'+(g.bf||'')+'">')+field('Перерыв до','<input class="ca-tin" type="time" id="sh-bt-'+gi+'" step="900" value="'+(g.bt||'')+'">')}).join('')+
      '<button class="ca-row ca-accent" data-act="rule-add-g"><span style="width:22px">'+ic.plus+'</span>Ещё дни с другим временем</button>';
    foot='Отметьте дни, в которые работаете в это время. Перерыв необязателен, например обед. Если у дней разное время, добавьте группу: «Пн–Пт 10–20» и «Сб 11–15» сохранятся вместе. Один день может быть только в одной группе.';
    if(sh.edit)extra='<section class="ca-group"><div class="ca-card"><button class="ca-row ca-red" style="justify-content:center" data-act="del-rule">Убрать эти дни из шаблона</button></div></section>';}
  else if(sh.type==='offmove'){var mvc0=cl(sh.c),mvs0=mvc0&&find(mvc0.sessions,sh.s);if(!mvs0)return '';title='Перенести сессию';sh.edit=true;
    content='<div class="ca-row"><div class="ca-grow"><div>'+esc(mvc0.name)+'</div><div class="ca-sub">Было: '+fmtS(mvs0)+'</div></div></div>'+
      field('Дата','<input class="ca-tin" type="date" id="sh-date" value="'+sh.k+'" min="'+todayKey()+'">')+field('Начало','<input class="ca-tin" type="time" id="sh-from" step="900" value="'+sh.from+'">')+
      '<div class="ca-row"><textarea class="ca-ta" id="sh-rsn" maxlength="300" placeholder="Причина для клиента, например: я в отпуске до 10 января">'+esc(sh.rsn||'')+'</textarea></div>';
    foot='Клиент получит предложение нового времени и подтвердит или отклонит его. Пока он не ответил, сессия на главной помечена «Ждёт клиента».'}
  else if(sh.type==='appfb'){title='Отзыв о приложении';sh.edit=true;
    content='<div class="ca-row"><textarea class="ca-ta" id="sh-afb" maxlength="4000" rows="6" placeholder="Например: не нашла, где поставить отпуск; хочется напоминание клиенту за день">'+esc(sh.text||'')+'</textarea></div>'+vrRow(sh);
    foot=(vrCan()&&AU?'Можно написать, записать голосом или и то и другое. ':'')+'Вместе с отзывом уйдут ваша роль ('+(psy()?'психолог':ui.role==='coach'?'коуч':'клиент')+'), имя, версия приложения ('+esc(VERSION.split(' · ')[0])+') и устройство: '+esc(platLbl())+'. Отзыв получат только разработчики приложения.'}
  else if(sh.type==='offcancel'){var occ0=cl(sh.c),ocs0=occ0&&find(occ0.sessions,sh.s);if(!ocs0)return '';title='Отменить сессию';sh.edit=true;
    content='<div class="ca-row"><div class="ca-grow"><div>'+esc(occ0.name)+'</div><div class="ca-sub">'+fmtS(ocs0)+'</div></div></div>'+
      '<div class="ca-row"><textarea class="ca-ta" id="sh-rsn" maxlength="300" placeholder="Причина для клиента, например: я в отпуске, давайте найдём другое время"></textarea></div>';
    foot='Клиент увидит, что сессию отменили вы, и причину. С пакета она не спишется и поздней отменой не считается.'}
  else{title='Занятое время';content=field('С','<input class="ca-tin" type="time" id="sh-from" step="900" value="'+sh.from+'">')+field('До','<input class="ca-tin" type="time" id="sh-to" step="900" value="'+sh.to+'">');foot=dayLabel(sh.k)+'. В это время записаться к вам будет нельзя.'}
  var ok=sh.type==='login'?(sh.sent==='confirm'?'Ко входу':sh.sent==='ask'?'':sh.sent==='reset'?'Ко входу':sh.mode==='up'?'Готово':'Войти'):sh.type==='newpw'?'Сохранить':sh.type==='npkg'?'Добавить':sh.type==='offmove'?'Предложить':sh.type==='appfb'?'Отправить':sh.type==='offcancel'?'Отменить сессию':sh.type==='space'?'Создать':sh.type==='client'||!sh.edit?'Добавить':'Готово';
  if(sh.busy)ok='…';
  return '<div class="ca-ov" data-act="close"><div class="ca-sheet"><div class="ca-grab"></div><div class="ca-sheetbar"><div style="justify-self:start">'+navBtn('close','Отмена')+'</div><div class="ca-nav-t">'+title+'</div><div style="justify-self:end">'+(ok?navBtn('sheet-ok','<b>'+ok+'</b>'):'')+'</div></div>'+group('',content,foot)+extra+'</div></div>';
}

/* new design (beta): opt-in switch in the profile, same data and actions */
try{ui.nd=localStorage.getItem('coachapp-nd-off')!=='1'}catch(e){ui.nd=true}
if(ui.nd)ui.tab.coach='today';
function ndWhen(iso){var d=new Date(iso),k=keyOf(d),t=new Date();t.setDate(t.getDate()+1);return k===todayKey()?'Сегодня, '+hm(d):k===keyOf(t)?'Завтра, '+hm(d):fmtShort(iso)}
function ndAvaBtn(){return '<button class="ca-ndava" data-act="nd-prof" aria-label="Профиль и настройки" title="Профиль и настройки">'+avatar(whoName(),34,ui.role,myAva())+'<span class="ca-ndgear">'+ic.gear+'</span></button>'}
function ndHead(t,more){return '<div class="ca-ndh"><span>'+t+'</span>'+(more||'')+'</div>'}
function ndMore(act,label,extra){return '<button class="ca-ndlink" data-act="'+act+'"'+(extra||'')+'>'+label+'</button>'}
/* v79: last held sessions on the coach home screen, with a mark when the note or the tasks were not written after the meeting */
function lastSessRow(u){var s=u.s,c=u.c,miss=[];
  if(!s.noshow){
    var sn=s.sn||{},noted=[s.note,s.noteT,sn.draft,sn.draftT].some(function(x){return String(x||'').trim()})||sn.sentAt||S.notes.some(function(n){return n.sid===s.id&&n.by==='coach'&&String(n.text||n.title||'').trim()});
    if(!noted)miss.push('нет заметки');
    if(!sessTasksOf(c,s.id).length)miss.push(W('нет заданий','нет задач'));
  }
  return '<button class="ca-row ca-last" data-act="open-note" data-c="'+c.id+'" data-s="'+s.id+'"><span class="ca-ndtime">'+fmtDay(s.date)+'<br>'+hm(new Date(s.date))+'</span><div class="ca-grow">'+esc(c.name)+(miss.length?'<div class="ca-sub ca-orange">'+cap(miss.join(' · '))+'</div>':'<div class="ca-sub">'+fmtLbl(s)+'</div>')+'</div>'+(s.noshow?sessTag(s):'')+ic.chev+'</button>'}
function ndLastSessions(){
  var l=allSess().filter(function(u){return sessKind(u.s)==='past'}).reverse().slice(0,3);
  if(!l.length)return '';
  return ndHead('Последние сессии',ndMore('open-allsess','Все',' data-v="past"'))+'<section class="ca-group"><div class="ca-card">'+l.map(lastSessRow).join('')+'</div></section>'}
function ndCoachToday(){
  if(S.loading)return {title:'Главная',large:true,body:loadingBody()};
  var body='',up=upcomingSessions(),nx=up[0],ofl=offList();
  if(ofl.length&&!ui.offToasted){ui.offToasted=true;setTimeout(function(){toast('На выходные или в нерабочее время попали записи: '+ofl.length+'. Они в «Запросах» ниже',true)},700)}
  if(nx)body+='<section class="ca-group"><div class="ca-card ca-ndhero ca-tap" data-act="open-note" data-c="'+nx.c.id+'" data-s="'+nx.s.id+'" role="button"><div class="ca-ndcap">'+(keyOf(new Date(nx.s.date))===todayKey()?'Следующая сессия':'Сегодня сессий нет · следующая')+'</div><div class="ca-ndrow">'+cAva(nx.c,48)+'<div class="ca-grow"><div class="ca-ndbig">'+ndWhen(nx.s.date)+'</div><div class="ca-sub">'+esc(nx.c.name)+' · '+fmtDur(nx.s.dur||60)+' · '+fmtLbl(nx.s,1)+'</div></div>'+ic.chev+'</div>'+(nx.s.visit?'<div class="ca-ndok">'+svgc(ic.check,'ca-ico-s')+'Подтвердил(а), что придёт</div>':'')+'<div class="ca-sub" style="margin-top:8px">'+cap(briefLine(nx.c))+'</div></div></section>';
  var by={},order=[];function item(c,h){if(!by[c.id]){by[c.id]=[];order.push(c)}by[c.id].push(h)}
  function btns(h){return '<div class="ca-ndbtns">'+h+'</div>'}
  requests().forEach(function(u){item(u.c,'<div class="ca-ndit"><div class="ca-tap" data-act="open-req" data-c="'+u.c.id+'" data-s="'+u.s.id+'" role="button"><b>'+(u.s.movedFrom?'Просит перенести':'Просит запись')+'</b> · '+fmtS(u.s)+', '+fmtLbl(u.s,1)+(u.s.movedFrom?'<div class="ca-sub">было '+fmtShort(u.s.movedFrom)+(u.s.late?', меньше чем за 24 ч':'')+'</div>':'')+(u.s.comment?'<div class="ca-sub ca-ndquote">«'+esc(u.s.comment)+'»</div>':'')+reasonLine(u.s)+(offWork(u.s,true)?'<div class="ca-sub ca-orange">'+offWhy(u.s)+'</div>':'')+'</div>'+
    btns('<button class="ca-mini" data-act="decline-s" data-c="'+u.c.id+'" data-s="'+u.s.id+'">Отклонить</button><button class="ca-mini pri" data-act="confirm-s" data-c="'+u.c.id+'" data-s="'+u.s.id+'">Подтвердить</button>')+'</div>')});
  S.clients.forEach(function(c){c.sessions.forEach(function(s){if(st(s)==='cancelled'&&s.was!=='pending'&&s.cby!=='coach'&&new Date(s.date)>now())item(c,'<div class="ca-ndit ca-tap" data-act="open-client" data-c="'+c.id+'" role="button"><b>Отменил(а)</b> · '+fmtS(s)+(s.late?'<div class="ca-sub ca-red">меньше чем за 24 ч</div>':'')+reasonLine(s)+'</div>')})});
  S.clients.forEach(function(c){var u=pkgUse(c);
    payAsk(c,u).forEach(function(s){item(c,'<div class="ca-ndit"><div class="ca-tap" data-act="open-note" data-c="'+c.id+'" data-s="'+s.id+'" role="button"><b>Оплатил(а)?</b> · '+fmtS(s)+(sessPrice(s)?', '+rub(sessPrice(s)):'')+'</div>'+btns('<button class="ca-mini" data-act="pay-no" data-c="'+c.id+'" data-s="'+s.id+'">Пока нет</button><button class="ca-mini pri" data-act="pay-yes" data-c="'+c.id+'" data-s="'+s.id+'">Оплачено</button>')+'</div>')});
    payDue(c,u).forEach(function(s){item(c,'<div class="ca-ndit"><div class="ca-tap" data-act="open-note" data-c="'+c.id+'" data-s="'+s.id+'" role="button"><b>Ждёт оплаты</b> · '+fmtS(s)+(sessPrice(s)?', '+rub(sessPrice(s)):'')+remSub(s)+'</div>'+btns(remBtn(c,s)+'<button class="ca-mini pri" data-act="pay-yes" data-c="'+c.id+'" data-s="'+s.id+'">Оплачено</button>')+'</div>')});
    pkgDue(c).forEach(function(p){item(c,'<div class="ca-ndit"><div><b>Ждёт оплаты</b> · '+esc(pkgName(p))+(p.price?', '+rub(p.price):'')+remSub(p)+'</div>'+btns(remBtn(c,null,p)+'<button class="ca-mini pri" data-act="pkg-paid" data-c="'+c.id+'" data-v="'+p.id+'">Оплачено</button>')+'</div>')})});
  offList().forEach(function(u){item(u.c,'<div class="ca-ndit"><div class="ca-tap" data-act="open-note" data-c="'+u.c.id+'" data-s="'+u.s.id+'" role="button"><b>Попала на нерабочее время</b> · '+fmtS(u.s)+'<div class="ca-sub ca-orange">'+offWhy(u.s)+'</div></div>'+offBtns(u.c,u.s)+'</div>')});
  rebookList().forEach(function(x){var g=x.g,c=x.c;
    item(c,'<div class="ca-ndit"><div><b>Пора записать снова</b> · '+(g.ask?'как часто встречаетесь?':EVERY[g.every].toLowerCase())+'</div>'+btns(g.ask?'<button class="ca-mini" data-act="cnb-hide" data-s="'+g.lp.id+'">Позже</button>'+[7,14,28].map(function(v){return '<button class="ca-mini" data-act="every-set" data-c="'+c.id+'" data-v="'+v+'">'+{7:'Неделя',14:'2 недели',28:'Месяц'}[v]+'</button>'}).join('')
      :'<button class="ca-mini" data-act="cnb-hide" data-s="'+g.lp.id+'">Позже</button><button class="ca-mini pri" data-act="propose-next" data-c="'+c.id+'" data-k="'+g.k+'" data-t="'+g.t+'">Предложить '+fmtDay(g.k+'T12:00')+', '+fromMin(g.t)+'</button>')+'</div>')});
  var n=0;order.forEach(function(c){n+=by[c.id].length});
  body+=ndHead(psy()?'Заявки':'Запросы',n?'<span class="ca-sub">'+n+'</span>':'');
  body+=n?order.map(function(c){return '<section class="ca-group ca-ndgrp"><div class="ca-card"><div class="ca-ndwho ca-tap" data-act="open-client" data-c="'+c.id+'" role="button">'+cAva(c,32)+'<b>'+esc(c.name)+'</b></div>'+by[c.id].join('')+'</div></section>'}).join('')
    :'<section class="ca-group"><div class="ca-card ca-ndempty">Новых запросов нет. Когда клиент запишется или попросит перенос, это появится здесь.</div></section>';
  body+=ndLastSessions();
  var ev=FEED.ev.slice().sort(function(a,b){return String(b.at).localeCompare(String(a.at))}).slice(0,3);
  if(ev.length)body+=ndHead('Что нового',ndMore('open-feed','Все'))+'<section class="ca-group"><div class="ca-card">'+ev.map(evRow).join('')+'</div></section>';
  var u3=up.slice(0,3);
  if(u3.length)body+=ndHead('Ближайшие сессии',ndMore('open-allsess','Все',' data-v="fut"'))+'<section class="ca-group"><div class="ca-card">'+u3.map(function(u){return '<button class="ca-row" data-act="open-note" data-c="'+u.c.id+'" data-s="'+u.s.id+'"><span class="ca-ndtime">'+fmtDay(u.s.date)+'<br>'+hm(new Date(u.s.date))+'</span><div class="ca-grow">'+esc(u.c.name)+'<div class="ca-sub">'+fmtLbl(u.s)+(u.s.visit?' · придёт':'')+'</div></div>'+ic.chev+'</button>'}).join('')+'</div></section>';
  if(!S.clients.length)body+='<div class="ca-empty">'+ic.users+'<b>Клиентов пока нет</b>Нажмите + вверху, чтобы добавить первого.</div>';
  return {title:'Главная',large:true,titleBtn:'<button class="ca-lbtn" data-act="new-sess" aria-label="Добавить сессию">'+ic.plus+'</button>',body:body};
}
function ndCoachClients(){
  if(S.loading)return {title:'Клиенты',large:true,body:loadingBody()};
  var a=allClients(),body=a.body;
  if(S.clients.length){var cs0=coachTotals();body+=group('','<button class="ca-row" data-act="open-stats"><span class="ca-accent">'+svgc(ic.chart,'ca-ico')+'</span><div class="ca-grow"><div class="ca-head">Статистика</div><div class="ca-sub">'+cs0.s+' '+plural(cs0.s,'сессия','сессии','сессий')+' · '+hrs(cs0.min)+' ч · '+W('задания','задачи')+' '+cs0.ctd+' из '+cs0.ct+'</div></div>'+ic.chev+'</button>')}
  return {title:'Клиенты',large:true,titleBtn:'<button class="ca-lbtn" data-act="add-client" aria-label="Добавить клиента">'+ic.plus+'</button>',body:body};
}
function ndClientDetail(cid){
  var c=cl(cid);if(!c)return {title:'',left:backBtn,body:'<div class="ca-empty"><b>Клиент не найден</b></div>'};
  seeEv(function(e){return e.cid===cid});
  var ns=nextSession(c),sg=ui.cseg==='s'||ui.cseg==='n'?ui.cseg:'o',body='';
  body+='<div class="ca-ndprof">'+cAva(c,72)+'<div class="ca-ndname">'+esc(c.name)+'</div><div class="ca-sub">'+esc([c.contact,c.tz?tzName(c.tz):''].filter(Boolean).join(' · ')||(c.archived?'В архиве с '+fmtDay(c.archived):'Клиент'))+'</div></div>';
  body+='<div class="ca-ndq">'+[['new-sess',ic.calPlus,'Записать'],['new-task',ic.check,W('Задание','Задача')],['new-goal',ic.target,'Цель'],['open-about',ic.person,'Данные']].map(function(q){return '<button data-act="'+q[0]+'" data-c="'+c.id+'">'+q[1]+'<span>'+q[2]+'</span></button>'}).join('')+'</div>';
  if(c.archived)body+=group('','<div class="ca-row"><div class="ca-grow">В архиве с '+fmtDay(c.archived)+'</div><button class="ca-mini pri" data-act="unarch-cl" data-c="'+c.id+'">Вернуть</button></div>');
  if(acc().mode==='coach'&&!c.archived&&!c.tz)body+=group('','<button class="ca-row ca-accent" data-act="invite" data-c="'+c.id+'"><span style="width:22px">'+ic.link+'</span><div class="ca-grow">Ссылка-приглашение<div class="ca-sub">Клиент ещё не открывал приложение</div></div>'+ic.chev+'</button>');
  var rq=reqRows(c);if(rq)body+=group('',rq);
  var nb=nextSugg(c);if(nb&&!c.archived)body+=group('',rebookRow(c,nb));
  var u=pkgUse(c),pa=pkgActive(c,u)[0],info='<button class="ca-row" '+(ns?'data-act="open-note" data-c="'+c.id+'" data-s="'+ns.id+'"':'data-act="new-sess" data-c="'+c.id+'"')+'><span class="ca-accent">'+svgc(ic.clock,'ca-ico')+'</span><div class="ca-grow">'+(ns?ndWhen(ns.date)+'–'+range(ns.date,ns.dur).split('–')[1]+'<div class="ca-sub">'+fmtLbl(ns)+' · '+(st(ns)==='pending'?'ждёт подтверждения':ns.visit?'придёт':'подтверждена')+'</div>':'Нет записи<div class="ca-sub">Записать на сессию</div>')+'</div>'+ic.chev+'</button>';
  if(pa)info+='<div class="ca-row"><span class="ca-accent">'+svgc(ic.box,'ca-ico')+'</span><div class="ca-grow">'+esc(pkgName(pa))+'<div class="ca-sub">Осталось '+(pa.n-u.used[pa.id])+' из '+pa.n+' · '+(pa.paid?'оплачен':'не оплачен')+'</div></div></div>';
  body+=group('',info);
  body+='<div class="ca-ndseg">'+seg('nd-seg',sg,[['o','Обзор'],['s','Сессии'],['n','Заметки']])+'</div>';
  if(sg==='o'){
    var gdn=goalsSorted(c).filter(function(g){return gStatus(g)==='done'}),xr=allTasksBtn(c)+archRow(c)+trashRow(c);
    body+=gtTree(c);
    if(gdn.length)body+=group('Достигнутые цели',gdn.map(function(g){return goalRow(c,g)}).join(''));
    if(xr)body+=group('',xr);
    var dl=dyList(c,true),lm=dl[0];
    body+=group('От клиента',(dl.length?'<button class="ca-row" data-act="open-diary" data-c="'+c.id+'"><span class="ca-accent">'+svgc(ic.note,'ca-ico')+'</span><div class="ca-grow"><div>Дневник'+newTag('dy-'+c.id+'-'+(lm?lm.day:''))+'</div><div class="ca-sub">'+dl.length+' '+plural(dl.length,'запись','записи','записей')+', последняя '+dyDay(lm.day).toLowerCase()+'</div></div>'+ic.chev+'</button>':'<div class="ca-row"><span class="ca-sub" style="margin:0">'+svgc(ic.note,'ca-ico')+'</span><div class="ca-grow">Дневник<div class="ca-sub">Клиент пока не делился записями</div></div></div>')+(psy()?obsCoachRow(c):'')+rvCoachRow(c)+
      '<button class="ca-row" data-act="open-about" data-c="'+c.id+'"><span class="ca-accent">'+svgc(ic.person,'ca-ico')+'</span><div class="ca-grow">Анкета и данные'+newTag(c.id)+'<div class="ca-sub">ответы, заметки о клиенте, статистика</div></div>'+ic.chev+'</button>');
  }else if(sg==='s'){
    var fut=c.sessions.filter(function(s){return new Date(s.date)>now()&&active(s)}).sort(byDate),past=c.sessions.filter(function(s){return new Date(s.date)<=now()}).sort(byDate).reverse();
    body+=group('Запланированные',(fut.length?fut.map(function(s){return cSessRow(c,s)}).join(''):'<div class="ca-row ca-sub" style="margin:0">Будущих сессий нет</div>')+'<button class="ca-row ca-accent" data-act="new-sess" data-c="'+c.id+'"><span style="width:20px">'+ic.plus+'</span>Записать</button>');
    body+=group('Прошедшие'+(past.length?' · '+past.length:''),(past.length?past.slice(0,5).map(function(s){return cSessRow(c,s)}).join(''):'<div class="ca-row ca-sub" style="margin:0">Пока ни одной</div>')+(past.length>5?'<button class="ca-row ca-accent" data-act="open-allsess" data-v="past" data-c="'+c.id+'"><div class="ca-grow">Показать все</div><span class="ca-val">'+past.length+'</span>'+ic.chev+'</button>':''));
    body+=group('','<button class="ca-row" data-act="every-menu" data-c="'+c.id+'"><div class="ca-grow">Частота встреч</div><span class="ca-val">'+(c.every!=null?EVERY[c.every]:'Не задана')+'</span>'+ic.chev+'</button>');
    body+=payBlock(c);
  }else{
    var nl=noteEntries().filter(function(e){return e.cid===c.id});
    body+=group('',(nl.length?nl.map(noteRow).join(''):'<div class="ca-row ca-sub" style="margin:0">Заметок пока нет</div>')+'<button class="ca-row ca-accent" data-act="new-fnote" data-c="'+c.id+'"><span style="width:22px">'+ic.plus+'</span>Новая заметка</button>');
  }
  return {title:'',left:backBtn,right:'<button class="ca-btn-nav" data-act="nd-cmenu" data-c="'+c.id+'" aria-label="Ещё">'+ic.more+'</button>',body:body};
}
function ndClientHome(){
  if(S.loading||ui.sync==='gone'){var o=clientHome();o.title='Главная';return o}
  var c=me();if(!c)return {title:'Главная',large:true,body:''};
  var body='',list=c.sessions.filter(function(s){return new Date(s.date)>now()&&active(s)&&!waitsClient(s)&&!HID[s.id]}).sort(byDate),nx=list[0];
  if(nx){var vb=needVisit(nx)?'<div class="ca-ndbtns wide"><button class="ca-mini" data-act="no-visit" data-s="'+nx.id+'">Не приду</button><button class="ca-mini pri" data-act="visit-ok" data-s="'+nx.id+'">Приду</button></div>':nx.visit?'<div class="ca-ndok">'+svgc(ic.check,'ca-ico-s')+'Вы подтвердили, что придёте</div>':st(nx)==='pending'?'<div class="ca-sub">Ждёт подтверждения коуча</div>':'';
    body+='<section class="ca-group"><div class="ca-card ca-ndhero"><div class="ca-tap" data-act="open-csess" data-s="'+nx.id+'" role="button"><div class="ca-ndcap">Следующая сессия</div><div class="ca-ndrow"><div class="ca-grow"><div class="ca-ndbig">'+ndWhen(nx.date)+'–'+range(nx.date,nx.dur).split('–')[1]+'</div><div class="ca-sub">'+fmtLbl(nx)+' · '+esc(S.coachName||'коуч')+'</div>'+prepLine(nx)+'</div>'+ic.chev+'</div></div>'+vb+'</div></section>'}
  body+='<section class="ca-group"><button class="ca-ndbook" data-act="tab" data-v="booking">'+ic.plus+(nx?'Записаться ещё':'Записаться на сессию')+'</button></section>';
  var todo='';
  if(intakeNeeded(c)){var qn=S.intake.questions.length;todo+=group('','<button class="ca-row" data-act="open-intake"><span class="ca-accent">'+svgc(ic.pen,'ca-ico')+'</span><div class="ca-grow"><div class="ca-head">Анкета знакомства</div><div class="ca-sub">'+qn+' '+plural(qn,'вопрос','вопроса','вопросов')+' от коуча до первой встречи</div></div>'+ic.chev+'</button>')}
  c.sessions.filter(function(s){return new Date(s.date)>now()&&waitsClient(s)}).sort(byDate).forEach(function(s){todo+=group('','<div class="ca-ndit" style="padding-left:16px"><div class="ca-tap" data-act="open-csess" data-s="'+s.id+'" role="button"><b>Коуч предлагает время</b>'+newTag(s.id)+'<div class="ca-sub">'+fmtS(s)+' · '+fmtLbl(s)+'</div>'+prepLine(s)+'</div><div class="ca-ndbtns"><button class="ca-mini" data-act="reject-s" data-s="'+s.id+'">Отклонить</button><button class="ca-mini pri" data-act="accept-s" data-s="'+s.id+'">Подтвердить</button></div></div>')});
  clientActions().forEach(function(x){if(x.k==='visit'&&(!nx||x.s.id!==nx.id))todo+=group('',visitCard(x.s));else if(x.k==='next')todo+=group('',nextCard(x.g))});
  todo+=payRemCards(c)+dueCard(c);
  if(rqDue(c))todo+=group('',rqCard(c));
  if(todo)body+=ndHead('Для вас')+todo;
  var op=curTasks(c).filter(isOpenT).sort(function(a,b){return String(a.deadline||'9').localeCompare(String(b.deadline||'9'))}).slice(0,3);
  body+=ndHead(W('Задания','Задачи'),ndMore('tab','Все',' data-v="progress"'))+(op.length?gtPart(c,op,{k:'h:',st:'near',more:1}):group('','<div class="ca-row ca-sub" style="margin:0">Открытых '+W('заданий','задач')+' нет</div>'));
  body+=diaryCard(c);
  return {title:'Главная',large:true,body:body};
}
function ndClientCoach(){
  if(S.loading)return {title:'Коуч',large:true,body:loadingBody()};
  var c=me(),cp=coachPage(),body=cp.body;
  if(c){body+=clientPay(c);
    var list=c.sessions.filter(function(s){return new Date(s.date)>now()&&st(s)!=='cancelled'&&s.declinedBy!=='client'&&!HID[s.id]}).sort(byDate),past=c.sessions.filter(isPast).sort(byDate).reverse();
    body+=group('Мои сессии',(list.length?list.map(function(s){var x=sessStatus(s);return '<button class="ca-row" data-act="open-csess" data-s="'+s.id+'"><div class="ca-grow">'+fmtS(s)+newTag(s.id)+'<div class="ca-sub">'+fmtLbl(s)+' · '+x.sub+'</div></div>'+ic.chev+'</button>'}).join(''):'<div class="ca-row ca-sub" style="margin:0">Будущих записей нет</div>')+
      (past.length?'<button class="ca-row" data-act="open-past"><div class="ca-grow">Прошедшие</div><span class="ca-val">'+past.length+'</span>'+ic.chev+'</button>':''));}
  body+=group('','<button class="ca-row" data-act="nd-prof"><span class="ca-accent">'+svgc(ic.gear,'ca-ico')+'</span><div class="ca-grow">Мой профиль и настройки</div>'+ic.chev+'</button>');
  return {title:'Мой коуч',large:true,body:body};
}
function ndTabs(){return ui.role==='coach'?[['today','Главная',ic.clock],['clients','Клиенты',ic.users],['calendar','Календарь',ic.cal],['notes','Заметки',ic.note]]:[['home','Главная',ic.cal],['progress',W('Задания','Задачи'),ic.target],['notes','Дневник',ic.note],['coach','Коуч',ic.person]]}
function ndScreen(){var t=ui.tab[ui.role];
  if(ui.role==='coach'){if(t==='settings'||!t)t=ui.tab.coach='today';return t==='today'?ndCoachToday():t==='clients'?ndCoachClients():t==='calendar'?coachCalendar():notesTab()}
  if(t==='settings')t=ui.tab.client='coach';return t==='progress'?clientProgress():t==='notes'?ndClientDiary():t==='coach'?ndClientCoach():ndClientHome()}

/* render */
var lastKey='',scrollMem={},deferred=false;
function editing(){var el=document.activeElement;return el&&(el.tagName==='TEXTAREA'||el.tagName==='SELECT'||(el.tagName==='INPUT'&&el.type!=='checkbox'))&&document.getElementById('ca-root').contains(el)}
function safeRender(){if(editing()||formOpen()){deferred=true;return}render()}
function render(){
  if(VR&&ui.sheet!==VR.sh)vrDrop();
  if(ui.role==='client'&&S&&!S.loading&&psy())diarySync(me());
  var app=document.getElementById('ca-app');if(!app)return;deferred=false;
  if(welcomeOn()){var wv={},ov0={},osh=ui.sheet;Array.prototype.forEach.call(app.querySelectorAll('.ca-welcome input[id^="sh-"]'),function(e){wv[e.id]=e.value});Array.prototype.forEach.call(app.querySelectorAll('.ca-ov input[id^="sh-"]'),function(e){ov0[e.id]=e.value});
    app.innerHTML=welcomeHtml()+sheetHtml()+(ui.toast?'<div class="ca-toast'+(ui.toast.warn?' warn':'')+'">'+(ui.toast.warn?ic.warn:ic.check)+ui.toast.text+'</div>':'');
    Object.keys(wv).forEach(function(id){var e=app.querySelector('.ca-welcome #'+id);if(e&&wv[id])e.value=wv[id]});
    if(osh&&ui.sheet===osh)Object.keys(ov0).forEach(function(id){var e=app.querySelector('.ca-ov #'+id);if(e&&ov0[id]&&!e.value)e.value=ov0[id]});return}
  if(ui.pick&&pickNeeded()){app.classList.remove('ca-psy');app.innerHTML=pickHtml()+(ui.toast?'<div class="ca-toast'+(ui.toast.warn?' warn':'')+'">'+(ui.toast.warn?ic.warn:ic.check)+ui.toast.text.split('\u2063').join('')+'</div>':'');return}
  ui.pick=false;
  var top=ui.stack[ui.stack.length-1],sc,key;
  if(S&&!S.loading&&FEED.key!==feedKey())feedSync(true);
  if(S&&!S.loading){var ca0=acc();if(ca0&&ca0.mode==='client'){var sp0=S.prof&&S.prof.spec||'';if((ca0.spec||'')!==sp0){ca0.spec=sp0;saveA()}}}
  var nk=top?top.type+(top.c||'')+(top.s||top.t||top.n||top.g||''):ui.role+ui.tab[ui.role];if(nk!==ui.navKey){ui.navKey=nk;ui.viewStart=Date.now();ui.keep={};ui.more={};ui.dl=null;ui.fbJust=null;if(!top||top.type!=='review')ui.rvd=null}
  if(top&&(top.type==='ndprof'||(ui.nd&&top.type==='client'))){key=top.type+(top.c||'')+(ui.cseg||'');if(top.type==='ndprof'){sc=settings();sc.large=false;sc.left=backBtn;sc.title='Профиль';sc.titleBtn=''}else sc=ndClientDetail(top.c)}
  else if(top){key=top.type+top.c+(top.s||top.t||top.n||top.g||'');sc=top.type==='client'?clientDetail(top.c):top.type==='note'?sessionNote(top.c,top.s):top.type==='about'?aboutView(top.c):top.type==='fnote'?fnoteView(top.n):top.type==='trash'?trashView(top.c):top.type==='intake'?intakeView():top.type==='qedit'?intakeEditor():top.type==='ctask'?taskView(top.c,top.t):top.type==='goal'?goalView(top.c,top.g):top.type==='tasks'?tasksPage(top.c):top.type==='csess'?clientSession(top.s):top.type==='past'?pastList():top.type==='calset'?calSettings():top.type==='offwork'?offView():top.type==='allcl'?allClients():top.type==='rebook'?rebookView():top.type==='allsess'?allSessions():top.type==='arch'?archView():top.type==='stats'?statsView():top.type==='feed'?feedView():top.type==='coachp'?coachPage():top.type==='reviews'?reviewsView():top.type==='look'?lookView():top.type==='notif'?notifView():top.type==='ckl'?cklView():top.type==='tpls'?tplView():top.type==='docs'?docsView():top.type==='doc'?docView(top.n):top.type==='review'?reviewView():top.type==='rvc'?rvcView(top.c):top.type==='diary'?diaryView(top.c):top.type==='dentry'?dentryView(top.c,top.n):top.type==='obs'?obsView(top.c,top.n):top.type==='obsl'?obsListView(top.c):top.type==='booking'?booking():top.type==='garch'?garchView(top.c):top.type==='chg'?chgView(top.s,top.nv):taskView(top.c,top.t)}
  else if(ui.nd){key='nd-'+ui.role+'-'+ui.tab[ui.role]+(ui.tab[ui.role]==='calendar'?ui.calDay:'');sc=ndScreen()}
  else if(ui.tab[ui.role]==='today'||ui.tab[ui.role]==='coach'){ui.tab[ui.role]=ui.role==='coach'?'clients':'settings';return render()}
  else if(ui.tab[ui.role]==='settings'){key='settings-'+ui.role;sc=settings()}
  else if(ui.tab[ui.role]==='notes'){key='notes-'+ui.role;sc=notesTab()}
  else if(ui.role==='coach'){key='coach-'+ui.tab.coach+(ui.tab.coach==='calendar'?ui.calDay:'');sc=ui.tab.coach==='calendar'?coachCalendar():coachClients()}
  else{key='client-'+ui.tab.client;sc=ui.tab.client==='progress'?clientProgress():clientHome()}
  var old=app.querySelector('.ca-scroll');if(old)scrollMem[lastKey]=old.scrollTop;
  var oldDays=app.querySelector('.ca-days'),daysScroll=oldDays?oldDays.scrollLeft:0;
  var tabs=ui.nd?ndTabs():ui.role==='coach'?[['clients','Клиенты',ic.users],['calendar','Календарь',ic.cal],['notes','Заметки',ic.note],['settings','Профиль',ic.person]]:[['home','Сессии',ic.cal],['progress',W('Задания','Задачи'),ic.target],['notes','Заметки',ic.note],['settings','Профиль',ic.person]];
  var cur=ui.tab[ui.role],badge=bellCount();if(cur==='booking')cur='home';app.classList.toggle('ca-nd',!!ui.nd);var PSY=psy();app.classList.toggle('ca-psy',PSY);
  var header=top?'<header class="ca-nav"><div class="ca-nav-l">'+(sc.left||'')+'</div><div class="ca-nav-t">'+(sc.title||'')+'</div><div class="ca-nav-r">'+(sc.right||'')+'</div></header>'
    :'<header class="ca-nav ca-nav-root"><div style="min-width:0">'+meChip()+'</div><div class="ca-nav-r">'+(acc().mode==='demo'?'<button class="ca-demox" data-act="demo-exit">Выйти из демо</button>':'')+(sc.right||'')+(ui.nd?(cur==='today'||cur==='home'?bellBtn():'')+ndAvaBtn():bellBtn())+'</div></header>';
  var snap=formSnap(app,key);
  var H='<div class="ca-screen'+(ui.anim?' ca-'+ui.anim:'')+'">'+header+'<main class="ca-scroll">'+(sc.large?(sc.titleBtn?'<div class="ca-lrow"><h1 class="ca-large">'+sc.title+'</h1>'+sc.titleBtn+'</div>':'<h1 class="ca-large">'+sc.title+'</h1>'):'')+sc.body+'</main></div>'+
    '<nav class="ca-tabbar">'+tabs.map(function(t){return '<button class="ca-tab'+(t[0]===cur&&!top?' on':t[0]===cur?' on':'')+'" data-act="tab" data-v="'+t[0]+'">'+t[2]+'<span>'+t[1]+'</span>'+((ui.nd?(t[0]==='today'||t[0]==='home')&&cur!==t[0]:(t[0]==='clients'||t[0]==='home'))&&badge?'<span class="ca-badge">'+badge+'</span>':'')+'</button>'}).join('')+'</nav>'+
    '<div class="ca-rotate">'+svgc(ic.reset,'ca-ico')+'<b>Поверните телефон</b>Приложение работает только в вертикальном положении.</div>'+sheetHtml()+(ui.toast?'<div class="ca-toast'+(ui.toast.warn?' warn':'')+'">'+(ui.toast.warn?ic.warn:ic.check)+ui.toast.text+(ui.toast.undo?'<button class="ca-undo" data-act="'+(ui.toast.undo.a||'undo-deltask')+'"data-c="'+ui.toast.undo.c+'" data-t="'+ui.toast.undo.t+'" data-i="'+ui.toast.undo.i+'">Вернуть</button>':'')+'</div>':'');
  app.innerHTML=PSY?psyText(H):H.split('\u2063').join('');
  var newSh=ui.sheet!==lastSheet;formBack(app,snap);lastSheet=ui.sheet;
  var sc2=app.querySelector('.ca-scroll');
  if(sc2){if(key===lastKey&&scrollMem[key])sc2.scrollTop=scrollMem[key];else if((ui.anim==='pop'||(!ui.anim&&!top))&&scrollMem[key])sc2.scrollTop=scrollMem[key]}
  var nd=app.querySelector('.ca-days');if(nd&&key===lastKey)nd.scrollLeft=daysScroll;
  var tlEl=app.querySelector('.ca-tl');if(tlEl&&sc2&&ui.calScroll){var stk=app.querySelector('.ca-calsticky');sc2.scrollTop=tlEl.offsetTop+calTarget()-(stk?stk.offsetHeight:0)-8;ui.calScroll=false}
  if(FX)app.appendChild(FX);
  if(ui.shake){var sk=app.querySelector('.ca-check[data-t="'+ui.shake+'"]');if(sk){sk.classList.remove('ca-shake');sk.getBoundingClientRect();sk.classList.add('ca-shake')}ui.shake=null}
  if(ui.pop){var ck=app.querySelector('.ca-check[data-t="'+ui.pop+'"]');if(ck){ck.classList.add('ca-popped');sparks(ck)}ui.pop=null}
  var pbs=app.querySelectorAll('.ca-pbar i[data-to]');if(pbs.length&&(ui.barFrom!=null||ui.barFromS)){Array.prototype.forEach.call(pbs,function(pb){pb.getBoundingClientRect()});requestAnimationFrame(function(){Array.prototype.forEach.call(pbs,function(pb){pb.style.width=pb.getAttribute('data-to')+'%'})})}ui.barFrom=null;ui.barFromS=null;
  if(ui.popStep){var sk=app.querySelector('[data-act="step-tog"][data-i="'+ui.popStep+'"]');if(sk){sk.classList.add('ca-popped');sparks(sk,true)}var tk=app.querySelector('.ca-check[data-act="toggle"][data-t="'+ui.popTask+'"]');if(tk){tk.classList.add('ca-popped');sparks(tk,true)}ui.popStep=null;ui.popTask=null}
  if(key==='notes-'+ui.role&&!top)applyNoteSearch();else if(top&&top.type==='allcl')applySearch(ui.cq);else if(top&&top.type==='allsess')applySearch(ui.sq);
  fitAll(app);
  if(ui.focusNote){var fta=app.querySelector('textarea[data-input="ftext"]');if(fta)setTimeout(function(){fta.focus()},300);ui.focusNote=false}
  lastKey=key;ui.anim=null;
  if(newSh&&ui.sheet&&/^(client|space|ngoal|ntask|egoal|etask|estep|nstep)$/.test(ui.sheet.type)){var inp=fld('sh-name')||fld('sh-gt')||fld('sh-tt')||fld('sh-st');if(inp)setTimeout(function(){inp.focus()},250)}
}
var toastTimer;
function toast(t,warn,undo){ui.toast={text:t,warn:!!warn,undo:undo||null};render();clearTimeout(toastTimer);toastTimer=setTimeout(function(){ui.toast=null;var te=document.querySelector('#ca-app .ca-toast');if(te)te.remove();safeRender()},undo?5000:1800)}
function push(item){ui.stack.push(item);ui.anim='push';render()}
/* v40: the start screen and a sheet over it both have #sh-email / #sh-pw: read the sheet's field first */
function fld(id){var ov=document.querySelector('#ca-app .ca-ov');return (ov&&ov.querySelector('#'+id))||document.getElementById(id)}
function val(id){var el=fld(id);return el?el.value.trim():''}

/* accounts */
/* role switch: shown when this device has a coach cabinet and a client cabinet */
/* v38: psychologist cabinet = a second coach cabinet of the same account, code starts with 'p', profile prof.spec='psy' */
function isPsyAcc(x){return !!x&&x.mode==='coach'&&(x.spec==='psy'||/^p/.test(x.code||''))}
function accRole(x){return x.mode==='client'?'client':x.mode==='coach'?(isPsyAcc(x)?'psy':'coach'):x.mode}
function psy(){var a=acc();if(a&&a.mode==='coach'&&isPsyAcc(a))return true;return !!(a&&a.mode!=='demo'&&S&&S.prof&&S.prof.spec==='psy')}
function myRole(){return ui.role==='coach'&&psy()?'psy':ui.role}
/* in a psychologist cabinet every visible «коуч» becomes «психолог»; text between two ⁣ marks is kept as is */
var PSY_W={'':'психолог','а':'психолога','у':'психологу','ем':'психологом','е':'психологе','и':'психологи','ей':'психологов','ам':'психологам','ами':'психологами','ах':'психологах'};
/* v60 (P-3, COACH-197): in a psychologist cabinet «Большие цели» read as «Запросы» and booking «Запросы» become «Заявки»; phrases first, then single words */
var PSY_G=[['">Задания<','">Домашние задания<'],['">Задания · ','">Домашние задания · '],['Задания после сессии','Домашние задания после сессии'],['Все задания','Все домашние задания'],['Новое задание','Новое домашнее задание'],['Добавить задание','Добавить домашнее задание'],['Задание добавлено','Домашнее задание добавлено'],['Галочка слева: цель достигнута. Нажмите на цель, чтобы отметить, насколько вы к ней ближе.',SCALE_W.tap],['Статус может менять и клиент, вы увидите это в уведомлениях.','Когда работа над запросом закончена, нажмите «Завершить запрос»: клиент это увидит.'],['Запросы на запись','Заявки на запись'],['Запрос на запись','Заявка на запись'],['Запрос на перенос','Заявка на перенос'],['Запрос отправлен коучу','Заявка отправлена коучу'],['pend">Запрос<','pend">Заявка<'],['Цель достигнута 🎉','Запрос завершён'],['Цель достигнута. Клиент','Запрос завершён. Клиент'],['Цель достигнута!','Запрос завершён'],['Цель достигнута','Запрос завершён'],['цель достигнута','запрос завершён'],
 ['Галочка слева отмечает цель достигнутой. Нажмите на цель','Нажмите на запрос'],
 ['Что помогло достичь цели?','Что помогло?'],['Больших целей достигнуто','Запросов завершено'],['Больших целей пока нет','Запросов пока нет'],['Большие цели вы поставите','Запросы вы сформулируете'],
 ['Большая цель, к которой клиент идёт несколько сессий. Ставите её вместе с клиентом','То, с чем клиент пришёл и над чем вы работаете несколько сессий. Формулируете вместе с клиентом'],
 ['Новая большая цель','Новый запрос'],['Большие цели','Запросы'],['большие цели','запросы'],['Большая цель','Запрос'],['большую цель','запрос'],['большой цели','запроса'],
 ['Цель отложена','Запрос отложен'],['Цель убрана','Запрос убран'],['Цель возвращена','Запрос возвращён'],['Цель в архиве не видна','Запрос в архиве не виден'],['Цель удалена','Запрос удалён'],['Цель уйдёт в архив вместе с оценками. Вернуть её','Запрос уйдёт в архив вместе с оценками. Вернуть его'],['Цель добавлена','Запрос добавлен'],['Цель не найдена','Запрос не найден'],
 ['Цель ставите вы','Запрос формулируете вы'],['Новая цель','Новый запрос'],['Самооценка по цели',SCALE_W.title],['Оценка по цели',SCALE_W.title],['Итоги по цели','Итоги по запросу'],['Достигнутые цели','Завершённые запросы'],
 ['от одной до трёх целей','от одного до трёх запросов'],['К этой цели','К этому запросу'],['к этой цели','к этому запросу'],['Без цели','Без запроса'],['без цели','без запроса'],['Архив целей','Архив запросов'],['Архива целей','Архива запросов'],['экране цели','экране запроса'],['Все цели','Все запросы'],['Целей пока нет','Запросов пока нет']];
var PSY_GN={'1':'запрос','2':'запроса','5':'запросов'};
function psyGoals(h){PSY_G.forEach(function(r){if(h.indexOf(r[0])>=0)h=h.split(r[0]).join(r[1])});
  h=h.replace(/(\d+) цел(ь|и|ей)(?![А-Яа-яЁё])/g,function(m,n){var k=Number(n)%100,d=k%10;return n+' '+PSY_GN[k>10&&k<20?'5':d===1?'1':d>=2&&d<=4?'2':'5']});
  return h.replace(/(^|[^А-Яа-яЁё])([Цц])ел(ь|и|ей|ям|ях|ями|ью)(?![А-Яа-яЁё])/g,function(m,b,k,e){var w={'ь':'запрос','и':'запросы','ей':'запросов','ям':'запросам','ях':'запросах','ями':'запросами','ью':'запросом'}[e];return b+(k==='Ц'?'З'+w.slice(1):w)})}
function psyWords(h){h=psyGoals(h);return h.replace(/([Кк])оуч(ами|ам|ах|ей|ем|а|у|е|и)?(?![А-Яа-яЁё])/g,function(m,k,e){var w=PSY_W[e||''];return k==='К'?'П'+w.slice(1):w})}
function psyText(h){return h.split('⁣').map(function(x,i){return i%2?x:psyWords(x)}).join('')}
function keepText(h){return '⁣'+h+'⁣'}
var ROLE_NAMES={coach:'Я коуч',psy:'Я психолог',client:'Я клиент'};
/* v40 (P-2): «Кто ты сегодня?» after sign-in or on opening the app after 3 hours, only for accounts with 2+ roles */
var PICK_KEY='coachapp-pick-at',PICK_GAP=3*3600*1000;
function pickList(){var o={coach:0,psy:1,client:2};return A.list.filter(function(x){return x.mode!=='demo'&&(!AU||!x.own||x.own===AU.email)}).sort(function(a,b){return o[accRole(a)]-o[accRole(b)]||(b.used||0)-(a.used||0)})}
function pickNeeded(){if(!AU)return false;var r={};pickList().forEach(function(x){r[accRole(x)]=1});return Object.keys(r).length>=2}
function pickDue(){return pickNeeded()&&Date.now()-(lsGet(PICK_KEY)||0)>PICK_GAP}
function pickSeen(){if(!ui.pick)lsSet(PICK_KEY,Date.now())}
function pickHtml(){var RT={coach:'Коуч',psy:'Психолог',client:'Клиент'},cur=acc();
  var rows=pickList().map(function(x){var r=accRole(x),sub=r==='client'?(x.coachName?'у '+(x.spec==='psy'?'психолога ':'коуча ')+x.coachName:'аккаунт клиента'):(x.name||'');
    return '<button class="ca-row ca-pick" data-act="pick" data-v="'+esc(x.id)+'">'+avatar(r==='client'?(x.name||'К'):(x.name||RT[r]),48,r==='client'?'client':'coach')+'<div class="ca-grow"><div class="ca-head">'+RT[r]+'</div><div class="ca-sub">'+esc(sub)+'</div></div>'+(x.id===cur.id?'<span class="ca-sub">сейчас</span>':'')+ic.chev+'</button>'}).join('');
  return '<div class="ca-screen ca-welcome ca-pickscr"><main class="ca-scroll"><div class="ca-wtop"><div class="ca-wlogo">'+ic.users+'</div><h1 class="ca-large" style="padding:0">Кто ты сегодня?</h1><div class="ca-sub">'+esc(AU?AU.email:'')+'</div></div>'+
    group('',rows,'Сменить роль можно в любой момент: Профиль → «Роль».')+'</main></div>'}
function roleAccs(role){return A.list.filter(function(x){return accRole(x)===role})}
function roleTarget(role){var l=roleAccs(role);if(!l.length)return null;var w=l.filter(function(x){return AU&&x.own===AU.email});if(w.length)l=w;
  return l.slice().sort(function(a,b){return (b.used||0)-(a.used||0)})[0]}
function rolesHere(){return ['coach','psy','client'].filter(function(r){return roleAccs(r).length})}
function roleSwitch(){var a=acc(),rs=rolesHere();if(a.mode==='demo'||rs.length<2)return '';var cur=accRole(a);
  return keepText('<div class="ca-rolesw"><div class="ca-seg" role="tablist" aria-label="Роль">'+rs.map(function(r){var on=cur===r;
    return '<button role="tab" aria-selected="'+on+'" class="'+(on?'on':'')+'" data-act="role-sw" data-v="'+r+'">'+ROLE_NAMES[r]+'</button>'}).join('')+'</div></div>')}
function switchTo(id){
  if(busy())flush();stopLive();
  A.cur=id;var na=acc();if(na)na.used=Date.now();saveA();ui.stack=[];ui.sheet=null;ui.bookDay=null;ui.tab={coach:ui.nd?'today':'clients',client:'home'};
  loadS();render();
}
function addAccount(a){A.list=A.list.filter(function(x){return x.id!==a.id});A.list.push(a);saveA();switchTo(a.id)}
/* v65: a client's invitation always ends in an account: without sign-in the login sheet opens first (registration), nothing is kept on the device;
   if someone is already signed in here, ask before pinning the invitation to that account */
function invErr(e){var m=String(e&&e.message||'');if(/own client/.test(m))return 'Это ваш клиент: приглашение нужно открыть на устройстве клиента';
  if(/taken/.test(m))return 'Это приглашение уже закреплено за другим аккаунтом. Войдите в него или напишите коучу';return authErr(e)}
function joinClient(cc,ok){
  var ex=A.list.filter(function(x){return x.ccode===cc})[0];if(ex){switchTo(ex.id);return}
  if(AU&&!ok){rpc('ca_me',{}).then(function(rows){if(!(rows||[]).some(function(r){return r.code===cc}))return joinGet(cc,false);
    return syncMe().then(function(){var e2=A.list.filter(function(x){return x.ccode===cc})[0];if(e2)switchTo(e2.id);else joinGet(cc,true)})},function(){joinGet(cc,false)});return}
  joinGet(cc,ok)}
function joinGet(cc,ok){
  rpc('ca_client_get',{p_ccode:cc}).then(function(rows){
    var c=(rows||[]).filter(function(r){return r.kind==='client'})[0],p=(rows||[]).filter(function(r){return r.kind==='profile'})[0];
    if(!c)return toast('Приглашение не найдено. Проверьте, что ссылка скопирована целиком',true);
    var inv={name:c.data.name,coach:p&&p.data.coachName||'',psy:!!(p&&p.data.prof&&p.data.prof.spec==='psy')};
    if(!AU){ui.sheet={type:'login',mode:'up',why:'joininv',code:cc,inv:inv,email:''};render();return}
    if(!ok){ui.sheet={type:'joinas',code:cc,inv:inv};render();return}
    addAccount({id:cc,mode:'client',ccode:cc,cid:c.id,name:c.data.name,coachName:inv.coach,spec:inv.psy?'psy':''});
    claimCur().then(function(){joinDone(ok,c.data.name)},function(e){toast(invErr(e),true)});
  }).catch(function(e){if(e&&e.fresh){if(AU&&!ok){ui.sheet={type:'joinas',code:cc,inv:{psy:true}};render();return}
      if(AU)return rpc('ca_claim_link',{p_ccode:cc}).then(function(){joinClient(cc,ok||true)},function(e2){toast(invErr(e2),true)});ui.sheet={type:'login',mode:'up',why:'joinpsy',code:cc,email:''};render();return}
    if(e&&e.login){ui.sheet={type:'login',mode:'in',why:'join',code:cc,email:AU?AU.email:''};render();return}toast('Нет связи с сервером',true)});
}
/* after the first sign-in through an invitation in a browser: the home-screen app keeps its own storage, so tell the client how to get there */
function joinDone(ok,name){if(ok==='new'&&!isSA()&&AU){ui.sheet={type:'inhome',email:AU.email};render()}else toast('Вы вошли как '+first(name))}
function joinCoach(code){
  var ex=A.list.filter(function(x){return x.code===code})[0];if(ex){switchTo(ex.id);return}
  rpc('ca_get',{p_code:code}).then(function(rows){
    var p=(rows||[]).filter(function(r){return r.kind==='profile'})[0];
    if(!p)return toast('Кабинет не найден',true);
    addAccount({id:code,mode:'coach',code:code,name:p.data.coachName||'Коуч',spec:p.data.prof&&p.data.prof.spec==='psy'?'psy':undefined});toast('Кабинет открыт');
  }).catch(function(e){if(e&&e.login){ui.sheet={type:'login',mode:'in',why:'join',code:code,email:AU?AU.email:''};render();return}toast('Нет связи с сервером',true)});
}
function newPsy(){return {spec:'psy',tz:'',contact:'',ava:''}}
function createSpace(name,email,pw){
  var sp=ui.sheet.spec==='psy'?'psy':'coach',code=(sp==='psy'?'p':'k')+rnd();ui.sheet.busy=true;render();
  var au=AU?Promise.resolve(AU):signUp(email,pw,pendData(email,name)).catch(function(e){if(/user_already_exists|already registered/i.test(e.code+e.message))return signIn(email,pw);throw e});
  au.then(function(x){if(!x){var er=new Error('confirm');er.confirm=true;throw er}return rpc('ca_create_space',{p_code:code})}).then(function(){return rpc('ca_claim_space',{p_code:code})}).then(function(){initSpace(code,name,sp==='psy'?newPsy():null)
  }).catch(function(e){if(ui.sheet)ui.sheet.busy=false;if(e&&e.confirm){ui.sheet={type:'login',mode:'in',why:'plain',spaceName:name,spec:sp};pendSet(email);confirmSent(ui.sheet,email);return}
    if(/email_not_confirmed|not confirmed/i.test(String(e&&e.code)+String(e&&e.message))){ui.sheet={type:'login',mode:'in',why:'plain',spaceName:name,spec:sp};pendSet(email);ui.sheet.sent='confirm';ui.sheet.email=email;ui.sheet.err='Почта ещё не подтверждена. Найдите письмо или отправьте его ещё раз.';render();rstTick();return}
    toast(e&&e.status?authErr(e):'Не удалось создать. Проверьте интернет или VPN',true)});
}
function createPsy(){
  var code='p'+rnd(),old=prof(),keep={spec:'psy',tz:old.tz||'',contact:old.contact||'',ava:old.ava||''},nm=S.coachName||(AU&&AU.email)||'Психолог';
  if(busy())flush();ui.sheet=null;toast('Создаём аккаунт психолога…');
  rpc('ca_create_space',{p_code:code}).then(function(){return rpc('ca_claim_space',{p_code:code})}).then(function(){initSpace(code,nm,keep)},
    function(e){toast(e&&e.status?authErr(e):'Не удалось создать. Проверьте интернет или VPN',true)});
}
function psyIntake(){var q=defIntake();q.questions[1].text='Как вы поймёте, что работа с психологом помогает? Что хотите почувствовать или изменить через 3 месяца?';q.questions[3].text='Что важно знать психологу о вас и удобном формате работы?';return q}
function initSpace(code,name,pr){
    stopLive();var ac={id:code,mode:'coach',code:code,name:name,own:AU.email};if(pr&&pr.spec)ac.spec=pr.spec;A.list.push(ac);A.cur=code;ac.used=Date.now();saveA();
    stopLive();ui.stack=[];ui.sheet=null;ui.tab={coach:ui.nd?'today':'clients',client:'home'};ui.role='coach';ui.sync='ok';
    S=emptyS();S.coachName=name;S.settings={duration:60,buffer:0};S.intake=pr&&pr.spec==='psy'?psyIntake():defIntake();if(pr)S.prof=pr;
    S.settings.week=[{id:uid(),days:[0,1,2,3,4],from:'10:00',to:'20:00'}];
    put('profile');
    startLive();render();toast(keepText(pr&&pr.spec==='psy'?'Аккаунт психолога создан':'Аккаунт коуча создан'));
}
function baseUrl(){return location.origin+location.pathname}
function copyText(t,msg){msg=msg||'Ссылка скопирована';
  function fb(){var el=fld('sh-link'),tmp=null;if(el&&el.value!==t)el=null;if(!el){tmp=el=document.createElement('textarea');el.value=t;el.style.position='fixed';el.style.opacity='0';document.body.appendChild(el)}el.focus();el.select();try{document.execCommand('copy');toast(msg)}catch(e){toast('Не получилось скопировать',true)}if(tmp)tmp.remove()}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){toast(msg)},fb);else fb();
}

/* actions */
function dropEmptyNote(){var tb=ui.stack[ui.stack.length-1];if(!tb||tb.type!=='fnote')return;var bn=find(S.notes,tb.n);if(bn&&!String(bn.text||'').trim()&&!String(bn.title||'').trim()){S.notes=S.notes.filter(function(x){return x!==bn});delItem(bn.id)}}
function act(a,d){
  var c=d.c&&cl(d.c);
  switch(a){
  case 'me':ui.sheet={type:'acc'};break;
  case 'taskq-yes':var qy=ui.sheet,qyc=cl(qy.c),qyt=qyc&&find(qyc.tasks,qy.t);ui.sheet=null;if(qyt)setDone(qyc,qyt,true);break;
  case 'taskq-more':var qm=ui.sheet,qtop=ui.stack[ui.stack.length-1];ui.sheet=null;if(!qtop||qtop.t!==qm.t)push({type:ui.role==='coach'?'ctask':'task',c:qm.c,t:qm.t});else render();setTimeout(function(){var ns=document.getElementById('ca-new-step');if(ns){ns.scrollIntoView({block:'center'});ns.focus()}},350);return;
  case 'goalq-yes':var gy=ui.sheet,gyc=cl(gy.c),gyg=gyc&&find(gyc.goals,gy.g);ui.sheet=null;if(gyg)goalDone(gyc,gyg,true);return;
  case 'goalq-more':ui.sheet={type:'ntask',c:ui.sheet.c,g:ui.sheet.g,s:null};break;
  case 'dl-open':ui.dl=ui.dl&&ui.dl.id===d.v&&(d.v!=='sh'||ui.dl.sh===ui.sheet)?null:{id:d.v,sh:ui.sheet,m:(d.k||todayKey()).slice(0,7)};if(editing())document.activeElement.blur();break;
  case 'dl-nav':if(!ui.dl)return;var dlm=new Date(Number(ui.dl.m.slice(0,4)),Number(ui.dl.m.slice(5))-1+Number(d.k),1);ui.dl.m=dlm.getFullYear()+'-'+pad(dlm.getMonth()+1);break;
  case 'dl-set':dlSet(d);break;
  case 'nd-prof':ui.sheet=null;push({type:'ndprof'});return;
  case 'nd-seg':ui.cseg=d.v;break;
  case 'nd-cmenu':ui.sheet={type:'ndcm',c:d.c};break;
  case 'nd-dseg':ui.dseg=d.v;break;
  case 'nds-menu':ui.sheet={type:'ndsm',c:d.c,s:d.s};break;
  case 'nds-pay':var np0=c&&find(c.sessions,d.s);ui.sheet=null;if(!np0)break;var npv=d.v==='true'?true:d.v==='false'?false:'free';setPaid(c,np0,np0.paid===npv?null:npv);break;
  case 'nds-noshow':var nn0=c&&find(c.sessions,d.s);ui.sheet=null;if(!nn0)break;nn0.noshow=!nn0.noshow;put('session',nn0,c);toast(nn0.noshow?'Отмечена неявка':'Отметка о неявке снята');break;
  case 'nds-nopkg':var nk0=c&&find(c.sessions,d.s);ui.sheet=null;if(!nk0)break;nk0.nopkg=!nk0.nopkg;put('session',nk0,c);break;
  case 'close':if(ui.sheet&&ui.sheet.busy)return;ui.sheet=null;break;
  case 'switch':if(d.v==='demo'){A.demoOk=true;saveA()}switchTo(d.v);return;
  case 'hide-list':ui.sheet={type:'hidelist'};break;
  case 'acc-hide':ui.sheet={type:'hide',id:d.v};break;
  case 'confirm-hide':var hid0=ui.sheet&&ui.sheet.id,hx0=A.list.filter(function(x){return x.id===hid0})[0];if(!hx0||hx0.id===A.cur){ui.sheet=null;render();return}
    var dropH=function(){lsDel(CACHE+hx0.id);feedReset(hx0.id+'-');A.list=A.list.filter(function(x){return x.id!==hx0.id});saveA();ui.sheet={type:'hidelist'};render();toast('Убрано из списка')};
    if(hx0.own&&AU){ui.sheet=null;render();hiddenSet(hidList().filter(function(x){return x!==hx0.id}).concat([hx0.id])).then(dropH,function(e){toast(authErr(e),true)})}else dropH();return;
  case 'unhide':hiddenSet([]).then(function(){return syncMe()}).then(function(){toast('Скрытые кабинеты вернулись в список');render()},function(e){toast(authErr(e),true)});return;
  case 'demo-exit':if(AU){syncMe().then(function(f){if(f)switchTo(f.id);else{ui.sheet={type:'space'};render()}},function(){toast('Нет связи с сервером',true)});return}
    A.demoOk=false;ui.demoLink=false;saveA();ui.stack=[];ui.sheet=null;ui.welcome=null;render();return;
  case 'role-sw':if(accRole(acc())===d.v)return;var rl=roleAccs(d.v);if(rl.length>1&&!roleTarget(d.v).used){ui.sheet={type:'acc'};break}
    var rt=roleTarget(d.v);if(rt){switchTo(rt.id);toast(keepText(d.v==='coach'?'Вы в аккаунте коуча':d.v==='psy'?'Вы в аккаунте психолога':'Вы в аккаунте клиента'))}return;
  case 'pick':ui.pick=false;lsSet(PICK_KEY,Date.now());if(d.v===A.cur){render();return}switchTo(d.v);return;
  case 'new-psy':if(!AU||!live()||roleAccs('psy').length)return;createPsy();return;
  case 'demo-as':
    if(d.v==='coach'){A.demoRole='coach'}else{A.demoRole='client';S.currentClientId=d.v;save()}
    saveA();ui.role=A.demoRole;ui.stack=[];ui.sheet=null;ui.bookDay=null;
    if(ui.tab[ui.role]==='settings')ui.tab[ui.role]=ui.role==='coach'?'clients':'home';
    toast('Вы вошли как '+first(whoName()));return;
  case 'theme':TH=d.v;lsSet(THEME_KEY,TH);applyTheme();break;
  case 'reset':ui.sheet={type:'reset'};break;
  case 'confirm-reset':feedReset('demo-');S=seed();save();ui.stack=[];ui.sheet=null;ui.bookDay=null;toast('Демо-данные сброшены');return;
  case 'new-space':ui.sheet={type:'space',spec:d.v==='psy'?'psy':'coach'};break;
  case 'space-spec':if(ui.sheet)ui.sheet.spec=d.v;break;
  case 'w-client':ui.sheet={type:'addinv',w:true};break;
  case 'cl-group':if(ui.sheet)ui.sheet.cg=!ui.sheet.cg;break;
  case 'coach-link':ui.sheet={type:'clink',link:baseUrl()+'#coach='+acc().code};break;
  case 'invite':
    inviteFor(c,null);return;
  case 'open-as-client':var code=ui.sheet.code;ui.sheet=null;joinClient(code);return;
  case 'copy':copyText(ui.sheet.link);return;
  case 'copy-msg':copyText(invMsg(ui.sheet),'Сообщение скопировано, отправьте его клиенту');return;
  case 'share':try{navigator.share(ui.sheet.type==='invite'?{title:'Приглашение',text:invMsg(ui.sheet)}:{title:'Приложение для коучинга',url:ui.sheet.link}).catch(function(){})}catch(e){}return;
  case 'add-inv':ui.sheet={type:'addinv'};break;
  case 'inv-open':openInv(val('sh-inv'));return;
  case 'inv-paste':try{navigator.clipboard.readText().then(function(t){var f=fld('sh-inv');if(f)f.value=t||'';if(parseInv(t))openInv(t);else toast(t?'В буфере не ссылка от коуча. Скопируйте её из сообщения':'Буфер пуст. Скопируйте ссылку из сообщения коуча',true)},function(){toast('Не получилось прочитать буфер. Нажмите на поле и выберите «Вставить»',true)})}catch(e){toast('Нажмите на поле и выберите «Вставить»',true)}return;
  case 'inv-here':var ih=ui.sheet;if(!ih||ih.busy)return;ih.busy=true;render();rpc('ca_claim_link',{p_ccode:ih.code}).then(function(){ih.busy=false;if(ui.sheet===ih)ui.sheet=null;joinClient(ih.code,'new')},function(e){ih.busy=false;render();toast(invErr(e),true)});return;
  case 'inv-other':var io=ui.sheet,ioc=io&&io.code,ioi=io&&io.inv;if(!ioc)return;doSignOut();ui.sheet={type:'login',mode:'in',why:io.inv&&io.inv.psy&&!io.inv.name?'joinpsy':'joininv',code:ioc,inv:ioi,email:''};render();return;
  case 'forget':ui.sheet={type:'forget'};break;
  case 'login':ui.sheet={type:'login',mode:d.v==='up'?'up':'in',why:d.w||'plain',email:AU?AU.email:''};break;
  case 'login-mode':if(!ui.sheet)return;ui.sheet.email=val('sh-email');ui.sheet.mode=ui.sheet.mode==='up'?'in':'up';ui.sheet.sent=null;break;
  case 'pw-forgot':var fs=ui.sheet;if(!fs||fs.busy)return;fs.email=val('sh-email').toLowerCase()||fs.email;fs.sent='ask';fs.err=null;break;
  case 'pw-eye':var pe=fld(d.v),pb=pe&&pe.parentNode.querySelector('[data-act="pw-eye"]');if(!pe)return;var shw=pe.type==='password';pe.type=shw?'text':'password';
    if(pb){pb.innerHTML=shw?ic.eyeOff:ic.eye;pb.setAttribute('aria-pressed',String(shw));pb.setAttribute('aria-label',shw?'Скрыть пароль':'Показать пароль')}pe.focus();return;
  case 'w-login':loginWith(ui.welcome);return;
  case 'w-forgot':ui.sheet={type:'login',mode:'in',why:'plain',sent:'ask',email:val('sh-email').toLowerCase()};break;
  case 'w-demo':A.demoOk=true;saveA();break;
  case 'cf-resend':var cs4=ui.sheet;if(!cs4||cs4.busy||rstLeft(cs4.email)>0)return;cs4.busy=true;
    resendConfirm(cs4.email).then(function(){confirmSent(cs4,cs4.email)},function(e){cs4.busy=false;var w=rstWait(e);if(w){rstMark(cs4.email,w.sec);cs4.err='Письмо уже отправлено недавно. Новое можно запросить, когда закончится отсчёт.';render();rstTick();return}render();toast(authErr(e),true)});return;
  case 'pw-resend':var rs2=ui.sheet;if(!rs2||rs2.busy||rstLeft(rs2.email)>0)return;sendReset(rs2);return;
  case 'pw-other':if(!ui.sheet)return;ui.sheet.sent=null;ui.sheet.err=null;ui.sheet.mode='in';break;
  case 'pw-change':ui.sheet={type:'newpw'};break;
  case 'claim':claimCur().then(function(){toast('Готово: кабинет открывается только после входа')},function(e){toast(authErr(e),true)});return;
  case 'signout':ui.sheet={type:'signout'};break;
  case 'confirm-signout':doSignOut();toast('Вы вышли из аккаунта');return;
  case 'confirm-forget':var cur=acc();lsDel(CACHE+cur.id);feedReset(cur.id+'-');A.list=A.list.filter(function(x){return x.id!==cur.id});if(!A.list.some(function(x){return x.id==='demo'}))A.list.unshift({id:'demo',mode:'demo'});A.demoOk=false;ui.welcome=null;switchTo('demo');return;
  case 'tab':dropEmptyNote();if(d.v==='calendar')ui.calScroll=true;ui.sheet=null;ui.rxOpen=null;ui.resched=null;if(d.v==='booking'){ui.tab.client='home';ui.stack=[{type:'booking'}];ui.bookDay=null;ui.bookFmt=null;ui.bookDur=null;break}ui.tab[ui.role]=d.v;ui.stack=[];break;
  case 'open-booking':ui.sheet=null;ui.resched=null;ui.bookDay=null;ui.bookFmt=null;ui.bookDur=null;push({type:'booking'});return;
  case 'cal-day':ui.calDay=d.k;ui.calScroll=true;break;
  case 'cal-shift':ui.calDay=addDays(ui.calDay||todayKey(),Number(d.v));ui.calScroll=true;break;
  case 'cal-today':ui.calDay=todayKey();ui.calScroll=true;break;
  case 'sess-menu':ui.sheet={type:'sess',s:d.s};break;
  case 'cancel-s':ui.sheet={type:'cancel',s:d.s};break;
  case 'open-chg':ui.sheet=null;ui.chgR='';push({type:'chg',s:d.s});return;
  case 'no-visit':ui.sheet=null;ui.chgR='';push({type:'chg',s:d.s,nv:1});return;
  case 'book-fmt':ui.bookFmt=d.v==='offline'?'offline':'online';break;
  case 'book-dur':ui.bookDur=Number(d.v)||null;break;
  case 'tar-new':ui.sheet={type:'tar',n:1,dur:S.settings.duration,price:'',name:''};break;
  case 'tar-edit':var te0=find(prof().prices||[],d.v);if(!te0)return;ui.sheet={type:'tar',id:te0.id,edit:true,n:te0.n,dur:te0.dur,price:te0.price,name:te0.name||''};break;
  case 'del-tar':var tl0=prof().prices||[],ti0=ui.sheet&&ui.sheet.id;prof().prices=tl0.filter(function(t){return t.id!==ti0});put('profile');ui.sheet=null;toast('Вариант удалён');return;
  case 'pay-yes':case 'pay-no':var ps0=c&&find(c.sessions,d.s);if(!ps0)return;var pv0=ps0.paid;setPaid(c,ps0,a==='pay-yes');toast(a==='pay-yes'?'Отмечено: оплачено':'Сессия ждёт оплаты',false,{a:'pay-undo',c:c.id,t:ps0.id,i:pv0==null?'':String(pv0)});return;
  case 'pay-rem':var rs0=c&&(d.s?find(c.sessions,d.s):find(pkgOf(c),d.v));if(!rs0||rs0.paid)return;ui.sheet=null;if(remToday(rs0))return toast('Сегодня уже напомнили',true);
    rs0.payRem=isoNow();if(d.s)put('session',rs0,c);else put('client',c);toast('Напоминание отправлено. Клиент увидит его в приложении');return;
  case 'pay-rem-hide':HID[d.v]=1;lsSet(HID_KEY,HID);break;
  case 'pay-undo':var pu0=c&&find(c.sessions,d.t);if(!pu0)return;setPaid(c,pu0,d.i==='true'?true:d.i==='false'?false:d.i==='free'?'free':null);ui.toast=null;break;
  case 'pay-set':var pz0=c&&find(c.sessions,d.s);if(!pz0)return;var pzv=d.v==='true'?true:d.v==='false'?false:'free';setPaid(c,pz0,pz0.paid===pzv?null:pzv);break;
  case 'new-pkg':if(!c)return;ui.sheet={type:'npkg',c:c.id,n:5,price:'',name:'',at:todayKey(),paid:true};var tp0=tariffs().filter(function(t){return t.n>1})[0];if(tp0){ui.sheet.n=tp0.n;ui.sheet.price=tp0.price;ui.sheet.name=tp0.name||'';ui.sheet.dur=tp0.dur;ui.sheet.tar=tp0.id}break;
  case 'npkg-pre':var sh0=ui.sheet;if(!sh0)return;var tp1=find(tariffs(),d.v);sh0.at=val('sh-at')||sh0.at;var pd0=fld('sh-paid');if(pd0)sh0.paid=pd0.checked;
    if(tp1){sh0.tar=tp1.id;sh0.n=tp1.n;sh0.price=tp1.price;sh0.name=tp1.name||'';sh0.dur=tp1.dur}else{sh0.tar='';sh0.name='';sh0.n=Number(val('sh-n'))||sh0.n;sh0.price=Number(val('sh-price'))||''}break;
  case 'pkg-menu':if(!c)return;ui.sheet={type:'pkgm',c:c.id,p:d.v};break;
  case 'pkg-paid':case 'pkg-unpaid':var pc1=c||cl(ui.sheet&&ui.sheet.c),pp1=pc1&&find(pkgOf(pc1),d.v||(ui.sheet&&ui.sheet.p));if(!pp1)return;pp1.paid=a==='pkg-paid';pp1.paidAt=pp1.paid?isoNow():null;put('client',pc1);ui.sheet=null;toast(pp1.paid?'Пакет оплачен':'Пакет ждёт оплаты');return;
  case 'pkg-del':var pc2=cl(ui.sheet&&ui.sheet.c);if(!pc2)return;var pid2=ui.sheet.p;pc2.pkgs=pkgOf(pc2).filter(function(p){return p.id!==pid2});put('client',pc2);ui.sheet=null;toast('Пакет удалён');return;
  case 'sedit':ui.sheet={type:'sedit',c:d.c,s:d.s};break;
  case 'confirm-cancel':var mc=me(),sc0=mc&&find(mc.sessions,ui.sheet.s);ui.sheet=null;ui.stack=[];if(sc0){var wasP=st(sc0)==='pending';sc0.late=lateNow(sc0);sc0.was=st(sc0);sc0.status='cancelled';sc0.reason=(ui.chgR||'').trim().slice(0,300);ui.chgR='';put('session',sc0,mc);toast(wasP?'Запрос отменён':'Сессия отменена')}return;
  case 'hide-s':HID[d.s]=1;lsSet(HID_KEY,HID);ui.sheet=null;break;
  case 'resched':ui.sheet=null;ui.bookDay=null;ui.bookFmt=null;ui.bookDur=null;ui.resched=d.s;var top0=ui.stack[ui.stack.length-1];if(top0&&top0.type==='chg'){push({type:'booking'});return}ui.stack=[{type:'booking'}];ui.tab.client='home';break;
  case 'resched-off':ui.resched=null;ui.stack=[];ui.tab.client='home';break;
  case 'open-intake':push({type:'intake'});return;
  case 'open-coachp':push({type:'coachp'});return;
  case 'open-reviews':push({type:'reviews'});return;
  case 'open-look':push({type:'look'});return;
  case 'open-notif':push({type:'notif'});return;
  case 'open-tpls':push({type:'tpls'});return;
  case 'tpl-add':var tpi=document.getElementById('ca-new-tpl'),tpe=tpi&&tpi.value.trim()?tplAdd(tpi.value):null;if(tpe===null)return;if(tpe)return toast(tpe,true);tpi.value='';toast('Шаблон добавлен');return;
  case 'tpl-del':var tpo=tplGet(),tpx=tpo.map(function(x){return x.id}).indexOf(d.v);if(tpx<0)return;ui.tplU=tpo[tpx];tplEdit(function(l){l.splice(tpx,1)});put('tpls');toast('Шаблон удалён',false,{a:'tpl-undo',c:'',t:'',i:tpx});return;
  case 'tpl-undo':ui.toast=null;clearTimeout(toastTimer);var tpu=ui.tplU;ui.tplU=null;if(tpu&&!find(tplGet(),tpu.id)){tplEdit(function(l){l.splice(Math.min(+d.i||0,l.length),0,tpu)});put('tpls')}break;
  case 'tpl-reset':var tpk=(S.tpls||[]).filter(function(x){return /^u/.test(x.id)});S.tpls=tpk.length?PSY_TPL.map(function(x,i){return Object.assign({id:'d'+i},x)}).concat(tpk):null;put('tpls');toast('Готовые шаблоны возвращены');return;
  case 'open-ckl':push({type:'ckl'});return;
  case 'ntf-br':case 'ntf-dl':ntSet(a.slice(4),Number(d.v));feedSync(false);break;
  case 'due-hide':dueList(me()).forEach(function(u){HID[u.rk]=1});lsSet(HID_KEY,HID);break;
  case 'ck-open':ui.more=ui.more||{};ui.more[d.v]=d.on!=='1';break;
  case 'ck-tog':var cks=c&&find(c.sessions,d.s),cki=cks&&find(ckGet(d.k).items,d.v);if(!cki)return;cks.ck=Object.assign({},cks.ck||{});cks.ck[d.v]=ckOn(c,cks,d.k,cki)?0:1;
    ui.more=ui.more||{};ui.more['ck-'+d.k+'-'+d.s]=true;put('note',cks,c);break;
  case 'ck-add':var ckn=document.getElementById('ca-ck-'+d.k),ckv=ckn?ckn.value.trim().slice(0,200):'';if(!ckv)return;if(ckGet(d.k).items.length>=30)return toast('Не больше 30 пунктов',true);
    ckn.value='';ckEdit(d.k,function(x){x.items.push({id:'u'+uid(),t:ckv})});put('ckl');break;
  case 'ck-del':ckEdit(d.k,function(x){x.items=x.items.filter(function(y){return y.id!==d.v})});put('ckl');break;
  case 'ck-reset':S.ckl=Object.assign({},S.ckl||{});delete S.ckl[d.k];put('ckl');toast('Пункты по умолчанию возвращены');break;
  case 'open-docs':push({type:'docs'});return;
  case 'open-doc':push({type:'doc',n:d.n});return;
  case 'doc-pdf':var dx=find(S.docs||[],d.n);if(dx)docOpenPdf(dx);return;
  case 'doc-add':pickDoc(function(f){var x={id:'doc'+uid(),name:f.name,mime:f.mime,size:Math.round(f.data.length*.75),at:isoNow(),share:false,th:f.th};DOCC[x.id]=f.data;if(!live()&&f.data.length<300000)x.data=f.data;
    S.docs=S.docs||[];S.docs.push(x);x.up=f.data;put('doc',x);delete x.up;push({type:'doc',n:x.id});toast('Документ добавлен')});return;
  case 'doc-del':var dd2=find(S.docs||[],d.n);if(!dd2)return;S.docs=S.docs.filter(function(x){return x!==dd2});delete DOCC[dd2.id];delItem(dd2.id);ui.stack.pop();ui.anim='pop';toast('Документ удалён');break;
  case 'look-acc':LOOK.acc=d.v||'';lsSet(LOOK_KEY,LOOK);applyLook();break;
  case 'look-font':LOOK.font=d.v;lsSet(LOOK_KEY,LOOK);applyLook();break;
  case 'open-review':ui.rvd=null;push({type:'review'});return;
  case 'open-rv':push({type:'rvc',c:d.c});return;
  case 'rq-send':if(!c)return;c.rq=isoNow();put('client',c);toast(fbOf(c,null)?'Попросили '+esc(first(c.name))+' обновить отзыв':'Запрос отправлен. '+esc(first(c.name))+' увидит его на главной');break;
  case 'rv-arch':var af=c&&fbOf(c,null);if(!af)return;c.rvArch=d.v==='1'?af.at:null;put('client',c);toast(c.rvArch?'Отзыв в архиве, в оценке не учитывается':'Отзыв снова учитывается в оценке');break;
  case 'rq-cancel':if(!c)return;c.rq=null;put('client',c);toast('Запрос отзыва отменён');break;
  case 'rq-hide':var hm=me();if(!hm||!hm.rq)return;HID['rq-'+hm.rq]=1;lsSet(HID_KEY,HID);toast('Оставить отзыв можно в «Профиле»');break;
  case 'rv-go':ui.rvd={stars:Number(d.v)||0,text:'',pub:false};push({type:'review'});return;
  case 'rv-edit':var em=me(),ef=em&&fbOf(em,null);if(!ef)return;ui.rvd={stars:ef.stars||0,text:ef.text||'',pub:!!ef.pub,edit:true};break;
  case 'rv-cancel':ui.rvd=null;if(!fbOf(me(),null)){ui.stack.pop();ui.anim='pop'}break;
  case 'rv-send':var sm=me();if(!sm||!ui.rvd)return;if(!ui.rvd.stars)return toast('Поставьте оценку от 1 до 5',true);
    var sf=fbOf(sm,null),was=!!sf;if(!sf){sf={id:'rv-'+sm.id,sid:null};sm.fbs.push(sf)}sf.stars=ui.rvd.stars;sf.text=String(ui.rvd.text||'').trim().slice(0,1000);sf.pub=!!ui.rvd.pub;sf.at=isoNow();put('fb',sf,sm);ui.rvd=null;
    toast(was?'Отзыв изменён':'Спасибо! Коуч увидит ваш отзыв');break;
  case 'rv-del-ask':ui.sheet={type:'rvdel'};break;
  case 'rv-copy':var pc=cl(d.c),pf=pc&&fbOf(pc,null);if(!pf)return;copyText('«'+pf.text+'»\n— '+pc.name+(pf.stars?', '+pf.stars+' из 5':''),'Текст отзыва скопирован');return;
  case 'open-diary':push({type:'diary',c:d.c||''});return;
  case 'open-dentry':push({type:'dentry',c:d.c,n:d.n});return;
  case 'ev-go2':ui.stack.push({type:'client',c:d.c});push({type:'note',c:d.c,s:d.s});return;
  case 'ava-menu':ui.sheet={type:'avam'};break;
  case 'ava-del':setAva('');ui.sheet=null;toast('Фото удалено');return;
  case 'ava-pick':ui.sheet=null;render();pickImage(function(im){var sm=scaleImg(im,1200,.9),i2=new Image();i2.onload=function(){CROP=i2;ui.sheet={type:'crop',z:1,x:0,y:0};render()};i2.src=sm.data});return;
  case 'crop-ok':if(!CROP||!ui.sheet)return;setAva(cropDone());ui.sheet=null;CROP=null;toast('Фото обновлено');return;
  case 'img-add':var ic0=cl(d.c),it0=ic0&&find(ic0.tasks,d.t);if(!it0)return;
    pickImage(function(im){var big=scaleImg(im,live()?1280:900,live()?.8:.7,live()?600000:220000),th=scaleImg(im,240,.7);
      var m={id:'im'+uid(),cid:ic0.id,tid:it0.id,by:ui.role,at:isoNow(),w:big.w,h:big.h,th:th.data};IMGC[m.id]=big.data;if(!live())m.data=big.data;
      S.imgs=S.imgs||[];S.imgs.push(m);put('img',m);render();toast('Фото добавлено')});return;
  case 'img-open':ui.sheet={type:'img',i:d.i};break;
  case 'img-del':var dm=find(S.imgs||[],d.i);if(!dm||dm.by!==ui.role)return;S.imgs=S.imgs.filter(function(x){return x!==dm});delete IMGC[dm.id];delItem(dm.id);ui.sheet=null;toast('Фото удалено');return;
  case 'rv-star':if(!ui.rvd)return;ui.rvd.stars=Number(d.v);break;
  case 'rv-del':var rc2=me(),rv2=rc2&&fbOf(rc2,null);ui.sheet=null;if(!rv2)return;rc2.fbs=rc2.fbs.filter(function(x){return x!==rv2});delItem(rv2.id);ui.rvd=null;if(!rc2.rq){ui.stack.pop();ui.anim='pop'}toast('Отзыв удалён');return;
  case 'dy-mood':var dc=me();if(!dc)return;var de=dyEnsure(dc,d.k),mv=Number(d.v);de.mood=de.mood===mv?null:mv;de.at=isoNow();put('diary',de,dc);break;
  case 'new-obs':var oc=me();if(!oc)return;var no={id:'ob-'+oc.id+'-'+uid(),day:todayKey(),sit:'',th:'',feel:'',fe:null,body:'',act:'',shared:false,at:isoNow()};(oc.obs=oc.obs||[]).push(no);push({type:'obs',c:oc.id,n:no.id});return;
  case 'open-obs':push({type:'obs',c:d.c||'',n:d.n});return;
  case 'open-obsl':push({type:'obsl',c:d.c||''});return;
  case 'ob-fe':var fc=me(),fo=fc&&obsOf(fc,d.n);if(!fo)return;fo.fe=fo.fe==null?5:Math.max(0,Math.min(10,fo.fe+Number(d.v)));fo.at=isoNow();put('obs',fo,fc);break;
  case 'ob-del':var xc=me(),xo=xc&&obsOf(xc,d.n);if(!xo)return;xc.obs=xc.obs.filter(function(x){return x!==xo});delItem(xo.id);ui.stack.pop();ui.anim='pop';toast('Запись удалена');return;
  case 'dy-del':var dc2=me(),de2=dc2&&dyOf(dc2,d.k);if(!de2)return;dc2.diary=dc2.diary.filter(function(x){return x!==de2});delItem('dy-'+dc2.id+'-'+d.k);ui.stack.pop();ui.anim='pop';toast('Запись удалена');return;
  case 'open-qedit':push({type:'qedit'});return;
  case 'add-q':var qv=val('ca-new-q');if(!qv)return;fld('ca-new-q').value='';S.intake.questions.push({id:'q'+uid(),text:qv});put('profile');break;
  case 'del-q':S.intake.questions=S.intake.questions.filter(function(q){return q.id!==d.q});put('profile');break;
  case 'reset-q':S.intake.questions=defIntake().questions;put('profile');toast('Вопросы по умолчанию');return;
  case 'send-intake':var mi=me();mi.intake=mi.intake||{answers:{}};mi.intake.sent=true;put('intake',null,mi);ui.stack=[];ui.anim='pop';toast('Анкета отправлена коучу');return;
  case 'back':dropEmptyNote();if(ui.stack.length&&ui.stack[ui.stack.length-1].type==='booking')ui.resched=null;ui.stack.pop();ui.anim='pop';ui.rxOpen=null;break;
  case 'nfilter':ui.nf=d.v;break;
  case 'open-about':push({type:'about',c:d.c});return;
  case 'open-fnote':push({type:'fnote',n:d.n});return;
  case 'new-fnote':var fm=me(),nn={id:uid(),by:ui.role,cid:ui.role==='client'&&fm?fm.id:(d.c||null),sid:null,text:'',at:isoNow()};S.notes.push(nn);put('fnote',nn);ui.focusNote=true;push({type:'fnote',n:nn.id});return;
  case 'open-sess-of':var on=find(S.notes,d.n);if(!on||!on.sid)return;if(ui.role==='coach')push({type:'note',c:on.cid,s:on.sid});else push({type:'csess',s:on.sid});return;
  case 'del-fnote':ui.sheet={type:'delnote',n:d.n};break;
  case 'confirm-delnote':var dn=ui.sheet.n;ui.sheet=null;S.notes=S.notes.filter(function(x){return x.id!==dn});delItem(dn);ui.stack.pop();ui.anim='pop';toast('Заметка удалена');return;
  case 'rx-open':ui.rxOpen=ui.rxOpen===d.k?null:d.k;break;
  case 'task-cheer':var tc0=c&&find(c.tasks,d.t);if(!tc0)return;tc0.rx=(tc0.rx||[]).length?[]:['🎉'];put('task',tc0,c);if(tc0.rx.length){render();var ce2=document.querySelector('.ca-cheer[data-t="'+tc0.id+'"]');if(ce2)sparks(ce2);return}break;
  case 'rx':if(d.t==='pn'){var pnx=find(S.notes,d.n);if(!pnx||!pnx.sentAt)return;var pl=pnx.rx||[];pnx.rx=pl.indexOf(d.e)>=0?pl.filter(function(x){return x!==d.e}):pl.concat([d.e]);put('pnrx',pnx);ui.rxOpen=null;break}
    if(d.tk){var trx=c&&find(c.tasks,d.t);if(!trx)return;var tl0=trx.rx||[];trx.rx=tl0.indexOf(d.e)>=0?tl0.filter(function(x){return x!==d.e}):tl0.concat([d.e]);put('task',trx,c);ui.rxOpen=null;break}
    var rs1=c&&find(c.sessions,d.s);if(!rs1)return;
    var holder=d.t==='crx'?rs1:rs1[d.t];if(!holder)return;var cur0=(d.t==='crx'?holder.crx:holder.rx)||[];
    var nl=cur0.indexOf(d.e)>=0?cur0.filter(function(x){return x!==d.e}):cur0.concat([d.e]);
    if(d.t==='crx')holder.crx=nl;else holder.rx=nl;
    put(d.t==='crx'?'session':d.t==='sn'?'snote':'csnote',rs1,c);ui.rxOpen=null;break;
  case 'share-n':var ss1=c&&find(c.sessions,d.s),o1=ss1&&ss1[d.t];if(!o1||!String(o1.draft||'').trim())return;
    var firstSend=!o1.sentAt;o1.text=o1.draft;o1.title=o1.draftT||'';o1.sentAt=isoNow();o1.at=o1.sentAt;o1.rx=o1.rx||[];put(d.t==='sn'?'snote':'csnote',ss1,c);
    toast(firstSend?(d.t==='sn'?'Заметка отправлена клиенту':'Заметка отправлена коучу'):'Изменения отправлены');return;
  case 'revoke-n':ui.sheet={type:'revoke',t:d.t,c:d.c,s:d.s};break;
  case 'share-fn':var sf=find(S.notes,d.n);if(!sf||!(String(sf.text||'').trim()||String(sf.title||'').trim()))return;var ff=!sf.sentAt;
    sf.shTitle=sf.title||'';sf.shText=sf.text||'';sf.sentAt=isoNow();sf.rx=sf.rx||[];put('fnote',sf);render();toast(ff?'Заметка отправлена коучу':'Изменения отправлены');return;
  case 'revoke-fn':ui.sheet={type:'revoke',fn:d.n};break;
  case 'confirm-revoke':if(ui.sheet.fn){var rf=find(S.notes,ui.sheet.fn);ui.sheet=null;if(rf){rf.sentAt=null;rf.shTitle='';rf.shText='';rf.rx=[];put('fnote',rf)}toast('Заметка отозвана');return}
    var rv=ui.sheet,rcc=cl(rv.c),rss=rcc&&find(rcc.sessions,rv.s),ro=rss&&rss[rv.t];ui.sheet=null;
    if(ro){ro.sentAt=null;ro.text='';ro.title='';ro.rx=[];put(rv.t==='sn'?'snote':'csnote',rss,rcc)}toast('Заметка отозвана');return;
  case 'open-client':push({type:'client',c:d.c});return;
  case 'open-note':push({type:'note',c:d.c,s:d.s});return;
  case 'open-task':push({type:'task',c:d.c,t:d.t});return;
  case 'toggle':var t=c&&find(c.tasks,d.t);if(!t)return;setDone(c,t,!t.done);break;
  case 'open-goal':push({type:'goal',c:d.c,g:d.g});return;
  case 'open-tasks':push({type:'tasks',c:d.c});return;
  case 'new-goal':ui.sheet={type:'ngoal',c:d.c};break;
  case 'edit-goal':var eg1=c&&find(c.goals,d.g);if(!eg1)return;ui.sheet={type:'egoal',c:d.c,g:d.g,dl:eg1.deadline||null};break;
  case 'edit-task':ui.sheet={type:'etask',c:d.c,t:d.t};break;
  case 'edit-step':ui.sheet={type:'estep',c:d.c,t:d.t,i:d.i};break;
  case 'new-task':ui.sheet={type:'ntask',c:d.c,g:d.g||null,s:d.s||null};break;
  case 'gstatus':if(ui.role==='client'&&psy())return;var gtp=ui.stack[ui.stack.length-1],gc0=gtp&&cl(gtp.c),gg0=gc0&&find(gc0.goals,gtp.g);if(!gg0||gStatus(gg0)===d.v)return;
    if(d.v==='done')return goalDone(gc0,gg0,true);
    setGoalStatus(gc0,gg0,d.v);
    if(d.v==='active'&&activeGoals(gc0).length>3)toast('В работе уже '+activeGoals(gc0).length+' цели. Лучше не больше трёх',true);else toast(d.v==='paused'?'Цель отложена':'Цель снова в работе');return;
  case 'mark-set':var sg=c&&find(c.goals,d.g);if(!sg)return;var mv=Number(d.v),lm1=lastMark(sg),td1=lm1&&keyOf(new Date(lm1.at))===todayKey(),lp1=lastPast(c),nm={at:isoNow(),v:mv,sid:lp1?lp1.id:null,by:ui.role};
    sg.marks=(sg.marks||[]).slice();if(td1)sg.marks.pop();var off1=td1&&lm1.v===mv;if(!off1)sg.marks.push(nm);sg.marksAt=nm.at;put('goal',sg,c);toast(off1?'Сегодняшняя оценка убрана':'Оценка записана: '+mv+' из 10');return;
  case 'del-goal':ui.sheet={type:'delgoal',c:d.c,g:d.g};break;
  case 'goal-done':if(ui.role==='client'&&psy())return;var gdx=c&&find(c.goals,d.g);if(!gdx)return;goalDone(c,gdx,gStatus(gdx)!=='done');return;
  case 'arch-goal':ui.sheet={type:'archgoal',c:d.c,g:d.g};break;
  case 'confirm-archgoal':var ags=ui.sheet,agc=cl(ags.c),agg=agc&&find(agc.goals,ags.g);ui.sheet=null;if(!agg)return;agg.arch=agg.archAt=isoNow();agg.archBy=ui.role;put('goal',agg,agc);
    var agt=ui.stack[ui.stack.length-1];if(agt&&agt.type==='goal'){ui.stack.pop();ui.anim='pop'}toast('Цель в архиве',false,{a:'unarch-goal',c:agc.id,t:agg.id});return;
  case 'unarch-goal':var ugc=cl(d.c),ugg=ugc&&find(ugc.goals,d.g||d.t);if(!ugg||!ugg.arch)return;ugg.arch=null;ugg.archAt=isoNow();ugg.archBy=ui.role;put('goal',ugg,ugc);ui.toast=null;toast('Цель снова в списке');return;
  case 'open-garch':push({type:'garch',c:d.c});return;
  case 'refl-later':ui.sheet=null;toast('Итоги можно дописать на экране цели');return;
  case 'confirm-delgoal':var dgs=ui.sheet,dgc=cl(dgs.c);ui.sheet=null;if(!dgc)return;dgc.goals=dgc.goals.filter(function(x){return x.id!==dgs.g});
    dgc.tasks.concat(trashOf(dgc)).forEach(function(x){if(x.goal===dgs.g){x.goal=null;edited(x);put('task',x,dgc)}});delItem(dgs.g);ui.stack.pop();ui.anim='pop';toast('Цель удалена');return;
  case 'add-step':var stt=c&&find(c.tasks,d.t),sv=val('ca-new-step');if(!stt||!sv)return;fld('ca-new-step').value='';addStep(c,stt,sv.slice(0,200));break;
  case 'tpl':if(!ui.sheet)return;var tv=d.v;ui.sheet.tpl=ui.sheet.tpl===tv?null:tv;break;
  case 'step-tog':case 'del-step':var st2=c&&find(c.tasks,d.t);if(!st2)return;
    if(a==='del-step')st2.steps=(st2.steps||[]).filter(function(x){return x.id!==d.i});else st2.steps=(st2.steps||[]).map(function(x){return x.id===d.i?Object.assign({},x,{done:!x.done}):x});
    st2.stepsAt=isoNow();var all=st2.steps.length&&stepsDone(st2)===st2.steps.length;
    if(all&&!st2.done){ui.popStep=d.i;ui.popTask=st2.id;ui.sheet={type:'taskq',c:c.id,t:st2.id}}else if(!all&&st2.done&&a==='step-tog')setDone(c,st2,false,true);
    put('task',st2,c);break;
  case 'more-txt':ui.more=ui.more||{};ui.more[d.k]=1;break;
  case 'steps-more':ui.sx=ui.sx||{};ui.sx[d.t]=!ui.sx[d.t];break;
  case 'gt-fold':gtSet([d.i],d.v==='1');break;
  case 'gt-all':if(!c)return;var gk=gtKeys(c),gv=d.v==='1';gtSet(gk.concat(c.tasks.filter(function(t){return !t.done&&(!gv||(t.steps||[]).length)}).map(function(t){return t.id})),gv);break;
  case 'gt-jump':if(!c)return;gtSet(gtKeys(c),false);gtSet([d.g].concat(d.t||[]),true);ui.gx=ui.gx||{};ui.gx[d.g]=true;
    if(ui.role==='coach'){ui.stack=[{type:'client',c:c.id}];ui.cseg='o'}else{ui.stack=[];ui.tab.client='progress'}
    ui.gthl=d.t;ui.anim='';render();ui.gthl=null;var hle=document.querySelector('#ca-app .ca-gthl');if(hle)hle.scrollIntoView({block:'center'});return;
  case 'new-step':ui.sheet={type:'nstep',c:d.c,t:d.t};break;
  case 'goal-more':ui.gx=ui.gx||{};ui.gx[d.g]=!ui.gx[d.g];break;
  case 'open-ctask':push({type:'ctask',c:d.c,t:d.t});return;
  case 'open-csess':push({type:'csess',s:d.s});return;
  case 'open-past':push({type:'past'});return;
  case 'accept-s':var ma=me(),sa=ma&&find(ma.sessions,d.s);if(sa){sa.status='confirmed';put('session',sa,ma)}ui.stack=[];ui.anim='pop';toast('Сессия подтверждена');return;
  case 'reject-s':ui.sheet={type:'reject',s:d.s};break;
  case 'confirm-reject':var mr=me(),sr=mr&&find(mr.sessions,ui.sheet.s);ui.sheet=null;if(sr){sr.status='declined';sr.declinedBy='client';put('session',sr,mr)}ui.stack=[];toast('Вы отклонили предложение');return;
  case 'new-sess':case 'cal-new':case 'tl-tap':if(!liveCl().length&&(a!=='new-sess'||!d.c))return toast('Сначала добавьте клиента',true);ui.sheet=nsessSheet(a==='new-sess'?d.c:null,a==='new-sess'?todayKey():(ui.calDay||todayKey()),a==='tl-tap'?Number(d.t):null);break;
  case 'del-sess':ui.sheet={type:'delsess',c:d.c,s:d.s};break;
  case 'confirm-delsess':var cd=cl(ui.sheet.c),dsid=ui.sheet.s;ui.sheet=null;if(cd){cd.sessions=cd.sessions.filter(function(x){return x.id!==dsid});delItem(dsid);delItem('n-'+dsid);delItem('sn-'+dsid)}ui.stack.pop();ui.anim='pop';toast('Сессия удалена');return;
  case 'intake-tog':ui.iopen=ui.iopen||{};ui.iopen[d.c]=!ui.iopen[d.c];break;
  case 'del-mytask':case 'del-task-back':case 'del-task':ui.sheet={type:'deltask',c:d.c,t:d.t,back:a!=='del-task'};break;
  case 'confirm-deltask':var ds=ui.sheet,dcc=cl(ds.c),dtt=dcc&&find(dcc.tasks,ds.t);ui.sheet=null;if(!dtt)return;
    ui.barFrom=pct(dcc);var dIdx=dcc.tasks.indexOf(dtt);dcc.tasks=dcc.tasks.filter(function(x){return x!==dtt});dtt.deleted=isoNow();if(ui.role==='coach'&&dtt.by==='client')dtt.delBy='coach';trashOf(dcc).push(dtt);put('task',dtt,dcc);
    if(ds.back){ui.stack.pop();ui.anim='pop'}toast(W('Задание удалено','Задача удалена'),false,{c:dcc.id,t:dtt.id,i:dIdx});return;
  case 'undo-deltask':var ut=find(trashOf(c),d.t);ui.toast=null;clearTimeout(toastTimer);if(!ut){render();return}c.trash=c.trash.filter(function(x){return x!==ut});delete ut.deleted;delete ut.delBy;c.tasks.splice(Math.min(+d.i||0,c.tasks.length),0,ut);put('task',ut,c);ui.barFrom=pct(c);render();return;
  case 'open-trash':push({type:'trash',c:d.c});return;
  case 'restore-task':var rt=find(trashOf(c),d.t);if(!rt)return;c.trash=c.trash.filter(function(x){return x!==rt});rt.deleted=null;delete rt.deleted;delete rt.delBy;c.tasks.push(rt);c.tasks.sort(function(x,y){return (x.ord||0)-(y.ord||0)});put('task',rt,c);
    if(!myTrash(c).length){ui.stack.pop();ui.anim='pop'}toast(W('Задание восстановлено','Задача восстановлена'));return;
  case 'add-client':ui.sheet={type:'client'};break;
  case 'arch-cl':closeRows();ui.sheet={type:'archcl',c:d.c};break;
  case 'confirm-archcl':var ac=cl(ui.sheet.c);ui.sheet=null;if(!ac)return;ac.archived=isoNow();put('client',ac);
    var tp=ui.stack[ui.stack.length-1];if(tp&&tp.type==='client'&&tp.c===ac.id){ui.stack.pop();ui.anim='pop'}
    toast(esc(first(ac.name))+' в архиве',false,{a:'unarch-cl',c:ac.id,t:'',i:''});return;
  case 'unarch-cl':if(!c)return;ui.toast=null;clearTimeout(toastTimer);c.archived=null;put('client',c);toast(esc(first(c.name))+' снова в списке клиентов');return;
  case 'open-arch':push({type:'arch'});return;
  case 'open-stats':push({type:'stats'});return;
  case 'open-feed':ui.sheet=null;push({type:'feed'});return;
  case 'ev-go':ui.stack.push({type:'client',c:d.c});push({type:'note',c:d.c,s:d.s});return;
  case 'ev-open':var ev0=find(FEED.ev,d.e);if(!ev0)return;seeEv(function(e){return e===ev0});var ec=cl(ev0.cid);
    if(!ec||(ui.role==='client'&&ec!==me()))return toast('Уже недоступно',true);
    if(ui.role==='coach'){ui.stack.push({type:'client',c:ec.id});
      if((ev0.k==='s'||ev0.k==='cs')&&find(ec.sessions,ev0.tid))return push({type:'note',c:ec.id,s:ev0.tid});
      if(ev0.k==='t'&&find(ec.tasks,ev0.tid))return push({type:'ctask',c:ec.id,t:ev0.tid});
      if(ev0.k==='g'&&find(ec.goals,ev0.tid))return push({type:'goal',c:ec.id,g:ev0.tid});
      if(ev0.k==='in')return push({type:'about',c:ec.id});
      if(ev0.k==='fb'){if(fbOf(ec,null))return push({type:'rvc',c:ec.id});ui.anim='push';break}
      if(ev0.k==='ob'){ui.stack.push({type:'client',c:ec.id});return push({type:'obs',c:ec.id,n:ev0.tid})}
      if(ev0.k==='dy'){var dk0=ev0.tid.slice(('dy-'+ec.id+'-').length);if(dyOf(ec,dk0)&&dyOf(ec,dk0).shared){ui.stack.push({type:'diary',c:ec.id});return push({type:'dentry',c:ec.id,n:dk0})}return push({type:'diary',c:ec.id})}
      ui.anim='push';break}
    if((ev0.k==='s'||ev0.k==='sn')&&find(ec.sessions,ev0.tid))return push({type:'csess',s:ev0.tid});
    if(ev0.k==='t'&&find(ec.tasks,ev0.tid))return push({type:'task',c:ec.id,t:ev0.tid});
    if(ev0.k==='fb'&&(ec.rq||fbOf(ec,null))){ui.rvd=null;return push({type:'review'})}
    if(ev0.k==='g'&&find(ec.goals,ev0.tid))return push({type:'goal',c:ec.id,g:ev0.tid});
    if(ev0.k==='pk'){ui.tab.client='coach';ui.stack=[];break}
    return toast(ev0.k==='s'?'Этой записи больше нет':'Уже недоступно',true);
  case 'visit-ok':var vm=me(),vs=vm&&find(vm.sessions,d.s);if(!vs)return;vs.visit=isoNow();put('session',vs,vm);toast('Коуч увидит, что вы придёте');return;
  case 'nb-hide':HID['nb-'+d.s]=1;lsSet(HID_KEY,HID);toast('Записаться можно в «Сессиях»');return;
  case 'cnb-hide':HID['cnb-'+d.s]=1;lsSet(HID_KEY,HID);break;
  case 'every-menu':ui.sheet={type:'every',c:d.c};break;
  case 'every-set':if(!c)return;c.every=Number(d.v);put('client',c);ui.sheet=null;toast('Частота: '+EVERY[c.every].toLowerCase());return;
  case 'propose-next':if(!c)return;var pk=d.k,pt=Number(d.t);if(options(pk).indexOf(pt)<0)return toast('Это время уже занято',true);
    var pst0=new Date(pk+'T00:00');pst0.setMinutes(pt);var pns={id:uid(),date:pst0.toISOString(),dur:S.settings.duration,status:'pending',note:'',comment:'',ccomment:'',by:'coach',wait:'client'};
    c.sessions.push(pns);put('session',pns,c);toast('Предложение отправлено: '+slotLbl({k:pk,t:pt}));return;
  case 'dur':S.settings.duration=Math.max(30,Math.min(240,S.settings.duration+15*Number(d.v)));put('profile');break;
  case 'maxm':S.settings.maxM=Math.max(0,Math.min(720,maxM()+30*Number(d.v)));put('profile');break;
  case 'buf':S.settings.buffer=Math.max(0,Math.min(60,S.settings.buffer+15*Number(d.v)));put('profile');break;
  case 'open-calset':ui.sheet=null;push({type:'calset'});return;
  case 'vr-start':if(ui.sheet&&ui.sheet.type==='appfb'&&!ui.sheet.busy)vrStart(ui.sheet);return;
  case 'vr-stop':vrStop();return;
  case 'vr-del':if(!ui.sheet||ui.sheet.busy)return;ui.sheet.aud=null;break;
  case 'app-fb':ui.sheet={type:'appfb',text:''};break;
  case 'focus-rules':var fr0=document.getElementById('ca-prules');if(fr0){fr0.scrollIntoView({block:'center',behavior:'smooth'});setTimeout(function(){try{fr0.focus({preventScroll:true})}catch(e){}},350)}return;
  case 'open-offwork':ui.sheet=null;push({type:'offwork'});return;
  case 'off-keep':var okc=cl(d.c),oks=okc&&find(okc.sessions,d.s);if(oks){oks.keep=true;put('session',oks,okc);toast('Сессия остаётся: '+fmtS(oks))}return;
  case 'off-cancel':ui.sheet={type:'offcancel',c:d.c,s:d.s};break;
  case 'off-move':var omc=cl(d.c),oms=omc&&find(omc.sessions,d.s);if(!oms)return;var omk=keyOf(new Date(oms.date)),omt=null,omi;
    for(omi=1;omi<=60;omi++){var kk=addDays(omk,omi);if(kk<=todayKey())continue;var oo=options(kk,oms.id,oms.dur||60);if(oo.length){omk=kk;omt=oo[0];break}}
    ui.sheet={type:'offmove',c:d.c,s:d.s,k:omt==null?addDays(todayKey(),1):omk,from:omt==null?fromMin(new Date(oms.date).getHours()*60+new Date(oms.date).getMinutes()):fromMin(omt)};break;
  case 'rule-del-ask':var rda=find(week(),d.r);if(!rda)return;ui.sheet={type:'ruledel',r:rda.id};break;
  case 'confirm-ruledel':var rdb=ui.sheet.r,rdn=offList().length;S.settings.week=week().filter(function(r){return r.id!==rdb});put('profile');ui.sheet=null;if(!offAfter(rdn,'Дни убраны из шаблона'))toast('Дни убраны из шаблона');return;
  case 'rule-add-g':ruleSync(ui.sheet);var ugs=[];ui.sheet.groups.forEach(function(g){ugs=ugs.concat(g.days)});week().forEach(function(r){if(!(ui.sheet.edit&&r.id===ui.sheet.r))ugs=ugs.concat(r.days)});var lg=ui.sheet.groups[ui.sheet.groups.length-1];
    ui.sheet.groups.push({days:[0,1,2,3,4,5,6].filter(function(x){return ugs.indexOf(x)<0}).slice(0,1),from:lg.from||'10:00',to:lg.to||'20:00',bf:'',bt:''});break;
  case 'rule-del-g':ruleSync(ui.sheet);if(ui.sheet.groups.length>1)ui.sheet.groups.splice(Number(d.g),1);break;
  case 'open-allcl':push({type:'allcl'});return;
  case 'open-rebook':push({type:'rebook'});return;
  case 'open-req':push({type:'note',c:d.c,s:d.s});return;
  case 'open-allsess':ui.sf=d.v||'past';ui.sfc=d.c||'';push({type:'allsess'});return;
  case 'csort':ui.csort=d.v;break;
  case 'sfilter':ui.sf=d.v;break;
  case 'day-menu':ui.sheet={type:'daymenu',k:d.k};break;
  case 'exc-range':ui.sheet={type:'excrange',k:d.k,k2:d.k2};break;
  case 'exc-edit':var eg=ui.sheet,ed=dayBy(eg.k);ui.sheet={type:'day',pick:true,k:eg.k,k2:eg.k2,old:[eg.k,eg.k2],from:ed&&ed.from||'10:00',to:ed&&ed.to||'20:00',off:!!(ed&&ed.off)};break;
  case 'range-reset':var rg=ui.sheet;ui.sheet=null;keysIn(rg.k,rg.k2).forEach(function(x){var y=dayBy(x);if(y){y.off=false;y.own=false;y.from=y.to=null;tidyDay(y)}});toast('Исключение убрано: '+periodLbl(rg.k,rg.k2));return;
  case 'day-hours':var hw=workOf(d.k)||ruleFor(d.k)||{from:'10:00',to:'20:00'};ui.sheet={type:'day',k:d.k,from:hw.from,to:hw.to};break;
  case 'add-exc':var ek=keyOff(1),ei=1;while(isExc(dayBy(ek))&&ei<90){ei++;ek=keyOff(ei)}ui.sheet={type:'day',pick:true,k:ek,from:'10:00',to:'20:00',off:true};break;
  case 'day-off':var odn=offList().length,od=ensureDay(d.k);od.off=true;put('day',od);ui.sheet=null;if(!offAfter(odn,'Выходной: '+dayLabel(d.k)))toast('Выходной: '+dayLabel(d.k));return;
  case 'day-reset':var rd=dayBy(d.k);if(rd){rd.off=false;rd.own=false;rd.from=rd.to=null;tidyDay(rd)}ui.sheet=null;toast(ruleFor(d.k)?'Как в шаблоне недели':'Исключение убрано');return;
  case 'busy-menu':ui.sheet={type:'busymenu',k:d.k,b:d.b};break;
  case 'confirm-delbusy':var bd=dayBy(ui.sheet.k),bid=ui.sheet.b;ui.sheet=null;if(bd){bd.busy=bd.busy.filter(function(b){return b.id!==bid});tidyDay(bd)}toast('Занятое время удалено');return;
  case 'add-rule':var used=[];week().forEach(function(r){used=used.concat(r.days)});var fr=[0,1,2,3,4].filter(function(x){return used.indexOf(x)<0});if(!fr.length)fr=[0,1,2,3,4,5,6].filter(function(x){return used.indexOf(x)<0}).slice(0,1);
    ui.sheet={type:'rule',groups:[{days:fr,from:'10:00',to:'20:00',bf:'',bt:''}]};break;
  case 'edit-rule':var er=find(week(),d.r);if(!er)return;ui.sheet={type:'rule',edit:true,r:er.id,groups:[{days:er.days.slice(),from:er.from,to:er.to,bf:er.brk?er.brk.from:'',bt:er.brk?er.brk.to:''}]};break;
  case 'rule-wd':var rs=ui.sheet,wv=Number(d.v),rgi=Number(d.g)||0,rg0=rs.groups[rgi];ruleSync(rs);if(!rg0)return;
    if(rg0.days.indexOf(wv)>=0)rg0.days=rg0.days.filter(function(x){return x!==wv});else{rs.groups.forEach(function(g){g.days=g.days.filter(function(x){return x!==wv})});rg0.days=rg0.days.concat([wv]).sort()}break;
  case 'del-rule':var dr0=ui.sheet.r,drn=offList().length;S.settings.week=week().filter(function(r){return r.id!==dr0});put('profile');ui.sheet=null;if(!offAfter(drn,'Дни убраны из шаблона'))toast('Дни убраны из шаблона');return;
  case 'preset':var prn=offList().length;S.settings.week=[{id:uid(),days:d.v==='wd'?[0,1,2,3,4]:[0,1,2,3,4,5,6],from:'10:00',to:'20:00'}];put('profile');if(!offAfter(prn,d.v==='wd'?'Шаблон: будни 10–20':'Шаблон: каждый день 10–20'))toast(d.v==='wd'?'Шаблон: будни 10–20':'Шаблон: каждый день 10–20');return;
  case 'add-busy':var day=workOf(d.k);if(!day)return toast('Сначала сделайте день рабочим',true);var mid=Math.round((toMin(day.from)+toMin(day.to))/2/60)*60;ui.sheet={type:'busy',k:d.k,from:fromMin(mid),to:fromMin(Math.min(mid+60,toMin(day.to)))};break;
  case 'sheet-ok':return sheetOk();
  case 'pick-day':ui.bookDay=d.k;break;
  case 'book':ui.sheet={type:'book',k:d.k,t:Number(d.t)};break;
  case 'confirm-book':
    var sh=ui.sheet,m=me(),cm=val('sh-cmt');
    if(options(sh.k,ui.resched,bookDur()).indexOf(sh.t)<0){ui.sheet=null;toast('Это время уже занято',true);return}
    var start=new Date(sh.k+'T00:00');start.setMinutes(sh.t);
    if(ui.resched){var rs0=find(m.sessions,ui.resched);ui.resched=null;
      if(rs0){rs0.late=lateNow(rs0);rs0.visit=null;rs0.movedFrom=rs0.date;rs0.date=start.toISOString();rs0.dur=bookDur();rs0.status='pending';rs0.wait='coach';rs0.comment=cm;rs0.fmt=ui.bookFmt==='offline'?'offline':'online';rs0.reason=(ui.chgR||'').trim().slice(0,300);ui.chgR='';put('session',rs0,m)}
      ui.sheet=null;ui.stack=[];ui.tab.client='home';toast('Запрос на перенос отправлен');return}
    var ns={id:uid(),date:start.toISOString(),dur:bookDur(),status:'pending',note:'',comment:cm,ccomment:'',by:'client',wait:'coach',fmt:ui.bookFmt==='offline'?'offline':'online'};
    m.sessions.push(ns);put('session',ns,m);
    ui.sheet=null;ui.stack=[];ui.tab.client='home';toast('Запрос отправлен коучу');return;
  case 'confirm-s':var s1=find(c.sessions,d.s);if(offWork(s1,true))s1.keep=true;s1.status='confirmed';put('session',s1,c);toast('Запись подтверждена');return;
  case 'decline-s':var s2=find(c.sessions,d.s);ui.sheet={type:'decline',c:d.c,s:d.s,name:c.name,when:fmtS(s2)};break;
  case 'confirm-decline':var c3=cl(ui.sheet.c),s3=c3&&find(c3.sessions,ui.sheet.s);ui.sheet=null;if(s3){s3.status='declined';put('session',s3,c3)}toast('Запись отклонена');return;
  default:return;
  }
  render();
}
function sheetOk(){
  var sh=ui.sheet;if(sh.busy)return;
  if(sh.type==='refl'){var rc=cl(sh.c),rg=rc&&find(rc.goals,sh.g),rv=String((fld('sh-refl')||{}).value||'').slice(0,2000);ui.sheet=null;
    if(rg&&rv.trim()&&rv!==rg.refl){rg.refl=rv;rg.reflAt=isoNow();put('goal',rg,rc);toast('Итоги сохранены')}else render();return}
  if(sh.type==='ngoal'){var gc2=cl(sh.c),gt2=val('sh-gt');if(!gc2)return;if(!gt2)return toast('Напишите цель',true);
    var ng2={id:uid(),title:gt2,status:'active',deadline:sh.dl||null,marks:[],marksAt:null,ord:Date.now(),by:ui.role==='client'?'client':'coach'};gc2.goals.push(ng2);put('goal',ng2,gc2);ui.sheet=null;
    var na2=activeGoals(gc2).length;toast(na2>3?'Цель добавлена. В работе уже '+na2+' цели':'Цель добавлена',na2>3);return}
  if(sh.type==='egoal'){var ec3=cl(sh.c),eg3=ec3&&find(ec3.goals,sh.g),ev3=val('sh-gt').replace(/\s+/g,' ').slice(0,200);if(!eg3)return;if(!ev3)return toast('Напишите цель',true);
    var ch3=ev3!==eg3.title||(sh.dl||null)!==(eg3.deadline||null);ui.sheet=null;if(!ch3)return render();eg3.deadline=sh.dl||null;edited(eg3,ev3);put('goal',eg3,ec3);toast('Сохранено');return}
  if(sh.type==='etask'){var ec4=cl(sh.c),et4=ec4&&find(ec4.tasks,sh.t),ev4=val('sh-tt').replace(/\s+/g,' ').slice(0,300);if(!et4)return;if(!ev4)return toast(W('Напишите задание','Напишите задачу'),true);
    ui.sheet=null;if(ev4===et4.title)return render();edited(et4,ev4);put('task',et4,ec4);toast('Сохранено');return}
  if(sh.type==='estep'){var ec5=cl(sh.c),et5=ec5&&find(ec5.tasks,sh.t),ev5=val('sh-st').replace(/\s+/g,' ').slice(0,200);if(!et5)return;if(!ev5)return toast('Напишите шаг',true);
    ui.sheet=null;var st5=find(et5.steps||[],sh.i);if(!st5||st5.t===ev5)return render();
    et5.steps=et5.steps.map(function(x){return x.id===sh.i?Object.assign({},x,{t:ev5,eb:ui.role==='client'?'client':'coach'}):x});et5.stepsAt=isoNow();put('task',et5,ec5);toast('Сохранено');return}
  if(sh.type==='nstep'){var sc6=cl(sh.c),st6=sc6&&find(sc6.tasks,sh.t),sv6=val('sh-st').replace(/\s+/g,' ').slice(0,200);if(!st6)return;if(!sv6)return toast('Напишите шаг',true);
    addStep(sc6,st6,sv6);ui.sheet=null;toast('Шаг добавлен');return}
  if(sh.type==='ntask'){var tc2=cl(sh.c),tt2=val('sh-tt');if(!tc2)return;if(!tt2)return toast(W('Напишите задание','Напишите задачу'),true);var lp2=lastPast(tc2),se2=fld('sh-sid');
    var nt2={id:uid(),title:tt2,done:false,comment:'',coachComment:'',ord:Date.now(),sid:se2?se2.value||null:(sh.s||(lp2&&lp2.id)||null),goal:val('sh-goal')||null,deadline:sh.dl||null,steps:[]};
    var dn2=Number(val('sh-dn'))||0;if(dn2&&ui.role==='coach'){nt2.dn=dn2;nt2.dfrom=todayKey();for(var di=1;di<=dn2;di++)nt2.steps.push({id:uid(),t:'День '+di+': запись в дневнике',done:false,by:'coach'});nt2.stepsAt=isoNow()}
    if(ui.role==='client')nt2.by='client';var sv2=fld('sh-svt'),sve=ui.role==='coach'&&sv2&&sv2.checked?tplAdd(tt2):null;ui.barFrom=pct(tc2);gtSet([nt2.goal||'none-'+tc2.id],true);tc2.tasks.push(nt2);put('task',nt2,tc2);ui.sheet=null;toast(sve===null?W('Задание добавлено','Задача добавлена'):sve?W('Задание добавлено','Задача добавлена')+'. '+sve:W('Задание и шаблон сохранены','Задача и шаблон сохранены'));return}
  if(sh.type==='tar'){var tpr=Math.round(Number(val('sh-price'))||0),tn2=Number(val('sh-n'))||1,td2=Number(val('sh-dur'))||S.settings.duration,tnm=val('sh-name').slice(0,60);if(tpr<=0)return toast('Укажите цену',true);
    var tl2=prof().prices=Array.isArray(prof().prices)?prof().prices:[],to2=sh.id&&find(tl2,sh.id);if(!to2){to2={id:uid()};tl2.push(to2)}to2.n=tn2;to2.dur=td2;to2.price=tpr;to2.name=tnm;put('profile');ui.sheet=null;toast(sh.edit?'Вариант сохранён':'Вариант добавлен');return}
  if(sh.type==='npkg'){var pc3=cl(sh.c);if(!pc3)return;var pn3=Math.round(Number(val('sh-n'))||0),pp3=Math.round(Number(val('sh-price'))||0),pa3=val('sh-at')||todayKey(),pd3=fld('sh-paid');if(pn3<2)return toast('В пакете минимум 2 сессии',true);
    var np3={id:'pk-'+uid(),name:sh.tar&&pn3===sh.n?sh.name||'':'',n:pn3,dur:sh.dur||S.settings.duration,price:pp3,at:pa3,paid:!!(pd3&&pd3.checked)};np3.paidAt=np3.paid?isoNow():null;pc3.pkgs=pkgOf(pc3).concat([np3]);put('client',pc3);ui.sheet=null;toast('Пакет добавлен');return}
  if(sh.type==='space'){var sn=val('sh-name');if(!sn)return toast('Укажите имя',true);var se=AU?'':val('sh-email').toLowerCase(),sp=AU?'':(fld('sh-pw')||{}).value||'';
    if(!AU&&!validEmail(se))return toast('Укажите почту',true);if(!AU&&sp.length<6)return toast('Пароль: не меньше 6 символов',true);createSpace(sn,se,sp);return}
  if(sh.type==='login'&&sh.sent==='confirm'){sh.sent=null;sh.err=null;sh.mode='in';render();return}
  if(sh.type==='login'&&sh.sent==='reset'){sh.sent=null;sh.err=null;sh.mode='in';render();return}
  if(sh.type==='login'&&sh.sent==='ask'){sendAsk(sh);return}
  if(sh.type==='login'){loginWith(sh);return}
  if(sh.type==='newpw'){var n1=(fld('sh-pw')||{}).value||'',n2=(fld('sh-pw2')||{}).value||'';
    if(n1.length<6)return toast('Пароль: не меньше 6 символов',true);if(n1!==n2)return toast('Пароли не совпадают',true);
    sh.busy=true;render();setPassword(n1).then(function(){ui.sheet=null;toast('Пароль изменён');if(sh.rec)syncMe().then(function(f){if(f&&acc().mode==='demo')switchTo(f.id)},function(){})},function(e){sh.busy=false;render();toast(authErr(e),true)});return}
  if(sh.type==='sedit'){var ec2=cl(sh.c),es2=ec2&&find(ec2.sessions,sh.s);if(!es2)return;var ek=val('sh-date'),ef=val('sh-from'),edu=Number(val('sh-dur'))||es2.dur||60;
    if(!ek||!ef)return toast('Укажите дату и время',true);var en=new Date(ek+'T00:00');en.setMinutes(toMin(ef));
    if(en.getTime()+edu*60000>now())return toast('Сессия должна закончиться в прошлом',true);
    ui.sheet=null;if(en.toISOString()===new Date(es2.date).toISOString()&&edu===(es2.dur||60)){render();return}
    es2.edited={from:(es2.edited&&es2.edited.from)||es2.date,at:isoNow()};es2.date=en.toISOString();es2.dur=edu;put('session',es2,ec2);toast('Время сессии исправлено');return}
  if(sh.type==='nsess'){
    var ag=fld('sh-agreed');sh.cid=sh.fixed||val('sh-cl');sh.k=val('sh-date');sh.from=val('sh-from');sh.dur=Number(val('sh-dur'))||S.settings.duration;sh.agreed=ag?ag.checked:true;sh.cmt=val('sh-cmt');sh.fmt=val('sh-fmt')==='offline'?'offline':'online';sh.place=val('sh-place').slice(0,200);sh.addr=val('sh-addr').slice(0,300);
    var cc=cl(sh.cid);if(!cc)return toast('Выберите клиента',true);
    if(!sh.k||!sh.from)return toast('Укажите дату и время',true);
    var st1=new Date(sh.k+'T00:00');st1.setMinutes(toMin(sh.from));
    var wasPast=st1.getTime()+sh.dur*60000<=now();
    if(!wasPast&&st1.getTime()<=now())return toast('Эта сессия уже идёт. Укажите время позже или раньше',true);
    if(!wasPast&&!sh.warned){var m0=toMin(sh.from),clash=sessionsOn(sh.k).filter(function(x){return m0<x.start+x.dur&&m0+sh.dur>x.start})[0];
      if(clash){sh.warned=true;return toast('Пересекается: '+first(clash.c.name)+', '+fromMin(clash.start)+'. Нажмите «Добавить» ещё раз, чтобы сохранить',true)}
      var xc=xClash(sh.k,m0,sh.dur);if(xc){sh.warned=true;var xd=new Date(xc.date);return toast('⁣В это время у вас сессия в другом кабинете, '+fromMin(xd.getHours()*60+xd.getMinutes())+'. Нажмите «Добавить» ещё раз, чтобы сохранить⁣',true)}}
    var ok2=wasPast||sh.agreed,nss={id:uid(),date:st1.toISOString(),dur:sh.dur,status:ok2?'confirmed':'pending',note:'',comment:'',ccomment:sh.cmt,by:'coach',wait:ok2?'coach':'client',fmt:sh.fmt};if(sh.fmt==='offline'&&sh.place)nss.place=sh.place;if(sh.fmt==='offline'&&sh.addr)nss.addr=sh.addr;
    cc.sessions.push(nss);put('session',nss,cc);ui.sheet=null;
    toast(wasPast?'Сессия добавлена в историю':sh.agreed?'Клиент записан':'Предложение отправлено клиенту');return;
  }
  if(sh.type==='client'){var nm=val('sh-name');if(!nm)return;var nc={id:uid(),name:nm,goals:[],tasks:[],sessions:[]};S.clients.push(nc);put('client',nc);if(acc().mode!=='coach'){ui.sheet=null;toast('Клиент добавлен');return}
    var iw=ui.sheet={type:'invite',fresh:true,wait:true,link:'',name:first(nm)};render();flush();idle(function(){inviteFor(nc,iw)});return}
  if(sh.type==='appfb'){var ftx=String((fld('sh-afb')||{}).value||'').trim();sh.text=ftx;if(VR)return toast('Сначала остановите запись',true);if(ftx.length<2&&!sh.aud)return toast(AU&&vrCan()?'Напишите пару слов или запишите голосом':'Напишите пару слов',true);
    if(sh.aud&&sh.aud.length>3900000)return toast('Запись слишком большая. Запишите короче',true);
    sh.busy=true;render();
    var fbp={p_role:psy()?'psy':ui.role,p_name:whoName()||'',p_body:ftx,p_version:VERSION,p_platform:platLbl()};if(sh.aud){fbp.p_audio=sh.aud;fbp.p_sec=sh.asec}
    rpc(sh.aud?'ca_app_feedback_voice':'ca_app_feedback',fbp).then(function(){if(ui.sheet===sh)ui.sheet=null;toast('Спасибо! Отзыв отправлен')},
      function(er){sh.busy=false;toast(/rate limit/.test(er.message)?'Слишком много отзывов подряд. Попробуйте через 10 минут':/sign in first/.test(er.message)?'Чтобы отправить голос, войдите в аккаунт':/storage full/.test(er.message)?'Голосовые сейчас не принимаются. Напишите текстом':'Не удалось отправить. Проверьте интернет и попробуйте ещё раз',true)});return}
  if(sh.type==='offcancel'){var occ=cl(sh.c),ocs=occ&&find(occ.sessions,sh.s);ui.sheet=null;if(!ocs)return render();
    ocs.was=st(ocs);ocs.status='cancelled';ocs.cby='coach';ocs.late=false;ocs.keep=false;ocs.reason=String((fld('sh-rsn')||{}).value||'').trim().slice(0,300);put('session',ocs,occ);toast('Сессия отменена, клиент увидит причину');return}
  if(sh.type==='offmove'){var mvc=cl(sh.c),mvs=mvc&&find(mvc.sessions,sh.s);if(!mvs){ui.sheet=null;return render()}
    var mk=val('sh-date'),mf=val('sh-from');sh.k=mk;sh.from=mf;sh.rsn=String((fld('sh-rsn')||{}).value||'');if(!mk||!mf)return toast('Укажите дату и время',true);
    var mst=new Date(mk+'T00:00');mst.setMinutes(toMin(mf));if(mst.getTime()<=now())return toast('Это время уже прошло',true);
    if(!sh.warned&&options(mk,mvs.id,mvs.dur||60).indexOf(toMin(mf))<0){sh.warned=true;return toast('Это время вне рабочего или занято. Нажмите «Предложить» ещё раз, чтобы отправить всё равно',true)}
    mvs.movedFrom=mvs.date;mvs.date=mst.toISOString();mvs.status='pending';mvs.wait='client';mvs.by='coach';mvs.declinedBy=null;mvs.visit=null;mvs.keep=false;mvs.late=false;mvs.reason=sh.rsn.trim().slice(0,300);
    put('session',mvs,mvc);ui.sheet=null;toast('Клиенту отправлено предложение: '+fmtS(mvs));return}
  if(sh.type==='day'&&sh.pick){
    var xk=val('sh-date'),xk2=val('sh-date2')||xk;if(!xk)return toast('Укажите дату',true);if(xk<todayKey())return toast('Эта дата уже прошла',true);
    if(xk2<xk)return toast('«По» не может быть раньше «С»',true);if(addDays(xk,91)<xk2)return toast('Период не длиннее 3 месяцев',true);
    var xoff=fld('sh-off').checked,xf=val('sh-from'),xt=val('sh-to');
    if(!xoff){if(!xf||!xt)return toast('Укажите время',true);if(toMin(xt)<=toMin(xf))return toast('Конец должен быть позже начала',true)}
    if(sh.old)keysIn(sh.old[0],sh.old[1]).forEach(function(x){if(x>=xk&&x<=xk2)return;var y=dayBy(x);if(y){y.off=false;y.own=false;y.from=y.to=null;tidyDay(y)}});
    var xn0=offList().length,xn=0;keysIn(xk,xk2).forEach(function(x){var y=ensureDay(x),r=ruleFor(x);xn+=sessionsOn(x).length;
      if(xoff){y.off=true;put('day',y)}else{y.off=false;if(r&&r.from===xf&&r.to===xt){y.own=false;y.from=y.to=null;tidyDay(y)}else{y.own=true;y.from=xf;y.to=xt;put('day',y)}}});
    ui.sheet=null;var xmsg=(xoff?'Выходной: ':'Время '+xf+'–'+xt+': ')+(xk===xk2?dayLabel(xk):periodLbl(xk,xk2));if(!offAfter(xn0,xmsg))toast(xmsg);return}
  if(sh.type==='rule'){ruleSync(sh);
    for(var gi=0;gi<sh.groups.length;gi++){var g=sh.groups[gi],gn=sh.groups.length>1?' (группа '+(gi+1)+')':'';
      if(!g.days.length)return toast('Отметьте хотя бы один день'+gn,true);
      if(!g.from||!g.to)return toast('Укажите время'+gn,true);if(toMin(g.to)<=toMin(g.from))return toast('Конец должен быть позже начала'+gn,true);
      if((g.bf&&!g.bt)||(!g.bf&&g.bt))return toast('Укажите начало и конец перерыва'+gn,true);
      if(g.bf&&(toMin(g.bt)<=toMin(g.bf)||toMin(g.bf)<=toMin(g.from)||toMin(g.bt)>=toMin(g.to)))return toast('Перерыв должен быть внутри '+g.from+'–'+g.to+gn,true)}
    var rn0=offList().length,rl=week().slice(),mine=[];
    sh.groups.forEach(function(g,i){var rr=sh.edit&&i===0?find(rl,sh.r):null;if(!rr){rr={id:uid()};rl.push(rr)}rr.days=g.days.slice().sort();rr.from=g.from;rr.to=g.to;rr.brk=g.bf?{from:g.bf,to:g.bt}:null;mine.push(rr)});
    var allD=[];mine.forEach(function(r){allD=allD.concat(r.days)});
    rl.forEach(function(x){if(mine.indexOf(x)<0)x.days=x.days.filter(function(w){return allD.indexOf(w)<0})});
    S.settings.week=rl.filter(function(x){return x.days.length}).sort(function(a,b){return Math.min.apply(null,a.days)-Math.min.apply(null,b.days)});
    put('profile');ui.sheet=null;if(!offAfter(rn0,'Шаблон недели сохранён'))toast('Шаблон недели сохранён');return;
  }
  var from=val('sh-from'),to=val('sh-to');
  if(!from||!to)return toast('Укажите время',true);
  if(toMin(to)<=toMin(from))return toast('Конец должен быть позже начала',true);

  if(sh.type==='day'){
    var k=sh.pick?val('sh-date'):sh.k;if(!k)return toast('Укажите дату',true);
    if(k<todayKey())return toast('Эта дата уже прошла',true);
    var tn0=offList().length,tg=ensureDay(k),tr=ruleFor(k);tg.off=false;
    if(tr&&tr.from===from&&tr.to===to){tg.own=false;tg.from=tg.to=null;tidyDay(tg)}else{tg.own=true;tg.from=from;tg.to=to;put('day',tg)}
    ui.sheet=null;if(!offAfter(tn0,'Время на '+dayLabel(k)+': '+from+'–'+to))toast('Время на '+dayLabel(k)+': '+from+'–'+to);return;
  }
  var wday=workOf(sh.k);if(!wday){ui.sheet=null;return toast('Этот день нерабочий',true)}
  if(toMin(from)<toMin(wday.from)||toMin(to)>toMin(wday.to))return toast('Укажите время внутри '+wday.from+'–'+wday.to,true);
  var day=ensureDay(sh.k);day.busy.push({id:uid(),from:from,to:to});day.busy.sort(function(a,b){return toMin(a.from)-toMin(b.from)});
  put('day',day);ui.sheet=null;toast('Занятое время добавлено');
}
var root=document.getElementById('ca-root');
/* v33: иконка и название на рабочем столе как у iOS-приложения. Страница на shatrovphoto.ru собрана в Tilda,
   её иконки (shatrovphoto) убираем и ставим свои из репозитория; так же и в index.html. */
var ICON_BASE=(function(){try{var c=document.currentScript&&document.currentScript.src;return c?c.replace(/app\.js(\?.*)?$/,''):''}catch(e){return ''}})();
function setAppIcons(){try{var h=document.head,b=ICON_BASE+'icons/';if(!h)return;
  Array.prototype.slice.call(h.querySelectorAll('link[rel~="icon"],link[rel="apple-touch-icon"],link[rel="apple-touch-icon-precomposed"],link[rel="manifest"],meta[name="apple-mobile-web-app-title"],meta[name="application-name"]')).forEach(function(e){if(!e.hasAttribute('data-ca'))e.remove()});
  if(h.querySelector('[data-ca]'))return;
  var add=function(tag,at){var e=document.createElement(tag);for(var k in at)e.setAttribute(k,at[k]);e.setAttribute('data-ca','1');h.appendChild(e)};
  add('link',{rel:'apple-touch-icon',sizes:'180x180',href:b+'apple-touch-icon.png'});
  add('link',{rel:'icon',type:'image/png',sizes:'32x32',href:b+'favicon-32.png'});
  add('link',{rel:'icon',type:'image/png',sizes:'192x192',href:b+'icon-192.png'});
  add('meta',{name:'apple-mobile-web-app-title',content:'Коуч'});
  add('meta',{name:'application-name',content:'Коуч'});
  add('meta',{name:'apple-mobile-web-app-capable',content:'yes'});
  add('meta',{name:'mobile-web-app-capable',content:'yes'});
  var u=location.href.split('#')[0],m={name:'Коуч',short_name:'Коуч',start_url:u,scope:u.replace(/[^\/]*$/,''),display:'standalone',background_color:'#F5F2EC',theme_color:'#F5F2EC',
    icons:[{src:b+'icon-192.png',sizes:'192x192',type:'image/png'},{src:b+'icon-512.png',sizes:'512x512',type:'image/png'}]};
  add('link',{rel:'manifest',href:'data:application/manifest+json,'+encodeURIComponent(JSON.stringify(m))});
  if(!h.querySelector('meta[name="theme-color"]'))add('meta',{name:'theme-color',content:'#F5F2EC'});
  document.title='Коуч'}catch(e){}}
setAppIcons();
applyTheme();applyLook();
/* swipe: rows (reveal action), week and day (navigate) */
var sw=null,noClick=false,SWW=96;
function swOff(r){setTimeout(function(){if(!r.classList.contains('open')&&!(sw&&sw.el===r&&sw.on))r.classList.remove('sw')},280)}
function closeRows(except){Array.prototype.forEach.call(root.querySelectorAll('.ca-swr.open'),function(r){if(r===except)return;r.classList.remove('open');var c=r.querySelector('.ca-swc');c.style.transition='';c.style.transform='';swOff(r)})}
root.addEventListener('pointerdown',function(e){if(e.button>0)return;var el=e.target.closest('[data-swipe]');if(!el)return;sw={el:el,type:el.getAttribute('data-swipe'),x:e.clientX,y:e.clientY,dx:0,on:false,base:el.classList.contains('open')?-SWW:0}});
root.addEventListener('pointermove',function(e){if(!sw)return;var dx=e.clientX-sw.x,dy=e.clientY-sw.y;
  if(!sw.on){if(Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)*1.3){sw.on=true;if(sw.type==='row')sw.el.classList.add('sw')}else{if(Math.abs(dy)>12)sw=null;return}}
  sw.dx=dx;
  if(sw.type==='row'){var c=sw.el.querySelector('.ca-swc'),v=Math.min(0,Math.max(-SWW-30,sw.base+dx));c.style.transition='none';c.style.transform='translateX('+v+'px)'}
  else{var t=sw.el;t.style.transition='none';t.style.transform='translateX('+(dx/4)+'px)'}});
function swEnd(){if(!sw)return;var s0=sw;sw=null;if(!s0.on)return;noClick=true;setTimeout(function(){noClick=false},50);
  if(s0.type==='row'){var open=s0.base+s0.dx<-SWW/2,c=s0.el.querySelector('.ca-swc');closeRows(s0.el);c.style.transition='';c.style.transform=open?'translateX(-'+SWW+'px)':'';s0.el.classList.toggle('open',open);if(!open)swOff(s0.el);return}
  s0.el.style.transition='';s0.el.style.transform='';
  if(Math.abs(s0.dx)>50){var n=(s0.dx<0?1:-1)*(s0.type==='week'?7:1);ui.calDay=addDays(ui.calDay||todayKey(),n);ui.calScroll=true;render()}}
var cd=null;
root.addEventListener('pointerdown',function(e){var b=e.target.closest('.ca-cropbox');if(!b||!ui.sheet||ui.sheet.type!=='crop')return;e.preventDefault();cd={x:e.clientX,y:e.clientY,ox:ui.sheet.x,oy:ui.sheet.y};try{b.setPointerCapture(e.pointerId)}catch(x){}});
root.addEventListener('pointermove',function(e){if(!cd||!ui.sheet||ui.sheet.type!=='crop')return;ui.sheet.x=cd.ox+e.clientX-cd.x;ui.sheet.y=cd.oy+e.clientY-cd.y;cropClamp(ui.sheet);cropApply()});
root.addEventListener('pointerup',function(){cd=null});
root.addEventListener('pointerup',swEnd);root.addEventListener('pointercancel',function(){if(sw&&sw.type==='row'){var c=sw.el.querySelector('.ca-swc');c.style.transition='';c.style.transform=sw.base?'translateX(-'+SWW+'px)':'';var r0=sw.el;sw=null;swOff(r0)}else if(sw){sw.el.style.transform=''}sw=null});
root.addEventListener('click',function(e){
  if(noClick){e.preventDefault();e.stopPropagation();return}
  var row=e.target.closest('.ca-swr.open');if(row&&e.target.closest('.ca-swc')){e.preventDefault();closeRows();return}
  var tlb=e.target.closest('.ca-tl');if(tlb&&!e.target.closest('[data-act]')&&ui.role==='coach'){var ty0=e.clientY-tlb.getBoundingClientRect().top,tm=H0*60+Math.floor(ty0/PX*2)*30;if(tm>=H0*60&&tm<H1*60){e.preventDefault();act('tl-tap',{t:String(tm)})}return}
  var el=e.target.closest('[data-act]');if(!el||!root.contains(el))return;
  if(el.classList.contains('ca-ov')&&e.target!==el)return;
  if(el.classList.contains('ca-ov')&&ui.sheet&&ui.sheet.dirty){e.preventDefault();if(editing())document.activeElement.blur();return} /* a tap beside a filled form does not throw it away, «Отмена» does */
  e.preventDefault();e.stopPropagation();
  act(el.getAttribute('data-act'),el.dataset);
});
root.addEventListener('input',function(e){
  if(ui.sheet&&/^sh-/.test(e.target.id)&&e.target.closest('.ca-ov'))ui.sheet.dirty=true;
  var el=e.target,k=el.getAttribute('data-input');if(el.tagName==='TEXTAREA'&&el.classList.contains('ca-ta'))fitTa(el);if(!k)return;
  if(k==='myname'){
    var v=el.value.trim();if(!v)return;
    Array.prototype.forEach.call(root.querySelectorAll('.ca-me-n'),function(x){x.textContent=v});
    if(ui.role==='coach'){S.coachName=v;put('profile',null,null,700);if(live()){acc().name=v;saveA()}}
    else{var m=me();if(!m)return;m.name=v;put('client',m,null,700);if(live()){acc().name=v;saveA()}}
    return;
  }
  if(k==='cropz'){if(ui.sheet&&ui.sheet.type==='crop'){ui.sheet.z=Number(el.value)||1;cropClamp(ui.sheet);cropApply()}return}
  if(k==='pcontact'||k==='pabout'||k==='papproach'||k==='pformat'||k==='pprice'||k==='prules'||k==='pweb'){var pk={pweb:'web',pcontact:'contact',pabout:'about',papproach:'approach',pformat:'format',pprice:'price',prules:'rules'}[k];
    if(ui.role==='coach'){prof()[pk]=el.value;put('profile',null,null,700)}else if(pk==='contact'&&me()){me().contact=el.value.slice(0,200);put('client',me(),null,700)}return}
  if(k==='chgr'){ui.chgR=el.value.slice(0,300);return}
  if(k==='rvtext'){if(ui.rvd)ui.rvd.text=el.value.slice(0,1000);return}
  if(k==='obtxt'){var om=me(),ot=om&&obsOf(om,el.dataset.n);if(!ot)return;ot[el.dataset.f]=el.value.slice(0,2000);ot.at=isoNow();put('obs',ot,om,800);return}
  if(k==='dytitle'){var dmt=me();if(!dmt)return;var dtt=dyEnsure(dmt,el.dataset.k);dtt.title=el.value.slice(0,200);dtt.at=isoNow();put('diary',dtt,dmt,800);return}
  if(k==='dytext'){var dm2=me();if(!dm2)return;var dt=dyEnsure(dm2,el.dataset.k);dt.text=el.value.slice(0,5000);dt.at=isoNow();put('diary',dt,dm2,800);return}
  if(k==='intake'){var mm=me();if(!mm)return;mm.intake=mm.intake||{answers:{},sent:false};mm.intake.answers[el.dataset.q]=el.value;put('intake',null,mm,800);return}
  if(k==='scomment'){var mcs=me(),sx=mcs&&find(mcs.sessions,el.dataset.s);if(sx){sx.comment=el.value.slice(0,500);put('session',sx,mcs,800)}return}
  if(k==='docname'){var dnx=find(S.docs||[],el.dataset.n);if(dnx){dnx.name=el.value.slice(0,120)||'Документ';put('doc',dnx,null,700)}return}
  if(k==='tpl-t'){var tpt=el.value.replace(/\s+/g,' ').trim();el.rows=1;el.style.height='auto';el.style.height=el.scrollHeight+'px';if(tpt){tplEdit(function(l){var y=find(l,el.dataset.v);if(y)y.t=tpt.slice(0,300)});put('tpls',null,null,700)}return}
  if(k==='ck-t'){var ckt=el.value.replace(/\s+/g,' ').trim();el.rows=1;el.style.height='auto';el.style.height=el.scrollHeight+'px';if(ckt){ckEdit(el.dataset.k,function(x){var y=find(x.items,el.dataset.v);if(y)y.t=ckt.slice(0,200)});put('ckl',null,null,700)}return}
  if(k==='nsearch'){ui.nq=el.value;applyNoteSearch();return}
  if(k==='csearch'){ui.cq=el.value;applySearch(ui.cq);return}
  if(k==='ssearch'){ui.sq=el.value;applySearch(ui.sq);return}
  if(k==='ftext'||k==='ftitle'){var fn=find(S.notes,el.dataset.n);if(fn){if(k==='ftext')fn.text=el.value;else fn.title=el.value;fn.at=isoNow();put('fnote',fn,null,700);if(fn.by==='client')updFnShare(fn)}return}
  var c=cl(el.dataset.c);if(!c)return;
  if(k==='about'||k==='aboutt'){c.about=Object.assign({},c.about||{},{at:isoNow()});c.about[k==='about'?'text':'title']=el.value;put('about',null,c,700);return}
  if(k==='clname'){var cv=el.value.trim();if(!cv)return;c.name=cv.slice(0,100);put('client',c,null,700);return}
  if(k==='sndraft'||k==='csdraft'||k==='sntitle'||k==='cstitle'){var t0=k.slice(0,2),sd0=find(c.sessions,el.dataset.s);if(!sd0)return;
    sd0[t0]=sd0[t0]||{draft:'',text:'',sentAt:null,rx:[]};sd0[t0][/title$/.test(k)?'draftT':'draft']=el.value;sd0[t0].at=isoNow();put(t0==='sn'?'snote':'csnote',sd0,c,700);updShare(t0,sd0,c);return}
  if(k==='pnote'||k==='pnotet'){var sp=find(c.sessions,el.dataset.s);if(sp){sp.pn=Object.assign({},sp.pn||{},{at:isoNow()});sp.pn[k==='pnote'?'text':'title']=el.value;put('pnote',sp,c,700)}return}
  if(k==='saddr'){var sa5=find(c.sessions,el.dataset.s);if(sa5){sa5.addr=el.value.slice(0,300);put('session',sa5,c,700)}return}
  if(k==='splace'){var sp5=find(c.sessions,el.dataset.s);if(sp5){sp5.place=el.value.slice(0,200);put('session',sp5,c,700)}return}
  if(k==='sccomment'){var s4=find(c.sessions,el.dataset.s);if(s4){s4.ccomment=el.value.slice(0,500);put('session',s4,c,700)}}
  if(k==='note'||k==='notet'){var s=find(c.sessions,el.dataset.s);if(s){s[k==='note'?'note':'noteT']=el.value;s.noteAt=isoNow();put('note',s,c,700)}}
  if(k==='comment'){var t=find(c.tasks,el.dataset.t);if(t){t.comment=el.value;put('task',t,c,700)}}
  if(k==='ccomment'){var t2=find(c.tasks,el.dataset.t);if(t2){t2.coachComment=el.value;put('task',t2,c,700)}}
  if(k==='grefl'){var gr1=find(c.goals,el.dataset.g);if(gr1){gr1.refl=el.value.slice(0,2000);gr1.reflAt=isoNow();put('goal',gr1,c,700)}return}
  if(k==='gtitle'){var gt1=find(c.goals,el.dataset.g);if(gt1&&el.value.trim()){edited(gt1,el.value.trim().slice(0,200));put('goal',gt1,c,700)}return}
  if(k==='ttitle'){var t3=find(c.tasks,el.dataset.t);if(t3&&el.value.trim()){edited(t3,el.value.trim());put('task',t3,c,700)}}
});
root.addEventListener('change',function(e){
  var el=e.target,fk=el.getAttribute('data-input');
  if(el.id==='sh-fmt'){var pr=document.getElementById('ca-placerow');if(pr)pr.style.display=el.value==='offline'?'':'none';return}
  if(fk==='sfc'){ui.sfc=el.value;render();return}
  if(fk==='ptz'){if(ui.role==='coach'){prof().tz=el.value;put('profile')}else if(me()){me().tz=el.value;put('client',me())}render();return}
  if(fk==='rvpub'){if(ui.rvd)ui.rvd.pub=el.checked;return}
  if(fk==='obshared'){var osc=me(),oso=osc&&obsOf(osc,el.dataset.n);if(!oso)return;oso.shared=el.checked;oso.at=isoNow();put('obs',oso,osc);toast(el.checked?'Психолог увидит эту запись':'Запись снова только ваша');return}
  if(fk==='dyshared'){var ds=me();if(!ds)return;var dse=dyEnsure(ds,el.dataset.k);dse.shared=el.checked;dse.at=isoNow();put('diary',dse,ds);toast(el.checked?'Коуч увидит эту запись':'Запись снова только ваша');return}
  if(fk==='tsid'||fk==='tgoal'){var tc1=cl(el.dataset.c),tt1=tc1&&find(tc1.tasks,el.dataset.t);if(!tt1)return;tt1[fk==='tsid'?'sid':'goal']=el.value||null;if(fk==='tgoal')edited(tt1);put('task',tt1,tc1);render();return}
  if(fk==='gdone'){var gc3=cl(el.dataset.c),gg3=gc3&&find(gc3.goals,el.dataset.g);if(gg3)goalDone(gc3,gg3,el.checked);return}
  if(fk==='docshare'){var dsx=find(S.docs||[],el.dataset.n);if(dsx){dsx.share=el.checked;put('doc',dsx);render()}return}
  if(fk==='nopkg'){var nc9=cl(el.dataset.c),ns9=nc9&&find(nc9.sessions,el.dataset.s);if(ns9){ns9.nopkg=el.checked;put('session',ns9,nc9);render()}return}
  if(fk==='noshow'){var nc0=cl(el.dataset.c),ns0=nc0&&find(nc0.sessions,el.dataset.s);if(ns0){ns0.noshow=el.checked;put('session',ns0,nc0);toast(el.checked?'Отмечена неявка':'Отметка о неявке снята')}return}
  if(fk==='fcid'||fk==='fsid'){var cn=find(S.notes,el.dataset.n);if(!cn)return;if(fk==='fcid'){cn.cid=el.value||null;cn.sid=null}else cn.sid=el.value||null;var unsh=false;if(!cn.sid&&cn.sentAt){cn.sentAt=null;cn.shTitle='';cn.shText='';cn.rx=[];unsh=true}put('fnote',cn);render();if(unsh)toast('Заметка отвязана от сессии, коуч её больше не видит');return}
  if(el.getAttribute('data-input')==='ntf'){ntSet(el.dataset.v,el.checked?1:0);render();return}
  if(el.getAttribute('data-input')==='ck-on'){ckEdit(el.dataset.k,function(x){x.on=el.checked});put('ckl');render();return}
  if(el.getAttribute('data-input')==='intake-on'){S.intake=S.intake||defIntake();S.intake.on=el.checked;if(el.checked&&!S.intake.questions.length)S.intake.questions=defIntake().questions;put('profile');render();return}
  if(el.getAttribute('data-input')!=='done')return;
  var c=cl(el.dataset.c),t=c&&find(c.tasks,el.dataset.t);if(t){setDone(c,t,el.checked,true);if(ui.sheet)render()}
});
root.addEventListener('focusin',function(e){var el=e.target;if(el.tagName==='TEXTAREA'&&el.classList.contains('ca-cut')){ui.more=ui.more||{};ui.more[taKey(el)]=1;fitTa(el)}});
root.addEventListener('focusout',function(){setTimeout(function(){if(deferred&&!editing()&&!formOpen())render()},0)});
root.addEventListener('keydown',function(e){
  if(e.key!=='Enter')return;var a=e.target.getAttribute('data-enter');if(!a)return;e.preventDefault();
  var btn=a==='sheet-ok'?null:e.target.parentNode.querySelector('[data-act="'+a+'"]');
  act(a,btn?btn.dataset:{});
});
window.addEventListener('pagehide',function(){if(busy())flush()});
function authHash(h){
  var q={};h.replace(/^#/,'').split('&').forEach(function(kv){var i=kv.indexOf('=');if(i>0)q[kv.slice(0,i)]=decodeURIComponent(kv.slice(i+1).replace(/\+/g,' '))});
  try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
  if(!q.access_token){toast('Ссылка из письма устарела или уже использована. Запросите новую',true);return}
  var x={email:'',at:q.access_token,rt:q.refresh_token,exp:Date.now()+((Number(q.expires_in)||3600)-60)*1000};auSave(x);
  authFetch('user','GET',null,x.at).then(function(u){if(AU&&AU.at===x.at){AU.email=(u&&u.email)||'';auSave(AU)}
    if(q.type==='recovery'){ui.sheet={type:'newpw',rec:true};render();return}
    return runPending(u&&u.user_metadata&&u.user_metadata.ca_pend).then(function(r){if(r==='space'){toast('Почта подтверждена, кабинет создан');return}
      return syncMe().then(function(f){var cj=r==='claim'&&A.list.filter(function(y){return y.id===pendClaimed})[0];if(cj)switchTo(cj.id);else if(f&&acc().mode==='demo')switchTo(f.id);
        if(cj&&cj.mode==='client'&&!isSA()){ui.sheet={type:'inhome',email:AU.email};render();return}
        if(!f&&acc().mode==='demo'){ui.sheet={type:'space'};render();toast('Почта подтверждена. Осталось создать кабинет');return}
        ui.sheet=null;toast('Почта подтверждена, вы вошли')})})}).catch(function(){toast('Не получилось войти по ссылке. Попробуйте ещё раз',true)})}
function boot(){
  var h=location.hash||'',plain=!/access_token=|error_description=|error_code=|join=|coach=/.test(h);
  var vt=h.match(/^#voice=([0-9a-f-]{36})$/i);if(vt)return voicePage(vt[1]);
  if(plain&&pickDue())ui.pick=true;
  loadS();render();
  if(plain&&AU)syncMe().then(function(){specFill();if(!ui.pick&&pickDue()&&!document.hidden&&!ui.sheet){ui.pick=true;render()}else if(ui.pick)render();pickSeen()},function(){});
  else pickSeen();
  if(/access_token=|error_description=|error_code=/.test(h)){authHash(h);return}
  if(/^#demo$/.test(h)){try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}ui.demoLink=true;switchTo('demo');return}
  var mj=h.match(/join=([A-Za-z0-9-]+)/),mk=h.match(/coach=([A-Za-z0-9-]+)/);
  if(mj||mk){try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
    if(mj)joinClient(mj[1]);else joinCoach(mk[1]);}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
