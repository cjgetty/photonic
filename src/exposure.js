import { containsPoint } from './materials.js';
import { incidentIntensityAt, sampleLight } from './light.js';

export function exposureAt(x, y, materials, incidentIntensity, exposureTime) {
  let irradiance = incidentIntensity;

  for (const material of materials) {
    if (containsPoint(material, x, y)) {
      irradiance *= material.transmission;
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

export function renderExposure(buffer, width, pass) {
  const samples = sampleLight(pass.light, pass.materials);
  const height = buffer.length / width;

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
