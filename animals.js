// ==================================================
//                   ANIMALS.JS
//        BÀI 2: ĐỘNG VẬT & AI SỬA PHÁT ÂM KỸ
// ==================================================

import { auth } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";

function hasActiveSession() {
    if (typeof window.isUserLoggedIn === "function") {
        return Boolean(window.isUserLoggedIn());
    }
    return Boolean(auth.currentUser);
}

function getGuestStorage() {
    return window.appStorage || sessionStorage;
}

let currentLanguage = localStorage.getItem("language") || "vi";

// ==================================================
// DỮ LIỆU ĐỘNG VẬT (KHÔNG CÂU VÍ DỤ)
// ==================================================

const animalsData = [
    {
        id: "cho",
        emoji: "🐶",
        image: "",
        word: "Con chó",
        wordEn: "Dog",
        audio: "audio/Con chó.mp3",
        requiredTokens: ["chó"],
        wrongConfusions: [
            { wrong: ["cỏ", "co", "có", "cho"], reason: "Em đọc lệch âm đầu hoặc nhầm dấu sắc ở tiếng 'chó'." }
        ],
        tongueGuide: "Uốn nhẹ đầu lưỡi về phía ngạc cứng, bật hơi gọn và nâng giọng rõ ở thanh sắc 'chó'."
    },
    {
        id: "meo",
        emoji: "🐱",
        image: "",
        word: "Con mèo",
        wordEn: "Cat",
        audio: "audio/Con mèo.mp3",
        requiredTokens: ["mèo"],
        wrongConfusions: [
            { wrong: ["mẹo", "méo", "mẻo", "meo"], reason: "Em đọc lệch thanh huyền ở 'mèo' (cần hạ giọng đều, không đọc thành 'méo' hay 'mẹo')." }
        ],
        tongueGuide: "Mở miệng vừa theo âm 'e', đầu lưỡi chạm chân răng dưới, hạ giọng đều theo thanh huyền 'mèo'."
    },
    {
        id: "ga",
        emoji: "🐔",
        image: "",
        word: "Con gà",
        wordEn: "Chicken",
        audio: "audio/Con gà.mp3",
        requiredTokens: ["gà"],
        wrongConfusions: [
            { wrong: ["ga", "già", "cà", "gá"], reason: "Em đọc chưa đúng thanh huyền ở 'gà' hoặc nhầm phụ âm đầu." }
        ],
        tongueGuide: "Nâng cuống lưỡi chạm nhẹ ngạc mềm, hạ giọng êm theo thanh huyền 'gà'."
    },
    {
        id: "vit",
        emoji: "🦆",
        image: "",
        word: "Con vịt",
        wordEn: "Duck",
        audio: "audio/Con vịt.mp3",
        requiredTokens: ["vịt"],
        wrongConfusions: [
            { wrong: ["vì", "vị", "ví", "vít"], reason: "Em đọc thiếu âm cuối '-t' hoặc sai thanh nặng ở tiếng 'vịt'." }
        ],
        tongueGuide: "Răng trên chạm nhẹ môi dưới để đọc 'vi', nâng đầu lưỡi chạm lợi răng trên khép âm '-t' gọn với thanh nặng 'vịt'."
    },
    {
        id: "voi",
        emoji: "🐘",
        image: "",
        word: "Con voi",
        wordEn: "Elephant",
        audio: "audio/Con voi.mp3",
        requiredTokens: ["voi"],
        wrongConfusions: [
            { wrong: ["vòi", "vôi", "vơi"], reason: "Em đọc nhầm thanh ngang ở 'voi' sang thanh huyền ('vòi') hoặc lệch vần 'oi'." }
        ],
        tongueGuide: "Bắt đầu bằng tròn môi âm 'o', lướt nhanh đầu lưỡi lên âm 'i' cuối vần 'oi', giữ giọng bằng phẳng."
    },
    {
        id: "ho",
        emoji: "🐯",
        image: "",
        word: "Con hổ",
        wordEn: "Tiger",
        audio: "audio/Con hổ.mp3",
        requiredTokens: ["hổ"],
        wrongConfusions: [
            { wrong: ["hồ", "hỗ", "hố", "hộ"], reason: "Em đọc chưa đúng thanh hỏi ở 'hổ' (nhầm sang thanh huyền 'hồ' hoặc ngã 'hỗ')." }
        ],
        tongueGuide: "Mở miệng tròn vừa phải, hạ giọng rồi hơi uốn lên nhẹ theo thanh hỏi 'hổ'."
    },
    {
        id: "khi",
        emoji: "🐒",
        image: "",
        word: "Con khỉ",
        wordEn: "Monkey",
        audio: "audio/Con khỉ.mp3",
        requiredTokens: ["khỉ"],
        wrongConfusions: [
            { wrong: ["khí", "kỹ", "kỷ", "khì"], reason: "Em đọc nhầm dấu hỏi ở 'khỉ' hoặc bật hơi âm đầu 'kh' chưa rõ." }
        ],
        tongueGuide: "Nâng cuống lưỡi chạm ngạc mềm bật luồng hơi 'kh' rõ, đọc âm 'i' gọn với thanh hỏi 'khỉ'."
    },
    {
        id: "ngua",
        emoji: "🐴",
        image: "",
        word: "Con ngựa",
        wordEn: "Horse",
        audio: "audio/Con ngựa.mp3",
        requiredTokens: ["ngựa"],
        wrongConfusions: [
            { wrong: ["ngừa", "ngửa", "ngứa", "ngựa"], reason: "Em đọc chưa rõ thanh nặng ở 'ngựa' hoặc nhầm sang thanh huyền/hỏi." }
        ],
        tongueGuide: "Đọc âm mũi 'ng' vang, giữ môi hơi dẹt theo 'ư' rồi mở miệng ở 'a' với thanh nặng 'ngựa' dứt khoát."
    },
    {
        id: "tho",
        emoji: "🐰",
        image: "",
        word: "Con thỏ",
        wordEn: "Rabbit",
        audio: "audio/Con thỏ.mp3",
        requiredTokens: ["thỏ"],
        wrongConfusions: [
            { wrong: ["thò", "thọ", "thỏ"], reason: "Em đọc chưa đúng thanh hỏi ở 'thỏ' (nhầm sang 'thò' hoặc 'thọ')." }
        ],
        tongueGuide: "Đầu lưỡi chạm mặt sau răng cửa trên, bật hơi nhẹ và đọc thanh hỏi 'thỏ' rõ ràng."
    },
    {
        id: "ca",
        emoji: "🐟",
        image: "",
        word: "Con cá",
        wordEn: "Fish",
        audio: "audio/Con cá.mp3",
        requiredTokens: ["cá"],
        wrongConfusions: [
            { wrong: ["cà", "cả", "cã", "cạ"], reason: "Em đọc chưa rõ thanh sắc ở 'cá' (tránh đọc thành 'cà', 'cả' hay 'cạ')." }
        ],
        tongueGuide: "Mở miệng tự nhiên âm 'a' và nâng cao giọng rõ nét ở thanh sắc 'cá'."
    },
    {
        id: "chim",
        emoji: "🐦",
        image: "",
        word: "Con chim",
        wordEn: "Bird",
        audio: "audio/Con chim.mp3",
        requiredTokens: ["chim"],
        wrongConfusions: [
            { wrong: ["chìm", "chỉm", "chím", "kim"], reason: "Em đọc nhầm thanh ngang ở 'chim' sang thanh huyền ('chìm') hoặc nhầm âm đầu." }
        ],
        tongueGuide: "Uốn nhẹ đầu lưỡi lên vùng ngạc cứng phát âm 'ch', khép nhẹ hai môi ở cuối vần 'chim'."
    },
    {
        id: "bo",
        emoji: "🐄",
        image: "",
        word: "Con bò",
        wordEn: "Cow",
        audio: "audio/Con bò.mp3",
        requiredTokens: ["bò"],
        wrongConfusions: [
            { wrong: ["bo", "bỏ", "bó", "bọ"], reason: "Em đọc chưa đúng thanh huyền ở 'bò' (cần hạ giọng đều, không đọc thành 'bỏ' hay 'bó')." }
        ],
        tongueGuide: "Mím môi bật nhẹ 'b', tròn môi âm 'o' và hạ giọng đều theo thanh huyền 'bò'."
    },
    {
        id: "lon",
        emoji: "🐷",
        image: "",
        word: "Con lợn",
        wordEn: "Pig",
        audio: "audio/Con lợn.mp3",
        requiredTokens: ["lợn", "heo"],
        wrongConfusions: [
            { wrong: ["lớn", "lờn", "lỡn"], reason: "Em đọc nhầm thanh nặng ở 'lợn' sang thanh sắc ('lớn') hoặc thanh huyền ('lờn')." }
        ],
        tongueGuide: "Đầu lưỡi chạm lợi răng trên phát âm 'l', tròn môi âm 'ơ' và khép lưỡi ở '-n' với thanh nặng 'lợn'."
    },
    {
        id: "de",
        emoji: "🐐",
        image: "",
        word: "Con dê",
        wordEn: "Goat",
        audio: "audio/Con dê.mp3",
        requiredTokens: ["dê"],
        wrongConfusions: [
            { wrong: ["dễ", "dề", "đê"], reason: "Em đọc nhầm thanh ngang ở 'dê' sang thanh ngã ('dễ') hoặc thanh huyền ('dề')." }
        ],
        tongueGuide: "Đặt đầu lưỡi gần lợi răng trên, đọc âm 'ê' hơi khép miệng và giữ giọng bằng phẳng thanh ngang 'dê'."
    },
    {
        id: "cuu",
        emoji: "🐑",
        image: "",
        word: "Con cừu",
        wordEn: "Sheep",
        audio: "audio/Con cừu.mp3",
        requiredTokens: ["cừu"],
        wrongConfusions: [
            { wrong: ["cứu", "cửu", "cựu"], reason: "Em đọc nhầm thanh huyền ở 'cừu' sang thanh sắc ('cứu') hoặc hỏi/nặng." }
        ],
        tongueGuide: "Đọc rõ âm 'ư' rồi lướt nhanh sang tròn môi âm 'u' cuối vần 'ưu' với thanh huyền 'cừu'."
    },
    {
        id: "ong",
        emoji: "🐝",
        image: "",
        word: "Con ong",
        wordEn: "Bee",
        audio: "audio/Con ong.mp3",
        requiredTokens: ["ong"],
        wrongConfusions: [
            { wrong: ["óng", "ỏng", "òng", "ông"], reason: "Em đọc nhầm thanh ngang ở 'ong' hoặc đọc vần 'ông' khép môi thành 'ong'." }
        ],
        tongueGuide: "Mở miệng tròn vừa phải âm 'o', nâng cuống lưỡi lên vòm mềm phát âm mũi '-ng' rõ nét."
    },
    {
        id: "buom",
        emoji: "🦋",
        image: "",
        word: "Con bướm",
        wordEn: "Butterfly",
        audio: "audio/Con bướm.mp3",
        requiredTokens: ["bướm"],
        wrongConfusions: [
            { wrong: ["bườm", "bưởm", "bượm"], reason: "Em đọc chưa đúng thanh sắc ở 'bướm' hoặc nhầm vần 'ươm'." }
        ],
        tongueGuide: "Mím môi bật 'b', trượt từ 'ư' sang 'ơ' rồi khép môi nhẹ ở '-m' với thanh sắc 'bướm'."
    },
    {
        id: "ech",
        emoji: "🐸",
        image: "",
        word: "Con ếch",
        wordEn: "Frog",
        audio: "audio/Con ếch.mp3",
        requiredTokens: ["ếch"],
        wrongConfusions: [
            { wrong: ["éch", "ếch", "ệch"], reason: "Em đọc chưa rõ âm cuối '-ch' và thanh sắc ở tiếng 'ếch'." }
        ],
        tongueGuide: "Đọc âm 'ê' rồi đưa mặt lưỡi chạm ngạc cứng để khép âm cuối '-ch' dứt khoát cùng thanh sắc 'ếch'."
    },
    {
        id: "rua",
        emoji: "🐢",
        image: "",
        word: "Con rùa",
        wordEn: "Turtle",
        audio: "audio/Con rùa.mp3",
        requiredTokens: ["rùa"],
        wrongConfusions: [
            { wrong: ["rủa", "rũa", "rua"], reason: "Em đọc chưa đúng thanh huyền ở 'rùa' hoặc rung lưỡi 'r' chưa rõ." }
        ],
        tongueGuide: "Uốn lưỡi rung nhẹ âm 'r', tròn môi âm 'u' lướt sang 'a' với thanh huyền 'rùa' trầm đều."
    },
    {
        id: "cua",
        emoji: "🦀",
        image: "",
        word: "Con cua",
        wordEn: "Crab",
        audio: "audio/Con cua.mp3",
        requiredTokens: ["cua"],
        wrongConfusions: [
            { wrong: ["của", "cúa", "cùa"], reason: "Em đọc nhầm thanh ngang ở 'cua' sang thanh hỏi ('của') hoặc thanh sắc ('cúa')." }
        ],
        tongueGuide: "Nâng cuống lưỡi bật âm 'c', tròn môi 'u' lướt nhanh sang mở miệng 'a' với thanh ngang 'cua'."
    }
];

