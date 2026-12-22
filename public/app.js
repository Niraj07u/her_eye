const video = document.querySelector('#source-video');
const canvas = document.querySelector('#ascii-canvas');
const ctx = canvas.getContext('2d');
const sampleCanvas = document.createElement('canvas');
const sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });
const status = document.querySelector('#status');
const playToggle = document.querySelector('#play-toggle');
const colourToggle = document.querySelector('#colour-toggle');
const detail = document.querySelector('#detail');
const characters = ' .:-=+*#%@';
let columns = Number(detail.value);
let rowCount = 0;
let isReady = false;
let renderMetrics = null;

function sizeCanvases() {
  if (!video.videoWidth || !video.videoHeight) return null;
  if (renderMetrics && renderMetrics.columns === columns) return renderMetrics;

  const characterAspect = 0.54;
  rowCount = Math.max(1, Math.floor(columns * video.videoHeight / video.videoWidth * characterAspect));
  sampleCanvas.width = columns;
  sampleCanvas.height = rowCount;
  const fontSize = Math.max(6, Math.floor(Math.min(12, 1100 / columns)));
  ctx.font = `bold ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  const cellWidth = ctx.measureText('M').width;
  const cellHeight = Math.ceil(fontSize * 1.08);
  canvas.width = Math.ceil(columns * cellWidth);
  canvas.height = rowCount * cellHeight;
  ctx.font = `bold ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.textBaseline = 'top';
  renderMetrics = { columns, cellWidth, cellHeight };
  return renderMetrics;
}

function render() {
  if (!isReady) return;
  const dimensions = sizeCanvases();
  if (!dimensions) return;
  sampleCtx.drawImage(video, 0, 0, columns, rowCount);
  const pixels = sampleCtx.getImageData(0, 0, columns, rowCount).data;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (let y = 0; y < rowCount; y += 1) for (let x = 0; x < columns; x += 1) {
    const index = (y * columns + x) * 4;
    const red = pixels[index], green = pixels[index + 1], blue = pixels[index + 2];
    const brightness = (red * .299 + green * .587 + blue * .114) / 255;
    const character = characters[Math.min(characters.length - 1, Math.floor(brightness * characters.length))];
    if (character === ' ') continue;
    ctx.fillStyle = colourToggle.checked ? `rgb(${red},${green},${blue})` : '#f5f7fa';
    ctx.fillText(character, x * dimensions.cellWidth, y * dimensions.cellHeight);
  }
}

function animationFrame() { render(); requestAnimationFrame(animationFrame); }
function updatePlayButton() { playToggle.textContent = video.paused ? 'Play' : 'Pause'; }
video.addEventListener('loadeddata', () => { isReady = true; status.hidden = true; playToggle.disabled = false; render(); });
video.addEventListener('error', () => { status.textContent = 'The animation could not be loaded.'; });
playToggle.addEventListener('click', async () => { if (video.paused) await video.play(); else video.pause(); updatePlayButton(); });
video.addEventListener('play', updatePlayButton);
video.addEventListener('pause', updatePlayButton);
detail.addEventListener('input', () => { columns = Number(detail.value); renderMetrics = null; render(); });
colourToggle.addEventListener('change', render);
window.addEventListener('resize', render);
window.addEventListener('keydown', event => { if (event.code === 'Space' && !event.target.matches('input, button')) { event.preventDefault(); playToggle.click(); } });
requestAnimationFrame(animationFrame);
