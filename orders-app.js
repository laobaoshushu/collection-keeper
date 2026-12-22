/* 订单跟踪：状态 / 渲染 / CRUD / GitHub 同步 / OCR 交互 */
/* ============================================================
 * 配置
 * ============================================================ */
const REPO = 'laobaoshushu/collection-keeper';
const ORDERS_PATH = 'data/orders.json';
const RAW_URL = `https://raw.githubusercontent.com/${REPO}/main/${ORDERS_PATH}`;
const JSDL_URL = `https://cdn.jsdelivr.net/gh/${REPO}@main/${ORDERS_PATH}`;
const API_URL = `https://api.github.com/repos/${REPO}/contents/${ORDERS_PATH}`;
const LS_KEY = 'ck_orders_v1';
const LS_DEL = 'ck_orders_deleted';

const PLATFORMS = [
  {key:'抖音', cls:''}, {key:'拼多多', cls:'pdd'}, {key:'淘宝', cls:'tb'}, {key:'京东', cls:'jd'}, {key:'其他', cls:'other'}
];
const STATUS = ['待发货','运输中','派送中','已签收','异常'];

const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

/* ============================================================
 * 状态
 * ============================================================ */
let orders = [];
let filterPlat = '全部';
let filterStatus = '全部';
let keyword = '';
const deletedIds = new Set(JSON.parse(localStorage.getItem(LS_DEL) || '[]'));

const getToken = () => localStorage.getItem('ck_token') || '';
const isAdmin = () => !!getToken();

