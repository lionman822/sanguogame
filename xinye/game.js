'use strict';
const walkingSpeedFactor = 0.5;
const $=id=>document.getElementById(id);
const names=['刘备','关羽','张飞','赵云','关平','周仓','孙乾','糜竺','简雍'];
const roles=['主公 · 招兵买马、招贤纳士','将军 · 练兵','将军 · 练兵','巡将 · 城内巡逻','守将 · 城楼巡防','守将 · 城楼巡防','使臣 · 外交','治事 · 商业农业','情报主事 · 内政、审案'];
const points=[[7,57],[27,57],[40,57],[49,57],[59,57],[68,57],[82,57],[94,57],[49,30],[49,18],[33,30],[60,30],[77,30],[59,51],[73,51],[26,72],[40,71],[40,81],[68,81],[77,69],[86,78],[7,70]];
const edges=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[3,8],[8,9],[8,10],[8,11],[11,12],[4,13],[5,14],[2,16],[16,15],[16,17],[17,18],[5,18],[6,19],[19,20],[0,21]];
// 城墙单独成环，楼间通道贴合底图上的城垣。
const wallStart=points.length;
points.push([5.6,49],[15.5,11],[49,8.6],[83.4,11],[94.5,49],[98,77],[79,84],[43,88],[25,86],[2.6,77]);
const wallEdges=points.slice(wallStart).map((_,i,nodes)=>[wallStart+i,wallStart+(i+1)%nodes.length]);
const jobs=[
 ['接引流民',0,'西门','城门外还有人等着落户，先去问问有几口人。','新来的乡亲先领米，再到县衙入籍。','我去找空屋，今晚得让他们有个落脚处。'],
 ['开荒屯田',21,'西郊田垄','趁着墒情好，带几户人把西郊的荒田翻出来。','西郊那片田能引水，开春就可下种。','我记下田亩，给新落户的人家留一份。'],
 ['照料田粮',14,'粮仓','得盘盘仓里的粮，给乡亲们留足口粮。','城里添了人口，仓里的口粮要跟上。','我叫人把新收的谷子晒干入仓。'],
 ['招徕商旅',15,'市集','去市上看看，商队若肯常来，城里才有活钱。','今天布商到了，粮铺也开了门。','我去问问车脚价，别让运费吃了商利。'],
 ['招募乡勇',11,'军营','北边风声紧，募兵的钱粮须先备齐。','愿意从军的乡勇到了营门口。','先记姓名，留够各家耕田的人手。'],
 ['购置军马',19,'馆驿','驿中有马商歇脚，去看看军马和草料。','驿里来了马商，可拿府钱购一匹良马。','我去备草料，再请人查验马齿。'],
 ['抚恤百姓',13,'县衙','听听街坊的难处，缺衣少食的先照料。','东街几户人家刚住下，最愁柴米。','我去县衙登记，把今天的口粮送去。'],
 ['联络刘表',7,'东门','往襄阳的使车快走了，得把城中实情报与刘荆州。','给刘荆州的书信写好了，援粮就盼这趟使车。','路引交给我，趁天亮送出东门。']
];
jobs.push(
 ['操练乡勇',12,'校场','今日带新卒到校场合练。','今日点名已齐，可以开练。','我来带下一队。'],
 ['整训营伍',11,'军营','先去营中点卯，再与校场交接。','这一班已整队，下一班何时轮换？','等校场腾空就接班。'],
 ['巡察街市',15,'市集','开市了，去看看街口车马可还通畅。','摊前车多人多，请给行人留出路。','好，我去照看街口。'],
 ...[[22,'西门城楼'],[24,'北门城楼'],[26,'东门城楼'],[29,'南门城楼']].map(([node,gate])=>['巡视城防',node,gate,'该去'+gate+'交接巡更了。',gate+'的轮值名册可已交清？','已交清，下一班准时来。']),
 ['核对户籍',13,'县衙','核对新野户册，好安排下一批流民。','这几户都登记好了。','我把副册留在县衙。']
);
jobs.push(['筹备军资',10,'刘备府','先核对钱粮，等军资备齐再招兵买马。','军中还需筹备钱粮。','待府库充足便可动身。']);
const scholars=[
 {name:'杜禾',trade:'农师',work:'指导乡民选种，每日多收三石粮。',grain:3},
 {name:'许衡之',trade:'市吏',work:'清点商税，每日多入三贯钱。',money:3},
 {name:'秦穗',trade:'仓吏',work:'修整谷仓，每日省下两石粮。',grain:2}
];
const cases=[
 ['田界之争','两户争执田埂归属。','核对田契与旧界石，依原界复立界标。'],
 ['商铺短秤','买粮百姓称所得不足。','以官斗复量，令粮铺补足所欠。'],
 ['重复征粮','一户呈上两张同日粮票。','比对仓册，退还重复征收的口粮。']
];
jobs.push(
 ['招贤纳士',10,'刘备府','有贤才来投，且听听他能为新野做些什么。','府中有客求见，我要亲自问才。','我来引路，请客入府。'],
 ['审理民案',13,'县衙','县衙收了新状，须听双方陈词，再查凭据。','这桩争执，可有契书或证人？','我去请当事人到堂。']
);
jobs.push(...[[8,'南北主街'],[4,'东西主街'],[19,'馆驿街口']].map(([node,place])=>
 ['巡察街巷',node,place,'去'+place+'巡看街情。','今日街上可有什么事？','已查问沿街商户，街上平安。']
));
const duties=[[4,5,16,17],[8,9],[9,8],[10,19,20,21],[11,12,13,14],[13,14,11,12],[7],[1,2,3],[0,6,15,18]];
const specialty=duties.map(list=>list[0]);
const policyNames=['均衡','安民','屯田','通商','整军'];
const groups=[[],[0,6],[1,2],[3],[4,5]];
const world={hired:0,pendingCases:1,closedCases:0,time:0,day:1,people:80,waiting:16,land:8,grain:110,money:105,market:5,spirit:60,soldiers:12,horses:3,aid:40,threat:24,settled:0,won:false,policy:0};
const starts=[2,3,11,3,22,26,7,15,4];
const agents=starts.map((p,i)=>({i,node:p,x:points[p][0],y:points[p][1],route:[],job:-1,hold:0,cool:0,work:0,prev:-1}));
let feed=[],selected=0,paused=false,speed=1,speech=null,nextDay=48,lastSave=0;
try{const s=JSON.parse(localStorage.getItem('xinye-world-v1'));if(s&&s.agents?.length===9){Object.assign(world,s.world);s.agents.forEach((a,i)=>Object.assign(agents[i],a));feed=s.feed;nextDay=s.nextDay}}catch{}
// 旧存档中的地面巡更路线与新城墙坐标不相通。
if(!world.patrolRevision){
 for(const i of [3,4,5]){
  const node=starts[i], [x,y]=points[node];
  Object.assign(agents[i],{node,x,y,route:[],prev:-1,job:-1,hold:0,work:0});
 }
 world.patrolRevision=1;
}
const visitors=[
 ['黄承彦','工巧','论事','若修一架水车，西郊旱田也能引水。','grain'],
 ['伊籍','辞令','论事','襄阳来信，措辞还可再斟酌。','aid'],
 ['庞德公','耕读','邀游','且去田边走走，听听耕者怎么说。','grain'],
 ['庞统','筹策','论事','先问新野最缺什么，再谈办法。','money'],
 ['徐庶','谋略','论事','今日看城，愿与使君推演一番。','training'],
 ['马良','民政','邀游','我想亲眼看看新落户的人家。','spirit'],
 ['马谡','军议','论事','不如在图上比一比两种驻军办法。','training'],
 ['霍峻','守城','邀游','劳使君带路，我想看看城门轮值。','watch'],
 ['华佗','医术','助诊','先替病家安顿歇处，再说去留。','clinic']
];
const medicine=8;
world.guests??={next:world.time+6,order:[],friend:Array(9).fill(0),joined:[],visit:null,sick:4,cured:0};
const g=world.guests;
jobs.push(['拜访来客',10,'会面处','城中有客来访，当亲自去见。','我正去拜会城里的客人。','愿使君此行得遇良才。']);
const meetingJob=jobs.length-1;
const missions=[
 ['曹魏间谍','军营外有人反复打听守备名册。'],
 ['东吴探子','江东来客在市集打听荆州商道。'],
 ['刘表来使','刘荆州遣我送来援粮，望新野安民守境。'],
 ['刘璋来使','益州遣我来问候玄德公，愿互通商旅。'],
 ['张鲁来使','汉中托我送来书信，询问沿途粮价。'],
 ['马腾来使','西凉马商愿随使团来新野议价。']
];
const bureauJob=jobs.length;
jobs.push(
 ['核验情报',13,'县衙','先核对来报与门籍，再签发差令。','门上可曾递来新的记录？','请县衙核验。'],
 ['奉令缉拿',7,'东门','简雍已核实身份，去东门接应。','我领了县衙的差令。','城门有人接应。'],
 ['接待来使',19,'馆驿','有使团入城，须当面收书回礼。','使者远道而来，请至馆驿叙话。','我已备好客席。'],
 ['返回城楼',26,'城楼','差事已毕，该回城楼交班了。','城内事务已经交接。','我回楼上巡更。']
);
const bureauRoads=[...edges,...wallEdges,[7,26],[0,22],[9,24],[17,29]];
world.bureau??={next:world.time+12,bag:[],active:null,captures:0,reports:0,receptions:0,last:'暂无新报'};
const bureau=world.bureau;
function dispatch(i,job,dest){
 const a=agents[i],first=a.route.slice(0,1);
 a.route=first.concat(path(first[0]??a.node,dest,bureauRoads));
 a.job=job;a.work=2;
 resolvePlan(names[i],ambitions[i],[{action:jobs[job][0],reason:jobs[job][3]}]);
}
const houses=['曹操','东吴','刘表','刘璋','张鲁','马腾'];
const exchanges=['','商船靠岸，获商税','荆州发来粮车，获粮','蜀商来市，获府钱','汉中互市，获粮','西凉交马，获军马'];
const contacts=[
 ['北面商路','守备评估','边境动向'],
 ['江船往来','渡口商税','江东来客'],
 ['援粮安排','粮车装载','襄阳书信'],
 ['蜀锦行情','来商货单','益州关市'],
 ['汉中粮价','粮市余量','商队行程'],
 ['马市行情','可售军马','运马行程']
];
const fieldJob=jobs.length;
houses.forEach((name,i)=>{
 const post=i===0?'县衙':i===5?'西门':'东门';
 jobs.push([i===0?'研判曹情':'通使'+name,i===0?13:i===5?0:7,post,
 i===0?'去县衙同简雍核对北面军情。':'持书拜访'+name+'，商议往来，也问问当地近况。',
 i===0?'北面有何新报？':'我正为两地通使准备回书。','请把新消息记入使簿。']);
});
world.diplomacy??=houses.map((_,i)=>({ties:[0,24,world.aid,30,26,20][i],last:-1000,notes:[],count:0}));
const desks=world.diplomacy;
function chooseEmbassy(a){
 const rank=i=>Math.min(160,world.time-desks[i].last)+(i===0?12:(100-desks[i].ties)*.5)+(i===2&&world.aid<55?20:0);
 const options=houses.map((house,i)=>({
  id:i,action:jobs[fieldJob+i][0],score:rank(i)+bond('孙乾',house),
  reason:i===0?'核对北面消息，当前威压为'+world.threat+'。':house+'一方交情为'+desks[i].ties+'，'+(desks[i].count?'已收到过'+desks[i].count+'次消息。':'尚未收到消息。')
 }));
 const i=resolvePlan('孙乾',ambitions[6],options);
 a.job=fieldJob+i;a.route=path(a.node,jobs[a.job][1]);a.work=i===0?4:8;
}
function reportToDesk(i,source,extra=''){
 const d=desks[i],topic=d.count%3;
 const amount=i===5?1+Math.floor(d.ties/75):2+Math.floor(d.ties/16);
 const localDefence=world.soldiers+world.horses*2+(world.training||0)+(world.watch||0);
 const reports=[
 ['北境压力为'+world.threat+'。','新野守备为'+localDefence+'，北境压力为'+world.threat+'。','下一次北境军备检验在第'+(world.day+3-world.day%3)+'日。'],
 ['江商愿以船队通市。','本次通商可收税'+amount+'贯。','江东关系为'+d.ties+'，互市须达55。'],
 ['襄阳信任为'+world.aid+'，援助门槛为55。','荆州常例援助为二十二石粮、十二贯钱。','襄阳使书已登记；当前信任为'+world.aid+'。'],
 ['益州商队愿以蜀锦通市。','本次蜀商入市可纳'+amount+'贯。','益州关系为'+d.ties+'，互市须达55。'],
 ['汉中商队愿以粮易货。','本次议得粮额为'+amount+'石。','汉中关系为'+d.ties+'，互市须达55。'],
 ['西凉马市愿向新野供马。','本次可交军马'+amount+'匹。','西凉关系为'+d.ties+'，交马须达55。']
 ];
 const note={day:world.day,source,topic:contacts[i][topic],text:reports[i][topic]+extra};
 d.notes=[note,...d.notes].slice(0,6);d.count++;return note;
}
function diplomacyContact(i,source){
 const d=desks[i];d.last=world.time;
 if(i){d.ties=Math.min(100,d.ties+(source==='馆驿会谈'?7:5));if(i===2)world.aid=Math.min(100,world.aid+6)}
 let extra='';
 if(i&&d.ties>=55&&source==='出使回报'){
  const stock=['','money','grain','money','grain','horses'][i];
  const amount=i===5?1+Math.floor(d.ties/75):2+Math.floor(d.ties/16);
  world[stock]+=amount;extra=exchanges[i]+amount+(['','贯','石','贯','石','匹'][i])+'。';
 }
 const n=reportToDesk(i,source,extra);
 remember('孙乾',houses[i],n.text,i?1:0);
 record('孙乾 · '+houses[i]+(i?'通使':'情报'),n.text);
}

