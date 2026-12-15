// Rainy-night convenience store scene, drawn procedurally on canvas.
// One scene function renders both panels; the right panel flips 7 details.
export const W = 560, H = 420;

// The 7 differences: centre + radius in panel coordinates (560x420).
export const DIFFERENCES = [
  { id: 'umbrellas', x: 62,  y: 300, r: 34, label: 'Umbrella stand: 3 umbrellas vs 2' },
  { id: 'onigiri',   x: 250, y: 168, r: 36, label: 'Onigiri shelf: 5 vs 4' },
  { id: 'lantern',   x: 96,  y: 92,  r: 30, label: 'Lantern: round vs square' },
  { id: 'cat',       x: 468, y: 292, r: 34, label: 'Cat faces left vs right' },
  { id: 'puddle',    x: 280, y: 378, r: 42, label: 'Puddle reflection: whole vs a clear gap' },
  { id: 'poster',    x: 392, y: 150, r: 34, label: 'Poster cup handle: right vs left' },
  { id: 'box',       x: 512, y: 356, r: 32, label: 'Cardboard box vs gone' },
];

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function rain(c, seed) {
  c.strokeStyle = 'rgba(180,210,255,0.35)';
  c.lineWidth = 1.4;
  for (let i = 0; i < 90; i++) {
    const x = ((i * 67 + seed * 31) % W);
    const y = ((i * 43 + seed * 17) % 330);
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - 4, y + 14); c.stroke();
  }
}

function lantern(c, variant) {
  c.strokeStyle = '#2b2118'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(96, 58); c.lineTo(96, 72); c.stroke();
  c.fillStyle = '#ffb347';
  c.strokeStyle = '#8a4b12'; c.lineWidth = 2.5;
  if (variant === 'right') { rr(c, 76, 72, 40, 40, 4); c.fill(); c.stroke(); }
  else { c.beginPath(); c.arc(96, 92, 21, 0, Math.PI * 2); c.fill(); c.stroke(); }
  c.fillStyle = '#7a2d12';
  c.font = 'bold 17px sans-serif'; c.textAlign = 'center';
  c.fillText('24', 96, 99);
}

function onigiri(c, x, y) {
  c.fillStyle = '#fff8ec'; c.strokeStyle = '#c9b896'; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(x, y - 13); c.lineTo(x + 13, y + 10); c.lineTo(x - 13, y + 10); c.closePath();
  c.fill(); c.stroke();
  c.fillStyle = '#23402e'; c.fillRect(x - 5, y + 1, 10, 9);
}

function shelf(c, variant) {
  c.fillStyle = '#ffe9bd'; rr(c, 168, 118, 176, 118, 6); c.fill();
  c.strokeStyle = '#a97c3f'; c.lineWidth = 3; rr(c, 168, 118, 176, 118, 6); c.stroke();
  for (const y of [182, 222]) { c.fillStyle = '#c98f4e'; c.fillRect(174, y, 164, 6); }
  // Top shelf: onigiri row (difference 2: middle one missing on the right)
  for (let i = 0; i < 5; i++) {
    if (variant === 'right' && i === 2) continue;
    onigiri(c, 196 + i * 32, 168);
  }
  // Middle shelf: drink cans, identical in both panels
  const cans = ['#e4572e', '#2e86ab', '#f2c14e', '#7fb069', '#9b5de5', '#e4572e'];
  cans.forEach((col, i) => {
    c.fillStyle = col; rr(c, 186 + i * 26, 196, 18, 26, 3); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.75)'; c.fillRect(189 + i * 26, 202, 12, 5);
  });
  // Bottom shelf: bread loaves
  for (let i = 0; i < 4; i++) {
    c.fillStyle = '#e0a458'; c.beginPath();
    c.ellipse(202 + i * 40, 232, 17, 9, 0, 0, Math.PI * 2); c.fill();
  }
}

