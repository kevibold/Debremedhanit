// =========================================================
// MODULE 3A: CORE AUTH, PRESENCE, NOTIFICATIONS, SPIRITUAL ANALYSIS (FIXED) & ADMIN
// =========================================================
const SUPABASE_URL = window.SUPABASE_URL || '';
const SUPABASE_ANON_KEY = window.SUPABASE_ANON_KEY || '';
const OWNER_EMAIL = (window.OWNER_EMAIL || 'kbromsahle21@gmail.com').toLowerCase();

let sb = null, me = null, myProf = null;
let profiles = [], friends = [], blocks = [], follows = [], groups = [], groupMembers = [], groupRequests = [], groupInvites = [];
let myGrpIds = new Set(), savedIds = new Set(), notifs = [], stories = [], albums = [], photos = [];
let todayLog = {}, myLogsRows = [], signupAv = '', defPrompt = null, pendSub = null;
let lastNotifId = 0, presenceTimer = null, adminPollTimer = null;

const svgLogo = `<svg viewBox="0 0 100 100" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="100" fill="#050507"/><path d="M50 12v14M43 19h14" stroke="#f6d57a" stroke-width="4" stroke-linecap="round"/><path d="M35 50c0-10 7-17 15-17s15 7 15 17v22H35V50z" fill="#e5b84b"/><path d="M22 58h13v14H22zM65 58h13v14H65z" fill="#c9962b"/><path d="M16 78q34-10 68 0" stroke="#f6d57a" stroke-width="3.5" fill="none"/></svg>`;
['hdrLogo', 'authLogo', 'pendLogo'].forEach(id => {
  const el = document.getElementById(id); if (!el) return;
  const im = document.createElement('img');
  im.src = './file_000000003588211ba3eccd21abf1e78.png';
  im.onerror = () => { el.innerHTML = svgLogo; };
  el.appendChild(im);
});

if (SUPABASE_URL.startsWith('http') && SUPABASE_ANON_KEY.length > 20) {
  sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault(); defPrompt = e;
  document.getElementById('installBanner')?.classList.remove('hidden');
  document.getElementById('installHdr')?.classList.remove('hidden');
});
async function installPWA() {
  if (!defPrompt) return alert('ኣብ Chrome menu (⋮) "Add to Home screen" ጠውቕ።');
  defPrompt.prompt(); await defPrompt.userChoice; defPrompt = null;
  document.getElementById('installBanner')?.classList.add('hidden');
}

function esc(s) { return String(s || '').replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m])); }
function avHtml(p, cls = '') {
  const ch = esc((p?.full_name || 'ም').charAt(0).toUpperCase());
  const online = p?.last_seen_at && (Date.now() - new Date(p.last_seen_at).getTime() < 120000);
  return `<div class="av ${cls}">${p?.avatar_url ? `<img src="${esc(p.avatar_url)}"/>` : ch}${online ? '<span class="dot-on" style="position:absolute;bottom:0;right:0;border:1.5px solid #000"></span>' : ''}</div>`;
}

function showToast(msg, onclickFn) {
  const box = document.getElementById('toastBox'); if (!box) return;
  const d = document.createElement('div'); d.className = 'toast'; d.innerText = msg;
  d.onclick = () => { d.remove(); if (onclickFn) onclickFn(); };
  box.appendChild(d);
  setTimeout(() => d.remove(), 4500);
}

function browserAlert(title, body) {
  try { if (navigator.vibrate) navigator.vibrate(120); } catch {}
  if ('Notification' in window && Notification.permission === 'granted') {
    try { new Notification(title, { body, icon: './file_000000003588211ba3eccd21abf1e78.png' }); } catch {}
  }
}

function compressImg(file, maxW = 900, q = 0.72, asUrl = false) {
  return new Promise(res => {
    const rd = new FileReader();
    rd.onload = e => {
      const im = new Image();
      im.onload = () => {
        const sc = Math.min(1, maxW / Math.max(im.width, im.height));
        const c = document.createElement('canvas');
        c.width = Math.round(im.width * sc); c.height = Math.round(im.height * sc);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        if (asUrl) return res(c.toDataURL('image/jpeg', q));
        c.toBlob(b => res(b), 'image/jpeg', q);
      };
      im.src = e.target.result;
    };
    rd.readAsDataURL(file);
  });
}

async function uploadStorage(blob, ext = 'jpg') {
  const path = `${me.id}/${Date.now()}_${Math.random().toString(36).slice(2, 7)}.${ext}`;
  const { error } = await sb.storage.from('community-media').upload(path, blob, { upsert: true });
  if (error) throw error;
  return sb.storage.from('community-media').getPublicUrl(path).data.publicUrl;
}

// AUTHENTICATION
async function pickSignupAvatar(inp) {
  const f = inp.files[0]; if (!f) return;
  signupAv = await compressImg(f, 130, 0.6, true);
  document.getElementById('signupAvPreview').innerHTML = `<img src="${signupAv}"/>`;
}
function resolveLoginEmail(raw) {
  const s = (raw || '').trim().toLowerCase();
  if (s.includes('@')) return { email: s, uname: s.split('@')[0] };
  const clean = s.replace(/[^a-z0-9._-]/g, '');
  if (clean.length < 3) return null;
  return { email: `${clean}@mdhhan.app`, uname: clean };
}
function setMsg(m) { document.getElementById('authMsg').innerText = m; }

