export function writeGray(data, pixel, gray) {
  const index = pixel * 4;
  data[index] = gray;
  data[index + 1] = gray;
  data[index + 2] = gray;
  data[index + 3] = 255;
}
function noise(x, y) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296 - 0.5;
}

export function writePrintPixel(data, pixel, gray, x, y, stock) {
  if (stock !== 'fiber') return writeGray(data, pixel, gray);
  const tone = gray / 255;
  const grain = noise(Math.floor(x * 2), Math.floor(y * 2));
  const tooth = noise(Math.floor(x / 3), Math.floor(y));
  const variation = grain * (5 + 20 * tone * (1 - tone)) + tooth * 4;
  const base = 15 + 229 * tone + variation;
  const index = pixel * 4;
  data[index] = base + 3 * tone;
  data[index + 1] = base;
  data[index + 2] = base - 10 * tone;
  data[index + 3] = 255;
}
