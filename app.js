// ====== Список видео: меняй под себя ======
const B = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/";
const VIDEOS = [
  {id:"bunny", title:"Большой кролик и три проказника", channel:"Открытое кино", cat:"Мультфильмы", dur:"9:56", views:"1,2 млн", ago:"3 года назад", src:B+"BigBuckBunny.mp4", desc:"Добрый великан-кролик решает отомстить трём грызунам, которые сорвали его утро."},
  {id:"sintel", title:"Синтел: дорога к дракону", channel:"Открытое кино", cat:"Мультфильмы", dur:"14:48", views:"860 тыс.", ago:"2 года назад", src:B+"Sintel.mp4", desc:"Девушка отправляется в далёкий путь, чтобы найти своего дракона."},
  {id:"elephants", title:"Сон слонов: странная машина", channel:"Студия Орфей", cat:"Мультфильмы", dur:"10:53", views:"430 тыс.", ago:"4 года назад", src:B+"ElephantsDream.mp4", desc:"Двое героев исследуют огромную механическую вселенную."},
  {id:"tears", title:"Слёзы стали: фантастика", channel:"Мастерская Мира", cat:"Кино", dur:"12:14", views:"2,1 млн", ago:"1 год назад", src:B+"TearsOfSteel.mp4", desc:"Команда учёных пытается спасти мир от катастрофы."},
  {id:"blazes", title:"Огненные кадры за 15 секунд", channel:"Короткие истории", cat:"Короткие", dur:"0:15", views:"92 тыс.", ago:"2 недели назад", src:B+"ForBiggerBlazes.mp4", desc:"Яркий ролик на один вдох."},
  {id:"escapes", title:"Побег: короткий ролик", channel:"Короткие истории", cat:"Короткие", dur:"0:15", views:"58 тыс.", ago:"месяц назад", src:B+"ForBiggerEscapes.mp4", desc:"Совсем коротко и в движении."},
  {id:"fun", title:"Весёлый ролик на 15 секунд", channel:"Короткие истории", cat:"Короткие", dur:"0:15", views:"31 тыс.", ago:"5 дней назад", src:B+"ForBiggerFun.mp4", desc:"Минутка хорошего настроения."},
  {id:"joy", title:"Покатушки: короткий ролик", channel:"Дорога и ветер", cat:"Короткие", dur:"0:15", views:"77 тыс.", ago:"неделю назад", src:B+"ForBiggerJoyrides.mp4", desc:"Скорость, дорога и немного азарта."}
];
// ===========================================

const $ = s => document.querySelector(s), view = $("#view");
const PAL = [["#2f5bff","#7a5cff"],["#0e8f7a","#3bc4a0"],["#d9486a","#ff8a5c"],["#8a4fff","#d56bff"],["#d98a00","#ffc233"],["#1d7fc4","#46c2e8"]];
const colors = i => ({"--c1":PAL[i%PAL.length][0],"--c2":PAL[i%PAL.length][1]});
const st = k => { try { return JSON.parse(localStorage.getItem(k)||"null"); } catch { return null; } };
const sv = (k,v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
let liked = st("liked")||{}, saved = st("saved")||{}, subs = st("subs")||{}, comments = st("comments")||{};
let cat = "Все", query = "";
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const style = i => Object.entries(colors(i)).map(([k,v])=>k+":"+v).join(";");
function toast(t){const e=$("#toast");e.textContent=t;e.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove("show"),1800);}

function card(v, i){
  return `<a class="card" href="#/watch/${v.id}">
    <div class="thumb" style="${style(i)}"><video src="${esc(v.src)}#t=2" preload="metadata" muted playsinline></video><span class="dur">${v.dur}</span></div>
    <div class="meta"><div class="ava" style="${style(i+2)}">${esc(v.channel[0])}</div>
    <div><h3>${esc(v.title)}</h3><div class="sub">${esc(v.channel)}</div><div class="sub">${v.views} просмотров, ${v.ago}</div></div></div></a>`;
}
const filtered = () => VIDEOS.filter(v => (cat==="Все"||v.cat===cat) && (v.title+" "+v.channel).toLowerCase().includes(query.toLowerCase()));

