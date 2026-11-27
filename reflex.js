// ==================================================
//                      REFLEX.JS
//   TRÒ CHƠI PHẢN XẠ ĐẬP MỤC TIÊU CHUI LÊN TỪ HỐ
// ==================================================
import { auth } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";

let currentLanguage = localStorage.getItem("language") || "vi";

const TOTAL_HOLES = 12;

// Nhóm 1 & 2 (Phản xạ thường & Phản xạ nhanh): Chữ cái & Con vật quen thuộc
const LETTERS_AND_ANIMALS = [
{ key: "A", emoji: "🅰️", labelVi: "Chữ A", labelEn: "Letter A", speakVi: "chữ a", speakEn: "A" },
    { key: "Ă", emoji: "🐹", labelVi: "Chữ Ă", labelEn: "Letter Ă", speakVi: "chữ ă", speakEn: "A" },
    { key: "Â", emoji: "🦔", labelVi: "Chữ Â", labelEn: "Letter Â", speakVi: "Chữ Â", speakEn: "A" },
    { key: "B", emoji: "🅱️", labelVi: "Chữ B", labelEn: "Letter B", speakVi: "chữ b", speakEn: "B" },
    { key: "C", emoji: "🐱", labelVi: "Chữ C", labelEn: "Letter C", speakVi: "chữ cờ", speakEn: "C" },
    { key: "Đ", emoji: "🦆", labelVi: "Chữ Đ", labelEn: "Letter Đ", speakVi: "chữ đ", speakEn: "D" },
    { key: "Ê", emoji: "🐧", labelVi: "Chữ Ê", labelEn: "Letter Ê", speakVi: "chữ ê", speakEn: "E" },
    { key: "Ô", emoji: "🦉", labelVi: "Chữ Ô", labelEn: "Letter Ô", speakVi: "chữ ô", speakEn: "O" },
    { key: "Ơ", emoji: "🐿️", labelVi: "Chữ Ơ", labelEn: "Letter Ơ", speakVi: "ơ", speakEn: "O" },
    { key: "Ư", emoji: "🐢", labelVi: "Chữ Ư", labelEn: "Letter Ư", speakVi: "chữ ư", speakEn: "U" },
    { key: "MÈO", emoji: "🐱", labelVi: "Con mèo", labelEn: "Cat", speakVi: "Con mèo", speakEn: "Cat" },
    { key: "CHÓ", emoji: "🐶", labelVi: "Con chó", labelEn: "Dog", speakVi: "Con chó", speakEn: "Dog" },
    { key: "GÀ", emoji: "🐔", labelVi: "Con gà", labelEn: "Chicken", speakVi: "Con gà", speakEn: "Chicken" },
    { key: "VỊT", emoji: "🦆", labelVi: "Con vịt", labelEn: "Duck", speakVi: "Con vịt", speakEn: "Duck" },
    { key: "THỎ", emoji: "🐰", labelVi: "Con thỏ", labelEn: "Rabbit", speakVi: "Con thỏ", speakEn: "Rabbit" },
    { key: "VOI", emoji: "🐘", labelVi: "Con voi", labelEn: "Elephant", speakVi: "Con voi", speakEn: "Elephant" },
    { key: "CÁ", emoji: "🐟", labelVi: "Con cá", labelEn: "Fish", speakVi: "Con cá", speakEn: "Fish" },
    { key: "CHIM", emoji: "🐦", labelVi: "Con chim", labelEn: "Bird", speakVi: "Con chim", speakEn: "Bird" }
];

