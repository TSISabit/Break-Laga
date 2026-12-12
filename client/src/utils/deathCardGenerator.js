import { getSurvivalTitle } from '../data/dhakaData';

function wrapText(ctx, text, maxWidth) {
  const words = String(text || '').split(' ');
  const lines = [];
  let current = '';

  for (const word of words) {
    const testLine = current ? `${current} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = testLine;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawHazardStripe(ctx, y, width, height) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, y, width, height);
  ctx.clip();

  ctx.fillStyle = '#111827';
  ctx.fillRect(0, y, width, height);

  ctx.fillStyle = '#facc15';
  for (let x = -height; x < width + height; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 24, y);
    ctx.lineTo(x + 24 - height, y + height);
    ctx.lineTo(x - height, y + height);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function downloadDeathCard({
  playerName,
  district,
  score,
  lanesCrossed,
  killedBy,
  quote,
  rank,
}) {
  const width = 900;
  const height = 1050;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // ১. পিচঢালা ডার্ক ব্যাকগ্রাউন্ড
  ctx.fillStyle = '#14171a';
  ctx.fillRect(0, 0, width, height);

  // সূক্ষ্ম ডট প্যাটার্ন
  ctx.fillStyle = 'rgba(255,255,255,0.035)';
  for (let x = 20; x < width; x += 36) {
    for (let y = 20; y < height; y += 36) {
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // ২. উপর ও নিচে হলুদ-কালো রোড ডিভাইডার স্ট্রাইপ
  drawHazardStripe(ctx, 0, width, 34);
  drawHazardStripe(ctx, height - 34, width, 34);

  // ৩. ঢাকাইয়া সবুজ সাইনবোর্ড হেডার
  ctx.fillStyle = '#064e3b';
  ctx.fillRect(0, 34, width, 210);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 240, width, 8);

  // ব্যাজ
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.roundRect(width / 2 - 190, 56, 380, 42, 21);
  ctx.fill();

  ctx.fillStyle = '#111827';
  ctx.font = 'bold 22px "Hind Siliguri", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ঢাকা রাস্তা পারাপার — অফিসিয়াল রিপোর্ট', width / 2, 85);

  // মেইন টাইটেল
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 74px "Galada", "Hind Siliguri", sans-serif';
  ctx.fillText('ব্রেক লাগা!', width / 2, 182);

  ctx.fillStyle = '#d1fae5';
  ctx.font = '600 24px "Hind Siliguri", sans-serif';
  ctx.fillText('রাস্তা পার হইতে গিয়া দুর্ঘটনার সার্টিফিকেট', width / 2, 222);

  // ৪. প্লেয়ার ও খেতাব কার্ড
  ctx.fillStyle = '#1f242b';
  ctx.beginPath();
  ctx.roundRect(60, 285, width - 120, 175, 24);
  ctx.fill();
  ctx.strokeStyle = '#3f3f46';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#9ca3af';
  ctx.font = '600 22px "Hind Siliguri", sans-serif';
  ctx.fillText('সাহসী পথচারী', width / 2, 328);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 46px "Hind Siliguri", sans-serif';
  ctx.fillText(`${playerName || 'অজানা পথচারী'} (${district || 'ঢাকা'})`, width / 2, 386);

  // খেতাব পিল
  const title = getSurvivalTitle(score);
  ctx.fillStyle = 'rgba(250, 204, 21, 0.16)';
  ctx.beginPath();
  ctx.roundRect(width / 2 - 185, 406, 370, 38, 19);
  ctx.fill();
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 22px "Hind Siliguri", sans-serif';
  ctx.fillText(`খেতাব: ${title}`, width / 2, 433);

  // ৫. স্কোর, লেন ও খুনি গাড়ির ৩টা বক্স
  const statsY = 492;
  const boxW = 240;
  const boxH = 155;
  const gap = 30;
  const startX = (width - (boxW * 3 + gap * 2)) / 2;

  const statItems = [
    { label: 'মোট স্কোর', value: String(score || 0), color: '#facc15' },
    { label: 'পার হওয়া লেন', value: `${lanesCrossed || 0}টি`, color: '#34d399' },
    { label: 'গ্লোবাল র‍্যাংক', value: rank ? `#${rank}` : '—', color: '#38bdf8' },
  ];

  statItems.forEach((item, i) => {
    const bx = startX + i * (boxW + gap);
    ctx.fillStyle = '#1c2026';
    ctx.beginPath();
    ctx.roundRect(bx, statsY, boxW, boxH, 20);
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 22px "Hind Siliguri", sans-serif';
    ctx.fillText(item.label, bx + boxW / 2, statsY + 48);

    ctx.fillStyle = item.color;
    ctx.font = 'bold 54px "Hind Siliguri", sans-serif';
    ctx.fillText(item.value, bx + boxW / 2, statsY + 118);
  });

  // ৬. খুনি গাড়ি + ফানি ডায়ালগ বক্স
  ctx.fillStyle = '#3b1119';
  ctx.beginPath();
  ctx.roundRect(60, 680, width - 120, 215, 24);
  ctx.fill();
  ctx.strokeStyle = '#fb7185';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#fda4af';
  ctx.font = 'bold 24px "Hind Siliguri", sans-serif';
  ctx.fillText('মৃত্যুর কারণ (ব্রেক ছিল না):', width / 2, 725);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px "Hind Siliguri", sans-serif';
  ctx.fillText(`💥 ${killedBy || 'লেগুনা'}`, width / 2, 780);

  ctx.fillStyle = '#fef08a';
  ctx.font = '600 24px "Hind Siliguri", sans-serif';
  const quoteLines = wrapText(ctx, `"${quote || ''}"`, width - 190);
  quoteLines.slice(0, 2).forEach((line, idx) => {
    ctx.fillText(line, width / 2, 830 + idx * 34);
  });

  // ৭. ভাইরাল ফুটার CTA
  ctx.fillStyle = '#9ca3af';
  ctx.font = '600 24px "Hind Siliguri", sans-serif';
  ctx.fillText('আমার স্কোর ভাঙতে পারবে? এখনই খেলো — ব্রেক লাগা! 🚦', width / 2, 956);

  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 20px sans-serif';
  const hostText =
    typeof window !== 'undefined' ? window.location.host : 'break-laga.vercel.app';
  ctx.fillText(hostText, width / 2, 992);

  // PNG ডাউনলোড ট্রিগার
  const link = document.createElement('a');
  link.download = `break-laga-score-${score || 0}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}