function toast(msg){
  const t = $('toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(()=> t.classList.remove('show'), 2200);
}

/* ============================================================
 * 云端读写
 * ============================================================ */
async function loadRemote(){
  // 已登录：走 GitHub API，无 CDN 缓存，限额 5000 次/小时
  const tk = getToken();
  if(tk){
    try{
      const r = await fetch(API_URL, {headers:{Accept:'application/vnd.github.raw', Authorization:'Bearer ' + tk}, cache:'no-store'});
      if(r.ok){
        const j = JSON.parse(await r.text());
        return Array.isArray(j) ? j : (j.orders || []);
      }
    }catch(e){}
  }
  // 未登录：依次走 jsDelivr 镜像、raw CDN（都可能有缓存，jsDelivr 一般刷新更快；带时间戳绕过浏览器缓存）
  const urls = [JSDL_URL + '?t=' + Date.now(), RAW_URL + '?t=' + Date.now()];
  let lastErr = null;
  for(const u of urls){
    try{
      const r = await fetch(u, {cache:'no-store'});
      if(r.ok){
        const j = await r.json();
        return Array.isArray(j) ? j : (j.orders || []);
      }
    }catch(e){ lastErr = e; }
  }
  throw lastErr || new Error('读取云端数据失败');
}

function loadCache(){
  try{
    const j = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
    return j && Array.isArray(j.orders) ? j.orders : null;
  }catch(e){ return null; }
}
function saveCache(){
  localStorage.setItem(LS_KEY, JSON.stringify({version:1, updatedAt:new Date().toISOString(), orders}, null, 2));
}

function mergeLists(remote, local){
  const map = new Map();
  remote.forEach(o => map.set(o.id, o));
  (local || []).forEach(o => {
    const old = map.get(o.id);
    if(!old || new Date(o.updatedAt || 0) >= new Date(old.updatedAt || 0)) map.set(o.id, o);
  });
  deletedIds.forEach(id => map.delete(id));
  return [...map.values()];
}

async function ghHeaders(auth){
  const h = {Accept:'application/vnd.github+json'};
  if(auth) h.Authorization = 'Bearer ' + getToken();
  return h;
}

async function pushCloud(){
  if(!isAdmin()){ openLogin(); return; }
  $('syncBtn').disabled = true;
  try{
    const g = await fetch(API_URL, {headers: await ghHeaders(false)});
    let sha = null;
    if(g.ok){ sha = (await g.json()).sha; }
    else if(g.status !== 404){ throw new Error('读取云端文件失败 HTTP ' + g.status); }
    const payload = {version:1, updatedAt:new Date().toISOString(), orders};
    const r = await fetch(API_URL, {
      method:'PUT',
      headers: Object.assign(await ghHeaders(true), {'Content-Type':'application/json'}),
      body: JSON.stringify({
        message: `orders: 更新订单数据（${orders.length} 条）`,
        content: b64Encode(JSON.stringify(payload, null, 2)),
        ...(sha ? {sha} : {})
      })
    });
    if(!r.ok) throw new Error('写入失败 HTTP ' + r.status);
    deletedIds.clear();
    localStorage.setItem(LS_DEL, '[]');
    saveCache();
    toast('已同步到 GitHub，其他设备刷新即见');
  }catch(e){
    toast('同步失败：' + e.message);
  }finally{
    $('syncBtn').disabled = false;
  }
}

function b64Encode(str){
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach(b => bin += String.fromCharCode(b));
  return btoa(bin);
}

/* ============================================================
 * 渲染
 * ============================================================ */
function platCount(p){ return orders.filter(o => (p === '全部' ? true : o.platform === p)).length; }

function renderNav(){
  const plats = ['全部', ...PLATFORMS.map(p => p.key)];
  $('platNav').innerHTML = plats.map(p => {
    const cls = (PLATFORMS.find(x => x.key === p) || {}).cls || '';
    return `<div class='side-item ${filterPlat === p ? 'active' : ''}' data-plat='${p}'>
      <span style='display:flex;align-items:center;gap:8px'>
        ${p === '全部' ? '' : `<i class='dot' style='background:${dotColor(cls)}'></i>`}${p}
      </span>
      <span class='count'>${platCount(p)}</span>
    </div>`;
  }).join('');
  $('platNav').querySelectorAll('[data-plat]').forEach(el => {
    el.onclick = () => { filterPlat = el.dataset.plat; renderNav(); renderList(); };
  });

  $('statusNav').innerHTML = ['全部', ...STATUS].map(s => `
    <div class='side-item ${filterStatus === s ? 'active' : ''}' data-st='${s}'>
      <span>${s}</span>
      <span class='count'>${orders.filter(o => s === '全部' ? true : o.status === s).length}</span>
    </div>`).join('');
  $('statusNav').querySelectorAll('[data-st]').forEach(el => {
    el.onclick = () => { filterStatus = el.dataset.st; renderNav(); renderList(); };
  });
}

function dotColor(cls){
  return cls === 'pdd' ? '#d6293e' : cls === 'tb' ? '#e05b1b' : cls === 'jd' ? '#c9161d' : cls === 'other' ? '#9aa0a6' : '#2f6bff';
}
function badgeOf(p){
  const m = {抖音:'', 拼多多:'pdd', 淘宝:'tb', 京东:'jd', 其他:'other'};
  return `<span class='badge ${m[p] || 'other'}'>${esc(p || '其他')}</span>`;
}
function pillOf(s){
  const m = {'待发货':'wait','运输中':'ship','派送中':'deliver','已签收':'done','异常':'bad'};
  return `<span class='pill ${m[s] || 'wait'}'>${esc(s || '待确认')}</span>`;
}
function trackUrl(company, no){
  if(!no) return '';
  const code = EXPRESS_CODES[company] || '';
  return `https://www.kuaidi100.com/chaxun?com=${encodeURIComponent(code)}&nu=${encodeURIComponent(no)}`;
}

function visibleOrders(){
  const k = keyword.trim().toLowerCase();
  return orders
    .filter(o => filterPlat === '全部' || o.platform === filterPlat)
    .filter(o => filterStatus === '全部' || o.status === filterStatus)
    .filter(o => {
      if(!k) return true;
      return [o.itemName, o.orderNo, o.expressNo, o.expressCompany, o.address, o.contact, o.note]
        .join(' ').toLowerCase().includes(k);
    })
    .sort((a,b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0));
}

function renderStats(){
  $('sAll').textContent = orders.length;
  $('sTransit').textContent = orders.filter(o => ['待发货','运输中','派送中'].includes(o.status)).length;
  $('sDone').textContent = orders.filter(o => o.status === '已签收').length;
  const sum = orders.reduce((n,o) => n + (Number(o.price) || 0), 0);
  $('sMoney').innerHTML = '¥' + sum.toFixed(2);
}

function renderList(){
  renderStats();
  const rows = visibleOrders();
  if(!rows.length){
    $('list').innerHTML = `<div class='empty'>
      <h3>还没有订单</h3>
      <p>点左侧「识别订单截图」，把商品页和订单详情页一起上传<br>或点「手动新增订单」直接填</p>
    </div>`;
    return;
  }
  $('list').innerHTML = rows.map(o => {
    const url = trackUrl(o.expressCompany, o.expressNo);
    return `<div class='card'>
      <div class='card-head'>
        ${badgeOf(o.platform)}
        ${pillOf(o.status)}
        ${o.eta ? `<span class='eta-tag ${o.status === '已签收' ? 'done' : ''}'>${esc(o.status === '已签收' ? '送达：' + o.eta : '预计 ' + o.eta)}</span>` : ''}
      </div>
      <div class='card-title'>${esc(o.itemName || '（未识别到商品名）')}</div>
      ${o.spec ? `<div class='card-spec'>${esc(o.spec)}</div>` : ''}
      <div class='kv'>
        <div><b>订单号</b><span class='mono'>${esc(o.orderNo || '—')}</span></div>
        <div><b>快递</b><span>${esc(o.expressCompany || '—')} ${o.expressNo ? '<span class="mono">' + esc(o.expressNo) + '</span>' : ''}</span></div>
        <div><b>地址</b><span title='${esc(o.address)}'>${esc(o.address || '—')}${o.contact ? '（' + esc(o.contact) + '）' : ''}</span></div>
        ${o.pickup ? `<div><b>取件码</b><span class='mono'>${esc(o.pickup)}</span></div>` : ''}
        ${o.note ? `<div><b>备注</b><span>${esc(o.note)}</span></div>` : ''}
      </div>
      <div class='card-foot'>
        <span class='price'>¥${(Number(o.price) || 0).toFixed(2)}<small> 实付</small></span>
        <span class='grow' style='flex:1'></span>
        ${url ? `<a class='tbtn' href='${url}' target='_blank' rel='noopener'>查物流</a>` : ''}
        <button class='tbtn' data-copy='${esc(o.expressNo || o.orderNo || '')}'>复制单号</button>
        ${isAdmin() ? `<button class='tbtn' data-edit='${esc(o.id)}'>编辑</button>
        <button class='tbtn del' data-del='${esc(o.id)}'>删除</button>` : ''}
      </div>
    </div>`;
  }).join('');

  $('list').querySelectorAll('[data-copy]').forEach(b => b.onclick = async () => {
    const v = b.dataset.copy; if(!v) return;
    try{ await navigator.clipboard.writeText(v); toast('已复制：' + v); }catch(e){ toast('复制失败，请长按手动复制'); }
  });
  $('list').querySelectorAll('[data-edit]').forEach(b => b.onclick = () => openEdit(orders.find(o => o.id === b.dataset.edit)));
  $('list').querySelectorAll('[data-del]').forEach(b => b.onclick = () => removeOrder(b.dataset.del));
}

/* ============================================================
 * CRUD
 * ============================================================ */
function uid(){ return 'o_' + Date.now().toString(36) + Math.random().toString(36).slice(2,7); }

function makeId(platform, orderNo){
  return orderNo ? `${platform}:${orderNo}` : uid();
}

function upsert(order){
  const i = orders.findIndex(o => o.id === order.id);
  if(i >= 0) orders[i] = Object.assign({}, orders[i], order, {updatedAt:new Date().toISOString()});
  else orders.unshift(Object.assign({createdAt:new Date().toISOString(), updatedAt:new Date().toISOString()}, order));
  saveCache(); renderNav(); renderList();
}

function removeOrder(id){
  if(!confirm('确定删除这条订单？')) return;
  orders = orders.filter(o => o.id !== id);
  deletedIds.add(id);
  localStorage.setItem(LS_DEL, JSON.stringify([...deletedIds]));
  saveCache(); renderNav(); renderList();
  toast('已删除，点「同步到 GitHub」后其他设备也生效');
}

/* ============================================================
 * 编辑弹层
 * ============================================================ */
let editingId = null;
function openEdit(o){
  editingId = o ? o.id : null;
  $('editTitle').textContent = o ? '编辑订单' : '新增订单';
  $('f_platform').value = o?.platform || '抖音';
  $('f_orderNo').value = o?.orderNo || '';
  $('f_itemName').value = o?.itemName || '';
  $('f_spec').value = o?.spec || '';
  $('f_expressCompany').value = o?.expressCompany || '';
  $('f_expressNo').value = o?.expressNo || '';
  $('f_address').value = o?.address || '';
  $('f_contact').value = o?.contact || '';
  $('f_status').value = o?.status || '待发货';
  $('f_price').value = o?.price ?? '';
  $('f_eta').value = o?.eta || '';
  $('f_pickup').value = o?.pickup || '';
  $('f_note').value = o?.note || '';
  $('editMask').hidden = false;
}

$('editSave').onclick = () => {
  const platform = $('f_platform').value;
  const orderNo = $('f_orderNo').value.trim();
  const data = {
    platform, orderNo,
    itemName: $('f_itemName').value.trim(),
    spec: $('f_spec').value.trim(),
    expressCompany: $('f_expressCompany').value.trim(),
    expressNo: $('f_expressNo').value.trim().toUpperCase(),
    address: $('f_address').value.trim(),
    contact: $('f_contact').value.trim(),
    status: $('f_status').value,
    price: Number($('f_price').value) || 0,
    eta: $('f_eta').value.trim(),
    pickup: $('f_pickup').value.trim(),
    note: $('f_note').value.trim()
  };
  if(editingId){
    const old = orders.find(o => o.id === editingId);
    const id = (orderNo && old && old.orderNo !== orderNo) ? makeId(platform, orderNo) : editingId;
    if(id !== editingId) deletedIds.add(editingId);
    upsert(Object.assign({}, data, {id}));
  }else{
    const id = makeId(platform, orderNo);
    if(orders.some(o => o.id === id)){ toast('该平台订单号已存在'); return; }
    upsert(Object.assign({}, data, {id}));
  }
  $('editMask').hidden = true;
  toast('已保存到本机，点「同步到 GitHub」上传');
};

/* ============================================================
 * 登录
 * ============================================================ */
function openLogin(){ $('loginMask').hidden = false; }
$('loginDo').onclick = async () => {
  const tk = $('tokenInput').value.trim();
  if(!tk) return;
  try{
    const r = await fetch('https://api.github.com/user', {headers:{Authorization:'Bearer ' + tk, Accept:'application/vnd.github+json'}});
    if(!r.ok) throw new Error('HTTP ' + r.status);
    const u = await r.json();
    localStorage.setItem('ck_token', tk);
    localStorage.setItem('ck_user', u.login || '');
    $('loginMask').hidden = true;
    toast('已登录：' + (u.login || ''));
    renderList();
  }catch(e){ toast('令牌无效或无网络：' + e.message); }
};

/* ============================================================
 * OCR 执行
 * ============================================================ */
let ocrFiles = [];
let parsedGroups = [];

function renderThumbs(){
  $('thumbs').innerHTML = ocrFiles.map((f, i) => `
    <div class='thumb'>
      <img src='${f.url}' alt=''>
      <div class='st ${f.status === 'done' ? 'ok' : f.status === 'running' ? 'run' : f.status === 'error' ? 'err' : ''}'>${f.status === 'done' ? '已识别' : f.status === 'running' ? '识别中' : f.status === 'error' ? '失败' : '待识别'}</div>
      <div class='rm' data-rm='${i}'>✕</div>
    </div>`).join('');
  $('thumbs').querySelectorAll('[data-rm]').forEach(b => b.onclick = () => {
    const i = Number(b.dataset.rm);
    URL.revokeObjectURL(ocrFiles[i].url);
    ocrFiles.splice(i,1);
    renderThumbs(); syncOcrBtn();
  });
  syncOcrBtn();
}
function syncOcrBtn(){
  $('runOcr').disabled = !ocrFiles.length;
  $('runOcr').textContent = ocrFiles.length ? `开始识别（${ocrFiles.length} 张）` : '开始识别';
}

function addFiles(files){
  [...files].forEach(f => {
    if(!f.type.startsWith('image/')) return;
    ocrFiles.push({file:f, url:URL.createObjectURL(f), status:'pending', text:''});
  });
  renderThumbs();
}

$('drop').onclick = () => $('fileInput').click();
$('fileInput').onchange = e => { addFiles(e.target.files); e.target.value = ''; };
$('drop').ondragover = e => { e.preventDefault(); $('drop').classList.add('over'); };
$('drop').ondragleave = () => $('drop').classList.remove('over');
$('drop').ondrop = e => { e.preventDefault(); $('drop').classList.remove('over'); addFiles(e.dataTransfer.files); };

function preprocess(img){
  const maxW = 1900;
  const scale = Math.min(2, Math.max(1, maxW / img.width));
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * scale);
  c.height = Math.round(img.height * scale);
  const ctx = c.getContext('2d');
  ctx.filter = 'grayscale(1) contrast(1.45) brightness(1.05)';
  ctx.drawImage(img, 0, 0, c.width, c.height);
  return c;
}

