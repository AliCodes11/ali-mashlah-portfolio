import './style.css';
import { DEFAULT_CONFIG, normalizeExperimentConfig } from './config.js';
import { createLabScene } from './cradle.js';
import { applyLanguage, language, text } from './i18n.js';
import { createLabUi } from './ui.js';

const query = new URLSearchParams(location.search);
const embedded = window.parent !== window;
const viewport = document.getElementById('scene-panel');
const canvas = document.getElementById('scene-canvas');
const actions = document.getElementById('scene-actions');
const layout = document.getElementById('lab-layout');
const error = document.getElementById('webgl-error');
const languageButton = document.getElementById('language-button');
const pauseButton = document.getElementById('pause-button');
const submit = document.querySelector('#config-form button[type=submit]');
let scene;
let paused = false;
let visible = true;
let config = normalizeExperimentConfig(DEFAULT_CONFIG);
let ui;

document.documentElement.dataset.embedded = String(embedded);

function syncPauseButton() {
  pauseButton.textContent = text(paused ? 'Resume' : 'Pause');
  pauseButton.setAttribute('aria-pressed', String(paused));
}

function setLanguage(next) {
  applyLanguage(next);
  languageButton.textContent = language === 'ar' ? 'English' : 'العربية';
  languageButton.lang = language === 'ar' ? 'en' : 'ar';
  ui?.refreshLanguage();
  syncPauseButton();
}

function start(next) {
  config = normalizeExperimentConfig(next);
  try {
    scene ??= createLabScene({ canvas, onStatusChange: status => ui.setStatus(status) });
    scene.createCradle(config);
    scene.setPaused(false);
    scene.setVisible(visible);
  } catch {
    viewport.classList.remove('is-running');
    error.classList.remove('is-hidden');
    submit.disabled = true;
    return;
  }
  paused = false;
  syncPauseButton();
  layout.classList.add('is-running');
  viewport.classList.add('is-running');
  actions.classList.remove('is-hidden');
  ui.showExperiment(config);
  document.getElementById('release-left').focus({ preventScroll: true });
}

function update(next) {
  config = normalizeExperimentConfig(next);
  scene?.updateCradleConfig(config);
}

function reset() {
  config = normalizeExperimentConfig(DEFAULT_CONFIG);
  scene?.resetExperiment();
  layout.classList.remove('is-running');
  viewport.classList.remove('is-running');
  actions.classList.add('is-hidden');
  ui.showConfiguration(config);
  submit.focus({ preventScroll: true });
}

ui = createLabUi({ defaultConfig: DEFAULT_CONFIG, onStart: start, onUpdate: update, onReset: reset });
ui.showConfiguration(config);
setLanguage(query.get('lang'));

document.getElementById('release-left').addEventListener('click', () => scene?.releaseBall('left'));
document.getElementById('release-right').addEventListener('click', () => scene?.releaseBall('right'));
pauseButton.addEventListener('click', () => {
  paused = !paused;
  scene?.setPaused(paused);
  syncPauseButton();
});
languageButton.addEventListener('click', () => setLanguage(language === 'ar' ? 'en' : 'ar'));
window.addEventListener('message', event => {
  if (event.origin !== location.origin || event.source !== window.parent) return;
  if (event.data?.type === 'portfolio-cradle-visibility') {
    visible = event.data.visible === true;
    scene?.setVisible(visible);
  }
  if (event.data?.type === 'portfolio-cradle-language') setLanguage(event.data.language);
});
