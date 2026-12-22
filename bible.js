// =========================================================
// AMHARIC FULL BIBLE (39 OLD + 27 NEW TESTAMENT) & 81-BOOK ORTHODOX VERSES
// =========================================================
const AM_BIBLE_BOOKS = [
  [1,'ኦሪት ዘፍጥረት',50,'OT'],[2,'ኦሪት ዘጸአት',40,'OT'],[3,'ኦሪት ዘሌዋውያን',27,'OT'],[4,'ኦሪት ዘኍልቍ',36,'OT'],[5,'ኦሪት ዘዳግም',34,'OT'],
  [6,'መጽሐፈ ኢያሱ',24,'OT'],[7,'መጽሐፈ መሣፍንት',21,'OT'],[8,'መጽሐፈ ሩት',4,'OT'],[9,'1ኛ ሳሙኤል',31,'OT'],[10,'2ኛ ሳሙኤል',24,'OT'],
  [11,'1ኛ ነገሥት',22,'OT'],[12,'2ኛ ነገሥት',25,'OT'],[13,'1ኛ ዜና መዋዕል',29,'OT'],[14,'2ኛ ዜና መዋዕል',36,'OT'],[15,'መጽሐፈ ዕዝራ',10,'OT'],
  [16,'መጽሐፈ ነህምያ',13,'OT'],[17,'መጽሐፈ አስቴር',10,'OT'],[18,'መጽሐፈ ኢዮብ',42,'OT'],[19,'መዝሙረ ዳዊት',150,'OT'],[20,'መጽሐፈ ምሳሌ',31,'OT'],
  [21,'መጽሐፈ መክብብ',12,'OT'],[22,'መኃልየ መኃልይ',8,'OT'],[23,'ትንቢተ ኢሳይያስ',66,'OT'],[24,'ትንቢተ ኤርምያስ',52,'OT'],[25,'ሰቆቃወ ኤርምያስ',5,'OT'],
  [26,'ትንቢተ ሕዝቅኤል',48,'OT'],[27,'ትንቢተ ዳንኤል',12,'OT'],[28,'ትንቢተ ሆሴዕ',14,'OT'],[29,'ትንቢተ ኢዮኤል',3,'OT'],[30,'ትንቢተ አሞጽ',9,'OT'],
  [31,'ትንቢተ አብድዩ',1,'OT'],[32,'ትንቢተ ዮናስ',4,'OT'],[33,'ትንቢተ ሚክያስ',7,'OT'],[34,'ትንቢተ ናሆም',3,'OT'],[35,'ትንቢተ ዕንባቆም',3,'OT'],
  [36,'ትንቢተ ሶፎንያስ',3,'OT'],[37,'ትንቢተ ሐጌ',2,'OT'],[38,'ትንቢተ ዘካርያስ',14,'OT'],[39,'ትንቢተ ሚልክያስ',4,'OT'],
  [40,'የማቴዎስ ወንጌል',28,'NT'],[41,'የማርቆስ ወንጌል',16,'NT'],[42,'የሉቃስ ወንጌል',24,'NT'],[43,'የዮሐንስ ወንጌል',21,'NT'],[44,'የሐዋርያት ሥራ',28,'NT'],
  [45,'ወደ ሮሜ ሰዎች',16,'NT'],[46,'1ኛ ቆሮንቶስ',16,'NT'],[47,'2ኛ ቆሮንቶስ',13,'NT'],[48,'ወደ ገላትያ ሰዎች',6,'NT'],[49,'ወደ ኤፌሶን ሰዎች',6,'NT'],
  [50,'ወደ ፊልጵስዩስ ሰዎች',4,'NT'],[51,'ወደ ቆላስይስ ሰዎች',4,'NT'],[52,'1ኛ ተሰሎንቄ',5,'NT'],[53,'2ኛ ተሰሎንቄ',3,'NT'],[54,'1ኛ ጢሞቴዎስ',6,'NT'],
  [55,'2ኛ ጢሞቴዎስ',4,'NT'],[56,'ወደ ቲቶ',3,'NT'],[57,'ወደ ፊልሞና',1,'NT'],[58,'ወደ ዕብራውያን',13,'NT'],[59,'የያዕቆብ መልእክት',5,'NT'],
  [60,'1ኛ ጴጥሮስ',5,'NT'],[61,'2ኛ ጴጥሮስ',3,'NT'],[62,'1ኛ ዮሐንስ',5,'NT'],[63,'2ኛ ዮሐንስ',1,'NT'],[64,'3ኛ ዮሐንስ',1,'NT'],
  [65,'የይሁዳ መልእክት',1,'NT'],[66,'የዮሐንስ ራእይ',22,'NT']
];

