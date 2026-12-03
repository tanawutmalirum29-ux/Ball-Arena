(()=>{'use strict';
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d',{alpha:false}),TAU=Math.PI*2,BALL_RADIUS=33;
const kaoFace=document.getElementById('asset-kaoFace'),kaoBike=document.getElementById('asset-kaoBike'),ayFace=document.getElementById('asset-ayFace'),loveSign=document.getElementById('asset-loveSign');
const klaFace=document.getElementById('asset-klaFace');
const tesFace=document.getElementById('asset-tesFace'),sharkOpen=document.getElementById('asset-sharkOpen'),sharkClosed=document.getElementById('asset-sharkClosed');
const ingFace=document.getElementById('asset-ingFace'),schoolCrest=document.getElementById('asset-schoolCrest');
const teamColors=['#5cdce1','#ff897d'];
const art=createArenaArt(ctx,document);
let {classes,LUNGE,ULT,ASSEMBLY,LOVE,BANK,HEART,BLUEPRINT,CLING,R15,REEL,SHARK,QUIZ,STICK,MUSIC,COMBAT}=BallArenaBalance.create('1v1');
function applyBalance(){({classes,LUNGE,ULT,ASSEMBLY,LOVE,BANK,HEART,BLUEPRINT,CLING,R15,REEL,SHARK,QUIZ,STICK,MUSIC,COMBAT}=BallArenaBalance.create(settings.mode));}
const keys=Object.keys(classes),settings={mode:'1v1',a1:'kao',a2:'kla',b1:'kla',b2:'kao',seed:42,autoSeed:true,resolution:'1080x1920',speed:1,timeLimit:60,intro:true,effects:true,showDamage:true,theme:'neon',skillOffset:0,skillLength:1,practice:true,assist:0.65,pressure:true,arenaStyle:'classic',showTrails:true,musicEnabled:true,musicVolume:55};
if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)settings.effects=false;
let hosted=false,audio=null,audioOut=null,skillBuffer=null,skillDecode=null,themePlayer=null;
const bikeVoices=new Map(), previewVoice=Symbol('preview');
let previewGeneration=0;
const skillAudioElement=document.getElementById('asset-r15');

const peFace=document.getElementById('asset-peFace'),frogFace=document.getElementById('asset-frogFace'),nuengFace=document.getElementById('asset-nuengFace'),mintFace=document.getElementById('asset-mintFace'),mintStick=document.getElementById('asset-mintStick'),siratFace=document.getElementById('asset-siratFace');
let W=720,H=1280,scale=1.5,arena={},state,acc=0,last=0,clock=0,uiEls=new Map(),lastUI=0;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function rng(){let t=state.rng=(state.rng+0x6D2B79F5)>>>0;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;}
function dims(){const [w,h]=settings.resolution.split('x').map(Number);canvas.width=w;canvas.height=h;scale=Math.min(w,h)/720;W=w/scale;H=h/scale;const side=600;arena={x:(W-side)/2,y:W===H?103:H>W?280:(H-side)/2,w:side,h:side};}
const landscape=()=>W>H; const square=()=>W===H;
// Gameplay always uses the same square. Presentation rotates coordinates by 90 degrees in landscape.
function worldPoint(u,v){return landscape()?{x:arena.x+v,y:arena.y+arena.h-u}:{x:arena.x+u,y:arena.y+v};}
function makeBall(id,team,key,x,y,angle){let c=classes[key],v=c.speed;return{id,team,key,x,y,vx:Math.cos(angle)*v,vy:Math.sin(angle)*v,r:BALL_RADIUS,hp:c.hp,max:c.hp,angle:rng()*TAU-(landscape()?Math.PI/2:0),spin:rng()<.5?-1:1,openAngle:angle,openHintUntil:.65,spinHintUntil:0,cool:.2+rng()*.35,contact:0,flash:0,slow:0,stun:0,burn:0,burnOwner:null,damage:0,taken:0,kills:0,landed:0,blocked:0,dashCool:c.dash?R15.initial:0,dashTime:0,dashHit:false,lungeCool:c.clinger?LUNGE.initial:0,lunge:null,buildCool:c.architect?BLUEPRINT.initial:0,ultCool:c.architect?ULT.initial:0,cast:null,assemblyCool:c.school?ASSEMBLY.initial:0,heartCool:c.love?HEART.initial:0,heartCast:null,bankCool:c.frogger?BANK.initial:0,bankCast:null,bankTextUntil:0,quizCool:c.physics?QUIZ.initial:0,quizCast:null,quizSerial:0,stickSwing:null,stickCombo:null,stickDirection:1,stickComboCool:c.stick?STICK.comboInitial:0,musicBeat:0,musicFlashUntil:0,musicCool:c.music?MUSIC.initial:0,musicCast:null,musicQuoteUntil:0,loveNext:LOVE.firstThrow,loveThrows:0,loveStacks:0,loveDamage:0,loveDamageAt:0,reelCool:c.angler?REEL.initial:0,reelImmuneUntil:0,throwUntil:0,sharkCool:c.angler?SHARK.initial:0,clingCool:c.clinger?CLING.initial:0,clingImmune:0,wallContact:0,trail:[]};}
// Every fresh scene gets its own seed by default. Pausing, resuming and Hosted UI never reseed.
function freshSeed(){const v=new Uint32Array(1);if(globalThis.crypto?.getRandomValues)globalThis.crypto.getRandomValues(v);else v[0]=Math.floor(Math.random()*4294967296);return v[0]===settings.seed?(v[0]+1)>>>0:v[0];}
function reset(keepMusic=false){applyBalance();stopSkillAudio();acc=0;if(settings.autoSeed)settings.seed=freshSeed();state={phase:'ready',frozen:false,paused:false,elapsed:0,introT:0,endT:0,winner:null,reason:'',matchSeed:settings.seed>>>0,rng:settings.seed>>>0,balls:[],shots:[],bankShots:[],bikes:[],walls:[],furniture:[],loveMarks:[],loveFlights:[],hearts:[],assembly:[],quizzes:[],musicWaves:[],hooks:[],clings:[],reels:[],sharks:[],particles:[],floats:[],shake:0,hits:0,events:[]};let n=settings.mode==='2v2'?2:1;for(let team=0;team<2;team++)for(let i=0;i<n;i++){let f=n===1?.5:(i===0?.30:.70),pos=worldPoint(arena.w*f,arena.h*(team===0?.23:.77)),opening=rng()*TAU;state.balls.push(makeBall(team*2+i,team,settings[(team===0?'a':'b')+(i+1)],pos.x,pos.y,opening));}if(!keepMusic)syncMusic();draw();syncUI();}
function start(){if(state.phase==='ready'){stopSkillAudio();state.phase=settings.intro?'intro':'fight';state.introT=0;state.paused=false;}else if(state.phase==='end'){reset(true);start();return;}else {const wasPaused=state.paused||state.frozen;state.paused=false;state.frozen=false;if(wasPaused)resumeBikeAudio();}syncMusic();syncUI();}
function restart(){reset(true);start();}
function pause(){if(['intro','fight'].includes(state.phase)){if(state.frozen){state.frozen=false;state.paused=false;}else state.paused=!state.paused;if(state.paused)stopSkillAudio();else resumeBikeAudio();syncMusic();syncUI();}}
function alive(){return state.balls.filter(b=>b.hp>0);}
function target(b){let best=null,dist=Infinity;for(const t of state.balls){if(t.team===b.team||t.hp<=0)continue;let d=(t.x-b.x)**2+(t.y-b.y)**2;if(d<dist){best=t;dist=d;}}return best;}
function distSegment(px,py,x1,y1,x2,y2){let dx=x2-x1,dy=y2-y1,t=clamp(((px-x1)*dx+(py-y1)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(px-x1-t*dx,py-y1-t*dy);}
function practiceMode(){return settings.practice&&state.balls.some(b=>classes[b.key].immortal);}
function hit(source,t,amount,kind='hit'){if(t.hp<=0)return;const tc=classes[t.key],dot=kind==='burn'||kind==='love';let guard=false;if(source&&tc.guard&&!dot&&kind!=='reel'){let angle=Math.atan2(source.y-t.y,source.x-t.x);guard=Math.cos(angle-t.angle)>.40;if(guard){t.blocked++;burst(t.x,t.y,'#a9f5ff',12);}}let pressure=settings.pressure&&!practiceMode()?1+Math.max(0,state.elapsed/settings.timeLimit-.60)*1.5:1;let d=amount*(tc.armor||1)*(guard?.48:1)*(dot||kind==='furniture'?1:pressure);// The architect cannot move while casting; protect only periodic damage during that cast.
if(tc.architect&&t.cast&&dot)d*=ULT.dotDamageFactor;
// Only third-party direct hits during a hook-spin qualify, not the grabbed opponent's counterattack.
if(source&&source.team!==t.team&&tc.angler&&!dot&&state.reels.some(p=>p.owner===t.id&&p.target!==source.id))d*=REEL.outsideDamageFactor;
let actual=tc.immortal?d:Math.min(t.hp,d);t.taken+=actual;if(!tc.immortal)t.hp=Math.max(0,t.hp-d);if(kind!=='love')t.flash=kind==='reel'?Math.max(t.flash,.09):.15;if(source){source.damage+=actual;if(!dot&&!guard)source.landed++;if(t.hp===0)source.kills++;if(source.hp>0&&classes[source.key].heal&&!dot)source.hp=Math.min(source.max,source.hp+actual*classes[source.key].heal);}if(kind!=='love')state.hits++;if(t.hp===0){state.events.unshift({text:classes[t.key].name+' KO',team:t.team,time:state.elapsed});state.events.length=Math.min(3,state.events.length);}if(!dot){const reel=kind==='reel';state.shake=Math.min(7,state.shake+(reel?.45:2));burst(t.x,t.y,classes[t.key].color,t.hp===0?28:(reel?4:8));if(settings.showDamage&&state.floats.length<60)state.floats.push({x:t.x+(reel?(Math.random()-.5)*12:0),y:t.y-(reel?14:25),text:(guard?'BLOCK ':'−')+Math.max(1,Math.round(actual)),life:reel?.42:.7,color:reel?'#9eefff':'#fff3d4'});if(!reel&&(t.hp===0||guard||(kind!=='mallet'&&kind!=='ranatNote')))actionSound(t.hp===0?'ko':guard?'guard':'impact');}if(t.hp===0){burst(t.x,t.y,teamColors[t.team],35);}}
// Cosmetic randomness is isolated from deterministic simulation RNG.
function burst(x,y,color,count){
 if(!settings.effects)return;
 const particles=state.particles;
 if(count>=8&&particles.length<220){
   const duration=count>=24?.36:.24;
   particles.push({x,y,vx:0,vy:0,r:count>=24?59:31,life:duration,duration,color,ring:true});
 }
 for(let i=0;i<count&&particles.length<220;i++){
   const angle=Math.random()*TAU,speed=55+Math.random()*175,duration=.14+Math.random()*.34;
   particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:duration,duration,
     color:i%5===0?'#fff0c7':color,r:1+Math.random()*2.1});
 }
}
function finish(winner,reason){for(const b of state.balls)flushLoveDamage(b);stopSkillAudio();state.bikes.length=0;state.bankShots.length=0;state.walls.length=0;state.furniture.length=0;state.loveMarks.length=0;state.loveFlights.length=0;state.hearts.length=0;state.assembly.length=0;state.quizzes.length=0;state.musicWaves.length=0;for(const b of state.balls){b.cast=null;b.heartCast=null;b.bankCast=null;b.quizCast=null;b.stickSwing=null;b.stickCombo=null;b.musicCast=null;b.musicQuoteUntil=0;stopLunge(b);b.loveStacks=0;b.loveDamage=0;}state.hooks.length=0;state.clings.length=0;state.reels.length=0;state.sharks.length=0;state.phase='end';state.winner=winner;state.reason=reason;state.endT=0;state.paused=false;syncMusic();actionSound(winner===null?'draw':'victory');syncUI();}
function biteOnce(owner,target,factor=1){
 if(owner.hp<=0||target.hp<=0)return false;
 hit(owner,target,classes[owner.key].biteDamage*factor,'bite');owner.biteText='งั้ม!';owner.biteTextUntil=state.elapsed+.23;actionSound('bite');return true;
}
function startCling(owner,target){if(!owner||!target||owner.team===target.team||owner.hp<=0||target.hp<=0)return;const c=classes[owner.key];if(!c.clinger||owner.clingCool>0||target.clingImmune>0||owner.stun>0||owner.cast||target.cast||segmentBlocked(owner.x,owner.y,target.x,target.y,0,owner.id,owner.team)||state.reels.some(p=>p.owner===owner.id||p.target===owner.id||p.owner===target.id||p.target===target.id))return;if(state.clings.some(p=>p.owner===owner.id||p.target===owner.id||p.owner===target.id||p.target===target.id))return;state.clings.push({owner:owner.id,target:target.id,life:CLING.life,bites:[...CLING.bites],attachAngle:Math.atan2(owner.y-target.y,owner.x-target.x),phase:rng()*TAU});owner.clingCool=CLING.cooldown;target.stun=Math.max(target.stun,CLING.stun);target.slow=Math.max(target.slow,CLING.slow);state.events.unshift({text:'KAO · CLING BITE',team:owner.team,time:state.elapsed});state.events.length=Math.min(3,state.events.length);burst(target.x,target.y,'#ffd322',14);}
function updateClings(dt){for(let i=state.clings.length-1;i>=0;i--){const p=state.clings[i],owner=state.balls.find(b=>b.id===p.owner&&b.hp>0),t=state.balls.find(b=>b.id===p.target&&b.hp>0);if(!owner||!t){state.clings.splice(i,1);continue;}if(classes[t.key].angler&&startReel(t,owner))continue;p.life-=dt;p.phase+=dt*19;const off=owner.r+t.r-3+Math.sin(p.phase)*2,attachAngle=p.attachAngle;if(!moveBall(owner,t.x+Math.cos(attachAngle)*off,t.y+Math.sin(attachAngle)*off)||segmentBlocked(owner.x,owner.y,t.x,t.y,0,owner.id,owner.team)){t.clingImmune=CLING.immune;state.clings.splice(i,1);continue;}owner.vx=t.vx*.92;owner.vy=t.vy*.92;owner.angle=Math.atan2(t.y-owner.y,t.x-owner.x);t.slow=Math.max(t.slow,CLING.holdSlow);t.stun=Math.max(t.stun,CLING.holdStun);while(p.bites.length&&p.life<=p.bites[0]){p.bites.shift();biteOnce(owner,t);}if(p.life<=0){const dx=t.x-owner.x,dy=t.y-owner.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,sep=CLING.releaseKick;owner.vx-=ux*sep;owner.vy-=uy*sep;t.vx+=ux*sep;t.vy+=uy*sep;t.clingImmune=CLING.immune;burst(t.x,t.y,'#fff2a8',10);t.biteText='อี๋๋๋๋๋';t.biteTextUntil=state.elapsed+.9;state.clings.splice(i,1);}}}
// Short committed movement burst: no teleport, homing or separate damage.
function stopLunge(b,cap=true){if(!b.lunge)return;b.lunge=null;if(cap){const speed=Math.hypot(b.vx,b.vy),limit=classes[b.key].speed;if(speed>limit){b.vx*=limit/speed;b.vy*=limit/speed;}}}
function lungeConstrained(b){return state.clings.some(p=>p.owner===b.id||p.target===b.id)||state.reels.some(p=>p.owner===b.id||p.target===b.id);}
function startLunge(b,t){
 if(!classes[b.key].clinger||!t||t.hp<=0||t.team===b.team||b.hp<=0||b.lunge||b.lungeCool>0||b.clingCool>0||b.stun>0||state.elapsed<b.throwUntil||lungeConstrained(b))return false;
 const dx=t.x-b.x,dy=t.y-b.y,d=Math.hypot(dx,dy);
 if(d<LUNGE.min||d>LUNGE.max)return false;
 const distance=Math.min(LUNGE.distance,(d-b.r-t.r)*LUNGE.fraction);
 const ux=dx/d,uy=dy/d;
 if(firstWall(b.x,b.y,b.x+ux*distance,b.y+uy*distance,b.r,b.id,b.team))return false;
 b.lunge={ux,uy,time:LUNGE.duration,speed:distance/LUNGE.duration};b.lungeCool=LUNGE.cooldown;
 event(b,'KAO · SHORT LUNGE');actionSound('lunge');burst(b.x,b.y,'#ffe284',9);return true;
}
function advanceLunge(b,dt){
 const p=b.lunge;if(!p)return false;
 if(b.hp<=0||b.stun>0||state.elapsed<b.throwUntil||lungeConstrained(b)){stopLunge(b,state.elapsed>=b.throwUntil&&!lungeConstrained(b));return false;}
 const time=Math.min(dt,p.time),factor=(b.slow>0?COMBAT.slowFactor:1)*loveSpeedFactor(b.loveStacks);
 b.vx=p.ux*p.speed*factor;b.vy=p.uy*p.speed*factor;
 const moved=moveBall(b,b.x+b.vx*time,b.y+b.vy*time,true);p.time-=time;
 if(!moved||b.vx*p.ux+b.vy*p.uy<=0||p.time<=1e-8)stopLunge(b);
 return true;
}
function summonBike(b,t){
 const a=arena,dx=t.x-b.x,dy=t.y-b.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
 // Spawn a separate motorcycle behind the caster; only the motorcycle accelerates.
 let x=clamp(b.x-ux*R15.spawnBack,a.x+20,a.x+a.w-20),y=clamp(b.y-uy*R15.spawnBack,a.y+20,a.y+a.h-20);if(segmentBlocked(b.x,b.y,x,y,R15.wallRadius,null,b.team)){x=b.x;y=b.y;}
 const lead=Math.min(R15.leadMax,Math.hypot(t.x-x,t.y-y)/R15.speed)*R15.leadFactor;
 const angle=Math.atan2(t.y+t.vy*lead-y,t.x+t.vx*lead-x);
 const bike={owner:b.id,team:b.team,x,y,vx:Math.cos(angle)*R15.speed,vy:Math.sin(angle)*R15.speed,angle,life:R15.life,canBreakWall:true};state.bikes.push(bike);
 state.events.unshift({text:'KAO · R15 SUMMON',team:b.team,time:state.elapsed});state.events.length=Math.min(3,state.events.length);
 burst(x,y,'#ffd322',16);playSkillAudio(bike);
}
function removeBike(i){const p=state.bikes[i];if(p)stopSkillAudio(p);state.bikes.splice(i,1);}
function updateBikes(dt,bs){const a=arena;for(let i=state.bikes.length-1;i>=0;i--){const p=state.bikes[i],ox=p.x,oy=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;
  let barrier=firstWall(ox,oy,p.x,p.y,R15.wallRadius,null,p.team);
  if(barrier&&p.canBreakWall&&!barrier.wall.large&&barrier.wall.team!==p.team){
   wallDamage(barrier.wall,barrier.wall.hp,ox+(p.x-ox)*barrier.t,oy+(p.y-oy)*barrier.t);
   p.canBreakWall=false;
   burst(ox+(p.x-ox)*barrier.t,oy+(p.y-oy)*barrier.t,'#c6b1ff',18);
   event(p,'KAO · R15 WALL BREAK');
   barrier=firstWall(ox,oy,p.x,p.y,R15.wallRadius,null,p.team);
  }
  if(barrier){
   blockProjectile(p,ox,oy,classes.kao.bikeDamage,R15.wallRadius,barrier);
   event(barrier.wall,'KLA WALL BLOCKED R15');
   removeBike(i);continue;
  }
  const victims=bs.filter(t=>t.hp>0&&t.team!==p.team&&distSegment(t.x,t.y,ox,oy,p.x,p.y)<t.r+R15.hitRadius).sort((u,v)=>Math.hypot(u.x-ox,u.y-oy)-Math.hypot(v.x-ox,v.y-oy));
 if(victims.length){const t=victims[0],owner=state.balls.find(b=>b.id===p.owner);hit(owner,t,classes[owner.key].bikeDamage,'bike');t.stun=Math.max(t.stun,R15.stun);t.vx+=p.vx*R15.kickFactor;t.vy+=p.vy*R15.kickFactor;burst(t.x,t.y,'#ffd322',26);removeBike(i);}
 else if(p.life<=0||p.x<a.x-R15.exitMargin||p.x>a.x+a.w+R15.exitMargin||p.y<a.y-R15.exitMargin||p.y>a.y+a.h+R15.exitMargin)removeBike(i);
}}
 // Continuous collision against a wall capsule, not only final overlap.
 function wallGap(w,x,y){return distSegment(x,y,w.x1,w.y1,w.x2,w.y2);}
 function wallActive(w){return w.large?state.balls.some(b=>b.id===w.owner&&b.hp>0&&b.cast===w.cast&&b.cast!==null):w.hp>0&&w.life>0;}
 function sweepWall(w,x,y,ex,ey,r){
  const dx=ex-x,dy=ey-y,L=Math.hypot(w.x2-w.x1,w.y2-w.y1),ux=(w.x2-w.x1)/L,uy=(w.y2-w.y1)/L,nx=-uy,ny=ux;
  const px=x-w.x1,py=y-w.y1,u=px*ux+py*uy,v=px*nx+py*ny,du=dx*ux+dy*uy,dv=dx*nx+dy*ny,R=r+7;
  let best=null;
  function check(t,a,b){if(t< -1e-8||t>1+1e-8||dx*a+dy*b>=-1e-8)return;t=clamp(t,0,1);if(!best||t<best.t)best={t,nx:a,ny:b,wall:w};}
  const q=clamp(u,0,L),ax=px-q*ux,ay=py-q*uy,len=Math.hypot(ax,ay);
  if(len<R-1e-6){const a=len>1e-8?ax/len:nx,b=len>1e-8?ay/len:ny;if(dx*a+dy*b<0)return {t:0,nx:a,ny:b,wall:w};}
  if(Math.abs(dv)>1e-9)for(const sign of [-1,1]){const t=(sign*R-v)/dv,along=u+du*t;if(along>=0&&along<=L)check(t,nx*sign,ny*sign);}
  const aa=dx*dx+dy*dy;if(aa>1e-12)for(const [cx,cy] of [[w.x1,w.y1],[w.x2,w.y2]]){const fx=x-cx,fy=y-cy,bb=fx*dx+fy*dy,cc=fx*fx+fy*fy-R*R,disc=bb*bb-aa*cc;if(disc>=0){const t=(-bb-Math.sqrt(disc))/aa,ax=fx+dx*t,ay=fy+dy*t,len=Math.hypot(ax,ay);if(len>1e-8)check(t,ax/len,ay/len);}}
  return best;
 }
 function firstWall(x,y,ex,ey,r=0,ignoreOwner=null,friendlyTeam=null){let best=null;for(const w of state.walls){if(w.owner===ignoreOwner||!wallActive(w)||(friendlyTeam!==null&&w.team===friendlyTeam))continue;const h=sweepWall(w,x,y,ex,ey,r);if(h&&(!best||h.t<best.t))best=h;}return best;}
 function segmentBlocked(x,y,ex,ey,r=0,ignoreOwner=null,friendlyTeam=null){return state.walls.some(w=>w.owner!==ignoreOwner&&wallActive(w)&&(friendlyTeam===null||w.team!==friendlyTeam)&&(wallGap(w,x,y)<r+7||wallGap(w,ex,ey)<r+7||sweepWall(w,x,y,ex,ey,r)));}
 function moveBall(b,x,y,bounce=false){const a=arena,ox=b.x,oy=b.y,ex=clamp(x,a.x+b.r,a.x+a.w-b.r),ey=clamp(y,a.y+b.r,a.y+a.h-b.r),h=firstWall(ox,oy,ex,ey,b.r,classes[b.key].architect?b.id:null,b.team);
  if(h){const t=Math.max(0,h.t-1e-5);b.x=ox+(ex-ox)*t;b.y=oy+(ey-oy)*t;if(bounce){const vn=b.vx*h.nx+b.vy*h.ny;if(vn<0){b.vx-=1.94*vn*h.nx;b.vy-=1.94*vn*h.ny;if(b.wallContact<=0&&h.wall.team!==b.team){wallDamage(h.wall,Math.min(12,Math.max(4,-vn/28)),b.x,b.y);b.wallContact=.3;}}}return false;}
  b.x=ex;b.y=ey;if(bounce){if(x<ex&&b.vx<0||x>ex&&b.vx>0)b.vx=-b.vx;if(y<ey&&b.vy<0||y>ey&&b.vy>0)b.vy=-b.vy;}return true;
 }
 // Ordinary blueprint skill: one defensive wall plus one independently random wall.
 // BLUEPRINT timing and dimensions are defined in balance.js.
 function constructWall(b,t){const a=arena,dx=t.x-b.x,dy=t.y-b.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,margin=BLUEPRINT.half+8;
  const living=alive(),old=state.walls.filter(w=>wallActive(w)&&(w.owner!==b.id||w.large));
  function candidate(x,y,angle,extra=[]){const hx=Math.cos(angle)*BLUEPRINT.half,hy=Math.sin(angle)*BLUEPRINT.half,w={owner:b.id,team:b.team,x1:x-hx,y1:y-hy,x2:x+hx,y2:y+hy,hp:BLUEPRINT.hp,life:BLUEPRINT.life,large:false};
   if(living.some(o=>o.id!==b.id&&wallGap(w,o.x,o.y)<o.r+9))return null;
   if([...old,...extra].some(o=>wallGap(o,x,y)<45||wallGap(o,w.x1,w.y1)<18||wallGap(o,w.x2,w.y2)<18||wallGap(w,o.x1,o.y1)<18||wallGap(w,o.x2,o.y2)<18||sweepWall(o,w.x1,w.y1,w.x2,w.y2,0)))return null;
   return w;
  }
  let front=null,random=null;
  for(const dist of [100,75,130,155,55,185,220]){const x=clamp(b.x+ux*dist,a.x+margin,a.x+a.w-margin),y=clamp(b.y+uy*dist,a.y+margin,a.y+a.h-margin);if((x-b.x)*ux+(y-b.y)*uy< b.r+8)continue;front=candidate(x,y,Math.atan2(ux,-uy));if(front){front.blueprint='front';break;}}
  if(!front)return false;
  for(let i=0;i<240;i++){const x=a.x+margin+rng()*(a.w-2*margin),y=a.y+margin+rng()*(a.h-2*margin);random=candidate(x,y,rng()*Math.PI,[front]);if(random){random.blueprint='random';break;}}
  if(!random)return false;
  state.walls=state.walls.filter(o=>o.owner!==b.id||o.large);state.walls.push(front,random);event(b,'KLA · BLUEPRINT WALL ×2');for(const w of [front,random])burst((w.x1+w.x2)/2,(w.y1+w.y2)/2,'#c6b1ff',16);actionSound('build');return true;
 }
 function event(b,label){state.events.unshift({text:label,team:b.team,time:state.elapsed});state.events.length=Math.min(3,state.events.length);}
 function wallDamage(w,damage,x,y){if(w.large){burst(x,y,'#e5d5ff',5);return false;}w.hp=Math.max(0,w.hp-Math.max(0,damage));burst(x,y,'#c6b1ff',w.hp<=0?18:5);return w.hp<=0;}
 function blockProjectile(p,ox,oy,damage,r,h=firstWall(ox,oy,p.x,p.y,r,p.owner,p.team)){if(!h)return false;const x=ox+(p.x-ox)*h.t,y=oy+(p.y-oy)*h.t;p.x=x;p.y=y;wallDamage(h.wall,h.wall.team===p.team?0:damage,x,y);return true;}
 function updateWalls(dt){for(const w of state.walls){if(w.large)w.hp=Infinity;else w.life-=dt;}state.walls=state.walls.filter(w=>wallActive(w));}
 // Intersect an infinite line with the actual square. Both ends touch its perimeter.
 function fullLine(x,y,angle){const a=arena,dx=Math.cos(angle),dy=Math.sin(angle),pts=[];if(Math.abs(dx)>1e-9)for(const xx of [a.x,a.x+a.w]){const yy=y+(xx-x)*dy/dx;if(yy>=a.y-1e-7&&yy<=a.y+a.h+1e-7)pts.push([xx,clamp(yy,a.y,a.y+a.h)]);}if(Math.abs(dy)>1e-9)for(const yy of [a.y,a.y+a.h]){const xx=x+(yy-y)*dx/dy;if(xx>=a.x-1e-7&&xx<=a.x+a.w+1e-7)pts.push([clamp(xx,a.x,a.x+a.w),yy]);}let best=null,max=0;for(const p of pts)for(const q of pts){const l=Math.hypot(p[0]-q[0],p[1]-q[1]);if(l>max){max=l;best={x1:p[0],y1:p[1],x2:q[0],y2:q[1]};}}if(!best)return null;const opposite=(Math.abs(best.x1-best.x2)>=a.w-1e-6||Math.abs(best.y1-best.y2)>=a.h-1e-6);return opposite?best:null;}
 function makeLongWall(b){const a=arena;for(let i=0;i<240;i++){const x=a.x+a.w*(.12+rng()*.76),y=a.y+a.h*(.12+rng()*.76),angle=rng()*Math.PI,w=fullLine(x,y,angle);if(!w||alive().some(o=>wallGap(w,o.x,o.y)<o.r+10))continue;
  if(state.walls.some(o=>o.large&&wallActive(o)&&wallGap(o,x,y)<32&&Math.abs(Math.sin(angle-Math.atan2(o.y2-o.y1,o.x2-o.x1)))<.15))continue;
  Object.assign(w,{owner:b.id,team:b.team,large:true,hp:Infinity,cast:b.cast});state.walls.push(w);burst((w.x1+w.x2)/2,(w.y1+w.y2)/2,'#e5d5ff',20);actionSound('build',1+i%4*.09);return true;}return false;}
 const furnitureKinds=['sofa','chair','table','lamp','cabinet','bed','shelf','stool'];
 function startUltimate(b){if(b.cast||b.hp<=0||b.stun>0||!target(b)||state.clings.some(p=>p.owner===b.id||p.target===b.id)||state.reels.some(p=>p.owner===b.id||p.target===b.id))return false;b.cast={walls:0,total:4+Math.floor(rng()*5),sent:0,next:0,age:0,resumeVx:b.vx,resumeVy:b.vy};b.vx=b.vy=0;b.trail.length=0;b.ultCool=ULT.cooldown;event(b,'KLA · ARCHITECT ULTIMATE');return true;}
 // Ending a cast removes only that caster's ultimate walls, never normal walls or another caster's walls.
 function endUltimate(b,cancelled=false){const c=b.cast;if(!c)return;b.cast=null;state.walls=state.walls.filter(w=>!(w.large&&w.owner===b.id&&w.cast===c));if(cancelled){state.furniture=state.furniture.filter(p=>p.owner!==b.id||p.landed);}else{b.vx=c.resumeVx*.6;b.vy=c.resumeVy*.6;}}
 function updateUltimate(dt,bs){for(const b of state.balls){if(!b.cast)continue;const c=b.cast;if(b.hp<=0){endUltimate(b,true);continue;}c.age+=dt;c.next-=dt;b.vx=b.vy=0;
  if(c.walls<4){if(c.next<=0&&makeLongWall(b)){c.walls++;c.next=ULT.wallInterval;event(b,'KLA · WALL '+c.walls+'/4');}continue;}
  if(c.sent<c.total&&c.next<=0){const enemies=bs.filter(t=>t.hp>0&&t.team!==b.team);if(enemies.length){const t=enemies[c.sent%enemies.length],rolled=furnitureKinds[Math.floor(rng()*furnitureKinds.length)],house=c.sent===c.total-1,kind=house?'house':rolled;state.furniture.push({owner:b.id,team:b.team,target:t.id,kind,x:t.x,y:t.y,age:0,landed:false,fallTime:house?ULT.houseFallTime:ULT.fallTime,dodge:house?ULT.houseDodge:ULT.dodge,range:house?ULT.houseRange:ULT.range,damage:house?ULT.houseDamage:ULT.damage});c.sent++;c.next=ULT.dropInterval;event(b,house?'KLA · HOUSE FINALE':'KLA · FURNITURE '+c.sent+'/'+c.total);}}
 }
 for(const p of state.furniture){p.age+=dt;const t=state.balls.find(b=>b.id===p.target&&b.hp>0),owner=state.balls.find(b=>b.id===p.owner);
  if(!p.landed&&p.age<p.fallTime-p.dodge&&t){p.x=clamp(t.x,arena.x+10,arena.x+arena.w-10);p.y=clamp(t.y,arena.y+10,arena.y+arena.h-10);}
  if(!p.landed&&p.age>=p.fallTime){p.landed=true;if(owner&&owner.hp>0){for(const v of bs){if(v.hp>0&&v.team!==p.team&&Math.hypot(v.x-p.x,v.y-p.y)<=p.range+v.r*.35)hit(owner,v,p.damage,'furniture');}burst(p.x,p.y,'#e5d5ff',p.kind==='house'?35:15);if(p.kind==='house'){state.shake=Math.max(state.shake,6);actionSound('house');}else actionSound('wood');}}}
 // Resolve after impacts, so the final hit, wall removal and resumed movement share one simulation tick.
 for(const b of state.balls){const c=b.cast;if(!c)continue;if(b.hp<=0)endUltimate(b,true);else if(c.walls===4&&c.sent===c.total&&!state.furniture.some(p=>p.owner===b.id&&!p.landed))endUltimate(b);}
 state.furniture=state.furniture.filter(p=>p.age<p.fallTime+.30);
 }

 // Angler: collision starts a hook-spin that whirls the enemy around TES, while shark remains the burst skill.
 // Persistent floor fields. Each mark has its own exact simulation-time expiry.
 // AY: independent throw clock. Lifetime begins on landing, never on launch.
 function throwLove(owner){
  const margin=LOVE.radius+6;
  const enemy=owner.loveThrows%LOVE.aimEvery===0?target(owner):null;
  const rx=rng(),ry=rng();
  let x,y;
  if(enemy){
   x=clamp(enemy.x+enemy.vx*LOVE.lead+(rx*2-1)*LOVE.scatter,arena.x+margin,arena.x+arena.w-margin);
   y=clamp(enemy.y+enemy.vy*LOVE.lead+(ry*2-1)*LOVE.scatter,arena.y+margin,arena.y+arena.h-margin);
  }else{
   x=arena.x+margin+rx*(arena.w-2*margin);
   y=arena.y+margin+ry*(arena.h-2*margin);
  }
  const p={owner:owner.id,team:owner.team,sx:owner.x,sy:owner.y,x,y,launched:state.elapsed,landAt:state.elapsed+LOVE.flight};
  state.loveFlights.push(p);owner.loveThrows++;
  // First few throws use the faster part of the range, then uniform random gaps.
  // Quantize to 120 Hz: 3 / 5 through 3 / 4 seconds keeps 4–5 landed marks after warmup.
  const min=LOVE.life/LOVE.max,max=owner.loveThrows<4?Math.min(min+.05,LOVE.life/LOVE.min):LOVE.life/LOVE.min;
  const gap=Math.ceil((min+rng()*(max-min))*120-1e-9)/120;
  owner.loveNext=state.elapsed+gap;
  burst(owner.x,owner.y,'#ff9ed6',4);
  return p;
 }
 function loveContains(p,b){return Math.hypot(b.x-p.x,b.y-p.y)<=LOVE.radius+b.r*.2;}
 function loveSpeedFactor(n){return n>0?Math.max(LOVE.minSpeedFactor,LOVE.slowFactor*Math.pow(LOVE.extraSlowFactor,n-1)):1;}
 function flushLoveDamage(b){const amount=b.loveDamage;if(amount<=1e-8)return;
  state.hits++;b.flash=Math.max(b.flash,.08);
  if(settings.showDamage&&state.floats.length<60){const label=amount<.1?amount.toFixed(2):amount.toFixed(1);
   state.floats.push({target:b.id,x:0,y:-65,text:'−'+label,life:.65,color:'#ff9ed6',love:true});}
  b.loveDamage=0;b.loveDamageAt=state.elapsed+LOVE.damageInterval;
 }
 function updateLove(dt,bs){
  const owners=new Map(state.balls.filter(b=>b.hp>0&&classes[b.key].love).map(b=>[b.id,b]));
  // Damage is integrated over active lifetime, including the final partial physics step.
  for(const p of state.loveMarks){const owner=owners.get(p.owner);if(!owner||owner.hp<=0){p.life=0;continue;}
   const end=p.born+LOVE.life,exposure=Math.max(0,Math.min(state.elapsed,end)-Math.max(state.elapsed-dt,p.born));
   if(exposure>0)for(const v of bs){if(v.hp<=0||v.team===p.team||!loveContains(p,v))continue;
    const before=v.taken;hit(owner,v,LOVE.dps*exposure,'love');const dealt=v.taken-before;
    if(dealt>0){if(v.loveDamage<=1e-8&&v.loveDamageAt<=state.elapsed)v.loveDamageAt=state.elapsed+LOVE.damageInterval;v.loveDamage+=dealt;}
   }
   p.life=Math.max(0,end-state.elapsed);
  }
  state.loveMarks=state.loveMarks.filter(p=>owners.get(p.owner)?.hp>0&&p.life>1e-8);
  // Landing is independent from expiration. Fixed flight time preserves random launch spacing.
  const flying=[];
  for(const p of state.loveFlights){if(!(owners.get(p.owner)?.hp>0))continue;
   if(state.elapsed+1e-8>=p.landAt){state.loveMarks.push({owner:p.owner,team:p.team,x:p.x,y:p.y,born:p.landAt,life:LOVE.life,maxLife:LOVE.life});burst(p.x,p.y,'#ff9ed6',7);}
   else flying.push(p);
  }
  state.loveFlights=flying;
  for(const owner of owners.values()){if(owner.hp>0&&state.elapsed+1e-8>=owner.loveNext)throwLove(owner);}
  for(const b of state.balls){b.loveStacks=b.hp>0?state.loveMarks.filter(p=>p.team!==b.team&&loveContains(p,b)).length:0;
   if(b.loveDamage>1e-8&&(state.elapsed+1e-8>=b.loveDamageAt||b.loveStacks===0||b.hp<=0))flushLoveDamage(b);
  }
 }
 // AY ultimate: independent of floor traps and their 4–5 count. Real airborne projectiles.
 function updateHearts(dt,bs){
  for(const b of state.balls){if(!classes[b.key].love)continue;
   if(b.hp<=0){b.heartCast=null;continue;}
   b.heartCool=Math.max(0,b.heartCool-dt);
   const enemy=target(b);
   if(!b.heartCast&&b.heartCool<=1e-8&&enemy&&enemy.hp-b.hp>=HEART.deficit&&b.stun<=0&&!state.reels.some(p=>p.target===b.id)&&!state.clings.some(p=>p.owner===b.id||p.target===b.id)){
    b.heartCast={sent:0,next:state.elapsed};b.heartCool=HEART.cooldown;event(b,'AY · HEART STORM');actionSound('heart');
   }
   const c=b.heartCast;if(!c)continue;
   if(!enemy){b.heartCast=null;continue;}
   if(c.sent<HEART.count&&state.elapsed+1e-8>=c.next){
    const enemies=bs.filter(t=>t.hp>0&&t.team!==b.team),t=enemies[c.sent%enemies.length]||enemy;
    state.hearts.push({owner:b.id,team:b.team,target:t.id,sx:b.x,sy:b.y,x:t.x,y:t.y,launched:state.elapsed,landAt:state.elapsed+HEART.flight,landed:false});
    c.sent++;c.next=state.elapsed+HEART.interval;burst(b.x,b.y,'#ff8bcf',8);actionSound('sparkle',1+c.sent*.06);
   }
   if(c.sent===HEART.count)b.heartCast=null;
  }
  for(const p of state.hearts){if(p.landed)continue;const b=state.balls.find(o=>o.id===p.owner);
   if(!b||b.hp<=0){p.cancelled=true;continue;}
   const t=state.balls.find(o=>o.id===p.target&&o.hp>0);
   if(t&&state.elapsed<p.landAt-HEART.lock){p.x=clamp(t.x+t.vx*HEART.lock*.6,arena.x+12,arena.x+arena.w-12);p.y=clamp(t.y+t.vy*HEART.lock*.6,arena.y+12,arena.y+arena.h-12);}
   if(state.elapsed+1e-8>=p.landAt){p.landed=true;
    for(const v of bs){if(v.hp<=0||v.team===p.team||Math.hypot(v.x-p.x,v.y-p.y)>HEART.radius+v.r*.2)continue;hit(b,v,HEART.damage,'heart');v.slow=Math.max(v.slow,HEART.slow);}
    burst(p.x,p.y,'#ff92d0',22);actionSound('bloom');
   }
  }
  state.hearts=state.hearts.filter(p=>!p.cancelled&&(!p.landed||state.elapsed<p.landAt+HEART.fade));
 }
 function startReel(owner,target){
  if(!owner||!target||owner.team===target.team||owner.hp<=0||target.hp<=0)return false;
  const c=classes[owner.key],counter=!!classes[target.key].clinger;
  const reverse=counter?state.clings.find(p=>p.owner===target.id&&p.target===owner.id):null;
  if(!c.angler||owner.reelCool>0||(!reverse&&owner.stun>0)||state.elapsed<target.reelImmuneUntil||owner.cast||target.cast||segmentBlocked(owner.x,owner.y,target.x,target.y,0,owner.id,owner.team))return false;
  if(state.clings.some(p=>p!==reverse&&(p.owner===owner.id||p.target===owner.id||p.owner===target.id||p.target===target.id)))return false;
  if(state.reels.some(r=>r.owner===owner.id||r.target===owner.id||r.owner===target.id||r.target===target.id))return false;
  // TES owns motion. KAO's counter-bites are damage/text only, never another position constraint.
  // Transfer remaining bites if an ordinary reverse cling was already active; do not duplicate them.
  const bites=counter?(reverse?reverse.bites.map(at=>Math.max(0,reverse.life-at)):[...REEL.counterBites]):[];
  if(reverse)state.clings.splice(state.clings.indexOf(reverse),1);
  const dir=rng()<.5?-1:1;state.reels.push({owner:owner.id,target:target.id,life:REEL.life,tick:0,angle:Math.atan2(target.y-owner.y,target.x-owner.x),radius:owner.r+target.r+(counter?-1:6),dir,lastVx:0,lastVy:0,counter,bites});owner.spinHintUntil=state.elapsed+REEL.life;owner.spinHint=dir;
  owner.reelCool=c.rate;target.stun=Math.max(target.stun,REEL.stun);target.slow=Math.max(target.slow,REEL.slow);
  if(counter){target.clingCool=Math.max(target.clingCool,CLING.cooldown);event(target,'KAO · COUNTER BITE');}
  event(owner,'TES · HOOK SPIN '+(dir>0?'↻':'↺'));burst(target.x,target.y,'#8beaff',12);actionSound('hook');return true;
 }
 function summonShark(b,t){state.sharks.push({owner:b.id,team:b.team,target:t.id,x:t.x,y:t.y,age:0,bit:false});state.events.unshift({text:'TES · SHARK BITE',team:b.team,time:state.elapsed});state.events.length=Math.min(3,state.events.length);actionSound('dive');}
 function releaseReel(p,owner,t){
 // Start both anti-chain locks at release, not at initial capture.
 t.reelImmuneUntil=state.elapsed+REEL.immune;
  if(p.counter){t.clingCool=Math.max(t.clingCool,REEL.counterRecovery);if(owner&&owner.hp>0&&p.bites.length<3){owner.clingImmune=Math.max(owner.clingImmune,REEL.counterRecovery);owner.biteText='อี๋๋๋๋๋';owner.biteTextUntil=state.elapsed+.9;}}
 if(owner){owner.reelCool=Math.max(owner.reelCool,REEL.minReleaseCooldown);owner.spinHintUntil=0;}
 let vx=p.lastVx,vy=p.lastVy,mag=Math.hypot(vx,vy);
 if(mag<1){vx=-Math.sin(p.angle)*p.dir;vy=Math.cos(p.angle)*p.dir;mag=1;}
 const speed=clamp(mag*REEL.throwFactor,REEL.throwMin,REEL.throwMax);
 t.vx=vx/mag*speed;t.vy=vy/mag*speed;t.throwUntil=state.elapsed+REEL.throwTime;
 burst(t.x,t.y,'#8beaff',16);actionSound('snap',1.25,.7);
 }
 function updateAngler(dt,bs){const a=arena;
 for(let i=state.reels.length-1;i>=0;i--){
 const p=state.reels[i],owner=state.balls.find(b=>b.id===p.owner),t=state.balls.find(b=>b.id===p.target);
 if(!owner||!t||owner.hp<=0||t.hp<=0){if(t&&t.hp>0)releaseReel(p,owner,t);state.reels.splice(i,1);continue;}
 p.life-=dt;p.tick-=dt;const spinRate=12.5+(1-p.life)*4.5;p.angle+=dt*spinRate*p.dir;
 const radius=p.radius+Math.sin((1-p.life)*18)*(p.counter?.75:2),ox=t.x,oy=t.y;
 if(!moveBall(t,owner.x+Math.cos(p.angle)*radius,owner.y+Math.sin(p.angle)*radius)||segmentBlocked(owner.x,owner.y,t.x,t.y,0,owner.id,owner.team)){const vx=(t.x-ox)/dt,vy=(t.y-oy)/dt;if(Math.hypot(vx,vy)>1){p.lastVx=vx;p.lastVy=vy;}releaseReel(p,owner,t);state.reels.splice(i,1);continue;}
 // Use the actual displacement from the most recent constrained physics step.
 // Both clockwise and counterclockwise rotation, owner motion and arena bounds contribute.
 const vx=(t.x-ox)/dt,vy=(t.y-oy)/dt;
 if(Math.hypot(vx,vy)>1){p.lastVx=vx;p.lastVy=vy;}
 t.vx=p.lastVx;t.vy=p.lastVy;t.stun=Math.max(t.stun,REEL.holdStun);t.slow=Math.max(t.slow,REEL.holdSlow);
 if(p.tick<=0){const tickDamage=Math.max(REEL.tickMin,classes[owner.key].damage*REEL.tickFactor);hit(owner,t,tickDamage,'reel');p.tick=REEL.tickInterval;}
  if(p.counter&&owner.hp>0&&t.hp>0){t.angle=Math.atan2(owner.y-t.y,owner.x-t.x);while(p.bites.length&&REEL.life-p.life+1e-9>=p.bites[0]&&owner.hp>0&&t.hp>0){p.bites.shift();biteOnce(t,owner,REEL.counterBiteFactor);}}
  if(p.life<=0||t.hp<=0||owner.hp<=0){if(t.hp>0)releaseReel(p,owner,t);else owner.reelCool=Math.max(owner.reelCool,REEL.minReleaseCooldown);state.reels.splice(i,1);}
 }
 for(let i=state.sharks.length-1;i>=0;i--){const p=state.sharks[i],owner=state.balls.find(b=>b.id===p.owner),t=bs.find(b=>b.id===p.target&&b.hp>0);p.age+=dt;
 if(p.age<SHARK.lock&&t){p.x=clamp(t.x,a.x+20,a.x+a.w-20);p.y=clamp(t.y,a.y+20,a.y+a.h-20);}
 if(!p.bit&&p.age>=SHARK.impact){p.bit=true;let victims=bs.filter(b=>b.hp>0&&b.team!==p.team&&Math.hypot(b.x-p.x,b.y-p.y)<=SHARK.radius+b.r);for(const v of victims){hit(owner,v,classes[owner.key].sharkDamage,'shark');v.stun=Math.max(v.stun,SHARK.stun);v.vy-=SHARK.kick;}burst(p.x,p.y,'#55d8ff',25);actionSound(victims.length?'snap':'dive');}
 if(p.age>=SHARK.life)state.sharks.splice(i,1);}
 }
function updateAssembly(dt,bs){
 for(const b of bs){if(!classes[b.key].school||b.hp<=0)continue;b.assemblyCool=Math.max(0,b.assemblyCool-dt);
 const t=target(b);if(b.assemblyCool===0&&b.stun===0&&!b.cast&&t&&!state.clings.some(p=>p.owner===b.id||p.target===b.id)&&!state.reels.some(p=>p.owner===b.id||p.target===b.id)){b.assemblyCool=ASSEMBLY.cooldown;state.assembly.push({owner:b.id,team:b.team,x:b.x,y:b.y,age:0,fired:false,wave:0,maxR:0,hit:{}});event(b,'INGFA · FULL MAP ASSEMBLY');actionSound('bell');}}
 for(let i=state.assembly.length-1;i>=0;i--){const p=state.assembly[i],b=state.balls.find(o=>o.id===p.owner);if(!p.fired&&(!b||b.hp<=0)){state.assembly.splice(i,1);continue;}p.age+=dt;
 if(!p.fired){p.x=b.x;p.y=b.y;if(p.age>=ASSEMBLY.warning){p.fired=true;const corners=[[arena.x,arena.y],[arena.x+arena.w,arena.y],[arena.x,arena.y+arena.h],[arena.x+arena.w,arena.y+arena.h]];p.maxR=Math.max(...corners.map(c=>Math.hypot(c[0]-p.x,c[1]-p.y)))+40;burst(p.x,p.y,'#9ff1cb',24);actionSound('wave');}}
 else {p.wave=Math.min(p.maxR,p.wave+p.maxR*(dt/ASSEMBLY.travel));
  for(const t of bs){if(t.hp<=0||t.team===p.team||p.hit[t.id])continue;const d=Math.hypot(t.x-p.x,t.y-p.y);if(d<=p.wave+t.r){const norm=clamp(d/p.maxR,0,1);let damage,stun,slow;if(norm<=.25){damage=ASSEMBLY.damageNear;stun=ASSEMBLY.stunNear;slow=ASSEMBLY.slowNear;}else if(norm<=.5){damage=ASSEMBLY.damageMid;stun=ASSEMBLY.stunMid;slow=ASSEMBLY.slowMid;}else if(norm<=.75){damage=ASSEMBLY.damageFar;stun=ASSEMBLY.stunFar;slow=ASSEMBLY.slowFar;}else{damage=ASSEMBLY.damageEdge;stun=ASSEMBLY.stunEdge;slow=ASSEMBLY.slowEdge;}hit(b,t,damage,'assembly');t.stun=Math.max(t.stun,stun);t.slow=Math.max(t.slow,slow);p.hit[t.id]=1;}}
 }
 if(p.fired&&p.wave>=p.maxR&&p.age>=ASSEMBLY.warning+ASSEMBLY.travel+ASSEMBLY.fade)state.assembly.splice(i,1);}}
// Equations are the quiz-sheet artwork, not player prompts or random right/wrong outcomes.
 const QUIZ_QUESTIONS=[
  ['u=24 m/s · a=−3 m/s²','t=5 s · s=?'],
  ['m=2 kg · v=6 m/s','k=80 N/m · xₘₐₓ=?'],
  ['m=3 kg · r=2 m','v=8 m/s · Fᶜ=?'],
  ['v₀=20 m/s · θ=30°','g=10 m/s² · R=?'],
  ['m=4 kg · h=5 m','g=10 m/s² · Eₚ=?'],
  ['R₁=6Ω · R₂=3Ω ∥','V=12 V · I=?'],
  ['f=250 Hz · λ=1.36 m','v=?'],
  ['u=−15 cm · f=10 cm','1/f=1/v−1/u · v=?']
 ];
 function updateQuiz(dt,bs){
  for(const b of state.balls){
   if(!classes[b.key].physics)continue;
   if(b.hp<=0){b.quizCast=null;continue;}
   b.quizCool=Math.max(0,b.quizCool-dt);
   const free=b.stun<=0&&!b.cast&&!state.clings.some(p=>p.owner===b.id||p.target===b.id)&&!state.reels.some(p=>p.owner===b.id||p.target===b.id);
   const enemies=bs.filter(t=>t.hp>0&&t.team!==b.team);
   if(!b.quizCast&&b.quizCool<=1e-8&&free&&enemies.length){b.quizCast={sent:0,next:state.elapsed};b.quizCool=QUIZ.cooldown;event(b,'NUENG · QUIZ');actionSound('quizBell');}
   const c=b.quizCast;if(!c)continue;
   if(!free||!enemies.length){b.quizCast=null;continue;}
   if(state.elapsed+1e-8>=c.next){
    const ordered=enemies.slice().sort((a,z)=>Math.hypot(a.x-b.x,a.y-b.y)-Math.hypot(z.x-b.x,z.y-b.y)||a.id-z.id);
    const t=ordered[c.sent%ordered.length],question=QUIZ_QUESTIONS[(state.matchSeed+b.quizSerial++)%QUIZ_QUESTIONS.length];
    state.quizzes.push({owner:b.id,team:b.team,target:t.id,x:t.x,y:t.y,question,launched:state.elapsed,landAt:state.elapsed+QUIZ.flight,landed:false});
    c.sent++;c.next+=QUIZ.interval;actionSound('quizPaper');
    if(c.sent>=QUIZ.count)b.quizCast=null;
   }
  }
  for(const p of state.quizzes){
   if(p.landed)continue;
   const owner=state.balls.find(b=>b.id===p.owner&&b.hp>0);
   if(!owner){p.cancelled=true;continue;}
   const t=state.balls.find(b=>b.id===p.target&&b.hp>0);
   if(state.elapsed<p.landAt-QUIZ.dodge&&t){p.x=clamp(t.x,arena.x+12,arena.x+arena.w-12);p.y=clamp(t.y,arena.y+12,arena.y+arena.h-12);}
   if(state.elapsed+1e-8>=p.landAt){
    p.landed=true;
    for(const v of bs){if(v.hp<=0||v.team===p.team||Math.hypot(v.x-p.x,v.y-p.y)>QUIZ.radius+v.r*.2)continue;hit(owner,v,QUIZ.damage,'quiz');v.stun=Math.max(v.stun,QUIZ.stun);}
    burst(p.x,p.y,'#b6f7d9',18);actionSound('quizImpact');
   }
  }
  state.quizzes=state.quizzes.filter(p=>!p.cancelled&&(!p.landed||state.elapsed<p.landAt+QUIZ.fade));
 }
// The center of the red hand travels on an arc around MINT. The displayed weapon
// uses the same reach/angle, so misses, walls and movement are real, not random rolls.
// Keep the long weapon near its effective range instead of charging into contact.
function approachDirection(c,dist,closing=1){
 if(c.stick&&STICK.retreatFactor>0){
  if(dist<STICK.retreatDistance)return closing>0?-STICK.retreatFactor:STICK.holdFactor;
  if(dist<STICK.holdDistance)return STICK.holdFactor;
 }
 return c.type==='shot'&&dist<150?-0.22:c.type==='shot'?0.10:1;
}
// SIRAT: two beats, striking at close range or sending a note farther away.
function musicStrike(b,t,angle){
 const c=classes[b.key],beat=b.musicBeat;
 b.musicBeat=1-beat;b.cool=beat?c.rate-MUSIC.beatGap:MUSIC.beatGap;
 b.musicFlashUntil=state.elapsed+.12;
 actionSound(beat?'ranatMi':'ranatDo',1,.85);
 const d=Math.hypot(t.x-b.x,t.y-b.y);
 if(d<=MUSIC.meleeRange&&!segmentBlocked(b.x,b.y,t.x,t.y,0,b.id,b.team)){
  hit(b,t,c.damage,'mallet');t.slow=Math.max(t.slow,c.slow);const ux=(t.x-b.x)/(d||1),uy=(t.y-b.y)/(d||1);t.vx+=ux*MUSIC.meleeKick;t.vy+=uy*MUSIC.meleeKick;
  burst(t.x,t.y,'#ffd68c',7);return true;
 }
 const sx=b.x+Math.cos(angle)*(b.r+9),sy=b.y+Math.sin(angle)*(b.r+9);
 if(!segmentBlocked(b.x,b.y,sx,sy,MUSIC.noteRadius,b.id,b.team))state.shots.push({owner:b.id,team:b.team,key:b.key,x:sx,y:sy,vx:Math.cos(angle)*c.bullet,vy:Math.sin(angle)*c.bullet,life:COMBAT.shotLife,beat});
 return false;
}
function musicFree(b){return b.hp>0&&b.stun<=0&&!b.cast&&state.elapsed>=b.throwUntil&&!state.clings.some(p=>p.owner===b.id||p.target===b.id)&&!state.reels.some(p=>p.owner===b.id||p.target===b.id);}
function updateMusic(dt,bs){
 for(const b of state.balls){
  if(!classes[b.key].music)continue;
  b.musicCool=Math.max(0,b.musicCool-dt);
  if(!musicFree(b)){b.musicCast=null;continue;}
  const t=target(b);
  if(!b.musicCast&&b.musicCool<=1e-8&&t&&Math.hypot(t.x-b.x,t.y-b.y)<=MUSIC.triggerRange){
   b.musicCast={sent:0,next:state.elapsed+MUSIC.warning};b.musicCool=MUSIC.cooldown;b.musicQuoteUntil=state.elapsed+.8;actionSound('ranatCharge');event(b,'SIRAT · RHYTHM WAVE');
  }
  const cast=b.musicCast;if(cast&&state.elapsed+1e-8>=cast.next){
   state.musicWaves.push({owner:b.id,team:b.team,x:b.x,y:b.y,age:0,radius:0,hitIds:[],beat:cast.sent});
   actionSound('ranatWave',[1,1.17,1.4][cast.sent]||1,.9);
   cast.sent++;cast.next+=MUSIC.interval;if(cast.sent>=MUSIC.count)b.musicCast=null;
  }
 }
 for(const p of state.musicWaves){
  const b=state.balls.find(q=>q.id===p.owner&&q.hp>0);
  if(!b){p.cancelled=true;continue;}
  const prev=p.radius;p.age+=dt;p.radius=MUSIC.radius*clamp(p.age/MUSIC.travel,0,1);
  if(p.age-dt>=MUSIC.travel)continue;
  for(const t of bs){
   if(t.hp<=0||t.team===p.team||p.hitIds.includes(t.id))continue;
   const d=Math.hypot(t.x-p.x,t.y-p.y);
   if(d>p.radius+t.r||d<prev-t.r)continue;
   p.hitIds.push(t.id);hit(b,t,MUSIC.damage,'music');t.slow=Math.max(t.slow,MUSIC.slow);
   t.vx+=(t.x-p.x)/(d||1)*MUSIC.kick;t.vy+=(t.y-p.y)/(d||1)*MUSIC.kick;burst(t.x,t.y,'#ffda92',8);
  }
 }
 state.musicWaves=state.musicWaves.filter(p=>!p.cancelled&&p.age<MUSIC.travel+MUSIC.fade);
}
function stickTip(b,angle){const r=b.r+STICK.reach-STICK.headRadius;return {x:b.x+Math.cos(angle)*r,y:b.y+Math.sin(angle)*r};}
function stickFree(b){return b.hp>0&&b.stun<=0&&!b.cast&&state.elapsed>=b.throwUntil&&!state.clings.some(p=>p.owner===b.id||p.target===b.id)&&!state.reels.some(p=>p.owner===b.id||p.target===b.id);}
function stickInRange(b,t){return !!t&&t.hp>0&&Math.hypot(t.x-b.x,t.y-b.y)<=b.r+STICK.reach+t.r&&!segmentBlocked(b.x,b.y,t.x,t.y,0,b.id,b.team);}
function beginStick(b,t,combo=false){
 if(!stickFree(b)||!t||t.hp<=0||t.team===b.team||b.stickSwing)return false;
 const c=classes[b.key],aim=Math.atan2(t.y+t.vy*STICK.lead-b.y,t.x+t.vx*STICK.lead-b.x);
 const dir=b.stickDirection;b.stickDirection=-dir;
 b.stickSwing={aim,dir,age:0,combo,spent:false,target:t.id};b.cool=Math.max(b.cool,c.rate);
 b.angle=aim;actionSound('stickWind');return true;
}
function stickAngle(p,age){const h=STICK.arc*.5*p.dir;if(age<STICK.windup)return p.aim-h*clamp(age/STICK.windup,0,1);const f=clamp((age-STICK.windup)/STICK.swing,0,1);return p.aim-h+2*h*f;}
function updateStick(dt,bs){
 for(const b of state.balls){
  const c=classes[b.key];if(!c.stick)continue;
  b.stickComboCool=Math.max(0,b.stickComboCool-dt);
  if(!stickFree(b)){b.stickSwing=null;b.stickCombo=null;continue;}
  const t=target(b);if(!t){b.stickSwing=null;b.stickCombo=null;continue;}
  const p=b.stickSwing;
  if(p){
   const prev=p.age;if(prev<STICK.windup){const goal=state.balls.find(e=>e.id===p.target&&e.hp>0);if(goal)p.aim=Math.atan2(goal.y+goal.vy*STICK.lead-b.y-b.vy*STICK.lead,goal.x+goal.vx*STICK.lead-b.x-b.vx*STICK.lead);}p.age+=dt;b.angle=stickAngle(p,p.age);
   if(!p.spent&&p.age>=STICK.windup&&prev<=STICK.windup+STICK.swing){
    const a0=stickAngle(p,Math.max(prev,STICK.windup)),a1=stickAngle(p,Math.min(p.age,STICK.windup+STICK.swing));
    const u=stickTip(b,a0),v=stickTip(b,a1);
    const block=firstWall(b.x,b.y,v.x,v.y,STICK.headRadius,b.id,b.team)||firstWall(u.x,u.y,v.x,v.y,STICK.headRadius,b.id,b.team);
    if(block){p.spent=true;actionSound('wood',.9,.7);burst(v.x,v.y,'#e1c5a0',5);}
    else{
     const victims=bs.filter(e=>e.hp>0&&e.team!==b.team&&!segmentBlocked(b.x,b.y,e.x,e.y,0,b.id,b.team)&&distSegment(e.x,e.y,u.x,u.y,v.x,v.y)<=e.r+STICK.headRadius).sort((e,f)=>Math.hypot(e.x-v.x,e.y-v.y)-Math.hypot(f.x-v.x,f.y-v.y)||e.id-f.id);
     if(victims.length){
      const e=victims[0],dmg=p.combo?STICK.comboDamage:c.damage,kick=p.combo?STICK.comboKick:STICK.kick;
      hit(b,e,dmg,'stick');const dir=Math.atan2(e.y-b.y,e.x-b.x);e.vx+=Math.cos(dir)*kick;e.vy+=Math.sin(dir)*kick;p.spent=true;
      actionSound('stickSlap',p.combo?1.1:1,.85);burst(v.x,v.y,'#ffad86',10);
     }
    }
   }
   if(p.age+1e-8>=STICK.windup+STICK.swing+STICK.recover)b.stickSwing=null;
  }
  if(b.stickSwing)continue;
  if(b.stickCombo){
   if(b.stickCombo.remaining===0){b.stickCombo=null;}
   else if(state.elapsed+1e-8>=b.stickCombo.next){
    if(beginStick(b,t,true)){b.stickCombo.remaining--;b.stickCombo.next=state.elapsed+STICK.comboInterval;}
    continue;
   }else continue;
  }
  b.angle=Math.atan2(t.y-b.y,t.x-b.x);
  if(!stickInRange(b,t))continue;
  if(b.stickComboCool<=1e-8){b.stickComboCool=STICK.comboCooldown;b.stickCombo={remaining:STICK.comboCount-1,next:state.elapsed+STICK.comboInterval};beginStick(b,t,true);}
  else if(b.cool<=1e-8)beginStick(b,t,false);
 }
}
function bankPlan(b,t){
 const a=arena,r=BANK.radius,l=a.x+r,h=a.x+a.w-r,u=a.y+r,d=a.y+a.h-r;
 const fold=(v,min,max)=>{const w=max-min,k=((v-min)%(2*w)+2*w)%(2*w);return min+(k>w?2*w-k:k);};
 const candidates=[];
 for(const edge of ['left','right','top','bottom']){
  const vertical=edge==='left'||edge==='right',boundary=edge==='left'?l:edge==='right'?h:edge==='top'?u:d;
  let time=.5,plan=null;
  for(let i=0;i<4;i++){
   const px=fold(t.x+t.vx*time,a.x+t.r,a.x+a.w-t.r),py=fold(t.y+t.vy*time,a.y+t.r,a.y+a.h-t.r);
   const mx=vertical?2*boundary-px:px,my=vertical?py:2*boundary-py,dx=mx-b.x,dy=my-b.y,len=Math.hypot(dx,dy),den=vertical?dx:dy;
   if(Math.abs(den)<1e-8||len<1){plan=null;break;}
   const f=(boundary-(vertical?b.x:b.y))/den,wx=b.x+dx*f,wy=b.y+dy*f;
   if(f<=0||f>=1||wx<l-1e-6||wx>h+1e-6||wy<u-1e-6||wy>d+1e-6||len*f<b.r+18){plan=null;break;}
   const ux=dx/len,uy=dy/len,sx=b.x+ux*(b.r+12),sy=b.y+uy*(b.r+12);
   plan={edge,vertical,wx,wy,sx,sy,vx:ux*BANK.speed,vy:uy*BANK.speed,len,blocked:segmentBlocked(b.x,b.y,wx,wy,r,b.id,b.team)||segmentBlocked(wx,wy,px,py,r,b.id,b.team)};
   time=Math.min(1.8,Math.max(.05,(len-b.r-12)/BANK.speed));
  }
  if(plan&&!segmentBlocked(b.x,b.y,plan.sx,plan.sy,r,b.id,b.team))candidates.push(plan);
 }
 candidates.sort((p,q)=>Number(p.blocked)-Number(q.blocked)||p.len-q.len);return candidates[0]||null;
}
function launchBank(b,t){const route=bankPlan(b,t);if(!route)return false;
 state.bankShots.push({owner:b.id,team:b.team,x:route.sx,y:route.sy,vx:route.vx,vy:route.vy,wx:route.wx,wy:route.wy,vertical:route.vertical,bounced:false,life:BANK.life});b.bankTextUntil=state.elapsed+.75;actionSound('frog');return true;
}
function bankSegment(p,x,y,bs){const ox=p.x,oy=p.y,dx=x-ox,dy=y-oy,aa=dx*dx+dy*dy;
 const wall=firstWall(ox,oy,x,y,BANK.radius,p.owner,p.team);let best=null,at=wall?wall.t:Infinity;
 for(const t of bs){if(t.hp<=0||t.team===p.team)continue;const fx=ox-t.x,fy=oy-t.y,cc=fx*fx+fy*fy-(t.r+BANK.radius)**2,bb=fx*dx+fy*dy;let f=cc<=0?0:Infinity;if(cc>0&&aa>1e-10){const disc=bb*bb-aa*cc;if(disc>=0)f=(-bb-Math.sqrt(disc))/aa;}if(f>=0&&f<=1&&f<at){best=t;at=f;}}
 p.x=x;p.y=y;
 if(best){p.x=ox+dx*at;p.y=oy+dy*at;hit(state.balls.find(b=>b.id===p.owner),best,BANK.damage,'bank');burst(p.x,p.y,'#baff83',8);return true;}
 if(wall)return blockProjectile(p,ox,oy,BANK.damage,BANK.radius,wall);return false;
}
function updateBanks(dt,bs){
 for(const b of bs){if(!classes[b.key].frogger)continue;b.bankCool=Math.max(0,b.bankCool-dt);if(b.hp<=0){b.bankCast=null;continue;}
  const t=target(b),free=b.stun<=0&&!state.reels.some(p=>p.target===b.id)&&!state.clings.some(p=>p.owner===b.id||p.target===b.id);
  if(!b.bankCast&&b.bankCool<=1e-8&&t&&free){b.bankCast={left:BANK.count,next:0};b.bankCool=BANK.cooldown;event(b,'PEE · FROG GEOMETRY');}
  if(!b.bankCast)continue;b.bankCast.next-=dt;
  if(b.bankCast.next<=1e-8){if(t&&free)launchBank(b,t);b.bankCast.left--;b.bankCast.next+=BANK.interval;if(b.bankCast.left<=0)b.bankCast=null;}
 }
 for(let i=state.bankShots.length-1;i>=0;i--){const p=state.bankShots[i],a=arena;let remaining=Math.min(dt,p.life);p.life-=dt;let gone=false;
  if(!p.bounced){const reach=Math.hypot(p.wx-p.x,p.wy-p.y)/BANK.speed;if(reach<=remaining+1e-9){gone=bankSegment(p,p.wx,p.wy,bs);remaining=Math.max(0,remaining-reach);if(!gone){p.bounced=true;if(p.vertical)p.vx=-p.vx;else p.vy=-p.vy;burst(p.x,p.y,'#caff98',12);actionSound('bounce');}}}
  if(!gone&&remaining>0){let x=p.x+p.vx*remaining,y=p.y+p.vy*remaining;const l=a.x+BANK.radius,r=a.x+a.w-BANK.radius,u=a.y+BANK.radius,d=a.y+a.h-BANK.radius;let f=1;if(x<l)f=Math.min(f,(l-p.x)/(x-p.x));if(x>r)f=Math.min(f,(r-p.x)/(x-p.x));if(y<u)f=Math.min(f,(u-p.y)/(y-p.y));if(y>d)f=Math.min(f,(d-p.y)/(y-p.y));f=clamp(f,0,1);gone=bankSegment(p,p.x+(x-p.x)*f,p.y+(y-p.y)*f,bs)||f<1;}
  if(gone||p.life<=0)state.bankShots.splice(i,1);
 }
}
 function step(dt){if(state.paused||state.frozen)return;if(state.phase==='intro'){const before=state.introT;state.introT+=dt;introAudio(before,state.introT);if(state.introT>=3.2)state.phase='fight';return;}if(state.phase==='end'){state.endT+=dt;return;}if(state.phase!=='fight')return;state.elapsed+=dt;const a=arena,bs=alive();
for(const b of bs){const c=classes[b.key];b.cool=Math.max(0,b.cool-dt);b.wallContact=Math.max(0,b.wallContact-dt);if(c.architect){b.buildCool=Math.max(0,b.buildCool-dt);b.ultCool=Math.max(0,b.ultCool-dt);}if(c.angler){b.reelCool=Math.max(0,b.reelCool-dt);b.sharkCool=Math.max(0,b.sharkCool-dt);}if(c.clinger){b.clingCool=Math.max(0,b.clingCool-dt);b.lungeCool=Math.max(0,b.lungeCool-dt);if(b.lunge&&(b.stun>0||state.elapsed<b.throwUntil||lungeConstrained(b)))stopLunge(b,state.elapsed>=b.throwUntil&&!lungeConstrained(b));}b.clingImmune=Math.max(0,b.clingImmune-dt);b.contact=Math.max(0,b.contact-dt);b.flash=Math.max(0,b.flash-dt);b.slow=Math.max(0,b.slow-dt);b.stun=Math.max(0,b.stun-dt);if(b.burn>0){let d=Math.min(dt,b.burn);b.burn-=d;let owner=state.balls.find(x=>x.id===b.burnOwner);if(c.immortal){let burn=3*d*(c.armor||1);b.taken+=burn;if(owner)owner.damage+=burn;}else if(b.hp<=3*d*(c.armor||1))hit(owner,b,3*d,'burn');else {let burn=3*d*(c.armor||1);b.hp-=burn;b.taken+=burn;if(owner)owner.damage+=burn;}}if(b.hp<=0||state.reels.some(p=>p.target===b.id)||state.clings.some(p=>p.owner===b.id))continue;
if(b.cast){b.vx=b.vy=0;continue;}if(c.architect&&b.ultCool===0&&startUltimate(b))continue;
const thrown=state.elapsed<b.throwUntil;let v=Math.hypot(b.vx,b.vy);if(v<1){b.vx=c.speed;b.vy=0;v=c.speed;}let enemy=target(b);if(enemy&&settings.assist>0&&b.stun===0&&!thrown){let dx=enemy.x-b.x,dy=enemy.y-b.y,dist=Math.hypot(dx,dy)||1;let direction=approachDirection(c,dist,(b.vx*dx+b.vy*dy)/dist);let accel=settings.assist*(c.type==='shot'?110:(c.approach||210))*direction; b.vx+=dx/dist*accel*dt;b.vy+=dy/dist*accel*dt;v=Math.hypot(b.vx,b.vy)||1;}if(c.dash){b.dashCool=Math.max(0,b.dashCool-dt);if(enemy&&b.stun===0&&b.dashCool===0){summonBike(b,enemy);b.dashCool=c.bikeCooldown;}if(enemy)b.angle=Math.atan2(enemy.y-b.y,enemy.x-b.x);}if(c.clinger&&!b.lunge)startLunge(b,enemy);if(!advanceLunge(b,dt)){let want=c.speed*(b.slow>0?COMBAT.slowFactor:1)*loveSpeedFactor(b.loveStacks)*(b.stun>0?COMBAT.stunFactor:1);let f=clamp((want/v-1)*dt*(thrown?1.15:b.loveStacks>0&&v>want?12:3),-.25,.25);b.vx*=1+f;b.vy*=1+f;moveBall(b,b.x+b.vx*dt,b.y+b.vy*dt,true);}b.angle+=c.spin?c.spin*b.spin*dt*(b.stun>0?.25:1):0;
if(b.x-b.r<a.x){b.x=a.x+b.r;b.vx=Math.abs(b.vx);if(Math.abs(b.vx)>90)actionSound('rim',1,.65);burst(b.x-b.r,b.y,teamColors[b.team],3);}if(b.x+b.r>a.x+a.w){b.x=a.x+a.w-b.r;b.vx=-Math.abs(b.vx);if(Math.abs(b.vx)>90)actionSound('rim',1,.65);burst(b.x+b.r,b.y,teamColors[b.team],3);}if(b.y-b.r<a.y){b.y=a.y+b.r;b.vy=Math.abs(b.vy);if(Math.abs(b.vy)>90)actionSound('rim',1,.65);burst(b.x,b.y-b.r,teamColors[b.team],3);}if(b.y+b.r>a.y+a.h){b.y=a.y+a.h-b.r;b.vy=-Math.abs(b.vy);if(Math.abs(b.vy)>90)actionSound('rim',1,.65);burst(b.x,b.y+b.r,teamColors[b.team],3);}
if(c.love&&enemy&&b.stun===0)b.angle=Math.atan2(enemy.y-b.y,enemy.x-b.x);
if(c.angler&&enemy&&b.stun===0){b.angle=Math.atan2(enemy.y-b.y,enemy.x-b.x);if(b.sharkCool===0){summonShark(b,enemy);b.sharkCool=c.sharkCooldown;}}
if(c.type==='shot'){const t=target(b);if(t){if(c.architect&&b.buildCool===0&&b.stun===0)b.buildCool=constructWall(b,t)?BLUEPRINT.cooldown:BLUEPRINT.retry;let travel=Math.min(COMBAT.shotLeadMax,Math.hypot(t.x-b.x,t.y-b.y)/c.bullet)*COMBAT.shotLeadFactor;b.angle=Math.atan2(t.y+t.vy*travel-b.y,t.x+t.vx*travel-b.x);if(b.cool===0&&b.stun===0&&state.shots.length<100){let angle=b.angle+(rng()-.5)*COMBAT.shotSpread;if(c.music){if(musicFree(b))musicStrike(b,t,angle);}else{b.cool=c.rate;const sx=b.x+Math.cos(angle)*(b.r+9),sy=b.y+Math.sin(angle)*(b.r+9);if(!segmentBlocked(b.x,b.y,sx,sy,c.school?COMBAT.schoolRadius:COMBAT.shotRadius,c.architect?b.id:null,b.team)){actionSound(c.physics?'chalk':c.frogger?'frog':'shot',1,.7);state.shots.push({owner:b.id,team:b.team,key:b.key,x:sx,y:sy,vx:Math.cos(angle)*c.bullet,vy:Math.sin(angle)*c.bullet,life:COMBAT.shotLife});}}}}}
if(settings.effects&&settings.showTrails){if(!b.trail.length||Math.hypot(b.x-b.trail.at(-1)[0],b.y-b.trail.at(-1)[1])>9)b.trail.push([b.x,b.y]);if(b.trail.length>10)b.trail.shift();}else b.trail.length=0;
}
for(let i=0;i<bs.length;i++)for(let j=i+1;j<bs.length;j++){let b=bs[i],t=bs[j];if(b.hp<=0||t.hp<=0||state.reels.some(p=>p.target===b.id||p.target===t.id)||state.clings.some(p=>p.owner===b.id||p.owner===t.id))continue;let dx=t.x-b.x,dy=t.y-b.y,d=Math.hypot(dx,dy),r=b.r+t.r;if(d<r){let nx=d>1e-6?dx/d:1,ny=d>1e-6?dy/d:0,over=(r-d)/2;if(!b.cast)moveBall(b,b.x-nx*over*(t.cast?2:1),b.y-ny*over*(t.cast?2:1));if(!t.cast)moveBall(t,t.x+nx*over*(b.cast?2:1),t.y+ny*over*(b.cast?2:1));if(segmentBlocked(b.x,b.y,t.x,t.y,0,null,b.team===t.team?b.team:null))continue;stopLunge(b);stopLunge(t);if(b.team!==t.team){const first=rng()<.5?b:t,second=first===b?t:b;const tes=classes[b.key].angler&&classes[t.key].clinger?b:classes[t.key].angler&&classes[b.key].clinger?t:null;
 if(tes){const kao=tes===b?t:b;if(!startReel(tes,kao))startCling(kao,tes);}else{startCling(first,second);startReel(first,second);startCling(second,first);startReel(second,first);}}let rel=(b.vx-t.vx)*nx+(b.vy-t.vy)*ny;if(rel>0){let m1=classes[b.key].hp/100,m2=classes[t.key].hp/100,j=1.94*rel/(1/m1+1/m2);b.vx-=j/m1*nx;b.vy-=j/m1*ny;t.vx+=j/m2*nx;t.vy+=j/m2*ny;if(b.team!==t.team&&rel>COMBAT.contactMinSpeed&&b.contact===0&&t.contact===0){b.contact=t.contact=COMBAT.contactCooldown;let dmg=clamp(rel/COMBAT.contactDamageDivisor,COMBAT.contactMinDamage,COMBAT.contactMaxDamage);if(!classes[b.key].immortal)hit(b,t,dmg);if(!classes[t.key].immortal)hit(t,b,dmg);}}}}
for(const b of bs){if(b.hp<=0||state.reels.some(p=>p.target===b.id)||state.clings.some(p=>p.owner===b.id||p.target===b.id))continue;let c=classes[b.key];if(c.type!=='blade'||b.cool>0||b.stun>0)continue;for(const t of bs){if(t.hp<=0||b.team===t.team)continue;let found=false;for(let k=0;k<(c.dual?2:1);k++){let an=b.angle+k*Math.PI,dx=Math.cos(an),dy=Math.sin(an);if(distSegment(t.x,t.y,b.x+dx*(b.r-1),b.y+dy*(b.r-1),b.x+dx*c.reach,b.y+dy*c.reach)<t.r+5){found=true;break;}}if(found&&!segmentBlocked(b.x,b.y,t.x,t.y,0,b.id,b.team)){hit(b,t,c.damage);if(c.stun)t.stun=Math.max(t.stun,c.stun);b.cool=c.rate;let an=Math.atan2(t.y-b.y,t.x-b.x),kick=COMBAT.bladeKick;t.vx+=Math.cos(an)*kick;t.vy+=Math.sin(an)*kick;break;}}}
for(let i=state.shots.length-1;i>=0;i--){let p=state.shots[i],ox=p.x,oy=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;let gone=p.life<=0||p.x<a.x||p.x>a.x+a.w||p.y<a.y||p.y>a.y+a.h;const pr=classes[p.key].music?MUSIC.noteRadius:classes[p.key].school?COMBAT.schoolRadius:COMBAT.shotRadius;if(!gone&&blockProjectile(p,ox,oy,classes[p.key].damage,pr))gone=true;if(!gone){let candidates=bs.filter(t=>t.hp>0&&t.team!==p.team&&distSegment(t.x,t.y,ox,oy,p.x,p.y)<t.r+pr).sort((u,v)=>Math.hypot(u.x-ox,u.y-oy)-Math.hypot(v.x-ox,v.y-oy));if(candidates.length){let t=candidates[0],c=classes[p.key],owner=state.balls.find(b=>b.id===p.owner);hit(owner,t,c.damage,c.music?'ranatNote':'hit');if(c.splash){burst(p.x,p.y,c.color,28);for(const other of bs){if(other!==t&&other.team!==p.team&&other.hp>0&&Math.hypot(other.x-p.x,other.y-p.y)<c.splash)hit(owner,other,c.damage*.42);}}if(c.slow)t.slow=c.music?Math.max(t.slow,c.slow):c.slow;if(c.burn){t.burn=c.burn;t.burnOwner=p.owner;}gone=true;}}if(gone)state.shots.splice(i,1);}
 updateBikes(dt,bs);updateClings(dt);updateAngler(dt,bs);updateWalls(dt);updateUltimate(dt,bs);updateLove(dt,bs);updateHearts(dt,bs);updateAssembly(dt,bs);updateBanks(dt,bs);updateQuiz(dt,bs);updateStick(dt,bs);updateMusic(dt,bs);
for(const b of bs){b.x=clamp(b.x,a.x+b.r,a.x+a.w-b.r);b.y=clamp(b.y,a.y+b.r,a.y+a.h-b.r);}
for(const p of state.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;}state.particles=state.particles.filter(p=>p.life>0);for(const p of state.floats){p.y-=42*dt;p.life-=dt;}state.floats=state.floats.filter(p=>p.life>0);state.shake*=Math.exp(-15*dt);
let t0=state.balls.filter(b=>b.team===0),t1=state.balls.filter(b=>b.team===1),h0=t0.reduce((s,b)=>s+b.hp,0),h1=t1.reduce((s,b)=>s+b.hp,0);if(h0<=0||h1<=0)finish(h0===h1?null:h0>0?0:1,'KNOCKOUT');else if(!practiceMode()&&state.elapsed>=settings.timeLimit){let r0=h0/t0.reduce((s,b)=>s+b.max,0),r1=h1/t1.reduce((s,b)=>s+b.max,0);finish(Math.abs(r0-r1)<1e-8?null:r0>r1?0:1,'TIME LIMIT · HP %');}}
function round(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
function fillRect(x,y,w,h,r,color){ctx.fillStyle=color;round(x,y,w,h,r);ctx.fill();}
function text(s,x,y,size=20,color='#e6f2ff',align='center',weight=700){ctx.font=`${weight} ${size}px system-ui, sans-serif`;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(s,x,y);}
function arrow(x1,y1,x2,y2,color='#e6f2ff',w=3){const ang=Math.atan2(y2-y1,x2-x1),head=10;ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();ctx.beginPath();ctx.moveTo(x2,y2);ctx.lineTo(x2-Math.cos(ang-.55)*head,y2-Math.sin(ang-.55)*head);ctx.lineTo(x2-Math.cos(ang+.55)*head,y2-Math.sin(ang+.55)*head);ctx.closePath();ctx.fillStyle=color;ctx.fill();}
function line(x,y,x2,y2,color,width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();}
function circle(x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();}
function weapon(b){
 const c=classes[b.key];
 ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.angle);
 if(c.dash){
   const reach=b.cool>c.rate*.72?49:38;
   art.gear('glove',reach-31,-35,47,42);
   art.gear('glove',reach-38,-6,46,40);
   if(b.preview&&state.phase==='intro'&&kaoBike.complete&&kaoBike.naturalWidth){ctx.rotate(-b.angle);ctx.drawImage(kaoBike,34,-20,66,43);}
 }else if(c.angler){
   art.gear('rod',9,-46,79,79);
 }else if(c.stick){
   const length=STICK.reach+8,height=STICK.headRadius*2,start=b.r-8;
   if(settings.effects&&b.stickSwing&&b.stickSwing.age>=STICK.windup&&b.stickSwing.age<STICK.windup+STICK.swing){
     ctx.save();ctx.scale(1,b.stickSwing.dir);
     const radius=b.r+STICK.reach-STICK.headRadius;
     ctx.fillStyle=b.stickSwing.combo?'#ffd08468':'#ff8e8b55';
     ctx.beginPath();ctx.arc(0,0,radius,-.93,0);ctx.arc(0,0,radius-12,0,-.93,true);ctx.fill();
     ctx.strokeStyle='#ffe9b8';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,radius,-.72,0);ctx.stroke();ctx.restore();
   }
   if(mintStick.complete&&mintStick.naturalWidth)ctx.drawImage(mintStick,start,-height/2,length,height);
   else{line(start,0,start+length,0,'#c69a63',5);fillRect(start+length-height,-height/2,height,height,5,'#df363e');}
 }else if(c.music){
   const tap=b.preview?0:clamp((b.musicFlashUntil-state.elapsed)/.12,0,1),side=b.musicBeat?1:-1;
   for(const j of [-1,1]){
     ctx.save();ctx.rotate(j*.20);art.gear('mallet',17+(j===side?8*tap:0),j*5-26,52,52);ctx.restore();
   }
 }else if(c.physics){art.gear('chalk',19,-25,52,50);}
 else if(c.school){drawCrest(b.r+19,0,36);}
 else if(c.architect){art.gear('pencil',14,-29,62,58);}
 else if(c.love){art.gear('heart',24,-13,29,29);}
 ctx.restore();
}
function drawCrest(x,y,size){if(schoolCrest.complete&&schoolCrest.naturalWidth){const h=size*schoolCrest.naturalHeight/schoolCrest.naturalWidth;ctx.drawImage(schoolCrest,x-size/2,y-h/2,size,h);}else{circle(x,y,size*.45,'#087849');text('★',x,y,size*.65,'#fff');}}
// Fallback chalkboard icon while the character portrait is loading or unavailable.
 function drawPhysicsIcon(b){ctx.save();ctx.translate(b.x,b.y);ctx.fillStyle='#143d33';ctx.fillRect(-b.r,-b.r,b.r*2,b.r*2);text('ΣF',0,-9,23,'#e1ffe7','center',900);text('= ma',0,10,13,'#9be6bf','center',850);ctx.restore();}
 function drawQuiz(p,under=false){
 const f=clamp((state.elapsed-p.launched)/QUIZ.flight,0,1),locked=state.elapsed>=p.landAt-QUIZ.dodge;
 const fade=p.landed?clamp(1-(state.elapsed-p.landAt)/QUIZ.fade,0,1):1;
 ctx.save();ctx.globalAlpha=fade;
 if(under){art.zone(p.x,p.y,QUIZ.radius,f,locked?'#ffcc86':'#8dddb6',p.landed,settings.effects);ctx.restore();return;}
 if(!p.landed){ctx.translate(p.x,p.y-(1-f*f)*136);ctx.rotate(Math.sin(f*Math.PI)*.16);ctx.scale(.65+.35*f,.65+.35*f);fillRect(-57,-34,114,68,5,'#19362a');fillRect(-54,-32,108,63,4,'#fff9e8');fillRect(-54,-32,108,18,4,'#27684b');text('QUIZ',0,-23,13,'#e8fff2','center',900);text(p.question[0],0,-4,9.5,'#293d35','center',750);text(p.question[1],0,13,10,'#a74035','center',850);}
 ctx.restore();
 }
