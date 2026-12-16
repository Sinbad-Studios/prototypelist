function Io(s){if(!s||typeof s!="object")return!1;let e=s,t=e.skill;return e.version!==1||!Number.isFinite(e.healthPercent)||e.healthPercent<1||e.healthPercent>100||!t?!1:t.kind==="spend-limit"?Number.isSafeInteger(t.max)&&t.max>=0:t.kind==="coins-collected"||t.kind==="guardian-hits"?Number.isSafeInteger(t.min)&&t.min>0:["time-limit","contested-limit"].includes(t.kind)&&"seconds"in t&&Number.isFinite(t.seconds)&&t.seconds>=0&&(t.kind!=="time-limit"||t.seconds>0)}function fd(s,e){return!s||!e?s===e:s.version===e.version&&s.healthPercent===e.healthPercent&&s.skill.kind===e.skill.kind&&Object.entries(s.skill).every(([t,n])=>e.skill[t]===n)}function Dm(s){switch(s.kind){case"spend-limit":return"Spend at most "+s.max+" mission coins";case"time-limit":return"Finish within "+s.seconds+" seconds";case"coins-collected":return"Collect at least "+s.min+" dropped coins";case"guardian-hits":return"Land at least "+s.min+" guardian hits";case"contested-limit":return"Limit blocked beacon charging to "+s.seconds+" seconds"}}function Om(s,e){switch(e.kind){case"spend-limit":return s.spent<=e.max;case"time-limit":return s.elapsed<=e.seconds;case"coins-collected":return(s.actions?.coinsCollected??0)>=e.min;case"guardian-hits":return(s.actions?.guardianHits??0)>=e.min;case"contested-limit":return!!s.actions&&s.actions.contestedSeconds<=e.seconds}}function Lo(s){return["Clear every objective and wave","Keep at least "+(s?.healthPercent??75)+"% barracks health",s?Dm(s.skill)+" and finish without a continue":"Finish without a continue"]}function Ic(s){let e=s.mastery?.skill;if(!e)return"Original saved attempt \xB7 finish without a continue";switch(e.kind){case"spend-limit":return s.spent+"/"+e.max+" mission coins spent";case"time-limit":return Math.floor(s.elapsed)+"/"+e.seconds+" seconds";case"coins-collected":return(s.actions?.coinsCollected??0)+"/"+e.min+" dropped coins collected";case"guardian-hits":return(s.actions?.guardianHits??0)+"/"+e.min+" guardian hits";case"contested-limit":return Math.ceil(s.actions?.contestedSeconds??0)+"/"+e.seconds+" blocked charging seconds"}}function No(s,e,t){let n=Lo(e.mastery),i=e.phase==="victory",r=[i,i&&e.castleHp>=s.rules.castleHp*(e.mastery?.healthPercent??75)/100,i&&!t&&(!e.mastery||Om(e,e.mastery.skill))];return n.map((o,a)=>({label:o,met:r[a]}))}function pd(s){if(!s.levels)return;if(s.levels.length===0)throw Error("Expected mission definitions.");let e=n=>s.pads.find(i=>i.id===n),t=(n,i)=>{if(n.kind==="pad"&&(!e(n.pad)||!Number.isInteger(n.count)||n.count<1||n.count>e(n.pad).costs.length))throw Error("Invalid mission pad objective");if(n.kind==="towers"&&(!n.towers.length||n.towers.some(r=>!s.towers.some(o=>o.id===r))))throw Error("Invalid mission towers");if((n.kind==="upgrades"||n.kind==="bosses")&&(!Number.isInteger(n.count)||n.count<1||n.kind==="upgrades"&&n.count>24))throw Error("Invalid mission objective count");if(n.kind==="hold"&&(!i.beacons?.some(r=>r.id===n.beacon&&n.seconds<=r.seconds)||!Number.isFinite(n.seconds)||n.seconds<=0))throw Error("Invalid hold objective");if(n.kind==="supplies"&&(!Number.isInteger(n.count)||n.count<1||n.count>(i.supplies?.length??0)))throw Error("Invalid supply objective");if(n.kind==="rebuild"&&(!Number.isInteger(n.count)||n.count<1||n.count>(i.outposts?.length??0)))throw Error("Invalid rebuild objective");if(n.kind==="waves"&&(!Number.isInteger(n.count)||n.count<1||n.count>i.waves.length))throw Error("Invalid wave objective");if(!["pad","towers","upgrades","bosses","reinforcements","hold","supplies","rebuild","waves"].includes(n.kind))throw Error("Unknown mission objective")};s.levels.forEach((n,i)=>{if(n.mastery!==void 0&&!Io(n.mastery))throw Error("Invalid mastery policy");if(n.mastery?.skill.kind==="contested-limit"&&!n.beacons?.length)throw Error("Invalid hold mastery: beacon is missing");if(n.id!==i+1||!n.title||!n.brief||!n.objectives.length||!n.waves.length||!Number.isInteger(n.coins)||n.coins<0||!Number.isInteger(n.followers)||n.followers<0||![1,2,3].includes(n.castleTier)||!Number.isFinite(n.enemyHealth+n.enemyDamage)||n.enemyHealth<=0||n.enemyDamage<=0)throw Error("Invalid mission "+n.id);if(new Set(n.towers).size!==n.towers.length||n.towers.some(l=>!s.towers.some(h=>h.id===l))||n.upgradedTowers.some(l=>!n.towers.includes(l)))throw Error("Invalid mission preset");if(n.region&&!["sunny-glade","bubblebrook","starfall-grove"].includes(n.region))throw Error("Invalid region");let r=l=>!!l&&Number.isFinite(l.x+l.z)&&Math.hypot(l.x,l.z)<s.rules.worldRadius,o=l=>l.every(h=>/^[a-z][a-z0-9-]*$/.test(h.id))&&new Set(l.map(h=>h.id)).size===l.length;if(!o(n.beacons??[])||!o(n.supplies??[])||!o(n.outposts??[]))throw Error("Duplicate mission task identity");if(n.beacons?.some(l=>!r(l.position)||!l.label||!Number.isFinite(l.radius+l.seconds)||l.radius<1||l.radius>5||l.seconds<=0||l.seconds>180))throw Error("Invalid beacon");if(n.supplies?.length&&(!n.depot||!r(n.depot)||n.supplies.some(l=>!r(l.position)||!Number.isInteger(l.coins)||l.coins<0||Math.hypot(l.position.x-n.depot.x,l.position.z-n.depot.z)<3)))throw Error("Invalid supply route");if(n.outposts?.some(l=>!r(l.position)||!l.label||!Number.isInteger(l.cost)||l.cost<1||l.cost>100))throw Error("Invalid outpost");let a=0;a+=(n.outposts??[]).reduce((l,h)=>l+h.cost,0);for(let[l,h]of Object.entries(n.padLimits)){let d=e(l);if(!d||!Number.isInteger(h)||h<1||h>d.costs.length)throw Error("Invalid mission action limit "+l);a+=d.costs.slice(0,h).reduce((u,f)=>u+f,0)}let c=0;for(let l of n.waves){if(!l.lanes.length||!Number.isFinite(l.breakSeconds)||l.breakSeconds<0)throw Error("Invalid finite wave");if(l.requires){t(l.requires,n);let h=l.requires.kind==="pad"?e(l.requires.pad).costs.slice(0,l.requires.count).reduce((d,u)=>d+u,0):l.requires.kind==="reinforcements"?e("reinforcements").costs[0]:l.requires.kind==="rebuild"?(n.outposts??[]).slice(0,l.requires.count).reduce((d,u)=>d+u.cost,0):0;if(n.coins+c+(n.supplies??[]).reduce((d,u)=>d+u.coins,0)<h)throw Error("Unfunded wave prerequisite in mission "+n.id)}for(let h of l.lanes){let d=s.enemies.find(u=>u.id===h.enemy);if(!d||!s.routes.some(u=>u.id===h.path)||!h.once||!Number.isInteger(h.count)||h.count<1||!Number.isFinite(h.interval+h.delay+(h.entry??0))||h.interval<0||h.delay<0||(h.entry??0)<0||(h.entry??0)>=1)throw Error("Invalid mission lane");c+=d.coins*h.count}}if(n.coins+c+(n.supplies??[]).reduce((l,h)=>l+h.coins,0)<a)throw Error("Unfunded mission economy "+n.id);n.objectives.forEach(l=>t(l,n))})}function km(s){if(pd(s),s.schema!==1||!s.id||s.towers.length!==6)throw Error("Expected one six-tower campaign.");for(let n of s.obstacles)if(!Number.isFinite(n.position.x+n.position.z+n.size.x+n.size.z+n.yaw)||n.size.x<=0||n.size.z<=0||n.fenceIndex!==void 0&&(!Number.isInteger(n.fenceIndex)||n.fenceIndex<0||n.fenceIndex>11))throw Error("Invalid map obstacle");let e=new Set;for(let n of s.pads){if(e.has(n.id)||n.costs.length===0||n.costs.some(i=>!Number.isFinite(i)||i<0)||!Number.isFinite(n.position.x+n.position.z)||n.size.x<=0||n.size.z<=0)throw Error("Invalid pad: "+n.id);e.add(n.id)}for(let n of s.towers)if(![n.build,n.staff,n.upgrade].every(i=>e.has(i))||n.slots.length!==4)throw Error("Invalid tower: "+n.id);let t=new Set(s.enemies.map(n=>n.id));if(t.size!==s.enemies.length||s.enemies.some(n=>![n.hp,n.speed,n.attack,n.range,n.cooldown,n.scale].every(i=>Number.isFinite(i)&&i>0)||!Number.isInteger(n.coins)||n.coins<0||n.behavior!==void 0&&!["runner","shield","support","boar","tortoise","stag"].includes(n.behavior)))throw Error("Invalid enemy definition");if(s.enemies.some(n=>n.asset!==void 0&&!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(n.asset)))throw Error("Invalid local actor asset");if(s.enemies.some(n=>n.behavior==="stag")&&(!t.has("grove-support")||![0,3,6,12].every(n=>s.routes.some(i=>i.id===n))))throw Error("Missing finite Stag summon dependencies");for(let n of Object.values(s.waves).flat())if(!t.has(n.enemy)||!s.routes.some(i=>i.id===n.path)||n.count<1)throw Error("Invalid enemy lane "+n.id);for(let[n,i]of Object.entries(s.rules))if(!Number.isFinite(i)||i<0||i===0&&n!=="initialBows")throw Error("Invalid rule "+n);return s}async function md(){let s=await fetch("./assets/data/campaign.json");if(!s.ok)throw Error("Campaign data could not be loaded.");return km(await s.json())}function on(){let s=crypto.getRandomValues(new Uint8Array(16));s[6]=s[6]&15|64,s[8]=s[8]&63|128;let e=Array.from(s,t=>t.toString(16).padStart(2,"0")).join("");return[e.slice(0,8),e.slice(8,12),e.slice(12,16),e.slice(16,20),e.slice(20)].join("-")}var Do=class{constructor(e,t=on){this.session=e;this.id=t}session;id;mode="local-test";async request(e,t=this.id()){return await this.session.execute({kind:"purchase-request",request:t,product:e}),this.receipt(t)}async resolveTest(e,t){return await this.session.execute({kind:"purchase-resolve",request:e,outcome:t}),this.receipt(e)}async refundTest(e){await this.session.execute({kind:"purchase-refund",request:e})}async restore(){await this.session.execute({kind:"restore"})}readReceipt(e){let t=this.session.account.purchases.find(n=>n.id===e);return t?structuredClone(t):void 0}receipt(e){let t=this.readReceipt(e);if(!t)throw Error("Committed purchase receipt is missing");return t}};var gd="woodland-campaign-v1";var Oo={11:{version:1,beacons:{},supplies:{"parcel-1":{x:-7,z:-1},"parcel-2":{x:8,z:7}},outposts:{},depot:{x:1.8,z:-2.7}},14:{version:1,beacons:{},supplies:{"parcel-1":{x:-7,z:-1},"parcel-2":{x:8,z:7},"parcel-3":{x:-7,z:9}},outposts:{},depot:{x:1.8,z:-2.7}},15:{version:1,beacons:{light:{x:1,z:8}},supplies:{},outposts:{},depot:null},17:{version:1,beacons:{},supplies:{},outposts:{"lookout-1":{x:-7,z:4},"lookout-2":{x:8,z:7}},depot:null},19:{version:1,beacons:{light:{x:1,z:8}},supplies:{"parcel-1":{x:-7,z:-1},"parcel-2":{x:8,z:7}},outposts:{},depot:{x:1.8,z:-2.7}},20:{version:1,beacons:{light:{x:1,z:8}},supplies:{},outposts:{},depot:null},22:{version:1,beacons:{light:{x:1,z:8}},supplies:{},outposts:{},depot:null},23:{version:1,beacons:{},supplies:{"parcel-1":{x:-7,z:-1},"parcel-2":{x:8,z:7},"parcel-3":{x:-7,z:9},"parcel-4":{x:10,z:-6}},outposts:{},depot:{x:1.8,z:-2.7}},25:{version:1,beacons:{},supplies:{},outposts:{"lookout-1":{x:-7,z:4},"lookout-2":{x:8,z:7},"lookout-3":{x:-1,z:10}},depot:null},27:{version:1,beacons:{},supplies:{},outposts:{"lookout-1":{x:-7,z:4},"lookout-2":{x:8,z:7}},depot:null},29:{version:1,beacons:{light:{x:1,z:8}},supplies:{"parcel-1":{x:-7,z:-1},"parcel-2":{x:8.2,z:7.25},"parcel-3":{x:-7,z:9}},outposts:{"lookout-1":{x:-7,z:4},"lookout-2":{x:8.2,z:7.25}},depot:{x:1.8,z:-2.7}},30:{version:1,beacons:{light:{x:1,z:8}},supplies:{},outposts:{},depot:null}};function vd(s){for(let e of[s.beacons,s.supplies,s.outposts]){for(let t of Object.values(e))Object.freeze(t);Object.freeze(e)}return s.depot&&Object.freeze(s.depot),Object.freeze(s)}for(let s of Object.values(Oo))vd(s);Object.freeze(Oo);var ko=s=>({x:s.x,z:s.z});function xd(s){let e=(t=[])=>Object.fromEntries(t.map(n=>[n.id,ko(n.position)]));return vd({version:1,beacons:e(s.beacons),supplies:e(s.supplies),outposts:e(s.outposts),depot:s.depot?ko(s.depot):null})}function xr(s){return!!s&&typeof s=="object"&&!Array.isArray(s)}function ms(s,e){let t=Object.keys(s);return t.length===Object.keys(e).length&&t.every(n=>Object.hasOwn(e,n))}function bd(s,e){return ms(e.beacons,Object.fromEntries((s.beacons??[]).map(t=>[t.id,0])))&&ms(e.supplies,Object.fromEntries((s.supplies??[]).map(t=>[t.id,0])))&&ms(e.outposts,Object.fromEntries((s.outposts??[]).map(t=>[t.id,0])))&&!!s.depot==(e.depot!==null)}function br(s,e,t){let n=e.locations===void 0?t===gd?Oo[s.id]:void 0:e.locations;return xr(n)&&[n.beacons,n.supplies,n.outposts].every(xr)&&bd(s,n)?n:void 0}function _d(s,e,t=36){if(!Number.isFinite(t)||t<=0||!xr(e)||e.version!==1||!ms(e,{version:0,beacons:0,supplies:0,outposts:0,depot:0}))return!1;let n=i=>xr(i)&&ms(i,{x:0,z:0})&&typeof i.x=="number"&&typeof i.z=="number"&&Number.isFinite(i.x)&&Number.isFinite(i.z)&&Math.hypot(i.x,i.z)<=t;return![e.beacons,e.supplies,e.outposts].every(i=>xr(i)&&Object.values(i).every(n))||e.depot!==null&&!n(e.depot)?!1:bd(s,e)}function Sd(s,e,t,n){if(!e||!t)return e===t;let i=br(s,e,n),r=br(s,t,n);if(!i||!r)return!1;let o=(a,c)=>a===null||c===null?a===c:a.x===c.x&&a.z===c.z;return["beacons","supplies","outposts"].every(a=>ms(i[a],r[a])&&Object.keys(i[a]).every(c=>o(i[a][c],r[a][c])))&&o(i.depot,r.depot)}var yd=new WeakMap;function wd(s,e){let t=s.levels?.find(l=>l.id===e.level?.id),n=e.level?.tasks;if(!t||!n)return t;let i=br(t,n,s.id);if(!i)throw Error("Task locations are incompatible with this mission");let r=yd.get(t);r||(r=new WeakMap,yd.set(t,r));let o=r.get(i);if(o)return o;let a=(l,h)=>l?.map(d=>Object.freeze({...d,position:Object.freeze(ko(h[d.id]))})),c={...t,beacons:a(t.beacons,i.beacons),supplies:a(t.supplies,i.supplies),outposts:a(t.outposts,i.outposts),depot:i.depot?Object.freeze(ko(i.depot)):void 0};for(let l of[c.beacons,c.supplies,c.outposts])l&&Object.freeze(l);return Object.freeze(c),r.set(i,c),c}var _i={supplies:{name:"Camp deliveries",mission:11,brief:"Bring both supply crates home while defending the camp."},beacon:{name:"Keep the light",mission:19,brief:"Deliver supplies and hold an uncontested beacon."},outposts:{name:"Lookout builders",mission:17,brief:"Build and defend two new lookouts with earned mission coins."}},Md=[11,15,17,19,22,23,25,29],Hi=s=>Math.floor(s/864e5);function Uo(s,e){let t=Md.filter(i=>s.levels?.some(r=>r.id===i));if(!t.length)return;let n=2166136261;for(let i of s.id+":challenges-v1:"+e)n=Math.imul(n^i.charCodeAt(0),16777619);return{version:1,kind:"daily",day:e,mission:t[(n>>>0)%t.length]}}function Td(s,e){return{version:1,kind:"contract",contract:s,day:e,mission:_i[s].mission}}function gs(s,e){if(!s||typeof s!="object")return!1;let t=s;if(t.version!==1||!Number.isSafeInteger(t.day)||t.day<0||!Number.isSafeInteger(t.mission)||t.mission<1)return!1;if(t.kind==="contract"){if(!Object.hasOwn(_i,t.contract)||t.mission!==_i[t.contract].mission)return!1}else if(t.kind==="daily"){if(!Md.includes(t.mission)||e&&Uo(e,t.day)?.mission!==t.mission)return!1}else return!1;return!e||!!e.levels?.some(n=>n.id===t.mission)}function Si(s){return"challenge:"+(s.kind==="daily"?"daily":s.contract)+":"+s.day}var _r=s=>s.kind==="daily"?60:30,Lc=s=>s.kind==="daily"?"Daily woodland run":_i[s.contract].name;function Ad(s,e){return!s&&!e||!!s&&!!e&&s.version===e.version&&s.mission===e.mission&&Si(s)===Si(e)}var Sr={finale:"./assets/images/generated/finale-story-v1.png"},wt={guardian:{name:"The guardian and pony",portrait:"./assets/images/generated/guardian-portrait-v1.png",description:"A brave guardian and a gentle pony help the woodland villages find their scattered lights. Ride, gather and bring your friends together."},tilly:{name:"Tilly, your trail guide",portrait:"./assets/images/generated/tilly-portrait-v1.png",description:"Tilly knows the woodland paths. Follow the floating arrow, gather coins and stand on a floor to help your friends. Pause whenever you need a rest."},bram:{name:"Bram, the forge-keeper",portrait:"./assets/images/generated/bram-portrait-v1.png",description:"Bram makes the bows that help your friends protect the barracks. Bring bows from his forge to a staffed tower, and help the workshop grow in your village."}},Nt=[{id:"sunny-glade",name:"Sunny Glade",first:1,last:10,image:"./assets/images/generated/sunny-glade-story-v2.png",endingTitle:"The first light returns",ending:`The Bramble Boar lowers its head. It was following a lost spark, not looking for a fight.

Tilly hangs the spark in the village beacon. Windows glow and the pony gives a happy snort.

\u201CTwo lights are still missing,\u201D says Bram. \u201CThe river will show you where.\u201D Your friends pack supplies for Bubblebrook.`},{id:"bubblebrook",name:"Bubblebrook",first:11,last:20,image:"./assets/images/generated/bubblebrook-story-v2.png",endingTitle:"A light across the water",ending:`The Bubble Tortoise opens its shining shield. Inside is the second spark, kept safe from the storm.

You carry it across the bridge while the village friends light lanterns along the brook.

The last glow flickers deep in Starfall Grove. Tilly smiles. \u201CThis time, we all know the way.\u201D`},{id:"starfall-grove",name:"Starfall Grove",first:21,last:30,image:"./assets/images/generated/starfall-grove-story-v2.png",endingTitle:"All the lights home",ending:`The Lantern Stag bows, and the last spark settles into the Heart Beacon. Across Crownwood, all three towers shine together.

The creatures were protecting the scattered lights. Now they can go home. Mushroom helpers, turtles and rabbits join the village celebration.

Tilly waves from the bridge. Bram rings the evening bell. Your pony curls up beside the lanterns. Crownwood is safe, and your story is complete.

Thank you for bringing the light home.`}];function ys(s){return Nt.find(e=>s>=e.first&&s<=e.last)??Nt[0]}var Vi={"beat-forge":{title:"A bow for a friend",friend:wt.bram,scene:Nt[0].image,text:"A stronger bow helps our friends keep the path safe while you carry the light home."},"beat-supplies":{title:"Little parcels",friend:wt.tilly,scene:Nt[1].image,text:"One crate at a time. Every delivery helps this little camp feel like home again."},"beat-helpers":{title:"Helpers have friends",friend:wt.tilly,scene:Nt[2].image,text:"Those mushroom helpers protect their friends, too. Let\u2019s bring the light home so everyone can rest."},"beat-village":{title:"The village remembers",friend:wt.bram,scene:Nt[0].image,text:"The village remembers every helping hand. The care you put here will help your next adventure."}},Fm=["intro","chapter-1","chapter-2","chapter-3",...Object.keys(Vi)];function zo(s){return typeof s=="string"&&Fm.includes(s)}function Ed(s){return Object.hasOwn(Vi,s)}function vs(s){let e=s.journey,t=e?.checkpoint;return!e||e.interstitial?.status==="presenting"||s.ads.some(n=>n.status==="presenting")?!1:t?t.state.phase==="victory"&&t.winRecorded||t.state.phase==="defeat"&&t.lossRecorded:!0}function Nc(s,e){return e.waves.some(t=>t.lanes.some(n=>s.enemies.find(i=>i.id===n.enemy)?.behavior==="support"))}function Fo(s,e){return s.levels?.filter(e).sort((t,n)=>t.id-n.id)[0]}function Bo(s,e){return!!e&&e.id<=(s.journey?.completed.length??0)+1}function Cd(s,e,t,n=s.time){if(t?.kind==="story"){let i=e.levels?.find(r=>r.id===t.level);return Bo(s,i)?i:void 0}if(!(t?.kind!=="challenge"||(s.journey?.completed.length??0)<10||!gs(t.challenge,e)||t.challenge.day!==Hi(Math.max(n,s.time))))return e.levels?.find(i=>i.id===t.challenge.mission)}function xs(s,e,t,n,i=s.time){let r=s.journey;if(!r||!zo(t))return!1;if(t==="intro")return!0;if(t==="chapter-1"||t==="chapter-2"||t==="chapter-3")return r.completed.includes(Number(t.at(-1))*10);if(r.storySeen.includes(t))return!0;let o=Cd(s,e,n,i);return t==="beat-forge"?Bo(s,Fo(e,a=>(a.padLimits["forge-bows"]??0)>0)):t==="beat-supplies"?Bo(s,Fo(e,a=>!!a.supplies?.length))||!!o?.supplies?.length:t==="beat-helpers"?Bo(s,Fo(e,a=>Nc(e,a)))||!!o&&Nc(e,o):t==="beat-village"&&!!s.village&&Object.values(s.village.ranks).some(a=>a>0)}function Rd(s,e,t,n=s.time){if(!vs(s))return;let i=Cd(s,e,t,n),r=Fo(e,o=>(o.padLimits["forge-bows"]??0)>0);return Object.keys(Vi).find(o=>s.journey.storySeen.includes(o)||!xs(s,e,o,t,n)?!1:o==="beat-village"?t.kind==="village":o==="beat-forge"?t.kind==="story"&&i?.id===r?.id:o==="beat-supplies"?!!i?.supplies?.length:!!i&&Nc(e,i))}function pt(s,e){return wd(s,e)}function wr(s,e){switch(e.kind){case"pad":return{value:s.pads[e.pad]?.repeat??0,target:e.count};case"towers":return{value:e.towers.filter(t=>s.soldiers.filter(n=>n.tower===t).length===4).length,target:e.towers.length};case"upgrades":return{value:s.soldiers.filter(t=>t.tower&&t.tier>=2).length,target:e.count};case"bosses":return{value:s.level?.bossKills??0,target:e.count};case"reinforcements":return{value:Number(s.level?.eliteCalled),target:1};case"hold":return{value:s.level?.tasks?.beacons[e.beacon]??0,target:e.seconds};case"supplies":return{value:Object.values(s.level?.tasks?.supplies??{}).filter(t=>t==="delivered").length,target:e.count};case"rebuild":return{value:Object.values(s.level?.tasks?.outposts??{}).filter(t=>t.built).length,target:e.count};case"waves":return{value:Math.max(0,(s.level?.wave??0)-Number(s.scheduled.length>0||s.enemies.some(t=>t.hp>0))),target:e.count}}}function bs(s,e){let t=wr(s,e);return t.value>=t.target}function _s(s,e,t){let n=pt(s,e);if(!n||e.phase==="victory"||e.phase==="defeat")return!1;let i=Math.min(t.costs.length,n.padLimits[t.id]??0);return e.pads[t.id].repeat>=i?!1:t.kind==="staff"?e.events.includes("build-"+t.tower):t.kind==="upgrade"?e.events.includes("staff-"+t.tower):t.kind==="recruit"&&t.id==="recruit-guards"?e.castleTier>=2:!0}function Go(s){return s.waves.reduce((e,t)=>e+t.lanes.reduce((n,i)=>n+i.count,0),0)}function Mr(s){return{schema:1,contentId:s.id,phase:"ready",elapsed:0,started:!1,player:{position:{x:1.806,y:0,z:-2.668},yaw:-Math.PI/2,motion:"idle",cooldown:0,coins:s.rules.initialCoins,bows:0},tablePickupTimers:[0,0],gates:s.gates.map(e=>({hp:e.maxHp,active:!1,open:!1,hitTime:0})),castleHp:s.rules.castleHp,castleTier:1,pads:Object.fromEntries(s.pads.map(e=>[e.id,{paid:0,repeat:0,timer:0,cooldown:0}])),soldiers:[],enemies:[],shots:[],loot:[],events:[],activeLanes:[],scheduled:[],triggeredLanes:[],waveTimer:0,nextId:1,kills:0,spent:0,finaleTime:-1,finalRowsSpawned:0}}var Bm=(s,e)=>s.pads[e.id].repeat>=e.costs.length,Ge=(s,e)=>s.events.includes(e);function kn(s,e,t){if(e.level)return _s(s,e,t);if(Bm(e,t))return!1;let n=r=>Ge(e,r),i=r=>r.every(o=>n("staff-"+o));switch(t.id){case"recruit-scouts":return!0;case"upgrade-barracks":return n("recruit-scouts");case"recruit-guards":return n("upgrade-barracks");case"build-east-rear":return e.pads["recruit-guards"].repeat>0;case"build-east-front":return n("staff-east-rear");case"build-west-front":case"build-west-rear":return n("staff-east-front");case"build-east-outer":case"build-west-outer":return i(["west-front","west-rear"]);case"forge-bows":return wi(s,e);case"reinforcements":return e.pads["forge-bows"].repeat>0}return t.kind==="staff"?n("build-"+t.tower):t.kind==="upgrade"?wi(s,e):!1}function wi(s,e){if(e.level){let t=pt(s,e);return!!t&&((t.padLimits["forge-bows"]??0)>0||t.upgradedTowers.length>0)}return Ge(e,"recruit-guards")&&s.towers.every(t=>Ge(e,t.staff))}function Ss(s,e){return Ge(e,"reinforcements")?3:Ge(e,"staff-east-outer")&&Ge(e,"staff-west-outer")?2:Ge(e,"staff-west-front")&&Ge(e,"staff-west-rear")?1:0}var Ie=(s,e)=>Math.hypot(s.x-e.x,s.z-e.z);function Mi(s,e,t){if(e.level)return;t==="changeGround"&&(e.activeLanes=[]);let n=s.waves[t]??[];for(let i of n)e.activeLanes.some(r=>r.id===i.id)||e.triggeredLanes.includes(i.id)||(i.once?e.triggeredLanes.push(i.id):e.activeLanes.push({...i}),Pd(e,i));e.waveTimer=s.rules.wavePeriod}function Pd(s,e){for(let t=0;t<e.count;t++)s.scheduled.push({remaining:e.delay+e.interval*t,route:e.path,enemy:e.enemy})}function Id(s,e,t,n){if(!(!e.level&&(!e.events.includes("first-recruitment")||e.finaleTime>=0))){if(e.level||(e.waveTimer-=n),!e.level&&e.waveTimer<=0){for(let i of e.activeLanes)Pd(e,i);e.waveTimer+=s.rules.wavePeriod}for(let i of e.scheduled)i.remaining-=n,!(i.remaining>0)&&Dc(s,e,t,i.enemy,i.route,i.entry??0);e.scheduled=e.scheduled.filter(i=>i.remaining>0)}}function Dc(s,e,t,n,i,r){let o=s.enemies.find(u=>u.id===n),a=t.get(i),c=a.length*r,l=a.at(c),h=e.level?s.levels.find(u=>u.id===e.level.id).enemyHealth:1,d={id:e.nextId++,definition:o.id,position:{...l,y:0},yaw:0,hp:Math.round(o.hp*h),reservedDamage:0,cooldown:0,motion:"move",route:i,distance:c,deathTime:0};return o.behavior&&(d.special={age:0,phase:"idle",nextHeal:3,nextSummon:2.5,summons:0}),e.enemies.push(d),d}function Oc(s,e){return Math.abs(s.x-e.position.x)<=e.size.x/2+.35&&Math.abs(s.z-e.position.z)<=e.size.z/2+.35}function Ld(s,e,t){let n=e.pads[t.id],i=kn(s,e,t),r=t.kind==="staff"?e.soldiers.some(o=>!o.tower&&o.entrance<=0):t.kind==="upgrade"?e.player.bows>0:e.player.coins>0||n.paid>=(t.costs[n.repeat]??1/0);return{available:i,inside:i&&Oc(e.player.position,t),funded:r,progress:t.kind==="staff"||t.kind==="upgrade"?n.repeat/t.costs.length:n.paid/(t.costs[n.repeat]||1),repeat:n.repeat}}var En={stable:{name:"Stable",costs:[60,100,160,240,340],description:"Your pony rides 2% faster per rank.",perRank:.02},workshop:{name:"Workshop",costs:[60,100,160,240,340],description:"Forge funding and bow upgrades take 3% less time per rank.",perRank:.03},observatory:{name:"Observatory",costs:[60,100,160,240,340],description:"Scout one upcoming wave per rank before and during a mission.",perRank:1}},Ho=()=>({stable:0,workshop:0,observatory:0}),ws=s=>({...s?.ranks??Ho()});function kc(s){return!s||typeof s!="object"?!1:Object.keys(En).every(e=>{let t=s[e];return Number.isSafeInteger(t)&&t>=0&&t<=5})}function Nd(s){return!!s&&typeof s=="object"&&"version"in s&&s.version===1&&kc(s)}function Dd(s,e){return Object.keys(En).every(t=>(s?.[t]??0)===(e?.[t]??0))}var Od=s=>1+(s.benefits?.stable??0)*En.stable.perRank,Uc=s=>1-(s.benefits?.workshop??0)*En.workshop.perRank;var Ms=()=>({version:1,distance:0,coinsCollected:0,recruited:0,staffed:0,bowsCollected:0,upgraded:0,guardianHits:0,contestedSeconds:0}),Zt=s=>s.actions??=Ms();function kd(s){if(!s||typeof s!="object")return!1;let e=s;return e.version===1&&Object.keys(Ms()).filter(t=>t!=="version").every(t=>{let n=e[t];return Number.isFinite(n)&&n>=0&&(t==="distance"||t==="contestedSeconds"||Number.isSafeInteger(n))})}function Ud(s,e){return!s||!!e&&Object.keys(Ms()).every(t=>e[t]>=s[t])}var Vt={ride:{at:1,title:"Ride with Tilly",text:"Drag to steer your pony, tap the ground to ride there, or use WASD / arrow keys. Follow the floating arrow. Try riding a few steps!",hint:"Drag or tap to ride toward the arrow."},recruit:{at:1,title:"Gather your friends",text:"Stand on the recruitment floor. Coins pay in gradually while you stay there; two friends join when it is funded. Gold shows contact and green shows real payment. You must actually recruit friends to learn this skill.",hint:"Stay on a recruit floor until friends join."},defend:{at:1,title:"Protect the barracks",text:"Your guardian and friends shoot automatically when creatures are in range. Ride near an approaching creature to help your defenders. Watch the barracks health and keep clear paths between lanes.",hint:"Ride near a creature to help your defenders."},result:{at:1,title:"Bring everyone home",text:"Finish every objective and defeat all finite waves. A quiet gap is time to prepare, not a victory. Your reward and stars save before results open. Replay missions to improve your best mastery.",hint:"Finish the objectives and all finite waves."},collect:{at:2,title:"Collect earned coins",text:"Defeated creatures leave coins. Ride over the coins or the collection table and wait for them to reach your guardian. Mission coins pay for floors in this battle; village Crowns are a separate resource.",hint:"Ride over dropped coins to collect them."},staff:{at:3,title:"Staff a tower",text:"Fund a tower on its building floor. Recruit four followers, then stand on the tower\u2019s staffing floor to send all four into the lookout. Friends already stationed at the start do not count as learning this action.",hint:"Bring four followers to a tower staffing floor."},bows:{at:7,title:"Give a guard a bow",text:"Once the forge opens, collect bows beside it. Some are provided when it opens; the forge funding floor makes more. Carry a bow to a staffed tower\u2019s upgrade floor and stay until a guard receives it.",hint:"Collect a bow, then visit a tower upgrade floor."},delivery:{at:11,title:"Deliver supplies",text:"Ride over a supply crate to carry it. You can carry one at a time. Return it to the camp marker for mission coins, then fetch the next crate while your friends defend.",hint:"Carry one supply crate back to the camp."},beacon:{at:15,title:"Keep the beacon clear",text:"Stand inside the beacon ring to charge its light. Nearby creatures pause the charge. Defend the area and return to the ring; saved charge is never lost when you move away.",hint:"Stand in the beacon ring and keep it clear."},lookout:{at:17,title:"Build a new lookout",text:"Stand on a new lookout marker and spend mission coins gradually. The completed lookout fires at nearby creatures. You choose which route to support first.",hint:"Stand on a lookout marker to fund its defender."}};function Fd(s){if(!s||typeof s!="object")return!1;let e=s;return e.version===1&&Array.isArray(e.learned)&&e.learned.every(t=>Object.hasOwn(Vt,t))&&new Set(e.learned).size===e.learned.length}function Fc(s){let e=s.actions??Ms(),t=s.level?.tasks,n={ride:e.distance>=1.5,recruit:e.recruited>=2&&s.spent>0,collect:e.coinsCollected>0,staff:e.staffed>=4,bows:e.bowsCollected>0&&e.upgraded>0,defend:e.guardianHits>0,result:s.phase==="victory",delivery:!!t&&Object.values(t.supplies).includes("delivered"),beacon:!!t&&Object.values(t.beacons).some(i=>i>=5),lookout:!!t&&Object.values(t.outposts).some(i=>i.built)};return Object.keys(Vt).filter(i=>n[i])}function Vo(s,e,t=[]){if(!e.level||["victory","defeat"].includes(e.phase))return;let n=s.levels?.find(r=>r.id===e.level.id);if(!n)return;let i=new Set([...t,...Fc(e)]);return Object.keys(Vt).find(r=>{if(i.has(r)||e.level.id<Vt[r].at||r==="result")return!1;if(r==="delivery")return!!n.supplies?.length;if(r==="beacon")return!!n.beacons?.length;if(r==="lookout")return!!n.outposts?.length;let o=r==="recruit"?"recruit":r==="staff"?"staff":r==="bows"?"upgrade":void 0;return!o||s.pads.some(a=>a.kind===o&&(n.padLimits[a.id]??0)>e.pads[a.id].repeat)})}var Ti={forge:{x:-1.127,y:1.858,z:2.077},bowDrop:{x:-.342,y:.282,z:-1.346},tables:[{x:5.838,y:.9,z:-5.029},{x:-6.347,y:.9,z:-5.104}]};function Ts(s,e,t,n=1){for(let i=0;i<t&&!(e.soldiers.filter(r=>!r.tower).length>=s.rules.maxFollowers);i++)e.soldiers.push({id:e.nextId++,tier:n,position:{x:-.5+i%4*.8,y:0,z:-6.3},yaw:0,cooldown:i*.03,motion:"move",tower:null,slot:-1,entrance:1}),Zt(e).recruited++}function zm(s,e){return s.soldiers.filter(t=>t.tower===e).length}function Bd(s,e,t,n){for(let i of s.pads){let r=e.pads[i.id];r.cooldown=Math.max(0,r.cooldown-t);let o=Oc(e.player.position,i);if(!kn(s,e,i)||!o||r.cooldown>0){r.timer=0;continue}r.timer+=t;let a=i.interval*(i.kind==="forge"||i.kind==="upgrade"?Uc(e):1);if(r.timer<a)continue;if(r.timer-=a,i.kind==="staff"){let l=e.soldiers.find(u=>!u.tower&&u.entrance<=0),h=s.towers.find(u=>u.id===i.tower);if(!l)continue;let d=zm(e,h.id);if(d>=h.slots.length)continue;l.tower=h.id,l.slot=d,l.position={...h.slots[d]},l.motion="idle",l.entrance=0,Zt(e).staffed++,Bc(s,e,i,n);continue}if(i.kind==="upgrade"){let l=e.soldiers.find(h=>h.tower===i.tower&&h.tier===1);if(!l||e.player.bows===0)continue;e.player.bows--,l.tier=2,Zt(e).upgraded++,Bc(s,e,i,n);continue}let c=i.costs[r.repeat];r.paid<c&&e.player.coins>0&&(e.player.coins--,e.spent++,r.paid++,n({type:"coin",position:i.position})),r.paid>=c&&Bc(s,e,i,n)}wi(s,e)&&!Ge(e,"smithy-opened")&&(e.events.push("smithy-opened"),zd(e,s.rules.initialBows),n({type:"build"})),Gm(s,e,t,n)}function Bc(s,e,t,n){let i=e.pads[t.id],r=i.repeat;t.kind==="recruit"&&Ts(s,e,t.counts?.[r]??2),t.id==="recruit-scouts"&&(r===0&&(e.events.push("first-recruitment"),Mi(s,e,"firstAddPeople")),r===2&&Mi(s,e,"firstAddPeopleBoss")),t.kind==="castle"&&(e.castleTier=2),t.kind==="forge"&&zd(e,r===0?14:15),i.repeat++,i.paid=0,i.timer=0,i.cooldown=.5*(t.kind==="upgrade"?Uc(e):1),i.repeat>=t.costs.length&&!Ge(e,t.id)&&e.events.push(t.id),t.kind==="staff"&&Ge(e,t.id)&&(t.tower==="east-front"&&Mi(s,e,"fangxiaobing1Boss"),Ge(e,"staff-west-front")&&Ge(e,"staff-west-rear")&&!Ge(e,"inner-perimeter")&&(e.events.push("inner-perimeter"),Mi(s,e,"changeGround")),Ge(e,"staff-east-outer")&&Ge(e,"staff-west-outer")&&!Ge(e,"outer-perimeter")&&(e.events.push("outer-perimeter"),Mi(s,e,"changeGround2"))),t.kind==="finale"&&(e.castleTier=3,e.level?(e.level.eliteCalled=!0,Ts(s,e,25,3),e.finalRowsSpawned=5):(e.finaleTime=0,e.scheduled=[],e.activeLanes=[])),n({type:t.kind==="recruit"?"recruit":"build",position:t.position})}function zd(s,e){for(let t=0;t<e;t++){let n={...Ti.bowDrop,y:Ti.bowDrop.y+t*.12};s.loot.push({id:s.nextId++,kind:"bow",amount:1,position:n,origin:{...n},table:null,age:0,flight:null})}}function Gm(s,e,t,n){let i=Ti.tables;e.tablePickupTimers=e.tablePickupTimers.map(o=>Math.max(0,o-t));for(let o of e.loot){if(o.age+=t,o.flight!==null){o.flight+=t*3;let l=Math.min(1,o.flight),h=e.player.position;o.position.x=o.origin.x+(h.x-o.origin.x)*l,o.position.z=o.origin.z+(h.z-o.origin.z)*l,o.position.y=o.origin.y*(1-l)+1.2*l+Math.sin(l*Math.PI)*2,l===1&&(o.kind==="coin"?Zt(e).coinsCollected+=o.amount:Zt(e).bowsCollected+=o.amount,o.kind==="coin"?e.player.coins+=o.amount:e.player.bows+=o.amount,n({type:"coin",position:e.player.position}));continue}if(o.age<.4){o.position.y=o.origin.y+Math.sin(o.age/.4*Math.PI)*1.5;continue}let a=o.table===null?void 0:i[o.table];a&&o.age>1.5&&(o.position.x+=(a.x-o.position.x)*Math.min(1,t*3),o.position.z+=(a.z-o.position.z)*Math.min(1,t*3),o.position.y=a.y+o.id%10*.06);let c=o.kind==="bow"?1.7:a?1.8:s.rules.coinPickupRadius;Ie(o.position,e.player.position)<c&&(o.table===null||e.tablePickupTimers[o.table]===0)&&(o.table!==null&&(e.tablePickupTimers[o.table]=.05),o.flight=0,o.origin={...o.position})}let r=[0,0];e.loot=e.loot.filter(o=>o.flight!==null?o.flight<1:o.kind==="coin"&&o.table!==null&&o.age>1.5?(r[o.table]=(r[o.table]??0)+1,r[o.table]<=s.rules.tableCapacity):!0)}function zc(s){if(!(!s.beacons?.length&&!s.supplies?.length&&!s.outposts?.length))return{locations:xd(s),beacons:Object.fromEntries((s.beacons??[]).map(e=>[e.id,0])),supplies:Object.fromEntries((s.supplies??[]).map(e=>[e.id,"waiting"])),cargo:null,outposts:Object.fromEntries((s.outposts??[]).map(e=>[e.id,{paid:0,timer:0,built:!1,cooldown:0}]))}}function Gd(s,e,t,n){let i=pt(s,e),r=e.level?.tasks;if(!i||!r)return;let o=e.player.position;for(let a of i.beacons??[]){let c=e.enemies.some(l=>l.hp>0&&Ie(l.position,a.position)<=a.radius+1);c&&Ie(o,a.position)<=a.radius&&r.beacons[a.id]<a.seconds&&(Zt(e).contestedSeconds+=t),!c&&Ie(o,a.position)<=a.radius&&(r.beacons[a.id]=Math.min(a.seconds,r.beacons[a.id]+t))}if(r.cargo&&i.depot&&Ie(o,i.depot)<=1.5){let a=i.supplies.find(c=>c.id===r.cargo);r.supplies[a.id]="delivered",r.cargo=null,e.player.coins+=a.coins,n({type:"coin",position:i.depot})}if(!r.cargo){let a=i.supplies?.find(c=>r.supplies[c.id]==="waiting"&&Ie(o,c.position)<=1.3);a&&(r.supplies[a.id]="carried",r.cargo=a.id)}for(let a of i.outposts??[]){let c=r.outposts[a.id];if(c.cooldown=Math.max(0,c.cooldown-t),c.built||Ie(o,a.position)>1.5){c.timer=0;continue}c.timer+=t,!(c.timer<.12||e.player.coins<=0)&&(c.timer-=.12,c.paid++,e.player.coins--,e.spent++,n({type:"coin",position:a.position}),c.paid===a.cost&&(c.built=!0,n({type:"build",position:a.position})))}}function Hd(s,e,t,n){let i=zc(s);if(!i)return e===void 0;let r=l=>l!==null&&typeof l=="object"&&!Array.isArray(l);if(!r(e)||!r(e.beacons)||!r(e.supplies)||!r(e.outposts))return!1;let o=br(s,e,n);if(!o||!_d(s,o,t))return!1;let a=(l,h)=>Object.keys(l).length===Object.keys(h).length&&Object.keys(l).every(d=>Object.hasOwn(h,d));if(!a(i.beacons,e.beacons)||!a(i.supplies,e.supplies)||!a(i.outposts,e.outposts)||(s.beacons??[]).some(l=>!Number.isFinite(e.beacons[l.id])||e.beacons[l.id]<0||e.beacons[l.id]>l.seconds)||Object.values(e.supplies).some(l=>!["waiting","carried","delivered"].includes(l)))return!1;let c=Object.entries(e.supplies).filter(([,l])=>l==="carried").map(([l])=>l);return(e.cargo===null?c.length!==0:typeof e.cargo!="string"||c.length!==1||c[0]!==e.cargo)?!1:(s.outposts??[]).every(l=>{let h=e.outposts[l.id];return!!h&&Number.isInteger(h.paid)&&h.paid>=0&&h.paid<=l.cost&&typeof h.built=="boolean"&&h.built===(h.paid===l.cost)&&Number.isFinite(h.timer)&&h.timer>=0&&Number.isFinite(h.cooldown)&&h.cooldown>=0})}function Un(s,e=1,t=[],n){let i=s.levels?.find(c=>c.id===e);if(!i)throw Error("Unknown level "+e);let r=Mr(s);n&&(r.benefits={...n}),r.level={id:e,wave:0,breakTime:2,spawned:0,bossKills:0,eliteCalled:!1,completed:[...t]};let o=zc(i);o&&(r.level.tasks=o),r.player.coins=i.coins,r.castleTier=i.castleTier;let a=c=>{r.pads[c].repeat=s.pads.find(l=>l.id===c).costs.length,r.events.push(c)};(i.followers>=6||i.castleTier>=2||i.towers.length>0)&&a("recruit-scouts"),i.castleTier>=2&&a("upgrade-barracks");for(let c of i.towers){let l=s.towers.find(d=>d.id===c);a(l.build),a(l.staff);let h=i.upgradedTowers.includes(c)?2:1;h===2&&a(l.upgrade),l.slots.forEach((d,u)=>r.soldiers.push({id:r.nextId++,position:{...d},tier:h,tower:c,slot:u,yaw:0,cooldown:0,entrance:0,motion:"idle"}))}return Ts(s,r,i.followers),r.soldiers.forEach(c=>{c.entrance=0}),r.actions=Ms(),i.mastery&&(r.mastery=structuredClone(i.mastery)),r}function Vd(s,e,t){let n=pt(s,e),i=e.level;if(!n||!i||e.scheduled.length||e.enemies.some(o=>o.hp>0)||i.wave>=n.waves.length)return;let r=n.waves[i.wave];if(!(r.requires&&!bs(e,r.requires))&&(i.breakTime=Math.max(0,i.breakTime-t),!(i.breakTime>0))){for(let o of r.lanes)for(let a=0;a<o.count;a++)e.scheduled.push({remaining:o.delay+o.interval*a,route:o.path,enemy:o.enemy,entry:o.entry}),i.spawned++;i.wave++,i.breakTime=r.breakSeconds}}function Wo(s,e){let t=pt(s,e);return!!t&&e.level.wave===t.waves.length&&e.scheduled.length===0&&!e.enemies.some(n=>n.hp>0)&&t.objectives.every(n=>bs(e,n))}var Hm="crownwood-campaign:save:v1",jo=class{constructor(e=Hm){this.key=e}key;warning=null;load(e){this.warning=null;try{let t=localStorage.getItem(this.key);if(!t)return;let n=JSON.parse(t);if(n&&typeof n=="object"&&!("tablePickupTimers"in n)&&Object.assign(n,{tablePickupTimers:[0,0]}),!Tr(n,e)){this.warning="The previous journey cannot be imported. Its saved data has been kept.";return}return n}catch{this.warning="The previous journey could not be read. No previous save was changed.";return}}save(e){try{localStorage.setItem(this.key,JSON.stringify(e))}catch{this.warning="Storage is unavailable. Keep this tab open to retain progress."}}clear(){try{localStorage.removeItem(this.key)}catch{this.warning="Storage is unavailable."}}};function Tr(s,e){if(!s||typeof s!="object")return!1;let t=s;if(t.actions!==void 0&&!kd(t.actions)||t.mastery!==void 0&&!Io(t.mastery)||t.benefits!==void 0&&!Nd(t.benefits)||t.challenge!==void 0&&(!gs(t.challenge,e)||t.challenge.mission!==t.level?.id))return!1;if(e.levels){let l=t.level,h=e.levels.find(u=>u.id===l?.id);if(!l||!h||!Number.isSafeInteger(l.wave)||l.wave<0||l.wave>h.waves.length||!Number.isFinite(l.breakTime)||l.breakTime<0||!Number.isSafeInteger(l.spawned)||l.spawned!==h.waves.slice(0,l.wave).reduce((u,f)=>u+f.lanes.reduce((p,v)=>p+v.count,0),0)||!Number.isSafeInteger(l.bossKills)||l.bossKills<0||typeof l.eliteCalled!="boolean"||!Array.isArray(l.completed)||new Set(l.completed).size!==l.completed.length||l.completed.some(u=>!Number.isSafeInteger(u)||u<1||u>e.levels.length||u>1&&!l.completed.includes(u-1))||!t.challenge&&l.id>Math.max(0,...l.completed)+1||!Hd(h,l.tasks,e.rules.worldRadius,e.id))return!1;let d=h.waves.reduce((u,f)=>u+f.lanes.reduce((p,v)=>p+(e.enemies.find(m=>m.id===v.enemy)?.behavior==="stag"?v.count*4:0),0),0);if(l.summoned!==void 0&&(!Number.isSafeInteger(l.summoned)||l.summoned<0||l.summoned>d))return!1}else if(t.level)return!1;if(t.schema!==1||t.contentId!==e.id||!["ready","playing","victory","defeat"].includes(t.phase??"")||!t.player?.position||!t.pads||!Array.isArray(t.soldiers)||!Array.isArray(t.enemies)||!Array.isArray(t.shots)||!Array.isArray(t.loot)||!Array.isArray(t.events)||!Array.isArray(t.activeLanes)||!Array.isArray(t.scheduled)||!Array.isArray(t.triggeredLanes)||!Array.isArray(t.gates)||t.gates.length!==e.gates.length||!Number.isFinite(t.castleHp)||t.castleHp<0||t.castleHp>e.rules.castleHp||!Number.isSafeInteger(t.nextId)||!Number.isFinite(t.elapsed)||!Number.isFinite(t.finaleTime))return!1;let n=l=>typeof l=="number"&&Number.isFinite(l),i=l=>!!l&&typeof l=="object"&&n(l.x)&&n(l.y)&&n(l.z);if(!i(t.player.position)||!n(t.player.coins)||!n(t.player.bows)||t.player.aimYaw!==void 0&&!n(t.player.aimYaw)||t.player.coins<0||t.player.bows<0)return!1;for(let l of e.pads){let h=t.pads[l.id];if(!h||!Number.isSafeInteger(h.repeat)||h.repeat<0||h.repeat>l.costs.length||!Number.isSafeInteger(h.paid)||h.paid<0||!n(h.timer)||!n(h.cooldown))return!1}let r=new Set;for(let l of[...t.soldiers,...t.enemies,...t.shots,...t.loot]){if(!l||!i(l.position)||!Number.isSafeInteger(l.id)||l.id<1||r.has(l.id))return!1;r.add(l.id)}if(t.enemies.some(l=>!e.enemies.some(h=>h.id===l.definition)||!e.routes.some(h=>h.id===l.route)||!n(l.hp)||!n(l.distance))||t.soldiers.some(l=>![1,2,3].includes(l.tier)||l.tower!==null&&!e.towers.some(h=>h.id===l.tower)||!n(l.cooldown)))return!1;let o=l=>n(l)&&l>=0,a=l=>o(l)&&Number.isSafeInteger(l),c=l=>["idle","move","attack","die"].includes(String(l));return!(typeof t.started!="boolean"||![1,2,3].includes(t.castleTier??0)||!n(t.player.yaw)||!c(t.player.motion)||!o(t.player.cooldown)||!a(t.player.coins)||!a(t.player.bows)||!a(t.kills)||!a(t.spent)||![t.elapsed,t.kills,t.spent,t.waveTimer,t.finalRowsSpawned].every(o)||!Number.isSafeInteger(t.finalRowsSpawned)||t.finalRowsSpawned>e.rules.finalRows||t.finaleTime<-1||t.nextId<=Math.max(0,...r)||!Array.isArray(t.tablePickupTimers)||t.tablePickupTimers.length!==2||!t.tablePickupTimers.every(o)||!t.events.every(l=>typeof l=="string")||!t.triggeredLanes.every(a)||t.gates.some((l,h)=>!l||!o(l.hp)||l.hp>e.gates[h].maxHp||typeof l.active!="boolean"||typeof l.open!="boolean"||!o(l.hitTime))||t.soldiers.some(l=>!n(l.yaw)||!c(l.motion)||!o(l.entrance)||!Number.isSafeInteger(l.slot)||l.tower!==null&&(l.slot<0||l.slot>=4))||t.enemies.some(l=>!n(l.yaw)||!c(l.motion)||![l.hp,l.reservedDamage,l.cooldown,l.distance,l.deathTime].every(o))||t.enemies.some(l=>l.special!==void 0&&(!l.special||![l.special.age,l.special.nextHeal,l.special.nextSummon,l.special.summons].every(o)||!Number.isSafeInteger(l.special.summons)||l.special.summons>4||!["idle","warning","active","recovery","shield"].includes(l.special.phase)))||t.shots.some(l=>!a(l.target)||![l.damage,l.speed,l.splash].every(o)||![1,2,3].includes(l.tier))||t.shots.some(l=>l.origin!==void 0&&(!l.origin||!n(l.origin.x)||!n(l.origin.z)))||t.shots.some(l=>l.guardian!==void 0&&typeof l.guardian!="boolean")||t.loot.some(l=>!i(l.origin)||!["coin","bow"].includes(l.kind)||!a(l.amount)||![null,0,1].includes(l.table)||!o(l.age)||l.flight!==null&&!o(l.flight))||t.scheduled.some(l=>!l||!n(l.remaining)||!e.routes.some(h=>h.id===l.route)||!e.enemies.some(h=>h.id===l.enemy))||t.activeLanes.some(l=>!l||![l.id,l.count].every(a)||![l.interval,l.delay].every(o)||typeof l.once!="boolean"||!e.routes.some(h=>h.id===l.path)||!e.enemies.some(h=>h.id===l.enemy)))}var Ar=s=>/^[a-zA-Z0-9][a-zA-Z0-9:._-]{0,99}$/.test(s);function Wd(s,e){if(!s.levels?.length)throw Error("The story requires finite missions");return{version:1,contentId:s.id,completed:[],mastery:[],storySeen:[],imported:!1,wins:0,settings:{musicMuted:!1,reducedMotion:!1,effectsMuted:!1},checkpoint:null,lastInterstitialAt:e,lastInterstitialWins:0,interstitial:null}}function Vm(s,e,t){let n=s.journey,i=n.checkpoint,r=i.state,o=r.level;if(r.phase==="victory"&&!i.winRecorded){if(!Wo(e,r)||r.castleHp<=0)throw Error("Mission is not genuinely complete");if(i.winRecorded=!0,i.practice)return;if(r.challenge){let h=Si(r.challenge);s.wallet.some(d=>d.source===h)||t.grant(s,h,"crowns",_r(r.challenge)),n.wins++;return}let a=n.mastery.find(h=>h.level===o.id),c=No(e,r,i.continued).filter(h=>h.met).length,l=a?.stars??0;a||t.grant(s,"mission:"+o.id+":first","crowns",40+5*o.id),o.id%10===0&&!s.wallet.some(h=>h.source==="chapter:"+o.id/10)&&t.grant(s,"chapter:"+o.id/10,"gems",20);for(let h=l+1;h<=c;h++)t.grant(s,"mission:"+o.id+":star:"+h,"crowns",10);a?a.stars=Math.max(a.stars,c):n.mastery.push({level:o.id,stars:c}),n.completed.includes(o.id)||n.completed.push(o.id),n.completed.sort((h,d)=>h-d),n.wins++}if(r.phase==="defeat"&&!i.lossRecorded){if(r.castleHp>0)throw Error("Barracks are not defeated");i.lossRecorded=!0,i.practice||(s.lives.count=Math.max(0,s.lives.count-1))}}function Gc(s,e){let t=s.journey;return!!t&&t.checkpoint?.state.phase==="victory"&&!t.checkpoint.practice&&t.wins-t.lastInterstitialWins>=3&&e-t.lastInterstitialAt>=18e4&&!s.purchases.some(n=>n.product==="remove-ads"&&n.status==="approved")&&!s.ads.some(n=>n.status==="presenting")&&t.interstitial?.status!=="presenting"}function jd(s,e,t,n,i){if(e.kind==="initialize"){s.journey??=Wd(t,n);return}let r=s.journey;if(!r||r.contentId!==t.id)throw Error("Journey content is incompatible");switch(e.kind){case"import":{if(r.imported||r.completed.length||r.checkpoint)throw Error("Import is available only before beginning a journey");if(!Tr(e.state,t)||!e.state.level||e.state.challenge)throw Error("Previous preview save is incompatible");r.imported=!0,r.completed=[...e.state.level.completed].sort((o,a)=>o-a),r.checkpoint={attempt:"imported-preview",state:structuredClone(e.state),continued:!1,lossRecorded:e.state.phase==="defeat",winRecorded:e.state.phase==="victory",practice:!1};break}case"start":case"start-challenge":{let o=e.kind==="start-challenge"?e.challenge:void 0,a=e.kind==="start"?e.level:e.challenge.mission;if(o&&(!gs(o,t)||r.completed.length<10||o.day!==Hi(n)))throw Error("Challenge is locked or the local day changed. Reopen the board.");if(!Ar(e.attempt)||!t.levels?.some(l=>l.id===a)||!o&&a>r.completed.length+1)throw Error("Mission is locked");if(r.checkpoint&&["ready","playing"].includes(r.checkpoint.state.phase)&&!e.replace)throw Error("Confirm replacing the current mission first");if(s.lives.count===0&&!e.practice)throw Error("Rest for free, or choose practice");if(r.interstitial?.status==="presenting"||s.ads.some(l=>l.status==="presenting"))throw Error("Finish the simulator first");for(let l of s.ads)l.placement==="continue"&&l.status==="completed"&&!l.consumed&&(l.consumed=!0,s.continueCredits=Math.max(0,s.continueCredits-1));let c=Un(t,a,r.completed,{version:1,...ws(s.village)});o&&(c.challenge={...o}),r.checkpoint={attempt:e.attempt,state:c,continued:!1,lossRecorded:!1,winRecorded:!1,practice:e.practice??!1};break}case"checkpoint":{let o=r.checkpoint;if(!o||o.attempt!==e.attempt)throw Error("Mission attempt has changed");if(!Tr(e.state,t)||e.state.level?.id!==o.state.level?.id)throw Error("Invalid mission checkpoint");let a=t.levels.find(c=>c.id===e.state.level.id);if(!Sd(a,o.state.level?.tasks,e.state.level?.tasks,t.id))throw Error("Task locations cannot change during an attempt");if(!Dd(o.state.benefits,e.state.benefits))throw Error("Battle benefits cannot change during an attempt");if(!Ad(o.state.challenge,e.state.challenge))throw Error("Challenge cannot change during an attempt");if(!fd(o.state.mastery,e.state.mastery))throw Error("Mastery rules cannot change during an attempt");if(!Ud(o.state.actions,e.state.actions))throw Error("Observed actions cannot move backwards");if(["victory","defeat"].includes(o.state.phase)&&e.state.phase!==o.state.phase)throw Error("Completed attempt requires explicit retry or continue");if(e.state.elapsed<o.state.elapsed)throw Error("Checkpoint clock went backwards");o.state=structuredClone(e.state),o.state.level.completed=[...r.completed],Vm(s,t,i),s.tutorial??={version:1,learned:[]};for(let c of Fc(o.state))s.tutorial.learned.includes(c)||s.tutorial.learned.push(c);o.state.level.completed=[...r.completed];break}case"abandon":{let o=r.checkpoint;if(!Ar(e.attempt)||!o||o.attempt!==e.attempt)throw Error("Mission attempt has changed");if(!["ready","playing"].includes(o.state.phase))throw Error("Only an active mission can be left");if(r.interstitial?.status==="presenting"||s.ads.some(a=>a.status==="presenting"))throw Error("Finish the simulator first");r.checkpoint=null;break}case"continue":{let o=r.checkpoint;if(!o||o.attempt!==e.attempt||o.state.phase!=="defeat"||o.continued)throw Error("This attempt cannot continue again");if(o.practice)throw Error("Practice offers a free fresh retry");if(e.payment==="life"){if(!s.lives.count)throw Error("No lives available");s.lives.count--}else if(e.payment==="gems")i.spend(s,"gems",5);else{let a=s.ads.find(c=>c.opportunity==="continue:"+o.attempt&&c.status==="completed"&&!c.consumed);if(!a||!s.continueCredits)throw Error("Complete this attempt\u2019s optional simulator first");a.consumed=!0,s.continueCredits--}o.continued=!0,o.state.phase="playing",o.state.castleHp=t.rules.castleHp*.5;break}case"story":{if(!zo(e.id))throw Error("Unknown story page");if(Ed(e.id)&&!vs(s))throw Error("Finish or leave the active mission before reading this page.");if(!xs(s,t,e.id,e.context,n))throw Error("Story page is locked");r.storySeen.includes(e.id)||r.storySeen.push(e.id);break}case"settings":{if(e.tapOnly!==void 0&&typeof e.tapOnly!="boolean")throw Error("Invalid riding control preference");let o=e.tapOnly??r.settings.tapOnly;r.settings={musicMuted:e.musicMuted,reducedMotion:e.reducedMotion,effectsMuted:e.effectsMuted??r.settings.effectsMuted??!1,...o===void 0?{}:{tapOnly:o}};break}case"new-journey":{let o=Wd(t,n);o.mastery=r.mastery,o.settings=r.settings,o.imported=!0,s.journey=o;for(let a of s.ads)a.status==="presenting"&&(a.status="interrupted");break}case"interstitial-begin":if(!Ar(e.id)||!Gc(s,n))throw Error("Automatic simulator is not eligible");r.lastInterstitialAt=n,r.lastInterstitialWins=r.wins,r.interstitial={id:e.id,status:"presenting"};break;case"interstitial-end":r.interstitial?.status==="presenting"&&(r.interstitial.status=e.interrupted?"interrupted":"dismissed");break}}function Xo(s,e){if(!s||typeof s!="object")return!1;let t=s,n=i=>typeof i=="number"&&Number.isSafeInteger(i)&&i>=0;if(t.version!==1||typeof t.contentId!="string"||!Array.isArray(t.completed)||!t.completed.every((i,r)=>i===r+1)||!Array.isArray(t.mastery)||t.mastery.some(i=>!i||!n(i.level)||i.level<1||!n(i.stars)||i.stars<1||i.stars>3)||new Set(t.mastery.map(i=>i.level)).size!==t.mastery.length||!Array.isArray(t.storySeen)||t.storySeen.some(i=>!zo(i))||typeof t.imported!="boolean"||!n(t.wins)||!n(t.lastInterstitialAt)||!n(t.lastInterstitialWins)||t.lastInterstitialWins>t.wins||typeof t.settings?.musicMuted!="boolean"||typeof t.settings.reducedMotion!="boolean"||t.interstitial!==null&&(!t.interstitial||!Ar(t.interstitial.id)||!["presenting","dismissed","interrupted"].includes(t.interstitial.status))||t.settings.effectsMuted!==void 0&&typeof t.settings.effectsMuted!="boolean"||t.settings.tapOnly!==void 0&&typeof t.settings.tapOnly!="boolean")return!1;if(t.checkpoint!==null){let i=t.checkpoint;if(!i||!Ar(i.attempt)||!i.state||typeof i.state!="object"||!["continued","lossRecorded","winRecorded","practice"].every(r=>typeof i[r]=="boolean")||e&&(!Tr(i.state,e)||!i.state.level||(i.state.challenge?t.completed.length<10:i.state.level.id>t.completed.length+1)))return!1}return!(e&&(t.contentId!==e.id||t.completed.length>(e.levels?.length??0)||t.mastery.some(i=>i.level>(e.levels?.length??0))))}var Wi={"remove-ads":{name:"Remove Ads",kind:"permanent",gems:0,crowns:0,refillLivesTo:0},"starter-pouch":{name:"Starter pouch",kind:"permanent",gems:100,crowns:200,refillLivesTo:0},"gems-small":{name:"80 Gems",kind:"consumable",gems:80,crowns:0,refillLivesTo:0},"crowns-small":{name:"300 Crowns",kind:"consumable",gems:0,crowns:300,refillLivesTo:0},"lives-refill":{name:"Refill lives",kind:"consumable",gems:0,crowns:0,refillLivesTo:5}};for(let s of Object.values(Wi))Object.freeze(s);Object.freeze(Wi);var Wm=1,gn=Object.freeze(Object.fromEntries(Object.entries(Wi).map(([s,e])=>[s,Object.freeze({...e})])));function Xd(s){if(!Object.hasOwn(gn,s))throw Error("Unknown simulated product");return{schema:1,catalogVersion:Wm,...gn[s]}}function jm(s){if(!Object.hasOwn(Wi,s))throw Error("Unknown legacy simulated product");return{schema:1,catalogVersion:1,...Wi[s]}}function Hc(s,e){if(!s||typeof s!="object"||!Object.hasOwn(Wi,e))return!1;let t=s,n=Wi[e];return t.schema===1&&Number.isSafeInteger(t.catalogVersion)&&t.catalogVersion>0&&typeof t.name=="string"&&t.name.trim().length>0&&t.name.length<=80&&t.kind===n.kind&&t.refillLivesTo===n.refillLivesTo&&[t.gems,t.crowns].every(i=>Number.isSafeInteger(i)&&i>=0&&i<=1e6)}function yn(s){if(s.offer===void 0)return jm(s.product);if(!Hc(s.offer,s.product))throw Error("Invalid saved test offer");return{...s.offer}}function Er(s,e){return s==="remove-ads"?"Remove automatic between-mission simulations. Optional rewarded simulations remain available.":e.refillLivesTo?"Refill lives to "+e.refillLivesTo+". Free rest is also available.":e.gems+" Gems and "+e.crowns+" Crowns. "+(e.kind==="permanent"?"One-time grant.":"Repeatable consumable.")}var As=900*1e3,jc=5e3,Ko=3,Yo=/^[a-zA-Z0-9][a-zA-Z0-9:._-]{0,159}$/;function Cr(s){if(!Yo.test(s))throw Error("Invalid transaction identity")}function $t(s){return Number.isSafeInteger(s)&&s>=0}function Xc(s){if(!$t(s))throw Error("Invalid local clock");return{schema:1,revision:0,time:s,lives:{count:5,anchor:s},wallet:[{id:"welcome",currency:"gems",source:"earned",granted:20,remaining:20}],purchases:[],ads:[],continueCredits:0,commands:[]}}function Fn(s,e){return s.wallet.filter(t=>t.currency===e).reduce((t,n)=>t+n.remaining,0)}function Rr(s,e){return s.purchases.some(t=>t.product===e&&t.status==="approved")}function Wc(s){return Array.isArray(s)?"["+s.map(Wc).join(",")+"]":s!==null&&typeof s=="object"?"{"+Object.entries(s).sort(([e],[t])=>e.localeCompare(t)).map(([e,t])=>JSON.stringify(e)+":"+Wc(t)).join(",")+"}":JSON.stringify(s)}function qo(s,e,t,n){n&&s.wallet.push({id:e+":"+t,source:e,currency:t,granted:n,remaining:n})}function Vc(s,e,t){if(!$t(t)||t<1||!["gems","crowns"].includes(e)||Fn(s,e)<t)throw Error("Insufficient or invalid resources");let n=t;for(let i of s.wallet){if(i.currency!==e)continue;let r=Math.min(i.remaining,n);if(i.remaining-=r,n-=r,!n)break}}function Xm(s,e){let t=Math.floor((e-s.lives.anchor)/As);s.lives.count<5&&t>0&&(s.lives.count=Math.min(5,s.lives.count+t),s.lives.anchor+=t*As),s.lives.count===5&&(s.lives.anchor=e)}function qc(s,e,t,n,i){if(Cr(e),!$t(n))throw Error("Invalid local clock");let r=Wc(t),o=s.commands.find(l=>l.id===e)??(s.checkpointReceipt?.id===e?s.checkpointReceipt:void 0);if(o){if(o.payload!==r)throw Error("Transaction identity reused with different command");return structuredClone(s)}let a=structuredClone(s),c=Math.max(n,a.time);for(let l of a.purchases)l.offer??=yn(l);switch(Xm(a,c),t.kind){case"village-initialize":a.village??={version:1,ranks:Ho()};break;case"village-upgrade":{if(!Object.hasOwn(En,t.improvement))throw Error("Unknown village improvement");let l=a.village??={version:1,ranks:Ho()},h=l.ranks[t.improvement];if(h!==t.expectedRank)throw Error("This improvement changed. Check its new rank before buying.");let d=En[t.improvement].costs[h];if(d===void 0)throw Error("This improvement is fully upgraded");Vc(a,"crowns",d),l.ranks[t.improvement]++;break}case"purchase-request":{Cr(t.request);let l=gn[t.product];if(!Object.hasOwn(gn,t.product))throw Error("Unknown simulated product");let h=a.purchases.find(d=>d.id===t.request);if(h){if(h.product!==t.product)throw Error("Purchase identity reused");break}if(l.kind==="permanent"&&a.purchases.some(d=>d.product===t.product&&["pending","approved"].includes(d.status)))throw Error("Already owned or pending");if(t.product==="lives-refill"&&a.lives.count===5)throw Error("Lives already full");a.purchases.push({id:t.request,product:t.product,status:"pending",createdAt:c,offer:Xd(t.product)});break}case"purchase-resolve":{let l=a.purchases.find(d=>d.id===t.request);if(!l)throw Error("Unknown purchase");if(l.status===t.outcome)break;if(l.status!=="pending")throw Error("Purchase already resolved");let h=yn(l);if(t.outcome==="approved"&&h.refillLivesTo&&a.lives.count===h.refillLivesTo)throw Error("Lives already full; cancel the pending refill");l.status=t.outcome,t.outcome==="approved"&&(qo(a,"purchase:"+l.id,"gems",h.gems),qo(a,"purchase:"+l.id,"crowns",h.crowns),h.refillLivesTo&&(a.lives={count:h.refillLivesTo,anchor:c}));break}case"purchase-refund":{let l=a.purchases.find(h=>h.id===t.request);if(!l)throw Error("Unknown purchase");if(l.status==="refunded")break;if(l.status!=="approved")throw Error("Only approved purchases can be refunded");l.status="refunded",l.refund={gemsRevoked:0,crownsRevoked:0,gemsAlreadySpent:0,crownsAlreadySpent:0};for(let h of a.wallet)h.source==="purchase:"+l.id&&(h.currency==="gems"?(l.refund.gemsRevoked+=h.remaining,l.refund.gemsAlreadySpent+=h.granted-h.remaining):(l.refund.crownsRevoked+=h.remaining,l.refund.crownsAlreadySpent+=h.granted-h.remaining),h.remaining=0);break}case"restore":break;case"spend":{Vc(a,t.currency,t.amount);break}case"lose-life":{if(Cr(t.attempt),a.commands.some(l=>{let h=JSON.parse(l.payload);return!!h&&typeof h=="object"&&"kind"in h&&h.kind==="lose-life"&&"attempt"in h&&h.attempt===t.attempt}))break;a.lives.count=Math.max(0,a.lives.count-1);break}case"free-rest":a.lives={count:5,anchor:c};break;case"ad-begin":{Cr(t.presentation),Cr(t.opportunity);let l=a.ads.find(u=>u.id===t.presentation);if(l){if(l.opportunity!==t.opportunity||l.placement!==t.placement)throw Error("Ad identity reused");break}if(a.ads.some(u=>u.status==="presenting")||a.journey?.interstitial?.status==="presenting")throw Error("Another simulation is open");if(t.placement==="continue"&&(!a.journey?.checkpoint||a.journey.checkpoint.state.phase!=="defeat"||a.journey.checkpoint.continued||t.opportunity!=="continue:"+a.journey.checkpoint.attempt))throw Error("Continue opportunity is not available");if(a.journey&&t.placement==="crowns"&&(!a.journey.checkpoint||a.journey.checkpoint.state.phase!=="victory"||a.journey.checkpoint.practice||t.opportunity!=="bonus:"+a.journey.checkpoint.attempt))throw Error("Mission bonus is not available");if(a.ads.some(u=>u.opportunity===t.opportunity&&u.status==="completed"))throw Error("Opportunity already rewarded");if(t.placement==="life"&&a.lives.count===5)throw Error("Lives already full");let h=Math.floor(c/864e5);if(a.ads.filter(u=>u.status==="completed"&&u.placement===t.placement&&Math.floor(u.startedAt/864e5)===h).length>=Ko)throw Error("Daily local reward limit reached");a.ads.push({id:t.presentation,opportunity:t.opportunity,placement:t.placement,status:"presenting",startedAt:c});break}case"ad-finish":{let l=a.ads.find(h=>h.id===t.presentation);if(!l)throw Error("Unknown ad simulation");if(l.status===t.outcome)break;if(l.status!=="presenting")throw Error("Simulation already ended");if(t.outcome==="completed"&&c-l.startedAt<jc)throw Error("Simulation countdown is not complete");l.status=t.outcome,t.outcome==="completed"&&(l.placement==="crowns"&&qo(a,"ad:"+l.id,"crowns",20),l.placement==="life"&&(a.lives.count=Math.min(5,a.lives.count+1)),l.placement==="continue"&&a.continueCredits++);break}case"recover-interrupted-ad":for(let l of a.ads)l.status==="presenting"&&(l.status="interrupted");a.journey?.interstitial?.status==="presenting"&&(a.journey.interstitial.status="interrupted");break;case"journey":if(!i)throw Error("Campaign content is required");jd(a,t.action,i,c,{grant:qo,spend:Vc});break;case"refresh":break}if(a.time=c,a.revision++,t.kind==="journey"&&t.action.kind==="checkpoint"?a.checkpointReceipt={id:e,payload:r}:a.commands.push({id:e,payload:r}),!Yc(a))throw Error("Invalid local transaction result");return a}function Yc(s){if(!s||typeof s!="object")return!1;let e=s;if(e.schema!==1||!$t(e.revision)||!$t(e.time)||!e.lives||!$t(e.lives.count)||e.lives.count>5||!$t(e.lives.anchor)||e.lives.anchor>e.time||!$t(e.continueCredits)||!Array.isArray(e.wallet)||!Array.isArray(e.purchases)||!Array.isArray(e.ads)||!Array.isArray(e.commands)||e.journey!==void 0&&!Xo(e.journey)||e.village!==void 0&&(!e.village||e.village.version!==1||!kc(e.village.ranks))||e.tutorial!==void 0&&!Fd(e.tutorial)||e.checkpointReceipt!==void 0&&(!Yo.test(e.checkpointReceipt.id)||typeof e.checkpointReceipt.payload!="string"))return!1;let t=i=>i.every(r=>r&&typeof r.id=="string"&&Yo.test(r.id))&&new Set(i.map(r=>r.id)).size===i.length;if(![e.wallet,e.purchases,e.ads,e.commands].every(t)||e.wallet.some(i=>!["gems","crowns"].includes(i.currency)||typeof i.source!="string"||!$t(i.granted)||!$t(i.remaining)||i.remaining>i.granted)||e.purchases.some(i=>!Object.hasOwn(gn,i.product)||!["pending","approved","cancelled","declined","refunded"].includes(i.status)||!$t(i.createdAt)||i.createdAt>e.time)||e.purchases.some(i=>i.offer!==void 0&&!Hc(i.offer,i.product))||e.purchases.some(i=>i.status==="refunded"?!i.refund||![i.refund.gemsRevoked,i.refund.crownsRevoked,i.refund.gemsAlreadySpent,i.refund.crownsAlreadySpent].every($t):i.refund!==void 0)||e.ads.some(i=>!Yo.test(i.opportunity)||!["life","crowns","continue","preview"].includes(i.placement)||!["presenting","completed","skipped","cancelled","unavailable","error","interrupted"].includes(i.status)||!$t(i.startedAt)||i.startedAt>e.time)||e.ads.filter(i=>i.status==="presenting").length>1||e.ads.some(i=>i.consumed!==void 0&&typeof i.consumed!="boolean"))return!1;let n=e.ads.filter(i=>i.status==="completed").map(i=>i.opportunity);if(new Set(n).size!==n.length||e.commands.some(i=>typeof i.payload!="string"))return!1;try{for(let i of e.commands)JSON.parse(i.payload)}catch{return!1}return["gems","crowns"].every(i=>$t(Fn(e,i)))}function Jo(s,e,t){let n=Math.max(t,s.time),i=Math.floor(n/864e5),r=s.ads.filter(o=>o.status==="completed"&&o.placement===e&&Math.floor(o.startedAt/864e5)===i).length;return{day:i,used:r,limit:Ko,remaining:Math.max(0,Ko-r)}}function Es(s,e,t,n){let i=Jo(s,e,n),r=Math.max(n,s.time),o=s.journey?.checkpoint,a=Math.min(5,s.lives.count+Math.max(0,Math.floor((r-s.lives.anchor)/As))),c="";return s.ads.some(l=>l.status==="presenting")||s.journey?.interstitial?.status==="presenting"?c="Another simulator is open. Finish it first.":e==="continue"&&(!o||o.state.phase!=="defeat"||o.continued||t!=="continue:"+o.attempt)?c="A continue is not available for this attempt.":s.journey&&e==="crowns"&&(!o||o.state.phase!=="victory"||o.practice||t!=="bonus:"+o.attempt)?c="This mission has no available bonus.":s.ads.some(l=>l.opportunity===t&&l.status==="completed")?c="This offer was already used.":e==="life"&&a===5?c="Lives are full (5/5).":i.remaining||(c="Daily limit used ("+i.limit+"/"+i.limit+"). Resets at midnight UTC."),{...i,allowed:!c,reason:c}}function qd(s,e,t=6){let n=Math.max(1,Math.floor(t)),i=Math.max(1,Math.ceil(s.purchases.length/n)),r=Math.max(0,Math.min(i-1,Number.isFinite(e)?Math.floor(e):0)),o=s.purchases.map((a,c)=>({purchase:a,number:c+1})).reverse();return{page:r,pages:i,total:s.purchases.length,entries:o.slice(r*n,(r+1)*n)}}var qm={now:()=>Date.now(),hidden:()=>document.hidden,id:on,every:(s,e)=>setInterval(s,e),cancelEvery:s=>clearInterval(s)},Zo=class{constructor(e,t,n=qm){this.session=e;this.presentation=t;this.environment=n}session;presentation;environment;mode="local-test";current;timer;disposed=!1;automatic;recovering;get active(){return this.current}async recoverInterrupted(){if(this.disposed)return!1;if(this.recovering)return await this.recovering,!1;let t=(async()=>{let n=this.automatic?.closeTask;if(this.automatic?.pending&&n&&await n,this.disposed||!this.session.account.ads.some(r=>r.status==="presenting")&&this.session.account.journey?.interstitial?.status!=="presenting")return!1;let i=this.automatic;return i&&(i.interrupted=!0,this.presentation.interrupted(()=>this.retryAutomatic(i))),await this.session.execute({kind:"recover-interrupted-ad"}),this.automatic===i&&(this.automatic=void 0),!this.disposed})();this.recovering=t;try{return await t}finally{this.recovering===t&&(this.recovering=void 0)}}showInterstitial(e,t){if(this.disposed)return;if(!Gc(this.session.account,this.environment.now())){e();return}let n;this.presentation.task(async()=>{let i=this.environment.id();if(await this.session.journey({kind:"interstitial-begin",id:i}),this.disposed)return;n={id:i,pending:!1,closed:!1,interrupted:!1,onInterrupted:t},this.automatic=n,this.presentation.pauseAudio();let r=async()=>{let o=n;if(!o||this.automatic!==o||o.pending||o.closed||o.interrupted||this.disposed)return;o.pending=!0;let a=this.presentation.task(async()=>{await this.session.journey({kind:"interstitial-end"})});o.closeTask=a;let c=await a;o.pending=!1,!(this.automatic!==o||!c||this.disposed)&&(o.closed=!0,this.automatic=void 0,e())};this.environment.hidden()||this.presentation.interstitial(r)}).then(async()=>{this.disposed||!n||this.automatic!==n||!this.environment.hidden()||await this.retryAutomatic(n)})}async retryAutomatic(e){if(this.disposed||this.automatic!==e||e.closed)return;let t=!1;await this.presentation.task(async()=>{t=await this.recoverInterrupted()})&&t&&!this.disposed&&e.onInterrupted()}showRewarded(e,t,n){if(this.disposed)return;let i=Es(this.session.account,e,t,this.environment.now());if(!i.allowed){this.presentation.message(i.reason);return}this.presentation.task(async()=>{let r=Es(this.session.account,e,t,this.environment.now());if(!r.allowed){this.presentation.message(r.reason);return}let o=this.environment.id();try{await this.session.execute({kind:"ad-begin",presentation:o,opportunity:t,placement:e})}catch(p){let v=Es(this.session.account,e,t,this.environment.now());if(!v.allowed){this.presentation.message(v.reason);return}throw p}if(this.disposed)return;this.presentation.pauseAudio();let a=this.session.account.ads.find(p=>p.id===o).startedAt,c=!1,l=!1,h=()=>{c=!0,this.stopTimer(),this.presentation.interrupted(()=>u("interrupted"))},d={id:o,after:n,interrupt:()=>{this.current===d&&(h(),l||u("interrupted"))}},u=async p=>{if(this.current!==d||l)return;this.environment.hidden()&&!c&&h(),c&&(p="interrupted"),l=!0;let v=await this.presentation.task(async()=>{await this.session.execute({kind:"ad-finish",presentation:o,outcome:p})});l=!1,!(this.current!==d||!v)&&(this.clear(),n())};this.current=d;let f=this.presentation.rewarded(e,{finish:u});this.timer=this.environment.every(()=>{if(this.current!==d)return;if(c){this.stopTimer();return}let p=Math.max(0,Math.ceil((jc-(this.environment.now()-a))/1e3));f.update(p)},200)}).then(()=>{this.environment.hidden()&&this.current?.interrupt()})}interrupt(){this.current?.interrupt()}stopTimer(){this.timer!==void 0&&this.environment.cancelEvery(this.timer),this.timer=void 0}clear(){this.stopTimer(),this.current=void 0}dispose(){this.disposed||(this.disposed=!0,this.automatic=void 0,this.clear())}};var $o=class{constructor(e,t,n,i){this.shell=e;this.pause=t;this.billing=n;this.testControls=i}shell;pause;billing;testControls;task(e){return this.shell.task(e)}message(e){this.shell.message(e)}pauseAudio(){this.pause()}offer(e,t,n){let i=gn[e],r=Er(e,i);this.shell.screen(i.name+" \xB7 TEST",r+`

This creates a local test request. Nothing can be charged. You choose approve, decline or cancel next.`,[{label:"Create test request",run:()=>this.shell.task(async()=>{t(await this.billing.request(e))}).then(()=>{})},{label:"Back",run:n}],n)}purchase(e,t,n){let i=yn(e);this.shell.screen("Approve a test purchase?",i.name+`
SIMULATED \xB7 NO CHARGE

`+Er(e.product,i)+`

Pending requests keep these benefits after reload. Approval saves the receipt and benefit together.`,[...["approved","declined","cancelled"].map(r=>({label:r==="approved"?"Simulate approval":r==="declined"?"Simulate decline":"Cancel request",run:()=>this.shell.task(async()=>{await this.testControls.resolveTest(e.id,r),t()}).then(()=>{})})),{label:"Keep pending",run:n}],n)}rewarded(e,t){this.shell.screen("Ad simulation",`LOCAL TEST \xB7 NO ADVERTISER

`+(e==="preview"?"Preview only \u2014 no reward.":e==="life"?"Complete for one life.":e==="crowns"?"Complete for 20 Crowns.":"Complete for one continue on this attempt.")+`
Skipping, cancelling or leaving the tab grants nothing.`,[{label:"Skip",run:()=>t.finish("skipped")},{label:"Cancel",run:()=>t.finish("cancelled")},{label:"Unavailable test",run:()=>t.finish("unavailable")},{label:"Error test",run:()=>t.finish("error")}]);let n=this.shell.addButton({label:"Finish simulation",disabled:!0,run:()=>t.finish("completed")});return{update:i=>{n.disabled=i>0,n.querySelector("span").textContent=i?"Finish in "+i+"s":"Finish simulation"}}}interrupted(e){this.shell.screen("Ad interrupted",`LOCAL TEST \xB7 NO ADVERTISER

This simulation was interrupted. Save the interruption to return. Retrying this save cannot grant a reward.`,[{label:"Retry saving interruption",run:e}])}interstitial(e){this.shell.screen("Ad simulation",`LOCAL TEST \xB7 NO ADVERTISER

This is where a between-mission ad would appear. Remove Ads turns off these automatic breaks. Optional reward videos remain your choice.`,[{label:"Close simulation",run:e}])}};var Uf=0,Rh=1,Ff=2;var uo=1,Za=2,ar=3,qn=0,Kt=1,nn=2,os=0,lr=1,Ph=2,Ih=3,Lh=4,Bf=5;var as=100,zf=101,Gf=102,Hf=103,Vf=104,Wf=200,jf=201,Xf=202,qf=203,Nh=204,Dh=205,Yf=206,Kf=207,Jf=208,Zf=209,$f=210,Qf=211,ep=212,tp=213,np=214,Aa=0,Ea=1,Ca=2,Vs=3,Ra=4,Pa=5,Ia=6,La=7,Oh=0,ip=1,sp=2,Sn=0,kh=1,Uh=2,Fh=3,Bh=4,zh=5,Gh=6,Hh=7,xh="attached",rp="detached",Vh=300,ls=301,cr=302,$a=303,Qa=304,Ni=1e3,xn=1001,Ws=1002,yt=1003,el=1004;var cs=1005;var Mt=1006,hr=1007;var wn=1008;var sn=1009,Wh=1010,jh=1011,ur=1012,tl=1013,Nn=1014,un=1015,Dn=1016,nl=1017,il=1018,hs=1020,Xh=35902,qh=35899,Yh=1021,Kh=1022,Mn=1023,oi=1026,gi=1027,sl=1028,rl=1029,ki=1030,ol=1031;var al=1033,fo=33776,po=33777,mo=33778,go=33779,ll=35840,cl=35841,hl=35842,ul=35843,dl=36196,fl=37492,pl=37496,ml=37488,gl=37489,yo=37490,yl=37491,vl=37808,xl=37809,bl=37810,_l=37811,Sl=37812,wl=37813,Ml=37814,Tl=37815,Al=37816,El=37817,Cl=37818,Rl=37819,Pl=37820,Il=37821,Ll=36492,Nl=36494,Dl=36495,Ol=36283,kl=36284,vo=36285,Ul=36286,Fl=2200,Bl=2201,op=2202,$i=2300,Qi=2301,Ma=2302,bh=2303,Ki=2400,Ji=2401,Gr=2402,zl=2500,ap=2501,Jh=0,xo=1,dr=2,lp=3200;var Gl=0,cp=1,yi="",ut="srgb",Xt="srgb-linear",Hr="linear",Ze="srgb";var Ta=7680;var hp=519,up=512,dp=513,fp=514,Zh=515,pp=516,mp=517,$h=518,Qh=519,eu=35044,tu=35048;var nu="300 es",bn=2e3,js=2001;function Ym(s){for(let e=s.length-1;e>=0;--e)if(s[e]>=65535)return!0;return!1}function Km(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function Xs(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function gp(){let s=Xs("canvas");return s.style.display="block",s}var Yd={},qs=null;function Vr(...s){let e="THREE."+s.shift();qs?qs("log",e,...s):console.log(e,...s)}function yp(s){let e=s[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=s[1];t&&t.isStackTrace?s[0]+=" "+t.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function we(...s){s=yp(s);let e="THREE."+s.shift();if(qs)qs("warn",e,...s);else{let t=s[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...s)}}function Le(...s){s=yp(s);let e="THREE."+s.shift();if(qs)qs("error",e,...s);else{let t=s[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...s)}}function Zi(...s){let e=s.join(" ");e in Yd||(Yd[e]=!0,we(...s))}function vp(s,e,t){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(e,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var xp={[Aa]:Aa,[Ca]:Ia,[Ra]:Ra,[Vs]:Pa,[Ea]:Ea,[Ia]:Ca,[La]:La,[Pa]:Vs},In=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let i=n[e];if(i!==void 0){let r=i.indexOf(t);r!==-1&&i.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let i=n.slice(0);for(let r=0,o=i.length;r<o;r++)i[r].call(this,e);e.target=null}}},Ft=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Kd=1234567,Br=Math.PI/180,es=180/Math.PI;function Yn(){let s=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ft[s&255]+Ft[s>>8&255]+Ft[s>>16&255]+Ft[s>>24&255]+"-"+Ft[e&255]+Ft[e>>8&255]+"-"+Ft[e>>16&15|64]+Ft[e>>24&255]+"-"+Ft[t&63|128]+Ft[t>>8&255]+"-"+Ft[t>>16&255]+Ft[t>>24&255]+Ft[n&255]+Ft[n>>8&255]+Ft[n>>16&255]+Ft[n>>24&255]).toLowerCase()}function je(s,e,t){return Math.max(e,Math.min(t,s))}function iu(s,e){return(s%e+e)%e}function Jm(s,e,t,n,i){return n+(s-e)*(i-n)/(t-e)}function Zm(s,e,t){return s!==e?(t-s)/(e-s):0}function zr(s,e,t){return(1-t)*s+t*e}function $m(s,e,t,n){return zr(s,e,1-Math.exp(-t*n))}function Qm(s,e=1){return e-Math.abs(iu(s,e*2)-e)}function eg(s,e,t){return s<=e?0:s>=t?1:(s=(s-e)/(t-e),s*s*(3-2*s))}function tg(s,e,t){return s<=e?0:s>=t?1:(s=(s-e)/(t-e),s*s*s*(s*(s*6-15)+10))}function ng(s,e){return s+Math.floor(Math.random()*(e-s+1))}function ig(s,e){return s+Math.random()*(e-s)}function sg(s){return s*(.5-Math.random())}function rg(s){s!==void 0&&(Kd=s);let e=Kd+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function og(s){return s*Br}function ag(s){return s*es}function lg(s){return s>0&&Number.isInteger(s)&&2**Math.round(Math.log2(s))===s}function cg(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function su(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function hg(s,e,t,n,i){let r=Math.cos,o=Math.sin,a=r(t/2),c=o(t/2),l=r((e+n)/2),h=o((e+n)/2),d=r((e-n)/2),u=o((e-n)/2),f=r((n-e)/2),p=o((n-e)/2);switch(i){case"XYX":s.set(a*h,c*d,c*u,a*l);break;case"YZY":s.set(c*u,a*h,c*d,a*l);break;case"ZXZ":s.set(c*d,c*u,a*h,a*l);break;case"XZX":s.set(a*h,c*p,c*f,a*l);break;case"YXY":s.set(c*f,a*h,c*p,a*l);break;case"ZYZ":s.set(c*p,c*f,a*h,a*l);break;default:we("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function Hl(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function ru(s,e){if(e.constructor===Float32Array)return s;let t=Hl(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/t,-1)}function ou(s,e){if(e.constructor===Float32Array)return s;let t=Hl(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*t)}var Vl={DEG2RAD:Br,RAD2DEG:es,generateUUID:Yn,clamp:je,euclideanModulo:iu,mapLinear:Jm,inverseLerp:Zm,lerp:zr,damp:$m,pingpong:Qm,smoothstep:eg,smootherstep:tg,randInt:ng,randFloat:ig,randFloatSpread:sg,seededRandom:rg,degToRad:og,radToDeg:ag,isPowerOfTwo:lg,ceilPowerOfTwo:cg,floorPowerOfTwo:su,setQuaternionFromProperEuler:hg,normalize:ou,denormalize:ru},Be=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=je(this.x,e.x,t.x),this.y=je(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=je(this.x,e,t),this.y=je(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(je(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(je(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),i=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*i+e.x,this.y=r*i+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},lt=class{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,r,o,a){let c=n[i+0],l=n[i+1],h=n[i+2],d=n[i+3],u=r[o+0],f=r[o+1],p=r[o+2],v=r[o+3];if(d!==v||c!==u||l!==f||h!==p){let m=c*u+l*f+h*p+d*v;m<0&&(u=-u,f=-f,p=-p,v=-v,m=-m);let g=1-a;if(m<.9995){let S=Math.acos(m),M=Math.sin(S);g=Math.sin(g*S)/M,a=Math.sin(a*S)/M,c=c*g+u*a,l=l*g+f*a,h=h*g+p*a,d=d*g+v*a}else{c=c*g+u*a,l=l*g+f*a,h=h*g+p*a,d=d*g+v*a;let S=1/Math.sqrt(c*c+l*l+h*h+d*d);c*=S,l*=S,h*=S,d*=S}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=d}static multiplyQuaternionsFlat(e,t,n,i,r,o){let a=n[i],c=n[i+1],l=n[i+2],h=n[i+3],d=r[o],u=r[o+1],f=r[o+2],p=r[o+3];return e[t]=a*p+h*d+c*f-l*u,e[t+1]=c*p+h*u+l*d-a*f,e[t+2]=l*p+h*f+a*u-c*d,e[t+3]=h*p-a*d-c*u-l*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,i=e._y,r=e._z,o=e._order,a=Math.cos,c=Math.sin,l=a(n/2),h=a(i/2),d=a(r/2),u=c(n/2),f=c(i/2),p=c(r/2);switch(o){case"XYZ":this._x=u*h*d+l*f*p,this._y=l*f*d-u*h*p,this._z=l*h*p+u*f*d,this._w=l*h*d-u*f*p;break;case"YXZ":this._x=u*h*d+l*f*p,this._y=l*f*d-u*h*p,this._z=l*h*p-u*f*d,this._w=l*h*d+u*f*p;break;case"ZXY":this._x=u*h*d-l*f*p,this._y=l*f*d+u*h*p,this._z=l*h*p+u*f*d,this._w=l*h*d-u*f*p;break;case"ZYX":this._x=u*h*d-l*f*p,this._y=l*f*d+u*h*p,this._z=l*h*p-u*f*d,this._w=l*h*d+u*f*p;break;case"YZX":this._x=u*h*d+l*f*p,this._y=l*f*d+u*h*p,this._z=l*h*p-u*f*d,this._w=l*h*d-u*f*p;break;case"XZY":this._x=u*h*d-l*f*p,this._y=l*f*d-u*h*p,this._z=l*h*p+u*f*d,this._w=l*h*d+u*f*p;break;default:we("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],i=t[4],r=t[8],o=t[1],a=t[5],c=t[9],l=t[2],h=t[6],d=t[10],u=n+a+d;if(u>0){let f=.5/Math.sqrt(u+1);this._w=.25/f,this._x=(h-c)*f,this._y=(r-l)*f,this._z=(o-i)*f}else if(n>a&&n>d){let f=2*Math.sqrt(1+n-a-d);this._w=(h-c)/f,this._x=.25*f,this._y=(i+o)/f,this._z=(r+l)/f}else if(a>d){let f=2*Math.sqrt(1+a-n-d);this._w=(r-l)/f,this._x=(i+o)/f,this._y=.25*f,this._z=(c+h)/f}else{let f=2*Math.sqrt(1+d-n-a);this._w=(o-i)/f,this._x=(r+l)/f,this._y=(c+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(je(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,i=e._y,r=e._z,o=e._w,a=t._x,c=t._y,l=t._z,h=t._w;return this._x=n*h+o*a+i*l-r*c,this._y=i*h+o*c+r*a-n*l,this._z=r*h+o*l+n*c-i*a,this._w=o*h-n*a-i*c-r*l,this._onChangeCallback(),this}slerp(e,t){let n=e._x,i=e._y,r=e._z,o=e._w,a=this.dot(e);a<0&&(n=-n,i=-i,r=-r,o=-o,a=-a);let c=1-t;if(a<.9995){let l=Math.acos(a),h=Math.sin(l);c=Math.sin(c*l)/h,t=Math.sin(t*l)/h,this._x=this._x*c+n*t,this._y=this._y*c+i*t,this._z=this._z*c+r*t,this._w=this._w*c+o*t,this._onChangeCallback()}else this._x=this._x*c+n*t,this._y=this._y*c+i*t,this._z=this._z*c+r*t,this._w=this._w*c+o*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(e),i*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},O=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Jd.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Jd.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*i,this.y=r[1]*t+r[4]*n+r[7]*i,this.z=r[2]*t+r[5]*n+r[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*i+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*i+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*i+r[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,i=this.z,r=e.x,o=e.y,a=e.z,c=e.w,l=2*(o*i-a*n),h=2*(a*t-r*i),d=2*(r*n-o*t);return this.x=t+c*l+o*d-a*h,this.y=n+c*h+a*l-r*d,this.z=i+c*d+r*h-o*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*i,this.y=r[1]*t+r[5]*n+r[9]*i,this.z=r[2]*t+r[6]*n+r[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=je(this.x,e.x,t.x),this.y=je(this.y,e.y,t.y),this.z=je(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=je(this.x,e,t),this.y=je(this.y,e,t),this.z=je(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(je(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,i=e.y,r=e.z,o=t.x,a=t.y,c=t.z;return this.x=i*c-r*a,this.y=r*o-n*c,this.z=n*a-i*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Kc.copy(this).projectOnVector(e),this.sub(Kc)}reflect(e){return this.sub(Kc.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(je(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Kc=new O,Jd=new lt,Ne=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,i,r,o,a,c,l){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,o,a,c,l)}set(e,t,n,i,r,o,a,c,l){let h=this.elements;return h[0]=e,h[1]=i,h[2]=a,h[3]=t,h[4]=r,h[5]=c,h[6]=n,h[7]=o,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],h=n[4],d=n[7],u=n[2],f=n[5],p=n[8],v=i[0],m=i[3],g=i[6],S=i[1],M=i[4],w=i[7],E=i[2],A=i[5],y=i[8];return r[0]=o*v+a*S+c*E,r[3]=o*m+a*M+c*A,r[6]=o*g+a*w+c*y,r[1]=l*v+h*S+d*E,r[4]=l*m+h*M+d*A,r[7]=l*g+h*w+d*y,r[2]=u*v+f*S+p*E,r[5]=u*m+f*M+p*A,r[8]=u*g+f*w+p*y,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8];return t*o*h-t*a*l-n*r*h+n*a*c+i*r*l-i*o*c}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8],d=h*o-a*l,u=a*c-h*r,f=l*r-o*c,p=t*d+n*u+i*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/p;return e[0]=d*v,e[1]=(i*l-h*n)*v,e[2]=(a*n-i*o)*v,e[3]=u*v,e[4]=(h*t-i*c)*v,e[5]=(i*r-a*t)*v,e[6]=f*v,e[7]=(n*c-l*t)*v,e[8]=(o*t-n*r)*v,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,r,o,a){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+e,-i*l,i*c,-i*(-l*o+c*a)+a+t,0,0,1),this}scale(e,t){return Zi("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Jc.makeScale(e,t)),this}rotate(e){return Zi("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Jc.makeRotation(-e)),this}translate(e,t){return Zi("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Jc.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Jc=new Ne,Zd=new Ne().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),$d=new Ne().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function ug(){let s={enabled:!0,workingColorSpace:Xt,spaces:{},convert:function(i,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===Ze&&(i.r=ri(i.r),i.g=ri(i.g),i.b=ri(i.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===Ze&&(i.r=Hs(i.r),i.g=Hs(i.g),i.b=Hs(i.b))),i},workingToColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},colorSpaceToWorking:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===yi?Hr:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,o){return i.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[Xt]:{primaries:e,whitePoint:n,transfer:Hr,toXYZ:Zd,fromXYZ:$d,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:ut},outputColorSpaceConfig:{drawingBufferColorSpace:ut}},[ut]:{primaries:e,whitePoint:n,transfer:Ze,toXYZ:Zd,fromXYZ:$d,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:ut}}}),s}var Ve=ug();function ri(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Hs(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var Cs,Na=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Cs===void 0&&(Cs=Xs("canvas")),Cs.width=e.width,Cs.height=e.height;let i=Cs.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),n=Cs}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Xs("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let i=n.getImageData(0,0,e.width,e.height),r=i.data;for(let o=0;o<r.length;o++)r[o]=ri(r[o]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(ri(t[n]/255)*255):t[n]=ri(t[n]);return{data:t,width:e.width,height:e.height}}else return we("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},dg=0,Ys=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:dg++}),this.uuid=Yn(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let o=0,a=i.length;o<a;o++)i[o].isDataTexture?r.push(Zc(i[o].image)):r.push(Zc(i[o]))}else r=Zc(i);n.url=r}return t||(e.images[this.uuid]=n),n}};function Zc(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?Na.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(we("Texture: Unable to serialize Texture."),{})}var fg=0,$c=new O,mt=class s extends In{constructor(e=s.DEFAULT_IMAGE,t=s.DEFAULT_MAPPING,n=xn,i=xn,r=Mt,o=wn,a=Mn,c=sn,l=s.DEFAULT_ANISOTROPY,h=yi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:fg++}),this.uuid=Yn(),this.name="",this.source=new Ys(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new Be(0,0),this.repeat=new Be(1,1),this.center=new Be(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ne,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize($c).x}get height(){return this.source.getSize($c).y}get depth(){return this.source.getSize($c).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){we(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){we(`Texture.setValues(): property '${t}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Vh)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Ni:e.x=e.x-Math.floor(e.x);break;case xn:e.x=e.x<0?0:1;break;case Ws:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Ni:e.y=e.y-Math.floor(e.y);break;case xn:e.y=e.y<0?0:1;break;case Ws:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};mt.DEFAULT_IMAGE=null;mt.DEFAULT_MAPPING=Vh;mt.DEFAULT_ANISOTROPY=1;var et=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,i=1){this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*i+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*i+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*i+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*i+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,i,r,c=e.elements,l=c[0],h=c[4],d=c[8],u=c[1],f=c[5],p=c[9],v=c[2],m=c[6],g=c[10];if(Math.abs(h-u)<.01&&Math.abs(d-v)<.01&&Math.abs(p-m)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+v)<.1&&Math.abs(p+m)<.1&&Math.abs(l+f+g-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let M=(l+1)/2,w=(f+1)/2,E=(g+1)/2,A=(h+u)/4,y=(d+v)/4,_=(p+m)/4;return M>w&&M>E?M<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(M),i=A/n,r=y/n):w>E?w<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(w),n=A/i,r=_/i):E<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(E),n=y/r,i=_/r),this.set(n,i,r,t),this}let S=Math.sqrt((m-p)*(m-p)+(d-v)*(d-v)+(u-h)*(u-h));return Math.abs(S)<.001&&(S=1),this.x=(m-p)/S,this.y=(d-v)/S,this.z=(u-h)/S,this.w=Math.acos((l+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=je(this.x,e.x,t.x),this.y=je(this.y,e.y,t.y),this.z=je(this.z,e.z,t.z),this.w=je(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=je(this.x,e,t),this.y=je(this.y,e,t),this.z=je(this.z,e,t),this.w=je(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(je(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Da=class extends In{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Mt,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new et(0,0,e,t),this.scissorTest=!1,this.viewport=new et(0,0,e,t),this.textures=[];let i=n.count;for(let r=0;r<i;r++)this.textures[r]=new mt({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:Mt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=e,this.textures[i].image.height=t,this.textures[i].image.depth=n,this.textures[i].isData3DTexture!==!0&&(this.textures[i].isArrayTexture=this.textures[i].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let i=Object.assign({},e.textures[t].image);this.textures[t].source=new Ys(i)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},hn=class extends Da{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Wr=class extends mt{constructor(e=null,t=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=yt,this.minFilter=yt,this.wrapR=xn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Oa=class extends mt{constructor(e=null,t=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=yt,this.minFilter=yt,this.wrapR=xn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var Ee=class s{static{this.prototype.isMatrix4=!0}constructor(e,t,n,i,r,o,a,c,l,h,d,u,f,p,v,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,o,a,c,l,h,d,u,f,p,v,m)}set(e,t,n,i,r,o,a,c,l,h,d,u,f,p,v,m){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=i,g[1]=r,g[5]=o,g[9]=a,g[13]=c,g[2]=l,g[6]=h,g[10]=d,g[14]=u,g[3]=f,g[7]=p,g[11]=v,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new s().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,i=1/Rs.setFromMatrixColumn(e,0).length(),r=1/Rs.setFromMatrixColumn(e,1).length(),o=1/Rs.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,i=e.y,r=e.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(i),l=Math.sin(i),h=Math.cos(r),d=Math.sin(r);if(e.order==="XYZ"){let u=o*h,f=o*d,p=a*h,v=a*d;t[0]=c*h,t[4]=-c*d,t[8]=l,t[1]=f+p*l,t[5]=u-v*l,t[9]=-a*c,t[2]=v-u*l,t[6]=p+f*l,t[10]=o*c}else if(e.order==="YXZ"){let u=c*h,f=c*d,p=l*h,v=l*d;t[0]=u+v*a,t[4]=p*a-f,t[8]=o*l,t[1]=o*d,t[5]=o*h,t[9]=-a,t[2]=f*a-p,t[6]=v+u*a,t[10]=o*c}else if(e.order==="ZXY"){let u=c*h,f=c*d,p=l*h,v=l*d;t[0]=u-v*a,t[4]=-o*d,t[8]=p+f*a,t[1]=f+p*a,t[5]=o*h,t[9]=v-u*a,t[2]=-o*l,t[6]=a,t[10]=o*c}else if(e.order==="ZYX"){let u=o*h,f=o*d,p=a*h,v=a*d;t[0]=c*h,t[4]=p*l-f,t[8]=u*l+v,t[1]=c*d,t[5]=v*l+u,t[9]=f*l-p,t[2]=-l,t[6]=a*c,t[10]=o*c}else if(e.order==="YZX"){let u=o*c,f=o*l,p=a*c,v=a*l;t[0]=c*h,t[4]=v-u*d,t[8]=p*d+f,t[1]=d,t[5]=o*h,t[9]=-a*h,t[2]=-l*h,t[6]=f*d+p,t[10]=u-v*d}else if(e.order==="XZY"){let u=o*c,f=o*l,p=a*c,v=a*l;t[0]=c*h,t[4]=-d,t[8]=l*h,t[1]=u*d+v,t[5]=o*h,t[9]=f*d-p,t[2]=p*d-f,t[6]=a*h,t[10]=v*d+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(pg,e,mg)}lookAt(e,t,n){let i=this.elements;return an.subVectors(e,t),an.lengthSq()===0&&(an.z=1),an.normalize(),Ai.crossVectors(n,an),Ai.lengthSq()===0&&(Math.abs(n.z)===1?an.x+=1e-4:an.z+=1e-4,an.normalize(),Ai.crossVectors(n,an)),Ai.normalize(),Qo.crossVectors(an,Ai),i[0]=Ai.x,i[4]=Qo.x,i[8]=an.x,i[1]=Ai.y,i[5]=Qo.y,i[9]=an.y,i[2]=Ai.z,i[6]=Qo.z,i[10]=an.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],h=n[1],d=n[5],u=n[9],f=n[13],p=n[2],v=n[6],m=n[10],g=n[14],S=n[3],M=n[7],w=n[11],E=n[15],A=i[0],y=i[4],_=i[8],N=i[12],C=i[1],L=i[5],B=i[9],z=i[13],P=i[2],V=i[6],Y=i[10],H=i[14],te=i[3],j=i[7],$=i[11],Q=i[15];return r[0]=o*A+a*C+c*P+l*te,r[4]=o*y+a*L+c*V+l*j,r[8]=o*_+a*B+c*Y+l*$,r[12]=o*N+a*z+c*H+l*Q,r[1]=h*A+d*C+u*P+f*te,r[5]=h*y+d*L+u*V+f*j,r[9]=h*_+d*B+u*Y+f*$,r[13]=h*N+d*z+u*H+f*Q,r[2]=p*A+v*C+m*P+g*te,r[6]=p*y+v*L+m*V+g*j,r[10]=p*_+v*B+m*Y+g*$,r[14]=p*N+v*z+m*H+g*Q,r[3]=S*A+M*C+w*P+E*te,r[7]=S*y+M*L+w*V+E*j,r[11]=S*_+M*B+w*Y+E*$,r[15]=S*N+M*z+w*H+E*Q,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],i=e[8],r=e[12],o=e[1],a=e[5],c=e[9],l=e[13],h=e[2],d=e[6],u=e[10],f=e[14],p=e[3],v=e[7],m=e[11],g=e[15],S=c*f-l*u,M=a*f-l*d,w=a*u-c*d,E=o*f-l*h,A=o*u-c*h,y=o*d-a*h;return t*(v*S-m*M+g*w)-n*(p*S-m*E+g*A)+i*(p*M-v*E+g*y)-r*(p*w-v*A+m*y)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],i=e[8],r=e[1],o=e[5],a=e[9],c=e[2],l=e[6],h=e[10];return t*(o*h-a*l)-n*(r*h-a*c)+i*(r*l-o*c)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let i=this.elements;return e.isVector3?(i[12]=e.x,i[13]=e.y,i[14]=e.z):(i[12]=e,i[13]=t,i[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8],d=e[9],u=e[10],f=e[11],p=e[12],v=e[13],m=e[14],g=e[15],S=t*a-n*o,M=t*c-i*o,w=t*l-r*o,E=n*c-i*a,A=n*l-r*a,y=i*l-r*c,_=h*v-d*p,N=h*m-u*p,C=h*g-f*p,L=d*m-u*v,B=d*g-f*v,z=u*g-f*m,P=S*z-M*B+w*L+E*C-A*N+y*_;if(P===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let V=1/P;return e[0]=(a*z-c*B+l*L)*V,e[1]=(i*B-n*z-r*L)*V,e[2]=(v*y-m*A+g*E)*V,e[3]=(u*A-d*y-f*E)*V,e[4]=(c*C-o*z-l*N)*V,e[5]=(t*z-i*C+r*N)*V,e[6]=(m*w-p*y-g*M)*V,e[7]=(h*y-u*w+f*M)*V,e[8]=(o*B-a*C+l*_)*V,e[9]=(n*C-t*B-r*_)*V,e[10]=(p*A-v*w+g*S)*V,e[11]=(d*w-h*A-f*S)*V,e[12]=(a*N-o*L-c*_)*V,e[13]=(t*L-n*N+i*_)*V,e[14]=(v*M-p*E-m*S)*V,e[15]=(h*E-d*M+u*S)*V,this}scale(e){let t=this.elements,n=e.x,i=e.y,r=e.z;return t[0]*=n,t[4]*=i,t[8]*=r,t[1]*=n,t[5]*=i,t[9]*=r,t[2]*=n,t[6]*=i,t[10]*=r,t[3]*=n,t[7]*=i,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),i=Math.sin(t),r=1-n,o=e.x,a=e.y,c=e.z,l=r*o,h=r*a;return this.set(l*o+n,l*a-i*c,l*c+i*a,0,l*a+i*c,h*a+n,h*c-i*o,0,l*c-i*a,h*c+i*o,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,r,o){return this.set(1,n,r,0,e,1,o,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){let i=this.elements,r=t._x,o=t._y,a=t._z,c=t._w,l=r+r,h=o+o,d=a+a,u=r*l,f=r*h,p=r*d,v=o*h,m=o*d,g=a*d,S=c*l,M=c*h,w=c*d,E=n.x,A=n.y,y=n.z;return i[0]=(1-(v+g))*E,i[1]=(f+w)*E,i[2]=(p-M)*E,i[3]=0,i[4]=(f-w)*A,i[5]=(1-(u+g))*A,i[6]=(m+S)*A,i[7]=0,i[8]=(p+M)*y,i[9]=(m-S)*y,i[10]=(1-(u+v))*y,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){let i=this.elements;e.x=i[12],e.y=i[13],e.z=i[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let o=Rs.set(i[0],i[1],i[2]).length(),a=Rs.set(i[4],i[5],i[6]).length(),c=Rs.set(i[8],i[9],i[10]).length();r<0&&(o=-o),Cn.copy(this);let l=1/o,h=1/a,d=1/c;return Cn.elements[0]*=l,Cn.elements[1]*=l,Cn.elements[2]*=l,Cn.elements[4]*=h,Cn.elements[5]*=h,Cn.elements[6]*=h,Cn.elements[8]*=d,Cn.elements[9]*=d,Cn.elements[10]*=d,t.setFromRotationMatrix(Cn),n.x=o,n.y=a,n.z=c,this}makePerspective(e,t,n,i,r,o,a=bn,c=!1){let l=this.elements,h=2*r/(t-e),d=2*r/(n-i),u=(t+e)/(t-e),f=(n+i)/(n-i),p,v;if(c)p=r/(o-r),v=o*r/(o-r);else if(a===bn)p=-(o+r)/(o-r),v=-2*o*r/(o-r);else if(a===js)p=-o/(o-r),v=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=d,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=v,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,i,r,o,a=bn,c=!1){let l=this.elements,h=2/(t-e),d=2/(n-i),u=-(t+e)/(t-e),f=-(n+i)/(n-i),p,v;if(c)p=1/(o-r),v=o/(o-r);else if(a===bn)p=-2/(o-r),v=-(o+r)/(o-r);else if(a===js)p=-1/(o-r),v=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=0,l[12]=u,l[1]=0,l[5]=d,l[9]=0,l[13]=f,l[2]=0,l[6]=0,l[10]=p,l[14]=v,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Rs=new O,Cn=new Ee,pg=new O(0,0,0),mg=new O(1,1,1),Ai=new O,Qo=new O,an=new O,Qd=new Ee,ef=new lt,ai=class s{constructor(e=0,t=0,n=0,i=s.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let i=e.elements,r=i[0],o=i[4],a=i[8],c=i[1],l=i[5],h=i[9],d=i[2],u=i[6],f=i[10];switch(t){case"XYZ":this._y=Math.asin(je(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(u,l),this._z=0);break;case"YXZ":this._x=Math.asin(-je(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(je(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,f),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-je(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,f),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(je(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-je(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(u,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:we("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Qd.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Qd,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return ef.setFromEuler(this),this.setFromQuaternion(ef,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};ai.DEFAULT_ORDER="XYZ";var Ks=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},gg=0,tf=new O,Ps=new lt,Qn=new Ee,ea=new O,Pr=new O,yg=new O,vg=new lt,nf=new O(1,0,0),sf=new O(0,1,0),rf=new O(0,0,1),of={type:"added"},xg={type:"removed"},Is={type:"childadded",child:null},Qc={type:"childremoved",child:null},dt=class s extends In{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:gg++}),this.uuid=Yn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let e=new O,t=new ai,n=new lt,i=new O(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Ee},normalMatrix:{value:new Ne}}),this.matrix=new Ee,this.matrixWorld=new Ee,this.matrixAutoUpdate=s.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=s.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ks,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Ps.setFromAxisAngle(e,t),this.quaternion.multiply(Ps),this}rotateOnWorldAxis(e,t){return Ps.setFromAxisAngle(e,t),this.quaternion.premultiply(Ps),this}rotateX(e){return this.rotateOnAxis(nf,e)}rotateY(e){return this.rotateOnAxis(sf,e)}rotateZ(e){return this.rotateOnAxis(rf,e)}translateOnAxis(e,t){return tf.copy(e).applyQuaternion(this.quaternion),this.position.add(tf.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(nf,e)}translateY(e){return this.translateOnAxis(sf,e)}translateZ(e){return this.translateOnAxis(rf,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Qn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?ea.copy(e):ea.set(e,t,n);let i=this.parent;this.updateWorldMatrix(!0,!1),Pr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Qn.lookAt(Pr,ea,this.up):Qn.lookAt(ea,Pr,this.up),this.quaternion.setFromRotationMatrix(Qn),i&&(Qn.extractRotation(i.matrixWorld),Ps.setFromRotationMatrix(Qn),this.quaternion.premultiply(Ps.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Le("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(of),Is.child=e,this.dispatchEvent(Is),Is.child=null):Le("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(xg),Qc.child=e,this.dispatchEvent(Qc),Qc.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Qn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Qn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Qn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(of),Is.child=e,this.dispatchEvent(Is),Is.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let i=this.children;for(let r=0,o=i.length;r<o;r++)i[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Pr,e,yg),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Pr,vg,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,i=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*i,r[13]+=n-r[1]*t-r[5]*n-r[9]*i,r[14]+=i-r[2]*t-r[6]*n-r[10]*i}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,i.name=this.name,i.castShadow=this.castShadow,i.receiveShadow=this.receiveShadow,i.visible=this.visible,i.frustumCulled=this.frustumCulled,i.renderOrder=this.renderOrder,i.static=this.static,i.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.pivot!==null&&(i.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(i.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(i.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(a=>({...a})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(e),i.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let d=c[l];r(e.shapes,d)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(e.materials,this.material[c]));i.material=a}else i.material=r(e.materials,this.material);if(this.children.length>0){i.children=[];for(let a=0;a<this.children.length;a++)i.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];i.animations.push(r(e.animations,c))}}if(t){let a=o(e.geometries),c=o(e.materials),l=o(e.textures),h=o(e.images),d=o(e.shapes),u=o(e.skeletons),f=o(e.animations),p=o(e.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),u.length>0&&(n.skeletons=u),f.length>0&&(n.animations=f),p.length>0&&(n.nodes=p)}return n.object=i,n;function o(a){let c=[];for(let l in a){let h=a[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let i=e.children[n];this.add(i.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};dt.DEFAULT_UP=new O(0,1,0);dt.DEFAULT_MATRIX_AUTO_UPDATE=!0;dt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var gt=class extends dt{constructor(){super(),this.isGroup=!0,this.type="Group"}},bg={type:"move"},Js=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new gt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new gt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new O,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new O),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new gt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new O,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new O,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let i=null,r=null,o=null,a=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){o=!0;for(let v of e.hand.values()){let m=t.getJointPose(v,n),g=this._getHandJoint(l,v);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}let h=l.joints["index-finger-tip"],d=l.joints["thumb-tip"],u=h.position.distanceTo(d.position),f=.02,p=.005;l.inputState.pinching&&u>f+p?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&u<=f-p&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:e,target:this})));a!==null&&(i=t.getPose(e.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(a.matrix.fromArray(i.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,i.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(i.linearVelocity)):a.hasLinearVelocity=!1,i.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(i.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(bg)))}return a!==null&&(a.visible=i!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new gt;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},bp={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ei={h:0,s:0,l:0},ta={h:0,s:0,l:0};function eh(s,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?s+(e-s)*6*t:t<1/2?e:t<2/3?s+(e-s)*6*(2/3-t):s}var Ae=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=ut){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ve.colorSpaceToWorking(this,t),this}setRGB(e,t,n,i=Ve.workingColorSpace){return this.r=e,this.g=t,this.b=n,Ve.colorSpaceToWorking(this,i),this}setHSL(e,t,n,i=Ve.workingColorSpace){if(e=iu(e,1),t=je(t,0,1),n=je(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=eh(o,r,e+1/3),this.g=eh(o,r,e),this.b=eh(o,r,e-1/3)}return Ve.colorSpaceToWorking(this,i),this}setStyle(e,t=ut){function n(r){r!==void 0&&parseFloat(r)<1&&we("Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=i[1],a=i[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:we("Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=i[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);we("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=ut){let n=bp[e.toLowerCase()];return n!==void 0?this.setHex(n,t):we("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ri(e.r),this.g=ri(e.g),this.b=ri(e.b),this}copyLinearToSRGB(e){return this.r=Hs(e.r),this.g=Hs(e.g),this.b=Hs(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=ut){return Ve.workingToColorSpace(Bt.copy(this),e),Math.round(je(Bt.r*255,0,255))*65536+Math.round(je(Bt.g*255,0,255))*256+Math.round(je(Bt.b*255,0,255))}getHexString(e=ut){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ve.workingColorSpace){Ve.workingToColorSpace(Bt.copy(this),t);let n=Bt.r,i=Bt.g,r=Bt.b,o=Math.max(n,i,r),a=Math.min(n,i,r),c,l,h=(a+o)/2;if(a===o)c=0,l=0;else{let d=o-a;switch(l=h<=.5?d/(o+a):d/(2-o-a),o){case n:c=(i-r)/d+(i<r?6:0);break;case i:c=(r-n)/d+2;break;case r:c=(n-i)/d+4;break}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=Ve.workingColorSpace){return Ve.workingToColorSpace(Bt.copy(this),t),e.r=Bt.r,e.g=Bt.g,e.b=Bt.b,e}getStyle(e=ut){Ve.workingToColorSpace(Bt.copy(this),e);let t=Bt.r,n=Bt.g,i=Bt.b;return e!==ut?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(Ei),this.setHSL(Ei.h+e,Ei.s+t,Ei.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Ei),e.getHSL(ta);let n=zr(Ei.h,ta.h,t),i=zr(Ei.s,ta.s,t),r=zr(Ei.l,ta.l,t);return this.setHSL(n,i,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,i=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*i,this.g=r[1]*t+r[4]*n+r[7]*i,this.b=r[2]*t+r[5]*n+r[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Bt=new Ae;Ae.NAMES=bp;var jr=class extends dt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ai,this.environmentIntensity=1,this.environmentRotation=new ai,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Rn=new O,ei=new O,th=new O,ti=new O,Ls=new O,Ns=new O,af=new O,nh=new O,ih=new O,sh=new O,rh=new et,oh=new et,ah=new et,Li=class s{constructor(e=new O,t=new O,n=new O){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,i){i.subVectors(n,t),Rn.subVectors(e,t),i.cross(Rn);let r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(e,t,n,i,r){Rn.subVectors(i,t),ei.subVectors(n,t),th.subVectors(e,t);let o=Rn.dot(Rn),a=Rn.dot(ei),c=Rn.dot(th),l=ei.dot(ei),h=ei.dot(th),d=o*l-a*a;if(d===0)return r.set(0,0,0),null;let u=1/d,f=(l*c-a*h)*u,p=(o*h-a*c)*u;return r.set(1-f-p,p,f)}static containsPoint(e,t,n,i){return this.getBarycoord(e,t,n,i,ti)===null?!1:ti.x>=0&&ti.y>=0&&ti.x+ti.y<=1}static getInterpolation(e,t,n,i,r,o,a,c){return this.getBarycoord(e,t,n,i,ti)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,ti.x),c.addScaledVector(o,ti.y),c.addScaledVector(a,ti.z),c)}static getInterpolatedAttribute(e,t,n,i,r,o){return rh.setScalar(0),oh.setScalar(0),ah.setScalar(0),rh.fromBufferAttribute(e,t),oh.fromBufferAttribute(e,n),ah.fromBufferAttribute(e,i),o.setScalar(0),o.addScaledVector(rh,r.x),o.addScaledVector(oh,r.y),o.addScaledVector(ah,r.z),o}static isFrontFacing(e,t,n,i){return Rn.subVectors(n,t),ei.subVectors(e,t),Rn.cross(ei).dot(i)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,i){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,n,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Rn.subVectors(this.c,this.b),ei.subVectors(this.a,this.b),Rn.cross(ei).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return s.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return s.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,i,r){return s.getInterpolation(e,this.a,this.b,this.c,t,n,i,r)}containsPoint(e){return s.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return s.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,i=this.b,r=this.c,o,a;Ls.subVectors(i,n),Ns.subVectors(r,n),nh.subVectors(e,n);let c=Ls.dot(nh),l=Ns.dot(nh);if(c<=0&&l<=0)return t.copy(n);ih.subVectors(e,i);let h=Ls.dot(ih),d=Ns.dot(ih);if(h>=0&&d<=h)return t.copy(i);let u=c*d-h*l;if(u<=0&&c>=0&&h<=0&&c-h>0)return o=c/(c-h),t.copy(n).addScaledVector(Ls,o);sh.subVectors(e,r);let f=Ls.dot(sh),p=Ns.dot(sh);if(p>=0&&f<=p)return t.copy(r);let v=f*l-c*p;if(v<=0&&l>=0&&p<=0)return a=l/(l-p),t.copy(n).addScaledVector(Ns,a);let m=h*p-f*d;if(m<=0&&d-h>=0&&f-p>=0)return af.subVectors(r,i),a=(d-h)/(d-h+(f-p)),t.copy(i).addScaledVector(af,a);let g=1/(m+v+u);return o=v*g,a=u*g,t.copy(n).addScaledVector(Ls,o).addScaledVector(Ns,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},qt=class{constructor(e=new O(1/0,1/0,1/0),t=new O(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Pn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Pn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Pn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,Pn):Pn.fromBufferAttribute(r,o),Pn.applyMatrix4(e.matrixWorld),this.expandByPoint(Pn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),na.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),na.copy(n.boundingBox)),na.applyMatrix4(e.matrixWorld),this.union(na)}let i=e.children;for(let r=0,o=i.length;r<o;r++)this.expandByObject(i[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Pn),Pn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Ir),ia.subVectors(this.max,Ir),Ds.subVectors(e.a,Ir),Os.subVectors(e.b,Ir),ks.subVectors(e.c,Ir),Ci.subVectors(Os,Ds),Ri.subVectors(ks,Os),ji.subVectors(Ds,ks);let t=[0,-Ci.z,Ci.y,0,-Ri.z,Ri.y,0,-ji.z,ji.y,Ci.z,0,-Ci.x,Ri.z,0,-Ri.x,ji.z,0,-ji.x,-Ci.y,Ci.x,0,-Ri.y,Ri.x,0,-ji.y,ji.x,0];return!lh(t,Ds,Os,ks,ia)||(t=[1,0,0,0,1,0,0,0,1],!lh(t,Ds,Os,ks,ia))?!1:(sa.crossVectors(Ci,Ri),t=[sa.x,sa.y,sa.z],lh(t,Ds,Os,ks,ia))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Pn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Pn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(ni[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ni[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ni[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ni[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ni[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ni[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ni[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ni[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ni),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},ni=[new O,new O,new O,new O,new O,new O,new O,new O],Pn=new O,na=new qt,Ds=new O,Os=new O,ks=new O,Ci=new O,Ri=new O,ji=new O,Ir=new O,ia=new O,sa=new O,Xi=new O;function lh(s,e,t,n,i){for(let r=0,o=s.length-3;r<=o;r+=3){Xi.fromArray(s,r);let a=i.x*Math.abs(Xi.x)+i.y*Math.abs(Xi.y)+i.z*Math.abs(Xi.z),c=e.dot(Xi),l=t.dot(Xi),h=n.dot(Xi);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}var bt=new O,ra=new Be,_g=0,Ot=class extends In{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:_g++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=eu,this.updateRanges=[],this.gpuType=un,this.version=0,this._normalizationScale=e!==void 0?Hl(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)ra.fromBufferAttribute(this,t),ra.applyMatrix3(e),this.setXY(t,ra.x,ra.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)bt.fromBufferAttribute(this,t),bt.applyMatrix3(e),this.setXYZ(t,bt.x,bt.y,bt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)bt.fromBufferAttribute(this,t),bt.applyMatrix4(e),this.setXYZ(t,bt.x,bt.y,bt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)bt.fromBufferAttribute(this,t),bt.applyNormalMatrix(e),this.setXYZ(t,bt.x,bt.y,bt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)bt.fromBufferAttribute(this,t),bt.transformDirection(e),this.setXYZ(t,bt.x,bt.y,bt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):ru(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):ou(e,this.array)}};var Xr=class extends Ot{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var qr=class extends Ot{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var jt=class extends Ot{constructor(e,t,n){super(new Float32Array(e),t,n)}},Sg=new qt,Lr=new O,ch=new O,zt=class{constructor(e=new O,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):Sg.setFromPoints(e).getCenter(n);let i=0;for(let r=0,o=e.length;r<o;r++)i=Math.max(i,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Lr.subVectors(e,this.center);let t=Lr.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),i=(n-this.radius)*.5;this.center.addScaledVector(Lr,i/n),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(ch.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Lr.copy(e.center).add(ch)),this.expandByPoint(Lr.copy(e.center).sub(ch))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},wg=0,vn=new Ee,hh=new dt,Us=new O,ln=new qt,Nr=new qt,Pt=new O,Qt=class s extends In{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:wg++}),this.uuid=Yn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Ym(e)?qr:Xr)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Ne().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(e),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return vn.makeRotationFromQuaternion(e),this.applyMatrix4(vn),this}rotateX(e){return vn.makeRotationX(e),this.applyMatrix4(vn),this}rotateY(e){return vn.makeRotationY(e),this.applyMatrix4(vn),this}rotateZ(e){return vn.makeRotationZ(e),this.applyMatrix4(vn),this}translate(e,t,n){return vn.makeTranslation(e,t,n),this.applyMatrix4(vn),this}scale(e,t,n){return vn.makeScale(e,t,n),this.applyMatrix4(vn),this}lookAt(e){return hh.lookAt(e),hh.updateMatrix(),this.applyMatrix4(hh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Us).negate(),this.translate(Us.x,Us.y,Us.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let i=0,r=e.length;i<r;i++){let o=e[i];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new jt(n,3))}else{let n=Math.min(e.length,t.count);for(let i=0;i<n;i++){let r=e[i];t.setXYZ(i,r.x,r.y,r.z||0)}e.length>t.count&&we("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new qt);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Le("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new O(-1/0,-1/0,-1/0),new O(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,i=t.length;n<i;n++){let r=t[n];ln.setFromBufferAttribute(r),this.morphTargetsRelative?(Pt.addVectors(this.boundingBox.min,ln.min),this.boundingBox.expandByPoint(Pt),Pt.addVectors(this.boundingBox.max,ln.max),this.boundingBox.expandByPoint(Pt)):(this.boundingBox.expandByPoint(ln.min),this.boundingBox.expandByPoint(ln.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Le('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new zt);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Le("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new O,1/0);return}if(e){let n=this.boundingSphere.center;if(ln.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];Nr.setFromBufferAttribute(a),this.morphTargetsRelative?(Pt.addVectors(ln.min,Nr.min),ln.expandByPoint(Pt),Pt.addVectors(ln.max,Nr.max),ln.expandByPoint(Pt)):(ln.expandByPoint(Nr.min),ln.expandByPoint(Nr.max))}ln.getCenter(n);let i=0;for(let r=0,o=e.count;r<o;r++)Pt.fromBufferAttribute(e,r),i=Math.max(i,n.distanceToSquared(Pt));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)Pt.fromBufferAttribute(a,l),c&&(Us.fromBufferAttribute(e,l),Pt.add(Us)),i=Math.max(i,n.distanceToSquared(Pt))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&Le('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Le("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,i=t.normal,r=t.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new Ot(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));let a=[],c=[],l=new Uint8Array(n.count);for(let N=0;N<n.count;N++)a[N]=new O,c[N]=new O;let h=new O,d=new O,u=new O,f=new Be,p=new Be,v=new Be,m=new O,g=new O;function S(N,C,L){l[N]=l[C]=l[L]=1,h.fromBufferAttribute(n,N),d.fromBufferAttribute(n,C),u.fromBufferAttribute(n,L),f.fromBufferAttribute(r,N),p.fromBufferAttribute(r,C),v.fromBufferAttribute(r,L),d.sub(h),u.sub(h),p.sub(f),v.sub(f);let B=1/(p.x*v.y-v.x*p.y);isFinite(B)&&(m.copy(d).multiplyScalar(v.y).addScaledVector(u,-p.y).multiplyScalar(B),g.copy(u).multiplyScalar(p.x).addScaledVector(d,-v.x).multiplyScalar(B),a[N].add(m),a[C].add(m),a[L].add(m),c[N].add(g),c[C].add(g),c[L].add(g))}let M=this.groups;M.length===0&&(M=[{start:0,count:e.count}]);for(let N=0,C=M.length;N<C;++N){let L=M[N],B=L.start,z=L.count;for(let P=B,V=B+z;P<V;P+=3)S(e.getX(P+0),e.getX(P+1),e.getX(P+2))}let w=new O,E=new O,A=new O,y=new O;function _(N){A.fromBufferAttribute(i,N),y.copy(A);let C=a[N];w.copy(C),w.sub(A.multiplyScalar(A.dot(C))).normalize(),E.crossVectors(y,C);let B=E.dot(c[N])<0?-1:1;o.setXYZW(N,w.x,w.y,w.z,B)}for(let N=0,C=n.count;N<C;++N)l[N]&&_(N);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new Ot(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let u=0,f=n.count;u<f;u++)n.setXYZ(u,0,0,0);let i=new O,r=new O,o=new O,a=new O,c=new O,l=new O,h=new O,d=new O;if(e)for(let u=0,f=e.count;u<f;u+=3){let p=e.getX(u+0),v=e.getX(u+1),m=e.getX(u+2);i.fromBufferAttribute(t,p),r.fromBufferAttribute(t,v),o.fromBufferAttribute(t,m),h.subVectors(o,r),d.subVectors(i,r),h.cross(d),a.fromBufferAttribute(n,p),c.fromBufferAttribute(n,v),l.fromBufferAttribute(n,m),a.add(h),c.add(h),l.add(h),n.setXYZ(p,a.x,a.y,a.z),n.setXYZ(v,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let u=0,f=t.count;u<f;u+=3)i.fromBufferAttribute(t,u+0),r.fromBufferAttribute(t,u+1),o.fromBufferAttribute(t,u+2),h.subVectors(o,r),d.subVectors(i,r),h.cross(d),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Pt.fromBufferAttribute(e,t),Pt.normalize(),e.setXYZ(t,Pt.x,Pt.y,Pt.z)}toNonIndexed(){function e(a,c){let l=a.array,h=a.itemSize,d=a.normalized,u=new l.constructor(c.length*h),f=0,p=0;for(let v=0,m=c.length;v<m;v++){a.isInterleavedBufferAttribute?f=c[v]*a.data.stride+a.offset:f=c[v]*h;for(let g=0;g<h;g++)u[p++]=l[f++]}return new Ot(u,h,d)}if(this.index===null)return we("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new s,n=this.index.array,i=this.attributes;for(let a in i){let c=i[a],l=e(c,n);t.setAttribute(a,l)}let r=this.morphAttributes;for(let a in r){let c=[],l=r[a];for(let h=0,d=l.length;h<d;h++){let u=l[h],f=e(u,n);c.push(f)}t.morphAttributes[a]=c}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let i={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let d=0,u=l.length;d<u;d++){let f=l[d];h.push(f.toJSON(e.data))}h.length>0&&(i[c]=h,r=!0)}r&&(e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let i=e.attributes;for(let l in i){let h=i[l];this.setAttribute(l,h.clone(t))}let r=e.morphAttributes;for(let l in r){let h=[],d=r[l];for(let u=0,f=d.length;u<f;u++)h.push(d[u].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let l=0,h=o.length;l<h;l++){let d=o[l];this.addGroup(d.start,d.count,d.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Zs=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=eu,this.updateRanges=[],this.version=0,this.uuid=Yn()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let i=0,r=this.stride;i<r;i++)this.array[e+i]=t.array[n+i];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=lf(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),i=new this.constructor(n,this.stride);return i.setUsage(this.usage),i}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=lf(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function lf(s){return s.buffer._uuid===void 0&&(s.buffer._uuid=Yn()),s.byteOffset===0&&s.byteLength===s.buffer.byteLength?s.buffer._uuid:s.buffer._uuid+":"+s.byteOffset+":"+s.byteLength}var Wt=new O,$s=class s{constructor(e,t,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=i,this._normalizationScale=e!==void 0?Hl(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Wt.fromBufferAttribute(this,t),Wt.applyMatrix4(e),this.setXYZ(t,Wt.x,Wt.y,Wt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Wt.fromBufferAttribute(this,t),Wt.applyNormalMatrix(e),this.setXYZ(t,Wt.x,Wt.y,Wt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Wt.fromBufferAttribute(this,t),Wt.transformDirection(e),this.setXYZ(t,Wt.x,Wt.y,Wt.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this}setXYZW(e,t,n,i,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this.data.array[e+3]=r,this}clone(e){if(e===void 0){Vr("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[i+r])}return new Ot(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new s(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Vr("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[i+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):ru(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):ou(e,this.data.array)}},uh=new O,Mg=new O,Tg=new Ne,cn=class{constructor(e=new O(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,i){return this.normal.set(e,t,n),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let i=uh.subVectors(n,t).cross(Mg.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let i=e.delta(uh),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let o=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:t.copy(e.start).addScaledVector(i,o)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Tg.getNormalMatrix(e),i=this.coplanarPoint(uh).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Ag=0,en=class extends In{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Ag++}),this.uuid=Yn(),this.name="",this.type="Material",this.blending=lr,this.side=qn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Nh,this.blendDst=Dh,this.blendEquation=as,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ae(0,0,0),this.blendAlpha=0,this.depthFunc=Vs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=hp,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ta,this.stencilZFail=Ta,this.stencilZPass=Ta,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){we(`Material: parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){we(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector2&&n&&n.isVector2||i&&i.isEuler&&n&&n.isEuler||i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){let o=[];for(let a in r){let c=r[a];delete c.metadata,o.push(c)}return o}if(t){let r=i(e.textures),o=i(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Ae().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new cn().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Be().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Be().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let i=t.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var ii=new O,dh=new O,oa=new O,aa=new O,Di=class{constructor(e=new O,t=new O(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ii)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=ii.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ii.copy(this.origin).addScaledVector(this.direction,t),ii.distanceToSquared(e))}distanceSqToSegment(e,t,n,i){dh.copy(e).add(t).multiplyScalar(.5),oa.copy(t).sub(e).normalize(),aa.copy(this.origin).sub(dh);let r=e.distanceTo(t)*.5,o=-this.direction.dot(oa),a=aa.dot(this.direction),c=-aa.dot(oa),l=aa.lengthSq(),h=Math.abs(1-o*o),d,u,f,p;if(h>0)if(d=o*c-a,u=o*a-c,p=r*h,d>=0)if(u>=-p)if(u<=p){let v=1/h;d*=v,u*=v,f=d*(d+o*u+2*a)+u*(o*d+u+2*c)+l}else u=r,d=Math.max(0,-(o*u+a)),f=-d*d+u*(u+2*c)+l;else u=-r,d=Math.max(0,-(o*u+a)),f=-d*d+u*(u+2*c)+l;else u<=-p?(d=Math.max(0,-(-o*r+a)),u=d>0?-r:Math.min(Math.max(-r,-c),r),f=-d*d+u*(u+2*c)+l):u<=p?(d=0,u=Math.min(Math.max(-r,-c),r),f=u*(u+2*c)+l):(d=Math.max(0,-(o*r+a)),u=d>0?r:Math.min(Math.max(-r,-c),r),f=-d*d+u*(u+2*c)+l);else u=o>0?-r:r,d=Math.max(0,-(o*u+a)),f=-d*d+u*(u+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,d),i&&i.copy(dh).addScaledVector(oa,u),f}intersectSphere(e,t){if(e.radius<0)return null;ii.subVectors(e.center,this.origin);let n=ii.dot(this.direction),i=ii.dot(ii)-n*n,r=e.radius*e.radius;if(i>r)return null;let o=Math.sqrt(r-i),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,i,r,o,a,c,l=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return l>=0?(n=(e.min.x-u.x)*l,i=(e.max.x-u.x)*l):(n=(e.max.x-u.x)*l,i=(e.min.x-u.x)*l),h>=0?(r=(e.min.y-u.y)*h,o=(e.max.y-u.y)*h):(r=(e.max.y-u.y)*h,o=(e.min.y-u.y)*h),n>o||r>i||((r>n||isNaN(n))&&(n=r),(o<i||isNaN(i))&&(i=o),d>=0?(a=(e.min.z-u.z)*d,c=(e.max.z-u.z)*d):(a=(e.max.z-u.z)*d,c=(e.min.z-u.z)*d),n>c||a>i)||((a>n||n!==n)&&(n=a),(c<i||i!==i)&&(i=c),i<0)?null:this.at(n>=0?n:i,t)}intersectsBox(e){return this.intersectBox(e,ii)!==null}intersectTriangle(e,t,n,i,r){let o=this.origin,a=this.direction,c=a.x,l=a.y,h=a.z,d=e.x-o.x,u=e.y-o.y,f=e.z-o.z,p=t.x-o.x,v=t.y-o.y,m=t.z-o.z,g=n.x-o.x,S=n.y-o.y,M=n.z-o.z,w=Math.abs(c),E=Math.abs(l),A=Math.abs(h),y,_,N,C,L,B,z,P,V,Y,H,te;if(w>=E&&w>=A?(N=c,B=d,V=p,te=g,c>=0?(y=l,_=h,C=u,L=f,z=v,P=m,Y=S,H=M):(y=h,_=l,C=f,L=u,z=m,P=v,Y=M,H=S)):E>=A?(N=l,B=u,V=v,te=S,l>=0?(y=h,_=c,C=f,L=d,z=m,P=p,Y=M,H=g):(y=c,_=h,C=d,L=f,z=p,P=m,Y=g,H=M)):(N=h,B=f,V=m,te=M,h>=0?(y=c,_=l,C=d,L=u,z=p,P=v,Y=g,H=S):(y=l,_=c,C=u,L=d,z=v,P=p,Y=S,H=g)),N===0)return null;let j=y/N,$=_/N,Q=1/N,_e=C-j*B,Oe=L-$*B,K=z-j*V,pe=P-$*V,ve=Y-j*te,Ce=H-$*te,me=ve*pe-Ce*K,Ue=_e*Ce-Oe*ve,vt=K*Oe-pe*_e;if(i){if(me<0||Ue<0||vt<0)return null}else if((me<0||Ue<0||vt<0)&&(me>0||Ue>0||vt>0))return null;let Pe=me+Ue+vt;if(Pe===0)return null;let $e=Q*(me*B+Ue*V+vt*te);return(Pe>0?$e<0:$e>0)?null:this.at($e/Pe,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},_n=class extends en{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ae(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ai,this.combine=Oh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},cf=new Ee,qi=new Di,la=new zt,hf=new O,ca=new O,ha=new O,ua=new O,fh=new O,da=new O,uf=new O,fa=new O,nt=class extends dt{constructor(e=new Qt,t=new _n){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=i.length;r<o;r++){let a=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(i,e);let a=this.morphTargetInfluences;if(r&&a){da.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let h=a[c],d=r[c];h!==0&&(fh.fromBufferAttribute(d,e),o?da.addScaledVector(fh,h):da.addScaledVector(fh.sub(t),h))}t.add(da)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),la.copy(n.boundingSphere),la.applyMatrix4(r),qi.copy(e.ray).recast(e.near),!(la.containsPoint(qi.origin)===!1&&(qi.intersectSphere(la,hf)===null||qi.origin.distanceToSquared(hf)>(e.far-e.near)**2))&&(cf.copy(r).invert(),qi.copy(e.ray).applyMatrix4(cf),!(n.boundingBox!==null&&qi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,qi)))}_computeIntersections(e,t,n){let i,r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,u=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,v=u.length;p<v;p++){let m=u[p],g=o[m.materialIndex],S=Math.max(m.start,f.start),M=Math.min(a.count,Math.min(m.start+m.count,f.start+f.count));for(let w=S,E=M;w<E;w+=3){let A=a.getX(w),y=a.getX(w+1),_=a.getX(w+2);i=pa(this,g,e,n,l,h,d,A,y,_),i&&(i.faceIndex=Math.floor(w/3),i.face.materialIndex=m.materialIndex,t.push(i))}}else{let p=Math.max(0,f.start),v=Math.min(a.count,f.start+f.count);for(let m=p,g=v;m<g;m+=3){let S=a.getX(m),M=a.getX(m+1),w=a.getX(m+2);i=pa(this,o,e,n,l,h,d,S,M,w),i&&(i.faceIndex=Math.floor(m/3),t.push(i))}}else if(c!==void 0)if(Array.isArray(o))for(let p=0,v=u.length;p<v;p++){let m=u[p],g=o[m.materialIndex],S=Math.max(m.start,f.start),M=Math.min(c.count,Math.min(m.start+m.count,f.start+f.count));for(let w=S,E=M;w<E;w+=3){let A=w,y=w+1,_=w+2;i=pa(this,g,e,n,l,h,d,A,y,_),i&&(i.faceIndex=Math.floor(w/3),i.face.materialIndex=m.materialIndex,t.push(i))}}else{let p=Math.max(0,f.start),v=Math.min(c.count,f.start+f.count);for(let m=p,g=v;m<g;m+=3){let S=m,M=m+1,w=m+2;i=pa(this,o,e,n,l,h,d,S,M,w),i&&(i.faceIndex=Math.floor(m/3),t.push(i))}}}};function Eg(s,e,t,n,i,r,o,a){let c;if(e.side===Kt?c=n.intersectTriangle(o,r,i,!0,a):c=n.intersectTriangle(i,r,o,e.side===qn,a),c===null)return null;fa.copy(a),fa.applyMatrix4(s.matrixWorld);let l=t.ray.origin.distanceTo(fa);return l<t.near||l>t.far?null:{distance:l,point:fa.clone(),object:s}}function pa(s,e,t,n,i,r,o,a,c,l){s.getVertexPosition(a,ca),s.getVertexPosition(c,ha),s.getVertexPosition(l,ua);let h=Eg(s,e,t,n,ca,ha,ua,uf);if(h){let d=new O;Li.getBarycoord(uf,ca,ha,ua,d),i&&(h.uv=Li.getInterpolatedAttribute(i,a,c,l,d,new Be)),r&&(h.uv1=Li.getInterpolatedAttribute(r,a,c,l,d,new Be)),o&&(h.normal=Li.getInterpolatedAttribute(o,a,c,l,d,new O),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a,b:c,c:l,normal:new O,materialIndex:0};Li.getNormal(ca,ha,ua,u.normal),h.face=u,h.barycoord=d}return h}var Dr=new et,df=new et,ff=new et,Cg=new et,pf=new Ee,ma=new O,ph=new zt,mf=new Ee,mh=new Di,Gn=class extends nt{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=xh,this.bindMatrix=new Ee,this.bindMatrixInverse=new Ee,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new qt),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,ma),this.boundingBox.expandByPoint(ma)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new zt),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,ma),this.boundingSphere.expandByPoint(ma)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}raycast(e,t){let n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ph.copy(this.boundingSphere),ph.applyMatrix4(i),e.ray.intersectsSphere(ph)!==!1&&(mf.copy(i).invert(),mh.copy(e.ray).applyMatrix4(mf),!(this.boundingBox!==null&&mh.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,mh)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new et,t=this.geometry.attributes.skinWeight;for(let n=0,i=t.count;n<i;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===xh?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===rp?this.bindMatrixInverse.copy(this.bindMatrix).invert():we("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,i=this.geometry;df.fromBufferAttribute(i.attributes.skinIndex,e),ff.fromBufferAttribute(i.attributes.skinWeight,e),t.isVector4?(Dr.copy(t),t.set(0,0,0,0)):(Dr.set(t.x,t.y,t.z,1),t.set(0,0,0)),Dr.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let o=ff.getComponent(r);if(o!==0){let a=df.getComponent(r);pf.multiplyMatrices(n.bones[a].matrixWorld,n.boneInverses[a]),t.addScaledVector(Cg.copy(Dr).applyMatrix4(pf),o)}}return t.isVector4&&(t.w=Dr.w),t.applyMatrix4(this.bindMatrixInverse)}},Qs=class extends dt{constructor(){super(),this.isBone=!0,this.type="Bone"}},er=class extends mt{constructor(e=null,t=1,n=1,i,r,o,a,c,l=yt,h=yt,d,u){super(null,o,a,c,l,h,i,r,d,u),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},gf=new Ee,Rg=new Ee,Yr=class s{constructor(e=[],t=[]){this.uuid=Yn(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){we("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new Ee)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new Ee;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let r=0,o=e.length;r<o;r++){let a=e[r]?e[r].matrixWorld:Rg;gf.multiplyMatrices(a,t[r]),gf.toArray(n,r*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new s(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new er(t,e,e,Mn,un);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let i=this.bones[t];if(i.name===e)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,i=e.bones.length;n<i;n++){let r=e.bones[n],o=t[r];o===void 0&&(we("Skeleton: No bone found with UUID:",r),o=new Qs),this.bones.push(o),this.boneInverses.push(new Ee().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let i=0,r=t.length;i<r;i++){let o=t[i];e.bones.push(o.uuid);let a=n[i];e.boneInverses.push(a.toArray())}return e}},li=class extends Ot{constructor(e,t,n,i=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Fs=new Ee,yf=new Ee,ga=[],vf=new qt,Pg=new Ee,Or=new nt,kr=new zt,Ln=class extends nt{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new li(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,Pg)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new qt),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Fs),vf.copy(e.boundingBox).applyMatrix4(Fs),this.boundingBox.union(vf)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new zt),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Fs),kr.copy(e.boundingSphere).applyMatrix4(Fs),this.boundingSphere.union(kr)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,o=e*r+1;for(let a=0;a<n.length;a++)n[a]=i[o+a]}raycast(e,t){let n=this.matrixWorld,i=this.count;if(Or.geometry=this.geometry,Or.material=this.material,Or.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),kr.copy(this.boundingSphere),kr.applyMatrix4(n),e.ray.intersectsSphere(kr)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,Fs),yf.multiplyMatrices(n,Fs),Or.matrixWorld=yf,Or.raycast(e,ga);for(let o=0,a=ga.length;o<a;o++){let c=ga[o];c.instanceId=r,c.object=this,t.push(c)}ga.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new li(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new er(new Float32Array(i*this.count),i,this.count,sl,un));let r=this.morphTexture.source.data.data,o=0;for(let l=0;l<n.length;l++)o+=n[l];let a=this.geometry.morphTargetsRelative?1:1-o,c=i*e;return r[c]=a,r.set(n,c+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Yi=new zt,Ig=new Be(.5,.5),ya=new O,Hn=class{constructor(e=new cn,t=new cn,n=new cn,i=new cn,r=new cn,o=new cn){this.planes=[e,t,n,i,r,o]}set(e,t,n,i,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(i),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=bn,n=!1){let i=this.planes,r=e.elements,o=r[0],a=r[1],c=r[2],l=r[3],h=r[4],d=r[5],u=r[6],f=r[7],p=r[8],v=r[9],m=r[10],g=r[11],S=r[12],M=r[13],w=r[14],E=r[15];if(i[0].setComponents(l-o,f-h,g-p,E-S).normalize(),i[1].setComponents(l+o,f+h,g+p,E+S).normalize(),i[2].setComponents(l+a,f+d,g+v,E+M).normalize(),i[3].setComponents(l-a,f-d,g-v,E-M).normalize(),n)i[4].setComponents(c,u,m,w).normalize(),i[5].setComponents(l-c,f-u,g-m,E-w).normalize();else if(i[4].setComponents(l-c,f-u,g-m,E-w).normalize(),t===bn)i[5].setComponents(l+c,f+u,g+m,E+w).normalize();else if(t===js)i[5].setComponents(c,u,m,w).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Yi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Yi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Yi)}intersectsSprite(e){Yi.center.set(0,0,0);let t=Ig.distanceTo(e.center);return Yi.radius=.7071067811865476+t,Yi.applyMatrix4(e.matrixWorld),this.intersectsSphere(Yi)}intersectsSphere(e){let t=this.planes,n=e.center,i=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let i=t[n];if(ya.x=i.normal.x>0?e.max.x:e.min.x,ya.y=i.normal.y>0?e.max.y:e.min.y,ya.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(ya)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},xf=new Ee,ka=class s{constructor(){this.coordinateSystem=bn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let i=0;i<t.length;i++){let r=t[i];xf.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[i]===void 0&&(n[i]=new Hn),n[i].setFromProjectionMatrix(xf,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let i=0;i<e._count;i++)t[i]===void 0&&(t[i]=new Hn),t[i].copy(n[i]);return this._count=e._count,this}clone(){return new s().copy(this)}};var tr=class extends en{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ae(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Ua=new O,Fa=new O,bf=new Ee,Ur=new Di,va=new zt,gh=new O,_f=new O,ts=class extends dt{constructor(e=new Qt,t=new tr){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let i=1,r=t.count;i<r;i++)Ua.fromBufferAttribute(t,i-1),Fa.fromBufferAttribute(t,i),n[i]=n[i-1],n[i]+=Ua.distanceTo(Fa);e.setAttribute("lineDistance",new jt(n,1))}else we("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,i=this.matrixWorld,r=e.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),va.copy(n.boundingSphere),va.applyMatrix4(i),va.radius+=r,e.ray.intersectsSphere(va)===!1)return;bf.copy(i).invert(),Ur.copy(e.ray).applyMatrix4(bf);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=this.isLineSegments?2:1,h=n.index,u=n.attributes.position;if(h!==null){let f=Math.max(0,o.start),p=Math.min(h.count,o.start+o.count);for(let v=f,m=p-1;v<m;v+=l){let g=h.getX(v),S=h.getX(v+1),M=xa(this,e,Ur,c,g,S,v);M&&t.push(M)}if(this.isLineLoop){let v=h.getX(p-1),m=h.getX(f),g=xa(this,e,Ur,c,v,m,p-1);g&&t.push(g)}}else{let f=Math.max(0,o.start),p=Math.min(u.count,o.start+o.count);for(let v=f,m=p-1;v<m;v+=l){let g=xa(this,e,Ur,c,v,v+1,v);g&&t.push(g)}if(this.isLineLoop){let v=xa(this,e,Ur,c,p-1,f,p-1);v&&t.push(v)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=i.length;r<o;r++){let a=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function xa(s,e,t,n,i,r,o){let a=s.geometry.attributes.position;if(Ua.fromBufferAttribute(a,i),Fa.fromBufferAttribute(a,r),t.distanceSqToSegment(Ua,Fa,gh,_f)>n)return;gh.applyMatrix4(s.matrixWorld);let l=e.ray.origin.distanceTo(gh);if(!(l<e.near||l>e.far))return{distance:l,point:_f.clone().applyMatrix4(s.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:s}}var Sf=new O,wf=new O,Kr=class extends ts{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let i=0,r=t.count;i<r;i+=2)Sf.fromBufferAttribute(t,i),wf.fromBufferAttribute(t,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+Sf.distanceTo(wf);e.setAttribute("lineDistance",new jt(n,1))}else we("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},Jr=class extends ts{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},nr=class extends en{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ae(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Mf=new Ee,_h=new Di,ba=new zt,_a=new O,Zr=class extends dt{constructor(e=new Qt,t=new nr){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,i=this.matrixWorld,r=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ba.copy(n.boundingSphere),ba.applyMatrix4(i),ba.radius+=r,e.ray.intersectsSphere(ba)===!1)return;Mf.copy(i).invert(),_h.copy(e.ray).applyMatrix4(Mf);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=n.index,d=n.attributes.position;if(l!==null){let u=Math.max(0,o.start),f=Math.min(l.count,o.start+o.count);for(let p=u,v=f;p<v;p++){let m=l.getX(p);_a.fromBufferAttribute(d,m),Tf(_a,m,c,i,e,t,this)}}else{let u=Math.max(0,o.start),f=Math.min(d.count,o.start+o.count);for(let p=u,v=f;p<v;p++)_a.fromBufferAttribute(d,p),Tf(_a,p,c,i,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=i.length;r<o;r++){let a=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Tf(s,e,t,n,i,r,o){let a=_h.distanceSqToPoint(s);if(a<t){let c=new O;_h.closestPointToPoint(s,c),c.applyMatrix4(n);let l=i.ray.origin.distanceTo(c);if(l<i.near||l>i.far)return;r.push({distance:l,distanceToRay:Math.sqrt(a),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}var $r=class extends mt{constructor(e=[],t=ls,n,i,r,o,a,c,l,h){super(e,t,n,i,r,o,a,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}};var ci=class extends mt{constructor(e,t,n=Nn,i,r,o,a=yt,c=yt,l,h=oi,d=1){if(h!==oi&&h!==gi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:e,height:t,depth:d};super(u,i,r,o,a,c,h,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Ys(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Qr=class extends ci{constructor(e,t=Nn,n=ls,i,r,o=yt,a=yt,c,l=oi){let h={width:e,height:e,depth:1},d=[h,h,h,h,h,h];super(e,e,t,n,i,r,o,a,c,l),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},eo=class extends mt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},ir=class s extends Qt{constructor(e=1,t=1,n=1,i=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:i,heightSegments:r,depthSegments:o};let a=this;i=Math.floor(i),r=Math.floor(r),o=Math.floor(o);let c=[],l=[],h=[],d=[],u=0,f=0;p("z","y","x",-1,-1,n,t,e,o,r,0),p("z","y","x",1,-1,n,t,-e,o,r,1),p("x","z","y",1,1,e,n,t,i,o,2),p("x","z","y",1,-1,e,n,-t,i,o,3),p("x","y","z",1,-1,e,t,n,i,r,4),p("x","y","z",-1,-1,e,t,-n,i,r,5),this.setIndex(c),this.setAttribute("position",new jt(l,3)),this.setAttribute("normal",new jt(h,3)),this.setAttribute("uv",new jt(d,2));function p(v,m,g,S,M,w,E,A,y,_,N){let C=w/y,L=E/_,B=w/2,z=E/2,P=A/2,V=y+1,Y=_+1,H=0,te=0,j=new O;for(let $=0;$<Y;$++){let Q=$*L-z;for(let _e=0;_e<V;_e++){let Oe=_e*C-B;j[v]=Oe*S,j[m]=Q*M,j[g]=P,l.push(j.x,j.y,j.z),j[v]=0,j[m]=0,j[g]=A>0?1:-1,h.push(j.x,j.y,j.z),d.push(_e/y),d.push(1-$/_),H+=1}}for(let $=0;$<_;$++)for(let Q=0;Q<y;Q++){let _e=u+Q+V*$,Oe=u+Q+V*($+1),K=u+(Q+1)+V*($+1),pe=u+(Q+1)+V*$;c.push(_e,Oe,pe),c.push(Oe,K,pe),te+=6}a.addGroup(f,te,N),f+=te,u+=H}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var to=class s extends Qt{constructor(e=1,t=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:i};let r=e/2,o=t/2,a=Math.floor(n),c=Math.floor(i),l=a+1,h=c+1,d=e/a,u=t/c,f=[],p=[],v=[],m=[];for(let g=0;g<h;g++){let S=g*u-o;for(let M=0;M<l;M++){let w=M*d-r;p.push(w,-S,0),v.push(0,0,1),m.push(M/a),m.push(1-g/c)}}for(let g=0;g<c;g++)for(let S=0;S<a;S++){let M=S+l*g,w=S+l*(g+1),E=S+1+l*(g+1),A=S+1+l*g;f.push(M,w,A),f.push(w,E,A)}this.setIndex(f),this.setAttribute("position",new jt(p,3)),this.setAttribute("normal",new jt(v,3)),this.setAttribute("uv",new jt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.width,e.height,e.widthSegments,e.heightSegments)}};function us(s){let e={};for(let t in s){e[t]={};for(let n in s[t]){let i=s[t][n];if(Af(i))i.isRenderTargetTexture?(we("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=i.clone();else if(Array.isArray(i))if(Af(i[0])){let r=[];for(let o=0,a=i.length;o<a;o++)r[o]=i[o].clone();e[t][n]=r}else e[t][n]=i.slice();else e[t][n]=i}}return e}function Gt(s){let e={};for(let t=0;t<s.length;t++){let n=us(s[t]);for(let i in n)e[i]=n[i]}return e}function Af(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function Lg(s){let e=[];for(let t=0;t<s.length;t++)e.push(s[t].clone());return e}function au(s){let e=s.getRenderTarget();return e===null?s.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Ve.workingColorSpace}var _p={clone:us,merge:Gt},Ng=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Dg=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Vn=class extends en{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Ng,this.fragmentShader=Dg,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=us(e.uniforms),this.uniformsGroups=Lg(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let i in this.uniforms){let o=this.uniforms[i].value;o&&o.isTexture?t.uniforms[i]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[i]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[i]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[i]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[i]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[i]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[i]={type:"m4",value:o.toArray()}:t.uniforms[i]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let i=e.uniforms[n];switch(this.uniforms[n]={},i.type){case"t":this.uniforms[n].value=t[i.value]||null;break;case"c":this.uniforms[n].value=new Ae().setHex(i.value);break;case"v2":this.uniforms[n].value=new Be().fromArray(i.value);break;case"v3":this.uniforms[n].value=new O().fromArray(i.value);break;case"v4":this.uniforms[n].value=new et().fromArray(i.value);break;case"m3":this.uniforms[n].value=new Ne().fromArray(i.value);break;case"m4":this.uniforms[n].value=new Ee().fromArray(i.value);break;default:this.uniforms[n].value=i.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Ba=class extends Vn{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},ns=class extends en{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ae(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ae(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Gl,this.normalScale=new Be(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ai,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Yt=class extends ns{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Be(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return je(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new Ae(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Ae(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Ae(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return Zi('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){Zi('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var za=class extends en{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=lp,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Ga=class extends en{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Ii(s,e){return!s||s.constructor===e?s:typeof e.BYTES_PER_ELEMENT=="number"?new e(s):Array.prototype.slice.call(s)}function Fr(s){return s!==void 0&&s.inTangents!==void 0&&s.outTangents!==void 0}function Og(s){function e(i,r){return s[i]-s[r]}let t=s.length,n=new Array(t);for(let i=0;i!==t;++i)n[i]=i;return n.sort(e),n}function Ef(s,e,t){let n=s.length,i=new s.constructor(n);for(let r=0,o=0;o!==n;++r){let a=t[r]*e;for(let c=0;c!==e;++c)i[o++]=s[a+c]}return i}function kg(s,e,t,n){let i=1,r=s[0];for(;r!==void 0&&r[n]===void 0;)r=s[i++];if(r===void 0)return;let o=r[n];if(o!==void 0)if(Array.isArray(o))do o=r[n],o!==void 0&&(e.push(r.time),t.push(...o)),r=s[i++];while(r!==void 0);else if(o.toArray!==void 0)do o=r[n],o!==void 0&&(e.push(r.time),o.toArray(t,t.length)),r=s[i++];while(r!==void 0);else do o=r[n],o!==void 0&&(e.push(r.time),t.push(o)),r=s[i++];while(r!==void 0)}var Wn=class{constructor(e,t,n,i){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,i=t[n],r=t[n-1];e:{t:{let o;n:{i:if(!(e<i)){for(let a=n+2;;){if(i===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=i,i=t[++n],e<i)break t}o=t.length;break n}if(!(e>=r)){let a=t[1];e<a&&(n=2,r=a);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(i=r,r=t[--n-1],e>=r)break t}o=n,n=0;break n}break e}for(;n<o;){let a=n+o>>>1;e<t[a]?o=a:n=a+1}if(i=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,e,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=e*i;for(let o=0;o!==i;++o)t[o]=n[r+o];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Ha=class extends Wn{constructor(e,t,n,i){super(e,t,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ki,endingEnd:Ki}}intervalChanged_(e,t,n){let i=this.parameterPositions,r=e-2,o=e+1,a=i[r],c=i[o];if(a===void 0)switch(this.getSettings_().endingStart){case Ji:r=e,a=2*t-n;break;case Gr:r=i.length-2,a=t+i[r]-i[r+1];break;default:r=e,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case Ji:o=e,c=2*n-t;break;case Gr:o=1,c=n+i[1]-i[0];break;default:o=e-1,c=t}let l=(n-t)*.5,h=this.valueSize;this._weightPrev=l/(t-a),this._weightNext=l/(c-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(e,t,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,h=this._offsetPrev,d=this._offsetNext,u=this._weightPrev,f=this._weightNext,p=(n-t)/(i-t),v=p*p,m=v*p,g=-u*m+2*u*v-u*p,S=(1+u)*m+(-1.5-2*u)*v+(-.5+u)*p+1,M=(-1-f)*m+(1.5+f)*v+.5*p,w=f*m-f*v;for(let E=0;E!==a;++E)r[E]=g*o[h+E]+S*o[l+E]+M*o[c+E]+w*o[d+E];return r}},no=class extends Wn{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,h=(n-t)/(i-t),d=1-h;for(let u=0;u!==a;++u)r[u]=o[l+u]*d+o[c+u]*h;return r}},Va=class extends Wn{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e){return this.copySampleValue_(e-1)}},Wa=class extends Wn{interpolate_(e,t,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,h=this.inTangents,d=this.outTangents;if(!h||!d){let p=(n-t)/(i-t),v=1-p;for(let m=0;m!==a;++m)r[m]=o[l+m]*v+o[c+m]*p;return r}let u=a*2,f=e-1;for(let p=0;p!==a;++p){let v=o[l+p],m=o[c+p],g=f*u+p*2,S=d[g],M=d[g+1],w=e*u+p*2,E=h[w],A=h[w+1],y=Fg(n,t,S,E,i);r[p]=Sp(y,v,M,A,m)}return r}};function Sp(s,e,t,n,i){let r=1-s;return r*r*r*e+3*r*r*s*t+3*r*s*s*n+s*s*s*i}function Ug(s,e,t,n,i){let r=1-s;return 3*r*r*(t-e)+6*r*s*(n-t)+3*s*s*(i-n)}function Fg(s,e,t,n,i){let r=(s-e)/(i-e);for(let o=0;o<8;o++){let a=Sp(r,e,t,n,i)-s;if(Math.abs(a)<1e-10)break;let c=Ug(r,e,t,n,i);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-a/c))}return r}var tn=class{constructor(e,t,n,i){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Ii(t,this.TimeBufferType),this.values=Ii(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Ii(e.times,Array),values:Ii(e.values,Array)};let i=e.getInterpolation();i!==e.DefaultInterpolation&&(n.interpolation=i),Fr(e.settings)&&(n.settings={inTangents:Ii(e.settings.inTangents,Array),outTangents:Ii(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Va(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new no(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Ha(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Wa(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case $i:t=this.InterpolantFactoryMethodDiscrete;break;case Qi:t=this.InterpolantFactoryMethodLinear;break;case Ma:t=this.InterpolantFactoryMethodSmooth;break;case bh:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return we("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return $i;case this.InterpolantFactoryMethodLinear:return Qi;case this.InterpolantFactoryMethodSmooth:return Ma;case this.InterpolantFactoryMethodBezier:return bh}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]+=e;Fr(this.settings)&&(Cf(this.settings.inTangents,e),Cf(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]*=e;Fr(this.settings)&&(Rf(this.settings.inTangents,e),Rf(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,i=n.length,r=0,o=i-1;for(;r!==i&&n[r]<e;)++r;for(;o!==-1&&n[o]>t;)--o;if(++o,r!==0||o!==i){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Le("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,i=this.values,r=n.length;r===0&&(Le("KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){Le("KeyframeTrack: Time is not a valid number.",this,a,c),e=!1;break}if(o!==null&&o>c){Le("KeyframeTrack: Out of order keys.",this,a,c,o),e=!1;break}o=c}if(i!==void 0&&Km(i))for(let a=0,c=i.length;a!==c;++a){let l=i[a];if(isNaN(l)){Le("KeyframeTrack: Value is not a valid number.",this,a,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===Ma,r=e.length-1,o=1;for(let a=1;a<r;++a){let c=!1,l=e[a],h=e[a+1];if(l!==h&&(a!==1||l!==e[0]))if(i)c=!0;else{let d=a*n,u=d-n,f=d+n;for(let p=0;p!==n;++p){let v=t[d+p];if(v!==t[u+p]||v!==t[f+p]){c=!0;break}}}if(c){if(a!==o){e[o]=e[a];let d=a*n,u=o*n;for(let f=0;f!==n;++f)t[u+f]=t[d+f]}++o}}if(r>0){e[o]=e[r];for(let a=r*n,c=o*n,l=0;l!==n;++l)t[c+l]=t[a+l];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,i=new n(this.name,e,t);return i.createInterpolant=this.createInterpolant,Fr(this.settings)&&(i.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),i}};function Cf(s,e){for(let t=0,n=s.length;t!==n;t+=2)s[t]+=e}function Rf(s,e){for(let t=0,n=s.length;t!==n;t+=2)s[t]*=e}tn.prototype.ValueTypeName="";tn.prototype.TimeBufferType=Float32Array;tn.prototype.ValueBufferType=Float32Array;tn.prototype.DefaultInterpolation=Qi;var hi=class extends tn{constructor(e,t,n){super(e,t,n)}};hi.prototype.ValueTypeName="bool";hi.prototype.ValueBufferType=Array;hi.prototype.DefaultInterpolation=$i;hi.prototype.InterpolantFactoryMethodLinear=void 0;hi.prototype.InterpolantFactoryMethodSmooth=void 0;var io=class extends tn{constructor(e,t,n,i){super(e,t,n,i)}};io.prototype.ValueTypeName="color";var ui=class extends tn{constructor(e,t,n,i){super(e,t,n,i)}};ui.prototype.ValueTypeName="number";var ja=class extends Wn{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-t)/(i-t),l=e*a;for(let h=l+a;l!==h;l+=4)lt.slerpFlat(r,0,o,l-a,o,l,c);return r}},di=class extends tn{constructor(e,t,n,i){super(e,t,n,i)}InterpolantFactoryMethodLinear(e){return new ja(this.times,this.values,this.getValueSize(),e)}};di.prototype.ValueTypeName="quaternion";di.prototype.InterpolantFactoryMethodSmooth=void 0;var fi=class extends tn{constructor(e,t,n){super(e,t,n)}};fi.prototype.ValueTypeName="string";fi.prototype.ValueBufferType=Array;fi.prototype.DefaultInterpolation=$i;fi.prototype.InterpolantFactoryMethodLinear=void 0;fi.prototype.InterpolantFactoryMethodSmooth=void 0;var Oi=class extends tn{constructor(e,t,n,i){super(e,t,n,i)}};Oi.prototype.ValueTypeName="vector";var is=class{constructor(e="",t=-1,n=[],i=zl){this.name=e,this.tracks=n,this.duration=t,this.blendMode=i,this.uuid=Yn(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,i=1/(e.fps||1);for(let o=0,a=n.length;o!==a;++o)t.push(zg(n[o]).scale(i));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r.userData=JSON.parse(e.userData||"{}"),r}static toJSON(e){let t=[],n=e.tracks,i={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let r=0,o=n.length;r!==o;++r)t.push(tn.toJSON(n[r]));return i}static CreateFromMorphTargetSequence(e,t,n,i){let r=t.length,o=[];for(let a=0;a<r;a++){let c=[],l=[];c.push((a+r-1)%r,a,(a+1)%r),l.push(0,1,0);let h=Og(c);c=Ef(c,1,h),l=Ef(l,1,h),!i&&c[0]===0&&(c.push(r),l.push(l[0])),o.push(new ui(".morphTargetInfluences["+t[a].name+"]",c,l).scale(1/n))}return new this(e,-1,o)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let i=e;n=i.geometry&&i.geometry.animations||i.animations}for(let i=0;i<n.length;i++)if(n[i].name===t)return n[i];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let i={},r=/^([\w-]*?)([\d]+)$/;for(let a=0,c=e.length;a<c;a++){let l=e[a],h=l.name.match(r);if(h&&h.length>1){let d=h[1],u=i[d];u||(i[d]=u=[]),u.push(l)}}let o=[];for(let a in i)o.push(this.CreateFromMorphTargetSequence(a,i[a],t,n));return o}resetDuration(){let e=this.tracks,t=0;for(let n=0,i=e.length;n!==i;++n){let r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let n=0;n<this.tracks.length;n++)e.push(this.tracks[n].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function Bg(s){switch(s.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return ui;case"vector":case"vector2":case"vector3":case"vector4":return Oi;case"color":return io;case"quaternion":return di;case"bool":case"boolean":return hi;case"string":return fi}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+s)}function zg(s){if(s.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=Bg(s.type);if(s.times===void 0){let n=[],i=[];kg(s.keys,n,i,"value"),s.times=n,s.values=i}let t;return e.parse!==void 0?t=e.parse(s):t=new e(s.name,s.times,s.values,s.interpolation),Fr(s.settings)&&(t.settings={inTangents:Ii(s.settings.inTangents,Float32Array),outTangents:Ii(s.settings.outTangents,Float32Array)}),t}var zn={enabled:!1,files:{},add:function(s,e){this.enabled!==!1&&(Pf(s)||(this.files[s]=e))},get:function(s){if(this.enabled!==!1&&!Pf(s))return this.files[s]},remove:function(s){delete this.files[s]},clear:function(){this.files={}}};function Pf(s){try{let e=s.slice(s.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var Xa=class{constructor(e,t,n){let i=this,r=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(h){a++,r===!1&&i.onStart!==void 0&&i.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,i.onProgress!==void 0&&i.onProgress(h,o,a),o===a&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,d){return l.push(h,d),this},this.removeHandler=function(h){let d=l.indexOf(h);return d!==-1&&l.splice(d,2),this},this.getHandler=function(h){for(let d=0,u=l.length;d<u;d+=2){let f=l[d],p=l[d+1];if(f.global&&(f.lastIndex=0),f.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},wp=new Xa,jn=class{constructor(e){this.manager=e!==void 0?e:wp,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(i,r){n.load(e,i,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};jn.DEFAULT_MATERIAL_NAME="__DEFAULT";var si={},Sh=class extends Error{constructor(e,t){super(e),this.response=t}},sr=class extends jn{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=zn.get(`file:${e}`);if(r!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0);return}if(si[e]!==void 0){si[e].push({onLoad:t,onProgress:n,onError:i});return}si[e]=[],si[e].push({onLoad:t,onProgress:n,onError:i});let o=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),a=this.mimeType,c=this.responseType;fetch(o).then(l=>{if(l.status===200||l.status===0){if(l.status===0&&we("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||l.body===void 0||l.body.getReader===void 0)return l;let h=si[e],d=l.body.getReader(),u=l.headers.get("X-File-Size")||l.headers.get("Content-Length"),f=u?parseInt(u):0,p=f!==0,v=0,m=new ReadableStream({start(g){S();function S(){d.read().then(({done:M,value:w})=>{if(M)g.close();else{v+=w.byteLength;let E=new ProgressEvent("progress",{lengthComputable:p,loaded:v,total:f});for(let A=0,y=h.length;A<y;A++){let _=h[A];_.onProgress&&_.onProgress(E)}g.enqueue(w),S()}},M=>{g.error(M)})}}});return new Response(m)}else throw new Sh(`fetch for "${l.url}" responded with ${l.status}: ${l.statusText}`,l)}).then(l=>{switch(c){case"arraybuffer":return l.arrayBuffer();case"blob":return l.blob();case"document":return l.text().then(h=>new DOMParser().parseFromString(h,a));case"json":return l.json();default:if(a==="")return l.text();{let d=/charset="?([^;"\s]*)"?/i.exec(a),u=d&&d[1]?d[1].toLowerCase():void 0,f=new TextDecoder(u);return l.arrayBuffer().then(p=>f.decode(p))}}}).then(l=>{zn.add(`file:${e}`,l);let h=si[e];delete si[e];for(let d=0,u=h.length;d<u;d++){let f=h[d];f.onLoad&&f.onLoad(l)}}).catch(l=>{let h=si[e];if(h===void 0)throw this.manager.itemError(e),l;delete si[e];for(let d=0,u=h.length;d<u;d++){let f=h[d];f.onError&&f.onError(l)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var Bs=new WeakMap,qa=class extends jn{constructor(e){super(e)}load(e,t,n,i){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=zn.get(`image:${e}`);if(o!==void 0){if(o.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0);else{let d=Bs.get(o);d===void 0&&(d=[],Bs.set(o,d)),d.push({onLoad:t,onError:i})}return o}let a=Xs("img");function c(){h(),t&&t(this);let d=Bs.get(this)||[];for(let u=0;u<d.length;u++){let f=d[u];f.onLoad&&f.onLoad(this)}Bs.delete(this),r.manager.itemEnd(e)}function l(d){h(),i&&i(d),zn.remove(`image:${e}`);let u=Bs.get(this)||[];for(let f=0;f<u.length;f++){let p=u[f];p.onError&&p.onError(d)}Bs.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){a.removeEventListener("load",c,!1),a.removeEventListener("error",l,!1)}return a.addEventListener("load",c,!1),a.addEventListener("error",l,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),zn.add(`image:${e}`,a),r.manager.itemStart(e),a.fetchPriority=this.priority,a.src=e,a}};var ss=class extends jn{constructor(e){super(e)}load(e,t,n,i){let r=new mt,o=new qa(this.manager);return o.setPriority(this.priority),o.setCache(this.cache),o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(e,function(a){r.image=a,r.needsUpdate=!0,t!==void 0&&t(r)},n,i),r}},rs=class extends dt{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ae(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}};var yh=new Ee,If=new O,Lf=new O,rr=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Be(512,512),this.mapType=sn,this.map=null,this.mapPass=null,this.matrix=new Ee,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Hn,this._frameExtents=new Be(1,1),this._viewportCount=1,this._viewports=[new et(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;If.setFromMatrixPosition(e.matrixWorld),t.position.copy(If),Lf.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Lf),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,i){yh.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(yh,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,o=i?i.z/r.x:1,a=i?i.w/r.y:1,c=i?i.x/r.x:0,l=i?i.y/r.y:0;e.coordinateSystem===js||e.reversedDepth?t.set(.5*o,0,0,.5*o+c,0,.5*a,0,.5*a+l,0,0,1,0,0,0,0,1):t.set(.5*o,0,0,.5*o+c,0,.5*a,0,.5*a+l,0,0,.5,.5,0,0,0,1),t.multiply(yh)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Sa=new O,wa=new lt,Bn=new O,so=class extends dt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ee,this.projectionMatrix=new Ee,this.projectionMatrixInverse=new Ee,this.coordinateSystem=bn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Sa,wa,Bn),Bn.x===1&&Bn.y===1&&Bn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Sa,wa,Bn.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(Sa,wa,Bn),Bn.x===1&&Bn.y===1&&Bn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Sa,wa,Bn.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Pi=new O,Nf=new Be,Df=new Be,Dt=class extends so{constructor(e=50,t=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=es*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Br*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return es*2*Math.atan(Math.tan(Br*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Pi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Pi.x,Pi.y).multiplyScalar(-e/Pi.z),Pi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Pi.x,Pi.y).multiplyScalar(-e/Pi.z)}getViewSize(e,t){return this.getViewBounds(e,Nf,Df),t.subVectors(Df,Nf)}setViewOffset(e,t,n,i,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Br*.5*this.fov)/this.zoom,n=2*t,i=this.aspect*n,r=-.5*i,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*i/c,t-=o.offsetY*n/l,i*=o.width/c,n*=o.height/l}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},wh=class extends rr{constructor(){super(new Dt(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=es*2*e.angle*this.focus,i=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(n!==t.fov||i!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=i,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},ro=class extends rs{constructor(e,t,n=0,i=Math.PI/3,r=0,o=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(dt.DEFAULT_UP),this.updateMatrix(),this.target=new dt,this.distance=n,this.angle=i,this.penumbra=r,this.decay=o,this.map=null,this.shadow=new wh}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},Mh=class extends rr{constructor(){super(new Dt(90,1,.5,500)),this.isPointLightShadow=!0}},oo=class extends rs{constructor(e,t,n=0,i=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new Mh}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},pi=class extends so{constructor(e=-1,t=1,n=1,i=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=i,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,i,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,r=n-e,o=n+e,a=i+t,c=i-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Th=class extends rr{constructor(){super(new pi(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Xn=class extends rs{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(dt.DEFAULT_UP),this.updateMatrix(),this.target=new dt,this.shadow=new Th}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},ao=class extends rs{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type="AmbientLight"}};var mi=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var vh=new WeakMap,lo=class extends jn{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&we("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&we("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=zn.get(`image-bitmap:${e}`);if(o!==void 0){if(r.manager.itemStart(e),o.then){o.then(l=>{vh.has(o)===!0?(i&&i(vh.get(o)),r.manager.itemError(e),r.manager.itemEnd(e)):(t&&t(l),r.manager.itemEnd(e))});return}setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0);return}let a={};a.credentials=this.withCredentials||this.crossOrigin!=="anonymous"?"include":"same-origin",a.headers=this.requestHeader,a.priority=this.priority,a.cache=this.cache,a.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let c=fetch(e,a).then(function(l){return l.blob()}).then(function(l){return createImageBitmap(l,Object.assign({},r.options,{colorSpaceConversion:"none"}))}).then(function(l){return zn.add(`image-bitmap:${e}`,l),t&&t(l),r.manager.itemEnd(e),l}).catch(function(l){i&&i(l),vh.set(c,l),zn.remove(`image-bitmap:${e}`),r.manager.itemError(e),r.manager.itemEnd(e)});zn.add(`image-bitmap:${e}`,c),r.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var zs=-90,Gs=1,or=class extends dt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new Dt(zs,Gs,e,t);i.layers=this.layers,this.add(i);let r=new Dt(zs,Gs,e,t);r.layers=this.layers,this.add(r);let o=new Dt(zs,Gs,e,t);o.layers=this.layers,this.add(o);let a=new Dt(zs,Gs,e,t);a.layers=this.layers,this.add(a);let c=new Dt(zs,Gs,e,t);c.layers=this.layers,this.add(c);let l=new Dt(zs,Gs,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,i,r,o,a,c]=t;for(let l of t)this.remove(l);if(e===bn)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===js)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,c,l,h]=this.children,d=e.getRenderTarget(),u=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let v=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;e.isWebGLRenderer===!0?m=e.state.buffers.depth.getReversed():m=e.reversedDepthBuffer,e.setRenderTarget(n,0,i),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,i),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,2,i),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,3,i),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),e.setRenderTarget(n,4,i),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),n.texture.mipmapsAutoUpdate=v,e.setRenderTarget(n,5,i),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(d,u,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},Ya=class extends Dt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var Ka=class{constructor(e,t,n){this.binding=e,this.valueSize=n;let i,r,o;switch(t){case"quaternion":i=this._slerp,r=this._slerpAdditive,o=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(n*6),this._workIndex=5;break;case"string":case"bool":i=this._select,r=this._select,o=this._setAdditiveIdentityOther,this.buffer=new Array(n*5);break;default:i=this._lerp,r=this._lerpAdditive,o=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(n*5)}this._mixBufferRegion=i,this._mixBufferRegionAdditive=r,this._setIdentity=o,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(e,t){let n=this.buffer,i=this.valueSize,r=e*i+i,o=this.cumulativeWeight;if(o===0){for(let a=0;a!==i;++a)n[r+a]=n[a];o=t}else{o+=t;let a=t/o;this._mixBufferRegion(n,r,0,a,i)}this.cumulativeWeight=o}accumulateAdditive(e){let t=this.buffer,n=this.valueSize,i=n*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(t,i,0,e,n),this.cumulativeWeightAdditive+=e}apply(e){let t=this.valueSize,n=this.buffer,i=e*t+t,r=this.cumulativeWeight,o=this.cumulativeWeightAdditive,a=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,r<1){let c=t*this._origIndex;this._mixBufferRegion(n,i,c,1-r,t)}o>0&&this._mixBufferRegionAdditive(n,i,this._addIndex*t,1,t);for(let c=t,l=t+t;c!==l;++c)if(n[c]!==n[c+t]){a.setValue(n,i);break}}saveOriginalState(){let e=this.binding,t=this.buffer,n=this.valueSize,i=n*this._origIndex;e.getValue(t,i);for(let r=n,o=i;r!==o;++r)t[r]=t[i+r%n];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){let e=this.valueSize*3;this.binding.setValue(this.buffer,e)}_setAdditiveIdentityNumeric(){let e=this._addIndex*this.valueSize,t=e+this.valueSize;for(let n=e;n<t;n++)this.buffer[n]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){let e=this._origIndex*this.valueSize,t=this._addIndex*this.valueSize;for(let n=0;n<this.valueSize;n++)this.buffer[t+n]=this.buffer[e+n]}_select(e,t,n,i,r){if(i>=.5)for(let o=0;o!==r;++o)e[t+o]=e[n+o]}_slerp(e,t,n,i){lt.slerpFlat(e,t,e,t,e,n,i)}_slerpAdditive(e,t,n,i,r){let o=this._workIndex*r;lt.multiplyQuaternionsFlat(e,o,e,t,e,n),lt.slerpFlat(e,t,e,t,e,o,i)}_lerp(e,t,n,i,r){let o=1-i;for(let a=0;a!==r;++a){let c=t+a;e[c]=e[c]*o+e[n+a]*i}}_lerpAdditive(e,t,n,i,r){for(let o=0;o!==r;++o){let a=t+o;e[a]=e[a]+e[n+o]*i}}},lu="\\[\\]\\.:\\/",Gg=new RegExp("["+lu+"]","g"),cu="[^"+lu+"]",Hg="[^"+lu.replace("\\.","")+"]",Vg=/((?:WC+[\/:])*)/.source.replace("WC",cu),Wg=/(WCOD+)?/.source.replace("WCOD",Hg),jg=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",cu),Xg=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",cu),qg=new RegExp("^"+Vg+Wg+jg+Xg+"$"),Yg=["material","materials","bones","map"],Ah=class{constructor(e,t,n){let i=n||tt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,i)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},tt=class s{constructor(e,t,n){this.path=t,this.parsedPath=n||s.parseTrackName(t),this.node=s.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new s.Composite(e,t,n):new s(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Gg,"")}static parseTrackName(e){let t=qg.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let r=n.nodeName.substring(i+1);Yg.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let c=n(a.children);if(c)return c}return null},i=n(e.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)e[t++]=n[i]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,i=t.propertyName,r=t.propertyIndex;if(e||(e=s.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){we("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){Le("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Le("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Le("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===l){l=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Le("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Le("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){Le("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){Le("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let o=e[i];if(o===void 0){let l=t.nodeName;Le("PropertyBinding: Trying to update property for track: "+l+"."+i+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(i==="morphTargetInfluences"){if(!e.geometry){Le("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Le("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};tt.Composite=Ah;tt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};tt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};tt.prototype.GetterByBindingType=[tt.prototype._getValue_direct,tt.prototype._getValue_array,tt.prototype._getValue_arrayElement,tt.prototype._getValue_toArray];tt.prototype.SetterByBindingTypeAndVersioning=[[tt.prototype._setValue_direct,tt.prototype._setValue_direct_setNeedsUpdate,tt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[tt.prototype._setValue_array,tt.prototype._setValue_array_setNeedsUpdate,tt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[tt.prototype._setValue_arrayElement,tt.prototype._setValue_arrayElement_setNeedsUpdate,tt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[tt.prototype._setValue_fromArray,tt.prototype._setValue_fromArray_setNeedsUpdate,tt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Ja=class{constructor(e,t,n=null,i=t.blendMode){this._mixer=e,this._clip=t,this._localRoot=n,this.blendMode=i;let r=t.tracks,o=r.length,a=new Array(o),c={endingStart:Ki,endingEnd:Ki};for(let l=0;l!==o;++l){let h=r[l].createInterpolant(null);a[l]=h,h.settings=c}this._interpolantSettings=c,this._interpolants=a,this._propertyBindings=new Array(o),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._restoreTimeScale=null,this._weightInterpolant=null,this.loop=Bl,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(e){return this._startTime=e,this}setLoop(e,t){return this.loop=e,this.repetitions=t,this}setEffectiveWeight(e){return this.weight=e,this._effectiveWeight=this.enabled?e:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(e){return this._scheduleFading(e,0,1)}fadeOut(e){return this._scheduleFading(e,1,0)}crossFadeFrom(e,t,n=!1){if(e.fadeOut(t),this.fadeIn(t),n===!0){let i=this._clip.duration,r=e._clip.duration,o=r/i,a=i/r;e._restoreTimeScale=e.timeScale,this._restoreTimeScale=this.timeScale,e.warp(1,o,t),this.warp(a,1,t)}return this}crossFadeTo(e,t,n=!1){return e.crossFadeFrom(this,t,n)}stopFading(){let e=this._weightInterpolant;return e!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}setEffectiveTimeScale(e){return this.timeScale=e,this._effectiveTimeScale=this.paused?0:e,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(e){return this.timeScale=this._clip.duration/e,this.stopWarping()}syncWith(e){return this.time=e.time,this.timeScale=e.timeScale,this.stopWarping()}halt(e){return this.warp(this._effectiveTimeScale,0,e)}warp(e,t,n){let i=this._mixer,r=i.time,o=this.timeScale,a=this._timeScaleInterpolant;a===null&&(a=i._lendControlInterpolant(),this._timeScaleInterpolant=a);let c=a.parameterPositions,l=a.sampleValues;return c[0]=r,c[1]=r+n,l[0]=e/o,l[1]=t/o,this}stopWarping(){let e=this._timeScaleInterpolant;return e!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this._restoreTimeScale=null,this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(e,t,n,i){if(!this.enabled){this._updateWeight(e);return}let r=this._startTime;if(r!==null){let c=(e-r)*n;c<0||n===0?t=0:(this._startTime=null,t=n*c)}t*=this._updateTimeScale(e);let o=this._updateTime(t),a=this._updateWeight(e);if(a>0){let c=this._interpolants,l=this._propertyBindings;switch(this.blendMode){case ap:for(let h=0,d=c.length;h!==d;++h)c[h].evaluate(o),l[h].accumulateAdditive(a);break;case zl:default:for(let h=0,d=c.length;h!==d;++h)c[h].evaluate(o),l[h].accumulate(i,a)}}}_updateWeight(e){let t=0;if(this.enabled){t=this.weight;let n=this._weightInterpolant;if(n!==null){let i=n.evaluate(e)[0];t*=i,e>n.parameterPositions[1]&&(this.stopFading(),i===0&&(this.enabled=!1))}}return this._effectiveWeight=t,t}_updateTimeScale(e){let t=0;if(!this.paused){t=this.timeScale;let n=this._timeScaleInterpolant;if(n!==null){let i=n.evaluate(e)[0];t*=i,e>n.parameterPositions[1]&&(t===0?this.paused=!0:(this._restoreTimeScale!==null&&(t=this._restoreTimeScale),this.timeScale=t),this.stopWarping())}}return this._effectiveTimeScale=t,t}_updateTime(e){let t=this._clip.duration,n=this.loop,i=this.time+e,r=this._loopCount,o=n===op;if(e===0)return r===-1?i:o&&(r&1)===1?t-i:i;if(n===Fl){r===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));e:{if(i>=t)i=t;else if(i<0)i=0;else{this.time=i;break e}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:e<0?-1:1})}}else{if(r===-1&&(e>=0?(r=0,this._setEndings(!0,this.repetitions===0,o)):this._setEndings(this.repetitions===0,!0,o)),i>=t||i<0){let a=Math.floor(i/t);i-=t*a,r+=Math.abs(a);let c=this.repetitions-r;if(c<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,i=e>0?t:0,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:e>0?1:-1});else{if(c===1){let l=e<0;this._setEndings(l,!l,o)}else this._setEndings(!1,!1,o);this._loopCount=r,this.time=i,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:a})}}else this._loopCount=r,this.time=i;if(o&&(r&1)===1)return t-i}return i}_setEndings(e,t,n){let i=this._interpolantSettings;n?(i.endingStart=Ji,i.endingEnd=Ji):(e?i.endingStart=this.zeroSlopeAtStart?Ji:Ki:i.endingStart=Gr,t?i.endingEnd=this.zeroSlopeAtEnd?Ji:Ki:i.endingEnd=Gr)}_scheduleFading(e,t,n){let i=this._mixer,r=i.time,o=this._weightInterpolant;o===null&&(o=i._lendControlInterpolant(),this._weightInterpolant=o);let a=o.parameterPositions,c=o.sampleValues;return a[0]=r,c[0]=t,a[1]=r+e,c[1]=n,this}},Kg=new Float32Array(1),co=class extends In{constructor(e){super(),this._root=e,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}_bindAction(e,t){let n=e._localRoot||this._root,i=e._clip.tracks,r=i.length,o=e._propertyBindings,a=e._interpolants,c=n.uuid,l=this._bindingsByRootAndName,h=l[c];h===void 0&&(h={},l[c]=h);for(let d=0;d!==r;++d){let u=i[d],f=u.name,p=h[f];if(p!==void 0)++p.referenceCount,o[d]=p;else{if(p=o[d],p!==void 0){p._cacheIndex===null&&(++p.referenceCount,this._addInactiveBinding(p,c,f));continue}let v=t&&t._propertyBindings[d].binding.parsedPath;p=new Ka(tt.create(n,f,v),u.ValueTypeName,u.getValueSize()),++p.referenceCount,this._addInactiveBinding(p,c,f),o[d]=p}a[d].resultBuffer=p.buffer}}_activateAction(e){if(!this._isActiveAction(e)){if(e._cacheIndex===null){let n=(e._localRoot||this._root).uuid,i=e._clip.uuid,r=this._actionsByClip[i];this._bindAction(e,r&&r.knownActions[0]),this._addInactiveAction(e,i,n)}let t=e._propertyBindings;for(let n=0,i=t.length;n!==i;++n){let r=t[n];r.useCount++===0&&(this._lendBinding(r),r.saveOriginalState())}this._lendAction(e)}}_deactivateAction(e){if(this._isActiveAction(e)){let t=e._propertyBindings;for(let n=0,i=t.length;n!==i;++n){let r=t[n];--r.useCount===0&&(r.restoreOriginalState(),this._takeBackBinding(r))}this._takeBackAction(e)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip={},this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName={},this._controlInterpolants=[],this._nActiveControlInterpolants=0;let e=this;this.stats={actions:{get total(){return e._actions.length},get inUse(){return e._nActiveActions}},bindings:{get total(){return e._bindings.length},get inUse(){return e._nActiveBindings}},controlInterpolants:{get total(){return e._controlInterpolants.length},get inUse(){return e._nActiveControlInterpolants}}}}_isActiveAction(e){let t=e._cacheIndex;return t!==null&&t<this._nActiveActions}_addInactiveAction(e,t,n){let i=this._actions,r=this._actionsByClip,o=r[t];if(o===void 0)o={knownActions:[e],actionByRoot:{}},e._byClipCacheIndex=0,r[t]=o;else{let a=o.knownActions;e._byClipCacheIndex=a.length,a.push(e)}e._cacheIndex=i.length,i.push(e),o.actionByRoot[n]=e}_removeInactiveAction(e){let t=this._actions,n=t[t.length-1],i=e._cacheIndex;n._cacheIndex=i,t[i]=n,t.pop(),e._cacheIndex=null;let r=e._clip.uuid,o=this._actionsByClip,a=o[r],c=a.knownActions,l=c[c.length-1],h=e._byClipCacheIndex;l._byClipCacheIndex=h,c[h]=l,c.pop(),e._byClipCacheIndex=null;let d=a.actionByRoot,u=(e._localRoot||this._root).uuid;delete d[u],c.length===0&&delete o[r],this._removeInactiveBindingsForAction(e)}_removeInactiveBindingsForAction(e){let t=e._propertyBindings;for(let n=0,i=t.length;n!==i;++n){let r=t[n];--r.referenceCount===0&&this._removeInactiveBinding(r)}}_lendAction(e){let t=this._actions,n=e._cacheIndex,i=this._nActiveActions++,r=t[i];e._cacheIndex=i,t[i]=e,r._cacheIndex=n,t[n]=r}_takeBackAction(e){let t=this._actions,n=e._cacheIndex,i=--this._nActiveActions,r=t[i];e._cacheIndex=i,t[i]=e,r._cacheIndex=n,t[n]=r}_addInactiveBinding(e,t,n){let i=this._bindingsByRootAndName,r=this._bindings,o=i[t];o===void 0&&(o={},i[t]=o),o[n]=e,e._cacheIndex=r.length,r.push(e)}_removeInactiveBinding(e){let t=this._bindings,n=e.binding,i=n.rootNode.uuid,r=n.path,o=this._bindingsByRootAndName,a=o[i],c=t[t.length-1],l=e._cacheIndex;c._cacheIndex=l,t[l]=c,t.pop(),delete a[r],Object.keys(a).length===0&&delete o[i]}_lendBinding(e){let t=this._bindings,n=e._cacheIndex,i=this._nActiveBindings++,r=t[i];e._cacheIndex=i,t[i]=e,r._cacheIndex=n,t[n]=r}_takeBackBinding(e){let t=this._bindings,n=e._cacheIndex,i=--this._nActiveBindings,r=t[i];e._cacheIndex=i,t[i]=e,r._cacheIndex=n,t[n]=r}_lendControlInterpolant(){let e=this._controlInterpolants,t=this._nActiveControlInterpolants++,n=e[t];return n===void 0&&(n=new no(new Float32Array(2),new Float32Array(2),1,Kg),n.__cacheIndex=t,e[t]=n),n}_takeBackControlInterpolant(e){let t=this._controlInterpolants,n=e.__cacheIndex,i=--this._nActiveControlInterpolants,r=t[i];e.__cacheIndex=i,t[i]=e,r.__cacheIndex=n,t[n]=r}clipAction(e,t,n){let i=t||this._root,r=i.uuid,o=typeof e=="string"?is.findByName(i,e):e,a=o!==null?o.uuid:e,c=this._actionsByClip[a],l=null;if(n===void 0&&(o!==null?n=o.blendMode:n=zl),c!==void 0){let d=c.actionByRoot[r];if(d!==void 0&&d.blendMode===n)return d;l=c.knownActions[0],o===null&&(o=l._clip)}if(o===null)return null;let h=new Ja(this,o,t,n);return this._bindAction(h,l),this._addInactiveAction(h,a,r),h}existingAction(e,t){let n=t||this._root,i=n.uuid,r=typeof e=="string"?is.findByName(n,e):e,o=r?r.uuid:e,a=this._actionsByClip[o];return a!==void 0&&a.actionByRoot[i]||null}stopAllAction(){let e=this._actions,t=this._nActiveActions;for(let n=t-1;n>=0;--n)e[n].stop();return this}update(e){e*=this.timeScale;let t=this._actions,n=this._nActiveActions,i=this.time+=e,r=Math.sign(e),o=this._accuIndex^=1;for(let l=0;l!==n;++l)t[l]._update(i,e,r,o);let a=this._bindings,c=this._nActiveBindings;for(let l=0;l!==c;++l)a[l].apply(o);return this}setTime(e){this.time=0;for(let t=0;t<this._actions.length;t++)this._actions[t].time=0;return this.update(e)}getRoot(){return this._root}uncacheClip(e){let t=this._actions,n=e.uuid,i=this._actionsByClip,r=i[n];if(r!==void 0){let o=r.knownActions;for(let a=0,c=o.length;a!==c;++a){let l=o[a];this._deactivateAction(l);let h=l._cacheIndex,d=t[t.length-1];l._cacheIndex=null,l._byClipCacheIndex=null,d._cacheIndex=h,t[h]=d,t.pop(),this._removeInactiveBindingsForAction(l)}delete i[n]}}uncacheRoot(e){let t=e.uuid,n=this._actionsByClip;for(let o in n){let a=n[o].actionByRoot,c=a[t];c!==void 0&&(this._deactivateAction(c),this._removeInactiveAction(c))}let i=this._bindingsByRootAndName,r=i[t];if(r!==void 0)for(let o in r){let a=r[o];a.restoreOriginalState(),this._removeInactiveBinding(a)}}uncacheAction(e,t){let n=this.existingAction(e,t);n!==null&&(this._deactivateAction(n),this._removeInactiveAction(n))}};var Of=new Ee,ho=class{constructor(e,t,n=0,i=1/0){this.ray=new Di(e,t),this.near=n,this.far=i,this.camera=null,this.layers=new Ks,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):Le("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Of.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Of),this}intersectObject(e,t=!0,n=[]){return Eh(e,this,n,t),n.sort(kf),n}intersectObjects(e,t=!0,n=[]){for(let i=0,r=e.length;i<r;i++)Eh(e[i],this,n,t);return n.sort(kf),n}};function kf(s,e){return s.distance-e.distance}function Eh(s,e,t,n){let i=!0;if(s.layers.test(e.layers)&&s.raycast(e,t)===!1&&(i=!1),i===!0&&n===!0){let r=s.children;for(let o=0,a=r.length;o<a;o++)Eh(r[o],e,t,!0)}}var Ch=class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,i){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,i)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,i){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=i,this}};function hu(s,e,t,n){let i=Jg(n);switch(t){case Yh:return s*e;case sl:return s*e/i.components*i.byteLength;case rl:return s*e/i.components*i.byteLength;case ki:return s*e*2/i.components*i.byteLength;case ol:return s*e*2/i.components*i.byteLength;case Kh:return s*e*3/i.components*i.byteLength;case Mn:return s*e*4/i.components*i.byteLength;case al:return s*e*4/i.components*i.byteLength;case fo:case po:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*8;case mo:case go:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case cl:case ul:return Math.max(s,16)*Math.max(e,8)/4;case ll:case hl:return Math.max(s,8)*Math.max(e,8)/2;case dl:case fl:case ml:case gl:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*8;case pl:case yo:case yl:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case vl:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case xl:return Math.floor((s+4)/5)*Math.floor((e+3)/4)*16;case bl:return Math.floor((s+4)/5)*Math.floor((e+4)/5)*16;case _l:return Math.floor((s+5)/6)*Math.floor((e+4)/5)*16;case Sl:return Math.floor((s+5)/6)*Math.floor((e+5)/6)*16;case wl:return Math.floor((s+7)/8)*Math.floor((e+4)/5)*16;case Ml:return Math.floor((s+7)/8)*Math.floor((e+5)/6)*16;case Tl:return Math.floor((s+7)/8)*Math.floor((e+7)/8)*16;case Al:return Math.floor((s+9)/10)*Math.floor((e+4)/5)*16;case El:return Math.floor((s+9)/10)*Math.floor((e+5)/6)*16;case Cl:return Math.floor((s+9)/10)*Math.floor((e+7)/8)*16;case Rl:return Math.floor((s+9)/10)*Math.floor((e+9)/10)*16;case Pl:return Math.floor((s+11)/12)*Math.floor((e+9)/10)*16;case Il:return Math.floor((s+11)/12)*Math.floor((e+11)/12)*16;case Ll:case Nl:case Dl:return Math.ceil(s/4)*Math.ceil(e/4)*16;case Ol:case kl:return Math.ceil(s/4)*Math.ceil(e/4)*8;case vo:case Ul:return Math.ceil(s/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Jg(s){switch(s){case sn:case Wh:return{byteLength:1,components:1};case ur:case jh:case Dn:return{byteLength:2,components:1};case nl:case il:return{byteLength:2,components:4};case Nn:case tl:case un:return{byteLength:4,components:1};case Xh:case qh:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?we("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function jp(){let s=null,e=!1,t=null,n=null;function i(r,o){n=s.requestAnimationFrame(i),t(r,o)}return{start:function(){e!==!0&&t!==null&&s!==null&&(n=s.requestAnimationFrame(i),e=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){s=r}}}function $g(s){let e=new WeakMap;function t(a,c){let l=a.array,h=a.usage,d=l.byteLength,u=s.createBuffer();s.bindBuffer(c,u),s.bufferData(c,l,h),a.onUploadCallback();let f;if(l instanceof Float32Array)f=s.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)f=s.HALF_FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?f=s.HALF_FLOAT:f=s.UNSIGNED_SHORT;else if(l instanceof Int16Array)f=s.SHORT;else if(l instanceof Uint32Array)f=s.UNSIGNED_INT;else if(l instanceof Int32Array)f=s.INT;else if(l instanceof Int8Array)f=s.BYTE;else if(l instanceof Uint8Array)f=s.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)f=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:u,type:f,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:d}}function n(a,c,l){let h=c.array,d=c.updateRanges;if(s.bindBuffer(l,a),d.length===0)s.bufferSubData(l,0,h);else{d.sort((f,p)=>f.start-p.start);let u=0;for(let f=1;f<d.length;f++){let p=d[u],v=d[f];v.start<=p.start+p.count+1?p.count=Math.max(p.count,v.start+v.count-p.start):(++u,d[u]=v)}d.length=u+1;for(let f=0,p=d.length;f<p;f++){let v=d[f];s.bufferSubData(l,v.start*h.BYTES_PER_ELEMENT,h,v.start,v.count)}c.clearUpdateRanges()}c.onUploadCallback()}function i(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let c=e.get(a);c&&(s.deleteBuffer(c.buffer),e.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=e.get(a);(!h||h.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let l=e.get(a);if(l===void 0)e.set(a,t(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:i,remove:r,update:o}}var Qg=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,ey=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,ty=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,ny=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,iy=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,sy=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,ry=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,oy=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,ay=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,ly=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,cy=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,hy=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,uy=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,dy=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,fy=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,py=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,my=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,gy=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,yy=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,vy=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,xy=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,by=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,_y=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Sy=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,wy=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,My=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Ty=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Ay=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Ey=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Cy="gl_FragColor = linearToOutputTexel( gl_FragColor );",Ry=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Py=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Iy=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Ly=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Ny=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Dy=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Oy=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,ky=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Uy=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Fy=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,By=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,zy=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Gy=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Hy=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Vy=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,Wy=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,jy=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Xy=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,qy=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Yy=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Ky=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Jy=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Zy=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,$y=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Qy=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,ev=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,tv=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,nv=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,iv=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,sv=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,rv=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,ov=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,av=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,lv=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,cv=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,hv=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,uv=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,dv=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,fv=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,pv=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,mv=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,gv=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,yv=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,vv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,xv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,bv=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,_v=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Sv=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,wv=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Mv=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Tv=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Av=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Ev=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Cv=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Rv=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Pv=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Iv=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Lv=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Nv=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Dv=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,Ov=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,kv=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Uv=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Fv=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Bv=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,zv=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Gv=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Hv=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Vv=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Wv=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,jv=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Xv=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,qv=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Yv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Kv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Jv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Zv=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,$v=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Qv=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ex=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,tx=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,nx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ix=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,sx=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,rx=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,ox=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,ax=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,lx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,cx=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,hx=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,ux=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,dx=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,fx=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,px=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,mx=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,gx=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,yx=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,vx=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,xx=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,bx=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,_x=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Sx=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,wx=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Mx=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Tx=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ax=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Ex=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Cx=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Rx=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Px=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Ix=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,He={alphahash_fragment:Qg,alphahash_pars_fragment:ey,alphamap_fragment:ty,alphamap_pars_fragment:ny,alphatest_fragment:iy,alphatest_pars_fragment:sy,aomap_fragment:ry,aomap_pars_fragment:oy,batching_pars_vertex:ay,batching_vertex:ly,begin_vertex:cy,beginnormal_vertex:hy,bsdfs:uy,iridescence_fragment:dy,bumpmap_pars_fragment:fy,clipping_planes_fragment:py,clipping_planes_pars_fragment:my,clipping_planes_pars_vertex:gy,clipping_planes_vertex:yy,color_fragment:vy,color_pars_fragment:xy,color_pars_vertex:by,color_vertex:_y,common:Sy,defaultnormal_vertex:wy,displacementmap_pars_vertex:My,displacementmap_vertex:Ty,emissivemap_fragment:Ay,emissivemap_pars_fragment:Ey,colorspace_fragment:Cy,colorspace_pars_fragment:Ry,envmap_fragment:Py,envmap_common_pars_fragment:Iy,envmap_pars_fragment:Ly,envmap_pars_vertex:Ny,envmap_physical_pars_fragment:Wy,envmap_vertex:Dy,fog_vertex:Oy,fog_pars_vertex:ky,fog_fragment:Uy,fog_pars_fragment:Fy,gradientmap_pars_fragment:By,lightmap_pars_fragment:zy,lights_lambert_fragment:Gy,lights_lambert_pars_fragment:Hy,lights_pars_begin:Vy,lights_toon_fragment:jy,lights_toon_pars_fragment:Xy,lights_phong_fragment:qy,lights_phong_pars_fragment:Yy,lights_physical_fragment:Ky,lights_physical_pars_fragment:Jy,lights_fragment_begin:Zy,lights_fragment_maps:$y,lights_fragment_end:Qy,lightprobes_pars_fragment:ev,logdepthbuf_fragment:tv,logdepthbuf_pars_fragment:nv,logdepthbuf_pars_vertex:iv,logdepthbuf_vertex:sv,map_fragment:rv,map_pars_fragment:ov,map_particle_fragment:av,map_particle_pars_fragment:lv,metalnessmap_fragment:cv,metalnessmap_pars_fragment:hv,morphinstance_vertex:uv,morphcolor_vertex:dv,morphnormal_vertex:fv,morphtarget_pars_vertex:pv,morphtarget_vertex:mv,normal_fragment_begin:gv,normal_fragment_maps:yv,normal_pars_fragment:vv,normal_pars_vertex:xv,normal_vertex:bv,normalmap_pars_fragment:_v,clearcoat_normal_fragment_begin:Sv,clearcoat_normal_fragment_maps:wv,clearcoat_pars_fragment:Mv,iridescence_pars_fragment:Tv,opaque_fragment:Av,packing:Ev,premultiplied_alpha_fragment:Cv,project_vertex:Rv,dithering_fragment:Pv,dithering_pars_fragment:Iv,roughnessmap_fragment:Lv,roughnessmap_pars_fragment:Nv,shadowmap_pars_fragment:Dv,shadowmap_pars_vertex:Ov,shadowmap_vertex:kv,shadowmask_pars_fragment:Uv,skinbase_vertex:Fv,skinning_pars_vertex:Bv,skinning_vertex:zv,skinnormal_vertex:Gv,specularmap_fragment:Hv,specularmap_pars_fragment:Vv,tonemapping_fragment:Wv,tonemapping_pars_fragment:jv,transmission_fragment:Xv,transmission_pars_fragment:qv,uv_pars_fragment:Yv,uv_pars_vertex:Kv,uv_vertex:Jv,worldpos_vertex:Zv,background_vert:$v,background_frag:Qv,backgroundCube_vert:ex,backgroundCube_frag:tx,cube_vert:nx,cube_frag:ix,depth_vert:sx,depth_frag:rx,distance_vert:ox,distance_frag:ax,equirect_vert:lx,equirect_frag:cx,linedashed_vert:hx,linedashed_frag:ux,meshbasic_vert:dx,meshbasic_frag:fx,meshlambert_vert:px,meshlambert_frag:mx,meshmatcap_vert:gx,meshmatcap_frag:yx,meshnormal_vert:vx,meshnormal_frag:xx,meshphong_vert:bx,meshphong_frag:_x,meshphysical_vert:Sx,meshphysical_frag:wx,meshtoon_vert:Mx,meshtoon_frag:Tx,points_vert:Ax,points_frag:Ex,shadow_vert:Cx,shadow_frag:Rx,sprite_vert:Px,sprite_frag:Ix},fe={common:{diffuse:{value:new Ae(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ne},alphaMap:{value:null},alphaMapTransform:{value:new Ne},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ne}},envmap:{envMap:{value:null},envMapRotation:{value:new Ne},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ne}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ne}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ne},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ne},normalScale:{value:new Be(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ne},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ne}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ne}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ne}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ae(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Ae(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ne},alphaTest:{value:0},uvTransform:{value:new Ne}},sprite:{diffuse:{value:new Ae(16777215)},opacity:{value:1},center:{value:new Be(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ne},alphaMap:{value:null},alphaMapTransform:{value:new Ne},alphaTest:{value:0}}},Jn={basic:{uniforms:Gt([fe.common,fe.specularmap,fe.envmap,fe.aomap,fe.lightmap,fe.fog]),vertexShader:He.meshbasic_vert,fragmentShader:He.meshbasic_frag},lambert:{uniforms:Gt([fe.common,fe.specularmap,fe.envmap,fe.aomap,fe.lightmap,fe.emissivemap,fe.bumpmap,fe.normalmap,fe.displacementmap,fe.fog,fe.lights,{emissive:{value:new Ae(0)},envMapIntensity:{value:1}}]),vertexShader:He.meshlambert_vert,fragmentShader:He.meshlambert_frag},phong:{uniforms:Gt([fe.common,fe.specularmap,fe.envmap,fe.aomap,fe.lightmap,fe.emissivemap,fe.bumpmap,fe.normalmap,fe.displacementmap,fe.fog,fe.lights,{emissive:{value:new Ae(0)},specular:{value:new Ae(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:He.meshphong_vert,fragmentShader:He.meshphong_frag},standard:{uniforms:Gt([fe.common,fe.envmap,fe.aomap,fe.lightmap,fe.emissivemap,fe.bumpmap,fe.normalmap,fe.displacementmap,fe.roughnessmap,fe.metalnessmap,fe.fog,fe.lights,{emissive:{value:new Ae(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:He.meshphysical_vert,fragmentShader:He.meshphysical_frag},toon:{uniforms:Gt([fe.common,fe.aomap,fe.lightmap,fe.emissivemap,fe.bumpmap,fe.normalmap,fe.displacementmap,fe.gradientmap,fe.fog,fe.lights,{emissive:{value:new Ae(0)}}]),vertexShader:He.meshtoon_vert,fragmentShader:He.meshtoon_frag},matcap:{uniforms:Gt([fe.common,fe.bumpmap,fe.normalmap,fe.displacementmap,fe.fog,{matcap:{value:null}}]),vertexShader:He.meshmatcap_vert,fragmentShader:He.meshmatcap_frag},points:{uniforms:Gt([fe.points,fe.fog]),vertexShader:He.points_vert,fragmentShader:He.points_frag},dashed:{uniforms:Gt([fe.common,fe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:He.linedashed_vert,fragmentShader:He.linedashed_frag},depth:{uniforms:Gt([fe.common,fe.displacementmap]),vertexShader:He.depth_vert,fragmentShader:He.depth_frag},normal:{uniforms:Gt([fe.common,fe.bumpmap,fe.normalmap,fe.displacementmap,{opacity:{value:1}}]),vertexShader:He.meshnormal_vert,fragmentShader:He.meshnormal_frag},sprite:{uniforms:Gt([fe.sprite,fe.fog]),vertexShader:He.sprite_vert,fragmentShader:He.sprite_frag},background:{uniforms:{uvTransform:{value:new Ne},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:He.background_vert,fragmentShader:He.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ne}},vertexShader:He.backgroundCube_vert,fragmentShader:He.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:He.cube_vert,fragmentShader:He.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:He.equirect_vert,fragmentShader:He.equirect_frag},distance:{uniforms:Gt([fe.common,fe.displacementmap,{referencePosition:{value:new O},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:He.distance_vert,fragmentShader:He.distance_frag},shadow:{uniforms:Gt([fe.lights,fe.fog,{color:{value:new Ae(0)},opacity:{value:1}}]),vertexShader:He.shadow_vert,fragmentShader:He.shadow_frag}};Jn.physical={uniforms:Gt([Jn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ne},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ne},clearcoatNormalScale:{value:new Be(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ne},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Ne},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ne},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ne},sheen:{value:0},sheenColor:{value:new Ae(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ne},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ne},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ne},transmissionSamplerSize:{value:new Be},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ne},attenuationDistance:{value:0},attenuationColor:{value:new Ae(0)},specularColor:{value:new Ae(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ne},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ne},anisotropyVector:{value:new Be},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ne}}]),vertexShader:He.meshphysical_vert,fragmentShader:He.meshphysical_frag};var Wl={r:0,b:0,g:0},Lx=new Ee,Xp=new Ne;Xp.set(-1,0,0,0,1,0,0,0,1);function Nx(s,e,t,n,i,r){let o=new Ae(0),a=i===!0?0:1,c,l,h=null,d=0,u=null;function f(S){let M=S.isScene===!0?S.background:null;if(M&&M.isTexture){let w=S.backgroundBlurriness>0;M=e.get(M,w)}return M}function p(S){let M=!1,w=f(S);w===null?m(o,a):w&&w.isColor&&(m(w,1),M=!0);let E=s.xr.getEnvironmentBlendMode();E==="additive"?t.buffers.color.setClear(0,0,0,1,r):E==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(s.autoClear||M)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function v(S,M){let w=f(M);w&&w.isCubeTexture?(l===void 0&&(l=new nt(new ir(1,1,1),new Vn({name:"BackgroundCubeMaterial",uniforms:us(Jn.backgroundCube.uniforms),vertexShader:Jn.backgroundCube.vertexShader,fragmentShader:Jn.backgroundCube.fragmentShader,side:Kt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(E,A,y){this.matrixWorld.copyPosition(y.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(l)),l.material.uniforms.envMap.value=w,l.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(Lx.makeRotationFromEuler(M.backgroundRotation)).transpose(),w.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Xp),l.material.toneMapped=Ve.getTransfer(w.colorSpace)!==Ze,(h!==w||d!==w.version||u!==s.toneMapping)&&(l.material.needsUpdate=!0,h=w,d=w.version,u=s.toneMapping),l.layers.enableAll(),S.unshift(l,l.geometry,l.material,0,0,null)):w&&w.isTexture&&(c===void 0&&(c=new nt(new to(2,2),new Vn({name:"BackgroundMaterial",uniforms:us(Jn.background.uniforms),vertexShader:Jn.background.vertexShader,fragmentShader:Jn.background.fragmentShader,side:qn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=w,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.toneMapped=Ve.getTransfer(w.colorSpace)!==Ze,w.matrixAutoUpdate===!0&&w.updateMatrix(),c.material.uniforms.uvTransform.value.copy(w.matrix),(h!==w||d!==w.version||u!==s.toneMapping)&&(c.material.needsUpdate=!0,h=w,d=w.version,u=s.toneMapping),c.layers.enableAll(),S.unshift(c,c.geometry,c.material,0,0,null))}function m(S,M){S.getRGB(Wl,au(s)),t.buffers.color.setClear(Wl.r,Wl.g,Wl.b,M,r)}function g(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(S,M=1){o.set(S),a=M,m(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(S){a=S,m(o,a)},render:p,addToRenderList:v,dispose:g}}function Dx(s,e){let t=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=u(null),r=i,o=!1;function a(L,B,z,P,V){let Y=!1,H=d(L,P,z,B);r!==H&&(r=H,l(r.object)),Y=f(L,P,z,V),Y&&p(L,P,z,V),V!==null&&e.update(V,s.ELEMENT_ARRAY_BUFFER),(Y||o)&&(o=!1,w(L,B,z,P),V!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,e.get(V).buffer))}function c(){return s.createVertexArray()}function l(L){return s.bindVertexArray(L)}function h(L){return s.deleteVertexArray(L)}function d(L,B,z,P){let V=P.wireframe===!0,Y=n[B.id];Y===void 0&&(Y={},n[B.id]=Y);let H=L.isInstancedMesh===!0?L.id:0,te=Y[H];te===void 0&&(te={},Y[H]=te);let j=te[z.id];j===void 0&&(j={},te[z.id]=j);let $=j[V];return $===void 0&&($=u(c()),j[V]=$),$}function u(L){let B=[],z=[],P=[];for(let V=0;V<t;V++)B[V]=0,z[V]=0,P[V]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:B,enabledAttributes:z,attributeDivisors:P,object:L,attributes:{},index:null}}function f(L,B,z,P){let V=r.attributes,Y=B.attributes,H=0,te=z.getAttributes();for(let j in te)if(te[j].location>=0){let Q=V[j],_e=Y[j];if(_e===void 0&&(j==="instanceMatrix"&&L.instanceMatrix&&(_e=L.instanceMatrix),j==="instanceColor"&&L.instanceColor&&(_e=L.instanceColor)),Q===void 0||Q.attribute!==_e||_e&&Q.data!==_e.data)return!0;H++}return r.attributesNum!==H||r.index!==P}function p(L,B,z,P){let V={},Y=B.attributes,H=0,te=z.getAttributes();for(let j in te)if(te[j].location>=0){let Q=Y[j];Q===void 0&&(j==="instanceMatrix"&&L.instanceMatrix&&(Q=L.instanceMatrix),j==="instanceColor"&&L.instanceColor&&(Q=L.instanceColor));let _e={};_e.attribute=Q,Q&&Q.data&&(_e.data=Q.data),V[j]=_e,H++}r.attributes=V,r.attributesNum=H,r.index=P}function v(){let L=r.newAttributes;for(let B=0,z=L.length;B<z;B++)L[B]=0}function m(L){g(L,0)}function g(L,B){let z=r.newAttributes,P=r.enabledAttributes,V=r.attributeDivisors;z[L]=1,P[L]===0&&(s.enableVertexAttribArray(L),P[L]=1),V[L]!==B&&(s.vertexAttribDivisor(L,B),V[L]=B)}function S(){let L=r.newAttributes,B=r.enabledAttributes;for(let z=0,P=B.length;z<P;z++)B[z]!==L[z]&&(s.disableVertexAttribArray(z),B[z]=0)}function M(L,B,z,P,V,Y,H){H===!0?s.vertexAttribIPointer(L,B,z,V,Y):s.vertexAttribPointer(L,B,z,P,V,Y)}function w(L,B,z,P){v();let V=P.attributes,Y=z.getAttributes(),H=B.defaultAttributeValues;for(let te in Y){let j=Y[te];if(j.location>=0){let $=V[te];if($===void 0&&(te==="instanceMatrix"&&L.instanceMatrix&&($=L.instanceMatrix),te==="instanceColor"&&L.instanceColor&&($=L.instanceColor)),$!==void 0){let Q=$.normalized,_e=$.itemSize,Oe=e.get($);if(Oe===void 0)continue;let K=Oe.buffer,pe=Oe.type,ve=Oe.bytesPerElement,Ce=pe===s.INT||pe===s.UNSIGNED_INT||$.gpuType===tl;if($.isInterleavedBufferAttribute){let me=$.data,Ue=me.isInterleavedBuffer===!0?me.stride:me.itemSize,vt=$.offset;if(me.isInstancedInterleavedBuffer||me.isInstancedBufferAttribute){for(let Pe=0;Pe<j.locationSize;Pe++)g(j.location+Pe,me.meshPerAttribute);L.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=me.meshPerAttribute*me.count)}else for(let Pe=0;Pe<j.locationSize;Pe++)m(j.location+Pe);s.bindBuffer(s.ARRAY_BUFFER,K);for(let Pe=0;Pe<j.locationSize;Pe++)M(j.location+Pe,_e/j.locationSize,pe,Q,Ue*ve,(vt+_e/j.locationSize*Pe)*ve,Ce)}else{if($.isInstancedBufferAttribute){for(let me=0;me<j.locationSize;me++)g(j.location+me,$.meshPerAttribute);L.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=$.meshPerAttribute*$.count)}else for(let me=0;me<j.locationSize;me++)m(j.location+me);s.bindBuffer(s.ARRAY_BUFFER,K);for(let me=0;me<j.locationSize;me++)M(j.location+me,_e/j.locationSize,pe,Q,_e*ve,_e/j.locationSize*me*ve,Ce)}}else if(H!==void 0){let Q=H[te];if(Q!==void 0)switch(Q.length){case 2:s.vertexAttrib2fv(j.location,Q);break;case 3:s.vertexAttrib3fv(j.location,Q);break;case 4:s.vertexAttrib4fv(j.location,Q);break;default:s.vertexAttrib1fv(j.location,Q)}}}}S()}function E(){N();for(let L in n){let B=n[L];for(let z in B){let P=B[z];for(let V in P){let Y=P[V];for(let H in Y)h(Y[H].object),delete Y[H];delete P[V]}}delete n[L]}}function A(L){if(n[L.id]===void 0)return;let B=n[L.id];for(let z in B){let P=B[z];for(let V in P){let Y=P[V];for(let H in Y)h(Y[H].object),delete Y[H];delete P[V]}}delete n[L.id]}function y(L){for(let B in n){let z=n[B];for(let P in z){let V=z[P];if(V[L.id]===void 0)continue;let Y=V[L.id];for(let H in Y)h(Y[H].object),delete Y[H];delete V[L.id]}}}function _(L){for(let B in n){let z=n[B],P=L.isInstancedMesh===!0?L.id:0,V=z[P];if(V!==void 0){for(let Y in V){let H=V[Y];for(let te in H)h(H[te].object),delete H[te];delete V[Y]}delete z[P],Object.keys(z).length===0&&delete n[B]}}}function N(){C(),o=!0,r!==i&&(r=i,l(r.object))}function C(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:a,reset:N,resetDefaultState:C,dispose:E,releaseStatesOfGeometry:A,releaseStatesOfObject:_,releaseStatesOfProgram:y,initAttributes:v,enableAttribute:m,disableUnusedAttributes:S}}function Ox(s,e,t){let n;function i(c){n=c}function r(c,l){s.drawArrays(n,c,l),t.update(l,n,1)}function o(c,l,h){h!==0&&(s.drawArraysInstanced(n,c,l,h),t.update(l,n,h))}function a(c,l,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,l,0,h);let u=0;for(let f=0;f<h;f++)u+=l[f];t.update(u,n,1)}this.setMode=i,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function kx(s,e,t,n){let i;function r(){if(i!==void 0)return i;if(e.has("EXT_texture_filter_anisotropic")===!0){let y=e.get("EXT_texture_filter_anisotropic");i=s.getParameter(y.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(y){return!(y!==Mn&&n.convert(y)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(y){let _=y===Dn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(y!==sn&&y!==un&&!_&&n.convert(y)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function c(y){if(y==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";y="mediump"}return y==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",h=c(l);h!==l&&(we("WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),u=t.logarithmicDepthBuffer===!0&&d===!1;t.reversedDepthBuffer===!0&&d===!1&&we("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&d===!0&&we("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),p=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=s.getParameter(s.MAX_TEXTURE_SIZE),m=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),g=s.getParameter(s.MAX_VERTEX_ATTRIBS),S=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),M=s.getParameter(s.MAX_VARYING_VECTORS),w=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),E=s.getParameter(s.MAX_SAMPLES),A=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:p,maxTextureSize:v,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:S,maxVaryings:M,maxFragmentUniforms:w,maxSamples:E,samples:A}}function Ux(s){let e=this,t=null,n=0,i=!1,r=!1,o=new cn,a=new Ne,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(d,u){let f=d.length!==0||u||n!==0||i;return i=u,n=d.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,u){t=h(d,u,0)},this.setState=function(d,u,f){let p=d.clippingPlanes,v=d.clipIntersection,m=d.clipShadows,g=s.get(d);if(!i||p===null||p.length===0||r&&!m)r?h(null):l();else{let S=r?0:n,M=S*4,w=g.clippingState||null;c.value=w,w=h(p,u,M,f);for(let E=0;E!==M;++E)w[E]=t[E];g.clippingState=w,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=S}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(d,u,f,p){let v=d!==null?d.length:0,m=null;if(v!==0){if(m=c.value,p!==!0||m===null){let g=f+v*4,S=u.matrixWorldInverse;a.getNormalMatrix(S),(m===null||m.length<g)&&(m=new Float32Array(g));for(let M=0,w=f;M!==v;++M,w+=4)o.copy(d[M]).applyMatrix4(S,a),o.normal.toArray(m,w),m[w+3]=o.constant}c.value=m,c.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,m}}var So=class extends hn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},i=[n,n,n,n,n,n];this.texture=new $r(i),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new ir(5,5,5),r=new Vn({name:"CubemapFromEquirect",uniforms:us(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Kt,blending:os});r.uniforms.tEquirect.value=t;let o=new nt(i,r),a=t.minFilter;return t.minFilter===wn&&(t.minFilter=Mt),new or(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,i=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,i);e.setRenderTarget(r)}},Mp=256,Fx=3,Bx=20,qp=256,Yp=16,zx=3,Gx=new O,Hx=new Ae,Xl=class s{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new or(1,10,null),this._boxMesh=new nt(new ir(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,i=100,r={}){let{size:o=256,position:a=Gx}=r,c=this._renderer;this._setSize(o);let l=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let d=c.autoClear,u=c.autoClearColor,f=c.autoClearDepth,p=c.autoClearStencil,v=e.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,v===null&&(e.background=c.getClearColor(Hx));let m=new or(n,i,h);return m.position.copy(a),m.update(c,e),c.autoClear=d,c.autoClearColor=u,c.autoClearDepth=f,c.autoClearStencil=p,e.background=v,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(l,t)),this._applyPMREM(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ep(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ap(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Mp,su(e))}_fromTexture(e,t){e.mapping===ls||e.mapping===cr?this._setSize(e.image.length===0?Mp:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=Tp(e,!1,!1),n=Math.log2(e)-Fx;for(let i=0;i<=n;i++)t.texture.mipmaps.push({width:e>>i,height:e>>i});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Tp(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let i=this._boxMesh,r=this._cubeCamera;i.material=n,r.renderTarget=e,r.activeMipmapLevel=t;let o=e.width>>t;e.viewport.set(0,0,o,o),r.update(this._renderer,i),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===ls||e.mapping===cr?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ep()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Ap()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=Vx(),this._integrationMaterial=Wx());let t=this._cubeSize,n=e.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/Yp);for(let o=0;o<=n;o++){let a=s.lodToRoughness(o,n);if(o>n-zx)r.roughness.value=a,this._renderCube(e,o,this._integrationMaterial);else{let c=a>0?Math.log2(t)+.5*Math.log2(6/(qp*Math.pow(a,4)))+.5:0;i.roughness.value=a,i.lodBias.value=c,this._renderCube(e,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=jx());let n=this._blurMaterial,i=n.uniforms,r=this._sourceTarget;i.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,i.envMap.value=r.texture,this._renderCube(e,0,n),i.envMap.value=e.texture,this._renderCube(r,0,n)}};function Tp(s,e,t){return new So(s,{minFilter:wn,generateMipmaps:e,type:Dn,colorSpace:Xt,depthBuffer:t})}function wo(s,e,t){return new Vn({name:s,uniforms:e,vertexShader:He.cube_vert,fragmentShader:t,side:Kt,blending:os,depthTest:!1,depthWrite:!1})}function Vx(){return wo("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${qp}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Wx(){return wo("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Yp}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function jx(){return wo("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Bx}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Ap(){return wo("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Ep(){return wo("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Xx(s){let e=new WeakMap,t=new WeakMap,n=null;function i(u,f=!1){return u==null?null:f?o(u):r(u)}function r(u){if(u&&u.isTexture){let f=u.mapping;if(f===$a||f===Qa)if(e.has(u)){let p=e.get(u).texture;return a(p,u.mapping)}else{let p=u.image;if(p&&p.height>0){let v=new So(p.height);return v.fromEquirectangularTexture(s,u),e.set(u,v),u.addEventListener("dispose",l),a(v.texture,u.mapping)}else return null}}return u}function o(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){let f=u.mapping,p=f===$a||f===Qa,v=f===ls||f===cr;if(p||v){let m=t.get(u),g=m!==void 0?m.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==g)return n===null&&(n=new Xl(s)),m=p?n.fromEquirectangular(u,m):n.fromCubemap(u,m),m.texture.pmremVersion=u.pmremVersion,t.set(u,m),m.texture;if(m!==void 0)return m.texture;{let S=u.image;return p&&S&&S.height>0||v&&S&&c(S)?(n===null&&(n=new Xl(s)),m=p?n.fromEquirectangular(u):n.fromCubemap(u),m.texture.pmremVersion=u.pmremVersion,t.set(u,m),u.addEventListener("dispose",h),m.texture):null}}}return u}function a(u,f){return f===$a?u.mapping=ls:f===Qa&&(u.mapping=cr),u}function c(u){let f=0,p=6;for(let v=0;v<p;v++)u[v]!==void 0&&f++;return f===p}function l(u){let f=u.target;f.removeEventListener("dispose",l);let p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function h(u){let f=u.target;f.removeEventListener("dispose",h);let p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function d(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:i,dispose:d}}function qx(s){let e={};function t(n){if(e[n]!==void 0)return e[n];let i=s.getExtension(n);return e[n]=i,i}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let i=t(n);return i===null&&Zi("WebGLRenderer: "+n+" extension not supported."),i}}}function Yx(s,e,t,n){let i={},r=new WeakMap,o=new FinalizationRegistry(p=>delete i[p]);function a(p){c(p.target)}function c(p){p.index!==null&&e.remove(p.index);for(let m in p.attributes)e.remove(p.attributes[m]);p.removeEventListener("dispose",a),delete i[p.id],o.unregister(p);let v=r.get(p);v&&(e.remove(v),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,t.memory.geometries--}function l(p,v){return i[v.id]!==void 0||(v.addEventListener("dispose",a),i[v.id]=new WeakRef(v),o.register(v,v.id,v),t.memory.geometries++),v}function h(p){let v=p.attributes;for(let m in v)e.update(v[m],s.ARRAY_BUFFER)}function d(p){let v=p.index,m=p.attributes.position,g=0;if(m===void 0)return;let S=v!==null?v.array.length:m.array.length/3-1,M=m.count>=65535?qr:Xr,w=new M(Math.ceil(S/3)*6,1),E=w.array;if(v!==null){let y=v.array;g=v.version;for(let _=0,N=0;_<S;_+=3){let C=y[_+0],L=y[_+1],B=y[_+2];E[N++]=C,E[N++]=L,E[N++]=L,E[N++]=B,E[N++]=B,E[N++]=C}}else{g=m.version;for(let y=0,_=0;y<S;y+=3){let N=y+0,C=y+1,L=y+2;E[_++]=N,E[_++]=C,E[_++]=C,E[_++]=L,E[_++]=L,E[_++]=N}}w.version=g;let A=r.get(p);A&&e.remove(A),r.set(p,w)}function u(p){let v=r.get(p);if(v){let m=p.index;m!==null&&v.version<m.version&&d(p)}else d(p);return r.get(p)}function f(){for(let p in i){let v=i[p].deref();v!==void 0&&c(v)}}return{get:l,update:h,getWireframeAttribute:u,dispose:f}}function Kx(s,e,t){let n;function i(d){n=d}let r,o;function a(d){r=d.type,o=d.bytesPerElement}function c(d,u){s.drawElements(n,u,r,d*o),t.update(u,n,1)}function l(d,u,f){f!==0&&(s.drawElementsInstanced(n,u,r,d*o,f),t.update(u,n,f))}function h(d,u,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,d,0,f);let v=0;for(let m=0;m<f;m++)v+=u[m];t.update(v,n,1)}this.setMode=i,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=h}function Jx(s){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(t.calls++,o){case s.TRIANGLES:t.triangles+=a*(r/3);break;case s.LINES:t.lines+=a*(r/2);break;case s.LINE_STRIP:t.lines+=a*(r-1);break;case s.LINE_LOOP:t.lines+=a*r;break;case s.POINTS:t.points+=a*r;break;default:Le("WebGLInfo: Unknown draw mode:",o);break}}function i(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:i,update:n}}function Zx(s,e,t){let n=new WeakMap,i=new et;function r(o,a,c){let l=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,d=h!==void 0?h.length:0,u=n.get(a);if(u===void 0||u.count!==d){let N=function(){y.dispose(),n.delete(a),a.removeEventListener("dispose",N)};u!==void 0&&u.texture.dispose();let f=a.morphAttributes.position!==void 0,p=a.morphAttributes.normal!==void 0,v=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],g=a.morphAttributes.normal||[],S=a.morphAttributes.color||[],M=0;f===!0&&(M=1),p===!0&&(M=2),v===!0&&(M=3);let w=a.attributes.position.count*M,E=1;w>e.maxTextureSize&&(E=Math.ceil(w/e.maxTextureSize),w=e.maxTextureSize);let A=new Float32Array(w*E*4*d),y=new Wr(A,w,E,d);y.type=un,y.needsUpdate=!0;let _=M*4;for(let C=0;C<d;C++){let L=m[C],B=g[C],z=S[C],P=w*E*4*C;for(let V=0;V<L.count;V++){let Y=V*_;f===!0&&(i.fromBufferAttribute(L,V),A[P+Y+0]=i.x,A[P+Y+1]=i.y,A[P+Y+2]=i.z,A[P+Y+3]=0),p===!0&&(i.fromBufferAttribute(B,V),A[P+Y+4]=i.x,A[P+Y+5]=i.y,A[P+Y+6]=i.z,A[P+Y+7]=0),v===!0&&(i.fromBufferAttribute(z,V),A[P+Y+8]=i.x,A[P+Y+9]=i.y,A[P+Y+10]=i.z,A[P+Y+11]=z.itemSize===4?i.w:1)}}u={count:d,texture:y,size:new Be(w,E)},n.set(a,u),a.addEventListener("dispose",N)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(s,"morphTexture",o.morphTexture,t);else{let f=0;for(let v=0;v<l.length;v++)f+=l[v];let p=a.morphTargetsRelative?1:1-f;c.getUniforms().setValue(s,"morphTargetBaseInfluence",p),c.getUniforms().setValue(s,"morphTargetInfluences",l)}c.getUniforms().setValue(s,"morphTargetsTexture",u.texture,t),c.getUniforms().setValue(s,"morphTargetsTextureSize",u.size)}return{update:r}}function $x(s,e,t,n,i){let r=new WeakMap;function o(l){let h=i.render.frame,d=l.geometry,u=e.get(l,d);if(r.get(u)!==h&&(e.update(u),r.set(u,h)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==h&&(t.update(l.instanceMatrix,s.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,s.ARRAY_BUFFER),r.set(l,h))),l.isSkinnedMesh){let f=l.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return u}function a(){r=new WeakMap}function c(l){let h=l.target;h.removeEventListener("dispose",c),n.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:o,dispose:a}}var Qx={[kh]:"LINEAR_TONE_MAPPING",[Uh]:"REINHARD_TONE_MAPPING",[Fh]:"CINEON_TONE_MAPPING",[Bh]:"ACES_FILMIC_TONE_MAPPING",[Gh]:"AGX_TONE_MAPPING",[Hh]:"NEUTRAL_TONE_MAPPING",[zh]:"CUSTOM_TONE_MAPPING"};function e0(s,e,t,n,i,r){let o=new hn(e,t,{type:s,depthBuffer:i,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,c=null,l=null,h=new Qt;h.setAttribute("position",new jt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new jt([0,2,0,0,2,0],2));let d=new Ba({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),u=new nt(h,d),f=new pi(-1,1,1,-1,0,1),p=null,v=null,m=!1,g,S=null,M=[],w=!1;this.setSize=function(E,A){o.setSize(E,A),a!==null&&a.setSize(E,A),c!==null&&c.setSize(E,A);for(let y=0;y<M.length;y++){let _=M[y];_.setSize&&_.setSize(E,A)}},this.setEffects=function(E){M=E,w=M.length>0&&M[0].isRenderPass===!0;let A=o.width,y=o.height;M.length>0&&a===null&&(a=new hn(A,y,{type:Dn,depthBuffer:!1,stencilBuffer:!1}),c=new hn(A,y,{type:Dn,depthBuffer:!1,stencilBuffer:!1}));let _=i===!0&&M.some(N=>N.needsDepthTexture===!0);_!==(o.depthTexture!==null)&&(_===!0&&l===null&&(l=new ci(A,y),r===!0&&(l.format=gi,l.type=hs)),o.dispose(),o.depthTexture=_?l:null,o.resolveDepthBuffer=_,o.storeMultisampledDepthBuffer=_);for(let N=0;N<M.length;N++){let C=M[N];C.setSize&&C.setSize(A,y),_&&C.needsDepthTexture===!0&&C.setDepthTexture&&C.setDepthTexture(l)}},this.begin=function(E,A){if(m||E.toneMapping===Sn&&M.length===0)return!1;if(S=A,A!==null){let y=A.width,_=A.height;(o.width!==y||o.height!==_)&&this.setSize(y,_)}return w===!1&&E.setRenderTarget(o),g=E.toneMapping,E.toneMapping=Sn,!0},this.hasRenderPass=function(){return w},this.end=function(E,A){E.toneMapping=g,m=!0;let y=o,_=a;for(let N=0;N<M.length;N++){let C=M[N];C.enabled!==!1&&(C.render(E,_,y,A),C.needsSwap!==!1&&(y=_,_=_===a?c:a))}if(p!==E.outputColorSpace||v!==E.toneMapping){p=E.outputColorSpace,v=E.toneMapping,d.defines={},Ve.getTransfer(p)===Ze&&(d.defines.SRGB_TRANSFER="");let N=Qx[v];N&&(d.defines[N]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=y.texture,E.setRenderTarget(S),E.render(u,f),S=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),c!==null&&c.dispose(),h.dispose(),d.dispose()}}var Kp=new mt,Jp=new ci(1,1),Zp=new Qr(1),$p=new Wr,Qp=new Oa,em=new $r,Cp=[],Rp=[],Pp=new Float32Array(16),Ip=new Float32Array(9),Lp=new Float32Array(4);function pr(s,e,t){let n=s[0];if(n<=0||n>0)return s;let i=e*t,r=Cp[i];if(r===void 0&&(r=new Float32Array(i),Cp[i]=r),e!==0){n.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,s[o].toArray(r,a)}return r}function Tt(s,e){if(s.length!==e.length)return!1;for(let t=0,n=s.length;t<n;t++)if(s[t]!==e[t])return!1;return!0}function At(s,e){for(let t=0,n=e.length;t<n;t++)s[t]=e[t]}function Yl(s,e){let t=Rp[e];t===void 0&&(t=new Int32Array(e),Rp[e]=t);for(let n=0;n!==e;++n)t[n]=s.allocateTextureUnit();return t}function t0(s,e){let t=this.cache;t[0]!==e&&(s.uniform1f(this.addr,e),t[0]=e)}function n0(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Tt(t,e))return;s.uniform2fv(this.addr,e),At(t,e)}}function i0(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(s.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Tt(t,e))return;s.uniform3fv(this.addr,e),At(t,e)}}function s0(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Tt(t,e))return;s.uniform4fv(this.addr,e),At(t,e)}}function r0(s,e){let t=this.cache,n=e.elements;if(n===void 0){if(Tt(t,e))return;s.uniformMatrix2fv(this.addr,!1,e),At(t,e)}else{if(Tt(t,n))return;Lp.set(n),s.uniformMatrix2fv(this.addr,!1,Lp),At(t,n)}}function o0(s,e){let t=this.cache,n=e.elements;if(n===void 0){if(Tt(t,e))return;s.uniformMatrix3fv(this.addr,!1,e),At(t,e)}else{if(Tt(t,n))return;Ip.set(n),s.uniformMatrix3fv(this.addr,!1,Ip),At(t,n)}}function a0(s,e){let t=this.cache,n=e.elements;if(n===void 0){if(Tt(t,e))return;s.uniformMatrix4fv(this.addr,!1,e),At(t,e)}else{if(Tt(t,n))return;Pp.set(n),s.uniformMatrix4fv(this.addr,!1,Pp),At(t,n)}}function l0(s,e){let t=this.cache;t[0]!==e&&(s.uniform1i(this.addr,e),t[0]=e)}function c0(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Tt(t,e))return;s.uniform2iv(this.addr,e),At(t,e)}}function h0(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Tt(t,e))return;s.uniform3iv(this.addr,e),At(t,e)}}function u0(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Tt(t,e))return;s.uniform4iv(this.addr,e),At(t,e)}}function d0(s,e){let t=this.cache;t[0]!==e&&(s.uniform1ui(this.addr,e),t[0]=e)}function f0(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Tt(t,e))return;s.uniform2uiv(this.addr,e),At(t,e)}}function p0(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Tt(t,e))return;s.uniform3uiv(this.addr,e),At(t,e)}}function m0(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Tt(t,e))return;s.uniform4uiv(this.addr,e),At(t,e)}}function Kl(s){return s.version===0&&(s.compareFunction=Qh,s.needsUpdate=!0),s}function g0(s,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?r=Kl(Jp):r=Kp,t.setTexture2D(e||r,i)}function y0(s,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),t.setTexture3D(e||Qp,i)}function v0(s,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_CUBE_SHADOW?r=Kl(Zp):r=em,t.setTextureCube(e||r,i)}function x0(s,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),t.setTexture2DArray(e||$p,i)}function b0(s){switch(s){case 5126:return t0;case 35664:return n0;case 35665:return i0;case 35666:return s0;case 35674:return r0;case 35675:return o0;case 35676:return a0;case 5124:case 35670:return l0;case 35667:case 35671:return c0;case 35668:case 35672:return h0;case 35669:case 35673:return u0;case 5125:return d0;case 36294:return f0;case 36295:return p0;case 36296:return m0;case 35678:case 36198:case 36298:case 36306:case 35682:return g0;case 35679:case 36299:case 36307:return y0;case 35680:case 36300:case 36308:case 36293:return v0;case 36289:case 36303:case 36311:case 36292:return x0}}function _0(s,e){s.uniform1fv(this.addr,e)}function S0(s,e){let t=pr(e,this.size,2);s.uniform2fv(this.addr,t)}function w0(s,e){let t=pr(e,this.size,3);s.uniform3fv(this.addr,t)}function M0(s,e){let t=pr(e,this.size,4);s.uniform4fv(this.addr,t)}function T0(s,e){let t=pr(e,this.size,4);s.uniformMatrix2fv(this.addr,!1,t)}function A0(s,e){let t=pr(e,this.size,9);s.uniformMatrix3fv(this.addr,!1,t)}function E0(s,e){let t=pr(e,this.size,16);s.uniformMatrix4fv(this.addr,!1,t)}function C0(s,e){s.uniform1iv(this.addr,e)}function R0(s,e){s.uniform2iv(this.addr,e)}function P0(s,e){s.uniform3iv(this.addr,e)}function I0(s,e){s.uniform4iv(this.addr,e)}function L0(s,e){s.uniform1uiv(this.addr,e)}function N0(s,e){s.uniform2uiv(this.addr,e)}function D0(s,e){s.uniform3uiv(this.addr,e)}function O0(s,e){s.uniform4uiv(this.addr,e)}function k0(s,e,t){let n=this.cache,i=e.length,r=Yl(t,i);Tt(n,r)||(s.uniform1iv(this.addr,r),At(n,r));let o;this.type===s.SAMPLER_2D_SHADOW?o=Kl(Jp):o=Kp;for(let a=0;a!==i;++a)t.setTexture2D(e[a]||o,r[a])}function U0(s,e,t){let n=this.cache,i=e.length,r=Yl(t,i);Tt(n,r)||(s.uniform1iv(this.addr,r),At(n,r));for(let o=0;o!==i;++o)t.setTexture3D(e[o]||Qp,r[o])}function F0(s,e,t){let n=this.cache,i=e.length,r=Yl(t,i);Tt(n,r)||(s.uniform1iv(this.addr,r),At(n,r));let o;this.type===s.SAMPLER_CUBE_SHADOW?o=Kl(Zp):o=em;for(let a=0;a!==i;++a)t.setTextureCube(e[a]||o,r[a])}function B0(s,e,t){let n=this.cache,i=e.length,r=Yl(t,i);Tt(n,r)||(s.uniform1iv(this.addr,r),At(n,r));for(let o=0;o!==i;++o)t.setTexture2DArray(e[o]||$p,r[o])}function z0(s){switch(s){case 5126:return _0;case 35664:return S0;case 35665:return w0;case 35666:return M0;case 35674:return T0;case 35675:return A0;case 35676:return E0;case 5124:case 35670:return C0;case 35667:case 35671:return R0;case 35668:case 35672:return P0;case 35669:case 35673:return I0;case 5125:return L0;case 36294:return N0;case 36295:return D0;case 36296:return O0;case 35678:case 36198:case 36298:case 36306:case 35682:return k0;case 35679:case 36299:case 36307:return U0;case 35680:case 36300:case 36308:case 36293:return F0;case 36289:case 36303:case 36311:case 36292:return B0}}var fu=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=b0(t.type)}},pu=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=z0(t.type)}},mu=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let i=this.seq;for(let r=0,o=i.length;r!==o;++r){let a=i[r];a.setValue(e,t[a.id],n)}}},uu=/(\w+)(\])?(\[|\.)?/g;function Np(s,e){s.seq.push(e),s.map[e.id]=e}function G0(s,e,t){let n=s.name,i=n.length;for(uu.lastIndex=0;;){let r=uu.exec(n),o=uu.lastIndex,a=r[1],c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===i){Np(t,l===void 0?new fu(a,s,e):new pu(a,s,e));break}else{let d=t.map[a];d===void 0&&(d=new mu(a),Np(t,d)),t=d}}}var fr=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){let a=e.getActiveUniform(t,o),c=e.getUniformLocation(t,a.name);G0(a,c,this)}let i=[],r=[];for(let o of this.seq)o.type===e.SAMPLER_2D_SHADOW||o.type===e.SAMPLER_CUBE_SHADOW||o.type===e.SAMPLER_2D_ARRAY_SHADOW?i.push(o):r.push(o);i.length>0&&(this.seq=i.concat(r))}setValue(e,t,n,i){let r=this.map[t];r!==void 0&&r.setValue(e,n,i)}setOptional(e,t,n){let i=t[n];i!==void 0&&this.setValue(e,n,i)}static upload(e,t,n,i){for(let r=0,o=t.length;r!==o;++r){let a=t[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(e,c.value,i)}}static seqWithValue(e,t){let n=[];for(let i=0,r=e.length;i!==r;++i){let o=e[i];o.id in t&&n.push(o)}return n}};function Dp(s,e,t){let n=s.createShader(e);return s.shaderSource(n,t),s.compileShader(n),n}var H0=37297,V0=0;function W0(s,e){let t=s.split(`
`),n=[],i=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=i;o<r;o++){let a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}var Op=new Ne;function j0(s){Ve._getMatrix(Op,Ve.workingColorSpace,s);let e=`mat3( ${Op.elements.map(t=>t.toFixed(4))} )`;switch(Ve.getTransfer(s)){case Hr:return[e,"LinearTransferOETF"];case Ze:return[e,"sRGBTransferOETF"];default:return we("WebGLProgram: Unsupported color space: ",s),[e,"LinearTransferOETF"]}}function kp(s,e,t){let n=s.getShaderParameter(e,s.COMPILE_STATUS),r=(s.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+W0(s.getShaderSource(e),a)}else return r}function X0(s,e){let t=j0(e);return[`vec4 ${s}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var q0={[kh]:"Linear",[Uh]:"Reinhard",[Fh]:"Cineon",[Bh]:"ACESFilmic",[Gh]:"AgX",[Hh]:"Neutral",[zh]:"Custom"};function Y0(s,e){let t=q0[e];return t===void 0?(we("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var jl=new O;function K0(){Ve.getLuminanceCoefficients(jl);let s=jl.x.toFixed(4),e=jl.y.toFixed(4),t=jl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function J0(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(_o).join(`
`)}function Z0(s){let e=[];for(let t in s){let n=s[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function $0(s,e){let t={},n=s.getProgramParameter(e,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){let r=s.getActiveAttrib(e,i),o=r.name,a=1;r.type===s.FLOAT_MAT2&&(a=2),r.type===s.FLOAT_MAT3&&(a=3),r.type===s.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:s.getAttribLocation(e,o),locationSize:a}}return t}function _o(s){return s!==""}function Up(s,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Fp(s,e){return s.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Q0=/^[ \t]*#include +<([\w\d./]+)>/gm;function gu(s){return s.replace(Q0,eb)}function eb(s,e){let t=He[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return gu(t)}var tb=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Bp(s){return s.replace(tb,nb)}function nb(s,e,t,n){let i="";for(let r=parseInt(e);r<parseInt(t);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function zp(s){let e=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?e+=`
#define HIGH_PRECISION`:s.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var ib={[uo]:"SHADOWMAP_TYPE_PCF",[ar]:"SHADOWMAP_TYPE_VSM"};function sb(s){return ib[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var rb={[cr]:"ENVMAP_MODE_REFRACTION"};function ob(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":rb[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}var ab={[Oh]:"ENVMAP_BLENDING_MULTIPLY",[ip]:"ENVMAP_BLENDING_MIX",[sp]:"ENVMAP_BLENDING_ADD"};function lb(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":ab[s.combine]||"ENVMAP_BLENDING_NONE"}function cb(s,e,t,n){let i=s.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,c=sb(t),l=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=ob(t),d=lb(t),u=J0(t),f=Z0(r),p=i.createProgram(),v,m,g=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(v=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(_o).join(`
`),v.length>0&&(v+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(_o).join(`
`),m.length>0&&(m+=`
`)):(v=[zp(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(_o).join(`
`),m=[zp(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+h:"",t.envMap?"#define "+d:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Sn?"#define TONE_MAPPING":"",t.toneMapping!==Sn?He.tonemapping_pars_fragment:"",t.toneMapping!==Sn?Y0("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",He.colorspace_pars_fragment,X0("linearToOutputTexel",t.outputColorSpace),K0(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(_o).join(`
`)),o=gu(o),o=Up(o,t),o=Fp(o,t),a=gu(a),a=Up(a,t),a=Fp(a,t),o=Bp(o),a=Bp(a),t.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,v=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+v,m=["#define varying in",t.glslVersion===nu?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===nu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let S=g+v+o,M=g+m+a,w=Dp(i,i.VERTEX_SHADER,S),E=Dp(i,i.FRAGMENT_SHADER,M);i.attachShader(p,w),i.attachShader(p,E),t.index0AttributeName!==void 0?i.bindAttribLocation(p,0,t.index0AttributeName):t.hasPositionAttribute===!0&&i.bindAttribLocation(p,0,"position"),i.linkProgram(p);function A(C){if(s.debug.checkShaderErrors){let L=i.getProgramInfoLog(p)||"",B=i.getShaderInfoLog(w)||"",z=i.getShaderInfoLog(E)||"",P=L.trim(),V=B.trim(),Y=z.trim(),H=!0,te=!0;if(i.getProgramParameter(p,i.LINK_STATUS)===!1)if(H=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,p,w,E);else{let j=kp(i,w,"vertex"),$=kp(i,E,"fragment");Le("WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(p,i.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+P+`
`+j+`
`+$)}else P!==""?we("WebGLProgram: Program Info Log:",P):(V===""||Y==="")&&(te=!1);te&&(C.diagnostics={runnable:H,programLog:P,vertexShader:{log:V,prefix:v},fragmentShader:{log:Y,prefix:m}})}i.deleteShader(w),i.deleteShader(E),y=new fr(i,p),_=$0(i,p)}let y;this.getUniforms=function(){return y===void 0&&A(this),y};let _;this.getAttributes=function(){return _===void 0&&A(this),_};let N=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return N===!1&&(N=i.getProgramParameter(p,H0)),N},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(p),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=V0++,this.cacheKey=e,this.usedTimes=1,this.program=p,this.vertexShader=w,this.fragmentShader=E,this}var hb=0,yu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let i=this._getShaderCacheForMaterial(e);return i.has(t)===!1&&(i.add(t),t.usedTimes++),i.has(n)===!1&&(i.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new vu(e),t.set(e,n)),n}},vu=class{constructor(e){this.id=hb++,this.code=e,this.usedTimes=0}};function ub(s){return s===ki||s===yo||s===vo}function db(s,e,t,n,i,r){let o=new Ks,a=new yu,c=new Set,l=[],h=new Map,d=n.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(y){return c.add(y),y===0?"uv":`uv${y}`}function p(y,_,N,C,L,B){let z=C.fog,P=L.geometry,V=y.isMeshStandardMaterial||y.isMeshLambertMaterial||y.isMeshPhongMaterial?C.environment:null,Y=y.isMeshStandardMaterial||y.isMeshLambertMaterial&&!y.envMap||y.isMeshPhongMaterial&&!y.envMap,H=e.get(y.envMap||V,Y),te=u[y.type],j=n.precision;y.precision!==null&&(j=n.getMaxPrecision(y.precision),j!==y.precision&&we("WebGLProgram.getParameters:",y.precision,"not supported, using",j,"instead."));let $=P.morphAttributes.position||P.morphAttributes.normal||P.morphAttributes.color,Q=$!==void 0?$.length:0,_e=0;P.morphAttributes.position!==void 0&&(_e=1),P.morphAttributes.normal!==void 0&&(_e=2),P.morphAttributes.color!==void 0&&(_e=3);let Oe,K,pe,ve;if(te){let de=Jn[te];Oe=de.vertexShader,K=de.fragmentShader}else{Oe=y.vertexShader,K=y.fragmentShader;let de=a.getVertexShaderStage(y),Qe=a.getFragmentShaderStage(y);a.update(y,de,Qe),pe=de.id,ve=Qe.id}let Ce=s.getRenderTarget(),me=s.state.buffers.depth.getReversed(),Ue=L.isInstancedMesh===!0,vt=L.isBatchedMesh===!0,Pe=!!y.map,$e=!!y.matcap,it=!!H,Xe=it&&H.isPMREMTexture===!0,It=!!y.aoMap,_t=!!y.lightMap,Jt=!!y.bumpMap&&y.wireframe===!1,ct=!!y.normalMap,On=!!y.displacementMap,Et=!!y.emissiveMap,dn=!!y.metalnessMap,fn=!!y.roughnessMap,pn=y.anisotropy>0,D=y.clearcoat>0,mn=y.diffuseRoughness>0,ot=y.dispersion>0,at=y.retroreflectivity>0,ue=y.iridescence>0,St=y.sheen>0,Re=y.transmission>0,De=pn&&!!y.anisotropyMap,T=D&&!!y.clearcoatMap,x=D&&!!y.clearcoatNormalMap,U=D&&!!y.clearcoatRoughnessMap,ee=mn&&!!y.diffuseRoughnessMap,Z=ue&&!!y.iridescenceMap,se=ue&&!!y.iridescenceThicknessMap,ce=St&&!!y.sheenColorMap,X=St&&!!y.sheenRoughnessMap,q=!!y.specularMap,oe=!!y.specularColorMap,R=!!y.specularIntensityMap,J=Re&&!!y.transmissionMap,W=Re&&!!y.thicknessMap,ae=!!y.gradientMap,ie=!!y.alphaMap,re=y.alphaTest>0,Me=!!y.alphaHash,ze=!!y.extensions,ne=Sn;y.toneMapped&&(Ce===null||Ce.isXRRenderTarget===!0)&&(ne=s.toneMapping);let Te=Xe?H.isCompressedCubeTexture?H.image[0].mipmaps:H.mipmaps:null,Fe={shaderID:te,shaderType:y.type,shaderName:y.name,vertexShader:Oe,fragmentShader:K,defines:y.defines,customVertexShaderID:pe,customFragmentShaderID:ve,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:j,batching:vt,batchingColor:vt&&L._colorsTexture!==null,instancing:Ue,instancingColor:Ue&&L.instanceColor!==null,instancingMorph:Ue&&L.morphTexture!==null,outputColorSpace:Ce===null?s.outputColorSpace:Ce.isXRRenderTarget===!0?Ce.texture.colorSpace:Ve.workingColorSpace,alphaToCoverage:!!y.alphaToCoverage,map:Pe,matcap:$e,envMap:it,envMapMode:it&&H.mapping,envMapPMREM:Xe,envMapMaxLod:Xe?Te.length-1:null,envMapSize:Xe?Te[0].width:null,aoMap:It,lightMap:_t,bumpMap:Jt,normalMap:ct,displacementMap:On,emissiveMap:Et,normalMapObjectSpace:ct&&y.normalMapType===cp,normalMapTangentSpace:ct&&y.normalMapType===Gl,packedNormalMap:ct&&y.normalMapType===Gl&&ub(y.normalMap.format),metalnessMap:dn,roughnessMap:fn,anisotropy:pn,anisotropyMap:De,clearcoat:D,clearcoatMap:T,clearcoatNormalMap:x,clearcoatRoughnessMap:U,diffuseRoughness:mn,diffuseRoughnessMap:ee,dispersion:ot,retroreflection:at,iridescence:ue,iridescenceMap:Z,iridescenceThicknessMap:se,sheen:St,sheenColorMap:ce,sheenRoughnessMap:X,specularMap:q,specularColorMap:oe,specularIntensityMap:R,transmission:Re,transmissionMap:J,thicknessMap:W,gradientMap:ae,opaque:y.transparent===!1&&y.blending===lr&&y.alphaToCoverage===!1,alphaMap:ie,alphaTest:re,alphaHash:Me,combine:y.combine,mapUv:Pe&&f(y.map.channel),aoMapUv:It&&f(y.aoMap.channel),lightMapUv:_t&&f(y.lightMap.channel),bumpMapUv:Jt&&f(y.bumpMap.channel),normalMapUv:ct&&f(y.normalMap.channel),displacementMapUv:On&&f(y.displacementMap.channel),emissiveMapUv:Et&&f(y.emissiveMap.channel),metalnessMapUv:dn&&f(y.metalnessMap.channel),roughnessMapUv:fn&&f(y.roughnessMap.channel),anisotropyMapUv:De&&f(y.anisotropyMap.channel),clearcoatMapUv:T&&f(y.clearcoatMap.channel),clearcoatNormalMapUv:x&&f(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:U&&f(y.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ee&&f(y.diffuseRoughnessMap.channel),iridescenceMapUv:Z&&f(y.iridescenceMap.channel),iridescenceThicknessMapUv:se&&f(y.iridescenceThicknessMap.channel),sheenColorMapUv:ce&&f(y.sheenColorMap.channel),sheenRoughnessMapUv:X&&f(y.sheenRoughnessMap.channel),specularMapUv:q&&f(y.specularMap.channel),specularColorMapUv:oe&&f(y.specularColorMap.channel),specularIntensityMapUv:R&&f(y.specularIntensityMap.channel),transmissionMapUv:J&&f(y.transmissionMap.channel),thicknessMapUv:W&&f(y.thicknessMap.channel),alphaMapUv:ie&&f(y.alphaMap.channel),vertexTangents:!!P.attributes.tangent&&(ct||pn),vertexNormals:!!P.attributes.normal,vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!P.attributes.color&&P.attributes.color.itemSize===4,pointsUvs:L.isPoints===!0&&!!P.attributes.uv&&(Pe||ie),fog:!!z,useFog:y.fog===!0,fogExp2:!!z&&z.isFogExp2,flatShading:y.wireframe===!1&&(y.flatShading===!0||P.attributes.normal===void 0&&ct===!1&&(y.isMeshLambertMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isMeshPhysicalMaterial)),sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:me,skinning:L.isSkinnedMesh===!0,hasPositionAttribute:P.attributes.position!==void 0,morphTargets:P.morphAttributes.position!==void 0,morphNormals:P.morphAttributes.normal!==void 0,morphColors:P.morphAttributes.color!==void 0,morphTargetsCount:Q,morphTextureStride:_e,numSunLights:_.sun.length,numDirLights:_.directional.length,numPointLights:_.point.length,numSpotLights:_.spot.length,numSpotLightMaps:_.spotLightMap.length,numRectAreaLights:_.rectArea.length,numHemiLights:_.hemi.length,numSunLightShadows:_.sunShadowMap.length,numDirLightShadows:_.directionalShadowMap.length,numPointLightShadows:_.pointShadowMap.length,numSpotLightShadows:_.spotShadowMap.length,numSpotLightShadowsWithMaps:_.numSpotLightShadowsWithMaps,numLightProbes:_.numLightProbes,numLightProbeGrids:B.filter(de=>de.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:y.dithering,shadowMapEnabled:s.shadowMap.enabled&&N.length>0,shadowMapType:s.shadowMap.type,toneMapping:ne,decodeVideoTexture:Pe&&y.map.isVideoTexture===!0&&Ve.getTransfer(y.map.colorSpace)===Ze,decodeVideoTextureEmissive:Et&&y.emissiveMap.isVideoTexture===!0&&Ve.getTransfer(y.emissiveMap.colorSpace)===Ze,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===nn,flipSided:y.side===Kt,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionClipCullDistance:ze&&y.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ze&&y.extensions.multiDraw===!0||vt)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()};return Fe.vertexUv1s=c.has(1),Fe.vertexUv2s=c.has(2),Fe.vertexUv3s=c.has(3),c.clear(),Fe}function v(y){let _=[];if(y.shaderID?_.push(y.shaderID):(_.push(y.customVertexShaderID),_.push(y.customFragmentShaderID)),y.defines!==void 0)for(let N in y.defines)_.push(N),_.push(y.defines[N]);return y.isRawShaderMaterial===!1&&(m(_,y),g(_,y),_.push(s.outputColorSpace)),_.push(y.customProgramCacheKey),_.join()}function m(y,_){y.push(_.precision),y.push(_.outputColorSpace),y.push(_.envMapMode),y.push(_.envMapPMREM),y.push(_.envMapMaxLod),y.push(_.envMapSize),y.push(_.mapUv),y.push(_.alphaMapUv),y.push(_.lightMapUv),y.push(_.aoMapUv),y.push(_.bumpMapUv),y.push(_.normalMapUv),y.push(_.displacementMapUv),y.push(_.emissiveMapUv),y.push(_.metalnessMapUv),y.push(_.roughnessMapUv),y.push(_.anisotropyMapUv),y.push(_.clearcoatMapUv),y.push(_.clearcoatNormalMapUv),y.push(_.clearcoatRoughnessMapUv),y.push(_.diffuseRoughnessMapUv),y.push(_.iridescenceMapUv),y.push(_.iridescenceThicknessMapUv),y.push(_.sheenColorMapUv),y.push(_.sheenRoughnessMapUv),y.push(_.specularMapUv),y.push(_.specularColorMapUv),y.push(_.specularIntensityMapUv),y.push(_.transmissionMapUv),y.push(_.thicknessMapUv),y.push(_.combine),y.push(_.fogExp2),y.push(_.sizeAttenuation),y.push(_.morphTargetsCount),y.push(_.numSunLights),y.push(_.numDirLights),y.push(_.numPointLights),y.push(_.numSpotLights),y.push(_.numSpotLightMaps),y.push(_.numHemiLights),y.push(_.numRectAreaLights),y.push(_.numSunLightShadows),y.push(_.numDirLightShadows),y.push(_.numPointLightShadows),y.push(_.numSpotLightShadows),y.push(_.numSpotLightShadowsWithMaps),y.push(_.numLightProbes),y.push(_.numLightProbeGrids),y.push(_.shadowMapType),y.push(_.toneMapping),y.push(_.numClippingPlanes),y.push(_.numClipIntersection),y.push(_.depthPacking)}function g(y,_){o.disableAll(),_.instancing&&o.enable(0),_.instancingColor&&o.enable(1),_.instancingMorph&&o.enable(2),_.matcap&&o.enable(3),_.envMap&&o.enable(4),_.normalMapObjectSpace&&o.enable(5),_.normalMapTangentSpace&&o.enable(6),_.clearcoat&&o.enable(7),_.iridescence&&o.enable(8),_.alphaTest&&o.enable(9),_.vertexColors&&o.enable(10),_.vertexAlphas&&o.enable(11),_.vertexUv1s&&o.enable(12),_.vertexUv2s&&o.enable(13),_.vertexUv3s&&o.enable(14),_.vertexTangents&&o.enable(15),_.anisotropy&&o.enable(16),_.alphaHash&&o.enable(17),_.batching&&o.enable(18),_.dispersion&&o.enable(19),_.retroreflection&&o.enable(24),_.diffuseRoughness&&o.enable(25),_.batchingColor&&o.enable(20),_.gradientMap&&o.enable(21),_.packedNormalMap&&o.enable(22),_.vertexNormals&&o.enable(23),y.push(o.mask),o.disableAll(),_.fog&&o.enable(0),_.useFog&&o.enable(1),_.flatShading&&o.enable(2),_.logarithmicDepthBuffer&&o.enable(3),_.reversedDepthBuffer&&o.enable(4),_.skinning&&o.enable(5),_.morphTargets&&o.enable(6),_.morphNormals&&o.enable(7),_.morphColors&&o.enable(8),_.premultipliedAlpha&&o.enable(9),_.shadowMapEnabled&&o.enable(10),_.doubleSided&&o.enable(11),_.flipSided&&o.enable(12),_.useDepthPacking&&o.enable(13),_.dithering&&o.enable(14),_.transmission&&o.enable(15),_.sheen&&o.enable(16),_.opaque&&o.enable(17),_.pointsUvs&&o.enable(18),_.decodeVideoTexture&&o.enable(19),_.decodeVideoTextureEmissive&&o.enable(20),_.alphaToCoverage&&o.enable(21),_.numLightProbeGrids>0&&o.enable(22),_.hasPositionAttribute&&o.enable(23),y.push(o.mask)}function S(y){let _=u[y.type],N;if(_){let C=Jn[_];N=_p.clone(C.uniforms)}else N=y.uniforms;return N}function M(y,_){let N=h.get(_);return N!==void 0?++N.usedTimes:(N=new cb(s,_,y,i),l.push(N),h.set(_,N)),N}function w(y){if(--y.usedTimes===0){let _=l.indexOf(y);l[_]=l[l.length-1],l.pop(),h.delete(y.cacheKey),y.destroy()}}function E(y){a.remove(y)}function A(){a.dispose()}return{getParameters:p,getProgramCacheKey:v,getUniforms:S,acquireProgram:M,releaseProgram:w,releaseShaderCache:E,programs:l,dispose:A}}function fb(){let s=new WeakMap;function e(o){return s.has(o)}function t(o){let a=s.get(o);return a===void 0&&(a={},s.set(o,a)),a}function n(o){s.delete(o)}function i(o,a,c){s.get(o)[a]=c}function r(){s=new WeakMap}return{has:e,get:t,remove:n,update:i,dispose:r}}function pb(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.material.id!==e.material.id?s.material.id-e.material.id:s.materialVariant!==e.materialVariant?s.materialVariant-e.materialVariant:s.z!==e.z?s.z-e.z:s.id-e.id}function Gp(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.z!==e.z?e.z-s.z:s.id-e.id}function Hp(){let s=[],e=0,t=[],n=[],i=[];function r(){e=0,t.length=0,n.length=0,i.length=0}function o(u){let f=0;return u.isInstancedMesh&&(f+=2),u.isSkinnedMesh&&(f+=1),f}function a(u,f,p,v,m,g){let S=s[e];return S===void 0?(S={id:u.id,object:u,geometry:f,material:p,materialVariant:o(u),groupOrder:v,renderOrder:u.renderOrder,z:m,group:g},s[e]=S):(S.id=u.id,S.object=u,S.geometry=f,S.material=p,S.materialVariant=o(u),S.groupOrder=v,S.renderOrder=u.renderOrder,S.z=m,S.group=g),e++,S}function c(u,f,p,v,m,g,S){S.reversedDepth===!0&&(m=-m);let M=a(u,f,p,v,m,g);p.transmission>0?n.push(M):p.transparent===!0?i.push(M):t.push(M)}function l(u,f,p,v,m,g){let S=a(u,f,p,v,m,g);p.transmission>0?n.unshift(S):p.transparent===!0?i.unshift(S):t.unshift(S)}function h(u,f){t.length>1&&t.sort(u||pb),n.length>1&&n.sort(f||Gp),i.length>1&&i.sort(f||Gp)}function d(){for(let u=e,f=s.length;u<f;u++){let p=s[u];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:n,transparent:i,init:r,push:c,unshift:l,finish:d,sort:h}}function mb(){let s=new WeakMap;function e(n,i){let r=s.get(n),o;return r===void 0?(o=new Hp,s.set(n,[o])):i>=r.length?(o=new Hp,r.push(o)):o=r[i],o}function t(){s=new WeakMap}return{get:e,dispose:t}}function gb(){let s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new O,color:new Ae};break;case"SpotLight":t={position:new O,direction:new O,color:new Ae,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new O,color:new Ae,distance:0,decay:0};break;case"HemisphereLight":t={direction:new O,skyColor:new Ae,groundColor:new Ae};break;case"RectAreaLight":t={color:new Ae,position:new O,halfWidth:new O,halfHeight:new O};break}return s[e.id]=t,t}}}function yb(){let s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Be};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Be};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Be,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[e.id]=t,t}}}var vb=0;function xb(s,e){return(e.castShadow?2:0)-(s.castShadow?2:0)+(e.map?1:0)-(s.map?1:0)}function bb(s){let e=new gb,t=yb(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new O);let i=new O,r=new Ee,o=new Ee;function a(l){let h=0,d=0,u=0;for(let B=0;B<9;B++)n.probe[B].set(0,0,0);let f=0,p=0,v=0,m=0,g=0,S=0,M=0,w=0,E=0,A=0,y=0,_=0,N=0,C=0;l.sort(xb);for(let B=0,z=l.length;B<z;B++){let P=l[B],V=P.color,Y=P.intensity,H=P.distance,te=null;if(P.shadow&&P.shadow.map&&(P.shadow.map.texture.format===ki?te=P.shadow.map.texture:te=P.shadow.map.depthTexture||P.shadow.map.texture),P.isAmbientLight)h+=V.r*Y,d+=V.g*Y,u+=V.b*Y;else if(P.isLightProbe){for(let j=0;j<9;j++)n.probe[j].addScaledVector(P.sh.coefficients[j],Y);C++}else if(P.isSunLight){let j=e.get(P);if(j.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let $=P.shadow,Q=t.get(P);Q.shadowIntensity=$.intensity,Q.shadowBias=$.bias,Q.shadowNormalBias=$.normalBias,Q.shadowRadius=$.radius,Q.shadowMapSize.copy($.mapSize).multiply($.getFrameExtents()),n.sunShadow[p]=Q,n.sunShadowMap[p]=te;let _e=$.getViewportCount();for(let Oe=0;Oe<_e;Oe++)n.sunShadowMatrix[v+Oe]=$.getMatrix(Oe),n.sunShadowCascade[v+Oe]=$._cascadeData[Oe];v+=_e,p++}n.sun[f]=j,f++}else if(P.isDirectionalLight){let j=e.get(P);if(j.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let $=P.shadow,Q=t.get(P);Q.shadowIntensity=$.intensity,Q.shadowBias=$.bias,Q.shadowNormalBias=$.normalBias,Q.shadowRadius=$.radius,Q.shadowMapSize=$.mapSize,n.directionalShadow[m]=Q,n.directionalShadowMap[m]=te,n.directionalShadowMatrix[m]=P.shadow.matrix,E++}n.directional[m]=j,m++}else if(P.isSpotLight){let j=e.get(P);j.position.setFromMatrixPosition(P.matrixWorld),j.color.copy(V).multiplyScalar(Y),j.distance=H,j.coneCos=Math.cos(P.angle),j.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),j.decay=P.decay,n.spot[S]=j;let $=P.shadow;if(P.map&&(n.spotLightMap[_]=P.map,_++,$.updateMatrices(P),P.castShadow&&N++),n.spotLightMatrix[S]=$.matrix,P.castShadow){let Q=t.get(P);Q.shadowIntensity=$.intensity,Q.shadowBias=$.bias,Q.shadowNormalBias=$.normalBias,Q.shadowRadius=$.radius,Q.shadowMapSize=$.mapSize,n.spotShadow[S]=Q,n.spotShadowMap[S]=te,y++}S++}else if(P.isRectAreaLight){let j=e.get(P);j.color.copy(V).multiplyScalar(Y),j.halfWidth.set(P.width*.5,0,0),j.halfHeight.set(0,P.height*.5,0),n.rectArea[M]=j,M++}else if(P.isPointLight){let j=e.get(P);if(j.color.copy(P.color).multiplyScalar(P.intensity),j.distance=P.distance,j.decay=P.decay,P.castShadow){let $=P.shadow,Q=t.get(P);Q.shadowIntensity=$.intensity,Q.shadowBias=$.bias,Q.shadowNormalBias=$.normalBias,Q.shadowRadius=$.radius,Q.shadowMapSize=$.mapSize,Q.shadowCameraNear=$.camera.near,Q.shadowCameraFar=$.camera.far,n.pointShadow[g]=Q,n.pointShadowMap[g]=te,n.pointShadowMatrix[g]=P.shadow.matrix,A++}n.point[g]=j,g++}else if(P.isHemisphereLight){let j=e.get(P);j.skyColor.copy(P.color).multiplyScalar(Y),j.groundColor.copy(P.groundColor).multiplyScalar(Y),n.hemi[w]=j,w++}}M>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=fe.LTC_FLOAT_1,n.rectAreaLTC2=fe.LTC_FLOAT_2):(n.rectAreaLTC1=fe.LTC_HALF_1,n.rectAreaLTC2=fe.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=d,n.ambient[2]=u;let L=n.hash;(L.sunLength!==f||L.directionalLength!==m||L.pointLength!==g||L.spotLength!==S||L.rectAreaLength!==M||L.hemiLength!==w||L.numSunShadows!==p||L.numDirectionalShadows!==E||L.numPointShadows!==A||L.numSpotShadows!==y||L.numSpotMaps!==_||L.numLightProbes!==C)&&(n.sun.length=f,n.directional.length=m,n.spot.length=S,n.rectArea.length=M,n.point.length=g,n.hemi.length=w,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=v,n.sunShadowCascade.length=v,n.directionalShadow.length=E,n.directionalShadowMap.length=E,n.directionalShadowMatrix.length=E,n.pointShadow.length=A,n.pointShadowMap.length=A,n.pointShadowMatrix.length=A,n.spotShadow.length=y,n.spotShadowMap.length=y,n.spotLightMatrix.length=y+_-N,n.spotLightMap.length=_,n.numSpotLightShadowsWithMaps=N,n.numLightProbes=C,L.sunLength=f,L.directionalLength=m,L.pointLength=g,L.spotLength=S,L.rectAreaLength=M,L.hemiLength=w,L.numSunShadows=p,L.numDirectionalShadows=E,L.numPointShadows=A,L.numSpotShadows=y,L.numSpotMaps=_,L.numLightProbes=C,n.version=vb++)}function c(l,h){let d=0,u=0,f=0,p=0,v=0,m=0,g=h.matrixWorldInverse;for(let S=0,M=l.length;S<M;S++){let w=l[S];if(w.isSunLight){let E=n.sun[d];E.direction.setFromMatrixPosition(w.matrixWorld),E.direction.transformDirection(g),d++}else if(w.isDirectionalLight){let E=n.directional[u];E.direction.setFromMatrixPosition(w.matrixWorld),i.setFromMatrixPosition(w.target.matrixWorld),E.direction.sub(i),E.direction.transformDirection(g),u++}else if(w.isSpotLight){let E=n.spot[p];E.position.setFromMatrixPosition(w.matrixWorld),E.position.applyMatrix4(g),E.direction.setFromMatrixPosition(w.matrixWorld),i.setFromMatrixPosition(w.target.matrixWorld),E.direction.sub(i),E.direction.transformDirection(g),p++}else if(w.isRectAreaLight){let E=n.rectArea[v];E.position.setFromMatrixPosition(w.matrixWorld),E.position.applyMatrix4(g),o.identity(),r.copy(w.matrixWorld),r.premultiply(g),o.extractRotation(r),E.halfWidth.set(w.width*.5,0,0),E.halfHeight.set(0,w.height*.5,0),E.halfWidth.applyMatrix4(o),E.halfHeight.applyMatrix4(o),v++}else if(w.isPointLight){let E=n.point[f];E.position.setFromMatrixPosition(w.matrixWorld),E.position.applyMatrix4(g),f++}else if(w.isHemisphereLight){let E=n.hemi[m];E.direction.setFromMatrixPosition(w.matrixWorld),E.direction.transformDirection(g),m++}}}return{setup:a,setupView:c,state:n}}function Vp(s){let e=new bb(s),t=[],n=[],i=[];function r(d){h.camera=d,t.length=0,n.length=0,i.length=0}function o(d){d.isLightProbeGrid?i.push(d):t.push(d)}function a(d){n.push(d)}function c(){e.setup(t),i.sort((d,u)=>d.priority-u.priority||d.id-u.id)}function l(d){e.setupView(t,d)}let h={lightsArray:t,shadowsArray:n,lightProbeGridArray:i,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:a}}function _b(s){let e=new WeakMap;function t(i,r=0){let o=e.get(i),a;return o===void 0?(a=new Vp(s),e.set(i,[a])):r>=o.length?(a=new Vp(s),o.push(a)):a=o[r],a}function n(){e=new WeakMap}return{get:t,dispose:n}}var Sb=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,wb=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Mb=[new O(1,0,0),new O(-1,0,0),new O(0,1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1)],Tb=[new O(0,-1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1),new O(0,-1,0),new O(0,-1,0)],Wp=new Ee,bo=new O,du=new O;function Ab(s,e,t){let n=new Hn,i=new Be,r=new Be,o=new et,a=new za,c=new Ga,l={},h=t.maxTextureSize,d={[qn]:Kt,[Kt]:qn,[nn]:nn},u=new Vn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Be},radius:{value:4}},vertexShader:Sb,fragmentShader:wb}),f=u.clone();f.defines.HORIZONTAL_PASS=1;let p=new Qt;p.setAttribute("position",new Ot(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new nt(p,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=uo;let g=this.type;this.render=function(A,y,_){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||A.length===0)return;this.type===Za&&(we("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=uo);let N=s.getRenderTarget(),C=s.getActiveCubeFace(),L=s.getActiveMipmapLevel(),B=s.state;B.setBlending(os),B.buffers.depth.getReversed()===!0?B.buffers.color.setClear(0,0,0,0):B.buffers.color.setClear(1,1,1,1),B.buffers.depth.setTest(!0),B.setScissorTest(!1);let z=g!==this.type;z&&y.traverse(function(P){P.material&&(Array.isArray(P.material)?P.material.forEach(V=>V.needsUpdate=!0):P.material.needsUpdate=!0)});for(let P=0,V=A.length;P<V;P++){let Y=A[P],H=Y.shadow;if(H===void 0){we("WebGLShadowMap:",Y,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;i.copy(H.mapSize);let te=H.getFrameExtents();i.multiply(te),r.copy(H.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/te.x),i.x=r.x*te.x,H.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/te.y),i.y=r.y*te.y,H.mapSize.y=r.y));let j=s.state.buffers.depth.getReversed();if(H.camera._reversedDepth=j,H.map===null||z===!0){if(H.map!==null&&(H.map.depthTexture!==null&&(H.map.depthTexture.dispose(),H.map.depthTexture=null),H.map.dispose()),this.type===ar){if(Y.isPointLight){we("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}H.map=new hn(i.x,i.y,{format:ki,type:Dn,minFilter:Mt,magFilter:Mt,generateMipmaps:!1}),H.map.texture.name=Y.name+".shadowMap",H.map.depthTexture=new ci(i.x,i.y,un),H.map.depthTexture.name=Y.name+".shadowMapDepth",H.map.depthTexture.format=oi,H.map.depthTexture.compareFunction=null,H.map.depthTexture.minFilter=yt,H.map.depthTexture.magFilter=yt}else Y.isPointLight?(H.map=new So(i.x),H.map.depthTexture=new Qr(i.x,Nn)):(H.map=new hn(i.x,i.y),H.map.depthTexture=new ci(i.x,i.y,Nn)),H.map.depthTexture.name=Y.name+".shadowMap",H.map.depthTexture.format=oi,this.type===uo?(H.map.depthTexture.compareFunction=j?$h:Zh,H.map.depthTexture.minFilter=Mt,H.map.depthTexture.magFilter=Mt):(H.map.depthTexture.compareFunction=null,H.map.depthTexture.minFilter=yt,H.map.depthTexture.magFilter=yt);H.camera.updateProjectionMatrix()}H.map.isWebGLCubeRenderTarget!==!0&&(H.map.width!==i.x||H.map.height!==i.y)&&H.map.setSize(i.x,i.y);let $=H.map.isWebGLCubeRenderTarget?6:H.getViewportCount();Y.isPointLight!==!0&&H.updateMatrices(Y,_);let Q=(H.camera.layers.mask&4294967294)!==0?H.camera.layers:_.layers;for(let _e=0;_e<$;_e++){let Oe=H.getCamera(_e);if(Y.isPointLight){let K=H.camera,pe=H.matrix,ve=Y.distance||K.far;ve!==K.far&&(K.far=ve,K.updateProjectionMatrix()),bo.setFromMatrixPosition(Y.matrixWorld),K.position.copy(bo),du.copy(K.position),du.add(Mb[_e]),K.up.copy(Tb[_e]),K.lookAt(du),K.updateMatrixWorld(),pe.makeTranslation(-bo.x,-bo.y,-bo.z),Wp.multiplyMatrices(K.projectionMatrix,K.matrixWorldInverse),H._frustum.setFromProjectionMatrix(Wp,K.coordinateSystem,K.reversedDepth)}if(H.map.isWebGLCubeRenderTarget)s.setRenderTarget(H.map,_e),s.clear();else{_e===0&&(s.setRenderTarget(H.map),s.clear());let K=H.getViewport(_e);o.set(r.x*K.x,r.y*K.y,r.x*K.z,r.y*K.w),B.viewport(o)}n=H.getFrustum(_e),w(y,_,Oe,Y,Q,this.type)}H.isPointLightShadow!==!0&&this.type===ar&&S(H,_),H.needsUpdate=!1}g=this.type,m.needsUpdate=!1,s.setRenderTarget(N,C,L)};function S(A,y){let _=e.update(v);u.defines.VSM_SAMPLES!==A.blurSamples&&(u.defines.VSM_SAMPLES=A.blurSamples,f.defines.VSM_SAMPLES=A.blurSamples,u.needsUpdate=!0,f.needsUpdate=!0),A.mapPass===null?A.mapPass=new hn(i.x,i.y,{format:ki,type:Dn}):(A.mapPass.width!==A.map.width||A.mapPass.height!==A.map.height)&&A.mapPass.setSize(A.map.width,A.map.height),u.uniforms.shadow_pass.value=A.map.depthTexture,u.uniforms.resolution.value.set(A.map.width,A.map.height),u.uniforms.radius.value=A.radius,s.setRenderTarget(A.mapPass),s.clear(),s.renderBufferDirect(y,null,_,u,v,null),f.uniforms.shadow_pass.value=A.mapPass.texture,f.uniforms.resolution.value.set(A.map.width,A.map.height),f.uniforms.radius.value=A.radius,s.setRenderTarget(A.map),s.clear(),s.renderBufferDirect(y,null,_,f,v,null)}function M(A,y,_,N){let C=null,L=_.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(L!==void 0)C=L;else if(C=_.isPointLight===!0?c:a,s.localClippingEnabled&&y.clipShadows===!0&&Array.isArray(y.clippingPlanes)&&y.clippingPlanes.length!==0||y.displacementMap&&y.displacementScale!==0||y.alphaMap&&y.alphaTest>0||y.map&&y.alphaTest>0||y.alphaToCoverage===!0){let B=C.uuid,z=y.uuid,P=l[B];P===void 0&&(P={},l[B]=P);let V=P[z];V===void 0&&(V=C.clone(),P[z]=V,y.addEventListener("dispose",E)),C=V}if(C.visible=y.visible,C.wireframe=y.wireframe,N===ar?C.side=y.shadowSide!==null?y.shadowSide:y.side:C.side=y.shadowSide!==null?y.shadowSide:d[y.side],C.alphaMap=y.alphaMap,C.alphaTest=y.alphaToCoverage===!0?.5:y.alphaTest,C.map=y.map,C.clipShadows=y.clipShadows,C.clippingPlanes=y.clippingPlanes,C.clipIntersection=y.clipIntersection,C.displacementMap=y.displacementMap,C.displacementScale=y.displacementScale,C.displacementBias=y.displacementBias,C.wireframeLinewidth=y.wireframeLinewidth,C.linewidth=y.linewidth,_.isPointLight===!0&&C.isMeshDistanceMaterial===!0){let B=s.properties.get(C);B.light=_}return C}function w(A,y,_,N,C,L){if(A.visible===!1)return;if(A.layers.test(C)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&L===ar)&&(!A.frustumCulled||A.intersectsFrustum(n))){A.modelViewMatrix.multiplyMatrices(_.matrixWorldInverse,A.matrixWorld);let P=e.update(A),V=A.material;if(Array.isArray(V)){let Y=P.groups;for(let H=0,te=Y.length;H<te;H++){let j=Y[H],$=V[j.materialIndex];if($&&$.visible){let Q=M(A,$,N,L);A.onBeforeShadow(s,A,y,_,P,Q,j),s.renderBufferDirect(_,null,P,Q,A,j),A.onAfterShadow(s,A,y,_,P,Q,j)}}}else if(V.visible){let Y=M(A,V,N,L);A.onBeforeShadow(s,A,y,_,P,Y,null),s.renderBufferDirect(_,null,P,Y,A,null),A.onAfterShadow(s,A,y,_,P,Y,null)}}let z=A.children;for(let P=0,V=z.length;P<V;P++)w(z[P],y,_,N,C,L)}function E(A){A.target.removeEventListener("dispose",E);for(let _ in l){let N=l[_],C=A.target.uuid;C in N&&(N[C].dispose(),delete N[C])}}}function Eb(s,e){function t(){let R=!1,J=new et,W=null,ae=new et(0,0,0,0);return{setMask:function(ie){W!==ie&&!R&&(s.colorMask(ie,ie,ie,ie),W=ie)},setLocked:function(ie){R=ie},setClear:function(ie,re,Me,ze,ne){ne===!0&&(ie*=ze,re*=ze,Me*=ze),J.set(ie,re,Me,ze),ae.equals(J)===!1&&(s.clearColor(ie,re,Me,ze),ae.copy(J))},reset:function(){R=!1,W=null,ae.set(-1,0,0,0)}}}function n(){let R=!1,J=!1,W=null,ae=null,ie=null;return{setReversed:function(re){if(J!==re){let Me=e.get("EXT_clip_control");re?Me.clipControlEXT(Me.LOWER_LEFT_EXT,Me.ZERO_TO_ONE_EXT):Me.clipControlEXT(Me.LOWER_LEFT_EXT,Me.NEGATIVE_ONE_TO_ONE_EXT),J=re;let ze=ie;ie=null,this.setClear(ze)}},getReversed:function(){return J},setTest:function(re){re?me(s.DEPTH_TEST):Ue(s.DEPTH_TEST)},setMask:function(re){W!==re&&!R&&(s.depthMask(re),W=re)},setFunc:function(re){if(J&&(re=xp[re]),ae!==re){switch(re){case Aa:s.depthFunc(s.NEVER);break;case Ea:s.depthFunc(s.ALWAYS);break;case Ca:s.depthFunc(s.LESS);break;case Vs:s.depthFunc(s.LEQUAL);break;case Ra:s.depthFunc(s.EQUAL);break;case Pa:s.depthFunc(s.GEQUAL);break;case Ia:s.depthFunc(s.GREATER);break;case La:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}ae=re}},setLocked:function(re){R=re},setClear:function(re){ie!==re&&(ie=re,J&&(re=1-re),s.clearDepth(re))},reset:function(){R=!1,W=null,ae=null,ie=null,J=!1}}}function i(){let R=!1,J=null,W=null,ae=null,ie=null,re=null,Me=null,ze=null,ne=null;return{setTest:function(Te){R||(Te?me(s.STENCIL_TEST):Ue(s.STENCIL_TEST))},setMask:function(Te){J!==Te&&!R&&(s.stencilMask(Te),J=Te)},setFunc:function(Te,Fe,de){(W!==Te||ae!==Fe||ie!==de)&&(s.stencilFunc(Te,Fe,de),W=Te,ae=Fe,ie=de)},setOp:function(Te,Fe,de){(re!==Te||Me!==Fe||ze!==de)&&(s.stencilOp(Te,Fe,de),re=Te,Me=Fe,ze=de)},setLocked:function(Te){R=Te},setClear:function(Te){ne!==Te&&(s.clearStencil(Te),ne=Te)},reset:function(){R=!1,J=null,W=null,ae=null,ie=null,re=null,Me=null,ze=null,ne=null}}}let r=new t,o=new n,a=new i,c={},l=new WeakMap,h={},d={},u={},f=new WeakMap,p=[],v=null,m=!1,g=null,S=null,M=null,w=null,E=null,A=null,y=null,_=new Ae(0,0,0),N=0,C=!1,L=null,B=null,z=null,P=null,V=null,Y=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),H=!1,te=0,j=s.getParameter(s.VERSION);j.indexOf("WebGL")!==-1?(te=parseFloat(/^WebGL (\d)/.exec(j)[1]),H=te>=1):j.indexOf("OpenGL ES")!==-1&&(te=parseFloat(/^OpenGL ES (\d)/.exec(j)[1]),H=te>=2);let $=null,Q={},_e=s.getParameter(s.SCISSOR_BOX),Oe=s.getParameter(s.VIEWPORT),K=new et().fromArray(_e),pe=new et().fromArray(Oe);function ve(R,J,W,ae){let ie=new Uint8Array(4),re=s.createTexture();s.bindTexture(R,re),s.texParameteri(R,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(R,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Me=0;Me<W;Me++)R===s.TEXTURE_3D||R===s.TEXTURE_2D_ARRAY?s.texImage3D(J,0,s.RGBA,1,1,ae,0,s.RGBA,s.UNSIGNED_BYTE,ie):s.texImage2D(J+Me,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,ie);return re}let Ce={};Ce[s.TEXTURE_2D]=ve(s.TEXTURE_2D,s.TEXTURE_2D,1),Ce[s.TEXTURE_CUBE_MAP]=ve(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ce[s.TEXTURE_2D_ARRAY]=ve(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),Ce[s.TEXTURE_3D]=ve(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),me(s.DEPTH_TEST),o.setFunc(Vs),Jt(!1),ct(Rh),me(s.CULL_FACE),It(os);function me(R){h[R]!==!0&&(s.enable(R),h[R]=!0)}function Ue(R){h[R]!==!1&&(s.disable(R),h[R]=!1)}function vt(R,J){return u[R]!==J?(s.bindFramebuffer(R,J),u[R]=J,R===s.DRAW_FRAMEBUFFER&&(u[s.FRAMEBUFFER]=J),R===s.FRAMEBUFFER&&(u[s.DRAW_FRAMEBUFFER]=J),!0):!1}function Pe(R,J){let W=p,ae=!1;if(R){W=f.get(J),W===void 0&&(W=[],f.set(J,W));let ie=R.textures;if(W.length!==ie.length||W[0]!==s.COLOR_ATTACHMENT0){for(let re=0,Me=ie.length;re<Me;re++)W[re]=s.COLOR_ATTACHMENT0+re;W.length=ie.length,ae=!0}}else W[0]!==s.BACK&&(W[0]=s.BACK,ae=!0);ae&&s.drawBuffers(W)}function $e(R){return v!==R?(s.useProgram(R),v=R,!0):!1}let it={[as]:s.FUNC_ADD,[zf]:s.FUNC_SUBTRACT,[Gf]:s.FUNC_REVERSE_SUBTRACT};it[Hf]=s.MIN,it[Vf]=s.MAX;let Xe={[Wf]:s.ZERO,[jf]:s.ONE,[Xf]:s.SRC_COLOR,[Nh]:s.SRC_ALPHA,[$f]:s.SRC_ALPHA_SATURATE,[Jf]:s.DST_COLOR,[Yf]:s.DST_ALPHA,[qf]:s.ONE_MINUS_SRC_COLOR,[Dh]:s.ONE_MINUS_SRC_ALPHA,[Zf]:s.ONE_MINUS_DST_COLOR,[Kf]:s.ONE_MINUS_DST_ALPHA,[Qf]:s.CONSTANT_COLOR,[ep]:s.ONE_MINUS_CONSTANT_COLOR,[tp]:s.CONSTANT_ALPHA,[np]:s.ONE_MINUS_CONSTANT_ALPHA};function It(R,J,W,ae,ie,re,Me,ze,ne,Te){if(R===os){m===!0&&(Ue(s.BLEND),m=!1);return}if(m===!1&&(me(s.BLEND),m=!0),R!==Bf){if(R!==g||Te!==C){if((S!==as||E!==as)&&(s.blendEquation(s.FUNC_ADD),S=as,E=as),Te)switch(R){case lr:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Ph:s.blendFunc(s.ONE,s.ONE);break;case Ih:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Lh:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:Le("WebGLState: Invalid blending: ",R);break}else switch(R){case lr:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Ph:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case Ih:Le("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Lh:Le("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Le("WebGLState: Invalid blending: ",R);break}M=null,w=null,A=null,y=null,_.set(0,0,0),N=0,g=R,C=Te}return}ie=ie||J,re=re||W,Me=Me||ae,(J!==S||ie!==E)&&(s.blendEquationSeparate(it[J],it[ie]),S=J,E=ie),(W!==M||ae!==w||re!==A||Me!==y)&&(s.blendFuncSeparate(Xe[W],Xe[ae],Xe[re],Xe[Me]),M=W,w=ae,A=re,y=Me),(ze.equals(_)===!1||ne!==N)&&(s.blendColor(ze.r,ze.g,ze.b,ne),_.copy(ze),N=ne),g=R,C=!1}function _t(R,J){R.side===nn?Ue(s.CULL_FACE):me(s.CULL_FACE);let W=R.side===Kt;J&&(W=!W),Jt(W),R.blending===lr&&R.transparent===!1?It(os):It(R.blending,R.blendEquation,R.blendSrc,R.blendDst,R.blendEquationAlpha,R.blendSrcAlpha,R.blendDstAlpha,R.blendColor,R.blendAlpha,R.premultipliedAlpha),o.setFunc(R.depthFunc),o.setTest(R.depthTest),o.setMask(R.depthWrite),r.setMask(R.colorWrite);let ae=R.stencilWrite;a.setTest(ae),ae&&(a.setMask(R.stencilWriteMask),a.setFunc(R.stencilFunc,R.stencilRef,R.stencilFuncMask),a.setOp(R.stencilFail,R.stencilZFail,R.stencilZPass)),Et(R.polygonOffset,R.polygonOffsetFactor,R.polygonOffsetUnits),R.alphaToCoverage===!0?me(s.SAMPLE_ALPHA_TO_COVERAGE):Ue(s.SAMPLE_ALPHA_TO_COVERAGE)}function Jt(R){L!==R&&(R?s.frontFace(s.CW):s.frontFace(s.CCW),L=R)}function ct(R){R!==Uf?(me(s.CULL_FACE),R!==B&&(R===Rh?s.cullFace(s.BACK):R===Ff?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):Ue(s.CULL_FACE),B=R}function On(R){R!==z&&(H&&s.lineWidth(R),z=R)}function Et(R,J,W){R?(me(s.POLYGON_OFFSET_FILL),(P!==J||V!==W)&&(P=J,V=W,o.getReversed()&&(J=-J,W=-W),s.polygonOffset(J,W))):Ue(s.POLYGON_OFFSET_FILL)}function dn(R){R?me(s.SCISSOR_TEST):Ue(s.SCISSOR_TEST)}function fn(R){R===void 0&&(R=s.TEXTURE0+Y-1),$!==R&&(s.activeTexture(R),$=R)}function pn(R,J,W){W===void 0&&($===null?W=s.TEXTURE0+Y-1:W=$);let ae=Q[W];ae===void 0&&(ae={type:void 0,texture:void 0},Q[W]=ae),(ae.type!==R||ae.texture!==J)&&($!==W&&(s.activeTexture(W),$=W),s.bindTexture(R,J||Ce[R]),ae.type=R,ae.texture=J)}function D(){let R=Q[$];R!==void 0&&R.type!==void 0&&(s.bindTexture(R.type,null),R.type=void 0,R.texture=void 0)}function mn(){try{s.compressedTexImage2D(...arguments)}catch(R){Le("WebGLState:",R)}}function ot(){try{s.compressedTexImage3D(...arguments)}catch(R){Le("WebGLState:",R)}}function at(){try{s.texSubImage2D(...arguments)}catch(R){Le("WebGLState:",R)}}function ue(){try{s.texSubImage3D(...arguments)}catch(R){Le("WebGLState:",R)}}function St(){try{s.compressedTexSubImage2D(...arguments)}catch(R){Le("WebGLState:",R)}}function Re(){try{s.compressedTexSubImage3D(...arguments)}catch(R){Le("WebGLState:",R)}}function De(){try{s.texStorage2D(...arguments)}catch(R){Le("WebGLState:",R)}}function T(){try{s.texStorage3D(...arguments)}catch(R){Le("WebGLState:",R)}}function x(){try{s.texImage2D(...arguments)}catch(R){Le("WebGLState:",R)}}function U(){try{s.texImage3D(...arguments)}catch(R){Le("WebGLState:",R)}}function ee(R){return d[R]!==void 0?d[R]:s.getParameter(R)}function Z(R,J){d[R]!==J&&(s.pixelStorei(R,J),d[R]=J)}function se(R){K.equals(R)===!1&&(s.scissor(R.x,R.y,R.z,R.w),K.copy(R))}function ce(R){pe.equals(R)===!1&&(s.viewport(R.x,R.y,R.z,R.w),pe.copy(R))}function X(R,J){let W=l.get(J);W===void 0&&(W=new WeakMap,l.set(J,W));let ae=W.get(R);ae===void 0&&(ae=s.getUniformBlockIndex(J,R.name),s.uniformBlockBinding(J,ae,ae),W.set(R,ae))}function q(R,J,W){let ie=l.get(J).get(R);c[ie]!==W&&(s.bindBufferBase(s.UNIFORM_BUFFER,ie,W),c[ie]=W)}function oe(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),o.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),h={},d={},$=null,Q={},u={},c={},f=new WeakMap,p=[],v=null,m=!1,g=null,S=null,M=null,w=null,E=null,A=null,y=null,_=new Ae(0,0,0),N=0,C=!1,L=null,B=null,z=null,P=null,V=null,K.set(0,0,s.canvas.width,s.canvas.height),pe.set(0,0,s.canvas.width,s.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:me,disable:Ue,bindFramebuffer:vt,drawBuffers:Pe,useProgram:$e,setBlending:It,setMaterial:_t,setFlipSided:Jt,setCullFace:ct,setLineWidth:On,setPolygonOffset:Et,setScissorTest:dn,activeTexture:fn,bindTexture:pn,unbindTexture:D,compressedTexImage2D:mn,compressedTexImage3D:ot,texImage2D:x,texImage3D:U,pixelStorei:Z,getParameter:ee,updateUBOMapping:X,uniformBlockBinding:q,texStorage2D:De,texStorage3D:T,texSubImage2D:at,texSubImage3D:ue,compressedTexSubImage2D:St,compressedTexSubImage3D:Re,scissor:se,viewport:ce,reset:oe}}function Cb(s,e,t,n,i,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Be,h=new WeakMap,d=new Set,u,f=new WeakMap,p=new Set,v=new FinalizationRegistry(T=>p.delete(T)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(T,x){return m?new OffscreenCanvas(T,x):Xs("canvas")}function S(T,x,U){let ee=1,Z=De(T);if((Z.width>U||Z.height>U)&&(ee=U/Math.max(Z.width,Z.height)),ee<1)if(typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&T instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&T instanceof ImageBitmap||typeof VideoFrame<"u"&&T instanceof VideoFrame){let se=Math.floor(ee*Z.width),ce=Math.floor(ee*Z.height);u===void 0&&(u=g(se,ce));let X=x?g(se,ce):u;return X.width=se,X.height=ce,X.getContext("2d").drawImage(T,0,0,se,ce),we("WebGLRenderer: Texture has been resized from ("+Z.width+"x"+Z.height+") to ("+se+"x"+ce+")."),X}else return"data"in T&&we("WebGLRenderer: Image in DataTexture is too big ("+Z.width+"x"+Z.height+")."),T;return T}function M(T){return T.generateMipmaps}function w(T){s.generateMipmap(T)}function E(T){return T.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:T.isWebGL3DRenderTarget?s.TEXTURE_3D:T.isWebGLArrayRenderTarget||T.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function A(T,x,U,ee,Z,se=!1){if(T!==null){if(s[T]!==void 0)return s[T];we("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+T+"'")}let ce;ee&&(ce=e.get("EXT_texture_norm16"),ce||we("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let X=x;if(x===s.RED&&(U===s.FLOAT&&(X=s.R32F),U===s.HALF_FLOAT&&(X=s.R16F),U===s.UNSIGNED_BYTE&&(X=s.R8),U===s.UNSIGNED_SHORT&&ce&&(X=ce.R16_EXT),U===s.SHORT&&ce&&(X=ce.R16_SNORM_EXT)),x===s.RED_INTEGER&&(U===s.UNSIGNED_BYTE&&(X=s.R8UI),U===s.UNSIGNED_SHORT&&(X=s.R16UI),U===s.UNSIGNED_INT&&(X=s.R32UI),U===s.BYTE&&(X=s.R8I),U===s.SHORT&&(X=s.R16I),U===s.INT&&(X=s.R32I)),x===s.RG&&(U===s.FLOAT&&(X=s.RG32F),U===s.HALF_FLOAT&&(X=s.RG16F),U===s.UNSIGNED_BYTE&&(X=s.RG8),U===s.UNSIGNED_SHORT&&ce&&(X=ce.RG16_EXT),U===s.SHORT&&ce&&(X=ce.RG16_SNORM_EXT)),x===s.RG_INTEGER&&(U===s.UNSIGNED_BYTE&&(X=s.RG8UI),U===s.UNSIGNED_SHORT&&(X=s.RG16UI),U===s.UNSIGNED_INT&&(X=s.RG32UI),U===s.BYTE&&(X=s.RG8I),U===s.SHORT&&(X=s.RG16I),U===s.INT&&(X=s.RG32I)),x===s.RGB_INTEGER&&(U===s.UNSIGNED_BYTE&&(X=s.RGB8UI),U===s.UNSIGNED_SHORT&&(X=s.RGB16UI),U===s.UNSIGNED_INT&&(X=s.RGB32UI),U===s.BYTE&&(X=s.RGB8I),U===s.SHORT&&(X=s.RGB16I),U===s.INT&&(X=s.RGB32I)),x===s.RGBA_INTEGER&&(U===s.UNSIGNED_BYTE&&(X=s.RGBA8UI),U===s.UNSIGNED_SHORT&&(X=s.RGBA16UI),U===s.UNSIGNED_INT&&(X=s.RGBA32UI),U===s.BYTE&&(X=s.RGBA8I),U===s.SHORT&&(X=s.RGBA16I),U===s.INT&&(X=s.RGBA32I)),x===s.RGB&&(U===s.UNSIGNED_SHORT&&ce&&(X=ce.RGB16_EXT),U===s.SHORT&&ce&&(X=ce.RGB16_SNORM_EXT),U===s.UNSIGNED_INT_5_9_9_9_REV&&(X=s.RGB9_E5),U===s.UNSIGNED_INT_10F_11F_11F_REV&&(X=s.R11F_G11F_B10F)),x===s.RGBA){let q=se?Hr:Ve.getTransfer(Z);U===s.FLOAT&&(X=s.RGBA32F),U===s.HALF_FLOAT&&(X=s.RGBA16F),U===s.UNSIGNED_BYTE&&(X=q===Ze?s.SRGB8_ALPHA8:s.RGBA8),U===s.UNSIGNED_SHORT&&ce&&(X=ce.RGBA16_EXT),U===s.SHORT&&ce&&(X=ce.RGBA16_SNORM_EXT),U===s.UNSIGNED_SHORT_4_4_4_4&&(X=s.RGBA4),U===s.UNSIGNED_SHORT_5_5_5_1&&(X=s.RGB5_A1)}return(X===s.R16F||X===s.R32F||X===s.RG16F||X===s.RG32F||X===s.RGBA16F||X===s.RGBA32F)&&e.get("EXT_color_buffer_float"),X}function y(T,x){let U;return T?x===null||x===Nn||x===hs?U=s.DEPTH24_STENCIL8:x===un?U=s.DEPTH32F_STENCIL8:x===ur&&(U=s.DEPTH24_STENCIL8,we("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):x===null||x===Nn||x===hs?U=s.DEPTH_COMPONENT24:x===un?U=s.DEPTH_COMPONENT32F:x===ur&&(U=s.DEPTH_COMPONENT16),U}function _(T,x){return M(T)===!0||T.isFramebufferTexture&&T.minFilter!==yt&&T.minFilter!==Mt?Math.log2(Math.max(x.width,x.height))+1:T.mipmaps.length>0?T.mipmaps.length:T.isCompressedTexture&&Array.isArray(T.image)?x.mipmaps.length:1}function N(T){let x=new WeakRef(T);n.get(T).__ref=x,p.add(x),v.register(T,x,x)}function C(T){let x=n.get(T).__ref;x!==void 0&&(p.delete(x),v.unregister(x))}function L(T){z(T.target)}function B(T){P(T.target)}function z(T){T.removeEventListener("dispose",L),C(T),Y(T),T.isVideoTexture&&h.delete(T),T.isHTMLTexture&&d.delete(T)}function P(T){T.removeEventListener("dispose",B),C(T),te(T)}function V(){for(let T of p){let x=T.deref();x!==void 0&&(x.isRenderTarget===!0?P(x):z(x))}p.clear(),d.clear()}function Y(T){let x=n.get(T);if(x.__webglInit===void 0)return;let U=T.source,ee=f.get(U);if(ee){let Z=ee[x.__cacheKey];Z.usedTimes--,Z.usedTimes===0&&H(T),Object.keys(ee).length===0&&f.delete(U)}n.remove(T)}function H(T){let x=n.get(T);s.deleteTexture(x.__webglTexture);let U=T.source,ee=f.get(U);delete ee[x.__cacheKey],o.memory.textures--}function te(T){let x=n.get(T);x.__depthDisposeCallback&&x.__depthDisposeCallback();let U=T.depthTexture;if(U&&U.renderTarget===T&&z(U),T.isWebGLCubeRenderTarget)for(let Z=0;Z<6;Z++){if(Array.isArray(x.__webglFramebuffer[Z]))for(let se=0;se<x.__webglFramebuffer[Z].length;se++)s.deleteFramebuffer(x.__webglFramebuffer[Z][se]);else s.deleteFramebuffer(x.__webglFramebuffer[Z]);x.__webglDepthbuffer&&s.deleteRenderbuffer(x.__webglDepthbuffer[Z])}else{if(Array.isArray(x.__webglFramebuffer))for(let Z=0;Z<x.__webglFramebuffer.length;Z++)s.deleteFramebuffer(x.__webglFramebuffer[Z]);else s.deleteFramebuffer(x.__webglFramebuffer);if(x.__webglDepthbuffer&&s.deleteRenderbuffer(x.__webglDepthbuffer),x.__webglMultisampledFramebuffer&&s.deleteFramebuffer(x.__webglMultisampledFramebuffer),x.__webglColorRenderbuffer)for(let Z=0;Z<x.__webglColorRenderbuffer.length;Z++)x.__webglColorRenderbuffer[Z]&&s.deleteRenderbuffer(x.__webglColorRenderbuffer[Z]);x.__webglDepthRenderbuffer&&s.deleteRenderbuffer(x.__webglDepthRenderbuffer)}let ee=T.textures;for(let Z=0,se=ee.length;Z<se;Z++){let ce=n.get(ee[Z]);ce.__webglTexture&&(s.deleteTexture(ce.__webglTexture),o.memory.textures--),n.remove(ee[Z])}n.remove(T)}let j=0;function $(){j=0}function Q(){return j}function _e(T){j=T}function Oe(){let T=j;return T>=i.maxTextures&&we("WebGLTextures: Trying to use "+(T+1)+" texture units while this GPU supports only "+i.maxTextures),j+=1,T}function K(T){let x=[];return x.push(T.wrapS),x.push(T.wrapT),x.push(T.wrapR||0),x.push(T.magFilter),x.push(T.minFilter),x.push(T.anisotropy),x.push(T.internalFormat),x.push(T.format),x.push(T.type),x.push(T.generateMipmaps),x.push(T.mipmapsAutoUpdate),x.push(T.premultiplyAlpha),x.push(T.flipY),x.push(T.unpackAlignment),x.push(T.colorSpace),x.join()}function pe(T,x){let U=n.get(T);if(T.isVideoTexture&&St(T),T.isRenderTargetTexture===!1&&T.isExternalTexture!==!0&&T.version>0&&U.__version!==T.version){let ee=T.image;if(ee===null)we("WebGLRenderer: Texture marked for update but no image data found.");else if(ee.complete===!1)we("WebGLRenderer: Texture marked for update but image is incomplete");else{_t(U,T,x);return}}else T.isExternalTexture&&(U.__webglTexture=T.sourceTexture?T.sourceTexture:null);t.bindTexture(s.TEXTURE_2D,U.__webglTexture,s.TEXTURE0+x)}function ve(T,x){let U=n.get(T);if(T.isRenderTargetTexture===!1&&T.version>0&&U.__version!==T.version){_t(U,T,x);return}else T.isExternalTexture&&(U.__webglTexture=T.sourceTexture?T.sourceTexture:null);t.bindTexture(s.TEXTURE_2D_ARRAY,U.__webglTexture,s.TEXTURE0+x)}function Ce(T,x){let U=n.get(T);if(T.isRenderTargetTexture===!1&&T.version>0&&U.__version!==T.version){_t(U,T,x);return}t.bindTexture(s.TEXTURE_3D,U.__webglTexture,s.TEXTURE0+x)}function me(T,x){let U=n.get(T);if(T.version>0&&U.__version!==T.version){Jt(U,T,x);return}t.bindTexture(s.TEXTURE_CUBE_MAP,U.__webglTexture,s.TEXTURE0+x)}let Ue={[Ni]:s.REPEAT,[xn]:s.CLAMP_TO_EDGE,[Ws]:s.MIRRORED_REPEAT},vt={[yt]:s.NEAREST,[el]:s.NEAREST_MIPMAP_NEAREST,[cs]:s.NEAREST_MIPMAP_LINEAR,[Mt]:s.LINEAR,[hr]:s.LINEAR_MIPMAP_NEAREST,[wn]:s.LINEAR_MIPMAP_LINEAR},Pe={[up]:s.NEVER,[Qh]:s.ALWAYS,[dp]:s.LESS,[Zh]:s.LEQUAL,[fp]:s.EQUAL,[$h]:s.GEQUAL,[pp]:s.GREATER,[mp]:s.NOTEQUAL};function $e(T,x){if(x.type===un&&e.has("OES_texture_float_linear")===!1&&(x.magFilter===Mt||x.magFilter===hr||x.magFilter===cs||x.magFilter===wn||x.minFilter===Mt||x.minFilter===hr||x.minFilter===cs||x.minFilter===wn)&&we("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(T,s.TEXTURE_WRAP_S,Ue[x.wrapS]),s.texParameteri(T,s.TEXTURE_WRAP_T,Ue[x.wrapT]),(T===s.TEXTURE_3D||T===s.TEXTURE_2D_ARRAY)&&s.texParameteri(T,s.TEXTURE_WRAP_R,Ue[x.wrapR]),s.texParameteri(T,s.TEXTURE_MAG_FILTER,vt[x.magFilter]),s.texParameteri(T,s.TEXTURE_MIN_FILTER,vt[x.minFilter]),x.compareFunction&&(s.texParameteri(T,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(T,s.TEXTURE_COMPARE_FUNC,Pe[x.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(x.magFilter===yt||x.minFilter!==cs&&x.minFilter!==wn||x.type===un&&e.has("OES_texture_float_linear")===!1)return;if(x.anisotropy>1||n.get(x).__currentAnisotropy){let U=e.get("EXT_texture_filter_anisotropic");s.texParameterf(T,U.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(x.anisotropy,i.getMaxAnisotropy())),n.get(x).__currentAnisotropy=x.anisotropy}}}function it(T,x){let U=!1;T.__webglInit===void 0&&(T.__webglInit=!0,x.addEventListener("dispose",L),N(x));let ee=x.source,Z=f.get(ee);Z===void 0&&(Z={},f.set(ee,Z));let se=K(x);if(se!==T.__cacheKey){Z[se]===void 0&&(Z[se]={texture:s.createTexture(),usedTimes:0},o.memory.textures++,U=!0),Z[se].usedTimes++;let ce=Z[T.__cacheKey];ce!==void 0&&(Z[T.__cacheKey].usedTimes--,ce.usedTimes===0&&H(x)),T.__cacheKey=se,T.__webglTexture=Z[se].texture}return U}function Xe(T,x,U){return Math.floor(Math.floor(T/U)/x)}function It(T,x,U,ee){let se=T.updateRanges;if(se.length===0)t.texSubImage2D(s.TEXTURE_2D,0,0,0,x.width,x.height,U,ee,x.data);else{se.sort((R,J)=>R.start-J.start);let ce=0;for(let R=1;R<se.length;R++){let J=se[ce],W=se[R],ae=J.start+J.count,ie=Xe(W.start,x.width,4),re=Xe(J.start,x.width,4);W.start<=ae+1&&ie===re&&Xe(W.start+W.count-1,x.width,4)===ie?J.count=Math.max(J.count,W.start+W.count-J.start):(++ce,se[ce]=W)}se.length=ce+1;let X=t.getParameter(s.UNPACK_ROW_LENGTH),q=t.getParameter(s.UNPACK_SKIP_PIXELS),oe=t.getParameter(s.UNPACK_SKIP_ROWS);t.pixelStorei(s.UNPACK_ROW_LENGTH,x.width);for(let R=0,J=se.length;R<J;R++){let W=se[R],ae=Math.floor(W.start/4),ie=Math.ceil(W.count/4),re=ae%x.width,Me=Math.floor(ae/x.width),ze=ie,ne=1;t.pixelStorei(s.UNPACK_SKIP_PIXELS,re),t.pixelStorei(s.UNPACK_SKIP_ROWS,Me),t.texSubImage2D(s.TEXTURE_2D,0,re,Me,ze,ne,U,ee,x.data)}T.clearUpdateRanges(),t.pixelStorei(s.UNPACK_ROW_LENGTH,X),t.pixelStorei(s.UNPACK_SKIP_PIXELS,q),t.pixelStorei(s.UNPACK_SKIP_ROWS,oe)}}function _t(T,x,U){let ee=s.TEXTURE_2D;(x.isDataArrayTexture||x.isCompressedArrayTexture)&&(ee=s.TEXTURE_2D_ARRAY),x.isData3DTexture&&(ee=s.TEXTURE_3D);let Z=it(T,x),se=x.source;t.bindTexture(ee,T.__webglTexture,s.TEXTURE0+U);let ce=n.get(se);if(se.version!==ce.__version||Z===!0){if(t.activeTexture(s.TEXTURE0+U),(typeof ImageBitmap<"u"&&x.image instanceof ImageBitmap)===!1){let ne=Ve.getPrimaries(Ve.workingColorSpace),Te=x.colorSpace===yi?null:Ve.getPrimaries(x.colorSpace),Fe=x.colorSpace===yi||ne===Te?s.NONE:s.BROWSER_DEFAULT_WEBGL;t.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,x.flipY),t.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),t.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Fe)}t.pixelStorei(s.UNPACK_ALIGNMENT,x.unpackAlignment);let q=S(x.image,!1,i.maxTextureSize);q=Re(x,q);let oe=r.convert(x.format,x.colorSpace),R=r.convert(x.type),J=A(x.internalFormat,oe,R,x.normalized,x.colorSpace,x.isVideoTexture);$e(ee,x);let W,ae=x.mipmaps,ie=x.isVideoTexture!==!0,re=ce.__version===void 0||Z===!0,Me=se.dataReady,ze=_(x,q);if(x.isDepthTexture)J=y(x.format===gi,x.type),re&&(ie?t.texStorage2D(s.TEXTURE_2D,1,J,q.width,q.height):t.texImage2D(s.TEXTURE_2D,0,J,q.width,q.height,0,oe,R,null));else if(x.isDataTexture)if(ae.length>0){ie&&re&&t.texStorage2D(s.TEXTURE_2D,ze,J,ae[0].width,ae[0].height);for(let ne=0,Te=ae.length;ne<Te;ne++)W=ae[ne],ie?Me&&t.texSubImage2D(s.TEXTURE_2D,ne,0,0,W.width,W.height,oe,R,W.data):t.texImage2D(s.TEXTURE_2D,ne,J,W.width,W.height,0,oe,R,W.data);x.generateMipmaps=!1}else ie?(re&&t.texStorage2D(s.TEXTURE_2D,ze,J,q.width,q.height),Me&&It(x,q,oe,R)):t.texImage2D(s.TEXTURE_2D,0,J,q.width,q.height,0,oe,R,q.data);else if(x.isCompressedTexture)if(x.isCompressedArrayTexture){ie&&re&&t.texStorage3D(s.TEXTURE_2D_ARRAY,ze,J,ae[0].width,ae[0].height,q.depth);for(let ne=0,Te=ae.length;ne<Te;ne++)if(W=ae[ne],x.format!==Mn)if(oe!==null)if(ie){if(Me)if(x.layerUpdates.size>0){let Fe=hu(W.width,W.height,x.format,x.type);for(let de of x.layerUpdates){let Qe=W.data.subarray(de*Fe/W.data.BYTES_PER_ELEMENT,(de+1)*Fe/W.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,ne,0,0,de,W.width,W.height,1,oe,Qe)}}else t.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,ne,0,0,0,W.width,W.height,q.depth,oe,W.data)}else t.compressedTexImage3D(s.TEXTURE_2D_ARRAY,ne,J,W.width,W.height,q.depth,0,W.data,0,0);else we("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ie?Me&&t.texSubImage3D(s.TEXTURE_2D_ARRAY,ne,0,0,0,W.width,W.height,q.depth,oe,R,W.data):t.texImage3D(s.TEXTURE_2D_ARRAY,ne,J,W.width,W.height,q.depth,0,oe,R,W.data);x.layerUpdates.size>0&&x.clearLayerUpdates()}else{ie&&re&&t.texStorage2D(s.TEXTURE_2D,ze,J,ae[0].width,ae[0].height);for(let ne=0,Te=ae.length;ne<Te;ne++)W=ae[ne],x.format!==Mn?oe!==null?ie?Me&&t.compressedTexSubImage2D(s.TEXTURE_2D,ne,0,0,W.width,W.height,oe,W.data):t.compressedTexImage2D(s.TEXTURE_2D,ne,J,W.width,W.height,0,W.data):we("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ie?Me&&t.texSubImage2D(s.TEXTURE_2D,ne,0,0,W.width,W.height,oe,R,W.data):t.texImage2D(s.TEXTURE_2D,ne,J,W.width,W.height,0,oe,R,W.data)}else if(x.isDataArrayTexture)if(ie){if(re&&t.texStorage3D(s.TEXTURE_2D_ARRAY,ze,J,q.width,q.height,q.depth),Me)if(x.layerUpdates.size>0){let ne=hu(q.width,q.height,x.format,x.type);for(let Te of x.layerUpdates){let Fe=q.data.subarray(Te*ne/q.data.BYTES_PER_ELEMENT,(Te+1)*ne/q.data.BYTES_PER_ELEMENT);t.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,Te,q.width,q.height,1,oe,R,Fe)}x.clearLayerUpdates()}else t.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,q.width,q.height,q.depth,oe,R,q.data)}else t.texImage3D(s.TEXTURE_2D_ARRAY,0,J,q.width,q.height,q.depth,0,oe,R,q.data);else if(x.isData3DTexture)ie?(re&&t.texStorage3D(s.TEXTURE_3D,ze,J,q.width,q.height,q.depth),Me&&t.texSubImage3D(s.TEXTURE_3D,0,0,0,0,q.width,q.height,q.depth,oe,R,q.data)):t.texImage3D(s.TEXTURE_3D,0,J,q.width,q.height,q.depth,0,oe,R,q.data);else if(x.isFramebufferTexture){if(re)if(ie)t.texStorage2D(s.TEXTURE_2D,ze,J,q.width,q.height);else{let ne=q.width,Te=q.height;for(let Fe=0;Fe<ze;Fe++)t.texImage2D(s.TEXTURE_2D,Fe,J,ne,Te,0,oe,R,null),ne>>=1,Te>>=1}}else if(x.isHTMLTexture){if("texElementImage2D"in s){let ne=s.canvas;if(ne.hasAttribute("layoutsubtree")||ne.setAttribute("layoutsubtree","true"),q.parentNode!==ne){ne.appendChild(q),d.add(x),ne.onpaint=Te=>{let Fe=Te.changedElements;for(let de of d)Fe.includes(de.image)&&(de.needsUpdate=!0)},ne.requestPaint();return}if(s.texElementImage2D.length===3)s.texElementImage2D(s.TEXTURE_2D,s.RGBA8,q);else{let Fe=s.RGBA,de=s.RGBA,Qe=s.UNSIGNED_BYTE;s.texElementImage2D(s.TEXTURE_2D,0,Fe,de,Qe,q)}s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(ae.length>0){if(ie&&re){let ne=De(ae[0]);t.texStorage2D(s.TEXTURE_2D,ze,J,ne.width,ne.height)}for(let ne=0,Te=ae.length;ne<Te;ne++)W=ae[ne],ie?Me&&t.texSubImage2D(s.TEXTURE_2D,ne,0,0,oe,R,W):t.texImage2D(s.TEXTURE_2D,ne,J,oe,R,W);x.generateMipmaps=!1}else if(ie){if(re){let ne=De(q);t.texStorage2D(s.TEXTURE_2D,ze,J,ne.width,ne.height)}Me&&t.texSubImage2D(s.TEXTURE_2D,0,0,0,oe,R,q)}else t.texImage2D(s.TEXTURE_2D,0,J,oe,R,q);M(x)&&x.mipmapsAutoUpdate===!0&&w(ee),ce.__version=se.version,x.onUpdate&&x.onUpdate(x)}T.__version=x.version}function Jt(T,x,U){if(x.image.length!==6)return;let ee=it(T,x),Z=x.source;t.bindTexture(s.TEXTURE_CUBE_MAP,T.__webglTexture,s.TEXTURE0+U);let se=n.get(Z);if(Z.version!==se.__version||ee===!0){t.activeTexture(s.TEXTURE0+U);let ce=Ve.getPrimaries(Ve.workingColorSpace),X=x.colorSpace===yi?null:Ve.getPrimaries(x.colorSpace),q=x.colorSpace===yi||ce===X?s.NONE:s.BROWSER_DEFAULT_WEBGL;t.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,x.flipY),t.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),t.pixelStorei(s.UNPACK_ALIGNMENT,x.unpackAlignment),t.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,q);let oe=x.isCompressedTexture||x.image[0].isCompressedTexture,R=x.image[0]&&x.image[0].isDataTexture,J=[];for(let de=0;de<6;de++)!oe&&!R?J[de]=S(x.image[de],!0,i.maxCubemapSize):J[de]=R?x.image[de].image:x.image[de],J[de]=Re(x,J[de]);let W=J[0],ae=r.convert(x.format,x.colorSpace),ie=r.convert(x.type),re=A(x.internalFormat,ae,ie,x.normalized,x.colorSpace),Me=x.isVideoTexture!==!0,ze=se.__version===void 0||ee===!0,ne=Z.dataReady,Te=_(x,W);$e(s.TEXTURE_CUBE_MAP,x);let Fe;if(x.isDepthTexture){if(re=y(x.format===gi,x.type),ze)if(Me)t.texStorage2D(s.TEXTURE_CUBE_MAP,1,re,W.width,W.height);else for(let de=0;de<6;de++)t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+de,0,re,W.width,W.height,0,ae,ie,null)}else if(oe){Me&&ze&&t.texStorage2D(s.TEXTURE_CUBE_MAP,Te,re,W.width,W.height);for(let de=0;de<6;de++){Fe=J[de].mipmaps;for(let Qe=0;Qe<Fe.length;Qe++){let Ct=Fe[Qe];x.format!==Mn?ae!==null?Me?ne&&t.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+de,Qe,0,0,Ct.width,Ct.height,ae,Ct.data):t.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+de,Qe,re,Ct.width,Ct.height,0,Ct.data):we("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Me?ne&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+de,Qe,0,0,Ct.width,Ct.height,ae,ie,Ct.data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+de,Qe,re,Ct.width,Ct.height,0,ae,ie,Ct.data)}}}else{if(Fe=x.mipmaps,Me&&ze){Fe.length>0&&Te++;let de=De(J[0]);t.texStorage2D(s.TEXTURE_CUBE_MAP,Te,re,de.width,de.height)}for(let de=0;de<6;de++)if(R){Me?ne&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+de,0,0,0,J[de].width,J[de].height,ae,ie,J[de].data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+de,0,re,J[de].width,J[de].height,0,ae,ie,J[de].data);for(let Qe=0;Qe<Fe.length;Qe++){let xi=Fe[Qe].image[de].image;Me?ne&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+de,Qe+1,0,0,xi.width,xi.height,ae,ie,xi.data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+de,Qe+1,re,xi.width,xi.height,0,ae,ie,xi.data)}}else{Me?ne&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+de,0,0,0,ae,ie,J[de]):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+de,0,re,ae,ie,J[de]);for(let Qe=0;Qe<Fe.length;Qe++){let Ct=Fe[Qe];Me?ne&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+de,Qe+1,0,0,ae,ie,Ct.image[de]):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+de,Qe+1,re,ae,ie,Ct.image[de])}}}M(x)&&x.mipmapsAutoUpdate===!0&&w(s.TEXTURE_CUBE_MAP),se.__version=Z.version,x.onUpdate&&x.onUpdate(x)}T.__version=x.version}function ct(T,x,U,ee,Z,se){let ce=r.convert(U.format,U.colorSpace),X=r.convert(U.type),q=A(U.internalFormat,ce,X,U.normalized,U.colorSpace),oe=n.get(x),R=n.get(U);if(R.__renderTarget=x,!oe.__hasExternalTextures){let J=Math.max(1,x.width>>se),W=Math.max(1,x.height>>se);Z===s.TEXTURE_3D||Z===s.TEXTURE_2D_ARRAY?t.texImage3D(Z,se,q,J,W,x.depth,0,ce,X,null):t.texImage2D(Z,se,q,J,W,0,ce,X,null)}t.bindFramebuffer(s.FRAMEBUFFER,T),ue(x)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,ee,Z,R.__webglTexture,0,at(x)):(Z===s.TEXTURE_2D||Z>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&Z<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,ee,Z,R.__webglTexture,se),t.bindFramebuffer(s.FRAMEBUFFER,null)}function On(T,x,U){if(s.bindRenderbuffer(s.RENDERBUFFER,T),x.depthBuffer){let ee=x.depthTexture,Z=ee&&ee.isDepthTexture?ee.type:null,se=y(x.stencilBuffer,Z),ce=x.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;ue(x)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,at(x),se,x.width,x.height):U?s.renderbufferStorageMultisample(s.RENDERBUFFER,at(x),se,x.width,x.height):s.renderbufferStorage(s.RENDERBUFFER,se,x.width,x.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,ce,s.RENDERBUFFER,T)}else{let ee=x.textures;for(let Z=0;Z<ee.length;Z++){let se=ee[Z],ce=r.convert(se.format,se.colorSpace),X=r.convert(se.type),q=A(se.internalFormat,ce,X,se.normalized,se.colorSpace);ue(x)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,at(x),q,x.width,x.height):U?s.renderbufferStorageMultisample(s.RENDERBUFFER,at(x),q,x.width,x.height):s.renderbufferStorage(s.RENDERBUFFER,q,x.width,x.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Et(T,x,U){let ee=x.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(s.FRAMEBUFFER,T),!(x.depthTexture&&x.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let Z=n.get(x.depthTexture);Z.__renderTarget=x;let se=ee?x.depthTexture.image[0]:x.depthTexture.image;(!Z.__webglTexture||se.width!==x.width||se.height!==x.height)&&(se.width=x.width,se.height=x.height,x.depthTexture.needsUpdate=!0),ee?me(x.depthTexture,0):pe(x.depthTexture,0);let ce=Z.__webglTexture,X=at(x),q=ee?s.TEXTURE_CUBE_MAP_POSITIVE_X+U:s.TEXTURE_2D,oe=x.depthTexture.format===gi?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(x.depthTexture.format===oi)ue(x)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,oe,q,ce,0,X):s.framebufferTexture2D(s.FRAMEBUFFER,oe,q,ce,0);else if(x.depthTexture.format===gi)ue(x)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,oe,q,ce,0,X):s.framebufferTexture2D(s.FRAMEBUFFER,oe,q,ce,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function dn(T){let x=n.get(T),U=T.isWebGLCubeRenderTarget===!0;if(x.__boundDepthTexture!==T.depthTexture){let ee=T.depthTexture;if(x.__depthDisposeCallback&&x.__depthDisposeCallback(),ee){let Z=()=>{delete x.__boundDepthTexture,delete x.__depthDisposeCallback,ee.removeEventListener("dispose",Z)};ee.addEventListener("dispose",Z),x.__depthDisposeCallback=Z}x.__boundDepthTexture=ee}if(T.depthTexture&&!x.__autoAllocateDepthBuffer)if(U)for(let ee=0;ee<6;ee++)Et(x.__webglFramebuffer[ee],T,ee);else T.texture.mipmaps.length>0?Et(x.__webglFramebuffer[0],T,0):Et(x.__webglFramebuffer,T,0);else if(U){x.__webglDepthbuffer=[];for(let ee=0;ee<6;ee++)if(t.bindFramebuffer(s.FRAMEBUFFER,x.__webglFramebuffer[ee]),x.__webglDepthbuffer[ee]===void 0)x.__webglDepthbuffer[ee]=s.createRenderbuffer(),On(x.__webglDepthbuffer[ee],T,!1);else{let Z=T.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,se=x.__webglDepthbuffer[ee];s.bindRenderbuffer(s.RENDERBUFFER,se),s.framebufferRenderbuffer(s.FRAMEBUFFER,Z,s.RENDERBUFFER,se)}}else if(T.texture.mipmaps.length>0?t.bindFramebuffer(s.FRAMEBUFFER,x.__webglFramebuffer[0]):t.bindFramebuffer(s.FRAMEBUFFER,x.__webglFramebuffer),x.__webglDepthbuffer===void 0)x.__webglDepthbuffer=s.createRenderbuffer(),On(x.__webglDepthbuffer,T,!1);else{let Z=T.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,se=x.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,se),s.framebufferRenderbuffer(s.FRAMEBUFFER,Z,s.RENDERBUFFER,se)}t.bindFramebuffer(s.FRAMEBUFFER,null)}function fn(T,x,U){let ee=n.get(T);x!==void 0&&ct(ee.__webglFramebuffer,T,T.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),U!==void 0&&dn(T)}function pn(T){let x=T.texture,U=n.get(T),ee=n.get(x);T.addEventListener("dispose",B),N(T);let Z=T.textures,se=T.isWebGLCubeRenderTarget===!0,ce=Z.length>1;if(ce||(ee.__webglTexture===void 0&&(ee.__webglTexture=s.createTexture()),ee.__version=x.version,o.memory.textures++),se){U.__webglFramebuffer=[];for(let X=0;X<6;X++)if(x.mipmaps.length>0){U.__webglFramebuffer[X]=[];for(let q=0;q<x.mipmaps.length;q++)U.__webglFramebuffer[X][q]=s.createFramebuffer()}else U.__webglFramebuffer[X]=s.createFramebuffer()}else{if(x.mipmaps.length>0){U.__webglFramebuffer=[];for(let X=0;X<x.mipmaps.length;X++)U.__webglFramebuffer[X]=s.createFramebuffer()}else U.__webglFramebuffer=s.createFramebuffer();if(ce)for(let X=0,q=Z.length;X<q;X++){let oe=n.get(Z[X]);oe.__webglTexture===void 0&&(oe.__webglTexture=s.createTexture(),o.memory.textures++)}if(T.samples>0&&ue(T)===!1){U.__webglMultisampledFramebuffer=s.createFramebuffer(),U.__webglColorRenderbuffer=[],t.bindFramebuffer(s.FRAMEBUFFER,U.__webglMultisampledFramebuffer);for(let X=0;X<Z.length;X++){let q=Z[X];U.__webglColorRenderbuffer[X]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,U.__webglColorRenderbuffer[X]);let oe=r.convert(q.format,q.colorSpace),R=r.convert(q.type),J=A(q.internalFormat,oe,R,q.normalized,q.colorSpace,T.isXRRenderTarget===!0),W=at(T);s.renderbufferStorageMultisample(s.RENDERBUFFER,W,J,T.width,T.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+X,s.RENDERBUFFER,U.__webglColorRenderbuffer[X])}s.bindRenderbuffer(s.RENDERBUFFER,null),T.depthBuffer&&(U.__webglDepthRenderbuffer=s.createRenderbuffer(),On(U.__webglDepthRenderbuffer,T,!0)),t.bindFramebuffer(s.FRAMEBUFFER,null)}}if(se){t.bindTexture(s.TEXTURE_CUBE_MAP,ee.__webglTexture),$e(s.TEXTURE_CUBE_MAP,x);for(let X=0;X<6;X++)if(x.mipmaps.length>0)for(let q=0;q<x.mipmaps.length;q++)ct(U.__webglFramebuffer[X][q],T,x,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+X,q);else ct(U.__webglFramebuffer[X],T,x,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+X,0);M(x)?w(s.TEXTURE_CUBE_MAP):x.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,x.mipmaps.length-1),t.unbindTexture()}else if(ce){for(let X=0,q=Z.length;X<q;X++){let oe=Z[X],R=n.get(oe),J=s.TEXTURE_2D;(T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(J=T.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),t.bindTexture(J,R.__webglTexture),$e(J,oe),ct(U.__webglFramebuffer,T,oe,s.COLOR_ATTACHMENT0+X,J,0),M(oe)&&w(J)}t.unbindTexture()}else{let X=s.TEXTURE_2D;if((T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(X=T.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),t.bindTexture(X,ee.__webglTexture),$e(X,x),x.mipmaps.length>0)for(let q=0;q<x.mipmaps.length;q++)ct(U.__webglFramebuffer[q],T,x,s.COLOR_ATTACHMENT0,X,q);else ct(U.__webglFramebuffer,T,x,s.COLOR_ATTACHMENT0,X,0);M(x)?w(X):x.mipmaps.length>0&&s.texParameteri(X,s.TEXTURE_MAX_LEVEL,x.mipmaps.length-1),t.unbindTexture()}T.depthBuffer&&dn(T)}function D(T){let x=T.textures;for(let U=0,ee=x.length;U<ee;U++){let Z=x[U];if(M(Z)&&Z.mipmapsAutoUpdate===!0){let se=E(T),ce=n.get(Z).__webglTexture;t.bindTexture(se,ce),w(se),t.unbindTexture()}}}let mn=[];function ot(T){if(T.samples>0){if(ue(T)===!1){let x=T.textures,U=T.width,ee=T.height,Z=s.COLOR_BUFFER_BIT,se=T.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ce=n.get(T),X=x.length>1;if(X)for(let oe=0;oe<x.length;oe++)t.bindFramebuffer(s.FRAMEBUFFER,ce.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+oe,s.RENDERBUFFER,null),t.bindFramebuffer(s.FRAMEBUFFER,ce.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+oe,s.TEXTURE_2D,null,0);t.bindFramebuffer(s.READ_FRAMEBUFFER,ce.__webglMultisampledFramebuffer),T.texture.mipmaps.length>0?t.bindFramebuffer(s.DRAW_FRAMEBUFFER,ce.__webglFramebuffer[0]):t.bindFramebuffer(s.DRAW_FRAMEBUFFER,ce.__webglFramebuffer);for(let oe=0;oe<x.length;oe++){if(T.resolveDepthBuffer&&(T.depthBuffer&&(Z|=s.DEPTH_BUFFER_BIT),T.stencilBuffer&&T.resolveStencilBuffer&&(Z|=s.STENCIL_BUFFER_BIT)),X){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,ce.__webglColorRenderbuffer[oe]);let R=n.get(x[oe]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,R,0)}s.blitFramebuffer(0,0,U,ee,0,0,U,ee,Z,s.NEAREST),c===!0&&(mn.length=0,mn.push(s.COLOR_ATTACHMENT0+oe),T.depthBuffer&&T.storeMultisampledDepthBuffer===!1&&mn.push(se),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,mn))}if(t.bindFramebuffer(s.READ_FRAMEBUFFER,null),t.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),X)for(let oe=0;oe<x.length;oe++){t.bindFramebuffer(s.FRAMEBUFFER,ce.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+oe,s.RENDERBUFFER,ce.__webglColorRenderbuffer[oe]);let R=n.get(x[oe]).__webglTexture;t.bindFramebuffer(s.FRAMEBUFFER,ce.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+oe,s.TEXTURE_2D,R,0)}t.bindFramebuffer(s.DRAW_FRAMEBUFFER,ce.__webglMultisampledFramebuffer)}else if(T.depthBuffer&&T.storeMultisampledDepthBuffer===!1&&c){let x=T.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[x])}}}function at(T){return Math.min(i.maxSamples,T.samples)}function ue(T){let x=n.get(T);return T.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&x.__useRenderToTexture!==!1}function St(T){let x=o.render.frame;h.get(T)!==x&&(h.set(T,x),T.update())}function Re(T,x){let U=T.colorSpace,ee=T.format,Z=T.type;return T.isCompressedTexture===!0||T.isVideoTexture===!0||U!==Xt&&U!==yi&&(Ve.getTransfer(U)===Ze?(ee!==Mn||Z!==sn)&&we("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Le("WebGLTextures: Unsupported texture color space:",U)),x}function De(T){return typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement?(l.width=T.naturalWidth||T.width,l.height=T.naturalHeight||T.height):typeof VideoFrame<"u"&&T instanceof VideoFrame?(l.width=T.displayWidth,l.height=T.displayHeight):(l.width=T.width,l.height=T.height),l}this.allocateTextureUnit=Oe,this.resetTextureUnits=$,this.getTextureUnits=Q,this.setTextureUnits=_e,this.setTexture2D=pe,this.setTexture2DArray=ve,this.setTexture3D=Ce,this.setTextureCube=me,this.rebindTextures=fn,this.setupRenderTarget=pn,this.updateRenderTargetMipmap=D,this.updateMultisampleRenderTarget=ot,this.setupDepthRenderbuffer=dn,this.setupFrameBufferTexture=ct,this.useMultisampledRTT=ue,this.dispose=V}function Rb(s,e){function t(n,i=yi){let r,o=Ve.getTransfer(i);if(n===sn)return s.UNSIGNED_BYTE;if(n===nl)return s.UNSIGNED_SHORT_4_4_4_4;if(n===il)return s.UNSIGNED_SHORT_5_5_5_1;if(n===Xh)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===qh)return s.UNSIGNED_INT_10F_11F_11F_REV;if(n===Wh)return s.BYTE;if(n===jh)return s.SHORT;if(n===ur)return s.UNSIGNED_SHORT;if(n===tl)return s.INT;if(n===Nn)return s.UNSIGNED_INT;if(n===un)return s.FLOAT;if(n===Dn)return s.HALF_FLOAT;if(n===Yh)return s.ALPHA;if(n===Kh)return s.RGB;if(n===Mn)return s.RGBA;if(n===oi)return s.DEPTH_COMPONENT;if(n===gi)return s.DEPTH_STENCIL;if(n===sl)return s.RED;if(n===rl)return s.RED_INTEGER;if(n===ki)return s.RG;if(n===ol)return s.RG_INTEGER;if(n===al)return s.RGBA_INTEGER;if(n===fo||n===po||n===mo||n===go)if(o===Ze)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===fo)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===po)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===mo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===go)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===fo)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===po)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===mo)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===go)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===ll||n===cl||n===hl||n===ul)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===ll)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===cl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===hl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===ul)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===dl||n===fl||n===pl||n===ml||n===gl||n===yo||n===yl)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===dl||n===fl)return o===Ze?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===pl)return o===Ze?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===ml)return r.COMPRESSED_R11_EAC;if(n===gl)return r.COMPRESSED_SIGNED_R11_EAC;if(n===yo)return r.COMPRESSED_RG11_EAC;if(n===yl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===vl||n===xl||n===bl||n===_l||n===Sl||n===wl||n===Ml||n===Tl||n===Al||n===El||n===Cl||n===Rl||n===Pl||n===Il)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===vl)return o===Ze?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===xl)return o===Ze?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===bl)return o===Ze?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===_l)return o===Ze?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Sl)return o===Ze?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===wl)return o===Ze?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Ml)return o===Ze?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Tl)return o===Ze?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Al)return o===Ze?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===El)return o===Ze?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Cl)return o===Ze?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Rl)return o===Ze?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Pl)return o===Ze?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Il)return o===Ze?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Ll||n===Nl||n===Dl)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Ll)return o===Ze?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Nl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Dl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Ol||n===kl||n===vo||n===Ul)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Ol)return r.COMPRESSED_RED_RGTC1_EXT;if(n===kl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===vo)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Ul)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===hs?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:t}}var Pb=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Ib=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,xu=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new eo(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Vn({vertexShader:Pb,fragmentShader:Ib,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new nt(new to(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},bu=class extends In{constructor(e,t){super();let n=this,i=null,r=1,o=null,a="local-floor",c=1,l=null,h=null,d=null,u=null,f=null,p=null,v=typeof XRWebGLBinding<"u",m=new xu,g={},S=t.getContextAttributes(),M=null,w=null,E=[],A=[],y=new Be,_=null,N=null,C=new Dt;C.viewport=new et;let L=new Dt;L.viewport=new et;let B=[C,L],z=new Ya,P=null,V=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(K){let pe=E[K];return pe===void 0&&(pe=new Js,E[K]=pe),pe.getTargetRaySpace()},this.getControllerGrip=function(K){let pe=E[K];return pe===void 0&&(pe=new Js,E[K]=pe),pe.getGripSpace()},this.getHand=function(K){let pe=E[K];return pe===void 0&&(pe=new Js,E[K]=pe),pe.getHandSpace()};function Y(K){let pe=A.indexOf(K.inputSource);if(pe===-1)return;let ve=E[pe];ve!==void 0&&(ve.update(K.inputSource,K.frame,l||o),ve.dispatchEvent({type:K.type,data:K.inputSource}))}function H(){i.removeEventListener("select",Y),i.removeEventListener("selectstart",Y),i.removeEventListener("selectend",Y),i.removeEventListener("squeeze",Y),i.removeEventListener("squeezestart",Y),i.removeEventListener("squeezeend",Y),i.removeEventListener("end",H),i.removeEventListener("inputsourceschange",te);for(let K=0;K<E.length;K++){let pe=A[K];pe!==null&&(A[K]=null,E[K].disconnect(pe))}P=null,V=null,m.reset();for(let K in g)delete g[K];if(e.setRenderTarget(M),f=null,u=null,d=null,i=null,w=null,Oe.stop(),n.isPresenting=!1,e.setPixelRatio(_),e.setSize(y.width,y.height,!1),N!==null){let K=N.camera;K.fov=N.fov,K.zoom=N.zoom,K.updateProjectionMatrix(),N=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(K){r=K,n.isPresenting===!0&&we("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(K){a=K,n.isPresenting===!0&&we("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(K){l=K},this.getBaseLayer=function(){return u!==null?u:f},this.getBinding=function(){return d===null&&v&&(d=new XRWebGLBinding(i,t)),d},this.getFrame=function(){return p},this.getSession=function(){return i},this.setSession=async function(K){if(i=K,i!==null){if(M=e.getRenderTarget(),i.addEventListener("select",Y),i.addEventListener("selectstart",Y),i.addEventListener("selectend",Y),i.addEventListener("squeeze",Y),i.addEventListener("squeezestart",Y),i.addEventListener("squeezeend",Y),i.addEventListener("end",H),i.addEventListener("inputsourceschange",te),S.xrCompatible!==!0&&await t.makeXRCompatible(),_=e.getPixelRatio(),e.getSize(y),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let ve=null,Ce=null,me=null;S.depth&&(me=S.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ve=S.stencil?gi:oi,Ce=S.stencil?hs:Nn);let Ue={colorFormat:t.RGBA8,depthFormat:me,scaleFactor:r};d=this.getBinding(),u=d.createProjectionLayer(Ue),i.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),w=new hn(u.textureWidth,u.textureHeight,{format:Mn,type:sn,depthTexture:new ci(u.textureWidth,u.textureHeight,Ce,void 0,void 0,void 0,void 0,void 0,void 0,ve),stencilBuffer:S.stencil,colorSpace:e.outputColorSpace,samples:S.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let ve={antialias:S.antialias,alpha:!0,depth:S.depth,stencil:S.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(i,t,ve),i.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),w=new hn(f.framebufferWidth,f.framebufferHeight,{format:Mn,type:sn,colorSpace:e.outputColorSpace,stencilBuffer:S.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}w.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await i.requestReferenceSpace(a),Oe.setContext(i),Oe.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function te(K){for(let pe=0;pe<K.removed.length;pe++){let ve=K.removed[pe],Ce=A.indexOf(ve);Ce>=0&&(A[Ce]=null,E[Ce].disconnect(ve))}for(let pe=0;pe<K.added.length;pe++){let ve=K.added[pe],Ce=A.indexOf(ve);if(Ce===-1){for(let Ue=0;Ue<E.length;Ue++)if(Ue>=A.length){A.push(ve),Ce=Ue;break}else if(A[Ue]===null){A[Ue]=ve,Ce=Ue;break}if(Ce===-1)break}let me=E[Ce];me&&me.connect(ve)}}function j(K,pe){pe===null?K.matrixWorld.copy(K.matrix):K.matrixWorld.multiplyMatrices(pe.matrixWorld,K.matrix),K.matrixWorldInverse.copy(K.matrixWorld).invert()}this.updateCamera=function(K){if(i===null)return;let pe=K.near,ve=K.far;m.texture!==null&&(m.depthNear>0&&(pe=m.depthNear),m.depthFar>0&&(ve=m.depthFar)),z.near=L.near=C.near=pe,z.far=L.far=C.far=ve,(P!==z.near||V!==z.far)&&(i.updateRenderState({depthNear:z.near,depthFar:z.far}),P=z.near,V=z.far),z.layers.mask=K.layers.mask|6,C.layers.mask=z.layers.mask&-5,L.layers.mask=z.layers.mask&-3;let Ce=K.parent,me=z.cameras;j(z,Ce);for(let Ue=0;Ue<me.length;Ue++)j(me[Ue],Ce);z.projectionMatrix.copy(C.projectionMatrix),z.projectionMatrixInverse.copy(C.projectionMatrixInverse),N===null&&K.isPerspectiveCamera&&(N={camera:K,fov:K.fov,zoom:K.zoom}),$(K,z,Ce)};function $(K,pe,ve){ve===null?K.matrix.copy(pe.matrixWorld):(K.matrix.copy(ve.matrixWorld),K.matrix.invert(),K.matrix.multiply(pe.matrixWorld)),K.matrix.decompose(K.position,K.quaternion,K.scale),K.updateMatrixWorld(!0),K.projectionMatrix.copy(pe.projectionMatrix),K.projectionMatrixInverse.copy(pe.projectionMatrixInverse),K.isPerspectiveCamera&&(K.fov=es*2*Math.atan(1/K.projectionMatrix.elements[5]),K.zoom=1)}this.getCamera=function(){return z},this.getFoveation=function(){if(!(u===null&&f===null))return c},this.setFoveation=function(K){c=K,u!==null&&(u.fixedFoveation=K),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=K)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(z)},this.getCameraTexture=function(K){return g[K]};let Q=null;function _e(K,pe){if(h=pe.getViewerPose(l||o),p=pe,h!==null){let ve=h.views;f!==null&&(e.setRenderTargetFramebuffer(w,f.framebuffer),e.setRenderTarget(w));let Ce=!1;ve.length!==z.cameras.length&&(z.cameras.length=0,Ce=!0);for(let Pe=0;Pe<ve.length;Pe++){let $e=ve[Pe],it=null;if(f!==null)it=f.getViewport($e);else{let It=d.getViewSubImage(u,$e);it=It.viewport,Pe===0&&(e.setRenderTargetTextures(w,It.colorTexture,It.depthStencilTexture),e.setRenderTarget(w))}let Xe=B[Pe];Xe===void 0&&(Xe=new Dt,Xe.layers.enable(Pe),Xe.viewport=new et,B[Pe]=Xe),Xe.matrix.fromArray($e.transform.matrix),Xe.matrix.decompose(Xe.position,Xe.quaternion,Xe.scale),Xe.projectionMatrix.fromArray($e.projectionMatrix),Xe.projectionMatrixInverse.copy(Xe.projectionMatrix).invert(),Xe.viewport.set(it.x,it.y,it.width,it.height),Pe===0&&(z.matrix.copy(Xe.matrix),z.matrix.decompose(z.position,z.quaternion,z.scale)),Ce===!0&&z.cameras.push(Xe)}let me=i.enabledFeatures;if(me&&me.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&v){d=n.getBinding();let Pe=d.getDepthInformation(ve[0]);Pe&&Pe.isValid&&Pe.texture&&m.init(Pe,i.renderState)}if(me&&me.includes("camera-access")&&v){e.state.unbindTexture(),d=n.getBinding();for(let Pe=0;Pe<ve.length;Pe++){let $e=ve[Pe].camera;if($e){let it=g[$e];it||(it=new eo,g[$e]=it);let Xe=d.getCameraImage($e);it.sourceTexture=Xe}}}}for(let ve=0;ve<E.length;ve++){let Ce=A[ve],me=E[ve];Ce!==null&&me!==void 0&&me.update(Ce,pe,l||o)}Q&&Q(K,pe),pe.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:pe}),p=null}let Oe=new jp;Oe.setAnimationLoop(_e),this.setAnimationLoop=function(K){Q=K},this.dispose=function(){}}},Lb=new Ee,tm=new Ne;tm.set(-1,0,0,0,1,0,0,0,1);function Nb(s,e){function t(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function n(m,g){g.color.getRGB(m.fogColor.value,au(s)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function i(m,g,S,M,w){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(m,g):g.isMeshLambertMaterial?(r(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(m,g),d(m,g)):g.isMeshPhongMaterial?(r(m,g),h(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(m,g),u(m,g),g.isMeshPhysicalMaterial&&f(m,g,w)):g.isMeshMatcapMaterial?(r(m,g),p(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),v(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(o(m,g),g.isLineDashedMaterial&&a(m,g)):g.isPointsMaterial?c(m,g,S,M):g.isSpriteMaterial?l(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,t(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,t(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===Kt&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,t(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===Kt&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,t(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,t(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,t(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);let S=e.get(g),M=S.envMap,w=S.envMapRotation;M&&(m.envMap.value=M,m.envMapRotation.value.setFromMatrix4(Lb.makeRotationFromEuler(w)).transpose(),M.isCubeTexture&&M.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(tm),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,t(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,t(g.aoMap,m.aoMapTransform))}function o(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,t(g.map,m.mapTransform))}function a(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function c(m,g,S,M){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*S,m.scale.value=M*.5,g.map&&(m.map.value=g.map,t(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function l(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,t(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function h(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function d(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function u(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,t(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,t(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function f(m,g,S){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,t(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,t(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,t(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,t(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,t(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,t(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===Kt&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,t(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,t(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=S.texture,m.transmissionSamplerSize.value.set(S.width,S.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,t(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,t(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,t(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,t(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,t(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function v(m,g){let S=e.get(g).light;m.referencePosition.value.setFromMatrixPosition(S.matrixWorld),m.nearDistance.value=S.shadow.camera.near,m.farDistance.value=S.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function Db(s,e,t,n){let i={},r={};function o(S,M){let w=M.program;n.uniformBlockBinding(S,w,i[S.id])}function a(S,M){let w=i[S.id];w===void 0&&(p(S),w=c(S),i[S.id]=w,S.addEventListener("dispose",m));let E=M.program;n.updateUBOMapping(S,E);let A=e.render.frame;r[S.id]!==A&&(l(S),r[S.id]=A)}function c(S){let M=s.createBuffer(),w=S.__size,E=S.usage;return s.bindBuffer(s.UNIFORM_BUFFER,M),s.bufferData(s.UNIFORM_BUFFER,w,E),s.bindBuffer(s.UNIFORM_BUFFER,null),M}function l(S){let M=i[S.id],w=S.uniforms,E=S.__cache;s.bindBuffer(s.UNIFORM_BUFFER,M);for(let A=0,y=w.length;A<y;A++){let _=w[A];if(Array.isArray(_))for(let N=0,C=_.length;N<C;N++)h(_[N],A,N,E);else h(_,A,0,E)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function h(S,M,w,E){if(u(S,M,w,E)===!0){let A=S.__offset,y=S.value;if(Array.isArray(y)){let _=0;for(let N=0;N<y.length;N++){let C=y[N],L=v(C,!0);d(C,S.__data,_),_+=L.storage/Float32Array.BYTES_PER_ELEMENT}}else d(y,S.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,A,S.__data)}}function d(S,M,w){typeof S=="number"||typeof S=="boolean"?M[w]=S:S.isMatrix3?(M[w]=S.elements[0],M[w+1]=S.elements[1],M[w+2]=S.elements[2],M[w+3]=0,M[w+4]=S.elements[3],M[w+5]=S.elements[4],M[w+6]=S.elements[5],M[w+7]=0,M[w+8]=S.elements[6],M[w+9]=S.elements[7],M[w+10]=S.elements[8],M[w+11]=0):ArrayBuffer.isView(S)?M.set(S.subarray(0,M.length-w),w):S.toArray(M,w)}function u(S,M,w,E){let A=S.value,y=M+"_"+w;if(Array.isArray(A)){E[y]===void 0&&(E[y]=[]);let _=E[y],N=!1;for(let C=0;C<A.length;C++)f(A[C],_,C)===!0&&(N=!0);return N}return f(A,E,y)}function f(S,M,w){if(M[w]===void 0)return typeof S=="number"||typeof S=="boolean"?M[w]=S:ArrayBuffer.isView(S)?M[w]=S.slice():M[w]=S.clone(),!0;{let E=M[w];if(typeof S=="number"||typeof S=="boolean"){if(E!==S)return M[w]=S,!0}else{if(ArrayBuffer.isView(S))return!0;if(E.equals(S)===!1)return E.copy(S),!0}}return!1}function p(S){let M=S.uniforms,w=0,E=16;for(let y=0,_=M.length;y<_;y++){let N=Array.isArray(M[y])?M[y]:[M[y]];for(let C=0,L=N.length;C<L;C++){let B=N[C],z=Array.isArray(B.value)?B.value:[B.value],P=Array.isArray(M[y])||Array.isArray(B.value),V=w;for(let H=0,te=z.length;H<te;H++){let j=z[H],$=v(j,P),Q=w%E,_e=Q%$.boundary,Oe=Q+_e;w+=_e,Oe!==0&&E-Oe<$.storage&&(w+=E-Oe),H===0&&(V=w),w+=$.storage}let Y=B.type==="int"?Int32Array:B.type==="uint"?Uint32Array:Float32Array;B.__data=new Y((w-V)/Float32Array.BYTES_PER_ELEMENT),B.__offset=V}}let A=w%E;return A>0&&(w+=E-A),S.__size=w,S.__cache={},this}function v(S,M){let w={boundary:0,storage:0};return typeof S=="number"||typeof S=="boolean"?(w.boundary=4,w.storage=4):S.isVector2?(w.boundary=8,w.storage=8):S.isVector3||S.isColor?(w.boundary=16,w.storage=12):S.isVector4?(w.boundary=16,w.storage=16):S.isMatrix3?(w.boundary=16,w.storage=48):S.isMatrix4?(w.boundary=16,w.storage=64):S.isTexture?we("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(S)?(w.boundary=16,w.storage=S.byteLength):we("WebGLRenderer: Unsupported uniform value type.",S),M===!0&&(w.boundary=16,w.storage=Math.ceil(w.storage/16)*16),w}function m(S){let M=S.target;M.removeEventListener("dispose",m),s.deleteBuffer(i[M.id]),delete i[M.id],delete r[M.id]}function g(){for(let S in i)s.deleteBuffer(i[S]);i={},r={}}return{bind:o,update:a,dispose:g}}var Ob=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Kn=null;function kb(){return Kn===null&&(Kn=new er(Ob,16,16,ki,Dn),Kn.name="DFG_LUT",Kn.minFilter=Mt,Kn.magFilter=Mt,Kn.wrapS=xn,Kn.wrapT=xn,Kn.generateMipmaps=!1,Kn.needsUpdate=!0),Kn}var ql=class{constructor(e={}){let{canvas:t=gp(),context:n=null,depth:i=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:u=!1,outputBufferType:f=sn}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=o;let v=f,m=new Set([al,ol,rl]),g=new Set([sn,Nn,ur,hs,nl,il]),S=new Uint32Array(4),M=new Int32Array(4),w={textures:[],min:[],max:[],resolution:[]},E=null,A=null,y=[],_=[],N=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Sn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let C=this,L=!1,B=null,z=null,P=null,V=null;this._outputColorSpace=ut;let Y=0,H=0,te=null,j=-1,$=null,Q=new et,_e=new et,Oe=null,K=new Ae(0),pe=0,ve=t.width,Ce=t.height,me=1,Ue=null,vt=null,Pe=new et(0,0,ve,Ce),$e=new et(0,0,ve,Ce),it=!1,Xe=new Hn,It=new ka,_t=!1,Jt=!1,ct=new Ee,On=new O,Et=new et,dn={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},fn=!1;function pn(){return te===null?me:1}let D=n;function mn(b,I){return t.getContext(b,I)}let ot,at,ue,St,Re,De,T,x,U,ee,Z,se,ce,X,q,oe,R,J,W,ae,ie,re,Me;try{let b={alpha:!0,depth:i,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"187"}`),t.addEventListener("webglcontextlost",Te,!1),t.addEventListener("webglcontextrestored",Fe,!1),t.addEventListener("webglcontextcreationerror",de,!1),D===null){let I="webgl2";if(D=mn(I,b),D===null)throw mn(I)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}ze()}catch(b){throw t.removeEventListener("webglcontextlost",Te,!1),t.removeEventListener("webglcontextrestored",Fe,!1),t.removeEventListener("webglcontextcreationerror",de,!1),Le("WebGLRenderer: "+b.message),b}function ze(){ot=new qx(D),ot.init(),ie=new Rb(D,ot),at=new kx(D,ot,e,ie),ue=new Eb(D,ot),at.reversedDepthBuffer&&u&&ue.buffers.depth.setReversed(!0),z=D.createFramebuffer(),P=D.createFramebuffer(),V=D.createFramebuffer(),St=new Jx(D),Re=new fb,De=new Cb(D,ot,ue,Re,at,ie,St),T=new Xx(C),x=new $g(D),re=new Dx(D,x),U=new Yx(D,x,St,re),ee=new $x(D,U,x,re,St),J=new Zx(D,at,De),q=new Ux(Re),Z=new db(C,T,ot,at,re,q),se=new Nb(C,Re),ce=new mb,X=new _b(ot),R=new Nx(C,T,ue,ee,p,c),oe=new Ab(C,ee,at),Me=new Db(D,St,at,ue),W=new Ox(D,ot,St),ae=new Kx(D,ot,St),St.programs=Z.programs,C.capabilities=at,C.extensions=ot,C.properties=Re,C.renderLists=ce,C.shadowMap=oe,C.state=ue,C.info=St}v!==sn&&(N=new e0(v,t.width,t.height,a,i,r));let ne=new bu(C,D);this.xr=ne,this.getContext=function(){return D},this.getContextAttributes=function(){return D.getContextAttributes()},this.forceContextLoss=function(){let b=ot.get("WEBGL_lose_context");b&&b.loseContext()},this.forceContextRestore=function(){let b=ot.get("WEBGL_lose_context");b&&b.restoreContext()},this.getPixelRatio=function(){return me},this.setPixelRatio=function(b){b!==void 0&&(me=b,this.setSize(ve,Ce,!1))},this.getSize=function(b){return b.set(ve,Ce)},this.setSize=function(b,I,G=!0){if(ne.isPresenting){we("WebGLRenderer: Can't change size while VR device is presenting.");return}ve=b,Ce=I,t.width=Math.floor(b*me),t.height=Math.floor(I*me),G===!0&&(t.style.width=b+"px",t.style.height=I+"px"),N!==null&&N.setSize(t.width,t.height),this.setViewport(0,0,b,I)},this.getDrawingBufferSize=function(b){return b.set(ve*me,Ce*me).floor()},this.setDrawingBufferSize=function(b,I,G){ve=b,Ce=I,me=G,t.width=Math.floor(b*G),t.height=Math.floor(I*G),this.setViewport(0,0,b,I)},this.setEffects=function(b){if(v===sn){Le("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(b){for(let I=0;I<b.length;I++)if(b[I].isOutputPass===!0){we("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}N.setEffects(b||[])},this.getCurrentViewport=function(b){return b.copy(Q)},this.getViewport=function(b){return b.copy(Pe)},this.setViewport=function(b,I,G,k){b.isVector4?Pe.set(b.x,b.y,b.z,b.w):Pe.set(b,I,G,k),ue.viewport(Q.copy(Pe).multiplyScalar(pn()).round())},this.getScissor=function(b){return b.copy($e)},this.setScissor=function(b,I,G,k){b.isVector4?$e.set(b.x,b.y,b.z,b.w):$e.set(b,I,G,k),ue.scissor(_e.copy($e).multiplyScalar(pn()).round())},this.getScissorTest=function(){return it},this.setScissorTest=function(b){ue.setScissorTest(it=b)},this.setOpaqueSort=function(b){Ue=b},this.setTransparentSort=function(b){vt=b},this.getClearColor=function(b){return b.copy(R.getClearColor())},this.setClearColor=function(){R.setClearColor(...arguments)},this.getClearAlpha=function(){return R.getClearAlpha()},this.setClearAlpha=function(){R.setClearAlpha(...arguments)},this.clear=function(b=!0,I=!0,G=!0){let k=0;if(b){let F=!1;if(te!==null){let he=te.texture.format;F=m.has(he)}if(F){let he=te.texture.type,ye=g.has(he),le=R.getClearColor(),ge=R.getClearAlpha(),Se=le.r,ke=le.g,qe=le.b;ye?(S[0]=Se,S[1]=ke,S[2]=qe,S[3]=ge,D.clearBufferuiv(D.COLOR,0,S)):(M[0]=Se,M[1]=ke,M[2]=qe,M[3]=ge,D.clearBufferiv(D.COLOR,0,M))}else k|=D.COLOR_BUFFER_BIT}I&&(k|=D.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),G&&(k|=D.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),k!==0&&D.clear(k)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(b){b.setRenderer(this),B=b},this.dispose=function(){t.removeEventListener("webglcontextlost",Te,!1),t.removeEventListener("webglcontextrestored",Fe,!1),t.removeEventListener("webglcontextcreationerror",de,!1),R.dispose(),ce.dispose(),X.dispose(),De.dispose(),Re.dispose(),T.dispose(),ee.dispose(),U.dispose(),re.dispose(),Me.dispose(),Z.dispose(),ne.dispose(),ne.removeEventListener("sessionstart",id),ne.removeEventListener("sessionend",sd),Bi.stop()};function Te(b){b.preventDefault(),Vr("WebGLRenderer: Context Lost."),L=!0}function Fe(){Vr("WebGLRenderer: Context Restored."),L=!1;let b=St.autoReset,I=oe.enabled,G=oe.autoUpdate,k=oe.needsUpdate,F=oe.type;ze(),St.autoReset=b,oe.enabled=I,oe.autoUpdate=G,oe.needsUpdate=k,oe.type=F}function de(b){Le("WebGLRenderer: A WebGL context could not be created. Reason: ",b.statusMessage)}function Qe(b){let I=b.target;I.removeEventListener("dispose",Qe),Ct(I)}function Ct(b){xi(b),Re.remove(b)}function xi(b){let I=Re.get(b).programs;I!==void 0&&(I.forEach(function(G){Z.releaseProgram(G)}),b.isShaderMaterial&&Z.releaseShaderCache(b))}this.renderBufferDirect=function(b,I,G,k,F,he){I===null&&(I=dn);let ye=F.isMesh&&F.matrixWorld.determinantAffine()<0,le=Im(b,I,G,k,F);ue.setMaterial(k,ye);let ge=G.index,Se=1;if(k.wireframe===!0){if(ge=U.getWireframeAttribute(G),ge===void 0)return;Se=2}let ke=G.drawRange,qe=G.attributes.position,xe=ke.start*Se,Ye=(ke.start+ke.count)*Se;he!==null&&(xe=Math.max(xe,he.start*Se),Ye=Math.min(Ye,(he.start+he.count)*Se)),ge!==null?(xe=Math.max(xe,0),Ye=Math.min(Ye,ge.count)):qe!=null&&(xe=Math.max(xe,0),Ye=Math.min(Ye,qe.count));let xt=Ye-xe;if(xt<0||xt===1/0)return;re.setup(F,k,le,G,ge);let rt,st=W;if(ge!==null&&(rt=x.get(ge),st=ae,st.setIndex(rt)),F.isMesh)k.wireframe===!0?(ue.setLineWidth(k.wireframeLinewidth*pn()),st.setMode(D.LINES)):st.setMode(D.TRIANGLES);else if(F.isLine){let kt=k.linewidth;kt===void 0&&(kt=1),ue.setLineWidth(kt*pn()),F.isLineSegments?st.setMode(D.LINES):F.isLineLoop?st.setMode(D.LINE_LOOP):st.setMode(D.LINE_STRIP)}else F.isPoints?st.setMode(D.POINTS):F.isSprite&&st.setMode(D.TRIANGLES);if(F.isBatchedMesh)if(ot.get("WEBGL_multi_draw"))st.renderMultiDraw(F._multiDrawStarts,F._multiDrawCounts,F._multiDrawCount);else{let kt=F._multiDrawStarts,be=F._multiDrawCounts,Ht=F._multiDrawCount,Je=ge?x.get(ge).bytesPerElement:1,zi=Re.get(k).currentProgram.getUniforms();for(let Ut=0;Ut<Ht;Ut++)zi.setValue(D,"_gl_DrawID",Ut),st.render(kt[Ut]/Je,be[Ut])}else if(F.isInstancedMesh)st.renderInstances(xe,xt,F.count);else if(G.isInstancedBufferGeometry){let kt=G._maxInstanceCount!==void 0?G._maxInstanceCount:1/0,be=Math.min(G.instanceCount,kt);st.renderInstances(xe,xt,be)}else st.render(xe,xt)};function nd(b,I,G,k){B!==null&&b.isNodeMaterial&&B.setObject(k,b),_t===!0&&q.setState(b,G,!1),b.transparent===!0&&b.side===nn&&b.forceSinglePass===!1?(b.side=Kt,b.needsUpdate=!0,vr(b,I,k),b.side=qn,b.needsUpdate=!0,vr(b,I,k),b.side=nn):vr(b,I,k)}this.compile=function(b,I,G=null){G===null&&(G=b),B!==null&&B.renderStart(b,I,G),A=X.get(G),A.init(I),_.push(A),G.traverseVisible(function(F){F.isLight&&F.layers.test(I.layers)&&(A.pushLight(F),F.castShadow&&A.pushShadow(F))}),b!==G&&b.traverseVisible(function(F){F.isLight&&F.layers.test(I.layers)&&(A.pushLight(F),F.castShadow&&A.pushShadow(F))}),A.setupLights(),B!==null&&B.updateLights(A.state.lightsArray),Jt=this.localClippingEnabled,_t=q.init(this.clippingPlanes,Jt),_t===!0&&q.setGlobalState(this.clippingPlanes,I),B!==null&&oe.render(A.state.shadowsArray,G,I);let k=new Set;return b.traverse(function(F){if(!(F.isMesh||F.isPoints||F.isLine||F.isSprite))return;let he=F.material;if(he)if(Array.isArray(he))for(let ye=0;ye<he.length;ye++){let le=he[ye];nd(le,G,I,F),k.add(le)}else nd(he,G,I,F),k.add(he)}),A=_.pop(),B!==null&&B.renderEnd(),k},this.compileAsync=function(b,I,G=null){let k=this.compile(b,I,G);return new Promise(F=>{function he(){if(k.forEach(function(ye){let ge=Re.get(ye).currentProgram;(ge===void 0||ge.isReady())&&k.delete(ye)}),k.size===0){F(b);return}setTimeout(he,10)}ot.get("KHR_parallel_shader_compile")!==null?he():setTimeout(he,10)})};let Rc=null;function Rm(b){Rc&&Rc(b)}function id(){Bi.stop()}function sd(){Bi.start()}let Bi=new jp;Bi.setAnimationLoop(Rm),typeof self<"u"&&Bi.setContext(self),this.setAnimationLoop=function(b){Rc=b,ne.setAnimationLoop(b),b===null?Bi.stop():Bi.start()},ne.addEventListener("sessionstart",id),ne.addEventListener("sessionend",sd),this.render=function(b,I){if(I!==void 0&&I.isCamera!==!0){Le("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(L===!0)return;B!==null&&B.renderStart(b,I);let G=ne.enabled===!0&&ne.isPresenting===!0,k=N!==null&&(te===null||G)&&N.begin(C,te);if(b.matrixWorldAutoUpdate===!0&&b.updateMatrixWorld(),I.parent===null&&I.matrixWorldAutoUpdate===!0&&I.updateMatrixWorld(),ne.enabled===!0&&ne.isPresenting===!0&&(N===null||N.isCompositing()===!1)&&(ne.cameraAutoUpdate===!0&&ne.updateCamera(I),I=ne.getCamera()),b.isScene===!0&&b.onBeforeRender(C,b,I,te),A=X.get(b,_.length),A.init(I),A.state.textureUnits=De.getTextureUnits(),_.push(A),ct.multiplyMatrices(I.projectionMatrix,I.matrixWorldInverse),I.isArrayCamera?It.setFromArrayCamera(I):Xe.setFromProjectionMatrix(ct,bn,I.reversedDepth),Jt=this.localClippingEnabled,_t=q.init(this.clippingPlanes,Jt),E=ce.get(b,y.length),E.init(),y.push(E),this.info.render.frame++,ne.enabled===!0&&ne.isPresenting===!0){let ye=C.xr.getDepthSensingMesh();ye!==null&&Pc(ye,I,-1/0,C.sortObjects)}Pc(b,I,0,C.sortObjects),E.finish(),B!==null&&B.updateLights(A.state.lightsArray),C.sortObjects===!0&&E.sort(Ue,vt),fn=ne.enabled===!1||ne.isPresenting===!1||ne.hasDepthSensing()===!1,fn&&R.addToRenderList(E,b),this.info.autoReset===!0&&this.info.reset(),_t===!0&&q.beginShadows();let F=A.state.shadowsArray;if(oe.render(F,b,I),_t===!0&&q.endShadows(),(k&&N.hasRenderPass())===!1){let ye=E.opaque,le=E.transmissive;if(A.setupLights(),I.isArrayCamera){let ge=I.cameras;if(le.length>0)for(let Se=0,ke=ge.length;Se<ke;Se++){let qe=ge[Se];od(ye,le,b,qe)}fn&&R.render(b);for(let Se=0,ke=ge.length;Se<ke;Se++){let qe=ge[Se];rd(E,b,qe,qe.viewport)}}else le.length>0&&od(ye,le,b,I),fn&&R.render(b),rd(E,b,I)}te!==null&&H===0&&(De.updateMultisampleRenderTarget(te),De.updateRenderTargetMipmap(te)),k&&N.end(C),b.isScene===!0&&b.onAfterRender(C,b,I),re.resetDefaultState(),j=-1,$=null,_.pop(),_.length>0?(A=_[_.length-1],De.setTextureUnits(A.state.textureUnits),_t===!0&&q.setGlobalState(C.clippingPlanes,A.state.camera)):A=null,y.pop(),y.length>0?E=y[y.length-1]:E=null,B!==null&&B.renderEnd()};function Pc(b,I,G,k){if(b.visible===!1)return;if(b.layers.test(I.layers)){if(b.isGroup)G=b.renderOrder;else if(b.isLOD)b.autoUpdate===!0&&b.update(I);else if(b.isLight)A.pushLight(b),b.castShadow&&A.pushShadow(b);else if(b.isSprite){let ye=I.isArrayCamera?It:Xe;if(!b.frustumCulled||b.intersectsFrustum(ye)){k&&Et.setFromMatrixPosition(b.matrixWorld).applyMatrix4(ct);let le=ee.update(b),ge=b.material;ge.visible&&E.push(b,le,ge,G,Et.z,null,I)}}else if(b.isMesh||b.isLine||b.isPoints){let ye=I.isArrayCamera?It:Xe;if(!b.frustumCulled||b.intersectsFrustum(ye)){let le=ee.update(b),ge=b.material;if(k&&(b.boundingSphere!==void 0?(b.boundingSphere===null&&b.computeBoundingSphere(),Et.copy(b.boundingSphere.center)):(le.boundingSphere===null&&le.computeBoundingSphere(),Et.copy(le.boundingSphere.center)),Et.applyMatrix4(b.matrixWorld).applyMatrix4(ct)),Array.isArray(ge)){let Se=le.groups;for(let ke=0,qe=Se.length;ke<qe;ke++){let xe=Se[ke],Ye=ge[xe.materialIndex];Ye&&Ye.visible&&E.push(b,le,Ye,G,Et.z,xe,I)}}else ge.visible&&E.push(b,le,ge,G,Et.z,null,I)}}}let he=b.children;for(let ye=0,le=he.length;ye<le;ye++)Pc(he[ye],I,G,k)}function rd(b,I,G,k){let{opaque:F,transmissive:he,transparent:ye}=b;A.setupLightsView(G),_t===!0&&q.setGlobalState(C.clippingPlanes,G),k&&ue.viewport(Q.copy(k)),F.length>0&&Ro(F,I,G),he.length>0&&Ro(he,I,G),ye.length>0&&Ro(ye,I,G),ue.buffers.depth.setTest(!0),ue.buffers.depth.setMask(!0),ue.buffers.color.setMask(!0),ue.setPolygonOffset(!1)}function od(b,I,G,k){if((G.isScene===!0?G.overrideMaterial:null)!==null)return;if(A.state.transmissionRenderTarget[k.id]===void 0){let xe=ot.has("EXT_color_buffer_half_float")||ot.has("EXT_color_buffer_float");A.state.transmissionRenderTarget[k.id]=new hn(1,1,{generateMipmaps:!0,type:xe?Dn:sn,minFilter:wn,samples:Math.max(4,at.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Ve.workingColorSpace})}let he=A.state.transmissionRenderTarget[k.id],ye=k.viewport||Q;he.setSize(ye.z*C.transmissionResolutionScale,ye.w*C.transmissionResolutionScale);let le=C.getRenderTarget(),ge=C.getActiveCubeFace(),Se=C.getActiveMipmapLevel();C.setRenderTarget(he),C.getClearColor(K),pe=C.getClearAlpha(),pe<1&&C.setClearColor(16777215,.5),C.clear(),fn&&R.render(G);let ke=C.toneMapping;C.toneMapping=Sn;let qe=k.viewport;if(k.viewport!==void 0&&(k.viewport=void 0),A.setupLightsView(k),_t===!0&&q.setGlobalState(C.clippingPlanes,k),Ro(b,G,k),De.updateMultisampleRenderTarget(he),De.updateRenderTargetMipmap(he),ot.has("WEBGL_multisampled_render_to_texture")===!1){let xe=!1;for(let Ye=0,xt=I.length;Ye<xt;Ye++){let rt=I[Ye],{object:st,geometry:kt,material:be,group:Ht}=rt;if(be.side===nn&&st.layers.test(k.layers)){let Je=be.side;be.side=Kt,be.needsUpdate=!0,ad(st,G,k,kt,be,Ht),be.side=Je,be.needsUpdate=!0,xe=!0}}xe===!0&&(De.updateMultisampleRenderTarget(he),De.updateRenderTargetMipmap(he))}C.setRenderTarget(le,ge,Se),C.setClearColor(K,pe),qe!==void 0&&(k.viewport=qe),C.toneMapping=ke}function Ro(b,I,G){let k=I.isScene===!0?I.overrideMaterial:null;for(let F=0,he=b.length;F<he;F++){let ye=b[F],{object:le,geometry:ge,group:Se}=ye,ke=ye.material;ke.allowOverride===!0&&k!==null&&(ke=k),le.layers.test(G.layers)&&ad(le,I,G,ge,ke,Se)}}function ad(b,I,G,k,F,he){B!==null&&F.isNodeMaterial&&B.setObject(b,F),b.onBeforeRender(C,I,G,k,F,he),b.modelViewMatrix.multiplyMatrices(G.matrixWorldInverse,b.matrixWorld),b.normalMatrix.getNormalMatrix(b.modelViewMatrix),F.onBeforeRender(C,I,G,k,b,he),F.transparent===!0&&F.side===nn&&F.forceSinglePass===!1?(F.side=Kt,F.needsUpdate=!0,C.renderBufferDirect(G,I,k,F,b,he),F.side=qn,F.needsUpdate=!0,C.renderBufferDirect(G,I,k,F,b,he),F.side=nn):C.renderBufferDirect(G,I,k,F,b,he),b.onAfterRender(C,I,G,k,F,he)}function ld(b){let I=0;for(let G of b)G.texture!==null&&I++;return I}function vr(b,I,G){I.isScene!==!0&&(I=dn);let k=Re.get(b),F=A.state.lights,he=A.state.shadowsArray,ye=F.state.version,le=Z.getParameters(b,F.state,he,I,G,A.state.lightProbeGridArray),ge=Z.getProgramCacheKey(le),Se=k.programs;k.environment=b.isMeshStandardMaterial||b.isMeshLambertMaterial||b.isMeshPhongMaterial?I.environment:null,k.fog=I.fog;let ke=b.isMeshStandardMaterial||b.isMeshLambertMaterial&&!b.envMap||b.isMeshPhongMaterial&&!b.envMap;k.envMap=T.get(b.envMap||k.environment,ke),k.envMapRotation=k.environment!==null&&b.envMap===null?I.environmentRotation:b.envMapRotation,Se===void 0&&(b.addEventListener("dispose",Qe),Se=new Map,k.programs=Se,k.programVariants=new Map);let qe=Se.get(ge);if(qe!==void 0){if(k.currentProgram===qe&&k.lightsStateVersion===ye)return hd(b,le),qe}else le.uniforms=Z.getUniforms(b),B!==null&&b.isNodeMaterial&&B.build(b,G,le),b.onBeforeCompile(le,C),qe=Z.acquireProgram(le,ge),Se.set(ge,qe),k.uniforms=le.uniforms;let xe=k.uniforms;return(!b.isShaderMaterial&&!b.isRawShaderMaterial||b.clipping===!0)&&(xe.clippingPlanes=q.uniform),hd(b,le),k.needsLights=Nm(b),k.lightsStateVersion=ye,k.needsLights&&(xe.ambientLightColor.value=F.state.ambient,xe.lightProbe.value=F.state.probe,xe.sunLights.value=F.state.sun,xe.sunLightShadows.value=F.state.sunShadow,xe.directionalLights.value=F.state.directional,xe.directionalLightShadows.value=F.state.directionalShadow,xe.spotLights.value=F.state.spot,xe.spotLightShadows.value=F.state.spotShadow,xe.rectAreaLights.value=F.state.rectArea,xe.ltc_1.value=F.state.rectAreaLTC1,xe.ltc_2.value=F.state.rectAreaLTC2,xe.pointLights.value=F.state.point,xe.pointLightShadows.value=F.state.pointShadow,xe.hemisphereLights.value=F.state.hemi,xe.sunShadowMatrix.value=F.state.sunShadowMatrix,xe.sunShadowCascade.value=F.state.sunShadowCascade,xe.directionalShadowMatrix.value=F.state.directionalShadowMatrix,xe.spotLightMatrix.value=F.state.spotLightMatrix,xe.spotLightMap.value=F.state.spotLightMap,xe.pointShadowMatrix.value=F.state.pointShadowMatrix),k.numLightProbeGrids=ld(A.state.lightProbeGridArray),k.currentProgram=qe,k.uniformsList=null,qe}function Pm(b,I,G,k,F){let he=Re.get(b),ye=he.currentProgram.id+","+k+","+F,le=he.programVariants.get(ye);return le===void 0?(le=vr(b,I,G),he.programVariants.set(ye,le)):(he.currentProgram=le,he.uniformsList=null,he.outputColorSpace=k,he.toneMapping=F),le}function cd(b){if(b.uniformsList===null){let I=b.currentProgram.getUniforms();b.uniformsList=fr.seqWithValue(I.seq,b.uniforms)}return b.uniformsList}function hd(b,I){let G=Re.get(b);G.outputColorSpace=I.outputColorSpace,G.batching=I.batching,G.batchingColor=I.batchingColor,G.instancing=I.instancing,G.instancingColor=I.instancingColor,G.instancingMorph=I.instancingMorph,G.skinning=I.skinning,G.morphTargets=I.morphTargets,G.morphNormals=I.morphNormals,G.morphColors=I.morphColors,G.morphTargetsCount=I.morphTargetsCount,G.numClippingPlanes=I.numClippingPlanes,G.numIntersection=I.numClipIntersection,G.vertexAlphas=I.vertexAlphas,G.vertexTangents=I.vertexTangents,G.toneMapping=I.toneMapping}function Im(b,I,G,k,F){I.isScene!==!0&&(I=dn),De.resetTextureUnits();let he=I.fog,ye=k.isMeshStandardMaterial||k.isMeshLambertMaterial||k.isMeshPhongMaterial?I.environment:null,le=te===null?C.outputColorSpace:te.isXRRenderTarget===!0?te.texture.colorSpace:Ve.workingColorSpace,ge=k.isMeshStandardMaterial||k.isMeshLambertMaterial&&!k.envMap||k.isMeshPhongMaterial&&!k.envMap,Se=T.get(k.envMap||ye,ge),ke=k.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,qe=!!G.attributes.tangent&&(!!k.normalMap||k.anisotropy>0),xe=!!G.morphAttributes.position,Ye=!!G.morphAttributes.normal,xt=!!G.morphAttributes.color,rt=Sn;k.toneMapped&&(te===null||te.isXRRenderTarget===!0)&&(rt=C.toneMapping);let st=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,kt=st!==void 0?st.length:0,be=Re.get(k),Ht=A.state.lights;if(_t===!0&&(Jt===!0||b!==$)){let ht=b===$&&k.id===j;q.setState(k,b,ht)}let Je=!1,zi=!1;k.version===be.__version?be.needsLights&&be.lightsStateVersion!==Ht.state.version||F.isBatchedMesh&&be.batching===!1||!F.isBatchedMesh&&be.batching===!0||F.isBatchedMesh&&be.batchingColor===!0&&F._colorsTexture===null||F.isBatchedMesh&&be.batchingColor===!1&&F._colorsTexture!==null||F.isInstancedMesh&&be.instancing===!1||!F.isInstancedMesh&&be.instancing===!0||F.isSkinnedMesh&&be.skinning===!1||!F.isSkinnedMesh&&be.skinning===!0||F.isInstancedMesh&&be.instancingColor===!0&&F.instanceColor===null||F.isInstancedMesh&&be.instancingColor===!1&&F.instanceColor!==null||F.isInstancedMesh&&be.instancingMorph===!0&&F.morphTexture===null||F.isInstancedMesh&&be.instancingMorph===!1&&F.morphTexture!==null||be.envMap!==Se||k.fog===!0&&be.fog!==he||be.numClippingPlanes!==void 0&&(be.numClippingPlanes!==q.numPlanes||be.numIntersection!==q.numIntersection)||be.vertexAlphas!==ke||be.vertexTangents!==qe||be.morphTargets!==xe||be.morphNormals!==Ye||be.morphColors!==xt||be.morphTargetsCount!==kt||be.numLightProbeGrids!==ld(A.state.lightProbeGridArray)?Je=!0:(be.outputColorSpace!==le||be.toneMapping!==rt)&&(zi=!0):(Je=!0,be.__version=k.version);let Ut=be.currentProgram;(Je===!0||zi===!0)&&(Ut=zi===!0?Pm(k,I,F,le,rt):vr(k,I,F),B&&k.isNodeMaterial&&B.onUpdateProgram(k,Ut,be));let Po=!1,bi=!1,Gi=!1,Ke=Ut.getUniforms(),Lt=be.uniforms;if(ue.useProgram(Ut.program)&&(Po=!0,bi=!0,Gi=!0),k.id!==j&&(j=k.id,bi=!0),Po||$!==b){ue.buffers.depth.getReversed()&&b.reversedDepth!==!0&&(b._reversedDepth=!0,b.updateProjectionMatrix()),Ke.setValue(D,"projectionMatrix",b.projectionMatrix),Ke.setValue(D,"viewMatrix",b.matrixWorldInverse);let Rt=Ke.map.cameraPosition;Rt!==void 0&&Rt.setValue(D,On.setFromMatrixPosition(b.matrixWorld)),at.logarithmicDepthBuffer&&Ke.setValue(D,"logDepthBufFC",2/(Math.log(b.far+1)/Math.LN2)),(k.isMeshPhongMaterial||k.isMeshToonMaterial||k.isMeshLambertMaterial||k.isMeshBasicMaterial||k.isMeshStandardMaterial||k.isShaderMaterial)&&Ke.setValue(D,"isOrthographic",b.isOrthographicCamera===!0),$!==b&&($=b,bi=!0,Gi=!0)}if(be.needsLights&&(Ht.state.sunShadowMap.length>0&&Ke.setValue(D,"sunShadowMap",Ht.state.sunShadowMap,De),Ht.state.directionalShadowMap.length>0&&Ke.setValue(D,"directionalShadowMap",Ht.state.directionalShadowMap,De),Ht.state.spotShadowMap.length>0&&Ke.setValue(D,"spotShadowMap",Ht.state.spotShadowMap,De),Ht.state.pointShadowMap.length>0&&Ke.setValue(D,"pointShadowMap",Ht.state.pointShadowMap,De)),F.isSkinnedMesh){Ke.setOptional(D,F,"bindMatrix"),Ke.setOptional(D,F,"bindMatrixInverse");let ht=F.skeleton;ht&&(ht.boneTexture===null&&ht.computeBoneTexture(),Ke.setValue(D,"boneTexture",ht.boneTexture,De))}F.isBatchedMesh&&(Ke.setOptional(D,F,"batchingTexture"),Ke.setValue(D,"batchingTexture",F._matricesTexture,De),Ke.setOptional(D,F,"batchingIdTexture"),Ke.setValue(D,"batchingIdTexture",F._indirectTexture,De),Ke.setOptional(D,F,"batchingColorTexture"),F._colorsTexture!==null&&Ke.setValue(D,"batchingColorTexture",F._colorsTexture,De));let An=G.morphAttributes;if((An.position!==void 0||An.normal!==void 0||An.color!==void 0)&&J.update(F,G,Ut),(bi||be.receiveShadow!==F.receiveShadow)&&(be.receiveShadow=F.receiveShadow,Ke.setValue(D,"receiveShadow",F.receiveShadow)),(k.isMeshStandardMaterial||k.isMeshLambertMaterial||k.isMeshPhongMaterial)&&k.envMap===null&&I.environment!==null&&(Lt.envMapIntensity.value=I.environmentIntensity),Lt.dfgLUT!==void 0&&(Lt.dfgLUT.value=kb()),bi){if(Ke.setValue(D,"toneMappingExposure",C.toneMappingExposure),be.needsLights&&Lm(Lt,Gi),he&&k.fog===!0&&se.refreshFogUniforms(Lt,he),se.refreshMaterialUniforms(Lt,k,me,Ce,A.state.transmissionRenderTarget[b.id]),be.needsLights&&be.numLightProbeGrids>0){let ht=w,Rt=0;for(let $n of A.state.lightProbeGridArray)$n.texture!==null&&(ht.textures[Rt]=$n.texture,ht.min[Rt]=$n.boundingBox.min,ht.max[Rt]=$n.boundingBox.max,ht.resolution[Rt]=$n.resolution,Rt++);for(let $n in ht)ht[$n].length=Rt;Lt.probesSH.value=ht.textures,Lt.probesMin.value=ht.min,Lt.probesMax.value=ht.max,Lt.probesResolution.value=ht.resolution}fr.upload(D,cd(be),Lt,De)}if(k.isShaderMaterial&&k.uniformsNeedUpdate===!0&&(fr.upload(D,cd(be),Lt,De),k.uniformsNeedUpdate=!1),k.isSpriteMaterial&&Ke.setValue(D,"center",F.center),Ke.setValue(D,"modelViewMatrix",F.modelViewMatrix),Ke.setValue(D,"normalMatrix",F.normalMatrix),Ke.setValue(D,"modelMatrix",F.matrixWorld),k.uniformsGroups!==void 0){let ht=k.uniformsGroups;for(let Rt=0,$n=ht.length;Rt<$n;Rt++){let dd=ht[Rt];Me.update(dd,Ut),Me.bind(dd,Ut)}}return Ut}function Lm(b,I){b.ambientLightColor.needsUpdate=I,b.lightProbe.needsUpdate=I,b.sunLights.needsUpdate=I,b.sunLightShadows.needsUpdate=I,b.directionalLights.needsUpdate=I,b.directionalLightShadows.needsUpdate=I,b.pointLights.needsUpdate=I,b.pointLightShadows.needsUpdate=I,b.spotLights.needsUpdate=I,b.spotLightShadows.needsUpdate=I,b.rectAreaLights.needsUpdate=I,b.hemisphereLights.needsUpdate=I}function Nm(b){return b.isMeshLambertMaterial||b.isMeshToonMaterial||b.isMeshPhongMaterial||b.isMeshStandardMaterial||b.isShadowMaterial||b.isShaderMaterial&&b.lights===!0}this.getActiveCubeFace=function(){return Y},this.getActiveMipmapLevel=function(){return H},this.getRenderTarget=function(){return te},this.setRenderTargetTextures=function(b,I,G){let k=Re.get(b);k.__autoAllocateDepthBuffer=b.resolveDepthBuffer===!1,k.__autoAllocateDepthBuffer===!1&&(k.__useRenderToTexture=!1),Re.get(b.texture).__webglTexture=I,Re.get(b.depthTexture).__webglTexture=k.__autoAllocateDepthBuffer?void 0:G,k.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(b,I){let G=Re.get(b);G.__webglFramebuffer=I,G.__useDefaultFramebuffer=I===void 0},this.setRenderTarget=function(b,I=0,G=0){te=b,Y=I,H=G;let k=null,F=!1,he=!1;if(b){let le=Re.get(b);if(le.__useDefaultFramebuffer!==void 0){ue.bindFramebuffer(D.FRAMEBUFFER,le.__webglFramebuffer),Q.copy(b.viewport),_e.copy(b.scissor),Oe=b.scissorTest,ue.viewport(Q),ue.scissor(_e),ue.setScissorTest(Oe),j=-1;return}else if(le.__webglFramebuffer===void 0)De.setupRenderTarget(b);else if(le.__hasExternalTextures)De.rebindTextures(b,Re.get(b.texture).__webglTexture,Re.get(b.depthTexture).__webglTexture);else if(b.depthBuffer){let ke=b.depthTexture;if(le.__boundDepthTexture!==ke){if(ke!==null&&Re.has(ke)&&(b.width!==ke.image.width||b.height!==ke.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");De.setupDepthRenderbuffer(b)}}let ge=b.texture;(ge.isData3DTexture||ge.isDataArrayTexture||ge.isCompressedArrayTexture)&&(he=!0);let Se=Re.get(b).__webglFramebuffer;b.isWebGLCubeRenderTarget?(Array.isArray(Se[I])?k=Se[I][G]:k=Se[I],F=!0):b.samples>0&&De.useMultisampledRTT(b)===!1?k=Re.get(b).__webglMultisampledFramebuffer:Array.isArray(Se)?k=Se[G]:k=Se,Q.copy(b.viewport),_e.copy(b.scissor),Oe=b.scissorTest}else Q.copy(Pe).multiplyScalar(me).floor(),_e.copy($e).multiplyScalar(me).floor(),Oe=it;if(G!==0&&(k=z),ue.bindFramebuffer(D.FRAMEBUFFER,k)&&ue.drawBuffers(b,k),ue.viewport(Q),ue.scissor(_e),ue.setScissorTest(Oe),F){let le=Re.get(b.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_CUBE_MAP_POSITIVE_X+I,le.__webglTexture,G)}else if(he){let le=I;for(let ge=0;ge<b.textures.length;ge++){let Se=Re.get(b.textures[ge]);D.framebufferTextureLayer(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0+ge,Se.__webglTexture,G,le)}}else if(b!==null&&G!==0){let le=Re.get(b.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,le.__webglTexture,G)}j=-1};function ud(b){let I=Re.get(b);return(I.__readFormat!==b.format||I.__readType!==b.type)&&(I.__readFormat=b.format,I.__readType=b.type,I.__formatReadable=at.textureFormatReadable(b.format),I.__typeReadable=at.textureTypeReadable(b.type)),I}this.readRenderTargetPixels=function(b,I,G,k,F,he,ye,le=0){if(!(b&&b.isWebGLRenderTarget)){Le("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ge=Re.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&ye!==void 0&&(ge=ge[ye],Array.isArray(ge)&&(ge=ge[0])),ge){ue.bindFramebuffer(D.FRAMEBUFFER,ge);try{let Se=b.textures[le],ke=Se.format,qe=Se.type;b.textures.length>1&&D.readBuffer(D.COLOR_ATTACHMENT0+le);let xe=ud(Se);if(xe.__formatReadable===!1){Le("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(xe.__typeReadable===!1){Le("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}I>=0&&I<=b.width-k&&G>=0&&G<=b.height-F&&D.readPixels(I,G,k,F,ie.convert(ke),ie.convert(qe),he)}finally{let Se=te!==null?Re.get(te).__webglFramebuffer:null;ue.bindFramebuffer(D.FRAMEBUFFER,Se)}}},this.readRenderTargetPixelsAsync=async function(b,I,G,k,F,he,ye,le=0){if(!(b&&b.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ge=Re.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&ye!==void 0&&(ge=ge[ye],Array.isArray(ge)&&(ge=ge[0])),ge)if(I>=0&&I<=b.width-k&&G>=0&&G<=b.height-F){ue.bindFramebuffer(D.FRAMEBUFFER,ge);let Se=b.textures[le],ke=Se.format,qe=Se.type;b.textures.length>1&&D.readBuffer(D.COLOR_ATTACHMENT0+le);let xe=ud(Se);if(xe.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(xe.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Ye=D.createBuffer();D.bindBuffer(D.PIXEL_PACK_BUFFER,Ye),D.bufferData(D.PIXEL_PACK_BUFFER,he.byteLength,D.STREAM_READ),D.readPixels(I,G,k,F,ie.convert(ke),ie.convert(qe),0),D.bindBuffer(D.PIXEL_PACK_BUFFER,null);let xt=te!==null?Re.get(te).__webglFramebuffer:null;ue.bindFramebuffer(D.FRAMEBUFFER,xt);let rt=D.fenceSync(D.SYNC_GPU_COMMANDS_COMPLETE,0);return D.flush(),await vp(D,rt,4),D.bindBuffer(D.PIXEL_PACK_BUFFER,Ye),D.getBufferSubData(D.PIXEL_PACK_BUFFER,0,he),D.bindBuffer(D.PIXEL_PACK_BUFFER,null),D.deleteBuffer(Ye),D.deleteSync(rt),he}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(b,I=null,G=0){let k=Math.pow(2,-G),F=Math.floor(b.image.width*k),he=Math.floor(b.image.height*k),ye=I!==null?I.x:0,le=I!==null?I.y:0;De.setTexture2D(b,0),D.copyTexSubImage2D(D.TEXTURE_2D,G,0,0,ye,le,F,he),ue.unbindTexture()},this.copyTextureToTexture=function(b,I,G=null,k=null,F=0,he=0){let ye,le,ge,Se,ke,qe,xe,Ye,xt,rt=b.isCompressedTexture?b.mipmaps[he]:b.image;if(G!==null)ye=G.max.x-G.min.x,le=G.max.y-G.min.y,ge=G.isBox3?G.max.z-G.min.z:1,Se=G.min.x,ke=G.min.y,qe=G.isBox3?G.min.z:0;else{let Ke=Math.pow(2,-F);ye=Math.floor(rt.width*Ke),le=Math.floor(rt.height*Ke),b.isDataArrayTexture?ge=rt.depth:b.isData3DTexture?ge=Math.floor(rt.depth*Ke):ge=1,Se=0,ke=0,qe=0}k!==null?(xe=k.x,Ye=k.y,xt=k.z):(xe=0,Ye=0,xt=0);let st=ie.convert(I.format),kt=ie.convert(I.type),be;I.isData3DTexture?(De.setTexture3D(I,0),be=D.TEXTURE_3D):I.isDataArrayTexture||I.isCompressedArrayTexture?(De.setTexture2DArray(I,0),be=D.TEXTURE_2D_ARRAY):(De.setTexture2D(I,0),be=D.TEXTURE_2D),ue.activeTexture(D.TEXTURE0),ue.pixelStorei(D.UNPACK_FLIP_Y_WEBGL,I.flipY),ue.pixelStorei(D.UNPACK_PREMULTIPLY_ALPHA_WEBGL,I.premultiplyAlpha),ue.pixelStorei(D.UNPACK_ALIGNMENT,I.unpackAlignment);let Ht=ue.getParameter(D.UNPACK_ROW_LENGTH),Je=ue.getParameter(D.UNPACK_IMAGE_HEIGHT),zi=ue.getParameter(D.UNPACK_SKIP_PIXELS),Ut=ue.getParameter(D.UNPACK_SKIP_ROWS),Po=ue.getParameter(D.UNPACK_SKIP_IMAGES);ue.pixelStorei(D.UNPACK_ROW_LENGTH,rt.width),ue.pixelStorei(D.UNPACK_IMAGE_HEIGHT,rt.height),ue.pixelStorei(D.UNPACK_SKIP_PIXELS,Se),ue.pixelStorei(D.UNPACK_SKIP_ROWS,ke),ue.pixelStorei(D.UNPACK_SKIP_IMAGES,qe);let bi=b.isDataArrayTexture||b.isData3DTexture,Gi=I.isDataArrayTexture||I.isData3DTexture;if(b.isDepthTexture){let Ke=Re.get(b),Lt=Re.get(I),An=Re.get(Ke.__renderTarget),ht=Re.get(Lt.__renderTarget);ue.bindFramebuffer(D.READ_FRAMEBUFFER,An.__webglFramebuffer),ue.bindFramebuffer(D.DRAW_FRAMEBUFFER,ht.__webglFramebuffer);for(let Rt=0;Rt<ge;Rt++)bi&&(D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Re.get(b).__webglTexture,F,qe+Rt),D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Re.get(I).__webglTexture,he,xt+Rt)),D.blitFramebuffer(Se,ke,Se+ye,ke+le,xe,Ye,xe+ye,Ye+le,D.DEPTH_BUFFER_BIT,D.NEAREST);ue.bindFramebuffer(D.READ_FRAMEBUFFER,null),ue.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else if(F!==0||b.isRenderTargetTexture||Re.has(b)){let Ke=Re.get(b),Lt=Re.get(I);ue.bindFramebuffer(D.READ_FRAMEBUFFER,P),ue.bindFramebuffer(D.DRAW_FRAMEBUFFER,V);for(let An=0;An<ge;An++)bi?D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Ke.__webglTexture,F,qe+An):D.framebufferTexture2D(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,Ke.__webglTexture,F),Gi?D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Lt.__webglTexture,he,xt+An):D.framebufferTexture2D(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,Lt.__webglTexture,he),F!==0?D.blitFramebuffer(Se,ke,Se+ye,ke+le,xe,Ye,xe+ye,Ye+le,D.COLOR_BUFFER_BIT,D.NEAREST):Gi?D.copyTexSubImage3D(be,he,xe,Ye,xt+An,Se,ke,ye,le):D.copyTexSubImage2D(be,he,xe,Ye,Se,ke,ye,le);ue.bindFramebuffer(D.READ_FRAMEBUFFER,null),ue.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else Gi?b.isDataTexture||b.isData3DTexture?D.texSubImage3D(be,he,xe,Ye,xt,ye,le,ge,st,kt,rt.data):I.isCompressedArrayTexture?D.compressedTexSubImage3D(be,he,xe,Ye,xt,ye,le,ge,st,rt.data):D.texSubImage3D(be,he,xe,Ye,xt,ye,le,ge,st,kt,rt):b.isDataTexture?D.texSubImage2D(D.TEXTURE_2D,he,xe,Ye,ye,le,st,kt,rt.data):b.isCompressedTexture?D.compressedTexSubImage2D(D.TEXTURE_2D,he,xe,Ye,rt.width,rt.height,st,rt.data):D.texSubImage2D(D.TEXTURE_2D,he,xe,Ye,ye,le,st,kt,rt);ue.pixelStorei(D.UNPACK_ROW_LENGTH,Ht),ue.pixelStorei(D.UNPACK_IMAGE_HEIGHT,Je),ue.pixelStorei(D.UNPACK_SKIP_PIXELS,zi),ue.pixelStorei(D.UNPACK_SKIP_ROWS,Ut),ue.pixelStorei(D.UNPACK_SKIP_IMAGES,Po),he===0&&I.generateMipmaps===!0&&I.mipmapsAutoUpdate===!0&&D.generateMipmap(be),ue.unbindTexture()},this.initRenderTarget=function(b){Re.get(b).__webglFramebuffer===void 0&&De.setupRenderTarget(b)},this.initTexture=function(b){b.isCubeTexture?De.setTextureCube(b,0):b.isData3DTexture?De.setTexture3D(b,0):b.isDataArrayTexture||b.isCompressedArrayTexture?De.setTexture2DArray(b,0):De.setTexture2D(b,0),ue.unbindTexture()},this.resetState=function(){Y=0,H=0,te=null,ue.reset(),re.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return bn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Ve._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ve._getUnpackColorSpace()}};function nm(s,e,t=[]){if(!e.getContext().isContextLost())throw Error("Owner epoch release requires an actually lost context");let n=new Set,i=new Set,r=new Set,o=new Set,a=new Set;for(let c of[s,...t])c.traverse(l=>{if(l instanceof Xn&&l.castShadow&&a.add(l),l instanceof Ln&&o.add(l),l instanceof Gn&&(l.skeleton.boneTexture&&r.add(l.skeleton.boneTexture),l.skeleton.previousBoneTexture&&r.add(l.skeleton.previousBoneTexture)),l instanceof nt){n.add(l.geometry);for(let h of Array.isArray(l.material)?l.material:[l.material])i.add(h)}});for(let c of i)for(let l of Object.values(c))l instanceof mt&&r.add(l);for(let c of o)c.dispose();for(let c of n)c.dispose();for(let c of i)c.dispose();for(let c of r)c.dispose();for(let c of a)c.shadow.dispose();return{geometries:n.size,materials:i.size,textures:r.size,instances:o.size,shadows:a.size}}function im(s,e){let t=new Map;for(let[n,i]of e){let r=[];s.gates.forEach((o,a)=>{let c=1/0,l=0;i.points.forEach((h,d)=>{let u=Ie(h,o.position);u<c&&(c=u,l=i.lengths[d])}),c<2.8&&r.push({index:a,distance:Math.max(0,l-1.4)})}),r.sort((o,a)=>o.distance-a.distance),t.set(n,r)}return t}function sm(s,e,t){let n=Ss(s,e),i=[Ge(e,"staff-east-front")&&n<3,Ge(e,"staff-west-rear")&&n<2,n>=1&&n<3,n>=2,n===3,n===3];e.gates.forEach((r,o)=>{r.active=i[o]??!1,r.open=r.active&&(!!e.level&&r.hp===0||Ie(e.player.position,s.gates[o].position)<=s.gates[o].nearDistance),r.hitTime=Math.max(0,r.hitTime-t)})}function Mo(s,e){let t=Ss(s,e),n=t===3;return[Ge(e,"staff-east-front")&&!n,Ge(e,"staff-east-rear")&&!n,Ge(e,"staff-east-rear")&&t<2,Ge(e,"staff-west-front")&&!n,Ge(e,"staff-west-rear")&&!n,Ge(e,"staff-west-rear")&&t<2,Ge(e,"staff-east-outer"),Ge(e,"staff-east-outer")&&!n,Ge(e,"staff-west-outer"),Ge(e,"staff-west-outer")&&!n,n,n]}function Jl(s,e){let t=Mo(s,e);return s.obstacles.filter(n=>n.fenceIndex===void 0||t[n.fenceIndex])}function Ui(s,e,t=0){let n=e.x-s.x,i=e.z-s.z;return Math.hypot(n,i)>1e-6?Math.atan2(n,i):t}function rm(s,e,t,n){let i=Math.hypot(t.x,t.z),r=e.player;if(i<.03){r.motion="idle";return}let o=s.rules.playerSpeed*Od(e)*Math.min(1,i),a=t.x/i*o*n,c=t.z/i*o*n,l=(d,u)=>Math.hypot(d,u)>s.rules.worldRadius?!1:!Jl(s,e).some(f=>{let p=f.yaw*Math.PI/180,v=d-f.position.x,m=u-f.position.z,g=v*Math.cos(p)-m*Math.sin(p),S=v*Math.sin(p)+m*Math.cos(p),M=Math.max(-f.size.x/2,Math.min(f.size.x/2,g)),w=Math.max(-f.size.z/2,Math.min(f.size.z/2,S));return Math.hypot(g-M,S-w)<.35}),h={...r.position};l(r.position.x+a,r.position.z+c)?(r.position.x+=a,r.position.z+=c):(l(r.position.x+a,r.position.z)&&(r.position.x+=a),l(r.position.x,r.position.z+c)&&(r.position.z+=c)),r.motion=Ie(h,r.position)>1e-4?"move":"idle",Zt(e).distance+=Ie(h,r.position),r.yaw=Ui(h,r.position,r.yaw)}function om(s,e,t){let n=0;for(let i of e.soldiers){if(i.cooldown=Math.max(0,i.cooldown-t),i.tower)continue;let r=s.formation[n]??{x:(n%5-2)*1.1,z:2+Math.floor(n/5)*1.15},o=e.player.yaw-Math.PI/2,a=Math.cos(o),c=Math.sin(o),l={x:e.player.position.x+r.x*a+r.z*c,z:e.player.position.z-r.x*c+r.z*a},h=Ie(i.position,l),d=Math.min(1,t*(i.entrance>0?5:9)),u={...i.position};i.position.x+=(l.x-i.position.x)*d,i.position.z+=(l.z-i.position.z)*d,i.entrance=Math.max(0,i.entrance-t),i.position.y=Math.sin(i.entrance*Math.PI)*1.5,i.motion=h>.12?"move":"idle",i.motion==="move"&&i.cooldown===0&&(i.yaw=Ui(u,i.position,i.yaw)),n++}}function Ub(s,e,t){return Math.round(t.hp*(s.levels?.find(n=>n.id===e.level?.id)?.enemyHealth??1))}function am(s,e,t,n){for(let i of[...e.enemies]){if(i.hp<=0)continue;let r=s.enemies.find(a=>a.id===i.definition);if(!r.behavior)continue;let o=i.special??={age:0,phase:"idle",nextHeal:3,nextSummon:2.5,summons:0};if(o.age+=n,o.phase="idle",r.behavior==="shield"&&(o.phase="shield"),r.behavior==="support"&&o.age>=o.nextHeal){o.nextHeal+=4;for(let a of e.enemies){if(a.id===i.id||a.hp<=0||Ie(a.position,i.position)>7)continue;let c=Ub(s,e,s.enemies.find(l=>l.id===a.definition));a.hp=Math.min(c,a.hp+c*.08)}o.phase="active"}if(r.behavior==="boar"){let a=o.age%10;o.phase=a<3?"idle":a<4.5?"warning":a<6?"active":"recovery"}if(r.behavior==="tortoise"){let a=o.age%12;o.phase=a<5?"shield":a<6.5?"warning":a<10.5?"recovery":"active"}if(r.behavior==="stag"&&o.summons<4&&(o.age>=o.nextSummon-2&&(o.phase="warning"),o.age>=o.nextSummon)){for(let a=0;a<2;a++){let c=[0,3,6,12][o.summons];Dc(s,e,t,"grove-support",c,.35),o.summons++,e.level&&(e.level.summoned=(e.level.summoned??0)+1)}o.nextSummon+=8,o.phase="active"}}}function lm(s,e){if(e.special?.phase==="warning")return 0;if(s.behavior==="boar"){if(e.special?.phase==="active")return s.speed*3;if(e.special?.phase==="recovery")return s.speed*.55}return s.speed}function cm(s,e,t,n){if(s.behavior==="shield"&&n){let i=n.x-e.position.x,r=n.z-e.position.z,o=Math.hypot(i,r);if(o&&(i*Math.sin(e.yaw)+r*Math.cos(e.yaw))/o>.2)return t*.3}return s.behavior==="tortoise"&&e.special?.phase==="shield"?t*.2:s.behavior==="tortoise"&&e.special?.phase==="recovery"?t*1.6:s.behavior==="boar"&&e.special?.phase==="recovery"?t*1.3:t}function hm(s,e){let t=e.enemies.find(i=>i.hp>0&&i.special?.phase==="warning");if(!t)return null;let n=s.enemies.find(i=>i.id===t.definition).behavior;return n==="boar"?"Boar charge coming \u2014 protect the approach!":n==="tortoise"?"Tortoise shield opening \u2014 move in!":n==="stag"?"Stag is calling allies on a new lane!":null}function um(s,e,t,n,i,r){let o=s.rules;am(s,e,t,i);let a=()=>e.enemies.filter(h=>h.hp>0);function c(h,d,u,f,p=!1){let v=a().filter(m=>m.hp>m.reservedDamage&&Ie(h,m.position)<=d).sort((m,g)=>Ie(h,m.position)-Ie(h,g.position))[0];return v?(v.reservedDamage+=f,e.shots.push({id:e.nextId++,position:{...h,y:h.y+1.35},origin:{x:h.x,z:h.z},target:v.id,damage:f,speed:o.shotSpeed,splash:u>=2?2:0,tier:u,guardian:p}),r({type:"shot",position:h}),v):null}e.player.cooldown=Math.max(0,e.player.cooldown-i);let l=e.player.cooldown===0?c(e.player.position,o.playerRange,1,o.playerDamage,!0):null;l&&(e.player.aimYaw=Ui(e.player.position,l.position,e.player.yaw),e.player.cooldown=o.playerCooldown,e.player.motion!=="move"&&(e.player.yaw=e.player.aimYaw,e.player.motion="attack"));for(let h of e.soldiers){if(h.entrance>0)continue;let d=h.cooldown===0?c(h.position,h.tower?o.towerRange:o.soldierRange,h.tier,h.tier===1?20:50):null;d?(h.cooldown=o.playerCooldown,h.motion="attack",h.yaw=Ui(h.position,d.position,h.yaw)):h.tower&&(h.motion="idle")}for(let h of pt(s,e)?.outposts??[]){let d=e.level.tasks.outposts[h.id];d.built&&d.cooldown===0&&c({...h.position,y:1.2},11,1,25)&&(d.cooldown=.8)}for(let h of e.enemies){if(h.hp<=0){h.deathTime+=i,h.motion="die";continue}let d=s.enemies.find(v=>v.id===h.definition),u=t.get(h.route);h.cooldown=Math.max(0,h.cooldown-i);let f=(n.get(h.route)??[]).find(v=>e.gates[v.index].active&&(!e.level||e.gates[v.index].hp>0)&&v.distance>=h.distance-.1),p=f?f.distance:u.length-d.range;if(h.distance<p-.05){let v={...h.position};h.distance=Math.min(p,h.distance+lm(d,h)*i),Object.assign(h.position,u.at(h.distance)),h.yaw=Ui(v,h.position,h.yaw),h.motion=h.special?.phase==="warning"?"idle":"move"}else if(h.yaw=Ui(h.position,u.at(Math.min(u.length,h.distance+.5)),h.yaw),h.motion=h.special?.phase==="warning"?"idle":"attack",h.cooldown===0&&h.special?.phase!=="warning"){let v=d.attack*(d.behavior==="boar"&&h.special?.phase==="active"?3:1);if(f){let m=e.gates[f.index],g=s.gates[f.index];m.hp=Math.max(e.level?0:Math.floor(g.maxHp*g.lockHpRatio),m.hp-v*(pt(s,e)?.enemyDamage??1)),m.hitTime=3}else e.castleHp=Math.max(0,e.castleHp-v*(pt(s,e)?.enemyDamage??1));h.cooldown=d.cooldown,r({type:"hurt",position:h.position})}}for(let h of e.shots){let d=e.enemies.find(M=>M.id===h.target);if(!d||d.hp<=0){d&&(d.reservedDamage=Math.max(0,d.reservedDamage-h.damage)),h.target=-1;continue}let u={...d.position,y:d.position.y+1.1},f=u.x-h.position.x,p=u.y-h.position.y,v=u.z-h.position.z,m=Math.hypot(f,p,v),g=h.speed*i;if(m>g){h.position.x+=f/m*g,h.position.y+=p/m*g,h.position.z+=v/m*g;continue}d.reservedDamage=Math.max(0,d.reservedDamage-h.damage),h.guardian&&h.damage>0&&Zt(e).guardianHits++;let S=h.splash?a().filter(M=>Ie(M.position,d.position)<=h.splash):[d];for(let M of S)_u(s,e,M,h.damage,r,h.origin);h.target=-1}e.shots=e.shots.filter(h=>h.target!==-1),e.enemies=e.enemies.filter(h=>h.hp>0||h.deathTime<1.1),e.castleHp===0&&(e.phase="defeat",r({type:"lose"}))}function _u(s,e,t,n,i,r){if(t.hp<=0)return;let o=s.enemies.find(a=>a.id===t.definition);if(t.hp=Math.max(0,t.hp-cm(o,t,n,r)),!(t.hp>0)){e.kills++,t.motion="die",e.level&&o.model==="boss"&&e.level.bossKills++;for(let a=0;a<o.coins;a++){let c=a*2.399963+t.id,l=.3+a%5*.24,h={x:t.position.x+Math.cos(c)*l,y:.15,z:t.position.z+Math.sin(c)*l},d=null;Ge(e,"staff-east-front")&&(d=h.x>=0?0:Ge(e,"staff-west-front")&&Ge(e,"staff-west-rear")?1:null),e.loot.push({id:e.nextId++,kind:"coin",amount:1,position:h,origin:{...h},table:d,age:0,flight:null})}o.model==="boss"&&!Ge(e,"first-boss-defeated")&&(e.events.push("first-boss-defeated"),Mi(s,e,"firstBossDead")),i({type:"coin",position:t.position})}}var mr=class{points=[];lengths=[0];length;constructor(e){if(e.length<2)throw Error("A route needs at least two points.");for(let t=0;t<e.length-1;t++){let n=e[Math.max(0,t-1)],i=e[t],r=e[t+1],o=e[Math.min(e.length-1,t+2)];for(let a=0;a<20;a++){let c=a/20,l=c*c,h=l*c,d=u=>.5*(2*i[u]+(-n[u]+r[u])*c+(2*n[u]-5*i[u]+4*r[u]-o[u])*l+(-n[u]+3*i[u]-3*r[u]+o[u])*h);this.points.push({x:d("x"),z:d("z")})}}this.points.push({...e[e.length-1]});for(let t=1;t<this.points.length;t++)this.lengths[t]=this.lengths[t-1]+Math.hypot(this.points[t].x-this.points[t-1].x,this.points[t].z-this.points[t-1].z);this.length=this.lengths[this.lengths.length-1]}at(e){let t=Math.max(0,Math.min(this.length,e)),n=0,i=this.lengths.length-1;for(;n+1<i;){let l=n+i>>1;this.lengths[l]<=t?n=l:i=l}let r=this.lengths[i]-this.lengths[n],o=r?(t-this.lengths[n])/r:0,a=this.points[n],c=this.points[i];return{x:a.x+(c.x-a.x)*o,z:a.z+(c.z-a.z)*o}}};function dm(s,e){let t=pt(s,e);if(e.phase==="victory")return{target:null,text:t.id===s.levels.length?"Campaign complete!":"Level "+t.id+" complete!"};if(e.phase==="defeat")return{target:null,text:"Barracks lost. Retry this level."};let n=e.enemies.filter(l=>l.hp>0).sort((l,h)=>Ie(l.position,e.player.position)-Ie(h.position,e.player.position))[0],i=()=>({target:n?.position??{x:4,z:-3},text:e.started?n?"Defeat the invaders. "+e.kills+" defeated.":"Next wave in "+Math.ceil(e.level.breakTime)+"s. Hold your defenses.":"Drag to begin the defense."}),r=l=>{let h=e.loot.filter(d=>d.kind==="coin"&&d.flight===null).sort((d,u)=>Ie(d.position,e.player.position)-Ie(u.position,e.player.position))[0];return h?{target:h.table===null?h.position:h.table===0?{x:5.838,z:-5.029}:{x:-6.347,z:-5.104},text:"Collect coins to "+l+"."}:i()},o=l=>{if(l.kind==="staff"&&!e.soldiers.some(u=>!u.tower)){let u=s.pads.find(f=>f.kind==="recruit"&&_s(s,e,f));return u?o(u):i()}let h=e.pads[l.id];return l.costs[h.repeat]-h.paid>e.player.coins?r(l.label.toLowerCase()):{target:l.position,text:(e.started?"":"Drag to ride. ")+l.label+".",pad:l.id}},a=t.waves[e.level.wave]?.requires,c=a&&!e.scheduled.length&&!e.enemies.some(l=>l.hp>0)&&!bs(e,a)?[a,...t.objectives]:t.objectives;for(let l of c)if(!bs(e,l)){if(l.kind==="pad")return o(s.pads.find(h=>h.id===l.pad));if(l.kind==="towers"){let h=s.towers.find(d=>l.towers.includes(d.id)&&e.soldiers.filter(u=>u.tower===d.id).length<4);return o(s.pads.find(d=>d.id===(e.events.includes(h.build)?h.staff:h.build)))}if(l.kind==="upgrades"){if(e.player.bows===0){let d=e.loot.find(f=>f.kind==="bow");if(d)return{target:d.position,text:"Collect bows from the forge."};let u=s.pads.find(f=>f.kind==="forge"&&_s(s,e,f));return u?o(u):i()}let h=s.pads.find(d=>d.kind==="upgrade"&&_s(s,e,d)&&e.soldiers.some(u=>u.tower===d.tower&&u.tier===1));return h?o(h):i()}if(l.kind==="reinforcements")return o(s.pads.find(h=>h.kind==="finale"));if(l.kind==="supplies"){if(e.level.tasks?.cargo)return{target:t.depot,text:"Deliver the supply crate to camp."};let d=t.supplies.find(u=>e.level.tasks.supplies[u.id]==="waiting");if(d)return{target:d.position,text:"Recover a supply crate."}}if(l.kind==="hold"){let h=t.beacons.find(u=>u.id===l.beacon),d=e.enemies.find(u=>u.hp>0&&Ie(u.position,h.position)<=h.radius+1);return d?{target:d.position,text:"Clear creatures away from "+h.label+"."}:{target:h.position,text:"Hold "+h.label+": "+Math.floor(e.level.tasks.beacons[h.id])+"/"+l.seconds+"s."}}if(l.kind==="rebuild"){let h=t.outposts.find(u=>!e.level.tasks.outposts[u.id].built),d=h.cost-e.level.tasks.outposts[h.id].paid;return d>e.player.coins?r("rebuild "+h.label):{target:h.position,text:"Rebuild "+h.label+": "+d+" coins."}}}return i()}var Fb=["recruit-scouts","upgrade-barracks","build-east-rear","staff-east-rear","build-east-front","staff-east-front","build-west-front","staff-west-front","build-west-rear","staff-west-rear","build-east-outer","staff-east-outer","build-west-outer","staff-west-outer","forge-bows","reinforcements"];function fm(s,e){if(e.level)return dm(s,e);if(!e.started)return{target:s.pads[0].position,text:"Drag to ride. Stand on the marked pad to recruit."};if(e.phase==="victory")return{target:null,text:"The woodland is safe."};if(e.phase==="defeat")return{target:null,text:"The barracks fell. Try another defense."};if(e.finaleTime>=0)return{target:null,text:"Reinforcements have arrived!"};let t=s.pads.filter(a=>kn(s,e,a)),n=t.find(a=>a.id==="recruit-guards"),i=s.towers.some(a=>e.events.includes(a.build)&&!e.events.includes(a.staff));if(n&&(e.pads[n.id].repeat===0||i&&e.soldiers.filter(a=>!a.tower).length<4||t.every(a=>a.kind==="upgrade"||a.kind==="forge"||a.kind==="recruit")))return o(n);if(wi(s,e)&&e.player.bows===0){let a=e.loot.find(c=>c.kind==="bow"&&c.flight===null);if(a)return{target:a.position,text:"Collect bows from the smithy."}}let r=Fb.map(a=>t.find(c=>c.id===a)).find(a=>!!a)??n;if(!r)return{target:null,text:"Defend the barracks and collect coins."};return o(r);function o(a){if(a.kind==="staff"&&!e.soldiers.some(h=>!h.tower))return n?o(n):{target:null,text:"Recruit more guards."};let c=e.pads[a.id];if(a.costs[c.repeat]-c.paid>e.player.coins){let h=e.loot.filter(u=>u.kind==="coin"&&u.flight===null&&(u.table!==null||u.position.x>-21&&u.position.x<17.6&&u.position.z>-11.8&&u.position.z<18)).sort((u,f)=>Ie(u.position,e.player.position)-Ie(f.position,e.player.position))[0];return h?{target:h.table===null?h.position:h.table===0?{x:5.838,z:-5.029}:{x:-6.347,z:-5.104},text:"Collect coins to "+a.label.toLowerCase()+"."}:{target:e.enemies.filter(u=>u.hp>0&&u.position.x>-21&&u.position.x<17.6&&u.position.z>-11.8&&u.position.z<18).sort((u,f)=>Ie(u.position,e.player.position)-Ie(f.position,e.player.position))[0]?.position??{x:6,z:-5},text:"Protect the barracks. Defeated enemies drop coins."}}return{target:a.position,text:a.label+". Stand on the pad.",pad:a.id}}}var Zl=class{constructor(e,t){this.content=e;this.state=t??(e.levels?Un(e):Mr(e)),this.routes=new Map(e.routes.map(n=>[n.id,new mr(n.points)])),this.gateStops=im(e,this.routes)}content;routes;events=[];gateStops;state;reset(){let e=this.state.challenge;this.state=this.state.level?Un(this.content,this.state.level.id,this.state.level.completed,this.state.benefits):Mr(this.content),e&&(this.state.challenge={...e}),this.events.length=0}nextLevel(){let e=this.state.level;!e||this.state.challenge||this.state.phase!=="victory"||!e.completed.includes(e.id)||!this.content.levels?.some(t=>t.id===e.id+1)||(this.state=Un(this.content,e.id+1,e.completed,this.state.benefits),this.events.length=0)}replayCampaign(){this.state.level&&(this.state=Un(this.content,1,this.state.level.completed,this.state.benefits))}getGuide(){return fm(this.content,this.state)}tick(e,t){let n=Math.max(0,Math.min(.05,e)),i=this.state,r=o=>this.events.push(o);if(this.events.length=0,!(i.phase==="victory"||i.phase==="defeat")&&(Math.hypot(t.x,t.z)>.03&&(i.started=!0,i.phase="playing"),!!i.started&&(Zt(i),i.elapsed+=n,rm(this.content,i,t,n),om(this.content,i,n),Bd(this.content,i,n,r),Gd(this.content,i,n,r),i.level&&Vd(this.content,i,n),Id(this.content,i,this.routes,n),sm(this.content,i,n),um(this.content,i,this.routes,this.gateStops,n,r),i.level&&i.castleHp>0&&Wo(this.content,i)&&(i.phase="victory",!i.challenge&&!i.level.completed.includes(i.level.id)&&i.level.completed.push(i.level.id),i.shots=[],r({type:"win"})),i.finaleTime>=0&&i.phase==="playing"))){for(i.finaleTime+=n;i.finalRowsSpawned<this.content.rules.finalRows&&i.finaleTime>=i.finalRowsSpawned;)Ts(this.content,i,this.content.rules.finalRowSize,3),i.finalRowsSpawned++;if(i.finaleTime>=this.content.rules.finalDuration){for(let o of i.enemies)_u(this.content,i,o,99999,r);i.phase="victory",r({type:"win"})}}}};var $l=class{constructor(e){this.content=e;this.obstacles=e.obstacles.filter(t=>t.fenceIndex===void 0),this.rebuild()}content;step=.55;cells=new Map;path=[];target=null;refresh=0;obstacles;signature="";rebuild(){this.cells.clear();for(let e=-21.5;e<18;e+=this.step)for(let t=-12;t<18.3;t+=this.step){let n={x:e,z:t};this.walkable(n)&&this.cells.set(this.key(n),n)}}key(e){return Math.round((e.x+21.5)/this.step)+","+Math.round((e.z+12)/this.step)}walkable(e){return Math.hypot(e.x,e.z)<=this.content.rules.worldRadius&&!this.obstacles.some(t=>{let n=t.yaw*Math.PI/180,i=e.x-t.position.x,r=e.z-t.position.z,o=i*Math.cos(n)-r*Math.sin(n),a=i*Math.sin(n)+r*Math.cos(n);return Math.hypot(o-Math.max(-t.size.x/2,Math.min(t.size.x/2,o)),a-Math.max(-t.size.z/2,Math.min(t.size.z/2,a)))<.45})}closest(e){let t,n=1/0;for(let i of this.cells.values()){let r=Ie(i,e);r<n&&(n=r,t=i)}return t}clear(e,t){let n=Math.ceil(Ie(e,t)/.2);for(let i=0;i<=n;i++){let r=i/Math.max(1,n);if(!this.walkable({x:e.x+(t.x-e.x)*r,z:e.z+(t.z-e.z)*r}))return!1}return!0}plan(e,t){let n=this.closest(t),i=this.closest(e),r=this.key(i),o=this.key(n),a=new Set([r]),c=new Map([[r,0]]),l=new Map([[r,Ie(i,n)]]),h=new Map,d=0;for(;a.size&&d++<6e3;){let u="",f=1/0;for(let g of a){let S=l.get(g);S<f&&(f=S,u=g)}if(u===o){let g=[n];for(;h.has(u);)u=h.get(u),g.push(this.cells.get(u));return g.reverse(),this.walkable(t)&&this.clear(n,t)&&g.push({...t}),g}a.delete(u);let p=this.cells.get(u),[v,m]=u.split(",").map(Number);for(let[g,S]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){let M=v+g+","+(m+S),w=this.cells.get(M);if(!w||!this.clear(p,w))continue;let E=c.get(u)+Ie(p,w);E>=(c.get(M)??1/0)||(h.set(M,u),c.set(M,E),l.set(M,E+Ie(w,n)),a.add(M))}}return[]}setProgress(e){let t=Mo(this.content,e).join(",");t!==this.signature&&(this.signature=t,this.obstacles=Jl(this.content,e),this.rebuild(),this.reset())}next(e,t,n=.05,i){for(i&&this.setProgress(i),this.refresh-=n,(!this.target||Ie(t,this.target)>1||this.refresh<=0)&&(this.target={...t},this.path=this.plan(e,t),this.refresh=1);this.path.length>1&&Ie(e,this.path[0])<.4;)this.path.shift();for(let r=Math.min(this.path.length-1,12);r>0;r--)if(this.clear(e,this.path[r])){this.path.splice(0,r);break}return this.path[0]??e}reset(){this.target=null,this.path=[],this.refresh=0}};var Bb={x:-27.6,y:40.1,z:27.5},Su={x:-29.6,y:43,z:29};function To(s){return s<1?Bb:Su}var Ql=class{constructor(e,t){this.content=e;this.assets=t;for(let n of["sunny-glade","bubblebrook","starfall-grove"]){let i=t.instantiate("generated-world-"+n),r=new Map;i.root.traverse(o=>{r.set(o.name,o),o instanceof nt&&(o.castShadow=o.userData.groundSurface!==!0,o.receiveShadow=!0)}),this.worlds.set(n,{model:i,nodes:r}),this.root.add(i.root),i.root.visible=!1}for(let n=1;n<=3;n++){let i=[];for(let r=0;r<2;r++){let o=t.instantiate(["generated-scout","generated-guard","generated-elite"][n-1]);o.root.position.set(-1.12+r*1.15,0,-8.18),o.root.scale.setScalar(.72),o.root.traverse(a=>{if(a instanceof nt){let c=Array.isArray(a.material)?a.material.map(l=>l.clone()):a.material.clone();for(let l of Array.isArray(c)?c:[c])l.transparent=!0,l.opacity=.34,l.depthWrite=!1,this.previewMaterials.add(l);a.material=c}}),o.play("idle"),this.root.add(o.root),i.push(o)}this.previews.set(n,i)}}content;assets;root=new gt;worlds=new Map;previews=new Map;active="";previousTime=-1;previousLevel=-1;forged=0;forgeTime=0;gates=[];revealed=new Map;desired=new Map;previewMaterials=new Set;node(e){let t=this.worlds.get(this.active).nodes.get(e);if(!t)throw Error("Original world binding missing: "+e);return t}dispose(){for(let e of this.worlds.values())e.model.dispose();for(let e of this.previews.values())for(let t of e)t.dispose();for(let e of this.previewMaterials)e.dispose();this.worlds.clear(),this.previews.clear(),this.previewMaterials.clear(),this.root.removeFromParent()}show(e,t,n,i,r){let o=this.node(e);!r&&t&&this.desired.get(e)===!1&&!i&&this.revealed.set(e,0),this.desired.set(e,t),o.visible=t;let a=this.revealed.get(e);a!==void 0?(a=Math.min(.45,a+n),this.revealed.set(e,a),a===.45||!t||i?(this.revealed.delete(e),o.scale.setScalar(1)):o.scale.setScalar(.85+.15*(1-(1-a/.45)**3))):o.scale.setScalar(1)}update(e,t,n=!1){let i=ys(e.level?.id??1).id,r=this.previousTime<0||e.elapsed<this.previousTime||e.level?.id!==this.previousLevel||i!==this.active;if(r){for(let[a,c]of this.worlds)c.model.root.visible=a===i;this.active=i,this.desired.clear(),this.revealed.clear(),this.gates.length=0,this.forgeTime=0}for(let a=1;a<=3;a++)this.show("barracks-"+a,a===e.castleTier,t,n,r);for(let a of this.content.towers)this.show("tower-"+a.id,Ge(e,a.build),t,n,r);Mo(this.content,e).forEach((a,c)=>this.show("fence-"+c,a,t,n,r)),this.show("forge",wi(this.content,e),t,n,r),this.show("table-0",Ge(e,"staff-east-front"),t,n,r),this.show("table-1",Ss(this.content,e)>=1,t,n,r),e.gates.forEach((a,c)=>{this.node("gate-"+c).visible=a.active;let l=a.hp===0||a.open?1:0,h=this.gates[c]??l,d=r||n?l:h+(l-h)*Math.min(1,t*9);this.gates[c]=d;for(let u of["left","right"]){let f=this.node("gate-hinge-"+c+"-"+u);f.rotation.y=(u==="left"?-1:1)*d*Math.PI*.48,f.scale.setScalar(a.hp===0?.001:1),a.hitTime>0&&a.hp>0&&!n?f.rotation.z=Math.sin(e.elapsed*40)*.045:f.rotation.z=0}});let o=e.pads["forge-bows"].repeat;!r&&o>this.forged&&(this.forgeTime=.85),this.forgeTime=Math.max(0,this.forgeTime-t),this.node("forge-hammer").rotation.z=n?0:this.forgeTime>0?-.55+Math.sin((.85-this.forgeTime)*22)*.4:0;for(let[a,c]of this.previews){let l=this.content.pads.find(h=>h.id===(a===1?"recruit-scouts":a===2?"recruit-guards":"reinforcements"));for(let h of c)h.root.visible=a===e.castleTier&&kn(this.content,e,l),h.root.visible&&h.update(n?0:t)}this.forged=o,this.previousTime=e.elapsed,this.previousLevel=e.level?.id??0}snapshot(){return{region:this.active,activeTweens:this.revealed.size,forgeTime:this.forgeTime,gates:this.gates.length,visible:[...this.desired].filter(([,e])=>e).map(([e])=>e),gateOpenness:[...this.gates],tables:Ti.tables.map(e=>({...e})),originalWorlds:!0}}};var ec=class{constructor(e,t,n){this.content=e;this.root.name="original-battle-feedback",this.puffs=this.pool(t,24),this.glints=this.pool(n,48)}content;root=new gt;puffs;glints;matrix=new Ee;scale=new O;rotation=new lt;color=new Ae;previousHp=new Map;previousEvents=new Set;previousOutposts=new Set;previousLevel=-1;previousTime=-1;previousCoins=0;previousBows=0;previousUpgraded=0;previousForge=0;emitted=0;disposed=!1;pool(e,t){let n=e.root.getObjectByName("EffectSurface");if(!(n instanceof nt))throw Error("Original effect surface is missing");let i=new Ln(n.geometry,n.material,t);i.name=e.root.name+"-pool",i.frustumCulled=!1,i.visible=!1;let r=Array.from({length:t},()=>({life:0,duration:1,position:new O,velocity:new O,size:0,color:16777215}));this.matrix.makeScale(0,0,0);for(let o=0;o<t;o++)i.setMatrixAt(o,this.matrix),i.setColorAt(o,this.color.setHex(16777215));return this.root.add(i),{model:e,mesh:i,particles:r,cursor:0}}burst(e,t,n,i,r){for(let o=0;o<i;o++){let a=e.particles[e.cursor];e.cursor=(e.cursor+1)%e.particles.length;let c=++this.emitted,l=c*2.399963229728653;a.duration=e===this.puffs?.55:.4,a.life=a.duration,a.position.set(t.x+Math.cos(l)*.1,n,t.z+Math.sin(l)*.1),a.velocity.set(Math.cos(l)*.65,.5+c%4*.15,Math.sin(l)*.65),a.size=e===this.puffs?.16+c%3*.035:.09+c%3*.012,a.color=r}}clear(){for(let e of[this.puffs,this.glints])for(let t of e.particles)t.life=0}track(e){this.previousHp.clear();for(let t of e.enemies)this.previousHp.set(t.id,t.hp);this.previousEvents.clear();for(let t of e.events)this.previousEvents.add(t);this.previousOutposts.clear();for(let[t,n]of Object.entries(e.level?.tasks?.outposts??{}))n.built&&this.previousOutposts.add(t);this.previousCoins=e.actions?.coinsCollected??0,this.previousBows=e.actions?.bowsCollected??0,this.previousUpgraded=e.actions?.upgraded??0,this.previousForge=e.pads["forge-bows"]?.repeat??0,this.previousLevel=e.level?.id??0,this.previousTime=e.elapsed}update(e,t,n,i){if(this.disposed)return;let r=this.previousLevel!==(e.level?.id??0)||e.elapsed<this.previousTime;if(this.root.visible=!i,r||i||e.phase!=="playing")this.clear(),this.track(e);else{let a=new Set;for(let u of e.enemies){a.add(u.id);let f=this.previousHp.get(u.id);u.hp<=0&&(f!==void 0&&f>0||f===void 0&&u.deathTime<.15)?(this.burst(this.puffs,u.position,u.position.y+.65,4,15073260),this.burst(this.glints,u.position,u.position.y+.9,3,16767610)):f!==void 0&&u.hp>0&&u.hp<f&&this.burst(this.glints,u.position,u.position.y+1,2,16768416),this.previousHp.set(u.id,u.hp)}for(let u of this.previousHp.keys())a.has(u)||this.previousHp.delete(u);let c=e.actions?.coinsCollected??0,l=e.actions?.bowsCollected??0,h=e.actions?.upgraded??0;c>this.previousCoins&&this.burst(this.glints,e.player.position,e.player.position.y+1.6,2,16767610),(l>this.previousBows||h>this.previousUpgraded)&&this.burst(this.glints,e.player.position,e.player.position.y+1.5,3,9762e3);for(let u of e.events)if(!this.previousEvents.has(u)){let f=this.content.pads.find(p=>p.id===u);f&&f.kind==="build"&&(this.burst(this.puffs,f.position,.4,3,15073260),this.burst(this.glints,f.position,1,4,9762e3)),this.previousEvents.add(u)}for(let[u,f]of Object.entries(e.level?.tasks?.outposts??{}))if(f.built&&!this.previousOutposts.has(u)){let p=pt(this.content,e)?.outposts?.find(v=>v.id===u);p&&(this.burst(this.puffs,p.position,.5,3,15073260),this.burst(this.glints,p.position,1.2,4,9762e3)),this.previousOutposts.add(u)}let d=e.pads["forge-bows"]?.repeat??0;if(d>this.previousForge){let u=this.content.pads.find(f=>f.id==="forge-bows");u&&this.burst(this.glints,u.position,1.4,3,16767610)}this.previousCoins=c,this.previousBows=l,this.previousUpgraded=h,this.previousForge=d,this.previousTime=e.elapsed}let o=Math.max(0,Math.min(.25,t));for(let a of[this.puffs,this.glints]){let c=0;for(let l=0;l<a.particles.length;l++){let h=a.particles[l];if(h.life=Math.max(0,h.life-o),h.life>0){c++,h.position.addScaledVector(h.velocity,o);let d=h.life/h.duration;this.scale.setScalar(h.size*Math.sqrt(d)),a===this.glints?this.rotation.copy(n.quaternion):this.rotation.identity(),this.matrix.compose(h.position,this.rotation,this.scale),a.mesh.setColorAt(l,this.color.setHex(h.color))}else this.matrix.makeScale(0,0,0);a.mesh.setMatrixAt(l,this.matrix)}a.mesh.visible=c>0,a.mesh.instanceMatrix.needsUpdate=!0,a.mesh.instanceColor&&(a.mesh.instanceColor.needsUpdate=!0)}}snapshot(){let e=t=>t.particles.filter(n=>n.life>0).length;return{activePuffs:e(this.puffs),activeGlints:e(this.glints),capacities:[this.puffs.particles.length,this.glints.particles.length],emitted:this.emitted,trackedEnemies:this.previousHp.size}}dispose(){if(!this.disposed){this.disposed=!0,this.clear();for(let e of[this.puffs,this.glints])e.mesh.dispose(),e.model.dispose();this.previousHp.clear(),this.previousEvents.clear(),this.previousOutposts.clear(),this.root.clear(),this.root.removeFromParent()}}};var tc=class{initial;intervals=[];previous;warmup=5;ratio;changes=0;constructor(e){this.initial=this.ratio=Math.max(1,Math.min(2,e||1))}observe(e,t){let n=this.previous;if(this.previous=t?e:void 0,!t||n===void 0)return this.intervals=[],!1;let i=e-n;if(i<=0||i>250)return this.intervals=[],this.warmup=5,!1;if(this.warmup>0)return this.warmup--,!1;if(this.intervals.push(i),this.intervals.length<10)return!1;let r=this.intervals.sort((o,a)=>o-a);return this.intervals=[],r[7]<=35||this.ratio<=1?!1:(this.ratio=Math.max(1,this.ratio-.5),this.changes++,this.warmup=5,!0)}snapshot(){return{initial:this.initial,ratio:this.ratio,changes:this.changes}}};var nc=class{root=new gt;batches;matrix=new Ee;combined=new Ee;projection=new Ee;rotation=new lt;position=new O;scale=new O(1,1,1);up=new O(0,1,0);sphere=new zt;frustum=new Hn;disposed=!1;constructor(e,t){this.root.name="original-loot-instances",this.batches={coin:this.batch(e),bow:this.batch(t)}}batch(e){if(e.clips.length)throw Error("Loot batching requires static original equipment");e.root.updateMatrixWorld(!0);let t=[];if(e.root.traverse(n=>{if(!(n instanceof nt))return;if("isSkinnedMesh"in n&&n.isSkinnedMesh)throw Error("Skinned actors cannot use static loot batching");n.geometry.boundingSphere||n.geometry.computeBoundingSphere();let i=this.instances(n,64);this.root.add(i),t.push({surface:n,local:n.matrixWorld.clone(),sphere:n.geometry.boundingSphere.clone(),instances:i,count:0})}),!t.length)throw Error("Original loot has no renderable surface");return{model:e,parts:t,capacity:64,input:0}}instances(e,t){let n=new Ln(e.geometry,e.material,t);return n.name=e.name+"-instances",n.castShadow=e.castShadow,n.receiveShadow=e.receiveShadow,n.instanceMatrix.setUsage(tu),n.frustumCulled=!1,n.count=0,n.visible=!1,n}update(e,t,n){if(this.disposed)return;let i=this.batches[e];if(i.input=t.length,t.length>i.capacity){for(;i.capacity<t.length;)i.capacity*=2;for(let r of i.parts)r.instances.removeFromParent(),r.instances.dispose(),r.instances=this.instances(r.surface,i.capacity),this.root.add(r.instances)}n.updateMatrixWorld(),this.projection.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this.frustum.setFromProjectionMatrix(this.projection);for(let r of i.parts)r.count=0;for(let r of t){this.position.set(r.x,r.y,r.z),this.rotation.setFromAxisAngle(this.up,r.yaw),this.matrix.compose(this.position,this.rotation,this.scale);for(let o of i.parts)this.combined.multiplyMatrices(this.matrix,o.local),this.sphere.copy(o.sphere).applyMatrix4(this.combined),!(!o.instances.castShadow&&!this.frustum.intersectsSphere(this.sphere))&&o.instances.setMatrixAt(o.count++,this.combined)}for(let r of i.parts)r.instances.count=r.count,r.instances.visible=r.count>0,r.instances.instanceMatrix.needsUpdate=!0}snapshot(){return Object.fromEntries(Object.entries(this.batches).map(([e,t])=>[e,{input:t.input,capacity:t.capacity,visible:t.parts.map(n=>n.count),parts:t.parts.length}]))}dispose(){if(!this.disposed){this.disposed=!0;for(let e of Object.values(this.batches)){for(let t of e.parts)t.instances.dispose();e.model.dispose()}this.root.clear(),this.root.removeFromParent()}}};function wu(s,e){if(e===Jh)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),s;if(e===dr||e===xo){let t=s.getIndex();if(t===null){let r=[],o=s.getAttribute("position");if(o!==void 0){for(let a=0;a<o.count;a++)r.push(a);s.setIndex(r),t=s.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),s}let n=t.count-2,i=[];if(e===dr)for(let r=1;r<=n;r++)i.push(t.getX(0)),i.push(t.getX(r)),i.push(t.getX(r+1));else for(let r=0;r<n;r++)r%2===0?(i.push(t.getX(r)),i.push(t.getX(r+1)),i.push(t.getX(r+2))):(i.push(t.getX(r+2)),i.push(t.getX(r+1)),i.push(t.getX(r)));return i.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."),s.setIndex(i),s.clearGroups(),s}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),s}function ic(s){let e=new Map,t=new Map,n=s.clone();return pm(s,n,function(i,r){e.set(r,i),t.set(i,r)}),n.traverse(function(i){if(!i.isSkinnedMesh)return;let r=i,o=e.get(i),a=o.skeleton.bones;r.skeleton=o.skeleton.clone(),r.bindMatrix.copy(o.bindMatrix),r.skeleton.bones=a.map(function(c){return t.get(c)}),r.bind(r.skeleton,r.bindMatrix)}),n}function pm(s,e,t){t(s,e);for(let n=0;n<s.children.length;n++)pm(s.children[n],e.children[n],t)}var sc=class extends jn{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new Pu(t)}),this.register(function(t){return new Iu(t)}),this.register(function(t){return new Lu(t)}),this.register(function(t){return new Gu(t)}),this.register(function(t){return new Hu(t)}),this.register(function(t){return new Vu(t)}),this.register(function(t){return new Du(t)}),this.register(function(t){return new Ou(t)}),this.register(function(t){return new ku(t)}),this.register(function(t){return new Uu(t)}),this.register(function(t){return new Ru(t)}),this.register(function(t){return new Fu(t)}),this.register(function(t){return new Nu(t)}),this.register(function(t){return new zu(t)}),this.register(function(t){return new Bu(t)}),this.register(function(t){return new Eu(t)}),this.register(function(t){return new rc(t,We.EXT_MESHOPT_COMPRESSION)}),this.register(function(t){return new rc(t,We.KHR_MESHOPT_COMPRESSION)}),this.register(function(t){return new Wu(t)})}load(e,t,n,i){let r=this,o;if(this.resourcePath!=="")o=this.resourcePath;else if(this.path!==""){let l=mi.extractUrlBase(e);o=mi.resolveURL(l,this.path)}else o=mi.extractUrlBase(e);this.manager.itemStart(e);let a=function(l){i?i(l):console.error(l),r.manager.itemError(e),r.manager.itemEnd(e)},c=new sr(this.manager);c.setPriority(this.priority),c.setCache(this.cache),c.setPath(this.path),c.setResponseType("arraybuffer"),c.setRequestHeader(this.requestHeader),c.setWithCredentials(this.withCredentials),c.load(e,function(l){try{r.parse(l,o,function(h){t(h),r.manager.itemEnd(e)},a)}catch(h){a(h)}},n,a)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,i){let r,o={},a={},c=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(c.decode(new Uint8Array(e,0,4))===xm){try{o[We.KHR_BINARY_GLTF]=new ju(e)}catch(d){i&&i(d);return}r=JSON.parse(o[We.KHR_BINARY_GLTF].content)}else r=JSON.parse(c.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){i&&i(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let l=new $u(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});l.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let d=this.pluginCallbacks[h](l);d.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),a[d.name]=d,o[d.name]=!0}if(r.extensionsUsed)for(let h=0;h<r.extensionsUsed.length;++h){let d=r.extensionsUsed[h],u=r.extensionsRequired||[];switch(d){case We.KHR_MATERIALS_UNLIT:o[d]=new Cu;break;case We.KHR_DRACO_MESH_COMPRESSION:o[d]=new Xu(r,this.dracoLoader);break;case We.KHR_TEXTURE_TRANSFORM:o[d]=new qu;break;case We.KHR_MESH_QUANTIZATION:o[d]=new Yu;break;default:u.indexOf(d)>=0&&a[d]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+d+'".')}}l.setExtensions(o),l.setPlugins(a),l.parse(n,i)}parseAsync(e,t){let n=this;return new Promise(function(i,r){n.parse(e,t,i,r)})}};function zb(){let s={};return{get:function(e){return s[e]},add:function(e,t){s[e]=t},remove:function(e){delete s[e]},removeAll:function(){s={}}}}function ft(s,e,t){let n=s.json.materials[e];return n.extensions&&n.extensions[t]?n.extensions[t]:null}var We={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DIFFUSE_ROUGHNESS:"KHR_materials_diffuse_roughness",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},Eu=class{constructor(e){this.parser=e,this.name=We.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,i=t.length;n<i;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,i=t.cache.get(n);if(i)return i;let r=t.json,c=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],l,h=new Ae(16777215);c.color!==void 0&&h.setRGB(c.color[0],c.color[1],c.color[2],Xt);let d=c.range!==void 0?c.range:0;switch(c.type){case"directional":l=new Xn(h),l.target.position.set(0,0,-1),l.add(l.target);break;case"point":l=new oo(h),l.distance=d;break;case"spot":l=new ro(h),l.distance=d,c.spot=c.spot||{},c.spot.innerConeAngle=c.spot.innerConeAngle!==void 0?c.spot.innerConeAngle:0,c.spot.outerConeAngle=c.spot.outerConeAngle!==void 0?c.spot.outerConeAngle:Math.PI/4,l.angle=c.spot.outerConeAngle,l.penumbra=1-c.spot.innerConeAngle/c.spot.outerConeAngle,l.target.position.set(0,0,-1),l.add(l.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+c.type)}return l.position.set(0,0,0),Zn(l,c),c.intensity!==void 0&&(l.intensity=c.intensity),l.name=t.createUniqueName(c.name||"light_"+e),i=Promise.resolve(l),t.cache.add(n,i),i}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],a=(r.extensions&&r.extensions[this.name]||{}).light;return a===void 0?null:this._loadLight(a).then(function(c){return n._getNodeRef(t.cache,a,c)})}},Cu=class{constructor(){this.name=We.KHR_MATERIALS_UNLIT}getMaterialType(){return _n}extendParams(e,t,n){let i=[];e.color=new Ae(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let o=r.baseColorFactor;e.color.setRGB(o[0],o[1],o[2],Xt),e.opacity=o[3]}r.baseColorTexture!==void 0&&i.push(n.assignTexture(e,"map",r.baseColorTexture,ut))}return Promise.all(i)}},Ru=class{constructor(e){this.parser=e,this.name=We.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let n=ft(this.parser,e,this.name);return n===null||n.emissiveStrength!==void 0&&(t.emissiveIntensity=n.emissiveStrength),Promise.resolve()}},Pu=class{constructor(e){this.parser=e,this.name=We.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return ft(this.parser,e,this.name)!==null?Yt:null}extendMaterialParams(e,t){let n=ft(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];if(n.clearcoatFactor!==void 0&&(t.clearcoat=n.clearcoatFactor),n.clearcoatTexture!==void 0&&i.push(this.parser.assignTexture(t,"clearcoatMap",n.clearcoatTexture)),n.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=n.clearcoatRoughnessFactor),n.clearcoatRoughnessTexture!==void 0&&i.push(this.parser.assignTexture(t,"clearcoatRoughnessMap",n.clearcoatRoughnessTexture)),n.clearcoatNormalTexture!==void 0&&(i.push(this.parser.assignTexture(t,"clearcoatNormalMap",n.clearcoatNormalTexture)),n.clearcoatNormalTexture.scale!==void 0)){let r=n.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new Be(r,r)}return Promise.all(i)}},Iu=class{constructor(e){this.parser=e,this.name=We.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return ft(this.parser,e,this.name)!==null?Yt:null}extendMaterialParams(e,t){let n=ft(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];return t.diffuseRoughness=n.diffuseRoughnessFactor!==void 0?n.diffuseRoughnessFactor:0,n.diffuseRoughnessTexture!==void 0&&i.push(this.parser.assignTexture(t,"diffuseRoughnessMap",n.diffuseRoughnessTexture)),Promise.all(i)}},Lu=class{constructor(e){this.parser=e,this.name=We.KHR_MATERIALS_DISPERSION}getMaterialType(e){return ft(this.parser,e,this.name)!==null?Yt:null}extendMaterialParams(e,t){let n=ft(this.parser,e,this.name);return n===null||(t.dispersion=n.dispersion!==void 0?n.dispersion:0),Promise.resolve()}},Nu=class{constructor(e){this.parser=e,this.name=We.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return ft(this.parser,e,this.name)!==null?Yt:null}extendMaterialParams(e,t){let n=ft(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];return n.iridescenceFactor!==void 0&&(t.iridescence=n.iridescenceFactor),n.iridescenceTexture!==void 0&&i.push(this.parser.assignTexture(t,"iridescenceMap",n.iridescenceTexture)),n.iridescenceIor!==void 0&&(t.iridescenceIOR=n.iridescenceIor),n.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessMinimum=n.iridescenceThicknessMinimum),n.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessMaximum=n.iridescenceThicknessMaximum),n.iridescenceThicknessTexture!==void 0&&i.push(this.parser.assignTexture(t,"iridescenceThicknessMap",n.iridescenceThicknessTexture)),Promise.all(i)}},Du=class{constructor(e){this.parser=e,this.name=We.KHR_MATERIALS_SHEEN}getMaterialType(e){return ft(this.parser,e,this.name)!==null?Yt:null}extendMaterialParams(e,t){let n=ft(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];if(t.sheenColor=new Ae(0,0,0),t.sheenRoughness=0,t.sheen=1,n.sheenColorFactor!==void 0){let r=n.sheenColorFactor;t.sheenColor.setRGB(r[0],r[1],r[2],Xt)}return n.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=n.sheenRoughnessFactor),n.sheenColorTexture!==void 0&&i.push(this.parser.assignTexture(t,"sheenColorMap",n.sheenColorTexture,ut)),n.sheenRoughnessTexture!==void 0&&i.push(this.parser.assignTexture(t,"sheenRoughnessMap",n.sheenRoughnessTexture)),Promise.all(i)}},Ou=class{constructor(e){this.parser=e,this.name=We.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return ft(this.parser,e,this.name)!==null?Yt:null}extendMaterialParams(e,t){let n=ft(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];return n.transmissionFactor!==void 0&&(t.transmission=n.transmissionFactor),n.transmissionTexture!==void 0&&i.push(this.parser.assignTexture(t,"transmissionMap",n.transmissionTexture)),Promise.all(i)}},ku=class{constructor(e){this.parser=e,this.name=We.KHR_MATERIALS_VOLUME}getMaterialType(e){return ft(this.parser,e,this.name)!==null?Yt:null}extendMaterialParams(e,t){let n=ft(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];t.thickness=n.thicknessFactor!==void 0?n.thicknessFactor:0,n.thicknessTexture!==void 0&&i.push(this.parser.assignTexture(t,"thicknessMap",n.thicknessTexture)),t.attenuationDistance=n.attenuationDistance||1/0;let r=n.attenuationColor||[1,1,1];return t.attenuationColor=new Ae().setRGB(r[0],r[1],r[2],Xt),Promise.all(i)}},Uu=class{constructor(e){this.parser=e,this.name=We.KHR_MATERIALS_IOR}getMaterialType(e){return ft(this.parser,e,this.name)!==null?Yt:null}extendMaterialParams(e,t){let n=ft(this.parser,e,this.name);return n===null||(t.ior=n.ior!==void 0?n.ior:1.5,t.ior===0&&(t.ior=1e3)),Promise.resolve()}},Fu=class{constructor(e){this.parser=e,this.name=We.KHR_MATERIALS_SPECULAR}getMaterialType(e){return ft(this.parser,e,this.name)!==null?Yt:null}extendMaterialParams(e,t){let n=ft(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];t.specularIntensity=n.specularFactor!==void 0?n.specularFactor:1,n.specularTexture!==void 0&&i.push(this.parser.assignTexture(t,"specularIntensityMap",n.specularTexture));let r=n.specularColorFactor||[1,1,1];return t.specularColor=new Ae().setRGB(r[0],r[1],r[2],Xt),n.specularColorTexture!==void 0&&i.push(this.parser.assignTexture(t,"specularColorMap",n.specularColorTexture,ut)),Promise.all(i)}},Bu=class{constructor(e){this.parser=e,this.name=We.EXT_MATERIALS_BUMP}getMaterialType(e){return ft(this.parser,e,this.name)!==null?Yt:null}extendMaterialParams(e,t){let n=ft(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];return t.bumpScale=n.bumpFactor!==void 0?n.bumpFactor:1,n.bumpTexture!==void 0&&i.push(this.parser.assignTexture(t,"bumpMap",n.bumpTexture)),Promise.all(i)}},zu=class{constructor(e){this.parser=e,this.name=We.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return ft(this.parser,e,this.name)!==null?Yt:null}extendMaterialParams(e,t){let n=ft(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];return n.anisotropyStrength!==void 0&&(t.anisotropy=n.anisotropyStrength),n.anisotropyRotation!==void 0&&(t.anisotropyRotation=n.anisotropyRotation),n.anisotropyTexture!==void 0&&i.push(this.parser.assignTexture(t,"anisotropyMap",n.anisotropyTexture)),Promise.all(i)}},Gu=class{constructor(e){this.parser=e,this.name=We.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,i=n.textures[e];if(!i.extensions||!i.extensions[this.name])return null;let r=i.extensions[this.name],o=t.options.ktx2Loader;if(!o){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,o)}},Hu=class{constructor(e){this.parser=e,this.name=We.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,i=n.json,r=i.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=i.images[o.source],c=n.textureLoader;if(a.uri){let l=n.options.manager.getHandler(a.uri);l!==null&&(c=l)}return n.loadTextureImage(e,o.source,c)}},Vu=class{constructor(e){this.parser=e,this.name=We.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,i=n.json,r=i.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=i.images[o.source],c=n.textureLoader;if(a.uri){let l=n.options.manager.getHandler(a.uri);l!==null&&(c=l)}return n.loadTextureImage(e,o.source,c)}},rc=class{constructor(e,t){this.name=t,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let i=n.extensions[this.name],r=this.parser.getDependency("buffer",i.buffer),o=this.parser.options.meshoptDecoder;if(!o||!o.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(a){let c=i.byteOffset||0,l=i.byteLength||0,h=i.count,d=i.byteStride,u=new Uint8Array(a,c,l);return o.decodeGltfBufferAsync?o.decodeGltfBufferAsync(h,d,u,i.mode,i.filter).then(function(f){return f.buffer}):o.ready.then(function(){let f=new ArrayBuffer(h*d);return o.decodeGltfBuffer(new Uint8Array(f),h,d,u,i.mode,i.filter),f})})}else return null}},Wu=class{constructor(e){this.name=We.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let i=t.meshes[n.mesh];for(let l of i.primitives)if(l.mode!==Tn.TRIANGLES&&l.mode!==Tn.TRIANGLE_STRIP&&l.mode!==Tn.TRIANGLE_FAN&&l.mode!==void 0)return null;let o=n.extensions[this.name].attributes,a=[],c={};for(let l in o)a.push(this.parser.getDependency("accessor",o[l]).then(h=>(c[l]=h,c[l])));return a.length<1?null:(a.push(this.parser.createNodeMesh(e)),Promise.all(a).then(l=>{let h=l.pop(),d=h.isGroup?h.children:[h],u=l[0].count,f=[];for(let p of d){let v=new Ee,m=new O,g=new lt,S=new O(1,1,1),M=new Ln(p.geometry,p.material,u);for(let E=0;E<u;E++)c.TRANSLATION&&m.fromBufferAttribute(c.TRANSLATION,E),c.ROTATION&&g.fromBufferAttribute(c.ROTATION,E),c.SCALE&&S.fromBufferAttribute(c.SCALE,E),M.setMatrixAt(E,v.compose(m,g,S));let w=null;for(let E in c)if(E==="_COLOR_0"){let A=c[E];M.instanceColor=new li(A.array,A.itemSize,A.normalized)}else if(E!=="TRANSLATION"&&E!=="ROTATION"&&E!=="SCALE"){if(w===null){let y=M.geometry;w=new Qt,w.name=y.name;for(let _ in y.attributes)w.setAttribute(_,y.attributes[_]);for(let _ in y.morphAttributes)w.morphAttributes[_]=y.morphAttributes[_];y.index!==null&&w.setIndex(y.index),w.morphTargetsRelative=y.morphTargetsRelative;for(let _ of y.groups)w.addGroup(_.start,_.count,_.materialIndex);y.boundingBox!==null&&(w.boundingBox=y.boundingBox.clone()),y.boundingSphere!==null&&(w.boundingSphere=y.boundingSphere.clone()),w.drawRange.start=y.drawRange.start,w.drawRange.count=y.drawRange.count,w.userData=Object.assign({},y.userData),M.geometry=w}let A=c[E];w.setAttribute(E,new li(A.array,A.itemSize,A.normalized))}dt.prototype.copy.call(M,p),this.parser.assignFinalMaterial(M),f.push(M)}return h.isGroup?(h.clear(),h.add(...f),h):f[0]}))}},xm="glTF",Ao=12,mm={JSON:1313821514,BIN:5130562},ju=class{constructor(e){this.name=We.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,Ao),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==xm)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let i=this.header.length-Ao,r=new DataView(e,Ao),o=0;for(;o<i;){let a=r.getUint32(o,!0);o+=4;let c=r.getUint32(o,!0);if(o+=4,c===mm.JSON){let l=new Uint8Array(e,Ao+o,a);this.content=n.decode(l)}else if(c===mm.BIN){let l=Ao+o;this.body=e.slice(l,l+a)}o+=a}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},Xu=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=We.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,i=this.dracoLoader,r=e.extensions[this.name].bufferView,o=e.extensions[this.name].attributes,a={},c={},l={};for(let h in o){let d=Ju[h]||h.toLowerCase();a[d]=o[h]}for(let h in e.attributes){let d=Ju[h]||h.toLowerCase();if(o[h]!==void 0){let u=n.accessors[e.attributes[h]],f=gr[u.componentType];l[d]=f.name,c[d]=u.normalized===!0}}return t.getDependency("bufferView",r).then(function(h){return new Promise(function(d,u){i.decodeDracoFile(h,function(f){for(let p in f.attributes){let v=f.attributes[p],m=c[p];m!==void 0&&(v.normalized=m)}d(f)},a,l,Xt,u)})})}},qu=class{constructor(){this.name=We.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){if((t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return e;if(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),t.rotation!==void 0){let n=Math.cos(e.rotation),i=Math.sin(e.rotation);e.matrix.set(e.repeat.x*n,e.repeat.y*i,e.offset.x,-e.repeat.x*i,e.repeat.y*n,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},Yu=class{constructor(){this.name=We.KHR_MESH_QUANTIZATION}},oc=class extends Wn{constructor(e,t,n,i){super(e,t,n,i)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=e*i*3+i;for(let o=0;o!==i;o++)t[o]=n[r+o];return t}interpolate_(e,t,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=a*2,l=a*3,h=i-t,d=(n-t)/h,u=d*d,f=u*d,p=e*l,v=p-l,m=-2*f+3*u,g=f-u,S=1-m,M=g-u+d;for(let w=0;w!==a;w++){let E=o[v+w+a],A=o[v+w+c]*h,y=o[p+w+a],_=o[p+w]*h;r[w]=S*E+M*A+m*y+g*_}return r}},Gb=new lt,Ku=class extends oc{interpolate_(e,t,n,i){let r=super.interpolate_(e,t,n,i);return Gb.fromArray(r).normalize().toArray(r),r}},Tn={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},gr={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},gm={9728:yt,9729:Mt,9984:el,9985:hr,9986:cs,9987:wn},ym={33071:xn,33648:Ws,10497:Ni},Mu={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Ju={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},Fi={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},Hb={CUBICSPLINE:void 0,LINEAR:Qi,STEP:$i},Tu={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function Vb(s){return s.DefaultMaterial===void 0&&(s.DefaultMaterial=new ns({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:qn})),s.DefaultMaterial}function ds(s,e,t){for(let n in t.extensions)s[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function Zn(s,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(s.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function Wb(s,e,t){let n=!1,i=!1,r=!1;for(let l=0,h=e.length;l<h;l++){let d=e[l];if(d.POSITION!==void 0&&(n=!0),d.NORMAL!==void 0&&(i=!0),d.COLOR_0!==void 0&&(r=!0),n&&i&&r)break}if(!n&&!i&&!r)return Promise.resolve(s);let o=[],a=[],c=[];for(let l=0,h=e.length;l<h;l++){let d=e[l];if(n){let u=d.POSITION!==void 0?t.getDependency("accessor",d.POSITION):s.attributes.position;o.push(u)}if(i){let u=d.NORMAL!==void 0?t.getDependency("accessor",d.NORMAL):s.attributes.normal;a.push(u)}if(r){let u=d.COLOR_0!==void 0?t.getDependency("accessor",d.COLOR_0):s.attributes.color;c.push(u)}}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(c)]).then(function(l){let h=l[0],d=l[1],u=l[2];return n&&(s.morphAttributes.position=h),i&&(s.morphAttributes.normal=d),r&&(s.morphAttributes.color=u),s.morphTargetsRelative=!0,s})}function jb(s,e){if(s.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)s.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(s.morphTargetInfluences.length===t.length){s.morphTargetDictionary={};for(let n=0,i=t.length;n<i;n++)s.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function Xb(s){let e,t=s.extensions&&s.extensions[We.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+Au(t.attributes):e=s.indices+":"+Au(s.attributes)+":"+s.mode,s.targets!==void 0)for(let n=0,i=s.targets.length;n<i;n++)e+=":"+Au(s.targets[n]);return e}function Au(s){let e="",t=Object.keys(s).sort();for(let n=0,i=t.length;n<i;n++)e+=t[n]+":"+s[t[n]]+";";return e}function Zu(s){switch(s){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function qb(s){return s.search(/\.jpe?g($|\?)/i)>0||s.search(/^data\:image\/jpeg/)===0?"image/jpeg":s.search(/\.webp($|\?)/i)>0||s.search(/^data\:image\/webp/)===0?"image/webp":s.search(/\.ktx2($|\?)/i)>0||s.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var Yb=new Ee,$u=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new zb,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,i=-1,r=!1,o=-1;if(typeof navigator<"u"&&typeof navigator.userAgent<"u"){let a=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(a)===!0;let c=a.match(/Version\/(\d+)/);i=n&&c?parseInt(c[1],10):-1,r=a.indexOf("Firefox")>-1,o=r?a.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&i<17||r&&o<98?(this.textureLoader=new ss(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)):(this.textureLoader=new lo(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new sr(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType("arraybuffer"),(this.options.withCredentials||this.options.crossOrigin==="use-credentials")&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,i=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(o){return o._markDefs&&o._markDefs()}),Promise.all(this._invokeAll(function(o){return o.beforeRoot&&o.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(o){let a={scene:o[0][i.scene||0],scenes:o[0],animations:o[1],cameras:o[2],asset:i.asset,parser:n,userData:{}};return ds(r,a,i),Zn(a,i),Promise.all(n._invokeAll(function(c){return c.afterRoot&&c.afterRoot(a)})).then(function(){for(let c of a.scenes)c.updateMatrixWorld();e(a)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let i=0,r=t.length;i<r;i++){let o=t[i].joints;for(let a=0,c=o.length;a<c;a++)e[o[a]].isBone=!0}for(let i=0,r=e.length;i<r;i++){let o=e[i];o.mesh!==void 0&&(this._addNodeRef(this.meshCache,o.mesh),o.skin!==void 0&&(n[o.mesh].isSkinnedMesh=!0)),o.camera!==void 0&&this._addNodeRef(this.cameraCache,o.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let i=n.clone(),r=(o,a)=>{let c=this.associations.get(o);c!=null&&this.associations.set(a,c);for(let[l,h]of o.children.entries())r(h,a.children[l])};return r(n,i),i.name+="_instance_"+e.uses[t]++,i}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let i=e(t[n]);if(i)return i}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let i=0;i<t.length;i++){let r=e(t[i]);r&&n.push(r)}return n}getDependency(e,t){let n=e+":"+t,i=this.cache.get(n);if(!i){switch(e){case"scene":i=this.loadScene(t);break;case"node":i=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":i=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":i=this.loadAccessor(t);break;case"bufferView":i=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":i=this.loadBuffer(t);break;case"material":i=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":i=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":i=this.loadSkin(t);break;case"animation":i=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":i=this.loadCamera(t);break;default:if(i=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!i)throw new Error("Unknown type: "+e);break}this.cache.add(n,i)}return i}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,i=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(i.map(function(r,o){return n.getDependency(e,o)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[We.KHR_BINARY_GLTF].body);let i=this.options;return new Promise(function(r,o){n.load(mi.resolveURL(t.uri,i.path),r,void 0,function(){o(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let i=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+i)})}loadAccessor(e){let t=this,n=this.json,i=this.json.accessors[e];if(i.bufferView===void 0&&i.sparse===void 0){let o=Mu[i.type],a=gr[i.componentType],c=i.normalized===!0,l=new a(i.count*o);return Promise.resolve(new Ot(l,o,c))}let r=[];return i.bufferView!==void 0?r.push(this.getDependency("bufferView",i.bufferView)):r.push(null),i.sparse!==void 0&&(r.push(this.getDependency("bufferView",i.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",i.sparse.values.bufferView))),Promise.all(r).then(function(o){let a=o[0],c=Mu[i.type],l=gr[i.componentType],h=l.BYTES_PER_ELEMENT,d=h*c,u=i.byteOffset||0,f=i.bufferView!==void 0?n.bufferViews[i.bufferView].byteStride:void 0,p=i.normalized===!0,v,m;if(f&&f!==d){let g=Math.floor(u/f),S="InterleavedBuffer:"+i.bufferView+":"+i.componentType+":"+g+":"+i.count,M=t.cache.get(S);M||(v=new l(a,g*f,i.count*f/h),M=new Zs(v,f/h),t.cache.add(S,M)),m=new $s(M,c,u%f/h,p)}else a===null?v=new l(i.count*c):v=new l(a,u,i.count*c),m=new Ot(v,c,p);if(i.sparse!==void 0){let g=Mu.SCALAR,S=gr[i.sparse.indices.componentType],M=i.sparse.indices.byteOffset||0,w=i.sparse.values.byteOffset||0,E=new S(o[1],M,i.sparse.count*g),A=new l(o[2],w,i.sparse.count*c);a!==null&&(m=new Ot(m.array.slice(),m.itemSize,m.normalized)),m.normalized=!1;for(let y=0,_=E.length;y<_;y++){let N=E[y];if(m.setX(N,A[y*c]),c>=2&&m.setY(N,A[y*c+1]),c>=3&&m.setZ(N,A[y*c+2]),c>=4&&m.setW(N,A[y*c+3]),c>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}m.normalized=p}return m})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,o=t.images[r],a=this.textureLoader;if(o.uri){let c=n.manager.getHandler(o.uri);c!==null&&(a=c)}return this.loadTextureImage(e,r,a)}loadTextureImage(e,t,n){let i=this,r=this.json,o=r.textures[e],a=r.images[t],c=(a.uri||a.bufferView)+":"+o.sampler;if(this.textureCache[c])return this.textureCache[c];let l=this.loadImageSource(t,n).then(function(h){h.flipY=!1,h.name=o.name||a.name||"",h.name===""&&typeof a.uri=="string"&&a.uri.startsWith("data:image/")===!1&&(h.name=a.uri);let u=(r.samplers||{})[o.sampler]||{};return h.magFilter=gm[u.magFilter]||Mt,h.minFilter=gm[u.minFilter]||wn,h.wrapS=ym[u.wrapS]||Ni,h.wrapT=ym[u.wrapT]||Ni,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==yt&&h.minFilter!==Mt,i.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[c]=l,l}loadImageSource(e,t){let n=this,i=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(u=>u.clone());let o=i.images[e],a=self.URL||self.webkitURL,c=o.uri||"",l=!1,h;if(t.isKTX2Loader===!0&&o.bufferView!==void 0)h=n.getDependency("bufferView",o.bufferView).then(function(u){return new Promise(function(f,p){t.parse(u,f,p)})});else{if(o.bufferView!==void 0)c=n.getDependency("bufferView",o.bufferView).then(function(u){l=!0;let f=new Blob([u],{type:o.mimeType});return c=a.createObjectURL(f),c});else if(o.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");h=Promise.resolve(c).then(function(u){return new Promise(function(f,p){let v=f;t.isImageBitmapLoader===!0&&(v=function(m){let g=new mt(m);g.needsUpdate=!0,f(g)}),t.load(mi.resolveURL(u,r.path),v,void 0,p)})})}let d=h.then(function(u){return l===!0&&a.revokeObjectURL(c),Zn(u,o),u.userData.mimeType=o.mimeType||qb(o.uri),u}).catch(function(u){throw console.error("THREE.GLTFLoader: Couldn't load texture",c),u});return this.sourceCache[e]=d,d}assignTexture(e,t,n,i){let r=this;return this.getDependency("texture",n.index).then(function(o){if(!o)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(o=o.clone(),o.channel=n.texCoord),r.extensions[We.KHR_TEXTURE_TRANSFORM]){let a=n.extensions!==void 0?n.extensions[We.KHR_TEXTURE_TRANSFORM]:void 0;if(a){let c=r.associations.get(o);o=r.extensions[We.KHR_TEXTURE_TRANSFORM].extendTexture(o,a),r.associations.set(o,c)}}return i!==void 0&&(o.colorSpace=i),e[t]=o,o})}assignFinalMaterial(e){let t=e.geometry,n=e.material,i=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,o=t.attributes.normal===void 0;if(e.isPoints){let a="PointsMaterial:"+n.uuid,c=this.cache.get(a);c||(c=new nr,en.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,c.sizeAttenuation=!1,this.cache.add(a,c)),n=c}else if(e.isLine){let a="LineBasicMaterial:"+n.uuid,c=this.cache.get(a);c||(c=new tr,en.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,this.cache.add(a,c)),n=c}if(i||r||o){let a="ClonedMaterial:"+n.uuid+":";i&&(a+="derivative-tangents:"),r&&(a+="vertex-colors:"),o&&(a+="flat-shading:");let c=this.cache.get(a);c||(c=n.clone(),r&&(c.vertexColors=!0),o&&(c.flatShading=!0),i&&(c.normalScale&&(c.normalScale.y*=-1),c.clearcoatNormalScale&&(c.clearcoatNormalScale.y*=-1)),this.cache.add(a,c),this.associations.set(c,this.associations.get(n))),n=c}e.material=n}getMaterialType(){return ns}loadMaterial(e){let t=this,n=this.json,i=this.extensions,r=n.materials[e],o,a={},c=r.extensions||{},l=[];if(c[We.KHR_MATERIALS_UNLIT]){let d=i[We.KHR_MATERIALS_UNLIT];o=d.getMaterialType(),l.push(d.extendParams(a,r,t))}else{let d=r.pbrMetallicRoughness||{};if(a.color=new Ae(1,1,1),a.opacity=1,Array.isArray(d.baseColorFactor)){let u=d.baseColorFactor;a.color.setRGB(u[0],u[1],u[2],Xt),a.opacity=u[3]}d.baseColorTexture!==void 0&&l.push(t.assignTexture(a,"map",d.baseColorTexture,ut)),a.metalness=d.metallicFactor!==void 0?d.metallicFactor:1,a.roughness=d.roughnessFactor!==void 0?d.roughnessFactor:1,d.metallicRoughnessTexture!==void 0&&(l.push(t.assignTexture(a,"metalnessMap",d.metallicRoughnessTexture)),l.push(t.assignTexture(a,"roughnessMap",d.metallicRoughnessTexture))),o=this._invokeOne(function(u){return u.getMaterialType&&u.getMaterialType(e)}),l.push(Promise.all(this._invokeAll(function(u){return u.extendMaterialParams&&u.extendMaterialParams(e,a)})))}r.doubleSided===!0&&(a.side=nn);let h=r.alphaMode||Tu.OPAQUE;if(h===Tu.BLEND?(a.transparent=!0,a.depthWrite=!1):(a.transparent=!1,h===Tu.MASK&&(a.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&o!==_n&&(l.push(t.assignTexture(a,"normalMap",r.normalTexture)),a.normalScale=new Be(1,1),r.normalTexture.scale!==void 0)){let d=r.normalTexture.scale;a.normalScale.set(d,d)}if(r.occlusionTexture!==void 0&&o!==_n&&(l.push(t.assignTexture(a,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(a.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&o!==_n){let d=r.emissiveFactor;a.emissive=new Ae().setRGB(d[0],d[1],d[2],Xt)}return r.emissiveTexture!==void 0&&o!==_n&&l.push(t.assignTexture(a,"emissiveMap",r.emissiveTexture,ut)),Promise.all(l).then(function(){let d=new o(a);return r.name&&(d.name=r.name),Zn(d,r),t.associations.set(d,{materials:e}),r.extensions&&ds(i,d,r),d})}createUniqueName(e){let t=tt.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,n=this.extensions,i=this.primitiveCache;function r(a){return n[We.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(a,t).then(function(c){return vm(c,a,t)})}let o=[];for(let a=0,c=e.length;a<c;a++){let l=e[a],h=Xb(l),d=i[h];if(d)o.push(d.promise);else{let u;l.extensions&&l.extensions[We.KHR_DRACO_MESH_COMPRESSION]?u=r(l):u=vm(new Qt,l,t),l.mode===Tn.TRIANGLE_STRIP?u=u.then(f=>wu(f,xo)):l.mode===Tn.TRIANGLE_FAN&&(u=u.then(f=>wu(f,dr))),i[h]={primitive:l,promise:u},o.push(u)}}return Promise.all(o)}loadMesh(e){let t=this,n=this.json,i=this.extensions,r=n.meshes[e],o=r.primitives,a=[];for(let c=0,l=o.length;c<l;c++){let h=o[c].material===void 0?Vb(this.cache):this.getDependency("material",o[c].material);a.push(h)}return a.push(t.loadGeometries(o)),Promise.all(a).then(async function(c){let l=c.slice(0,c.length-1),h=c[c.length-1],d=[];for(let f=0,p=h.length;f<p;f++){let v=h[f],m=o[f],g,S=l[f];if(m.mode===Tn.TRIANGLES||m.mode===Tn.TRIANGLE_STRIP||m.mode===Tn.TRIANGLE_FAN||m.mode===void 0){let M=r.isSkinnedMesh===!0,w=v.hasAttribute("skinIndex")&&v.hasAttribute("skinWeight");M&&w===!1&&console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."),g=M&&w?new Gn(v,S):new nt(v,S),g.isSkinnedMesh===!0&&g.normalizeSkinWeights()}else if(m.mode===Tn.LINES)g=new Kr(v,S);else if(m.mode===Tn.LINE_STRIP)g=new ts(v,S);else if(m.mode===Tn.LINE_LOOP)g=new Jr(v,S);else if(m.mode===Tn.POINTS)g=new Zr(v,S);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+m.mode);Object.keys(g.geometry.morphAttributes).length>0&&jb(g,r),g.name=t.createUniqueName(r.name||"mesh_"+e),Zn(g,r),m.extensions&&ds(i,g,m),t.assignFinalMaterial(g),d.push(g)}for(let f=0,p=d.length;f<p;f++)t.associations.set(d[f],{meshes:e,primitives:f});if(d.length===1)return r.extensions&&ds(i,d[0],r),d[0];let u=new gt;r.extensions&&ds(i,u,r),t.associations.set(u,{meshes:e});for(let f=0,p=d.length;f<p;f++)u.add(d[f]);return u})}loadCamera(e){let t,n=this.json.cameras[e],i=n[n.type];if(!i){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new Dt(Vl.radToDeg(i.yfov),i.aspectRatio||1,i.znear||1,i.zfar||2e6):n.type==="orthographic"&&(t=new pi(-i.xmag,i.xmag,i.ymag,-i.ymag,i.znear,i.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),Zn(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let i=0,r=t.joints.length;i<r;i++)n.push(this._loadNodeShallow(t.joints[i]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(i){let r=i.pop(),o=i,a=[],c=[];for(let l=0,h=o.length;l<h;l++){let d=o[l];if(d){a.push(d);let u=new Ee;r!==null&&u.fromArray(r.array,l*16),c.push(u)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[l])}return new Yr(a,c)})}loadAnimation(e){let t=this.json,n=this,i=t.animations[e],r=i.name?i.name:"animation_"+e,o=[],a=[],c=[],l=[],h=[];for(let d=0,u=i.channels.length;d<u;d++){let f=i.channels[d],p=i.samplers[f.sampler],v=f.target,m=v.node,g=i.parameters!==void 0?i.parameters[p.input]:p.input,S=i.parameters!==void 0?i.parameters[p.output]:p.output;v.node!==void 0&&(o.push(this.getDependency("node",m)),a.push(this.getDependency("accessor",g)),c.push(this.getDependency("accessor",S)),l.push(p),h.push(v))}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(c),Promise.all(l),Promise.all(h)]).then(function(d){let u=d[0],f=d[1],p=d[2],v=d[3],m=d[4],g=[];for(let M=0,w=u.length;M<w;M++){let E=u[M],A=f[M],y=p[M],_=v[M],N=m[M];if(E===void 0)continue;E.updateMatrix&&E.updateMatrix();let C=n._createAnimationTracks(E,A,y,_,N);if(C)for(let L=0;L<C.length;L++)g.push(C[L])}let S=new is(r,void 0,g);return Zn(S,i),S})}createNodeMesh(e){let t=this.json,n=this,i=t.nodes[e];return i.mesh===void 0?null:n.getDependency("mesh",i.mesh).then(function(r){let o=n._getNodeRef(n.meshCache,i.mesh,r);return i.weights!==void 0&&o.traverse(function(a){if(a.isMesh)for(let c=0,l=i.weights.length;c<l;c++)a.morphTargetInfluences[c]=i.weights[c]}),o})}loadNode(e){let t=this.json,n=this,i=t.nodes[e],r=n._loadNodeShallow(e),o=[],a=i.children||[];for(let l=0,h=a.length;l<h;l++)o.push(n.getDependency("node",a[l]));let c=i.skin===void 0?Promise.resolve(null):n.getDependency("skin",i.skin);return Promise.all([r,Promise.all(o),c]).then(function(l){let h=l[0],d=l[1],u=l[2];u!==null&&h.traverse(function(f){f.isSkinnedMesh&&f.bind(u,Yb)});for(let f=0,p=d.length;f<p;f++)h.add(d[f]);if(h.userData.pivot!==void 0&&d.length>0){let f=h.userData.pivot,p=d[0];h.pivot=new O().fromArray(f),h.position.x-=f[0],h.position.y-=f[1],h.position.z-=f[2],p.position.set(0,0,0),delete h.userData.pivot}return h})}_loadNodeShallow(e){let t=this.json,n=this.extensions,i=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],o=r.name?i.createUniqueName(r.name):"",a=[],c=i._invokeOne(function(l){return l.createNodeMesh&&l.createNodeMesh(e)});return c&&a.push(c),r.camera!==void 0&&a.push(i.getDependency("camera",r.camera).then(function(l){return i._getNodeRef(i.cameraCache,r.camera,l)})),i._invokeAll(function(l){return l.createNodeAttachment&&l.createNodeAttachment(e)}).forEach(function(l){a.push(l)}),this.nodeCache[e]=Promise.all(a).then(function(l){let h;if(r.isBone===!0?h=new Qs:l.length>1?h=new gt:l.length===1?h=l[0]:h=new dt,h!==l[0])for(let d=0,u=l.length;d<u;d++)h.add(l[d]);if(r.name&&(h.userData.name=r.name,h.name=o),Zn(h,r),r.extensions&&ds(n,h,r),r.matrix!==void 0){let d=new Ee;d.fromArray(r.matrix),h.applyMatrix4(d)}else r.translation!==void 0&&h.position.fromArray(r.translation),r.rotation!==void 0&&h.quaternion.fromArray(r.rotation),r.scale!==void 0&&h.scale.fromArray(r.scale);if(!i.associations.has(h))i.associations.set(h,{});else if(r.mesh!==void 0&&i.meshCache.refs[r.mesh]>1){let d=i.associations.get(h);i.associations.set(h,{...d})}return i.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],i=this,r=new gt;n.name&&(r.name=i.createUniqueName(n.name)),Zn(r,n),n.extensions&&ds(t,r,n);let o=n.nodes||[],a=[];for(let c=0,l=o.length;c<l;c++)a.push(i.getDependency("node",o[c]));return Promise.all(a).then(function(c){for(let h=0,d=c.length;h<d;h++){let u=c[h];u.parent!==null?r.add(ic(u)):r.add(u)}let l=h=>{let d=new Map;for(let[u,f]of i.associations)(u instanceof en||u instanceof mt)&&d.set(u,f);return h.traverse(u=>{let f=i.associations.get(u);f!=null&&d.set(u,f)}),d};return i.associations=l(r),r})}_createAnimationTracks(e,t,n,i,r){let o=[],a=e.name?e.name:e.uuid,c=[];function l(f){f.morphTargetInfluences&&c.push(f.name?f.name:f.uuid)}Fi[r.path]===Fi.weights?(l(e),e.isGroup&&e.children.forEach(l)):c.push(a);let h;switch(Fi[r.path]){case Fi.weights:h=ui;break;case Fi.rotation:h=di;break;case Fi.translation:case Fi.scale:h=Oi;break;default:n.itemSize===1?h=ui:h=Oi;break}let d=i.interpolation!==void 0?Hb[i.interpolation]:Qi,u=this._getArrayFromAccessor(n);for(let f=0,p=c.length;f<p;f++){let v=new h(c[f]+"."+Fi[r.path],t.array,u,d);i.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(v),o.push(v)}return o}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=Zu(t.constructor),i=new Float32Array(t.length);for(let r=0,o=t.length;r<o;r++)i[r]=t[r]*n;t=i}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let i=this instanceof di?Ku:oc;return new i(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function Kb(s,e,t){let n=e.attributes,i=new qt;if(n.POSITION!==void 0){let a=t.json.accessors[n.POSITION],c=a.min,l=a.max;if(c!==void 0&&l!==void 0){if(i.set(new O(c[0],c[1],c[2]),new O(l[0],l[1],l[2])),a.normalized){let h=Zu(gr[a.componentType]);i.min.multiplyScalar(h),i.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let a=new O,c=new O;for(let l=0,h=r.length;l<h;l++){let d=r[l];if(d.POSITION!==void 0){let u=t.json.accessors[d.POSITION],f=u.min,p=u.max;if(f!==void 0&&p!==void 0){if(c.setX(Math.max(Math.abs(f[0]),Math.abs(p[0]))),c.setY(Math.max(Math.abs(f[1]),Math.abs(p[1]))),c.setZ(Math.max(Math.abs(f[2]),Math.abs(p[2]))),u.normalized){let v=Zu(gr[u.componentType]);c.multiplyScalar(v)}a.max(c)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}i.expandByVector(a)}s.boundingBox=i;let o=new zt;i.getCenter(o.center),o.radius=i.min.distanceTo(i.max)/2,s.boundingSphere=o}function vm(s,e,t){let n=e.attributes,i=[];function r(o,a){return t.getDependency("accessor",o).then(function(c){s.setAttribute(a,c)})}for(let o in n){let a=Ju[o]||o.toLowerCase();a in s.attributes||i.push(r(n[o],a))}if(e.indices!==void 0&&!s.index){let o=t.getDependency("accessor",e.indices).then(function(a){s.setIndex(a)});i.push(o)}return Ve.workingColorSpace!==Xt&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${Ve.workingColorSpace}" not supported.`),Zn(s,e),Kb(s,e,t),Promise.all(i).then(function(){return e.targets!==void 0?Wb(s,e.targets,t):s})}var ac=class{loader=new sc;textures=new Map;templates=new Map;tops=new Map;definitions=[];disposed=!1;async load(e){if(this.disposed)throw Error("Asset library is closed");if(this.definitions=await fetch("./assets/data/models.json").then(t=>t.json()),await Promise.all(e.map(async t=>{let n=await this.loader.loadAsync("./assets/models/"+t+".glb"),i=this.definitions.find(o=>o.name===t);if(!i)throw Error("Model manifest missing "+t);let r=[];n.scene.traverse(o=>{let a=o;if(a.isMesh)for(let c of Array.isArray(a.material)?a.material:[a.material]){let l=i.materialBindings[c.name];l&&r.push(this.texture(l).then(h=>{let d=c;d.map=h,c.needsUpdate=!0}))}}),await Promise.all(r),this.disposed?this.releaseTemplate(n):this.templates.set(t,n)})),this.disposed)throw Error("Asset library closed during loading")}texture(e){let t=this.textures.get(e);return t||(t=new ss().loadAsync("./assets/images/"+e).then(n=>(n.flipY=!1,n.colorSpace=ut,this.disposed&&n.dispose(),n)),this.textures.set(e,t)),t}ownedGpuRoots(){return[...this.templates.values()].map(e=>e.scene)}top(e){let t=this.tops.get(e);if(t===void 0){let n=this.templates.get(e);if(!n)throw Error("Model not loaded "+e);n.scene.updateMatrixWorld(!0),t=new qt().setFromObject(n.scene).max.y,this.tops.set(e,t)}return t}instantiate(e){if(this.disposed)throw Error("Asset library is closed");let t=this.templates.get(e);if(!t)throw Error("Model not loaded "+e);let n=ic(t.scene),i=new co(n),r=!1,o=[];n.traverse(_=>{typeof _.userData.originalActive=="boolean"&&(_.visible=_.userData.originalActive)});let a=new Map;n.traverse(_=>{typeof _.userData.originalPath=="string"&&a.set(_.userData.originalPath,_)});let c=[];n.traverse(_=>{let N=_.userData.sourceSocketJointPath;if(!N)return;let C=a.get(N);if(!C||!_.parent)throw Error("Missing coherent weapon socket "+N);c.push({target:_,joint:C})});let l=new Ee,h=e==="generated-guardian",d=h?n.getObjectByName("Rider"):e==="mounted-hero"?n.getObjectByName("king_root"):void 0,u=d?.getObjectByName(h?"UpperBody":"Body01"),f=new lt,p=new O,v=new lt,m=new lt,g=!1,S=t.animations,M=new Map,w=[],E=(_,N,C=_==="move"?"move":"idle")=>S.filter(L=>{let B=L.name.match(/^([123])JiBing/);if(B&&Number(B[1])!==N)return!1;let z=/^(?:Ma_|mount-)/.test(L.name)?C:_;return(z==="idle"?/idle(?![-_]?(?:shoot|atk))/i:z==="move"?/move|run|walk/i:z==="attack"?/shoot|attack|atk/i:/die|death/i).test(L.name)}),A=_=>{_.fadeOut(.1),w.push({action:_,remaining:.1})},y=(_,N,C=!1)=>{let L=i.clipAction(_);for(let B=w.length-1;B>=0;B--)w[B].action===L&&w.splice(B,1);return L.reset().setEffectiveWeight(1).setEffectiveTimeScale(1),L.setLoop(N?Bl:Fl,N?1/0:1),L.clampWhenFinished=!N,L.fadeIn(.1).play(),C&&(L.stopFading(),L.time=_.duration,L.paused=!0),L};return{root:n,mixer:i,clips:S,dispose(){if(r)return;r=!0,i.stopAllAction(),i.uncacheRoot(n),o.length=0,M.clear(),w.length=0;let _=new Set;n.traverse(N=>{N instanceof Gn&&_.add(N.skeleton)});for(let N of _)N.dispose();n.removeFromParent()},duration(_,N=1){return Math.max(0,...E(_,N).filter(C=>!/^(?:Ma_|mount-)/.test(C.name)).map(C=>C.duration))},play(_,N=1,C=_==="move"?"move":"idle",L=0){if(r)return;n.traverse(z=>{let P=z.name.match(/^([123])JiBing/i);P&&(z.visible=Number(P[1])===N)});let B=o;o=E(_,N,C).map(z=>{let P=B.find(Y=>Y.getClip()===z);if(P&&(/^(?:Ma_|mount-)/.test(z.name)||_==="idle"||_==="move"))return P;let V=y(z,_!=="die");return _==="attack"&&L>0&&!/^(?:Ma_|mount-)/.test(z.name)&&V.setEffectiveTimeScale(z.duration/L),V});for(let z of B)o.includes(z)||A(z)},playClip(_,N,C=!1,L=!1){if(r)return;let B=S.filter(P=>{let V=P.userData;return V.sourceClip===_&&V.componentPath===N.replace(/^\//,"")});if(!B.length)throw Error("Missing animation "+N+":"+_);let z=M.get(N)??[];for(let P of o)P.getClip().userData.componentPath===N.replace(/^\//,"")&&A(P);o=o.filter(P=>P.getClip().userData.componentPath!==N.replace(/^\//,"")),z.forEach(A),M.set(N,B.map(P=>y(P,C,L)))},animationSnapshot(){let _=[0,0,0,0,0,0,0],N=0;return n.traverse(C=>{if(C.type!=="Bone"&&C.userData.generatedJoint!==!0)return;N++,[...C.position.toArray(),...C.quaternion.toArray()].forEach((B,z)=>_[z]+=B*N)}),{actions:[...o,...[...M.values()].flat()].filter(C=>C.enabled&&C.getEffectiveWeight()>.001).map(C=>({name:C.getClip().name,time:C.time,weight:C.getEffectiveWeight()})),pose:_}},update(_,N){if(!r){if(g&&u&&u.quaternion.copy(m),g=!1,i.update(_),N!==void 0&&d&&u?.parent){n.updateMatrixWorld(!0);let C=new O(0,0,1).transformDirection(d.matrixWorld),L=N-Math.atan2(C.x,C.z);u.parent.getWorldQuaternion(v).invert(),p.set(0,1,0).applyQuaternion(v),m.copy(u.quaternion),u.quaternion.premultiply(f.setFromAxisAngle(p,L)),g=!0,u.updateMatrixWorld(!0)}for(let C=w.length-1;C>=0;C--){let L=w[C];L.remaining-=_,L.remaining<=0&&(L.action.stop(),w.splice(C,1))}if(c.length){n.updateMatrixWorld(!0);for(let{target:C,joint:L}of c)l.copy(C.parent.matrixWorld).invert().multiply(L.matrixWorld),l.decompose(C.position,C.quaternion,C.scale),C.updateMatrixWorld(!0)}}}}}releaseTemplate(e){let t=new Set,n=new Set,i=new Set;e.scene.traverse(r=>{if(r instanceof Gn&&r.skeleton.dispose(),r instanceof nt){t.add(r.geometry);for(let o of Array.isArray(r.material)?r.material:[r.material])n.add(o)}});for(let r of n){for(let o of Object.values(r))o instanceof mt&&i.add(o);r.dispose()}for(let r of t)r.dispose();for(let r of i)r.dispose()}dispose(){if(!this.disposed){this.disposed=!0;for(let e of this.templates.values())this.releaseTemplate(e);this.templates.clear(),this.tops.clear();for(let e of this.textures.values())e.then(t=>t.dispose(),()=>{});this.textures.clear()}}};var lc=class s{constructor(e,t){this.layout=e;this.root.name="carried-inventory",this.root.position.y=e.height;for(let[n,i,r]of[["coin",this.coins,e.coin],["bow",this.bows,e.bow]])for(let o=0;o<r.visible;o++){let a=t.instantiate("generated-"+n);a.root.visible=!1,this.root.add(a.root),i.push(a)}}layout;root=new gt;coins=[];bows=[];static async load(e){let t=await fetch("./assets/data/inventory.json");if(!t.ok)throw Error("Inventory layout could not be loaded.");let n=await t.json();if(![n.height,n.firstEdge,...Object.values(n.coin),...Object.values(n.bow)].every(i=>Number.isFinite(i)&&i>0))throw Error("Invalid inventory layout.");return new s(n,e)}update(e,t,n=1/0){let i=this.layout.firstEdge;for(let[r,o,a]of[[e,this.coins,this.layout.coin],[t,this.bows,this.layout.bow]]){let c=i+a.halfWidth;o.forEach((l,h)=>{l.root.visible=h<Math.min(r,typeof n=="number"?n:o===this.coins?n.coins:n.bows),l.root.position.set(0,h*a.step,c)}),r>0&&(i+=a.halfWidth*2)}}counts(){return{coins:this.coins.filter(e=>e.root.visible).length,bows:this.bows.filter(e=>e.root.visible).length}}dispose(){for(let e of[...this.coins,...this.bows])e.dispose();this.coins.length=this.bows.length=0,this.root.removeFromParent()}};var cc=class{fill={value:0};floor;flood;floorMaterial;floodMaterial;previousRepeat;completedUntil=0;state="idle";constructor(e){let t=e.root.getObjectByName("ContactFloor");if(!(t instanceof nt)||!t.parent||!t.geometry.attributes.uv)throw Error("Original interaction floor/UVs missing");let n=(i,r)=>new _n({color:i,opacity:r,transparent:!0,depthWrite:!1,side:nn,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3});this.floorMaterial=n(16765794,.4),this.floodMaterial=n(5436311,.8),this.floodMaterial.onBeforeCompile=i=>{i.uniforms.padFill=this.fill,i.vertexShader=`varying vec2 vPadProgressUv;
`+i.vertexShader,i.vertexShader=i.vertexShader.replace("#include <uv_vertex>",`#include <uv_vertex>
vPadProgressUv=uv;`),i.fragmentShader=`varying vec2 vPadProgressUv;
uniform float padFill;
`+i.fragmentShader,i.fragmentShader=i.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
if(vPadProgressUv.y>padFill)discard;`)},this.floodMaterial.customProgramCacheKey=()=>"crownwood-original-pad-progress-v1",this.floor=t.clone(!1),this.floor.material=this.floorMaterial,this.floor.name="interaction-contact",this.flood=t.clone(!1),this.flood.material=this.floodMaterial,this.flood.name="payment-progress",t.parent.add(this.floor,this.flood)}update(e,t){this.previousRepeat!==void 0&&e.repeat>this.previousRepeat&&(this.completedUntil=t+.5),this.previousRepeat=e.repeat;let n=t<this.completedUntil;return this.state=n?"complete":e.inside?e.funded?"active":"blocked":"idle",this.floor.visible=e.inside||n,this.floorMaterial.color.setHex(e.funded||n?16765794:16751444),this.floorMaterial.opacity=n?.65:.45,this.fill.value=n?1:Math.max(0,Math.min(1,e.progress)),this.flood.visible=this.fill.value>0,e.available||n}progress(){return this.fill.value}dispose(){this.floor.removeFromParent(),this.flood.removeFromParent(),this.floorMaterial.dispose(),this.floodMaterial.dispose()}reset(){this.previousRepeat=void 0,this.completedUntil=0}snapshot(){let e=t=>{for(let n=t;n;n=n.parent)if(!n.visible)return!1;return!0};return{state:this.state,progress:this.fill.value,floorVisible:this.floor.visible,floodVisible:this.flood.visible,effectiveFloorVisible:e(this.floor),effectiveFloodVisible:e(this.flood)}}};var hc=class{constructor(e,t){this.content=e;this.assets=t}content;assets;root=new gt;models=new Map;level=0;time=-1;lampScales=new Map;labels=[];model(e,t){let n=this.models.get(e);return n||(n=this.assets.instantiate(t),this.models.set(e,n),this.root.add(n.root)),n}dispose(){for(let e of this.models.values())e.dispose();this.models.clear(),this.lampScales.clear(),this.labels.length=0,this.root.removeFromParent()}update(e){if(this.level!==e.level?.id||e.elapsed<this.time){for(let i of this.models.values())i.dispose();this.models.clear(),this.lampScales.clear()}this.level=e.level?.id??0,this.time=e.elapsed,this.labels.length=0;let t=pt(this.content,e),n=e.level?.tasks;if(this.root.visible=!!n,!(!t||!n)){for(let i of t.beacons??[]){let r=this.model("beacon:"+i.id,"generated-beacon");r.root.position.set(i.position.x,0,i.position.z);let o=r.root.getObjectByName("Lamp");this.lampScales.has(i.id)||this.lampScales.set(i.id,o.scale.clone()),o.scale.copy(this.lampScales.get(i.id)).multiplyScalar(.55+.45*n.beacons[i.id]/i.seconds),this.labels.push({id:"beacon:"+i.id,position:i.position,text:i.label+" "+Math.floor(n.beacons[i.id])+"/"+i.seconds+"s"})}for(let i of t.supplies??[]){let r=this.model("supply:"+i.id,"generated-crate"),o=n.supplies[i.id];r.root.visible=o!=="delivered",o==="carried"?r.root.position.set(e.player.position.x,2.65,e.player.position.z):r.root.position.set(i.position.x,0,i.position.z),o==="waiting"&&this.labels.push({id:"supply:"+i.id,position:i.position,text:"Supply crate"})}t.depot&&(this.model("depot","generated-depot").root.position.set(t.depot.x,0,t.depot.z),this.labels.push({id:"depot",position:t.depot,text:n.cargo?"Deliver crate here":"Camp"}));for(let i of t.outposts??[]){let r=n.outposts[i.id],o=this.model("post:"+i.id,"generated-lookout");o.root.position.set(i.position.x,0,i.position.z),o.root.scale.setScalar(.55+.45*r.paid/i.cost),this.labels.push({id:"post:"+i.id,position:i.position,text:r.built?i.label+" ready":i.label+" "+(i.cost-r.paid)+" coins"})}}}};var uc=class{constructor(e){this.content=e;this.renderer=new ql({antialias:!0,alpha:!1,powerPreference:"high-performance"}),this.renderer.outputColorSpace=ut,this.renderer.toneMapping=Sn,this.renderer.setPixelRatio(this.resolution.ratio),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=Za,this.renderer.domElement.setAttribute("aria-label","Mounted hero and woodland defenses"),this.renderer.domElement.tabIndex=0,this.scene.background=new Ae(13162180),this.scene.add(new ao(15002879,1.1));let t=new Xn(16773335,2.1);t.position.set(-25,50,30),t.castShadow=!0,t.shadow.mapSize.set(1024,1024),t.shadow.camera.left=t.shadow.camera.bottom=-28,t.shadow.camera.right=t.shadow.camera.top=28,t.shadow.normalBias=.035,t.shadow.bias=-2e-4,this.scene.add(t),this.camera.quaternion.set(-.35355339059327373,-.35355339059327384,-.14644660940672624,.8535533905932737),this.resize(),window.addEventListener("resize",this.resizeListener)}content;reducedMotion=!1;renderer;camera=new pi(-12.8,12.8,8,-8,.1,600);scene=new jr;assets=new ac;region;hero;rider;inventory;loot;actors=new Map;items=new Map;shotOffsets=new Map;renderedLevel;renderedTime=-1;pads=new Map;padFeedback=new Map;guideArrow;missionView;effects;ray=new ho;ground=new cn(new O(0,1,0),0);vector=new O;origin=new O(1.806,0,-2.668);cameraOffset=new O(-27.794-1.806,43,26.332+2.668);resizeListener=()=>this.resize();disposed=!1;resolution=new tc(devicePixelRatio);async load(){await this.assets.load([...new Set(["generated-world-sunny-glade","generated-world-bubblebrook","generated-world-starfall-grove","generated-guardian","generated-scout","generated-guard","generated-elite","generated-fox","generated-boar","generated-coin","generated-bow","generated-recruit-pad","generated-build-pad","generated-staff-pad","generated-upgrade-pad","generated-barracks-pad","generated-guide-arrow","generated-arrow","generated-crate","generated-beacon","generated-lookout","generated-depot","generated-poof-puff","generated-glint",...this.content.enemies.map(t=>t.asset).filter(t=>!!t)])]),this.effects=new ec(this.content,this.assets.instantiate("generated-poof-puff"),this.assets.instantiate("generated-glint")),this.scene.add(this.effects.root),this.missionView=new hc(this.content,this.assets),this.scene.add(this.missionView.root),this.region=new Ql(this.content,this.assets),this.scene.add(this.region.root);let e=this.assets.instantiate("generated-guardian");if(this.rider=e.root.getObjectByName("Rider"),!this.rider)throw Error("Mounted hero rider hierarchy missing");this.hero={name:"generated-guardian",model:e,motion:"idle",tier:1,cooldown:0,attackTime:0,locomotion:"idle"},e.play("idle"),this.scene.add(e.root),this.inventory=await lc.load(this.assets),this.loot=new nc(this.assets.instantiate("generated-coin"),this.assets.instantiate("generated-bow")),this.scene.add(this.loot.root),this.inventory.root.rotation.y=Math.PI,e.root.add(this.inventory.root);for(let t of this.content.pads){let n=this.assets.instantiate("generated-"+(t.kind==="staff"?"staff-pad":t.kind==="upgrade"?"upgrade-pad":t.kind==="castle"?"barracks-pad":t.kind==="recruit"||t.kind==="finale"?"recruit-pad":"build-pad"));n.root.position.set(t.position.x,.02,t.position.z),this.scene.add(n.root),this.pads.set(t.id,n),this.padFeedback.set(t.id,new cc(n))}this.guideArrow=this.assets.instantiate("generated-guide-arrow"),this.scene.add(this.guideArrow.root)}animate(e,t,n=1,i=0,r=0,o=0){let a=i>e.cooldown+.01;e.cooldown=i,e.attackTime=Math.max(0,e.attackTime-r),a&&(e.attackTime=Math.min(o||1/0,e.model.duration("attack",n)));let c=t==="move"?"move":"idle",l=t==="die"?"die":e.attackTime>0?"attack":t;(e.motion!==l||e.tier!==n||e.locomotion!==c||a)&&(e.model.play(l,n,c,o),e.motion=l,e.tier=n,e.locomotion=c)}render(e,t,n){if(this.disposed)return;if(this.resolution.observe(performance.now(),!0)&&this.renderer.setPixelRatio(this.resolution.ratio),this.renderedLevel!==e.level?.id||e.elapsed<this.renderedTime){this.origin.set(e.player.position.x,0,e.player.position.z);for(let h of this.actors.values())h.model.dispose();for(let h of this.items.values())h.dispose();this.actors.clear(),this.items.clear(),this.shotOffsets.clear();for(let h of this.padFeedback.values())h.reset();this.hero.attackTime=0,this.hero.cooldown=0,this.hero.motion="idle",this.hero.model.play("idle")}this.renderedLevel=e.level?.id,this.renderedTime=e.elapsed,this.origin.lerp(new O(e.player.position.x,0,e.player.position.z),1-Math.exp(-n*7)),this.camera.position.copy(this.origin).add(this.cameraOffset),this.camera.updateMatrixWorld();let i=e.player.position;this.hero.model.root.position.set(i.x,i.y,i.z),this.hero.model.root.rotation.y=e.player.yaw,this.animate(this.hero,e.player.motion,1,e.player.cooldown,n,this.content.rules.playerCooldown),this.rider.rotation.y=0,this.hero.model.update(n,this.hero.attackTime>0?e.player.aimYaw:void 0),this.inventory.update(e.player.coins,e.player.bows,e.level?{coins:3,bows:2}:1/0);let r=new Set;for(let h of e.soldiers){r.add(h.id);let d=this.actor(h.id,["generated-scout","generated-guard","generated-elite"][h.tier-1],h.cooldown),u=h.position;d.model.root.position.set(u.x,u.y,u.z),d.model.root.rotation.y=h.yaw,this.animate(d,h.motion,h.tier,h.cooldown,n,this.content.rules.playerCooldown),d.model.update(n)}for(let h of e.enemies){r.add(h.id);let d=this.content.enemies.find(p=>p.id===h.definition),u=this.actor(h.id,d.asset??(d.model==="boss"?"generated-boar":"generated-fox")),f=h.position;u.model.root.position.set(f.x,f.y,f.z),u.model.root.scale.setScalar(d.scale),u.model.root.rotation.y=h.yaw,u.model.root.visible=h.hp>0||h.deathTime<.4,this.animate(u,h.motion,1,0,n),u.model.update(n),h.hp<=0&&(u.model.root.position.y=-Math.max(0,h.deathTime-.55)*2)}for(let[h,d]of this.actors)r.has(h)||(d.model.dispose(),this.actors.delete(h));let o=new Set,a=[0,0],c={coin:[],bow:[]};for(let h of e.loot){if(h.kind==="coin"&&h.table!==null&&h.age>1.5&&h.flight===null&&(a[h.table]=(a[h.table]??0)+1,a[h.table]>this.content.rules.tableDisplay))continue;let d={...h.position,yaw:h.kind==="coin"?e.elapsed*1.6:0};if(h.kind==="bow"&&h.flight===null&&h.age<.75){let u=h.age/.75,f=1-u,p=Ti.forge;d.x=p.x*f+h.position.x*u,d.y=f*f*p.y+2*f*u*(Math.max(p.y,h.position.y)+6)+u*u*h.position.y,d.z=p.z*f+h.position.z*u}c[h.kind].push(d)}this.loot.update("coin",c.coin,this.camera),this.loot.update("bow",c.bow,this.camera);for(let h of e.shots){o.add(h.id);let d=this.item(h.id,"arrow"),u=e.enemies.find(m=>m.id===h.target),f=h.origin??h.position,p=this.shotOffsets.get(h.id);if(!p){let m=h.guardian?void 0:e.soldiers.filter(w=>Ie(w.position,f)<1).sort((w,E)=>Ie(w.position,f)-Ie(E.position,f))[0],S=(h.origin?h.guardian?this.hero.model:m?this.actors.get(m.id)?.model:void 0:void 0)?.root.getObjectByName("ArrowSocket"),M=h.guardian?e.player.position.y:m?.position.y;p=S&&M!==void 0?S.getWorldPosition(new O).sub(new O(f.x,M+1.35,f.z)):new O,this.shotOffsets.set(h.id,p)}let v=u?1-Math.min(1,Ie(f,h.position)/Math.max(.01,Ie(f,u.position))):0;d.root.position.set(h.position.x,h.position.y,h.position.z).addScaledVector(p,v),u&&d.root.lookAt(u.position.x,u.position.y+1.1,u.position.z)}let l=new Set(e.shots.map(h=>h.id));for(let h of this.shotOffsets.keys())l.has(h)||this.shotOffsets.delete(h);for(let[h,d]of this.items)o.has(h)||(d.dispose(),this.items.delete(h));this.region.update(e,n,this.reducedMotion),this.scene.background.setHex(e.level&&e.level.id>20?13028832:e.level&&e.level.id>10?12050653:12640201),this.missionView.update(e),this.effects.update(e,n,this.camera,this.reducedMotion);for(let h of this.content.pads){let d=this.padFeedback.get(h.id).update(Ld(this.content,e,h),e.elapsed);this.pads.get(h.id).root.visible=d&&e.finaleTime<0&&!["victory","defeat"].includes(e.phase)}this.guideArrow.root.visible=!!t.target&&e.phase!=="victory"&&e.phase!=="defeat",t.target&&this.guideArrow.root.position.set(t.target.x,2.5+(this.reducedMotion?0:Math.sin(e.elapsed*4)*.25),t.target.z),this.renderer.render(this.scene,this.camera)}dispose(){if(!this.disposed){this.disposed=!0,window.removeEventListener("resize",this.resizeListener);for(let e of this.actors.values())e.model.dispose();this.actors.clear();for(let e of this.items.values())e.dispose();this.items.clear(),this.shotOffsets.clear();for(let e of this.padFeedback.values())e.dispose();this.padFeedback.clear();for(let e of this.pads.values())e.dispose();this.pads.clear(),this.inventory?.dispose(),this.loot?.dispose(),this.hero?.model.dispose(),this.guideArrow?.dispose(),this.missionView?.dispose(),this.region?.dispose(),this.effects?.dispose(),this.scene.traverse(e=>{e instanceof Xn&&e.shadow.dispose()}),this.scene.clear(),this.assets.dispose(),this.renderer.dispose(),this.renderer.forceContextLoss(),this.renderer.domElement.remove()}}actor(e,t,n=0){let i=this.actors.get(e);if(i&&i.name!==t&&(i.model.dispose(),this.actors.delete(e),i=void 0),!i){let r=this.assets.instantiate(t);r.play("idle"),r.root.traverse(o=>{let a=o;a.isMesh&&(a.castShadow=!0)}),i={name:t,model:r,motion:"idle",tier:1,cooldown:n,attackTime:0,locomotion:"idle"},this.actors.set(e,i),this.scene.add(r.root)}return i}item(e,t){let n=this.items.get(e);return n||(n=this.assets.instantiate("generated-"+t),this.items.set(e,n),this.scene.add(n.root)),n}animationSnapshot(){let e=(i,r=1)=>(i.updateWorldMatrix(!0,!1),new O(0,0,r).transformDirection(i.matrixWorld).toArray()),t=this.rider.getObjectByName("UpperBody"),n=e(t);return{hero:{name:this.hero.name,...this.hero.model.animationSnapshot(),forward:e(this.hero.model.root),riderForward:e(this.rider),riderLocalYaw:this.rider.rotation.y,bowForward:n,mode:this.hero.motion},actors:[...this.actors].map(([i,r])=>({id:i,name:r.name,mode:r.motion,tier:r.tier,forward:e(r.model.root),...r.model.animationSnapshot()})),scenery:this.region.snapshot()}}feedbackSnapshot(){return{resolution:this.resolution.snapshot(),loot:this.loot.snapshot(),missionLabels:structuredClone(this.missionView.labels),effects:this.effects.snapshot(),reducedMotion:this.reducedMotion,guideHeight:this.guideArrow.root.position.y,inventory:this.inventory.counts(),padFill:Object.fromEntries([...this.padFeedback].map(([e,t])=>[e,t.progress()])),padFeedback:Object.fromEntries([...this.padFeedback].map(([e,t])=>[e,t.snapshot()]))}}missionLabels(){return this.missionView.labels}actorTop(e){let t=this.actors.get(e);return t?t.model.root.position.y+this.assets.top(t.name)*t.model.root.scale.y+.3:2.5}project(e,t=0){this.vector.set(e.x,t,e.z).project(this.camera);let n=this.renderer.domElement.getBoundingClientRect(),i=n.left+(this.vector.x+1)*n.width/2,r=n.top+(1-this.vector.y)*n.height/2;return{x:i,y:r,visible:this.vector.z>=-1&&this.vector.z<=1&&i>=n.left+24&&i<=n.right-24&&r>=n.top+24&&r<=n.bottom-24}}groundPoint(e,t){let n=this.renderer.domElement.getBoundingClientRect();this.ray.setFromCamera(new Be((e-n.left)/n.width*2-1,-(t-n.top)/n.height*2+1),this.camera);let i=this.ray.ray.intersectPlane(this.ground,this.vector);return i?{x:i.x,z:i.z}:null}resize(){let e=innerWidth,t=innerHeight,n=e/t,i=n<1?14:8,r=To(n);this.cameraOffset.set(r.x,r.y,r.z),this.camera.left=-i*n,this.camera.right=i*n,this.camera.top=i,this.camera.bottom=-i,this.camera.updateProjectionMatrix(),this.renderer.setSize(e,t)}};var dc=class{constructor(e,t,n,i=(r,o)=>o){this.canvas=e;this.ground=t;this.interact=n;this.waypoint=i;e.addEventListener("pointerdown",o=>{!this.enabled||this.pointer!==null||o.button!==0||(e.setPointerCapture(o.pointerId),this.pointer=o.pointerId,this.start={x:o.clientX,y:o.clientY},this.drag={x:0,y:0},this.tapEligible=this.keys.size===0,this.excursion=0,this.onlyTaps||(this.target=null),Object.assign(this.visual,{visible:!this.onlyTaps,x:o.clientX,y:o.clientY,dx:0,dy:0}),this.interact())}),e.addEventListener("pointermove",o=>{if(o.pointerId!==this.pointer||(this.trackExcursion(o.clientX,o.clientY),this.onlyTaps))return;this.drag={x:o.clientX-this.start.x,y:o.clientY-this.start.y};let a=Math.hypot(this.drag.x,this.drag.y),c=Math.min(1,48/Math.max(1,a));this.visual.dx=this.drag.x*c,this.visual.dy=this.drag.y*c}),e.addEventListener("pointerup",o=>{if(o.pointerId===this.pointer){if(!this.canvas.hasPointerCapture(o.pointerId)){this.cancelPointer();return}if(this.trackExcursion(o.clientX,o.clientY),this.tapEligible&&this.keys.size===0&&this.excursion<8){let a=this.ground(o.clientX,o.clientY);(a||!this.onlyTaps)&&(this.target=a)}this.release()}});let r=o=>{o.pointerId===this.pointer&&this.cancelPointer()};e.addEventListener("pointercancel",r),e.addEventListener("lostpointercapture",r),window.addEventListener("keydown",o=>{this.enabled&&["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","w","a","s","d","W","A","S","D"].includes(o.key)&&(o.preventDefault(),this.enabled&&(this.keys.add(o.key.toLowerCase()),this.target=null,this.tapEligible=!1,this.interact()))}),window.addEventListener("keyup",o=>this.keys.delete(o.key.toLowerCase())),window.addEventListener("blur",()=>this.clear())}canvas;ground;interact;waypoint;pointer=null;onlyTaps=!1;tapEligible=!1;excursion=0;start={x:0,y:0};drag={x:0,y:0};keys=new Set;target=null;enabled=!0;visual={visible:!1,tapOnly:!1,x:0,y:0,dx:0,dy:0};get tapOnly(){return this.onlyTaps}setTapOnly(e){e!==this.onlyTaps&&(this.clear(),this.onlyTaps=e,this.visual.tapOnly=e)}trackExcursion(e,t){this.excursion=Math.max(this.excursion,Math.hypot(e-this.start.x,t-this.start.y)),this.excursion>=8&&(this.tapEligible=!1)}cancelPointer(){this.release(),this.target=null}clear(){this.release(),this.target=null,this.keys.clear()}release(){let e=this.pointer;this.pointer=null,this.tapEligible=!1,this.excursion=0,this.drag={x:0,y:0},Object.assign(this.visual,{visible:!1,dx:0,dy:0}),e!==null&&this.canvas.hasPointerCapture(e)&&this.canvas.releasePointerCapture(e)}direction(e){if(!this.enabled)return{x:0,z:0};if(this.pointer!==null&&!this.canvas.hasPointerCapture(this.pointer)&&this.cancelPointer(),this.target){let r=this.waypoint(e,this.target),o=r.x-e.x,a=r.z-e.z,c=Math.hypot(o,a);return c<.12?(Math.hypot(this.target.x-e.x,this.target.z-e.z)<.3&&(this.target=null),{x:0,z:0}):{x:o/c*Math.min(1,c*3),z:a/c*Math.min(1,c*3)}}let t=this.keys.size?Number(this.keys.has("d")||this.keys.has("arrowright"))-Number(this.keys.has("a")||this.keys.has("arrowleft")):this.onlyTaps?0:this.drag.x/48,n=this.keys.size?Number(this.keys.has("s")||this.keys.has("arrowdown"))-Number(this.keys.has("w")||this.keys.has("arrowup")):this.onlyTaps?0:this.drag.y/48,i=Math.max(1,Math.hypot(t,n));return{x:(t-n)/Math.SQRT2/i,z:(t+n)/Math.SQRT2/i}}};var fc=class{constructor(e,t){this.container=e;this.content=t;this.safeArea.className="hud-safe-area",this.safeArea.setAttribute("aria-hidden","true"),e.append(this.safeArea)}container;content;views=new Map;safeArea=document.createElement("div");view(e,t){let n=this.views.get(e);if(!n){let i=document.createElement("div"),r=document.createElement("div"),o=document.createElement("div"),a=document.createElement("span");i.className="unit-health hud-surface",i.dataset.healthId=e,o.className="health-ink",r.className="unit-health-crop",r.append(o),i.append(r,a),this.container.append(i),n={root:i,crop:r,label:a,previous:t,visibleUntil:0},this.views.set(e,n)}return n}update(e,t){let n=new Set,i=this.safeArea.getBoundingClientRect(),r=(o,a,c,l,h,d)=>{n.add(o);let u=this.view(o,c);a!==u.previous&&(u.previous=a,u.visibleUntil=e.elapsed+3);let f=t.project(l,h);u.root.hidden=!f.visible||f.x<i.left+32||f.x>i.right-32||f.y<i.top+86||f.y>i.bottom-60||a<=0||!d&&e.elapsed>=u.visibleUntil||e.phase==="victory"||e.phase==="defeat",u.root.style.left=f.x+"px",u.root.style.top=f.y+"px",u.crop.style.width=Math.max(0,Math.min(1,a/c))*87.1+"%",u.label.textContent=Math.ceil(a)+" / "+c,u.root.setAttribute("aria-label",o.startsWith("enemy")?"Enemy health "+u.label.textContent:"Gate health "+u.label.textContent)};for(let o of e.enemies){let a=this.content.enemies.find(l=>l.id===o.definition),c=Math.round(a.hp*(pt(this.content,e)?.enemyHealth??1));r("enemy-"+o.id,o.hp,c,o.position,t.actorTop(o.id),!1)}e.gates.forEach((o,a)=>{o.active&&r("gate-"+a,o.hp,this.content.gates[a].maxHp,this.content.gates[a].position,2.35,o.hitTime>0)});for(let[o,a]of this.views)n.has(o)||(a.root.remove(),this.views.delete(o))}};var bm={warning:120,task:115,cost:110,health:90,role:20},Eo=3,_m=(s,e)=>s.left<e.right+Eo&&s.right>e.left-Eo&&s.top<e.bottom+Eo&&s.bottom>e.top-Eo;function Jb(s,e,t){let n=[...t],i=new Map,r=new Map,o=[...s].sort((a,c)=>bm[c.kind]-bm[a.kind]||a.id.localeCompare(c.id));for(let a of o){let c={id:a.id,x:a.x,y:a.y,visible:!1};if(i.set(a.id,c),![a.x,a.y,a.width,a.height].every(Number.isFinite)||a.width<=0||a.height<=0||a.width+8>e.right-e.left||a.height+8>e.bottom-e.top||a.kind==="role"&&a.group&&(r.get(a.group)??0)>=2)continue;let l=Math.max(e.left+a.width/2+4,Math.min(e.right-a.width/2-4,a.x)),h=Math.max(16,a.height+2*Eo),d=a.kind==="role"?[0,-h,-h*2,-44]:[0,-h,h,-h*2,h*2,-h*3,h*3,-64,64];(a.kind==="task"||a.kind==="warning")&&d.push(-16,16,-32,32,-48,48);for(let u of d){let f=Math.max(e.top+a.height/2+4,Math.min(e.bottom-a.height/2-4,a.y+u));if(Math.hypot(l-a.x,f-a.y)>(a.kind==="role"?44:64))continue;let p={left:l-a.width/2,right:l+a.width/2,top:f-a.height/2,bottom:f+a.height/2};if(!(n.some(v=>_m(p,v))||a.avoid?.some(v=>_m(p,v)))){Object.assign(c,{x:l,y:f,visible:!0}),n.push(p),a.kind==="role"&&a.group&&r.set(a.group,(r.get(a.group)??0)+1);break}}}return s.map(a=>i.get(a.id))}var pc=class{constructor(e){this.root=e}root;update(e=[]){let t=this.root.querySelector(".hud-safe-area").getBoundingClientRect(),n=this.root.getBoundingClientRect(),i=[];for(let c of this.root.querySelectorAll(".pause-button,.mission,.wallet,.health,.followers,.guide")){if(c.hidden)continue;let l=c.getBoundingClientRect();l.width&&l.height&&i.push(l)}let r=[...this.root.querySelectorAll(".cost-marker,.unit-health,.task-marker")].filter(c=>!c.hidden);for(let c of r)c.classList.contains("task-marker")&&(c.style.width="max-content");let o=r.map((c,l)=>{let h=c.getBoundingClientRect(),d=c.dataset.labelKind,u=c.classList.contains("cost-marker")?"cost":c.classList.contains("unit-health")?"health":d==="role"||d==="warning"?d:"task",f=u==="task"||u==="cost"?e.slice(0,1):e;return{id:c.dataset.labelId??c.dataset.healthId??u+":"+l,kind:u,x:h.left+h.width/2,y:h.top+h.height/2,width:h.width,height:h.height,group:c.dataset.labelGroup,avoid:f}}),a=Jb(o,t,i);for(let[c,l]of a.entries()){let h=r[c];h.hidden=!l.visible,h.style.left=l.x-n.left+"px",h.style.top=l.y-n.top+"px"}return a}};function mc(s){let e=document.createElement("img"),t=s==="joystick-base"?"hud-well-v1":s==="joystick-thumb"?"hud-pearl-v1":"glossy-button-v1";return e.src="./assets/images/generated/"+t+".png",e.alt="",e.draggable=!1,e}function vi(s,e){let t=document.createElement("button");t.type="button",t.append(mc("button"));let n=document.createElement("span");return n.textContent=s,t.append(n),t.addEventListener("click",e),t}var gc=class{constructor(e,t,n=!1){this.content=e;this.callbacks=t;this.externalMenus=n;this.unitHealth=new fc(this.root,e),this.worldLabels=new pc(this.root),this.root.className="game-ui",this.mission.className="mission hud-surface",this.mission.append(this.missionText),this.mission.setAttribute("aria-live","polite"),this.mission.hidden=!e.levels,this.root.append(this.mission);let i=document.createElement("div");i.className="wallet hud-surface";let r=document.createElement("small");r.textContent="Coins",i.append(r,this.coins),this.root.append(i);let o=document.createElement("div");o.className="followers hud-surface",o.append(this.followers),this.root.append(o);let a=document.createElement("div");a.className="health hud-surface";let c=document.createElement("div");c.className="health-crop",this.healthFill.className="health-ink",c.append(this.healthFill),a.append(c,this.health),this.root.append(a);let l=document.createElement("div");l.className="guide",l.setAttribute("aria-live","polite"),l.append(this.guideText),this.root.append(l),this.pauseButton=vi("Pause",()=>{this.callbacks.pause(),this.externalMenus||this.showPause()}),this.pauseButton.className="pause-button",this.pauseButton.title="Pause and mission details",this.root.append(this.pauseButton),this.status.className="status",this.status.setAttribute("role","status"),this.root.append(this.status),this.modal.className="modal",this.modal.hidden=!0;let h=document.createElement("img");h.src="./assets/images/generated/menu-panel-v1.png",h.alt="",h.className="modal-backdrop";let d=this.heading;d.className="modal-heading",d.append(this.headingImage,this.title),this.actions.className="modal-actions",this.modal.append(h,d,this.subtitle,this.actions),this.modal.setAttribute("role","dialog"),this.modal.setAttribute("aria-modal","true"),this.root.append(this.modal),this.joystick.className="joystick",this.joystick.hidden=!0,this.joystick.append(mc("joystick-base"),this.thumb),this.root.append(this.joystick);for(let u of e.pads){let f=document.createElement("span");f.className="cost-marker",f.dataset.pad=u.id,this.root.append(f),this.markers.set(u.id,f)}}content;callbacks;externalMenus;unitHealth;worldLabels;root=document.createElement("div");coins=document.createElement("span");followers=document.createElement("span");health=document.createElement("span");guideText=document.createElement("span");lessonHint="";mission=document.createElement("div");missionText=document.createElement("span");status=document.createElement("p");modal=document.createElement("section");title=document.createElement("h1");heading=document.createElement("div");headingImage=mc("button");subtitle=document.createElement("p");actions=document.createElement("div");markers=new Map;taskMarkers=new Map;joystick=document.createElement("div");thumb=mc("joystick-thumb");pauseButton;healthFill=document.createElement("div");phase="";currentLevelId=0;missionDetails="";paused=!1;warn(e){this.status.textContent=e??""}showPause(){this.paused=!0,this.root.dataset.overlay="true",this.modal.hidden=!1,this.heading.classList.remove("result-heading"),this.headingImage.src="./assets/images/generated/glossy-button-v1.png",this.headingImage.alt="",this.title.hidden=!1,this.title.textContent="Paused",this.subtitle.textContent=this.missionDetails||"Your progress is saved on this browser.",this.actions.replaceChildren(vi("Continue",()=>this.closePause()),vi("Music",()=>this.callbacks.mute()),vi("Fullscreen",()=>this.callbacks.fullscreen()),vi(this.currentLevelId?"Retry level":"Start over",()=>this.confirmRestart())),this.actions.querySelector("button")?.focus()}confirmRestart(){this.title.textContent=this.currentLevelId?"Retry level "+this.currentLevelId+"?":"Start over?",this.subtitle.textContent=this.currentLevelId?"This resets this mission. Completed levels remain unlocked.":"This resets the current campaign.",this.actions.replaceChildren(vi("Keep playing",()=>this.closePause()),vi("Reset progress",()=>{this.callbacks.restart(),this.closePause()}))}closePause(){this.modal.hidden=!0,this.root.dataset.overlay="false",this.paused=!1,this.phase="",this.callbacks.resume(),this.pauseButton.focus()}setMuted(e){let t=Array.from(this.actions.querySelectorAll("button")).find(n=>n.textContent?.startsWith("Music"));t&&(t.querySelector("span").textContent=e?"Music: off":"Music: on",t.setAttribute("aria-pressed",String(e)))}update(e,t,n,i){let r=pt(this.content,e);if(this.currentLevelId=r?.id??0,r){let p=r.objectives.map(v=>{let{value:m,target:g}=wr(e,v);if(v.kind==="pad"){let S=this.content.pads.find(M=>M.id===v.pad);S.kind==="recruit"&&(m=(S.counts??[]).slice(0,m).reduce((M,w)=>M+w,0),g=(S.counts??[]).slice(0,v.count).reduce((M,w)=>M+w,0))}return v.label+": "+Math.min(m,g)+"/"+g});this.missionText.textContent=(e.challenge?e.challenge.kind==="daily"?"Daily run":"Contract":"Level "+r.id+"/"+this.content.levels.length)+`
`+(e.level.wave?"Wave "+e.level.wave+"/"+r.waves.length:"Preparing"),this.missionDetails="Level "+r.id+" \xB7 "+r.title+`
`+e.kills+" defeated"+(e.level.summoned??0?" \xB7 "+e.level.summoned+" called":"/"+Go(r))+" \xB7 "+e.enemies.filter(v=>v.hp>0).length+` threats active
`+p.join(`
`)}this.unitHealth.update(e,n),this.coins.textContent=String(e.player.coins),this.coins.style.fontSize="18px",this.coins.setAttribute("aria-label",e.player.coins+" coins"),this.followers.textContent="Guards "+e.soldiers.filter(p=>!p.tower).length+" \xB7 Bows "+e.player.bows,this.health.textContent="Barracks "+Math.ceil(e.castleHp/this.content.rules.castleHp*100)+"%",this.healthFill.parentElement.style.width=e.castleHp/this.content.rules.castleHp*87.1+"%";let o=e.started?t.pad?"Ride onto: "+this.content.pads.find(p=>p.id===t.pad).label:t.text.startsWith("Collect coins")?"Collect coins":t.text.startsWith("Collect bows")?"Collect bows":"":i.tapOnly?"Tap a place to ride \xB7 Follow the arrow":"Drag or tap to ride \xB7 Follow the arrow";e.started&&/^(Recover|Deliver|Hold|Rebuild|Clear creatures)/.test(t.text)&&(o=t.text),e.started&&t.text.startsWith("Defeat the invaders.")&&(o="Defeat the invaders"),e.started&&t.text.startsWith("Next wave in ")&&(o=t.text.replace(". Hold your defenses."," \xB7 Hold defenses"));let a=hm(this.content,e);if(o=a??o,e.level&&t.target){let p=n.project(t.target),v=74,m=innerHeight-40,g=p.x<24?"left":p.x>innerWidth-24?"right":"",M=[p.y<v?"up":p.y>m?"down":"",g].filter(Boolean);M.length&&o&&e.started&&(o+=" \xB7 "+M.join(" "))}let c=!e.started&&(this.lessonHint==="Tilly: "+Vt.ride.hint||this.lessonHint==="Tilly: Tap a place to ride toward the arrow."),l=this.lessonHint&&!a&&!c?this.lessonHint:"";this.guideText.textContent=[o,l].filter(Boolean).join(`
`),this.guideText.style.whiteSpace="pre-line",this.guideText.parentElement.hidden=!o&&!l,this.pauseButton.disabled=e.phase==="victory"||e.phase==="defeat";for(let p of this.content.pads){let v=this.markers.get(p.id),m=e.pads[p.id],g=n.project(p.position,.15);v.hidden=!kn(this.content,e,p)||!g.visible||e.finaleTime>=0||e.phase==="victory"||e.phase==="defeat",v.style.left=g.x+"px",v.style.top=g.y+12+"px",v.textContent=p.kind==="staff"||p.kind==="upgrade"?m.repeat+"/4":String(p.costs[m.repeat]-m.paid),v.setAttribute("aria-label",p.label+": "+v.textContent),v.dataset.labelId="pad:"+p.id}let h=[...n.missionLabels()],d={runner:"Runner",shield:"Shield",support:"Healer",boar:"Bramble Boar",tortoise:"Bubble Tortoise",stag:"Lantern Stag"};for(let p of e.enemies){let v=this.content.enemies.find(m=>m.id===p.definition);p.hp>0&&v.behavior&&v.behavior!=="runner"&&h.push({id:"enemy-role:"+p.id,position:p.position,text:d[v.behavior]+(p.special?.phase==="warning"?" \xB7 !":"")})}let u=new Set;for(let p of h){u.add(p.id);let v=this.taskMarkers.get(p.id);v||(v=document.createElement("span"),v.className="task-marker hud-surface",this.taskMarkers.set(p.id,v),this.root.append(v));let m=p.id.startsWith("enemy-role:")?e.enemies.find(M=>"enemy-role:"+M.id===p.id):void 0,g=m?this.content.enemies.find(M=>M.id===m.definition):void 0,S=n.project(p.position,m?n.actorTop(m.id)+.5:2.2);v.hidden=!S.visible||e.phase==="victory"||e.phase==="defeat",v.textContent=p.text,v.dataset.labelId=p.id,v.dataset.labelKind=m?m.special?.phase==="warning"?"warning":"role":"task",g?.behavior&&(v.dataset.labelGroup=g.behavior),v.style.left=S.x+"px",v.style.top=S.y+"px"}for(let[p,v]of this.taskMarkers)u.has(p)||(v.remove(),this.taskMarkers.delete(p));let f=(p,v)=>{let m=n.project(p,.1),g=n.project(p,v);return{left:m.x-17,right:m.x+17,top:g.y,bottom:m.y}};if(this.worldLabels.update([f(e.player.position,n.assets.top("generated-guardian")),...e.enemies.filter(p=>p.hp>0).map(p=>f(p.position,n.actorTop(p.id)-.3))]),this.joystick.hidden=!i.visible,this.joystick.style.left=i.x+"px",this.joystick.style.top=i.y+"px",this.thumb.style.transform="translate(calc(-50% + "+i.dx+"px),calc(-50% + "+i.dy+"px))",!this.externalMenus&&!this.paused&&(e.phase==="victory"||e.phase==="defeat")&&this.phase!==e.phase){this.phase=e.phase,this.modal.hidden=!1,this.root.dataset.overlay="true",this.heading.classList.add("result-heading"),this.headingImage.src="./assets/images/generated/glossy-button-v1.png",this.headingImage.alt="",this.title.hidden=!1,this.heading.animate([{transform:"scale(.8)",opacity:0},{transform:"scale(1.04)",opacity:1},{transform:"scale(1)",opacity:1}],{duration:450,easing:"ease-out"}),this.title.textContent=e.phase==="victory"?"Woodland secured":"Barracks lost",this.subtitle.textContent=(r?e.phase==="defeat"?"Level "+r.id+" failed. ":r.id===this.content.levels.length?"Campaign complete! ":"Level "+r.id+" complete. ":"")+e.kills+" enemies defeated. "+e.spent+" coins invested.";let p=vi(e.phase==="victory"?r?"Replay level":"Play again":"Try again",()=>{this.callbacks.restart(),this.closePause()});r&&e.phase==="victory"?this.actions.replaceChildren(vi(r.id<this.content.levels.length?"Next level":"Replay campaign",()=>{r.id<this.content.levels.length?this.callbacks.next():this.callbacks.replayCampaign(),this.closePause()}),p):this.actions.replaceChildren(p)}}};var yc=["home","sunny-glade","bubblebrook","starfall-grove","finale"],vc=["ui","coin","shot","build","recruit","hurt","win","lose","boss","error"],xc={ui:.08,coin:.14,shot:.14,build:.4,recruit:.4,hurt:.5,win:1,lose:1,boss:3,error:.5},fs=s=>"./assets/audio/generated/"+s+"-v1.wav",bc=3,Sm={shot:0,coin:0,ui:1,recruit:1,build:1,hurt:2,boss:3,win:4,lose:4,error:4};function _c(s,e){let t,n=1/0;for(let[i,r]of s){let o=Sm[r];o<=Sm[e]&&o<n&&(t=i,n=o)}return t}var Sc=class{music;pool=new Map;primed=new WeakSet;priming=new WeakSet;activeVoices=new Map;voiceVersion=new WeakMap;offsets=new Map;ready=new Set;failed=new Set;lastCue=new Map;played={};scene="home";musicMuted=!1;effectsMuted=!1;active=!0;unlocked=!1;musicStarting=!1;musicVersion=0;musicStarts=0;transitions=0;suppressed=0;priorityDrops=0;voiceReplacements=0;retries=0;armMusicEnd(e,t){e.onended=()=>{this.music!==e||t!==this.musicVersion||!this.unlocked||!this.active||document.hidden||this.musicMuted||this.musicStarting||!this.matchesScene()||!e.ended||e.error||this.failed.has(this.scene)||(e.currentTime=0,this.syncMusic())}}matchesScene(){return!!this.music?.currentSrc.split("?")[0]?.endsWith(this.scene+"-v1.wav")}unlock(){if(this.unlocked=!0,this.music||(this.music=new Audio(fs(this.scene)),this.music.loop=!1,this.music.preload="auto",this.music.volume=.405,this.music.onloadeddata=()=>{this.matchesScene()&&(this.ready.add(this.scene),this.failed.delete(this.scene))},this.music.onloadedmetadata=()=>{if(this.music&&this.matchesScene()){let e=(this.offsets.get(this.scene)??0)%(this.music.duration||1);this.music.currentTime!==e&&(this.music.currentTime=e)}},this.music.onerror=()=>{this.failed.add(this.scene),this.musicStarting=!1},this.armMusicEnd(this.music,this.musicVersion)),!(!this.active||document.hidden)){for(let e of vc){let t=this.pool.get(e);if(!t){t=Array.from({length:3},()=>new Audio(fs(e))),this.pool.set(e,t);for(let n of t)n.preload="auto",n.onerror=()=>{this.failed.add(e),this.releaseEffect(n)}}for(let n of t)!this.primed.has(n)&&!this.priming.has(n)&&(this.priming.add(n),n.muted=!0,n.error&&n.load(),n.play().then(()=>{n.pause(),n.currentTime=0,n.muted=!1,n.volume=.36,this.primed.add(n),this.ready.add(e),this.failed.delete(e)}).catch(()=>{n.error&&this.failed.add(e)}).finally(()=>this.priming.delete(n)))}this.syncMusic()}}syncMusic(){let e=this.music;if(!e||!this.unlocked||!this.active||document.hidden||this.musicMuted||this.musicStarting||!e.paused&&!e.error&&!this.failed.has(this.scene))return;(e.error||this.failed.has(this.scene))&&(e.src=fs(this.scene)+"?retry="+ ++this.retries,e.load());let t=this.musicVersion;this.musicStarting=!0,e.play().then(()=>{if(t===this.musicVersion){if(this.musicStarting=!1,!this.active||document.hidden||this.musicMuted){e.pause();return}this.musicStarts++}}).catch(()=>{t===this.musicVersion&&(this.musicStarting=!1,e.error&&this.failed.add(this.scene))})}select(e){e!==this.scene&&(this.music&&(this.offsets.set(this.scene,this.music.currentTime||0),this.music.pause()),this.musicVersion++,this.musicStarting=!1,this.scene=e,this.transitions++,this.music&&(this.armMusicEnd(this.music,this.musicVersion),this.music.src=fs(e),this.music.load())),this.syncMusic()}play(e){let t=performance.now()/1e3;if(!this.active||document.hidden||this.effectsMuted||!this.unlocked||t-(this.lastCue.get(e)??-1/0)<xc[e]){this.suppressed++;return}let n=(this.pool.get(e)??[]).filter(c=>this.primed.has(c)&&!this.priming.has(c)),i=n.find(c=>!this.activeVoices.has(c)),r;if(this.activeVoices.size>=bc&&(r=_c(this.activeVoices,e),!r)){this.suppressed++,this.priorityDrops++;return}if(!i&&r&&n.includes(r)&&(i=r),!i){this.suppressed++;return}r&&(this.releaseEffect(r),this.voiceReplacements++),i.pause(),i.currentTime=0,i.volume=.36,i.muted=!1;let o=(this.voiceVersion.get(i)??0)+1;this.voiceVersion.set(i,o),this.activeVoices.set(i,e),this.lastCue.set(e,t),i.onended=()=>{this.voiceVersion.get(a)===o&&this.releaseEffect(a,!1)};let a=i;i.play().then(()=>{if(this.voiceVersion.get(a)===o){if(!this.activeVoices.has(a)||this.effectsMuted||!this.active||document.hidden){this.releaseEffect(a);return}this.played[e]=(this.played[e]??0)+1}}).catch(()=>{this.voiceVersion.get(a)===o&&this.releaseEffect(a)})}setMuted(e){this.musicMuted=e,e?this.music?.pause():this.syncMusic()}setEffectsMuted(e){this.effectsMuted=e,e&&this.stopEffects()}releaseEffect(e,t=!0){this.activeVoices.delete(e)&&(this.voiceVersion.set(e,(this.voiceVersion.get(e)??0)+1),e.onended=null,t&&e.pause())}stopEffects(){for(let e of[...this.activeVoices.keys()])this.releaseEffect(e)}pause(){this.active=!1,this.music?.pause(),this.stopEffects()}resume(){this.active=!0,this.syncMusic()}snapshot(){let e=!!this.music&&!this.music.paused&&!this.music.ended&&this.music.readyState>=2&&this.matchesScene();return{backend:"media-audio",state:this.unlocked?this.active?"running":"paused":"locked",active:this.active,scene:this.scene,musicScene:e?this.scene:null,musicMuted:this.musicMuted,effectsMuted:this.effectsMuted,musicOffset:this.music?.currentTime??0,activeEffects:this.activeVoices.size,activeCues:[...this.activeVoices.values()],priorityDrops:this.priorityDrops,voiceReplacements:this.voiceReplacements,retiringMusic:0,decoded:[],ready:[...this.ready].sort(),failed:[...this.failed].sort(),played:{...this.played},suppressed:this.suppressed,musicStarts:this.musicStarts,transitions:this.transitions,peak:null}}};var wc=class{context;media;musicGain;effectsGain;meter;buffers=new Map;musicUse=new Map;musicSequence=0;loading=new Map;failed=new Set;music;retiring=new Set;voices=new Map;lastCue=new Map;played={};scene="home";offset=0;offsets=new Map;active=!0;musicMuted=!1;effectsMuted=!1;suppressed=0;priorityDrops=0;voiceReplacements=0;musicStarts=0;transitions=0;unlocks=0;constructor(e=!1){}unlock(){if(this.media){this.media.unlock();return}if(!this.context)try{let e=window.AudioContext??window.webkitAudioContext;if(!e)throw Error("Web Audio is unavailable");let t=this.context=new e;this.musicGain=t.createGain(),this.musicGain.gain.value=.45,this.effectsGain=t.createGain(),this.effectsGain.gain.value=.4;let n=t.createGain();n.gain.value=.9,this.meter=t.createAnalyser(),this.meter.fftSize=512,this.musicGain.connect(n),this.effectsGain.connect(n),n.connect(this.meter),this.meter.connect(t.destination)}catch{this.media=new Sc,this.media.select(this.scene),this.media.setMuted(this.musicMuted),this.media.setEffectsMuted(this.effectsMuted),this.active||this.media.pause(),this.media.unlock();return}if(this.unlocks++,!(!this.active||document.hidden)){this.context.resume().then(()=>this.syncMusic()).catch(()=>{});for(let e of vc)this.load(e).catch(()=>{})}}trimMusicCache(){let e=[...this.buffers.keys()].filter(t=>yc.includes(t));for(;e.length>2;){let n=e.filter(i=>i!==this.scene&&i!==this.music?.scene).sort((i,r)=>(this.musicUse.get(i)??0)-(this.musicUse.get(r)??0))[0];if(!n)break;this.buffers.delete(n),e.splice(e.indexOf(n),1)}}load(e){yc.includes(e)&&this.musicUse.set(e,++this.musicSequence);let t=this.buffers.get(e);if(t)return Promise.resolve(t);let n=this.loading.get(e);if(n)return n;let i=this.context;if(!i)return Promise.reject(Error("Audio waits for a gesture"));let r=fetch(fs(e)).then(async o=>{if(!o.ok)throw Error("Local sound could not load");let a=await i.decodeAudioData(await o.arrayBuffer());return this.buffers.set(e,a),this.trimMusicCache(),this.failed.delete(e),a}).catch(o=>{throw this.failed.add(e),o}).finally(()=>{this.loading.delete(e)});return this.loading.set(e,r),r}select(e){if(this.media){this.scene=e,this.media.select(e);return}if(e!==this.scene){for(let t of this.retiring)t.source.stop();this.retiring.clear(),this.stopMusic(!0,!0),this.offsets.set(this.scene,this.offset),this.scene=e,this.offset=this.offsets.get(e)??0,this.transitions++}this.syncMusic()}syncMusic(){if(!this.active||document.hidden||this.musicMuted||!this.context||this.context.state!=="running"||this.music?.scene===this.scene)return;let e=this.scene;this.load(e).then(t=>{let n=this.context;if(!n||n.state!=="running"||!this.active||document.hidden||this.musicMuted||e!==this.scene||this.music?.scene===e)return;let i=n.createBufferSource(),r=n.createGain();i.buffer=t,i.loop=!0,i.connect(r),r.connect(this.musicGain),r.gain.setValueAtTime(0,n.currentTime),r.gain.linearRampToValueAtTime(1,n.currentTime+.2);let o=this.offset%t.duration,a={source:i,gain:r,scene:e,began:n.currentTime,offset:o,duration:t.duration};i.onended=()=>{i.disconnect(),r.disconnect(),this.retiring.delete(a)},this.music=a,i.start(0,o),this.musicStarts++}).catch(()=>{})}stopMusic(e,t){let n=this.music,i=this.context;if(!(!n||!i))if(t&&(this.offset=(n.offset+i.currentTime-n.began)%n.duration,this.offsets.set(n.scene,this.offset)),this.music=void 0,e&&i.state==="running"){let r=Math.min(1,Math.max(0,(i.currentTime-n.began)/.2));n.gain.gain.cancelScheduledValues(i.currentTime),n.gain.gain.setValueAtTime(r,i.currentTime),n.gain.gain.linearRampToValueAtTime(0,i.currentTime+.18),n.source.stop(i.currentTime+.2),this.retiring.add(n)}else n.source.stop()}play(e){if(this.media){this.media.play(e);return}let t=this.context,n=this.buffers.get(e);if(!this.active||document.hidden||this.effectsMuted||!t||t.state!=="running"||!n){this.suppressed++;return}if(t.currentTime-(this.lastCue.get(e)??-1/0)<xc[e]){this.suppressed++;return}if(this.voices.size>=bc){let r=_c(this.voices,e);if(!r){this.suppressed++,this.priorityDrops++;return}this.releaseEffect(r),this.voiceReplacements++}let i=t.createBufferSource();i.buffer=n,i.connect(this.effectsGain),i.onended=()=>this.releaseEffect(i,!1),this.voices.set(i,e);try{i.start()}catch{this.releaseEffect(i,!1),this.suppressed++;return}this.lastCue.set(e,t.currentTime),this.played[e]=(this.played[e]??0)+1}setMuted(e){if(this.musicMuted=e,this.media){this.media.setMuted(e);return}if(e){this.stopMusic(!1,!0);for(let t of this.retiring)t.source.stop();this.retiring.clear()}else this.syncMusic()}setEffectsMuted(e){if(this.effectsMuted=e,this.media){this.media.setEffectsMuted(e);return}e&&this.stopEffects()}releaseEffect(e,t=!0){this.voices.delete(e)&&(e.onended=null,t&&e.stop(),e.disconnect())}stopEffects(){for(let e of[...this.voices.keys()])this.releaseEffect(e)}pause(){if(this.active=!1,this.stopMusic(!1,!0),this.stopEffects(),this.media){this.media.pause();return}for(let e of this.retiring)e.source.stop();this.retiring.clear(),this.context?.state==="running"&&this.context.suspend().catch(()=>{})}resume(){if(this.active=!0,this.media){this.media.resume();return}!this.context||document.hidden||this.context.resume().then(()=>this.syncMusic()).catch(()=>{})}snapshot(){if(this.media)return this.media.snapshot();let e=yc.filter(r=>this.buffers.has(r)),t=new Set(this.buffers.values());for(let r of[this.music,...this.retiring])r?.source.buffer&&t.add(r.source.buffer);for(let r of this.voices.keys())r.buffer&&t.add(r.buffer);let n=r=>[...r].reduce((o,a)=>o+a.length*a.numberOfChannels*Float32Array.BYTES_PER_ELEMENT,0),i=0;if(this.meter&&this.context?.state==="running"){let r=new Float32Array(this.meter.fftSize);this.meter.getFloatTimeDomainData(r);for(let o of r)i=Math.max(i,Math.abs(o))}return{backend:this.context?"web-audio":"locked",state:this.context?.state??"locked",active:this.active,scene:this.scene,musicScene:this.music?.scene??null,musicCacheLimit:2,cachedMusic:e,cachedSampleBytes:n(this.buffers.values()),ownedSampleBytes:n(t),musicMuted:this.musicMuted,effectsMuted:this.effectsMuted,musicOffset:this.music&&this.context?(this.music.offset+this.context.currentTime-this.music.began)%this.music.duration:this.offset,activeEffects:this.voices.size,activeCues:[...this.voices.values()],priorityDrops:this.priorityDrops,voiceReplacements:this.voiceReplacements,retiringMusic:this.retiring.size,decoded:[...this.buffers.keys()].sort(),ready:[...this.buffers.keys()].sort(),failed:[...this.failed].sort(),played:{...this.played},suppressed:this.suppressed,musicStarts:this.musicStarts,transitions:this.transitions,unlocks:this.unlocks,peak:i}}};var Mc=class{root=document.createElement("section");title=document.createElement("h1");body=document.createElement("div");footer=document.createElement("div");notice=document.createElement("p");heading=document.createElement("p");background=document.createElement("img");portraitSource=document.createElement("source");content=document.createElement("div");locked=!1;screenVersion=0;statusBindings=[];nextStatusRefresh=0;guardUntil=0;reasonSequence=0;escape;constructor(){this.root.className="journey-shell";let e=this.background;e.src="./assets/images/generated/sunny-glade-story-v2.png",e.alt="",e.className="journey-background";let t=this.content;t.className="journey-content",this.heading.className="journey-eyebrow",this.heading.textContent="A woodland adventure",this.body.className="journey-body",this.footer.className="journey-actions",this.body.tabIndex=0,this.body.setAttribute("role","region"),this.body.setAttribute("aria-label","Story and mission details"),this.notice.className="journey-notice",this.notice.setAttribute("role","status"),t.append(this.heading,this.title,this.body,this.notice,this.footer);let n=document.createElement("picture");this.portraitSource.media="(max-width:760px) and (min-height:451px)",n.append(this.portraitSource,e),this.root.append(n,t),this.root.setAttribute("aria-label","Crownwood journey"),document.addEventListener("keydown",i=>{i.key==="Escape"&&this.visible&&!this.locked&&this.escape&&(i.preventDefault(),this.escape())})}get visible(){return!this.root.hidden}setScene(e){this.background.src!==new URL(e,document.baseURI).href&&(this.background.src=e),this.root.dataset.scene=e.includes("bubblebrook")?"bubblebrook":e.includes("starfall")?"starfall":e.includes("finale")?"finale":"sunny"}hide(){this.root.hidden=!0,this.escape=void 0}screen(e,t,n,i){this.screenVersion++,this.statusBindings.length=0,this.nextStatusRefresh=performance.now()+1e3,this.guardUntil=0,this.root.hidden=!1,this.root.dataset.screen=e,this.root.classList.remove("journey-home"),this.portraitSource.removeAttribute("srcset"),this.content.replaceChildren(this.heading,this.title,this.body,this.notice,this.footer),this.title.textContent=e,this.title.tabIndex=-1,this.body.tabIndex=0,this.body.replaceChildren();for(let o of t.split(`

`)){let a=document.createElement("p");a.textContent=o,this.body.append(a)}this.body.scrollTop=0,this.notice.textContent="",this.footer.replaceChildren(),this.escape=i;for(let o of n)this.footer.append(this.button(o));if(e.startsWith("Mission ")||e==="Woodland secured!"||e==="Time to regroup"||e==="The missing light"){let o=this.footer.querySelector("button");o&&(o.classList.add("journey-primary-action"),o.querySelector("img").src="./assets/images/generated/primary-gold-v1.png")}this.title.focus({preventScroll:!0});let r=this.screenVersion;requestAnimationFrame(()=>{r===this.screenVersion&&!this.root.hidden&&!this.root.classList.contains("journey-home")&&(this.body.scrollTop=0)})}home(e){this.screen("Crownwood","",[e.primary]),this.heading.textContent="Ride. Recruit. Protect.",e.scene.includes("finale")&&(this.portraitSource.srcset="./assets/images/generated/finale-home-portrait-v1.png"),this.setScene(e.scene),this.root.classList.add("journey-home");let t=document.createElement("p");t.className="home-description",t.textContent=e.description,this.body.replaceChildren(t),this.body.tabIndex=-1;let n=document.createElement("header");n.className="home-heading",n.append(this.heading,this.title,this.body),this.content.append(n);let i=document.createElement("div");i.className="home-tray",i.tabIndex=0,i.setAttribute("role","region"),i.setAttribute("aria-label","Adventure controls and local progress notices");let r=document.createElement("p");r.className="home-progress",r.textContent=e.progress;let o=document.createElement("div");o.className="home-resources",o.setAttribute("aria-label","Your local resources");for(let h of e.resources){let d=document.createElement("span");if(d.className="home-resource",typeof h!="string"){let f=document.createElement("img");f.src="./assets/images/generated/"+h.icon+"-icon-v1.png",f.alt="",f.width=24,f.height=24,f.decoding="async",d.append(f)}let u=document.createElement("span");u.textContent=typeof h=="string"?h:h.text,d.append(u),o.append(d)}let a=this.footer.querySelector("button");a.classList.add("home-primary"),a.querySelector("img").src="./assets/images/generated/primary-gold-v1.png";let c=document.createElement("nav");c.className="home-destinations",c.setAttribute("aria-label","Adventure menu");let l=document.createElement("nav");l.className="home-utility",l.setAttribute("aria-label","More options");for(let h of e.destinations){let d=h.label==="Journey map"||h.label==="Village",u=this.button(h);d||(u.classList.add("journey-text-button"),u.querySelector("img")?.remove()),(d?c:l).append(u)}l.childElementCount>4&&l.classList.add("home-utility-more"),i.append(r,o,this.footer,c,l,this.notice),this.content.append(i)}button(e){let t=document.createElement("button");t.type="button",t.className="journey-button";let n=document.createElement("img");n.src="./assets/images/generated/glossy-button-v1.png",n.alt="",n.draggable=!1;let i=document.createElement("span");return i.textContent=e.label,t.append(n,i),t.disabled=e.disabled??!1,t.addEventListener("click",()=>{this.locked||e.run()}),t}addButton(e){let t=this.button(e),n=this.root.classList.contains("journey-home")?this.root.querySelector(".home-utility"):null;return n?(t.classList.add("journey-text-button","home-auxiliary"),t.querySelector("img")?.remove(),t.setAttribute("aria-label",e.label),n.append(t),n.classList.toggle("home-utility-more",n.childElementCount>4)):this.body.append(t),t}bindStatus(e){this.statusBindings.push(e),e()}refreshStatus(e){if(!(!this.visible||this.locked||e<this.nextStatusRefresh||e<this.guardUntil)){this.nextStatusRefresh=e+1e3;for(let t of this.statusBindings)t()}}addActionReason(e){let t=document.createElement("p");return t.className="journey-action-reason",t.id="journey-action-reason-"+ ++this.reasonSequence,t.hidden=!0,e.setAttribute("aria-describedby",t.id),e.insertAdjacentElement("afterend",t),t}addText(e){let t=document.createElement("p");t.textContent=e,this.body.append(t)}addDetails(e,t){let n=document.createElement("details"),i=document.createElement("summary"),r=document.createElement("p");return n.className="journey-details",i.textContent=e,r.textContent=t,n.append(i,r),this.body.append(n),n}addSection(e,t){let n=document.createElement("section"),i=document.createElement("h2"),r=document.createElement("p");return n.className="journey-section",i.textContent=e,r.textContent=t,n.append(i,r),this.body.append(n),n}guardBattleInput(e=350){let t=this.screenVersion;this.guardUntil=performance.now()+e;let n=[...this.root.querySelectorAll("button")].map(i=>({button:i,disabled:i.disabled}));for(let i of n)i.button.disabled=!0;setTimeout(()=>{if(this.screenVersion===t){for(let i of n)i.button.isConnected&&(i.button.disabled=i.disabled);if(!this.locked)for(let i of this.statusBindings)i()}},e)}illustration(e,t,n=!1){let i=document.createElement("img");i.src=e,i.alt=t,i.className="journey-illustration",i.draggable=!1,i.decoding="async",n?this.body.prepend(i):this.body.append(i)}portrait(e,t){let n=document.createElement("figure"),i=document.createElement("img"),r=document.createElement("figcaption");n.className="journey-speaker",i.src=e,i.alt=t,i.draggable=!1,i.decoding="async",r.textContent=t,n.append(i,r),this.body.prepend(n)}input(e,t="text"){let n=document.createElement("label");n.className="journey-input";let i=document.createElement("span");i.textContent=e;let r=document.createElement("input");return r.type=t,r.autocomplete="off",n.append(i,r),this.body.append(n),r}message(e){if(this.notice.textContent=e,e&&this.root.classList.contains("journey-home")){let t=this.screenVersion;requestAnimationFrame(()=>{t===this.screenVersion&&this.root.classList.contains("journey-home")&&this.notice.scrollIntoView({block:"nearest"})})}}async task(e){if(this.locked)return!1;this.locked=!0,this.root.setAttribute("aria-busy","true");try{return await e(),!0}catch(t){return this.message(t instanceof Error?t.message:"Unable to save. Please try again."),!1}finally{this.locked=!1,this.root.removeAttribute("aria-busy")}}};var Tc=class{constructor(e,t){this.repository=e;this.committed=t}repository;tail=Promise.resolve();committed;get account(){return this.committed}execute(e,t=on()){let n=this.tail.then(async()=>{let i=await this.repository.execute(this.committed.revision,t,e,Date.now());return this.committed=i,i});return this.tail=n.catch(()=>{}),n}journey(e,t){return this.execute({kind:"journey",action:e},t)}};function yr(s){let e=JSON.stringify(s),t=2166136261;for(let n=0;n<e.length;n++)t=Math.imul(t^e.charCodeAt(n),16777619);return{data:e,checksum:(t>>>0).toString(16)}}function Co(s,e){try{if(!s||typeof s!="object"||!("data"in s)||typeof s.data!="string"||!("checksum"in s))return;let t=JSON.parse(s.data);return Yc(t)&&(!t.journey||Xo(t.journey,e))&&yr(t).checksum===s.checksum?t:void 0}catch{return}}var Ac=class s{constructor(e,t){this.database=e;this.content=t}database;content;static open(e="crownwood-local-account-v1",t){return new Promise((n,i)=>{let r=indexedDB.open(e,1);r.onupgradeneeded=()=>r.result.createObjectStore("account"),r.onsuccess=()=>{r.result.onversionchange=()=>r.result.close(),n(new s(r.result,t))},r.onerror=()=>i(r.error??Error("Local database could not open")),r.onblocked=()=>i(Error("Close the other game tab to update local storage"))})}close(){this.database.close()}read(e){return this.transaction(t=>{let n=t.get("current"),i=t.get("backup");return new Promise((r,o)=>{i.onsuccess=()=>{try{let a=Co(n.result,this.content);if(a){r({account:a,recoveryNeeded:!1});return}if(n.result===void 0&&i.result===void 0){let l=Xc(e);t.put(yr(l),"current"),t.put(yr(l),"backup"),r({account:l,recoveryNeeded:!1});return}let c=Co(i.result,this.content);if(c){r({account:c,recoveryNeeded:!0});return}o(Error("Local records are damaged. Data is retained; reset requires explicit confirmation."))}catch(a){o(a)}}})})}execute(e,t,n,i){return this.transaction(r=>new Promise((o,a)=>{let c=r.get("current");c.onsuccess=()=>{try{let l=Co(c.result,this.content);if(!l)throw Error("Restore the last good local record before continuing");if(l.revision!==e)throw Error("Progress changed in another tab. Reload before continuing.");let h=qc(l,t,n,i,this.content);h.revision!==l.revision&&(r.put(yr(l),"backup"),r.put(yr(h),"current")),o(h)}catch(l){a(l)}}}))}recoverBackup(){return this.transaction(e=>new Promise((t,n)=>{let i=e.get("backup");i.onsuccess=()=>{let r=Co(i.result,this.content);if(!r){n(Error("No valid backup is available"));return}let o=e.get("current");o.onsuccess=()=>{try{if(Co(o.result,this.content)){n(Error("Current record is valid. Reload instead of replacing it."));return}e.put(o.result,"damaged"),e.put(yr(r),"current"),t(r)}catch(a){n(a)}}}}))}transaction(e){return new Promise((t,n)=>{let i=this.database.transaction("account","readwrite"),r,o=!1,a;i.oncomplete=()=>o?t(r):n(Error("Local transaction did not produce a result")),i.onabort=()=>n(a??i.error??Error("Local transaction aborted")),i.onerror=()=>{};try{e(i.objectStore("account")).then(c=>{r=c,o=!0},c=>{a=c,i.abort()})}catch(c){a=c,i.abort()}})}};var wm=Su,Zb={"generated-fox":["fox","foxes"],"generated-runner":["swift rabbit","swift rabbits"],"generated-shield":["shield turtle","shield turtles"],"generated-support":["mushroom helper","mushroom helpers"],"generated-boar":["boar","boars"],"generated-tortoise":["Bubble Tortoise","Bubble Tortoises"],"generated-stag":["Lantern Stag","Lantern Stags"]};function $b(s){if(!s)return["woodland creature","woodland creatures"];let e=s.asset??(s.model==="boss"?"generated-boar":"generated-fox");return Zb[e]??["woodland creature","woodland creatures"]}function Qb(s,e,t=wm){let n=s.x-e.x,i=s.z-e.z;if(Math.hypot(n,i)<1)return"At the barracks";let r=Math.hypot(t.x,t.z),o=Math.hypot(r,t.y),a=(n*t.z-i*t.x)/r,c=-(n*t.x+i*t.z)*t.y/(r*o);return Math.abs(a)>Math.abs(c)?a<0?"Left approach":"Right approach":c>0?"Upper approach":"Lower approach"}function e_(s,e,t,n){let i=t.get(e.path);if(!i){let r=s.routes.find(o=>o.id===e.path);if(!r)return;i=new mr(r.points),t.set(e.path,i)}return Qb(i.at(i.length*(e.entry??0)),i.at(i.length),n)}function Qu(s,e,t=wm){let n=s.levels?.find(a=>a.id===e.level?.id);if(!n)return[];let i=e.level?.wave??0,r=e.benefits?.observatory??0,o=new Map;return n.waves.slice(i,i+r).map((a,c)=>{let l=new Map;for(let h of a.lanes){let d=e_(s,h,o,t);if(!d)continue;let u=$b(s.enemies.find(v=>v.id===h.enemy)),f=d+":"+u[0],p=l.get(f);p?p.count+=h.count:l.set(f,{approach:d,count:h.count,names:u})}return"Wave "+(i+c+1)+" \xB7 "+[...l.values()].map(h=>h.approach+": "+h.count+" "+h.names[h.count===1?0:1]).join("; ")})}function t_(s){let e=new Map;for(let t of s.soldiers)t.tower&&e.set(t.tower,(e.get(t.tower)??0)+1);return{coins:s.player.coins,friends:s.soldiers.filter(t=>!t.tower).length,staffedTowers:[...e.values()].filter(t=>t===4).length,upgradedGuards:s.soldiers.filter(t=>t.tower&&t.tier>=2).length,carriedBows:s.player.bows,barracksTier:s.castleTier,benefits:{stable:s.benefits?.stable??0,workshop:s.benefits?.workshop??0,observatory:s.benefits?.observatory??0}}}function Mm(s){let e=t_(s),t=e.benefits,n=["Mission coins: "+e.coins,"Friends with you: "+e.friends,"Barracks tier: "+e.barracksTier,"Staffed towers: "+e.staffedTowers];e.upgradedGuards&&n.push("Tower guards with stronger bows: "+e.upgradedGuards),e.carriedBows&&n.push("Bows carried: "+e.carriedBows);let i=[t.stable?"Pony speed +"+t.stable*2+"%":"",t.workshop?"Forge "+t.workshop*3+"% quicker":"",t.observatory?"Scout up to "+t.observatory+" upcoming waves":""].filter(Boolean);return n.push(i.length?"Village bonuses: "+i.join(" \xB7 "):"Village bonuses: none yet."),n.join(`
`)+`

These are this mission\u2019s starting presets. Village improvements affect a new attempt; your saved battle keeps its original bonuses.`}var rn={shield:{title:"Shield turtles",hint:"Shield turtle: ride around to its side.",text:"A shield turtle blocks most shots from the front. Ride around it so your guardian shoots from the side or behind. Your friends keep defending while you move."},support:{title:"Mushroom helpers",hint:"Mushroom helpers heal others. Clear them first.",text:"A mushroom helper restores nearby creatures\u2019 health. Ride closer to the helper than the other creatures so your guardian can help defeat it. Clearing the helper first lets your friends finish the other creatures."}},Tm=new WeakMap;function Am(s){return s?.behavior==="shield"||s?.behavior==="support"?s.behavior:void 0}function Em(s,e){let t=e.waves.flatMap(n=>n.lanes.map(i=>Am(s.enemies.find(r=>r.id===i.enemy))));return[...new Set(t.filter(n=>!!n))]}function Ec(s,e){let t=s.levels?.find(n=>n.id===e);return t?Em(s,t):[]}function ed(s,e){if(!s.levels?.length)return[];let t=Tm.get(s);if(!t){let n=new Map;for(let i of s.levels??[])for(let r of Em(s,i))n.set(r,Math.min(i.id,n.get(r)??1/0));t=n,Tm.set(s,t)}return[...t].filter(([,n])=>n===e).map(([n])=>n)}function Cm(s,e){if(e.phase!=="playing"||!e.level)return;let n=ed(s,e.level.id).find(i=>e.enemies.some(r=>r.hp>0&&Am(s.enemies.find(o=>o.id===r.definition))===i));return n?rn[n].hint:void 0}var ps=(s,e,t=e+"s")=>s===1?e:t;function n_(s){switch(s.kind){case"waves":return;case"towers":return"Staff "+s.towers.length+" "+ps(s.towers.length,"tower");case"upgrades":return"Upgrade "+s.count+" tower "+ps(s.count,"guard");case"bosses":return"Defeat "+s.count+" "+ps(s.count,"guardian");case"supplies":return"Deliver "+s.count+" supply "+ps(s.count,"crate")+" to camp";case"rebuild":return"Build "+s.count+" shooting "+ps(s.count,"lookout");case"hold":return"Stand in the beacon ring for "+s.seconds+" clear "+ps(s.seconds,"second");case"pad":case"reinforcements":return s.label}}function td(s){let e=s.objectives.map(n_).filter(t=>!!t);return e.push("Clear "+s.waves.length+" "+ps(s.waves.length,"wave")),`Your goals
`+e.join(`
`)}var Cc=class{constructor(e){this.content=e;this.navigation=new $l(e),document.body.append(this.shell.root),document.addEventListener("click",t=>{this.audioReady&&t.target instanceof Element&&t.target.closest("button:not(:disabled)")&&(this.audio.unlock(),this.audio.play("ui"))},!0),document.addEventListener("keydown",t=>{this.audioReady&&!t.repeat&&this.audio.unlock()},!0)}content;shell=new Mc;audio=new wc(!1);navigation;session;game;world;controls;hud;running=!1;graphicsLost=!1;saving=!1;pendingSave;writeBlocked=!1;leavingAttempt;lastFrame=performance.now();accumulator=0;saveTimer=0;resultShown=!1;refreshingLives=!1;lastLifeRefresh=0;billing;billingTest;ads;servicesPresenter;legacy;legacyWarning;selectedRegion=0;heardBosses=new Set;heardOutcomes=new Set;audioReady=!1;async start(){this.shell.screen("Opening your journey","Reading progress saved on this device\u2026",[]);let e=await Ac.open("crownwood-local-account-v1:"+this.content.id,this.content),t=await e.read(Date.now());if(t.recoveryNeeded){this.shell.screen("A saved copy needs recovery","Your current record could not be read. Restore the last good local backup to continue. No data has been deleted.",[{label:"Restore backup",run:()=>this.shell.task(async()=>{await e.recoverBackup(),location.reload()}).then(()=>{})},{label:"Reload",run:()=>location.reload()}]);return}this.session=new Tc(e,t.account),t.account.journey||await this.session.journey({kind:"initialize"}),this.session.account.village||await this.session.execute({kind:"village-initialize"});let n=new Do(this.session);this.billing=n,this.billingTest=n,this.servicesPresenter=new $o(this.shell,()=>this.audio.pause(),this.billing,this.billingTest),this.ads=new Zo(this.session,this.servicesPresenter),await this.ads.recoverInterrupted();let i=new jo("crownwood-campaign:levels:v2");this.legacy=i.load(this.content),this.legacyWarning=i.warning??void 0,this.applySettings(),this.audioReady=!0,this.home(),document.addEventListener("visibilitychange",()=>{this.controls?.clear(),document.hidden?(this.audio.pause(),this.ads.active?this.ads.interrupt():this.session.account.journey?.interstitial?.status==="presenting"&&this.ads.recoverInterrupted().then(r=>{r&&this.map()},r=>this.shell.message(String(r))),this.running&&this.pause()):this.shell.visible&&!this.ads.active&&this.session.account.journey?.interstitial?.status!=="presenting"&&this.audio.resume()}),window.addEventListener("pagehide",()=>{this.ads.interrupt(),this.audio.pause(),this.controls?.clear(),this.running=!1,this.game&&!this.writeBlocked&&!this.leavingAttempt&&this.saveBattle()}),document.addEventListener("keydown",r=>{r.key==="Escape"&&!r.defaultPrevented&&!this.shell.visible&&!document.fullscreenElement&&(r.preventDefault(),this.pause())}),Object.defineProperty(window,"campaignDiagnostics",{value:{snapshot:()=>this.game?structuredClone(this.game.state):void 0,content:()=>structuredClone(this.content),guide:()=>this.game?structuredClone(this.game.getGuide()):void 0,project:r=>this.world?.project(r),animations:()=>this.world?.animationSnapshot(),stats:()=>this.world?{...this.world.feedbackSnapshot(),drawCalls:this.world.renderer.info.render.calls,triangles:this.world.renderer.info.render.triangles,geometries:this.world.renderer.info.memory.geometries,textures:this.world.renderer.info.memory.textures,programs:this.world.renderer.info.programs?.length??0}:void 0,account:()=>structuredClone(this.session.account),audio:()=>this.audio.snapshot()},writable:!1}),requestAnimationFrame(r=>this.frame(r))}applySettings(){let e=this.session.account.journey.settings;this.audio.setMuted(e.musicMuted),this.audio.setEffectsMuted(e.effectsMuted??!1),document.documentElement.dataset.reducedMotion=String(e.reducedMotion),this.world&&(this.world.reducedMotion=e.reducedMotion),this.controls?.setTapOnly(e.tapOnly??!1)}totals(){let e=this.session.account;return Fn(e,"crowns")+" Crowns \xB7 "+Fn(e,"gems")+" Gems \xB7 "+e.lives.count+"/5 lives"}storyBeatTicket=0;storyBeatBypass=!1;storyNavigationBlocked(){return this.running||this.saving||document.hidden||!!this.ads.active||this.shell.root.hasAttribute("aria-busy")||this.session.account.journey?.interstitial?.status==="presenting"||this.session.account.ads.some(e=>e.status==="presenting")}storyDestination(e){let t=this.storyBeatBypass;this.storyBeatBypass=!0;try{e()}finally{this.storyBeatBypass=t}}offerStoryBeat(e,t){if(this.storyBeatBypass||this.storyNavigationBlocked())return!1;let n=Date.now(),i=Rd(this.session.account,this.content,e,n);return i?(this.showStoryBeat(i,e,t,n),!0):!1}openStoryMission(e,t=()=>this.map(Math.floor((e-1)/10))){if(this.storyNavigationBlocked())return;let n=()=>{this.offerStoryBeat({kind:"story",level:e},()=>this.briefing(e))||this.briefing(e)};this.session.account.journey.storySeen.includes("intro")?n():this.openingStory(n,t)}openingStory(e,t){let n=++this.storyBeatTicket;this.stop(),this.shell.setScene(Nt[0].image);let i=()=>n===this.storyBeatTicket&&this.shell.visible&&this.shell.root.dataset.screen==="The missing light",r=()=>{i()&&!this.storyNavigationBlocked()&&(this.storyBeatTicket++,t())},o=async()=>{!i()||this.storyNavigationBlocked()||!this.session.account.journey.storySeen.includes("intro")&&(!await this.shell.task(async()=>{await this.session.journey({kind:"story",id:"intro"})})||!i()||document.hidden)||!i()||this.storyNavigationBlocked()||(this.storyBeatTicket++,e())};this.shell.screen("The missing light",`A playful storm has scattered the light of Crownwood\u2019s three beacons.

\u201CI\u2019ll find the trail,\u201D says scout Tilly. \u201CYou bring our friends.\u201D

Your pony nudges your hand. The first village is waiting.`,[{label:"See mission",run:o},{label:"Skip story",run:o},{label:"Back",run:r}],r),this.shell.portrait(wt.guardian.portrait,wt.guardian.name)}openChallengeBriefing(e){this.storyNavigationBlocked()||this.offerStoryBeat({kind:"challenge",challenge:e},()=>this.challengeBriefing(e))||this.challengeBriefing(e)}maybeVillageBeat(e){this.offerStoryBeat({kind:"village"},e)||this.storyDestination(e)}showStoryBeat(e,t,n,i=Date.now()){if(this.storyNavigationBlocked()||!vs(this.session.account)||!xs(this.session.account,this.content,e,t,i))return;let r=Vi[e],o=++this.storyBeatTicket,a=this.session.account.journey.storySeen.includes(e);this.stop(),this.shell.setScene(r.scene);let c=()=>o===this.storyBeatTicket&&this.shell.visible&&this.shell.root.dataset.screen===r.title,l=()=>{!c()||this.storyNavigationBlocked()||(this.storyBeatTicket++,this.storyDestination(n))},h=async()=>{!c()||this.storyNavigationBlocked()||!this.session.account.journey.storySeen.includes(e)&&(!await this.shell.task(async()=>{await this.session.journey({kind:"story",id:e,context:t})})||!c()||document.hidden)||l()};this.shell.screen(r.title,"\u201C"+r.text+"\u201D",a?[{label:"Back to storybook",run:h}]:[{label:"Continue",run:h},{label:"Read later",run:l}],l),this.shell.portrait(r.friend.portrait,r.friend.name);let d=this.shell.root.querySelector(".journey-actions button");d&&(d.classList.add("journey-primary-action"),d.querySelector("img").src="./assets/images/generated/primary-gold-v1.png")}home(){this.stop();let e=this.session.account.journey,t=e.checkpoint,n=Nt[Math.min(2,Math.floor(e.completed.length/10))],i=e.completed.includes(30),r=i&&e.storySeen.includes("chapter-3")&&!!t&&t.state.phase==="victory"&&t.state.level?.id===30&&!t.practice&&!t.state.challenge,o=!!t&&t.state.phase==="victory"&&!t.practice&&!t.state.challenge&&t.state.level?.id===e.completed.length&&t.state.level.id<30,a=o&&t.state.level.id%10===0?t.state.level.id/10:void 0,c=a!==void 0&&!e.storySeen.includes("chapter-"+a),l=()=>this.shell.task(()=>this.enterBattle()).then(()=>{});this.shell.setScene(i?Sr.finale:n.image),this.shell.home({scene:i?Sr.finale:n.image,description:i?"The beacons shine again. Your woodland is ready to explore.":"Saddle up with your friends. Bring the woodland\u2019s light home.",progress:i?"Adventure complete \xB7 30 / 30 missions":n.name+" \xB7 "+e.completed.length+" / 30 missions",resources:[{icon:"crowns",text:Fn(this.session.account,"crowns")+" Crowns"},{icon:"gems",text:Fn(this.session.account,"gems")+" Gems"},{icon:"lives",text:this.session.account.lives.count+" / 5 lives"}],primary:r?{label:"Explore the woodland",run:()=>this.map(2)}:o?c?{label:"Read chapter ending",run:()=>this.chapterStory(a-1)}:{label:"Next mission",run:()=>this.returnToMap(()=>this.openStoryMission(t.state.level.id+1))}:t?{label:["victory","defeat"].includes(t.state.phase)?"View mission result":"Continue mission",run:l}:{label:i?"Explore the woodland":e.completed.length?"Next adventure":"Play",run:()=>i?this.map():this.openStoryMission(e.completed.length+1,()=>this.home())},destinations:[{label:"Journey map",run:()=>this.map()},{label:"Village",run:()=>this.village()},{label:"How to play",run:()=>this.help(()=>this.home())},{label:"Storybook",run:()=>this.storybook()},{label:"Settings",run:()=>this.settings(()=>this.home())},{label:"Parent area",run:()=>this.parentGate()},...e.completed.length>=10&&Uo(this.content,Hi(this.session.account.time))?[{label:"Challenge board",run:()=>this.challenges()}]:[],...r||o?[{label:"Mission result",run:l}]:[]]}),this.legacy&&!e.imported&&!e.completed.length&&!t&&this.shell.addButton({label:"Import previous journey",run:()=>this.shell.task(async()=>{await this.session.journey({kind:"import",state:this.legacy}),this.home()}).then(()=>{})}),this.legacyWarning&&this.shell.message(this.legacyWarning)}map(e=Math.min(2,Math.floor(this.session.account.journey.completed.length/10))){this.stop();let t=this.session.account.journey,n=Nt[e];this.selectedRegion=e,this.shell.setScene(n.image),this.shell.screen(n.name,"Chapter "+(e+1)+` of 3. Choose your next mission or revisit an unlocked one.

`+this.totals(),[...Nt.filter(i=>this.content.levels.some(r=>r.id===i.first)).map((i,r)=>({label:i.name,disabled:t.completed.length<i.first-1,run:()=>this.map(r)})),{label:"Home",run:()=>this.home()},{label:"Village",run:()=>this.village({label:"Back to "+n.name,run:()=>this.map(e)})}],()=>this.home());for(let i of this.content.levels.filter(r=>r.id>=n.first&&r.id<=n.last)){let r=t.mastery.find(a=>a.level===i.id)?.stars??0,o=i.id>t.completed.length+1;this.shell.addButton({label:i.id+" \xB7 "+i.title+(r?" \xB7 "+r+"/3 stars":o?" \xB7 Locked":""),disabled:o,run:()=>this.openStoryMission(i.id)})}}briefing(e){let t=this.content.levels.find(u=>u.id===e),n=this.session.account.journey.checkpoint;this.selectedRegion=Math.floor((e-1)/10),this.shell.setScene(ys(e).image);let i=n&&["ready","playing"].includes(n.state.phase),r=Vo(this.content,Un(this.content,e,this.session.account.journey.completed),this.session.account.tutorial?.learned),o=ed(this.content,e),a=o.length?`

Tilly\u2019s tip
`+o.map(u=>rn[u].hint).join(`
`):r?`

Tilly\u2019s tip
`+(r==="ride"&&this.session.account.journey.settings.tapOnly?"Tap a place to ride toward the arrow.":Vt[r].hint):"";this.shell.screen("Mission "+e+" \xB7 "+t.title,(i?`Riding out replaces your current battle checkpoint. Earned rewards and purchases stay safe.

`:"")+td(t)+a,[{label:"Ride out",disabled:this.session.account.lives.count===0,run:()=>this.launch(e,!1)},{label:"Map",run:()=>this.map(this.selectedRegion)}],()=>this.map(this.selectedRegion));for(let u of Ec(this.content,e))this.shell.addDetails("Creature tip \xB7 "+rn[u].title,rn[u].text);this.shell.addDetails("Mission context",t.brief);let c=ws(this.session.account.village);this.shell.addDetails("Optional \xB7 earn three stars",Lo(t.mastery).map((u,f)=>f+1+". "+u).join(`
`));let l=Un(this.content,e,this.session.account.journey.completed,{version:1,...c});this.shell.addDetails("Starting setup \xB7 new attempt",Mm(l)).append(this.shell.button({label:"Visit village",run:()=>this.village({label:"Back to Mission "+e,run:()=>this.briefing(e)})}));let d=Qu(this.content,l,To(innerWidth/innerHeight));d.length&&this.shell.addText(`Observatory report
`+d.join(`
`)),this.session.account.lives.count||(this.shell.addText("Out of lives? Rest for free, or practise without spending lives or earning rewards."),this.shell.addButton({label:"Free rest \xB7 refill lives",run:()=>this.shell.task(async()=>{await this.session.execute({kind:"free-rest"}),this.briefing(e)}).then(()=>{})}),this.shell.addButton({label:"Practice mission",run:()=>this.launch(e,!0)}))}launch(e,t){this.graphicsReady()&&this.shell.task(async()=>{this.graphicsReady()&&(await this.session.journey({kind:"start",level:e,attempt:on(),replace:!0,practice:t}),await this.enterBattle())})}village(e){if(this.offerStoryBeat({kind:"village"},()=>this.village(e)))return;this.stop(),this.shell.setScene(Nt[0].image);let t=ws(this.session.account.village),n=Fn(this.session.account,"crowns");this.shell.screen("Your village",`Spend earned Crowns to help your next adventure. Upgrades are optional.

`+n+" Crowns \xB7 bonuses start on your next attempt.",[...e?[{label:e.label,run:e.run},{label:"Home",run:()=>this.home()}]:[{label:"Home",run:()=>this.home()},{label:"Journey map",run:()=>this.map()}]],e?.run??(()=>this.home())),this.shell.illustration("./assets/images/generated/village-v1.png","The Observatory, Workshop and Stable connected by woodland paths.",!0);for(let i of Object.keys(En)){let r=En[i],o=t[i],a=r.costs[o],c=this.shell.addSection(r.name+" \xB7 Rank "+o+"/5",r.description+(a===void 0?`
Fully improved!`:`
Next rank costs `+a+" Crowns."));a!==void 0&&c.append(this.shell.button({label:n<a?"Need "+(a-n)+" more Crowns":"Improve "+r.name+" \xB7 "+a+" Crowns",disabled:n<a,run:()=>this.confirmVillage(i,e)}))}}confirmVillage(e,t){let n=ws(this.session.account.village)[e],i=En[e],r=i.costs[n];if(r===void 0){this.village(t);return}this.shell.screen("Improve the "+i.name+"?","Spend "+r+" Crowns for rank "+(n+1)+`/5.

`+i.description+`

This stays with your village when you start a new journey. It applies from your next attempt. No real money is used.`,[{label:"Spend "+r+" Crowns",run:()=>this.shell.task(async()=>{await this.session.execute({kind:"village-upgrade",improvement:e,expectedRank:n})}).then(o=>{o&&this.maybeVillageBeat(()=>this.village(t))})},{label:"Keep my Crowns",run:()=>this.village(t)}],()=>this.village(t))}challenges(){this.stop();let e=this.session.account,t=Hi(Math.max(Date.now(),e.time)),n=e.journey.completed.length>=10;this.shell.setScene(Nt[0].image),this.shell.screen("Woodland challenge board",`Daily runs and three village contracts unlock after chapter 1. Each is a finite battle with the same real controls and mission coins.

One Daily reward of 60 Crowns and one 30-Crown reward for each contract per UTC day. Replay for fun after claiming. Story unlocks and mastery stay separate.

Local day: `+new Date(t*864e5).toISOString().slice(0,10)+` UTC \xB7 entirely offline.

`+this.totals(),[{label:"Home",run:()=>this.home()},{label:"Journey map",run:()=>this.map()}],()=>this.home());let i=Uo(this.content,t);i&&this.shell.addButton({label:"Daily woodland run"+(e.wallet.some(r=>r.source===Si(i))?" \xB7 Claimed":" \xB7 60 Crowns"),disabled:!n,run:()=>this.openChallengeBriefing(i)});for(let r of Object.keys(_i)){let o=Td(r,t);if(!this.content.levels.some(c=>c.id===o.mission))continue;let a=e.wallet.some(c=>c.source===Si(o));this.shell.addText(_i[r].brief),this.shell.addButton({label:_i[r].name+(a?" \xB7 Claimed":" \xB7 30 Crowns"),disabled:!n,run:()=>this.openChallengeBriefing(o)})}}challengeBriefing(e){let t=this.content.levels.find(r=>r.id===e.mission),n=this.session.account.wallet.some(r=>r.source===Si(e)),i=Ec(this.content,e.mission);this.shell.setScene(ys(e.mission).image),this.shell.screen(Lc(e),`Riding out replaces your active battle checkpoint. Story unlocks, mastery and village improvements stay safe.

`+td(t)+(i.length?`

Tilly\u2019s tip
`+i.map(r=>rn[r].hint).join(`
`):"")+`

`+(n?"Today\u2019s reward is already claimed. Replays earn no extra Crowns.":"First clear of this run today earns "+_r(e)+" Crowns.")+`

Free practice earns no reward and spends no lives.`,[{label:"Ride out",disabled:!this.session.account.lives.count,run:()=>this.launchChallenge(e,!1)},{label:"Practice run",run:()=>this.launchChallenge(e,!0)},{label:"Challenge board",run:()=>this.challenges()}],()=>this.challenges()),this.shell.addDetails("Mission context",t.brief);for(let r of i)this.shell.addDetails("Creature tip \xB7 "+rn[r].title,rn[r].text);this.session.account.lives.count||this.shell.addButton({label:"Free rest \xB7 refill lives",run:()=>this.shell.task(async()=>{await this.session.execute({kind:"free-rest"}),this.challengeBriefing(e)}).then(()=>{})})}launchChallenge(e,t){this.shell.task(async()=>{this.graphicsReady()&&(await this.session.journey({kind:"start-challenge",challenge:e,attempt:on(),replace:!0,practice:t}),await this.enterBattle())})}async enterBattle(){let e=this.session.account.journey.checkpoint;if(!e)throw Error("Choose a mission first");if(this.game=new Zl(this.content,structuredClone(e.state)),this.heardBosses.clear(),this.shell.message("Preparing your woodland\u2026"),!this.world){let t=new uc(this.content);try{await t.load()}catch(n){throw t.dispose(),n}this.world=t,document.body.prepend(this.world.renderer.domElement),this.graphicsLost=t.renderer.getContext().isContextLost(),t.renderer.domElement.addEventListener("webglcontextlost",n=>{if(n.preventDefault(),this.graphicsLost=!0,this.controls?.clear(),this.running){let i=this.game,r=this.session.account.journey?.checkpoint?.attempt,o=!!this.pendingSave;this.stop(),this.audio.pause(),this.showPause(),this.saveBattle().then(a=>{a&&o&&this.game===i&&this.session.account.journey?.checkpoint?.attempt===r&&this.saveBattle()})}else this.shell.visible&&this.shell.root.dataset.screen==="A moment to rest"&&this.showPause();nm(t.scene,t.renderer,t.assets.ownedGpuRoots())}),t.renderer.domElement.addEventListener("webglcontextrestored",()=>{this.graphicsLost=!1,this.shell.visible&&this.shell.root.dataset.screen==="A moment to rest"&&this.showPause()}),this.world.reducedMotion=this.session.account.journey.settings.reducedMotion,this.controls=new dc(this.world.renderer.domElement,(n,i)=>this.world.groundPoint(n,i),()=>this.audio.unlock(),(n,i)=>this.navigation.next(n,i,1/60,this.game.state)),this.hud=new gc(this.content,{pause:()=>{this.pause()},resume:()=>this.resume(),restart:()=>this.retry(),mute:()=>this.settings(()=>this.showPause()),fullscreen:()=>{document.documentElement.requestFullscreen?.().catch(()=>{})},next:()=>this.map(),replayCampaign:()=>this.map()},!0),document.body.append(this.hud.root)}if(this.controls.setTapOnly(this.session.account.journey.settings.tapOnly??!1),this.navigation.reset(),this.controls.clear(),this.saveTimer=0,this.accumulator=0,this.resultShown=!1,["victory","defeat"].includes(this.game.state.phase)){this.results();return}this.resume()}graphicsReady(){return this.graphicsLost?(this.shell.message("The woodland picture is reconnecting. Please wait before starting or continuing a mission. No life or resource has been spent."),!1):!0}resume(){if(!this.writeBlocked){if(this.graphicsLost){this.showPause();return}this.shell.hide(),this.hud.root.hidden=!1,this.controls.enabled=!0,this.running=!0,this.lastFrame=performance.now(),this.audio.select(ys(this.game.state.level.id).id),this.audio.resume(),this.audio.unlock()}}stop(){this.running=!1,this.controls?.clear(),this.controls&&(this.controls.enabled=!1),this.hud&&(this.hud.root.hidden=!0),this.audio.select("home"),document.hidden||this.ads.active||this.session.account.journey?.interstitial?.status==="presenting"?this.audio.pause():this.audio.resume()}async pause(){this.writeBlocked||(this.stop(),await this.saveBattle()&&this.showPause())}showPause(){if(!this.game){this.home();return}let e=this.game.state;if(["victory","defeat"].includes(e.phase)){this.results();return}let t=this.content.levels.find(l=>l.id===e.level.id),n=e.level.summoned??0,i="Wave "+e.level.wave+"/"+t.waves.length+`
Defeated `+e.kills+" \xB7 "+Go(t)+" planned \xB7 "+n+` summoned
Living threats: `+e.enemies.filter(l=>l.hp>0).length+`
Coins `+e.player.coins+" \xB7 Bows "+e.player.bows+" \xB7 Guards "+e.soldiers.filter(l=>!l.tower).length,r=t.objectives.map(l=>{let{value:h,target:d}=wr(e,l),u=l.kind==="hold"?Math.floor(h*10)/10:h;return d===1&&l.kind!=="hold"?(h>=d?"Done \xB7 ":"To do \xB7 ")+l.label:(h>=d?"Done \xB7 ":"")+l.label+" \xB7 "+u+"/"+d+(l.kind==="hold"?"s":"")});this.shell.screen("A moment to rest",t.title,[{label:"Keep riding",disabled:this.graphicsLost,run:()=>this.resume()},{label:"Help",run:()=>this.help(()=>this.showPause())},{label:"Settings",run:()=>this.settings(()=>this.showPause())},{label:"Journey map",run:()=>this.map(e.challenge?void 0:Math.floor((e.level.id-1)/10))},{label:"Home",run:()=>this.home()},{label:"Leave mission",run:()=>this.confirmLeaveMission()}],()=>this.resume()),this.graphicsLost&&this.shell.message("The woodland picture needs a moment to reconnect. Your mission is paused. Keep riding will be available when the picture is ready."),this.shell.addSection("Mission progress",r.join(`
`)),this.shell.addSection("Battle status",i);for(let l of Ec(this.content,t.id))this.shell.addDetails("Creature tip \xB7 "+rn[l].title,rn[l].text);let o=Qu(this.content,e,To(innerWidth/innerHeight));o.length&&this.shell.addDetails("Observatory report",o.join(`
`));let a=this.session.account.journey.checkpoint;e.challenge||this.shell.addDetails("Optional \xB7 mastery for this attempt",Lo(e.mastery).join(`
`)+`

Skill progress: `+Ic(e));let c=Vo(this.content,e,this.session.account.tutorial?.learned);c&&!a.practice&&this.shell.addDetails("Tilly\u2019s tip",c==="ride"&&this.session.account.journey.settings.tapOnly?this.ridingTip():Vt[c].text),this.shell.guardBattleInput()}confirmLeaveMission(){let e=this.session.account.journey.checkpoint;if(!this.game||!e||!["ready","playing"].includes(e.state.phase))return;this.stop();let t=e.attempt,n=on(),i=()=>{this.session.account.journey.checkpoint?.attempt===t&&this.game&&this.showPause()},r=()=>this.shell.task(async()=>{if(this.session.account.journey.checkpoint?.attempt===t){this.leavingAttempt=t;try{await this.session.journey({kind:"abandon",attempt:t},n)}catch(o){this.shell.screen("Mission is still saved",`Nothing was discarded. Retry leaving, or stay paused.

`+(o instanceof Error?o.message:"Local storage could not finish."),[{label:"Retry leave",run:r},{label:"Stay paused",run:i},{label:"Reload saved game",run:()=>location.reload()}],i),this.shell.guardBattleInput();return}finally{this.leavingAttempt=void 0}this.session.account.journey.checkpoint===null&&(this.game=void 0,this.resultShown=!1,this.controls?.clear(),this.home())}}).then(()=>{});this.shell.screen("Leave this mission?",`Discard this attempt\u2019s battle progress and go home?

Earned rewards, lives, upgrades and story progress stay saved. No life is lost.`,[{label:"Stay paused",run:i},{label:"Leave and go home",run:r}],i),this.shell.guardBattleInput()}saveBattle(){if(this.pendingSave)return this.pendingSave;let e=this.persistBattle();return this.pendingSave=e,e.finally(()=>{this.pendingSave=void 0}),e}async persistBattle(){if(!this.game||this.writeBlocked)return!this.writeBlocked;this.saving=!0;let e={kind:"journey",action:{kind:"checkpoint",attempt:this.session.account.journey.checkpoint.attempt,state:structuredClone(this.game.state)}},t=on();try{return await this.session.execute(e,t),!0}catch(n){return this.writeBlocked=!0,this.stop(),this.audio.play("error"),this.shell.screen("Progress needs attention",`The latest change was not saved. Your last committed progress is still on this device.

`+(n instanceof Error?n.message:"Local storage could not finish."),[{label:"Retry save",run:()=>this.shell.task(async()=>{await this.session.execute(e,t),this.writeBlocked=!1,this.game&&["victory","defeat"].includes(this.game.state.phase)?this.results():this.showPause()}).then(()=>{})},{label:"Reload saved game",run:()=>location.reload()}]),this.shell.guardBattleInput(),!1}finally{this.saving=!1}}results(){this.stop(),this.resultShown=!0;let e=this.session.account,t=e.journey.checkpoint,n=t.state,i=n.phase==="victory",r=e.journey.mastery.find(c=>c.level===n.level.id)?.stars??0;i&&n.level.id===30&&!n.challenge&&this.audio.select("finale"),this.heardOutcomes.has(t.attempt)||(this.heardOutcomes.add(t.attempt),this.audio.play(i?"win":"lose"));let o=n.challenge,a=i&&!o&&n.level.id%10===0&&!t.practice;if(o&&i){this.shell.screen("Challenge complete!",Lc(o)+`

`+(t.practice?"Practice complete. No rewards or lives spent.":"The "+_r(o)+"-Crown reward for this run\u2019s UTC day is saved. Each run pays once per UTC day; replays do not pay again.")+`

Story unlocks and mastery are unchanged.

`+this.totals(),[{label:"Challenge board",run:()=>this.returnToMap(()=>this.challenges())},{label:"Home",run:()=>this.home()}]),this.shell.guardBattleInput();return}if(this.shell.screen(i?"Woodland secured!":"Time to regroup",(i?"Mission "+n.level.id+" complete. "+(t.practice?"Practice run \u2014 no rewards or lives spent.":"Best mastery: "+r+"/3 stars. Rewards saved."):"The barracks need another try. Your earlier rewards are safe.")+`

`+this.totals(),[{label:i?a?"Read chapter ending":n.level.id<this.content.levels.length?"Next mission":"Journey map":"Try again",run:()=>i?a?this.chapterStory(Math.floor(n.level.id/10)-1):this.returnToMap(()=>n.level.id<this.content.levels.length?this.openStoryMission(n.level.id+1):this.map()):this.retry()},{label:"Home",run:()=>this.home()}]),i&&this.shell.addDetails("See this attempt\u2019s stars",No(this.content,n,t.continued).map(c=>(c.met?"Earned \xB7 ":"Try again \xB7 ")+c.label).join(`
`)+`

Skill progress: `+Ic(n)),i&&this.shell.addButton({label:"Journey map",run:()=>this.returnToMap()}),i&&!t.practice&&!e.ads.some(c=>c.opportunity==="bonus:"+t.attempt&&c.status==="completed")&&this.addAdOffer("Optional ad \xB7 +20 Crowns","crowns","bonus:"+t.attempt,()=>this.results()),!i&&!t.continued&&!t.practice){let c=e.ads.some(l=>l.opportunity==="continue:"+t.attempt&&l.status==="completed"&&!l.consumed);this.shell.addText("One continue restores 50% barracks health. Enemies and objectives remain. Try again starts this mission from the beginning."),this.shell.addButton({label:"Continue \xB7 1 life",disabled:e.lives.count===0,run:()=>this.continue("life")}),this.shell.addButton({label:"Continue \xB7 5 Gems",disabled:Fn(e,"gems")<5,run:()=>this.continue("gems")}),c?this.shell.addButton({label:"Use earned continue",run:()=>this.continue("rewarded")}):this.addAdOffer("Optional ad \xB7 continue","continue","continue:"+t.attempt,()=>this.results())}!t.practice&&(i||!t.continued)&&this.addAdAllowance(),this.shell.guardBattleInput()}retry(){let e=this.session.account.journey.checkpoint?.state;if(e?.challenge){this.openChallengeBriefing(e.challenge);return}e?.level&&this.openStoryMission(e.level.id)}continue(e){this.shell.task(async()=>{this.graphicsReady()&&(await this.session.journey({kind:"continue",attempt:this.session.account.journey.checkpoint.attempt,payment:e}),await this.enterBattle())})}returnToMap(e=()=>this.map()){this.ads.showInterstitial(e,()=>this.map())}help(e,t=0){let n=[["Ride with your pony",this.ridingTip()],["Gather and recruit","Ride over dropped coins to collect them. Stand on a recruitment floor to spend coins gradually and gather friends. Gold means contact; green shows real progress."],["Build a safe village","Stand on a building floor to fund a tower. Bring four followers to its staffing floor. Your guardian and friends shoot automatically at enemies in range. Protect the barracks!"],["Forge stronger bows","Later missions unlock the forge. Fund it, collect the bows and visit a staffed tower\u2019s upgrade floor. Watch the next wave while you gather supplies."],["Finish your mission",`Protect the barracks and finish every wave and task. Pause shows your tasks.

Want three stars? Check the optional health and skill goals before you ride out. The skill star needs a finish without a continue.`],["Carry the light","At Bubblebrook, collect one supply crate at a time and return to the camp marker. Stand inside a beacon ring to charge it; nearby creatures pause the timer. Lookout floors spend mission coins and add a shooting defender."],["Meet the guardians","Rabbits run quickly. A shield turtle blocks shots from its front, so move around it. Mushroom healers help nearby creatures. Watch for Boar charges, the Tortoise\u2019s open shield and the Stag calling friends onto new lanes."]],i=n[t];this.shell.message(""),this.shell.screen(i[0],i[1],[...t>0?[{label:"Previous tip",run:()=>this.help(e,t-1)}]:[],...t<n.length-1?[{label:"Next tip",run:()=>this.help(e,t+1)}]:[],{label:"All tips",run:()=>this.helpTopics(e)},{label:"Done",run:e}],e),this.shell.message("Tip "+(t+1)+" of "+n.length),t===4&&this.addAdAllowance();let r=t===3?wt.bram:wt.tilly;this.shell.portrait(r.portrait,r.name)}helpTopics(e){this.shell.screen("How to play","Pick a tip whenever you need a hand.",[{label:"Done",run:e}],e),["Ride with your pony","Gather and recruit","Build a safe village","Forge stronger bows","Finish your mission","Carry the light","Meet the guardians"].forEach((t,n)=>this.shell.addButton({label:t,run:()=>this.help(e,n)}));for(let t of Object.keys(rn))this.shell.addButton({label:rn[t].title,run:()=>this.tacticPage(t,()=>this.helpTopics(e))});this.shell.addButton({label:"My learned skills",run:()=>this.lessonJournal(()=>this.helpTopics(e))})}tacticPage(e,t){this.shell.screen(rn[e].title,rn[e].text,[{label:"All tips",run:t}],t),this.shell.portrait(wt.tilly.portrait,wt.tilly.name)}lessonJournal(e){let t=this.session.account.tutorial?.learned??[];this.shell.screen("Tilly\u2019s riding journal",t.length+"/10 skills tried on your adventures. Pick a skill to read its tip.",[{label:"Back",run:e}],e);for(let n of Object.keys(Vt))this.shell.addButton({label:Vt[n].title+(t.includes(n)?" \xB7 Learned":" \xB7 Read tip"),run:()=>this.lessonPage(n,e)})}lessonPage(e,t){let i=this.session.account.tutorial?.learned.includes(e)??!1?"You have already done this through real play.":"Try this in story mission "+Vt[e].at+" or a later mission with the same activity. Your progress saves as you play.";this.shell.screen(Vt[e].title,(e==="ride"&&this.session.account.journey.settings.tapOnly?this.ridingTip():Vt[e].text)+`

`+i,[{label:"My lessons",run:()=>this.lessonJournal(t)}],()=>this.lessonJournal(t));let r=e==="bows"?wt.bram:wt.tilly;this.shell.portrait(r.portrait,r.name)}friendPage(e){let t=wt[e];this.shell.screen(t.name,t.description,[{label:"Storybook",run:()=>this.storybook()}],()=>this.storybook()),this.shell.portrait(t.portrait,t.name)}storybook(){let e=this.session.account.journey;this.shell.screen("Crownwood storybook","Read the village\u2019s story again whenever you like.",[{label:"Home",run:()=>this.home()}],()=>this.home()),this.shell.addButton({label:"The missing light",run:()=>this.shell.screen("The missing light","A playful storm scattered the woodland\u2019s three lights. Tilly, Bram, the guardian and a brave little pony set out to find them. Every new friend brings the beacons closer to home.",[{label:"Back to storybook",run:()=>this.storybook()}],()=>this.storybook())}),Nt.forEach((t,n)=>this.shell.addButton({label:t.endingTitle,disabled:!e.completed.includes(t.last),run:()=>this.chapterStory(n,!0)}));for(let t of Object.keys(wt))this.shell.addButton({label:"Meet "+wt[t].name,run:()=>this.friendPage(t)});for(let t of Object.keys(Vi))this.shell.addButton({label:Vi[t].title,disabled:!vs(this.session.account)||!xs(this.session.account,this.content,t),run:()=>this.showStoryBeat(t,{kind:"storybook"},()=>this.storybook())})}chapterStory(e,t=!1){let n=Nt[e];this.shell.setScene(e===2?Sr.finale:n.image),this.audio.select(e===2?"finale":"home"),this.audio.resume();let i=async()=>{await this.shell.task(async()=>{await this.session.journey({kind:"story",id:"chapter-"+(e+1)})})&&(t?this.storybook():e===2?this.credits(()=>this.map(2)):this.returnToMap())};if(this.shell.screen(n.endingTitle,n.ending,[{label:t?"Back to storybook":e===2?"The end \xB7 credits":"Continue journey",run:i},{label:"Skip story",run:i}]),e===2)this.shell.illustration(Sr.finale,"All three restored lights and the friends reunited.",!0);else{let r=e===0?wt.bram:wt.tilly;this.shell.portrait(r.portrait,r.name),this.shell.illustration(n.image,n.name+" illustration")}}ridingTip(){return this.session.account.journey.settings.tapOnly?"Tap a place on the ground to ride there. Drags do not steer or change your route. WASD / arrow keys still work. Follow the floating arrow.":"Drag on the battlefield to steer. You can also tap the ground to ride there, or use WASD / arrow keys. Follow the floating arrow to your next useful task."}settings(e){let t=this.session.account.journey.settings;this.shell.screen("Make yourself comfortable","Music: "+(t.musicMuted?"off":"on")+" \xB7 Sound effects: "+(t.effectsMuted?"off":"on")+`
Reduced motion: `+(t.reducedMotion?"on \u2014 steadier guidance":"off"),[{label:t.musicMuted?"Turn music on":"Turn music off",run:()=>this.shell.task(async()=>{await this.session.journey({kind:"settings",musicMuted:!t.musicMuted,reducedMotion:t.reducedMotion}),this.applySettings(),this.settings(e)}).then(()=>{})},{label:t.effectsMuted?"Turn sound effects on":"Turn sound effects off",run:()=>this.shell.task(async()=>{await this.session.journey({kind:"settings",musicMuted:t.musicMuted,reducedMotion:t.reducedMotion,effectsMuted:!t.effectsMuted}),this.applySettings(),this.settings(e)}).then(()=>{})},{label:"Reduced motion \xB7 "+(t.reducedMotion?"on":"off"),run:()=>this.shell.task(async()=>{await this.session.journey({kind:"settings",musicMuted:t.musicMuted,reducedMotion:!t.reducedMotion}),this.applySettings(),this.settings(e)}).then(()=>{})},{label:"Tap-only \xB7 "+(t.tapOnly?"on":"off"),run:()=>this.shell.task(async()=>{await this.session.journey({kind:"settings",musicMuted:t.musicMuted,reducedMotion:t.reducedMotion,tapOnly:!t.tapOnly}),this.applySettings(),this.settings(e)}).then(()=>{})},{label:"Credits",run:()=>this.credits(()=>this.settings(e))},{label:"Back",run:e}],e),this.shell.addDetails("Riding controls",this.ridingTip()),this.shell.addDetails("About your saved progress","Progress and simulated purchases stay in this browser. Clearing site data removes them. Nothing is sent to a player database.")}credits(e){this.shell.screen("Made for the woodland",`Crownwood Campaign

Three.js \u2014 MIT license
Baloo 2 \u2014 SIL Open Font License

Original generated illustrations, models, music and sound effects. No real ads or payments are connected.`,[{label:"Back",run:e}],e)}parentGate(){let e=12+Math.floor(Math.random()*8),t=7+Math.floor(Math.random()*6);this.shell.screen("For grown-ups",`Local purchase and ad simulators. Everything is TEST ONLY and cannot charge money.

To enter, answer `+e+" + "+t+".",[{label:"Enter parent area",run:()=>Number(n.value)===e+t?this.shop():this.shell.message("That answer does not match. Please try again.")},{label:"Back home",run:()=>this.home()}],()=>this.home());let n=this.shell.input("Your answer","number")}shop(){this.stop();let e=this.session.account;this.shell.screen("Local test shop",`SIMULATED \xB7 NO CHARGE

No real store or advertiser is connected. Simulated items only. No real charge.

`+this.totals()+`
Automatic ads: `+(Rr(e,"remove-ads")?"removed":"enabled between eligible missions"),[{label:"Restore test purchases",run:()=>this.shell.task(async()=>{await this.billing.restore(),this.shop(),this.shell.message("Local ownership restored. Resources were not granted again.")}).then(()=>{})},{label:"Home",run:()=>this.home()}],()=>this.home()),this.shell.addText("Test items");for(let[n,i]of Object.entries(gn)){let r=e.purchases.find(a=>a.product===n&&a.status==="pending"),o=n==="lives-refill"&&e.lives.count===5&&!r;this.shell.addButton({label:o?"Lives are full \xB7 5/5":(r?yn(r).name:i.name)+(r?" \xB7 pending":i.kind==="permanent"&&Rr(e,n)?" \xB7 owned":" \xB7 TEST"),disabled:o||i.kind==="permanent"&&Rr(e,n),run:()=>r?this.purchase(r):this.offer(n)})}this.addAdAllowance(),this.shell.addText("Free help \xB7 no test purchase needed"),this.addAdOffer("Preview ad \xB7 no reward","preview","preview:"+on(),()=>this.shop()),this.addAdOffer("Optional ad \xB7 +1 life","life","life:"+on(),()=>this.shop()),this.shell.addButton({label:"Free rest \xB7 refill lives",run:()=>this.shell.task(async()=>{await this.session.execute({kind:"free-rest"}),this.shop()}).then(()=>{})}),this.shell.addText("Journey management"),this.shell.addButton({label:"Start a new journey",run:()=>this.confirmReset()}),this.shell.addButton({label:"All test receipts \xB7 "+e.purchases.length,run:()=>this.purchaseHistory()});let t=e.purchases.filter(n=>n.status==="approved").slice(-6);t.length&&this.shell.addText("Test receipts \xB7 refunds never remove unrelated earned currency.");for(let n of t)this.shell.addButton({label:"Refund "+yn(n).name+(t.filter(i=>yn(i).name===yn(n).name).length>1?" \xB7 receipt #"+(e.purchases.findIndex(i=>i.id===n.id)+1):""),run:()=>this.shell.task(async()=>{await this.billingTest.refundTest(n.id),this.shop()}).then(()=>{})})}purchaseHistory(e=0){let t=qd(this.session.account,e);this.shell.screen("All test receipts",`SIMULATED \xB7 NO CHARGE

Page `+(t.page+1)+" of "+t.pages+" \xB7 "+t.total+" receipts. Open a receipt to inspect its saved benefit or refund an approval.",[{label:"Newer receipts",disabled:t.page===0,run:()=>this.purchaseHistory(t.page-1)},{label:"Older receipts",disabled:t.page+1===t.pages,run:()=>this.purchaseHistory(t.page+1)},{label:"Back to shop",run:()=>this.shop()}],()=>this.shop()),t.total||this.shell.addText("No local test requests yet.");for(let{purchase:n,number:i}of t.entries){let r=yn(n);this.shell.addSection("#"+i+" \xB7 "+r.name+" \xB7 "+n.status,new Date(n.createdAt).toISOString().slice(0,16).replace("T"," ")+" UTC").append(this.shell.button({label:"Open receipt #"+i,run:()=>this.purchaseReceipt(n.id,t.page)}))}}purchaseReceipt(e,t){let n=this.session.account.purchases.find(r=>r.id===e);if(!n){this.purchaseHistory(t);return}let i=yn(n);this.shell.screen(i.name+" \xB7 receipt",`SIMULATED \xB7 NO CHARGE

Status: `+n.status+`
`+Er(n.product,i),[{label:"All test receipts",run:()=>this.purchaseHistory(t)},{label:"Back to shop",run:()=>this.shop()}],()=>this.purchaseHistory(t)),this.shell.addDetails("Receipt details","Request: "+n.id+`
Created: `+new Date(n.createdAt).toISOString()+`
Catalog version: `+i.catalogVersion),n.status==="pending"&&this.shell.addButton({label:"Open pending request",run:()=>this.purchase(n)}),n.status==="approved"&&this.shell.addButton({label:"Refund "+i.name,run:()=>this.shell.task(async()=>{await this.billingTest.refundTest(n.id),this.purchaseReceipt(e,t)}).then(()=>{})}),n.refund&&this.shell.addText("Refund saved. Revoked "+n.refund.gemsRevoked+" Gems and "+n.refund.crownsRevoked+" Crowns. Already spent: "+n.refund.gemsAlreadySpent+" Gems and "+n.refund.crownsAlreadySpent+" Crowns. Earned resources stay safe.")}addAdOffer(e,t,n,i){let r=this.shell.addButton({label:e,run:()=>this.showAd(t,n,i)}),o=this.shell.addActionReason(r);this.shell.bindStatus(()=>{let a=Es(this.session.account,t,n,Date.now());r.disabled=!a.allowed,o.hidden=a.allowed,o.textContent!==a.reason&&(o.textContent=a.reason)})}addAdAllowance(){let e=this.shell.addDetails("Today\u2019s simulator allowance",""),t=e.querySelector("p");this.shell.bindStatus(()=>{let n=[["life","Life"],["crowns","Crowns"],["continue","Continue"],["preview","Preview"]],i=Date.now(),r=this.session.account,o=Jo(r,"preview",i).limit,a=n.map(([l,h])=>{let d=Jo(r,l,i);return h+": "+d.remaining+"/"+d.limit+" left"}),c="Up to "+o+` completed simulations of each kind per local UTC day. Skip, cancel, error or interruption uses no allowance.

`+a.join(`
`)+`

Resets at midnight UTC using this device\u2019s saved clock. No real ads or payments.`;t.textContent!==c&&(t.textContent=c)})}offer(e){this.servicesPresenter.offer(e,t=>this.purchase(t),()=>this.shop())}purchase(e){this.servicesPresenter.purchase(e,()=>this.shop(),()=>this.shop())}confirmReset(){this.shell.screen("Start again from the glade?","This clears the active battle and story unlocks. Your village, test purchases, resources, settings and best mastery stay. Already-earned rewards cannot be claimed twice.",[{label:"Start new journey",run:()=>this.shell.task(async()=>{await this.session.journey({kind:"new-journey"}),this.game=void 0,this.home()}).then(()=>{})},{label:"Keep my journey",run:()=>this.shop()}])}showAd(e,t,n){this.ads.showRewarded(e,t,n)}frame(e){this.shell.refreshStatus(e);let t=Math.max(0,Math.min(.25,(e-this.lastFrame)/1e3));this.lastFrame=e;let n=this.session.account.lives;if(!this.writeBlocked&&!this.refreshingLives&&Date.now()-this.lastLifeRefresh>=3e4&&n.count<5&&Date.now()-n.anchor>=As&&(this.refreshingLives=!0,this.lastLifeRefresh=Date.now(),this.session.execute({kind:"refresh"}).then(()=>{let i=this.shell.root.dataset.screen;this.shell.visible&&i==="Crownwood"?this.home():this.shell.visible&&Nt.some(r=>r.name===i)?this.map(this.selectedRegion):this.shell.visible&&i?.startsWith("Mission ")&&this.briefing(Number(i.match(/^Mission (\d+)/)?.[1]))},i=>this.shell.message(String(i))).finally(()=>{this.refreshingLives=!1})),this.running&&!this.graphicsLost&&!this.saving&&!this.writeBlocked&&!document.hidden&&this.game){for(this.accumulator+=t;this.accumulator>=1/60;){this.game.tick(1/60,this.controls.direction(this.game.state.player.position)),this.accumulator-=1/60;for(let i of this.game.events)i.type!=="win"&&i.type!=="lose"&&this.audio.play(i.type);for(let i of this.game.state.enemies)i.hp>0&&!this.heardBosses.has(i.id)&&this.content.enemies.some(r=>r.id===i.definition&&r.model==="boss")&&(this.heardBosses.add(i.id),this.audio.play("boss"))}this.saveTimer+=t,["victory","defeat"].includes(this.game.state.phase)&&!this.resultShown?(this.running=!1,this.saveBattle().then(i=>{i&&this.results()})):this.saveTimer>=1&&(this.saveTimer=0,this.saveBattle())}else this.accumulator=0;if(!this.graphicsLost&&!this.shell.visible&&this.world&&this.game&&this.hud&&this.controls){let i=Vo(this.content,this.game.state,this.session.account.tutorial?.learned),r=Cm(this.content,this.game.state);this.hud.lessonHint=r?"Tilly: "+r:i?"Tilly: "+(i==="ride"&&this.session.account.journey.settings.tapOnly?"Tap a place to ride toward the arrow.":Vt[i].hint):"",this.world.render(this.game.state,this.game.getGuide(),this.running&&!this.saving?t:0),this.hud.update(this.game.state,this.game.getGuide(),this.world,this.controls.visual)}requestAnimationFrame(i=>this.frame(i))}};async function i_(){let s=await md(),e=new Cc(s);document.querySelector(".loading")?.remove();try{await e.start()}catch(t){e.shell.screen("Unable to open local progress",(t instanceof Error?t.message:"Local storage could not open.")+`

No records were reset. Reopen this browser or reload to try again. Clearing its site data removes local progress and TEST purchases.`,[{label:"Reload",run:()=>location.reload()}])}}i_().catch(s=>{let e=document.querySelector(".loading span");e&&(e.textContent=s instanceof Error?s.message:"Unable to load. Reload to retry.")});
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