function poster(c, variant) {
  c.fillStyle = '#fff3d6'; rr(c, 360, 112, 64, 78, 5); c.fill();
  c.strokeStyle = '#b3543f'; c.lineWidth = 3; rr(c, 360, 112, 64, 78, 5); c.stroke();
  c.fillStyle = '#b3543f'; c.font = 'bold 13px sans-serif'; c.textAlign = 'center';
  c.fillText('HOT', 392, 130);
  // Cup; handle flips side (difference 6)
  c.fillStyle = '#ffffff'; c.strokeStyle = '#5b4636'; c.lineWidth = 2.5;
  rr(c, 378, 140, 28, 24, 3); c.fill(); c.stroke();
  c.beginPath();
  if (variant === 'right') c.arc(371, 152, 8, Math.PI * 0.5, Math.PI * 1.5);
  else c.arc(413, 152, 8, -Math.PI * 0.5, Math.PI * 0.5);
  c.stroke();
  c.strokeStyle = '#c98f4e';
  c.beginPath(); c.moveTo(386, 134); c.quadraticCurveTo(382, 128, 386, 122); c.stroke();
  c.beginPath(); c.moveTo(398, 134); c.quadraticCurveTo(394, 128, 398, 122); c.stroke();
}

function umbrella(c, x, col) {
  c.strokeStyle = col; c.lineWidth = 4;
  c.beginPath(); c.moveTo(x, 268); c.lineTo(x + 6, 322); c.stroke();
  c.fillStyle = col;
  c.beginPath(); c.moveTo(x - 4, 292); c.quadraticCurveTo(x + 4, 258, x + 12, 292); c.closePath(); c.fill();
}

function cat(c, variant) {
  const dir = variant === 'right' ? 1 : -1;
  const x = 468, y = 300;
  c.fillStyle = '#f4a259';
  c.beginPath(); c.ellipse(x, y, 26, 18, 0, 0, Math.PI * 2); c.fill(); // body
  c.beginPath(); c.arc(x + dir * 22, y - 18, 15, 0, Math.PI * 2); c.fill(); // head
  for (const s of [-1, 1]) { // ears
    c.beginPath();
    c.moveTo(x + dir * 22 + s * 11, y - 28);
    c.lineTo(x + dir * 22 + s * 14, y - 42);
    c.lineTo(x + dir * 22 + s * 3, y - 32);
    c.closePath(); c.fill();
  }
  c.strokeStyle = '#f4a259'; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - dir * 24, y + 8);
  c.quadraticCurveTo(x - dir * 40, y - 6, x - dir * 34, y - 24); c.stroke(); // tail
  c.fillStyle = '#333';
  c.beginPath(); c.arc(x + dir * 27, y - 20, 2.4, 0, Math.PI * 2); c.fill(); // eye
  c.strokeStyle = '#c96f2e'; c.lineWidth = 3;
  for (const dx of [-12, 0, 12]) { c.beginPath(); c.moveTo(x + dx, y - 15); c.lineTo(x + dx, y + 2); c.stroke(); }
}

