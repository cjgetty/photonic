import { develop } from './development.js';
import { accumulateExposure, renderExposure } from './exposure.js';
import { enableMaterialEditing } from './interaction.js';
import { loadStudy, saveStudy } from './storage.js';
import { exportPng } from './export.js';
import { writePrintPixel } from './rendering.js';
import { randomPrint } from './tray.js';
import { makeProofs, showProofs } from './proofs.js';

const paper = document.querySelector('#paper');
const paperStage = document.querySelector('#paper-stage');
const exposureSettings = document.querySelector('#exposure-settings');
const materialControls = document.querySelector('#material-transform');
const addExposure = document.querySelector('#add-exposure');
const viewDevelopment = document.querySelector('#view-development');
const undoExposure = document.querySelector('#undo-exposure');
const clearExposures = document.querySelector('#clear-exposures');
const exportButton = document.querySelector('#export-png');
const exportStatus = document.querySelector('#export-status');
const saveButton = document.querySelector('#save-study');
const loadButton = document.querySelector('#load-study');
const storageStatus = document.querySelector('#storage-status');
const keyboardHelp = document.querySelector('#keyboard-help');
const developmentControls = document.querySelector('#development-controls');
const sensitivityControl = document.querySelector('#paper-sensitivity');
const contrastControl = document.querySelector('#paper-contrast');
const sensitivityReadout = document.querySelector('#sensitivity-readout');
const contrastReadout = document.querySelector('#contrast-readout');
const sheetStatus = document.querySelector('#sheet-status');
const exposureControl = document.querySelector('#exposure-time');
const exposureReadout = document.querySelector('#exposure-readout');
const lightControls = document.querySelector('#light-controls');
const lightMode = document.querySelector('#light-mode');
const lightIntensity = document.querySelector('#light-intensity');
const lightPosition = document.querySelector('#light-position');
const lightRadius = document.querySelector('#light-radius');
const lightQuality = document.querySelector('#light-quality');
const lightRadiusReadout = document.querySelector('#light-radius-readout');
const lightX = document.querySelector('#light-x');
const lightY = document.querySelector('#light-y');
const intensityReadout = document.querySelector('#intensity-readout');
const lightXReadout = document.querySelector('#light-x-readout');
const lightYReadout = document.querySelector('#light-y-readout');
const studyInputs = [
  exposureControl, lightMode, lightIntensity, lightX, lightY, lightRadius, lightQuality,
  sensitivityControl, contrastControl,
];
const stock = document.querySelector('#stock');
const seed = document.querySelector('#seed');
const region = document.querySelector('#region');
const spread = document.querySelector('#spread');
studyInputs.push(stock, seed, region, spread);
const proofInputs = studyInputs.filter(input => input !== sensitivityControl && input !== contrastControl);
let proofs = [];

const context = paper.getContext('2d');

if (!context) {
  throw new Error('First Light requires a Canvas 2D drawing context.');
}

const materials = [];
const format = document.querySelector('#format');
const formats = { landscape: [800, 640], portrait: [640, 800], legacy: [768, 512] };
let image = context.createImageData(paper.width, paper.height);
let preview = new Float64Array(paper.width * paper.height);
let accumulated = new Float64Array(preview.length);
const exposureHistory = [];
let developing = false;
let exporting = false;
let currentPass;
let pendingPreview = null;
let settlePreview = null;

function setPaperFormat(name, passes) {
  const [width, height] = formats[name];
  format.value = name;
  paper.width = width;
  paper.height = height;
  paperStage.style.setProperty('--paper-ratio', width / height);
  image = context.createImageData(width, height);
  preview = new Float64Array(width * height);
  accumulated = new Float64Array(preview.length);
  exposureHistory.length = 0;
  for (const pass of passes) {
    const previous = accumulated.slice();
    renderExposure(preview, width, pass);
    accumulateExposure(accumulated, preview);
    exposureHistory.push({ previous, pass });
  }
}

format.onchange = () => {
  setPaperFormat(format.value, exposureHistory.map(entry => entry.pass));
  selectStudyMaterial();
  render();
};

function drawPaper(exposures, sensitivity = 1, contrast = 1) {
  const paperStock = stock.value;
  for (let pixel = 0; pixel < exposures.length; pixel++) {
    const gray = develop(exposures[pixel], sensitivity, contrast);
    writePrintPixel(image.data, pixel, gray, pixel % image.width, Math.floor(pixel / image.width), paperStock);
  }

  context.putImageData(image, 0, 0);
}

