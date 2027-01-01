/* 外贸 SOHO 刷题宝典 v1 - 14 章定义、64 个外贸术语与 14 章口诀答题技巧（纯本地离线） */
(function () {
  'use strict';

  const CHAPTERS = [
    { id: 1,  code: '第1章', name: '定位与选品选市场', short: '选品市场' },
    { id: 2,  code: '第2章', name: '主体与资质合规', short: '主体资质' },
    { id: 3,  code: '第3章', name: '找工厂与采购谈判', short: '找厂采购' },
    { id: 4,  code: '第4章', name: '找买家与询盘验真', short: '买家验真' },
    { id: 5,  code: '第5章', name: '报价与利润测算', short: '报价测算' },
    { id: 6,  code: '第6章', name: '谈判与样品封样', short: '样品谈判' },
    { id: 7,  code: '第7章', name: 'PI 与双合同签约', short: 'PI与合同' },
    { id: 8,  code: '第8章', name: '收定金与付工厂款', short: '定金资金' },
    { id: 9,  code: '第9章', name: '生产跟单与 QC 验货', short: '生产验货' },
    { id: 10, code: '第10章', name: '订舱与集装箱装柜', short: '订舱装柜' },
    { id: 11, code: '第11章', name: '报关、报检与原产地证', short: '报关产证' },
    { id: 12, code: '第12章', name: '出运与海运提单', short: '出运提单' },
    { id: 13, code: '第13章', name: '交单审单与收付尾款', short: '交单收款' },
    { id: 14, code: '第14章', name: '退税、售后与复购复盘', short: '退税复购' }
  ];

  // 64 个实用外贸 SOHO 术语（四要素：中文名、英文全称、大白话、实操要点/坑）
  const GLOSSARY = {
    soho: { cn: '外贸 SOHO', en: 'Small Office, Home Office', cat: '主体经营', plain: '自主采购、自主销售给海外买家、自负盈亏赚差价和出口退税的小微外贸创业者。', pitfall: '风险全在自己身上！新手务必小货闭环起步、先拿买家意向和定金再采购、绝不盲目囤货。' },
    import_export_right: { cn: '进出口权', en: 'Import & Export Qualification', cat: '主体经营', plain: '公司完成海关备案、外汇登记和电子口岸入网后，合法自主报关和收付外汇的资格。', pitfall: '没有进出口权就签正规代理出口，绝不可触碰违法买单出口。' },
    self_export: { cn: '自营出口', en: 'Self-operated Export', cat: '主体经营', plain: '用自己注册的有限公司（一般纳税人+进出口权）独立签约、报关、收汇与申请退税。', pitfall: '自主可控且长期省代理费，但必须配齐合规财务做账与四流一致单证管理。' },
    export_agency: { cn: '代理出口', en: 'Export Agency Service', cat: '主体经营', plain: '起步期委托有资质的正规外贸公司代办出口报关、收汇、付工厂款和退税操作。', pitfall: '签书面协议明确代理费与结算时间，核查代理商工商信誉防挪用货款。' },
    fx_receipt: { cn: '收汇', en: 'Foreign Exchange Receipt', cat: '资金收付', plain: '海外买家通过银行跨境汇款将外币货款打入公司对公外币账户的过程。', pitfall: '严禁个人银行卡或地下钱庄私收贸易货款，易引发冻卡与无法退税。' },
    fx_settlement: { cn: '结汇', en: 'Foreign Exchange Settlement', cat: '资金收付', plain: '将对公外币户里的美元等外币按银行当日牌价合规兑换成人民币的操作。', pitfall: '按资金计划及时结汇锁定利润，不要听消息赌汇率暴涨。' },
    tax_rebate: { cn: '出口退税', en: 'Export Tax Rebate', cat: '财税合规', plain: '国家将出口商品在国内采购环节已缴增值税按规定退还给出口企业。', pitfall: '公式：含税采购额 ÷ (1+增值税率) × 退税率；具体税率以官方最新公布为准。' },
    rebate_rate: { cn: '退税率', en: 'Export Tax Rebate Rate', cat: '财税合规', plain: '国家针对不同 HS 编码商品核定的出口退税比例（具体以官方最新税则为准）。', pitfall: '报价前必须查清目标 HS 编码最新退税率，防止把零退税品算错利润。' },
    vat_invoice: { cn: '增值税专用发票', en: 'VAT Special Invoice', cat: '财税合规', plain: '国内工厂通过税务系统向出口公司开具的含税正规发票，是申报出口退税的核心凭据。', pitfall: '发票品名、型号、数量与计量单位必须与出口报关单完全一致。' },
    tax_price: { cn: '含税价 / 不含税价', en: 'Tax-inclusive / Tax-exclusive Price', cat: '成本利润', plain: '含税价含工厂开具的增值税专票（可退税）；不含税价不开票且难以合规退税。', pitfall: '正规出口享退税时，含税价扣完退税往往比不含税裸价更便宜且合法。' },
    gross_profit: { cn: '毛利', en: 'Gross Profit', cat: '成本利润', plain: '外销实收（RMB）加出口退税，减去含税采购及直接物流报关费用后的订单盈利。', pitfall: '算毛利必须扣全拖车、港杂、报关及汇兑差，不能只用售价减出厂价。' },
    net_profit: { cn: '净利', en: 'Net Profit', cat: '成本利润', plain: '毛利再扣除样品、验货差旅、银行扣费、售后维修与税费后真正落袋的纯赚。', pitfall: '复盘切忌把毛利当净利花掉，留足流动本金滚存复购单。' },
    gross_margin: { cn: '毛利率', en: 'Gross Profit Margin', cat: '成本利润', plain: '毛利占外销销售收入的百分比（毛利 ÷ 销售收入 × 100%）。', pitfall: '新手 SOHO 建议守住 15%–25% 安全毛利率，低于 10% 抗风险能力极弱。' },
    receivable: { cn: '应收款', en: 'Accounts Receivable (A/R)', cat: '资金收付', plain: '已签合同或已发货但海外买家尚未付清的货款（如 70% 尾款）。', pitfall: '真钱进银行流水前只是账面数字，控住提单货权才能安全收回。' },
    payable: { cn: '应付款', en: 'Accounts Payable (A/P)', cat: '资金收付', plain: '已签国内采购合同但尚未结清给工厂的尾款。', pitfall: '按约定账期准时公对公付清应付款，是拿专票和赢得工厂长期账期的基石。' },
    payment_term: { cn: '工厂账期', en: 'Supplier Credit Period', cat: '资金收付', plain: '工厂允许你在验货或出货后延迟若干天结清尾款的宽限期（如出货后 15 天）。', pitfall: '向工厂谈账期、对新买家绝不给赊销，一进一出化解 SOHO 现金流缺口。' },
    advance_capital: { cn: '垫资', en: 'Working Capital Advance', cat: '资金收付', plain: '在买家尾款到账前，SOHO 自掏自有资金支付工厂款和运费的资金占用。', pitfall: '严设垫资上限，绝不刷信用卡或借高息网贷填补外贸垫资缺口。' },
    inventory_turnover: { cn: '库存周转', en: 'Inventory Turnover', cat: '成本利润', plain: '采购入库商品变成现金回笼的速度，周转越快资金占用风险越低。', pitfall: 'SOHO 坚持以销定采；偶发尾货尽早随复购打包出清，别囤仓吃灰。' },
    purchase_contract: { cn: '采购合同 PO', en: 'Domestic Purchase Contract', cat: '合同签约', plain: 'SOHO 公司作为买方与国内工厂签署的中文采购协议。', pitfall: '交货期须比外销装船日早 5–7 天，写死含税专票、封样验收与不良品返工条款。' },
    sales_contract: { cn: '销售合同 SC', en: 'International Sales Contract', cat: '合同签约', plain: 'SOHO 公司作为卖方与海外买家签署的英文出口合同。', pitfall: '写清品名规格、Incoterms、收定起算交期、索赔时限、不可抗力与仲裁条款。' },
    pi: { cn: 'PI 形式发票', en: 'Proforma Invoice', cat: '合同签约', plain: '卖方发给买家的正式订单确认与打款依据，含单价、交期与收款银行信息。', pitfall: '逐位核对收款账号与 SWIFT 码，防范黑客盗邮箱篡改收款信息。' },
    oa_credit: { cn: 'O/A 赊销', en: 'Open Account', cat: '资金收付', plain: '先放货提走、约定 30–90 天后等买家付款的纯信用放账方式。', pitfall: '新手 SOHO 绝不碰无中信保覆盖的 O/A 赊销，一单坏账即可清盘。' },
    tt: { cn: 'T/T 电汇', en: 'Telegraphic Transfer', cat: '资金收付', plain: '银行跨境电报汇款，首单黄金结构为“30% 定金 + 70% 见提单副本付尾款”。', pitfall: '定金和尾款均以公司网银真实入账流水为准，绝不轻信水单截图。' },
    lc: { cn: 'L/C 信用证', en: 'Letter of Credit', cat: '资金收付', plain: '买方银行开立的有条件付款承诺：卖方交单字字相符，银行即付款。', pitfall: '务必审清有无软条款；装船日绝不晚于最迟装运日，交单绝不留不符点。' },
    dp: { cn: 'D/P 付款交单', en: 'Documents against Payment', cat: '资金收付', plain: '货发后单据交银行，买家付款后银行交单提货，但银行本身不担保付款。', pitfall: '风险高于 T/T 30/70！货到港行情跌买家可能拒付弃货，高额退运费砸手里。' },
    da: { cn: 'D/A 承兑交单', en: 'Documents against Acceptance', cat: '资金收付', plain: '买家在远期汇票签字承兑即可拿提单提货，实质接近纯信用赊销。', pitfall: '新客户红线禁用！买家提完货到期赖账，跨国追债成本极高。' },
    deposit: { cn: '定金', en: 'Deposit / Down Payment', cat: '资金收付', plain: '签单后买家先付的预付款（常规 30%），用于锁定诚意与启动采购。', pitfall: '定金不到公司真实银行流水，绝不向工厂打定金或启动生产！' },
    bank_slip: { cn: '水单', en: 'Bank Slip / Remittance Advice', cat: '资金收付', plain: '买家汇款后银行生成的回执凭证截图。', pitfall: '水单极易 PS 伪造且部分汇款可撤回，只做进度参考，绝不凭水单打钱放货！' },
    inquiry: { cn: '询盘', en: 'Inquiry / RFQ', cat: '客户开发', plain: '海外买家发来的采购问询，含产品、规格、数量或求报价需求。', pitfall: '辨真伪看四点：官网/企业邮箱、规格具体度、付款表态、愿否视频沟通。' },
    moq: { cn: 'MOQ 起订量', en: 'Minimum Order Quantity', cat: '找厂采购', plain: '工厂愿意开线排产的最低订购数量。', pitfall: '给买家报价前先核准工厂真实 MOQ，防收了小单找不到厂肯做。' },
    target_price: { cn: '目标价', en: 'Target Price', cat: '成本利润', plain: '买家心理预期的采购单价上限。', pitfall: '目标价过低时别盲目裸降，用配置调整、售后件或加量阶梯价沟通。' },
    tiered_price: { cn: '阶梯价', en: 'Tiered Pricing', cat: '成本利润', plain: '按采购数量分档报价，数量越大单价越优惠。', pitfall: '能引导买家加大订量凑整柜，并同步匹配工厂采购阶梯降本。' },
    validity: { cn: '报价有效期', en: 'Quotation Validity', cat: '成本利润', plain: '报价有效的天数（常规 7–15 天），超期按最新汇率与原料重核。', pitfall: '报价单不写有效期且不设汇率浮动说明，汇率一跌立刻亏本。' },
    incoterms: { cn: 'Incoterms 2020', en: 'International Commercial Terms 2020', cat: '贸易术语', plain: '国际商会发布的贸易术语规则，划清运费、保费、报关与风险转移边界。', pitfall: '术语后必须写明具体港口或地点（如 FOB SHENZHEN）。' },
    exw: { cn: 'EXW 工厂交货', en: 'Ex Works', cat: '贸易术语', plain: '工厂门口交货，卖方不管拖车、报关和海运，全由买家负责。', pitfall: '买家自行报关常导致我方无法拿出口退税，SOHO 首单通常不如 FOB 划算。' },
    fob: { cn: 'FOB 装运港船上交货', en: 'Free On Board', cat: '贸易术语', plain: '卖方负责国内拖车、出口报关并将货装上起运港大船，国际海运与风险归买家。', pitfall: 'SOHO 最常用条款！既拿正规出口退税，又避开海运暴涨风险。' },
    cfr: { cn: 'CFR 成本加运费', en: 'Cost and Freight', cat: '贸易术语', plain: 'FOB 基础上卖方再包到目的港海运费，不含海运保险。', pitfall: '装船后须立即通知买家投保，并防范海运费突涨侵蚀毛利。' },
    cif: { cn: 'CIF 成本保险费加运费', en: 'Cost, Insurance and Freight', cat: '贸易术语', plain: '卖方包国内出口费用、到目的港海运费及货运保险（常按 CIF 110% 投保）。', pitfall: '风险仍在装船时转移，且不含目的港清关关税；报 CIF 须先向货代锁海运费。' },
    ddp: { cn: 'DDP 完税后交货', en: 'Delivered Duty Paid', cat: '贸易术语', plain: '卖方包海运、目的国进口清关、交关税与增值税一直送到买家仓库。', pitfall: '卖方责任极重，不熟目的国税制清关的新手切忌轻易答应 DDP。' },
    port_charges: { cn: '港杂费', en: 'Port Charges / Local Charges', cat: '订舱物流', plain: '起运港码头操作费 THC、文件费、封条费、进港费等本地杂费。', pitfall: 'FOB 下归卖方出，遇买家指定货代务必提前拿书面明细单防天价杂费。' },
    sealed_sample: { cn: '封样', en: 'Sealed Sample / Golden Sample', cat: '样品验货', plain: '买卖确认合格后贴封条签字留存的基准样机，是大货验收唯一实物标尺。', pitfall: '工厂与自己各留一份并拍照留底，大货偏离封样即可要求工厂免费返工。' },
    spare_parts: { cn: '售后件', en: 'Spare Parts', cat: '售后复购', plain: '随货附赠或补寄的易损配件（密封圈、旋钮、温控器等）。', pitfall: '1%–2% 低成本易损件既能替代降价促单，又能迅速解决小售后赢得复购。' },
    delivery_time: { cn: '交期', en: 'Delivery Time / Shipment Date', cat: '合同签约', plain: '合同约定的交货或最迟装船时间。', pitfall: '英文销售合同交期务必比国内工厂采购交期多留 5–7 天缓冲。' },
    lead_time: { cn: 'Lead Time 生产周期', en: 'Production Lead Time', cat: '生产验货', plain: '自确认定金与封样起，到工厂全部完工并可验货的总天数。', pitfall: '旺季提前问清产线排队情况，不能拿淡季周期盲目承诺买家。' },
    force_majeure: { cn: '不可抗力', en: 'Force Majeure', cat: '合同签约', plain: '地震、台风、战争、政府禁令等无法预见克服的客观事故，可依法免违约责。', pitfall: '工厂普通缺料、涨价不属于不可抗力！真发生须及时书面通知并提供证明。' },
    arbitration: { cn: '仲裁', en: 'Arbitration', cat: '合同签约', plain: '贸易纠纷交由合同约定的中立仲裁机构一裁终局，避免跨国冗长诉讼。', pitfall: '尽量约定在中国内地或香港仲裁，裁决可依《纽约公约》跨境执行。' },
    qc: { cn: 'QC 验货', en: 'Quality Control Inspection', cat: '生产验货', plain: '出货前按封样与 AQL 标准抽检外观、功能、安全、数量与包装。', pitfall: '务必在付工厂尾款前完成 QC，不良品必须在厂内整改完再装柜。' },
    shipping_marks: { cn: '唛头', en: 'Shipping Marks', cat: '订舱物流', plain: '印在外箱的英文物流标志（收货人简称、目的港码、箱号、MADE IN CHINA）。', pitfall: '外箱印刷、装箱单、商业发票、提单四处唛头必须一字不差。' },
    cbm: { cn: 'CBM 立方米', en: 'Cubic Meter', cat: '订舱物流', plain: '货物外箱总体积：长×宽×高（换算成米）×总箱数。', pitfall: '必须现场实测打包后外箱尺寸，防纸箱胀箱装不进集装箱。' },
    container_types: { cn: '柜型 20GP/40GP/40HQ', en: 'Standard Ocean Containers', cat: '订舱物流', plain: '20GP 约装 26–28 CBM，40GP 约装 56–58 CBM，40HQ 约装 66–68 CBM。', pitfall: '超 15 CBM 通常优先算 20GP 整柜，避开拼柜高额目的港拆箱费。' },
    fcl_lcl: { cn: '整柜 FCL / 拼柜 LCL', en: 'Full / Less than Container Load', cat: '订舱物流', plain: 'FCL 独享整箱铅封直达；LCL 货少时与他人拼箱按方计费。', pitfall: 'LCL 拼柜要提前问清目的港拆箱费标准，外箱加厚或打托防磕碰。' },
    forwarder: { cn: '货代', en: 'Freight Forwarder', cat: '订舱物流', plain: '货运代理公司，负责订舱、拖车装柜、衔接报关与船期跟踪。', pitfall: '货比三家拿书面全包明细，警惕极低海运费配天价目的港/起运港杂费。' },
    si_booking: { cn: '托书 / SI 补料', en: 'Booking Note / Shipping Instruction', cat: '订舱物流', plain: '托书用于向货代订舱位；SI 是供船公司制作正式提单的制单指示。', pitfall: '截补料前双人核对，提交错字开船后改单既花钱又慢。' },
    cutoff: { cn: '截港 / 截关', en: 'CY Cut-off / Customs Cut-off', cat: '订舱物流', plain: '截港是重柜进堆场截止时间；截关是船公司接收海关放行条截止时间。', pitfall: '至少提前 1–2 天装柜进港报关，留足堵车和海关查验时间。' },
    hs_code: { cn: 'HS 编码', en: 'Harmonized System Code', cat: '报关单证', plain: '商品的海关分类编码（中国 10 位），决定监管条件、退税率与关税。', pitfall: '交给专业报关行核准归类，切勿网上乱抄导致漏法检或退税失败。' },
    decl_elements: { cn: '申报要素', en: 'Customs Declaration Elements', cat: '报关单证', plain: '海关按 HS 编码要求的属性明细（品牌、材质、用途、型号、功率等）。', pitfall: '无品牌如实写“无品牌/无”，参数须与增值税专票和实物一致。' },
    inspection: { cn: '报检 / 法检', en: 'Commodity Inspection', cat: '报关单证', plain: '带监管条件“B”的商品出口前须经海关商检部门检验合格出具电子底账。', pitfall: '接单查 HS 编码时同步查监管条件，漏做法检无法放行装船。' },
    co_forme: { cn: '原产地证 CO / FORM E / RCEP', en: 'Certificate of Origin', cat: '报关单证', plain: '证明中国原产的官方文件；出口东盟办 FORM E/RCEP 可合法减免关税。', pitfall: '必须由中国海关或贸促会（CCPIT）签发，绝不可自行打印伪造！' },
    buy_license: { cn: '买单出口（违规）', en: 'Borrowed Export License', cat: '财税合规', plain: '借用无关公司抬头报关出口的灰色违规做法。', pitfall: '监管严打红线！无退税、无法合规收汇做账，面临税务稽查补税重罚。' },
    under_invoice: { cn: '低报货值（违规）', en: 'Under-invoicing', cat: '财税合规', plain: '故意写低发票或报关金额帮买家逃进口关税的违法行为。', pitfall: '严禁触碰！国内收汇与报关金额对不上，目的港海关查出扣货重罚涉走私。' },
    bl: { cn: '提单 B/L', en: 'Bill of Lading', cat: '报关单证', plain: '船公司签发的海运收据与**核心物权凭证**，谁控有效提单谁控货权。', pitfall: '尾款实账未到齐前，只发提单副本 Copy，严禁寄正本或办电放！' },
    telex_release: { cn: '电放', en: 'Telex Release', cat: '报关单证', plain: '收齐货款后交回正本出保函，由船公司通知目的港直接放货给收货人。', pitfall: '近洋航线极省时，但电放不可撤回，务必等尾款入账流水再办！' },
    ci_pl: { cn: '商业发票 CI / 装箱单 PL', en: 'Commercial Invoice / Packing List', cat: '报关单证', plain: '卖方签发的清关单据：CI 列金额单价，PL 列箱数毛净重体积（不写价格）。', pitfall: '金额、规格、箱数、唛头、毛重>净重必须与合同提单 100% 零不符点。' },
    discrepancy: { cn: '不符点', en: 'Discrepancy', cat: '报关单证', plain: '单据间或单据与合同/信用证条款不一致的任何差错。', pitfall: 'L/C 下每个不符点不仅扣银行费还可能拒付；T/T 下也会卡住目的港清关。' }
  };

  // 14 章答题技巧 / 顺口溜速记卡片（驾考宝典经典“答题技巧”模块，每章 6 条实战口诀）
  const TIPS = [
    {
      ch: 1,
      items: [
        '【先单后货】SOHO 钱少风险全自担，先拿买家意向和定金再采购，绝不盲目先囤现货。',
        '【四条选品红线】本地强厂不做、欧盟高认证先避开、仿牌擦边绝不碰、极薄利无复购慎碰。',
        '【复购抓手】优先挑带易损售后件（密封圈、温控、滤芯等）的商用/耐用品，粘性强易复购。',
        '【小货闭环】首单设好货值上限与最大亏损封顶，用“亏得起的小单”把全流程跑通最重要。',
        '【自贸红利】瞄准东南亚等与我国签有自贸协定的市场，合法办 FORM E/RCEP 降税更有优势。',
        '【绝不借贷】启动资金只用闲置备用金，严禁刷信用卡套现或借高息网贷囤货垫资。'
      ]
    },
    {
      ch: 2,
      items: [
        '【合规二选一】要么自己注册有限公司办进出口权自营出口，要么委托正规外贸公司代理出口。',
        '【个人卡红线】任何外贸货款绝不进个人银行卡、绝不走地下钱庄，防反洗钱冻卡与涉税风险。',
        '【买单必判错】题目里凡是“找渠道买单出口省事省税”，一律果断判错！监管严查谁出口谁报关。',
        '【四流一致】正规退税靠“发票流、报关单、资金流、物流”四流完全一致，缺一不可。',
        '【主体一致】签约卖方、出口报关单位、对公收汇户、工厂开票抬头必须逻辑完全匹配。',
        '【税率口诀】具体出口退税率与最新政策变动，一律以国家税务总局/海关官方最新公布为准。'
      ]
    },
    {
      ch: 3,
      items: [
        '【核厂三件套】查企查查工商无失信 + 实地或实时视频看车间 + 确认能开正规增值税专票。',
        '【含税算净本】别只看票面价！能退税时，`含税价 ÷ (1+税率) × (1+税率−退税率)` 往往比不含税更低。',
        '【拒付全款】首次合作的新工厂绝不预付 100% 全款，否则既爆现金流又失去验货制约权。',
        '【谈出账期】向工厂争取 30% 定金 + 验货合格出货后 15–30 天账期，是 SOHO 资金周转神器。',
        '【合同背靠背】把含税专票、按封样验收、不良免费返工、逾期违约写进中文《采购合同》。',
        '【保证金骗局】凡是还没成单就要求先交“区域独家保证金”的工厂，一律警惕判定为坑！'
      ]
    },
    {
      ch: 4,
      items: [
        '【真询盘四看】看企业官网/域名邮箱、看规格数量具体度、看付款表态、看愿不愿视频沟通。',
        '【钓鱼零容忍】陌生登录链接、`.exe` 可执行附件、催输入邮箱密码查大单，100% 诈骗直接拉黑！',
        '【白嫖样品党】不谈价格、不肯付快递费、开口就要免费空运多台高价整机的，坚决拒绝！',
        '【坦诚显专业】买家问你是贸易商还是工厂，绝不 PS 假营业执照，坦诚展示品控、整合与售后优势。',
        '【邮箱防护】外贸邮箱务必开二次验证，防范黑客潜伏中途篡改收款银行账号骗走客户定金。',
        '【背景交叉查】用谷歌地图看门店/仓库、查 LinkedIn 和海关进口记录，三步验真伪。'
      ]
    },
    {
      ch: 5,
      items: [
        '【FOB 全成本】报 FOB 绝不能用出厂价直接除汇率！必须加国内拖车 + 起运港港杂 + 报关杂费 − 退税。',
        '【CIF 再加两项】CIF 是在 FOB 基础上再加国际海运费与海运保险费（常按 CIF×110% 投保）。',
        '【EXW 退税坑】EXW 由买家自理出口报关，我方通常无法自营拿出口退税，净毛利反常不如 FOB。',
        '【新手慎碰 DDP】DDP 需卖方包目的国清关、关税和增值税，不熟当地税制新手坚决不轻易接。',
        '【有效期护身】报价单必须写清 7–15 天有效期及汇率浮动重核条款，防汇率急跌吃光毛利。',
        '【毛利率公式】`毛利率 = 毛利 ÷ 销售收入 × 100%`；首单尽量守住 15%–25%，低于 10% 高度预警！'
      ]
    },
    {
      ch: 6,
      items: [
        '【样费策略】常规收合理样品费 + 买家付国际快递，承诺“下正式大单全额退样费”，既筛客又显诚意。',
        '【封样一式两份】大货前留存双方确认贴条签字的封样，并拍高清细节照作为验货唯一实物标尺。',
        '【规格书面确认】电压、插头、材质、配件写进《规格确认书》让买家邮件回 Confirmed 留证。',
        '【反压价绝招】买家晒“同行低价图”别慌着裸降！用拆配置 + 赠 1%–2% 售后件 + 加量阶梯价稳利润。',
        '【严禁偷偷减配】答应压价后暗中让工厂换薄料次件属商业欺诈，必然引爆索赔与退货灾难！',
        '【计算增值账】降价 $2/台（500 台直接少赚 ¥7,200）远不如花 ¥600 送易损配件包划算！'
      ]
    },
    {
      ch: 7,
      items: [
        '【两份合同分清】英文《销售合同》管你与海外买家；中文《采购合同》管你与国内工厂，权责独立。',
        '【付款安全排序】前 T/T > T/T 30%定金+70%见提单副本 ≈ 规范即期 L/C >> D/P >> D/A ≈ O/A 赊销。',
        '【O/A 与 D/A 红线】无中信保覆盖前，新手 SOHO 绝不接 O/A 赊销和 D/A 放账，一单坏账直接出局！',
        '【交期起点】交期写“收到定金且确认封样后 XX 天”，别写死日历日期防买家拖延打款反告你逾期。',
        '【缓冲天数】英文销售合同最迟装船日务必比国内工厂交期多留 5–8 天验货订舱缓冲！',
        '【仲裁与不可抗力】涉外合同优先约定中国内地或香港仲裁；工厂普通缺料涨价不算不可抗力。'
      ]
    },
    {
      ch: 8,
      items: [
        '【定金铁律】“定金不到账，工厂不下单！”水单截图极易 PS 造假或撤汇，只认公司网银真实流水。',
        '【中转行小扣费】T/T 汇款若选 SHA 被扣几十美元，核实真实汇出后可书面约定并入尾款补齐，下回提醒选 OUR。',
        '【警惕陌生代付】与签约买家毫无关系的陌生个人/地下通道代付汇款，严防洗钱冻卡风险！',
        '【现金流缺口】收 30% 买家定金付 30% 工厂定金后，靠工厂 15 天账期把“买家付尾款日”卡在“付厂尾款前”。',
        '【公对公转账】付工厂定金和尾款一律从我方对公账户转入开票工厂对公户，保退税四流一致。',
        '【垫资严控】累计付工厂金额严禁超过「已收买家货款 + 自有垫资上限」，守死资金安全底线。'
      ]
    },
    {
      ch: 9,
      items: [
        '【节点跟单】备料、半成品组装、外箱印刷三大节点要带日期实拍视频，不放养工厂！',
        '【SOHO 第一责任】货出国后出质量事故，海外买家第一手找你索赔，所以问题必须挡在出厂前！',
        '【未验货不付尾】绝不在验货通过前付清工厂 70% 尾款，更绝不把不良品混装进柜子侥幸出海。',
        '【毛重必大于净】打包后必须现场实称毛净重（物理上 G.W. 必大于 N.W.）、卷尺实测外箱尺寸算真 CBM。',
        '【唛头四一致】外箱印刷唛头、装箱单、商业发票、提单上的目的港代号与箱号必须一字不差。',
        '【木托盘禁忌】出口切忌用未熏蒸实木托盘，优先用免熏蒸胶合板托盘防目的港扣柜销毁。'
      ]
    },
    {
      ch: 10,
      items: [
        '【柜型速记】20GP 约装 26–28 CBM，40GP 约装 56–58 CBM，40HQ 约装 66–68 CBM。',
        '【整拼临界线】货量超过 15 CBM 通常优先核算 20GP 整柜 FCL，避开拼柜高额目的港拆箱费。',
        '【锁港杂防宰】FOB 买家指定货代极易高收本地港杂，送货前必须拿书面《港杂费明细确认单》。',
        '【截港与截关】先截港（重柜进堆场）再截关（海关放行条），装柜至少提前 1–2 天留缓冲。',
        '【监装四连拍】装柜必拍“空柜查破洞、半柜、满柜、关门铅封号”四连拍，防货损少货扯皮。',
        '【FOB 涨价归买】签了 FOB 遇到海运费突然暴涨无需自掏补贴，可顺手帮买家比船期赚信任。'
      ]
    },
    {
      ch: 11,
      items: [
        '【官方签发权】报关单由海关审核放行、商检由海关商检部门出具、原产地证由海关或贸促会签发！',
        '【单证一致】报关单品名、数量、货值、箱数、毛净重必须与发票、装箱单、合同、专票一致。',
        '【HS 交专业】10 位 HS 编码及是否带监管条件“B”（法检）交正规报关行核准，绝不自己瞎猜。',
        '【合法降税招】出口马来西亚等东盟国合法省关税靠官方办 FORM E 或 RCEP，绝不低报货值！',
        '【绝不做阴阳单】国内报关真金额、给买家清关低价阴阳发票，海关电子联网一核验即扣货重罚。',
        '【查验别慌】命中海关随机查验只要单货相符、不侵权不夹带，配合查验很快放行，切忌信“花钱免查”。'
      ]
    },
    {
      ch: 12,
      items: [
        '【提单即货权】正式海运提单 B/L 由船公司签发，是海运物权凭证——控住提单就控住尾款！',
        '【草稿逐字核】提单草稿重点核收货人拼写、通知人电话邮箱、箱数毛重体积与唛头，避高额改单费。',
        '【先发副本催款】装船后只发提单副本（B/L Copy）证明装船事实催收 70% 尾款，绝不提前放正本！',
        '【近洋用电放】深圳至东南亚仅 4–6 天航程，收齐尾款后办电放比寄正本快，防滞港滞箱费。',
        '【电放不可逆】电放保函一签即放货不可撤回，未见银行尾款真实入账前死守底线绝不电放！',
        '【防弃货防火墙】收足 30% 定金 + 严控 QC 质量 + 攥紧提单，买家试探降价威胁弃货时你才稳如泰山。'
      ]
    },
    {
      ch: 13,
      items: [
        '【CI 钱 PL 货】商业发票 CI 写单价总金额；装箱单 PL 只写箱数、每箱件数、净重毛重体积（不写价格）。',
        '【审单五必查】品名电压、总金额、总箱数（总数÷每箱数）、唛头目的港码、毛重>净重，消灭零不符点。',
        '【L/C 严格相符】信用证交单讲究“单证一致、单单一致”，错一个字母都可能被扣不符点费甚至拒付！',
        '【及时结汇不赌】外贸赚贸易利润非炒汇，收齐尾款后按资金节奏及时结汇锁定人民币利润。',
        '【守信付厂尾款】收齐尾款后在约定账期内准时公对公付清工厂尾款，立刻催开适用税率的增值税专票（具体税率以官方最新为准）。',
        '【放单动作快】确认尾款实账到齐后 1 小时内安排电放并寄官方原产地证，帮买家快清关赢口碑。'
      ]
    },
    {
      ch: 14,
      items: [
        '【退税单证保存】采购合同、增值税专票、报关单、提单、收汇水单按单号建档留存备查（常见保存 5 年）。',
        '【留意退税时限】按国家最新税法要求在规定申报期内完成退税申报（具体以官方最新规定为准）。',
        '【毛利非净利】净利须扣完样品、验货、银行扣费、汇损、售后赔付及税费，别把周转本金当纯利花。',
        '【售后赢复购】小额易损件松动 24 小时内协调补寄，花几百元售后成本就能撬动几万元复购大单！',
        '【盘活尾货库存】偶发备品尾货趁早九折搭复购清仓回笼现金，比囤仓付租金折旧划算十倍。',
        '【二单铁律不撤】“赚在第一单、死在第二单赊账”！老客复购可省初审提速，但合同/定金/控提单绝不省！'
      ]
    }
  ];

  // 5 套固定考前密卷元信息（每套固定精选 50 题，按题目 ID 精确映射，覆盖全 14 章与 4 种题型）
  const SECRET_PAPERS = [
    { id: 'sp1', title: '考前密卷一：SOHO 全流程基础通关卷', desc: '覆盖 14 章核心必考基础概念、流程顺序与基础算账（50 题 / 45 分钟 / 90 分及格）', tag: '基础必刷' },
    { id: 'sp2', title: '考前密卷二：现金流、报价与退税精算卷', desc: '重点强化含税退税、FOB/CIF 毛利率、定金尾款、CBM 选柜与资金缺口核算（50 题）', tag: '算账专项' },
    { id: 'sp3', title: '考前密卷三：合规红线与外贸防骗避坑卷', desc: '高频聚焦个人收汇、买单出口、低报货值、假水单、O/A 赊销、钓鱼与侵权红线（50 题）', tag: '避坑防骗' },
    { id: 'sp4', title: '考前密卷四：单证审单、订舱与报关实务卷', desc: '专项突破 PI/SC/PO、CI/PL 不符点、提单电放、截港截关与 FORM E 实务（50 题）', tag: '单证实操' },
    { id: 'sp5', title: '考前密卷五：外贸 SOHO 考前终极冲刺卷', desc: '精选全库高难度综合情景、多选题与易错压轴题，模拟真实跑单高压决策（50 题）', tag: '终极冲刺' }
  ];

  // 新增 46 个题库实扫高频专业缩写与外贸术语（补全后共 110 个术语，全部大白话、小学生能看懂）
  const EXTRA_GLOSSARY = {
    ci: { cn: 'CI 商业发票', en: 'Commercial Invoice', short: '商业发票', cat: '报关单证', plain: '卖家开给买家的正式算账单，写清卖了多少件、单价多少、一共收多少钱，用来报关和让买家付钱。', pitfall: '金额、数量、单价和抬头必须和合同、提单完全对得上，错一个数就会卡清关。' },
    pl: { cn: 'PL 装箱单', en: 'Packing List', short: '装箱单', cat: '报关单证', plain: '专门写“货怎么装的”明细单：一共多少箱、每箱几件、净重毛重和体积多大，不写价格。', pitfall: '总箱数必须等于总件数÷每箱件数，且毛重一定大于净重。' },
    fcl: { cn: 'FCL 整柜海运', en: 'Full Container Load', short: '整柜', cat: '订舱物流', plain: '你一家独占一整个集装箱装货，铅封直达目的港，不用和别人的货混在一起。', pitfall: '货超过约 15 立方米通常优先算 20GP 整柜，往往比拼柜更省钱、更安全。' },
    lcl: { cn: 'LCL 拼柜海运', en: 'Less than Container Load', short: '拼柜', cat: '订舱物流', plain: '货量少装不满一整柜时，跟别的货主拼一个集装箱，按你占的立方米数付运费。', pitfall: '警惕低运费高目的港拆箱费陷阱，外箱务必加厚防多次搬运磕碰。' },
    c20gp: { cn: '20GP 20尺小柜', en: '20ft General Purpose Container', short: '20尺小柜', cat: '订舱物流', plain: '最常用的小号标准海运集装箱，实操大约能稳稳装下 26–28 立方米货物。', pitfall: '纸箱打包后容易胀箱，装柜前务必拿卷尺实测外箱尺寸，防最后几箱塞不下。' },
    c40gp: { cn: '40GP 40尺平柜', en: '40ft General Purpose Container', short: '40尺平柜', cat: '订舱物流', plain: '标准长号海运集装箱，实操大约能装 56–58 立方米货物，适合中大批量订单。', pitfall: '装柜时重货压底、轻货放上，前后左右配重均匀防偏载。' },
    c40hq: { cn: '40HQ 40尺高柜', en: '40ft High Cube Container', short: '40尺高柜', cat: '订舱物流', plain: '比 40GP 更高一截的大号集装箱，实操约装 66–68 立方米，最适合装体积大的泡货。', pitfall: '运费通常只比 40GP 贵一点点却多装约 10 方，大单装泡货性价比最高。' },
    oem: { cn: 'OEM 贴牌代工', en: 'Original Equipment Manufacturer', short: '贴牌代工', cat: '样品验货', plain: '按买家的要求在产品或包装上印买家自己的品牌 Logo，由国内工厂生产制造。', pitfall: '接贴牌单前务必查验买家的商标注册证或授权书，防止误替人造假侵权被海关扣货。' },
    odm: { cn: 'ODM 设计代工', en: 'Original Design Manufacturer', short: '设计代工', cat: '样品验货', plain: '不仅帮买家生产，还把产品外观结构或方案也一起设计好，买家直接贴自己牌子卖。', pitfall: '开模费和设计归属权务必写进书面合同，防止模具费花完却产生归属纠纷。' },
    form_e: { cn: 'FORM E 东盟产地证', en: 'China-ASEAN Certificate of Origin (Form E)', short: '东盟免税产地证', cat: '报关单证', plain: '出口到马来西亚、泰国、越南等东盟十国时，由中国海关或贸促会签发的官方减免进口关税证明。', pitfall: '必须找官方正规办理，绝不可自己打印伪造；船名、箱数、发票号须与提单完全一致。' },
    rcep: { cn: 'RCEP 区域产地证', en: 'Regional Comprehensive Economic Partnership CO', short: '区域免税产地证', cat: '报关单证', plain: '面向东盟、日、韩、澳、新等 RCEP 成员国的官方自贸协定原产地证，可帮买家合法少交进口关税。', pitfall: '出口东盟时可把 RCEP 和 FORM E 的最新降税幅度比一比，哪个合法省税多就办哪个。' },
    swb: { cn: 'SWB / Sea Waybill 海运单', en: 'Sea Waybill', short: '海运单/不控货权', cat: '报关单证', plain: '一种只证明装船运输、但“不是物权凭证”的海运单据——货到港后收货人凭身份证件就能直接提走，不需要正本提单。', pitfall: '尾款没收齐前绝对不能同意出 SWB/Sea Waybill！否则钱没到货就被买家提光了。' },
    mbl: { cn: 'MBL 船东提单', en: 'Master Bill of Lading', short: '船东提单', cat: '报关单证', plain: '直接由大船公司（如中远、马士基等）签发的海运提单，信用高、控货权最稳。', pitfall: '整柜出货尽量拿规范船东单或靠谱大货代单，防止陌生小货代私下无单放货。' },
    hbl: { cn: 'HBL 货代提单', en: 'House Bill of Lading', short: '货代提单', cat: '报关单证', plain: '由无船承运货代公司以自己名义签发给发货人的海运提单，拼柜（LCL）常见。', pitfall: 'FOB 买家指定小货代签 HBL 时，务必核查货代 NVOCC 资质，警惕其听买家话偷偷无单放货。' },
    clean_bl: { cn: 'Clean B/L 清洁提单', en: 'Clean Bill of Lading', short: '清洁提单', cat: '报关单证', plain: '船公司没在上面写“外箱破损、受潮、少件”等坏评语的正常合格提单。', pitfall: '一旦纸箱压烂变成不清洁提单（Unclean B/L），信用证下银行直接拒付！' },
    order_bl: { cn: 'Order B/L 指示提单', en: 'Order Bill of Lading (TO ORDER)', short: '指示提单', cat: '报关单证', plain: '收货人栏写“TO ORDER（凭指示）”的提单，发货人背面盖章背书后可转让，控货权极强。', pitfall: '走信用证（L/C）或发往防无单放货风险高的港口时常优先使用，别忘写清通知人。' },
    straight_bl: { cn: 'Straight B/L 记名提单', en: 'Straight Bill of Lading', short: '记名提单', cat: '报关单证', plain: '收货人栏直接写死某家具体买家公司名字的提单，不能自由背书转卖给别人。', pitfall: '在极少数国家记名提单甚至不凭正本也能提货，新客户未收全款时要特别留意目的港规则。' },
    aql: { cn: 'AQL 抽检合格标准', en: 'Acceptable Quality Limit', short: '抽检标准', cat: '生产验货', plain: '国际通用的出货抽检规则：按订单总数抽查一定台数，规定安全致命缺陷 0 容忍，轻微瑕疵超过上限就整批拒收返工。', pitfall: '签采购合同时把 AQL 抽检标准写清楚，验货不通过工厂就必须免费返工。' },
    vgm: { cn: 'VGM 集装箱验证总重', en: 'Verified Gross Mass', short: '集装箱验证总重', cat: '订舱物流', plain: '装完货后必须过磅并如实报给船公司的“整箱真实总重量（货物毛重 + 集装箱自重）”。', pitfall: '不报或瞎编 VGM 重量误差超标，码头会直接拦截不让装船（甩柜）并罚款。' },
    thc: { cn: 'THC 码头操作费', en: 'Terminal Handling Charge', short: '码头操作费', cat: '订舱物流', plain: '起运港码头用龙门吊把集装箱吊上船、在堆场搬运所收的固定本地杂费。', pitfall: 'FOB 下由卖家付；遇买家指定货代务必送货前书面锁死 THC 等本地杂费明细防宰客。' },
    nvocc: { cn: 'NVOCC 无船承运人', en: 'Non-Vessel Operating Common Carrier', short: '无船承运人资质', cat: '订舱物流', plain: '在交通部正规备案、有资格自己签发提单并承揽海运货物的正规货代资质。', pitfall: '挑选合作货代或核查买家指定货代时，查验其 NVOCC 备案能过滤掉大量皮包黑货代。' },
    our_fee: { cn: 'OUR 汇款人全担汇费', en: 'OUR (All Bank Charges Paid by Sender)', short: '买家全担汇费', cat: '资金收付', plain: '银行电汇手续费代码：表示所有汇出和中转银行的手续费全由买家出，卖家足额收到合同金额。', pitfall: '发 PI 时尽量写明要求买家选 OUR，避免每次到账莫名少几十美元。' },
    sha_fee: { cn: 'SHA 双方共担汇费', en: 'SHA (Shared Bank Charges)', short: '双方共担汇费', cat: '资金收付', plain: '银行电汇手续费代码：买家只出他当地银行费，中间转行和国内收款行扣费从货款里扣。', pitfall: '定金选 SHA 少了三五十美元很常见，核实确系扣费后书面约定并入尾款补齐即可。' },
    ben_fee: { cn: 'BEN 收款人全担汇费', en: 'BEN (Beneficiary Pays All Charges)', short: '卖家承担全部汇费', cat: '资金收付', plain: '银行电汇手续费代码：所有跨境银行手续费全从汇给卖家的货款里扣光，对卖家最吃亏。', pitfall: '签合同时明确拒绝 BEN，避免被扣掉上百美元吃掉小单毛利。' },
    swift: { cn: 'SWIFT 银行国际代码', en: 'SWIFT / BIC Code', short: '银行国际代码', cat: '资金收付', plain: '每家能收外币银行在全球唯一的 8–11 位英文“门牌号”，海外买家电汇必须填对它才能打进你账户。', pitfall: '发 PI 前逐位核对 SWIFT 码与公司英文户名，错一个字母就会退汇还白扣手续费。' },
    eta: { cn: 'ETA 预计到港日', en: 'Estimated Time of Arrival', short: '预计到港日', cat: '订舱物流', plain: '船公司预计这艘大船抵达目的港码头的日期，用来提醒买家何时准备清关提货。', pitfall: '发提单副本催尾款时顺便提醒 ETA，能促使买家抓紧付尾款以免产生滞港费。' },
    so_doc: { cn: 'S/O 装货放箱单', en: 'Shipping Order', short: '放箱装货单', cat: '订舱物流', plain: '订舱成功后船公司/货代发出的“提空柜凭证”，拖车司机凭它去堆场拉空集装箱到工厂装货。', pitfall: '拿到 S/O 立刻核对船名、目的港、截港与截关时间，提前 1–2 天安排装柜。' },
    free_time: { cn: 'Free Time 免费用箱期', en: 'Free Demurrage & Detention Time', short: '免费用箱期', cat: '订舱物流', plain: '货到目的港后，船公司免费借给买家放柜子、提柜拆货的宽限天数（常见 7 天左右）。', pitfall: '拖延放单超过 Free Time，目的港每天都会扣高额滞港滞箱费！近洋收齐款宜尽快电放。' },
    freight_prepaid: { cn: 'FREIGHT PREPAID 运费预付', en: 'Freight Prepaid', short: '运费预付', cat: '报关单证', plain: '印在海运提单上的运费标注，意思是国际海运费已由卖家在起运港付清（对应 CIF / CFR）。', pitfall: 'FOB 订单审提单草稿时千万别错写成 PREPAID，否则船公司会找你收海运费！' },
    freight_collect: { cn: 'FREIGHT COLLECT 运费到付', en: 'Freight Collect', short: '运费到付', cat: '报关单证', plain: '印在海运提单上的运费标注，意思是国际海运费由买家在目的港提货时支付（对应 FOB）。', pitfall: 'CIF 订单千万别错写成 COLLECT，否则买家会拒付或银行判信用证不符点。' },
    soft_clause: { cn: 'Soft Clause 信用证软条款', en: 'Soft Clause in Letter of Credit', short: '信用证陷阱条款', cat: '资金收付', plain: '藏在信用证里的“霸王陷阱”，比如要求必须由买家本人签字验收银行才付钱，让买家随时能卡死不给钱。', pitfall: '审信用证草稿时发现软条款必须坚决要求改证删除，绝不闭眼发货！' },
    ucp600: { cn: 'UCP 600 信用证国际规则', en: 'Uniform Customs and Practice for Documentary Credits (UCP 600)', short: '信用证国际规则', cat: '资金收付', plain: '国际商会制定的全球统一信用证“游戏规则”，核心规定银行只认纸面单据字字相符，不管实际货物。', pitfall: '做信用证必须双人逐字核单，错一个字母都可能被扣不符点费甚至拒付。' },
    msds: { cn: 'MSDS 化学品安全说明书', en: 'Material Safety Data Sheet', short: '化学品安全说明书', cat: '报关单证', plain: '说明带电池、液体、粉末或化工成分货物的理化特性和运输安全要求的官方技术文档。', pitfall: '出口带锂电池、磁性或液体货物务必提前备好 MSDS 和运输鉴定，严禁瞒报夹带！' },
    ippc: { cn: 'IPPC 木包装熏蒸标识', en: 'International Plant Protection Convention Mark', short: '木包装熏蒸印章', cat: '生产验货', plain: '盖在经过正规高温杀虫熏蒸的实木托盘/木箱上的国际植物检疫合格麦穗印章。', pitfall: '出口别用没盖 IPPC 印章的普通实木托盘！直接换免熏蒸胶合板或塑料托盘最省心。' },
    ispm15: { cn: 'ISPM 15 国际木包装标准', en: 'International Standards for Phytosanitary Measures No. 15', short: '国际木包装检疫标准', cat: '生产验货', plain: '全球各国海关共同执行的实木包装检疫规定，防止实木里的树皮害虫跨国传播。', pitfall: '违反 ISPM 15 会在目的港被高额罚款、扣柜退运甚至整柜销毁。' },
    solas: { cn: 'SOLAS 海上安全公约', en: 'Safety of Life at Sea Convention', short: '海上安全公约', cat: '订舱物流', plain: '国际海事组织制定的航运安全公约，强制要求出口重柜装船前必须如实过磅申报 VGM 总重。', pitfall: '装柜严禁超重或偏载，否则码头拒收甩柜且危及海上航行安全。' },
    ccpit: { cn: 'CCPIT 中国贸促会', en: 'China Council for the Promotion of International Trade', short: '中国贸促会', cat: '报关单证', plain: '国家法定涉外经贸机构，与中国海关一样有权依法签发正规官方原产地证（CO / FORM E / RCEP）及商事证明。', pitfall: '官方原产地证只认海关和贸促会签发，绝不能自己盖公章伪造。' },
    sgs_bv: { cn: 'SGS / BV 第三方验货机构', en: 'SGS / Bureau Veritas', short: '第三方权威验货', cat: '生产验货', plain: '国际公认的独立公正检验认证机构，买卖双方异地不便亲自看货时，可花钱请他们上门按封样抽检出报告。', pitfall: '迎接买家派来的 SGS/BV 正式验货前，自己务必提前 2–3 天先内部预检扫雷，防重验费！' },
    fda: { cn: 'FDA 美国食药监认证', en: 'U.S. Food and Drug Administration', short: '美国食药监认证', cat: '主体经营', plain: '美国对食品接触类、医疗器械、化妆品等高敏感商品的强制准入监管机构与注册认证。', pitfall: '审核严、费用高且责任重，新手小资金 SOHO 首单尽量先避开此类高敏品类。' },
    ce_cert: { cn: 'CE 欧盟安全认证', en: 'Conformité Européenne', short: '欧盟安全认证', cat: '主体经营', plain: '商品进入欧洲经济区销售必须符合的强制安全、健康与环保合格标志（电器/机械常见）。', pitfall: '出口欧盟前先核实工厂证书是否真有效且覆盖对应型号，防目的港扣关退运。' },
    bs1363: { cn: 'BS 1363 英标三脚插头', en: 'British Standard 1363 Plug', short: '英标三脚插头', cat: '样品验货', plain: '英国、新加坡、马来西亚、中国香港等地区通用的带保险丝方形三脚电源插头标准。', pitfall: '发往马/新/英的电器务必提前确认插头与 220–240V/50Hz 电压，装错插头海外根本插不上！' },
    cietac: { cn: 'CIETAC 中国国际仲裁委', en: 'China International Economic and Trade Arbitration Commission', short: '中国国际仲裁委', cat: '合同签约', plain: '中国最权威的涉外商事仲裁机构，裁决依据《纽约公约》可在全球绝大多数国家申请跨境执行。', pitfall: '涉外合同尽量约定在中国内地（如 CIETAC）或香港仲裁，避免去陌生国外打天价官司。' },
    gw_nw: { cn: 'G.W. / N.W. 毛重与净重', en: 'Gross Weight / Net Weight', short: '毛重与净重', cat: '报关单证', plain: 'N.W.（净重）是光裸商品本身的重量；G.W.（毛重）是商品加上内彩盒、泡沫和外纸箱的总重量。', pitfall: '物理上毛重（G.W.）永远必须大于净重（N.W.）！审单写反会直接被报关退单。' },
    two_fa: { cn: '2FA 邮箱二次验证', en: 'Two-Factor Authentication', short: '邮箱二次验证', cat: '客户开发', plain: '登录工作邮箱除了输密码，还必须输入手机动态验证码才能登录的双重门锁。', pitfall: '外贸人必开 2FA！防止黑客盗你邮箱偷看订单，临收款前冒充你改收款银行账号骗走客户钱。' },
    bec: { cn: 'BEC 商业邮件诈骗', en: 'Business Email Compromise', short: '邮件篡改账号诈骗', cat: '客户开发', plain: '黑客盗号或注册极像的假域名邮箱，趁买家快打定金/尾款时假冒卖家发“账户变更通知”把钱骗进骗子账户。', pitfall: '在 PI 醒目写明“变更收款账户须经电话/视频双重确认”，并定期查邮箱自动转发规则。' },
    crm: { cn: 'CRM 客户管理档案', en: 'Customer Relationship Management', short: '客户管理表', cat: '客户开发', plain: '记录每个海外买家公司、需求、报价、寄样和跟进进度的表格或软件，用来分级管理高意向客户。', pitfall: 'SOHO 精力有限，用表格把询盘分 A/B/C 级重点跟进，别在无效群发盘上空耗时间。' },
    gdpr: { cn: 'GDPR 欧盟隐私法规', en: 'General Data Protection Regulation', short: '欧盟隐私保护法规', cat: '客户开发', plain: '欧盟极其严格的个人数据与隐私保护法律，严禁非法买卖个人隐私数据或骚扰式群发。', pitfall: '找海外买家只能走公开企业官网、展会、B2B 和合规社媒，绝不买非法隐私库！' }
  };

  Object.keys(EXTRA_GLOSSARY).forEach(function (k) {
    GLOSSARY[k] = EXTRA_GLOSSARY[k];
  });

  // 为原有 64 个术语补齐简短中文括号简称（short），统一供行内“CIF（成本+保险+运费）?”标注使用
  const SHORT_LABELS = {
    soho: '小微自营外贸',
    import_export_right: '进出口经营权',
    self_export: '自己公司出口',
    export_agency: '外贸公司代办出口',
    fx_receipt: '公账收外币货款',
    fx_settlement: '外币换人民币',
    tax_rebate: '出口退增值税',
    rebate_rate: '出口退税比例',
    vat_invoice: '增值税专票',
    tax_price: '含票/不含票价',
    gross_profit: '订单毛利润',
    net_profit: '扣完杂费纯赚',
    gross_margin: '毛利÷售价比例',
    receivable: '未收回的客户款',
    payable: '未付清的工厂款',
    payment_term: '出货后延后付厂款',
    advance_capital: '先自掏资金垫付',
    inventory_turnover: '货变回现金的速度',
    purchase_contract: '国内采购合同',
    sales_contract: '涉外销售合同',
    pi: '形式发票/订单确认单',
    oa_credit: '先货后款赊销',
    tt: '银行跨境电汇',
    lc: '银行信用证',
    dp: '付款交单',
    da: '承兑交单/近赊销',
    deposit: '预付定金',
    bank_slip: '银行汇款回执截图',
    inquiry: '买家采购问价',
    moq: '最低起订量',
    target_price: '买家心理目标价',
    tiered_price: '按量分档报价',
    validity: '报价有效期限',
    incoterms: '国际贸易术语规则',
    exw: '工厂门口交货',
    fob: '装运港船上交货',
    cfr: '成本+海运费',
    cif: '成本+保险+运费',
    ddp: '包税送到买家门',
    port_charges: '起运港本地杂费',
    sealed_sample: '双方签字基准样',
    spare_parts: '易损售后配件',
    delivery_time: '约定交货装船期',
    lead_time: '工厂生产周期',
    force_majeure: '天灾等免责事件',
    arbitration: '涉外仲裁裁决',
    qc: '出货前质检验货',
    shipping_marks: '外箱英文标志',
    cbm: '立方米体积',
    container_types: '海运标准柜型',
    fcl_lcl: '整柜与拼柜',
    forwarder: '货运代理公司',
    si_booking: '订舱托书与提单补料',
    cutoff: '截港/截关死期',
    hs_code: '海关商品编码',
    decl_elements: '海关申报要素',
    inspection: '出口法定商检',
    co_forme: '原产地证明',
    buy_license: '借抬头报关·违规',
    under_invoice: '少报货值逃税·违规',
    bl: '海运提单/货权凭证',
    telex_release: '电放提货',
    ci_pl: '商业发票与装箱单',
    discrepancy: '单据差错不符点'
  };

  Object.keys(SHORT_LABELS).forEach(function (k) {
    if (GLOSSARY[k] && !GLOSSARY[k].short) {
      GLOSSARY[k].short = SHORT_LABELS[k];
    }
  });

  // 行内自动标注词表：英文缩写/专业短语（标注为“缩写（中文）?”）+ 纯中文核心术语（标注为“术语?”）
  // 同一道题内按 termKey 去重，仅首次出现标注，避免满屏问号
  const INLINE_TERMS = [
    // 1. 英文多词与缩写（严格区分大小写 + 英文边界，按长度降序优先匹配）
    { pat: 'FREIGHT PREPAID', key: 'freight_prepaid', ascii: true },
    { pat: 'FREIGHT COLLECT', key: 'freight_collect', ascii: true },
    { pat: 'Incoterms 2020', key: 'incoterms', ascii: true },
    { pat: 'Incoterms', key: 'incoterms', ascii: true },
    { pat: 'Shipping Instruction', key: 'si_booking', ascii: true },
    { pat: 'Commercial Invoice', key: 'ci', ascii: true },
    { pat: 'Proforma Invoice', key: 'pi', ascii: true },
    { pat: 'Shipping Marks', key: 'shipping_marks', ascii: true },
    { pat: 'Telex Release', key: 'telex_release', ascii: true },
    { pat: 'Under-invoicing', key: 'under_invoice', ascii: true },
    { pat: 'Tiered Pricing', key: 'tiered_price', ascii: true },
    { pat: 'Bill of Lading', key: 'bl', ascii: true },
    { pat: 'Force Majeure', key: 'force_majeure', ascii: true },
    { pat: 'Golden Sample', key: 'sealed_sample', ascii: true },
    { pat: 'Sealed Sample', key: 'sealed_sample', ascii: true },
    { pat: 'Local Charges', key: 'port_charges', ascii: true },
    { pat: 'Straight B/L', key: 'straight_bl', ascii: true },
    { pat: 'Booking Note', key: 'si_booking', ascii: true },
    { pat: 'Target Price', key: 'target_price', ascii: true },
    { pat: 'Sea Waybill', key: 'swb', ascii: true },
    { pat: 'Unclean B/L', key: 'clean_bl', ascii: true },
    { pat: 'Soft Clause', key: 'soft_clause', ascii: true },
    { pat: 'Spare Parts', key: 'spare_parts', ascii: true },
    { pat: 'Discrepancy', key: 'discrepancy', ascii: true },
    { pat: 'Clean B/L', key: 'clean_bl', ascii: true },
    { pat: 'Order B/L', key: 'order_bl', ascii: true },
    { pat: 'Lead Time', key: 'lead_time', ascii: true },
    { pat: 'Free Time', key: 'free_time', ascii: true },
    { pat: 'Bank Slip', key: 'bank_slip', ascii: true },
    { pat: 'SWIFT/BIC', key: 'swift', ascii: true },
    { pat: 'ISPM 15', key: 'ispm15', ascii: true },
    { pat: 'UCP 600', key: 'ucp600', ascii: true },
    { pat: 'BS 1363', key: 'bs1363', ascii: true },
    { pat: 'FORM E', key: 'form_e', ascii: true },
    { pat: 'CIETAC', key: 'cietac', ascii: true },
    { pat: 'NVOCC', key: 'nvocc', ascii: true },
    { pat: 'CCPIT', key: 'ccpit', ascii: true },
    { pat: 'SOLAS', key: 'solas', ascii: true },
    { pat: 'SWIFT', key: 'swift', ascii: true },
    { pat: 'SGS/BV', key: 'sgs_bv', ascii: true },
    { pat: 'HS 编码', key: 'hs_code', ascii: true },
    { pat: 'HS编码', key: 'hs_code', ascii: true },
    { pat: 'RCEP', key: 'rcep', ascii: true },
    { pat: '20GP', key: 'c20gp', ascii: true },
    { pat: '40GP', key: 'c40gp', ascii: true },
    { pat: '40HQ', key: 'c40hq', ascii: true },
    { pat: 'SOHO', key: 'soho', ascii: true },
    { pat: 'IPPC', key: 'ippc', ascii: true },
    { pat: 'MSDS', key: 'msds', ascii: true },
    { pat: 'GDPR', key: 'gdpr', ascii: true },
    { pat: 'G.W.', key: 'gw_nw', ascii: true },
    { pat: 'N.W.', key: 'gw_nw', ascii: true },
    { pat: 'FOB', key: 'fob', ascii: true },
    { pat: 'CIF', key: 'cif', ascii: true },
    { pat: 'CFR', key: 'cfr', ascii: true },
    { pat: 'EXW', key: 'exw', ascii: true },
    { pat: 'DDP', key: 'ddp', ascii: true },
    { pat: 'MOQ', key: 'moq', ascii: true },
    { pat: 'CBM', key: 'cbm', ascii: true },
    { pat: 'FCL', key: 'fcl', ascii: true },
    { pat: 'LCL', key: 'lcl', ascii: true },
    { pat: 'OEM', key: 'oem', ascii: true },
    { pat: 'ODM', key: 'odm', ascii: true },
    { pat: 'AQL', key: 'aql', ascii: true },
    { pat: 'VGM', key: 'vgm', ascii: true },
    { pat: 'THC', key: 'thc', ascii: true },
    { pat: 'SWB', key: 'swb', ascii: true },
    { pat: 'MBL', key: 'mbl', ascii: true },
    { pat: 'HBL', key: 'hbl', ascii: true },
    { pat: 'OUR', key: 'our_fee', ascii: true },
    { pat: 'SHA', key: 'sha_fee', ascii: true },
    { pat: 'BEN', key: 'ben_fee', ascii: true },
    { pat: 'ETA', key: 'eta', ascii: true },
    { pat: 'SGS', key: 'sgs_bv', ascii: true },
    { pat: 'FDA', key: 'fda', ascii: true },
    { pat: '2FA', key: 'two_fa', ascii: true },
    { pat: 'BEC', key: 'bec', ascii: true },
    { pat: 'CRM', key: 'crm', ascii: true },
    { pat: 'RFQ', key: 'inquiry', ascii: true },
    { pat: 'B/L', key: 'bl', ascii: true },
    { pat: 'L/C', key: 'lc', ascii: true },
    { pat: 'T/T', key: 'tt', ascii: true },
    { pat: 'O/A', key: 'oa_credit', ascii: true },
    { pat: 'D/P', key: 'dp', ascii: true },
    { pat: 'D/A', key: 'da', ascii: true },
    { pat: 'A/R', key: 'receivable', ascii: true },
    { pat: 'A/P', key: 'payable', ascii: true },
    { pat: 'S/O', key: 'so_doc', ascii: true },
    { pat: 'PI', key: 'pi', ascii: true },
    { pat: 'CI', key: 'ci', ascii: true },
    { pat: 'PL', key: 'pl', ascii: true },
    { pat: 'QC', key: 'qc', ascii: true },
    { pat: 'SI', key: 'si_booking', ascii: true },
    { pat: 'CO', key: 'co_forme', ascii: true },
    { pat: 'SC', key: 'sales_contract', ascii: true },
    { pat: 'PO', key: 'purchase_contract', ascii: true },
    { pat: 'CE', key: 'ce_cert', ascii: true },
    { pat: 'BV', key: 'sgs_bv', ascii: true },

    // 2. 纯中文专业术语（不重复加中文括号，直接附可点小问号 ?）
    { pat: '增值税专用发票', key: 'vat_invoice', ascii: false },
    { pat: '增值税专票', key: 'vat_invoice', ascii: false },
    { pat: '出口退税率', key: 'rebate_rate', ascii: false },
    { pat: '报价有效期', key: 'validity', ascii: false },
    { pat: '无单放货', key: 'bl', ascii: false },
    { pat: '进出口权', key: 'import_export_right', ascii: false },
    { pat: '自营出口', key: 'self_export', ascii: false },
    { pat: '代理出口', key: 'export_agency', ascii: false },
    { pat: '出口退税', key: 'tax_rebate', ascii: false },
    { pat: '不含税裸价', key: 'tax_price', ascii: false },
    { pat: '不含税价', key: 'tax_price', ascii: false },
    { pat: '含税专票价', key: 'tax_price', ascii: false },
    { pat: '含税价', key: 'tax_price', ascii: false },
    { pat: '库存周转', key: 'inventory_turnover', ascii: false },
    { pat: '工厂账期', key: 'payment_term', ascii: false },
    { pat: '采购合同', key: 'purchase_contract', ascii: false },
    { pat: '销售合同', key: 'sales_contract', ascii: false },
    { pat: '不可抗力', key: 'force_majeure', ascii: false },
    { pat: '申报要素', key: 'decl_elements', ascii: false },
    { pat: '原产地证', key: 'co_forme', ascii: false },
    { pat: '买单出口', key: 'buy_license', ascii: false },
    { pat: '低报货值', key: 'under_invoice', ascii: false },
    { pat: '阴阳发票', key: 'under_invoice', ascii: false },
    { pat: '海运提单', key: 'bl', ascii: false },
    { pat: '商业发票', key: 'ci', ascii: false },
    { pat: '形式发票', key: 'pi', ascii: false },
    { pat: '付款交单', key: 'dp', ascii: false },
    { pat: '承兑交单', key: 'da', ascii: false },
    { pat: '毛利率', key: 'gross_margin', ascii: false },
    { pat: '退税率', key: 'rebate_rate', ascii: false },
    { pat: '应收款', key: 'receivable', ascii: false },
    { pat: '应付款', key: 'payable', ascii: false },
    { pat: '起订量', key: 'moq', ascii: false },
    { pat: '目标价', key: 'target_price', ascii: false },
    { pat: '阶梯价', key: 'tiered_price', ascii: false },
    { pat: '港杂费', key: 'port_charges', ascii: false },
    { pat: '售后件', key: 'spare_parts', ascii: false },
    { pat: '不符点', key: 'discrepancy', ascii: false },
    { pat: '装箱单', key: 'pl', ascii: false },
    { pat: '信用证', key: 'lc', ascii: false },
    { pat: '收汇', key: 'fx_receipt', ascii: false },
    { pat: '结汇', key: 'fx_settlement', ascii: false },
    { pat: '毛利', key: 'gross_profit', ascii: false },
    { pat: '净利', key: 'net_profit', ascii: false },
    { pat: '垫资', key: 'advance_capital', ascii: false },
    { pat: '赊销', key: 'oa_credit', ascii: false },
    { pat: '电汇', key: 'tt', ascii: false },
    { pat: '定金', key: 'deposit', ascii: false },
    { pat: '水单', key: 'bank_slip', ascii: false },
    { pat: '询盘', key: 'inquiry', ascii: false },
    { pat: '封样', key: 'sealed_sample', ascii: false },
    { pat: '交期', key: 'delivery_time', ascii: false },
    { pat: '仲裁', key: 'arbitration', ascii: false },
    { pat: '唛头', key: 'shipping_marks', ascii: false },
    { pat: '货代', key: 'forwarder', ascii: false },
    { pat: '托书', key: 'si_booking', ascii: false },
    { pat: '截港', key: 'cutoff', ascii: false },
    { pat: '截关', key: 'cutoff', ascii: false },
    { pat: '法检', key: 'inspection', ascii: false },
    { pat: '报检', key: 'inspection', ascii: false },
    { pat: '电放', key: 'telex_release', ascii: false },
    { pat: '提单', key: 'bl', ascii: false }
  ];

  window.QUIZ_BANK = {
    CHAPTERS: CHAPTERS,
    GLOSSARY: GLOSSARY,
    INLINE_TERMS: INLINE_TERMS,
    TIPS: TIPS,
    SECRET_PAPERS: SECRET_PAPERS,
    QUESTIONS: [] // 由 questions-p1.js, questions-p2.js, questions-p3.js 注入 326 题
  };
})();
