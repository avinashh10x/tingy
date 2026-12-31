/**
 * How different two versions of a picture look to a person, from 100 (identical) down.
 * 80: most people can't tell them apart side by side. 70: a difference is barely noticeable.
 *
 * A port of SSIMULACRA 2 by Jon Sneyers, Cloudinary (BSD 3-Clause).
 * https://github.com/cloudinary/ssimulacra2, licence in visual-score.LICENSE
 */

/** RGB, 8 bits per channel, no transparency. */
export interface Pixels {
  data: Uint8Array;
  width: number;
  height: number;
}

type Planes = [Float32Array, Float32Array, Float32Array];

interface Scale {
  width: number;
  height: number;
  xyb: Planes;
  /** Blurred values, and blurred squares. Left out where the formula has no use for them. */
  mean: (Float32Array | undefined)[];
  square: (Float32Array | undefined)[];
}

const SCALES = 6;
const MIN_SIDE = 8;
const C2 = 0.0009;
const BIAS = 0.0037930732552754493;
const CBRT_BIAS = Math.cbrt(BIAS);

// prettier-ignore
const WEIGHTS = [
  0, 0.0007376606707406586, 0, 0, 0.0007793481682867309, 0,
  0, 0.0004371155730107379, 0, 1.1041726426657346, 0.00066284834129271, 0.00015231632783718752,
  0, 0.0016406437456599754, 0, 1.8422455520539298, 11.441172603757666, 0,
  0.0007989109436015163, 0.000176816438078653, 0, 1.8787594979546387, 10.94906990605142, 0,
  0.0007289346991508072, 0.9677937080626833, 0, 0.00014003424285435884, 0.9981766977854967, 0.00031949755934435053,
  0.0004550992113792063, 0, 0, 0.0013648766163243398, 0, 0,
  0, 0, 0, 7.466890328078848, 0, 17.445833984131262,
  0.0006235601634041466, 0, 0, 6.683678146179332, 0.00037724407979611296, 1.027889937768264,
  225.20515300849274, 0, 0, 19.213238186143016, 0.0011401524586618361, 0.001237755635509985,
  176.39317598450694, 0, 0, 24.43300999870476, 0.28520802612117757, 0.0004485436923833408,
  0, 0, 0, 34.77906344483772, 44.835625328877896, 0,
  0, 0, 0, 0, 0, 0,
  0, 0.0008680556573291698, 0, 0, 0, 0,
  0, 0.0005313191874358747, 0, 0.00016533814161379112, 0, 0,
  0, 0, 0, 0.0004179171803251336, 0.0017290828234722833, 0,
  0.0020827005846636437, 0, 0, 8.826982764996862, 23.19243343998926, 0,
  95.1080498811086, 0.9863978034400682, 0.9834382792465353, 0.0012286405048278493, 171.2667255897307, 0.9807858872435379,
  0, 0, 0, 0.0005130064588990679, 0, 0.00010854057858411537,
];

/** Parts of the formula with next to no weight. Leaving them out changes the score by under 0.01. */
const matters = (c: number, scale: number, maps: number[]) =>
  maps.some((n) => WEIGHTS[(c * SCALES + scale) * 6 + n] > 0.01);
const NEEDED = Array.from({ length: SCALES }, (_, scale) =>
  [0, 1, 2].map((c) => ({ structure: matters(c, scale, [0, 3]), edges: matters(c, scale, [1, 2, 4, 5]) })),
);

const LINEAR = Float32Array.from({ length: 256 }, (_, i) => {
  const v = i / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
});

const RADIUS = 5;
const KERNEL = (() => {
  const k = Array.from({ length: RADIUS + 1 }, (_, i) => Math.exp(-(i * i) / (2 * 1.5 * 1.5)));
  const sum = k[0] + 2 * k.slice(1).reduce((a, b) => a + b, 0);
  return k.map((v) => v / sum);
})();

