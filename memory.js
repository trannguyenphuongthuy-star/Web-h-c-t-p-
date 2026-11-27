// ==================================================
//                      MEMORY.JS
//  TRÒ CHƠI GHI NHỚ (20 THẺ/LƯỢT TỪ NGÂN HÀNG 40 THẺ)
// ==================================================

import { auth, db } from "./firebase.js";
import { doc, setDoc, getDoc } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

let currentLanguage = localStorage.getItem("language") || "vi";
const PAIRS_PER_ROUND = 10; // 10 cặp = 20 thẻ mỗi lượt chơi

// ==================================================
// NGÂN HÀNG 40 THẺ (20 CẶP):
// - 10 cặp: Chữ cái <-> Âm thanh đọc chuẩn
// - 10 cặp: Hình ảnh <-> Từ ngữ
// ==================================================

const CARD_PAIRS_POOL = [
    // --- NHÓM 1: CHỮ CÁI <-> ÂM THANH ĐỌC CHUẨN (10 cặp = 20 thẻ) ---
    {
        pairId: "L01",
        type: "letter-sound",
        a: { kindVi: "Chữ cái", kindEn: "Letter", label: "A", speakVi: "Chữ A", speakEn: "Letter A", isSoundCard: false },
        b: { kindVi: "Âm thanh", kindEn: "Audio", label: "🔊 Nghe âm", speakVi: "Chữ A", speakEn: "Letter A", isSoundCard: true }
    },
    {
        pairId: "L02",
        type: "letter-sound",
        a: { kindVi: "Chữ cái", kindEn: "Letter", label: "Ă", speakVi: "Chữ Ă", speakEn: "Letter A breve", isSoundCard: false },
        b: { kindVi: "Âm thanh", kindEn: "Audio", label: "🔊 Nghe âm", speakVi: "Chữ Ă", speakEn: "Letter A breve", isSoundCard: true }
    },
    {
        pairId: "L03",
        type: "letter-sound",
        a: { kindVi: "Chữ cái", kindEn: "Letter", label: "Â", speakVi: "Chữ Â", speakEn: "Letter A circumflex", isSoundCard: false },
        b: { kindVi: "Âm thanh", kindEn: "Audio", label: "🔊 Nghe âm", speakVi: "Chữ Â", speakEn: "Letter A circumflex", isSoundCard: true }
    },
    {
        pairId: "L04",
        type: "letter-sound",
        a: { kindVi: "Chữ cái", kindEn: "Letter", label: "B", speakVi: "Chữ B", speakEn: "Letter B", isSoundCard: false },
        b: { kindVi: "Âm thanh", kindEn: "Audio", label: "🔊 Nghe âm", speakVi: "Chữ B", speakEn: "Letter B", isSoundCard: true }
    },
    {
        pairId: "L05",
        type: "letter-sound",
        a: { kindVi: "Chữ cái", kindEn: "Letter", label: "Đ", speakVi: "Chữ Đ", speakEn: "Letter D stroke", isSoundCard: false },
        b: { kindVi: "Âm thanh", kindEn: "Audio", label: "🔊 Nghe âm", speakVi: "Chữ Đ", speakEn: "Letter D stroke", isSoundCard: true }
    },
    {
        pairId: "L06",
        type: "letter-sound",
        a: { kindVi: "Chữ cái", kindEn: "Letter", label: "Ê", speakVi: "Chữ Ê", speakEn: "Letter E circumflex", isSoundCard: false },
        b: { kindVi: "Âm thanh", kindEn: "Audio", label: "🔊 Nghe âm", speakVi: "Chữ Ê", speakEn: "Letter E circumflex", isSoundCard: true }
    },
    {
        pairId: "L07",
        type: "letter-sound",
        a: { kindVi: "Chữ cái", kindEn: "Letter", label: "Ô", speakVi: "Chữ Ô", speakEn: "Letter O circumflex", isSoundCard: false },
        b: { kindVi: "Âm thanh", kindEn: "Audio", label: "🔊 Nghe âm", speakVi: "Chữ Ô", speakEn: "Letter O circumflex", isSoundCard: true }
    },
    {
        pairId: "L08",
        type: "letter-sound",
        a: { kindVi: "Chữ cái", kindEn: "Letter", label: "Ơ", speakVi: "Chữ Ơ", speakEn: "Letter O horn", isSoundCard: false },
        b: { kindVi: "Âm thanh", kindEn: "Audio", label: "🔊 Nghe âm", speakVi: "Chữ Ơ", speakEn: "Letter O horn", isSoundCard: true }
    },
    {
        pairId: "L09",
        type: "letter-sound",
        a: { kindVi: "Chữ cái", kindEn: "Letter", label: "Ư", speakVi: "Chữ Ư", speakEn: "Letter U horn", isSoundCard: false },
        b: { kindVi: "Âm thanh", kindEn: "Audio", label: "🔊 Nghe âm", speakVi: "Chữ Ư", speakEn: "Letter U horn", isSoundCard: true }
    },
    {
        pairId: "L10",
        type: "letter-sound",
        a: { kindVi: "Chữ cái", kindEn: "Letter", label: "H", speakVi: "Chữ H", speakEn: "Letter H", isSoundCard: false },
        b: { kindVi: "Âm thanh", kindEn: "Audio", label: "🔊 Nghe âm", speakVi: "Chữ H", speakEn: "Letter H", isSoundCard: true }
    },

    // --- NHÓM 2: HÌNH ẢNH <-> TỪ NGỮ (10 cặp = 20 thẻ) ---
    {
        pairId: "W01",
        type: "image-word",
        a: { kindVi: "Hình ảnh", kindEn: "Image", label: "🐱", speakVi: "Con mèo", speakEn: "Cat", isImageCard: true },
        b: { kindVi: "Từ ngữ", kindEn: "Word", label: "Con mèo", speakVi: "Con mèo", speakEn: "Cat", isImageCard: false }
    },
    {
        pairId: "W02",
        type: "image-word",
        a: { kindVi: "Hình ảnh", kindEn: "Image", label: "🐶", speakVi: "Con chó", speakEn: "Dog", isImageCard: true },
        b: { kindVi: "Từ ngữ", kindEn: "Word", label: "Con chó", speakVi: "Con chó", speakEn: "Dog", isImageCard: false }
    },
    {
        pairId: "W03",
        type: "image-word",
        a: { kindVi: "Hình ảnh", kindEn: "Image", label: "🐘", speakVi: "Con voi", speakEn: "Elephant", isImageCard: true },
        b: { kindVi: "Từ ngữ", kindEn: "Word", label: "Con voi", speakVi: "Con voi", speakEn: "Elephant", isImageCard: false }
    },
    {
        pairId: "W04",
        type: "image-word",
        a: { kindVi: "Hình ảnh", kindEn: "Image", label: "🐰", speakVi: "Con thỏ", speakEn: "Rabbit", isImageCard: true },
        b: { kindVi: "Từ ngữ", kindEn: "Word", label: "Con thỏ", speakVi: "Con thỏ", speakEn: "Rabbit", isImageCard: false }
    },
    {
        pairId: "W05",
        type: "image-word",
        a: { kindVi: "Hình ảnh", kindEn: "Image", label: "🍌", speakVi: "Quả chuối", speakEn: "Banana", isImageCard: true },
        b: { kindVi: "Từ ngữ", kindEn: "Word", label: "Quả chuối", speakVi: "Quả chuối", speakEn: "Banana", isImageCard: false }
    },
    {
        pairId: "W06",
        type: "image-word",
        a: { kindVi: "Hình ảnh", kindEn: "Image", label: "🍎", speakVi: "Quả táo", speakEn: "Apple", isImageCard: true },
        b: { kindVi: "Từ ngữ", kindEn: "Word", label: "Quả táo", speakVi: "Quả táo", speakEn: "Apple", isImageCard: false }
    },
    {
        pairId: "W07",
        type: "image-word",
        a: { kindVi: "Hình ảnh", kindEn: "Image", label: "🍊", speakVi: "Quả cam", speakEn: "Orange", isImageCard: true },
        b: { kindVi: "Từ ngữ", kindEn: "Word", label: "Quả cam", speakVi: "Quả cam", speakEn: "Orange", isImageCard: false }
    },
    {
        pairId: "W08",
        type: "image-word",
        a: { kindVi: "Hình ảnh", kindEn: "Image", label: "🍉", speakVi: "Quả dưa hấu", speakEn: "Watermelon", isImageCard: true },
        b: { kindVi: "Từ ngữ", kindEn: "Word", label: "Quả dưa hấu", speakVi: "Quả dưa hấu", speakEn: "Watermelon", isImageCard: false }
    },
    {
        pairId: "W09",
        type: "image-word",
        a: { kindVi: "Hình ảnh", kindEn: "Image", label: "📖", speakVi: "Cuốn sách", speakEn: "Book", isImageCard: true },
        b: { kindVi: "Từ ngữ", kindEn: "Word", label: "Cuốn sách", speakVi: "Cuốn sách", speakEn: "Book", isImageCard: false }
    },
    {
        pairId: "W10",
        type: "image-word",
        a: { kindVi: "Hình ảnh", kindEn: "Image", label: "✏️", speakVi: "Cây bút", speakEn: "Pen", isImageCard: true },
        b: { kindVi: "Từ ngữ", kindEn: "Word", label: "Cây bút", speakVi: "Cây bút", speakEn: "Pen", isImageCard: false }
    }
];

