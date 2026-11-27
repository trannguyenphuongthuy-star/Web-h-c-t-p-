// ======================================
// 1. CÁC KHÓA LƯU TRỮ
// ======================================

const LESSON_KEYS = [
    "app_completed_lessons_list",
    "completedLessons",
    "learning_completed_lessons_v3",
    "learning_completed_lessons_v2"
];

const SCORE_KEY = "gameTotalScore";
const TOPIC_KEY = "app_completed_topics_list";

const GARDEN_CYCLES_KEY = "gardenCycles";
const GARDEN_WATER_KEY = "gardenWater";
const GARDEN_GROWTH_KEY = "gardenGrowthLevel";
const POMODORO_STATE_KEY = "app_pomodoro_state_v1";
const MAX_GARDEN_LEVEL = 100;

// Kho lưu trữ dự phòng trên RAM nếu streak.js chưa kịp nạp
const localFallbackMemory = {};

function getStorage() {
    if (window.appStorage) return window.appStorage;
    // Kiểm tra nếu đã đăng nhập từ trước
    if (localStorage.getItem("app_last_visit_date") !== null) {
        return localStorage;
    }
    return {
        getItem: (k) => (k in localFallbackMemory ? localFallbackMemory[k] : null),
        setItem: (k, v) => { localFallbackMemory[k] = String(v); },
        removeItem: (k) => { delete localFallbackMemory[k]; }
    };
}

function isUserLoggedIn() {
    if (typeof window.isUserLoggedIn === "function" && window.isUserLoggedIn()) {
        return true;
    }
    return localStorage.getItem("app_last_visit_date") !== null;
}
function getStoredNumber(key) {
    const raw = getStorage().getItem(key);
    const value = Number(raw);
    return Number.isFinite(value) && value >= 0 ? value : 0;
}

function setStoredNumber(key, value) {
    getStorage().setItem(key, String(value));
}

// ======================================
// 2. ÂM THANH (CHUÔNG HẾT GIỜ & NƯỚC RƠI / LÁ ĐẤT CHUYỂN ĐỘNG)
// ======================================

let audioCtx = null;

function unlockAudio() {
    try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;
        if (!audioCtx) {
            audioCtx = new AudioContextClass();
        }
        if (audioCtx.state === "suspended") {
            audioCtx.resume();
        }
    } catch {}
}

// Chuông báo khi hết thời gian học hoặc nghỉ
function playAlarmSound(type = "study") {
    try {
        unlockAudio();
        if (!audioCtx) return;

        const notes = type === "study"
            ? [
                { freq: 523.25, time: 0.0, duration: 0.25 },
                { freq: 659.25, time: 0.18, duration: 0.25 },
                { freq: 783.99, time: 0.36, duration: 0.25 },
                { freq: 1046.50, time: 0.54, duration: 0.65 }
            ]
            : [
                { freq: 783.99, time: 0.0, duration: 0.22 },
                { freq: 659.25, time: 0.2, duration: 0.22 },
                { freq: 523.25, time: 0.4, duration: 0.5 }
            ];

        const now = audioCtx.currentTime;
        notes.forEach((note) => {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = "triangle";
            osc.frequency.setValueAtTime(note.freq, now + note.time);

            gain.gain.setValueAtTime(0.001, now + note.time);
            gain.gain.exponentialRampToValueAtTime(0.35, now + note.time + 0.03);
            gain.gain.exponentialRampToValueAtTime(0.001, now + note.time + note.duration);

            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(now + note.time);
            osc.stop(now + note.time + note.duration + 0.05);
        });
    } catch {}
}

