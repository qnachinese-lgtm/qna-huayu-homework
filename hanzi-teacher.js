/* HZTB_V1415 學生進度表在手機上：八欄一次只看得到兩欄。
   表格 720px、手機框 331px，雖然外面有 overflow-x:auto 滑得動，
   但沒有任何提示說可以往右滑。表格又沒辦法像關卡列那樣折行，
   所以 820px 以下把每一列攤成一張卡片：表頭藏起來，欄位名用
   td::before 從 data-l 印在值前面。樣式寫在這支檔案自己注入的
   #hz-css 裡，不去碰 teacher.html／teacher-app.js（見上面第 3 條）。 */
/* ══════ 漢字遊戲・老師後台外掛（hanzi-teacher.js）══════
   這支檔案自己把漢字遊戲接到老師後台上：側欄／頂部選單的按鈕、漢字遊戲那一頁、
   「待交作業」裡的漢字遊戲作業。teacher.html 和 teacher-app.js 裡完全不用寫任何漢字遊戲的程式，
   所以不管後台怎麼改、用哪一份舊檔案覆蓋，漢字遊戲都不會不見。
   由 db.js 最後面的 HANZI_LOADER 自動載入（只在 teacher.html）。
   這支檔案由漢字遊戲的產生器輸出，關卡清單也在裡面；要改請找漢字遊戲的原始檔。 */
