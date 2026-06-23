import "../style.css";

const videoRaw = document.getElementById('webcam-raw-stream');
const hiddenCanvas = document.getElementById('hidden-auth-canvas');
const authCardTitle = document.getElementById('auth-card-title');
const authStatus = document.getElementById('console-auth-status');
const authHudCircle = document.getElementById('auth-hud-circle');
const toggleModeBtn = document.getElementById('toggle-mode-btn');
const btnAuthSubmit = document.getElementById('btn-auth-submit');

let currentMode = "login";
let streamInstance = null;

async function startCamera() {
  try {
    streamInstance = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
    videoRaw.srcObject = streamInstance;
    videoRaw.play();
  } catch (err) { console.error(err); }
}
startCamera();

toggleModeBtn.addEventListener('click', () => {
  if (currentMode === "login") {
    currentMode = "register";
    authCardTitle.innerText = "🔒 Biometric Registration Vault";
    btnAuthSubmit.innerText = "Scan & Create Vault Profile";
    toggleModeBtn.innerText = "Return to Account Login";
    authHudCircle.className = "absolute inset-0 border-[3px] border-dashed border-[#1D9E75] rounded-full m-8 pointer-events-none";
  } else {
    currentMode = "login";
    authCardTitle.innerText = "🔒 Account Biometric Login";
    btnAuthSubmit.innerText = "Verify Biometric Access";
    toggleModeBtn.innerText = "Switch to Register Vault";
    authHudCircle.className = "absolute inset-0 border-[3px] border-solid border-[#1F85DE] rounded-full m-8 pointer-events-none";
  }
  authStatus.classList.add('hidden');
});

btnAuthSubmit.addEventListener('click', async () => {
  const email = document.getElementById('input-auth-email').value.trim();
  const password = document.getElementById('input-auth-password').value.trim();
  if (!email || !password) { alert("Please compile credentials."); return; }

  authStatus.className = "text-center text-[11px] font-bold rounded-xl py-2 px-3 border bg-amber-50 text-amber-700 border-amber-200 animate-pulse";
  authStatus.innerText = "🔒 Extracting skeletal landmarks from structural mesh filters...";
  authStatus.classList.remove('hidden');

  const ctx = hiddenCanvas.getContext('2d');
  ctx.drawImage(videoRaw, 0, 0, 640, 480);
  const b64 = hiddenCanvas.toDataURL('image/jpeg');
  const targetUrl = currentMode === "register" ? "/api/register" : "/api/login/face-auth";

  try {
    const response = await fetch(`http://127.0.0.1:8000${targetUrl}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, image_base64: b64 })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail);

    authStatus.className = "text-center text-[11px] font-bold rounded-xl py-2.5 px-3 border bg-green-50 text-green-700 border-green-200";
    if (currentMode === "register") {
      authStatus.innerText = "🎉 Profile vector locked! Switching to secure login scanner...";
      setTimeout(() => { toggleModeBtn.click(); }, 1500);
    } else {
      authStatus.innerText = "🔓 Access Granted! Loading private member session workspace...";
      sessionStorage.setItem("active_user_email", email);
      setTimeout(() => {
        if (streamInstance) streamInstance.getTracks().forEach(t => t.stop());
        window.location.href = '/dashboard.html';
      }, 1200);
    }
  } catch (err) {
    authStatus.className = "text-center text-[11px] font-bold rounded-xl py-2.5 px-3 border bg-red-50 text-red-700 border-red-200";
    authStatus.innerText = err.message;
  }
});

const publicFeatures = [
  { title: "Biometric Identity Core", desc: "Performs expression-invariant access authentication via unmovable bone signatures.", icon: "👤", bg: "from-[#111827] to-[#1F2937]", accent: "text-blue-400" },
  { title: "Texture Hygiene Gateway", desc: "Runs pixel variance analytics to assess mask or scarf compliance variables.", icon: "😷", bg: "from-[#061F18] to-[#111827]", accent: "text-emerald-400" },
  { title: "Caffe Profiling Engine", desc: "Runs localized forward-propagation convolutional passes to map demographic constraints.", icon: "👥", bg: "from-[#1A1B35] to-[#111827]", accent: "text-purple-400" }
];
const track = document.getElementById('slider-track');
const dotsContainer = document.getElementById('slider-dots');
publicFeatures.forEach((feat, i) => {
  const slide = document.createElement('div');
  slide.className = `w-full h-full flex-shrink-0 bg-gradient-to-br ${feat.bg} flex items-center px-12 relative text-white`;
  slide.innerHTML = `<div class="w-2/3 z-10"><span class="text-[10px] font-black tracking-widest uppercase ${feat.accent} mb-1 block">Module Engine 0${i + 1}</span><h2 class="text-2xl font-black mb-2">${feat.title}</h2><p class="text-xs text-[#94A3B8] max-w-sm border-l border-white/20 pl-4">${feat.desc}</p></div><div class="w-1/3 flex justify-end text-7xl opacity-80">${feat.icon}</div>`;
  track.appendChild(slide);
  const dot = document.createElement('div');
  dot.className = `w-1.5 h-1.5 rounded-full transition-all duration-300 ${i === 0 ? 'bg-white w-4' : 'bg-white/30'}`;
  dotsContainer.appendChild(dot);
});
let activeSlide = 0;
document.getElementById('next-slide-btn').addEventListener('click', () => { activeSlide = (activeSlide + 1) % publicFeatures.length; track.style.transform = `translateX(-${activeSlide * 100}%)`; });
document.getElementById('prev-slide-btn').addEventListener('click', () => { activeSlide = (activeSlide - 1 + publicFeatures.length) % publicFeatures.length; track.style.transform = `translateX(-${activeSlide * 100}%)`; });