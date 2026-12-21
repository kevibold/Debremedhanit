// =========================================================
// ምድሓን - CONFIRMED LOCKED SUBMIT + CO-OWNERS + ONLINE + 7D/30D & 24H POOR
// =========================================================
const SUPABASE_URL = window.SUPABASE_URL || '';
const SUPABASE_ANON_KEY = window.SUPABASE_ANON_KEY || '';
const OWNER_EMAILS = ['kbromsahle21@gmail.com', 'natnaeltewelde19@gmail.com'];

let sb = null, me = null, myProf = null;
let profiles = [], groups = [], myGrpIds = new Set(), notifs = [];
let todayLog = {}, myLogsRows = [], currentMsgs = [];
let chatMode = 'public', chatGrpId = null, dmUser = null, replyTo = null;
let admFilter = 'all', defPrompt = null, pendSub = null, ownerVerseNote = '';
let lastNotifId = 0, presenceTimer = null, chatPollTimer = null, fastSyncTimer = null, typingChannel = null, typingTimer = null;

const DAILY_VERSES_AM = [
  '«እግዚአብሔር እረኛዬ ነው፥ የሚያሳጣኝም የለም።» — መዝሙረ ዳዊት 23:1',
  '«በእርሱ የሚያምን ሁሉ የዘላለም ሕይወት እንዲኖረው እንጂ እንዳይጠፋ እግዚአብሔር አንድያ ልጁን እስኪሰጥ ድረስ ዓለሙን እንዲሁ ወዶአልና።» — ዮሐንስ 3:16',
  '«ኃይልን በሚሰጠኝ በክርስቶስ ሁሉን እችላለሁ።» — ፊልጵስዩስ 4:13',
  '«በፍጹም ልብህ በእግዚአብሔር ታመን፥ በራስህም ማስተዋል አትደገፍ።» — ምሳሌ 3:5',
  '«እኔ ከአንተ ጋር ነኝና አትፍራ፤ እኔ አምላክህ ነኝና አትደንግጥ።» — ኢሳይያስ 41:10',
  '«እናንተ ደካሞች ሸክማችሁ የከበደ ሁሉ፥ ወደ እኔ ኑ፥ እኔም አሳርፋችኋለሁ።» — ማቴዎስ 11:28',
  '«ሕግህ ለእግሬ መብራት፥ ለመንገዴም ብርሃን ነው።» — መዝሙረ ዳዊት 119:105',
  '«እግዚአብሔርንም ለሚወዱት እንደ አሳቡም ለተጠሩት ነገር ሁሉ ለበጎ እንዲደረግ እናውቃለን።» — ሮሜ 8:28',
  '«አምላካችን መጠጊያችንና ኃይላችን፥ ባገኘን በታላቅ መከራም ረዳታችን ነው።» — መዝሙረ ዳዊት 46:1',
  '«በእናንተ ዘንድ ሁሉ በፍቅር ይሁን።» — 1ኛ ቆሮንቶስ 16:14',
  '«እግዚአብሔር ብርሃኔና መድኃኒቴ ነው፤ የሚያስፈራኝ ማን ነው?» — መዝሙረ ዳዊት 27:1',
  '«ነገር ግን አስቀድማችሁ የእግዚአብሔርን መንግሥት ጽድቁንም ፈልጉ፥ ይህም ሁሉ ይጨመርላችኋል።» — ማቴዎስ 6:33',
  '«ከእናንተ ግን ማንም ጥበብ ቢጎድለው፥ ሳይነቅፍ በልግስና ለሁሉ የሚሰጠውን እግዚአብሔርን ይለምን።» — ያዕቆብ 1:5',
  '«መንገድህን ለእግዚአብሔር አደራ ስጥ፥ በእርሱም ታመን፥ እርሱም ያደርግልሃል።» — መዝሙረ ዳዊት 37:5',
  '«በምትሄድበት ሁሉ አምላክህ እግዚአብሔር ከአንተ ጋር ነውና ጽና፥ አይዞህ፤ አትፍራ።» — ኢያሱ 1:9',
  '«ባንዝልም በጊዜው እናጭዳለንና መልካም ሥራን ለመሥራት አንታክት።» — ገላትያ 6:9',
  '«ዓይኖቼን ወደ ተራሮች አነሣሁ፤ ረዳቴ ሰማይንና ምድርን ከሠራ ከእግዚአብሔር ዘንድ ነው።» — መዝሙረ ዳዊት 121:1-2',
  '«ሰላምን እተውላችኋለሁ፥ ሰላሜን እሰጣችኋለሁ፤ ልባችሁ አይታወክ አይፍራም።» — ዮሐንስ 14:27',
  '«ሁልጊዜ ደስ ይበላችሁ፤ ሳታቋርጡ ጸልዩ፤ በሁሉ አመስግኑ።» — 1ኛ ተሰሎንቄ 5:16-18',
  '«አቤቱ፥ ንጹሕ ልብን ፍጠርልኝ፥ የቀናውንም መንፈስ በውስጤ አድስ።» — መዝሙረ ዳዊት 51:10',
  '«የሚያስተራርቁ ብፁዓን ናቸው፥ የእግዚአብሔር ልጆች ይባላሉና።» — ማቴዎስ 5:9',
  '«እርስ በርሳችሁም ቸሮችና ርኅሩኆች ሁኑ፥ እግዚአብሔርም በክርስቶስ ይቅር እንዳላችሁ ይቅር ተባባሉ።» — ኤፌሶን 4:32',
  '«እግዚአብሔር ቸር እንደ ሆነ ቅመሱ እዩም፤ በእርሱ የሚታመን ሰው ምስጉን ነው።» — መዝሙረ ዳዊት 34:8',
  '«የእግዚአብሔር ስም የጸና ግንብ ነው፤ ጻድቅ ወደ እርሱ ሮጦ ከፍ ከፍ ይላል።» — ምሳሌ 18:10',
  '«ለምኑ፥ ይሰጣችሁማል፤ ፈልጉ፥ ታገኙማላችሁ፤ መዝጊያን አንኳኩ፥ ይከፈትላችሁማል።» — ማቴዎስ 7:7',
  '«በልዑል መጠጊያ የሚኖር ሁሉን በሚችል አምላክ ጥላ ውስጥ ያድራል።» — መዝሙረ ዳዊት 91:1',
  '«በተስፋ ደስ ይበላችሁ፤ በመከራ ታገሡ፤ በጸሎት ጽኑ።» — ሮሜ 12:12',
  '«በእነዚህም ሁሉ ላይ የፍጻሜ ማሰሪያ የሆነውን ፍቅርን ልበሱት።» — ቆላስይስ 3:14',
  '«እግዚአብሔር የሠራት ቀን ይህች ናት፤ ሐሤትን እናድርግ በእርስዋም ደስ ይበለን።» — መዝሙረ ዳዊት 118:24',
  '«እነሆ በደጅ ቆሜ አንኳኳለሁ፤ ማንም ድምፄን ቢሰማ ደጁንም ቢከፍትልኝ፥ ወደ እርሱ እገባለሁ።» — ራእይ 3:20'
];

