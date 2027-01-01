'use strict';
/* 全球外贸情报雷达 · 静态 PWA
   数据: UN Comtrade 公共预览, 由 GitHub Actions 每月预抓为 data/snapshot.json
   (浏览器无法直连 Comtrade: 无 CORS)。打开页面自动检查最新快照;
   离线时用 service worker 缓存的上次快照, 并明确提示。 */
const COUNTRIES = {"4": "阿富汗", "472": "Africa CAMEU region, nes", "248": "Åland Islands ", "8": "Albania", "12": "Algeria", "16": "American Samoa", "20": "Andorra", "24": "Angola", "660": "Anguilla", "10": "Antarctica", "28": "Antigua and Barbuda", "886": "Arab Rep. of Yemen (...1990)", "899": "Areas, nes", "32": "阿根廷", "51": "Armenia", "533": "Aruba", "36": "澳大利亚", "40": "奥地利", "31": "Azerbaijan", "44": "Bahamas", "48": "巴林", "50": "孟加拉国", "52": "Barbados", "112": "Belarus", "56": "比利时", "58": "Belgium-Luxembourg (...1998)", "84": "Belize", "204": "Benin", "60": "Bermuda", "64": "Bhutan", "68": "Bolivia (Plurinational State of)", "535": "Bonaire", "70": "Bosnia Herzegovina", "72": "Botswana", "74": "Bouvet Island", "80": "Br. Antarctic Terr.", "86": "Br. Indian Ocean Terr.", "92": "Br. Virgin Isds", "76": "巴西", "96": "文莱", "100": "保加利亚", "837": "Bunkers", "854": "Burkina Faso", "108": "Burundi", "132": "Cabo Verde", "471": "CACM, nes", "116": "柬埔寨", "120": "Cameroon", "124": "加拿大", "129": "Caribbean, nes", "136": "Cayman Isds", "140": "Central African Rep.", "148": "Chad", "830": "Channel Islands ", "152": "智利", "156": "中国", "344": "中国香港", "446": "中国澳门", "162": "Christmas Isds", "166": "Cocos Isds", "170": "哥伦比亚", "174": "Comoros", "178": "Congo", "184": "Cook Isds", "188": "Costa Rica", "384": "Côte d'Ivoire", "191": "Croatia", "192": "Cuba", "531": "Curaçao", "196": "Cyprus", "203": "捷克", "200": "Czechoslovakia (...1992)", "408": "Dem. People's Rep. of Korea", "278": "Dem. Rep. of Germany (...1990)", "180": "Dem. Rep. of the Congo", "866": "Dem. Rep. of Vietnam (...1974)", "720": "Dem. Yemen (...1990)", "208": "丹麦", "262": "Djibouti", "212": "Dominica", "214": "Dominican Rep.", "588": "East and West Pakistan (...1971)", "221": "Eastern Europe, nes", "218": "Ecuador", "818": "埃及", "222": "El Salvador", "226": "Equatorial Guinea", "232": "Eritrea", "233": "Estonia", "748": "Eswatini", "231": "Ethiopia", "230": "Ethiopia (...1992)", "697": "Europe EFTA, nes", "492": "Europe EU, nes", "234": "Faroe Isds", "238": "Falkland Isds (Malvinas)", "280": "Fed. Rep. of Germany (...1990)", "242": "Fiji", "246": "芬兰", "260": "Fr. South Antarctic Terr.", "251": "France", "838": "Free Zones", "254": "French Guiana (Overseas France)", "258": "French Polynesia", "583": "FS Micronesia", "266": "Gabon", "270": "Gambia", "268": "Georgia", "276": "德国", "288": "Ghana", "292": "Gibraltar", "300": "希腊", "304": "Greenland", "308": "Grenada", "312": "Guadeloupe (Overseas France)", "316": "Guam", "320": "Guatemala", "831": "Guernsey", "324": "Guinea", "624": "Guinea-Bissau", "328": "Guyana", "332": "Haiti", "334": "Heard Island and McDonald Islands", "336": "Holy See (Vatican City State)", "340": "Honduras", "348": "匈牙利", "352": "Iceland", "699": "印度", "356": "印度（历史代码，至1974年）", "360": "印度尼西亚", "364": "伊朗", "368": "伊拉克", "372": "爱尔兰", "833": "Isle of Man ", "376": "以色列", "380": "意大利", "388": "Jamaica", "392": "日本", "832": "Jersey", "400": "约旦", "398": "哈萨克斯坦", "404": "肯尼亚", "296": "Kiribati", "412": "Kosovo", "414": "科威特", "417": "吉尔吉斯斯坦", "473": "LAIA, nes", "418": "老挝", "428": "Latvia", "422": "Lebanon", "426": "Lesotho", "430": "Liberia", "434": "Libya", "438": "Liechtenstein ", "440": "Lithuania", "442": "Luxembourg", "450": "Madagascar", "454": "Malawi", "458": "马来西亚", "462": "Maldives", "466": "Mali", "470": "Malta", "584": "Marshall Isds", "474": "Martinique (Overseas France)", "478": "Mauritania", "480": "Mauritius", "175": "Mayotte (Overseas France)", "250": "法国", "484": "墨西哥", "488": "Midway Islands", "496": "蒙古", "499": "Montenegro", "500": "Montserrat", "504": "Morocco", "508": "Mozambique", "104": "缅甸", "580": "N. Mariana Isds", "516": "Namibia", "520": "Naoero", "524": "Nepal", "528": "荷兰", "530": "Netherlands Antilles (...2010)", "532": "Netherlands Antilles and Aruba (...1985)", "536": "Neutral Zone", "540": "New Caledonia", "554": "New Zealand", "558": "Nicaragua", "562": "Niger", "566": "尼日利亚", "570": "Niue", "574": "Norfolk Isds", "637": "North America and Central America, nes", "807": "North Macedonia", "290": "Northern Africa, nes", "579": "Norway", "578": "挪威", "527": "Oceania, nes", "512": "阿曼", "577": "Other Africa, nes", "490": "其他亚洲地区", "568": "Other Europe, nes", "582": "Pacific Isds (...1991)", "586": "巴基斯坦", "585": "Palau", "591": "Panama", "590": "Panama, excl.Canal Zone (...1977)", "592": "Panama-Canal-Zone (...1977)", "598": "Papua New Guinea", "600": "Paraguay", "459": "Peninsula Malaysia (...1963)", "604": "秘鲁", "608": "菲律宾", "612": "Pitcairn", "616": "波兰", "620": "葡萄牙", "630": "Puerto Rico ", "634": "卡塔尔", "410": "韩国", "498": "Rep. of Moldova", "868": "Rep. of Vietnam (...1974)", "636": "Rest of America, nes", "638": "Réunion (Overseas France)", "717": "Rhodesia Nyas (...1964)", "642": "罗马尼亚", "643": "俄罗斯", "646": "Rwanda", "647": "Ryukyu Isd", "461": "Sabah (...1963)", "652": "Saint Barthélemy", "654": "Saint Helena", "659": "Saint Kitts and Nevis", "658": "Saint Kitts, Nevis and Anguilla (...1980)", "662": "Saint Lucia", "534": "Saint Maarten", "663": "Saint Martin (French part) ", "666": "Saint Pierre and Miquelon", "670": "Saint Vincent and the Grenadines", "882": "Samoa", "674": "San Marino", "678": "Sao Tome and Principe", "457": "Sarawak", "682": "沙特阿拉伯", "686": "Senegal", "688": "Serbia", "891": "Serbia and Montenegro (...2005)", "690": "Seychelles", "694": "Sierra Leone", "698": "Sikkim, Protectorate of India (...1974)", "702": "新加坡", "703": "Slovakia", "705": "Slovenia", "90": "Solomon Isds", "706": "Somalia", "710": "南非", "239": "South Georgia and the South Sandwich Islands", "728": "South Sudan", "711": "Southern African Customs Union (...1999)", "724": "西班牙", "839": "Special Categories", "144": "Sri Lanka", "275": "State of Palestine", "729": "Sudan", "736": "Sudan (...2011)", "740": "Suriname", "744": "Svalbard and Jan Mayen Islands ", "752": "瑞典", "756": "瑞士", "757": "Switzerland", "760": "Syria", "158": "中国台湾", "762": "塔吉克斯坦", "835": "Tanganyika (...1964)", "764": "泰国", "626": "东帝汶", "768": "Togo", "772": "Tokelau", "776": "Tonga", "780": "Trinidad and Tobago", "788": "Tunisia", "792": "土耳其", "795": "土库曼斯坦", "796": "Turks and Caicos Isds", "798": "Tuvalu", "800": "Uganda", "804": "乌克兰", "784": "阿联酋", "826": "英国", "834": "United Rep. of Tanzania", "581": "United States Minor Outlying Islands", "840": "美国（代码 840）", "858": "Uruguay", "849": "US Misc. Pacific Isds", "850": "US Virgin Isds (...1980)", "842": "美国及波多黎各、美属维尔京群岛（842）", "841": "USA and Puerto Rico (...1980)", "810": "USSR (...1990)", "860": "乌兹别克斯坦", "548": "Vanuatu", "862": "Venezuela", "704": "越南", "872": "Wake Island", "876": "Wallis and Futuna Isds", "879": "Western Asia, nes", "732": "Western Sahara", "0": "全球", "887": "Yemen", "890": "Yugoslavia (...1991)", "894": "Zambia", "836": "Zanzibar and Pemba Isd (...1964)", "716": "Zimbabwe"};
const CHAPTERS = {"01": "活动物", "02": "肉及食用杂碎", "03": "鱼及水产品", "04": "乳品蛋蜂蜜", "05": "其他动物产品", "06": "活植物及花卉", "07": "食用蔬菜", "08": "水果及坚果", "09": "咖啡茶及香料", "10": "谷物", "11": "制粉产品", "12": "油籽及工业或药用植物", "13": "虫胶树胶等", "14": "编结用植物材料", "15": "动植物油脂", "16": "肉及水产制品", "17": "糖及糖食", "18": "可可及制品", "19": "谷物及乳制品加工食品", "20": "蔬果加工食品", "21": "杂项食品", "22": "饮料酒醋", "23": "食品工业残渣及饲料", "24": "烟草", "25": "盐硫磺石料", "26": "矿砂矿渣", "27": "矿物燃料", "28": "无机化学品", "29": "有机化学品", "30": "药品", "31": "肥料", "32": "染料颜料及涂料", "33": "香料及化妆品", "34": "洗涤剂及蜡", "35": "蛋白及胶黏制品", "36": "炸药及烟花", "37": "照相电影用品", "38": "杂项化工品", "39": "塑料及制品", "40": "橡胶及制品", "41": "生皮及皮革", "42": "皮革制品及箱包", "43": "毛皮及制品", "44": "木及木制品", "45": "软木", "46": "编结制品", "47": "木浆及回收纸", "48": "纸及纸板", "49": "印刷品", "50": "蚕丝", "51": "羊毛及动物毛", "52": "棉花", "53": "其他植物纺织纤维", "54": "化学纤维长丝", "55": "化学纤维短纤", "56": "絮胎毡呢无纺布", "57": "地毯", "58": "特种机织物及刺绣", "59": "浸渍纺织物", "60": "针织或钩编织物", "61": "针织服装", "62": "非针织服装", "63": "其他纺织制品", "64": "鞋靴", "65": "帽类", "66": "雨伞及手杖", "67": "羽毛及人造花", "68": "石料石膏水泥制品", "69": "陶瓷", "70": "玻璃及制品", "71": "珠宝贵金属", "72": "钢铁", "73": "钢铁制品", "74": "铜及制品", "75": "镍及制品", "76": "铝及制品", "77": "保留章节", "78": "铅及制品", "79": "锌及制品", "80": "锡及制品", "81": "其他贱金属", "82": "贱金属工具", "83": "贱金属杂项制品", "84": "机器及机械器具", "85": "电机电气设备", "86": "铁道车辆及设备", "87": "车辆及零件", "88": "航空航天器", "89": "船舶", "90": "光学医疗及精密仪器", "91": "钟表", "92": "乐器", "93": "武器弹药", "94": "家具灯具及活动房屋", "95": "玩具游戏及运动用品", "96": "杂项制品", "97": "艺术品及收藏品", "TOTAL": "全部商品", "99": "特殊分类", "0901": "咖啡"};
const ASEAN = [704,764,458,360,702,608,116,418,104,96,626];
const CENTRAL_ASIA = [398,860,417,762,795];
const MARKETS = [...ASEAN, ...CENTRAL_ASIA];
const UNITS = {2:'平方米',3:'千千瓦时',4:'米',5:'件',6:'对',7:'升',8:'千克',9:'千件',10:'包',11:'打',12:'立方米',13:'克拉'};
// 行格式: [reporter, partner, cmd, flow, period, usd, kg, qty, unit]
const R = {reporter:0, partner:1, cmd:2, flow:3, period:4, usd:5, kg:6, qty:7, unit:8};

