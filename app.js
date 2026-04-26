// --- DOM ELEMENTS ---
const canvas = document.getElementById('skyCanvas');
const ctx = canvas.getContext('2d');
const actionBar = document.getElementById('actionBar');
const instructionToast = document.getElementById('instructionToast');
const muteBtn = document.getElementById('muteBtn');
const undoBtn = document.getElementById('undoBtn');
const clearBtn = document.getElementById('clearBtn');
const discoverBtn = document.getElementById('discoverBtn');

const revealModal = document.getElementById('revealModal');
const stepName = document.getElementById('stepName');
const stepLoading = document.getElementById('stepLoading');
const stepResult = document.getElementById('stepResult');
const nameInput = document.getElementById('constellationName');
const submitNameBtn = document.getElementById('submitNameBtn');
const closeBtn = document.querySelector('.close-modal');

// Result fields
const resCulture = document.getElementById('resCulture');
const resName = document.getElementById('resName');
const resStory = document.getElementById('resStory');
const resSymbolism = document.getElementById('resSymbolism');
const resSeason = document.getElementById('resSeason');
const saveBtn = document.getElementById('saveBtn');
const closeResultBtn = document.getElementById('closeResultBtn');

// Museum
const museumToggle = document.getElementById('museumToggle');
const museumPanel = document.getElementById('museumPanel');
const closeMuseum = document.getElementById('closeMuseum');
const museumGrid = document.getElementById('museumGrid');

// --- STATE ---
let width, height;
let stars = [];
let connections = []; // Array of pairs: [{a: starIdx, b: starIdx}, ...]
let selectedStarIndex = null;
let isMuted = false;

// --- CANVAS SETUP ---
function resize() {
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width;
  canvas.height = height;
}
window.addEventListener('resize', resize);
resize();

// --- STARFIELD ENGINE ---
function initStars() {
  stars = [];
  const count = Math.floor(Math.random() * 100) + 200; // 200-300 stars
  
  for (let i = 0; i < count; i++) {
    // Determine if Milky Way band
    const isBand = Math.random() < 0.3;
    let x, y;
    if (isBand) {
      // Diagonal band
      const base = Math.random() * width;
      x = base;
      y = base * (height/width) + (Math.random() * 200 - 100);
    } else {
      x = Math.random() * width;
      y = Math.random() * height;
    }

    const colors = ['#ffffff', '#fefce8', '#fbbf24', '#e0f2fe'];
    stars.push({
      x: x,
      y: y,
      r: isBand ? Math.random() * 1.5 + 0.5 : Math.random() * 2.5 + 0.5,
      baseColor: colors[Math.floor(Math.random() * colors.length)],
      twinkleSpeed: Math.random() * 0.05 + 0.01,
      phase: Math.random() * Math.PI * 2
    });
  }
}

function drawSky() {
  ctx.clearRect(0, 0, width, height);

  // Draw Stars
  stars.forEach((s, idx) => {
    s.phase += s.twinkleSpeed;
    const opacity = 0.3 + (Math.sin(s.phase) + 1) * 0.35; // 0.3 to 1.0
    
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = s.baseColor;
    ctx.globalAlpha = opacity;
    ctx.fill();

    // Selection glow
    if (idx === selectedStarIndex) {
      ctx.globalAlpha = 0.8;
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r + 6, 0, Math.PI * 2);
      ctx.stroke();
    }
  });

  // Draw Connections
  ctx.globalAlpha = 0.8;
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.5;
  connections.forEach(conn => {
    const s1 = stars[conn.a];
    const s2 = stars[conn.b];
    ctx.beginPath();
    ctx.moveTo(s1.x, s1.y);
    ctx.lineTo(s2.x, s2.y);
    ctx.stroke();
    
    // Slight glow at nodes
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(s1.x, s1.y, s1.r+1, 0, Math.PI*2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(s2.x, s2.y, s2.r+1, 0, Math.PI*2);
    ctx.fill();
  });

  ctx.globalAlpha = 1.0;
  requestAnimationFrame(drawSky);
}

