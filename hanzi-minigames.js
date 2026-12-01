/* 小遊戲（hanzi-minigames.js）── 生詞賓果、翻牌配對、快問快答、句子排序
   Quinn（2026-10-07）：「幫我製作一些生詞賓果、翻牌配對、快問快答搶分、句子排序這些遊戲，全部都幫我做」
   題目都從「我的課本」來（老師後台指派的課）；沒有課本的時候用華語八千詞。
   不翻成越南文（data-novi）。不用電腦語音（Quinn 不要 AI 聲音考聽力）。
   快問快答的「老師開房」用 Firestore 的 hz_rooms（跟大富翁連線同一個集合），學生用自己的帳號登入、輸入代碼加入。 */
(() => {
"use strict";
function boot(){
const A = window.HZAPI; if (!A || window.__MG) return; window.__MG = true;
const { CH, LEVELS, C, shuffle, pyOf, sfx, burst, toast, centerOf, distractors, okDistract, sameWord } = A;/* VAR_V1468 */
const $ = s => document.querySelector(s);
const el = (tag, attrs = {}, kids = []) => { const fn = {}, at = {}; for (const k in attrs){ if (typeof attrs[k] === "function") fn[k] = attrs[k]; else if (attrs[k] != null && attrs[k] !== false) at[k] = attrs[k]; } const n = A.el(tag, at, kids); Object.assign(n, fn); return n; };
const HAN = /^[㐀-鿿]+$/;
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const btn = (text, onclick, cls) => el("button", { class:"btn " + (cls || ""), type:"button", text, onclick });

// ---------- 設定（記在這台裝置）----------
const SET = { src:"course", tb:"", lids:[], lv:1 };
try { Object.assign(SET, JSON.parse(localStorage.getItem("hz-mg") || "{}")); } catch(e){}
const keep = () => { try { localStorage.setItem("hz-mg", JSON.stringify(SET)); } catch(e){} };

/* ══════ GAMEHW_V1553 翻牌作業模式 ══════
   老師在後台指派的翻牌作業，學生從「我的作業」點進來會帶 ?task=<作業id>。
   這時候不給他挑課、不給他挑幾對——直接用老師指定的那幾課生詞開一盤，
   配完就把「幾分、翻了幾次、花多久」寫回他自己的漢字紀錄（rec.gt）。
   作業單本身存在 lessons（kind:'gametask'），讀法跟課本一樣是
   read_uids array-contains 自己，所以安全規則不用動。 */
const GT = { id:"", doc:null, saved:false, only:false };
try { GT.id = (new URLSearchParams(location.search).get("task") || "").trim(); } catch(e){}
/* GTONLY_V1568 只要網址帶了 ?task=，這一頁從頭到尾就只做這份作業。
   GT.id 在讀失敗的時候會被清掉（gtFail），所以另外記一個 only 當旗子——
   不然一失敗就掉回「全部遊戲」那個選單，那正是 Quinn 不要的。 */
GT.only = !!GT.id;
/* CGAME_V1736 老師教室的生詞遊戲（?class=代碼&task=題目）：不走平台的作業，題目由 hanzi-game.js 讀好塞進來 */
try { const _c = new URLSearchParams(location.search).get("class"); if (_c){ GT.id = ""; GT.only = false; GT.cls = _c; } } catch(e){}

// ---------- 題目來源：生詞＋句子 ----------
function pool(){
  const words = [], seen = new Set(), sents = [];
  /* CLOZE_V1428 每個詞自己的例句也帶出來（課本生詞欄第四格就是那一句），句子挖空要用。 */
  const exOf = (ex, w) => (Array.isArray(ex) ? ex : []).map(x => String(x || "").replace(/\s+/g, "")).filter(x => x.indexOf(w) >= 0);
  const put = (w, py, mean, ex) => { w = String(w || "").trim(); py = (py || "").trim(); if (!w || !HAN.test(w) || w.length > 4) return;
    if (seen.has(w)){ const o = words.find(x => x.w === w); if (o && py && o.fb){ o.py = py; o.fb = false; } if (o && !o.mean && mean) o.mean = mean.trim();
      if (o && !(o.ex || []).length) o.ex = exOf(ex, w); return; }
    seen.add(w); words.push({ w, py:py || [...w].map(c => pyOf(c)).join(""), fb:!py, mean:(mean || "").trim(), ex:exOf(ex, w) }); };
  if (SET.src === "course" && C.lessons.length){
    SET.lids.filter(id => C.byId[id]).forEach(id => { const L = C.byId[id];
      L.chars.forEach(x => { const w = x.word || x.w; put(w, [...w].length > 1 ? (x.w === w ? x.wpy : "") : x.py, x.mean, x.ex); (x.ex || []).forEach(s => sents.push(s)); });
      (L.sents || []).forEach(s => sents.push(s)); });
  } else {
    const L = LEVELS[SET.lv] || LEVELS[1]; (L ? L.stages : []).forEach(st => st.chars.forEach(c => { const e = CH[c]; if (e && e.w) put(e.w, e.w.length === 1 ? e.py : "", "", null); }));
  }
  const S2 = [...new Set(sents.map(s => String(s).replace(/\s+/g, "")))].filter(s => { const n = [...s].length; return n >= 5 && n <= 24 && /[㐀-鿿]/.test(s) && !/[A-Za-z]/.test(s); });
  return { words, sents:S2 };
}
const srcName = () => SET.src === "course" && C.lessons.length ? (SET.lids.filter(id => C.byId[id]).map(id => C.byId[id].label.split("・").pop()).join("、") || "還沒選課") : ((LEVELS[SET.lv] || {}).name || "華語八千詞");

// ---------- 畫面骨架 ----------
let GAME = null; // 現在在玩哪一個：{ k, stop() }
function panel(){ const P = $("#p-mg"); if (P && !P.hasAttribute("data-novi")){ P.setAttribute("data-novi", ""); P.setAttribute("translate", "no"); P.classList.add("notranslate"); } return P; }
function fsOn(){ try { const d = document.documentElement; if (!document.fullscreenElement && d.requestFullscreen) d.requestFullscreen({ navigationUI:"hide" }).catch(() => {}); } catch(e){} }
function fsOff(){ try { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {}); } catch(e){} }
const isFs = () => !!document.fullscreenElement;
function stopGame(){ if (GAME && GAME.stop) try { GAME.stop(); } catch(e){} GAME = null; document.body.classList.remove("mg-ingame"); }
function shell(title, sub){
  const P = panel(); P.innerHTML = ""; document.body.classList.add("mg-ingame");
  const fsb = btn(isFs() ? "縮小" : "全螢幕", () => { isFs() ? fsOff() : fsOn(); setTimeout(() => { fsb.textContent = isFs() ? "縮小" : "全螢幕"; }, 300); }, "small");
  /* GTONLY_V1568 作業模式（?task=）：左上角那顆本來是「← 全部遊戲」，
     按下去就是 Quinn 說的「全部的遊戲都會出現」。這裡改成直接回我的作業。 */
  const back = GT.cls
    ? btn("← 回班級", () => { stopGame(); fsOff(); try { location.href = "room.html?c=" + encodeURIComponent(GT.cls); } catch(e){} }, "small")
    : GT.only
    ? btn("← 回我的作業", () => { stopGame(); fsOff(); try { location.href = "student.html"; } catch(e){} }, "small")
    : btn(GAPP ? "← 全部遊戲" : "← 小遊戲", () => { stopGame(); fsOff(); home(); }, "small");
  P.append(el("div", { class:"mghead" }, [back, el("b", { class:"hz", text:title }), sub ? el("span", { class:"muted", text:sub }) : null, el("span", { class:"sp" }), fsb]));
  const body = el("div", { class:"mgbody" }); P.append(body); return body;
}
const GAMES = [
  { k:"bingo", t:"生詞賓果", d:"老師叫詞，學生找詞，先連成一條線的人贏。可以跟電腦玩，也可以全班一起玩。", ic:"賓" },
  { k:"flip", t:"翻牌配對", d:"翻兩張牌，把「詞」和它的拼音（或意思）配成一對。", ic:"配" },
  { k:"quiz", t:"快問快答", d:"看拼音選詞、看詞選拼音、選字填空。全班用手機一起搶分，或自己練習。", ic:"答" },
  { k:"order", t:"句子排序", d:"把課文的句子打散，排回正確的順序。", ic:"排" },
  { k:"cloze", t:"句子挖空", d:"用這個詞在課本裡的那一句，把詞挖掉讓學生填。要看懂整句才填得出來，不是比對拼音。", ic:"空" }/* CLOZE_V1428 */
];
const GAPP = document.body.classList.contains("games-app");
/* JOIN_V1450 games.html?join=1 或 #join → 直接開「學生加入」 */
const WANT_JOIN = (function(){ try { return /(^|[?&])join=1/.test(location.search) || /^#join$/i.test(location.hash); } catch(e){ return false; } })();
const FWCARD = { k:"fw", t:"大富翁", d:"擲骰子走棋盤，地是課本的生詞。答對才買得到地，機會卡、命運卡要看懂中文。", ic:"富" };
const RVCARD = { k:"revenge", t:"錯題復仇戰", d:"把你以前答錯過的字詞抓回來重打一次。同一個字答對兩次，難字本上才會消掉。", ic:"復" };/* REVENGE_V1436 */
/* UI_V1433：字謎猜猜看本來只有上面的分頁有，卡片牆裡沒有，分頁 8 個、卡片只有 6 張，對不起來。 */
const RDCARD = { k:"riddle", t:"字謎猜猜看", d:"把一個字拆成部件當謎面，猜是哪個字。可以自己玩，也可以投影出來帶全班一起猜。", ic:"謎" };
function selTab(k){ document.querySelectorAll("nav.tabs button").forEach(b => b.setAttribute("aria-selected", String(b.dataset.tab === "mg" ? (b.dataset.game || "") === (k || "") : false))); }
let JOIN_DONE = false;/* JOIN_V1450 */
function home(){
  /* JOIN_V1450 從學生頁帶 ?join=1 進來：第一次不要停在首頁，直接開「學生加入」。
     之後按「← 全部遊戲」還是會正常回到這裡。 */
  if (GAPP && WANT_JOIN && !JOIN_DONE){ JOIN_DONE = true; try { joinOnly(); return; } catch(e){} }
  /* GAMEHW_V1553 帶著 ?task= 進來＝老師指派的翻牌作業，直接開那一盤，不停在首頁。
     課本還沒讀完的時候 gtBoot 會回 false，等 loadCourse 讀好再呼叫 home() 就會進得來。 */
  if (GT.cls && !GT.clsReady){ const P0 = panel(); P0.innerHTML = ""; P0.append(el("p", { class:"muted", text:"正在讀取老師出的題目…" })); return; }
  if (GT.only && !GT.saved){ try { if (gtBoot()) return; } catch(e){}
    /* GTONLY_V1568 gtBoot 回 false＝這份作業開不起來，gtFail 已經把說明畫上去了。
       這裡要直接回去，不然底下就會把八款遊戲的選單蓋上來。 */
    if (GT.fail) return; }
  stopGame(); try { Object.assign(SET, JSON.parse(localStorage.getItem("hz-mg") || "{}")); } catch(e){}
  if (GAPP) selTab("");
  const P = panel(); P.innerHTML = "";
  /* UI_V1433：games.html 的頁首已經有「生詞遊戲」四個大字了，這裡不要再印第二次。 */
  P.append(el("div", { class:"mgtop" }, (GAPP ? [] : [el("h2", { text:"小遊戲" })]).concat([el("p", { class:"muted", text:"先選要玩哪幾課的生詞，再選一個遊戲。" })])));
  P.append(srcPicker());
  mgWaitWatch(); /* MGWAIT_V1418 */
  const g = el("div", { class:"mggrid" });
  /* UI_V1433 → NOGO_V1445：卡片先講清楚「這一款現在玩不了」，不要等點下去才跳提示。
     V1433 我只看「有沒有課文句子」，但句子挖空真正的條件是「生詞有沒有附例句」——
     課文有句子、生詞沒例句的時候，卡片看起來正常，點了才跳「挖不出空來」。
     這裡改成跟 openGame 的擋法逐條對齊，理由也照每一款分開寫。 */
  let PL = null; try { PL = pool(); } catch(e){}
  const whyNo = (k) => {
    if (!PL) return "";
    const nw = PL.words.length;
    if (k === "order") return PL.sents.length < 3
      ? (SET.src === "course" ? "這幾課沒有課文句子，排不出順序。" : "句子排序要用「我的課本」的課文。") : "";
    if (k === "cloze") return clozeCount(PL) < 4 ? "這幾課的生詞沒有附例句，挖不出空來。" : "";
    const need = { bingo:9, flip:6, quiz:4 }[k];
    return (need && nw < need) ? ("生詞不夠，至少要 " + need + " 個（現在 " + nw + " 個）。") : "";
  };
  const cards = GAPP ? [FWCARD].concat(GAMES) : GAMES.slice();
  if (GAPP && document.querySelector('nav.tabs button[data-tab="riddle"]')) cards.push(RDCARD);
  if (GAPP && document.querySelector('nav.tabs button[data-game="revenge"]')) cards.push(RVCARD);/* REVENGE_V1436 */
  cards.forEach(x => {
    const why = whyNo(x.k);
    const kids = [el("span", { class:"mgic hz", text:x.ic }), el("b", { text:x.t }), el("small", { text:x.d })];
    if (why) kids.push(el("em", { class:"mgneed", text:why }));
    g.append(el("button", { class:"mgcard" + (why ? " off" : ""), type:"button", "data-g":x.k,
      onclick: () => { if (x.k === "fw") return goFw();
        if (x.k === "riddle"){ const t = document.querySelector('nav.tabs button[data-tab="riddle"]'); if (t) t.click(); return; }
        openGame(x.k); } }, kids));
  });
  P.append(g);
}
/* MGWAIT_V1418：課本是「登入之後」才去抓的（老師帳號要抓整個 lessons，324 筆、1.7MB），
   抓好以前 C.lessons 是空的，「我的課本」那顆按鈕根本還不存在。以前這段時間畫面一個字都沒說，
   看起來就像「只能玩八千詞」；抓失敗（loadCourse 的 try/catch 把錯誤吞掉）也長得一模一樣。 */
let MGW_ON = false;
function mgWaitWatch(){
  if (C.loaded || MGW_ON) return;
  MGW_ON = true; let n = 0;
  const iv = setInterval(() => { n++;
    if (!C.loaded){ if (n > 480){ clearInterval(iv); MGW_ON = false; } return; }
    clearInterval(iv); MGW_ON = false;
    if (!GAME && document.querySelector("#p-mg .mgsrc")) home();
  }, 250);
}
// 讀不到課本的時候，讓人可以自己再讀一次；真的讀不到就把原因寫出來，不要只是沉默
async function mgReload(note, b){
  const u = window.firebase && firebase.auth ? firebase.auth().currentUser : null;
  b.disabled = true; const t0 = b.textContent; b.textContent = "正在讀…";
  note.textContent = "正在讀你的課本…";
  try {
    await A.loadCourse(u ? u.uid : null);
    if (C.lessons.length){ home(); return; }
    let msg = "";
    try {
      const fs = firebase.firestore();
      const sn = A.store && A.store.teacher
        ? await fs.collection("lessons").get()
        : await fs.collection("lessons").where("read_uids", "array-contains", u ? u.uid : "-").get();
      msg = "後台讀到 " + sn.size + " 課，但沒有一課有生詞。";
    } catch(e){ msg = "讀不到課本：" + String((e && e.message) || e); }
    note.textContent = msg;
  } catch(e){ note.textContent = "讀不到課本：" + String((e && e.message) || e); }
  finally { b.disabled = false; b.textContent = t0; }
}
function srcPicker(){
  const box = el("div", { class:"mgsrc box" });
  const has = C.lessons.length > 0, src = has ? SET.src : "lv";
  const segEl = el("div", { class:"seg" });
  [["course", "我的課本"], ["lv", "華語八千詞"]].forEach(([v, t]) => { if (v === "course" && !has) return; const b = el("button", { type:"button", text:t, "aria-pressed":String(src === v), onclick: () => { SET.src = v; keep(); home(); } }); segEl.append(b); });
  box.append(el("div", { class:"row" }, [el("b", { text:"生詞" }), segEl]));
  if (!has){ /* MGWAIT_V1418 */
    const note = el("small", { class:"mgwait" }); box.append(note);
    if (!C.loaded) note.textContent = "正在讀你的課本…讀好以後，上面會多一顆「我的課本」，就可以挑要玩哪幾課。";
    else {
      note.textContent = "現在讀不到你的課本，所以只剩「華語八千詞」。（老師還沒開課、或課裡還沒有生詞，也會是這樣。）";
      const rb = btn("再讀一次課本", () => mgReload(note, rb), "small");
      box.append(el("div", { class:"row" }, [rb]));
    }
  }
  const info = el("small", { class:"mgsum" }); const upd = () => { const p = pool();
    /* PICK_V1462 本來是「已選：第一課：歡迎你來臺灣！（36 個詞、15 個句子）」，
       選了五課就是一長串課名。改成先講幾課，課名交給上面反白的卡片去表示。 */
    const n = (SET.src === "course" && C.lessons.length) ? SET.lids.filter(id => C.byId[id]).length : 0;
    /* PICK_V1469 「已選 N 課」已經寫在下拉那一行了，這裡不要再講一次 */
    info.innerHTML = (SET.src === "course" && C.lessons.length)
      ? (n ? `<b>${p.words.length}</b> 個詞 · ${p.sents.length} 個句子` : "")
      : `${srcName()} · <b>${p.words.length}</b> 個詞`; };
  if (src === "course"){
    /* ══════ PICK_V1462 選課改成卡片 ══════
       Quinn：「這個不好看，請你再調整，重新設計」。原本是十五個小方塊
       自由換行，每一列長短不一、課名長的那幾個把後面擠到下一行，眼睛沒有一條可以對齊的線。
       改成等寬的卡片格：左邊課號、中間課名、右邊這一課有幾個詞；
       選到的整張反白。順便補上「全選／清除」和「沒有生詞的課直接標灰點不下去」
       ——以前是點下去才發現玩不了。 */
    const tbs = [...new Set(C.lessons.map(L => L.tb || "其他課"))]; if (!tbs.includes(SET.tb)) SET.tb = tbs[0];
    const sel = el("select", { class:"fwsel" }); tbs.forEach(t => sel.append(el("option", { value:t, text:t }))); sel.value = SET.tb; sel.onchange = () => { SET.tb = sel.value; keep(); home(); };
    const mine = C.lessons.filter(L => (L.tb || "其他課") === SET.tb);
    /* 這一課實際上能玩幾個詞：跟 pool() 同一條規則（漢字、四個字以內、去重複），
       免得卡片寫「12 詞」結果進去只有 3 個。 */
    const lesWordN = (L) => { const seen = new Set();
      (L.chars || []).forEach(x => { const w = String((x.word || x.w) || "").trim();
        if (w && HAN.test(w) && w.length <= 4) seen.add(w); });
      return seen.size; };
    /* PICK_V1469 卡片格改成下拉，見 hanzi-game.js 的 lessonDropdown */
    const ddo = A.lessonDropdown({ lessons:mine, wordN:lesWordN,
      selected: () => SET.lids,
      onToggle: (id, on) => { SET.lids = on ? SET.lids.concat(id) : SET.lids.filter(x => x !== id); keep(); upd(); },
      onAll: (ids) => { SET.lids = [...new Set(SET.lids.concat(ids))]; keep(); upd(); },
      onNone: (ids) => { SET.lids = SET.lids.filter(x => !ids.includes(x)); keep(); upd(); } });
    box.append(el("div", { class:"mgpick" }, [el("div", { class:"mgpick-top" }, [sel]), ddo.el]));
  } else {
    const sel = el("select", { class:"fwsel" }); LEVELS.forEach((L, i) => { if (i) sel.append(el("option", { value:i, text:L.name })); }); sel.value = SET.lv; sel.onchange = () => { SET.lv = Number(sel.value); keep(); upd(); }; box.append(sel);
  }
  box.append(info); upd(); return box;
}
function goFw(){ const b = document.querySelector('nav.tabs button[data-tab="fw"]'); if (b) b.click(); }
function openGame(k){
  if (GAPP){ A.showTab("mg"); selTab(k); }
  if (k === "revenge"){ revengeStart(); return; }/* REVENGE_V1436 題目來自自己的錯題，跟選了哪幾課無關 */
  const p = pool();
  const need = { bingo:9, flip:6, quiz:4, order:0, cloze:4 }[k];
  if (k === "order" && p.sents.length < 3){ toast(SET.src === "course" ? "選的課沒有課文句子，請換幾課" : "句子排序要用「我的課本」的課文"); return; }
  if (p.words.length < need){ toast(`生詞太少了（至少要 ${need} 個），請多選幾課`); return; }
  if (k === "cloze"){ if (clozeCount(p) < 4){ toast("這幾課的生詞沒有附例句，挖不出空來。換幾課試試看。"); return; }
    quizSolo(p, { make:makeCloze, lim:25, title:"句子挖空" }); return; }/* CLOZE_V1428 */
  ({ bingo:bingoHome, flip:flipSetup, quiz:quizHome, order:orderStart })[k](p);
}

// ============ 1. 生詞賓果 ============
const LINES = n => { const L = []; for (let i = 0; i < n; i++){ L.push([...Array(n)].map((_, j) => i * n + j)); L.push([...Array(n)].map((_, j) => j * n + i)); } L.push([...Array(n)].map((_, j) => j * n + j)); L.push([...Array(n)].map((_, j) => j * n + n - 1 - j)); return L; };
const lineCount = (marks, n) => LINES(n).filter(l => l.every(i => marks[i])).length;
function bingoHome(p){
  const size = p.words.length >= 25 ? 5 : p.words.length >= 16 ? 4 : 3;
  /* STUONLY_V1786 Quinn：「學生那邊進去，通通都可以當老師了」——從班級作業進來的學生只能跟電腦玩，投影叫詞、印卡是老師上課用的 */
  if (GT.cls) return bingoBot(p, Math.min(size, 4));
  const b = shell("生詞賓果", srcName());
  b.append(el("div", { class:"mgmenu" }, [
    el("button", { class:"mgcard", type:"button", onclick: () => bingoBot(p, Math.min(size, 4)) }, [el("b", { text:"跟電腦玩" }), el("small", { text:"畫面出拼音，在你的卡上找到那個詞點下去。先連成一條線的人贏。" })]),
    el("button", { class:"mgcard", type:"button", onclick: () => bingoCaller(p) }, [el("b", { text:"老師叫詞（投影用）" }), el("small", { text:"老師的螢幕一次出一個詞，老師唸給學生聽。學生用自己的手機「我的賓果卡」或印出來的卡。" })]),
    el("button", { class:"mgcard", type:"button", onclick: () => bingoCard(p, size) }, [el("b", { text:"我的賓果卡（學生手機）" }), el("small", { text:"每個人拿到不一樣的卡。聽老師唸，點一下做記號，連成一條線就喊「賓果」！" })]),
    el("button", { class:"mgcard", type:"button", onclick: () => bingoPrint(p, size) }, [el("b", { text:"印賓果卡" }), el("small", { text:"印出每張都不一樣的卡，上課發給學生。" })])
  ]));
}
function bingoGrid(words, n, marks, onTap, cls){
  const g = el("div", { class:"bgrid " + (cls || ""), style:`--n:${n}` });
  words.forEach((w, i) => { const c = el("button", { class:"bcell" + (marks[i] ? " on" : "") + (w === "★" ? " free" : ""), type:"button", "data-i":i, onclick: () => onTap && onTap(i, c) }, [el("span", { class:"hz l" + Math.min(4, [...w].length), text:w })]); g.append(c); });
  return g;
}
function bingoBot(p, n){
  const b = shell("生詞賓果・跟電腦玩", srcName());
  /* BINGOPY_V1786 Quinn：「jí 我這邊也有『急』，怎麼評判？」「臺灣跟台灣其實是一樣的」——同一盤不放拼音一樣的詞（同音詞、異體字都會被排掉），叫一個拼音只會有一個答案 */
  const pyKey = x => String(x.py || "").toLowerCase().replace(/[\s'’·-]/g, ""), seenPy = new Set();
  const uniq = shuffle(p.words.slice()).filter(x => { const k = pyKey(x); if (!k || seenPy.has(k)) return false; seenPy.add(k); return true; });
  if (uniq.length < n * n) n = uniq.length >= 16 ? 4 : 3;
  const N2 = n * n, words = uniq.slice(0, Math.max(N2 + 6, Math.min(uniq.length, N2 * 2)));
  const mine = shuffle(words.slice()).slice(0, N2), bot = shuffle(words.slice()).slice(0, N2);
  const calls = shuffle([...new Set(mine.concat(bot).map(x => x.w))]).map(w => words.find(x => x.w === w));
  const mm = Array(N2).fill(false), bm = Array(N2).fill(false); let ci = -1, over = false, mode = "py";
  const clue = el("div", { class:"bclue" }), msg = el("div", { class:"bmsg" });
  const myG = el("div"), botG = el("div");
  const draw = () => {
    myG.innerHTML = ""; myG.append(el("div", { class:"blab" }, [el("b", { text:"我的卡" }), el("span", { class:"muted", text:` ${lineCount(mm, n)} 條線` })]), bingoGrid(mine.map(x => x.w), n, mm, tap));
    botG.innerHTML = ""; botG.append(el("div", { class:"blab" }, [el("b", { text:"電腦的卡" }), el("span", { class:"muted", text:` ${lineCount(bm, n)} 條線` })]), bingoGrid(bot.map(x => x.w), n, bm, null, "small"));
  };
  const showClue = () => { const x = calls[ci]; clue.innerHTML = ""; if (!x) return; clue.append(el("small", { text:`第 ${ci + 1} 個` }), el("div", { class:"pyl big", text: mode === "py" ? x.py : x.mean || x.py })); };
  const finish = who => { over = true; msg.textContent = who === "me" ? "賓果！你贏了！" : who === "bot" ? "電腦先連成一條線了，再試一次！" : "平手！"; msg.className = "bmsg " + (who === "me" ? "win" : "lose"); if (who === "me"){ sfx.win(); const [x, y] = centerOf(msg); burst(x, y, 60); } else sfx.lose(); nextB.disabled = true; };
  const next = () => {
    if (over) return; ci++;
    if (ci >= calls.length){ finish("tie"); return; }
    // 電腦晚一點才自己做記號
    const x = calls[ci], bi = bot.findIndex(y => y.w === x.w);
    setTimeout(() => { if (over || bi < 0) return; bm[bi] = true; draw(); if (lineCount(bm, n) && !lineCount(mm, n)) finish("bot"); else if (lineCount(bm, n)) finish("tie"); }, 2500 + rnd(2500));
    showClue(); msg.textContent = "在你的卡上找到這個詞，點下去。沒有的話按「下一個」。"; msg.className = "bmsg";
  };
  function tap(i, c){
    if (over || ci < 0) return; const x = calls[ci];
    if (mm[i]) return;
    if (mine[i].w === x.w){ mm[i] = true; sfx.good(); draw(); if (lineCount(mm, n)) finish("me"); else next(); }
    else { sfx.bad(); c.classList.add("shake"); setTimeout(() => c.classList.remove("shake"), 400); msg.textContent = "不是這個喔，再找找看。"; }
  }
  const nextB = btn("下一個 →", () => { const x = calls[ci], k = mine.findIndex(y => y.w === x.w); if (k >= 0 && !mm[k]){ msg.textContent = "其實你的卡上有喔！"; const c = myG.querySelector(`.bcell[data-i="${k}"]`); if (c){ c.classList.add("hint"); setTimeout(() => c.classList.remove("hint"), 1200); } setTimeout(next, 1300); return; } next(); }, "primary big");
  const hasMean = words.some(x => x.mean);
  const modeSeg = el("div", { class:"seg" }); [["py", "出拼音"], ["mean", "出意思"]].forEach(([v, t]) => { if (v === "mean" && !hasMean) return; const bb = el("button", { type:"button", text:t, "aria-pressed":String(mode === v), onclick: () => { mode = v; [...modeSeg.children].forEach(z => z.setAttribute("aria-pressed", String(z === bb))); showClue(); } }); modeSeg.append(bb); });
  b.append(el("div", { class:"bwrap" }, [el("div", { class:"bside" }, [clue, nextB, msg, modeSeg]), myG, botG]));
  draw(); next();
  GAME = { k:"bingo" };
}
/* ══════ BINGOQ_V1431 賓果不要只叫詞 ══════
   Quinn：「我想要不是純粹玩而是要學習到內容的」。原本老師螢幕上直接印那個詞，
   學生在卡上找一模一樣的字——那是比對字形，不用懂意思。
   多兩種叫法：念那個詞的「意思」，或念它課本裡的例句（把詞挖掉）。
   學生要聽懂才找得到。叫法可以隨時切換，詞還是會印在小字那一行給老師自己看。 */
function bingoCaller(p){
  const b = shell("生詞賓果・老師出題", srcName());
  const calls = shuffle(p.words.slice()); let i = 0, showPy = true;
  const canMean = p.words.filter(x => x.mean).length >= 5;
  const canEx = p.words.filter(x => (x.ex || []).length).length >= 5;
  let mode = "w";
  const clueOfWord = (x) => {
    if (mode === "mean" && x.mean) return { big:x.mean, cls:"txt", sub:"（念意思，不要念詞）" };
    if (mode === "ex" && (x.ex || []).length){
      const sent = x.ex[0];
      return { big:sent.split(x.w).join("＿".repeat(Math.max(2, [...x.w].length))), cls:"txt", sub:"（念這一句，學生找那個詞）" };
    }
    return { big:x.w, cls:"hz w", sub:"" };
  };
  const big = el("div", { class:"callbig" }), hist = el("div", { class:"callhist" });
  const draw = () => { const x = calls[i]; const c = clueOfWord(x); big.innerHTML = "";
    big.append(el("small", { text:`第 ${i + 1}／${calls.length} 個` }),
      el("div", { class:(c.cls === "hz w" ? "hz w" : "callclue"), text:c.big }),
      (mode !== "w" ? el("small", { class:"muted", text:"答案：" + x.w + (showPy ? "　" + x.py : "") + c.sub }) : (showPy ? el("div", { class:"pyl", text:x.py }) : null)));
    hist.innerHTML = ""; calls.slice(0, i).reverse().forEach(y => hist.append(el("span", { class:"chip", text:y.w }))); };
  const modeSeg = el("div", { class:"seg" });
  [["w", "念詞"]].concat(canMean ? [["mean", "念意思"]] : []).concat(canEx ? [["ex", "念例句"]] : [])
    .forEach(([v, t]) => { const bb = el("button", { type:"button", text:t, "aria-pressed":String(mode === v),
      onclick: () => { mode = v; [...modeSeg.children].forEach(z => z.setAttribute("aria-pressed", "false")); bb.setAttribute("aria-pressed", "true"); draw(); } }); modeSeg.append(bb); });
  if (modeSeg.children.length > 1) b.append(el("div", { class:"row center", style:"margin-bottom:8px" }, [el("b", { text:"怎麼叫" }), modeSeg]));
  b.append(big, el("div", { class:"row center" }, [btn("← 上一個", () => { if (i > 0){ i--; draw(); } }), btn("下一個 →", () => { if (i < calls.length - 1){ i++; draw(); sfx.pick(); } }, "primary big"), btn("拼音：顯示／隱藏", () => { showPy = !showPy; draw(); })]), el("p", { class:"muted", text:"已經叫過的詞：" }), hist);
  draw(); GAME = { k:"bingo" };
}
function bingoCard(p, n){
  const b = shell("生詞賓果・我的賓果卡", srcName());
  const make = () => { const ws = shuffle(p.words.slice()).slice(0, n * n).map(x => x.w); if (n === 5) ws[12] = "★"; return ws; };
  let ws = make(), marks = ws.map(w => w === "★");
  const box = el("div"), msg = el("div", { class:"bmsg" });
  const draw = () => { box.innerHTML = ""; box.append(bingoGrid(ws, n, marks, (i) => { if (ws[i] === "★") return; marks[i] = !marks[i]; sfx.pick(); const before = lineCount(marks, n); draw(); if (marks[i] && before){ msg.textContent = `賓果！${before} 條線`; msg.className = "bmsg win"; const [x, y] = centerOf(msg); burst(x, y, 50); sfx.win(); } }, "card")); };
  b.append(el("p", { class:"muted", text:"聽老師唸，找到就點一下（再點一次可以取消）。" }), box, msg, el("div", { class:"row center" }, [btn("換一張新的卡", () => { ws = make(); marks = ws.map(w => w === "★"); msg.textContent = ""; draw(); })]));
  draw(); GAME = { k:"bingo" };
}
function bingoPrint(p, n0){
  const b = shell("生詞賓果・印賓果卡", srcName());
  const num = el("input", { class:"fwin", type:"number", min:"1", max:"40", value:"10" });
  const sz = el("select", { class:"fwsel" }); [[3, "3×3"], [4, "4×4"], [5, "5×5（中間一格送你）"]].forEach(([v, t]) => { if (p.words.length >= v * v - (v === 5 ? 1 : 0)) sz.append(el("option", { value:v, text:t })); }); sz.value = String(Math.min(n0, 4));
  const go = () => {
    const k = Math.max(1, Math.min(40, Number(num.value) || 10)), n = Number(sz.value);
    const cards = [...Array(k)].map(() => { const ws = shuffle(p.words.slice()).slice(0, n * n).map(x => x.w); if (n === 5) ws[12] = "★"; return ws; });
    const css = `@page{size:A4;margin:12mm}body{font-family:"BiauKai","DFKai-SB","Kaiti TC","TW-Kai",serif;margin:0}.c{page-break-inside:avoid;margin:0 auto 10mm;width:170mm}h3{font-family:sans-serif;text-align:center;margin:0 0 4mm;color:#1E4C86}table{border-collapse:collapse;width:100%}td{border:2px solid #1E4C86;height:${n === 5 ? 28 : n === 4 ? 34 : 44}mm;text-align:center;font-size:${n === 5 ? 20 : 26}pt;width:${100 / n}%}td.f{color:#C9A227;font-size:30pt}.no{font-family:sans-serif;font-size:10pt;color:#888;text-align:right}`;
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>生詞賓果</title><style>${css}</style></head><body>` + cards.map((ws, ci) => `<div class="c"><h3>生詞賓果　BINGO</h3><table>${[...Array(n)].map((_, r) => "<tr>" + ws.slice(r * n, r * n + n).map(w => `<td class="${w === "★" ? "f" : ""}">${w}</td>`).join("") + "</tr>").join("")}</table><div class="no">No. ${ci + 1}</div></div>`).join("") + `<script>setTimeout(()=>print(),400)<\/script></body></html>`;
    const wn = window.open("", "_blank"); if (!wn){ toast("瀏覽器擋住了新視窗，請允許彈出視窗"); return; } wn.document.write(html); wn.document.close();
  };
  b.append(el("div", { class:"mgform box" }, [el("label", {}, ["張數 ", num]), el("label", {}, ["大小 ", sz]), btn("產生並列印", go, "primary big")]), el("p", { class:"muted", text:"每一張的詞和位置都不一樣。老師用「老師叫詞」投影，學生在紙上畫圈。" }));
  GAME = { k:"bingo" };
}

/* ══════ GAMEHW_V1553 翻牌作業：開場與存紀錄 ══════ */
function gtWait(msg){
  const P = panel(); P.innerHTML = "";
  P.append(el("div", { class:"mgtop" }, [el("h2", { text:"🃏 翻牌配對作業" }), el("p", { class:"muted", text:msg })]));
}
/* GTONLY_V1568 讀不到作業的時候，本來是跳一個 toast 就讓他看「全部遊戲」的選單。
   作業模式下改成留在這一頁，把原因寫清楚，再給一顆回我的作業。 */
function gtFail(msg){ GT.id = ""; GT.fail = true; try { toast(msg); } catch(e){}
  if (!GT.only) return;
  try {
    const P = panel(); P.innerHTML = "";
    P.append(el("div", { class:"gtmsg" }, [
      el("div", { class:"gbig", text:"🃏" }),
      el("h2", { text:"這份翻牌作業現在打不開" }),
      el("p", { class:"muted", text:msg }),
      el("a", { class:"btn primary", href:"student.html", text:"← 回我的作業" })]));
  } catch(e){}
}
function gtUser(){ return new Promise(res => {
  try { const au = firebase.auth(); if (au.currentUser) return res(au.currentUser);
    let done = false, un = null;
    const fin = (x) => { if (done) return; done = true; try { un && un(); } catch(e){} res(x || null); };
    un = au.onAuthStateChanged(x => fin(x));
    setTimeout(() => fin(au.currentUser), 10000);
  } catch(e){ res(null); } }); }
async function gtFetch(){
  let why = "";
  try {
    const fs = (window.firebase && firebase.firestore) ? firebase.firestore() : null;
    /* GTAUTH_V1949 剛開頁的時候登入狀態還沒恢復（iPad 更慢），currentUser 是 null——
       以前就直接判「沒登入」，而且那句說明又被「正在讀這份作業…」蓋掉，畫面就一直卡著。
       現在先等登入狀態回來（最多 10 秒）再讀。 */
    const u = fs ? await gtUser() : null;
    if (!fs || !u) why = "要先登入才看得到老師指派的作業。";
    else {
      const sn = await fs.collection("lessons").where("read_uids", "array-contains", u.uid).get();
      const d = sn.docs.find(x => x.id === GT.id);
      if (d) GT.doc = Object.assign({ id:d.id }, d.data());
      else why = "讀不到這份作業，可能老師已經收回去了。";
    }
  } catch(e){ why = "讀不到這份作業：" + String((e && e.message) || e); }
  GT.loading = false;
  /* GTONLY_V1568 讀失敗就由 gtFail 自己把畫面畫好，不要再回去 home()——
     home() 在這個狀態下畫的是「全部遊戲」的選單。 */
  if (why){ gtFail(why); return; }
  home();
}
function gtBoot(){
  if (GT.fail || !GT.id) return false;
  /* GTAUTH_V1949 先畫「正在讀」再去讀，失敗的說明才不會被蓋掉 */
  if (!GT.doc){ gtWait("正在讀這份作業…"); if (!GT.loading){ GT.loading = true; gtFetch(); } return true; }
  /* GTAUTH_V1949 課本還沒讀好：等它讀好自己再開，不要停在這一句 */
  if (!C.loaded){ gtWait("正在讀你的課本…");
    if (!GT.cw){ GT.cw = true; let n = 0; const iv = setInterval(() => { n++;
      if (C.loaded || n > 240){ clearInterval(iv); GT.cw = false; if (C.loaded && !GT.saved) home();
        else if (!C.loaded) gtFail("課本讀不到，請重新整理再試一次。"); } }, 250); }
    return true; }
  const lids = (GT.doc.lids || []).filter(id => C.byId[id]);
  if (!lids.length){ gtFail("這份作業指定的課現在讀不到，先跟老師說一聲。"); return false; }
  SET.src = "course"; SET.lids = lids;
  const tb = (C.byId[lids[0]] || {}).tb; if (tb) SET.tb = tb;
  keep();
  let p = null; try { p = pool(); } catch(e){}
  if (!p || p.words.length < 6){ gtFail("這份作業的生詞不夠排一盤（至少要 6 個），先跟老師說一聲。"); return false; }
  if (GAPP){ A.showTab("mg"); selTab("flip"); }
  flipPlay(p, { pairs:Math.min(8, p.words.length), kind:"py", np:1 });
  return true;
}
/* 分數＝配對數 ÷ 翻牌次數 × 100：每一次都翻對＝100 分。
   寫進學生自己那一筆漢字紀錄的 rec.gt，老師後台「生詞翻牌作業」那一區就讀這裡。 */
function gtSave(sec, moves, pairs){
  GT.saved = true;
  try {
    const rec = (A.getRec && A.getRec()) || null;
    if (!rec || !GT.id) return;
    rec.gt = rec.gt || {};
    const sc = moves ? Math.max(0, Math.min(100, Math.round(pairs / moves * 100))) : 0;
    const prev = rec.gt[GT.id] || null;
    rec.gt[GT.id] = { game:"flip", at:new Date().toISOString(), secs:sec, moves, pairs, score:sc,
      best:Math.max(sc, (prev && Number(prev.best)) || 0), n:((prev && Number(prev.n)) || 0) + 1 };
    A.save();
  } catch(e){}
}

// ============ 2. 翻牌配對 ============
function flipSetup(p){
  const b = shell("翻牌配對", srcName());
  const hasMean = p.words.filter(x => x.mean).length >= 6;
  const hasEx = p.words.filter(x => (x.ex || []).length).length >= 6;/* BINGOQ_V1431 */
  const st = { pairs:Math.min(8, p.words.length), kind:"py", np:1 };
  const f = el("div", { class:"mgform box" });
  const seg = (opts, k) => { const s = el("div", { class:"seg" }); opts.forEach(([v, t]) => { const bb = el("button", { type:"button", text:t, "aria-pressed":String(st[k] === v), onclick: () => { st[k] = v; [...s.children].forEach(z => z.setAttribute("aria-pressed", String(z === bb))); } }); s.append(bb); }); return s; };
  f.append(el("div", { class:"row" }, [el("b", { text:"配什麼" }), seg([["py", "詞 ↔ 拼音"]].concat(hasMean ? [["mean", "詞 ↔ 意思"]] : []).concat(hasEx ? [["ex", "詞 ↔ 例句"]] : []), "kind")]));/* BINGOQ_V1431 詞配例句：要看懂句子才配得起來 */
  f.append(el("div", { class:"row" }, [el("b", { text:"幾對" }), seg([[6, "6 對"], [8, "8 對"], [10, "10 對"]].filter(([v]) => v <= p.words.length), "pairs")]));
  f.append(el("div", { class:"row" }, [el("b", { text:"人數" }), seg([[1, "1 個人"], [2, "2 個人輪流"]], "np")]));
  f.append(btn("開始", () => flipPlay(p, st), "primary big"));
  b.append(f); GAME = { k:"flip" };
}
function flipPlay(p, st){
  const b = shell("翻牌配對", srcName());
  const ws = shuffle(p.words.filter(x => st.kind === "py" ? true : (st.kind === "ex" ? (x.ex || []).length : x.mean))).slice(0, st.pairs);
  /* BINGOQ_V1431 例句那一面要把詞挖掉，不然答案就印在卡片上了 */
  const faceOf = (x) => st.kind === "py" ? x.py : (st.kind === "mean" ? x.mean : x.ex[0].split(x.w).join("＿".repeat(Math.max(2, [...x.w].length))));
  const cards = shuffle(ws.flatMap((x, i) => [{ id:i, t:x.w, hz:true }, { id:i, t:faceOf(x), hz:false }]));
  /* FLIPBIG_V1551 Quinn：「牌放大、拼音不要被切」。
     本來不管螢幕多寬都排 4（或 5）欄，手機上一張牌只剩 83×62，
     長一點的拼音（qǐchuáng、xìngmíng）直接被切掉，下面卻空一大片。
     窄螢幕改排 3 欄：牌變大、字放得下，整疊還是一眼看得完（記憶遊戲不能用捲的）。 */
  const vw = (typeof window !== "undefined" && window.innerWidth) || 1024;
  const cols = vw < 480 ? (cards.length <= 12 ? 3 : 3)
             : vw < 760 ? 4
             : (cards.length % 5 === 0 ? 5 : 4);
  const rows = Math.ceil(cards.length / cols);
  let open = [], done = 0, moves = 0, turn = 0, lock = false; const score = [0, 0]; const t0 = Date.now();
  const bar = el("div", { class:"fbar" }), grid = el("div", { class:"fgrid", style:`--c:${cols};--r:${rows}` });
  const drawBar = () => { bar.innerHTML = ""; if (st.np === 2) [0, 1].forEach(i => bar.append(el("span", { class:"fp" + (turn === i ? " on" : ""), text:`玩家 ${i + 1}：${score[i]} 對` }))); else bar.append(el("span", { class:"fp on", text:`翻了 ${moves} 次・配好 ${done}／${ws.length} 對` })); };
  cards.forEach((c, i) => { const d = el("button", { class:"fcd", type:"button", onclick: () => flip(i, d) }, [el("span", { class:"back", text:"?" }), el("span", { class:"front" + (c.hz ? " hz" : " txt") + (c.t.length > 12 ? " long" : ""), text:c.t })]); grid.append(d); });
  function flip(i, d){
    if (lock || d.classList.contains("up") || d.classList.contains("ok")) return;
    d.classList.add("up"); sfx.pick(); open.push([i, d]);
    if (open.length < 2) return;
    moves++; lock = true; const [[i1, d1], [i2, d2]] = open; open = [];
    if (cards[i1].id === cards[i2].id){
      setTimeout(() => { d1.classList.add("ok"); d2.classList.add("ok"); if (st.np === 2){ d1.classList.add("p" + turn); d2.classList.add("p" + turn); } sfx.good(); done++; score[turn]++; lock = false; drawBar();
        if (done === ws.length) end(); }, 400);
    } else setTimeout(() => { d1.classList.remove("up"); d2.classList.remove("up"); sfx.bad(); if (st.np === 2) turn = 1 - turn; lock = false; drawBar(); }, 1100);
    drawBar();
  }
  function end(){
    const sec = Math.round((Date.now() - t0) / 1000);
    let text = st.np === 2 ? (score[0] === score[1] ? "平手！" : `玩家 ${score[0] > score[1] ? 1 : 2} 贏了！`) : `全部配好了！翻了 ${moves} 次，用了 ${sec} 秒。`;
    const acts = [btn("再玩一次", () => flipPlay(p, st), "primary big"), btn("換設定", () => flipSetup(p))];
    /* GAMEHW_V1553 作業模式：配完就算寫完了，成績存回去，然後讓他一鍵回作業清單 */
    if (GT.cls && window.HZCLS){ const sc0 = moves ? Math.max(0, Math.min(100, Math.round(ws.length / moves * 100))) : 0; try { window.HZCLS.done({ score:sc0, unit:" 分" }); } catch(e){} text += `　${sc0} 分，老師看得到。`; }
    if (GT.id && GT.doc){
      gtSave(sec, moves, ws.length);
      const sc = moves ? Math.max(0, Math.min(100, Math.round(ws.length / moves * 100))) : 0;
      text = `作業完成！翻了 ${moves} 次、用了 ${sec} 秒，${sc} 分。成績已經交給老師了。`;
      acts.length = 0;
      acts.push(btn("✓ 回我的作業", () => { try { location.href = "student.html"; } catch(e){} }, "primary big"));
      acts.push(btn("再玩一次", () => flipPlay(p, st)));
    }
    const m = el("div", { class:"mgdone" }, [el("b", { text }), el("div", { class:"row center" }, acts)]);
    b.append(m); sfx.win(); const [x, y] = centerOf(m); burst(x, y, 60);
    if (A.store.me) A.addXp(ws.length * 2);
  }
  b.append(bar, grid); drawBar(); GAME = { k:"flip" };
}

// ============ 3. 快問快答 ============
// 題型：看拼音選詞、看詞選拼音、選字填空
function makeQs(p, n){
  /* QZSRC_V1465 題目來源是老師自己出的小考就走那一套，不用課本生詞 */
  if (p && p.qz) return qzQs(p.qz.items, n);
  const ws = p.words, out = [];
  const others = (x, k) => shuffle(ws.filter(y => y.w !== x.w)).sort((a, b) => (b.w.length === x.w.length) - (a.w.length === x.w.length)).slice(0, k);
  shuffle(ws.slice()).slice(0, n).forEach((x, k) => {
    /* CLOZE_V1428 有例句的詞，輪到第四種就出挖空題——快問快答不再只是認字 */
    const t = ["pyword", "wordpy", "blank", "cloze"][k % 4];
    if (t === "cloze" && (x.ex || []).length && ws.length >= 4){ const one = makeCloze({ words:[x].concat(ws.filter(y => y.w !== x.w)) }, 1); if (one.length){ out.push(one[0]); return; } }
    if (t === "pyword" && ws.length >= 4){ const o = shuffle([x.w].concat(others(x, 3).map(y => y.w))); out.push({ t, ask:"這是哪一個詞？", show:x.py, sl:"py", opts:o, ans:o.indexOf(x.w), w:x.w, py:x.py }); return; }
    if (t === "wordpy" && ws.length >= 4){ const o = shuffle([x.py].concat(others(x, 3).map(y => y.py))); if (new Set(o).size === 4){ out.push({ t, ask:"這個詞怎麼唸？", show:x.w, sl:"hz", opts:o, ans:o.indexOf(x.py), opy:true, w:x.w, py:x.py }); return; } }
    const cs = [...x.w]; if (cs.length >= 2){ const i = rnd(cs.length), c = cs[i]; const allow = new Set(ws.map(y => y.w).join("")); const ds = distractors({ c, py:pyOf(c), w:x.w }, 3, allow).filter(d => d !== c && !cs.includes(d)).slice(0, 3);
      if (ds.length === 3){ const o = shuffle([c].concat(ds)); out.push({ t:"blank", ask:"□ 是哪一個字？", show:cs.map((z, j) => j === i ? "□" : z).join(""), sub:x.py, sl:"hz", opts:o, ans:o.indexOf(c), w:x.w, py:x.py }); return; } }
    const o = shuffle([x.w].concat(others(x, 3).map(y => y.w))); out.push({ t:"pyword", ask:"這是哪一個詞？", show:x.py, sl:"py", opts:o, ans:o.indexOf(x.w), w:x.w, py:x.py });
  });
  return out;
}
/* ══════ CLOZE_V1428 句子挖空 ══════
   Quinn：「我想要不是純粹玩而是要學習到內容的」。查過之後：賓果、翻牌、快問快答、大富翁
   這四個其實都在做同一件事——從四個選項裡「認出」那個詞。認得出來不等於會用。
   句子挖空用的是這個詞在她課本裡自己的那一句（生詞欄第四格，例如
   「新｜Vs｜new｜他是新同學。」），把詞挖掉變成「他是＿＿同學。」，
   學生得看懂整句才填得出來，而不是比對拼音。
   誘答選項盡量挑同長度的詞，不然用字數就猜得出來。 */
/* CZAMB_V1468 Quinn：「這裡的妳跟她都是正確的答案欸」
   「早安跟午安也是對的，如果沒有英文翻譯，不就是兩個都可以嗎」
   本來誘答只管一件事：字數跟答案一樣。完全沒管它填進去那一句通不通。所以：
     大家＿＿！     答案 早安，誘答挑到 午安 —— 填進去一樣成立
     ＿＿是誰？     答案 她，  誘答挑到 妳   —— 填進去也一樣成立
   能分出來的只剩底下那行英文，等於在考英文不是考中文；要看越南文的學生根本沒得答。
   兩條規則：
     一、誘答要過 okDistract（不同字、不共用任何一個字、不是異體字寫法、不在句子裡）。
     二、挖掉答案之後，句子至少要剩四個漢字。「大家！」只剩兩個字、「是誰？」也只剩兩個，
         這種框架本來就塞什麼都通，不該拿來出題。
   任一條不過就換下一個詞，所以改成走完整份生詞、湊滿 n 題為止，不是先切 n 個再篩。
   先講清楚：自動出的四選一沒辦法保證唯一解（「他是＿＿同學」填「好」也通），
   這兩條只擋得掉明顯的。 */
const CZMIN = 4;/* 挖空後句子至少要剩幾個漢字 */
const czHan = s => (String(s || "").match(/[㐀-鿿]/g) || []).length;
function makeCloze(p, n){
  const has = p.words.filter(x => (x.ex || []).length);
  const out = [];
  for (const x of shuffle(has.slice())){
    if (out.length >= n) break;
    const sent = pick(x.ex);
    if (!sent || sent.indexOf(x.w) < 0) continue;
    if (czHan(sent) - czHan(x.w) < CZMIN) continue;
    const blank = sent.split(x.w).join("＿".repeat(Math.max(2, [...x.w].length)));
    const pool = p.words.filter(y => okDistract(x.w, y.w, sent));
    const sameLen = pool.filter(y => [...y.w].length === [...x.w].length);
    const bag = shuffle(sameLen.slice()).slice(0, 3).map(y => y.w);
    shuffle(pool.slice()).forEach(y => { if (bag.length < 3 && bag.indexOf(y.w) < 0) bag.push(y.w); });
    if (bag.length < 3) continue;
    const o = shuffle([x.w].concat(bag));
    out.push({ t:"cloze", ask:"這一句少了哪一個詞？", show:blank, sl:"hz cz", sub:x.mean || "", opts:o, ans:o.indexOf(x.w), w:x.w, py:x.py, full:sent });
  }
  return out;
}
/* CZAMB_V1468 這個數字是「夠不夠出題」的門檻，要跟 makeCloze 用同一套規則算，
   不然會發生「說可以玩，進去只出得了一題」。 */
const clozeCount = p => p.words.filter(x => (x.ex || []).some(s =>
  s && s.indexOf(x.w) >= 0 && czHan(s) - czHan(x.w) >= CZMIN
  && p.words.filter(y => okDistract(x.w, y.w, s)).length >= 3)).length;
/* OCOL_V1437 Quinn：「顏色能不能不要那麼奇怪」。本來的桃紅跟紫不在平台的色票裡，
   跟後台、學生頁放在一起很跳。換成 :root 本來就有的四個：navy／bad／green／gold。
   四個要夠好分辨——上課學生會喊「紅的那個」。 */
/* OCOL_V1439 再壓深、彩度再降一階。四個色相還是分得開——上課學生會喊「紅的那個」。 */
const OCOL = ["#2B4C73", "#8E3A46", "#2F6B55", "#8A6A2A"];
const OSYM = ["▲", "◆", "●", "■"];
/* JOIN_V1450 Quinn：「加上一點就到輸入代碼的畫面」。
   課堂上老師喊代碼的時候，學生從學生頁點進來還要再按「快問快答 → 學生加入」兩下。
   這裡給一個單獨的加入畫面：games.html?join=1（或 #join）直接開。
   注意它「不經過 openGame」——加入別人的房間不需要自己這邊有生詞，
   走 openGame 會被「生詞至少要 4 個」擋掉。 */
function joinCard(){
  const uid = A.store && A.store.uid;
  const inp = el("input", { class:"fwin big", inputmode:"numeric", maxlength:"5", placeholder:"代碼" });
  const nm = el("input", { class:"fwin", placeholder:"你的名字", value:(A.store.me && A.store.me.name) || "" });
  const go = () => uid ? quizJoin(inp.value.trim(), nm.value.trim()) : toast("要先登入才能加入");
  inp.onkeydown = e => { if (e.key === "Enter") go(); };
  nm.onkeydown = e => { if (e.key === "Enter") go(); };
  return el("div", { class:"mgcard join" }, [
    el("b", { text:"學生加入" }),
    el("small", { text:"輸入老師螢幕上的 5 位數代碼：" }),
    el("div", { class:"row" }, [inp, nm, btn("加入", go, "primary")])
  ]);
}
function joinOnly(){
  if (GAPP) selTab("quiz");
  const b = shell("快問快答・學生加入", "輸入老師螢幕上的代碼");
  const c = joinCard();
  b.append(el("div", { class:"mgmenu" }, [c]));
  GAME = { k:"quiz" };
  try { const i = c.querySelector("input"); if (i) setTimeout(() => i.focus(), 60); } catch(e){}
}
/* ══════ QZSRC_V1465 快問快答：用老師自己出的小考題 ══════
   Quinn：「這邊的話，我能不能設計題目」。
   她後台「隨堂小考 → 自訂題目」的格式是一行一題「題目＝答案」（答案可以用／分隔好幾個）。
   快問快答是四選一，所以要補三個干擾選項——從同一份小考裡別題的答案拿。
   因此一份小考至少要四題、而且答案不能全部一樣，才轉得出來；轉不出來的那幾題會跳過。
   答案太長（超過 12 個字）的也跳過，選項按鈕塞不下。 */
function qzLines(items){
  return String(items || "").split("\n").map(l => l.trim()).filter(Boolean).map(l => {
    const i = l.search(/[=＝]/); if (i < 0) return null;
    const q = l.slice(0, i).trim();
    const a = l.slice(i + 1).split(/[\/／]/).map(x => x.trim()).filter(Boolean);
    return (q && a.length) ? { q, a } : null; }).filter(Boolean);
}
function qzCanUse(items){ return qzOf(items).length >= 4; }
function qzOf(items){
  const rows = qzLines(items).filter(r => [...r.a[0]].length <= 12);
  const pool = [...new Set(rows.map(r => r.a[0]))];
  return (pool.length >= 4) ? rows : [];
}
function qzQs(items, n){
  const rows = qzOf(items); if (!rows.length) return [];
  const pool = [...new Set(rows.map(r => r.a[0]))];
  return shuffle(rows.slice()).slice(0, n).map(r => {
    const right = r.a[0];
    const ds = shuffle(pool.filter(x => x !== right && !r.a.includes(x))).slice(0, 3);
    if (ds.length < 3) return null;
    const o = shuffle([right].concat(ds));
    /* 題幹就印她打的那一句；選項是答案，所以一律當中文排 */
    return { t:"qz", ask:"", show:r.q, sl:"hz", opts:o, ans:o.indexOf(right), w:right, py:"" };
  }).filter(Boolean);
}
function quizHome(p){
  if (GT.cls) return quizSolo(p);/* STUONLY_V1786 學生只自己練習，不出現「老師開房（投影用）」 */
  const b = shell("快問快答", srcName());
  const uid = A.store && A.store.uid;
  /* 題目來源：預設還是這幾課的生詞；老師有出自訂小考才會多一排可以挑 */
  const qzs = ((A.C && A.C.quizzes) || []).filter(q => qzCanUse(q.items));
  let pickQz = null;
  if (qzs.length){
    const row = el("div", { class:"mgqsrc" });
    const mk = (lab, val, on) => { const x = el("button", { class:"mgqs" + (on ? " on" : ""), type:"button", text:lab,
      onclick: () => { pickQz = val; [...row.querySelectorAll(".mgqs")].forEach(y => y.classList.remove("on")); x.classList.add("on"); } }); return x; };
    row.append(el("b", { text:"題目" }), mk("這幾課的生詞", null, true));
    qzs.forEach(q => row.append(mk("📝 " + q.title, q)));
    b.append(row);
  }
  const src = () => pickQz ? { qz:pickQz } : p;
  b.append(el("div", { class:"mgmenu" }, [
    el("button", { class:"mgcard", type:"button", onclick: () => { const q = src();
      if (q.qz && !qzOf(q.qz.items).length){ toast("這一份題目轉不出四選一（至少要四題、答案不能都一樣）"); return; }
      quizSolo(q, q.qz ? { sub:"📝 " + q.qz.title } : undefined); } }, [el("b", { text:"自己練習" }), el("small", { text:"10 題，答得越快分數越高。" })]),
    el("button", { class:"mgcard", type:"button", onclick: () => uid ? quizHostSetup(src()) : toast("要先登入才能開房") }, [el("b", { text:"老師開房（投影用）" }), el("small", { text:"老師的螢幕投影題目，學生用手機輸入代碼一起搶答，最後看排行榜。" })]),
    el("div", { class:"mgcard join" }, [el("b", { text:"學生加入" }), el("small", { text:"輸入老師螢幕上的 5 位數代碼：" }), (() => { const inp = el("input", { class:"fwin big", inputmode:"numeric", maxlength:"5", placeholder:"代碼" }); const nm = el("input", { class:"fwin", placeholder:"你的名字", value:(A.store.me && A.store.me.name) || "" }); return el("div", { class:"row" }, [inp, nm, btn("加入", () => uid ? quizJoin(inp.value.trim(), nm.value.trim()) : toast("要先登入才能加入"), "primary")]); })()])
  ]));
  GAME = { k:"quiz" };
}
function qView(q, live, onPick, res){
  const box = el("div", { class:"qv" });
  box.append(el("div", { class:"qask", text:q.ask }), el("div", { class:"qshow " + q.sl, text:q.show }));
  if (q.sub) box.append(el("div", { class:"qsub pyl", text:q.sub }));
  const g = el("div", { class:"qopts" });
  q.opts.forEach((o, i) => { const bb = el("button", { class:"qopt" + (q.opy ? " pyl" : " hz") + (res ? (i === q.ans ? " right" : res.pick === i ? " wrong" : " dim") : ""), type:"button", style:`--oc:${OCOL[i]}`, onclick: () => live && onPick(i) }, [el("span", { class:"sym", text:OSYM[i] }), el("span", { class:"ot", text:o })]); if (!live) bb.disabled = true; g.append(bb); });
  box.append(g); return box;
}
/* ══════ REVENGE_V1436 錯題復仇戰 ══════
   Quinn 點名要的。平台本來就一直在記學生答錯的東西——
     rec.review  排進複習的項目，{w 詞, py 拼音, mean 意思}，資料最完整
     rec.hard    難字本，key 是「字」，{miss 錯幾次, ok 之後對幾次}
     rec.wrong   每個字累積錯幾次
   但這三份只有漢字闖關那邊在用，生詞遊戲這邊完全沒入口。
   這一關就是把三份合起來、錯最多的排前面，用快問快答同一套畫面重打。
   答對的處理跟 hanzi-game.js 的回想關一致：ok 累積到 2 就從難字本刪掉，
   不是答對一次就算會了。 */
function revPool(){
  const rec = (A.getRec && A.getRec()) || {};
  const hard = rec.hard || {}, rev = rec.review || {}, wrong = rec.wrong || {};
  const seen = new Set(), out = [];
  const add = (w, py, mean, miss) => {
    w = String(w || "").trim();
    if (!w || seen.has(w) || !HAN.test(w)) return;
    py = String(py || "").trim() || [...w].map(c => pyOf(c) || "").filter(Boolean).join(" ");
    if (!py) return;                       /* 沒拼音就出不了題，寧可不收 */
    seen.add(w);
    out.push({ w, py, fb:false, mean:String(mean || ""), ex:[], miss:Number(miss) || 1 });
  };
  Object.keys(rev).forEach(c => { const r = rev[c] || {};
    add(r.w || c, r.py, r.mean, (hard[c] && hard[c].miss) || wrong[c] || 1); });
  Object.keys(hard).forEach(c => add(c, "", "", (hard[c] && hard[c].miss) || 1));
  Object.keys(wrong).forEach(c => add(c, "", "", wrong[c] || 1));
  out.sort((a, b) => b.miss - a.miss);
  return out;
}
function revClear(q, good){
  if (!good) return;
  const rec = (A.getRec && A.getRec()) || {}; const hard = rec.hard || {};
  let chg = false;
  [...String(q.w || "")].forEach(c => { if (!hard[c]) return;
    hard[c].ok = (hard[c].ok || 0) + 1;
    if (hard[c].ok >= 2) delete hard[c];
    chg = true; });
  /* 答對一次只是 ok+1，也要存——不然關掉頁面就忘了，下一次又從零開始。 */
  if (chg) try { A.save(); } catch(e){}
}
function revengeStart(){
  const ws = revPool();
  if (ws.length < 4){
    toast(ws.length ? "你答錯過的字詞還不夠出一局（至少要 4 個），先去玩幾局再回來報仇。"
                    : "目前沒有錯題可以報仇——先去玩幾局吧。");
    if (GAPP) selTab("");
    home(); return;
  }
  /* 錯最多的優先，但多抓一些進來當誘答，也不會每一局都一模一樣 */
  const top = ws.slice(0, Math.max(12, Math.min(ws.length, 24)));
  const n = Math.min(10, top.length);
  quizSolo({ words:top, sents:[] },
    { lim:18, n, title:"錯題復仇戰", sub:"你答錯過的 " + ws.length + " 個字詞", onAns:revClear });
}
function quizSolo(p, opt){
  opt = opt || {};/* CLOZE_V1428 句子挖空沿用這一套畫面，只換出題方式和秒數 */
  const qs = (opt.make || makeQs)(p, opt.n || 10), LIM = opt.lim || 15; let i = 0, score = 0, ok = 0, t0 = 0, tm = null, res = null; const missW = [];/* RESULT_V1788 記下答錯的詞，結果頁和老師都看得到 */
  const b = shell(opt.title || "快問快答・自己練習", ("sub" in opt) ? opt.sub : srcName());/* REVENGE_V1436 */
  const top = el("div", { class:"qtop" }), area = el("div"), timer = el("div", { class:"qtimer" }, [el("i")]);
  b.append(top, timer, area);
  const draw = () => {
    top.innerHTML = ""; top.append(el("span", { text:`第 ${i + 1}／${qs.length} 題` }), el("b", { text:`${score} 分` }));
    area.innerHTML = ""; area.append(qView(qs[i], !res, pickIt, res));
    if (res){ area.append(el("div", { class:"qfb " + (res.ok ? "ok" : "no") }, [el("b", { text: res.ok ? `答對了！+${res.pts}` : res.pick === -1 ? "時間到！" : "答錯了" }), `　${qs[i].w}　`, el("span", { class:"pyl", text:qs[i].py }), qs[i].full ? el("div", { class:"czfull", text:qs[i].full }) : null]), el("div", { class:"row center" }, [btn(i < qs.length - 1 ? "下一題 →" : "看結果", nextQ, "primary big")])); }
  };
  const tick = () => { const left = LIM - (Date.now() - t0) / 1000; const bar = timer.querySelector("i"); bar.style.width = Math.max(0, left / LIM * 100) + "%"; if (left <= 0){ pickIt(-1); return; } tm = setTimeout(tick, 100); };
  function pickIt(k){ if (res) return; clearTimeout(tm); const q = qs[i], good = k === q.ans;
    if (opt.onAns) try { opt.onAns(q, good); } catch(e){}/* REVENGE_V1436 */
    const pts = good ? 500 + Math.round(500 * Math.max(0, 1 - (Date.now() - t0) / 1000 / LIM)) : 0; score += pts; if (good){ ok++; sfx.good(); } else { sfx.bad(); const mw = q.w || q.word || (q.opts || [])[q.ans]; if (mw && typeof mw === "string") missW.push(mw); } res = { ok:good, pick:k, pts }; draw(); }
  function nextQ(){ if (i >= qs.length - 1){ end(); return; } i++; res = null; t0 = Date.now(); draw(); tick(); }
  function end(){ clearTimeout(tm); if (GT.cls && window.HZCLS) try { window.HZCLS.done({ score:ok, unit:"／" + qs.length + " 題", miss:missW }); } catch(e){} area.innerHTML = ""; timer.hidden = true; const m = el("div", { class:"mgdone" }, [el("b", { text:`答對 ${ok}／${qs.length} 題，${score} 分` }), el("div", { class:"row center" }, [btn("再玩一次", () => quizSolo(p, opt), "primary big"), btn("回快問快答", () => quizHome(p))])]); area.append(m); sfx.win(); const [x, y] = centerOf(m); burst(x, y, 50); if (A.store.me) A.addXp(ok * 3); }
  t0 = Date.now(); draw(); tick();
  GAME = { k:"quiz", stop: () => clearTimeout(tm) };
}
// ----- 連線：老師開房、學生加入 -----
const rooms = () => firebase.firestore().collection("hz_rooms");
let RQ = null, unsubQ = null, qTimer = null;
const stopQ = () => { if (unsubQ){ try { unsubQ(); } catch(e){} } unsubQ = null; clearTimeout(qTimer); };
function roomErr(e){ const perm = /permission|insufficient/i.test(String(e && (e.code || e.message))); toast(perm ? "連線還沒開通：Firebase 要有 hz_rooms 的規則。" : "連線失敗：" + (e && (e.message || e.code) || e)); }
function quizHostSetup(p){
  const b = shell("快問快答・老師開房", (p && p.qz) ? ("📝 " + p.qz.title) : srcName());/* QZSRC_V1465 */
  const st = { n:10, lim:20 };
  const seg = (opts, k) => { const s = el("div", { class:"seg" }); opts.forEach(([v, t]) => { const bb = el("button", { type:"button", text:t, "aria-pressed":String(st[k] === v), onclick: () => { st[k] = v; [...s.children].forEach(z => z.setAttribute("aria-pressed", String(z === bb))); } }); s.append(bb); }); return s; };
  b.append(el("div", { class:"mgform box" }, [el("div", { class:"row" }, [el("b", { text:"題數" }), seg([[10, "10 題"], [15, "15 題"], [20, "20 題"]], "n")]), el("div", { class:"row" }, [el("b", { text:"每題時間" }), seg([[10, "10 秒"], [20, "20 秒"], [30, "30 秒"]], "lim")]), btn("開房間", () => quizOpen(p, st), "primary big")]));
}
async function quizOpen(p, st){
  try {
    const _max = (p && p.qz) ? qzOf(p.qz.items).length : p.words.length;/* QZSRC_V1465 */
    const qs = makeQs(p, Math.min(st.n, _max));
    if (!qs.length){ toast("這一份題目轉不出四選一（至少要四題、答案不能都一樣）"); return; }
    let code = "", tries = 0; do { code = String(10000 + rnd(90000)); tries++; } while (tries < 5 && (await rooms().doc(code).get()).exists);
    const s = { v:"quiz", phase:"lobby", qs, i:-1, lim:st.lim, scores:{}, src:(p && p.qz) ? ("📝 " + p.qz.title) : srcName() };/* QZSRC_V1465 */
    await rooms().doc(code).set({ host:A.store.uid, kind:"quiz", s:JSON.stringify(s), a:{}, at:new Date().toISOString() });
    hostListen(code);
  } catch(e){ roomErr(e); }
}
function hostListen(code){
  stopQ(); RQ = rooms().doc(code); let last = null;
  unsubQ = RQ.onSnapshot(d => { if (!d.exists) return; const data = d.data(); last = { s:JSON.parse(data.s), a:data.a || {} }; hostDraw(code, last); }, roomErr);
  GAME = { k:"quiz", stop: () => { stopQ(); RQ && RQ.delete().catch(() => {}); RQ = null; } };
}
function players(a){ return Object.entries(a || {}).map(([uid, x]) => ({ uid, n:x.n || "同學", q:x.q, c:x.c, t:x.t })); }
let hostState = null, revealed = -1;
function hostDraw(code, R){
  hostState = R; const s = R.s, ps = players(R.a);
  const b = shell("快問快答", `房間 ${code}・${s.src}`);
  const save = s2 => RQ.update({ s:JSON.stringify(s2) }).catch(roomErr);
  if (s.phase === "lobby"){
    b.append(el("div", { class:"lobbyq" }, [el("p", { text:"學生打開「生詞遊戲 → 快問快答 → 學生加入」，輸入代碼：" }), el("div", { class:"code", text:code }), el("p", { class:"muted", text:`已經有 ${ps.length} 個人加入` }), el("div", { class:"plist" }, ps.map(x => el("span", { class:"chip", text:x.n })))]),
      el("div", { class:"row center" }, [btn("開始！", () => { const s2 = Object.assign({}, s, { phase:"q", i:0, t0:Date.now() }); save(s2); }, "primary big")]));
    return;
  }
  if (s.phase === "q" || s.phase === "reveal"){
    const q = s.qs[s.i], ans = ps.filter(x => x.q === s.i);
    b.append(el("div", { class:"qtop" }, [el("span", { text:`第 ${s.i + 1}／${s.qs.length} 題` }), el("b", { text:`${ans.length}／${ps.length} 人答了` })]));
    if (s.phase === "q"){
      const timer = el("div", { class:"qtimer" }, [el("i")]); b.append(timer, qView(q, false));
      const reveal = () => { if (revealed === s.i) return; revealed = s.i; clearTimeout(qTimer); const sc = Object.assign({}, s.scores); ps.forEach(x => { const r = sc[x.uid] || { n:x.n, score:0, ok:0 }; r.n = x.n; r.last = 0; if (x.q === s.i && x.c === q.ans){ const pts = 500 + Math.round(500 * Math.max(0, 1 - (x.t || 0) / 1000 / s.lim)); r.score += pts; r.ok++; r.last = pts; } sc[x.uid] = r; });
        const cnt = [0, 0, 0, 0]; ans.forEach(x => { if (x.c >= 0 && x.c < 4) cnt[x.c]++; });
        save(Object.assign({}, s, { phase:"reveal", scores:sc, cnt })); };
      const tick = () => { const left = s.lim - (Date.now() - s.t0) / 1000, bar = timer.querySelector("i"); if (bar) bar.style.width = Math.max(0, left / s.lim * 100) + "%"; if (left <= 0 || (ps.length && ans.length >= ps.length)){ reveal(); return; } qTimer = setTimeout(tick, 200); };
      clearTimeout(qTimer); tick();
      b.append(el("div", { class:"row center" }, [btn("公布答案", reveal)]));
    } else {
      b.append(qView(q, false, null, { pick:-9 }));
      const cnt = s.cnt || [0, 0, 0, 0], mx = Math.max(1, ...cnt);
      b.append(el("div", { class:"qbars" }, cnt.map((n, i) => el("div", { class:"qbar" + (i === q.ans ? " right" : ""), style:`--oc:${OCOL[i]};--h:${n / mx}` }, [el("i"), el("b", { text:`${OSYM[i]} ${n}` })]))));
      b.append(rankEl(s.scores, 5));
      b.append(el("div", { class:"row center" }, [btn(s.i < s.qs.length - 1 ? "下一題 →" : "看最後排名", () => { const last = s.i >= s.qs.length - 1; save(Object.assign({}, s, last ? { phase:"over" } : { phase:"q", i:s.i + 1, t0:Date.now() })); }, "primary big")]));
    }
    return;
  }
  if (s.phase === "over"){ b.append(el("h2", { class:"center", text:"最後排名" }), rankEl(s.scores, 30, true), el("div", { class:"row center" }, [btn("結束", () => { stopGame(); home(); }, "primary big")])); const [x, y] = centerOf(b); burst(x, y, 80); sfx.win(); }
}
function rankEl(scores, k, podium){
  const rs = Object.entries(scores || {}).map(([uid, r]) => Object.assign({ uid }, r)).sort((a, b) => b.score - a.score).slice(0, k);
  const box = el("div", { class:"rank" + (podium ? " pod" : "") });
  rs.forEach((r, i) => box.append(el("div", { class:"rrow" + (i < 3 ? " top" + (i + 1) : "") }, [el("span", { class:"rn", text:String(i + 1) }), el("b", { text:r.n }), el("span", { class:"rs", text:r.score + " 分" }), r.last ? el("small", { class:"rl", text:"+" + r.last }) : null])));
  if (!rs.length) box.append(el("p", { class:"muted", text:"還沒有人得分。" }));
  return box;
}
async function quizJoin(code, name){
  if (!/^\d{5}$/.test(code)){ toast("代碼是 5 位數字"); return; }
  try {
    const ref = rooms().doc(code), d = await ref.get();
    if (!d.exists || d.data().kind !== "quiz"){ toast("找不到這個房間，請再確認代碼。"); return; }
    const uid = A.store.uid; name = name || "同學";
    await ref.update({ ["a." + uid]:{ n:name, q:-1, c:-1, t:0 } });
    stopQ(); RQ = ref; let seen = -2, localT0 = 0, mine = null;
    unsubQ = ref.onSnapshot(d2 => {
      if (!d2.exists){ toast("老師已經關閉房間"); stopGame(); home(); return; }
      const s = JSON.parse(d2.data().s);
      if (s.phase === "q" && s.i !== seen){ seen = s.i; localT0 = Date.now(); mine = null; }
      studentDraw(s, name, () => localT0, k => { if (mine != null) return; mine = k; sfx.pick(); ref.update({ ["a." + uid]:{ n:name, q:s.i, c:k, t:Date.now() - localT0 } }).catch(roomErr); studentDraw(s, name, () => localT0, null, mine); }, mine);
    }, roomErr);
    GAME = { k:"quiz", stop: () => stopQ() };
  } catch(e){ roomErr(e); }
}
function studentDraw(s, name, t0f, onPick, mine){
  const b = shell("快問快答", name);
  if (s.phase === "lobby"){ b.append(el("div", { class:"lobbyq" }, [el("b", { text:"加入成功！" }), el("p", { class:"muted", text:"等老師開始……" })])); return; }
  const me = (s.scores || {})[A.store.uid];
  if (s.phase === "q"){
    const q = s.qs[s.i];
    b.append(el("div", { class:"qtop" }, [el("span", { text:`第 ${s.i + 1}／${s.qs.length} 題` }), el("b", { text:`${me ? me.score : 0} 分` })]));
    if (mine != null) b.append(el("div", { class:"waitq" }, [el("b", { text:"已經作答！" }), el("p", { class:"muted", text:"等老師公布答案……" })]));
    else b.append(qView(q, true, onPick));
    return;
  }
  if (s.phase === "reveal"){
    const q = s.qs[s.i], good = mine === q.ans;
    const rs = Object.entries(s.scores || {}).sort((a, b) => b[1].score - a[1].score), rk = rs.findIndex(([u]) => u === A.store.uid) + 1;
    b.append(el("div", { class:"qfb big " + (good ? "ok" : "no") }, [el("b", { text: good ? `答對了！+${me && me.last || 0}` : mine == null ? "沒有作答" : "答錯了" }), el("div", {}, [q.w + "　", el("span", { class:"pyl", text:q.py })]), el("div", { class:"muted", text:`${me ? me.score : 0} 分・第 ${rk || "-"} 名` })]));
    return;
  }
  if (s.phase === "over"){ const rs = Object.entries(s.scores || {}).sort((a, b) => b[1].score - a[1].score), rk = rs.findIndex(([u]) => u === A.store.uid) + 1;
    b.append(el("div", { class:"mgdone" }, [el("b", { text:`遊戲結束！你是第 ${rk || "-"} 名（${me ? me.score : 0} 分）` }), btn("回到遊戲首頁", () => { stopGame(); home(); }, "primary big")])); if (rk && rk <= 3){ sfx.win(); } }
}

// ============ 4. 句子排序 ============
let WS = null;
// 詞表：華語八千詞＋這幾課的生詞。人名也要算一個詞：「王開文」的「開文」、「田中誠一」的「田中」「誠一」
const SURN = "王李陳張林黃馬白田何方錢康吳劉楊趙周徐孫胡朱高郭羅梁宋鄭謝韓唐馮于董蕭程曹袁鄧許傅沈曾彭呂蘇盧蔣蔡賈丁魏薛葉余潘杜戴夏鍾汪任姜范石姚譚廖鄒熊金陸郝孔崔邱秦江史顧侯邵孟龍萬段雷錢湯尹黎易常武喬賀賴龔文";
let WSK = "";
/* ══════ SEG_V1432 切詞：以「詞」為單位 ══════
   Quinn：「字請以『詞』為單位，不要亂切」。拿真的八千詞表跑過一遍，問題有三種：
     1. 助詞被黏在前一塊：好嗎、網球吧、我的、感冒的、來不及了。
        「的、了、嗎、呢、吧」本來就各自是一個詞（助詞），照一般的斷詞標準要自己一塊，
        而且「的」放哪裡、句尾要不要「嗎」，本來就是這個遊戲該練的語法點。
     2. 動補結構被拆開：找／不到、聽／不／懂。那是一個詞。
        想用「VC 在詞表裡就把 V不C 當一個詞」這個規則，但詞表裡連「找到」「聽懂」都沒有，
        所以改成列一張課本常用的動補表。
     3. 詞表只有 6014 個詞，連「你好」「好看」「寫字」都沒有，所以補一張常用詞。
   數字和英文也不再跟漢字黏成一塊（以前會切出「書 300 」這種）。 */
const SEG_VC = ("找不到|找得到|看不懂|看得懂|聽不懂|聽得懂|來不及|來得及|吃不下|吃得下|買不到|買得到|"
  + "睡不著|睡得著|受不了|說不出|說不定|想不到|忘不了|做不到|走不動|起不來|趕不上|跟不上|"
  + "划不來|劃不來|吃不完|寫不完|看不見|聽不見|進不去|出不來|回不去|付不起|買不起").split("|");
const SEG_EXTRA = ("你好|好看|好吃|好喝|好玩|好聽|寫字|找到|看懂|聽懂|多久|多遠|怎麼辦|沒關係|不客氣|"
  + "對不起|謝謝你|請問|早安|午安|晚安|再見|加油|一下子|有一點|有點兒|這樣子|那樣子|什麼時候|為什麼|"
  + "上網|打工|上課|下課|考試|作業|功課|同學|老師|朋友|家人").split("|");
function wordSet(p){ const key = p.words.map(x => x.w).join("|"); if (WS && WSK === key) return WS; WSK = key;
  WS = new Set(String(window.HZWORDS || "").split("|").filter(Boolean));
  SEG_VC.forEach(w => WS.add(w)); SEG_EXTRA.forEach(w => WS.add(w));/* SEG_V1432 */
  p.words.forEach(x => { const w = x.w; WS.add(w); if (w.length === 3 && SURN.includes(w[0])) WS.add(w.slice(1)); if (w.length === 4 && /^[A-Z]/.test(x.py || "")){ WS.add(w.slice(0, 2)); WS.add(w.slice(2)); } });
  return WS; }
// 把句子切成一塊一塊：用詞表找最長的詞；標點、語氣詞（了嗎呢吧啊的）跟著前一塊；「一部、那部、兩個」黏在一起
// 切出來超過 8 塊的句子太難，不出
function chunks(s, p){
  const W = wordSet(p), LW = new Set(p.words.map(x => x.w)), cs = [...s], n = cs.length;
  const MEAS = "個本杯塊支張件種家位次天年歲點分隻條雙碗瓶間棟部輛場頓趟句篇課";
  // 每一段可能的切法打分數：長的詞分數高；課本生詞、數字＋量詞、「要不要」再加分。用動態規劃找總分最高的切法
  const VCSET = new Set(SEG_VC);/* SEG_V1432 */
  const cand = i => { const out = [[1, 1]]; if (!/[㐀-鿿]/.test(cs[i])) return out;
    /* SEG_V1432 動補（找不到、聽不懂）是一個詞，優先度要高過「找」＋「不到」 */
    if (i + 3 <= n && VCSET.has(cs.slice(i, i + 3).join(""))) out.push([3, 14]);
    /* SEG_V1432 人名：只認「姓＋兩個字」，而且那兩個字本身不是詞才算
       （王宜文→一塊；王老師→王／老師，因為「老師」是詞）。
       只認三個字，不認「姓＋一個字」——那個太容易把「王老」這種切出來。 */
    if (SURN.includes(cs[i]) && i + 3 <= n){
      const rest = cs.slice(i + 1, i + 3).join("");
      if (/^[㐀-鿿]{2}$/.test(rest) && !W.has(rest) && !W.has(cs.slice(i, i + 3).join("")) && !W.has(cs[i + 1] + (cs[i + 2] || "")))
        out.push([3, 8]); }
    for (let k = 2; k <= 5 && i + k <= n; k++){ const w = cs.slice(i, i + k).join(""); let sc = -1;
      if (W.has(w)) sc = k * k + (LW.has(w) ? 3 : 0);
      if (k === 2 && /[一兩三四五六七八九十幾這那每哪半]/.test(cs[i]) && MEAS.includes(cs[i + 1])) sc = Math.max(sc, 6);
      if ((k === 3 || k === 4) && (cs[i + 1] === "不" || cs[i + 1] === "沒") && cs[i + 2] === cs[i] && (k === 3 || W.has(cs[i] + cs[i + 3]))) sc = Math.max(sc, k * k + 6);
      if (sc > 0) out.push([k, sc]); }
    return out; };
  const best = Array(n + 1).fill(null); best[n] = [0, []];
  for (let i = n - 1; i >= 0; i--){ let bb = null; cand(i).forEach(([k, sc]) => { const r = best[i + k]; if (r && (!bb || sc + r[0] > bb[0])) bb = [sc + r[0], [k].concat(r[1])]; }); best[i] = bb; }
  const out = []; let i = 0; best[0][1].forEach(k => { out.push(cs.slice(i, i + k).join("")); i += k; });
  /* ══════ PUNCT_V1427 標點自己一塊 ══════
     Quinn：「我想要標點符號也是獨立的一部分」。原本「人。」是黏在一起的一塊，
     因為下面那一行把「所有非漢字的東西」都併進前一塊，句號也被歸進去。
     改成：標點自己一塊（連在一起的標點算同一塊，例如「」。），
     其他非漢字（數字、英文字母）和輕聲的了嗎呢吧照舊併進前一塊。
     這樣學生得自己決定句號放哪裡——本來就該學的事。 */
  const PUNC = /^[。，、；：！？…—～·「」『』（）《》〈〉〔〕【】,.!?;:()\[\]"'\u2018\u2019\u201C\u201D-]+$/;
  const HANCH = /^[㐀-鿿]+$/;
  const res = [];
  out.forEach(t => { const prev = res[res.length - 1];
    /* SEG_V1432 標點自己一塊（連在一起的算同一塊） */
    if (PUNC.test(t)){ if (prev != null && PUNC.test(prev)) res[res.length - 1] = prev + t; else res.push(t); return; }
    /* SEG_V1432 數字、英文、空白自己一塊，不要黏進漢字（以前會切出「書 300 」） */
    if (!HANCH.test(t)){ if (prev != null && !HANCH.test(prev) && !PUNC.test(prev)) res[res.length - 1] = prev + t; else res.push(t); return; }
    /* SEG_V1432 助詞（的了嗎呢吧…）本來就各自是一個詞，不再黏在前一塊 */
    res.push(t); });
  return res.filter(x => x !== "");
}
function orderStart(p){
  /* PUNCT_V1427 標點獨立出來之後每一句會多一塊，上限跟著放寬一塊，不然會少掉一些句子 */
  const sents = shuffle(p.sents.slice()).map(s => ({ s, c:chunks(s, p) })).filter(x => x.c.length >= 3 && x.c.length <= 12).slice(0, 10);/* SEG_V1432 助詞獨立之後每句會多幾塊，上限跟著放寬 */
  if (sents.length < 3){ toast("可以用的句子太少了，請多選幾課"); return; }
  let i = 0, score = 0, tries = 0;
  const b = shell("句子排序", srcName());
  const top = el("div", { class:"qtop" }), area = el("div", { class:"ordarea" }); b.append(top, area);
  const draw = () => {
    const x = sents[i]; let tiles = shuffle(x.c.map((t, k) => ({ t, k }))); if (tiles.every((y, k) => y.k === k)) tiles.reverse();
    const ans = []; tries = 0;
    top.innerHTML = ""; top.append(el("span", { text:`第 ${i + 1}／${sents.length} 句` }), el("b", { text:`${score} 分` }));
    area.innerHTML = "";
    const line = el("div", { class:"oline" }), pool2 = el("div", { class:"opool" }), msg = el("div", { class:"omsg" });
    const redraw = () => {
      line.innerHTML = ""; pool2.innerHTML = "";
      if (!ans.length) line.append(el("span", { class:"muted ph", text:"點下面的詞，排成一句話" }));
      ans.forEach((y, k) => line.append(el("button", { class:"otile hz on", type:"button", text:y.t, onclick: () => { ans.splice(k, 1); tiles.push(y); redraw(); } })));
      tiles.forEach((y, k) => pool2.append(el("button", { class:"otile hz", type:"button", text:y.t, onclick: () => { tiles.splice(k, 1); ans.push(y); sfx.pick(); redraw(); if (!tiles.length) check(); } })));
    };
    const check = () => {
      const got = ans.map(y => y.t).join(""), okk = got === x.s;
      if (okk){ const pts = tries === 0 ? 100 : tries === 1 ? 60 : 30; score += pts; sfx.good(); msg.className = "omsg ok"; msg.textContent = `答對了！+${pts}`; line.classList.add("done"); const [px, py] = centerOf(line); burst(px, py, 30);
        area.append(el("div", { class:"row center" }, [btn(i < sents.length - 1 ? "下一句 →" : "看結果", () => { if (i < sents.length - 1){ i++; draw(); } else end(); }, "primary big")])); top.querySelector("b").textContent = `${score} 分`; }
      else { tries++; sfx.bad(); const k = ans.findIndex((y, j) => y.t !== x.c[j]); msg.className = "omsg no"; msg.textContent = `還不對，從第 ${k + 1} 塊開始要再想想。`; [...line.children].forEach((c, j) => { if (j >= k) c.classList.add("bad"); }); }
    };
    const hint = btn("提示：第一塊", () => { const want = x.c[0]; while (ans.length) tiles.push(ans.pop()); const k = tiles.findIndex(y => y.t === want); if (k >= 0){ ans.push(tiles.splice(k, 1)[0]); } tries = Math.max(tries, 1); redraw(); }, "small");
    area.append(line, pool2, msg, el("div", { class:"row center" }, [hint, btn("全部拿回來", () => { while (ans.length) tiles.push(ans.pop()); redraw(); }, "small")]));
    redraw();
  };
  const end = () => { area.innerHTML = ""; const m = el("div", { class:"mgdone" }, [el("b", { text:`全部完成！${score} 分（滿分 ${sents.length * 100}）` }), el("div", { class:"row center" }, [btn("再玩一次", () => orderStart(p), "primary big"), btn("回到遊戲首頁", () => { stopGame(); home(); })])]); area.append(m); sfx.win(); const [x, y] = centerOf(m); burst(x, y, 60); if (A.store.me) A.addXp(Math.round(score / 20)); };
  draw(); GAME = { k:"order" };
}

// ---------- 接到漢字遊戲的分頁 ----------
// 字族工坊：一個「小遊戲」分頁；生詞遊戲（games.html）：每個遊戲各一個分頁
document.querySelectorAll('nav.tabs button[data-tab="mg"]').forEach(tab => { tab.setAttribute("data-novi", ""); tab.setAttribute("translate", "no");
  tab.addEventListener("click", () => { A.showTab("mg"); const k = tab.dataset.game || ""; if (GAPP){ stopGame(); fsOff(); if (k){ home(); const p = pool(); const need = { bingo:9, flip:6, quiz:4, order:0, cloze:4 }[k]; if ((k === "order" && p.sents.length < 3) || p.words.length < need){ toast("請先在這一頁勾選要玩哪幾課"); selTab(""); return; } openGame(k); } else home(); } else if (!GAME) home(); }); });
if (GAPP){ document.querySelectorAll("nav.tabs button").forEach(b => { b.setAttribute("data-novi", ""); b.setAttribute("translate", "no"); }); A.showTab("mg"); home(); }
window.HZMG = { playClass(k, lid){ GT.clsReady = true; SET.src = "course"; SET.lids = [lid]; keep();
    if (k === "fw"){ const tb = document.querySelector('nav.tabs button[data-tab="fw"]'); if (tb){ tb.click(); return; } }
    openGame(k); }, home, pool, chunks, makeQs, open:openGame, join:joinOnly/* JOIN_V1450 */, get game(){ return GAME; },
  get gt(){ return GT; }/* GAMEHW_V1553 測試用：作業模式的狀態（讀到哪一份、存了沒） */ };
}
if (window.HZAPI) boot(); else document.addEventListener("hzapi", boot);
})();
