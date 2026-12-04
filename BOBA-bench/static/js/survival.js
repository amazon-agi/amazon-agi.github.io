// BOBA-Bench — the landing figure (runs still on track): crosshair and tooltip on hover, arrow keys when the chart has focus.
// The values come from the chart's own data-survival attribute (templates/_macros.html survival_svg); without this script the
// chart, its end labels and the table after it carry the same numbers.
(function() {
  var tip = document.querySelector('.survival-tip');
  if (!tip) return;
  document.querySelectorAll('svg[data-survival]').forEach(function(svg) {
    var D = JSON.parse(svg.getAttribute('data-survival'));
    var g = svg.querySelector('.sv-hover'), cross = g.querySelector('.sv-cross'), hit = svg.querySelector('.sv-hit');
    var plot = svg.parentNode, last = D.lines[0].v.length - 1, cur = last;
    function esc(s) { return String(s).replace(/[&<>"]/g, function(c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function show(k) {
      cur = Math.max(0, Math.min(last, k));
      var x = D.x0 + cur * D.dx;
      cross.setAttribute('x1', x); cross.setAttribute('x2', x);
      D.lines.forEach(function(l) {
        var dot = g.querySelector('.sv-hdot.' + l.cls);
        dot.setAttribute('cx', x); dot.setAttribute('cy', D.y0 + (1 - l.v[cur]) * D.h);
      });
      g.setAttribute('visibility', 'visible');
      tip.innerHTML = '<b>' + (cur === 0 ? 'Before request 1' : 'After request ' + cur) + '</b>' + D.lines.map(function(l) {
        return '<div class="row"><i class="' + l.cls + '" style="--c: var(--curve-' + l.cls + ')"></i>' + esc(l.name) + '<em>' + (100 * l.v[cur]).toFixed(1) + '%</em></div>';
      }).join('');
      tip.hidden = false;
      var box = svg.getBoundingClientRect(), outer = plot.getBoundingClientRect(), scale = box.width / svg.viewBox.baseVal.width;
      var px = box.left - outer.left + x * scale, left = px + 14;
      if (left + tip.offsetWidth > plot.clientWidth) left = px - 14 - tip.offsetWidth;
      tip.style.left = Math.max(0, left) + 'px';
      tip.style.top = (box.top - outer.top + D.y0 * scale + 4) + 'px';
    }
    function hide() { g.setAttribute('visibility', 'hidden'); tip.hidden = true; }
    hit.addEventListener('mousemove', function(e) {
      var box = svg.getBoundingClientRect(), vx = (e.clientX - box.left) / box.width * svg.viewBox.baseVal.width;
      show(Math.round((vx - D.x0) / D.dx));
    });
    hit.addEventListener('mouseleave', hide);
    svg.addEventListener('focus', function() { show(cur); });
    svg.addEventListener('blur', hide);
    svg.addEventListener('keydown', function(e) {
      if (e.key === 'ArrowLeft') { show(cur - 1); e.preventDefault(); }
      else if (e.key === 'ArrowRight') { show(cur + 1); e.preventDefault(); }
      else if (e.key === 'Escape') { hide(); }
    });
  });
})();