// --- INTERACTION ---
function getClickedStar(e) {
  const rect = canvas.getBoundingClientRect();
  const x = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
  const y = (e.touches ? e.touches[0].clientY : e.clientY) - rect.top;
  
  // Find closest star within 20px radius
  let closest = -1;
  let minDist = 20;
  stars.forEach((s, i) => {
    const dist = Math.hypot(s.x - x, s.y - y);
    if (dist < minDist) {
      minDist = dist;
      closest = i;
    }
  });
  return closest;
}

function handleTap(e) {
  initAudio(); // user interaction unlocks audio
  const idx = getClickedStar(e);
  
  if (idx !== -1) {
    if (selectedStarIndex === null) {
      selectedStarIndex = idx;
    } else {
      if (selectedStarIndex !== idx) {
        // Prevent duplicate connections
        const exists = connections.some(c => 
          (c.a === selectedStarIndex && c.b === idx) || 
          (c.a === idx && c.b === selectedStarIndex)
        );
        if (!exists) {
          connections.push({ a: selectedStarIndex, b: idx });
          checkActionBar();
        }
      }
      // Tap same star to deselect
      selectedStarIndex = null;
    }
  } else {
    selectedStarIndex = null; // clicked empty space
  }
}

canvas.addEventListener('mousedown', handleTap);
canvas.addEventListener('touchstart', handleTap, {passive: true});

// Double click to remove connections for a star
canvas.addEventListener('dblclick', e => {
  const idx = getClickedStar(e);
  if (idx !== -1) {
    connections = connections.filter(c => c.a !== idx && c.b !== idx);
    selectedStarIndex = null;
    checkActionBar();
  }
});

function checkActionBar() {
  // If we have >= 2 lines (meaning 3 stars), show button
  if (connections.length >= 2) {
    actionBar.classList.remove('hidden');
  } else {
    actionBar.classList.add('hidden');
  }
}

undoBtn.addEventListener('click', () => {
  connections.pop();
  selectedStarIndex = null;
  checkActionBar();
});

clearBtn.addEventListener('click', () => {
  connections = [];
  selectedStarIndex = null;
  checkActionBar();
});

// --- AUDIO ENGINE ---
let audioCtx;
let masterGain;
let pingInterval;

function initAudio() {
  if (audioCtx) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  masterGain = audioCtx.createGain();
  masterGain.gain.value = isMuted ? 0 : 0.3;
  masterGain.connect(audioCtx.destination);
  
  // Drone
  [40, 60, 90].forEach(freq => {
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    osc.connect(g).connect(masterGain);
    g.gain.value = 0.1;
    osc.start();
  });

  schedulePing();
}

function schedulePing() {
  if(pingInterval) clearTimeout(pingInterval);
  pingInterval = setTimeout(() => {
    if(audioCtx && audioCtx.state === 'running') {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = Math.random() * 600 + 1200; // 1200-1800Hz
      
      osc.connect(g).connect(masterGain);
      
      const now = audioCtx.currentTime;
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(0.05, now + 1); // slow attack
      g.gain.linearRampToValueAtTime(0, now + 4); // slow release
      
      osc.start(now);
      osc.stop(now + 4);
    }
    schedulePing();
  }, Math.random() * 7000 + 8000); // 8-15 sec
}

muteBtn.addEventListener('click', () => {
  isMuted = !isMuted;
  if (masterGain) {
    masterGain.gain.linearRampToValueAtTime(isMuted ? 0 : 0.3, audioCtx.currentTime + 0.5);
  }
  muteBtn.textContent = isMuted ? '🔇' : '🌙';
});

// --- SHOOTING STARS ---
function spawnShootingStar() {
  const container = document.getElementById('shootingStarContainer');
  const star = document.createElement('div');
  star.className = 'shooting-star';
  star.style.top = Math.random() * height * 0.5 + 'px';
  star.style.left = (Math.random() * width * 0.5 + width * 0.5) + 'px'; // Start top-right quadrant
  container.appendChild(star);
  
  setTimeout(() => star.remove(), 2000);
  setTimeout(spawnShootingStar, Math.random() * 10000 + 20000); // 20-30s
}

// --- MOCK AI ENGINE ---
discoverBtn.addEventListener('click', () => {
  revealModal.classList.remove('hidden');
  stepName.classList.add('active');
  stepLoading.classList.remove('active');
  stepResult.classList.remove('active');
  nameInput.value = '';
  nameInput.focus();
});