const svgLogo = `<svg viewBox="0 0 100 100" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="100" fill="#050507"/><path d="M50 12v14M43 19h14" stroke="#f6d57a" stroke-width="4" stroke-linecap="round"/><path d="M35 50c0-10 7-17 15-17s15 7 15 17v22H35V50z" fill="#e5b84b"/><path d="M22 58h13v14H22zM65 58h13v14H65z" fill="#c9962b"/><path d="M16 78q34-10 68 0" stroke="#f6d57a" stroke-width="3.5" fill="none"/></svg>`;
['hdrLogo', 'authLogo', 'pendLogo'].forEach(id => {
  const el = document.getElementById(id); if (!el) return;
  const im = document.createElement('img'); im.src = './file_000000003588211ba3eccd21abf1e78.png';
  im.onerror = () => { el.innerHTML = svgLogo; }; el.appendChild(im);
});

if (SUPABASE_URL.startsWith('http') && SUPABASE_ANON_KEY.length > 20) sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); defPrompt = e; document.getElementById('installBanner')?.classList.remove('hidden'); document.getElementById('installHdr')?.classList.remove('hidden'); });
async function installPWA() { if (!defPrompt) return alert('ኣብ Chrome menu (⋮) "Add to Home screen" ጠውቕ።'); defPrompt.prompt(); await defPrompt.userChoice; defPrompt = null; document.getElementById('installBanner')?.classList.add('hidden'); }

function esc(s) { return String(s || '').replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m])); }
function isOnline(p) { return p?.last_seen_at && (Date.now() - new Date(p.last_seen_at).getTime() < 120000); }
function avHtml(p) { const ch = esc((p?.full_name || 'ም').charAt(0).toUpperCase()); return `<div class="av">${ch}${isOnline(p) ? '<span class="dot-on" style="position:absolute;bottom:0;right:0;border:1.5px solid #000"></span>' : ''}</div>`; }
function showToast(msg, fn) { const box = document.getElementById('toastBox'); if (!box) return; const d = document.createElement('div'); d.className = 'toast'; d.innerText = msg; d.onclick = () => { d.remove(); if (fn) fn(); }; box.appendChild(d); setTimeout(() => d.remove(), 4000); }
function browserAlert(title, body) { try { if (navigator.vibrate) navigator.vibrate(120); } catch {} if ('Notification' in window && Notification.permission === 'granted') { try { new Notification(title, { body, icon: './file_000000003588211ba3eccd21abf1e78.png' }); } catch {} } }
function isOwnerEmail(em) { return OWNER_EMAILS.includes((em || '').toLowerCase()); }
function isModOrOwner() { return myProf && (myProf.role === 'admin' || myProf.role === 'moderator' || isOwnerEmail(myProf.email)); }

// AUTHENTICATION
function resolveLoginEmail(raw) { const s = (raw || '').trim().toLowerCase(); if (s.includes('@')) return { email: s, uname: s.split('@')[0] }; const clean = s.replace(/[^a-z0-9._-]/g, ''); return clean.length >= 3 ? { email: `${clean}@mdhhan.app`, uname: clean } : null; }
function setMsg(m) { document.getElementById('authMsg').innerText = m; }

async function signUp() {
  const full_name = document.getElementById('fnIn').value.trim(), pw = document.getElementById('pwIn').value, idObj = resolveLoginEmail(document.getElementById('usrIn').value);
  if (!full_name || !idObj || pw.length < 6) return setMsg('ምሉእ ስም፣ English Username (3+ ፊደላት ንኣብነት dawit21) ከምኡውን 6+ Password ኣእቱ።');
  document.getElementById('regBtn').innerText = '⏳...';
  const { data, error } = await sb.auth.signUp({ email: idObj.email, password: pw, options: { data: { full_name, username: idObj.uname } } });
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
async function logout() { localStorage.removeItem('mdhhan_prof_cache'); await sb.auth.signOut(); location.reload(); }

async function checkUserSession() {
  if (!sb) return;
  const { data: { session } } = await sb.auth.getSession(); const user = session?.user;
  if (!user) return showScr('authScreen');
  me = user;
  try {
    const cached = JSON.parse(localStorage.getItem('mdhhan_prof_cache') || 'null');
    if (cached && cached.id === user.id && cached.status === 'approved') {
      myProf = cached; document.getElementById('logoutBtn').classList.remove('hidden'); initApp();
      sb.from('profiles').select('*').eq('id', user.id).single().then(({ data }) => { if (data) { myProf = data; localStorage.setItem('mdhhan_prof_cache', JSON.stringify(data)); if (data.status !== 'approved') location.reload(); } });
      return;
    }
  } catch {}
  const { data: p } = await sb.from('profiles').select('*').eq('id', user.id).single();
  myProf = p; document.getElementById('logoutBtn').classList.remove('hidden');
  if (!p || p.status === 'pending') {
    showScr('pendingScreen');
    if (!pendSub) pendSub = sb.channel('wait-appr').on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'profiles', filter: `id=eq.${user.id}` }, () => checkUserSession()).subscribe();
    return;
  }
  if (p.status === 'rejected' || p.status === 'suspended' || p.status === 'banned') {
    document.getElementById('pendTitle').innerText = p.status === 'suspended' ? '⛔ ኣካውንት ተኣጊዱ' : '❌ ሕቶኹም ተነጺጉ';
    document.getElementById('pendDesc').innerText = 'ብኽብረትኩም ምስ ኣመሓዳሪ ተራኸቡ።';
    return showScr('pendingScreen');
  }
  if (pendSub) { sb.removeChannel(pendSub); pendSub = null; }
  localStorage.setItem('mdhhan_prof_cache', JSON.stringify(p));
  initApp();
}

function showScr(id) { ['authScreen', 'pendingScreen', 'appArea'].forEach(s => document.getElementById(s).classList.add('hidden')); document.getElementById(id).classList.remove('hidden'); ['bNav', 'notifBtn'].forEach(x => document.getElementById(x).classList.toggle('hidden', id !== 'appArea')); }

let appBooted = false;
function initApp() {
  if (appBooted) return; appBooted = true; showScr('appArea');
  if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission().catch(() => {});
  const isMod = isModOrOwner();
  if (isMod) { document.getElementById('adminBox').classList.remove('hidden'); document.getElementById('admTopBtn').classList.remove('hidden'); }
  if (!document.getElementById('onlineBar')) {
    const ob = document.createElement('div'); ob.id = 'onlineBar'; ob.className = 'card';
    ob.style.cssText = 'padding:8px 10px;margin-bottom:9px;display:flex;gap:6px;overflow-x:auto;align-items:center';
    ob.innerHTML = '<span class="mut">🟢 Online...</span>';
    document.getElementById('tab-chat').insertBefore(ob, document.getElementById('tab-chat').firstChild);
  }
  if (!document.getElementById('emojiBar')) {
    const eb = document.createElement('div'); eb.id = 'emojiBar';
    eb.style.cssText = 'display:flex;gap:5px;margin-top:8px;overflow-x:auto;padding-bottom:2px';
    eb.innerHTML = ['🙏', '✝️', '❤️', '🕊️', '👍', '😊'].map(e => `<button type="button" class="btn-out" style="padding:4px 9px;font-size:14px" onclick="addChatEmoji('${e}')">${e}</button>`).join('') + `<button type="button" class="btn-out" style="padding:4px 9px;font-size:11.5px;white-space:nowrap" onclick="addChatEmoji('🙏 ኣሜን')">🙏 ኣሜን</button>`;
    const row = document.getElementById('chatIn').parentElement; row.parentElement.insertBefore(eb, row);
  }
  const dvBox = document.getElementById('dailyVerseBox'); if (dvBox) dvBox.style.boxShadow = '0 0 20px rgba(229,184,75,0.20)';
  renderMyProfUI(); renderEthScheduleText();

  sb.rpc('ping_presence').then(() => loadDirectory()).catch(() => {});
  sb.rpc('sync_reports_to_owner').then(() => { loadNotifs(); if (isMod) loadAdmin(); }).catch(() => {});
  Promise.all([loadDirectory(), loadMyLogs(), loadNotifs(), loadDailyVerse(), loadChat()]);
  if (isMod) loadAdmin();
  subscribeAll();

  if (!fastSyncTimer) {
    fastSyncTimer = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      loadNotifs(); loadDirectory();
      if (isModOrOwner()) sb.rpc('sync_reports_to_owner').then(() => loadAdmin()).catch(() => loadAdmin());
    }, 10000);
  }
  if (!presenceTimer) {
    presenceTimer = setInterval(() => { if (document.visibilityState === 'visible') sb.rpc('ping_presence').catch(() => {}); }, 25000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sb.rpc('ping_presence').then(() => loadDirectory()).catch(() => {}); });
  }
}