function renderAnimalVisual(item, sizeClass = "card-visual") {
    if (item.image) {
        return `<img src="${item.image}" alt="${item.word}" class="${sizeClass}">`;
    }
    return `<span class="${sizeClass}" style="display:inline-flex;align-items:center;justify-content:center;font-size:52px;line-height:1;">${item.emoji}</span>`;
}

// ==================================================
// PHÁT ÂM THANH MẪU
// ==================================================

let currentAudio = null;

window.playAnimalSample = function (item, button) {
    if (!item) return;

    if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
        document.querySelectorAll(".sound-btn").forEach(btn => btn.classList.remove("playing"));
    }

    if (button) button.classList.add("playing");

    const speakFallback = () => {
        if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();
            const textToSpeak = currentLanguage === "vi" ? item.word : item.wordEn;
            const utter = new SpeechSynthesisUtterance(textToSpeak);
            utter.lang = currentLanguage === "vi" ? "vi-VN" : "en-US";
            utter.rate = 0.9;
            utter.onend = () => {
                if (button) button.classList.remove("playing");
            };
            utter.onerror = () => {
                if (button) button.classList.remove("playing");
            };
            window.speechSynthesis.speak(utter);
        } else if (button) {
            button.classList.remove("playing");
        }
    };

    if (item.audio) {
        currentAudio = new Audio(item.audio);
        currentAudio.play().catch(() => {
            currentAudio = null;
            speakFallback();
        });
        currentAudio.onended = () => {
            if (button) button.classList.remove("playing");
            currentAudio = null;
        };
        currentAudio.onerror = () => {
            currentAudio = null;
            speakFallback();
        };
    } else {
        speakFallback();
    }
};

