'use strict'
const inside=$('inside')
let progress=getStore('progress',{}),stars=getStore('stars',[]),notes=getStore('notes',{}),savedAt=getStore('play',0)
let active=-1,opener,chosen=-1,timer,cache={},stopAt=26,rec=null,recStream,recordUrl,parts=[],pending=false
let safe=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))
const dates=()=>new Date().toLocaleString('zh-CN',{hour12:false})
const timestamp=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0')
const chaps=[[0,'哪一句像句号？'],[67.74,'用钢琴比一比'],[104.98,'留一个音给你'],[143.26,'英国管的声音'],[169.82,'管乐与弦乐的交接'],[234.72,'一分钟完整聆听'],[296.4,'你的回家']]
const prompts=[
 '闭上眼睛，第二句落下时，你先想起了哪里？',
 '如果要把今天的城市留给一百年后，你会录下哪一种声音？',
 '下次看到一笔巨额订单，你最想追问哪一项收入或成本？',
 '有哪一句话，你宁愿让 AI 停下来听，也不想让它替你说完？',
 '有哪一次，你既没有为难自己，也给别人留了一点温暖？',
 '等你也四十五岁了，我想让你知道，今天的我……'
]
const learn=[
 {ask:'两句中，哪一句更像一个句号？',a:['第一句','第二句','我还听不出区别'],b:['再试一次，在第一句停下时轻轻哼住末音。它停在降 E，给下一句留着位置。','第二句落回降 D，像脚重新踩到了地面。第一句停在降 E，把这份安定留到了后面。','试着只比较每句最后的长音。第一句是降 E，第二句是降 D。再听一遍，留意自己在哪里松了口气。']},
 {ask:'假如只许带回一段声音，你会站在哪里？',a:['音乐厅最后一排','北京钟楼下','新铺好的铁轨边'],b:['一次谢幕把陌生人聚在一起。你能否听出，最先拍手的是一个人，还是一群人？','城里的人未必认识彼此，却会为同一个声音停下手中的活。比起表盘，钟声还多做了什么？','列车能否按时相遇，需要沿线的人对时间形成共同认识。如果各地的正午都不同，车站该怎么约定？']},
 null,
 {ask:'下一句，你会让机器怎么接？',a:['想起了故乡。','想起了一个人。','先别接，等我说完。'],b:['“故乡”很顺口。可同样的音乐，有人听到的是出发。一个自然的续句，能替你证明自己此刻在想什么吗？','你心里可能已经有了那个人的名字。只靠这半句话，模型并没有足够的信息知道是谁。','停顿也能传递信息。你已经替工具选好了边界。它可以提供词句，但什么时候开口，要先听你的意思。']},
 {ask:'如果雨下得更大，而你也已经累了呢？',a:['把伞偏过去','一起走到屋檐下','告诉她哪里能避雨'],b:['你愿意分担一点雨水。若她说不用，也可以让伞回到原处。','你改了两个人所处的位置。关心别人，有时候可以从找一个双方都舒服的地方开始。','如果这就是你今天的余力，指一指路，也是一种照顾。']},
 null
]
const url=(href,label)=>'<a target="_blank" rel="noopener noreferrer" href="'+href+'">'+label+'</a>'
function refs(list){return '<details><summary>延伸阅读与出处</summary>'+list.map(a=>'<p>'+a+'</p>').join('')+'</details>'}
function quiz(i){let q=learn[i];return '<section class="question"><h3>'+q.ask+'</h3><div class="picks">'+q.a.map((a,j)=>'<button data-pick="'+j+'">'+a+'</button>').join('')+'</div><div id="response" aria-live="polite"></div></section>'}
function lesson(i){
 if(i===0)return `<p class="lead">先别看答案。把耳机戴好，听两句话。哪一句说完，你才舍得呼出那口气？</p>
 <section class="player"><div class="pTop"><button id="listen" aria-label="播放整堂导赏">${icon('play')}</button><div><small>德沃夏克 · 第九交响曲《自新大陆》</small><b id="playing">中文导赏 · 哪一句像句号？</b></div></div>
 <div class="scrub"><span id="time">00:00</span><input id="seek" aria-label="导赏进度" min="0" max="334.3" value="0" type="range" step=".1"><span>05:34</span></div>
 <details><summary>选听七个片段</summary>${chaps.map(([s,n],j)=>'<button class="chap" data-chap="'+j+'">'+timestamp(s)+'　'+n+'</button>').join('')}</details></section>
 <p class="muted"><a href="largo.mp3" target="_blank" rel="noopener">单独播放导赏</a>　<a href="motif.mp3" target="_blank" rel="noopener">旋律片段</a></p>
 <h3>只听旋律，试着找到句号</h3>
 <div class="phrases">${['第一句','第二句','连听两句'].map((v,j)=>'<button data-phrase="'+j+'">'+icon('play')+v+'</button>').join('')}</div>
 <div class="track" id="phraseTime"></div>
 ${quiz(0)}
 <h3>他在纽约听见了什么？</h3>
 <p>1893 年 12 月 16 日，安东·塞德尔在纽约卡内基音乐厅指挥了这部新作。翻开当年的节目单，你会看到一个意外的数字。今天的第九交响曲，当时列作第五。</p>
 <p>德沃夏克从波希米亚来到纽约，出任美国国家音乐学院院长。在那里，学生哈里·伯利唱给他听的非裔美国人灵歌，让他听见了一种口耳相传的音乐。他把在美国的见闻带进创作。至于你从英国管的独奏里听见了哪一座故乡，那一部分属于你。</p>
 <p class="pull">把音乐厅的门推开。另一座城市，也有人在等一声响。</p>
 ${refs([url('https://www.themorgan.org/music-manuscripts-and-printed-music/230471','摩根图书馆 · 1893 年首演节目单馆藏记录'),url('https://www.bso.org/works/dvorak-symphony-no-9-from-the-new-world','波士顿交响乐团 · 乐曲解说'),url('https://www.dvoraknyc.org/bio','纽约德沃夏克协会 · 生平与美国时期'),'中文导赏采用合成旁白、钢琴示范与乐团录音选段。'+url("https://commons.wikimedia.org/wiki/File:Antonin_Dvorak_-_symphony_no._9_in_e_minor_%27from_the_new_world%27,_op._95_-_ii._largo.ogg","Musopen · Largo 录音")+'。钢琴示范使用 Alexander Holm 的 '+url('https://tonejs.github.io/audio/salamander/','Salamander Grand Piano V3')+' 采样，经过变调和重排，采用 '+url('https://creativecommons.org/licenses/by/3.0/','CC BY 3.0')+' 许可。'])}`
 if(i===1)return `<p class="lead">想象两次日落。它们同在 1893 年，隔着大洋，也隔着时差。</p>
 <h3>纽约的黄昏</h3><p>你在音乐厅门口接过一张节目单。那天，除了德沃夏克的新交响曲，观众还听了门德尔松的《仲夏夜之梦》选段与勃拉姆斯的小提琴协奏曲。我们今天记得的那次首演，当时只是一个长夜的一部分。</p>
 <h3>北京的黄昏</h3><p>换到钟鼓楼附近的胡同。清代的鼓楼用时辰香计时，主鼓与群鼓负责报更。文献记述，入夜定更要击鼓一百零八声。街巷里没有一张共同的节目单，却有一套人人都听得见的作息。</p>
 <p class="pull">前一种声音，把人留在座位上。后一种声音，把人送回家。</p>
 ${quiz(1)}
 <h3>城外还有第三种声音</h3><p>1893 年 5 月，北洋官铁路局继续向山海关方向铺轨。铁路此时还没有修到北京城边的马家堡。想听这条线上的汽笛，就得把镜头往东移。</p>
 ${refs([url('https://www.themorgan.org/music-manuscripts-and-printed-music/230471','纽约 · 首演曲目记录'),url('https://wwj.beijing.gov.cn/bjww/362760/362770/1757494/index.html','北京市文物局 · 浅记北京鼓楼'),url('https://wwj.beijing.gov.cn/bjww/resource/cms/article/362762/515634/2018071114334566330.pdf#page=82','北京市文物局 · 京唐胥铁路沿革')])}`
 if(i===2)return `<p class="lead">给一条新铁路估值，你会先数铺了多长的铁轨，还是先去矿口，看看每天有多少车煤等着运出去？</p>
 <p>唐胥铁路最初承担运煤的任务。一段只有约 9 公里的铁路，后来成了京奉铁路的一部分。今天，摆在投资者面前的又有一串长度和容量的数字。</p>
 <h3>换一个单位看生意</h3>
 <p>铁路把能跑车的线路变成收费的吨公里。算力中心把已经通电、装好设备的机房变成收费的计算小时。两边都要先回答同一个问题，谁会持续付费？</p>
 <section class="experiment"><small>虚构算例 · 100 台设备，每年 8,760 小时</small>
 <label>可计费利用率 <b id="utilLabel"></b><input id="util" type="range" min="5" max="100" value="65" step="5"></label>
 <label>每台每小时的单价 <b id="priceLabel"></b><input id="price" type="range" min="1" max="5" value="2.5" step=".25"></label>
 <div id="income" aria-live="polite"></div></section>
 <p>假设每年固定现金成本 100 万美元，每个计费小时另支出 0.50 美元。试试价格下调四分之一美元，需要多卖多少小时才能补回来？</p>
 <p class="muted">简化模型只计算营业现金贡献，尚未扣除资本开支、利息或税款。即使为正，也不能据此判断投资回报率高于资本成本。</p>
 ${refs([url('https://www.dlyj.ac.cn/EN/abstract/article/1000-0585/14696','《地理研究》· 京奉铁路的历史地理考察')])}`
 if(i===3)return `<p class="lead">假如望远镜替你决定该看哪颗星，你还会想把手放在调焦轮上吗？</p>
 <p>望远镜延长了眼睛的能力。语言模型让人可以很快地试写另一句话。可当机器越写越顺，我们为什么还想亲手写最后几个字？</p>
 <p class="pull">“夜航的渡轮上，英国管一响，我就……”</p>
 ${quiz(3)}
 <h3>给上下文多加一句话</h3>
 <p>“明天，我就要第一次离开家。”再读一次刚才的半句话。你还会选择同样的结尾吗？</p>
 <p>生成式语言模型会依据前文估计后续词元出现的可能性。前文变了，候选的排序也可能变。这里的三个选项是预先写好的思考练习，没有调用模型推测你的感受。</p>
 <p>下一次，让机器给出三种解释，再为每种解释找一条会让它站不住脚的证据。你可以把这当作延伸判断力的一种办法。</p>
 ${refs([url('https://developers.google.com/machine-learning/glossary#language-model','Google 机器学习术语表 · 语言模型')])}`
 if(i===4)return `<p class="lead">先看一段我们一起做的短片。最后四十秒，留意雨里那两个人之间的距离。</p>
 <video id="movie" controls playsinline preload="none" poster="umbrella.webp" src="../film.mp4" aria-label="短片《一个人的文艺复兴 · 别心冷》"></video>
 <p class="muted">《别心冷》 · 2 分 02 秒 · 对话改编，AI 绘画与合成女声。共伞是为短片创作的场景。 <a href="../film.mp4" target="_blank" rel="noopener">单独播放</a></p>
 <p class="pull">“虽然也会有厌恶的人和事。但还是提醒自己，保持最大程度的善意。”</p>
 <p>我想把“最大程度”这四个字放慢一点读。它容得下一个人今天的疲惫，也容得下他明天恢复力气以后，愿意再走近一步。</p>${quiz(4)}
 <p>可以把今天最想拒绝的一件事写成一句话，既清楚说出自己的界限，又保留对方的体面。读给自己听，看看这句话有没有也照顾到你。</p>`
 return `<p class="lead">2058 年。假如女儿在她四十五岁那年打开这封信，她会和今天的你，坐在同一个年纪里。</p>
 <p>先留十秒钟的环境声。可能是渡轮的发动机，可能是空调，也可能是厨房里一只碗放回台面的声音。再说一件今天的小事。</p>
 <p class="pull">“等你听到这段话时，咱们就同岁了。今天我下班回家的路上……”</p>
 <p>她或许想知道，你也会听一首歌听到跑调，也会为明天担心。挑一件你愿意讲的小事就好。</p>
 <section class="question"><h3>给未来录一封声音信</h3><p class="muted">录音只在本页处理，不会上传。离开页面前请先下载留存。</p><button id="record" class="solid">${icon('mic')}开始录音</button><div id="recordResult" aria-live="polite"></div></section>
 <p>如果更想用笔，下面也有一张空白信纸。在图书馆里，你可以把它和沿路的手记一起带走。</p>`
}
function moviePause(){if($('movie'))$('movie').pause()}
function stopLesson(){talk.pause();phrase.pause();moviePause();clearInterval(timer)}
function saveProgress(){savedAt=talk.currentTime>=333?0:talk.currentTime;put('play',savedAt);$('edition').textContent=savedAt>2?'继续听课 · '+timestamp(savedAt):'开学第一课'}
function updatePlay(){
 if(!$('listen'))return
 let t=talk.currentTime||savedAt,idx=chaps.reduce((a,[at],j)=>t>=at?j:a,0)
 $('time').textContent=timestamp(t);$('seek').value=t
 $('playing').textContent=chaps[idx][1]
 $('listen').innerHTML=icon(talk.paused?'play':'pause')
 $('listen').setAttribute('aria-label',talk.paused?'播放中文导赏':'暂停导赏')
 inside.querySelectorAll('[data-chap]').forEach((b,i)=>b.classList.toggle('selected',idx===i))
}
function highlight(){inside.querySelectorAll('[data-phrase]').forEach((b,i)=>b.classList.toggle('selected',chosen===i&&!phrase.paused))}
function mediaFail(e){if(e?.name==='AbortError')return;let m=$('mediaFail');if(m)m.textContent='播放暂未开始，请重新轻触播放键，或刷新后再试。'}
function wireSound(a){
 a.onplay=()=>{bg.pause();if($('mediaFail'))$('mediaFail').textContent='';if(a===talk)updatePlay();if(a===phrase)highlight()}
 a.onpause=()=>{if(a===talk){saveProgress();updatePlay()}if(a===phrase){clearInterval(timer);highlight()}if(audioOn)ambient()}
 a.onerror=mediaFail
}
wireSound(talk);wireSound(phrase)
talk.ontimeupdate=()=>{updatePlay();if(!talk.paused&&Math.abs(talk.currentTime-savedAt)>2.4)saveProgress()}
talk.onended=()=>{savedAt=0;put('play',0);$('edition').textContent='开学第一课';talk.currentTime=0;updatePlay()}
function listen(at){
 phrase.pause();if(at!==undefined){savedAt=at;talk.currentTime=at}else if(!talk.paused){talk.pause();return}else if(!talk.currentTime&&savedAt)talk.currentTime=savedAt
 talk.play().catch(mediaFail)
}
function compare(j){
 talk.pause()
 if(j===chosen&&!phrase.paused){phrase.pause();return}
 chosen=j;stopAt=j===0?12.9:26
 phrase.currentTime=j===1?12.9:0
 phrase.play().then(()=>{highlight();clearInterval(timer);timer=setInterval(()=>{
 if($('phraseTime'))$('phraseTime').style.setProperty('--pct',100*phrase.currentTime/26+'%')
 if(phrase.currentTime>=stopAt-.025){phrase.pause();clearInterval(timer)}
 },35)}).catch(mediaFail)
}
function calculation(){let u=+$('util').value,p=+$('price').value,h=876000*u/100,g=(p-.5)*h-1e6
 $('utilLabel').textContent=u+'%';$('priceLabel').textContent='$'+p.toFixed(2)
 let threshold=1e6/((p-.5)*876000)*100
 $('income').innerHTML='<span>年收入 <b>'+(h*p/10000).toFixed(1)+' 万美元</b></span><span>年现金贡献 <b style="color:'+(g<0?'#96392c':'#166340')+'">'+(g/10000).toFixed(1)+' 万美元</b></span><small>'+(threshold>100?'即使全年满载，仍无法覆盖这里设定的成本。':'按这个单价，约需 '+threshold.toFixed(1)+'% 的利用率才能收支平衡。')+'</small>'
}
function draft(i){return '<section class="draft"><h3>'+icon('life')+(i===5?'给未来的信':'写下此刻')+'</h3><label for="journal">'+prompts[i]+'</label><textarea id="journal" rows="'+(i===5?7:4)+'" placeholder="从一句话开始……">'+safe(notes[i]?.text||'')+'</textarea><small id="saved" role="status">'+(notes[i]?'本机手记 · '+safe(notes[i].date):'手记只保存在本浏览器，可在图书馆导出。共用设备上请勿填写私密内容。')+'</small></section>'}
function recordStop(){
 if(rec&&rec.state==='recording')rec.stop()
 if(recStream)recStream.getTracks().forEach(t=>t.stop())
}
function showRecording(){
 if(!$('recordResult')||!recordUrl)return
 $('recordResult').innerHTML='<audio controls src="'+recordUrl+'"></audio><a download="写给未来的声音信.'+(rec.mimeType.includes('mp4')?'m4a':rec.mimeType.includes('ogg')?'ogg':'webm')+'" href="'+recordUrl+'">下载声音信</a>'
}
async function record(){
 if(rec?.state==='recording'){recordStop();return}
 if(pending)return
 if(recordUrl&&!confirm('录一段新的声音将替换当前录音。你已经下载了想保留的录音吗？'))return
 const el=$('recordResult')
 try{
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error()
  pending=true;el.textContent='正在等待麦克风权限…'
  let stream=await navigator.mediaDevices.getUserMedia({audio:true})
  if(!page.open||el!==$('recordResult')){stream.getTracks().forEach(t=>t.stop());return}
  recStream=stream;bg.pause();rec=new MediaRecorder(stream);parts=[];el.textContent=''
  rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)}
  rec.onstop=()=>{if(recordUrl)URL.revokeObjectURL(recordUrl);recordUrl=URL.createObjectURL(new Blob(parts,{type:rec.mimeType}));if($('record')){$('record').innerHTML=icon('mic')+'重新录音';showRecording()}if(audioOn)ambient()}
  rec.start();$('record').innerHTML='●　停止录音'
 }catch{recordStop();el.textContent='当前浏览器未能使用麦克风。可以在浏览器中允许录音，或先在下方写一封信。';if(audioOn)ambient()}finally{pending=false}
}
function bookmarkState(){
 let saved=stars.includes(active)
 $('bookmark').setAttribute('aria-pressed',saved);$('bookmark').innerHTML=icon('star')+(saved?'已收藏':'收藏')
}
function chapterNav(i){return '<div class="end"><button data-action="route">'+icon('map')+'校园导览</button><button class="solid" data-action="next">'+(i===5?'回到图书馆':'下一站 · '+faculties[i+1][7])+'</button></div>'}
function cover(pic,tag,title){
 return '<div class="cover" style="background-image:linear-gradient(0deg,rgba(7,20,32,.96),rgba(9,21,34,.02) 94%),url('+pic+'.webp)"><div><span>'+tag+'</span><h1 id="bookTitle">'+title+'</h1></div></div>'
}
function render(body){
 inside.innerHTML='<div class="closebar"><button id="close" aria-label="返回校园" title="返回校园">'+icon('close')+'</button></div>'+body
 if(!page.open){opener=document.activeElement;page.showModal()}
 inside.scrollTop=0;$('close').focus({preventScroll:true})
}
function mark(i){progress[i]=true;put('progress',progress)}
function visit(i){
 if(i<0||i>=6)return
 clearTimeout(travel);stopLesson();recordStop();showSky(false);active=i;mark(i)
 const [slug,name,title]=faculties[i],[u,v]=pos(i),wide=W>=940
 let z=wide?1.65:1.48
 adjust(W*(wide?.26:.5)-u*bw*z,H*.44-v*bh*z,z)
 let body=cover(slug,name,title)+'<div class="text"><div class="brow"><span>'+faculties[i][7]+'　·　'+(i===0?'导赏 05:34':i===4?'短片 02:02':'自修课')+'</span><button id="bookmark"></button></div><div id="mediaFail" role="status"></div>'+lesson(i)+draft(i)+chapterNav(i)+'</div>'
 render(body);bookmarkState()
 if(i===0){updatePlay();$('seek').oninput=e=>{talk.currentTime=+e.target.value;savedAt=+e.target.value;put('play',savedAt);updatePlay()}}
 if(i===2){$('price').oninput=$('util').oninput=calculation;calculation()}
 if(i===4)wireSound($('movie'))
 if(i===5)showRecording()
 $('journal').oninput=e=>{
 let val=e.target.value
 if(val.trim())notes[i]={text:val,date:dates()};else delete notes[i]
 let done=put('notes',notes)
 $('saved').textContent=done?(val.trim()?'已自动保存到本机 · '+notes[i].date:'本机手记已清空'):'浏览器暂不能保存，请先复制或导出。'
 }
}
function closeBook(){stopLesson();recordStop();clearTimeout(travel);page.close();overview();active=-1;if(opener?.isConnected)opener.focus({preventScroll:true})}
function entry(i,label=''){
 const [id,name,title]=faculties[i]
 return '<button class="entry" data-visit="'+i+'"><img src="'+id+'.webp" alt=""><span><small>'+name+(label?' · '+label:'')+'</small><b>'+title+'</b></span></button>'
}
function route(){
 stopLesson();recordStop();active=-1;overview()
 let n=faculties.filter((f,i)=>progress[i]).length,j=faculties.findIndex((f,i)=>!progress[i])
 render(cover('campus','沿湖漫游　·　已到访 '+n+' / 6','校园导览')+'<div class="text"><p>从音乐厅出发，去钟楼听一座城的时间，再去湖边留下一段自己的声音。你也可以从任意一站开始。</p><button class="solid full" data-visit="'+(j<0?0:j)+'">'+(n===6?'重走开学路线':n?'继续漫游 · '+faculties[j][7]:'开始漫游 · 湖畔音乐厅')+'</button>'+faculties.map((f,i)=>entry(i,progress[i]?'已到访':f[7])).join('')+'<p class="muted">点选建筑进入课堂。双击湖面或双指开合可以缩放，放大后可拖动画面。右上角可切换天气和环境声。</p></div>')
}
function library(){
 stopLesson();recordStop();active=-1
 let count=Object.keys(notes).length
 render(cover('life','UNIVERSITY OF KERWIN','我的图书馆')+'<div class="text"><h3>随身收藏</h3>'+entry(0,savedAt>2?'听到 '+timestamp(savedAt):'开学第一课')+'<button class="entry" data-film="1"><img src="umbrella.webp" alt=""><span><small>短片放映 · 02:02</small><b>一个人的文艺复兴 · 别心冷</b></span></button>'+
 (stars.length?'<h3>收藏的课</h3>'+stars.map(i=>entry(i)).join(''):'<p class="muted">点课堂里的星星，把随时想回来的课留在这里。</p>')+
 '<h3>我的手记 · '+count+'</h3>'+(count?Object.keys(notes).map(i=>'<button class="memo" data-note="'+i+'"><b>'+faculties[i][1]+'</b><small>'+safe(notes[i].date)+'</small><p>'+safe(notes[i].text)+'</p></button>').join('')+'<button class="solid" id="download">导出全部手记</button>':'<p>六座学院的课后都有一页空白。你可以先从给未来的一封信开始。</p><button class="solid" data-note="5">去湖边写信</button>')+
 '<p class="muted">手记、收藏和听课进度仅保留在本浏览器。更换设备或清除浏览数据前，请导出手记。声音信需要另行下载。</p><button class="flat" data-action="route">'+icon('map')+'查看校园导览</button></div>')
}
function download(){
 let s='一个人的大学　｜　我的手记\n\n'+Object.keys(notes).map(i=>[faculties[i][1],faculties[i][2],notes[i].date,notes[i].text].join('\n')).join('\n\n————\n\n')
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+s],{type:'text/plain;charset=utf-8'}));a.download='一个人的大学-我的手记.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
page.oncancel=e=>{e.preventDefault();closeBook()}
page.onclick=e=>{
 if(e.target===page){closeBook();return}
 const b=e.target.closest('button');if(!b)return
 let d=b.dataset
 if(b.id==='close')closeBook()
 else if(b.id==='listen')listen()
 else if(b.id==='record')record()
 else if(b.id==='download')download()
 else if(b.id==='bookmark'){stars=stars.includes(active)?stars.filter(i=>i!==active):[...stars,active];put('stars',stars);bookmarkState()}
 else if('visit' in d)visit(+d.visit)
 else if('note' in d){visit(+d.note);$('journal').scrollIntoView({block:'center'});$('journal').focus({preventScroll:true})}
 else if('film' in d){visit(4);$('movie').scrollIntoView({block:'center'});$('movie').play().catch(mediaFail)}
 else if('pick' in d){inside.querySelectorAll('[data-pick]').forEach(x=>{x.classList.toggle('selected',x===b);x.setAttribute('aria-pressed',x===b)});$('response').textContent=learn[active].b[+d.pick]}
 else if('chap' in d)listen(chaps[+d.chap][0])
 else if('phrase' in d)compare(+d.phrase)
 else if(d.action==='route')route()
 else if(d.action==='next')active<5?visit(active+1):library()
}
$('premiere').onclick=()=>{visit(0);listen()}
$('library').onclick=library;$('guide').onclick=route
if(savedAt>2)$('edition').textContent='继续听课 · '+timestamp(savedAt)
addEventListener('pagehide',()=>{recordStop();if(!talk.paused)saveProgress()})