// ==================================================
// LƯU TRỮ ĐIỂM & ĐỒNG BỘ BẢNG XẾP HẠNG
// ==================================================

function getStore() {
    if (typeof window.isUserLoggedIn === "function" && window.isUserLoggedIn()) {
        return localStorage;
    }
    return window.appStorage || localStorage;
}

function getTotalScore() {
    const store = getStore();
    return Number(store.getItem("gameTotalScore") ?? localStorage.getItem("gameTotalScore") ?? 0) || 0;
}

async function syncScoreToLeaderboard(nextScore) {
    const user = auth.currentUser;
    if (!user) return;
    try {
        const ref = doc(db, "leaderboard", user.uid);
        const snap = await getDoc(ref);
        const oldScore = snap.exists() ? (Number(snap.data().score) || 0) : 0;
        if (nextScore > oldScore) {
            const name =
                (snap.exists() && snap.data().name) ||
                user.displayName ||
                (user.email ? user.email.split("@")[0] : "Người chơi");
            await setDoc(ref, { name, score: nextScore, updatedAt: Date.now() }, { merge: true });
        }
    } catch (e) {
        console.error("Lỗi đồng bộ điểm Ghi Nhớ lên BXH:", e);
    }
}

function addScorePoints(points) {
    const nextScore = getTotalScore() + points;
    const store = getStore();
    store.setItem("gameTotalScore", String(nextScore));
    if (typeof window.isUserLoggedIn === "function" && window.isUserLoggedIn()) {
        localStorage.setItem("gameTotalScore", String(nextScore));
    }
    renderScoreUI();
    syncScoreToLeaderboard(nextScore);
    if (typeof window.syncProgressToCloud === "function") {
        window.syncProgressToCloud(true);
    } else if (typeof window.markStudyActivity === "function") {
        window.markStudyActivity();
    }
}

