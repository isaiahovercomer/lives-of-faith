"use strict";
var VERSION="v11.5.1",VERSION_DATE="2026/12/25";
/* 資料標籤：經文 / 史料 / 推測 / 傳統說法 / 模擬 —— 不確定的不寫成定論 */

document.getElementById("top-count").textContent=PEOPLE.length;
document.getElementById("top-ver").textContent=VERSION;
document.getElementById("site-foot").textContent="一生 "+VERSION+"（"+VERSION_DATE+"） · "+PEOPLE.length+" 位人物 · 內容以聖經與史料為本（部分內容為模擬，詳見資料來源）";

var PAIRS=[["moses","david","摩西 × 大衛","兩位領袖，兩種起點：一個在宮廷長大，一個在野地牧羊。"],["peter","paul","彼得 × 保羅","同代使徒：一個是漁夫，一個是法利賽人；一個牧養猶太人，一個走向外邦。"],["augustine","nee","奧古斯丁 × 倪柝聲","相隔一千五百年：一個在花園悔改，一個在監獄持守。"]];
/* ---------- app ---------- */
var app=document.getElementById("app");
(function(){var t=null;try{t=localStorage.getItem("life-theme")}catch(e){}if(t==="dark")document.documentElement.setAttribute("data-theme","dark");var b=document.getElementById("theme-btn");if(b)b.onclick=function(){var d=document.documentElement.getAttribute("data-theme")==="dark";if(d){document.documentElement.removeAttribute("data-theme");try{localStorage.setItem("life-theme","light")}catch(e){}}else{document.documentElement.setAttribute("data-theme","dark");try{localStorage.setItem("life-theme","dark")}catch(e){}}}})();
var state={id:null,age:0,playing:false,speed:1,timer:null,shown:{},cmpA:"peter",cmpB:"paul"};
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function byId(id){for(var i=0;i<PEOPLE.length;i++)if(PEOPLE[i].id===id)return PEOPLE[i];return null}
function ls(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lsSet(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}}
function lsDel(k){try{localStorage.removeItem(k);return true}catch(e){return false}}
function tag(kind){return '<span class="tag kind-'+esc(kind)+'">'+esc(kind)+'</span>'}
function evHTML(p,ev,now,idx){var cls=now?"ev now":(state.age>=ev.age?"ev done":"ev");return '<div class="'+cls+'" data-age="'+esc(ev.age)+'" data-idx="'+idx+'"><span class="age-badge">'+esc(ev.age)+' 歲</span> · <span class="muted">'+esc(ev.year)+'</span> '+tag(ev.kind)+'<h4>'+esc(ev.title)+'</h4><p>'+esc(ev.text)+'</p><div class="meta">'+esc(ev.place)+'　·　'+esc(ev.ref)+'</div></div>'}
function updateNow(){var curIdx=null;if(state._flat){for(var i=0;i<state._flat.length;i++){if(state.showAll||state.age>=state._flat[i].ev.age)curIdx=state._flat[i].idx}}
var olds=document.querySelectorAll("#app .ev.now, #app .rec.now");for(var j=0;j<olds.length;j++)olds[j].classList.remove("now");
if(curIdx!==null){var nodes=document.querySelectorAll('#app [data-idx="'+curIdx+'"]');for(var k=0;k<nodes.length;k++)nodes[k].classList.add("now")}}
function syncCards(){var anyP=false,anyD=false;
var pcs=document.querySelectorAll("#app [data-pause]");
for(var i=0;i<pcs.length;i++){var a=parseFloat(pcs[i].getAttribute("data-pause"));var on=state.showAll||state.age>=a;if(on)anyP=true;if(on&&pcs[i].style.display==="none"){pcs[i].style.display="";pcs[i].classList.add("slide-in")}else if(!on){pcs[i].style.display="none"}}
var dcs=document.querySelectorAll("#app .dec[data-age]");
for(var j=0;j<dcs.length;j++){var b=parseFloat(dcs[j].getAttribute("data-age"));var on2=state.showAll||state.age>=b;if(on2)anyD=true;if(on2&&dcs[j].style.display==="none"){dcs[j].style.display="";dcs[j].classList.add("slide-in")}else if(!on2){dcs[j].style.display="none"}}
var pe=document.getElementById("pause-empty");if(pe)pe.style.display=anyP?"none":"";
var de=document.getElementById("dec-empty");if(de)de.style.display=anyD?"none":""}
function rebuildLists(){var p=byId(state.id);if(!p||!state._flat)return;state._shownIdx={};
var rb=document.getElementById("record-box");
var rows=state._flat.filter(function(f){return state.showAll||state.age>=f.ev.age});
if(rb){rb.innerHTML=rows.map(function(f){state._shownIdx[f.idx]=1;return state._evRow[f.idx]}).reverse().join("")}
p.stages.forEach(function(s,si){var blk=document.getElementById("stage-blk-"+si);var cont=document.getElementById("stage-evs-"+si);if(!blk||!cont)return;var cards=state._flat.filter(function(f){return f.si===si&&(state.showAll||state.age>=f.ev.age)}).map(function(f){return state._evHTML[f.idx]}).join("");cont.innerHTML=cards;blk.style.display=cards?"":"none"});syncCards()}
function ageStr(p){return (p.lifespanEst?"約 ":"")+esc(p.lifespan)+" 歲"}
/* v8 人生小舞台：像素小人。照著現在走到的事件做動作（關鍵字配對），在同一個小舞台持續播放；進度條上另有一個小人跟著走。 */
function px(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
var PIXEL_ACT_LABEL={stand:"站立",walk:"行走",read:"讀書",pray:"禱告",preach:"講道",shepherd:"牧羊",battle:"爭戰",prison:"坐監",write:"寫作",sick:"臥病",death:"離世",birth:"出生",king:"作王",marry:"成婚",travel:"遠行",baptize:"受浸",sing:"歌唱",build:"建造"};
var PIXEL_RULES=[
[/爭戰|打仗|征戰|攻打|殺敵|出征|交戰|戰死|戰勝|作戰|戰車|殺死|殺了|擊殺|斬殺|刺殺|殺害/,"battle"],
[/死|離世|殉道|被殺|遇害|逝世|安息|卒/,"death"],
[/生於|生在|出生|誕生|降生|生下|得子|生子/,"birth"],
[/婚|娶|嫁|成親|迎娶|婚禮|成家/,"marry"],
[/受浸|施浸|洗禮|浸禮|受洗/,"baptize"],
[/登基|作王|即位|為王|稱王|加冕/,"king"],
[/坐監|下監|在監|在獄|獄中|入監|監禁|入獄|下獄|被捕|囚禁|囚|坐牢|牢獄/,"prison"],
[/病|患病|受傷|病重|病危/,"sick"],
[/禱告|祈禱|禱|跪|代禱/,"pray"],
[/講道|傳道|傳講|宣講|講論|佈道|宣教|傳福音|講解/,"preach"],
[/寫|著書|作詩|寫信|著作|編寫/,"write"],
[/讀|誦讀|研讀|讀經|讀書|學/,"read"],
[/牧羊|放羊|牧放|牧人|牧養/,"shepherd"],
[/建造|建殿|築|修造|建城|建牆/,"build"],
[/歌|唱|讚美|敬拜|彈琴|吹角/,"sing"],
[/逃|遷|出發|起行|起程|離開|前往|上路|遠行|流亡|往|回到|返回|歸回|漂流|紅海|渡河|過河|渡海/,"travel"],
[/走|步行|行走|經過|路過/,"walk"]
];
function pixelActionFor(ev){var t1=ev.title||"",t2=ev.text||"";if(/被殺/.test(t1))return "death";for(var i=0;i<PIXEL_RULES.length;i++){if(PIXEL_RULES[i][0].test(t1))return PIXEL_RULES[i][1]}for(var i=0;i<PIXEL_RULES.length;i++){if(PIXEL_RULES[i][0].test(t2))return PIXEL_RULES[i][1]}return "stand"}
function drawFig(c,x,feet,f,a){
var SKIN="#E8C39A",HAIR="#122029",TUNIC="#0F6E68",WINE="#8C1D3C",GOLD="#C9A227",BROWN="#8A6D3B",GRAY="#C9CDD2",DARK="#122029";
var bob=(a==="stand"||a==="sing")?(f?-1:0):0;var y=feet+bob;
if(a==="sick"||a==="death"){
px(c,x-24,y-8,8,8,SKIN);px(c,x-24,y-10,8,3,HAIR);px(c,x-22,y-5,1,1,DARK);
px(c,x-16,y-6,28,6,TUNIC);px(c,x+12,y-6,10,6,SKIN);
if(a==="sick"){px(c,x+2,y-6,20,6,"#DCEDEA");if(f)px(c,x-16,y-7,28,1,"#F7FAF8")}
else{px(c,x+22,y-14,1,6,"#7A9B7E");px(c,x+20,y-16,5,3,"#F7FAF8");px(c,x+22,y-16,1,3,GOLD)}
return}
if(a==="pray"){
px(c,x-8,y-4,16,4,TUNIC);
px(c,x-6,y-26,12,22,TUNIC);px(c,x-6,y-16,12,2,WINE);
px(c,x-4,y-36,8,10,SKIN);px(c,x-4,y-38,8,3,HAIR);
px(c,x+5,y-32,3,5,SKIN);
return}
if(a==="write"){
px(c,x-4,y-38,8,10,SKIN);px(c,x-4,y-40,8,3,HAIR);
px(c,x-6,y-28,12,20,TUNIC);px(c,x-6,y-18,12,2,WINE);
px(c,x+4,y-18,34,18,BROWN);px(c,x+4,y-18,34,2,"#A8874F");
px(c,x+8,y-22,10,5,"#F7FAF8");px(c,x+10,y-26,1,5,"#F7FAF8");
return}
var legL,legR;
if(a==="walk"||a==="travel"){if(f===0){legL=[x-6,y-10,3,10];legR=[x+3,y-9,3,9]}else{legL=[x-3,y-9,3,9];legR=[x+2,y-10,3,10]}}
else{legL=[x-4,y-10,3,10];legR=[x+2,y-10,3,10]}
px(c,legL[0],legL[1],legL[2],legL[3],SKIN);px(c,legR[0],legR[1],legR[2],legR[3],SKIN);
px(c,legL[0],y-2,3,2,DARK);px(c,legR[0],y-2,3,2,DARK);
px(c,x-6,y-34,12,24,TUNIC);px(c,x-6,y-24,12,2,WINE);
px(c,x-4,y-44,8,10,SKIN);px(c,x-4,y-46,8,3,HAIR);px(c,x+2,y-39,1,1,DARK);
if(a==="preach"){px(c,x+7,y-48,2,16,SKIN);px(c,x-14,y-32,8,2,SKIN)}
else if(a==="read"){px(c,x+6,y-32,8,2,SKIN);px(c,x+6,y-28,8,2,SKIN);px(c,x+13,y-38,8,10,BROWN);px(c,x+14,y-37,6,8,"#F7FAF8")}
else if(a==="shepherd"){px(c,x+6,y-32,8,2,SKIN);px(c,x-8,y-32,2,12,SKIN);px(c,x+12,y-56,2,56,BROWN);px(c,x+9,y-56,3,2,BROWN)}
else if(a==="battle"){px(c,x+10,y-(f?50:56),3,12,GRAY);px(c,x+8,y-(f?38:44),7,3,GOLD);px(c,x-13,y-32,6,10,WINE);px(c,x-13,y-32,6,2,GOLD)}
else if(a==="king"){px(c,x-4,y-49,8,3,GOLD);px(c,x-4,y-52,2,2,GOLD);px(c,x-1,y-53,2,2,GOLD);px(c,x+2,y-52,2,2,GOLD);px(c,x+6,y-32,8,2,SKIN);px(c,x+12,y-54,2,54,GOLD);px(c,x+11,y-57,4,4,GOLD);px(c,x-8,y-32,2,12,SKIN)}
else if(a==="baptize"){px(c,x+7,y-48,2,16,SKIN);px(c,x-8,y-32,2,12,SKIN)}
else if(a==="sing"){px(c,x-8,y-48,2,16,SKIN);px(c,x+7,y-48,2,16,SKIN);px(c,x-16,y-(f?50:48),2,2,DARK);px(c,x-15,y-(f?50:48),1,4,DARK);px(c,x+14,y-(f?54:52),2,2,DARK);px(c,x+15,y-(f?54:52),1,4,DARK)}
else if(a==="build"){px(c,x+8,y-(f?54:58),2,12,BROWN);px(c,x+5,y-(f?50:54),8,4,GRAY);px(c,x-8,y-32,2,12,SKIN)}
else if(a==="travel"){px(c,x+12,y-56,2,56,BROWN);px(c,x+6,y-32,8,2,SKIN);px(c,x-11,y-32,6,8,BROWN);px(c,x-8,y-32,2,12,SKIN)}
else if(a==="walk"){if(f===0){px(c,x-8,y-32,2,12,SKIN);px(c,x+7,y-30,2,12,SKIN)}else{px(c,x-8,y-30,2,12,SKIN);px(c,x+7,y-32,2,12,SKIN)}}
else{px(c,x-8,y-32,2,12,SKIN);px(c,x+7,y-32,2,12,SKIN)}
}
function drawPartner(c,x,feet,f){
var SKIN="#E8C39A",HAIR="#122029",WINE="#8C1D3C";var y=feet+(f?-1:0);
px(c,x-4,y-44,8,10,SKIN);px(c,x-4,y-46,8,3,HAIR);
px(c,x-6,y-48,12,3,"#F7FAF8");px(c,x-6,y-45,2,10,"#F7FAF8");px(c,x+4,y-45,2,10,"#F7FAF8");
px(c,x-6,y-34,12,34,WINE);
px(c,x-8,y-32,2,10,SKIN);px(c,x+7,y-32,2,10,SKIN);
}
function drawCradle(c,x,feet,f){
var BROWN="#8A6D3B",SKIN="#E8C39A";var dx=f?1:-1;
px(c,x-18+dx,feet-12,36,3,BROWN);
px(c,x-16+dx,feet-9,32,9,BROWN);
px(c,x-14+dx,feet-9,28,2,"#A8874F");
px(c,x-5+dx,feet-16,10,5,"#F7FAF8");
px(c,x-3+dx,feet-19,6,4,SKIN);
}
function drawStage(){
var cv=document.getElementById("stage-canvas");if(!cv)return;
var c=cv.getContext("2d");var f=state._stageFrame||0;var a=state._stageAction||"stand";
px(c,0,0,192,104,"#DCEDEA");
px(c,168,10,10,10,"#E8D9A0");
px(c,0,104,192,16,"#B7CDB4");
px(c,20,100,1,4,"#7A9B7E");px(c,22,102,1,2,"#7A9B7E");px(c,170,101,1,3,"#7A9B7E");px(c,150,102,1,2,"#7A9B7E");
if(a==="birth"){drawCradle(c,96,104,f);return}
if(a==="build"){px(c,58,88,22,16,"#B98A5E");px(c,58,96,22,1,"#8A6D3B");px(c,69,88,1,16,"#8A6D3B")}
if(a==="marry"){drawFig(c,82,104,f,"stand");drawPartner(c,112,104,f);return}
if(a==="prison"){drawFig(c,96+(f?1:-1),104,f,"stand");px(c,56,28,4,76,"#9AA5A1");px(c,84,28,4,76,"#9AA5A1");px(c,112,28,4,76,"#9AA5A1");px(c,140,28,4,76,"#9AA5A1");px(c,40,28,116,4,"#9AA5A1");px(c,40,100,116,4,"#9AA5A1");return}
drawFig(c,96,104,f,a);
if(a==="baptize"){px(c,64,88,64,16,"#7FB3D5");px(c,68+(f?2:0),90,10,1,"#F7FAF8");px(c,96+(f?0:2),94,10,1,"#F7FAF8");px(c,80+(f?2:0),98,12,1,"#F7FAF8");px(c,104+(f?0:2),91,8,1,"#F7FAF8")}
}
function drawWalker(){var cv=document.getElementById("walker");if(!cv)return;var c=cv.getContext("2d");c.clearRect(0,0,12,15);var f=state._stageFrame||0;
px(c,4,1,4,4,"#E8C39A");px(c,4,0,4,2,"#122029");
px(c,3,5,6,5,"#0F6E68");
if(f===0){px(c,3,10,2,4,"#122029");px(c,7,10,2,4,"#122029")}else{px(c,2,10,2,4,"#122029");px(c,8,10,2,4,"#122029")}
px(c,9,6,2,3,"#E8C39A")}
function currentFlatIdx(){if(!state._flat||!state._flat.length)return -1;var idx=0;for(var i=0;i<state._flat.length;i++){if(state._flat[i].ev.age<=state.age)idx=i;else break}return idx}
function syncStage(){var p=byId(state.id);if(!p||!state._flat)return;var idx=currentFlatIdx();if(idx<0)return;if(idx===state._stageIdx&&document.getElementById("stage-canvas"))return;state._stageIdx=idx;var fl=state._flat[idx];state._stageAction=pixelActionFor(fl.ev);state._stageEv=fl.ev;var cap=document.getElementById("stage-cap");if(cap)cap.innerHTML="<b>"+fl.ev.age+" 歲 · "+esc(fl.ev.title)+"</b> <span class=\"pill\">"+PIXEL_ACT_LABEL[state._stageAction]+"</span>";drawStage()}
function startStage(){stopStage();state._stageIdx=-1;state._stageFrame=0;syncStage();window.__stageTimer=setInterval(function(){state._stageFrame=(state._stageFrame||0)^1;drawStage();drawWalker()},350)}
function stopStage(){if(window.__stageTimer){clearInterval(window.__stageTimer);window.__stageTimer=null}}
/* v9 抉擇選項與人生回顧：選項與回應只存在瀏覽器本機，只在自己的裝置上 */
function getChoice(p,age){return ls("life-choice-"+p.id+"-"+age)||""}
function setChoice(p,age,v){return lsSet("life-choice-"+p.id+"-"+age,v)}
function getPausePick(p,age){return ls("life-pause-pick-"+p.id+"-"+age)||""}
function setPausePick(p,age,v){return lsSet("life-pause-pick-"+p.id+"-"+age,v)}
function choiceCounts(p){var n=0,m=0;p.decisions.forEach(function(d){var c=getChoice(p,d.age);if(c){n++;if(c==="his")m++}});return {made:n,match:m,total:p.decisions.length}}
function pausePickCount(p){var n=0;p.pauses.forEach(function(ps){if(getPausePick(p,ps.age))n++});return n}
function storageNotice(message,target){var el=document.getElementById("storage-status");if(el){if(target)target.insertAdjacentElement("afterend",el);el.textContent=message}}
function renderReview(p){
var box=document.getElementById("review-card");if(!box)return;
var cc=choiceCounts(p),pc=pausePickCount(p);
var fin=state.age>=p.lifespan;
var show=fin||state.showAll;
if(!show){box.innerHTML="";box.style.display="none";return}
box.style.display="";
var evCount=p.stages.reduce(function(n,s){return n+s.events.length},0);
var h='<h2>人生回顧</h2>';
h+='<p class="muted">你陪 '+esc(p.name)+' 走完的一生。已儲存的選擇只存在你自己的手機或瀏覽器裏。</p>';
h+='<div class="review-grid"><div><b>'+ageStr(p)+'</b><span>一生的長度</span></div><div><b>'+cc.made+' / '+cc.total+'</b><span>個抉擇你選了</span></div><div><b>'+pc+'</b><span>個暫停點你點了回應</span></div><div><b>'+evCount+'</b><span>個事件</span></div></div>';
if(cc.total){
if(cc.made===0)h+='<p>'+cc.total+' 個抉擇，你一個都還沒選。走到抉擇點時，點一個選項，這裏就會長出來。</p>';
else{
h+='<p>'+cc.total+' 個抉擇裏，你選了 '+cc.made+' 個；其中 '+cc.match+' 次和他選了同一條路'+(cc.match===cc.total?'——每一次都走他走過的路。':(cc.match===0?'——每一次都走了另一條路。':'。'))+'</p>';
h+=p.decisions.map(function(d){var c=getChoice(p,d.age);var line=c?(c==="his"?'你選了：他走過的路（和他一樣）':'你選了：另一條路（和他不同）'):'還沒選';
return '<p style="font-size:15px;margin:8px 0"><b>'+esc(d.age)+' 歲</b>　'+esc(d.title)+'<br><span class="muted">'+line+'</span></p>'}).join("");
}}
var alts=p.decisions.filter(function(d){return getChoice(p,d.age)==="alt"});
if(alts.length){h+='<h3 style="margin-top:16px">如果按你的選擇走——另一段人生（假設）</h3><p class="muted">下面這幾處，你選了和他不同的路。這不是歷史，只是「如果」：如果他當初這樣選，他的一生會從這裏轉彎。</p>'+alts.map(function(d){return '<p style="font-size:15px;margin:8px 0"><b>'+esc(d.age)+' 歲</b>　'+esc(d.title)+'<br><span class="muted">他走了：'+esc(d.choice)+'<br>你選了：'+esc(d.alt)+'</span></p>'}).join("")}
h+='<p class="serif" style="font-size:17px;margin-top:16px">「'+esc(p.verse)+'」<br><span class="small">—— '+esc(p.verseRef)+'</span></p>';
h+='<p>'+esc(p.name)+'走完了他的一生，你也走了一遍。'+(alts.length?'你選了 '+alts.length+' 條另一條路，也走了一遍你自己的另一段人生。':'')+'</p>';
h+='<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn" id="review-replay">↻ 再走一次他的一生</button><button class="btn ghost" id="review-clear">清除我的選擇</button></div>';
box.innerHTML=h;
var rp=document.getElementById("review-replay");if(rp)rp.onclick=function(){stopPlay();state.age=0;state.shown={};startPlay();renderPerson()};
var rc=document.getElementById("review-clear");if(rc)rc.onclick=function(){if(rc.getAttribute("data-arm")){var ok=true;p.decisions.forEach(function(d){if(!lsDel("life-choice-"+p.id+"-"+d.age))ok=false});p.pauses.forEach(function(ps){if(!lsDel("life-pause-pick-"+p.id+"-"+ps.age))ok=false});renderPerson();if(!ok)storageNotice("無法清除部分選擇，請檢查瀏覽器儲存設定。")}else{rc.setAttribute("data-arm","1");rc.textContent="確定清除？點一下就清掉"}};
}
function renderNext(p){
var box=document.getElementById("next-card");if(!box)return;
var fin=state.age>=p.lifespan;
if(!fin&&!state.showAll){box.innerHTML="";box.style.display="none";if(window.__nextTimer){clearInterval(window.__nextTimer);window.__nextTimer=null}return}
box.style.display="";
if(!state._nextList){var pool=PEOPLE.filter(function(x){return x.id!==p.id});state._nextList=[];while(state._nextList.length<5&&pool.length){var ix=Math.floor(Math.random()*pool.length);state._nextList.push(pool.splice(ix,1)[0])}state._nextIdx=0}
function draw(){var h='<h2>下一生</h2><p class="muted">這一生走完了，換一個人繼續走。點一張卡，就去走他的一生。</p><div class="next-strip">'+state._nextList.map(function(q,i){return '<button class="next-card'+(i===state._nextIdx?" on":"")+'" data-next="'+esc(q.id)+'"><div class="nm">'+esc(q.name)+'</div><div class="mt">'+esc(q.era)+' · '+ageStr(q)+'</div><div class="mt">'+esc(q.tagline)+'</div></button>'}).join("")+'</div><div class="next-dots">'+state._nextList.map(function(q,i){return i===state._nextIdx?"●":"○"}).join(" ")+'</div><div style="text-align:center;margin-top:12px"><button class="btn big" id="next-draw">🎲 再抽一生</button></div>';box.innerHTML=h;
var cs=box.querySelectorAll("[data-next]");for(var i=0;i<cs.length;i++){cs[i].onclick=function(e){window.__autoPlay=1;location.hash="#/p/"+e.currentTarget.getAttribute("data-next")}}
var nd=document.getElementById("next-draw");if(nd)nd.onclick=function(){var pool2=PEOPLE.filter(function(x){return x.id!==p.id});var q=pool2[Math.floor(Math.random()*pool2.length)];window.__autoPlay=1;location.hash="#/p/"+q.id}}
draw();
if(window.__nextTimer)clearInterval(window.__nextTimer);
window.__nextTimer=setInterval(function(){if(!state._nextList||box.contains(document.activeElement))return;state._nextIdx=(state._nextIdx+1)%state._nextList.length;var cards=box.querySelectorAll("[data-next]");for(var i=0;i<cards.length;i++)cards[i].classList.toggle("on",i===state._nextIdx);box.querySelector(".next-dots").textContent=state._nextList.map(function(q,i){return i===state._nextIdx?"●":"○"}).join(" ")},2600);
}
function tickUpdate(){var p=byId(state.id);if(!p)return;var st=currentStage(p);var prog=Math.round(state.age/p.lifespan*100);
var an=document.getElementById("age-num");if(an)an.innerHTML=state.age.toFixed(0)+' <small>歲 / '+ageStr(p)+'</small>';
var pt=document.getElementById("prog-text");if(pt)pt.textContent=st.title+' · '+prog+'%';
var af=document.getElementById("agebar-fill");if(af)af.style.width=prog+'%';
var fl=document.getElementById("focus-line");if(fl)fl.textContent='今年的重心：'+st.title;
var sc=document.getElementById("scrub");if(sc&&document.activeElement!==sc)sc.value=state.age;
var mn=document.getElementById("map-note");if(mn)mn.textContent='已走 '+Math.floor(state.age)+' 年 · 還剩 '+(p.lifespan-Math.floor(state.age))+' 年';
var lm=document.getElementById("lifemap");if(lm){var cells=lm.children;for(var i=0;i<cells.length;i++){cells[i].className=i<Math.floor(state.age)?"done":(i===Math.floor(state.age)?"now":"")}}
if(state._flat){for(var i=0;i<state._flat.length;i++){var f=state._flat[i];if(state._shownIdx[f.idx])continue;if(!(state.showAll||state.age>=f.ev.age))continue;state._shownIdx[f.idx]=1;
var rb=document.getElementById("record-box");if(rb){var atTop=rb.scrollTop<=4;var t1=document.createElement("div");t1.innerHTML=state._evRow[f.idx];if(t1.firstChild)rb.insertBefore(t1.firstChild,rb.firstChild);if(atTop)rb.scrollTop=0}
var blk=document.getElementById("stage-blk-"+f.si);if(blk)blk.style.display="";var cont=document.getElementById("stage-evs-"+f.si);if(cont){var t2=document.createElement("div");t2.innerHTML=state._evHTML[f.idx];if(t2.firstChild)cont.appendChild(t2.firstChild)}}}
updateNow();syncCards();var wk=document.getElementById("walker");if(wk)wk.style.left=prog+'%';syncStage();var cc0=choiceCounts(p);var rsig=(state.age>=p.lifespan?"F":"")+(state.showAll?"A":"")+cc0.made+"-"+cc0.match+"-"+pausePickCount(p);if(rsig!==state._reviewSig){state._reviewSig=rsig;renderReview(p)}}
function currentStage(p){for(var i=p.stages.length-1;i>=0;i--){var st=p.stages[i];if(st.events.length&&state.age>=st.events[0].age)return st}return p.stages[0]}
function stopPlay(){state.playing=false;if(state.timer){clearInterval(state.timer);state.timer=null}}
function startPlay(){if(state.playing)return;var p=byId(state.id);if(!p)return;if(state.age>=p.lifespan){state.age=0;state.shown={}}state.playing=true;state.timer=setInterval(function(){var p2=byId(state.id);if(!p2){stopPlay();return}state.age=Math.min(p2.lifespan,state.age+p2.lifespan/900*state.speed);if(state.age>=p2.lifespan){stopPlay();renderPerson();return}tickUpdate()},100)}
function renderPerson(){var p=byId(state.id);if(!p)return;var st=currentStage(p);var prog=Math.round(state.age/p.lifespan*100);var h="";
h+='<p style="margin:14px 0 0"><a href="#/">← 回人物列表</a></p>';
var places={};p.stages.forEach(function(s){s.events.forEach(function(ev){places[ev.place]=1})});var placeCount=Object.keys(places).length;var evCount=p.stages.reduce(function(n,s){return n+s.events.length},0);
h+='<div class="card cert"><div class="cert-band"><span>人物檔案</span><span>'+esc(p.era)+'</span></div><h2 style="font-size:40px;margin:8px 0 0">'+esc(p.name)+' <span class="small">'+esc(p.en)+'</span></h2><p class="serif" style="font-size:18px">'+esc(p.tagline)+'</p><p class="muted" style="font-size:15px">「'+esc(p.verse)+'」<br>—— '+esc(p.verseRef)+'</p><div class="fields"><div><b>出生</b>'+esc(p.birth)+'</div><div><b>年代</b>'+esc(p.years)+'</div><div><b>身分</b>'+esc(p.role)+'</div><div><b>壽數</b>'+ageStr(p)+'</div></div><p style="text-align:left;font-size:15px;margin-top:14px">'+esc(p.intro)+'</p></div>';
h+='<div class="card"><div class="stats"><div><b>'+(p.lifespanEst?"約 ":"")+p.lifespan+'</b><span>歲 · 一生的長度</span></div><div><b>'+evCount+'</b><span>個事件</span></div><div><b>'+p.pauses.length+'</b><span>個暫停點</span></div><div><b>'+placeCount+'</b><span>個足跡地點</span></div></div></div>';
h+='<div class="player"><div style="display:flex;justify-content:space-between;align-items:baseline"><span class="age" id="age-num">'+state.age.toFixed(0)+' <small>歲 / '+ageStr(p)+'</small></span><span class="muted" id="prog-text">'+esc(st.title)+' · '+prog+'%</span></div><div style="position:relative"><canvas id="walker" width="12" height="15" style="left:'+prog+'%"></canvas><div class="agebar"><i id="agebar-fill" style="width:'+prog+'%"></i></div></div><div class="muted" id="focus-line" style="margin-top:6px">今年的重心：'+esc(st.title)+'</div><input type="range" min="0" max="'+esc(p.lifespan)+'" step="0.5" value="'+state.age+'" id="scrub" aria-label="調整年齡"><div class="row"><button class="btn" id="play-btn">'+(state.playing?"暫停":"▶ 播放他的一生")+'</button><span class="small">速度</span>'+[1,2,4,8,16].map(function(s){return '<button class="speed'+(state.speed===s?" on":"")+'" data-speed="'+s+'" aria-pressed="'+(state.speed===s)+'">'+s+'×</button>'}).join("")+'<span class="small">1× 約 90 秒走完一生</span><button class="btn small ghost" id="replay-btn">↻ 重跑一次</button><button class="btn small ghost" id="next-dec-btn">快轉到下一個抉擇點 »</button><button class="btn small ghost" id="showall-btn">'+(state.showAll?"跑一生模式":"顯示全部時間軸")+'</button><button class="btn small ghost" id="leave-btn">✕ 離開</button></div></div>';
h+='<div class="card stage-card"><h3>人生小舞台</h3><p class="muted">小人照著現在走到的事件做動作，在同一個地方一直演下去。</p><canvas id="stage-canvas" width="192" height="120"></canvas><p class="stage-cap" id="stage-cap"></p></div>';
var mapHtml='<div class="card"><h3>人生地圖</h3><p class="muted">一格是一年。走過的填綠色，現在這一年是酒紅框，還沒到的留白。</p><div class="lifemap" id="lifemap">';for(var yy=0;yy<p.lifespan;yy++){var cc=yy<Math.floor(state.age)?"done":(yy===Math.floor(state.age)?"now":"");mapHtml+='<i class="'+cc+'"></i>'}mapHtml+='</div><p class="small" id="map-note">已走 '+Math.floor(state.age)+' 年 · 還剩 '+(p.lifespan-Math.floor(state.age))+' 年</p></div>';
state._evHTML={};state._evRow={};state._shownIdx={};state._flat=[];
p.stages.forEach(function(s,si){s.events.forEach(function(ev){var idx=state._flat.length;state._flat.push({ev:ev,si:si,idx:idx});
state._evHTML[idx]=evHTML(p,ev,false,idx);
state._evRow[idx]='<div class="rec" data-age="'+esc(ev.age)+'" data-idx="'+idx+'"><span class="age-badge" style="white-space:nowrap">'+esc(ev.age)+' 歲</span><div class="r-body"><b>'+esc(ev.title)+'</b><p style="margin:2px 0">'+esc(ev.text)+'</p><div class="meta">'+esc(ev.place)+'　·　'+esc(ev.ref)+' '+tag(ev.kind)+'</div></div></div>'})});
var recRows=state._flat.filter(function(f){return state.showAll||state.age>=f.ev.age}).map(function(f){state._shownIdx[f.idx]=1;return state._evRow[f.idx]}).reverse().join("");
h+='<div class="card"><h2>人生紀錄</h2><p class="muted">最新在最上面。走到哪、記到哪；還沒走到的年份不會出現。</p><div class="record-box" id="record-box">'+recRows+'</div></div>';
h+='<div id="chrono">';
p.stages.forEach(function(s,si){var cards=state._flat.filter(function(f){return f.si===si&&(state.showAll||state.age>=f.ev.age)}).map(function(f){return state._evHTML[f.idx]}).join("");
h+='<div id="stage-blk-'+si+'"'+(cards?"":' style="display:none"')+'><div class="stage"><h3>'+esc(s.title)+'</h3><div class="range">'+esc(s.range)+'</div></div><div id="stage-evs-'+si+'">'+cards+'</div></div>'});
h+='</div>';
h+=mapHtml;
h+='<p id="storage-status" role="status" aria-live="polite"></p>';
h+='<div class="card"><h2>人生暫停點</h2><p class="muted">播放時不會自動暫停；走到這些年歲時會顯示反思問題，可以點選回應。跑到哪、出現到哪。</p><p class="small" id="pause-empty">還沒走到第一個暫停點。</p>';
p.pauses.forEach(function(ps){var pk=getPausePick(p,ps.age);var on=state.showAll||state.age>=ps.age;h+='<div class="card pause-card" data-pause="'+esc(ps.age)+'" style="margin:10px 0'+(on?"":";display:none")+'"><span class="pill">'+esc(ps.age)+' 歲</span><div class="q">'+esc(ps.q)+'</div>'+'<div style="margin-top:8px"><span class="small muted">沒時間寫？點一個就好：</span><br><button class="chip'+(pk==="hit"?" sel":"")+'" data-pause-pick="hit" data-age="'+esc(ps.age)+'">打中我了</button><button class="chip'+(pk==="diff"?" sel":"")+'" data-pause-pick="diff" data-age="'+esc(ps.age)+'">和我想的不一樣</button><button class="chip'+(pk==="save"?" sel":"")+'" data-pause-pick="save" data-age="'+esc(ps.age)+'">先記下來</button></div></div>'});
h+='</div>';
h+='<div class="card"><h2>抉擇點</h2><p class="muted">只寫歷史上真實發生過的抉擇。點一個選項，走走看；選另一條路，會在人生回顧裏長出一段標明「假設」的另一段人生。跑到哪、出現到哪。</p><p class="small" id="dec-empty">還沒走到第一個抉擇點。</p>';
p.decisions.forEach(function(d){var on2=state.showAll||state.age>=d.age;var ch=getChoice(p,d.age);h+='<div class="dec" data-age="'+esc(d.age)+'"'+(on2?"":' style="display:none"')+'><span class="pill">'+esc(d.age)+' 歲</span><b>'+esc(d.title)+'</b><p>'+esc(d.choice)+'</p><p class="muted">另一條路：'+esc(d.alt)+'</p><p>結果：'+esc(d.outcome)+'</p><p class="muted" style="margin-top:10px">如果是你，你會怎麼選？不用寫，點一個就好。</p><button class="opt-btn'+(ch==="his"?" sel":"")+'" data-choice="his" data-age="'+esc(d.age)+'">走他走過的路</button><button class="opt-btn'+(ch==="alt"?" sel":"")+'" data-choice="alt" data-age="'+esc(d.age)+'">走另一條路</button><p class="small" data-choice-line="'+esc(d.age)+'">'+(ch?(ch==="his"?'你選了：他走過的路（和他一樣）':'你選了：另一條路（和他不同）'):'')+'</p><p class="small" data-alt-line="'+esc(d.age)+'">'+(ch==="alt"?'這條路他沒有走。如果他走了，他的一生會從這裏轉彎——走完一生，在人生回顧裏看你的另一段人生。':'')+'</p><p class="small">'+esc(d.ref)+'</p></div>'});
h+='</div>';
h+='<div class="card"><h2>對照一個人</h2><p class="muted">和同時代或同主題的人並排比較一生。對照以年齡對齊，不以年份對齊。</p><select id="cmp-sel" aria-label="選擇對照人物">'+PEOPLE.filter(function(x){return x.id!==p.id}).map(function(x){return '<option value="'+esc(x.id)+'">'+esc(x.name)+'</option>'}).join("")+'</select><div id="cmp-out" style="margin-top:10px"></div></div>';
h+='<div class="card" id="review-card"></div>';
h+='<div class="card" id="next-card"></div>';
h+='<div class="card"><h2>資料來源與標示</h2><p>'+tag("經文")+' 聖經明記　'+tag("史料")+' 傳記、史料　'+tag("推測")+' 由年代倒推或未明記的年齡　'+tag("傳統說法")+' 召會傳統，非聖經明記　'+tag("模擬")+' 依時代、地理與生活條件模擬，非史料明記　壽數前加「約」者為推估數</p>'+p.sources.map(function(s){return '<p class="small">· '+esc(s)+'</p>'}).join("")+'</div>';
app.innerHTML=h;
startStage();
renderReview(p);
renderNext(p);
document.getElementById("scrub").oninput=function(e){stopPlay();state.age=parseFloat(e.target.value);rebuildLists();tickUpdate()};
document.getElementById("play-btn").onclick=function(){if(state.playing){stopPlay();renderPerson()}else{startPlay();renderPerson()}};
document.getElementById("replay-btn").onclick=function(){stopPlay();state.age=0;state.shown={};startPlay();renderPerson()};
document.getElementById("showall-btn").onclick=function(){state.showAll=!state.showAll;renderPerson()};
document.getElementById("leave-btn").onclick=function(){location.hash="#/"};
document.getElementById("next-dec-btn").onclick=function(){var nx=null;for(var k=0;k<p.decisions.length;k++){if(p.decisions[k].age>state.age){nx=p.decisions[k];break}}if(!nx){stopPlay();state.age=p.lifespan;renderPerson();return}stopPlay();state.age=nx.age;renderPerson()};
var sb=document.querySelectorAll("[data-speed]");for(var i=0;i<sb.length;i++){sb[i].onclick=function(e){state.speed=parseInt(e.target.getAttribute("data-speed"));renderPerson()}};
var cb=document.querySelectorAll("[data-choice]");for(var ci=0;ci<cb.length;ci++){cb[ci].onclick=function(e){var age=parseFloat(e.currentTarget.getAttribute("data-age"));var v=e.currentTarget.getAttribute("data-choice");if(!setChoice(p,age,v)){storageNotice("無法儲存選擇，請檢查瀏覽器儲存設定後重試。",e.currentTarget);return}storageNotice("");var btns=document.querySelectorAll('[data-choice][data-age="'+age+'"]');for(var bi=0;bi<btns.length;bi++){btns[bi].classList.toggle("sel",btns[bi].getAttribute("data-choice")===v)}var ln=document.querySelector('[data-choice-line="'+age+'"]');if(ln)ln.textContent=v==="his"?"你選了：他走過的路（和他一樣）":"你選了：另一條路（和他不同）";var al=document.querySelector('[data-alt-line="'+age+'"]');if(al)al.textContent=v==="alt"?"這條路他沒有走。如果他走了，他的一生會從這裏轉彎——走完一生，在人生回顧裏看你的另一段人生。":"";renderReview(p)}};
var pp=document.querySelectorAll("[data-pause-pick]");for(var pi=0;pi<pp.length;pi++){pp[pi].onclick=function(e){e.stopPropagation();var age=parseFloat(e.currentTarget.getAttribute("data-age"));var v=e.currentTarget.getAttribute("data-pause-pick");if(!setPausePick(p,age,v)){storageNotice("無法儲存回應，請檢查瀏覽器儲存設定後重試。",e.currentTarget);return}storageNotice("");var chips=document.querySelectorAll('[data-pause-pick][data-age="'+age+'"]');for(var qi=0;qi<chips.length;qi++){chips[qi].classList.toggle("sel",chips[qi].getAttribute("data-pause-pick")===v)}renderReview(p)}};
var sel=document.getElementById("cmp-sel");var pairPartner=null;PAIRS.forEach(function(pr){if(pr[0]===p.id)pairPartner=pr[1];if(pr[1]===p.id)pairPartner=pr[0]});sel.value=pairPartner||PEOPLE.filter(function(x){return x.id!==p.id})[0].id;
function renderCmp(){var q=byId(sel.value);if(!q)return;var cols=function(pp){var s="";pp.stages.forEach(function(st){s+='<div class="stage"><h3 style="font-size:16px">'+esc(st.title)+'</h3></div>';st.events.forEach(function(ev){s+='<p style="font-size:14px;margin:8px 0"><b>'+esc(ev.age)+' 歲</b>　'+esc(ev.title)+'</p>'})});return s};document.getElementById("cmp-out").innerHTML='<div class="compare"><div class="col"><h3>'+esc(p.name)+'</h3>'+cols(p)+'</div><div class="col"><h3>'+esc(q.name)+'</h3>'+cols(q)+'</div></div>'}
sel.onchange=renderCmp;renderCmp();updateNow();syncCards();
}
function renderHome(){var h="";
var top5=PEOPLE.slice().sort(function(a,b){return b.lifespan-a.lifespan}).slice(0,5);
h+='<div class="hero"><div class="hero-grid"><div><div class="mono kicker">你無法選擇生在哪個時代 · 也無法選擇生在哪個家</div><h1><a href="#/">一<span class="rd">生</span></a></h1><p>'+PEOPLE.length+' 個人的一生，按聖經與史料展開。抽一個人，把他的一生走到最後。</p><div class="live-counts"><div><b id="born-count">0</b><span>你打開這個頁面後出生的嬰兒</span></div><div><b id="died-count">0</b><span>同一段時間裏離世的人</span></div></div><p class="small">每秒約 4 人出生、約 2 人離世（約數）</p><div class="verse">「因為要緊的不是人怎樣看；人是看外貌，耶和華是看內心。」<br><span class="small">—— 撒母耳記上 16:7</span></div></div><div class="card hero-r"><h3>最長壽的人</h3>'+top5.map(function(pp){return '<div class="bar-row"><span>'+esc(pp.name)+'</span><span class="track"><i style="width:'+Math.round(pp.lifespan/top5[0].lifespan*100)+'%"></i></span><span>'+ageStr(pp)+'</span></div>'}).join("")+'<p class="small" style="margin-top:10px"><a href="#/sources">看全部 '+PEOPLE.length+' 位的壽數 →</a></p></div></div></div>';
h+='<div class="card" style="text-align:center"><h2>抽一個人，走他的一生</h2><p class="muted">像出生一樣，無法選擇。抽中誰，就走誰的一生。</p><button class="btn big" id="draw-btn">🎲 隨機抽一生</button><p class="small" style="margin-top:10px">從 '+PEOPLE.length+' 位中抽 · 抽中後自動開始跑他的一生</p></div>';
h+='<div class="card"><h2>怎麼走</h2><p style="font-size:15px">1 · 按「隨機抽一生」抽一個人　2 · 他的一生在約 90 秒裏展開，可以暫停、加速、拖動年齡；還沒走到的年份不會出現，走到哪、看到哪　3 · 到抉擇點時點一個選項，走走看；選另一條路，會在人生回顧裏長出一段標明「假設」的另一段人生　4 · 走完一生，下一生輪播會帶你去下一個人；也可以和另一個人並排對照。　5 · 播放時，下方「人生小舞台」有一個像素小人，照著現在走到的事件做動作；進度條上也有一個小人跟著走。　6 · 全程不用寫字，都用點的就好；暫停點也可以點一個回應。走完一生，會生成你的人生回顧。</p><p class="small">每段內容都標示出處：經文、史料、推測、傳統說法、模擬。不確定的地方不寫成定論。</p></div>';
h+='<p style="text-align:center;margin:20px 0 0"><a href="#/" id="show-all-link">查看全部 '+PEOPLE.length+' 位人物</a></p><div id="all-people" style="display:none">';
h+='</div>';
function buildPeople(){var h='';
["舊約","新約","召會歷史"].forEach(function(era){h+='<h2 style="margin:26px 0 4px">'+era+'</h2><div class="grid">'+PEOPLE.filter(function(p){return p.era===era}).map(function(p){return '<button class="person" data-id="'+esc(p.id)+'"><span class="tag era">'+esc(p.era)+'</span><div class="name">'+esc(p.name)+'</div><div class="en">'+esc(p.en)+' · '+esc(p.years)+'</div><div class="life">一生活了 '+ageStr(p)+' · '+esc(p.birth)+'</div><div class="tagline">'+esc(p.tagline)+'</div></button>'}).join("")+'</div>'});
h+='<div class="card"><h2>為甚麼是這些人</h2><p style="font-size:15px">部分人物在聖經或史料中只有片段記載；站內依時代、地理與生活條件補足的情境標為「模擬」，並非史料明記。其他內容依其依據標示為經文、史料、推測或傳統說法；不確定的地方不寫成定論。</p></div>';return h;}

app.innerHTML=h;
var btns=document.querySelectorAll("[data-id]");for(var i=0;i<btns.length;i++){btns[i].onclick=function(e){location.hash="#/p/"+e.currentTarget.getAttribute("data-id")}};
var sal=document.getElementById("show-all-link");if(sal){sal.onclick=function(event){event.preventDefault();var ap=document.getElementById("all-people");if(ap){var open=ap.style.display==="none";if(open&&!ap.dataset.built){ap.innerHTML=buildPeople();ap.dataset.built="1";ap.querySelectorAll("[data-id]").forEach(function(b){b.onclick=function(){location.hash="#/p/"+b.getAttribute("data-id")}})}ap.style.display=open?"block":"none";sal.textContent=open?"收起人物列表":"查看全部 '+PEOPLE.length+' 位人物"}}}
var drawBtn=document.getElementById("draw-btn");if(drawBtn){drawBtn.onclick=function(){drawBtn.disabled=true;var ov=document.createElement("div");ov.className="drawoverlay";ov.innerHTML='<div class="mono" style="color:var(--teal);font-size:12px;letter-spacing:2px">正在抽一個人</div><div class="big" id="draw-name"></div><div class="cols" id="draw-cols"></div>';document.body.appendChild(ov);var names=PEOPLE.map(function(p){return p.name});var picked=PEOPLE[Math.floor(Math.random()*PEOPLE.length)];var n=0;var nm=document.getElementById("draw-name");var iv=setInterval(function(){n++;nm.textContent=names[Math.floor(Math.random()*names.length)];if(n>=16){clearInterval(iv);nm.textContent=picked.name;document.getElementById("draw-cols").innerHTML='<div><b>時代</b>'+esc(picked.era)+'</div><div><b>出生</b>'+esc(picked.birth)+'</div><div><b>壽數</b>'+ageStr(picked)+'</div><div><b>身分</b>'+esc(picked.role)+'</div>';setTimeout(function(){ov.remove();drawBtn.disabled=false;window.__autoPlay=1;location.hash="#/p/"+picked.id},1400)}},90)}};
var born=0,died=0;var bc=document.getElementById("born-count"),dc=document.getElementById("died-count");if(window.__homeTimer)clearInterval(window.__homeTimer);window.__homeTimer=setInterval(function(){born+=4.3;died+=1.9;if(bc)bc.textContent=Math.floor(born);if(dc)dc.textContent=Math.floor(died)},1000);
window.scrollTo(0,0);
}
function renderCompare(){var h='<div class="hero" style="padding-top:26px"><h1 style="font-size:30px">人物對照</h1><p>同時代的兩個人，並排比較一生。對照以年齡對齊，不以年份對齊。</p></div>';
h+='<div class="card"><h2>預設對照</h2>'+PAIRS.map(function(pr){return '<p style="font-size:15px;margin:10px 0"><a href="#/compare/'+pr[0]+'/'+pr[1]+'"><b>'+esc(pr[2])+'</b></a><br><span class="muted">'+esc(pr[3])+'</span></p>'}).join("")+'</div>';
h+='<div class="card"><h2>自選兩個人</h2><div style="display:flex;gap:10px;flex-wrap:wrap"><select id="ca" aria-label="選擇第一位人物">'+PEOPLE.map(function(p){return '<option value="'+esc(p.id)+'"'+(p.id===state.cmpA?" selected":"")+'>'+esc(p.name)+'</option>'}).join("")+'</select><select id="cb" aria-label="選擇第二位人物">'+PEOPLE.map(function(p){return '<option value="'+esc(p.id)+'"'+(p.id===state.cmpB?" selected":"")+'>'+esc(p.name)+'</option>'}).join("")+'</select></div><div id="cout" style="margin-top:14px"></div></div>';
app.innerHTML=h;
function draw(){var a=byId(document.getElementById("ca").value),b=byId(document.getElementById("cb").value);if(!a||!b)return;var cols=function(pp){var s="";pp.stages.forEach(function(st){s+='<div class="stage"><h3 style="font-size:16px">'+esc(st.title)+'</h3><div class="range">'+esc(st.range)+'</div></div>';st.events.forEach(function(ev){s+='<p style="font-size:14px;margin:8px 0"><b>'+esc(ev.age)+' 歲</b>　'+esc(ev.title)+'<br><span class="muted">'+esc(ev.text)+'</span></p>'})});return s};document.getElementById("cout").innerHTML='<div class="compare"><div class="col"><h3>'+esc(a.name)+'（'+ageStr(a)+'）</h3>'+cols(a)+'</div><div class="col"><h3>'+esc(b.name)+'（'+ageStr(b)+'）</h3>'+cols(b)+'</div></div>'}
document.getElementById("ca").onchange=draw;document.getElementById("cb").onchange=draw;draw();
window.scrollTo(0,0);
}
function renderComparePair(aid,bid){state.cmpA=aid;state.cmpB=bid;renderCompare()}
function renderSources(){var h='<div class="hero" style="padding-top:26px"><h1 style="font-size:30px">資料來源</h1><p>內容務求有根有據。不確定的地方標示為推測、傳統說法或模擬，不編造。</p></div><div class="card"><h2>標示說明</h2><p>'+tag("經文")+' 聖經明記的敘述與數字　'+tag("史料")+' 傳記、史料與召會史記載　'+tag("推測")+' 聖經未明記、由年代倒推或學者推算　'+tag("傳統說法")+' 召會傳統流傳，非聖經明記　'+tag("模擬")+' 依時代、地理與生活條件模擬，非史料明記　壽數前加「約」者為推估數</p></div>';
PEOPLE.forEach(function(p){h+='<div class="card"><h3>'+esc(p.name)+' <span class="small">'+esc(p.years)+'</span></h3>'+p.sources.map(function(s){return '<p class="small">· '+esc(s)+'</p>'}).join("")+'</div>'});
var sorted=PEOPLE.slice().sort(function(a,b){return b.lifespan-a.lifespan});var mx=sorted[0],mn=sorted[sorted.length-1];
h+='<div class="card"><h2>'+PEOPLE.length+' 個人的一生有多長</h2>'+sorted.map(function(pp){return '<div class="bar-row"><span>'+esc(pp.name)+'</span><span class="track"><i style="width:'+Math.round(pp.lifespan/mx.lifespan*100)+'%"></i></span><span>'+ageStr(pp)+'</span></div>'}).join("")+'<p class="small">'+esc(mx.name)+' '+ageStr(mx)+'最長，'+esc(mn.name)+' '+ageStr(mn)+'最短。</p></div>';
h+='<div class="card"><h2>總說明</h2><p class="small">摩西的絕對年代有早說（約主前 1446 年）與晚說（約主前 13 世紀）兩說並存；大衛出生年約主前 1040 年為推算；彼得、保羅的殉道年份與方式為傳統說法；奧古斯丁受浸為 387 年復活節、396 年繼任主教；倪柝聲生於汕頭、1952 年 4 月 10 日被捕、1972 年 5 月 30 日離世於安徽白茅嶺。</p><p class="small">聖經引文以恢復本為主。歷史人物的傳記細節以公開傳記與召會史為準，細節記載不一之處只寫各方一致的部分。</p></div>';
app.innerHTML=h;window.scrollTo(0,0);
}
function route(){stopPlay();stopStage();if(window.__nextTimer){clearInterval(window.__nextTimer);window.__nextTimer=null}state._nextList=null;state._nextIdx=0;if(window.__homeTimer){clearInterval(window.__homeTimer);window.__homeTimer=null}var ov=document.querySelector(".drawoverlay");if(ov)ov.remove();var mbs=document.querySelectorAll(".modal-bg");for(var mi=0;mi<mbs.length;mi++)mbs[mi].remove();var h=location.hash||"#/";if(h!=="#/" && !window.peopleComplete && window.fullDataReady){app.innerHTML='<div class="card" role="status">資料載入中… / Loading…</div>';var requested=h;window.fullDataReady.then(function(){if((location.hash||"#/")===requested)route()}).catch(function(){if((location.hash||"#/")===requested)app.innerHTML='<div class="card" role="alert">資料載入失敗，請重新整理。 / Unable to load data. Please reload.</div>'});return}if(h.indexOf("#/p/")===0){var id=h.slice(4).split("/")[0];if(byId(id)){state.id=id;state.age=0;state.shown={};state.showAll=false;renderPerson();window.scrollTo(0,0);if(window.__autoPlay){window.__autoPlay=0;startPlay();renderPerson()}return}}if(h.indexOf("#/compare/")===0){var parts=h.slice(10).split("/");if(byId(parts[0])&&byId(parts[1])){renderComparePair(parts[0],parts[1]);return}}if(h==="#/compare"){renderCompare();return}if(h==="#/sources"){renderSources();return}state.id=null;renderHome()}
// Interface strings only; biographical, Scripture and source text remain unchanged.
var LANG_TEXT={
'一生':'Lives of Faith','聖經人物 · 召會歷史人物':'Bible figures · Church history','抽一生':'Explore','對照':'Compare','資料來源':'Sources','◐ 亮度':'◐ Theme',
'你無法選擇生在哪個時代 · 也無法選擇生在哪個家':'You cannot choose your time or family of birth',
'你打開這個頁面後出生的嬰兒':'Births since you opened this page','同一段時間裏離世的人':'Deaths in the same period','每秒約 4 人出生、約 2 人離世（約數）':'About 4 births and 2 deaths per second (estimates)',
'最長壽的人':'Longest lives','抽一個人，走他的一生':'Draw a person and explore their life','像出生一樣，無法選擇。抽中誰，就走誰的一生。':'As with birth, the choice is not yours. Explore the life you draw.','🎲 隨機抽一生':'🎲 Draw a life','怎麼走':'How to explore',
'1 · 按「隨機抽一生」抽一個人　2 · 他的一生在約 90 秒裏展開，可以暫停、加速、拖動年齡；還沒走到的年份不會出現，走到哪、看到哪　3 · 到抉擇點時點一個選項，走走看；選另一條路，會在人生回顧裏長出一段標明「假設」的另一段人生　4 · 走完一生，下一生輪播會帶你去下一個人；也可以和另一個人並排對照。　5 · 播放時，下方「人生小舞台」有一個像素小人，照著現在走到的事件做動作；進度條上也有一個小人跟著走。　6 · 全程不用寫字，都用點的就好；暫停點也可以點一個回應。走完一生，會生成你的人生回顧。':'1 · Draw a person. 2 · Their life unfolds in about 90 seconds; pause, change speed, or move the age slider. Events appear as they are reached. 3 · Choose at decision points; another path appears as a hypothetical life in the review. 4 · Continue to another life or compare two people. 5 · A small figure acts out events as playback progresses. 6 · Tap responses; no writing is needed. A review appears at the end.',
'每段內容都標示出處：經文、史料、推測、傳統說法、模擬。不確定的地方不寫成定論。':'Each passage is marked as Scripture, historical record, inference, tradition, or simulation. Uncertain details are not presented as fact.',
'為甚麼是這些人':'Why these people','部分人物在聖經或史料中只有片段記載；站內依時代、地理與生活條件補足的情境標為「模擬」，並非史料明記。其他內容依其依據標示為經文、史料、推測或傳統說法；不確定的地方不寫成定論。':'Some people are mentioned only briefly in Scripture or historical records. Context imagined from their time, place and living conditions is marked as simulation, not historical fact. Other content is marked by its source or degree of certainty.',
'舊約':'Old Testament','新約':'New Testament','召會歷史':'Church history','← 回人物列表':'← Back to people','人物檔案':'Profile','出生':'Birth','年代':'Period','時代':'Period','身分':'Identity','壽數':'Lifespan','歲 · 一生的長度':'years · lifespan','個事件':'events','個暫停點':'reflection points','個足跡地點':'places',
'今年的重心：':'Focus this year: ','調整年齡':'Adjust age','暫停':'Pause','▶ 播放他的一生':'▶ Play life','速度':'Speed','1× 約 90 秒走完一生':'1× takes about 90 seconds','↻ 重跑一次':'↻ Replay','快轉到下一個抉擇點 »':'Skip to next decision »','跑一生模式':'Playback mode','顯示全部時間軸':'Show full timeline','✕ 離開':'✕ Leave',
'人生小舞台':'Life on stage','小人照著現在走到的事件做動作，在同一個地方一直演下去。':'The figure acts out the current event on the same stage.','人生地圖':'Life map','一格是一年。走過的填綠色，現在這一年是酒紅框，還沒到的留白。':'Each square is a year. Green marks the past, the border marks the present, and empty squares mark the future.','人生紀錄':'Life record','最新在最上面。走到哪、記到哪；還沒走到的年份不會出現。':'Newest first. Events appear as they are reached.',
'人生暫停點':'Reflection points','播放時不會自動暫停；走到這些年歲時會顯示反思問題，可以點選回應。跑到哪、出現到哪。':'Playback continues as reflection questions appear. Tap a response when you reach one.','還沒走到第一個暫停點。':'The first reflection point has not been reached.','沒時間寫？點一個就好：':'Choose a response:','打中我了':'This speaks to me','和我想的不一樣':'I see it differently','先記下來':'Save for later',
'抉擇點':'Decision points','只寫歷史上真實發生過的抉擇。點一個選項，走走看；選另一條路，會在人生回顧裏長出一段標明「假設」的另一段人生。跑到哪、出現到哪。':'These decisions are based on historical events. Choose a path; an alternative appears as a hypothetical life in the review. Decisions appear as they are reached.','還沒走到第一個抉擇點。':'The first decision has not been reached.','另一條路：':'Alternative: ','結果：':'Outcome: ','如果是你，你會怎麼選？不用寫，點一個就好。':'What would you choose? Tap an option.','走他走過的路':'Take the same path','走另一條路':'Take another path','你選了：他走過的路（和他一樣）':'You chose the same path','你選了：另一條路（和他不同）':'You chose another path','這條路他沒有走。如果他走了，他的一生會從這裏轉彎——走完一生，在人生回顧裏看你的另一段人生。':'This path was not taken. See the hypothetical life in the review after completing this life.',
'對照一個人':'Compare a person','和同時代或同主題的人並排比較一生。對照以年齡對齊，不以年份對齊。':'Compare lives side by side by age, rather than calendar year.','選擇對照人物':'Choose a person to compare','人生回顧':'Life review','一生的長度':'Lifespan','個抉擇你選了':'decisions made','個暫停點你點了回應':'reflection responses','還沒選':'Not chosen','如果按你的選擇走——另一段人生（假設）':'Another life based on your choices (hypothetical)','↻ 再走一次他的一生':'↻ Replay this life','清除我的選擇':'Clear my choices','確定清除？點一下就清掉':'Confirm clear choices','下一生':'Next life','這一生走完了，換一個人繼續走。點一張卡，就去走他的一生。':'This life is complete. Choose a card to explore another.','🎲 再抽一生':'🎲 Draw another life',
'資料來源與標示':'Sources and labels','經文':'Scripture','史料':'Historical record','推測':'Inference','傳統說法':'Tradition','模擬':'Simulation','人物對照':'Compare lives','同時代的兩個人，並排比較一生。對照以年齡對齊，不以年份對齊。':'Compare two lives side by side by age, rather than calendar year.','預設對照':'Suggested comparisons','自選兩個人':'Choose two people','選擇第一位人物':'Choose the first person','選擇第二位人物':'Choose the second person','標示說明':'About the labels','總說明':'General notes',
'無法儲存選擇，請檢查瀏覽器儲存設定後重試。':'Could not save your choice. Check browser storage settings and try again.','無法儲存回應，請檢查瀏覽器儲存設定後重試。':'Could not save your response. Check browser storage settings and try again.','無法清除部分選擇，請檢查瀏覽器儲存設定。':'Some choices could not be cleared. Check browser storage settings.',
'正在抽一個人':'Drawing a person','站立':'Standing','行走':'Walking','讀書':'Reading','禱告':'Praying','講道':'Preaching','牧羊':'Shepherding','爭戰':'Fighting','坐監':'Imprisoned','寫作':'Writing','臥病':'Ill','離世':'Death','作王':'Reigning','成婚':'Marriage','遠行':'Travel','受浸':'Baptism','歌唱':'Singing','建造':'Building'
};
Object.assign(LANG_TEXT, {
'內容務求有根有據。不確定的地方標示為推測、傳統說法或模擬，不編造。':'Content is grounded in sources. Uncertain details are marked as inference, tradition, or simulation.',
'聖經明記的敘述與數字':'Accounts and numbers stated in Scripture','傳記、史料與召會史記載':'Biographies, historical records, and church history','聖經未明記、由年代倒推或學者推算':'Dates or ages inferred by scholars','召會傳統流傳，非聖經明記':'Church tradition, not stated in Scripture','依時代、地理與生活條件模擬，非史料明記':'Simulated from the time, place, and living conditions; not historical fact','壽數前加「約」者為推估數':'A lifespan preceded by “about” is an estimate',
'聖經明記':'Stated in Scripture','傳記、史料':'Biographies and historical records','由年代倒推或未明記的年齡':'Inferred or unrecorded ages','召會傳統，非聖經明記':'Church tradition, not stated in Scripture',
'兩位領袖，兩種起點：一個在宮廷長大，一個在野地牧羊。':'Two leaders with different beginnings: one raised in a palace, the other a shepherd.','同代使徒：一個是漁夫，一個是法利賽人；一個牧養猶太人，一個走向外邦。':'Contemporary apostles: a fisherman and a Pharisee, one shepherding Jews and the other going to the Gentiles.','相隔一千五百年：一個在花園悔改，一個在監獄持守。':'Fifteen centuries apart: one repented in a garden, the other remained faithful in prison.',
'下面這幾處，你選了和他不同的路。這不是歷史，只是「如果」：如果他當初這樣選，他的一生會從這裏轉彎。':'You chose different paths at these points. This is not history, but a hypothetical account of how the life might have changed.',
'他走了：':'Their path: ','你選了：':'Your choice: ','收起人物列表':'Hide people',
'抉擇選項與人生回顧：選項與回應只存在瀏覽器本機，只在自己的裝置上':'Choices and life reviews: choices and responses are stored only in this browser on your device',
'摩西的絕對年代有早說（約主前 1446 年）與晚說（約主前 13 世紀）兩說並存；大衛出生年約主前 1040 年為推算；彼得、保羅的殉道年份與方式為傳統說法；奧古斯丁受浸為 387 年復活節、396 年繼任主教；倪柝聲生於汕頭、1952 年 4 月 10 日被捕、1972 年 5 月 30 日離世於安徽白茅嶺。':'Two chronologies of Moses coexist: an early date of about 1446 BC and a later date in the 13th century BC. David’s birth around 1040 BC is an estimate. The dates and manner of Peter’s and Paul’s martyrdom follow tradition. Augustine was baptized at Easter 387 and became bishop in 396. Watchman Nee was born in Shantou, arrested on April 10, 1952, and died in Baimaoling, Anhui, on May 30, 1972.',
'聖經引文以恢復本為主。歷史人物的傳記細節以公開傳記與召會史為準，細節記載不一之處只寫各方一致的部分。':'Scripture quotations are primarily from the Recovery Version. Biographical details follow public biographies and church history; where accounts differ, only points of agreement are included.',
});
var language=(function(){var saved;try{saved=localStorage.getItem('lang')}catch(e){}if(saved==='zh'||saved==='zh-Hant'||saved==='en')return saved==='en'?'en':'zh';var langs=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||''];return langs.some(function(x){return /^zh(?:-|$)/i.test(x)})?'zh':'en'})();
function translateInterface(root){if(language!=='en')return;var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[],node;while(node=walker.nextNode())nodes.push(node);nodes.forEach(function(n){if(n.parentElement&&n.parentElement.closest('.ev,.rec')&&!n.parentElement.closest('.tag,.age-badge'))return;var v=n.nodeValue,trim=v.trim(),replacement=LANG_TEXT[trim];if(replacement)n.nodeValue=v.replace(trim,replacement);else if(n.parentElement&&n.parentElement.parentElement&&n.parentElement.parentElement.querySelector('.tag')&&v.indexOf('　')!==-1){n.nodeValue=v.split('　').map(function(part){var t=part.trim();return LANG_TEXT[t]||part}).join(' · ')}else if(/^.+走完了他的一生，你也走了一遍。/.test(trim))n.nodeValue=trim.replace(/^(.+)走完了他的一生，你也走了一遍。/, 'You followed $1 through this life. ').replace(/你選了 (\d+) 條另一條路，也走了一遍你自己的另一段人生。/, 'You also explored $1 alternative paths.');else if(/^(他走了：|你選了：)/.test(trim))n.nodeValue=trim.replace(/^他走了：/, 'Their path: ').replace(/^你選了：/, 'Your choice: ');else if(/^你陪 .* 走完的一生。已儲存的選擇只存在你自己的手機或瀏覽器裏。$/.test(trim))n.nodeValue=trim.replace(/^你陪 (.*) 走完的一生。.*$/,'You followed $1 through this life. Saved choices remain on your own device or browser.');else if(/^\d+ 個抉擇，你一個都還沒選。/.test(trim))n.nodeValue=trim.replace(/^(\d+).*$/,'No choices made among $1 decisions. Choose an option at a decision point to see it here.');else if(/^\d+ 個抉擇裏，你選了 /.test(trim))n.nodeValue=trim.replace(/^(\d+) 個抉擇裏，你選了 (\d+) 個；其中 (\d+) 次和他選了同一條路.*$/,'You made $2 of $1 decisions, choosing the same path $3 times.');else if(/^\d+ 個人的一生有多長$/.test(trim))n.nodeValue=trim.replace(/^(\d+).*$/,'Lifespans of $1 people');else if(/^查看全部 \d+ 位人物$/.test(trim))n.nodeValue=trim.replace(/^查看全部 (\d+) 位人物$/,'View all $1 people');else if(/^看全部 \d+ 位的壽數 →$/.test(trim))n.nodeValue=trim.replace(/^看全部 (\d+) 位的壽數 →$/,'See all $1 lifespans →');else if(/^從 \d+ 位中抽 · 抽中後自動開始跑他的一生$/.test(trim))n.nodeValue=trim.replace(/^從 (\d+) 位中抽.*$/,'Draw from $1 people · playback begins automatically');else if(/^\d+ 個人的一生，按聖經與史料展開。抽一個人，把他的一生走到最後。$/.test(trim))n.nodeValue=trim.replace(/^(\d+).*$/,'Explore the lives of $1 people based on Scripture and historical records. Draw a person and follow their life.');else if(/^已走 \d+ 年 · 還剩 \d+ 年$/.test(trim))n.nodeValue=trim.replace(/^已走 (\d+) 年 · 還剩 (\d+) 年$/,'$1 years completed · $2 years remaining');else if(/^今年的重心：/.test(trim))n.nodeValue=trim.replace('今年的重心：','Focus this year: ');else if(/^(\d+(?:\.\d+)?) 歲 \/ (約 )?(\d+) 歲$/.test(trim))n.nodeValue=trim.replace(/^(\d+(?:\.\d+)?) 歲 \/ (約 )?(\d+) 歲$/,'$1 years / $2$3 years').replace('約 ','about ');else if(/^約?\s*\d+(?:\.\d+)? 歲$/.test(trim))n.nodeValue=trim.replace(/^約\s*/, 'about ').replace(' 歲',' years');});if(root.querySelectorAll)root.querySelectorAll('[aria-label]').forEach(function(el){var v=el.getAttribute('aria-label');if(LANG_TEXT[v])el.setAttribute('aria-label',LANG_TEXT[v])})}
function setLanguage(){document.documentElement.lang=language==='zh'?'zh-Hant':'en';document.title=language==='en'?'Lives of Faith · Bible figures and church history':'一生 · 聖經人物與召會歷史人物';document.getElementById('lang-btn').setAttribute('aria-label',language==='en'?'Switch to Chinese':'切換成英文');}
setLanguage();if(language==='en'){document.querySelector('.topmicro').innerHTML='Free · <span id="top-count">'+PEOPLE.length+'</span> people · Based on Scripture and historical records · <span id="top-ver">'+VERSION+'</span>';document.getElementById('site-foot').textContent='Lives of Faith '+VERSION+' ('+VERSION_DATE+') · '+PEOPLE.length+' people · Based on Scripture and historical records (some content is simulated; see Sources)'}document.getElementById('lang-btn').onclick=function(){language=language==='en'?'zh':'en';try{localStorage.setItem('lang',language)}catch(e){}location.reload()};
var langObserver=new MutationObserver(function(records){if(language!=='en')return;langObserver.disconnect();records.forEach(function(r){if(r.type==='characterData'){if(r.target.parentNode)translateInterface(r.target.parentNode)}else r.addedNodes.forEach(function(n){if(n.nodeType===1)translateInterface(n);else if(n.nodeType===3&&n.parentNode)translateInterface(n.parentNode)})});langObserver.observe(document.body,{childList:true,characterData:true,subtree:true})});
langObserver.observe(document.body,{childList:true,characterData:true,subtree:true});translateInterface(document.body);

window.addEventListener("hashchange",route);route();
