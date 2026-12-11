const EXPRESS_CODES = {
  '顺丰':'shunfeng','顺丰速运':'shunfeng','中通':'zhongtong','圆通':'yuantong','韵达':'yunda',
  '申通':'shentong','极兔':'jtexpress','京东物流':'jd','京东':'jd','邮政':'youzhengguonei','EMS':'ems',
  '德邦':'debangwuliu','百世':'huitongkuaidi','宅急送':'zhaijisong','丰网':'fengwang','跨越':'kuayue'
};

/* 订单解析引擎：平台识别 / 字段抽取 / 商品页+订单详情配对
   依赖：无（EXPRESS_CODES 同时供 orders-app.js 使用） */
const BLACK = /(订单编号|订单号|快递单号|运单号|收货地址|收件地址|实付|合计|优惠|运费|退款|售后|评价|客服|发票|申请|支付|签收|发货|物流|查看|联系|客服|删除|再次购买|确认收货|服务|保障|隐私|规则|举报|投诉|店铺|进店|收藏|分享|领券|满减|包邮|月销|已售|评价|图集|参数|详情|推荐|广告)/;

const PRODUCT_HINT = /(T恤|卫衣|衬衫|外套|裤|裙|鞋|帽|袜|包|笔记本|记事本|本子|笔|文具|温湿度计|温度计|计时|杯子|水杯|收纳|置物|灯|插座|充电|数据线|耳机|手机|键盘|鼠标|显示器|支架|护|霜|露|液|皂|洗发|沐浴|牙膏|牙刷|纸|巾|湿巾|洗衣|清洁|锅|碗|盘|刀|壶|咖啡|茶|零食|米|油|面|粮|口罩|药|贴|仪|器|机|装|款|版|型|套|盒|袋|瓶|条|件|双|只|个)/;

function cleanLines(text){
  return String(text || '')
    .replace(/\r/g,'')
    .split('\n')
    .map(s => s.replace(/[ \t]+/g,' ').trim())
    .filter(Boolean);
}

function detectPlatform(text){
  const score = {
    '抖音': (text.match(/抖音|抖店|抖音电商|DY|精选联盟|douyin/gi) || []).length * 2,
    '拼多多': (text.match(/拼多多|拼单|百亿补贴|拼小圈|多多支付|yangkeduo|PDD/gi) || []).length * 2,
    '淘宝': (text.match(/淘宝|天猫|阿里旺旺|taobao|tmall|菜鸟/gi) || []).length * 2,
    '京东': (text.match(/京东|京喜|JD\.?COM|京东物流|自营/gi) || []).length * 2
  };
  // 订单号格式加权
  if(/\b6920\d{15}\b/.test(text)) score['抖音'] += 3;
  if(/\b\d{6}-\d{10,20}\b/.test(text)) score['拼多多'] += 3;
  if(/\b\d{19}\b/.test(text) && !/\b6920/.test(text)) score['淘宝'] += 1;
  if(/\b1[5-9]\d{11}\b/.test(text)) score['京东'] += 0.5;
  const best = Object.entries(score).sort((a,b) => b[1] - a[1])[0];
  return best[1] > 0 ? best[0] : '其他';
}

function extractOrderNo(text){
  const pats = [
    /订单(?:编号|号|号码)[：:\s]*([A-Za-z0-9\-]{6,32})/,
    /\b(\d{6}-\d{10,25})\b/,
    /\b(6920\d{15,17})\b/,
    /\b(\d{18,20})\b/,
    /\b([A-Z]{2,4}\d{10,18})\b/
  ];
  for(const p of pats){
    const m = text.match(p);
    if(m) return m[1].replace(/\s/g,'');
  }
  return '';
}

function extractPrice(text, lines){
  const pats = [
    /实付款?[：:\s]*[¥￥]?\s*([\d,]+\.?\d{0,2})/,
    /(?:应付款?|合计|总计|订单金额)[：:\s]*[¥￥]?\s*([\d,]+\.?\d{0,2})/,
    /[¥￥]\s*([\d,]+(?:\.\d{1,2})?)/
  ];
  for(const p of pats){
    const m = text.match(p);
    if(m) return Number(m[1].replace(/,/g,'')) || 0;
  }
  return 0;
}

function extractAddress(text, lines){
  const m1 = text.match(/(?:收货地址|收件地址|配送地址|收货信息)[：:\s]*([^\n]{5,90})/);
  if(m1) return m1[1].replace(/^[：:\s]+/,'').trim();
  const cand = lines.find(l => /(省|市|区|县|镇|街道|路|道|号|栋|幢|单元|室|村|小区)/.test(l) && l.length >= 8 && !BLACK.test(l));
  return cand || '';
}