function bulletin(title,msg){
 bureau.last=msg;record(title,msg);
}
function closeMission(){
 bureau.active=null;bureau.next=world.time+20+Math.random()*25;
}
function bureauTick(dt){
 let m=bureau.active;
 if(!m){
  if(world.time<bureau.next)return;
  if(!bureau.bag.length)bureau.bag=[0,1,2,3,4,5];
  const kind=bureau.bag.splice(Math.floor(Math.random()*bureau.bag.length),1)[0];
  const node=chooseEnvoyGate(kind);
  m=bureau.active={kind,node,x:points[node][0],y:points[node][1],route:path(node,kind===0?11:kind===1?15:19),phase:'入城',guard:null};
  bulletin('城门来报',kind<2?'门吏记录了一名外乡来客。':missions[kind][0]+'持节入城。');
 }
 if(m.route.length){
  const next=m.route[0],[x,y]=points[next],dx=x-m.x,dy=y-m.y,d=Math.hypot(dx,dy*.5625),step=dt*3 * walkingSpeedFactor;
  if(step<d){m.x+=dx*step/d;m.y+=dy*step/d;return}
  m.node=m.route.shift();m.x=x;m.y=y;return;
 }
 if(m.phase==='入城'){
  m.phase=m.kind<2?'待核线索':'等候接见';
  bulletin('城中来报',missions[m.kind][1]);
  if(m.kind<2)dispatch(8,bureauJob,13);
  else dispatch(6,bureauJob+2,19);
 }else if(m.phase==='离城')closeMission();
}
function finishMissionTask(a){
 const m=bureau.active;
 if(a.job===bureauJob+3){choose(a);return}
 if(a.job===bureauJob&&m){
  bureau.reports++;reportToDesk(m.kind,"简雍核报",missions[m.kind][1]);
  if(m.kind===0){
   remember('简雍',missions[0][0],'核验过来客身份。',-2);
   m.phase='东门截查';m.route=path(m.node,7);m.guard=4+bureau.captures%2;
   dispatch(m.guard,bureauJob+1,7);
   bulletin('简雍签发缉令','案牍与门籍相符，确认为曹魏间谍。'+names[m.guard]+'奉令下城楼，赴东门缉拿。');
  }else{
   remember('简雍',missions[1][0],'已查明来意。',-1);
   remember(missions[1][0],'简雍','入城后受到盘问。',-1);
   bulletin('简雍呈报','查明是东吴探子，已将动向呈报刘备。');m.phase='离城';m.route=path(m.node,0);
  }
 }else if(a.job===bureauJob+1&&m){
  if(m.node!==7||m.route.length){a.work=.5;return}
  remember(missions[0][0],names[a.i],'此行被带至县衙。',-2);
  remember(names[a.i],'简雍','依照县衙来信办完差事。',2);
  bureau.captures++;world.watch=Math.min(12,(world.watch||0)+2);
  bulletin(names[a.i]+'缉获魏谍',names[a.i]+'在东门拿获曹魏间谍，移交简雍。');
  closeMission();dispatch(a.i,bureauJob+3,26);return;
 }else if(a.job===bureauJob+2&&m){
  remember(missions[m.kind][0],'孙乾','上次在馆驿与我交换使书。',2);
  remember('孙乾',missions[m.kind][0],missions[m.kind][1],2);
  diplomacyContact(m.kind,"馆驿会谈");bureau.receptions++;const effects=['荆州赠粮六石。','益州商队入市，府库收入四贯。','交换粮价行情，商业提升一级。','议定马匹交接，军马增加一匹。'];
  if(m.kind===2)world.grain+=6;if(m.kind===3)world.money+=4;if(m.kind===4)world.market++;if(m.kind===5)world.horses++;
  bulletin('孙乾接待'+missions[m.kind][0],missions[m.kind][1]+effects[m.kind-2]);m.phase='离城';m.route=path(m.node,0);
 }
 choose(a);
}

const patientNames=['司马徽','宋忠','石韬','孟建','崔州平','王粲','繁钦','韩嵩'];
world.infirmary??={next:world.time+4,patients:[],bag:[],total:0,fame:70,friends:{},recent:[]};
const inf=world.infirmary;
const bedsideJob=jobs.length;
jobs.push(['医馆探病',20,'医馆','去看看求医的远客，问问住处可安顿好了。','远来辛苦，且安心休养。','多谢使君挂怀。']);
function bedside(){
 const p=inf.patients.find(p=>p.stage==='候诊'&&!p.met);
 if(!p||!g.joined.includes(medicine)||[meetingJob,bedsideJob].includes(agents[0].job))return false;
 p.reserved=true;dispatch(0,bedsideJob,20);return true;
}
function finishBedside(){
 const p=inf.patients.find(p=>p.reserved);
 if(p){p.met=true;p.reserved=false;inf.friends[p.name]=(inf.friends[p.name]||0)+1;
 remember(p.name,'刘备','我在医馆候诊时，他特意来看我。',5);
 record('刘备探望'+p.name,'刘备：「旅舍可还住得惯？」 '+p.name+'：「承蒙相顾，待身子好些，再来府中叙话。」')}
 choose(agents[0]);
}
function clinicTick(dt){
 if(world.time>=inf.next&&inf.patients.length<4){
  if(!inf.bag.length)inf.bag=patientNames.slice();
  const choices=inf.bag.filter(n=>!inf.patients.some(p=>p.name===n));
  if(choices.length){
   const name=choices[Math.floor(Math.random()*choices.length)];
   inf.bag.splice(inf.bag.indexOf(name),1);
   const gate=planPatient(name);
   inf.patients.push({name,stage:'赴医馆',gate,node:gate,x:points[gate][0],y:points[gate][1],route:path(gate,20),wait:0});
   record(name+'慕名来诊','闻新野医馆声名，特来求诊。');
   inf.next=world.time+30-inf.fame*.16+Math.random()*9;
  }
 }
 const doctor=g.joined.includes(medicine)?'华佗':'坐堂医者';
 let occupied=false;
 for(const p of [...inf.patients]){
  if(p.route.length){
   const n=p.route[0],[x,y]=points[n],dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy*.5625),step=dt*3 * walkingSpeedFactor;
   if(step<d){p.x+=dx*step/d;p.y+=dy*step/d;continue}
   p.x=x;p.y=y;p.node=n;p.route.shift();if(p.route.length)continue;
   if(p.stage==='辞行'){inf.patients.splice(inf.patients.indexOf(p),1);continue}
   p.stage='候诊';p.wait=0;
  }
  if(p.stage!=='候诊'||occupied)continue;
  occupied=true;p.wait+=dt;
  if(p.wait>=8&&doctor==='华佗'&&!p.met&&!p.reserved&&agents[0].job!==bedsideJob&&Math.random()<dt*.12)bedside();
  if(p.wait<(doctor==='华佗'?17:23)||p.reserved)continue;
  inf.total++;inf.fame=Math.min(100,inf.fame+1);
  const note='第'+world.day+'日，'+doctor+'为'+p.name+'看诊。';
  inf.recent=[note,...inf.recent].slice(0,4);record('医馆诊簿',note);
  remember(p.name,doctor,'在新野医馆为我看诊。',2);
  if(doctor==='华佗')remember(doctor,p.name,'来医馆看过诊。',1);
  p.stage='辞行';p.route=path(20,p.gate);
 }
}