let SNAP = null;
let currentProduct = null;
let lastRankRows = [];
let lastMarketRows = [];

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const countryName = (code) => COUNTRIES[String(code)] || ('地区 ' + code);
const chapterName = (code) => CHAPTERS[code] || (code === 'TOTAL' ? '全部商品' : 'HS ' + code);
const productName = (code) => {
  const p = (SNAP?.products || []).find((x) => x.code === code);
  return p ? p.name : chapterName(code);
};

function fmtUsd(v) {
  if (v == null || !isFinite(v)) return '暂无';
  if (Math.abs(v) >= 1e8) return (v / 1e8).toFixed(2) + ' 亿美元';
  if (Math.abs(v) >= 1e4) return (v / 1e4).toFixed(1) + ' 万美元';
  return Math.round(v).toLocaleString('zh-CN') + ' 美元';
}
function fmtKg(v) {
  if (v == null || !isFinite(v) || v === 0) return '暂无';
  if (v >= 1000) return (v / 1000).toLocaleString('zh-CN', {maximumFractionDigits: 1}) + ' 吨';
  return Math.round(v).toLocaleString('zh-CN') + ' 千克';
}
function fmtQty(row) {
  if (row[R.qty] == null) return '暂无';
  return row[R.qty].toLocaleString('zh-CN', {maximumFractionDigits: 0}) + ' ' + (UNITS[row[R.unit]] || '');
}
function fmtPct(v) {
  if (v == null || !isFinite(v)) return '暂无';
  const cls = v > 0 ? 'up' : (v < 0 ? 'down' : '');
  return `<span class="${cls}">${v > 0 ? '+' : ''}${v.toFixed(1)}%</span>`;
}
function yoyOf(rows, row) {
  const prev = rows.find((x) => x[R.reporter] === row[R.reporter] && x[R.partner] === row[R.partner]
    && x[R.cmd] === row[R.cmd] && x[R.flow] === row[R.flow]
    && Number(x[R.period]) === Number(row[R.period]) - 1);
  if (!prev || !prev[R.usd] || row[R.usd] == null) return null;
  return (row[R.usd] / prev[R.usd] - 1) * 100;
}
function yearsOf(rows) {
  return [...new Set(rows.map((r) => r[R.period]))].sort().reverse();
}
function latestPeriod() {
  if (!SNAP) return '暂无';
  const years = yearsOf([...SNAP.china_chapters, ...SNAP.product_trend]);
  return years.length ? years[0] + ' 年' : '暂无';
}