function drawDevelopedSheet() {
  const sensitivity = sensitivityControl.valueAsNumber;
  const contrast = contrastControl.valueAsNumber;
  sensitivityReadout.value = `${sensitivity.toFixed(2)}×`;
  contrastReadout.value = `${contrast.toFixed(2)}×`;
  drawPaper(accumulated, sensitivity, contrast);
}

function updateSheetControls() {
  const passes = exposureHistory.length;
  const mode = developing ? 'Developed sheet' : 'Composition preview';
  sheetStatus.value = `${mode} · ${passes} ${passes === 1 ? 'pass' : 'passes'}`;
  viewDevelopment.textContent = developing ? 'Back to composition' : 'Develop';
  viewDevelopment.disabled = passes === 0;
  undoExposure.disabled = passes === 0;
  clearExposures.disabled = passes === 0;
  addExposure.disabled = developing || exposureControl.valueAsNumber === 0 ||
    lightIntensity.valueAsNumber === 0;
  paperStage.toggleAttribute('data-developed', developing);
  exposureSettings.hidden = developing;
  lightControls.hidden = developing;
  materialControls.hidden = developing;
  document.querySelector('#tray').hidden = developing;
  developmentControls.hidden = !developing;
  document.querySelector('#preparation').hidden = developing;
  document.querySelector('#develop-hint').hidden = passes > 0;
  keyboardHelp.hidden = developing;
  paper.tabIndex = developing ? -1 : 0;
  exportButton.hidden = !developing;
  exportButton.disabled = exporting;
}

function readPass() {
  const exposureTime = exposureControl.valueAsNumber;
  const light = {
    mode: lightMode.value,
    intensity: lightIntensity.valueAsNumber,
    x: lightX.valueAsNumber / 100 * (paper.width - 1),
    y: lightY.valueAsNumber / 100 * (paper.height - 1),
    height: 240,
    radius: lightRadius.valueAsNumber,
    quality: lightQuality.value,
  };
  exposureReadout.value = `${exposureTime.toFixed(2)} units`;
  intensityReadout.value = `${light.intensity.toFixed(2)}×`;
  lightPosition.hidden = light.mode === 'even';
  lightRadiusReadout.value = `${light.radius} units`;
  lightXReadout.value = `${lightX.value}%`;
  lightYReadout.value = `${lightY.value}%`;
  return { time: exposureTime, light, motionSamples: 32, materials: materials.map((material) => ({ ...material })) };
}

function cancelPreview() {
  if (pendingPreview !== null) cancelAnimationFrame(pendingPreview);
  if (settlePreview !== null) clearTimeout(settlePreview);
  pendingPreview = null;
  settlePreview = null;
}

function render(sampleStep = 1) {
  if (sampleStep === 1) cancelPreview();
  if (developing) return;
  currentPass = readPass();
  renderExposure(preview, paper.width, currentPass, sampleStep);

  drawPaper(preview);
  updateSheetControls();
}

function schedulePreview() {
  if (developing) return;

  const useDraft = materials.some(piece => piece.swing) || (
    lightMode.value === 'point' && lightQuality.value === 'fine' && lightRadius.valueAsNumber > 0
  );
  if (settlePreview !== null) clearTimeout(settlePreview);
  settlePreview = useDraft ? setTimeout(() => render(), 120) : null;
  if (pendingPreview !== null) cancelAnimationFrame(pendingPreview);

  pendingPreview = requestAnimationFrame(() => {
    pendingPreview = null;
    render(useDraft ? 2 : 1);
  });
}

addExposure.addEventListener('click', () => {
  if (pendingPreview !== null || settlePreview !== null) render();
  if (addExposure.disabled) return;

  exposureHistory.push({ previous: accumulated.slice(), pass: currentPass });
  accumulateExposure(accumulated, preview);

  updateSheetControls();
});

viewDevelopment.addEventListener('click', () => {
  developing = !developing;
  if (developing) {
    drawDevelopedSheet();
    updateSheetControls();
  } else {
    render();
  }
});

undoExposure.addEventListener('click', () => {
  const entry = exposureHistory.pop();
  if (!entry) return;

  accumulated.set(entry.previous);
  if (developing && exposureHistory.length > 0) {
    drawDevelopedSheet();
    updateSheetControls();
  } else {
    developing = false;
    render();
  }
  if (exposureHistory.length === 0) exposureControl.focus();
});

clearExposures.addEventListener('click', () => {
  accumulated.fill(0);
  exposureHistory.length = 0;
  developing = false;
  render();
  exposureControl.focus();
});