const stalls=[
 {name:'市集',node:15,goods:['蜀锦','竹简','漆盒','陶盏','竹编','青梅','帛书','铜镜']},
 {name:'酒肆',node:points.length,goods:['新酿米酒','桂花酒','青梅酒','温黄酒']},
 {name:'食肆',node:points.length+1,goods:['汉水鱼羹','鲜笋蒸饼','栗米饭','煎豆腐']}
];
points.push([48,79],[61,79]);edges.push([17,stalls[1].node],[stalls[1].node,stalls[2].node],[stalls[2].node,18]);
const leisureNames=['阮瑀','应玚','刘桢','徐干','陈琳','邯郸淳','杨修','路粹'];
world.fair??={next:world.time+8,party:[],visits:[0,0,0],latest:[],income:0};
const fair=world.fair;
const wineRoom=world.wineRoom??={round:0,tableTalk:[[],[],[],[]],intro:false};
const tableNames=['临窗','灯下','屏风旁','后堂'];
function drinkers(table){return fair.party.filter(p=>p.seat===table)}
function wineLine(table,name,line){
 const lines=wineRoom.tableTalk[table];
 lines.push({name,line});if(lines.length>5)lines.shift();
}
const keeper=world.keeper??={stage:'door',cash:8,trust:0,table:null,due:0,story:'徐庶掀开酒帘，朝窗边看了一眼。「掌柜，还有清静座位么？」',petition:'',councilAt:null,opened:false};
const hosting=()=>['seated','declined','alone','paired'].includes(keeper.stage);
function hostActions(){
 switch(keeper.stage){
 case 'door':return [['seat','替徐庶留一席']];
 case 'seated':return [['quiet','温一壶酒，让客人独饮'],['invite','邀孙乾同席 · 掌柜出二贯']];
 case 'declined':return [['quiet','给他留会儿清静']];
 case 'alone':return world.time>=keeper.due?[['listen','添酒，听听他的打算']]:[];
 case 'paired':return [['listen','听二人谈新野学堂']];
 case 'letter':return [['send','替徐庶往刘备府递话'],['pass','让徐庶自行揭榜']];
 default:return [];
 }
}
function hostAct(action){
 if(!hostActions().some(([key])=>key===action))return;
 const k=keeper;
 if(action==='seat'){
  const i=tableNames.findIndex((_,i)=>!drinkers(i).length);
  if(i<0){k.story='眼下满座，徐庶愿在柜前等一会儿。待客人结账后再为他留座。';return}
  k.table=i;k.stage='seated';k.story='徐庶在'+tableNames[i]+'落座，解下行囊。「赶了半日路，容我先歇歇。」';k.ready=world.time+5;
 }else if(action==='invite'){
  if(world.time<k.ready||k.cash<2){k.stage='declined';k.story='徐庶摆摆手：「掌柜好意心领了。今日脚乏，先让我一个人坐坐吧。」'}
  else{k.cash-=2;k.trust++;k.stage='paired';k.story='孙乾拱手落座：「流民刚到，先生会先教哪一课？」徐庶用筷子在桌上划出三方田：「先教丈量。田分得明白，人才愿意留下。」';remember('徐庶','孙乾','掌柜做东，我们在酒肆谈过怎样教新来的农户丈量土地。',3)}
 }else if(action==='quiet'){k.stage='alone';k.trust++;k.due=world.time+4;k.story='徐庶捧着温酒，慢慢翻开一卷竹简。你替他挡下一拨劝酒的客人。'}
 else if(action==='listen'){k.stage='letter';k.story=school.principal===null?'徐庶结过酒钱，指着学堂榜文：「军事、农事、商事，我想试着合在一堂教。掌柜可愿代我通个消息？」':'徐庶结过酒钱：「听说学堂已有主持。我愿去讲一堂屯田课，烦掌柜通个消息。」';k.cash++;k.table=null}
 else if(action==='send'||action==='pass'){k.stage='waiting';k.due=world.day+1;k.sent=action==='send';k.story=k.sent?'你把徐庶的话写在纸上，托人送入刘备府。明日到柜前听回音。':'徐庶收好行囊，自去学堂拜访，约定明日回来向你道谢。'}
 if(action==='quiet')remember('徐庶','掌柜','替我挡下劝酒的客人，让我安心歇脚。',2);
 if(k.stage==='paired')remember('徐庶','掌柜','出酒钱引见了孙乾。',3);
 if(action==='send')remember('徐庶','掌柜','愿替我向刘备递话。',2);
 if(hosting())resolvePlan('徐庶','考察新野学堂',[{action:k.stage==='paired'?'与孙乾谈办学':'在酒肆歇脚',reason:k.story}]);
 record('掌柜手记',k.story);save();
}
function keeperTick(){
 const k=keeper;
 if(k.stage==='waiting'&&world.day>=k.due){
  k.stage='done';
  if(k.sent&&school.principal===null){if(!school.applicants.includes(1))school.applicants.push(1);appoint(1);k.story='府中送来回帖。刘备听罢徐庶论学，已请他主持新野学堂。徐庶回店说：「开课那日，掌柜也来坐第一排。」'}
  else{k.story=k.sent?'府中回帖，学堂请徐庶为学生讲授屯田。徐庶特来谢你引见。':'徐庶带来学堂的消息：「承蒙掌柜照顾，昨日已与学中诸君见面。」';if(k.sent)school.progress[1]++}
  record('酒肆 · 徐庶回访',k.story);save();
 }
 if(council.stage==='待裁决'){
  k.councilAt??=world.time+30;
  if(world.time>=k.councilAt){const needCare=(g.sick||0)+(k.petition==='药具'?4:0);const needMount=Math.max(0,5-world.horses)+(k.petition==='军马'?4:0);resolveCouncil(needCare>=needMount?'药具':'军马')}
 }
}
function sit(p){
 let table=tableNames.findIndex((_,i)=>drinkers(i).length===0&&!(hosting()&&keeper.table===i));
 const host=fair.party.find(h=>Number.isInteger(h.seat)&&h.invites===p.name);
 if(host){table=host.seat;host.invites='';host.wait=40;}
 if(table<0)return;
 if(!host)wineRoom.tableTalk[table]=[];
 keeper.cash++;p.seat=table;p.wine=stalls[1].goods[Math.floor(Math.random()*4)];p.wait=host?40:65;
 if(host){
  const previous=world.memories[p.name]?.ties[host.name];
  wineLine(table,host.name,'给你留着座呢，来，同饮一盏。');
  wineLine(table,p.name,previous?'上回同席的情分我还记得，今日又来叨扰了。':'多谢相邀。今日城中有什么消息？');
  remember(p.name,host.name,'在'+tableNames[table]+'席为我留座，邀我共饮。',2);remember(host.name,p.name,'应我的邀请到酒肆相聚。',1);
  host.nextTalk=world.time+3;
 }else wineLine(table,p.name,'来一盏'+p.wine+'，让我临席小坐。');
}
function inviteToDrink(host){
 const pool=leisureNames.filter(n=>!fair.party.some(p=>p.name===n));
 if(!pool.length)return;
 const name=pickCompanion(host.name,pool),gate=7;
 resolvePlan(name,'赴友人之约',[{action:'与'+host.name+'同饮',reason:bond(name,host.name)>0?'老友捎信，想起上次同饮。':'收到酒肆送来的口信。'}]);
 host.invites=name;host.asked=true;host.wait=95;
 fair.party.push({name,gate,node:gate,x:points[gate][0],y:points[gate][1],tour:[1],route:path(gate,stalls[1].node),wait:4,line:''});
 wineLine(host.seat,host.name,'烦请传个口信，邀'+name+'过来吃酒。');
}
const reliefJob=jobs.length;
jobs.push(['查访缺粮户',0,'西门','我要逐户问清有几家断炊，再向主公报数。','西门那几户人家可曾领粮？','先查清户数，再定发多少粮。']);
const relief=world.westRelief??={stage:'未闻',households:0,spent:0,heard:'',decisionDay:0,echo:''};
function westTalk(a,b){
 let one,two;
 if(relief.stage==='未闻'){
  one='方才过西门，一家人把最后一把粟分给孩子。旁边还有几口冷灶。';
  two='户册只能查出几人进城，查不出哪家今晚没饭。请简宪和去走一趟吧。';
  relief.stage='传闻';relief.heard=a.name+'与'+b.name+'在'+tableNames[a.seat]+'席谈起西门冷灶。';
 }else if(relief.stage==='回响'&&!relief.discussed){
  one=relief.echo;
  two=relief.spent?'这一笔府粮花在了哪几户，如今大家心里有数。':'守住了仓粮，可门外的人又挨了一夜。';
  relief.discussed=true;
 }else return false;
 wineLine(a.seat,a.name,one);wineLine(a.seat,b.name,two);
 record('酒肆 · 西门缺粮',a.name+'：「'+one+'」 '+b.name+'：「'+two+'」');return true;
}
function sendInvestigator(){
 if(relief.stage!=='传闻')return;
 relief.stage='查访';record('刘备传令','命简雍去西门逐户核实缺粮情况。');
}
function reliefTick(){
 if(relief.stage==='查访'&&agents[8].job!==reliefJob&&agents[8].job!==bureauJob)dispatch(8,reliefJob,0);
}
function reportRelief(a){
 relief.households=Math.max(3,Math.min(12,3+Math.ceil(world.waiting/4)));
 relief.stage='呈报';
 record('简雍从西门呈报','实查有'+relief.households+'户断炊。每户拨两石可足额赈济，一石可暂度眼前。');
 choose(a);
}
function decideRelief(ration){
 if(relief.stage!=='呈报'||![0,1,2].includes(ration))return;
 const cost=relief.households*ration;
 if(world.grain<cost)return;
 world.grain-=cost;world.spirit=Math.max(0,Math.min(100,world.spirit+[-4,2,5][ration]));
 remember('简雍','刘备',ration?'听取我的查访报告，给西门每户发粮'+ration+'石。':'我报上断炊户数后，他仍决定暂缓放粮。',ration===2?5:ration===1?2:-8);
 Object.assign(relief,{spent:cost,ration,decisionDay:world.day,stage:'已裁决'});
 record('刘备批复 · 西门赈粮',ration?'当日发粮'+cost+'石，'+relief.households+'户各领'+ration+'石。':'暂缓开仓，留存府粮。');
}
function reliefDawn(){
 if(relief.stage!=='已裁决'||world.day<=relief.decisionDay)return;
 relief.stage='回响';
 relief.echo=['昨夜西门的灶火没能点起来。守仓的人说，府里昨日决定暂缓放粮。',
 '昨天每户领了一石粟，今早西门有热粥，只是家家还得省着吃。',
 '昨日发下的'+relief.spent+'石粮都到了。今早我又过西门，'+relief.households+'户人家的灶都生了火。'][relief.ration];
 record('次日酒肆 · 西门回音',relief.echo);
}

function talkPolitics(a,b){if(westTalk(a,b))return;
 const d=world.diplomacy;
 const topics=[
 ['北境军情','曹军威压已到'+world.threat+'，新野有乡勇'+world.soldiers+'人。若再征人，田里谁来收粮？','如今有屯田'+world.land+'亩。我看应当轮番练兵，让农户赶得上农时。'],
 ['荆襄局势','襄阳的信任如今是'+world.aid+'。借刘表之力守城，这份交情能只靠书信吗？','两地相依，总得互通有无。下次荆州粮车来时，不妨让使者也看看流民的安置。'],
 ['江东往来','孙乾使簿上，与江东的关系到了'+d[1].ties+'。有人担心开商路会走漏消息。','我倒愿商船照走。货单交给市吏，疑情交给简雍，何必让商户一道受累？'],
 ['新野民生','城外还有'+world.waiting+'人等着入籍。先开仓，还是先派人核对户册？','仓里有'+world.grain+'石粮。先给赶路的人一顿饭，明早再登记也来得及。']
 ];
 const t=topics[wineRoom.round++%topics.length];
 if(a.lastTopic!==b.name){
  a.lastTopic=b.name;
  remember(a.name,b.name,'同席谈过'+t[0]+'。',1);
  remember(b.name,a.name,'邀我同席谈'+t[0]+'。',1);
 }
 wineLine(a.seat,a.name,t[1]);wineLine(a.seat,b.name,t[2]);
 wineLine(a.seat,a.name,'说到治城，我的主张是：'+characterIdeals[a.name][0]);
 record('酒肆清谈 · '+t[0],a.name+'：「'+t[1]+'」 '+b.name+'：「'+t[2]+'」');
}
function wineTick(){
 if(!wineRoom.intro){
  wineRoom.intro=true;
  const node=stalls[1].node,free=leisureNames.filter(n=>!fair.party.some(p=>p.name===n));
  for(const name of free.slice(0,2)){
   resolvePlan(name,characterIdeals[name][0],[{action:'到酒肆小坐',reason:'听说新野酒好，来尝一盏。'}]);
   const p={name,gate:7,node,x:points[node][0],y:points[node][1],tour:[1],route:[],wait:4,line:''};fair.party.push(p);sit(p);
  }
  const host=drinkers(1)[0];if(host)inviteToDrink(host);
 }
 for(let i=0;i<4;i++){
  const seats=drinkers(i),host=seats[0];if(!host)continue;
  if(seats.length===2&&world.time>=(host.nextTalk??0)){talkPolitics(host,seats[1]);host.nextTalk=world.time+12}
  if(seats.length===1&&!host.asked&&!host.invites&&host.wait<38&&fair.party.length<4)inviteToDrink(host);
 }
}

function fairTick(dt){wineTick();
 if(world.time>=fair.next&&fair.party.length<3){
  const pool=leisureNames.filter(n=>!fair.party.some(p=>p.name===n));
  const name=pool[Math.floor(Math.random()*pool.length)],tour=chooseTour(name),first=tour[0];
  const gate=Math.random()<.5?7:0;
  fair.party.push({name,gate,node:gate,x:points[gate][0],y:points[gate][1],tour,route:path(gate,stalls[first].node),wait:4,line:''});
  record(name+'游新野','听闻'+stalls[first].name+'有名，特地进城一访。');
  fair.next=world.time+Math.max(15,34-world.market*.2)+Math.random()*9;
 }
 for(const p of [...fair.party]){
  if(p.route.length){
   const n=p.route[0],[x,y]=points[n],dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy*.5625),step=dt*3 * walkingSpeedFactor;
   if(step<d){p.x+=dx*step/d;p.y+=dy*step/d;continue}
   p.x=x;p.y=y;p.node=p.route.shift();continue;
  }
  if(!p.tour.length){fair.party.splice(fair.party.indexOf(p),1);continue}
  const k=p.tour[0],place=stalls[k];
  if(k===1&&p.seat==null)sit(p);
  if(!p.line){
   const good=place.goods[Math.floor(Math.random()*place.goods.length)];
   p.line=['这件'+good+'正合我意，劳掌柜包起来。','这盏'+good+'香气清正，再温一壶，与同席共饮。','听说店里以'+good+'闻名，今日总算尝到了。'][k];
   const message=p.name+'：「'+p.line+'」 '+['摊主：「客官收好。」','酒家：「好酒这就来。」','食店主人：「趁热再添一碗。」'][k];
   fair.latest=[place.name+' · '+message,...fair.latest].slice(0,4);
   record(place.name+' · '+p.name,message);
   mind(p.name).lastShop=k;experience(p.name,'到'+place.name+'，选了'+good+'。');
   fair.visits[k]++;world.money++;fair.income++;
  }
  p.wait-=dt;if(p.wait>0)continue;
  delete p.lastTopic;delete p.seat;delete p.invites;delete p.asked;delete p.nextTalk;p.tour.shift();p.wait=5;p.line='';p.route=path(p.node,p.tour.length?stalls[p.tour[0]].node:p.gate);
 }
}