function setConn(online, note) {
  $('#conn').textContent = online ? '在线' : '离线';
  $('#offlineBar').hidden = online;
  if (SNAP) {
    const gen = (SNAP.meta.generated_at || '').replace('T', ' ').slice(0, 16);
    $('#dataMeta').textContent =
      `数据来源：UN Comtrade（各国申报汇总）｜最新统计期：${latestPeriod()}｜快照更新：${gen}` +
      (note ? `｜${note}` : '') +
      '｜各国申报有滞后，最新年份可能未报全，缺报显示暂无。';
  }
}

async function loadSnapshot() {
  // 打开页面自动联网检查最新快照; 失败则用 SW 缓存 / 上次保存
  try {
    const resp = await fetch('data/snapshot.json', {cache: 'no-store'});
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    const data = await resp.json();
    const prevGen = localStorage.getItem('radar_snapshot_gen');
    SNAP = data;
    localStorage.setItem('radar_snapshot_gen', data.meta.generated_at || '');
    localStorage.setItem('radar_last_check', new Date().toISOString());
    const fromCache = resp.headers.get('X-Radar-Snapshot-Cache') === '1';
    const online = navigator.onLine && !fromCache;
    setConn(online, online ? (prevGen && prevGen !== data.meta.generated_at ? '已更新到新快照' : '已读取当前发布的快照') : '显示上次快照');
    return;
  } catch (e) {
    try {
      const resp = await fetch('data/snapshot.json'); // SW 缓存兜底
      if (!resp.ok) throw new Error('no cache');
      SNAP = await resp.json();
      setConn(false, '离线显示上次快照');
      return;
    } catch (e2) {
      $('#dataMeta').textContent = '数据加载失败：首次使用需要联网打开一次，之后离线可用。';
      $('#conn').textContent = '无数据';
      $('#offlineBar').hidden = false;
    }
  }
}