// Âm thanh sinh động khi tưới nước: tiếng giọt nước rơi + tiếng đất & lá xào xạc
function playWaterAndPlantSound() {
    try {
        unlockAudio();
        if (!audioCtx) return;
        const now = audioCtx.currentTime;

        // 1. Tiếng giọt nước rơi tí tách (tần số trượt nhanh tạo âm "tõm")
        const dropOsc = audioCtx.createOscillator();
        const dropGain = audioCtx.createGain();
        dropOsc.type = "sine";
        dropOsc.frequency.setValueAtTime(420, now + 0.28);
        dropOsc.frequency.exponentialRampToValueAtTime(1150, now + 0.46);

        dropGain.gain.setValueAtTime(0.001, now + 0.28);
        dropGain.gain.exponentialRampToValueAtTime(0.4, now + 0.33);
        dropGain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);

        dropOsc.connect(dropGain);
        dropGain.connect(audioCtx.destination);
        dropOsc.start(now + 0.28);
        dropOsc.stop(now + 0.55);

        // 2. Tiếng đất thấm nước & lá cây rung xào xạc (Filtered White Noise)
        const bufferSize = Math.floor(audioCtx.sampleRate * 0.65);
        const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }

        const whiteNoise = audioCtx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;

        const filter = audioCtx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(900, now + 0.38);
        filter.Q.setValueAtTime(1.8, now + 0.38);

        const rustleGain = audioCtx.createGain();
        rustleGain.gain.setValueAtTime(0.001, now + 0.38);
        rustleGain.gain.linearRampToValueAtTime(0.22, now + 0.52);
        rustleGain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);

        whiteNoise.connect(filter);
        filter.connect(rustleGain);
        rustleGain.connect(audioCtx.destination);

        whiteNoise.start(now + 0.38);
        whiteNoise.stop(now + 1.02);

        // 3. Âm thanh nảy mầm tươi vui nhẹ nhàng
        [587.33, 880].forEach((freq, idx) => {
            const chime = audioCtx.createOscillator();
            const cGain = audioCtx.createGain();
            chime.type = "triangle";
            chime.frequency.setValueAtTime(freq, now + 0.5 + idx * 0.12);
            cGain.gain.setValueAtTime(0.001, now + 0.5 + idx * 0.12);
            cGain.gain.exponentialRampToValueAtTime(0.2, now + 0.53 + idx * 0.12);
            cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.8 + idx * 0.12);
            chime.connect(cGain);
            cGain.connect(audioCtx.destination);
            chime.start(now + 0.5 + idx * 0.12);
            chime.stop(now + 0.85 + idx * 0.12);
        });
    } catch {}
}

// ======================================
// 3. CẬP NHẬT THỐNG KÊ
// ======================================

function updateProgress() {
    const completedLessons = typeof window.getCompletedLessonIds === "function"
        ? window.getCompletedLessonIds().length
        : 0;

    const completedTopics = typeof window.getCompletedTopicIds === "function"
        ? window.getCompletedTopicIds().length
        : 0;

    const streak = typeof window.getCurrentStreak === "function"
        ? window.getCurrentStreak()
        : 0;

    const totalScore = getStoredNumber(SCORE_KEY);

    const lessonEl = document.getElementById("completedLessons");
    const streakEl = document.getElementById("streakNumber");
    const scoreEl = document.getElementById("totalScore");
    const topicEl = document.getElementById("completedTopics");

    if (lessonEl) lessonEl.textContent = completedLessons;
    if (streakEl) streakEl.textContent = streak;
    if (scoreEl) scoreEl.textContent = totalScore;
    if (topicEl) topicEl.textContent = completedTopics;

    gardenCycles = getStoredNumber(GARDEN_CYCLES_KEY);
    gardenWater = getStoredNumber(GARDEN_WATER_KEY);
    gardenGrowth = Math.min(getStoredNumber(GARDEN_GROWTH_KEY), MAX_GARDEN_LEVEL);
    updateGarden();
}

// ======================================
// 4. KHU VƯỜN MẦM XANH (100 CẤP ĐỘ)
// ======================================

let gardenCycles = 0;
let gardenWater = 0;
let gardenGrowth = 0;
let currentLanguage = localStorage.getItem("language") || "vi";

