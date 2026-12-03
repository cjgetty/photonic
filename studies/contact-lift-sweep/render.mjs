import { readFileSync, writeFileSync } from 'node:fs';
import { deflateSync, crc32 } from 'node:zlib';
import { samplePass } from '../../src/motion.js';
import { sampledExposureAt } from '../../src/exposure.js';
import { develop } from '../../src/development.js';
import { writePrintPixel } from '../../src/rendering.js';

const file = name => new URL(name, import.meta.url);
const recipe = JSON.parse(readFileSync(file('recipe.json'), 'utf8'));
const width = recipe.width * recipe.exportScale;
const height = recipe.height * recipe.exportScale;

// Encode the RGBA scanlines as a PNG using Node's built-in compression.
function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, checksum]);
}

for (const { name, elevation, swing } of recipe.prints) {
  const samples = samplePass({
    light: recipe.light, motionSamples: recipe.motionSamples,
    materials: [recipe.screen, { ...recipe.loop, elevation, swing }],
  });
  const stride = width * 4 + 1;
  const scanlines = Buffer.alloc(stride * height);
  for (let row = 0; row < height; row++) {
    const y = row / recipe.exportScale;
    const rgba = new Uint8ClampedArray(scanlines.buffer, scanlines.byteOffset + row * stride + 1, width * 4);
    for (let col = 0; col < width; col++) {
      const x = col / recipe.exportScale;
      const dose = sampledExposureAt(x, y, samples, recipe.time);
      writePrintPixel(rgba, col, develop(dose, recipe.sensitivity, recipe.contrast), x, y, recipe.stock);
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 6;
  writeFileSync(file(name + '.png'), Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', header),
    chunk('IDAT', deflateSync(scanlines)), chunk('IEND', Buffer.alloc(0)),
  ]));
}
