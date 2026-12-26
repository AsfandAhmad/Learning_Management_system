const GRID_SIZE = 56;
const GRID_SPEED = 0.006;
const COLUMN_WIDTH = 1280;
const FEATHER = 48;
const FADE_STEP = 4;
const FULL_TURN = Math.PI * 2;

const random = (min, max) => min + Math.random() * (max - min);

const isSmallDevice = () => window.innerWidth < 768 || (navigator.hardwareConcurrency ?? 4) <= 4;

/** A soft disc drawn once and then stamped, which is far cheaper than a gradient per frame. */
function createDisc(radius, color) {
  const disc = document.createElement('canvas');
  disc.width = radius * 2;
  disc.height = radius * 2;
  const context = disc.getContext('2d');
  const gradient = context.createRadialGradient(radius, radius, 0, radius, radius, radius);
  gradient.addColorStop(0, color);
  // The same colour at zero alpha: fading to `transparent` passes through grey.
  gradient.addColorStop(1, `${color}00`);
  context.fillStyle = gradient;
  context.fillRect(0, 0, radius * 2, radius * 2);
  return disc;
}

/** Positions are fractions of the window, so nothing has to be rebuilt when it is resized. */
const createDrifters = (count, speed) =>
  Array.from({ length: count }, () => ({
    x: Math.random(),
    y: Math.random(),
    dx: random(-speed, speed),
    dy: random(-speed, speed),
    phase: random(0, FULL_TURN),
  }));

const wrap = (value) => (value < -0.1 ? 1.1 : value > 1.1 ? -0.1 : value);

/** Where the page prints text straight on the background, or null if it says there is no such text. */
function findTextColumn(width) {
  const page = document.querySelector('[data-page]');
  if (!page || page.querySelector('[data-backdrop="open"]')) return null;
  const { bottom } = page.getBoundingClientRect();
  const left = Math.max(0, (width - COLUMN_WIDTH) / 2);
  return { left, right: width - left, bottom };
}

export function createScene(canvas) {
  const context = canvas.getContext('2d');
  const styles = getComputedStyle(document.documentElement);
  const neon = styles.getPropertyValue('--neon').trim();
  const accent = styles.getPropertyValue('--accent').trim();
  const isSmall = isSmallDevice();
  const particles = createDrifters(isSmall ? 14 : 44, 0.000012);
  const orbs = createDrifters(isSmall ? 2 : 4, 0.000008);
  const orbDisc = createDisc(160, neon);
  // Half the pixels each way is a quarter of the work, and soft lines suit the glow.
  const scale = isSmall ? 0.5 : 1;
  let elapsed = 0;
  let isBlank = true;

  const resize = () => {
    canvas.width = window.innerWidth * scale;
    canvas.height = window.innerHeight * scale;
    context.scale(scale, scale);
  };

  const move = (items, ms) => {
    for (const item of items) {
      item.x = wrap(item.x + item.dx * ms);
      item.y = wrap(item.y + item.dy * ms);
    }
  };

  const drawGrid = (width, height) => {
    const offset = (elapsed * GRID_SPEED) % GRID_SIZE;
    context.beginPath();
    for (let x = offset - GRID_SIZE; x < width; x += GRID_SIZE) {
      context.moveTo(x, 0);
      context.lineTo(x, height);
    }
    for (let y = offset - GRID_SIZE; y < height; y += GRID_SIZE) {
      context.moveTo(0, y);
      context.lineTo(width, y);
    }
    context.globalAlpha = 0.14;
    context.strokeStyle = neon;
    context.stroke();
  };

  const drawParticles = (width, height) => {
    particles.forEach(({ x, y, phase }, index) => {
      context.globalAlpha = 0.45 + 0.35 * Math.sin(elapsed / 900 + phase);
      context.fillStyle = index % 5 === 0 ? accent : neon;
      context.beginPath();
      context.arc(x * width, y * height, 1.2 + (index % 3) * 0.6, 0, FULL_TURN);
      context.fill();
    });
  };

  const drawOrbs = (width, height) => {
    context.globalAlpha = 0.22;
    for (const { x, y } of orbs) context.drawImage(orbDisc, x * width - 160, y * height - 160);
  };

  /** Erases everything above `bottom` in the text column, fading over its sides and its lower edge. */
  const clearTextColumn = (width, { left, right, bottom }) => {
    const start = Math.max(0, left - FEATHER);
    const end = Math.min(width, right + FEATHER);
    const fade = context.createLinearGradient(start, 0, end, 0);
    const edge = (left - start) / (end - start);
    fade.addColorStop(0, edge > 0 ? 'transparent' : 'black');
    fade.addColorStop(edge, 'black');
    fade.addColorStop(1 - edge, 'black');
    fade.addColorStop(1, edge > 0 ? 'transparent' : 'black');
    context.globalAlpha = 1;
    context.globalCompositeOperation = 'destination-out';
    context.fillStyle = fade;
    context.fillRect(start, 0, end - start, bottom);
    for (let y = 0; y < FEATHER; y += FADE_STEP) {
      context.globalAlpha = 1 - y / FEATHER;
      context.fillRect(start, bottom + y, end - start, FADE_STEP);
    }
    context.globalCompositeOperation = 'source-over';
  };

  resize();

  return {
    resize,
    draw(ms) {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const column = findTextColumn(width);
      const isCovered = column?.left === 0 && column.bottom >= height;
      if (isCovered && isBlank) return;

      context.clearRect(0, 0, width, height);
      isBlank = isCovered;
      // On a phone the text column usually fills the screen, and then there is nothing to draw.
      if (isCovered) return;

      elapsed += ms;
      move(particles, ms);
      move(orbs, ms);
      drawOrbs(width, height);
      drawGrid(width, height);
      drawParticles(width, height);
      if (column) clearTextColumn(width, column);
    },
  };
}