/** Gaussian blur, sigma 1.5. Rows mirror at the sides, columns fade to zero, as in the original. */
function blur(input: Float32Array, width: number, height: number): Float32Array {
  const [k0, k1, k2, k3, k4, k5] = KERNEL;
  const wide = new Float32Array(input.length);
  const line = new Float32Array(width + 2 * RADIUS);
  for (let y = 0; y < height; y++) {
    const row = y * width;
    line.set(input.subarray(row, row + width), RADIUS);
    for (let i = 0; i < RADIUS; i++) {
      line[RADIUS - 1 - i] = input[row + Math.min(i, width - 1)];
      line[RADIUS + width + i] = input[row + Math.max(width - 1 - i, 0)];
    }
    for (let x = 0; x < width; x++) {
      const c = x + RADIUS;
      wide[row + x] =
        k0 * line[c] + k1 * (line[c - 1] + line[c + 1]) + k2 * (line[c - 2] + line[c + 2]) +
        k3 * (line[c - 3] + line[c + 3]) + k4 * (line[c - 4] + line[c + 4]) + k5 * (line[c - 5] + line[c + 5]);
    }
  }
  const out = new Float32Array(input.length);
  for (let y = 0; y < height; y++) {
    const row = y * width;
    if (y >= RADIUS && y < height - RADIUS) {
      const [w1, w2, w3, w4, w5] = [width, 2 * width, 3 * width, 4 * width, 5 * width];
      for (let i = row; i < row + width; i++) {
        out[i] =
          k0 * wide[i] + k1 * (wide[i - w1] + wide[i + w1]) + k2 * (wide[i - w2] + wide[i + w2]) +
          k3 * (wide[i - w3] + wide[i + w3]) + k4 * (wide[i - w4] + wide[i + w4]) + k5 * (wide[i - w5] + wide[i + w5]);
      }
      continue;
    }
    for (let i = Math.max(-RADIUS, -y); i <= RADIUS && y + i < height; i++) {
      const k = KERNEL[Math.abs(i)];
      const from = (y + i) * width;
      for (let x = 0; x < width; x++) out[row + x] += k * wide[from + x];
    }
  }
  return out;
}

function multiply(a: Float32Array, b: Float32Array) {
  const out = new Float32Array(a.length);
  for (let i = 0; i < a.length; i++) out[i] = a[i] * b[i];
  return out;
}

function toLinear({ data, width, height }: Pixels): Planes {
  const size = width * height;
  const planes: Planes = [new Float32Array(size), new Float32Array(size), new Float32Array(size)];
  for (let i = 0, p = 0; i < size; i++, p += 3) {
    planes[0][i] = LINEAR[data[p]];
    planes[1][i] = LINEAR[data[p + 1]];
    planes[2][i] = LINEAR[data[p + 2]];
  }
  return planes;
}

/** The XYB colour space, shifted so every value lies between 0 and 1. */
function toXyb([r, g, b]: Planes): Planes {
  const size = r.length;
  const [x, y, z]: Planes = [new Float32Array(size), new Float32Array(size), new Float32Array(size)];
  for (let i = 0; i < size; i++) {
    const l = Math.cbrt(0.3 * r[i] + 0.622 * g[i] + 0.078 * b[i] + BIAS) - CBRT_BIAS;
    const m = Math.cbrt(0.23 * r[i] + 0.692 * g[i] + 0.078 * b[i] + BIAS) - CBRT_BIAS;
    const s =
      Math.cbrt(0.24342268924547819 * r[i] + 0.20476744424496821 * g[i] + 0.5518098665095536 * b[i] + BIAS) - CBRT_BIAS;
    const luma = 0.5 * (l + m);
    x[i] = 0.5 * (l - m) * 14 + 0.42;
    y[i] = luma + 0.01;
    z[i] = s - luma + 0.55;
  }
  return [x, y, z];
}