const schoolNode=points.length;
points.push([28,50]);edges.push([1,schoolNode]);
const candidates=[
 {name:'陆简',pitch:'先教学生算清田亩、种粮与收成。',focus:1},
 {name:'徐庶',pitch:'兵要知粮，农要知市。我愿带三科学生一道核算军粮。',focus:0},
 {name:'沈平',pitch:'带学生到市集记一日货价，再回堂算账。',focus:2}
];
const courses=['军事','农业','商业'];
const school=world.academy??={principal:null,notice:world.time,applicants:[],walker:null,progress:[0,0,0],graduates:[0,0,0],focus:-1,lastClass:world.day};
function schoolTick(dt){
 if(school.principal!==null)return;
 if(!school.walker){
  const available=candidates.map((c,i)=>i).filter(i=>!school.applicants.includes(i)&&(i!==1||(keeper.stage==='done'&&g.visit?.id!==4)));
  if(!available.length||world.time<school.notice+4)return;
  const interest=[world.soldiers-(world.training||0),32-world.land,24-world.market];
  const id=available.sort((a,b)=>interest[candidates[b].focus]-interest[candidates[a].focus])[0];
  const c=candidates[id];
  resolvePlan(c.name,c.pitch,[{action:'赴学堂应募',reason:'榜上开设'+courses[c.focus]+'科，正合我的专长。'}]);
  const start=id===1&&g.joined.includes(4)?10:7;
  school.walker={id,x:points[start][0],y:points[start][1],route:path(start,schoolNode)};
  record('揭榜赴学堂',candidates[id].name+'读过公开招募校长的榜文，前来报名。');
 }
 const w=school.walker,n=w.route[0],[x,y]=points[n],dx=x-w.x,dy=y-w.y,d=Math.hypot(dx,dy*.5625),step=dt*3.8 * walkingSpeedFactor;
 if(step<d){w.x+=dx*step/d;w.y+=dy*step/d;return}
 w.x=x;w.y=y;w.route.shift();
 if(!w.route.length){school.applicants.push(w.id);if(w.id===1&&keeper.stage==='done'&&keeper.sent){record('孙乾举荐徐庶','孙乾送来荐书，请刘备听徐庶讲三科合教之法。');remember('徐庶','孙乾','我赴学堂应聘时，他递上荐书。',6)}record('校长应募 · '+candidates[w.id].name,candidates[w.id].pitch);school.walker=null;school.notice=world.time}
}
function appoint(id){
 if(school.principal!==null||!school.applicants.includes(id))return;
 school.principal=id;school.walker=null;school.lastClass=world.day;
 if(id===1&&!g.joined.includes(4)){g.joined.push(4);g.order=g.order.filter(i=>i!==4)}
 remember(candidates[id].name,'刘备','他将新野学堂托付给我。',5);
 record('刘备礼聘校长',candidates[id].name+'受聘主持新野学堂，军事、农业、商业三科开课。');save();
}
function schoolDay(){
 if(school.principal===null||school.lastClass>=world.day)return;
 school.lastClass=world.day;
 const emphasis=chooseCourse();
 courses.forEach((name,i)=>{
  school.progress[i]+=1+Number(i===emphasis)+Number(i===candidates[school.principal].focus);
  if(school.progress[i]<4)return;
  school.progress[i]-=4;school.graduates[i]++;
  if(i===0)world.training=Math.min(world.soldiers,(world.training||0)+2);
  if(i===1)world.land+=2;
  if(i===2)world.market++;
  record('学堂结业 · '+name,['军事生赴军营协助练兵。','农学生赴田庄督耕，新增二亩屯田。','商业生赴市集理账，商业提升一级。'][i]);
 });
}

function schoolReservesXu(){return school.principal===null&&g.visit?.id!==4}
const recruitment=world.medicalDirector??={phase:'待张榜',at:world.time,walker:null};
function directorTick(dt){
 if(recruitment.phase==='待张榜'){
  recruitment.phase='招募中';recruitment.at=world.time+6;
  record('刘备张榜招医','市集公开招募医馆馆长：愿延医者主持坐诊，照料本城百姓与远来病客。');
 }
 if(recruitment.phase==='招募中'&&world.time>=recruitment.at&&g.visit?.id!==medicine){
  const n=g.joined.includes(medicine)?19:7;
  recruitment.walker={x:points[n][0],y:points[n][1],node:n,route:path(n,20)};
  recruitment.phase='赴馆应聘';
  resolvePlan('华佗','在新野开馆授徒',[{action:'前往医馆应聘',reason:'城中尚有'+g.sick+'人待诊，榜上又在招募馆长。'}]);
  record('华佗应榜',n===7?'华佗闻讯从东门入城，赴医馆报名。':'华佗已在新野，从馆驿动身赴医馆应聘。');
 }
 const a=recruitment.walker;
 if(!a||recruitment.phase!=='赴馆应聘')return;
 const n=a.route[0],[x,y]=points[n],dx=x-a.x,dy=y-a.y,d=Math.hypot(dx,dy*.5625),step=dt*3*walkingSpeedFactor;
 if(step<d){a.x+=dx*step/d;a.y+=dy*step/d;return}
 a.x=x;a.y=y;a.node=a.route.shift();
 if(!a.route.length){recruitment.phase='待聘任';treat();record('华佗递交应聘书','我愿在新野坐堂，先问诊候，再教习医者，使乡里常有人照应。')}
}
function appointDirector(){
 if(recruitment.phase!=='待聘任')return false;
 if(!g.joined.includes(medicine)){
  if(world.money<20)return false;
  world.money-=20;g.joined.push(medicine);
 }
 recruitment.phase='已聘任';recruitment.walker=null;
 remember('华佗','刘备','他授我聘书，请我主持新野医馆。',5);
 record('刘备聘华佗为馆长','华佗接过聘书，自今日起主持新野医馆。');save();return true;
}
function guestArrival(){
 g.order=g.order.filter(i=>i!==medicine&&!g.joined.includes(i)&&!(i===4&&schoolReservesXu()));

 const available=visitors.map((_,i)=>i).filter(i=>i!==medicine&&!g.joined.includes(i)&&!(i===4&&schoolReservesXu()));
 if(!available.length)return;
 if(!g.order.length){
  g.order=available.slice();
  for(let i=g.order.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[g.order[i],g.order[k]]=[g.order[k],g.order[i]]}
 }
 const id=g.order.pop();
 resolvePlan(visitors[id][0],visitors[id][3],[{action:'到馆驿落脚',reason:'先安排行囊，再拜访城中故人。'}]);
 g.visit={id,node:7,x:points[7][0],y:points[7][1],route:path(7,id===medicine?20:19),stop:0,leave:world.time+96,meetAt:null,ready:world.time+8,method:'',line:'',until:0};
 record(visitors[id][0]+'入城',id===medicine?'华佗自东门入城，将往医馆义诊。':'来客从东门入城，准备在新野小住。');
}
function treat(){
 const count=Math.min(2,g.sick);if(!count)return;
 g.sick-=count;g.cured+=count;record('华佗看诊','有'+count+'名病患得到诊治。');
}
function meet(method){
 if(agents[0].job===bedsideJob)return false;
 const v=g.visit;if(!v||v.meetAt!==null||world.time<v.ready)return false;
 const a=agents[0];v.method=method;v.meetAt=v.route.at(-1)??v.node;
 // 先走完正行经的一段街道，再转去约定地点。
 const first=a.route.slice(0,1);
 a.route=first.concat(path(first[0]??a.node,v.meetAt));a.job=meetingJob;a.work=1;
 resolvePlan('刘备',ambitions[0],[{action:method+' · '+visitors[v.id][0],reason:'彼此交情 '+g.friend[v.id]+'，对方最愿意'+visitors[v.id][2]+'。'}]);
 return true;
}
function audience(){
 const v=g.visit;if(!v||v.meetAt===null)return;
 const [name,,interest,answer]=visitors[v.id];
 if(v.route.length||v.node!==v.meetAt){agents[0].work=.5;return}
 const invite=v.method==='延揽';
 let reply=answer;
 const threshold=joinThreshold(v.id);
 if(invite&&g.friend[v.id]>=threshold){
  if(v.id===medicine&&world.money<20){reply='开馆还需二十贯置办药具，待备齐再议。'}
  else{
   g.joined.push(v.id);remember(name,'刘备','他亲自招揽，我应允留在新野。',5);
   if(v.id===medicine){world.money-=20;reply='愿留新野，今日便挂起医馆招牌。';treat()}
   else reply='蒙使君屡次相邀，愿留新野效力。';
   v.leave=world.time+5;
  }
 }else if(invite){reply='初识尚浅，容我再看看新野。';remember(name,'刘备','相识未久便催我留下。',-1)}
 else{
  remember(name,'刘备','特意邀我'+v.method+'。',interest===v.method?2:1);
  remember('刘备',name,answer,1);
  g.friend[v.id]=Math.min(100,g.friend[v.id]+(interest===v.method?28:14));
  if(v.method==='助诊'&&v.id===medicine)treat();
 }
 const opening={论事:'请先生指点新野眼下的难事。',邀游:'今日可愿与我同游新野？',助诊:'我来照料候诊的乡亲。',延揽:v.id===medicine?'愿为先生设馆，可肯留下行医？':'可愿留下，与我共治新野？'}[v.method];
 v.line='刘备：'+opening+' '+name+'：'+reply;v.until=world.time+5;
 record('刘备会'+name,v.line);v.meetAt=null;v.stop=5;v.ready=world.time+18;choose(agents[0]);
}
function joinThreshold(id){return 65-bond(visitors[id][0],'刘备')}
function guestTick(dt){
 if(!g.visit){if(world.time>=g.next&&g.joined.length<9)guestArrival();return}
 const v=g.visit;
 if(v.meetAt===null&&world.time>=v.leave){record(visitors[v.id][0],g.joined.includes(v.id)?'已在新野安顿。':'辞行出城，相约后会。');g.visit=null;g.next=world.time+36+Math.random()*44;return}
 if(v.route.length){
  const n=v.route[0],[x,y]=points[n],dx=x-v.x,dy=y-v.y,d=Math.hypot(dx,dy*.5625),step=dt*3 * walkingSpeedFactor;
  if(step>=d){v.x=x;v.y=y;v.node=n;v.route.shift();if(!v.route.length){v.stop=6;if(v.id===medicine&&n===20)treat()}}
  else{v.x+=dx*step/d;v.y+=dy*step/d}
 }else if(v.meetAt===null&&!g.joined.includes(v.id)){
  v.stop-=dt;if(v.stop<=0){const book=mind(visitors[v.id][0]);
   book.stops=[v.node,...(book.stops||[])].slice(0,2);
   v.route=path(v.node,visitStop(v))}
 }
 if(!g.joined.includes(v.id)&&v.meetAt===null&&world.time>=v.ready+6){
  const action=g.friend[v.id]>=joinThreshold(v.id)&&(v.id!==medicine||world.money>=20)?'延揽':visitors[v.id][2];
  meet(action);
 }
}
function guestDay(){
 g.sick+=2;
 for(const id of g.joined){
  if(id===medicine){medicalDay();continue}
  const stat=id===4&&school.principal===1?'training':residentWork(id);
  world[stat]=Math.min(({aid:100,spirit:100,training:world.soldiers,watch:12})[stat]??Infinity,(world[stat]||0)+1);
 }
}

world.memories??={};
function remember(who,other,what,weight){
 const book=world.memories[who]??={ties:{},entries:[]};
 const tie=book.ties[other]??={value:0};
 tie.value=Math.max(-12,Math.min(12,tie.value+weight));
 tie.day=world.day;tie.what=what;
 book.entries.unshift({day:world.day,other,what});
 book.entries.length=Math.min(book.entries.length,12);
}
function journal(name){
 const entries=world.memories[name]?.entries||[];
 return entries.slice(0,5).map(e=>'第'+e.day+'日 · '+e.other+'：'+e.what).join('\n')||'尚无亲历记事。';
}
function personalOpinion(name,day){
 const base=eraProfile(name,day),ties=Object.entries(world.memories[name]?.ties||{});
 const scores=new Map([[base.like,3],[base.dislike,-3]]);
 for(const [person,tie] of ties)scores.set(person,(scores.get(person)||0)+tie.value);
 const sorted=[...scores].sort((a,b)=>b[1]-a[1]);
 const like=sorted[0][0],dislike=sorted.at(-1)[0];
 const reasons=ties.filter(([person])=>(like!==base.like&&person===like)||(dislike!==base.dislike&&person===dislike))
  .map(([person,t])=>'第'+t.day+'日记住了'+person+'：'+t.what);
 return {like,dislike,note:reasons.length?'本局经历改变了看法。'+reasons.join(' '):base.note};
}

