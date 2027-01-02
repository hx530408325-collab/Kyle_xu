/* ==========================================================================
   外贸单据系统 v1 - 24 张外贸单据渲染引擎
   硬性规则：
   1. 除 18 号「佣金结算单」外，其余 23 张单据严禁读取或输出任何佣金字段/字样
   2. 不造假：不生成假公章、假签名、假报关单号、假发票号；盖章处统一占位 [Company Seal / 公司盖章]
   3. 官方资料类/草稿单据均在页头显眼标注「资料单/草稿，非官方签发」
   4. A4 紧凑商贸排版，单页优先，多行表格自动重复表头不截断
   ========================================================================== */

(function (global) {
  'use strict';

  var D = global.FTDData;

  function esc(v) {
    if (v === null || v === undefined) return '';
    return String(v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function nl2br(v) {
    return esc(v).replace(/\r?\n/g, '<br>');
  }

  function fmtDateEn(iso) {
    if (!iso) return '-';
    var parts = String(iso).split('-');
    if (parts.length !== 3) return iso;
    var months = ['Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'Jun.', 'Jul.', 'Aug.', 'Sep.', 'Oct.', 'Nov.', 'Dec.'];
    var m = parseInt(parts[1], 10);
    var d = parseInt(parts[2], 10);
    if (!m || m < 1 || m > 12 || !d) return iso;
    return months[m - 1] + ' ' + d + ', ' + parts[0];
  }

  function fmtDateCn(iso) {
    if (!iso) return '-';
    var parts = String(iso).split('-');
    if (parts.length !== 3) return iso;
    return parts[0] + '年' + parseInt(parts[1], 10) + '月' + parseInt(parts[2], 10) + '日';
  }

  function packaging(order) {
    const cn=(order.packageTypeCn||'纸箱').trim();
    return ({'纸箱':'cartons','木箱':'wooden cases','木托盘':'wooden pallets','托盘':'pallets','编织袋':'woven bags','袋':'bags','桶':'drums','胶合板箱':'plywood cases'})[cn] || 'packages ('+cn+')';
  }
  function packingPending(order){
    return !order.items?.length || order.items.some(i=>!(i.cartons>0&&i.nwPerCarton>0&&i.gwPerCarton>0&&i.cartonL>0&&i.cartonW>0&&i.cartonH>0));
  }
  function getDocMeta(docId) {
    return D.DOC_LIST.find(function (d) { return d.id === docId; }) || D.DOC_LIST[0];
  }

  function getDocNo(order, docId) {
    var meta = getDocMeta(docId);
    if (order && order.docNos && order.docNos[docId] && String(order.docNos[docId]).trim()) {
      return String(order.docNos[docId]).trim();
    }
    var base = (order && order.orderNo ? String(order.orderNo).trim() : 'ORDER');
    return base + '-' + meta.abbr;
  }

  function getIncotermFull(order) {
    return ((order.incoterm || '') + ' ' + (order.incotermPlace || '')).trim();
  }

  function getPaymentSummaryEn(order, calc) {
    var pm = order.paymentMethod || 'T/T';
    var parts = [];
    if (pm === 'T/T') {
      if (calc.depositPercent > 0 && calc.depositPercent < 100) {
        parts.push(
          calc.depositPercent + '% T/T in advance (' + calc.currency + ' ' + D.formatMoney(calc.depositAmount) + '), ' +
          (order.balanceTerms || ((100 - calc.depositPercent) + '% balance (' + calc.currency + ' ' + D.formatMoney(calc.balanceAmount) + ') before shipment'))
        );
      } else if (calc.depositPercent >= 100) {
        parts.push('100% T/T in advance (' + calc.currency + ' ' + D.formatMoney(calc.totalAmount) + ')');
      } else {
        parts.push('T/T ' + (order.balanceTerms || '100% upon copy of B/L'));
      }
    } else if (pm === 'L/C') {
      parts.push('Irrevocable Letter of Credit (L/C)' + (order.lcNo ? ' No. ' + order.lcNo : '') + (order.balanceTerms ? ' — ' + order.balanceTerms : ' at sight'));
    } else if (pm === 'D/P') {
      parts.push('D/P (Documents against Payment)' + (order.balanceTerms ? ' — ' + order.balanceTerms : ' at sight'));
    } else if (pm === 'D/A') {
      parts.push('D/A (Documents against Acceptance)' + (order.balanceTerms ? ' — ' + order.balanceTerms : ''));
    } else {
      parts.push('O/A (Open Account)' + (order.balanceTerms ? ' — ' + order.balanceTerms : ''));
    }
    if (order.paymentNotes) {
      parts.push(order.paymentNotes);
    }
    return parts.join('. ');
  }

  function getTransportInfo(order) {
    var found = D.TRANSPORT_MODES.find(function (t) { return t.value === order.transportMode; });
    return found || { value: order.transportMode || '海运整柜', en: 'BY SEA', customsCn: '水路运输 (2)' };
  }

  function sampleRibbon(order) {
    if (!order || !order.isSample) return '';
    return '<div class="doc-sample-ribbon">SAMPLE 示例订单预览 — 仅供功能测试与数字验算，非真实客户及正式交易单据</div>';
  }

  function draftBanner(cnText, enText) {
    return (
      '<div class="doc-banner-draft">' +
      '<div>【资料单/草稿，非官方签发】' + esc(cnText) + '</div>' +
      (enText ? '<div style="font-size:8pt;font-weight:600;margin-top:2px;">' + esc(enText) + '</div>' : '') +
      '</div>'
    );
  }

  function sellerLetterheadEn(seller) {
    if (!seller) {
      return '<div class="doc-letterhead"><div class="doc-company-name">[SELLER COMPANY NAME NOT SET]</div></div>';
    }
    var contactParts = [];
    if (seller.tel) contactParts.push('TEL: ' + seller.tel);
    if (seller.fax) contactParts.push('FAX: ' + seller.fax);
    if (seller.email) contactParts.push('EMAIL: ' + seller.email);
    return (
      '<div class="doc-letterhead">' +
      '<div class="doc-company-name">' + esc(seller.nameEn || seller.nameCn) + '</div>' +
      (seller.nameCn && seller.nameEn ? '<div class="doc-company-sub">' + esc(seller.nameCn) + '</div>' : '') +
      (seller.addressEn ? '<div class="doc-company-sub">ADD: ' + esc(seller.addressEn) + '</div>' : '') +
      (contactParts.length ? '<div class="doc-company-sub">' + esc(contactParts.join('   |   ')) + '</div>' : '') +
      '</div>'
    );
  }

  function sellerLetterheadCn(seller) {
    if (!seller) {
      return '<div class="doc-letterhead"><div class="doc-company-name">[未选择卖方/出口公司]</div></div>';
    }
    var sub = [seller.addressCn, seller.tel ? ('电话：' + seller.tel) : '', seller.email ? ('邮箱：' + seller.email) : ''].filter(Boolean).join('  |  ');
    return (
      '<div class="doc-letterhead">' +
      '<div class="doc-company-name">' + esc(seller.nameCn || seller.nameEn) + '</div>' +
      (seller.nameEn ? '<div class="doc-company-sub">' + esc(seller.nameEn) + '</div>' : '') +
      (sub ? '<div class="doc-company-sub">' + esc(sub) + '</div>' : '') +
      '</div>'
    );
  }

  function bankBoxEn(seller) {
    if (!seller || (!seller.bankName && !seller.bankAccount && !seller.bankSwift)) {
      return (
        '<div class="doc-box">' +
        '<div class="doc-box-title">BANK INFORMATION / REMITTANCE DETAILS</div>' +
        '<div style="color:#666;">[Seller bank details not configured yet — please fill in Company Master Data]</div>' +
        '</div>'
      );
    }
    return (
      '<div class="doc-box">' +
      '<div class="doc-box-title">SELLER\'S BANK INFORMATION</div>' +
      '<div><strong>BENEFICIARY:</strong> ' + esc(seller.bankBeneficiary || seller.nameEn || seller.nameCn) + '</div>' +
      '<div><strong>BANK NAME:</strong> ' + esc(seller.bankName) + '</div>' +
      (seller.bankAddress ? '<div><strong>BANK ADDRESS:</strong> ' + esc(seller.bankAddress) + '</div>' : '') +
      '<div><strong>ACCOUNT NO.:</strong> <span class="mono">' + esc(seller.bankAccount) + '</span> &nbsp;&nbsp;&nbsp; <strong>SWIFT CODE:</strong> <span class="mono">' + esc(seller.bankSwift) + '</span></div>' +
      '</div>'
    );
  }

  function renderCommercialRowsEn(order, calc, includeHs) {
    var cur = calc.currency;
    var colCount = includeHs ? 7 : 6;
    var rows = '';
    rows += '<tr class="doc-term-row"><td colspan="' + colCount + '">TRADE TERMS (INCOTERMS 2020): ' + esc(getIncotermFull(order) || '-') + '</td></tr>';
    calc.items.forEach(function (ci, idx) {
      rows +=
        '<tr>' +
        '<td class="c">' + (idx + 1) + '</td>' +
        '<td><strong>' + esc(ci.raw.nameEn || ci.raw.nameCn || '-') + '</strong>' +
        (ci.raw.spec ? '<div style="font-size:8pt;color:#333;">' + esc(ci.raw.spec) + '</div>' : '') + '</td>' +
        (includeHs ? '<td class="c mono">' + esc(ci.raw.hsCode || '-') + '</td>' : '') +
        '<td class="n">' + D.formatQty(ci.qty) + '</td>' +
        '<td class="c">' + esc(ci.unit) + '</td>' +
        '<td class="n">' + cur + ' ' + D.formatMoney(ci.unitPrice) + '</td>' +
        '<td class="n">' + cur + ' ' + D.formatMoney(ci.lineAmount) + '</td>' +
        '</tr>';
    });

    var labelSpan = colCount - 1;
    var hasAdj = calc.discountAmount > 0 || calc.freight > 0 || calc.insurance > 0 || calc.otherCharges > 0;
    if (hasAdj) {
      rows += '<tr><td colspan="' + labelSpan + '" class="text-right"><strong>SUBTOTAL (FOB/GOODS VALUE):</strong></td><td class="n"><strong>' + cur + ' ' + D.formatMoney(calc.subtotal) + '</strong></td></tr>';
    }
    if (calc.discountAmount > 0) {
      var discLabel = order.discountType === 'percent' ? ('LESS: DISCOUNT (' + D.num(order.discountValue) + '%)') : 'LESS: DISCOUNT';
      rows += '<tr><td colspan="' + labelSpan + '" class="text-right">' + esc(discLabel) + ':</td><td class="n">- ' + cur + ' ' + D.formatMoney(calc.discountAmount) + '</td></tr>';
    }
    if (calc.freight > 0) {
      rows += '<tr><td colspan="' + labelSpan + '" class="text-right">ADD: FREIGHT CHARGES:</td><td class="n">' + cur + ' ' + D.formatMoney(calc.freight) + '</td></tr>';
    }
    if (calc.insurance > 0) {
      rows += '<tr><td colspan="' + labelSpan + '" class="text-right">ADD: INSURANCE PREMIUM:</td><td class="n">' + cur + ' ' + D.formatMoney(calc.insurance) + '</td></tr>';
    }
    if (calc.otherCharges > 0) {
      rows += '<tr><td colspan="' + labelSpan + '" class="text-right">ADD: ' + esc((order.otherChargesLabel || 'OTHER CHARGES').toUpperCase()) + ':</td><td class="n">' + cur + ' ' + D.formatMoney(calc.otherCharges) + '</td></tr>';
    }
    rows +=
      '<tr class="doc-total-row">' +
      '<td colspan="' + (includeHs ? 3 : 2) + '">TOTAL (' + (packingPending(order)?'PACKING TO BE CONFIRMED':D.formatQty(calc.totalCartons) + ' ' + esc(packaging(order).toUpperCase()) + ' / G.W. ' + D.formatWeight(calc.totalGW) + ' KGS / ' + D.formatCBM(calc.totalCBM) + ' CBM') + ')</td>' +
      '<td class="n">' + D.formatQty(calc.totalQty) + '</td>' +
      '<td class="c">-</td>' +
      '<td></td>' +
      '<td class="n">' + cur + ' ' + D.formatMoney(calc.totalAmount) + '</td>' +
      '</tr>';
    return rows;
  }

  function sigBlockSingleEn(title, companyName) {
    return (
      '<div class="sig-grid sig-1">' +
      '<div></div>' +
      '<div class="sig-block">' +
      '<div class="sig-block-title">' + esc(title) + '</div>' +
      '<div class="sig-company">' + esc(companyName || '') + '</div>' +
      '<div class="sig-line"></div>' +
      '<div class="sig-meta"><span>Authorized Signature</span><span>Date: _______________</span></div>' +
      '<div class="seal-placeholder">[Company Seal / 公司盖章]</div>' +
      '</div>' +
      '</div>'
    );
  }

  function sigBlockDualEn(buyerName, sellerName, buyerTitle, sellerTitle) {
    return (
      '<div class="sig-grid">' +
      '<div class="sig-block">' +
      '<div class="sig-block-title">' + esc(buyerTitle || 'CONFIRMED BY BUYER:') + '</div>' +
      '<div class="sig-company">' + esc(buyerName || '') + '</div>' +
      '<div class="sig-line"></div>' +
      '<div class="sig-meta"><span>Authorized Signature</span><span>Date: _______________</span></div>' +
      '<div class="seal-placeholder">[Company Seal / 公司盖章]</div>' +
      '</div>' +
      '<div class="sig-block">' +
      '<div class="sig-block-title">' + esc(sellerTitle || 'FOR AND ON BEHALF OF SELLER:') + '</div>' +
      '<div class="sig-company">' + esc(sellerName || '') + '</div>' +
      '<div class="sig-line"></div>' +
      '<div class="sig-meta"><span>Authorized Signature</span><span>Date: _______________</span></div>' +
      '<div class="seal-placeholder">[Company Seal / 公司盖章]</div>' +
      '</div>' +
      '</div>'
    );
  }

  function enRemarksBox(order) {
    if (!order.printEnRemarks || !(order.enRemarks || '').trim()) return '';
    return (
      '<div class="doc-box">' +
      '<div class="doc-box-title">REMARKS / SPECIAL INSTRUCTIONS</div>' +
      '<div>' + nl2br(order.enRemarks) + '</div>' +
      '</div>'
    );
  }

  /* ========================================================================
     1–6: 交易类（英文）
     ======================================================================== */

  // 1. Quotation 报价单
  function renderQT(order, db, calc, ent) {
    var docNo = getDocNo(order, 'QT');
    return (
      '<div class="doc-sheet">' +
      sampleRibbon(order) +
      sellerLetterheadEn(ent.seller) +
      '<div class="doc-title">QUOTATION</div>' +
      '<table class="doc-grid-table">' +
      '<tr>' +
      '<td style="width:55%;"><span class="lbl">TO (BUYER):</span>' + nl2br(ent.buyerBlock || '[Buyer not selected]') + '</td>' +
      '<td style="width:45%;">' +
      '<div><strong>QUOTATION NO.:</strong> <span class="mono">' + esc(docNo) + '</span></div>' +
      '<div><strong>DATE:</strong> ' + esc(fmtDateEn(order.orderDate)) + '</div>' +
      '<div><strong>VALID UNTIL:</strong> ' + esc(order.validUntil ? fmtDateEn(order.validUntil) : '15 days from date of quotation') + '</div>' +
      '<div><strong>REF. ORDER NO.:</strong> <span class="mono">' + esc(order.phase ? 'Pending' : order.orderNo) + '</span></div>' +
      '</td>' +
      '</tr>' +
      '<tr>' +
      '<td><span class="lbl">PORT OF LOADING / DISCHARGE:</span>' + esc(order.portOfLoading || '-') + ' &rarr; ' + esc(order.portOfDischarge || '-') + '</td>' +
      '<td><span class="lbl">TRANSPORT &amp; SHIPMENT:</span>' + esc(getTransportInfo(order).en) + (order.containerSpec ? ' (' + esc(order.containerSpec) + ')' : '') + '<br>Latest Shipment: ' + esc(fmtDateEn(order.shipmentDate)) + '</td>' +
      '</tr>' +
      '</table>' +

      '<table class="doc-items-table">' +
      '<thead><tr>' +
      '<th style="width:5%;">NO.</th>' +
      '<th style="width:39%;">DESCRIPTION &amp; SPECIFICATION</th>' +
      '<th style="width:13%;">HS CODE</th>' +
      '<th style="width:10%;">QTY</th>' +
      '<th style="width:7%;">UNIT</th>' +
      '<th style="width:12%;">UNIT PRICE</th>' +
      '<th style="width:14%;">AMOUNT</th>' +
      '</tr></thead>' +
      '<tbody>' + renderCommercialRowsEn(order, calc, true) + '</tbody>' +
      '</table>' +

      '<div class="doc-say-total">' + esc(calc.amountInWords) + '</div>' +

      '<div class="doc-box">' +
      '<div class="doc-box-title">COMMERCIAL TERMS &amp; CONDITIONS</div>' +
      '<div><strong>1. Price Term (Incoterms 2020):</strong> ' + esc(getIncotermFull(order) || '-') + '</div>' +
      '<div><strong>2. Payment Terms:</strong> ' + esc(getPaymentSummaryEn(order, calc)) + '</div>' +
      '<div><strong>3. Packing Summary:</strong> ' + (packingPending(order)?esc(packaging(order)) + ', quantities and measurements to be confirmed.':'Total ' + D.formatQty(calc.totalCartons) + ' ' + esc(packaging(order)) + ', N.W. ' + D.formatWeight(calc.totalNW) + ' KGS, G.W. ' + D.formatWeight(calc.totalGW) + ' KGS, Measurement ' + D.formatCBM(calc.totalCBM) + ' CBM.') + '</div>' +
      '<div><strong>4. Delivery / Lead Time:</strong> ' + (order.shipmentDate||order.deliveryDate?'Ready for shipment by ' + esc(fmtDateEn(order.shipmentDate || order.deliveryDate)) + ' upon receipt of deposit/order confirmation.':'To be confirmed.') + '</div>' +
      '<div><strong>5. Quotation Validity:</strong> Prices quoted above are valid until ' + esc(order.validUntil ? fmtDateEn(order.validUntil) : '15 days from issue date') + '.</div>' +
      '</div>' +

      enRemarksBox(order) +
      sigBlockSingleEn('ISSUED BY SELLER:', ent.seller ? (ent.seller.nameEn || ent.seller.nameCn) : '') +
      '</div>'
    );
  }

  // 2. Proforma Invoice 形式发票 PI
  function renderPI(order, db, calc, ent) {
    var docNo = getDocNo(order, 'PI');
    return (
      '<div class="doc-sheet">' +
      sampleRibbon(order) +
      sellerLetterheadEn(ent.seller) +
      '<div class="doc-title">PROFORMA INVOICE</div>' +
      '<table class="doc-grid-table">' +
      '<tr>' +
      '<td style="width:55%;"><span class="lbl">TO (BUYER):</span>' + nl2br(ent.buyerBlock || '[Buyer not selected]') + '</td>' +
      '<td style="width:45%;">' +
      '<div><strong>PI NO.:</strong> <span class="mono">' + esc(docNo) + '</span></div>' +
      '<div><strong>DATE:</strong> ' + esc(fmtDateEn(order.orderDate)) + '</div>' +
      '<div><strong>VALIDITY:</strong> ' + esc(order.validUntil ? fmtDateEn(order.validUntil) : '15 days') + '</div>' +
      '<div><strong>ORDER REF.:</strong> <span class="mono">' + esc(order.orderNo) + '</span></div>' +
      '<div><strong>CURRENCY:</strong> ' + esc(calc.currency) + '</div>' +
      '</td>' +
      '</tr>' +
      '<tr>' +
      '<td><span class="lbl">FROM / PORT OF LOADING:</span>' + esc(order.portOfLoading || '-') + '</td>' +
      '<td><span class="lbl">TO / PORT OF DISCHARGE:</span>' + esc(order.portOfDischarge || '-') + (order.finalDestination && order.finalDestination !== order.portOfDischarge ? ' / Final Dest: ' + esc(order.finalDestination) : '') + '</td>' +
      '</tr>' +
      '</table>' +

      '<table class="doc-items-table">' +
      '<thead><tr>' +
      '<th style="width:5%;">NO.</th>' +
      '<th style="width:39%;">DESCRIPTION OF GOODS</th>' +
      '<th style="width:13%;">HS CODE</th>' +
      '<th style="width:10%;">QTY</th>' +
      '<th style="width:7%;">UNIT</th>' +
      '<th style="width:12%;">UNIT PRICE</th>' +
      '<th style="width:14%;">AMOUNT</th>' +
      '</tr></thead>' +
      '<tbody>' + renderCommercialRowsEn(order, calc, true) + '</tbody>' +
      '</table>' +

      '<div class="doc-say-total">' + esc(calc.amountInWords) + '</div>' +

      '<div class="doc-box">' +
      '<div class="doc-box-title">PAYMENT, DEPOSIT &amp; SHIPMENT TERMS</div>' +
      '<div><strong>1. Payment Terms:</strong> ' + esc(getPaymentSummaryEn(order, calc)) + '</div>' +
      (calc.depositPercent > 0 ? (
        '<div><strong>2. Deposit Payable Now (' + calc.depositPercent + '%):</strong> ' + esc(calc.currency) + ' ' + D.formatMoney(calc.depositAmount) +
        ' &nbsp;|&nbsp; <strong>Balance (' + D.round2(100 - calc.depositPercent) + '%):</strong> ' + esc(calc.currency) + ' ' + D.formatMoney(calc.balanceAmount) + '</div>'
      ) : '') +
      '<div><strong>3. Latest Time of Shipment:</strong> ' + esc(fmtDateEn(order.shipmentDate)) + ' (' + esc(getTransportInfo(order).en) + (order.containerSpec ? ', ' + esc(order.containerSpec) : '') + ').</div>' +
      '<div><strong>4. Packing:</strong> Export standard ' + esc(packaging(order)) + ' — ' + D.formatQty(calc.totalCartons) + ' ' + esc(packaging(order).toUpperCase()) + ', N.W. ' + D.formatWeight(calc.totalNW) + ' KGS, G.W. ' + D.formatWeight(calc.totalGW) + ' KGS, Meas. ' + D.formatCBM(calc.totalCBM) + ' CBM.</div>' +
      '<div><strong>5. Country of Origin:</strong> CHINA.</div>' +
      '</div>' +

      bankBoxEn(ent.seller) +
      enRemarksBox(order) +
      sigBlockDualEn(ent.buyer ? ent.buyer.companyName : '', ent.seller ? (ent.seller.nameEn || ent.seller.nameCn) : '', 'CONFIRMED BY BUYER:', 'FOR SELLER:') +
      '</div>'
    );
  }

  // 3. Sales Contract 销售合同
  function renderSC(order, db, calc, ent) {
    var docNo = getDocNo(order, 'SC');
    var incoObj = D.INCOTERMS.find(function (t) { return t.code === order.incoterm; }) || { sellerInsures: false };
    var risksEn = (order.insuranceRisks || 'All Risks & War Risks').replace(/\s*[（(][^）)]*[\u4e00-\u9fff][^）)]*[）)]/g, '').trim() || 'All Risks & War Risks';
    var insuranceClause = incoObj.sellerInsures
      ? ('To be effected by the Seller for ' + calc.insuranceRatePct + '% of the invoice value (' + calc.currency + ' ' + D.formatMoney(calc.insuredAmount) + ') covering ' + risksEn + '.')
      : 'To be covered and effected by the Buyer.';

    return (
      '<div class="doc-sheet">' +
      sampleRibbon(order) +
      sellerLetterheadEn(ent.seller) +
      '<div class="doc-title">SALES CONTRACT</div>' +
      '<table class="doc-grid-table">' +
      '<tr>' +
      '<td style="width:50%;"><span class="lbl">SELLER:</span><strong>' + esc(ent.seller ? (ent.seller.nameEn || ent.seller.nameCn) : '-') + '</strong><br>' + nl2br(ent.seller ? ent.seller.addressEn : '') + (ent.seller && ent.seller.tel ? '<br>TEL: ' + esc(ent.seller.tel) : '') + '</td>' +
      '<td style="width:50%;"><span class="lbl">BUYER:</span>' + nl2br(ent.buyerBlock || '[Buyer not selected]') + '</td>' +
      '</tr>' +
      '<tr>' +
      '<td colspan="2" style="background:#f8fafc;">' +
      '<strong>CONTRACT NO.:</strong> <span class="mono">' + esc(docNo) + '</span> &nbsp;&nbsp;|&nbsp;&nbsp; ' +
      '<strong>DATE:</strong> ' + esc(fmtDateEn(order.orderDate)) + ' &nbsp;&nbsp;|&nbsp;&nbsp; ' +
      '<strong>SIGNED AT:</strong> ' + esc(order.portOfLoading || 'CHINA') + ' &nbsp;&nbsp;|&nbsp;&nbsp; ' +
      '<strong>ORDER REF.:</strong> <span class="mono">' + esc(order.orderNo) + '</span>' +
      '</td>' +
      '</tr>' +
      '</table>' +

      '<div style="font-size:8.6pt;margin-bottom:6px;">This Sales Contract is made by and agreed between the Seller and the Buyer, whereby the Seller agrees to sell and the Buyer agrees to buy the under-mentioned goods according to the terms and conditions stipulated below:</div>' +

      '<div style="font-weight:700;font-size:8.8pt;margin-bottom:4px;">1. COMMODITY, SPECIFICATION, QUANTITY, UNIT PRICE &amp; TOTAL VALUE:</div>' +
      '<table class="doc-items-table">' +
      '<thead><tr>' +
      '<th style="width:5%;">NO.</th>' +
      '<th style="width:41%;">COMMODITY &amp; SPECIFICATION</th>' +
      '<th style="width:12%;">HS CODE</th>' +
      '<th style="width:10%;">QUANTITY</th>' +
      '<th style="width:7%;">UNIT</th>' +
      '<th style="width:12%;">UNIT PRICE</th>' +
      '<th style="width:13%;">AMOUNT</th>' +
      '</tr></thead>' +
      '<tbody>' + renderCommercialRowsEn(order, calc, true) + '</tbody>' +
      '</table>' +
      '<div class="doc-say-total">TOTAL CONTRACT VALUE: ' + esc(calc.amountInWords) + '</div>' +

      '<ol class="doc-clauses" start="2">' +
      '<li><strong>PACKING:</strong> Packed in export standard ' + esc(packaging(order)) + ' suitable for long-distance ocean/air transportation and moisture-proof protection. Total ' + D.formatQty(calc.totalCartons) + ' ' + esc(packaging(order)) + '; Total N.W.: ' + D.formatWeight(calc.totalNW) + ' KGS; Total G.W.: ' + D.formatWeight(calc.totalGW) + ' KGS; Total Volume: ' + D.formatCBM(calc.totalCBM) + ' CBM.</li>' +
      '<li><strong>SHIPPING MARKS:</strong> ' + esc((order.shippingMarks || 'N/M').replace(/\r?\n/g, ' / ')) + '</li>' +
      '<li><strong>TIME OF SHIPMENT &amp; PORTS:</strong> Latest date of shipment: ' + esc(fmtDateEn(order.shipmentDate)) + '. Port of Loading: ' + esc(order.portOfLoading || '-') + '; Port of Discharge: ' + esc(order.portOfDischarge || '-') + (order.finalDestination ? '; Final Destination: ' + esc(order.finalDestination) : '') + '. Mode of Transport: ' + esc(getTransportInfo(order).en) + '. Partial shipment and transshipment allowed unless otherwise agreed in writing.</li>' +
      '<li><strong>TERMS OF PAYMENT:</strong> ' + esc(getPaymentSummaryEn(order, calc)) + '</li>' +
      '<li><strong>INSURANCE:</strong> ' + esc(insuranceClause) + '</li>' +
      '<li><strong>INSPECTION &amp; CLAIMS:</strong> The Seller\'s factory quality inspection report shall serve as the basis of delivery. Should any discrepancy in quality or quantity be found upon arrival at destination, the Buyer shall notify the Seller in writing within 15 days after arrival of goods with an independent survey report issued by a mutually recognized inspection agency.</li>' +
      '<li><strong>FORCE MAJEURE:</strong> Neither party shall be held responsible for delay or failure to perform this Contract due to Force Majeure events (including war, fire, flood, typhoon, earthquake, port strike, or government embargo), provided prompt written notice and official proof are furnished within 15 days of occurrence.</li>' +
      '<li><strong>DISPUTE RESOLUTION:</strong> All disputes arising from or in connection with this Contract shall first be settled through friendly negotiation. If no settlement can be reached, the dispute shall be submitted to CIETAC (China International Economic and Trade Arbitration Tribunal) for arbitration in accordance with its rules in force. The arbitral award shall be final and binding upon both parties.</li>' +
      '<li><strong>EFFECTIVENESS:</strong> This Contract is executed in two originals, one for each party, and becomes effective upon signature/seal by both parties and receipt of deposit (if applicable).</li>' +
      '</ol>' +

      enRemarksBox(order) +
      sigBlockDualEn(ent.buyer ? ent.buyer.companyName : '', ent.seller ? (ent.seller.nameEn || ent.seller.nameCn) : '', 'THE BUYER:', 'THE SELLER:') +
      '</div>'
    );
  }

  // 4. Commercial Invoice 商业发票 CI
  function renderCI(order, db, calc, ent) {
    var docNo = getDocNo(order, 'CI');
    var scNo = getDocNo(order, 'SC');
    return (
      '<div class="doc-sheet">' +
      sampleRibbon(order) +
      sellerLetterheadEn(ent.seller) +
      '<div class="doc-title">COMMERCIAL INVOICE</div>' +
      '<table class="doc-grid-table">' +
      '<tr>' +
      '<td style="width:52%;"><span class="lbl">SELLER / EXPORTER:</span><strong>' + esc(ent.seller ? (ent.seller.nameEn || ent.seller.nameCn) : '-') + '</strong><br>' + nl2br(ent.seller ? ent.seller.addressEn : '') + (ent.seller && ent.seller.tel ? '<br>TEL: ' + esc(ent.seller.tel) : '') + '</td>' +
      '<td style="width:48%;">' +
      '<div><strong>INVOICE NO.:</strong> <span class="mono">' + esc(docNo) + '</span></div>' +
      '<div><strong>INVOICE DATE:</strong> ' + esc(fmtDateEn(order.orderDate)) + '</div>' +
      '<div><strong>CONTRACT / ORDER NO.:</strong> <span class="mono">' + esc(scNo) + '</span></div>' +
      (order.lcNo ? '<div><strong>L/C NO.:</strong> <span class="mono">' + esc(order.lcNo) + '</span></div>' : '') +
      '<div><strong>TERMS OF PAYMENT:</strong> ' + esc(order.paymentMethod) + (order.balanceTerms ? ' (' + esc(order.balanceTerms) + ')' : '') + '</div>' +
      '</td>' +
      '</tr>' +
      '<tr>' +
      '<td><span class="lbl">BUYER / TO:</span>' + nl2br(ent.buyerBlock || '[Buyer not selected]') + '</td>' +
      '<td><span class="lbl">CONSIGNEE:</span>' + nl2br(ent.consigneeText || 'SAME AS BUYER') + '</td>' +
      '</tr>' +
      '<tr>' +
      '<td>' +
      '<div><strong>PORT OF LOADING:</strong> ' + esc(order.portOfLoading || '-') + '</div>' +
      '<div><strong>PORT OF DISCHARGE:</strong> ' + esc(order.portOfDischarge || '-') + '</div>' +
      '<div><strong>FINAL DESTINATION:</strong> ' + esc(order.finalDestination || order.portOfDischarge || '-') + '</div>' +
      '</td>' +
      '<td>' +
      '<div><strong>VESSEL / VOYAGE:</strong> ' + esc(order.vesselVoyage || '-') + '</div>' +
      '<div><strong>B/L NO.:</strong> ' + esc(order.blNo || '[To be filled after shipment]') + '</div>' +
      '<div><strong>COUNTRY OF ORIGIN:</strong> CHINA</div>' +
      '</td>' +
      '</tr>' +
      '</table>' +

      '<table class="doc-items-table">' +
      '<thead><tr>' +
      '<th style="width:5%;">NO.</th>' +
      '<th style="width:40%;">DESCRIPTION OF GOODS</th>' +
      '<th style="width:13%;">HS CODE</th>' +
      '<th style="width:10%;">QUANTITY</th>' +
      '<th style="width:7%;">UNIT</th>' +
      '<th style="width:12%;">UNIT PRICE</th>' +
      '<th style="width:13%;">AMOUNT</th>' +
      '</tr></thead>' +
      '<tbody>' + renderCommercialRowsEn(order, calc, true) + '</tbody>' +
      '</table>' +

      '<div class="doc-say-total">' + esc(calc.amountInWords) + '</div>' +

      '<table class="doc-grid-table">' +
      '<tr>' +
      '<td style="width:50%;"><span class="lbl">SHIPPING MARKS:</span>' + nl2br(order.shippingMarks || 'N/M') + '</td>' +
      '<td style="width:50%;"><span class="lbl">PACKING &amp; WEIGHT SUMMARY:</span>' +
      'Total Packages: <strong>' + D.formatQty(calc.totalCartons) + ' ' + esc(packaging(order).toUpperCase()) + '</strong><br>' +
      'Total Net Weight: <strong>' + D.formatWeight(calc.totalNW) + ' KGS</strong><br>' +
      'Total Gross Weight: <strong>' + D.formatWeight(calc.totalGW) + ' KGS</strong><br>' +
      'Total Measurement: <strong>' + D.formatCBM(calc.totalCBM) + ' CBM</strong>' +
      '</td>' +
      '</tr>' +
      '</table>' +

      enRemarksBox(order) +
      sigBlockSingleEn('FOR AND ON BEHALF OF SELLER:', ent.seller ? (ent.seller.nameEn || ent.seller.nameCn) : '') +
      '</div>'
    );
  }

  // 5. Packing List 装箱单
  function renderPL(order, db, calc, ent) {
    var docNo = getDocNo(order, 'PL');
    var ciNo = getDocNo(order, 'CI');
    var scNo = getDocNo(order, 'SC');
    var rows = '';
    calc.items.forEach(function (ci, idx) {
      rows +=
        '<tr>' +
        '<td class="c">' + (idx + 1) + '</td>' +
        '<td><strong>' + esc(ci.raw.nameEn || ci.raw.nameCn || '-') + '</strong>' +
        (ci.raw.spec ? '<div style="font-size:7.8pt;color:#333;">' + esc(ci.raw.spec) + '</div>' : '') + '</td>' +
        '<td class="n">' + D.formatQty(ci.qty) + ' ' + esc(ci.unit) + '</td>' +
        '<td class="n">' + D.formatQty(ci.cartons) + ' ' + esc(packaging(order).toUpperCase()) + '</td>' +
        '<td class="n">' + D.formatQty(ci.qtyPerCarton) + '</td>' +
        '<td class="n">' + D.formatWeight(ci.lineNW) + '</td>' +
        '<td class="n">' + D.formatWeight(ci.lineGW) + '</td>' +
        '<td class="c">' + ci.cartonL + '×' + ci.cartonW + '×' + ci.cartonH + '</td>' +
        '<td class="n">' + D.formatCBM(ci.lineCBM) + '</td>' +
        '</tr>';
    });
    rows +=
      '<tr class="doc-total-row">' +
      '<td colspan="2" class="text-right">TOTAL:</td>' +
      '<td class="n">' + esc(calc.unitSummary) + '</td>' +
      '<td class="n">' + D.formatQty(calc.totalCartons) + ' ' + esc(packaging(order).toUpperCase()) + '</td>' +
      '<td class="c">-</td>' +
      '<td class="n">' + D.formatWeight(calc.totalNW) + ' KGS</td>' +
      '<td class="n">' + D.formatWeight(calc.totalGW) + ' KGS</td>' +
      '<td class="c">-</td>' +
      '<td class="n">' + D.formatCBM(calc.totalCBM) + ' CBM</td>' +
      '</tr>';

    return (
      '<div class="doc-sheet">' +
      sampleRibbon(order) +
      sellerLetterheadEn(ent.seller) +
      '<div class="doc-title">PACKING LIST</div>' +
      '<table class="doc-grid-table">' +
      '<tr>' +
      '<td style="width:52%;"><span class="lbl">SELLER / SHIPPER:</span><strong>' + esc(ent.seller ? (ent.seller.nameEn || ent.seller.nameCn) : '-') + '</strong><br>' + nl2br(ent.seller ? ent.seller.addressEn : '') + '</td>' +
      '<td style="width:48%;">' +
      '<div><strong>PACKING LIST NO.:</strong> <span class="mono">' + esc(docNo) + '</span></div>' +
      '<div><strong>INVOICE NO.:</strong> <span class="mono">' + esc(ciNo) + '</span></div>' +
      '<div><strong>CONTRACT NO.:</strong> <span class="mono">' + esc(scNo) + '</span></div>' +
      '<div><strong>DATE:</strong> ' + esc(fmtDateEn(order.orderDate)) + '</div>' +
      '</td>' +
      '</tr>' +
      '<tr>' +
      '<td><span class="lbl">BUYER / CONSIGNEE:</span>' + nl2br(ent.consigneeText || ent.buyerBlock || '-') + '</td>' +
      '<td>' +
      '<div><strong>PORT OF LOADING:</strong> ' + esc(order.portOfLoading || '-') + '</div>' +
      '<div><strong>PORT OF DISCHARGE:</strong> ' + esc(order.portOfDischarge || '-') + '</div>' +
      '<div><strong>VESSEL / VOYAGE:</strong> ' + esc(order.vesselVoyage || '-') + '</div>' +
      '<div><strong>SHIPPING MARKS:</strong> ' + esc((order.shippingMarks || 'N/M').replace(/\r?\n/g, ' / ')) + '</div>' +
      '</td>' +
      '</tr>' +
      '</table>' +

      '<table class="doc-items-table">' +
      '<thead><tr>' +
      '<th style="width:4%;">NO.</th>' +
      '<th style="width:30%;">DESCRIPTION OF GOODS</th>' +
      '<th style="width:11%;">QUANTITY</th>' +
      '<th style="width:10%;">PACKAGES</th>' +
      '<th style="width:7%;">QTY/CTN</th>' +
      '<th style="width:9%;">N.W. (KGS)</th>' +
      '<th style="width:9%;">G.W. (KGS)</th>' +
      '<th style="width:11%;">DIM. (CM)</th>' +
      '<th style="width:9%;">MEAS. (CBM)</th>' +
      '</tr></thead>' +
      '<tbody>' + rows + '</tbody>' +
      '</table>' +

      '<div class="doc-say-total">TOTAL PACKAGES: ' + D.formatQty(calc.totalCartons) + ' ' + esc(packaging(order).toUpperCase()) + ' ONLY &nbsp;|&nbsp; TOTAL N.W.: ' + D.formatWeight(calc.totalNW) + ' KGS &nbsp;|&nbsp; TOTAL G.W.: ' + D.formatWeight(calc.totalGW) + ' KGS &nbsp;|&nbsp; TOTAL MEAS.: ' + D.formatCBM(calc.totalCBM) + ' CBM</div>' +
      enRemarksBox(order) +
      sigBlockSingleEn('ISSUED BY SELLER:', ent.seller ? (ent.seller.nameEn || ent.seller.nameCn) : '') +
      '</div>'
    );
  }

  // 6. Weight & Measurement List 重量尺码单
  function renderWML(order, db, calc, ent) {
    var docNo = getDocNo(order, 'WML');
    var ciNo = getDocNo(order, 'CI');
    var runningCtn = 1;
    var rows = '';
    calc.items.forEach(function (ci, idx) {
      var startCtn = runningCtn;
      var endCtn = ci.cartons > 0 ? (runningCtn + Math.round(ci.cartons) - 1) : startCtn;
      runningCtn = ci.cartons > 0 ? (endCtn + 1) : runningCtn;
      var rangeStr = ci.cartons > 0 ? (startCtn + ' - ' + endCtn) : '-';
      rows +=
        '<tr>' +
        '<td class="c">' + (idx + 1) + '</td>' +
        '<td class="c mono">' + rangeStr + '</td>' +
        '<td><strong>' + esc(ci.raw.nameEn || ci.raw.nameCn || '-') + '</strong></td>' +
        '<td class="n">' + D.formatQty(ci.cartons) + '</td>' +
        '<td class="n">' + D.formatWeight(ci.nwPerCarton) + '</td>' +
        '<td class="n">' + D.formatWeight(ci.lineNW) + '</td>' +
        '<td class="n">' + D.formatWeight(ci.gwPerCarton) + '</td>' +
        '<td class="n">' + D.formatWeight(ci.lineGW) + '</td>' +
        '<td class="c">' + ci.cartonL + '×' + ci.cartonW + '×' + ci.cartonH + '</td>' +
        '<td class="n">' + ci.unitCBM.toFixed(4) + '</td>' +
        '<td class="n">' + D.formatCBM(ci.lineCBM) + '</td>' +
        '</tr>';
    });
    rows +=
      '<tr class="doc-total-row">' +
      '<td colspan="3" class="text-right">GRAND TOTAL:</td>' +
      '<td class="n">' + D.formatQty(calc.totalCartons) + ' ' + esc(packaging(order).toUpperCase()) + '</td>' +
      '<td class="c">-</td>' +
      '<td class="n">' + D.formatWeight(calc.totalNW) + ' KGS</td>' +
      '<td class="c">-</td>' +
      '<td class="n">' + D.formatWeight(calc.totalGW) + ' KGS</td>' +
      '<td class="c">-</td>' +
      '<td class="c">-</td>' +
      '<td class="n">' + D.formatCBM(calc.totalCBM) + ' CBM</td>' +
      '</tr>';

    return (
      '<div class="doc-sheet">' +
      sampleRibbon(order) +
      sellerLetterheadEn(ent.seller) +
      '<div class="doc-title">WEIGHT &amp; MEASUREMENT LIST</div>' +
      '<table class="doc-grid-table">' +
      '<tr>' +
      '<td style="width:52%;"><span class="lbl">SHIPPER / EXPORTER:</span>' + esc(ent.seller ? (ent.seller.nameEn || ent.seller.nameCn) : '-') + '<br><span class="lbl" style="margin-top:4px;">CONSIGNEE / BUYER:</span>' + esc(ent.buyer ? ent.buyer.companyName : '-') + '</td>' +
      '<td style="width:48%;">' +
      '<div><strong>DOC. NO.:</strong> <span class="mono">' + esc(docNo) + '</span></div>' +
      '<div><strong>INVOICE NO.:</strong> <span class="mono">' + esc(ciNo) + '</span></div>' +
      '<div><strong>DATE:</strong> ' + esc(fmtDateEn(order.orderDate)) + '</div>' +
      '<div><strong>VESSEL / CONTAINER:</strong> ' + esc(order.vesselVoyage || '-') + (order.containerNo ? ' / ' + esc(order.containerNo) : '') + (order.sealNo ? ' (Seal: ' + esc(order.sealNo) + ')' : '') + '</div>' +
      '</td>' +
      '</tr>' +
      '</table>' +

      '<table class="doc-items-table">' +
      '<thead><tr>' +
      '<th style="width:4%;">NO.</th>' +
      '<th style="width:9%;">CTN NO.</th>' +
      '<th style="width:23%;">DESCRIPTION</th>' +
      '<th style="width:7%;">CTNS</th>' +
      '<th style="width:8%;">N.W./CTN</th>' +
      '<th style="width:9%;">TOTAL N.W.</th>' +
      '<th style="width:8%;">G.W./CTN</th>' +
      '<th style="width:9%;">TOTAL G.W.</th>' +
      '<th style="width:10%;">L×W×H (CM)</th>' +
      '<th style="width:6%;">CBM/CTN</th>' +
      '<th style="width:7%;">TOTAL CBM</th>' +
      '</tr></thead>' +
      '<tbody>' + rows + '</tbody>' +
      '</table>' +

      '<div class="doc-box">' +
      '<div class="doc-box-title">SHIPPING WEIGHT &amp; VOLUME DECLARATION (FOR VGM &amp; STOWAGE REFERENCE)</div>' +
      '<div>Total Packages: <strong>' + D.formatQty(calc.totalCartons) + ' ' + esc(packaging(order)) + '</strong> &nbsp;|&nbsp; Total Net Weight: <strong>' + D.formatWeight(calc.totalNW) + ' KGS</strong> &nbsp;|&nbsp; Total Gross Weight (Cargo): <strong>' + D.formatWeight(calc.totalGW) + ' KGS</strong> &nbsp;|&nbsp; Total Volume: <strong>' + D.formatCBM(calc.totalCBM) + ' CBM</strong></div>' +
      '<div>Tare weight of container (if FCL) to be added separately per container door markings for SOLAS VGM submission.</div>' +
      '</div>' +

      sigBlockSingleEn('CERTIFIED BY SHIPPER:', ent.seller ? (ent.seller.nameEn || ent.seller.nameCn) : '') +
      '</div>'
    );
  }

  /* ========================================================================
     7–11: 物流类
     ======================================================================== */

  // 7. Booking Note / Shipping Instruction 订舱托书（中英对照）
  function renderBN(order, db, calc, ent) {
    var docNo = getDocNo(order, 'BN');
    var tr = getTransportInfo(order);
    var goodsList = calc.items.map(function (ci, i) {
      return (i + 1) + '. ' + (ci.raw.nameEn || ci.raw.nameCn) + (ci.raw.hsCode ? ' (HS: ' + ci.raw.hsCode + ')' : '') + ' — ' + D.formatQty(ci.qty) + ' ' + ci.unit + ' / ' + D.formatQty(ci.cartons) + ' ' + esc(packaging(order).toUpperCase()) + '';
    }).join('\n');

    return (
      '<div class="doc-sheet doc-cn">' +
      sampleRibbon(order) +
      '<div class="doc-title">货运代理委托书 / 订舱托书<div style="font-size:10pt;font-weight:700;letter-spacing:0.6px;margin-top:2px;">BOOKING NOTE / FREIGHT FORWARDING INSTRUCTION</div></div>' +
      '<table class="doc-customs-table">' +
      '<tr><td class="k">托书编号 REF NO.</td><td class="v mono">' + esc(docNo) + '</td><td class="k">委托日期 DATE</td><td class="v">' + esc(order.orderDate || '-') + '</td></tr>' +
      '<tr><td class="k">托运人 SHIPPER</td><td colspan="3"><strong>' + esc(ent.seller ? (ent.seller.nameEn || ent.seller.nameCn) : '-') + '</strong>' + (ent.seller && ent.seller.addressEn ? '<br>' + esc(ent.seller.addressEn) : '') + '</td></tr>' +
      '<tr><td class="k">收货人 CONSIGNEE</td><td colspan="3">' + nl2br(ent.consigneeText || '-') + '</td></tr>' +
      '<tr><td class="k">通知人 NOTIFY PARTY</td><td colspan="3">' + nl2br(ent.notifyText || 'SAME AS CONSIGNEE') + '</td></tr>' +
      '<tr><td class="k">起运港 PORT OF LOADING</td><td class="v">' + esc(order.portOfLoading || '-') + '</td><td class="k">目的港 PORT OF DISCHARGE</td><td class="v">' + esc(order.portOfDischarge || '-') + '</td></tr>' +
      '<tr><td class="k">最终目的地 FINAL DEST.</td><td class="v">' + esc(order.finalDestination || order.portOfDischarge || '-') + '</td><td class="k">运输方式 TRANSPORT MODE</td><td class="v">' + esc(tr.value + ' / ' + tr.en) + '</td></tr>' +
      '<tr><td class="k">船期要求 ETD</td><td class="v">' + esc(order.shipmentDate ? ('不晚于 ' + order.shipmentDate + ' / NLT ' + fmtDateEn(order.shipmentDate)) : '-') + '</td><td class="k">箱型箱量 CONTAINER</td><td class="v">' + esc(order.containerSpec || '-') + '</td></tr>' +
      '<tr><td class="k">贸易条款 INCOTERMS</td><td class="v">' + esc(getIncotermFull(order) || '-') + '</td><td class="k">运费条款 FREIGHT TERMS</td><td class="v">' + esc(order.freightTerm || '-') + '</td></tr>' +
      '<tr><td class="k">件数 PACKAGES</td><td class="v"><strong>' + D.formatQty(calc.totalCartons) + ' ' + esc(packaging(order).toUpperCase()) + '</strong>（' + esc(order.packageTypeCn || '纸箱') + '）</td><td class="k">毛重 / 净重 G.W. / N.W.</td><td class="v"><strong>G.W. ' + D.formatWeight(calc.totalGW) + ' KGS</strong> / N.W. ' + D.formatWeight(calc.totalNW) + ' KGS</td></tr>' +
      '<tr><td class="k">体积 MEASUREMENT</td><td class="v"><strong>' + D.formatCBM(calc.totalCBM) + ' CBM</strong></td><td class="k">出运船名/提单号（回填）</td><td class="v">' + esc(order.vesselVoyage || '[待订舱确认]') + (order.blNo ? ' / ' + esc(order.blNo) : '') + '</td></tr>' +
      '<tr><td class="k">货物描述 DESCRIPTION</td><td colspan="3">' + nl2br(goodsList || '-') + '</td></tr>' +
      '<tr><td class="k">唛头 SHIPPING MARKS</td><td colspan="3">' + nl2br(order.shippingMarks || 'N/M') + '</td></tr>' +
      '<tr><td class="k">是否委托报关 CUSTOMS</td><td class="v">' + (order.needCustomsBroker ? '☑ 是，委托货代/报关行报关' : '☐ 否，自行报关') + '</td><td class="k">是否委托拖车 TRUCKING</td><td class="v">' + (order.needTrucking ? '☑ 是，委托安排拖车/装柜' : '☐ 否，工厂自行送仓') + '</td></tr>' +
      '<tr><td class="k">装货/送货地址</td><td colspan="3">' + esc(order.deliveryWarehouse || (ent.factory ? ent.factory.addressCn : '-')) + '</td></tr>' +
      '<tr><td class="k">托运联系人 / 电话</td><td class="v">' + esc(ent.seller ? ((ent.seller.contact || '') + ' ' + (ent.seller.tel || '')) : '-') + '</td><td class="k">邮箱 EMAIL</td><td class="v">' + esc(ent.seller ? (ent.seller.email || '-') : '-') + '</td></tr>' +
      '</table>' +

      '<div class="doc-note-red"><strong>操作提醒：</strong>订舱前请确认开截港时间、截关时间、截 VGM、截 SI（补料）时间及目的港免箱期；唛头、件数、毛重、体积须与装箱单、报关单完全一致；如涉危险品/带电/液体/磁检产品须提前书面申报。</div>' +

      '<div class="sig-grid">' +
      '<div class="sig-block"><div class="sig-block-title">托运人（订舱方）签章：</div><div class="sig-company">' + esc(ent.seller ? ent.seller.nameCn : '') + '</div><div class="sig-line"></div><div class="sig-meta"><span>经办人签字</span><span>日期：____年__月__日</span></div><div class="seal-placeholder">[Company Seal / 公司盖章]</div></div>' +
      '<div class="sig-block"><div class="sig-block-title">货运代理确认回签：</div><div class="sig-company">[货代公司名称]</div><div class="sig-line"></div><div class="sig-meta"><span>操作签字</span><span>SO 号：____________</span></div><div class="seal-placeholder">[Company Seal / 公司盖章]</div></div>' +
      '</div>' +
      '</div>'
    );
  }

  // 8. B/L Instruction 提单补料单（标注草稿/资料单）
  function renderBLI(order, db, calc, ent) {
    var docNo = getDocNo(order, 'BLI');
    var descLines = calc.items.map(function (ci) {
      return (ci.raw.nameEn || ci.raw.nameCn) + (ci.raw.hsCode ? ' (HS CODE: ' + ci.raw.hsCode + ')' : '') + ' — ' + D.formatQty(ci.qty) + ' ' + ci.unit;
    }).join('\n');

    return (
      '<div class="doc-sheet">' +
      sampleRibbon(order) +
      draftBanner('提单补料单仅供提交船公司/货代制作提单核对使用，正式提单由承运人/船公司签发。', 'DRAFT / DATA SHEET ONLY — B/L SHIPPING INSTRUCTION (NOT AN OFFICIAL BILL OF LADING)') +
      '<div class="doc-title">B/L SHIPPING INSTRUCTION (DRAFT)</div>' +

      '<table class="doc-grid-table">' +
      '<tr>' +
      '<td style="width:55%;"><span class="lbl">SHIPPER:</span><strong>' + esc(ent.seller ? (ent.seller.nameEn || ent.seller.nameCn) : '-') + '</strong><br>' + nl2br(ent.seller ? ent.seller.addressEn : '') + (ent.seller && ent.seller.tel ? '<br>TEL: ' + esc(ent.seller.tel) : '') + '</td>' +
      '<td style="width:45%;">' +
      '<div><strong>SI / INSTRUCTION NO.:</strong> <span class="mono">' + esc(docNo) + '</span></div>' +
      '<div><strong>DATE:</strong> ' + esc(fmtDateEn(order.orderDate)) + '</div>' +
      '<div><strong>B/L NO. (ISSUED BY CARRIER):</strong> ' + esc(order.blNo || '[To be assigned by Carrier]') + '</div>' +
      '<div><strong>B/L TYPE REQUIRED:</strong> ☐ Original (3/3) &nbsp; ☐ Telex Release &nbsp; ☐ Sea Waybill</div>' +
      '</td>' +
      '</tr>' +
      '<tr>' +
      '<td><span class="lbl">CONSIGNEE:</span>' + nl2br(ent.consigneeText || '-') + '</td>' +
      '<td><span class="lbl">NOTIFY PARTY:</span>' + nl2br(ent.notifyText || 'SAME AS CONSIGNEE') + '</td>' +
      '</tr>' +
      '<tr>' +
      '<td><strong>VESSEL / VOYAGE:</strong> ' + esc(order.vesselVoyage || '[TBD]') + '<br><strong>PORT OF LOADING:</strong> ' + esc(order.portOfLoading || '-') + '</td>' +
      '<td><strong>PORT OF DISCHARGE:</strong> ' + esc(order.portOfDischarge || '-') + '<br><strong>PLACE OF DELIVERY:</strong> ' + esc(order.finalDestination || order.portOfDischarge || '-') + '</td>' +
      '</tr>' +
      '<tr>' +
      '<td><strong>CONTAINER NO. / SEAL NO.:</strong> ' + esc(order.containerNo || '[TBD]') + ' / ' + esc(order.sealNo || '[TBD]') + (order.containerSpec ? ' (' + esc(order.containerSpec) + ')' : '') + '</td>' +
      '<td><strong>FREIGHT TERMS:</strong> <strong style="font-size:9.5pt;">' + esc(order.freightTerm || 'FREIGHT PREPAID') + '</strong></td>' +
      '</tr>' +
      '</table>' +

      '<table class="doc-items-table">' +
      '<thead><tr>' +
      '<th style="width:22%;">MARKS &amp; NUMBERS</th>' +
      '<th style="width:14%;">NO. &amp; KIND OF PACKAGES</th>' +
      '<th style="width:38%;">DESCRIPTION OF PACKAGES AND GOODS</th>' +
      '<th style="width:13%;">GROSS WEIGHT</th>' +
      '<th style="width:13%;">MEASUREMENT</th>' +
      '</tr></thead>' +
      '<tbody><tr>' +
      '<td>' + nl2br(order.shippingMarks || 'N/M') + '</td>' +
      '<td class="c"><strong>' + D.formatQty(calc.totalCartons) + ' ' + esc(packaging(order).toUpperCase()) + '</strong><br>(' + esc(calc.unitSummary) + ')</td>' +
      '<td>' + nl2br(descLines) + '<div style="margin-top:8px;font-weight:700;">SAY TOTAL ' + D.formatQty(calc.totalCartons) + ' ' + esc(packaging(order).toUpperCase()) + ' ONLY.</div><div style="margin-top:4px;">NET WEIGHT: ' + D.formatWeight(calc.totalNW) + ' KGS<br>COUNTRY OF ORIGIN: CHINA</div></td>' +
      '<td class="n"><strong>' + D.formatWeight(calc.totalGW) + ' KGS</strong></td>' +
      '<td class="n"><strong>' + D.formatCBM(calc.totalCBM) + ' CBM</strong></td>' +
      '</tr></tbody>' +
      '</table>' +

      '<div class="doc-box">' +
      '<div class="doc-box-title">SHIPPER CONFIRMATION NOTE</div>' +
      '<div>Please issue B/L Draft strictly in accordance with the above Shipping Instruction and send to <strong>' + esc(ent.seller ? (ent.seller.email || '-') : '-') + '</strong> for final confirmation prior to release.</div>' +
      '</div>' +

      sigBlockSingleEn('SUBMITTED BY SHIPPER:', ent.seller ? (ent.seller.nameEn || ent.seller.nameCn) : '') +
      '</div>'
    );
  }

  // 9. Shipping Marks 唛头单（大字排版，可打印贴箱）
  function renderSM(order, db, calc, ent) {
    var docNo = getDocNo(order, 'SM');
    var runningCtn = 1;
    var cards = '';
    calc.items.forEach(function (ci, idx) {
      var startCtn = runningCtn;
      var endCtn = ci.cartons > 0 ? (runningCtn + Math.round(ci.cartons) - 1) : startCtn;
      runningCtn = ci.cartons > 0 ? (endCtn + 1) : runningCtn;
      cards +=
        '<div class="shipping-mark-card">' +
        '<div style="display:flex;justify-content:space-between;font-size:8.5pt;color:#444;margin-bottom:4px;">' +
        '<span>ITEM #' + (idx + 1) + ' — CARTON LABEL / 侧唛与正唛贴纸模板</span>' +
        '<span class="mono">REF: ' + esc(docNo) + '</span>' +
        '</div>' +
        '<div class="shipping-mark-main">' + esc(order.shippingMarks || (ent.buyer ? ent.buyer.companyName + '\n' + (order.portOfDischarge || '') + '\nMADE IN CHINA' : 'N/M')) + '</div>' +
        '<div class="shipping-mark-side">' +
        '<div>ITEM: ' + esc(ci.raw.nameEn || ci.raw.nameCn || '-') + '</div>' +
        '<div>C/NO.: ' + (ci.cartons > 0 ? (startCtn + ' - ' + endCtn + ' / ' + D.formatQty(calc.totalCartons)) : '-') + '</div>' +
        '<div>QTY / CTN: ' + D.formatQty(ci.qtyPerCarton) + ' ' + esc(ci.unit) + '</div>' +
        '<div>N.W.: ' + D.formatWeight(ci.nwPerCarton) + ' KGS</div>' +
        '<div>G.W.: ' + D.formatWeight(ci.gwPerCarton) + ' KGS</div>' +
        '<div>MEAS.: ' + ci.cartonL + ' × ' + ci.cartonW + ' × ' + ci.cartonH + ' CM</div>' +
        '<div>DEST.: ' + esc(order.portOfDischarge || '-') + '</div>' +
        '<div>ORIGIN: MADE IN CHINA</div>' +
        '</div>' +
        '</div>';
    });

    return (
      '<div class="doc-sheet">' +
      sampleRibbon(order) +
      '<div class="doc-title" style="margin-top:0;">SHIPPING MARKS / 出口箱唛单</div>' +
      '<div class="doc-subtitle">Order No.: ' + esc(order.orderNo) + ' | Total: ' + D.formatQty(calc.totalCartons) + ' ' + esc(packaging(order).toUpperCase()) + ' | Print directly on A4 for carton pasting</div>' +
      cards +
      '</div>'
    );
  }

  // 10. Telex Release LOI 电放保函（英文模板，签字留空）
  function renderLOI(order, db, calc, ent) {
    var docNo = getDocNo(order, 'LOI');
    var goodsBrief = calc.items.map(function (ci) { return ci.raw.nameEn || ci.raw.nameCn; }).filter(Boolean).join('; ');
    return (
      '<div class="doc-sheet">' +
      sampleRibbon(order) +
      sellerLetterheadEn(ent.seller) +
      '<div class="doc-title">LETTER OF INDEMNITY FOR TELEX RELEASE</div>' +

      '<div style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:9pt;">' +
      '<div><strong>TO:</strong> ________________________________________________ (Carrier / Shipping Line / Freight Forwarder)</div>' +
      '<div><strong>DATE:</strong> ' + esc(fmtDateEn(order.orderDate)) + '</div>' +
      '</div>' +
      '<div style="margin-bottom:8px;font-size:8.8pt;"><strong>REF NO.:</strong> <span class="mono">' + esc(docNo) + '</span> &nbsp;|&nbsp; <strong>ORDER NO.:</strong> <span class="mono">' + esc(order.orderNo) + '</span></div>' +

      '<table class="doc-grid-table">' +
      '<tr><td style="width:28%;"><strong>SHIPPER</strong></td><td>' + esc(ent.seller ? (ent.seller.nameEn || ent.seller.nameCn) : '-') + '</td></tr>' +
      '<tr><td><strong>CONSIGNEE</strong></td><td>' + nl2br(ent.consigneeText || '-') + '</td></tr>' +
      '<tr><td><strong>VESSEL / VOYAGE</strong></td><td>' + esc(order.vesselVoyage || '[To be filled]') + '</td></tr>' +
      '<tr><td><strong>B/L NO.</strong></td><td class="mono">' + esc(order.blNo || '[To be filled after B/L issuance]') + '</td></tr>' +
      '<tr><td><strong>PORT OF LOADING / DISCHARGE</strong></td><td>' + esc(order.portOfLoading || '-') + ' &rarr; ' + esc(order.portOfDischarge || '-') + '</td></tr>' +
      '<tr><td><strong>CONTAINER / SEAL NO.</strong></td><td>' + esc(order.containerNo || '[TBD]') + ' / ' + esc(order.sealNo || '[TBD]') + '</td></tr>' +
      '<tr><td><strong>DESCRIPTION OF GOODS</strong></td><td>' + esc(goodsBrief || '-') + '</td></tr>' +
      '<tr><td><strong>PACKAGES / G.W. / MEAS.</strong></td><td>' + D.formatQty(calc.totalCartons) + ' ' + esc(packaging(order).toUpperCase()) + ' / ' + D.formatWeight(calc.totalGW) + ' KGS / ' + D.formatCBM(calc.totalCBM) + ' CBM</td></tr>' +
      '</table>' +

      '<div class="doc-box" style="line-height:1.55;">' +
      '<p style="margin:0 0 6px;">Dear Sirs,</p>' +
      '<p style="margin:0 0 6px;">With reference to the above-mentioned shipment covered by the stated Bill of Lading, we, the undersigned Shipper, hereby irrevocably request and authorize you to release the above-described cargo at the Port of Discharge / Place of Delivery to the named Consignee (or their authorized agent) by way of <strong>TELEX RELEASE</strong> without presentation of the Original Bill(s) of Lading.</p>' +
      '<p style="margin:0 0 6px;">In consideration of your complying with our above request, we hereby undertake and agree as follows:</p>' +
      '<ol class="doc-clauses">' +
      '<li>To indemnify you, your servants, and your agents and to hold all of you harmless in respect of any liability, loss, damage, costs, or expenses of whatsoever nature which you may sustain by reason of delivering the cargo in accordance with our request.</li>' +
      '<li>To confirm that all Original Bills of Lading (if previously issued) have been surrendered to your office and/or no Original Bill of Lading has been negotiated to any third party.</li>' +
      '<li>To pay all freight, demurrage, detention, and other applicable charges due in respect of this shipment (Freight Terms: ' + esc(order.freightTerm || 'FREIGHT PREPAID') + ').</li>' +
      '<li>This Letter of Indemnity shall be governed by and construed in accordance with the laws applicable to the contract of carriage evidenced by the Bill of Lading.</li>' +
      '</ol>' +
      '<p style="margin:4px 0 0;">Yours faithfully,</p>' +
      '</div>' +

      sigBlockSingleEn('FOR AND ON BEHALF OF SHIPPER:', ent.seller ? (ent.seller.nameEn || ent.seller.nameCn) : '') +
      '</div>'
    );
  }

  // 11. Delivery Note 送货单（中文，工厂送仓用）
  function renderDN(order, db, calc, ent) {
    var docNo = getDocNo(order, 'DN');
    var rows = '';
    calc.items.forEach(function (ci, idx) {
      rows +=
        '<tr>' +
        '<td class="c">' + (idx + 1) + '</td>' +
        '<td><strong>' + esc(ci.raw.nameCn || ci.raw.nameEn || '-') + '</strong>' +
        (ci.raw.nameEn ? '<div style="font-size:7.8pt;color:#444;">' + esc(ci.raw.nameEn) + '</div>' : '') + '</td>' +
        '<td>' + esc(ci.raw.spec || '-') + '</td>' +
        '<td class="n">' + D.formatQty(ci.cartons) + ' 箱</td>' +
        '<td class="n">' + D.formatQty(ci.qtyPerCarton) + '</td>' +
        '<td class="n">' + D.formatQty(ci.qty) + ' ' + esc(ci.unit) + '</td>' +
        '<td class="n">' + D.formatWeight(ci.lineNW) + '</td>' +
        '<td class="n">' + D.formatWeight(ci.lineGW) + '</td>' +
        '<td class="c">' + ci.cartonL + '×' + ci.cartonW + '×' + ci.cartonH + '</td>' +
        '<td class="n">' + D.formatCBM(ci.lineCBM) + '</td>' +
        '</tr>';
    });
    rows +=
      '<tr class="doc-total-row">' +
      '<td colspan="3" class="text-right">合计：</td>' +
      '<td class="n">' + D.formatQty(calc.totalCartons) + ' 箱</td>' +
      '<td class="c">-</td>' +
      '<td class="n">' + esc(calc.unitSummary) + '</td>' +
      '<td class="n">' + D.formatWeight(calc.totalNW) + ' KG</td>' +
      '<td class="n">' + D.formatWeight(calc.totalGW) + ' KG</td>' +
      '<td class="c">-</td>' +
      '<td class="n">' + D.formatCBM(calc.totalCBM) + ' CBM</td>' +
      '</tr>';

    return (
      '<div class="doc-sheet doc-cn">' +
      sampleRibbon(order) +
      sellerLetterheadCn(ent.factory || ent.seller) +
      '<div class="doc-title">出口货物送货单（进仓交接单）</div>' +

      '<table class="doc-customs-table">' +
      '<tr><td class="k">送货单号</td><td class="v mono">' + esc(docNo) + '</td><td class="k">关联订单号</td><td class="v mono">' + esc(order.orderNo) + '</td></tr>' +
      '<tr><td class="k">发货工厂/单位</td><td class="v">' + esc(ent.factory ? ent.factory.nameCn : (ent.seller ? ent.seller.nameCn : '-')) + '</td><td class="k">送货日期</td><td class="v">' + esc(fmtDateCn(order.deliveryDate || order.orderDate)) + '</td></tr>' +
      '<tr><td class="k">发货联系人/电话</td><td class="v">' + esc(ent.factory ? ((ent.factory.contact || '') + ' ' + (ent.factory.tel || '')) : '-') + '</td><td class="k">最迟装运/截港日</td><td class="v">' + esc(fmtDateCn(order.shipmentDate)) + '</td></tr>' +
      '<tr><td class="k">收货仓库地址</td><td colspan="3"><strong>' + esc(order.deliveryWarehouse || '[请填写指定进仓/码头仓库地址]') + '</strong></td></tr>' +
      '<tr><td class="k">仓库联系人/电话</td><td class="v">' + esc(order.deliveryContact || '-') + '</td><td class="k">目的港 / 进仓编号</td><td class="v">' + esc(order.portOfDischarge || '-') + ' / SO: ____________</td></tr>' +
      '<tr><td class="k">外箱唛头核对</td><td colspan="3">' + nl2br(order.shippingMarks || 'N/M') + '</td></tr>' +
      '</table>' +

      '<table class="doc-items-table">' +
      '<thead><tr>' +
      '<th style="width:4%;">序号</th>' +
      '<th style="width:24%;">品名</th>' +
      '<th style="width:16%;">规格型号</th>' +
      '<th style="width:8%;">箱数</th>' +
      '<th style="width:7%;">每箱数</th>' +
      '<th style="width:10%;">总数量</th>' +
      '<th style="width:8%;">净重(KG)</th>' +
      '<th style="width:8%;">毛重(KG)</th>' +
      '<th style="width:8%;">箱规(cm)</th>' +
      '<th style="width:7%;">体积(CBM)</th>' +
      '</tr></thead>' +
      '<tbody>' + rows + '</tbody>' +
      '</table>' +

      '<div class="doc-box">' +
      '<div class="doc-box-title">交接注意事项</div>' +
      '<div>1. 请司机送货时随车携带本送货单及进仓通知书，仓库核对总箱数 <strong>' + D.formatQty(calc.totalCartons) + ' 箱</strong>、外箱唛头无误后签收。</div>' +
      '<div>2. 外箱须干燥完好、封箱牢固、无破损受潮；如有少件、破损请当场在签收栏注明并拍照回传。</div>' +
      '<div>3. 签收后的回单须作为出口退税物流备案单证妥善留存。</div>' +
      '</div>' +

      '<div class="sig-grid sig-3">' +
      '<div class="sig-block"><div class="sig-block-title">发货单位经办：</div><div class="sig-line"></div><div class="sig-meta"><span>签字</span><span>日期：____-__-__</span></div><div class="seal-placeholder">[Company Seal / 公司盖章]</div></div>' +
      '<div class="sig-block"><div class="sig-block-title">承运司机确认：</div><div class="sig-line"></div><div class="sig-meta"><span>签字/手机</span><span>车牌：________</span></div></div>' +
      '<div class="sig-block"><div class="sig-block-title">仓库签收栏：</div><div class="sig-line"></div><div class="sig-meta"><span>实收箱数：____箱</span><span>签收人/日期</span></div><div class="seal-placeholder">[仓库收货章占位]</div></div>' +
      '</div>' +
      '</div>'
    );
  }

  /* ========================================================================
     12–15: 报关与官方资料类（全部显眼标注「资料单/草稿，非官方签发」）
     ======================================================================== */

  // 12. 报关资料单（中文，字段对齐中国海关出口货物报关单）
  function renderCD(order, db, calc, ent) {
    var docNo = getDocNo(order, 'CD');
    var scNo = getDocNo(order, 'SC');
    var ciNo = getDocNo(order, 'CI');
    var tr = getTransportInfo(order);
    var curObj = D.CURRENCIES[calc.currency] || { cnName: calc.currency, customsCode: '' };
    var buyerCountry = ent.buyer ? (ent.buyer.countryCn || ent.buyer.country || '-') : '-';
    var originRegion = (ent.factory && ent.factory.originRegion) || (ent.seller && ent.seller.originRegion) || '[请填境内货源地]';

    var itemRows = '';
    calc.items.forEach(function (ci, idx) {
      var declElem = (ci.raw.declarationElements || '').trim() || '[申报要素占位栏：请按海关归类要求补充品牌类型/出口享惠/材质/规格/用途等]';
      itemRows +=
        '<tr>' +
        '<td class="c">' + (idx + 1) + '</td>' +
        '<td class="c mono"><strong>' + esc(ci.raw.hsCode || '[缺失HS编码]') + '</strong></td>' +
        '<td><strong>' + esc(ci.raw.nameCn || ci.raw.nameEn || '-') + '</strong>' +
        (ci.raw.spec ? '<div style="font-size:7.6pt;">规格：' + esc(ci.raw.spec) + '</div>' : '') +
        '<div style="font-size:7.4pt;color:#444;margin-top:2px;border-top:1px dotted #ccc;padding-top:2px;">申报要素：' + esc(declElem) + '</div></td>' +
        '<td class="n">' + D.formatQty(ci.qty) + ' ' + esc(ci.unit) + '<br><span style="font-size:7.6pt;color:#444;">净重 ' + D.formatWeight(ci.lineNW) + ' 千克</span></td>' +
        '<td class="n">' + D.formatMoney(ci.unitPrice) + '</td>' +
        '<td class="n">' + D.formatMoney(ci.lineAmount) + '</td>' +
        '<td class="c">' + esc(curObj.cnName) + '<br><span style="font-size:7.5pt;">(' + esc(curObj.customsCode || calc.currency) + ')</span></td>' +
        '<td style="font-size:7.6pt;">原产国：中国(142)<br>最终目的国：' + esc(buyerCountry) + '<br>货源地：' + esc(originRegion) + '<br>征免：照章征税(1)</td>' +
        '</tr>';
    });

    return (
      '<div class="doc-sheet doc-cn">' +
      sampleRibbon(order) +
      draftBanner('报关资料单仅供报关行/中国国际贸易单一窗口录单参考，正式出口货物报关单由海关系统签发。本系统不生成假报关单号。', 'CUSTOMS DECLARATION DATA SHEET (DRAFT) — NOT AN OFFICIAL CUSTOMS DOCUMENT') +
      '<div class="doc-title">出口货物报关资料单（草稿 / 录单底稿）</div>' +

      '<table class="doc-customs-table">' +
      '<tr><td class="k">预录入编号</td><td class="v text-muted">[由单一窗口系统自动生成，不造假号]</td><td class="k">海关编号</td><td class="v text-muted">[由海关正式签发后回填]</td></tr>' +
      '<tr><td class="k">境内发货人</td><td class="v"><strong>' + esc(ent.seller ? ent.seller.nameCn : '-') + '</strong><br>统一社会信用代码：<span class="mono">' + esc(ent.seller && ent.seller.taxId ? ent.seller.taxId : '[未填税号]') + '</span></td><td class="k">出境关别</td><td class="v">' + esc(order.customsPort || (order.portOfLoadingCn ? order.portOfLoadingCn + '海关' : '-')) + '</td></tr>' +
      '<tr><td class="k">预计出口日期</td><td class="v">' + esc(order.shipmentDate || '-') + '</td><td class="k">申报日期</td><td class="v">[以实际报关申报日为准]</td></tr>' +
      '<tr><td class="k">境外收货人</td><td class="v">' + esc(ent.buyer ? ent.buyer.companyName : '-') + '</td><td class="k">运输方式</td><td class="v">' + esc(tr.customsCn) + '</td></tr>' +
      '<tr><td class="k">运输工具名称</td><td class="v">' + esc(order.vesselVoyage || '[待出运补填]') + '</td><td class="k">提运单号</td><td class="v mono">' + esc(order.blNo || '[待船公司签发后补填]') + '</td></tr>' +
      '<tr><td class="k">生产销售单位</td><td class="v">' + esc(ent.factory ? ent.factory.nameCn : (ent.seller ? ent.seller.nameCn : '-')) + (ent.factory && ent.factory.taxId ? '<br>税号：<span class="mono">' + esc(ent.factory.taxId) + '</span>' : '') + '</td><td class="k">监管方式</td><td class="v">' + esc(order.supervisionMode || '一般贸易 (0110)') + '</td></tr>' +
      '<tr><td class="k">征免性质</td><td class="v">' + esc(order.exemptionNature || '一般征税 (101)') + '</td><td class="k">许可证号</td><td class="v"></td></tr>' +
      '<tr><td class="k">合同协议号</td><td class="v mono">' + esc(scNo) + '</td><td class="k">贸易国别（地区）</td><td class="v">' + esc(buyerCountry) + '</td></tr>' +
      '<tr><td class="k">运抵国（地区）</td><td class="v">' + esc(buyerCountry) + '</td><td class="k">指运港</td><td class="v">' + esc(order.portOfDischargeCn || order.portOfDischarge || '-') + '</td></tr>' +
      '<tr><td class="k">离境口岸</td><td class="v">' + esc(order.portOfLoadingCn || order.portOfLoading || '-') + '</td><td class="k">包装种类</td><td class="v">' + esc(order.packageTypeCn || '纸箱') + '</td></tr>' +
      '<tr><td class="k">件数</td><td class="v"><strong>' + D.formatQty(calc.totalCartons) + '</strong></td><td class="k">毛重 / 净重（千克）</td><td class="v">毛重 <strong>' + D.formatWeight(calc.totalGW) + '</strong> KG / 净重 <strong>' + D.formatWeight(calc.totalNW) + '</strong> KG</td></tr>' +
      '<tr><td class="k">成交方式</td><td class="v"><strong>' + esc(order.incoterm || '-') + '</strong></td><td class="k">运费 / 保费 / 杂费</td><td class="v">运费: ' + (calc.freight > 0 ? (calc.currency + ' ' + D.formatMoney(calc.freight)) : '0') + ' | 保费: ' + (calc.insurance > 0 ? (calc.currency + ' ' + D.formatMoney(calc.insurance)) : '0') + ' | 杂费: ' + (calc.otherCharges > 0 ? (calc.currency + ' ' + D.formatMoney(calc.otherCharges)) : '0') + (calc.discountAmount > 0 ? (' | 折扣: -' + calc.currency + ' ' + D.formatMoney(calc.discountAmount)) : '') + '</td></tr>' +
      '<tr><td class="k">随附单证及编号</td><td class="v">发票(' + esc(ciNo) + ')、装箱单、合同</td><td class="k">标记唛码及备注</td><td class="v">' + esc((order.shippingMarks || 'N/M').replace(/\r?\n/g, ' / ')) + '（草稿号 ' + esc(docNo) + '）</td></tr>' +
      '</table>' +

      '<table class="doc-items-table">' +
      '<thead><tr>' +
      '<th style="width:4%;">项号</th>' +
      '<th style="width:12%;">商品编号 (HS)</th>' +
      '<th style="width:30%;">商品名称、规格型号及申报要素</th>' +
      '<th style="width:12%;">数量及单位</th>' +
      '<th style="width:8%;">单价</th>' +
      '<th style="width:10%;">总价</th>' +
      '<th style="width:8%;">币制</th>' +
      '<th style="width:16%;">原产国/目的国/货源地/征免</th>' +
      '</tr></thead>' +
      '<tbody>' + itemRows +
      '<tr class="doc-total-row"><td colspan="3" class="text-right">货值小计：' + esc(calc.currency) + ' ' + D.formatMoney(calc.subtotal) + ' ｜ 报关成交总额（含运保费及折扣）：</td><td class="n">' + esc(calc.unitSummary) + '</td><td></td><td class="n">' + esc(calc.currency) + ' ' + D.formatMoney(calc.totalAmount) + '</td><td class="c">' + esc(curObj.cnName) + '</td><td>参考人民币：¥' + D.formatMoney(calc.cnyAmount) + '</td></tr>' +
      '</tbody>' +
      '</table>' +

      '<div class="doc-box" style="font-size:8.2pt;">' +
      '特殊关系确认：☐是 ☑否 &nbsp;&nbsp;&nbsp; 价格影响确认：☐是 ☑否 &nbsp;&nbsp;&nbsp; 支付特许权使用费确认：☐是 ☑否 &nbsp;&nbsp;&nbsp; 自报自缴：☑是 ☐否' +
      '</div>' +
      '<div class="doc-note-red"><strong>报关核对提醒：</strong>本单为资料草稿，请报关员按最新海关税则核实 10 位 HS 编码、监管条件及第一/第二法定计量单位，确认申报要素齐全后再在单一窗口正式申报。</div>' +
      '<div class="sig-grid sig-1"><div></div><div class="sig-block"><div class="sig-block-title">申报/委托单位核对签章：</div><div class="sig-company">' + esc(ent.seller ? ent.seller.nameCn : '') + '</div><div class="sig-line"></div><div class="sig-meta"><span>制单核对人</span><span>日期：____年__月__日</span></div><div class="seal-placeholder">[Company Seal / 公司盖章]</div></div></div>' +
      '</div>'
    );
  }

  // 13. 原产地证申请资料单（CO / FORM A / FORM E / RCEP 可选，标注草稿）
  function renderCO(order, db, calc, ent) {
    var docNo = getDocNo(order, 'CO');
    var ciNo = getDocNo(order, 'CI');
    var tr = getTransportInfo(order);
    var rows = '';
    calc.items.forEach(function (ci, idx) {
      rows +=
        '<tr>' +
        '<td class="c">' + (idx + 1) + '</td>' +
        '<td>' + (idx === 0 ? nl2br(order.shippingMarks || 'N/M') : '"') + '</td>' +
        '<td><strong>' + D.formatQty(ci.cartons) + ' ' + esc(packaging(order).toUpperCase()) + '</strong> — ' + esc(ci.raw.nameEn || ci.raw.nameCn) + (ci.raw.spec ? ' (' + esc(ci.raw.spec) + ')' : '') + '</td>' +
        '<td class="c mono">' + esc(ci.raw.hsCode || '[缺失HS]') + '</td>' +
        '<td class="n">' + D.formatQty(ci.qty) + ' ' + esc(ci.unit) + '<br>G.W. ' + D.formatWeight(ci.lineGW) + ' KGS</td>' +
        '<td class="c mono">' + esc(ciNo) + '<br>' + esc(fmtDateEn(order.orderDate)) + '</td>' +
        '</tr>';
    });

    return (
      '<div class="doc-sheet doc-cn">' +
      sampleRibbon(order) +
      draftBanner('原产地证申请资料单仅供向海关或中国贸促会(CCPIT)线上申报参考，正式原产地证书由官方签证机构签发。', 'CERTIFICATE OF ORIGIN APPLICATION DATA SHEET (DRAFT) — NOT AN OFFICIAL CERTIFICATE') +
      '<div class="doc-title">原产地证申请资料单 / CERTIFICATE OF ORIGIN APPLICATION</div>' +
      '<div class="doc-subtitle">申请证书类型：<strong>' + esc(order.coType || '一般原产地证 CO') + '</strong> &nbsp;|&nbsp; 资料单号：<span class="mono">' + esc(docNo) + '</span></div>' +

      '<table class="doc-grid-table">' +
      '<tr>' +
      '<td style="width:52%;"><span class="lbl">1. 出口商 EXPORTER (Name, Address, Country):</span><strong>' + esc(ent.seller ? (ent.seller.nameEn || ent.seller.nameCn) : '-') + '</strong><br>' + nl2br(ent.seller ? ent.seller.addressEn : '') + (ent.seller && ent.seller.taxId ? '<br>统一社会信用代码：<span class="mono">' + esc(ent.seller.taxId) + '</span>' : '') + '</td>' +
      '<td style="width:48%;"><span class="lbl">证书类型 CERTIFICATE TYPE:</span><strong style="font-size:10pt;">' + esc(order.coType || '一般原产地证 CO') + '</strong><br><br><div><strong>正式证书编号：</strong> [由海关/贸促会官方签发]</div><div><strong>参考发票号/日期：</strong> <span class="mono">' + esc(ciNo) + '</span> / ' + esc(fmtDateEn(order.orderDate)) + '</div></td>' +
      '</tr>' +
      '<tr>' +
      '<td><span class="lbl">2. 收货人 CONSIGNEE:</span>' + nl2br(ent.consigneeText || '-') + '</td>' +
      '<td><span class="lbl">3. 运输方式与路线 MEANS OF TRANSPORT AND ROUTE:</span>' +
      'Mode: ' + esc(tr.en) + '<br>' +
      'From: ' + esc(order.portOfLoading || '-') + ' &rarr; To: ' + esc(order.portOfDischarge || '-') + '<br>' +
      'Vessel/Voyage: ' + esc(order.vesselVoyage || '[TBD]') + '<br>' +
      'Departure Date (ETD): ' + esc(fmtDateEn(order.shipmentDate)) +
      '</td>' +
      '</tr>' +
      '</table>' +

      '<table class="doc-items-table">' +
      '<thead><tr>' +
      '<th style="width:5%;">Item</th>' +
      '<th style="width:17%;">Marks &amp; Numbers 唛头</th>' +
      '<th style="width:35%;">Number &amp; Kind of Packages; Description of Goods 品名及包装</th>' +
      '<th style="width:13%;">H.S. Code</th>' +
      '<th style="width:15%;">Quantity / Gross Weight</th>' +
      '<th style="width:15%;">Invoice No. &amp; Date</th>' +
      '</tr></thead>' +
      '<tbody>' + rows +
      '<tr class="doc-total-row"><td colspan="2">TOTAL</td><td>' + D.formatQty(calc.totalCartons) + ' ' + esc(packaging(order).toUpperCase()) + ' ONLY</td><td></td><td class="n">G.W. ' + D.formatWeight(calc.totalGW) + ' KGS<br>N.W. ' + D.formatWeight(calc.totalNW) + ' KGS</td><td class="c">' + esc(calc.currency) + ' ' + D.formatMoney(calc.totalAmount) + '</td></tr>' +
      '</tbody>' +
      '</table>' +

      '<div class="sig-grid">' +
      '<div class="sig-block"><div class="sig-block-title">出口商原产地声明 DECLARATION BY EXPORTER:</div><div style="font-size:7.8pt;margin-bottom:4px;">The undersigned hereby declares that the above details and statements are correct and that all the goods were produced in <strong>CHINA</strong>.</div><div class="sig-line"></div><div class="sig-meta"><span>Authorized Signature</span><span>Date: ____________</span></div><div class="seal-placeholder">[Company Seal / 公司盖章]</div></div>' +
      '<div class="sig-block"><div class="sig-block-title">官方签证机构栏 CERTIFICATION (OFFICIAL USE ONLY):</div><div style="font-size:7.8pt;color:#666;margin-bottom:4px;">[由中华人民共和国海关或中国国际贸易促进委员会(CCPIT)官方核验签章，本草稿无签证效力]</div><div class="sig-line"></div><div class="sig-meta"><span>Certifying Authority</span><span>Official Stamp Area</span></div></div>' +
      '</div>' +
      '</div>'
    );
  }

  // 14. 报检资料单（检验检疫申请资料，含法检勾选提示）
  function renderINS(order, db, calc, ent) {
    var docNo = getDocNo(order, 'INS');
    var ciNo = getDocNo(order, 'CI');
    var scNo = getDocNo(order, 'SC');
    var rows = '';
    calc.items.forEach(function (ci, idx) {
      rows +=
        '<tr>' +
        '<td class="c">' + (idx + 1) + '</td>' +
        '<td><strong>' + esc(ci.raw.nameCn || '-') + '</strong><div style="font-size:7.8pt;color:#444;">' + esc(ci.raw.nameEn || '') + '</div></td>' +
        '<td class="c mono">' + esc(ci.raw.hsCode || '[缺失HS]') + '</td>' +
        '<td>' + esc(ci.raw.spec || '-') + '</td>' +
        '<td class="n">' + D.formatQty(ci.qty) + ' ' + esc(ci.unit) + '</td>' +
        '<td class="n">' + D.formatQty(ci.cartons) + ' 箱</td>' +
        '<td class="n">' + D.formatWeight(ci.lineNW) + ' / ' + D.formatWeight(ci.lineGW) + '</td>' +
        '<td class="n">' + esc(calc.currency) + ' ' + D.formatMoney(ci.lineAmount) + '</td>' +
        '</tr>';
    });

    return (
      '<div class="doc-sheet doc-cn">' +
      sampleRibbon(order) +
      draftBanner('报检资料单仅供出境检验检疫申报录单参考，正式电子底账/检验证书由海关签发。', 'INSPECTION & QUARANTINE APPLICATION DATA SHEET (DRAFT) — NOT AN OFFICIAL DOCUMENT') +
      '<div class="doc-title">出境货物报检资料单（草稿）</div>' +

      '<div class="doc-box" style="background:#fffdf5;border-color:#c69214;">' +
      '<strong>法定商检判断状态：</strong>' +
      (order.needStatutoryInspection
        ? '<span style="color:#b91c1c;font-weight:700;">☑ 需要法定检验检疫（出口监管条件含 B / 商检）</span> — 请至少在装柜前 5-7 个工作日预约属地海关查验并准备厂检单、包装性能单。'
        : '<span style="color:#166534;font-weight:700;">☐ 暂标为非法检货物（无需出口法检）</span> — 仍请按 HS 编码在海关单一窗口核对最新监管条件（如食品接触容器、木质包装、带电/危险品可能涉及商检或熏蒸）。') +
      '</div>' +

      '<table class="doc-customs-table">' +
      '<tr><td class="k">报检资料单号</td><td class="v mono">' + esc(docNo) + '</td><td class="k">电子底账数据号</td><td class="v text-muted">[由海关单一窗口系统生成]</td></tr>' +
      '<tr><td class="k">发货人（出口方）</td><td class="v">' + esc(ent.seller ? ent.seller.nameCn : '-') + '<br>税号：<span class="mono">' + esc(ent.seller && ent.seller.taxId ? ent.seller.taxId : '[未填]') + '</span></td><td class="k">生产企业（工厂）</td><td class="v">' + esc(ent.factory ? ent.factory.nameCn : '-') + (ent.factory && ent.factory.taxId ? '<br>税号：<span class="mono">' + esc(ent.factory.taxId) + '</span>' : '') + '</td></tr>' +
      '<tr><td class="k">境外收货人</td><td class="v">' + esc(ent.buyer ? ent.buyer.companyName : '-') + '</td><td class="k">输往国家（地区）</td><td class="v">' + esc(ent.buyer ? (ent.buyer.countryCn || ent.buyer.country || '-') : '-') + '</td></tr>' +
      '<tr><td class="k">启运口岸</td><td class="v">' + esc(order.portOfLoadingCn || order.portOfLoading || '-') + '</td><td class="k">到达口岸</td><td class="v">' + esc(order.portOfDischargeCn || order.portOfDischarge || '-') + '</td></tr>' +
      '<tr><td class="k">合同号 / 发票号</td><td class="v mono">' + esc(scNo) + ' / ' + esc(ciNo) + '</td><td class="k">拟出运日期</td><td class="v">' + esc(order.shipmentDate || '-') + '</td></tr>' +
      '<tr><td class="k">货物存放/查验地点</td><td colspan="3">' + esc((ent.factory && ent.factory.addressCn) || order.deliveryWarehouse || '[请填写工厂或仓库验货地址]') + '</td></tr>' +
      '<tr><td class="k">包装种类及总件数</td><td class="v">' + D.formatQty(calc.totalCartons) + ' ' + esc(order.packageTypeCn || '纸箱') + '（总毛重 ' + D.formatWeight(calc.totalGW) + ' KG，总净重 ' + D.formatWeight(calc.totalNW) + ' KG）</td><td class="k">总货值</td><td class="v"><strong>' + esc(calc.currency) + ' ' + D.formatMoney(calc.totalAmount) + '</strong></td></tr>' +
      '</table>' +

      '<table class="doc-items-table">' +
      '<thead><tr>' +
      '<th style="width:5%;">序号</th>' +
      '<th style="width:24%;">中英文品名</th>' +
      '<th style="width:12%;">HS 编码</th>' +
      '<th style="width:16%;">规格型号</th>' +
      '<th style="width:11%;">数量</th>' +
      '<th style="width:8%;">箱数</th>' +
      '<th style="width:12%;">净重/毛重(KG)</th>' +
      '<th style="width:12%;">金额</th>' +
      '</tr></thead>' +
      '<tbody>' + rows + '</tbody>' +
      '</table>' +

      '<div class="doc-box">' +
      '<div class="doc-box-title">随附报检资料清单勾选参考</div>' +
      '<div>☑ 外销合同 &nbsp;&nbsp; ☑ 商业发票 &nbsp;&nbsp; ☑ 装箱单 &nbsp;&nbsp; ☐ 厂检合格单 &nbsp;&nbsp; ☐ 出境货物运输包装性能检验结果单 &nbsp;&nbsp; ☐ 非木质包装声明 / 熏蒸证明</div>' +
      '</div>' +

      sigBlockSingleEn('申请报检单位签章 / APPLICANT:', ent.seller ? ent.seller.nameCn : '') +
      '</div>'
    );
  }

  // 15. Insurance Instruction 投保单资料（按 CIF×110% 自动算，比例可改）
  function renderINSU(order, db, calc, ent) {
    var docNo = getDocNo(order, 'INSU');
    var ciNo = getDocNo(order, 'CI');
    var scNo = getDocNo(order, 'SC');
    var goodsList = calc.items.map(function (ci) {
      return (ci.raw.nameEn || ci.raw.nameCn) + ' (' + D.formatQty(ci.qty) + ' ' + ci.unit + ', ' + D.formatQty(ci.cartons) + ' ' + esc(packaging(order).toUpperCase()) + ')';
    }).join('; ');

    return (
      '<div class="doc-sheet">' +
      sampleRibbon(order) +
      draftBanner('投保单资料仅供向保险公司申请投保使用，正式货物运输保险单由保险公司核保签发。', 'MARINE CARGO INSURANCE INSTRUCTION (DRAFT) — NOT AN OFFICIAL INSURANCE POLICY') +
      '<div class="doc-title">CARGO INSURANCE INSTRUCTION / 货物运输投保资料单</div>' +

      '<table class="doc-grid-table">' +
      '<tr>' +
      '<td style="width:52%;"><span class="lbl">ASSURED / APPLICANT (投保人/被保险人):</span><strong>' + esc(ent.seller ? (ent.seller.nameEn || ent.seller.nameCn) : '-') + '</strong><br>' + nl2br(ent.seller ? ent.seller.addressEn : '') + '</td>' +
      '<td style="width:48%;">' +
      '<div><strong>INSTRUCTION NO.:</strong> <span class="mono">' + esc(docNo) + '</span></div>' +
      '<div><strong>POLICY NO.:</strong> <span class="text-muted">[To be issued by Insurer]</span></div>' +
      '<div><strong>INVOICE NO.:</strong> <span class="mono">' + esc(ciNo) + '</span></div>' +
      '<div><strong>CONTRACT NO.:</strong> <span class="mono">' + esc(scNo) + '</span></div>' +
      '<div><strong>DATE:</strong> ' + esc(fmtDateEn(order.orderDate)) + '</div>' +
      '</td>' +
      '</tr>' +
      '<tr>' +
      '<td><span class="lbl">BENEFICIARY / CLAIM PAYABLE TO (赔款偿付人):</span>' + esc(ent.buyer ? ent.buyer.companyName : 'TO ORDER') + '</td>' +
      '<td><span class="lbl">CLAIM PAYABLE AT (赔付地点):</span>' + esc(order.portOfDischarge || order.finalDestination || 'DESTINATION') + ' IN ' + esc(calc.currency) + '</td>' +
      '</tr>' +
      '<tr>' +
      '<td><strong>CONVEYANCE / VESSEL:</strong> ' + esc(order.vesselVoyage || '[TBD]') + ' (' + esc(getTransportInfo(order).en) + ')<br><strong>B/L NO.:</strong> ' + esc(order.blNo || '[TBD]') + '</td>' +
      '<td><strong>FROM:</strong> ' + esc(order.portOfLoading || '-') + '<br><strong>TO:</strong> ' + esc(order.portOfDischarge || '-') + (order.finalDestination ? ' / ' + esc(order.finalDestination) : '') + '<br><strong>SAILING DATE (ETD):</strong> ' + esc(fmtDateEn(order.shipmentDate)) + '</td>' +
      '</tr>' +
      '</table>' +

      '<table class="doc-items-table">' +
      '<thead><tr>' +
      '<th style="width:22%;">MARKS &amp; NOS.</th>' +
      '<th style="width:44%;">DESCRIPTION OF GOODS &amp; PACKING</th>' +
      '<th style="width:17%;">INVOICE VALUE (' + esc(order.incoterm) + ')</th>' +
      '<th style="width:17%;">INSURED AMOUNT (' + calc.insuranceRatePct + '%)</th>' +
      '</tr></thead>' +
      '<tbody><tr>' +
      '<td>' + nl2br(order.shippingMarks || 'N/M') + '</td>' +
      '<td>' + esc(goodsList || '-') + '<div style="margin-top:6px;">Total: <strong>' + D.formatQty(calc.totalCartons) + ' ' + esc(packaging(order).toUpperCase()) + '</strong> | G.W. ' + D.formatWeight(calc.totalGW) + ' KGS | N.W. ' + D.formatWeight(calc.totalNW) + ' KGS | ' + D.formatCBM(calc.totalCBM) + ' CBM</div></td>' +
      '<td class="n">' + esc(calc.currency) + ' ' + D.formatMoney(calc.totalAmount) + '</td>' +
      '<td class="n"><strong style="font-size:10pt;">' + esc(calc.currency) + ' ' + D.formatMoney(calc.insuredAmount) + '</strong><div style="font-size:7.6pt;color:#444;">= ' + D.formatMoney(calc.totalAmount) + ' × ' + calc.insuranceRatePct + '%</div></td>' +
      '</tr></tbody>' +
      '</table>' +

      '<div class="doc-say-total">AMOUNT INSURED IN WORDS: ' + esc(calc.insuredAmountWords) + '</div>' +

      '<div class="doc-box">' +
      '<div class="doc-box-title">COVERAGE / CONDITIONS (投保险别与条件)</div>' +
      '<div><strong>Risks Covered:</strong> ' + esc(order.insuranceRisks || 'All Risks & War Risks (一切险加战争险)') + ' — Warehouse to Warehouse Clause per CIC / ICC (A).</div>' +
      '<div><strong>Note:</strong> Insurance Policy date must not be later than the On-Board B/L date. Please issue 2 Originals + 2 Copies.</div>' +
      '</div>' +

      sigBlockSingleEn('APPLICANT SIGNATURE & SEAL:', ent.seller ? (ent.seller.nameEn || ent.seller.nameCn) : '') +
      '</div>'
    );
  }

  /* ========================================================================
     16–21: 财务类
     ======================================================================== */

  // 16. Payment Request / Debit Note 付款通知（英文）
  function renderPR(order, db, calc, ent) {
    var docNo = getDocNo(order, 'PR');
    var piNo = getDocNo(order, 'PI');
    var ciNo = getDocNo(order, 'CI');
    var purpose = (order.docOptions && order.docOptions.prPurpose) || 'balance';

    var payableAmt = calc.balanceAmount;
    var purposeLabel = 'Balance Payment (' + D.round2(100 - calc.depositPercent) + '% of Order Total)';
    if (purpose === 'deposit') {
      payableAmt = calc.depositAmount;
      purposeLabel = 'Advance Deposit Payment (' + calc.depositPercent + '% of Order Total)';
    } else if (purpose === 'unpaid') {
      payableAmt = Math.max(0, calc.unpaidAmount);
      purposeLabel = 'Remaining Outstanding Balance (Order Total less Received Amount)';
    } else if (purpose === 'full') {
      payableAmt = calc.totalAmount;
      purposeLabel = 'Full Invoice Payment (100% of Order Total)';
    }
    var payableWords = D.amountToEnglishWords(payableAmt, calc.currency);

    return (
      '<div class="doc-sheet">' +
      sampleRibbon(order) +
      sellerLetterheadEn(ent.seller) +
      '<div class="doc-title">PAYMENT REQUEST / DEBIT NOTE</div>' +

      '<table class="doc-grid-table">' +
      '<tr>' +
      '<td style="width:54%;"><span class="lbl">TO (BUYER / PAYER):</span>' + nl2br(ent.buyerBlock || '[Buyer not selected]') + '</td>' +
      '<td style="width:46%;">' +
      '<div><strong>DEBIT NOTE NO.:</strong> <span class="mono">' + esc(docNo) + '</span></div>' +
      '<div><strong>DATE:</strong> ' + esc(fmtDateEn(order.orderDate)) + '</div>' +
      '<div><strong>ORDER / PI REF.:</strong> <span class="mono">' + esc(order.orderNo) + ' / ' + esc(piNo) + '</span></div>' +
      '<div><strong>INVOICE REF.:</strong> <span class="mono">' + esc(ciNo) + '</span></div>' +
      '<div><strong>CURRENCY:</strong> ' + esc(calc.currency) + '</div>' +
      '</td>' +
      '</tr>' +
      '</table>' +

      '<table class="doc-items-table">' +
      '<thead><tr>' +
      '<th style="width:10%;">ITEM</th>' +
      '<th style="width:66%;">DESCRIPTION / PAYMENT PURPOSE</th>' +
      '<th style="width:24%;">AMOUNT (' + esc(calc.currency) + ')</th>' +
      '</tr></thead>' +
      '<tbody>' +
      '<tr><td class="c">1</td><td><strong>' + esc(purposeLabel) + '</strong><br>Ref. Order No. ' + esc(order.orderNo) + ' (' + esc(getIncotermFull(order)) + ', ' + esc(calc.unitSummary) + ', ' + D.formatQty(calc.totalCartons) + ' ' + esc(packaging(order).toUpperCase()) + ')<br>Total Contract / Invoice Value: ' + esc(calc.currency) + ' ' + D.formatMoney(calc.totalAmount) + ' &nbsp;|&nbsp; Amount Received to Date: ' + esc(calc.currency) + ' ' + D.formatMoney(calc.paidAmount) + '</td><td class="n"><strong style="font-size:10.5pt;">' + esc(calc.currency) + ' ' + D.formatMoney(payableAmt) + '</strong></td></tr>' +
      '<tr class="doc-total-row"><td colspan="2" class="text-right">TOTAL AMOUNT PAYABLE NOW:</td><td class="n">' + esc(calc.currency) + ' ' + D.formatMoney(payableAmt) + '</td></tr>' +
      '</tbody>' +
      '</table>' +

      '<div class="doc-say-total">' + esc(payableWords) + '</div>' +

      bankBoxEn(ent.seller) +

      '<div class="doc-box">' +
      '<div class="doc-box-title">REMITTANCE INSTRUCTIONS</div>' +
      '<div>1. Payment Terms Agreed: ' + esc(getPaymentSummaryEn(order, calc)) + '</div>' +
      '<div>2. Please indicate Reference No. <strong>' + esc(order.orderNo) + '</strong> on your T/T remittance slip and email us a copy of the bank transfer receipt immediately after payment for prompt processing.</div>' +
      '<div>3. All overseas intermediary and remitting bank charges are to be borne by the Payer (OUR).</div>' +
      '</div>' +

      sigBlockSingleEn('ISSUED BY SELLER:', ent.seller ? (ent.seller.nameEn || ent.seller.nameCn) : '') +
      '</div>'
    );
  }

  // 17. Statement of Account 对账单（英文，按客户汇总该客户全部订单及已收/未收）
  function renderSOA(order, db, calc, ent) {
    var docNo = getDocNo(order, 'SOA');
    var buyerOrders = (db.orders || []).filter(function (o) {
      return order.buyerId ? (o.buyerId === order.buyerId) : (o.id === order.id);
    });
    if (buyerOrders.length === 0) buyerOrders = [order];

    var totalsByCurrency = {};
    var rows = '';
    buyerOrders.forEach(function (o, idx) {
      var c = D.calcOrder(o);
      var cur = c.currency;
      if (!totalsByCurrency[cur]) {
        totalsByCurrency[cur] = { total: 0, paid: 0, unpaid: 0 };
      }
      totalsByCurrency[cur].total = D.round2(totalsByCurrency[cur].total + c.totalAmount);
      totalsByCurrency[cur].paid = D.round2(totalsByCurrency[cur].paid + c.paidAmount);
      totalsByCurrency[cur].unpaid = D.round2(totalsByCurrency[cur].unpaid + c.unpaidAmount);

      var statusEnMap = {
        '询价': 'Inquiry', '已报价': 'Quoted', 'PI': 'PI Issued', '合同': 'Contracted',
        '生产中': 'In Production', '已订舱': 'Booked', '已报关': 'Customs Cleared',
        '已出运': 'Shipped', '已交单': 'Docs Presented', '已收款': 'Paid',
        '佣金已结': 'Settled', '完成': 'Completed'
      };
      rows +=
        '<tr>' +
        '<td class="c">' + (idx + 1) + '</td>' +
        '<td class="mono"><strong>' + esc(o.orderNo) + '</strong></td>' +
        '<td class="c">' + esc(o.orderDate || '-') + '</td>' +
        '<td class="mono">' + esc(getDocNo(o, 'CI')) + '</td>' +
        '<td class="c">' + esc(o.incoterm || '-') + '</td>' +
        '<td class="c">' + esc(cur) + '</td>' +
        '<td class="n">' + D.formatMoney(c.totalAmount) + '</td>' +
        '<td class="n">' + D.formatMoney(c.paidAmount) + '</td>' +
        '<td class="n"><strong>' + D.formatMoney(c.unpaidAmount) + '</strong></td>' +
        '<td class="c">' + esc(statusEnMap[o.status] || 'Active') + '</td>' +
        '</tr>';
    });

    Object.keys(totalsByCurrency).forEach(function (cur) {
      var t = totalsByCurrency[cur];
      rows +=
        '<tr class="doc-total-row">' +
        '<td colspan="5" class="text-right">TOTAL SUMMARY (' + esc(cur) + '):</td>' +
        '<td class="c">' + esc(cur) + '</td>' +
        '<td class="n">' + D.formatMoney(t.total) + '</td>' +
        '<td class="n">' + D.formatMoney(t.paid) + '</td>' +
        '<td class="n">' + D.formatMoney(t.unpaid) + '</td>' +
        '<td></td>' +
        '</tr>';
    });

    return (
      '<div class="doc-sheet">' +
      sampleRibbon(order) +
      sellerLetterheadEn(ent.seller) +
      '<div class="doc-title">STATEMENT OF ACCOUNT</div>' +

      '<table class="doc-grid-table">' +
      '<tr>' +
      '<td style="width:55%;"><span class="lbl">ACCOUNT HOLDER (CUSTOMER):</span>' + nl2br(ent.buyerBlock || '[Buyer not selected]') + '</td>' +
      '<td style="width:45%;">' +
      '<div><strong>STATEMENT NO.:</strong> <span class="mono">' + esc(docNo) + '</span></div>' +
      '<div><strong>STATEMENT DATE:</strong> ' + esc(fmtDateEn(D.todayStr())) + '</div>' +
      '<div><strong>TOTAL ORDERS INCLUDED:</strong> ' + buyerOrders.length + '</div>' +
      '</td>' +
      '</tr>' +
      '</table>' +

      '<table class="doc-items-table">' +
      '<thead><tr>' +
      '<th style="width:4%;">NO.</th>' +
      '<th style="width:16%;">ORDER NO.</th>' +
      '<th style="width:10%;">DATE</th>' +
      '<th style="width:16%;">INVOICE REF.</th>' +
      '<th style="width:7%;">TERM</th>' +
      '<th style="width:6%;">CUR.</th>' +
      '<th style="width:11%;">ORDER TOTAL</th>' +
      '<th style="width:11%;">RECEIVED</th>' +
      '<th style="width:11%;">BALANCE DUE</th>' +
      '<th style="width:8%;">STATUS</th>' +
      '</tr></thead>' +
      '<tbody>' + rows + '</tbody>' +
      '</table>' +

      bankBoxEn(ent.seller) +

      '<div class="doc-box">' +
      '<div class="doc-box-title">RECONCILIATION NOTE</div>' +
      '<div>Please review the above Statement of Account and kindly confirm within 7 working days. If any remittance has already been effected and is not yet reflected above, please send us the bank transfer copy for reconciliation.</div>' +
      '</div>' +

      sigBlockSingleEn('PREPARED BY ACCOUNTS DEPARTMENT:', ent.seller ? (ent.seller.nameEn || ent.seller.nameCn) : '') +
      '</div>'
    );
  }

  // 18. 佣金结算单（中文，内部机密 —— 唯一允许出现佣金信息的单据！）
  function renderCOMM(order, db, calc, ent) {
    var docNo = getDocNo(order, 'COMM');
    var formulaText = order.commissionType === 'percent'
      ? ((order.commissionBase==='goods'?'按货值小计（折扣前）':'按订单总金额')+' × ' + D.num(order.commissionValue) + '% 计算')
      : ('固定金额：' + calc.currency + ' ' + D.formatMoney(D.num(order.commissionValue)));

    return (
      '<div class="doc-sheet doc-cn">' +
      sampleRibbon(order) +
      '<div class="doc-banner-internal">【内部机密财务单据 — 严禁发送给买方/境外客户或夹入清关单据】</div>' +
      '<div class="doc-title">外贸订单佣金结算单（内部专用）</div>' +

      '<table class="doc-customs-table">' +
      '<tr><td class="k">佣金结算单号</td><td class="v mono">' + esc(docNo) + '</td><td class="k">制单日期</td><td class="v">' + esc(fmtDateCn(order.orderDate)) + '</td></tr>' +
      '<tr><td class="k">关联订单号</td><td class="v mono"><strong>' + esc(order.orderNo) + '</strong></td><td class="k">订单当前状态</td><td class="v">' + esc(order.status) + '</td></tr>' +
      '<tr><td class="k">卖方 / 出口公司</td><td class="v">' + esc(ent.seller ? ent.seller.nameCn : '-') + '</td><td class="k">代理外贸公司</td><td class="v">' + esc(ent.agent ? ent.agent.nameCn : '无/自营') + '</td></tr>' +
      '<tr><td class="k">生产工厂</td><td class="v">' + esc(ent.factory ? ent.factory.nameCn : '-') + '</td><td class="k">客户名称（仅内部核对）</td><td class="v">' + esc(ent.buyer ? ent.buyer.companyName : '-') + '</td></tr>' +
      '</table>' +

      '<table class="doc-items-table">' +
      '<thead><tr>' +
      '<th style="width:24%;">核算项目</th>' +
      '<th style="width:36%;">计算口径 / 明细</th>' +
      '<th style="width:20%;">外币金额 (' + esc(calc.currency) + ')</th>' +
      '<th style="width:20%;">折合人民币 (汇率 ' + calc.exchangeRate + ')</th>' +
      '</tr></thead>' +
      '<tbody>' +
      '<tr><td>订单总金额</td><td>成交方式：' + esc(getIncotermFull(order)) + '（货值小计 ' + D.formatMoney(calc.subtotal) + '）</td><td class="n">' + esc(calc.currency) + ' ' + D.formatMoney(calc.totalAmount) + '</td><td class="n">¥ ' + D.formatMoney(calc.cnyAmount) + '</td></tr>' +
      '<tr><td>已收买方货款</td><td>用于核对是否达到佣金放款条件</td><td class="n">' + esc(calc.currency) + ' ' + D.formatMoney(calc.paidAmount) + '</td><td class="n">¥ ' + D.formatMoney(D.round2(calc.paidAmount * calc.exchangeRate)) + '</td></tr>' +
      '<tr class="doc-total-row"><td>应付佣金金额</td><td>' + esc(formulaText) + '</td><td class="n" style="color:#991b1b;font-size:10pt;">' + esc(calc.currency) + ' ' + D.formatMoney(calc.commissionAmount) + '</td><td class="n" style="color:#991b1b;font-size:10pt;">¥ ' + D.formatMoney(calc.commissionCny) + '</td></tr>' +
      '</tbody>' +
      '</table>' +

      '<div class="doc-say-total">应付佣金人民币大写：' + esc(D.amountToChineseRMB(calc.commissionCny)) + '（外币：' + esc(calc.currency) + ' ' + D.formatMoney(calc.commissionAmount) + '）</div>' +

      '<table class="doc-customs-table">' +
      '<tr><td class="k">佣金支付方</td><td class="v"><strong>' + esc(order.commissionPayer || '工厂') + '</strong></td><td class="k">当前结算状态</td><td class="v"><strong>' + esc(order.commissionStatus || '未结算') + '</strong></td></tr>' +
      '<tr><td class="k">收佣方 / 业务员</td><td class="v">' + esc(order.commissionRecipient || '[请填写收佣方或业务员]') + '</td><td class="k">收款账户信息</td><td class="v">[财务审批后核对收款账号]</td></tr>' +
      '<tr><td class="k">内部备注说明</td><td colspan="3">' + nl2br(order.commissionNotes || '无') + '</td></tr>' +
      '</table>' +

      '<div class="doc-note-red"><strong>保密提示：</strong>本单据仅限公司内部财务与管理层审批归档使用，严禁通过邮件、微信或纸质随单发给国外买方。</div>' +

      '<div class="sig-grid sig-4">' +
      '<div class="sig-block"><div class="sig-block-title">制单 / 业务员：</div><div class="sig-line"></div><div class="sig-meta"><span>签字</span><span>日期</span></div></div>' +
      '<div class="sig-block"><div class="sig-block-title">财务复核：</div><div class="sig-line"></div><div class="sig-meta"><span>签字</span><span>日期</span></div></div>' +
      '<div class="sig-block"><div class="sig-block-title">负责人审批：</div><div class="sig-line"></div><div class="sig-meta"><span>签字</span><span>日期</span></div></div>' +
      '<div class="sig-block"><div class="sig-block-title">收佣方签收：</div><div class="sig-line"></div><div class="sig-meta"><span>签字</span><span>日期</span></div></div>' +
      '</div>' +
      '<div style="margin-top:8px;"><span class="seal-placeholder">[Company Seal / 公司盖章]</span></div>' +
      '</div>'
    );
  }

  // 19. 国内采购单（中文，给工厂）
  function renderPO(order, db, calc, ent) {
    var docNo = getDocNo(order, 'PO');
    var buyerComp = ent.seller || ent.agent;
    var rows = '';
    calc.items.forEach(function (ci, idx) {
      rows +=
        '<tr>' +
        '<td class="c">' + (idx + 1) + '</td>' +
        '<td><strong>' + esc(ci.raw.nameCn || ci.raw.nameEn || '-') + '</strong>' +
        (ci.raw.nameEn ? '<div style="font-size:7.6pt;color:#444;">' + esc(ci.raw.nameEn) + '</div>' : '') + '</td>' +
        '<td>' + esc(ci.raw.spec || '-') + '</td>' +
        '<td class="n">' + D.formatQty(ci.qty) + '</td>' +
        '<td class="c">' + esc(ci.unit) + '</td>' +
        '<td class="n">' + D.formatQty(ci.cartons) + ' 箱</td>' +
        '<td class="c">' + ci.cartonL + '×' + ci.cartonW + '×' + ci.cartonH + '</td>' +
        '<td class="n">¥ ' + D.formatMoney(ci.purchasePriceCny) + '</td>' +
        '<td class="n">¥ ' + D.formatMoney(ci.linePurchaseCny) + '</td>' +
        '</tr>';
    });
    rows +=
      '<tr class="doc-total-row">' +
      '<td colspan="3" class="text-right">合计：</td>' +
      '<td class="n">' + D.formatQty(calc.totalQty) + '</td>' +
      '<td></td>' +
      '<td class="n">' + D.formatQty(calc.totalCartons) + ' 箱</td>' +
      '<td class="c">' + D.formatCBM(calc.totalCBM) + ' CBM</td>' +
      '<td></td>' +
      '<td class="n">¥ ' + D.formatMoney(calc.purchaseTotalCny) + '</td>' +
      '</tr>';

    return (
      '<div class="doc-sheet doc-cn">' +
      sampleRibbon(order) +
      sellerLetterheadCn(buyerComp) +
      '<div class="doc-title">国内货物采购订单（外贸工厂采购单）</div>' +

      '<table class="doc-customs-table">' +
      '<tr><td class="k">采购单号</td><td class="v mono"><strong>' + esc(docNo) + '</strong></td><td class="k">关联外销订单号</td><td class="v mono">' + esc(order.orderNo) + '</td></tr>' +
      '<tr><td class="k">采购方（需方）</td><td class="v"><strong>' + esc(buyerComp ? buyerComp.nameCn : '-') + '</strong><br>联系人：' + esc(buyerComp ? ((buyerComp.contact || '') + ' ' + (buyerComp.tel || '')) : '-') + '</td><td class="k">供应商（工厂）</td><td class="v"><strong>' + esc(ent.factory ? ent.factory.nameCn : '[未选择工厂]') + '</strong><br>联系人：' + esc(ent.factory ? ((ent.factory.contact || '') + ' ' + (ent.factory.tel || '')) : '-') + '</td></tr>' +
      '<tr><td class="k">下单日期</td><td class="v">' + esc(fmtDateCn(order.orderDate)) + '</td><td class="k">要求交货日期</td><td class="v"><strong style="color:#991b1b;">' + esc(fmtDateCn(order.deliveryDate)) + '</strong>（最迟船期 ' + esc(order.shipmentDate || '-') + '）</td></tr>' +
      '<tr><td class="k">含税/开票标注</td><td class="v"><strong>' + esc(order.poTaxIncluded || '含税（13%增值税专用发票）') + '</strong></td><td class="k">交货/送仓地点</td><td class="v">' + esc(order.deliveryWarehouse || '按需方书面进仓通知送达指定仓库') + '</td></tr>' +
      '</table>' +

      '<table class="doc-items-table">' +
      '<thead><tr>' +
      '<th style="width:4%;">序号</th>' +
      '<th style="width:24%;">品名</th>' +
      '<th style="width:17%;">规格型号</th>' +
      '<th style="width:8%;">数量</th>' +
      '<th style="width:6%;">单位</th>' +
      '<th style="width:8%;">箱数</th>' +
      '<th style="width:11%;">箱规(cm)</th>' +
      '<th style="width:10%;">采购单价(RMB)</th>' +
      '<th style="width:12%;">小计金额(RMB)</th>' +
      '</tr></thead>' +
      '<tbody>' + rows + '</tbody>' +
      '</table>' +

      '<div class="doc-say-total">采购总金额（人民币）：¥ ' + D.formatMoney(calc.purchaseTotalCny) + ' &nbsp;|&nbsp; 大写：' + esc(calc.purchaseTotalCnyWords) + '</div>' +

      '<div class="doc-box">' +
      '<div class="doc-box-title">采购条款、包装及付款要求</div>' +
      '<div><strong>1. 税票要求：</strong>' + esc(order.poTaxIncluded || '含税（13%增值税专用发票）') + '。若开具增值税专用发票，品名、数量、单位须严格与出口报关单保持一致，以便办理出口退税。</div>' +
      '<div><strong>2. 付款条件：</strong>' + esc(order.poPaymentTerms || '按双方约定执行') + '</div>' +
      '<div><strong>3. 包装与重量：</strong>按出口标准' + esc(order.packageTypeCn || '纸箱') + '包装，总箱数 ' + D.formatQty(calc.totalCartons) + ' 箱，总净重 ' + D.formatWeight(calc.totalNW) + ' KG，总毛重 ' + D.formatWeight(calc.totalGW) + ' KG，总体积 ' + D.formatCBM(calc.totalCBM) + ' CBM。</div>' +
      '<div><strong>4. 外箱唛头：</strong>' + esc((order.shippingMarks || 'N/M').replace(/\r?\n/g, ' / ')) + '</div>' +
      '<div><strong>5. 质量与交期：</strong>供方须严格按确认样及出口标准生产；出货前须提前 3 天通知需方验货；逾期交货导致甩柜、空运费或客户索赔由违约方承担。</div>' +
      '</div>' +

      '<div class="sig-grid">' +
      '<div class="sig-block"><div class="sig-block-title">采购方（需方）签章：</div><div class="sig-company">' + esc(buyerComp ? buyerComp.nameCn : '') + '</div><div class="sig-line"></div><div class="sig-meta"><span>授权代表</span><span>日期：____年__月__日</span></div><div class="seal-placeholder">[Company Seal / 公司盖章]</div></div>' +
      '<div class="sig-block"><div class="sig-block-title">供应商（工厂）确认回签：</div><div class="sig-company">' + esc(ent.factory ? ent.factory.nameCn : '') + '</div><div class="sig-line"></div><div class="sig-meta"><span>授权代表</span><span>日期：____年__月__日</span></div><div class="seal-placeholder">[Company Seal / 公司盖章]</div></div>' +
      '</div>' +
      '</div>'
    );
  }

  // 20. 增值税发票开票资料单（中文，标注资料单/非发票本身）
  function renderVAT(order, db, calc, ent) {
    var docNo = getDocNo(order, 'VAT');
    var poNo = getDocNo(order, 'PO');
    var buyerComp = ent.seller || ent.agent;
    var taxRate = D.num(order.poTaxRate);
    if (taxRate <= 0) taxRate = 13;
    var rateDecimal = taxRate / 100;

    var totalExcl = 0;
    var totalTax = 0;
    var totalIncl = 0;
    var rows = '';
    calc.items.forEach(function (ci, idx) {
      var inclAmt = ci.linePurchaseCny;
      var exclAmt = D.round2(inclAmt / (1 + rateDecimal));
      var taxAmt = D.round2(inclAmt - exclAmt);
      var exclUnit = ci.qty > 0 ? D.round4(exclAmt / ci.qty) : 0;
      totalExcl = D.round2(totalExcl + exclAmt);
      totalTax = D.round2(totalTax + taxAmt);
      totalIncl = D.round2(totalIncl + inclAmt);
      rows +=
        '<tr>' +
        '<td class="c">' + (idx + 1) + '</td>' +
        '<td>' + esc(ci.raw.nameCn || ci.raw.nameEn || '-') + '</td>' +
        '<td>' + esc(ci.raw.spec || '-') + '</td>' +
        '<td class="c">' + esc(ci.unit) + '</td>' +
        '<td class="n">' + D.formatQty(ci.qty) + '</td>' +
        '<td class="n">' + exclUnit.toFixed(4) + '</td>' +
        '<td class="n">' + D.formatMoney(exclAmt) + '</td>' +
        '<td class="c">' + taxRate + '%</td>' +
        '<td class="n">' + D.formatMoney(taxAmt) + '</td>' +
        '<td class="n">' + D.formatMoney(inclAmt) + '</td>' +
        '</tr>';
    });
    rows +=
      '<tr class="doc-total-row">' +
      '<td colspan="6" class="text-right">合计：</td>' +
      '<td class="n">¥ ' + D.formatMoney(totalExcl) + '</td>' +
      '<td class="c">' + taxRate + '%</td>' +
      '<td class="n">¥ ' + D.formatMoney(totalTax) + '</td>' +
      '<td class="n">¥ ' + D.formatMoney(totalIncl) + '</td>' +
      '</tr>';

    return (
      '<div class="doc-sheet doc-cn">' +
      sampleRibbon(order) +
      draftBanner('本单仅为增值税发票开票资料核对单，非增值税发票本身！正式发票须由开票方通过国家税务总局电子发票服务平台/税控系统开具，本系统不造假发票号。', 'VAT INVOICE BILLING DATA SHEET (DRAFT) — NOT AN OFFICIAL TAX INVOICE') +
      '<div class="doc-title">增值税发票开票资料单（核对底稿）</div>' +

      '<table class="doc-customs-table">' +
      '<tr><td class="k">开票资料单号</td><td class="v mono">' + esc(docNo) + '</td><td class="k">正式发票号码</td><td class="v text-muted">[由税务系统开具后自动生成，本单非发票]</td></tr>' +
      '<tr><td class="k">关联订单/采购单</td><td class="v mono">' + esc(order.orderNo) + ' / ' + esc(poNo) + '</td><td class="k">要求票种与税率</td><td class="v"><strong>' + esc(order.poTaxIncluded || ('增值税专用发票 ' + taxRate + '%')) + '</strong></td></tr>' +
      '<tr>' +
      '<td class="k">购买方信息<br>（收票/出口方）</td>' +
      '<td class="v">' +
      '<div><strong>名称：</strong>' + esc(buyerComp ? buyerComp.nameCn : '[未设置]') + '</div>' +
      '<div><strong>纳税人识别号：</strong><span class="mono">' + esc(buyerComp && buyerComp.taxId ? buyerComp.taxId : '[未填写税号]') + '</span></div>' +
      '<div><strong>地址电话：</strong>' + esc(buyerComp ? ((buyerComp.addressCn || '') + ' ' + (buyerComp.tel || '')) : '-') + '</div>' +
      '<div><strong>开户行及账号：</strong>' + esc(buyerComp ? ((buyerComp.cnBankName || buyerComp.bankName || '') + ' ' + (buyerComp.cnBankAccount || buyerComp.bankAccount || '')) : '-') + '</div>' +
      '</td>' +
      '<td class="k">销售方信息<br>（开票/工厂方）</td>' +
      '<td class="v">' +
      '<div><strong>名称：</strong>' + esc(ent.factory ? ent.factory.nameCn : '[未选择工厂]') + '</div>' +
      '<div><strong>纳税人识别号：</strong><span class="mono">' + esc(ent.factory && ent.factory.taxId ? ent.factory.taxId : '[未填写税号]') + '</span></div>' +
      '<div><strong>地址电话：</strong>' + esc(ent.factory ? ((ent.factory.addressCn || '') + ' ' + (ent.factory.tel || '')) : '-') + '</div>' +
      '<div><strong>开户行及账号：</strong>' + esc(ent.factory ? ((ent.factory.cnBankName || '') + ' ' + (ent.factory.cnBankAccount || '')) : '-') + '</div>' +
      '</td>' +
      '</tr>' +
      '</table>' +

      '<table class="doc-items-table">' +
      '<thead><tr>' +
      '<th style="width:4%;">序号</th>' +
      '<th style="width:20%;">货物或应税劳务名称</th>' +
      '<th style="width:14%;">规格型号</th>' +
      '<th style="width:6%;">单位</th>' +
      '<th style="width:8%;">数量</th>' +
      '<th style="width:10%;">不含税单价</th>' +
      '<th style="width:11%;">不含税金额</th>' +
      '<th style="width:6%;">税率</th>' +
      '<th style="width:10%;">税额</th>' +
      '<th style="width:11%;">价税合计</th>' +
      '</tr></thead>' +
      '<tbody>' + rows + '</tbody>' +
      '</table>' +

      '<div class="doc-say-total">价税合计（大写）：' + esc(D.amountToChineseRMB(totalIncl)) + ' &nbsp;|&nbsp; （小写）：¥ ' + D.formatMoney(totalIncl) + '</div>' +

      '<div class="doc-note-red"><strong>出口退税开票红线提醒：</strong>请开票方务必核对货物名称、计量单位、数量与出口报关单完全一致；税收分类编码选择准确；开票前若单价为 0 请先在订单明细中补充工厂采购单价（人民币）。</div>' +

      '<div class="sig-grid">' +
      '<div class="sig-block"><div class="sig-block-title">购方财务核对：</div><div class="sig-line"></div><div class="sig-meta"><span>签字</span><span>日期：____年__月__日</span></div></div>' +
      '<div class="sig-block"><div class="sig-block-title">销方开票确认：</div><div class="sig-line"></div><div class="sig-meta"><span>开票人</span><span>日期：____年__月__日</span></div><div class="seal-placeholder">[Company Seal / 公司盖章]</div></div>' +
      '</div>' +
      '</div>'
    );
  }

  // 21. 出口退税资料清单（中文，逐项勾选状态持久化保存）
  function renderTAX(order, db, calc, ent) {
    var docNo = getDocNo(order, 'TAX');
    var list = (order.checklists && Array.isArray(order.checklists.taxRefund))
      ? order.checklists.taxRefund
      : D.getDefaultTaxRefundChecklist();

    var readyCount = list.filter(function (x) { return x.status === '已备齐'; }).length;
    var rows = '';
    list.forEach(function (item, idx) {
      var st = item.status || '待补';
      rows +=
        '<tr>' +
        '<td class="c">' + (idx + 1) + '</td>' +
        '<td><strong>' + esc(item.name) + '</strong>' + (item.required ? ' <span style="color:#b91c1c;font-size:7.5pt;">[必备]</span>' : ' <span style="color:#666;font-size:7.5pt;">[按需]</span>') + '</td>' +
        '<td class="c">' +
        '<select class="doc-inline-select screen-only-input js-tax-field" data-idx="' + idx + '" data-field="status">' +
        '<option value="已备齐"' + (st === '已备齐' ? ' selected' : '') + '>☑ 已备齐</option>' +
        '<option value="待补"' + (st === '待补' ? ' selected' : '') + '>☐ 待补</option>' +
        '<option value="不适用"' + (st === '不适用' ? ' selected' : '') + '>— 不适用</option>' +
        '</select>' +
        '<span class="print-only-val">' + (st === '已备齐' ? '☑ 已备齐' : (st === '待补' ? '☐ 待补' : '— 不适用')) + '</span>' +
        '</td>' +
        '<td>' +
        '<input type="text" class="doc-inline-input screen-only-input js-tax-field" data-idx="' + idx + '" data-field="refNo" value="' + esc(item.refNo || '') + '" placeholder="填单据号/发票号">' +
        '<span class="print-only-val mono">' + esc(item.refNo || '-') + '</span>' +
        '</td>' +
        '<td>' +
        '<input type="text" class="doc-inline-input screen-only-input js-tax-field" data-idx="' + idx + '" data-field="note" value="' + esc(item.note || '') + '">' +
        '<span class="print-only-val">' + esc(item.note || '') + '</span>' +
        '</td>' +
        '</tr>';
    });

    return (
      '<div class="doc-sheet doc-cn">' +
      sampleRibbon(order) +
      '<div class="doc-title">出口退税资料清单与单证备案表</div>' +

      '<table class="doc-customs-table">' +
      '<tr><td class="k">清单编号</td><td class="v mono">' + esc(docNo) + '</td><td class="k">关联订单号</td><td class="v mono"><strong>' + esc(order.orderNo) + '</strong></td></tr>' +
      '<tr><td class="k">出口申报企业</td><td class="v">' + esc(ent.seller ? ent.seller.nameCn : '-') + '</td><td class="k">代理公司（如有）</td><td class="v">' + esc(ent.agent ? ent.agent.nameCn : '无/自营') + '</td></tr>' +
      '<tr><td class="k">出口成交金额</td><td class="v">' + esc(calc.currency) + ' ' + D.formatMoney(calc.totalAmount) + '（参考 ¥' + D.formatMoney(calc.cnyAmount) + '）</td><td class="k">国内采购含税额</td><td class="v">¥ ' + D.formatMoney(calc.purchaseTotalCny) + '</td></tr>' +
      '<tr><td class="k">出运船名/提单号</td><td class="v">' + esc(order.vesselVoyage || '-') + ' / ' + esc(order.blNo || '[待补]') + '</td><td class="k">资料齐备进度</td><td class="v"><strong>已备齐 ' + readyCount + ' / ' + list.length + ' 项</strong></td></tr>' +
      '</table>' +

      '<table class="doc-items-table">' +
      '<thead><tr>' +
      '<th style="width:5%;">序号</th>' +
      '<th style="width:35%;">退税及备案单证名称</th>' +
      '<th style="width:13%;">齐备状态</th>' +
      '<th style="width:20%;">对应单据号/编号</th>' +
      '<th style="width:27%;">核对要点 / 备注</th>' +
      '</tr></thead>' +
      '<tbody>' + rows + '</tbody>' +
      '</table>' +

      '<div class="doc-box">' +
      '<div class="doc-box-title">税务备案留存提醒（国家税务总局公告要求）</div>' +
      '<div>1. 出口企业应在申报出口退（免）税后 15 日内，将购销合同、运输单据、委托报关协议、物流签收记录等备案单证按申报批次装订或电子归档，<strong>保存期不少于 5 年</strong>。</div>' +
      '<div>2. 务必核对「报关单 + 增值税专票 + 商业发票 + 收汇凭证」四单在品名、数量、金额、出口日期上的逻辑一致性。</div>' +
      '</div>' +

      '<div class="sig-grid">' +
      '<div class="sig-block"><div class="sig-block-title">单证整理人：</div><div class="sig-line"></div><div class="sig-meta"><span>签字</span><span>日期：____年__月__日</span></div></div>' +
      '<div class="sig-block"><div class="sig-block-title">退税财务复核：</div><div class="sig-line"></div><div class="sig-meta"><span>签字</span><span>日期：____年__月__日</span></div><div class="seal-placeholder">[Company Seal / 公司盖章]</div></div>' +
      '</div>' +
      '</div>'
    );
  }

  /* ========================================================================
     22–24: 交单与核对类
     ======================================================================== */

  // 22. 单据清单 Document Checklist（按付款方式自动列出应交单据及份数）
  function renderCHK(order, db, calc, ent) {
    var docNo = getDocNo(order, 'CHK');
    var list = (order.checklists && Array.isArray(order.checklists.docChecklist))
      ? order.checklists.docChecklist
      : D.getDefaultDocChecklist(order.paymentMethod, order.incoterm);

    var checkedCount = list.filter(function (x) { return !!x.checked; }).length;
    var rows = '';
    list.forEach(function (item, idx) {
      rows +=
        '<tr>' +
        '<td class="c">' + (idx + 1) + '</td>' +
        '<td class="c">' +
        '<input type="checkbox" class="screen-only-input js-chk-field" data-idx="' + idx + '" data-field="checked"' + (item.checked ? ' checked' : '') + '>' +
        '<span class="print-only-val" style="font-size:11pt;">' + (item.checked ? '☑' : '☐') + '</span>' +
        '</td>' +
        '<td><strong>' + esc(item.nameCn) + '</strong><div style="font-size:7.8pt;color:#444;">' + esc(item.nameEn) + '</div></td>' +
        '<td class="c">' +
        '<input type="text" class="doc-inline-input screen-only-input text-center js-chk-field" data-idx="' + idx + '" data-field="orig" value="' + esc(item.orig) + '" style="width:46px;">' +
        '<span class="print-only-val">' + esc(item.orig) + '</span>' +
        '</td>' +
        '<td class="c">' +
        '<input type="text" class="doc-inline-input screen-only-input text-center js-chk-field" data-idx="' + idx + '" data-field="copy" value="' + esc(item.copy) + '" style="width:46px;">' +
        '<span class="print-only-val">' + esc(item.copy) + '</span>' +
        '</td>' +
        '<td>' +
        '<input type="text" class="doc-inline-input screen-only-input js-chk-field" data-idx="' + idx + '" data-field="note" value="' + esc(item.note || '') + '">' +
        '<span class="print-only-val">' + esc(item.note || '') + '</span>' +
        '</td>' +
        '</tr>';
    });

    return (
      '<div class="doc-sheet doc-cn">' +
      sampleRibbon(order) +
      '<div class="doc-title">出口交单单据清单 / DOCUMENT CHECKLIST</div>' +
      '<div class="doc-subtitle">已按当前付款方式 <strong>' + esc(order.paymentMethod) + '</strong> 与贸易术语 <strong>' + esc(order.incoterm) + '</strong> 自动匹配应交单据与份数</div>' +

      '<table class="doc-customs-table">' +
      '<tr><td class="k">清单编号</td><td class="v mono">' + esc(docNo) + '</td><td class="k">关联订单号</td><td class="v mono">' + esc(order.orderNo) + '</td></tr>' +
      '<tr><td class="k">买方 BUYER</td><td class="v">' + esc(ent.buyer ? ent.buyer.companyName : '-') + '</td><td class="k">付款方式 / 术语</td><td class="v"><strong>' + esc(order.paymentMethod) + '</strong> / ' + esc(getIncotermFull(order)) + '</td></tr>' +
      '<tr><td class="k">发票金额</td><td class="v">' + esc(calc.currency) + ' ' + D.formatMoney(calc.totalAmount) + '</td><td class="k">已完成核对</td><td class="v"><strong>' + checkedCount + ' / ' + list.length + ' 项</strong></td></tr>' +
      '</table>' +

      '<table class="doc-items-table">' +
      '<thead><tr>' +
      '<th style="width:5%;">序号</th>' +
      '<th style="width:7%;">勾选</th>' +
      '<th style="width:36%;">单据名称 / DOCUMENT NAME</th>' +
      '<th style="width:10%;">正本份数<br>ORIG.</th>' +
      '<th style="width:10%;">副本份数<br>COPY</th>' +
      '<th style="width:32%;">交单说明 / 备注</th>' +
      '</tr></thead>' +
      '<tbody>' + rows + '</tbody>' +
      '</table>' +

      '<div class="doc-box">' +
      '<div class="doc-box-title">交单前统一核对摘要（单单一致基准）</div>' +
      '<div>发票号：<span class="mono">' + esc(getDocNo(order, 'CI')) + '</span> &nbsp;|&nbsp; 总件数：<strong>' + D.formatQty(calc.totalCartons) + ' ' + esc(packaging(order).toUpperCase()) + '</strong> &nbsp;|&nbsp; 总净重：<strong>' + D.formatWeight(calc.totalNW) + ' KGS</strong> &nbsp;|&nbsp; 总毛重：<strong>' + D.formatWeight(calc.totalGW) + ' KGS</strong> &nbsp;|&nbsp; 总体积：<strong>' + D.formatCBM(calc.totalCBM) + ' CBM</strong></div>' +
      '</div>' +

      '<div class="sig-grid">' +
      '<div class="sig-block"><div class="sig-block-title">单证制单员：</div><div class="sig-line"></div><div class="sig-meta"><span>签字</span><span>日期：____年__月__日</span></div></div>' +
      '<div class="sig-block"><div class="sig-block-title">交单复核/寄单人：</div><div class="sig-line"></div><div class="sig-meta"><span>快递单号：____________</span><span>日期</span></div></div>' +
      '</div>' +
      '</div>'
    );
  }

  // 23. 信用证交单核对表 L/C Checklist
  function renderLCC(order, db, calc, ent) {
    var docNo = getDocNo(order, 'LCC');
    var list = (order.checklists && Array.isArray(order.checklists.lcChecklist))
      ? order.checklists.lcChecklist
      : D.getDefaultLcChecklist();

    var rows = '';
    list.forEach(function (item, idx) {
      var st = item.matchStatus || '待核对';
      rows +=
        '<tr>' +
        '<td class="c">' + (idx + 1) + '</td>' +
        '<td><strong>' + esc(item.docName) + '</strong></td>' +
        '<td class="c">' +
        '<input type="text" class="doc-inline-input screen-only-input text-center js-lcc-field" data-idx="' + idx + '" data-field="requiredCopies" value="' + esc(item.requiredCopies || '') + '">' +
        '<span class="print-only-val">' + esc(item.requiredCopies || '-') + '</span>' +
        '</td>' +
        '<td class="c">' +
        '<input type="text" class="doc-inline-input screen-only-input text-center js-lcc-field" data-idx="' + idx + '" data-field="actualCopies" value="' + esc(item.actualCopies || '') + '">' +
        '<span class="print-only-val">' + esc(item.actualCopies || '-') + '</span>' +
        '</td>' +
        '<td class="c">' +
        '<select class="doc-inline-select screen-only-input js-lcc-field" data-idx="' + idx + '" data-field="matchStatus">' +
        '<option value="待核对"' + (st === '待核对' ? ' selected' : '') + '>☐ 待核对</option>' +
        '<option value="一致"' + (st === '一致' ? ' selected' : '') + '>☑ 严格一致</option>' +
        '<option value="存在不符点"' + (st === '存在不符点' ? ' selected' : '') + '>✖ 存在不符点</option>' +
        '<option value="不适用"' + (st === '不适用' ? ' selected' : '') + '>— 不适用</option>' +
        '</select>' +
        '<span class="print-only-val">' + esc(st) + '</span>' +
        '</td>' +
        '<td style="font-size:7.8pt;">' + esc(item.checkPoint || '') + '</td>' +
        '<td>' +
        '<input type="text" class="doc-inline-input screen-only-input js-lcc-field" data-idx="' + idx + '" data-field="note" value="' + esc(item.note || '') + '" placeholder="不符点/修改说明">' +
        '<span class="print-only-val">' + esc(item.note || '') + '</span>' +
        '</td>' +
        '</tr>';
    });

    return (
      '<div class="doc-sheet doc-cn">' +
      sampleRibbon(order) +
      '<div class="doc-title">信用证交单核对表 / L/C PRESENTATION CHECKLIST</div>' +

      '<table class="doc-customs-table">' +
      '<tr><td class="k">核对表编号</td><td class="v mono">' + esc(docNo) + '</td><td class="k">关联订单号</td><td class="v mono">' + esc(order.orderNo) + '</td></tr>' +
      '<tr><td class="k">信用证号 L/C NO.</td><td class="v mono"><strong>' + esc(order.lcNo || '[未填信用证号，请在订单财务页补填]') + '</strong></td><td class="k">开证行 ISSUING BANK</td><td class="v">' + esc(order.lcIssuingBank || '[待补填]') + '</td></tr>' +
      '<tr><td class="k">开证日 / 有效期</td><td class="v">' + esc(order.lcIssueDate || '-') + ' / ' + esc(order.lcExpiryDate || '-') + '</td><td class="k">最迟装运日</td><td class="v">' + esc(order.shipmentDate || '-') + '</td></tr>' +
      '<tr><td class="k">受益人 BENEFICIARY</td><td class="v">' + esc(ent.seller ? (ent.seller.nameEn || ent.seller.nameCn) : '-') + '</td><td class="k">申请人 APPLICANT</td><td class="v">' + esc(ent.buyer ? ent.buyer.companyName : '-') + '</td></tr>' +
      '<tr><td class="k">交单金额基准</td><td class="v"><strong>' + esc(calc.currency) + ' ' + D.formatMoney(calc.totalAmount) + '</strong> (' + esc(getIncotermFull(order)) + ')</td><td class="k">装卸港基准</td><td class="v">' + esc(order.portOfLoading || '-') + ' &rarr; ' + esc(order.portOfDischarge || '-') + '</td></tr>' +
      '</table>' +

      '<table class="doc-items-table">' +
      '<thead><tr>' +
      '<th style="width:4%;">序</th>' +
      '<th style="width:18%;">单据名称</th>' +
      '<th style="width:11%;">L/C要求份数</th>' +
      '<th style="width:11%;">实际备齐</th>' +
      '<th style="width:12%;">是否与L/C一致</th>' +
      '<th style="width:26%;">UCP600 重点审单核对项</th>' +
      '<th style="width:18%;">备注/不符点记录</th>' +
      '</tr></thead>' +
      '<tbody>' + rows + '</tbody>' +
      '</table>' +

      '<div class="doc-note-red"><strong>审单原则（UCP600）：</strong>须做到「单证相符、单单一致」；发票品名与 L/C 45A 条款逐字一致；保险单日期不得晚于提单装船日；交单日不得超过 L/C 有效期及提单后规定交单期（通常 21 天）。</div>' +

      '<div class="sig-grid">' +
      '<div class="sig-block"><div class="sig-block-title">制单人初审：</div><div class="sig-line"></div><div class="sig-meta"><span>签字</span><span>日期：____年__月__日</span></div></div>' +
      '<div class="sig-block"><div class="sig-block-title">单证主管复审：</div><div class="sig-line"></div><div class="sig-meta"><span>签字</span><span>交单银行：____________</span></div></div>' +
      '</div>' +
      '</div>'
    );
  }

  // 24. Bill of Exchange 汇票草稿（英文，D/P、D/A、L/C 用，标注草稿）
  function renderBOE(order, db, calc, ent) {
    var docNo = getDocNo(order, 'BOE');
    var ciNo = getDocNo(order, 'CI');
    var defaultTenor = order.paymentMethod === 'D/A' ? 'AT 60 DAYS AFTER SIGHT' : 'AT SIGHT';
    var tenor = (order.docOptions && order.docOptions.boeTenor) ? order.docOptions.boeTenor : defaultTenor;
    var draweeText = order.paymentMethod === 'L/C'
      ? ((order.lcIssuingBank || '[ISSUING BANK NAME]') + (ent.buyer ? ('\n(For Account of ' + ent.buyer.companyName + ')') : ''))
      : (ent.buyerBlock || '[BUYER / DRAWEE]');
    var drawnUnder = order.paymentMethod === 'L/C'
      ? ('Irrevocable L/C No. ' + (order.lcNo || '[L/C NO.]') + ' dated ' + fmtDateEn(order.lcIssueDate) + ' issued by ' + (order.lcIssuingBank || '[ISSUING BANK]'))
      : ('Documentary Collection (' + order.paymentMethod + ') covering Commercial Invoice No. ' + ciNo + ' dated ' + fmtDateEn(order.orderDate));

    return (
      '<div class="doc-sheet">' +
      sampleRibbon(order) +
      draftBanner('汇票草稿仅供 D/P、D/A、L/C 银行交单制单核对，正式签发前请由银行/出票人审核条款并由授权人亲笔签章。', 'BILL OF EXCHANGE DRAFT — DATA SHEET / DRAFT ONLY (NOT AN OFFICIAL NEGOTIATED INSTRUMENT)') +
      '<div class="doc-title">BILL OF EXCHANGE (DRAFT)</div>' +

      '<div class="boe-frame">' +
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:10px;border-bottom:1.5px solid #222;padding-bottom:6px;">' +
      '<div><strong>DRAFT NO.:</strong> <span class="mono">' + esc(docNo) + '</span><br><strong>INVOICE REF.:</strong> <span class="mono">' + esc(ciNo) + '</span></div>' +
      '<div style="text-align:right;"><strong>PLACE &amp; DATE:</strong> ' + esc(order.portOfLoading || 'CHINA') + ', ' + esc(fmtDateEn(order.orderDate)) + '<br><strong>EXCHANGE FOR:</strong> <span style="font-size:11pt;font-weight:700;border:1px solid #222;padding:2px 6px;display:inline-block;margin-top:3px;">' + esc(calc.currency) + ' ' + D.formatMoney(calc.totalAmount) + '</span></div>' +
      '</div>' +

      '<div style="line-height:1.8;font-size:9.5pt;margin-bottom:10px;">' +
      '<div>At <strong><u>&nbsp;' + esc(tenor) + '&nbsp;</u></strong> of this <strong>FIRST OF EXCHANGE</strong> (Second of the same tenor and date being unpaid)</div>' +
      '<div>Pay to the order of <strong><u>&nbsp;' + esc(ent.seller && ent.seller.bankName ? ent.seller.bankName : (ent.seller ? (ent.seller.nameEn || ent.seller.nameCn) : '[PAYEE / COLLECTING BANK]')) + '&nbsp;</u></strong></div>' +
      '<div>The sum of <strong><u>&nbsp;' + esc(calc.amountInWords.replace(/^SAY TOTAL\s*/i, '')) + '&nbsp;</u></strong></div>' +
      '<div>Value received and charge the same to account of <strong>' + esc(ent.buyer ? ent.buyer.companyName : '[APPLICANT / BUYER]') + '</strong></div>' +
      '<div><strong>Drawn under:</strong> ' + esc(drawnUnder) + '</div>' +
      '</div>' +

      '<table class="doc-grid-table" style="margin-bottom:4px;">' +
      '<tr>' +
      '<td style="width:52%;"><span class="lbl">TO (DRAWEE / 付款人):</span>' + nl2br(draweeText) + '</td>' +
      '<td style="width:48%;"><span class="lbl">DRAWER (出票人):</span><strong>' + esc(ent.seller ? (ent.seller.nameEn || ent.seller.nameCn) : '-') + '</strong>' +
      '<div class="sig-line" style="height:34px;"></div>' +
      '<div class="sig-meta"><span>Authorized Signature</span><span>Date: ____________</span></div>' +
      '<div class="seal-placeholder">[Company Seal / 公司盖章]</div>' +
      '</td>' +
      '</tr>' +
      '</table>' +
      '</div>' +

      '<div class="doc-box" style="margin-top:10px;">' +
      '<div class="doc-box-title">DRAFTING NOTES (汇票制作提示)</div>' +
      '<div>1. Payment Method: <strong>' + esc(order.paymentMethod) + '</strong> | Tenor: <strong>' + esc(tenor) + '</strong> (editable in the toolbar above).</div>' +
      '<div>2. For L/C presentation, verify Drawer, Drawee (Issuing/Reimbursing Bank), Payee, and "Drawn Under" clause word-for-word against L/C fields 41D/42A/42C.</div>' +
      '<div>3. Standard bank presentation usually requires two signed originals (FIRST OF EXCHANGE and SECOND OF EXCHANGE).</div>' +
      '</div>' +
      '</div>'
    );
  }

  /* ==================== 调度入口 ==================== */
  var RENDERERS = {
    QT: renderQT,
    PI: renderPI,
    SC: renderSC,
    CI: renderCI,
    PL: renderPL,
    WML: renderWML,
    BN: renderBN,
    BLI: renderBLI,
    SM: renderSM,
    LOI: renderLOI,
    DN: renderDN,
    CD: renderCD,
    CO: renderCO,
    INS: renderINS,
    INSU: renderINSU,
    PR: renderPR,
    SOA: renderSOA,
    COMM: renderCOMM,
    PO: renderPO,
    VAT: renderVAT,
    TAX: renderTAX,
    CHK: renderCHK,
    LCC: renderLCC,
    BOE: renderBOE
  };

  function renderDocument(docId, order, db) {
    var fn = RENDERERS[docId];
    if (!fn) {
      return '<div class="doc-sheet"><div class="doc-title">Document Template Not Found: ' + esc(docId) + '</div></div>';
    }
    var calc = D.calcOrder(order);
    var ent = D.resolveOrderEntities(order, db);
    return fn(order, db, calc, ent);
  }

  global.FTDDocs = {
    getDocMeta: getDocMeta,
    getDocNo: getDocNo,
    renderDocument: renderDocument
  };
})(window);