// Nhóm 3 (Đồ vật & Màu sắc): Đồ vật quen thuộc & Màu sắc
const OBJECTS_AND_COLORS = [
{ key: "SÁCH", emoji: "📖", labelVi: "Cuốn sách", labelEn: "Book", speakVi: "Cuốn sách", speakEn: "Book" },
    { key: "BÚT", emoji: "✏️", labelVi: "Cây bút", labelEn: "Pen", speakVi: "Cây bút", speakEn: "Pen" },
    { key: "BÀN", emoji: "🪑", labelVi: "Cái bàn", labelEn: "Table", speakVi: "Cái bàn", speakEn: "Table" },
    { key: "DÉP", emoji: "🩴", labelVi: "Chiếc dép", labelEn: "Slipper", speakVi: "Chiếc dép", speakEn: "Slipper" },
    { key: "ĐÈN", emoji: "💡", labelVi: "Cái đèn", labelEn: "Lamp", speakVi: "Cái đèn", speakEn: "Lamp" },
    { key: "CẶP", emoji: "🎒", labelVi: "Cặp sách", labelEn: "School bag", speakVi: "Cặp sách", speakEn: "Bag" },
    { key: "Ô DÙ", emoji: "☂️", labelVi: "Cái ô", labelEn: "Umbrella", speakVi: "Cái ô", speakEn: "Umbrella" },
    { key: "ĐỒNG HỒ", emoji: "⏰", labelVi: "Đồng hồ", labelEn: "Clock", speakVi: "Đồng hồ", speakEn: "Clock" },
    { key: "GHẾ", emoji: "💺", labelVi: "Cái ghế", labelEn: "Chair", speakVi: "Cái ghế", speakEn: "Chair" },
    { key: "MÀU ĐỎ", emoji: "🔴", labelVi: "Màu đỏ", labelEn: "Red", speakVi: "Màu đỏ", speakEn: "Red" },
    { key: "MÀU XANH", emoji: "🔵", labelVi: "Màu xanh", labelEn: "Blue", speakVi: "Màu xanh", speakEn: "Blue" },
    { key: "MÀU VÀNG", emoji: "🟡", labelVi: "Màu vàng", labelEn: "Yellow", speakVi: "Màu vàng", speakEn: "Yellow" },
    { key: "MÀU CAM", emoji: "🟠", labelVi: "Màu cam", labelEn: "Orange", speakVi: "Màu cam", speakEn: "Orange" },
    { key: "MÀU LÁ", emoji: "🟢", labelVi: "Màu xanh lá", labelEn: "Green", speakVi: "Màu xanh lá", speakEn: "Green" },
    { key: "MÀU TÍM", emoji: "🟣", labelVi: "Màu tím", labelEn: "Purple", speakVi: "Màu tím", speakEn: "Purple" },
    { key: "MÀU NÂU", emoji: "🟤", labelVi: "Màu nâu", labelEn: "Brown", speakVi: "Màu nâu", speakEn: "Brown" }
];

function isLoggedIn() {
    if (typeof window.isUserLoggedIn === "function") {
        return Boolean(window.isUserLoggedIn());
    }
    return Boolean(auth.currentUser);
}

function getGuestStorage() {
    return window.appStorage || sessionStorage;
}

function getTotalScore() {
    if (!isLoggedIn()) {
        return 0;
    }
    return Number(localStorage.getItem("gameTotalScore") || 0) || 0;
}

function addScorePoints(points) {
    if (!isLoggedIn()) {
        renderTotalScoreUI();
        return;
    }
    const nextScore = getTotalScore() + points;
    localStorage.setItem("gameTotalScore", String(nextScore));
    if (window.appStorage && typeof window.appStorage.setItem === "function") {
        window.appStorage.setItem("gameTotalScore", String(nextScore));
    }
    renderTotalScoreUI();
    if (typeof window.syncProgressToCloud === "function") {
        window.syncProgressToCloud(true);
    } else if (typeof window.markStudyActivity === "function") {
        window.markStudyActivity();
    }
}

function renderTotalScoreUI() {
    const el = document.getElementById("totalGameScore");
    if (el) el.textContent = getTotalScore();
}

function playHitSound(isGood) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const notes = isGood ? [659.25, 880] : [220, 164.81];
    notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = isGood ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.08);
        gain.gain.setValueAtTime(0.18, ctx.currentTime + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.08 + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.08);
        osc.stop(ctx.currentTime + idx * 0.08 + 0.2);
    });
}

