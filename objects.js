// ==================================================
//                    OBJECTS.JS
//     BÀI 4: CÁC ĐỒ VẬT QUEN THUỘC & AI SỬA PHÁT ÂM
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
// DỮ LIỆU 20 ĐỒ VẬT QUEN THUỘC (KHÔNG CÂU VÍ DỤ)
// ==================================================

const objectsData = [
    {
        id: "cai_ban",
        emoji: "🪑",
        image: "",
        word: "Cái bàn",
        wordEn: "Table",
        audio: "audio/Cái bàn.mp3",
        requiredTokens: ["bàn"],
        wrongConfusions: [
            { wrong: ["bán", "bản", "bạn", "ban"], reason: "Em đọc lệch thanh huyền ở tiếng 'bàn' (cần hạ giọng đều, không đọc thành 'bán', 'bản' hay 'bạn')." }
        ],
        tongueGuide: "Mím môi bật nhẹ âm 'b', mở miệng vừa phải âm 'a', khép đầu lưỡi chạm lợi ở '-n' và hạ giọng đều thanh huyền 'bàn'."
    },
    {
        id: "cai_ghe",
        emoji: "💺",
        image: "",
        word: "Cái ghế",
        wordEn: "Chair",
        audio: "audio/Cái ghế.mp3",
        requiredTokens: ["ghế"],
        wrongConfusions: [
            { wrong: ["ghề", "ghẻ", "ghe"], reason: "Em đọc nhầm thanh sắc ở 'ghế' sang thanh huyền ('ghề'), hỏi ('ghẻ') hoặc ngang ('ghe')." }
        ],
        tongueGuide: "Nâng cuống lưỡi bật âm 'gh', giữ môi hơi khép âm 'ê' và nâng giọng rõ theo thanh sắc 'ghế'."
    },
    {
        id: "hop_but",
        emoji: "🗂️",
        image: "",
        word: "Hộp bút",
        wordEn: "Pencil case",
        audio: "audio/Hộp bút.mp3",
        requiredTokens: ["hộp", "bút"],
        wrongConfusions: [
            { wrong: ["họp", "bục", "bụt"], reason: "Em đọc chưa rõ âm cuối '-p' ở 'hộp' hoặc '-t' ở 'bút', hoặc đọc lệch thanh nặng." }
        ],
        tongueGuide: "Đọc 'hộp' thanh nặng khép hai môi gọn ở '-p', sau đó đọc 'bút' thanh sắc khép đầu lưỡi chạm lợi ở '-t'."
    },
    {
        id: "cay_but",
        emoji: "✏️",
        image: "",
        word: "Cây bút",
        wordEn: "Pen",
        audio: "audio/Cây bút.mp3",
        requiredTokens: ["bút"],
        wrongConfusions: [
            { wrong: ["bụt", "bục", "bú"], reason: "Em đọc chưa rõ thanh sắc hoặc âm cuối '-t' ở tiếng 'bút'." }
        ],
        tongueGuide: "Mím môi bật âm 'b', tròn môi âm 'u' và chạm đầu lưỡi lên lợi răng trên để khép gọn âm cuối '-t' với thanh sắc 'bút'."
    },
    {
        id: "cuon_sach",
        emoji: "📖",
        image: "",
        word: "Cuốn sách",
        wordEn: "Book",
        audio: "audio/Cuốn sách.mp3",
        requiredTokens: ["sách"],
        wrongConfusions: [
            { wrong: ["sạch", "xách", "sách"], reason: "Em đọc nhầm phụ âm đầu 's' sang 'x' hoặc lệch thanh sắc ở 'sách'." }
        ],
        tongueGuide: "Đặt đầu lưỡi hơi cong/sát lợi trên bật âm 's' nhẹ nhàng, mở miệng âm 'ă' và khép âm cuối '-ch' gọn gàng với thanh sắc 'sách'."
    },
    {
        id: "dong_ho",
        emoji: "⏰",
        image: "",
        word: "Đồng hồ",
        wordEn: "Clock",
        audio: "audio/Đồng hồ.mp3",
        requiredTokens: ["đồng", "hồ"],
        wrongConfusions: [
            { wrong: ["đông", "đóng", "hố", "hổ"], reason: "Em đọc lệch thanh huyền ở cả 'đồng' và 'hồ'." }
        ],
        tongueGuide: "Hạ giọng đều theo thanh huyền ở cả 'đồng' và 'hồ', tròn môi âm 'ô' và nâng cuống lưỡi ở '-ng' của 'đồng'."
    },
    {
        id: "cap_sach",
        emoji: "🎒",
        image: "",
        word: "Cặp sách",
        wordEn: "School bag",
        audio: "audio/Cặp sách.mp3",
        requiredTokens: ["cặp", "sách"],
        wrongConfusions: [
            { wrong: ["cáp", "cạp", "xách"], reason: "Em đọc chưa đúng thanh nặng/âm cuối '-p' ở 'cặp' hoặc âm đầu 's' ở 'sách'." }
        ],
        tongueGuide: "Đọc 'cặp' thanh nặng khép môi ở '-p', tiếp nối 'sách' thanh sắc rõ ràng."
    },
    {
        id: "cai_coc",
        emoji: "🥛",
        image: "",
        word: "Cái cốc",
        wordEn: "Glass",
        audio: "audio/Cái cốc.mp3",
        requiredTokens: ["cốc"],
        wrongConfusions: [
            { wrong: ["cọc", "cóc", "cộc"], reason: "Em đọc lệch thanh sắc hoặc âm cuối '-c' ở tiếng 'cốc'." }
        ],
        tongueGuide: "Nâng cuống lưỡi bật âm 'c', tròn môi âm 'ô' và khép cuống lưỡi âm cuối '-c' dứt khoát với thanh sắc 'cốc'."
    },
    {
        id: "cai_thia",
        emoji: "🥄",
        image: "",
        word: "Cái thìa",
        wordEn: "Spoon",
        audio: "audio/Cái thìa.mp3",
        requiredTokens: ["thìa"],
        wrongConfusions: [
            { wrong: ["thì", "thía", "thỉa"], reason: "Em đọc chưa rõ vần 'ia' hoặc thanh huyền ở tiếng 'thìa'." }
        ],
        tongueGuide: "Đưa đầu lưỡi giữa hai răng bật hơi nhẹ âm 'th', lướt từ 'i' sang 'a' và hạ giọng đều thanh huyền 'thìa'."
    },
    {
        id: "cai_chen",
        emoji: "🥣",
        image: "",
        word: "Cái chén",
        wordEn: "Bowl",
        audio: "audio/Cái chén.mp3",
        requiredTokens: ["chén"],
        wrongConfusions: [
            { wrong: ["chèn", "chẻn", "chen"], reason: "Em đọc nhầm thanh sắc ở 'chén' sang thanh huyền ('chèn') hoặc thanh ngang ('chen')." }
        ],
        tongueGuide: "Uốn nhẹ đầu lưỡi phát âm 'ch', mở miệng vừa phải âm 'e' và nâng giọng rõ thanh sắc 'chén'."
    },
    {
        id: "cai_keo",
        emoji: "✂️",
        image: "",
        word: "Cái kéo",
        wordEn: "Scissors",
        audio: "audio/Cái kéo.mp3",
        requiredTokens: ["kéo"],
        wrongConfusions: [
            { wrong: ["kèo", "kẻo", "keo"], reason: "Em đọc chưa đúng thanh sắc ở 'kéo' (cần nâng giọng rõ, không đọc thành 'kèo' hay 'keo')." }
        ],
        tongueGuide: "Nâng cuống lưỡi bật âm 'k', mở miệng 'e' lướt nhanh sang 'o' với thanh sắc 'kéo'."
    },
    {
        id: "thuoc_ke",
        emoji: "📏",
        image: "",
        word: "Thước kẻ",
        wordEn: "Ruler",
        audio: "audio/Thước kẻ.mp3",
        requiredTokens: ["thước", "kẻ"],
        wrongConfusions: [
            { wrong: ["thược", "thước", "kè", "ké"], reason: "Em đọc lệch thanh sắc ở 'thước' hoặc thanh hỏi ở 'kẻ'." }
        ],
        tongueGuide: "Đọc 'thước' thanh sắc khép âm cuối '-c', sau đó đọc 'kẻ' thanh hỏi hạ giọng rồi hơi nâng nhẹ cuối tiếng."
    },
    {
        id: "cuc_tay",
        emoji: "🧼",
        image: "",
        word: "Cục tẩy",
        wordEn: "Eraser",
        audio: "audio/Cục tẩy.mp3",
        requiredTokens: ["tẩy"],
        wrongConfusions: [
            { wrong: ["tấy", "tầy", "tây"], reason: "Em đọc chưa đúng thanh hỏi ở 'tẩy' (nhầm sang 'tấy' thanh sắc hoặc 'tây' thanh ngang)." }
        ],
        tongueGuide: "Đầu lưỡi chạm mặt sau răng cửa trên bật âm 't', đọc vần 'ây' theo thanh hỏi 'tẩy' rõ ràng."
    },
    {
        id: "cai_quat",
        emoji: "🪭",
        image: "",
        word: "Cái quạt",
        wordEn: "Fan",
        audio: "audio/Cái quạt.mp3",
        requiredTokens: ["quạt"],
        wrongConfusions: [
            { wrong: ["quạt", "quát", "quạt"], reason: "Em đọc chưa rõ vần 'oat' hoặc thanh nặng ở tiếng 'quạt'." }
        ],
        tongueGuide: "Tròn môi bật 'qu', mở rộng miệng âm 'a' và chạm đầu lưỡi lên lợi khép âm cuối '-t' gọn với thanh nặng 'quạt'."
    },
    {
        id: "cai_den",
        emoji: "💡",
        image: "",
        word: "Cái đèn",
        wordEn: "Lamp",
        audio: "audio/Cái đèn.mp3",
        requiredTokens: ["đèn"],
        wrongConfusions: [
            { wrong: ["đen", "đén", "đẻn"], reason: "Em đọc nhầm thanh huyền ở 'đèn' sang thanh ngang ('đen') hoặc thanh sắc ('đén')." }
        ],
        tongueGuide: "Bật âm 'đ', mở miệng vừa phải âm 'e', chạm đầu lưỡi lên lợi ở '-n' và hạ giọng đều thanh huyền 'đèn'."
    },
    {
        id: "chiec_dep",
        emoji: "🩴",
        image: "",
        word: "Chiếc dép",
        wordEn: "Slipper",
        audio: "audio/Chiếc dép.mp3",
        requiredTokens: ["dép"],
        wrongConfusions: [
            { wrong: ["dẹp", "dép", "dẹp"], reason: "Em đọc chưa rõ thanh sắc hoặc khép môi âm cuối '-p' ở tiếng 'dép'." }
        ],
        tongueGuide: "Đọc rõ 'dép' thanh sắc, mở miệng âm 'e' và khép chặt hai môi ở âm cuối '-p' dứt khoát."
    },
    {
        id: "cai_mu",
        emoji: "🧢",
        image: "",
        word: "Cái mũ",
        wordEn: "Hat",
        audio: "audio/Cái mũ.mp3",
        requiredTokens: ["mũ"],
        wrongConfusions: [
            { wrong: ["mù", "mủ", "mu"], reason: "Em đọc chưa đúng thanh ngã ở 'mũ' (cần có độ luyến nhẹ lên ở cuối tiếng, không đọc thành 'mù' hay 'mủ')." }
        ],
        tongueGuide: "Mím môi phát âm 'm', tròn môi âm 'u' và đọc đúng thanh ngã 'mũ' rõ tiếng."
    },
    {
        id: "cai_o",
        emoji: "☂️",
        image: "",
        word: "Cái ô",
        wordEn: "Umbrella",
        audio: "audio/Cái ô.mp3",
        requiredTokens: ["ô"],
        wrongConfusions: [
            { wrong: ["ồ", "ố", "ổ", "ỗ"], reason: "Em đọc chưa đúng thanh ngang ở 'ô' (cần giữ giọng bằng phẳng, không đọc thành 'ồ' hay 'ố')." }
        ],
        tongueGuide: "Tròn môi vừa phải phát âm 'ô' và giữ giọng bằng phẳng thanh ngang 'ô'."
    },
    {
        id: "chia_khoa",
        emoji: "🔑",
        image: "",
        word: "Chìa khóa",
        wordEn: "Key",
        audio: "audio/Chìa khóa.mp3",
        requiredTokens: ["chìa", "khóa"],
        wrongConfusions: [
            { wrong: ["chìa", "khòa", "khóa"], reason: "Em đọc lệch dấu thanh ở 'chìa' (thanh huyền) hoặc 'khóa' (thanh sắc)." }
        ],
        tongueGuide: "Đọc 'chìa' hạ giọng đều thanh huyền, sau đó tròn môi bật 'kh' và nâng giọng rõ thanh sắc ở 'khóa'."
    },
    {
        id: "dien_thoai",
        emoji: "📱",
        image: "",
        word: "Điện thoại",
        wordEn: "Phone",
        audio: "audio/Điện thoại.mp3",
        requiredTokens: ["điện", "thoại"],
        wrongConfusions: [
            { wrong: ["diễn", "điện", "thoại"], reason: "Em đọc chưa rõ thanh nặng ở 'điện' hoặc vần 'oai' thanh nặng ở 'thoại'." }
        ],
        tongueGuide: "Đọc 'điện' thanh nặng dứt khoát, sau đó bật hơi 'th' và lướt tròn môi 'o - a - i' với thanh nặng ở 'thoại'."
    }
];

