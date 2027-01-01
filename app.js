/* 外贸 SOHO 刷题宝典 v1 - 驾考宝典式一比一核心交互引擎（纯离线无依赖） */
(function () {
  'use strict';

  const BANK = window.QUIZ_BANK;
  const QUESTIONS = BANK.QUESTIONS;
  const CHAPTERS = BANK.CHAPTERS;
  const MODULES = Array.isArray(BANK.MODULES) ? BANK.MODULES : [];
  const GLOSSARY = BANK.GLOSSARY;
  const TIPS = BANK.TIPS;
  const SECRET_PAPERS = BANK.SECRET_PAPERS;

  const Q_BY_ID = {};
  QUESTIONS.forEach(function (q) { Q_BY_ID[q.id] = q; });

  const CH_BY_ID = {};
  CHAPTERS.forEach(function (c) { CH_BY_ID[c.id] = c; });

  const MOD_BY_ID = {};
  MODULES.forEach(function (m) { MOD_BY_ID[m.id] = m; });

  const STORAGE_KEY = 'soho_quiz_v1_state';
  const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
  const TYPE_LABEL = {
    single: '单选题',
    judge: '判断题',
    multi: '多选题',
    calc: '情景计算题'
  };
  const TYPE_BADGE = {
    single: 'badge-blue',
    judge: 'badge-teal',
    multi: 'badge-purple',
    calc: 'badge-orange'
  };

  /* ========== 5 套固定考前密卷题号确定性构建（每套严格 50 题，覆盖全 14 章） ========== */
  function buildSecretPaperIds(paperId) {
    // 为 5 套密卷提供确定性、互具特色的 50 题配卷方案（绝不随机变化）
    var byCh = {};
    CHAPTERS.forEach(function (c) { byCh[c.id] = []; });
    QUESTIONS.forEach(function (q) { byCh[q.ch].push(q); });

    var picked = [];
    var used = {};
    function add(q) {
      if (!q || used[q.id] || picked.length >= 50) return false;
      used[q.id] = true;
      picked.push(q.id);
      return true;
    }

    if (paperId === 'sp1') {
      // 密卷一：全流程基础通关卷（每章先取易/中基础单选+判断，再补齐 50 题）
      CHAPTERS.forEach(function (c) {
        var list = byCh[c.id];
        var singles = list.filter(function (q) { return q.type === 'single' && q.diff !== '难'; });
        var judges = list.filter(function (q) { return q.type === 'judge'; });
        add(singles[0]);
        add(singles[1]);
        add(judges[0]);
      });
      QUESTIONS.filter(function (q) { return q.type === 'calc' && q.diff === '易'; }).forEach(add);
      QUESTIONS.filter(function (q) { return q.type === 'multi'; }).forEach(add);
    } else if (paperId === 'sp2') {
      // 密卷二：现金流、报价与退税精算卷（全部 35 道计算题挑 20 道 + 第2/3/5/8/10/14章核心）
      QUESTIONS.filter(function (q) { return q.type === 'calc'; }).slice(0, 20).forEach(add);
      [2, 3, 5, 8, 10, 14].forEach(function (ch) {
        byCh[ch].filter(function (q) { return q.type !== 'calc'; }).slice(0, 3).forEach(add);
      });
      CHAPTERS.forEach(function (c) {
        byCh[c.id].forEach(function (q) {
          if (picked.length < 50 && !used[q.id]) {
            if (byCh[c.id].indexOf(q) === 0) add(q);
          }
        });
      });
      QUESTIONS.forEach(add);
    } else if (paperId === 'sp3') {
      // 密卷三：合规红线与外贸防骗避坑卷（优先 hot 易错红线题 + 第2/4/7/8/11/12章）
      QUESTIONS.filter(function (q) { return q.hot; }).forEach(add);
      [2, 4, 7, 8, 11, 12, 14].forEach(function (ch) {
        byCh[ch].slice(0, 4).forEach(add);
      });
      CHAPTERS.forEach(function (c) { add(byCh[c.id][2]); });
      QUESTIONS.forEach(add);
    } else if (paperId === 'sp4') {
      // 密卷四：单证审单、订舱与报关实务卷（重点第7/9/10/11/12/13章 + 多选审单）
      [7, 9, 10, 11, 12, 13].forEach(function (ch) {
        byCh[ch].slice(0, 6).forEach(add);
      });
      CHAPTERS.forEach(function (c) {
        var mult = byCh[c.id].filter(function (q) { return q.type === 'multi'; });
        add(mult[0]);
      });
      QUESTIONS.slice().reverse().forEach(add);
    } else {
      // 密卷五：考前终极冲刺卷（所有难题 + 全部多选 + 难计算题 + 覆盖各章压轴）
      QUESTIONS.filter(function (q) { return q.diff === '难'; }).forEach(add);
      QUESTIONS.filter(function (q) { return q.type === 'multi'; }).slice(0, 14).forEach(add);
      QUESTIONS.filter(function (q) { return q.type === 'calc'; }).slice(-10).forEach(add);
      CHAPTERS.forEach(function (c) {
        var list = byCh[c.id];
        add(list[list.length - 1]);
        add(list[Math.floor(list.length / 2)]);
      });
      QUESTIONS.forEach(add);
    }

    // 兜底补齐 50 题
    for (var i = 0; i < QUESTIONS.length && picked.length < 50; i++) {
      add(QUESTIONS[i]);
    }
    return picked.slice(0, 50);
  }

  const SECRET_PAPER_MAP = {};
  SECRET_PAPERS.forEach(function (sp) {
    SECRET_PAPER_MAP[sp.id] = buildSecretPaperIds(sp.id);
  });

  /* ========== 本地存储与状态 ========== */
  function todayStr() {
    var d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function defaultState() {
    return {
      version: 1,
      records: {},     // qid -> { attempts, correct, wrong, lastCorrect }
      wrongBook: {},   // qid -> { wrongCount, streakRight, lastWrongAt }
      favorites: [],   // [qid, ...]
      seqIndex: 0,     // 顺序练习进度索引
      exams: [],       // 历史模拟考试与密卷记录
      streak: { days: 0, lastDate: '' },
      fontSize: 'md'
    };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return defaultState();
      var base = defaultState();
      base.records = parsed.records && typeof parsed.records === 'object' ? parsed.records : {};
      base.wrongBook = parsed.wrongBook && typeof parsed.wrongBook === 'object' ? parsed.wrongBook : {};
      base.favorites = Array.isArray(parsed.favorites) ? parsed.favorites.filter(function (id) { return !!Q_BY_ID[id]; }) : [];
      base.seqIndex = typeof parsed.seqIndex === 'number' && parsed.seqIndex >= 0 && parsed.seqIndex < QUESTIONS.length ? parsed.seqIndex : 0;
      base.exams = Array.isArray(parsed.exams) ? parsed.exams : [];
      base.streak = parsed.streak && typeof parsed.streak === 'object' ? parsed.streak : { days: 0, lastDate: '' };
      base.fontSize = ['sm', 'md', 'lg'].indexOf(parsed.fontSize) >= 0 ? parsed.fontSize : 'md';
      return base;
    } catch (e) {
      return defaultState();
    }
  }

  var state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      showToast('本地存储空间不足，请及时导出 JSON 备份');
    }
  }

  function touchStudyStreak() {
    var today = todayStr();
    if (state.streak.lastDate === today) return;
    if (!state.streak.lastDate) {
      state.streak.days = 1;
    } else {
      var prev = new Date(state.streak.lastDate + 'T00:00:00');
      var curr = new Date(today + 'T00:00:00');
      var diffDays = Math.round((curr - prev) / 86400000);
      if (diffDays === 1) {
        state.streak.days = (state.streak.days || 0) + 1;
      } else if (diffDays > 1) {
        state.streak.days = 1;
      }
    }
    state.streak.lastDate = today;
  }

  function applyFontSize(sz) {
    if (['sm', 'md', 'lg'].indexOf(sz) < 0) sz = 'md';
    state.fontSize = sz;
    document.documentElement.setAttribute('data-font', sz);
    saveState();
    var btns = document.querySelectorAll('[data-set-font]');
    btns.forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-set-font') === sz);
    });
  }

  /* ========== 全局视图状态 ========== */
  var route = {
    view: 'home',       // home | chapters | special | wrongfav | exam_intro | secret | stats | tips | search | glossary | quiz | exam_run | exam_result
    wfTab: 'wrong',     // wrong | fav
    tipsCh: 0,          // 0 = all, 1..14
    glossCat: '全部',
    glossQuery: '',
    searchQuery: '',
    quiz: null,         // { mode, title, ids, idx, answers: {qid: {choice, submitted, isRight, removedNotice}}, multiDraft: {}, rightCnt, wrongCnt, backView }
    exam: null,         // { kind, paperId, title, ids, idx, picks: {qid: number|number[]}, startTime, limitSec, remainSec, timerHandle }
    examResult: null,   // latest or selected exam report object
    resultFilter: 'all' // all | wrong
  };

  /* ========== DOM 引用 ========== */
  var elTopBar = document.getElementById('topBar');
  var elTopLeft = document.getElementById('topLeft');
  var elTopTitle = document.getElementById('topTitle');
  var elTopRight = document.getElementById('topRight');
  var elMain = document.getElementById('mainView');
  var elBottomBar = document.getElementById('quizBottomBar');
  var elToast = document.getElementById('toast');

  var toastTimer = null;
  function showToast(msg) {
    elToast.textContent = msg;
    elToast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      elToast.classList.add('hidden');
    }, 2200);
  }

  /* ========== 工具函数 ========== */
  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ========== 行内专业词汇自动注解引擎：CIF（成本+保险+运费）? ========== */
  var INLINE_MAP = {};
  var INLINE_REGEX = null;
  (function initInlineAnnotator() {
    var list = Array.isArray(BANK.INLINE_TERMS) ? BANK.INLINE_TERMS.slice() : [];
    list.sort(function (a, b) { return b.pat.length - a.pat.length; });
    var pats = [];
    list.forEach(function (item) {
      if (!item || !item.pat || !GLOSSARY[item.key]) return;
      if (!INLINE_MAP[item.pat]) {
        INLINE_MAP[item.pat] = item;
        pats.push(item.pat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      }
    });
    if (pats.length > 0) {
      INLINE_REGEX = new RegExp(pats.join('|'), 'g');
    }
  })();

  function isAsciiWordChar(ch) {
    return !!ch && /[A-Za-z0-9_]/.test(ch);
  }

  function buildQMark(termKey, label) {
    return '<span role="button" tabindex="0" class="inline-qmark" data-term="' + termKey + '" aria-label="查看' + escHtml(label) + '注解">?</span>';
  }

  function annotateHtml(rawText, seen) {
    return annotateHtmlCore(rawText, seen).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, '<code>$1</code>');
  }

  function annotateHtmlCore(rawText, seen) {
    var str = String(rawText == null ? '' : rawText);
    if (!INLINE_REGEX || !str) return escHtml(str);
    if (!seen) seen = {};

    INLINE_REGEX.lastIndex = 0;
    var out = '';
    var cursor = 0;
    var m;

    while ((m = INLINE_REGEX.exec(str)) !== null) {
      var idx = m.index;
      if (idx < cursor) continue;
      var tok = m[0];
      var end = idx + tok.length;
      var entry = INLINE_MAP[tok];
      if (!entry) continue;

      // 英文缩写严格检查左右字母数字边界，防止误匹配（如 PORT 中的 PO、CIF 中的 CI）
      if (entry.ascii) {
        var prevCh = idx > 0 ? str.charAt(idx - 1) : '';
        var nextCh = end < str.length ? str.charAt(end) : '';
        if (isAsciiWordChar(prevCh) || isAsciiWordChar(nextCh)) {
          continue;
        }
      }

      // 同一题内同一术语只标注第一次
      if (seen[entry.key]) continue;
      var tObj = GLOSSARY[entry.key];
      if (!tObj) continue;
      seen[entry.key] = true;

      out += escHtml(str.slice(cursor, idx));
      var qHtml = buildQMark(entry.key, tObj.cn);

      var after = str.slice(end);
      var before = str.slice(0, idx);

      if (entry.ascii) {
        // 情况 A：原题缩写后本身已带中文括号解释，如 EXW（工厂交货） -> 保留原括号，仅在右括号后加 ?
        var openA = after.charAt(0);
        if (openA === '（' || openA === '(') {
          var closeCharA = openA === '（' ? '）' : ')';
          var closePosA = after.indexOf(closeCharA);
          if (closePosA > 0 && closePosA <= 28) {
            out += escHtml(tok + after.slice(0, closePosA + 1)) + qHtml;
            cursor = end + closePosA + 1;
            INLINE_REGEX.lastIndex = cursor;
            continue;
          }
        }
        // 情况 B：缩写夹在中文词之后的括号里，如 商业发票（CI） -> 不重复加中文，在右括号后加 ?
        var bLast = before.length > 0 ? before.charAt(before.length - 1) : '';
        var aFirst = after.charAt(0);
        if ((bLast === '（' && aFirst === '）') || (bLast === '(' && aFirst === ')')) {
          out += escHtml(tok + aFirst) + qHtml;
          cursor = end + 1;
          INLINE_REGEX.lastIndex = cursor;
          continue;
        }
        // 情况 B2：缩写后紧跟空格与同义中文词（如 O/A 赊销、D/P 付款交单、L/C 信用证、FCL 整柜）-> 不重复加括号，在中文词后加 ?
        var spMatch = after.match(/^(\s*)([\u4e00-\u9fa5]{2,8})/);
        if (spMatch) {
          var cnTail = spMatch[2];
          var matchedTailLen = 0;
          for (var tl = cnTail.length; tl >= 2; tl--) {
            var subCn = cnTail.slice(0, tl);
            var subEntry = INLINE_MAP[subCn];
            if (subEntry && subEntry.key === entry.key) {
              matchedTailLen = spMatch[1].length + tl;
              break;
            }
          }
          if (matchedTailLen > 0) {
            out += escHtml(tok + after.slice(0, matchedTailLen)) + qHtml;
            cursor = end + matchedTailLen;
            INLINE_REGEX.lastIndex = cursor;
            continue;
          }
        }
        // 情况 C（默认）：裸英文缩写/专业词 -> 显示为 CIF（成本+保险+运费）?
        var shortCn = tObj.short || tObj.cn;
        out += escHtml(tok) + '<span class="inline-term-cn">（' + escHtml(shortCn) + '）</span>' + qHtml;
        cursor = end;
      } else {
        // 纯中文术语：若紧跟同义英文缩写括号（如 商业发票（CI） / 海运提单（B/L）），把 ? 放到右括号后更顺眼
        var openC = after.charAt(0);
        if (openC === '（' || openC === '(') {
          var closeCharC = openC === '（' ? '）' : ')';
          var closePosC = after.indexOf(closeCharC);
          if (closePosC > 0 && closePosC <= 32) {
            var inside = after.slice(1, closePosC).trim();
            var innerEntry = INLINE_MAP[inside];
            if ((innerEntry && innerEntry.key === entry.key) || /^[A-Za-z0-9/\s.\-]+$/.test(inside)) {
              out += escHtml(tok + after.slice(0, closePosC + 1)) + qHtml;
              cursor = end + closePosC + 1;
              INLINE_REGEX.lastIndex = cursor;
              continue;
            }
          }
        }
        out += escHtml(tok) + qHtml;
        cursor = end;
      }
    }

    out += escHtml(str.slice(cursor));
    return out;
  }

  function highlightText(text, kw) {
    var safe = escHtml(text);
    if (!kw) return safe;
    var cleanKw = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    try {
      return safe.replace(new RegExp(cleanKw, 'gi'), function (m) {
        return '<mark class="hl">' + m + '</mark>';
      });
    } catch (e) {
      return safe;
    }
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function isCorrectAnswer(q, choice) {
    if (choice == null) return false;
    if (q.type === 'multi') {
      if (!Array.isArray(choice) || choice.length !== q.ans.length) return false;
      var s1 = choice.slice().sort(function (a, b) { return a - b; });
      var s2 = q.ans.slice().sort(function (a, b) { return a - b; });
      for (var i = 0; i < s1.length; i++) {
        if (s1[i] !== s2[i]) return false;
      }
      return true;
    }
    return choice === q.ans;
  }

  function formatAns(q, val) {
    if (val == null || (Array.isArray(val) && val.length === 0)) return '未作答';
    if (q.type === 'judge') return val === 0 ? 'A（正确）' : 'B（错误）';
    if (Array.isArray(val)) {
      return val.slice().sort(function (a, b) { return a - b; }).map(function (i) { return LETTERS[i]; }).join('、');
    }
    return LETTERS[val];
  }

  function formatTime(sec) {
    var s = Math.max(0, Math.floor(sec));
    var mm = String(Math.floor(s / 60)).padStart(2, '0');
    var ss = String(s % 60).padStart(2, '0');
    return mm + ':' + ss;
  }

  function formatDateTime(ts) {
    var d = new Date(ts);
    return d.getFullYear() + '-' +
      String(d.getMonth() + 1).padStart(2, '0') + '-' +
      String(d.getDate()).padStart(2, '0') + ' ' +
      String(d.getHours()).padStart(2, '0') + ':' +
      String(d.getMinutes()).padStart(2, '0');
  }

  function getOverallStats() {
    var total = QUESTIONS.length;
    var answered = 0;
    var mastered = 0;
    var totalAttempts = 0;
    var totalCorrect = 0;
    QUESTIONS.forEach(function (q) {
      var r = state.records[q.id];
      if (r && r.attempts > 0) {
        answered++;
        totalAttempts += r.attempts;
        totalCorrect += r.correct;
        if (r.lastCorrect) mastered++;
      }
    });
    var acc = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;
    var wrongIds = Object.keys(state.wrongBook).filter(function (id) { return !!Q_BY_ID[id]; });
    var favIds = state.favorites.filter(function (id) { return !!Q_BY_ID[id]; });
    return {
      total: total,
      answered: answered,
      mastered: mastered,
      pct: total > 0 ? Math.round((answered / total) * 100) : 0,
      acc: acc,
      wrongCount: wrongIds.length,
      favCount: favIds.length,
      streakDays: state.streak.days || 0
    };
  }

  function getChapterStats(chId) {
    var qs = QUESTIONS.filter(function (q) { return q.ch === chId; });
    var answered = 0;
    var mastered = 0;
    var attempts = 0;
    var correct = 0;
    qs.forEach(function (q) {
      var r = state.records[q.id];
      if (r && r.attempts > 0) {
        answered++;
        attempts += r.attempts;
        correct += r.correct;
        if (r.lastCorrect) mastered++;
      }
    });
    return {
      total: qs.length,
      answered: answered,
      mastered: mastered,
      attempts: attempts,
      correct: correct,
      acc: attempts > 0 ? Math.round((correct / attempts) * 100) : null
    };
  }

  /* ========== 答题记录更新（核心：错题自动收录 + 错题重做答对 2 次自动移出） ========== */
  function recordAnswer(q, isRight, isWrongRedoMode) {
    touchStudyStreak();
    var r = state.records[q.id] || { attempts: 0, correct: 0, wrong: 0, lastCorrect: false };
    r.attempts += 1;
    if (isRight) {
      r.correct += 1;
      r.lastCorrect = true;
    } else {
      r.wrong += 1;
      r.lastCorrect = false;
    }
    state.records[q.id] = r;

    var removedNotice = '';
    if (!isRight) {
      var wb = state.wrongBook[q.id] || { wrongCount: 0, streakRight: 0, lastWrongAt: 0 };
      wb.wrongCount += 1;
      wb.streakRight = 0;
      wb.lastWrongAt = Date.now();
      state.wrongBook[q.id] = wb;
    } else if (isWrongRedoMode && state.wrongBook[q.id]) {
      state.wrongBook[q.id].streakRight = (state.wrongBook[q.id].streakRight || 0) + 1;
      if (state.wrongBook[q.id].streakRight >= 2) {
        delete state.wrongBook[q.id];
        removedNotice = '🎉 本错题已在错题重做中累计答对 2 次，已自动移出错题本！';
        showToast('已答对 2 次，自动移出错题本！');
      } else {
        removedNotice = '错题重做已答对 1/2 次，再答对 1 次将自动移出错题本。';
      }
    }
    saveState();
    return removedNotice;
  }

  function toggleFavorite(qid) {
    var idx = state.favorites.indexOf(qid);
    if (idx >= 0) {
      state.favorites.splice(idx, 1);
      showToast('已取消收藏');
    } else {
      state.favorites.unshift(qid);
      showToast('已加入收藏夹');
    }
    saveState();
  }

  function isFavorited(qid) {
    return state.favorites.indexOf(qid) >= 0;
  }

  /* ========== 启动各类练习 / 考试 ========== */
  function startQuiz(opts) {
    if (!opts.ids || opts.ids.length === 0) {
      showToast(opts.emptyMsg || '当前分类暂无题目');
      return;
    }
    stopExamTimer();
    var startIdx = typeof opts.startIdx === 'number' ? Math.max(0, Math.min(opts.startIdx, opts.ids.length - 1)) : 0;
    route.quiz = {
      mode: opts.mode,
      title: opts.title,
      ids: opts.ids.slice(),
      idx: startIdx,
      answers: {},
      multiDraft: {},
      rightCnt: 0,
      wrongCnt: 0,
      backView: opts.backView || 'home'
    };
    route.view = 'quiz';
    render();
    window.scrollTo(0, 0);
  }

  function startSequentialPractice() {
    var allIds = QUESTIONS.map(function (q) { return q.id; });
    startQuiz({
      mode: 'sequential',
      title: '顺序练习',
      ids: allIds,
      startIdx: state.seqIndex || 0,
      backView: 'home'
    });
  }

  function startRandomPractice() {
    var randIds = shuffle(QUESTIONS.map(function (q) { return q.id; }));
    startQuiz({
      mode: 'random',
      title: '随机练习',
      ids: randIds,
      startIdx: 0,
      backView: 'home'
    });
  }

  function startChapterPractice(chId, backView) {
    var ch = CH_BY_ID[chId];
    var ids = QUESTIONS.filter(function (q) { return q.ch === chId; }).map(function (q) { return q.id; });
    // 优先定位到本章第一道未做题
    var firstUnanswered = 0;
    for (var i = 0; i < ids.length; i++) {
      if (!state.records[ids[i]] || state.records[ids[i]].attempts === 0) {
        firstUnanswered = i;
        break;
      }
    }
    startQuiz({
      mode: 'chapter',
      title: ch.code + ' ' + ch.short,
      ids: ids,
      startIdx: firstUnanswered,
      backView: backView || 'chapters'
    });
  }

  function startWrongRedo(startQid) {
    var ids = Object.keys(state.wrongBook).filter(function (id) { return !!Q_BY_ID[id]; });
    ids.sort(function (a, b) { return (state.wrongBook[b].lastWrongAt || 0) - (state.wrongBook[a].lastWrongAt || 0); });
    var startIdx = startQid ? Math.max(0, ids.indexOf(startQid)) : 0;
    startQuiz({
      mode: 'wrong_redo',
      title: '错题重做',
      ids: ids,
      startIdx: startIdx,
      backView: 'wrongfav',
      emptyMsg: '错题本目前为空，太棒了！'
    });
  }

  function startFavPractice(startQid) {
    var ids = state.favorites.filter(function (id) { return !!Q_BY_ID[id]; });
    var startIdx = startQid ? Math.max(0, ids.indexOf(startQid)) : 0;
    startQuiz({
      mode: 'fav',
      title: '收藏专刷',
      ids: ids,
      startIdx: startIdx,
      backView: 'wrongfav',
      emptyMsg: '收藏夹还没有题目，刷题时点底部「收藏」即可加入'
    });
  }

  function buildMockExamIds() {
    // 仿真驾考配题：单选 30 + 判断 10 + 多选 5 + 计算 5 = 50 题
    var s = shuffle(QUESTIONS.filter(function (q) { return q.type === 'single'; })).slice(0, 30);
    var j = shuffle(QUESTIONS.filter(function (q) { return q.type === 'judge'; })).slice(0, 10);
    var m = shuffle(QUESTIONS.filter(function (q) { return q.type === 'multi'; })).slice(0, 5);
    var c = shuffle(QUESTIONS.filter(function (q) { return q.type === 'calc'; })).slice(0, 5);
    return s.concat(j, m, c).map(function (q) { return q.id; });
  }

  function stopExamTimer() {
    if (route.exam && route.exam.timerHandle) {
      clearInterval(route.exam.timerHandle);
      route.exam.timerHandle = null;
    }
  }

  function startExamSession(kind, paperId) {
    stopExamTimer();
    var ids, title;
    if (kind === 'secret') {
      var sp = SECRET_PAPERS.filter(function (p) { return p.id === paperId; })[0];
      ids = SECRET_PAPER_MAP[paperId].slice();
      title = sp ? sp.title.split('：')[0] : '考前密卷';
    } else {
      ids = buildMockExamIds();
      title = '全真模拟考试';
    }
    route.exam = {
      kind: kind,
      paperId: paperId || 'mock',
      title: title,
      ids: ids,
      idx: 0,
      picks: {},
      startTime: Date.now(),
      limitSec: 45 * 60,
      remainSec: 45 * 60,
      timerHandle: null
    };
    route.view = 'exam_run';
    render();
    window.scrollTo(0, 0);

    route.exam.timerHandle = setInterval(function () {
      if (!route.exam || route.view !== 'exam_run') {
        stopExamTimer();
        return;
      }
      route.exam.remainSec = Math.max(0, Math.ceil((route.exam.startTime + route.exam.limitSec * 1000 - Date.now()) / 1000));
      var timerEl = document.getElementById('examTimerDisplay');
      if (timerEl) {
        timerEl.textContent = '⏱ ' + formatTime(route.exam.remainSec);
        timerEl.classList.toggle('urgent', route.exam.remainSec <= 300);
      }
      if (route.exam.remainSec <= 0) {
        stopExamTimer();
        showToast('考试时间已到，系统自动交卷！');
        gradeAndFinishExam();
      }
    }, 1000);
  }

  function gradeAndFinishExam() {
    if (!route.exam) return;
    stopExamTimer();
    var ex = route.exam;
    var usedSec = Math.min(ex.limitSec, Math.max(1, Math.round((Date.now() - ex.startTime) / 1000)));
    var right = 0, wrong = 0, unanswered = 0;
    var details = [];

    ex.ids.forEach(function (qid) {
      var q = Q_BY_ID[qid];
      var pick = ex.picks[qid];
      var isEmpty = pick == null || (Array.isArray(pick) && pick.length === 0);
      var ok = !isEmpty && isCorrectAnswer(q, pick);
      if (isEmpty) {
        unanswered++;
        recordAnswer(q, false, false);
      } else if (ok) {
        right++;
        recordAnswer(q, true, false);
      } else {
        wrong++;
        recordAnswer(q, false, false);
      }
      details.push({ qid: qid, pick: isEmpty ? null : pick, ok: ok, empty: isEmpty });
    });

    var score = Math.round((right / ex.ids.length) * 100);
    var passed = score >= 90;
    var report = {
      id: 'ex_' + Date.now(),
      kind: ex.kind,
      paperId: ex.paperId,
      title: ex.title,
      total: ex.ids.length,
      right: right,
      wrong: wrong,
      unanswered: unanswered,
      score: score,
      passed: passed,
      durationSec: usedSec,
      ts: Date.now(),
      dateStr: formatDateTime(Date.now()),
      details: details
    };

    state.exams.unshift(report);
    if (state.exams.length > 30) state.exams = state.exams.slice(0, 30);
    saveState();

    route.exam = null;
    route.examResult = report;
    route.resultFilter = 'all';
    route.view = 'exam_result';
    render();
    window.scrollTo(0, 0);
  }

  /* ========== 弹窗控制 ========== */
  var elSheetModal = document.getElementById('sheetModal');
  var elTermModal = document.getElementById('termModal');
  var elFontModal = document.getElementById('fontModal');
  var elConfirmModal = document.getElementById('confirmModal');
  var confirmCallback = null;

  function openTermModal(key) {
    var t = GLOSSARY[key];
    if (!t) return;
    document.getElementById('termModalCat').textContent = t.cat;
    document.getElementById('termModalTitle').textContent = t.cn;
    document.getElementById('termModalEn').textContent = t.en;
    document.getElementById('termModalPlain').textContent = t.plain;
    document.getElementById('termModalPitfall').textContent = t.pitfall;
    elTermModal.classList.remove('hidden');
  }

  function closeAllModals() {
    elSheetModal.classList.add('hidden');
    elTermModal.classList.add('hidden');
    elFontModal.classList.add('hidden');
    elConfirmModal.classList.add('hidden');
  }

  function openFontModal() {
    applyFontSize(state.fontSize);
    elFontModal.classList.remove('hidden');
  }

  function openConfirmModal(opts) {
    document.getElementById('confirmTitle').textContent = opts.title || '请确认';
    document.getElementById('confirmMessage').textContent = opts.message || '';
    var okBtn = document.getElementById('confirmOkBtn');
    okBtn.textContent = opts.okText || '确认';
    okBtn.className = 'btn ' + (opts.btnClass || 'btn-danger');

    var step2Box = document.getElementById('confirmStep2Box');
    var step2Chk = document.getElementById('confirmStep2Check');
    var step2Txt = document.getElementById('confirmStep2Text');
    step2Chk.checked = false;

    if (opts.doubleConfirm) {
      step2Txt.textContent = opts.step2Text || '我已二次确认，执行不可恢复清空操作';
      step2Box.classList.remove('hidden');
      okBtn.disabled = true;
    } else {
      step2Box.classList.add('hidden');
      okBtn.disabled = false;
    }

    confirmCallback = opts.onConfirm || null;
    elConfirmModal.classList.remove('hidden');
  }

  function openAnswerSheet() {
    var grid = document.getElementById('sheetGrid');
    var stats = document.getElementById('sheetStats');
    var html = '';

    if (route.view === 'quiz' && route.quiz) {
      var qz = route.quiz;
      var okN = 0, errN = 0, unN = 0;
      qz.ids.forEach(function (qid, idx) {
        var ans = qz.answers[qid];
        var cls = 'sheet-num';
        if (ans && ans.submitted) {
          if (ans.isRight) { cls += ' s-right'; okN++; }
          else { cls += ' s-wrong'; errN++; }
        } else {
          unN++;
        }
        if (idx === qz.idx) cls += ' s-curr';
        html += '<button type="button" class="' + cls + '" data-jump-idx="' + idx + '">' + (idx + 1) + '</button>';
      });
      stats.innerHTML =
        '<span class="dot-stat"><i class="dot dot-green"></i>答对 ' + okN + '</span>' +
        '<span class="dot-stat"><i class="dot dot-red"></i>答错 ' + errN + '</span>' +
        '<span class="dot-stat"><i class="dot dot-gray"></i>未答 ' + unN + '</span>';
    } else if (route.view === 'exam_run' && route.exam) {
      var ex = route.exam;
      var pickedN = 0, emptyN = 0;
      ex.ids.forEach(function (qid, idx) {
        var p = ex.picks[qid];
        var has = p != null && (!Array.isArray(p) || p.length > 0);
        var cls = 'sheet-num' + (has ? ' s-picked' : '') + (idx === ex.idx ? ' s-curr' : '');
        if (has) pickedN++; else emptyN++;
        html += '<button type="button" class="' + cls + '" data-jump-idx="' + idx + '">' + (idx + 1) + '</button>';
      });
      stats.innerHTML =
        '<span class="dot-stat"><i class="dot dot-blue"></i>已答 ' + pickedN + '</span>' +
        '<span class="dot-stat"><i class="dot dot-gray"></i>未答 ' + emptyN + '</span>';
    }
    grid.innerHTML = html;
    elSheetModal.classList.remove('hidden');
  }

  /* ========== 导出 / 导入 JSON 备份 ========== */
  function exportBackupJson() {
    var payload = JSON.stringify(state, null, 2);
    var blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = '外贸SOHO刷题宝典备份-' + todayStr() + '.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    showToast('已导出 JSON 备份文件');
  }

  function importBackupObject(parsed) {
    if (!parsed || typeof parsed !== 'object' || typeof parsed.records !== 'object') {
      showToast('备份文件格式不正确，导入失败');
      return false;
    }
    var next = defaultState();
    next.records = parsed.records || {};
    next.wrongBook = parsed.wrongBook && typeof parsed.wrongBook === 'object' ? parsed.wrongBook : {};
    next.favorites = Array.isArray(parsed.favorites) ? parsed.favorites.filter(function (id) { return !!Q_BY_ID[id]; }) : [];
    next.seqIndex = typeof parsed.seqIndex === 'number' ? Math.max(0, Math.min(parsed.seqIndex, QUESTIONS.length - 1)) : 0;
    next.exams = Array.isArray(parsed.exams) ? parsed.exams : [];
    next.streak = parsed.streak && typeof parsed.streak === 'object' ? parsed.streak : { days: 0, lastDate: '' };
    next.fontSize = ['sm', 'md', 'lg'].indexOf(parsed.fontSize) >= 0 ? parsed.fontSize : 'md';
    state = next;
    applyFontSize(state.fontSize);
    saveState();
    render();
    showToast('备份导入成功，学习记录已恢复！');
    return true;
  }

  /* ========== 渲染顶部栏与底部栏 ========== */
  function renderTopBar() {
    elTopBar.classList.toggle('home-mode', route.view === 'home');

    if (route.view === 'home') {
      elTopLeft.innerHTML = '';
      elTopTitle.textContent = '外贸 SOHO 刷题宝典';
      elTopRight.innerHTML =
        '<button type="button" class="top-btn" data-nav="search">🔍 搜题</button>' +
        '<button type="button" class="top-btn" data-action="font">A± 字体</button>';
      return;
    }

    if (route.view === 'quiz' && route.quiz) {
      var qz = route.quiz;
      elTopLeft.innerHTML = '<button type="button" class="top-btn" data-action="quiz-back">← 返回</button>';
      elTopTitle.textContent = qz.title;
      elTopRight.innerHTML =
        '<div class="top-counter">' +
          '<span>' + (qz.idx + 1) + '/' + qz.ids.length + '</span>' +
          '<span class="cnt-ok">✓' + qz.rightCnt + '</span>' +
          '<span class="cnt-err">✗' + qz.wrongCnt + '</span>' +
        '</div>';
      return;
    }

    if (route.view === 'exam_run' && route.exam) {
      var ex = route.exam;
      elTopLeft.innerHTML = '<button type="button" class="top-btn" data-action="exam-quit">✕ 退出</button>';
      elTopTitle.textContent = ex.title + ' (' + (ex.idx + 1) + '/' + ex.ids.length + ')';
      elTopRight.innerHTML =
        '<span id="examTimerDisplay" class="exam-timer-pill' + (ex.remainSec <= 300 ? ' urgent' : '') + '">⏱ ' + formatTime(ex.remainSec) + '</span>' +
        '<button type="button" class="top-btn exam-submit-top" data-action="exam-submit">交卷</button>';
      return;
    }

    var titleMap = {
      chapters: '章节练习（14 章）',
      special: '专项练习',
      wrongfav: '错题本 · 收藏夹',
      exam_intro: '全真模拟考试',
      secret: '考前密卷（5 套）',
      stats: '成绩统计与分析',
      tips: '答题技巧 · 速记口诀',
      search: '搜索题目',
      glossary: '外贸 SOHO 术语词典',
      exam_result: '考试成绩单'
    };

    var backTarget = route.view === 'exam_result' ? 'home' : 'home';
    elTopLeft.innerHTML = '<button type="button" class="top-btn" data-nav="' + backTarget + '">← 首页</button>';
    elTopTitle.textContent = titleMap[route.view] || '外贸 SOHO 刷题宝典';
    elTopRight.innerHTML = '<button type="button" class="top-btn" data-action="font">A±</button>';
  }

  function renderBottomBar() {
    if (route.view === 'quiz' && route.quiz) {
      var qz = route.quiz;
      var qid = qz.ids[qz.idx];
      var fav = isFavorited(qid);
      elMain.classList.add('has-bottom-bar');
      elBottomBar.classList.remove('hidden');
      elBottomBar.innerHTML =
        '<button type="button" class="tb-btn" data-action="prev-q" ' + (qz.idx <= 0 ? 'disabled' : '') + '>' +
          '<span class="tb-icon">◀</span><span>上一题</span>' +
        '</button>' +
        '<button type="button" class="tb-btn primary-tb" data-action="next-q" ' + (qz.idx >= qz.ids.length - 1 ? 'disabled' : '') + '>' +
          '<span class="tb-icon">▶</span><span>下一题</span>' +
        '</button>' +
        '<button type="button" class="tb-btn ' + (fav ? 'active' : '') + '" data-action="toggle-fav">' +
          '<span class="tb-icon">' + (fav ? '★' : '☆') + '</span><span>' + (fav ? '已收藏' : '收藏') + '</span>' +
        '</button>' +
        '<button type="button" class="tb-btn" data-action="open-sheet">' +
          '<span class="tb-icon">▦</span><span>' + (qz.idx + 1) + '/' + qz.ids.length + '</span>' +
        '</button>' +
        '<button type="button" class="tb-btn" data-action="font">' +
          '<span class="tb-icon">Aa</span><span>字体</span>' +
        '</button>';
      return;
    }

    if (route.view === 'exam_run' && route.exam) {
      var ex = route.exam;
      var answeredCnt = Object.keys(ex.picks).filter(function (k) {
        var v = ex.picks[k];
        return v != null && (!Array.isArray(v) || v.length > 0);
      }).length;
      elMain.classList.add('has-bottom-bar');
      elBottomBar.classList.remove('hidden');
      elBottomBar.innerHTML =
        '<button type="button" class="tb-btn" data-action="prev-q" ' + (ex.idx <= 0 ? 'disabled' : '') + '>' +
          '<span class="tb-icon">◀</span><span>上一题</span>' +
        '</button>' +
        '<button type="button" class="tb-btn primary-tb" data-action="next-q" ' + (ex.idx >= ex.ids.length - 1 ? 'disabled' : '') + '>' +
          '<span class="tb-icon">▶</span><span>下一题</span>' +
        '</button>' +
        '<button type="button" class="tb-btn" data-action="open-sheet">' +
          '<span class="tb-icon">▦</span><span>卡 ' + answeredCnt + '/' + ex.ids.length + '</span>' +
        '</button>' +
        '<button type="button" class="tb-btn primary-tb" data-action="exam-submit">' +
          '<span class="tb-icon">✓</span><span>交卷</span>' +
        '</button>' +
        '<button type="button" class="tb-btn" data-action="font">' +
          '<span class="tb-icon">Aa</span><span>字体</span>' +
        '</button>';
      return;
    }

    elMain.classList.remove('has-bottom-bar');
    elBottomBar.classList.add('hidden');
    elBottomBar.innerHTML = '';
  }

  /* ========== 各页面渲染 ========== */
  function renderHome() {
    var st = getOverallStats();
    var circ = 2 * Math.PI * 36;
    var offset = circ * (1 - st.pct / 100);
    var seqPos = Math.min(state.seqIndex + 1, st.total);

    elMain.innerHTML =
      '<section class="home-hero-card">' +
        '<div class="hero-top-row">' +
          '<div class="progress-ring-wrap">' +
            '<svg class="progress-ring-svg" viewBox="0 0 88 88" aria-hidden="true">' +
              '<circle class="ring-bg" cx="44" cy="44" r="36"></circle>' +
              '<circle class="ring-fg" cx="44" cy="44" r="36" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + offset.toFixed(1) + '"></circle>' +
            '</svg>' +
            '<div class="ring-center">' +
              '<div class="ring-pct">' + st.pct + '%</div>' +
              '<div class="ring-label">刷题进度</div>' +
            '</div>' +
          '</div>' +
          '<div class="hero-metrics">' +
            '<div class="hero-tagline">' +
              '<span class="hero-sub">14 章 + 10 大实战专题</span>' +
              '<span class="streak-pill">🔥 连续 ' + st.streakDays + ' 天</span>' +
            '</div>' +
            '<div class="hero-kpi-grid">' +
              '<div class="hero-kpi"><div class="hero-kpi-val">' + st.total + '</div><div class="hero-kpi-lbl">总题量</div></div>' +
              '<div class="hero-kpi"><div class="hero-kpi-val">' + st.answered + '</div><div class="hero-kpi-lbl">已答</div></div>' +
              '<div class="hero-kpi"><div class="hero-kpi-val">' + st.acc + '%</div><div class="hero-kpi-lbl">正确率</div></div>' +
              '<div class="hero-kpi"><div class="hero-kpi-val">' + st.wrongCount + '</div><div class="hero-kpi-lbl">待消错题</div></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<!-- 驾考宝典并排大卡片：顺序练习 + 随机练习 -->' +
      '<section class="home-big-pair">' +
        '<button type="button" class="big-entry-card big-entry-seq" data-action="start-seq">' +
          '<div class="big-entry-top">' +
            '<span class="big-entry-icon">📘</span>' +
            '<span class="big-entry-badge">上次 ' + seqPos + '/' + st.total + '</span>' +
          '</div>' +
          '<div>' +
            '<div class="big-entry-title">顺序练习</div>' +
            '<div class="big-entry-desc">按 14 章逐题通刷，自动断点续刷</div>' +
          '</div>' +
        '</button>' +
        '<button type="button" class="big-entry-card big-entry-rand" data-action="start-rand">' +
          '<div class="big-entry-top">' +
            '<span class="big-entry-icon">🔀</span>' +
            '<span class="big-entry-badge">全库打乱</span>' +
          '</div>' +
          '<div>' +
            '<div class="big-entry-title">随机练习</div>' +
            '<div class="big-entry-desc">打破章节顺序，检验真掌握度</div>' +
          '</div>' +
        '</button>' +
      '</section>' +

      '<!-- 驾考宝典经典八宫格功能区 -->' +
      '<section class="card-panel">' +
        '<div class="panel-header">' +
          '<h2 class="panel-title">核心刷题与备考中心</h2>' +
          '<span class="panel-sub">收藏 ' + st.favCount + ' 题 · 术语 ' + Object.keys(GLOSSARY).length + ' 个</span>' +
        '</div>' +
        '<div class="home-grid-8">' +
          '<button type="button" class="grid-tile" data-nav="chapters">' +
            '<span class="tile-icon tile-c1">📚</span>' +
            '<span class="tile-name">章节练习</span>' +
            '<span class="tile-hint">14章分步练</span>' +
          '</button>' +
          '<button type="button" class="grid-tile" data-nav="special">' +
            '<span class="tile-icon tile-c2">🎯</span>' +
            '<span class="tile-name">专项练习</span>' +
            '<span class="tile-hint">10大专题/模拟单</span>' +
          '</button>' +
          '<button type="button" class="grid-tile" data-nav="wrongfav">' +
            '<span class="tile-icon tile-c3">📕' + (st.wrongCount > 0 ? '<i class="tile-badge">' + st.wrongCount + '</i>' : '') + '</span>' +
            '<span class="tile-name">错题·收藏</span>' +
            '<span class="tile-hint">对2次自动消</span>' +
          '</button>' +
          '<button type="button" class="grid-tile" data-nav="exam_intro">' +
            '<span class="tile-icon tile-c4">📝</span>' +
            '<span class="tile-name">模拟考试</span>' +
            '<span class="tile-hint">50题/45分钟</span>' +
          '</button>' +
          '<button type="button" class="grid-tile" data-nav="secret">' +
            '<span class="tile-icon tile-c5">🏆</span>' +
            '<span class="tile-name">考前密卷</span>' +
            '<span class="tile-hint">5套固定密卷</span>' +
          '</button>' +
          '<button type="button" class="grid-tile" data-nav="stats">' +
            '<span class="tile-icon tile-c6">📊</span>' +
            '<span class="tile-name">成绩统计</span>' +
            '<span class="tile-hint">薄弱章诊断</span>' +
          '</button>' +
          '<button type="button" class="grid-tile" data-nav="tips">' +
            '<span class="tile-icon tile-c7">💡</span>' +
            '<span class="tile-name">答题技巧</span>' +
            '<span class="tile-hint">84条口诀速记</span>' +
          '</button>' +
          '<button type="button" class="grid-tile" data-nav="glossary">' +
            '<span class="tile-icon tile-c8">📖</span>' +
            '<span class="tile-name">术语词典</span>' +
            '<span class="tile-hint">' + Object.keys(GLOSSARY).length + '个SOHO术语</span>' +
          '</button>' +
        '</div>' +
      '</section>' +

      '<!-- 底部学习进度与存档管理 -->' +
      '<section class="card-panel">' +
        '<div class="panel-header">' +
          '<h2 class="panel-title">学习进度与本地备份</h2>' +
          '<span class="panel-sub">已掌握 ' + st.mastered + ' / ' + st.total + ' 题</span>' +
        '</div>' +
        '<div class="progress-summary-bar"><div class="progress-summary-fill" style="width:' + st.pct + '%"></div></div>' +
        '<div class="progress-stat-row">' +
          '<span>已答题数：<strong>' + st.answered + '/' + st.total + '</strong></span>' +
          '<span>综合正确率：<strong>' + st.acc + '%</strong></span>' +
          '<span>连续学习：<strong>' + st.streakDays + ' 天</strong></span>' +
        '</div>' +
        '<div class="data-action-row">' +
          '<button type="button" class="mini-action-btn" data-action="export-json">📤 导出备份</button>' +
          '<button type="button" class="mini-action-btn" data-action="import-json">📥 导入恢复</button>' +
          '<button type="button" class="mini-action-btn danger-soft" data-action="reset-all">🗑️ 重置进度</button>' +
        '</div>' +
      '</section>' +

      '<footer class="footer-disclaimer">' +
        '免责声明：本程序为教学模拟题，不替代报关行 / 货代 / 代理 / 税务专业意见；具体税率与监管政策以国家官方最新公布为准。纯本地离线运行，进度自动存浏览器。' +
      '</footer>';
  }

  function renderChapters() {
    var html = '<div class="list-stack">';
    CHAPTERS.forEach(function (ch) {
      var st = getChapterStats(ch.id);
      var pct = st.total > 0 ? Math.round((st.mastered / st.total) * 100) : 0;
      html +=
        '<div class="chapter-card" data-start-ch="' + ch.id + '">' +
          '<div class="chapter-left">' +
            '<div class="chapter-title-row">' +
              '<span class="badge badge-blue">' + ch.code + '</span>' +
              '<span class="chapter-name">' + escHtml(ch.name) + '</span>' +
            '</div>' +
            '<div class="chapter-meta">' +
              '<span>题量：<strong>' + st.total + '</strong> 题</span>' +
              '<span>已掌握：<strong>' + st.mastered + '</strong> 题</span>' +
              '<span>正确率：<strong>' + (st.acc == null ? '未刷' : st.acc + '%') + '</strong></span>' +
            '</div>' +
            '<div class="mini-bar"><div class="mini-bar-fill" style="width:' + pct + '%"></div></div>' +
          '</div>' +
          '<button type="button" class="btn btn-primary btn-sm">去刷题</button>' +
        '</div>';
    });
    html += '</div>';
    elMain.innerHTML = html;
  }

  function renderSpecial() {
    var cntSingle = QUESTIONS.filter(function (q) { return q.type === 'single'; }).length;
    var cntJudge = QUESTIONS.filter(function (q) { return q.type === 'judge'; }).length;
    var cntMulti = QUESTIONS.filter(function (q) { return q.type === 'multi'; }).length;
    var cntCalc = QUESTIONS.filter(function (q) { return q.type === 'calc'; }).length;

    var cntEasy = QUESTIONS.filter(function (q) { return q.diff === '易'; }).length;
    var cntMid = QUESTIONS.filter(function (q) { return q.diff === '中'; }).length;
    var cntHard = QUESTIONS.filter(function (q) { return q.diff === '难'; }).length;
    var cntHot = QUESTIONS.filter(function (q) { return q.hot || !!state.wrongBook[q.id]; }).length;
    var cntUnseen = QUESTIONS.filter(function (q) { return !state.records[q.id] || state.records[q.id].attempts === 0; }).length;
    var cntWrong = Object.keys(state.wrongBook).filter(function (id) { return !!Q_BY_ID[id]; }).length;

    var modHtml = '';
    if (MODULES.length > 0) {
      var modTiles = MODULES.map(function (m) {
        var mCnt = QUESTIONS.filter(function (q) { return q.mod === m.id; }).length;
        return (
          '<button type="button" class="special-tile" data-special="mod:' + m.id + '">' +
            '<div class="special-tile-top"><span class="special-tile-name">' + escHtml(m.name) + '</span><span class="special-tile-cnt">' + mCnt + ' 题</span></div>' +
            '<span class="special-tile-sub">' + escHtml(m.sub) + '</span>' +
          '</button>'
        );
      }).join('');
      modHtml =
        '<section class="card-panel">' +
          '<div class="panel-header"><h2 class="panel-title">实战进阶专题（10 大模块 + 全流程模拟单）</h2><span class="panel-sub">真实单证/英文/算账/异常处置</span></div>' +
          '<div class="special-grid">' + modTiles + '</div>' +
        '</section>';
    }

    elMain.innerHTML =
      modHtml +
      '<section class="card-panel">' +
        '<div class="panel-header"><h2 class="panel-title">按题型专项突破</h2><span class="panel-sub">精准攻克各类考法</span></div>' +
        '<div class="special-grid">' +
          '<button type="button" class="special-tile" data-special="type:single">' +
            '<div class="special-tile-top"><span class="special-tile-name">单选题</span><span class="special-tile-cnt">' + cntSingle + ' 题</span></div>' +
            '<span class="special-tile-sub">四选一基础与实操情景</span>' +
          '</button>' +
          '<button type="button" class="special-tile" data-special="type:judge">' +
            '<div class="special-tile-top"><span class="special-tile-name">判断题</span><span class="special-tile-cnt">' + cntJudge + ' 题</span></div>' +
            '<span class="special-tile-sub">快速辨清外贸对错红线</span>' +
          '</button>' +
          '<button type="button" class="special-tile" data-special="type:multi">' +
            '<div class="special-tile-top"><span class="special-tile-name">多选题</span><span class="special-tile-cnt">' + cntMulti + ' 题</span></div>' +
            '<span class="special-tile-sub">全面核查单证与风控要点</span>' +
          '</button>' +
          '<button type="button" class="special-tile" data-special="type:calc">' +
            '<div class="special-tile-top"><span class="special-tile-name">情景计算题</span><span class="special-tile-cnt">' + cntCalc + ' 题</span></div>' +
            '<span class="special-tile-sub">报价毛利/退税/垫资/CBM</span>' +
          '</button>' +
        '</div>' +
      '</section>' +

      '<section class="card-panel">' +
        '<div class="panel-header"><h2 class="panel-title">按难度与高频易错刷</h2><span class="panel-sub">直击最容易丢分的坑</span></div>' +
        '<div class="special-grid">' +
          '<button type="button" class="special-tile" data-special="hot">' +
            '<div class="special-tile-top"><span class="special-tile-name">🔥 易错高频题</span><span class="special-tile-cnt">' + cntHot + ' 题</span></div>' +
            '<span class="special-tile-sub">红线坑题 + 我的错题合集</span>' +
          '</button>' +
          '<button type="button" class="special-tile" data-special="diff:难">' +
            '<div class="special-tile-top"><span class="special-tile-name">💪 困难压轴题</span><span class="special-tile-cnt">' + cntHard + ' 题</span></div>' +
            '<span class="special-tile-sub">综合决策与复杂精算</span>' +
          '</button>' +
          '<button type="button" class="special-tile" data-special="diff:中">' +
            '<div class="special-tile-top"><span class="special-tile-name">📘 中等实务题</span><span class="special-tile-cnt">' + cntMid + ' 题</span></div>' +
            '<span class="special-tile-sub">高频跑单核心操作</span>' +
          '</button>' +
          '<button type="button" class="special-tile" data-special="diff:易">' +
            '<div class="special-tile-top"><span class="special-tile-name">🌱 基础入门题</span><span class="special-tile-cnt">' + cntEasy + ' 题</span></div>' +
            '<span class="special-tile-sub">零基础快速建立框架</span>' +
          '</button>' +
        '</div>' +
      '</section>' +

      '<section class="card-panel">' +
        '<div class="panel-header"><h2 class="panel-title">按做题进度刷</h2><span class="panel-sub">查漏补缺不重复</span></div>' +
        '<div class="special-grid">' +
          '<button type="button" class="special-tile" data-special="unseen">' +
            '<div class="special-tile-top"><span class="special-tile-name">✨ 只刷未做题</span><span class="special-tile-cnt">' + cntUnseen + ' 题</span></div>' +
            '<span class="special-tile-sub">自动过滤已刷过的题目</span>' +
          '</button>' +
          '<button type="button" class="special-tile" data-special="wrong">' +
            '<div class="special-tile-top"><span class="special-tile-name">📕 错题强化消错</span><span class="special-tile-cnt">' + cntWrong + ' 题</span></div>' +
            '<span class="special-tile-sub">连续答对 2 次自动移出</span>' +
          '</button>' +
        '</div>' +
      '</section>';
  }

  function renderWrongFav() {
    var wrongIds = Object.keys(state.wrongBook).filter(function (id) { return !!Q_BY_ID[id]; });
    wrongIds.sort(function (a, b) { return (state.wrongBook[b].lastWrongAt || 0) - (state.wrongBook[a].lastWrongAt || 0); });
    var favIds = state.favorites.filter(function (id) { return !!Q_BY_ID[id]; });

    var html =
      '<div class="seg-tabs">' +
        '<button type="button" class="seg-tab ' + (route.wfTab === 'wrong' ? 'active' : '') + '" data-wf-tab="wrong">错题本 (' + wrongIds.length + ')</button>' +
        '<button type="button" class="seg-tab ' + (route.wfTab === 'fav' ? 'active' : '') + '" data-wf-tab="fav">我的收藏 (' + favIds.length + ')</button>' +
      '</div>';

    if (route.wfTab === 'wrong') {
      html +=
        '<div class="card-panel">' +
          '<div class="panel-header">' +
            '<h2 class="panel-title">错题自动消错规则</h2>' +
            '<button type="button" class="btn btn-outline btn-sm" data-action="clear-wrong" ' + (wrongIds.length === 0 ? 'disabled' : '') + '>清空错题</button>' +
          '</div>' +
          '<p class="muted-hint" style="margin-bottom:12px;">答错自动收录进本页。点击下方「开始错题重做」，每道错题累计<strong>答对 2 次</strong>即自动移出错题本，也可手动移出。</p>' +
          '<button type="button" class="btn btn-primary btn-block" data-action="start-wrong-redo" ' + (wrongIds.length === 0 ? 'disabled' : '') + '>🔥 开始错题重做（共 ' + wrongIds.length + ' 题）</button>' +
        '</div>';

      if (wrongIds.length === 0) {
        html +=
          '<div class="empty-state">' +
            '<div class="empty-emoji">🎉</div>' +
            '<div><strong>错题本空空如也！</strong></div>' +
            '<p class="muted-hint" style="margin-top:6px;">刷题或模拟考试中答错的题目会自动收录到这里。</p>' +
          '</div>';
      } else {
        html += '<div class="list-stack">';
        wrongIds.forEach(function (qid) {
          var q = Q_BY_ID[qid];
          var wb = state.wrongBook[qid];
          var ch = CH_BY_ID[q.ch];
          html +=
            '<div class="q-list-item">' +
              '<div class="q-list-top">' +
                '<div>' +
                  '<span class="badge ' + TYPE_BADGE[q.type] + '">' + TYPE_LABEL[q.type] + '</span> ' +
                  '<span class="badge badge-gray">' + ch.code + ' ' + ch.short + '</span>' +
                '</div>' +
                '<div>' +
                  '<span class="badge badge-red">错 ' + wb.wrongCount + ' 次</span> ' +
                  '<span class="badge badge-green">已重做对 ' + (wb.streakRight || 0) + '/2</span>' +
                '</div>' +
              '</div>' +
              '<p class="q-list-stem">' + escHtml(q.q) + '</p>' +
              '<div class="q-list-actions">' +
                '<button type="button" class="btn btn-outline btn-sm" data-remove-wrong="' + qid + '">手动移出</button>' +
                '<button type="button" class="btn btn-primary btn-sm" data-redo-one="' + qid + '">重做此题</button>' +
              '</div>' +
            '</div>';
        });
        html += '</div>';
      }
    } else {
      html +=
        '<div class="card-panel">' +
          '<div class="panel-header">' +
            '<h2 class="panel-title">收藏高频重点题</h2>' +
            '<button type="button" class="btn btn-outline btn-sm" data-action="clear-fav" ' + (favIds.length === 0 ? 'disabled' : '') + '>清空收藏</button>' +
          '</div>' +
          '<button type="button" class="btn btn-primary btn-block" data-action="start-fav-practice" ' + (favIds.length === 0 ? 'disabled' : '') + '>⭐ 专刷收藏题目（共 ' + favIds.length + ' 题）</button>' +
        '</div>';

      if (favIds.length === 0) {
        html +=
          '<div class="empty-state">' +
            '<div class="empty-emoji">⭐</div>' +
            '<div><strong>收藏夹暂无题目</strong></div>' +
            '<p class="muted-hint" style="margin-top:6px;">刷题时点击底部工具栏「收藏」，可随时回来看解析复习。</p>' +
          '</div>';
      } else {
        html += '<div class="list-stack">';
        favIds.forEach(function (qid) {
          var q = Q_BY_ID[qid];
          var ch = CH_BY_ID[q.ch];
          html +=
            '<div class="q-list-item">' +
              '<div class="q-list-top">' +
                '<div>' +
                  '<span class="badge ' + TYPE_BADGE[q.type] + '">' + TYPE_LABEL[q.type] + '</span> ' +
                  '<span class="badge badge-gray">' + ch.code + ' ' + ch.short + '</span>' +
                '</div>' +
                '<span class="badge badge-orange">难度：' + q.diff + '</span>' +
              '</div>' +
              '<p class="q-list-stem">' + escHtml(q.q) + '</p>' +
              '<div class="q-list-actions">' +
                '<button type="button" class="btn btn-outline btn-sm" data-unfav-one="' + qid + '">取消收藏</button>' +
                '<button type="button" class="btn btn-primary btn-sm" data-fav-one="' + qid + '">练习此题</button>' +
              '</div>' +
            '</div>';
        });
        html += '</div>';
      }
    }

    elMain.innerHTML = html;
  }

  function renderExamIntro() {
    var best = state.exams.length > 0 ? Math.max.apply(null, state.exams.map(function (e) { return e.score; })) : null;
    elMain.innerHTML =
      '<div class="exam-intro-card">' +
        '<div class="exam-intro-banner">' +
          '<div class="exam-intro-icon">📝</div>' +
          '<h2 style="margin:0 0 4px;font-size:20px;">外贸 SOHO 全真模拟考试</h2>' +
          '<div class="panel-sub">按驾考宝典仿真考场规则 · 随机组卷限时作答</div>' +
        '</div>' +
        '<div class="exam-spec-list">' +
          '<div class="exam-spec-item"><div class="exam-spec-lbl">考题数量</div><div class="exam-spec-val">50 题（每题 2 分）</div></div>' +
          '<div class="exam-spec-item"><div class="exam-spec-lbl">考试时间</div><div class="exam-spec-val">45 分钟倒计时</div></div>' +
          '<div class="exam-spec-item"><div class="exam-spec-lbl">及格标准</div><div class="exam-spec-val">满分 100 · 90 分及格</div></div>' +
          '<div class="exam-spec-item"><div class="exam-spec-lbl">历史最高分</div><div class="exam-spec-val">' + (best == null ? '暂无记录' : best + ' 分') + '</div></div>' +
        '</div>' +
        '<ul class="exam-rule-list">' +
          '<li>抽题配比：<strong>30 单选 + 10 判断 + 5 多选 + 5 计算题</strong>，覆盖外贸 SOHO 全流程 14 章。</li>' +
          '<li>仿真考场纪律：<strong>考试中途不显示答案与解析</strong>，交卷或时间耗尽后自动判分并生成逐题回顾。</li>' +
          '<li>错题与未答题交卷后将<strong>自动收录至错题本</strong>，历史成绩自动写入成绩统计页。</li>' +
        '</ul>' +
        '<button type="button" class="btn btn-primary btn-block" data-action="launch-mock-exam">🚀 开始全真模拟考试</button>' +
      '</div>';
  }

  function renderSecretPapers() {
    var html =
      '<div class="card-panel" style="background:linear-gradient(135deg,#fff8eb,#fffbeb);border-color:#fde68a;">' +
        '<div class="panel-title" style="color:#92400e;">🏆 考前密卷（5 套固定精选试卷）</div>' +
        '<p class="muted-hint" style="margin:4px 0 0;color:#b45309;">每套密卷固定 50 题、限时 45 分钟、90 分及格，整套作答统一交卷判分，适合考前集中冲刺。</p>' +
      '</div>' +
      '<div class="list-stack">';

    SECRET_PAPERS.forEach(function (sp) {
      var hist = state.exams.filter(function (e) { return e.paperId === sp.id; });
      var best = hist.length > 0 ? Math.max.apply(null, hist.map(function (e) { return e.score; })) : null;
      html +=
        '<div class="chapter-card" data-start-secret="' + sp.id + '">' +
          '<div class="chapter-left">' +
            '<div class="chapter-title-row">' +
              '<span class="badge badge-orange">' + escHtml(sp.tag) + '</span>' +
              '<span class="chapter-name">' + escHtml(sp.title) + '</span>' +
            '</div>' +
            '<div class="chapter-meta" style="margin-bottom:4px;"><span>' + escHtml(sp.desc) + '</span></div>' +
            '<div class="chapter-meta">' +
              '<span>题量：<strong>50 题</strong></span>' +
              '<span>最高分：<strong>' + (best == null ? '未考' : best + ' 分' + (best >= 90 ? '（已及格）' : '')) + '</strong></span>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="btn btn-primary btn-sm">开考</button>' +
        '</div>';
    });

    html += '</div>';
    elMain.innerHTML = html;
  }

  function renderQuizOrExam() {
    var isExam = route.view === 'exam_run';
    var ctx = isExam ? route.exam : route.quiz;
    if (!ctx) return;

    var qid = ctx.ids[ctx.idx];
    var q = Q_BY_ID[qid];
    var ch = CH_BY_ID[q.ch];

    var userChoice = null;
    var submitted = false;
    var isRight = false;
    var removedNotice = '';

    if (isExam) {
      userChoice = ctx.picks[qid];
    } else {
      var ansObj = ctx.answers[qid];
      if (ansObj && ansObj.submitted) {
        submitted = true;
        userChoice = ansObj.choice;
        isRight = ansObj.isRight;
        removedNotice = ansObj.removedNotice || '';
      } else if (q.type === 'multi') {
        userChoice = ctx.multiDraft[qid] || [];
      }
    }

    var html = '<div class="quiz-card" id="quizSwipeArea">';

    // 错题重做模式进度提示条
    if (!isExam && ctx.mode === 'wrong_redo') {
      var wb = state.wrongBook[qid];
      if (wb) {
        html +=
          '<div class="wrong-redo-banner">' +
            '<span>📕 累计错 ' + wb.wrongCount + ' 次 · 已答对 ' + (wb.streakRight || 0) + '/2 次（对满 2 次自动移出）</span>' +
            '<button type="button" class="btn btn-outline btn-sm" style="padding:3px 8px;font-size:11.5px;" data-remove-wrong-live="' + qid + '">手动移出</button>' +
          '</div>';
      } else if (removedNotice) {
        html += '<div class="wrong-redo-banner" style="background:#ecfdf3;border-color:#86efac;color:#15803d;"><span>' + escHtml(removedNotice) + '</span></div>';
      }
    }

    // 同一道题内共享去重表（题干 -> 选项 -> 解析，同一术语仅首次标注）
    var qSeen = {};

    // 题目元信息标签
    html +=
      '<div class="quiz-meta-row">' +
        '<span class="badge ' + TYPE_BADGE[q.type] + '">' + TYPE_LABEL[q.type] + '</span>' +
        '<span class="badge badge-gray">' + ch.code + ' · ' + ch.short + '</span>' +
        '<span class="badge badge-orange">难度：' + q.diff + '</span>' +
        (q.hot ? '<span class="badge badge-red">易错高频</span>' : '') +
      '</div>' +
      '<h2 class="quiz-stem">' + (ctx.idx + 1) + '. ' + annotateHtml(q.q, qSeen) + '</h2>' +
      '<div class="options-list">';

    // 选项按钮列表（使用 div[role=button] 避免原生 disabled button 吞掉行内小问号 ? 的点击事件）
    q.options.forEach(function (optText, i) {
      var cls = 'opt-btn';
      var statusIcon = '';
      var isPicked = Array.isArray(userChoice) ? userChoice.indexOf(i) >= 0 : userChoice === i;

      if (isExam) {
        if (isPicked) cls += ' selected';
      } else if (submitted) {
        var isTrueOpt = q.type === 'multi' ? q.ans.indexOf(i) >= 0 : q.ans === i;
        if (isTrueOpt) {
          cls += ' correct';
          statusIcon = '✓';
        } else if (isPicked && !isTrueOpt) {
          cls += ' wrong';
          statusIcon = '✗';
        }
      } else if (isPicked) {
        cls += ' selected';
      }

      var locked = !isExam && submitted;
      html +=
        '<div role="button" tabindex="0" class="' + cls + (locked ? ' is-locked' : '') + '" data-opt-idx="' + i + '"' + (locked ? ' data-locked="1" aria-disabled="true"' : '') + '>' +
          '<span class="opt-key">' + LETTERS[i] + '</span>' +
          '<span class="opt-text">' + annotateHtml(optText, qSeen) + '</span>' +
          (statusIcon ? '<span class="opt-status-icon">' + statusIcon + '</span>' : '') +
        '</div>';
    });

    html += '</div>';

    // 多选题确认提交按钮（仅练习模式且未提交时显示）
    if (!isExam && q.type === 'multi' && !submitted) {
      var pickedLen = Array.isArray(userChoice) ? userChoice.length : 0;
      html +=
        '<div class="multi-submit-wrap">' +
          '<button type="button" class="btn btn-primary btn-block" data-action="submit-multi" ' + (pickedLen < 2 ? 'disabled' : '') + '>' +
            '确认提交多选答案（已选 ' + pickedLen + ' 项）' +
          '</button>' +
        '</div>';
    }

    // 练习模式答完自动展开解析 + 行内注解 + 关联术语条
    if (!isExam && submitted) {
      html +=
        '<div class="exp-box ' + (isRight ? 'is-right' : 'is-wrong') + '">' +
          '<div class="exp-verdict ' + (isRight ? 'ok' : 'err') + '">' +
            (isRight ? '✓ 回答正确！' : '✗ 回答错误') +
            '<span class="badge ' + (isRight ? 'badge-green' : 'badge-red') + '">正确答案：' + formatAns(q, q.ans) + '</span>' +
            (!isRight ? '<span class="badge badge-gray">你的选择：' + formatAns(q, userChoice) + '</span>' : '') +
          '</div>' +
          (removedNotice ? '<div style="font-size:13px;font-weight:700;color:#15803d;margin-bottom:6px;">' + escHtml(removedNotice) + '</div>' : '') +
          '<div class="exp-label">白话解析</div>' +
          '<p class="exp-text">' + annotateHtml(q.exp, qSeen) + '</p>';

      if (q.terms && q.terms.length > 0) {
        html += '<div class="terms-row"><span class="terms-row-title">关联术语（点 ? 看解释）：</span>';
        q.terms.forEach(function (tk) {
          var t = GLOSSARY[tk];
          if (!t) return;
          html += '<span role="button" tabindex="0" class="term-chip" data-term="' + tk + '">' + escHtml(t.cn) + '<i class="term-qmark">?</i></span>';
        });
        html += '</div>';
      }
      html += '</div>';
    }

    html += '</div>';
    html += '<div class="swipe-hint">← 手机可左右滑动切题 · 键盘方向键 ← / → 也可切题 →</div>';
    elMain.innerHTML = html;
  }

  function renderExamResult() {
    var r = route.examResult;
    if (!r) { route.view = 'home'; render(); return; }

    var wrongDetails = r.details.filter(function (d) { return !d.ok; });
    var shown = route.resultFilter === 'wrong' ? wrongDetails : r.details;

    var html =
      '<section class="score-hero ' + (r.passed ? 'passed' : 'failed') + '">' +
        '<div style="font-size:13px;opacity:0.9;margin-bottom:4px;">' + escHtml(r.title) + ' · ' + escHtml(r.dateStr) + '</div>' +
        '<div><span class="score-num">' + r.score + '</span><span class="score-unit">分</span></div>' +
        '<div class="score-verdict">' + (r.passed ? '🎉 恭喜及格！（90 分达标）' : '💪 暂未及格（90 分及格，再练一轮！）') + '</div>' +
        '<div class="score-metrics-row">' +
          '<div class="score-metric"><div class="score-metric-val">' + r.right + '</div><div class="score-metric-lbl">答对</div></div>' +
          '<div class="score-metric"><div class="score-metric-val">' + r.wrong + '</div><div class="score-metric-lbl">答错</div></div>' +
          '<div class="score-metric"><div class="score-metric-val">' + r.unanswered + '</div><div class="score-metric-lbl">未答</div></div>' +
          '<div class="score-metric"><div class="score-metric-val">' + formatTime(r.durationSec) + '</div><div class="score-metric-lbl">用时</div></div>' +
        '</div>' +
      '</section>' +

      '<div class="card-panel" style="display:flex;gap:8px;flex-wrap:wrap;justify-content:space-between;align-items:center;">' +
        '<span class="panel-sub" style="color:var(--text-sub);">本次答错及未答的 <strong>' + wrongDetails.length + ' 题</strong>已自动加入错题本</span>' +
        '<div style="display:flex;gap:8px;">' +
          '<button type="button" class="btn btn-outline btn-sm" data-nav="stats">查看成绩统计</button>' +
          '<button type="button" class="btn btn-primary btn-sm" data-action="retake-exam">再考一次</button>' +
        '</div>' +
      '</div>' +

      '<div class="seg-tabs">' +
        '<button type="button" class="seg-tab ' + (route.resultFilter === 'all' ? 'active' : '') + '" data-res-filter="all">全部题目 (' + r.details.length + ')</button>' +
        '<button type="button" class="seg-tab ' + (route.resultFilter === 'wrong' ? 'active' : '') + '" data-res-filter="wrong">只看错题/未答 (' + wrongDetails.length + ')</button>' +
      '</div>' +

      '<div class="list-stack">';

    if (shown.length === 0) {
      html += '<div class="empty-state"><div class="empty-emoji">🏆</div><strong>满分通关！一道错题都没有！</strong></div>';
    } else {
      shown.forEach(function (d) {
        var q = Q_BY_ID[d.qid];
        if (!q) return;
        var origIdx = r.details.indexOf(d) + 1;
        var ch = CH_BY_ID[q.ch];
        var cls = d.ok ? 'review-item' : (d.empty ? 'review-item rev-empty' : 'review-item rev-wrong');
        var rSeen = {};
        html +=
          '<div class="' + cls + '">' +
            '<div class="q-list-top">' +
              '<div>' +
                '<span class="badge ' + TYPE_BADGE[q.type] + '">第 ' + origIdx + ' 题 · ' + TYPE_LABEL[q.type] + '</span> ' +
                '<span class="badge badge-gray">' + ch.code + ' ' + ch.short + '</span>' +
              '</div>' +
              '<span class="badge ' + (d.ok ? 'badge-green' : 'badge-red') + '">' + (d.ok ? '答对' : (d.empty ? '未答' : '答错')) + '</span>' +
            '</div>' +
            '<div style="font-weight:700;font-size:14.5px;margin:6px 0;">' + annotateHtml(q.q, rSeen) + '</div>' +
            '<div class="review-ans-line">' +
              '<span style="color:' + (d.ok ? 'var(--green)' : 'var(--red)') + '">你的选择：' + formatAns(q, d.pick) + '</span>' +
              '<span style="color:var(--green)">正确答案：' + formatAns(q, q.ans) + '</span>' +
            '</div>' +
            '<p class="exp-text" style="font-size:13.5px;color:var(--text-sub);"><strong>解析：</strong>' + annotateHtml(q.exp, rSeen) + '</p>';

        if (q.terms && q.terms.length > 0) {
          html += '<div class="terms-row">';
          q.terms.forEach(function (tk) {
            var t = GLOSSARY[tk];
            if (!t) return;
            html += '<span role="button" tabindex="0" class="term-chip" data-term="' + tk + '">' + escHtml(t.cn) + '<i class="term-qmark">?</i></span>';
          });
          html += '</div>';
        }
        html += '</div>';
      });
    }
    html += '</div>';
    elMain.innerHTML = html;
  }

  function renderStats() {
    var st = getOverallStats();
    var examCnt = state.exams.length;
    var highScore = examCnt > 0 ? Math.max.apply(null, state.exams.map(function (e) { return e.score; })) : null;
    var avgScore = examCnt > 0 ? Math.round(state.exams.reduce(function (s, e) { return s + e.score; }, 0) / examCnt) : null;

    // 计算 14 章统计与薄弱章节 Top 3
    var chList = CHAPTERS.map(function (ch) {
      var cs = getChapterStats(ch.id);
      return { ch: ch, cs: cs };
    });

    var attemptedChs = chList.filter(function (x) { return x.cs.acc != null; });
    attemptedChs.sort(function (a, b) { return a.cs.acc - b.cs.acc; });
    var weakTop3 = attemptedChs.slice(0, 3);
    if (weakTop3.length < 3) {
      chList.filter(function (x) { return x.cs.acc == null; }).slice(0, 3 - weakTop3.length).forEach(function (x) {
        weakTop3.push(x);
      });
    }

    var html =
      '<div class="stat-kpi-4">' +
        '<div class="stat-kpi-box"><div class="stat-kpi-v">' + examCnt + '</div><div class="stat-kpi-l">考试次数</div></div>' +
        '<div class="stat-kpi-box"><div class="stat-kpi-v">' + (highScore == null ? '--' : highScore + '分') + '</div><div class="stat-kpi-l">历史最高</div></div>' +
        '<div class="stat-kpi-box"><div class="stat-kpi-v">' + (avgScore == null ? '--' : avgScore + '分') + '</div><div class="stat-kpi-l">平均分数</div></div>' +
        '<div class="stat-kpi-box"><div class="stat-kpi-v">' + st.acc + '%</div><div class="stat-kpi-l">总正确率</div></div>' +
      '</div>' +

      '<!-- 薄弱章节 Top 3 -->' +
      '<section class="weak-card">' +
        '<div class="panel-header" style="margin-bottom:4px;">' +
          '<h2 class="panel-title" style="color:#9a3412;">🎯 薄弱章节优先补强（Top 3）</h2>' +
          '<span class="panel-sub" style="color:#c2410c;">点击直达本章刷题</span>' +
        '</div>';

    weakTop3.forEach(function (item, idx) {
      var label = item.cs.acc == null ? '尚未练习' : ('正确率 ' + item.cs.acc + '%');
      html +=
        '<div class="weak-item">' +
          '<div style="min-width:0;">' +
            '<div style="font-weight:800;font-size:14px;color:#7c2d12;">' + (idx + 1) + '. ' + item.ch.code + ' ' + escHtml(item.ch.name) + '</div>' +
            '<div style="font-size:12px;color:#9a3412;">' + label + ' · 已掌握 ' + item.cs.mastered + '/' + item.cs.total + ' 题</div>' +
          '</div>' +
          '<button type="button" class="btn btn-primary btn-sm" data-weak-ch="' + item.ch.id + '">去补强</button>' +
        '</div>';
    });
    html += '</section>';

    // 14 章正确率条形图
    html +=
      '<section class="card-panel">' +
        '<div class="panel-header">' +
          '<h2 class="panel-title">14 章节正确率分布图</h2>' +
          '<span class="panel-sub">点任意章节可直接练习</span>' +
        '</div>';

    chList.forEach(function (item) {
      var acc = item.cs.acc;
      var barCls = acc == null ? 'none' : (acc >= 85 ? 'good' : (acc >= 60 ? 'mid' : 'weak'));
      var w = acc == null ? 4 : Math.max(4, acc);
      html +=
        '<div class="bar-chart-row" data-weak-ch="' + item.ch.id + '">' +
          '<div class="bar-chart-head">' +
            '<span class="bar-chart-name">' + item.ch.code + ' ' + escHtml(item.ch.short) + '</span>' +
            '<span class="bar-chart-val">' + (acc == null ? '未刷' : acc + '%') + ' (' + item.cs.answered + '/' + item.cs.total + ')</span>' +
          '</div>' +
          '<div class="bar-track"><div class="bar-fill ' + barCls + '" style="width:' + w + '%"></div></div>' +
        '</div>';
    });
    html += '</section>';

    // 历次考试成绩单列表
    html +=
      '<section class="card-panel">' +
        '<div class="panel-header">' +
          '<h2 class="panel-title">历次模拟考 & 密卷记录</h2>' +
          '<span class="panel-sub">最近 ' + state.exams.length + ' 场</span>' +
        '</div>';

    if (state.exams.length === 0) {
      html += '<p class="muted-hint">还没有交卷记录，去「模拟考试」或「考前密卷」测一下真实水平吧！</p>';
    } else {
      html += '<div class="list-stack">';
      state.exams.forEach(function (e, idx) {
        html +=
          '<div class="q-list-item" style="display:flex;align-items:center;justify-content:space-between;gap:10px;">' +
            '<div style="min-width:0;">' +
              '<div style="font-weight:800;font-size:14.5px;">' + escHtml(e.title) + ' ' +
                '<span class="badge ' + (e.passed ? 'badge-green' : 'badge-red') + '">' + (e.passed ? '及格' : '未及格') + '</span>' +
              '</div>' +
              '<div class="panel-sub" style="margin-top:3px;">' + escHtml(e.dateStr) + ' · 对 ' + e.right + ' / 错 ' + e.wrong + ' · 用时 ' + formatTime(e.durationSec) + '</div>' +
            '</div>' +
            '<div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">' +
              '<strong style="font-size:20px;color:' + (e.passed ? 'var(--green)' : 'var(--red)') + ';">' + e.score + '分</strong>' +
              '<button type="button" class="btn btn-outline btn-sm" data-view-exam-idx="' + idx + '">回顾</button>' +
            '</div>' +
          '</div>';
      });
      html += '</div>';
    }
    html += '</section>';
    elMain.innerHTML = html;
  }

  function renderTips() {
    var html = '<div class="chip-scroll">';
    html += '<button type="button" class="filter-chip ' + (route.tipsCh === 0 ? 'active' : '') + '" data-tips-ch="0">全部 14 章（84 条）</button>';
    CHAPTERS.forEach(function (ch) {
      html += '<button type="button" class="filter-chip ' + (route.tipsCh === ch.id ? 'active' : '') + '" data-tips-ch="' + ch.id + '">' + ch.code + ' ' + ch.short + '</button>';
    });
    html += '</div><div class="list-stack">';

    TIPS.forEach(function (block) {
      if (route.tipsCh !== 0 && block.ch !== route.tipsCh) return;
      var ch = CH_BY_ID[block.ch];
      html +=
        '<section class="card-panel" style="margin-bottom:0;">' +
          '<div class="panel-header">' +
            '<div><span class="badge badge-blue">' + ch.code + '</span> <strong style="font-size:15px;">' + escHtml(ch.name) + '</strong></div>' +
            '<button type="button" class="btn btn-primary btn-sm" data-tip-practice="' + ch.id + '">刷本章题</button>' +
          '</div>' +
          '<ul class="tip-list">';
      block.items.forEach(function (txt) {
        html += '<li class="tip-item">' + escHtml(txt) + '</li>';
      });
      html += '</ul></section>';
    });

    html += '</div>';
    elMain.innerHTML = html;
  }

  function renderSearch(keepInput) {
    if (!keepInput) {
      elMain.innerHTML =
        '<div class="search-bar-box">' +
          '<input type="search" id="searchQInput" class="search-input" placeholder="输入关键词搜索题干、选项或解析（如：提单、FOB、定金、退税、电放）" value="' + escHtml(route.searchQuery) + '">' +
          '<button type="button" class="btn btn-primary" id="searchQClear">清空</button>' +
        '</div>' +
        '<div id="searchResultsWrap"></div>';
    }
    var wrap = document.getElementById('searchResultsWrap');
    if (!wrap) return;
    var kw = (route.searchQuery || '').trim();
    if (!kw) {
      var hotTags = ['FOB', 'EXW', '退税', '定金', '电放', '买单', '低报', '水单', 'O/A', 'CBM', 'FORM E', '毛利率'];
      var h = '<div class="card-panel"><div class="panel-title" style="margin-bottom:10px;">高频热搜关键词</div><div style="display:flex;flex-wrap:wrap;gap:8px;">';
      hotTags.forEach(function (tag) {
        h += '<button type="button" class="filter-chip" data-hot-kw="' + tag + '">' + tag + '</button>';
      });
      h += '</div><p class="muted-hint" style="margin-top:12px;">支持在全部 ' + QUESTIONS.length + ' 道题的题干、选项及白话解析中全文即时检索，点中题目直接练习。</p></div>';
      wrap.innerHTML = h;
      return;
    }

    var kwLow = kw.toLowerCase();
    var hits = QUESTIONS.filter(function (q) {
      var ch = CH_BY_ID[q.ch];
      return q.q.toLowerCase().indexOf(kwLow) >= 0 ||
        q.exp.toLowerCase().indexOf(kwLow) >= 0 ||
        ch.name.toLowerCase().indexOf(kwLow) >= 0 ||
        q.options.some(function (o) { return o.toLowerCase().indexOf(kwLow) >= 0; });
    });

    if (hits.length === 0) {
      wrap.innerHTML = '<div class="empty-state"><div class="empty-emoji">🔍</div><strong>没有找到包含「' + escHtml(kw) + '」的题目</strong><p class="muted-hint" style="margin-top:6px;">换个更简短的关键词试试，如：提单、定金、FOB、报关。</p></div>';
      return;
    }

    var html = '<div class="panel-header"><span class="panel-sub">共找到 <strong>' + hits.length + '</strong> 道匹配题目</span>' +
      '<button type="button" class="btn btn-primary btn-sm" data-action="practice-search-all">连刷这 ' + hits.length + ' 题</button></div>' +
      '<div class="list-stack">';

    hits.slice(0, 60).forEach(function (q) {
      var ch = CH_BY_ID[q.ch];
      html +=
        '<div class="q-list-item" style="cursor:pointer;" data-search-open="' + q.id + '">' +
          '<div class="q-list-top">' +
            '<div><span class="badge ' + TYPE_BADGE[q.type] + '">' + TYPE_LABEL[q.type] + '</span> ' +
            '<span class="badge badge-gray">' + ch.code + ' ' + ch.short + '</span></div>' +
            '<span class="badge badge-green">点进练习 →</span>' +
          '</div>' +
          '<p class="q-list-stem" style="-webkit-line-clamp:3;">' + highlightText(q.q, kw) + '</p>' +
          '<div class="panel-sub" style="line-height:1.45;">解析：' + highlightText(q.exp.slice(0, 90) + (q.exp.length > 90 ? '…' : ''), kw) + '</div>' +
        '</div>';
    });
    if (hits.length > 60) {
      html += '<p class="muted-hint" style="text-align:center;">已展示前 60 条，可点击上方「连刷」或输入更精确关键词缩小范围。</p>';
    }
    html += '</div>';
    wrap.innerHTML = html;
  }

  function renderGlossary(keepInput) {
    var keys = Object.keys(GLOSSARY);
    var cats = ['全部'];
    keys.forEach(function (k) {
      var c = GLOSSARY[k].cat;
      if (cats.indexOf(c) < 0) cats.push(c);
    });

    if (!keepInput) {
      elMain.innerHTML =
        '<div class="search-bar-box">' +
          '<input type="search" id="glossInput" class="search-input" placeholder="搜索术语中文、英文缩写或大白话（共 ' + keys.length + ' 个）" value="' + escHtml(route.glossQuery) + '">' +
        '</div>' +
        '<div id="glossCatsWrap" class="chip-scroll"></div>' +
        '<div id="glossListWrap"></div>';
    }

    var catsWrap = document.getElementById('glossCatsWrap');
    var listWrap = document.getElementById('glossListWrap');
    if (!catsWrap || !listWrap) return;

    var chHtml = '';
    cats.forEach(function (c) {
      chHtml += '<button type="button" class="filter-chip ' + (route.glossCat === c ? 'active' : '') + '" data-gloss-cat="' + escHtml(c) + '">' + escHtml(c) + '</button>';
    });
    catsWrap.innerHTML = chHtml;

    var kw = (route.glossQuery || '').trim().toLowerCase();
    var filtered = keys.filter(function (k) {
      var t = GLOSSARY[k];
      if (route.glossCat !== '全部' && t.cat !== route.glossCat) return false;
      if (!kw) return true;
      return t.cn.toLowerCase().indexOf(kw) >= 0 ||
        t.en.toLowerCase().indexOf(kw) >= 0 ||
        t.plain.toLowerCase().indexOf(kw) >= 0 ||
        t.pitfall.toLowerCase().indexOf(kw) >= 0;
    });

    if (filtered.length === 0) {
      listWrap.innerHTML = '<div class="empty-state"><div class="empty-emoji">📖</div><strong>未找到匹配的外贸术语</strong></div>';
      return;
    }

    var html = '<div class="list-stack">';
    filtered.forEach(function (k) {
      var t = GLOSSARY[k];
      var relCount = QUESTIONS.filter(function (q) { return q.terms && q.terms.indexOf(k) >= 0; }).length;
      html +=
        '<div class="gloss-card">' +
          '<div class="gloss-head">' +
            '<div>' +
              '<div class="gloss-cn">' + escHtml(t.cn) + '</div>' +
              '<div class="gloss-en">' + escHtml(t.en) + '</div>' +
            '</div>' +
            '<span class="badge badge-blue">' + escHtml(t.cat) + '</span>' +
          '</div>' +
          '<p class="gloss-plain">' + escHtml(t.plain) + '</p>' +
          '<p class="gloss-pit"><strong>避坑要点：</strong>' + escHtml(t.pitfall) + '</p>' +
          (relCount > 0 ? '<div style="margin-top:9px;text-align:right;"><button type="button" class="btn btn-outline btn-sm" data-gloss-practice="' + k + '">刷关联真题（' + relCount + ' 题）→</button></div>' : '') +
        '</div>';
    });
    html += '</div>';
    listWrap.innerHTML = html;
  }

  /* ========== 总渲染分发 ========== */
  function render() {
    renderTopBar();
    renderBottomBar();
    switch (route.view) {
      case 'home': renderHome(); break;
      case 'chapters': renderChapters(); break;
      case 'special': renderSpecial(); break;
      case 'wrongfav': renderWrongFav(); break;
      case 'exam_intro': renderExamIntro(); break;
      case 'secret': renderSecretPapers(); break;
      case 'quiz': renderQuizOrExam(); break;
      case 'exam_run': renderQuizOrExam(); break;
      case 'exam_result': renderExamResult(); break;
      case 'stats': renderStats(); break;
      case 'tips': renderTips(); break;
      case 'search': renderSearch(false); break;
      case 'glossary': renderGlossary(false); break;
      default: route.view = 'home'; renderHome(); break;
    }
  }

  /* ========== 选项作答与翻题交互 ========== */
  function handleOptionClick(optIdx) {
    if (route.view === 'exam_run' && route.exam) {
      var ex = route.exam;
      var qid = ex.ids[ex.idx];
      var q = Q_BY_ID[qid];
      if (q.type === 'multi') {
        var arr = Array.isArray(ex.picks[qid]) ? ex.picks[qid].slice() : [];
        var pos = arr.indexOf(optIdx);
        if (pos >= 0) arr.splice(pos, 1); else arr.push(optIdx);
        ex.picks[qid] = arr;
      } else {
        ex.picks[qid] = optIdx;
      }
      render();
      return;
    }

    if (route.view === 'quiz' && route.quiz) {
      var qz = route.quiz;
      var qid2 = qz.ids[qz.idx];
      var q2 = Q_BY_ID[qid2];
      if (qz.answers[qid2] && qz.answers[qid2].submitted) return;

      if (q2.type === 'multi') {
        var draft = Array.isArray(qz.multiDraft[qid2]) ? qz.multiDraft[qid2].slice() : [];
        var p = draft.indexOf(optIdx);
        if (p >= 0) draft.splice(p, 1); else draft.push(optIdx);
        qz.multiDraft[qid2] = draft;
        renderQuizOrExam();
      } else {
        finalizeQuizQuestion(q2, optIdx);
      }
    }
  }

  function finalizeQuizQuestion(q, choice) {
    var qz = route.quiz;
    var ok = isCorrectAnswer(q, choice);
    var notice = recordAnswer(q, ok, qz.mode === 'wrong_redo');
    qz.answers[q.id] = {
      choice: choice,
      submitted: true,
      isRight: ok,
      removedNotice: notice
    };
    if (ok) qz.rightCnt += 1; else qz.wrongCnt += 1;
    if (qz.mode === 'sequential') {
      state.seqIndex = Math.min(qz.idx + 1, qz.ids.length - 1);
      saveState();
    }
    render();
  }

  function moveQuestion(delta) {
    if (route.view === 'quiz' && route.quiz) {
      var next = route.quiz.idx + delta;
      if (next < 0 || next >= route.quiz.ids.length) return;
      route.quiz.idx = next;
      if (route.quiz.mode === 'sequential') {
        state.seqIndex = next;
        saveState();
      }
      render();
      window.scrollTo(0, 0);
    } else if (route.view === 'exam_run' && route.exam) {
      var next2 = route.exam.idx + delta;
      if (next2 < 0 || next2 >= route.exam.ids.length) return;
      route.exam.idx = next2;
      render();
      window.scrollTo(0, 0);
    }
  }

  function requestExamSubmit() {
    if (!route.exam) return;
    var ex = route.exam;
    var answered = 0;
    ex.ids.forEach(function (qid) {
      var v = ex.picks[qid];
      if (v != null && (!Array.isArray(v) || v.length > 0)) answered++;
    });
    var left = ex.ids.length - answered;
    openConfirmModal({
      title: '确认交卷判分？',
      message: left > 0
        ? '你已作答 ' + answered + ' 题，还有 ' + left + ' 题未作答（未答题按错题计分）。确认现在交卷并查看成绩单吗？'
        : '全部 ' + ex.ids.length + ' 题均已完成！确认现在交卷查看成绩单与逐题解析吗？',
      okText: '确认交卷',
      btnClass: 'btn-primary',
      doubleConfirm: false,
      onConfirm: gradeAndFinishExam
    });
  }

  /* ========== 统一事件委托 ========== */
  document.addEventListener('click', function (ev) {
    var target = ev.target;

    // 术语 ? 标签（优先级最高，点小问号弹窗看注解，不误触外层选项）
    var termEl = target.closest('[data-term]');
    if (termEl) {
      ev.preventDefault();
      ev.stopPropagation();
      openTermModal(termEl.getAttribute('data-term'));
      return;
    }

    // 选项按钮
    var optEl = target.closest('[data-opt-idx]');
    if (optEl && !optEl.disabled && !optEl.hasAttribute('data-locked')) {
      handleOptionClick(parseInt(optEl.getAttribute('data-opt-idx'), 10));
      return;
    }

    // 导航切换
    var navEl = target.closest('[data-nav]');
    if (navEl) {
      stopExamTimer();
      route.view = navEl.getAttribute('data-nav');
      render();
      window.scrollTo(0, 0);
      return;
    }

    // 答题卡跳题
    var jumpEl = target.closest('[data-jump-idx]');
    if (jumpEl) {
      var jIdx = parseInt(jumpEl.getAttribute('data-jump-idx'), 10);
      if (route.view === 'quiz' && route.quiz) {
        route.quiz.idx = jIdx;
        if (route.quiz.mode === 'sequential') {
          state.seqIndex = jIdx;
          saveState();
        }
      } else if (route.view === 'exam_run' && route.exam) {
        route.exam.idx = jIdx;
      }
      elSheetModal.classList.add('hidden');
      render();
      window.scrollTo(0, 0);
      return;
    }

    // 字体选择
    var fontBtn = target.closest('[data-set-font]');
    if (fontBtn) {
      applyFontSize(fontBtn.getAttribute('data-set-font'));
      showToast('字体已切换为：' + ({ sm: '小号', md: '中号', lg: '大号' }[state.fontSize]));
      elFontModal.classList.add('hidden');
      return;
    }

    // 章节卡片
    var chEl = target.closest('[data-start-ch]');
    if (chEl) {
      startChapterPractice(parseInt(chEl.getAttribute('data-start-ch'), 10), 'chapters');
      return;
    }

    var weakEl = target.closest('[data-weak-ch]');
    if (weakEl) {
      startChapterPractice(parseInt(weakEl.getAttribute('data-weak-ch'), 10), 'stats');
      return;
    }

    var tipPrEl = target.closest('[data-tip-practice]');
    if (tipPrEl) {
      startChapterPractice(parseInt(tipPrEl.getAttribute('data-tip-practice'), 10), 'tips');
      return;
    }

    // 考前密卷卡片
    var secEl = target.closest('[data-start-secret]');
    if (secEl) {
      startExamSession('secret', secEl.getAttribute('data-start-secret'));
      return;
    }

    // 专项练习卡片
    var spEl = target.closest('[data-special]');
    if (spEl) {
      var code = spEl.getAttribute('data-special');
      var ids = [], title = '专项练习';
      if (code.indexOf('mod:') === 0) {
        var mId = code.split(':')[1];
        ids = QUESTIONS.filter(function (q) { return q.mod === mId; }).map(function (q) { return q.id; });
        title = (MOD_BY_ID[mId] ? MOD_BY_ID[mId].name : mId);
      } else if (code.indexOf('type:') === 0) {
        var tp = code.split(':')[1];
        ids = QUESTIONS.filter(function (q) { return q.type === tp; }).map(function (q) { return q.id; });
        title = TYPE_LABEL[tp] + '专项';
      } else if (code.indexOf('diff:') === 0) {
        var df = code.split(':')[1];
        ids = QUESTIONS.filter(function (q) { return q.diff === df; }).map(function (q) { return q.id; });
        title = '难度「' + df + '」专项';
      } else if (code === 'hot') {
        ids = QUESTIONS.filter(function (q) { return q.hot || !!state.wrongBook[q.id]; }).map(function (q) { return q.id; });
        title = '易错高频专项';
      } else if (code === 'unseen') {
        ids = QUESTIONS.filter(function (q) { return !state.records[q.id] || state.records[q.id].attempts === 0; }).map(function (q) { return q.id; });
        title = '未做新题专刷';
      } else if (code === 'wrong') {
        startWrongRedo();
        return;
      }
      startQuiz({ mode: 'special', title: title, ids: ids, backView: 'special', emptyMsg: '该专项暂无剩余题目！' });
      return;
    }

    // 错题·收藏页签与操作
    var wfTab = target.closest('[data-wf-tab]');
    if (wfTab) {
      route.wfTab = wfTab.getAttribute('data-wf-tab');
      renderWrongFav();
      return;
    }

    var rmWrong = target.closest('[data-remove-wrong]');
    if (rmWrong) {
      var idRm = rmWrong.getAttribute('data-remove-wrong');
      delete state.wrongBook[idRm];
      saveState();
      showToast('已移出错题本');
      renderWrongFav();
      return;
    }

    var rmWrongLive = target.closest('[data-remove-wrong-live]');
    if (rmWrongLive) {
      var idRm2 = rmWrongLive.getAttribute('data-remove-wrong-live');
      delete state.wrongBook[idRm2];
      saveState();
      showToast('已手动移出错题本');
      render();
      return;
    }

    var redoOne = target.closest('[data-redo-one]');
    if (redoOne) {
      startWrongRedo(redoOne.getAttribute('data-redo-one'));
      return;
    }

    var unfavOne = target.closest('[data-unfav-one]');
    if (unfavOne) {
      toggleFavorite(unfavOne.getAttribute('data-unfav-one'));
      renderWrongFav();
      return;
    }

    var favOne = target.closest('[data-fav-one]');
    if (favOne) {
      startFavPractice(favOne.getAttribute('data-fav-one'));
      return;
    }

    // 成绩单筛选 & 历史考试回顾
    var rfBtn = target.closest('[data-res-filter]');
    if (rfBtn) {
      route.resultFilter = rfBtn.getAttribute('data-res-filter');
      renderExamResult();
      return;
    }

    var viewExBtn = target.closest('[data-view-exam-idx]');
    if (viewExBtn) {
      var idxEx = parseInt(viewExBtn.getAttribute('data-view-exam-idx'), 10);
      if (state.exams[idxEx]) {
        route.examResult = state.exams[idxEx];
        route.resultFilter = 'all';
        route.view = 'exam_result';
        render();
        window.scrollTo(0, 0);
      }
      return;
    }

    // 答题技巧章节过滤
    var tipChBtn = target.closest('[data-tips-ch]');
    if (tipChBtn) {
      route.tipsCh = parseInt(tipChBtn.getAttribute('data-tips-ch'), 10);
      renderTips();
      return;
    }

    // 搜索热词与点进练习
    var hotKwBtn = target.closest('[data-hot-kw]');
    if (hotKwBtn) {
      route.searchQuery = hotKwBtn.getAttribute('data-hot-kw');
      var inp = document.getElementById('searchQInput');
      if (inp) inp.value = route.searchQuery;
      renderSearch(true);
      return;
    }

    var searchOpen = target.closest('[data-search-open]');
    if (searchOpen) {
      var openId = searchOpen.getAttribute('data-search-open');
      var kw = (route.searchQuery || '').trim().toLowerCase();
      var hits = QUESTIONS.filter(function (q) {
        var ch = CH_BY_ID[q.ch];
        return q.q.toLowerCase().indexOf(kw) >= 0 || q.exp.toLowerCase().indexOf(kw) >= 0 ||
          ch.name.toLowerCase().indexOf(kw) >= 0 || q.options.some(function (o) { return o.toLowerCase().indexOf(kw) >= 0; });
      }).map(function (q) { return q.id; });
      var sIdx = Math.max(0, hits.indexOf(openId));
      startQuiz({ mode: 'search', title: '搜题练习', ids: hits.length ? hits : [openId], startIdx: sIdx, backView: 'search' });
      return;
    }

    // 术语分类与关联刷题
    var gCatBtn = target.closest('[data-gloss-cat]');
    if (gCatBtn) {
      route.glossCat = gCatBtn.getAttribute('data-gloss-cat');
      renderGlossary(true);
      return;
    }

    var gPrBtn = target.closest('[data-gloss-practice]');
    if (gPrBtn) {
      var tk = gPrBtn.getAttribute('data-gloss-practice');
      var tObj = GLOSSARY[tk];
      var relIds = QUESTIONS.filter(function (q) { return q.terms && q.terms.indexOf(tk) >= 0; }).map(function (q) { return q.id; });
      startQuiz({ mode: 'special', title: '术语：' + (tObj ? tObj.cn : tk), ids: relIds, backView: 'glossary' });
      return;
    }

    // 通用动作分发
    var actEl = target.closest('[data-action]');
    if (!actEl) return;
    var act = actEl.getAttribute('data-action');

    switch (act) {
      case 'start-seq': startSequentialPractice(); break;
      case 'start-rand': startRandomPractice(); break;
      case 'start-wrong-redo': startWrongRedo(); break;
      case 'start-fav-practice': startFavPractice(); break;
      case 'launch-mock-exam': startExamSession('mock', 'mock'); break;
      case 'retake-exam':
        if (route.examResult && route.examResult.kind === 'secret') {
          startExamSession('secret', route.examResult.paperId);
        } else {
          startExamSession('mock', 'mock');
        }
        break;
      case 'font': openFontModal(); break;
      case 'open-sheet': openAnswerSheet(); break;
      case 'prev-q': moveQuestion(-1); break;
      case 'next-q': moveQuestion(1); break;
      case 'toggle-fav':
        if (route.quiz) {
          toggleFavorite(route.quiz.ids[route.quiz.idx]);
          renderBottomBar();
        }
        break;
      case 'submit-multi':
        if (route.quiz) {
          var qidM = route.quiz.ids[route.quiz.idx];
          var draftM = route.quiz.multiDraft[qidM] || [];
          if (draftM.length < 2) {
            showToast('多选题请至少选择 2 个选项');
            return;
          }
          finalizeQuizQuestion(Q_BY_ID[qidM], draftM);
        }
        break;
      case 'quiz-back':
        route.view = (route.quiz && route.quiz.backView) || 'home';
        render();
        window.scrollTo(0, 0);
        break;
      case 'exam-submit': requestExamSubmit(); break;
      case 'exam-quit':
        openConfirmModal({
          title: '确定中途退出考试？',
          message: '当前考试尚未交卷，退出后本次作答将不会计入历史成绩。',
          okText: '确认退出',
          btnClass: 'btn-danger',
          doubleConfirm: false,
          onConfirm: function () {
            stopExamTimer();
            route.exam = null;
            route.view = 'home';
            render();
          }
        });
        break;
      case 'clear-wrong':
        openConfirmModal({
          title: '清空全部错题本？',
          message: '将移除错题本中的全部错题记录，但不会删除你的历史刷题统计。请勾选下方完成二次确认。',
          okText: '彻底清空错题',
          step2Text: '我确认要清空全部错题记录',
          doubleConfirm: true,
          onConfirm: function () {
            state.wrongBook = {};
            saveState();
            showToast('错题本已清空');
            renderWrongFav();
          }
        });
        break;
      case 'clear-fav':
        openConfirmModal({
          title: '清空全部收藏？',
          message: '将取消所有题目的收藏状态。请勾选下方完成二次确认。',
          okText: '彻底清空收藏',
          step2Text: '我确认要清空收藏夹',
          doubleConfirm: true,
          onConfirm: function () {
            state.favorites = [];
            saveState();
            showToast('收藏夹已清空');
            renderWrongFav();
          }
        });
        break;
      case 'export-json': exportBackupJson(); break;
      case 'import-json':
        var fi = document.getElementById('importFileInput');
        fi.value = '';
        fi.click();
        break;
      case 'reset-all':
        openConfirmModal({
          title: '重置全部学习进度？',
          message: '该操作将永久清空刷题进度、错题本、收藏夹、历史模拟考成绩与连续学习天数（建议先点「导出备份」）。请勾选下方完成二次确认。',
          okText: '确认全部重置',
          step2Text: '我已了解后果，确认清空全部本地学习记录',
          doubleConfirm: true,
          onConfirm: function () {
            var keepFont = state.fontSize;
            state = defaultState();
            state.fontSize = keepFont;
            saveState();
            showToast('已重置全部学习进度');
            render();
          }
        });
        break;
      case 'practice-search-all':
        var kwA = (route.searchQuery || '').trim().toLowerCase();
        var idsA = QUESTIONS.filter(function (q) {
          var ch = CH_BY_ID[q.ch];
          return q.q.toLowerCase().indexOf(kwA) >= 0 || q.exp.toLowerCase().indexOf(kwA) >= 0 ||
            ch.name.toLowerCase().indexOf(kwA) >= 0 || q.options.some(function (o) { return o.toLowerCase().indexOf(kwA) >= 0; });
        }).map(function (q) { return q.id; });
        startQuiz({ mode: 'search', title: '搜题连刷：' + route.searchQuery.trim(), ids: idsA, backView: 'search' });
        break;
    }
  });

  // 搜索框与术语框实时输入（局部更新列表，不丢光标焦点）
  document.addEventListener('input', function (ev) {
    if (ev.target && ev.target.id === 'searchQInput') {
      route.searchQuery = ev.target.value;
      renderSearch(true);
    } else if (ev.target && ev.target.id === 'glossInput') {
      route.glossQuery = ev.target.value;
      renderGlossary(true);
    }
  });

  document.addEventListener('click', function (ev) {
    if (ev.target && ev.target.id === 'searchQClear') {
      route.searchQuery = '';
      var inp = document.getElementById('searchQInput');
      if (inp) { inp.value = ''; inp.focus(); }
      renderSearch(true);
    }
  });

  // 导入文件监听
  document.getElementById('importFileInput').addEventListener('change', function (ev) {
    var file = ev.target.files && ev.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(String(reader.result || ''));
        importBackupObject(parsed);
      } catch (e) {
        showToast('JSON 解析失败，请检查文件是否完整');
      }
    };
    reader.readAsText(file, 'utf-8');
  });

  // 弹窗按钮监听
  document.getElementById('sheetCloseBtn').addEventListener('click', function () { elSheetModal.classList.add('hidden'); });
  document.getElementById('termCloseBtn').addEventListener('click', function () { elTermModal.classList.add('hidden'); });
  document.getElementById('termOkBtn').addEventListener('click', function () { elTermModal.classList.add('hidden'); });
  document.getElementById('fontCloseBtn').addEventListener('click', function () { elFontModal.classList.add('hidden'); });
  document.getElementById('confirmCloseBtn').addEventListener('click', function () { elConfirmModal.classList.add('hidden'); });
  document.getElementById('confirmCancelBtn').addEventListener('click', function () { elConfirmModal.classList.add('hidden'); });

  document.getElementById('confirmStep2Check').addEventListener('change', function (ev) {
    document.getElementById('confirmOkBtn').disabled = !ev.target.checked;
  });

  document.getElementById('confirmOkBtn').addEventListener('click', function () {
    elConfirmModal.classList.add('hidden');
    if (typeof confirmCallback === 'function') {
      var fn = confirmCallback;
      confirmCallback = null;
      fn();
    }
  });

  // 点击蒙层关闭弹窗
  [elSheetModal, elTermModal, elFontModal, elConfirmModal].forEach(function (bd) {
    bd.addEventListener('click', function (ev) {
      if (ev.target === bd) bd.classList.add('hidden');
    });
  });

  // 键盘支持（左右切题、Enter/Space 打开术语、ESC 关弹窗）
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') {
      closeAllModals();
      return;
    }
    if ((ev.key === 'Enter' || ev.key === ' ') && document.activeElement && document.activeElement.hasAttribute('data-term')) {
      ev.preventDefault();
      openTermModal(document.activeElement.getAttribute('data-term'));
      return;
    }
    var tag = document.activeElement ? document.activeElement.tagName : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (route.view === 'quiz' || route.view === 'exam_run') {
      if (ev.key === 'ArrowLeft') moveQuestion(-1);
      else if (ev.key === 'ArrowRight') moveQuestion(1);
    }
  });

  // 手机端左右触摸滑动切题
  var touchStartX = 0;
  var touchStartY = 0;
  elMain.addEventListener('touchstart', function (ev) {
    if (!ev.touches || ev.touches.length !== 1) return;
    touchStartX = ev.touches[0].clientX;
    touchStartY = ev.touches[0].clientY;
  }, { passive: true });

  elMain.addEventListener('touchend', function (ev) {
    if (route.view !== 'quiz' && route.view !== 'exam_run') return;
    if (!ev.changedTouches || ev.changedTouches.length !== 1) return;
    var dx = ev.changedTouches[0].clientX - touchStartX;
    var dy = ev.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 58 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) moveQuestion(1);
      else moveQuestion(-1);
    }
  }, { passive: true });

  // 暴露只读与备份导入辅助接口（方便无侵入自动化自检）
  window.__SOHO_QUIZ__ = {
    getState: function () { return state; },
    getRoute: function () { return route; },
    exportJsonString: function () { return JSON.stringify(state); },
    importJsonString: function (str) { return importBackupObject(JSON.parse(str)); },
    getSecretPaperIds: function (id) { return SECRET_PAPER_MAP[id] || []; }
  };

  document.addEventListener('visibilitychange', function () {
    if (document.hidden || route.view !== 'exam_run' || !route.exam) return;
    var ex = route.exam;
    ex.remainSec = Math.max(0, Math.ceil((ex.startTime + ex.limitSec * 1000 - Date.now()) / 1000));
    if (ex.remainSec === 0) {
      showToast('考试时间已到，系统自动交卷！');
      gradeAndFinishExam();
    }
  });

  /* ========== 初始化启动 ========== */
  applyFontSize(state.fontSize);
  render();
})();
