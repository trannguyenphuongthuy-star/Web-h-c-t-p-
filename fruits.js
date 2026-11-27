// ==================================================
//                    FRUITS.JS
//        BÀI 3: TRÁI CÂY & AI SỬA PHÁT ÂM KỸ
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
// DỮ LIỆU 20 LOẠI TRÁI CÂY (KHÔNG CÂU VÍ DỤ)
// ==================================================

const fruitsData = [
    {
        id: "tao",
        emoji: "🍎",
        image: "",
        word: "Quả táo",
        wordEn: "Apple",
        audio: "audio/Quả táo.mp3",
        requiredTokens: ["táo"],
        wrongConfusions: [
            { wrong: ["tào", "tảo", "tạo", "tao"], reason: "Em đọc lệch thanh sắc ở tiếng 'táo' (tránh đọc thành 'tào', 'tảo' hay 'tạo')." }
        ],
        tongueGuide: "Đầu lưỡi chạm mặt sau răng cửa trên bật âm 't', mở rộng miệng âm 'a', lướt nhẹ sang 'o' với thanh sắc 'táo' rõ ràng."
    },
    {
        id: "chuoi",
        emoji: "🍌",
        image: "",
        word: "Quả chuối",
        wordEn: "Banana",
        audio: "audio/Quả chuối.mp3",
        requiredTokens: ["chuối"],
        wrongConfusions: [
            { wrong: ["chuỗi", "chuổi", "chuôi"], reason: "Em đọc nhầm thanh sắc ở 'chuối' sang thanh ngã ('chuỗi') hoặc thanh ngang ('chuôi')." }
        ],
        tongueGuide: "Uốn nhẹ đầu lưỡi lên vùng ngạc cứng phát âm 'ch', tròn môi vần 'uôi' và nâng giọng rõ theo thanh sắc 'chuối'."
    },
    {
        id: "cam",
        emoji: "🍊",
        image: "",
        word: "Quả cam",
        wordEn: "Orange",
        audio: "audio/Quả cam.mp3",
        requiredTokens: ["cam"],
        wrongConfusions: [
            { wrong: ["cảm", "cám", "càm", "cạm"], reason: "Em đọc nhầm thanh ngang ở 'cam' sang dấu hỏi/sắc/huyền/nặng." }
        ],
        tongueGuide: "Nâng cuống lưỡi bật âm 'c', mở rộng miệng âm 'a' rồi khép nhẹ hai môi ở âm cuối '-m', giữ giọng đều thanh ngang 'cam'."
    },
    {
        id: "dua_hau",
        emoji: "🍉",
        image: "",
        word: "Quả dưa hấu",
        wordEn: "Watermelon",
        audio: "audio/Quả dưa hấu.mp3",
        requiredTokens: ["dưa", "hấu"],
        wrongConfusions: [
            { wrong: ["dừa", "dứa", "hầu", "hẩu"], reason: "Em đọc lệch dấu thanh ở 'dưa' (thanh ngang) hoặc 'hấu' (thanh sắc)." }
        ],
        tongueGuide: "Đọc rõ 'dưa' thanh ngang rồi bật âm 'h', đọc âm 'â' lướt sang 'u' với thanh sắc 'hấu' dứt khoát."
    },
    {
        id: "nho",
        emoji: "🍇",
        image: "",
        word: "Quả nho",
        wordEn: "Grape",
        audio: "audio/Quả nho.mp3",
        requiredTokens: ["nho"],
        wrongConfusions: [
            { wrong: ["nhỏ", "nhó", "nhò", "nhọ"], reason: "Em đọc chưa đúng thanh ngang ở 'nho' (cần giữ giọng bằng phẳng, không đọc thành 'nhỏ' hay 'nhò')." }
        ],
        tongueGuide: "Đưa mặt lưỡi chạm ngạc cứng phát âm mũi 'nh', tròn môi vừa phải âm 'o' và giữ giọng ngang đều 'nho'."
    },
    {
        id: "dau_tay",
        emoji: "🍓",
        image: "",
        word: "Quả dâu tây",
        wordEn: "Strawberry",
        audio: "audio/Quả dâu tây.mp3",
        requiredTokens: ["dâu", "tây"],
        wrongConfusions: [
            { wrong: ["dầu", "dấu", "tầy", "tấy"], reason: "Em đọc nhầm thanh ngang ở 'dâu' và 'tây' sang thanh huyền hoặc thanh sắc." }
        ],
        tongueGuide: "Giữ giọng bằng phẳng thanh ngang ở cả 'dâu' và 'tây', khép môi nhẹ ở cuối vần 'âu' và nâng đầu lưỡi ở '-y'."
    },
    {
        id: "xoai",
        emoji: "🥭",
        image: "",
        word: "Quả xoài",
        wordEn: "Mango",
        audio: "audio/Quả xoài.mp3",
        requiredTokens: ["xoài"],
        wrongConfusions: [
            { wrong: ["xoải", "xoái", "xoai"], reason: "Em đọc chưa đúng thanh huyền ở 'xoài' (nhầm sang 'xoải' hoặc 'xoái')." }
        ],
        tongueGuide: "Tròn môi bật âm 'x', mở rộng miệng 'a' lướt nhanh lên 'i' rồi hạ giọng đều theo thanh huyền 'xoài'."
    },
    {
        id: "dua_thom",
        emoji: "🍍",
        image: "",
        word: "Quả dứa",
        wordEn: "Pineapple",
        audio: "audio/Quả dứa.mp3",
        requiredTokens: ["dứa", "thơm"],
        wrongConfusions: [
            { wrong: ["dừa", "dưa", "dửa"], reason: "Em đọc nhầm thanh sắc ở 'dứa' sang thanh huyền ('dừa') hoặc thanh ngang ('dưa')." }
        ],
        tongueGuide: "Giữ miệng hơi dẹt âm 'ư' lướt sang 'a' và nâng cao giọng rõ nét theo thanh sắc 'dứa'."
    },
    {
        id: "chanh",
        emoji: "🍋",
        image: "",
        word: "Quả chanh",
        wordEn: "Lemon",
        audio: "audio/Quả chanh.mp3",
        requiredTokens: ["chanh"],
        wrongConfusions: [
            { wrong: ["chành", "chánh", "chảnh"], reason: "Em đọc nhầm thanh ngang ở 'chanh' sang thanh huyền/sắc/hỏi." }
        ],
        tongueGuide: "Uốn nhẹ đầu lưỡi âm 'ch', mở miệng tự nhiên âm 'a' và nâng mặt lưỡi chạm ngạc mềm ở vần '-anh' thanh ngang."
    },
    {
        id: "dao",
        emoji: "🍑",
        image: "",
        word: "Quả đào",
        wordEn: "Peach",
        audio: "audio/Quả đào.mp3",
        requiredTokens: ["đào"],
        wrongConfusions: [
            { wrong: ["đáo", "đảo", "đạo", "đào"], reason: "Em đọc chưa đúng thanh huyền ở 'đào' (cần hạ giọng đều, không đọc thành 'đáo' hay 'đảo')." }
        ],
        tongueGuide: "Đặt đầu lưỡi chạm mặt sau răng cửa trên bật âm 'đ', mở miệng 'a' lướt sang 'o' với thanh huyền 'đào'."
    },
    {
        id: "le",
        emoji: "🍐",
        image: "",
        word: "Quả lê",
        wordEn: "Pear",
        audio: "audio/Quả lê.mp3",
        requiredTokens: ["lê"],
        wrongConfusions: [
            { wrong: ["lễ", "lề", "lé", "lẻ"], reason: "Em đọc nhầm thanh ngang ở 'lê' sang thanh ngã ('lễ'), huyền ('lề') hoặc hỏi ('lẻ')." }
        ],
        tongueGuide: "Đầu lưỡi chạm lợi răng trên phát âm 'l', khép miệng vừa phải âm 'ê' và giữ giọng bằng phẳng 'lê'."
    },
    {
        id: "anh_dao",
        emoji: "🍒",
        image: "",
        word: "Quả anh đào",
        wordEn: "Cherry",
        audio: "audio/Quả anh đào.mp3",
        requiredTokens: ["anh", "đào"],
        wrongConfusions: [
            { wrong: ["ảnh", "ánh", "đáo", "đảo"], reason: "Em đọc lệch dấu thanh ở 'anh' (thanh ngang) hoặc 'đào' (thanh huyền)." }
        ],
        tongueGuide: "Đọc 'anh' thanh ngang rõ ràng rồi chuyển sang 'đào' hạ giọng đều thanh huyền."
    },
    {
        id: "dua_luoi",
        emoji: "🍈",
        image: "",
        word: "Quả dưa lưới",
        wordEn: "Melon",
        audio: "audio/Quả dưa lưới.mp3",
        requiredTokens: ["dưa", "lưới"],
        wrongConfusions: [
            { wrong: ["lười", "lưởi", "lượi"], reason: "Em đọc lệch thanh sắc ở 'lưới' sang thanh huyền ('lười') hoặc hỏi/nặng." }
        ],
        tongueGuide: "Đầu lưỡi chạm lợi răng trên đọc 'l', trượt từ 'ư' sang 'ơ' rồi 'i' với thanh sắc 'lưới' rõ tiếng."
    },
    {
        id: "dua_coco",
        emoji: "🥥",
        image: "",
        word: "Quả dừa",
        wordEn: "Coconut",
        audio: "audio/Quả dừa.mp3",
        requiredTokens: ["dừa"],
        wrongConfusions: [
            { wrong: ["dứa", "dưa", "dửa"], reason: "Em đọc chưa đúng thanh huyền ở 'dừa' (cần hạ giọng đều, không đọc thành 'dứa' hay 'dưa')." }
        ],
        tongueGuide: "Giữ âm 'ư' lướt sang 'a' và hạ giọng đều, trầm êm theo thanh huyền 'dừa'."
    },
    {
        id: "kiwi",
        emoji: "🥝",
        image: "",
        word: "Quả kiwi",
        wordEn: "Kiwi",
        audio: "audio/Quả kiwi.mp3",
        requiredTokens: ["kiwi", "ki", "wi"],
        wrongConfusions: [
            { wrong: ["kỳ", "ký", "kỹ"], reason: "Em đọc lệch âm tiết của từ 'kiwi'." }
        ],
        tongueGuide: "Đọc rõ hai âm tiết 'ki - wi', giữ môi gọn và đọc liền mạch, rõ ràng."
    },
    {
        id: "ca_chua",
        emoji: "🍅",
        image: "",
        word: "Quả cà chua",
        wordEn: "Tomato",
        audio: "audio/Quả cà chua.mp3",
        requiredTokens: ["cà", "chua"],
        wrongConfusions: [
            { wrong: ["cá", "cả", "chùa", "chúa"], reason: "Em đọc sai dấu thanh ở 'cà' (thanh huyền) hoặc 'chua' (thanh ngang)." }
        ],
        tongueGuide: "Hạ giọng đều ở 'cà' (thanh huyền), sau đó uốn nhẹ lưỡi bật 'ch' và giữ giọng ngang đều ở 'chua'."
    },
    {
        id: "bo_fruit",
        emoji: "🥑",
        image: "",
        word: "Quả bơ",
        wordEn: "Avocado",
        audio: "audio/Quả bơ.mp3",
        requiredTokens: ["bơ"],
        wrongConfusions: [
            { wrong: ["bờ", "bở", "bợ", "bớ"], reason: "Em đọc chưa đúng thanh ngang ở 'bơ' (tránh đọc thành 'bờ', 'bở' hay 'bợ')." }
        ],
        tongueGuide: "Mím môi bật nhẹ 'b', tròn môi vừa phải theo âm 'ơ' và giữ giọng bằng phẳng thanh ngang 'bơ'."
    },
    {
        id: "oi",
        emoji: "🍏",
        image: "",
        word: "Quả ổi",
        wordEn: "Guava",
        audio: "audio/Quả ổi.mp3",
        requiredTokens: ["ổi"],
        wrongConfusions: [
            { wrong: ["ối", "ồi", "ỗi", "ôi"], reason: "Em đọc chưa đúng thanh hỏi ở 'ổi' (cần hạ giọng rồi hơi uốn lên nhẹ, không đọc thành 'ối' hay 'ồi')." }
        ],
        tongueGuide: "Tròn môi âm 'ô', lướt nhanh đầu lưỡi lên âm 'i' cuối vần 'ôi' và đọc đúng thanh hỏi 'ổi'."
    },
    {
        id: "thanh_long",
        emoji: "🐉",
        image: "",
        word: "Quả thanh long",
        wordEn: "Dragon fruit",
        audio: "audio/Quả thanh long.mp3",
        requiredTokens: ["thanh", "long"],
        wrongConfusions: [
            { wrong: ["lòng", "lóng", "lỏng"], reason: "Em đọc lệch thanh ngang ở 'thanh' hoặc 'long'." }
        ],
        tongueGuide: "Đọc 'thanh' thanh ngang rõ ràng, sau đó đầu lưỡi chạm lợi răng trên đọc 'l', tròn môi 'o' và nâng cuống lưỡi ở '-ng' thanh ngang 'long'."
    },
    {
        id: "man",
        emoji: "🫐",
        image: "",
        word: "Quả việt quất",
        wordEn: "Blueberry",
        audio: "audio/Quả việt quất.mp3",
        requiredTokens: ["việt", "quất"],
        wrongConfusions: [
            { wrong: ["viết", "việc", "quất"], reason: "Em đọc chưa rõ âm cuối '-t' hoặc dấu nặng/sắc ở 'việt quất'." }
        ],
        tongueGuide: "Đọc 'việt' thanh nặng dứt khoát, sau đó bật 'qu' tròn môi và khép âm cuối '-t' gọn gàng ở 'quất' thanh sắc."
    }
];