var HZ_STAGE_LIST = [{"lv":"精選字族","stages":[["青","青",7],["艮","艮",7],["寺","寺",6],["包","包",4],["反","反",3],["方","方",4],["官","官",2],["交","交",4],["古","古",7],["己","己",4],["果／頁","果／頁",4],["隹","隹",3],["音（多層）","音（多層）",5],["相（多層）","相（多層）",3],["買（多層）","買（多層）",4],["每","每",4],["門","門",5],["射","射",2],["僉","僉",6],["戔","戔",4],["余","余",3],["兆","兆",4],["非","非",4],["者","者",5],["采","采",3],["至（多層）","至（多層）",5],["形近字","形近字",7]]},{"lv":"準備一級","stages":[["L0-01","門 家族",3],["L0-02","口 口字旁 1",5],["L0-03","口 口字旁 2",4],["L0-04","亻 單人旁",8],["L0-05","女 女字旁",7],["L0-06","日 日字旁",7],["L0-07","言 言字旁",6],["L0-08","宀 寶蓋頭",5],["L0-09","木 木字旁",5],["L0-10","辶 辵字旁",4],["L0-11","⺮ 竹字頭",3],["L0-12","心 心字底",3],["L0-13","土 土字旁",3],["L0-14","囗 國字框",3],["L0-15","氵 三點水",3],["L0-16","綜合 1",7],["L0-17","綜合 2",7],["L0-18","綜合 3",7],["L0-19","綜合 4",7],["L0-20","綜合 5",7],["L0-21","綜合 6",7]]},{"lv":"準備二級","stages":[["L1-01","工 家族",4],["L1-02","口 口字旁",8],["L1-03","艹 草字頭",7],["L1-04","亻 單人旁",6],["L1-05","辶 辵字旁",5],["L1-06","言 言字旁",5],["L1-07","飠 食字旁",5],["L1-08","目 目字旁",4],["L1-09","月 月字旁",4],["L1-10","忄 豎心旁",4],["L1-11","木 木字旁",4],["L1-12","田 田字旁",4],["L1-13","广 廣字頭",3],["L1-14","⻊ 足字旁",3],["L1-15","疒 病字頭",3],["L1-16","心 心字底",3],["L1-17","氵 三點水",3],["L1-18","宀 寶蓋頭",3],["L1-19","綜合 1",7],["L1-20","綜合 2",7],["L1-21","綜合 3",7],["L1-22","綜合 4",7],["L1-23","綜合 5",7],["L1-24","綜合 6",6],["L1-25","綜合 7",6],["L1-26","綜合 8",6],["L1-27","綜合 9",6],["L1-28","綜合 10",6]]},{"lv":"入門級","stages":[["L2-01","林 家族",3],["L2-02","氵 三點水 1",6],["L2-03","氵 三點水 2",6],["L2-04","氵 三點水 3",5],["L2-05","糹 絞絲旁",8],["L2-06","口 口字旁",7],["L2-07","扌 提手旁",7],["L2-08","⺮ 竹字頭",6],["L2-09","言 言字旁",6],["L2-10","亻 單人旁",6],["L2-11","木 木字旁",5],["L2-12","土 土字旁",5],["L2-13","广 廣字頭",4],["L2-14","阝 耳朵旁",4],["L2-15","宀 寶蓋頭",4],["L2-16","衤 衣字旁",4],["L2-17","車 車字旁",3],["L2-18","彳 雙人旁",3],["L2-19","耳 耳字旁",3],["L2-20","月 月字旁",3],["L2-21","艹 草字頭",3],["L2-22","攵 反文旁",3],["L2-23","忄 豎心旁",3],["L2-24","禾 禾木旁",3],["L2-25","力 力",3],["L2-26","女 女字旁",3],["L2-27","雨 雨字頭",3],["L2-28","日 日字旁",3],["L2-29","火 火字旁",3],["L2-30","⻊ 足字旁",3],["L2-31","辶 辵字旁",3],["L2-32","金 金字旁",3],["L2-33","隹 隹",3],["L2-34","綜合 1",7],["L2-35","綜合 2",7],["L2-36","綜合 3",7],["L2-37","綜合 4",7],["L2-38","綜合 5",7],["L2-39","綜合 6",7],["L2-40","綜合 7",7],["L2-41","綜合 8",6],["L2-42","綜合 9",6],["L2-43","綜合 10",6]]},{"lv":"基礎級","stages":[["L3-01","氵 三點水 1",6],["L3-02","氵 三點水 2",6],["L3-03","氵 三點水 3",5],["L3-04","扌 提手旁 1",8],["L3-05","扌 提手旁 2",7],["L3-06","亻 單人旁 1",6],["L3-07","亻 單人旁 2",5],["L3-08","木 木字旁 1",6],["L3-09","木 木字旁 2",5],["L3-10","口 口字旁 1",5],["L3-11","口 口字旁 2",4],["L3-12","辶 辵字旁 1",5],["L3-13","辶 辵字旁 2",4],["L3-14","言 言字旁 1",5],["L3-15","言 言字旁 2",4],["L3-16","阝 耳朵旁",7],["L3-17","糹 絞絲旁",4],["L3-18","攵 反文旁",4],["L3-19","女 女字旁",4],["L3-20","⺮ 竹字頭",4],["L3-21","月 月字旁",4],["L3-22","土 土字旁",4],["L3-23","礻 示字旁",4],["L3-24","王 王字旁",4],["L3-25","艹 草字頭",4],["L3-26","尸 尸字頭",3],["L3-27","禾 禾木旁",3],["L3-28","彳 雙人旁",3],["L3-29","火 火字旁",3],["L3-30","日 日字旁",3],["L3-31","貝 貝字底",3],["L3-32","走 走字旁",3],["L3-33","宀 寶蓋頭",3],["L3-34","綜合 1",7],["L3-35","綜合 2",7],["L3-36","綜合 3",7],["L3-37","綜合 4",7],["L3-38","綜合 5",7],["L3-39","綜合 6",7],["L3-40","綜合 7",7],["L3-41","綜合 8",7],["L3-42","綜合 9",7],["L3-43","綜合 10",6]]},{"lv":"進階級","stages":[["L4-01","直 家族",4],["L4-02","艮 家族",4],["L4-03","乃 家族",4],["L4-04","巨 家族",3],["L4-05","交 家族",3],["L4-06","扌 提手旁 1",8],["L4-07","扌 提手旁 2",8],["L4-08","扌 提手旁 3",8],["L4-09","扌 提手旁 4",8],["L4-10","亻 單人旁 1",6],["L4-11","亻 單人旁 2",6],["L4-12","亻 單人旁 3",6],["L4-13","言 言字旁 1",6],["L4-14","言 言字旁 2",6],["L4-15","言 言字旁 3",5],["L4-16","口 口字旁 1",8],["L4-17","口 口字旁 2",7],["L4-18","氵 三點水 1",7],["L4-19","氵 三點水 2",6],["L4-20","貝 貝字底 1",6],["L4-21","貝 貝字底 2",5],["L4-22","土 土字旁 1",5],["L4-23","土 土字旁 2",5],["L4-24","木 木字旁 1",5],["L4-25","木 木字旁 2",4],["L4-26","辶 辵字旁 1",5],["L4-27","辶 辵字旁 2",4],["L4-28","糹 絞絲旁 1",5],["L4-29","糹 絞絲旁 2",4],["L4-30","心 心字底 1",5],["L4-31","心 心字底 2",4],["L4-32","阝 耳朵旁",7],["L4-33","宀 寶蓋頭",6],["L4-34","頁 頁字旁",6],["L4-35","酉 酉字旁",6],["L4-36","禾 禾木旁",5],["L4-37","忄 豎心旁",5],["L4-38","月 月字旁",4],["L4-39","刂 立刀旁",4],["L4-40","犭 反犬旁",4],["L4-41","衤 衣字旁",4],["L4-42","石 石字旁",4],["L4-43","日 日字旁",4],["L4-44","王 王字旁",3],["L4-45","女 女字旁",3],["L4-46","彳 雙人旁",3],["L4-47","馬 馬字旁",3],["L4-48","目 目字旁",3],["L4-49","礻 示字旁",3],["L4-50","車 車字旁",3],["L4-51","灬 四點火",3],["L4-52","艹 草字頭",3],["L4-53","金 金字旁",3],["L4-54","广 廣字頭",3],["L4-55","虫 虫字旁",3],["L4-56","綜合 1",7],["L4-57","綜合 2",7],["L4-58","綜合 3",7],["L4-59","綜合 4",7],["L4-60","綜合 5",7],["L4-61","綜合 6",7],["L4-62","綜合 7",7],["L4-63","綜合 8",7],["L4-64","綜合 9",6],["L4-65","綜合 10",6],["L4-66","綜合 11",6],["L4-67","綜合 12",6],["L4-68","綜合 13",6],["L4-69","綜合 14",6]]},{"lv":"高階級","stages":[["L5-01","分 家族",6],["L5-02","皮 家族",6],["L5-03","少 家族",5],["L5-04","甫 家族",4],["L5-05","門 家族",4],["L5-06","肖 家族",4],["L5-07","發 家族",3],["L5-08","闌 家族",3],["L5-09","𢦏 家族",3],["L5-10","東 家族",3],["L5-11","支 家族",3],["L5-12","同 家族",3],["L5-13","夆 家族",3],["L5-14","每 家族",3],["L5-15","堯 家族",3],["L5-16","卷 家族",3],["L5-17","包 家族",3],["L5-18","羊 家族",3],["L5-19","匋 家族",3],["L5-20","扌 提手旁 1",7],["L5-21","扌 提手旁 2",7],["L5-22","扌 提手旁 3",7],["L5-23","扌 提手旁 4",7],["L5-24","扌 提手旁 5",7],["L5-25","扌 提手旁 6",6],["L5-26","氵 三點水 1",7],["L5-27","氵 三點水 2",7],["L5-28","氵 三點水 3",7],["L5-29","氵 三點水 4",7],["L5-30","亻 單人旁 1",8],["L5-31","亻 單人旁 2",8],["L5-32","亻 單人旁 3",7],["L5-33","口 口字旁 1",8],["L5-34","口 口字旁 2",8],["L5-35","口 口字旁 3",6],["L5-36","月 月字旁 1",6],["L5-37","月 月字旁 2",6],["L5-38","月 月字旁 3",5],["L5-39","木 木字旁 1",6],["L5-40","木 木字旁 2",6],["L5-41","木 木字旁 3",5],["L5-42","辶 辵字旁 1",7],["L5-43","辶 辵字旁 2",6],["L5-44","女 女字旁 1",6],["L5-45","女 女字旁 2",6],["L5-46","心 心字底 1",6],["L5-47","心 心字底 2",5],["L5-48","糹 絞絲旁 1",5],["L5-49","糹 絞絲旁 2",5],["L5-50","忄 豎心旁 1",5],["L5-51","忄 豎心旁 2",5],["L5-52","艹 草字頭 1",5],["L5-53","艹 草字頭 2",4],["L5-54","金 金字旁 1",5],["L5-55","金 金字旁 2",4],["L5-56","言 言字旁",8],["L5-57","石 石字旁",8],["L5-58","⻊ 足字旁",8],["L5-59","貝 貝字底",8],["L5-60","宀 寶蓋頭",7],["L5-61","火 火字旁",7],["L5-62","禾 禾木旁",7],["L5-63","土 土字旁",7],["L5-64","疒 病字頭",6],["L5-65","米 米字旁",6],["L5-66","目 目字旁",6],["L5-67","犭 反犬旁",6],["L5-68","虫 虫字旁",5],["L5-69","⺮ 竹字頭",5],["L5-70","力 力",5],["L5-71","日 日字旁",5],["L5-72","尸 尸字頭",5],["L5-73","巾 巾字旁",4],["L5-74","阝 耳朵旁",4],["L5-75","大 大",4],["L5-76","隹 隹",4],["L5-77","刂 立刀旁",3],["L5-78","罒 四字頭",3],["L5-79","山 山字旁",3],["L5-80","弓 弓字旁",3],["L5-81","广 廣字頭",3],["L5-82","糸 絞絲底",3],["L5-83","馬 馬字旁",3],["L5-84","衣 衣",3],["L5-85","王 王字旁",3],["L5-86","彳 雙人旁",3],["L5-87","匚 匚",3],["L5-88","綜合 1",7],["L5-89","綜合 2",7],["L5-90","綜合 3",7],["L5-91","綜合 4",7],["L5-92","綜合 5",7],["L5-93","綜合 6",7],["L5-94","綜合 7",7],["L5-95","綜合 8",7],["L5-96","綜合 9",7],["L5-97","綜合 10",7],["L5-98","綜合 11",7],["L5-99","綜合 12",6]]},{"lv":"流利級","stages":[["L6-01","者 家族",5],["L6-02","方 家族",4],["L6-03","戔 家族",4],["L6-04","各 家族",4],["L6-05","易 家族",4],["L6-06","襄 家族",4],["L6-07","俞 家族",3],["L6-08","敝 家族",3],["L6-09","尃 家族",3],["L6-10","從 家族",3],["L6-11","羊 家族",3],["L6-12","古 家族",3],["L6-13","公 家族",3],["L6-14","合 家族",3],["L6-15","文 家族",3],["L6-16","羅 家族",3],["L6-17","肖 家族",3],["L6-18","堯 家族",3],["L6-19","亶 家族",3],["L6-20","由 家族",3],["L6-21","氵 三點水 1",8],["L6-22","氵 三點水 2",8],["L6-23","氵 三點水 3",8],["L6-24","氵 三點水 4",8],["L6-25","氵 三點水 5",7],["L6-26","扌 提手旁 1",7],["L6-27","扌 提手旁 2",7],["L6-28","扌 提手旁 3",7],["L6-29","扌 提手旁 4",5],["L6-30","口 口字旁 1",8],["L6-31","口 口字旁 2",8],["L6-32","口 口字旁 3",6],["L6-33","亻 單人旁 1",7],["L6-34","亻 單人旁 2",7],["L6-35","亻 單人旁 3",7],["L6-36","艹 草字頭 1",6],["L6-37","艹 草字頭 2",6],["L6-38","艹 草字頭 3",6],["L6-39","木 木字旁 1",6],["L6-40","木 木字旁 2",6],["L6-41","木 木字旁 3",5],["L6-42","忄 豎心旁 1",8],["L6-43","忄 豎心旁 2",7],["L6-44","言 言字旁 1",7],["L6-45","言 言字旁 2",7],["L6-46","金 金字旁 1",6],["L6-47","金 金字旁 2",6],["L6-48","辶 辵字旁 1",5],["L6-49","辶 辵字旁 2",5],["L6-50","糹 絞絲旁 1",5],["L6-51","糹 絞絲旁 2",5],["L6-52","土 土字旁 1",5],["L6-53","土 土字旁 2",4],["L6-54","貝 貝字底 1",5],["L6-55","貝 貝字底 2",4],["L6-56","心 心字底",8],["L6-57","疒 病字頭",8],["L6-58","日 日字旁",7],["L6-59","犭 反犬旁",7],["L6-60","山 山字旁",7],["L6-61","火 火字旁",7],["L6-62","⺮ 竹字頭",6],["L6-63","馬 馬字旁",6],["L6-64","酉 酉字旁",6],["L6-65","刂 立刀旁",6],["L6-66","虫 虫字旁",5],["L6-67","广 廣字頭",5],["L6-68","月 月字旁",5],["L6-69","攵 反文旁",5],["L6-70","車 車字旁",4],["L6-71","力 力",4],["L6-72","阝 耳朵旁",4],["L6-73","石 石字旁",4],["L6-74","目 目字旁",4],["L6-75","女 女字旁",4],["L6-76","飠 食字旁",4],["L6-77","宀 寶蓋頭",4],["L6-78","手 手",3],["L6-79","禾 禾木旁",3],["L6-80","頁 頁字旁",3],["L6-81","衣 衣",3],["L6-82","大 大",3],["L6-83","尸 尸字頭",3],["L6-84","辰 辰",3],["L6-85","綜合 1",7],["L6-86","綜合 2",7],["L6-87","綜合 3",7],["L6-88","綜合 4",7],["L6-89","綜合 5",7],["L6-90","綜合 6",7],["L6-91","綜合 7",7],["L6-92","綜合 8",7],["L6-93","綜合 9",7],["L6-94","綜合 10",7],["L6-95","綜合 11",6],["L6-96","綜合 12",6],["L6-97","綜合 13",6]]}];
(function(){
'use strict';
if (window.__HZ_TEACHER__) return; window.__HZ_TEACHER__ = true;
/* 如果有人用舊檔案把舊的漢字遊戲程式放回 teacher-app.js，這支外掛還是會蓋過去，用新版的畫面和功能 */
/* ══════ HANZI_V1 漢字遊戲（字族工坊 hanzi.html） ══════
   作業存在 lessons（kind:'hanzitask'，指派名單 assigned_ids + read_uids）。
   學生的遊戲紀錄存在 results（kind:'hanzi'，lesson_id:'__hanzi__'，一位學生一筆）。
   完成條件：學生在指定難度、指定關卡拿到的星星 ≥ 作業要求的星星。 */
const HZ_CUR=['青','艮','寺','包','反','方','官','交','古','己','果／頁','隹','音（多層）','相（多層）','買（多層）','每','門','射','僉','戔','余','兆','非','者','采','至（多層）','形近字'];
/* HANZI_V3 關卡清單在 hanzi-stages.js（精選字族＋華語八千詞七個等級，約 430 關）。檔案沒載入時退回精選字族。 */
const HZ_LIST=(window.HZ_STAGE_LIST&&window.HZ_STAGE_LIST.length)?window.HZ_STAGE_LIST:[{lv:'精選字族',stages:HZ_CUR.map(n=>[n,n,0])}];
const HZ_NAME={};HZ_LIST.forEach(L=>L.stages.forEach(s=>{HZ_NAME[s[0]]=(L.lv==='精選字族'?'':L.lv.replace('級','')+'・')+s[1];}));
const HZ_STAGES=Object.keys(HZ_NAME);
const HZ_DIFF={easy:'入門',normal:'進階',hard:'高手'};
function hzDocOf(s){if(!s)return null;return (S.hanzis||[]).find(r=>r&&((s.uid&&r.uid===s.uid)||r.student_id===s.id))||null;}
function hzStars(s,diff,fam){const d=hzDocOf(s);const st=d&&d.rec&&d.rec.stars&&d.rec.stars[diff];return (st&&Number(st[fam]))||0;}
function hzDone(t,s){return hzStars(s,t.diff,t.fam)>=(Number(t.min_stars)||1);}
function hzLive(s){return s&&!s.deleted_at&&!s.is_test&&enrollOf(s)!=='paused';}
function hzWhen(iso){if(!iso)return '—';const d=new Date(iso);if(isNaN(d))return '—';return (d.getMonth()+1)+'/'+d.getDate()+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');}
const HZ_LV=[[0,'漢字學徒'],[300,'拼字工匠'],[1000,'字族達人'],[2500,'字源學者'],[5000,'漢字大師']];
function hzLevel(xp){let i=0;HZ_LV.forEach((l,k)=>{if((xp||0)>=l[0])i=k;});return (i+1)+'・'+HZ_LV[i][1];}
/* 課本：平台上有生詞的課，也可以指派成漢字作業（關卡 id 是 'L:' + 課的 id） */
function hzVocabChars(l){const ds=(Array.isArray(l.dialogues)&&l.dialogues.length)?l.dialogues:[{vocabulary:l.vocabulary||''}];const seen=new Set();
  ds.forEach(d=>String(d.vocabulary||'').split('\n').forEach(raw=>{const t=raw.trim();if(!t||/^[-－・·→*]|^例[:：]/.test(t))return;
    const f=t.split(/[｜|\s\[【（(=＝:：]/)[0];[...f].forEach(c=>{if(/[\u3400-\u9FFF]/.test(c))seen.add(c);});}));return seen.size;}
function hzSyncCourse(){
  const ls=(S.rawLessons||S.lessons||[]).filter(l=>l&&!l.kind&&!l.deleted_at).map(l=>({l,n:hzVocabChars(l)})).filter(x=>x.n)
    .sort((a,b)=>String(a.l.textbook||'').localeCompare(String(b.l.textbook||''))||((a.l.order_index||0)-(b.l.order_index||0)));
  const lab=l=>((l.textbook||'').trim()?(l.textbook.trim()+'・'):'')+((l.title||'').trim()||('第'+(l.order_index||'')+'課'));
  const g={lv:'課本（平台上的課，練這一課生詞裡的字）',course:true,stages:ls.map(x=>['L:'+x.l.id,lab(x.l),x.n])};
  if(HZ_LIST[0]&&HZ_LIST[0].course)HZ_LIST[0]=g;else if(g.stages.length)HZ_LIST.unshift(g);
  g.stages.forEach(s=>{HZ_NAME[s[0]]='課本・'+s[1];if(HZ_STAGES.indexOf(s[0])<0)HZ_STAGES.push(s[0]);});
}
function renderHanzi(){
  const body=$('#panel-hanzi');if(!body)return;
  try{hzSyncCourse();}catch(e){}
  const tasks=(S.hanziTasks||[]).slice().sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||'')));
  const chip=(t,s)=>{/* HANZI_V3 */
    const got=hzStars(s,t.diff,t.fam);
    if(hzDone(t,s))return '<span class="badge" style="background:#E1F0E8;color:#1F6A54">✓ '+snm(s.name)+' '+'★'.repeat(got)+'</span>';
    const dd=hwDaysTo(t.due_date);
    if(dd!=null&&dd<0)return '<span class="badge badge-overdue">'+snm(s.name)+' 逾期 '+(-dd)+' 天</span>';
    return '<span class="badge'+(dd!=null&&dd<=2?' badge-soon':'')+'">'+snm(s.name)+(got?(' 目前 '+'★'.repeat(got)):' 還沒完成')+'</span>';};
  /* HWROW_V1580 Quinn 選的版本：一份作業一行，學生名字收在裡面點開才看。
     列的樣子跟翻牌、寫字共用 teacher-app.js 的 hwItemHtml，三種才會長得一樣；
     teacher-app.js 沒載到的時候退回原本那種一整塊的排法，這一頁照樣開得起來。 */
  const taskHtml=tasks.length?tasks.map(t=>{
    const who=lessonTargets(t).filter(hzLive);
    const done=who.filter(s=>hzDone(t,s)).length;
    const body='<div class="hint" style="margin-bottom:6px">'
      +esc(HZ_NAME[t.fam]||t.fam)+'・'+esc(HZ_DIFF[t.diff]||'')+'・至少 '+(Number(t.min_stars)||1)+' 星</div>'
      +(who.map(s=>chip(t,s)).join('')||'<span class="muted">這份作業沒有指派給在學中的學生</span>');
    if(typeof hwItemHtml==='function')
      return hwItemHtml({ic:'🀄',title:t.title||((HZ_NAME[t.fam]||t.fam)+'・'+(HZ_DIFF[t.diff]||'')),
        due:t.due_date,done:done,n:who.length,del:'hzDel',id:t.id,body:body});
    return '<div class="dash-row" style="flex-wrap:wrap;align-items:flex-start">'
      +'<b>'+esc(t.title||((HZ_NAME[t.fam]||t.fam)+'・'+(HZ_DIFF[t.diff]||'')))+'</b>'
      +'<span class="muted" style="font-size:12px">'+(t.due_date?('截止 '+esc(t.due_date)):'沒有截止日')+'</span>'
      +'<span class="grow"></span><span class="muted" style="font-size:13px">完成 '+done+'／'+who.length+'</span>'
      +'<button class="btn btn-sm btn-ghost" data-act="hzDel" data-id="'+esc(t.id)+'">刪除</button>'
      +'<div style="flex-basis:100%;margin-top:6px;display:flex;flex-wrap:wrap;gap:6px">'+body+'</div></div>';
  }).join(''):'';
  /* 三種都沒有才講一句話，不然每一種各講一句又是廢話 */
  const hzSecHtml=taskHtml||(((S.gameTasks||[]).length||(S.writeTasks||[]).length)?''
    :'<div class="muted" style="padding:6px 2px">還沒有指派任何作業。</div>');
  const stus=(S.students||[]).filter(hzLive).slice().sort((a,b)=>{const x=hzDocOf(a),y=hzDocOf(b);return String((y&&y.updated_at)||'').localeCompare(String((x&&x.updated_at)||''))||stuNameCmp(a,b);});
  /* ══════ HZLEAN_V1421 整欄都是空的就不要畫 ══════
     Quinn：「我覺得這些太亂了，不需要那麼多資訊在這裡吧」。她的截圖裡十二位學生
     全部都還沒玩過，八欄表格有七欄整欄空白，卻還是撐在那裡。
     改成先把每一格算出來，再把「所有人都沒有值」的欄整欄拿掉；
     有人開始玩了，那一欄就自己長回來，不用改程式。
     HZTB_V1415 的 data-l（手機上用 td::before 印欄位名）照樣每一格都帶。 */
  const COLS=[
    ['學生',''],['最近玩',''],['等級',''],['課本學會',''],['待複習',''],
    ['闖關星星',''],['回想關正確率',''],['最常錯的字',' style="font-size:20px;letter-spacing:2px"']];
  const cells=stus.map(s=>{const d=hzDocOf(s);const r=(d&&d.rec)||null;
    if(!r)return {name:snm(s.name),v:null};
    const sm=k=>Object.values((r.stars&&r.stars[k])||{}).reduce((a,b)=>a+(Number(b)||0),0);
    const rc=r.recall||{};const rate=rc.done?(Math.round(rc.ok/rc.done*100)+'%（'+rc.done+' 題）'):'';
    const wr=Object.entries(r.wrong||{}).sort((a,b)=>b[1]-a[1]);
    const hard=(wr.length?wr.slice(0,8).map(x=>x[0]+(x[1]>1?'<sub style="font-size:11px;color:#B4364A">×'+x[1]+'</sub>':'')):Object.entries(r.hard||{}).sort((a,b)=>((b[1]&&b[1].miss)||0)-((a[1]&&a[1].miss)||0)).slice(0,6).map(x=>x[0])).join(' ');
    const today=new Date().toISOString().slice(0,10);const rv=Object.values(r.review||{});const rvDue=rv.filter(x=>x&&x.due<=today).length;
    const learned=Object.values(r.course||{}).reduce((a,c)=>a+Object.keys((c&&c.m)||{}).length,0);
    const st=sm('easy')+sm('normal')+sm('hard');
    return {name:snm(s.name),v:[
      snm(s.name),
      hzWhen(d.updated_at),
      (r.xp?hzLevel(r.xp)+'<br><span class="muted" style="font-size:12px">'+r.xp+' XP</span>':''),
      (learned?learned+' 個':''),
      (rv.length?(rv.length+' 個'+(rvDue?'<br><span class="badge badge-soon">今天 '+rvDue+'</span>':'')):''),
      (st?sm('easy')+'／'+sm('normal')+'／'+sm('hard'):''),
      rate,
      hard]};});
  // 前兩欄（學生、最近玩）一定留著；其他欄只要有人有值才留
  /* HZCOL_V1423 本來這裡會把「整欄都空」的欄位藏起來，Quinn：「我覺得這些都需要出現在這啊」
     「隔出太多的空位了吧」——藏起來之後只剩兩欄，右邊空一大片，反而更難看，
     而且她要看得到這一頁到底會記哪幾件事。八欄一律留著，沒有值的格子寫「—」。 */
  const nKeep=COLS.length;
  const thead=COLS.map(c=>'<th>'+c[0]+'</th>').join('');
  const rows=cells.map(x=>{
    if(!x.v)return '<tr><td data-l="學生">'+x.name+'</td><td colspan="'+(nKeep-1)+'" class="muted" data-l="進度">還沒玩過</td></tr>';
    return '<tr>'+COLS.map((c,i)=>'<td data-l="'+c[0]+'"'+c[1]+'>'+(x.v[i]||'—')+'</td>').join('')+'</tr>';}).join('');
  const tbW='min-width:720px;width:100%';
  body.innerHTML='<div class="section-head"><h2>🀄 漢字闖關</h2>'/* HZLEAN_V1421 副標刪掉 */
    /* ══════ GAMEMENU_V1420 兩顆「開啟…↗」合成一個選單 ══════
       Quinn：「我覺得這個太奇怪了」。原本標題列右邊是三顆：
       「開啟字族工坊 ↗」「開啟生詞遊戲 ↗」「＋ 指派作業」。
       前兩顆同一個樣式、同樣以「開啟」開頭、同樣收在 ↗，一眼看過去像同一顆印了兩次，
       而且這一頁底下只講字族工坊，生詞遊戲在這裡沒有任何資料卻佔同等大小的位置。
       合成一個 mini-menu 之後，標題列只剩「＋ 指派作業」一顆真正的動作鈕。
       mini-menu／mini-pop 是後台本來就有的樣式（teacher-app.js 也有
       <summary class="btn btn-sm">⋯ 更多</summary> 這種用法），點外面會自己收起來。 */
    +'<span class="grow"></span>'
    +'<details class="mini-menu"><summary class="btn btn-sm">開啟遊戲 ▾</summary><div class="mini-pop">'
    +'<a class="btn btn-sm" href="hanzi.html" target="_blank" rel="noopener">🀄 漢字闖關 ↗</a>'
    +'<a class="btn btn-sm" href="games.html" target="_blank" rel="noopener">🎲 生詞遊戲 ↗</a>'
    +'</div></details>'
    +'<button class="btn btn-sm btn-accent" data-act="'+((typeof H==='object'&&H&&typeof H.hzPickKind==='function')?'hzPickKind':'hzNew')+'">＋ 指派作業</button></div>'
    +'<div class="card"><h3 style="margin:0 0 8px">作業</h3>'/* LEANHW_V1579 顏色的解釋拿掉：綠色打勾、紅色逾期本來就看得懂 *//* HZLEAN_V1421 沒有作業就不要解釋顏色 */+hzSecHtml
    /* GAMEHW_V1553 生詞翻牌作業那一塊。程式在 teacher-app.js（gtCardHtml），
       這裡只負責把它放進畫面——漢字遊戲的程式不混進後台、後台的程式也不混進這裡。
       teacher-app.js 沒載到的時候就當作沒有，這一頁照樣開得起來。 */
    /* HWONE_V1577 翻牌和寫字那兩段由 teacher-app.js（gtCardHtml／wtCardHtml）填進這個洞，
       跟漢字遊戲作業同在一張卡裡。漢字遊戲的程式不混進後台、後台的程式也不混進這裡。
       teacher-app.js 沒載到的時候這個洞就是空的，這一頁照樣開得起來。 */
    +'<div data-hwmore="1"></div></div>'
    +'<div class="card" style="margin-top:14px"><h3 style="margin:0 0 8px">學生進度</h3>'
    /* HZLEAN_V1421 三句話的名詞解釋收起來，要看再點開 */
    +'<details style="margin-bottom:8px"><summary class="hint" style="cursor:pointer;display:list-item;width:fit-content">欄位說明</summary>'
    +'<div class="hint" style="margin-top:6px">課本學會＝在「課本」練習裡寫對也用對的字。待複習＝寫錯或選錯、排了 1／3／7／15 天複習的字。最常錯的字：右下角的 ×2 是錯了幾次，上課可以先帶這些字。</div></details>'
    +'<div style="overflow-x:auto"><table class="hz-tb" style="'+tbW+'"><thead><tr>'+thead+'</tr></thead><tbody>'
    +(rows||'<tr><td colspan="'+nKeep+'" class="muted">還沒有學生</td></tr>')+'</tbody></table></div></div>';
}
H.hzNew=()=>{
  /* HZWHO_V1575 Quinn：「已經休學，幹嘛還要放在這裡？」「還有這邊也有團班的學生，
     爲什麼不有『團班』的選項？」
     這份名單本來是把所有人一次攤開——休學的、預約的全列出來，四十幾個人一片牆，
     而且沒有辦法一次指派給一整個團班。
     翻牌作業和寫字作業早就有這一套了（STUOFF_V742 ＋ STUFIND_V1559），這裡補齊：
       ・休學／預約／試學預設收起來，要看按「👀 也顯示休學／預約」
       ・打字找人（越南名字不打聲調也找得到）
       ・一排團班按鈕，按一下就只指派給那一班
     「全選」也改成只勾看得到的，不會偷偷勾到收起來的休學生。 */
  /* HZWHO_V1575 Quinn：「我也沒看到我的測試帳號出現在這邊，這樣我怎麽去測試？」
     這一份名單本來寫死 !s.is_test，把她的「美娟（測試）」整個濾掉了——
     跟我在翻牌作業犯過的是同一個錯。測試帳號要看得到（標 🧪），而且不預先勾起來，
     要測的時候自己勾。 */
  const live=(S.students||[]).filter(s=>s&&!s.deleted_at);
  const rank=(x)=>{if(x.is_test)return 1;const e=enrollOf(x);
    return e==='active'?0:(e==='trial'?2:(e==='reserved'?3:4));};
  const checks=live.slice().sort((a,b)=>rank(a)-rank(b)||stuNameCmp(a,b)).map(s=>{
    const en=enrollOf(s),on=(en==='active'&&!s.is_test);
    const show=on||s.is_test;
    return '<label class="qzw-s"'+(show?'':' data-off="1"')+'>'
      +'<input type="checkbox" class="hz-stu" value="'+esc(s.id)+'"'+(on?' checked':'')+'>'
      +'<span>'+snm(s.name)+'</span>'
      +(s.is_test?'<i>🧪 測試</i>':(on?'':'<i>（'+({trial:'試學',reserved:'預約',paused:'休學'}[en]||'')+'）</i>'))
      +'</label>';}).join('');
  const offN=live.filter(s=>!(enrollOf(s)==='active'&&!s.is_test)&&!s.is_test).length;
  const grpBtns=(function(){
    try{
      const gs=(typeof groupsList==='function')?groupsList():[];
      const rows=gs.map(g=>{
        const n=live.filter(s=>enrollOf(s)==='active'&&!s.is_test&&stuGroups(s).indexOf(g)>=0).length;
        return n?('<button class="btn btn-sm" type="button" data-act="hzGrp" data-id="'+esc(g)+'">👥 '+esc(g)+'（'+n+'）</button>'):'';
      }).filter(Boolean);
      if(!rows.length)return '';
      return '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:8px">'
        +'<span class="hint">整班指派：</span>'+rows.join('')
        +'<span class="hint">按一下＝只指派給那一班</span></div>';
    }catch(e){return '';}
  })();
  const d=new Date();d.setDate(d.getDate()+7);
  const def=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  openModal('<div class="modal" style="max-width:640px"><div class="modal-head"><h3>🀄 指派漢字遊戲作業</h3><button class="x" data-act="closeModal">×</button></div>'
   /* HZWORD_V1574 Quinn：「其實這邊的設計我看得不太懂欸」「設計得太亂了」。
      兩個毛病分開修。
      看不懂：整張表單用的都是遊戲自己的詞（關卡、星、拼），老師腦袋裡想的是「哪一課」。
        → 最上面加一句話講清楚一輪是什麼，欄位名稱全部換成人話。
      太亂：本來是一個兩欄的 form-grid，左右配對是隨機的
        （「要練哪一課」配「難度」、「幾顆星」配「截止日」），
        而且有的欄位底下有說明、有的沒有，兩欄高度對不齊，截止日就浮在半空中。
        → 改成三段，每段一個小標題：練什麼／怎麼練／給誰・什麼時候。
           並排的兩個欄位一定是同一類、說明都只有一行，高度才對得齊。
      欄位 id 和存出去的值完全沒動（hzSave 照舊讀 hz-fam／hz-diff／hz-min／hz-due／hz-title）。 */
   +'<div class="modal-body">'
   +'<div class="hint" style="margin-bottom:4px;line-height:1.7">一輪最多 <b>8 個字</b>，學生要走三步：<b>①拼</b>（看部件組字）→ <b>②寫</b>（默寫）→ <b>③用</b>（句子挖空）。</div>'

   +'<div class="hz-sec">① 練什麼</div>'
   +'<div class="field full"><label>要練哪一課的字</label>'
   +'<input id="hz-fam-q" type="search" placeholder="先搜尋：打課本名、課名或關卡名（例如「時代華語一」「第三課」「門」）" style="width:100%;margin-bottom:6px">'
   +'<select id="hz-fam">'+HZ_LIST.map(L=>'<optgroup label="'+esc(L.lv)+'">'+L.stages.map((s,i)=>'<option value="'+esc(s[0])+'">'+(i+1)+'・'+esc(s[1])+(s[2]?'（'+s[2]+' 字）':'')+'</option>').join('')+'</optgroup>').join('')+'</select></div>'

   +'<div class="hz-sec">② 怎麼練</div>'
   +'<div class="form-grid">'
   +'<div class="field"><label>第一步「拼」的難度</label><select id="hz-diff">'
   +'<option value="easy">入門（有拼音提示）</option>'
   +'<option value="normal" selected>進階（只給詞）</option>'
   +'<option value="hard">高手（只給詞、限時）</option></select>'
   +'<div class="hint" style="margin-top:4px">只影響①拼，作業不會變長。</div></div>'
   +'<div class="field"><label>要做到什麼程度</label><select id="hz-min">'
   +'<option value="1">1 顆星・過關就好（約學會三成）</option>'
   +'<option value="2" selected>2 顆星・約學會六成</option>'
   +'<option value="3">3 顆星・約學會九成</option></select>'
   +'<div class="hint" style="margin-top:4px">「學會」＝那個字寫對又用對。</div></div>'
   +'</div>'

   +'<div class="hz-sec">③ 給誰、什麼時候</div>'
   +'<div class="form-grid">'
   +'<div class="field"><label>截止日</label><input id="hz-due" type="date" value="'+def+'" min="2000-01-01" max="2100-12-31"></div>'
   +'<div class="field"><label>作業名稱 <span class="hint">不填會自動取名</span></label><input id="hz-title" placeholder=""></div>'
   +'</div>'
   +'<div class="field full"><label>指派給誰</label>'
   +grpBtns
   +'<div style="display:flex;gap:6px;margin-bottom:8px;flex-wrap:wrap;align-items:center">'
   +'<button class="btn btn-sm" type="button" data-act="hzStuAll">✔ 全選看得到的</button>'
   +'<button class="btn btn-sm" type="button" data-act="hzStuNone">✕ 全部取消</button>'
   +(offN?('<button class="btn btn-sm" type="button" data-act="stuOffToggle">👀 也顯示休學／預約（'+offN+'）</button>'):'')
   +((typeof stuFindBox==='function')?stuFindBox(live):'')+'</div>'
   +'<div class="qzw-stus off-hide">'+(checks||'<span class="muted">還沒有學生</span>')+'</div></div></div>'
   +'<div class="modal-foot"><button class="btn btn-ghost" data-act="closeModal">取消</button><span style="flex:1"></span>'
   +'<button class="btn btn-primary" data-act="hzSave">📤 指派出去</button></div></div>');};
/* HZWHO_V1575 只勾看得到的，收起來的休學生不會被偷偷勾到 */
H.hzStuAll=()=>{document.querySelectorAll('.hz-stu').forEach(c=>{
  const l=c.closest('label');if(l&&l.offsetParent===null)return;c.checked=true;});};
/* HZWHO_V1575 按一個團班＝只指派給那一班（先全部取消，再勾那一班在學中的人） */
H.hzGrp=(g)=>{
  const ids=(S.students||[]).filter(s=>s&&!s.deleted_at&&!s.is_test&&enrollOf(s)==='active'
    &&stuGroups(s).indexOf(g)>=0).map(s=>s.id);
  document.querySelectorAll('.hz-stu').forEach(c=>{c.checked=ids.indexOf(c.value)>=0;});
  try{toast('已選「'+g+'」的 '+ids.length+' 位學生');}catch(e){}
};
H.hzStuNone=()=>{document.querySelectorAll('.hz-stu').forEach(c=>{c.checked=false;});};
H.hzSave=async()=>{
  const ids=[].slice.call(document.querySelectorAll('.hz-stu:checked')).map(c=>c.value);
  if(!ids.length)return toast('請至少選一位學生');
  const _v=(id)=>{const e=document.getElementById(id);return e?String(e.value||'').trim():'';};
  const fam=_v('hz-fam'),diff=_v('hz-diff')||'normal',min=Number(_v('hz-min'))||1,due=_v('hz-due');
  if(HZ_STAGES.indexOf(fam)<0)return toast('請選一個關卡');
  const title=_v('hz-title')||((HZ_NAME[fam]||fam)+'・'+HZ_DIFF[diff]+'・'+min+' 星');
  const btn=document.querySelector('[data-act="hzSave"]');if(btn){btn.disabled=true;btn.textContent='指派中…';}
  try{await ensureAuthFresh();
    const row={kind:'hanzitask',title:title,fam:fam,diff:diff,min_stars:min,due_date:due,assigned_ids:ids,created_at:new Date().toISOString()};
    row.read_uids=ruCalc(row);
    await DB.insert('lessons',row);
    await loadAll();closeModal();render();toast('已指派給 '+ids.length+' 位學生'+(due?('，截止 '+due):''));
  }catch(e){if(btn){btn.disabled=false;btn.textContent='📤 指派出去';}toast('指派失敗：'+((e&&e.message)||e));}};
H.hzDel=async(id)=>{const t=(S.hanziTasks||[]).find(x=>x.id===id);if(!t)return;
  const b=document.querySelector('[data-act="hzDel"][data-id="'+id+'"]');
  if(b&&!b.dataset.sure){b.dataset.sure='1';b.textContent='再按一次確定刪除';b.classList.add('btn-danger');setTimeout(()=>{if(b){delete b.dataset.sure;b.textContent='刪除';b.classList.remove('btn-danger');}},4000);return;}
  /* HWDEL_V1581 共用 teacher-app.js 那一支（先拿掉再寫出去，不重讀整個資料庫）。
     teacher-app.js 沒載到的時候退回原本的做法，功能照樣在，只是比較慢。 */
  if(typeof hwDelTask==='function'){await hwDelTask('hanziTasks',id);return;}
  try{await ensureAuthFresh();await DB.update('lessons',id,{deleted_at:new Date().toISOString()});await loadAll();render();toast('已刪除這份作業');}
  catch(e){toast('刪除失敗：'+((e&&e.message)||e));}};
/* ══════ HANZI_V1 end ══════ */

/* 指派作業的關卡清單很長：上面的搜尋框可以縮小範圍 */
document.addEventListener('input',e=>{if(!e.target||e.target.id!=='hz-fam-q')return;const kw=e.target.value.trim();const sel=document.getElementById('hz-fam');if(!sel)return;let first=null;
  sel.querySelectorAll('optgroup').forEach(g=>{let any=false;g.querySelectorAll('option').forEach(o=>{const ok=!kw||o.textContent.includes(kw)||g.label.includes(kw);o.hidden=!ok;o.disabled=!ok;if(ok){any=true;if(!first)first=o;}});g.hidden=!any;});
  if(first&&sel.selectedOptions[0]&&sel.selectedOptions[0].hidden)sel.value=first.value;});
/* ---------- 接到後台上 ---------- */
function injectDom(){
  if (!document.getElementById('hz-css')){
    const st = document.createElement('style'); st.id = 'hz-css';
    st.textContent = ".hz-tb{border-collapse:collapse;font-size:14px}.hz-tb th{text-align:left;font-weight:500;color:var(--muted,#667);border-bottom:1px solid #dde3ea;padding:6px 8px;white-space:nowrap}.hz-tb td{border-bottom:1px solid #eef1f5;padding:8px;vertical-align:top}@media(max-width:820px){.hz-tb{min-width:0!important;width:100%!important;display:block}.hz-tb thead{display:none}.hz-tb tbody,.hz-tb tr,.hz-tb td{display:block;width:auto}.hz-tb tr{border:1px solid #E3E8EF;border-radius:10px;background:#fff;padding:9px 11px;margin-bottom:9px}.hz-tb td{border-bottom:0!important;padding:3px 0;display:flex;gap:10px;align-items:baseline}.hz-tb td::before{content:attr(data-l);flex:0 0 94px;color:var(--muted,#667);font-size:12.5px;font-weight:600}.hz-tb td:first-child{display:block;font-weight:700;font-size:15px;padding:0 0 7px;margin-bottom:5px;border-bottom:1px solid #E3E8EF!important}.hz-tb td:first-child::before{display:none}}"; document.head.appendChild(st);
  }
  if (!document.querySelector('.sidenav .tab[data-id="hanzi"]')){
    const after = document.querySelector('.sidenav .tab[data-id="lessons"]');
    if (after) after.insertAdjacentHTML('afterend', "<button class=\"tab\" data-act=\"tab\" data-id=\"hanzi\" data-group=\"students\" title=\"漢字遊戲\"><span class=\"e\"><svg class=\"nv-i\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"2.5\"/><path d=\"M12 7v10M8 10h8M8.5 14.5h7\"/></svg></span><span class=\"lab\">漢字遊戲</span></button>");
  }
  if (!document.getElementById('panel-hanzi')){
    const give = document.getElementById('panel-give') || document.querySelector('section.panel');
    if (give) give.insertAdjacentHTML('afterend', '<section id="panel-hanzi" class="panel hide"></section>');
  }
  /* 頂部選單：還沒畫出來就改 TNAV，已經畫出來就直接插一顆 */
  try{
    const g = (typeof TNAV !== 'undefined') && TNAV.find(x => x && x.sub && x.sub.some(s => s[0] === 'lessons'));
    if (g && !g.sub.some(s => s[0] === 'hanzi')){
      const i = g.sub.findIndex(s => s[0] === 'lessons'); g.sub.splice(i + 1, 0, ['hanzi', '🀄 漢字遊戲', '']);
    }
  }catch(e){}
  const tn = document.querySelector('#tnav .tn-p button[data-id="lessons"]');
  if (tn && !document.querySelector('#tnav .tn-p button[data-id="hanzi"]'))
    tn.insertAdjacentHTML('afterend', '<button type="button" data-act="tab" data-id="hanzi">🀄 漢字遊戲<span class="tn-n" data-from=""></span></button>');
}
/* 資料：漢字作業從課程清單分出來、學生的遊戲紀錄從成績分出來 */
function splitHz(){
  const raw = (S.rawLessons && S.rawLessons.length) ? S.rawLessons : (S.lessons || []);
  S.hanziTasks = raw.filter(x => x && x.kind === 'hanzitask' && !x.deleted_at);
  S.lessons = (S.lessons || []).filter(x => !x || x.kind !== 'hanzitask');
  const rs = S.results || [];
  const mine = rs.filter(x => x && x.kind === 'hanzi');
  if (mine.length || !S.hanzis) S.hanzis = mine.length ? mine : (S.hanzis || []);
  S.results = rs.filter(x => !x || x.kind !== 'hanzi');
  try{
    if (typeof IS_OWNER !== 'undefined' && !IS_OWNER){
      const ids = new Set((S.students || []).map(s => s.id)), uids = new Set((S.students || []).map(s => s.uid).filter(Boolean));
      S.hanzis = S.hanzis.filter(r => ids.has(r.student_id) || (r.uid && uids.has(r.uid)));
    }
  }catch(e){}
}
const _split = window.splitResults;
if (typeof _split === 'function'){
  window.splitResults = function(d){ const r = _split.apply(this, arguments); try{ S.hanzis = (d || []).filter(x => x && x.kind === 'hanzi'); splitHz(); }catch(e){} return r; };
}
/* HZREG：後台「線上課 → 會員」每一位會員那一列，加上他玩漢字遊戲的情形 */
const HZ_XPLV = [[0, '漢字學徒'], [300, '拼字工匠'], [1000, '字族達人'], [2500, '字源學者'], [5000, '漢字大師']];
function hzMemBit(d){
  const r = d && d.rec;
  if (!r) return '<span class="mem-bit" style="color:var(--muted)">🀄 還沒玩過漢字遊戲</span>';
  let lv = 0; HZ_XPLV.forEach((x, i) => { if ((r.xp || 0) >= x[0]) lv = i; });
  const found = Object.keys(r.found || {}).length + Object.values(r.course || {}).reduce((a, c) => a + Object.keys((c && c.m) || {}).length, 0);
  const t = new Date(), today = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
  const due = Object.values(r.review || {}).filter(x => x && x.due && x.due <= today).length;
  const weak = Object.entries(r.wrong || {}).sort((a, b) => b[1] - a[1]).slice(0, 5).map(x => x[0]).join('');
  const last = String(r.lastAt ? new Date(r.lastAt).toISOString() : (d.updated_at || '')).slice(0, 10);
  return '<span class="mem-bit">🀄 漢字遊戲 ' + esc(HZ_XPLV[lv][1]) + '・' + (r.xp || 0) + ' XP・會 ' + found + ' 字' + (due ? '・待複習 ' + due : '') + (weak ? '・常錯 ' + esc(weak) : '') + (last ? '・最後玩 ' + esc(last) : '') + '</span>';
}
const _memRow = window.memRowHtml;
if (typeof _memRow === 'function') window.memRowHtml = function(m){
  let h = _memRow.apply(this, arguments);
  try{ const d = (S.hanzis || []).find(x => x && m && m.uid && x.uid === m.uid); h = h.replace('</i></span><span class="oc-b">', hzMemBit(d) + '</i></span><span class="oc-b">'); }catch(e){}
  return h;
};
const _render = window.render;
if (typeof _render === 'function'){
  window.render = function(){
    try{ injectDom(); }catch(e){}
    try{ const hz = (S.lessons || []).filter(x => x && x.kind === 'hanzitask');
      if (hz.length){ S.hanziTasks = hz.filter(x => !x.deleted_at); S.lessons = S.lessons.filter(x => !x || x.kind !== 'hanzitask'); } }catch(e){}
    const r = _render.apply(this, arguments);
    try{ if (S.tab === 'hanzi'){ renderHanzi(); try{ navSibApply(); }catch(e){} } }catch(e){ console.error(e); }
    return r;
  };
}
const _hw = window.hwPending;
if (typeof _hw === 'function'){
  window.hwPending = function(){
    const out = _hw.apply(this, arguments);
    try{
      if (out.some(x => x && x.kind === '漢字遊戲')) return out;
      const live = s => s && !s.deleted_at && !s.is_test && enrollOf(s) !== 'paused';
      (S.hanziTasks || []).forEach(t => { if (!t || t.deleted_at) return;
        lessonTargets(t).filter(live).forEach(s => { if (hzDone(t, s)) return;
          out.push({sid:s.id, name:s.name || '', what:t.title || t.fam, lid:t.id, kind:'漢字遊戲', due:t.due_date || '', draft:hzStars(s, t.diff, t.fam) > 0, days:hwDaysTo(t.due_date || '')}); }); });
      out.sort((a, b) => {
        const ra = (a.days == null) ? 2 : (a.days < 0 ? 0 : 1), rb = (b.days == null) ? 2 : (b.days < 0 ? 0 : 1);
        if (ra !== rb) return ra - rb;
        if (a.days != null && b.days != null && a.days !== b.days) return a.days - b.days;
        return String(a.name).localeCompare(String(b.name)); });
    }catch(e){}
    return out;
  };
}
window.renderHanzi = renderHanzi;
try{ injectDom(); }catch(e){}
/* 如果後台已經先把資料載好、畫面也畫了，補做一次 */
try{ if ((S.students || []).length || (S.lessons || []).length){ splitHz(); render(); } }catch(e){}
})();

