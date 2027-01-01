'use strict';
(() => {
  const search = document.querySelector('#englishSearch');
  const category = document.querySelector('#englishCategory');
  const result = document.querySelector('#englishResults');
  const count = document.querySelector('#englishCount');
  const notice = document.querySelector('#englishNotice');
  const terms = window.RadarEnglish.flatMap(([name, entries]) =>
    entries.map(values => ({name, values, searchable: normalize([name, ...values].join(' '))})));
  let shown = 24;

  function normalize(value) {
    return value.toLowerCase().normalize('NFKC').replace(/[’‘]/g, "'")
      .replace(/[^a-z0-9\p{Script=Han}]+/gu,' ').trim();
  }
  function match(term, words) {
    return words.every(word => term.searchable.includes(word));
  }
  function make(tag, text, className) {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    if (className) element.className = className;
    return element;
  }
  async function copyExample(text, target, button) {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('clipboard unavailable');
      await navigator.clipboard.writeText(text);
      notice.textContent = '英文例句已复制';
    } catch (_) {
      const temporary = make('textarea');
      temporary.value = text;
      temporary.readOnly = true;
      temporary.className = 'copy-buffer';
      document.body.append(temporary);
      temporary.select();
      temporary.setSelectionRange(0, text.length);
      let copied = false;
      try { copied = Boolean(document.execCommand?.('copy')); }
      catch (_) { /* Select the visible text for manual copying below. */ }
      finally { temporary.remove(); }
      if (copied) {
        notice.textContent = '英文例句已复制';
        button.focus();
        return;
      }
      const selection = window.getSelection();
      if (selection) {
        const range = document.createRange();
        range.selectNodeContents(target);
        selection.removeAllRanges();
        selection.addRange(range);
      }
      notice.textContent = selection ? '自动复制不可用，已选中例句，可使用系统「复制」。' : '请长按例句并使用系统「复制」。';
    }
  }
  function makeTerm({values}) {
    const [english,abbr,chinese,explain,example,translation] = values;
    const item = make('details', '', 'panel english-term');
    const summary = make('summary');
    summary.append(make('strong',english + (abbr ? ' · ' + abbr : '')));
    summary.append(make('span',chinese,'note'));
    const exampleText = make('p',example,'english-example');
    exampleText.lang = 'en';
    const button = make('button','复制英文例句');
    button.type = 'button';
    button.addEventListener('click',() => copyExample(example, exampleText, button));
    item.append(summary,make('p',explain),exampleText,make('p',translation,'note'),button);
    return item;
  }
  function filtered() {
    const words = normalize(search.value).split(/\s+/).filter(Boolean);
    const abbreviation = search.value.trim().toLowerCase().replace(/[./]/g,'');
    const exact = /^[a-z0-9]{2,8}$/.test(abbreviation) && terms.some(term =>
      term.values[1].toLowerCase().replace(/[./]/g,'') === abbreviation);
    if (exact) return terms.filter(term => (!category.value || term.name === category.value) &&
      term.values[1].toLowerCase().replace(/[./]/g,'') === abbreviation);
    return terms.filter(term => (!category.value || term.name === category.value) && match(term, words));
  }
  function render(reset = true) {
    if (reset) shown = 24;
    notice.textContent = '';
    const hits = filtered();
    count.textContent = '找到 ' + hits.length + ' 条 · 词库共 ' + terms.length + ' 条';
    result.replaceChildren();
    if (!hits.length) {
      result.append(make('p','未找到匹配词条。可换用缩写、英文全称或中文关键词。','empty'));
      return;
    }
    for (const term of hits.slice(0,shown)) result.append(makeTerm(term));
    if (shown < hits.length) {
      const more = make('button','再显示 ' + Math.min(24, hits.length-shown) + ' 条');
      more.type = 'button';
      more.addEventListener('click',() => {
        const old = shown;
        shown += 24;
        more.remove();
        for (const term of hits.slice(old,shown)) result.append(makeTerm(term));
        result.children[old].querySelector('summary').focus();
        if (shown < hits.length) {
          more.textContent = '再显示 ' + Math.min(24, hits.length-shown) + ' 条';
          result.append(more);
        }
      });
      result.append(more);
    }
  }

  for (const [name] of window.RadarEnglish) category.add(new Option(name,name));
  search.addEventListener('input', () => render());
  category.addEventListener('change', () => render());
  render();
})();


