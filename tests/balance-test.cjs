// Run: node tests/balance-test.cjs
const fs=require('node:fs'),path=require('node:path');
const config=fs.readFileSync(path.join(__dirname,'../game/js/balance.js'),'utf8');
const game=fs.readFileSync(path.join(__dirname,'../game/js/game.js'),'utf8');

const ctx=new Proxy({createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}}),measureText:()=>({width:20})},{get:(o,k)=>k in o?o[k]:()=>{}});
function setup(code,config=''){
 const end="requestAnimationFrame(frame);\n})();";
 const ex=code.replace(end,"returnTest({get state(){return state},settings,reset,start,step,get arena(){return arena},get classes(){return classes},get LOVE(){return LOVE},get ASSEMBLY(){return ASSEMBLY},get LUNGE(){return LUNGE},get ULT(){return ULT},get QUIZ(){return QUIZ},get STICK(){return STICK},updateStick,beginStick,stickTip,stickInRange,updateQuiz,draw,drawBall,teamHUD,prepareRestart,launch,controls,firstWall,segmentBlocked,moveBall,blockProjectile,wallDamage,startLunge,startCling,startReel,advanceLunge,updateBikes,updateLove});\n})();");
 if(ex===code)throw Error("Instrumentation anchor");
 const els=new Map();function el(){return {getAttribute(){return null},style:{},dataset:{},classList:{toggle(){}},append(){},addEventListener(){},getContext(){return ctx},complete:true,naturalWidth:200,naturalHeight:200,width:1080,height:1920,src:"data:audio/wav;base64,AA",play(){return Promise.resolve()}}}
 const doc={body:el(),getElementById(id){if(!els.has(id))els.set(id,el());return els.get(id)},createElement:el,addEventListener(){},activeElement:null};
 let t;Function("window","document","requestAnimationFrame","returnTest",config+"\n"+ex)({},doc,()=>{},v=>t=v);
 Object.assign(t.settings,{autoSeed:false,intro:false,effects:false,showDamage:false,showTrails:false,practice:false,timeLimit:60,assist:.65,pressure:true});return t;
}
const keys=["kao","kla","tes","ay","ing","pi","nueng","mint"],pairs=[];for(let i=0;i<keys.length;i++)for(let j=i+1;j<keys.length;j++)pairs.push([keys[i],keys[j]]);
const assert=(v,m)=>{if(!v)throw Error("FAIL "+m)};
function run(t,n,seed,team=false){
 const roster=Object.fromEntries(keys.map(k=>[k,[0,0,0,0]])),table=[];let dur=0,draw=0,ko=0,cyan=0,games=0;
 function game(a,b,s){Object.assign(t.settings,{mode:a.length===1?"1v1":"2v2",a1:a[0],a2:a[1]||"kao",b1:b[0],b2:b[1]||"kla",seed:s});t.reset();t.start();for(let k=0;k<7300&&t.state.phase!=="end";k++)t.step(1/120);const q=t.state;assert(q.phase==="end"&&q.balls.every(x=>Number.isFinite(x.hp)&&Number.isFinite(x.damage)&&Number.isFinite(x.x)&&Number.isFinite(x.y)),"valid match "+s);for(const b of q.balls){const z=roster[b.key];z[0]++;z[q.winner===null?3:q.winner===b.team?1:2]++}dur+=q.elapsed;draw+=Number(q.winner===null);ko+=Number(q.reason==="KNOCKOUT");cyan+=Number(q.winner===0);games++;return q.winner;}
 if(!team){for(const [a,b] of pairs){let w=0,l=0,d=0;for(let j=0;j<n;j++)for(let side=0;side<2;side++){const q=game(side?[b]:[a],side?[a]:[b],seed+j);q===null?d++:q===side?w++:l++;}table.push([a,b,w,l,d]);}}
 else{const plans=[];for(let i=0;i<pairs.length;i++)for(let j=i+1;j<pairs.length;j++)if(!pairs[i].some(x=>pairs[j].includes(x)))plans.push([pairs[i],pairs[j]]);assert(plans.length===210,"plans");for(const [i,p] of plans.entries())for(let j=0;j<n;j++)for(let side=0;side<2;side++)game(p[side],p[1-side],seed+i+j*100);}
 return {games,roster,table,avgT:dur/games,draw,ko,cyan};
}
function checks(t){
 Object.assign(t.settings,{mode:"2v2",a1:"kla",a2:"kao",b1:"tes",b2:"ay",seed:42});t.reset();t.start();
 assert(t.classes.ay.damage===7&&t.classes.tes.sharkDamage===23.5&&t.LOVE.dps===6&&t.ASSEMBLY.cooldown===8.25,"team profile");
 t.settings.mode="1v1";t.reset();assert(t.classes.ay.damage===7.65&&t.classes.tes.sharkDamage===22&&t.LOVE.dps===6.2&&t.ASSEMBLY.cooldown===7.5,"solo profile");
 t.classes.ay.damage=999;t.reset();assert(t.classes.ay.damage===7.65,"fresh defaults");
 t.settings.mode="2v2";t.reset();t.start();assert(t.classes.ay.damage===7&&t.LOVE.aimEvery===4,"switch back");
 const [kla,ally,enemy,ay]=t.state.balls;const x=t.arena.x+280,y=t.arena.y+280;
 const wall={owner:kla.id,team:kla.team,x1:x,y1:y-100,x2:x,y2:y+100,hp:36,life:2.4,large:false};
 t.state.walls.push(wall);
 for(const large of [false,true]){wall.large=large;if(large){kla.cast={};wall.cast=kla.cast;wall.hp=Infinity;}
  assert(!t.firstWall(x-100,y,x+100,y,33,ally.id,ally.team),"ally wall");
  assert(t.firstWall(x-100,y,x+100,y,33,enemy.id,enemy.team)?.wall===wall,"enemy wall");
  Object.assign(ally,{x:x-100,y,vx:236,vy:0});assert(t.moveBall(ally,x+100,y)&&ally.x===x+100,"ally movement");
  Object.assign(enemy,{x:x-100,y,vx:238,vy:0});assert(!t.moveBall(enemy,x+100,y)&&enemy.x<x,"enemy movement");
  let p={owner:ally.id,team:ally.team,x:x+100,y};assert(!t.blockProjectile(p,x-100,y,5,4),"friendly projectile");
  p={owner:enemy.id,team:enemy.team,x:x+100,y};assert(t.blockProjectile(p,x-100,y,5,4),"enemy projectile");
  if(large){assert(wall.hp===Infinity&&!t.wallDamage(wall,9999,x,y),"ultimate immutable");}
 }
 Object.assign(ally,{x:x-80,y,lungeCool:0,clingCool:0,stun:0});Object.assign(enemy,{x:x+120,y});assert(t.startLunge(ally,enemy),"friendly wall lunge");for(let i=0;i<24;i++)t.advanceLunge(ally,1/120);assert(!ally.lunge,"lunge finished");
 t.reset();t.start();const [k,a,e,v]=t.state.balls;Object.assign(a,{x:x-20,y,clingCool:0,stun:0});Object.assign(e,{x:x+20,y});t.state.walls.push({owner:k.id,team:k.team,x1:x,y1:y-100,x2:x,y2:y+100,hp:36,life:2.4,large:false});t.startCling(a,e);assert(t.state.clings.length===1,"friendly wall cling");
 t.state.clings.length=0;Object.assign(e,{reelCool:0,stun:0});assert(!t.startReel(e,a),"hostile wall reel blocked");
 t.state.walls[0].team=e.team;assert(t.startReel(e,a),"friendly wall reel allowed");
 t.state.walls.length=0;t.state.reels.length=0;t.settings.mode="1v1";t.settings.a1="ay";t.settings.b1="immortal";t.settings.practice=true;t.reset();t.start();let min=99,max=0;for(let i=0;i<7200;i++){t.step(1/120);const n=t.state.loveMarks.length;assert(n<=5,"field cap");if(t.state.elapsed>3.5){min=Math.min(min,n);max=Math.max(max,n);assert(n>=4,"field minimum");}}
 assert(min===4&&max===5,"field distribution");t.settings.practice=false;return {profileSwitch:true,wallBodies:true,wallProjectiles:true,ultimateImmutable:true,lunge:true,cling:true,reel:true,loveFields:[min,max]};
}


