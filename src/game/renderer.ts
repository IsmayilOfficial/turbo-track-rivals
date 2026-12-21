import { W, H, ROAD_X, ROAD_W, CAR_W, CAR_H, PLAYER_Y, TRACKS, DIFFICULTIES, CAR_COLORS, score, type State, type TrackId, type CarColorId, type CarDesign } from './racer';

const palettes = new WeakMap<HTMLCanvasElement, Record<string, string>>();
function paint(c: CanvasRenderingContext2D, name: string) {
  let p = palettes.get(c.canvas);
  if (!p) { p = {}; palettes.set(c.canvas, p); }
  return p[name] ?? (p[name] = getComputedStyle(c.canvas).getPropertyValue(`--paint-${name}`).trim());
}

export function drawCar(c: CanvasRenderingContext2D, x: number, y: number, color: string, design: CarDesign = 'classic', player = false) {
  c.save();
  c.shadowColor = paint(c, 'shadow'); c.shadowBlur = 8; c.shadowOffsetY = 5;
  c.fillStyle = paint(c, 'rubber');
  for (const [dx, dy] of [[-3, 12], [CAR_W - 3, 12], [-3, CAR_H - 26], [CAR_W - 3, CAR_H - 26]] as const) {
    c.beginPath(); c.roundRect(x + dx, y + dy, 6, 15, 2); c.fill();
  }
  c.fillStyle = color; c.beginPath(); c.roundRect(x, y, CAR_W, CAR_H, [12, 12, 7, 7]); c.fill();
  c.shadowBlur = 0; c.shadowOffsetY = 0;
  const metal = c.createLinearGradient(x, 0, x + CAR_W, 0);
  metal.addColorStop(0, paint(c, 'shade')); metal.addColorStop(.24, paint(c, 'shine')); metal.addColorStop(.48, paint(c, 'clear')); metal.addColorStop(.8, paint(c, 'shade')); metal.addColorStop(1, paint(c, 'shine'));
  c.fillStyle = metal; c.fill();
  if (design === 'stripe') {
    c.fillStyle = paint(c, 'white'); c.fillRect(x + 17, y + 2, 4, CAR_H - 4); c.fillRect(x + 23, y + 2, 4, CAR_H - 4);
  }
  if (design === 'flame') {
    c.fillStyle = paint(c, 'red'); c.beginPath(); c.moveTo(x + 6, y + 3); c.lineTo(x + 12, y + 26); c.lineTo(x + 20, y + 14); c.lineTo(x + 23, y + 30); c.lineTo(x + 32, y + 15); c.lineTo(x + 38, y + 3); c.fill();
  }
  const glass = c.createLinearGradient(x, y, x + CAR_W, y + 60);
  glass.addColorStop(0, paint(c, 'glass-light')); glass.addColorStop(1, paint(c, 'glass'));
  c.fillStyle = glass;
  c.beginPath(); c.roundRect(x + 6, y + (player ? 22 : 42), CAR_W - 12, 15, [5, 5, 2, 2]); c.fill();
  c.beginPath(); c.roundRect(x + 8, y + (player ? 52 : 13), CAR_W - 16, 10, 3); c.fill();
  c.strokeStyle = paint(c, 'shine'); c.lineWidth = 1;
  c.strokeRect(x + 8, y + 39, CAR_W - 16, 9);
  c.fillStyle = paint(c, 'white'); c.fillRect(x + 4, y + (player ? 5 : 67), 9, 3); c.fillRect(x + 31, y + (player ? 5 : 67), 9, 3);
  c.fillStyle = paint(c, 'red'); c.fillRect(x + 4, y + (player ? 69 : 4), 8, 3); c.fillRect(x + 32, y + (player ? 69 : 4), 8, 3);
  c.fillStyle = paint(c, 'rubber'); c.fillRect(x + 5, y + 73, CAR_W - 10, 2);
  c.restore();
}