// ==================================================
// TẠO LƯỚI CÁC THẺ ĐỘNG VẬT
// ==================================================

function createAnimalsGrid() {
    const grid = document.getElementById("animalsGrid");
    if (!grid) return;

    grid.innerHTML = "";

    animalsData.forEach((item) => {
        const card = document.createElement("div");
        card.className = "letter-card";

        const titleText = currentLanguage === "vi" ? item.word : `${item.word} (${item.wordEn})`;
        const btnText = currentLanguage === "vi" ? "🔊 Nghe cách đọc" : "🔊 Listen";

        card.innerHTML = `
            <div class="letter-image">${renderAnimalVisual(item)}</div>
            <div class="word">${titleText}</div>
            <div class="sound-buttons">
                <button type="button" class="sound-btn" data-animal-id="${item.id}">
                    ${btnText}
                </button>
            </div>
        `;

        const btn = card.querySelector(".sound-btn");
        btn.addEventListener("click", () => window.playAnimalSample(item, btn));

        grid.appendChild(card);
    });
}

// ==================================================
// LƯU TRỮ ÂM THANH & TIẾN ĐỘ BÀI 2 (INDEXEDDB)
// ==================================================

const DB_NAME = "AnimalsPronunciationDB_v2";
const STORE_NAME = "animal_recordings_20";