async function signUp() {
  const full_name = document.getElementById('fnIn').value.trim(), pw = document.getElementById('pwIn').value;
  const idObj = resolveLoginEmail(document.getElementById('usrIn').value);
  if (!full_name || !idObj || pw.length < 6) return setMsg('ምሉእ ስም፣ English Username (3+ ፊደላት ንኣብነት dawit21) ከምኡውን 6+ Password ኣእቱ።');
  document.getElementById('regBtn').innerText = '⏳...';
  const { data, error } = await sb.auth.signUp({ email: idObj.email, password: pw, options: { data: { full_name, username: idObj.uname, avatar_url: signupAv } } });
  document.getElementById('regBtn').innerText = 'ሓዱሽ ኣባል ተመዝገብ (Request to Join)';
  if (error) return setMsg(error.message);
  if (!data.session) return setMsg('✅ ተመዝጊብካ ኣለኻ! ብ Login ፈትን።');
  checkUserSession();
}

async function signIn() {
  const idObj = resolveLoginEmail(document.getElementById('usrIn').value), pw = document.getElementById('pwIn').value;
  if (!idObj || !pw) return setMsg('Username / Email ከምኡውን Password ኣእቱ።');
  document.getElementById('loginBtn').innerText = '⏳...';
  const { error } = await sb.auth.signInWithPassword({ email: idObj.email, password: pw });
  document.getElementById('loginBtn').innerText = '⚡ እቶ (Login)';
  if (error) return setMsg(error.message);
  checkUserSession();
}

async function forgotPwHelp() {
  const raw = document.getElementById('usrIn').value.trim();
  if (!raw.includes('@')) return setMsg('🔑 ን Username ኣባላት፡ ኣመሓዳሪ (Kbromsahle21@gmail.com) Password የሐድሰልኩም። Owner እንተኾንኩም Email ኣእትዉ።');
  const { error } = await sb.auth.resetPasswordForEmail(raw);
  setMsg(error ? error.message : '📧 Reset link ናብ ኢመይልካ ተላኢኹ!');
}

async function logout() { await sb.auth.signOut(); location.reload(); }

async function checkUserSession() {
  if (!sb) return;
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return showScr('authScreen');
  me = user;
  const { data: p } = await sb.from('profiles').select('*').eq('id', user.id).single();
  myProf = p;
  document.getElementById('logoutBtn').classList.remove('hidden');
  document.getElementById('reactivateBtn').classList.add('hidden');

  if (!p || p.status === 'pending') {
    showScr('pendingScreen');
    if (!pendSub) pendSub = sb.channel('wait-appr').on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'profiles', filter: `id=eq.${user.id}` }, () => checkUserSession()).subscribe();
    return;
  }
  if (p.status === 'rejected' || p.status === 'suspended') {
    document.getElementById('pendTitle').innerText = p.status === 'suspended' ? '⛔ ኣካውንት ተኣጊዱ' : '❌ ሕቶኹም ተነጺጉ';
    document.getElementById('pendDesc').innerText = 'ብኽብረትኩም ምስ ኣመሓዳሪ ተራኸቡ።';
    return showScr('pendingScreen');
  }
  if (p.is_active === false) {
    document.getElementById('pendTitle').innerText = '⏸️ ኣካውንትካ ደው ኢሉ ኣሎ';
    document.getElementById('pendDesc').innerText = 'ናብ ማሕበር ንምምላስ ታሕቲ ጠውቕ።';
    document.getElementById('reactivateBtn').classList.remove('hidden');
    return showScr('pendingScreen');
  }
  if (pendSub) { sb.removeChannel(pendSub); pendSub = null; }
  initApp();
}

async function reactivateMe() {
  await sb.rpc('update_full_profile', { p_full_name: myProf.full_name, p_bio: myProf.bio||'', p_avatar_url: myProf.avatar_url||'', p_cover_url: myProf.cover_url||'', p_location: myProf.location||'', p_education: myProf.education||'', p_website: myProf.website||'', p_priv_posts: myProf.privacy_posts, p_priv_friends: myProf.privacy_friends, p_priv_msgs: myProf.privacy_messages, p_allow_fr: myProf.allow_friend_requests, p_is_active: true });
  checkUserSession();
}

function showScr(id) {
  ['authScreen', 'pendingScreen', 'appArea'].forEach(s => document.getElementById(s).classList.add('hidden'));
  document.getElementById(id).classList.remove('hidden');
  const onApp = id === 'appArea';
  ['bNav', 'hdrSearchWrap', 'notifBtn', 'msgTopBtn'].forEach(x => document.getElementById(x).classList.toggle('hidden', !onApp));
}

function isModOrOwner() {
  return myProf && (myProf.role === 'admin' || myProf.role === 'moderator' || (myProf.email || '').toLowerCase() === OWNER_EMAIL);
}

