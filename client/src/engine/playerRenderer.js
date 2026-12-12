import { CANVAS_WIDTH, LANE_HEIGHT } from './laneGenerator';
import { MUD_SPLATTER_DURATION } from './gamePhysics';
import { rowToScreenY } from './streetRenderer';

export function drawPlayerAndEffects(ctx, state, time) {
  const { player } = state;
  const px = player.visualX;
  const py = rowToScreenY(player.visualRow, state.cameraRow) + LANE_HEIGHT / 2;

  const isHandActive = state.handRaiseTimer > 0;

  // ১. "হাত দেখানো!" সুপারপাওয়ার অরা ও শকওয়েভ
  if (isHandActive && player.alive) {
    const pulse = (Math.sin(time * 0.02) + 1) * 0.5;
    const radius = 58 + pulse * 18;

    const grad = ctx.createRadialGradient(px, py, 10, px, py, radius);
    grad.addColorStop(0, 'rgba(250, 204, 21, 0.42)');
    grad.addColorStop(0.7, 'rgba(250, 204, 21, 0.14)');
    grad.addColorStop(1, 'rgba(250, 204, 21, 0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(px, py, 44 + pulse * 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // ২. প্লেয়ার ক্যারেক্টার (লাফানোর স্কেলসহ)
  ctx.save();
  ctx.translate(px, py);

  const hopProgress = player.hopTimer > 0 ? Math.sin((player.hopTimer / 140) * Math.PI) : 0;
  const scale = player.alive ? 1 + hopProgress * 0.18 : 0.78;
  ctx.scale(scale, scale);

  if (!player.alive && player.deathType === 'manhole') {
    // ম্যানহোলে পড়ে যাওয়ার ইফেক্ট
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🕳️😵', 0, 7);
  } else {
    // প্লেয়ারের ছায়া
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(0, 12, 13, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // ব্যাকপ্যাক (অফিস/ভার্সিটি স্টুডেন্ট ভাইব)
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath();
    ctx.roundRect(-12, -4, 24, 14, 5);
    ctx.fill();

    // শার্ট/পাঞ্জাবি কাঁধ
    ctx.fillStyle = isHandActive ? '#facc15' : '#38bdf8';
    ctx.beginPath();
    ctx.roundRect(-14, -9, 28, 16, 7);
    ctx.fill();

    // মাথা ও চুল
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(0, -4, 9.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, -6.5, 8.5, Math.PI, Math.PI * 2);
    ctx.fill();

    // ডান হাত উঁচু করে থামানোর সাইন (হাত দেখাও অ্যাক্টিভ হলে বড় ✋ দেখাবে)
    if (isHandActive && player.alive) {
      ctx.font = '24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✋', 18, -14);
    }

    if (!player.alive) {
      // ধাক্কা খাওয়ার পর স্টার ও ক্রস
      ctx.font = '22px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('💥', 0, 6);
    }
  }
  ctx.restore();

  // ৩. ফ্লোটিং ঢাকাইয়া ডায়ালগ টেক্সট
  for (const ft of state.floatingTexts) {
    const fy = rowToScreenY(ft.row, state.cameraRow) - ft.offsetY;
    const alpha = Math.max(0, ft.life / ft.maxLife);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = 'bold 14px "Hind Siliguri", sans-serif';
    ctx.textAlign = 'center';

    // টেক্সটের পেছনে কালো পিল ব্যাকগ্রাউন্ড
    const textWidth = ctx.measureText(ft.text).width;
    const boxX = Math.max(8, Math.min(CANVAS_WIDTH - textWidth - 24, ft.x - textWidth / 2 - 8));

    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.beginPath();
    ctx.roundRect(boxX, fy - 16, textWidth + 16, 24, 12);
    ctx.fill();

    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, boxX + (textWidth + 16) / 2, fy + 1);
    ctx.restore();
  }

  // ৪. নতুন এলাকা (যেমন: ফার্মগেট/সায়েন্সল্যাব) ব্যানার
  if (state.landmarkBanner && state.landmarkBanner.timer > 0) {
    const alpha = Math.min(1, state.landmarkBanner.timer / 450);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(6, 95, 70, 0.94)';
    ctx.beginPath();
    ctx.roundRect(CANVAS_WIDTH / 2 - 140, 14, 280, 34, 8);
    ctx.fill();

    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px "Hind Siliguri", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.landmarkBanner.text, CANVAS_WIDTH / 2, 36);
    ctx.restore();
  }

  // ৫. স্ক্রিনে কাদা-পানি ছিটার ওভারলে!
  if (state.mudTimer > 0 && state.mudBlobs.length > 0) {
    const fade = Math.min(1, state.mudTimer / (MUD_SPLATTER_DURATION * 0.55));
    ctx.save();
    for (const blob of state.mudBlobs) {
      ctx.fillStyle = `rgba(92, 54, 18, ${blob.opacity * fade})`;
      ctx.beginPath();
      ctx.arc(blob.x, blob.y, blob.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(66, 38, 12, ${blob.opacity * fade * 0.85})`;
      ctx.beginPath();
      ctx.arc(blob.x + blob.radius * 0.35, blob.y + blob.radius * 0.25, blob.radius * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}