exportButton.addEventListener('click', async () => {
  exporting = true;
  exportStatus.value = 'Rendering 2× PNG…';
  updateSheetControls();

  try {
    await exportPng(
      paper, exposureHistory.map((entry) => entry.pass),
      sensitivityControl.valueAsNumber, contrastControl.valueAsNumber, stock.value,
    );
    exportStatus.value = 'PNG ready. Check your downloads.';
  } catch (error) {
    console.error(error);
    exportStatus.value = 'PNG export failed. Try again.';
  } finally {
    exporting = false;
    updateSheetControls();
  }
});

function setStorageBusy(busy) {
  saveButton.disabled = busy;
  loadButton.disabled = busy;
}

function displayContactSheet() {
  showProofs(document.querySelector('#proofs'), proofs, proof => {
    const proofFormat = proof.format ?? 'legacy';
    if (format.value !== proofFormat) setPaperFormat(proofFormat, exposureHistory.map(entry => entry.pass));
    for (const input of proofInputs) input.value = proof.inputs[input.id];
    materials.splice(0, materials.length, ...proof.pass.materials.map(piece => ({ ...piece })));
    selectStudyMaterial();
    render();
  });
}

document.querySelector('#make-proofs').onclick = () => {
  if (!seed.reportValidity()) return;
  render();
  const inputs = Object.fromEntries(proofInputs.map(input => [input.id, input.value]));
  proofs = makeProofs(proofs, currentPass, inputs, paper.width, paper.height);
  for (const proof of proofs) {
    if (!proof.pinned) proof.format = format.value;
  }
  displayContactSheet();
};

saveButton.addEventListener('click', async () => {
  setStorageBusy(true);
  storageStatus.value = 'Saving study…';

  try {
    await saveStudy({
      version: 1,
      format: format.value,
      proofs,
      inputs: Object.fromEntries(studyInputs.map((input) => [input.id, input.value])),
      materials: materials.map((material) => ({ ...material })),
      passes: exposureHistory.map((entry) => entry.pass),
      developing,
    });
    storageStatus.value = 'Study saved in this browser.';
  } catch (error) {
    console.error(error);
    storageStatus.value = 'Could not save the study.';
  } finally {
    setStorageBusy(false);
  }
});

loadButton.addEventListener('click', async () => {
  setStorageBusy(true);
  storageStatus.value = 'Loading study…';

  try {
    const study = await loadStudy();
    if (!study) {
      storageStatus.value = 'No saved study in this browser.';
      return;
    }
    if (study.version !== 1) throw new Error('Unsupported study version.');

    setPaperFormat(study.format ?? 'legacy', study.passes);

    for (const input of studyInputs) {
      if (input === spread) {
        input.value = study.inputs[input.id] ?? '1';
      } else if (input === stock || input === seed || input === region) {
        const fallback = input === stock ? 'neutral' : input === seed ? '41' : 'Center';
        input.value = study.inputs[input.id] ?? fallback;
      } else if (input === lightQuality) {
        input.value = study.inputs[input.id] ?? 'standard';
      } else {
        input.value = study.inputs[input.id];
      }
    }
    materials.splice(0, materials.length, ...study.materials);
    selectStudyMaterial();
    developing = study.developing && exposureHistory.length > 0;
    proofs = study.proofs ?? [];
    displayContactSheet();
    if (developing) {
      drawDevelopedSheet();
      updateSheetControls();
    } else {
      render();
    }
    storageStatus.value = 'Saved study loaded.';
  } catch (error) {
    console.error(error);
    storageStatus.value = 'Could not load the saved study.';
  } finally {
    setStorageBusy(false);
  }
});

developmentControls.addEventListener('input', drawDevelopedSheet);
stock.onchange = () => developing ? drawDevelopedSheet() : render();
exposureControl.addEventListener('input', schedulePreview);
lightControls.addEventListener('input', schedulePreview);
const selectStudyMaterial = enableMaterialEditing(
  paper, materials, document.querySelector('#selection'),
  materialControls, schedulePreview,
);
function generatePrint() {
  const recipe = randomPrint(crypto.getRandomValues(new Uint32Array(1))[0]);
  developing = true;
  cancelPreview();
  for (const input of studyInputs) {
    if (input.id in recipe.inputs) input.value = recipe.inputs[input.id];
  }
  setPaperFormat(recipe.format, []);
  materials.splice(0, materials.length, ...recipe.materials);
  selectStudyMaterial();
  currentPass = readPass();
  exposureHistory.push({ previous: accumulated.slice(), pass: currentPass });
  renderExposure(accumulated, paper.width, currentPass);
  drawDevelopedSheet();
  updateSheetControls();
  exportStatus.value = '';
  storageStatus.value = '';
}

document.querySelector('#generate-print').onclick = generatePrint;
generatePrint();
document.querySelector('#startup-status').hidden = true;