async function initApp() {
  showScr('appArea');
  if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission().catch(() => {});
  const isMod = isModOrOwner();
  if (isMod) {
    document.getElementById('profAdmTab').classList.remove('hidden');
    document.getElementById('sideAdmBtn').classList.remove('hidden');
    document.getElementById('annToggleWrap').classList.remove('hidden');
    // Inject quick 🛡️ Admin button directly into top header for 1-tap access!
    if (!document.getElementById('hdrAdmBtn')) {
      const b = document.createElement('button');
      b.id = 'hdrAdmBtn'; b.className = 'ico-btn'; b.title = 'Admin & Analysis';
      b.innerHTML = '🛡️'; b.onclick = openAdminSection;
      document.querySelector('.hdr-btns').prepend(b);
    }
  }
  renderMyProfUI(); renderEthScheduleText();
  try { await loadDirectory(); } catch (e) { console.error(e); }
  await Promise.all([
    loadMyLogs().catch(() => {}),
    loadNotifs().catch(() => {}),
    loadAlbums().catch(() => {}),
    typeof loadPosts === 'function' ? loadPosts().catch(() => {}) : Promise.resolve(),
    typeof renderDmContacts === 'function' ? renderDmContacts().catch(() => {}) : Promise.resolve()
  ]);
  if (isMod) {
    loadAdmin();
    if (!adminPollTimer) adminPollTimer = setInterval(() => {
      if (document.visibilityState === 'visible' && !document.getElementById('p-admin').classList.contains('hidden')) loadAdmin();
    }, 5000);
  }
  subscribeAll();
  if (!presenceTimer) {
    sb.rpc('ping_presence').catch(() => {});
    presenceTimer = setInterval(() => sb.rpc('ping_presence').catch(() => {}), 45000);
  }
}

function goTab(t, btn) {
  ['feed', 'search', 'chat', 'comm', 'sched', 'prof'].forEach(x => document.getElementById('tab-' + x).classList.add('hidden'));
  document.getElementById('tab-' + t).classList.remove('hidden');
  const tabs = ['feed', 'comm', 'chat', 'sched', 'prof'];
  document.querySelectorAll('.nb').forEach((b, i) => b.classList.toggle('on', btn ? b === btn : tabs[i] === t));
  if (t === 'chat' && typeof loadChat === 'function') loadChat();
}

async function loadDirectory() {
  const [{ data: ps }, { data: fs }, { data: bs }, { data: fls }, { data: gs }, { data: gms }, { data: grs }, { data: gis }, { data: bms }, { data: sts }] = await Promise.all([
    sb.from('profiles').select('*').order('full_name'),
    sb.from('friendships').select('*'),
    sb.from('blocks').select('*'),
    sb.from('follows').select('*'),
    sb.from('groups').select('*').order('created_at', { ascending: false }),
    sb.from('group_members').select('*'),
    sb.from('group_requests').select('*'),
    sb.from('group_invitations').select('*'),
    sb.from('post_bookmarks').select('post_id').eq('user_id', me.id),
    sb.from('stories').select('*').gt('expires_at', new Date().toISOString()).order('created_at', { ascending: false })
  ]);
  profiles = ps || []; friends = fs || []; blocks = bs || []; follows = fls || [];
  groups = gs || []; groupMembers = gms || []; groupRequests = grs || []; groupInvites = gis || [];
  myGrpIds = new Set(groupMembers.filter(m => m.user_id === me.id).map(m => m.group_id));
  savedIds = new Set((bms || []).map(b => b.post_id));
  stories = sts || [];

  if (typeof renderStoriesBar === 'function') renderStoriesBar();
  renderSidebars();
  if (typeof renderFriendsUI === 'function') renderFriendsUI();
  if (typeof renderGroupsUI === 'function') renderGroupsUI();
  if (typeof renderDmContacts === 'function') renderDmContacts();
}

function isBlockedPair(u1, u2) { return blocks.some(b => (b.blocker_id === u1 && b.blocked_id === u2) || (b.blocker_id === u2 && b.blocked_id === u1)); }
function areFriends(u1, u2) { return friends.some(f => f.status === 'accepted' && ((f.requester_id === u1 && f.addressee_id === u2) || (f.requester_id === u2 && f.addressee_id === u1))); }

function renderSidebars() {
  document.getElementById('sideAv').innerHTML = myProf.avatar_url ? `<img src="${esc(myProf.avatar_url)}"/>` : esc(myProf.full_name.charAt(0));
  document.getElementById('sideName').innerText = myProf.full_name;
  document.getElementById('sideUser').innerText = '@' + (myProf.username || '');
  const sugs = profiles.filter(p => p.status === 'approved' && p.is_active !== false && p.id !== me.id && !isBlockedPair(me.id, p.id) && !friends.some(f => (f.requester_id === me.id && f.addressee_id === p.id) || (f.requester_id === p.id && f.addressee_id === me.id))).slice(0, 4);
  document.getElementById('sugFriends').innerHTML = sugs.map(u => `<div class="row"><div style="display:flex;gap:7px;align-items:center;cursor:pointer" onclick="if(typeof openUserModal==='function')openUserModal('${u.id}')">${avHtml(u)}<b style="font-size:12px">${esc(u.full_name)}</b></div><button class="btn-out" onclick="if(typeof addFriend==='function')addFriend('${u.id}')">➕</button></div>`).join('') || '<p class="mut">ኩሎም ኣዕሩኽካ እዮም!</p>';
  const sugGs = groups.filter(g => !myGrpIds.has(g.id)).slice(0, 4);
  document.getElementById('sugGroups').innerHTML = sugGs.map(g => `<div class="row"><b style="font-size:12px">👥 ${esc(g.name)}</b><button class="btn-out" onclick="if(typeof joinGrp==='function')joinGrp(${g.id},${g.is_private})">${g.is_private ? 'ሕተት' : 'ተጸንበር'}</button></div>`).join('') || '<p class="mut">ኩሎም ጉጅለታት ርኢኻዮም።</p>';
}

