/* ==========================================================================
   外贸单据系统 v1 - 数据模型、计算引擎、一致性检查、本地存储与备份
   纯离线零依赖，不联网、不上传任何数据
   ========================================================================== */

(function (global) {
  'use strict';

  var STORAGE_KEY = 'ftd_system_workbench_phase1';
  var SCHEMA_VERSION = 2;

  var ORDER_STATUSES = [
    '询价', '已报价', 'PI', '合同', '生产中',
    '已订舱', '已报关', '已出运', '已交单', '已收款',
    '佣金已结', '完成'
  ];

  var INCOTERMS = [
    { code: 'EXW', cn: '工厂交货', defaultFreight: 'FREIGHT COLLECT', sellerInsures: false },
    { code: 'FCA', cn: '货交承运人', defaultFreight: 'FREIGHT COLLECT', sellerInsures: false },
    { code: 'FOB', cn: '装运港船上交货', defaultFreight: 'FREIGHT COLLECT', sellerInsures: false },
    { code: 'CFR', cn: '成本加运费', defaultFreight: 'FREIGHT PREPAID', sellerInsures: false },
    { code: 'CIF', cn: '成本、保险费加运费', defaultFreight: 'FREIGHT PREPAID', sellerInsures: true },
    { code: 'DAP', cn: '目的地交货', defaultFreight: 'FREIGHT PREPAID', sellerInsures: false },
    { code: 'DDP', cn: '完税后交货', defaultFreight: 'FREIGHT PREPAID', sellerInsures: true }
  ];

  var CURRENCIES = {
    USD: { code: 'USD', symbol: '$', enSingular: 'U.S. DOLLAR', enPlural: 'U.S. DOLLARS', subSingular: 'CENT', subPlural: 'CENTS', cnName: '美元', customsCode: '502' },
    EUR: { code: 'EUR', symbol: '€', enSingular: 'EURO', enPlural: 'EUROS', subSingular: 'CENT', subPlural: 'CENTS', cnName: '欧元', customsCode: '300' },
    CNY: { code: 'CNY', symbol: '¥', enSingular: 'CHINESE YUAN', enPlural: 'CHINESE YUAN', subSingular: 'FEN', subPlural: 'FEN', cnName: '人民币', customsCode: '142' },
    GBP: { code: 'GBP', symbol: '£', enSingular: 'POUND STERLING', enPlural: 'POUNDS STERLING', subSingular: 'PENNY', subPlural: 'PENCE', cnName: '英镑', customsCode: '303' },
    JPY: { code: 'JPY', symbol: '¥', enSingular: 'JAPANESE YEN', enPlural: 'JAPANESE YEN', subSingular: 'SEN', subPlural: 'SEN', cnName: '日元', customsCode: '116' },
    AUD: { code: 'AUD', symbol: 'A$', enSingular: 'AUSTRALIAN DOLLAR', enPlural: 'AUSTRALIAN DOLLARS', subSingular: 'CENT', subPlural: 'CENTS', cnName: '澳元', customsCode: '601' },
    HKD: { code: 'HKD', symbol: 'HK$', enSingular: 'HONG KONG DOLLAR', enPlural: 'HONG KONG DOLLARS', subSingular: 'CENT', subPlural: 'CENTS', cnName: '港币', customsCode: '110' },
    CAD: { code: 'CAD', symbol: 'C$', enSingular: 'CANADIAN DOLLAR', enPlural: 'CANADIAN DOLLARS', subSingular: 'CENT', subPlural: 'CENTS', cnName: '加元', customsCode: '501' }
  };

  var TRANSPORT_MODES = [
    { value: '海运整柜', en: 'BY SEA (FCL)', customsCn: '水路运输 (2)' },
    { value: '海运拼柜', en: 'BY SEA (LCL)', customsCn: '水路运输 (2)' },
    { value: '空运', en: 'BY AIR', customsCn: '航空运输 (5)' },
    { value: '铁路', en: 'BY RAIL', customsCn: '铁路运输 (3)' },
    { value: '陆运', en: 'BY ROAD / TRUCK', customsCn: '公路运输 (4)' },
    { value: '快递', en: 'BY EXPRESS COURIER', customsCn: '其他运输 (9)' }
  ];

  var PAYMENT_METHODS = ['T/T', 'L/C', 'D/P', 'D/A', 'O/A'];

  var CO_TYPES = [
    '一般原产地证 CO',
    'FORM A (普惠制)',
    'FORM E (中国-东盟)',
    'FORM F (中国-智利)',
    'RCEP 原产地证',
    '中韩 FTA 原产地证',
    '中澳 FTA 原产地证'
  ];

  var DOC_GROUPS = [
    { id: 'trade', title: '一、交易类（英文）' },
    { id: 'logistics', title: '二、物流类' },
    { id: 'customs', title: '三、报关与官方资料类（草稿/资料单）' },
    { id: 'finance', title: '四、财务类' },
    { id: 'presentation', title: '五、交单与核对类' }
  ];

  var DOC_LIST = [
    // 一、交易类（英文）
    { id: 'QT', num: 1, group: 'trade', abbr: 'QT', titleCn: '报价单', titleEn: 'Quotation', lang: 'en', isOfficialDraft: false, isInternal: false, isBuyerFacing: true },
    { id: 'PI', num: 2, group: 'trade', abbr: 'PI', titleCn: '形式发票 PI', titleEn: 'Proforma Invoice', lang: 'en', isOfficialDraft: false, isInternal: false, isBuyerFacing: true },
    { id: 'SC', num: 3, group: 'trade', abbr: 'SC', titleCn: '销售合同', titleEn: 'Sales Contract', lang: 'en', isOfficialDraft: false, isInternal: false, isBuyerFacing: true },
    { id: 'CI', num: 4, group: 'trade', abbr: 'CI', titleCn: '商业发票 CI', titleEn: 'Commercial Invoice', lang: 'en', isOfficialDraft: false, isInternal: false, isBuyerFacing: true },
    { id: 'PL', num: 5, group: 'trade', abbr: 'PL', titleCn: '装箱单', titleEn: 'Packing List', lang: 'en', isOfficialDraft: false, isInternal: false, isBuyerFacing: true },
    { id: 'WML', num: 6, group: 'trade', abbr: 'WML', titleCn: '重量尺码单', titleEn: 'Weight & Measurement List', lang: 'en', isOfficialDraft: false, isInternal: false, isBuyerFacing: true },
    // 二、物流类
    { id: 'BN', num: 7, group: 'logistics', abbr: 'BN', titleCn: '订舱托书', titleEn: 'Booking Note / Shipping Instruction', lang: 'bi', isOfficialDraft: false, isInternal: false, isBuyerFacing: false },
    { id: 'BLI', num: 8, group: 'logistics', abbr: 'BLI', titleCn: '提单补料单', titleEn: 'B/L Instruction', lang: 'en', isOfficialDraft: true, isInternal: false, isBuyerFacing: true },
    { id: 'SM', num: 9, group: 'logistics', abbr: 'SM', titleCn: '唛头单', titleEn: 'Shipping Marks', lang: 'en', isOfficialDraft: false, isInternal: false, isBuyerFacing: true },
    { id: 'LOI', num: 10, group: 'logistics', abbr: 'LOI', titleCn: '电放保函', titleEn: 'Telex Release LOI', lang: 'en', isOfficialDraft: false, isInternal: false, isBuyerFacing: true },
    { id: 'DN', num: 11, group: 'logistics', abbr: 'DN', titleCn: '送货单', titleEn: 'Delivery Note', lang: 'cn', isOfficialDraft: false, isInternal: false, isBuyerFacing: false },
    // 三、报关与官方资料类
    { id: 'CD', num: 12, group: 'customs', abbr: 'CD', titleCn: '报关资料单', titleEn: 'Customs Declaration Data Sheet', lang: 'cn', isOfficialDraft: true, isInternal: false, isBuyerFacing: false },
    { id: 'CO', num: 13, group: 'customs', abbr: 'CO', titleCn: '原产地证申请资料单', titleEn: 'Certificate of Origin Application', lang: 'bi', isOfficialDraft: true, isInternal: false, isBuyerFacing: false },
    { id: 'INS', num: 14, group: 'customs', abbr: 'INS', titleCn: '报检资料单', titleEn: 'Inspection Application Data Sheet', lang: 'cn', isOfficialDraft: true, isInternal: false, isBuyerFacing: false },
    { id: 'INSU', num: 15, group: 'customs', abbr: 'INSU', titleCn: '投保单资料', titleEn: 'Insurance Instruction', lang: 'bi', isOfficialDraft: true, isInternal: false, isBuyerFacing: false },
    // 四、财务类
    { id: 'PR', num: 16, group: 'finance', abbr: 'PR', titleCn: '付款通知', titleEn: 'Payment Request / Debit Note', lang: 'en', isOfficialDraft: false, isInternal: false, isBuyerFacing: true },
    { id: 'SOA', num: 17, group: 'finance', abbr: 'SOA', titleCn: '对账单', titleEn: 'Statement of Account', lang: 'en', isOfficialDraft: false, isInternal: false, isBuyerFacing: true },
    { id: 'COMM', num: 18, group: 'finance', abbr: 'COMM', titleCn: '佣金结算单（内部）', titleEn: 'Commission Settlement', lang: 'cn', isOfficialDraft: false, isInternal: true, isBuyerFacing: false },
    { id: 'PO', num: 19, group: 'finance', abbr: 'PO', titleCn: '国内采购单', titleEn: 'Domestic Purchase Order', lang: 'cn', isOfficialDraft: false, isInternal: false, isBuyerFacing: false },
    { id: 'VAT', num: 20, group: 'finance', abbr: 'VAT', titleCn: '增值税发票开票资料单', titleEn: 'VAT Invoice Billing Data Sheet', lang: 'cn', isOfficialDraft: true, isInternal: false, isBuyerFacing: false },
    { id: 'TAX', num: 21, group: 'finance', abbr: 'TAX', titleCn: '出口退税资料清单', titleEn: 'Export Tax Refund Checklist', lang: 'cn', isOfficialDraft: false, isInternal: false, isBuyerFacing: false },
    // 五、交单与核对类
    { id: 'CHK', num: 22, group: 'presentation', abbr: 'CHK', titleCn: '单据清单', titleEn: 'Document Checklist', lang: 'bi', isOfficialDraft: false, isInternal: false, isBuyerFacing: false },
    { id: 'LCC', num: 23, group: 'presentation', abbr: 'LCC', titleCn: '信用证交单核对表', titleEn: 'L/C Checklist', lang: 'bi', isOfficialDraft: false, isInternal: false, isBuyerFacing: false },
    { id: 'BOE', num: 24, group: 'presentation', abbr: 'BOE', titleCn: '汇票草稿', titleEn: 'Bill of Exchange Draft', lang: 'en', isOfficialDraft: true, isInternal: false, isBuyerFacing: true }
  ];

  /* ==================== 基础数值与格式化工具 ==================== */
  function num(v) {
    if (v === null || v === undefined || v === '') return 0;
    var n = Number(v);
    return isFinite(n) ? n : 0;
  }

  function round2(v) {
    return Math.round((num(v) + Number.EPSILON) * 100) / 100;
  }

  function round3(v) {
    return Math.round((num(v) + Number.EPSILON) * 1000) / 1000;
  }

  function round4(v) {
    return Math.round((num(v) + Number.EPSILON) * 10000) / 10000;
  }

  function uid(prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function todayStr() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  function formatMoney(v, decimals) {
    var d = decimals === undefined ? 2 : decimals;
    var n = num(v);
    return n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  function formatInt(v) {
    return Math.round(num(v)).toLocaleString('en-US');
  }

  function formatQty(v) {
    var n = num(v);
    if (Math.abs(n - Math.round(n)) < 0.0001) {
      return Math.round(n).toLocaleString('en-US');
    }
    return n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 3 });
  }

  function formatCBM(v) {
    return round3(v).toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  }

  function formatWeight(v) {
    var n = round2(v);
    if (Math.abs(n - Math.round(n)) < 0.0001) {
      return Math.round(n).toLocaleString('en-US');
    }
    return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  /* ==================== 英文金额大写 ==================== */
  var EN_ONES = [
    '', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE',
    'TEN', 'ELEVEN', 'TWELVE', 'THIRTEEN', 'FOURTEEN', 'FIFTEEN', 'SIXTEEN',
    'SEVENTEEN', 'EIGHTEEN', 'NINETEEN'
  ];
  var EN_TENS = ['', '', 'TWENTY', 'THIRTY', 'FORTY', 'FIFTY', 'SIXTY', 'SEVENTY', 'EIGHTY', 'NINETY'];
  var EN_SCALES = ['', 'THOUSAND', 'MILLION', 'BILLION', 'TRILLION'];

  function threeDigitsToEn(n) {
    var parts = [];
    var h = Math.floor(n / 100);
    var rem = n % 100;
    if (h > 0) {
      parts.push(EN_ONES[h] + ' HUNDRED');
    }
    if (rem > 0) {
      if (rem < 20) {
        parts.push(EN_ONES[rem]);
      } else {
        var t = Math.floor(rem / 10);
        var o = rem % 10;
        parts.push(o > 0 ? (EN_TENS[t] + '-' + EN_ONES[o]) : EN_TENS[t]);
      }
    }
    return parts.join(' ');
  }

  function intToEnWords(n) {
    if (n === 0) return 'ZERO';
    var chunks = [];
    var scaleIdx = 0;
    var temp = Math.floor(n);
    while (temp > 0) {
      var chunk = temp % 1000;
      if (chunk > 0) {
        var words = threeDigitsToEn(chunk);
        if (EN_SCALES[scaleIdx]) {
          words += ' ' + EN_SCALES[scaleIdx];
        }
        chunks.unshift(words);
      }
      temp = Math.floor(temp / 1000);
      scaleIdx++;
    }
    return chunks.join(' ');
  }

  function amountToEnglishWords(amount, currencyCode) {
    var cur = CURRENCIES[currencyCode] || {
      code: currencyCode || 'USD',
      enSingular: currencyCode || 'USD',
      enPlural: currencyCode || 'USD',
      subSingular: 'CENT',
      subPlural: 'CENTS'
    };
    var val = num(amount);
    var neg = val < 0;
    var totalCents = Math.round(Math.abs(val) * 100);
    var whole = Math.floor(totalCents / 100);
    var cents = totalCents % 100;

    var curWord = whole === 1 ? cur.enSingular : cur.enPlural;
    var str = (neg ? 'MINUS ' : '') + curWord + ' ' + intToEnWords(whole);
    if (cents > 0) {
      var subWord = cents === 1 ? cur.subSingular : cur.subPlural;
      str += ' AND ' + subWord + ' ' + intToEnWords(cents);
    }
    return 'SAY TOTAL ' + str + ' ONLY.';
  }

  /* ==================== 人民币中文大写 ==================== */
  function amountToChineseRMB(amount) {
    var val = num(amount);
    var neg = val < 0 ? '负' : '';
    var totalFen = Math.round(Math.abs(val) * 100);
    if (totalFen === 0) return '人民币零元整';

    var digits = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'];
    var smallUnits = ['', '拾', '佰', '仟'];
    var bigUnits = ['', '万', '亿', '兆'];

    var yuan = Math.floor(totalFen / 100);
    var jiao = Math.floor((totalFen % 100) / 10);
    var fen = totalFen % 10;

    var intStr = '';
    if (yuan === 0) {
      intStr = '';
    } else {
      var strYuan = String(yuan);
      var groupCount = Math.ceil(strYuan.length / 4);
      var padded = strYuan.padStart(groupCount * 4, '0');
      var zeroPending = false;
      for (var g = 0; g < groupCount; g++) {
        var slice = padded.slice(g * 4, g * 4 + 4);
        var groupStr = '';
        var groupHasVal = false;
        for (var i = 0; i < 4; i++) {
          var d = Number(slice[i]);
          if (d === 0) {
            if (groupHasVal || intStr.length > 0) {
              zeroPending = true;
            }
          } else {
            if (zeroPending) {
              groupStr += '零';
              zeroPending = false;
            }
            groupStr += digits[d] + smallUnits[3 - i];
            groupHasVal = true;
          }
        }
        if (groupHasVal) {
          intStr += groupStr + bigUnits[groupCount - 1 - g];
          zeroPending = false;
        }
      }
      intStr += '元';
    }

    var decStr = '';
    if (jiao === 0 && fen === 0) {
      decStr = '整';
    } else {
      if (jiao > 0) {
        decStr += digits[jiao] + '角';
      } else if (yuan > 0 && fen > 0) {
        decStr += '零';
      }
      if (fen > 0) {
        decStr += digits[fen] + '分';
      }
    }
    return '人民币' + neg + intStr + decStr;
  }

  /* ==================== 订单核心计算引擎 ==================== */
  function calcOrder(order) {
    var items = (order && Array.isArray(order.items)) ? order.items : [];
    var calcItems = [];
    var subtotal = 0;
    var totalQty = 0;
    var totalCartons = 0;
    var totalNW = 0;
    var totalGW = 0;
    var totalCBM = 0;
    var purchaseTotalCny = 0;
    var unitMap = {};

    for (var i = 0; i < items.length; i++) {
      var it = items[i] || {};
      var qty = num(it.qty);
      var unitPrice = num(it.unitPrice);
      var purchasePriceCny = num(it.purchasePriceCny);
      var cartons = num(it.cartons);
      var qtyPerCarton = num(it.qtyPerCarton);
      var nwPerCarton = num(it.nwPerCarton);
      var gwPerCarton = num(it.gwPerCarton);
      var cartonL = num(it.cartonL);
      var cartonW = num(it.cartonW);
      var cartonH = num(it.cartonH);

      var lineAmount = round2(qty * unitPrice);
      var linePurchaseCny = round2(qty * purchasePriceCny);
      var lineNW = round2(cartons * nwPerCarton);
      var lineGW = round2(cartons * gwPerCarton);
      var unitCBM = round4((cartonL * cartonW * cartonH) / 1000000);
      var lineCBM = round4(cartons * (cartonL * cartonW * cartonH) / 1000000);
      var expectedQty = round2(cartons * qtyPerCarton);
      var qtyMismatch = (cartons > 0 || qtyPerCarton > 0) && Math.abs(expectedQty - qty) > 0.0001;
      var weightError = (gwPerCarton > 0 || nwPerCarton > 0) && gwPerCarton < nwPerCarton;

      var unitKey = (it.unit || 'PCS').trim().toUpperCase() || 'PCS';
      unitMap[unitKey] = (unitMap[unitKey] || 0) + qty;

      subtotal = round2(subtotal + lineAmount);
      totalQty = round2(totalQty + qty);
      totalCartons = round2(totalCartons + cartons);
      totalNW = round2(totalNW + lineNW);
      totalGW = round2(totalGW + lineGW);
      totalCBM = round4(totalCBM + lineCBM);
      purchaseTotalCny = round2(purchaseTotalCny + linePurchaseCny);

      calcItems.push({
        index: i,
        raw: it,
        qty: qty,
        unit: unitKey,
        unitPrice: unitPrice,
        purchasePriceCny: purchasePriceCny,
        cartons: cartons,
        qtyPerCarton: qtyPerCarton,
        nwPerCarton: nwPerCarton,
        gwPerCarton: gwPerCarton,
        cartonL: cartonL,
        cartonW: cartonW,
        cartonH: cartonH,
        lineAmount: lineAmount,
        linePurchaseCny: linePurchaseCny,
        lineNW: lineNW,
        lineGW: lineGW,
        unitCBM: unitCBM,
        lineCBM: round3(lineCBM),
        expectedQty: expectedQty,
        qtyMismatch: qtyMismatch,
        weightError: weightError
      });
    }

    var discountValue = num(order && order.discountValue);
    var discountAmount = (order && order.discountType === 'percent')
      ? round2(subtotal * discountValue / 100)
      : round2(discountValue);

    var freight = round2(num(order && order.freight));
    var insurance = round2(num(order && order.insurance));
    var otherCharges = round2(num(order && order.otherCharges));

    var totalAmount = round2(subtotal - discountAmount + freight + insurance + otherCharges);
    var currency = (order && order.currency) || 'USD';
    var amountInWords = amountToEnglishWords(totalAmount, currency);

    var depositPercent = num(order && order.depositPercent);
    var depositAmount = round2(totalAmount * depositPercent / 100);
    var balanceAmount = round2(totalAmount - depositAmount);

    var exchangeRate = num(order && order.exchangeRate);
    var cnyAmount = round2(totalAmount * exchangeRate);

    // 佣金（严格内部使用，严禁传入买方单据）
    var commissionValue = num(order && order.commissionValue);
    var commissionAmount = (order && order.commissionType === 'percent')
      ? round2((order.commissionBase === 'goods' ? subtotal : totalAmount) * commissionValue / 100)
      : round2(commissionValue);
    var commissionCny = round2(commissionAmount * exchangeRate);

    // 投保金额（默认 CIF × 110%，比例可改）
    var insuranceRatePct = num(order && order.insuranceRatePct);
    if (insuranceRatePct <= 0) insuranceRatePct = 110;
    var insuredAmount = round2(totalAmount * insuranceRatePct / 100);
    var insuredAmountWords = amountToEnglishWords(insuredAmount, currency);

    var paidAmount = round2(num(order && order.paidAmount));
    var unpaidAmount = round2(totalAmount - paidAmount);

    var unitParts = [];
    Object.keys(unitMap).forEach(function (u) {
      unitParts.push(formatQty(unitMap[u]) + ' ' + u);
    });

    return {
      items: calcItems,
      subtotal: subtotal,
      discountAmount: discountAmount,
      freight: freight,
      insurance: insurance,
      otherCharges: otherCharges,
      totalAmount: totalAmount,
      currency: currency,
      amountInWords: amountInWords,
      totalQty: totalQty,
      unitSummary: unitParts.join(' + ') || '0 PCS',
      totalCartons: totalCartons,
      totalNW: totalNW,
      totalGW: totalGW,
      totalCBM: round3(totalCBM),
      depositPercent: depositPercent,
      depositAmount: depositAmount,
      balanceAmount: balanceAmount,
      exchangeRate: exchangeRate,
      cnyAmount: cnyAmount,
      commissionAmount: commissionAmount,
      commissionCny: commissionCny,
      insuranceRatePct: insuranceRatePct,
      insuredAmount: insuredAmount,
      insuredAmountWords: insuredAmountWords,
      purchaseTotalCny: purchaseTotalCny,
      purchaseTotalCnyWords: amountToChineseRMB(purchaseTotalCny),
      paidAmount: paidAmount,
      unpaidAmount: unpaidAmount
    };
  }

  /* ==================== 关联基础资料查询 ==================== */
  function resolveOrderEntities(order, db) {
    var companies = (db && db.companies) || [];
    var customers = (db && db.customers) || [];
    var seller = companies.find(function (c) { return c.id === order.sellerId; }) || null;
    var agent = companies.find(function (c) { return c.id === order.agentId; }) || null;
    var factory = companies.find(function (c) { return c.id === order.factoryId; }) || null;
    var buyer = customers.find(function (c) { return c.id === order.buyerId; }) || null;

    var buyerBlock = buyer
      ? [buyer.companyName, buyer.address, buyer.country, (buyer.contact ? 'ATTN: ' + buyer.contact : ''), (buyer.tel ? 'TEL: ' + buyer.tel : ''), (buyer.email ? 'EMAIL: ' + buyer.email : '')].filter(Boolean).join('\n')
      : '';

    var consigneeText = order.consigneeSameAsBuyer
      ? (buyerBlock || '')
      : (order.consignee || (buyer && !buyer.consigneeSameAsBuyer ? buyer.consignee : buyerBlock) || '');

    var notifyText = order.notifySameAsBuyer
      ? 'SAME AS CONSIGNEE'
      : (order.notifyParty || (buyer && !buyer.notifySameAsBuyer ? buyer.notifyParty : 'SAME AS CONSIGNEE') || '');

    return {
      seller: seller,
      agent: agent,
      factory: factory,
      buyer: buyer,
      buyerBlock: buyerBlock,
      consigneeText: consigneeText,
      notifyText: notifyText
    };
  }

  /* ==================== 一致性检查引擎 ==================== */
  var COMMISSION_LEAK_RE = /(commission|\bcomm\.?\b|kickback|rebate|佣金|回扣|返点|提成)/i;

  function runConsistencyCheck(order, db) {
    var errors = [];
    var warnings = [];
    var passed = [];

    if (!order) {
      return { errors: [], warnings: [], passed: [], byDocType: [], summary: { red: 0, yellow: 0, green: 0 } };
    }

    var calc = calcOrder(order);
    var ent = resolveOrderEntities(order, db);

    function addErr(cat, title, detail, targetTab, affectedDocs) {
      errors.push({
        id: 'err_' + errors.length,
        severity: 'red',
        category: cat,
        title: title,
        detail: detail,
        targetTab: targetTab || 'basic',
        affectedDocs: affectedDocs || []
      });
    }

    function addWarn(cat, title, detail, targetTab, affectedDocs) {
      warnings.push({
        id: 'warn_' + warnings.length,
        severity: 'yellow',
        category: cat,
        title: title,
        detail: detail,
        targetTab: targetTab || 'basic',
        affectedDocs: affectedDocs || []
      });
    }

    function addPass(cat, title, detail) {
      passed.push({
        id: 'ok_' + passed.length,
        severity: 'green',
        category: cat,
        title: title,
        detail: detail
      });
    }

    // 1. 核心必填项检查（按单据类型归类）
    var byDocType = [];
    function checkDocGroup(groupName, missingRed, missingYellow, targetTab) {
      byDocType.push({
        groupName: groupName,
        missingRed: missingRed,
        missingYellow: missingYellow,
        targetTab: targetTab
      });
      if (missingRed.length > 0) {
        addErr('必填项缺失（' + groupName + '）', groupName + '缺少 ' + missingRed.length + ' 项关键必填资料', '缺失项：' + missingRed.join('、') + '。', targetTab, [groupName]);
      }
      if (missingYellow.length > 0) {
        addWarn('建议补充（' + groupName + '）', groupName + '有 ' + missingYellow.length + ' 项建议补充资料', '建议补充：' + missingYellow.join('、') + '。', targetTab, [groupName]);
      }
    }

    // 1A 交易类
    var tradeRed = [];
    var tradeYellow = [];
    if (!(order.orderNo || '').trim()) tradeRed.push('订单号');
    if (!order.orderDate) tradeRed.push('订单日期');
    if (!ent.seller) tradeRed.push('卖方/出口商');
    if (!ent.buyer) tradeRed.push('买家/客户');
    if (!order.incoterm) tradeRed.push('贸易术语 Incoterms');
    if (!order.currency) tradeRed.push('币种');
    if (!order.items || order.items.length === 0) tradeRed.push('产品明细行');
    if (!(order.incotermPlace || '').trim()) tradeYellow.push('贸易术语地点');
    if (!ent.seller || !ent.seller.bankAccount) tradeYellow.push('卖方收款银行资料（PI/付款通知需要）');
    if (!order.validUntil) tradeYellow.push('报价/PI有效期');
    checkDocGroup('交易类（报价/PI/合同/发票/装箱单）', tradeRed, tradeYellow, 'basic');

    // 1B 物流类
    var logRed = [];
    var logYellow = [];
    if (!(order.portOfLoading || '').trim()) logRed.push('装运港');
    if (!(order.portOfDischarge || '').trim()) logRed.push('卸货港');
    if (!(ent.consigneeText || '').trim()) logRed.push('收货人 Consignee');
    if (!(order.shippingMarks || '').trim()) logYellow.push('唛头 Shipping Marks（唛头单/装箱单/提单补料需要）');
    if (!(order.deliveryWarehouse || '').trim()) logYellow.push('送货仓库地址（送货单需要）');
    var shippedIdx = ORDER_STATUSES.indexOf(order.status);
    if (shippedIdx >= ORDER_STATUSES.indexOf('已出运')) {
      if (!(order.vesselVoyage || '').trim()) logYellow.push('船名航次（已出运订单建议补填）');
      if (!(order.blNo || '').trim()) logYellow.push('提单号（已出运订单建议补填）');
      if (!(order.containerNo || '').trim()) logYellow.push('柜号（已出运订单建议补填）');
    }
    checkDocGroup('物流类（订舱/提单补料/唛头/电放/送货单）', logRed, logYellow, 'logistics');

    // 1C 报关与官方资料类
    var cusRed = [];
    var cusYellow = [];
    if (!ent.seller || !(ent.seller.taxId || '').trim()) cusYellow.push('卖方统一社会信用代码/税号（报关资料单/开票资料单需要）');
    if (!ent.buyer || !(ent.buyer.country || '').trim()) cusYellow.push('买家国家/贸易国别（报关/原产地证需要）');
    var missingCnName = (order.items || []).filter(function (it) { return !(it.nameCn || '').trim(); });
    if (missingCnName.length > 0) cusYellow.push('部分明细缺少中文品名（报关/采购/送货单需要）');
    var missingDeclElem = (order.items || []).filter(function (it) { return !(it.declarationElements || '').trim(); });
    if (missingDeclElem.length > 0) cusYellow.push('部分明细未填报关申报要素（报关资料单将以占位栏提示）');
    checkDocGroup('报关与官方资料类（报关/CO/报检/投保）', cusRed, cusYellow, 'customs');

    // 1D 财务类
    var finRed = [];
    var finYellow = [];
    if (calc.exchangeRate <= 0) finYellow.push('汇率未填（影响人民币换算显示）');
    if (!ent.factory) finYellow.push('工厂资料未选（国内采购单/开票资料单需要）');
    var missingPurchasePrice = (order.items || []).filter(function (it) { return num(it.purchasePriceCny) <= 0; });
    if (missingPurchasePrice.length > 0) finYellow.push('部分明细未填工厂采购单价 RMB（影响国内采购单/开票资料单金额）');
    checkDocGroup('财务类（付款通知/对账单/佣金/采购/开票/退税）', finRed, finYellow, 'finance');

    // 1E 交单与核对类
    var preRed = [];
    var preYellow = [];
    if (order.paymentMethod === 'L/C') {
      if (!(order.lcNo || '').trim()) preYellow.push('信用证号 L/C No.');
      if (!(order.lcIssuingBank || '').trim()) preYellow.push('开证行 Issuing Bank');
    }
    checkDocGroup('交单与核对类（单据清单/L/C核对/汇票）', preRed, preYellow, 'finance');

    // 2. HS 编码检查
    var hsMissingLines = [];
    var hsBadLines = [];
    calc.items.forEach(function (ci, idx) {
      var hs = (ci.raw.hsCode || '').trim();
      var label = '第 ' + (idx + 1) + ' 行「' + (ci.raw.nameEn || ci.raw.nameCn || '未命名品名') + '」';
      if (!hs) {
        hsMissingLines.push(label);
      } else if (!/^\d{6,10}$/.test(hs.replace(/\./g, ''))) {
        hsBadLines.push(label + '（当前值：' + hs + '）');
      }
    });
    if (hsMissingLines.length > 0) {
      addErr('HS 编码缺失', '有 ' + hsMissingLines.length + ' 行产品未填写 HS 编码', '缺失明细：' + hsMissingLines.join('；') + '。请补充 8-10 位海关商品编码，否则报关资料单、原产地证及商业发票不完整。', 'items', ['报关资料单', '原产地证申请资料单', '报检资料单', '商业发票']);
    } else {
      addPass('HS 编码检查', '全部 ' + calc.items.length + ' 行产品均已填写 HS 编码', '各明细 HS 编码齐全。');
    }
    if (hsBadLines.length > 0) {
      addWarn('HS 编码格式提醒', '有 ' + hsBadLines.length + ' 行 HS 编码非标准 6-10 位纯数字', '请核对：' + hsBadLines.join('；') + '。', 'items', ['报关资料单', '原产地证申请资料单']);
    }

    // 3. 箱数 × 每箱数量 与 总数量核对
    var qtyMismatchLines = [];
    calc.items.forEach(function (ci, idx) {
      if (ci.qtyMismatch) {
        qtyMismatchLines.push(
          '第 ' + (idx + 1) + ' 行「' + (ci.raw.nameEn || ci.raw.nameCn || '未命名') + '」：箱数(' + ci.cartons + ') × 每箱数量(' + ci.qtyPerCarton + ') = ' + ci.expectedQty + ' ≠ 订单数量(' + ci.qty + ')'
        );
      }
    });
    if (qtyMismatchLines.length > 0) {
      addErr('箱数与数量不一致', '有 ' + qtyMismatchLines.length + ' 行「箱数 × 每箱数量」与「数量」对不上', qtyMismatchLines.join('\n'), 'items', ['装箱单', '重量尺码单', '商业发票', '报关资料单', '送货单']);
    } else if (calc.items.length > 0) {
      addPass('箱数与数量一致', '全部明细的「箱数 × 每箱数量」均等于订单数量', '总箱数 ' + formatQty(calc.totalCartons) + ' 箱，总数量 ' + calc.unitSummary + '。');
    }

    // 4. 毛重小于净重检查
    var weightErrLines = [];
    calc.items.forEach(function (ci, idx) {
      if (ci.weightError) {
        weightErrLines.push(
          '第 ' + (idx + 1) + ' 行「' + (ci.raw.nameEn || ci.raw.nameCn || '未命名') + '」：每箱毛重(' + ci.gwPerCarton + ' KGS) < 每箱净重(' + ci.nwPerCarton + ' KGS)'
        );
      }
    });
    if (weightErrLines.length > 0) {
      addErr('重量逻辑错误', '有 ' + weightErrLines.length + ' 行毛重小于净重', weightErrLines.join('\n') + '\n海关及装箱单要求毛重必须大于或等于净重。', 'items', ['装箱单', '重量尺码单', '报关资料单', '订舱托书', '提单补料单']);
    } else if (calc.items.length > 0) {
      addPass('重量逻辑正确', '全部明细毛重 ≥ 净重', '总净重 ' + formatWeight(calc.totalNW) + ' KGS，总毛重 ' + formatWeight(calc.totalGW) + ' KGS。');
    }

    // 5. 金额与单价检查
    if (calc.totalAmount <= 0) {
      addErr('总金额异常', '订单总金额为零或负数（当前：' + calc.currency + ' ' + formatMoney(calc.totalAmount) + '）', '请检查产品数量、单价、折扣与各项费用，正式出口单据总金额必须大于 0。', 'items', ['报价单', 'PI', '销售合同', '商业发票', '报关资料单']);
    } else {
      addPass('订单总金额有效', '订单总金额大于 0，金额大写已自动生成', calc.currency + ' ' + formatMoney(calc.totalAmount) + '（' + calc.amountInWords + '）。');
    }
    var zeroPriceLines = calc.items.filter(function (ci) { return ci.qty <= 0 || ci.unitPrice <= 0; });
    if (zeroPriceLines.length > 0) {
      addErr('明细数量/单价为零', '有 ' + zeroPriceLines.length + ' 行产品数量或单价 ≤ 0', '请检查明细行：第 ' + zeroPriceLines.map(function (z) { return z.index + 1; }).join('、') + ' 行。', 'items', ['商业发票', '报关资料单']);
    }

    // 5B. 箱规体积为 0 检查
    var zeroCbmLines = calc.items.filter(function (ci) { return ci.cartons > 0 && ci.lineCBM <= 0; });
    if (zeroCbmLines.length > 0) {
      addWarn('箱规尺寸未填写', '有 ' + zeroCbmLines.length + ' 行产品未填箱规长宽高，导致体积 CBM 为 0', '请检查第 ' + zeroCbmLines.map(function (z) { return z.index + 1; }).join('、') + ' 行箱规（cm）。', 'items', ['装箱单', '重量尺码单', '订舱托书', '提单补料单']);
    }

    // 6. 日期逻辑检查
    var dateErrs = [];
    if (order.deliveryDate && order.shipmentDate && order.deliveryDate > order.shipmentDate) {
      dateErrs.push('工厂交货日（' + order.deliveryDate + '）晚于装运日（' + order.shipmentDate + '），请确认排期。');
    }
    if (order.orderDate && order.shipmentDate && order.shipmentDate < order.orderDate) {
      dateErrs.push('装运日（' + order.shipmentDate + '）早于订单日期（' + order.orderDate + '）。');
    }
    if (order.orderDate && order.validUntil && order.validUntil < order.orderDate) {
      dateErrs.push('报价/PI有效期（' + order.validUntil + '）早于订单日期（' + order.orderDate + '）。');
    }
    if (dateErrs.length > 0) {
      addErr('日期逻辑错误', '发现 ' + dateErrs.length + ' 处日期先后顺序矛盾', dateErrs.join('\n'), 'basic', ['报价单', 'PI', '销售合同', '国内采购单', '订舱托书']);
    } else {
      addPass('日期逻辑正常', '订单日期、有效期、交货日、装运日先后顺序合理', '订单日 ' + (order.orderDate || '-') + '，交货日 ' + (order.deliveryDate || '-') + '，装运日 ' + (order.shipmentDate || '-') + '。');
    }

    // 7. 佣金误填到买家单据的风险项扫描
    var leakFindings = [];
    function scanLeak(fieldLabel, value) {
      if (!value) return;
      var m = String(value).match(COMMISSION_LEAK_RE);
      if (m) {
        leakFindings.push('「' + fieldLabel + '」包含敏感词 "' + m[0] + '"');
      }
    }
    if (order.printEnRemarks) {
      scanLeak('英文备注（已勾选印在单据上）', order.enRemarks);
    }
    scanLeak('包装种类',order.packageTypeCn);
    scanLeak('贸易地点',order.incotermPlace);
    scanLeak('唛头 Shipping Marks', order.shippingMarks);
    scanLeak('尾款条件 Balance Terms', order.balanceTerms);
    scanLeak('付款补充说明 Payment Notes', order.paymentNotes);
    scanLeak('其他费用名称 Other Charges Label', order.otherChargesLabel);
    calc.items.forEach(function (ci, idx) {
      scanLeak('第 ' + (idx + 1) + ' 行英文品名', ci.raw.nameEn);
      scanLeak('第 ' + (idx + 1) + ' 行规格型号', ci.raw.spec);
    });

    if (leakFindings.length > 0) {
      addErr(
        '佣金外泄风险（高危）',
        '检测到可能将佣金信息印入买方单据的风险项（' + leakFindings.length + ' 处）',
        leakFindings.join('；') + '。佣金为内部机密信息，严禁出现在报价、PI、合同、发票、装箱单等买方单据中，请立即清理上述字段或取消勾选「将英文备注印在单据上」！',
        'remarks',
        ['报价单', 'PI', '销售合同', '商业发票', '装箱单']
      );
    } else {
      addPass('佣金隔离检查通过', '未在买方可见字段中发现佣金字样', '系统已严格限制佣金仅显示在内部「18. 佣金结算单」中。');
    }

    if (calc.commissionAmount > 0 && order.commissionPayer === '买家') {
      addWarn('佣金支付方提示', '当前佣金支付方为「买家」', '请注意：系统默认不会把佣金印在商业发票和 PI 上；如需向买家另行收取或扣减，请另签独立协议，切勿直接写入商业发票导致清关风险。', 'finance', ['佣金结算单']);
    }

    // 8. 贸易术语与运保费提示
    if ((order.incoterm === 'CIF' || order.incoterm === 'CFR') && calc.freight <= 0) {
      addWarn('运保费提示', '当前贸易术语为 ' + order.incoterm + '，但运费为 0', '若海/空运费已直接含入商品单价可忽略；如需在报关资料单单独列明运费，请在「费用与付款」中填写。', 'finance', ['报关资料单', '商业发票']);
    }
    if (order.incoterm === 'CIF' && calc.insurance <= 0) {
      addWarn('保险费提示', '当前贸易术语为 CIF，但保险费为 0', 'CIF 条款由卖方投保，如保险费未单列可忽略，但请务必核对「15. 投保单资料」。', 'finance', ['报关资料单', '投保单资料']);
    }

    return {
      errors: errors,
      warnings: warnings,
      passed: passed,
      byDocType: byDocType,
      summary: {
        red: errors.length,
        yellow: warnings.length,
        green: passed.length
      }
    };
  }

  /* ==================== 交互式清单默认项 ==================== */
  function getDefaultTaxRefundChecklist() {
    return [
      { key: 'customs_dec', name: '出口货物报关单（电子信息/通关无纸化打印件）', required: true, status: '待补', refNo: '', note: '单据抬头、HS、数量、金额须与发票完全一致' },
      { key: 'ci', name: '出口商业发票（Commercial Invoice）', required: true, status: '已备齐', refNo: '', note: '由本系统自动生成' },
      { key: 'sc', name: '出口销售合同（Sales Contract）', required: true, status: '已备齐', refNo: '', note: '需双方签字盖章留档' },
      { key: 'pl', name: '出口装箱单（Packing List）', required: true, status: '已备齐', refNo: '', note: '件数、毛重、净重须与报关单一致' },
      { key: 'bl', name: '海运提单 / 空运单（B/L 或 AWB）', required: true, status: '待补', refNo: '', note: '出运后由船公司/货代签发' },
      { key: 'vat_inv', name: '增值税专用发票（进项专票及勾选认证记录）', required: true, status: '待补', refNo: '', note: '品名、单位、数量须与报关单匹配' },
      { key: 'po', name: '国内采购合同 / 采购单', required: true, status: '已备齐', refNo: '', note: '与工厂签订的采购单据' },
      { key: 'fx_slip', name: '银行收汇水单 / 结汇凭证', required: true, status: '待补', refNo: '', note: '留存外币入账通知书备查' },
      { key: 'warehouse_rec', name: '装货单 / 场站收据 / 送货签收单（备案单证）', required: true, status: '待补', refNo: '', note: '税务要求留存纸质/电子物流轨迹至少 5 年' },
      { key: 'agency_cert', name: '代理出口货物证明（委托代理出口适用）', required: false, status: '不适用', refNo: '', note: '自营出口无需此项' }
    ];
  }

  function getDefaultDocChecklist(paymentMethod, incoterm) {
    var pm = paymentMethod || 'T/T';
    var isCif = incoterm === 'CIF' || incoterm === 'DDP';
    if (pm === 'L/C') {
      return [
        { key: 'boe', nameCn: '汇票', nameEn: 'Bill of Exchange (Draft)', orig: '2', copy: '0', checked: false, note: '按 L/C 规定的付款期限及出票条款' },
        { key: 'ci', nameCn: '商业发票', nameEn: 'Signed Commercial Invoice', orig: '3', copy: '3', checked: true, note: '须与 L/C 品名描述逐字一致' },
        { key: 'pl', nameCn: '装箱单', nameEn: 'Packing List', orig: '3', copy: '3', checked: true, note: '列明每箱包装、净重、毛重、体积' },
        { key: 'bl', nameCn: '全套正本清洁已装船提单', nameEn: 'Full Set (3/3) Original Clean On Board B/L', orig: '3', copy: '3', checked: false, note: '按 L/C 要求做成空白背书或指定抬头' },
        { key: 'ins', nameCn: '海运保险单', nameEn: 'Marine Insurance Policy / Certificate', orig: isCif ? '2' : '0', copy: isCif ? '2' : '0', checked: false, note: isCif ? '按发票金额 110% 投保并空白背书' : '非 CIF 条款一般由买方投保' },
        { key: 'co', nameCn: '原产地证书', nameEn: 'Certificate of Origin', orig: '1', copy: '2', checked: false, note: '海关或贸促会签发正本' },
        { key: 'ben_cert', nameCn: '受益人证明', nameEn: "Beneficiary's Certificate", orig: '1', copy: '1', checked: false, note: '按 L/C 附加条款要求出具' },
        { key: 'ship_adv', nameCn: '装船通知副本', nameEn: 'Copy of Shipment Advice', orig: '0', copy: '2', checked: false, note: '装船后规定天数内发给申请人' }
      ];
    }
    if (pm === 'D/P' || pm === 'D/A') {
      return [
        { key: 'boe', nameCn: pm === 'D/P' ? '即期汇票' : '远期汇票', nameEn: pm === 'D/P' ? 'Sight Bill of Exchange' : 'Usance Bill of Exchange', orig: '2', copy: '0', checked: false, note: '交托收行随单托收' },
        { key: 'ci', nameCn: '商业发票', nameEn: 'Commercial Invoice', orig: '3', copy: '2', checked: true, note: '金额与汇票一致' },
        { key: 'pl', nameCn: '装箱单', nameEn: 'Packing List', orig: '3', copy: '2', checked: true, note: '与发票及提单件重尺一致' },
        { key: 'bl', nameCn: '全套正本海运提单', nameEn: 'Full Set (3/3) Original B/L', orig: '3', copy: '2', checked: false, note: '付款/承兑后代收行放单' },
        { key: 'ins', nameCn: '保险单', nameEn: 'Insurance Policy', orig: isCif ? '2' : '0', copy: isCif ? '1' : '0', checked: false, note: isCif ? 'CIF 条款卖方投保 110%' : '买方自理保险' },
        { key: 'co', nameCn: '原产地证书', nameEn: 'Certificate of Origin', orig: '1', copy: '1', checked: false, note: '如目的港清关需要' },
        { key: 'coll_inst', nameCn: '银行托收委托书', nameEn: 'Documentary Collection Instruction', orig: '1', copy: '0', checked: false, note: '向托收银行提交' }
      ];
    }
    // T/T or O/A
    return [
      { key: 'ci', nameCn: '商业发票', nameEn: 'Commercial Invoice', orig: '1', copy: '2', checked: true, note: '清关必备，先发扫描件确认' },
      { key: 'pl', nameCn: '装箱单', nameEn: 'Packing List', orig: '1', copy: '2', checked: true, note: '与发票、提单一致' },
      { key: 'bl', nameCn: '海运提单（正本或电放件）', nameEn: 'Bill of Lading (Original or Telex Release)', orig: '3', copy: '1', checked: false, note: pm === 'T/T' ? '收齐尾款后寄正本或安排电放' : '按赊销约定寄单/放单' },
      { key: 'co', nameCn: '原产地证书（如客户需要）', nameEn: 'Certificate of Origin (if required)', orig: '1', copy: '1', checked: false, note: '海关或贸促会官方签发' },
      { key: 'ins', nameCn: '保险单（CIF/DDP适用）', nameEn: 'Insurance Policy (if CIF/DDP)', orig: isCif ? '1' : '0', copy: isCif ? '1' : '0', checked: false, note: isCif ? '卖方负责投保 110%' : '非 CIF 条款不适用' },
      { key: 'soa', nameCn: pm === 'O/A' ? '对账单' : '付款通知 / 尾款请款单', nameEn: pm === 'O/A' ? 'Statement of Account' : 'Payment Request / Debit Note', orig: '0', copy: '1', checked: true, note: '提醒买方核对余额并汇款' }
    ];
  }

  function getDefaultLcChecklist() {
    return [
      { key: 'lc_boe', docName: '汇票 Bill of Exchange', requiredCopies: '2 Orig', actualCopies: '2 Orig', matchStatus: '待核对', checkPoint: '金额、大写、出票日期、付款期限、付款行抬头与 L/C 一致', note: '' },
      { key: 'lc_ci', docName: '商业发票 Commercial Invoice', requiredCopies: '3 Orig + 3 Copy', actualCopies: '3 Orig + 3 Copy', matchStatus: '待核对', checkPoint: '品名逐字相符、金额不超信用证、贸易术语/地点与 L/C 一致', note: '' },
      { key: 'lc_pl', docName: '装箱单 Packing List', requiredCopies: '3 Orig + 3 Copy', actualCopies: '3 Orig + 3 Copy', matchStatus: '待核对', checkPoint: '件数、净重、毛重、体积、唛头与发票及提单一致', note: '' },
      { key: 'lc_bl', docName: '海运提单 Bill of Lading', requiredCopies: '3/3 Orig + 3 Copy', actualCopies: '', matchStatus: '待核对', checkPoint: 'Consignee/Notify、装卸港、已装船日期≤最迟装运日、运费条款准确', note: '' },
      { key: 'lc_ins', docName: '保险单 Insurance Policy', requiredCopies: '2 Orig', actualCopies: '', matchStatus: '待核对', checkPoint: '签发日不晚于装船日、投保金额≥CIF 110%、币种及险别与 L/C 相符', note: '' },
      { key: 'lc_co', docName: '原产地证 Certificate of Origin', requiredCopies: '1 Orig + 2 Copy', actualCopies: '', matchStatus: '待核对', checkPoint: '签证机构符合 L/C 要求、HS 编码与发票/箱单一致', note: '' },
      { key: 'lc_other', docName: '受益人证明 / 装船通知', requiredCopies: '1 Orig', actualCopies: '', matchStatus: '待核对', checkPoint: '核对 L/C 47A 附加条款逐条声明，严防遗漏软条款', note: '' }
    ];
  }

  /* ==================== 示例数据（全部标注 SAMPLE，整数金额方便验算） ==================== */
  function createSampleDB() {
    var sellerId = 'comp_sample_seller';
    var agentId = 'comp_sample_agent';
    var factoryId = 'comp_sample_factory';
    var buyerId = 'cust_sample_buyer';

    return {
      schemaVersion: SCHEMA_VERSION, inquiries: [], quotes: [], letters: [],
      lastBackupAt: null,
      companies: [
        {
          id: sellerId,
          role: 'seller',
          nameCn: 'SAMPLE 华东智造进出口有限公司',
          nameEn: 'SAMPLE HUADONG SMART IMPORT & EXPORT CO., LTD.',
          addressCn: 'SAMPLE 浙江省宁波市鄞州区示例经贸路 88 号 12 楼',
          addressEn: 'SAMPLE 12F, NO. 88 DEMO TRADE ROAD, YINZHOU DISTRICT, NINGBO, ZHEJIANG, CHINA',
          tel: '+86-574-8000-0001 (SAMPLE)',
          fax: '+86-574-8000-0002',
          email: 'sample-export@demo-trade.invalid',
          contact: '张明 / Alex Zhang (SAMPLE)',
          taxId: '91330200SAMPLE0001',
          customsCode: '330296SAMPLE',
          originRegion: '浙江宁波',
          bankBeneficiary: 'SAMPLE HUADONG SMART IMPORT & EXPORT CO., LTD.',
          bankName: 'SAMPLE BANK OF CHINA, NINGBO BRANCH',
          bankAddress: 'SAMPLE NO. 139 YAOXING STREET, NINGBO, ZHEJIANG, CHINA',
          bankAccount: 'SAMPLE-3500-0000-1234-5678',
          bankSwift: 'SAMPLEBKCHCNBJ',
          cnBankName: 'SAMPLE 中国银行宁波分行营业部',
          cnBankAccount: 'SAMPLE-6216-0000-8888-0001'
        },
        {
          id: agentId,
          role: 'agent',
          nameCn: 'SAMPLE 海通外贸综合服务代理有限公司',
          nameEn: 'SAMPLE HAITONG TRADE AGENCY CO., LTD.',
          addressCn: 'SAMPLE 浙江省宁波市海曙区示例港务大厦 608 室',
          addressEn: 'SAMPLE ROOM 608, DEMO PORT TOWER, HAISHU DISTRICT, NINGBO, CHINA',
          tel: '+86-574-8000-0099 (SAMPLE)',
          fax: '',
          email: 'sample-agency@demo-trade.invalid',
          contact: '李华 / Sophia Li (SAMPLE)',
          taxId: '91330200SAMPLE0002',
          customsCode: '330291SAMPLE',
          originRegion: '浙江宁波',
          bankBeneficiary: 'SAMPLE HAITONG TRADE AGENCY CO., LTD.',
          bankName: 'SAMPLE ICBC NINGBO BRANCH',
          bankAddress: 'SAMPLE NO. 218 ZHONGSHAN ROAD, NINGBO, CHINA',
          bankAccount: 'SAMPLE-3901-0000-9999-2222',
          bankSwift: 'SAMPLEICBKCNBJ',
          cnBankName: 'SAMPLE 工商银行宁波分行',
          cnBankAccount: 'SAMPLE-6222-0000-9999-0002'
        },
        {
          id: factoryId,
          role: 'factory',
          nameCn: 'SAMPLE 永康精工厨具制品厂',
          nameEn: 'SAMPLE YONGKANG PRECISION HOUSEWARE FACTORY',
          addressCn: 'SAMPLE 浙江省金华市永康市示例工业区五金大道 66 号',
          addressEn: 'SAMPLE NO. 66 DEMO HARDWARE AVE, YONGKANG, ZHEJIANG, CHINA',
          tel: '+86-579-8000-0066 (SAMPLE)',
          fax: '',
          email: 'sample-factory@demo-trade.invalid',
          contact: '王厂长 (SAMPLE)',
          taxId: '91330784SAMPLE0003',
          customsCode: '',
          originRegion: '浙江永康',
          bankBeneficiary: '',
          bankName: '',
          bankAddress: '',
          bankAccount: '',
          bankSwift: '',
          cnBankName: 'SAMPLE 农业银行永康工业园支行',
          cnBankAccount: 'SAMPLE-6228-0000-6666-0003'
        }
      ],
      customers: [
        {
          id: buyerId,
          companyName: 'SAMPLE PACIFIC HOMEWARE INC.',
          address: 'SAMPLE 2450 HARBOR COMMERCE BLVD, SUITE 300, LOS ANGELES, CA 90021, U.S.A.',
          country: 'United States',
          countryCn: '美国',
          contact: 'John Doe (SAMPLE Buyer)',
          tel: '+1-213-555-0199 (SAMPLE)',
          email: 'sample-buyer@demo-client.invalid',
          consigneeSameAsBuyer: true,
          consignee: '',
          notifySameAsBuyer: true,
          notifyParty: ''
        }
      ],
      products: [
        {
          id: 'prod_sample_1',
          sku: 'SMP-TMB-500',
          nameEn: 'SAMPLE Stainless Steel Insulated Tumbler 500ML',
          nameCn: 'SAMPLE 不锈钢保温杯 500ML',
          spec: '304 SS, Double Wall, Matte Black (SAMPLE)',
          hsCode: '9617009000',
          declarationElements: '0:品牌类型(无品牌)|1:出口享惠情况|2:用途(日常饮水保温)|3:材质(304不锈钢)|4:容量(500ML)|5:品牌(SAMPLE)|6:型号(SMP-TMB-500)',
          unit: 'PCS',
          defaultPrice: 8,
          purchasePriceCny: 36,
          qtyPerCarton: 20,
          nwPerCarton: 10,
          gwPerCarton: 12,
          cartonL: 50,
          cartonW: 40,
          cartonH: 30
        },
        {
          id: 'prod_sample_2',
          sku: 'SMP-LBX-1000',
          nameEn: 'SAMPLE Leakproof Stainless Steel Lunch Box 1000ML',
          nameCn: 'SAMPLE 不锈钢密封饭盒 1000ML',
          spec: '304 SS + Silicone Seal, Silver (SAMPLE)',
          hsCode: '7323930000',
          declarationElements: '0:品牌类型(无品牌)|1:出口享惠情况|2:用途(食品盛装)|3:材质(304不锈钢+硅胶)|4:品牌(SAMPLE)|5:型号(SMP-LBX-1000)',
          unit: 'PCS',
          defaultPrice: 5,
          purchasePriceCny: 22,
          qtyPerCarton: 20,
          nwPerCarton: 8,
          gwPerCarton: 10,
          cartonL: 50,
          cartonW: 40,
          cartonH: 40
        }
      ],
      orders: [
        {
          id: 'ord_sample_001',
          isSample: true,
          orderNo: 'SAMPLE-ORD-2026001',
          orderDate: '2026-12-30',
          validUntil: '2027-01-14',
          deliveryDate: '2027-01-20',
          shipmentDate: '2027-01-30',
          status: 'PI',
          sellerId: sellerId,
          agentId: agentId,
          factoryId: factoryId,
          buyerId: buyerId,
          consigneeSameAsBuyer: true,
          consignee: '',
          notifySameAsBuyer: true,
          notifyParty: '',
          currency: 'USD',
          exchangeRate: 7.2,
          incoterm: 'CIF',
          incotermPlace: 'LOS ANGELES, USA',
          portOfLoading: 'NINGBO, CHINA',
          portOfLoadingCn: '宁波',
          portOfDischarge: 'LOS ANGELES, USA',
          portOfDischargeCn: '洛杉矶',
          finalDestination: 'LOS ANGELES, CA, USA',
          transportMode: '海运整柜',
          containerSpec: '1 × 20GP',
          freightTerm: 'FREIGHT PREPAID',
          shippingMarks: 'SAMPLE PACIFIC\nLOS ANGELES, USA\nPO# SAMPLE-2026001\nC/NO.: 1 - 150\nMADE IN CHINA',
          vesselVoyage: 'SAMPLE VESSEL V.2601E',
          blNo: '',
          containerNo: '',
          sealNo: '',
          needCustomsBroker: true,
          needTrucking: true,
          deliveryWarehouse: 'SAMPLE 宁波北仑港一号外贸监管仓库 B区3号门',
          deliveryContact: '陈仓管 138-0000-0000 (SAMPLE)',
          customsPort: '宁波海关',
          supervisionMode: '一般贸易 (0110)',
          exemptionNature: '一般征税 (101)',
          packageTypeCn: '纸箱',
          coType: '一般原产地证 CO',
          needStatutoryInspection: false,
          insuranceRatePct: 110,
          insuranceRisks: 'All Risks & War Risks (一切险加战争险)',
          paymentMethod: 'T/T',
          depositPercent: 30,
          balanceTerms: '70% balance against copy of B/L within 7 days',
          paymentNotes: 'All bank charges outside China are for Buyer account.',
          lcNo: '',
          lcIssueDate: '',
          lcIssuingBank: '',
          lcExpiryDate: '',
          discountType: 'amount',
          discountValue: 1000,
          freight: 1800,
          insurance: 200,
          otherCharges: 0,
          otherChargesLabel: 'Other Charges',
          paidAmount: 6600,
          poTaxIncluded: '含税（13%增值税专用发票）',
          poTaxRate: 13,
          poPaymentTerms: '签订采购单后预付 30% 定金，验货合格入仓且开具13%增值税专票后付清 70% 尾款。',
          // 内部佣金字段（严禁在任何买方单据中渲染）
          commissionType: 'percent',
          commissionValue: 5,
          commissionPayer: '工厂',
          commissionStatus: '未结算',
          commissionRecipient: 'SAMPLE 业务拓展部/渠道居间人',
          commissionNotes: 'SAMPLE 内部备忘：按订单总金额 5% 核算，待收齐买方全款并完成核销后结算。',
          cnRemarks: 'SAMPLE 内部中文备注：所有示例数据仅供测试验算，请正式使用前删除或新建真实订单。',
          enRemarks: 'SAMPLE ORDER: All cartons must be 5-layer export standard brown corrugated cartons with moisture-proof inner polybags.',
          printEnRemarks: true,
          items: [
            {
              productId: 'prod_sample_1',
              nameEn: 'SAMPLE Stainless Steel Insulated Tumbler 500ML',
              nameCn: 'SAMPLE 不锈钢保温杯 500ML',
              spec: '304 SS, Double Wall, Matte Black (SAMPLE)',
              hsCode: '9617009000',
              declarationElements: '0:品牌类型(无品牌)|1:出口享惠情况|2:用途(日常饮水保温)|3:材质(304不锈钢)|4:容量(500ML)|5:品牌(SAMPLE)|6:型号(SMP-TMB-500)',
              qty: 2000,
              unit: 'PCS',
              unitPrice: 8,
              purchasePriceCny: 36,
              cartons: 100,
              qtyPerCarton: 20,
              nwPerCarton: 10,
              gwPerCarton: 12,
              cartonL: 50,
              cartonW: 40,
              cartonH: 30
            },
            {
              productId: 'prod_sample_2',
              nameEn: 'SAMPLE Leakproof Stainless Steel Lunch Box 1000ML',
              nameCn: 'SAMPLE 不锈钢密封饭盒 1000ML',
              spec: '304 SS + Silicone Seal, Silver (SAMPLE)',
              hsCode: '7323930000',
              declarationElements: '0:品牌类型(无品牌)|1:出口享惠情况|2:用途(食品盛装)|3:材质(304不锈钢+硅胶)|4:品牌(SAMPLE)|5:型号(SMP-LBX-1000)',
              qty: 1000,
              unit: 'PCS',
              unitPrice: 5,
              purchasePriceCny: 22,
              cartons: 50,
              qtyPerCarton: 20,
              nwPerCarton: 8,
              gwPerCarton: 10,
              cartonL: 50,
              cartonW: 40,
              cartonH: 40
            }
          ],
          docNos: {},
          docOptions: {
            prPurpose: 'balance',
            boeTenor: 'AT SIGHT'
          },
          checklists: {
            taxRefund: getDefaultTaxRefundChecklist(),
            docChecklist: getDefaultDocChecklist('T/T', 'CIF'),
            docChecklistMethod: 'T/T',
            lcChecklist: getDefaultLcChecklist()
          }
        }
      ]
    };
  }

  function createBlankOrder(db) {
    var d = todayStr();
    var seller = db.companies.find(function (c) { return c.role === 'seller'; }) || db.companies[0];
    var agent = db.companies.find(function (c) { return c.role === 'agent'; });
    var factory = db.companies.find(function (c) { return c.role === 'factory'; });
    var buyer = db.customers[0];
    var seq = String((db.orders ? db.orders.length : 0) + 1).padStart(3, '0');
    var year = d.slice(0, 4);

    return {
      id: uid('ord'),
      isSample: false,
      orderNo: 'ORD' + year + seq,
      orderDate: d,
      validUntil: '',
      deliveryDate: '',
      shipmentDate: '',
      status: '询价',
      sellerId: seller ? seller.id : '',
      agentId: agent ? agent.id : '',
      factoryId: factory ? factory.id : '',
      buyerId: buyer ? buyer.id : '',
      consigneeSameAsBuyer: true,
      consignee: '',
      notifySameAsBuyer: true,
      notifyParty: '',
      currency: 'USD',
      exchangeRate: 7.2,
      incoterm: 'FOB',
      incotermPlace: '',
      portOfLoading: '',
      portOfLoadingCn: '',
      portOfDischarge: '',
      portOfDischargeCn: '',
      finalDestination: '',
      transportMode: '海运整柜',
      containerSpec: '',
      freightTerm: 'FREIGHT COLLECT',
      shippingMarks: 'N/M',
      vesselVoyage: '',
      blNo: '',
      containerNo: '',
      sealNo: '',
      needCustomsBroker: true,
      needTrucking: false,
      deliveryWarehouse: '',
      deliveryContact: '',
      customsPort: '',
      supervisionMode: '一般贸易 (0110)',
      exemptionNature: '一般征税 (101)',
      packageTypeCn: '纸箱',
      coType: '一般原产地证 CO',
      needStatutoryInspection: false,
      insuranceRatePct: 110,
      insuranceRisks: 'All Risks & War Risks (一切险加战争险)',
      paymentMethod: 'T/T',
      depositPercent: 30,
      balanceTerms: '70% balance before shipment',
      paymentNotes: '',
      lcNo: '',
      lcIssueDate: '',
      lcIssuingBank: '',
      lcExpiryDate: '',
      discountType: 'amount',
      discountValue: 0,
      freight: 0,
      insurance: 0,
      otherCharges: 0,
      otherChargesLabel: 'Other Charges',
      paidAmount: 0,
      poTaxIncluded: '含税（13%增值税专用发票）',
      poTaxRate: 13,
      poPaymentTerms: '签订采购单预付30%，验货合格开具增值税专票后付清70%尾款。',
      commissionType: 'percent',
      commissionValue: 0,
      commissionPayer: '工厂',
      commissionStatus: '未结算',
      commissionRecipient: '',
      commissionNotes: '',
      cnRemarks: '',
      enRemarks: '',
      printEnRemarks: false,
      items: [
        {
          productId: '',
          nameEn: '',
          nameCn: '',
          spec: '',
          hsCode: '',
          declarationElements: '',
          qty: 0,
          unit: 'PCS',
          unitPrice: 0,
          purchasePriceCny: 0,
          cartons: 0,
          qtyPerCarton: 0,
          nwPerCarton: 0,
          gwPerCarton: 0,
          cartonL: 0,
          cartonW: 0,
          cartonH: 0
        }
      ],
      docNos: {},
      docOptions: {
        prPurpose: 'deposit',
        boeTenor: 'AT SIGHT'
      },
      checklists: {
        taxRefund: getDefaultTaxRefundChecklist(),
        docChecklist: getDefaultDocChecklist('T/T', 'FOB'),
        docChecklistMethod: 'T/T',
        lcChecklist: getDefaultLcChecklist()
      }
    };
  }

  /* ==================== 本地存储与 JSON 备份 ==================== */
  function upgrade(db) {
    db.inquiries ??= []; db.quotes ??= []; db.letters ??= [];
    db.schemaVersion=SCHEMA_VERSION;
    return db;
  }
  function loadDB(){
    try{
      const raw=global.localStorage.getItem(STORAGE_KEY) ?? global.localStorage.getItem('ftd_system_v1_data');
      if(!raw)return upgrade(createSampleDB());
      const db=JSON.parse(raw);
      const err=validateBackupObject(db);
      if(err)throw Error(err);
      return upgrade(db);
    }catch(e){
      const msg='无法安全读取本地数据，已停止写入。请保留原始数据并检查浏览器权限或备份。'+e.message;
      document.getElementById('main-view').textContent=msg;
      throw e;
    }
  }

  function saveDB(db) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
      return true;
    } catch (e) {
      return false;
    }
  }

  function validateBackupObject(obj) {
    if (!obj || typeof obj !== 'object') return '备份文件格式无效：不是合法的 JSON 对象。';
    if (!Array.isArray(obj.companies)) return '备份文件缺少 companies（公司资料）数组。';
    if (!Array.isArray(obj.customers)) return '备份文件缺少 customers（客户资料）数组。';
    if (!Array.isArray(obj.products)) return '备份文件缺少 products（产品资料）数组。';
    if (!Array.isArray(obj.orders)) return '备份文件缺少 orders（订单数据）数组。';
    return global.Desk.validate(obj);
  }

  /* ==================== 单订单 CSV 导出（不含内部佣金） ==================== */
  function csvCell(val) {
    var s = val === null || val === undefined ? '' : String(val);
    if (/[",\r\n]/.test(s)) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  }

  function buildOrderCSV(order, db) {
    var calc = calcOrder(order);
    var ent = resolveOrderEntities(order, db);
    var rows = [];

    rows.push(['外贸订单导出明细', '单据系统 v1（纯本地离线版）']);
    rows.push(['订单号', order.orderNo, '订单日期', order.orderDate, '状态', order.status]);
    rows.push(['卖方', ent.seller ? ent.seller.nameEn : '', '买家', ent.buyer ? ent.buyer.companyName : '', '币种/汇率', order.currency + ' / ' + calc.exchangeRate]);
    rows.push(['贸易术语', order.incoterm + ' ' + (order.incotermPlace || ''), '装运港', order.portOfLoading || '', '卸货港', order.portOfDischarge || '']);
    rows.push(['运输方式', order.transportMode || '', '付款方式', order.paymentMethod + ' (' + calc.depositPercent + '%定金)', '最迟装运日', order.shipmentDate || '']);
    rows.push([]);
    rows.push([
      '序号', '英文品名', '中文品名', '规格型号', 'HS编码',
      '数量', '单位', '单价(' + order.currency + ')', '行金额(' + order.currency + ')',
      '箱数', '每箱数量', '每箱净重(KGS)', '总净重(KGS)', '每箱毛重(KGS)', '总毛重(KGS)',
      '箱长(cm)', '箱宽(cm)', '箱高(cm)', '总体积(CBM)'
    ]);

    calc.items.forEach(function (ci, idx) {
      rows.push([
        idx + 1,
        ci.raw.nameEn || '',
        ci.raw.nameCn || '',
        ci.raw.spec || '',
        ci.raw.hsCode || '',
        ci.qty,
        ci.unit,
        ci.unitPrice,
        ci.lineAmount.toFixed(2),
        ci.cartons,
        ci.qtyPerCarton,
        ci.nwPerCarton,
        ci.lineNW.toFixed(2),
        ci.gwPerCarton,
        ci.lineGW.toFixed(2),
        ci.cartonL,
        ci.cartonW,
        ci.cartonH,
        ci.lineCBM.toFixed(3)
      ]);
    });

    rows.push([]);
    rows.push(['汇总项', '数值']);
    rows.push(['货值小计 (' + order.currency + ')', calc.subtotal.toFixed(2)]);
    rows.push(['折扣 (' + order.currency + ')', calc.discountAmount.toFixed(2)]);
    rows.push(['运费 (' + order.currency + ')', calc.freight.toFixed(2)]);
    rows.push(['保险费 (' + order.currency + ')', calc.insurance.toFixed(2)]);
    rows.push(['其他费用 (' + order.currency + ')', calc.otherCharges.toFixed(2)]);
    rows.push(['订单总金额 (' + order.currency + ')', calc.totalAmount.toFixed(2)]);
    rows.push(['英文金额大写', calc.amountInWords]);
    rows.push(['定金金额 (' + calc.depositPercent + '%)', calc.depositAmount.toFixed(2)]);
    rows.push(['尾款金额', calc.balanceAmount.toFixed(2)]);
    rows.push(['人民币换算金额 (CNY)', calc.cnyAmount.toFixed(2)]);
    rows.push(['总箱数 (CTNS)', calc.totalCartons]);
    rows.push(['总净重 (KGS)', calc.totalNW.toFixed(2)]);
    rows.push(['总毛重 (KGS)', calc.totalGW.toFixed(2)]);
    rows.push(['总体积 (CBM)', calc.totalCBM.toFixed(3)]);

    return '\uFEFF' + rows.map(function (r) {
      return r.map(csvCell).join(',');
    }).join('\r\n');
  }

  function downloadFile(filename, content, mimeType) {
    var blob = new Blob([content], { type: mimeType || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 200);
  }

  /* ==================== 导出全局命名空间 ==================== */
  global.FTDData = {
    upgrade: upgrade, STORAGE_KEY: STORAGE_KEY,
    SCHEMA_VERSION: SCHEMA_VERSION,
    ORDER_STATUSES: ORDER_STATUSES,
    INCOTERMS: INCOTERMS,
    CURRENCIES: CURRENCIES,
    TRANSPORT_MODES: TRANSPORT_MODES,
    PAYMENT_METHODS: PAYMENT_METHODS,
    CO_TYPES: CO_TYPES,
    DOC_GROUPS: DOC_GROUPS,
    DOC_LIST: DOC_LIST,
    num: num,
    round2: round2,
    round3: round3,
    round4: round4,
    uid: uid,
    clone: clone,
    todayStr: todayStr,
    formatMoney: formatMoney,
    formatInt: formatInt,
    formatQty: formatQty,
    formatCBM: formatCBM,
    formatWeight: formatWeight,
    amountToEnglishWords: amountToEnglishWords,
    amountToChineseRMB: amountToChineseRMB,
    calcOrder: calcOrder,
    resolveOrderEntities: resolveOrderEntities,
    runConsistencyCheck: runConsistencyCheck,
    getDefaultTaxRefundChecklist: getDefaultTaxRefundChecklist,
    getDefaultDocChecklist: getDefaultDocChecklist,
    getDefaultLcChecklist: getDefaultLcChecklist,
    createSampleDB: createSampleDB,
    createBlankOrder: createBlankOrder,
    loadDB: loadDB,
    saveDB: saveDB,
    validateBackupObject: validateBackupObject,
    buildOrderCSV: buildOrderCSV,
    downloadFile: downloadFile
  };
})(window);