function newChecks(t,assert){
 Object.assign(t.settings,{mode:"2v2",a1:"nueng",a2:"kao",b1:"immortal",b2:"immortal",practice:true,seed:25431});t.reset();t.start();
 let [teacher,ally,v,v2]=t.state.balls;assert(t.QUIZ.damage===9,"team profile");
 assert(t.controls.find(c=>c.id==="a1").options.some(o=>o.value==="nueng"),"new roster control");
 const x=t.arena.x+300,y=t.arena.y+300;Object.assign(v,{x,y,vx:0,vy:0});Object.assign(v2,{x:x+200,y});Object.assign(ally,{x,y});teacher.quizCool=0;
 t.updateQuiz(1/120,t.state.balls);assert(t.state.quizzes.length===1,"first quiz");const p=t.state.quizzes[0];
 t.state.elapsed=p.landAt;t.updateQuiz(1/120,t.state.balls);assert(p.landed&&Math.abs(v.taken-9)<1e-6&&ally.taken===0&&v2.taken===0,"hit/ally/miss");
 const taken=v.taken;t.updateQuiz(1/120,t.state.balls);assert(v.taken===taken,"single hit");
 t.reset();t.start();[teacher,ally,v,v2]=t.state.balls;teacher.quizCool=0;t.updateQuiz(1/120,t.state.balls);let q=t.state.quizzes[0];v.x=q.x+160;v.y=q.y;v2.x=q.x+160;v2.y=q.y;t.state.elapsed=q.landAt;t.updateQuiz(1/120,t.state.balls);assert(v.taken===0&&v2.taken===0,"dodge");
 t.reset();t.start();[teacher,ally,v,v2]=t.state.balls;teacher.quizCool=0;t.updateQuiz(1/120,t.state.balls);teacher.hp=0;t.state.elapsed=.9;t.updateQuiz(1/120,t.state.balls);assert(!teacher.quizCast&&t.state.quizzes.length===0,"KO cancellation");
 Object.assign(t.settings,{mode:"1v1",a1:"nueng",b1:"immortal"});t.reset();t.start();assert(t.QUIZ.damage===8.2,"solo profile");
 teacher=t.state.balls[0];teacher.quizCool=0;t.updateQuiz(1/120,t.state.balls);t.state.elapsed=.5;t.updateQuiz(1/120,t.state.balls);t.state.elapsed=1;t.updateQuiz(1/120,t.state.balls);assert(teacher.quizSerial===3&&!teacher.quizCast,"three sheets");
 t.draw();t.prepareRestart();assert(!t.state.quizzes.length&&t.state.frozen,"reset/freeze");t.launch();assert(!t.state.frozen,"launch");return {roster:true,profile:true,impact:true,dodge:true,noFriendlyFire:true,singleHit:true,koCancel:true,threeSheets:true,resetLaunch:true};
}

