import { LANE_HEIGHT, PLAYABLE_COLS, PLAYABLE_WIDTH, TILE_SIZE } from './laneGenerator';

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

  // 2.5D ড্রপ শ্যাডো
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  drawRoundedRect(ctx, x + 7, y + 11, w, h, 6);

  // টিনের বেড়া/দেয়াল (নিচের এক্সট্রুশন)
  ctx.fillStyle = '#334155';
  drawRoundedRect(ctx, x + 3, y + 11, w, h - 4, 5);

  // রঙিন টিন/ত্রিপল চাল
  ctx.fillStyle = shop?.roof || '#0284c7';
  drawRoundedRect(ctx, x + 3, y + 4, w, h - 10, 5);

  // টিনের ঢেউখেলানো স্ট্রাইপ
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  for (let s = 8; s < w - 6; s += 10) {
    ctx.fillRect(x + 3 + s, y + 5, 3, h - 12);
  }

  // ঢাকাইয়া বাংলা সাইনবোর্ড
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

  // লাল কৃষ্ণচূড়া ফুল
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

  // বিশাল মেট্রো রেল কংক্রিট পিলার + শ্যাডো
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  drawRoundedRect(ctx, cx - 18, cy - 12, 42, 38, 8);

  ctx.fillStyle = '#64748b';
  drawRoundedRect(ctx, cx - 20, cy - 18, 40, 38, 7);

  // উপরের ক্যাপ (2.5D ডেপথ)
  ctx.fillStyle = '#cbd5e1';
  drawRoundedRect(ctx, cx - 20, cy - 22, 40, 26, 7);

  // মেট্রো পিলারের গায়ে লাগানো কোচিং/রাজনৈতিক পোস্টার!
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

  // কমলা-সাদা ঢাকা ওয়াসা/পুলিশ ব্যারিয়ার
  ctx.fillStyle = '#f97316';
  drawRoundedRect(ctx, cx - 23, cy - 10, 46, 18, 4);

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cx - 14, cy - 10, 8, 18);
  ctx.fillRect(cx + 6, cy - 10, 8, 18);
}

