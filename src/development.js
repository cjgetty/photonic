export function develop(exposure, sensitivity = 1, contrast = 1) {
  const brightness = Math.exp(-exposure * sensitivity);
  if (contrast === 1) return Math.round(255 * brightness);

  const adjusted = brightness < 0.5
    ? 0.5 * (2 * brightness) ** contrast
    : 1 - 0.5 * (2 * (1 - brightness)) ** contrast;
  return Math.round(255 * adjusted);
}
