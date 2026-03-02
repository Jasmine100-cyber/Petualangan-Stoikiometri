// ===== SHARED DATA LAYER =====
const DB = {
  getStudents: () => JSON.parse(localStorage.getItem('stoiki_students') || '[]'),
  saveStudents: (arr) => localStorage.setItem('stoiki_students', JSON.stringify(arr)),
  getCurrentStudent: () => JSON.parse(sessionStorage.getItem('stoiki_current') || 'null'),
  setCurrentStudent: (s) => sessionStorage.setItem('stoiki_current', JSON.stringify(s)),
  clearCurrent: () => sessionStorage.removeItem('stoiki_current'),

  upsertStudent(student) {
    const all = this.getStudents();
    const idx = all.findIndex(s => s.id === student.id);
    if (idx >= 0) all[idx] = student;
    else all.push(student);
    this.saveStudents(all);
    this.setCurrentStudent(student);
  }
};

// ===== PARTICLE CANVAS =====
function initParticles(canvasId = 'particle-canvas') {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const ATOMS = ['H','C','N','O','Na','Fe','Cl','S','Mg','K'];
  const COLORS = ['#0ea5e9','#10b981','#f59e0b','#8b5cf6','#06b6d4','#ec4899'];
  let particles = [];

  function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < 38; i++) {
    particles.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: Math.random() * 13 + 7,
      label: ATOMS[Math.floor(Math.random() * ATOMS.length)],
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      opacity: Math.random() * 0.25 + 0.08
    });
  }
  function playVideo() {
  document.getElementById('vid-overlay').classList.add('visible');
}

function closeVideo() {
  const video = document.getElementById('myVideo');
  video.pause();           // menghentikan video
  video.currentTime = 0;   // reset ke awal
  document.getElementById('vid-overlay').classList.remove('visible');
}

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < -30) p.x = canvas.width + 30;
      if (p.x > canvas.width + 30) p.x = -30;
      if (p.y < -30) p.y = canvas.height + 30;
      if (p.y > canvas.height + 30) p.y = -30;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color + Math.floor(p.opacity * 255).toString(16).padStart(2,'0');
      ctx.fill();
      ctx.globalAlpha = p.opacity * 2.2;
      ctx.fillStyle = p.color;
      ctx.font = `bold ${Math.round(p.r * 0.78)}px 'Syne', sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.label, p.x, p.y);
      ctx.globalAlpha = 1;
    });
    requestAnimationFrame(draw);
  }
  draw();
}

// ===== TOAST =====
function showToast(msg, duration = 2800) {
  let t = document.getElementById('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast'; t.className = 'toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), duration);
}

// ===== NAV HELPER =====
function setNavStudent() {
  const s = DB.getCurrentStudent();
  if (!s) return;
  const name = document.getElementById('nav-name');
  const avatar = document.getElementById('nav-avatar');
  if (name) name.textContent = s.name;
  if (avatar) avatar.textContent = s.name.charAt(0).toUpperCase();
}

// ===== GUARD: redirect if no student =====
function requireStudent(redirectTo = 'index.html') {
  const s = DB.getCurrentStudent();
  if (!s) { window.location.href = redirectTo; return null; }
  return s;
}

// ===== NAVIGATE with fade =====
function navigateTo(url) {
  document.body.style.transition = 'opacity 0.25s ease';
  document.body.style.opacity = '0';
  setTimeout(() => { window.location.href = url; }, 250);
}
