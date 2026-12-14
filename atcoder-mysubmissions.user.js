// ==UserScript==
// @name        atcoder-mysubmissions
// @namespace   https://github.com/tatt61880
// @version     1.0.1
// @description atcoderの「提出一覧」の横に「自分の提出一覧」を追加します。
// @author      tatt61880
// @match       https://atcoder.jp/contests/*/tasks/*
// @grant       none
// @updateURL   https://github.com/tatt61880/userscripts/raw/master/atcoder-mysubmissions.user.js
// @downloadURL https://github.com/tatt61880/userscripts/raw/master/atcoder-mysubmissions.user.js
// ==/UserScript==

(function ($) {
  'use strict';

  const match = location.pathname.match(/^\/contests\/([^/]+)\/tasks\/([^/]+)\/?$/);
  if (!match) return;

  const url = new URL(`/contests/${match[1]}/submissions/me`, location.origin);
  url.searchParams.set('f.Task', match[2]);
  const lang = new URLSearchParams(location.search).get('lang');
  if (lang) url.searchParams.set('lang', lang);

  $('#task-statement')
    .prev()
    .append(' / ', $('<a>', { href: url.href, text: '自分の提出一覧' }));
})(window.jQuery);