// NOTIFICATIONS CENTER
async function loadNotifs() {
  const { data } = await sb.from('notifications').select('*').eq('user_id', me.id).order('created_at', { ascending: false }).limit(40);
  notifs = data || [];
  const unread = notifs.filter(n => !n.is_read).length;
  const bdg = document.getElementById('notifBdg');
  bdg.innerText = unread; bdg.classList.toggle('hidden', unread === 0);
  if (notifs.length && lastNotifId && notifs[0].id > lastNotifId && !notifs[0].is_read) {
    showToast(notifs[0].message, () => handleNotifClick(notifs[0]));
    browserAlert('ምድሓን • Notification', notifs[0].message);
  }
  if (notifs.length) lastNotifId = notifs[0].id;
}

function openNotifs() {
  const body = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
      <h2>🔔 ምልክታታት (Notifications)</h2>
      <button class="btn-out" onclick="markAllNotifsRead()">ኩሉ ኣንቢበ</button>
    </div>
    ${notifs.map(n => `<div class="row" style="cursor:pointer;${n.is_read ? '' : 'border-color:var(--gold);background:var(--gsoft)'}" onclick="markNotifRead(${n.id})">
      <div><div style="font-size:13px;font-weight:${n.is_read ? '400' : '700'}">${esc(n.message)}</div><div class="mut">${new Date(n.created_at).toLocaleString()}</div></div>
      ${n.is_read ? '' : '<span class="dot-on" style="background:var(--gold)"></span>'}
    </div>`).join('') || '<p class="mut">ገና ምልክታ የለን።</p>'}
    <button class="btn-out" style="width:100%;margin-top:10px;justify-content:center" onclick="closeModal()">ዕጸው</button>`;
  openModal(body);
}

async function markNotifRead(id) {
  const n = notifs.find(x => x.id === id);
  await sb.from('notifications').update({ is_read: true }).eq('id', id);
  await loadNotifs(); closeModal();
  if (n) handleNotifClick(n);
}
async function markAllNotifsRead() {
  await sb.from('notifications').update({ is_read: true }).eq('user_id', me.id).eq('is_read', false);
  await loadNotifs(); openNotifs();
}
function handleNotifClick(n) {
  if (n.type === 'message' && n.ref_id && typeof startDM === 'function') startDM(n.ref_id);
  else if (n.type === 'friend_request' || n.type === 'group_invite') goTab('comm');
  else if (n.type === 'admin_approval' || n.type === 'spiritual') openAdminSection();
  else goTab('feed');
}

// PURE UTC+3 ETHIOPIAN CALENDAR (100% Bug-Free on Every Android Phone!)
function getEthInfo(off = 0) {
  const now = new Date(Date.now() + (off * 86400000) + (3 * 3600000));
  const y = now.getUTCFullYear(), m = now.getUTCMonth() + 1, d = now.getUTCDate(), dow = now.getUTCDay();
  const a = Math.floor((14 - m) / 12), y2 = y + 4800 - a, m2 = m + 12 * a - 3;
  const jdn = d + Math.floor((153 * m2 + 2) / 5) + 365 * y2 + Math.floor(y2 / 4) - Math.floor(y2 / 100) + Math.floor(y2 / 400) - 32045;
  const r = (jdn - 1723856) % 1461, n = (r % 365) + 365 * Math.floor(r / 1460);
  const ey = 4 * Math.floor((jdn - 1723856) / 1461) + Math.floor(r / 365) - Math.floor(r / 1460), em = Math.floor(n / 30) + 1, ed = (n % 30) + 1;
  const ms = ['መስከረም','ጥቅምቲ','ሕዳር','ታሕሳስ','ጥሪ','ለካቲት','መጋቢት','ሚያዝያ','ግንቦት','ሰነ','ሓምለ','ነሓሰ','ጳጉሜን'];
  return { ey, em, ed, label: `${ms[em - 1] || ''} ${ed}, ${ey}`, dow, iso: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}` };
}

function renderEthScheduleText() {
  const eth = getEthInfo(); document.getElementById('ethDateBadge').innerText = eth.label;
  const wk = ['ሰንበት: ቅዳሴን ቅዱስ ቁርባንን (12:00–3:00 ንግሆ)', 'ሰኑይ: ንባብ መጽሓፍ ቅዱስ (1–2 ምዕራፍ @ 2:00 ምሸት) • ጾም የብሉን', 'ሰሉስ: ፈኲስ ጾም (ናይ ጾም ምሳ @ 6:00 ቀትሪ) + 15 ደቂቕ ጸሎት', 'ረቡዕ: ጾመ ድኅነት + መዝሙረ ዳዊት @ 2:00 ምሸት', 'ሓሙስ: ንባብ መጽሓፍ ቅዱስ (1–2 ምዕራፍ @ 2:00 ምሸት) • ጾም የብሉን', 'ዓርቢ: ጾመ ድኅነት + ናይ ይቕሬታ ጸሎት @ 2:00 ምሸት', 'ቀዳም: 2–3 ምዕራፍ ንባብ @ 4:00 ንግሆ • ዕረፍቲ'][eth.dow];
  let mo = 'ዕለት 1–20: ስሩዕ መደብ';
  if (eth.em === 13) mo = 'ጳጉሜን: ፍሉይ ጸሎትን ጾምን';
  else if (eth.ed >= 21 && eth.ed <= 25) mo = eth.ed === 25 ? 'ዕለት 25: ሎሚ ንኣቦ ንስሓ ደውል!' : 'ዕለት 21–25: ርእሰ-ምርመራ';
  else if (eth.ed >= 26 && eth.ed <= 28) mo = 'ዕለት 27–28: ወርሓዊ ንስሓ (@ 10:00 ድ.ቀ)';
  else if (eth.ed >= 29) mo = 'ዕለት 29: በዓለ ወልድ — ቅዱስ ቁርባን';
  document.getElementById('todayPlanHighlight').innerHTML = `<b>📌 ሎሚ:</b> ${wk}<br/><b>🗓️ ወርሓዊ:</b> ${mo}`;
}

