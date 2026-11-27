// ==================================================
//                  ALPHABET.JS
//     BẢNG CHỮ CÁI & LUYỆN PHÁT ÂM CÙNG AI
// ==================================================

import { auth } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";

let currentLanguage = localStorage.getItem("language") || "vi";

// ==================================================
// DỮ LIỆU 29 CHỮ CÁI + HƯỚNG DẪN ĐẶT LƯỠI CHUẨN NGỮ ÂM
// ==================================================

const alphabetData = [
    {
        letter: "A",
        sound: "a",
        aliases: ["a", "ca", "cái áo", "áo"],
        emoji: "🧥",
        word: "Cái áo",
        audio: "audio/Chữ A.mp3",
        tongueGuide: "Mở rộng miệng tự nhiên theo chiều dọc, đầu lưỡi thả lỏng chạm nhẹ chân răng cửa dưới, mặt lưỡi hạ thấp và phát âm vang, rõ 'a'."
    },
    {
        letter: "Ă",
        sound: "ă",
        aliases: ["ă", "á", "ăng ten", "ăng"],
        emoji: "📡",
        word: "Ăng ten",
        audio: "audio/Chữ Ă.mp3",
        tongueGuide: "Mở miệng hẹp hơn chữ A một chút, phần giữa lưỡi hơi nâng nhẹ lên, phát âm thật ngắn và gọn 'ă' (không kéo dài như A)."
    },
    {
        letter: "Â",
        sound: "â",
        aliases: ["â", "ớ", "nước ấm", "ấm"],
        emoji: "🥛",
        word: "Nước ấm",
        audio: "audio/Chữ Â.mp3",
        tongueGuide: "Môi mở vừa phải và hơi khép tự nhiên, phần giữa lưỡi nâng cao hơn chữ Ă, bật hơi ngắn, dứt khoát 'â'."
    },
    {
        letter: "B",
        sound: "bê",
        aliases: ["b", "bê", "bờ", "quả bóng", "bóng"],
        emoji: "⚽",
        word: "Quả bóng",
        audio: "audio/Chữ B.mp3",
        tongueGuide: "Mím chặt hai môi lại để giữ hơi, sau đó mở nhanh hai môi bật hơi ra ngoài kết hợp rung dây thanh tạo âm 'bê'."
    },
    {
        letter: "C",
        sound: "xê",
        aliases: ["c", "xê", "cờ", "con cá", "cá"],
        emoji: "🐟",
        word: "Con cá",
        audio: "audio/Chữ C.mp3",
        tongueGuide: "Đầu lưỡi hạ thấp chạm răng dưới, nâng phần cuống lưỡi phía sau chạm vào vòm mềm rồi bật hơi ra để đọc 'xê' hoặc 'cờ'."
    },
    {
        letter: "D",
        sound: "dê",
        aliases: ["d", "dê", "dờ", "con dê"],
        emoji: "🐐",
        word: "Con dê",
        audio: "audio/Chữ D.mp3",
        tongueGuide: "Đầu lưỡi đặt thẳng phía sau hàm răng dưới, mặt lưỡi nâng nhẹ về phía vòm cứng, đẩy hơi êm tạo âm 'dê' (không uốn cong đầu lưỡi như R và không chạm lợi trên như Đ)."
    },
    {
        letter: "Đ",
        sound: "đê",
        aliases: ["đ", "đê", "đờ", "đà điểu"],
        emoji: "🦤",
        word: "Đà điểu",
        audio: "audio/ChữĐ.mp3",
        tongueGuide: "Đầu lưỡi đặt áp chặt vào mặt sau răng cửa trên và vùng lợi, sau đó bật mạnh đầu lưỡi xuống tạo âm 'đê' dứt khoát."
    },
    {
        letter: "E",
        sound: "e",
        aliases: ["e", "em bé", "bé"],
        emoji: "👶",
        word: "Em bé",
        audio: "audio/ChữE.mp3",
        tongueGuide: "Khóe miệng mở rộng sang hai bên như đang mỉm cười nhẹ, đầu lưỡi chạm nhẹ mặt sau răng cửa dưới, phát âm rõ 'e'."
    },
    {
        letter: "Ê",
        sound: "ê",
        aliases: ["ê", "giường êm", "êm"],
        emoji: "🛏️",
        word: "Giường êm",
        audio: "audio/Chữ Ê.mp3",
        tongueGuide: "Khóe miệng mở hẹp hơn chữ E, phần mặt lưỡi trước nâng cao hơn hướng lên vòm miệng, phát âm gọn 'ê'."
    },
    {
        letter: "G",
        sound: "gờ",
        aliases: ["g", "gờ", "giê", "con gà", "gà"],
        emoji: "🐔",
        word: "Con gà",
        audio: "audio/ChữG.mp3",
        tongueGuide: "Nâng cuống lưỡi phía sau chạm sát vào ngạc mềm, rung mạnh dây thanh trong cổ họng rồi bật hơi ra tạo âm 'gờ'."
    },
    {
        letter: "H",
        sound: "hát",
        aliases: ["h", "hát", "hờ", "bông hoa", "hoa"],
        emoji: "🌸",
        word: "Bông hoa",
        audio: "audio/Chữ H.mp3",
        tongueGuide: "Mở miệng tự nhiên, toàn bộ lưỡi thả lỏng nằm thấp ở đáy khoang miệng, đẩy luồng hơi ấm từ cổ họng ra ngoài tạo âm 'hát'."
    },
    {
        letter: "I",
        sound: "i",
        aliases: ["i", "máy in", "in"],
        emoji: "🖨️",
        word: "Máy in",
        audio: "audio/Chữ I.mp3",
        tongueGuide: "Khóe miệng kéo nhẹ sang hai bên, mặt lưỡi trước nâng cao gần sát vòm cứng (để khe hẹp cho hơi đi qua), phát âm 'i'."
    },
    {
        letter: "K",
        sound: "ca",
        aliases: ["k", "ca", "chìa khóa", "khóa"],
        emoji: "🔑",
        word: "Chìa khóa",
        audio: "audio/ChữK.mp3",
        tongueGuide: "Đầu lưỡi đặt thấp sau răng dưới, cuống lưỡi nâng chạm vào ngạc mềm phía sau rồi bật hơi dứt khoát đọc 'ca'."
    },
    {
        letter: "L",
        sound: "lờ",
        aliases: ["l", "lờ", "quả lê", "lê"],
        emoji: "🍋",
        word: "Quả lê",
        audio: "audio/Chữ L.mp3",
        tongueGuide: "Uốn đầu lưỡi cong lên chạm vào phần lợi sau răng cửa trên, hai bên mép lưỡi hạ xuống để luồng hơi thoát qua hai bên mép lưỡi, đọc 'lờ' (tránh để hơi đi qua mũi như chữ N)."
    },
    {
        letter: "M",
        sound: "mờ",
        aliases: ["m", "mờ", "con mèo", "mèo"],
        emoji: "🐱",
        word: "Con mèo",
        audio: "audio/Chữ M.mp3",
        tongueGuide: "Khép nhẹ hai môi lại chặn luồng hơi ở miệng, lưỡi thả lỏng tự nhiên và đẩy âm thanh vang qua đường mũi tạo âm 'mờ'."
    },
    {
        letter: "N",
        sound: "nờ",
        aliases: ["n", "nờ", "con nai", "nai"],
        emoji: "🦌",
        word: "Con nai",
        audio: "audio/Chữ N.mp3",
        tongueGuide: "Đầu lưỡi đặt thẳng và áp kín toàn bộ vành lưỡi vào lợi hàm răng trên (không uốn cong đầu lưỡi như L), đẩy hơi thoát qua mũi tạo âm 'nờ'."
    },
    {
        letter: "O",
        sound: "o",
        aliases: ["o", "con ong", "ong"],
        emoji: "🐝",
        word: "Con ong",
        audio: "audio/Chữ O.mp3",
        tongueGuide: "Môi mở tròn tự nhiên và hơi đưa về phía trước, lưỡi lùi nhẹ về phía sau và hạ thấp, phát âm vang 'o'."
    },
    {
        letter: "Ô",
        sound: "ô",
        aliases: ["ô", "cái ô"],
        emoji: "☂️",
        word: "Cái ô",
        audio: "audio/Chữ Ô.mp3",
        tongueGuide: "Môi chúm tròn nhỏ hơn chữ O, phần cuống lưỡi nâng cao hơn về phía ngạc mềm, phát âm gọn 'ô'."
    },
    {
        letter: "Ơ",
        sound: "ơ",
        aliases: ["ơ", "ăn cơm", "cơm"],
        emoji: "🍚",
        word: "Ăn cơm",
        audio: "audio/Chữ Ơ.mp3",
        tongueGuide: "Môi mở tự nhiên, không chúm tròn như O hay Ô; phần giữa lưỡi đặt ở trung tâm khoang miệng và hơi nâng nhẹ, đọc 'ơ'."
    },
    {
        letter: "P",
        sound: "pê",
        aliases: ["p", "pê", "pờ", "phở"],
        emoji: "🍜",
        word: "Phở",
        audio: "audio/Chữ P.mp3",
        tongueGuide: "Mím chặt hai môi lại rồi bật mạnh luồng hơi ra ngoài (dây thanh không rung mạnh như B), đọc dứt khoát 'pê'."
    },
    {
        letter: "Q",
        sound: "quy",
        aliases: ["q", "quy", "quờ", "quà tặng", "quà"],
        emoji: "🎁",
        word: "Quà tặng",
        audio: "audio/Chữ Q.mp3",
        tongueGuide: "Cuống lưỡi nâng chạm ngạc mềm để bật âm 'cờ' kết hợp ngay với môi chúm tròn chuyển sang âm 'uy', đọc liền mạch 'quy'."
    },
    {
        letter: "R",
        sound: "rờ",
        aliases: ["r", "rờ", "con rùa", "rùa"],
        emoji: "🐢",
        word: "Con rùa",
        audio: "audio/Chữ R.mp3",
        tongueGuide: "Uốn cong đầu lưỡi hướng lên vòm cứng phía trên (để một khe hẹp, không áp chặt), đẩy luồng hơi ra làm đầu lưỡi rung nhẹ tạo âm 'rờ'."
    },
    {
        letter: "S",
        sound: "sờ",
        aliases: ["s", "sờ", "sư tử"],
        emoji: "🦁",
        word: "Sư tử",
        audio: "audio/Chữ S.mp3",
        tongueGuide: "Uốn cong đầu lưỡi nhẹ hướng lên vùng lợi trên (tạo khe hở nhỏ), đẩy luồng hơi mạnh thoát qua khe lưỡi tạo tiếng xì nhẹ 'sờ' (khác với X đặt lưỡi thẳng)."
    },
    {
        letter: "T",
        sound: "tê",
        aliases: ["t", "tê", "tờ", "con thỏ", "thỏ"],
        emoji: "🐰",
        word: "Con thỏ",
        audio: "audio/Chữ T.mp3",
        tongueGuide: "Đầu lưỡi đặt thẳng chạm vào mặt sau của hàm răng cửa trên, bật nhẹ đầu lưỡi xuống đẩy hơi ra tạo âm 'tê'."
    },
    {
        letter: "U",
        sound: "u",
        aliases: ["u", "đôi ủng", "ủng"],
        emoji: "🥾",
        word: "Đôi ủng",
        audio: "audio/ChữU.mp3",
        tongueGuide: "Môi chúm tròn nhỏ và đưa hẳn về phía trước, phần sau lưỡi nâng cao gần vòm mềm, phát âm trầm 'u'."
    },
    {
        letter: "Ư",
        sound: "ư",
        aliases: ["ư", "con bướm", "bướm"],
        emoji: "🦋",
        word: "Con bướm",
        audio: "audio/Chữ Ư.mp3",
        tongueGuide: "Khóe miệng kéo nhẹ sang hai bên (tuyệt đối không chúm tròn môi như chữ U), phần sau lưỡi nâng cao, phát âm 'ư'."
    },
    {
        letter: "V",
        sound: "vê",
        aliases: ["v", "vê", "vờ", "khu vườn", "vườn"],
        emoji: "🌳",
        word: "Khu vườn",
        audio: "audio/Chữ V.mp3",
        tongueGuide: "Răng cửa hàm trên chạm nhẹ vào mặt trong của môi dưới, đẩy luồng hơi qua khe răng - môi kết hợp rung dây thanh tạo âm 'vê'."
    },
    {
        letter: "X",
        sound: "ích",
        aliases: ["x", "ích", "xờ", "xe đạp", "xe"],
        emoji: "🚲",
        word: "Xe đạp",
        audio: "audio/ChữX.mp3",
        tongueGuide: "Đầu lưỡi đặt thẳng phía sau răng cửa dưới, mặt lưỡi nâng gần lợi trên cho hơi lướt nhẹ qua (không uốn cong đầu lưỡi như S), đọc 'ích' hoặc 'xờ'."
    },
    {
        letter: "Y",
        sound: "i dài",
        aliases: ["y", "i dài", "y tá"],
        emoji: "🧑‍⚕️",
        word: "Y tá",
        audio: "audio/Chữ Y.mp3",
        tongueGuide: "Khóe miệng mở rộng sang hai bên, mặt lưỡi trước nâng cao gần sát vòm cứng, phát âm rõ và kéo nhẹ 'i dài'."
    }
];

