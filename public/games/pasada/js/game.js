'use strict'
const $=id=>document.getElementById(id)
const modal=document.querySelector('dialog')
const defaults={wallet:0,debug:false,adFree:false,completed:0,brakes:0,fan:0,rack:0,blue:false,owned:false,pack:false,sound:true,shifts:0,best:0,unlocked:0,ratings:{},paint:0,sign:"MABUHAY",decal:0}
let profile={...defaults},saved=true,state,playing=false
try{Object.assign(profile,JSON.parse(localStorage.getItem('jeepney-v1')))}catch{saved=false}
profile.music??=profile.sound
profile.voices??=profile.sound
profile.tutorialDone??=profile.shifts>0
initFleet()
function save(){
 try{localStorage.setItem('jeepney-v1',JSON.stringify(profile))}catch{saved=false}
 $('balance').textContent=profile.wallet+(saved?'':' • unsaved')
 $('sound').style.opacity=profile.sound||profile.music||profile.voices?1:.55
}
function panel(title,body,actions){
 modal.className=''
 modal.querySelector('h1').textContent=title
 modal.querySelector('article').textContent=body
 $('options').replaceChildren()
 for(const [label,fn,color] of actions){
  const b=document.createElement('button')
  b.textContent=label;b.className=color||'';b.disabled=!fn
  b.onclick=()=>{modal.close();fn()}
  $('options').append(b)
 }
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
modal.oncancel=e=>e.preventDefault()
function menu(){
 playing=false;$('home').hidden=false;$('game').hidden=true
 drawHome(profile.blue);save();updateTerminal()
}
menu()
$('sound').onclick=()=>soundMenu(menu)
// Use the primary pointer initially, then follow the player's input on hybrid devices.
function touchMode(enabled){
 document.body.classList.toggle('touch',enabled)
}
touchMode(matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints>0 && matchMedia('(hover: none)').matches))
window.addEventListener('pointerdown',e=>touchMode(e.pointerType!=='mouse'))
const usingTouch=()=>document.body.classList.contains('touch')
function help(back){
 panel('How to play',`1. The jeepney drives itself. Steer around traffic and brake for crossings.

2. When Pull over lights up, stop beside the riders. Tap Go to leave.

3. Give the correct change. Paid ₱20 for a ₱13 fare? Give ₱7.

4. Hear “Para po!”? Pull over to let riders off.

Drop off 3 riders and reach the terminal to unlock the next route.`,[...(back===menu?[['Practice shift',practice]]:[]),['Got it',back,'green']])
 modal.className='instructions'
}
$('help').onclick=()=>help(menu)
function garage(){
 const upgrades=[['brakes','Brakes • faster stops'],['fan','Fan • more patience'],['rack','Organizer • change hints']]
 panel('Garage • ₱'+profile.wallet,`${profile.shifts} shifts   ★ ${profile.best}/5 best rating\nEach upgrade has three levels.`,
 [['Customize jeepney',customize,'green'],...upgrades.map(([key,title])=>{
  const level=profile[key],cost=(level+1)*35
  return [title+' '+level+' • '+(level===3?'Max':'₱'+cost),level<3&&profile.wallet>=cost?()=>{profile.wallet-=cost;profile[key]++;save();garage()}:null]
 }),['Back',menu,'green']])
}
$('garage').onclick=garage
$('shop').onclick=shop
$('settings').onclick=()=>debugMenu(menu)
$('controls').onclick=()=>{
 if(!playing)return
 playing=false;held.clear();mix()
 panel('Keyboard & mouse','',[['How to play',()=>help(resume)],['Resume',resume,'green']])
 modal.className='controls'
 for(const [key,description] of [
  ['A / D','Switch lanes'],['W / S','Hold gas / brake'],['Space','Pull over or go'],
  ['1 – 5','₱1, ₱5, ₱10, ₱20, ₱50'],['Backspace','Clear the tray'],['Enter','Give change'],
  ['Mouse','Click buttons or hold a pedal']
 ]){
  const label=document.createElement('kbd')
  label.textContent=key
  const text=document.createElement('span')
  text.textContent=description
  modal.querySelector('article').append(label,text)
 }
}
const pick=a=>a[Math.floor(Math.random()*a.length)]
let capacity=18
function vehicleColor(){
 return paints[profile.blue?4:profile.paint][1]
}
function start(index=0,training=false){
 if(!routes[index]||index>profile.unlocked)return
 state={route:routes[index],index,crossings:[],d:0,v:0,lane:1,x:1,time:0,fuel:100,groups:[],stops:[],cars:[],lights:[],amount:0,gross:0,cost:0,errors:0,served:0,parked:false,refilled:false,tip:'',until:0}
 state.curb=0
 state.approach=null
 state.model=models[profile.fleet.personal]
 capacity=state.model.seats
 populateRoute(state)
 state.training=training
 if(!training)reportRoute(index,state.route.name)
 $('lesson').hidden=!training
 $('game').classList.toggle('training',training)
 if(training){
  state.d=59
  state.stops.length=1
  state.cars=[];state.crossings=[];state.lights=[]
 }
 $('nameplate').textContent=decals[profile.decal][0]+' '+profile.sign+' '+decals[profile.decal][0]
 $('nameplate').style.color=vehicleColor()
 $('home').hidden=true;$('game').hidden=false
 beep();resume()
}
$('start').onclick=()=>{
 if(profile.tutorialDone)return routeMenu()
 panel('Welcome, driver!', 'Try a short practice shift. Pick up one rider, give change and respond to “Para po!” at your own pace.\n\nPractice won’t affect your wallet or ratings.',[
  ['Start tutorial',practice,'green'],['Skip tutorial',()=>endPractice(false)],['Back',menu]
 ])
}
function practice(){start(0,true)}
function endPractice(done){
 playing=false;held.clear();mix()
 profile.tutorialDone=true
 save()
 $('lesson').hidden=true
 $('game').classList.remove('training')
 document.querySelectorAll('.guided').forEach(el=>el.classList.remove('guided'))
 if(!done)return routeMenu()
 effect('finish')
 panel('Salamat, driver!','You picked up a rider, gave ₱7 change and stopped for “Para po!”\n\nOn a real shift, drop off three riders and reach the terminal to unlock the next route.',[['Choose route',routeMenu,'green'],['Main menu',menu]])
}
$('skip').onclick=()=>endPractice(false)
function lesson(s){
 const rider=s.groups[0]
 const stopAction=usingTouch()?'Tap':'Click'
 let title,hint,target
 if(s.approach){
  title=rider?'4 / 4   •   Dropping off':'1 / 4   •   Pulling over'
  hint='Wait for the jeepney to stop beside the rider.'
 }else if(!rider){
  title='1 / 4   •   Pick up your rider'
  hint=stopAction+' Pull over when highlighted. A little past the rider is OK.'
  target=$('stop')
 }else if(!rider.paid){
  title='2 / 4   •   Give ₱7 change'
  hint='₱20 paid − ₱13 fare. Select ₱5, ₱1, ₱1, then Give.'
  target=s.amount===7?$('give'):s.amount>7?$('clear'):$('coins').children[s.amount<=2?1:0]
  if(s.amount===7)hint='Correct! Select Give ₱7.'
  if(s.amount>7)hint='Too much! Select Clear and try again.'
 }else if(s.parked){
  title='3 / 4   •   Back on the road'
  hint=stopAction+' Go. Cruise is automatic.'
  target=$('stop')
 }else if(rider.drop-s.d>45){
  title='3 / 4   •   Try driving'
  hint=stopAction+' ◀ or ▶ to change lanes. Hold Gas to speed up or Brake to slow down.'
 }else{
  title='4 / 4   •   Para po!'
  hint=stopAction+' Pull over to let your rider off.'
  target=$('stop')
 }
 if($('lessonTitle').textContent!==title)$('lessonTitle').textContent=title
 if($('lessonHint').textContent!==hint)$('lessonHint').textContent=hint
 const old=document.querySelector('.guided')
 if(old!==target){old?.classList.remove('guided');target?.classList.add('guided')}
}
function resume(){state.sampleAt=0;playing=true;mix();render();hud()}
function pause(){
 if(!playing)return
 playing=false;held.clear()
 mix()
 pauseMenu()
}
function pauseMenu(){
 panel('Shift paused',state.model.name+' • '+state.route.name+' • '+Math.floor(state.d)+' / '+state.route.length+' m', [
  ['Resume',resume,'green'],['How to play',()=>help(resume)],['Audio',()=>soundMenu(pauseMenu)],
  ['Debug settings',()=>debugMenu(pauseMenu)],state.training?['Skip tutorial',()=>endPractice(false)]:['End shift',()=>finish(false)]])
}

