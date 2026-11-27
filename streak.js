// ==========================================================
// HỆ THỐNG STREAK & ĐỒNG BỘ TÀI KHOẢN (streak.js)
// ==========================================================

import { auth } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

const db = getFirestore();

let currentUser = null;
let isInitialCloudLoaded = false;

// Bộ nhớ tạm trên RAM dành riêng cho chế độ Khách (tải lại trang hoặc mở lại sẽ tự mất sạch)
const guestMemoryStore = {};

function getTodayStr() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

// Kho lưu trữ thống nhất: Tài khoản -> localStorage | Khách -> RAM (không lưu ổ cứng)
window.appStorage = {
    getItem(key) {
        if (currentUser) return localStorage.getItem(key);
        return Object.prototype.hasOwnProperty.call(guestMemoryStore, key)
            ? guestMemoryStore[key]
            : null;
    },
    setItem(key, value) {
        if (currentUser) {
            localStorage.setItem(key, String(value));
        } else {
            guestMemoryStore[key] = String(value);
        }
    },
    removeItem(key) {
        if (currentUser) {
            localStorage.removeItem(key);
        } else {
            delete guestMemoryStore[key];
        }
    }
};

function clearAllPersistentStorage() {
    [
        "app_unified_streak",
        "app_last_streak_date",
        "app_last_visit_date",
        "app_completed_lessons_list",
        "app_completed_topics_list",
        "completedTopics",
        "gameTotalScore",
        "gardenCycles",
        "gardenWater",
        "gardenGrowthLevel",
        "app_pomodoro_state_v1"
    ].forEach((k) => localStorage.removeItem(k));
    sessionStorage.clear();
}

// ==========================================================
// 1. CÁC HÀM ĐỌC DỮ LIỆU THỐNG NHẤT
// ==========================================================

window.isUserLoggedIn = function () {
    return currentUser !== null;
};

window.getCurrentStreak = function () {
    return Number(window.appStorage.getItem("app_unified_streak")) || 0;
};

window.getCompletedLessonIds = function () {
    try {
        const arr = JSON.parse(window.appStorage.getItem("app_completed_lessons_list") || "[]");
        return Array.isArray(arr) ? arr : [];
    } catch {
        return [];
    }
};

window.getCompletedTopicIds = function () {
    try {
        const arr = JSON.parse(window.appStorage.getItem("app_completed_topics_list") || "[]");
        return Array.isArray(arr) ? arr : [];
    } catch {
        return [];
    }
};

// ==========================================================
// 2. CẬP NHẬT GIAO DIỆN TRÊN MỌI TRANG
// ==========================================================

function refreshAllUI() {
    const streak = window.getCurrentStreak();
    const completedTopics = window.getCompletedTopicIds();

    window.appStorage.setItem("completedTopics", JSON.stringify(completedTopics));

    const completedTopicEl = document.getElementById("completedTopic");
    const signProgressEl = document.getElementById("signProgress");
    const totalTopicEl = document.getElementById("totalTopicText");

    if (completedTopicEl) {
        completedTopicEl.textContent = completedTopics.length;
    }
    if (signProgressEl) {
        const total = totalTopicEl ? (Number(totalTopicEl.textContent) || 4) : 4;
        const percent = Math.round((completedTopics.length / total) * 100);
        signProgressEl.textContent = percent + "%";
    }

    const streakNumEl = document.getElementById("streakNumber");
    if (streakNumEl) {
        if (document.querySelector(".garden-model")) {
            streakNumEl.textContent = streak;
        } else {
            streakNumEl.textContent = "🔥 " + streak;
        }
    }

    const fireEl = document.getElementById("streak");
    if (fireEl) {
        fireEl.textContent = "🔥 " + streak;
    }

    window.dispatchEvent(new CustomEvent("progressUpdated", { detail: { streak } }));
}

// ==========================================================
// 3. TÍNH STREAK KHI CÓ HOẠT ĐỘNG TRONG NGÀY (KHÔNG CẦN HOÀN THÀNH)
// ==========================================================

