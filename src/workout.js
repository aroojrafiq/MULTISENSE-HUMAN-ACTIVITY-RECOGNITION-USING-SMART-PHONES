import "../style.css";

// 1. Load the Prescribed Video from SessionStorage
const embedPlayer = document.getElementById('youtube-embed-player');
const routineHeader = document.getElementById('workout-routine-header');

const videoId = sessionStorage.getItem("assigned_video_id") || "LhL5SNZfnQs";
routineHeader.innerText = sessionStorage.getItem("assigned_routine_title") || "Active Fitness Routine";

// Set YouTube source
// MUST have enablejsapi=1 for remote controls to work!
embedPlayer.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&enablejsapi=1`;

// 2. DOM Elements for Sensor Logs
const elState = document.getElementById('sensor-state');
const elMag = document.getElementById('sensor-mag');
const elX = document.getElementById('sensor-x');
const elY = document.getElementById('sensor-y');
const elZ = document.getElementById('sensor-z');

// 3. Live Polling Function (Pulls data from FastAPI)
async function fetchLivePhoneSensors() {
  try {
    const response = await fetch('http://127.0.0.1:8000/api/sensor/latest');
    const data = await response.json();

    // Update the UI with the live numbers
    elX.innerText = data.x.toFixed(2);
    elY.innerText = data.y.toFixed(2);
    elZ.innerText = data.z.toFixed(2);
    elMag.innerText = data.magnitude.toFixed(2);
    
    elState.innerText = data.state;

    // Change colors based on the 6 UCI HAR classes
    const stateText = data.state;
    elState.innerText = stateText;

    if (stateText.includes("WALKING")) {
      elState.className = "text-xs font-black text-[#1D9E75]"; // Green for Walking
    } else if (stateText.includes("UPSTAIRS") || stateText.includes("DOWNSTAIRS")) {
      elState.className = "text-xs font-black text-amber-500"; // Orange for Stairs
    } else if (stateText.includes("LAYING")) {
      elState.className = "text-xs font-black text-[#8B5CF6]"; // Purple for Laying
    } else if (stateText.includes("STANDING")) {
      elState.className = "text-xs font-black text-[#2563EB]"; // Blue for Standing
    } else {
      elState.className = "text-xs font-black text-[#0F172A]"; // Dark Slate for Sitting
    }

  } catch (err) {
    console.error("Waiting for sensor stream...");
  }
}

// Check the backend for new phone data every 500ms
setInterval(fetchLivePhoneSensors, 500);

// 4. Navigation & Voice Farewell
document.getElementById('btn-complete-workout').addEventListener('click', async () => {
    try {
        await fetch('http://127.0.0.1:8000/api/speak', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: "Workout complete. Routing to feedback journal." })
        });
    } catch (e) { console.error("Voice server unreachable."); }

    // Shut down the camera securely
    if (gestureStream) gestureStream.getTracks().forEach(t => t.stop());
    
    // THE FIX: Route to the new feedback page!
    window.location.href = '/feedback.html';
});
// ==========================================
// 🛡️ VIVA DEFENSE ML BATCH ANALYSIS BUTTON
// ==========================================

// 1. Create the button element (This was missing!)
const btnRunML = document.createElement('button');
btnRunML.className = "w-full mt-4 bg-[#0F172A] hover:bg-[#1E293B] text-white font-bold text-[10px] uppercase tracking-widest px-4 py-3 rounded-xl shadow-md transition cursor-pointer flex justify-center items-center gap-2";
btnRunML.innerHTML = `<span>▶ RUN BATCH ML ANALYSIS</span> <div id="ml-spinner" class="hidden w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>`;

// 2. Append the button to the Matrix Box
const defenseMatrix = document.querySelector('.bg-white.border.border-\\[\\#E2E8F0\\].p-6.rounded-2xl.shadow-sm.flex-1');
if (defenseMatrix) {
    defenseMatrix.appendChild(btnRunML);
}

// 3. The Sleek Toast Notification Function
function showToast(message, isSuccess = true) {
    const toast = document.createElement('div');
    toast.className = `fixed bottom-8 right-8 px-6 py-4 rounded-xl shadow-2xl font-bold text-sm transform transition-all duration-500 translate-y-10 opacity-0 z-50 flex items-center space-x-3 ${isSuccess ? 'bg-[#1D9E75] text-white' : 'bg-red-500 text-white'}`;
    toast.innerHTML = `<span>${isSuccess ? '✅' : '❌'}</span> <span>${message}</span>`;
    
    document.body.appendChild(toast);
    
    // Trigger slide-in animation
    requestAnimationFrame(() => {
        toast.classList.remove('translate-y-10', 'opacity-0');
    });

    // Remove after 4 seconds
    setTimeout(() => {
        toast.classList.add('translate-y-10', 'opacity-0');
        setTimeout(() => toast.remove(), 500); 
    }, 4000);
}