/* ══════ GRPNEW_V1953 團班新同學自動拿到之前發給團班的漢字作業 ══════
   Quinn：「團班能不能如果是學生新加入進去，可以直接發佈之前這個團班發佈的內容」
   一般課文、作業簿用「發佈給團班」本來就會自動給新同學（READUID_V973 存學生時重算）。
   漏掉的是漢字遊戲這三種作業（漢字闖關、翻牌配對、寫字）：按「👥 團班」只是把當下的人勾起來，
   存的是一個一個人，之後加入的同學就拿不到。改成：
   1. 指派時，如果某個團班「在學中的人全部都勾了」，就同時記下這個團班（assigned_groups）。
   2. 之後每次存學生（新增、改團班），順手把團班裡還不在名單上的新同學補進去，
      老師那邊的進度表也會出現他。 */
(function(){
  if (!window.DB || DB.__grpNew) return; DB.__grpNew = true;
  var KINDS = { hanzitask:1, gametask:1, writetask:1, quiz:1 };/* QZGRP_V1964 隨堂小考也一樣：整班都勾＝發給團班 */
  function actives(){ return (S.students || []).filter(function(s){ return s && !s.deleted_at && !s.is_test && enrollOf(s) === 'active'; }); }
  function byGroup(){ var m = {}; actives().forEach(function(s){ stuGroups(s).forEach(function(g){ (m[g] = m[g] || []).push(s.id); }); }); return m; }
  var _ins = DB.insert;
  DB.insert = async function(table, obj){
    try {
      if (table === 'lessons' && obj && KINDS[obj.kind] && !(obj.assigned_groups || []).length && (obj.assigned_ids || []).length){
        var set = {}; obj.assigned_ids.forEach(function(i){ set[i] = 1; });
        var m = byGroup(), pick = Object.keys(m).filter(function(g){ return m[g].length && m[g].every(function(i){ return set[i]; }); });
        if (pick.length){ obj.assigned_groups = pick; if (typeof ruCalc === 'function') obj.read_uids = ruCalc(obj); }
      }
    } catch(e){}
    return _ins.apply(this, arguments);
  };
  async function grpFill(){
    var seen = {}, rows = [];
    [S.rawLessons, S.lessons, S.hanziTasks, S.gameTasks, S.writeTasks].forEach(function(a){ (a || []).forEach(function(x){ if (x && x.id && !seen[x.id]){ seen[x.id] = 1; rows.push(x); } }); });
    var m = byGroup();
    for (var i = 0; i < rows.length; i++){
      var l = rows[i]; if (!KINDS[l.kind] || l.deleted_at || !(l.assigned_groups || []).length) continue;
      var cur = (l.assigned_ids || []).slice(), add = [];
      l.assigned_groups.forEach(function(g){ (m[g] || []).forEach(function(id){ if (cur.indexOf(id) < 0 && add.indexOf(id) < 0) add.push(id); }); });
      if (!add.length) continue;
      var ids = cur.concat(add);
      try { await DB.update('lessons', l.id, { assigned_ids: ids }); rows.filter(function(x){ return x.id === l.id; }).forEach(function(x){ x.assigned_ids = ids; });
        [S.rawLessons, S.lessons, S.hanziTasks, S.gameTasks, S.writeTasks].forEach(function(a){ (a || []).forEach(function(x){ if (x && x.id === l.id) x.assigned_ids = ids; }); }); } catch(e){}
    }
  }
  if (typeof window.ruSync === 'function'){
    var _rs = window.ruSync;
    window.ruSync = async function(){ try { await grpFill(); } catch(e){} return _rs.apply(this, arguments); };
  }
})();