function applyDailyActivityStreak() {
    const today = getTodayStr();
    let streak = Number(window.appStorage.getItem("app_unified_streak")) || 0;
    const lastStreakDate = window.appStorage.getItem("app_last_streak_date") || "";

    // Hôm nay chưa được cộng streak cho hoạt động nào -> cộng +1 và lưu ngày hôm nay
    if (lastStreakDate !== today) {
        streak += 1;
        window.appStorage.setItem("app_unified_streak", String(streak));
        window.appStorage.setItem("app_last_streak_date", today);
        if (currentUser) {
            localStorage.setItem("app_last_visit_date", today);
        }
        refreshAllUI();
        return true;
    }

    // Hôm nay đã cộng rồi thì đảm bảo UI luôn hiển thị đúng số streak hiện tại
    refreshAllUI();
    return false;
}

window.markStudyActivity = async function () {
    const changed = applyDailyActivityStreak();
    if (currentUser && isInitialCloudLoaded) {
        await window.syncProgressToCloud(false);
    } else if (!changed) {
        window.dispatchEvent(new CustomEvent("progressUpdated"));
    }
    return window.getCurrentStreak();
};

// ==========================================================
// 4. ĐỒNG BỘ LÊN TÀI KHOẢN & CỘNG STREAK
// ==========================================================

window.syncProgressToCloud = async function (isActivity = true) {
    if (isActivity) {
        applyDailyActivityStreak();
    } else {
        refreshAllUI();
    }

    // Chế độ khách: không lưu lên Firebase, chỉ cập nhật giao diện tạm thời
    if (!currentUser || !isInitialCloudLoaded) {
        window.dispatchEvent(new CustomEvent("progressUpdated"));
        return;
    }

    const streak = Number(localStorage.getItem("app_unified_streak")) || 0;
    const lastStreakDate = localStorage.getItem("app_last_streak_date") || "";

    const payload = {
        streak: streak,
        lastStreakDate: lastStreakDate,
        completedLessons: window.getCompletedLessonIds(),
        completedTopics: window.getCompletedTopicIds(),
        totalScore: Number(localStorage.getItem("gameTotalScore")) || 0,
        gardenCycles: Number(localStorage.getItem("gardenCycles")) || 0,
        gardenWater: Number(localStorage.getItem("gardenWater")) || 0,
        gardenGrowthLevel: Number(localStorage.getItem("gardenGrowthLevel")) || 0,
        updatedAt: Date.now()
    };

    try {
        await setDoc(doc(db, "userProgress", currentUser.uid), payload, { merge: true });
    } catch (err) {
        console.error("Lỗi lưu tiến độ lên Firestore:", err);
    }

    window.dispatchEvent(new CustomEvent("progressUpdated"));
};

// ==========================================================
// 5. LẮNG NGHE TRẠNG THÁI ĐĂNG NHẬP / ĐĂNG XUẤT
// ==========================================================

