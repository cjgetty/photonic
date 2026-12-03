import { materialGeometry } from './materials.js';

export function incidentIntensityAt(x, y, light) {
  if (light.mode === 'even') return light.intensity;

  const dx = x - light.x;
  const dy = y - light.y;
  const heightSquared = light.height ** 2;

  // Normalize inverse-square falloff to the intensity directly below the light.
  return light.intensity * heightSquared / (heightSquared + dx * dx + dy * dy);
}

export function projectMaterials(materials, light) {
  if (light.mode === 'even') return materials;

  return materials.map((material) => {
    const elevation = material.elevation ?? 0;
    if (material.kind === 'screen' && material.edgeLift > 0) {
      const g = materialGeometry(material);
      const dx = light.x - g.centerX;
      const dy = light.y - g.centerY;
      const curlSource = {
        u: 0.5 + (dx * g.cos + dy * g.sin) / material.width,
        v: 0.5 + (-dx * g.sin + dy * g.cos) / material.height,
        height: light.height,
      };
      return { ...material, curlSource };
    }
    if (elevation === 0) return material;

    const magnification = light.height / (light.height - elevation);
    return {
      ...material,
      x: light.x + (material.x - light.x) * magnification,
      y: light.y + (material.y - light.y) * magnification,
      width: material.width * magnification,
      height: material.height * magnification,
    };
  });
}

export function sampleLight(light, materials) {
  const sources = [light];

  if (light.mode === 'point' && light.radius > 0) {
    if (light.quality === 'fine') {
      sources.length = 0;
      const pairs = 16;
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));

      // Spread opposite pairs across equal-area bands to keep the source centered.
      for (let pair = 0; pair < pairs; pair++) {
        const distance = light.radius * Math.sqrt((pair + 0.5) / pairs);
        const angle = pair * goldenAngle;
        const dx = Math.cos(angle) * distance;
        const dy = Math.sin(angle) * distance;
        sources.push(
          { ...light, x: light.x + dx, y: light.y + dy },
          { ...light, x: light.x - dx, y: light.y - dy },
        );
      }
    } else {
      // Preserve the original center and ring pattern for existing studies.
      const distance = light.radius * 0.75;
      for (let index = 0; index < 8; index++) {
        const angle = index * Math.PI / 4;
        sources.push({
          ...light,
          x: light.x + Math.cos(angle) * distance,
          y: light.y + Math.sin(angle) * distance,
        });
      }
    }
  }

  return sources.map((source) => ({
    light: { ...source, intensity: source.intensity / sources.length },
    materials: projectMaterials(materials, source).map((material) => ({
      ...material,
      geometry: materialGeometry(material),
    })),
  }));
}
