/* ==========================================================================
   外贸单据系统 v1 - 主应用交互控制器
   ========================================================================== */

(function (global) {
  'use strict';

  var D = global.FTDData;
  var Docs = global.FTDDocs;

  var state = {
    db: D.loadDB(),
    view: 'home',          // orders | editor | check | docs | master-companies | master-customers | master-products
    activeOrderId: null,
    editorTab: 'basic',      // basic | items | logistics | finance | customs | remarks
    activeDocId: 'PI',
    searchQuery: '',
    statusFilter: 'ALL'
  };

  if (state.db.orders.length > 0) {
    state.activeOrderId = state.db.orders[0].id;
  }

  /* ==================== 工具函数 ==================== */
  function esc(v) {
    if (v === null || v === undefined) return '';
    return String(v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getActiveOrder() {
    if (!state.db.orders.length) return null;
    var found = state.db.orders.find(function (o) { return o.id === state.activeOrderId; });
    if (!found) {
      found = state.db.orders[0];
      state.activeOrderId = found.id;
    }
    return found;
  }

  function persist() {
    if (!D.saveDB(state.db)) {
      showToast('保存失败，可能空间不足。请立即导出 JSON，勿关闭页面。','danger');
      throw Error('无法保存本地数据');
    }
    updateShellIndicators();
  }

  function showToast(msg, type) {
    var root = document.getElementById('toast-root');
    if (!root) return;
    var el = document.createElement('div');
    el.className = 'toast' + (type ? ' toast-' + type : '');
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3200);
  }

  function openModal(title, bodyHtml, footerHtml, small) {
    var root = document.getElementById('modal-root');
    root.innerHTML =
      '<div class="modal-backdrop" id="modal-backdrop">' +
      '<div class="modal-card' + (small ? ' modal-sm' : '') + '">' +
      '<div class="modal-header"><span>' + esc(title) + '</span><button type="button" class="btn btn-xs btn-default" id="modal-close-x">×</button></div>' +
      '<div class="modal-body">' + bodyHtml + '</div>' +
      '<div class="modal-footer">' + footerHtml + '</div>' +
      '</div></div>';

    document.getElementById('modal-close-x').onclick = closeModal;
    document.getElementById('modal-backdrop').onclick = function (e) {
      if (e.target.id === 'modal-backdrop') closeModal();
    };
  }

  function closeModal() {
    var root = document.getElementById('modal-root');
    if (root) root.innerHTML = '';
  }

  function confirmDialog(title, message, confirmLabel, danger, onConfirm) {
    openModal(
      title,
      '<div style="font-size:13px;line-height:1.6;">' + esc(message).replace(/\n/g, '<br>') + '</div>',
      '<button type="button" class="btn btn-default" id="dlg-cancel">取消</button>' +
      '<button type="button" class="btn ' + (danger ? 'btn-danger-solid' : 'btn-primary') + '" id="dlg-ok">' + esc(confirmLabel || '确认') + '</button>',
      true
    );
    document.getElementById('dlg-cancel').onclick = closeModal;
    document.getElementById('dlg-ok').onclick = function () {
      closeModal();
      if (onConfirm) onConfirm();
    };
  }

  /* ==================== 顶部与侧边栏状态同步 ==================== */
  function updateShellIndicators() {
    var order = getActiveOrder();
    var bar = document.getElementById('active-order-bar');
    if (bar) {
      if (order) {
        var calc = D.calcOrder(order);
        var ent = D.resolveOrderEntities(order, state.db);
        bar.innerHTML =
          '<span>当前订单：</span><strong>' + esc(order.orderNo) + '</strong>' +
          (order.isSample ? ' <span class="tag tag-sample">SAMPLE</span>' : '') +
          '<span>· ' + esc(ent.buyer ? ent.buyer.companyName : '未选客户') + ' · ' + esc(calc.currency) + ' ' + D.formatMoney(calc.totalAmount) + '</span>';
      } else {
        bar.innerHTML = '<span>当前无订单 — 请新建订单</span>';
      }
    }

    var badge = document.getElementById('backup-status-badge');
    if (badge) {
      if (state.db.lastBackupAt) {
        badge.className = 'backup-badge ok';
        badge.textContent = '最近备份：' + state.db.lastBackupAt;
      } else {
        badge.className = 'backup-badge';
        badge.textContent = '尚未导出备份（建议定期备份）';
      }
    }

    var elOrderCount = document.getElementById('nav-order-count');
    if (elOrderCount) elOrderCount.textContent = state.db.orders.length;
    var elCompCount = document.getElementById('nav-company-count');
    if (elCompCount) elCompCount.textContent = state.db.companies.length;
    var elCustCount = document.getElementById('nav-customer-count');
    if (elCustCount) elCustCount.textContent = state.db.customers.length;
    var elProdCount = document.getElementById('nav-product-count');
    if (elProdCount) elProdCount.textContent = state.db.products.length;

    var elChkBadge = document.getElementById('nav-check-badge');
    if (elChkBadge) {
      if (!order) {
        elChkBadge.className = 'nav-count';
        elChkBadge.textContent = '-';
      } else {
        var res = D.runConsistencyCheck(order, state.db);
        if (res.summary.red > 0) {
          elChkBadge.className = 'nav-count badge-red';
          elChkBadge.textContent = res.summary.red + '错';
        } else if (res.summary.yellow > 0) {
          elChkBadge.className = 'nav-count badge-yellow';
          elChkBadge.textContent = res.summary.yellow + '警';
        } else {
          elChkBadge.className = 'nav-count badge-green';
          elChkBadge.textContent = '通过';
        }
      }
    }

    // 高亮导航
    document.querySelectorAll('.nav-item[data-view]').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-view') === state.view);
    });
  }

  function navigate(viewName, opts) {
    state.view = viewName;
    if (opts && opts.orderId) state.activeOrderId = opts.orderId;
    if (opts && opts.editorTab) state.editorTab = opts.editorTab;
    if (opts && opts.docId) state.activeDocId = opts.docId;
    render();
  }

  /* ==================== 主渲染调度 ==================== */
  function render() {
    updateShellIndicators();
    var main = document.getElementById('main-view');
    if (!main) return;

    main.scrollTop=0;
    const sales = ['home','master-customers','inquiries','quotes','letters'].includes(state.view);
    document.body.classList.toggle('sales-page',sales);
    if(sales){
      global.Desk.render(main,{state,esc,showToast,persist,navigate,render,openModal,closeModal,confirmDialog,openCustomerModal});
      return;
    }
    if (state.view === 'orders') {
      renderOrdersView(main);
    } else if (state.view === 'editor') {
      renderEditorView(main);
    } else if (state.view === 'check') {
      renderCheckView(main);
    } else if (state.view === 'docs') {
      renderDocsView(main);
    } else if (state.view === 'master-companies') {
      renderCompaniesView(main);

    } else if (state.view === 'master-products') {
      renderProductsView(main);
    }
  }

  /* ========================================================================
     视图 1: 订单列表
     ======================================================================== */
  function renderOrdersView(container) {
    var allOrders = state.db.orders || [];
    var hasSample = allOrders.some(function (o) { return !!o.isSample; });
    var q = (state.searchQuery || '').trim().toLowerCase();
    var stFilter = state.statusFilter || 'ALL';

    var filtered = allOrders.filter(function (o) {
      if (stFilter !== 'ALL' && o.status !== stFilter) return false;
      if (!q) return true;
      var ent = D.resolveOrderEntities(o, state.db);
      var hay = [
        o.orderNo,
        ent.buyer ? ent.buyer.companyName : '',
        ent.seller ? ent.seller.nameCn : '',
        o.portOfDischarge || '',
        (o.items || []).map(function (it) { return (it.nameEn || '') + ' ' + (it.nameCn || '') + ' ' + (it.hsCode || ''); }).join(' ')
      ].join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    // 统计汇总
    var currencyTotals = {};
    var totalCnyAll = 0;
    var activeCount = 0;
    allOrders.forEach(function (o) {
      var c = D.calcOrder(o);
      currencyTotals[c.currency] = D.round2((currencyTotals[c.currency] || 0) + c.totalAmount);
      totalCnyAll = D.round2(totalCnyAll + c.cnyAmount);
      if (o.status !== '完成') activeCount++;
    });
    var curSummaryText = Object.keys(currencyTotals).map(function (k) {
      return k + ' ' + D.formatMoney(currencyTotals[k]);
    }).join(' / ') || 'USD 0.00';

    var statusOpts = '<option value="ALL">全部状态（' + allOrders.length + '）</option>' +
      D.ORDER_STATUSES.map(function (s) {
        return '<option value="' + esc(s) + '"' + (stFilter === s ? ' selected' : '') + '>' + esc(s) + '</option>';
      }).join('');

    var rowsHtml = '';
    if (filtered.length === 0) {
      rowsHtml = '<tr><td colspan="9" class="text-center" style="padding:26px;color:#6e7b8b;">暂无符合条件的订单，请点击上方「+ 新建订单」' + (allOrders.length === 0 ? '或「重新加载示例订单」' : '') + '。</td></tr>';
    } else {
      filtered.forEach(function (o) {
        var c = D.calcOrder(o);
        var ent = D.resolveOrderEntities(o, state.db);
        var chk = D.runConsistencyCheck(o, state.db);
        var prodSummary = (o.items || []).map(function (it) { return it.nameCn || it.nameEn || '未命名'; }).slice(0, 2).join('；');
        if ((o.items || []).length > 2) prodSummary += ' 等' + o.items.length + '项';
        var isSel = o.id === state.activeOrderId;

        rowsHtml +=
          '<tr class="' + (isSel ? 'row-selected' : '') + '" data-order-id="' + esc(o.id) + '">' +
          '<td><strong class="mono">' + esc(o.orderNo) + '</strong>' + (o.isSample ? ' <span class="tag tag-sample">SAMPLE</span>' : '') +
          '<div style="font-size:11px;color:#6e7b8b;">' + esc(o.orderDate || '-') + '</div></td>' +
          '<td>' +
          '<select class="select select-sm js-quick-status" data-id="' + esc(o.id) + '" style="width:94px;">' +
          D.ORDER_STATUSES.map(function (st) {
            return '<option value="' + esc(st) + '"' + (o.status === st ? ' selected' : '') + '>' + esc(st) + '</option>';
          }).join('') +
          '</select>' +
          '</td>' +
          '<td><strong>' + esc(ent.buyer ? ent.buyer.companyName : '[未选买家]') + '</strong>' +
          '<div style="font-size:11px;color:#6e7b8b;">' + esc(o.portOfLoading || '-') + ' → ' + esc(o.portOfDischarge || '-') + '</div></td>' +
          '<td style="max-width:220px;"><div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="' + esc(prodSummary) + '">' + esc(prodSummary || '[无明细]') + '</div>' +
          '<div style="font-size:11px;color:#6e7b8b;">' + esc(o.incoterm) + ' · ' + esc(o.paymentMethod) + '</div></td>' +
          '<td class="text-right tabular"><strong>' + esc(c.currency) + ' ' + D.formatMoney(c.totalAmount) + '</strong>' +
          '<div style="font-size:11px;color:#6e7b8b;">≈ ¥' + D.formatMoney(c.cnyAmount) + '</div></td>' +
          '<td class="text-right tabular">' + D.formatQty(c.totalCartons) + ' 箱<div style="font-size:11px;color:#6e7b8b;">' + D.formatWeight(c.totalGW) + 'KG / ' + D.formatCBM(c.totalCBM) + 'CBM</div></td>' +
          '<td class="text-center">' +
          (chk.summary.red > 0
            ? '<span class="tag tag-red">' + chk.summary.red + ' 错</span>'
            : (chk.summary.yellow > 0 ? '<span class="tag tag-yellow">' + chk.summary.yellow + ' 警</span>' : '<span class="tag tag-green">通过</span>')) +
          '</td>' +
          '<td class="text-right" style="white-space:nowrap;">' +
          '<button type="button" class="btn btn-xs btn-primary js-act-edit" data-id="' + esc(o.id) + '">编辑</button> ' +
          '<button type="button" class="btn btn-xs btn-default js-act-check" data-id="' + esc(o.id) + '">检查</button> ' +
          '<button type="button" class="btn btn-xs btn-success js-act-docs" data-id="' + esc(o.id) + '">单据(24)</button> ' +
          '<button type="button" class="btn btn-xs btn-default js-act-copy" data-id="' + esc(o.id) + '">复制</button> ' +
          '<button type="button" class="btn btn-xs btn-default js-act-csv" data-id="' + esc(o.id) + '">CSV</button> ' +
          '<button type="button" class="btn btn-xs btn-danger js-act-del" data-id="' + esc(o.id) + '">删除</button>' +
          '</td>' +
          '</tr>';
      });
    }

    container.innerHTML =
      '<div class="page-header">' +
      '<h1 class="page-title">订单管理列表 <span class="page-subtitle">一次录入订单信息，实时同步生成 24 张全流程外贸单据</span></h1>' +
      '<div class="toolbar">' +
      (hasSample ? '<button type="button" class="btn btn-sm btn-warn" id="btn-delete-sample">一键删除示例订单</button>' : '') +
      (allOrders.length === 0 ? '<button type="button" class="btn btn-sm btn-default" id="btn-reload-sample">重新加载示例订单</button>' : '') +
      '<button type="button" class="btn btn-sm btn-primary" id="btn-new-order">+ 新建外贸订单</button>' +
      '</div>' +
      '</div>' +

      '<div class="stats-strip">' +
      '<div class="stat-box"><div class="stat-label">全部订单数</div><div class="stat-value">' + allOrders.length + '</div><div class="stat-sub">进行中 ' + activeCount + ' 单</div></div>' +
      '<div class="stat-box stat-ok"><div class="stat-label">订单外币总额</div><div class="stat-value" style="font-size:15px;">' + esc(curSummaryText) + '</div><div class="stat-sub">折合人民币约 ¥' + D.formatMoney(totalCnyAll) + '</div></div>' +
      '<div class="stat-box"><div class="stat-label">基础资料库</div><div class="stat-value">' + state.db.companies.length + ' / ' + state.db.customers.length + ' / ' + state.db.products.length + '</div><div class="stat-sub">公司 / 客户 / 产品</div></div>' +
      '<div class="stat-box stat-warn"><div class="stat-label">单据模板覆盖</div><div class="stat-value">24 张</div><div class="stat-sub">交易6 · 物流5 · 报关4 · 财务6 · 交单3</div></div>' +
      '</div>' +

      '<div class="filter-bar">' +
      '<input type="text" id="orders-search" class="input input-sm search-input" placeholder="搜索订单号 / 客户名称 / 品名 / HS编码..." value="' + esc(state.searchQuery) + '">' +
      '<select id="orders-status-filter" class="select select-sm status-select">' + statusOpts + '</select>' +
      '<span class="text-muted" style="font-size:12px;margin-left:auto;">共显示 <strong>' + filtered.length + '</strong> / ' + allOrders.length + ' 条订单</span>' +
      '</div>' +

      '<div class="panel"><div class="table-scroll">' +
      '<table class="data-table">' +
      '<thead><tr>' +
      '<th>订单号 / 日期</th><th>状态</th><th>买家 / 装卸港</th><th>品名概要 / 条款</th><th class="text-right">总金额</th><th class="text-right">箱数 / 毛重 / 体积</th><th class="text-center">一致性</th><th class="text-right">操作</th>' +
      '</tr></thead>' +
      '<tbody>' + rowsHtml + '</tbody>' +
      '</table></div></div>';

    // 绑定事件
    var searchIn = document.getElementById('orders-search');
    searchIn.oninput = function () {
      state.searchQuery = searchIn.value;
      renderOrdersView(container);
      var el = document.getElementById('orders-search');
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    };
    document.getElementById('orders-status-filter').onchange = function (e) {
      state.statusFilter = e.target.value;
      renderOrdersView(container);
    };
    document.getElementById('btn-new-order').onclick = function () {
      var o = D.createBlankOrder(state.db);
      state.db.orders.unshift(o);
      state.activeOrderId = o.id;
      persist();
      showToast('已新建空白订单 ' + o.orderNo, 'ok');
      navigate('editor', { orderId: o.id, editorTab: 'basic' });
    };
    var btnDelSample = document.getElementById('btn-delete-sample');
    if (btnDelSample) {
      btnDelSample.onclick = function () {
        confirmDialog(
          '一键删除示例订单',
          '确认删除所有标记为 SAMPLE 的示例订单吗？\n（已保存的基础资料库不会删除，如需清空可单独管理）',
          '确认删除示例订单',
          true,
          function () {
            state.db.orders = state.db.orders.filter(function (o) { return !o.isSample; });
            state.activeOrderId = state.db.orders.length ? state.db.orders[0].id : null;
            persist();
            showToast('示例订单已删除', 'ok');
            render();
          }
        );
      };
    }
    var btnReloadSample = document.getElementById('btn-reload-sample');
    if (btnReloadSample) {
      btnReloadSample.onclick = function () {
        var sampleDb = D.createSampleDB();
        // 补齐关联示例基础资料（如不存在）
        sampleDb.companies.forEach(function (c) {
          if (!state.db.companies.some(function (x) { return x.id === c.id; })) state.db.companies.push(c);
        });
        sampleDb.customers.forEach(function (c) {
          if (!state.db.customers.some(function (x) { return x.id === c.id; })) state.db.customers.push(c);
        });
        sampleDb.products.forEach(function (p) {
          if (!state.db.products.some(function (x) { return x.id === p.id; })) state.db.products.push(p);
        });
        state.db.orders.unshift(sampleDb.orders[0]);
        state.activeOrderId = sampleDb.orders[0].id;
        persist();
        showToast('已重新加载示例订单 SAMPLE-ORD-2026001', 'ok');
        render();
      };
    }

    container.querySelectorAll('.js-quick-status').forEach(function (sel) {
      sel.onchange = function () {
        var id = sel.getAttribute('data-id');
        var ord = state.db.orders.find(function (x) { return x.id === id; });
        if (ord) {
          ord.status = sel.value;
          persist();
          showToast('订单 ' + ord.orderNo + ' 状态已更新为：' + ord.status, 'ok');
        }
      };
    });
    container.querySelectorAll('.js-act-edit').forEach(function (btn) {
      btn.onclick = function () { navigate('editor', { orderId: btn.getAttribute('data-id') }); };
    });
    container.querySelectorAll('.js-act-check').forEach(function (btn) {
      btn.onclick = function () { navigate('check', { orderId: btn.getAttribute('data-id') }); };
    });
    container.querySelectorAll('.js-act-docs').forEach(function (btn) {
      btn.onclick = function () { navigate('docs', { orderId: btn.getAttribute('data-id') }); };
    });
    container.querySelectorAll('.js-act-copy').forEach(function (btn) {
      btn.onclick = function () {
        var orig = state.db.orders.find(function (x) { return x.id === btn.getAttribute('data-id'); });
        if (!orig) return;
        var cp = D.clone(orig);
        cp.id = D.uid('ord');
        cp.isSample = false;
        cp.orderNo = orig.orderNo.replace(/^SAMPLE-/, '') + '-COPY';
        cp.orderDate = D.todayStr();
        cp.docNos = {};
        state.db.orders.unshift(cp);
        state.activeOrderId = cp.id;
        persist();
        showToast('已复制订单：' + cp.orderNo, 'ok');
        render();
      };
    });
    container.querySelectorAll('.js-act-csv').forEach(function (btn) {
      btn.onclick = function () {
        var ord = state.db.orders.find(function (x) { return x.id === btn.getAttribute('data-id'); });
        if (!ord) return;
        var csv = D.buildOrderCSV(ord, state.db);
        D.downloadFile(ord.orderNo + '-订单明细.csv', csv, 'text/csv;charset=utf-8');
        showToast('已导出订单 CSV：' + ord.orderNo, 'ok');
      };
    });
    container.querySelectorAll('.js-act-del').forEach(function (btn) {
      btn.onclick = function () {
        var ord = state.db.orders.find(function (x) { return x.id === btn.getAttribute('data-id'); });
        if (!ord) return;
        confirmDialog(
          '删除订单二次确认',
          '确定要永久删除订单「' + ord.orderNo + '」吗？\n删除后无法恢复（除非通过之前导出的 JSON 备份文件恢复）。',
          '确认永久删除',
          true,
          function () {
            state.db.orders = state.db.orders.filter(function (x) { return x.id !== ord.id; });
            if (state.activeOrderId === ord.id) {
              state.activeOrderId = state.db.orders.length ? state.db.orders[0].id : null;
            }
            persist();
            showToast('已删除订单 ' + ord.orderNo, 'warn');
            render();
          }
        );
      };
    });
  }

  /* ========================================================================
     视图 2: 订单录入与编辑（实时计算、无失焦刷屏）
     ======================================================================== */
  function renderEditorView(container) {
    var order = getActiveOrder();
    if (!order) {
      container.innerHTML =
        '<div class="empty-state">' +
        '<h3>当前没有可编辑的订单</h3>' +
        '<p>请先新建一个外贸订单，或返回订单列表重新加载示例订单。</p>' +
        '<button type="button" class="btn btn-primary" id="btn-empty-new">+ 新建外贸订单</button>' +
        '</div>';
      document.getElementById('btn-empty-new').onclick = function () {
        var o = D.createBlankOrder(state.db);
        state.db.orders.unshift(o);
        state.activeOrderId = o.id;
        persist();
        render();
      };
      return;
    }

    var calc = D.calcOrder(order);
    var orderSelectHtml =
      '<select id="editor-order-switch" class="select select-sm" style="width:265px;">' +
      state.db.orders.map(function (o) {
        return '<option value="' + esc(o.id) + '"' + (o.id === order.id ? ' selected' : '') + '>' + esc(o.orderNo) + (o.isSample ? ' [SAMPLE]' : '') + '</option>';
      }).join('') +
      '</select>';

    var tabs = [
      { id: 'basic', label: '1. 基本信息与交易方' },
      { id: 'items', label: '2. 产品明细与包装箱规 (' + order.items.length + '行)' },
      { id: 'logistics', label: '3. 物流装运与唛头' },
      { id: 'finance', label: '4. 付款、费用、采购与佣金(内部)' },
      { id: 'customs', label: '5. 报关 / CO / 报检 / 投保' },
      { id: 'remarks', label: '6. 中英文备注' }
    ];

    container.innerHTML =
      '<div class="page-header">' +
      '<h1 class="page-title">订单录入与编辑 ' + orderSelectHtml + (order.isSample ? ' <span class="tag tag-sample">SAMPLE 示例订单</span>' : '') + '</h1>' +
      '<div class="toolbar">' +
      '<button type="button" class="btn btn-sm btn-default" id="btn-ed-csv">导出本单 CSV</button>' +
      '<button type="button" class="btn btn-sm btn-warn" id="btn-ed-check">一致性检查</button>' +
      '<button type="button" class="btn btn-sm btn-success" id="btn-ed-docs">生成 / 预览 24 张单据 →</button>' +
      '</div>' +
      '</div>' +

      // 吸顶实时汇总条
      '<div class="calc-sticky-bar">' +
      '<div class="calc-metrics">' +
      '<div class="calc-metric"><span>货值小计</span><strong id="live-subtotal">' + esc(calc.currency) + ' ' + D.formatMoney(calc.subtotal) + '</strong></div>' +
      '<div class="calc-metric"><span>订单总金额</span><strong id="live-total" class="highlight">' + esc(calc.currency) + ' ' + D.formatMoney(calc.totalAmount) + '</strong></div>' +
      '<div class="calc-metric"><span>定金 / 尾款</span><strong id="live-depbal">' + D.formatMoney(calc.depositAmount) + ' / ' + D.formatMoney(calc.balanceAmount) + '</strong></div>' +
      '<div class="calc-metric"><span>人民币换算</span><strong id="live-cny">¥ ' + D.formatMoney(calc.cnyAmount) + '</strong></div>' +
      '<div class="calc-metric"><span>总箱数 / 净重 / 毛重 / 体积</span><strong id="live-pack">' + D.formatQty(calc.totalCartons) + '箱 · ' + D.formatWeight(calc.totalNW) + '/' + D.formatWeight(calc.totalGW) + 'KG · ' + D.formatCBM(calc.totalCBM) + 'CBM</strong></div>' +
      '<div class="calc-metric"><span>佣金（仅内部）</span><strong id="live-comm" class="internal-val">' + esc(calc.currency) + ' ' + D.formatMoney(calc.commissionAmount) + ' (¥' + D.formatMoney(calc.commissionCny) + ')</strong></div>' +
      '</div>' +
      '<span style="font-size:11px;color:#86efac;">自动保存至本机</span>' +
      '</div>' +

      // 子标签栏
      '<div class="editor-tabs">' +
      tabs.map(function (t) {
        return '<button type="button" class="editor-tab' + (state.editorTab === t.id ? ' active' : '') + '" data-ed-tab="' + t.id + '">' + esc(t.label) + '</button>';
      }).join('') +
      '</div>' +

      '<div id="editor-tab-body"></div>';

    document.getElementById('editor-order-switch').onchange = function (e) {
      state.activeOrderId = e.target.value;
      render();
    };
    document.getElementById('btn-ed-csv').onclick = function () {
      var csv = D.buildOrderCSV(order, state.db);
      D.downloadFile(order.orderNo + '-订单明细.csv', csv, 'text/csv;charset=utf-8');
      showToast('已导出订单 CSV', 'ok');
    };
    document.getElementById('btn-ed-check').onclick = function () { navigate('check'); };
    document.getElementById('btn-ed-docs').onclick = function () { navigate('docs'); };
    container.querySelectorAll('.editor-tab').forEach(function (btn) {
      btn.onclick = function () {
        state.editorTab = btn.getAttribute('data-ed-tab');
        renderEditorView(container);
      };
    });

    var body = document.getElementById('editor-tab-body');
    if (state.editorTab === 'basic') renderEditorBasicTab(body, order);
    else if (state.editorTab === 'items') renderEditorItemsTab(body, order);
    else if (state.editorTab === 'logistics') renderEditorLogisticsTab(body, order);
    else if (state.editorTab === 'finance') renderEditorFinanceTab(body, order);
    else if (state.editorTab === 'customs') renderEditorCustomsTab(body, order);
    else if (state.editorTab === 'remarks') renderEditorRemarksTab(body, order);
  }

  // 实时刷新汇总数字，不重建表单避免丢失输入焦点
  function refreshLiveCalculations(order) {
    var calc = D.calcOrder(order);
    var set = function (id, text) {
      var el = document.getElementById(id);
      if (el) el.textContent = text;
    };
    set('live-subtotal', calc.currency + ' ' + D.formatMoney(calc.subtotal));
    set('live-total', calc.currency + ' ' + D.formatMoney(calc.totalAmount));
    set('live-depbal', D.formatMoney(calc.depositAmount) + ' / ' + D.formatMoney(calc.balanceAmount));
    set('live-cny', '¥ ' + D.formatMoney(calc.cnyAmount));
    set('live-pack', D.formatQty(calc.totalCartons) + '箱 · ' + D.formatWeight(calc.totalNW) + '/' + D.formatWeight(calc.totalGW) + 'KG · ' + D.formatCBM(calc.totalCBM) + 'CBM');
    set('live-comm', calc.currency + ' ' + D.formatMoney(calc.commissionAmount) + ' (¥' + D.formatMoney(calc.commissionCny) + ')');

    // 明细页汇总表同步
    set('sum-subtotal', calc.currency + ' ' + D.formatMoney(calc.subtotal));
    set('sum-discount', '- ' + calc.currency + ' ' + D.formatMoney(calc.discountAmount));
    set('sum-freight', calc.currency + ' ' + D.formatMoney(calc.freight));
    set('sum-insurance', calc.currency + ' ' + D.formatMoney(calc.insurance));
    set('sum-other', calc.currency + ' ' + D.formatMoney(calc.otherCharges));
    set('sum-total', calc.currency + ' ' + D.formatMoney(calc.totalAmount));
    set('sum-words', calc.amountInWords);
    set('sum-cny', '¥ ' + D.formatMoney(calc.cnyAmount) + '（汇率 ' + calc.exchangeRate + '）');
    set('sum-deposit', calc.currency + ' ' + D.formatMoney(calc.depositAmount) + ' (' + calc.depositPercent + '%)');
    set('sum-balance', calc.currency + ' ' + D.formatMoney(calc.balanceAmount));
    set('sum-pack-ctns', D.formatQty(calc.totalCartons) + ' CTNS');
    set('sum-pack-nw', D.formatWeight(calc.totalNW) + ' KGS');
    set('sum-pack-gw', D.formatWeight(calc.totalGW) + ' KGS');
    set('sum-pack-cbm', D.formatCBM(calc.totalCBM) + ' CBM');
    set('sum-po-cny', '¥ ' + D.formatMoney(calc.purchaseTotalCny));

    // 财务页佣金实时同步
    set('fin-comm-preview', calc.currency + ' ' + D.formatMoney(calc.commissionAmount) + '（折合人民币 ¥ ' + D.formatMoney(calc.commissionCny) + '）');
    set('fin-unpaid-preview', calc.currency + ' ' + D.formatMoney(calc.unpaidAmount));

    // 报关页投保金额实时同步
    set('cus-insured-preview', calc.currency + ' ' + D.formatMoney(calc.insuredAmount) + '（' + calc.insuredAmountWords + '）');

    // 明细逐行计算单元格
    calc.items.forEach(function (ci, idx) {
      set('line-amt-' + idx, D.formatMoney(ci.lineAmount));
      set('line-nw-' + idx, D.formatWeight(ci.lineNW));
      set('line-gw-' + idx, D.formatWeight(ci.lineGW));
      set('line-cbm-' + idx, D.formatCBM(ci.lineCBM));
      var warnEl = document.getElementById('line-warn-' + idx);
      if (warnEl) {
        var warns = [];
        if (ci.qtyMismatch) warns.push('箱数×每箱(' + ci.expectedQty + ')≠数量(' + ci.qty + ')');
        if (ci.weightError) warns.push('毛重<净重');
        warnEl.textContent = warns.join('；');
      }
    });

    persist();
  }

  function bindOrderFields(root, order, reRenderOnChangeKeys) {
    var rerenderSet = new Set(reRenderOnChangeKeys || []);
    root.querySelectorAll('[data-ofield]').forEach(function (el) {
      var key = el.getAttribute('data-ofield');
      var type = el.getAttribute('data-otype') || 'text';
      var handler = function () {
        if (type === 'checkbox') {
          order[key] = !!el.checked;
        } else if (type === 'number') {
          order[key] = el.value === '' ? 0 : Number(el.value);
        } else {
          order[key] = el.value;
        }
        // Incoterm 变更时自动建议运费条款
        if (key === 'incoterm') {
          var inco = D.INCOTERMS.find(function (t) { return t.code === order.incoterm; });
          if (inco) order.freightTerm = inco.defaultFreight;
        }
        // 付款方式变更时自动更新默认单据清单
        if (key === 'paymentMethod') {
          if (!order.checklists) order.checklists = {};
          order.checklists.docChecklist = D.getDefaultDocChecklist(order.paymentMethod, order.incoterm);
          order.checklists.docChecklistMethod = order.paymentMethod;
        }
        refreshLiveCalculations(order);
        if (rerenderSet.has(key)) {
          renderEditorView(document.getElementById('main-view'));
        }
      };
      if (el.tagName === 'SELECT' || el.type === 'checkbox' || el.type === 'date') {
        el.onchange = handler;
      } else {
        el.oninput = handler;
      }
    });
  }

  function companyOptionsHtml(roleHint, selectedId) {
    var list = state.db.companies || [];
    var roleLabels = { seller: '卖方', agent: '代理', factory: '工厂' };
    return '<option value="">-- 请选择 --</option>' + list.map(function (c) {
      var mark = roleLabels[c.role] ? '[' + roleLabels[c.role] + '] ' : '';
      return '<option value="' + esc(c.id) + '"' + (c.id === selectedId ? ' selected' : '') + '>' + esc(mark + (c.nameCn || c.nameEn)) + '</option>';
    }).join('');
  }

  function customerOptionsHtml(selectedId) {
    var list = state.db.customers || [];
    return '<option value="">-- 请选择买家/客户 --</option>' + list.map(function (c) {
      return '<option value="' + esc(c.id) + '"' + (c.id === selectedId ? ' selected' : '') + '>' + esc(c.companyName + (c.country ? ' (' + c.country + ')' : '')) + '</option>';
    }).join('');
  }

  // Tab 1: 基本信息与交易方
  function renderEditorBasicTab(body, order) {
    var ent = D.resolveOrderEntities(order, state.db);
    body.innerHTML =
      '<div class="panel">' +
      '<div class="panel-header"><span>订单基础信息与贸易条款</span><span class="text-muted" style="font-weight:400;font-size:12px;">单据编号默认按「订单号-单据缩写」自动生成</span></div>' +
      '<div class="panel-body"><div class="form-grid">' +
      '<div class="field"><label>订单号 <span class="req">*</span></label><input class="input mono" data-ofield="orderNo" value="' + esc(order.orderNo) + '"></div>' +
      '<div class="field"><label>订单日期 <span class="req">*</span></label><input type="date" class="input" data-ofield="orderDate" value="' + esc(order.orderDate) + '"></div>' +
      '<div class="field"><label>订单状态</label><select class="select" data-ofield="status">' + D.ORDER_STATUSES.map(function (s) { return '<option value="' + esc(s) + '"' + (order.status === s ? ' selected' : '') + '>' + esc(s) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>报价 / PI 有效期</label><input type="date" class="input" data-ofield="validUntil" value="' + esc(order.validUntil) + '"></div>' +
      '<div class="field"><label>工厂交货日期</label><input type="date" class="input" data-ofield="deliveryDate" value="' + esc(order.deliveryDate) + '"></div>' +
      '<div class="field"><label>最迟装运日期 (ETD)</label><input type="date" class="input" data-ofield="shipmentDate" value="' + esc(order.shipmentDate) + '"></div>' +
      '<div class="field"><label>币种 Currency <span class="req">*</span></label><select class="select" data-ofield="currency">' + Object.keys(D.CURRENCIES).map(function (k) { var c = D.CURRENCIES[k]; return '<option value="' + k + '"' + (order.currency === k ? ' selected' : '') + '>' + k + ' (' + c.cnName + ')</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>手动汇率（换算人民币）</label><input type="number" step="0.0001" class="input" data-ofield="exchangeRate" data-otype="number" value="' + esc(order.exchangeRate) + '"></div>' +
      '<div class="field"><label>贸易术语 Incoterms 2020 <span class="req">*</span></label><select class="select" data-ofield="incoterm">' + D.INCOTERMS.map(function (t) { return '<option value="' + t.code + '"' + (order.incoterm === t.code ? ' selected' : '') + '>' + t.code + ' - ' + t.cn + '</option>'; }).join('') + '</select></div>' +
      '<div class="field col-span-3"><label>贸易术语指定地点（如 NINGBO, CHINA / LOS ANGELES, USA）</label><input class="input" data-ofield="incotermPlace" value="' + esc(order.incotermPlace) + '" placeholder="例如：LOS ANGELES, USA"></div>' +
      '</div></div></div>' +

      '<div class="panel">' +
      '<div class="panel-header"><span>交易各方（从基础资料库选用）</span><div class="toolbar"><button type="button" class="btn btn-xs btn-default" id="btn-jump-comp">维护公司资料</button><button type="button" class="btn btn-xs btn-default" id="btn-jump-cust">维护客户资料</button></div></div>' +
      '<div class="panel-body"><div class="form-grid form-grid-3">' +
      '<div class="field"><label>卖方 / 出口商 <span class="req">*</span></label><select class="select" data-ofield="sellerId">' + companyOptionsHtml('seller', order.sellerId) + '</select>' +
      '<div class="field-hint">' + (ent.seller ? esc(ent.seller.nameEn || ent.seller.nameCn) : '未选择') + '</div></div>' +
      '<div class="field"><label>代理外贸公司（选填）</label><select class="select" data-ofield="agentId">' + companyOptionsHtml('agent', order.agentId) + '</select>' +
      '<div class="field-hint">' + (ent.agent ? esc(ent.agent.nameCn) : '自营出口可留空') + '</div></div>' +
      '<div class="field"><label>生产工厂（采购/报检/送货单用）</label><select class="select" data-ofield="factoryId">' + companyOptionsHtml('factory', order.factoryId) + '</select>' +
      '<div class="field-hint">' + (ent.factory ? esc(ent.factory.nameCn) : '未选择') + '</div></div>' +
      '</div>' +

      '<hr style="border:none;border-top:1px solid #e2e7ee;margin:12px 0;">' +

      '<div class="form-grid form-grid-3">' +
      '<div class="field"><label>买家 / 客户 Buyer <span class="req">*</span></label><select class="select" data-ofield="buyerId">' + customerOptionsHtml(order.buyerId) + '</select>' +
      '<div class="field-hint" style="white-space:pre-line;">' + esc(ent.buyer ? (ent.buyer.address + '\n' + (ent.buyer.country || '')) : '请先选择买家') + '</div></div>' +

      '<div class="field"><label>收货人 Consignee <label class="checkbox-inline"><input type="checkbox" data-ofield="consigneeSameAsBuyer" data-otype="checkbox"' + (order.consigneeSameAsBuyer ? ' checked' : '') + '> 同买家</label></label>' +
      '<textarea class="textarea" data-ofield="consignee"' + (order.consigneeSameAsBuyer ? ' disabled' : '') + ' placeholder="若与买家不同，请取消勾选并填写收货人全称及地址">' + esc(order.consigneeSameAsBuyer ? ent.buyerBlock : order.consignee) + '</textarea></div>' +

      '<div class="field"><label>通知人 Notify Party <label class="checkbox-inline"><input type="checkbox" data-ofield="notifySameAsBuyer" data-otype="checkbox"' + (order.notifySameAsBuyer ? ' checked' : '') + '> 同收货人/买家</label></label>' +
      '<textarea class="textarea" data-ofield="notifyParty"' + (order.notifySameAsBuyer ? ' disabled' : '') + ' placeholder="若与收货人不同，请取消勾选并填写通知人信息">' + esc(order.notifySameAsBuyer ? 'SAME AS CONSIGNEE' : order.notifyParty) + '</textarea></div>' +
      '</div></div></div>';

    bindOrderFields(body, order, ['sellerId', 'agentId', 'factoryId', 'buyerId', 'consigneeSameAsBuyer', 'notifySameAsBuyer', 'currency']);
    document.getElementById('btn-jump-comp').onclick = function () { navigate('master-companies'); };
    document.getElementById('btn-jump-cust').onclick = function () { navigate('master-customers'); };
  }

  // Tab 2: 产品明细与包装箱规
  function renderEditorItemsTab(body, order) {
    var calc = D.calcOrder(order);
    var prodOptions = '<option value="">-- 从产品库快速选品添加到明细 --</option>' +
      (state.db.products || []).map(function (p) {
        return '<option value="' + esc(p.id) + '">' + esc((p.sku ? '[' + p.sku + '] ' : '') + (p.nameCn || p.nameEn) + ' (' + p.hsCode + ' / ' + p.defaultPrice + ')') + '</option>';
      }).join('');

    var rowsHtml = calc.items.map(function (ci, idx) {
      var it = ci.raw;
      var warns = [];
      if (ci.qtyMismatch) warns.push('箱数×每箱(' + ci.expectedQty + ')≠数量(' + ci.qty + ')');
      if (ci.weightError) warns.push('毛重<净重');
      return (
        '<tr>' +
        '<td class="text-center">' + (idx + 1) + '<br><button type="button" class="btn btn-xs btn-danger js-del-item" data-idx="' + idx + '" style="margin-top:4px;">删</button></td>' +
        '<td style="min-width:190px;">' +
        '<input type="text" placeholder="英文品名 (外销单据)" data-item-idx="' + idx + '" data-ifield="nameEn" value="' + esc(it.nameEn) + '">' +
        '<input type="text" placeholder="中文品名 (报关/采购/送货)" data-item-idx="' + idx + '" data-ifield="nameCn" value="' + esc(it.nameCn) + '" style="margin-top:3px;">' +
        '<input type="text" placeholder="规格型号 Spec" data-item-idx="' + idx + '" data-ifield="spec" value="' + esc(it.spec) + '" style="margin-top:3px;">' +
        '<input type="text" placeholder="报关申报要素（选填）" data-item-idx="' + idx + '" data-ifield="declarationElements" value="' + esc(it.declarationElements || '') + '" style="margin-top:3px;font-size:11px;">' +
        '</td>' +
        '<td style="min-width:96px;"><input type="text" class="mono" placeholder="HS编码" data-item-idx="' + idx + '" data-ifield="hsCode" value="' + esc(it.hsCode) + '"></td>' +
        '<td style="min-width:74px;"><input type="number" step="any" class="num-in" data-item-idx="' + idx + '" data-ifield="qty" data-itype="number" value="' + esc(it.qty) + '"><input type="text" placeholder="单位" data-item-idx="' + idx + '" data-ifield="unit" value="' + esc(it.unit || 'PCS') + '" style="margin-top:3px;text-align:center;"></td>' +
        '<td style="min-width:80px;"><input type="number" step="any" class="num-in" placeholder="外销单价" data-item-idx="' + idx + '" data-ifield="unitPrice" data-itype="number" value="' + esc(it.unitPrice) + '"><input type="number" step="any" class="num-in" placeholder="采购价RMB" title="工厂采购单价（人民币），用于国内采购单及开票资料单" data-item-idx="' + idx + '" data-ifield="purchasePriceCny" data-itype="number" value="' + esc(it.purchasePriceCny || 0) + '" style="margin-top:3px;background:#fffdf2;"></td>' +
        '<td class="calc-cell"><span id="line-amt-' + idx + '">' + D.formatMoney(ci.lineAmount) + '</span></td>' +
        '<td style="min-width:64px;"><input type="number" step="1" class="num-in" data-item-idx="' + idx + '" data-ifield="cartons" data-itype="number" value="' + esc(it.cartons) + '"></td>' +
        '<td style="min-width:64px;"><input type="number" step="any" class="num-in" data-item-idx="' + idx + '" data-ifield="qtyPerCarton" data-itype="number" value="' + esc(it.qtyPerCarton) + '"></td>' +
        '<td style="min-width:74px;"><input type="number" step="any" class="num-in" placeholder="每箱净重" data-item-idx="' + idx + '" data-ifield="nwPerCarton" data-itype="number" value="' + esc(it.nwPerCarton) + '"><input type="number" step="any" class="num-in" placeholder="每箱毛重" data-item-idx="' + idx + '" data-ifield="gwPerCarton" data-itype="number" value="' + esc(it.gwPerCarton) + '" style="margin-top:3px;"></td>' +
        '<td class="calc-cell"><div style="font-size:11px;color:#555;">净 <span id="line-nw-' + idx + '">' + D.formatWeight(ci.lineNW) + '</span></div><div>毛 <span id="line-gw-' + idx + '">' + D.formatWeight(ci.lineGW) + '</span></div></td>' +
        '<td><div class="dims-group">' +
        '<input type="number" step="any" class="num-in" title="长(cm)" placeholder="长" data-item-idx="' + idx + '" data-ifield="cartonL" data-itype="number" value="' + esc(it.cartonL) + '">' +
        '<input type="number" step="any" class="num-in" title="宽(cm)" placeholder="宽" data-item-idx="' + idx + '" data-ifield="cartonW" data-itype="number" value="' + esc(it.cartonW) + '">' +
        '<input type="number" step="any" class="num-in" title="高(cm)" placeholder="高" data-item-idx="' + idx + '" data-ifield="cartonH" data-itype="number" value="' + esc(it.cartonH) + '">' +
        '</div><div class="row-warn-note" id="line-warn-' + idx + '">' + esc(warns.join('；')) + '</div></td>' +
        '<td class="calc-cell"><span id="line-cbm-' + idx + '">' + D.formatCBM(ci.lineCBM) + '</span></td>' +
        '</tr>'
      );
    }).join('');

    body.innerHTML =
      '<div class="panel">' +
      '<div class="panel-header">' +
      '<span>产品明细与包装计算（单价列上方=外销单价 ' + esc(calc.currency) + '，下方浅黄框=工厂采购单价 RMB）</span>' +
      '<div class="toolbar">' +
      '<select id="pick-product-sel" class="select select-sm" style="width:280px;">' + prodOptions + '</select>' +
      '<button type="button" class="btn btn-sm btn-primary" id="btn-add-from-prod">按所选产品加一行</button>' +
      '<button type="button" class="btn btn-sm btn-default" id="btn-add-blank-item">+ 新增空白行</button>' +
      '</div>' +
      '</div>' +
      '<div class="panel-body table-scroll">' +
      '<table class="items-edit-table">' +
      '<thead><tr>' +
      '<th>#</th><th>中英文品名 / 规格 / 申报要素</th><th>HS 编码</th><th>数量 / 单位</th><th>外销单价<br>采购单价¥</th><th>行金额<br>(' + esc(calc.currency) + ')</th><th>箱数</th><th>每箱<br>数量</th><th>每箱净重<br>每箱毛重</th><th>行净/毛重<br>(KGS)</th><th>箱规 长×宽×高 (cm)</th><th>体积<br>(CBM)</th>' +
      '</tr></thead>' +
      '<tbody>' + rowsHtml + '</tbody>' +
      '</table>' +

      '<div class="amount-summary-grid">' +
      '<div class="panel" style="margin:0;">' +
      '<div class="panel-header">包装与采购汇总（自动实时计算）</div>' +
      '<div class="panel-body" style="padding:6px 10px;">' +
      '<table class="summary-kv">' +
      '<tr><td>总箱数 Total Cartons</td><td id="sum-pack-ctns">' + D.formatQty(calc.totalCartons) + ' CTNS</td></tr>' +
      '<tr><td>总净重 Total N.W.</td><td id="sum-pack-nw">' + D.formatWeight(calc.totalNW) + ' KGS</td></tr>' +
      '<tr><td>总毛重 Total G.W.</td><td id="sum-pack-gw">' + D.formatWeight(calc.totalGW) + ' KGS</td></tr>' +
      '<tr><td>总体积 Total CBM</td><td id="sum-pack-cbm">' + D.formatCBM(calc.totalCBM) + ' CBM</td></tr>' +
      '<tr><td>国内采购总金额（人民币，给工厂采购单）</td><td id="sum-po-cny">¥ ' + D.formatMoney(calc.purchaseTotalCny) + '</td></tr>' +
      '<tr><td>英文金额大写 (Amount in Words)</td><td style="text-align:left;font-size:11.5px;font-weight:600;" id="sum-words">' + esc(calc.amountInWords) + '</td></tr>' +
      '</table>' +
      '</div></div>' +

      '<div class="panel" style="margin:0;">' +
      '<div class="panel-header">订单金额核算汇总</div>' +
      '<div class="panel-body" style="padding:6px 10px;">' +
      '<table class="summary-kv">' +
      '<tr><td>货值小计 Subtotal</td><td id="sum-subtotal">' + esc(calc.currency) + ' ' + D.formatMoney(calc.subtotal) + '</td></tr>' +
      '<tr><td>折扣 Discount</td><td id="sum-discount">- ' + esc(calc.currency) + ' ' + D.formatMoney(calc.discountAmount) + '</td></tr>' +
      '<tr><td>运费 Freight</td><td id="sum-freight">' + esc(calc.currency) + ' ' + D.formatMoney(calc.freight) + '</td></tr>' +
      '<tr><td>保险费 Insurance</td><td id="sum-insurance">' + esc(calc.currency) + ' ' + D.formatMoney(calc.insurance) + '</td></tr>' +
      '<tr><td>其他费用 Other Charges</td><td id="sum-other">' + esc(calc.currency) + ' ' + D.formatMoney(calc.otherCharges) + '</td></tr>' +
      '<tr class="total-row"><td>订单总金额 TOTAL</td><td id="sum-total">' + esc(calc.currency) + ' ' + D.formatMoney(calc.totalAmount) + '</td></tr>' +
      '<tr><td>定金金额 / 尾款金额</td><td><span id="sum-deposit">' + esc(calc.currency) + ' ' + D.formatMoney(calc.depositAmount) + ' (' + calc.depositPercent + '%)</span> / <span id="sum-balance">' + esc(calc.currency) + ' ' + D.formatMoney(calc.balanceAmount) + '</span></td></tr>' +
      '<tr><td>人民币换算金额</td><td id="sum-cny">¥ ' + D.formatMoney(calc.cnyAmount) + '（汇率 ' + calc.exchangeRate + '）</td></tr>' +
      '</table>' +
      '</div></div>' +
      '</div>' +
      '</div></div>';

    // 绑定明细行输入事件（原地更新计算值，不重建DOM）
    body.querySelectorAll('[data-item-idx]').forEach(function (el) {
      el.oninput = function () {
        var idx = parseInt(el.getAttribute('data-item-idx'), 10);
        var field = el.getAttribute('data-ifield');
        var itype = el.getAttribute('data-itype');
        if (!order.items[idx]) return;
        order.items[idx][field] = itype === 'number' ? (el.value === '' ? 0 : Number(el.value)) : el.value;
        refreshLiveCalculations(order);
      };
    });

    body.querySelectorAll('.js-del-item').forEach(function (btn) {
      btn.onclick = function () {
        var idx = parseInt(btn.getAttribute('data-idx'), 10);
        if (order.items.length <= 1) {
          showToast('订单至少保留 1 行明细', 'warn');
          return;
        }
        order.items.splice(idx, 1);
        persist();
        renderEditorView(document.getElementById('main-view'));
      };
    });

    document.getElementById('btn-add-blank-item').onclick = function () {
      order.items.push({
        productId: '', nameEn: '', nameCn: '', spec: '', hsCode: '', declarationElements: '',
        qty: 0, unit: 'PCS', unitPrice: 0, purchasePriceCny: 0,
        cartons: 0, qtyPerCarton: 0, nwPerCarton: 0, gwPerCarton: 0, cartonL: 0, cartonW: 0, cartonH: 0
      });
      persist();
      renderEditorView(document.getElementById('main-view'));
    };

    document.getElementById('btn-add-from-prod').onclick = function () {
      var pid = document.getElementById('pick-product-sel').value;
      if (!pid) {
        showToast('请先在下拉框中选择一个产品', 'warn');
        return;
      }
      var p = state.db.products.find(function (x) { return x.id === pid; });
      if (!p) return;
      var defaultCtns = 10;
      var qpc = D.num(p.qtyPerCarton) || 1;
      order.items.push({
        productId: p.id,
        nameEn: p.nameEn || '',
        nameCn: p.nameCn || '',
        spec: p.spec || '',
        hsCode: p.hsCode || '',
        declarationElements: p.declarationElements || '',
        qty: defaultCtns * qpc,
        unit: p.unit || 'PCS',
        unitPrice: D.num(p.defaultPrice),
        purchasePriceCny: D.num(p.purchasePriceCny),
        cartons: defaultCtns,
        qtyPerCarton: qpc,
        nwPerCarton: D.num(p.nwPerCarton),
        gwPerCarton: D.num(p.gwPerCarton),
        cartonL: D.num(p.cartonL),
        cartonW: D.num(p.cartonW),
        cartonH: D.num(p.cartonH)
      });
      persist();
      showToast('已从产品库添加：' + (p.nameCn || p.nameEn), 'ok');
      renderEditorView(document.getElementById('main-view'));
    };
  }

  // Tab 3: 物流、装运与唛头
  function renderEditorLogisticsTab(body, order) {
    body.innerHTML =
      '<div class="panel"><div class="panel-header">港口、运输方式与唛头</div><div class="panel-body"><div class="form-grid">' +
      '<div class="field"><label>装运港 Port of Loading (英文) <span class="req">*</span></label><input class="input" data-ofield="portOfLoading" value="' + esc(order.portOfLoading) + '" placeholder="NINGBO, CHINA"></div>' +
      '<div class="field"><label>离境口岸 (中文，报关用)</label><input class="input" data-ofield="portOfLoadingCn" value="' + esc(order.portOfLoadingCn) + '" placeholder="宁波"></div>' +
      '<div class="field"><label>卸货港 Port of Discharge (英文) <span class="req">*</span></label><input class="input" data-ofield="portOfDischarge" value="' + esc(order.portOfDischarge) + '" placeholder="LOS ANGELES, USA"></div>' +
      '<div class="field"><label>指运港 (中文，报关用)</label><input class="input" data-ofield="portOfDischargeCn" value="' + esc(order.portOfDischargeCn) + '" placeholder="洛杉矶"></div>' +
      '<div class="field col-span-2"><label>最终目的地 Final Destination</label><input class="input" data-ofield="finalDestination" value="' + esc(order.finalDestination) + '"></div>' +
      '<div class="field"><label>运输方式</label><select class="select" data-ofield="transportMode">' + D.TRANSPORT_MODES.map(function (t) { return '<option value="' + esc(t.value) + '"' + (order.transportMode === t.value ? ' selected' : '') + '>' + esc(t.value) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>箱型箱量（订舱用）</label><input class="input" data-ofield="containerSpec" value="' + esc(order.containerSpec) + '" placeholder="例如：1 × 20GP / 1 × 40HQ / LCL"></div>' +
      '<div class="field"><label>运费条款 Freight Terms</label><select class="select" data-ofield="freightTerm"><option value="FREIGHT PREPAID"' + (order.freightTerm === 'FREIGHT PREPAID' ? ' selected' : '') + '>FREIGHT PREPAID (运费预付)</option><option value="FREIGHT COLLECT"' + (order.freightTerm === 'FREIGHT COLLECT' ? ' selected' : '') + '>FREIGHT COLLECT (运费到付)</option></select></div>' +
      '<div class="field"><label>委托报关 / 拖车（订舱托书用）</label><div style="display:flex;gap:14px;padding-top:5px;"><label class="checkbox-inline"><input type="checkbox" data-ofield="needCustomsBroker" data-otype="checkbox"' + (order.needCustomsBroker ? ' checked' : '') + '> 委托报关</label><label class="checkbox-inline"><input type="checkbox" data-ofield="needTrucking" data-otype="checkbox"' + (order.needTrucking ? ' checked' : '') + '> 委托拖车</label></div></div>' +
      '<div class="field col-span-2"><label>送货仓库地址（送货单用）</label><input class="input" data-ofield="deliveryWarehouse" value="' + esc(order.deliveryWarehouse) + '" placeholder="例如：宁波北仑监管仓库 B区"></div>' +
      '<div class="field col-span-2"><label>仓库联系人 / 电话（送货单用）</label><input class="input" data-ofield="deliveryContact" value="' + esc(order.deliveryContact) + '"></div>' +
      '<div class="field col-span-4"><label>唛头 Shipping Marks（多行文本，自动印在装箱单、发票、提单补料、大字唛头单）</label><textarea class="textarea mono" style="min-height:82px;" data-ofield="shippingMarks">' + esc(order.shippingMarks) + '</textarea></div>' +
      '</div></div></div>' +

      '<div class="panel"><div class="panel-header">出运后补填信息（订舱/装柜/船公司签单后回填，本系统不造假号）</div><div class="panel-body"><div class="form-grid">' +
      '<div class="field"><label>船名航次 Vessel / Voyage</label><input class="input" data-ofield="vesselVoyage" value="' + esc(order.vesselVoyage) + '" placeholder="例如：COSCO XXX V.123E"></div>' +
      '<div class="field"><label>提单号 B/L No.</label><input class="input mono" data-ofield="blNo" value="' + esc(order.blNo) + '" placeholder="出运后由船公司签发填入"></div>' +
      '<div class="field"><label>柜号 Container No.</label><input class="input mono" data-ofield="containerNo" value="' + esc(order.containerNo) + '" placeholder="装柜后填入"></div>' +
      '<div class="field"><label>封条号 Seal No.</label><input class="input mono" data-ofield="sealNo" value="' + esc(order.sealNo) + '" placeholder="装柜后填入"></div>' +
      '</div></div></div>';

    bindOrderFields(body, order, []);
  }

  // Tab 4: 付款、费用、采购与内部佣金
  function renderEditorFinanceTab(body, order) {
    var calc = D.calcOrder(order);
    body.innerHTML =
      '<div class="panel"><div class="panel-header">付款条件与收款进度</div><div class="panel-body"><div class="form-grid">' +
      '<div class="field"><label>付款方式 Payment Method</label><select class="select" data-ofield="paymentMethod">' + D.PAYMENT_METHODS.map(function (pm) { return '<option value="' + pm + '"' + (order.paymentMethod === pm ? ' selected' : '') + '>' + pm + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>定金比例 (%)（T/T 用）</label><input type="number" step="1" min="0" max="100" class="input" data-ofield="depositPercent" data-otype="number" value="' + esc(order.depositPercent) + '"></div>' +
      '<div class="field col-span-2"><label>尾款条件（英文，印在 PI/合同/发票）</label><input class="input" data-ofield="balanceTerms" value="' + esc(order.balanceTerms) + '" placeholder="70% balance against copy of B/L within 7 days"></div>' +
      '<div class="field col-span-2"><label>付款自由补充说明（英文）</label><input class="input" data-ofield="paymentNotes" value="' + esc(order.paymentNotes) + '"></div>' +
      '<div class="field"><label>已收买方货款 (' + esc(calc.currency) + ')（对账单/付款通知用）</label><input type="number" step="any" class="input" data-ofield="paidAmount" data-otype="number" value="' + esc(order.paidAmount) + '"></div>' +
      '<div class="field"><label>未收余额（自动计算）</label><div class="input" style="background:#f3f6f9;font-weight:700;" id="fin-unpaid-preview">' + esc(calc.currency) + ' ' + D.formatMoney(calc.unpaidAmount) + '</div></div>' +
      '</div>' +
      '<div style="margin-top:10px;padding-top:10px;border-top:1px dashed #cfd6df;"><div style="font-weight:700;font-size:12px;margin-bottom:6px;color:#334155;">信用证 L/C 信息（付款方式为 L/C 时填写，用于 L/C 核对表与汇票）</div>' +
      '<div class="form-grid">' +
      '<div class="field"><label>信用证号 L/C No.</label><input class="input mono" data-ofield="lcNo" value="' + esc(order.lcNo) + '"></div>' +
      '<div class="field"><label>开证行 Issuing Bank</label><input class="input" data-ofield="lcIssuingBank" value="' + esc(order.lcIssuingBank) + '"></div>' +
      '<div class="field"><label>开证日期</label><input type="date" class="input" data-ofield="lcIssueDate" value="' + esc(order.lcIssueDate) + '"></div>' +
      '<div class="field"><label>信用证有效期</label><input type="date" class="input" data-ofield="lcExpiryDate" value="' + esc(order.lcExpiryDate) + '"></div>' +
      '</div></div></div></div>' +

      '<div class="panel"><div class="panel-header">折扣、运费、保险费与其他费用（自动计入订单总金额）</div><div class="panel-body"><div class="form-grid">' +
      '<div class="field"><label>折扣方式</label><select class="select" data-ofield="discountType"><option value="amount"' + (order.discountType === 'amount' ? ' selected' : '') + '>固定金额 (' + esc(calc.currency) + ')</option><option value="percent"' + (order.discountType === 'percent' ? ' selected' : '') + '>按货值小计比例 (%)</option></select></div>' +
      '<div class="field"><label>折扣值</label><input type="number" step="any" class="input" data-ofield="discountValue" data-otype="number" value="' + esc(order.discountValue) + '"></div>' +
      '<div class="field"><label>运费 Freight (' + esc(calc.currency) + ')</label><input type="number" step="any" class="input" data-ofield="freight" data-otype="number" value="' + esc(order.freight) + '"></div>' +
      '<div class="field"><label>保险费 Insurance (' + esc(calc.currency) + ')</label><input type="number" step="any" class="input" data-ofield="insurance" data-otype="number" value="' + esc(order.insurance) + '"></div>' +
      '<div class="field"><label>其他费用 (' + esc(calc.currency) + ')</label><input type="number" step="any" class="input" data-ofield="otherCharges" data-otype="number" value="' + esc(order.otherCharges) + '"></div>' +
      '<div class="field col-span-3"><label>其他费用英文说明（印在发票上）</label><input class="input" data-ofield="otherChargesLabel" value="' + esc(order.otherChargesLabel) + '" placeholder="Other Charges / Documentation Fee"></div>' +
      '</div></div></div>' +

      '<div class="panel"><div class="panel-header">国内采购与开票设置（用于国内采购单、增值税开票资料单）</div><div class="panel-body"><div class="form-grid">' +
      '<div class="field col-span-2"><label>采购含税 / 票种标注</label><input class="input" data-ofield="poTaxIncluded" value="' + esc(order.poTaxIncluded) + '" placeholder="含税（13%增值税专用发票） / 不含税"></div>' +
      '<div class="field"><label>增值税税率 (%)</label><input type="number" step="1" class="input" data-ofield="poTaxRate" data-otype="number" value="' + esc(order.poTaxRate) + '"></div>' +
      '<div class="field"><label>采购总金额（人民币，明细自动汇总）</label><div class="input" style="background:#f3f6f9;font-weight:700;">¥ ' + D.formatMoney(calc.purchaseTotalCny) + '</div></div>' +
      '<div class="field col-span-4"><label>国内采购付款条件</label><input class="input" data-ofield="poPaymentTerms" value="' + esc(order.poPaymentTerms) + '"></div>' +
      '</div></div></div>' +

      '<div class="internal-box">' +
      '<div class="internal-box-title">【内部机密区】佣金核算（系统严格隔离：绝不会出现在任何给买家的报价/PI/合同/发票/装箱单中，仅出现在 18 号「佣金结算单」）</div>' +
      '<div class="form-grid">' +
      '<div class="field"><label>佣金计算方式</label><select class="select" data-ofield="commissionType"><option value="percent"' + (order.commissionType === 'percent' ? ' selected' : '') + '>按所选基数比例 (%)</option><option value="amount"' + (order.commissionType === 'amount' ? ' selected' : '') + '>固定金额 (' + esc(calc.currency) + ')</option></select></div>' +
      '<div class="field"><label>佣金计算基数（仅比例）</label><select class="select" data-ofield="commissionBase"><option value="total">订单总额</option><option value="goods"'+(order.commissionBase==='goods'?' selected':'')+'>货值小计（折扣前，不含附加费）</option></select></div>' +
      '<div class="field"><label>佣金比例(%) 或 金额</label><input type="number" step="any" class="input" data-ofield="commissionValue" data-otype="number" value="' + esc(order.commissionValue) + '"></div>' +
      '<div class="field"><label>佣金支付方</label><select class="select" data-ofield="commissionPayer">' + ['工厂', '代理', '买家'].map(function (p) { return '<option value="' + p + '"' + (order.commissionPayer === p ? ' selected' : '') + '>' + p + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>佣金结算状态</label><select class="select" data-ofield="commissionStatus">' + ['未结算', '已申请', '已结算'].map(function (s) { return '<option value="' + s + '"' + (order.commissionStatus === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div>' +
      '<div class="field col-span-2"><label>收佣方 / 业务员</label><input class="input" data-ofield="commissionRecipient" value="' + esc(order.commissionRecipient) + '"></div>' +
      '<div class="field col-span-2"><label>自动计算应付佣金（仅内部显示）</label><div class="input" style="background:#fff;border-color:#e5a1a1;color:#991b1b;font-weight:700;" id="fin-comm-preview">' + esc(calc.currency) + ' ' + D.formatMoney(calc.commissionAmount) + '（折合人民币 ¥ ' + D.formatMoney(calc.commissionCny) + '）</div></div>' +
      '<div class="field col-span-4"><label>内部佣金备注</label><input class="input" data-ofield="commissionNotes" value="' + esc(order.commissionNotes) + '"></div>' +
      '</div></div>';

    bindOrderFields(body, order, ['discountType', 'commissionType', 'commissionBase', 'paymentMethod']);
  }

  // Tab 5: 报关 / CO / 报检 / 投保参数
  function renderEditorCustomsTab(body, order) {
    var calc = D.calcOrder(order);
    body.innerHTML =
      '<div class="panel"><div class="panel-header">报关资料单、原产地证、报检及投保参数（官方类单据均自动标注「资料单/草稿，非官方签发」）</div><div class="panel-body"><div class="form-grid">' +
      '<div class="field"><label>出境关别（如 宁波海关/青岛海关）</label><input class="input" data-ofield="customsPort" value="' + esc(order.customsPort) + '"></div>' +
      '<div class="field"><label>监管方式</label><input class="input" data-ofield="supervisionMode" value="' + esc(order.supervisionMode) + '"></div>' +
      '<div class="field"><label>征免性质</label><input class="input" data-ofield="exemptionNature" value="' + esc(order.exemptionNature) + '"></div>' +
      '<div class="field"><label>包装种类（如木箱、托盘）</label><input class="input" data-ofield="packageTypeCn" value="' + esc(order.packageTypeCn) + '"></div>' +
      '<div class="field col-span-2"><label>原产地证申请类型（13号单据用）</label><select class="select" data-ofield="coType">' + D.CO_TYPES.map(function (c) { return '<option value="' + esc(c) + '"' + (order.coType === c ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field col-span-2"><label>法定商检（14号报检资料单用）</label><div style="padding-top:5px;"><label class="checkbox-inline"><input type="checkbox" data-ofield="needStatutoryInspection" data-otype="checkbox"' + (order.needStatutoryInspection ? ' checked' : '') + '> 勾选表示本批货物涉及出口法定检验检疫（监管条件含 B）</label></div></div>' +
      '<div class="field"><label>投保加成比例 (%)（默认 CIF×110%，可改）</label><input type="number" step="1" class="input" data-ofield="insuranceRatePct" data-otype="number" value="' + esc(order.insuranceRatePct || 110) + '"></div>' +
      '<div class="field col-span-3"><label>自动计算投保金额（15号投保单资料）</label><div class="input" style="background:#f3f6f9;font-weight:700;" id="cus-insured-preview">' + esc(calc.currency) + ' ' + D.formatMoney(calc.insuredAmount) + '（' + esc(calc.insuredAmountWords) + '）</div></div>' +
      '<div class="field col-span-4"><label>投保险别 Coverage / Risks</label><input class="input" data-ofield="insuranceRisks" value="' + esc(order.insuranceRisks) + '"></div>' +
      '</div></div></div>';

    bindOrderFields(body, order, []);
  }

  // Tab 6: 中英文备注
  function renderEditorRemarksTab(body, order) {
    var hasLeak = order.printEnRemarks && /(commission|\bcomm\.?\b|kickback|rebate|佣金|回扣|返点)/i.test(order.enRemarks || '');
    body.innerHTML =
      '<div class="panel"><div class="panel-header">订单中英文备注</div><div class="panel-body"><div class="form-grid form-grid-2">' +
      '<div class="field"><label>中文内部备注（仅内部留档，不印在英文买方单据上）</label><textarea class="textarea" style="min-height:110px;" data-ofield="cnRemarks">' + esc(order.cnRemarks) + '</textarea></div>' +
      '<div class="field">' +
      '<label>英文单据备注 <label class="checkbox-inline"><input type="checkbox" data-ofield="printEnRemarks" data-otype="checkbox"' + (order.printEnRemarks ? ' checked' : '') + '> 勾选：印在报价/PI/合同/发票/箱单上</label></label>' +
      '<textarea class="textarea" style="min-height:110px;" data-ofield="enRemarks">' + esc(order.enRemarks) + '</textarea>' +
      (hasLeak ? '<div class="text-danger" style="font-size:12px;font-weight:700;margin-top:4px;">高危警告：英文备注包含疑似「佣金/commission」字样且已勾选打印，将泄露给买方！请立即删除相关字样！</div>' : '<div class="field-hint">提示：英文备注严禁写入佣金/回扣等内部信息，一致性检查会自动拦截提醒。</div>') +
      '</div>' +
      '</div></div></div>';

    bindOrderFields(body, order, ['printEnRemarks']);
  }

  /* ========================================================================
     视图 3: 一致性检查页
     ======================================================================== */
  function renderCheckView(container) {
    var order = getActiveOrder();
    if (!order) {
      container.innerHTML = '<div class="empty-state">当前无订单，请先新建订单。</div>';
      return;
    }

    var res = D.runConsistencyCheck(order, state.db);
    var orderSelectHtml =
      '<select id="check-order-switch" class="select select-sm" style="width:265px;">' +
      state.db.orders.map(function (o) {
        return '<option value="' + esc(o.id) + '"' + (o.id === order.id ? ' selected' : '') + '>' + esc(o.orderNo) + (o.isSample ? ' [SAMPLE]' : '') + '</option>';
      }).join('') +
      '</select>';

    function renderIssueItems(list, defaultOpen) {
      if (!list.length) return '';
      return list.map(function (item) {
        var tagClass = item.severity === 'red' ? 'tag-red' : (item.severity === 'yellow' ? 'tag-yellow' : 'tag-green');
        var tagLabel = item.severity === 'red' ? '红灯 · 错误' : (item.severity === 'yellow' ? '黄灯 · 提醒' : '绿灯 · 通过');
        return (
          '<details class="check-item sev-' + item.severity + '"' + (defaultOpen ? ' open' : '') + '>' +
          '<summary>' +
          '<div class="check-item-left"><span class="tag ' + tagClass + '">' + tagLabel + '</span><strong>[' + esc(item.category) + '] ' + esc(item.title) + '</strong></div>' +
          (item.targetTab ? '<button type="button" class="btn btn-xs btn-primary js-fix-jump" data-tab="' + esc(item.targetTab) + '">去修正 →</button>' : '<span class="text-muted" style="font-size:11px;">展开详情</span>') +
          '</summary>' +
          '<div class="check-detail">' +
          '<div style="white-space:pre-line;">' + esc(item.detail) + '</div>' +
          (item.affectedDocs && item.affectedDocs.length ? '<div class="check-affected">影响单据：' + esc(item.affectedDocs.join('、')) + '</div>' : '') +
          '</div>' +
          '</details>'
        );
      }).join('');
    }

    var matrixRows = res.byDocType.map(function (g) {
      var st = g.missingRed.length > 0
        ? '<span class="tag tag-red">缺必填 ' + g.missingRed.length + ' 项</span>'
        : (g.missingYellow.length > 0 ? '<span class="tag tag-yellow">待补 ' + g.missingYellow.length + ' 项</span>' : '<span class="tag tag-green">字段齐备</span>');
      return (
        '<tr>' +
        '<td><strong>' + esc(g.groupName) + '</strong></td>' +
        '<td class="text-center">' + st + '</td>' +
        '<td>' + (g.missingRed.length ? '<span class="text-danger">' + esc(g.missingRed.join('、')) + '</span>' : '<span class="text-ok">无</span>') + '</td>' +
        '<td>' + (g.missingYellow.length ? '<span class="text-warn">' + esc(g.missingYellow.join('、')) + '</span>' : '<span class="text-muted">无</span>') + '</td>' +
        '<td class="text-right"><button type="button" class="btn btn-xs btn-default js-fix-jump" data-tab="' + esc(g.targetTab) + '">前往完善</button></td>' +
        '</tr>'
      );
    }).join('');

    container.innerHTML =
      '<div class="page-header">' +
      '<h1 class="page-title">单据前一致性检查 ' + orderSelectHtml + '</h1>' +
      '<div class="toolbar">' +
      '<button type="button" class="btn btn-sm btn-default" id="btn-chk-edit">返回编辑订单</button>' +
      '<button type="button" class="btn btn-sm btn-success" id="btn-chk-docs">进入单据中心 (24张) →</button>' +
      '</div>' +
      '</div>' +

      '<div class="stats-strip">' +
      '<div class="stat-box stat-danger"><div class="stat-label">红灯 · 严重错误 / 逻辑冲突</div><div class="stat-value text-danger">' + res.summary.red + ' 项</div><div class="stat-sub">' + (res.summary.red > 0 ? '建议修复后再打印正式单据' : '无逻辑错误，可安心制单') + '</div></div>' +
      '<div class="stat-box stat-warn"><div class="stat-label">黄灯 · 警告 / 建议完善</div><div class="stat-value text-warn">' + res.summary.yellow + ' 项</div><div class="stat-sub">部分单据可选字段或出运后补填项</div></div>' +
      '<div class="stat-box stat-ok"><div class="stat-label">绿灯 · 已通过核心校验</div><div class="stat-value text-ok">' + res.summary.green + ' 项</div><div class="stat-sub">HS、箱数数量、净毛重、金额、日期、佣金隔离</div></div>' +
      '</div>' +

      '<div class="panel">' +
      '<div class="panel-header"><span>红/黄灯明细检查结果（点击条目可展开/折叠，右侧可直达修正位置）</span></div>' +
      '<div class="panel-body">' +
      (res.errors.length === 0 && res.warnings.length === 0
        ? '<div class="tag tag-green" style="padding:8px 12px;font-size:13px;">全部检查项均已通过，未发现红灯错误或黄灯警告！</div>'
        : '<div class="check-list">' + renderIssueItems(res.errors, true) + renderIssueItems(res.warnings, true) + '</div>') +
      '</div></div>' +

      '<div class="panel">' +
      '<div class="panel-header"><span>按 5 大单据分组的字段完整度核对表</span></div>' +
      '<div class="table-scroll"><table class="data-table">' +
      '<thead><tr><th>单据分组</th><th class="text-center">状态</th><th>缺失必填项（红灯）</th><th>建议补充项（黄灯）</th><th class="text-right">操作</th></tr></thead>' +
      '<tbody>' + matrixRows + '</tbody>' +
      '</table></div></div>' +

      '<div class="panel">' +
      '<div class="panel-header"><span>已通过的校验项目（' + res.passed.length + ' 项）</span></div>' +
      '<div class="panel-body"><div class="check-list">' + renderIssueItems(res.passed, false) + '</div></div>' +
      '</div>';

    document.getElementById('check-order-switch').onchange = function (e) {
      state.activeOrderId = e.target.value;
      render();
    };
    document.getElementById('btn-chk-edit').onclick = function () { navigate('editor'); };
    document.getElementById('btn-chk-docs').onclick = function () { navigate('docs'); };
    container.querySelectorAll('.js-fix-jump').forEach(function (btn) {
      btn.onclick = function (e) {
        e.preventDefault();
        e.stopPropagation();
        navigate('editor', { editorTab: btn.getAttribute('data-tab') });
      };
    });
  }

  /* ========================================================================
     视图 4: 单据中心（24 张单据分组预览 + 自定义单据号 + A4 打印）
     ======================================================================== */
  function renderDocsView(container) {
    var order = getActiveOrder();
    if (!order) {
      container.innerHTML = '<div class="empty-state">当前无订单，请先新建订单后再生成单据。</div>';
      return;
    }

    var meta = Docs.getDocMeta(state.activeDocId);
    var curDocNo = Docs.getDocNo(order, meta.id);
    var chk = D.runConsistencyCheck(order, state.db);

    var orderSelectHtml =
      '<select id="docs-order-switch" class="select select-sm" style="width:265px;">' +
      state.db.orders.map(function (o) {
        return '<option value="' + esc(o.id) + '"' + (o.id === order.id ? ' selected' : '') + '>' + esc(o.orderNo) + (o.isSample ? ' [SAMPLE]' : '') + '</option>';
      }).join('') +
      '</select>';

    // 左侧 5 大分组 24 张单据导航
    var navHtml = D.DOC_GROUPS.map(function (grp) {
      var docs = D.DOC_LIST.filter(function (d) { return d.group === grp.id; });
      return (
        '<div class="doc-group-header"><span>' + esc(grp.title) + '</span><span>' + docs.length + '</span></div>' +
        docs.map(function (d) {
          var activeCls = d.id === meta.id ? ' active' : '';
          var flag = d.isInternal
            ? '<span class="doc-nav-flag flag-internal">内部</span>'
            : (d.isOfficialDraft ? '<span class="doc-nav-flag flag-draft">草稿</span>' : '');
          return (
            '<button type="button" class="doc-nav-btn' + activeCls + '" data-doc-id="' + d.id + '">' +
            '<span class="doc-nav-num">' + String(d.num).padStart(2, '0') + '</span>' +
            '<span class="doc-nav-name" title="' + esc(d.titleCn + ' / ' + d.titleEn) + '">' + esc(d.titleCn) + '</span>' +
            flag +
            '</button>'
          );
        }).join('')
      );
    }).join('');

    // 针对特定单据的快捷参数栏（打印自动隐藏）
    var inlineCtrlHtml = '';
    if (meta.id === 'CO') {
      inlineCtrlHtml =
        '<div class="doc-inline-controls no-print">' +
        '<strong>原产地证类型切换：</strong>' +
        '<select id="inline-co-type" class="select select-sm" style="width:220px;">' +
        D.CO_TYPES.map(function (t) { return '<option value="' + esc(t) + '"' + (order.coType === t ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') +
        '</select>' +
        '<span class="text-muted">切换后同步保存到订单并实时更新单据</span>' +
        '</div>';
    } else if (meta.id === 'INS') {
      inlineCtrlHtml =
        '<div class="doc-inline-controls no-print">' +
        '<label class="checkbox-inline"><input type="checkbox" id="inline-ins-stat"' + (order.needStatutoryInspection ? ' checked' : '') + '> <strong>勾选：本批货物需要法定商检（监管条件含 B）</strong></label>' +
        '</div>';
    } else if (meta.id === 'INSU') {
      inlineCtrlHtml =
        '<div class="doc-inline-controls no-print">' +
        '<strong>投保加成比例（%）：</strong>' +
        '<input type="number" id="inline-insu-pct" class="input input-sm" style="width:86px;" value="' + esc(order.insuranceRatePct || 110) + '" step="1" min="100">' +
        '<span class="text-muted">默认 CIF × 110%，修改后自动重算投保金额与英文大写</span>' +
        '</div>';
    } else if (meta.id === 'PR') {
      var purp = (order.docOptions && order.docOptions.prPurpose) || 'balance';
      inlineCtrlHtml =
        '<div class="doc-inline-controls no-print">' +
        '<strong>本次请款用途：</strong>' +
        '<select id="inline-pr-purpose" class="select select-sm" style="width:230px;">' +
        '<option value="deposit"' + (purp === 'deposit' ? ' selected' : '') + '>定金请款 (' + D.num(order.depositPercent) + '%)</option>' +
        '<option value="balance"' + (purp === 'balance' ? ' selected' : '') + '>尾款请款 (' + D.round2(100 - D.num(order.depositPercent)) + '%)</option>' +
        '<option value="unpaid"' + (purp === 'unpaid' ? ' selected' : '') + '>当前未收余额 (总金额 - 已收款)</option>' +
        '<option value="full"' + (purp === 'full' ? ' selected' : '') + '>订单全额 (100%)</option>' +
        '</select>' +
        '</div>';
    } else if (meta.id === 'CHK') {
      inlineCtrlHtml =
        '<div class="doc-inline-controls no-print">' +
        '<span>当前付款方式：<strong>' + esc(order.paymentMethod) + '</strong></span>' +
        '<button type="button" class="btn btn-xs btn-default" id="inline-chk-reset">按付款方式重置默认应交单据</button>' +
        '<span class="text-muted">表格内的勾选、份数、备注可直接编辑并自动保存</span>' +
        '</div>';
    } else if (meta.id === 'BOE') {
      var curTenor = (order.docOptions && order.docOptions.boeTenor) || 'AT SIGHT';
      inlineCtrlHtml =
        '<div class="doc-inline-controls no-print">' +
        '<strong>汇票期限 Tenor：</strong>' +
        '<input type="text" id="inline-boe-tenor" class="input input-sm" style="width:220px;" value="' + esc(curTenor) + '" placeholder="AT SIGHT / AT 60 DAYS AFTER SIGHT">' +
        '<button type="button" class="btn btn-xs btn-default js-boe-preset" data-val="AT SIGHT">即期 AT SIGHT</button>' +
        '<button type="button" class="btn btn-xs btn-default js-boe-preset" data-val="AT 30 DAYS AFTER SIGHT">30天远期</button>' +
        '<button type="button" class="btn btn-xs btn-default js-boe-preset" data-val="AT 60 DAYS AFTER B/L DATE">提单日后60天</button>' +
        '</div>';
    }

    container.innerHTML =
      '<div class="page-header no-print">' +
      '<h1 class="page-title">单据中心（24张） ' + orderSelectHtml + '</h1>' +
      '<div class="toolbar">' +
      (chk.summary.red > 0
        ? '<button type="button" class="btn btn-sm btn-danger" id="btn-doc-goto-check">发现 ' + chk.summary.red + ' 处红灯错误，点此查看</button>'
        : '<button type="button" class="btn btn-sm btn-default" id="btn-doc-goto-check">一致性检查：通过</button>') +
      '<button type="button" class="btn btn-sm btn-default" id="btn-doc-goto-edit">修改订单数据</button>' +
      '</div>' +
      '</div>' +

      '<div class="docs-workspace">' +
      '<div class="doc-nav-panel no-print">' + navHtml + '</div>' +
      '<div class="doc-preview-column">' +
      '<div class="doc-toolbar no-print">' +
      '<div class="doc-toolbar-left">' +
      '<strong>' + String(meta.num).padStart(2, '0') + '. ' + esc(meta.titleCn) + '</strong>' +
      '<span class="text-muted">(' + esc(meta.titleEn) + ')</span>' +
      (meta.isOfficialDraft ? '<span class="tag tag-draft">资料单/草稿，非官方签发</span>' : '') +
      (meta.isInternal ? '<span class="tag tag-internal">内部机密 · 严禁发给买家</span>' : '') +
      '</div>' +
      '<div class="toolbar">' +
      '<label style="font-size:12px;">单据编号：</label>' +
      '<input type="text" id="doc-no-edit" class="input input-sm doc-no-input" value="' + esc(curDocNo) + '">' +
      '<button type="button" class="btn btn-xs btn-default" id="btn-doc-no-reset" title="恢复为 订单号-缩写">重置</button>' +
      '<button type="button" class="btn btn-sm btn-primary" id="btn-print-doc">打印 / 另存为 PDF (A4)</button>' +
      '</div>' +
      '</div>' +

      inlineCtrlHtml +

      '<div class="doc-preview-stage" id="doc-preview-stage">' +
      Docs.renderDocument(meta.id, order, state.db) +
      '</div>' +
      '</div>' +
      '</div>';

    // 绑定事件
    document.getElementById('docs-order-switch').onchange = function (e) {
      state.activeOrderId = e.target.value;
      render();
    };
    document.getElementById('btn-doc-goto-check').onclick = function () { navigate('check'); };
    document.getElementById('btn-doc-goto-edit').onclick = function () { navigate('editor'); };
    document.getElementById('btn-print-doc').onclick = function () {
      var prevTitle = document.title;
      document.title = Docs.getDocNo(order, meta.id) + '_' + meta.titleCn;
      global.print();
      setTimeout(function () { document.title = prevTitle; }, 400);
    };

    container.querySelectorAll('.doc-nav-btn').forEach(function (btn) {
      btn.onclick = function () {
        state.activeDocId = btn.getAttribute('data-doc-id');
        renderDocsView(container);
      };
    });

    var docNoInput = document.getElementById('doc-no-edit');
    docNoInput.onchange = function () {
      if (!order.docNos) order.docNos = {};
      order.docNos[meta.id] = docNoInput.value.trim();
      persist();
      document.getElementById('doc-preview-stage').innerHTML = Docs.renderDocument(meta.id, order, state.db);
      bindPreviewChecklistEvents(order);
    };
    document.getElementById('btn-doc-no-reset').onclick = function () {
      if (order.docNos) delete order.docNos[meta.id];
      persist();
      renderDocsView(container);
    };

    // 快捷控件事件
    var coSel = document.getElementById('inline-co-type');
    if (coSel) {
      coSel.onchange = function () {
        order.coType = coSel.value;
        persist();
        document.getElementById('doc-preview-stage').innerHTML = Docs.renderDocument(meta.id, order, state.db);
      };
    }
    var insStat = document.getElementById('inline-ins-stat');
    if (insStat) {
      insStat.onchange = function () {
        order.needStatutoryInspection = !!insStat.checked;
        persist();
        document.getElementById('doc-preview-stage').innerHTML = Docs.renderDocument(meta.id, order, state.db);
      };
    }
    var insuPct = document.getElementById('inline-insu-pct');
    if (insuPct) {
      insuPct.oninput = function () {
        order.insuranceRatePct = D.num(insuPct.value) || 110;
        persist();
        document.getElementById('doc-preview-stage').innerHTML = Docs.renderDocument(meta.id, order, state.db);
      };
    }
    var prSel = document.getElementById('inline-pr-purpose');
    if (prSel) {
      prSel.onchange = function () {
        if (!order.docOptions) order.docOptions = {};
        order.docOptions.prPurpose = prSel.value;
        persist();
        document.getElementById('doc-preview-stage').innerHTML = Docs.renderDocument(meta.id, order, state.db);
      };
    }
    var chkReset = document.getElementById('inline-chk-reset');
    if (chkReset) {
      chkReset.onclick = function () {
        if (!order.checklists) order.checklists = {};
        order.checklists.docChecklist = D.getDefaultDocChecklist(order.paymentMethod, order.incoterm);
        order.checklists.docChecklistMethod = order.paymentMethod;
        persist();
        renderDocsView(container);
        showToast('已按 ' + order.paymentMethod + ' 重置交单清单', 'ok');
      };
    }
    var boeIn = document.getElementById('inline-boe-tenor');
    if (boeIn) {
      boeIn.oninput = function () {
        if (!order.docOptions) order.docOptions = {};
        order.docOptions.boeTenor = boeIn.value;
        persist();
        document.getElementById('doc-preview-stage').innerHTML = Docs.renderDocument(meta.id, order, state.db);
      };
      container.querySelectorAll('.js-boe-preset').forEach(function (b) {
        b.onclick = function () {
          boeIn.value = b.getAttribute('data-val');
          boeIn.oninput();
        };
      });
    }

    bindPreviewChecklistEvents(order);
  }

  function bindPreviewChecklistEvents(order) {
    var stage = document.getElementById('doc-preview-stage');
    if (!stage) return;

    function ensureChecklists() {
      if (!order.checklists) order.checklists = {};
      if (!Array.isArray(order.checklists.taxRefund)) order.checklists.taxRefund = D.getDefaultTaxRefundChecklist();
      if (!Array.isArray(order.checklists.docChecklist)) order.checklists.docChecklist = D.getDefaultDocChecklist(order.paymentMethod, order.incoterm);
      if (!Array.isArray(order.checklists.lcChecklist)) order.checklists.lcChecklist = D.getDefaultLcChecklist();
    }

    stage.querySelectorAll('.js-tax-field').forEach(function (el) {
      var handler = function () {
        ensureChecklists();
        var idx = parseInt(el.getAttribute('data-idx'), 10);
        var field = el.getAttribute('data-field');
        order.checklists.taxRefund[idx][field] = el.value;
        var printSpan = el.parentNode.querySelector('.print-only-val');
        if (printSpan) {
          printSpan.textContent = field === 'status'
            ? (el.value === '已备齐' ? '☑ 已备齐' : (el.value === '待补' ? '☐ 待补' : '— 不适用'))
            : (el.value || '-');
        }
        persist();
      };
      if (el.tagName === 'SELECT') el.onchange = handler; else el.oninput = handler;
    });

    stage.querySelectorAll('.js-chk-field').forEach(function (el) {
      var handler = function () {
        ensureChecklists();
        var idx = parseInt(el.getAttribute('data-idx'), 10);
        var field = el.getAttribute('data-field');
        var val = el.type === 'checkbox' ? !!el.checked : el.value;
        order.checklists.docChecklist[idx][field] = val;
        var printSpan = el.parentNode.querySelector('.print-only-val');
        if (printSpan) {
          printSpan.textContent = el.type === 'checkbox' ? (val ? '☑' : '☐') : val;
        }
        persist();
      };
      if (el.type === 'checkbox') el.onchange = handler; else el.oninput = handler;
    });

    stage.querySelectorAll('.js-lcc-field').forEach(function (el) {
      var handler = function () {
        ensureChecklists();
        var idx = parseInt(el.getAttribute('data-idx'), 10);
        var field = el.getAttribute('data-field');
        order.checklists.lcChecklist[idx][field] = el.value;
        var printSpan = el.parentNode.querySelector('.print-only-val');
        if (printSpan) printSpan.textContent = el.value || '-';
        persist();
      };
      if (el.tagName === 'SELECT') el.onchange = handler; else el.oninput = handler;
    });
  }

  /* ========================================================================
     视图 5A: 公司资料库（卖方/代理/工厂）
     ======================================================================== */
  function renderCompaniesView(container) {
    var roleMap = { seller: '卖方/出口商', agent: '代理外贸公司', factory: '生产工厂' };
    var rows = (state.db.companies || []).map(function (c) {
      return (
        '<tr>' +
        '<td><span class="tag tag-status">' + esc(roleMap[c.role] || c.role) + '</span></td>' +
        '<td><strong>' + esc(c.nameCn) + '</strong><div style="font-size:11.5px;color:#5a6577;">' + esc(c.nameEn) + '</div></td>' +
        '<td>' + esc(c.contact || '-') + '<div style="font-size:11.5px;color:#5a6577;">' + esc(c.tel || '') + ' ' + esc(c.email || '') + '</div></td>' +
        '<td class="mono">' + esc(c.taxId || '-') + '</td>' +
        '<td>' + (c.bankAccount ? ('<div style="font-size:11.5px;">' + esc(c.bankName) + '</div><div class="mono" style="font-size:11px;">' + esc(c.bankAccount) + ' / ' + esc(c.bankSwift) + '</div>') : '<span class="text-muted">未填外币账户</span>') + '</td>' +
        '<td class="text-right" style="white-space:nowrap;">' +
        '<button type="button" class="btn btn-xs btn-primary js-comp-edit" data-id="' + esc(c.id) + '">编辑</button> ' +
        '<button type="button" class="btn btn-xs btn-danger js-comp-del" data-id="' + esc(c.id) + '">删除</button>' +
        '</td>' +
        '</tr>'
      );
    }).join('');

    container.innerHTML =
      '<div class="page-header">' +
      '<h1 class="page-title">公司资料库 <span class="page-subtitle">维护卖方/出口商、代理外贸公司、工厂资料及收款银行信息（可存多份，订单里直接选用）</span></h1>' +
      '<button type="button" class="btn btn-sm btn-primary" id="btn-add-comp">+ 新增公司资料</button>' +
      '</div>' +
      '<div class="panel"><div class="table-scroll"><table class="data-table">' +
      '<thead><tr><th>角色类型</th><th>公司中英文名称</th><th>联系人 / 电话 / 邮箱</th><th>税号 / 信用代码</th><th>外币收款银行资料</th><th class="text-right">操作</th></tr></thead>' +
      '<tbody>' + (rows || '<tr><td colspan="6" class="text-center" style="padding:20px;">暂无公司资料</td></tr>') + '</tbody>' +
      '</table></div></div>';

    document.getElementById('btn-add-comp').onclick = function () { openCompanyModal(null); };
    container.querySelectorAll('.js-comp-edit').forEach(function (b) {
      b.onclick = function () {
        var c = state.db.companies.find(function (x) { return x.id === b.getAttribute('data-id'); });
        openCompanyModal(c);
      };
    });
    container.querySelectorAll('.js-comp-del').forEach(function (b) {
      b.onclick = function () {
        var c = state.db.companies.find(function (x) { return x.id === b.getAttribute('data-id'); });
        if (!c) return;
        if(state.db.quotes.some(q=>q.sellerId===c.id))return showToast('该公司仍有关联报价，暂不能删除','warn');
        confirmDialog('删除公司资料', '确认删除「' + (c.nameCn || c.nameEn) + '」吗？', '确认删除', true, function () {
          state.db.companies = state.db.companies.filter(function (x) { return x.id !== c.id; });
          persist();
          render();
          showToast('已删除公司资料', 'warn');
        });
      };
    });
  }

  function openCompanyModal(existing) {
    var c = existing ? D.clone(existing) : {
      id: D.uid('comp'), role: 'seller', nameCn: '', nameEn: '', addressCn: '', addressEn: '',
      tel: '', fax: '', email: '', contact: '', taxId: '', customsCode: '', originRegion: '',
      bankBeneficiary: '', bankName: '', bankAddress: '', bankAccount: '', bankSwift: '',
      cnBankName: '', cnBankAccount: ''
    };
    var html =
      '<div class="form-grid form-grid-2">' +
      '<div class="field"><label>公司角色 <span class="req">*</span></label><select class="select" id="m-role"><option value="seller"' + (c.role === 'seller' ? ' selected' : '') + '>卖方 / 出口商</option><option value="agent"' + (c.role === 'agent' ? ' selected' : '') + '>代理外贸公司</option><option value="factory"' + (c.role === 'factory' ? ' selected' : '') + '>生产工厂</option></select></div>' +
      '<div class="field"><label>统一社会信用代码 / 税号（选填）</label><input class="input mono" id="m-taxId" value="' + esc(c.taxId) + '"></div>' +
      '<div class="field"><label>中文名称 <span class="req">*</span></label><input class="input" id="m-nameCn" value="' + esc(c.nameCn) + '"></div>' +
      '<div class="field"><label>英文名称</label><input class="input" id="m-nameEn" value="' + esc(c.nameEn) + '"></div>' +
      '<div class="field col-span-2"><label>中文地址</label><input class="input" id="m-addressCn" value="' + esc(c.addressCn) + '"></div>' +
      '<div class="field col-span-2"><label>英文地址</label><input class="input" id="m-addressEn" value="' + esc(c.addressEn) + '"></div>' +
      '<div class="field"><label>联系人</label><input class="input" id="m-contact" value="' + esc(c.contact) + '"></div>' +
      '<div class="field"><label>电话</label><input class="input" id="m-tel" value="' + esc(c.tel) + '"></div>' +
      '<div class="field"><label>传真（选填）</label><input class="input" id="m-fax" value="' + esc(c.fax) + '"></div>' +
      '<div class="field"><label>邮箱</label><input class="input" id="m-email" value="' + esc(c.email) + '"></div>' +
      '<div class="field"><label>海关注册编码（选填）</label><input class="input mono" id="m-customsCode" value="' + esc(c.customsCode) + '"></div>' +
      '<div class="field"><label>境内货源地（报关用，如 浙江宁波）</label><input class="input" id="m-originRegion" value="' + esc(c.originRegion) + '"></div>' +
      '</div>' +
      '<hr style="border:none;border-top:1px solid #e2e7ee;margin:12px 0;">' +
      '<div style="font-weight:700;margin-bottom:6px;">收款银行资料（选填，自动出现在 PI / 付款通知 / 对账单）</div>' +
      '<div class="form-grid form-grid-2">' +
      '<div class="field col-span-2"><label>收款人 Beneficiary</label><input class="input" id="m-bankBeneficiary" value="' + esc(c.bankBeneficiary) + '"></div>' +
      '<div class="field col-span-2"><label>外币开户行 Bank Name</label><input class="input" id="m-bankName" value="' + esc(c.bankName) + '"></div>' +
      '<div class="field col-span-2"><label>开户行地址 Bank Address（选填）</label><input class="input" id="m-bankAddress" value="' + esc(c.bankAddress) + '"></div>' +
      '<div class="field"><label>外币账号 Account No.</label><input class="input mono" id="m-bankAccount" value="' + esc(c.bankAccount) + '"></div>' +
      '<div class="field"><label>SWIFT Code</label><input class="input mono" id="m-bankSwift" value="' + esc(c.bankSwift) + '"></div>' +
      '<div class="field"><label>国内人民币开户行（开票资料单用）</label><input class="input" id="m-cnBankName" value="' + esc(c.cnBankName) + '"></div>' +
      '<div class="field"><label>国内人民币账号</label><input class="input mono" id="m-cnBankAccount" value="' + esc(c.cnBankAccount) + '"></div>' +
      '</div>';

    openModal(
      existing ? '编辑公司资料' : '新增公司资料',
      html,
      '<button type="button" class="btn btn-default" id="m-cancel">取消</button><button type="button" class="btn btn-primary" id="m-save">保存公司资料</button>'
    );
    document.getElementById('m-cancel').onclick = closeModal;
    document.getElementById('m-save').onclick = function () {
      var fields = ['role', 'taxId', 'nameCn', 'nameEn', 'addressCn', 'addressEn', 'contact', 'tel', 'fax', 'email', 'customsCode', 'originRegion', 'bankBeneficiary', 'bankName', 'bankAddress', 'bankAccount', 'bankSwift', 'cnBankName', 'cnBankAccount'];
      fields.forEach(function (f) { c[f] = document.getElementById('m-' + f).value.trim(); });
      if (!c.nameCn && !c.nameEn) {
        showToast('请至少填写公司中文名或英文名', 'danger');
        return;
      }
      if (existing) {
        var idx = state.db.companies.findIndex(function (x) { return x.id === existing.id; });
        if (idx >= 0) state.db.companies[idx] = c;
      } else {
        state.db.companies.push(c);
      }
      persist();
      closeModal();
      render();
      showToast('公司资料已保存', 'ok');
    };
  }

  /* ========================================================================
     视图 5B: 客户资料库
     ======================================================================== */
  function openCustomerModal(existing) {
    var c = existing ? D.clone(existing) : {
      id: D.uid('cust'), companyName: '', address: '', country: '', countryCn: '',
      contact: '', tel: '', email: '', consigneeSameAsBuyer: true, consignee: '',
      notifySameAsBuyer: true, notifyParty: ''
    };
    var html =
      '<div class="form-grid form-grid-2">' +
      '<div class="field col-span-2"><label>买家公司名称 <span class="req">*</span></label><input class="input" id="mc-companyName" value="' + esc(c.companyName) + '"></div>' +
      '<div class="field col-span-2"><label>地址 Address</label><input class="input" id="mc-address" value="' + esc(c.address) + '"></div>' +
      '<div class="field"><label>国家（英文）</label><input class="input" id="mc-country" value="' + esc(c.country) + '" placeholder="United States"></div>' +
      '<div class="field"><label>国家（中文，报关贸易国用）</label><input class="input" id="mc-countryCn" value="' + esc(c.countryCn) + '" placeholder="美国"></div>' +
      '<div class="field"><label>联系人 Contact</label><input class="input" id="mc-contact" value="' + esc(c.contact) + '"></div>' +
      '<div class="field"><label>电话 Tel</label><input class="input" id="mc-tel" value="' + esc(c.tel) + '"></div>' +
      '<div class="field col-span-2"><label>邮箱 Email</label><input class="input" id="mc-email" value="' + esc(c.email) + '"></div>' +
      '<div class="field col-span-2"><label>收货人 Consignee <label class="checkbox-inline"><input type="checkbox" id="mc-consigneeSame"' + (c.consigneeSameAsBuyer ? ' checked' : '') + '> 一键与买家相同</label></label><textarea class="textarea" id="mc-consignee"' + (c.consigneeSameAsBuyer ? ' disabled' : '') + '>' + esc(c.consignee) + '</textarea></div>' +
      '<div class="field col-span-2"><label>通知人 Notify Party <label class="checkbox-inline"><input type="checkbox" id="mc-notifySame"' + (c.notifySameAsBuyer ? ' checked' : '') + '> 一键与收货人/买家相同</label></label><textarea class="textarea" id="mc-notifyParty"' + (c.notifySameAsBuyer ? ' disabled' : '') + '>' + esc(c.notifyParty) + '</textarea></div>' +
      '</div>';

    html = global.Desk.customerFields(c)+html;
    openModal(
      existing ? '编辑客户资料' : '新增客户资料',
      html,
      '<button type="button" class="btn btn-default" id="mc-cancel">取消</button><button type="button" class="btn btn-primary" id="mc-save">保存客户资料</button>'
    );
    document.getElementById('mc-consigneeSame').onchange = function (e) {
      document.getElementById('mc-consignee').disabled = e.target.checked;
    };
    document.getElementById('mc-notifySame').onchange = function (e) {
      document.getElementById('mc-notifyParty').disabled = e.target.checked;
    };
    document.getElementById('mc-cancel').onclick = closeModal;
    document.getElementById('mc-save').onclick = function () {
      ['companyName', 'address', 'country', 'countryCn', 'contact', 'tel', 'email', 'consignee', 'notifyParty'].forEach(function (f) {
        c[f] = document.getElementById('mc-' + f).value.trim();
      });
      c.stage=document.querySelector('#crm-stage').value;
      c.starred=document.querySelector('#crm-star').checked;
      c.next=document.querySelector('#crm-next').value;
      c.memo=document.querySelector('#crm-memo').value.trim();
      c.consigneeSameAsBuyer = document.getElementById('mc-consigneeSame').checked;
      c.notifySameAsBuyer = document.getElementById('mc-notifySame').checked;
      if (!c.companyName) {
        showToast('请填写买家公司名称', 'danger');
        return;
      }
      if (existing) {
        var idx = state.db.customers.findIndex(function (x) { return x.id === existing.id; });
        if (idx >= 0) state.db.customers[idx] = c;
      } else {
        state.db.customers.push(c);
      }
      persist();
      closeModal();
      render();
      showToast('客户资料已保存', 'ok');
    };
  }

  /* ========================================================================
     视图 5C: 产品库
     ======================================================================== */
  function renderProductsView(container) {
    var rows = (state.db.products || []).map(function (p) {
      var unitCbm = D.round4((D.num(p.cartonL) * D.num(p.cartonW) * D.num(p.cartonH)) / 1000000);
      return (
        '<tr>' +
        '<td class="mono">' + esc(p.sku || '-') + '</td>' +
        '<td><strong>' + esc(p.nameEn) + '</strong><div style="font-size:11.5px;color:#5a6577;">' + esc(p.nameCn) + (p.spec ? ' · ' + esc(p.spec) : '') + '</div></td>' +
        '<td class="mono">' + esc(p.hsCode || '-') + '</td>' +
        '<td class="text-right tabular">' + D.formatMoney(p.defaultPrice) + ' / ' + esc(p.unit || 'PCS') + '<div style="font-size:11px;color:#6e7b8b;">采购价 ¥' + D.formatMoney(p.purchasePriceCny) + '</div></td>' +
        '<td class="text-right tabular">' + D.formatQty(p.qtyPerCarton) + ' ' + esc(p.unit || 'PCS') + '/箱</td>' +
        '<td class="text-right tabular">净 ' + D.formatWeight(p.nwPerCarton) + ' / 毛 ' + D.formatWeight(p.gwPerCarton) + ' KG</td>' +
        '<td class="text-center tabular">' + D.num(p.cartonL) + '×' + D.num(p.cartonW) + '×' + D.num(p.cartonH) + ' cm<div style="font-size:11px;color:#6e7b8b;">' + unitCbm.toFixed(4) + ' CBM/箱</div></td>' +
        '<td class="text-right" style="white-space:nowrap;">' +
        '<button type="button" class="btn btn-xs btn-primary js-prod-edit" data-id="' + esc(p.id) + '">编辑</button> ' +
        '<button type="button" class="btn btn-xs btn-danger js-prod-del" data-id="' + esc(p.id) + '">删除</button>' +
        '</td>' +
        '</tr>'
      );
    }).join('');

    container.innerHTML =
      '<div class="page-header">' +
      '<h1 class="page-title">产品资料库 <span class="page-subtitle">预存中英文品名、HS 编码、单价及箱规净毛重，录订单明细时一键选用</span></h1>' +
      '<button type="button" class="btn btn-sm btn-primary" id="btn-add-prod">+ 新增产品</button>' +
      '</div>' +
      '<div class="panel"><div class="table-scroll"><table class="data-table">' +
      '<thead><tr><th>货号 SKU</th><th>中英文品名 / 规格</th><th>HS 编码</th><th class="text-right">默认单价</th><th class="text-right">每箱数量</th><th class="text-right">每箱净/毛重</th><th class="text-center">箱规 / 单箱体积</th><th class="text-right">操作</th></tr></thead>' +
      '<tbody>' + (rows || '<tr><td colspan="8" class="text-center" style="padding:20px;">暂无产品资料</td></tr>') + '</tbody>' +
      '</table></div></div>';

    document.getElementById('btn-add-prod').onclick = function () { openProductModal(null); };
    container.querySelectorAll('.js-prod-edit').forEach(function (b) {
      b.onclick = function () {
        var p = state.db.products.find(function (x) { return x.id === b.getAttribute('data-id'); });
        openProductModal(p);
      };
    });
    container.querySelectorAll('.js-prod-del').forEach(function (b) {
      b.onclick = function () {
        var p = state.db.products.find(function (x) { return x.id === b.getAttribute('data-id'); });
        if (!p) return;
        confirmDialog('删除产品', '确认从产品库删除「' + (p.nameCn || p.nameEn) + '」吗？', '确认删除', true, function () {
          state.db.products = state.db.products.filter(function (x) { return x.id !== p.id; });
          persist();
          render();
          showToast('已删除产品', 'warn');
        });
      };
    });
  }

  function openProductModal(existing) {
    var p = existing ? D.clone(existing) : {
      id: D.uid('prod'), sku: '', nameEn: '', nameCn: '', spec: '', hsCode: '',
      declarationElements: '', unit: 'PCS', defaultPrice: 0, purchasePriceCny: 0,
      qtyPerCarton: 1, nwPerCarton: 0, gwPerCarton: 0, cartonL: 0, cartonW: 0, cartonH: 0
    };
    var html =
      '<div class="form-grid form-grid-3">' +
      '<div class="field"><label>货号 SKU（选填）</label><input class="input mono" id="mp-sku" value="' + esc(p.sku) + '"></div>' +
      '<div class="field"><label>HS 编码</label><input class="input mono" id="mp-hsCode" value="' + esc(p.hsCode) + '" placeholder="10位海关编码"></div>' +
      '<div class="field"><label>计量单位</label><input class="input" id="mp-unit" value="' + esc(p.unit) + '" placeholder="PCS / SETS / KGS"></div>' +
      '<div class="field col-span-3"><label>英文品名 <span class="req">*</span></label><input class="input" id="mp-nameEn" value="' + esc(p.nameEn) + '"></div>' +
      '<div class="field col-span-3"><label>中文品名</label><input class="input" id="mp-nameCn" value="' + esc(p.nameCn) + '"></div>' +
      '<div class="field col-span-3"><label>规格型号 Specification</label><input class="input" id="mp-spec" value="' + esc(p.spec) + '"></div>' +
      '<div class="field col-span-3"><label>海关申报要素模板（选填）</label><input class="input" id="mp-declarationElements" value="' + esc(p.declarationElements) + '" placeholder="品牌类型|出口享惠|用途|材质|规格型号等"></div>' +
      '<div class="field"><label>默认外销单价</label><input type="number" step="any" class="input" id="mp-defaultPrice" value="' + esc(p.defaultPrice) + '"></div>' +
      '<div class="field"><label>默认工厂采购价 (RMB)</label><input type="number" step="any" class="input" id="mp-purchasePriceCny" value="' + esc(p.purchasePriceCny) + '"></div>' +
      '<div class="field"><label>每箱数量 Qty/CTN</label><input type="number" step="any" class="input" id="mp-qtyPerCarton" value="' + esc(p.qtyPerCarton) + '"></div>' +
      '<div class="field"><label>每箱净重 N.W. (KGS)</label><input type="number" step="any" class="input" id="mp-nwPerCarton" value="' + esc(p.nwPerCarton) + '"></div>' +
      '<div class="field"><label>每箱毛重 G.W. (KGS)</label><input type="number" step="any" class="input" id="mp-gwPerCarton" value="' + esc(p.gwPerCarton) + '"></div>' +
      '<div class="field"><label>单箱体积 (CBM)</label><div class="input" id="mp-cbm-preview" style="background:#f3f6f9;">' + D.round4((D.num(p.cartonL) * D.num(p.cartonW) * D.num(p.cartonH)) / 1000000).toFixed(4) + '</div></div>' +
      '<div class="field"><label>箱长 L (cm)</label><input type="number" step="any" class="input js-mp-dim" id="mp-cartonL" value="' + esc(p.cartonL) + '"></div>' +
      '<div class="field"><label>箱宽 W (cm)</label><input type="number" step="any" class="input js-mp-dim" id="mp-cartonW" value="' + esc(p.cartonW) + '"></div>' +
      '<div class="field"><label>箱高 H (cm)</label><input type="number" step="any" class="input js-mp-dim" id="mp-cartonH" value="' + esc(p.cartonH) + '"></div>' +
      '</div>';

    openModal(
      existing ? '编辑产品资料' : '新增产品资料',
      html,
      '<button type="button" class="btn btn-default" id="mp-cancel">取消</button><button type="button" class="btn btn-primary" id="mp-save">保存产品</button>'
    );

    var updCbm = function () {
      var l = D.num(document.getElementById('mp-cartonL').value);
      var w = D.num(document.getElementById('mp-cartonW').value);
      var h = D.num(document.getElementById('mp-cartonH').value);
      document.getElementById('mp-cbm-preview').textContent = D.round4((l * w * h) / 1000000).toFixed(4);
    };
    document.querySelectorAll('.js-mp-dim').forEach(function (el) { el.oninput = updCbm; });
    document.getElementById('mp-cancel').onclick = closeModal;
    document.getElementById('mp-save').onclick = function () {
      ['sku', 'hsCode', 'unit', 'nameEn', 'nameCn', 'spec', 'declarationElements'].forEach(function (f) {
        p[f] = document.getElementById('mp-' + f).value.trim();
      });
      ['defaultPrice', 'purchasePriceCny', 'qtyPerCarton', 'nwPerCarton', 'gwPerCarton', 'cartonL', 'cartonW', 'cartonH'].forEach(function (f) {
        p[f] = D.num(document.getElementById('mp-' + f).value);
      });
      if (!p.nameEn && !p.nameCn) {
        showToast('请至少填写英文品名或中文品名', 'danger');
        return;
      }
      if (existing) {
        var idx = state.db.products.findIndex(function (x) { return x.id === existing.id; });
        if (idx >= 0) state.db.products[idx] = p;
      } else {
        state.db.products.push(p);
      }
      persist();
      closeModal();
      render();
      showToast('产品资料已保存', 'ok');
    };
  }

  /* ==================== 全局备份导出 / 导入恢复 ==================== */
  function handleExportBackup() {
    var now = new Date();
    var pad = function (n) { return String(n).padStart(2, '0'); };
    var stamp = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()) + ' ' + pad(now.getHours()) + ':' + pad(now.getMinutes());
    var fileStamp = now.getFullYear() + pad(now.getMonth() + 1) + pad(now.getDate()) + '-' + pad(now.getHours()) + pad(now.getMinutes());
    state.db.lastBackupAt = stamp;
    D.saveDB(state.db); updateShellIndicators();
    D.downloadFile('外贸工作台备份-' + fileStamp + '.json', JSON.stringify(state.db, null, 2), 'application/json;charset=utf-8');
    showToast('已导出全量 JSON 备份文件，请妥善保存到 U 盘或云盘', 'ok');
  }

  function handleImportFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onerror=function(){showToast('无法读取备份文件','danger')};
    reader.onload = function () {
      try {
        var obj = JSON.parse(String(reader.result || ''));
        var err = D.validateBackupObject(obj);
        if (err) {
          showToast(err, 'danger');
          return;
        }
        confirmDialog(
          '导入 JSON 备份恢复确认',
          '即将导入备份文件「' + file.name + '」：\n' +
          '• 订单数：' + obj.orders.length + ' 单\n' +
          '• 公司资料：' + obj.companies.length + ' 条\n' +
          '• 客户资料：' + obj.customers.length + ' 条\n' +
          '• 产品资料：' + obj.products.length + ' 条\n\n' +
          '• 询盘 / 报价 / 信件：' + [obj.inquiries,obj.quotes,obj.letters].map(x=>x?.length||0).join(' / ')+'\n' +
          '将自动下载当前数据的恢复前副本，请确认下载成功。\n'+
          '导入将覆盖当前浏览器中的现有数据，是否继续？',
          '确认覆盖并恢复',
          false,
          function () {
            D.downloadFile('恢复前副本-'+Date.now()+'.json',JSON.stringify(state.db,null,2),'application/json');
            D.upgrade(obj);
            if(!D.saveDB(obj)){showToast('写入失败，原数据未替换','danger');return}
            state.view='home';
            state.db = obj;
            state.activeOrderId = obj.orders.length ? obj.orders[0].id : null;
            persist();
            render();
            showToast('JSON 备份已完整恢复！', 'ok');
          }
        );
      } catch (e) {
        showToast('备份文件解析失败：不是有效的 JSON 格式', 'danger');
      }
    };
    reader.readAsText(file, 'UTF-8');
  }

  /* ==================== 启动初始化 ==================== */
  function init() {
    document.querySelectorAll('.nav-item[data-view]').forEach(function (btn) {
      btn.onclick = function () {
        navigate(btn.getAttribute('data-view'));
      };
    });

    document.getElementById('btn-export-backup').onclick = handleExportBackup;
    var fileIn = document.getElementById('input-import-file');
    document.getElementById('btn-import-backup').onclick = function () {
      fileIn.value = '';
      fileIn.click();
    };
    fileIn.onchange = function () {
      if (fileIn.files && fileIn.files[0]) {
        handleImportFile(fileIn.files[0]);
      }
    };
    document.getElementById('btn-dismiss-reminder').onclick = function () {
      document.getElementById('backup-reminder-bar').classList.add('hidden');
    };

    render();
  }

  // 暴露测试与调试钩子（不影响正常离线使用）
  global.FTDApp = {
    getState: function () { return state; },
    navigate: navigate,
    render: render,
    persist: persist,
    importBackupObjectDirect: function (obj) {
      var err = D.validateBackupObject(obj);
      if (err) throw new Error(err);
      D.upgrade(obj); if(!D.saveDB(obj))throw Error('写入失败');
      state.db = obj;
      state.activeOrderId = obj.orders.length ? obj.orders[0].id : null;
      persist();
      render();
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
