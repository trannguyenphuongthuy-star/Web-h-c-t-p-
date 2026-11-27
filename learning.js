// ==================================================
//                   LEARNING.JS
//        TRUNG TÂM HỌC TẬP - 5 BÀI + VIDEO
// ==================================================

import { auth } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";

const TOTAL_LESSONS = 5;
const COMPLETED_KEY = "learning_center_completed_lessons";

let currentLanguage = localStorage.getItem("language") || "vi";
let activeLessonId = null;
let watchedVideoDone = false;

const LESSONS = {
    1: {
        viTitle: "🔤 Bài 1: Bảng chữ cái",
        enTitle: "🔤 Lesson 1: Alphabet",
        video: "videos/bai1.mp4"
    },
    2: {
        viTitle: "🎵 Bài 2: Dấu thanh",
        enTitle: "🎵 Lesson 2: Tone Marks",
        video: "videos/bai2.mp4"
    },
    3: {
        viTitle: "✍️ Bài 3: Đánh vần cơ bản",
        enTitle: "✍️ Lesson 3: Basic Spelling",
        video: "videos/bai3.mp4"
    },
    4: {
        viTitle: "🧩 Bài 4: Âm ghép",
        enTitle: "🧩 Lesson 4: Consonant Clusters",
        video: "videos/bai4.mp4"
    },
    5: {
        viTitle: "🌟 Bài 5: Vần nâng cao",
        enTitle: "🌟 Lesson 5: Advanced Rhymes",
        video: "videos/bai5.mp4"
    }
};

function isLoggedIn() {
    if (typeof window.isUserLoggedIn === "function") {
        return Boolean(window.isUserLoggedIn());
    }
    return Boolean(auth.currentUser);
}

function getGuestStorage() {
    return window.appStorage || sessionStorage;
}

function getCompletedList() {
    if (!isLoggedIn()) {
        return [];
    }
    try {
        const arr = JSON.parse(localStorage.getItem(COMPLETED_KEY) || "[]");
        if (!Array.isArray(arr)) return [];
        return [...new Set(arr.map(Number).filter(id => id >= 1 && id <= TOTAL_LESSONS))];
    } catch {
        return [];
    }
}

function saveCompletedList(list) {
    const unique = [...new Set(list.map(Number).filter(id => id >= 1 && id <= TOTAL_LESSONS))];
    if (isLoggedIn()) {
        localStorage.setItem(COMPLETED_KEY, JSON.stringify(unique));
    } else {
        getGuestStorage().setItem(COMPLETED_KEY, JSON.stringify(unique));
    }
}

function updateStatsAndCards() {
    const completed = getCompletedList();
    const doneCount = completed.length;
    const percent = Math.round((doneCount / TOTAL_LESSONS) * 100);
    const vi = currentLanguage === "vi";

    for (let id = 1; id <= TOTAL_LESSONS; id++) {
        const isDone = completed.includes(id);
        const card = document.querySelector(`.lesson-card[data-card="${id}"]`);
        const prog = document.getElementById(`progress${id}`);
        const btn = document.querySelector(`.start-btn[data-lesson="${id}"]`);
        const tag = document.getElementById(`tag${id}`);

        if (card) card.classList.toggle("completed", isDone);
        if (prog) prog.style.width = isDone ? "100%" : "0%";
        if (btn) {
            btn.classList.toggle("completed", isDone);
            btn.textContent = isDone
                ? (vi ? "✓ Đã hoàn thành" : "✓ Completed")
                : (vi ? "Xem Video" : "Watch Video");
        }
        if (tag) {
            tag.textContent = isDone
                ? (vi ? "Hoàn thành" : "Completed")
                : (vi ? `Bài ${id}` : `Lesson ${id}`);
        }
    }

    const totalEl = document.getElementById("totalLesson");
    const doneEl = document.getElementById("completedLesson");
    const pctEl = document.getElementById("learningProgress");

    if (totalEl) totalEl.textContent = String(TOTAL_LESSONS);
    if (doneEl) doneEl.textContent = String(doneCount);
    if (pctEl) pctEl.textContent = `${percent}%`;
}

function updateModalCompleteButton() {
    const btn = document.getElementById("completeLessonBtn");
    const hint = document.getElementById("completeHint");
    if (!btn || activeLessonId === null) return;

    const vi = currentLanguage === "vi";
    const isAlreadyCompleted = getCompletedList().includes(activeLessonId);

    if (isAlreadyCompleted) {
        btn.disabled = true;
        btn.classList.add("completed");
        btn.textContent = vi ? "✓ Đã hoàn thành" : "✓ Completed";
        if (hint) {
            hint.className = "complete-hint success";
            hint.textContent = vi
                ? "Bài học này đã hoàn thành."
                : "This lesson is completed.";
        }
        return;
    }

    btn.classList.remove("completed");

    if (watchedVideoDone) {
        btn.disabled = false;
        btn.textContent = vi ? "✅ Hoàn thành" : "✅ Complete";
        if (hint) {
            hint.className = "complete-hint success";
            hint.textContent = vi
                ? "Đã xem hết video! Bấm Hoàn thành để lưu bài học."
                : "Video finished! Click Complete to save.";
        }
    } else {
        btn.disabled = true;
        btn.textContent = vi ? "🔒 Hoàn thành" : "🔒 Complete";
        if (hint) {
            hint.className = "complete-hint";
            hint.textContent = vi
                ? "Hãy xem hết video để mở nút Hoàn thành."
                : "Watch the entire video to unlock Complete.";
        }
    }
}