/* ---------- 中国进出口 ---------- */
function renderRank() {
  if (!SNAP) return;
  const mode = $('#rankMode').value, flow = $('#rankFlow').value;
  const year = $('#rankYear').value, sort = $('#rankSort').value;
  const source = mode === 'partner' ? SNAP.china_partners : SNAP.china_chapters;
  let rows = source.filter((r) => r[R.flow] === flow && r[R.period] === year
    && (mode === 'partner' ? r[R.partner] !== 0 : r[R.cmd] !== 'TOTAL'));
  rows = rows.map((r) => ({row: r, yoy: yoyOf(source, r)}));
  rows.sort((a, b) => {
    const key = sort === 'yoy' ? null : R[sort];
    const av = sort === 'yoy' ? a.yoy : a.row[key];
    const bv = sort === 'yoy' ? b.yoy : b.row[key];
    return (bv ?? -Infinity) - (av ?? -Infinity);
  });
  lastRankRows = rows;
  const max = Math.max(...rows.map((x) => x.row[R.usd] || 0), 1);
  const flowName = flow === 'X' ? '中国出口' : '中国进口';
  $('#rankResult').innerHTML = rows.length ? '<div class="rows">' + rows.slice(0, 100).map(({row, yoy}) => {
    const name = mode === 'partner' ? countryName(row[R.partner]) : `HS ${row[R.cmd]} ${chapterName(row[R.cmd])}`;
    return `<div class="row"><div class="head"><span class="name">${esc(name)}</span><span class="usd">${fmtUsd(row[R.usd])}</span></div>
      <div class="bar"><i style="width:${Math.max(1, (row[R.usd] || 0) / max * 100)}%"></i></div>
      <div class="meta">${year} 年 ${flowName}｜净重 ${fmtKg(row[R.kg])}｜数量 ${fmtQty(row)}｜同比 ${fmtPct(yoy)}</div></div>`;
  }).join('') + '</div><p class="note">金额为美元统计值；净重/数量缺报显示暂无，不补零。同比与上一年同口径比较。</p>'
    : '<div class="empty">该年份暂无申报数据（缺报）。换一年试试。</div>';
}