let practiceRecords = {};
let selectedAnimalObj = null;
let hasUnsavedWork = false;
let pendingRedirectUrl = null;

function openAudioDB() {
    return new Promise((resolve) => {
        if (!window.indexedDB) {
            resolve(null);
            return;
        }
        const timer = setTimeout(() => resolve(null), 800);
        try {
            const req = indexedDB.open(DB_NAME, 1);
            req.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains(STORE_NAME)) {
                    db.createObjectStore(STORE_NAME, { keyPath: "id" });
                }
            };
            req.onsuccess = () => {
                clearTimeout(timer);
                resolve(req.result);
            };
            req.onerror = () => {
                clearTimeout(timer);
                resolve(null);
            };
        } catch {
            clearTimeout(timer);
            resolve(null);
        }
    });
}

async function loadSavedRecordingsFromDB() {
    if (!hasActiveSession()) {
        practiceRecords = {};
        return;
    }

    const db = await openAudioDB();
    if (!db) return;

    return new Promise((resolve) => {
        try {
            const tx = db.transaction(STORE_NAME, "readonly");
            const store = tx.objectStore(STORE_NAME);
            const req = store.getAll();
            req.onsuccess = () => {
                const list = req.result || [];
                practiceRecords = {};
                list.forEach((item) => {
                    practiceRecords[item.id] = item;
                });
                resolve();
            };
            req.onerror = () => resolve();
        } catch {
            resolve();
        }
    });
}

async function saveAllRecordingsToDB() {
    if (!hasActiveSession()) {
        hasUnsavedWork = false;
        return;
    }

    const db = await openAudioDB();
    if (!db) {
        hasUnsavedWork = false;
        return;
    }

    return new Promise((resolve) => {
        try {
            const tx = db.transaction(STORE_NAME, "readwrite");
            const store = tx.objectStore(STORE_NAME);
            store.clear();
            Object.values(practiceRecords).forEach((rec) => {
                store.put(rec);
            });
            tx.oncomplete = () => {
                hasUnsavedWork = false;
                resolve();
            };
            tx.onerror = () => resolve();
        } catch {
            resolve();
        }
    });
}

async function clearAllRecordingsFromDB() {
    practiceRecords = {};
    hasUnsavedWork = false;
    const db = await openAudioDB();
    if (!db) return;

    try {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).clear();
    } catch {}
}

async function resetLessonToInitialOnLogout() {
    const guestStore = getGuestStorage();
    ["app_completed_topics_list", "completedTopics"].forEach((k) => {
        try { guestStore.removeItem(k); } catch {}
    });

    selectedAnimalObj = null;
    await clearAllRecordingsFromDB();

    document.getElementById("aiStudioCard")?.classList.remove("visible");
    const feedbackBox = document.getElementById("aiFeedbackBox");
    if (feedbackBox) {
        feedbackBox.className = "ai-feedback-box";
        feedbackBox.innerHTML = "";
    }
    const replayBtn = document.getElementById("btnReplayUser");
    if (replayBtn) replayBtn.style.display = "none";

    renderPracticeMiniGrid();
}

