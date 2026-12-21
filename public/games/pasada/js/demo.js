// Local simulations only. All grants go through the same confirmation and save path.
const offers=[
 {name:'Starter fund • +₱150',price:29,flag:'pack',grant:()=>profile.wallet+=150},
 {name:'Cash pack • +₱500',price:79,grant:()=>profile.wallet+=500},
 {name:'Ocean Blue paint',price:49,flag:'owned',grant:()=>{profile.blue=true}},
 {name:'Remove interstitial ads',price:99,flag:'adFree',grant:()=>{}}
]
let failNextPurchase=false
function shop(){
 panel('Shop • ₱'+profile.wallet,'Simulated purchases only. No real charges.',[
  ['Watch demo ad • +₱25',()=>ad('+₱25',()=>{profile.wallet+=25;save();effect('cash');shop()},shop),'green'],
  ...offers.map(item=>{
   if(item.flag==='owned'&&profile.owned)return [profile.blue?'Equip classic gold':'Equip ocean blue',()=>{
    profile.blue=!profile.blue;profile.paint=0;drawHome(profile.blue);save();shop()
   }]
   const owned=item.flag&&profile[item.flag]
   return [item.name+(owned?' • Owned':' • ₱'+item.price),owned?null:()=>confirmPurchase(item)]
  }),['Back',menu]
 ])
}
function confirmPurchase(item){
 const info=item.flag==='adFree'?'Removes ads between shifts. Optional rewarded ads stay available.':item.flag?'One-time purchase.':'Repeatable purchase.'
 panel('Demo purchase',item.name+'\n'+info+'\nNo real money will be charged.',[
  ['Confirm • ₱'+item.price+' simulated',()=>{
   if(profile.debug&&failNextPurchase){
    failNextPurchase=false
    panel('Test declined','No purchase was granted.',[['Return to shop',shop]])
    return
   }
   if(item.flag&&profile[item.flag])return shop()
   if(item.flag)profile[item.flag]=true
   item.grant();save();drawHome(profile.blue);effect('cash')
   panel('Demo purchase complete',item.name+'\nWallet ₱'+profile.wallet,[['Return to shop',shop,'green']])
  },'green'],['Cancel',shop]
 ])
}
function ad(reward,complete,cancel){
 let seconds=3
 function close(){clearInterval(timer);cancel()}
 panel(reward?'Rewarded demo ad':'Simulated ad',reward?'Watch to earn '+reward:'Between shifts • No real sponsor',[
  ['3s'],[reward?'Cancel without reward':'Skip',close]
 ])
 modal.className='demoAd'
 const banner=document.createElement('div')
 banner.textContent='SAN ISIDRO MOTOR WORKS'
 miniJeep(banner,profile.fleet.personal)
 modal.querySelector('article').prepend(banner)
 const countdown=$('options').firstChild
 const timer=setInterval(()=>{
  if(document.hidden)return
  if(--seconds){countdown.textContent=seconds+'s';return}
  clearInterval(timer);modal.close();complete()
 },1000)
}
function confirmReset(cancel){
 panel('Reset game progress?', 'This clears your wallet, routes, ratings, fleet, upgrades and demo purchases. Any current shift will end. The tutorial will restart. Audio and debug settings stay the same.\n\nThis cannot be undone.',[
  ['Cancel',cancel],
  ['Reset progress',()=>{
   const {music,sound,voices,musicLevel,soundLevel,voicesLevel,debug}=profile
   profile={...defaults,ratings:{},tutorialDone:false,music,sound,voices,musicLevel,soundLevel,voicesLevel,debug}
   failNextPurchase=false
   playing=false;state=null;held.clear();mix()
   initFleet()
   menu()
  },'red']
 ])
}
function debugMenu(back){
 const reopen=()=>debugMenu(back)
 function grant(change){
  settle()
  change()
  save()
  reopen()
 }
 const allRoutes=profile.unlocked>=routes.length-1
 const fleet=profile.fleet
 const missing=models.map((_,id)=>id).filter(id=>!fleet.units.some(u=>u.id===id))
 const status=profile.debug
  ? '₱'+profile.wallet+'   •   '+(profile.unlocked+1)+'/'+routes.length+' routes   •   '+fleet.units.length+'/'+models.length+' jeepneys\nChanges apply to this save.'
  : 'Show driving diagnostics and enable testing tools.'
 panel('Debug settings',status,[
  ['Debug mode • '+(profile.debug?'On':'Off'),()=>{
   profile.debug=!profile.debug;failNextPurchase=false
   if(!profile.debug&&state)clearTestEvents(state)
   save();reopen()
  },'green'],
  ...(profile.debug?[
   ['Trigger road events',back===menu||!state.training?()=>eventMenu(reopen,back===menu):null,'events'],
   ['Add ₱1,000',()=>grant(()=>profile.wallet+=1000)],
   [allRoutes?'All routes unlocked':'Unlock all routes',allRoutes?null:()=>grant(()=>profile.unlocked=routes.length-1)],
   [missing.length?'Unlock all jeepneys':'All jeepneys unlocked',missing.length?()=>grant(()=>{
    fleet.bays=models.length
    fleet.units.push(...missing.map(newUnit))
   }):null],
   ['Reset game progress',()=>confirmReset(reopen),'red'],
   ['Preview interstitial',()=>ad(null,reopen,reopen)],
   ['Preview rewarded ad',()=>ad('a test reward',()=>panel('Reward test passed','No wallet changes.',[['Back',reopen]]),reopen)],
   ['Decline next demo purchase • '+(failNextPurchase?'On':'Off'),()=>{failNextPurchase=!failNextPurchase;reopen()}]
  ]:[]),
  ['Back',back]
 ])
 if(profile.debug)modal.className='debugPanel'
}
function clearTestEvents(s){
 s.testRain=false
 s.testRush=false
 s.crossings=s.crossings.filter(p=>!p.manual)
 s.cars=s.cars.filter(c=>!c.manual)
 s.stops=s.stops.filter(p=>!p.manual)
 for(const stop of s.stops){
  if(stop.originalCount!==undefined){
   stop.n=stop.originalCount
   delete stop.originalCount
  }
 }
}
function testRush(s){
 s.testRush=true
 const extra=[]
 let last=s.d
 for(const p of s.stops){
  if(p.done||p.d<s.d)continue
  if(p.d-last>=130)extra.push({d:(last+p.d)/2,n:3,manual:true})
  last=p.d
  if(p.manual)continue
  p.originalCount??=p.n
  p.n=Math.min(4,p.originalCount+2)
 }
 s.stops.push(...extra)
 s.stops.sort((a,b)=>a.d-b.d)
}
function eventMenu(back,fromHome=false){
 const intro=fromHome?'Choose an event to start a regular Barangay shift.':'Choose an event to resume this shift.'
 const remaining=fromHome?routes[0].length:state.route.length-state.d
 function trigger(event){
  if(fromHome)start(0)
  event(state)
  resume()
 }
 panel('Road events',intro+' Rain and rush hour stay on until cleared or the shift ends.'+
  (remaining<35?' Too close to the terminal for a new hazard.':''),[
  ['Rain',()=>trigger(s=>{s.testRain=true})],
  ['Rush hour',()=>trigger(testRush)],
  ['Pedestrian crossing',remaining>=35?()=>trigger(s=>{
   s.crossings=s.crossings.filter(p=>!p.manual)
   s.crossings.unshift({manual:true,crossing:true,d:s.d+Math.min(55,remaining-3),direction:pick([-1,1]),until:s.time+9})
   beep(880)
  }):null],
  ['Sudden traffic stop',remaining>=35?()=>trigger(s=>{
   s.cars=s.cars.filter(c=>!c.manual)
   s.cars.unshift({manual:true,sudden:true,d:s.d+Math.min(45,remaining-3),lane:s.lane,v:3,until:s.time+8})
   effect('horn')
  }):null],
  ...(!fromHome?[['Clear test events',()=>trigger(clearTestEvents)]]:[]),
  ['Back',back]
 ])
}
function diagnostics(s){
 const el=$('diagnostics')
 el.hidden=!profile.debug
 if(!profile.debug)return
 const now=performance.now()
 if(!s.sampleAt){s.sampleAt=now;s.frames=0}
 s.frames++
 if(now-s.sampleAt>=500){
  s.fps=Math.round(s.frames*1000/(now-s.sampleAt))
  s.sampleAt=now;s.frames=0
 }
 const next=s.stops.find(p=>!p.done)
 const gap=next?Math.round(next.d-s.d)+' m':'—'
 el.textContent=(s.fps??'…')+' FPS • '+s.renderer+'\nRoute '+Math.floor(s.d)+' m • Pickup '+gap+'\nBrake '+(s.v*s.v/(2*curbBrake(s))).toFixed(1)+' m'
}
