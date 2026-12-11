/* SLIDEPLUS_V1959 上課投影片加強包（Quinn 選了 1 2 3 5 6）
   1. 記住上到哪一頁：同一個班、同一課，下次打開回到上次那一頁
   2. 抽籤點名＋計時器：右上角 🎲
   3. 生詞卡加圖：這個詞在主題生詞裡有圖，就一起放上去
   5. 一鍵出課後作業：老師選單「📝 出課後作業」，用這一課的生詞出翻牌配對／寫字給整個團班
   6. 講義：老師選單「🖨 列印講義」，生詞＋課文＋短文，存成 PDF 或直接印
   這支檔案只「接」在 slides.html 後面，不改原本的流程；任何一段出錯都不影響上課。 */
(function(){
  'use strict';
  if (window.__SPLUS) return; window.__SPLUS = true;
  const Q = s => document.querySelector(s);
  const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const LS = { get(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }, set(k, v){ try { localStorage.setItem(k, v); } catch(e){} } };
  const fdb = () => (window.firebase && firebase.apps && firebase.apps.length) ? firebase.firestore() : null;
  const me = () => { try { return firebase.auth().currentUser; } catch(e){ return null; } };
  const cls = () => { try { return (typeof hwCls === 'function' && hwCls()) || ''; } catch(e){ return ''; } };
  function toast(msg, btn){
    let t = Q('#spToast'); if (!t){ t = document.createElement('div'); t.id = 'spToast'; document.body.appendChild(t); }
    t.innerHTML = '<span>' + E(msg) + '</span>' + (btn ? '<button type="button">' + E(btn.t) + '</button>' : '');
    t.hidden = false; clearTimeout(t._h);
    if (btn) t.querySelector('button').onclick = () => { t.hidden = true; btn.f(); };
    t._h = setTimeout(() => { t.hidden = true; }, btn ? 4000 : 2500);/* TOASTQUICK_V1994 Quinn：「這個按鈕不要一直出現，會擋到」——縮短時間，按任何鍵或點別的地方就收起來 */
    { const off = e => { if (e.type === 'pointerdown' && t.contains(e.target)) return; t.hidden = true; document.removeEventListener('keydown', off, true); document.removeEventListener('pointerdown', off, true); }; setTimeout(() => { document.addEventListener('keydown', off, true); document.addEventListener('pointerdown', off, true); }, 400); }
  }

  /* ── 樣式 ── */
  const css = document.createElement('style');
  css.textContent = `
#spToast{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);background:#1F2A44;color:#fff;border-radius:14px;padding:10px 14px;font-size:15px;z-index:9999;display:flex;gap:12px;align-items:center;box-shadow:0 8px 24px rgba(0,0,0,.25)}
#spToast[hidden]{display:none}
#spToast button{all:unset;cursor:pointer;background:#fff;color:#1E4C86;font-weight:700;border-radius:999px;padding:4px 12px;font-size:14px}
.spimg{width:150px;height:150px;object-fit:contain;border-radius:18px;background:#fff;margin-bottom:4px}
.sp-hasimg .big{font-size:70px!important}
/* WIMGSIDE_V1983 Quinn：圖片放上面要捲動——改成圖片在左、生詞在右 */
.sp-hasimg{display:grid!important;grid-template-columns:auto auto;column-gap:40px;align-content:center;justify-content:center;justify-items:center}
.sp-hasimg>*{grid-column:2}
.sp-hasimg>.spimg{grid-column:1;grid-row:1/span 4;align-self:center;width:210px;height:210px;margin:0}
#spBtn{font-size:18px}
.sp-pan{position:fixed;top:70px;right:20px;width:340px;max-width:calc(100vw - 32px);background:#fff;border:2px solid var(--line,#D9E3F1);border-radius:20px;box-shadow:0 14px 40px rgba(30,76,134,.22);z-index:9000;padding:14px;font-family:"Times New Roman","DFKai-SB","BiauKai","標楷體","KaiTi",sans-serif}
.sp-pan[hidden]{display:none}
.sp-head{display:flex;align-items:center;gap:8px;margin-bottom:12px}
.sp-tabs{display:flex;gap:4px;flex:1;background:#EEF4FB;border-radius:14px;padding:4px}
.sp-tabs button{all:unset;cursor:pointer;flex:1;text-align:center;padding:8px;border-radius:11px;background:transparent;color:#1E4C86;font-weight:700}
.sp-tabs button[aria-pressed=true]{background:#1E4C86;color:#fff}
.sp-x{all:unset;cursor:pointer;width:34px;height:34px;display:grid;place-items:center;border-radius:50%;font-size:20px;color:#5E6B86;flex:none}
.sp-x:hover{background:#EEF4FB}
.sp-name{font-size:40px;font-weight:800;color:#1E4C86;text-align:center;min-height:64px;display:grid;place-items:center;border-radius:16px;background:#EEF4FB;margin-bottom:10px;padding:6px}
.sp-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:center}
.sp-row button,.sp-go{all:unset;cursor:pointer;padding:8px 14px;border-radius:999px;border:2px solid #1E4C86;color:#1E4C86;font-weight:700;font-size:15px}
.sp-go{background:#1E4C86;color:#fff}
.sp-small{font-size:12.5px;color:#5E6B86;text-align:center;margin-top:8px}
.sp-small label{cursor:pointer}
.sp-left{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin-top:8px}
.sp-left button{all:unset;cursor:pointer;font-size:13px;background:#EEF4FB;border-radius:8px;padding:3px 8px;color:#1E4C86}
.sp-left button.done{opacity:.4;text-decoration:line-through}
.sp-left button.ab{background:#F3F4F6;color:#9AA3B2;text-decoration:line-through}
.sp-left button.ab::after{content:' 沒來';font-size:11px;text-decoration:none;display:inline-block;margin-left:2px;color:#C23B3B}
/* HOURGLASS_V1960 計時器改成沙漏 */
.sp-tm{display:flex;flex-direction:column;align-items:center;gap:12px}
.sp-tm .hg{width:72px;height:112px}
.sp-pre{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;width:100%}
.sp-pre button{all:unset;cursor:pointer;text-align:center;padding:9px 0;border-radius:12px;background:#F4F7FB;color:#1E4C86;font-weight:700;font-size:15px;border:2px solid transparent}
.sp-pre button[aria-pressed=true]{background:#1E4C86;color:#fff;border-color:#1E4C86}
.sp-step{display:flex;align-items:center;gap:10px}
.sp-step button{all:unset;cursor:pointer;width:40px;height:40px;border-radius:50%;background:#EEF4FB;color:#1E4C86;font-size:22px;font-weight:700;display:grid;place-items:center}
.sp-step b{font-size:30px;color:#1E4C86;min-width:110px;text-align:center;font-variant-numeric:tabular-nums}
.sp-start{all:unset;cursor:pointer;width:100%;text-align:center;padding:12px 0;border-radius:14px;background:#1E4C86;color:#fff;font-weight:800;font-size:17px;box-shadow:0 3px 0 #163a68}
#spClock{position:fixed;top:84px;right:24px;z-index:8999;background:#fff;border:2px solid #D9E3F1;border-radius:24px;box-shadow:0 14px 40px rgba(30,76,134,.25);padding:14px 18px 12px;display:flex;flex-direction:column;align-items:center;gap:6px;font-family:"Times New Roman","DFKai-SB","BiauKai","標楷體","KaiTi",sans-serif;cursor:grab;user-select:none;touch-action:none}
#spClock[hidden]{display:none}
#spClock .hg{width:calc(110px*var(--ck,1));height:calc(170px*var(--ck,1))}
#spClock .t{font:800 calc(40px*var(--ck,1))/1 "Times New Roman","DFKai-SB","BiauKai","標楷體","KaiTi",sans-serif;color:#1E4C86;font-variant-numeric:tabular-nums}
#spClock .bs{display:flex;gap:6px}
#spClock .bs{gap:10px}
#spClock .bs button{all:unset;cursor:pointer;width:calc(38px*var(--ck,1));height:calc(38px*var(--ck,1));border-radius:50%;background:#EEF4FB;color:#1E4C86;display:grid;place-items:center}
#spClock .bs button:hover{background:#DCE8F7}
#spClock .bs svg{width:calc(20px*var(--ck,1));height:calc(20px*var(--ck,1))}
#spClock:not(.big)::after{content:"";position:absolute;right:6px;bottom:6px;width:14px;height:14px;border-right:3px solid #B7C8DE;border-bottom:3px solid #B7C8DE;border-radius:0 0 6px 0;pointer-events:none}
#spClock:not(.big){padding:calc(14px*var(--ck,1)) calc(18px*var(--ck,1)) calc(12px*var(--ck,1))}
#spClock.big .bs button{width:52px;height:52px}
#spClock.big .bs svg{width:26px;height:26px}
#spClock.end{border-color:#C23B3B}
#spClock.end .t{color:#C23B3B}
#spClock.end .hg{animation:spFlip .8s ease-in-out 3}
#spClock.big{top:50%;left:50%;right:auto;transform:translate(-50%,-50%);padding:28px 40px 22px}
#spClock.big .hg{width:220px;height:340px}
#spClock.big .t{font-size:80px}
@keyframes spFlip{0%{transform:rotate(0)}50%{transform:rotate(180deg)}100%{transform:rotate(360deg)}}
.hg .stream{stroke-dasharray:4 6;animation:spSand .5s linear infinite}
@keyframes spSand{to{stroke-dashoffset:-10}}
.sp-dlg{position:fixed;inset:0;background:rgba(20,30,50,.45);z-index:9500;display:grid;place-items:center;padding:16px}
.sp-dlg>div{background:#fff;border-radius:20px;padding:20px;width:min(520px,100%);max-height:calc(100vh - 40px);overflow:auto;font-family:"Times New Roman","DFKai-SB","BiauKai","標楷體","KaiTi",sans-serif;display:flex;flex-direction:column;gap:12px}
.sp-dlg h3{margin:0;color:#1E4C86}
.sp-dlg label.f{display:flex;flex-direction:column;gap:4px;font-size:14px;font-weight:700;color:#4A5B75}
.sp-dlg select,.sp-dlg input,.sp-dlg textarea{font:inherit;font-size:16px;padding:8px 10px;border:2px solid #D9E3F1;border-radius:10px;font-weight:400}
.sp-dlg .ck{display:flex;gap:8px;align-items:center;font-size:15px;cursor:pointer}
.sp-dlg .warn{background:#FDECEA;color:#A33;border-radius:10px;padding:8px 10px;font-size:13.5px}
.sp-dlg .ok{background:#E8F6EE;color:#1E6B42;border-radius:10px;padding:8px 10px;font-size:13.5px}
.sp-dlg .bt{display:flex;gap:8px;justify-content:flex-end}
/* HWUI_V1982 Quinn：「這裡的設計太醜了」——出課後作業改成卡片式 */
.sp-dlg.hw>div{width:min(560px,100%);padding:24px 26px 22px;border-radius:24px;gap:12px;box-shadow:0 24px 60px rgba(20,50,100,.25)}
.sp-dlg.hw .hwh{display:flex;align-items:center;justify-content:space-between}.sp-dlg.hw h3{font-size:24px}
.sp-dlg.hw .hwx{all:unset;cursor:pointer;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-size:22px;color:#5E6B86}.sp-dlg.hw .hwx:hover{background:#EEF4FB}
.sp-dlg.hw .hwsub{font-size:14px;color:#5E6B86;margin-top:-6px}
.sp-dlg.hw .hwsec{font-size:14px;font-weight:700;color:#1E4C86;margin-top:6px}.sp-dlg.hw .hwsec small{font-weight:400;color:#8A96AD;margin-left:6px}
.sp-dlg.hw .hwcls{display:flex;flex-wrap:wrap;gap:8px}
.sp-dlg.hw .hwcls button{all:unset;cursor:pointer;padding:8px 16px;border-radius:999px;border:2px solid #D9E3F1;color:#1E4C86;font-weight:700;font-size:15px}
.sp-dlg.hw .hwcls button[aria-pressed="true"]{background:#1E4C86;border-color:#1E4C86;color:#fff}
.sp-dlg.hw .opt{display:grid;grid-template-columns:44px 1fr 24px;gap:12px;align-items:center;border:2px solid #D9E3F1;border-radius:16px;padding:12px 14px;cursor:pointer;transition:border-color .15s,background .15s}
.sp-dlg.hw .opt:hover{border-color:#8FB8E8}.sp-dlg.hw .opt input{position:absolute;opacity:0;pointer-events:none}
.sp-dlg.hw .opt .oi{width:44px;height:44px;border-radius:12px;background:#EEF4FB;display:grid;place-items:center;font-size:22px}
.sp-dlg.hw .opt .ot b{display:block;font-size:16px;color:#1F2A44}.sp-dlg.hw .opt .ot small{display:block;font-size:13px;color:#5E6B86;margin-top:2px}
.sp-dlg.hw .opt .oc{width:22px;height:22px;border-radius:50%;border:2px solid #C9D6E8;box-sizing:border-box}
.sp-dlg.hw .opt:has(input:checked){border-color:#1E4C86;background:#F5F9FE}
.sp-dlg.hw .opt:has(input:checked) .oc{background:#1E4C86;border-color:#1E4C86;box-shadow:inset 0 0 0 4px #fff}
.sp-dlg.hw .osub{display:flex;flex-direction:column;gap:10px;margin:-6px 0 0 56px;padding:12px 14px;border-left:3px solid #8FB8E8;background:#F7FAFE;border-radius:0 12px 12px 0}
.sp-dlg.hw .osub[hidden]{display:none}
.sp-dlg.hw .hwdue{align-self:flex-start;min-width:200px}
.sp-dlg.hw .bt{margin-top:8px}.sp-dlg.hw .bt button{all:unset;cursor:pointer;padding:11px 24px;border-radius:999px;font-weight:700;font-size:16px}
.sp-dlg.hw .bt .hwcancel{color:#1E4C86;border:2px solid #D9E3F1}.sp-dlg.hw .bt .hwok{background:#1E4C86;color:#fff;box-shadow:0 4px 12px rgba(30,76,134,.25)}.sp-dlg.hw .bt .hwok[disabled]{opacity:.6}

`;
  document.head.appendChild(css);
  /* UIFONT_V1960 Quinn：「這裡字體也太醜了」——頁首、課名、頁面標題這些「介面字」改用黑體；投影片內容照舊用楷體 */
  /* KAIFONT_V1969 介面也改用霞鶩文楷（slides.html 已載入），不再下載 Noto Sans */
  const uf = document.createElement('style');
  uf.textContent = '.topbar,.topbar button,.bname .num,.bname .lname,.head,.head h1,#title,#hint,.clschip,.livepill,.tmPanel,.dock .meta,.navb,.ctrl .btn,.wpick,.seg,.chip,.tag{font-family:"Times New Roman","DFKai-SB","BiauKai","標楷體","KaiTi",sans-serif!important;letter-spacing:normal!important}'
    + '.bname .lname{font-weight:700}.bname .num{font-weight:500}.head h1,#title{font-weight:700;letter-spacing:.02em!important}.sp-pan,.sp-dlg,#spClock{font-family:"Times New Roman","DFKai-SB","BiauKai","標楷體","KaiTi",sans-serif}';
  document.head.appendChild(uf);

  /* ══ 3. 生詞卡加圖 ══ */
  const PIC = {};
  async function loadPics(){
    try {
      const t = await (await fetch('learn.js', {cache:'force-cache'})).text();
      const a = t.match(/var TOPICS=(\[[\s\S]*?\]\]);/), b = t.match(/var TIMG=(\{[\s\S]*?\});/);
      if (a && b){
        const TOP = Function('return ' + a[1])(), TI = Function('return ' + b[1])();
        TOP.forEach(tp => { const pf = TI[tp[1]]; if (!pf) return;
          String(tp[2] || '').split(' ').forEach((h, i) => { if (!h || PIC[h]) return;
            if (Array.isArray(pf)){ if (pf[i]) PIC[h] = 'topics/' + pf[i] + '.webp'; }
            else PIC[h] = 'topics/' + pf + '_' + String(i + 1).padStart(2, '0') + '.webp'; }); });
      }
    } catch(e){}
    try { const db = fdb(); if (db){ const sn = await db.collection('ttopicw').get(); sn.forEach(d => { const x = d.data(); if (x && x.kind === 'word' && x.h && x.img && !PIC[x.h]) PIC[x.h] = x.img; }); } } catch(e){}
    try { if (curKey() && /^words2?$/.test(curKey())) render(); } catch(e){}
  }
  function curKey(){ try { return STEPS[step] && STEPS[step].key; } catch(e){ return ''; } }
  function addPic(){
    try { const s0 = Q('#stage'); if (s0) s0.classList.remove('sp-wimg'); } catch(e){}
    const k = curKey(); if (!/^words2?$/.test(k)) return;
    const st = Q('#stage'); if (!st || st.querySelector('.wbook')) return;
    let w = ''; try { const it = WG(LESSON)[wi]; w = it && it.r && it.r[0]; } catch(e){}
    /* LWIMG_V1987 這一課自己的生詞圖（slide_lessons 的 wordImgs：{生詞: 圖 或 [圖1, 圖2]}），有就優先用；兩個例句就兩張並排 */
    const lid = LESSON && LESSON.id, wk = String(w || '').trim();
    if (lid && lid !== 'sample' && !(lid in LWI)) lwiLoad(lid);
    const lm = lid && LWI[lid];
    let wk2 = (k === 'words2' && lm && lm[wk + '@2']) ? wk + '@2' : wk; try { let n = 0; const g = WG(LESSON); for (let j = 0; j < wi; j++){ if (String(g[j] && g[j].r && g[j].r[0] || '').trim() === wk) n++; } if (n && lm && lm[wk + '#' + (n + 1)]) wk2 = wk + '#' + (n + 1); } catch(e){} /* DUPW2_V2044 同一段裡同一個生詞出現兩次（例如時代三 L11 短文的「面」）：第二個用「詞#2」那張圖 */ /* DUPW_V2035 同一個生詞在對話一、對話二都有（例如「要」）：對話二用「詞@2」那張圖 */
    const list = (lm && lm[wk2]) ? [].concat(lm[wk2]).filter(Boolean) : []; /* NOTOPICIMG_V2030 Quinn：「圖片跟這個不搭，不要放圖片」——只放這一課自己的生詞圖，不再拿主題生詞圖庫的圖來補 */
    const box = st.querySelector('.center.pop'); if (!box || box.querySelector('.spimg') || st.querySelector('.vc')) return;
    /* VCARD_V1989 Quinn：「這樣設計不好看」＋給的參考圖——生詞・詞類・拼音、黃框意思、藍虛線框例句（生詞標紅）、右邊大圖 */
    /* WCVC_V2180 Quinn：「猜生詞的時候畫面跟原本學生詞不一樣，請保留原本的樣子」——猜生詞也用同一張生詞卡，只是生詞換成問號、拼音先藏起來、例句裡的生詞挖空 */ const _q = box.querySelector('.wq'); if (box.querySelector('.big') || _q){ let it = null; try { it = WG(LESSON)[wi]; } catch(e){}
      if (it && it.r){ const r = it.r, ws = String(r[0] || ''), hl = t => { let x = E(t || ''); /* HLVAR_V2040 Quinn：「這裡的聯絡爲什麼沒有標紅色？」——生詞寫成「連絡/聯絡」這種好幾個寫法的，每一個寫法都要標紅 */ const vs = String(ws || '').split(/\s*[\/／、,，]\s*/).map(s => s.trim()).filter(Boolean).sort((a, b) => b.length - a.length); if (!vs.length) return x; const re = new RegExp(vs.map(v => E(v).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g'); return x.replace(re, m => _q ? '<span class="vc-blank">＿＿</span>' : '<em class="vc-hl">' + m + '</em>'); };
        /* VCPOS_V1989 Quinn：「詞類比較不明顯」——詞類改成拼音旁邊的彩色標籤，不同詞類不同顏色 */
        const vcPosC = p => /^Adv/i.test(p) ? 'p-adv' : /^Vs/i.test(p) ? 'p-vs' : /^V/i.test(p) ? 'p-v' : /^N/i.test(p) ? 'p-n' : 'p-o';
        const pos = String(r[2] || '').replace(/^[（(]\s*|\s*[）)]$/g, '').trim();
        const exs = (it.exs || []).filter(e => e && e[0]);
        const pics = list.length ? '<div class="vc-r' + (list.length > 1 ? ' two' : '') + '">' + list.map(u => '<img alt="" src="' + E(u) + '">').join('') + '</div>' : '';
        const tag = st.querySelector(':scope>.tag');
        st.innerHTML = (tag ? tag.outerHTML : '') + '<div class="vc pop' + (list.length ? '' : ' noimg') + '"><div class="vc-l">'
          + '<div class="vc-head">'
          + '<span class="vc-ic">📖</span><div class="vc-wd"><div class="vc-wbox">' + (_q ? '<span class="vc-qslot"></span>' : '<b class="big vc-w">' + E(ws) + '</b>') + (pos ? '<span class="vc-pos ' + vcPosC(pos) + '">' + E(pos) + '</span>' : '') + '</div><div class="py vc-py"' + (_q ? ' style="visibility:hidden"' : '') + '>' + E(r[1] || '') + '</div></div></div>'
          + (r[3] ? '<div class="vc-box vc-mean"><span class="vc-i">💡</span><div class="tr">' + E(r[3]) + '</div></div>' : '')
          + (exs.length ? '<div class="vc-box vc-ex"><span class="vc-i">✏️</span><div class="vc-exl">' + exs.map(e => '<div class="vc-e"><div class="zh">' + (/^\s*A[：:]/.test(e[0]) ? hl(e[0]).replace(/\s*([B-E][：:])/g, '<br>$1') : hl(e[0])) /* ABLINE_V2036 Quinn：「如果是對話，請下行 A：／B：」 */ + '</div>' + (e[1] && !_q ? '<div class="py">' + E(e[1]) + '</div>' : '') + '</div>').join('') + '</div></div>' : '')
          + '</div>' + pics + '</div>';
        st.classList.add('sp-vc'); if (_q){ const sl = st.querySelector('.vc-qslot'); if (sl){ _q.style.fontSize = ''; _q.classList.add('vc-wq'); sl.replaceWith(_q); } }
        st.querySelectorAll('.vc-r img').forEach(t => t.onclick = () => { const z = document.createElement('div'); z.className = 'wszoom'; z.innerHTML = '<img src="' + E(t.src) + '" alt="">'; z.onclick = () => z.remove(); document.body.appendChild(z); });
        return; } }
    if (!list.length) return;
    let im;
    if (list.length === 1){ im = document.createElement('img'); im.className = 'spimg'; im.alt = ''; im.src = list[0]; }
    else { im = document.createElement('div'); im.className = 'spimg spimgs'; im.innerHTML = list.map(u => '<img alt="" src="' + E(u) + '">').join(''); }
    im.addEventListener('click', ev => { const t = ev.target.closest('img'); if (!t) return; const z = document.createElement('div'); z.className = 'wszoom'; z.innerHTML = '<img src="' + E(t.src) + '" alt="">'; z.onclick = () => z.remove(); document.body.appendChild(z); });
    /* WIMG2_V1989 */
    st.insertBefore(im, box); st.classList.add('sp-wimg');
  }
  const LWI = {};
  async function lwiLoad(id){ LWI[id] = null; try { const d = await fdb().collection('slide_lessons').doc(id).get(); const m = d.exists && d.data().wordImgs; LWI[id] = (m && typeof m === 'object') ? m : null; } catch(e){} if (LWI[id]) { try { if (/^words2?$/.test(curKey())) render(); } catch(e){} } }
  /* PRELOAD_V2022 Quinn 選 5：一進這一課就先把生詞圖下載好，翻到生詞頁不用等圖慢慢跑出來 */
  const PRE = new Set(), TRY = new Set();
  function preloadL(id){ try { if (!id || id === 'sample' || PRE.has(id) || !(id in LWI)) return; PRE.add(id);
      const urls = new Set(); const m = LWI[id]; if (m) Object.keys(m).forEach(k => [].concat(m[k]).forEach(u => u && urls.add(u)));
      try { WG(LESSON).forEach(it => { const w = it && it.r && String(it.r[0] || '').trim();  }); } catch(e){}
      let i = 0; const arr = [...urls]; (function nx(){ arr.slice(i, i + 6).forEach(u => { const im = new Image(); im.decoding = 'async'; im.src = u; }); i += 6; if (i < arr.length) setTimeout(nx, 250); })();
    } catch(e){} }
  if (typeof render === 'function'){ const _rp = render; render = function(){ const o = _rp.apply(this, arguments);
      try { const id = LESSON && LESSON.id; if (id && id !== 'sample' && !TRY.has(id)){ TRY.add(id); ((id in LWI) ? new Promise(r => setTimeout(r, 2500)) : lwiLoad(id)).then(() => preloadL(id)); } } catch(e){}
      return o; }; }
  /* IMGZOOM_V2022 Quinn 選 2：課文、對話旁邊的圖也可以點一下放大（生詞圖、練習圖本來就可以），Esc 或再點一下關掉 */
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#stage .tpic img, #stage img.wimg'); if (!t || document.querySelector('.wszoom')) return;
    e.preventDefault(); const z = document.createElement('div'); z.className = 'wszoom'; z.innerHTML = '<img src="' + E(t.src) + '" alt="">'; z.onclick = () => z.remove(); document.body.appendChild(z); });
  { const c = document.createElement('style'); c.textContent = '#stage .tpic img,#stage img.wimg{cursor:zoom-in}#spBlack{position:fixed;inset:0;background:#000;z-index:99999;cursor:none}'; document.head.appendChild(c); }
  /* CLICKER_V2022 Quinn 選 3：簡報筆的上一頁／下一頁（PageUp/PageDown）可以翻投影片；B 或 . 鍵黑幕，再按一次回來 */
  document.addEventListener('keydown', e => {
    const bk = Q('#spBlack'); if (bk){ bk.remove(); e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (e.key === 'Escape'){ const z = document.querySelector('.wszoom'); if (z){ z.remove(); e.preventDefault(); return; } }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tg = e.target; if (tg && (tg.isContentEditable || (tg.closest && tg.closest('input,textarea,select')))) return;
    const md = Q('#modal'); if (md && !md.hidden) return;
    if (e.key === 'PageDown' || e.key === 'PageUp'){ e.preventDefault(); const z = document.querySelector('.wszoom'); if (z) z.remove(); try { advance(e.key === 'PageDown' ? 1 : -1); } catch(err){} return; }
    if (e.key === 'b' || e.key === 'B' || e.key === '.'){ const d = document.createElement('div'); d.id = 'spBlack'; d.onclick = () => d.remove(); document.body.appendChild(d); e.preventDefault(); }
  }, true);
  /* AUTOUP_V2023 Quinn：「投影片希望是即時更新，不用重新整理」——課的內容本來就即時更新（LIVEUPD_V1948）；
     這段管「網站程式更新」：每 2 分鐘看一次有沒有新版，有的話：分頁在背景就直接換新版；正在上課就等下一次翻頁時順便換，停在同一頁 */
  (function(){
    const cur = (() => { const s = document.querySelector('script[src*="slides-plus.js"]'); const m = s && /[?&]v=(\d+)/.exec(s.getAttribute('src') || ''); return m ? m[1] : ''; })();
    let au = null; try { au = JSON.parse(sessionStorage.getItem('slides-au') || 'null'); sessionStorage.removeItem('slides-au'); } catch(e){}
    if (au && typeof render === 'function'){ const _ra = render; render = function(){ if (au && LESSON && LESSON.id === au.id && STEPS[au.s]){ step = au.s; wi = au.w || 0; restoredFor = au.id; au = null; } return _ra.apply(this, arguments); }; setTimeout(() => { au = null; }, 30000); }
    if (!cur) return;
    let ready = false, busy = false;
    const safe = () => { const md = Q('#modal'); return !(md && !md.hidden) && !document.querySelector('.wszoom,#spBlack') && !(document.activeElement && document.activeElement.closest && document.activeElement.closest('input,textarea,select,[contenteditable="true"]')); };
    const swap = () => { if (!safe()) return false; try { LS.set('slides-step', step); savePos(); sessionStorage.setItem('slides-au', JSON.stringify({id: LESSON && LESSON.id, s: step, w: wi})); } catch(e){} location.reload(); return true; };
    async function check(){ if (busy || ready) return; busy = true;
      try { const h = await (await fetch('slides.html?au=' + Date.now(), {cache: 'no-store'})).text(); const m = /slides-plus\.js\?v=(\d+)/.exec(h); if (m && m[1] !== cur && +m[1] > +cur){ ready = true; if (document.hidden) swap(); } } catch(e){}
      busy = false; }
    setInterval(check, 120000); setTimeout(check, 20000);
    document.addEventListener('visibilitychange', () => { if (document.hidden){ if (ready) swap(); } else check(); });
    if (typeof go === 'function'){ const _g = go; go = function(){ const o = _g.apply(this, arguments); if (ready) setTimeout(swap, 0); return o; }; }
  })();
  { const v = document.createElement('style'); v.textContent = '#stage.sp-vc{background:#FCF8EF!important}'
    + '.vc,.vc .big,.vc .zh{font-family:var(--zh)!important}.vc-py,.vc .py,.vc-mean .tr,.vc-pos{font-family:"Times New Roman",var(--zh)!important}'
    + '.vc{flex:1;display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:40px;align-items:center;min-height:0;padding:0 10px;overflow:hidden}.vc.noimg{grid-template-columns:minmax(0,820px);justify-content:center}'
    + '.vc-l{display:flex;flex-direction:column;gap:14px;min-width:0}'
    + '.vc-head{position:relative;display:flex;align-items:center;justify-content:center;padding:0 0 4px;align-self:stretch}.vc-head>.vc-ic{position:absolute;left:8px;top:50%;transform:translateY(-50%)}.vc-wd{text-align:center}.vc-wbox{position:relative;display:inline-block}.vc-wbox>.vc-pos{position:absolute;left:100%;top:auto;bottom:-6px;transform:none;margin-left:14px;white-space:nowrap;font-size:28px!important;padding:8px 20px!important}'/* VCPOSLOW_V1993 Quinn：詞類放大，放在生詞右邊、靠近拼音那一側 *//* VCMID_V1990 Quinn：生詞放中間、大一點，詞類改到生詞右上角 */
    + '.vc-ic{font-size:46px;line-height:1}'
    + '.vc-w{font-size:96px!important;line-height:1.05!important;color:#4A3427!important;font-weight:700}.vc-pyl{display:flex;align-items:center;gap:14px;margin-top:2px;flex-wrap:wrap}.vc-pos{display:inline-block;font-size:22px;font-weight:700;line-height:1;padding:7px 14px;border-radius:999px;color:#fff;letter-spacing:.02em;box-shadow:0 2px 0 rgba(0,0,0,.08)}.vc-pos.p-v{background:#E2574C}.vc-pos.p-n{background:#3B8BD4}.vc-pos.p-vs{background:#E8962E}.vc-pos.p-adv{background:#8A6BC8}.vc-pos.p-o{background:#4FA36A}'
    + '.vc-py{font-size:32px!important;color:#4A3427!important;font-style:normal!important;margin-top:2px}'
    + '.vc-box{display:flex;align-items:center;gap:20px;border-radius:16px;padding:12px 22px;font-size:26px;line-height:1.5;color:#3B2F28}'
    + '.vc-i{font-size:36px;line-height:1;flex:none}'
    + '.vc-mean{background:#FBE49A;box-shadow:0 4px 0 rgba(200,160,60,.18)}.vc-mean .tr{font-size:26px!important;color:#3B2F28!important}'
    + '.vc-ex{background:#E3F0FB;border:2.5px dashed #9CC2E4}.vc-exl{display:flex;flex-direction:column;gap:6px}.vc-e .zh{font-size:26px;line-height:1.5}.vc-e .py{font-size:16px;color:#6B7C93}'
    + '.vc-hl{font-style:normal;color:#D2453A;font-weight:700}'
    + '.vc-r{display:flex;align-items:center;justify-content:center;min-width:0;max-height:100%;overflow:hidden}.vc-r img{max-width:100%;max-height:100%;width:100%;aspect-ratio:1/1;object-fit:contain;border-radius:22px;mix-blend-mode:multiply;cursor:zoom-in}'
    + '.vc-r.two{gap:14px}.vc-r.two img{width:50%}.vc-e .zh{line-height:1.45}/*VCMEANSM_V2001*/.vc-mean{padding:6px 18px!important;gap:12px!important}.vc-mean .tr{font-size:20px!important}.vc-mean .vc-i{font-size:24px!important}/*VCMEANPILL_V2002*/.vc-ic{display:none!important}.vc-mean{align-self:flex-start!important;width:auto!important;max-width:100%;padding:4px 16px 4px 10px!important;gap:8px!important;border-radius:12px!important;box-shadow:none!important}.vc-mean .vc-i{font-size:20px!important}/*ENTNR_V2007 英文、拼音一律 Times New Roman*//*VCMEANCTR_V2010*/.vc-mean{align-self:center!important}/*VCNOPEN_V2012*/.vc-ex>.vc-i{display:none!important}.vc-ex{padding-left:26px!important}/*VCFIT_V1997*/.vc{grid-template-rows:minmax(0,1fr)}.vc>.vc-r{height:100%;max-height:100%;align-self:stretch}'
    + '#stage.tzoom.sp-vc{overflow-y:auto!important}#stage.tzoom.sp-vc .vc{overflow:visible!important;align-items:start!important}'/* VCZOOM_V2096 Quinn：「放大後，下面第2句沒辦法捲下去看」——生詞卡放大時，整頁可以往下捲 */
    + '@media (max-width:1100px){.vc-w{font-size:72px!important}.vc-box{font-size:22px}.vc-e .zh,.vc-mean .tr{font-size:22px!important}.vc-ic{font-size:38px}}';
    document.head.appendChild(v); }
  { const c = document.createElement('style'); c.textContent = '#stage.sp-wimg{display:grid!important;grid-template-columns:minmax(260px,42%) minmax(0,1fr);grid-template-rows:auto 1fr auto 1fr;column-gap:56px;align-items:center}'
    + '#stage.sp-wimg>.tag{grid-column:1/-1;grid-row:1;align-self:start}'
    + '#stage.sp-wimg>.spimg{grid-column:1;grid-row:2/5;justify-self:end;align-self:center;width:min(100%,400px)!important;height:auto!important;max-height:100%;aspect-ratio:1/1;object-fit:contain;mix-blend-mode:multiply;filter:brightness(1.04) contrast(1.04);background:none!important;border-radius:20px;margin:0!important}'
    + '#stage.sp-wimg>.spimgs{display:flex!important;gap:14px;width:min(100%,520px)!important;aspect-ratio:auto}#stage.sp-wimg>.spimgs img{flex:1;min-width:0;width:auto;height:auto;aspect-ratio:1/1;object-fit:contain;mix-blend-mode:multiply;filter:brightness(1.04) contrast(1.04);background:none}'
    + '#stage.sp-wimg>.center.pop{grid-column:2;grid-row:2;align-self:end;align-items:flex-start!important;text-align:left!important;justify-content:flex-end!important;flex:none!important;gap:4px}'
    + '#stage.sp-wimg>.center.pop .big{font-size:96px!important;line-height:1.15!important}#stage.sp-wimg>.center.pop .wmeta{justify-content:flex-start}'
    + '#stage.sp-wimg>.wexc{grid-column:2;grid-row:3;align-self:start;height:auto!important;max-height:none!important;overflow:visible!important;border-top:0!important;margin-top:22px!important;padding:18px 0 0!important;text-align:left!important;max-width:720px;border-top:2px solid #E6EDF7!important}'
    + '#stage.sp-wimg>.wexc>.tag{justify-content:flex-start!important}#stage.sp-wimg>.wexc .wexs{display:flex}#stage.sp-wimg>.wexc .wexs li .zh{font-size:30px;line-height:1.6}'
    + '#stage.sp-wimg>.spimgs{height:auto!important;background:none!important}.spimgs img{width:190px;height:190px;object-fit:contain;border-radius:16px;background:#fff}.sp-hasimg>.spimg,.spimgs img{cursor:zoom-in}'; document.head.appendChild(c); }

  /* ══ 1. 記住上到哪一頁 ══ */
  let restoredFor = null;
  const posKey = () => 'slides-pos:' + ((LESSON && LESSON.id) || '') + ':' + cls();
  function restore(){
    try {
      if (!LESSON || !LESSON.id || LESSON.id === 'sample' || restoredFor === LESSON.id) return;
      restoredFor = LESSON.id;
      if (step !== 0) return;
      const p = JSON.parse(LS.get(posKey()) || 'null');
      if (!p || !(p.s > 0) || !STEPS[p.s]) return;
      step = p.s; wi = Number(p.w) || 0;
      setTimeout(() => toast('從上次的第 ' + (p.s + 1) + ' 頁「' + (STEPS[p.s].name || '') + '」繼續', {t:'從頭開始', f(){ step = 0; wi = 0; render(); }}), 300);
    } catch(e){}
  }
  function savePos(){ try { if (LESSON && LESSON.id && LESSON.id !== 'sample' && restoredFor === LESSON.id) LS.set(posKey(), JSON.stringify({s:step, w:wi, t:Date.now()})); } catch(e){} }

  /* 接到 render 上 */
  if (typeof render === 'function'){
    const _r = render;
    render = function(){ restore(); const out = _r.apply(this, arguments); try { addPic(); } catch(e){} savePos(); return out; };
  }

  /* ══ 2. 抽籤點名＋計時器 ══ */
  const pan = document.createElement('div'); pan.className = 'sp-pan'; pan.hidden = true; document.body.appendChild(pan);
  let tab = 'pick', names = [], picked = [], pickedCls = null, rolling = false, useNum = false, numN = 10;
  async function loadNames(){
    const c = cls(); if (c === pickedCls && names.length) return; pickedCls = c; names = []; picked = [];
    if (!c || !me()) return;
    try { const sn = await fdb().collection('students').get();
      sn.forEach(d => { const x = d.data(); if (!x || x.deleted_at || x.is_test) return; if (['ended','paused'].indexOf(x.enroll_status || 'active') >= 0) return;
        if ((x.groups || []).indexOf(c) >= 0 && String(x.name || '').trim()) names.push(String(x.name).trim()); });
      names.sort((a, b) => a.localeCompare(b, 'zh-Hant')); } catch(e){}
  }
  /* SPLESS_V1965 Quinn：「廢話太多」——抽籤面板拿掉說明字 */
  /* ABSENT_V1962 Quinn：「如果當天有一位沒來，怎麼辦？」——點名字就標成「今天沒來」，抽籤會跳過他（只記今天） */
  const abKey = () => 'slides-absent:' + (pickedCls || '') + ':' + new Date().toISOString().slice(0, 10);
  let absent = [];
  const abLoad = () => { try { absent = JSON.parse(LS.get(abKey()) || '[]') || []; } catch(e){ absent = []; } };
  const abSave = () => LS.set(abKey(), JSON.stringify(absent));
  function allNames(){ if (useNum || !names.length){ return Array.from({length: numN}, (_, i) => (i + 1) + ' 號'); } return names; }
  function pool(){ return allNames().filter(n => absent.indexOf(n) < 0); }
  function paint(){
    abLoad(); const P = pool(), A = allNames(), left = P.filter(n => picked.indexOf(n) < 0);
    pan.innerHTML = '<div class="sp-head"><div class="sp-tabs"><button type="button" data-t="pick" aria-pressed="' + (tab === 'pick') + '">🎲 抽籤點名</button><button type="button" data-t="time" aria-pressed="' + (tab === 'time') + '">⏳ 沙漏計時</button></div><button class="sp-x" type="button" data-x aria-label="關閉">×</button></div>'
      + (tab === 'pick'
        ? '<div class="sp-name" id="spName">' + (picked.length ? E(picked[picked.length - 1]) : '？') + '</div>' + (picked.length ? ansOf(picked[picked.length - 1]) : '')
          + '<div class="sp-row"><button type="button" class="sp-go" data-pick>抽一位</button><button type="button" data-reset title="全部重來" aria-label="全部重來">↺</button></div>'
          + '<div class="sp-small">' + (names.length && !useNum ? ('剩 ' + left.length + ' / ' + P.length) : ('1 – <input id="spN" type="number" min="2" max="60" value="' + numN + '" style="width:56px;font:inherit;text-align:center"> 號' + (cls() ? '' : ''))) + '</div>'
          + (names.length ? '<div class="sp-small"><label><input type="checkbox" id="spUseNum"' + (useNum ? ' checked' : '') + '> 用號碼</label></div>' : '')
          + '<div class="sp-left">' + A.map(n => '<button type="button" data-ab="' + E(n) + '" class="' + (absent.indexOf(n) >= 0 ? 'ab' : picked.indexOf(n) >= 0 ? 'done' : '') + '" title="點一下標成今天沒來／回來了">' + E(n) + '</button>').join('') + '</div>'
        : '<div class="sp-tm">' + hgSvg(1, false) + '<div class="sp-pre">' + [[30,'30秒'],[60,'1分'],[120,'2分'],[180,'3分'],[300,'5分']].map(x => '<button type="button" data-sec="' + x[0] + '" aria-pressed="' + (tSec === x[0]) + '">' + x[1] + '</button>').join('') + '</div>'
          + '<div class="sp-step"><button type="button" data-dn aria-label="少一點">−</button><b>' + fmt(tSec) + '</b><button type="button" data-up aria-label="多一點">＋</button></div>'
          + '<button type="button" class="sp-start" data-go>⏳ 開始倒數</button></div>');
    pan.querySelector('[data-x]').onclick = () => { pan.hidden = true; };
    pan.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; paint(); });
    const pk = pan.querySelector('[data-pick]'); if (pk) pk.onclick = roll;
    pan.querySelectorAll('[data-ab]').forEach(x => x.onclick = () => { const n = x.dataset.ab, i = absent.indexOf(n); if (i >= 0) absent.splice(i, 1); else { absent.push(n); const j = picked.indexOf(n); if (j >= 0) picked.splice(j, 1); } abSave(); paint(); });
    const rs = pan.querySelector('[data-reset]'); if (rs) rs.onclick = () => { picked = []; paint(); };
    const n = pan.querySelector('#spN'); if (n) n.onchange = () => { numN = Math.max(2, Math.min(60, Number(n.value) || 10)); picked = []; paint(); };
    const u = pan.querySelector('#spUseNum'); if (u) u.onchange = () => { useNum = u.checked; picked = []; paint(); };
    pan.querySelectorAll('[data-sec]').forEach(x => x.onclick = () => { tSec = Number(x.dataset.sec); paint(); });
    const dn = pan.querySelector('[data-dn]'); if (dn) dn.onclick = () => { tSec = Math.max(10, tSec - (tSec > 60 ? 30 : 10)); paint(); };
    const up = pan.querySelector('[data-up]'); if (up) up.onclick = () => { tSec = Math.min(3600, tSec + (tSec >= 60 ? 30 : 10)); paint(); };
    const go = pan.querySelector('[data-go]'); if (go) go.onclick = () => startClock(tSec);
  }
  /* PICKANS_V1967 抽到誰，就把他這一題送出的答案放在名字下面 */
  function ansOf(nm){ try { if (typeof LIVE === 'undefined' || !LIVE.ans || !LIVE.ans.length || typeof liveCur !== 'function') return ''; const c = liveCur(); if (!c) return '';
      const d = LIVE.ans.filter(x => x.q === c.key && String(x.name || '').trim() === String(nm).trim()).sort((a, b) => (b.t || 0) - (a.t || 0))[0];
      if (!d) return '<div class="sp-ans none">還沒送出答案</div>';
      const a = d.a || {}, ks = Object.keys(a).sort((x, y) => x - y), R = c.kind === 'dict' ? (LIVE.right || []) : null, nz = x => String(x || '').replace(/\s+/g, '');
      return '<div class="sp-ans">' + ks.map(k => { const v = String(a[k] || '').trim(); const ok = R ? (v && nz(v) === nz(R[k])) : null;
        return '<span class="' + (ok === true ? 'ok' : ok === false ? 'bad' : '') + '">' + (ks.length > 1 ? '<i>' + (+k + 1) + '</i>' : '') + E(v || '—') + '</span>'; }).join('') + '</div>';
    } catch(e){ return ''; } }
  function roll(){
    if (rolling) return; const P = pool(); let left = P.filter(n => picked.indexOf(n) < 0);
    if (!left.length){ picked = []; left = P.slice(); }
    rolling = true; const box = Q('#spName'); let i = 0; const end = left[Math.floor(Math.random() * left.length)];
    const iv = setInterval(() => { if (box) box.textContent = left[Math.floor(Math.random() * left.length)]; i++;
      if (i > 16){ clearInterval(iv); picked.push(end); rolling = false; beep(880, .12); paint(); } }, 70);
  }
  let AC = null;
  function beep(f, d){ try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f; o.connect(g); g.connect(AC.destination); g.gain.setValueAtTime(.25, AC.currentTime); g.gain.exponentialRampToValueAtTime(.001, AC.currentTime + d); o.start(); o.stop(AC.currentTime + d); } catch(e){} }
  /* HOURGLASS_V1960 沙漏：上面的沙跟著剩下的時間變少，下面的沙慢慢堆起來 */
  const fmt = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  let hgN = 0;
  function hgSvg(f, run){
    const id = 'hg' + (++hgN), up = 14 + (1 - f) * 62, dn = 146 - (1 - f) * 56;
    return '<svg class="hg" viewBox="0 0 100 160" aria-hidden="true"><defs>'
      + '<clipPath id="' + id + 'a"><path d="M18 14 H82 C82 44 56 58 52 78 H48 C44 58 18 44 18 14 Z"/></clipPath>'
      + '<clipPath id="' + id + 'b"><path d="M48 82 H52 C56 102 82 116 82 146 H18 C18 116 44 102 48 82 Z"/></clipPath></defs>'
      + '<rect x="8" y="4" width="84" height="10" rx="5" fill="#1E4C86"/><rect x="8" y="146" width="84" height="10" rx="5" fill="#1E4C86"/>'
      + '<path d="M18 14 H82 C82 44 56 58 52 80 C56 102 82 116 82 146 H18 C18 116 44 102 48 80 C44 58 18 44 18 14 Z" fill="#EAF3FF" stroke="#9CC0EA" stroke-width="3"/>'
      + '<rect x="0" y="' + up.toFixed(1) + '" width="100" height="' + Math.max(0, 78 - up).toFixed(1) + '" fill="#5B8FD6" clip-path="url(#' + id + 'a)"/>'
      + '<rect x="0" y="' + dn.toFixed(1) + '" width="100" height="' + (146 - dn).toFixed(1) + '" fill="#5B8FD6" clip-path="url(#' + id + 'b)"/>'
      + (run && f > 0 ? '<line class="stream" x1="50" y1="78" x2="50" y2="' + dn.toFixed(1) + '" stroke="#5B8FD6" stroke-width="3" stroke-linecap="round"/>' : '')
      + '<path d="M26 20 C28 36 36 46 44 56" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/></svg>';
  }
  const clock = document.createElement('div'); clock.id = 'spClock'; clock.hidden = true; document.body.appendChild(clock);
  let cEnd = 0, cLeft = 0, cIv = null, cPaused = false, cTot = 60, tSec = 60;
  /* ICONBTN_V1961 Quinn：「字也太多了，icon 就好了」 */
  const sv = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  const IC = { pause: sv('<path d="M9 5v14M15 5v14"/>'), play: sv('<path d="M7 5l12 7-12 7z" fill="currentColor"/>'), again: sv('<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>'),
    grow: sv('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'), shrink: sv('<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>'), x: sv('<path d="M6 6l12 12M18 6L6 18"/>') };
  const ib = (c, t, ic) => '<button type="button" data-c="' + c + '" title="' + t + '" aria-label="' + t + '">' + ic + '</button>';
  function tick(){ const s = cPaused ? cLeft : Math.max(0, Math.ceil((cEnd - Date.now()) / 1000)), f = cTot ? s / cTot : 0, done = !s && !cPaused;
    clock.innerHTML = hgSvg(f, !cPaused && s > 0) + '<div class="t">' + (done ? '時間到！' : fmt(s)) + '</div>'
      + '<div class="bs">' + (done ? ib('again', '再一次', IC.again) : ib('pause', cPaused ? '繼續' : '暫停', cPaused ? IC.play : IC.pause))
      + ib('big', clock.classList.contains('big') ? '縮小' : '放大', clock.classList.contains('big') ? IC.shrink : IC.grow) + ib('x', '關掉', IC.x) + '</div>';
    if (done){ clearInterval(cIv); cIv = null; if (!clock.classList.contains('end')){ clock.classList.add('end'); beep(660, .3); setTimeout(() => beep(880, .5), 350); setTimeout(() => beep(990, .6), 800); } } }
  /* DRAGCLK_V1961 Quinn：「能不能移動它」——按住沙漏（按鈕以外的地方）就能拖到任何位置，下次會記得放在哪裡 */
  function placeSaved(){ try { const p = JSON.parse(LS.get('slides-clock-pos') || 'null'); if (p && p.x != null){ const x = Math.min(Math.max(0, p.x), innerWidth - 80), y = Math.min(Math.max(0, p.y), innerHeight - 80); Object.assign(clock.style, {left: x + 'px', top: y + 'px', right: 'auto', transform: 'none'}); } } catch(e){} }
  /* CLKSIZE_V1982 Quinn：「能不能把它縮小放大」——拉右下角的小角就能放大縮小（50%～250%），滑鼠滾輪也可以；會記住大小 */
  const ckSet = v => { v = Math.max(.5, Math.min(2.5, +v || 1)); clock.style.setProperty('--ck', v.toFixed(2)); return v; };
  let ckV = ckSet(LS.get('slides-clock-scale') || 1), rz = null;
  clock.addEventListener('pointerdown', e => { if (clock.classList.contains('big') || e.target.closest('[data-c]')) return; const r = clock.getBoundingClientRect();
    if (e.clientX < r.right - 28 || e.clientY < r.bottom - 28) return; e.preventDefault(); e.stopImmediatePropagation(); rz = {x: e.clientX, y: e.clientY, v: ckV, w: r.width};
    Object.assign(clock.style, {left: r.left + 'px', top: r.top + 'px', right: 'auto', transform: 'none'}); try { clock.setPointerCapture(e.pointerId); } catch(err){} }, true);
  clock.addEventListener('pointermove', e => { if (!rz) return; e.stopImmediatePropagation(); const d = ((e.clientX - rz.x) + (e.clientY - rz.y)) / 2; ckV = ckSet(rz.v * (1 + d / Math.max(120, rz.w))); }, true);
  const rzEnd = e => { if (!rz) return; rz = null; LS.set('slides-clock-scale', String(ckV)); };
  clock.addEventListener('pointerup', rzEnd, true); clock.addEventListener('pointercancel', rzEnd, true);
  clock.addEventListener('wheel', e => { if (clock.classList.contains('big')) return; e.preventDefault(); ckV = ckSet(ckV * (e.deltaY < 0 ? 1.08 : 1 / 1.08)); LS.set('slides-clock-scale', String(ckV)); }, {passive: false});
  clock.addEventListener('pointermove', e => { if (rz || drag || clock.classList.contains('big')) return; const r = clock.getBoundingClientRect(); clock.style.cursor = (e.clientX > r.right - 28 && e.clientY > r.bottom - 28) ? 'nwse-resize' : ''; });
  let drag = null;
  clock.addEventListener('pointerdown', e => { if (e.target.closest('[data-c]')) return; const r = clock.getBoundingClientRect(); drag = {dx: e.clientX - r.left, dy: e.clientY - r.top, id: e.pointerId}; try { clock.setPointerCapture(e.pointerId); } catch(err){} Object.assign(clock.style, {left: r.left + 'px', top: r.top + 'px', right: 'auto', transform: 'none'}); clock.style.cursor = 'grabbing'; e.preventDefault(); });
  clock.addEventListener('pointermove', e => { if (!drag) return; const r = clock.getBoundingClientRect(); const x = Math.min(Math.max(0, e.clientX - drag.dx), innerWidth - r.width), y = Math.min(Math.max(0, e.clientY - drag.dy), innerHeight - r.height); clock.style.left = x + 'px'; clock.style.top = y + 'px'; });
  const dragEnd = () => { if (!drag) return; drag = null; clock.style.cursor = ''; if (!clock.classList.contains('big')){ const r = clock.getBoundingClientRect(); LS.set('slides-clock-pos', JSON.stringify({x: Math.round(r.left), y: Math.round(r.top)})); } };
  clock.addEventListener('pointerup', dragEnd); clock.addEventListener('pointercancel', dragEnd);
  function startClock(sec){ if (clock.hidden && !clock.classList.contains('big')) placeSaved(); pan.hidden = true; clock.classList.remove('end'); cPaused = false; cTot = sec; cEnd = Date.now() + sec * 1000; clock.hidden = false; clearInterval(cIv); cIv = setInterval(tick, 200); tick(); }
  clock.onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; const c = b.dataset.c;
    if (c === 'x'){ clearInterval(cIv); cIv = null; clock.hidden = true; clock.classList.remove('big'); return; }
    if (c === 'big'){ clock.classList.toggle('big'); clock.style.left = clock.style.top = clock.style.right = clock.style.transform = ''; if (!clock.classList.contains('big')) placeSaved(); tick(); return; }
    if (c === 'again'){ startClock(cTot); return; }
    if (c === 'pause'){ if (cPaused){ cPaused = false; cEnd = Date.now() + cLeft * 1000; cIv = setInterval(tick, 200); } else { cPaused = true; cLeft = Math.max(0, Math.ceil((cEnd - Date.now()) / 1000)); clearInterval(cIv); cIv = null; } tick(); } };

  /* ══ 6. 列印講義 ══ */
  function handout(){
    const L = LESSON || {}; const rows = k => (L[k] || []).filter(r => r && r[0] && r[6] !== 'ex');
    const wt = (list, cap) => list.length ? '<h2>' + cap + '</h2><table class="w"><thead><tr><th>#</th><th>生詞</th><th>拼音</th><th>詞性</th><th>意思</th><th>例句</th></tr></thead><tbody>'
      + list.map((r, i) => '<tr><td>' + (i + 1) + '</td><td class="h">' + E(r[0]) + '</td><td>' + E(r[1]) + '</td><td>' + E(r[2]) + '</td><td>' + E(r[3]) + '</td><td class="ex">' + E(r[4]) + (r[5] ? '<div class="py">' + E(r[5]) + '</div>' : '') + '</td></tr>').join('') + '</tbody></table>' : '';
    const nm = d => { try { return nameOf(d); } catch(e){ return d[1] || ''; } };
    const dlg = (list, cap) => (list || []).length ? '<h2>' + cap + '</h2><div class="dl">' + list.map(d => d[0] === 'S' ? '<p class="sc">（' + E(d[2]) + '）</p>' : '<p><b>' + E(nm(d) || d[0]) + '：</b>' + E(d[2]) + (d[3] ? '<br><span class="py">' + E(d[3]) + '</span>' : '') + '</p>').join('') + '</div>' : '';
    const rd = L.read && (L.read.paras || []).length ? '<h2>' + E(L.read.title || '短文') + '</h2><div class="dl">' + L.read.paras.map(p => '<p>' + E(p[0]) + (p[1] ? '<br><span class="py">' + E(p[1]) + '</span>' : '') + '</p>').join('') + '</div>' : '';
    const has2 = rows('words2').length;
    const html = '<!doctype html><html><head><meta charset="utf-8"><title>' + E(L.name || '講義') + '</title><style>'
      + '@page{size:A4;margin:14mm}body{font-family:"Times New Roman","DFKai-SB","BiauKai","標楷體","KaiTi",sans-serif;color:#1F2A44;margin:0}h1{font-size:22pt;margin:0 0 2mm;color:#1E4C86}.sub{color:#5E6B86;margin-bottom:6mm}'
      + 'h2{font-size:14pt;color:#1E4C86;border-left:5px solid #8FB8E8;padding-left:8px;margin:7mm 0 3mm}table.w{width:100%;border-collapse:collapse;font-size:10.5pt}th,td{border:1px solid #C9D6E8;padding:4px 6px;vertical-align:top;text-align:left}th{background:#EEF4FB}'
      + 'td.h{font-size:14pt;font-weight:700;white-space:nowrap}td.ex{font-size:10pt}.py{color:#5E6B86;font-size:9.5pt}.dl p{margin:0 0 3mm;font-size:12pt;line-height:1.6}.dl .sc{color:#5E6B86;font-style:italic}tr{page-break-inside:avoid}'
      + '.bar{position:fixed;top:0;left:0;right:0;background:#1E4C86;color:#fff;padding:8px 14px;font-size:14px;display:flex;gap:12px;align-items:center}.bar button{font:inherit;padding:4px 12px;border-radius:8px;border:0;cursor:pointer}@media print{.bar{display:none}body{margin:0}}@media screen{body{padding:56px 24px 24px;max-width:900px;margin:0 auto}}'
      + '</style></head><body><div class="bar">要存成 PDF：按「列印」，目的地選「另存為 PDF」<button onclick="print()">🖨 列印／存 PDF</button></div>'
      + '<h1>' + E(L.name || '') + '</h1><div class="sub">' + E(L.book || '') + (L.textTitle ? '・' + E(L.textTitle) : '') + '</div>'
      + wt(rows('words'), has2 ? '對話生詞' : '生詞') + dlg(L.dialog, L.textTitle || '對話') + (L.dialog2 && L.dialog2.length ? dlg(L.dialog2, L.textTitle2 || '對話二') : '')
      + wt(rows('words2'), '短文生詞') + rd + '</body></html>';
    const w = window.open('', '_blank'); if (!w){ toast('瀏覽器擋住了新視窗，請允許彈出視窗'); return; }
    w.document.write(html); w.document.close();
  }

  /* ══ 5. 一鍵出課後作業 ══ */
  async function homework(){
    if (!me()){ toast('要先登入老師帳號'); return; }
    const L = LESSON || {}; const src = String(L.src || '').trim();
    if (!src){ toast('這一課不是從教材匯入的，沒辦法自動出作業'); return; }
    const db = fdb(); let srcDoc = null, studs = [];
    try { const [a, b] = await Promise.all([db.collection('lessons').doc(src).get(), db.collection('students').get()]);
      srcDoc = a.exists ? Object.assign({id:a.id}, a.data()) : null; b.forEach(d => studs.push(Object.assign({id:d.id}, d.data()))); }
    catch(e){ toast('讀不到資料：' + ((e && e.message) || e)); return; }
    if (!srcDoc){ toast('找不到這一課的原始教材'); return; }
    const groups = [...new Set(studs.filter(s => !s.deleted_at).flatMap(s => s.groups || []))].filter(Boolean).sort((a, b) => a.localeCompare(b, 'zh-Hant', {numeric:true}));
    const words = [...(L.words || []), ...(L.words2 || [])].filter(r => r && r[0] && !r[6]).map(r => String(r[0]).split(/[／/]/)[0].trim());
    const w1 = (L.words || []).filter(r => r && r[0] && !r[6]).map(r => String(r[0]).split(/[／/]/)[0].trim());
    const han = s => [...s].filter(c => /[\u3400-\u9FFF\uF900-\uFAFF]/.test(c));
    const uniq = a => [...new Set(a)];
    const c0 = cls() && groups.indexOf(cls()) >= 0 ? cls() : (groups[0] || '');
    /* QZSLIDE_V1964 Quinn：「1 跟 2 都可以，我要兩種」——這裡多一種「聽寫小考」，跟後台「課堂活動 → 隨堂小考」是同一種東西 */
    const hasAud = (srcDoc.dialogues || []).some(d => Array.isArray(d && d.vocab_segments) && d.vocab_segments.length);
    const W = document.createElement('div'); W.className = 'sp-dlg'; document.body.appendChild(W);
    const close = () => W.remove();
    W.classList.add('hw'); W.innerHTML = '<div><div class="hwh"><h3>出課後作業</h3><button type="button" class="hwx" data-c aria-label="關閉">×</button></div><div class="hwsub">' + E(L.name || '') + '・用這一課的生詞出作業，之後加入這班的同學也會拿到</div>'
      + '<div class="hwsec">發給哪一班</div><div class="hwcls" id="spClsChips">' + groups.map(g => '<button type="button" data-g="' + E(g) + '" aria-pressed="' + (g === c0) + '">' + E(g) + ' 班</button>').join('') + '</div><select id="spCls" hidden>' + groups.map(g => '<option value="' + E(g) + '"' + (g === c0 ? ' selected' : '') + '>' + E(g) + '</option>').join('') + '</select>'
      + '<div id="spWarn"></div>'
      + '<div class="hwsec">要出哪些作業</div>'
      + '<label class="opt"><input type="checkbox" id="spGt" checked><span class="oi">🃏</span><span class="ot"><b>翻牌配對</b><small>字和拼音配對，玩完一輪就算完成</small></span><span class="oc"></span></label>'
      + '<label class="opt"><input type="checkbox" id="spWt"><span class="oi">✍️</span><span class="ot"><b>寫字作業</b><small>照筆順寫這一課的字</small></span><span class="oc"></span></label>'
      + '<div id="spWtBox" class="osub" hidden><label class="f">要寫的字（可以刪掉不要的）<textarea id="spChars" rows="3">' + E(uniq(han(w1.join(''))).join('')) + '</textarea></label><label class="f">每個字寫幾次<select id="spTimes">' + [1,2,3,4,5].map(n => '<option' + (n === 3 ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></label></div>'
      + '<label class="opt"><input type="checkbox" id="spQz"><span class="oi">📝</span><span class="ot"><b>聽寫小考</b><small>學生用自己的帳號作答，成績留在平台</small></span><span class="oc"></span></label>'
      + '<div id="spQzBox" class="osub" hidden><label class="f">考法<select id="spQzMode">' + [['pinyin','看拼音寫字'],['mean','看意思寫字'],['cloze','看例句填生詞'],['dict','聽錄音寫生詞（這課要有生詞錄音）']].map(x => '<option value="' + x[0] + '"' + (x[0] === 'dict' && !hasAud ? ' disabled' : '') + '>' + x[1] + (x[0] === 'dict' && !hasAud ? '（這課還沒有錄音）' : '') + '</option>').join('') + '</select></label><label class="ck"><input type="checkbox" id="spQzHand"> 用手寫作答（iPad、手機用手指寫）</label></div>'
      + '<div class="hwsec">截止日期 <small>可以不填</small></div><input type="date" id="spDue" class="hwdue">'
      + '<div class="bt"><button type="button" class="hwcancel" data-c>取消</button><button type="button" class="hwok" data-ok>發出去</button></div></div>';
    W.querySelector('#spClsChips').addEventListener('click', ev => { const b = ev.target.closest('[data-g]'); if (!b) return; W.querySelectorAll('#spClsChips [data-g]').forEach(x => x.setAttribute('aria-pressed', x === b)); const sel = W.querySelector('#spCls'); sel.value = b.dataset.g; sel.dispatchEvent(new Event('change')); });
    const members = g => studs.filter(s => !s.deleted_at && !s.is_test && (s.groups || []).indexOf(g) >= 0);
    const warn = () => { const g = Q('#spCls').value; const m = members(g); const ru = srcDoc.read_uids || [];
      const miss = m.filter(s => (s.enroll_status || 'active') === 'active' && s.uid && ru.indexOf(s.uid) < 0);
      Q('#spWarn').innerHTML = !g ? '<div class="warn">還沒有任何團班</div>'
        : miss.length ? '<div class="warn">⚠️ 這一課的課文還沒發給 ' + E(g) + ' 班的 ' + miss.map(s => E(s.name)).join('、') + '。翻牌配對要用課文的生詞，請先到後台把這一課發佈給這個班，不然他們打不開。</div>'
        : '<div class="ok">✓ ' + E(g) + ' 班 ' + m.filter(s => (s.enroll_status || 'active') === 'active').length + ' 位同學都看得到這一課</div>'; };
    Q('#spCls').onchange = warn; warn();
    Q('#spWt').onchange = () => { Q('#spWtBox').hidden = !Q('#spWt').checked; };
    Q('#spQz').onchange = () => { Q('#spQzBox').hidden = !Q('#spQz').checked; };
    W.querySelectorAll('[data-c]').forEach(b => b.onclick = close); W.addEventListener('click', ev => { if (ev.target === W) close(); });
    W.querySelector('[data-ok]').onclick = async () => {
      const g = Q('#spCls').value; if (!g) return toast('請選一個班');
      const doGt = Q('#spGt').checked, doWt = Q('#spWt').checked, doQz = Q('#spQz').checked; if (!doGt && !doWt && !doQz) return toast('請至少勾一種作業');
      const chars = uniq(han(Q('#spChars').value)); if (doWt && !chars.length) return toast('寫字作業至少要有一個字');
      if (doGt && words.length < 6) return toast('這一課的生詞不到 6 個，排不成一盤翻牌');
      const m = members(g); const ids = m.filter(s => (s.enroll_status || 'active') === 'active').map(s => s.id);
      const ru = [...new Set(m.map(s => String(s.uid || '').trim()).filter(Boolean))].sort();
      const due = Q('#spDue').value || '', now = new Date().toISOString(), book = srcDoc.textbook || L.book || '';
      const nm = srcDoc.title || L.name || '';
      const btn = W.querySelector('[data-ok]'); btn.disabled = true; btn.textContent = '發送中…';
      try {
        const base = {book, lids:[src], due_date:due, assigned_ids:ids, assigned_groups:[g], read_uids:ru, created_at:now, from:'slides'};
        if (doGt) await db.collection('lessons').add(Object.assign({kind:'gametask', game:'flip', title:'翻牌配對・' + nm}, base));
        if (doQz){ const md = Q('#spQzMode').value; const mn = {pinyin:'看拼音寫字', mean:'看意思寫字', cloze:'看例句填生詞', dict:'聽寫生詞'}[md] || '';
          await db.collection('lessons').add({kind:'quiz', title:'聽寫・' + nm + '（' + mn + '）', source_lesson:src, mode:md, quiz_items:'', quiz_audio:[], quiz_live:'', handwrite:Q('#spQzHand').checked, assigned_ids:ids, assigned_groups:[g], due_date:due || null, created_at:now, from:'slides'}); }
        if (doWt) await db.collection('lessons').add(Object.assign({kind:'writetask', title:'寫字・' + nm, chars:chars.join(''), times:Number(Q('#spTimes').value) || 3}, base));
        close(); toast('已發給 ' + g + ' 班' + (due ? '，截止 ' + due : ''));
      } catch(e){ btn.disabled = false; btn.textContent = '發出去'; toast('發不出去：' + ((e && e.message) || e)); }
    };
  }

  /* ══ TEXTTOOL_V1971 Quinn：「打字的那個不是這樣，而是類似在 GoodNotes 你要新增文字進去的那種」
     按「Aa」進入打字模式（再按一次或 Esc 離開）→ 在投影片上點哪裡，游標就出現在哪裡，直接打字；
     字是透明底、沒有框，點到字才會出現虛線框和小工具列（拖、字大小、顏色、常用句、刪除）。
     每一頁的字會記住，換頁收起來、回來還在；空的框自動刪掉。 ══ */
  const tbCss = document.createElement('style');
  tbCss.textContent = '.sp-txl{position:fixed;inset:0;z-index:66;cursor:text;background:transparent}'
    + '.sp-tx{position:fixed;z-index:67;padding:8px 10px;border:2px dashed transparent;border-radius:8px;cursor:move;touch-action:none}.sp-tx:not(.on) textarea{cursor:move}.sp-tx:hover{border-color:#D9E3F1}'
    + '.sp-tx.on{border-color:#8FB8E8}'
    + '.sp-tx textarea{display:block;border:0;outline:0;resize:none;overflow:hidden;background:transparent;padding:0;margin:0;font-family:"Times New Roman","DFKai-SB","標楷體",sans-serif;font-weight:500;line-height:1.35;white-space:pre;min-width:1ch;caret-color:#1E4C86}'
    + '.sp-txbar{position:fixed;z-index:68;display:flex;gap:2px;align-items:center;background:#fff;border:1px solid #D9E3F1;border-radius:12px;padding:3px;box-shadow:0 6px 18px rgba(20,50,100,.16);font:500 15px "Times New Roman",sans-serif}'
    + '.sp-txbar button{all:unset;cursor:pointer;min-width:30px;height:30px;border-radius:8px;display:grid;place-items:center;color:#1E4C86;font-size:17px;font-weight:700;padding:0 4px}'
    + '.sp-txbar button:hover{background:#EEF4FB}.sp-txbar .grip{cursor:move;color:#8A96AD;touch-action:none}'
    + '.sp-txbar .dot{width:18px;height:18px;min-width:18px;border-radius:50%;padding:0;margin:0 3px;box-shadow:0 0 0 2px #fff,0 0 0 3px #D9E3F1}.sp-txbar .dot.sel{box-shadow:0 0 0 2px #fff,0 0 0 4px #1E4C86}'
    + '.sp-txbar .sep{width:1px;height:20px;background:#D9E3F1;margin:0 3px}'
    + '#spTxt.on{background:#1E4C86!important;color:#fff!important;border-radius:10px}'
    + '.sp-tbm{position:fixed;z-index:69;background:#fff;border:1px solid #D9E3F1;border-radius:12px;box-shadow:0 10px 30px rgba(20,50,100,.18);max-height:320px;overflow:auto;min-width:260px;max-width:520px;padding:6px;font-family:"Times New Roman",sans-serif}'
    + '.sp-tbm div{display:flex;gap:4px}.sp-tbm button{all:unset;cursor:pointer;padding:8px 10px;border-radius:8px;color:#163a68;font-size:17px}.sp-tbm [data-use]{flex:1}.sp-tbm button:hover{background:#EEF4FB}.sp-tbm [data-del]{color:#9AA6BC}.sp-tbm p{margin:8px;color:#5E6B86;font-size:15px}';
  document.head.appendChild(tbCss);
  const TXC = ['#1E4C86', '#C23B3B', '#1F2A44', '#2F8F6B'];
  const tbList = () => { try { return JSON.parse(LS.get('slides-tb-saved') || '[]') || []; } catch(e){ return []; } };
  const tbSet = a => LS.set('slides-tb-saved', JSON.stringify(a));
  let txOn = false, txLayer = null, txBar = null, txCur = null, txMenu = null;
  const TXS = {};
  const pageKey = () => { try { return [step, typeof wi !== 'undefined' ? wi : '', typeof li !== 'undefined' ? li : '', typeof gi !== 'undefined' ? gi : '', typeof gp !== 'undefined' ? gp : '', typeof ri !== 'undefined' ? ri : '', typeof qi !== 'undefined' ? qi : ''].join('|'); } catch(e){ return ''; } };
  let txKey = null;
  const meas = document.createElement('span'); meas.style.cssText = 'position:fixed;left:-9999px;top:-9999px;white-space:pre;visibility:hidden;font-family:"Times New Roman",sans-serif;font-weight:500;line-height:1.35';
  document.body.appendChild(meas);
  function txFit(t){ const fz = parseFloat(t.style.fontSize) || 40; meas.style.fontSize = fz + 'px'; const lines = (t.value || ' ').split('\n');
    let w = 0; lines.forEach(l => { meas.textContent = l || ' '; w = Math.max(w, meas.getBoundingClientRect().width); });
    t.style.width = Math.ceil(w + fz * 0.6) + 'px'; t.style.height = Math.ceil(lines.length * fz * 1.35 + 4) + 'px'; }
  function txBarFor(box){ txCur = box; document.querySelectorAll('.sp-tx.on').forEach(x => { if (x !== box) x.classList.remove('on'); }); box.classList.add('on');
    if (!txBar){ txBar = document.createElement('div'); txBar.className = 'sp-txbar'; document.body.appendChild(txBar);
      txBar.addEventListener('mousedown', e => { if (!e.target.closest('.grip')) e.preventDefault(); });
      txBar.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !txCur) return; const t = txCur.querySelector('textarea'); let fz = parseFloat(t.style.fontSize) || 40;
        if (b.dataset.a === 'dn'){ fz = Math.max(18, fz - 6); t.style.fontSize = fz + 'px'; txFit(t); }
        if (b.dataset.a === 'up'){ fz = Math.min(140, fz + 6); t.style.fontSize = fz + 'px'; txFit(t); }
        if (b.dataset.c){ t.style.color = b.dataset.c; txBarPaint(); }
        if (b.dataset.a === 'del'){ const x = txCur; txHide(); x.remove(); return; }
        if (b.dataset.a === 'sv'){ const v = t.value.trim(); if (!v) return toast('先打字再存'); const a = tbList().filter(x => x !== v); a.unshift(v); tbSet(a.slice(0, 30)); toast('存成常用句了'); }
        if (b.dataset.a === 'ls') txList(t);
        txPlace(); t.focus(); });
      txBar.addEventListener('pointerdown', e => { if (!e.target.closest('.grip') || !txCur) return; e.preventDefault(); const box = txCur, r = box.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
        const mv = ev => { box.style.left = Math.max(0, Math.min(innerWidth - 40, ev.clientX - dx)) + 'px'; box.style.top = Math.max(0, Math.min(innerHeight - 30, ev.clientY - dy)) + 'px'; txPlace(); };
        const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); box.querySelector('textarea').focus(); };
        addEventListener('pointermove', mv); addEventListener('pointerup', up); }); }
    txBarPaint(); txBar.hidden = false; txPlace(); }
  function txBarPaint(){ if (!txBar || !txCur) return; const col = txCur.querySelector('textarea').style.color || TXC[0];
    txBar.innerHTML = '<button type="button" class="grip" title="按住拖曳" aria-label="拖曳">⋮⋮</button><span class="sep"></span><button type="button" class="sz" data-a="dn" title="字小一點" aria-label="字小一點"><span style="font-size:13px">A</span></button><button type="button" class="sz" data-a="up" title="字大一點" aria-label="字大一點"><span style="font-size:20px">A</span></button><span class="sep"></span>'
      + TXC.map(c => '<button type="button" class="dot' + (c.toLowerCase() === rgbHex(col) ? ' sel' : '') + '" data-c="' + c + '" style="background:' + c + '" aria-label="顏色"></button>').join('')
      + '<span class="sep"></span><button type="button" data-a="ls" title="常用句" aria-label="常用句"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 7h12M8 12h12M8 17h12"/><circle cx="4" cy="7" r=".6" fill="currentColor"/><circle cx="4" cy="12" r=".6" fill="currentColor"/><circle cx="4" cy="17" r=".6" fill="currentColor"/></svg></button><span class="sep"></span><button type="button" class="del" data-a="del" title="刪除" aria-label="刪除">×</button>'; }
  function rgbHex(c){ const m = String(c).match(/rgb\((\d+),\s*(\d+),\s*(\d+)/); return m ? '#' + [m[1], m[2], m[3]].map(x => (+x).toString(16).padStart(2, '0')).join('').toLowerCase() : String(c).toLowerCase(); }
  function txPlace(){ if (!txBar || !txCur || txBar.hidden) return; const r = txCur.getBoundingClientRect(), h = txBar.offsetHeight || 38;
    txBar.style.left = Math.max(6, Math.min(innerWidth - txBar.offsetWidth - 6, r.left)) + 'px'; txBar.style.top = (r.top - h - 8 > 4 ? r.top - h - 8 : r.bottom + 8) + 'px'; }
  function txHide(){ if (txBar) txBar.hidden = true; if (txMenu){ txMenu.remove(); txMenu = null; } document.querySelectorAll('.sp-tx.on').forEach(x => x.classList.remove('on')); txCur = null; }
  function txList(t){ if (txMenu){ txMenu.remove(); txMenu = null; return; } const a = tbList(); const m = txMenu = document.createElement('div'); m.className = 'sp-tbm';
    m.innerHTML = a.length ? a.map((x, i) => '<div><button type="button" data-use="' + i + '">' + E(x) + '</button><button type="button" data-del="' + i + '" aria-label="刪除">×</button></div>').join('') : '<p>還沒有常用句。打好字按 ☆ 就會存在這裡。</p>';
    document.body.appendChild(m); const r = txBar.getBoundingClientRect(); m.style.left = r.left + 'px'; m.style.top = (r.bottom + 6) + 'px';
    m.addEventListener('mousedown', e => e.preventDefault());
    m.onclick = ev => { const u = ev.target.closest('[data-use]'), d = ev.target.closest('[data-del]');
      if (u){ t.value = a[+u.dataset.use]; txFit(t); m.remove(); txMenu = null; t.focus(); txPlace(); }
      if (d){ const n = tbList(); n.splice(+d.dataset.del, 1); tbSet(n); m.remove(); txMenu = null; txList(t); } }; }
  /* PYNUM_V1973 Quinn：打「cheng2 gong1」自動變成「chéng gōng」（數字 5 或 0 是輕聲，只拿掉數字；v 會變成 ü） */
  const PYM = {a:'āáǎà', e:'ēéěè', i:'īíǐì', o:'ōóǒò', u:'ūúǔù', 'ü':'ǖǘǚǜ', A:'ĀÁǍÀ', E:'ĒÉĚÈ', I:'ĪÍǏÌ', O:'ŌÓǑÒ', U:'ŪÚǓÙ', 'Ü':'ǕǗǙǛ'};
  function pySyl(w, n){ w = w.replace(/v/g, 'ü').replace(/V/g, 'Ü').replace(/u:/g, 'ü'); if (n === 5 || n === 0) return w;
    const low = w.toLowerCase(); let i = low.search(/[ae]/); if (i < 0) i = low.indexOf('ou'); if (i < 0){ for (let k = low.length - 1; k >= 0; k--) if ('aeiouü'.includes(low[k])){ i = k; break; } }
    if (i < 0) return null; const c = w[i]; return w.slice(0, i) + PYM[c][n - 1] + w.slice(i + 1); }
  const pyStr = s => s.replace(/(?<=^|[^A-Za-zÀ-ɏ]|[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜĀÁǍÀĒÉĚÈĪÍǏÌŌÓǑÒŪÚǓÙǕǗǙǛ](?:ng|n|r)?)((?:[zcs]h|[bpmfdtnlgkhjqxrzcsyw])?[aeiouvü]{1,3}(?:ng|n|r)?)([0-5])(?![0-9])/gi, (m, w, d) => { const r = pySyl(w, +d); return r == null ? m : r; });
  function pyFix(t){ const v = t.value, c = t.selectionStart, a = pyStr(v.slice(0, c)), b = pyStr(v.slice(c)); if (a + b === v) return; t.value = a + b; t.selectionStart = t.selectionEnd = a.length; }
  function txMake(x, y, d){ d = d || {}; const box = document.createElement('div'); box.className = 'sp-tx'; box.style.left = x + 'px'; box.style.top = y + 'px';
    const t = document.createElement('textarea'); t.rows = 1; t.spellcheck = false; t.setAttribute('aria-label', '打字給學生看'); t.style.fontSize = (d.fz || 40) + 'px'; t.style.color = d.c || TXC[0]; t.value = d.t || '';
    box.appendChild(t); document.body.appendChild(box); txFit(t);
    t.addEventListener('input', () => { pyFix(t); txFit(t); txPlace(); });
    /* TXDRAG_V1972 Quinn：「如果打出來，希望移動那個區塊的文字」——直接按住字拖就能移動；只點一下不拖＝進去改字 */
    box.addEventListener('pointerdown', e => { if (e.button > 0) return; if (document.activeElement === t && e.target === t) return;
      e.preventDefault(); e.stopPropagation(); const r = box.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top, x0 = e.clientX, y0 = e.clientY; let moved = false;
      const mv = ev => { if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 5) return; moved = true; box.style.left = Math.max(0, Math.min(innerWidth - 40, ev.clientX - dx)) + 'px'; box.style.top = Math.max(0, Math.min(innerHeight - 30, ev.clientY - dy)) + 'px'; txPlace(); };
      const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); if (!moved || document.activeElement !== t) t.focus(); };
      addEventListener('pointermove', mv); addEventListener('pointerup', up); });
    t.addEventListener('focus', () => txBarFor(box));
    t.addEventListener('blur', () => setTimeout(() => { if (document.activeElement === t) return; if (!t.value.trim()){ if (txCur === box) txHide(); box.remove(); return; } if (txCur === box && !(txBar && txBar.contains(document.activeElement))) txHide(); }, 150));
    t.addEventListener('keydown', e => { if (e.key === 'Escape'){ e.preventDefault(); t.blur(); } e.stopPropagation(); });
    return t; }
  function addBox(){ txOn = !txOn; const b = Q('#spTxt'); if (b) b.classList.toggle('on', txOn);
    if (txOn){ try { txKey = pageKey(); } catch(e){} if (!txLayer){ txLayer = document.createElement('div'); txLayer.className = 'sp-txl'; document.body.appendChild(txLayer);
        txLayer.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (txCur){ const c = txCur.querySelector('textarea'); c.blur(); return; } const fz = 40; const t = txMake(e.clientX - 6, e.clientY - fz * 0.7); setTimeout(() => t.focus(), 0); }); }
      txLayer.hidden = false; txLayerFit(); /* NOTXTTOAST_V2028 Quinn：不用跳提示 */ }
    else { if (txLayer) txLayer.hidden = true; const a = document.activeElement; if (a && a.closest && a.closest('.sp-tx')) a.blur(); txHide(); } }
  function txLayerFit(){ if (!txLayer) return; const st = Q('#stage'); const r = st ? st.getBoundingClientRect() : {left: 0, top: 0, width: innerWidth, height: innerHeight}; Object.assign(txLayer.style, {left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', right: 'auto', bottom: 'auto'}); }
  addEventListener('resize', txLayerFit);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && txOn && !(e.target.closest && e.target.closest('.sp-tx'))) addBox(); });
  /* 點到已經打好的字（不在打字模式時）也能直接改 */
  const txSave = k => { TXS[k] = [...document.querySelectorAll('.sp-tx')].map(b => { const t = b.querySelector('textarea'); return {x: parseFloat(b.style.left), y: parseFloat(b.style.top), t: t.value, fz: parseFloat(t.style.fontSize), c: t.style.color}; }).filter(d => d.t.trim()); };
  const _r2 = render;
  render = function(){ const out = _r2.apply(this, arguments); try { const k = pageKey(); if (txKey === null) txKey = k;
      if (k !== txKey){ txSave(txKey); txHide(); document.querySelectorAll('.sp-tx').forEach(x => x.remove()); (TXS[k] || []).forEach(d => txMake(d.x, d.y, d)); txKey = k; } } catch(e){} return out; };
  addEventListener('resize', txPlace);
  /* MARK_V2027 Quinn：「文字出現時，我想自己標顏色那個文字」——在投影片上用滑鼠拖曳選起一段字，旁邊跳出小色盤：
     紅字、藍字、綠字、黃色螢光底、清除。標好的顏色會記住（同一課同一頁），翻回來還在 */
  (function(){
    const MC = [{c:'#D0342C', t:'紅字'}, {c:'#1E5BB8', t:'藍字'}, {c:'#22885A', t:'綠字'}, {bg:'#FFE36E', t:'黃色螢光'}];
    { const s = document.createElement('style'); s.textContent = '.sp-mkp{position:fixed;z-index:70;display:flex;gap:4px;align-items:center;background:#fff;border-radius:999px;padding:4px 6px;box-shadow:0 0 0 1px #E3EAF4,0 6px 16px rgba(20,50,100,.16)}'
      + '.sp-mkp button{all:unset;cursor:pointer;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font:700 15px "Times New Roman",serif}.sp-mkp button:hover{background:#F0F5FB}'
      + '.sp-mkp .sw{width:18px;height:18px;border-radius:50%;box-shadow:0 0 0 2px #fff,0 0 0 3px #E3EAF4}.sp-mkp .x{color:#8A96AD;font-size:20px;font-weight:300}.sp-mkp .x:hover{background:#FDECEC;color:#C23B3B}.sp-mkp .sep{width:1px;height:16px;background:#E6ECF4;margin:0 2px}'
      + 'mark.sp-mk{background:transparent;color:inherit;border-radius:4px;padding:0 1px}'; document.head.appendChild(s); }
    const SK = 'slides-marks';
    let MK = {}; try { MK = JSON.parse(sessionStorage.getItem(SK) || '{}') || {}; } catch(e){}
    const save = () => { try { sessionStorage.setItem(SK, JSON.stringify(MK)); } catch(e){} };
    const mkKey = () => { try { return ((LESSON && LESSON.id) || '') + '|' + step + '|' + (typeof wi !== 'undefined' ? wi : ''); } catch(e){ return ''; } };
    const stageEl = () => Q('#stage');
    const okNode = n => { const el = n.nodeType === 1 ? n : n.parentElement; return el && !el.closest('textarea,input,select,button,.sp-tx,.sp-mkp,script,style'); };
    function textNodes(root){ const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {acceptNode: n => okNode(n) ? 1 : 3}); const a = []; let n; while ((n = w.nextNode())) a.push(n); return a; }
    function offsetOf(root, node, off){ let o = 0; for (const t of textNodes(root)){ if (t === node) return o + off; o += t.data.length; } return -1; }
    function rangeAt(root, s, e){ const ns = textNodes(root); let o = 0, r = document.createRange(), a = false, b = false;
      for (const t of ns){ const L = t.data.length; if (!a && s <= o + L){ r.setStart(t, s - o); a = true; } if (a && e <= o + L){ r.setEnd(t, e - o); b = true; break; } o += L; }
      return a && b ? r : null; }
    function wrap(r, m){ const nodes = textNodes(r.commonAncestorContainer.nodeType === 1 ? r.commonAncestorContainer : r.commonAncestorContainer.parentElement).filter(t => r.intersectsNode(t));
      nodes.forEach(t => { let s = t === r.startContainer ? r.startOffset : 0, e = t === r.endContainer ? r.endOffset : t.data.length; if (e <= s) return;
        let x = t; if (s > 0) x = x.splitText(s); if (e - s < x.data.length) x.splitText(e - s);
        const k = document.createElement('mark'); k.className = 'sp-mk'; k.dataset.mid = m.id; if (m.c) { k.style.color = m.c; k.style.fontWeight = '700'; } if (m.bg) k.style.background = m.bg; x.parentNode.insertBefore(k, x); k.appendChild(x); }); }
    function applyAll(){ const st = stageEl(); if (!st) return; const L = MK[mkKey()] || []; if (!L.length) return;
      const full = textNodes(st).map(t => t.data).join('');
      L.forEach(m => { if (st.querySelector('mark.sp-mk[data-mid="' + m.id + '"]')) return; if (full.slice(m.s, m.e) !== m.t){ const i = full.indexOf(m.t); if (i < 0) return; m.s = i; m.e = i + m.t.length; } const r = rangeAt(st, m.s, m.e); if (r) wrap(r, m); }); }
    function unwrapId(id){ document.querySelectorAll('mark.sp-mk[data-mid="' + id + '"]').forEach(k => { const p = k.parentNode; while (k.firstChild) p.insertBefore(k.firstChild, k); k.remove(); p.normalize(); }); }
    let pal = null, cur = null;
    function hidePal(){ if (pal) pal.hidden = true; cur = null; }
    function showPal(rect, info){ cur = info; if (!pal){ pal = document.createElement('div'); pal.className = 'sp-mkp'; document.body.appendChild(pal);
        pal.addEventListener('mousedown', e => e.preventDefault()); pal.addEventListener('pointerdown', e => e.stopPropagation());
        pal.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !cur) return; const k = mkKey(); const L = MK[k] = MK[k] || [];
          cur.ids.forEach(id => { unwrapId(id); const i = L.findIndex(m => m.id === id); if (i >= 0) L.splice(i, 1); });
          if (b.dataset.mk != null && cur.r){ const st = stageEl(); let s = -1, en = -1, o = 0; for (const t of textNodes(st)){ const L = t.data.length; if (cur.r.intersectsNode(t)){ const a = t === cur.r.startContainer ? cur.r.startOffset : 0, z = t === cur.r.endContainer ? cur.r.endOffset : L; if (z > a){ if (s < 0) s = o + a; en = o + z; } } o += L; }
            if (s >= 0 && en > s){ const o = MC[+b.dataset.mk]; const m = {id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), s, e: en, t: textNodes(st).map(t => t.data).join('').slice(s, en), c: o.c, bg: o.bg}; L.push(m); const r = rangeAt(st, s, en); if (r) wrap(r, m); } }
          if (!L.length) delete MK[k]; save(); try { getSelection().removeAllRanges(); } catch(err){} hidePal(); }); }
      pal.innerHTML = MC.map((o, i) => '<button type="button" data-mk="' + i + '" title="' + o.t + '" aria-label="' + o.t + '"><span class="sw" style="background:' + (o.c || o.bg) + '"></span></button>').join('') + '<span class="sep"></span><button type="button" class="x" title="清除顏色" aria-label="清除顏色">×</button>';
      pal.hidden = false; const w = pal.offsetWidth || 180, h = pal.offsetHeight || 34;
      pal.style.left = Math.max(6, Math.min(innerWidth - w - 6, rect.left + rect.width / 2 - w / 2)) + 'px'; pal.style.top = (rect.top - h - 10 > 6 ? rect.top - h - 10 : rect.bottom + 10) + 'px'; }
    function penOn(){ const pb = Q('#penBtn'); return !!(pb && pb.getAttribute('aria-pressed') === 'true'); }
    document.addEventListener('pointerup', e => { if (pal && pal.contains(e.target)) return; setTimeout(() => {
      const st = stageEl(); if (!st || penOn() || (typeof txOn !== 'undefined' && txOn)) return hidePal();
      const sel = getSelection(); const hit = e.target.closest && e.target.closest('mark.sp-mk');
      if (sel && !sel.isCollapsed && sel.rangeCount){ const r = sel.getRangeAt(0); if (!st.contains(r.commonAncestorContainer) || !okNode(r.startContainer) || !String(sel).trim()) return hidePal();
        const ids = [...st.querySelectorAll('mark.sp-mk')].filter(k => r.intersectsNode(k)).map(k => k.dataset.mid);
        return showPal(r.getBoundingClientRect(), {r: r.cloneRange(), ids: [...new Set(ids)]}); }
      if (hit && st.contains(hit)) return showPal(hit.getBoundingClientRect(), {r: null, ids: [hit.dataset.mid]});
      hidePal(); }, 10); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') hidePal(); });
    const _rm = render; render = function(){ const o = _rm.apply(this, arguments); hidePal(); try { applyAll(); } catch(e){} return o; };
    setInterval(() => { try { applyAll(); } catch(e){} }, 700);
  })();
  /* PENSAFE_V2027 Quinn：「我在寫字的時候，不小心出現文字的框子就會影響到」——畫筆開著的時候，打好的字完全不理會滑鼠／觸控筆：
     筆可以直接畫過字的上面，不會跑出框框、不會拖到字、也不會進去改字；文字工具列也收起來。關掉畫筆以後一切恢復 */
  { const c = document.createElement('style'); c.textContent = 'body.sp-penon .sp-tx{pointer-events:none!important;border-color:transparent!important}body.sp-penon .sp-tx textarea{pointer-events:none!important;caret-color:transparent}body.sp-penon .sp-txbar,body.sp-penon .sp-tbm{display:none!important}body.sp-penon .sp-txl{display:none!important}'; document.head.appendChild(c); }
  setInterval(() => { const pb = Q('#penBtn'), on = !!(pb && pb.getAttribute('aria-pressed') === 'true'); if (document.body.classList.contains('sp-penon') === on) return;
    document.body.classList.toggle('sp-penon', on);
    if (on){ try { const a = document.activeElement; if (a && a.closest && a.closest('.sp-tx')) a.blur(); txHide(); } catch(e){} } }, 100);
  /* PENTXT_V2026 Quinn：「畫筆跟 Aa 同時出現，功能會打架」——兩個只能開一個：開了其中一個，另一個自動關掉 */
  (function(){ let pPrev = false, tPrev = false;
    setInterval(() => { const pb = Q('#penBtn'); const pOn = !!(pb && pb.getAttribute('aria-pressed') === 'true'), tOn = !!txOn;
      if (pOn && tOn){ if (!pPrev) { try { addBox(); } catch(e){} } else if (pb) pb.click(); }
      pPrev = !!(pb && pb.getAttribute('aria-pressed') === 'true'); tPrev = !!txOn; }, 120);
  })();

  /* TXBAR2_V2025 Quinn：「文字設定太醜了，刪除變成 X 就好，不要垃圾桶」——工具列改成細一點的膠囊：A 小/A 大、顏色小圓點、常用句兩個線條圖示、最右邊 × 刪除 */
  { const c = document.createElement('style'); c.textContent = '.sp-txbar{gap:2px;padding:4px 6px;border:0;border-radius:999px;box-shadow:0 0 0 1px #E3EAF4,0 6px 16px rgba(20,50,100,.13)}'
    + '.sp-txbar button{min-width:28px;height:28px;border-radius:999px;font-weight:600;color:#1E4C86}.sp-txbar button:hover{background:#F0F5FB}'
    + '.sp-txbar .grip{font-size:12px;letter-spacing:-3px;color:#A3AEC2;min-width:22px}.sp-txbar .sz span{font-family:"Times New Roman",serif;line-height:1}'
    + '.sp-txbar .sep{height:16px;background:#E6ECF4;margin:0 4px}'
    + '.sp-txbar .dot{width:16px;height:16px;min-width:16px;margin:0 3px;box-shadow:0 0 0 2px #fff,0 0 0 3px #E3EAF4}.sp-txbar .dot.sel{box-shadow:0 0 0 2px #fff,0 0 0 3.5px #1E4C86}.sp-txbar .dot:hover{transform:scale(1.12)}'
    + '.sp-txbar .del{font-size:22px;font-weight:300;color:#8A96AD}.sp-txbar .del:hover{background:#FDECEC;color:#C23B3B}'; document.head.appendChild(c); }
  /* TXANCHOR_V2025 Quinn：「文字框常常跑掉，Claude 那條字出現、全螢幕跟一般螢幕切換，字就跑掉」——
     打的字原本釘在螢幕的固定位置；改成釘在投影片上：記住它在投影片的哪個比例位置、字多大，
     投影片移動或縮放（上方多一條提示、全螢幕切換、視窗變大變小）時，字跟著投影片一起移動、縮放 */
  (function(){
    let lastKey = '';
    function sync(){ const st = Q('#stage'); if (!st) return; const r = st.getBoundingClientRect(); if (!r.width || !r.height) return;
      const key = [r.left, r.top, r.width, r.height].map(Math.round).join(','), moved = key !== lastKey;
      document.querySelectorAll('.sp-tx').forEach(b => { const t = b.querySelector('textarea'); if (!t) return;
        const L = b.style.left, T = b.style.top, F = t.style.fontSize;
        const userMoved = !b.dataset.rx || b.dataset.lx !== L || b.dataset.ly !== T, userFont = b.dataset.lfz !== F;
        if (moved && !userMoved && b.dataset.rx){
          b.style.left = (r.left + parseFloat(b.dataset.rx) * r.width) + 'px'; b.style.top = (r.top + parseFloat(b.dataset.ry) * r.height) + 'px';
          if (!userFont && b.dataset.fr) t.style.fontSize = Math.max(10, parseFloat(b.dataset.fr) * r.width) + 'px';
          try { txFit(t); } catch(e){}
        } else if (userMoved){
          b.dataset.rx = (parseFloat(L) - r.left) / r.width; b.dataset.ry = (parseFloat(T) - r.top) / r.height; }
        if (userFont || !b.dataset.fr) b.dataset.fr = parseFloat(t.style.fontSize) / r.width;
        b.dataset.lx = b.style.left; b.dataset.ly = b.style.top; b.dataset.lfz = t.style.fontSize; });
      if (moved){ lastKey = key; try { txLayerFit(); txPlace(); } catch(e){} } }
    setInterval(sync, 250);
    addEventListener('resize', () => setTimeout(sync, 30)); document.addEventListener('fullscreenchange', () => { setTimeout(sync, 30); setTimeout(sync, 300); });
    try { const go = () => { const st = Q('#stage'); if (st) new ResizeObserver(sync).observe(st); else setTimeout(go, 500); }; go(); } catch(e){}
  })();

  /* ══ V1967 Quinn 選了 1–8：例句一句一句出現、快捷鍵、聽寫錯最多、抽到看答案、上課紀錄、手機遙控、生詞跟讀、常用句 ══ */
  const v7 = document.createElement('style');
  v7.textContent = '.sp-ans{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:-2px 0 10px}.sp-ans span{background:#fff;border:2px solid #D9E3F1;border-radius:10px;padding:4px 10px;font-size:20px;color:#163a68}.sp-ans span i{font-style:normal;font-size:13px;color:#8A96AD;margin-right:6px}.sp-ans .ok{border-color:#1E4C86}.sp-ans .bad{border-color:#E39AA6;color:#B3364B}.sp-ans.none{color:#8A96AD;font-size:15px}'
    + '.sp-miss{margin:14px 0 4px}.sp-miss h3{margin:0 0 8px;font-size:17px;color:#1E4C86}.sp-miss div{display:flex;flex-wrap:wrap;gap:8px}.sp-miss span{border:2px solid #E39AA6;color:#B3364B;border-radius:10px;padding:4px 12px;font-size:20px;background:#fff}.sp-miss span b{font-size:14px;margin-left:8px;font-weight:600}.sp-miss p{margin:0;color:#5E6B86}'
    + '#spFr{position:fixed;left:16px;bottom:16px;z-index:65;display:flex;gap:6px;align-items:center;background:#fff;border:2px solid #D9E3F1;border-radius:999px;padding:5px 6px 5px 14px;box-shadow:0 8px 24px rgba(20,50,100,.14);font:600 15px "Times New Roman","DFKai-SB","BiauKai","標楷體","KaiTi",sans-serif;color:#1E4C86}'
    + '#spFr button{all:unset;cursor:pointer;padding:6px 14px;border-radius:999px;background:#1E4C86;color:#fff}#spFr button.off{background:#EEF4FB;color:#8A96AD;cursor:default}'
    + '.sp-dlg2{position:fixed;inset:0;z-index:90;background:rgba(15,30,60,.35);display:grid;place-items:center;font-family:"Times New Roman","DFKai-SB","BiauKai","標楷體","KaiTi",sans-serif}.sp-dlg2>div{background:#fff;border-radius:20px;padding:22px 24px;width:min(560px,92vw);max-height:86vh;overflow:auto;color:#163a68;position:relative}'
    + '.sp-dlg2 h2{margin:0 0 12px;font-size:22px;color:#1E4C86}.sp-dlg2 .x{all:unset;cursor:pointer;position:absolute;right:16px;top:14px;font-size:22px;color:#5E6B86}.sp-dlg2 table{width:100%;border-collapse:collapse;font-size:15px}.sp-dlg2 td,.sp-dlg2 th{text-align:left;padding:8px 6px;border-bottom:1px solid #D9E3F1}.sp-dlg2 th{color:#5E6B86;font-weight:600}'
    + '.sp-dlg2 .qr{width:220px;margin:6px auto 10px}.sp-dlg2 .qr svg{width:100%;height:auto}.sp-dlg2 .btns{display:flex;gap:8px;justify-content:center;margin-top:12px}.sp-dlg2 .btns button{all:unset;cursor:pointer;padding:9px 16px;border-radius:999px;border:2px solid #1E4C86;color:#1E4C86;font-weight:700}.sp-dlg2 .btns .pri{background:#1E4C86;color:#fff}.sp-dlg2 .muted{color:#5E6B86;font-size:14px;text-align:center}'
    + '#spRemote{position:fixed;inset:0;z-index:99999;background:#EEF4FB;display:flex;flex-direction:column;font-family:"Times New Roman","DFKai-SB","BiauKai","標楷體","KaiTi",sans-serif;color:#1E4C86;padding:20px;box-sizing:border-box;gap:14px}#spRemote .now{text-align:center}#spRemote .now b{display:block;font-size:30px}#spRemote .now small{font-size:16px;color:#5E6B86}'
    + '#spRemote .pad{flex:1;display:grid;grid-template-rows:1fr 2fr;gap:14px}#spRemote button{all:unset;cursor:pointer;border-radius:24px;display:grid;place-items:center;font-size:64px;font-weight:800;-webkit-tap-highlight-color:transparent;user-select:none}#spRemote .pv{background:#fff;border:3px solid #1E4C86}#spRemote .nx{background:#1E4C86;color:#fff}#spRemote button:active{transform:scale(.98);opacity:.85}';
  document.head.appendChild(v7);
  const todayS = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const stepKey = () => { try { return STEPS[step] && STEPS[step].key; } catch(e){ return ''; } };
  function dlg(html){ const d = document.createElement('div'); d.className = 'sp-dlg2'; d.innerHTML = '<div><button type="button" class="x" aria-label="關閉">×</button>' + html + '</div>'; document.body.appendChild(d);
    d.onclick = e => { if (e.target === d || e.target.closest('.x')) d.remove(); }; return d; }

  /* 1. 語法例句一句一句出現：按「例句」或 → 出下一句；← 收回最後一句 */
  const gexMem = {};
  const gexKey = (i) => { try { return step + ':' + gi + ':' + i; } catch(e){ return i; } };
  /* GFIT2_V1981 Quinn：「儘量不要讓我捲動」——語法頁放不下時，字一點一點縮小（最小到 72%），盡量一頁看完 */
  function gFit2(){ const st = Q('#stage'); if (!st || !/^grammar/.test(stepKey() || '')) return; let g = 1; st.style.setProperty('--gs', 1);
    for (let i = 0; i < 14 && st.scrollHeight > st.clientHeight + 2 && g > 0.72; i++){ g = +(g - 0.02).toFixed(2); st.style.setProperty('--gs', g); } }
  function gexApply(){ document.querySelectorAll('#stage .gexs').forEach((sec, i) => { const k0 = gexKey(i), n = (k0 in gexMem) ? gexMem[k0] : 1e9/* EXSHOW_V1983 例句預設直接顯示 */, lis = sec.querySelectorAll('.gex li');
    lis.forEach((li, j) => { li.hidden = j >= n; }); const b = sec.querySelector('[data-gexs]'); if (b){ b.classList.toggle('on', n > 0); b.textContent = n >= lis.length && lis.length ? '例句' : '例句 ▸'; } }); try { gFit2(); } catch(e){} }
  function gexStep(d){ const secs = [...document.querySelectorAll('#stage .gexs')]; if (!secs.length) return false;
    if (d > 0){ for (let i = 0; i < secs.length; i++){ const n = secs[i].querySelectorAll('.gex li').length, k = gexKey(i); if (((k in gexMem) ? gexMem[k] : 1e9) < n){ gexMem[k] = n; gexApply(); return true; }/* EXALL_V1981 一次全部出現 */ } return false; }
    return false; }
  document.addEventListener('click', e => { const b = e.target.closest('#stage [data-gexs]'); if (!b) return; e.stopPropagation(); const secs = [...document.querySelectorAll('#stage .gexs')], i = secs.indexOf(b.closest('.gexs')), k = gexKey(i), n = secs[i].querySelectorAll('.gex li').length;
    gexMem[k] = ((k in gexMem) ? gexMem[k] : 1e9) >= n ? 0 : n; gexApply(); }, true);
  const _adv = advance;
  advance = function(d){ try { if (/^grammar/.test(stepKey()) && gexStep(d)) return; } catch(e){} return _adv.apply(this, arguments); };

  /* 2. 快捷鍵：T 打字框、空白鍵 沙漏開始／暫停 */
  window.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target; if (t && (t.closest && t.closest('input,textarea,select,[contenteditable="true"]'))) return;
    const md = Q('#modal'); if (md && !md.hidden) return;
    if (document.documentElement.classList.contains('locked') && !me()) return;
    if (e.key === 't' || e.key === 'T'){ e.preventDefault(); addBox(); return; }
    if (e.key === ' ' && stepKey() !== 'draw'){ e.preventDefault(); e.stopPropagation();
      if (clock.hidden) return startClock(tSec);
      const b = clock.querySelector('[data-c="pause"]') || clock.querySelector('[data-c="again"]'); if (b) b.click(); }
  }, true);

  /* 3. 聽寫學生答案下面加「最常錯的詞」 */
  if (typeof liveDictTable === 'function'){ const _ldt = liveDictTable;
    liveDictTable = function(){ const out = _ldt.apply(this, arguments); try { const c = liveCur(); if (!c || c.kind !== 'dict') return out; const R = LIVE.right || [], nz = x => String(x || '').replace(/\s+/g, '');
      const rows = LIVE.ans.filter(d => d.q === c.key); if (!rows.length) return out;
      const miss = R.map((w, i) => ({w, n: rows.filter(d => nz((d.a || {})[i]) !== nz(w)).length})).filter(x => x.n > 0).sort((a, b) => b.n - a.n);
      const box = document.createElement('div'); box.className = 'sp-miss';
      box.innerHTML = '<h3>最常錯的詞</h3>' + (miss.length ? '<div>' + miss.map(x => '<span>' + E(x.w) + '<b>' + x.n + ' 人</b></span>').join('') + '</div>' : '<p>全班都對！</p>');
      const host = Q('#liveIn'), ft = host && host.querySelector('.lfoot'); if (host) host.insertBefore(box, ft || null); } catch(e){} return out; }; }

  /* 5. 上課紀錄：換頁就自動記下今天這一班上到哪一步、誰沒來（存在投影片資料庫的 _classlog，不會動到學費的上課紀錄） */
  let logT = null, logSig = '';
  function logSave(){ clearTimeout(logT); logT = setTimeout(async () => { try { const db = fdb(), c = cls(); if (!db || !me() || !c || !LESSON || !LESSON.id || LESSON.id === 'sample') return;
      let ab = []; try { ab = JSON.parse(LS.get('slides-absent:' + c + ':' + new Date().toISOString().slice(0, 10)) || '[]') || []; } catch(e){}
      const it = {date: todayS(), cls: c, lesson: LESSON.name || '', lessonId: LESSON.id, i: step + 1, n: STEPS.length, at: (STEPS[step] || {}).name || '', absent: ab, t: Date.now()};
      const sig = JSON.stringify([it.date, it.cls, it.lessonId, it.i, ab]); if (sig === logSig) return; logSig = sig;
      const k = (it.date + '_' + c + '_' + LESSON.id).replace(/[.\/#\[\]$~*]/g, '_');
      await db.collection('slide_lessons').doc('_classlog').set({items: {[k]: it}}, {merge: true}); } catch(e){ console.warn('classlog', e); } }, 2500); }
  async function logView(){ const db = fdb(); if (!db || !me()) return toast('要先登入老師帳號'); let items = [];
    try { const d = await db.collection('slide_lessons').doc('_classlog').get(); items = Object.entries((d.exists && d.data().items) || {}).map(([k, v]) => Object.assign({_k: k}, v)); } catch(e){ return toast('讀不到上課紀錄'); }
    const c = cls(); const mine = items.filter(x => !c || x.cls === c).sort((a, b) => (b.t || 0) - (a.t || 0)).slice(0, 60);
    /* LOGDEL_V1982 Quinn：「現在我只是測試……第123那些都是我在測的」——每一列可以刪掉（測試用的紀錄） */
    const D = dlg('<h2>上課紀錄' + (c ? '・' + E(c) + ' 班' : '') + '</h2>' + (mine.length ? '<table><thead><tr><th>日期</th><th>課</th><th>上到</th><th>沒來</th><th></th></tr></thead><tbody>'
      + mine.map(x => '<tr><td>' + E(x.date) + '</td><td>' + E(x.lesson) + '</td><td>' + E(x.i + '/' + x.n + ' ' + x.at) + '</td><td>' + E((x.absent || []).join('、') || '—') + '</td><td><button type="button" class="lgdel" data-k="' + E(x._k) + '" title="刪掉這一筆（測試用的紀錄）" aria-label="刪掉這一筆" style="all:unset;cursor:pointer;color:#B3364B;padding:2px 8px;border-radius:6px">刪除</button></td></tr>').join('') + '</tbody></table><p class="muted" style="text-align:left;margin-top:10px">測試時留下的紀錄可以按「刪除」拿掉。</p>' : '<p class="muted">還沒有紀錄。上課換頁就會自動記下來。</p>'));
    D.addEventListener('click', async ev => { const b = ev.target.closest('.lgdel'); if (!b) return; const tr = b.closest('tr'); if (!confirm('刪掉這一筆上課紀錄？（' + tr.children[0].textContent + ' ' + tr.children[1].textContent + '）刪掉就救不回來。')) return;
      try { await db.collection('slide_lessons').doc('_classlog').update(new firebase.firestore.FieldPath('items', b.dataset.k), firebase.firestore.FieldValue.delete()); tr.remove(); toast('刪掉了'); } catch(e){ toast('刪不掉：' + ((e && e.message) || e)); } }); }

  /* 6. 手機遙控翻頁 */
  const RC = {code: null, un: null, last: 0, sig: ''};
  const rcDoc = c => fdb().collection('slide_live').doc(c);
  async function qrSvg(txt){ if (!window.qrcode) await new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js'; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc); });
    const q = qrcode(0, 'M'); q.addData(txt); q.make(); return q.createSvgTag({cellSize: 6, margin: 2, scalable: true}); }
  function rcListen(){ if (RC.un) RC.un(); if (!RC.code || !fdb()) return; let first = true;
    RC.un = rcDoc(RC.code).onSnapshot(sn => { const x = sn.data() || {}; const cmd = x.cmd || {}; if (first){ RC.last = cmd.t || 0; first = false; RC.sig = ''; rcPush(); return; }
      if (cmd.t && cmd.t > RC.last){ RC.last = cmd.t; try { advance(cmd.d > 0 ? 1 : -1); } catch(e){} } }, e => console.warn('remote', e)); }
  function rcPush(){ if (!RC.code || !fdb()) return; try { const v = {name: LESSON.name || '', step: (STEPS[step] || {}).name || '', i: step + 1, n: STEPS.length, title: (Q('#title') || {}).textContent || ''}; const sg = JSON.stringify(v); if (sg === RC.sig) return; RC.sig = sg; rcDoc(RC.code).set({view: v}, {merge: true}).catch(() => {}); } catch(e){} }
  try { RC.code = sessionStorage.getItem('slides-rc'); } catch(e){}
  async function rcOpen(){ if (!me()) return toast('要先登入老師帳號'); const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    if (!RC.code){ let c = 'R'; for (let i = 0; i < 6; i++) c += A[Math.floor(Math.random() * A.length)];
      try { await rcDoc(c).set({remote: true, open: false, t: Date.now(), cmd: null}); } catch(e){ return toast('開不了遙控：' + ((e && e.message) || e)); }
      RC.code = c; try { sessionStorage.setItem('slides-rc', c); } catch(e){} rcListen(); }
    const url = location.origin + location.pathname + '?remote=' + RC.code;
    const d = dlg('<h2>📱 手機遙控</h2><div class="qr">…</div><p class="muted">用手機掃，登入老師帳號後就能翻頁</p><div class="btns"><button type="button" data-end>結束遙控</button><button type="button" class="pri" data-ok>好</button></div>');
    try { d.querySelector('.qr').innerHTML = await qrSvg(url); } catch(e){ d.querySelector('.qr').textContent = url; }
    d.querySelector('[data-ok]').onclick = () => d.remove();
    d.querySelector('[data-end]').onclick = () => { if (RC.un) RC.un(); RC.un = null; RC.code = null; try { sessionStorage.removeItem('slides-rc'); } catch(e){} d.remove(); toast('已結束遙控'); }; }
  /* QZQR_V2045 Quinn：「隨堂小考做完以後，在我的 PPT 那邊出現 QR code，讓學生登入進去自己做聽寫考試」——選一份小考 → 投影片上放大顯示 QR，學生掃了登入就直接開始 */
  const QZM = {audio:'老師錄音', live:'現場唸', custom:'自訂題目', dict:'聽寫生詞', pinyin:'看拼音寫字', mean:'看意思寫字', choice:'看字選意思', cloze:'看例句填生詞'};
  async function qzQrOpen(){ const db = fdb(); if (!db || !me()) return toast('要先登入老師帳號');
    let qs = [];
    try { const sn = await db.collection('lessons').where('kind', '==', 'quiz').get(); sn.forEach(d => { const x = d.data() || {}; if (!x.deleted_at) qs.push(Object.assign({id: d.id}, x)); }); } catch(e){ return toast('讀不到小考：' + ((e && e.message) || e)); }
    const src = String((LESSON || {}).src || '');
    qs.sort((a, b) => ((b.source_lesson && b.source_lesson === src) - (a.source_lesson && a.source_lesson === src)) || String(b.created_at || '').localeCompare(String(a.created_at || '')));
    qs = qs.slice(0, 12);
    const row = q => '<button type="button" class="qzq" data-id="' + E(q.id) + '"><b>' + E(q.title || '隨堂小考') + '</b><small>' + E(QZM[q.mode || 'dict'] || '') + '・' + E(String(q.created_at || '').slice(0, 10)) + ((src && q.source_lesson === src) ? '・這一課' : '') + '</small></button>';
    const d = dlg('<h2>📝 小考 QR</h2>' + (qs.length ? '<p class="muted">選一份小考，QR 會放大顯示在投影片上</p><div class="qzl">' + qs.map(row).join('') + '</div>' : '<p class="muted">還沒有小考。先到老師後台「課堂活動 → 隨堂小考」建立一份，再回來這裡。</p>'));
    d.addEventListener('click', ev => { const b = ev.target.closest('.qzq'); if (!b) return; const q = qs.find(x => x.id === b.dataset.id); d.remove(); if (q) qzQrShow(q); }); }
  async function qzQrShow(q){ const url = location.origin + '/student.html?quiz=' + encodeURIComponent(q.id);
    const o = document.createElement('div'); o.id = 'spQzQr';
    o.innerHTML = '<button type="button" class="x" aria-label="關閉">×</button><div class="in"><h2>' + E(q.title || '隨堂小考') + '</h2><div class="qrb">…</div><p>用手機掃 QR → 登入自己的帳號 → 直接開始考</p><small>' + E(url.replace(/^https?:\/\//, '')) + '</small></div>';
    document.body.appendChild(o);
    o.onclick = e => { if (e.target === o || e.target.closest('.x')) o.remove(); };
    const esc = e => { if (e.key === 'Escape'){ o.remove(); document.removeEventListener('keydown', esc, true); e.stopPropagation(); } }; document.addEventListener('keydown', esc, true);
    try { o.querySelector('.qrb').innerHTML = await qrSvg(url); } catch(e){ o.querySelector('.qrb').textContent = url; }
    if (!q.assigned_ids || !q.assigned_ids.length) toast('這份小考還沒指派學生，學生掃了會看不到'); }
  { const c = document.createElement('style'); c.textContent = '.sp-dlg2 .qzl{display:flex;flex-direction:column;gap:8px;max-height:60vh;overflow:auto;min-width:min(420px,80vw)}.sp-dlg2 .qzq{all:unset;cursor:pointer;display:flex;flex-direction:column;gap:2px;padding:10px 14px;border:2px solid #DCE4EF;border-radius:12px;font-family:"Noto Serif TC","Times New Roman",serif}.sp-dlg2 .qzq:hover{border-color:#1E4C86;background:#F2F6FC}.sp-dlg2 .qzq b{color:#1E4C86;font-size:17px}.sp-dlg2 .qzq small{color:#5E6B86;font-size:13px}'
    + '#spQzQr{position:fixed;inset:0;z-index:99998;background:rgba(14,30,56,.55);display:grid;place-items:center;font-family:"Noto Serif TC","Times New Roman",serif}#spQzQr .in{background:#fff;border-radius:24px;padding:22px 34px 20px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.3);max-width:92vw}#spQzQr h2{margin:0 0 8px;color:#1E4C86;font-size:clamp(22px,3.4vw,38px)}#spQzQr .qrb{width:min(62vh,72vw);margin:0 auto}#spQzQr .qrb svg{width:100%;height:auto;display:block}#spQzQr p{margin:10px 0 2px;font-size:clamp(16px,2vw,24px);color:#16202E}#spQzQr small{color:#7A8BA3;font-size:14px}#spQzQr .x{all:unset;cursor:pointer;position:fixed;top:14px;right:20px;color:#fff;font-size:40px;line-height:1}@media print{#spQzQr{display:none}}';
    document.head.appendChild(c); }
  /* 手機那一邊 */
  const rcm = location.search.match(/[?&]remote=([A-Z0-9]{5,10})/i);
  if (rcm){ const code = rcm[1].toUpperCase(); let ui = null;
    const show = () => { if (ui) return; ui = document.createElement('div'); ui.id = 'spRemote'; ui.innerHTML = '<div class="now"><b id="rcStep">連線中…</b><small id="rcName"></small></div><div class="pad"><button type="button" class="pv" aria-label="上一頁">‹</button><button type="button" class="nx" aria-label="下一頁">›</button></div>';
      document.body.appendChild(ui);
      const send = d => { try { navigator.vibrate && navigator.vibrate(15); } catch(e){} rcDoc(code).set({cmd: {d, t: Date.now()}}, {merge: true}).catch(e => { Q('#rcStep').textContent = '連不上：' + ((e && e.message) || e); }); };
      ui.querySelector('.pv').onclick = () => send(-1); ui.querySelector('.nx').onclick = () => send(1);
      rcDoc(code).onSnapshot(sn => { const v = (sn.data() || {}).view || {}; Q('#rcStep').textContent = v.step ? (v.i + ' / ' + v.n + '　' + v.step) : '等投影片…'; Q('#rcName').textContent = [v.name, v.title].filter(Boolean).join('・'); }, () => { Q('#rcStep').textContent = '連不上，請確認已登入老師帳號'; }); };
    const wait = () => { try { firebase.auth().onAuthStateChanged(u => { if (u) show(); }); } catch(e){ setTimeout(wait, 500); } }; wait(); }
  else if (RC.code) setTimeout(() => { if (me()) rcListen(); else try { firebase.auth().onAuthStateChanged(u => { if (u && RC.code && !RC.un) rcListen(); }); } catch(e){} }, 1500);

  /* 7. 生詞跟讀：播老師上傳的生詞錄音 → 停一下讓學生跟著唸 → 下一個（只用真人錄音） */
  const FR = {map: null, src: null, on: false, au: null, tm: null};
  const frontOf = l0 => { if (/^[-－・·→*]\s*/.test(l0) || /^例[:：]/.test(l0)) return null; let f;
    if (/[｜|]/.test(l0)) f = l0.split(/\s*[｜|]\s*/)[0]; else { let l = l0.replace(/[\[【][^\]】]*[\]】]/, '').replace(/[（(]\s*[^（）()]{1,10}?\s*[）)]/, ' ').trim(); f = /[=＝]/.test(l) ? l.split(/[=＝]/)[0] : (l.search(/[：:\t\s]/) < 0 ? l : l.slice(0, l.search(/[：:\t\s]/))); }
    return String(f || '').replace(/[\[【][^\]】]*[\]】]/, '').trim(); };
  async function frLoad(){ const src = String((LESSON || {}).src || '').trim(); if (FR.src === src && FR.map) return FR.map; FR.src = src; FR.map = {}; if (!src || !fdb()) return FR.map;
    try { const d = await fdb().collection('lessons').doc(src).get(); const L = d.exists ? d.data() : {}; let dl = Array.isArray(L.dialogues) && L.dialogues.length ? L.dialogues : [{vocabulary: L.vocabulary, vocab_audio_url: L.vocab_audio_url, vocab_segments: L.vocab_segments}];
      dl.forEach(x => { if (!x || !x.vocab_audio_url || !Array.isArray(x.vocab_segments)) return; let k = 0; String(x.vocabulary || '').split('\n').forEach(r => { const l0 = r.trim(); if (!l0) return; const f = frontOf(l0); if (f == null) return; const sg = x.vocab_segments[k++]; if (f && sg && FR.map[f] == null) FR.map[f] = {u: x.vocab_audio_url, s: +sg.s, e: +sg.e}; }); }); } catch(e){}
    return FR.map; }
  const frWord = () => { try { const it = WG(LESSON)[wi]; return it && it.r ? String(it.r[0] || '').trim() : ''; } catch(e){ return ''; } };
  function frPlay(sg){ return new Promise(res => { const a = FR.au || (FR.au = new Audio()); if (a.src !== sg.u) a.src = sg.u; const go = () => { try { a.currentTime = sg.s; } catch(e){} a.play().catch(() => res()); };
    const tu = () => { if (a.currentTime >= sg.e || a.paused){ a.pause(); a.removeEventListener('timeupdate', tu); res(); } }; a.addEventListener('timeupdate', tu); if (a.readyState >= 1) go(); else a.onloadedmetadata = go; setTimeout(() => { a.removeEventListener('timeupdate', tu); res(); }, (sg.e - sg.s) * 1000 + 4000); }); }
  const sleep = ms => new Promise(r => { FR.tm = setTimeout(r, ms); });
  function frStop(){ FR.on = false; clearTimeout(FR.tm); try { FR.au && FR.au.pause(); } catch(e){} frPaint(); }
  async function frRun(){ const m = await frLoad(); if (!Object.keys(m).length) return toast('這一課還沒有生詞錄音（在後台「編輯課文」上傳）'); FR.on = true; const k0 = stepKey(); frPaint();
    while (FR.on && stepKey() === k0){ const w = frWord(), sg = m[w]; frPaint();
      if (sg){ await frPlay(sg); if (!FR.on) break; await sleep(Math.max(2200, (sg.e - sg.s) * 1800 + 900)); } else await sleep(900);
      if (!FR.on || stepKey() !== k0) break; const n = WG(LESSON).length; if (wi >= n - 1) break; wi++; render(); }
    frStop(); }
  /* FRBAR_V1981 Quinn：「跟讀的按鈕擋路」——不再浮在左下角；這一課有生詞錄音才出現，放在下方控制列裡 */
  function frPaint(){ const old = Q('#spFr'); if (old) old.remove(); const k = stepKey(); const show = me() && /^words2?$/.test(k || '');
    if (!show){ if (FR.on) frStop(); return; }
    const src = String((LESSON || {}).src || '').trim(); if (FR.src !== src || !FR.map){ frLoad().then(() => { if (FR.src === src) frPaint(); }); return; }
    if (!Object.keys(FR.map).length) return;
    const ct = Q('#ctrl'); if (!ct) return; let b = ct.querySelector('.sp-frb');
    if (!b){ b = document.createElement('button'); b.type = 'button'; b.className = 'btn ghost sp-frb'; const gap = ct.querySelector('.gap'); gap ? ct.insertBefore(b, gap) : ct.appendChild(b); }
    b.textContent = FR.on ? '■ 停止跟讀' : '🔁 跟讀'; b.title = '播這個詞的錄音，停一下讓學生跟著唸，再自動換下一個';
    b.onclick = () => FR.on ? frStop() : frRun(); }

  const ROS = {};
  function rosterOf(g){ if (ROS[g] !== undefined) return ROS[g]; ROS[g] = null; try { fdb().collection('students').where('groups', 'array-contains', g).get().then(sn => { const S = new Set(); sn.forEach(d => { const x = d.data(); if (x && !x.deleted_at && String(x.name || '').trim()) S.add(String(x.name).trim()); }); ROS[g] = S; }).catch(() => {}); } catch(e){} return null; }
  /* LNAMES_V1970 Quinn：「怎麼看是哪三位？」——「已有 N 位學生送出答案」下面直接列名字 */
  const lnCss = document.createElement('style'); lnCss.textContent = '.sp-lnames{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.sp-lnames span{background:#EEF4FB;color:#1E4C86;border-radius:999px;padding:3px 12px;font-size:15px}'; document.head.appendChild(lnCss);
  setInterval(() => { try { const c = document.querySelector('#liveBox:not([hidden]) .lcount'); if (!c || typeof LIVE === 'undefined') return;
    /* LNCLS_V1982 Quinn：「如果不是這個班的學生，請不要在這裡出現」——只列這一班的同學，人數也只算這一班 */
    const g = LIVE.cls || cls(); const R = g ? rosterOf(g) : null;
    const names = [...new Set((LIVE.ans || []).map(d => String(d.name || '').trim()).filter(Boolean))].filter(n => !R || R.has(n)).sort((a, b) => a.localeCompare(b, 'zh-Hant'));
    const tx = '已有 ' + names.length + ' 位學生送出答案'; const tn = [...c.childNodes].find(x => x.nodeType === 3 && /送出答案/.test(x.nodeValue)); if (R && tn && tn.nodeValue.trim() !== tx) tn.nodeValue = tx;
    let el = c.nextElementSibling; if (!el || !el.classList.contains('sp-lnames')){ el = document.createElement('div'); el.className = 'sp-lnames'; c.after(el); }
    const h = names.map(n => '<span>' + E(n) + '</span>').join(''); if (el.dataset.h !== h){ el.dataset.h = h; el.innerHTML = h; } } catch(e){} }, 1200);

  /* CJKNFC_V1976 Quinn：「都」「著」這些字看起來比較細、字體怪——課文是從 PDF 匯入的，有些字是「相容字」（例如 U+FA26 都、U+FA5F 著），
     霞鶩文楷沒有這些碼，只好借用電腦的標楷體。畫面上一出現就換成一般的字（NFC 正規化，字一樣、碼不同）。 */
  const CJKC = /[豈-﫿⼀-⿟]/;
  function nfcNode(n){ if (n.nodeType === 3){ const v = n.nodeValue; if (v && CJKC.test(v)){ const w = v.normalize('NFKC') === v.normalize('NFC') ? v.normalize('NFC') : v.replace(/[豈-﫿⼀-⿟]/g, c => c.normalize('NFKC')); if (w !== v) n.nodeValue = w; } return; }
    if (n.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA|INPUT)$/.test(n.tagName)) return; const it = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); let t; const arr = []; while ((t = it.nextNode())) if (CJKC.test(t.nodeValue)) arr.push(t); arr.forEach(nfcNode); }
  try { nfcNode(document.body); new MutationObserver(ms => { ms.forEach(m => { if (m.type === 'characterData') nfcNode(m.target); else m.addedNodes.forEach(nfcNode); }); }).observe(document.body, {childList: true, subtree: true, characterData: true}); } catch(e){}

  /* WARMSETS_V1980 Quinn：暖身可以放好幾個活動，每個活動一張圖＋幾個問題；按 → 換下一個活動，全部看完再換頁。
     資料放在 slide_lessons 的 warmSets：[{title, img, qs:[...]}]（img 可以是網址或網站上的圖片路徑） */
  const WS = {cache: {}, i: 0, key: ''};
  const wsCss = document.createElement('style');
  wsCss.textContent = '.wset{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:26px;align-items:center;flex:1;min-height:0}'
    + '.wset img{width:100%;max-height:100%;object-fit:contain;border-radius:16px;box-shadow:0 6px 18px rgba(20,50,100,.12);cursor:zoom-in}'
    + '.wset .wsq h3{margin:0 0 12px;font-size:20px;color:#5E6B86;font-weight:500}.wset .wsq ol{margin:0;padding-left:1.3em;display:flex;flex-direction:column;gap:14px}.wset .wsq li{font-size:32px;line-height:1.45;color:#1F2A44}'
    + '.wsdots{display:flex;gap:8px;justify-content:center;margin-top:10px}.wsdots i{width:10px;height:10px;border-radius:50%;background:#D9E3F1}.wsdots i.on{background:#1E4C86}'
    + '.wszoom{position:fixed;inset:0;z-index:95;background:rgba(15,30,60,.82);display:grid;place-items:center;cursor:zoom-out}.wszoom img{max-width:96vw;max-height:94vh;border-radius:12px}';
  document.head.appendChild(wsCss);
  async function wsLoad(){ const id = LESSON && LESSON.id; if (!id || id === 'sample') return null; if (id in WS.cache) return WS.cache[id];
    WS.cache[id] = null; try { const d = await fdb().collection('slide_lessons').doc(id).get(); const a = d.exists && d.data().warmSets; WS.cache[id] = Array.isArray(a) && a.length ? a : null; } catch(e){} return WS.cache[id]; }
  function wsPaint(){ const sets = LESSON && WS.cache[LESSON.id]; if (stepKey() !== 'warm' || !sets) return false; const st = Q('#stage'), ct = Q('#ctrl'); if (!st) return false;
    const k = LESSON.id + ':' + step; if (WS.key !== k){ WS.key = k; WS.i = 0; } WS.i = Math.max(0, Math.min(sets.length - 1, WS.i)); const w = sets[WS.i] || {};
    Q('#title').textContent = '暖身' + (sets.length > 1 ? ' ' + (WS.i + 1) : '') + (w.title ? '：' + w.title : ''); Q('#hint').textContent = sets.length > 1 ? '按 → 換下一個活動' : '';
    st.innerHTML = '<div class="pop wset">' + (w.img ? '<img src="' + E(w.img) + '" alt="">' : '<div></div>') + '<div class="wsq"><ol>' + (w.qs || []).map(q => '<li>' + E(q) + '</li>').join('') + '</ol></div></div>'
      + (sets.length > 1 ? '<div class="wsdots">' + sets.map((x, i) => '<i class="' + (i === WS.i ? 'on' : '') + '"></i>').join('') + '</div>' : '');
    const im = st.querySelector('.wset img'); if (im) im.onclick = () => { const z = document.createElement('div'); z.className = 'wszoom'; z.innerHTML = '<img src="' + E(w.img) + '" alt="">'; z.onclick = () => z.remove(); document.body.appendChild(z); };
    if (ct && w.tip) ct.innerHTML = '<div class="note" style="margin-top:0"><b>建議</b><br>' + E(w.tip) + '</div>';
    return true; }
  const _adv2 = advance;
  advance = function(d){ try { const sets = LESSON && WS.cache[LESSON.id]; if (stepKey() === 'warm' && sets){ const n = WS.i + (d > 0 ? 1 : -1); if (n >= 0 && n < sets.length){ WS.i = n; wsPaint(); return; } } } catch(e){} return _adv2.apply(this, arguments); };
  const _r4 = render;
  render = function(){ const out = _r4.apply(this, arguments); try { if (stepKey() === 'warm'){ if (LESSON && !(LESSON.id in WS.cache)) wsLoad().then(() => wsPaint()); else wsPaint(); } } catch(e){} return out; };

  /* 每次換頁都要做的事 */
  const _r3 = render;
  render = function(){ const out = _r3.apply(this, arguments); try { gexApply(); } catch(e){} try { logSave(); } catch(e){} try { rcPush(); } catch(e){} try { frPaint(); } catch(e){} try { livePill(); } catch(e){}/* LPILLCUR_V1992 */ return out; };

  /* ══ 按鈕 ══ */
  function mount(){
    const tools = Q('.tools'), fs = Q('#fs');
    if (tools && !Q('#spBtn')){ const b = document.createElement('button'); b.id = 'spBtn'; b.type = 'button'; b.className = 'small ic'; b.title = '抽籤點名・計時器'; b.setAttribute('aria-label', '抽籤點名・計時器'); b.textContent = '🎲';
      b.onclick = async () => { if (!pan.hidden){ pan.hidden = true; return; } await loadNames(); paint(); pan.hidden = false; };
      tools.insertBefore(b, fs || null); }
    if (tools && !Q('#spTxt')){ const b = document.createElement('button'); b.id = 'spTxt'; b.type = 'button'; b.className = 'small ic'; b.title = '打字（T）'; b.setAttribute('aria-label', '打字'); b.innerHTML = '<b style="font:700 16px/1 \'Times New Roman\',sans-serif">Aa</b>'; b.onclick = addBox; tools.insertBefore(b, Q('#spBtn') || fs || null); }
    const tp = Q('#tmPanel');
    if (tp && !Q('#spRow')){ const r = document.createElement('div'); r.className = 'row'; r.id = 'spRow';
      r.innerHTML = '<button type="button" id="spHw">📝 出課後作業</button><button type="button" id="spPr">🖨 列印講義</button><button type="button" id="spLog">📋 上課紀錄</button><button type="button" id="spRc">📱 手機遙控</button><button type="button" id="spQz">📝 小考 QR</button>';
      const anchor = Q('#loginRow'); tp.insertBefore(r, anchor || null);
      Q('#spHw').onclick = () => { try { Q('#tmPanel').hidden = true; } catch(e){} homework(); };
      Q('#spPr').onclick = () => { try { Q('#tmPanel').hidden = true; } catch(e){} handout(); };
      Q('#spLog').onclick = () => { try { Q('#tmPanel').hidden = true; } catch(e){} logView(); };
      Q('#spRc').onclick = () => { try { Q('#tmPanel').hidden = true; } catch(e){} rcOpen(); };
      Q('#spQz').onclick = () => { try { Q('#tmPanel').hidden = true; } catch(e){} qzQrOpen(); }; }
    const sync = () => { ['#spHw','#spLog','#spRc','#spQz'].forEach(id => { const h = Q(id); if (h) h.hidden = !me(); }); try { frPaint(); } catch(e){} };
    try { firebase.auth().onAuthStateChanged(() => { sync(); loadPics(); }); } catch(e){}
    sync();
  }
  mount(); loadPics();
})();

