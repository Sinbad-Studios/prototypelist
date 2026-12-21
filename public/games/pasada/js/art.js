const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const palm=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path fill="#714533" d="M-17 300Q38 140 0 0Q65 118 18 300Z"/>
${repeat(9,i=>`<g transform="rotate(${[-51,-15,12,45,72,110,150,189,224][i]}) scale(${1-i%3*.12})"><path fill="${['#287449','#459742','#196850'][i%3]}" d="M0 0Q106 -106 197 22L149 -2 126 -28 134 -7 92 -17 68 -36 76 -17Z"/><path fill="#82bb41" d="M0 0Q106 -106 197 22Q116 -62 0 0"/></g>`)}
</g>`
const wheel=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s}) skewY(-13)" stroke="#112137" stroke-width="6">
<rect x="-92" y="-94" width="145" height="180" rx="58" fill="#101c2b"/>
${['#27364a','#101b30','url(#steel)','#203244','#97bbc8','url(#steel)'].map((c,i)=>`<ellipse rx="${62-i*10}" ry="${89-i*14}" fill="${c}"/>`).join('')}
${repeat(8,i=>`<circle cx="${Math.cos(i*.785)*24}" cy="${Math.sin(i*.785)*35}" r="5" fill="#fff" stroke-width="2"/>`)}</g>`
const jeep=`<g stroke="#11283f" stroke-width="5" stroke-linejoin="round">
<path fill="#101d30" d="M30 388L813 252 811 414 353 561 34 508Z"/>
${wheel(118,474,.9)}${wheel(746,430,.82)}${wheel(469,513,1)}
<path fill="url(#gold)" d="M396 188L799 87 817 364 790 384Q742 284 682 424L541 468Q512 353 421 441L343 379Z"/>
<path fill="#e53126" d="M426 280L811 193 814 301 451 412Z"/>
<path fill="#ffca1a" stroke="none" d="M463 331L576 269 557 296 788 213 689 271 719 269 513 365 539 325Z"/>
<path fill="#225eb2" d="M428 379L814 279 815 314 441 419Z"/>
<path fill="url(#steel)" d="M515 433L681 383 676 425 526 478Z"/>
<path fill="#15283c" d="M484 105L785 60 799 184 484 249Z"/>
${repeat(5,i=>`<g transform="translate(${487+i*63} ${109-i*10}) scale(${1-i*.049})"><path fill="url(#glass)" d="M4 0L60 -9 65 108 7 120Z"/><path fill="#ffe18a" d="M-5 -12H6L11 132H-4Z"/></g>`)}
<path fill="url(#steel)" d="M483 238L811 169V189L484 261Z"/>
<path fill="#ffc41a" d="M117 74L479 86 497 394 74 344Z"/>
<path fill="url(#glass)" stroke-width="10" d="M138 116L453 131 449 258 103 232Z"/>
<path fill="#97e8fd" opacity=".5" stroke="none" d="M202 124L256 127 155 235 118 231ZM364 131L436 135 323 249 253 242Z"/>
<path fill="url(#steel)" d="M279 119H292L282 253H269Z"/>
<path fill="none" d="M165 179L251 242M137 185L226 214M340 190L426 252M308 193L403 227"/>
<path fill="#d12b24" d="M85 79L126 31 473 46 772 12 829 52 471 119Z"/>
<path fill="#ff5341" d="M126 31L427 5 772 12 473 54Z"/>
<path fill="url(#steel)" d="M82 74L476 91 831 39V63L477 125 82 100Z"/>
<g transform="translate(152 45) skewY(2)"><rect width="249" height="61" rx="9" fill="#10263c" stroke="#ffd448"/><text x="125" y="46" text-anchor="middle" fill="#ffeb8b" stroke="none" font-family="Impact, sans-serif" font-weight="400" font-size="46" textLength="218" lengthAdjust="spacingAndGlyphs">MABUHAY</text></g>
${repeat(4,i=>`<circle cx="${[110,131,424,450][i]}" cy="${i<2?63:77}" r="10" fill="#fff5af"/>`)}
<path fill="#ffda3c" d="M94 229L450 253 393 333 11 292Z"/>
<path fill="#f33d23" d="M11 292L393 328 418 472 12 442Z"/>
<path fill="url(#gold)" d="M393 329L450 253 472 347 405 434Z"/>
<path fill="url(#steel)" d="M11 283L393 320 450 250 456 266 394 344 11 306Z"/>
<path fill="url(#steel)" d="M87 285L306 304 313 467 79 441Z"/>
${repeat(9,i=>`<rect transform="translate(${98+i*23} ${302+i*2.2})" width="11" height="132" rx="5" fill="#102136"/>`)}
<path fill="#ffcd25" d="M302 334L399 342Q512 288 550 439L525 453Q492 362 419 468L307 458ZM9 303L79 311 75 435 1 427Z"/>
${[44,354].map((x,i)=>`<g transform="translate(${x} ${364+i*33})"><circle r="39" fill="url(#steel)"/><circle r="27" fill="#fff8c9"/><path d="M-18 -3L-4 -16" stroke="white" stroke-width="8"/><rect x="-20" y="44" width="40" height="16" rx="6" fill="#ff6724"/></g>`).join('')}
<path fill="url(#steel)" d="M-9 428L413 474 427 519 398 540 -12 485Z"/>
<path fill="none" stroke-width="21" d="M58 473V399L316 426V503"/>
<path fill="none" stroke="#e6f8fa" stroke-width="10" d="M58 473V399L316 426V503"/>
<g transform="translate(117 446) skewY(7)"><rect width="148" height="51" rx="5" fill="#ffce24"/><text x="74" y="37" text-anchor="middle" stroke="none" font-family="Arial" font-weight="900" font-size="28" fill="#152539">PSA 013</text></g>
<path fill="none" stroke-width="10" d="M458 229L534 166V125M111 191L61 148V108"/>
${[[532,156],[54,128]].map(([x,y])=>`<rect x="${x-21}" y="${y-45}" width="44" height="76" rx="11" fill="url(#steel)" stroke-width="8"/>`).join('')}
<path d="M531 241L540 390M665 206L677 374" fill="none"/>
<text transform="translate(565 375) skewY(-16)" font-family="Impact, sans-serif" font-size="30" fill="white" stroke="none">★ ★ ★</text></g>`
function drawHome(blue){
art.innerHTML=`<svg viewBox="0 0 1600 900" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
<defs>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#159bdc"/><stop offset=".3" stop-color="#60d3f0"/><stop offset=".64" stop-color="#fff0a8"/></linearGradient>
<linearGradient id="glass" x2=".3" y2="1"><stop stop-color="#153151"/><stop offset="1" stop-color="#4384a0"/></linearGradient>
<linearGradient id="gold" x2=".1" y2="1"><stop stop-color="${blue?'#44ebff':'#fff159'}"/><stop offset="1" stop-color="${blue?'#107adf':'#ff9908'}"/></linearGradient>
<linearGradient id="steel" x2="0" y2="1"><stop stop-color="#faffff"/><stop offset=".46" stop-color="#aacbda"/><stop offset=".5" stop-color="#445971"/><stop offset="1" stop-color="#f6ffff"/></linearGradient>
<radialGradient id="halo"><stop stop-color="#fffec6"/><stop offset=".13" stop-color="#fffbad"/><stop offset=".135" stop-color="#fffcc798"/><stop offset="1" stop-color="#fff7b300"/></radialGradient>
<linearGradient id="road" x2="0" y2="1"><stop stop-color="#b3ac9d"/><stop offset="1" stop-color="#5b6578"/></linearGradient>
</defs>
<path fill="url(#sky)" d="M0 0H1600V900H0Z"/>
<circle cx="805" cy="162" r="435" fill="url(#halo)"/>
${repeat(8,i=>`<path transform="translate(${i*240-190} ${150+(i*97)%230}) scale(${1+i%3*.4})" fill="#fffdf0" d="M0 20Q14 -9 53 0Q88 -80 148 -31Q198 -46 219 2L293 21Z"/>`)}
<path fill="#66afaf" d="M0 320L513 399 763 306 802 332 932 265 1200 360 1600 170V605H0Z"/>
${repeat(32,i=>`<rect x="${i*52}" y="${365+i*79%125}" width="47" height="230" fill="${i%2?'#75a9b3':'#a1cacc'}"/>`)}
<path fill="#ffd18b" d="M0 556H1600V1700H0Z"/>
<path fill="url(#road)" d="M560 556H891L2320 900H-630Z"/>
<path fill="#5b6578" d="M0 899H1600V1700H0Z"/><path fill="#fff0b4" d="M708 564L679 599H686L713 564ZM639 652L551 739H584L649 652ZM472 822L388 900H467L519 822ZM921 580L1600 831V863Z"/>
${[0,1].map(k=>`<g transform="${k?'translate(1600) scale(-1 1)':''}">
${repeat(6,i=>`<g transform="translate(${540-i*106} ${568+i*i*5}) scale(${.22+i*i*.044}) skewY(-11)">
<rect y="-287" width="215" height="285" fill="${['#ffd480','#e5784c','#84d1bc'][i%3]}"/>
<path fill="#974833" d="M-15 -281L9 -313H221L243 -281Z"/>
<path fill="#2d5061" d="M21 -253H97V-174H21ZM120 -253H194V-174H120ZM12 -106H197V0H12Z"/>
${repeat(8,j=>`<path fill="${j%2?'#ffedbc':'#df4b33'}" transform="translate(${j*28-6})" d="M0 -146H28V-99H0Z"/>`)}
</g>`)}
${palm(392,340,.76)}${palm(87,104,1.45)}
<path d="M234 620L249 144M195 173H310" fill="none" stroke="#504444" stroke-width="13"/>
${repeat(3,i=>`<path transform="translate(0 ${i*19})" d="M-80 -22Q117 160 235 168Q427 373 620 462" fill="none" stroke="#364152" stroke-width="3"/>`)}
</g>`).join('')}
<path d="M840 -12Q1270 251 1630 93" stroke="#354354" fill="none" stroke-width="3"/>
${repeat(17,i=>{let t=i/17;return `<path transform="translate(${840+860*t-70*t*t} ${-12+526*t-421*t*t}) rotate(${32-54*t})" fill="${['#ed4333','#ffd039','#1781bf','#fff8dd'][i%4]}" d="M0 0H37L21 53Z"/>`})}
<path fill="#ffffff38" d="M0 822L570 674 0 888ZM1600 840L1010 610 1600 797Z"/>
<g id="vehicle" transform="translate(754 187) scale(.96)"><path d="M-94 540L393 624 890 421 587 374Z" fill="#112339" opacity=".78"/>${jeep}</g></svg>`
resizeArt()
decorate(document.getElementById("vehicle"),profile)
if(!blue&&profile.paint){
 const stops=document.querySelectorAll("#gold stop")
 stops.forEach((stop,i)=>stop.setAttribute("stop-color",paints[profile.paint][i+1]))
}
}
function resizeArt(){
const portrait=innerWidth<=innerHeight
art.firstChild.setAttribute('viewBox',portrait?'0 0 900 1700':'0 0 1600 900')
art.firstChild.style.background='#43bff3'
document.querySelector('#vehicle').setAttribute('transform',portrait?'translate(55 658) scale(.94)':'translate(754 187) scale(.96)')
}
addEventListener('resize',resizeArt)