export function drawScene(c: CanvasRenderingContext2D, s: State, trackId: TrackId, carColor: CarColorId, carDesign: CarDesign) {
  const track = TRACKS[trackId];
  c.fillStyle = track.ground; c.fillRect(0, 0, W, H);
  for (let y = -80 + s.scroll; y < H; y += 80) {
    c.fillStyle = track.groundDetail;
    if (trackId === 'city') {
      c.fillRect(2, y, 30, 64); c.fillRect(W - 34, y + 20, 32, 50);
      c.fillStyle = track.lane;
      for (let j = 0; j < 4; j++) { c.fillRect(8, y + 8 + j * 13, 4, 3); c.fillRect(W - 25, y + 28 + j * 9, 5, 3); }
    } else {
      c.beginPath(); c.ellipse(19, y + 30, 16, 24, .4, 0, Math.PI * 2); c.ellipse(W - 18, y + 60, 18, 26, -.3, 0, Math.PI * 2); c.fill();
      c.fillStyle = paint(c, 'tree'); c.beginPath(); c.moveTo(22, y + 4); c.lineTo(10, y + 32); c.lineTo(34, y + 32); c.fill();
      if (trackId === 'snow') { c.fillStyle = track.lane; c.beginPath(); c.moveTo(22, y + 4); c.lineTo(16, y + 18); c.lineTo(28, y + 18); c.fill(); }
    }
  }
  c.fillStyle = track.road; c.fillRect(ROAD_X, 0, ROAD_W, H);
  // Deterministic fine aggregate follows the moving road, without altering game rules.
  c.fillStyle = paint(c, 'aggregate');
  for (let i = 0; i < 900; i++) c.fillRect(ROAD_X + (i * 137 % ROAD_W), ((i * 79 + s.scroll) % (H + 80)) - 40, 1, 1);
  c.fillStyle = paint(c, 'shade'); c.fillRect(ROAD_X, 0, 5, H); c.fillRect(ROAD_X + ROAD_W - 5, 0, 5, H);
  for (let y = -80 + s.scroll, n = 0; y < H; y += 20, n++) {
    c.fillStyle = n % 2 ? paint(c, 'white') : paint(c, 'red');
    c.fillRect(ROAD_X - 7, y, 7, 20); c.fillRect(ROAD_X + ROAD_W, y, 7, 20);
    c.fillStyle = paint(c, 'rail'); c.fillRect(ROAD_X - 14, y, 3, 18); c.fillRect(ROAD_X + ROAD_W + 11, y, 3, 18);
  }
  c.fillStyle = paint(c, 'white'); c.fillRect(ROAD_X + 9, 0, 2, H); c.fillRect(ROAD_X + ROAD_W - 11, 0, 2, H);
  c.globalAlpha = .65;
  for (let i = 1; i < s.lanes; i++) for (let y = -80 + s.scroll; y < H; y += 80) c.fillRect(ROAD_X + (ROAD_W / s.lanes) * i - 1, y, 2, 35);
  c.globalAlpha = 1;
  for (const e of s.enemies) {
    if (e.kind !== 'cone') { drawCar(c, e.x, e.y, e.color); continue; }
    const cx = e.x + CAR_W / 2, by = e.y + CAR_H - 10;
    c.fillStyle = paint(c, 'rubber'); c.beginPath(); c.roundRect(cx - 22, by - 2, 44, 8, 2); c.fill();
    c.fillStyle = paint(c, 'cone'); c.beginPath(); c.moveTo(cx, by - 46); c.lineTo(cx - 17, by); c.lineTo(cx + 17, by); c.fill();
    c.fillStyle = paint(c, 'white'); c.beginPath(); c.moveTo(cx - 7, by - 27); c.lineTo(cx + 7, by - 27); c.lineTo(cx + 10, by - 20); c.lineTo(cx - 10, by - 20); c.fill();
  }
  drawCar(c, s.x, PLAYER_Y, CAR_COLORS[carColor].value, carDesign, true);
  c.fillStyle = paint(c, 'hud'); c.fillRect(0, 0, W, 46); c.fillRect(0, H - 26, W, 26);
  c.fillStyle = paint(c, 'white'); c.font = '600 16px monospace'; c.fillText(`${String(score(s)).padStart(5, '0')}`, 16, 30); c.fillText(`${Math.round(s.speed / 3)} km/h`, W - 110, 30);
  c.font = '500 10px sans-serif'; c.fillText(`${(s.layout?.name ?? track.name).toUpperCase()} / ${DIFFICULTIES[s.difficulty].label.toUpperCase()}`, 14, H - 9);
}