function getPlantStageInfo(level) {
    if (level <= 0) {
        return {
            emoji: "🌰",
            name: "Hạt giống nhỏ",
            message: "Hãy hoàn thành phiên học từ 25 phút để nhận giọt nước đầu tiên!",
            nameEn: "Little Seed",
            messageEn: "Complete a 25+ min study session to earn your first water drop!"
        };
    }
    if (level < 20) {
        return {
            emoji: "🌱",
            name: "Mầm non nhú đất",
            message: "Mầm xanh đang vươn lên từng chút sau mỗi giọt nước!",
            nameEn: "Tiny Sprout",
            messageEn: "Your little sprout is rising with every water drop!"
        };
    }
    if (level < 45) {
        return {
            emoji: "🌿",
            name: "Chồi non xanh tươi",
            message: "Lá non đang xòe rộng, tiếp tục chăm sóc nhé!",
            nameEn: "Fresh Young Shoot",
            messageEn: "Young leaves are opening up, keep going!"
        };
    }
    if (level < 75) {
        return {
            emoji: "🪴",
            name: "Cây non khỏe mạnh",
            message: "Thân cây đã cứng cáp hơn rất nhiều rồi!",
            nameEn: "Healthy Young Plant",
            messageEn: "Your plant is growing stronger every day!"
        };
    }
    if (level < 100) {
        return {
            emoji: "🌲",
            name: "Cây lớn sum suê",
            message: "Sắp chạm mốc 100 cấp độ cây trưởng thành rồi!",
            nameEn: "Lush Growing Tree",
            messageEn: "Almost at level 100 for a fully grown tree!"
        };
    }
    return {
        emoji: "🌳",
        name: "Cây xanh trưởng thành",
        message: "Thành quả tuyệt vời sau 100 cấp độ kiên trì!",
        nameEn: "Fully Grown Tree",
        messageEn: "Amazing achievement after 100 levels of dedication!"
    };
}

function updateGarden() {
    const level = Math.min(Math.max(gardenGrowth, 0), MAX_GARDEN_LEVEL);
    const stage = getPlantStageInfo(level);
    const percent = Math.round((level / MAX_GARDEN_LEVEL) * 100);

    const plantEl = document.getElementById("plant");
    if (plantEl) {
        plantEl.textContent = stage.emoji;
        // Cây nhích lớn dần theo từng cấp độ từ 0.85 đến 1.35
        const baseScale = 0.85 + (level / MAX_GARDEN_LEVEL) * 0.5;
        plantEl.style.setProperty("--plant-scale", baseScale.toFixed(3));
        plantEl.style.transform = `scale(${baseScale.toFixed(3)})`;
    }

    document.getElementById("plantName").textContent =
        currentLanguage === "en" ? stage.nameEn : stage.name;

    document.getElementById("message").textContent =
        currentLanguage === "en" ? stage.messageEn : stage.message;

    document.getElementById("percent").textContent = percent + "%";
    document.getElementById("fill").style.width = percent + "%";

    document.getElementById("sessions").textContent = gardenCycles;
    document.getElementById("water").textContent = gardenWater + " 💧";
    document.getElementById("level").textContent = level + "/100";

    const waterCard = document.getElementById("waterCard");
    const waterLabel = document.getElementById("waterLabel");
    if (gardenWater > 0) {
        waterCard.classList.add("has-water");
        waterLabel.textContent = currentLanguage === "en" ? "Tap to water!" : "Bấm để tưới!";
    } else {
        waterCard.classList.remove("has-water");
        waterLabel.textContent = currentLanguage === "en" ? "Water Drops" : "Giọt nước";
    }

    const rewardEl = document.getElementById("reward");
    if (level >= MAX_GARDEN_LEVEL) {
        rewardEl.style.display = "block";
        rewardEl.textContent = currentLanguage === "en"
            ? "🎉 Congratulations! Your tree reached Level 100 and is fully grown!"
            : "🎉 Chúc mừng! Em đã đạt cấp 100 và nuôi dưỡng thành công cây xanh trưởng thành!";
    } else if (gardenWater > 0) {
        rewardEl.style.display = "block";
        rewardEl.textContent = currentLanguage === "en"
            ? `💧 You have ${gardenWater} water drop(s)! Tap the Water Drop box to water your plant.`
            : `💧 Em đang có ${gardenWater} giọt nước! Hãy bấm vào ô Giọt nước để tưới cho cây nhé.`;
    } else {
        rewardEl.style.display = "none";
    }
}