function renderFruitVisual(item, sizeClass = "card-visual") {
    if (item.image) {
        return `<img src="${item.image}" alt="${item.word}" class="${sizeClass}">`;
    }
    return `<span class="${sizeClass}" style="display:inline-flex;align-items:center;justify-content:center;font-size:52px;line-height:1;">${item.emoji}</span>`;
}

// ==================================================
// PHÁT ÂM THANH MẪU
// ==================================================

let currentAudio = null;

window.playFruitSample = function (item, button) {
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
// TẠO LƯỚI CÁC THẺ TRÁI CÂY
// ==================================================

function createFruitsGrid() {
    const grid = document.getElementById("fruitsGrid");
    if (!grid) return;

    grid.innerHTML = "";

    fruitsData.forEach((item) => {
        const card = document.createElement("div");
        card.className = "letter-card";

        const titleText = currentLanguage === "vi" ? item.word : `${item.word} (${item.wordEn})`;
        const btnText = currentLanguage === "vi" ? "🔊 Nghe cách đọc" : "🔊 Listen";

        card.innerHTML = `
            <div class="letter-image">${renderFruitVisual(item)}</div>
            <div class="word">${titleText}</div>
            <div class="sound-buttons">
                <button type="button" class="sound-btn" data-fruit-id="${item.id}">
                    ${btnText}
                </button>
            </div>
        `;

        const btn = card.querySelector(".sound-btn");
        btn.addEventListener("click", () => window.playFruitSample(item, btn));

        grid.appendChild(card);
    });
}

// ==================================================
// LƯU TRỮ ÂM THANH & TIẾN ĐỘ BÀI 3 (INDEXEDDB)
// ==================================================

const DB_NAME = "FruitsPronunciationDB_v1";
const STORE_NAME = "fruit_recordings";

let practiceRecords = {};
let selectedFruitObj = null;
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

    selectedFruitObj = null;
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
// GIAO DIỆN LƯỚI TRÁI CÂY LUYỆN ĐỌC & TIẾN ĐỘ
// ==================================================

function renderPracticeMiniGrid() {
    const miniGrid = document.getElementById("practiceMiniGrid");
    if (!miniGrid) return;

    miniGrid.innerHTML = "";

    fruitsData.forEach((item) => {
        const rec = practiceRecords[item.id];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "practice-letter-btn";

        if (selectedFruitObj && selectedFruitObj.id === item.id) {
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

        btn.addEventListener("click", () => selectFruitForPractice(item));
        miniGrid.appendChild(btn);
    });

    updatePracticeProgressUI();
}

function updatePracticeProgressUI() {
    const passedCount = Object.values(practiceRecords).filter(r => r.passed).length;
    const total = fruitsData.length;
    const percent = Math.round((passedCount / total) * 100);

    const textEl = document.getElementById("aiProgressText");
    const fillEl = document.getElementById("aiProgressFill");
    const completeBtn = document.getElementById("btnCompleteLesson3");
    const unlockHint = document.getElementById("unlockHintText");

    if (textEl) {
        textEl.textContent = currentLanguage === "vi"
            ? `Tiến độ luyện đọc: ${passedCount} / ${total} loại trái cây đạt chuẩn`
            : `Practice progress: ${passedCount} / ${total} fruits passed`;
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
                    ? "🌟 Xuất sắc! Em đã đọc đạt chuẩn tất cả trái cây."
                    : "🌟 Awesome! You passed all fruits.";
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

function selectFruitForPractice(item) {
    selectedFruitObj = item;
    renderPracticeMiniGrid();

    const studio = document.getElementById("aiStudioCard");
    if (studio) studio.classList.add("visible");

    document.getElementById("studioVisual").innerHTML = renderFruitVisual(item, "studio-img");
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
// THU ÂM & AI NGHE KỸ, PHÂN TÍCH CHẶT CHẼ (3 GIÂY)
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
    if (!selectedFruitObj) {
        alert("Em hãy bấm chọn một loại trái cây trước khi thu âm nhé!");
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
            runStrictAIAnalysis(selectedFruitObj, audioBlob, recognizedSpeech, durationMs);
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
    }, 3000);
}

function replayUserRecording() {
    if (!selectedFruitObj) return;
    const rec = practiceRecords[selectedFruitObj.id];
    if (!rec || !rec.audioBlob) return;

    const url = URL.createObjectURL(rec.audioBlob);
    const audio = new Audio(url);
    audio.play();
}

// ==================================================
// HOÀN THÀNH BÀI 3 & CẬP NHẬT CHỦ ĐỀ (id = 3)
// ==================================================

async function completeFruitLesson() {
    const passedCount = Object.values(practiceRecords).filter(r => r.passed).length;
    if (passedCount < fruitsData.length) return;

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

    if (!topics.includes(3)) {
        topics.push(3);
        store.setItem("app_completed_topics_list", JSON.stringify(topics));
        store.setItem("completedTopics", JSON.stringify(topics));
    }

    if (loggedIn && typeof window.syncProgressToCloud === "function") {
        await window.syncProgressToCloud(true);
    } else if (loggedIn) {
        window.dispatchEvent(new CustomEvent("progressUpdated"));
    }

    alert("🎉 Chúc mừng em đã hoàn thành Bài 3: Trái cây! Tiến độ chủ đề đã được cập nhật.");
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

    setText("pageTitle", vi ? "Bài 3: Trái cây" : "Lesson 3: Fruits");
    setText(
        "pageDescription",
        vi
            ? "Học từ vựng về các loại trái cây, nghe cách đọc và luyện phát âm cùng AI"
            : "Learn fruit names, listen to clear pronunciation, and practice with AI"
    );
    setText("fruitsTitle", vi ? "Các loại trái cây" : "Fruits");
    setText(
        "fruitsDescription",
        vi
            ? "Nhấn nút 🔊 để nghe cách đọc tên từng loại trái cây"
            : "Click 🔊 to hear the pronunciation of each fruit"
    );

    setText(
        "aiZoneTitle",
        vi ? "Khu vực luyện phát âm" : "Pronunciation Practice Zone"
    );
    setText(
        "aiZoneSub",
        vi
            ? "Ấn vào đây để chọn từng loại trái cây, thu âm và để AI nghe kỹ cách đọc, sửa lỗi rõ ràng"
            : "Click here to pick a fruit, record your voice, and get strict AI feedback"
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

    createFruitsGrid();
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
        if (selectedFruitObj) window.playFruitSample(selectedFruitObj, null);
    });

    document.getElementById("btnToggleRecord")?.addEventListener("click", toggleRecording);
    document.getElementById("btnReplayUser")?.addEventListener("click", replayUserRecording);
    document.getElementById("btnCompleteLesson3")?.addEventListener("click", completeFruitLesson);

    setupExitProtection();
    changeLanguage(currentLanguage);

    if (hasActiveSession()) {
        await loadSavedRecordingsFromDB();
    } else {
        practiceRecords = {};
    }
    renderPracticeMiniGrid();
});