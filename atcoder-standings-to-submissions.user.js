// ==UserScript==
// @name        atcoder-standings-to-submissions
// @namespace   https://github.com/tatt61880
// @version     1.4.5
// @description AtCoderの終了後のコンテストの順位表のAC時刻の箇所をダブルクリックすることで、提出コードのページを表示するようにします。
// @author      tatt61880
// @match       https://atcoder.jp/contests/*/standings*
// @grant       none
// @updateURL   https://github.com/tatt61880/userscripts/raw/master/atcoder-standings-to-submissions.user.js
// @downloadURL https://github.com/tatt61880/userscripts/raw/master/atcoder-standings-to-submissions.user.js
// ==/UserScript==

(function ($) {
  'use strict';

  function isStandingResult($td) {
    return $td.attr('class') === 'standings-result';
  }
  function isStandingFa($td) {
    return $td.parent().attr('class') === 'standings-fa';
  }
  function isVirtual() {
    return location.href.match(/\/standings\/virtual\b/);
  }

  function getProblemUrl(event) {
    const $td = $(event.target).parent();
    if (!isStandingResult($td) && !isStandingFa($td)) return null;
    const $tr = $td.parent();

    const problems = [];
    let problemsId = 0;
    const x = isVirtual() ? 4 : 3;
    const idx = $tr.children().index($td) - (isStandingFa($td) ? 1 : x);
    if (idx < 0) return null;
    $('thead')
      .children()
      .each(function (index, element) {
        const text1 = $(element).children().eq(0).text();
        if (text1 !== '順位' && text1 !== 'Rank') return true;
        $(element)
          .children()
          .each(function (index, element) {
            const $href = $(element).children('a').attr('href');
            if ($href === undefined) return true;
            problems[problemsId++] = $href;
          });
      });
    return problems[idx] ?? null;
  }

  function getUserId(event) {
    const $td = $(event.target).parent();
    const $tr = $td.parent();
    if (isStandingResult($td)) {
      const href = $tr.children().eq(1).children('a').attr('href');
      return href ? new URL(href, location.href).pathname.split('/').pop() : null;
    } else if (isStandingFa($td)) {
      const userId = $td.children().eq(0).children().eq(0).text().trim();
      return userId;
    }
    return null;
  }

  function getTask(problemUrl) {
    return new URL(problemUrl, location.href).pathname.match(/^\/contests\/([^/]+)\/tasks\/([^/]+)\/?$/);
  }

  function findSubmissionUrl(html, contestId) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    for (const link of doc.querySelectorAll('a[href]')) {
      if (!/^(詳細|Detail)$/.test(link.textContent.trim())) continue;
      try {
        const url = new URL(link.getAttribute('href'), location.origin);
        const match = url.pathname.match(/^\/contests\/([^/]+)\/submissions\/\d+\/?$/);
        if (url.origin === location.origin && match && match[1] === contestId) return url.href;
      } catch {
        // URLとして解釈できないリンクは読み飛ばす。
      }
    }
    return null;
  }

  $(document).click(function (event) {
    const $td = $(event.target).parent();
    if ($td.attr('class') !== 'standings-result') return;
    const keyEvent = event;
    if (!keyEvent.altKey) return;

    const problemUrl = getProblemUrl(event);
    if (problemUrl === null) return;
    const userId = getUserId(event);
    if (!userId) return;
    const task = getTask(problemUrl);
    if (!task) return;
    const [, contestId, problemId] = task;

    const url =
      'https://atcoder.jp/contests/' +
      contestId +
      '/submissions?desc=true&f.Language=&f.Task=' +
      problemId +
      '&f.User=' +
      userId +
      '&orderBy=created';
    window.open(url, '_blank');
  });

  $(document).dblclick(function (event) {
    const problemUrl = getProblemUrl(event);
    if (problemUrl === null) return;
    const userId = getUserId(event);
    if (!userId) return;
    const task = getTask(problemUrl);
    if (!task) return;
    const [, contestId, problemId] = task;

    const url =
      'https://atcoder.jp/contests/' +
      contestId +
      '/submissions?f.Language=&f.Status=AC&f.Task=' +
      problemId +
      '&f.User=' +
      userId +
      '&orderBy=created';

    $.ajax({ type: 'GET', url, dataType: 'html' }).then(
      function (data) {
        const href = findSubmissionUrl(data, contestId);
        if (!href) {
          window.alert('[atcoder-standings-to-submissions.user.js]\n提出詳細のリンクが見つかりませんでした。');
          return;
        }
        window.open(href, '_blank');
      },

      function () {
        window.alert('[atcoder-standings-to-submissions.user.js]\n' + url + ' の読み込みに失敗しました。');
      },
    );
  });
})(window.jQuery);
