/* wordgardenapp.com counter: daily totals only. No cookies, no storage, no identifiers. */
(function (w, d, n) {
  if (w.wgEvent) return
  var to = 'https://c.wordgardenapp.com/e', code = '', from = ''
  var off = n.globalPrivacyControl || n.doNotTrack == '1'
  try {
    code = (/[?&]c=([^&#]*)/.exec(location.search) || [0, ''])[1].toLowerCase()
    if (!/^[a-z0-9_-]{0,24}$/.test(code)) code = ''
    if (d.referrer) from = new URL(d.referrer).hostname /* host name only, never the address */
  } catch (e) {}
  w.wgEvent = function (name, page, detail) {
    try {
      if (off) return
      /* names used by the word test */
      if (name == 'end') name = 'done'
      if (name == 'store') name = detail == 'ios' ? 'appstore' : 'play'
      /* a second argument that is not a path (course or list id) is ignored */
      var path = typeof page == 'string' && page.charAt(0) == '/' ? page : location.pathname
      var body = JSON.stringify({ n: name, p: path.toLowerCase().replace(/(index)?\.html?$/, ''), c: name == 'wrong' ? detail : code, r: from }), sent
      try { sent = n.sendBeacon(to, body) } catch (e) {}
      if (!sent) fetch(to, { method: 'POST', body: body, keepalive: true, mode: 'no-cors', credentials: 'omit' }).catch(function () {})
    } catch (e) {}
  }
  w.wgEvent('view')
  /* the home page has plain store links: count a press there (the other pages report theirs themselves) */
  if (location.pathname == '/') d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]')
    if (a && /play\.google\.com\/store/.test(a.href)) w.wgEvent('play')
    if (a && /apps\.apple\.com/.test(a.href)) w.wgEvent('appstore')
  }, true)
  /* "Seen a mistake? Tell us" on the Swahili, Tagalog and Vietnamese pages */
  if (!off && /^(sw|tl|fil|vi)/.test(d.documentElement.lang) && !/^\/(test|challenge|t)\//.test(location.pathname)) {
    var s = d.createElement('script')
    s.src = '/wg-fix.js'
    d.head.appendChild(s)
  }
})(window, document, navigator)
