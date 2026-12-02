import { constrainPosition, containsPoint } from './materials.js';

export function enableMaterialEditing(paper, materials, outline, controls, render) {
  let drag = null;
  let selected = null;
  const scale = controls.querySelector('#material-scale');
  const rotation = controls.querySelector('#material-rotation');
  const transmission = controls.querySelector('#material-transmission');
  const elevation = controls.querySelector('#material-elevation');
  const scaleReadout = controls.querySelector('#scale-readout');
  const rotationReadout = controls.querySelector('#rotation-readout');
  const transmissionReadout = controls.querySelector('#transmission-readout');
  const elevationReadout = controls.querySelector('#elevation-readout');
  const legend = controls.querySelector('legend');

  function paperPoint(event) {
    const bounds = paper.getBoundingClientRect();
    return {
      x: (event.clientX - bounds.left) * paper.width / bounds.width,
      y: (event.clientY - bounds.top) * paper.height / bounds.height,
    };
  }

  function showSelection(material) {
    outline.hidden = !material;
    if (!material) return;

    outline.style.left = `${100 * material.x / paper.width}%`;
    outline.style.top = `${100 * material.y / paper.height}%`;
    outline.style.width = `${100 * material.width / paper.width}%`;
    outline.style.height = `${100 * material.height / paper.height}%`;
    outline.style.transform = `rotate(${material.rotation ?? 0}deg)`;
  }

  function syncControls() {
    controls.disabled = !selected || !!drag;
    legend.textContent = selected ? `Material ${materials.indexOf(selected) + 1}` : 'Selected material';
    scale.value = selected?.scale ?? 100;
    rotation.value = selected?.rotation ?? 0;
    scaleReadout.value = `${scale.value}%`;
    rotationReadout.value = `${rotation.value}°`;
    transmission.value = selected ? Math.round(selected.transmission * 100) : 100;
    transmissionReadout.value = selected ? `${transmission.value}%` : '—';
    elevation.value = selected?.elevation ?? 0;
    elevationReadout.value = selected ? `${elevation.value} units` : '—';
  }

  function moveMaterial(material, x, y) {
    const position = constrainPosition(material, x, y, paper.width, paper.height);
    if (material.x === position.x && material.y === position.y) return;

    Object.assign(material, position);
    showSelection(material);
    render();
  }

  const directions = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
  };

  paper.addEventListener('keydown', (event) => {
    if (controls.hidden || drag || event.ctrlKey || event.altKey || event.metaKey) return;

    if (event.key === '1' || event.key === '2' || event.key === 'Escape') {
      event.preventDefault();
      selected = event.key === 'Escape' ? null : materials[Number(event.key) - 1];
      showSelection(selected);
      syncControls();
    } else if (selected && Object.hasOwn(directions, event.key)) {
      event.preventDefault();
      const [dx, dy] = directions[event.key];
      const step = event.shiftKey ? 10 : 1;
      moveMaterial(selected, selected.x + dx * step, selected.y + dy * step);
    }
  });

  function transformSelection() {
    if (!selected || drag) return;

    const nextScale = scale.valueAsNumber;
    const ratio = nextScale / (selected.scale ?? 100);
    const width = selected.width * ratio;
    const height = selected.height * ratio;
    const x = selected.x + (selected.width - width) / 2;
    const y = selected.y + (selected.height - height) / 2;

    Object.assign(selected, { width, height, scale: nextScale, rotation: rotation.valueAsNumber });
    Object.assign(selected, constrainPosition(selected, x, y, paper.width, paper.height));
    showSelection(selected);
    syncControls();
    render();
  }

  scale.addEventListener('input', transformSelection);
  rotation.addEventListener('input', transformSelection);
  transmission.addEventListener('input', () => {
    if (!selected || drag) return;

    selected.transmission = transmission.valueAsNumber / 100;
    transmissionReadout.value = `${transmission.value}%`;
    render();
  });

  elevation.addEventListener('input', () => {
    if (!selected || drag) return;

    selected.elevation = elevation.valueAsNumber;
    elevationReadout.value = `${elevation.value} units`;
    render();
  });

  paper.addEventListener('pointerdown', (event) => {
    if (drag || event.button !== 0) return;

    const point = paperPoint(event);
    const material = materials.findLast((item) => containsPoint(item, point.x, point.y));
    selected = material;
    showSelection(selected);
    if (!material) {
      syncControls();
      return;
    }

    drag = {
      pointerId: event.pointerId,
      material,
      offsetX: point.x - material.x,
      offsetY: point.y - material.y,
    };
    paper.setPointerCapture(event.pointerId);
    syncControls();
  });

  paper.addEventListener('pointermove', (event) => {
    if (drag?.pointerId !== event.pointerId) return;

    const point = paperPoint(event);
    const { material, offsetX, offsetY } = drag;
    moveMaterial(material, Math.round(point.x - offsetX), Math.round(point.y - offsetY));
  });

  function stopDragging(event) {
    if (drag?.pointerId !== event.pointerId) return;
    drag = null;
    syncControls();
  }

  paper.addEventListener('pointerup', stopDragging);
  paper.addEventListener('pointercancel', stopDragging);
  paper.addEventListener('lostpointercapture', stopDragging);

  return function clearSelection() {
    drag = null;
    selected = null;
    showSelection(selected);
    syncControls();
  };
}