/* ══════ FEELOCK_V1958 每一堂記下當時的單價，之後改單價不會重算舊課 ══════
   Quinn：「舊學生要保留原本的，不要亂調整」→「ok」（記一堂課的當下就把那堂的價錢存起來）。
   以前每一堂都用「學生資料裡現在的單價」重算，改了單價，以前上過的課也跟著變。
   改成：上課記錄每一筆多存一個 fee_lock：
     · {u:單價, hr:是否按小時}——之後用這個單價算（時數改了照樣按時數算）
     · {amt:金額}——當時套到團班級距，就固定這個金額
   「這堂另外講好的價錢」（fee_override）照舊最優先。
   沒有 fee_lock 的舊記錄：主帳號打開後台時，用「現在的單價」補上一次（之後就固定了）。 */
(function(){
  if (!window.DB || DB.__feeLock) return; DB.__feeLock = true;
  var oT = window.eTuition, oH = window.eHourly, oF = window.lessonFee;
  if (typeof oT !== 'function' || typeof oH !== 'function' || typeof oF !== 'function') return;
  function L(e){ var x = e && e.fee_lock; return (x && typeof x === 'object') ? x : null; }
  function hasOvr(e){ return e && e.fee_override != null && e.fee_override !== '' && !isNaN(Number(e.fee_override)); }
  window.eTuition = function(s, e){ var x = L(e); if (x && x.u != null && x.u !== '') return x.u; return oT(s, e); };
  window.eHourly = function(s, e){ var x = L(e); if (x && typeof x.hr === 'boolean') return x.hr; return oH(s, e); };
  window.lessonFee = function(s, e){ if (!hasOvr(e)){ var x = L(e); if (x && x.amt != null && !isNaN(Number(x.amt))) return Number(x.amt); } return oF(s, e); };
  /* 算出這一堂現在該鎖的價錢（用還沒鎖之前的算法） */
  function lockOf(s, e){
    try {
      if (!s || !e || L(e) || hasOvr(e)) return null;
      /* SINGLEFEE_V1986 單堂付費的期間：鎖單堂價，不鎖班級級距 */
      if (Array.isArray(s.fee_spans) && typeof eIsGrp === 'function' && eIsGrp(s, e)){ var d0 = String(e.date || ''); var sp = s.fee_spans.find(function(x){ return x && x.amt != null && !isNaN(Number(x.amt)) && d0 >= String(x.from || '') && (!x.to || d0 <= x.to); }); if (sp) return { amt: Number(sp.amt), at: new Date().toISOString().slice(0, 10) }; }
      var ti = (typeof eIsGrp === 'function' && eIsGrp(s, e) && typeof tierInfoOf === 'function') ? tierInfoOf(s) : null;
      if (ti){ var h = logHours(e); if (h != null){ var m = ti.tiers.find(function(x){ return Math.abs(Number(x.h) - h) < 0.01; }); if (m) return { amt: Number(m.amt), at: new Date().toISOString().slice(0, 10) }; } }
      var u = oT(s, e); if (u == null || u === '' || isNaN(Number(u))) return null;
      return { u: Number(u), hr: !!oH(s, e), at: new Date().toISOString().slice(0, 10) };
    } catch(err){ return null; }
  }
  function lockLog(s, log){ var n = 0; (log || []).forEach(function(e){ var k = lockOf(s, e); if (k){ e.fee_lock = k; n++; } }); return n; }
  /* 新記的課：存檔時順手鎖上 */
  var _up = DB.update;
  DB.update = async function(table, id, patch){
    try {
      if (table === 'students' && patch && Array.isArray(patch.class_log)){
        var cur = (S.students || []).find(function(x){ return x && x.id === id; }) || {};
        lockLog(Object.assign({}, cur, patch), patch.class_log);
      }
    } catch(e){}
    return _up.apply(this, arguments);
  };
  var _in = DB.insert;
  DB.insert = async function(table, obj){
    try { if (table === 'students' && obj && Array.isArray(obj.class_log)) lockLog(obj, obj.class_log); } catch(e){}
    return _in.apply(this, arguments);
  };
  /* 舊記錄補鎖：主帳號、資料讀好以後做一次 */
  var tries = 0;
  var iv = setInterval(async function(){
    tries++;
    if (tries > 900){ clearInterval(iv); return; }
    try { if (!IS_OWNER || !(S.students || []).length) return; } catch(e){ return; }
    clearInterval(iv);
    var list = (S.students || []).filter(function(s){ return s && s.id && !s.deleted_at && Array.isArray(s.class_log) && s.class_log.some(function(e){ return e && !L(e) && !hasOvr(e); }); });
    for (var i = 0; i < list.length; i++){
      var s = list[i];
      var log = s.class_log.map(function(e){ return Object.assign({}, e); });
      if (!lockLog(s, log)) continue;
      try { await _up.call(DB, 'students', s.id, { class_log: log }); s.class_log = log; } catch(e){}
    }
  }, 2000);
})();

