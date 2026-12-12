import { LANE_HEIGHT, PLAYABLE_WIDTH, TILE_SIZE } from './laneGenerator';

export function rowToScreenY(row, cameraRow, viewHeight) {
  return viewHeight - (row - cameraRow + 2.6) * LANE_HEIGHT;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function drawShopOrStall(ctx, x, y, shop) {
  const w = TILE_SIZE - 6;
  const h = LANE_HEIGHT - 10;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  drawRoundedRect(ctx, x + 7, y + 11, w, h, 6);

  ctx.fillStyle = '#334155';
  drawRoundedRect(ctx, x + 3, y + 11, w, h - 4, 5);

  ctx.fillStyle = shop?.roof || '#0284c7';
  drawRoundedRect(ctx, x + 3, y + 4, w, h - 10, 5);

  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  for (let s = 8; s < w - 6; s += 10) {
    ctx.fillRect(x + 3 + s, y + 5, 3, h - 12);
  }

  ctx.fillStyle = '#0f172a';
  drawRoundedRect(ctx, x + 6, y + 12, w - 6, 20, 3);

  ctx.fillStyle = shop?.accent || '#facc15';
  ctx.font = 'bold 9.5px "Hind Siliguri", sans-serif';
  ctx.textAlign = 'center';
  const shortName = (shop?.name || 'মামার চা').slice(0, 12);
  ctx.fillText(shortName, x + 3 + w / 2, y + 25);
}

function drawKrishnachuraTree(ctx, x, y) {
  const cx = x + TILE_SIZE / 2;
  const cy = y + LANE_HEIGHT / 2;

  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath();
  ctx.arc(cx + 6, cy + 7, 23, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#14532d';
  ctx.beginPath();
  ctx.arc(cx, cy + 2, 22, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#16a34a';
  ctx.beginPath();
  ctx.arc(cx - 2, cy - 3, 18, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#4ade80';
  ctx.beginPath();
  ctx.arc(cx - 6, cy - 7, 9, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ef4444';
  [
    [8, -6],
    [-8, 6],
    [4, 8],
    [-2, -10],
  ].forEach(([dx, dy]) => {
    ctx.beginPath();
    ctx.arc(cx + dx, cy + dy, 3.2, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawMetroPillar(ctx, x, y) {
  const cx = x + TILE_SIZE / 2;
  const cy = y + LANE_HEIGHT / 2;

  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  drawRoundedRect(ctx, cx - 18, cy - 12, 42, 38, 8);

  ctx.fillStyle = '#64748b';
  drawRoundedRect(ctx, cx - 20, cy - 18, 40, 38, 7);

  ctx.fillStyle = '#cbd5e1';
  drawRoundedRect(ctx, cx - 20, cy - 22, 40, 26, 7);

  ctx.fillStyle = '#15803d';
  ctx.fillRect(cx - 14, cy - 14, 12, 12);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(cx + 1, cy - 12, 13, 10);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 8px "Hind Siliguri", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MRT-6', cx, cy + 12);
}

function drawRoadBarrier(ctx, x, y) {
  const cx = x + TILE_SIZE / 2;
  const cy = y + LANE_HEIGHT / 2;

  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  drawRoundedRect(ctx, cx - 22, cy - 4, 46, 16, 4);

  ctx.fillStyle = '#f97316';
  drawRoundedRect(ctx, cx - 23, cy - 10, 46, 18, 4);

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cx - 14, cy - 10, 8, 18);
  ctx.fillRect(cx + 6, cy - 10, 8, 18);
}

function drawManholeWithRedRag(ctx, x, y, time) {
  const cx = x + TILE_SIZE / 2;
  const cy = y + LANE_HEIGHT / 2;

  ctx.fillStyle = '#52525b';
  ctx.beginPath();
  ctx.arc(cx, cy, 21, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#09090b';
  ctx.beginPath();
  ctx.arc(cx, cy, 15, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 2);
  ctx.lineTo(cx + 4, cy - 22);
  ctx.stroke();

  const wave = Math.sin(time * 0.01) * 3.5;
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.moveTo(cx + 4, cy - 22);
  ctx.lineTo(cx + 21, cy - 19 + wave);
  ctx.lineTo(cx + 18, cy - 11 + wave);
  ctx.lineTo(cx + 3, cy - 13);
  ctx.closePath();
  ctx.fill();
}

function drawPuddle(ctx, x, width, y, time, isRain) {
  const cx = x + width / 2;
  const cy = y + LANE_HEIGHT / 2;

  ctx.fillStyle = isRain ? 'rgba(56, 108, 138, 0.58)' : 'rgba(113, 63, 18, 0.72)';
  ctx.beginPath();
  ctx.ellipse(cx, cy, width / 2, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isRain ? 'rgba(125, 211, 252, 0.34)' : 'rgba(161, 98, 7, 0.58)';
  ctx.beginPath();
  ctx.ellipse(cx - 5, cy - 2, width / 2.8, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  const pulse = (Math.sin(time * 0.008 + x) + 1) * 0.5;
  ctx.strokeStyle = isRain
    ? `rgba(224, 242, 254, ${0.28 + pulse * 0.3})`
    : `rgba(254, 240, 138, ${0.18 + pulse * 0.24})`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 10 + pulse * 10, 5 + pulse * 4, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function draw25DVehicle(ctx, v, screenX, laneY, time, theme) {
  const vy = laneY + (LANE_HEIGHT - v.height) / 2;
  const cx = screenX + v.width / 2;
  const cy = vy + v.height / 2;

  // ক্লিক করলে গাড়ি একটু লাফাবে!
  const bounce = v.bounceTimer > 0 ? Math.sin((v.bounceTimer / 260) * Math.PI) : 0;

  ctx.save();
  ctx.translate(cx, cy - bounce * 7);
  const s = 1 + bounce * 0.08;
  ctx.scale(v.direction === -1 ? -s : s, s);

  const w = v.width;
  const h = v.height;
  const left = -w / 2;
  const top = -h / 2;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  drawRoundedRect(ctx, left + 4, top + 8 + bounce * 6, w, h, 8);

  // বিকাল বা বৃষ্টিতে হেডলাইট বিম আরও উজ্জ্বল হবে!
  const beamAlpha =
    theme === 'rain' ? 0.38 : theme === 'evening' ? 0.3 : v.type === 'wrongBike' ? 0.36 : 0.14;
  const beamLen = theme === 'rain' || v.type === 'wrongBike' ? 68 : 38;
  ctx.fillStyle = `rgba(254, 240, 138, ${beamAlpha})`;
  ctx.beginPath();
  ctx.moveTo(left + w - 2, -h * 0.26);
  ctx.lineTo(left + w + beamLen, -h * 0.62);
  ctx.lineTo(left + w + beamLen, h * 0.62);
  ctx.lineTo(left + w - 2, h * 0.26);
  ctx.closePath();
  ctx.fill();

  if (v.type === 'bus') {
    ctx.fillStyle = '#0f172a';
    drawRoundedRect(ctx, left, top + 4, w, h, 7);

    ctx.fillStyle = v.color;
    drawRoundedRect(ctx, left, top - 6, w, h - 2, 7);

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(left + 4, top + h - 13, w - 8, 4);

    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(left + 16, top, w - 42, h - 18);

    ctx.fillStyle = '#1e293b';
    drawRoundedRect(ctx, left + w - 18, top - 2, 13, h - 10, 3);

    ctx.save();
    if (v.direction === -1) ctx.scale(-1, 1);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 13px "Hind Siliguri", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(v.label, 0, 1);
    ctx.restore();
  } else if (v.type === 'leguna') {
    ctx.fillStyle = '#0f172a';
    drawRoundedRect(ctx, left + 8, top + 3, w - 8, h, 6);

    ctx.fillStyle = v.color;
    drawRoundedRect(ctx, left + 8, top - 5, w - 8, h - 2, 6);

    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.strokeRect(left + 14, top, w - 36, h - 14);

    ctx.fillStyle = '#0f172a';
    drawRoundedRect(ctx, left + w - 16, top - 1, 10, h - 10, 2);

    ctx.fillStyle = '#334155';
    ctx.fillRect(left + 1, -6, 7, 12);
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(left + 4, -2, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(left + 3, -3, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    if (v.direction === -1) ctx.scale(-1, 1);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px "Hind Siliguri", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('লেগুনা', 4, 1);
    ctx.restore();
  } else if (v.type === 'cng') {
    ctx.fillStyle = '#14532d';
    drawRoundedRect(ctx, left, top + 3, w, h, 10);

    ctx.fillStyle = v.color;
    drawRoundedRect(ctx, left, top - 4, w, h - 2, 10);

    ctx.fillStyle = '#1f2937';
    drawRoundedRect(ctx, left + 4, top, w * 0.58, h - 10, 6);

    ctx.fillStyle = '#facc15';
    ctx.fillRect(left + w - 8, top + 4, 4, h - 16);
  } else if (v.type === 'rickshaw') {
    ctx.fillStyle = '#475569';
    ctx.fillRect(left + w - 22, -2, 19, 4);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(left + w - 11, -11, 3, 22);

    ctx.fillStyle = '#dc2626';
    drawRoundedRect(ctx, left + w - 21, -7, 10, 14, 4);
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(left + w - 16, -2, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1e293b';
    drawRoundedRect(ctx, left, top + 4, w - 21, h - 4, 8);

    ctx.fillStyle = v.color;
    drawRoundedRect(ctx, left, top - 4, w - 21, h - 4, 8);

    ctx.fillStyle = '#facc15';
    ctx.fillRect(left + 4, top + 1, 6, h - 14);
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(left + 20, -4, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(left + 20, -4, 2.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (v.type === 'car') {
    ctx.fillStyle = '#0f172a';
    drawRoundedRect(ctx, left, top + 3, w, h, 9);

    ctx.fillStyle = v.color;
    drawRoundedRect(ctx, left, top - 3, w, h - 2, 9);

    ctx.fillStyle = '#1e293b';
    drawRoundedRect(ctx, left + 13, top + 1, 14, h - 10, 3);
    drawRoundedRect(ctx, left + w - 27, top + 1, 14, h - 10, 3);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    drawRoundedRect(ctx, left + 29, top + 2, w - 58, h - 12, 4);
  } else if (v.type === 'wrongBike') {
    ctx.fillStyle = '#0f172a';
    drawRoundedRect(ctx, left, top + 4, w, h - 6, 5);

    ctx.fillStyle = v.color;
    drawRoundedRect(ctx, left + 8, top, w - 16, h - 5, 4);

    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(left + w / 2 - 2, -2, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(left + w / 2 + 1, -5, 4, 6);
  }

  if (v.isBraking) {
    ctx.fillStyle = '#ef4444';
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 14;
    ctx.fillRect(left - 2, top + 1, 4, 9);
    ctx.fillRect(left - 2, top + h - 14, 4, 9);
    ctx.shadowBlur = 0;
  }

  if (!v.obeysHand && Math.sin(time * 0.016) > 0.2) {
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(left + w - 2, top + 2, 3, 6);
    ctx.fillRect(left + w - 2, top + h - 12, 3, 6);
  }

  ctx.restore();
}

export function drawWeatherAtmosphere(ctx, theme, time, viewWidth, viewHeight) {
  if (theme === 'evening') {
    // ঢাকার সোনালি বিকালের সূর্যাস্ত আভা
    const grad = ctx.createLinearGradient(0, 0, 0, viewHeight);
    grad.addColorStop(0, 'rgba(234, 88, 12, 0.22)');
    grad.addColorStop(0.55, 'rgba(180, 83, 9, 0.12)');
    grad.addColorStop(1, 'rgba(30, 27, 75, 0.28)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, viewWidth, viewHeight);
  } else if (theme === 'rain') {
    // বর্ষার মেঘলা ঢাকা + তির্যক বৃষ্টির ফোঁটা
    ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
    ctx.fillRect(0, 0, viewWidth, viewHeight);

    ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    const dropCount = 75;
    for (let i = 0; i < dropCount; i++) {
      const rx = ((i * 197 + time * 0.32) % (viewWidth + 120)) - 60;
      const ry = (i * 113 + time * 0.95) % (viewHeight + 60);
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 7, ry + 20);
    }
    ctx.stroke();
  }
}

export function drawDhakaStreet(ctx, state, time, viewWidth, viewHeight, theme = 'day') {
  const playLeft = Math.floor((viewWidth - PLAYABLE_WIDTH) / 2);
  const playRight = playLeft + PLAYABLE_WIDTH;
  const isRain = theme === 'rain';

  ctx.fillStyle = isRain ? '#1e242b' : '#2a2f36';
  ctx.fillRect(0, 0, viewWidth, viewHeight);

  const visibleLanes = Array.from(state.lanes.values()).sort((a, b) => a.row - b.row);

  for (const lane of visibleLanes) {
    const y = rowToScreenY(lane.row, state.cameraRow, viewHeight);
    if (y > viewHeight + LANE_HEIGHT || y + LANE_HEIGHT < -LANE_HEIGHT * 2) continue;

    if (lane.type === 'safe') {
      ctx.fillStyle = isRain ? '#3f4752' : '#575b63';
      ctx.fillRect(0, y, viewWidth, LANE_HEIGHT);

      ctx.strokeStyle = 'rgba(255,255,255,0.09)';
      ctx.lineWidth = 1;
      for (let tx = playLeft % TILE_SIZE; tx < viewWidth; tx += TILE_SIZE) {
        ctx.beginPath();
        ctx.moveTo(tx, y);
        ctx.lineTo(tx, y + LANE_HEIGHT);
        ctx.stroke();
      }

      for (let x = 0; x < viewWidth; x += 28) {
        ctx.fillStyle = Math.floor(x / 28) % 2 === 0 ? '#eab308' : '#18181b';
        ctx.fillRect(x, y, 28, 5);
        ctx.fillRect(x, y + LANE_HEIGHT - 5, 28, 5);
      }

      for (const prop of lane.props) {
        const px = playLeft + prop.col * TILE_SIZE;
        if (prop.kind === 'teaStall') drawShopOrStall(ctx, px, y, prop.shop);
        else if (prop.kind === 'tree') drawKrishnachuraTree(ctx, px, y);
        else if (prop.kind === 'metroPillar') drawMetroPillar(ctx, px, y);
        else if (prop.kind === 'barrier') drawRoadBarrier(ctx, px, y);
      }

      if (lane.flanks) {
        for (const item of lane.flanks.leftItems) {
          const fx = playLeft - item.slot * TILE_SIZE - 8;
          if (fx + TILE_SIZE < -20) continue;
          if (item.kind === 'shop') drawShopOrStall(ctx, fx, y, item.shop);
          else if (item.kind === 'tree') drawKrishnachuraTree(ctx, fx, y);
          else drawMetroPillar(ctx, fx, y);
        }
        for (const item of lane.flanks.rightItems) {
          const fx = playRight + (item.slot - 1) * TILE_SIZE + 8;
          if (fx > viewWidth + 20) continue;
          if (item.kind === 'shop') drawShopOrStall(ctx, fx, y, item.shop);
          else if (item.kind === 'tree') drawKrishnachuraTree(ctx, fx, y);
          else drawMetroPillar(ctx, fx, y);
        }
      }

      for (const mCol of lane.manholes) {
        drawManholeWithRedRag(ctx, playLeft + mCol * TILE_SIZE, y, time);
      }

      if (lane.landmark && lane.row > 0) {
        const signW = 260;
        const sx = viewWidth / 2 - signW / 2;
        ctx.fillStyle = '#046c4e';
        drawRoundedRect(ctx, sx, y + 6, signW, 20, 4);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(sx, y + 6, signW, 20);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11.5px "Hind Siliguri", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`⬆ ${lane.landmark} ⬆`, viewWidth / 2, y + 20);
      }
    } else {
      ctx.fillStyle = isRain
        ? lane.row % 2 === 0
          ? '#222831'
          : '#1d232b'
        : lane.row % 2 === 0
          ? '#30363e'
          : '#2b3038';
      ctx.fillRect(0, y, viewWidth, LANE_HEIGHT);

      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.fillRect(0, y + 14, viewWidth, 7);
      ctx.fillRect(0, y + LANE_HEIGHT - 21, viewWidth, 7);

      if (lane.cracks) {
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
        ctx.lineWidth = 1.5;
        for (const c of lane.cracks) {
          ctx.beginPath();
          ctx.moveTo(playLeft + c.x, y + 24);
          ctx.lineTo(playLeft + c.x + c.len * 0.5, y + 32);
          ctx.lineTo(playLeft + c.x + c.len, y + 28);
          ctx.stroke();
        }
      }

      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 2;
      ctx.setLineDash([22, 20]);
      ctx.beginPath();
      ctx.moveTo(0, y + LANE_HEIGHT);
      ctx.lineTo(viewWidth, y + LANE_HEIGHT);
      ctx.stroke();
      ctx.setLineDash([]);

      if (lane.hasZebra) {
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        for (let z = 14; z < PLAYABLE_WIDTH - 14; z += 44) {
          ctx.fillRect(playLeft + z, y + 8, 22, LANE_HEIGHT - 16);
        }
      }

      if (!state.demoMode && viewWidth > PLAYABLE_WIDTH + 40) {
        ctx.fillStyle = 'rgba(250, 204, 21, 0.16)';
        ctx.fillRect(playLeft - 3, y, 3, LANE_HEIGHT);
        ctx.fillRect(playRight, y, 3, LANE_HEIGHT);
      }

      if (lane.profileId === 'wrongBike') {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
        ctx.font = 'bold 12px "Hind Siliguri", sans-serif';
        ctx.textAlign = 'center';
        const arrow = lane.direction === 1 ? 'রং সাইড ➔' : '⬅ রং সাইড';
        ctx.fillText(arrow, playLeft + 110, y + 36);
        ctx.fillText(arrow, playRight - 110, y + 36);
      }

      for (const puddle of lane.puddles) {
        drawPuddle(ctx, playLeft + puddle.x, puddle.width, y, time, isRain);
      }
      for (const mCol of lane.manholes) {
        drawManholeWithRedRag(ctx, playLeft + mCol * TILE_SIZE, y, time);
      }

      for (const v of lane.vehicles) {
        const sx = playLeft + v.x;
        if (sx + v.width < -60 || sx > viewWidth + 60) continue;
        draw25DVehicle(ctx, v, sx, y, time, theme);
      }
    }

    if (lane.flanks?.hasWire) {
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.36)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, y + 6);
      ctx.quadraticCurveTo(viewWidth * 0.5, y + 26, viewWidth, y + 4);
      ctx.stroke();
    }
  }
}