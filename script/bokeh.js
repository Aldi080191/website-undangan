// Partikel cahaya emas melayang (bokeh hidup) — terinspirasi referensi Webinvi.
// Canvas layar penuh di belakang konten interaktif; tidak menghalangi klik.
(function () {
  var canvas = document.createElement('canvas');
  canvas.id = 'bokeh-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2000;';
  document.body.appendChild(canvas);
  var ctx = canvas.getContext('2d');
  var W = 0, H = 0, parts = [], running = true;

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed();
  }

  function seed() {
    var count = Math.max(14, Math.min(42, Math.floor(W / 34)));
    parts = [];
    for (var i = 0; i < count; i++) {
      var big = Math.random() < 0.22; // sebagian orb besar buram seperti bokeh foto
      parts.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: big ? 14 + Math.random() * 26 : 1 + Math.random() * 2.8,
        big: big,
        speed: 0.12 + Math.random() * 0.35,
        sway: 12 + Math.random() * 30,
        swaySpeed: 0.0004 + Math.random() * 0.0009,
        phase: Math.random() * Math.PI * 2,
        alpha: big ? 0.05 + Math.random() * 0.07 : 0.25 + Math.random() * 0.5,
        twinkle: 0.4 + Math.random() * 1.4
      });
    }
  }

  function frame(now) {
    if (running) {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.y -= p.speed;
        if (p.y < -p.r - 4) { p.y = H + p.r + 4; p.x = Math.random() * W; }
        var x = p.x + Math.sin(now * p.swaySpeed + p.phase) * p.sway * 0.4;
        var tw = 0.72 + 0.28 * Math.sin(now * 0.001 * p.twinkle + p.phase);
        var a = p.alpha * tw;
        if (p.big) {
          var g = ctx.createRadialGradient(x, p.y, 0, x, p.y, p.r);
          g.addColorStop(0, 'rgba(255, 226, 150,' + a + ')');
          g.addColorStop(0.55, 'rgba(232, 190, 92,' + (a * 0.55) + ')');
          g.addColorStop(1, 'rgba(232, 190, 92, 0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(255, 214, 110,' + a + ')';
          ctx.shadowColor = 'rgba(255, 200, 80, 0.9)';
          ctx.shadowBlur = 7;
          ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
          ctx.shadowBlur = 0;
        }
      }
    }
    requestAnimationFrame(frame);
  }

  document.addEventListener('visibilitychange', function () { running = !document.hidden; });
  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(frame);
})();