// ==================================================
// MỞ / ĐÓNG KHU VỰC LUYỆN PHÁT ÂM
// ==================================================

window.togglePracticeArea = function () {
    const bodyEl = document.getElementById("aiPracticeBody");
    const arrowEl = document.getElementById("aiToggleArrow");
    if (!bodyEl) return;

    const isOpen = bodyEl.classList.toggle("open");
    if (arrowEl) {
        arrowEl.textContent = isOpen
            ? (currentLanguage === "vi" ? "▲ Thu gọn" : "▲ Collapse")
            : (currentLanguage === "vi" ? "▼ Mở luyện tập" : "▼ Open practice");
    }

    if (isOpen) {
        renderPracticeMiniGrid();
        bodyEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
};

// ==================================================
// GIAO DIỆN LƯỚI CON VẬT LUYỆN ĐỌC & TIẾN ĐỘ
// ==================================================

function renderPracticeMiniGrid() {
    const miniGrid = document.getElementById("practiceMiniGrid");
    if (!miniGrid) return;

    miniGrid.innerHTML = "";

    animalsData.forEach((item) => {
        const rec = practiceRecords[item.id];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "practice-letter-btn";

        if (selectedAnimalObj && selectedAnimalObj.id === item.id) {
            btn.classList.add("active");
        }
        if (rec) {
            btn.classList.add(rec.passed ? "passed" : "needs-fix");
        }

        const badge = rec ? (rec.passed ? "✅" : "🔄") : "";

        btn.innerHTML = `
            <span class="p-badge">${badge}</span>
            <span class="p-char">${item.emoji}</span>
            <span class="p-word">${item.word}</span>
        `;

        btn.addEventListener("click", () => selectAnimalForPractice(item));
        miniGrid.appendChild(btn);
    });

    updatePracticeProgressUI();
}

function updatePracticeProgressUI() {
    const passedCount = Object.values(practiceRecords).filter(r => r.passed).length;
    const total = animalsData.length;
    const percent = Math.round((passedCount / total) * 100);

    const textEl = document.getElementById("aiProgressText");
    const fillEl = document.getElementById("aiProgressFill");
    const completeBtn = document.getElementById("btnCompleteLesson2");
    const unlockHint = document.getElementById("unlockHintText");

    if (textEl) {
        textEl.textContent = currentLanguage === "vi"
            ? `Tiến độ luyện đọc: ${passedCount} / ${total} con vật đạt chuẩn`
            : `Practice progress: ${passedCount} / ${total} animals passed`;
    }

    if (fillEl) {
        fillEl.style.width = percent + "%";
    }

    if (completeBtn) {
        if (passedCount >= total) {
            completeBtn.disabled = false;
            completeBtn.classList.add("unlocked");
            completeBtn.textContent = currentLanguage === "vi"
                ? "🎉 Hoàn thành bài học"
                : "🎉 Complete Lesson";
            if (unlockHint) {
                unlockHint.textContent = currentLanguage === "vi"
                    ? "🌟 Xuất sắc! Em đã đọc đạt chuẩn tất cả con vật."
                    : "🌟 Awesome! You passed all animals.";
            }
        } else {
            completeBtn.disabled = true;
            completeBtn.classList.remove("unlocked");
            completeBtn.textContent = currentLanguage === "vi"
                ? `🔒 Hoàn thành bài học (${passedCount}/${total})`
                : `🔒 Complete Lesson (${passedCount}/${total})`;
        }
    }
}

function selectAnimalForPractice(item) {
    selectedAnimalObj = item;
    renderPracticeMiniGrid();

    const studio = document.getElementById("aiStudioCard");
    if (studio) studio.classList.add("visible");

    document.getElementById("studioVisual").innerHTML = renderAnimalVisual(item, "studio-img");
    document.getElementById("studioWord").textContent = item.word;
    document.getElementById("studioHint").textContent =
        `Bấm "Bắt đầu thu âm" rồi đọc to, rõ ràng: "${item.word}"`;

    const replayBtn = document.getElementById("btnReplayUser");
    const feedbackBox = document.getElementById("aiFeedbackBox");
    const analyzingBox = document.getElementById("aiAnalyzingBox");

    analyzingBox.classList.remove("active");

    const existing = practiceRecords[item.id];
    if (existing) {
        replayBtn.style.display = existing.audioBlob ? "inline-flex" : "none";
        feedbackBox.className = "ai-feedback-box " + (existing.passed ? "success" : "warning");
        feedbackBox.innerHTML = existing.feedbackHtml;
    } else {
        replayBtn.style.display = "none";
        feedbackBox.className = "ai-feedback-box";
        feedbackBox.innerHTML = "";
    }
}

// ==================================================
// THU ÂM & AI NGHE KỸ, PHÂN TÍCH CHẶT CHẼ (3.5 GIÂY)
// ==================================================

let mediaRecorder = null;
let audioChunks = [];
let recognition = null;
let isRecording = false;
let recognizedSpeech = "";
let recordingStartTime = 0;

async function measureAudioVolume(blob) {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return { avgLevel: 0.05, durationSec: 1 };
        const ctx = new AudioCtx();
        const arrayBuffer = await blob.arrayBuffer();
        const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
        const channelData = audioBuffer.getChannelData(0);

        let sumSq = 0;
        for (let i = 0; i < channelData.length; i++) {
            sumSq += channelData[i] * channelData[i];
        }
        const rms = Math.sqrt(sumSq / Math.max(1, channelData.length));
        if (ctx.close) ctx.close().catch(() => {});
        return { avgLevel: rms, durationSec: audioBuffer.duration };
    } catch {
        return { avgLevel: 0.05, durationSec: 1 };
    }
}