/* ---------- 商品研究 ---------- */
function renderProductChips(filter = '') {
  const q = filter.trim().toLowerCase();
  const items = SNAP.products.filter((p) => !q || p.name.includes(q) || p.keywords.includes(q) || p.code.includes(q));
  const chapters = Object.entries(CHAPTERS)
    .filter(([code, name]) => q && code.length === 2 && (name.includes(q) || code === q))
    .map(([code, name]) => ({code, name: `HS ${code} ${name}`, keywords: ''}));
  const all = [...items, ...chapters].slice(0, 40);
  $('#prodList').innerHTML = all.length
    ? all.map((p) => `<button type="button" data-code="${p.code}" class="${currentProduct === p.code ? 'active' : ''}">${esc(p.name)}</button>`).join('')
    : '<span class="note">没找到这个品类。预置品类以五金小件、农机、家纺工装、卫浴为主；查新品类需联网更新快照范围。</span>';
  $('#prodList').querySelectorAll('button').forEach((b) =>
    b.addEventListener('click', () => { currentProduct = b.dataset.code; renderProductChips($('#prodSearch').value); renderProduct(); }));
}

function renderProduct() {
  if (!SNAP || !currentProduct) { $('#prodResult').innerHTML = ''; return; }
  const code = currentProduct;
  const fx = Number($('#fx').value) || 0;
  const isChapter = code.length === 2;
  const trendSource = isChapter ? SNAP.china_chapters : SNAP.product_trend;
  const years = yearsOf(trendSource).sort();
  const trendRows = years.map((y) => {
    const x = trendSource.find((r) => r[R.cmd] === code && r[R.flow] === 'X' && r[R.period] === y);
    const m = trendSource.find((r) => r[R.cmd] === code && r[R.flow] === 'M' && r[R.period] === y);
    const unit = x && x[R.kg] ? x[R.usd] / x[R.kg] : null;
    return `<tr><td>${y}</td><td>${x ? fmtUsd(x[R.usd]) : '暂无'}</td><td>${m ? fmtUsd(m[R.usd]) : '暂无'}</td>
      <td>${x ? fmtKg(x[R.kg]) : '暂无'}</td><td>${unit ? unit.toFixed(2) + ' 美元/千克' : '暂无'}</td>
      <td>${unit && fx ? (unit * fx).toFixed(2) + ' 元/千克' : '暂无'}</td></tr>`;
  }).join('');

  let partnerHtml = '';
  if (!isChapter) {
    for (const [flow, title] of [['X', '中国出口主要目的地'], ['M', '中国进口主要来源地']]) {
      const rowsAll = SNAP.product_partners.filter((r) => r[R.cmd] === code && r[R.flow] === flow);
      const ys = yearsOf(rowsAll);
      const y = ys.find((yy) => rowsAll.some((r) => r[R.period] === yy && r[R.usd]));
      const rows = y ? rowsAll.filter((r) => r[R.period] === y)
        .sort((a, b) => (b[R.usd] || 0) - (a[R.usd] || 0)).slice(0, 30) : [];
      partnerHtml += `<h2>${title}${y ? `（${y} 年）` : ''}</h2>` + (rows.length
        ? '<div class="rows">' + rows.map((r) => `<div class="row"><div class="head">
            <span class="name">${esc(countryName(r[R.partner]))}</span><span class="usd">${fmtUsd(r[R.usd])}</span></div>
            <div class="meta">净重 ${fmtKg(r[R.kg])}｜数量 ${fmtQty(r)}</div></div>`).join('') + '</div>'
        : '<div class="empty">暂无申报数据。</div>');
    }
  }
  $('#prodResult').innerHTML = `
    <div class="actions"><button type="button" id="prodWatch">加入关注</button>
    <button type="button" id="prodCsv">导出 CSV</button></div>
    <h2>${esc(productName(code))}（HS ${code}）走势</h2>
    <div class="table-wrap"><table><tr><th>年份</th><th>中国出口</th><th>中国进口</th><th>出口净重</th><th>统计单价</th><th>人民币单价</th></tr>${trendRows}</table></div>
    <p class="note">统计单价 = 金额 ÷ 净重，是平均数，不等于你的成交价。人民币单价按上方手填汇率换算。</p>
    ${partnerHtml}`;
  $('#prodWatch').addEventListener('click', () => addWatch({
    kind: 'product', code, label: `${productName(code)} 中国出口`,
    value: latestValue(trendSource, (r) => r[R.cmd] === code && r[R.flow] === 'X'),
  }));
  $('#prodCsv').addEventListener('click', () => {
    const lines = [['品类', 'HS', '年份', '方向', '金额美元', '净重千克', '数量', '单位']];
    trendSource.filter((r) => r[R.cmd] === code).forEach((r) =>
      lines.push([productName(code), code, r[R.period], r[R.flow] === 'X' ? '中国出口' : '中国进口',
        r[R.usd] ?? '', r[R.kg] ?? '', r[R.qty] ?? '', UNITS[r[R.unit]] || '']));
    downloadCsv(`商品-${code}.csv`, lines);
  });
}