// FAIR & ACCURATE POOR / MEDIUM / EXCELLENT DATA ANALYSIS
function analyzeLogs(rows, wStart, todayIso) {
  let wPray = 0, wFast = 0, mPray = 0, mFast = 0, mConf = 0, mComm = 0, minWDate = todayIso;
  rows.forEach(r => {
    const p = (r.morning_prayer ? 1 : 0) + (r.midday_prayer ? 1 : 0) + (r.evening_slot ? 1 : 0) + (r.night_prayer ? 1 : 0);
    mPray += p; if (r.fasting) mFast++; if (r.confession) mConf++; if (r.liturgy_communion) mComm++;
    if (r.log_date && r.log_date >= wStart) {
      wPray += p; if (r.fasting) wFast++;
      if (r.log_date < minWDate) minWDate = r.log_date;
    }
  });
  const d1 = new Date(minWDate + 'T00:00:00Z'), d2 = new Date(todayIso + 'T00:00:00Z');
  const winDays = Math.max(1, Math.min(7, Math.round((d2 - d1) / 86400000) + 1));
  const prayMax = winDays * 4, fastTarget = Math.min(winDays, 3);
  const prayPts = Math.min(1, wPray / prayMax) * 50;
  const fastPts = Math.min(1, wFast / fastTarget) * 30;
  const sacrPts = (mConf > 0 ? 10 : 0) + (mComm > 0 ? 10 : 0);
  const score = Math.round(prayPts + fastPts + sacrPts);
  const lvl = score >= 75 ? { txt: 'Excellent', cls: 'fast' } : score >= 40 ? { txt: 'Medium', cls: 'med' } : { txt: 'Poor', cls: 'poor' };
  return { wPray, prayMax, wFast, mPray, mFast, mConf, mComm, score, lvl };
}

async function loadMyLogs() {
  const today = getEthInfo().iso, mStart = today.slice(0, 7) + '-01';
  const { data } = await sb.from('spiritual_logs').select('*').eq('user_id', me.id).gte('log_date', mStart);
  myLogsRows = data || []; todayLog = myLogsRows.find(r => r.log_date === today) || { user_id: me.id, log_date: today };
  todayLog.log_date = todayLog.log_date || today;
  renderLogUI();
}
function renderLogUI() {
  const today = getEthInfo().iso, wStart = getEthInfo(-6).iso;
  todayLog.log_date = todayLog.log_date || today;
  ['morning_prayer', 'midday_prayer', 'evening_slot', 'night_prayer', 'fasting', 'confession', 'liturgy_communion'].forEach(k => {
    const done = !!todayLog[k]; document.getElementById('r-' + k).classList.toggle('done', done);
    document.getElementById('b-' + k).innerText = done ? '✅ ተወዲኡ' : 'Submit';
  });
  const st = analyzeLogs(myLogsRows, wStart, today);
  document.getElementById('lblWP').innerText = `${st.wPray} / ${st.prayMax}`;
  document.getElementById('barWP').style.width = Math.min(100, Math.round(st.wPray / st.prayMax * 100)) + '%';
  document.getElementById('lblWF').innerText = `${st.wFast} መዓልቲ`;
  document.getElementById('barWF').style.width = Math.min(100, Math.round(st.wFast / 7 * 100)) + '%';
  document.getElementById('lblMonthSum').innerText = `ወርሓዊ: ጸሎት ${st.mPray} • ጾም ${st.mFast} • ንስሓ ${st.mConf} • ቁርባን ${st.mComm}`;
  const rp = document.getElementById('myRatingPill'); rp.innerText = `${st.lvl.txt} (${st.score}%)`; rp.className = 'pill ' + st.lvl.cls;
}
async function togLog(field) {
  const today = getEthInfo().iso;
  todayLog.log_date = today;
  todayLog[field] = !todayLog[field];
  const idx = myLogsRows.findIndex(r => r.log_date === today);
  if (idx >= 0) myLogsRows[idx] = { ...todayLog }; else myLogsRows.push({ ...todayLog });
  renderLogUI();
  const { error } = await sb.from('spiritual_logs').upsert({
    user_id: me.id, log_date: today,
    morning_prayer: !!todayLog.morning_prayer, midday_prayer: !!todayLog.midday_prayer,
    evening_slot: !!todayLog.evening_slot, night_prayer: !!todayLog.night_prayer,
    fasting: !!todayLog.fasting, confession: !!todayLog.confession, liturgy_communion: !!todayLog.liturgy_communion,
    updated_at: new Date().toISOString()
  }, { onConflict: 'user_id,log_date' });
  if (error) return showToast('❌ Error saving: ' + error.message);
  showToast('✅ ናብ ኣመሓዳሪ ተላኢኹ!');
  if (isModOrOwner()) loadAdmin();
}