function drawBank(p){
 const angle=Math.atan2(p.vy,p.vx);
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(angle);
 if(settings.effects){
   for(const d of [18,27]){
     ctx.strokeStyle=d===18?'#c5f99a':'#9fe08e80';ctx.lineWidth=2;
     ctx.beginPath();ctx.moveTo(-d-6,-6);ctx.lineTo(-d,0);ctx.lineTo(-d-6,6);ctx.stroke();
   }
 }
 ctx.rotate(-angle);circle(0,0,14,'#edd596');circle(0,0,12,'#375946');
 ctx.beginPath();ctx.arc(0,0,10.5,0,TAU);ctx.clip();
 if(frogFace.complete&&frogFace.naturalWidth)ctx.drawImage(frogFace,120,25,390,330,-12,-12,24,24);
 ctx.restore();
}
function drawAssembly(p){
 ctx.save();
 if(!p.fired){
   const t=clamp(p.age/ASSEMBLY.warning,0,1);
   art.zone(p.x,p.y,42+72*t,t,'#9de7ba',false,settings.effects);
 }else{
   ctx.globalAlpha=1-clamp((p.age-ASSEMBLY.warning-ASSEMBLY.travel)/ASSEMBLY.fade,0,1);
   const radius=p.wave;
   if(settings.effects&&radius>12){
     ctx.strokeStyle='#8ef2bb32';ctx.lineWidth=12;
     ctx.beginPath();ctx.arc(p.x,p.y,radius-6,0,TAU);ctx.stroke();
     ctx.strokeStyle='#b9ffd499';ctx.lineWidth=2;
     for(let i=0;i<8;i++){
       const a=i*TAU/8+p.age*.18;
       ctx.beginPath();ctx.arc(p.x,p.y,radius-10,a,a+.42);ctx.stroke();
     }
   }
   ctx.strokeStyle='#abf5c9';ctx.lineWidth=3;
   ctx.beginPath();ctx.arc(p.x,p.y,radius,0,TAU);ctx.stroke();
 }
 ctx.restore();
}
function drawAssemblyQuote(p){if(p.age>ASSEMBLY.warning+.35)return;const a=arena,w=286,x=clamp(p.x,a.x+w/2+6,a.x+a.w-w/2-6),y=clamp(p.y-85,a.y+48,a.y+a.h-22);fillRect(x-w/2,y-16,w,32,9,'#123a2fee');text(ASSEMBLY.quote,x,y,17,'#f1fff5','center',850);}
function headingArrow(x,y,r,angle,color='#ffffff'){ctx.save();const dx=Math.cos(angle),dy=Math.sin(angle);arrow(x+dx*(r+5),y+dy*(r+5),x+dx*(r+28),y+dy*(r+28),color,3);ctx.restore();}
// Match the visual easing: one shared tick per crossed 30-degree sector, not one sound per fighter.
function introAudio(before,after){const sector=t=>Math.floor(24*(1-Math.pow(1-clamp(t/.95,0,1),3)));if(before===0||sector(after)>sector(before)&&after<.95)actionSound('directionTick',1-.25*clamp(after/.95,0,1),.75);if(before<.95&&after>=.95)actionSound('directionLock');if(before<2.45&&after>=2.45)actionSound('fightStart');}
function introHeading(b,t){const progress=clamp(t/.95,0,1);return b.openAngle+b.spin*TAU*2*(1-Math.pow(1-progress,3)-1);}

