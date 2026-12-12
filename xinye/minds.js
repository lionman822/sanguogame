// 每个角色的经历、选择和人际关系随城中存档一同保存。
function mind(name) {
 const book = world.memories[name] ??= {ties:{},entries:[]};
 book.history ??= [];
 return book;
}
function bond(name, other) {
 return mind(name).ties[other]?.value || 0;
}
function resolvePlan(name, goal, options) {
 const book = mind(name);
 const [choice, next] = options.sort((a,b)=>b.score-a.score);
 book.plan = {day:world.day,goal,action:choice.action,reason:choice.reason,alternative:next?.action};
 return choice.id;
}
function experience(name, text) {
 const log = mind(name).history;
 if (log[0]?.text===text && log[0].day===world.day) return;
 log.unshift({day:world.day,text});
 log.length = Math.min(log.length,8);
}
const ambitions = [
 '延揽贤才，补足兵马','让新卒跟上全营进度','带好新到的乡勇','照看城中人流最密的街口',
 '巡遍四门，与周仓分头值守','及时补上关平顾不到的城楼','稳住荆州援助，摸清各方动向',
 '让城里有余粮、府里有现钱','安置流民，及时审结积案'
];
function planDuty(a, need) {
 const name=names[a.i], options=[];
 const colleagues=[8,2,1,8,5,4,0,8,7];
 const partner=colleagues[a.i], other=names[partner], trust=bond(name,other);
 for (const j of duties[a.i]) {
  if (!eligible(j) || (j===16 && (eligible(4)||eligible(5)))) continue;
  const last=a.lastDuty?.[j];
  const elapsed=world.time-(last??0);
  const gap=Math.min(25,elapsed/4)+(last===undefined?3:0);
  const priority=groups[world.policy].includes(j)?7:0;
  let score=(need[j]||0)+gap+priority+(j===specialty[a.i]?1:0);
  const reasons=[];
  if (priority) reasons.push('府里正推行「'+policyNames[world.policy]+'」');
  if (j===0) reasons.push('还有'+world.waiting+'人等着安家');
  if (j===18) reasons.push('案头还有'+world.pendingCases+'桩民案');
  if (j===17) reasons.push('有新人才可接见');
  if (j===4) reasons.push('现有乡勇'+world.soldiers+'人，北面威压为'+world.threat);
  if (j===5) reasons.push('马厩现有'+world.horses+'匹马');
  if (j===1 || j===2) reasons.push('现有屯田'+world.land+'亩，余粮'+world.grain+'石');
  if (j===3) reasons.push('府库还有'+world.money+'贯');
  if (j===6) reasons.push('眼下民心为'+world.spirit);
  if (j===8 || j===9) {
   const untrained=Math.max(0,world.soldiers-(world.training||0));
   if (j===8 && untrained) score+=Math.min(6,untrained);
   reasons.push(untrained?'还有'+untrained+'名乡勇待训':'新卒已跟上进度，按班轮换');
  }
  if (a.i===3) {
   const crowd=[fair.party.length,inf.patients.length,Math.ceil(world.waiting/5),Number(!!bureau.active)*3];
   const traffic=crowd[duties[3].indexOf(j)];
   score+=Math.min(7,traffic*2);
   if(traffic) reasons.push(({10:'商旅聚在市集',19:'医馆正有来客',20:'西门还有人等安置',21:'城中来了外客'})[j]);
  }
  if (a.i===1 || a.i===2 || a.i===4 || a.i===5) {
   if (agents[partner].job===j) score-=5+trust/2;
   else if (duties[a.i].includes(agents[partner].job)) {
    reasons.push(other+'正去'+jobs[agents[partner].job][2]+'，我来分担另一处');
   }
  }
  const favor=mind(name).request;
  if (favor?.job===j && favor.until>world.time) {
   score+=5+bond(name,favor.from)/2;
   reasons.unshift(favor.from+'上回托我照应这里');
  }
  if(a.prev===j) score-=12;
  if(last===undefined) reasons.push('这趟差事还没办过');
  else if(gap>=5) reasons.push('上次办这件事已是'+Math.floor(elapsed)+'秒前');
  options.push({id:j,score,action:jobs[j][0]+' · '+jobs[j][2],reason:reasons.join('，')||jobs[j][3]});
 }
 return resolvePlan(name,ambitions[a.i],options);
}
function meetOnStreet(a,b,opening,response) {
 for (const [person,peer,line] of [[a,b,response],[b,a,opening]]) {
  const name=names[person.i], other=names[peer.i], book=mind(name);
  if (world.time-(book.ties[other]?.met??-100)<40) continue;
  remember(name,other,'街上碰面，他说「'+line+'」',1);
  book.ties[other].met=world.time;
 }
}
function askForHelp(from,to,job,detail) {
 mind(to).request={from,job,until:world.time+65};
 remember(to,from,detail,1);
}
function completeDuty(a,j) {
 const name=names[a.i],book=mind(name);
 experience(name,'在'+jobs[j][2]+'办完了「'+jobs[j][0]+'」。');
 if(book.request?.job===j && book.request.until>world.time) {
  const sender=book.request.from;
  remember(sender,name,'应我所托，办妥了'+jobs[j][0]+'。',2);
  record('托付有回音',name+'办完'+jobs[j][0]+'，给'+sender+'回了话。');
  delete book.request;
 }
 if(j===0) askForHelp('简雍','糜竺',2,'新户已安顿，托我照料田粮。');
 if(j===4) askForHelp('刘备','关羽',8,'刚募得乡勇，托我带他们到校场。');
 if(j===3 && world.waiting) askForHelp('糜竺','简雍',0,'市集有了进项，托我接引流民。');
}
function pickCompanion(host,pool) {
 const book=mind(host), options=pool.map(name=>{
  const value=bond(host,name);
  const recent=book.lastInvite===name;
  return {id:name,score:value+(recent?-5:0)+Math.random()*2,action:'邀'+name+'同席',
   reason:value>0?'还记得'+name+'上回的情分，想再聊聊。':'听闻'+name+'也在新野，想听听他的见解。'};
 });
 const result=resolvePlan(host,'结交谈得来的朋友',options);
 book.lastInvite=result;
 return result;
}
function visitStop(v) {
 const name=visitors[v.id][0],book=mind(name);
 const favorite=[14,19,14,15,10,13,11,7,20][v.id];
 const stops=[...new Set([favorite,15,10,13,19,20])].filter(n=>n!==v.node);
 return resolvePlan(name,visitors[v.id][3],stops.map(n=>{
  const personal=n===favorite,friend=n===10 && bond(name,'刘备')>0;
  return {id:n,score:(personal?5:0)+(friend?3:0)-(book.stops?.includes(n)?7:0)+Math.random()*2,
   action:'去'+streets[n],reason:personal?visitors[v.id][3]:friend?'与刘备已有交情，想去府中再叙。':'趁此行看看别处的风土人情。'};
 }));
}
function showMind(element,name) {
 const book=mind(name),plan=book.plan;
 const contacts=Object.entries(book.ties).sort((a,b)=>Math.abs(b[1].value)-Math.abs(a[1].value)).slice(0,4);
 const rows=[];
 if(plan) {
  rows.push(['心愿',plan.goal],['第'+plan.day+'日的打算',plan.action],['缘由',plan.reason]);
  if(plan.alternative) rows.push(['也曾考虑',plan.alternative]);
 }
 if(book.request?.until>world.time) rows.push(['挂心的事',book.request.from+'托我'+jobs[book.request.job][0]]);
 if(contacts.length) rows.push(['往来',contacts.map(([p,t])=>p+' '+(t.value>0?'+':'')+t.value).join('　')]);
 for(const e of book.history.slice(0,2)) rows.push(['第'+e.day+'日',e.text]);
 const key=JSON.stringify(rows);
 if(element.dataset.key===key)return;
 element.dataset.key=key;
 element.replaceChildren(...rows.map(([label,value])=>{
  const line=document.createElement('div'),title=document.createElement('b');
  title.textContent=label;
  line.append(title,document.createTextNode(value));
  return line;
 }));
}
function chooseTour(name) {
 const book=mind(name), favorite=leisureNames.indexOf(name)%3;
 const options=stalls.map((shop,i)=>{
  const friends=i===1?fair.party.filter(p=>p.seat!=null && bond(name,p.name)>0):[];
  const score=(i===favorite?2:0)+(friends.length?4:0)-(book.lastShop===i?4:0)+Math.random();
  return {id:i,score,action:'去'+shop.name,reason:friends.length?friends[0].name+'正在店中，想去叙旧。':i===favorite?'此行最惦记'+shop.goods[0]+'。':'上回已经去过别处，今日换个去处。'};
 });
 const first=resolvePlan(name,'走访新野，结识同好',options);
 return [first,options[1].id];
}
function chooseCourse() {
 const head=candidates[school.principal], book=mind(head.name);
 const demand=[world.soldiers-(world.training||0),Math.max(0,32-world.land),Math.max(0,24-world.market)];
 const options=courses.map((course,i)=>({
  id:i,action:'给'+course+'科加课',score:demand[i]+(head.focus===i?3:0)-(book.lastCourse===i?5:0)+(school.focus===i?100:0),
  reason:school.focus===i?'依学堂选定的重点授课。':['还有'+demand[0]+'名乡勇待训。','现有屯田'+world.land+'亩。','市集商业为'+world.market+'级。'][i]+(head.focus===i?'这也是我的专长。':'')
 }));
 book.lastCourse=resolvePlan(head.name,head.pitch,options);
 return book.lastCourse;
}
function planPatient(name) {
 const known=bond(name,'华佗')>0;
 const visit=resolvePlan(name,'求诊后平安返乡',[
  {id:7,action:'从东门就近赴诊',score:inf.patients.length+(known?4:0),reason:known?'上回华佗接诊，认得这条近路。':'候诊的人渐多，想早些到医馆。'},
  {id:0,action:'从西门穿城赴诊',score:1+bond(name,'刘备')/3,reason:bond(name,'刘备')?'上次刘备来看过我，沿途也想看看新野近况。':'候诊的人少，可以沿主街慢慢走。'}
 ]);
 return visit;
}
function chooseEnvoyGate(kind) {
 const name=missions[kind][0], book=mind(name);
 const choices=[kind===0?9:0,7].map((gate,i)=>({
  id:gate,score:(i===0?2:0)-(book.gate===gate?3:0)+(gate===7&&bond(name,'孙乾')>1?2:0),
  action:'从'+streets[gate]+'进城',reason:gate===7&&bond(name,'孙乾')>1?'与孙乾熟识，取近道去馆驿。':book.gate!==undefined?'这趟重新权衡了进城的路程。':'沿来时的官道入城。'
 }));
 book.gate=resolvePlan(name,missions[kind][1],choices);
 return book.gate;
}
function residentWork(id) {
 const [name,,,,specialty]=visitors[id];
 const goals={grain:'补充存粮',money:'筹措府钱',aid:'联络襄阳',spirit:'走访新户',training:'协助教学',watch:'协助巡城'};
 const needs={grain:world.grain<world.people, money:world.money<35,aid:world.aid<45,spirit:world.spirit<70,training:world.training<world.soldiers,watch:world.watch<8};
 const book=mind(name);
 const options=[...new Set([specialty,'grain','spirit'])].map(stat=>({
  id:stat,action:goals[stat],
  score:(stat===specialty?5:0)+(needs[stat]?7:0)-(book.lastTask===stat?2:0),
  reason:needs[stat]?'城中急需人手'+goals[stat]+'。':'用自己的'+visitors[id][1]+'专长为新野出力。'
 }));
 const job=resolvePlan(name,characterIdeals[name][0],options);
 book.lastTask=job;
 experience(name,'今日留城'+goals[job]+'。');
 return job;
}
function medicalDay() {
 const queue=inf.patients.filter(p=>p.stage==='候诊');
 const familiar=queue.find(p=>bond('华佗',p.name)>0);
 const choice=resolvePlan('华佗','让城里和远道而来的病家都能及时就诊',[
  {id:'clinic',action:'为本城病家出诊',score:g.sick,reason:'还有'+g.sick+'人等候诊治。'},
  {id:'queue',action:'给医馆增开诊席',score:queue.length*3+(familiar?2:0),reason:familiar?familiar.name+'回来复诊，今日多开一席。':'馆内有'+queue.length+'位客人候诊。'}
 ]);
 if(choice==='queue' && queue.length) queue[0].wait+=7;
 treat();
}