function home(){
  const cats = ["Все", ...new Set(VIDEOS.map(v=>v.cat))];
  view.innerHTML = `<div class="chips">${cats.map(c=>`<button class="chip" aria-pressed="${c===cat}" data-cat="${c}">${c}</button>`).join("")}</div><div class="grid" id="grid"></div>`;
  view.querySelectorAll(".chip").forEach(b=>b.onclick=()=>{cat=b.dataset.cat;home();});
  grid(filtered());
}
function grid(list){
  $("#grid").innerHTML = list.length ? list.map((v,i)=>card(v,VIDEOS.indexOf(v))).join("") :
    `<div class="empty"><b>Ничего не нашли</b>Попробуйте другое слово или выберите другую тему.</div>`;
}
function watch(id){
  const i = VIDEOS.findIndex(v=>v.id===id), v = VIDEOS[i];
  if(!v){location.hash="#/";return;}
  const list = (comments[id]||[]);
  view.innerHTML = `<div class="watch"><div class="player"><video src="${esc(v.src)}" controls autoplay playsinline></video></div>
  <div class="info"><h1>${esc(v.title)}</h1><div class="sub">${v.views} просмотров, ${v.ago}</div>
  <div class="row"><div class="ava" style="${style(i+2)}">${esc(v.channel[0])}</div><div class="grow"><b>${esc(v.channel)}</b></div>
    <button class="btn primary" id="sub" aria-pressed="${!!subs[v.channel]}">${subs[v.channel]?"Вы подписаны":"Подписаться"}</button></div>
  <div class="row"><button class="btn" id="like" aria-pressed="${!!liked[id]}">${liked[id]?"Нравится":"Мне нравится"}</button>
    <button class="btn" id="save" aria-pressed="${!!saved[id]}">${saved[id]?"В избранном":"В избранное"}</button></div>
  <div class="desc">${esc(v.desc)}</div>
  <h2>Комментарии: <span id="cn">${list.length}</span></h2>
  <form class="cform" id="cf"><input id="ci" placeholder="Напишите комментарий" maxlength="300"><button class="btn primary">Отправить</button></form>
  <div id="cl">${list.map(c=>cm(c)).join("")}</div>
  <h2>Смотрите также</h2><div class="grid" style="padding:0">${VIDEOS.filter(x=>x.id!==id).slice(0,4).map(x=>card(x,VIDEOS.indexOf(x))).join("")}</div></div></div>`;
  const tog = (btn,store,key,key2,on,off,name)=>{btn.onclick=()=>{store[key]=!store[key];sv(key2,store);btn.setAttribute("aria-pressed",!!store[key]);btn.textContent=store[key]?on:off;};};
  tog($("#like"),liked,id,"liked","Нравится","Мне нравится");
  tog($("#save"),saved,id,"saved","В избранном","В избранное");
  tog($("#sub"),subs,v.channel,"subs","Вы подписаны","Подписаться");
  $("#cf").onsubmit = e => {e.preventDefault();const t=$("#ci").value.trim();if(!t)return;
    (comments[id]=comments[id]||[]).unshift(t);sv("comments",comments);$("#cl").insertAdjacentHTML("afterbegin",cm(t));$("#ci").value="";$("#cn").textContent=comments[id].length;};
  scrollTo(0,0);
}
const cm = t => `<div class="cm"><div class="ava" style="--c1:#5d6b78">Я</div><div><b>Вы</b><div>${esc(t)}</div></div></div>`;
function savedPage(){
  const l = VIDEOS.filter(v=>saved[v.id]);
  view.innerHTML = `<h2 style="padding:0 14px">Избранное</h2><div class="grid" id="grid"></div>`;
  if(l.length) grid(l); else $("#grid").innerHTML = `<div class="empty"><b>Здесь пока пусто</b>Нажмите «В избранное» под любым видео, и оно появится здесь.</div>`;
}
function upload(){
  view.innerHTML = `<form class="form" id="uf"><h2 style="margin:0">Загрузить видео</h2>
  <label class="drop" for="file"><b>Выберите видео на телефоне</b><span id="fn">Файл останется на устройстве</span></label>
  <input id="file" type="file" accept="video/*" hidden>
  <label>Название<input type="text" id="ut" placeholder="О чём ролик" required maxlength="100"></label>
  <label>Канал<input type="text" id="uc" placeholder="Ваше имя или название" maxlength="40"></label>
  <button class="btn primary" style="padding:13px">Опубликовать</button></form>`;
  $("#file").onchange = e => $("#fn").textContent = e.target.files[0]?.name || "Файл останется на устройстве";
  $("#uf").onsubmit = e => {
    e.preventDefault(); const f = $("#file").files[0];
    if(!f){toast("Сначала выберите видео");return;}
    const id = "u"+Date.now(), url = URL.createObjectURL(f);
    VIDEOS.unshift({id,title:$("#ut").value.trim(),channel:$("#uc").value.trim()||"Вы",cat:"Мои",dur:"—",views:"0",ago:"только что",src:url,desc:"Загружено с вашего телефона. Видео доступно до закрытия приложения."});
    toast("Видео опубликовано"); location.hash = "#/watch/"+id;
  };
}
function route(){
  const [,p,a] = location.hash.split("/");
  document.querySelectorAll(".tabs a").forEach(t=>t.classList.toggle("on", t.dataset.tab===(p==="upload"?"upload":p==="saved"?"saved":"home")));
  if(p==="watch") watch(a); else if(p==="upload") upload(); else if(p==="saved") savedPage(); else home();
}
$("#searchForm").onsubmit = e => {e.preventDefault();query=$("#q").value;cat="Все";if(location.hash&&location.hash!=="#/")location.hash="#/";else home();$("#q").blur();};
$("#q").oninput = () => {query=$("#q").value; if(!location.hash||location.hash==="#/"){grid(filtered());}};
addEventListener("hashchange", route); route();