// One portrait registry for arena, matchup cards, winner preview and team HUD.
const portraitAssets={kao:[kaoFace,35,25,180,180],kla:[klaFace,17,0,160,160],tes:[tesFace],ay:[ayFace],ing:[ingFace,62,2,118,118],pi:[peFace],nueng:[nuengFace],mint:[mintFace],sirat:[siratFace]};
function drawPortrait(key,x,y,r,paint=ctx){
 if(key==='immortal')return art.gear('immortal',x-r,y-r,r*2,r*2,paint);
 const asset=portraitAssets[key],img=asset?.[0];
 if(!img?.complete||!img.naturalWidth||!img.naturalHeight)return false;
 paint.save();paint.beginPath();paint.arc(x,y,Math.max(0,r-1),0,TAU);paint.clip();
 if(asset.length===5)paint.drawImage(img,...asset.slice(1),x-r,y-r,r*2,r*2);
 else paint.drawImage(img,x-r,y-r,r*2,r*2);
 paint.restore();return true;
}
function drawBall(b){
 if(b.hp<=0)return;
 const c=classes[b.key],color=teamColors[b.team],light=settings.theme==='light';
 if(!b.preview&&settings.effects&&settings.showTrails)art.trail(b,color);
 if(!b.preview&&settings.effects&&b.lunge){
   const p=b.lunge;
   ctx.save();ctx.translate(b.x,b.y);ctx.rotate(Math.atan2(p.uy,p.ux));
   for(const side of [-1,1]){line(-35,side*12,-79,side*15,'#ffdc7faa',3);line(-49,side*20,-68,side*21,'#fff0ba88',1.5);}
   ctx.restore();
 }
 ctx.save();ctx.fillStyle=light?'#20384732':'#040c1799';
 ctx.beginPath();ctx.ellipse(b.x+1,b.y+7,b.r+5,b.r,0,0,TAU);ctx.fill();ctx.restore();
 weapon(b);
 circle(b.x,b.y,b.r+4,color);circle(b.x,b.y,b.r+.8,'#132332');circle(b.x,b.y,b.r-1,c.color);
 ctx.save();ctx.beginPath();ctx.arc(b.x,b.y,b.r-1,0,TAU);ctx.clip();
 if(!drawPortrait(b.key,b.x,b.y,b.r)&&c.physics)drawPhysicsIcon(b);
 if(b.flash>0)circle(b.x,b.y,b.r,'#ffffff55');
 ctx.restore();
 art.rim(b.x,b.y,b.r);
 if(b.preview)return;
 ctx.font='850 12px system-ui, sans-serif';
 const nameWidth=ctx.measureText(c.name).width+14;
 const barsAbove=b.y+b.r+31>arena.y+arena.h;
 const nameBelow=b.y-b.r-25<arena.y+3;
 const nameX=clamp(b.x,arena.x+nameWidth/2+2,arena.x+arena.w-nameWidth/2-2);
 const nameY=nameBelow?b.y+b.r+42:b.y-b.r-(barsAbove?45:16);
 fillRect(nameX-nameWidth/2,nameY-8,nameWidth,16,6,light?'#e6efeedc':'#0b171ee0');
 text(c.name,nameX,nameY,12,light?'#203943':'#eef6ef','center',850);
 if(state.phase==='ready'||(state.phase==='fight'&&state.elapsed<b.openHintUntil))headingArrow(b.x,b.y,b.r,b.openAngle,light?'#223d48':'#f1f8de');
 if(b.spinHintUntil>state.elapsed)text(b.spinHint>0?'↻':'↺',b.x+b.r+30>arena.x+arena.w?b.x-b.r-18:b.x+b.r+18,Math.max(arena.y+14,b.y-b.r-2),22,light?'#266d83':'#bdf7ff','center',900);
 if(b.slow>0||b.loveStacks>0||b.burn>0||b.stun>0||b.clingImmune>0){
   ctx.strokeStyle=b.clingImmune>0?'#ffe88e':b.stun>0?'#f8f08c':b.loveStacks>0?'#ff9ed6':b.slow>0?'#c7f8ff':'#ffaf50';
   ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(b.x,b.y,b.r+8,0,TAU);ctx.stroke();
 }
 function meter(offset,fraction,tint,height=3){
   const x=clamp(b.x-26,arena.x+3,arena.x+arena.w-55),y=barsAbove?b.y-b.r-offset-height:b.y+b.r+offset;
   fillRect(x-1,y-1,54,height+2,2,'#101d26');
   if(fraction>0)fillRect(x,y,52*clamp(fraction,0,1),height,1.5,tint);
 }
 meter(9,b.hp/b.max,color,5);
 if(c.dash){meter(18,1-b.dashCool/c.bikeCooldown,c.color);meter(24,b.lunge?1:1-b.lungeCool/LUNGE.cooldown,'#fff0ab');}
 else if(c.architect){meter(18,1-b.buildCool/BLUEPRINT.cooldown,c.color);meter(24,b.cast?1:1-b.ultCool/ULT.cooldown,'#f7d48a');}
 else if(c.angler){meter(18,1-b.sharkCool/c.sharkCooldown,c.color);}
 else if(c.frogger){meter(18,1-b.cool/c.rate,c.color);meter(24,b.bankCast?1:1-b.bankCool/BANK.cooldown,'#f6d98c');}
 else if(c.music){meter(18,b.musicCast?1:1-b.musicCool/MUSIC.cooldown,c.color);}
 else if(c.stick){meter(18,b.stickCombo?1:1-b.stickComboCool/STICK.comboCooldown,c.color);}
 else if(c.physics){meter(18,1-b.quizCool/QUIZ.cooldown,c.color);}
 else if(c.school){meter(18,1-b.assemblyCool/ASSEMBLY.cooldown,c.color);}
 else if(c.love){meter(18,b.heartCast?1:1-b.heartCool/HEART.cooldown,c.color);}
}
function hpLabel(b){return classes[b.key].immortal?'∞':Math.ceil(b.hp)+' / '+b.max;}
function teamHUD(team,x,y,w,compact=false){
 const balls=state.balls.filter(b=>b.team===team),color=teamColors[team],light=settings.theme==='light';
 const ink=light?'#203640':'#edf5ed',muted=light?'#526b75':'#a6bbc2';
 const tight=compact&&balls.length===2,rowH=compact?(tight?19:32):46;
 const accent=light?(team===0?'#126d77':'#a84442'):color;
 fillRect(x,y-3,14,4,1,accent);
 text(team===0?'TEAM CYAN':'TEAM CORAL',x+20,y,compact?10:14,accent,'left',850);
 balls.forEach((b,i)=>{
   const yy=y+(compact?8:14)+i*(rowH+4),pr=compact?(tight?7:11):19;
   fillRect(x,yy,w,rowH,compact?4:8,light?'#f4f7f5':'#213139');
   fillRect(x,yy+3,2,rowH-6,1,accent);
   const px=x+pr+(compact?7:10),py=yy+rowH/2-(compact?1:2),left=px+pr+(compact?6:10);
   circle(px,py,pr+1,accent);drawPortrait(b.key,px,py,pr);
   const baseline=compact?yy+rowH/2-1:yy+19;
   text(classes[b.key].name,left,baseline,compact?(tight?11:14):17,ink,'left',850);
   text(hpLabel(b),x+w-8,baseline,compact?(tight?10:12):14,ink,'right',650);
   const bx=left,by=yy+rowH-(compact?4:8),bw=x+w-8-bx;
   fillRect(bx,by,bw,compact?2:3,1,light?'#ccdcd8':'#415357');
   if(b.hp>0)fillRect(bx,by,bw*b.hp/b.max,compact?2:3,1,color);
 });
}

