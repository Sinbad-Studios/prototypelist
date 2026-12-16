// Original eight-bar instrumental. Schedule against the audio clock, independently of frame rate.
let audio,musicBus,effectsBus,motor,motorGain,nextBeat=0,beat=0
const chords=[
 [48,60,64,67,71],[45,60,64,67,69],[41,60,64,65,69],[43,59,62,65,67],
 [40,59,62,64,67],[45,60,64,67,69],[38,57,60,62,65],[43,59,62,65,69]
]
const tune=[
 [76,0,79,81,0,79,76,0],[72,0,0,76,74,0,72,0],
 [69,72,0,76,0,77,76,72],[74,0,0,0,67,0,71,74],
 [79,0,78,79,0,83,0,79],[81,0,76,0,72,74,76,0],
 [77,0,76,74,0,69,0,72],[71,74,0,79,0,74,0,0]
]
function enableAudio(){
 if(!window.AudioContext||(!profile.music&&!profile.sound&&!profile.voices))return
 if(!audio){
  audio=new AudioContext()
  musicBus=audio.createGain();effectsBus=audio.createGain()
  musicBus.connect(audio.destination);effectsBus.connect(audio.destination)
  motor=audio.createOscillator();motor.type='triangle'
  motorGain=audio.createGain();motorGain.gain.value=0
  motor.connect(motorGain).connect(effectsBus);motor.start()
  setInterval(scheduleMusic,60)
 }
 if(audio.state==='suspended')audio.resume().catch(()=>{})
 mix()
}
function mix(){
 if(!playing||!profile.voices||document.hidden)stopVoices()
 if(!audio)return
 const t=audio.currentTime
 musicBus.gain.setTargetAtTime(profile.music&&!document.hidden?(playing ? .55 : .85):0,t,.035)
 effectsBus.gain.setTargetAtTime(profile.sound&&!document.hidden?1:0,t,.01)
 motorGain.gain.setTargetAtTime(playing&&!document.hidden ? .022 : 0,t,.08)
}
function note(bus,hz,at,length,volume,wave='sine',endHz=hz){
 const osc=audio.createOscillator(),env=audio.createGain()
 osc.type=wave;osc.frequency.setValueAtTime(hz,at)
 if(endHz!==hz)osc.frequency.exponentialRampToValueAtTime(endHz,at+length)
 env.gain.setValueAtTime(0,at)
 env.gain.linearRampToValueAtTime(volume,at+.009)
 env.gain.exponentialRampToValueAtTime(.0001,at+length)
 osc.connect(env).connect(bus);osc.start(at);osc.stop(at+length+.01)
}
function scheduleMusic(){
 if(!profile.music||document.hidden||audio.state!=='running')return
 if(nextBeat<audio.currentTime)nextBeat=audio.currentTime+.025
 while(nextBeat<audio.currentTime+.17){
  const bar=Math.floor(beat/8),i=beat%8,chord=chords[bar]
  const play=(midi,duration,volume,wave)=>note(musicBus,440*2**((midi-69)/12),nextBeat,duration,volume,wave)
  if(i===0||i===4){
   play(chord[0]+(i?7:0),.55,.065)
   note(musicBus,138,nextBeat,.19,.045,'sine',52)
  }
  if([1,3,6].includes(i))chord.slice(1).forEach(n=>play(n,.24,.012,'triangle'))
  if(tune[bar][i])play(tune[bar][i],.48,.034,'triangle')
  if(i===2||i===6)note(musicBus,930,nextBeat,.056,.016,'triangle',480)
  nextBeat+=60/208;beat=(beat+1)%64
 }
}
function beep(freq=550,delay=0){
 if(profile.sound&&audio)note(effectsBus,freq,audio.currentTime+delay,.2,.07)
}
function effect(name){
 if(!audio||!profile.sound)return
 const t=audio.currentTime
 switch(name){
  case 'board':beep(524);beep(659,.1);break
  case 'cash':beep(1047);beep(1319,.075);beep(1568,.15);break
  case 'exit':beep(784);beep(587,.13);break
  case 'go':note(effectsBus,86,t,.37,.08,'triangle',240);break
  case 'stop':note(effectsBus,335,t,.22,.05,'triangle',104);break
  case 'error':note(effectsBus,220,t,.32,.075,'triangle',78);break
  case 'finish':[523,659,784,1047].forEach((hz,i)=>beep(hz,i*.12));break
 }
}
const voiceBuffers=new Map()
const voiceQueue=[]
let speaking=null
function stopVoices(){
 voiceQueue.length=0
 if(speaking){
  speaking.source.onended=null
  speaking.source.stop()
  speaking=null
 }
}
function say(line,rider){
 if(!playing||!profile.voices||!audio||document.hidden)return
 if(line==='para'&&speaking?.line!=='para')stopVoices()
 if(speaking?.line===line||voiceQueue.some(item=>item.line===line))return
 voiceQueue.push({line,rider})
 playVoice()
}
function playVoice(){
 if(speaking||!voiceQueue.length)return
 const {line,rider}=voiceQueue.shift()
 if(rider&&(rider.paid||!state.groups.includes(rider)))return playVoice()
 if(!voiceBuffers.has(line)){
  const bytes=atob(passengerClips[line])
  const buffer=audio.createBuffer(1,bytes.length/2,22050)
  const samples=buffer.getChannelData(0)
  for(let i=0;i<samples.length;i++){
   const pcm=bytes.charCodeAt(i*2)|(bytes.charCodeAt(i*2+1)<<8)
   samples[i]=(pcm>=32768?pcm-65536:pcm)/32768
  }
  voiceBuffers.set(line,buffer)
 }
 const source=audio.createBufferSource()
 source.buffer=voiceBuffers.get(line)
 source.connect(audio.destination)
 speaking={line,source}
 source.onended=()=>{speaking=null;playVoice()}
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
}
document.addEventListener('click',enableAudio,true)
document.addEventListener('visibilitychange',mix)

