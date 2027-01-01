/* "Seen a mistake? Tell us" at the end of our Swahili, Tagalog and Vietnamese pages. The visitor touches the sentence and picks the kind of mistake.
   Sent: which sentence (a short number made from it) and the kind. No typed text, no name, nothing is stored on the device. Loaded by wg-count.js. */
(function (w, d) {
  var T = {
    sw: ['Umeona kosa? Tuambie', 'Gusa sentensi yenye kosa', 'Funga', 'Ni kosa la aina gani?', ['Tahajia', 'Sarufi', 'Maana', 'Watu hawasemi hivyo'], 'Asante sana! Tutaikagua.', 'Tunaona sentensi hiyo na aina ya kosa, si jina lako.'],
    tl: ['May nakita kang mali? Sabihin sa amin', 'Pindutin ang pangungusap na may mali', 'Isara', 'Ano ang mali?', ['Spelling', 'Grammar', 'Kahulugan', 'Walang ganyan magsalita'], 'Salamat! Titingnan namin ito.', 'Ang pangungusap at uri ng mali ang nakikita namin, hindi ang pangalan mo.'],
    vi: ['Thấy lỗi? Báo cho chúng tôi nhé', 'Hãy chạm vào câu có lỗi', 'Đóng', 'Lỗi gì vậy?', ['Chính tả', 'Ngữ pháp', 'Sai nghĩa', 'Không ai nói vậy'], 'Cảm ơn bạn! Chúng tôi sẽ kiểm tra.', 'Chúng tôi thấy câu đó và loại lỗi, chứ không thấy tên bạn.']
  }
  var lang = (d.documentElement.lang || '').slice(0, 2).toLowerCase(), t = T[lang == 'fi' ? 'tl' : lang], main = d.querySelector('main')
  if (!t || !main || !w.wgEvent || w.wgFix) return
  /* the text of an element: without the buttons in it, with a space between its blocks */
  var gather = function (e) { for (var s = '', c = e.firstChild; c; c = c.nextSibling) { if (c.nodeType == 3) s += c.nodeValue; else if (c.nodeType == 1 && !/^(BUTTON|SCRIPT|STYLE|TEXTAREA|SELECT)$/.test(c.tagName)) s += getComputedStyle(c).display == 'inline' ? gather(c) : ' ' + gather(c) + ' ' } return s }
  var words = function (e) { return (e.tagName == 'IMG' ? e.alt || '' : gather(e)).replace(/\s+/g, ' ').trim() }
  var number = function (s) { for (var h = 2166136261, i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24) } return (h >>> 0).toString(36) }
  w.wgFix = { words: words, number: number }
  var el = function (tag, cls, text) { var e = d.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; if (tag == 'button') e.type = 'button'; return e }
  var css = el('style')
  css.textContent = '.wgx{margin:26px 0 6px;text-align:center}.wgx button,.wgxb button{display:inline-flex;align-items:center;justify-content:center;min-height:44px;margin:0;padding:6px 16px;border-radius:999px;font:inherit;font-size:15px;line-height:1.3;cursor:pointer;-webkit-appearance:none;appearance:none}' +
    '.wgx button{border:1.5px solid #526155;background:none;color:inherit}' +
    '.wgxb{position:fixed;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));z-index:60;max-width:620px;margin:0 auto;padding:12px 14px;border-radius:16px;background:#1d4a30;color:#fff;box-shadow:0 2px 12px rgba(0,0,0,.35);font-size:15px;line-height:1.4;text-align:left}.wgxb p{margin:0 0 8px;color:#fff}.wgxb p.wgxq{max-height:4.3em;overflow:hidden;color:#ffe9a8}.wgxb p.wgxn{margin:8px 0 0;font-size:13px;color:#dcefd9}' +
    '.wgxb div{display:flex;flex-wrap:wrap;gap:8px}.wgxb button{border:0;background:#ffd968;color:#1f2b22;font-weight:700}.wgxb button.wgxc{background:none;border:1.5px solid #dcefd9;color:#fff;font-weight:400}.wgxm{outline:3px solid #e0821a!important;outline-offset:3px;border-radius:6px}@media print{.wgx,.wgxb{display:none}}'
  var box = el('div', 'wgx'), open = el('button', '', t[0]), bar = null, mark = null, timer = 0
  box.appendChild(open)
  function unmark() { if (mark) mark.classList.remove('wgxm'); mark = null }
  function close(back) { clearTimeout(timer); unmark(); if (bar) bar.parentNode.removeChild(bar); bar = null; d.removeEventListener('click', touch, true); d.removeEventListener('keydown', key, true); if (back) open.focus({ preventScroll: true }) }
  function key(e) { if (e.key == 'Escape' || e.key == 'Esc') close(true) }
  function cancel() { var c = el('button', 'wgxc', t[2]); c.onclick = function () { close(true) }; return c }
  function show(parts) { while (bar.firstChild) bar.removeChild(bar.firstChild); for (var i = 0; i < parts.length; i++) bar.appendChild(parts[i]) }
  /* the sentence under the finger: up from words inside a line to the block that holds the whole line */
  function find(e) {
    if (e.nodeType != 1 || !main.contains(e) || box.contains(e)) return null
    if (e.tagName == 'IMG' && words(e)) return e
    var b = e.closest('button'); if (b && words(b)) return b
    while (e != main && (getComputedStyle(e).display.indexOf('inline') == 0 || !words(e))) e = e.parentNode
    return e == main || words(e).length > 700 ? null : e
  }
  function touch(e) {
    if (bar.contains(e.target)) return
    e.preventDefault(); e.stopPropagation()
    var s = find(e.target); if (!s) return
    unmark(); mark = s; s.classList.add('wgxm')
    var text = words(s), row = el('div'), said = el('p', 'wgxq', '“' + (text.length > 160 ? text.slice(0, 158) + '…' : text) + '”')
    t[4].forEach(function (name, i) {
      var b = el('button', '', name)
      b.onclick = function () { w.wgEvent('wrong', '', 'k' + number(text) + '-' + 'abcd'.charAt(i)); unmark(); show([el('p', '', t[5])]); d.removeEventListener('click', touch, true); timer = setTimeout(function () { close(true) }, 3500) }
      row.appendChild(b)
    })
    row.appendChild(cancel()); show([said, el('p', '', t[3]), row, el('p', 'wgxn', t[6])])
  }
  open.onclick = function () {
    if (bar) close()
    bar = el('div', 'wgxb'); bar.setAttribute('role', 'status'); bar.lang = lang == 'fi' ? 'tl' : lang
    var row = el('div'); row.appendChild(cancel()); show([el('p', '', t[1]), row]); d.body.appendChild(bar)
    /* after this press: the next one is the sentence */
    setTimeout(function () { if (bar) { d.addEventListener('click', touch, true); d.addEventListener('keydown', key, true) } }, 0)
  }
  d.head.appendChild(css); main.appendChild(box)
})(window, document)