function drawMusicWave(p){
 const fade=1-clamp((p.age-MUSIC.travel)/MUSIC.fade,0,1),r=p.radius;
 const color=p.beat===2?'#ffd18c':'#9acffe';
 ctx.save();ctx.globalAlpha=fade;
 if(settings.effects&&r>10){
   ctx.strokeStyle=color+'4a';ctx.lineWidth=8;
   ctx.beginPath();ctx.arc(p.x,p.y,r-5,0,TAU);ctx.stroke();
   ctx.lineWidth=2;ctx.strokeStyle=color;ctx.beginPath();
   for(let i=0;i<36;i++){
     const angle=i*TAU/36,amp=2+4*(1+Math.sin(i*.91+p.age*14));
     ctx.moveTo(p.x+Math.cos(angle)*(r-amp),p.y+Math.sin(angle)*(r-amp));
     ctx.lineTo(p.x+Math.cos(angle)*r,p.y+Math.sin(angle)*r);
   }
   ctx.stroke();
 }
 ctx.lineWidth=2.5;ctx.strokeStyle=color;ctx.beginPath();ctx.arc(p.x,p.y,r,0,TAU);ctx.stroke();ctx.restore();
}
function drawMusicWarning(b){
 if(!classes[b.key].music||b.hp<=0||!b.musicCast||b.musicCast.sent!==0)return;
 ctx.save();ctx.strokeStyle='#f9d88b99';ctx.lineWidth=2;ctx.setLineDash([6,7]);ctx.beginPath();ctx.arc(b.x,b.y,MUSIC.radius,0,TAU);ctx.stroke();ctx.restore();
}
function drawMusicQuote(b){
 if(!classes[b.key].music||b.hp<=0||b.musicQuoteUntil<=state.elapsed)return;
 const a=arena,x=clamp(b.x,a.x+59,a.x+a.w-59),y=b.y-b.r-42<a.y+16?Math.min(a.y+a.h-16,b.y+b.r+43):b.y-b.r-42;
 fillRect(x-55,y-14,110,28,9,'#172d4bed');text(MUSIC.quote,x,y,19,'#ffe4a1','center',900);
}
function drawHook(p){
 const owner=state.balls.find(b=>b.id===p.owner);
 if(owner&&owner.hp>0){
   line(owner.x,owner.y,p.x,p.y,'#142b3c',3);
   line(owner.x,owner.y,p.x,p.y,'#a5e3e8',1.25);
 }
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(p.vy,p.vx));
 art.gear('hook',-16,-15,35,30);ctx.restore();
}
 function drawReel(p){const owner=state.balls.find(b=>b.id===p.owner),t=state.balls.find(b=>b.id===p.target);if(!owner||!t||owner.hp<=0||t.hp<=0)return;ctx.save();ctx.globalAlpha=.9;ctx.strokeStyle='#87efff';ctx.lineWidth=2;ctx.beginPath();const mx=(owner.x+t.x)/2+Math.cos(state.elapsed*9+p.angle)*15,my=(owner.y+t.y)/2+Math.sin(state.elapsed*7+p.angle)*15;ctx.moveTo(owner.x,owner.y);ctx.quadraticCurveTo(mx,my,t.x,t.y);ctx.stroke();ctx.setLineDash([5,4]);ctx.strokeStyle='#9edfff66';ctx.beginPath();ctx.arc(owner.x,owner.y,p.radius,0,TAU);ctx.stroke();ctx.setLineDash([]);ctx.translate(t.x,t.y);ctx.rotate(p.angle+Math.PI/2);art.gear('hook',-15,-16,34,32);ctx.restore();}
 function drawShark(p,under=false){const age=p.age;ctx.save();const alpha=age<.58?1:clamp((1.08-age)/.25,0,1);ctx.globalAlpha=alpha;
 if(under){art.zone(p.x,p.y,SHARK.radius,clamp(age/SHARK.lock,0,1),age<SHARK.lock?'#6bd5ec':'#f7cd88',p.bit,settings.effects);if(settings.effects)for(let i=0;i<2;i++){ctx.strokeStyle='#8beaff88';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(p.x,p.y,12+((age*90+i*24)%52),7+((age*45+i*12)%28),0,0,TAU);ctx.stroke();}ctx.restore();return;}
 if(age>=.24){let rise=clamp((age-.24)/.32,0,1),sink=clamp((age-.79)/.29,0,1);let h=150,w=h*432/749;let img=p.bit?sharkClosed:sharkOpen;const x=p.x-w*.82,y=p.y-h*.26+(1-rise)*98+sink*90;ctx.globalAlpha*=clamp(rise*3,0,1);if(img.complete&&img.naturalWidth)ctx.drawImage(img,x,y,w,h);else {circle(p.x,p.y+15,28,'#438ac2');text(p.bit?'BITE':'SHARK',p.x,p.y,13);}}
 ctx.restore();}
 function drawBike(p){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);if(settings.effects){
   const exhaust=60+9*Math.sin(p.life*32);
   const plume=ctx.createLinearGradient(-exhaust-36,0,-31,0);
   plume.addColorStop(0,'#ff982500');plume.addColorStop(.58,'#ffb64b99');plume.addColorStop(1,'#fff1a6');
   ctx.fillStyle=plume;ctx.beginPath();ctx.moveTo(-29,-10);ctx.lineTo(-36-exhaust,-4);ctx.lineTo(-64,0);
   ctx.lineTo(-45-exhaust,7);ctx.lineTo(-28,10);ctx.closePath();ctx.fill();
   line(-49,-15,-92,-15,'#ffe39670',2);line(-55,16,-80,16,'#ffce6570',1.5);
 }if(Math.cos(p.angle)<0)ctx.scale(1,-1);if(kaoBike.complete&&kaoBike.naturalWidth)ctx.drawImage(kaoBike,-49,-32,98,64);else{fillRect(-42,-13,84,26,8,'#ffd322');circle(-29,12,11,'#192332');circle(29,12,11,'#192332');}ctx.restore();}
 function drawWall(w){
 const dx=w.x2-w.x1,dy=w.y2-w.y1,length=Math.hypot(dx,dy);
 const x=(w.x1+w.x2)/2,y=(w.y1+w.y2)/2;
 ctx.save();ctx.globalAlpha=w.large?1:clamp(w.life*3,0,1);
 ctx.save();ctx.translate(w.x1,w.y1);ctx.rotate(Math.atan2(dy,dx));
 line(0,0,length,0,'#392e51',15);line(0,0,length,0,'#746685',10);
 line(0,-5,length,-5,'#e2d5ff',2);line(0,5,length,5,teamColors[w.team],2);
 const spans=Math.max(1,Math.ceil(length/23)),width=length/spans;
 for(let i=0;i<spans;i++){
   const begin=i*width;
   line(begin,-4,begin+width*.5,4,'#ccaef5',2);line(begin+width*.5,4,begin+width,-4,'#b99de6',2);
 }
 for(const end of [0,length]){
   fillRect(end-3,-8,6,16,2,'#cfb7e4');circle(end,0,1.7,'#564765');
 }
 ctx.restore();
 if(w.large){fillRect(x-12,y-10,24,20,4,'#382e49');text('∞',x,y,17,'#f8eaff');}
 else{fillRect(x-23,y-16,46,4,2,'#111827');fillRect(x-23,y-16,46*clamp(w.hp/BLUEPRINT.hp,0,1),4,2,'#cfb7f8');}
 ctx.restore();
}
 function drawFurniture(p,under=false){
 const f=clamp(p.age/p.fallTime,0,1),house=p.kind==='house';
 const fade=p.landed?clamp((p.fallTime+.3-p.age)/.3,0,1):1;
 const locked=p.age>=p.fallTime-p.dodge;
 ctx.save();ctx.globalAlpha=fade;
 if(under){
   art.zone(p.x,p.y,p.range,f,locked?'#ffcc85':'#cbbbfa',p.landed,settings.effects);
   if(settings.effects){
     ctx.fillStyle='#0c121c55';ctx.beginPath();
     ctx.ellipse(p.x,p.y,p.range*(.24+.55*f),p.range*(.11+.16*f),-.1,0,TAU);ctx.fill();
   }
 }else{
   ctx.translate(p.x,p.y-(1-f*f)*(house?205:140));
   if(settings.effects)ctx.rotate((1-f)*(house?-.075:.19));
   const size=(house?152:88)*(.65+.35*f);
   if(!art.drop(p.kind,-size/2,-size/2,size))fillRect(-size*.32,-size*.25,size*.64,size*.5,5,'#c1abdc');
 }
 ctx.restore();
}
 function phaseLabel(){return state.phase==='ready'?'READY':state.phase==='intro'?'GET READY':state.phase==='end'?'FINAL':state.paused?'PAUSED':'LIVE';}
