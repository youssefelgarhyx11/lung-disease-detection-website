const breathingCircle = document.getElementById('breathingCircle');
const breathingInstructions = document.getElementById('breathingInstructions');
const breatheInText = document.getElementById('breatheIn');
const holdBreathText = document.getElementById('holdBreath');
const breatheOutText = document.getElementById('breatheOut');
const progressBar = document.getElementById('progressBar');
const patternSelect = document.getElementById('patternSelect');
const cycleLengthInput = document.getElementById('cycleLength');
const targetCyclesInput = document.getElementById('targetCycles');
const completedCyclesElem = document.getElementById('completedCycles');
const targetCycleCountElem = document.getElementById('targetCycleCount');
const stopButton = document.getElementById('stopBreathingExercise');
const startButton = document.getElementById('startBreathingExercise');
const completionMessage = document.getElementById('completionMessage');

let inhaleTime = 4, holdTime = 4, exhaleTime = 4;
let cycleLength = 4;
let targetCycles = parseInt(targetCyclesInput.value);
let completedCycles = 0;
let isStopped = false;

targetCycleCountElem.textContent = targetCycles; 

patternSelect.addEventListener('change', updatePattern);

cycleLengthInput.addEventListener('input', debounce(updateCycleLength, 300));
targetCyclesInput.addEventListener('input', debounce(updateTargetCycles, 300));

startButton.addEventListener('click', () => {
    isStopped = false;
    completedCycles = 0;
    updateCycleCount();
    breathingInstructions.classList.remove('hidden');
    stopButton.classList.remove('hidden');
    startButton.classList.add('hidden');
    completionMessage.classList.add('hidden');
    startBreathingExercise();
});

stopButton.addEventListener('click', stopBreathingExercise);

function updatePattern() {
    const [inhale, hold, exhale] = patternSelect.value.split('-').map(Number);
    inhaleTime = inhale;
    holdTime = hold;
    exhaleTime = exhale;
}

function updateCycleLength() {
    cycleLength = parseInt(cycleLengthInput.value);
}

function updateTargetCycles() {
    targetCycles = parseInt(targetCyclesInput.value);
    targetCycleCountElem.textContent = targetCycles;
}

function updateCycleCount() {
    completedCyclesElem.textContent = completedCycles;
}

function startBreathingExercise() {
    if (isStopped || completedCycles >= targetCycles) {
        if (completedCycles >= targetCycles) {
            completionMessage.classList.remove('hidden');
        }
        stopBreathingExercise(); 
        return;
    }

    progressBar.style.width = '0%';
    breatheInText.classList.remove('hidden');
    holdBreathText.classList.add('hidden');
    breatheOutText.classList.add('hidden');

    gsap.to(breathingCircle, { scale: 1, opacity: 1, duration: inhaleTime, ease: "power1.inOut" });
    animateProgressBar(inhaleTime, '33%');

    setTimeout(() => {
        if (!isStopped) transitionToHold();
    }, inhaleTime * 1000);
}

function transitionToHold() {
    breatheInText.classList.add('hidden');
    holdBreathText.classList.remove('hidden');
    animateProgressBar(holdTime, '66%');

    setTimeout(() => {
        if (!isStopped) transitionToExhale();
    }, holdTime * 1000);
}

function transitionToExhale() {
    holdBreathText.classList.add('hidden');
    breatheOutText.classList.remove('hidden');
    gsap.to(breathingCircle, { scale: 0.5, opacity: 0, duration: exhaleTime, ease: "power1.inOut" });
    animateProgressBar(exhaleTime, '100%');

    setTimeout(() => {
        if (!isStopped) {
            completedCycles++;
            updateCycleCount();
            startBreathingExercise(); 
        }
    }, exhaleTime * 1000);
}

function stopBreathingExercise() {
    isStopped = true;
    stopButton.classList.add('hidden');
    startButton.classList.remove('hidden');
    breatheInText.classList.add('hidden');
    holdBreathText.classList.add('hidden');
    breatheOutText.classList.add('hidden');
    breathingInstructions.classList.add('hidden');
    gsap.to(breathingCircle, { scale: 0.5, opacity: 0, duration: 0.5, ease: "power1.inOut" });
}

function animateProgressBar(duration, width) {
    gsap.to(progressBar, { width: width, duration: duration, ease: "power1.inOut" });
}

function debounce(func, delay) {
    let timeout;
    return function(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), delay);
    };
}


        
        const lung = document.querySelector('#lungVisualization svg');

        function breathe() {
            gsap.to(lung, {
                duration: 2.5,
                scale: 1.05,
                transformOrigin: "center center",
                ease: "power1.inOut",
                yoyo: true,
                repeat: -1
            });
        }

        document.addEventListener('DOMContentLoaded', () => {
            gsap.from("header", {opacity: 0, y: -50, duration: 1, ease: "power3.out"});
            gsap.from("#lungVisualization", {opacity: 0, scale: 0.5, duration: 1, ease: "back.out(1.7)"});
            gsap.from("main > div:not(#lungVisualization)", {opacity: 0, y: 50, duration: 1, stagger: 0.3, ease: "power3.out"});
            
            breathe();
        });

        document.addEventListener('DOMContentLoaded', () => {
            document.getElementById('uploadForm').addEventListener('submit', async (e) => {
                e.preventDefault();
                const fileInput = document.getElementById('imageUpload');
                const file = fileInput.files[0];
                
                if (!file) {
                    alert('Please select a chest X-ray image file.');
                    return;
                }
        
                const formData = new FormData();
                formData.append('image', file);
        
            gsap.to("#uploadForm", {opacity: 0, y: 20, duration: 0.5});
            document.getElementById('loading').classList.remove('hidden');
            gsap.from("#loading", {opacity: 0, y: 20, duration: 0.5});
        
            gsap.to(lung, {
                duration: 1,
                attr: { fill: "url(#inflammationGradient)" },
                ease: "power2.inOut"
            });
        
            try {
                const response = await axios.post('/prediction', formData, {
                    headers: {
                        'Content-Type': 'multipart/form-data'
                    }
                });
        
                document.getElementById('resultText').textContent = response.data.result;
                document.getElementById('loading').classList.add('hidden');
                document.getElementById('result').classList.remove('hidden');
                gsap.from("#result", {opacity: 0, y: 20, duration: 0.5});
        
                gsap.to(lung, {
                    duration: 1,
                    attr: { fill: "url(#lungGradient)" },
                    ease: "power2.inOut"
                });
            } catch (error) {
                console.error('Error response:', error.response);
                alert('An error occurred while processing the image: ' + error.response.data.error);
                gsap.to("#uploadForm", {opacity: 1, y: 0, duration: 0.5});
            } finally {
                document.getElementById('loading').classList.add('hidden');
            }
        });
    });

        
        document.getElementById('imageUpload').addEventListener('change', (e) => {
            const fileName = e.target.files[0]?.name || '';
            const fileNameDisplay = document.querySelector('.text-sm.text-blue-300');
            fileNameDisplay.textContent = `Selected file: ${fileName}`;
            gsap.from(fileNameDisplay, {opacity: 0, y: 10, duration: 0.5});
        });
        