export function drawScene(c, variant) {
  // Night sky and street
  const sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#16233f'); sky.addColorStop(0.72, '#24365c'); sky.addColorStop(1, '#1a2438');
  c.fillStyle = sky; c.fillRect(0, 0, W, H);
  c.fillStyle = '#f7e8b0'; c.beginPath(); c.arc(516, 44, 17, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#16233f'; c.beginPath(); c.arc(526, 38, 14, 0, Math.PI * 2); c.fill();

  // Shop building
  c.fillStyle = '#3d4a66'; c.fillRect(28, 58, 504, 272);
  c.fillStyle = '#2c3750'; c.fillRect(28, 58, 504, 16);
  // Sign board
  c.fillStyle = '#ffcf5c'; rr(c, 150, 66, 260, 40, 8); c.fill();
  c.strokeStyle = '#b3543f'; c.lineWidth = 3; rr(c, 150, 66, 260, 40, 8); c.stroke();
  c.fillStyle = '#7a2d12'; c.font = 'bold 26px sans-serif'; c.textAlign = 'center';
  c.fillText('MOON MART', 280, 95);
  // Awning stripes
  for (let i = 0; i < 12; i++) {
    c.fillStyle = i % 2 ? '#e4572e' : '#fff3d6';
    c.beginPath();
    c.moveTo(36 + i * 41, 112); c.lineTo(77 + i * 41, 112);
    c.lineTo(70 + i * 41, 130); c.lineTo(43 + i * 41, 130);
    c.closePath(); c.fill();
  }
  // Warm window
  const win = c.createLinearGradient(0, 110, 0, 330);
  win.addColorStop(0, '#ffdf9e'); win.addColorStop(1, '#f7b95c');
  c.fillStyle = win; c.fillRect(150, 110, 300, 220);
  c.strokeStyle = '#6b4a2a'; c.lineWidth = 5; c.strokeRect(150, 110, 300, 220);
  c.beginPath(); c.moveTo(300, 110); c.lineTo(300, 330); c.stroke();

  lantern(c, variant);
  shelf(c, variant);
  poster(c, variant);

  // Counter and till inside the window, right side
  c.fillStyle = '#8a5a33'; c.fillRect(352, 252, 92, 14);
  c.fillStyle = '#5b4636'; rr(c, 388, 224, 34, 28, 4); c.fill();
  c.fillStyle = '#b8f0c8'; c.fillRect(394, 230, 22, 10);

  // Door on the left
  c.fillStyle = '#9fd8e8'; rr(c, 52, 140, 72, 190, 5); c.fill();
  c.strokeStyle = '#6b4a2a'; c.lineWidth = 4; rr(c, 52, 140, 72, 190, 5); c.stroke();
  c.fillStyle = '#5b4636'; c.beginPath(); c.arc(112, 238, 5, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#2e6b7a'; c.font = 'bold 14px sans-serif';
  c.fillText('OPEN', 88, 170);

  // Street lamp, right
  c.strokeStyle = '#20293d'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(512, 330); c.lineTo(512, 150); c.stroke();
  c.fillStyle = 'rgba(255,214,120,0.28)';
  c.beginPath(); c.arc(512, 140, 34, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#ffd678'; c.beginPath(); c.arc(512, 140, 13, 0, Math.PI * 2); c.fill();

  // Wet pavement
  c.fillStyle = '#232f47'; c.fillRect(0, 330, W, 90);
  c.strokeStyle = 'rgba(160,190,230,0.25)'; c.lineWidth = 2;
  for (const y of [352, 388]) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  // Window light spilling out
  c.fillStyle = 'rgba(255,190,90,0.20)';
  c.beginPath(); c.moveTo(160, 330); c.lineTo(440, 330); c.lineTo(478, 392); c.lineTo(122, 392); c.closePath(); c.fill();

  // Umbrella stand by the door (difference 1: middle umbrella gone on the right)
  c.fillStyle = '#4a5a78'; rr(c, 34, 312, 58, 26, 4); c.fill();
  umbrella(c, 42, '#e4572e');
  if (variant !== 'right') umbrella(c, 60, '#2e86ab');
  umbrella(c, 78, '#7fb069');

  cat(c, variant);

  // Cardboard box under the lamp (difference 7: gone on the right)
  if (variant !== 'right') {
    c.fillStyle = '#c98f4e'; rr(c, 486, 332, 52, 44, 3); c.fill();
    c.strokeStyle = '#8a5a33'; c.lineWidth = 2.5; rr(c, 486, 332, 52, 44, 3); c.stroke();
    c.beginPath(); c.moveTo(486, 348); c.lineTo(538, 348); c.stroke();
    c.beginPath(); c.moveTo(512, 332); c.lineTo(512, 348); c.stroke();
  } else {
    c.strokeStyle = 'rgba(170,200,240,0.5)'; c.lineWidth = 2;
    c.beginPath(); c.ellipse(512, 368, 26, 6, 0, 0, Math.PI * 2); c.stroke();
  }

  // Puddle with the sign reflected (difference 5: a clear gap on the right)
  c.fillStyle = 'rgba(110,160,220,0.35)';
  c.beginPath(); c.ellipse(280, 380, 96, 20, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(180,215,255,0.6)'; c.lineWidth = 2;
  c.beginPath(); c.ellipse(280, 380, 96, 20, 0, 0, Math.PI * 2); c.stroke();
  c.fillStyle = 'rgba(255,207,92,0.85)';
  if (variant === 'right') {
    // Two reflection segments with an obvious empty gap between them.
    rr(c, 206, 371, 52, 13, 6); c.fill();
    rr(c, 302, 371, 52, 13, 6); c.fill();
  } else {
    rr(c, 206, 371, 148, 13, 6); c.fill();
  }
  c.fillStyle = 'rgba(122,45,18,0.8)';
  c.font = 'bold 10px sans-serif';
  if (variant === 'right') { c.fillText('MO', 232, 381); c.fillText('RT', 328, 381); }
  else c.fillText('MOON MART', 280, 381);

  rain(c, variant === 'right' ? 2 : 1);
}