function extractContact(text, address){
  const m1 = text.match(/(?:收货人|收件人|联系人)[：:\s]*([\u4e00-\u9fa5]{2,5})/);
  if(m1) return m1[1];
  const m2 = text.match(/([\u4e00-\u9fa5]{2,4})\s*[，,]?\s*1[3-9]\d{9}/);
  if(m2) return m2[1];
  const m3 = (address || '').match(/[（(]([\u4e00-\u9fa5]{2,4})[)）]/);
  if(m3) return m3[1];
  // 地址末尾以空格分隔的姓名，如「星光名庭2幢902房 黄生」
  const m4 = (address || '').match(/\s([\u4e00-\u9fa5]{2,4})$/);
  if(m4 && !/(室|号|栋|幢|层|楼|房|路|道|街|区|市|省|镇|村|院|厦|园|店|司)$/.test(m4[1])) return m4[1];
  return '';
}

function extractPhone(text){
  const m = text.match(/\b(1[3-9]\d{9})\b/);
  return m ? m[1] : '';
}

function extractExpress(text){
  const names = Object.keys(EXPRESS_CODES).sort((a,b) => b.length - a.length);
  let company = '';
  for(const n of names){
    if(text.includes(n)){ company = n; break; }
  }
  if(!company){
    if(/\bSF\d{10,}/.test(text)) company = '顺丰';
    else if(/\bJD[A-Z0-9]{10,}/.test(text)) company = '京东物流';
  }
  let no = '';
  const m1 = text.match(/(?:快递单号|运单号|物流单号|快递编号|物流编号)[：:\s]*([A-Za-z0-9\-]{8,30})/);
  if(m1) no = m1[1].replace(/\s/g,'');
  if(!no){
    const m2 = text.match(/\b((?:SF|JD|YT|ZT|YD|ST|JT|EMS|DPK)[A-Z0-9]{8,20})\b/i);
    if(m2) no = m2[1].toUpperCase();
  }
  return {company, no};
}

function extractEta(text){
  const pats = [
    /预计[^\n]{0,24}?(今天|明天|后天|今日|明日|\d{1,2}月\d{1,2}日|\d{4}-\d{1,2}-\d{1,2}|\d{1,2}-\d{1,2})[^\n]{0,12}?(?:前)?(?:送达|到达|上门|派送)/,
    /(今天|明天|后天|今日|明日)\s*\d{0,2}:?\d{0,2}\s*前?送达/,
    /(\d{1,2}月\d{1,2}日)\s*前?送达/,
    /预计\s*([^\n]{2,20}?)\s*(?:送达|到达)/
  ];
  for(const p of pats){
    const m = text.match(p);
    if(m) return (m[1] || '').trim();
  }
  return '';
}

function extractStatus(text){
  if(/已签收|已送达|已准时送达|准时送达|已取件|已妥投|交易成功|已完成/.test(text)) return '已签收';
  if(/派送中|正在派送|派件中|待取件|已到达.*驿站|待领取/.test(text)) return '派送中';
  if(/运输中|已发货|已揽收|已发出|运送中|干线|分拣/.test(text)) return '运输中';
  if(/待发货|等待发货|商家处理中|备货中|待出库/.test(text)) return '待发货';
  if(/退款|异常|取消|失败|超时未发货/.test(text)) return '异常';
  return '';
}

function extractPickup(text){
  const m = text.match(/(?:取件码|提货码|取货码)[：:\s]*([A-Za-z0-9\-]{4,16})/);
  return m ? m[1] : '';
}

function scoreProductLine(line){
  const s = line.trim();
  if(s.length < 6 || s.length > 90) return -99;
  if(BLACK.test(s)) return -99;
  if(/^[\d\s.¥￥%+\-*\/:：]+$/.test(s)) return -99;
  if(/^\d{1,2}:\d{2}/.test(s)) return -99;
  let score = Math.min(s.length, 40) / 10;
  if(/[【\[]/.test(s)) score += 2.2;
  if(PRODUCT_HINT.test(s)) score += 2;
  if(/[\u4e00-\u9fa5]/.test(s) && s.length >= 10) score += 0.8;
  if(/[¥￥]/.test(s)) score -= 1.5;
  if(/^\d/.test(s)) score -= 1;
  if(s.length < 10) score -= 1.5;
  return score;
}

function extractItemName(text, lines){
  const m = text.match(/(?:商品名称|商品标题|宝贝名称|宝贝标题|商品信息)[：:\s]*([^\n]{5,90})/);
  if(m && !BLACK.test(m[1])) return m[1].trim();
  let best = '', bestScore = 0;
  lines.forEach(l => {
    const sc = scoreProductLine(l);
    if(sc > bestScore){ bestScore = sc; best = l; }
  });
  return bestScore > 1.2 ? best : '';
}

function extractSpec(text, itemName){
  const m = text.match(/(?:规格|颜色分类|尺码|款式|型号|已选|选择)[：:\s]*([^\n]{1,45})/);
  if(m){
    const v = m[1].trim();
    if(v !== itemName && overlap(v, itemName || '') < 0.6) return v;
  }
  const lines = cleanLines(text);
  const tagged = lines.find(l => /(深灰|浅灰|黑色|白色|藏青|卡其|蓝色|红色|粉色|绿色|XL|XXL|XXXL|L码|M码|S码|[AB]5|单外壳)/.test(l)
    && l.length <= 36 && !BLACK.test(l) && l !== itemName && overlap(l, itemName || '') < 0.55);
  if(tagged) return tagged;
  const inName = (itemName || '').match(/[（(]([^）)]{2,30})[)）]/);
  return inName ? inName[1] : '';
}

