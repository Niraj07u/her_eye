const video = document.querySelector('#source-video');
const soundtrack = document.querySelector('#soundtrack');
const canvas = document.querySelector('#ascii-canvas');
const ctx = canvas.getContext('2d');
const sampleCanvas = document.createElement('canvas');
const sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });
const status = document.querySelector('#status');
const playButton = document.querySelector('#play-button');
const characters = ' .:-=+*#%@';

let isReady = false;
let renderMetrics = null;

function sizeCanvases() {
  if (!video.videoWidth || !video.videoHeight) return null;

  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const fontSize = Math.max(7, Math.min(11, Math.round(viewportWidth / 115)));
  ctx.font = `bold ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  const cellWidth = ctx.measureText('M').width;
  const cellHeight = Math.ceil(fontSize * 1.08);
  const columns = Math.max(72, Math.min(180, Math.floor(viewportWidth / cellWidth)));
  const rows = Math.max(1, Math.floor(columns * viewportHeight / viewportWidth * cellWidth / cellHeight));

  if (renderMetrics && renderMetrics.columns === columns && renderMetrics.rows === rows) return renderMetrics;

  sampleCanvas.width = columns;
  sampleCanvas.height = rows;
  canvas.width = Math.ceil(columns * cellWidth);
  canvas.height = rows * cellHeight;
  ctx.font = `bold ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.textBaseline = 'top';
  renderMetrics = { columns, rows, cellWidth, cellHeight };
  return renderMetrics;
}

function render() {
  if (!isReady) return;
  const metrics = sizeCanvases();
  if (!metrics) return;

  sampleCtx.drawImage(video, 0, 0, metrics.columns, metrics.rows);
  const pixels = sampleCtx.getImageData(0, 0, metrics.columns, metrics.rows).data;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < metrics.rows; y += 1) {
    for (let x = 0; x < metrics.columns; x += 1) {
      const index = (y * metrics.columns + x) * 4;
      const red = pixels[index];
      const green = pixels[index + 1];
      const blue = pixels[index + 2];
      const brightness = (red * .299 + green * .587 + blue * .114) / 255;
      const character = characters[Math.min(characters.length - 1, Math.floor(brightness * characters.length))];
      if (character === ' ') continue;
      ctx.fillStyle = '#f5f5f5';
      ctx.fillText(character, x * metrics.cellWidth, y * metrics.cellHeight);
    }
  }
}

function animationFrame() {
  render();
  requestAnimationFrame(animationFrame);
}

video.addEventListener('loadeddata', () => {
  isReady = true;
  status.hidden = true;
  playButton.disabled = false;
  playButton.hidden = false;
  render();
});

video.addEventListener('error', () => {
  status.textContent = 'The animation could not be loaded.';
});

playButton.addEventListener('click', async () => {
  playButton.disabled = true;
  try {
    video.currentTime = 0;
    soundtrack.currentTime = 0;
    await Promise.all([video.play(), soundtrack.play()]);
    playButton.hidden = true;
  } catch (error) {
    status.hidden = false;
    status.textContent = 'Unable to start playback. Tap Play again.';
    playButton.disabled = false;
  }
});

window.addEventListener('resize', () => {
  renderMetrics = null;
  render();
});

requestAnimationFrame(animationFrame);