function latestValue(rows, pred) {
  const hit = rows.filter(pred).sort((a, b) => b[R.period].localeCompare(a[R.period]))[0];
  return hit ? {period: hit[R.period], usd: hit[R.usd]} : null;
}

/* ---------- 市场分析 ---------- */
function renderMarket() {
  if (!SNAP) return;
  const country = Number($('#mktCountry').value), year = $('#mktYear').value;
  const rows = SNAP.market_chapters.filter((r) => r[R.reporter] === country && r[R.period] === year);
  const totalWorld = rows.find((r) => r[R.cmd] === 'TOTAL' && r[R.partner] === 0);
  const totalChina = rows.find((r) => r[R.cmd] === 'TOTAL' && r[R.partner] === 156);
  const chapters = [...new Set(rows.filter((r) => r[R.cmd] !== 'TOTAL').map((r) => r[R.cmd]))]
    .map((cmd) => ({
      cmd,
      world: rows.find((r) => r[R.cmd] === cmd && r[R.partner] === 0),
      china: rows.find((r) => r[R.cmd] === cmd && r[R.partner] === 156),
    }))
    .sort((a, b) => (b.world?.[R.usd] || 0) - (a.world?.[R.usd] || 0));
  lastMarketRows = chapters;
  if (!rows.length) {
    $('#mktResult').innerHTML = `<div class="empty">${esc(countryName(country))} ${year} 年暂无申报数据（缺报，不补零）。<br>各国申报有滞后，换 2024 年或别的国家试试。</div>`;
    return;
  }
  const share = totalWorld?.[R.usd] && totalChina?.[R.usd]
    ? (totalChina[R.usd] / totalWorld[R.usd] * 100).toFixed(1) + '%' : '暂无';
  $('#mktResult').innerHTML = `
    <div class="panel prose"><strong>${esc(countryName(country))} ${year} 年进口</strong><br>
    自全球：${totalWorld ? fmtUsd(totalWorld[R.usd]) : '暂无'}｜自中国：${totalChina ? fmtUsd(totalChina[R.usd]) : '暂无'}｜中国占比：${share}</div>
    <div class="rows">${chapters.slice(0, 60).map(({cmd, world, china}) => {
      const s = world?.[R.usd] && china?.[R.usd] ? (china[R.usd] / world[R.usd] * 100).toFixed(1) + '%' : '暂无';
      return `<div class="row"><div class="head"><span class="name">HS ${cmd} ${esc(chapterName(cmd))}</span>
        <span class="usd">${world ? fmtUsd(world[R.usd]) : '暂无'}</span></div>
        <div class="meta">自中国 ${china ? fmtUsd(china[R.usd]) : '暂无'}｜中国占比 ${s}｜净重 ${world ? fmtKg(world[R.kg]) : '暂无'}</div></div>`;
    }).join('')}</div>
    <p class="note">该国申报口径；自全球含自中国。缺报品类不显示为零。</p>`;
}