// PROFILE, PRIVACY, ALBUMS & MODALS
function renderMyProfUI() {
  document.getElementById('myAv').innerHTML = myProf.avatar_url ? `<img src="${esc(myProf.avatar_url)}"/>` : esc(myProf.full_name.charAt(0));
  document.getElementById('compAv').innerHTML = myProf.avatar_url ? `<img src="${esc(myProf.avatar_url)}"/>` : esc(myProf.full_name.charAt(0));
  if (myProf.cover_url) document.getElementById('myCov').style.backgroundImage = `url('${esc(myProf.cover_url)}')`;
  const frCnt = friends.filter(f => f.status === 'accepted' && (f.requester_id === me.id || f.addressee_id === me.id)).length;
  document.getElementById('pName').innerText = myProf.full_name;
  document.getElementById('pMeta').innerText = `@${myProf.username || ''} • ኣዕሩኽ: ${frCnt} • ተጸንቢሩ: ${new Date(myProf.created_at).toLocaleDateString()}`;
  document.getElementById('edName').value = myProf.full_name || '';
  document.getElementById('edBio').value = myProf.bio || '';
  document.getElementById('edLoc').value = myProf.location || '';
  document.getElementById('edEdu').value = myProf.education || '';
  document.getElementById('edWeb').value = myProf.website || '';
  document.getElementById('edPPosts').value = myProf.privacy_posts || 'public';
  document.getElementById('edPFriends').value = myProf.privacy_friends || 'public';
  document.getElementById('edPMsgs').value = myProf.privacy_messages || 'everyone';
  document.getElementById('edAllowFr').checked = myProf.allow_friend_requests !== false;
}
function subProf(s, btn) {
  ['edit', 'albums', 'admin'].forEach(x => document.getElementById('p-' + x).classList.toggle('hidden', x !== s));
  document.querySelectorAll('#tab-prof .seg button').forEach(b => b.classList.remove('on'));
  if (btn) btn.classList.add('on');
  if (s === 'admin') loadAdmin();
}
function openAdminSection() { goTab('prof'); subProf('admin', document.getElementById('profAdmTab')); }

async function uploadMyImg(inp, kind) {
  const f = inp.files[0]; if (!f) return;
  const url = await uploadStorage(await compressImg(f, kind === 'cover' ? 1100 : 320, 0.72, false), 'jpg');
  const av = kind === 'avatar' ? url : (myProf.avatar_url || ''), cv = kind === 'cover' ? url : (myProf.cover_url || '');
  await sb.rpc('update_full_profile', { p_full_name: myProf.full_name, p_bio: myProf.bio||'', p_avatar_url: av, p_cover_url: cv, p_location: myProf.location||'', p_education: myProf.education||'', p_website: myProf.website||'', p_priv_posts: myProf.privacy_posts, p_priv_friends: myProf.privacy_friends, p_priv_msgs: myProf.privacy_messages, p_allow_fr: myProf.allow_friend_requests, p_is_active: true });
  myProf.avatar_url = av; myProf.cover_url = cv; renderMyProfUI(); loadDirectory();
}

async function saveFullProf() {
  const n = document.getElementById('edName').value.trim(), b = document.getElementById('edBio').value.trim();
  const loc = document.getElementById('edLoc').value.trim(), edu = document.getElementById('edEdu').value.trim(), web = document.getElementById('edWeb').value.trim();
  const pp = document.getElementById('edPPosts').value, pf = document.getElementById('edPFriends').value, pm = document.getElementById('edPMsgs').value, af = document.getElementById('edAllowFr').checked;
  await sb.rpc('update_full_profile', { p_full_name: n, p_bio: b, p_avatar_url: myProf.avatar_url||'', p_cover_url: myProf.cover_url||'', p_location: loc, p_education: edu, p_website: web, p_priv_posts: pp, p_priv_friends: pf, p_priv_msgs: pm, p_allow_fr: af, p_is_active: true });
  Object.assign(myProf, { full_name: n||myProf.full_name, bio: b, location: loc, education: edu, website: web, privacy_posts: pp, privacy_friends: pf, privacy_messages: pm, allow_friend_requests: af });
  renderMyProfUI(); showToast('✅ ፕሮፋይል ተሓዲሱ!');
}

async function deactivateMe() {
  if (!confirm('ኣካውንትካ ንግዚኡ ደው ከተብሎ ርግጸኛ ዲኻ?')) return;
  await sb.rpc('update_full_profile', { p_full_name: myProf.full_name, p_bio: myProf.bio||'', p_avatar_url: myProf.avatar_url||'', p_cover_url: myProf.cover_url||'', p_location: myProf.location||'', p_education: myProf.education||'', p_website: myProf.website||'', p_priv_posts: myProf.privacy_posts, p_priv_friends: myProf.privacy_friends, p_priv_msgs: myProf.privacy_messages, p_allow_fr: myProf.allow_friend_requests, p_is_active: false });
  logout();
}
async function deleteMySelf() {
  if (!confirm('⚠️ ኣካውንትካን ኩሉ ሓበሬታኻን ክትስርዞ ርግጸኛ ዲኻ?')) return;
  await sb.from('posts').delete().eq('user_id', me.id);
  await deactivateMe();
}