function halve(plane: Float32Array, width: number, height: number) {
  const w = (width + 1) >> 1;
  const h = (height + 1) >> 1;
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const top = 2 * y * width;
    const bottom = Math.min(2 * y + 1, height - 1) * width;
    for (let x = 0; x < w; x++) {
      const left = 2 * x;
      const right = Math.min(left + 1, width - 1);
      out[y * w + x] = 0.25 * (plane[top + left] + plane[top + right] + plane[bottom + left] + plane[bottom + right]);
    }
  }
  return out;
}

function analyse(pixels: Pixels): Scale[] {
  const scales: Scale[] = [];
  let { width, height } = pixels;
  let linear = toLinear(pixels);
  while (scales.length < SCALES && width >= MIN_SIDE && height >= MIN_SIDE) {
    if (scales.length > 0) {
      linear = linear.map((p) => halve(p, width, height)) as Planes;
      width = (width + 1) >> 1;
      height = (height + 1) >> 1;
    }
    const xyb = toXyb(linear);
    const needed = NEEDED[scales.length];
    scales.push({
      width,
      height,
      xyb,
      mean: xyb.map((p, c) => (needed[c].structure || needed[c].edges ? blur(p, width, height) : undefined)),
      square: xyb.map((p, c) => (needed[c].structure ? blur(multiply(p, p), width, height) : undefined)),
    });
  }
  return scales;
}

/** Mean and 4-norm of three error maps: structure, new edges, lost edges. */
function compare(a: Scale, b: Scale, c: number): number[] {
  const { width, height } = a;
  const size = width * height;
  const [p1, p2, m1, m2, s11, s22] = [a.xyb[c], b.xyb[c], a.mean[c], b.mean[c], a.square[c], b.square[c]];
  if (!m1 || !m2) return [0, 0, 0, 0, 0, 0];
  let ssim = 0, ssim4 = 0, ringing = 0, ringing4 = 0, blurring = 0, blurring4 = 0;
  if (s11 && s22) {
    const s12 = blur(multiply(p1, p2), width, height);
    for (let i = 0; i < size; i++) {
      const u = m1[i];
      const v = m2[i];
      const gap = u - v;
      const structure = (2 * (s12[i] - u * v) + C2) / (s11[i] - u * u + (s22[i] - v * v) + C2);
      const d = Math.max(0, 1 - (1 - gap * gap) * structure);
      const d2 = d * d;
      ssim += d;
      ssim4 += d2 * d2;
    }
  }
  for (let i = 0; i < size; i++) {
    const edge = (1 + Math.abs(p2[i] - m2[i])) / (1 + Math.abs(p1[i] - m1[i])) - 1;
    const e2 = edge * edge;
    if (edge > 0) {
      ringing += edge;
      ringing4 += e2 * e2;
    } else {
      blurring -= edge;
      blurring4 += e2 * e2;
    }
  }
  const norm4 = (sum: number) => Math.sqrt(Math.sqrt(sum / size));
  return [ssim / size, ringing / size, blurring / size, norm4(ssim4), norm4(ringing4), norm4(blurring4)];
}

/** Prepares the original once, then scores as many versions of it as needed. */
export function createScorer(original: Pixels): (version: Pixels) => number {
  const reference = analyse(original);
  return (version) => {
    if (version.width !== original.width || version.height !== original.height) {
      throw new Error("Only pictures with the same dimensions can be compared.");
    }
    const scales = analyse(version);
    let error = 0;
    for (let c = 0; c < 3; c++) {
      reference.forEach((scale, s) => {
        compare(scale, scales[s], c).forEach((value, n) => {
          error += WEIGHTS[(c * SCALES + s) * 6 + n] * value;
        });
      });
    }
    error *= 0.9562382616834844;
    error = 2.326765642916932 * error - 0.020884521182843837 * error ** 2 + 6.248496625763138e-5 * error ** 3;
    return error > 0 ? 100 - 10 * error ** 0.6276336467831387 : 100;
  };
}
