export function materialGeometry(material) {
  const angle = (material.rotation ?? 0) * Math.PI / 180;
  return {
    halfWidth: material.width / 2,
    halfHeight: material.height / 2,
    centerX: material.x + material.width / 2,
    centerY: material.y + material.height / 2,
    cos: Math.cos(angle),
    sin: Math.sin(angle),
  };
}

export function containsPoint(material, x, y) {
  const { centerX, centerY, halfWidth, halfHeight, cos, sin } =
    material.geometry ?? materialGeometry(material);
  const dx = x - centerX;
  const dy = y - centerY;
  const localX = dx * cos + dy * sin;
  const localY = -dx * sin + dy * cos;

  if (localX < -halfWidth || localX >= halfWidth || localY < -halfHeight || localY >= halfHeight) return false;
  const u = localX / halfWidth;
  const v = localY / halfHeight;
  if (material.kind === 'loop') {
    const r = u * u + v * v;
    return r < 1 && r > 0.78 && !(u > 0.6 && v > 0 && v < 0.25);
  }
  if (material.kind === 'screen') {
    const row = (v + 1) * 7;
    const col = (u + 1) * 12 + (Math.floor(row) % 2) / 2;
    const hx = col % 1 - 0.5;
    const hy = row % 1 - 0.5;
    return hx * hx + hy * hy > 0.05;
  }
  return true;
}

export function constrainPosition(material, x, y, paperWidth, paperHeight) {
  if (material.kind) {
    return {
      x: Math.max(-material.width / 2, Math.min(paperWidth - material.width / 2, x)),
      y: Math.max(-material.height / 2, Math.min(paperHeight - material.height / 2, y)),
    };
  }
  const angle = (material.rotation ?? 0) * Math.PI / 180;
  const cos = Math.abs(Math.cos(angle));
  const sin = Math.abs(Math.sin(angle));
  const insetX = (material.width * cos + material.height * sin - material.width) / 2;
  const insetY = (material.width * sin + material.height * cos - material.height) / 2;

  return {
    x: Math.max(insetX, Math.min(paperWidth - material.width - insetX, x)),
    y: Math.max(insetY, Math.min(paperHeight - material.height - insetY, y)),
  };
}
