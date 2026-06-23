import "../style.css";

// --- GLOBAL DOM ELEMENTS ---
const userDisplayEmail = document.getElementById('user-display-email');
userDisplayEmail.innerText = sessionStorage.getItem("active_user_email") || "member@uet.edu.pk";

// Wizard Elements
const wizardContainer = document.getElementById('setup-wizard');
const mainDashboard = document.getElementById('main-dashboard');
const wizardVideo = document.getElementById('wizard-webcam');
const snapshotImg = document.getElementById('wizard-snapshot');
const reticle = document.getElementById('wizard-reticle');
const stateReady = document.getElementById('state-ready');
const stateLoading = document.getElementById('state-loading');
const stateResults = document.getElementById('state-results');
const resGender = document.getElementById('res-gender');
const resAge = document.getElementById('res-age');
const resMask = document.getElementById('res-mask');
const dashProfileChip = document.getElementById('dash-profile-chip');

// Dashboard Elements
const imgMaskStream = document.getElementById('render-stream-mask');
const imgDemoStream = document.getElementById('render-stream-demo');
const spin1 = document.getElementById('fallback-spinner-1');
const spin2 = document.getElementById('fallback-spinner-2');
const statLatency = document.getElementById('stat-latency');

let wizardStream = null;
let dashboardStream = null;
let streamLoopInterval = null;

// ==========================================
// 🧙‍♀️ PHASE 1: THE CALIBRATION WIZARD
// ==========================================

async function startWizardCamera() {
  try {
    wizardStream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
    wizardVideo.srcObject = wizardStream;
    wizardVideo.classList.remove('hidden');
    snapshotImg.classList.add('hidden');
    reticle.className = "absolute inset-0 border-2 border-dashed border-[#1D9E75]/50 rounded-full m-6 pointer-events-none transition-all";
    stateResults.classList.add('hidden');
    stateLoading.classList.add('hidden');
    stateReady.classList.remove('hidden');
  } catch (err) {
    alert("Camera access is required.");
  }
}

// Start camera on load
startWizardCamera();

// Handle Snapshot Scan
document.getElementById('btn-scan').addEventListener('click', async () => {
  stateReady.classList.add('hidden');
  stateLoading.classList.remove('hidden');
  reticle.className = "absolute inset-0 border-4 border-solid border-[#1F85DE] rounded-full m-4 pointer-events-none animate-pulse";

  const canvas = document.createElement('canvas');
  canvas.width = 640; canvas.height = 480;
  canvas.getContext('2d').drawImage(wizardVideo, 0, 0, 640, 480);
  const b64Image = canvas.toDataURL('image/jpeg');

  snapshotImg.src = b64Image;
  wizardVideo.classList.add('hidden');
  snapshotImg.classList.remove('hidden');

  try {
    const [resMaskApi, resDemoApi] = await Promise.all([
      fetch('http://127.0.0.1:8000/api/portal/process-mask', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image_base64: b64Image })
      }),
      fetch('http://127.0.0.1:8000/api/portal/process-demographics', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image_base64: b64Image })
      })
    ]);

    const dataMask = await resMaskApi.json();
    const dataDemo = await resDemoApi.json();

    resGender.innerText = dataDemo.gender || "Unknown";
    resAge.innerText = dataDemo.age || "Unknown";
    
    if (dataMask.mask_verified) {
      resMask.innerText = "Yes (Safe)";
      resMask.className = 'font-black text-lg text-[#1D9E75]';
    } else {
      resMask.innerText = "No Mask";
      resMask.className = 'font-black text-lg text-red-500';
    }

    if (dataDemo.image) snapshotImg.src = dataDemo.image;

    stateLoading.classList.add('hidden');
    reticle.classList.add('hidden');
    stateResults.classList.remove('hidden');
  } catch (err) {
    alert("Error processing biometric data. Is Python backend running?");
    startWizardCamera();
  }
});

// Handle Retry
document.getElementById('btn-retry').addEventListener('click', () => {
  startWizardCamera();
});

// Handle Recommendation Generation
function generatePrescription(gender, age, isMasked) {
  const pTitle = document.getElementById('prescription-title');
  const pDesc = document.getElementById('prescription-desc');
  const pVideo = document.getElementById('prescription-video');
  let videoId = "";

  if (isMasked) {
    pTitle.className = "text-2xl font-black text-amber-600 tracking-tight leading-snug";
    pTitle.innerText = "Low-Impact Breathing Routine";
    pDesc.innerText = "Woven mask textures detected. Prescribing low-impact cardio to preserve safe air-flow.";
    videoId = "LG7PgPThEdw"; 
  } else if (age.includes('15') || age.includes('25')) {
    pTitle.className = "text-2xl font-black text-[#1D9E75] tracking-tight leading-snug";
    pTitle.innerText = "High-Intensity Functional Cardio";
    pDesc.innerText = "Unmasked high-intensity crossfit and cardio patterns engaged.";
    videoId = "LhL5SNZfnQs"; 
  } else {
    pTitle.className = "text-2xl font-black text-blue-600 tracking-tight leading-snug";
    pTitle.innerText = "Joint Mobility & Stretching";
    pDesc.innerText = "Prescribed dynamic joint recovery and full body stretching metrics.";
    videoId = "i7LJ-39bFgE"; 
  }

  pVideo.src = `https://www.youtube.com/embed/${videoId}?rel=0`;
  sessionStorage.setItem("assigned_video_id", videoId);
  sessionStorage.setItem("assigned_routine_title", pTitle.innerText);
}

