// One player vehicle per fleet. Driver assignments stay with their jeepney.
const models=[
 {name:'Classic',seats:18,cost:0,efficiency:1,rate:2,color:'#ffca28'},
 {name:'Haribon',seats:20,cost:200,efficiency:.95,rate:3,color:'#ee624e'},
 {name:'Lakbay',seats:16,cost:340,efficiency:.74,rate:4,color:'#44ba93'},
 {name:'Maharlika',seats:24,cost:520,efficiency:.9,rate:5,color:'#b595ff'}
]
const drivers=[
 {name:'Lito',fee:60,bonus:0},
 {name:'Nena',fee:110,bonus:1},
 {name:'Jun',fee:160,bonus:2}
]
const newUnit=id=>({id,driver:null,route:null})
function initFleet(){
 profile.fleet??={units:[newUnit(0)],personal:0,roster:[],bays:2,last:Date.now(),balance:0,activeMs:0}
 settle()
}
function unitRate(unit){
 const f=profile.fleet
 if(unit.id===f.personal||unit.driver===null||unit.route===null||unit.route>profile.unlocked)return 0
 return models[unit.id].rate+drivers[unit.driver].bonus+unit.route+f.bays-2
}
const totalRate=()=>profile.fleet.units.reduce((n,u)=>n+unitRate(u),0)
function settle(now=Date.now()){
 const f=profile.fleet
 const elapsed=Math.max(0,now-f.last)
 f.last=Math.max(f.last,now)
 const rate=totalRate()
 if(rate){
  const time=Math.min(elapsed,Math.max(0,8*3600000-f.activeMs))
  f.activeMs+=time
  // Keep partial pesos as peso-milliseconds until the next collection.
  f.balance+=rate*time
 }
}
function collect(){
 settle()
 const f=profile.fleet
 const cash=Math.floor(f.balance/60000)
 if(cash>0){
  profile.wallet+=cash
  f.balance-=cash*60000
  f.activeMs=0
 }
 save()
 terminal()
}
function spend(cost,apply,next){
 return profile.wallet<cost?null:()=>{
  settle()
  if(profile.wallet>=cost){profile.wallet-=cost;apply();save()}
  next()
 }
}
function updateTerminal(){
 if(!modal.open&&!home.hidden){
  settle()
  const ready=Math.floor(profile.fleet.balance/60000)
  terminal.textContent=ready?'Terminal • ₱'+ready:'Terminal'
 }
 if(!modal.open||!modal.classList.contains('terminal'))return
 settle()
 const f=profile.fleet,amount=Math.floor(f.balance/60000)
 const button=$('options').firstChild
 button.disabled=amount===0
 button.textContent='Collect ₱'+amount+(f.activeMs>=28800000?' • Full':'')
}
function terminal(){
 settle();save()
 const f=profile.fleet,units=f.units,price=180*(f.bays-1)
 const actions=[['Collect',collect,'green']]
 for(const u of units){
  const m=models[u.id]
  const status=f.personal===u.id?'You drive':u.driver===null?'Hire driver':drivers[u.driver].name+' • '+(u.route===null?'Parked':routes[u.route].name+' +₱'+unitRate(u)+'/min')
  actions.push([m.name+' • '+status,()=>manageUnit(u)])
 }
 if(units.length<f.bays)actions.push(['+ Buy jeepney',dealer])
 if(f.bays<models.length)actions.push(['Expand to '+(f.bays+1)+' bays • ₱'+price,spend(price,()=>f.bays++,terminal)])
 actions.push(['Back',menu])
 panel('Terminal • ₱'+profile.wallet,units.length+'/'+f.bays+' bays   •   ₱'+totalRate()+'/min net\nDrivers earn while away. Collect within 8 working hours. Each expansion adds ₱1/min per active driver.',actions)
 modal.className='terminal'
 units.forEach((u,i)=>miniJeep($('options').children[i+1],u.id))
 updateTerminal()
}
function miniJeep(button,id){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','-25 -15 900 645')
 svg.innerHTML=jeep
 for(const el of svg.querySelectorAll('[fill="#ffc41a"],[fill="#ffcd25"],[fill="#ffda3c"],[fill="url(#gold)"]'))el.setAttribute('fill',models[id].color)
 svg.querySelector('text').textContent=models[id].name.toUpperCase()
 button.prepend(svg)
}
function specs(m){
 return m.seats+' seats • '+Math.round((1-m.efficiency)*100)+'% fuel saved • ₱'+m.rate+'/min base'
}
function dealer(){
 const f=profile.fleet
 const ids=models.map((_,i)=>i).filter(i=>!f.units.some(u=>u.id===i))
 panel('Dealer • ₱'+profile.wallet,'Buy a jeepney to drive or staff. Drivers cost ₱60–160 extra.',
 [...ids.map(i=>{
  const m=models[i]
  return [m.name+' • ₱'+m.cost+'\n'+specs(m),spend(m.cost,()=>f.units.push(newUnit(i)),terminal)]
 }),['Back',terminal]])
 modal.className='terminal'
 ids.forEach((id,i)=>miniJeep($('options').children[i],id))
}
function manageUnit(u){
 const f=profile.fleet,m=models[u.id],personal=f.personal===u.id
 const actions=[]
 let status=personal?'Your current jeepney. Choose another to free this one for dispatch.':''
 if(!personal){
  actions.push(['Drive this jeepney',()=>switchVehicle(u)])
  if(u.driver===null){
   status='Hire a driver, then assign a route. Hiring fees are paid once.'
   drivers.forEach((d,i)=>{
    if(f.units.some(v=>v.driver===i))return
    const hired=f.roster.includes(i)
    actions.push([(hired?'Assign ':'Hire ')+d.name+(hired?'':' • ₱'+d.fee)+' • +₱'+d.bonus+'/min',spend(hired?0:d.fee,()=>{if(!hired)f.roster.push(i);u.driver=i},()=>manageUnit(u))])
   })
  }else{
   status=drivers[u.driver].name+' • '+(u.route===null?'Parked':routes[u.route].name+' • ₱'+unitRate(u)+'/min')
   actions.push(['Assign route',()=>dispatch(u),'green'])
   if(u.route!==null)actions.push(['Park jeepney',()=>{settle();u.route=null;save();terminal()}])
  }
 }
 if(personal&&u.driver!==null)status=drivers[u.driver].name+' is on standby while you drive. Switching vehicles restores their previous assignment.'
 if(u.driver!==null)actions.push(['Move driver to roster',()=>{settle();u.driver=null;u.route=null;save();terminal()}])
 actions.push(['Back',terminal])
 panel(m.name+' • ₱'+profile.wallet,specs(m)+'\n'+status,actions)
}
function dispatch(u){
 panel('Dispatch '+drivers[u.driver].name,'Choose an unlocked route. Rates include operating costs.',[
 ...routes.slice(0,profile.unlocked+1).map((r,i)=>[r.name+' • ₱'+unitRate({...u,route:i})+'/min',()=>{
  settle();u.route=i;save();terminal()
 }]),['Back',()=>manageUnit(u)]])
}
document.getElementById('terminal').onclick=terminal
setInterval(updateTerminal,1000)


function switchVehicle(u){
 settle()
 const f=profile.fleet
 const {paint,blue,sign,decal}=profile
 f.units.find(v=>v.id===f.personal).design={paint,blue,sign,decal}
 f.personal=u.id
 Object.assign(profile,u.design||{paint:[0,2,1,3][u.id],blue:false,sign:models[u.id].name.toUpperCase(),decal:u.id})
 save()
 drawHome(profile.blue)
 terminal()
}