function drawLoveFlight(p){const f=clamp((state.elapsed-p.launched)/LOVE.flight,0,1),x=p.sx+(p.x-p.sx)*f,y=p.sy+(p.y-p.sy)*f,h=Math.sin(f*Math.PI)*52;
 ctx.save();ctx.globalAlpha=.24;ctx.beginPath();ctx.ellipse(x,y,19,8,0,0,TAU);ctx.fillStyle='#090b16';ctx.fill();ctx.globalAlpha=1;
 const w=52+16*Math.sin(f*Math.PI),hh=w*120/266;ctx.translate(x,y-h);ctx.rotate(Math.sin(f*Math.PI)*.20);if(loveSign.complete&&loveSign.naturalWidth)ctx.drawImage(loveSign,-w/2,-hh/2,w,hh);else{fillRect(-w/2,-hh/2,w,hh,5,'#ff84c7');text('รักเทส',0,0,11,'#fff');}ctx.restore();}
 function drawHeart(p,under=false){
  const f=clamp((state.elapsed-p.launched)/HEART.flight,0,1),fade=p.landed?clamp(1-(state.elapsed-p.landAt)/HEART.fade,0,1):1;
  ctx.save();ctx.globalAlpha=fade;
  if(under){art.zone(p.x,p.y,HEART.radius,f,'#ff9dce',p.landed,settings.effects);ctx.restore();return;}
  if(!p.landed){const x=p.sx+(p.x-p.sx)*f,y=p.sy+(p.y-p.sy)*f-Math.sin(f*Math.PI)*76;ctx.translate(x,y);ctx.rotate(Math.sin(f*Math.PI)*.22);ctx.shadowColor='#ff77c8';ctx.shadowBlur=settings.effects?10:0;fillRect(-54,-27,108,54,12,'#d94f9b');if(loveSign.complete&&loveSign.naturalWidth)ctx.drawImage(loveSign,-50,-23,100,46);else text('♥ รักเทส',0,0,18,'#fff');}
  ctx.restore();
 }
 function drawLoveMark(p,under=false){const fade=clamp(p.life/.32,0,1),alpha=under?(settings.effects?.75+.15*Math.sin(state.elapsed*5):.85)*fade:.9*fade;ctx.save();ctx.globalAlpha=alpha;if(under){art.zone(p.x,p.y,LOVE.radius,1,'#ff9dcc',false,settings.effects);ctx.restore();return;}const w=40,h=36;if(loveSign.complete&&loveSign.naturalWidth)ctx.drawImage(loveSign,p.x-w,p.y-h/2,w*2,h);else {fillRect(p.x-w,p.y-h/2,w*2,h,9,'#ff93d2');text('รักเทส',p.x,p.y+5,18,'#fff');}ctx.restore();}