function save(){try{localStorage.setItem('xinye-world-v1',JSON.stringify({world,agents,feed,nextDay}))}catch{}}
function record(title,lines){feed.unshift({day:world.day,title,lines});feed=feed.slice(0,42)}
function path(from,to,roads=edges){const q=[[from]],seen=new Set([from]);while(q.length){const r=q.shift(),n=r.at(-1);if(n===to)return r.slice(1);for(const [a,b] of roads){const m=a===n?b:b===n?a:null;if(m!==null&&!seen.has(m)){seen.add(m);q.push([...r,m])}}}return []}
function eligible(j){const w=world;if(j===17)return w.hired<scholars.length && w.day>=1+2*w.hired;
if(j===18)return w.pendingCases>0;
if(j>=8)return true;return [w.waiting>0&&w.grain>=4,w.money>=3,true,true,w.money>=7&&w.grain>=4&&w.soldiers<w.people/2,w.money>=10,w.grain>=3,true][j]}
function choose(a){const w=world,need=[Math.min(7,w.waiting/3),Math.max(0,5-w.land/9),Math.max(0,9-w.grain/13),Math.max(1,7-w.money/20),Math.max(0,(w.threat-w.soldiers)/6),Math.max(0,5-w.horses/2),Math.max(0,(85-w.spirit)/5),Math.max(0,(75-w.aid)/7)];
need[17]=12;
need[18]=10+w.pendingCases;
if(a.i===6){chooseEmbassy(a);return}
a.job=planDuty(a,need);
const onWall=a.i===4||a.i===5;
a.route=path(a.node,jobs[a.job][1],onWall?wallEdges:edges);a.work=onWall?1.5:2.5}
function perform(a){if(a.job===reliefJob){reportRelief(a);return}if(a.job===bedsideJob){finishBedside();return}if(a.job>=fieldJob){const i=a.job-fieldJob;diplomacyContact(i,i===0?"县衙研判":"出使回报");choose(a);return}if(a.job>=bureauJob){finishMissionTask(a);return}if(a.job===meetingJob){audience();return}const w=world,j=a.job;const canFinish=eligible(j);if(j===17 && eligible(j)){
 const person=scholars[w.hired++];
 record('刘备延揽'+person.name,person.name+'受聘为'+person.trade+'，'+person.work);
 }else if(j===18 && eligible(j)){
 const [title,claim,ruling]=cases[w.closedCases%cases.length];
 w.closedCases++;w.pendingCases--;w.spirit=Math.min(100,w.spirit+2);
 record('简雍断案 · '+title,claim+'简雍查明后裁定：'+ruling+' 民心增加二点。');
 }else if(j>=8){
 if(j===8||j===9)w.training=Math.min(w.soldiers,(w.training||0)+2);
 if(j>=11&&j<=14)w.watch=Math.min(12,(w.watch||0)+2);
 record(names[a.i]+' · '+jobs[j][0],jobs[j][2]+'已办毕。');
 }else if(eligible(j)){switch(j){case 0:{let n=Math.min(3,w.waiting);w.waiting-=n;w.people+=n;w.settled+=n;w.grain-=4;break}case 1:w.money-=3;w.land+=2;break;case 2:w.grain+=4+Math.floor(w.land/5);break;case 3:w.money+=7+Math.floor(w.market/5);w.market++;break;case 4:w.money-=7;w.grain-=4;w.soldiers+=3;break;case 5:w.money-=10;w.horses++;break;case 6:w.spirit=Math.min(100,w.spirit+4);w.grain-=3;break;case 7:w.aid=Math.min(100,w.aid+5);break}record(names[a.i]+' · '+jobs[j][0],['安置了新到的百姓。','新增二亩屯田。','将田粮运入公仓。','商旅成交，府库进钱。','三名乡勇入营。','购得一匹军马。','分发口粮，民心上升。','襄阳收到使书，信任增加。'][j])}if(canFinish)completeDuty(a,j);a.lastDuty??={};a.lastDuty[j]=w.time;a.prev=j;choose(a)}
const council=world.council??={stage:'待筹款',purse:0,choice:'',due:0,result:''};
function openCouncil(){
 if(council.stage!=='待筹款'||world.money<20)return;
 world.money-=20;council.purse=20;council.stage='待裁决';
 record('刘备府议事','本期拨出二十贯专款。药商和马商同时到馆驿，只来得及订下一批货。');
}
function resolveCouncil(choice){
 if(council.stage!=='待裁决'||council.purse!==20||!['药具','军马'].includes(choice))return;
 council.purse=0;council.choice=choice;council.due=world.day+2;council.stage='待交货';
 record('刘备裁决',choice==='药具'?'订下药具，马商转赴襄阳。':'订下两匹军马，药商将这一批药具售与别县。');
 remember(choice==='药具'?'简雍':'张飞','刘备',choice==='药具'?'拨专款添置药具，顾及病家。':'拨专款买马，补足营中巡骑。',3);
 save();
}
function councilDawn(){
 if(council.stage!=='待交货'||world.day<council.due)return;
 if(council.choice==='药具'){
  const treated=Math.min(6,g.sick);g.sick-=treated;g.cured+=treated;
  world.spirit=Math.min(100,world.spirit+3);
  council.result='药具送达医馆，今日加诊'+treated+'人，民心上升三点。那批军马已随商队离开。';
 }else{
  world.horses+=2;
  council.result='两匹军马已验收入营，守备增加四点。医馆本次未能增开诊席。';
 }
 council.stage='已回报';record('两日后 · 城中回报',council.result);
}
function councilVoice(i){
 return [
 '两家都等回话。钱只有一份，各位把代价也说清楚。',
 '马可添，养马的草料也要算进军账。',
 '营里只有'+world.horses+'匹马！先给我两匹，巡骑才能换班。',
 '我巡街见过候诊的乡亲。守住城门，也得让他们撑得到明日。',
 '若买下这两匹，我先问谁当值、谁接马，免得空耗草料。',
 '我刚从城楼下来。西门到北门这段，巡骑多两匹确实顶用。',
 '马商下一站是襄阳。今日放他走，这个价恐怕留不住。',
 '一批药具二十贯，两匹军马也是二十贯。这笔专款只够付一张货单。',
 '待诊册上还有'+g.sick+'人。若先买马，谁去向病家说明缘由？'
 ][i];
}
function streetLines(a,b){
 const job=jobs[a.job];
 if(council.stage==='待裁决'&&Math.random()<.35)return [councilVoice(a.i),councilVoice(b.i)];
 const replies=[
 '先说百姓会得什么实惠。你办完这趟，回来告诉我。',
 '此事我记下了。各司其职，到交班时再核一遍。',
 '好！你管这头，我把手头这件办利索。',
 '我巡街时替你留心，有异样便来告知。',
 '我去核对值守名册，免得门上漏了交代。',
 '成，我走城墙这一圈，碰见人就帮你带话。',
 '若牵涉来使，容我先问清对方的意思。',
 '且慢，先把用粮和用钱分两笔记，月底才好交账。',
 '可有人证或簿册？把经手人记清楚，往后才有据可查。'
 ];
 return [job[4],replies[b.i]];
}

function dawn(){const w=world;w.day++;councilDawn();reliefDawn();schoolDay();guestDay();
 for(const person of scholars.slice(0,w.hired)){w.grain+=person.grain||0;w.money+=person.money||0}
 w.pendingCases++;
 w.watch=Math.max(0,(w.watch||0)-4);w.waiting+=5+Math.floor(Math.random()*9);w.grain+=w.land-Math.ceil(w.people*.16+w.soldiers*.2+w.horses*.3);if(w.grain<0){w.grain=0;w.spirit=Math.max(0,w.spirit-10)}w.money+=Math.ceil(w.market/3);w.threat=Math.min(100,w.threat+5);record('南阳来客','新一批流民抵达西门。屯田收粮，城中发放口粮。');if(w.aid>=55){w.aid-=14;w.money+=12;w.grain+=22;record('刘表来援','襄阳送来二十二石粮、十二贯钱，已入府库。')}if(w.day%3===0){const ok=w.soldiers+w.horses*2+(w.training||0)+(w.watch||0)>=w.threat;if(!ok){w.money=Math.max(0,w.money-18);w.spirit=Math.max(0,w.spirit-8)}record('曹操施压',ok?'北境军备充足，曹军退去，商路得保。':'北面商路受阻，府库损失十八贯，民心下降。')}}