function addChatEmoji(txt) { const el = document.getElementById('chatIn'); el.value = (el.value ? el.value + ' ' : '') + txt; el.focus(); }
function goTab(t, btn) { ['chat', 'groups', 'sched', 'prof'].forEach(x => document.getElementById('tab-' + x).classList.add('hidden')); document.getElementById('tab-' + t).classList.remove('hidden'); document.querySelectorAll('.nb').forEach((b, i) => b.classList.toggle('on', btn ? b === btn : ['chat', 'groups', 'sched', 'prof'][i] === t)); if (t === 'chat') loadChat(); if (t === 'prof' && isModOrOwner()) loadAdmin(); }
function openAdminTab() { goTab('prof'); document.getElementById('adminBox').scrollIntoView({ behavior: 'smooth' }); }

function renderOnlineBar() {
  const ob = document.getElementById('onlineBar'); if (!ob) return;
  const onUsers = profiles.filter(p => p.status === 'approved' && p.is_active !== false && (p.id === me.id || isOnline(p)));
  ob.innerHTML = `<span style="font-size:11.5px;font-weight:700;color:var(--grn);white-space:nowrap">🟢 Online (${onUsers.length}):</span>` +
    onUsers.map(u => `<button type="button" class="btn-out" style="padding:3px 8px;font-size:11px;white-space:nowrap" onclick="openUserModal('${u.id}')">🟢 ${esc(u.full_name)}</button>`).join('');
}

async function loadDirectory() {
  const [{ data: ps }, { data: gs }, { data: gms }] = await Promise.all([sb.from('profiles').select('*').order('full_name'), sb.from('groups').select('*').order('created_at', { ascending: false }), sb.from('group_members').select('*')]);
  profiles = ps || []; groups = gs || []; myGrpIds = new Set((gms || []).filter(m => m.user_id === me.id).map(m => m.group_id));
  renderOnlineBar(); renderGroupsUI(); renderMembers(); renderDmContacts();
}
function subGrpTab(s, btn) { ['groups', 'members'].forEach(x => document.getElementById('sub-' + x).classList.toggle('hidden', x !== s)); btn.parentElement.querySelectorAll('button').forEach(b => b.classList.remove('on')); btn.classList.add('on'); }
async function createGroup() { const name = document.getElementById('gNameIn').value.trim(), description = document.getElementById('gDescIn').value.trim(); if (!name) return; document.getElementById('gNameIn').value = ''; document.getElementById('gDescIn').value = ''; await sb.from('groups').insert({ name, description, created_by: me.id }); await loadDirectory(); showToast('👥 ጉጅለ ተፈጢሩ!'); }
function renderGroupsUI() {
  const myGs = groups.filter(g => myGrpIds.has(g.id));
  document.getElementById('grpChatSel').innerHTML = `<option value="">🌐 ኩሉ ማሕበር</option>` + myGs.map(g => `<option value="${g.id}">👥 ${esc(g.name)}</option>`).join('');
  document.getElementById('grpList').innerHTML = groups.map(g => { const j = myGrpIds.has(g.id); return `<div class="row"><div><b>👥 ${esc(g.name)}</b><div class="mut">${esc(g.description || '')}</div></div><div style="display:flex;gap:5px">${j ? `<button class="btn" onclick="openGroupChatById(${g.id})">💬 ዕላል</button><button class="btn-red" onclick="leaveGrp(${g.id})">ውጻእ</button>` : `<button class="btn-out" onclick="joinGrp(${g.id})">ተጸንበር</button>`}</div></div>`; }).join('') || '<p class="mut">ገና ጉጅለ የለን።</p>';
}
async function joinGrp(gid) { await sb.from('group_members').insert({ group_id: gid, user_id: me.id }); await loadDirectory(); showToast('✅ ተጸንቢርካ!'); }
async function leaveGrp(gid) { await sb.from('group_members').delete().match({ group_id: gid, user_id: me.id }); if (chatGrpId === gid) chatGrpId = null; loadDirectory(); }
function openGroupChatById(gid) { chatGrpId = gid; document.getElementById('grpChatSel').value = String(gid); setChatMode('public'); goTab('chat'); }

function renderMembers() {
  const q = (document.getElementById('memSearch')?.value || '').toLowerCase();
  const list = profiles.filter(p => p.status === 'approved' && p.is_active !== false && p.id !== me.id && (p.full_name.toLowerCase().includes(q) || (p.username || '').toLowerCase().includes(q)));
  document.getElementById('memList').innerHTML = list.map(u => `<div class="row"><div style="display:flex;gap:9px;align-items:center;cursor:pointer" onclick="openUserModal('${u.id}')">${avHtml(u)}<div><b>${esc(u.full_name)}</b> <span class="mut">${isOnline(u)?'🟢 Online':''}</span><div class="mut">@${esc(u.username || '')} ${u.location ? '• ' + esc(u.location) : ''}</div></div></div><div style="display:flex;gap:5px"><button class="btn-out" onclick="openUserModal('${u.id}')">👤 Profile</button><button class="btn" onclick="startDM('${u.id}')">💬</button></div></div>`).join('') || '<p class="mut">ካልእ ኣባል የለን።</p>';
}
function openUserModal(uid) {
  const u = profiles.find(p => p.id === uid); if (!u) return;
  openModal(`<div style="text-align:center"><div style="display:inline-block;margin-bottom:8px">${avHtml(u)}</div><h2>${esc(u.full_name)}</h2><div class="mut">@${esc(u.username || '')} • ${isOnline(u) ? '🟢 Online' : 'Offline'}</div>${u.bio ? `<p class="mut" style="margin-top:6px">${esc(u.bio)}</p>` : ''}${u.location ? `<div class="mut" style="margin-top:4px">📍 ${esc(u.location)}</div>` : ''}<div class="mut" style="margin-top:4px">ተጸንቢሩ: ${new Date(u.created_at).toLocaleDateString()}</div>${uid !== me.id ? `<button class="btn" style="width:100%;margin-top:12px" onclick="closeModal();startDM('${u.id}')">🔒 ብሕታዊ መልእኽቲ ልኣኽ</button>` : ''}<button class="btn-out" style="width:100%;margin-top:8px;justify-content:center" onclick="closeModal()">ዕጸው</button></div>`);
}
function openModal(html) { document.getElementById('modalBody').innerHTML = html; document.getElementById('appModal').classList.remove('hidden'); }
function closeModal() { document.getElementById('appModal').classList.add('hidden'); }