onAuthStateChanged(auth, async (user) => {
    currentUser = user;

    if (user) {
        isInitialCloudLoaded = false;

        try {
            const snap = await getDoc(doc(db, "userProgress", user.uid));
            const data = snap.exists() ? snap.data() : {};

            let gameScore = Number(data.totalScore) || 0;
            if (gameScore === 0) {
                const lbSnap = await getDoc(doc(db, "leaderboard", user.uid));
                if (lbSnap.exists()) gameScore = Number(lbSnap.data().score) || 0;
            }
            if (gameScore === 0) {
                const gpSnap = await getDoc(doc(db, "gameProgress", user.uid));
                if (gpSnap.exists()) gameScore = Number(gpSnap.data().score) || 0;
            }

            const streak = Number(data.streak) || 0;
            const lastStreakDate = data.lastStreakDate || "";
            const completedLessons = Array.isArray(data.completedLessons) ? data.completedLessons : [];
            const completedTopics = Array.isArray(data.completedTopics) ? data.completedTopics : [];
            const gardenCycles = Number(data.gardenCycles) || 0;
            const gardenWater = Number(data.gardenWater) || 0;
            const gardenGrowthLevel = Number(data.gardenGrowthLevel) || 0;

            localStorage.setItem("app_unified_streak", String(streak));
            localStorage.setItem("app_last_streak_date", lastStreakDate);
            localStorage.setItem("app_last_visit_date", getTodayStr());
            localStorage.setItem("app_completed_lessons_list", JSON.stringify(completedLessons));
            localStorage.setItem("app_completed_topics_list", JSON.stringify(completedTopics));
            localStorage.setItem("gameTotalScore", String(gameScore));
            localStorage.setItem("gardenCycles", String(gardenCycles));
            localStorage.setItem("gardenWater", String(gardenWater));
            localStorage.setItem("gardenGrowthLevel", String(gardenGrowthLevel));

            isInitialCloudLoaded = true;

            // Vào web và đăng nhập có hoạt động hôm nay -> tự cộng streak nếu chưa cộng hôm nay
            applyDailyActivityStreak();
            await window.syncProgressToCloud(false);
        } catch (err) {
            console.error("Lỗi tải dữ liệu tài khoản:", err);
            isInitialCloudLoaded = true;
            applyDailyActivityStreak();
        }
    } else {
        // Chế độ khách hoặc vừa đăng xuất: xóa sạch dữ liệu lưu trữ trên ổ cứng & RAM
        isInitialCloudLoaded = false;
        clearAllPersistentStorage();
        Object.keys(guestMemoryStore).forEach((k) => delete guestMemoryStore[k]);
        window.dispatchEvent(new CustomEvent("userLoggedOut"));
    }

    refreshAllUI();
});

// Tự ghi nhận hoạt động khi người dùng tương tác học/nghe/thu âm/làm bài trên trang
document.addEventListener("click", (e) => {
    const el = e.target;
    if (!el) return;
    if (el.closest("button, .sound-btn, .letter-card, .course-card, .practice-letter-btn, .ai-practice-toggle")) {
        window.markStudyActivity();
    }
}, true);

// ==========================================================
// 6. THEO DÕI ĐỒNG HỒ POMODORO NGẦM KHI ĐÃ ĐĂNG NHẬP
// ==========================================================

setInterval(() => {
    if (!currentUser || document.getElementById("clock")) return;

    const raw = localStorage.getItem("app_pomodoro_state_v1");
    if (!raw) return;

    try {
        const state = JSON.parse(raw);
        if (state.isRunning && state.endTime && Date.now() >= state.endTime) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) {
                const ctx = new AudioCtx();
                [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = "triangle";
                    osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.18);
                    gain.gain.setValueAtTime(0.3, ctx.currentTime + idx * 0.18);
                    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.18 + 0.45);
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start(ctx.currentTime + idx * 0.18);
                    osc.stop(ctx.currentTime + idx * 0.18 + 0.5);
                });
            }

            if (state.currentMode === "study") {
                const cycles = (Number(localStorage.getItem("gardenCycles")) || 0) + 1;
                localStorage.setItem("gardenCycles", String(cycles));

                if ((state.plannedStudyMinutes || 25) >= 25) {
                    const water = (Number(localStorage.getItem("gardenWater")) || 0) + 1;
                    localStorage.setItem("gardenWater", String(water));
                }

                if (typeof window.syncProgressToCloud === "function") {
                    window.syncProgressToCloud(true);
                }
            }

            state.isRunning = false;
            state.endTime = null;
            if (state.currentMode === "study") {
                state.studyCompleted = true;
                state.currentMode = "break";
                state.remainingSeconds = (state.breakMinutes || 5) * 60;
            } else {
                state.studyCompleted = false;
                state.currentMode = "study";
                state.remainingSeconds = (state.studyMinutes || 25) * 60;
            }
            localStorage.setItem("app_pomodoro_state_v1", JSON.stringify(state));

            alert(state.currentMode === "break"
                ? "🎉 Hết giờ học rồi! Bạn đã hoàn thành phiên học, hãy nghỉ ngơi một chút nhé!"
                : "⏰ Hết giờ nghỉ rồi! Sẵn sàng cho phiên học tiếp theo nhé!");
        }
    } catch {}
}, 1000);