function loadImg(file){
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = URL.createObjectURL(file);
  });
}

$('runOcr').onclick = async () => {
  if(!ocrFiles.length) return;
  if(typeof Tesseract === 'undefined'){ toast('OCR 引擎未加载，请检查网络后刷新'); return; }
  $('runOcr').disabled = true;
  $('progWrap').hidden = false;
  let worker = null;
  try{
    $('logLine').textContent = '正在加载中文识别模型（首次较慢，约 10–30 秒）…';
    worker = await Tesseract.createWorker('chi_sim+eng', 1, {
      logger: m => {
        if(m.status === 'recognizing text'){
          const p = overallProgress(m.progress);
          $('progBar').style.width = p + '%';
        }
      }
    });
    for(let i = 0; i < ocrFiles.length; i++){
      const item = ocrFiles[i];
      item.status = 'running'; renderThumbs();
      $('logLine').textContent = `正在识别第 ${i + 1}/${ocrFiles.length} 张…`;
      try{
        const img = await loadImg(item.file);
        const canvas = preprocess(img);
        const { data } = await worker.recognize(canvas);
        item.text = data.text || '';
        item.status = 'done';
      }catch(err){
        item.status = 'error';
      }
      renderThumbs();
    }
    $('progBar').style.width = '100%';
    $('logLine').textContent = '识别完成，正在按平台解析并配对…';
    buildPreview();
  }catch(e){
    $('logLine').textContent = '识别失败：' + e.message;
    toast('识别失败：' + e.message);
  }finally{
    if(worker) try{ await worker.terminate(); }catch(e){}
    $('runOcr').disabled = false;
  }
};