// LIVE CHAT
function setChatMode(m) {
  chatMode = m; document.getElementById('cmPub').classList.toggle('on', m === 'public'); document.getElementById('cmDM').classList.toggle('on', m === 'dm');
  if (m === 'public') { document.getElementById('dmPicker').classList.add('hidden'); document.getElementById('chatCard').classList.remove('hidden'); document.getElementById('dmBack').classList.add('hidden'); document.getElementById('grpChatSel').classList.remove('hidden'); const g = groups.find(x => x.id == chatGrpId); document.getElementById('chatHead').innerText = g ? `👥 ጉጅለ: ${g.name}` : '🌐 ናይ ማሕበር ዕላል'; document.getElementById('chatStatus').innerText = 'Live Group Chat'; loadChat(); } else showDmPicker();
}
function switchGrpChat(v) { chatGrpId = v ? Number(v) : null; setChatMode('public'); }
function showDmPicker() { dmUser = null; document.getElementById('dmPicker').classList.remove('hidden'); document.getElementById('chatCard').classList.add('hidden'); renderDmContacts(); }
async function renderDmContacts() {
  const { data: dms } = await sb.from('direct_messages').select('*').or(`sender_id.eq.${me.id},receiver_id.eq.${me.id}`).order('created_at', { ascending: false }).limit(150);
  const list = dms || [], q = (document.getElementById('dmSearchIn')?.value || '').toLowerCase(), unreadTotal = list.filter(m => m.receiver_id === me.id && !m.read_at && !m.deleted).length;
  const b = document.getElementById('dmBdg'); b.innerText = unreadTotal; b.classList.toggle('hidden', unreadTotal === 0);
  const others = profiles.filter(p => p.status === 'approved' && p.is_active !== false && p.id !== me.id && (p.full_name.toLowerCase().includes(q) || (p.username || '').toLowerCase().includes(q)));
  document.getElementById('dmList').innerHTML = others.map(u => { const conv = list.filter(m => m.sender_id === u.id || m.receiver_id === u.id), last = conv[0], un = conv.filter(m => m.sender_id === u.id && !m.read_at).length; return `<div class="row" style="cursor:pointer" onclick="startDM('${u.id}')"><div style="display:flex;gap:9px;align-items:center">${avHtml(u)}<div><b>${esc(u.full_name)}</b> ${isOnline(u)?'<span style="color:var(--grn);font-size:10.5px">● Online</span>':''}<div class="mut">${last ? esc(last.deleted ? '🚫 ተሰሪዙ' : last.message) : 'ሓዱሽ ዕላል ጀምር'}</div></div></div>${un ? `<span class="pill fast">${un}</span>` : '<span class="mut">→</span>'}</div>`; }).join('') || '<p class="mut">ካልእ ኣባል የለን</p>';
}
function startDM(uid) {
  dmUser = profiles.find(p => p.id === uid); if (!dmUser) return;
  chatMode = 'dm'; document.getElementById('cmPub').classList.remove('on'); document.getElementById('cmDM').classList.add('on');
  document.getElementById('dmPicker').classList.add('hidden'); document.getElementById('chatCard').classList.remove('hidden');
  document.getElementById('dmBack').classList.remove('hidden'); document.getElementById('grpChatSel').classList.add('hidden');
  document.getElementById('chatHead').innerText = '🔒 ' + dmUser.full_name;
  document.getElementById('chatStatus').innerText = isOnline(dmUser) ? '🟢 Online' : `Last active: ${dmUser.last_seen_at ? new Date(dmUser.last_seen_at).toLocaleTimeString() : 'Offline'}`;
  goTab('chat'); setupTypingChannel(); loadChat();
}
function setupTypingChannel() { if (typingChannel) sb.removeChannel(typingChannel); if (!dmUser) return; typingChannel = sb.channel('typ-' + [me.id, dmUser.id].sort().join('_')).on('broadcast', { event: 'typing' }, ({ payload }) => { if (payload.uid === dmUser?.id) { document.getElementById('chatStatus').innerText = '✍️ ይጽሕፍ ኣሎ (Typing...)'; clearTimeout(typingTimer); typingTimer = setTimeout(() => { if (dmUser) document.getElementById('chatStatus').innerText = isOnline(dmUser) ? '🟢 Online' : 'Offline'; }, 2500); } }).subscribe(); }
function sendTypingSignal() { if (typingChannel && dmUser) typingChannel.send({ type: 'broadcast', event: 'typing', payload: { uid: me.id } }); }

async function loadChat() {
  if (chatMode === 'dm' && dmUser) {
    const { data } = await sb.from('direct_messages').select('*').or(`and(sender_id.eq.${me.id},receiver_id.eq.${dmUser.id}),and(sender_id.eq.${dmUser.id},receiver_id.eq.${me.id})`).order('created_at').limit(80);
    currentMsgs = data || [];
    const unreadIds = currentMsgs.filter(m => m.receiver_id === me.id && !m.read_at).map(m => m.id);
    if (unreadIds.length) sb.from('direct_messages').update({ read_at: new Date().toISOString() }).in('id', unreadIds).then(() => renderDmContacts());
  } else {
    let q = sb.from('chat_messages').select('*').order('created_at').limit(80); q = chatGrpId ? q.eq('group_id', chatGrpId) : q.is('group_id', null);
    const { data } = await q; currentMsgs = data || [];
  }
  renderCurrentChat();
  if (!chatPollTimer) chatPollTimer = setInterval(() => { if (document.visibilityState === 'visible' && !document.getElementById('tab-chat').classList.contains('hidden') && !document.getElementById('chatCard').classList.contains('hidden')) loadChat(); }, 1500);
}
function renderCurrentChat() {
  const box = document.getElementById('chatBox'), mMap = Object.fromEntries(currentMsgs.map(m => [m.id, m])), near = box.scrollHeight - box.scrollTop - box.clientHeight < 120;
  box.innerHTML = currentMsgs.map(m => {
    const isMe = (m.sender_id || m.user_id) === me.id, isDM = chatMode === 'dm', isTemp = String(m.id).startsWith('t');
    const rep = m.reply_to_id && mMap[m.reply_to_id] ? `<div class="bbl-quote">↩️ ${esc(mMap[m.reply_to_id].message)}</div>` : '', txt = m.deleted ? '<i class="mut">🚫 መልእኽቲ ተሰሪዙ</i>' : esc(m.message || '');
    const stIcon = isMe ? (isTemp ? '⏳' : (isDM ? (m.read_at ? '✓✓' : '✓ Delivered') : '✓')) : '';
    const acts = isDM && !m.deleted && !isTemp ? `<div class="bbl-acts"><button class="btn-ghost" style="padding:0 3px" onclick="setReply(${m.id},'${esc((m.message||'').slice(0,25))}')">↩️</button><button class="btn-ghost" style="padding:0 3px" onclick="reactDM(${m.id},'❤️')">❤️</button>${isMe?`<button class="btn-ghost" style="padding:0 3px" onclick="editDM(${m.id})">✏️</button><button class="btn-ghost" style="padding:0 3px" onclick="delDM(${m.id})">🗑️</button>`:''}</div>` : '';
    return `<div class="bbl ${isMe?'m':'o'}">${!isMe&&!isDM?`<div style="font-size:10.5px;color:var(--gold);font-weight:700;cursor:pointer" onclick="openUserModal('${m.user_id}')">${esc(m.sender_name)}</div>`:''}${rep}<div>${txt}</div><div class="bbl-meta">${m.reaction?`<span>${esc(m.reaction)}</span>`:''}${m.edited?'<span>(edited)</span>':''}<span>${new Date(m.created_at).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</span><span>${stIcon}</span></div>${acts}</div>`;
  }).join('') || '<p class="mut" style="text-align:center;margin-top:20px">ሰላም በሉ! 👋</p>';
  if (near || !box.dataset.loaded) { box.scrollTop = box.scrollHeight; box.dataset.loaded = '1'; }
}
function setReply(id, prev) { replyTo = id; document.getElementById('replyBar').classList.remove('hidden'); document.getElementById('replyTxt').innerText = '↩️ ' + prev; }
function clearReply() { replyTo = null; document.getElementById('replyBar').classList.add('hidden'); }
async function sendChat() {
  const el = document.getElementById('chatIn'), msg = el.value.trim(); if (!msg) return; el.value = ''; const repId = replyTo; clearReply(); sb.rpc('ping_presence').catch(() => {});
  if (chatMode === 'dm' && dmUser) { currentMsgs.push({ id: 't' + Date.now(), sender_id: me.id, receiver_id: dmUser.id, message: msg, reply_to_id: repId, created_at: new Date().toISOString() }); renderCurrentChat(); await sb.from('direct_messages').insert({ sender_id: me.id, receiver_id: dmUser.id, message: msg, reply_to_id: repId }); }
  else { currentMsgs.push({ id: 't' + Date.now(), user_id: me.id, sender_name: myProf.full_name, message: msg, created_at: new Date().toISOString() }); renderCurrentChat(); await sb.from('chat_messages').insert({ user_id: me.id, sender_name: myProf.full_name, message: msg, group_id: chatGrpId }); }
  loadChat();
}
async function editDM(id) { const t = prompt('መልእኽቲ ኣስተኻኽል:'); if (!t?.trim()) return; await sb.from('direct_messages').update({ message: t.trim(), edited: true }).eq('id', id); loadChat(); }
async function delDM(id) { await sb.from('direct_messages').update({ deleted: true, message: '' }).eq('id', id); loadChat(); }
async function reactDM(id, r) { await sb.from('direct_messages').update({ reaction: r }).eq('id', id); loadChat(); }