// Hoàn thành 1 phiên học: luôn tăng Chu trình (+1), chỉ tăng Giọt nước (+1) nếu đặt >= 25 phút
function rewardStudySession(studyMinutes) {
    gardenCycles++;
    setStoredNumber(GARDEN_CYCLES_KEY, gardenCycles);

    if (studyMinutes >= 25) {
        gardenWater++;
        setStoredNumber(GARDEN_WATER_KEY, gardenWater);
    }

    updateGarden();
    if (typeof window.syncProgressToCloud === "function") {
        window.syncProgressToCloud(true);
    }
}

// Bấm vào ô Giọt nước -> Giọt nước rơi xuống -> Mầm non rung lá, nhú lớn & phát âm thanh
function waterPlant() {
    if (gardenWater <= 0) return;

    gardenWater--;
    if (gardenGrowth < MAX_GARDEN_LEVEL) {
        gardenGrowth++;
    }

    setStoredNumber(GARDEN_WATER_KEY, gardenWater);
    setStoredNumber(GARDEN_GROWTH_KEY, gardenGrowth);

    // Phát âm thanh nước rơi & đất lá chuyển động
    playWaterAndPlantSound();

    // Hiệu ứng giọt nước rơi xuống
    const dropEl = document.getElementById("fallingDrop");
    if (dropEl) {
        dropEl.classList.remove("animate");
        void dropEl.offsetWidth;
        dropEl.classList.add("animate");
    }

    // Khi giọt nước chạm mầm cây -> cây lớn lên & lắc lư lá/đất
    setTimeout(() => {
        updateGarden();
        const plantEl = document.getElementById("plant");
        const gardenBox = document.querySelector(".garden-stage") || plantEl?.parentElement;

        if (plantEl) {
            plantEl.classList.remove("sprout-move");
            void plantEl.offsetWidth;
            plantEl.classList.add("sprout-move");
        }
        if (gardenBox) {
            gardenBox.classList.remove("soil-shake");
            void gardenBox.offsetWidth;
            gardenBox.classList.add("soil-shake");
        }
    }, 350);

    if (typeof window.syncProgressToCloud === "function") {
        window.syncProgressToCloud(false);
    }
}

// ======================================
// 5. ĐỒNG HỒ POMODORO
// ======================================

let timer = null;
let remainingSeconds = 25 * 60;
let plannedStudyMinutes = 25;
let endTime = null;

let currentMode = "study";
let isRunning = false;
let studyCompleted = false;

const clock = document.getElementById("clock");
const mode = document.getElementById("mode");
const statusText = document.getElementById("status");

const studyInput = document.getElementById("studyInput");
const breakInput = document.getElementById("breakInput");

const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");

function getStudyTime() {
    const value = Number(studyInput.value);
    return Math.max(1, Math.min(180, value || 25));
}

function getBreakTime() {
    const value = Number(breakInput.value);
    return Math.max(1, Math.min(60, value || 5));
}

function savePomodoroState() {
    // Chỉ lưu xuyên trang khi đã đăng nhập tài khoản; chế độ khách không lưu
    if (!isUserLoggedIn()) return;

    const state = {
        isRunning,
        currentMode,
        remainingSeconds,
        endTime,
        plannedStudyMinutes,
        studyMinutes: getStudyTime(),
        breakMinutes: getBreakTime(),
        studyCompleted
    };
    localStorage.setItem(POMODORO_STATE_KEY, JSON.stringify(state));
}

function displayTime() {
    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;

    clock.textContent =
        String(minutes).padStart(2, "0") +
        ":" +
        String(seconds).padStart(2, "0");
}

function updateMode() {
    if (currentLanguage === "en") {
        mode.textContent = currentMode === "study" ? "📚 Study Time" : "☕ Break Time";
    } else {
        mode.textContent = currentMode === "study" ? "📚 Thời gian học" : "☕ Thời gian nghỉ";
    }
}