/* ---------- 关注 ---------- */
function getWatches() {
  try { return JSON.parse(localStorage.getItem('radar_watches') || '[]'); } catch { return []; }
}
function addWatch(w) {
  const list = getWatches();
  const id = w.kind + ':' + (w.code || w.country);
  if (list.some((x) => x.id === id)) { alert('已经在关注里了'); return; }
  list.push({id, ...w, addedAt: new Date().toISOString()});
  localStorage.setItem('radar_watches', JSON.stringify(list));
  alert('已加入关注，打开「关注」页可看变化');
}
function currentWatchValue(w) {
  if (!SNAP) return null;
  if (w.kind === 'product') {
    const src = w.code.length === 2 ? SNAP.china_chapters : SNAP.product_trend;
    return latestValue(src, (r) => r[R.cmd] === w.code && r[R.flow] === 'X');
  }
  if (w.kind === 'market') {
    return latestValue(SNAP.market_chapters,
      (r) => r[R.reporter] === w.country && r[R.cmd] === 'TOTAL' && r[R.partner] === 156);
  }
  return null;
}
function renderWatch() {
  const list = getWatches();
  if (!list.length) {
    $('#watchResult').innerHTML = '<div class="empty">还没有关注。在「商品」或「市场」页点「加入关注」。<br>关注只存在这台手机，不上传。</div>';
    return;
  }
  $('#watchResult').innerHTML = '<div class="rows">' + list.map((w, i) => {
    const now = currentWatchValue(w);
    let change = '暂无新数据';
    if (now && w.value && now.period !== w.value.period && w.value.usd) {
      change = `新统计期 ${now.period} 年：${fmtUsd(now.usd)}（上次 ${w.value.period} 年 ${fmtUsd(w.value.usd)}，变化 ${fmtPct((now.usd / w.value.usd - 1) * 100)}）`;
    } else if (now) {
      change = `最新统计期 ${now.period} 年：${fmtUsd(now.usd)}（与加入时相同，暂无新统计期）`;
    }
    return `<div class="row"><div class="head"><span class="name">${esc(w.label)}</span>
      <button type="button" data-del="${i}">删除</button></div>
      <div class="meta">${change}</div></div>`;
  }).join('') + '</div><p class="note">每月打开一次页面即可：打开时自动联网检查最新快照。数据本身按年/月申报有滞后，不是实时行情。</p>';
  $('#watchResult').querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
    const l = getWatches(); l.splice(Number(b.dataset.del), 1);
    localStorage.setItem('radar_watches', JSON.stringify(l)); renderWatch();
  }));
}

/* ---------- 成本试算 ---------- */
function initCost() {
  $('#feeFields').innerHTML = window.TradeCalculator.fees.map(([key, label]) => `
    <div class="fee"><label>${label}（元）<input name="fee_${key}" type="number" inputmode="decimal" step="0.01" min="0"></label>
    <label>谁承担<select name="payer_${key}"><option value="seller">卖方（我）</option><option value="buyer">买方</option></select></label>
    <span class="unknown"><input type="checkbox" name="unknown_${key}">未知</span></div>`).join('');
  $('#costForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const input = {quantity: f.get('quantity'), material: f.get('material'), loss: f.get('loss'),
      fx: f.get('fx'), price: f.get('price')};
    for (const [key] of window.TradeCalculator.fees) {
      input[key] = {amount: f.get('fee_' + key), payer: f.get('payer_' + key), unknown: !!f.get('unknown_' + key)};
    }
    try {
      const r = window.TradeCalculator.calculate(input);
      $('#costResult').innerHTML = `<div class="panel prose">
        可售数量：${r.saleable.toLocaleString('zh-CN')}｜卖方总成本：${r.sellerCosts.toLocaleString('zh-CN', {maximumFractionDigits: 2})} 元
        ${r.buyerCosts ? `｜买方承担：${r.buyerCosts.toLocaleString('zh-CN')} 元` : ''}<br>
        <strong>保本售价：${r.breakEven.toFixed(4)} 外币/件</strong>｜按现售价利润：
        <strong class="${r.profit >= 0 ? 'down' : 'up'}">${r.profit.toLocaleString('zh-CN', {maximumFractionDigits: 2})} 元</strong>
        ${r.unpaid.length ? `<br>⚠ ${r.unpaid.join('、')} 未知未计入，这是试算，实际利润会更低。` : ''}
        </div>`;
    } catch (err) {
      $('#costResult').innerHTML = `<div class="empty">${esc(err.message)}</div>`;
    }
  });
}

/* ---------- CSV ---------- */
function downloadCsv(filename, lines) {
  const csv = '﻿' + lines.map((l) => l.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], {type: 'text/csv;charset=utf-8'}));
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}

