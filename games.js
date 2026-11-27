// =========================================
// GAMES.JS
// TRANG TRÒ CHƠI + BẢNG XẾP HẠNG
// =========================================

import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";

import {
    collection,
    query,
    orderBy,
    limit,
    getDocs,
    doc,
    getDoc,
    setDoc
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";


// =========================================
// NGÔN NGỮ HIỆN TẠI
// =========================================

let currentLanguage = localStorage.getItem("language") || "vi";


// =========================================
// ĐỔI NGÔN NGỮ
// =========================================

window.changeLanguage = async function(language) {
    currentLanguage = language;
    localStorage.setItem("language", language);

    const vi = {
        logo: "Học Tập",
        home: "Trang Chủ",
        learning: "Trung Tâm Học Tập",
        sign: "Phòng luyện phát âm",
        games: "Trò Chơi",
        progress: "Tiến Độ",
        resources: "Tài Nguyên",
        title: "Bảng Xếp Hạng",
        desc: "Những người chơi có điểm cao nhất"
    };

    const en = {
        logo: "Learning",
        home: "Home",
        learning: "Learning Center",
        sign: "Pronunciation Practice",
        games: "Games",
        progress: "Progress",
        resources: "Resources",
        title: "Leaderboard",
        desc: "Top players"
    };

    const text = language === "en" ? en : vi;

    function setText(id, value) {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    }

    setText("logoText", text.logo);
    setText("menu-home", text.home);
    setText("menu-learning", text.learning);
    setText("menu-sign", text.sign);
    setText("menu-games", text.games);
    setText("menu-progress", text.progress);
    setText("menu-resource", text.resources);
    setText("leaderboardTitle", text.title);
    setText("leaderboardDesc", text.desc);

    await loadLeaderboard();
};


// =========================================
// MỞ GAME
// =========================================

function getSharedScore() {
    const raw =
        (typeof window.isUserLoggedIn === "function" && window.isUserLoggedIn()
            ? localStorage.getItem("gameTotalScore")
            : (window.appStorage?.getItem("gameTotalScore") ?? localStorage.getItem("gameTotalScore"))) ??
        localStorage.getItem("gameTotalScore") ??
        0;
    return Number(raw) || 0;
}

async function syncCurrentUserLeaderboard(user) {
    if (!user) return;
    const actualScore = getSharedScore();

    try {
        const userRef = doc(db, "leaderboard", user.uid);
        const userSnap = await getDoc(userRef);

        // Nếu chưa có trên BXH và điểm thực tế = 0 thì không đẩy lên để tránh dòng 0 điểm
        if (!userSnap.exists() && actualScore <= 0) {
            return;
        }

        const existingData = userSnap.exists() ? userSnap.data() : {};
        const existingName = existingData.name || "";
        const playerName =
            (existingName && String(existingName).trim()) ||
            (user.displayName && user.displayName.trim()) ||
            (user.email ? user.email.split("@")[0] : "Người chơi");

        await setDoc(
            userRef,
            {
                name: playerName,
                score: actualScore,
                updatedAt: Date.now()
            },
            { merge: true }
        );

        updateSharedScoreDisplay();
        window.dispatchEvent(new CustomEvent("progressUpdated"));
    } catch (err) {
        console.error("Lỗi đồng bộ điểm thực tế lên BXH:", err);
    }
}


// =========================================
// HIỂN THỊ BẢNG XẾP HẠNG
// =========================================

let isLoadingLeaderboard = false;
let pendingLeaderboardReload = false;

async function loadLeaderboard() {
    const listEl = document.getElementById("leaderboardList");
    if (!listEl) return;

    try {
        const q = query(
            collection(db, "leaderboard"),
            orderBy("score", "desc"),
            limit(3)
        );
        const snapshot = await getDocs(q);

        const players = [];
        snapshot.forEach((docSnap) => {
            const data = docSnap.data();
            const score = Number(data.score || 0);
            if (score > 0) {
                players.push({
                    id: docSnap.id,
                    name: data.name || "Người chơi",
                    score
                });
            }
        });
        

        // Đảm bảo sắp xếp giảm dần và chỉ lấy đúng 3 người đầu
        const top3 = players
            .sort((a, b) => b.score - a.score)
            .slice(0, 3);

        if (top3.length === 0) {
            listEl.innerHTML = `<p style="text-align:center;color:#64748b;">Chưa có dữ liệu xếp hạng.</p>`;
            return;
        }

        const medals = ["🥇", "🥈", "🥉"];
        const rankIcons = ["🥇", "🥈", "🥉"];
        listEl.innerHTML = top3
            .map((player, index) => `
                <div class="leaderboard-row">
                    <div class="leaderboard-left">
                        <span class="rank-medal">${rankIcons[index]}</span>
                        <span class="leaderboard-name">${player.name}</span>
                    </div>
                    <div class="leaderboard-score">
                        <span class="score-star">⭐</span>
                        <strong class="score-num">${player.score}</strong>
                        <span class="score-unit">${currentLanguage === "en" ? " pts" : " điểm"}</span>
                    </div>
                </div>
            `)
            .join("");
    } catch (err) {
        console.error("Lỗi tải Bảng Xếp Hạng:", err);
    }
}

// =========================================
// BXH TRỐNG
// =========================================

function createEmptyLeaderboard(leaderboard, noPlayer, point) {
    const medals = ["🥇", "🥈", "🥉"];
    for (let i = 0; i < 3; i++) {
        const item = document.createElement("div");
        item.className = "leaderboard-item";
        item.innerHTML = `
            <div class="rank">${medals[i]}</div>
            <div class="player-info"><strong>${noPlayer}</strong></div>
            <div class="player-score">0 ${point}</div>
        `;
        leaderboard.appendChild(item);
    }
}


// =========================================
// KHI ĐĂNG NHẬP / ĐĂNG XUẤT
// =========================================

onAuthStateChanged(auth, async (user) => {
    if (user) {
        await syncCurrentUserLeaderboard(user);
    }
    await loadLeaderboard();
});


// =========================================
// KHI MỞ TRANG
// =========================================

document.addEventListener("DOMContentLoaded", () => {
    const language = localStorage.getItem("language") || "vi";
    window.changeLanguage(language);
});