const ORTHODOX_BUILTIN_AM = [
  { book_name: 'መጽሐፈ ሲራክ', verse_ref: '2:1', verse_text: 'ልጄ ሆይ፥ እግዚአብሔርን ለማገልገል ብትቀርብ ሰውነትህን ለፈተና አዘጋጅ።' },
  { book_name: 'መጽሐፈ ጥበብ', verse_ref: '1:1', verse_text: 'ምድርን የምትገዙ ሆይ፥ ጽድቅን ውደዱ፤ ስለ እግዚአብሔርም በመልካም አስቡ፥ በልብም ቅንነት ፈልጉት።' },
  { book_name: 'መጽሐፈ ጦቢት', verse_ref: '4:15', verse_text: 'ራስህ የምትጠላውን ነገር ለሌላው አታድርግ።' },
  { book_name: 'መጽሐፈ ሲራክ', verse_ref: '3:30', verse_text: 'ውኃ የሚነድድ እሳትን እንደሚያጠፋ፥ ምጽዋትም ኃጢአትን ታስተሰርያለች።' }
];

let extraOrthVerses = [], bibleIdx = 0;

// Add 📖 Bible Button in Header & Daily Verse Card automatically
function injectBibleButtons() {
  const hdr = document.querySelector('.hdr-btns');
  if (hdr && !document.getElementById('bibleHdrBtn')) {
    const b = document.createElement('button');
    b.id = 'bibleHdrBtn'; b.className = 'ico-btn'; b.title = 'መጽሐፍ ቅዱስ (Amharic Bible)';
    b.innerHTML = '📖'; b.onclick = openBibleModal;
    hdr.prepend(b);
  }
}

async function loadOrthodoxVerses() {
  if (!sb) return;
  const { data } = await sb.from('orthodox_verses').select('*').order('created_at', { ascending: false });
  extraOrthVerses = data || [];
}

function getAllVersePool() {
  const orthPool = [...extraOrthVerses, ...ORTHODOX_BUILTIN_AM].map(v => `«${v.verse_text}» — ${v.book_name} ${v.verse_ref}`);
  return [...DAILY_VERSES_AM, ...orthPool];
}

// Enhance Daily Verse Box with "🔄 ሌላ ጥቅስ (New Verse)" + "📖 መጽሐፍ ቅዱስ"
const origRenderDaily = renderDailyVerseBox;
renderDailyVerseBox = function () {
  origRenderDaily();
  const box = document.getElementById('dailyVerseTxt');
  if (!box || document.getElementById('bibleQuickRow')) return;
  const row = document.createElement('div');
  row.id = 'bibleQuickRow';
  row.style.cssText = 'display:flex;gap:6px;margin-top:7px;flex-wrap:wrap';
  row.innerHTML = `<button type="button" class="btn" style="padding:6px 10px;font-size:11.5px" onclick="nextNewVerse()">🔄 ሌላ አዲስ ጥቅስ (New Verse)</button>
    <button type="button" class="btn-out" style="padding:6px 10px;font-size:11.5px" onclick="openBibleModal()">📖 ሙሉ መጽሐፍ ቅዱስ (Full Bible)</button>`;
  box.appendChild(row);
};