function mintChecks(t,assert){
 Object.assign(t.settings,{mode:"2v2",a1:"mint",a2:"kao",b1:"immortal",b2:"immortal",practice:true,seed:40713});t.reset();t.start();
 assert(t.controls.find(c=>c.id==="a1").options.some(o=>o.value==="mint"),"mint roster");
 function ready(distance=106){t.reset();t.start();const [b,ally,e,e2]=t.state.balls,x=t.arena.x+230,y=t.arena.y+260;for(const v of [b,ally,e,e2]){v.vx=v.vy=0;v.stun=0;}Object.assign(b,{x,y,cool:0,stickComboCool:99});Object.assign(ally,{x:x+distance,y});Object.assign(e,{x:x+distance,y});Object.assign(e2,{x:x+250,y:y+150});return [b,ally,e,e2];}
 let [b,ally,e,e2]=ready();assert(t.beginStick(b,e),"begin");for(let i=0;i<45;i++){t.state.elapsed+=1/120;t.updateStick(1/120,t.state.balls);}
 assert(Math.abs(e.taken-t.classes.mint.damage)<1e-8&&ally.taken===0&&e2.taken===0,"normal one hit, no friendly damage");
 [b,ally,e,e2]=ready();assert(t.beginStick(b,e),"miss begin");e.y+=200;for(let i=0;i<45;i++){t.state.elapsed+=1/120;t.updateStick(1/120,t.state.balls);}assert(e.taken===0,"can dodge");
 [b,ally,e,e2]=ready();b.stickComboCool=0;for(let i=0;i<145;i++){t.state.elapsed+=1/120;t.updateStick(1/120,t.state.balls);}assert(Math.abs(e.taken-3*t.STICK.comboDamage)<1e-8,"three hits only");
 [b,ally,e,e2]=ready();b.stickComboCool=0;t.updateStick(1/120,t.state.balls);b.stun=.3;t.updateStick(1/120,t.state.balls);assert(!b.stickCombo&&!b.stickSwing&&e.taken===0,"stun cancels");
 [b,ally,e,e2]=ready();t.state.walls.push({owner:e.id,team:e.team,x1:b.x+55,y1:b.y-120,x2:b.x+55,y2:b.y+120,hp:36,life:2.4,large:false});assert(!t.stickInRange(b,e),"wall blocks trigger");t.beginStick(b,e);for(let i=0;i<45;i++){t.state.elapsed+=1/120;t.updateStick(1/120,t.state.balls);}assert(e.taken===0,"wall blocks swing");
 t.state.walls[0].team=b.team;t.state.walls[0].owner=ally.id;b.cool=0;t.beginStick(b,e);for(let i=0;i<45;i++){t.state.elapsed+=1/120;t.updateStick(1/120,t.state.balls);}assert(e.taken>0,"friendly wall allowed");
 [b,ally,e,e2]=ready();b.stickComboCool=0;t.updateStick(1/120,t.state.balls);b.hp=0;t.updateStick(1/120,t.state.balls);assert(!b.stickSwing&&!b.stickCombo,"KO clears");
 t.prepareRestart();assert(t.state.balls.every(b=>!b.stickSwing&&!b.stickCombo),"reset clears");return {roster:true,hitOnce:true,dodge:true,combo:true,stun:true,enemyWall:true,allyWall:true,KO:true,reset:true};
}
const qa=checks(setup(game,config));const newQa=newChecks(setup(game,config),assert);const mint=mintChecks(setup(game,config),assert);console.log(JSON.stringify({qa,newQa,mint,solo:run(setup(game,config),30,38100),team:run(setup(game,config),1,39100,true)},null,2));