const goals=()=>[['收纳流民',world.settled,40,'人'],['开荒屯田',world.land,32,'亩'],['发展商业',world.market,24,'级'],['安居乐业',world.spirit,80,''],['招募乡勇',world.soldiers,36,'人'],['购置军马',world.horses,10,'匹']];
function tick(dt){world.time+=dt;openCouncil();keeperTick();reliefTick();directorTick(dt);schoolTick(dt);fairTick(dt);clinicTick(dt);bureauTick(dt);guestTick(dt);if(world.time>=nextDay){nextDay+=48;dawn()}for(const a of agents){a.cool=Math.max(0,a.cool-dt);
 if(a.hold>0){a.hold-=dt;continue}if(a.job<0)choose(a);if(!a.route.length){a.work-=dt;if(a.work<=0)perform(a);continue}const n=a.route[0],[tx,ty]=points[n],dx=tx-a.x,dy=ty-a.y,dist=Math.hypot(dx,dy*.5625),step=3.6*dt * walkingSpeedFactor;if(step>=dist){a.x=tx;a.y=ty;a.node=n;a.route.shift()}else{a.x+=dx*step/dist;a.y+=dy*step/dist}}
if(speech&&world.time>=speech.until)speech=null;if(!speech){outer:for(const a of agents)for(const b of agents){if(b.i<=a.i||a.cool||b.cool||a.job<0||b.job<0||Math.hypot(a.x-b.x,(a.y-b.y)*.5625)>4)continue;const [opening,response]=streetLines(a,b);meetOnStreet(a,b,opening,response);speech={a:a.i,b:b.i,until:world.time+4.8,one:opening,two:response};a.hold=b.hold=4.8;a.cool=b.cool=14;record(names[a.i]+' 与 '+names[b.i],names[a.i]+'：「'+opening+'」 '+names[b.i]+'：「'+response+'」');break outer;}}
if(!world.won&&goals().every(g=>g[1]>=g[2])){world.won=true;record('立足新野 · 达成','六项目标已同时完成，仍可继续经营。')}}
let focusPerson=null;
const streets=['西门','官员府区前街','市集路口','两街交会处','县衙前街','馆驿路口','东街','东门','南北主街','北门','刘备府','军营','校场','县衙','粮仓','市集','市集东街','南街','食肆外街','馆驿','医馆','西郊田垄'];
function destination(p,fallback){
 const n=p.route.at(-1)??p.node;
 return streets[n]||fallback;
}
function intentOf(type,p){
 if(type==='agent'){
  const j=jobs[p.job]||jobs[specialty[p.i]];
  if(p.job===meetingJob&&g.visit)return [names[p.i],'赴约拜访'+visitors[g.visit.id][0],'想借'+g.visit.method+'增进彼此交情。',streets[g.visit.meetAt]||'约定地点'];
  return [names[p.i],(p.hold>0?'交谈后继续':'')+j[0],j[3],j[2]];
 }
 if(type==='director')return ['华佗',recruitment.phase==='待聘任'?'等候刘备聘任':'应聘医馆馆长','见到招医榜后，愿留下主持新野诊务。','医馆'];
 if(type==='candidate')return [candidates[p.id].name,'报名应聘校长',candidates[p.id].pitch,'新野学堂'];
 if(type==='patient')return [p.name,p.stage,p.stage==='辞行'?'已看过诊，准备出城返乡。':'听说新野医馆有名，专程前来求诊。',p.stage==='辞行'?streets[p.gate]:'医馆'];
 if(type==='fair'&&Number.isInteger(p.seat))return [p.name,drinkers(p.seat).length>1?'同席议政':p.invites?'候友对饮':'独酌',p.invites?'已邀'+p.invites+'前来同饮。':'正品一盏'+p.wine+'。','酒肆 · '+tableNames[p.seat]];
 if(type==='fair'){
  const shop=stalls[p.tour[0]];
  return [p.name,shop?['赶集选货','品酒','尝招牌菜'][p.tour[0]]:'离城返程',p.line||(shop?'听闻'+shop.name+'出名，想去亲自体验。':'今日游市已尽兴。'),shop?.name||streets[p.gate]];
 }
 if(type==='envoy'){
  const leaving=p.phase==='离城',target=leaving?destination(p,'城门'):p.kind===0?(p.phase==='东门截查'?'东门':'军营'):p.kind===1?'市集':'馆驿';
  return [missionName(p),leaving?'准备离城':p.kind===0?'打听城防':p.kind===1?'探听商道':'递交使书',missions[p.kind][1],target];
 }
 const visitor=visitors[p.id],hired=g.joined.includes(p.id);
 return [visitor[0],hired?'留居新野':p.meetAt!==null?'与刘备相约'+p.method:p.id===medicine&&destination(p,'')==='医馆'?'前往义诊':'走访新野',hired?'已经接受刘备的邀请。':visitor[3],hired?'新野城内':streets[p.meetAt]||destination(p,'街市')];
}
function inspect(type,p,section){
 if(!p)return;
 focusPerson={type,p,section};
 if(type==='agent'){
  memorySelect.value=names[p.i];
  pick(p.i);
 }
 $('intentCard').scrollTop=0;
 $('intentCard').hidden=false;refreshIntent();
}
const backgrounds={
 刘备:'字玄德，涿郡涿县人。曾任平原相，后依刘表、驻新野，日后建立蜀汉。',
 关羽:'字云长，河东解县人。早年追随刘备，与张飞同为其麾下大将，曾斩颜良。',
 张飞:'字益德，涿郡人。早年与关羽一同追随刘备，以勇猛闻名。',
 赵云:'字子龙，常山真定人。曾从公孙瓒，后追随刘备，以护卫主公家眷闻名。',
 关平:'关羽之子，随父从军。《三国志》记载了父子在荆州的最后一役。',
 周仓:'三国演义人物。原在山中聚众，后随关羽，常以持刀随侍的形象出现。',
 孙乾:'字公祐，北海人。自徐州时期随刘备，曾为刘备出使，与刘表方面联络。',
 糜竺:'字子仲，东海朐人。出身富商之家，曾以家财资助刘备。',
 简雍:'字宪和，涿郡人。与刘备相识甚早，常任宾客、使者，以善谈著称。',
 黄承彦:'荆州名士，诸葛亮的岳父。襄阳地方记述中保留了他与诸葛亮结亲的故事。',
 伊籍:'字机伯，山阳人。早年依刘表，后随刘备入蜀，参与制定《蜀科》。',
 庞德公:'襄阳隐士，居于岘山一带，以耕读自守，与荆州士人往来。',
 庞统:'字士元，襄阳人。后任刘备军师中郎将，参与入蜀谋划。',
 徐庶:'字元直，颍川人。曾为刘备谋士，并向刘备推荐诸葛亮。',
 马良:'字季常，襄阳宜城人。以才名见称，后随刘备，曾奉命出使东吴。',
 马谡:'字幼常，马良之弟。曾任参军，喜论军事，后在街亭之战失利。',
 霍峻:'字仲邈，南郡枝江人。归附刘备后，以守葭萌城闻名。',
 华佗:'字元化，沛国谯人。东汉末年医者，擅长多种诊疗方法。《三国志》为其立传。',
 司马徽:'字德操，颍川人。寓居荆州，以识人闻名，与当地士人交游。',
 宋忠:'东汉末年经学者，曾在荆州讲学，研究经籍。',
 石韬:'字广元，颍川人。曾在荆州与诸葛亮、徐庶等人交游。',
 孟建:'字公威，汝南人。早年在荆州求学，与诸葛亮等人相友善。',
 崔州平:'博陵人，诸葛亮在荆州时的友人，曾认可诸葛亮的抱负。',
 王粲:'字仲宣，山阳高平人。避乱荆州，著有《登楼赋》，为建安七子之一。',
 繁钦:'字休伯，颍川人。汉末文士，擅长诗赋、书札。',
 韩嵩:'字德高，荆州士人。曾事刘表，并受命前往许都。',
 阮瑀:'字元瑜，陈留人。建安七子之一，以书檄等文章见长。',
 应玚:'字德琏，汝南人。建安七子之一，以诗赋知名。',
 刘桢:'字公干，东平人。建安七子之一，传有《赠从弟》等诗作。',
 徐干:'字伟长，北海人。建安七子之一，著有《中论》。',
 陈琳:'字孔璋，广陵人。建安七子之一，曾为袁绍撰写檄文。',
 邯郸淳:'字子叔，汉魏文士，以博学、善书著称。',
 杨修:'字德祖，弘农华阴人。太尉杨彪之子，曾任曹操主簿。',
 路粹:'字文蔚，陈留人。汉末文士，曾在曹操幕府参与文书事务。',
 陆简:'游戏原创人物。以田亩核算和农务为教学专长，应新野学堂招贤榜而来。',
 沈平:'游戏原创人物。主张让学生走进市集，学习记账、估价与货物流通。'
};
const characterIdeals={
 "刘备": [
  "兴复汉室，让逃难到新野的人有田可耕。",
  "关羽",
  "曹操"
 ],
 "关羽": [
  "守信于百姓，使军中号令上下如一。",
  "刘备",
  "董卓"
 ],
 "张飞": [
  "让肯出力的乡勇有出头之日，守得住家乡。",
  "关羽",
  "吕布"
 ],
 "赵云": [
  "让行商与农户在兵乱中也能安心走夜路。",
  "刘备",
  "董卓"
 ],
 "关平": [
  "城防用人看本领，新卒也能凭功领一班岗。",
  "关羽",
  "吕布"
 ],
 "周仓": [
  "给山野出身的人改过立功的机会。",
  "关羽",
  "袁术"
 ],
 "孙乾": [
  "靠使节与商路结邻邦之好，为新野争取休养之机。",
  "伊籍",
  "袁术"
 ],
 "糜竺": [
  "让农户卖得出余粮，商旅付得起关税。",
  "刘备",
  "董卓"
 ],
 "简雍": [
  "使平民能进县衙申诉，判案须拿得出凭据。",
  "刘备",
  "袁术"
 ],
 "黄承彦": [
  "让懂水利和器械的人也能参与治县。",
  "诸葛亮",
  "董卓"
 ],
 "伊籍": [
  "以清楚的律令和盟约减少州郡间的猜疑。",
  "孙乾",
  "袁术"
 ],
 "庞德公": [
  "让耕读人家自己决定是否出仕。",
  "司马徽",
  "董卓"
 ],
 "庞统": [
  "唯才举士，让寒门子弟也能参与议政。",
  "徐庶",
  "袁绍"
 ],
 "徐庶": [
  "开学堂育才，让掌兵者也懂民生与粮政。",
  "诸葛亮",
  "曹操"
 ],
 "马良": [
  "安抚不同乡里的百姓，让盟约惠及边地。",
  "伊籍",
  "董卓"
 ],
 "马谡": [
  "以讲学和推演选拔参军，让年轻人有献策之门。",
  "诸葛亮",
  "袁术"
 ],
 "霍峻": [
  "使小城也能凭可靠的守备护住一方百姓。",
  "刘备",
  "董卓"
 ],
 "华佗": [
  "让穷户也看得起病，并让医术有人传承。",
  "刘备",
  "曹操"
 ],
 "司马徽": [
  "荐才听其志向，让贤者自择明主。",
  "庞德公",
  "袁术"
 ],
 "宋忠": [
  "让地方学舍保存经籍，战乱中也能授徒。",
  "司马徽",
  "董卓"
 ],
 "石韬": [
  "让州县从游学者中选拔能办实事的人。",
  "徐庶",
  "袁术"
 ],
 "孟建": [
  "求学者可以跨州访师，学成能返乡任事。",
  "石韬",
  "董卓"
 ],
 "崔州平": [
  "让隐居之士也有议论时政的余地。",
  "诸葛亮",
  "董卓"
 ],
 "王粲": [
  "让流离之人有安身之所，让他们的经历被记录。",
  "刘桢",
  "董卓"
 ],
 "繁钦": [
  "使地方文书明白晓畅，百姓看得懂官府告示。",
  "王粲",
  "袁术"
 ],
 "韩嵩": [
  "使奉命直言的使臣能如实复命。",
  "伊籍",
  "袁术"
 ],
 "阮瑀": [
  "用清楚的书信平息争端，让使节先于兵马抵达。",
  "陈琳",
  "董卓"
 ],
 "应玚": [
  "扶持乡学，让寒士有纸笔、有书可读。",
  "徐干",
  "董卓"
 ],
 "刘桢": [
  "让士人能在权贵面前直言。",
  "王粲",
  "袁术"
 ],
 "徐干": [
  "治县先察德行，让官吏对自己的判断负责。",
  "应玚",
  "董卓"
 ],
 "陈琳": [
  "让执笔者能公开议论征战的得失。",
  "阮瑀",
  "袁术"
 ],
 "邯郸淳": [
  "将书艺与典籍传给市井子弟。",
  "徐干",
  "董卓"
 ],
 "杨修": [
  "让才思敏捷的幕僚有提出异议的机会。",
  "陈琳",
  "袁术"
 ],
 "路粹": [
  "整顿官署案牍，让每道政令都有据可查。",
  "曹操",
  "袁术"
 ],
 "陆简": [
  "把农学教给佃户子弟，让他们也能任田官。",
  "糜竺",
  "袁术"
 ],
 "沈平": [
  "教市井子弟读契理账，使交易公平。",
  "糜竺",
  "董卓"
 ],
 "曹魏间谍": [
  "为曹操掌握新野动向，促成北方一统。",
  "曹操",
  "刘备"
 ],
 "东吴探子": [
  "守住江东商路，使孙氏在荆州事务中掌握先机。",
  "孙权",
  "曹操"
 ],
 "刘表来使": [
  "维持荆州安定，使新野成为北境屏障。",
  "刘表",
  "曹操"
 ],
 "刘璋来使": [
  "让益州商道畅通，百姓免遭征伐。",
  "刘璋",
  "张鲁"
 ],
 "张鲁来使": [
  "让汉中粮道通达，流民可以就食安家。",
  "张鲁",
  "刘璋"
 ],
 "马腾来使": [
  "以马市换粮帛，让西凉边民安居。",
  "马腾",
  "董卓"
 ],
 "外乡来客": [
  "愿沿途关市平安，过境百姓有处投宿。",
  "华佗",
  "董卓"
 ]
};
const yearsPerChapter=[201,204,208,214,220];
const simulatedDaysPerYear=12;
function yearOfDay(day){return 201+Math.floor((day-1)/simulatedDaysPerYear)}
// 各人物依其职责与所属势力看待同一时代，同名者沿用同一份评价。
const opinionSchools=[
 ['刘备 关羽 张飞 赵云 关平 周仓 霍峻','赵云/吕布 诸葛亮/曹操 关羽/袁术 刘备/曹丕'],
 ['糜竺 简雍 孙乾 伊籍 马良 华佗 刘表来使 陆简 沈平 外乡来客','糜竺/袁术 鲁肃/曹操 简雍/董卓 华佗/曹丕'],
 ['黄承彦 庞德公 庞统 徐庶 马谡 司马徽 宋忠 石韬 孟建 崔州平','司马徽/袁绍 诸葛亮/曹操 徐庶/袁术 庞德公/曹丕'],
 ['王粲 繁钦 韩嵩 阮瑀 应玚 刘桢 徐干 陈琳 邯郸淳 杨修 路粹','王粲/董卓 阮瑀/袁术 徐干/袁绍 陈琳/董卓'],
 ['曹魏间谍','曹操/刘备 荀彧/孙权 曹操/刘备 曹丕/孙权'],
 ['东吴探子','孙权/曹操 周瑜/曹操 鲁肃/刘备 陆逊/曹丕'],
 ['刘璋来使','刘璋/张鲁 鲁肃/曹操 刘璋/刘备 伊籍/曹丕'],
 ['张鲁来使','张鲁/刘璋 糜竺/袁术 张鲁/刘备 华佗/董卓'],
 ['马腾来使','马腾/袁术 马超/曹操 霍峻/曹操 赵云/曹丕']
];
const viewpoints=[
 '初到新野，先看此人与自己的志向是否相合。',
 '新野立足未稳，更看重能安顿百姓、守住根基的人。',
 '局势动荡，更看重能在危局中履行承诺的人。',
 '各方各据一地，更在意掌权之后怎样待人、怎样治事。',
 '回望汉末人物，更看重他们给后人留下了什么。'
];
const themes={
 刘备:'愿收流民',赵云:'护民守纪',诸葛亮:'筹粮理政',关羽:'守信重诺',糜竺:'以家资济困',鲁肃:'愿为盟友居中斡旋',简雍:'肯听百姓陈情',华佗:'以医术救人',司马徽:'肯为后进荐才',徐庶:'举贤而不居功',庞德公:'守住耕读之志',王粲:'为流离者执笔',阮瑀:'善用书信通意',徐干:'以文章议德行',陈琳:'敢以文章论时政',曹操:'能整合北方力量',荀彧:'长于荐举人才',曹丕:'重视文士',孙权:'能守江东基业',周瑜:'能担联军之任',陆逊:'能持重任',刘璋:'看重益州安定',伊籍:'熟悉盟约法度',张鲁:'看重汉中民生',马腾:'重视西凉生计',马超:'看重西凉军心',霍峻:'善守孤城'
};
function opinionAt(name,stage){
 const [ideal,firstLike,firstDislike]=characterIdeals[name];
 if(!stage)return {like:firstLike,dislike:firstDislike};
 const group=opinionSchools.find(([members])=>members.split(' ').includes(name));
 let [like,dislike]=group[1].split(' ')[stage-1].split('/');
 if(like===name)like=firstLike;
 if(dislike===name||like===dislike)dislike=like==='董卓'?'袁术':'董卓';
 return {like,dislike};
}
function eraProfile(name,day){
 const year=yearOfDay(day);
 let stage=yearsPerChapter.filter(y=>year>=y).length-1;
 const now=opinionAt(name,stage);
 let since=stage;
 while(since>0){const prev=opinionAt(name,since-1);if(prev.like!==now.like||prev.dislike!==now.dislike)break;since--}
 const before=since?opinionAt(name,since-1):null;
 const change=before?'此前最欣赏'+before.like+'，最不喜欢'+before.dislike+'。':'';
 return {...now,note:yearsPerChapter[since]+'年起 · '+viewpoints[stage]+(themes[now.like]?'欣赏'+now.like+'，因为其'+themes[now.like]+'。':'')+change};
}