async function toggleRecording() {
    if (!selectedAnimalObj) {
        alert("Em hãy bấm chọn một con vật trước khi thu âm nhé!");
        return;
    }

    if (isRecording) {
        stopRecording();
        return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        alert("Trình duyệt chưa hỗ trợ thu âm hoặc trang chưa mở qua máy chủ cục bộ (Live Server).");
        return;
    }

    const recordBtn = document.getElementById("btnToggleRecord");

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioChunks = [];
        recognizedSpeech = "";
        recordingStartTime = Date.now();

        mediaRecorder = new MediaRecorder(stream);
        mediaRecorder.ondataavailable = (e) => {
            if (e.data.size > 0) audioChunks.push(e.data);
        };

        mediaRecorder.onstop = () => {
            stream.getTracks().forEach(track => track.stop());
            const audioBlob = new Blob(audioChunks, { type: "audio/webm" });
            const durationMs = Date.now() - recordingStartTime;
            runStrictAIAnalysis(selectedAnimalObj, audioBlob, recognizedSpeech, durationMs);
        };

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            recognition = new SpeechRecognition();
            recognition.lang = "vi-VN";
            recognition.interimResults = false;
            recognition.maxAlternatives = 5;

            recognition.onresult = (event) => {
                const candidates = [];
                for (let i = 0; i < event.results[0].length; i++) {
                    candidates.push(event.results[0][i].transcript.toLowerCase().trim());
                }
                recognizedSpeech = candidates.join(" | ");
            };
            recognition.onerror = () => {};
            try { recognition.start(); } catch {}
        }

        mediaRecorder.start();
        isRecording = true;

        recordBtn.classList.add("recording");
        recordBtn.textContent = "⏹️ Dừng thu âm & Gửi AI";
        document.getElementById("aiFeedbackBox").className = "ai-feedback-box";

        setTimeout(() => {
            if (isRecording) stopRecording();
        }, 6000);

    } catch {
        alert("Không thể truy cập Micro. Em hãy kiểm tra quyền truy cập Micro trên trình duyệt nhé!");
    }
}

function stopRecording() {
    if (!isRecording) return;
    isRecording = false;

    const recordBtn = document.getElementById("btnToggleRecord");
    recordBtn.classList.remove("recording");
    recordBtn.textContent = "🎙️ Bắt đầu thu âm";

    if (recognition) {
        try { recognition.stop(); } catch {}
    }
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
        mediaRecorder.stop();
    }
}