closeBtn.addEventListener('click', () => {
  revealModal.classList.add('hidden');
});

submitNameBtn.addEventListener('click', () => {
  const name = nameInput.value.trim() || 'The Unknown Entity';
  
  stepName.classList.remove('active');
  stepLoading.classList.add('active');
  
  // Simulate API Delay
  setTimeout(() => {
    const result = generateMockMyth(name, connections.length);
    displayResult(result);
  }, 2500);
});

function generateMockMyth(name, lines) {
  const cultures = ['GREEK', 'NORSE', 'EGYPTIAN', 'INDIAN', 'AZTEC'];
  const culture = cultures[Math.floor(Math.random() * cultures.length)];
  
  let trait = lines < 4 ? 'simple yet profound' : (lines < 8 ? 'complex and winding' : 'vast and intricate');
  let symbol = lines < 4 ? 'Clarity and Focus' : 'Interconnectedness and Destiny';
  
  const stories = [
    `Ancient stargazers believed ${name} was placed in the sky by the gods to honor a hero's sacrifice. Its ${trait} pattern guided sailors through treacherous waters.`,
    `In the old myths, ${name} represents the eternal chase. The gods froze this moment in the heavens so mortals would remember the value of persistence.`,
    `Legend has it that ${name} is actually a celestial keyhole. Its ${trait} shape was said to unlock the door between the mortal realm and the divine domain.`
  ];
  
  return {
    name: name,
    culture: `${culture} MYTHOLOGY`,
    story: stories[Math.floor(Math.random() * stories.length)],
    symbolism: symbol,
    season: ['SPRING', 'SUMMER', 'AUTUMN', 'WINTER'][Math.floor(Math.random() * 4)]
  };
}

let lastResultData = null;

function displayResult(data) {
  lastResultData = data;
  stepLoading.classList.remove('active');
  stepResult.classList.add('active');
  
  resCulture.textContent = `⟨ ${data.culture} ⟩`;
  resName.textContent = data.name;
  resStory.textContent = data.story;
  resSymbolism.textContent = data.symbolism;
  resSeason.textContent = data.season;
}

closeResultBtn.addEventListener('click', () => {
  revealModal.classList.add('hidden');
});

// --- MUSEUM & EXPORT ---
saveBtn.addEventListener('click', () => {
  // Hide UI temporarily for clean canvas export? 
  // Canvas only has stars and lines, no HTML UI, so toDataURL is clean!
  const dataURL = canvas.toDataURL('image/png');
  
  const record = {
    id: Date.now(),
    name: lastResultData.name,
    img: dataURL
  };
  
  let museum = JSON.parse(localStorage.getItem('constellation_museum')) || [];
  museum.unshift(record);
  if(museum.length > 6) museum.pop();
  localStorage.setItem('constellation_museum', JSON.stringify(museum));
  
  // Download image
  const link = document.createElement('a');
  link.download = `constellation_${record.id}.png`;
  link.href = dataURL;
  link.click();
  
  revealModal.classList.add('hidden');
  renderMuseum();
  
  // Clear canvas after save
  connections = [];
  selectedStarIndex = null;
  checkActionBar();
});

museumToggle.addEventListener('click', () => {
  museumPanel.classList.remove('hidden');
  renderMuseum();
});
closeMuseum.addEventListener('click', () => {
  museumPanel.classList.add('hidden');
});

function renderMuseum() {
  museumGrid.innerHTML = '';
  const museum = JSON.parse(localStorage.getItem('constellation_museum')) || [];
  
  if(museum.length === 0) {
    museumGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; opacity: 0.5">The museum is empty. Draw your first constellation!</p>';
    return;
  }
  
  museum.forEach(item => {
    const div = document.createElement('div');
    div.className = 'museum-item';
    div.innerHTML = `
      <img src="${item.img}" alt="${item.name}">
      <div class="name">${item.name}</div>
    `;
    museumGrid.appendChild(div);
  });
}

// --- INIT ---
initStars();
drawSky();
setTimeout(() => instructionToast.style.opacity = 0, 3500);
setTimeout(spawnShootingStar, 5000);
renderMuseum();
