/* One slim line at the bottom of the list pages on phones: the free app. It copies the page's own store link,
   comes only after some reading, hides while the app box itself is on the screen, and one tap closes it. Nothing is stored. */
(function (w, d) {
  var ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), droid = /Android/.test(ua)
  if (!ios && !droid) return
  /* Safari on the iPhone shows Apple's own line with the app at the top (meta apple-itunes-app): one line is enough. The browsers inside other apps do not show it. */
  if (ios && d.querySelector('meta[name=apple-itunes-app]') && /Version\/[\d.]+ .*Safari\//.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA\//.test(ua)) return
  var T = {
    vi: ['Vườn Từ', 'Miễn phí, hỏi lại đúng lúc sắp quên', 'Tải app', 'Đóng'],
    tl: ['Hardin ng Salita', 'Libre, may balik-aral sa tamang oras', 'I-install', 'Isara'],
    sw: ['Bustani ya Maneno', 'Bure, hukuuliza tena kwa wakati', 'Pakua', 'Funga'],
    ko: ['워드가든', '무료 앱: 잊을 때쯤 다시 물어봐요', '앱 받기', '닫기'],
    en: ['WordGarden', 'Free, words come back in time', 'Get the app', 'Close']
  }
  var lang = (d.documentElement.lang || 'en').slice(0, 2).toLowerCase(), t = T[lang == 'fi' ? 'tl' : lang] || T.en
  var own = d.querySelector('a[data-ev="' + (ios ? 'appstore' : 'play') + '"]')
  if (!own) return
  /* the heading of the app box says what the app does for the readers of this page ("Bustani ya Maneno: jifunze Kiingereza bure"): the line says the same. Word lists have only the name there and keep the words above. */
  var head = own.closest && own.closest('section'), said = head && (head = head.querySelector('h2')) && /^([^:]{3,24}): (.{8,60})$/.exec(head.textContent.replace(/\s+/g, ' ').trim())
  if (said) t = [said[1], said[2].charAt(0).toUpperCase() + said[2].slice(1), t[2], t[3]]
  /* Android: Chrome can show Google Play's own small install window on top of the page. It offers this by itself (event "beforeinstallprompt") when the page has a manifest that names the app.
     Until then, and in every other browser, the buttons stay what they are: links to Google Play. */
  if (droid && 'onbeforeinstallprompt' in w && !d.querySelector('link[rel=manifest]')) {
    var offer = null, man = d.createElement('link'); man.rel = 'manifest'; man.href = '/app.webmanifest'
    w.addEventListener('beforeinstallprompt', function (e) { if (!e.platforms || e.platforms.indexOf('play') < 0) return; e.preventDefault(); offer = e })
    d.addEventListener('click', function (e) {
      var k = offer && !e.defaultPrevented && e.target.closest && e.target.closest('a[data-ev="play"]'); if (!k) return
      var o = offer, r; offer = null; try { r = o.prompt(); e.preventDefault(); if (r && r.then) r.then(null, function () { w.location.href = k.href }) /* no window: on to the store */ } catch (x) {}
    })
    d.head.appendChild(man)
  }
  var css = d.createElement('style')
  css.textContent = '#wgbar{position:fixed;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));z-index:50;opacity:0;visibility:hidden;transition:opacity .25s,visibility .25s}#wgbar div{display:flex;align-items:center;gap:10px;padding:9px 6px 9px 10px;border-radius:16px;background:#1d4a30;color:#fff;box-shadow:0 2px 8px rgba(0,0,0,.28)}' +
    '#wgbar.on{opacity:1;visibility:visible}#wgbar img{width:38px;height:38px;border-radius:9px;flex:none}#wgbar p{margin:0;flex:1;min-width:0;font-size:13px;line-height:1.3;color:#dcefd9}#wgbar b{display:block;font-size:14.5px;color:#fff}' +
    '#wgbar a{flex:none;display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border-radius:999px;background:#ffd968;color:#1f2b22;font-weight:800;font-size:14.5px;text-decoration:none;white-space:nowrap}' +
    '#wgbar button{flex:none;width:36px;height:44px;margin:0;padding:0;border:0;background:none;color:#dcefd9;font-size:20px;line-height:1}@media(max-width:345px){#wgbar img{display:none}#wgbar a{padding:0 11px}}@media print{#wgbar{display:none}}@media (prefers-reduced-motion:reduce){#wgbar{transition:none}}'
  /* the green card stands inside and the line fades in: Safari on newer iPhones paints its own bar in the colour of a fixed element that touches the edge of the screen */
  var bar = d.createElement('div'), card = d.createElement('div')
  bar.id = 'wgbar'; bar.lang = lang; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', t[0])
  var img = d.createElement('img'), p = d.createElement('p'), b = d.createElement('b'), a = d.createElement('a'), x = d.createElement('button')
  img.src = '/words/icon.png'; img.alt = ''; img.width = img.height = 38
  b.textContent = t[0]; p.appendChild(b); p.appendChild(d.createTextNode(t[1]))
  a.href = own.href.replace('%3Dpage', '%3Dbar'); a.textContent = t[2]; a.setAttribute('data-ev', own.getAttribute('data-ev'))
  x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', t[3])
  card.appendChild(img); card.appendChild(p); card.appendChild(a); card.appendChild(x); bar.appendChild(card)
  var ready = false, inView = false, closed = false
  function show() { bar.classList.toggle('on', ready && !inView && !closed) }
  x.onclick = function () { closed = true; show() }
  d.head.appendChild(css); d.body.appendChild(bar)
  function look() { if (w.scrollY > w.innerHeight * 0.6) { ready = true; w.removeEventListener('scroll', look); show() } }
  w.addEventListener('scroll', look, { passive: true }); look()
  /* after the PDF button the reader has what they came for: offer the app right away */
  d.addEventListener('click', function (e) { var k = e.target.closest && e.target.closest('a[data-ev="pdf"]'); if (k) setTimeout(function () { ready = true; show() }, 1200) })
  var box = own.closest('section') || own
  if (w.IntersectionObserver) new IntersectionObserver(function (l) { inView = l[l.length - 1].isIntersecting; show() }, { threshold: 0.25 }).observe(box)
})(window, document)