function renderScoreUI() {
    const totalEl = document.getElementById("totalGameScore");
    if (totalEl) totalEl.textContent = getTotalScore();

    const matchedEl = document.getElementById("matchedPairsCount");
    if (matchedEl) matchedEl.textContent = `${matchedPairs} / ${PAIRS_PER_ROUND}`;

    const roundScoreEl = document.getElementById("roundScoreValue");
    if (roundScoreEl) roundScoreEl.textContent = `+${roundScore}đ`;

    const movesEl = document.getElementById("movesCount");
    if (movesEl) movesEl.textContent = String(movesCount);
}

// ==================================================
// ÂM THANH ĐÚNG / SAI & ĐỌC CHUẨN
// ==================================================

function playResultSound(isCorrect) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const notes = isCorrect ? [523.25, 659.25, 783.99] : [330, 246.94];

    notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = isCorrect ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.13);
        gain.gain.setValueAtTime(0.22, ctx.currentTime + idx * 0.13);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.13 + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.13);
        osc.stop(ctx.currentTime + idx * 0.13 + 0.3);
    });
}

function speakCardText(card) {
    if (!card || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const text = currentLanguage === "vi" ? card.speakVi : (card.speakEn || card.speakVi);
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = currentLanguage === "vi" ? "vi-VN" : "en-US";
    utter.rate = 0.86;
    window.speechSynthesis.speak(utter);
}

// ==================================================
// LOGIC LẬT 20 THẺ (10 CẶP RANDOM TỪ 40 THẺ)
// ==================================================

function shuffleArray(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function buildTwentyCardsDeck() {
    // Chọn 10 cặp ngẫu nhiên từ 20 cặp (40 thẻ)
    const pickedPairs = shuffleArray(CARD_PAIRS_POOL).slice(0, PAIRS_PER_ROUND);
    const cards = [];

    pickedPairs.forEach((pair, idx) => {
        cards.push({
            uid: `${pair.pairId}-A-${idx}`,
            pairId: pair.pairId,
            kindVi: pair.a.kindVi,
            kindEn: pair.a.kindEn,
            label: pair.a.label,
            speakVi: pair.a.speakVi,
            speakEn: pair.a.speakEn,
            isSoundCard: Boolean(pair.a.isSoundCard),
            isImageCard: Boolean(pair.a.isImageCard),
            matched: false
        });
        cards.push({
            uid: `${pair.pairId}-B-${idx}`,
            pairId: pair.pairId,
            kindVi: pair.b.kindVi,
            kindEn: pair.b.kindEn,
            label: pair.b.label,
            speakVi: pair.b.speakVi,
            speakEn: pair.b.speakEn,
            isSoundCard: Boolean(pair.b.isSoundCard),
            isImageCard: Boolean(pair.b.isImageCard),
            matched: false
        });
    });

    return shuffleArray(cards);
}

let deck = [];
let flippedCards = [];
let lockBoard = false;
let matchedPairs = 0;
let roundScore = 0;
let movesCount = 0;

function setFeedback(text, stateClass = "") {
    const el = document.getElementById("memoryFeedback");
    if (!el) return;
    el.textContent = text;
    el.className = "feedback-banner" + (stateClass ? ` ${stateClass}` : "");
}

function renderDeck() {
    const grid = document.getElementById("cardsGrid");
    if (!grid) return;
    grid.innerHTML = "";

    deck.forEach((card, index) => {
        const cardEl = document.createElement("div");
        cardEl.className = "memory-card" + (card.matched ? " matched flipped" : "");
        cardEl.dataset.index = String(index);

        const kindText = currentLanguage === "vi" ? card.kindVi : card.kindEn;
        const mainClass = card.isImageCard ? "card-main-symbol" : "card-main-text";

        cardEl.innerHTML = `
            <div class="memory-card-inner">
                <div class="card-face card-back">
                    <div class="card-back-q">?</div>
                    <div class="card-back-sub">${currentLanguage === "vi" ? "Lật thẻ" : "Flip"}</div>
                </div>
                <div class="card-face card-front">
                    <span class="card-kind-tag">${kindText}</span>
                    <div class="${mainClass}">${card.label}</div>
                    <button type="button" class="btn-card-speak" data-speak-idx="${index}">
                        🔊 ${currentLanguage === "vi" ? "Nghe" : "Listen"}
                    </button>
                </div>
            </div>
        `;

        cardEl.addEventListener("click", (e) => {
            if (e.target.closest(".btn-card-speak")) {
                e.stopPropagation();
                speakCardText(card);
                return;
            }
            handleFlipCard(index, cardEl);
        });

        grid.appendChild(cardEl);
    });
}

function handleFlipCard(index, cardEl) {
    if (lockBoard) return;
    const card = deck[index];
    if (!card || card.matched || cardEl.classList.contains("flipped")) return;

    cardEl.classList.add("flipped");
    flippedCards.push({ index, card, el: cardEl });

    // Đọc chuẩn phát âm khi lật thẻ âm thanh hoặc chữ cái
    speakCardText(card);

    if (flippedCards.length < 2) return;

    movesCount += 1;
    lockBoard = true;

    const [first, second] = flippedCards;
    const isMatch = first.card.pairId === second.card.pairId;

    playResultSound(isMatch);

    if (isMatch) {
        first.card.matched = true;
        second.card.matched = true;
        first.el.classList.add("matched");
        second.el.classList.add("matched");

        matchedPairs += 1;
        roundScore += 10;
        addScorePoints(10);

        setFeedback(
            currentLanguage === "vi"
                ? `✅ Ghép đúng cặp "${first.card.speakVi}"! +10 điểm.`
                : `✅ Matched "${first.card.speakEn}"! +10 points.`,
            "is-correct"
        );

        flippedCards = [];
        lockBoard = false;
        renderScoreUI();

        if (matchedPairs === PAIRS_PER_ROUND) {
            setTimeout(showRoundSummary, 550);
        }
    } else {
        first.el.classList.add("wrong-shake");
        second.el.classList.add("wrong-shake");

        setFeedback(
            currentLanguage === "vi"
                ? "❌ Chưa khớp cặp (0 điểm trừ). Hãy nhớ vị trí và thử lại nhé!"
                : "❌ Not a match (0 penalty). Try again!",
            "is-wrong"
        );

        setTimeout(() => {
            first.el.classList.remove("flipped", "wrong-shake");
            second.el.classList.remove("flipped", "wrong-shake");
            flippedCards = [];
            lockBoard = false;
        }, 850);

        renderScoreUI();
    }
}

function showRoundSummary() {
    document.getElementById("cardsGrid").style.display = "none";
    document.getElementById("memorySummaryCard").style.display = "block";
    document.getElementById("summaryRoundScore").textContent = `+${roundScore}đ`;
    document.getElementById("summaryMoves").textContent = String(movesCount);
    document.getElementById("summaryTotalScore").textContent = `${getTotalScore()}đ`;
}

function startNewRound() {
    deck = buildTwentyCardsDeck();
    flippedCards = [];
    lockBoard = false;
    matchedPairs = 0;
    roundScore = 0;
    movesCount = 0;

    document.getElementById("cardsGrid").style.display = "grid";
    document.getElementById("memorySummaryCard").style.display = "none";

    setFeedback(
        currentLanguage === "vi"
            ? "Đã xáo trộn bộ 20 thẻ mới! Hãy lật để ghép chữ cái với âm thanh đọc chuẩn hoặc hình ảnh với từ ngữ."
            : "Shuffled a new 20-card deck! Match letters with audio or images with words."
    );

    renderScoreUI();
    renderDeck();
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
        memoryMainTitle: vi ? "🧠 Trò Chơi Ghi Nhớ (Lật Thẻ)" : "🧠 Memory Card Game",
        memoryMainSub: vi
            ? "Mỗi lượt 20 thẻ (10 cặp) chọn ngẫu nhiên từ ngân hàng 40 thẻ. Ghép đúng +10 điểm, sai không bị trừ điểm!"
            : "20 cards (10 pairs) per round picked randomly from 40 cards. +10 points per match, no penalty!",
        labelMatchedPairs: vi ? "Cặp đã ghép:" : "Matched pairs:",
        labelRoundScore: vi ? "Điểm ván này:" : "Round score:",
        labelMoves: vi ? "Lượt lật:" : "Moves:",
        btnNewDeck: vi ? "🔀 Đổi bộ 20 thẻ mới" : "🔀 New 20-card deck"
    };

    Object.entries(map).forEach(([id, text]) => {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
    });

    renderDeck();
};

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("btnNewDeck")?.addEventListener("click", startNewRound);
    document.getElementById("btnPlayAgain")?.addEventListener("click", startNewRound);
    window.addEventListener("progressUpdated", renderScoreUI);

    window.changeLanguage(currentLanguage);
    startNewRound();
});