function stopTimer() {
    clearInterval(timer);
    timer = null;
    isRunning = false;
    endTime = null;
}

function runTicker() {
    clearInterval(timer);
    timer = setInterval(() => {
        if (!isRunning || !endTime) return;

        const diff = Math.ceil((endTime - Date.now()) / 1000);
        if (diff > 0) {
            remainingSeconds = diff;
            displayTime();
        } else {
            remainingSeconds = 0;
            displayTime();
            finishTimer(true);
        }
    }, 300);
}

function startTimer() {
    if (isRunning) return;

    unlockAudio();

    const configuredStudy = getStudyTime();
    if (currentMode === "study" && remainingSeconds >= configuredStudy * 60) {
        plannedStudyMinutes = configuredStudy;
    }

    isRunning = true;
    endTime = Date.now() + remainingSeconds * 1000;

    studyInput.disabled = true;
    breakInput.disabled = true;

    statusText.textContent = currentMode === "study"
        ? (currentLanguage === "en" ? "Stay focused on your study!" : "Hãy tập trung học tập nhé!")
        : (currentLanguage === "en" ? "Take a break and relax!" : "Hãy nghỉ ngơi và thư giãn một chút!");

    savePomodoroState();
    runTicker();
}

function finishTimer(playAudio = true) {
    const finishedMode = currentMode;
    // Lấy số phút học thực tế từ plannedStudyMinutes hoặc ô nhập studyInput
    const completedMinutes = Math.max(plannedStudyMinutes || 0, getStudyTime());
    stopTimer();

    if (playAudio) {
        playAlarmSound(finishedMode);
    }

    if (finishedMode === "study") {
        studyCompleted = true;
        currentMode = "break";
        remainingSeconds = getBreakTime() * 60;

        updateMode();
        displayTime();
        startBtn.textContent = currentLanguage === "en" ? "▶ Start Break" : "▶ Bắt đầu nghỉ";
        savePomodoroState();

        // Cộng +1 Chu trình và cộng +1 Giọt nước nếu thời gian học >= 25 phút
        gardenCycles = getStoredNumber(GARDEN_CYCLES_KEY) + 1;
        setStoredNumber(GARDEN_CYCLES_KEY, gardenCycles);

        if (completedMinutes >= 25) {
            gardenWater = getStoredNumber(GARDEN_WATER_KEY) + 1;
            setStoredNumber(GARDEN_WATER_KEY, gardenWater);

            statusText.textContent = currentLanguage === "en"
                ? "🎉 Study session completed! +1 Cycle & +1 Water Drop 💧. Tap it to water your plant!"
                : "🎉 Hoàn thành phiên học! +1 Chu trình & +1 Giọt nước 💧. Bấm vào ô Giọt nước để tưới cây nhé!";
        } else {
            statusText.textContent = currentLanguage === "en"
                ? "🎉 Study cycle completed! (Set at least 25 mins to earn a water drop)."
                : "🎉 Đã xong 1 chu trình học! (Đặt từ 25 phút trở lên để nhận thêm giọt nước nhé).";
        }

        updateGarden();
        if (typeof window.syncProgressToCloud === "function") {
            window.syncProgressToCloud(true);
        }

    } else {
        // Kết thúc giờ nghỉ -> KHÔNG cộng giọt nước và KHÔNG cộng chu trình
        currentMode = "study";
        remainingSeconds = getStudyTime() * 60;

        updateMode();
        displayTime();

        studyInput.disabled = false;
        breakInput.disabled = false;

        startBtn.textContent = currentLanguage === "en" ? "▶ Start" : "▶ Bắt đầu";

        statusText.textContent = studyCompleted
            ? (currentLanguage === "en" ? "🌱 Break finished! Ready for your next study cycle!" : "🌱 Hết giờ nghỉ! Sẵn sàng cho chu trình học tập tiếp theo!")
            : (currentLanguage === "en" ? "Get ready for the next session!" : "Hãy sẵn sàng cho phiên học tiếp theo!");

        studyCompleted = false;
        savePomodoroState();
    }
}