function openLessonVideo(lessonId) {
    const id = Number(lessonId);
    const lesson = LESSONS[id];
    if (!lesson) return;

    activeLessonId = id;
    watchedVideoDone = false;

    const vi = currentLanguage === "vi";
    const modal = document.getElementById("videoModal");
    const video = document.getElementById("lessonVideo");
    const source = document.getElementById("videoSource");
    const titleEl = document.getElementById("modalLessonTitle");
    const progText = document.getElementById("videoProgressText");

    if (titleEl) titleEl.textContent = vi ? lesson.viTitle : lesson.enTitle;
    if (progText) progText.textContent = vi ? "Tiến độ video: 0%" : "Video progress: 0%";

    source.src = lesson.video;
    video.load();

    video.ontimeupdate = () => {
        if (!video.duration || isNaN(video.duration)) return;
        const pct = Math.min(100, Math.round((video.currentTime / video.duration) * 100));
        if (progText) {
            progText.textContent = vi ? `Tiến độ video: ${pct}%` : `Video progress: ${pct}%`;
        }
    };

    video.onended = () => {
        watchedVideoDone = true;
        if (progText) {
            progText.textContent = vi ? "Tiến độ video: 100%" : "Video progress: 100%";
        }
        updateModalCompleteButton();
    };

    updateModalCompleteButton();

    if (typeof markStudyActivity === "function") {
        markStudyActivity();
    }

    modal.classList.add("show");
}

window.closeVideo = function () {
    const modal = document.getElementById("videoModal");
    const video = document.getElementById("lessonVideo");
    if (video) video.pause();
    if (modal) modal.classList.remove("show");
    activeLessonId = null;
    watchedVideoDone = false;
};

window.finishCurrentLesson = async function () {
    if (activeLessonId === null || !watchedVideoDone) return;

    const completed = getCompletedList();
    if (!completed.includes(activeLessonId)) {
        completed.push(activeLessonId);
        saveCompletedList(completed);
    }

    if (isLoggedIn() && typeof window.syncProgressToCloud === "function") {
        await window.syncProgressToCloud(true);
    }

    if (typeof markStudyActivity === "function") {
        markStudyActivity();
    }

    window.dispatchEvent(new CustomEvent("progressUpdated"));
    updateStatsAndCards();
    updateModalCompleteButton();
};

window.changeLanguage = function (lang) {
    currentLanguage = lang;
    localStorage.setItem("language", lang);
    const vi = lang === "vi";

    const setText = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
    };

    setText("logoText", vi ? "Học Tập" : "Learning");
    setText("menu-home", vi ? "Trang Chủ" : "Home");
    setText("menu-learning", vi ? "Trung Tâm Học Tập" : "Learning Center");
    setText("menu-sign", vi ? "Phòng luyện phát âm" : "Pronunciation Practice");
    setText("menu-games", vi ? "Trò Chơi" : "Games");
    setText("menu-progress", vi ? "Tiến Độ" : "Progress");
    setText("menu-resource", vi ? "Tài Nguyên" : "Resources");

    setText("page-title", vi ? "🎓 Trung Tâm Học Tập" : "🎓 Learning Center");
    setText(
        "page-desc",
        vi
            ? "Xem hết video của từng bài để mở khóa nút Hoàn thành"
            : "Watch the full video of each lesson to unlock Complete"
    );

    for (let id = 1; id <= TOTAL_LESSONS; id++) {
        setText(`lesson${id}`, vi ? LESSONS[id].viTitle : LESSONS[id].enTitle);
        setText(`lessonMeta${id}`, vi ? "Video bài giảng" : "Lesson Video");
    }

    setText("totalLessonText", vi ? "Tổng Bài Học" : "Total Lessons");
    setText("completedLessonText", vi ? "Đã Hoàn Thành" : "Completed");
    setText("learningProgressText", vi ? "Tiến Độ Học Tập" : "Learning Progress");
    setText("streakText", "Streak");

    updateStatsAndCards();
    updateModalCompleteButton();
};

document.getElementById("videoModal")?.addEventListener("click", (e) => {
    if (e.target.id === "videoModal") {
        window.closeVideo();
    }
});

onAuthStateChanged(auth, (user) => {
    if (!user) {
        getGuestStorage().removeItem(COMPLETED_KEY);
    }
    updateStatsAndCards();
    updateModalCompleteButton();
});

document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".play[data-lesson], .start-btn[data-lesson]").forEach(el => {
        el.addEventListener("click", () => openLessonVideo(el.dataset.lesson));
    });

    window.changeLanguage(currentLanguage);
});