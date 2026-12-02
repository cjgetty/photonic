import { develop } from './development.js';
import { sampledExposureAt } from './exposure.js';
import { sampleLight } from './light.js';
import { writePrintPixel } from './rendering.js';

export async function exportPng(paper, passes, sensitivity, contrast, stock) {
  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = paper.width * scale;
  canvas.height = paper.height * scale;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('PNG export requires a Canvas 2D context.');

  const image = context.createImageData(canvas.width, canvas.height);
  const prepared = passes.map((pass) => ({
    time: pass.time,
    samples: sampleLight(pass.light, pass.materials),
  }));
  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      let exposure = 0;
      for (const pass of prepared) {
        exposure += sampledExposureAt(x / scale, y / scale, pass.samples, pass.time);
      }
      writePrintPixel(image.data, y * image.width + x, develop(exposure, sensitivity, contrast), x / scale, y / scale, stock);
    }

    // Let the browser handle input and paint status between batches of rows.
    if (y % 16 === 15) await new Promise((resolve) => setTimeout(resolve, 0));
  }

  context.putImageData(image, 0, 0);
  const png = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!png) throw new Error('The browser could not encode the PNG.');

  const url = URL.createObjectURL(png);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'photonic-print.png';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
