'use strict'
const $=id=>document.getElementById(id)
const strokes={
 book:'<path d="M12 6C8 3 4 4 2 4v15c3-1 7-1 10 1 3-2 7-2 10-1V4c-2 0-6-1-10 2Zm0 0v14"/>',
 library:'<path d="M3 3h4v18H3zM10 3h3v18h-3zM15 5l4-1 3 16-4 1zM3 7h4m-4 9h4"/>',
 music:'<path d="M9 18V5l12-3v13M9 9l12-3"/><ellipse cx="5.6" cy="18" rx="3.4" ry="2.8"/><ellipse cx="17.6" cy="15" rx="3.4" ry="2.8"/>',
 history:'<path d="M2 9h20L12 3 2 9Zm3 3v6m5-6v6m4-6v6m5-6v6M3 21h18"/>',
 capital:'<path d="M3 3v18h18M6 14l5-6 4 3 6-7M8 17v-2m5 2v-4m5 4v-6"/>',
 science:'<path d="M3 11 17 3l4 7-16 5Zm9-5 3 6m-4 2-5 8m6-8 5 8m-5-8v5M1 14l1 2M19 2l3 6"/>',
 thought:'<path d="M4 20C2 10 7 5 21 3c-1 15-6 19-17 17Zm-2 2 13-13m-6 6v-5m0 5h6"/>',
 life:'<path d="M20 11c-3 3-7 8-9 10l-5-2-2-5 10-10c5-4 11 1 6 7ZM2 22l12-12m-2 4h6M8 16v-5"/>',
 on:'<path d="M3 10v4m4-8v12M12 3v18m5-15v12m4-8v4"/>',
 mute:'<path d="M3 9h4l6-5v16l-6-5H3zm14 1 5 5m-5 0 5-5"/>',
 dusk:'<path d="M2 17h20M6 21h12M3 13h2m14 0h2M5 5l2 2m10 0 2-2M12 2v3M7 16a5 5 0 1 1 10 0"/>',
 night:'<path d="M20 15A9 9 0 0 1 9 3a9.3 9.3 0 1 0 11 12ZM18 2v6m-3-3h6"/>',
 morning:'<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
 rain:'<path d="M5 15A4.6 4.6 0 1 1 6 6a6 6 0 0 1 12 1 4 4 0 0 1 1 8M9 14l-2 6m6-5-2 7m6-8-2 6"/>',
 snow:'<path d="M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3m-6 16 3-3 3 3M4 11l4-1-1-4m10 12-1-4 4-1M7 18l1-4-4-1m16-2-4-1 1-4"/>',
 map:'<path d="m2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3V6Zm7-3v15m6 3V6"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
 reset:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/><circle cx="12" cy="12" r="3"/>',
 play:'<path d="M5 3.5Q5 2 7 3l14 8q1.5 1 0 2L7 21q-2 1-2-.5Z" fill="currentColor" stroke="none"/>',
 pause:'<path stroke-width="4" d="M7 4v16M17 4v16"/>',close:'<path d="m5 5 14 14M5 19 19 5"/>',
 mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0m-7 7v4m-4 0h8"/>',
 hear:'<path d="M3 17v-5a9 9 0 1 1 18 0v5M3 14h4v7H5a2 2 0 0 1-2-2zm18 0h-4v7h2a2 2 0 0 0 2-2Z"/>',
 star:'<path d="M12 2l2.9 6.7L22 10l-5.3 5 .9 7-5.6-3.5L5.7 22l1-7L2 10l7-1.3Z"/>'
}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+strokes[k]+'</svg>'
const faculties=[
 ['music','音乐与艺术学院','1893，两个世界的黄昏',.167,.555,.235,.383,'湖畔音乐厅'],
 ['history','历史与文明学院','在北京，谁来告诉你天晚了？',.162,.295,.235,.194,'钟楼'],
 ['capital','资本与商业学院','从一车煤到一小时算力',.55,.272,.76,.387,'穹顶大厅'],
 ['science','科学与技术学院','假如机器能接完你的下一句话',.867,.24,.767,.178,'天文台'],
 ['thought','哲学与心理学院','一把伞，能往旁边偏多少？',.867,.602,.766,.65,'玻璃花房'],
 ['life','生命与情感学院','等我们同岁的时候',.528,.732,.263,.662,'湖边木屋']
]
let mem={};function getStore(key,fallback){try{return JSON.parse(localStorage.getItem('renaissance-visitor-1.'+key))??mem[key]??fallback}catch{return mem[key]??fallback}}
function put(key,value){mem[key]=value;try{localStorage.setItem('renaissance-visitor-1.'+key,JSON.stringify(value));return true}catch{return false}}
let toastID
function toast(txt){$('tip').textContent=txt;$('tip').classList.add('show');clearTimeout(toastID);toastID=setTimeout(()=>$('tip').classList.remove('show'),2050)}
const moods={dusk:'暮色',night:'星夜',rain:'听雨',snow:'初雪',morning:'晨光'}
const bg=$('water'),talk=$('talk'),phrase=$('phrase'),page=$('page')
let sky=getStore('sky','dusk'),audioOn=false
function ambient(){
 $('sound').innerHTML=icon(audioOn?'on':'mute');$('sound').title=audioOn?'关闭环境声':'开启环境声'
 $('sound').setAttribute('aria-label',$('sound').title);$('sound').setAttribute('aria-pressed',audioOn)
 if(!audioOn){bg.pause();return}
 let file=sky==='rain'?'rain.mp3':'lake.mp3'
 if(bg.getAttribute('src')!==file)bg.src=file
 bg.volume=sky==='rain'?.35:.49
 if(talk.paused&&phrase.paused&&(!$('movie')||$('movie').paused))bg.play().catch(e=>{if(e.name!=='AbortError'){audioOn=false;ambient();toast('请再次轻触声音键')}})
}
$('sound').onclick=()=>{audioOn=!audioOn;ambient();toast(audioOn?(sky==='rain'?'雨声已开启':'湖畔环境声已开启'):'已关闭环境声')}
function showSky(s){$('sky').hidden=!s;$('mood').setAttribute('aria-expanded',s)}
function weather(next){
 sky=Object.hasOwn(moods,next)?next:'dusk';document.body.dataset.sky=sky;put('sky',sky)
 $('mood').innerHTML=icon(sky)+'<span>'+moods[sky]+'</span>'
 $('mood').title=moods[sky]+' · 切换时光与天气'
 $('sky').innerHTML=Object.entries(moods).map(([k,v])=>'<button class="'+(sky===k?'active':'')+'" data-m="'+k+'">'+icon(k)+v+'</button>').join('')
 showSky(false);ambient()
}
weather(sky)
$('mood').onclick=()=>showSky($('sky').hidden)
$('sky').onclick=e=>{let b=e.target.closest('[data-m]');if(b)weather(b.dataset.m)}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#mood,#sky'))showSky(false)})
for(const k of ['plus','minus','reset'])$(k).innerHTML=icon(k)
$('guide').innerHTML=icon('map')+'<span>校园导览</span>'
$('library').innerHTML=icon('library')+'<span>我的图书馆</span>'
$('go').innerHTML=icon('play')
const pins=faculties.map(([id,name],i)=>{
 let b=document.createElement('button');b.className='pin'
 b.innerHTML='<span class="badge">'+icon(id)+name+'</span><i></i><strong></strong>'
 b.onclick=()=>visit(i); $('pins').append(b);return b
})
let W,H,bw,bh,mob,X=0,Y=0,Z=1,tx=0,ty=0,tz=1,ani=0,travel=0
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
let pos=i=>faculties[i].slice(mob?5:3,mob?7:5)
const world=$('world'),fi=$('field'),canvas=$('atmos'),ctx=canvas.getContext('2d')
function draw(){
 world.style.transform='translate3d('+X+'px,'+Y+'px,0) scale('+Z+')'
 pins.forEach((p,i)=>{
  const [u,v]=pos(i),x=u*bw*Z+X,y=v*bh*Z+Y
  let edge=p.offsetWidth/2+7
  p.style.left=clamp(x,edge,W-edge)+'px';p.style.top=y+'px';p.style.setProperty('--top',y+'px');p.dataset.row=Z<1.08&&i!==0&&i!==4&&i!==5&&(!mob||i!==2)?'high':'low'
  let show=x>10&&x<W-10&&y>45&&y<H-12
  p.style.visibility=show?'visible':'hidden'
 })
 $('home').classList.toggle('zoomed',Z>1.025)
 $('minus').disabled=tz<=1.001;$('plus').disabled=tz>=2.79
}
function adjust(x,y,z,instant=false){
 tx=clamp(x,W-bw*z,0);ty=clamp(y,H-bh*z,0);tz=z
 cancelAnimationFrame(ani)
 let start=performance.now(), sx=X,sy=Y,sz=Z
 let dur=instant||matchMedia('(prefers-reduced-motion:reduce)').matches?0:560
 function step(now){let d=dur?clamp((now-start)/dur,0,1):1,a=d*d*(3-2*d)
  X=sx+(tx-sx)*a;Y=sy+(ty-sy)*a;Z=sz+(tz-sz)*a;draw()
  if(d<1)ani=requestAnimationFrame(step)
 }
 step(start)
}
function overview(now=false){adjust((W-bw)/2,(H-bh)/2,1,now)}
function resize(){W=fi.clientWidth;H=fi.clientHeight;mob=matchMedia('(max-aspect-ratio: 9/10)').matches
 if(mob){bw=Math.max(W,Math.min(W*1.13,H*.557));bh=Math.max(H,Math.min(H*1.095,W/.557))}
 else{bw=Math.max(W,Math.min(W*1.115,H*1.6));bh=Math.max(H,Math.min(H*1.105,W/1.6))}
 world.style.width=bw+'px';world.style.height=bh+'px'
 canvas.width=W;canvas.height=H;overview(true)
}
resize();addEventListener('resize',resize);document.fonts.ready.then(draw)
function zoom(k,x=W/2,y=H/2,now=false){let z=clamp((now?Z:tz)*k,1,2.8);if(z<=1)return overview(now)
 adjust(x-(x-(now?X:tx))*z/(now?Z:tz),y-(y-(now?Y:ty))*z/(now?Z:tz),z,now)}