function pauseTimer() {
    if (!isRunning) return;

    if (endTime) {
        remainingSeconds = Math.max(1, Math.ceil((endTime - Date.now()) / 1000));
    }
    stopTimer();
    displayTime();
    savePomodoroState();

    statusText.textContent = currentLanguage === "en"
        ? "Timer paused. Click Start to resume."
        : "Đồng hồ đã tạm dừng. Bạn có thể tiếp tục khi sẵn sàng.";
}

function resetTimer() {
    stopTimer();

    currentMode = "study";
    studyCompleted = false;

    studyInput.value = 25;
    breakInput.value = 5;
    plannedStudyMinutes = 25;
    remainingSeconds = 25 * 60;

    studyInput.disabled = false;
    breakInput.disabled = false;

    startBtn.textContent = currentLanguage === "en" ? "▶ Start" : "▶ Bắt đầu";

    localStorage.removeItem(POMODORO_STATE_KEY);

    updateMode();
    displayTime();

    statusText.textContent = currentLanguage === "en"
        ? "Timer reset. Start a new study session!"
        : "Đồng hồ đã được đặt lại. Hãy bắt đầu phiên học mới!";
}

function restorePomodoroState() {
    if (!isUserLoggedIn()) {
        resetTimer();
        return;
    }

    const raw = localStorage.getItem(POMODORO_STATE_KEY);
    if (!raw) {
        resetTimer();
        return;
    }

    try {
        const state = JSON.parse(raw);
        if (state.studyMinutes) studyInput.value = state.studyMinutes;
        if (state.breakMinutes) breakInput.value = state.breakMinutes;

        currentMode = state.currentMode || "study";
        plannedStudyMinutes = state.plannedStudyMinutes || getStudyTime();
        studyCompleted = !!state.studyCompleted;

        if (state.isRunning && state.endTime) {
            const diff = Math.ceil((state.endTime - Date.now()) / 1000);
            if (diff > 0) {
                isRunning = true;
                endTime = state.endTime;
                remainingSeconds = diff;
                studyInput.disabled = true;
                breakInput.disabled = true;

                updateMode();
                displayTime();
                statusText.textContent = currentMode === "study"
                    ? (currentLanguage === "en" ? "Stay focused on your study!" : "Hãy tập trung học tập nhé!")
                    : (currentLanguage === "en" ? "Take a break and relax!" : "Hãy nghỉ ngơi và thư giãn một chút!");
                runTicker();
            } else {
                remainingSeconds = 0;
                updateMode();
                displayTime();
                finishTimer(true);
            }
        } else {
            isRunning = false;
            endTime = null;
            remainingSeconds = Number.isFinite(state.remainingSeconds) ? state.remainingSeconds : getStudyTime() * 60;

            const isPausedMidway = (currentMode === "study" && remainingSeconds < getStudyTime() * 60) ||
                                   (currentMode === "break" && remainingSeconds < getBreakTime() * 60);

            studyInput.disabled = isPausedMidway;
            breakInput.disabled = isPausedMidway;
            startBtn.textContent = currentMode === "break"
                ? (currentLanguage === "en" ? "▶ Start Break" : "▶ Bắt đầu nghỉ")
                : (currentLanguage === "en" ? "▶ Start" : "▶ Bắt đầu");

            updateMode();
            displayTime();
            if (isPausedMidway) {
                statusText.textContent = currentLanguage === "en"
                    ? "Timer paused. Click Start to resume."
                    : "Đồng hồ đã tạm dừng. Bạn có thể tiếp tục khi sẵn sàng.";
            }
        }
    } catch {
        resetTimer();
    }
}

// ======================================
// 6. SỰ KIỆN NÚT BẤM & ĐỒNG BỘ
// ======================================

startBtn.addEventListener("click", startTimer);
pauseBtn.addEventListener("click", pauseTimer);
resetBtn.addEventListener("click", resetTimer);
document.getElementById("waterCard").addEventListener("click", waterPlant);

