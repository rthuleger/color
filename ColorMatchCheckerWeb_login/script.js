
document.getElementById("login-btn").addEventListener("click", function() {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();
    const rut = document.getElementById("rut").value.trim();

    if (!email || !password || !rut) {
        alert("Por favor, completa todos los campos.");
        return;
    }

    // Validación básica de correo
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
        alert("Correo inválido.");
        return;
    }

    // Validación básica de RUT (formato simple)
    const rutPattern = /^\d{1,2}\.\d{3}\.\d{3}-[\dkK]$/;
    if (!rutPattern.test(rut)) {
        alert("RUT inválido. Usa el formato 12.345.678-9");
        return;
    }

    document.getElementById("login-screen").style.display = "none";
    document.getElementById("main-screen").style.display = "block";
});


// Core logic for the ColorMatch Checker web app (demo algorithm)
// Handles UI interaction, calculation, recommendation and history + export (print)

document.addEventListener('DOMContentLoaded', () => {
  const cIn = document.getElementById('cian');
  const mIn = document.getElementById('magenta');
  const yIn = document.getElementById('amarillo');
  const kIn = document.getElementById('negro');
  const calcBtn = document.getElementById('calcular');
  const clearBtn = document.getElementById('limpiar');
  const matchCircle = document.getElementById('matchCircle');
  const statusText = document.getElementById('statusText');
  const barC = document.getElementById('barC');
  const barM = document.getElementById('barM');
  const barY = document.getElementById('barY');
  const barK = document.getElementById('barK');
  const valC = document.getElementById('valC');
  const valM = document.getElementById('valM');
  const valY = document.getElementById('valY');
  const valK = document.getElementById('valK');
  const suggestList = document.getElementById('suggestList');
  const historyList = document.getElementById('historyList');
  const presetSelect = document.getElementById('presetSelect');
  const toggleTheme = document.getElementById('toggleTheme');
  const exportPdf = document.getElementById('exportPdf');

  let history = [];

  // Theme toggle
  toggleTheme.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    document.body.classList.toggle('light');
    toggleTheme.textContent = document.body.classList.contains('dark') ? '☀️' : '🌙';
  });

  // Presets
  presetSelect.addEventListener('change', () => {
    const v = presetSelect.value;
    if(v === 'standard'){ cIn.value=40; mIn.value=35; yIn.value=30; kIn.value=10; }
    if(v === 'warm'){ cIn.value=30; mIn.value=45; yIn.value=20; kIn.value=8; }
    if(v === 'cool'){ cIn.value=45; mIn.value=30; yIn.value=35; kIn.value=12; }
  });

  calcBtn.addEventListener('click', calculate);
  clearBtn.addEventListener('click', clearAll);

  exportPdf.addEventListener('click', ()=>{
    // Simple export: trigger print dialog — user puede elegir "Guardar como PDF"
    window.print();
  });

  function calculate(){
    const c = Number(cIn.value);
    const m = Number(mIn.value);
    const y = Number(yIn.value);
    const k = Number(kIn.value);

    if([c,m,y,k].some(v => isNaN(v))){
      alert('Ingresa valores numéricos válidos (0-100).');
      return;
    }

    // Demo algorithm: base target (can be from sample). We'll simulate ΔE and conversion to %.
    const target = {c:40,m:35,y:30,k:10}; // in real case, obtained from measurement of reference
    const diff = {c: c - target.c, m: m - target.m, y: y - target.y, k: k - target.k};
    const absSum = Math.abs(diff.c) + Math.abs(diff.m) + Math.abs(diff.y) + Math.abs(diff.k);

    // Simulated ΔE-like metric (not real ΔE, demo only)
    const deltaSim = absSum / 4; // mean absolute channel deviation
    let match = Math.max(0, 100 - deltaSim * 2.5 * 4); // scale to % (tunable)
    match = Math.min(100, match);

    // Update UI
    matchCircle.textContent = match.toFixed(1) + '%';
    valC.textContent = c.toFixed(0);
    valM.textContent = m.toFixed(0);
    valY.textContent = y.toFixed(0);
    valK.textContent = k.toFixed(0);

    barC.style.width = Math.max(3, c) + '%';
    barM.style.width = Math.max(3, m) + '%';
    barY.style.width = Math.max(3, y) + '%';
    barK.style.width = Math.max(3, k) + '%';

    // Status color and message
    const umbral = 90;
    if(match >= 95){
      statusText.textContent = 'Excelente';
      matchCircle.style.borderColor = 'var(--success)';
    } else if(match >= umbral){
      statusText.textContent = 'Aceptable';
      matchCircle.style.borderColor = 'var(--warning)';
    } else {
      statusText.textContent = 'Requiere ajuste';
      matchCircle.style.borderColor = 'var(--danger)';
    }

    // Recommendations by channel: if channel is below/above target, recommend add/reduce
    const recs = [];
    const recPrecision = 1; // porcentaje entero
    if(Math.abs(diff.c) >= 1){
      const op = diff.c < 0 ? 'Añadir' : 'Reducir';
      recs.push(`${op} ${Math.abs(Math.round(diff.c))}% Cian`);
    }
    if(Math.abs(diff.m) >= 1){
      const op = diff.m < 0 ? 'Añadir' : 'Reducir';
      recs.push(`${op} ${Math.abs(Math.round(diff.m))}% Magenta`);
    }
    if(Math.abs(diff.y) >= 1){
      const op = diff.y < 0 ? 'Añadir' : 'Reducir';
      recs.push(`${op} ${Math.abs(Math.round(diff.y))}% Amarillo`);
    }
    if(Math.abs(diff.k) >= 1){
      const op = diff.k < 0 ? 'Añadir' : 'Reducir';
      recs.push(`${op} ${Math.abs(Math.round(diff.k))}% Negro`);
    }

    // Show suggestions
    suggestList.innerHTML = '';
    if(match < umbral){
      recs.forEach(r => {
        const li = document.createElement('li');
        li.textContent = r;
        suggestList.appendChild(li);
      });
    } else {
      const li = document.createElement('li');
      li.textContent = 'No se requieren ajustes.';
      suggestList.appendChild(li);
    }

    // Save to history (keep last 5)
    const entry = {time: new Date().toLocaleString(), match: match.toFixed(1), c, m, y, k, recs};
    history.unshift(entry);
    if(history.length > 5) history.pop();
    renderHistory();
  }

  function renderHistory(){
    historyList.innerHTML = '';
    if(history.length === 0){
      historyList.innerHTML = '<li class="muted">Sin datos</li>';
      return;
    }
    history.forEach(h => {
      const li = document.createElement('li');
      li.innerHTML = `<strong>${h.match}%</strong> — ${h.time} <br><small>CMYK: ${h.c}, ${h.m}, ${h.y}, ${h.k}</small>`;
      historyList.appendChild(li);
    });
  }

  function clearAll(){
    cIn.value=''; mIn.value=''; yIn.value=''; kIn.value='';
    matchCircle.textContent='--%';
    valC.textContent='0'; valM.textContent='0'; valY.textContent='0'; valK.textContent='0';
    barC.style.width='3%'; barM.style.width='3%'; barY.style.width='3%'; barK.style.width='3%';
    suggestList.innerHTML = '<li class="muted">Ninguna</li>';
    history = [];
    renderHistory();
    statusText.textContent = 'Esperando cálculo';
    matchCircle.style.borderColor = '#eef6ff';
  }

  // Init
  renderHistory();
});