/* ══════ QZGRP_V1964 隨堂小考「發佈給誰」加「👥 整班」按鈕 ══════
   Quinn：「1 跟 2 都可以，我要兩種……教師後台要如何操作那些也要給我寫清楚」
   後台「課堂活動 → 隨堂小考 → ＋建立隨堂小考」第 3 步本來只能一個一個勾學生。
   這裡在名單上面加一排「👥 000 班」「👥 001 班」…按一下就勾那一班在學中的同學；
   存檔時（上面 GRPNEW 那一段）會一併記成「發給這個團班」，之後新加入的同學也拿得到。 */
(function(){
  if (window.__qzGrp) return; window.__qzGrp = true;
  function groupsMap(){ var m = {}; (S.students || []).forEach(function(s){ if (!s || s.deleted_at || s.is_test || enrollOf(s) !== 'active') return; stuGroups(s).forEach(function(g){ (m[g] = m[g] || []).push(s.id); }); }); return m; }
  function inject(){
    var box = document.querySelector('#qzs-3 .qzw-stus'); if (!box || box.getAttribute('data-grp')) return; box.setAttribute('data-grp', '1');
    var m = groupsMap(), gs = Object.keys(m).sort(function(a, b){ return a.localeCompare(b, 'zh-Hant', {numeric:true}); }); if (!gs.length) return;
    var row = document.createElement('div'); row.style.cssText = 'display:flex;gap:7px;flex-wrap:wrap;align-items:center;margin:0 0 9px';
    row.innerHTML = '<span class="hint">整班：</span>' + gs.map(function(g){ return '<button type="button" class="btn btn-sm" data-qzg="' + esc(g) + '">👥 ' + esc(g) + ' 班（' + m[g].length + '）</button>'; }).join('');
    box.parentNode.insertBefore(row, box);
    row.addEventListener('click', function(e){ var b = e.target.closest('[data-qzg]'); if (!b) return; var ids = m[b.getAttribute('data-qzg')] || [];
      document.querySelectorAll('.quiz-stu').forEach(function(c){ c.checked = ids.indexOf(c.value) >= 0; });
      var c0 = document.querySelector('.quiz-stu'); if (c0) c0.dispatchEvent(new Event('change', {bubbles:true}));
      try { if (typeof qzStuCount === 'function') qzStuCount(); } catch(err){}
      try { toast('已選「' + b.getAttribute('data-qzg') + '」班的 ' + ids.length + ' 位同學'); } catch(err){} });
  }
  try { new MutationObserver(function(){ try { inject(); } catch(e){} }).observe(document.body, {childList:true, subtree:true}); } catch(e){}
})();