async function nextNewVerse() {
  // Fetch a random real Amharic verse live from Old or New Testament!
  const pick = AM_BIBLE_BOOKS[Math.floor(Math.random() * AM_BIBLE_BOOKS.length)];
  const ch = Math.floor(Math.random() * pick[2]) + 1;
  try {
    const r = await fetch(`https://api.getbible.net/v2/amharic/${pick[0]}/${ch}.json`);
    const j = await r.json();
    const vs = j.verses || [];
    if (vs.length) {
      const v = vs[Math.floor(Math.random() * vs.length)];
      const txt = `«${v.text.trim()}» — ${pick[1]} ${ch}:${v.verse}`;
      showToast('📖 አዲስ የመጽሐፍ ቅዱስ ጥቅስ!');
      openModal(`<h2>📖 አዲስ የመጽሐፍ ቅዱስ ጥቅስ</h2>
        <div class="card" style="background:var(--s2);margin:10px 0;font-size:15px;line-height:1.6">${esc(txt)}</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button class="btn" onclick="nextNewVerse()">🔄 ሌላ ጥቅስ</button>
          <button class="btn-out" onclick="navigator.clipboard?.writeText('${esc(txt)}');showToast('📋 ተቐዲሑ!')">📋 ቅዳሕ</button>
          <button class="btn-out" onclick="shareCustomVerseToChat('${esc(txt)}')">💬 ናብ ዕላል ልኣኽ</button>
        </div>
        <button class="btn-out" style="width:100%;margin-top:10px;justify-content:center" onclick="closeModal()">ዕጸው</button>`);
      return;
    }
  } catch {}
  const pool = getAllVersePool();
  bibleIdx = (bibleIdx + 1) % pool.length;
  openModal(`<h2>📖 የዕለቱ ጥቅስ</h2><div class="card" style="background:var(--s2);margin:10px 0;font-size:15px">${esc(pool[bibleIdx])}</div><button class="btn-out" style="width:100%;justify-content:center" onclick="closeModal()">ዕጸው</button>`);
}

async function shareCustomVerseToChat(txt) {
  await sb.from('chat_messages').insert({ user_id: me.id, sender_name: myProf.full_name, message: `📖 ${txt}`, group_id: chatGrpId });
  closeModal(); showToast('💬 ናብ ዕላል ተላኢኹ!'); goTab('chat');
}

function openBibleModal() {
  const otOpts = AM_BIBLE_BOOKS.filter(b => b[3] === 'OT').map(b => `<option value="${b[0]}">${b[1]} (${b[2]} ምዕ.)</option>`).join('');
  const ntOpts = AM_BIBLE_BOOKS.filter(b => b[3] === 'NT').map(b => `<option value="${b[0]}">${b[1]} (${b[2]} ምዕ.)</option>`).join('');
  const orthList = [...extraOrthVerses, ...ORTHODOX_BUILTIN_AM];
  const isOwner = typeof isModOrOwner === 'function' && isModOrOwner();

  openModal(`
    <h2>📖 መጽሐፍ ቅዱስ በአማርኛ (Amharic Bible)</h2>
    <div class="seg" style="margin-top:6px">
      <button class="on" onclick="switchBibleTab('read',this)">📜 ብሉይ እና ሐዲስ (66)</button>
      <button onclick="switchBibleTab('orth',this)">✝️ የ81ቱ (Orthodox)</button>
    </div>

    <div id="bTabRead">
      <div style="display:flex;gap:6px;margin-bottom:8px">
        <select id="bBookSel" onchange="updateBibleChaps()" style="flex:2">
          <optgroup label="ብሉይ ኪዳን (Old Testament - 39)">${otOpts}</optgroup>
          <optgroup label="ሐዲስ ኪዳን (New Testament - 27)">${ntOpts}</optgroup>
        </select>
        <select id="bChapSel" style="flex:1"></select>
        <button class="btn" onclick="loadBibleChapter()">አንብብ</button>
      </div>
      <div id="bChapterOut" style="max-height:48vh;overflow-y:auto;background:var(--s2);padding:10px;border-radius:10px;font-size:13.5px;line-height:1.65">
        <p class="mut">መጽሐፍ እና ምዕራፍ መርጠው «አንብብ» ይንኩ።</p>
      </div>
    </div>

    <div id="bTabOrth" class="hidden">
      <p class="mut" style="margin-bottom:8px">የኢትዮጵያ ኦርቶዶክስ 81 መጻሕፍት (ሲራክ፣ ጥበብ፣ ጦቢት፣ ሄኖክ፣ ኩፋሌ፣ መቃብያን):</p>
      ${isOwner ? `<div class="card" style="background:var(--s2);padding:9px;margin-bottom:8px">
        <b style="font-size:12px;color:var(--gold)">➕ የ81ቱ መጻሕፍት ጥቅስ ጨምር (Owners Only)</b>
        <div style="display:flex;gap:5px;margin-top:6px">
          <input id="orthBkIn" type="text" placeholder="መጽሐፍ (ለምሳሌ: ሄኖክ)" style="flex:2"/>
          <input id="orthRefIn" type="text" placeholder="ምዕ:ቁ (1:9)" style="flex:1"/>
        </div>
        <textarea id="orthTxtIn" rows="2" placeholder="የአማርኛውን ጥቅስ እዚህ ይጻፉ..." style="margin-top:5px"></textarea>
        <button class="btn" style="margin-top:5px;width:100%" onclick="addOrthodoxVerse()">💾 ለሁሉም አባላት አክል</button>
      </div>` : ''}
      <div style="max-height:42vh;overflow-y:auto">
        ${orthList.map(v => `<div class="row" style="flex-direction:column;align-items:stretch">
          <b style="color:var(--gold)">✝️ ${esc(v.book_name)} ${esc(v.verse_ref)}</b>
          <div style="margin-top:3px;font-size:13.5px">${esc(v.verse_text)}</div>
          <button class="btn-out" style="margin-top:5px;align-self:flex-start" onclick="shareCustomVerseToChat('${esc(v.verse_text + ' — ' + v.book_name + ' ' + v.verse_ref)}')">💬 ናብ ዕላል ኣካፍል</button>
        </div>`).join('')}
      </div>
    </div>
    <button class="btn-out" style="width:100%;margin-top:10px;justify-content:center" onclick="closeModal()">ዕጸው</button>`);
  updateBibleChaps();
}