async function runStrictAIAnalysis(item, audioBlob, transcript, durationMs) {
    const analyzingBox = document.getElementById("aiAnalyzingBox");
    const feedbackBox = document.getElementById("aiFeedbackBox");
    const replayBtn = document.getElementById("btnReplayUser");

    analyzingBox.classList.add("active");
    feedbackBox.className = "ai-feedback-box";

    const audioStats = await measureAudioVolume(audioBlob);

    setTimeout(() => {
        analyzingBox.classList.remove("active");

        const rawSpeech = (transcript || "").toLowerCase().replace(/[.,!?]/g, "").trim();
        const wordsHeard = rawSpeech
            .split(/[\s|]+/)
            .map(w => w.trim())
            .filter(Boolean);

        const isSilentOrTooQuiet = audioStats.avgLevel < 0.012 || audioBlob.size < 2000;
        const isTooShort = durationMs < 600 || audioStats.durationSec < 0.55;

        const hasExactRequiredWord = wordsHeard.some(w =>
            item.requiredTokens.some(req => w === req.toLowerCase())
        );

        const matchedConfusion = (item.wrongConfusions || []).find(conf =>
            wordsHeard.some(w => conf.wrong.includes(w))
        );

        const isPassed = !isSilentOrTooQuiet && !isTooShort && hasExactRequiredWord;

        let feedbackHtml = "";
        if (isPassed) {
            const heardPhrase = rawSpeech ? rawSpeech.split("|")[0].trim() : item.word.toLowerCase();
            feedbackHtml = `
                <div style="font-size: 16px; font-weight: 700; margin-bottom: 6px;">
                    🌟 Rất tốt! AI nghe rõ em đọc đúng <strong>"${item.word}"</strong> (${item.emoji})!
                </div>
                <p style="margin: 0 0 8px 0;">
                    Âm thanh rõ ràng, nghe được giọng đọc <em>"${heardPhrase}"</em> chuẩn xác.
                </p>
                <div class="tongue-guide-box">
                    <strong>✅ Cách đặt lưỡi & khẩu hình chuẩn:</strong><br>
                    ${item.tongueGuide}
                </div>
            `;
        } else {
            let specificDiagnosis = "";
            if (isSilentOrTooQuiet || isTooShort) {
                specificDiagnosis = `AI nghe thấy âm thanh còn quá nhỏ hoặc thời gian đọc quá ngắn. Em hãy đưa micro gần hơn, đọc rõ tiếng trong khoảng 1–2 giây để AI nghe kỹ nhé.`;
            } else if (matchedConfusion) {
                specificDiagnosis = `AI nghe thấy gần giống <em>"${rawSpeech.split("|")[0].trim()}"</em>. ${matchedConfusion.reason}`;
            } else if (rawSpeech) {
                specificDiagnosis = `AI nghe ra là <em>"${rawSpeech.split("|")[0].trim()}"</em>, chưa đúng từ mục tiêu <strong>"${item.word}"</strong>. Em hãy đọc lại chậm rãi, rõ từng tiếng nhé!`;
            } else {
                specificDiagnosis = `AI chưa nhận diện rõ từ <strong>"${item.word}"</strong> trong bản thu âm này. Em hãy bấm nghe mẫu lại rồi đọc to, rõ từng âm tiết nhé!`;
            }

            feedbackHtml = `
                <div style="font-size: 16px; font-weight: 700; margin-bottom: 6px;">
                    💡 AI nhận xét & hướng dẫn sửa cho "${item.word}":
                </div>
                <p style="margin: 0 0 8px 0;">${specificDiagnosis}</p>
                <div class="tongue-guide-box">
                    <strong>👅 Cách đặt lưỡi & khẩu hình miệng đúng:</strong><br>
                    ${item.tongueGuide}
                </div>
            `;
        }

        practiceRecords[item.id] = {
            id: item.id,
            word: item.word,
            passed: isPassed,
            transcript: rawSpeech,
            feedbackHtml,
            audioBlob,
            updatedAt: Date.now()
        };

        hasUnsavedWork = true;

        replayBtn.style.display = "inline-flex";
        feedbackBox.className = "ai-feedback-box " + (isPassed ? "success" : "warning");
        feedbackBox.innerHTML = feedbackHtml;

        renderPracticeMiniGrid();
    }, 3500);
}

function replayUserRecording() {
    if (!selectedAnimalObj) return;
    const rec = practiceRecords[selectedAnimalObj.id];
    if (!rec || !rec.audioBlob) return;

    const url = URL.createObjectURL(rec.audioBlob);
    const audio = new Audio(url);
    audio.play();
}

// ==================================================
// HOÀN THÀNH BÀI 2 & CẬP NHẬT CHỦ ĐỀ (id = 2)
// ==================================================

async function completeAnimalLesson() {
    const passedCount = Object.values(practiceRecords).filter(r => r.passed).length;
    if (passedCount < animalsData.length) return;

    const loggedIn = hasActiveSession();
    if (loggedIn) {
        await saveAllRecordingsToDB();
    }

    const store = loggedIn ? localStorage : getGuestStorage();

    let topics = [];
    try {
        topics = JSON.parse(store.getItem("app_completed_topics_list") || "[]");
    } catch {
        topics = [];
    }

    if (!topics.includes(2)) {
        topics.push(2);
        store.setItem("app_completed_topics_list", JSON.stringify(topics));
        store.setItem("completedTopics", JSON.stringify(topics));
    }

    if (loggedIn && typeof window.syncProgressToCloud === "function") {
        await window.syncProgressToCloud(true);
    } else if (loggedIn) {
        window.dispatchEvent(new CustomEvent("progressUpdated"));
    }

    alert("🎉 Chúc mừng em đã hoàn thành Bài 2: Động vật! Tiến độ chủ đề đã được cập nhật.");
}

// ==================================================
// HỎI LƯU FILE ÂM THANH KHI ĐANG ĐỌC DỞ MÀ THOÁT
// ==================================================