/* ══════ PSOVER_V1979 / PSODESIGN_V2000 Quinn：「這裡，可以幫我讓我看到詳細學生學過什麼內容，錯了什麼，做了什麼」「這裡設計太醜了」
   練習學生的詳細頁，在個人資料下面加一塊「學習總覽」：
   ① 數字卡：練習次數、題數、答對率、答錯過的詞
   ② 做過哪些練習（各種練習做了幾次、答對率長條）
   ③ 學過的詞（整齊的小卡：字、拼音、對/錯次數、他答了什麼）
   ④ 時間軸：每一天、每一次練習，直接列出錯在哪裡 ══════ */
(function psoInit(tries){
  if (typeof psDetail !== 'function' || typeof PS === 'undefined'){ if ((tries || 0) < 120) setTimeout(function(){ psoInit((tries || 0) + 1); }, 500); return; }
  var css = document.createElement('style');
  css.textContent = ''
    + '.pso{border:1px solid #E3E9F2;border-radius:18px;padding:20px 22px;background:#fff;box-shadow:0 2px 10px rgba(30,76,134,.05)}'
    + '.pso h3{margin:0 0 14px;font-size:18px;color:#1F2A44;display:flex;align-items:center;gap:8px}'
    + '.pso h4{margin:22px 0 10px;font-size:14px;font-weight:700;color:#5E6B86;letter-spacing:.04em;display:flex;align-items:center;gap:10px}'
    + '.pso h4:after{content:"";flex:1;height:1px;background:#EDF1F7}'
    + '.pso .kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}'
    + '.pso .kpi{background:#F6F8FC;border-radius:14px;padding:12px 14px}.pso .kpi .n{font-size:26px;font-weight:800;color:#1F2A44;line-height:1.1}.pso .kpi .l{font-size:12.5px;color:#6B7890;margin-top:4px}'
    + '.pso .kpi.g .n{color:#2F8F6B}.pso .kpi.r .n{color:#C2405A}'
    + '@media(max-width:640px){.pso .kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}'
    + '.pso .modes{display:flex;flex-direction:column;gap:8px;max-width:560px}.pso .mode{display:grid;grid-template-columns:120px 1fr 92px;align-items:center;gap:12px;font-size:14px;color:#1F2A44}'
    + '.pso .mode .bar{height:8px;border-radius:99px;background:#EDF1F7;overflow:hidden}.pso .mode .bar i{display:block;height:100%;border-radius:99px;background:#5B8DEF}'
    + '.pso .mode .pc{text-align:right;color:#5E6B86;font-size:13px}'
    + '.pso .flt{display:inline-flex;background:#F1F4F9;border-radius:999px;padding:3px;margin:0 0 12px}.pso .flt button{border:0;background:transparent;border-radius:999px;padding:5px 14px;font-size:13px;color:#5E6B86;cursor:pointer;font-family:inherit}'
    + '.pso .flt button.on{background:#fff;color:#1E4C86;font-weight:700;box-shadow:0 1px 3px rgba(0,0,0,.08)}'
    + '.pso .wds{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px}'
    + '.pso .wd{position:relative;border-radius:12px;padding:10px 12px 9px 14px;background:#fff;border:1px solid #E3E9F2;overflow:hidden}'
    + '.pso .wd:before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:#7CC3A0}.pso .wd.bad:before{background:#E27A8C}'
    + '.pso .wd .h{font-size:20px;font-weight:700;color:#1F2A44;line-height:1.2}.pso .wd .p{font-size:13px;color:#6B7890;margin-top:1px}'
    + '.pso .wd .st{margin-top:7px;font-size:12px;display:flex;flex-wrap:wrap;gap:4px}.pso .wd .st span{border-radius:6px;padding:1px 6px}'
    + '.pso .wd .st .o{background:#EAF6EF;color:#2F8F6B}.pso .wd .st .x{background:#FDECEF;color:#B3364B}'
    + '.pso .wd .ans{margin-top:5px;font-size:12px;color:#8E97A8}.pso .wd .ans s{color:#B3364B;text-decoration-color:rgba(179,54,75,.5)}'
    + '.pso .tl{position:relative;padding-left:4px}'
    + '.pso .day{display:inline-block;margin:6px 0 8px;font-size:13px;font-weight:700;color:#1E4C86;background:#EEF4FB;border-radius:999px;padding:3px 12px}'
    + '.pso .ses{border:1px solid #E3E9F2;border-radius:12px;padding:10px 14px;margin:0 0 8px}'
    + '.pso .ses .hd{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:14px;color:#1F2A44}'
    + '.pso .ses .tm{color:#8E97A8;font-variant-numeric:tabular-nums}.pso .ses .md{font-weight:700}.pso .ses .lv{color:#5E6B86}'
    + '.pso .ses .sc{margin-left:auto;font-size:13px;font-weight:700;border-radius:999px;padding:2px 10px;background:#EAF6EF;color:#2F8F6B}.pso .ses .sc.mid{background:#FFF4DE;color:#A86A00}.pso .ses .sc.low{background:#FDECEF;color:#B3364B}'
    + '.pso .ses .du{color:#8E97A8;font-size:12.5px}'
    + '.pso .ses .mis{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:4px 14px;margin-top:8px;padding-top:8px;border-top:1px dashed #E3E9F2}'
    + '.pso .ses .mis div{font-size:13.5px;color:#1F2A44;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pso .ses .mis .p{color:#2F8F6B}.pso .ses .mis s{color:#B3364B;margin-left:6px}'
    + '.pso .ses .allok{font-size:13px;color:#2F8F6B;margin-top:6px}'
    + '.pso .note{margin-top:14px;font-size:12px;color:#8E97A8}';
  document.head.appendChild(css);
  var WD = ['日','一','二','三','四','五','六'];
  function e(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function hm(d){ return String(d.getHours()).padStart(2,'0') + ':' + String(d.getMinutes()).padStart(2,'0'); }
  function mname(s){ return (typeof PS_MODE !== 'undefined' && PS_MODE && PS_MODE[s.mode]) || s.mode || '練習'; }
  var flt = 'all';
  function build(id){
    var box = document.getElementById('ps-body'); if (!box || !PS.ses || !PS.ses[id]) return;
    var old = box.querySelector('.pso'); if (old) old.remove();
    var ses = PS.ses[id] || [], W = {}, M = {};
    ses.slice().reverse().forEach(function(s){
      var mn = mname(s);
      M[mn] = M[mn] || {n:0, ok:0, q:0}; M[mn].n++; M[mn].ok += +s.ok || 0; M[mn].q += +s.n || 0;
      (s.items || []).forEach(function(it){ if (!it || !it.h) return; var w = W[it.h] = W[it.h] || {h:it.h, p:it.p, ok:0, bad:0, last:'', t:''};
        if (it.ok) w.ok++; else { w.bad++; w.last = it.a == null ? '' : String(it.a); } w.t = s.at; });
    });
    var ws = Object.keys(W).map(function(k){ return W[k]; });
    var good = ws.filter(function(w){ return !w.bad; }), weak = ws.filter(function(w){ return w.bad; }).sort(function(a, b){ return b.bad - a.bad; });
    var totQ = ses.reduce(function(a, s){ return a + (+s.n || 0); }, 0), totOk = ses.reduce(function(a, s){ return a + (+s.ok || 0); }, 0);
    var wd = function(w){ return '<div class="wd ' + (w.bad ? 'bad' : 'ok') + '"><div class="h">' + e(w.h) + '</div><div class="p">' + e(w.p || '') + '</div>'
      + '<div class="st">' + (w.ok ? '<span class="o">✓ ' + w.ok + '</span>' : '') + (w.bad ? '<span class="x">✗ ' + w.bad + '</span>' : '') + '</div>'
      + (w.bad && w.last ? '<div class="ans">他答 <s>' + e(w.last) + '</s></div>' : '') + '</div>'; };
    var list = flt === 'bad' ? weak : flt === 'ok' ? good : weak.concat(good);
    var days = {}, order = [];
    ses.forEach(function(s){ var d = new Date(s.at); if (isNaN(d)) return; var k = (d.getMonth() + 1) + '/' + d.getDate() + '（' + WD[d.getDay()] + '）'; if (!days[k]){ days[k] = []; order.push(k); } days[k].push(s); });
    var pct = function(ok, q){ return q ? Math.round(ok / q * 100) : 0; };
    var html = '<div class="ps-sec pso"><h3>📋 學習總覽</h3>'
      + '<div class="kpis">'
      +   '<div class="kpi"><div class="n">' + ses.length + '</div><div class="l">練習次數</div></div>'
      +   '<div class="kpi"><div class="n">' + pct(totOk, totQ) + '%</div><div class="l">答對率（' + totOk + '/' + totQ + ' 題）</div></div>'
      +   '<div class="kpi g"><div class="n">' + good.length + '</div><div class="l">都答對的詞</div></div>'
      +   '<div class="kpi r"><div class="n">' + weak.length + '</div><div class="l">答錯過的詞</div></div>'
      + '</div>'
      + (Object.keys(M).length ? '<h4>做過哪些練習</h4><div class="modes">' + Object.keys(M).map(function(k){ var m = M[k], p = pct(m.ok, m.q); return '<div class="mode"><span>' + e(k) + '</span><div class="bar"><i style="width:' + p + '%"></i></div><span class="pc">' + m.n + ' 次・' + p + '%</span></div>'; }).join('') + '</div>' : '')
      + '<h4>學過的詞</h4>' + (ws.length ? '<div class="flt"><button type="button" data-pso="all" class="' + (flt === 'all' ? 'on' : '') + '">全部 ' + ws.length + '</button><button type="button" data-pso="bad" class="' + (flt === 'bad' ? 'on' : '') + '">答錯過 ' + weak.length + '</button><button type="button" data-pso="ok" class="' + (flt === 'ok' ? 'on' : '') + '">都答對 ' + good.length + '</button></div><div class="wds">' + list.map(wd).join('') + '</div>' : '<div class="hint">還沒有練習紀錄。</div>')
      + '<h4>做了什麼</h4>' + (order.length ? '<div class="tl">' + order.map(function(k){ return '<div class="day">' + k + '</div>' + days[k].map(function(s){ var d = new Date(s.at), mis = (s.items || []).filter(function(it){ return it && !it.ok; }), p = pct(+s.ok || 0, +s.n || 0);
          return '<div class="ses"><div class="hd"><span class="tm">' + hm(d) + '</span><span class="md">' + e(mname(s)) + '</span>' + (s.lv_name ? '<span class="lv">' + e(s.lv_name) + '</span>' : '')
            + (s.dur ? '<span class="du">' + (s.dur >= 60 ? Math.floor(s.dur / 60) + ' 分 ' : '') + (s.dur % 60) + ' 秒</span>' : '')
            + (s.n ? '<span class="sc' + (p < 60 ? ' low' : p < 85 ? ' mid' : '') + '">' + (+s.ok || 0) + '/' + (+s.n || 0) + ' 對</span>' : '') + '</div>'
            + (mis.length ? '<div class="mis">' + mis.map(function(it){ return '<div>' + e(it.h) + ' <span class="p">' + e(it.p || '') + '</span>' + (it.a ? '<s>' + e(it.a) + '</s>' : '') + '</div>'; }).join('') + '</div>' : (s.n ? '<div class="allok">✓ 全部答對</div>' : '')) + '</div>'; }).join(''); }).join('') + '</div>' : '<div class="hint">還沒有練習紀錄。</div>')
      + '<div class="note">註：這裡記的是有作答的練習（選讀音、聲調、打讀音、看圖選詞、翻牌、免費課程）。只是瀏覽生詞卡、看課文，目前沒有記錄。綠色是正確讀音，紅色劃線是學生的答案。</div></div>';
    var secs = box.querySelectorAll('.ps-sec'); var first = secs[0];
    var div = document.createElement('div'); div.innerHTML = html; var node = div.firstChild;
    if (first && first.nextSibling) box.insertBefore(node, first.nextSibling); else box.appendChild(node);
    node.addEventListener('click', function(ev){ var b = ev.target.closest('[data-pso]'); if (!b) return; flt = b.getAttribute('data-pso'); build(id); });
  }
  var _pd = psDetail;
  psDetail = async function(id){ var r = await _pd.apply(this, arguments); try { build(id); } catch(e){ console.warn('PSOVER', e); } return r; };
})(0);
