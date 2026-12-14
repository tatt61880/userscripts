// ==UserScript==
// @name        atcoder-results-summary
// @namespace   https://github.com/tatt61880
// @version     2.0.1
// @description AtCoderの提出結果(AC/RE/TLE/WAなど)の数をまとめます。
// @author      tatt61880
// @match       https://atcoder.jp/*/submissions*
// @grant       none
// @updateURL   https://github.com/tatt61880/userscripts/raw/master/atcoder-results-summary.user.js
// @downloadURL https://github.com/tatt61880/userscripts/raw/master/atcoder-results-summary.user.js
// ==/UserScript==

/*
デバッグ用の参考
・WA/TLEの結果が沢山で苦戦した回
https://atcoder.jp/contests/agc029/submissions?f.User=tatt61880
・1回の提出で AC/RE/TLE/WA が全て出ている提出。
https://atcoder.jp/contests/ddcc2016-qual/submissions/968862
*/

(function ($) {
  'use strict';

  const KEY_PREFIX = 'atcoder-results-summary.user.js-';

  function submissionId(href) {
    if (!href) return null;
    try {
      const url = new URL(href, location.href);
      if (url.origin !== location.origin) return null;
      return url.pathname.match(/\/submissions\/(\d+)\/?$/)?.[1] ?? null;
    } catch {
      return null;
    }
  }

  function readSummary(id) {
    try {
      const counts = JSON.parse(localStorage.getItem(KEY_PREFIX + id));
      if (!counts || typeof counts !== 'object' || Array.isArray(counts)) return null;
      if (!Object.values(counts).every((n) => Number.isSafeInteger(n) && n > 0)) return null;
      return counts;
    } catch {
      return null;
    }
  }

  function createSummary(resultNums) {
    const summary = document.createDocumentFragment();
    // ソートしておくとACが先頭に来ます。
    for (const result of Object.keys(resultNums).sort()) {
      if (summary.childNodes.length) summary.append(' \u00a0 ');
      const label = document.createElement('span');
      label.className = 'label ' + (result === 'AC' ? 'label-success' : 'label-warning');
      label.textContent = result;
      summary.append(label, ' ' + resultNums[result]);
    }
    return summary;
  }

  const id = submissionId(location.href);
  if (id) {
    const resultNums = Object.create(null);

    $('table:last')
      .children('tbody')
      .children()
      .each(function (index, elem) {
        const result = $(elem).children().eq(1).text();
        if (resultNums[result] === undefined) {
          resultNums[result] = 1;
        } else {
          resultNums[result]++;
        }
      });

    const $elem = $('.col-sm-12').eq(1); // TODO: Webサイトの構成の変更に強そうなセレクタの模索。
    const ps = $elem.children('p');
    ps.eq(1).before($('<p>').append(createSummary(resultNums)));
    if (document.title.indexOf(ps.eq(0).text().trim()) !== -1) {
      // ページタイトルに含まれている情報なので、スペースの節約のために非表示にします。
      ps.eq(0).hide();
      // hrも多分要らないでしょう。
      $elem.children('hr').eq(0).hide();
    }

    // atcoder-problem-navigator.user.js と同時に使用した際、
    // ページを開き直すとスクロール位置がずれるので対策。
    window.scrollTo(0, 0);

    try {
      localStorage.setItem(KEY_PREFIX + id, JSON.stringify(resultNums));
    } catch {
      // 保存できない場合も、このページの集計は表示する。
    }
  } else {
    $('table')
      .eq(0)
      .children('tbody')
      .children('tr')
      .each(function (index, elem) {
        const detailId = submissionId($(elem).children().eq(-1).children('a').first().attr('href'));
        if (!detailId) return;
        const resultNums = readSummary(detailId);
        if (!resultNums) return;
        const time = $(elem).children().eq(0).children().eq(0);
        time.after('<br>', createSummary(resultNums));
      });
  }
})(window.jQuery);