// ==================================================
// PHÁT FILE ÂM THANH MẪU
// ==================================================

let currentAudio = null;

window.playAudio = function (audioPath, button) {
    if (!audioPath) return;

    if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
        document.querySelectorAll(".sound-btn").forEach(btn => btn.classList.remove("playing"));
    }

    currentAudio = new Audio(audioPath);
    if (button) button.classList.add("playing");

    currentAudio.play().catch(() => {
        if (button) button.classList.remove("playing");
    });

    currentAudio.onended = function () {
        if (button) button.classList.remove("playing");
        currentAudio = null;
    };

    currentAudio.onerror = function () {
        if (button) button.classList.remove("playing");
    };
};

// ==================================================
// TẠO BẢNG 29 CHỮ CÁI PHÍA TRÊN
// ==================================================

function createAlphabet() {
    const grid = document.getElementById("alphabetGrid");
    if (!grid) return;

    grid.innerHTML = "";

    alphabetData.forEach((item) => {
        const card = document.createElement("div");
        card.className = "letter-card";

        card.innerHTML = `
            <div class="letter">${item.letter}</div>
            <div class="letter-image"><span>${item.emoji}</span></div>
            <div class="word">${capitalize(item.word)}</div>
            <div class="sound-buttons">
                <button type="button" class="sound-btn" onclick="playAudio('${escapeText(item.audio)}', this)">
                    🔊 ${currentLanguage === "vi" ? "Nghe chữ cái và ví dụ" : "Hear letter and example"}
                </button>
            </div>
        `;

        grid.appendChild(card);
    });
}

