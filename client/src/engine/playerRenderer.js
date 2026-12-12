import { LANE_HEIGHT, PLAYABLE_WIDTH, TILE_SIZE } from './laneGenerator';
import { MUD_SPLATTER_DURATION } from './gamePhysics';
import { rowToScreenY } from './streetRenderer';

const CHARACTER_STYLES = {
  student: {
    bag: '#1e3a8a',
    shirt: '#0ea5e9',
    accent: '#bae6fd',
  },
  office: {
    bag: '#334155',
    shirt: '#f8fafc',
    accent: '#dc2626', // লাল টাই
  },
  mama: {
    bag: '#dc2626', // লাল গামছা
    shirt: '#16a34a', // সবুজ পাঞ্জাবি
    accent: '#facc15',
  },
};

export function drawPlayerAndEffects(ctx, state, time, viewWidth, viewHeight) {
  const playLeft = Math.floor((viewWidth - PLAYABLE_WIDTH) / 2);

  // স্টার্ট স্ক্রিনে ক্লিক করলে সুন্দর রিপল রিং
  for (const rp of state.clickRipples || []) {
    const progress = 1 - rp.life / rp.maxLife;
    ctx.save();
    ctx.strokeStyle = `rgba(253, 224, 71, ${(1 - progress) * 0.85})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(rp.x, rp.y, 10 + progress * 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (!state.demoMode) {
    const { player } = state;
    const px = playLeft + (player.visualCol + 0.5) * TILE_SIZE;
    const py = rowToScreenY(player.visualRow, state.cameraRow, viewHeight) + LANE_HEIGHT / 2;
    const isHandActive = state.handRaiseTimer > 0;
    const style = CHARACTER_STYLES[state.character] || CHARACTER_STYLES.student;

    if (isHandActive && player.alive) {
      const pulse = (Math.sin(time * 0.022) + 1) * 0.5;
      const radius = 64 + pulse * 20;

      const grad = ctx.createRadialGradient(px, py, 10, px, py, radius);
      grad.addColorStop(0, 'rgba(250, 204, 21, 0.45)');
      grad.addColorStop(0.7, 'rgba(250, 204, 21, 0.14)');
      grad.addColorStop(1, 'rgba(250, 204, 21, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(253, 224, 71, 0.9)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(px, py, 46 + pulse * 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.save();
    ctx.translate(px, py);

    const hopProgress = player.hopTimer > 0 ? Math.sin((player.hopTimer / 140) * Math.PI) : 0;
    const liftY = player.alive ? -hopProgress * 9 : 0;
    const scale = player.alive ? 1 + hopProgress * 0.12 : 0.8;

    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(0, 14, 14 - hopProgress * 3, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, liftY);
    ctx.scale(scale, scale);

    if (!player.alive && player.deathType === 'manhole') {
      ctx.font = 'bold 22px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🕳️😵', 0, 7);
    } else {
      // ব্যাগ / গামছা
      ctx.fillStyle = style.bag;
      ctx.beginPath();
      ctx.roundRect(-12, -3, 24, 15, 5);
      ctx.fill();

      // শার্ট / পাঞ্জাবি
      ctx.fillStyle = isHandActive ? '#facc15' : style.shirt;
      ctx.beginPath();
      ctx.roundRect(-14, -10, 28, 17, 7);
      ctx.fill();

      // টাই / কলার অ্যাকসেন্ট
      ctx.fillStyle = style.accent;
      ctx.fillRect(-2.5, -8, 5, 8);

      // মাথা ও চুল
      ctx.fillStyle = '#fed7aa';
      ctx.beginPath();
      ctx.arc(0, -6, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(0, -8.5, 9, Math.PI, Math.PI * 2);
      ctx.fill();

      if (isHandActive && player.alive) {
        ctx.font = '26px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('✋', 20, -16);
      }

      if (!player.alive) {
        ctx.font = '24px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('💥', 0, 6);
      }
    }
    ctx.restore();
  }

  for (const ft of state.floatingTexts) {
    const fx = playLeft + (ft.col + 0.5) * TILE_SIZE;
    const fy = rowToScreenY(ft.row, state.cameraRow, viewHeight) - ft.offsetY;
    const alpha = Math.max(0, ft.life / ft.maxLife);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = 'bold 14px "Hind Siliguri", sans-serif';
    ctx.textAlign = 'center';

    const textWidth = ctx.measureText(ft.text).width;
    const boxX = Math.max(12, Math.min(viewWidth - textWidth - 28, fx - textWidth / 2 - 10));

    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.beginPath();
    ctx.roundRect(boxX, fy - 17, textWidth + 20, 26, 13);
    ctx.fill();

    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, boxX + (textWidth + 20) / 2, fy + 1);
    ctx.restore();
  }

  if (!state.demoMode && state.landmarkBanner && state.landmarkBanner.timer > 0) {
    const alpha = Math.min(1, state.landmarkBanner.timer / 450);
    ctx.save();
    ctx.globalAlpha = alpha;
    const bannerW = Math.min(340, viewWidth - 32);
    ctx.fillStyle = 'rgba(4, 108, 78, 0.95)';
    ctx.beginPath();
    ctx.roundRect(viewWidth / 2 - bannerW / 2, 74, bannerW, 34, 17);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13.5px "Hind Siliguri", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.landmarkBanner.text, viewWidth / 2, 96);
    ctx.restore();
  }

  if (!state.demoMode && state.mudTimer > 0 && state.mudBlobs.length > 0) {
    const fade = Math.min(1, state.mudTimer / (MUD_SPLATTER_DURATION * 0.55));
    ctx.save();
    for (const blob of state.mudBlobs) {
      const bx = blob.nx * viewWidth;
      const by = blob.ny * viewHeight;

      ctx.fillStyle = `rgba(92, 54, 18, ${blob.opacity * fade})`;
      ctx.beginPath();
      ctx.arc(bx, by, blob.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(66, 38, 12, ${blob.opacity * fade * 0.85})`;
      ctx.beginPath();
      ctx.arc(bx + blob.radius * 0.35, by + blob.radius * 0.25, blob.radius * 0.52, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}