function setupExitProtection() {
    document.querySelectorAll("a[href]").forEach((link) => {
        link.addEventListener("click", (e) => {
            const href = link.getAttribute("href");
            if (!href || href.startsWith("#")) return;

            if (hasUnsavedWork && hasActiveSession()) {
                e.preventDefault();
                pendingRedirectUrl = href;
                document.getElementById("exitSaveOverlay").classList.add("show");
            }
        });
    });

    document.getElementById("btnSaveAndLeave")?.addEventListener("click", async () => {
        await saveAllRecordingsToDB();
        document.getElementById("exitSaveOverlay").classList.remove("show");
        if (pendingRedirectUrl) window.location.href = pendingRedirectUrl;
    });

    document.getElementById("btnDiscardAndLeave")?.addEventListener("click", async () => {
        await clearAllRecordingsFromDB();
        document.getElementById("exitSaveOverlay").classList.remove("show");
        if (pendingRedirectUrl) window.location.href = pendingRedirectUrl;
    });

    window.addEventListener("beforeunload", (e) => {
        if (hasUnsavedWork && hasActiveSession()) {
            e.preventDefault();
            e.returnValue = "";
        }
    });
}

// ==================================================
// ĐỔI NGÔN NGỮ
// ==================================================

window.changeLanguage = function (language) {
    currentLanguage = language;
    localStorage.setItem("language", language);

    const vi = language === "vi";

    setText("logoText", vi ? "Học Tập" : "Learning");
    setText("menu-home", vi ? "Trang Chủ" : "Home");
    setText("menu-learning", vi ? "Trung Tâm Học Tập" : "Learning Center");
    setText("menu-sign", vi ? "Phòng luyện phát âm" : "Pronunciation Practice");
    setText("menu-games", vi ? "Trò Chơi" : "Games");
    setText("menu-progress", vi ? "Tiến Độ" : "Progress");
    setText("menu-resource", vi ? "Tài Nguyên" : "Resources");
    setText(
        "animalsNote",
        vi
            ? "💡 Mỗi thẻ có nút 🔊 để nghe cách đọc. Sau khi nghe, em hãy mở Khu vực luyện phát âm bên dưới để thu âm và để AI nghe kỹ từng âm tiết nhé!"
            : "💡 Each card has a 🔊 button to hear pronunciation. After listening, open the Pronunciation Practice Zone below to record and let AI check each syllable!"
    );
    setText("pageTitle", vi ? "Bài 2: Động vật" : "Lesson 2: Animals");
    setText(
        "pageDescription",
        vi
            ? "Học từ vựng về các loài động vật, nghe cách đọc và luyện phát âm cùng AI"
            : "Learn animal names, listen to clear pronunciation, and practice with AI"
    );
    setText("animalsTitle", vi ? "Các loài động vật" : "Familiar Animals");
    setText(
        "animalsDescription",
        vi
            ? "Nhấn nút 🔊 để nghe cách đọc tên từng con vật"
            : "Click 🔊 to hear the pronunciation of each animal"
    );

    setText(
        "aiZoneTitle",
        vi ? "Khu vực luyện phát âm" : "Pronunciation Practice Zone"
    );
    setText(
        "aiZoneSub",
        vi
            ? "Ấn vào đây để chọn từng con vật, thu âm và để AI nghe kỹ cách đọc, sửa lỗi rõ ràng"
            : "Click here to pick an animal, record your voice, and get strict AI feedback"
    );

    setText("footerTitle", vi ? "Luyện phát âm" : "Pronunciation Practice");
    setText(
        "footerText",
        vi
            ? "Luyện phát âm mỗi ngày để nói rõ và tự tin hơn!"
            : "Practice pronunciation every day to speak clearly and confidently!"
    );

    const viBtn = document.getElementById("viBtn");
    const enBtn = document.getElementById("enBtn");
    if (viBtn) viBtn.classList.toggle("active", vi);
    if (enBtn) enBtn.classList.toggle("active", !vi);

    createAnimalsGrid();
    renderPracticeMiniGrid();
};

function setText(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
}

// ==================================================
// ĐỒNG BỘ KHI ĐĂNG NHẬP / ĐĂNG XUẤT
// ==================================================

onAuthStateChanged(auth, async (user) => {
    if (user) {
        await loadSavedRecordingsFromDB();
        renderPracticeMiniGrid();
    } else {
        await resetLessonToInitialOnLogout();
    }
});

// ==================================================
// KHI MỞ TRANG
// ==================================================

document.addEventListener("DOMContentLoaded", async function () {
    document.getElementById("togglePracticeBtn")?.addEventListener("click", window.togglePracticeArea);

    document.getElementById("btnPlaySample")?.addEventListener("click", () => {
        if (selectedAnimalObj) window.playAnimalSample(selectedAnimalObj, null);
    });

    document.getElementById("btnToggleRecord")?.addEventListener("click", toggleRecording);
    document.getElementById("btnReplayUser")?.addEventListener("click", replayUserRecording);
    document.getElementById("btnCompleteLesson2")?.addEventListener("click", completeAnimalLesson);

    setupExitProtection();
    changeLanguage(currentLanguage);

    if (hasActiveSession()) {
        await loadSavedRecordingsFromDB();
    } else {
        practiceRecords = {};
    }
    renderPracticeMiniGrid();
});