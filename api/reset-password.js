/* RESETPW_V1924 Quinn：「老師幫學生重設密碼 我要這個功能」
   只有主帳號（環境變數 OWNER_EMAIL）可以用：幫練習帳號（pstudents 裡有資料的學生）設定新密碼。
   需要在 Vercel 設定兩個環境變數：
     FIREBASE_SA   ＝ Firebase 服務帳戶金鑰（整個 JSON 貼進去）
     OWNER_EMAIL   ＝ 主帳號的 Email
   不用另外安裝套件：用服務帳戶自己簽 JWT 換存取權杖，再呼叫 Firebase 的 REST API。 */
const crypto = require('crypto');
const API_KEY = process.env.FIREBASE_API_KEY || 'AIzaSyAWaIwB88LtRfjUQE58F8iJsHt22xfY7iI';
const PROJECT = process.env.FIREBASE_PROJECT || 'qna-huayu-homework';

function b64u(b) { return Buffer.from(b).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_'); }

async function accessToken(sa) {
  const now = Math.floor(Date.now() / 1000);
  const head = b64u(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const body = b64u(JSON.stringify({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/cloud-platform', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }));
  const sig = crypto.createSign('RSA-SHA256').update(head + '.' + body).sign(sa.private_key);
  const jwt = head + '.' + body + '.' + b64u(sig);
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=' + jwt });
  const j = await r.json();
  if (!j.access_token) throw new Error('服務帳戶金鑰不能用：' + (j.error_description || j.error || r.status));
  return j.access_token;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.status(405).json({ error: '只接受 POST' }); return; }
  try {
    const owner = String(process.env.OWNER_EMAIL || '').trim().toLowerCase();
    let sa = null; try { sa = JSON.parse(process.env.FIREBASE_SA || ''); } catch (e) { sa = null; }
    if (!owner || !sa || !sa.private_key || !sa.client_email) { res.status(500).json({ error: '還沒設定好：請在 Vercel 加上 FIREBASE_SA 和 OWNER_EMAIL 兩個環境變數' }); return; }

    // 1. 確認是主帳號在操作：用登入的 ID Token 問 Firebase 這是誰
    const idToken = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!idToken) { res.status(401).json({ error: '沒有登入' }); return; }
    const lk = await (await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + API_KEY, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken }) })).json();
    const me = lk && lk.users && lk.users[0];
    if (!me || String(me.email || '').toLowerCase() !== owner || !me.emailVerified) { res.status(403).json({ error: '只有主帳號可以重設學生密碼' }); return; }

    // 2. 檢查要改的學生
    let b = req.body; if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
    const uid = String((b && b.uid) || '').trim(), pw = String((b && b.password) || '');
    if (!/^[A-Za-z0-9_-]{6,128}$/.test(uid)) { res.status(400).json({ error: '學生編號不對' }); return; }
    if (pw.length < 6 || pw.length > 64) { res.status(400).json({ error: '新密碼要 6–64 個字' }); return; }
    if (uid === me.localId) { res.status(400).json({ error: '不能用這裡改自己的密碼' }); return; }
    const tok = await accessToken(sa);
    const ps = await fetch('https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents/pstudents/' + encodeURIComponent(uid), { headers: { Authorization: 'Bearer ' + tok } });
    if (ps.status !== 200) { res.status(404).json({ error: '這不是練習帳號的學生，不能在這裡改' }); return; }

    // 3. 設定新密碼
    const up = await fetch('https://identitytoolkit.googleapis.com/v1/projects/' + PROJECT + '/accounts:update', { method: 'POST', headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ localId: uid, password: pw }) });
    const uj = await up.json();
    if (!up.ok) { res.status(500).json({ error: '改不了：' + ((uj.error && uj.error.message) || up.status) }); return; }
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: String(e && e.message || e) });
  }
};