// Handle Confirmation
document.getElementById('btn-confirm').addEventListener('click', () => {
  if (wizardStream) wizardStream.getTracks().forEach(t => t.stop());

  const genderTxt = resGender.innerText;
  const ageTxt = resAge.innerText;
  const isMasked = resMask.innerText.includes('Yes');

  dashProfileChip.innerText = `${genderTxt} | ${ageTxt} | Mask: ${isMasked ? 'YES' : 'NO'}`;
  sessionStorage.setItem("profile_gender", genderTxt);
  sessionStorage.setItem("profile_age", ageTxt);
  sessionStorage.setItem("profile_mask", isMasked ? "true" : "false");

  generatePrescription(genderTxt, ageTxt, isMasked);

  wizardContainer.classList.add('hidden');
  mainDashboard.classList.remove('hidden');
  mainDashboard.classList.add('flex');

  // Trigger Dashboard Viewports!
  launchDashboardPipelines();
});


// ==========================================
// 📊 PHASE 2: DASHBOARD LIVE VIEWPORTS
// ==========================================

async function launchDashboardPipelines() {
  const hiddenVideo = document.createElement('video');
  const bufferCanvas = document.createElement('canvas');
  bufferCanvas.width = 480; bufferCanvas.height = 360;
  const bufferCtx = bufferCanvas.getContext('2d');

  try {
    dashboardStream = await navigator.mediaDevices.getUserMedia({ video: { width: 480, height: 360 } });
    hiddenVideo.srcObject = dashboardStream;
    hiddenVideo.play();

    spin1.classList.add('hidden'); spin2.classList.add('hidden');
    imgMaskStream.classList.remove('hidden'); imgDemoStream.classList.remove('hidden');

    streamLoopInterval = setInterval(async () => {
      const startTime = performance.now();
      bufferCtx.drawImage(hiddenVideo, 0, 0, 480, 360);
      const snapshotB64 = bufferCanvas.toDataURL('image/jpeg');

      try {
        const [resMask, resDemo] = await Promise.all([
          fetch('http://127.0.0.1:8000/api/portal/process-mask', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ image_base64: snapshotB64 })
          }),
          fetch('http://127.0.0.1:8000/api/portal/process-demographics', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ image_base64: snapshotB64 })
          })
        ]);
       // Add these to your YouTube control function
function controlYouTube(command, value = null) {
    let msg = { "event": "command", "func": command, "args": value ? [value] : [] };
    embedPlayer.contentWindow.postMessage(JSON.stringify(msg), "*");
}

// Inside the setInterval loop:
if (data.status === "success" && data.gesture !== "NO HAND") {
    gestureBadge.innerText = data.gesture;
    gestureBadge.className = "text-[10px] font-black px-3 py-1 rounded-full text-white tracking-widest bg-[#8B5CF6] shadow-md";
    
    // THE JEDI COMMANDS
    switch(data.gesture) {
        case "THUMBS_UP": controlYouTube('playVideo'); break;
        case "OPEN_PALM": controlYouTube('pauseVideo'); break;
        case "FIST":      controlYouTube('mute'); break;
        case "POINTING":  controlYouTube('seekTo', 10); break; // Skips ahead
        case "OK_SIGN":   controlYouTube('seekTo', 0); break;  // Restarts video
    }
}
        const dataMask = await resMask.json();
        const dataDemo = await resDemo.json();

        if (resMask.ok && dataMask.image) imgMaskStream.src = dataMask.image;
        if (resDemo.ok && dataDemo.image) imgDemoStream.src = dataDemo.image;

        statLatency.innerText = `${Math.round(performance.now() - startTime)}ms`;
      } catch (err) { console.error("Pipeline error:", err); }
    }, 500);
  } catch (err) { console.error("Dashboard camera failed."); }
}

// --- NAVIGATION HANDLERS ---
document.getElementById('btn-enter-workout').addEventListener('click', () => {
  if (dashboardStream) dashboardStream.getTracks().forEach(t => t.stop());
  clearInterval(streamLoopInterval);
  window.location.href = '/workout.html';
});

document.getElementById('btn-logout').addEventListener('click', () => {
  if (wizardStream) wizardStream.getTracks().forEach(t => t.stop());
  if (dashboardStream) dashboardStream.getTracks().forEach(t => t.stop());
  clearInterval(streamLoopInterval);
  sessionStorage.clear();
  window.location.href = '/index.html';
});