function overallProgress(p){
  const done = ocrFiles.filter(f => f.status === 'done' || f.status === 'error').length;
  return Math.min(100, Math.round(((done + (p || 0)) / ocrFiles.length) * 100));
}

function buildPreview(){
  const list = ocrFiles.filter(f => f.text).map(f => parseImageText(f.text));
  if(!list.length){ $('previewWrap').innerHTML = '<div class="alert warn">没有识别出可用文字，可以换清晰一点的截图，或手动新增。</div>'; return; }
  parsedGroups = pairRecords(list);
  renderPreview();
}

function renderPreview(){
  $('previewWrap').innerHTML = `
    <div class='alert ok'>已解析 ${parsedGroups.length} 条记录，其中 ${parsedGroups.filter(g => g._paired).length} 条由「商品页 + 订单详情」自动配对。请核对后再入库。</div>
    ${parsedGroups.map((g, i) => `
      <div class='preview-item' data-g='${i}'>
        <div class='preview-head'>
          <b>${esc(g.platform)} · ${esc(g.orderNo || '无订单号')}</b>
          <span>${g._paired ? '✅ 已配对两张图' : '单图解析'}</span>
        </div>
        <div class='field'><label>物品名称</label><input data-f='itemName' data-g='${i}' value='${esc(g.itemName)}'></div>
        <div class='grid2'>
          <div class='field'><label>订单编号</label><input data-f='orderNo' data-g='${i}' value='${esc(g.orderNo)}'></div>
          <div class='field'><label>实付</label><input data-f='price' data-g='${i}' value='${g.price || ''}'></div>
        </div>
        <div class='grid2'>
          <div class='field'><label>快递公司</label><input data-f='expressCompany' data-g='${i}' value='${esc(g.expressCompany)}'></div>
          <div class='field'><label>快递单号</label><input data-f='expressNo' data-g='${i}' value='${esc(g.expressNo)}'></div>
        </div>
        <div class='field'><label>送达地址</label><input data-f='address' data-g='${i}' value='${esc(g.address)}'></div>
        <div class='grid3'>
          <div class='field'><label>收货人</label><input data-f='contact' data-g='${i}' value='${esc(g.contact)}'></div>
          <div class='field'><label>状态</label>
            <select data-f='status' data-g='${i}'>${STATUS.map(s => `<option ${s === g.status ? 'selected' : ''}>${s}</option>`).join('')}</select>
          </div>
          <div class='field'><label>预计送达</label><input data-f='eta' data-g='${i}' value='${esc(g.eta)}'></div>
        </div>
      </div>`).join('')}`;

  $('previewWrap').querySelectorAll('[data-f]').forEach(inp => {
    inp.oninput = inp.onchange = () => {
      const i = Number(inp.dataset.g), k = inp.dataset.f;
      parsedGroups[i][k] = k === 'price' ? (Number(inp.value) || 0) : inp.value;
    };
  });
  $('saveParsed').disabled = false;
}

