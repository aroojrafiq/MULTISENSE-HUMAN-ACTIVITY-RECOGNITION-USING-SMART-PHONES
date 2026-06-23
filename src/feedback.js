import "../style.css";

const hiddenCam = document.getElementById('feedback-cam');
const displayImg = document.getElementById('feedback-display');
const spinner = document.getElementById('feedback-spinner');
const moodBadge = document.getElementById('mood-badge');
const journalText = document.getElementById('journal-text');

let feedbackStream = null;

// 1. Trigger the AI Voice Greeting
async function triggerGreeting() {
    try {
        await fetch('http://127.0.0.1:8000/api/speak', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: "Workout complete. How are you feeling? Please log your notes while I analyze your physical strain." })
        });
    } catch (e) { console.log("Voice server unreachable."); }
}

// 2. Start Mood Strain Camera
async function startMoodEngine() {
    try {
        feedbackStream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 320 } });
        hiddenCam.srcObject = feedbackStream;
        
        spinner.classList.add('hidden');
        displayImg.classList.remove('hidden');

        const canvas = document.createElement('canvas');
        canvas.width = 320; canvas.height = 320;
        const ctx = canvas.getContext('2d');

        setInterval(async () => {
            ctx.drawImage(hiddenCam, 0, 0, 320, 320);
            const b64Image = canvas.toDataURL('image/jpeg');

            try {
                const res = await fetch('http://127.0.0.1:8000/api/feedback/process-expression', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: "user", password: "pwd", image_base64: b64Image })
                });
                
                const data = await res.json();
                
                if (data.status === "success") {
                    if (data.image) displayImg.src = data.image;
                    
                    let score = "5/10";
                    let colorClass = "bg-[#2563EB]"; 
                    
                    if (data.mood === "HAPPY") { score = "10/10"; colorClass = "bg-[#1D9E75]"; } 
                    else if (data.mood === "STRAINED") { score = "1/10"; colorClass = "bg-red-500"; } 
                    else if (data.mood === "SHOCKED") { score = "N/A"; colorClass = "bg-purple-500"; }
                    
                    moodBadge.innerText = `MOOD: ${data.mood} | RATING: ${score}`;
                    moodBadge.className = `px-4 py-2 ${colorClass} text-white rounded-full font-black text-xs tracking-widest shadow-md`;
                }
            } catch (err) { }
        }, 500);

    } catch (err) { spinner.innerText = "Camera access denied."; }
}

// 3. Save & Exit
document.getElementById('btn-save-exit').addEventListener('click', async () => {
    if (feedbackStream) feedbackStream.getTracks().forEach(t => t.stop());
    
    try {
        await fetch('http://127.0.0.1:8000/api/speak', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: "Log saved securely. Enjoy your recovery, and see you next time!" })
        });
    } catch (e) { }

    sessionStorage.clear();
    window.location.href = '/index.html';
});

// Launch on page load
triggerGreeting();
startMoodEngine();