// ETHIOPIAN CALENDAR, CONFIRMED LOCKED SUBMIT, STRICT 7D/30D & 24H POOR
const DAYS_EN = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
function getEthInfo(off = 0) {
  const now = new Date(Date.now() + (off * 86400000) + (3 * 3600000));
  const y = now.getUTCFullYear(), m = now.getUTCMonth() + 1, d = now.getUTCDate(), dow = now.getUTCDay(), hr = now.getUTCHours();
  const a = Math.floor((14 - m) / 12), y2 = y + 4800 - a, m2 = m + 12 * a - 3;
  const jdn = d + Math.floor((153 * m2 + 2) / 5) + 365 * y2 + Math.floor(y2 / 4) - Math.floor(y2 / 100) + Math.floor(y2 / 400) - 32045;
  const r = (jdn - 1723856) % 1461, n = (r % 365) + 365 * Math.floor(r / 1460);
  const ey = 4 * Math.floor((jdn - 1723856) / 1461) + Math.floor(r / 365) - Math.floor(r / 1460), em = Math.floor(n / 30) + 1, ed = (n % 30) + 1;
  const ms = ['መስከረም','ጥቅምቲ','ሕዳር','ታሕሳስ','ጥሪ','ለካቲት','መጋቢት','ሚያዝያ','ግንቦት','ሰነ','ሓምለ','ነሓሰ','ጳጉሜን'];
  return { ey, em, ed, hr, dayNum: Math.floor((Date.now() + (3 * 3600000)) / 86400000), dayLabel: `${d} ${DAYS_EN[dow]}`, label: `${d} ${DAYS_EN[dow]} • ${ms[em - 1] || ''} ${ed}`, dow, iso: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}` };
}
function isoToEatDate(ts) { const dt = new Date(new Date(ts).getTime() + 3 * 3600000); return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`; }
function daysBetweenIso(f, t) { return Math.max(1, Math.round((new Date(t + 'T00:00:00Z') - new Date(f + 'T00:00:00Z')) / 86400000) + 1); }

const ETH_FEASTS = { 1:'ልደታ ማርያም / ቅዱስ ኤልያስ', 3:'በዓታ ማርያም', 5:'ኣቡነ ገብረ መንፈስ ቅዱስ', 7:'ቅድስት ሥላሴ', 12:'ቅዱስ ሚካኤል', 13:'እግዚአብሔር ኣብ', 16:'ኪዳነ ምሕረት', 19:'ቅዱስ ገብርኤል', 21:'ቅድስት ድንግል ማርያም', 23:'ቅዱስ ጊዮርጊስ', 24:'ኣቡነ ተክለ ሃይማኖት', 27:'መድኃኔዓለም', 28:'ኣማኑኤል', 29:'በዓለ ወልድ (ቅዱስ ቁርባን)', 30:'ቅዱስ ማርቆስ' };
function getTodayAmharicVerse() { return DAILY_VERSES_AM[getEthInfo().dayNum % DAILY_VERSES_AM.length]; }
function copyTodayVerse() { navigator.clipboard?.writeText(`📖 ${getTodayAmharicVerse()}\n— ደብረ መድሃኒት ዓድዋ`); showToast('📋 ቃል ተቐዲሑ!'); }
async function shareVerseToChat() { await sb.from('chat_messages').insert({ user_id: me.id, sender_name: myProf.full_name, message: `📖 የዕለቱ የመጽሐፍ ቅዱስ ቃል:\n${getTodayAmharicVerse()}`, group_id: chatGrpId }); showToast('💬 ናብ ዕላል ተላኢኹ!'); goTab('chat'); }
function calcStreak(rows) { const map = new Map(rows.map(r => [r.log_date, dayScoreObj(r, r.log_date).pct])); let s = 0; for (let i = 0; i < 31; i++) { const pct = map.get(getEthInfo(-i).iso) || 0; if (pct >= 45) s++; else if (i === 0) continue; else break; } return s; }