const paints=[
 ['Classic gold','#ffcd25','#ff9908'],
 ['Mint','#4de5aa','#159575'],
 ['Coral','#ff8473','#d64446'],
 ['Orchid','#cf96ff','#784bbb'],
 ['Ocean blue','#44ebff','#107adf']
]
const decals=['★ ★ ★','♥ ♥ ♥','◆ ◆ ◆','☀ ☀ ☀']
function decorate(vehicle,look){
 const paint=paints[look.blue?4:look.paint]
 for(const path of vehicle.querySelectorAll('path[fill="#ffc41a"],path[fill="#ffcd25"],path[fill="#ffda3c"],path[fill="#ffca1a"]'))path.setAttribute('fill',paint[1])
 const labels=vehicle.querySelectorAll('text')
 labels[0].textContent=look.sign
 labels[2].textContent=decals[look.decal]
}
function customize(){
 const draft={paint:profile.paint,blue:profile.blue,decal:profile.decal,sign:profile.sign}
 panel('Customize','',[
  ['Save design',()=>{Object.assign(profile,draft);drawHome(profile.blue);save();garage()},'green'],
  ['Cancel',garage]
 ])
 modal.className='custom'
 const body=modal.querySelector('article')
 body.innerHTML='<svg viewBox="-35 -12 900 640" aria-label="Jeepney preview"></svg><label>Signboard <input maxlength="12" placeholder="MABUHAY"></label><div class="swatches"></div><div class="decals"></div>'
 const input=body.querySelector('input')
 const preview=body.querySelector('svg')
 function update(){
  preview.innerHTML=jeep
  decorate(preview,draft)
  for(const path of preview.querySelectorAll('path[fill="url(#gold)"]'))path.setAttribute('fill',paints[draft.blue?4:draft.paint][2])
  body.querySelectorAll('.swatches button').forEach((b,i)=>b.setAttribute('aria-pressed',i===(draft.blue?4:draft.paint)))
  body.querySelectorAll('.decals button').forEach((b,i)=>b.setAttribute('aria-pressed',i===draft.decal))
 }
 input.value=draft.sign
 input.oninput=()=>{draft.sign=input.value.trim().toUpperCase().slice(0,12)||'MABUHAY';update()}
 paints.forEach(([name,color],i)=>{
  if(i===4&&!profile.owned)return
  const b=document.createElement('button')
  b.style.background=color;b.title=name;b.setAttribute('aria-label',name)
  b.onclick=()=>{draft.blue=i===4;if(!draft.blue)draft.paint=i;update()}
  body.querySelector('.swatches').append(b)
 })
 decals.forEach((symbol,i)=>{
  const b=document.createElement('button')
  b.textContent=symbol;b.onclick=()=>{draft.decal=i;update()}
  body.querySelector('.decals').append(b)
 })
 update()
}
