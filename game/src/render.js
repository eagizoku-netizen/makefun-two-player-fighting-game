// Canvas renderer for Ember Clash: sunset forge stage, two stylised fighters
// drawn from code (no image assets), HUD with health bars, round pips, timer
// and meter, plus title / pause / round-end / match-end screens.

import { FIELD, PALETTE, FONT } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;

  function drawStage(t) {
    // Sunset sky.
    const sky = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(0.55, PALETTE.skyMid);
    sky.addColorStop(1, PALETTE.skyLow);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, FIELD.width, FIELD.groundY + 2);
    // Sun.
    ctx.fillStyle = PALETTE.sun;
    ctx.beginPath();
    ctx.arc(640, 430, 86, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,210,122,0.25)';
    ctx.beginPath();
    ctx.arc(640, 430, 120, 0, Math.PI * 2);
    ctx.fill();
    // Mountains.
    ctx.fillStyle = PALETTE.mountainFar;
    ctx.beginPath();
    ctx.moveTo(0, 520);
    ctx.lineTo(180, 380); ctx.lineTo(360, 520); ctx.lineTo(520, 400);
    ctx.lineTo(700, 520); ctx.lineTo(900, 370); ctx.lineTo(1080, 520);
    ctx.lineTo(1280, 430); ctx.lineTo(1280, 620); ctx.lineTo(0, 620);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = PALETTE.mountainNear;
    ctx.beginPath();
    ctx.moveTo(0, 560);
    ctx.lineTo(240, 460); ctx.lineTo(470, 560); ctx.lineTo(700, 470);
    ctx.lineTo(940, 560); ctx.lineTo(1150, 480); ctx.lineTo(1280, 560);
    ctx.lineTo(1280, 620); ctx.lineTo(0, 620);
    ctx.closePath(); ctx.fill();
    // Forge pillars.
    for (const px of [70, 1210]) {
      ctx.fillStyle = PALETTE.pillar;
      ctx.fillRect(px - 34, 210, 68, 410);
      ctx.fillStyle = PALETTE.pillarTrim;
      ctx.fillRect(px - 40, 200, 80, 14);
      ctx.fillRect(px - 40, 300, 80, 8);
      // Torch flame (flickers with time).
      const flick = Math.sin(t * 9 + px) * 4;
      ctx.fillStyle = PALETTE.torch;
      ctx.beginPath();
      ctx.ellipse(px, 178 + flick, 12, 20 + flick, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,154,61,0.25)';
      ctx.beginPath();
      ctx.ellipse(px, 178, 26, 38, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Floor.
    ctx.fillStyle = PALETTE.floor;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    ctx.fillStyle = PALETTE.floorLine;
    for (let x = 0; x < FIELD.width; x += 160) ctx.fillRect(x, FIELD.groundY, 2, 100);
    ctx.fillStyle = 'rgba(255,154,61,0.18)';
    ctx.fillRect(0, FIELD.groundY, FIELD.width, 3);
  }

  function drawFighter(f, t) {
    const d = f.def;
    const groundY = FIELD.groundY - f.y;
    const dir = f.facing;
    const hitFlash = f.state === 'hit' && (f.stateT % 4 < 2);
    ctx.save();
    ctx.translate(f.x, groundY);
    ctx.scale(1.12, 1.12); // fighters read bigger on screen; hitboxes are unchanged
    if (f.state === 'ko') ctx.rotate(dir * 1.35);
    if (f.state === 'win') ctx.translate(0, Math.sin(t * 4) * -6);
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 52 - Math.min(30, f.y * 0.04), 10, 0, 0, Math.PI * 2);
    ctx.fill();
    const body = hitFlash ? '#ffffff' : d.color;
    const dark = hitFlash ? '#dddddd' : d.dark;
    const skin = hitFlash ? '#ffffff' : d.skin;
    const legSwing = f.state === 'walk' ? Math.sin(f.walkPhase) * 14 : 0;
    const crouch = f.state === 'block' || f.state === 'blockstun' ? 12 : 0;
    const airTilt = !f.onGround ? dir * 0.12 : 0;
    ctx.rotate(airTilt);
    ctx.translate(0, crouch);
    // Legs.
    ctx.fillStyle = dark;
    ctx.fillRect(-22 + legSwing * 0.4, -52, 18, 52);
    ctx.fillRect(4 - legSwing * 0.4, -52, 18, 52);
    // Torso.
    ctx.fillStyle = body;
    rr(ctx, -26, -108, 52, 60, 10);
    ctx.fill();
    ctx.fillStyle = d.accent;
    ctx.fillRect(-26, -62, 52, 6);
    // Back arm.
    ctx.fillStyle = skin;
    ctx.fillRect(-dir * 30 - 6, -100, 12, 40);
    // Head.
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(dir * 4, -128, 20, 0, Math.PI * 2);
    ctx.fill();
    // Hair / silhouette.
    ctx.fillStyle = hitFlash ? '#ffffff' : d.hair;
    if (d.hairStyle === 'spiky') {
      ctx.beginPath();
      ctx.moveTo(-18, -136); ctx.lineTo(-26, -168); ctx.lineTo(-8, -150);
      ctx.lineTo(0, -172); ctx.lineTo(10, -150); ctx.lineTo(24, -164);
      ctx.lineTo(20, -138); ctx.lineTo(10, -146); ctx.lineTo(-8, -146);
      ctx.closePath(); ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(dir * 2, -138, 20, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(-dir * 22 - 8, -140, 16, 52);
    }
    // Headband tails (P1) / scarf (P2).
    ctx.fillStyle = d.accent;
    if (d.scarf) {
      const wave = Math.sin(t * 6) * 6;
      ctx.beginPath();
      ctx.moveTo(-dir * 14, -118);
      ctx.lineTo(-dir * 66, -104 + wave);
      ctx.lineTo(-dir * 60, -92 + wave);
      ctx.lineTo(-dir * 12, -108);
      ctx.closePath(); ctx.fill();
    } else {
      const wave = Math.sin(t * 8) * 5;
      ctx.fillRect(-dir * 16 - 4, -142, -dir * 34, 6);
      ctx.beginPath();
      ctx.moveTo(-dir * 48, -142);
      ctx.lineTo(-dir * 66, -128 + wave);
      ctx.lineTo(-dir * 48, -134);
      ctx.closePath(); ctx.fill();
    }
    // Front arm / attack pose.
    const atk = f.state === 'attack' ? f.move : null;
    ctx.fillStyle = skin;
    if (atk === 'light') {
      ctx.fillRect(dir * 22, -104, 52, 12);
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.arc(dir * 78, -98, 10, 0, Math.PI * 2); ctx.fill();
    } else if (atk === 'heavy') {
      const ext = Math.min(1, f.stateT / 11);
      ctx.fillRect(dir * 20, -70, 60 + ext * 34, 14);
      ctx.fillStyle = dark;
      ctx.beginPath(); ctx.arc(dir * (86 + ext * 34), -63, 12, 0, Math.PI * 2); ctx.fill();
    } else if (atk === 'special' || atk === 'slash') {
      const ext = Math.min(1, f.stateT / 13);
      ctx.fillRect(dir * 22, -116, 50 + ext * 70, 10);
      ctx.strokeStyle = d.accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(dir * (80 + ext * 60), -110, 26, -1.2, 1.2);
      ctx.stroke();
    } else if (atk === 'throw') {
      ctx.fillRect(dir * 22, -100, 46, 12);
      ctx.fillRect(dir * 22, -84, 46, 12);
    } else if (f.state === 'block' || f.state === 'blockstun') {
      ctx.fillRect(dir * 20, -108, 12, 46);
      ctx.fillStyle = 'rgba(191,233,255,0.5)';
      ctx.fillRect(dir * 30, -118, 6, 62);
    } else {
      // Guard-ready fist, bobbing slightly.
      const bob = Math.sin(t * 3 + (dir > 0 ? 0 : 2)) * 3;
      ctx.fillRect(dir * 22, -102 + bob, 30, 12);
    }
    // Aura when the meter is full.
    if (f.meter >= 100) {
      ctx.strokeStyle = 'rgba(255,224,102,0.8)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -80, 96 + Math.sin(t * 5) * 4, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawProjectiles(projectiles) {
    for (const pr of projectiles) {
      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.fillStyle = pr.color;
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = pr.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-26, 0); ctx.lineTo(-48, 0);
      ctx.moveTo(-18, -10); ctx.lineTo(-34, -18);
      ctx.moveTo(-18, 10); ctx.lineTo(-34, 18);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawParticles(particles) {
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      if (p.text) {
        ctx.fillStyle = p.color;
        ctx.font = `800 26px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.fillText(p.text, p.x, p.y);
      } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }
    }
    ctx.globalAlpha = 1;
  }

  function bar(x, y, w, h, frac, color, flip) {
    ctx.fillStyle = PALETTE.hpBack;
    rr(ctx, x, y, w, h, 6); ctx.fill();
    const fw = Math.max(0, w * frac);
    ctx.fillStyle = frac < 0.25 ? '#ff3b30' : color;
    if (flip) { rr(ctx, x + w - fw, y, fw, h, 6); ctx.fill(); }
    else { rr(ctx, x, y, fw, h, 6); ctx.fill(); }
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    rr(ctx, x, y, w, h, 6); ctx.stroke();
  }

  function drawHUD(state) {
    const [a, b] = state.fighters;
    ctx.fillStyle = 'rgba(23,18,33,0.72)';
    rr(ctx, 24, 18, 1232, 92, 12); ctx.fill();
    // Names.
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 26px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(`${a.def.name} — ${a.def.title}`, 44, 48);
    ctx.textAlign = 'right';
    ctx.fillText(`${b.def.title} — ${b.def.name}`, 1236, 48);
    // Health bars.
    bar(44, 58, 480, 22, a.hp / 100, '#ff5a3c', false);
    bar(756, 58, 480, 22, b.hp / 100, '#3fa9ff', true);
    // Round pips.
    for (let i = 0; i < 2; i++) {
      ctx.fillStyle = i < a.roundsWon ? '#ffd27a' : 'rgba(255,255,255,0.25)';
      ctx.beginPath(); ctx.arc(56 + i * 26, 96, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = i < b.roundsWon ? '#ffd27a' : 'rgba(255,255,255,0.25)';
      ctx.beginPath(); ctx.arc(1224 - i * 26, 96, 8, 0, Math.PI * 2); ctx.fill();
    }
    // Timer.
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 40px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(String(Math.ceil(state.timer)), 640, 76);
    ctx.font = `400 13px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(`ROUND ${state.round}`, 640, 98);
    // Meter bars.
    ctx.textAlign = 'left';
    ctx.font = `700 13px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('METER', 44, 128);
    bar(44, 134, 220, 10, a.meter / 100, a.meter >= 100 ? PALETTE.meterFull : PALETTE.meter, false);
    ctx.textAlign = 'right';
    ctx.fillText('METER', 1236, 128);
    bar(1016, 134, 220, 10, b.meter / 100, b.meter >= 100 ? PALETTE.meterFull : PALETTE.meter, true);
    // Move name flash while attacking.
    for (const f of state.fighters) {
      if (f.state === 'attack' && f.move) {
        ctx.font = `700 15px ${FONT}`;
        ctx.fillStyle = f.def.accent;
        ctx.textAlign = f.facing === 1 ? 'left' : 'right';
        ctx.fillText(f.def.projectileName && f.move === 'special' ? f.def.projectileName : f.move.toUpperCase(),
          f.x + (f.facing === 1 ? 70 : -70), FIELD.groundY - f.y - 180);
      }
    }
  }

  function banner(text, sub, big) {
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(0, 250, FIELD.width, 150);
    ctx.fillStyle = big ? PALETTE.ko : PALETTE.text;
    ctx.font = `800 ${big ? 96 : 64}px ${FONT}`;
    ctx.fillText(text, 640, 330);
    if (sub) {
      ctx.fillStyle = PALETTE.text;
      ctx.font = `400 24px ${FONT}`;
      ctx.fillText(sub, 640, 372);
    }
  }

  function button(x, y, w, h, label, sub) {
    ctx.fillStyle = '#ff5a3c';
    rr(ctx, x, y, w, h, 12); ctx.fill();
    ctx.strokeStyle = '#ffd27a';
    ctx.lineWidth = 3;
    rr(ctx, x, y, w, h, 12); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 26px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2, y + 36);
    if (sub) {
      ctx.font = `400 15px ${FONT}`;
      ctx.fillText(sub, x + w / 2, y + 60);
    }
    return { x, y, w, h };
  }

  function drawTitle(state, cpu) {
    ctx.fillStyle = 'rgba(10,6,18,0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.sun;
    ctx.font = `800 92px ${FONT}`;
    ctx.fillText('EMBER CLASH', 640, 190);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `400 26px ${FONT}`;
    ctx.fillText('A two-player fighting game — first to 2 rounds', 640, 238);
    // Fighter cards.
    for (let i = 0; i < 2; i++) {
      const d = state.fighters[i].def;
      const cx = i === 0 ? 420 : 860;
      ctx.fillStyle = 'rgba(23,18,33,0.85)';
      rr(ctx, cx - 170, 280, 340, 150, 14); ctx.fill();
      ctx.strokeStyle = d.color;
      ctx.lineWidth = 3;
      rr(ctx, cx - 170, 280, 340, 150, 14); ctx.stroke();
      ctx.fillStyle = d.color;
      ctx.font = `800 40px ${FONT}`;
      ctx.fillText(d.name, cx, 340);
      ctx.fillStyle = PALETTE.text;
      ctx.font = `400 20px ${FONT}`;
      ctx.fillText(d.title, cx, 372);
      ctx.fillStyle = PALETTE.muted;
      ctx.font = `400 16px ${FONT}`;
      ctx.fillText(i === 0 ? 'P1 — A/D move · W jump · S guard' : 'P2 — Arrows move · ↓ guard', cx, 402);
      ctx.fillText(i === 0 ? 'F light · G heavy · H special' : ', light · . heavy · / special', cx, 424);
    }
    const b1 = button(340, 470, 260, 76, '2 PLAYERS', 'Enter / click');
    const b2 = button(680, 470, 260, 76, cpu ? 'VS CPU: ON' : 'VS CPU: OFF', 'C to toggle');
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `400 16px ${FONT}`;
    ctx.fillText('P pauses · M mutes · Light+Heavy up close = throw · Full meter powers the special', 640, 590);
    ctx.fillText('Best played with a friend on one keyboard.', 640, 616);
    return { b1, b2 };
  }

  function drawOver(state) {
    ctx.fillStyle = 'rgba(10,6,18,0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    const w = state.winner;
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.sun;
    ctx.font = `800 84px ${FONT}`;
    ctx.fillText(w ? `${w.def.name} WINS!` : 'DRAW', 640, 280);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `400 26px ${FONT}`;
    ctx.fillText(w ? `${w.def.title} takes the match ${w.roundsWon}–${state.fighters[1 - state.fighters.indexOf(w)].roundsWon}` : 'Nobody takes the match', 640, 330);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `400 18px ${FONT}`;
    ctx.fillText('Rematch with Enter, Space, or a click.', 640, 366);
    return button(490, 410, 300, 76, 'REMATCH', 'Enter / click');
  }

  function draw(state, screen, cpu) {
    const t = state.time;
    ctx.save();
    if (state.shake > 0.5) {
      ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    }
    drawStage(t);
    drawParticles(state.particles);
    drawProjectiles(state.projectiles);
    for (const f of state.fighters) drawFighter(f, t);
    ctx.restore();
    let buttons = null;
    if (screen === SCREEN_TITLE) {
      buttons = drawTitle(state, cpu);
    } else {
      drawHUD(state);
      if (state.phase === 'intro' && screen === SCREEN_PLAY) banner(state.banner, state.bannerSub, false);
      else if (state.phase === 'fight' && state.banner === 'FIGHT!' && state.phaseT < 40) banner('FIGHT!', '', false);
      else if (state.phase === 'roundEnd') banner(state.banner, state.bannerSub, state.banner === 'K.O.');
      if (screen === SCREEN_PAUSED) {
        ctx.fillStyle = 'rgba(10,6,18,0.6)';
        ctx.fillRect(0, 0, FIELD.width, FIELD.height);
        banner('PAUSED', 'P or Esc to resume', false);
      }
      if (screen === SCREEN_OVER) buttons = drawOver(state);
    }
    return buttons;
  }

  return { draw };
}
