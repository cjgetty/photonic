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

  return localX >= -halfWidth && localX < halfWidth &&
    localY >= -halfHeight && localY < halfHeight;
}

export function constrainPosition(material, x, y, paperWidth, paperHeight) {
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
