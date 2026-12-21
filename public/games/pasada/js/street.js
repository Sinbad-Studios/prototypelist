// One dynamic triangle batch, in metres. Positive Z points down the road.
let streetDraw
function street3D(s){
 if(!streetDraw){
  try{streetDraw=createStreet(document.getElementById('street'))}
  catch(error){console.warn('Using Canvas road',error);streetDraw=()=>false}
 }
 return streetDraw(s)
}
function createStreet(canvas){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true})
 if(!gl)return ()=>false
 canvas.addEventListener('webglcontextlost',e=>e.preventDefault())
 canvas.addEventListener('webglcontextrestored',()=>streetDraw=null)
 const program=gl.createProgram()
 function shader(type,source){
  const sh=gl.createShader(type)
  gl.shaderSource(sh,source);gl.compileShader(sh)
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
  gl.attachShader(program,sh)
 }
 shader(gl.VERTEX_SHADER,`
 attribute vec3 position,paint;
 uniform vec3 camera;
 varying vec3 color,world;
 void main(){
  float z=position.z;
  float curve=z*z/(max(z,0.)+45.);
  float x=position.x-camera.x+camera.y*curve;
  float y=position.y-1.85+camera.z*curve;
  gl_Position=vec4(1.08*x,1.91*y+.36*z,1.002*z-.55,z);
  color=paint;
  world=position;
 }`)
 shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 varying vec3 color,world;
 uniform vec3 sky;
 uniform vec4 weather;
 uniform sampler2D signs;
 void main(){
  float rain=weather.x;
  float distanceZ=world.z;
  vec3 base=color;
  if(color.r<0.)base=texture2D(signs,color.gb).rgb;
  vec2 p=vec2(world.x,distanceZ+weather.y);
  if(world.y<.2 && distanceZ<80.){
   // Sunlit gaps between buildings and cool shadows at the kerb.
   float span=mod(p.y+p.x*.58,12.);
   float shade=(1.-smoothstep(8.6,9.1,span))*smoothstep(.0,.35,span);
   float edge=smoothstep(-2.8,4.,p.x+1.4*sin(p.y*.22));
   base*=mix(vec3(1.07,1.04,1.),vec3(.66,.75,.88),edge*shade*weather.w*(1.-rain));
   if(abs(p.x)<3.7 && world.y<.005){
    float track=abs(abs(abs(p.x)-1.8)-.82);
    base*=.92+.08*smoothstep(.05,.33,track);
    vec2 cell=fract(floor(p*45.)*vec2(.1031,.11369));
    base+=.033*(fract(52.98*fract(dot(cell,vec2(.67,.52))))-.5);
    base=mix(base,sky,.26*rain*smoothstep(4.,25.,distanceZ));
   }
  }
  base*=mix(vec3(1.),vec3(1.12,.91,.78),weather.z);
  base=mix(base,base*vec3(.65,.79,.94),rain*.7);
  float fog=smoothstep(8.,mix(139.,79.,rain),distanceZ);
  gl_FragColor=vec4(mix(base,sky,fog*.88),1.);
 }
 `)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST)
 const camera=gl.getUniformLocation(program,'camera'),sky=gl.getUniformLocation(program,'sky')
 const weather=gl.getUniformLocation(program,'weather')
 const atlas=gl.createTexture()
 gl.bindTexture(gl.TEXTURE_2D,atlas)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 let lastRoute,lastSky
 function paintSigns(route){
  const sheet=document.createElement('canvas')
  sheet.width=512;sheet.height=1024
  const brush=sheet.getContext('2d')
  const labels=[...route.signs,'PANADERYA','KAPE','LUGAW','PALENGKE','PASADA']
  labels.forEach((text,i)=>{
   const y=i*128
   brush.fillStyle=['#12535c','#b32e25','#154582','#9f3523'][i%4]
   brush.fillRect(0,y,512,128)
   brush.strokeStyle='#ffd662';brush.lineWidth=6;brush.strokeRect(8,y+9,496,110)
   brush.textAlign='center';brush.fillStyle='#fff4d3';brush.font='900 84px Segoe UI, sans-serif'
   brush.fillText(text,256,y+94,460)
  })
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sheet)
  gl.generateMipmap(gl.TEXTURE_2D)
 }
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 for(const [name,offset] of [['position',0],['paint',12]]){
  const a=gl.getAttribLocation(program,name)
  gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,24,offset)
 }
 let data=new Float32Array(320000),n=0
 function point(x,y,z,c,b){
  if(n+6>data.length){const old=data;data=new Float32Array(n*2);data.set(old)}
  data[n++]=x;data[n++]=y;data[n++]=z
  data[n++]=(c>>16)*b/255;data[n++]=(c>>8&255)*b/255;data[n++]=(c&255)*b/255
 }
 function tri(a,b,c,t,k=1){
  point(a[0],a[1],a[2],t,k);point(b[0],b[1],b[2],t,k);point(c[0],c[1],c[2],t,k)
 }
 function quad(a,b,c,d,t,k=1){tri(a,b,c,t,k);tri(a,c,d,t,k)}
 function flat(x,y,z,w,l,c){
  quad([x-w/2,y,z-l/2],[x+w/2,y,z-l/2],[x+w/2,y,z+l/2],[x-w/2,y,z+l/2],c)
 }
 // Boxes are bottom anchored. Only emit faces visible from the cockpit.
 let eye=0
 function box(x,y,z,w,h,l,c){
  const a=x-w/2,b=x+w/2,f=z-l/2,g=z+l/2,t=y+h
  if(f>.1)quad([a,y,f],[b,y,f],[b,t,f],[a,t,f],c,.91)
  if(eye<a||eye>b){
   const u=eye<a?a:b
   quad([u,y,f],[u,y,g],[u,t,g],[u,t,f],c,eye<a?.74:1)
  }
  if(t<1.9||y>1.8)flat(x,t<1.9?t:y,z,w,l,c)
 }
 function peak(x,y,z,r,h,c,sides=7){
  for(let i=0;i<sides;i++){
   const a=i*Math.PI*2/sides,b=(i+1)*Math.PI*2/sides
   tri([x+r*Math.cos(a),y,z+r*Math.sin(a)],[x+r*Math.cos(b),y,z+r*Math.sin(b)],[x,y+h,z],c,.82+.18*Math.cos(a))
  }
 }
 const ink=0x172c42,cream=0xfff4cc,metal=0xbcd2df
 const palette=[0xffbc32,0x43bfaa,0xff754c,0x79bbec,0xf8da97,0xed8186]
 // A negative red component identifies vertices with atlas coordinates.
 function sign(x,y,z,w,h,row){
  if(z<.4||z>67)return
  for(const corner of [0,1,2,2,3,0]){
   const u=corner===1||corner===2?1:0,v=corner>=2?1:0
   point(x+(u-.5)*w,y+(1-v)*h,z,0,1)
   data[n-3]=-1;data[n-2]=u;data[n-1]=(row+.015+v*.97)/8
  }
 }
 function tree(x,z,pine){
  box(x,0,z,.27,5.6,.27,0x895235)
  if(pine){
   for(let j=0;j<3;j++)peak(x,1.3+1.55*j,z,2.2-j*.32,4,j%2?0x238462:0x166657)
  }else{
   for(let i=0;i<9;i++){
    const a=i*.698+z*.001,dx=Math.cos(a),dz=Math.sin(a)
    const mid=[x+dx*1.6,6.5-i%2*.55,z+dz*1.6]
    for(const side of [-1,1]){
     const edge=[mid[0]+side*.65*dz,mid[1]-.35,mid[2]-side*.65*dx]
     const c=side===1?0x369451:0x76b744
     tri([x,5.45,z],mid,edge,c)
     tri(mid,edge,[x+dx*3.2,4.5-i%3*.32,z+dz*3.2],c)
    }
   }
  }
 }
 function shopBlock(side,z,i,scene){
  const tower=scene==='towers',old=scene==='old',market=scene==='market'
  const h=tower?13+i%4*4:market?4+i%2:i%4===0?3.6:5.8+i%3*1.5
  const paint=old?0xffcd90:tower?0x9bc5d8:palette[i%6]
  box(side*10,0,z,7,h,10.8,paint)
  box(side*10,h,z,7.5,.36,11.3,old?0xa94733:0x31516a)
  if(old)peak(side*10,h+.36,z,6,2.6,0xc85a3d,4)
  if(z<55){
   for(let k=0;k<4;k++){
    box(side*(7.4+k*1.55),.35,z-5.44,1.19,2,.12,0x31516a)
    box(side*(7.4+k*1.55),2.32,z-5.5,1.33,.14,.18,cream)
   }
   box(side*5.72,4.56,z-3.1,2.65,.105,.13,ink)
   box(side*5.06,3.67,z-3.1,2.58,.9,.12,ink)
   sign(side*5.06,3.71,z-3.18,2.52,.82,i%7)
   if(i%2===0){
    box(side*5.9,.15,z+1,.95,.7,5,0x8c4731)
    for(let k=0;k<5;k++)peak(side*5.86,.83,z-1+k,.48,.42,k%2?0xf7672c:0x90c847)
   }
   if(!tower&&i%3!==0){
    box(side*6.9,h+.25,z,.055,2.55,.055,ink)
    box(side*6.9,h+2.32,z,.06,.05,1.9,ink)
   }
  }
  box(side*6.46,.1,z,.16,2.65,8,ink)
  box(side*6.33,1.15,z,.08,1.22,7.7,0x397085)
  box(side*6.29,1.1,z,.09,.12,7.75,cream)
  box(side*6.28,.47,z,.1,.56,7.7,0x914c38)
  for(let j=0;j<3;j++)box(side*6.34,.25,z-3+j*3,.2,2.45,.19,cream)
  for(let y=3.7;y<h-.85;y+=2.6){
   box(side*6.46,y,z,.22,1.38,8.8,tower?0x276387:0x28536b)
   for(let j=-1;j<=1;j++)box(side*6.3,y,z+j*2.25,.16,1.38,.14,cream)
   box(side*6.3,y-.2,z,.5,.22,9.2,cream)
   if(z<44){
    box(side*6.3,y+1.18,z,.18,.16,8.9,0x74bfd1)
    if(old||(!tower&&i%2)){
     box(side*5.9,y-.26,z,1.35,.21,8,0xd7a274)
     box(side*5.3,y+.52,z,.11,.11,8,ink)
     for(let k=0;k<10;k++)box(side*5.3,y-.16,z-3.8+k*.84,.05,.69,.06,ink)
    }
   }
  }
  if(tower)return
  const color=old?0x993c28:i%2?0xea4933:0x188a91
  for(let j=0;j<10;j++){
   const u=z+j-5
   quad([side*6.6,3.5,u],[side*6.6,3.5,u+1],[side*4.95,2.85,u+1],[side*4.95,2.85,u],j%2?cream:color)
   box(side*4.95,2.58,u+.5,.1,.28,1,j%2?cream:color)
  }
  if(market){
   box(side*5.7,0,z,1.45,.8,7,0xa45632)
   for(let j=0;j<6;j++)peak(side*5.65,.8,z+j-2.5,.6,.53,palette[j])
  }
 }
 function person(x,z,i,walk){
  const skin=0xd88b55
  flat(x,.028,z,.58,.45,0x455364)
  for(const sign of [-1,1]){
   box(x+sign*.115,0,z+walk*sign,.18,.77,.23,ink)
   box(x+sign*.29,.83,z-walk*sign,.115,.51,.18,skin)
  }
  box(x,.7,z,.48,.65,.33,palette[i%6])
  box(x,1.15,z-.17,.48,.08,.02,cream)
  box(x,1.35,z,.36,.34,.32,skin)
  box(x,1.64,z,.4,.14,.37,0x39283b)
  for(const side of [-1,1]){
   box(x+side*.085,1.51,z-.17,.042,.06,.03,ink)
   box(x+side*.115,.09,z+walk*side-.03,.21,.15,.31,0x452f28)
   box(x+side*.29,1.13,z-walk*side,.15,.22,.23,palette[i%6])
  }
  if(i%2===0){
   box(x,1.71,z-.06,.43,.13,.48,0xb42438)
   box(x-.21,.68,z-.18,.22,.28,.12,0x784339)
  }else box(x,1.24,z+.15,.43,.51,.18,0x382131)
 }
 function car(c,z,t){
  const x=(c.lane-.5)*3.6
  if(!c.v){
   box(x,0,z,.85,.11,.85,ink)
   peak(x,.11,z,.43,1.1,0xff6416);peak(x,.46,z,.31,.57,cream);peak(x,.69,z,.22,.6,0xff6416)
   return
  }
  const body=c.sudden?0xffad17:c.lane?0xf34c37:0x50a4da
  const h=c.sudden?2.25:1.65
  flat(x,.025,z,2.34,4.7,0x303d51)
  for(const k of [-1,1]){
   for(const dz of [-1.3,1.3])box(x+k*.92,0,z+dz,.26,.68,.7,ink)
  }
  box(x,.31,z,2,.79,4,body)
  box(x,1.09,z,1.84,h-1.09,3.42,0x244962)
  box(x,h,z,1.99,.14,3.64,c.sudden?0xe52e27:body)
  box(x,.28,z-2.05,2.12,.19,.2,metal)
  box(x,.5,z-2.03,.59,.24,.1,cream)
  box(x,.82,z-2.04,1.95,.055,.06,metal)
  box(x,1.11,z-1.73,1.7,.085,.05,0x4583a6)
  box(x,1.18,z-1.74,1.72,.056,.04,0x68a5bf)
  if(c.sudden)sign(x,1.43,z-1.83,1.52,.4,7)
  else box(x,h-.1,z-1.74,.6,.07,.08,0xff433a)
  const flash=(occupied(c)||c.yielding)&&Math.floor(t*5)%2
  for(const k of [-1,1]){
    box(x+k*.78,.64,z-2.03,.33,.29,.13,flash?0xffe439:0xbd1524)
    box(x+k*.78,.7,z-2.105,.27,.065,.04,flash?0xffffaa:0xff6e56)
   box(x+k*.88,1.07,z-1.7,.11,h-1,.1,body)
  }
  if(c.sudden){
   box(x,h+.14,z,1.54,.08,2.8,metal)
   box(x,.95,z-2.04,1.96,.075,.11,cream)
   for(const k of [-1,1]){
    box(x+k*.88,h+.13,z-1.68,.14,.13,.14,cream)
    box(x+k*1.1,1.44,z+1.21,.25,.28,.17,metal)
   }
   box(x,1.08,z-1.72,.09,1.2,.08,metal)
   box(x,1.83,z-1.77,1.8,.12,.09,flash?0xff201a:cream)
   for(let i=-1;i<=1;i++)box(x,1.08,z+i,1.92,1.18,.08,body)
  }
 }
 return function draw(s){
  if(gl.isContextLost())return false
  n=0
  const r=s.route,scene=r.scene,pine=scene==='pines',field=scene==='fields'
  eye=(s.x-.5)*3.6+s.curb*1.2
  const rgb=parseInt(r.sky.slice(1),16),a=(rgb>>16)/255,b=(rgb>>8&255)/255,c=(rgb&255)/255
  const wet=raining(),warm=scene==='old'||scene==='market'
  if(lastRoute!==r){paintSigns(r);lastRoute=r}
  const key=r.scene+wet
  if(lastSky!==key){
   const horizon=warm?'#ffdda0':'#fff7d1'
   canvas.style.background=wet?'linear-gradient(#426584,#bdd4e0 34%)':
    'radial-gradient(circle at 65% 19%,#fffce4 0 2.5%,#ffefa080 2.7%,transparent 14%),linear-gradient('+r.sky+' 3%,'+horizon+' 34%)'
   lastSky=key
  }
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniform4f(weather,wet?1:0,s.d-2.3,warm?1:0,field ? .24 : 1)
  if(wet)gl.uniform3f(sky,.69,.78,.84)
  else gl.uniform3f(sky,.49+.51*a,.47+.53*b,.4+.52*c)
  gl.uniform3f(camera,eye,r.bend*.0019*Math.sin(s.d/65),grade(s)*.023)
  const base=s.d-2.3
  for(let i=-4;i<=4;i++){
   peak(i*35,-6,113,35,(pine?31:13)+Math.abs(i*13)%16,0x397c78,6)
   if(warm||scene==='towers'){
    box(i*8,-1,83,6,7+i*i%11,8,0x517a8b)
    box(i*8,3,83,2,7+i*i%11,4,0x517a8b)
   }
   const y=14+(i*i)%7
   for(let j=-1;j<=1;j++)peak(i*31+j*5,y,88,7,5-j*j*3,wet?0x90aabb:0xfffcec,7)
  }
  for(let i=Math.floor(base/6);i<base/6+22;i++){
   const z=i*6-base+3
   flat(0,-.04,z,95,6,parseInt(r.ground.slice(1),16))
   flat(0,0,z,7.7,6,0x66707c)
   flat(0,.016,z,.15,3,0xffd454)
   for(const side of [-1,1]){
    flat(side*3.64,.013,z,.13,6,cream)
    box(side*5.2,0,z,2.7,.13,6,field?0xb6ce69:pine?0x82a375:0xd8c4a6)
    box(side*3.94,0,z,.22,.18,5.99,i%2?cream:ink)
   }
  }
  for(let i=Math.floor(base/12);i<base/12+10;i++){
   const z=i*12-base+6
   for(const side of [-1,1]){
    const j=i+12+side
    if(!pine&&(!field||j%5===0))shopBlock(side,z,j,scene)
    if(pine||field||j%3===0)tree(side*(pine?7.55:5.9),z+5,pine)
    if(pine)tree(side*(9+j%6),z-2,true)
    if(field)for(let k=0;k<4;k++)flat(side*(9+4*k),0,z,3.8,11.5,k%2?0xb9d444:0x81b747)
    if(!pine&&i%3===0){
     box(side*5.6,0,z,.15,6.8,.15,ink)
     box(side*4.35,6.6,z,2.65,.14,.19,ink)
     box(side*3.15,6.38,z,.81,.23,.28,cream)
     if(z<74){
      box(side*5.6,6.8,z,.14,1.3,.14,ink)
      box(side*5.6,7.69,z,1.65,.12,.12,ink)
      for(const dx of [-.58,.58])for(let w=0;w<8;w++){
       const x=side*5.6+dx,u=z+w*4.5
       const y=7.9-1.6*Math.sin(w*Math.PI/8),v=7.9-1.6*Math.sin((w+1)*Math.PI/8)
       quad([x,y,u],[x,v,u+4.5],[x,v+.043,u+4.5],[x,y+.043,u],ink)
      }
     }
    }
    if(pine||field){
     if(i%3===0){
      box(side*6,0,z,.13,3,.13,ink)
      sign(side*6,2.21,z-.09,3.1,.83,j%3)
     }
     for(let k=0;k<5;k++)peak(side*(6.6+k%3),0,z-4+k*2,1.2,1.32-k%2*.38,k%2?0x439457:0x86b43e)
    }
   }
   if((scene==='market'||scene==='town')&&i%3===0){
    for(let j=0;j<16;j++){
     const x=j*.8-6.4,y=5.1+x*x*.037
     tri([x,y,z],[x+.75,y+.057*x,z],[x+.4,y-.85,z],palette[j%6])
    }
   }
  }
  for(const p of s.crossings){
   const z=p.d-base
   if(z<0||z>115)continue
   for(let j=-4;j<=4;j++)flat(j*.78,.022,z,.49,2.5,cream)
   if(occupied(p)){
    const time=s.time+9-p.until,x=p.direction*(time/9-.5)*8.7
    person(x,z,0,Math.sin(time*8)*.16)
    peak(x,1.89,z,.82,.47,0x1485da)
   }
  }
  for(const p of s.stops){
   const z=p.d-base
   if(p.done||z<0||z>100)continue
   flat(3.41,.032,z,.36,6,0xffcf36)
   for(let i=0;i<p.n;i++)person(4.2+(i%2)*.63,z+Math.floor(i/2)*.78,i,0)
   box(5.25,0,z-.47,.11,3,.11,ink)
   box(5.25,2.5,z-.47,.93,.85,.12,0x114c8f)
   box(5.25,2.9,z-.56,.57,.1,.1,cream)
   box(5.25,2.79,z-.56,.1,.35,.1,cream)
  }
  for(const l of s.lights){
   const z=l.d-base
   if(z<0||z>115)continue
   flat(0,.023,z,7.4,.42,cream)
   box(-4.2,0,z,.23,6,.23,ink)
   box(-1.8,5.8,z,5,.22,.25,ink)
   box(0,4.1,z,1.1,2,.5,0x142231)
   for(const k of [0,1])box(0,4.32+k*.9,z-.29,.68,.69,.14,k===Number(red(l))?k?0xff1a12:0x22ff68:0x34485b)
  }
  for(const c of s.cars)if(!c.hit&&c.d>=s.d&&c.d-base<115)car(c,c.d-base,s.time)
  gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,n),gl.DYNAMIC_DRAW)
  gl.drawArrays(gl.TRIANGLES,0,n/6)
  return true
 }
}