function switchBibleTab(t, btn) {
  document.getElementById('bTabRead').classList.toggle('hidden', t !== 'read');
  document.getElementById('bTabOrth').classList.toggle('hidden', t !== 'orth');
  btn.parentElement.querySelectorAll('button').forEach(b => b.classList.remove('on')); btn.classList.add('on');
}

function updateBibleChaps() {
  const bId = Number(document.getElementById('bBookSel').value);
  const bk = AM_BIBLE_BOOKS.find(b => b[0] === bId) || AM_BIBLE_BOOKS[0];
  let opts = '';
  for (let i = 1; i <= bk[2]; i++) opts += `<option value="${i}">ምዕ. ${i}</option>`;
  document.getElementById('bChapSel').innerHTML = opts;
}

async function loadBibleChapter() {
  const bId = Number(document.getElementById('bBookSel').value), ch = Number(document.getElementById('bChapSel').value);
  const bk = AM_BIBLE_BOOKS.find(b => b[0] === bId), out = document.getElementById('bChapterOut');
  out.innerHTML = '<p class="mut">⏳ ከመጽሐፍ ቅዱስ በመጫን ላይ...</p>';
  try {
    const res = await fetch(`https://api.getbible.net/v2/amharic/${bId}/${ch}.json`);
    const data = await res.json();
    const vs = data.verses || [];
    out.innerHTML = `<h3 style="margin-bottom:6px">${esc(bk[1])} ምዕራፍ ${ch}</h3>` +
      vs.map(v => `<div style="margin-bottom:6px;cursor:pointer" onclick="shareCustomVerseToChat('${esc(v.text.trim() + ' — ' + bk[1] + ' ' + ch + ':' + v.verse)}')"><b style="color:var(--gold)">${v.verse}.</b> ${esc(v.text)} <span class="mut">[💬]</span></div>`).join('');
  } catch {
    out.innerHTML = '<p class="mut" style="color:var(--red)">⚠️ ኢንተርኔትዎን አረጋግጠው እንደገና ይሞክሩ።</p>';
  }
}

async function addOrthodoxVerse() {
  const book_name = document.getElementById('orthBkIn').value.trim(), verse_ref = document.getElementById('orthRefIn').value.trim(), verse_text = document.getElementById('orthTxtIn').value.trim();
  if (!book_name || !verse_text) return;
  await sb.from('orthodox_verses').insert({ book_name, verse_ref, verse_text, added_by: me.id });
  await loadOrthodoxVerses(); showToast('✝️ የ81ቱ ጥቅስ ተጨምሯል!'); openBibleModal();
}

injectBibleButtons();
if (typeof sb !== 'undefined' && sb) loadOrthodoxVerses().then(() => { if (typeof renderDailyVerseBox === 'function') renderDailyVerseBox(); });