$('minus').onclick=()=>zoom(1/1.4);$('plus').onclick=()=>zoom(1.4)
$('reset').onclick=()=>overview()
fi.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015),e.clientX,e.clientY,true)}
const pointers=new Map()
let down=0,didMove=false,tap=0
function measure(){let [a,b]=[...pointers.values()];if(!b)return [...a,1];return [(b[0]+a[0])/2,(b[1]+a[1])/2,Math.hypot(b[0]-a[0],b[1]-a[1])||1]}
fi.onpointerdown=e=>{if(e.button!==0)return;fi.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);down=performance.now();didMove=pointers.size>1}
fi.onpointermove=e=>{if(!pointers.has(e.pointerId))return
 let [x,y,r]=measure();pointers.set(e.pointerId,[e.clientX,e.clientY]);let [a,b,d]=measure(),z=clamp(Z*d/r,1,2.8)
 if(Math.abs(a-x)+Math.abs(b-y)>1)didMove=true
 adjust(a-(x-X)*z/Z,b-(y-Y)*z/Z,z,true)
}
fi.onpointercancel=e=>pointers.delete(e.pointerId)
fi.onpointerup=e=>{pointers.delete(e.pointerId);if(!didMove&&performance.now()-down<330&&!pointers.size){
 const u=(e.clientX-X)/bw/Z,v=(e.clientY-Y)/bh/Z
 let i=faculties.findIndex((f,j)=>{const [x,y]=pos(j);return Math.abs(x-u)<(mob?.15:.084)&&v>y-.04&&v<y+(mob?.062:.084)})
 if(i!==-1){visit(i);return}
 if(performance.now()-tap<320){Z>1.1?overview():zoom(1.8,e.clientX,e.clientY);tap=0}else tap=performance.now()
}}
document.addEventListener('keydown',e=>{if(page.open)return
 if(e.key==='Escape'){showSky(false);overview()}
 else if(['+','='].includes(e.key))zoom(1.4)
 else if(e.key==='-')zoom(.71);else if(e.key==='0')overview()
 else if(e.key.startsWith('Arrow')){e.preventDefault();let a=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].indexOf(e.key),z=Math.max(1.3,tz);adjust(tx-bw*(z-tz)/2+[130,-130,0,0][a],ty-bh*(z-tz)/2+[0,0,120,-120][a],z)}
})
const dust=Array.from({length:360},()=>[Math.random(),Math.random(),Math.random(),Math.random()])
let last=0
function scene(time){requestAnimationFrame(scene);if(document.hidden||time-last<45||page.open)return;last=time
 ctx.clearRect(0,0,W,H);let t=time/1000
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return
 if(sky==='rain'||sky==='snow'){
  let rain=sky==='rain'
  ctx.strokeStyle='rgba(181,216,242,.42)';ctx.fillStyle='#fffdf2bc';ctx.beginPath()
  for(let [u,v,d,q] of dust){let y=(v*H+t*(rain?350+470*d:21+55*d))%(H+30)-15,x=(W+u*W+(rain?-y*.15:24*Math.sin(t*.85+q*27)))%W
   if(rain){ctx.moveTo(x,y);ctx.lineTo(x-2*d,y+12*d)}else{ctx.moveTo(x,y);ctx.arc(x,y,1.7*d+.45,0,6.29)}
  }rain?ctx.stroke():ctx.fill()
 }else{
  for(let [u,v,d,q] of dust.slice(0,sky==='night'?120:54)){
   let x=u*W+12*Math.sin(q*35+t*.42),y=(.37+.61*v)*H+16*Math.cos(t*.37+d*10)
   ctx.globalAlpha=(.5+.5*Math.sin(t*1.45+q*23))*(.3+.7*d);ctx.fillStyle='#ffe59e';ctx.shadowBlur=8;ctx.shadowColor='#ffce52'
   ctx.beginPath();ctx.arc(x,y,.65+1.45*q,0,6.29);ctx.fill()
  }ctx.shadowBlur=0;ctx.globalAlpha=1
 }
 // Light ripples around the boat and in the open water
 let bx=X+bw*Z*(mob?.49:.61),by=Y+bh*Z*(mob?.595:.519)
 for(let k=0;k<3;k++){let q=(t*.245+k/3)%1;ctx.strokeStyle='rgba(255,221,162,'+(.32*Math.sin(Math.PI*q))+')'
 ctx.beginPath();ctx.ellipse(bx,by,(.023+q*.053)*bw*Z,3+q*9*Z,0,.22,2.96);ctx.stroke()}
}
requestAnimationFrame(scene)