studyInput.addEventListener("change", () => {
    if (!isRunning && currentMode === "study") {
        plannedStudyMinutes = getStudyTime();
        remainingSeconds = plannedStudyMinutes * 60;
        displayTime();
        savePomodoroState();
    }
});

breakInput.addEventListener("change", () => {
    if (!isRunning && currentMode === "break") {
        remainingSeconds = getBreakTime() * 60;
        displayTime();
        savePomodoroState();
    }
});

window.addEventListener("progressUpdated", () => {
    updateProgress();
});

window.addEventListener("userLoggedOut", () => {
    resetTimer();
    updateProgress();
});

window.addEventListener("storage", (event) => {
    if (
        event.key === null ||
        event.key === "progressUpdated" ||
        LESSON_KEYS.includes(event.key) ||
        event.key === SCORE_KEY ||
        event.key === TOPIC_KEY ||
        event.key === "app_unified_streak"
    ) {
        updateProgress();
    }
});

document.addEventListener("DOMContentLoaded", () => {

    changeLanguage(currentLanguage);
    updateProgress();
    restorePomodoroState();
});

function changeLanguage(lang) {
    const translations = {
        vi: {
            logo: "Học Tập",
            home: "Trang Chủ",
            learning: "Trung Tâm Học Tập",
            sign: "Phòng luyện phát âm",
            games: "Trò Chơi",
            progress: "Tiến Độ",
            resource: "Tài Nguyên",

            title: "📊 Tiến Độ Học Tập",
            subtitle: "Theo dõi hành trình học tập và những thành quả mà em đã đạt được!",
            lessons: "Bài học hoàn thành",
            streak: "Chuỗi ngày hoạt động",
            streakNote: "Ngày có hoạt động học tập",
            score: "Tổng điểm",
            scoreNote: "Điểm tích lũy từ trò chơi",
            topics: "Chủ đề hoàn thành",
            topicNote: "Phòng luyện phát âm",

            garden: "🌳 Khu vườn của em",
            gardenSub: "Tưới nước sau mỗi chu trình học từ 25 phút để đạt 100 cấp độ.",
            progressInfo: "Tiến trình phát triển",
            sessions: "Chu trình",
            water: "Giọt nước",
            level: "Cấp độ",

            pomodoro: "⏱️ Thời gian học tập",
            pomodoroSub: "Tùy chỉnh thời gian phù hợp với em.",
            studyMode: "📚 Thời gian học",
            breakMode: "☕ Thời gian nghỉ",
            studyTime: "📖 Thời gian học (phút)",
            breakTime: "☕ Thời gian nghỉ (phút)",
            start: "▶ Bắt đầu",
            startBreak: "▶ Bắt đầu nghỉ",
            pause: "Ⅱ Tạm dừng",
            reset: "↻ Đặt lại",
            initialStatus: "Cài đặt thời gian và bắt đầu học tập nhé!",
            footer: "© 2026 Học Tập - Hành trình học tập của bạn 🌱"
        },
        en: {
            logo: "Learning",
            home: "Home",
            learning: "Learning Center",
            sign: "Pronunciation Practice",
            games: "Games",
            progress: "Progress",
            resource: "Resources",

            title: "📊 Learning Progress",
            subtitle: "Track your learning journey and achievements!",
            lessons: "Completed Lessons",
            streak: "Activity Days",
            streakNote: "Days with learning activities",
            score: "Total Score",
            scoreNote: "Points earned from games",
            topics: "Completed Topics",
            topicNote: "Pronunciation Practice",

            garden: "🌳 My Garden",
            gardenSub: "Water your plant after 25+ min study cycles to reach Level 100.",
            progressInfo: "Growth Progress",
            sessions: "Sessions",
            water: "Water Drops",
            level: "Level",

            pomodoro: "⏱️ Study Time",
            pomodoroSub: "Customize your study time.",
            studyMode: "📚 Study Time",
            breakMode: "☕ Break Time",
            studyTime: "📖 Study Time (minutes)",
            breakTime: "☕ Break Time (minutes)",
            start: "▶ Start",
            startBreak: "▶ Start Break",
            pause: "Ⅱ Pause",
            reset: "↻ Reset",
            initialStatus: "Set your time and start studying!",
            footer: "© 2026 Learning - Your learning journey 🌱"
        }
    };

    const t = translations[lang];
    if (!t) return;

    currentLanguage = lang;
    localStorage.setItem("language", lang);

    const setText = (id, value) => {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    };

    setText("logoText", t.logo);
    setText("menu-home", t.home);
    setText("menu-learning", t.learning);
    setText("menu-sign", t.sign);
    setText("menu-games", t.games);
    setText("menu-progress", t.progress);
    setText("menu-resource", t.resource);

    const pageH1 = document.querySelector(".page-title h1");
    const pageP = document.querySelector(".page-title p");
    if (pageH1) pageH1.textContent = t.title;
    if (pageP) pageP.textContent = t.subtitle;

    updateGarden();

    const statTitles = document.querySelectorAll(".stat-card h3");
    [t.lessons, t.streak, t.score, t.topics].forEach((value, i) => {
        if (statTitles[i]) statTitles[i].textContent = value;
    });

    const statNotes = document.querySelectorAll(".stat-card small");
    ["Trung Tâm Học Tập", t.streakNote, t.scoreNote, t.topicNote].forEach((value, i) => {
        if (statNotes[i]) {
            statNotes[i].textContent = lang === "en" && i === 0 ? "Learning Center" : value;
        }
    });

    const garden = document.querySelector(".garden-model");
    if (garden) {
        const gH2 = garden.querySelector("h2");
        const gSub = garden.querySelector(".sub");
        if (gH2) gH2.textContent = t.garden;
        if (gSub) gSub.textContent = t.gardenSub;
    }

    const progLabel = document.querySelector(".garden-progress-info span");
    if (progLabel) progLabel.textContent = t.progressInfo;

    const gardenLabels = document.querySelectorAll(".garden-stat span");
    if (gardenLabels[0]) gardenLabels[0].textContent = t.sessions;
    if (gardenLabels[2]) gardenLabels[2].textContent = t.level;

    const pomodoro = document.querySelector(".pomodoro-model");
    if (pomodoro) {
        const pH2 = pomodoro.querySelector("h2");
        const pSub = pomodoro.querySelector(".sub");
        if (pH2) pH2.textContent = t.pomodoro;
        if (pSub) pSub.textContent = t.pomodoroSub;
    }

    const studyLabel = document.querySelector('label[for="studyInput"]');
    const breakLabel = document.querySelector('label[for="breakInput"]');
    if (studyLabel) studyLabel.textContent = t.studyTime;
    if (breakLabel) breakLabel.textContent = t.breakTime;

    if (startBtn) startBtn.textContent = currentMode === "break" ? t.startBreak : t.start;
    if (pauseBtn) pauseBtn.textContent = t.pause;
    if (resetBtn) resetBtn.textContent = t.reset;

    if (mode) mode.textContent = currentMode === "study" ? t.studyMode : t.breakMode;

    if (!isRunning && statusText && (!endTime && remainingSeconds === getStudyTime() * 60)) {
        statusText.textContent = t.initialStatus;
    }

    const footerEl = document.querySelector("footer");
    if (footerEl) footerEl.textContent = t.footer;

    document.documentElement.lang = lang;
}

window.changeLanguage = changeLanguage;
function refreshGardenWaterUI() {
  const store = window.appStorage || localStorage;
  const isLoggedIn = typeof window.isUserLoggedIn === "function" && window.isUserLoggedIn();
  const rawWater = isLoggedIn
    ? localStorage.getItem("gardenWater")
    : store.getItem("gardenWater");

  const waterCount = Number(rawWater) || 0;

  const waterEl = document.getElementById("water");
  if (waterEl) {
    waterEl.textContent = `${waterCount} 💧`;
  }
}

document.addEventListener("DOMContentLoaded", refreshGardenWaterUI);
window.addEventListener("progressUpdated", refreshGardenWaterUI);
window.addEventListener("storage", refreshGardenWaterUI);