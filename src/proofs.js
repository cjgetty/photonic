import { develop } from './development.js';
import { sampledExposureAt } from './exposure.js';
import { samplePass } from './motion.js';
import { writePrintPixel } from './rendering.js';
import { scatterMaterials } from './tray.js';

export function makeProofs(previous, pass, inputs, width, height) {
  let seed = Number(inputs.seed) >>> 0;
  return Array.from({ length: 6 }, (_, i) => {
    const proofSeed = seed;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    if (previous[i]?.pinned) return previous[i];
    const materials = pass.materials.map(piece => ({ ...piece }));
    scatterMaterials(materials, proofSeed, width, height, inputs.region, Number(inputs.spread));
    return { width, height, pass: { ...pass, materials }, inputs: { ...inputs, seed: String(proofSeed) }, pinned: false };
  });
}

export function showProofs(container, proofs, choose) {
  container.replaceChildren();
  for (const [index, proof] of proofs.entries()) {
    const card = document.createElement('div');
    const select = document.createElement('button');
    const canvas = document.createElement('canvas');
    canvas.width = 144;
    const width = proof.width ?? 768;
    const height = proof.height ?? 512;
    canvas.height = Math.round(canvas.width * height / width);
    const ctx = canvas.getContext('2d');
    const image = ctx.createImageData(canvas.width, canvas.height);
    const samples = samplePass(proof.pass);
    for (let y = 0; y < canvas.height; y++) {
      for (let x = 0; x < canvas.width; x++) {
        const px = x * width / canvas.width;
        const py = y * height / canvas.height;
        const gray = develop(sampledExposureAt(px, py, samples, proof.pass.time));
        writePrintPixel(image.data, y * canvas.width + x, gray, px, py, proof.inputs.stock);
      }
    }
    ctx.putImageData(image, 0, 0);
    select.append(canvas, `Use proof ${index + 1}`);
    select.onclick = () => choose(proof);
    const pin = document.createElement('button');
    pin.textContent = 'Pin';
    pin.setAttribute('aria-label', `Pin proof ${index + 1}`);
    pin.setAttribute('aria-pressed', String(proof.pinned));
    pin.onclick = () => {
      proof.pinned = !proof.pinned;
      pin.setAttribute('aria-pressed', String(proof.pinned));
    };
    card.append(select, pin);
    container.append(card);
  }
}