function resumeOf(type,p,name){
 let background=backgrounds[name],experience='';
 if(type==='agent'){
  const event=feed.find(e=>e.title.includes(name));
  experience=roles[p.i]+(event?'。近期记事：第'+event.day+'日，'+event.title+'。':'。正在新野任职。');
 }else if(type==='guest'){
  experience=(g.joined.includes(p.id)?'已接受刘备延揽。':'以'+visitors[p.id][1]+'见长，来新野走访。')+'与刘备交情 '+g.friend[p.id]+'/100。';
 }else if(type==='director'){
  experience=recruitment.phase==='已聘任'?'已受聘为医馆馆长。':'已揭医馆招募榜。'+recruitment.phase+'。';
 }else if(type==='candidate'){
  experience=(school.principal===p.id?'受聘主持学堂。':school.applicants.includes(p.id)?'已向学堂递交申请。':'赴学堂应聘校长。')+'办学主张：'+candidates[p.id].pitch;
 }else if(type==='patient'){
  experience='慕名来新野求诊。'+(p.stage==='辞行'?'本次已完成看诊。':'本次行程：'+p.stage+'。')+'刘备历次探望 '+(inf.friends[p.name]||0)+' 次。';
 }else if(type==='fair'){
  experience='游历新野市井，访市集、酒肆或食肆。'+(p.line?'此行见闻：「'+p.line+'」':p.tour.length?'此行将访'+stalls[p.tour[0]].name+'。':'此行已毕，准备返乡。');
 }else{
  background=name==='外乡来客'?'游戏中的无名外客。门吏已登记入城，身份有待情报署核验。':p.kind<2?'游戏中的潜入人员。所属势力已由简雍核实。':'游戏中的使团代表，奉命来新野递书通问。';
  experience=p.kind<2?'情报署记录：'+p.phase+'。':'奉命出使新野。此行使命：'+missions[p.kind][1];
 }
 return [background,experience];
}

// 图像编号固定，人物在不同场景使用同一幅肖像。
const portraitNames=[
 ...names,
 '黄承彦','伊籍','庞德公','庞统','徐庶',
 '马良','马谡','霍峻','华佗','司马徽',
 '宋忠','石韬','孟建','崔州平','王粲',
 '繁钦','韩嵩','阮瑀','应玚','刘桢',
 '徐干','陈琳','邯郸淳','杨修','路粹',
 '陆简','沈平','曹魏间谍','东吴探子','刘表来使',
 '刘璋来使','张鲁来使','马腾来使','杜禾','许衡之',
 '秦穗','掌柜','曹操','刘表','坐堂医者'
];
const portraitFiles=new Map(portraitNames.map((name,i)=>[name,'p'+i+'.jpg']));
function face(name){
 const img=document.createElement('img');
 img.className='face';
 img.alt='';
 img.src=portraitFiles.get(name);
 return img;
}
function setPortrait(el,name){
 if(el.dataset.person===name)return;
 el.dataset.person=name;
 el.replaceChildren(face(name));
}
function showPawn(el,name,label=name){
 const key=name+'|'+label;
 if(el.dataset.key===key)return;
 el.dataset.key=key;
 const caption=document.createElement('span');
 caption.textContent=label;
 el.replaceChildren(face(name),caption);
}
function showPeople(el,people){
 const key=JSON.stringify(people);
 if(el.dataset.people===key)return;
 el.dataset.people=key;
 el.replaceChildren(...people.map(([name,label])=>{
  const entry=document.createElement('span');
  entry.className='namedFace';
  entry.append(face(name),document.createTextNode(label||name));
  return entry;
 }));
}
function refreshIntent(){
 if(!focusPerson)return;
 const {type,p}=focusPerson;
 const alive=(type==='director'&&p===recruitment.walker)||type==='agent'||(type==='guest'&&p===g.visit)||(type==='envoy'&&p===bureau.active)||(type==='candidate'&&p===school.walker)||(type==='patient'&&inf.patients.includes(p))||(type==='fair'&&fair.party.includes(p));
 const [name,action,reason,place]=intentOf(type,p);
 const [background,experience]=resumeOf(type,p,name);
 setPortrait($('intentPortrait'),type==='envoy'?missions[p.kind][0]:name);
 $('bioBackground').textContent=background;$('bioExperience').textContent=experience;
 const [ideal]=characterIdeals[name];const {like:liked,dislike:disliked,note}=personalOpinion(name,world.day);$('cardMemories').textContent=journal(name);$('opinionEra').textContent=note;
 $('politicalIdeal').textContent=ideal;$('favoritePerson').textContent=liked;$('leastFavoritePerson').textContent=disliked;
 $('idealHeading').textContent=name==='外乡来客'?'人物自述 · 对外说辞':'人物志向 · 游戏设定';
 showMind($('thoughts'),name);
 $('intentName').textContent=name;
 $('intentAction').textContent=alive?action:'本次行程已结束';
 $('intentReason').textContent=alive?reason:'';
 $('intentPlace').textContent=alive?'目的地 · '+place:'';
}
$('dismissIntent').onclick=()=>{focusPerson=null;$('intentCard').hidden=true};
$('intentMore').onclick=()=>{const id=focusPerson?.section;$('dismissIntent').click();if(id)openSection(id)};

function pick(i){selected=i;render()}
const buttons=agents.map(a=>{const el=document.createElement('button');el.className='pawn';el.innerHTML='<img src="p'+a.i+'.jpg" alt=""><span>'+names[a.i]+'</span>';el.onclick=()=>inspect('agent',a,'detail');$('scene').append(el);const r=document.createElement('button');r.innerHTML='<img src="p'+a.i+'.jpg" alt="">'+names[a.i];r.onclick=el.onclick;$('roster').append(r);return el});
policyNames.forEach((n,i)=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>{world.policy=i;record('刘备颁令','施政方针改为「'+n+'」，各人在办完手头差事后重新权衡。');save();render()};$('policies').append(b)});
$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'继续':'暂停'};
$('speed').onclick=()=>{speed=speed===4?1:speed*2;$('speed').textContent=speed+'×'};
const guestPin=document.createElement('button');
guestPin.className='pawn guestPin';guestPin.onclick=()=>inspect('guest',g.visit,'guestPanel');$('scene').append(guestPin);
$('guestActions').onclick=e=>{if(e.target.tagName==='BUTTON'){meet(e.target.textContent);save();render()}};
function guestPanel(){
 const v=g.visit;
 $('guestStatus').textContent=v?visitors[v.id][0]+' · '+visitors[v.id][1]+' · 交情 '+g.friend[v.id]+'/100 · 留任所需 '+joinThreshold(v.id)+(g.joined.includes(v.id)?' · 已留下':v.meetAt!==null?' · 刘备赴约中':' · 在城走访'):'暂无来客';
 for(const b of $('guestActions').children){
  b.hidden=!v||(b.textContent==='助诊'&&v.id!==medicine);
  b.disabled=!v||g.joined.includes(v.id)||v.meetAt!==null||world.time<v.ready;
 }
 $('guestList').textContent=g.joined.length?'已留才士':'已留才士 · 暂无';
 showPeople($('retainers'),g.joined.map(i=>[visitors[i][0]]));
 $('clinic').textContent=(g.joined.includes(medicine)?'华佗医馆已开诊':'医馆待延请华佗')+' · 待诊 '+g.sick+' 人 · 已诊 '+g.cured+' 人';
}
let deskIndex=0;
houses.forEach((name,i)=>{
 const option=document.createElement('option');option.value=i;option.textContent=name;$('deskPick').append(option)
});
$('deskPick').onchange=e=>{deskIndex=Number(e.target.value);render()};
function renderDesk(){
 const d=desks[deskIndex];
 $('ties').textContent=deskIndex?'关系 '+d.ties+'/100 · '+(d.ties>=55?'可议互惠':'互惠门槛 55'):'敌对 · 只收集情报';
 $('deskNotes').innerHTML=d.notes.length?d.notes.map(n=>'<p><small>第'+n.day+'日 · '+n.source+'</small><br><b>'+n.topic+'</b> '+n.text+'</p>').join(''):'暂无回报';
}
const envoyPin=document.createElement('button');
envoyPin.className='pawn guestPin';envoyPin.style.background='#3b546b';
envoyPin.onclick=()=>inspect('envoy',bureau.active,'bureauPanel');$('scene').append(envoyPin);
function missionName(m){return m.kind<2&&['入城','待核线索'].includes(m.phase)?'外乡来客':missions[m.kind][0]}
const patientPins=new Map();
$('visitPatient').onclick=()=>{bedside();save();render()};
function drawPatients(){
 const present=new Set(inf.patients.map(p=>p.name));
 for(const [name,el] of patientPins)if(!present.has(name)){el.remove();patientPins.delete(name)}
 inf.patients.forEach((p,i)=>{
  let el=patientPins.get(p.name);
  if(!el){el=document.createElement('button');el.className='pawn guestPin';el.style.background='#76552b';el.onclick=()=>inspect('patient',p,'patientBook');$('scene').append(el);patientPins.set(p.name,el)}
  showPawn(el,p.name);el.style.left=(p.x+(p.stage==='候诊'?(i%2)*4:0))+'%';el.style.top=(p.y+(p.stage==='候诊'?Math.floor(i/2)*3:0))+'%';
 });
}
const fairPins=new Map();
function drawFair(){
 for(const [name,el] of fairPins)if(!fair.party.some(p=>p.name===name)){el.remove();fairPins.delete(name)}
 for(const p of fair.party){
  let el=fairPins.get(p.name);
  if(!el){el=document.createElement('button');el.className='pawn guestPin';el.style.background='#954826';el.onclick=()=>inspect('fair',p,'fairBook');$('scene').append(el);fairPins.set(p.name,el)}
  showPawn(el,p.name);el.style.left=p.x+'%';el.style.top=p.y+'%';el.title=p.line||'游览新野';
 }
}
const schoolPin=document.createElement('button');
schoolPin.className='schoolSite';schoolPin.textContent='学堂';schoolPin.onclick=()=>openSection('academy');$('scene').append(schoolPin);
const candidatePin=document.createElement('button');candidatePin.className='pawn guestPin';candidatePin.onclick=()=>inspect('candidate',school.walker,'academy');$('scene').append(candidatePin);
const physicianPin=document.createElement('button');physicianPin.className='pawn guestPin';
physicianPin.onclick=()=>inspect('director',recruitment.walker,'patientBook');$('scene').append(physicianPin);
$('appointDirector').onclick=()=>{appointDirector();render()};
function draw(){const doc=recruitment.walker;physicianPin.style.display=doc?'grid':'none';
if(doc){showPawn(physicianPin,'华佗');physicianPin.style.left=doc.x+'%';physicianPin.style.top=doc.y+'%'}
const w=school.walker;candidatePin.style.display=w?'grid':'none';if(w){showPawn(candidatePin,candidates[w.id].name);candidatePin.style.left=w.x+'%';candidatePin.style.top=w.y+'%'}drawFair();drawPatients();
 const m=bureau.active;envoyPin.style.display=m?'grid':'none';
 if(m){showPawn(envoyPin,missions[m.kind][0],missionName(m));envoyPin.style.left=m.x+'%';envoyPin.style.top=m.y+'%'}

 const v=g.visit;guestPin.style.display=v?'grid':'none';
 if(v){showPawn(guestPin,visitors[v.id][0]);guestPin.style.left=v.x+'%';guestPin.style.top=v.y+'%'}
 for(const a of agents){const el=buttons[a.i];el.style.left=a.x+'%';el.style.top='max(36px,'+a.y+'%)';el.classList.toggle('sel',selected===a.i)}const b=$('bubble');if(v&&v.until>world.time){b.hidden=false;b.textContent=v.line;b.style.left=Math.min(72,Math.max(28,v.x))+'%';b.style.top=Math.max(14,v.y-8)+'%';return}b.hidden=!speech;if(speech){const first=speech.until-world.time>2.4,a=agents[first?speech.a:speech.b];b.textContent=names[a.i]+'：'+(first?speech.one:speech.two);b.style.left=Math.min(72,Math.max(28,a.x))+'%';b.style.top=Math.max(14,a.y-8)+'%'}}