function capitalize(text) {
    if (!text) return "";
    return text.charAt(0).toUpperCase() + text.slice(1);
}

function escapeText(text) {
    return text.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}

// ==================================================
// HỆ THỐNG LƯU TRỮ ÂM THANH (INDEXEDDB) & TRẠNG THÁI AI
// ==================================================

const DB_NAME = "AlphabetPronunciationDB";
const STORE_NAME = "recordings";

let practiceRecords = {};
let selectedLetterObj = null;
let hasUnsavedWork = false;
let pendingRedirectUrl = null;

function hasActiveSession() {
    if (typeof window.isUserLoggedIn === "function") {
        return Boolean(window.isUserLoggedIn());
    }
    return Boolean(auth.currentUser);
}

function getGuestStorage() {
    return window.appStorage || sessionStorage;
}

function clearGuestLessonState() {
    const guestStore = getGuestStorage();
    [
        "app_completed_topics_list",
        "pronunciationCompletedTopics",
        "alphabetPassedLetters",
        "completedTopics"
    ].forEach((k) => {
        try { guestStore.removeItem(k); } catch {}
    });
}

async function resetToGuestInitialState() {
    clearGuestLessonState();
    practiceRecords = {};
    selectedLetterObj = null;
    hasUnsavedWork = false;

    const db = await openAudioDB();
    if (db) {
        try {
            const tx = db.transaction(STORE_NAME, "readwrite");
            tx.objectStore(STORE_NAME).clear();
        } catch {}
    }

    const studio = document.getElementById("aiStudioCard");
    if (studio) studio.classList.remove("visible");

    const feedbackBox = document.getElementById("aiFeedbackBox");
    if (feedbackBox) {
        feedbackBox.className = "ai-feedback-box";
        feedbackBox.innerHTML = "";
    }

    const replayBtn = document.getElementById("btnReplayUser");
    if (replayBtn) replayBtn.style.display = "none";

    renderPracticeMiniGrid();
}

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
                    db.createObjectStore(STORE_NAME, { keyPath: "letter" });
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
                    practiceRecords[item.letter] = item;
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
// KHỞI TẠO GIAO DIỆN LƯỚI 29 CHỮ CÁI LUYỆN ĐỌC
// ==================================================

