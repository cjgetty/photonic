import { materialCoverage } from './materials.js';
import { incidentIntensityAt } from './light.js';
import { samplePass } from './motion.js';

export function exposureAt(x, y, materials, incidentIntensity, exposureTime) {
  let irradiance = incidentIntensity;

  for (const material of materials) {
    const coverage = materialCoverage(material, x, y);
    if (coverage === 1) irradiance *= material.transmission;
    else if (coverage === 2) irradiance *= material.transmission ** 2;
    else if (coverage > 0) {
      irradiance *= 1 - coverage * (1 - material.transmission);
    }
  }

  return irradiance * exposureTime;
}

export function sampledExposureAt(x, y, samples, exposureTime) {
  let exposure = 0;

  for (const sample of samples) {
    const intensity = incidentIntensityAt(x, y, sample.light);
    exposure += exposureAt(x, y, sample.materials, intensity, exposureTime);
  }

  return exposure;
}

export function renderExposure(buffer, width, pass, sampleStep = 1) {
  const samples = samplePass(pass);
  const height = buffer.length / width;

  if (sampleStep > 1) {
    for (let y = 0; y < height; y += sampleStep) {
      for (let x = 0; x < width; x += sampleStep) {
        const exposure = sampledExposureAt(x, y, samples, pass.time);
        for (let row = y; row < Math.min(y + sampleStep, height); row++) {
          buffer.fill(exposure, row * width + x, row * width + Math.min(x + sampleStep, width));
        }
      }
    }
    return;
  }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      buffer[y * width + x] = sampledExposureAt(x, y, samples, pass.time);
    }
  }
}

export function accumulateExposure(accumulated, passExposure) {
  for (let pixel = 0; pixel < accumulated.length; pixel++) {
    accumulated[pixel] += passExposure[pixel];
  }
}