$('hireHead').onclick=e=>{if(e.target.dataset.candidate!==undefined){appoint(Number(e.target.dataset.candidate));render()}};
$('major').onchange=e=>{school.focus=Number(e.target.value);save();render()};
function renderSchool(){
 const open=school.principal===null;
 $('schoolStatus').textContent=open?'招贤榜已张贴于市集。公开招募校长，请在应募者中选聘。':'校长 · '+candidates[school.principal].name;
 $('hireHead').innerHTML=open?school.applicants.map(i=>'<p><img class="face" alt="" src="'+portraitFiles.get(candidates[i].name)+'"> '+candidates[i].name+'：「'+candidates[i].pitch+'」 <button data-candidate="'+i+'">聘任'+candidates[i].name+'</button></p>').join(''):'';
 $('schoolWaiting').textContent=open?(school.walker?candidates[school.walker.id].name+'正在赴校报名。':school.applicants.length<3?'其余应募者陆续到校。':'三位应募者均已到校。'):'';
 $('major').disabled=open;$('major').value=String(school.focus);
 $('students').textContent=courses.map((name,i)=>name+' '+school.progress[i]+'/4 学分 · 已结业 '+school.graduates[i]+' 人').join('｜');
}
const inn=$('innRoom');
function renderRelief(){
 const stage=relief.stage,h=relief.households;
 $('westStatus').textContent={
 '未闻':'等酒客入席对饮，听听西门近况。',
 '传闻':relief.heard,
 '查访':agents[8].job===bureauJob?'简雍正在核验情报，办毕即赴西门。':'简雍奉命查访，可返回城中查看他的行踪。',
 '呈报':'简雍禀报：西门有'+h+'户断炊。现存粮'+world.grain+'石，请主公裁决。',
 '已裁决':'第'+relief.decisionDay+'日，'+(relief.spent?'已发粮'+relief.spent+'石。':'决定暂缓放粮。')+'次日再来听回音。',
 '回响':relief.echo
 }[stage];
 $('westSend').hidden=stage!=='传闻';
 for(const button of $('westChoices').children){
  const n=Number(button.dataset.ration),cost=n*h;
  button.hidden=stage!=='呈报';button.disabled=world.grain<cost;
  button.textContent=['暂缓放粮 · 民心−4','先发口粮 · '+cost+'石 · 民心+2','足额赈济 · '+cost+'石 · 民心+5'][n];
 }
}
$('westSend').onclick=()=>{sendInvestigator();save();render()};
$('westChoices').onclick=e=>{if(e.target.dataset.ration!==undefined){decideRelief(Number(e.target.dataset.ration));save();render()}};
function renderInn(){
 if(!inn.open)return;renderRelief();
 setPortrait($('hostFace'),'掌柜');
 setPortrait($('storyFace'),'徐庶');
 $('hostTitle').textContent='徐庶初到 · 掌柜做东';
 $('hostStory').textContent=keeper.story;
 $('hostLedger').textContent='私账 '+keeper.cash+' 贯 · 徐庶交情 '+keeper.trust+' · '+(keeper.stage==='done'?'此事已记入城中纪事':'每位入席酒客付一贯');
 const actions=hostActions(), signature=actions.map(a=>a[0]).join(',');
 if($('hostActions').dataset.actions!==signature){
  $('hostActions').replaceChildren(...actions.map(([action,label])=>{const b=document.createElement('button');b.textContent=label;b.onclick=()=>{hostAct(action);render()};return b}));$('hostActions').dataset.actions=signature;
 }
 tableNames.forEach((label,i)=>{
  if(hosting()&&keeper.table===i){showPeople($('seats'+i),keeper.stage==='paired'?[['徐庶'],['孙乾']]:[['徐庶']]);$('mode'+i).textContent=keeper.stage==='paired'?'掌柜做东':'独饮';$('talk'+i).textContent=keeper.story;return}
  const people=drinkers(i);
  showPeople($('seats'+i),people.map(p=>[p.name,p.name+' · '+p.wine]));
  $('mode'+i).textContent=people.length>1?'对饮':people[0]?.invites?'等候'+people[0].invites:people.length?'独酌':'空席';
  const lines=people.length?wineRoom.tableTalk[i]:[];
  $('talk'+i).textContent=lines.map(l=>l.name+'：「'+l.line+'」').join('\n');
 });
}
$('enterInn').onclick=()=>{inn.showModal();renderInn()};
$('exitInn').onclick=()=>inn.close();
const memorySelect=$('memorySelect');
for(const n of [...Object.keys(backgrounds),...missions.slice(2).map(m=>m[0])]){const o=document.createElement('option');o.textContent=n;o.value=n;memorySelect.append(o)}
function showArchive(){const n=memorySelect.value;setPortrait($('archiveFace'),n);showMind($('archiveThoughts'),n);const opinion=personalOpinion(n,world.day);$('memoryPages').textContent=journal(n);$('memoryTies').textContent='最欣赏 '+opinion.like+' · 最不喜欢 '+opinion.dislike;}
memorySelect.onchange=showArchive;
$('councilOptions').onclick=e=>{if(e.target.dataset.order){keeper.petition=e.target.dataset.order;record('掌柜递话','已把'+keeper.petition+'的需求转呈刘备。');save();render()}};
$('debate').textContent=[2,7,8].map(i=>names[i]+'：「'+councilVoice(i)+'」').join('\n');
function renderCouncil(){
 $('councilUpdate').textContent=({'待筹款':'待府库备足二十贯后开议。','待裁决':'已从府库预留二十贯。两家商队同日离城，只能订一批，两日后交货。','待交货':'已订'+council.choice+'，第'+council.due+'日交货。','已回报':council.result})[council.stage];
 $('councilOptions').hidden=council.stage!=='待裁决'||!!keeper.petition;$('debate').hidden=council.stage!=='待裁决';
 if(council.stage==='待裁决')$('debate').textContent=[2,7,8].map(i=>names[i]+'：「'+councilVoice(i)+'」').join('\n');
}
function render(){renderCouncil();showArchive();renderInn();
 const resident=g.joined.includes(medicine);
 setPortrait($('doctorFace'),resident?'华佗':'坐堂医者');
 $('doctorName').textContent=resident?'华佗':'坐堂医者';
 $('directorNotice').textContent=({'待张榜':'刘备正拟招医榜。','招募中':'刘备公开招募医馆馆长，榜文已张贴于市集。','赴馆应聘':'华佗已揭榜，正在前往医馆。','待聘任':'华佗已在馆内义诊并递交应聘书。','已聘任':'馆长 · 华佗，主持日常诊务。'})[recruitment.phase];
 const hire=$('appointDirector');hire.hidden=recruitment.phase!=='待聘任';hire.disabled=!resident&&world.money<20;hire.textContent=resident?'聘华佗为馆长':world.money<20?'聘任需二十贯药具费':'聘华佗为馆长 · 二十贯';
 refreshIntent();renderSchool();renderDesk();
 $('fairMenu').innerHTML=stalls.map((s,i)=>'<p><b>'+s.name+'</b> · '+s.goods.join('、')+'<br><small>接待 '+fair.visits[i]+' 人次</small></p>').join('');
 showPeople($('fairNow'),fair.party.map(p=>[p.name,p.name+' · '+(p.tour.length?stalls[p.tour[0]].name:'离城')]));
 if(!fair.party.length)$('fairNow').textContent='暂无游市来客';
 $('fairNotes').textContent=fair.latest[0]||'开市候客';
 showPeople($('patientList'),inf.patients.map(p=>[p.name,p.name+' · '+p.stage]));
 if(!inf.patients.length)$('patientList').textContent='暂无外来病客';
 $('patientCount').textContent='医馆名望 '+inf.fame+' / 100 · 名士就诊 '+inf.total+' 人次';
 $('patientLog').textContent=inf.recent.join(' ');
 $('visitPatient').disabled=!g.joined.includes(medicine)||[meetingJob,bedsideJob].includes(agents[0].job)||!inf.patients.some(p=>p.stage==='候诊'&&!p.met);
 $('patientFriends').textContent=Object.keys(inf.friends).length?'刘备已探望：'+Object.keys(inf.friends).join('、'):'';
 
 const m=bureau.active;
 $('bureauStatus').textContent=m?missionName(m)+' · '+m.phase:'城中暂无线报';
 $('bureauNews').textContent=bureau.last;
 $('bureauCounts').textContent='已核线报 '+bureau.reports+' · 缉获魏谍 '+bureau.captures+' · 接使 '+bureau.receptions;
 guestPanel();draw();const w=world,a=agents[selected],j=jobs[a.job]||jobs[specialty[selected]];$('clock').textContent='公元'+yearOfDay(w.day)+'年 · 第'+w.day+'日';$('stats').innerHTML=[['百姓',w.people,'人'],['待安置',w.waiting,'人'],['存粮',w.grain,'石'],['府库',w.money,'贯'],['民心',w.spirit,''],['乡勇',w.soldiers,'人'],['军马',w.horses,'匹'],['屯田',w.land,'亩']].map(([k,v,u])=>'<div class="stat"><small>'+k+'</small><b>'+v+' <small>'+u+'</small></b></div>').join('');$('detail').innerHTML='<div class="person"><img class="face" src="p'+selected+'.jpg"><div><strong class="name">'+names[selected]+'</strong><div class="meta">'+roles[selected]+'</div></div></div><p>「'+j[3]+'」</p><small>'+(a.hold>0?'驻足交谈':a.route.length?'前往'+j[2]:j[2]+' · '+j[0])+'</small>';
if(selected===0)$('detail').insertAdjacentHTML('beforeend','<p class="meta">已延揽 · '+(scholars.slice(0,w.hired).map(v=>'<span class="namedFace"><img class="face" alt="" src="'+portraitFiles.get(v.name)+'">'+v.name+'（'+v.trade+'）</span>').join('')||'暂无')+'</p>');
if(selected===8)$('detail').insertAdjacentHTML('beforeend','<p class="meta">待审 '+w.pendingCases+' 件 · 已结 '+w.closedCases+' 件</p>');
const latest=feed[0];
$('latest').textContent=latest?latest.title+'　'+latest.lines:'今日暂无新报';
$('goInn').classList.toggle('pending',hostActions().length>0);
const log=$('log');let pos=log.scrollTop;log.innerHTML=feed.slice(0,22).map(e=>'<div class="entry"><small>第'+e.day+'日</small> <b>'+e.title+'</b><p>'+e.lines+'</p></div>').join('');if(pos>4)log.scrollTop=pos;
$('goals').innerHTML=(w.won?'<b>已达成 · 新野初兴</b>':'')+goals().map(([k,v,t,u])=>'<div class="goal line"><span>'+k+'</span><small>'+v+' / '+t+u+'</small></div><div class="progress"><i style="width:'+Math.min(100,v/t*100)+'%"></i></div>').join('');
$('foreign').innerHTML='<p><img class="face" src="p47.jpg" alt=""> 刘表信任 <b>'+w.aid+'</b> / 100<br><small>每日结算时，信任达55可获钱粮。</small></p><p class="red"><img class="face" src="p46.jpg" alt=""> 曹操威压 <b>'+w.threat+'</b> / 100<br><small>每三日检验军备。当前守备 '+(w.soldiers+2*w.horses+(w.training||0)+(w.watch||0))+'。</small></p>';[...$('policies').querySelectorAll('button')].forEach((b,i)=>b.classList.toggle('active',w.policy===i));[...$('roster').children].forEach((b,i)=>b.classList.toggle('chosen',selected===i))}
for(const name of Object.keys(backgrounds))mind(name);
for(const a of agents){
 if(a.job>=0&&!mind(names[a.i]).plan)resolvePlan(names[a.i],ambitions[a.i],[{action:jobs[a.job][0],reason:jobs[a.job][3]}]);
}
if(!feed.length)record('刘备入驻新野','西门已有十六名流民等候安置。');for(const a of agents)if(a.job<bureauJob&&!(a.i===0&&a.job===meetingJob&&g.visit?.meetAt!=null)&&!duties[a.i].includes(a.job)){a.hold=0;choose(a)}render();

let last=performance.now(),ui=0;function frame(now){const delta=Math.min(.12,(now-last)/1000);last=now;if(!paused){tick(delta*speed);draw();ui+=delta;if(ui>.45){ui=0;render()}if(world.time-lastSave>4){save();lastSave=world.time}}requestAnimationFrame(frame)}requestAnimationFrame(frame);addEventListener('pagehide',save);