function renderObjectVisual(item, sizeClass = "card-visual") {
    if (item.image) {
        return `<img src="${item.image}" alt="${item.word}" class="${sizeClass}">`;
    }
    return `<span class="${sizeClass}" style="display:inline-flex;align-items:center;justify-content:center;font-size:52px;line-height:1;">${item.emoji}</span>`;
}

// ==================================================
// PHÁT ÂM THANH MẪU
// ==================================================

let currentAudio = null;

window.playObjectSample = function (item, button) {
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
// TẠO LƯỚI CÁC THẺ ĐỒ VẬT
// ==================================================

function createObjectsGrid() {
    const grid = document.getElementById("objectsGrid");
    if (!grid) return;

    grid.innerHTML = "";

    objectsData.forEach((item) => {
        const card = document.createElement("div");
        card.className = "letter-card";

        const titleText = currentLanguage === "vi" ? item.word : `${item.word} (${item.wordEn})`;
        const btnText = currentLanguage === "vi" ? "🔊 Nghe cách đọc" : "🔊 Listen";

        card.innerHTML = `
            <div class="letter-image">${renderObjectVisual(item)}</div>
            <div class="word">${titleText}</div>
            <div class="sound-buttons">
                <button type="button" class="sound-btn" data-object-id="${item.id}">
                    ${btnText}
                </button>
            </div>
        `;

        const btn = card.querySelector(".sound-btn");
        btn.addEventListener("click", () => window.playObjectSample(item, btn));

        grid.appendChild(card);
    });
}

// ==================================================
// LƯU TRỮ ÂM THANH & TIẾN ĐỘ BÀI 4 (INDEXEDDB)
// ==================================================

const DB_NAME = "ObjectsPronunciationDB_v1";
const STORE_NAME = "object_recordings";

let practiceRecords = {};
let selectedObjectObj = null;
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

async function resetLessonToInitialOnLogout() {
    const guestStore = getGuestStorage();
    ["app_completed_topics_list", "completedTopics"].forEach((k) => {
        try { guestStore.removeItem(k); } catch {}
    });
    selectedObjectObj = null;
    practiceRecords = {};
    hasUnsavedWork = false;

    const db = await openAudioDB();
    if (db) {
        try {
            const tx = db.transaction(STORE_NAME, "readwrite");
            tx.objectStore(STORE_NAME).clear();
        } catch {}
    }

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
// GIAO DIỆN LƯỚI ĐỒ VẬT LUYỆN ĐỌC & TIẾN ĐỘ
// ==================================================

function renderPracticeMiniGrid() {
    const miniGrid = document.getElementById("practiceMiniGrid");
    if (!miniGrid) return;

    miniGrid.innerHTML = "";

    objectsData.forEach((item) => {
        const rec = practiceRecords[item.id];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "practice-letter-btn";

        if (selectedObjectObj && selectedObjectObj.id === item.id) {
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

        btn.addEventListener("click", () => selectObjectForPractice(item));
        miniGrid.appendChild(btn);
    });

    updatePracticeProgressUI();
}

function updatePracticeProgressUI() {
    const passedCount = Object.values(practiceRecords).filter(r => r.passed).length;
    const total = objectsData.length;
    const percent = Math.round((passedCount / total) * 100);

    const textEl = document.getElementById("aiProgressText");
    const fillEl = document.getElementById("aiProgressFill");
    const completeBtn = document.getElementById("btnCompleteLesson4");
    const unlockHint = document.getElementById("unlockHintText");

    if (textEl) {
        textEl.textContent = currentLanguage === "vi"
            ? `Tiến độ luyện đọc: ${passedCount} / ${total} đồ vật đạt chuẩn`
            : `Practice progress: ${passedCount} / ${total} objects passed`;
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
                    ? "🌟 Xuất sắc! Em đã đọc đạt chuẩn tất cả đồ vật."
                    : "🌟 Awesome! You passed all objects.";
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

function selectObjectForPractice(item) {
    selectedObjectObj = item;
    renderPracticeMiniGrid();

    const studio = document.getElementById("aiStudioCard");
    if (studio) studio.classList.add("visible");

    document.getElementById("studioVisual").innerHTML = renderObjectVisual(item, "studio-img");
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
    if (!selectedObjectObj) {
        alert("Em hãy bấm chọn một đồ vật trước khi thu âm nhé!");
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
            runStrictAIAnalysis(selectedObjectObj, audioBlob, recognizedSpeech, durationMs);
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
    if (!selectedObjectObj) return;
    const rec = practiceRecords[selectedObjectObj.id];
    if (!rec || !rec.audioBlob) return;

    const url = URL.createObjectURL(rec.audioBlob);
    const audio = new Audio(url);
    audio.play();
}

// ==================================================
// HOÀN THÀNH BÀI 4 & CẬP NHẬT CHỦ ĐỀ (id = 4)
// ==================================================

async function completeObjectLesson() {
    const passedCount = Object.values(practiceRecords).filter(r => r.passed).length;
    if (passedCount < objectsData.length) return;

    await saveAllRecordingsToDB();

    const store = (typeof window.isUserLoggedIn === "function" && window.isUserLoggedIn()) ||
                  localStorage.getItem("app_last_visit_date") !== null
        ? localStorage
        : (window.appStorage || sessionStorage);

    let topics = [];
    try {
        topics = JSON.parse(store.getItem("app_completed_topics_list") || "[]");
    } catch {
        topics = [];
    }

    if (!topics.includes(4)) {
        topics.push(4);
        store.setItem("app_completed_topics_list", JSON.stringify(topics));
        store.setItem("completedTopics", JSON.stringify(topics));
    }

    if (typeof window.syncProgressToCloud === "function") {
        await window.syncProgressToCloud(true);
    } else {
        window.dispatchEvent(new CustomEvent("progressUpdated"));
    }

    alert("🎉 Chúc mừng em đã hoàn thành Bài 4: Các đồ vật quen thuộc! Tiến độ chủ đề đã được cập nhật.");
}

// ==================================================
// HỎI LƯU FILE ÂM THANH KHI ĐANG ĐỌC DỞ MÀ THOÁT
// ==================================================

function setupExitProtection() {
    document.querySelectorAll("a[href]").forEach((link) => {
        link.addEventListener("click", (e) => {
            const href = link.getAttribute("href");
            if (!href || href.startsWith("#")) return;

            if (hasUnsavedWork) {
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
        if (hasUnsavedWork) {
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

    setText("pageTitle", vi ? "Bài 4: Các đồ vật quen thuộc" : "Lesson 4: Familiar Objects");
    setText(
        "pageDescription",
        vi
            ? "Học từ vựng về các đồ vật quen thuộc, nghe cách đọc và luyện phát âm cùng AI"
            : "Learn names of familiar objects, listen to clear pronunciation, and practice with AI"
    );
    setText("objectsTitle", vi ? "Các đồ vật quen thuộc" : "Familiar Objects");
    setText(
        "objectsDescription",
        vi
            ? "Nhấn nút 🔊 để nghe cách đọc tên từng đồ vật"
            : "Click 🔊 to hear the pronunciation of each object"
    );

    setText(
        "aiZoneTitle",
        vi ? "Khu vực luyện phát âm" : "Pronunciation Practice Zone"
    );
    setText(
        "aiZoneSub",
        vi
            ? "Ấn vào đây để chọn từng đồ vật, thu âm và để AI nghe kỹ cách đọc, sửa lỗi rõ ràng"
            : "Click here to pick an object, record your voice, and get strict AI feedback"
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

    createObjectsGrid();
    renderPracticeMiniGrid();
};

function setText(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
}

// ==================================================
// KHI MỞ TRANG
// ==================================================

document.addEventListener("DOMContentLoaded", async function () {
    document.getElementById("togglePracticeBtn")?.addEventListener("click", window.togglePracticeArea);

    document.getElementById("btnPlaySample")?.addEventListener("click", () => {
        if (selectedObjectObj) window.playObjectSample(selectedObjectObj, null);
    });

    document.getElementById("btnToggleRecord")?.addEventListener("click", toggleRecording);
    document.getElementById("btnReplayUser")?.addEventListener("click", replayUserRecording);
    document.getElementById("btnCompleteLesson4")?.addEventListener("click", completeObjectLesson);

    setupExitProtection();
    changeLanguage(currentLanguage);

    await loadSavedRecordingsFromDB();
    renderPracticeMiniGrid();
});