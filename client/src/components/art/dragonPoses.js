import { buildBody, buildLimb } from './dragonGeometry';

// Every dragon faces right. Spines run from the head to the tail tip as [x, y, halfWidth].
// Parts are placed in the coordinates of `viewBox`; `far` parts are drawn behind the body.
const POSES = {
  fly: {
    viewBox: [560, 340],
    spine: [
      [424, 112, 14], [386, 122, 15], [348, 152, 20], [300, 180, 31], [244, 194, 28],
      [192, 210, 19], [142, 238, 13], [92, 232, 9], [58, 194, 6], [50, 152, 2],
    ],
    head: { x: 426, y: 110, angle: 4, jaw: 12 },
    wings: {
      far: { x: 316, y: 156, angle: 26, scale: 0.8 },
      near: { x: 288, y: 170, angle: -6, scale: 0.92 },
    },
    limbs: {
      far: [
        { points: [[326, 184, 11], [342, 222, 9], [372, 230, 7]], angle: 20 },
        { points: [[226, 206, 13], [206, 246, 10], [168, 256, 7]], angle: 165 },
      ],
      near: [
        { points: [[300, 180, 16], [312, 228, 12], [348, 246, 8]], angle: 25 },
        { points: [[246, 194, 22], [230, 250, 13], [188, 274, 8]], angle: 160 },
      ],
    },
  },
  rest: {
    viewBox: [480, 470],
    ground: { x: 236, y: 420 },
    spine: [
      [298, 122, 14], [268, 142, 15], [252, 180, 19], [254, 226, 28], [240, 282, 37],
      [202, 332, 40], [150, 366, 28], [118, 396, 17], [176, 412, 13], [262, 412, 11], [346, 400, 8], [404, 362, 2],
    ],
    spikesEnd: 0.6,
    head: { x: 300, y: 122, angle: 8, jaw: 4 },
    wings: {
      far: { x: 248, y: 218, angle: 30, scale: 0.86 },
      near: { x: 222, y: 234, angle: -10, scale: 1.02 },
    },
    limbs: {
      far: [{ points: [[262, 262, 12], [294, 322, 10], [298, 388, 9]], angle: 35 }],
      near: [
        { points: [[240, 262, 20], [266, 330, 13], [264, 396, 10]], angle: 35 },
        { points: [[176, 316, 12], [200, 346, 34], [212, 376, 26], [190, 402, 13], [216, 408, 10]], angle: 10 },
      ],
    },
  },
  celebrate: {
    viewBox: [560, 520],
    spine: [
      [338, 136, 14], [306, 156, 15], [286, 194, 20], [286, 246, 30], [272, 306, 34],
      [244, 360, 30], [240, 410, 18], [276, 446, 13], [336, 446, 10], [380, 412, 7], [376, 372, 2],
    ],
    head: { x: 338, y: 138, angle: -28, jaw: 20 },
    wings: {
      far: { x: 300, y: 226, angle: 26, scale: 1.12, mirrored: true },
      near: { x: 256, y: 232, angle: -22, scale: 1.18 },
    },
    limbs: {
      far: [
        { points: [[298, 238, 12], [342, 262, 9], [366, 236, 7]], angle: -50 },
        { points: [[260, 366, 16], [312, 372, 11], [334, 404, 8]], angle: 50 },
      ],
      near: [
        { points: [[272, 252, 17], [318, 296, 11], [354, 284, 8]], angle: -25 },
        { points: [[226, 344, 12], [238, 374, 28], [222, 424, 14], [198, 456, 9]], angle: 130 },
      ],
    },
  },
  peek: {
    viewBox: [330, 290],
    // The body ends here, hidden by whatever the dragon holds on to; only the claws reach over it.
    edge: 264,
    spine: [
      [180, 116, 14], [148, 134, 16], [128, 172, 22], [132, 222, 31], [126, 290, 38], [116, 350, 38],
    ],
    head: { x: 182, y: 116, angle: 6, jaw: 5 },
    limbs: {
      far: [],
      near: [
        { points: [[52, 262, 16], [52, 250, 16]], angle: 90 },
        { points: [[208, 262, 15], [208, 250, 15]], angle: 90 },
      ],
    },
  },
};

export const DRAGON_POSES = Object.fromEntries(
  Object.entries(POSES).map(([name, pose]) => [
    name,
    {
      ...pose,
      body: buildBody(pose.spine, pose.spikesEnd),
      limbs: { far: pose.limbs.far.map(buildLimb), near: pose.limbs.near.map(buildLimb) },
    },
  ])
);