function drawManholeWithRedRag(ctx, x, y, time) {
  const cx = x + TILE_SIZE / 2;
  const cy = y + LANE_HEIGHT / 2;

  // ভাঙা কনক্রিট রিম
  ctx.fillStyle = '#52525b';
  ctx.beginPath();
  ctx.arc(cx, cy, 21, 0, Math.PI * 2);
  ctx.fill();

  // গভীর কালো ড্রেন গর্ত
  ctx.fillStyle = '#09090b';
  ctx.beginPath();
  ctx.arc(cx, cy, 15, 0, Math.PI * 2);
  ctx.fill();

  // খাঁটি ঢাকার স্টাইল: গর্তের ভেতর পুঁতে রাখা গাছের ডাল + উড়ন্ত লাল কাপড়!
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

function drawPuddle(ctx, x, width, y, time) {
  const cx = x + width / 2;
  const cy = y + LANE_HEIGHT / 2;

  ctx.fillStyle = 'rgba(113, 63, 18, 0.72)';
  ctx.beginPath();
  ctx.ellipse(cx, cy, width / 2, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(161, 98, 7, 0.58)';
  ctx.beginPath();
  ctx.ellipse(cx - 5, cy - 2, width / 2.8, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  const pulse = (Math.sin(time * 0.006 + x) + 1) * 0.5;
  ctx.strokeStyle = `rgba(254, 240, 138, ${0.18 + pulse * 0.24})`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 10 + pulse * 10, 5 + pulse * 4, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function draw25DVehicle(ctx, v, screenX, laneY, time) {
  const vy = laneY + (LANE_HEIGHT - v.height) / 2;
  const cx = screenX + v.width / 2;
  const cy = vy + v.height / 2;

  ctx.save();
  ctx.translate(cx, cy);
  if (v.direction === -1) ctx.scale(-1, 1);

  const w = v.width;
  const h = v.height;
  const left = -w / 2;
  const top = -h / 2;

  // গাড়ির 2.5D ছায়া
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  drawRoundedRect(ctx, left + 4, top + 8, w, h, 8);

  // সামনের হেডলাইট গ্লো (সব গাড়ির জন্য হালকা)
  ctx.fillStyle =
    v.type === 'wrongBike'
      ? 'rgba(254, 240, 138, 0.36)'
      : 'rgba(254, 249, 195, 0.16)';
  ctx.beginPath();
  ctx.moveTo(left + w - 2, -h * 0.26);
  ctx.lineTo(left + w + (v.type === 'wrongBike' ? 56 : 30), -h * 0.55);
  ctx.lineTo(left + w + (v.type === 'wrongBike' ? 56 : 30), h * 0.55);
  ctx.lineTo(left + w - 2, h * 0.26);
  ctx.closePath();
  ctx.fill();

  if (v.type === 'bus') {
    // 2.5D বডি (নিচের এক্সট্রুডেড অংশ)
    ctx.fillStyle = '#0f172a';
    drawRoundedRect(ctx, left, top + 4, w, h, 7);

    // বাসের মেইন ছাদ ও বডি
    ctx.fillStyle = v.color;
    drawRoundedRect(ctx, left, top - 6, w, h - 2, 7);

    // ঢাকার বাসের সাদা-হলুদ স্ট্রাইপ
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(left + 4, top + h - 13, w - 8, 4);

    // ছাদের ক্যারিয়ার র‍্যাক
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(left + 16, top, w - 42, h - 18);

    // সামনের বড় উইন্ডশিল্ড
    ctx.fillStyle = '#1e293b';
    drawRoundedRect(ctx, left + w - 18, top - 2, 13, h - 10, 3);

    // বাংলা নাম (ফ্লিপ সোজা রেখে)
    ctx.save();
    if (v.direction === -1) ctx.scale(-1, 1);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 13px "Hind Siliguri", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(v.label, 0, 1);
    ctx.restore();
  } else if (v.type === 'leguna') {
    // নিচের 2.5D বডি
    ctx.fillStyle = '#0f172a';
    drawRoundedRect(ctx, left + 8, top + 3, w - 8, h, 6);

    // লেগুনার উঁচু বক্স ছাদ
    ctx.fillStyle = v.color;
    drawRoundedRect(ctx, left + 8, top - 5, w - 8, h - 2, 6);

    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.strokeRect(left + 14, top, w - 36, h - 14);

    ctx.fillStyle = '#0f172a';
    drawRoundedRect(ctx, left + w - 16, top - 1, 10, h - 10, 2);

    // পেছনে পাদানিতে ঝুলে থাকা হেল্পার!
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
    // সবুজ ঢাকার সিএনজি (2.5D)
    ctx.fillStyle = '#14532d';
    drawRoundedRect(ctx, left, top + 3, w, h, 10);

    ctx.fillStyle = v.color;
    drawRoundedRect(ctx, left, top - 4, w, h - 2, 10);

    // কালো রেক্সিন হুড
    ctx.fillStyle = '#1f2937';
    drawRoundedRect(ctx, left + 4, top, w * 0.58, h - 10, 6);

    // সামনের হলুদ নম্বর প্লেট
    ctx.fillStyle = '#facc15';
    ctx.fillRect(left + w - 8, top + 4, 4, h - 16);
  } else if (v.type === 'rickshaw') {
    // চাকা ও ফ্রেম
    ctx.fillStyle = '#475569';
    ctx.fillRect(left + w - 22, -2, 19, 4);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(left + w - 11, -11, 3, 22);

    // চালক (গামছা কাঁধে!)
    ctx.fillStyle = '#dc2626';
    drawRoundedRect(ctx, left + w - 21, -7, 10, 14, 4);
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(left + w - 16, -2, 5.5, 0, Math.PI * 2);
    ctx.fill();

    // 2.5D রঙিন রিকশা হুড + ফুলের রিকশা-আর্ট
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

    // উইন্ডশিল্ড ও ছাদ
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

    // হেলমেট
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(left + w / 2 - 2, -2, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(left + w / 2 + 1, -5, 4, 6);
  }

  // ব্রেক লাইট (যখন হাত দেখে থামে!)
  if (v.isBraking) {
    ctx.fillStyle = '#ef4444';
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 14;
    ctx.fillRect(left - 2, top + 1, 4, 9);
    ctx.fillRect(left - 2, top + h - 14, 4, 9);
    ctx.shadowBlur = 0;
  }

  // বাস/লেগুনা/উল্টো বাইক হেডলাইট ফ্ল্যাশ
  if (!v.obeysHand && Math.sin(time * 0.016) > 0.2) {
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(left + w - 2, top + 2, 3, 6);
    ctx.fillRect(left + w - 2, top + h - 12, 3, 6);
  }

  ctx.restore();
}

export function drawDhakaStreet(ctx, state, time, viewWidth, viewHeight) {
  const playLeft = Math.floor((viewWidth - PLAYABLE_WIDTH) / 2);
  const playRight = playLeft + PLAYABLE_WIDTH;

  // পিচঢালা বেস
  ctx.fillStyle = '#25292e';
  ctx.fillRect(0, 0, viewWidth, viewHeight);

  const visibleLanes = Array.from(state.lanes.values()).sort((a, b) => a.row - b.row);

  for (const lane of visibleLanes) {
    const y = rowToScreenY(lane.row, state.cameraRow, viewHeight);
    if (y > viewHeight + LANE_HEIGHT || y + LANE_HEIGHT < -LANE_HEIGHT * 2) continue;

    if (lane.type === 'safe') {
      // ঢাকার ফুটপাত ও রোড ডিভাইডার (পুরো স্ক্রিন জুড়ে)
      ctx.fillStyle = '#52525b';
      ctx.fillRect(0, y, viewWidth, LANE_HEIGHT);

      // ফুটপাতের ব্লক টাইলস
      ctx.strokeStyle = 'rgba(255,255,255,0.09)';
      ctx.lineWidth = 1;
      for (let tx = playLeft % TILE_SIZE; tx < viewWidth; tx += TILE_SIZE) {
        ctx.beginPath();
        ctx.moveTo(tx, y);
        ctx.lineTo(tx, y + LANE_HEIGHT);
        ctx.stroke();
      }

      // হলুদ-কালো কার্ব স্ট্রাইপ
      for (let x = 0; x < viewWidth; x += 28) {
        ctx.fillStyle = Math.floor(x / 28) % 2 === 0 ? '#eab308' : '#18181b';
        ctx.fillRect(x, y, 28, 5);
        ctx.fillRect(x, y + LANE_HEIGHT - 5, 28, 5);
      }

      // প্লেয়েবল এলাকার ভেতরের প্রপস
      for (const prop of lane.props) {
        const px = playLeft + prop.col * TILE_SIZE;
        if (prop.kind === 'teaStall') drawShopOrStall(ctx, px, y, prop.shop);
        else if (prop.kind === 'tree') drawKrishnachuraTree(ctx, px, y);
        else if (prop.kind === 'metroPillar') drawMetroPillar(ctx, px, y);
        else if (prop.kind === 'barrier') drawRoadBarrier(ctx, px, y);
      }

      // ওয়াইড স্ক্রিনে দুই পাশের (Left & Right Flanks) ঢাকার দোকান, গাছ ও মেট্রো পিলার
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

      // ফুটপাতের খোলা ম্যানহোল (লাল কাপড় বাঁধা ডালসহ!)
      for (const mCol of lane.manholes) {
        drawManholeWithRedRag(ctx, playLeft + mCol * TILE_SIZE, y, time);
      }

      // ঢাকার সবুজ হাইওয়ে সাইনবোর্ড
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
      // মেইন পিচঢালা ঢাকার রাস্তা (পুরো স্ক্রিন জুড়ে)
      ctx.fillStyle = lane.row % 2 === 0 ? '#2b3036' : '#262a30';
      ctx.fillRect(0, y, viewWidth, LANE_HEIGHT);

      // টায়ারের দাগ ও পিচের ফাটল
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

      // সাদা ড্যাশড লেন লাইন
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 2;
      ctx.setLineDash([22, 20]);
      ctx.beginPath();
      ctx.moveTo(0, y + LANE_HEIGHT);
      ctx.lineTo(viewWidth, y + LANE_HEIGHT);
      ctx.stroke();
      ctx.setLineDash([]);

      // জেব্রা ক্রসিং (প্লেয়েবল করিডোরে)
      if (lane.hasZebra) {
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        for (let z = 14; z < PLAYABLE_WIDTH - 14; z += 44) {
          ctx.fillRect(playLeft + z, y + 8, 22, LANE_HEIGHT - 16);
        }
      }

      // প্লেয়েবল ক্রসিং জোনের হালকা সাদা বর্ডার (শুধু ওয়াইড স্ক্রিনে, যেন খেলতে সুবিধা হয়)
      if (!state.demoMode && viewWidth > PLAYABLE_WIDTH + 40) {
        ctx.fillStyle = 'rgba(250, 204, 21, 0.18)';
        ctx.fillRect(playLeft - 3, y, 3, LANE_HEIGHT);
        ctx.fillRect(playRight, y, 3, LANE_HEIGHT);
      }

      // রং সাইড বাইক ওয়ার্নিং পেইন্ট
      if (lane.profileId === 'wrongBike') {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
        ctx.font = 'bold 12px "Hind Siliguri", sans-serif';
        ctx.textAlign = 'center';
        const arrow = lane.direction === 1 ? 'রং সাইড ➔' : '⬅ রং সাইড';
        ctx.fillText(arrow, playLeft + 110, y + 36);
        ctx.fillText(arrow, playRight - 110, y + 36);
      }

      // কাদা-পানি ও খোলা ম্যানহোল
      for (const puddle of lane.puddles) {
        drawPuddle(ctx, playLeft + puddle.x, puddle.width, y, time);
      }
      for (const mCol of lane.manholes) {
        drawManholeWithRedRag(ctx, playLeft + mCol * TILE_SIZE, y, time);
      }

      // এই লেনের সব গাড়ি (পুরো স্ক্রিন জুড়ে)
      for (const v of lane.vehicles) {
        const sx = playLeft + v.x;
        if (sx + v.width < -60 || sx > viewWidth + 60) continue;
        draw25DVehicle(ctx, v, sx, y, time);
      }
    }

    // ঢাকার আইকনিক ঝুলন্ত কালো বিদ্যুতের তারের জট (মাঝেমধ্যে রাস্তার ওপর দিয়ে)
    if (lane.flanks?.hasWire) {
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.42)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, y + 6);
      ctx.quadraticCurveTo(viewWidth * 0.5, y + 26, viewWidth, y + 4);
      ctx.stroke();
    }
  }
}