/* VCEXBIG_V1998 */(function(){function fit(){var v=document.querySelector('.vc');if(!v)return;var zs=v.querySelectorAll('.vc-e .zh');if(!zs.length)return;var f=40;function set(){for(var i=0;i<zs.length;i++)zs[i].style.setProperty('font-size',f+'px','important');}set();while(v.scrollHeight>v.clientHeight+1&&f>20){f-=2;set();}}var t;var mo=new MutationObserver(function(){clearTimeout(t);t=setTimeout(fit,30);});function go(){var s=document.querySelector('#stage');if(s)mo.observe(s,{childList:true,subtree:true});else setTimeout(go,500);}go();addEventListener('resize',function(){clearTimeout(t);t=setTimeout(fit,80);});if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);})();

/* WCVC_V2180 */(function(){try{const c=document.createElement('style');c.textContent='#stage .vc .wq.vc-wq{font-size:84px!important;line-height:1.1;margin:0}#stage .vc .vc-blank{color:#1E4C86;letter-spacing:2px}';document.head.appendChild(c);}catch(e){}})();

/* TXSCROLL_V2181 Quinn：「這裡如果輸入文字，然後往下捲，請它保留在原位，不要跟著下來」
   打上去的字會記住它是打在哪一個可以捲的框上；那個框往下捲，字就跟著內容一起往上走；捲出框外就先藏起來。 */
