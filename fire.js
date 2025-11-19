(() => {
  const canvas = document.getElementById('stage');
  const ctx = canvas.getContext('2d');
  const fileInput = document.getElementById('fileInput');
  const startBtn = document.getElementById('startBtn');
  const recordBtn = document.getElementById('recordBtn');
  const stopBtn = document.getElementById('stopBtn');
  const growthSlider = document.getElementById('growth');
  const intensitySlider = document.getElementById('intensity');
  const downloadLink = document.getElementById('downloadLink');

  let img = new Image();
  let imgReady = false;

  let animId = null;
  let startTime = 0;

  // Doom fire buffers
  let fireW = 0, fireH = 0;
  let firePixels = null;
  let palette = [];
  const flameCanvas = document.createElement('canvas');
  const flameCtx = flameCanvas.getContext('2d');

  // recording
  let recorder = null;
  let recordedChunks = [];

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  function makePalette() {
    // 36-level palette from dark to bright
    palette = [];
    for (let i = 0; i <= 36; i++) {
      const t = i / 36;
      // color ramp: black -> red -> orange -> yellow -> white
      const r = clamp(Math.floor(255 * (t < 0.5 ? (t*2) : 1)), 0, 255);
      const g = clamp(Math.floor(255 * (t > 0.5 ? (t-0.5)*2*0.8 : 0)), 0, 255);
      const b = clamp(Math.floor(80 * (t > 0.7 ? (t-0.7)*3 : 0)), 0, 255);
      palette.push([r, g, b, 255]);
    }
  }

  function initFireBuffers(width, height) {
    fireW = width;
    fireH = Math.max(40, Math.floor(height * 0.35));
    firePixels = new Uint8Array(fireW * fireH);
    flameCanvas.width = fireW;
    flameCanvas.height = fireH;
  }

  function seedBase(intensity) {
    // seed bottom row
    for (let x = 0; x < fireW; x++) {
      firePixels[(fireH - 1) * fireW + x] = intensity;
    }
  }

  function updateFire() {
    for (let y = 0; y < fireH - 1; y++) {
      for (let x = 0; x < fireW; x++) {
        const src = (y + 1) * fireW + x; // read from below
        const wind = (Math.random() * 3) | 0; // left drift
        const decay = (Math.random() * 3) | 0;
        const dst = y * fireW + Math.max(0, x - wind);
        const val = Math.max(0, firePixels[src] - decay);
        firePixels[dst] = val;
      }
    }
  }

  function drawFire(scale = 1) {
    const imgData = flameCtx.createImageData(fireW, fireH);
    const data = imgData.data;
    for (let i = 0; i < firePixels.length; i++) {
      const p = palette[firePixels[i]] || [0,0,0,0];
      const idx = i * 4;
      data[idx] = p[0];
      data[idx+1] = p[1];
      data[idx+2] = p[2];
      data[idx+3] = p[3];
    }
    flameCtx.putImageData(imgData, 0, 0);

    // draw base photo
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (imgReady) {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    } else {
      // fallback when no image is loaded
      ctx.fillStyle = '#222'; ctx.fillRect(0,0,canvas.width,canvas.height);
    }

    // overlay flames with grow scale
    const h = fireH * scale;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.filter = 'blur(0.6px) saturate(120%)';
    ctx.drawImage(flameCanvas, 0, canvas.height - h, canvas.width, h);
    ctx.restore();
  }

  function resizeToImage() {
    const maxW = 1000;
    const scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
    canvas.width = Math.floor(img.naturalWidth * scale);
    canvas.height = Math.floor(img.naturalHeight * scale);
    initFireBuffers(canvas.width, canvas.height);
  }

  function animate() {
    const now = performance.now();
    const t = (now - startTime) / 1000; // seconds
    const growth = Number(growthSlider.value) / 100; // 0..1
    const intensityUI = Number(intensitySlider.value) / 100; // 0..1
    const baseIntensity = Math.floor(20 + intensityUI * 16 + t * (6 * growth));
    const scale = 1 + t * (0.03 + growth * 0.05); // grow over time

    seedBase(clamp(baseIntensity, 0, 36));
    updateFire();
    drawFire(clamp(scale, 1, 2.2));

    animId = requestAnimationFrame(animate);
  }

  // UI handlers
  fileInput.addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    img.onload = () => {
      imgReady = true;
      resizeToImage();
      drawFire(1);
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });

  startBtn.addEventListener('click', () => {
    if (!imgReady) {
      // allow starting even without image
      canvas.width = canvas.width; // reset
      initFireBuffers(canvas.width, canvas.height);
    }
    makePalette();
    startTime = performance.now();
    if (animId) cancelAnimationFrame(animId);
    animId = requestAnimationFrame(animate);
  });

  // Recording (WebM)
  recordBtn.addEventListener('click', () => {
    if (recorder) return;
    const stream = canvas.captureStream(30);
    recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp9' });
    recordedChunks = [];
    recorder.ondataavailable = (e) => { if (e.data.size > 0) recordedChunks.push(e.data); };
    recorder.onstop = () => {
      const blob = new Blob(recordedChunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      downloadLink.href = url;
      downloadLink.style.display = 'inline-block';
      stopBtn.disabled = true;
    };
    recorder.start();
    stopBtn.disabled = false;
  });

  stopBtn.addEventListener('click', () => {
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
      recorder = null;
    }
  });

  // initial state
  makePalette();
  initFireBuffers(canvas.width, canvas.height);
  drawFire(1);
})();