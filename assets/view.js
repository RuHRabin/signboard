// view.html - opens a preview link. the site data is in the #hash so I don't need a server for this
(function () {
  'use strict';
  var code = location.hash.slice(1);
  function fail(text) {
    var m = document.getElementById('msg');
    var show = function () { (m || document.getElementById('msg')).innerHTML = '<p>' + text + '</p><p><a href="./">Make your own website with Signboard</a></p>'; };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show); else show();
  }
  if (!code) return fail('This preview link is empty.');
  if (code[0] === 'z' && typeof DecompressionStream !== 'function') return fail('Your browser is too old to open this preview. Try the latest Chrome, Safari or Firefox.');
  window.SB.decode(code).then(function (d) {
    var html = window.SB.render(d, { noindex: true, badge: { text: 'Free preview · made with Signboard', links: [['Edit', './#edit=' + code], ['Put it online', './#online=' + code]] } });
    document.open(); document.write(html); document.close();
  }).catch(function () { fail('This preview link looks broken or incomplete. Ask the sender to copy it again.'); });
  window.addEventListener('hashchange', function () { location.reload(); });
})();
