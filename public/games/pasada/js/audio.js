// Pasada • original 32-bar score. Eighth notes, four sections with a shared refrain.
const score=[
 // bass, guitar voicing, lead phrase (zero is a rest)
 [36,[55,60,64,71],[0,64,67,69,0,67,64,62]],
 [35,[55,59,62,67],[62,0,59,62,67,0,0,64]],
 [33,[57,60,64,67],[69,0,72,71,0,69,67,64]],
 [31,[55,59,62,65],[62,0,0,59,0,62,64,0]],
 [29,[53,57,60,64],[65,0,69,72,0,69,67,65]],
 [28,[55,60,64,67],[64,0,60,64,67,0,64,0]],
 [26,[53,57,60,65],[62,65,0,69,0,67,65,62]],
 [31,[55,59,62,65],[59,0,62,0,67,0,0,0]],
 [36,[55,60,64,71],[0,64,67,69,72,0,71,67]],
 [35,[55,59,62,67],[74,0,71,67,0,62,64,67]],
 [33,[57,60,64,67],[69,0,0,72,71,69,67,0]],
 [28,[52,55,59,64],[64,0,67,0,0,64,62,60]],
 [29,[53,57,60,64],[69,0,72,74,76,0,74,72]],
 [31,[55,59,62,65],[71,0,67,69,0,67,62,59]],
 [36,[55,60,64,69],[60,0,64,67,0,64,60,0]],
 [36,[55,60,64,67],[0,0,0,0,67,69,71,0]],
 [29,[53,57,60,64],[72,0,0,69,76,0,72,0]],
 [31,[55,59,62,67],[71,0,74,71,0,67,0,0]],
 [28,[52,55,59,64],[67,0,0,64,71,0,67,0]],
 [33,[52,57,60,64],[69,72,0,76,0,0,72,69]],
 [26,[53,57,60,64],[65,0,69,0,72,0,69,65]],
 [28,[52,56,59,62],[64,0,68,71,0,68,64,0]],
 [33,[52,57,60,64],[69,0,0,64,72,0,71,69]],
 [31,[53,55,59,62],[67,0,0,0,62,64,65,0]]
]
let audio,musicBus,effectsBus,voiceBus,ambience,noiseBuffer,motor,motorLevel,roadNoise,rainNoise
let nextBeat=0,beat=0
const instruments=new Map()
function gain(bus,amount){
 const node=audio.createGain()
 node.gain.value=amount;node.connect(bus)
 return node
}
function setupSound(context){
 audio=context
 const output=audio.createDynamicsCompressor()
 output.threshold.value=-10;output.ratio.value=4;output.knee.value=8
 output.connect(audio.destination)
 musicBus=gain(output,0);effectsBus=gain(output,0);voiceBus=gain(output,1)
 // A quiet early reflection puts the call inside the jeepney.
 const cabin=audio.createDelay()
 cabin.delayTime.value=.024
 voiceBus.connect(cabin).connect(gain(output,.095))
 // Short reflections give the plucked strings space without echoing the dialogue.
 for(const [delay,level] of [[.072,.12],[.205,.085]]){
  const tap=audio.createDelay()
  tap.delayTime.value=delay
  musicBus.connect(tap).connect(gain(output,level))
 }
 const rate=audio.sampleRate
 noiseBuffer=audio.createBuffer(1,rate*2,rate)
 const samples=noiseBuffer.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 ambience=gain(effectsBus,0)
 motor=audio.createOscillator()
 const harmonics=new Float32Array([0,1,.65,.29,.13,.25,.12,.09,.07,.04,.05,.02,.015])
 motor.setPeriodicWave(audio.createPeriodicWave(new Float32Array(harmonics.length),harmonics))
 motor.frequency.value=32
 motorLevel=gain(ambience,.026)
 motor.connect(motorLevel);motor.start()
 roadNoise=noiseLoop(430)
 rainNoise=noiseLoop(3900)
 mix()
}
function enableAudio(){
 if(!window.AudioContext||(!profile.music&&!profile.sound&&!profile.voices))return
 if(!audio){
  setupSound(new AudioContext())
  setInterval(scheduleMusic,50)
 }
 if(audio.state==='suspended')audio.resume().catch(()=>{})
 mix()
}
function mix(){
 if(!playing||!profile.voices||profile.voicesLevel===0||document.hidden)stopVoices()
 if(!audio)return
 const t=audio.currentTime
 const level=(key,vol)=>profile[key]&&!document.hidden?(profile[key+'Level']??100)*vol/100:0
 musicBus.gain.setTargetAtTime(level('music',speaking ? .24 : playing ? .58 : .85),t,.06)
 effectsBus.gain.setTargetAtTime(level('sound',speaking ? .57 : 1),t,.025)
 voiceBus.gain.setTargetAtTime(level('voices',1),t,.01)
 ambience.gain.setTargetAtTime(playing&&!document.hidden?1:0,t,.1)
}
function noiseLoop(freq){
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),level=gain(ambience,0)
 filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=.65
 src.buffer=noiseBuffer;src.loop=true
 src.connect(filter).connect(level);src.start()
 return level.gain
}
function updateDriveSound(s){
 if(!audio||!playing||!profile.sound||audio.state!=='running')return
 const t=audio.currentTime
 if(t<(s.soundUpdate||0))return
 s.soundUpdate=t+.045
 const gear=s.v<5?1:s.v<10?2:3
 const throttle=pressing('gas')&&!pressing('brake')&&!s.parked&&!s.approach
 const revving=throttle||s.v>(s.lastSpeed??s.v)+.02
 s.lastSpeed=s.v
 const rpm=32+s.v*10/(.36+gear*.64)+(throttle?6:0)+Math.sin(t*17)*.8
 motor.frequency.setTargetAtTime(rpm,t,.08)
 motorLevel.gain.setTargetAtTime(revving ? .059 : .026+s.v*.00065,t,.1)
 roadNoise.setTargetAtTime(.004+s.v*.0028,t,.11)
 rainNoise.setTargetAtTime(raining() ? .045 : 0,t,.22)
 const braking=pressing('brake')&&s.v>1
 if(braking&&!s.braking)effect('stop')
 s.braking=braking
 if(raining()&&Math.floor(s.time*1.27)!==s.sweep){
  s.sweep=Math.floor(s.time*1.27)
  noise(effectsBus,t,.36,.045,1450,.09)
 }
}
function note(bus,hz,at,length,volume,wave='sine',endHz=hz){
 const osc=audio.createOscillator(),env=gain(bus,0)
 osc.type=wave;osc.frequency.setValueAtTime(hz,at)
 if(endHz!==hz)osc.frequency.exponentialRampToValueAtTime(endHz,at+length)
 env.gain.linearRampToValueAtTime(0,at)
 env.gain.linearRampToValueAtTime(volume,at+.006)
 env.gain.exponentialRampToValueAtTime(.0001,at+length)
 osc.connect(env);osc.start(at);osc.stop(at+length+.01)
}
function noise(bus,at,duration,volume,hz,attack=.004){
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),env=gain(bus,0)
 src.buffer=noiseBuffer
 filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=1.15
 env.gain.setValueAtTime(0,at);env.gain.linearRampToValueAtTime(volume,at+attack)
 env.gain.exponentialRampToValueAtTime(.0001,at+duration)
 src.connect(filter).connect(env);src.start(at,Math.random());src.stop(at+duration+.01)
}
// Generate each pitch once. Higher partials decay faster than the fundamental.
function instrument(kind,midi){
 const id=kind+midi
 if(instruments.has(id))return instruments.get(id)
 const bass=kind==='bass',lead=kind==='lead'
 const rate=22050,hz=440*2**((midi-69)/12)
 const buffer=audio.createBuffer(1,Math.floor(rate*(lead?1.1:bass ? .51 : .35)),rate)
 const data=buffer.getChannelData(0)
 const spectrum=bass?[.9,.42,.13]:lead?[.78,.35,.23,.09,.17,.08,.04]:[.64,.43,.28,.13,.08,.13]
 spectrum.forEach((level,h)=>{
  const w=2*Math.PI*hz*(h+1)/rate
  const decay=Math.exp(-(6+h*2.5)/data.length)
  for(let i=0;i<data.length;i++){
   data[i]+=Math.sin(w*i)*level
   level*=decay
  }
 })
 for(let i=0;i<data.length;i++)data[i]*=Math.min(1,i/85,(data.length-i)/180)
 instruments.set(id,buffer)
 return buffer
}
function pluck(kind,midi,at,volume,pan,detune=0){
 const src=audio.createBufferSource(),stereo=audio.createStereoPanner()
 src.buffer=instrument(kind,midi);src.detune.value=detune
 stereo.pan.value=pan
 src.connect(stereo).connect(gain(musicBus,volume))
 src.start(at)
}
function scoreStep(step,at){
 const bar=step>>3,i=step%8
 const [root,chord,melody]=score[bar<24?bar:bar-16]
 const drive=playing&&!state.parked,full=bar>=8&&bar<24
 if(i===0||i===4||i===7&&bar%2===1){
  const pitch=i===4?root+7:i===7?root+12:root
  pluck('bass',pitch,at,.098,0)
 }
 if(i===1||i===6||i===3&&full||i===4&&!full){
  chord.forEach((pitch,j)=>pluck('guitar',pitch,at+j*.012,.021,-.38))
  noise(musicBus,at,.095,.028,3200)
 }
 if(melody[i]){
  pluck('lead',melody[i],at,.065,.17)
  pluck('lead',melody[i],at+.013,.033,-.14,8)
  if(bar>=24)pluck('guitar',melody[i]-12,at+.015,.026,.44)
 }
 if(i===0||i===4||i===5&&drive&&bar%2){
  note(musicBus,148,at,.21,.135,'sine',46)
  noise(musicBus,at,.048,.046,1300)
 }
 if(i===2||i===6){
  noise(musicBus,at,.16,.11,2100)
  note(musicBus,393,at,.085,.049,'triangle',285)
 }
 if(drive||i%2)noise(musicBus,at,i%2 ? .128 : .062,i%2 ? .046 : .032,7600)
 if((drive||full)&&(i===3||i===7))note(musicBus,i===3?245:185,at,.147,.048,'sine',129)
}
function scheduleMusic(){
 if(!profile.music||document.hidden||audio.state!=='running')return
 if(nextBeat<audio.currentTime)nextBeat=audio.currentTime+.035
 while(nextBeat<audio.currentTime+.18){
  const tempo=playing?(rushHour(state.d)?116:106):98
  scoreStep(beat,nextBeat+(beat%2 ? .014 : 0))
  nextBeat+=30/tempo
  beat=(beat+1)%256
 }
}
function beep(freq=550,delay=0){
 if(!profile.sound||!audio)return
 const t=audio.currentTime+delay
 note(effectsBus,freq,t,.31,.079)
 note(effectsBus,freq*2.01,t,.15,.019)
}
function effect(name,value=0){
 if(!audio||!profile.sound)return
 const t=audio.currentTime
 const hit=(at,hz,vol)=>note(effectsBus,hz,at,.13,vol,'triangle',hz*.48)
 const coin=(at,hz)=>{
  noise(effectsBus,at,.056,.13,5100)
  for(const ratio of [1,1.48,2.43])note(effectsBus,hz*ratio,at,.36,.052/ratio)
  note(effectsBus,hz*.86,at+.067,.12,.027)
 }
 switch(name){
  case 'click':hit(t,870,.035);break
  case 'coin':coin(t,1810-Math.log2(value)*146);break
  case 'board':hit(t,210,.12);hit(t+.14,165,.11);noise(effectsBus,t+.12,.18,.13,490);break
  case 'cash':coin(t,1150);coin(t+.09,1620);beep(1319,.16);break
  case 'exit':hit(t,133,.11);beep(784,.07);beep(587,.2);break
  case 'go':hit(t,190,.15);note(effectsBus,70,t,.46,.073,'triangle',175);break
  case 'stop':noise(effectsBus,t,.64,.145,2800,.045);hit(t+.08,175,.08);break
  case 'horn':
   for(const hz of [349,440])for(const delay of [0,.19]){
    note(effectsBus,hz,t+delay,delay ? .4 : .24,.057,'sawtooth',hz*.97)
    note(effectsBus,hz,t+delay,delay ? .42 : .26,.037,'sine',hz*.97)
   }
   break
  case 'bump':noise(effectsBus,t,.4,.42,380);hit(t,137,.3);hit(t+.12,98,.14);break
  case 'error':hit(t,373,.1);hit(t+.13,275,.1);break
  case 'finish':[523,659,784,1047].forEach((hz,i)=>beep(hz,i*.12));break
 }
}
const voiceBuffers=new Map()
const voiceQueue=[]
let speaking=null
let nextVoice=Math.floor(Math.random()*passengerClips.length)
const takeCounts=passengerClips.map(()=>0)
function passengerVoice(){
 // Keep a rider's voice and seat position consistent throughout the trip.
 const index=nextVoice
 nextVoice=(index+1)%passengerClips.length
 return {index,take:takeCounts[index]++,rate:.97+Math.random()*.06,pan:Math.random()*.46-.23}
}
function stopVoices(){
 voiceQueue.length=0
 if(speaking){
  speaking.source.onended=null
  speaking.source.stop()
  speaking=null
 }
}
const isDropCall=line=>Object.hasOwn(dropLines,line)
function say(line,rider){
 if(!playing||!profile.voices||profile.voicesLevel===0||!audio||document.hidden)return
 if(isDropCall(line)&&!isDropCall(speaking?.line))stopVoices()
 if(speaking?.line===line||voiceQueue.some(item=>item.line===line))return
 voiceQueue.push({line,rider})
 playVoice()
}
function playVoice(){
 if(speaking||!voiceQueue.length)return
 const {line,rider}=voiceQueue.shift()
 if(line!=='salamat'&&(!state.groups.includes(rider)||(!isDropCall(line)&&rider.paid)))return playVoice()
 const {index,take,rate,pan}=rider.voice
 const takes=passengerClips[index][line]
 const variant=take%takes.length
 const key=index+'-'+line+'-'+variant
 if(!voiceBuffers.has(key)){
  const bytes=atob(takes[variant])
  const buffer=audio.createBuffer(1,bytes.length/2,24000)
  const samples=buffer.getChannelData(0)
  for(let i=0;i<samples.length;i++){
   const pcm=bytes.charCodeAt(i*2)|(bytes.charCodeAt(i*2+1)<<8)
   samples[i]=(pcm>=32768?pcm-65536:pcm)/32768
  }
  voiceBuffers.set(key,buffer)
 }
 const source=audio.createBufferSource()
 source.buffer=voiceBuffers.get(key)
 source.playbackRate.value=rate
 const seat=audio.createStereoPanner()
 seat.pan.value=pan
 source.connect(seat).connect(voiceBus)
 speaking={line,source};mix()
 source.onended=()=>{speaking=null;playVoice();mix()}
 source.start()
}
function soundMenu(back){
 function toggle(key){
  profile[key]=!profile[key];enableAudio();mix();save()
  if(key==='sound')effect('cash')
  soundMenu(back)
 }
 panel('Audio',window.AudioContext?'Preferences are saved on this browser.':'Web Audio is unavailable in this browser.',[
  ['Music • '+(profile.music?'On':'Off'),()=>toggle('music')],
  ['Sound effects • '+(profile.sound?'On':'Off'),()=>toggle('sound')],
  ['Passenger voices • '+(profile.voices?'On':'Off'),()=>toggle('voices')],
  ['Back',back,'green']
 ])
 const toggles=Array.from($('options').children)
 for(const [i,key] of ['music','sound','voices'].entries()){
  const row=document.createElement('div'),slider=document.createElement('input')
  row.className='mixerRow'
  slider.type='range';slider.min=0;slider.max=100;slider.step=1
  slider.value=profile[key+'Level']??100
  slider.disabled=!profile[key]
  slider.setAttribute('aria-label',toggles[i].textContent.split(' • ')[0]+' volume')
  slider.oninput=()=>{profile[key+'Level']=Number(slider.value);mix()}
  slider.onchange=()=>{save();if(key==='sound')effect('coin',5)}
  toggles[i].replaceWith(row)
  row.append(toggles[i],slider)
 }
}
document.addEventListener('click',e=>{
 enableAudio()
 if(e.target.closest('button')&&!e.target.closest('footer'))effect('click')
},true)
document.addEventListener('visibilitychange',mix)
