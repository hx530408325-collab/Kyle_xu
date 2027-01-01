/* 外贸 SOHO 刷题宝典 - 题库第四部分（新增模块 m1–m3，共 90 题，2027-01-01 均衡版） */
(function () {
  'use strict';
  const Q = [
    {
      id: 'q2101', ch: 5, mod: 'm1', type: 'single', diff: '易', hot: true,
      q: '按照 Incoterms 2020 官方规则，如果出口集装箱货物或走空运、中欧班列铁路运输，以下哪一个术语在划分风险交接点上比 FOB 更规范准确？',
      options: ['FCA（货交承运人）', 'CIF（成本、保险费加运费）', 'FAS（装运港船边交货）', 'FOB（装运港船上交货）'],
      ans: 0,
      exp: 'ICC Incoterms 2020 明确建议：FOB、CFR、CIF、FAS 仅适用于海运及内河水运；集装箱货通常提前交给码头堆场或承运人而非在船上交接，空运与铁路更是没有海船，因此用 FCA（货交承运人）划分交货与风险转移最规范准确。',
      terms: ['fca', 'fob', 'incoterms']
    },
    {
      id: 'q2102', ch: 5, mod: 'm1', type: 'single', diff: '中',
      q: '在 FCA（货交承运人）条款下，关于“谁负责把货装上前来提货的卡车/卸下卡车”，Incoterms 2020 的精确区分是？',
      options: [
        '无论交货地点在卖方工厂还是起运港货代仓，均由买方承运人自行安排装车与卸车作业',
        '在卖方工厂交货时由卖方负责装车；在货代仓等其他约定地点交货时，卖方运抵但不负责卸车',
        '无论在何处交货，卖方均须完成装车、送达指定货代仓并卸货入库，出口报关则交由买方自理',
        '在卖方工厂交货时由买方负责装车；若送至起运港货代仓交货，则由卖方全权负责卸车入库'
      ],
      ans: 1,
      exp: '这是 ICC Incoterms 2020 中 FCA 的经典高频考点：出口报关始终归卖方（便于外贸企业合规衔接出口退税，比 EXW 省心）；装卸分界取决于约定交货地——在卖方/工厂所在地交货时，卖方须把货装上买方派来的卡车；在港口货代仓等其他约定地点交货时，卖方运到该地但货留在到达的运输工具上，卸车归买方承运人负责。',
      terms: ['fca', 'exw', 'incoterms']
    },
    {
      id: 'q2103', ch: 5, mod: 'm1', type: 'single', diff: '易', hot: true,
      q: '对比 DAP（目的地交货）与 DDP（完税后交货），两者最核心的费用与合规责任分界线在于？',
      options: [
        'DAP 货物在途风险于起运港装船时转移给买方，DDP 的在途风险则延续至目的国仓库交货时转移',
        '两者均由卖方代缴目的国进口关税，区别仅在于 DAP 须卖方在目的地卸货而 DDP 由买方卸货',
        'DAP 仅含起运港出口报关与海运费不含目的港派送，DDP 则在此基础上增加目的国卡车派送',
        '两者均运至目的国指定地，但 DAP 进口清关及关税 VAT 归买方，DDP 则连进口清关与税费全归卖方'
      ],
      ans: 3,
      exp: '依据 ICC Incoterms 2020：DAP 与 DDP 均由卖方包运到目的国指定地点（到达运输工具上交货、不负责卸货），核心分界在于目的国进口清关、关税及进口 VAT——DAP 归买方，DDP 全归卖方。若买家坚持门到门但你不熟目的国税务合规，优先引导改签 DAP。',
      terms: ['dap', 'ddp', 'vat_eu']
    },
    {
      id: 'q2104', ch: 5, mod: 'm1', type: 'single', diff: '中',
      q: '在现行 Incoterms 2020 全部 11 个贸易术语中，**唯一**要求卖方把货送到目的地并且**负责把货从运输工具上卸下来**才算完成交货的术语是？',
      options: ['DDP（完税后交货）', 'DAP（目的地交货）', 'DPU（卸货地交货）', 'CIP（运费和保险费付至）'],
      ans: 2,
      exp: 'DPU（Delivered at Place Unloaded，取代了旧版的 DAT）是 ICC Incoterms 2020 中唯一把“目的地卸货费用与卸货磕碰风险”划给卖方的条款（但目的国进口清关与关税仍归买方）。出口大型重机若客户要求 DPU，务必先向当地代理核实吊车/叉车卸货费并买足卸货险。',
      terms: ['dpu', 'dap', 'incoterms']
    },
    {
      id: 'q2105', ch: 5, mod: 'm1', type: 'single', diff: '中',
      q: '出口木材、钢坯或大型无集装箱散杂货时偶尔会用到 FAS（装运港船边交货）。FAS 与 FOB 的核心差别在于？',
      options: [
        'FAS 要求卖方承担至目的港的主运费但不含保险，FOB 仅负责装运港交货且国际海运费归买方',
        'FAS 仅适用于集装箱整柜海运并含起运港装船费，FOB 则仅适用于传统件杂货且不含出口报关',
        'FAS 交货至装运港大船船边泊位或驳船边即转风险，装船费归买方；FOB 须卖方将货装上大船',
        'FAS 由买方办理装运港出口报关并承担码头装船费，FOB 则由卖方办出口报关并将货装上大船'
      ],
      ans: 2,
      exp: '依据 ICC Incoterms 2020，FAS 与 FOB 均适用于海运及内河水运，且均由卖方办理出口报关，核心差别就在“把货装上大船”这一步：FAS 放到大船船边泊位或驳船边即完成交货并转移风险，FOB 则须将货装上买方指定船只（甲板/船舱内）才完成交货。普通集装箱货不适用 FAS。',
      terms: ['fas', 'fob', 'incoterms']
    },
    {
      id: 'q2106', ch: 5, mod: 'm1', type: 'single', diff: '中', hot: true,
      q: '对比 CIP（运费和保险费付至）与 CIF（成本、保险费加运费），Incoterms 2020 对两者**默认最低投保级别**做出了关键区分，正确的是？',
      options: [
        'CIF 由卖方代买协会 B 险（水渍险），CIP 则仅含国际运费、默认无需卖方代办运输保险',
        'CIF 默认须投保最高级别 A 险（一切险），而 CIP 因多用于空运默认仅需投保 C 险',
        'CIF 与 CIP 默认最低投保级别相同，均只需按协会货物条款 C 险（平安险）投保即可',
        'CIF 默认最低投保 C 险（平安险），而 CIP 默认提高至最高级别 A 险（一切险）'
      ],
      ans: 3,
      exp: '这是 ICC Incoterms 2020 相对 2010 版最重要的修订之一：除非合同另有约定，CIF 默认最低投保协会货物条款（C）险（平安险），而 CIP 因多用于高价值制成品空运、铁路及集装箱多式联运，规则将默认最低投保级别提高至协会货物条款（A）险（一切险，承保范围更广、保费略高），报价时保费率切莫漏算。',
      terms: ['cip', 'cif', 'incoterms']
    },
    {
      id: 'q2107', ch: 5, mod: 'm1', type: 'single', diff: '中', hot: true,
      q: '在 CPT（运费付至）条款下，一票从深圳空运至法兰克福的货物在深圳机场交给第一承运人（航空公司）后，飞到半路因意外受损。依法该损失风险应由谁承担？',
      options: [
        '由卖方承担，因 CPT 下卖方支付至法兰克福的空运费，风险随运费承担至目的机场',
        '由卖方与起运地货代连带承担，须待货物抵达法兰克福机场完成卸货后风险才转买方',
        '由买方承担，因 CPT 属装运合同，货物在深圳机场交予第一承运人时风险即已转移',
        '由买卖双方各担一半，因 CPT 属于装运与到达过渡条款，航程中风险按协议均摊'
      ],
      ans: 2,
      exp: '新手最容易把“谁付运费”和“谁担风险”混为一谈！在 C 组四术语（CFR、CIF、CPT、CIP）中，费用界限与风险界限是分离的：卖方支付至目的港/目的地的主运费，但货物灭失损坏风险早在起运港装船或起运地货交第一承运人时就已转移给买方。',
      terms: ['cpt', 'cip', 'cfr']
    },
    {
      id: 'q2108', ch: 5, mod: 'm1', type: 'single', diff: '易',
      q: '一位欧美老客户在邮件里说：“Please quote DDU Hamburg.” 外贸 SOHO 拟定正式合同和报价单时，最规范专业的写法是？',
      options: [
        '直接转为 DDP Hamburg 报价，默认将德国进口清关与 VAT 一并计入单价省去沟通',
        '说明 DDU 已由 DAP 替代，合同规范写为 DAP Hamburg (Incoterms 2020)',
        '在合同中沿用 DDU Hamburg 即可，因国际惯例自动按最新 Incoterms 2020 解释',
        '建议改签 CIF Hamburg，因 DDU 在现行海运术语中已与 CIF 合并为同一交货标准'
      ],
      ans: 1,
      exp: '实务中不少老买家仍习惯口头说 DDU（Delivered Duty Unpaid，Incoterms 2000 旧版术语），其权责在 Incoterms 2010 及现行 Incoterms 2020 中已由 DAP 替代。礼貌说明并规范写为 `DAP Hamburg (Incoterms 2020)`（同时明确目的国进口清关和关税归买方），既显专业又能杜绝争议。',
      terms: ['ddu', 'dap', 'incoterms']
    },
    {
      id: 'q2109', ch: 5, mod: 'm1', type: 'single', diff: '中',
      q: '在 DAP（目的地交货）合同下，货物顺利运抵买方目的国港口，但因为买方自己迟迟没办好进口许可证、不交进口关税导致集装箱卡在码头产生 15 天高额滞港费。这笔风险与滞港费原则上由谁负责？',
      options: [
        '由买方承担，因买方未履行进口清关与缴税义务导致无法交付的延误风险与滞港费提前转由买方承担',
        '由卖方承担，因 DAP 属到达类合同，只要货物尚未送到买方仓库，目的港一切滞港费均归卖方',
        '由目的港船公司与承运人免除或承担，因集装箱滞留码头期间承运人负有免费保管及代办清关义务',
        '由买卖双方按 50% 均摊，因 Incoterms 2020 未就 DAP 下买方延迟清关的费用归属作明确划分'
      ],
      ans: 0,
      exp: '虽然 DAP 风险通常在货物运抵约定目的地、于到达运输工具上准备卸载交付给买方时转移，但 ICC Incoterms 2020 明确规定：买方负有及时办理目的国进口清关与缴税的义务；若因买方未履行进口清关义务导致无法按时交付，由此产生的额外滞港费用与灭失损坏风险提前转由买方承担。',
      terms: ['dap', 'demurrage', 'incoterms']
    },
    {
      id: 'q2110', ch: 5, mod: 'm1', type: 'single', diff: '中',
      q: '以下 4 组 Incoterms 2020 术语中，哪一组**全部适用于**空运、中欧班列铁路、海运及多式联运（即“全运输方式通用组”）？',
      options: [
        'FCA、CPT、CIP、DAP、DPU',
        'FOB、CFR、CIF、FAS、FCA',
        'EXW、FCA、CIF、DPU、DDP',
        'FAS、CPT、CIP、DAP、DDP'
      ],
      ans: 0,
      exp: 'ICC Incoterms 2020 共 11 个术语分为两大阵营：仅限海运及内河水运的 4 个术语为 FAS、FOB、CFR、CIF；适用于任何单一或多种运输方式的 7 个通用术语为 EXW、FCA、CPT、CIP、DAP、DPU、DDP。只要选项中混入了 FAS、FOB、CFR 或 CIF，就不属于全运输方式通用组。',
      terms: ['incoterms', 'fca', 'cpt', 'dap']
    },
    {
      id: 'q2111', ch: 5, mod: 'm1', type: 'single', diff: '中',
      q: '如果买家要求走“中欧班列”从西安直达德国杜伊斯堡，希望你包铁路运费但不包德国进口清关关税，你应选用哪一个术语最准确？',
      options: [
        'EXW Xi’an 或 FCA Duisburg',
        'CPT Duisburg 或 CIP Duisburg',
        'FOB Duisburg 或 FAS Duisburg',
        'CFR Duisburg 或 CIF Duisburg'
      ],
      ans: 1,
      exp: '铁路运输没有大船，不能套用海运专属的 FOB、FAS、CFR 或 CIF！卖方包中欧班列铁路运费至杜伊斯堡应报 CPT Duisburg，若同时代买运输险（Incoterms 2020 下默认为一切险）则报 CIP Duisburg。',
      terms: ['cpt', 'cip', 'cr_express']
    },
    {
      id: 'q2112', ch: 5, mod: 'm1', type: 'single', diff: '难',
      q: '某新买家坚持要做“EXW 工厂交货”，又要求你方出具以你公司抬头的正规出口退税报关单。在实务中容易踩什么坑，SOHO 应如何合规引导？',
      options: [
        '可接受 EXW 并由买方货代以货代抬头统一报关，我方事后凭收汇水单与工厂专票直接申报出口退税',
        '可先按 EXW 发货不办理报关单，待买方在目的国完成进口清关后凭国外进口税单向国内申请退税',
        'EXW 虽由买方安排拖车，但按 Incoterms 2020 出口报关仍默认归卖方，直接按 EXW 签约即可退税',
        'EXW 由买方自理出口报关易缺合规报关与运输单证影响退税，宜引导改为 FCA 或 FOB 由我方报关'
      ],
      ans: 3,
      exp: 'EXW 下买方负责提货与出口报关，若买方货代不配合以我方抬头规范报关或无法提供完整运输备案单证，将直接影响出口退税条件。EXW 与 `FCA 卖方工厂` 或 `FCA 起运港货代仓` / `FOB` 相比增加成本极小，却能让我方合法掌控出口报关与退税单证，比 EXW 合规得多。',
      terms: ['exw', 'fca', 'tax_rebate']
    },
    {
      id: 'q2113', ch: 5, mod: 'm1', type: 'single', diff: '中',
      q: '在 Incoterms 2020 下，当买方使用 FCA 术语购买海运集装箱货、同时以信用证（L/C）付款（信用证要求提交“已装船海运提单 On-Board B/L”）时，规则新增了一项什么实用机制？',
      options: [
        '规定 FCA 搭配信用证使用时，卖方凭货代出具的普通收货收据即可强制要求开证行无条件付款',
        '将 FCA 下海运订舱义务改由卖方全权承担，从而由卖方直接向船公司申领正本已装船提单',
        '允许双方约定由买方指示承运人在货装船后向卖方签发“已装船海运提单”，便于向银行交单结汇',
        '明确禁止 FCA 与信用证组合使用，凡涉及集装箱海运信用证结算一律强制改回 FOB 条款'
      ],
      ans: 2,
      exp: '这是 ICC Incoterms 2020（FCA A6/B6 条款）专门为“集装箱 + FCA + L/C”场景增设的亮点机制：过去卖方担心提前交堆场拿不到已装船提单（On-Board B/L）交银行议付而不敢用 FCA，2020 版明确允许买卖双方约定由买方指示其承运人在装船后直接向卖方签发已装船海运提单用于交单结汇。',
      terms: ['fca', 'lc', 'bl']
    },
    {
      id: 'q2114', ch: 5, mod: 'm1', type: 'single', diff: '易',
      q: '以下按“卖方承担的责任与风险由轻到重”排序，完全正确的是？',
      options: [
        'EXW < FCA < DAP < DPU < DDP',
        'EXW < DAP < FCA < DDP < DPU',
        'FCA < EXW < DPU < DAP < DDP',
        'DDP < DPU < DAP < FCA < EXW'
      ],
      ans: 0,
      exp: '按卖方义务与风险由轻到重排列：EXW 卖方最轻（厂门口交货不管出口报关）；FCA / FOB 卖方负责出口报关与国内交货段；DAP 管到目的国指定地（不卸货不管进口税）；DPU 还须在目的地负责卸货；DDP 责任最重（还要包目的国进口清关与全部关税、进口 VAT）。',
      terms: ['exw', 'fca', 'dap', 'dpu', 'ddp']
    },
    {
      id: 'q2115', ch: 5, mod: 'm1', type: 'single', diff: '中',
      q: '在 DAP / DPU / DDP 三种“到达类合同（D 组）”中，与 FOB / CIF / CPT / CIP 最本质的区别在于？',
      options: [
        'D 组只适用于空运与国际快递门到门小包，无法用于整柜海运或中欧班列大宗货运',
        'D 组属到货合同，货物运抵目的国指定地点交付前在途灭失风险始终由卖方承担',
        'D 组仅要求卖方垫付至目的地的国际运费，货物一旦离开起运港风险即转移给买方',
        'D 组下无论 DAP、DPU 还是 DDP，均由卖方包办目的国进口清关并缴纳全部关税'
      ],
      ans: 1,
      exp: 'FOB 及 C 组（CFR/CIF/CPT/CIP）均属“装运合同”，风险在起运地装船或交第一承运人时即转给买方；D 组（DAP/DPU/DDP）属“到达合同”，货物运抵目的国指定地点交付前的全程在途灭失损坏风险一直压在卖方肩上（半路出事可能既收不到款还面临逾期交货违约），因此做 D 组卖方务必自买足额全程货运一切险。',
      terms: ['dap', 'dpu', 'ddp', 'cif']
    },
    {
      id: 'q2116', ch: 5, mod: 'm1', type: 'judge', diff: '易',
      q: '【判断题】按照 Incoterms 2020，空运和中欧班列铁路货不应该写 FOB 或 CIF，规范做法是选用 FCA、CPT 或 CIP。',
      options: ['正确', '错误'],
      ans: 0,
      exp: '正确！ICC Incoterms 2020 明确限定 FOB、CFR、CIF、FAS 仅适用于海运与内河水运，空运、铁路和快递应选用全运输方式通用的 FCA、CPT、CIP 或 DAP 等术语。',
      terms: ['fca', 'cpt', 'cip', 'incoterms']
    },
    {
      id: 'q2117', ch: 5, mod: 'm1', type: 'judge', diff: '易',
      q: '【判断题】DAP 与 DDP 的区别仅仅在于名字不同，DAP 下卖方同样必须替买家缴纳目的国进口关税和增值税。',
      options: ['正确', '错误'],
      ans: 1,
      exp: '错误！依据 ICC Incoterms 2020，DAP 不含目的国进口清关与税费（由买方办理和承担）；只有 DDP 才要求卖方包办目的国进口清关并缴纳全部进口关税和 VAT。',
      terms: ['dap', 'ddp', 'vat_eu']
    },
    {
      id: 'q2118', ch: 5, mod: 'm1', type: 'judge', diff: '中',
      q: '【判断题】在 Incoterms 2020 中，CIP 默认要求卖方投保最高级别的 A 险（一切险），而 CIF 默认只要求投保最低级别的 C 险（平安险）。',
      options: ['正确', '错误'],
      ans: 0,
      exp: '正确！这是 ICC Incoterms 2020 的核心修订之一，做 CIP 报价算保费时必须按协会货物条款（A）险（一切险）费率测算，不能套用最低平安险费率（合同另有书面约定除外）。',
      terms: ['cip', 'cif', 'incoterms']
    },
    {
      id: 'q2119', ch: 5, mod: 'm1', type: 'judge', diff: '中',
      q: '【判断题】DPU（卸货地交货）要求卖方在目的地把货物从卡车或船上安全卸下才算交货，但目的国进口清关和进口关税仍然由买方负责。',
      options: ['正确', '错误'],
      ans: 0,
      exp: '正确！ICC Incoterms 2020 下 DPU 管“送到指定目的地 + 卸货”，但目的国进口清关与进口关税仍归买方（只有 DDP 才由卖方承担进口清关与税费）。',
      terms: ['dpu', 'ddp']
    },
    {
      id: 'q2120', ch: 5, mod: 'm1', type: 'multi', diff: '中',
      q: '【多选题】关于 Incoterms 2020 中的 FCA（货交承运人），下列说法正确的有？',
      options: [
        '适用于海运集装箱、空运、铁路及多式联运',
        '货交承运人之后，国际主运费与运输风险归买方承担',
        '在卖方工厂交货时，卖方负责装车；在货代仓等其他地点交货时，卖方运到但不负责卸车',
        '由卖方负责办理中国出口报关手续，方便外贸企业合规衔接出口退税'
      ],
      ans: [0, 1, 2, 3],
      exp: '以上表述全部精准概括了 ICC Incoterms 2020 中 FCA 的核心规则，是集装箱和空铁联运中极受推崇的现代标准术语。',
      terms: ['fca', 'incoterms', 'tax_rebate']
    },
    {
      id: 'q2121', ch: 5, mod: 'm1', type: 'multi', diff: '中',
      q: '【多选题】下列哪些 Incoterms 2020 术语属于“卖方付国际主运费、但货物在途灭失风险却在起运地就已转给买方”的装运合同？',
      options: ['CIF', 'CFR', 'CPT', 'CIP'],
      ans: [0, 1, 2, 3],
      exp: 'C 组四大术语（CFR、CIF、CPT、CIP）的共同特征就是“费用界限延伸至目的港/目的地，风险界限仍停留在起运港装船或起运地交第一承运人处”，务必牢记。',
      terms: ['cfr', 'cif', 'cpt', 'cip']
    },
    {
      id: 'q2122', ch: 5, mod: 'm1', type: 'multi', diff: '难',
      q: '【多选题】若海外买家要求你报 D 组术语（DAP / DPU / DDP），SOHO 签约报价前必须提前核实并算清哪些核心风控项？',
      options: [
        '写明若因买方拖延清关（DAP/DPU）或拒收导致的目的港滞港费、滞箱费由买方承担',
        '若报 DDP，须提前核准目的国 HS 关税税率、进口 VAT 税率及卖方是否具备当地进口清关资质，切忌盲目拍脑袋估算',
        '若报 DPU，须提前向目的港代理核实当地重机卸货/叉车费用及卸货责任险',
        '因全程运输风险都在卖方身上，必须自己足额投保全程货运一切险'
      ],
      ans: [0, 1, 2, 3],
      exp: 'D 组属于“到达类合同”，卖方全程背负在途风险与目的地履约责任，以上四类风控要点任何一环未提前锁死，单票亏损都可能超过整单货值。',
      terms: ['dap', 'dpu', 'ddp', 'demurrage', 'detention']
    },
    {
      id: 'q2123', ch: 5, mod: 'm1', type: 'calc', diff: '中',
      q: '【情景计算】一笔 1,000 件的空运订单拟报 FCA 深圳货代仓。含税采购价 113 元/件（教学假设适用 13% 增值税率及 13% 退税率，实际以官方最新为准），送货至货代仓卡车费+报关本地杂费共 8,000 元。SOHO 本单设定目标销售毛利率 20%（`毛利率 = 毛利 ÷ 售价`，教学假设），按汇率 7.20（教学假设）测算，每件 FCA 美元报价应为多少？',
      options: ['USD 18.75', 'USD 20.00', 'USD 16.67', 'USD 18.00'],
      ans: 0,
      exp: '单件退税 = 113 ÷ 1.13 × 0.13 = 13 元 → 单件净采购 = 100 元；单件分摊本地运杂报关费 = 8,000 ÷ 1,000 = 8 元 → 单件综合成本 = 108 元；实现本单 20% 销售毛利率的人民币售价 = 108 ÷ (1 − 20%) = 135 元；折合美元 = 135 ÷ 7.20 = USD 18.75/件。',
      terms: ['fca', 'tax_rebate', 'gross_margin']
    },
    {
      id: 'q2124', ch: 5, mod: 'm1', type: 'calc', diff: '易',
      q: '【情景计算】某票货 FOB 总价 USD 24,000，海运费 USD 2,200，货运保险 USD 140，目的港拆提送至买家仓库费 USD 1,460，目的国进口关税与 VAT 预计 USD 2,800（以上费用均为教学假设）。若分别报 DAP（不含进口税）与 DDP（含进口税），两组总价分别是多少？',
      options: [
        'DAP USD 30,600；DDP USD 30,600',
        'DAP USD 26,340；DDP USD 27,800',
        'DAP USD 26,200；DDP USD 29,000',
        'DAP USD 27,800；DDP USD 30,600'
      ],
      ans: 3,
      exp: 'DAP 含至买家仓前全部运杂险但不含目的国进口税 = 24,000 + 2,200 + 140 + 1,460 = USD 27,800；DDP 在 DAP 基础上再加上目的国进口关税与 VAT = 27,800 + 2,800 = USD 30,600。',
      terms: ['dap', 'ddp', 'fob', 'vat_eu']
    },
    {
      id: 'q2125', ch: 5, mod: 'm1', type: 'calc', diff: '易',
      q: '【情景计算】一台大型商用设备原报 DAP 买家工厂价 USD 45,000。买家要求改为 DPU（须卖方负责到厂后安排吊机卸货并承担卸货风险），经目的国代理书面报价：吊机卸货费 USD 850 + 卸货险 USD 150（教学假设）。则 DPU 报价至少应调整为多少美元？',
      options: ['USD 45,850', 'USD 46,000', 'USD 44,000', 'USD 45,150'],
      ans: 1,
      exp: 'DPU 比 DAP 多了“目的地卸货费 + 卸货风险保费”，公式：DPU = DAP + 卸货费 + 卸货险 = 45,000 + 850 + 150 = USD 46,000。',
      terms: ['dpu', 'dap']
    },
    {
      id: 'q2126', ch: 5, mod: 'm1', type: 'calc', diff: '难',
      q: '【情景计算】空运出口德国，已知 FCA 上海机场总价 EUR 18,000，至法兰克福空运费 EUR 1,600。买家要求改报 CIP（按 Incoterms 2020 投保一切险，以 CIP 110% 投保，教学假设保费率 0.5%）。按公式 `CPT = FCA + 运费`、`CIP = CPT ÷ (1 − 1.1 × 费率)` 计算，CPT 与 CIP 总价约是多少欧元？',
      options: [
        'CPT EUR 19,600.00；CIP EUR 19,708.40',
        'CPT EUR 19,600.00；CIP EUR 19,698.00',
        'CPT EUR 18,000.00；CIP EUR 19,600.00',
        'CPT EUR 19,600.00；CIP EUR 20,100.00'
      ],
      ans: 0,
      exp: 'CPT = 18,000 + 1,600 = EUR 19,600.00；分母 = 1 − 1.1 × 0.005 = 0.9945；CIP = 19,600 ÷ 0.9945 ≈ EUR 19,708.40（验算：保费 19,708.40 × 1.1 × 0.005 ≈ 108.40，19,600 + 108.40 = 19,708.40）。',
      terms: ['cpt', 'cip', 'fca']
    },
    {
      id: 'q2127', ch: 5, mod: 'm1', type: 'calc', diff: '易',
      q: '【情景计算】一批散杂工程钢构原报 FAS 装运港船边交货总价 USD 50,000，已知码头船边吊装上大船及理舱费为 USD 1,200（教学假设）。若买家要求改为 FOB 装运港船上交货，保持利润不变，FOB 总价应报多少美元？',
      options: ['USD 52,400', 'USD 48,800', 'USD 51,200', 'USD 50,000'],
      ans: 2,
      exp: 'FAS 交在船边，FOB 须装上大船，因此 FOB = FAS + 装船吊装理舱费 = 50,000 + 1,200 = USD 51,200。',
      terms: ['fas', 'fob']
    },
    {
      id: 'q2128', ch: 5, mod: 'm1', type: 'calc', diff: '中',
      q: '【情景计算】多币种报价：出口法国一单，扣除退税并加上国内拖车港杂报关费后的人民币综合总成本为 120,000 元。SOHO 本单设定目标销售毛利率 20%（教学假设），银行欧元现汇买入价按 7.50（教学假设）测算，FOB 欧元总报价应定为多少？',
      options: ['EUR 21,500', 'EUR 19,200', 'EUR 20,000', 'EUR 16,000'],
      ans: 2,
      exp: '实现 20% 销售毛利率的人民币总售价 = 120,000 ÷ (1 − 20%) = 150,000 元；按欧元买入价 7.50 折算 = 150,000 ÷ 7.50 = EUR 20,000（若错用成本×1.2 算得 EUR 19,200，对应销售毛利率仅 16.67%）。',
      terms: ['fob', 'gross_margin', 'fx_settlement']
    },
    {
      id: 'q2129', ch: 5, mod: 'm1', type: 'calc', diff: '易',
      q: '【情景计算】对日出口报 FOB 日元总价 JPY 3,000,000。报价时银行牌价 100 日元 = 4.80 人民币（教学假设），两月后收汇结汇时跌至 100 日元 = 4.60 人民币。仅因日元贬值，人民币结汇收入减少了多少元？',
      options: ['9,000 元', '12,000 元', '3,000 元', '6,000 元'],
      ans: 3,
      exp: '原预期折人民币 = (3,000,000 ÷ 100) × 4.80 = 144,000 元；实际结汇 = 30,000 × 4.60 = 138,000 元；汇兑损失 = 144,000 − 138,000 = 6,000 元。非美小币种波动大，报价务必设汇率重核条款或适当保守取值。',
      terms: ['fx_settlement', 'validity']
    },
    {
      id: 'q2130', ch: 5, mod: 'm1', type: 'calc', diff: '难', hot: true,
      q: '【情景计算】报价底线测算（最低可接受价）：某 400 台 FOB 订单，含税采购 339 元/台（教学假设适用 13% 增值税与 13% 退税，以官方最新为准），国内拖车港杂报关费 6,400 元，预计验货及银行杂费 3,200 元。本单设定的目标毛利率底线为 10%（教学假设，具体行业因品类与周转率而异），结汇汇率按 7.20（教学假设）测算。请问单台“最低可接受 FOB 美元价”是多少？',
      options: ['USD 49.50', 'USD 50.00', 'USD 45.00', 'USD 52.00'],
      ans: 1,
      exp: '单台退税 = 339 ÷ 1.13 × 0.13 = 39 元 → 单台净采购 = 300 元；单台分摊全部杂费 = (6,400 + 3,200) ÷ 400 = 24 元 → 单台综合成本 = 324 元；守住本单设定的目标毛利率底线 10%（教学假设，并非全行业一刀切红线，大宗标品与定制小单差异较大）对应人民币最低价 = 324 ÷ (1 − 10%) = 360 元；折算美元 = 360 ÷ 7.20 = USD 50.00/台。',
      terms: ['fob', 'gross_margin', 'tax_rebate']
    },
    {
      id: 'q2201', ch: 1, mod: 'm2', type: 'single', diff: '易', hot: true,
      q: '计划把一款 230V 商用小家电卖往德国、法国等欧盟市场，以办理时现行规定为准按欧盟官方现行指令（具体以欧盟官方公报 EUR-Lex 最新为准），通常最核心需要核查哪组基础准入合规项？',
      options: [
        'CE 安全与电磁兼容（LVD/EMC）+ RoHS 限害环保 + WEEE 标识与欧盟合规标签',
        '美国 UL/FCC 认证 + 欧盟 FORM E 优惠产地证，贴英文电压铭牌即可直接清关上架',
        '仅需在产品外箱印制 CE 字母标志并附工厂自检报告，无需核验指令标准及 WEEE 标识',
        '中国 3C 强制安全认证 + 中文出厂合格证，凭原产地证 CO 即可免检进入欧盟销售'
      ],
      ans: 0,
      exp: '请核对现行规定（以欧盟官方公报 EUR-Lex 最新规定为准）：欧盟对带电商品实行严格的市场准入与事后抽查（涵盖 LVD/EMC/RoHS/WEEE 及欧盟通用产品安全法规 GPSR 对欧盟责任人/合规标签的要求）。接欧盟单前务必核实工厂证书有效性、型号覆盖范围并按规印制标签。',
      terms: ['ce_cert', 'rohs', 'weee']
    },
    {
      id: 'q2202', ch: 1, mod: 'm2', type: 'single', diff: '中',
      q: '出口欧盟的带塑料外壳和橡胶密封圈的厨房用品，欧洲买家来信索要“REACH 检测报告”，该法规主要审查什么？（以办理时现行规定为准，以欧洲化学品管理局 ECHA 最新清单为准）',
      options: [
        '审查产品是否符合欧盟最低能效等级要求及报废后的电子垃圾回收拆解比例',
        '审查产品外箱承重强度、跌落抗压性能及欧盟集装箱运输包装尺寸合规性',
        '审查带电厨房器具的额定电压、绝缘耐压安全及运行时的电磁辐射干扰水平',
        '审查塑料、涂层、橡胶等材料中是否超标含有高度关注化学物质（SVHC）及受限物质'
      ],
      ans: 3,
      exp: '请核对现行规定（以欧洲化学品管理局 ECHA 官方最新清单为准）：REACH（特别是持续更新的 SVHC 高度关注物质清单及附录 XVII 受限物质）审查化学材质安全；若涉及食品接触还须额外关注欧盟食品接触法规（如 EC 1935/2004 及德国 LFGB）。报价前务必确认买家所需报告类别与检测费归属。',
      terms: ['reach', 'rohs']
    },
    {
      id: 'q2203', ch: 1, mod: 'm2', type: 'single', diff: '易',
      q: '向美国市场出口带开关电源或 Wi-Fi/蓝牙模块的电子产品，以办理时现行规定为准按美国官方及主流安规通行要求（具体以美国 FCC 及 OSHA NRTL 官方最新规定为准），通常需要重点核查哪两类合规？',
      options: [
        'FCC 电磁兼容/无线电合规（无线模块常需 FCC ID）与 UL / ETL 电气安规',
        '美国 FDA 食品接触级迁移测试报告与欧盟 EORI 进口企业海关清关编码',
        '欧盟 CE 指令符合性（LVD/EMC）与 RoHS 限害物质环保检测报告',
        '日本强制 PSE 认证与沙特 SABER 平台装运前产品符合性证书（PCoC）'
      ],
      ans: 0,
      exp: '请核对现行规定（以美国联邦通信委员会 FCC 及 OSHA 认可国家测试实验室 NRTL 最新标准为准）：美国电子设备防电磁干扰与无线射频看 FCC（带蓝牙/Wi-Fi 模块通常需办 FCC ID，周期与费用更高），电气防火防触电看 UL/ETL（商超及商用工程渠道常硬性要求），且美国电网为 120V/60Hz 美标插头。',
      terms: ['fcc', 'ul_cert']
    },
    {
      id: 'q2204', ch: 1, mod: 'm2', type: 'single', diff: '中',
      q: '出口食品接触类厨具（如不锈钢保温杯、硅胶烤盘）到美国，买家询问是否符合 FDA 标准。以下哪项认知最准确严谨？（以办理时现行规定为准，以美国 FDA 官网最新指引为准）',
      options: [
        '仅带电加热的厨房电器归 FDA 监管，纯不锈钢或硅胶厨具只需符合美国海关原产地标识',
        '只要国内工厂出具英文材质成分承诺书并加盖公章，即等效通过美国 FDA 食品接触合规',
        '所有出口美国的锅具杯壶均须向 FDA 申领类似药品的官方红头“预上市审批证书”',
        '普通食品接触材质通常无需 FDA 预上市审批，须符合 21 CFR 限量并经权威实验室检测'
      ],
      ans: 3,
      exp: '请核对现行规定（以美国 FDA 官网 21 CFR 食品接触材料法规指引为准）：外贸常见误区是以花钱买“FDA 红头审批证”为荣，实际上 FDA 对普通厨具餐具不颁发此类审批证书，真正有效的是符合 FDA 21 CFR 对应材质安全限量、由第三方权威实验室（如 SGS 等）出具的材质迁移测试报告。',
      terms: ['fda', 'sgs_bv']
    },
    {
      id: 'q2205', ch: 1, mod: 'm2', type: 'single', diff: '中', hot: true,
      q: '接到日本买家的商用小家电询盘，在技术与准入核对上，必须最先卡死哪两项日本特有硬门槛？（以办理时现行规定为准，以日本经济产业省 METI 最新规定为准）',
      options: [
        '120V/60Hz 电压配美标三脚插头，以及美国 UL 安规报告加 RCEP 原产地证明',
        '230V/50Hz 电压配英标三脚插头，以及中国 3C 强制认证互认书即可免检入关',
        '100V 电压（东 50Hz / 西 60Hz）双扁插头，以及日本强制 PSE 认证与 METI 备案',
        '220V/50Hz 电网适配配欧标圆脚插头，以及欧盟 CE 与 RoHS 环保符合性声明'
      ],
      ans: 2,
      exp: '请核对现行规定（以日本经济产业省 METI《电气用品安全法》最新规定为准）：日本民用/轻商电网为 100V（关东 50Hz / 关西 60Hz）双扁插头，国内 220V 机器发去根本无法正常运转；且 PSE 属日本法定强制准入（分圆形 PSE 与菱形特定电气用品 PSE），须由日本本土进口商完成 METI 备案。',
      terms: ['pse']
    },
    {
      id: 'q2206', ch: 11, mod: 'm2', type: 'single', diff: '中', hot: true,
      q: '一笔发往沙特阿拉伯的五金机电大单已经快装船了，货代紧急提醒“还没在沙特 SABER 系统申请装运证书（SCoC）”。此时 SOHO 必须？',
      options: [
        '将贸易方式改报为样品件或暂缓在商业发票注明 HS 编码，待货到吉达港后再由清关行补录',
        '立即暂停装船！须在出运前办妥 SABER 平台 PCoC 与当批次 SCoC，避免无证拒关罚款退运',
        '先按原船期装船出运，利用海上约 25 天航程在目的港抵港前补办 SABER 装运证书',
        '由国内工厂出具英文质量合格证并经贸促会盖章认证，在沙特海关可替代 SABER 证书清关'
      ],
      ans: 1,
      exp: '请核对现行规定（以沙特标准局 SASO / SABER 平台官方最新规定为准）：中东（如沙特 SABER）与非洲多国（如尼日利亚 SONCAP、肯尼亚 PVoC）实行严格的装船前符合性认证制度，须在出运前完成产品证书（PCoC）与当批次装运证书（SCoC），绝不能先发后补，否则面临拒关、高额滞港罚款甚至强制退运。',
      terms: ['saber']
    },
    {
      id: 'q2207', ch: 1, mod: 'm2', type: 'single', diff: '中',
      q: '向马来西亚出口带插头的商用厨房电器，除 220–240V/50Hz 电压与英标 BS 1363 三脚插头外，清关前还须提前与买家确认哪项当地准入要求？（以办理时现行规定为准，以马来西亚能源委员会 ST 及 SIRIM 官方最新为准）',
      options: [
        '是否已办理沙特 SABER 装运证书与中东海湾地区 G-Mark 认证，以便在东南亚口岸互认',
        '是否属受管制电器目录，需由当地买家办理 SIRIM / ST 进口批准（COA）及配套 IEC 报告',
        '只要办理了中国—东盟 FORM E 原产地证，马来西亚海关即可自动豁免电器安规与 SIRIM 核验',
        '只需在机身粘贴欧盟 CE 与 WEEE 标志，马来西亚海关对 BS 1363 插头以外的电器不设额外批准'
      ],
      ans: 1,
      exp: '请核对现行规定（以马来西亚能源委员会 ST 及 SIRIM 官方最新管制目录为准）：出口东南亚电器（如马来西亚 SIRIM/ST COA、印尼 SNI、泰国 TISI）前，务必核实目标型号是否属受管制品类、买家是否具备当地进口许可资质及所需 IEC 测试报告，不可把关税优惠原产地证与安全准入混为一谈。',
      terms: ['sirim', 'bs1363']
    },
    {
      id: 'q2208', ch: 1, mod: 'm2', type: 'single', diff: '中',
      q: '向英国出口工业及消费品时，关于英国脱欧后的 UKCA 与 CE 标志使用，最严谨的实操习惯是？（以办理时现行规定为准，以英国政府 GOV.UK 最新公告为准）',
      options: [
        '在英国海关清关阶段无需任何安全合格标志，仅在货物上架英国线下商超前由零售商自行补贴',
        '脱欧后英国已完全回归欧盟统一监管框架，只需按德法标准印制 CE 无需再核查英国专项公告',
        '核查品类最新英国官方公告（多类品类延续无限期承认 CE），并与英国买家书面确认铭牌标样',
        '脱欧后英国已全面禁止 CE 标志，所有出口英国的商品一律只能单印 UKCA 且不可并印 CE'
      ],
      ans: 2,
      exp: '请核对现行规定（以英国政府 GOV.UK 最新官方公告为准）：英国对多类工业与常规消费品延续无限期承认 CE 标志，但部分医疗器械、建筑产品等特殊品类仍有专项规则。切忌死背旧传言，最稳妥做法是核查 GOV.UK 最新品类公告并与英国持证进口商书面确认最终铭牌标签样稿（单标或双标）。',
      terms: ['ukca', 'ce_cert']
    },
    {
      id: 'q2209', ch: 1, mod: 'm2', type: 'single', diff: '中',
      q: '关于出口欧盟常提到的 EPR（如德国包装法 LUCID、法国包装/电器回收），在常规 B2B FOB/CIF 贸易模式下，法定注册与缴费主体通常是？（以办理时现行规定为准，以德国 ZSVR/LUCID 及欧盟环保法规口径为准）',
      options: [
        '由承运该批货物的国际船公司或目的港清关代理按提单箱量统一代缴并归属其名下注册',
        'EPR 仅针对年进口额超 100 万欧元的大型跨国企业，中小外贸订单与包装箱均豁免注册',
        '无论 B2B 批单还是跨境直发，中国出口工厂或 SOHO 均须在欧盟 27 国全部完成 EPR 注册',
        '常规 B2B（FOB/CIF/DAP）由欧盟本土进口商负责，跨境直发终端（B2C/DDP）才须中国卖家注册'
      ],
      ans: 3,
      exp: '请核对现行规定（以德国中央包装登记处 ZSVR/LUCID 及欧盟各成员国 EPR 官方规定为准）：常规 B2B 一般贸易（FOB/CIF/DAP）下，首次将商品投放欧盟市场的“欧盟本土进口商/品牌方”通常为 EPR 法定责任主体；中国卖家直接向欧盟终端消费者跨境直发（B2C 电商或 DDP 直发）才须自行注册缴费。签约时宜写清责任边界并配合提供包装材质说明与 WEEE 标识。',
      terms: ['epr', 'weee', 'b2b_b2c']
    },
    {
      id: 'q2210', ch: 11, mod: 'm2', type: 'single', diff: '易',
      q: '发往欧盟国家（如德国、荷兰、意大利）的商业海运货或商业样品快递，制单时务必向欧洲买家索取并填在商业发票上的关键海关号码是？（以办理时现行规定为准，以欧盟海关法典 UCC 规定为准）',
      options: [
        '买家的 SWIFT 银行国际代码及境外付汇银行分行号',
        '买家的 EORI 号（欧盟企业清关编码）及 VAT 税号',
        '买家的欧盟 EPR 包装回收注册号及公司成立登记证号',
        '买家的欧盟 IOSS 跨境小包税号及欧洲本土物流仓编码'
      ],
      ans: 1,
      exp: '请核对现行规定（依据欧盟海关法典 UCC 相关清关规定）：欧盟实行全电子清关，商业海运及商业样品快递缺少收货人 EORI 号几乎必然在欧盟口岸滞留或退件；同时收集其 VAT 税号便于单证一致。IOSS 仅适用于不超过 150 欧元的 B2C 小包直邮，不可替代商业进口 EORI 号。',
      terms: ['eori', 'vat_eu', 'ci']
    },
    {
      id: 'q2211', ch: 1, mod: 'm2', type: 'single', diff: '中',
      q: '出口韩国的家用小电器需要办理韩国 KC 强制认证，若客户要求你免费包办 KC 认证但首单只买 100 台，外贸 SOHO 正确的责任与费用谈判做法是？（以办理时现行规定为准，以韩国 KATS 官方口径为准）',
      options: [
        '借用国内同行同款机型的 KC 证书编号印于铭牌先出首单，待第二单放量后再补办自有证书',
        '说明 KC 证常归韩国进口商名下，建议由买方担费或协商首单分摊、达量返还并写入合同',
        '为抢下首单全额自掏数万元包办 KC 认证，寄望后续复购再逐步把首单亏损赚回来',
        '向买家提供工厂现有的欧盟 CE 或中国 3C 证书，说明韩国海关凭国际安规报告可直接豁免'
      ],
      ans: 1,
      exp: '请核对现行规定（以韩国国家技术标准院 KATS 官方规定为准）：韩国 KC 强制认证通常绑定韩国本土进口商或指定持证方，套用同行证号属严重欺诈且联网核查极易扣关；中国 3C 与欧盟 CE 也不能自动豁免 KC。通过合同约定由买方承担或首单分摊、累计达量返还，既守住毛利又公平透明。',
      terms: ['kc_cert', 'sales_contract']
    },
    {
      id: 'q2212', ch: 1, mod: 'm2', type: 'single', diff: '中',
      q: '某国内工厂发来一份 2019 年出具的 CE 证书，上面写的型号是 `MX-100`，而你这次要出口给法国买家的是升级带加热功能的新型号 `MX-200 Pro`。能否直接拿这张旧证发货？',
      options: [
        '只要在商业发票上同时加注旧型号 MX-100 作为参考别名，即可合法沿用该旧版证书',
        '可以直接使用，只要核心生产工厂与外观模具大体相同，欧盟海关不核查细微型号后缀',
        '仅需由工厂自行签发一份新版符合性声明（DoC）覆盖新型号，无需核查底层测试报告',
        '绝对不行！标准版本可能已更新且新增加热属关键安全结构变更，须重新评估检测或报备'
      ],
      ans: 3,
      exp: '核查工厂“已有证书”必查四点：发证机构是否权威合规、引用指令与协调标准版本是否现行有效、证书型号及关键电气结构与大货实物是否一致、证书在机构官网能否查真伪。新增加热功能属于重大安全结构变更，直接套用旧型号旧标准证书在欧盟抽查中等同无证！',
      terms: ['ce_cert', 'qc']
    },
    {
      id: 'q2213', ch: 1, mod: 'm2', type: 'single', diff: '易',
      q: '出口欧美日等主流市场的产品本体铭牌与彩盒包装上，以下哪一项信息属于最常见的强制或必查标签要素？',
      options: [
        '英文/当地语品名型号、额定电压频率功率、原产国（MADE IN CHINA）、安全警示与合规标志',
        '国内生产工厂全称、车间质检员工号及国内 3C 认证标识，外箱再加贴目的港收货人简称',
        '外销中性裸机可不印任何铭牌文字与安全警示，由目的国进口商提货后按当地习惯自行补印',
        '仅需在彩盒外侧粘贴商品条码与中文出厂合格证，机身额定电压与原产国可仅印于说明书内'
      ],
      ans: 0,
      exp: '许多海外口岸扣货与商超拒收并非源于机器故障，而是缺失原产国标识（如 MADE IN CHINA）、缺失机身额定电压功率铭牌、漏印合规标志（如 CE/WEEE）或缺少当地语言安全警示。大货印刷前务必把铭牌与彩盒终稿发给买家邮件回复 Confirmed 留证。',
      terms: ['shipping_marks', 'weee', 'ce_cert']
    },
    {
      id: 'q2214', ch: 11, mod: 'm2', type: 'single', diff: '中',
      q: '出口含内置锂电池的便携电子产品走海运或空运，除目的国消费认证外，国际运输环节必须向货代和船/航司提供的两项硬核安全文件是？（以办理时现行规定为准，以 IATA DGR / IMDG Code 国际最新危规为准）',
      options: [
        'MSDS（化学品安全说明书）与 UN38.3 锂电池运输安全测试报告 / 运输条件鉴定书',
        '由出口商盖章的普通商业发票 CI、装箱单 PL 及工厂出具的非危保函，无需第三方测试',
        '原产地证 CO / FORM E 与出厂质量检验报告，电池容量低于 100Wh 时无需任何运输鉴定',
        '欧盟 CE 电磁兼容测试报告与 RoHS 重金属限害环保声明书，即可替代危险品运输鉴定'
      ],
      ans: 0,
      exp: '请核对现行规定（以国际航协 IATA DGR 及国际海事组织 IMDG Code 最新危险品运输规则为准）：锂电池属于第 9 类危险品/受限运输货物，即便单电芯容量符合一定条件走豁免包装条款，出运前仍须具备合格的 UN38.3 测试报告、MSDS 及当年度有效运输条件鉴定书，严禁瞒报夹带。',
      terms: ['msds', 'forwarder']
    },
    {
      id: 'q2215', ch: 1, mod: 'm2', type: 'single', diff: '难',
      q: '在涉外《销售合同》中明确“海外市场准入与认证责任分配”时，哪一种写法最能保护外贸 SOHO 避免被事后甩锅？',
      options: [
        '合同中只写产品价格与交期而不提认证和标签要求，以免引发买家过度索要检测报告',
        '约定所有海外认证及清关合规责任一律归卖方，但若产生目的港罚款则由买卖双方各担一半',
        '列明卖方承诺交付的认证清单，同时写明清单外的本地许可/EPR/法规变更由买方书面提出并担费',
        '在合同中仅笼统承诺“符合目的国一切现行及未来法律法规”，展现大厂担当以促成签约'
      ],
      ans: 2,
      exp: '切忌签署“符合目的国一切过去及未来法律法规”这种无限兜底条款！规范做法是在合同中白纸黑字列明卖方具体交付的认证报告与标准清单（如按双方确认封样及 CE/RoHS 报告交付），同时写明清单之外的目的国特殊进口许可、本地销售注册（如 EPR/持证备案）及法规变更由买方提前书面提出并协商承担对应成本。',
      terms: ['sales_contract', 'ce_cert', 'epr']
    },
    {
      id: 'q2216', ch: 1, mod: 'm2', type: 'judge', diff: '易',
      q: '【判断题】只要产品在中国国内通过了 3C 强制认证，就自动获得了欧盟 CE、美国 UL、日本 PSE 的等效认可，可直接免检销往全球。',
      options: ['正确', '错误'],
      ans: 1,
      exp: '错误！请核对现行规定：各国电气安全与电磁标准、电压插头体系各自独立（中国 3C 仅适用于中国大陆市场），出口前必须按目标国官方机构最新要求单独核验对应准入标准。',
      terms: ['ce_cert', 'ul_cert', 'pse']
    },
    {
      id: 'q2217', ch: 1, mod: 'm2', type: 'judge', diff: '易',
      q: '【判断题】对于目的国关税、认证过渡期或环保法规这类可能随政策调整的准入要求，外贸 SOHO 绝不能靠几年前的老帖子拍脑袋，必须在接单前向官方渠道、专业检测机构或目的国进口商核验最新口径。',
      options: ['正确', '错误'],
      ans: 0,
      exp: '正确！请核对现行规定：例如欧盟 GPSR/电池法、英国 GOV.UK 的 UKCA/CE 政策、各国最新关税及清单均会动态更新，每票新单以目标国官方渠道最新公布为准是外贸基本功。',
      terms: ['ukca', 'ce_cert', 'epr']
    },
    {
      id: 'q2218', ch: 11, mod: 'm2', type: 'judge', diff: '易',
      q: '【判断题】发往沙特阿拉伯的管制商品，可以先装船发出去，等船快到沙特码头了再慢慢在 SABER 系统补办装运证书（SCoC）。',
      options: ['正确', '错误'],
      ans: 1,
      exp: '错误！请核对现行规定（以沙特 SASO / SABER 官方最新规定为准）：沙特管制商品的装运证书（SCoC）必须在货物出运前按规办妥，无证发货极易在目的港被拒清关并产生巨额滞港费或强制退运。',
      terms: ['saber', 'demurrage']
    },
    {
      id: 'q2219', ch: 1, mod: 'm2', type: 'judge', diff: '中',
      q: '【判断题】欧盟 WEEE 电子废弃物“带叉垃圾桶”标识可以等货到欧洲后再决定印不印，产品本体和包装不印也没关系。',
      options: ['正确', '错误'],
      ans: 1,
      exp: '错误！请核对现行规定（以欧盟官方公报 EUR-Lex 现行 WEEE 指令为准）：WEEE 带叉垃圾桶标志是欧盟带电产品的法定合规标签要求之一，漏印不仅清关抽查风险高，在欧洲商超和电商平台也会被直接拦截下架。',
      terms: ['weee', 'epr']
    },
    {
      id: 'q2220', ch: 1, mod: 'm2', type: 'multi', diff: '中',
      q: '【多选题】核查国内工厂声称“已经有 CE/RoHS 证书”是否真实可靠时，SOHO 必须重点检查哪些项？',
      options: [
        '证书依据的测试指令与标准版本现行有效，非已废止的十年前旧版',
        '只要工厂发来盖有检测机构红章的首页证书扫描件即可放行，无需核对完整测试报告页与机构官网状态',
        '证书上的产品型号、电压功率与本次实际采购的大货完全一致',
        '核对测试报告完整页数与发证机构官网真实性，警惕几百元买来的“假快证”'
      ],
      ans: [0, 2, 3],
      exp: '外贸实务中“套型号、过期标准、伪造首页图”等风险频发！仅看一张首页扫描件远远不够，必须逐项核验型号参数一致、指令标准现行有效、完整测试报告页及发证机构官网真伪，才能防止大货在欧洲被扣或召回。',
      terms: ['ce_cert', 'rohs', 'sgs_bv']
    },
    {
      id: 'q2221', ch: 1, mod: 'm2', type: 'multi', diff: '中',
      q: '【多选题】以下“目标国家 ↔ 典型常见强制准入/电压特征”对应正确的有？（以办理时现行规定为准，具体以各国官方最新为准）',
      options: [
        '沙特阿拉伯：SABER 平台 PCoC / SCoC 清关认证',
        '日本：100V 电压、PSE 认证',
        '美国：120V/60Hz 电压、FCC（电子/无线）与 UL/ETL（电气安规）',
        '欧盟：230V/50Hz 电压、CE + RoHS + WEEE 标识'
      ],
      ans: [0, 1, 2, 3],
      exp: '请核对现行规定（具体以日本 METI、美国 FCC/NRTL、欧盟 EUR-Lex 及沙特 SASO/SABER 官方最新公布为准）：四大主流市场的基础准入门槛与电网特征对应全部准确，选品报价前先核对一遍即可避开绝大多数准入大雷。',
      terms: ['pse', 'fcc', 'ul_cert', 'ce_cert', 'saber']
    },
    {
      id: 'q2222', ch: 1, mod: 'm2', type: 'multi', diff: '中',
      q: '【多选题】把带电小家电卖往海外市场前，发给买家确认的《包装与标签终稿》通常应包含哪些关键检查项？',
      options: [
        '外箱规范英文唛头及必要的易碎/防潮储运图示',
        '清晰的原产国标识（如 MADE IN CHINA）与合规英文/当地语言安全警示',
        '产品机身铭牌（型号、电压、频率、功率、批次号、适用安全标志）',
        '当地语言操作说明书（确保不是机器乱翻的错误译文）'
      ],
      ans: [0, 1, 2, 3],
      exp: '标签与说明书合规是最容易被忽视却最容易引发海外扣关或返工的细节，机身铭牌、原产国与警示语、当地语言说明书及外箱规范唛头四项齐备并由买家邮件回复 Confirmed 留证最稳妥。',
      terms: ['shipping_marks', 'sealed_sample', 'weee']
    },
    {
      id: 'q2223', ch: 11, mod: 'm2', type: 'multi', diff: '中',
      q: '【多选题】关于我国不同出口主体的合规资质与出口退税边界，以下表述严谨准确的有？（以办理时现行规定为准，以全国人大常委会决定、海关总署、外汇局及税务总局最新公布为准）',
      options: [
        '个人不注册企业、不签正规代理，直接借用他人抬头买单报关后，仍可凭货运单据向税务机关申请全额出口现金退税',
        '尚未具备自营报关收汇条件的新手委托有资质的正规外贸/外综服代理公司出口，凭四流一致合规单证可由代理方规范办理退税结算',
        '小规模纳税人自营出口通常按规定适用增值税免税不退税政策，而非按出口退税率申请现金退税',
        '自营出口一般纳税人企业虽不再办理已取消的“对外贸易经营者备案登记”，但仍须办妥海关报关单位备案、电子口岸卡、银行贸易外汇名录登记及出口退税备案，并凭合规专票、报关单与对公收汇申报退税'
      ],
      ans: [1, 2, 3],
      exp: '请核对现行规定：依据 2022 年 12 月 30 日全国人大常委会修改《对外贸易法》的决定，商务部门“对外贸易经营者备案登记”已取消；但开展自营出口仍须办理海关报关单位备案、电子口岸卡、在境内银行直接办理贸易外汇收支企业名录登记（国家外汇管理局汇发〔2024〕11 号，自 2024 年 6 月 1 日起实施）及税务出口退税备案。一般纳税人自营规范退税、小规模纳税人免税不退税与委托正规外贸代理退税三类合规路径表述均严谨；借用无关抬头买单出口属监管严打违规红线且无任何合法退税资格（具体以官方最新公布为准）。',
      terms: ['import_export_right', 'self_export', 'export_agency', 'tax_rebate', 'buy_license']
    },
    {
      id: 'q2224', ch: 1, mod: 'm2', type: 'calc', diff: '易',
      q: '【情景计算】开发一款出口欧盟的商用电器，办理全套正规 CE + RoHS 第三方检测认证共花费 18,000 元（教学假设）。若首单仅出货 300 台，单台分摊认证成本是多少？若老客全年累计复购达到 1,500 台，单台分摊认证成本降至多少？',
      options: [
        '首单 180 元/台；全年 18 元/台',
        '首单 60 元/台；全年 12 元/台',
        '首单 30 元/台；全年 15 元/台',
        '首单 60 元/台；全年 60 元/台'
      ],
      ans: 1,
      exp: '首单单台分摊 = 18,000 ÷ 300 = 60 元/台；全年累计 1,500 台单台分摊 = 18,000 ÷ 1,500 = 12 元/台。认证属于一次投入多次复用的固定成本，做深单品复购摊薄效果极强！',
      terms: ['ce_cert', 'rohs', 'gross_profit']
    },
    {
      id: 'q2225', ch: 1, mod: 'm2', type: 'calc', diff: '中',
      q: '【情景计算】向德国跨境直发 1,000 台设备，每台纸箱彩盒重 0.8 kg、塑料袋泡沫重 0.2 kg。教学假设合规 EPR 回收机构纸类收费 0.30 EUR/kg、塑料收费 1.20 EUR/kg（实际以德国官方及合规机构最新公布为准），汇率按 7.80（教学假设）测算。该批货包装 EPR 回收费合计多少欧元、折合多少元人民币？',
      options: [
        'EUR 600，折合 4,680 元',
        'EUR 240，折合 1,872 元',
        'EUR 480，折合 3,744 元',
        'EUR 360，折合 2,808 元'
      ],
      ans: 2,
      exp: '纸包装总重 = 1,000 × 0.8 = 800 kg → 纸类费 = 800 × 0.30 = EUR 240；塑料总重 = 1,000 × 0.2 = 200 kg → 塑料费 = 200 × 1.20 = EUR 240；合计 = EUR 480 × 7.80 = 3,744 元。',
      terms: ['epr', 'net_profit']
    },
    {
      id: 'q2226', ch: 1, mod: 'm2', type: 'calc', diff: '易',
      q: '【情景计算】因大货出厂前漏印目的国强制原产国与安全标签，500 箱货到港后被迫在目的港保税仓返工人工贴标：贴标人工操作费 USD 4/箱，另因延误产生滞港费 USD 500（按汇率 7.20 折算，均为教学假设）。这次标签疏忽直接吞噬了多少元人民币净利？',
      options: ['18,000 元', '14,400 元', '21,600 元', '3,600 元'],
      ans: 0,
      exp: '贴标操作费 = 500 × 4 = USD 2,000；加滞港费 USD 500 = 总额外损失 USD 2,500；折合人民币 = 2,500 × 7.20 = 18,000 元！国内印好标签只需几百元，国外返工贵几十倍。',
      terms: ['demurrage', 'net_profit', 'shipping_marks']
    },
    {
      id: 'q2301', ch: 4, mod: 'm3', type: 'single', diff: '易',
      q: '【英文询盘回复】收到英国买家首封询盘："Hi, we are a commercial kitchen distributor in Manchester. Please send FOB Shenzhen price and MOQ for model K-300 (230V UK plug). Best, Tom."（你好，我们是曼彻斯特商用厨电经销商，请发 K-300 型号 230V 英标插头的 FOB 深圳报价和起订量。）最专业得体的首封回复思路是？',
      options: [
        '先群发公司全系列 30MB 电子画册与工厂简介展示实力，暂不针对 K-300 型号单独报价',
        '先要求买家提供近三年进口流水并预付 50% 诚意金，核实资质后再发出正式 FOB 报价单',
        '仅简洁回复单价与最低起订量（如“USD 45, MOQ 200”），等买家追问再补充电压插头与交期',
        '确认 230V/50Hz 与 BS 1363 英标插头，附阶梯 FOB 报价、有效期与交期，并轻问订量及寄样需求'
      ],
      ans: 3,
      exp: '参考英文话术："Dear Tom, thanks for your inquiry on K-300. We confirm 230V/50Hz with BS 1363 UK plug is available. Attached is our FOB Shenzhen tiered quotation (MOQ 200 pcs, valid for 10 days, lead time 20 days). May I know your estimated trial quantity and whether you need a sample for testing?" 先精准回应核心技术关切、给清晰阶梯报价与交期、再轻推下一步，成交率最高。',
      terms: ['inquiry', 'fob', 'moq', 'bs1363']
    },
    {
      id: 'q2302', ch: 4, mod: 'm3', type: 'single', diff: '易',
      q: '【英文开发信】写给海外五金进口商的首次英文开发信（Cold Email），以下哪一个邮件标题（Subject Line）打开率最高且最不易进垃圾箱？',
      options: [
        'K-300 Commercial Blender — 230V UK Plug / CE Certified / MOQ 200',
        'URGENT: 50% OFF DISCOUNT $$$ — OPEN IMMEDIATELY FOR EXCLUSIVE OFFER',
        'Hello Friend, Please Check Our Attached Full Product Catalog Today',
        'CHEAPEST PRICE!!! BEST FACTORY IN CHINA — BUY NOW FOR BIG PROFIT!!!'
      ],
      ans: 0,
      exp: '全大写、多个感叹号、`CHEAPEST`、`$$$`、`URGENT`、`50% OFF` 极易被海外企业邮箱防火墙直接拦截进 Spam；泛泛的 `Hello Friend` 缺乏业务识别度。清晰写出“具体产品 + 核心合规与起订卖点（电压/插头/CE/MOQ）”的克制专业标题最受专业采购青睐。',
      terms: ['inquiry', 'ce_cert', 'moq']
    },
    {
      id: 'q2303', ch: 6, mod: 'm3', type: 'single', diff: '中',
      q: '【英文反压价回复】买家回复："Your USD 42/pc is too high. Another supplier offered me USD 38/pc for the same machine."（你报 42 美元太贵了，别家同款只要 38 美元。）最专业保利润的英文回复策略是？',
      options: [
        '立刻回复同意跟进同行价甚至再降 1 美元至 USD 37/pc，先拿下首单再通过换薄料省成本',
        '直接质疑对方所称 USD 38 供应商一定偷工减料卖次品，警告买家贪便宜必遭大面积退货',
        '把国内工厂含税采购单与增值税专票截图发给买家自证成本透明，请求对方理解不要压价',
        '礼貌说明纯铜电机、五层外箱与 AQL 验货价值，提出原价赠 2% 备件或 500 台享阶梯价方案'
      ],
      ans: 3,
      exp: '参考英文话术："Thanks for sharing your target, Tom. Our USD 42 covers 100% copper motor, 5-ply export cartons and pre-shipment QC. To support your launch without cutting quality, we can either include 2% free spare parts at USD 42, or offer USD 39.50/pc for 500 pcs." 不贬低同行、不偷偷减配、不泄露工厂底价，用配置价值 + 配件包 + 阶梯价稳住利润。',
      terms: ['target_price', 'spare_parts', 'tiered_price', 'aql']
    },
    {
      id: 'q2304', ch: 6, mod: 'm3', type: 'single', diff: '易',
      q: '【英文样品费回复】陌生买家来信："Can you send 2 free samples by DHL prepaid to our office?"（能免费寄 2 台样机并由你们付 DHL 运费吗？）既礼貌又能筛掉白嫖党的英文回复思路是？',
      options: [
        '直接礼貌拒绝称公司从不向新客户提供任何样品，须先下满 200 台大单才能安排试产发货',
        '表示乐意备样，按公司规则收合理样费且由买方 DHL 账号到付，首笔大单全额退还样费',
        '为表诚意同意免费寄出 2 台样机并承担 DHL 运费，但要求对方口头承诺测完后必须下单',
        '先同意免收样费和国际快递费，待买家收到样机满意后再由其将样费折算进首单定金补齐'
      ],
      ans: 1,
      exp: '参考英文话术："We are glad to prepare 2 samples for your testing. Per our company policy, sample fee is USD 55/pc with freight collect via your DHL account, and 100% of the sample fee will be refunded upon your first bulk order." 用 `Per our company policy` 把拒绝说得礼貌且有原则，再紧跟大单全额退样费，真买家能立刻理解并配合，白嫖党则自动过滤。',
      terms: ['sealed_sample', 'inquiry']
    },
    {
      id: 'q2305', ch: 7, mod: 'm3', type: 'single', diff: '易', hot: true,
      q: '【英文拒绝对方 O/A 赊销】新买家首单要求："We only do O/A 60 days after arrival."（我们只做货到 60 天赊销。）SOHO 既礼貌又坚定守底线的英文回复策略是？',
      options: [
        '直接婉拒并坦言首次合作缺乏信任担心货到后对方拖欠货款，因此坚决只接受 100% 前 T/T',
        '先同意首单 O/A 60 天以抢占客户，待对方按时回款后再逐步改回预付 30% 定金条款',
        '说明首单标准条款为 T/T 30/70 或即期信用证，顺利合作 3 单后可申请中信保评估账期',
        '提出折中方案：不做 O/A 60 天但可改为 D/A 60 天承兑交单，由银行托收确保绝对安全'
      ],
      ans: 2,
      exp: '参考英文话术："Thank you for your interest. For first-time cooperation, our standard term is T/T 30% deposit and 70% against B/L copy (or irrevocable L/C at sight). After 3 smooth orders, we can apply for SINOSURE credit evaluation for flexible terms." 既不直接指责新买家信用伤感情，也不误碰同样高危的 D/A 承兑交单，而是用标准制度 + 未来中信保授信守牢收汇底线。',
      terms: ['oa_credit', 'tt', 'lc', 'sinosure']
    },
    {
      id: 'q2306', ch: 8, mod: 'm3', type: 'single', diff: '易', hot: true,
      q: '【英文应对“只发水单催投产”】买家发来水单截图写："Attached is the bank slip for 30% deposit. Please start production TODAY!"（附上 30% 定金水单，请今天马上开工！）最严谨规范的英文回复策略是？',
      options: [
        '直言水单截图容易造假无法采信，要求买家提供银行柜台录像后再决定是否安排生产排期',
        '感谢汇款并告知已预留产线排期，按规范待款项实账入公户后正式开机并即刻确认完工日',
        '立即回复已收到水单截图并马上向国内工厂打定金排产，以免耽误买家的终端上市节点',
        '回复先自掏流动资金帮买家垫付工厂定金启动备料，待 3 天后银行到账再做财务核销'
      ],
      ans: 1,
      exp: '参考英文话术："Thank you for the prompt transfer! We have noted the remittance advice and reserved your production slot. As per standard procedure, mass production will officially commence once funds clear into our corporate bank account (usually 1–3 working days), and we will confirm the exact completion date right away." 先给积极反馈“已预留产线”，再坚持“款入公户实账才正式开机”，绝不凭水单截图提前垫钱开工。',
      terms: ['bank_slip', 'deposit', 'fx_receipt']
    },
    {
      id: 'q2307', ch: 12, mod: 'm3', type: 'single', diff: '易',
      q: '【英文发提单副本催 70% 尾款】货物装船开船后，发给买家催付 70% 尾款的英文邮件中，以下哪一项策略最专业、最能促成快速付款？',
      options: [
        '为体现对买家的充分信任先办妥电放放货，同时附上商业发票请买家清关提货后抽空汇尾款',
        '仅发一句简短提醒催促买家尽快汇尾款，并警告若逾期三天未付将直接启动涉外法律诉讼',
        '附提单副本与终版 CI/PL、点明 ETA 及尾款金额（建议 OUR），承诺入账 1 小时内电放并寄产地证',
        '先不发提单副本与发票，等买家把 70% 尾款打入公户后再将全套船运单据与提单一次性寄出'
      ],
      ans: 2,
      exp: '参考英文话术："Please find attached the B/L Copy, final Commercial Invoice and Packing List. Vessel ETA Port Klang is Jan 12. Kindly arrange the 70% balance (USD 14,000) via T/T (OUR). Upon bank receipt, we will arrange Telex Release within 1 hour and send original FORM E for smooth customs clearance." 集齐五大要素：附副本证装船、点 ETA 催紧迫、写准金额与 OUR、承诺到账秒放单、严守未收款绝不提前电放。',
      terms: ['bl', 'eta', 'our_fee', 'telex_release', 'form_e']
    },
    {
      id: 'q2308', ch: 12, mod: 'm3', type: 'single', diff: '中', hot: true,
      q: '【英文拒绝“未付尾款先电放”】买家发邮件恳求："Vessel arrives in 3 days, please do Telex Release first, I promise to pay next Monday!"（船 3 天后就到，先电放，我保证下周一付！）最专业稳健的英文回复策略是？',
      options: [
        '表示理解紧迫且电放已备妥，因财务审计严规须实账入公户方能放货，承诺到账 1 小时内秒放',
        '念及首次合作不易先帮忙办妥电放免生滞港费，同时要求买家发一封盖章付款承诺邮件留底',
        '提出折中方案：请买家先电汇 20% 诚意金并提供水单截图，我方即可先行签发电放保函放柜',
        '强硬回复“没收到钱绝不交单，产生滞港费是你方自身责任”，并暂缓配合核对清关文件'
      ],
      ans: 0,
      exp: '参考英文话术："We fully understand your urgent clearance schedule and have everything ready for instant Telex Release. However, our financial & audit policy strictly requires full balance clearance before releasing title. If you arrange the wire today, we will monitor our bank closely and release within 1 hour of arrival so you won’t incur any demurrage." 用财务审计铁律坚定守住货权，同时传递极速配合放单的善意。',
      terms: ['telex_release', 'demurrage', 'receivable']
    },
    {
      id: 'q2309', ch: 11, mod: 'm3', type: 'single', diff: '易', hot: true,
      q: '【英文拒绝“低报货值”】买家发来英文请求："Could you make the Commercial Invoice 50% lower value so I can pay less import duty?"（能把商业发票金额写低一半帮我少交关税吗？）合规且能留住买家的英文回复策略是？',
      options: [
        '同意发票按 50% 金额开具并走公账，剩余 50% 货款请买家另行转入个人外币或第三方账户',
        '配合买家按 50% 金额另出一套清关专用商业发票，国内报关与退税仍按 100% 原价申报',
        '判定该买家存在严重走私风险，不作任何解释直接终止沟通并拉黑其企业邮箱不再往来',
        '表示理解降本诉求但依海关财税法规无法低报，主动提议办官方 FORM E/RCEP 合法减免关税'
      ],
      ans: 3,
      exp: '参考英文话术："We appreciate your effort to optimize import cost, but under customs and tax compliance regulations we cannot under-declare invoice values. Instead, we can issue an official FORM E / RCEP Certificate of Origin to legally reduce your import tariff without any customs penalty risk." 先共情降本意愿、亮明合规红线拒绝低报与阴阳发票、再主动提供官方原产地证合法降税方案。',
      terms: ['under_invoice', 'form_e', 'rcep', 'ci']
    },
    {
      id: 'q2310', ch: 9, mod: 'm3', type: 'single', diff: '中',
      q: '【英文工厂延期主动沟通】大货因核心温控器来料晚了 5 天，导致原定船期赶不上，需延后 6 天改下一水船。以下哪种英文沟通时机和措辞最能保住客户？',
      options: [
        '等原定装船日当天确认彻底赶不上船后再发邮件致歉，避免过早告知引发买家提前焦虑',
        '核实后立刻致歉说明拒用劣质替代料以保封样品质，附车间视频并已锁下一水最早船期与 ETA',
        '以港口突发不可抗力或海关系统升级为由通知延期，既能合理免责又可避免暴露供应链延误',
        '先用参数相近的未认证替代温控器赶原船期按时出货，确保不触发合同逾期违约赔付条款'
      ],
      ans: 1,
      exp: '参考英文核心句："We sincerely apologize for the 6-day delay due to a key thermostat component arrival. Rather than using any unapproved substitute, we strictly uphold your sealed sample quality and have already secured the next earliest vessel (ETD/ETA attached)." 尽早透明沟通 + 强调绝不降配偷换料 + 给出确切补救船期与车间视频，最易赢得专业买家谅解。',
      terms: ['lead_time', 'delivery_time', 'sealed_sample', 'eta']
    },
    {
      id: 'q2311', ch: 14, mod: 'm3', type: 'single', diff: '易',
      q: '【英文质量投诉处理】买家收货后发来投诉邮件："4 units out of 300 arrived with cracked plastic knobs during transit. Very disappointed!"（300 台里有 4 台旋钮运输磕裂，很失望！）最能化危为机的首封英文回复策略是？',
      options: [
        '先发我方出厂前 QC 合格照片自证货在出厂时完好无损，请买家直接找目的港物流公司索赔',
        '先内部向工厂追责扯皮一周，等工厂书面同意承担全部快递赔款后再正式回复买家处理方案',
        '24 小时内先致歉安抚，请发破损与外箱照排查包装根因，并承诺免费补发 10 个改良件且加固下批',
        '为彻底息事宁人并保全口碑，不做任何原因核查直接提出整单 300 台全额退款或整批重发'
      ],
      ans: 2,
      exp: '参考英文核心句："We are truly sorry for the inconvenience. Could you please share clear photos of the damaged knobs and outer cartons so we can inspect the packaging cause? Meanwhile, we will air-express 10 upgraded replacement knobs (including spares) free of charge and reinforce corner foams for the next batch." 投诉黄金四步：先共情致歉、索照查根因、低成本高诚意补件、承诺加固改进。',
      terms: ['spare_parts', 'qc']
    },
    {
      id: 'q2312', ch: 4, mod: 'm3', type: 'single', diff: '易',
      q: '【英文跟进已报价未回客户】发出报价单 5 天后买家没有回复，以下哪类英文跟进邮件（Follow-up）最专业不讨人烦？',
      options: [
        '礼貌问候并分享昨日同款英标批次出货 QC 短视频，顺带询问包装细节或阶梯订量是否需调整',
        '将五天前的原报价邮件与完整附件连续转发三次并抄送对方同事，以确保报价单不被漏看',
        '未等对方还盘便主动将报价直接下调 15%，强调仅限本周有效以刺激买家抓紧拍板下单',
        '发简短邮件直接追问对方为何 5 天未回复报价，并要求给出明确是否下单的最终答复期限'
      ],
      ans: 0,
      exp: '参考英文话术："Hi Tom, hope your week is going well. Following up on our K-300 quote—just sharing a 20-second QC video of a similar UK-plug batch we loaded yesterday. Let me know if you’d like any tweak on packaging or tiered quantity!" 高质量跟进讲究提供增量信任素材（出货视频、包装细节、船期参考），而非质问催促或盲目自砍利润。',
      terms: ['inquiry', 'qc', 'tiered_price']
    },
    {
      id: 'q2313', ch: 7, mod: 'm3', type: 'single', diff: '易',
      q: '【英文报价单条款识读】一份规范英文报价单底部注明：`"Validity: 10 days from quotation date. Exchange rate basis: USD/CNY = 7.20; prices subject to revision if rate fluctuates over 2%."` 这句话的准确中文含义是？',
      options: [
        '报价有效期 10 天，超过 10 天后单价自动下调 2% 以回馈老客户并按签约日汇率重新折算',
        '报价自报价日起 10 天内有效；按 USD/CNY = 7.20 核算，若汇率波动超 2% 须重新核价',
        '买家须在收到报价后 10 天内付清全款，若汇率波动超 2% 则由买方额外补交 2% 汇兑罚金',
        '报价 10 天内有效，且无论汇率如何波动，10 天内卖方均须按 7.20 固定单价无条件履约'
      ],
      ans: 1,
      exp: '`Validity` = 报价有效期，`fluctuates over 2%` = 波动超 2%，`subject to revision` = 须重新调整核价。这两句英文是外贸报价单防范汇率急跌与原料涨价的标配护身符。',
      terms: ['validity', 'fx_settlement']
    },
    {
      id: 'q2314', ch: 8, mod: 'm3', type: 'single', diff: '易',
      q: '【英文 PI 银行条款识读】你在 PI 底部写上：`"All banking charges outside China are for buyer’s account (OUR). Please confirm by phone/video before accepting any bank account change."` 这两句话分别防什么风险？',
      options: [
        '防买家选 SHA/BEN 扣减我方实收货款；防黑客盗邮箱（BEC）中途伪造邮件篡改收款账号',
        '限制买家必须通过中国境外分行开具信用证；要求每次汇款前先由银行电话核实货值',
        '明确境外银行手续费由卖方承担；允许双方仅凭微信或邮件通知即可随时变更收款账号',
        '约定国内银行结汇手续费由买方报销；防范买家收货后以未核对银行信息为由拒付尾款'
      ],
      ans: 0,
      exp: '`for buyer’s account (OUR)` 明确境外及中转行扣费归买方承担，防选 SHA/BEN 吃掉货款；`confirm by phone/video before accepting any bank account change` 是国际公认的防 BEC 商业邮件账号篡改诈骗声明。',
      terms: ['pi', 'our_fee', 'bec']
    },
    {
      id: 'q2315', ch: 7, mod: 'm3', type: 'single', diff: '易',
      q: '【英文交期表述识读】销售合同里写：`"Lead time: 25 days upon receipt of 30% deposit and written approval of final artwork & sealed sample."` 意思是？',
      options: [
        '自工厂收到买方定金水单截图起算 25 天交货，包装设计稿可在生产中途同步修改',
        '自收到 30% 实账定金且买方书面确认最终包装稿与封样之日起，25 天内交货',
        '自买卖双方签署销售合同之日起 25 天内，卖方须将货物送达买方目的国仓库',
        '买方须在收到封样后的 25 天内支付 30% 定金，否则订单自动作废并没收样费'
      ],
      ans: 1,
      exp: '`upon receipt of` = 自收到……起算；`written approval of final artwork & sealed sample` = 书面确认最终彩盒/包装设计稿与封样。这样写能彻底防止买家拖延打款或反复改包装稿却反告你逾期交货。',
      terms: ['lead_time', 'deposit', 'sealed_sample']
    },
    {
      id: 'q2316', ch: 4, mod: 'm3', type: 'single', diff: '中',
      q: '【英文回应“是工厂还是贸易商”】买家问："Are you a manufacturer or a trading company?"（你们是工厂还是贸易公司？）以下哪种英文回应思路既诚实又极具说服力？',
      options: [
        '声称自己是拥有上千名工人的大型直营源头工厂，并用合作工厂照片替换公司简介以增信任',
        '回避正面回答身份问题，仅反复强调我方报价全市场最低、交期最快，让买家关注价格本身',
        '直接告知自己只是个人兼职赚差价中介，并把国内工厂真实名称与联系方式一并提供给买家',
        '坦诚定位外贸供应链伙伴，强调严审合作工厂、出货前 QC、小单柔性 OEM、专业单证与售后'
      ],
      ans: 3,
      exp: '参考英文话术："We are an export trading & supply-chain partner working closely with audited partner factories. Our clients choose us for strict pre-shipment QC, flexible small-batch OEM customization, consolidated documentation, and 24-hour after-sales support." 坦诚定位并讲透 SOHO 真正的四大核心价值，专业买家反而更信任。',
      terms: ['soho', 'qc', 'oem']
    },
    {
      id: 'q2317', ch: 13, mod: 'm3', type: 'single', diff: '中',
      q: '【英文单证核对邮件】向买家发送商业发票与提单草稿确认时，应该附上一句什么英文免责与时限提醒，防开船后买家反口改单扯皮？',
      options: [
        '仅提醒买家核对商业发票总金额是否准确，提单上的通知人、HS 编码与唛头由货代负责把关',
        '告知已直接按合同内容签发正本提单以省去确认时间，如有细节出入可由目的港清关行微调',
        '请买家在船抵目的港前抽空核对提单草稿即可，若开船后发现拼写有误可由卖方免费改单',
        '请于截补料（SI cut-off）前核对收货人、唛头箱数等并确认，开船后改单费归要求方承担'
      ],
      ans: 3,
      exp: '参考英文话术："Please review the attached B/L Draft & CI carefully (especially Consignee, Notify Party, HS Code, marks and carton count) and confirm or advise edits before 17:00 tomorrow (SI cut-off). Amendments after vessel sailing will incur carrier amendment fees for buyer’s account." 列明核对字段 + 写死截补料时限 + 约定开船后改单费归属，留足书面免责依据。',
      terms: ['bl', 'si_booking', 'ci', 'cutoff']
    },
    {
      id: 'q2318', ch: 14, mod: 'm3', type: 'single', diff: '易',
      q: '【英文复购激活邮件】首单大货交付买家仓库 3 周后，以下哪种英文回访邮件思路最自然地撬动第二单复购？',
      options: [
        '诉苦首单原料涨价几乎没赚到钱，告知若下月续订需提价 10% 并催促对方赶紧提前锁价',
        '为免打扰买家日常经营，首单售后无投诉便不再主动发邮件，耐心等待客户自行发来返单',
        '关心首单终端销售与备件支持需求，顺带善意提醒下月旺季临近、提前 2 周锁产期更顺畅',
        '发邮件直接催问为何收货三周仍未下第二单，并附上新品报价单要求对方尽快安排复购'
      ],
      ans: 2,
      exp: '参考英文话术："Hi Tom, hope the first batch of K-300 is selling well in your market! Just checking if everything ran smoothly and whether you need any feedback support or spare parts. Also a quick heads-up: peak shipping season starts next month, so if you plan a restock, booking production 2 weeks ahead will secure a smoother slot." 先关心对方销路与售后，再以旺季排产善意提醒自然引出补货计划。',
      terms: ['spare_parts', 'lead_time', 'pss']
    },
    {
      id: 'q2319', ch: 8, mod: 'm3', type: 'single', diff: '易',
      q: '【英文确认中转行小扣费】收到 30% 定金实账 USD 5,965（约定 USD 6,000，因 SHA 扣了 USD 35），发给买家既友好又清楚的英文确认方式是？',
      options: [
        '无需提及 USD 35 差额直接自行消化吸收，以免为了小额银行扣费影响与买家的初次关系',
        '先口头同意正常开工，但在大货装柜时悄悄少装 1 台货物以自行抵扣中转行扣掉的 USD 35',
        '报喜已收实账并正式开机，说明中转行所扣 USD 35 并入 70% 尾款结清并建议下笔选 OUR',
        '立即暂停排产并严肃发信要求买家单独再补汇 USD 35，未补齐前绝不启动工厂生产'
      ],
      ans: 2,
      exp: '参考英文话术："Good news! We have received USD 5,965 in our corporate account (USD 35 deducted by intermediary bank). Production has officially started! As agreed, the USD 35 short-payment will simply be carried over to the 70% balance, and we kindly suggest selecting OUR for the balance transfer." 先报喜稳信心，再清晰记账顺延至尾款并提醒下次选 OUR，专业又大度。',
      terms: ['sha_fee', 'our_fee', 'deposit']
    },
    {
      id: 'q2320', ch: 6, mod: 'm3', type: 'single', diff: '中',
      q: '【英文询盘隐含需求识读】买家发来英文：`"We need neutral export cartons with our custom barcode stickers, and please quote CIF Rotterdam for 1×20GP."` 买家明确提出了哪三项核心要求？',
      options: [
        '中性出口外箱 + 贴买家定制条码贴纸 + 按 1 个 20 尺小柜报 CIF 鹿特丹港价',
        '工厂品牌彩印外箱 + 免贴外箱条码 + 按 1 个 20 尺小柜报 FOB 鹿特丹港价',
        '免熏蒸木箱裸装 + 贴欧盟 WEEE 标识 + 按 1 个 40 尺高柜报 DDP 鹿特丹价',
        '中性内彩盒零售装 + 空运门到门快递 + 按拼柜 LCL 报 CFR 鹿特丹港运费价'
      ],
      ans: 0,
      exp: '`neutral export cartons` = 中性出口外箱（不印工厂品牌）；`custom barcode stickers` = 贴买家定制条码贴纸；`CIF Rotterdam for 1×20GP` = 1 个 20 尺小柜到荷兰鹿特丹港的成本、保险费加运费价。',
      terms: ['cif', 'c20gp', 'shipping_marks']
    },
    {
      id: 'q2321', ch: 4, mod: 'm3', type: 'judge', diff: '易',
      q: '【判断题】写外贸英文开发信或报价邮件时，为了引起老外重视，标题全部用大写字母加三个感叹号（如 `BEST PRICE!!!`）效果最好。',
      options: ['正确', '错误'],
      ans: 1,
      exp: '错误！全大写加感叹号是垃圾邮件过滤器（Spam Filter）最高危触发特征，绝大多数会直接进垃圾箱且显得极不专业。',
      terms: ['inquiry']
    },
    {
      id: 'q2322', ch: 6, mod: 'm3', type: 'judge', diff: '易',
      q: '【判断题】用英文邮件与海外买家敲定电压、插头、Logo 位置、配件清单等大货改动后，务必把汇总清单发给对方并让对方回复 `Confirmed` 留档，避免日后扯皮。',
      options: ['正确', '错误'],
      ans: 0,
      exp: '正确！英文商务沟通重书面留痕，任何口头视频或零散聊天里聊过的改动，最后都要汇总成一封清晰的确认邮件让买家回 `Confirmed`。',
      terms: ['sealed_sample', 'sales_contract']
    },
    {
      id: 'q2323', ch: 12, mod: 'm3', type: 'judge', diff: '易',
      q: '【判断题】用英文给买家发催款邮件或拒绝对方 O/A 赊销时，归因于“公司财务与审计标准流程（standard company/audit policy）”比直接质疑买家信用更专业得体。',
      options: ['正确', '错误'],
      ans: 0,
      exp: '正确！对事不对人，把底线归因于制度规范，既守住了安全红线，又维护了商务关系体面。',
      terms: ['oa_credit', 'receivable']
    },
    {
      id: 'q2324', ch: 4, mod: 'm3', type: 'multi', diff: '中',
      q: '【多选题】一封高转化率的外贸英文正式报价回复邮件，应当清晰包含以下哪些要素？',
      options: [
        '付款方式、以收定金确认封样起算的交期、报价有效期及装箱资料（装箱数/箱规/毛净重）',
        '针对买家所询具体型号与电压/认证需求的明确确认',
        '清晰币种、单价、具体 Incoterms 港口（如 FOB Shenzhen）及 MOQ/阶梯价',
        '我方国内工厂的真实拿货底价与公司内部净利润率'
      ],
      ans: [0, 1, 2],
      exp: '明确型号电压与认证确认、清晰币种单价及术语阶梯价、以及付款交期有效期与装箱参数，能让专业采购经理一眼看全核心决策信息，省去反复追问；而国内工厂真实拿货底价与内部净利润率属于我方核心商业机密，绝不可对外透露。',
      terms: ['fob', 'moq', 'tiered_price', 'validity']
    },
    {
      id: 'q2325', ch: 12, mod: 'm3', type: 'multi', diff: '中',
      q: '【多选题】给买家发英文邮件催收 70% 尾款时，附带哪些内容能既礼貌又高效地促使对方尽快打款？',
      options: [
        '清晰的 B/L Copy（提单副本）、终版商业发票 CI 与装箱单 PL',
        '准确的剩余尾款金额、对公外币收款账号与建议选择 OUR 汇费',
        '明确承诺“银行实账入账后 1 小时内办妥电放或寄出正本及原产地证”',
        '船公司预计到港日（ETA）及超期滞港滞箱费提醒'
      ],
      ans: [0, 1, 2, 3],
      exp: '单据全、到港日明、金额准、放单承诺快，帮买家财务零障碍付款，回款速度最快！',
      terms: ['bl', 'ci', 'pl', 'eta', 'telex_release']
    },
    {
      id: 'q2326', ch: 14, mod: 'm3', type: 'multi', diff: '中',
      q: '【多选题】收到海外买家严厉的英文质量投诉邮件时，成熟 SOHO 的英文应对要点包括？',
      options: [
        '礼貌请对方提供清晰故障照片、短视频、批次号及外箱状态以便核查根因',
        '核实后迅速拿出务实方案（如免费补寄改良配件包、视频更换指导或合理折让）',
        '向买家说明货损源于合作工厂工艺问题，直接提供工厂联系方式由买家自行找厂索赔',
        '24 小时内迅速回复，先致歉安抚情绪、不第一时间推卸指责买家'
      ],
      ans: [0, 1, 3],
      exp: 'SOHO 是外销合同的直接签约卖方，绝不能把责任甩给合作工厂让买家自行联系工厂索赔！迅速响应致歉、取证查因并拿出务实闭环方案，最能化解危机并赢得高价值复购。',
      terms: ['spare_parts', 'sales_contract', 'soho']
    },
    {
      id: 'q2327', ch: 5, mod: 'm3', type: 'calc', diff: '易',
      q: '【英文询盘算账】买家英文邮件写道："Our target price is USD 30.00/pc FOB Ningbo for 500 pcs, can you accept?"（500 台目标价 30 美元/台 FOB 宁波）。已知我方单台扣退税并摊完港杂的综合成本为 180 元，结汇汇率按 7.20（教学假设）测算。若按目标价成交，折合人民币单价、500 台总毛利与销售毛利率分别是？',
      options: [
        '216 元/台，总毛利 15,000 元，毛利率 16.67%',
        '210 元/台，总毛利 15,000 元，毛利率 14.29%',
        '216 元/台，总毛利 18,000 元，毛利率 16.67%',
        '216 元/台，总毛利 18,000 元，毛利率 20.00%'
      ],
      ans: 2,
      exp: '人民币单价 = 30 × 7.20 = 216 元；单台毛利 = 216 − 180 = 36 元；500 台总毛利 = 36 × 500 = 18,000 元；销售毛利率 = 36 ÷ 216 ≈ 16.67%（可结合本单费用结构与周转节奏评估接单；注意 36 ÷ 180 = 20% 是成本加成率而非销售毛利率）。',
      terms: ['target_price', 'fob', 'gross_margin']
    },
    {
      id: 'q2328', ch: 6, mod: 'm3', type: 'calc', diff: '易',
      q: '【英文还盘折扣算账】英文报价单列明 `"500 pcs: USD 42/pc FOB Shenzhen"`，买家回信选 500 台并争取 2% 早付折扣（2% early payment discount）。按汇率 7.20（教学假设）核算，折后美元总价及折合人民币收入分别是？',
      options: [
        'USD 20,580；148,176 元',
        'USD 21,000；151,200 元',
        'USD 20,400；146,880 元',
        'USD 20,580；144,060 元'
      ],
      ans: 0,
      exp: '原总价 = 500 × 42 = USD 21,000；给 2% 折扣后 = 21,000 × (1 − 2%) = USD 20,580（少收 USD 420）；折合人民币 = 20,580 × 7.20 = 148,176 元。',
      terms: ['tiered_price', 'fob', 'fx_settlement']
    },
    {
      id: 'q2329', ch: 13, mod: 'm3', type: 'calc', diff: '中',
      q: '【英文催款金额核算】准备发英文催款信：合同原总额 USD 36,000（T/T 30% 定金 + 70% 尾款），买家付定金时因 SHA 被中转行扣费 USD 40，出货前又书面增购了 USD 240 的备件包。催款邮件中应付尾款准确金额及按汇率 7.20（教学假设）折合人民币分别是？',
      options: [
        'USD 25,400；182,880 元',
        'USD 25,200；181,440 元',
        'USD 25,440；183,168 元',
        'USD 25,480；183,456 元'
      ],
      ans: 3,
      exp: '原 70% 尾款 = 36,000 × 70% = USD 25,200；加上定金中转行扣费差额 USD 40 与增购备件 USD 240 → 应收尾款 = 25,200 + 40 + 240 = USD 25,480；折合人民币 = 25,480 × 7.20 = 183,456 元。',
      terms: ['receivable', 'sha_fee', 'spare_parts']
    },
    {
      id: 'q2330', ch: 14, mod: 'm3', type: 'calc', diff: '中',
      q: '【英文投诉赔付比选】买家发英文投诉信称 300 台中有 6 台外壳运输压裂，要求方案 A：整单每台折让赔 USD 3（共 USD 900）。你英文回信提出方案 B：免费空运补发 6 个新外壳（成本 50 元/个 + 国际快递 420 元）+ 下单抵扣 USD 100 诚意券（汇率按 7.20 教学假设测算）。方案 B 比方案 A 少损失多少元人民币？',
      options: ['4,320 元', '5,760 元', '1,440 元', '5,040 元'],
      ans: 3,
      exp: '方案 A 损失 = 300 × 3 × 7.20 = 6,480 元；方案 B 成本 = 6 × 50 + 420 + 100 × 7.20 = 300 + 420 + 720 = 1,440 元；方案 B 净省 = 6,480 − 1,440 = 5,040 元，还顺带锁定了买家下一单复购！',
      terms: ['spare_parts', 'net_profit']
    },
    {
      id: 'q2331', ch: 5, mod: 'm3', type: 'calc', diff: '易',
      q: '【英文英镑报价换算】英国买家来信：`"Please quote in GBP for 300 units FOB Shenzhen."` 已知我方每台含目标毛利的人民币理想售价为 270 元，银行英镑现汇买入价按 9.00（教学假设）测算。邮件中单价与 300 台总价应报多少英镑（折合多少人民币）？',
      options: [
        'GBP 30.00/台，总价 GBP 9,000（折 81,000 元）',
        'GBP 32.00/台，总价 GBP 9,600（折 86,400 元）',
        'GBP 27.00/台，总价 GBP 8,100（折 72,900 元）',
        'GBP 37.50/台，总价 GBP 11,250（折 81,000 元）'
      ],
      ans: 0,
      exp: '英镑单价 = 270 ÷ 9.00 = GBP 30.00/台；300 台总价 = 300 × 30 = GBP 9,000；折合人民币 = 9,000 × 9.00 = 81,000 元。切忌错把英镑汇率当美元 7.20 来除！',
      terms: ['fob', 'fx_settlement']
    },
    {
      id: 'q2332', ch: 6, mod: 'm3', type: 'calc', diff: '易',
      q: '【英文样品费抵扣算账】英文 PI 写明 `"Sample fee USD 150 will be deducted from the 70% balance of first bulk order >= 300 pcs."` 现买家下 400 台大单、单价 USD 35（30% 定金 + 70% 尾款，汇率按 7.20 教学假设测算）。则大单定金、抵扣后尾款及尾款折合人民币分别是？',
      options: [
        '定金 USD 4,200；尾款 USD 9,800（折 70,560 元）',
        '定金 USD 4,050；尾款 USD 9,800（折 70,560 元）',
        '定金 USD 4,200；尾款 USD 9,650（折 69,480 元）',
        '定金 USD 4,200；尾款 USD 9,500（折 68,400 元）'
      ],
      ans: 2,
      exp: '合同总额 = 400 × 35 = USD 14,000；30% 定金 = 14,000 × 30% = USD 4,200；原 70% 尾款 = USD 9,800，按约定从尾款抵扣样费 USD 150 → 实收尾款 = USD 9,650（折人民币 9,650 × 7.20 = 69,480 元）。',
      terms: ['pi', 'deposit', 'receivable']
    },
    {
      id: 'q2333', ch: 12, mod: 'm3', type: 'calc', diff: '易',
      q: '【英文滞箱费提醒核算】英文催款邮件提醒买家：`"Free time at destination is 7 days; detention is USD 90/day thereafter."`（目的港免用箱 7 天，超期滞箱费 90 美元/天，教学假设）。若买家拖延付款导致到港第 12 天才还空柜，将产生多少滞箱费（按汇率 7.20 教学假设折合人民币）？',
      options: [
        'USD 630（折 4,536 元）',
        'USD 450（折 3,240 元）',
        'USD 360（折 2,592 元）',
        'USD 1,080（折 7,776 元）'
      ],
      ans: 1,
      exp: '超期天数 = 12 − 7 = 5 天；滞箱费 = 5 × 90 = USD 450；折合人民币 = 450 × 7.20 = 3,240 元。在催款信中帮买家算清这笔成本，往往能促使其当天打款！',
      terms: ['free_time', 'detention', 'receivable']
    },
    {
      id: 'q2334', ch: 5, mod: 'm3', type: 'calc', diff: '中',
      q: '【英文汇率重核条款算账】英文报价注明 `"Based on USD/CNY = 7.20; re-quote if rate fluctuates > 2%."`（教学假设）。问汇率跌破多少时触发重核？若一笔 USD 50,000 订单未执行重核条款（仍按原美元价收款）且最终实际下跌 2.5%（至 7.02），我方将少收多少元人民币？',
      options: [
        '跌破 7.128 触发；少收 9,000 元',
        '跌破 7.056 触发；少收 9,000 元',
        '跌破 7.000 触发；少收 10,000 元',
        '跌破 7.056 触发；少收 7,200 元'
      ],
      ans: 1,
      exp: '下浮 2% 触发线 = 7.20 × (1 − 2%) = 7.056；若未执行重核且实际下跌 2.5% 即跌 7.20 × 2.5% = 0.18（至 7.02），USD 50,000 少收人民币 = 50,000 × 0.18 = 9,000 元！',
      terms: ['validity', 'fx_settlement', 'gross_profit']
    }
  ];

  window.QUIZ_BANK.QUESTIONS = window.QUIZ_BANK.QUESTIONS.concat(Q);
})();
