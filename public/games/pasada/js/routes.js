// Distances and spacing are in game metres. The route order is the unlock order.
const routes=[
 {name:'Barangay',label:'San Isidro',length:2000,level:'Easy',description:'Flat neighborhood streets',scene:'town',
  traffic:108,pace:3,stop:125,signal:460,walks:4,brakes:3,slope:0,bend:0,cruise:11,sky:'#71d1fa',ground:'#efc78b',signs:['SARI-SARI','BAKERY','KAINAN']},
 {name:'Quezon City',length:2300,level:'Medium',description:'Fast traffic and gentle grades',scene:'towers',
  traffic:78,pace:6,stop:108,signal:370,walks:4,brakes:4,slope:1.7,bend:32,cruise:12,sky:'#75cef5',ground:'#c4cccc',signs:['DILIMAN','QC HALL','PHILCOA']},
 {name:'Cubao',length:1800,level:'Hard',description:'Crowded market blocks',scene:'market',
  traffic:68,pace:3,stop:82,signal:325,walks:5,brakes:4,slope:.4,bend:55,cruise:10,sky:'#ffcc89',ground:'#ca9b86',signs:['ARANETA','MARKET','TERMINAL']},
 {name:'Manila',length:2100,level:'Very hard',description:'Slow traffic and tight bends',scene:'old',
  traffic:59,pace:2,stop:95,signal:265,walks:6,brakes:5,slope:.8,bend:105,cruise:9.5,sky:'#ffa786',ground:'#c49b75',signs:['QUIAPO','BINONDO','LUNETA']},
 {name:'Provincial',length:3000,level:'Medium',description:'Long rolling roads and rice fields',scene:'fields',
  traffic:195,pace:5,stop:178,signal:1060,walks:3,brakes:2,slope:2,bend:72,cruise:12,sky:'#68d8ff',ground:'#9ac648',signs:['BUKID','PALAY','NIYOG']},
 {name:'Baguio',length:2400,level:'Hard',description:'Steep grades and pine forests',scene:'pines',
  traffic:98,pace:4,stop:135,signal:610,walks:4,brakes:4,slope:4,bend:155,cruise:10.5,sky:'#aaccdf',ground:'#658765',signs:['MINES VIEW','SESSION','BURNHAM']}
]
function populateRoute(s){
 const r=s.route
 s.rainStart=r.length*pick([.18,.21,.235])
 s.rushStart=r.length*pick([.46,.49,.51])
 for(let i=0;i<r.walks;i++){
  const d=210+i*(r.length-360)/(r.walks-1)
  s.crossings.push({d,crossing:true,direction:pick([-1,1])})
  if(i<r.brakes)s.cars.push({d:d+(r.length-360)/(r.walks-1)*.52,lane:pick([0,1]),v:3,sudden:true})
 }
 for(let d=65;d<r.length-150;d+=Math.max(65,r.stop*(rushHour(d) ? .68 : .8+Math.random()*.4))){
  const crowded=r.scene==='market'||rushHour(d)
  s.stops.push({d,n:d===65?1:crowded?pick([2,3,3,4]):pick([1,1,2,2,3])})
 }
 for(let d=155,i=0;d<r.length;d+=r.traffic,i++){
  if(!s.cars.some(c=>c.sudden&&Math.abs(c.d-d)<55))
   s.cars.push({d,lane:pick([0,1]),v:i%5?Math.max(1,r.pace+pick([-1,0,1])):0})
 }
 for(let d=330;d<r.length-60;d+=r.signal)s.lights.push({d})
}
function grade(s){return s.route.slope*Math.sin(s.d/82)}
function routeMenu(){
 panel('Choose route','Reach the terminal with 3 riders dropped off to unlock the next route.',[
  ...routes.map((r,i)=>[r.name,i<=profile.unlocked?()=>start(i):null]),['Back',menu]
 ])
 modal.classList.add('routes')
 routes.forEach((r,i)=>{
  const b=$('options').children[i]
  b.style.setProperty('--sky',r.sky)
  b.style.setProperty('--ground',r.ground)
  const locked=i>profile.unlocked
  const status=locked?'After '+routes[i-1].name:profile.ratings[i]?'★ '+profile.ratings[i]+'/5':'▶ Drive'
  b.innerHTML='<span class="map '+r.scene+'"><b>0'+(i+1)+'</b></span><span>'+r.name+'<small>'+r.length/1000+' km • '+r.level+'</small><small>'+r.description+'</small><strong>'+status+'</strong></span>'
 })
}

