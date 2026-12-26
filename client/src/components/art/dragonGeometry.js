// Turns a dragon's spine into drawable paths, so that every pose shares the same anatomy.

const SAMPLES_PER_SEGMENT = 9;

const round = (value) => Math.round(value * 10) / 10;
const toPath = (points) => points.map(([x, y], index) => `${index ? 'L' : 'M'}${round(x)} ${round(y)}`).join('');

function catmullRom(p0, p1, p2, p3, t) {
  return p1.map(
    (value, axis) =>
      0.5 *
      (2 * value +
        (p2[axis] - p0[axis]) * t +
        (2 * p0[axis] - 5 * value + 4 * p2[axis] - p3[axis]) * t ** 2 +
        (3 * value - p0[axis] - 3 * p2[axis] + p3[axis]) * t ** 3)
  );
}

/** Points along the spine with their half-width and the unit normal that points to the dragon's back. */
function sampleSpine(spine) {
  const samples = [];
  for (let index = 0; index < spine.length - 1; index += 1) {
    const [p0, p1, p2, p3] = [-1, 0, 1, 2].map(
      (offset) => spine[Math.min(Math.max(index + offset, 0), spine.length - 1)]
    );
    for (let step = 0; step < SAMPLES_PER_SEGMENT; step += 1) {
      samples.push(catmullRom(p0, p1, p2, p3, step / SAMPLES_PER_SEGMENT));
    }
  }
  samples.push(spine.at(-1));

  return samples.map(([x, y, width], index) => {
    const [fromX, fromY] = samples[Math.max(index - 1, 0)];
    const [toX, toY] = samples[Math.min(index + 1, samples.length - 1)];
    const length = Math.hypot(toX - fromX, toY - fromY) || 1;
    return { x, y, width: Math.max(width, 0.5), nx: -(toY - fromY) / length, ny: (toX - fromX) / length };
  });
}

/** A point `side` half-widths from the spine: 1 is the back, -1 the belly. */
const across = ({ x, y, width, nx, ny }, side) => [x + nx * width * side, y + ny * width * side];

/**
 * `spine` is a list of [x, y, halfWidth] from the head to the tail tip.
 * `spikesEnd` is the share of the body that carries spikes, for tails that lie on the ground.
 */
export function buildBody(spine, spikesEnd = 1) {
  const samples = sampleSpine(spine);
  const back = samples.map((sample) => across(sample, 1));
  const belly = samples.map((sample) => across(sample, -1));
  const scuteEdge = samples.map((sample) => across(sample, -0.35));

  const scutes = [];
  const spikes = [];
  let sinceScute = 0;
  let sinceSpike = 0;
  samples.slice(0, -4).forEach((sample, index) => {
    if (index === 0) return;
    const distance = Math.hypot(sample.x - samples[index - 1].x, sample.y - samples[index - 1].y);
    sinceScute += distance;
    sinceSpike += distance;

    if (sinceScute > 5 + sample.width * 0.32 && sample.width > 5) {
      scutes.push(toPath([across(sample, -0.35), across(samples[index + 1], -1)]));
      sinceScute = 0;
    }
    const height = 7 + sample.width * 0.42;
    if (sinceSpike > height * 1.15 && index < samples.length * spikesEnd) {
      const end = samples[index + 3];
      const [tipX, tipY] = across(end, 1);
      spikes.push(
        `${toPath([across(sample, 0.8), [tipX + end.nx * height, tipY + end.ny * height], across(end, 0.8)])}Z`
      );
      sinceSpike = 0;
    }
  });

  const tip = samples.at(-1);
  return {
    outline: `${toPath([...back, ...belly.toReversed()])}Z`,
    belly: `${toPath([...scuteEdge, ...belly.toReversed()])}Z`,
    scutes: scutes.join(''),
    spikes: spikes.join(''),
    tail: { x: tip.x, y: tip.y, angle: round((Math.atan2(-tip.nx, tip.ny) * 180) / Math.PI) },
  };
}

/** `points` run from the shoulder or hip to the foot, as [x, y, halfWidth]; the toes fan out around `angle`. */
export function buildLimb({ points, angle }) {
  const samples = sampleSpine(points);
  const [x, y, width] = points.at(-1);
  const claws = [-48, 0, 48].map((spread) => {
    const direction = ((angle + spread) * Math.PI) / 180;
    const along = [Math.cos(direction), Math.sin(direction)];
    const at = (distance, side) => [
      x + along[0] * distance - along[1] * side,
      y + along[1] * distance + along[0] * side,
    ];
    const half = width * 0.45;
    return `${toPath([at(width * 0.8, -half), at(width + 13, 0), at(width * 0.8, half)])}Z`;
  });
  return {
    // Left open at the shoulder, so that the outline does not cut the limb off from the body.
    outline: toPath([
      ...samples.map((sample) => across(sample, 1)),
      ...samples.map((sample) => across(sample, -1)).toReversed(),
    ]),
    paw: { cx: x, cy: y, r: width * 1.25 },
    claws: claws.join(''),
  };
}
