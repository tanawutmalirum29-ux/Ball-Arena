// Run: node tests/ranat-audio-test.cjs
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const code=fs.readFileSync(path.join(__dirname,'../game/js/action-audio.js'),'utf8');
const {createArenaSounds,createRanatStrike,ranatPitches}=Function(code+'\nreturn {createArenaSounds,createRanatStrike,ranatPitches}')();
function mock(sr){
 const played=[],buffers=[];
 const param=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){}});
 const node=()=>({gain:param(),frequency:param(),Q:param(),connect(n){return n},disconnect(){},start(t){played.push(this)},stop(){}});
 const context={sampleRate:sr,currentTime:1,state:'running',createGain:node,createOscillator:node,createBufferSource:node,createBiquadFilter:node,createBuffer(ch,n,sr){const data=new Float32Array(n),buf={sampleRate:sr,duration:n/sr,getChannelData(){return data}};buffers.push(buf);return buf;}};
 return {context,played,buffers};
}
function rms(a,lo,hi){let sum=0,n=0;for(let i=lo;i<hi;i++){sum+=a[i]**2;n++;}return Math.sqrt(sum/n);}
function peakFrequency(a,sr){let best=0,hz=0;for(let f=480;f<=700;f+=.5){let re=0,im=0;for(let i=Math.floor(sr*.065);i<Math.floor(sr*.245);i++){let w=.5-.5*Math.cos(2*Math.PI*(i-sr*.065)/(sr*.18));re+=a[i]*w*Math.cos(2*Math.PI*f*i/sr);im+=a[i]*w*Math.sin(2*Math.PI*f*i/sr);}let mag=re*re+im*im;if(mag>best){best=mag;hz=f;}}return hz;}
function run(){
 const report=[];
 for(const sr of [44100,48000]){
  const {context,played}=mock(sr),play=createArenaSounds(context,{});
  play('ranatDo',1,.85);context.currentTime+=.150;play('ranatMi',1,.85);
  assert.equal(played.length,2);assert.notEqual(played[0].buffer,played[1].buffer);
  for(let i=0;i<2;i++){
   const name=i?'ranatMi':'ranatDo',b=played[i].buffer,a=b.getChannelData(0);
   assert.ok(a.every(Number.isFinite));assert.equal(a[0],0);assert.ok(Math.abs(a.at(-1))<.001);
   const peak=a.reduce((v,x)=>Math.max(v,Math.abs(x)),0);
   assert.ok(peak<=.881&&peak>=.879);
   const early=rms(a,Math.floor(sr*.005),Math.floor(sr*.04)),late=rms(a,Math.floor(sr*.25),Math.floor(sr*.32));
   assert.ok(late<early*.1);
   const hz=peakFrequency(a,sr);assert.ok(Math.abs(hz-ranatPitches[name])<1.1);
   report.push({sr,name,hz,peak,tailRatio:late/early,duration:b.duration});
  }
  // Simultaneous strikes are not silently dropped by the generic debounce.
  play('ranatMi',1,.85);assert.equal(played.length,3);
  played.slice().forEach(s=>s.onended());
  context.state='suspended';play('ranatDo');assert.equal(played.length,3);
  context.state='running';play('unknown');assert.equal(played.length,3);
  play('ranatDo');assert.equal(played.length,4);
  played[3].onended();
 }
 return report;
}
console.log(JSON.stringify(run(),null,2));