function renderDailyVerseBox() {
  const eth = getEthInfo(), greet = eth.hr < 12 ? '🌅 ሰላም ንግሆ' : eth.hr < 18 ? '☀️ ሰላም ቀትሪ' : '🌙 ሰላም ምሸት', streak = calcStreak(myLogsRows), tDone = dayScoreObj(todayLog, eth.iso).done;
  const warn14h = (eth.hr >= 14 && tDone === 0) ? `<div class="pill poor" style="display:block;margin-top:8px;padding:7px 9px;border-radius:9px">⏰ 14+ ሰዓት ሓሊፉ (${eth.dayLabel})! ሎሚ እንተዘይመሊእካ ድሕሪ 24 ሰዓት Poor ተባሂሉ ናብ ኣመሓዳሪ ይስደድ!</div>` : '';
  document.getElementById('dailyVerseTxt').innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><span style="color:var(--gold2);font-size:13px">${greet}, <b>${esc(myProf?.full_name || '')}</b></span><span class="pill ${streak ? 'fast' : 'med'}">🔥 ${streak} መዓልቲ Streak</span></div><div>📖 <b>የዕለቱ የመጽሐፍ ቅዱስ ቃል:</b><br/>${esc(getTodayAmharicVerse())}</div><div style="display:flex;gap:6px;margin-top:8px"><button type="button" class="btn-out" onclick="copyTodayVerse()">📋 ቅዳሕ</button><button type="button" class="btn-out" onclick="shareVerseToChat()">💬 ናብ ዕላል ኣካፍል</button></div>${warn14h}${ownerVerseNote ? `<div class="mut" style="margin-top:7px;border-top:1px solid var(--bd);padding-top:6px;color:var(--gold2)">📌 <b>መልእኽቲ ኣመሓዳሪ:</b> ${esc(ownerVerseNote)}</div>` : ''}`;
}

function renderEthScheduleText() {
  const eth = getEthInfo();
  document.getElementById('ethDateBadge').innerText = eth.label;
  document.getElementById('feastBanner').innerText = ETH_FEASTS[eth.ed] ? `✝️ ናይ ሎሚ ዕለት በዓል: ${ETH_FEASTS[eth.ed]}` : '';
  document.getElementById('fastDayHint').innerText = (eth.dow === 2 || eth.dow === 3 || eth.dow === 5) ? '(ሎሚ መዓልቲ ጾም እዩ)' : '(ሎሚ ስሩዕ ጾም የብሉን)';
  renderDailyVerseBox();
  const wk = ['ሰንበት: ቅዳሴን ቅዱስ ቁርባንን (12:00–3:00 ንግሆ)', 'ሰኑይ: ንባብ መጽሓፍ ቅዱስ (1–2 ምዕራፍ @ 2:00 ምሸት) • ጾም የብሉን', 'ሰሉስ: ፈኲስ ጾም (ናይ ጾም ምሳ @ 6:00 ቀትሪ) + 15 ደቂቕ ጸሎት', 'ረቡዕ: ጾመ ድኅነት + መዝሙረ ዳዊት @ 2:00 ምሸት', 'ሓሙስ: ንባብ መጽሓፍ ቅዱስ (1–2 ምዕራፍ @ 2:00 ምሸት) • ጾም የብሉን', 'ዓርቢ: ጾመ ድኅነት + ናይ ይቕሬታ ጸሎት @ 2:00 ምሸት', 'ቀዳም: 2–3 ምዕራፍ ንባብ @ 4:00 ንግሆ • ዕረፍቲ'][eth.dow];
  let mo = 'ዕለት 1–20: ስሩዕ መደብ';
  if (eth.em === 13) mo = 'ጳጉሜን: ፍሉይ ጸሎትን ጾምን'; else if (eth.ed >= 21 && eth.ed <= 25) mo = eth.ed === 25 ? 'ዕለት 25: ሎሚ ንኣቦ ንስሓ ደውል!' : 'ዕለት 21–25: ርእሰ-ምርመራ'; else if (eth.ed >= 26 && eth.ed <= 28) mo = 'ዕለት 27–28: ወርሓዊ ንስሓ (@ 10:00 ድ.ቀ)'; else if (eth.ed >= 29) mo = 'ዕለት 29: በዓለ ወልድ — ቅዱስ ቁርባን';
  document.getElementById('todayPlanHighlight').innerHTML = `<b>📌 ሎሚ:</b> ${wk}<br/><b>🗓️ ወርሓዊ:</b> ${mo}`;
}

function dayScoreObj(row, fallbackIso) {
  if (!row) return { done: 0, target: 4, pct: 0, hasAny: false };
  const iso = row.log_date || fallbackIso, dow = new Date(iso + 'T00:00:00Z').getUTCDay();
  const isFastDay = dow === 2 || dow === 3 || dow === 5, isSun = dow === 0;
  const prayers = (row.morning_prayer ? 1 : 0) + (row.midday_prayer ? 1 : 0) + (row.evening_slot ? 1 : 0) + (row.night_prayer ? 1 : 0);
  const target = (isFastDay || isSun) ? 5 : 4;
  const done = prayers + (isFastDay ? (row.fasting ? 1 : 0) : (isSun ? (row.liturgy_communion ? 1 : 0) : 0));
  const bonus = (!isFastDay && row.fasting) ? 1 : 0;
  return { done, target, pct: Math.min(100, Math.round(((done + bonus) / target) * 100)), prayers, hasAny: prayers > 0 || !!row.fasting || !!row.confession || !!row.liturgy_communion };
}
function rateFromPct(pct) { return pct >= 80 ? { txt: 'Excellent', cls: 'fast' } : pct >= 45 ? { txt: 'Medium', cls: 'med' } : { txt: 'Poor', cls: 'poor' }; }

function analyzeMemberLogs(rows, joinCreatedAt, todayIso) {
  const eth = getEthInfo(), yestIso = getEthInfo(-1).iso, wStart = getEthInfo(-6).iso, mStart = getEthInfo(-29).iso;
  const joinIso = joinCreatedAt ? isoToEatDate(joinCreatedAt) : todayIso, daysJoined = daysBetweenIso(joinIso, todayIso);
  const hasWeekly = daysJoined >= 7, hasMonthly = daysJoined >= 30;
  const todayRes = dayScoreObj(rows.find(r => r.log_date === todayIso) || null, todayIso);
  const yestRes = yestIso >= joinIso ? dayScoreObj(rows.find(r => r.log_date === yestIso) || null, yestIso) : null;
  let wDone = 0, wTarget = 0, mDone = 0, mTarget = 0, mPray = 0, mFast = 0, mConf = 0, mComm = 0;
  rows.forEach(r => {
    const p = (r.morning_prayer ? 1 : 0) + (r.midday_prayer ? 1 : 0) + (r.evening_slot ? 1 : 0) + (r.night_prayer ? 1 : 0), d = dayScoreObj(r, todayIso);
    if (r.log_date >= wStart) { wDone += Math.min(d.target, d.done + (d.pct === 100 && d.done < d.target ? 1 : 0)); wTarget += d.target; }
    if (r.log_date >= mStart) { mPray += p; if (r.fasting) mFast++; if (r.confession) mConf++; if (r.liturgy_communion) mComm++; mDone += Math.min(d.target, d.done + (d.pct === 100 && d.done < d.target ? 1 : 0)); mTarget += d.target; }
  });
  const wFull = wTarget + (Math.max(0, 7 - rows.filter(r => r.log_date >= wStart).length) * 4);
  const weekPct = hasWeekly && wFull > 0 ? Math.min(100, Math.round((wDone / wFull) * 100)) : 0;
  const mFull = mTarget + (Math.max(0, 30 - rows.filter(r => r.log_date >= mStart).length) * 4);
  const monthPct = hasMonthly && mFull > 0 ? Math.min(100, Math.round((mDone / mFull) * 100)) : 0;
  return { dayLabel: eth.dayLabel, daysJoined, hasWeekly, hasMonthly, todaySubmitted: todayRes.hasAny, todayPct: todayRes.pct, todayLvl: rateFromPct(todayRes.pct), yestMissed24h: yestRes !== null && !yestRes.hasAny, weekPct, weekLvl: rateFromPct(weekPct), monthPct, monthLvl: rateFromPct(monthPct), mPray, mFast, mConf, mComm, streak: calcStreak(rows) };
}

async function loadMyLogs() {
  const today = getEthInfo().iso, m30 = getEthInfo(-29).iso;
  const { data } = await sb.from('spiritual_logs').select('*').eq('user_id', me.id).gte('log_date', m30);
  myLogsRows = data || []; todayLog = myLogsRows.find(r => r.log_date === today) || { user_id: me.id, log_date: today };
  renderLogUI();
}
function renderLogUI() {
  const today = getEthInfo().iso; todayLog.log_date = todayLog.log_date || today;
  ['morning_prayer', 'midday_prayer', 'evening_slot', 'night_prayer', 'fasting', 'confession', 'liturgy_communion'].forEach(k => {
    const done = !!todayLog[k], btn = document.getElementById('b-' + k);
    document.getElementById('r-' + k).classList.toggle('done', done);
    btn.innerText = done ? '🔒 ተላኢኹ' : 'Submit'; btn.disabled = done; btn.style.opacity = done ? '0.85' : '1';
  });
  const st = analyzeMemberLogs(myLogsRows, myProf.created_at, today);
  document.getElementById('lblTodayScore').innerText = st.todaySubmitted ? `${st.dayLabel} — ${st.todayPct}% (${st.todayLvl.txt})` : `${st.dayLabel} — ⏳ ገና ኣይተመልአን (Waiting 24h)`;
  document.getElementById('barToday').style.width = st.todayPct + '%';
  const wkWrap = document.getElementById('barWeek').parentElement.parentElement;
  wkWrap.classList.toggle('hidden', !st.hasWeekly);
  if (st.hasWeekly) { document.getElementById('lblWeekScore').innerText = `${st.weekPct}% (${st.weekLvl.txt})`; document.getElementById('barWeek').style.width = st.weekPct + '%'; }
  const moEl = document.getElementById('lblMonthSum');
  moEl.classList.toggle('hidden', !st.hasMonthly);
  if (st.hasMonthly) moEl.innerText = `ወርሓዊ (${st.monthLvl.txt} ${st.monthPct}%): ጸሎት ${st.mPray} • ጾም ${st.mFast} • ንስሓ ${st.mConf} • ቁርባን ${st.mComm}`;
  const rp = document.getElementById('myRatingPill'); rp.innerText = st.todaySubmitted ? `${st.dayLabel}: ${st.todayLvl.txt} (${st.todayPct}%)` : `${st.dayLabel}: Waiting (24h)`; rp.className = 'pill ' + (st.todaySubmitted ? st.todayLvl.cls : 'med');
  renderDailyVerseBox();
}

// CONFIRMED LOCKED SUBMIT: Saves to Supabase FIRST before locking!
async function togLog(field) {
  if (todayLog[field]) return showToast('🔒 ድሮ ናብ ኣመሓዳሪ ተላኢኹ እዩ — ክምለስ ኣይከኣልን!');
  const btn = document.getElementById('b-' + field); btn.disabled = true; btn.innerText = '⏳...';
  const today = getEthInfo().iso;
  const payload = {
    user_id: me.id, log_date: today,
    morning_prayer: !!(field === 'morning_prayer' || todayLog.morning_prayer),
    midday_prayer: !!(field === 'midday_prayer' || todayLog.midday_prayer),
    evening_slot: !!(field === 'evening_slot' || todayLog.evening_slot),
    night_prayer: !!(field === 'night_prayer' || todayLog.night_prayer),
    fasting: !!(field === 'fasting' || todayLog.fasting),
    confession: !!(field === 'confession' || todayLog.confession),
    liturgy_communion: !!(field === 'liturgy_communion' || todayLog.liturgy_communion),
    updated_at: new Date().toISOString()
  };
  const { data, error } = await sb.from('spiritual_logs').upsert(payload, { onConflict: 'user_id,log_date' }).select().single();
  if (error) { btn.disabled = false; btn.innerText = 'Submit'; return showToast('❌ Error saving: ' + error.message); }
  todayLog = data || payload;
  const idx = myLogsRows.findIndex(r => r.log_date === today);
  if (idx >= 0) myLogsRows[idx] = { ...todayLog }; else myLogsRows.push({ ...todayLog });
  renderLogUI(); sb.rpc('ping_presence').catch(() => {});
  showToast(`🔒 ${getEthInfo().dayLabel} ናብ ኣመሓዳሪ ተላኢኹ!`);
  if (isModOrOwner()) loadAdmin();
}

// ADMIN DASHBOARD
async function loadDailyVerse() { const { data } = await sb.from('app_settings').select('value').eq('key', 'daily_verse').single(); ownerVerseNote = data?.value || ''; if (document.getElementById('admVerseIn')) document.getElementById('admVerseIn').value = ownerVerseNote; renderDailyVerseBox(); }
async function saveDailyVerse() { const val = document.getElementById('admVerseIn').value.trim(); await sb.from('app_settings').upsert({ key: 'daily_verse', value: val, updated_at: new Date().toISOString() }); ownerVerseNote = val; renderDailyVerseBox(); showToast('✨ መልእኽቲ ኣመሓዳሪ ተሓቲሙ!'); }
function renderMyProfUI() { document.getElementById('pName').innerText = myProf.full_name; document.getElementById('pMeta').innerText = `@${myProf.username || ''} • ተጸንቢሩ: ${new Date(myProf.created_at).toLocaleDateString()}`; document.getElementById('edName').value = myProf.full_name || ''; document.getElementById('edBio').value = myProf.bio || ''; document.getElementById('edLoc').value = myProf.location || ''; }
async function saveSimpleProf() { const n = document.getElementById('edName').value.trim(), b = document.getElementById('edBio').value.trim(), loc = document.getElementById('edLoc').value.trim(); await sb.rpc('update_full_profile', { p_full_name: n, p_bio: b, p_avatar_url: '', p_cover_url: '', p_location: loc, p_education: '', p_website: '', p_priv_posts: 'public', p_priv_friends: 'public', p_priv_msgs: 'everyone', p_allow_fr: true, p_is_active: true }); Object.assign(myProf, { full_name: n || myProf.full_name, bio: b, location: loc }); renderMyProfUI(); loadDirectory(); showToast('✅ ፕሮፋይል ተሓዲሱ!'); }
function setAdmFilter(f, btn) { admFilter = f; btn.parentElement.querySelectorAll('button').forEach(b => b.classList.remove('on')); btn.classList.add('on'); loadAdmin(); }

async function loadAdmin() {
  const repBox = document.getElementById('adminReports');
  if (repBox && !repBox.innerHTML.trim()) repBox.innerHTML = '<p class="mut">⏳ ጸብጻብ ይጽዓን ኣሎ...</p>';
  const today = getEthInfo().iso, m30 = getEthInfo(-29).iso, yestLbl = getEthInfo(-1).dayLabel;
  const [{ data: ps, error: psErr }, { data: logs, error: logErr }] = await Promise.all([sb.from('profiles').select('*').order('created_at', { ascending: false }), sb.from('spiritual_logs').select('*').gte('log_date', m30)]);
  if (psErr || logErr) { if (repBox) repBox.innerHTML = `<p class="mut" style="color:var(--red)">⚠️ ${esc((psErr||logErr).message)}</p>`; return; }
  const allP = ps || [], pend = allP.filter(p => p.status === 'pending'), activeP = allP.filter(p => p.status === 'approved');
  document.getElementById('admBdg').innerText = pend.length; document.getElementById('admBdg').classList.toggle('hidden', pend.length === 0);

  const bar = document.getElementById('liveAdminAlert');
  if (pend.length) { const p = pend[0]; bar.classList.remove('hidden'); bar.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><div><b style="color:var(--gold)">🔔 ሓዱሽ ኣባል (${pend.length}): ${esc(p.full_name)}</b><div class="mut">@${esc(p.username||'')}</div></div><div style="display:flex;gap:5px"><button class="btn-grn" onclick="setAppr('${p.id}','approved')">Approve</button><button class="btn-red" onclick="setAppr('${p.id}','rejected')">Reject</button></div></div>`; } else bar.classList.add('hidden');
  document.getElementById('pendingList').innerHTML = pend.map(p => `<div class="row"><div><b>${esc(p.full_name)}</b><div class="mut">@${esc(p.username || p.email)}</div></div><div style="display:flex;gap:5px"><button class="btn-grn" onclick="setAppr('${p.id}','approved')">Approve</button><button class="btn-red" onclick="setAppr('${p.id}','rejected')">Reject</button></div></div>`).join('') || '<p class="mut">✅ ዝጽበዩ የለዉን።</p>';

  let cnt = { Excellent: 0, Medium: 0, Poor: 0 };
  const cards = activeP.map(u => {
    const uLogs = (logs || []).filter(l => l.user_id === u.id), t = uLogs.find(l => l.log_date === today) || {}, st = analyzeMemberLogs(uLogs, u.created_at, today);
    if (st.todaySubmitted) cnt[st.todayLvl.txt]++; else if (st.yestMissed24h) cnt.Poor++;
    const badgeTxt = st.todaySubmitted ? `${st.dayLabel}: ${st.todayLvl.txt} (${st.todayPct}%)` : `${st.dayLabel}: ⏳ Waiting (24h)`;
    const badgeCls = st.todaySubmitted ? st.todayLvl.cls : 'med';
    if (admFilter !== 'all') {
      if (admFilter === 'Poor' && !st.yestMissed24h && !(st.todaySubmitted && st.todayLvl.txt === 'Poor')) return '';
      if (admFilter !== 'Poor' && (!st.todaySubmitted || st.todayLvl.txt !== admFilter)) return '';
    }
    const wkLine = st.hasWeekly ? `<b>Week (7d+):</b> ${st.weekLvl.txt} (${st.weekPct}%)` : '';
    const moLine = st.hasMonthly ? ` • <b>Month (30d+):</b> ${st.monthLvl.txt} (${st.monthPct}%) | ንስሓ ${st.mConf} • ቁርባን ${st.mComm}` : '';
    const yestWarn = st.yestMissed24h ? `<div class="pill poor" style="margin-top:4px">🔴 ${yestLbl}: Poor (0% • 24h ኣይተመልአን)</div>` : '';
    return `<div class="row" style="flex-direction:column;align-items:stretch"><div style="display:flex;justify-content:space-between;align-items:center"><b>${esc(u.full_name)} ${isOnline(u)?'🟢':''} ${st.streak ? `🔥${st.streak}` : ''}</b><span class="pill ${badgeCls}">${badgeTxt}</span></div><div class="mut" style="margin-top:4px">ሎሚ (${st.dayLabel}): ${t.morning_prayer?'🌅✅':'🌅⬜'} • ${t.midday_prayer?'☀️✅':'☀️⬜'} • ${t.evening_slot?'🕯️✅':'🕯️⬜'} • ${t.night_prayer?'🌙✅':'🌙⬜'} • ${t.fasting?'🕊️✅':'🕊️⬜'} • ${t.confession?'✝️✅':'✝️⬜'} • ${t.liturgy_communion?'⛪✅':'⛪⬜'}</div>${(wkLine || moLine) ? `<div class="mut" style="margin-top:3px">${wkLine}${moLine}</div>` : ''}${yestWarn}</div>`;
  }).join('');
  document.getElementById('adminSummary').innerHTML = `<span class="pill fast">🟢 Excellent: ${cnt.Excellent}</span><span class="pill med">🟡 Medium: ${cnt.Medium}</span><span class="pill poor">🔴 Poor: ${cnt.Poor}</span>`;
  document.getElementById('adminReports').innerHTML = cards || '<p class="mut">ኣብዚ ምድብ ሰብ የለን።</p>';
  document.getElementById('adminUsersList').innerHTML = allP.filter(u => u.id !== me.id && !isOwnerEmail(u.email)).map(u => `<div class="row"><div><b>${esc(u.full_name)}</b> <span class="pill med">${u.status}</span><div class="mut">@${esc(u.username||'')}</div></div><div style="display:flex;gap:4px">${u.status==='suspended'?`<button class="btn-grn" onclick="setAppr('${u.id}','approved')">Activate</button>`:`<button class="btn-red" onclick="setAppr('${u.id}','suspended')">Suspend</button>`}<button class="btn-red" onclick="removeUser('${u.id}','${esc(u.full_name)}')">🗑️</button></div></div>`).join('') || '<p class="mut">ካልእ ኣባል የለን።</p>';
}
async function setAppr(id, status) { await sb.from('profiles').update({ status }).eq('id', id); loadAdmin(); loadDirectory(); }
async function removeUser(id, name) { if (!confirm(`"${name}" ንምድምሳስ ርግጸኛ ዲኻ?`)) return; await sb.rpc('admin_remove_user', { target_id: id }); loadAdmin(); loadDirectory(); showToast('🗑️ ተደምሲሱ!'); }