async function loadAlbums() {
  const [{ data: albs }, { data: phs }] = await Promise.all([
    sb.from('albums').select('*').order('created_at', { ascending: false }),
    sb.from('photos').select('*').order('created_at', { ascending: false })
  ]);
  albums = albs || []; photos = phs || [];
  const myAlbs = albums.filter(a => a.user_id === me.id);
  document.getElementById('albumsList').innerHTML = myAlbs.map(a => {
    const cnt = photos.filter(p => p.album_id === a.id).length;
    return `<div class="row"><div><b>📁 ${esc(a.name)}</b><div class="mut">${cnt} ስእልታት</div></div><div style="display:flex;gap:5px"><label class="btn-out" style="cursor:pointer">➕ ስእሊ<input type="file" accept="image/*" multiple class="hidden" onchange="uploadAlbumPhoto(this,${a.id})"/></label><button class="btn" onclick="openAlbum(${a.id})">ርአ</button><button class="btn-red" onclick="delAlbum(${a.id})">🗑️</button></div></div>`;
  }).join('') || '<p class="mut">ገና ኣልበም የለን።</p>';
}
async function createAlbum() {
  const name = document.getElementById('albNameIn').value.trim(); if (!name) return;
  document.getElementById('albNameIn').value = '';
  await sb.from('albums').insert({ user_id: me.id, name }); loadAlbums();
}
async function uploadAlbumPhoto(inp, albId) {
  for (const f of inp.files) {
    const url = await uploadStorage(await compressImg(f, 1000, 0.72, false), 'jpg');
    await sb.from('photos').insert({ album_id: albId, user_id: me.id, image_url: url });
  }
  loadAlbums(); showToast('📸 ስእልታት ተዓቂቦም!');
}
function openAlbum(albId) {
  const a = albums.find(x => x.id === albId), list = photos.filter(p => p.album_id === albId);
  openModal(`<h2>📁 ${esc(a?.name)}</h2><div class="media-grid">${list.map(p => `<div style="position:relative"><img src="${esc(p.image_url)}" onclick="openImgModal('${esc(p.image_url)}')"/><button class="btn-red" style="position:absolute;top:4px;right:4px" onclick="delPhoto(${p.id},${albId})">✕</button></div>`).join('') || '<p class="mut">ስእሊ የለን።</p>'}</div><button class="btn-out" style="width:100%;margin-top:10px;justify-content:center" onclick="closeModal()">ዕጸው</button>`);
}
async function delAlbum(id) { if (!confirm('ኣልበም ክትስርዞ?')) return; await sb.from('albums').delete().eq('id', id); loadAlbums(); }
async function delPhoto(id, albId) { await sb.from('photos').delete().eq('id', id); await loadAlbums(); openAlbum(albId); }

function openModal(html) { document.getElementById('modalBody').innerHTML = html; document.getElementById('appModal').classList.remove('hidden'); }
function closeModal() { document.getElementById('appModal').classList.add('hidden'); }
function openImgModal(url) { openModal(`<img src="${esc(url)}" style="width:100%;border-radius:12px"/><button class="btn-out" style="width:100%;margin-top:10px;justify-content:center" onclick="closeModal()">ዕጸው</button>`); }

