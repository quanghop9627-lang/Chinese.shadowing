let player = null;
let playerReady = false;
let sentences = [];
let currentIndex = -1;
let repeatEnabled = false;
let repeatTimer = null;

const $ = id => document.getElementById(id);
const sample = `12|15|你在做什么？|Nǐ zài zuò shénme?|Bạn đang làm gì?
16|19|我在学习中文。|Wǒ zài xuéxí Zhōngwén.|Tôi đang học tiếng Trung.
20|23|你学了多长时间？|Nǐ xué le duō cháng shíjiān?|Bạn học được bao lâu rồi?`;

function extractVideoId(value){
  try{
    const u = new URL(value.trim());
    if(u.hostname.includes("youtu.be")) return u.pathname.slice(1).split("/")[0];
    if(u.searchParams.get("v")) return u.searchParams.get("v");
    const parts = u.pathname.split("/").filter(Boolean);
    const marker = parts.findIndex(x => ["embed","shorts","live"].includes(x));
    if(marker >= 0 && parts[marker+1]) return parts[marker+1];
  }catch(e){}
  return null;
}

window.onYouTubeIframeAPIReady = function(){
  // Player is created after the user supplies a video URL.
};

function loadVideo(){
  const id = extractVideoId($("youtubeUrl").value);
  if(!id){ alert("Link YouTube chưa đúng. Hãy dán link dạng youtube.com/watch?v=..."); return; }
  $("playerPlaceholder").style.display = "none";
  if(player){ player.loadVideoById(id); return; }
  player = new YT.Player("player",{
    videoId:id,
    playerVars:{playsinline:1,rel:0},
    events:{
      onReady:()=>{playerReady=true; applySpeed();},
      onError:e=>alert("YouTube không phát được video này (mã lỗi "+e.data+"). Thử video khác hoặc mở trực tiếp trên YouTube.")
    }
  });
}

function parseSubtitles(raw){
  const out=[];
  raw.split(/\r?\n/).forEach((line,i)=>{
    const s=line.trim();
    if(!s || s.startsWith("#")) return;
    const p=s.split("|").map(x=>x.trim());
    if(p.length<5) return;
    const start=Number(p[0]), end=Number(p[1]);
    if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start) return;
    out.push({start,end,zh:p[2],py:p[3],vi:p.slice(4).join("|")});
  });
  return out.sort((a,b)=>a.start-b.start);
}

function loadSubtitles(){
  sentences=parseSubtitles($("subtitleInput").value);
  currentIndex=-1;
  renderSentences();
  $("subtitleStatus").textContent=sentences.length ? `Đã tải ${sentences.length} câu.` : "Không đọc được phụ đề. Kiểm tra định dạng từng dòng.";
  showCurrent(null);
}

function renderSentences(){
  $("sentenceCount").textContent=sentences.length+" câu";
  const list=$("sentenceList");
  list.innerHTML="";
  if(!sentences.length){list.innerHTML='<p class="hint">Chưa có phụ đề.</p>';return;}
  sentences.forEach((s,i)=>{
    const b=document.createElement("button");
    b.className="sentence"+(i===currentIndex?" active":"");
    b.innerHTML=`<span class="time">${formatTime(s.start)}–${formatTime(s.end)}</span><div class="zh"></div><div class="py"></div><div class="vi"></div>`;
    b.querySelector(".zh").textContent=s.zh;
    b.querySelector(".py").textContent=s.py;
    b.querySelector(".vi").textContent=s.vi;
    b.addEventListener("click",()=>selectSentence(i,true));
    list.appendChild(b);
  });
}
function formatTime(n){const m=Math.floor(n/60),s=Math.floor(n%60);return `${m}:${String(s).padStart(2,"0")}`;}
function showCurrent(s){
  $("currentChinese").textContent=s?s.zh:"Chọn một câu bên dưới";
  $("currentPinyin").textContent=s?s.py:"";
  $("currentMeaning").textContent=s?s.vi:"";
}
function selectSentence(i,seek){
  currentIndex=i; const s=sentences[i]; showCurrent(s); renderSentences();
  if(seek && playerReady){player.seekTo(s.start,true);player.pauseVideo();}
}
function applySpeed(){if(playerReady) player.setPlaybackRate(Number($("speed").value));}
function playCurrent(){
  if(currentIndex<0){alert("Hãy chọn một câu trước.");return;}
  if(!playerReady){alert("Hãy mở video YouTube trước.");return;}
  const s=sentences[currentIndex];
  player.setPlaybackRate(Number($("speed").value));
  player.seekTo(s.start,true);player.playVideo();
  clearInterval(repeatTimer);
  repeatTimer=setInterval(()=>{
    if(!playerReady)return;
    if(player.getCurrentTime()>=s.end){
      if(repeatEnabled){player.seekTo(s.start,true);player.playVideo();}
      else{player.pauseVideo();clearInterval(repeatTimer);}
    }
  },180);
}
function getSaved(){try{return JSON.parse(localStorage.getItem("cs_saved")||"[]")}catch(e){return []}}
function saveCurrent(){
  if(currentIndex<0){alert("Hãy chọn câu muốn lưu.");return;}
  const s=sentences[currentIndex], saved=getSaved();
  if(saved.some(x=>x.zh===s.zh)){alert("Câu này đã được lưu.");return;}
  saved.unshift(s);localStorage.setItem("cs_saved",JSON.stringify(saved));renderSaved();
}
function renderSaved(){
  const list=$("savedList"), saved=getSaved();list.innerHTML="";
  if(!saved.length){list.innerHTML='<p class="hint">Các câu bạn lưu sẽ xuất hiện ở đây.</p>';return;}
  saved.forEach(s=>{
    const d=document.createElement("div");d.className="saved-item";
    const zh=document.createElement("strong");zh.textContent=s.zh;
    const py=document.createElement("div");py.textContent=s.py;
    const vi=document.createElement("small");vi.textContent=s.vi;
    d.append(zh,py,vi);list.appendChild(d);
  });
}
$("loadVideo").addEventListener("click",loadVideo);
$("loadSubtitles").addEventListener("click",loadSubtitles);
$("sampleBtn").addEventListener("click",()=>{$("subtitleInput").value=sample;loadSubtitles();});
$("speed").addEventListener("change",applySpeed);
$("playCurrent").addEventListener("click",playCurrent);
$("saveCurrent").addEventListener("click",saveCurrent);
$("repeatBtn").addEventListener("click",()=>{
  repeatEnabled=!repeatEnabled;
  $("repeatBtn").textContent="Lặp câu: "+(repeatEnabled?"BẬT":"TẮT");
  $("repeatBtn").style.background=repeatEnabled?"#dce8ff":"#edf1f8";
});
$("clearSaved").addEventListener("click",()=>{
  if(confirm("Xóa toàn bộ câu đã lưu?")){localStorage.removeItem("cs_saved");renderSaved();}
});
$("subtitleInput").value=sample;
loadSubtitles();renderSaved();
if("serviceWorker" in navigator && location.protocol.startsWith("http")){
  window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
}