async function loadNotifs() {
  const { data } = await sb.from('notifications').select('*').eq('user_id', me.id).order('created_at', { ascending: false }).limit(200);
  notifs = data || []; const unread = notifs.filter(n => !n.is_read).length, bdg = document.getElementById('notifBdg');
  bdg.innerText = unread; bdg.classList.toggle('hidden', unread === 0);
  if (notifs.length && lastNotifId && notifs[0].id > lastNotifId && !notifs[0].is_read) { showToast(notifs[0].message, () => handleNotifClick(notifs[0])); browserAlert('ምድሓን • Notification', notifs[0].message); }
  if (notifs.length) lastNotifId = notifs[0].id;
}
function openNotifs() { openModal(`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><h2>🔔 ምልክታታት</h2><button class="btn-out" onclick="markAllNotifsRead()">ኩሉ ኣንቢበ</button></div>${notifs.slice(0,40).map(n=>`<div class="row" style="cursor:pointer;${n.is_read?'':'border-color:var(--gold);background:var(--gsoft)'}" onclick="markNotifRead(${n.id})"><div><div style="font-size:13px">${esc(n.message)}</div><div class="mut">${new Date(n.created_at).toLocaleString()}</div></div></div>`).join('')||'<p class="mut">ገና ምልክታ የለን።</p>'}<button class="btn-out" style="width:100%;margin-top:10px;justify-content:center" onclick="closeModal()">ዕጸው</button>`); }
async function markNotifRead(id) { const n = notifs.find(x => x.id === id); await sb.from('notifications').update({ is_read: true }).eq('id', id); await loadNotifs(); closeModal(); if (n) handleNotifClick(n); }
async function markAllNotifsRead() { await sb.from('notifications').update({ is_read: true }).eq('user_id', me.id).eq('is_read', false); await loadNotifs(); openNotifs(); }
function handleNotifClick(n) { if (n.type === 'message' && n.ref_id) startDM(n.ref_id); else if (n.type === 'admin_approval' || n.type === 'spiritual') openAdminTab(); }

function subscribeAll() {
  sb.channel('mdhhan-clean-live')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${me.id}` }, () => loadNotifs())
    .on('postgres_changes', { event: '*', schema: 'public', table: 'spiritual_logs' }, () => { if (isModOrOwner()) loadAdmin(); })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'direct_messages' }, payload => {
      const r = payload.new; if (chatMode === 'dm' && dmUser && r && ((r.sender_id === dmUser.id && r.receiver_id === me.id) || (r.sender_id === me.id && r.receiver_id === dmUser.id))) loadChat(); else renderDmContacts();
    })
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_messages' }, payload => { if (chatMode === 'public' && (!payload.new || (payload.new.group_id || null) === (chatGrpId || null))) loadChat(); })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'groups' }, () => loadDirectory())
    .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => { loadDirectory(); if (isModOrOwner()) loadAdmin(); })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'app_settings' }, () => loadDailyVerse())
    .subscribe();
}

checkUserSession();