(function(){
  const skip = e => e.closest && e.closest('.sp-tx,.sp-txl,.sp-txbar,.sp-tbm');
  const canSc = n => { const cs = getComputedStyle(n); return /(auto|scroll)/.test(cs.overflowY + ' ' + cs.overflowX) && (n.scrollHeight > n.clientHeight + 2 || n.scrollWidth > n.clientWidth + 2); };
  const scOf = (x, y) => { const els = document.elementsFromPoint(x, y); for (const e of els){ if (skip(e)) continue; let n = e; while (n && n !== document.documentElement && n !== document.body){ if (canSc(n)) return n; n = n.parentElement; } break; }
    const se = document.scrollingElement; return (se && se.scrollHeight > se.clientHeight + 2) ? se : null; };
  const clip = b => { const sc = b._sc; if (!sc || !sc.isConnected || sc === document.scrollingElement){ b.style.visibility = ''; return; }
    const a = sc.getBoundingClientRect(), r = b.getBoundingClientRect(), cy = r.top + Math.min(r.height / 2, 24); b.style.visibility = (cy < a.top || cy > a.bottom) ? 'hidden' : ''; };
  const bind = b => { try { const r = b.getBoundingClientRect(); const sc = scOf(r.left + Math.min(20, r.width / 2), r.top + Math.min(20, r.height / 2)); b._sc = sc; b._sy = sc ? sc.scrollTop : 0; b._sx = sc ? sc.scrollLeft : 0; clip(b); } catch(e){} };
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1 && n.classList && n.classList.contains('sp-tx')) setTimeout(() => bind(n), 30); }))).observe(document.body, { childList: true });
  document.addEventListener('scroll', e => { const el = e.target && e.target.nodeType === 9 ? document.scrollingElement : e.target; if (!el || el.nodeType !== 1) return;
    document.querySelectorAll('.sp-tx').forEach(b => { if (b._sc !== el) return; const dy = el.scrollTop - b._sy, dx = el.scrollLeft - b._sx;
      if (dy) b.style.top = (parseFloat(b.style.top) - dy) + 'px'; if (dx) b.style.left = (parseFloat(b.style.left) - dx) + 'px'; b._sy = el.scrollTop; b._sx = el.scrollLeft; clip(b); }); }, true);
  document.addEventListener('pointerup', e => { const b = e.target && e.target.closest && e.target.closest('.sp-tx'); if (b) setTimeout(() => bind(b), 30); }, true);
})();