function speakTarget(item) {
    if (!item || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const text = currentLanguage === "vi" ? item.speakVi : (item.speakEn || item.speakVi);
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = currentLanguage === "vi" ? "vi-VN" : "en-US";
    utter.rate = activeMode === "fast" ? 1.05 : 0.92;
    window.speechSynthesis.speak(utter);
}

let activeMode = "normal";
let currentTarget = null;
let sessionScore = 0;
let hitsCount = 0;
let combo = 0;
let bestCombo = 0;
let remainingSec = 30.0;
let isGameRunning = false;
let countdownTimer = null;
let spawnTimer = null;
let holePopTimers = new Map();

function getPoolByMode() {
    if (activeMode === "items_colors") {
        return OBJECTS_AND_COLORS;
    }
    return LETTERS_AND_ANIMALS;
}

function getDurationByMode() {
    return activeMode === "fast" ? 25.0 : 30.0;
}

function getSpawnIntervalByMode() {
    return activeMode === "fast" ? 700 : 940;
}

function getPopStayDurationByMode() {
    return activeMode === "fast" ? 1600 : 2150;
}

function buildHolesBoard() {
    const grid = document.getElementById("holesGrid");
    if (!grid) return;
    grid.innerHTML = "";

    for (let i = 0; i < TOTAL_HOLES; i++) {
        const slot = document.createElement("div");
        slot.className = "hole-slot";
        slot.dataset.holeIndex = String(i);

        const rim = document.createElement("div");
        rim.className = "hole-rim";
        slot.appendChild(rim);

        grid.appendChild(slot);
    }
}

function clearAllTimers() {
    if (countdownTimer) {
        clearInterval(countdownTimer);
        countdownTimer = null;
    }
    if (spawnTimer) {
        clearInterval(spawnTimer);
        spawnTimer = null;
    }
    holePopTimers.forEach((timerId) => clearTimeout(timerId));
    holePopTimers.clear();
}

function setStatusToast(text, type = "") {
    const toast = document.getElementById("statusToast");
    if (!toast) return;
    toast.textContent = text;
    toast.className = "status-toast" + (type ? ` ${type}` : "");
}

function updateHud() {
    const scoreEl = document.getElementById("sessionScore");
    const comboEl = document.getElementById("comboCount");
    const timeEl = document.getElementById("timeLeftText");

    if (scoreEl) scoreEl.textContent = String(sessionScore);
    if (comboEl) comboEl.textContent = String(combo);
    if (timeEl) timeEl.textContent = `${Math.max(0, remainingSec).toFixed(1)}s`;
}

function pickNewTarget(shouldSpeak = true) {
    const pool = getPoolByMode();
    const candidates = currentTarget ? pool.filter((x) => x.key !== currentTarget.key) : pool;
    const list = candidates.length > 0 ? candidates : pool;
    currentTarget = list[Math.floor(Math.random() * list.length)];
    updateHud();
    if (shouldSpeak && isGameRunning) {
        speakTarget(currentTarget);
    }
}

function hideHolePop(holeIndex, btnEl) {
    if (holePopTimers.has(holeIndex)) {
        clearTimeout(holePopTimers.get(holeIndex));
        holePopTimers.delete(holeIndex);
    }
    if (!btnEl || !btnEl.parentElement) return;
    btnEl.classList.remove("active");
    setTimeout(() => {
        if (btnEl && btnEl.parentElement) {
            btnEl.remove();
        }
    }, 150);
}

function spawnPopUpInHole() {
    if (!isGameRunning || !currentTarget) return;

    const slots = Array.from(document.querySelectorAll("#holesGrid .hole-slot"));
    const freeSlots = slots.filter((slot) => !slot.querySelector(".pop-target"));
    if (freeSlots.length === 0) return;

    const chosenSlot = freeSlots[Math.floor(Math.random() * freeSlots.length)];
    const holeIndex = Number(chosenSlot.dataset.holeIndex);
    const pool = getPoolByMode();

    const hasTargetOnBoard = document.querySelectorAll(`#holesGrid .pop-target[data-key="${currentTarget.key}"]`).length > 0;
    const item = (!hasTargetOnBoard && Math.random() < 0.45)
        ? currentTarget
        : pool[Math.floor(Math.random() * pool.length)];

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pop-target";
    btn.dataset.key = item.key;

    const label = currentLanguage === "vi" ? item.labelVi : item.labelEn;
    btn.innerHTML = `<span class="pop-emoji">${item.emoji}</span><span class="pop-label">${label}</span>`;

    btn.addEventListener("click", () => {
        if (!isGameRunning || btn.dataset.clicked === "1") return;
        btn.dataset.clicked = "1";

        const isCorrect = currentTarget && item.key === currentTarget.key;
        playHitSound(isCorrect);

        if (isCorrect) {
            hitsCount += 1;
            combo += 1;
            if (combo > bestCombo) bestCombo = combo;
            sessionScore += 10;
            addScorePoints(10);

            btn.classList.add("hit-anim");
            setStatusToast(
                currentLanguage === "vi"
                    ? `⚡ Chính xác! +10 điểm (Combo x${combo})`
                    : `⚡ Correct! +10 pts (Combo x${combo})`,
                "hit"
            );
            updateHud();

            setTimeout(() => hideHolePop(holeIndex, btn), 140);
            pickNewTarget(true);
        } else {
            combo = 0;
            btn.classList.add("miss-anim");
            setStatusToast(
                currentLanguage === "vi"
                    ? "😅 Chưa đúng ô vừa nghe (0 điểm trừ) — bấm 'Nghe lại' nếu cần nhé!"
                    : "😅 Not that one (0 penalty) — tap 'Replay' if needed!",
                "miss"
            );
            updateHud();
            setTimeout(() => hideHolePop(holeIndex, btn), 180);
        }
    });

    chosenSlot.appendChild(btn);
    requestAnimationFrame(() => {
        btn.classList.add("active");
    });

    const stayMs = getPopStayDurationByMode();
    const timerId = setTimeout(() => {
        hideHolePop(holeIndex, btn);
    }, stayMs);
    holePopTimers.set(holeIndex, timerId);
}

function endReflexGame() {
    if (!isGameRunning) return;
    isGameRunning = false;
    clearAllTimers();

    document.getElementById("reflexArena").style.display = "none";
    document.getElementById("summaryCard").style.display = "block";

    document.getElementById("summaryHits").textContent = String(hitsCount);
    document.getElementById("summaryPoints").textContent = `+${sessionScore}đ`;
    document.getElementById("summaryBestCombo").textContent = String(bestCombo);
}

function startReflexGame(mode = activeMode) {
    clearAllTimers();
    activeMode = mode;
    sessionScore = 0;
    hitsCount = 0;
    combo = 0;
    bestCombo = 0;
    remainingSec = getDurationByMode();
    isGameRunning = true;

    document.querySelectorAll(".mode-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.mode === activeMode);
    });

    document.getElementById("reflexArena").style.display = "block";
    document.getElementById("summaryCard").style.display = "none";

    buildHolesBoard();
    pickNewTarget(true);
    updateHud();
    setStatusToast(
        currentLanguage === "vi"
            ? "Nghe âm thanh và bấm thật nhanh vào ô đúng đang chui lên!"
            : "Listen and tap the matching target popping out fast!"
    );

    spawnPopUpInHole();
    setTimeout(() => spawnPopUpInHole(), 260);

    spawnTimer = setInterval(() => {
        spawnPopUpInHole();
    }, getSpawnIntervalByMode());

    const startMs = performance.now();
    const totalMs = remainingSec * 1000;

    countdownTimer = setInterval(() => {
        const elapsed = performance.now() - startMs;
        remainingSec = Math.max(0, (totalMs - elapsed) / 1000);
        updateHud();
        if (remainingSec <= 0) {
            endReflexGame();
        }
    }, 80);
}

