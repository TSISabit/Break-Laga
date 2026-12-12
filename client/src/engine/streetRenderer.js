import { CANVAS_HEIGHT, CANVAS_WIDTH, COLS, LANE_HEIGHT, TILE_SIZE } from './laneGenerator';

export function rowToScreenY(row, cameraRow) {
  return CANVAS_HEIGHT - (row - cameraRow + 2.15) * LANE_HEIGHT;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function drawFootpathProp(ctx, prop, y) {
  const x = prop.col * TILE_SIZE;

  if (prop.kind === 'teaStall') {
    // মামার টং দোকান (নীল-লাল ত্রিপল + চা লেখা)
    ctx.fillStyle = '#78350f';
    drawRoundedRect(ctx, x + 6, y + 8, TILE_SIZE - 12, LANE_HEIGHT - 16, 6);

    ctx.fillStyle = '#0284c7';
    drawRoundedRect(ctx, x + 4, y + 6, TILE_SIZE - 8, 22, 5);

    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 11px "Hind Siliguri", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('মামার চা', x + TILE_SIZE / 2, y + 21);

    // চায়ের কেটলি ডট
    ctx.fillStyle = '#e5e7eb';
    ctx.beginPath();
    ctx.arc(x + TILE_SIZE / 2, y + 40, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (prop.kind === 'tree') {
    // রাস্তার পাশের কৃষ্ণচূড়া/বড় গাছ
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.arc(x + TILE_SIZE / 2 + 4, y + LANE_HEIGHT / 2 + 5, 21, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.arc(x + TILE_SIZE / 2, y + LANE_HEIGHT / 2, 20, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(x + TILE_SIZE / 2 - 5, y + LANE_HEIGHT / 2 - 5, 11, 0, Math.PI * 2);
    ctx.fill();

    // লাল কৃষ্ণচূড়া ফুলের ছোঁয়া
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(x + TILE_SIZE / 2 + 7, y + LANE_HEIGHT / 2 - 6, 3.5, 0, Math.PI * 2);
    ctx.arc(x + TILE_SIZE / 2 - 6, y + LANE_HEIGHT / 2 + 8, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (prop.kind === 'lamp') {
    // রাস্তার ল্যাম্পপোস্ট
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(x + TILE_SIZE / 2, y + LANE_HEIGHT / 2, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(x + TILE_SIZE / 2, y + LANE_HEIGHT / 2, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawManhole(ctx, col, y) {
  const cx = col * TILE_SIZE + TILE_SIZE / 2;
  const cy = y + LANE_HEIGHT / 2;

  // ভাঙা কনক্রিট রিম
  ctx.fillStyle = '#52525b';
  ctx.beginPath();
  ctx.arc(cx, cy, 20, 0, Math.PI * 2);
  ctx.fill();

  // ভেতরের কালো সুড়ঙ্গ
  ctx.fillStyle = '#09090b';
  ctx.beginPath();
  ctx.arc(cx, cy, 15, 0, Math.PI * 2);
  ctx.fill();

  // হলুদ-লাল ওয়ার্নিং রিং
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.arc(cx, cy, 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', cx, cy + 5);
}

function drawPuddle(ctx, puddle, y, time) {
  const cx = puddle.x + puddle.width / 2;
  const cy = y + LANE_HEIGHT / 2;

  ctx.fillStyle = 'rgba(120, 74, 24, 0.72)';
  ctx.beginPath();
  ctx.ellipse(cx, cy, puddle.width / 2, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(161, 98, 7, 0.65)';
  ctx.beginPath();
  ctx.ellipse(cx - 5, cy - 2, puddle.width / 2.8, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // পানির হালকা রিপল
  const pulse = (Math.sin(time * 0.006 + puddle.x) + 1) * 0.5;
  ctx.strokeStyle = `rgba(254, 240, 138, ${0.18 + pulse * 0.22})`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 10 + pulse * 10, 5 + pulse * 4, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawVehicle(ctx, v, laneY, time) {
  const vy = laneY + (LANE_HEIGHT - v.height) / 2;
  ctx.save();

  // ডিরেকশন অনুযায়ী ড্র করা সহজ করতে সেন্টারে ট্রান্সলেট ও ফ্লিপ
  const cx = v.x + v.width / 2;
  const cy = vy + v.height / 2;
  ctx.translate(cx, cy);
  if (v.direction === -1) {
    ctx.scale(-1, 1);
  }

  const w = v.width;
  const h = v.height;
  const left = -w / 2;
  const top = -h / 2;

  // গাড়ির ছায়া
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  drawRoundedRect(ctx, left + 3, top + 5, w, h, 8);

  if (v.type === 'bus') {
    // ঢাকার লোকাল বাস
    ctx.fillStyle = v.color;
    drawRoundedRect(ctx, left, top, w, h, 7);

    // বাসের ছাদের স্ট্রাইপ
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(left + 12, top + 5, w - 28, h - 10);

    // সামনের উইন্ডশিল্ড
    ctx.fillStyle = '#0f172a';
    drawRoundedRect(ctx, left + w - 16, top + 5, 11, h - 10, 3);

    // বাসের গায়ে বাংলা নাম (ফ্লিপ থাকলে সোজা করে লেখা)
    ctx.save();
    if (v.direction === -1) ctx.scale(-1, 1);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 13px "Hind Siliguri", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(v.label, 0, 5);
    ctx.restore();
  } else if (v.type === 'leguna') {
    // ঢাকার লেগুনা (বক্সি ব্যাক + ঝোলানো হেল্পার!)
    ctx.fillStyle = v.color;
    drawRoundedRect(ctx, left + 6, top, w - 6, h, 6);

    // ছাদের ক্যারিয়ার বার
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 2;
    ctx.strokeRect(left + 12, top + 5, w - 34, h - 10);

    // সামনের গ্লাস
    ctx.fillStyle = '#0f172a';
    drawRoundedRect(ctx, left + w - 16, top + 5, 10, h - 10, 2);

    // পেছনে ঝুলে থাকা হেল্পারের মাথা!
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(left + 3, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(left + 2, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    if (v.direction === -1) ctx.scale(-1, 1);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px "Hind Siliguri", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('লেগুনা', 4, 4);
    ctx.restore();
  } else if (v.type === 'cng') {
    // সবুজ সিএনজি অটোরিকশা
    ctx.fillStyle = v.color;
    drawRoundedRect(ctx, left, top, w, h, 10);

    // কালো রেক্সিন হুড
    ctx.fillStyle = '#1f2937';
    drawRoundedRect(ctx, left + 4, top + 4, w * 0.56, h - 8, 6);

    // সামনের হলুদ নম্বর প্লেট স্ট্রাইপ
    ctx.fillStyle = '#facc15';
    ctx.fillRect(left + w - 8, top + 8, 4, h - 16);
  } else if (v.type === 'rickshaw') {
    // ঢাকাইয়া রঙিন রিকশা!
    // সামনের প্যাটেল/হ্যান্ডেল অংশ
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(left + w - 20, -2, 18, 4);
    ctx.fillStyle = '#111827';
    ctx.fillRect(left + w - 10, -10, 3, 20);

    // চালকের মাথা
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(left + w - 16, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();

    // রঙিন রিকশার হুড + ফুলের নকশা
    ctx.fillStyle = v.color;
    drawRoundedRect(ctx, left, top + 2, w - 22, h - 4, 8);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(left + 4, top + 7, 6, h - 14);
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(left + 20, 0, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (v.type === 'car') {
    // প্রাইভেট কার
    ctx.fillStyle = v.color;
    drawRoundedRect(ctx, left, top, w, h, 9);

    // সামনের ও পেছনের উইন্ডশিল্ড
    ctx.fillStyle = '#1e293b';
    drawRoundedRect(ctx, left + 12, top + 5, 14, h - 10, 3);
    drawRoundedRect(ctx, left + w - 26, top + 5, 14, h - 10, 3);
  } else if (v.type === 'wrongBike') {
    // উল্টো দিকের মোটরসাইকেল + উজ্জ্বল হেডলাইট বিম
    ctx.fillStyle = 'rgba(254, 240, 138, 0.25)';
    ctx.beginPath();
    ctx.moveTo(left + w, 0);
    ctx.lineTo(left + w + 42, -16);
    ctx.lineTo(left + w + 42, 16);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#111827';
    drawRoundedRect(ctx, left, top + 4, w, h - 8, 5);
    ctx.fillStyle = v.color;
    drawRoundedRect(ctx, left + 10, top + 3, w - 18, h - 6, 4);

    // রাইডারের হেলমেট
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(left + w / 2 - 2, 0, 6.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // ব্রেক লাইট (যখন হাত দেখে থামে!)
  if (v.isBraking) {
    ctx.fillStyle = '#ef4444';
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 12;
    ctx.fillRect(left - 2, top + 4, 4, 8);
    ctx.fillRect(left - 2, top + h - 12, 4, 8);
    ctx.shadowBlur = 0;
  }

  // বাস/লেগুনা/উল্টো বাইকের ওপর ডেঞ্জার ফ্ল্যাশ যখন হাত দেখালেও থামছে না
  if (!v.obeysHand && Math.sin(time * 0.015) > 0.3) {
    ctx.fillStyle = '#fde047';
    ctx.fillRect(left + w - 2, top + 5, 3, 6);
    ctx.fillRect(left + w - 2, top + h - 11, 3, 6);
  }

  ctx.restore();
}

export function drawDhakaStreet(ctx, state, time) {
  // বেস পিচঢালা ব্যাকগ্রাউন্ড
  ctx.fillStyle = '#1f2328';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  const visibleLanes = Array.from(state.lanes.values()).sort((a, b) => a.row - b.row);

  for (const lane of visibleLanes) {
    const y = rowToScreenY(lane.row, state.cameraRow);
    if (y > CANVAS_HEIGHT + LANE_HEIGHT || y + LANE_HEIGHT < -LANE_HEIGHT) continue;

    if (lane.type === 'safe') {
      // ঢাকার ফুটপাত / রোড ডিভাইডার
      ctx.fillStyle = '#3f3f46';
      ctx.fillRect(0, y, CANVAS_WIDTH, LANE_HEIGHT);

      // ফুটপাতের টাইলস গ্রিড
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      for (let c = 0; c <= COLS; c++) {
        ctx.beginPath();
        ctx.moveTo(c * TILE_SIZE, y);
        ctx.lineTo(c * TILE_SIZE, y + LANE_HEIGHT);
        ctx.stroke();
      }

      // হলুদ-কালো কার্ব স্ট্রাইপ (উপরে ও নিচে)
      for (let x = 0; x < CANVAS_WIDTH; x += 24) {
        ctx.fillStyle = (x / 24) % 2 === 0 ? '#facc15' : '#111827';
        ctx.fillRect(x, y, 24, 5);
        ctx.fillRect(x, y + LANE_HEIGHT - 5, 24, 5);
      }

      // ফুটপাতে প্রপস (মামার চা, গাছ, ল্যাম্প)
      for (const prop of lane.props) {
        drawFootpathProp(ctx, prop, y);
      }

      // ফুটপাতে খোলা ম্যানহোল
      for (const mCol of lane.manholes) {
        drawManhole(ctx, mCol, y);
      }

      // ল্যান্ডমার্ক হলে সবুজ ঢাকাইয়া রাস্তার সাইনবোর্ড লাইন
      if (lane.landmark && lane.row > 0) {
        ctx.fillStyle = '#065f46';
        ctx.fillRect(CANVAS_WIDTH / 2 - 115, y + 6, 230, 18);
        ctx.strokeStyle = '#ecfdf5';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(CANVAS_WIDTH / 2 - 115, y + 6, 230, 18);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px "Hind Siliguri", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`⬆ ${lane.landmark} ⬆`, CANVAS_WIDTH / 2, y + 19);
      }
    } else {
      // পিচঢালা মেইন রোড
      ctx.fillStyle = lane.row % 2 === 0 ? '#272a30' : '#23262c';
      ctx.fillRect(0, y, CANVAS_WIDTH, LANE_HEIGHT);

      // সাদা ড্যাশড লেন মার্কার
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 2;
      ctx.setLineDash([18, 18]);
      ctx.beginPath();
      ctx.moveTo(0, y + LANE_HEIGHT);
      ctx.lineTo(CANVAS_WIDTH, y + LANE_HEIGHT);
      ctx.stroke();
      ctx.setLineDash([]);

      // জেব্রা ক্রসিং (শুধু দেখানোর জন্য, ঢাকার গাড়ি পাত্তা দেয় না!)
      if (lane.hasZebra) {
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        for (let z = 12; z < CANVAS_WIDTH; z += 44) {
          ctx.fillRect(z, y + 8, 22, LANE_HEIGHT - 16);
        }
      }

      // রং সাইড বাইক লেনের লালচে সতর্কতা তীর
      if (lane.profileId === 'wrongBike') {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
        ctx.font = 'bold 12px "Hind Siliguri", sans-serif';
        ctx.textAlign = 'center';
        const arrow = lane.direction === 1 ? 'রং সাইড ➔' : '⬅ রং সাইড';
        ctx.fillText(arrow, 90, y + 34);
        ctx.fillText(arrow, CANVAS_WIDTH - 90, y + 34);
      }

      // রাস্তার কাদা-পানি ও খোলা ম্যানহোল
      for (const puddle of lane.puddles) {
        drawPuddle(ctx, puddle, y, time);
      }
      for (const mCol of lane.manholes) {
        drawManhole(ctx, mCol, y);
      }

      // এই লেনের সব গাড়ি
      for (const v of lane.vehicles) {
        drawVehicle(ctx, v, y, time);
      }
    }
  }
}