$('saveParsed').onclick = () => {
  if(!parsedGroups.length) return;
  let added = 0, updated = 0;
  parsedGroups.forEach(g => {
    const id = makeId(g.platform, g.orderNo);
    const data = {
      id, platform:g.platform, orderNo:g.orderNo, itemName:g.itemName, spec:g.spec,
      expressCompany:g.expressCompany, expressNo:g.expressNo, address:g.address,
      contact:g.contact, status:g.status || '待发货', price:g.price || 0,
      eta:g.eta, pickup:g.pickup || '', note:g.note || ''
    };
    if(orders.some(o => o.id === id)){ upsert(data); updated++; }
    else { upsert(data); added++; }
  });
  $('ocrMask').hidden = true;
  ocrFiles.forEach(f => URL.revokeObjectURL(f.url));
  ocrFiles = []; parsedGroups = []; renderThumbs();
  $('previewWrap').innerHTML = '';
  $('saveParsed').disabled = true;
  toast(`入库完成：新增 ${added} 条，更新 ${updated} 条`);
};

/* ============================================================
 * 其他交互
 * ============================================================ */
document.querySelectorAll('[data-close]').forEach(b => {
  b.onclick = () => { $(b.dataset.close).hidden = true; };
});
document.querySelectorAll('.mask').forEach(m => {
  m.onclick = e => { if(e.target === m) m.hidden = true; };
});