window.changeLanguage = function (lang) {
    currentLanguage = lang;
    localStorage.setItem("language", lang);

    const vi = lang === "vi";
    document.getElementById("viBtn")?.classList.toggle("active", vi);
    document.getElementById("enBtn")?.classList.toggle("active", !vi);

    const map = {
        logoText: vi ? "Học Tập" : "Learning",
        "menu-home": vi ? "Trang Chủ" : "Home",
        "menu-learning": vi ? "Trung Tâm Học Tập" : "Learning Center",
        "menu-sign": vi ? "Phòng luyện phát âm" : "Pronunciation Practice",
        "menu-games": vi ? "Trò Chơi" : "Games",
        "menu-progress": vi ? "Tiến Độ" : "Progress",
        "menu-resource": vi ? "Tài Nguyên" : "Resources",
        backGamesBtn: vi ? "← Quay lại Trò Chơi" : "← Back to Games",
        totalScoreLabel: vi ? "⭐ Tổng điểm:" : "⭐ Total score:",
        reflexMainTitle: vi ? "⚡ Trò Chơi Phản Xạ" : "⚡ Reflex Game",
        reflexMainSub: vi
            ? "Nghe kỹ âm thanh và bấm thật nhanh vào ô đúng đang chui lên từ các hố! Đúng +10 điểm, sai không bị trừ điểm."
            : "Listen and tap fast on the matching target popping out! +10 pts per hit, no penalty.",
        modeNormalBtn: vi ? "⚡ Phản xạ thường (30s)" : "⚡ Normal reflex (30s)",
        modeFastBtn: vi ? "🔥 Phản xạ nhanh (25s)" : "🔥 Fast reflex (25s)",
        modeItemsColorsBtn: vi ? "🎨 Đồ vật & Màu sắc (30s)" : "🎨 Objects & Colors (30s)",
        sessionScoreLabel: vi ? "🎯 Điểm lượt:" : "🎯 Score:",
        targetPromptText: vi ? "🎧 Nghe và tự bấm ô đúng!" : "🎧 Listen & tap the right one!",
        btnReplayTarget: vi ? "🔊 Nghe lại" : "🔊 Replay",
        btnRestartGame: vi ? "🔄 Chơi lại" : "🔄 Restart",
        summaryTitle: vi ? "Hết giờ rồi!" : "Time's up!",
        summaryDesc: vi ? "Tổng kết lượt phản xạ vừa xong của bạn." : "Here is your reflex round summary.",
        statHitsLabel: vi ? "Mục tiêu bấm đúng" : "Correct taps",
        statPointsLabel: vi ? "Điểm kiếm được" : "Points earned",
        statComboLabel: vi ? "Combo cao nhất" : "Best combo",
        btnPlayAgain: vi ? "🔄 Chơi lại ngay" : "🔄 Play again",
        btnBackToGames: vi ? "← Về trang Trò Chơi" : "← Back to games"
    };

    Object.entries(map).forEach(([id, val]) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
    });

    updateHud();
};

document.addEventListener("DOMContentLoaded", () => {
    renderTotalScoreUI();
    window.changeLanguage(currentLanguage);

    document.querySelectorAll(".mode-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            startReflexGame(btn.dataset.mode);
        });
    });

    document.getElementById("btnReplayTarget")?.addEventListener("click", () => speakTarget(currentTarget));
    document.getElementById("btnRestartGame")?.addEventListener("click", () => startReflexGame(activeMode));
    document.getElementById("btnPlayAgain")?.addEventListener("click", () => startReflexGame(activeMode));

    window.addEventListener("progressUpdated", renderTotalScoreUI);
    startReflexGame("normal");
});

onAuthStateChanged(auth, (user) => {
    if (!user) {
        const guest = getGuestStorage();
        try {
            guest.removeItem("gameTotalScore");
        } catch {}
    }
    renderTotalScoreUI();
});