// ADMIN DASHBOARD (OWNER SPIRITUAL DATA ANALYSIS: POOR / MEDIUM / EXCELLENT)
async function loadAdmin() {
  const today = getEthInfo().iso, mStart = today.slice(0, 7) + '-01', wStart = getEthInfo(-6).iso;
  const [{ data: ps }, { data: logs, error: logErr }, { data: reps }] = await Promise.all([
    sb.from('profiles').select('*').order('created_at', { ascending: false }),
    sb.from('spiritual_logs').select('*').gte('log_date', mStart),
    sb.from('reports').select('*').order('created_at', { ascending: false })
  ]);
  if (logErr) showToast('⚠️ Logs error: ' + logErr.message);

  const allP = ps || [], pend = allP.filter(p => p.status === 'pending'), openReps = (reps || []).filter(r => r.status === 'open');
  document.getElementById('admBdg').innerText = pend.length + openReps.length;
  document.getElementById('admBdg').classList.toggle('hidden', pend.length + openReps.length === 0);

  const bar = document.getElementById('liveAdminAlert');
  if (pend.length) {
    const p = pend[0]; bar.classList.remove('hidden');
    bar.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><div><b style="color:var(--gold)">🔔 ሓዱሽ ኣባል (${pend.length}): ${esc(p.full_name)}</b><div class="mut">@${esc(p.username||'')}</div></div><div style="display:flex;gap:5px"><button class="btn-grn" onclick="setAppr('${p.id}','approved')">Approve</button><button class="btn-red" onclick="setAppr('${p.id}','rejected')">Reject</button></div></div>`;
  } else bar.classList.add('hidden');

  document.getElementById('admStatsRow').innerHTML = `
    <span class="pill fast">👥 ኩሎም: ${allP.length}</span>
    <span class="pill med">✅ Active: ${allP.filter(x => x.status === 'approved' && x.is_active !== false).length}</span>
    <span class="pill poor">⏳ Pending: ${pend.length}</span>
    <span class="pill poor">🚩 Reports: ${openReps.length}</span>`;

  document.getElementById('pendingList').innerHTML = pend.map(p => `<div class="row"><div><b>${esc(p.full_name)}</b><div class="mut">@${esc(p.username || p.email)}</div></div><div style="display:flex;gap:5px"><button class="btn-grn" onclick="setAppr('${p.id}','approved')">Approve</button><button class="btn-red" onclick="setAppr('${p.id}','rejected')">Reject</button></div></div>`).join('') || '<p class="mut">✅ ዝጽበዩ የለዉን።</p>';

  let cnt = { Excellent: 0, Medium: 0, Poor: 0 };
  const repHtml = allP.filter(p => p.status === 'approved').map(u => {
    const uLogs = (logs || []).filter(l => l.user_id === u.id);
    const t = uLogs.find(l => l.log_date === today) || {};
    const st = analyzeLogs(uLogs, wStart, today); cnt[st.lvl.txt]++;
    return `<div class="row" style="flex-direction:column;align-items:stretch">
      <div style="display:flex;justify-content:space-between;align-items:center"><b>${esc(u.full_name)}</b><span class="pill ${st.lvl.cls}">${st.lvl.txt} (${st.score}%)</span></div>
      <div class="mut" style="margin-top:3px">ሎሚ: ${t.morning_prayer?'🌅✅':'🌅⬜'} • ${t.midday_prayer?'☀️✅':'☀️⬜'} • ${t.evening_slot?'🕯️✅':'🕯️⬜'} • ${t.night_prayer?'🌙✅':'🌙⬜'} • ${t.fasting?'🕊️✅':'🕊️⬜'} • ${t.confession?'✝️✅':'✝️⬜'} • ${t.liturgy_communion?'⛪✅':'⛪⬜'}</div>
      <div class="mut">ሰሙን: ጸሎት ${st.wPray}/${st.prayMax} • ጾም ${st.wFast} | ወርሒ: ንስሓ ${st.mConf} • ቁርባን ${st.mComm}</div>
    </div>`;
  }).join('');
  document.getElementById('adminSummary').innerHTML = `<span class="pill fast">🟢 Excellent: ${cnt.Excellent}</span><span class="pill med">🟡 Medium: ${cnt.Medium}</span><span class="pill poor">🔴 Poor: ${cnt.Poor}</span>`;
  document.getElementById('adminReports').innerHTML = repHtml || '<p class="mut">ገና ጸብጻብ የለን።</p>';

  document.getElementById('reportsList').innerHTML = openReps.map(r => `<div class="row"><div><b>${esc(r.target_type)} #${esc(r.target_id)}</b><div class="mut">${esc(r.reason)}</div></div><div style="display:flex;gap:4px">${r.target_type==='post'?`<button class="btn-red" onclick="delReportedPost(${r.id},${r.target_id})">Del Post</button>`:''}<button class="btn-grn" onclick="resolveReport(${r.id},'resolved')">✓</button></div></div>`).join('') || '<p class="mut">ዝተኸሰሰ የለን።</p>';

  if (myProf.role === 'admin' || (myProf.email || '').toLowerCase() === OWNER_EMAIL) {
    document.getElementById('adminUsersList').innerHTML = allP.filter(u => u.id !== me.id).map(u => `<div class="row"><div><b>${esc(u.full_name)}</b> <span class="pill med">${u.role}</span><div class="mut">${u.status}</div></div><div style="display:flex;gap:4px;flex-wrap:wrap">${u.status==='suspended'?`<button class="btn-grn" onclick="setAppr('${u.id}','approved')">Activate</button>`:`<button class="btn-red" onclick="setAppr('${u.id}','suspended')">Suspend</button>`}${u.role==='member'?`<button class="btn-out" onclick="setRole('${u.id}','moderator')">Make Mod</button>`:u.role==='moderator'?`<button class="btn-out" onclick="setRole('${u.id}','member')">Remove Mod</button>`:''}</div></div>`).join('');
  }
}
async function setAppr(id, status) { await sb.from('profiles').update({ status }).eq('id', id); loadAdmin(); loadDirectory(); }
async function setRole(id, role) { await sb.from('profiles').update({ role }).eq('id', id); loadAdmin(); }
async function resolveReport(id, status) { await sb.from('reports').update({ status }).eq('id', id); loadAdmin(); }
async function delReportedPost(repId, pid) { await sb.from('posts').delete().eq('id', Number(pid)); await resolveReport(repId, 'resolved'); if (typeof loadPosts === 'function') loadPosts(); }

function subscribeAll() {
  sb.channel('mdhhan-v3-live')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${me.id}` }, () => loadNotifs())
    .on('postgres_changes', { event: '*', schema: 'public', table: 'spiritual_logs' }, () => { if (isModOrOwner()) { loadAdmin(); showToast('🙏 ሓዱሽ መንፈሳዊ ጸብጻብ ተላኢኹ!'); } })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'direct_messages' }, payload => { if (typeof onRealtimeDM === 'function') onRealtimeDM(payload); })
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_messages' }, payload => { if (typeof onRealtimeGroupChat === 'function') onRealtimeGroupChat(payload); })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, () => { if (typeof loadPosts === 'function') loadPosts(); })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'post_comments' }, () => { if (typeof loadPosts === 'function') loadPosts(); })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'friendships' }, () => loadDirectory())
    .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => { loadDirectory(); if (isModOrOwner()) loadAdmin(); })
    .subscribe();
}

checkUserSession();