function drawShot(p){
 const c=classes[p.key],angle=Math.atan2(p.vy,p.vx);
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(angle);
 if(settings.effects)line(-26,0,-5,0,c.color+'88',3);
 if(c.music){
   ctx.rotate(-angle+.16*Math.sin(state.elapsed*8));
   art.gear(p.beat?'goldNote':'blueNote',-11,-14,23,25);
 }else if(c.physics){art.gear('chalk',-14,-12,27,24);}
 else if(c.school){ctx.rotate(state.elapsed*8-angle);drawCrest(0,0,30);}
 else if(c.frogger){
   circle(0,0,11,'#a8d779');
   ctx.beginPath();ctx.arc(0,0,9.5,0,TAU);ctx.clip();
   if(frogFace.complete&&frogFace.naturalWidth)ctx.drawImage(frogFace,120,25,390,330,-11,-11,22,22);
 }else{art.gear('bolt',-13,-14,28,28);}
 ctx.restore();
}
function draw(){if(!state)return;ctx.setTransform(scale,0,0,scale,0,0);const a=arena,light=settings.theme==='light',ink=light?'#24364d':'#e8f4ff',muted=light?'#536d86':'#93acc5';art.backdrop(W,H,settings.theme);let timer=Math.max(0,Math.ceil(settings.timeLimit-state.elapsed));
if(landscape()){art.title(W/2,21,170,light);text(settings.mode+'  ·  '+phaseLabel()+'  ·  '+(practiceMode()?state.elapsed.toFixed(1)+'s':timer+'s'),W/2,44,15,muted);teamHUD(0,20,24,a.x-40);teamHUD(1,a.x+a.w+20,24,a.x-40);}
else if(square()){
 art.title(a.x+62,17,124,light);
 text(settings.mode+'   /   '+phaseLabel(),a.x+a.w/2,17,12,muted);
 text(practiceMode()?state.elapsed.toFixed(1)+'s':timer+'s',a.x+a.w,17,16,ink,'right',850);
 teamHUD(0,60,39,294,true);teamHUD(1,366,39,294,true);
}else{
 art.title(W/2,43,282,light);
 text(settings.mode+'   /   '+phaseLabel()+'   /   '+(practiceMode()?state.elapsed.toFixed(1)+'s':timer+'s'),W/2,83,18,muted);
 teamHUD(0,60,112,294);teamHUD(1,366,112,294);
}
// Square field has physically identical x/y extent in every output preset.
art.paintCourt(a,settings.theme,settings.arenaStyle==='checker',landscape(),scale);
ctx.save();ctx.beginPath();ctx.rect(a.x,a.y,a.w,a.h);ctx.clip();
if(settings.effects&&state.shake>.1&&state.phase==='fight'&&!state.paused)ctx.translate(Math.sin(clock*82)*state.shake*.55,Math.cos(clock*69)*state.shake*.55);for(const p of state.assembly)drawAssembly(p);for(const b of state.balls)drawMusicWarning(b);for(const p of state.musicWaves)drawMusicWave(p);for(const p of state.quizzes)drawQuiz(p,true);for(const p of state.hearts)drawHeart(p,true);for(const p of state.sharks)drawShark(p,true);for(const p of state.furniture)drawFurniture(p,true);for(const p of state.loveMarks){drawLoveMark(p,true);drawLoveMark(p);}for(const w of state.walls)drawWall(w);for(const p of state.bankShots)drawBank(p);for(const p of state.shots)drawShot(p);for(const b of state.balls){if(settings.effects&&b.hp>0&&state.elapsed<b.throwUntil){const v=Math.hypot(b.vx,b.vy)||1;for(let i=0;i<3;i++){const k=20+i*11;line(b.x-b.vx/v*k,b.y-b.vy/v*k,b.x-b.vx/v*(k+35),b.y-b.vy/v*(k+35),'#8beaff88',5-i);}}drawBall(b);}for(const p of state.assembly)drawAssemblyQuote(p);for(const b of state.balls)drawMusicQuote(b);for(const p of state.quizzes)drawQuiz(p);for(const p of state.loveFlights)drawLoveFlight(p);for(const p of state.hearts)drawHeart(p);for(const p of state.bikes)drawBike(p);for(const p of state.reels)drawReel(p);for(const p of state.hooks)drawHook(p);for(const p of state.sharks)drawShark(p);for(const p of state.furniture)drawFurniture(p);for(const b of state.balls){if(b.cast&&b.hp>0){ctx.strokeStyle="#e2c7ff";ctx.lineWidth=3;ctx.beginPath();ctx.arc(b.x,b.y,b.r+11,0,TAU);ctx.stroke();}}for(const b of state.balls){if(b.hp>0&&b.biteTextUntil>state.elapsed)text(b.biteText,b.x,Math.max(a.y+14,b.y-b.r-28),20,"#fff3c3","center",900);}if(settings.effects){ctx.save();for(const p of state.particles)art.particle(p);ctx.restore();}if(settings.showDamage)for(const p of state.floats){ctx.globalAlpha=clamp(p.life*3,0,1);if(p.love){const b=state.balls.find(b=>b.id===p.target);if(b)text(p.text,clamp(b.x,a.x+25,a.x+a.w-25),Math.max(a.y+13,b.y+p.y),19,light?'#9d2465':p.color);}else text(p.text,p.x,p.y,19,light?'#27364b':p.color);}ctx.globalAlpha=1;ctx.restore();
if(state.phase==='intro')drawIntro();if(state.phase==='end')drawEnd();if(state.paused&&state.phase!=='end'){fillRect(a.x+a.w-88,a.y+10,76,24,5,'#0b1423ed');text('PAUSED',a.x+a.w-50,a.y+22,12);}}
function duelDial(cx,cy,t){
 ctx.save();ctx.translate(cx,cy);
 ctx.fillStyle='#131e26';ctx.beginPath();ctx.arc(0,0,52,0,TAU);ctx.fill();
 ctx.lineWidth=3;
 const turn=settings.effects?Math.min(t,.95)*1.35:0;
 for(let team=0;team<2;team++){
   const angle=turn+team*Math.PI;
   ctx.strokeStyle=teamColors[team];ctx.beginPath();ctx.arc(0,0,55,angle+.15,angle+2.7);ctx.stroke();
   line(team===0?-188:80,0,team===0?-80:188,0,teamColors[team]+'80',1.5);
 }
 ctx.restore();
}
function winnerLights(a,color){
 if(!settings.effects||state.endT>2)return;
 const t=state.endT;
 ctx.save();ctx.globalAlpha=Math.min(1,(2-t)*1.6);
 for(let i=0;i<24;i++){
   const side=i%2,step=Math.floor(i/2),travel=t*(88+step%4*19);
   const x=a.x+(side?a.w-16:16)+(side?-1:1)*(step*13+travel*.32);
   const y=a.y+(step*57)%a.h+travel;
   const angle=step*.83+t*(side?-2:2);
   line(x,y,x+Math.cos(angle)*6,y+Math.sin(angle)*6,i%3?color:'#e7f2c2',2);
 }
 ctx.restore();
}
function drawIntro(){let t=state.introT,a=arena,cx=a.x+a.w/2,cy=a.y+a.h/2;let fade=t<2.45?1:clamp((3.15-t)/.7,0,1);ctx.save();ctx.beginPath();ctx.rect(a.x,a.y,a.w,a.h);ctx.clip();ctx.globalAlpha=fade;art.matchOverlay(a,'#c5ef83');let ease=1-Math.pow(1-clamp(t/.55,0,1),3),out=clamp((t-2.45)/.7,0,1)*180;let teams=[0,1].map(team=>state.balls.filter(b=>b.team===team));text('MATCH UP  /  '+settings.mode,cx,cy-270,18,'#a4b6cf');for(let team=0;team<2;team++){let sign=team===0?-1:1,yy=cy+sign*(125+(1-ease)*28+out);for(let i=0;i<teams[team].length;i++){let b=teams[team][i],x=cx+(i-(teams[team].length-1)/2)*235;ctx.save();ctx.translate(x,yy-20);ctx.scale(1.4,1.4);drawBall({...b,x:0,y:0,trail:[],preview:true,angle:team===0?-.65:2.5});ctx.restore();text(classes[b.key].name,x,yy+65,26,teamColors[team],'center',900);const chosen=introHeading(b,t);headingArrow(x,yy-20,b.r*1.4,chosen);}}duelDial(cx,cy,t);text('VS',cx,cy,48,'#f4f7e9','center',950);text(t>2.45?'FIGHT!':String(Math.max(1,Math.ceil(2.45-t))),cx,cy+249,30,'#ffffff');ctx.restore();}
// Result identity is based on the actual winning roster, not its presentation color.
function winnerLabel(){
 if(state.winner===null)return 'DRAW';
 const winners=state.balls.filter(b=>b.team===state.winner);
 return winners.map(b=>classes[b.key].name).join(' + ')+(winners.length===1?' WINS':' WIN');
}
function mirrorMatch(){
 const roster=team=>state.balls.filter(b=>b.team===team).map(b=>b.key).sort().join('/');
 return roster(0)===roster(1);
}
function resultSideTag(){
 return state.winner!==null&&mirrorMatch()?' · '+(state.winner===0?'CYAN':'CORAL'):'';
}
// Measure the actual font: names such as IMMORTAL + IMMORTAL still fit.
function fitText(value,x,y,maxWidth,size,color,align='center',weight=850){
 ctx.font=weight+' '+size+'px system-ui, sans-serif';
 const width=ctx.measureText(value).width;
 const fitted=width>maxWidth?size*maxWidth/width:size;
 text(value,x,y,fitted,color,align,weight);
}
function resultPortrait(b,x,y,r){
 const color=teamColors[b.team];
 circle(x,y,r+4,color);circle(x,y,r+1,'#132332');circle(x,y,r-1,classes[b.key].color);
 if(!drawPortrait(b.key,x,y,r)&&classes[b.key].physics)drawPhysicsIcon({...b,x,y,r});
 art.rim(x,y,r);
}
function resultRosterRow(team,y,cx,w){
 const bs=state.balls.filter(b=>b.team===team),color=teamColors[team],left=cx-w/2;
 const won=state.winner===team,draw=state.winner===null;
 fillRect(left,y,w,86,10,won?'#25414b':'#1b2c38');
 fillRect(left+1,y+10,3,66,1,color);
 text(draw?'DRAW':won?(bs.length===1?'WINNER':'WINNERS'):'DEFEATED',left+15,y+15,11,color,'left',850);
 const cell=(w-24)/Math.max(1,bs.length);
 bs.forEach((b,j)=>{
  const x=left+12+j*cell,pr=bs.length===1?23:19,px=x+pr+5,tx=px+pr+11;
  const available=x+cell-tx-8;
  resultPortrait(b,px,y+49,pr);
  fitText(classes[b.key].name,tx,y+38,available,bs.length===1?20:17,'#f1f7f6','left',850);
  const damage=(classes[b.key].immortal?'TAKEN ':'DMG ')+Math.round(classes[b.key].immortal?b.taken:b.damage);
  fitText('HP '+hpLabel(b)+'  ·  '+damage,tx,y+60,available,14,'#c8dce4','left',650);
  if(j>0)line(x-2,y+28,x-2,y+75,'#8bb0bd36',1);
 });
}
function drawEnd(){
 const a=arena,cx=a.x+a.w/2,cy=a.y+a.h/2,winning=state.winner;
 ctx.save();ctx.beginPath();ctx.rect(a.x,a.y,a.w,a.h);ctx.clip();
 const col=winning===null?'#dce9f8':teamColors[winning];
 art.matchOverlay(a,col);
 if(winning!==null)winnerLights(a,col);
 text('MATCH RESULT',cx,cy-253,16,'#aac1d7');
 // Include the entire winning team, even a teammate who was knocked out.
 // In a draw show every contestant instead of an empty winner area.
 const featured=winning===null?state.balls:state.balls.filter(b=>b.team===winning);
 const r=featured.length>2?37:44,spacing=featured.length>2?112:144;
 featured.forEach((b,i)=>resultPortrait(b,cx+(i-(featured.length-1)/2)*spacing,cy-174,r));
 fitText(winnerLabel(),cx,cy-92,a.w-64,44,col,'center',900);
 fitText(state.reason+resultSideTag(),cx,cy-48,a.w-64,15,'#d7e3f0','center',650);
 const order=winning===null?[0,1]:[winning,1-winning];
 order.forEach((team,i)=>resultRosterRow(team,cy-5+i*99,cx,a.w-60));
 text(state.elapsed.toFixed(1)+' seconds',cx,cy+215,17,'#a9bfd5');
 ctx.restore();
}
function frame(t){if(!last)last=t;let dt=Math.min(.075,Math.max(0,(t-last)/1000));last=t;clock+=dt;acc+=dt*(state.phase==='intro'?1:settings.speed);let n=0;while(acc>=1/120&&n++<48){acc-=1/120;step(1/120);}draw();if(t-lastUI>200){lastUI=t;syncUI();}requestAnimationFrame(frame);}
// All controls share exactly the same read/apply callbacks in standalone and Studio.
const locked=()=>!['ready','end'].includes(state.phase);
const opt=(value,label=value)=>({value,label});
const roster=keys.map(k=>opt(k,classes[k].label));
function select(id,group,label,options,apply,disabled=()=>false){return{id,group,label,kind:'select',options,read:()=>settings[id],disabled,apply(v){if(disabled()||!options.some(o=>o.value===v))return;settings[id]=v;apply?.();syncUI();}};}
function number(id,group,label,min,max,step,apply,disabled=()=>false){return{id,group,label,kind:'number',min,max,step,read:()=>settings[id],disabled,apply(v){if(disabled()||typeof v!=='number'||!Number.isFinite(v))return;settings[id]=clamp(Math.round(v/step)*step,min,max);apply?.();syncUI();}};}
function bool(id,group,label,apply,disabled=()=>false){return{id,group,label,kind:'boolean',read:()=>settings[id],disabled,apply(v){if(disabled()||typeof v!=='boolean')return;settings[id]=v;apply?.();syncUI();}};}
function action(id,group,label,fn,disabled=()=>false){return{id,group,label,kind:'action',disabled,apply(){if(!disabled()){fn();syncUI();}}};}
function status(id,group,label,read){return{id,group,label,kind:'status',read};}
const busy=()=>false;
const active=()=>['intro','fight'].includes(state.phase);
// Each motorcycle owns its audio node. Removing a vehicle stops only its voice.
function stopSkillAudio(bike){
 if(bike===undefined){previewGeneration++;for(const key of [...bikeVoices.keys()])stopSkillAudio(key);return;}
 const voice=bikeVoices.get(bike);if(!voice)return;bikeVoices.delete(bike);
 try{voice.gain.gain.value=0;voice.source.stop();}catch{}
 try{voice.source.disconnect();voice.gain.disconnect();}catch{}
}
function playSkillAudio(bike=previewVoice,elapsed=0){
 if(!audio||audio.state!=='running'||(bike!==previewVoice&&!state.bikes.includes(bike)))return;
 if(bike===previewVoice&&active())return;
 stopSkillAudio(bike);
 let source,gain;
 try{
  gain=audio.createGain();gain.gain.value=.75;
  const offset=skillBuffer?Math.min(settings.skillOffset,Math.max(0,skillBuffer.duration-.1)):0;
  const duration=skillBuffer?Math.min(settings.skillLength,skillBuffer.duration-offset):Math.min(settings.skillLength,.15);
  if(elapsed>=duration)return;
  if(skillBuffer){source=audio.createBufferSource();source.buffer=skillBuffer;}
  else{source=audio.createOscillator();source.type='sawtooth';source.frequency.setValueAtTime(85,audio.currentTime);source.frequency.exponentialRampToValueAtTime(135,audio.currentTime+duration-elapsed);gain.gain.value=.04;}
  source.connect(gain);gain.connect(gameMix);
  const voice={source,gain};bikeVoices.set(bike,voice);
  source.onended=()=>{if(bikeVoices.get(bike)===voice)bikeVoices.delete(bike);try{source.disconnect();gain.disconnect();}catch{}};
  if(skillBuffer)source.start(0,offset+elapsed,duration-elapsed);
  else{source.start();source.stop(audio.currentTime+duration-elapsed);}
 }catch{if(bikeVoices.has(bike))stopSkillAudio(bike);else{try{source?.disconnect();gain?.disconnect();}catch{}}}
}
function resumeBikeAudio(){if(state.phase==='fight'&&!state.paused&&!state.frozen)for(const p of state.bikes)if(!bikeVoices.has(p))playSkillAudio(p,Math.max(0,R15.life-p.life));}
const unlockAudioButton=document.getElementById('unlock-audio');
const livePlayer=document.getElementById('live-audio');
let gameMix=null, directOutput=null, livePlaying=false;
function updateAudioPrompt(){
  unlockAudioButton.hidden=audio?.state==='closed'||(livePlaying&&audio?.state==='running');
}
function setLivePlaying(playing){
  livePlaying=playing;
  if(directOutput)directOutput.gain.value=playing?0:1;
  updateAudioPrompt();
}
livePlayer.addEventListener('playing',()=>setLivePlaying(true));
for(const event of ['pause','ended','waiting','error']){
  livePlayer.addEventListener(event,()=>setLivePlaying(false));
}
function enableLiveAudio(){
  // Ask for media playback on devices that distinguish it from game audio.
  try{if(navigator.audioSession)navigator.audioSession.type='playback';}catch{}
  audioInit();
  if(!audioOut)return;
  try{
    if(livePlayer.srcObject!==audioOut.stream)livePlayer.srcObject=audioOut.stream;
    livePlayer.play().catch(()=>setLivePlaying(false));
  }catch{setLivePlaying(false);}
}
let synthesizeAction=null;
function actionSound(name,pitch=1,level=1){
  synthesizeAction?.(name,pitch,level*(bikeVoices.size ? .55 : 1));
}
function prepareAudio(){
  try{
    if(!audio){
      const AudioContextType=window.AudioContext||window.webkitAudioContext;
      if(!AudioContextType)return;
      audio=new AudioContextType();
      audioOut=audio.createMediaStreamDestination();
      gameMix=audio.createGain();
      directOutput=audio.createGain();
      gameMix.connect(directOutput).connect(audio.destination);
      gameMix.connect(audioOut);
      synthesizeAction=createArenaSounds(audio,gameMix);
      themePlayer=createArenaTheme(audio,gameMix,document.getElementById('asset-theme'));
      if(settings.musicEnabled)themePlayer.preload();
      syncMusic();
      audio.addEventListener('statechange',updateAudioPrompt);
    }
    if(!skillDecode){
      skillDecode=fetch(skillAudioElement.src)
        .then(response=>{
          if(!response.ok)throw Error('R15 audio load failed: '+response.status);
          return response.arrayBuffer();
        })
        .then(bytes=>audio.decodeAudioData(bytes))
        .then(buffer=>{skillBuffer=buffer;})
        .catch(error=>{console.warn('R15 audio unavailable',error);skillDecode=null;});
    }
  }catch(error){console.warn('Game audio unavailable',error);}
}
function syncMusic(){
  if(!themePlayer||!state)return;
  const playing=settings.musicEnabled&&state.phase!=='ready'&&!state.paused&&!state.frozen;
  themePlayer.set(playing,settings.musicVolume*(state.phase==='end'?.63:1));
}
function audioInit(){
  prepareAudio();
  if(audio&&audio.state!=='running')audio.resume().catch(updateAudioPrompt);
}
unlockAudioButton.addEventListener('click',enableLiveAudio);
function randomize(){let v=new Uint32Array(1);if(window.crypto?.getRandomValues)window.crypto.getRandomValues(v);else v[0]=Math.floor(Math.random()*4294967296);settings.seed=v[0];const pool=keys.filter(k=>!classes[k].immortal);let x=v[0];function pick(list){x=(Math.imul(x,1664525)+1013904223)>>>0;return list[Math.floor(x/4294967296*list.length)];}settings.a1=pick(pool);settings.b1=pick(pool.filter(k=>k!==settings.a1));settings.a2=pick(pool);settings.b2=pick(pool);reset();}
function setResolution(){dims();reset();}
const controls=[
 select('mode','Match','รูปแบบการต่อสู้',[opt('1v1','1 vs 1'),opt('2v2','2 vs 2')],reset,locked),
 action('randomize','Match','สุ่มคู่ + Seed',randomize,locked),
 bool('autoSeed','Match','สุ่ม Seed ใหม่ทุกรอบ',reset,locked),
 number('seed','Match','Seed (ปิดสุ่มเพื่อเล่นซ้ำ)',0,4294967295,1,reset,()=>locked()||settings.autoSeed),
 status('matchSeed','Match','Seed รอบปัจจุบัน',()=>String(state.matchSeed)),
 number('timeLimit','Match','เวลาสูงสุด (วินาที)',15,180,5,reset,locked),
 select('a1','Team Cyan','นักสู้ A1',roster,reset,locked),
 select('a2','Team Cyan','นักสู้ A2',roster,reset,()=>locked()||settings.mode!=='2v2'),
 select('b1','Team Coral','นักสู้ B1',roster,reset,locked),
 select('b2','Team Coral','นักสู้ B2',roster,reset,()=>locked()||settings.mode!=='2v2'),
 action('start','Battle','เริ่ม / เล่นต่อ',start,()=>busy()||(active()&&!state.paused&&!state.frozen)),
 action('pause','Battle','พัก / เล่นต่อ',pause,()=>busy()||!active()),
 action('restart','Battle','เริ่มรอบใหม่',restart,busy),
 action('reset','Battle','กลับฉากเริ่มต้น',reset,busy),
 number('speed','Battle','ความเร็วเกม',.25,4,.25,null,busy),
 status('matchStatus','Battle','สถานะ',()=>({ready:'READY',intro:'INTRO',fight:'LIVE',end:winnerLabel()+resultSideTag()})[state.phase]+(state.frozen?' / PREPARED':state.paused?' / PAUSED':'')+' · '+state.elapsed.toFixed(1)+'s'),
 status('kaoSkill','Battle','เก้า · Cling Bite / R15',()=>{let riders=state.balls.filter(b=>b.key==='kao');return riders.length?riders.map(b=>{if(b.hp<=0)return 'KO';const cling=state.reels.some(p=>p.target===b.id&&p.counter)?'COUNTER BITE':state.clings.some(p=>p.owner===b.id)?'BITE ACTIVE':b.clingCool<=0?'BITE READY':'BITE '+b.clingCool.toFixed(1)+'s';const r15=state.bikes.some(p=>p.owner===b.id)?'R15 ACTIVE':b.dashCool<=0?'R15 READY':'R15 '+b.dashCool.toFixed(1)+'s';return cling+' · '+r15+' · '+(b.lunge?'LUNGE ACTIVE':b.lungeCool<=0?'LUNGE READY':'LUNGE '+b.lungeCool.toFixed(1)+'s');}).join(' / '):'ไม่ได้เลือก';}),
 status('klaSkill','Battle','กล้า · Double Wall / Ultimate',()=>{const builders=state.balls.filter(b=>b.key==='kla');return builders.length?builders.map(b=>b.hp<=0?'KO':b.cast?'ULT '+(b.cast.walls<4?'WALL '+b.cast.walls+'/4':'DROP '+b.cast.sent+'/'+b.cast.total):'WALL '+b.buildCool.toFixed(1)+'s · ULT '+b.ultCool.toFixed(1)+'s').join(' / '):'ไม่ได้เลือก';}),
 status('tesSkill','Battle','เทส · Hook Spin / Shark',()=>{const anglers=state.balls.filter(b=>b.key==='tes');return anglers.length?anglers.map(b=>{if(b.hp<=0)return 'KO';const reel=state.reels.some(p=>p.owner===b.id),shark=state.sharks.some(p=>p.owner===b.id);const hook=reel?'HOOK ACTIVE':b.reelCool<=0?'HOOK READY':'HOOK '+b.reelCool.toFixed(1)+'s';const bite=shark?'SHARK ACTIVE':b.sharkCool<=0?'SHARK READY':'SHARK '+b.sharkCool.toFixed(1)+'s';return hook+' · '+bite;}).join(' / '):'ไม่ได้เลือก';}),
 status('aySkill','Battle','อาย · รักเทส',()=>{const lovers=state.balls.filter(b=>b.key==='ay');return lovers.length?lovers.map(b=>{if(b.hp<=0)return 'KO';const active=state.loveMarks.filter(p=>p.owner===b.id).length;const flying=state.loveFlights.filter(p=>p.owner===b.id).length;return 'FIELD '+active+'/'+LOVE.max+' · AIR '+flying+' · THROW '+Math.max(0,b.loveNext-state.elapsed).toFixed(2)+'s · '+(b.heartCast?'ULT '+b.heartCast.sent+'/'+HEART.count:b.heartCool<=1e-8?'ULT READY · HP GAP 15':'ULT '+b.heartCool.toFixed(1)+'s');}).join(' / '):'ไม่ได้เลือก';}),
 status('piSkill','Battle','พี · Frog Barrage',()=>{const monks=state.balls.filter(b=>b.key==='pi');return monks.length?monks.map(b=>{if(b.hp<=0)return 'KO';return 'RAPID SHOT · ATK '+classes.pi.damage.toFixed(1)+' · RATE '+classes.pi.rate.toFixed(2)+'s · '+(b.bankCast?'GEOMETRY '+(BANK.count-b.bankCast.left)+'/'+BANK.count:'ULT '+b.bankCool.toFixed(1)+'s');}).join(' / '):'ไม่ได้เลือก';}),
 status('siratSkill','Battle','ครูศิรัต · ระนาด',()=>{const fighters=state.balls.filter(b=>b.key==='sirat');return fighters.length?fighters.map(b=>b.hp<=0?'KO':b.musicCast?'RHYTHM':b.musicCool<=1e-8?'READY':b.musicCool.toFixed(1)+'s').join(' / '):'ไม่ได้เลือก';}),
 status('mintSkill','Battle','ครูมิ้นท์ · ไม้ฟาด',()=>{const fighters=state.balls.filter(b=>b.key==='mint');return fighters.length?fighters.map(b=>b.hp<=0?'KO':b.stickCombo?'COMBO':b.stickComboCool<=1e-8?'READY':b.stickComboCool.toFixed(1)+'s').join(' / '):'ไม่ได้เลือก';}),
 status('nuengSkill','Battle','ครูหนึ่ง · ควิซ',()=>{const teachers=state.balls.filter(b=>b.key==='nueng');return teachers.length?teachers.map(b=>b.hp<=0?'KO':b.quizCast?'QUIZ':b.quizCool<=1e-8?'READY':b.quizCool.toFixed(1)+'s').join(' / '):'ไม่ได้เลือก';}),
 status('ingSkill','Battle','ผอ. อิงฟ้า · Assembly Call',()=>{const bs=state.balls.filter(b=>b.key==='ing');return bs.length?bs.map(b=>b.hp<=0?'KO':state.assembly.some(p=>p.owner===b.id&&!p.fired)?'ASSEMBLY!':'CALL '+b.assemblyCool.toFixed(1)+'s').join(' / '):'ไม่ได้เลือก';}),
 status('hpStatus','Battle','HP รวม',()=>[0,1].map(t=>state.balls.filter(b=>b.team===t).some(b=>classes[b.key].immortal)?'∞':Math.ceil(state.balls.filter(b=>b.team===t).reduce((s,b)=>s+b.hp,0))).join(' vs ')),
 status('hitCount','Battle','จำนวนการโจมตีโดน',()=>String(state.hits)),
 status('damageStatus','Battle','ดาเมจสะสม',()=>state.balls.map(b=>classes[b.key].name+' '+Math.round(classes[b.key].immortal?b.taken:b.damage)).join(' · ')),
 status('matchFeed','Battle','เหตุการณ์ล่าสุด',()=>state.events.length?state.events.map(e=>e.time.toFixed(1)+'s '+e.text).join(' / '):'ยังไม่มี'),
 status('pressureStatus','Battle','แรงกดดันช่วงท้าย',()=>settings.pressure&&!practiceMode()&&state.elapsed>settings.timeLimit*.6?'ทำงาน':'ไม่ทำงาน'),
 select('resolution','Video','Canvas resolution',[opt('1080x1920','9:16 · 1080 × 1920'),opt('1920x1080','16:9 · 1920 × 1080'),opt('720x1280','9:16 · 720 × 1280'),opt('1280x720','16:9 · 1280 × 720'),opt('1080x1080','1:1 · 1080 × 1080'),opt('720x720','1:1 · 720 × 720')],setResolution,locked),
 bool('practice','Match','โหมดทดสอบอมตะ (ไม่จำกัดเวลา)',reset,locked),
 number('assist','Match','แรงเข้าหาคู่ต่อสู้',0,1,.05,reset,locked),
 bool('pressure','Match','เพิ่มความเสียหายช่วงท้าย',reset,locked),
 bool('showTrails','Video','แสดงรอยการเคลื่อนที่',null,busy),
 select('arenaStyle','Video','พื้นสนาม',[opt('classic','Grid'),opt('checker','Checker')],null,busy),
 status('arenaSize','Video','ขนาดสนามจริง',()=>Math.round(arena.w*scale)+' × '+Math.round(arena.h*scale)+' px (1:1)'),
 bool('intro','Video','Cinematic VS intro',null,locked),
 bool('effects','Video','เอฟเฟกต์ / Trail',null,busy),
 bool('showDamage','Video','ตัวเลขความเสียหาย',null,busy),
 select('theme','Video','รูปแบบสนาม',[opt('neon','Neon dark'),opt('minimal','Minimal dark'),opt('light','Ice light')],null,busy),
 bool('musicEnabled','Audio','เพลงประจำเกม · Orbit Rally',syncMusic),
 number('musicVolume','Audio','ระดับเสียงเพลง (%)',0,100,5,syncMusic),
 number('skillOffset','Audio','เสียง R15 · เริ่มที่วินาที',0,.9,.1,null,busy),
 number('skillLength','Audio','เสียง R15 · ระยะเล่น (วินาที)',.1,1,.1,null,busy),
 action('previewSkill','Audio','ฟังเสียง R15',()=>{prepareAudio();const ticket=++previewGeneration;if(audio)Promise.all([audio.resume(),skillDecode]).then(()=>{if(ticket===previewGeneration&&!active())playSkillAudio();}).catch(updateAudioPrompt);},active),
 status('canvasSize','Video','ขนาด Canvas จริง',()=>canvas.width+' × '+canvas.height),
 status('audioStatus','Audio','สถานะเสียง',()=>audio?.state==='running'?(skillBuffer?'ON · R15 ready':'ON · loading R15'):'แตะพื้นที่เกมเพื่อปลดล็อกเสียง')
];
const groups={'Battle':'ควบคุมการต่อสู้','Match':'ตั้งค่าการแข่งขัน','Team Cyan':'ทีมฟ้า','Team Coral':'ทีมแดง','Video':'ภาพและวิดีโอ','Audio':'เสียง'};
const rosterPreviews=new Map();
function paintRosterPreview(id,key){const thumb=rosterPreviews.get(id);if(!thumb||!classes[key])return;const p=thumb.getContext('2d');p.clearRect(0,0,64,64);p.fillStyle=classes[key].color;p.beginPath();p.arc(32,32,30,0,TAU);p.fill();drawPortrait(key,32,32,30,p);}
function buildUI(){
 const root=document.getElementById('controls');
 const detail=document.createElement('details'),summary=document.createElement('summary');
 summary.textContent='รายละเอียดการต่อสู้';detail.append(summary);
 const tabs=document.createElement('div');tabs.className='tabs';tabs.setAttribute('role','tablist');
 tabs.setAttribute('aria-label','การตั้งค่าเกม');
 const pages=[
   ['roster','นักสู้',['Team Cyan','Team Coral']],['match','แมตช์',['Match']],
   ['video','ภาพ',['Video']],['audio','เสียง',['Audio']]
 ];
 const panels=new Map(),buttons=[];
 const battle=document.createElement('fieldset');battle.className='battle';
 const heading=document.createElement('legend');heading.textContent=groups.Battle;battle.append(heading);
 const actions=document.createElement('div');actions.className='battle-actions';battle.append(actions);
 root.append(battle,tabs);
 function selectTab(index){
   pages.forEach(([id],i)=>{
     panels.get(id).hidden=i!==index;buttons[i].tabIndex=i===index?0:-1;
     buttons[i].setAttribute('aria-selected',String(i===index));
   });
 }
 pages.forEach(([id,title],index)=>{
   const tab=document.createElement('button'),panel=document.createElement('div');
   tab.type='button';tab.id='tab-'+id;tab.textContent=title;tab.setAttribute('role','tab');
   tab.setAttribute('aria-controls','panel-'+id);tab.onclick=()=>selectTab(index);
   tab.onkeydown=e=>{
     const keys=['ArrowLeft','ArrowRight','Home','End'];
     if(!keys.includes(e.key))return;
     e.preventDefault();
     const next=e.key==='Home'?0:e.key==='End'?pages.length-1:(index+(e.key==='ArrowRight'?1:-1)+pages.length)%pages.length;
     selectTab(next);buttons[next].focus();
   };
   panel.id='panel-'+id;panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',tab.id);
   tabs.append(tab);root.append(panel);panels.set(id,panel);buttons.push(tab);
 });
 for(const group of Object.keys(groups)){
   let fs=battle;
   if(group!=='Battle'){
     fs=document.createElement('fieldset');const legend=document.createElement('legend');legend.textContent=groups[group];fs.append(legend);
     fs.className=group==='Team Cyan'?'cyan':group==='Team Coral'?'coral':'';
     panels.get(pages.find(page=>page[2].includes(group))[0]).append(fs);
   }
   for(const c of controls.filter(item=>item.group===group)){
     const parent=group==='Battle'?(c.kind==='action'?actions:detail):fs;
     let el;
     if(c.kind==='action'){
       el=document.createElement('button');el.type='button';el.textContent=c.label;el.dataset.id=c.id;
       el.onclick=()=>{audioInit();c.apply();};parent.append(el);
     }else if(c.kind==='status'){
       el=document.createElement('div');el.className='status';parent.append(el);
     }else{
       const label=document.createElement('label'),span=document.createElement('span');
       label.className='control'+(c.kind==='boolean'?' toggle':'');span.textContent=c.label;label.append(span);
       if(c.kind==='select'){
         el=document.createElement('select');
         for(const o of c.options){const option=document.createElement('option');option.value=o.value;option.textContent=o.label;el.append(option);}
       }else{
         el=document.createElement('input');el.type=c.kind==='boolean'?'checkbox':'number';
         if(c.kind==='number'){el.min=c.min;el.max=c.max;el.step=c.step;el.inputMode='decimal';}
       }
       el.id='ctrl-'+c.id;
       el.onchange=()=>{c.apply(c.kind==='boolean'?el.checked:c.kind==='number'?el.valueAsNumber:el.value);syncUI(true);};
       if(['a1','a2','b1','b2'].includes(c.id)){
         const row=document.createElement('div'),thumb=document.createElement('canvas');row.className='character-picker';
         thumb.width=thumb.height=64;thumb.className='character-preview';thumb.setAttribute('aria-hidden','true');
         rosterPreviews.set(c.id,thumb);row.append(thumb,el);label.append(row);
       }else label.append(el);
       parent.append(label);
     }
     uiEls.set(c.id,el);
   }
 }
 battle.append(detail);selectTab(0);
}
function syncUI(force=false){for(const c of controls){let el=uiEls.get(c.id);if(!el)continue;if(c.kind==='status'){el.textContent=c.label+': '+c.read();continue;}el.disabled=typeof c.disabled==='function'?c.disabled():!!c.disabled;if(c.kind==='action')continue;let v=c.read();if(rosterPreviews.has(c.id))paintRosterPreview(c.id,v);if(c.kind==='boolean')el.checked=v;else if(force||document.activeElement!==el)el.value=String(v);}}
function setHostedUI(enabled){if(typeof enabled!=='boolean')return;hosted=enabled;document.body.classList.toggle('studio-hosted',hosted);updateAudioPrompt();syncUI(true);}
// Studio's documented v3 recording contract: reset+freeze, then synchronous launch.
// No canvas replacement, no timeout or manual start of the host encoder.
function prepareRestart(){reset();state.phase=settings.intro?'intro':'fight';state.frozen=true;state.paused=false;state.introT=0;draw();syncUI();}
function launch(){if(state.phase==='ready')start();else if(state.phase==='end'){/* Current-scene capture of final results remains final. */}else {const wasPaused=state.paused||state.frozen;state.paused=false;state.frozen=false;if(wasPaused)resumeBikeAudio();}syncMusic();draw();syncUI();}
// SDK has no documented cancel/end callback; a canceled prepare must remain recoverable.
// Host itself locks its controls during capture; local controls must not be permanently locked.
// In hosted mode the host owns the command lock, so do not retain a private lock.
function prepareForHost(){prepareRestart();}
canvas.addEventListener('pointerdown',audioInit);document.addEventListener('keydown',e=>{if(hosted||e.repeat||['INPUT','SELECT','BUTTON','TEXTAREA'].includes(document.activeElement?.tagName))return;if(e.code==='Space'){e.preventDefault();audioInit();if(active())pause();else start();}else if(e.code==='KeyR')reset();});
if(!window.SimVerse&&window.matchMedia?.('(min-width: 860px) and (orientation: landscape)').matches){
 settings.resolution='1080x1080';
}
dims();buildUI();reset();syncUI(true);
if(window.SimVerse&&typeof window.SimVerse.register==='function'){
  prepareAudio();
  try{
    window.SimVerse.register({canvas,audioContext:audio,audioStream:audioOut?.stream,
      scene:{controls,setHostedUI},recording:{prepareRestart:prepareForHost,launch}});
  }catch(e){console.warn('SimVerse registration failed; standalone controls retained.',e);setHostedUI(false);}
}
requestAnimationFrame(frame);
})();