// 4. The Click Event Logic
btnRunML.addEventListener('click', async () => {
    const spinner = document.getElementById('ml-spinner');
    spinner.classList.remove('hidden');
    btnRunML.disabled = true;
    
    try {
        const res = await fetch('http://127.0.0.1:8000/api/run-ml-batch');
        const data = await res.json();
        
        if (data.status === "success") {
            // Update the UI metric
            document.querySelector('.text-sm.font-black.text-\\[\\#1D9E75\\]').innerText = data.accuracy;
            // Trigger beautiful toast
            showToast(`Batch Analysis Complete! Evaluated ${data.samples_tested} test samples.`, true);
        } else {
            showToast(`Error: ${data.message}`, false);
        }
    } catch (err) {
        showToast("Failed to connect to the backend ML pipeline.", false);
    } finally {
        spinner.classList.add('hidden');
        btnRunML.disabled = false;
    }
});
// ==========================================
// 🖐️ LIVE OPTICAL GESTURE PIPELINE
// ==========================================
const hiddenCam = document.getElementById('hidden-gesture-cam');
const gestureDisplay = document.getElementById('gesture-display');
const gestureBadge = document.getElementById('gesture-badge');
const gestureSpinner = document.getElementById('gesture-spinner');

let gestureStream = null;

// YouTube Remote Control Function
function controlYouTube(command, value = null) {
    let msg = { "event": "command", "func": command, "args": value ? [value] : [] };
    embedPlayer.contentWindow.postMessage(JSON.stringify(msg), "*");
}

async function startGestureEngine() {
    try {
        // Start hidden webcam
        gestureStream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 } });
        hiddenCam.srcObject = gestureStream;
        
        gestureSpinner.classList.add('hidden');
        gestureDisplay.classList.remove('hidden');

        const canvas = document.createElement('canvas');
        canvas.width = 320; canvas.height = 240;
        const ctx = canvas.getContext('2d');

        // Loop every 500ms
        setInterval(async () => {
            ctx.drawImage(hiddenCam, 0, 0, 320, 240);
            const b64Image = canvas.toDataURL('image/jpeg');

            try {
                const res = await fetch('http://127.0.0.1:8000/api/workout/process-gesture', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ image_base64: b64Image })
                });
                
                const data = await res.json();
                
                if (data.status === "success") {
                    // Update the image to show the green dots drawn by Python!
                    if (data.image) gestureDisplay.src = data.image;

                    if (data.gesture !== "NO HAND" && data.gesture !== "UNKNOWN") {
                        gestureBadge.innerText = data.gesture;
                        gestureBadge.className = "text-[10px] font-black px-3 py-1 rounded-full text-white tracking-widest bg-[#8B5CF6] shadow-md";
                        
                        // 🎮 EXECUTE ALL 5 YOUTUBE COMMANDS!
                        switch(data.gesture) {
                            case "THUMBS_UP": controlYouTube('playVideo'); break;
                            case "OPEN_PALM": controlYouTube('pauseVideo'); break;
                            case "FIST":      controlYouTube('mute'); break;
                            case "POINTING":  controlYouTube('seekTo', 10); break; // Skips to 10 seconds
                            case "OK_SIGN":   controlYouTube('seekTo', 0); break;  // Restarts to 0 seconds
                        }
                    } else {
                        gestureBadge.innerText = "SCANNING...";
                        gestureBadge.className = "text-[10px] font-black px-3 py-1 rounded-full bg-gray-100 text-[#64748B] tracking-widest border border-[#E2E8F0]";
                    }
                }
            } catch (err) { }
        }, 500);

    } catch (err) {
        gestureSpinner.innerText = "Camera access denied.";
    }
}

// Start the engine!
startGestureEngine();
// ==========================================
// 🎙️ LIVE VOICE COMMAND ENGINE (WEB SPEECH)
// ==========================================
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition) {
    const recognition = new SpeechRecognition();
    recognition.continuous = true; // Keep listening in the background
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
        const last = event.results.length - 1;
        // Get the spoken words and make them lowercase
        const command = event.results[last][0].transcript.toLowerCase();
        console.log("🗣️ Voice Intercepted:", command);

        // Map spoken words to YouTube Commands!
        if (command.includes('play') || command.includes('start')) {
            controlYouTube('playVideo');
            showToast('Voice Command: PLAY 🔊', true);
        } else if (command.includes('pause') || command.includes('stop')) {
            controlYouTube('pauseVideo');
            showToast('Voice Command: PAUSE 🔊', true);
        } else if (command.includes('mute') || command.includes('quiet')) {
            controlYouTube('mute');
            showToast('Voice Command: MUTE 🔊', true);
        } else if (command.includes('skip') || command.includes('forward')) {
            controlYouTube('seekTo', 10);
            showToast('Voice Command: SKIP 🔊', true);
        } else if (command.includes('reset') || command.includes('restart')) {
            controlYouTube('seekTo', 0);
            showToast('Voice Command: RESET 🔊', true);
        }
    };

    recognition.onerror = (e) => { console.log("Mic error:", e.error); };
    recognition.onend = () => { recognition.start(); }; // Auto-restart if it goes to sleep
    
    // Start listening immediately!
    recognition.start();
    console.log("🎙️ Voice Engine Active...");
} else {
    console.warn("Speech Recognition not supported in this browser.");
}