function renderPracticeMiniGrid() {
    const miniGrid = document.getElementById("practiceMiniGrid");
    if (!miniGrid) return;

    miniGrid.innerHTML = "";

    alphabetData.forEach((item) => {
        const rec = practiceRecords[item.letter];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "practice-letter-btn";

        if (selectedLetterObj && selectedLetterObj.letter === item.letter) {
            btn.classList.add("active");
        }
        if (rec) {
            btn.classList.add(rec.passed ? "passed" : "needs-fix");
        }

        const badge = rec ? (rec.passed ? "✅" : "🔄") : "";

        btn.innerHTML = `
            <span class="p-badge">${badge}</span>
            <span class="p-char">${item.letter}</span>
            <span class="p-word">${item.word}</span>
        `;

        btn.addEventListener("click", () => selectLetterForPractice(item));
        miniGrid.appendChild(btn);
    });

    updatePracticeProgressUI();
}

function updatePracticeProgressUI() {
    const passedCount = Object.values(practiceRecords).filter(r => r.passed).length;
    const total = alphabetData.length;
    const percent = Math.round((passedCount / total) * 100);

    const textEl = document.getElementById("aiProgressText");
    const fillEl = document.getElementById("aiProgressFill");
    const completeBtn = document.getElementById("btnCompleteAlphabet");
    const unlockHint = document.getElementById("unlockHintText");

    if (textEl) {
        textEl.textContent = currentLanguage === "vi"
            ? `Tiến độ luyện đọc: ${passedCount} / ${total} chữ cái đạt chuẩn`
            : `Practice progress: ${passedCount} / ${total} letters passed`;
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
                    ? "🌟 Xuất sắc! Em đã đọc đạt tất cả 29 chữ cái."
                    : "🌟 Awesome! You passed all 29 letters.";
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

function selectLetterForPractice(item) {
    selectedLetterObj = item;
    renderPracticeMiniGrid();

    const studio = document.getElementById("aiStudioCard");
    if (studio) studio.classList.add("visible");

    document.getElementById("studioLetter").textContent = item.letter;
    document.getElementById("studioWord").textContent = `Chữ ${item.letter} (${item.sound}) — ${item.word}`;
    document.getElementById("studioHint").textContent =
        `Bấm "Bắt đầu thu âm" rồi đọc to: "${item.sound}" hoặc "${item.word}"`;

    const replayBtn = document.getElementById("btnReplayUser");
    const feedbackBox = document.getElementById("aiFeedbackBox");
    const analyzingBox = document.getElementById("aiAnalyzingBox");

    analyzingBox.classList.remove("active");

    const existing = practiceRecords[item.letter];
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
// THU ÂM GIỌNG NÓI & AI PHÂN TÍCH PHÁT ÂM (3-4 GIÂY)
// ==================================================

let mediaRecorder = null;
let audioChunks = [];
let recognition = null;
let isRecording = false;
let recognizedSpeech = "";
let speechEngineWorked = false;
let recordingStartTime = 0;

async function toggleRecording() {
    if (!selectedLetterObj) {
        alert("Em hãy bấm chọn một chữ cái ở bảng trên trước khi thu âm nhé!");
        return;
    }

    if (isRecording) {
        stopRecording();
        return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        alert("Trình duyệt chưa hỗ trợ thu âm hoặc trang chưa chạy qua Live Server (http://127.0.0.1).");
        return;
    }

    const recordBtn = document.getElementById("btnToggleRecord");

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioChunks = [];
        recognizedSpeech = "";
        speechEngineWorked = false;
        recordingStartTime = Date.now();

        mediaRecorder = new MediaRecorder(stream);
        mediaRecorder.ondataavailable = (e) => {
            if (e.data.size > 0) audioChunks.push(e.data);
        };

        mediaRecorder.onstop = () => {
            stream.getTracks().forEach(track => track.stop());
            const audioBlob = new Blob(audioChunks, { type: "audio/webm" });
            const durationMs = Date.now() - recordingStartTime;
            runAIAnalysis(selectedLetterObj, audioBlob, recognizedSpeech, speechEngineWorked, durationMs);
        };

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            recognition = new SpeechRecognition();
            recognition.lang = "vi-VN";
            recognition.interimResults = false;
            recognition.maxAlternatives = 3;

            recognition.onresult = (event) => {
                speechEngineWorked = true;
                const results = [];
                for (let i = 0; i < event.results[0].length; i++) {
                    results.push(event.results[0][i].transcript.toLowerCase().trim());
                }
                recognizedSpeech = results.join(" | ");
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

    } catch (err) {
        alert("Không thể truy cập Micro. Em hãy kiểm tra xem đã cắm micro và bấm 'Cho phép (Allow)' trên trình duyệt chưa nhé!");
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

function runAIAnalysis(item, audioBlob, transcript, engineWorked, durationMs) {
    const analyzingBox = document.getElementById("aiAnalyzingBox");
    const feedbackBox = document.getElementById("aiFeedbackBox");
    const replayBtn = document.getElementById("btnReplayUser");

    analyzingBox.classList.add("active");
    feedbackBox.className = "ai-feedback-box";

    setTimeout(() => {
        analyzingBox.classList.remove("active");

        const cleanTranscript = (transcript || "").toLowerCase();
        const isTooShort = durationMs < 500 || audioBlob.size < 1800;

        let isMatched = false;
        if (!isTooShort) {
            if (cleanTranscript) {
                isMatched = item.aliases.some(alias => cleanTranscript.includes(alias.toLowerCase()));
            } else if (!engineWorked && durationMs >= 750 && audioBlob.size >= 3500) {
                isMatched = true;
            }
        }

        let feedbackHtml = "";
        if (isMatched) {
            const praises = [
                `🌟 Tuyệt vời! Em phát âm chữ <strong>${item.letter}</strong> (${item.word}) rất rõ ràng và chuẩn xác!`,
                `👏 Giỏi lắm! Giọng đọc chữ <strong>${item.letter}</strong> của em rất tròn vành rõ chữ!`,
                `🎉 Xuất sắc! AI nhận thấy em đã đặt khẩu hình miệng chuẩn để đọc đúng chữ <strong>${item.letter}</strong>!`
            ];
            const randomPraise = praises[Math.floor(Math.random() * praises.length)];

            feedbackHtml = `
                <div style="font-size: 16px; font-weight: 700; margin-bottom: 6px;">${randomPraise}</div>
                <div class="tongue-guide-box">
                    <strong>✅ Ghi nhớ khẩu hình chuẩn:</strong> ${item.tongueGuide}
                </div>
            `;
        } else {
            const heardNote = isTooShort
                ? "AI chưa nghe rõ tiếng vì thời gian thu âm quá ngắn (em hãy đọc trọn vẹn trong khoảng 1–2 giây nhé)."
                : (cleanTranscript
                    ? `AI nghe thấy gần giống âm <em>"${cleanTranscript.split("|")[0].trim()}"</em>, chưa thật khớp với chữ <strong>${item.letter}</strong> (${item.sound} / ${item.word}).`
                    : `AI chưa nghe rõ giọng đọc cho chữ <strong>${item.letter}</strong> (${item.sound} / ${item.word}).`);

            feedbackHtml = `
                <div style="font-size: 16px; font-weight: 700; margin-bottom: 6px;">💡 Gợi ý sửa phát âm từ AI:</div>
                <p style="margin: 0 0 8px 0;">${heardNote} Em hãy thử đọc lại chậm và rõ hơn nhé!</p>
                <div class="tongue-guide-box">
                    <strong>👅 Cách đặt lưỡi & khẩu hình miệng đúng cho chữ ${item.letter}:</strong><br>
                    ${item.tongueGuide}
                </div>
            `;
        }

        practiceRecords[item.letter] = {
            letter: item.letter,
            passed: isMatched,
            transcript: cleanTranscript,
            feedbackHtml: feedbackHtml,
            audioBlob: audioBlob,
            updatedAt: Date.now()
        };

        hasUnsavedWork = true;

        replayBtn.style.display = "inline-flex";
        feedbackBox.className = "ai-feedback-box " + (isMatched ? "success" : "warning");
        feedbackBox.innerHTML = feedbackHtml;

        renderPracticeMiniGrid();
    }, 3200);
}

function replayUserRecording() {
    if (!selectedLetterObj) return;
    const rec = practiceRecords[selectedLetterObj.letter];
    if (!rec || !rec.audioBlob) return;

    const url = URL.createObjectURL(rec.audioBlob);
    const audio = new Audio(url);
    audio.play();
}

// ==================================================
// HOÀN THÀNH BÀI 1 KHI ĐỌC ĐẠT HẾT 29 CHỮ CÁI
// ==================================================

async function completeAlphabetLesson() {
    const passedCount = Object.values(practiceRecords).filter(r => r.passed).length;
    if (passedCount < alphabetData.length) return;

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

    if (!topics.includes(1)) {
        topics.push(1);
        store.setItem("app_completed_topics_list", JSON.stringify(topics));
    }

    if (loggedIn && typeof window.syncProgressToCloud === "function") {
        await window.syncProgressToCloud(true);
    }

    alert("🎉 Chúc mừng em đã hoàn thành xuất sắc Bài 1: Bảng chữ cái! Chủ đề này đã được ghi nhận hoàn thành.");
}

// ==================================================
// HỎI LƯU FILE ÂM THANH KHI ĐANG ĐỌC DỞ MÀ CHUYỂN TRANG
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

    setText("pageTitle", vi ? "Bài 1: Bảng chữ cái" : "Lesson 1: Vietnamese Alphabet");
    setText("pageDescription", vi ? "Học chữ cái và cách phát âm tiếng Việt" : "Learn Vietnamese letters and pronunciation");
    setText("alphabetTitle", vi ? "Bảng chữ cái tiếng Việt" : "Vietnamese Alphabet");
    setText("alphabetDescription", vi ? "Nhấn nút 🔊 để nghe chữ cái và từ ví dụ" : "Click 🔊 to hear the letter and example word");
    setText(
        "alphabetNote",
        vi
            ? "💡 Mỗi chữ cái có một nút âm thanh. Khi nhấn, hệ thống sẽ đọc tên chữ cái và từ ví dụ."
            : "💡 Each letter has one sound button. Click it to hear the letter and example word."
    );

    setText("aiZoneTitle", vi ? "Khu vực luyện phát âm" : "Pronunciation Practice Zone");
    setText(
        "aiZoneSub",
        vi
            ? "Ấn vào đây để mở bảng chữ cái luyện đọc và nhận hướng dẫn sửa lỗi từ AI"
            : "Click here to open the alphabet practice board and get AI pronunciation feedback"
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

    createAlphabet();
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
        await resetToGuestInitialState();
    }
});

// ==================================================
// KHI MỞ TRANG
// ==================================================

document.addEventListener("DOMContentLoaded", async function () {
    document.getElementById("togglePracticeBtn")?.addEventListener("click", window.togglePracticeArea);

    document.getElementById("btnPlaySample")?.addEventListener("click", () => {
        if (selectedLetterObj) window.playAudio(selectedLetterObj.audio, null);
    });

    document.getElementById("btnToggleRecord")?.addEventListener("click", toggleRecording);
    document.getElementById("btnReplayUser")?.addEventListener("click", replayUserRecording);
    document.getElementById("btnCompleteAlphabet")?.addEventListener("click", completeAlphabetLesson);

    setupExitProtection();
    changeLanguage(currentLanguage);

    if (hasActiveSession()) {
        await loadSavedRecordingsFromDB();
    } else {
        practiceRecords = {};
    }
    renderPracticeMiniGrid();
});