$('ocrBtn').onclick = () => {
  if(!isAdmin()){ openLogin(); return; }
  if(ocrFiles.length === 0 && !orders.length) $('logLine').textContent = '先上传截图：同一订单的商品页 + 订单详情页一起选，会自动配对。';
  $('ocrMask').hidden = false;
};
$('addBtn').onclick = () => { if(!isAdmin()){ openLogin(); return; } openEdit(null); };
$('syncBtn').onclick = () => pushCloud();
$('refreshBtn').onclick = async () => {
  const cache = loadCache() || [];
  try{
    const remote = await loadRemote();
    orders = mergeLists(remote, cache);
    saveCache(); renderNav(); renderList();
    toast(`已从云端刷新（${remote.length} 条）`);
  }catch(e){
    orders = cache; renderNav(); renderList();
    toast('云端刷新失败：' + e.message);
  }
};
$('exportBtn').onclick = () => {
  const payload = {version:1, updatedAt:new Date().toISOString(), orders};
  const blob = new Blob([JSON.stringify(payload, null, 2)], {type:'application/json'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'orders.json';
  a.click();
  URL.revokeObjectURL(a.href);
};
$('q').oninput = e => { keyword = e.target.value; renderList(); };

/* ============================================================
 * 启动
 * ============================================================ */
(async function init(){
  const cache = loadCache();
  if(cache){ orders = cache; renderNav(); renderList(); }
  try{
    const remote = await loadRemote();
    orders = mergeLists(remote, cache || []);
    saveCache(); renderNav(); renderList();
  }catch(e){
    if(!cache){ renderNav(); renderList(); }
  }
  if(!isAdmin()){
    $('verLine').textContent = 'v1.0 · 只读 · 登录后可编辑';
  }else{
    $('verLine').textContent = 'v1.0 · 已登录';
  }
})();
