// Static art is declared in index.html so the same images resolve in Studio's bundle.
function createArenaArt(ctx, doc) {
  const image = id => doc.getElementById('art-' + id);
  const orbit = image('orbit'), wordmark = image('wordmark'), court = image('court');
  const rim = image('rim'), gear = image('gear'), furniture = image('furniture');
  const ready = img => img.complete && img.naturalWidth > 0;
  const tau = Math.PI * 2;
  const gearCells = {
    glove: 0, pencil: 1, rod: 2, chalk: 3, mallet: 4, hook: 5,
    blueNote: 6, goldNote: 7, bolt: 8, immortal: 9, heart: 10, star: 11
  };
  const dropCells = {house: 0, sofa: 1, chair: 2, table: 3, lamp: 4, cabinet: 5, bed: 6, shelf: 7, stool: 8};
  function tile(img, index, columns, x, y, w, h, paint = ctx) {
    if (!ready(img) || index === undefined) return false;
    paint.drawImage(img, index % columns * 128, Math.floor(index / columns) * 128, 128, 128, x, y, w, h);
    return true;
  }
  function emblem(x, y, w, paint = ctx) {
    if (ready(orbit)) paint.drawImage(orbit, x, y, w, w * 80 / 104);
  }
  function title(x, y, w, light) {
    if (!ready(wordmark) || light) {
      ctx.save();
      ctx.fillStyle = light ? '#203643' : '#f1f6ed';
      ctx.font = 'italic 900 ' + w / 6.2 + 'px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('BALL ARENA', x, y, w);
      ctx.restore();
      return;
    }
    const h = w * 34 / 266;
    ctx.drawImage(wordmark, x - w / 2, y - h / 2, w, h);
  }

  const floor = doc.createElement('canvas');
  let floorKey = '';
  function paintCourt(a, theme, checker, turned, scale) {
    const light = theme === 'light', minimal = theme === 'minimal';
    const key = [theme, checker, turned, scale, ready(court), ready(orbit)].join('/');
    if (key !== floorKey) {
      floorKey = key;
      floor.width = floor.height = Math.round(a.w * scale);
      const p = floor.getContext('2d');
      const side = a.w, half = side / 2;
      p.setTransform(scale, 0, 0, scale, 0, 0);
      const surface = p.createRadialGradient(half, half, 20, half, half, side * .73);
      surface.addColorStop(0, light ? '#f1f7f3' : minimal ? '#1c2933' : '#213541');
      surface.addColorStop(1, light ? '#cbdcdd' : minimal ? '#19242d' : '#12202b');
      p.fillStyle = surface; p.fillRect(0, 0, side, side);
      if (checker && !minimal) {
        p.fillStyle = light ? '#324f6310' : '#a6d5de09';
        for (let y = 0; y < 10; y++) {
          for (let x = y % 2; x < 10; x += 2) p.fillRect(x * side / 10, y * side / 10, side / 10, side / 10);
        }
      }
      if (ready(court) && !minimal) {
        p.save();
        p.translate(half, half);
        if (turned) p.rotate(-Math.PI / 2);
        p.drawImage(court, -half, -half, side, side);
        p.restore();
      } else {
        p.strokeStyle = light ? '#afc5cb' : '#354753';
        p.lineWidth = 1.5; p.beginPath(); p.arc(half, half, 80, 0, tau);
        p.moveTo(turned ? half : 0, turned ? 0 : half);
        p.lineTo(turned ? half : side, turned ? side : half); p.stroke();
      }
      if (!minimal) {
        p.globalAlpha = light ? .34 : .30;
        emblem(half - 51, half - 39, 102, p);
        p.globalAlpha = 1;
      }
    }
    ctx.fillStyle = light ? '#90a5ac' : '#526576';
    ctx.fillRect(a.x - 3, a.y - 3, a.w + 6, a.h + 6);
    ctx.drawImage(floor, a.x, a.y, a.w, a.h);
    ctx.save(); ctx.lineWidth = 3; ctx.lineCap = 'square';
    for (let i = 0; i < 4; i++) {
      const right = i % 2, bottom = i >= 2;
      const x = a.x + (right ? a.w + 4 : -4), y = a.y + (bottom ? a.h + 4 : -4);
      ctx.strokeStyle = (turned ? right : bottom) ? '#ff897c' : '#5cdbde';
      ctx.beginPath(); ctx.moveTo(x, y + (bottom ? -18 : 18)); ctx.lineTo(x, y);
      ctx.lineTo(x + (right ? -18 : 18), y); ctx.stroke();
    }
    ctx.restore();
  }

  function backdrop(w, h, theme) {
    const light = theme === 'light';
    const shade = ctx.createLinearGradient(0, 0, w, h);
    shade.addColorStop(0, light ? '#e5edeb' : '#18282e');
    shade.addColorStop(.54, light ? '#f1f2ec' : '#101b22');
    shade.addColorStop(1, light ? '#d4e4e4' : '#17262c');
    ctx.fillStyle = shade; ctx.fillRect(0, 0, w, h);
    if (theme === 'minimal') return;
    ctx.save(); ctx.strokeStyle = light ? '#43697812' : '#a3c9c40e';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.ellipse(w * .12, h * .92, w * (.67 + i * .045), h * .22, -.32, 0, tau); ctx.stroke();
    }
    ctx.fillStyle = light ? '#284b5210' : '#87bcb009';
    ctx.beginPath(); ctx.moveTo(w * .66, 0); ctx.lineTo(w * .8, 0);
    ctx.lineTo(w * .32, h); ctx.lineTo(w * .18, h); ctx.fill();
    ctx.restore();
  }

  function matchOverlay(a, accent) {
    const g = ctx.createLinearGradient(a.x, a.y, a.x + a.w, a.y + a.h);
    g.addColorStop(0, '#18343bf5'); g.addColorStop(.46, '#101d27f5'); g.addColorStop(1, '#2c242cf5');
    ctx.fillStyle = g; ctx.fillRect(a.x, a.y, a.w, a.h);
    ctx.save(); ctx.translate(a.x + a.w / 2, a.y + a.h / 2);
    ctx.strokeStyle = '#afdbd719'; ctx.lineWidth = 1;
    for (const r of [132, 144, 249, 257]) {
      ctx.beginPath(); ctx.ellipse(0, 0, r * 1.65, r * .64, -.45, 0, tau); ctx.stroke();
    }
    ctx.strokeStyle = accent; ctx.lineWidth = 3;
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(side * 207, -272); ctx.lineTo(side * 254, -272);
      ctx.lineTo(side * 272, -254); ctx.lineTo(side * 272, -229); ctx.stroke();
    }
    ctx.restore();
  }

  function trail(ball, color) {
    const points = ball.trail;
    if (points.length < 2) return;
    ctx.save(); ctx.lineCap = 'round';
    const gradient = ctx.createLinearGradient(...points[0], ball.x, ball.y);
    gradient.addColorStop(0, color + '00'); gradient.addColorStop(.65, color + '43');
    gradient.addColorStop(1, color + '98');
    const edges = [];
    for (let i = 0; i < points.length; i++) {
      const [x, y] = points[i], next = points[i + 1] || [ball.x, ball.y];
      const prev = points[i - 1] || points[i];
      const dx = next[0] - prev[0], dy = next[1] - prev[1], length = Math.hypot(dx, dy) || 1;
      const width = ball.r * .66 * i / (points.length - 1);
      edges.push([x - dy / length * width, y + dx / length * width, x + dy / length * width, y - dx / length * width]);
    }
    ctx.fillStyle = gradient; ctx.beginPath(); ctx.moveTo(edges[0][0], edges[0][1]);
    for (const p of edges) ctx.lineTo(p[0], p[1]);
    for (let i = edges.length - 1; i >= 0; i--) ctx.lineTo(edges[i][2], edges[i][3]);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = gradient; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(...points[0]); for (const p of points) ctx.lineTo(...p); ctx.stroke();
    ctx.restore();
  }

  function particle(p) {
    const remaining = Math.min(1, p.life / p.duration);
    ctx.globalAlpha = Math.min(1, remaining * 1.6);
    if (p.ring) {
      const progress = 1 - remaining;
      ctx.lineWidth = .8 + 3 * remaining; ctx.strokeStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, 6 + (1 - remaining ** 2) * p.r, 0, tau); ctx.stroke();
      if (progress < .5) {
        const size = p.r * .82 * (1 - 2 * progress);
        tile(gear, gearCells.star, 4, p.x - size / 2, p.y - size / 2, size, size);
      }
    } else {
      const tail = .025 * remaining;
      ctx.strokeStyle = p.color; ctx.lineWidth = p.r * remaining + .6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(p.x - p.vx * tail, p.y - p.vy * tail);
      ctx.lineTo(p.x + p.vx * tail, p.y + p.vy * tail); ctx.stroke();
    }
  }

  function zone(x, y, radius, progress, color, filled, detail) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = color + (filled ? '36' : '17'); ctx.beginPath(); ctx.arc(0, 0, radius, 0, tau); ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = filled ? 3 : 1.7;
    ctx.setLineDash(filled ? [] : [5, 5]); ctx.stroke(); ctx.setLineDash([]);
    if (detail) {
      ctx.lineWidth = 2.6;
      for (let i = 0; i < 4; i++) {
        const angle = i * Math.PI / 2 - Math.PI / 2;
        ctx.beginPath(); ctx.arc(0, 0, radius - 4, angle, angle + .10 + .70 * progress); ctx.stroke();
      }
    }
    ctx.restore();
  }

  return {
    backdrop, paintCourt, emblem, title, matchOverlay, trail, particle, zone,
    gear(name, x, y, w, h = w, paint = ctx) { return tile(gear, gearCells[name], 4, x, y, w, h, paint); },
    drop(name, x, y, size) { return tile(furniture, dropCells[name], 3, x, y, size, size); },
    rim(x, y, radius) {
      const size = (radius + 4) * 96 / 44;
      if (ready(rim)) ctx.drawImage(rim, x - size / 2, y - size / 2, size, size);
    }
  };
}
