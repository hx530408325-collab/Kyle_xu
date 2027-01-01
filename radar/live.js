'use strict';
(() => {
  const form = document.querySelector('#liveForm');
  const output = document.querySelector('#liveResult');
  const fields = form.elements;
  const quick = [
    ['TOTAL','全部货物'], ['8207','钻头和批头所属类'], ['9017','卷尺所属类'],
    ['3926','扎带所属类'], ['6116','针织手套'], ['4015','橡胶手套'],
    ['8432','整地播种农机'], ['6302','床上及盥洗用织物']
  ];
  const years = new Date().getFullYear();
  let visited = false;
  let lastStarted = 0;
  let controller;
  let result;
  const addOptions = (select, groups) => {
    for (const [title, codes] of groups) {
      const parent = title ? document.createElement('optgroup') : select;
      if (title) parent.label = title;
      for (const code of codes) parent.append(new Option(countryName(code), code));
      if (title) select.append(parent);
    }
  };
  addOptions(fields.reporter, [['',[156]], ['东盟',ASEAN], ['中亚',CENTRAL_ASIA]]);
  addOptions(fields.partner, [['',[0,156]], ['东盟',ASEAN], ['中亚',CENTRAL_ASIA],
    ['其他常见伙伴',[344,446,158,392,410,699,586,643,842,124,36,76,484,784,682,792]]]);
  fields.partner.value = '0';
  fields.flow.value = 'X';
  for (let year = years; year >= 1992; year--) fields.year.add(new Option(year + ' 年', year));
  fields.year.value = years - 1;
  for (let month = 1; month <= 12; month++) fields.month.add(new Option(month + ' 月', String(month).padStart(2,'0')));
  fields.month.value = '10';

  const shortcuts = document.querySelector('#liveShortcuts');
  for (const [code, name] of quick) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = name;
    button.dataset.hs = code;
    button.addEventListener('click', () => {
      fields.hs.value = code;
      highlight();
      form.requestSubmit();
    });
    shortcuts.append(button);
  }
  function highlight() {
    for (const button of shortcuts.children) {
      const active = button.dataset.hs === fields.hs.value.trim().toUpperCase();
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    }
  }
  function updateFields() {
    const china = fields.reporter.value === '156';
    fields.freq.options[1].disabled = china;
    if (china) fields.freq.value = 'A';
    for (const option of fields.partner.options) option.disabled = option.value === fields.reporter.value;
    if (fields.partner.selectedOptions[0]?.disabled) fields.partner.value = '0';
    const manual = fields.periodMode.value === 'fixed';
    fields.year.closest('label').hidden = !manual;
    fields.year.disabled = !manual;
    fields.month.closest('label').hidden = !manual || fields.freq.value !== 'M';
    fields.month.disabled = fields.month.closest('label').hidden;
    highlight();
  }
  function fallback(text, details) {
    result = null;
    const box = document.createElement('div');
    box.className = 'empty';
    const line = document.createElement('p');
    line.textContent = text;
    box.append(line);
    if (details) {
      const extra = document.createElement('p');
      extra.textContent = details;
      box.append(extra);
    }
    const rank = document.createElement('a');
    rank.href = '#rank';
    rank.textContent = '查看已保存的中国快照';
    const market = document.createElement('a');
    market.href = '#market';
    market.textContent = '查看市场快照';
    const choices = document.createElement('div');
    choices.className = 'live-links';
    choices.append(rank, market);
    box.append(choices);
    output.replaceChildren(box);
  }
  const format = new Intl.NumberFormat('zh-CN', {maximumFractionDigits: 2});
  const unitFormat = new Intl.NumberFormat('zh-CN', {maximumFractionDigits: 6});
  const amount = (n, suffix) => typeof n === 'number' && Number.isFinite(n) ? format.format(n) + ' ' + suffix : '暂无';
  const price = (n, suffix) => typeof n === 'number' && Number.isFinite(n) ? unitFormat.format(n) + ' ' + suffix : '暂无';
  const versions = {H0:'HS 1992', H1:'HS 1996', H2:'HS 2002', H3:'HS 2007',
    H4:'HS 2012', H5:'HS 2017', H6:'HS 2022'};
  function periodTitle(period) {
    if (!period) return '未取得统计期';
    return period.length === 6 ? period.slice(0,4) + ' 年 ' + Number(period.slice(4)) + ' 月' : period + ' 年';
  }
  const date = (value) => {
    const d = new Date(value);
    return value && !Number.isNaN(d.getTime()) ? d.toLocaleString('zh-CN', {hour12:false, timeZone:'Asia/Shanghai'}) : '';
  };
  function render() {
    if (!result) return;
    const data = result;
    const query = data.query;
    const label = countryName(query.reporter) + ' · ' +
      (query.flow === 'M' ? '自 ' + countryName(query.partner) + ' 进口' : '向 ' + countryName(query.partner) + ' 出口') +
      ' · ' + periodTitle(data.period);
    output.replaceChildren();
    const card = document.createElement('article');
    card.className = 'panel prose live-card';
    const title = document.createElement('h2');
    title.textContent = label;
    card.append(title);

    const hs = document.createElement('p');
    hs.className = 'note';
    hs.textContent = query.hs === 'TOTAL' ? '全部货物' : productName(query.hs) + ' · HS ' + query.hs;
    card.append(hs);
    if (data.status !== 'ok') {
      const descriptions = {
        'not-reported':'该国该期未申报。UN Comtrade 公开发布目录暂无该期数据。',
        'no-record':'该期已有申报，但此商品、伙伴和方向组合暂无记录。',
        'no-period':'UN Comtrade 发布目录没有返回该国此频率的统计期。',
        'empty-unverified':'接口没返回贸易记录，申报状态暂时无法确认。'
      };
      const message = document.createElement('p');
      message.textContent = descriptions[data.status] || '暂无数据。';
      card.append(message);
      if (data.detail) {
        const detail = document.createElement('p');
        detail.className = 'note';
        detail.textContent = data.detail;
        card.append(detail);
      }
    } else {
      const entered = fields.fx.valueAsNumber;
      const fx = entered > 0 && entered <= 1000 ? entered : null;
      for (const row of data.rows) {
        const section = document.createElement('div');
        section.className = 'live-figures';
        const unit = row.usd !== null && row.kg > 0 ? row.usd / row.kg : null;
        const title = document.createElement('h3');
        title.textContent = versions[row.version] || (row.version ? 'HS 版本 ' + row.version : 'HS 版本未注明');
        section.append(title);
        const metrics = [
          ['贸易金额',amount(row.usd,'美元')],
          ['折合人民币',fx && row.usd !== null ? amount(row.usd * fx,'元') : '暂无'],
          ['净重' + (row.estimated ? '（来源估算）' : ''),amount(row.kg,'千克')],
          ['统计单价',price(unit,'美元／千克')],
          ['折合人民币单价',fx && unit !== null ? price(unit * fx,'元／千克') : '暂无']
        ];
        const list = document.createElement('dl');
        for (const [term,value] of metrics) {
          const item = document.createElement('div');
          const dt = document.createElement('dt');
          dt.textContent = term;
          const dd = document.createElement('dd');
          dd.textContent = value;
          item.append(dt,dd);
          list.append(item);
        }
        section.append(list);
        card.append(section);
      }
      const comment = document.createElement('p');
      comment.className = 'note';
      comment.textContent = (fx ? '换算按输入值 1 美元 = ' + fx + ' 元，默认值仅供估算。' : '填写折算汇率后可查看人民币金额与单价。') +
        ' 统计单价用金额除以净重。净重缺失时单价留空。' +
        (data.truncated ? ' 接口达到预览条数上限。' : '');
      card.append(comment);
    }
    const source = document.createElement('p');
    source.className = 'note live-links';
    if (date(data.checkedAt)) source.append('接口读取 ' + date(data.checkedAt) + '（北京时间）');
    if (/^\d{4}-\d{2}-\d{2}/.test(data.releaseTime || '')) source.append('目录发布日 ' + data.releaseTime.slice(0,10));
    for (const [label, value] of [['UN Comtrade 原始接口',data.sourceUrl], ['申报发布目录',data.availabilityUrl]]) {
      if (typeof value !== 'string' || !value.startsWith('https://comtradeapi.un.org/public/v1/')) continue;
      const anchor = document.createElement('a');
      anchor.href = value;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      anchor.textContent = label;
      source.append(anchor);
    }
    if (data.status !== 'ok') {
      const anchor = document.createElement('a');
      anchor.href = '#rank';
      anchor.textContent = '回到快照';
      source.append(anchor);
    }
    card.append(source);
    output.append(card);
  }
  function endpoint() {
    const address = window.RADAR_LIVE_ENDPOINT;
    if (!address) return null;
    let url;
    try { url = new URL(address); }
    catch (_) { return null; }
    if (url.protocol !== 'https:' || url.pathname !== '/query' || url.search || url.hash || url.username || url.password) return null;
    return url;
  }

  async function run() {
    visited = true;
    lastStarted = Date.now();
    controller?.abort();
    if (!navigator.onLine) {
      fallback('当前离线。联网后可查新统计期。');
      return;
    }
    const url = endpoint();
    if (!url) {
      fallback('实时接口尚未配置。', '发布者部署中转并填入地址后即可查询。');
      return;
    }
    const hs = fields.hs.value.trim().toUpperCase();
    if (!/^(?:TOTAL|\d{2}|\d{4}|\d{6})$/.test(hs)) {
      if (/^\d{7,}$/.test(hs)) {
        fallback('你输入的是 ' + hs.length + ' 位编码，本页不会把它自动截断成六位。',
          '请先按品名选定对应的国际 HS 六位编码再查；直接截断可能把大类当成细分品种。');
      } else {
        fallback('请输入 2、4 或 6 位 HS，或输入 TOTAL 查询全部货物。', '各国更长的本国税号请先选定对应的国际六位编码。');
      }
      return;
    }
    const frequency = fields.freq.value;
    const period = fields.periodMode.value === 'latest' ? 'latest' :
      fields.year.value + (frequency === 'M' ? fields.month.value : '');
    url.search = new URLSearchParams({reporter: fields.reporter.value, partner: fields.partner.value,
      flow: fields.flow.value, hs, freq: frequency, period});
    const active = new AbortController();
    controller = active;
    let timedOut = false;
    const expiry = setTimeout(() => { timedOut = true; active.abort(); }, 22000);
    result = null;
    output.replaceChildren();
    const loader = document.createElement('p');
    loader.className = 'note';
    loader.textContent = '正在查询 UN Comtrade…';
    output.append(loader);
    try {
      const response = await fetch(url, {signal: active.signal, credentials:'omit', cache:'no-store'});
      const payload = await response.json();
      if (controller !== active || active.signal.aborted) return;
      if (!response.ok || payload.status === 'error') {
        fallback('实时查询暂时不可用。', payload.message || '请稍后再试。');
        return;
      }
      result = payload;
      render();
    } catch (_) {
      if (controller !== active || (active.signal.aborted && !timedOut)) return;
      fallback(timedOut ? '实时查询超时。' : '连接不到实时接口。', '可查看已保存的快照，稍后再试。');
    } finally {
      clearTimeout(expiry);
    }
  }

  function invalidate() {
    const hadWork = Boolean(controller) || result !== null && result !== undefined || output.childElementCount > 0;
    controller?.abort();
    controller = null;
    result = null;
    if (!visited || !hadWork) return;
    const note = document.createElement('p');
    note.className = 'note';
    note.textContent = '筛选条件已修改，旧结果已清空，请点「查询 UN Comtrade」重新查询。';
    output.replaceChildren(note);
  }
  for (const name of ['reporter','freq','periodMode']) {
    fields[name].addEventListener('change', () => { updateFields(); invalidate(); });
  }
  for (const name of ['flow','partner','year','month']) fields[name].addEventListener('change', invalidate);
  fields.hs.addEventListener('input', () => { highlight(); invalidate(); });
  fields.fx.addEventListener('input',render);
  form.addEventListener('submit', event => { event.preventDefault(); run(); });
  window.addEventListener('radar-page', event => {
    if (event.detail === 'live' && (!visited || latestNeedsRefresh())) run();
  });
  window.addEventListener('online', () => { if (location.hash === '#live') run(); });
  window.addEventListener('offline', () => {
    controller?.abort();
    if (location.hash === '#live') fallback('当前离线。联网后可查新统计期。');
    else visited = false;
  });
  function latestNeedsRefresh() {
    return fields.periodMode.value === 'latest' && Date.now() - lastStarted > 5 * 60 * 1000;
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && location.hash === '#live' && latestNeedsRefresh()) run();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted && location.hash === '#live' && fields.periodMode.value === 'latest') run();
  });
  updateFields();
  if (location.hash === '#live') run();
})();


