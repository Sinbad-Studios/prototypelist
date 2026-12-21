// Windscreen trim is drawn in cockpit coordinates over either road renderer.
function dashGradient(x,y,w,h,...colors){
 const g=ctx.createLinearGradient(x,y,x+w,y+h)
 colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c))
 return g
}
function dashPanel(x,y,w,h,r,fill,stroke,width=2){
 ctx.beginPath();ctx.roundRect(x,y,w,h,r)
 ctx.fillStyle=fill;ctx.fill()
 if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke()}
}
function sideMirror(s,side,paint){
 const edge='#0d1c31'
 ctx.save()
 if(side>0){ctx.translate(1200,0);ctx.scale(-1,1)}
 poly(edge,0,0,68,0,24,422,0,463)
 poly(paint,0,0,52,0,9,442,0,448)
 poly('#fff9',43,0,48,0,6,414)
 poly('#0004',0,0,23,0,0,365)
 dashPanel(-8,271,114,19,8,dashGradient(0,271,0,19,'#fff','#9cbacd','#293c4e','#afcdd9'),edge,4)
 ctx.translate(88,253);ctx.rotate(.046)
 dashPanel(-46,-76,92,152,18,dashGradient(-45,0,96,0,'#6e8294','#fff','#a7c2d1','#5b758a','#eafaff'),edge,5)
 dashPanel(-37,-67,74,134,12,dashGradient(0,-67,0,65,s.route.sky,'#fff6cf'),edge,5)
 ctx.save();ctx.clip()
 // Reflected curb, skyline and lane markings scrolling away behind the player.
 rect(-38,-6,76,76,s.route.ground)
 poly('#53657a',8,-6,13,-6,60,71,-38,71)
 poly('#ffdf80',10,-4,15,70,10,70)
 for(let i=6;i>=0;i--){
  const k=1/(.85+i+s.d%9/9),x=4-34*k
  rect(x-15*k,-5-38*k,22*k,51*k,s.route.scene==='pines'?'#267663':['#d47349','#f5d283','#59869c'][i%3])
  rect(x-15*k,-5-38*k,23*k,5*k,'#324857')
 }
 poly(edge,38,-44,24,-24,20,70,38,70)
 poly(paint,38,-8,26,5,24,70,38,70)
 poly('#fff3',-38,-13,10,-67,26,-67,-38,8)
 poly('#fff2',-38,21,37,-60,37,-53,-38,29)
 rect(-38,-68,76,140,'#4293be22')
 ctx.restore();ctx.restore()
}
function drawDash(s){
 const paint=vehicleColor(),edge='#101d31'
 ctx.save()
 const glare=dashGradient(0,0,0,200,'#12365b8c','#23638e1c','#fff0')
 rect(0,0,1200,200,glare)
 if(!raining()){
  const sun=ctx.createRadialGradient(793,93,0,793,93,385)
  sun.addColorStop(0,'#fff6cc66');sun.addColorStop(1,'#ffdf7a00')
  rect(0,0,1200,440,sun)
 }
 for(const side of [-1,1])sideMirror(s,side,paint)
 rect(0,0,1200,45,dashGradient(0,0,0,45,'#081625','#233e54','#0d2136'))
 rect(0,45,1200,4,paint)
 rect(0,49,1200,3,'#0d1c31')
 // Painted hood and polished centre strip.
 poly('#101e35',110,435,324,382,866,382,1080,435)
 poly(paint,125,435,326,385,864,385,1065,435)
 poly('#fff6',320,389,342,385,864,385,879,389)
 poly('#0003',900,426,820,390,864,390,1012,426)
 poly('#ffffff4d',231,426,356,390,469,390,429,426)
 poly(edge,579,435,593,384,608,384,622,435)
 poly('#d0eaf2',586,430,596,385,604,385,615,430)
 const lip=dashGradient(0,396,0,64,'#688198','#112842','#101d31')
 poly(lip,0,378,250,407,894,408,1200,382,1200,680,0,680)
 for(let i=0;i<12;i++)dashPanel(774+i*24,417,16,6,3,'#061628')
 // Steering follows lane movement and settles back to centre.
 ctx.translate(208,501)
 ctx.rotate((s.lane-s.x)*.56+.09*s.curb)
 for(const [r,w,c] of [[145,32,'#071325'],[145,25,dashGradient(0,-163,0,155,'#505d6a','#19283d','#0d1828')],[128,4,'#afc3cf']]){
  ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2)
  ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()
 }
 dashPanel(-10,-159,20,28,3,paint)
 for(const sign of [-1,1])poly('#364762',sign*140,-32,sign*114,-84,0,-29,0,8)
 ctx.restore()
}
