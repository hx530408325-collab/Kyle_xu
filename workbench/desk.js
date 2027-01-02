
'use strict';
window.Desk=(()=>{
const D=window.FTDData, Docs=window.FTDDocs;
const stages=['待开发','已联系','洽谈中','已合作','暂停跟进'], states=['新询盘','待确认','待报价','已报价','已成交','已关闭'], phases=['草稿','已发出','已接受','已拒绝','已转单'];
const $=s=>document.querySelector(s),today=D.todayStr, money=D.formatMoney;
let ui,root,db,ctx,esc=v=>String(v??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
function validate(b){
  if(![undefined,1,2].includes(b.schemaVersion))return '无法识别备份版本';
  for(const name of ['customers','companies','orders','products','inquiries','quotes','letters']){
    const a=b[name]; if(a===undefined&&b.schemaVersion!==2)continue;
    if(!Array.isArray(a)||a.some(r=>!r||typeof r.id!=='string'||!r.id)||new Set(a.map(r=>r.id)).size!==a.length)return name+' 数组缺失、编号无效或重复';
  }
  const nonempty=s=>typeof s==='string'&&!!s.trim();
  const validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().startsWith(s);
  for(const c of b.customers)if(!nonempty(c.companyName)||c.next&&!validDate(c.next))return '客户名称或跟进日期无效';
  for(const o of [...b.orders,...(b.quotes||[])]){
    if(typeof o.orderNo!=='string'||!Array.isArray(o.items)||o.items.some(i=>!i||![i.qty,i.unitPrice].every(v=>Number.isFinite(Number(v)))))return '订单或报价明细无效';
    if(!Object.hasOwn(D.CURRENCIES,o.currency)||!Number.isFinite(D.calcOrder(o).totalAmount))return '单据币种或金额无效';
  }
  for(const a of [...(b.inquiries||[]),...(b.quotes||[]),...(b.letters||[])])if(!b.customers.some(c=>c.id===a.buyerId))return '存在找不到客户的业务记录';
  for(const i of b.inquiries||[])if(!nonempty(i.product)||!(i.qty>0)||!Number.isFinite(i.qty)||!states.includes(i.stage)||!validDate(i.date)||i.next&&!validDate(i.next))return '询盘数据无效';
  for(const q of b.quotes||[])if(!phases.includes(q.phase)||!q.items.length||!validDate(q.validUntil)||!validDate(q.orderDate)||!b.companies.some(c=>c.id===q.sellerId)||q.inquiryId&&!b.inquiries.some(i=>i.id===q.inquiryId&&i.buyerId===q.buyerId))return '报价状态、有效期或关联数据无效';
  for(const l of b.letters||[])if(!nonempty(l.body)||!nonempty(l.subject))return '信件缺少主题或正文';
  for(const q of b.quotes||[]){
    if(!nonempty(q.orderNo)||!q.items.every(it=>nonempty(it.nameEn)&&it.qty>0&&it.unitPrice>0)||!(D.calcOrder(q).totalAmount>0)||q.validUntil<q.orderDate)return '报价产品、时间或金额有误';
  }
  if(new Set((b.quotes||[]).map(q=>q.orderNo)).size!==(b.quotes||[]).length)return '报价编号重复';
  return null;
}
const paths={
  home:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  'master-customers':'M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2 M12 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M16 4a4 4 0 0 1 0 7 M18 14q4 1 4 6',
  inquiries:'M3 4h18v13H10l-6 4v-4H3z M7 9h10 M7 13h6',
  quotes:'M5 2h10l4 4v16H5z M15 2v5h4 M8 10h7 M8 14h7 M8 18h4',
  letters:'M2 5h20v14H2z M2 6l10 8L22 6',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 7v5l4 2',
  globe:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M3 12h18 M12 3q-8 9 0 18 8-9 0-18',
  star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z'
};
const icon=k=>`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
const btn=(action,text,id='',cls='')=>`<button type="button" class="wb-btn ${cls}" data-act="${action}" data-id="${esc(id)}">${esc(text)}</button>`;
const find=(a,id)=>a.find(x=>x.id===id), buyer=id=>find(db.customers,id)?.companyName||'未选客户', market=c=>c.countryCn||c.country||'未填国家';
const opts=(values,v)=>values.map(x=>{const [id,t]=Array.isArray(x)?x:[x,x];return `<option value="${esc(id)}"${v===id?' selected':''}>${esc(t)}</option>`}).join('');
const customers=()=>db.customers.map(c=>[c.id,c.companyName]),currencies=Object.keys(D.CURRENCIES);
function field(name,label,v='',kind='text',extra=''){
  const attr=`name="${name}" id="wb-${name}" ${extra}`;
  const control=Array.isArray(kind)?`<select ${attr}>${opts(kind,v)}</select>`:kind==='area'?`<textarea ${attr}>${esc(v)}</textarea>`:`<input type="${kind}" ${attr} value="${esc(v)}" ${kind==='number'?'min="0" step="any"':''}>`;
  return `<label class="wf"><span>${label}</span>${control}</label>`;
}
function customerFields(c){
  return `<div class="wb-fields crm-extra"><label class="wf">跟进状态<select id="crm-stage">${opts(stages,c.stage)}</select></label><label class="wf">下次跟进<input id="crm-next" type="date" value="${esc(c.next)}"></label><label class="wb-mark"><input id="crm-star" type="checkbox" ${c.starred?'checked':''}> 重点客户</label><label class="wf">跟进记录<input id="crm-memo" value="${esc(c.memo)}" placeholder="沟通情况、下一步行动"></label></div>`;
}
function head(title,desc,actions=''){return `<div class="wb-heading"><div><h1>${title}</h1><p>${desc}</p></div><div class="wb-actions">${actions}</div></div>`}
const status=t=>`<span class="wb-pill ${['已成交','已合作','已接受','已转单','已报价'].includes(t)?'green':['待报价','待确认','洽谈中','即将到期'].includes(t)?'gold':['已关闭','已过期','已拒绝','已逾期'].includes(t)?'red':''}">${esc(t)}</span>`;
const empty=t=>`<div class="wb-empty">${t}</div>`;
const shell=(title,key,body,more='')=>`<section class="wb-card"><div class="wb-title">${icon(key)}${title}${more}</div>${body}</section>`;
const days=n=>{const d=new Date(today()+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const openI=i=>!['已成交','已关闭'].includes(i.stage);
const exp=q=>['草稿','已发出'].includes(q.phase)&&q.validUntil<today();
const qstage=q=>exp(q)?'已过期':q.phase;
const fullname=q=>q.items.map(i=>i.nameCn||i.nameEn).join('、');
const sum=q=>esc(q.currency)+' '+money(D.calcOrder(q).totalAmount);
function home(){
  const clients=db.customers.filter(c=>c.id!=='cust_sample_buyer'),stars=clients.filter(c=>c.starred);
  const inc=db.inquiries.filter(i=>i.buyerId!=='cust_sample_buyer'&&openI(i));
  const quotes=db.quotes.filter(q=>q.buyerId!=='cust_sample_buyer');
  const waiting=quotes.filter(q=>['草稿','已发出','已接受'].includes(q.phase));
  const todo=[];
  for(const c of clients)if(c.next&&c.stage!=='暂停跟进')todo.push([c.next,'跟进客户',c.companyName,c.memo||'更新沟通情况','customer',c.id]);
  for(const i of inc)if(i.stage!=='已报价'||i.next)todo.push([i.next||i.date,i.stage==='已报价'?'跟进询盘':i.stage,buyer(i.buyerId),i.product,'inquiry',i.id]);
  for(const q of waiting)todo.push([q.phase==='已发出'?q.validUntil:q.orderDate,exp(q)?'报价过期':q.phase==='已接受'?'确认转单':q.phase==='草稿'?'完善报价':'报价到期',buyer(q.buyerId),sum(q),'quote',q.id]);
  todo.sort((a,b)=>a[0].localeCompare(b[0]));
  const due=todo.filter(t=>t[0]<=today()).length;
  const countries=new Map();clients.forEach(c=>countries.set(market(c),(countries.get(market(c))||0)+1));
  const markets=[...countries].sort((a,b)=>b[1]-a[1]),colors=['#007e77','#4287de','#e5ac46','#8070cc','#84bdaf','#8c9aac'];
  let end=0;
  const stops=markets.map(([,n],i)=>{let start=end;end+=n/clients.length*100;return colors[i%6]+' '+start+'% '+end+'%'}).join(',');
  const tiles=[['master-customers','客户总数',clients.length,`重点客户 ${stars.length} 家`],['inquiries','在跟询盘',inc.length,`待报价 ${inc.filter(i=>i.stage==='待报价').length} 条`],['quotes','待处理报价',waiting.length,`已发出 ${waiting.filter(q=>qstage(q)==='已发出').length} 份`],['clock','今日需处理',due,`含逾期 ${todo.filter(t=>t[0]<today()).length} 项`]];
  const start=clients.length?'':shell('从这里开始','quotes',[
    ['import','从 v1 导入备份','在旧版导出 JSON，再导入这里。恢复会替换本页数据。'],
    ['customer','新增第一位客户','录入联系方式，标记重点并安排跟进。'],
    ['goto','浏览原有单据','用 SAMPLE 订单查看 24 张单据的版式。']
  ].map(([key,label,detail],i)=>'<button class="wb-task" data-act="'+key+'" data-id="docs"><span class="wb-avatar">0'+(i+1)+'</span><span class="wb-mainline">'+label+'<small>'+detail+'</small></span><span class="wb-arrow">›</span></button>').join(''));
  const tasks=todo.map(([date,type,who,desc,action,id])=>`<button class="wb-task" data-act="${action}" data-id="${esc(id)}"><span class="wb-date ${date<today()?'late':''}">${date===today()?'今天':esc(date.slice(5))}</span>${status(type)}<span class="wb-mainline">${esc(who)}<small>${esc(desc)}</small></span><span class="wb-arrow">›</span></button>`).join('');
  const distribution=`<div class="wb-dist"><div class="wb-ring" style="background:${stops?'conic-gradient('+stops+')':'#e5edf1'}"><span><strong>${markets.length}</strong>个市场</span></div><div class="wb-legend">${markets.map(([m,n],i)=>`<div><i style="background:${colors[i%6]}"></i>${esc(m)}<b>${n} 家</b></div>`).join('')||'录入客户后自动统计'}</div></div>`;
  const starred=stars.map(c=>`<button class="wb-task" data-act="customer" data-id="${esc(c.id)}"><b class="wb-avatar">${esc(c.companyName[0])}</b><span class="wb-mainline">${esc(c.companyName)}<small>${esc(market(c))} · ${esc(c.contact||'未填联系人')}</small></span>${status(c.stage||stages[0])}</button>`).join('');
  root.innerHTML=head('工作台首页',new Date().toLocaleDateString('zh-CN',{year:'numeric',month:'long',day:'numeric',weekday:'long'})+'　·　统计不含原系统 SAMPLE 客户',btn('customer','＋ 新增客户')+btn('inquiry','＋ 登记询盘','','primary'))+
  `<div class="wb-tiles">${tiles.map(([k,l,n,t])=>`<button data-act="goto" data-id="${k}" class="wb-card wb-tile"><span class="wb-symbol">${icon(k)}</span>${l}<b>${n}</b><small>${t}</small></button>`).join('')}</div>
  <div class="wb-columns"><div>${start}${shell('跟进待办','clock',`<div id="wb-tasks" class="wb-scroll">${tasks||empty('暂无待办。先新增客户，设置跟进日期，或登记第一条询盘。')}</div>`,btn('due','仅看今天及逾期'))}</div><div>${shell('市场分布','globe',distribution)}${shell('重点客户','star',`<div class="wb-stars">${starred||empty('在客户管理里点星标，将常联系的客户放到这里。')}</div>`,btn('goto','全部客户 ›','master-customers'))}</div></div>`;
  root.querySelectorAll('#wb-tasks button').forEach((b,i)=>b.dataset.when=todo[i][0]);
}
function screen(title,desc,action,add,headers,rows,filters,extra=''){
  root.innerHTML=head(title,desc,btn(action,'＋ '+add,'','primary'))+
  `<section class="wb-card"><div class="wb-tools"><input type="search" id="wb-search" placeholder="${action==='customer'?'搜索客户、联系人、国家或电话':action==='inquiry'?'搜索客户、产品、规格或目的港':'搜索报价编号、客户、产品或地点'}"><select id="wb-filter">${opts(['全部状态',...filters])}</select>${extra}<span id="wb-count"></span></div><div class="wb-wrap"><table class="wb-table"><thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody></tbody></table></div><div id="wb-none" class="wb-empty" hidden>暂无匹配记录，请调整筛选或${add}。</div></section>`;
  function update(){
    const q=$('#wb-search').value.trim().toLowerCase(),stage=$('#wb-filter').value;
    const hits=rows.filter(r=>r.text.toLowerCase().includes(q)&&(stage==='全部状态'||r.stage===stage)&&(!$('#wb-starOnly')?.checked||r.star)&&(!$('#wb-market')?.value||r.country===$('#wb-market').value));
    $('.wb-table tbody').innerHTML=hits.map(r=>'<tr>'+r.cells.map(v=>`<td>${v}</td>`).join('')+'</tr>').join('');
    $('#wb-count').textContent='共 '+hits.length+' 条';$('#wb-none').hidden=!!hits.length;
  }
  $('.wb-tools').oninput=update;update();
}
const pair=(a,b)=>`<b>${esc(a)}</b><small>${esc(b||'—')}</small>`;
function customerList(){
  const countries=[...new Set(db.customers.map(market))];
  screen('客户管理','与原单据系统共用买家、收货人和通知人资料。','customer','新增客户',['客户 / 市场','联系人','状态','下次跟进 / 记录','操作'],db.customers.map(c=>{
    const stage=c.stage||stages[0];
    return {stage,star:c.starred,country:market(c),text:[c.companyName,c.country,c.countryCn,c.contact,c.email,c.tel,c.memo].join(' '),cells:[
    `<div class="wb-flex">${btn('star',c.starred?'★':'☆',c.id,'star')}<div>${pair(c.companyName,market(c))}</div></div>`,pair(c.contact||'未填写',c.email||c.tel),status(stage),pair(c.next||'未安排',c.memo),btn('customer','编辑',c.id)+btn('newFor','登记询盘',c.id)+btn('mail','写信',c.id)+btn('delClient','删除',c.id,'quiet')]};
  }),stages,`<select id="wb-market">${opts([['','全部市场'],...countries])}</select><label><input type="checkbox" id="wb-starOnly"> 仅重点</label>`);
}
function inquiryList(){
  screen('询盘管理','跟进客户需求，确认产品、数量、目的港和目标单价。','inquiry','登记询盘',['客户 / 收到日期','产品 / 规格','数量 / 目的港','目标单价','状态 / 下次跟进','操作'],db.inquiries.map(i=>({
    stage:i.stage,text:[buyer(i.buyerId),i.product,i.spec,i.port,i.memo].join(' '),cells:[pair(buyer(i.buyerId),i.date),pair(i.product,i.spec),pair(i.qty+' '+i.unit,i.port||'目的港待确认'),i.target===''?'待确认':esc(i.currency+' '+i.target),status(i.stage)+`<small>${esc(i.next||'—')}</small>`,btn('inquiry','编辑',i.id)+btn('offer','做报价',i.id)+btn('ask','写信',i.id)+btn('delI','删除',i.id,'quiet')]})),states);
}
function quoteList(){
  screen('报价管理','使用原订单公式核价。草稿不计入订单，客户接受后可转单。','quote','新建报价',['报价编号 / 客户','产品 / 贸易条件','报价总额','有效期至','状态','操作'],db.quotes.map(q=>({
    stage:qstage(q),text:[q.orderNo,buyer(q.buyerId),fullname(q),q.incotermPlace].join(' '),cells:[pair(q.orderNo,buyer(q.buyerId)),pair(fullname(q),q.incoterm+' '+q.incotermPlace),`<b>${sum(q)}</b>`,esc(q.validUntil),status(qstage(q)),btn('preview','报价单',q.id)+(q.phase==='已转单'?btn('order','看订单',q.orderId):btn('quote','编辑',q.id)+(q.phase==='已接受'?btn('convert','转订单',q.id):''))+btn('copyQ','复制',q.id)+(q.phase==='草稿'?btn('delQ','删除',q.id,'quiet'):'')]})),[...phases,'已过期']);
}

function replace(list,item){
  const index=list.findIndex(x=>x.id===item.id);
  if(index<0)list.unshift(item);else list[index]=item;
}
function done(msg){ui.persist();ui.closeModal();ui.render();ui.showToast(msg,'ok')}
const warn=m=>ui.showToast(m,'warn');
function modal(title,fields,submit,save){
  ui.openModal(title,`<form id="wb-form">${fields}</form>`,`<button type="button" id="wb-cancel" class="btn btn-default">取消</button><button class="btn btn-primary" type="submit" form="wb-form">${submit}</button>`);
  $('#wb-cancel').onclick=ui.closeModal;
  const f=$('#wb-form');
  f.onsubmit=e=>{e.preventDefault();const v=Object.fromEntries(new FormData(f));for(const k of Object.keys(v))v[k]=v[k].trim();save(v)};
  return f;
}
function inquiry(existing,customerId){
  if(!db.customers.length)return warn('请先新增客户');
  const i=existing||{id:D.uid('inq'),buyerId:customerId,date:today(),unit:'PCS',stage:states[0],currency:'USD'};
  const linked=db.quotes.some(q=>q.inquiryId===i.id);
  const f=modal(existing?'编辑询盘':'登记询盘',`<div class="wb-fields">
    ${field('buyerId','客户 *',i.buyerId,[['','请选择客户'],...customers()],'required')}
    ${field('date','收到日期 *',i.date,'date','required')}
    ${field('product','产品名称 *',i.product,'text','required')}${field('spec','规格型号',i.spec)}
    ${field('qty','数量 *',i.qty,'number','required')}${field('unit','单位 *',i.unit,'text','required')}
    ${field('port','目的港 / 交货地',i.port,'text','placeholder="待确认可留空"')}${field('target','目标单价',i.target,'number','placeholder="待确认可留空"')}
    ${field('currency','币种',i.currency,currencies)}${field('stage','跟进状态',i.stage,states)}
    ${field('next','下次跟进',i.next,'date')}${field('memo','备注',i.memo)}</div>`,'保存询盘',v=>{
    if(!v.product||!v.unit||!(Number(v.qty)>0)||!Number.isFinite(Number(v.qty)))return warn('请填写产品、单位和大于零的数量');
    replace(db.inquiries,{...i,...v,qty:Number(v.qty)});done('询盘已保存');
  });
  if(linked)f.elements.buyerId.disabled=true;
}
function nextCode(prefix,list){
  let n=list.length+1,code;
  do{code=prefix+today().replaceAll('-','')+'-'+String(n++).padStart(3,'0')}while(list.some(x=>x.orderNo===code));
  return code;
}
function quote(existing,i,duplicate=false){
  if(!db.customers.length)return warn('请先新增客户');
  const sellers=db.companies.filter(c=>c.role==='seller');
  if(!sellers.length)return warn('请先在公司资料里录入卖方');
  const q=existing?D.clone(existing):D.createBlankOrder(db);
  if(!existing||duplicate){
    Object.assign(q,{id:D.uid('qt'),orderNo:nextCode('Q',db.quotes),orderDate:today(),phase:'草稿',validUntil:days(14),orderId:'',docNos:{}});
  }
  if(!existing){
    Object.assign(q,{buyerId:i?.buyerId||'',sellerId:sellers.find(c=>!c.id.startsWith('comp_sample'))?.id||'',exchangeRate:'',inquiryId:i?.id||'',portOfDischarge:i?.port||'',currency:i?.currency||'USD',agentId:'',factoryId:''});
    Object.assign(q.items[0],{nameCn:i?.product||'',spec:i?.spec||'',qty:i?.qty||'',unit:i?.unit||'PCS',unitPrice:''});
  }
  if(q.phase==='已转单')return preview(q);
  const ref=find(db.inquiries,q.inquiryId);
  const fields=`${ref?`<div class="wb-tip">来自询盘　${esc(ref.product)} · ${esc(ref.qty)} ${esc(ref.unit)}　目标单价 ${ref.target===''?'待确认':esc(ref.currency+' '+ref.target)}，请自行核价。</div>`:''}
    <div class="wb-fields four">${field('orderNo','报价编号 *',q.orderNo,'text','required')}${field('buyerId','买家 *',q.buyerId,[['','选择客户'],...customers()],'required')}
    ${field('sellerId','卖方 *',q.sellerId,[['','选择卖方'],...sellers.map(c=>[c.id,c.nameEn||c.nameCn])],'required')}${field('phase','报价状态',q.phase,phases.slice(0,-1))}
    ${field('orderDate','报价日期',q.orderDate,'date','required')}${field('validUntil','有效期至',q.validUntil,'date','required')}${field('currency','币种',q.currency,currencies)}${field('exchangeRate','参考汇率（手填）',q.exchangeRate,'number')}
    ${field('incoterm','贸易术语',q.incoterm,D.INCOTERMS.map(x=>x.code))}${field('incotermPlace','指定地点 *',q.incotermPlace,'text','required')}${field('portOfDischarge','目的港',q.portOfDischarge)}${field('shipmentDate','预计装运',q.shipmentDate,'date')}</div>
    <div class="wb-qtop"><strong>商品明细</strong><select id="wb-library">${opts([['','从原产品库添加…'],...db.products.map(p=>[p.id,p.nameCn||p.nameEn])])}</select>${btn('add','＋ 添加行')}</div><div id="wb-items"></div>
    <div class="wb-fields four">${field('discountType','折扣方式',q.discountType,[['amount','固定金额'],['percent','百分比 %']])}${field('discountValue','折扣',q.discountValue,'number')}${field('freight','另计运费',q.freight,'number')}${field('insurance','另计保险',q.insurance,'number')}${field('otherCharges','其他费用',q.otherCharges,'number')}${field('depositPercent','T/T 定金 %',q.depositPercent,'number','max="100" required')}${field('packageTypeCn','包装种类',q.packageTypeCn,'text','required')}${field('paymentNotes','付款备注',q.paymentNotes)}</div>
    <div class="wb-total" id="wb-total"></div>`;
  const f=modal(existing&&!duplicate?'编辑报价':'新建报价',fields,'保存报价',v=>{
    read();
    if(!v.orderNo||!v.incotermPlace||!v.packageTypeCn||db.quotes.some(o=>o.id!==q.id&&o.orderNo===q.orderNo))return warn('请检查编号是否重复、地点和包装是否完整');
    if(q.validUntil<q.orderDate)return warn('有效期不能早于报价日期');
    if(q.items.some(it=>!it.nameEn||!it.unit||!(it.qty>0)||!(it.unitPrice>0)))return warn('请填写英文品名、单位、正数数量及单价');
    const calc=D.calcOrder(q);
    if(calc.discountAmount>calc.subtotal||!(calc.totalAmount>0)||!Number.isFinite(calc.totalAmount))return warn('折扣不能超过货值，请检查金额');
    if((q.phase==='已发出'||q.phase==='已接受')&&q.validUntil<today())return warn('有效期已过，请先更新报价');
    if(q.shipmentDate&&q.shipmentDate<q.orderDate)return warn('装运日期不能早于报价日期');
    if(D.runConsistencyCheck(q,db).errors.some(x=>x.category.includes('佣金外泄')))return warn('面向买家的内容含佣金敏感信息，请清理后保存');
    q.docNos={QT:q.orderNo};q.isSample=q.buyerId==='cust_sample_buyer'||q.sellerId==='comp_sample_seller';
    replace(db.quotes,q);
    if(ref&&openI(ref)&&['已发出','已接受'].includes(q.phase))ref.stage='已报价';
    done('报价已保存，可预览或打印报价单');
  });
  f.closest('.modal-card').classList.add('wb-large');
  if(ref)f.elements.buyerId.disabled=true;
  function read(){
    for(const [k,v] of new FormData(f)){
      if(k.startsWith('line_')){const [,index,key]=k.split('_');q.items[index][key]=f.elements[k].type==='number'?Number(v):v.trim()}
      else q[k]=f.elements[k].type==='number'&&v!==''?Number(v):v.trim();
    }
    q.balanceTerms=D.round2(100-q.depositPercent)+'% balance before shipment';
    q.freightTerm=D.INCOTERMS.find(x=>x.code===q.incoterm)?.defaultFreight||'';
    const c=D.calcOrder(q);
    $('#wb-total').innerHTML=`货值 ${money(c.subtotal)}　− 折扣 ${money(c.discountAmount)}　＋ 附加费 ${money(c.freight+c.insurance+c.otherCharges)} <b>合计 ${sum(q)}</b>`;
  }
  function lines(){
    $('#wb-items').innerHTML=q.items.map((it,n)=>{
      const line=(key,title,type='text',req='')=>field('line_'+n+'_'+key,title,it[key],type,req);
      return `<div class="wb-item">${line('nameEn','英文品名 *','text','required')}${line('nameCn','中文名')}${line('spec','规格')}${line('qty','数量 *','number','required')}${line('unit','单位 *','text','required')}${line('unitPrice','单价 *','number','required')}<button type="button" data-remove="${n}" title="移除商品">×</button></div>`;
    }).join('');read();
  }
  f.oninput=read;
  f.onclick=e=>{
    if(e.target.dataset.act==='add'){read();q.items.push(D.createBlankOrder(db).items[0]);lines()}
    if(e.target.dataset.remove!==undefined&&q.items.length>1){read();q.items.splice(+e.target.dataset.remove,1);lines()}
  };
  $('#wb-library').onchange=e=>{
    const p=find(db.products,e.target.value);if(!p)return;
    read();const item={...D.createBlankOrder(db).items[0],...p,productId:p.id,unitPrice:p.defaultPrice,qty:1};delete item.id;
    if(q.items.length===1&&!q.items[0].nameCn&&!q.items[0].nameEn&&!q.items[0].qty)q.items=[];q.items.push(item);e.target.value='';lines();
  };
  lines();
}
function preview(q){
  if(D.runConsistencyCheck(q,db).errors.some(x=>x.category.includes('佣金外泄')))return warn('请先清除报价中的佣金敏感信息');
  const note=q.items.some(i=>!i.cartons)?'包装数据未齐，出单前请核实。':'';
  root.innerHTML=`<div class="no-print">${head('报价单预览',esc(q.orderNo)+'　'+status(qstage(q))+'　'+note,btn('goto','返回报价列表','quotes')+btn('print','打印 / 保存 PDF','','primary'))}</div><div class="doc-preview-stage">${Docs.renderDocument('QT',q,db)}</div>`;
  root.scrollTop=0;
}
function convert(q){
  if(q.phase!=='已接受'||q.orderId)return warn('请先标记为已接受，已转单的报价不能重复转换');
  ui.confirmDialog('确认转为订单',`按 ${q.orderNo} 的商品和金额新建订单？\n${buyer(q.buyerId)} · ${sum(q)}。原报价保留。`,'确认转单',false,()=>{
    const o=D.clone(q);
    Object.assign(o,{id:D.uid('ord'),orderNo:nextCode('ORD',db.orders),orderDate:today(),status:'已报价',sourceQuoteId:q.id});
    delete o.phase;delete o.orderId;
    db.orders.unshift(o);q.orderId=o.id;q.phase='已转单';
    const i=find(db.inquiries,q.inquiryId);if(i)i.stage='已成交';
    ui.persist();ui.navigate('editor',{orderId:o.id,editorTab:'basic'});ui.showToast('订单已建立，请复核汇率、包装和交易方','ok');
  });
}


const lang=['英语','简体中文','俄语'];
const scenes=['首次开发','回复询盘','报价跟进','重新联系'];
const templates=[
  [['A question about','I’m reaching out to learn about your sourcing plans for','Could you share the specifications and quantity you are looking for?'],
   ['Your inquiry about','Thank you for your inquiry about','Could you confirm your preferred packaging and delivery schedule so we can prepare a more accurate offer?'],
   ['Following up on','I wanted to follow up on our quotation for','Do the specifications and delivery terms match your requirements? I would be happy to discuss any changes.'],
   ['A quick update on','It has been a while since we last discussed','Are you planning another purchase this quarter?']],
  [['采购需求沟通','想了解贵司近期是否有采购需求，产品为','方便告知所需规格与预计采购数量吗？'],
   ['回复询盘','感谢您咨询以下产品','请确认包装要求和期望交期，方便我们提供准确报价。'],
   ['报价跟进','想和您确认上次的报价，涉及产品为','规格和交货条件是否符合您的需求？如需调整，欢迎告诉我。'],
   ['近期采购计划','上次我们沟通过以下产品','请问贵司本季度有新的采购计划吗？']],
  [['Вопрос о закупках','Хотелось бы уточнить ваши планы по закупке следующей продукции','Подскажите, пожалуйста, какие характеристики и объём закупки вас интересуют?'],
   ['Ответ на запрос','Благодарим за запрос на следующую продукцию','Уточните, пожалуйста, требования к упаковке и желаемые сроки поставки.'],
   ['Обсуждение предложения','Возвращаюсь к нашему предложению по следующей продукции','Подходят ли вам характеристики и условия поставки? Будем рады обсудить изменения.'],
   ['Планы закупок','Ранее мы обсуждали следующую продукцию','Планируете ли вы новую закупку в этом квартале?']]
];
function letters(cId,inquiry,l){
  const cid=l?.buyerId||cId||db.customers.find(c=>c.id!=='cust_sample_buyer')?.id||db.customers[0]?.id;
  const a=l||{buyerId:cid,scene:inquiry?scenes[1]:scenes[0],lang:lang[0],product:inquiry?.product||'',signature:db.companies.find(c=>c.role==='seller'&&!c.id.includes('sample'))?.nameEn||''};
  root.innerHTML=head('开发信助手','离线模板生成，资料只保存在本机。生成后可逐句修改，不会自动发送。',btn('fresh','新建草稿'))+
  `<div class="wb-compose"><section class="wb-card">${'<div class="wb-title">'+icon('master-customers')+'写信信息</div>'}
  <form id="wb-mail">${field('buyerId','收件客户 *',a.buyerId,[['','选择客户'],...customers()],'required')}
  <div class="wb-fields">${field('lang','信件语言',a.lang,lang)}${field('scene','沟通场景',a.scene,scenes)}</div>
  ${field('product','产品 *',a.product,'text','required placeholder="请用目标语言填写，如 Hand tools"')}
  ${field('pitch','核心卖点',a.pitch,'area','placeholder="用目标语言写一句真实卖点，如可提供的规格、交期"')}
  ${field('signature','发件人 / 公司 *',a.signature,'text','required')}
  <small>自填内容按原文保留，不会联网翻译。</small><button class="wb-btn primary" type="submit">生成邮件草稿</button></form></section>
  <section class="wb-card"><div class="wb-title">${icon('letters')}邮件草稿${btn('saveMail','保存草稿','','primary')}</div>
  <div class="wb-draft"><div id="wb-to"></div>${field('subject','邮件主题',a.subject)}${field('body','正文',a.body,'area','placeholder="选择客户并填写产品和卖点，点击生成邮件草稿。"')}
  <div class="wb-actions">${btn('copyMail','复制主题和正文')}${btn('copyBody','复制正文')}</div></div></section></div>
  <section class="wb-card"><div class="wb-title">本地草稿 · ${db.letters.length}</div>${db.letters.map(r=>`<div class="wb-saved">${pair(r.subject,buyer(r.buyerId)+' · '+r.lang+' · '+r.date)}${btn('resume','打开',r.id)}${btn('delMail','删除',r.id,'quiet')}</div>`).join('')||empty('保存后可在这里继续编辑。')}</section>`;
  const form=$('#wb-mail'),body=$('#wb-body'),subject=$('#wb-subject');
  const to=()=>find(db.customers,form.elements.buyerId.value);
  const change=()=>$('#wb-to').textContent='收件人　'+(to()?.email||'尚未填写邮箱');
  let recipient=form.elements.buyerId.value;
  form.elements.buyerId.onchange=()=>{
    const current=form.elements.buyerId.value;
    const switchTo=()=>{recipient=current;form.elements.buyerId.value=current;change();body.value='';subject.value='';l=null};
    if(body.value||subject.value){
      form.elements.buyerId.value=recipient;
      ui.confirmDialog('更换客户','切换后清空本页主题与正文，已保存的草稿保留。','更换客户',false,switchTo);
    }else switchTo();
  };change();
  let dirty=false;
  body.oninput=subject.oninput=()=>dirty=true;
  const values=()=>Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));
  form.onsubmit=e=>{
    e.preventDefault();
    const v=values(),i=lang.indexOf(v.lang),who=to()?.contact||'';
    if(!v.product||!v.signature)return warn('请填写产品与发件人');
    const generate=()=>{
      const [title,start,end]=templates[i][scenes.indexOf(v.scene)];
      const hello=[who?'Dear '+who+',':'Hello,',who+'您好！',who?'Здравствуйте, '+who+'!':'Здравствуйте!'][i];
      subject.value=title+(i===1?'：':': ')+v.product;
      body.value=[hello,start+[' ','：',': '][i]+v.product+(i===1?'。':'.'),v.pitch,end,['Best regards,','祝好！','С уважением,'][i]+'\n'+v.signature].filter(Boolean).join('\n\n');
      dirty=false;
    };
    if(dirty||body.value)ui.confirmDialog('重新生成','重新生成将覆盖当前编辑区的主题和正文，已保存的草稿不会被修改。','重新生成',false,generate);else generate();
  };
  ctx={save(){
    const v=values();if(!form.reportValidity()||!v.product||!v.signature||!subject.value.trim()||!body.value.trim())return warn('请先完善邮件主题和正文');
    const item={...v,id:l?.id||D.uid('letter'),date:today(),subject:subject.value.trim(),body:body.value.trim()};
    replace(db.letters,item);ui.persist();letters(null,null,item);ui.showToast('已保存到本地草稿','ok');
  }};
}
function remove(list,record){
  ui.confirmDialog('删除记录','确认删除这条记录？删除前建议先导出备份。','确认删除',true,()=>{list.splice(list.indexOf(record),1);done('已删除')});
}
async function act(b){
  const {act:k,id}=b.dataset,c=find(db.customers,id),i=find(db.inquiries,id),q=find(db.quotes,id),l=find(db.letters,id);
  switch(k){
    case 'import':$('#btn-import-backup').click();break;
    case 'goto':if(id==='clock'){$('#wb-tasks').scrollIntoView({block:'nearest'});if(!$('#wb-tasks').dataset.due)root.querySelector('[data-act="due"]').click()}else ui.navigate(id);break;
    case 'due':{
      const box=$('#wb-tasks'),only=!box.dataset.due;
      box.dataset.due=only?'1':'';b.textContent=only?'查看全部':'仅看今天及逾期';
      box.querySelectorAll('button').forEach(el=>el.hidden=only&&el.dataset.when>today());
      box.querySelector('.wb-today-empty')?.remove();
      if(only&&box.querySelector('button')&&!box.querySelector('button:not([hidden])'))box.insertAdjacentHTML('beforeend','<div class="wb-empty wb-today-empty">今天没有到期事项。</div>');
      break;
    }
    case 'customer':ui.openCustomerModal(c);break;
    case 'star':c.starred=!c.starred;ui.persist();$('.wb-tools').oninput();break;
    case 'delClient':if([db.orders,db.inquiries,db.quotes,db.letters].some(a=>a.some(r=>r.buyerId===id)))return warn('该客户仍有关联记录，不能删除');remove(db.customers,c);break;
    case 'newFor':inquiry(null,id);break;
    case 'inquiry':inquiry(i);break;
    case 'delI':if(db.quotes.some(r=>r.inquiryId===id))return warn('已有报价关联这条询盘');remove(db.inquiries,i);break;
    case 'offer':quote(null,i);break;
    case 'quote':quote(q);break;
    case 'preview':preview(q);break;
    case 'print':window.print();break;
    case 'copyQ':quote(q,null,true);break;
    case 'convert':convert(q);break;
    case 'order':if(find(db.orders,id))ui.navigate('editor',{orderId:id});else warn('关联订单已删除，原报价仍保留');break;
    case 'delQ':remove(db.quotes,q);break;
    case 'mail':case 'ask':ui.navigate('letters');letters(c?.id||i?.buyerId,i);break;
    case 'fresh':letters();break;
    case 'resume':letters(null,null,l);root.scrollTop=0;break;
    case 'delMail':remove(db.letters,l);break;
    case 'saveMail':ctx.save();break;
    case 'copyBody':case 'copyMail':{
      const txt=$('#wb-body').value;if(!txt.trim())return warn('请先填写正文');
      try{await navigator.clipboard.writeText((k==='copyMail'?$('#wb-subject').value+'\n\n':'')+txt);ui.showToast('已复制','ok')}
      catch{$('#wb-body').select();warn('浏览器未允许自动复制，已选中正文，请按 Ctrl+C')}
    }
  }
}
function render(container,api){
  root=container;ui=api;db=ui.state.db;
  document.querySelectorAll('.desk-icon').forEach(n=>n.innerHTML=icon(n.parentElement.dataset.view));
  root.onclick=e=>{const button=e.target.closest('button[data-act]');if(button&&document.body.classList.contains('sales-page'))act(button)};
  ({home,'master-customers':customerList,inquiries:inquiryList,quotes:quoteList,letters})[ui.state.view]();
}
return {validate,customerFields,render};

})();