$('pause').onclick=pause
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
const held=new Map()
for(const id of ['gas','brake']){
 const b=$(id)
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held.set(e.pointerId,id)}
 b.onlostpointercapture=e=>held.delete(e.pointerId)
 b.oncontextmenu=e=>e.preventDefault()
}
const pressing=id=>[...held.values()].includes(id)
function steer(lane){if(playing&&!state.parked&&!state.approach)state.lane=lane}
$('left').onclick=()=>steer(0)
$('right').onclick=()=>steer(1)
const keys={a:'left',d:'right',w:'gas',s:'brake'}
window.addEventListener('keydown',e=>{
 if(!playing||modal.open||e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return
 if(e.target.matches?.('input,textarea,select,[contenteditable]'))return
 // The top row can produce symbols instead of digits on some keyboard layouts.
 const digit=/^Digit([1-5])$/.exec(e.code)
 const fareButton=fareKeys.get(digit ? digit[1] : e.key)
 if(fareButton){
  e.preventDefault()
  touchMode(false)
  if(!e.repeat)fareButton.click()
  return
 }
 if(e.code==='Space'||e.key===' '){
  touchMode(false)
  e.preventDefault()
  if(!e.repeat)toggleStop()
  return
 }
 const key=e.key.toLowerCase(),action=keys[key]
 if(!action)return
 touchMode(false)
 e.preventDefault()
 if(e.repeat)return
 held.set(key,action)
 if(action==='left'||action==='right')steer(action==='left'?0:1)
})
window.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()))
window.addEventListener('blur',()=>held.clear())
function tell(msg,sound){state.tip=msg;state.until=state.time+2.4;if(sound)effect(sound);else beep(390)}
function penalty(msg,cost){
 state.errors++;state.cost+=cost
 state.groups.forEach(g=>g.patience-=8)
 tell(msg+' −₱'+cost,msg==='Bump!'?'bump':'error')
}
const count=()=>state.groups.reduce((n,g)=>n+g.n,0)
const queue=()=>state.groups.filter(g=>!g.paid&&g.ready<=state.time).sort((a,b)=>a.ready-b.ready)
function board(stop){
 stop.done=true
 if(stop.n+count()>capacity)return tell('Puno na! No room')
 const discount=stop.d!==65&&Math.random()<.32
 const price=(discount?11:13)*stop.n
 const bill=stop.d===65&&stop.n===1?20:pick([price,price<=20?20:50,50,100])
 const name=discount?pick(['student','senior']):'regular'
 state.groups.push({n:stop.n,name,price,bill,voice:passengerVoice(),ready:state.training?state.time:state.time+1.2,patience:100,
 drop:state.training?135:Math.min(state.route.length-30,stop.d+Math.round(state.route.stop*pick([2.4,3.4,5,6,8])))})
 if(stop.d>300&&Math.random()<.28&&count()<capacity){
  const extra=state.groups.at(-1)
  state.groups.push({...extra,voice:passengerVoice(),n:1,price:13,name:'regular',bill:20,ready:extra.ready+.8})
  tell('Abot bayad! +'+(stop.n+1))
 }else tell('Sakay po! +'+stop.n,'board')
}
const pickupBefore=3,pickupPast=8
function curbBrake(s){
 return (4+profile.brakes+grade(s)*.25)*(raining() ? .75 : 1)
}
function pickupTarget(s){
 // Allow a short coast before braking, but never pull back to a missed stop.
 const distance=s.v*s.v/(2*curbBrake(s))
 return s.stops.find(p=>!p.done&&p.d-s.d>=distance-pickupPast&&p.d-s.d<=distance+9)
}
function service(){
 if(!state.parked||state.v!==0||state.curb!==1)return false
 let found=false
 for(const g of [...state.groups]){
  if(Math.abs(g.drop-state.d)>45)continue
  found=true
  if(!g.paid){tell('Settle the fare before leaving');continue}
  state.groups.splice(state.groups.indexOf(g),1);state.served+=g.n;tell('Salamat po!','exit')
  say('salamat',g)
 }
 for(const stop of state.stops){
  if(stop.done||state.d<stop.d-pickupBefore||state.d>stop.d+pickupPast)continue
  found=true
  board(stop)
 }
 return found
}
$('stop').onclick=toggleStop
function toggleStop(){
 if(!playing||modal.open||state.approach)return
 if(state.training&&state.groups.length){
  const rider=state.groups[0]
  if(!rider.paid||(!state.parked&&rider.drop-state.d>45))return
 }
 effect(state.parked?'go':'stop')
 if(state.parked){service();state.parked=false;return}
 const target=pickupTarget(state)
 state.approach={target,brake:curbBrake(state),elapsed:0,from:state.x,curb:state.curb,
  duration:1.3+(1-state.x)*.8,speed:Math.max(4,state.v)}
 state.lane=1
}
function approachCurb(s,dt){
 const a=s.approach
 a.elapsed+=dt
 const t=Math.min(1,a.elapsed/a.duration)
 const ease=t*t*(3-2*t)
 s.x=a.from+(1-a.from)*ease
 s.curb=a.curb+(1-a.curb)*ease
 const gap=a.target?Math.max(0,a.target.d-s.d):0
 // Follow a braking curve toward the marker. Manual braking can stop us short.
 const override=pressing('brake')&&!s.training
 const desired=override?0:Math.min(a.speed,Math.sqrt(2*a.brake*gap))
 const old=s.v
 s.v=Math.max(old-a.brake*(override?1.5:1)*dt,Math.min(desired,old+3*dt),0)
 s.d+=(old+s.v)*dt/2
 if(t<1||s.v>0)return
 s.approach=null
 s.parked=true
 s.curb=1
 if(!service()){
  const short=s.stops.find(p=>!p.done&&p.d>s.d&&p.d-s.d<=45)
  if(short)tell('Stopped short • Go to move closer')
  else penalty('Blocked traffic',3)
 }
 if(s.training&&s.served)endPractice(true)
}
const fareKeys=new Map([['Backspace',$('clear')],['Enter',$('give')]])
const coins=[1,5,10,20,50]
let selectedCoin,coinFlash
function highlightCoin(button){
 coinFlash?.cancel()
 selectedCoin?.classList.remove('selected')
 selectedCoin=button
 if(!button)return
 button.classList.add('selected')
 coinFlash=button.animate?.([{backgroundColor:'#fff',boxShadow:'0 0 2vmin #fff'},{}],320)
}
for(const [index,value] of coins.entries()){
 const b=document.createElement('button');b.textContent='₱'+value
 fareKeys.set(String(index+1),b)
 b.onclick=()=>{
  if(!playing||!queue().length)return
  state.amount=Math.min(999,state.amount+value)
  highlightCoin(b)
  effect('coin',value);hud()
 }
 $('coins').append(b)
}
for(const [key,button] of fareKeys)button.setAttribute('aria-keyshortcuts',key)
$('clear').onclick=()=>{state.amount=0;hud()}
$('give').onclick=()=>{
 const g=queue()[0];if(!playing||!g)return
 if(g.bill-g.price===state.amount){
  g.paid=true;state.gross+=g.price;tell('Tama! +₱'+g.price,'cash')
  if(state.parked)service()
 }else if(state.training){tell('Try ₱5 + ₱1 + ₱1','error')}
 else{penalty('Wrong change! Try again',2);g.patience-=12}
 state.amount=0;hud()
}
const red=light=>(state.time+light.d)%15<6
const rushHour=d=>state.testRush||(d>=state.rushStart&&d<state.rushStart+485)
const raining=()=>state.testRain||(state.d>=state.rainStart&&state.d<state.rainStart+370)
const occupied=p=>p.until>state.time
function traffic(dt,prev){
 const s=state
 for(const p of s.crossings){
  if(!p.until&&p.d-s.d<=65){p.until=s.time+9;beep(880)}
  if(occupied(p)&&prev<p.d&&s.d>=p.d){
   s.v=0;penalty('Failed to yield',10)
  }
 }
 for(const c of s.cars){
  if(c.hit)continue
  if(c.d<prev)continue
  const gap=c.d-s.d
  let speed=c.v*(rushHour(s.d) ? .55 : 1)
  if(c.sudden){
   // Keep the lead car near its route marker until it enters view.
   if(gap>125&&!c.until)continue
   speed=Math.min(speed,s.v*.45)
   if(!c.until&&gap<=56){c.until=s.time+8;effect('horn')}
   if(c.until)speed=occupied(c)?0:16
  }
  c.yielding=c.v>0&&s.crossings.some(p=>occupied(p)&&p.d>=c.d&&p.d-c.d<9)
  if(!c.yielding)c.d+=dt*speed
  if(c.d-s.d<3&&Math.abs(c.lane-s.x)<.49&&!s.parked&&s.v>0){
   c.hit=true;s.v=0;penalty('Bump!',5)
  }
 }
}
function tick(dt){
 const s=state
 s.time+=dt
 if(s.training&&!s.approach&&(!s.groups.length||s.parked)){
  s.v=0
  return
 }
 const hill=grade(s)
 const cruise=s.route.cruise-(rushHour(s.d)?2.5:0)
 const target=s.parked||pressing('brake')||(s.training&&s.d>=90)?0:Math.max(5,(pressing('gas')?14:cruise)-hill)
 const braking=(6+profile.brakes*2+hill*.32)*(raining() ? .75 : 1)
 const prev=s.d
 if(s.approach)approachCurb(s,dt)
 else{
  s.v+=Math.sign(target-s.v)*Math.min(Math.abs(target-s.v),dt*(target<s.v?braking:8))
  s.x+=(s.lane-s.x)*Math.min(1,dt*7)
  if(!s.parked)s.curb=Math.max(0,s.curb-dt*.85)
  s.d+=dt*s.v
 }
 const consumption=s.route.scene==='fields' ? .024 : .023
 s.fuel=Math.max(0,s.fuel-dt*s.model.efficiency*(.05+s.v*(consumption+.0015*hill)+.006*Math.max(0,s.v-11)))
 if(s.training)return
 traffic(dt,prev)
 for(const l of s.lights)if(prev<l.d&&s.d>=l.d&&red(l))penalty('Red light',5)
 for(const p of s.stops)if(!p.done&&s.d>p.d+pickupPast){
  p.done=true
  tell('Missed pickup')
 }
 for(const g of [...s.groups]){
  if(g.drop<s.d-45){
   s.groups.splice(s.groups.indexOf(g),1);s.amount=0;penalty('Missed stop',4);continue
  }
  if(!g.paid&&s.time>=g.ready||g.drop-s.d<=45){
   g.patience=Math.max(0,g.patience-dt*3/(1+.25*profile.fan))
   if(g.patience<40&&!g.reminded){
    g.reminded=true;tell(g.paid?g.call:'Yung sukli ko po?')
    if(!g.paid)say('sukli',g)
   }
   if(!g.patience&&!g.angry){g.angry=true;penalty('Patience lost',3)}
  }
 }
 if(s.d>=s.route.length)return finish(true)
 if(!s.fuel){
  if(s.refilled)return finish(false)
  playing=false;held.clear()
  mix()
  const emptyTank=()=>panel('Empty tank','Refill once with a simulated ad.',[
   ['Watch & refill',()=>ad('55% fuel',()=>{s.refilled=true;s.fuel=55;resume()},emptyTank),'green'],
   ['End shift',()=>finish(false)]])
  emptyTank()
 }
}
function finish(complete){
 playing=false;held.clear();mix()
 if(complete)effect('finish')
 const s=state
 const expense=s.cost+Math.ceil(s.d/200)+s.groups.length*3
 const net=Math.max(0,s.gross-expense)
 const rating=Math.max(1,Math.min(5,1+Math.floor(s.served/3)+(complete?1:0)-Math.floor((s.errors+s.groups.length)/2)))
 const cleared=complete&&s.served>=3
 if(!s.training)reportRoute(s.index,cleared?'won':'game over')
 const unlock=cleared&&s.index===profile.unlocked&&s.index+1<routes.length
 if(cleared)profile.ratings[s.index]=Math.max(profile.ratings[s.index]||0,rating)
 if(unlock)profile.unlocked++
 const message=unlock?'Unlocked '+routes[profile.unlocked].name+'!':cleared?'Route cleared':'Drop off 3 riders and reach the terminal to clear this route.'
 if(complete)profile.completed++
 profile.wallet+=net;profile.shifts++;profile.best=Math.max(profile.best,rating);save()
 function summary(double=false){
  panel(complete?s.route.name+' terminal':'Shift ended',`${'★'.repeat(rating)}${'☆'.repeat(5-rating)}   •   ${s.served} dropped off
Fares ₱${s.gross}   −   Fuel & penalties ₱${expense}
Earnings ₱${net*(double?2:1)}   •   Wallet ₱${profile.wallet}\n${message}`,[
 ...(!double&&net?[['2× earnings • Demo ad',()=>ad('₱'+net,()=>{profile.wallet+=net;save();summary(true)},summary),'green']]:[]),
 ['Choose route',routeMenu],['Drive again',()=>start(s.index)],['Main menu',menu]])
 }
 if(complete&&!profile.adFree&&profile.completed%3===0)ad(null,summary,summary)
 else summary()
}
const dropLines={para:'Para po!',tabi:'Sa tabi lang po!',lugar:'Lugar lang po!'}
function nextDropLine(s){
 if(s.training)return 'para'
 // Use each phrase once before refilling, without repeating across cycles.
 if(!s.callsLeft?.length)s.callsLeft=Object.keys(dropLines)
 const line=pick(s.callsLeft.filter(key=>key!==s.lastCall))
 s.callsLeft.splice(s.callsLeft.indexOf(line),1)
 s.lastCall=line
 return line
}
function nextStop(){
 return [...state.stops.filter(s=>!s.done),...state.groups.map(g=>({d:g.drop,call:g.call||'Drop off',n:g.n}))].sort((a,b)=>a.d-b.d)[0]
}
function dropAlert(s){
 const bubble=$('para')
 const due=s.groups.filter(g=>g.drop-s.d<=45)
 const active=!s.parked&&!s.approach&&(due.length>0||!!pickupTarget(s))
 $('stop').classList.toggle('requested',active)
 bubble.hidden=!due.length
 if(!due.length)return
 const caller=due.find(g=>!g.call)
 if(caller){
  const line=nextDropLine(s)
  for(const g of due)g.call=dropLines[line]
  bubble.querySelector('b').textContent=dropLines[line].toUpperCase()
  say(line,caller)
  if(!profile.voices||profile.voicesLevel===0){beep(740);beep(1100,.16)}
 }
 const riders=due.reduce((sum,g)=>sum+g.n,0)
 const remaining=Math.min(s.route.length,...due.map(g=>g.drop+45))-s.d
 const message=s.parked?'Settle fare to drop off':s.approach?'Pulling over…':riders+' rider'+(riders===1?'':'s')+' • Pull over now'
 if($('paraText').textContent!==message)$('paraText').textContent=message
 $('paraBar').style.transform='scaleX('+Math.max(0,remaining/90)+')'
}
function hud(){
 const s=state,q=queue(),g=q[0]
 if(selectedCoin&&!s.amount)highlightCoin(null)
 if(g&&!g.announced){g.announced=true;say('bayad',g)}
 for(const id of Object.values(keys))$(id).classList.toggle('held',pressing(id))
 dropAlert(s)
 const p=nextStop()
 if(s.training)lesson(s)
 const light=s.lights.find(l=>l.d>s.d&&l.d-s.d<80&&red(l))
 const crossing=s.crossings.find(c=>occupied(c)&&c.d>s.d)
 const car=s.cars.find(c=>!c.hit&&occupied(c)&&c.d>s.d)
 $('conditions').textContent=[raining()?'Biglang ulan!\nBrake early':'',rushHour(s.d)?'Rush hour\nMore riders':''].filter(Boolean).join('\n')
 if(Math.abs(grade(s))>1.3)$('conditions').textContent+=(grade(s)>0?'\nUphill':'\nDownhill')
 $('hazard').textContent=[
  crossing?'Pedestrians • '+Math.ceil(crossing.d-s.d)+' m\nBrake • '+Math.ceil(crossing.until-s.time)+'s':'',
  car?'Sudden stop • '+Math.ceil(car.d-s.d)+' m\n'+(car.lane?'Right':'Left')+' lane blocked':''
 ].filter(Boolean).join('\n')
 $('route').textContent=(s.route.label||s.route.name)+' • '+Math.min(100,Math.floor(100*s.d/s.route.length))+'%'
 $('seats').textContent=count()+'/'+capacity+' seats'
 $('cash').textContent='₱'+s.gross
 $('fuel').textContent='Fuel '+Math.ceil(s.fuel)+'%'
 $('fuel').classList.toggle('low',s.fuel<=20)
 $('speed').style.setProperty('--speed',Math.min(100,Math.round(s.v*6.5))+'%')
 $('speed').textContent=Math.round(s.v*3.6)+' km/h'
 $('stop').disabled=!!s.approach
 $('stop').textContent=s.approach?'Stopping…':s.parked?'Go':'Pull over'
 let cue='Terminal • '+Math.max(0,Math.ceil(s.route.length-s.d))+' m'
 if(p){
  const ready=p.call?p.d-s.d<=45:pickupTarget(s)===p
  cue=(p.call||'Pick up '+p.n)+' • '+(ready?'Pull over now':Math.max(0,Math.ceil(p.d-s.d))+' m')
 }
 if(light)cue='Red light • Brake in '+Math.ceil(light.d-s.d)+' m'
 if(s.approach)cue=s.approach.target?'Pulling over • '+Math.max(0,Math.ceil(s.approach.target.d-s.d))+' m':'Pulling over…'
 if(s.parked)cue='At curb • Tap Go to drive'
 $('cue').textContent=cue
 $('notice').textContent=s.until>s.time?s.tip:''
 $('fare').textContent=g?`Bayad po! ${g.n} ${g.name} • ${q.length} waiting\nPaid ₱${g.bill} • Fare ₱${g.price}${profile.rack&&g.patience<=60+profile.rack*14?' • Due ₱'+(g.bill-g.price):''}`:'Barya lang po sa umaga!\nNo fares pending'
 $('meter').value=g?g.patience:Math.min(100,...s.groups.map(g=>g.patience))
 $('give').textContent='Give ₱'+s.amount
 $('give').disabled=!g
}
const ctx=$('cockpit').getContext('2d')
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function poly(color,...pts){
 ctx.fillStyle=color;ctx.beginPath()
 for(let i=0;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1])
 ctx.fill()
}
function drawCrossing(p){
 for(let x=-235;x<240;x+=55)rect(x,-25,34,50,'#fffbe2')
 rect(-245,34,490,6,'white')
 if(!occupied(p))return
 const elapsed=9-(p.until-state.time)
 ctx.translate(p.direction*(elapsed/9-.5)*570,0)
 const step=Math.sin(elapsed*10)*13
 for(const side of [-1,1]){
  const foot=side*step
  poly('#142a43',-10,-63,10,-63,foot+9,0,foot-9,0)
 }
 rect(-21,-121,42,65,'#ffbe19')
 rect(-21,-100,42,10,'#fffad7')
 rect(-17,-157,34,36,'#d98548')
 rect(-19,-163,38,17,'#2a2134')
 rect(-17,-182,34,10,'#164f87')
 poly('#268dda',-83,-178,-48,-217,0,-230,48,-217,83,-178)
}
function drawRain(t){
 rect(0,0,1200,450,'#233f6955')
 ctx.save()
 ctx.strokeStyle='#d3efffa0';ctx.lineWidth=2;ctx.beginPath()
 for(let i=0;i<180;i++){
  const y=(i*i*137+t*(510+i%5*65))%470
  const x=(i*353+i*i*23-y*.28+1300)%1250
  ctx.moveTo(x,y);ctx.lineTo(x-5,y+18)
 }
 ctx.stroke()
 ctx.translate(635,445);ctx.rotate(.96*Math.sin(t*4))
 rect(-5,-295,10,295,'#15283b')
 rect(-8,-409,16,205,'#081929')
 ctx.restore()
}
function renderFlat(){
 const s=state,r=s.route,center=600-(s.x-.5)*12+Math.sin(s.d/65)*r.bend
 const offset=247*(.5-s.x)-s.curb*82
 const roadX=z=>center+(offset+600-center)*z
 rect(0,0,1200,520,r.sky)
 for(let i=0;i<10;i++){
  const x=i*141-70
  poly('#fff8df',x,140,x+25,117,x+80,119,x+110,93,x+167,140)
  if(r.scene==='pines'||r.scene==='fields'){
   const peak=r.scene==='pines'?58:142
   poly(i%2?'#528580':'#649d8a',x-140,232,x+60,peak+i*29%60,x+240,232)
  }else rect(x,(r.scene==='towers'?62:155)+i*17%65,118,190,'#7eb5bf')
 }
 rect(0,230,1200,310,r.ground)
 poly('#586174',center,230,roadX(1.4)+357,538,roadX(1.4)-357,538)
 for(const side of [-1,1])poly('#fff7d8',center,230,roadX(1.4)+side*344,538,roadX(1.4)+side*354,538)
 const objects=[]
 for(let i=Math.floor(s.d/13);i<Math.floor(s.d/13)+12;i++){
  objects.push({d:i*13,house:true,i})
 }
 objects.push(...s.stops.filter(p=>!p.done),...s.cars.filter(c=>!c.hit),...s.lights,...s.crossings)
 for(const obj of objects.sort((a,b)=>b.d-a.d)){
  const d=obj.d-s.d
  if(d<0||d>155)continue
  const z=10/(10+d),y=230+220*z
  ctx.save();ctx.translate(roadX(z),y);ctx.scale(z,z)
  if(obj.house){
   poly('#ffda49',-6,0,6,0,9,75,-9,75)
   for(const side of [-1,1]){
    ctx.save();ctx.scale(side,1)
    const i=obj.i+(side+1)
    if(r.scene==='pines'||(r.scene==='fields'&&i%6)){
     rect(427,-400,42,415,'#76452b')
     if(r.scene==='pines'){
      for(let j=0;j<3;j++){
       const y=-70-j*130
       poly(j%2?'#247357':'#175844',306,y,448,y-340,590,y)
      }
     }else{
      rect(350,-67,870,57,'#ddbd49')
      poly('#419449',290,-334,428,-502,644,-369,460,-419)
     }
     ctx.restore();continue
    }
    const height=r.scene==='towers'?950:r.scene==='market'?355:454
    rect(387,-height,650,height,r.scene==='old'?'#dfad78':['#f59856','#59baac','#ffe090'][i%3])
    if(r.scene==='towers'){
     for(let j=0;j<4;j++)rect(410,-920+j*116,570,84,'#407595')
    }
    if(r.scene==='old')poly('#844130',342,-463,612,-682,968,-463)
    rect(365,-height-20,705,35,'#a64234')
    rect(420,r.scene==='market'?-335:-403,210,130,'#26516b')
    rect(437,-221,400,221,'#513839')
    rect(412,-199,404,194,'#344e5c')
    for(let j=0;j<10;j++)rect(363+j*55,-235,55,59,j%2?'#fff5d6':'#d94837')
    rect(374,-157,231,68,'#ffcd46')
    ctx.scale(side,1);ctx.fillStyle='#183454';ctx.textAlign='center';ctx.font='900 35px Arial'
    ctx.fillText(r.signs[i%3],side*490,-111,216)
    if(i%2&&r.scene!=='towers'&&r.scene!=='old'){
     rect(side*342,-345,17,357,'#75462e')
     for(let j=0;j<6;j++){
      ctx.save();ctx.translate(side*342,-337);ctx.rotate(j*1.04)
      poly(j%2?'#228853':'#68af3d',0,0,72,-56,159,7,75,-10);ctx.restore()
     }
    }
    ctx.restore()
   }
  }else if(obj.crossing){drawCrossing(obj)
  }else if(obj.n){
   rect(226,-25,18,62,'#ffcf36')
   for(let j=0;j<obj.n;j++){
    ctx.save();ctx.translate(283+j*48,0)
    rect(-18,-68,35,68,'#24324c');rect(-23,-124,46,73,['#ffbf24','#ef5353','#23ced2'][j])
    rect(-18,-159,36,38,'#cc814e');rect(-21,-164,42,16,'#372234')
    poly('#cc814e',-21,-96,-55,-151,-43,-161,-7,-121);ctx.restore()
   }
   rect(247,-261,108,75,'#142e48');ctx.fillStyle='white';ctx.font='900 50px Arial';ctx.fillText('+'+obj.n,267,-205)
  }else if(obj.lane!==undefined){
   ctx.translate((obj.lane-.5)*247,0)
   if(obj.v){
    rect(-85,-66,170,66,'#122237');rect(-87,-117,174,107,obj.lane?'#f85837':'#ffc429')
    rect(-72,-109,144,46,'#184360');rect(-80,-51,43,22,'#fff2ad');rect(37,-51,43,22,'#fff2ad')
    rect(-30,-34,60,20,'white')
    if(occupied(obj)||obj.yielding){
     const flash=Math.floor(s.time*5)%2?'#ff1717':'#ffad17'
     for(const x of [-81,34])rect(x,-56,47,30,flash)
     rect(-45,-111,90,12,'#ff1717')
    }
   }else{
    poly('#ff6631',-47,0,0,-112,47,0);rect(-23,-57,46,16,'white');rect(-54,-10,108,13,'#202936')
   }
  }else{
   rect(-250,-5,500,10,'white');rect(-300,-355,18,355,'#314359')
   rect(-300,-355,365,18,'#314359');rect(-64,-377,128,103,'#10253c')
   ctx.fillStyle=red(obj)?'#ff3928':'#62ff76';ctx.beginPath();ctx.arc(0,-326,38,0,Math.PI*2);ctx.fill()
  }
  ctx.restore()
 }
}
function render(){
 const s=state
 ctx.clearRect(0,0,1200,680)
 s.renderer=street3D(s)?'WebGL':'Canvas'
 if(s.renderer==='Canvas')renderFlat()
 diagnostics(s)
 if(raining())drawRain(s.time)
 drawDash(s)
}
let last=0
function frame(now){
 const dt=Math.min(.1,(now-last)/1000);last=now
 if(playing){
  tick(dt)
  updateDriveSound(state)
  render();hud()
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