/* ---------- 导航与初始化 ---------- */
function showPage(name) {
  document.querySelectorAll('.page').forEach((p) => { p.hidden = p.id !== 'page-' + name; });
  const selected = ['watch','cost','about'].includes(name) ? 'more' : name;
  document.querySelectorAll('.bottom-nav a').forEach((a) => {
    const active = a.dataset.page === selected;
    a.classList.toggle('active', active);
    if (active) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  if (name === 'watch') renderWatch();
  window.scrollTo(0, 0);
  window.dispatchEvent(new CustomEvent('radar-page', {detail:name}));
}
function fillYears(select, rows, preferred) {
  const years = yearsOf(rows);
  select.innerHTML = years.map((y) => `<option value="${y}">${y} 年</option>`).join('');
  const pick = years.find((y) => y === preferred) || years.find((y) => rows.some((r) => r[R.period] === y && r[R.usd])) || years[0];
  if (pick) select.value = pick;
}

const PAGES = new Set(['rank','product','market','watch','cost','about','live','english','more']);
function routePage() {
  const page = location.hash.slice(1);
  showPage(PAGES.has(page) ? page : 'rank');
}
async function init() {
  window.addEventListener('hashchange', routePage);
  routePage();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  window.addEventListener('online', () => loadSnapshot().then(setUpSnapshot));
  window.addEventListener('offline', () => setConn(false, '离线显示上次快照'));
  await loadSnapshot();
  setUpSnapshot();
}
function setUpSnapshot() {
  if (!SNAP) return;
  fillYears($('#rankYear'), SNAP.china_partners, $('#rankYear').value || '2024');
  fillYears($('#mktYear'), SNAP.market_chapters, $('#mktYear').value || '2024');
  const selectedMarket = $('#mktCountry').value;
  $('#mktCountry').innerHTML =
    '<optgroup label="东南亚">' + ASEAN.map((c) => `<option value="${c}">${countryName(c)}</option>`).join('') + '</optgroup>' +
    '<optgroup label="中亚">' + CENTRAL_ASIA.map((c) => `<option value="${c}">${countryName(c)}</option>`).join('') + '</optgroup>';
  $('#mktCountry').value = selectedMarket || '764';
  if (!currentProduct) currentProduct = '8207';
  $('#aboutBox').innerHTML = `
    <p><strong>数据来源：</strong>${esc(SNAP.meta.source)}。每月 21 日沿原流程发布快照。打开页面会检查已发布的快照，「实时」可另查接口最近已发布的统计期。</p>
    <p><strong>快照更新时间：</strong>${esc((SNAP.meta.generated_at || '').replace('T', ' '))}｜<strong>最新统计期：</strong>${latestPeriod()}</p>
    <p><strong>离线边界：</strong>首次联网打开后，页面、图标、外贸英语、成本试算、关注清单和上次快照离线可用。查新品类或新统计期需联网。离线时页面顶部会有提示，不要把离线数据当最新。</p>
    <p><strong>滞后说明：</strong>各国向联合国申报有滞后，最新年份可能未报全；中国海关明细每月 20 日开放上月数据。每月打开一次即可。</p>
    <p>${esc(SNAP.meta.note || '')}</p>`;
  refreshAll();

}
function refreshAll() {
  if (!SNAP) return;
  renderRank(); renderProductChips($('#prodSearch').value); renderProduct(); renderMarket(); renderWatch();
}

['rankMode','rankFlow','rankYear','rankSort'].forEach((id) =>
  document.getElementById(id).addEventListener('change', renderRank));
$('#rankCsv').addEventListener('click', () => {
  const mode = $('#rankMode').value;
  const lines = [['名称', '年份', '方向', '金额美元', '净重千克', '数量', '单位', '同比%']];
  lastRankRows.forEach(({row, yoy}) => lines.push([
    mode === 'partner' ? countryName(row[R.partner]) : `HS ${row[R.cmd]} ${chapterName(row[R.cmd])}`,
    row[R.period], row[R.flow] === 'X' ? '中国出口' : '中国进口',
    row[R.usd] ?? '', row[R.kg] ?? '', row[R.qty] ?? '', UNITS[row[R.unit]] || '',
    yoy == null ? '' : yoy.toFixed(1)]));
  downloadCsv('中国进出口.csv', lines);
});
$('#prodSearch').addEventListener('input', (e) => renderProductChips(e.target.value));
$('#fx').addEventListener('change', renderProduct);
['mktCountry','mktYear'].forEach((id) => document.getElementById(id).addEventListener('change', renderMarket));
$('#mktCsv').addEventListener('click', () => {
  const country = Number($('#mktCountry').value), year = $('#mktYear').value;
  const lines = [['国家', '年份', 'HS章', '品类', '自全球进口美元', '自中国进口美元', '中国占比%', '净重千克']];
  lastMarketRows.forEach(({cmd, world, china}) => lines.push([
    countryName(country), year, cmd, chapterName(cmd),
    world?.[R.usd] ?? '', china?.[R.usd] ?? '',
    world?.[R.usd] && china?.[R.usd] ? (china[R.usd] / world[R.usd] * 100).toFixed(1) : '',
    world?.[R.kg] ?? '']));
  downloadCsv(`市场-${countryName(country)}-${year}.csv`, lines);
});
$('#mktWatch').addEventListener('click', () => {
  const country = Number($('#mktCountry').value);
  addWatch({kind: 'market', country, label: `${countryName(country)} 自中国进口`,
    value: latestValue(SNAP.market_chapters, (r) => r[R.reporter] === country && r[R.cmd] === 'TOTAL' && r[R.partner] === 156)});
});
initCost();
init();