/* 地址清洗：去掉尾部的姓名、手机号 */
function cleanAddress(addr, contact){
  let a = String(addr || '').trim();
  a = a.replace(/\s*1[3-9]\d{9}\s*/g, ' ').trim();
  if(contact){
    const re = new RegExp('[\\s，,]?' + contact + '$');
    a = a.replace(re, '').trim();
  }
  return a.replace(/[，,、;；\s]+$/, '').trim();
}

function parseImageText(text){
  const lines = cleanLines(text);
  const platform = detectPlatform(text);
  const orderNo = extractOrderNo(text);
  const rawAddress = extractAddress(text, lines);
  const contact = extractContact(text, rawAddress);
  const address = cleanAddress(rawAddress, contact);
  const itemName = extractItemName(text, lines);
  const express = extractExpress(text);
  // 防止把订单号误当快递单号
  if(express.no && (express.no === orderNo || (orderNo && (orderNo.includes(express.no) || express.no.includes(orderNo))))){
    express.no = '';
  }
  return {
    platform, orderNo, address, contact,
    phone: extractPhone(text),
    price: extractPrice(text, lines),
    express,
    eta: extractEta(text),
    status: extractStatus(text),
    pickup: extractPickup(text),
    itemName,
    spec: extractSpec(text, itemName),
    raw: text
  };
}

/* 角色判断：订单详情 vs 商品页 */
function roleOf(p){
  let d = 0, pr = 0;
  if(p.orderNo) d += 2;
  if(p.address) d += 2;
  if(p.status) d += 1.5;
  if(p.price) d += 0.5;
  if(p.itemName && p.itemName.length > 8) pr += 1.5;
  if(p.spec) pr += 0.8;
  if(/商品详情|已选|规格|加入购物车|立即购买|评价/.test(p.raw)) pr += 1.2;
  if(/订单详情|订单编号|实付款|查看物流|确认收货/.test(p.raw)) d += 1.2;
  return d >= pr ? 'detail' : 'product';
}

/* 配对合并：同平台 + 同订单号 / 同价格 / 名称相似 */
function pairRecords(parsed){
  const details = [], products = [];
  parsed.forEach((p, i) => {
    p._i = i;
    (roleOf(p) === 'detail' ? details : products).push(p);
  });
  const used = new Set();
  const groups = [];

  details.forEach(d => {
    let best = null, bestScore = 0;
    products.forEach(pr => {
      if(used.has(pr._i)) return;
      if(pr.platform !== d.platform) return;
      let s = 0;
      if(d.orderNo && pr.orderNo && d.orderNo === pr.orderNo) s += 5;
      if(d.price && pr.price && Math.abs(d.price - pr.price) < 0.02) s += 2.5;
      if(d.itemName && pr.itemName) s += overlap(d.itemName, pr.itemName) * 3;
      if(s > bestScore){ bestScore = s; best = pr; }
    });
    if(best && bestScore >= 2){
      used.add(best._i);
      groups.push(merge2(d, best));
    }else{
      groups.push(merge2(d, null));
    }
  });
  products.forEach(pr => { if(!used.has(pr._i)) groups.push(merge2(null, pr)); });
  return groups;
}

function overlap(a, b){
  const gram = s => {
    const t = s.replace(/[^\u4e00-\u9fa5A-Za-z0-9]/g,'');
    const set = new Set();
    for(let i = 0; i < t.length - 1; i++) set.add(t.slice(i, i + 2));
    return set;
  };
  const A = gram(a), B = gram(b);
  if(!A.size || !B.size) return 0;
  let n = 0; A.forEach(x => { if(B.has(x)) n++; });
  return n / Math.min(A.size, B.size);
}

function merge2(d, pr){
  const base = d || pr;
  const itemName = pick(d?.itemName, pr?.itemName);
  return {
    platform: base.platform || '其他',
    orderNo: d?.orderNo || pr?.orderNo || '',
    itemName,
    spec: pr?.spec || d?.spec || '',
    expressCompany: d?.express?.company || '',
    expressNo: d?.express?.no || '',
    address: d?.address || '',
    contact: d?.contact || '',
    status: d?.status || '待发货',
    price: d?.price || pr?.price || 0,
    eta: d?.eta || '',
    pickup: d?.pickup || '',
    note: '',
    _paired: !!(d && pr),
    _sources: [d, pr].filter(Boolean).map(x => x._i)
  };
}
function pick(a, b){
  const score = s => !s ? 0 : s.length + (/[【\[]/.test(s) ? 6 : 0);
  return score(a) >= score(b) ? (a || b || '') : b;
}
