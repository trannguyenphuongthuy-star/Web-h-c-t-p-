// ==================================================
// SIGN LANGUAGE
// ==================================================


// ==================================================
// LANGUAGE
// ==================================================

let language =
    localStorage.getItem("language") || "vi";


// ==================================================
// COMPLETED TOPICS
// ==================================================
//
// Dùng key mới để dữ liệu "đã hoàn thành" cũ
// không tự làm Bài 1 hiện đã hoàn thành.
//
// Chỉ khi bấm nút "Hoàn thành" mới thêm vào đây.
// ==================================================

let completedTopics =
    JSON.parse(
        localStorage.getItem("app_completed_topics_list") || "[]"
    );

// Bài đang mở
let currentTopicId = null;


// Cho HTML sử dụng
window.changeLanguage = changeLanguage;

window.openSignVideo = openSignVideo;

window.closeSignVideo = closeSignVideo;

window.finishCurrentTopic = finishCurrentTopic;



// ==================================================
// DỮ LIỆU 4 BÀI
// ==================================================

const topicData = {

    1: {

        vi: {
            title: "Bài 1: Bảng chữ cái",
            description: "Học các chữ cái trong bảng chữ cái"
        },

        en: {
            title: "Lesson 1: The Alphabet",
            description: "Learn the letters of the alphabet"
        },

        video: "videos/sign1.mp4"
    },


    2: {

        vi: {
            title: "Bài 2: Động vật",
            description: "Học từ vựng về các loài động vật"
        },

        en: {
            title: "Lesson 2: Animals",
            description: "Learn vocabulary about animals"
        },

        video: "videos/sign2.mp4"
    },


    3: {

        vi: {
            title: "Bài 3: Trái cây",
            description: "Học từ vựng về các loại trái cây"
        },

        en: {
            title: "Lesson 3: Fruits",
            description: "Learn vocabulary about fruits"
        },

        video: "videos/sign3.mp4"
    },


    4: {

        vi: {
            title: "Bài 4: Các đồ vật quen thuộc",
            description: "Học từ vựng về các đồ vật quen thuộc"
        },

        en: {
            title: "Lesson 4: Familiar Objects",
            description: "Learn vocabulary for familiar objects"
        },

        video: "videos/sign4.mp4"
    }

};



// ==================================================
// KHI TRANG ĐƯỢC MỞ
// ==================================================

document.addEventListener(
    "DOMContentLoaded",
    function() {

        changeLanguage(language);

        activeMenu();

        updateCompletedTopics();

        updateStatistics();


        // ==========================================
        // QUAN TRỌNG:
        // CHỈ CẦN TRUY CẬP TRANG = HOẠT ĐỘNG
        // ==========================================

        if (typeof markStudyActivity === "function") {

            markStudyActivity();

        }


        updateStreakNumber();

    }
);



// ==================================================
// MỞ VIDEO
// ==================================================

function openSignVideo(topicId) {

    currentTopicId = topicId;


    const topic =
        topicData[topicId];


    if (!topic) {
        return;
    }


    const modal =
        document.getElementById("signVideoModal");


    const video =
        document.getElementById("signVideo");


    const source =
        document.getElementById("signVideoSource");


    const title =
        document.getElementById("videoTitle");


    const completeButton =
        document.getElementById("completeTopicBtn");


    // Tiêu đề video
    title.innerHTML =
        topic[language].title;


    // Đường dẫn video
    source.src =
        topic.video;


    // Nạp video mới
    video.load();


    // ==========================================
    // NẾU ĐÃ HOÀN THÀNH
    // ==========================================

    if (completedTopics.includes(topicId)) {
        completeButton.innerHTML = language === "en" ? "✓ Completed" : "✓ Đã hoàn thành";
        completeButton.classList.add("completed");
        completeButton.disabled = true;
    } else {
        // Khóa nút lúc mới mở, chờ xem hết video mới mở khóa
        completeButton.innerHTML = language === "en" ? "🔒 Complete" : "🔒 Hoàn thành";
        completeButton.classList.remove("completed");
        completeButton.disabled = true;

        video.onended = function () {
            if (!completedTopics.includes(topicId)) {
                completeButton.disabled = false;
                completeButton.innerHTML = language === "en" ? "✅ Complete" : "✅ Hoàn thành";
            }
        };
    }


    // Hiện modal
    modal.classList.add("show");


    // Chỉ đánh dấu hoạt động
    // Không đánh dấu hoàn thành
    if (typeof markStudyActivity === "function") {

        markStudyActivity();

    }

}



// ==================================================
// ĐÓNG VIDEO
// ==================================================

function closeSignVideo() {

    const modal =
        document.getElementById("signVideoModal");


    const video =
        document.getElementById("signVideo");


    video.pause();


    modal.classList.remove("show");


    currentTopicId = null;

}



// ==================================================
// CLICK RA NGOÀI VIDEO
// ==================================================

document.addEventListener(
    "click",
    function(event) {

        const modal =
            document.getElementById("signVideoModal");


        if (
            event.target === modal
        ) {

            closeSignVideo();

        }

    }
);



// ==================================================
// HOÀN THÀNH BÀI
// ==================================================
//
// CHỈ HÀM NÀY mới được phép thêm bài vào
// completedTopics.
//
// Xem video xong nhưng không bấm nút:
// => KHÔNG tính hoàn thành.
// ==================================================

function finishCurrentTopic() {

    if (currentTopicId === null) {
        return;
    }


    // Nếu đã hoàn thành rồi
    if (
        completedTopics.includes(currentTopicId)
    ) {

        return;

    }


    // ==========================================
    // THÊM BÀI VÀO DANH SÁCH HOÀN THÀNH
    // ==========================================

    completedTopics.push(
        currentTopicId
    );


    // Lưu lại vào khóa chung toàn web
    localStorage.setItem(
        "app_completed_topics_list",
        JSON.stringify(completedTopics)
    );
    
    if (!localStorage.getItem("app_last_visit_date")) {
    sessionStorage.setItem("app_completed_topics_list", JSON.stringify(completedTopics));
    }
    if (typeof window.syncProgressToCloud === "function") window.syncProgressToCloud();
    // Báo cho trang Tiến Độ cập nhật số liệu ngay lập tức
    window.dispatchEvent(new CustomEvent("progressUpdated"));

    // ==========================================
    // STREAK CHUNG
    // ==========================================

    if (typeof markStudyActivity === "function") {

        markStudyActivity();

    }


    // Cập nhật
    updateCompletedTopics();

    updateStatistics();

    updateStreakNumber();


    // Đổi nút
    const button =
        document.getElementById(
            "completeTopicBtn"
        );


    button.innerHTML =
        "✓ Đã hoàn thành";


    button.classList.add(
        "completed"
    );


    button.disabled = true;

}



// ==================================================
// CẬP NHẬT TRẠNG THÁI 4 BÀI
// ==================================================

function updateCompletedTopics() {

    for (
        let i = 1;
        i <= 4;
        i++
    ) {

        const button =
            document.getElementById(
                `topic${i}Button`
            );


        const status =
            document.getElementById(
                `topic${i}Status`
            );


        if (
            completedTopics.includes(i)
        ) {

            button.innerHTML =
                language === "vi"
                    ? "Xem lại Video"
                    : "Watch Again";


            status.innerHTML =
                language === "vi"
                    ? "✓ Đã hoàn thành"
                    : "✓ Completed";

        }

        else {

            button.innerHTML =
                language === "vi"
                    ? "Xem Video"
                    : "Watch Video";


            status.innerHTML = "";

        }

    }

}



// ==================================================
// THỐNG KÊ
// ==================================================

function updateStatistics() {

    const completed =
        completedTopics.length;


    // ==========================================
    // ĐÃ HOÀN THÀNH
    // ==========================================

    const completedElement =
        document.getElementById(
            "completedTopic"
        );


    if (completedElement) {

        completedElement.innerHTML =
            completed;

    }


    // ==========================================
    // TIẾN ĐỘ
    // ==========================================
    //
    // 1 bài = 25%
    // 2 bài = 50%
    // 3 bài = 75%
    // 4 bài = 100%
    // ==========================================

    const progress =
        completed * 25;


    const progressElement =
        document.getElementById(
            "signProgress"
        );


    if (progressElement) {

        progressElement.innerHTML =
            `${progress}%`;

    }

}



// ==================================================
// STREAK HIỂN THỊ
// ==================================================

function updateStreakNumber() {

    const streakElement =
        document.getElementById(
            "streakNumber"
        );


    if (!streakElement) {
        return;
    }


    let streak = 0;


    if (
        typeof getCurrentStreak === "function"
    ) {

        streak =
            getCurrentStreak();

    }

    else {

        streak =
            parseInt(
                localStorage.getItem(
                    "streak"
                ) || "0",
                10
            );

    }


    streakElement.innerHTML =
        `🔥 ${streak}`;

}



// ==================================================
// LANGUAGE
// ==================================================

function changeLanguage(lang) {

    language = lang;
    localStorage.setItem("language", lang);

    const text = {

        vi: {

            logo: "Học Tập",

            home: "Trang Chủ",
            learning: "Trung Tâm Học Tập",
            sign: "Phòng luyện phát âm",
            games: "Trò Chơi",
            progress: "Tiến Độ",
            resources: "Tài Nguyên",

            title: "🎙️ Phòng Luyện Phát Âm",
            description:
                "Luyện phát âm và cải thiện kỹ năng nói",

            topicTitle1:
                "Bài 1: Bảng chữ cái",

            topicDescription1:
                "Học các chữ cái trong bảng chữ cái",

            topicTitle2:
                "Bài 2: Động vật",

            topicDescription2:
                "Học từ vựng về các loài động vật",

            topicTitle3:
                "Bài 3: Trái cây",

            topicDescription3:
                "Học từ vựng về các loại trái cây",

            topicTitle4:
                "Bài 4: Các đồ vật quen thuộc",

            topicDescription4:
                "Học từ vựng về các đồ vật quen thuộc",

            watch:
                "Xem Video",

            totalTopicText:
                "Tổng Chủ Đề",

            completedTopicText:
                "Đã Hoàn Thành",

            signProgressText:
                "Tiến Độ Học Tập",

            streakText:
                "Streak"
        },


        en: {

            logo: "Learning",

            home: "Home",
            learning: "Learning Center",
            sign: "Pronunciation Practice",
            games: "Games",
            progress: "Learning Progress",
            resources: "Resources",

            title: "🎙️ Pronunciation Practice",
            description:
                "Practice pronunciation and improve speaking skills",

            topicTitle1:
                "Lesson 1: The Alphabet",

            topicDescription1:
                "Learn the letters of the alphabet",

            topicTitle2:
                "Lesson 2: Animals",

            topicDescription2:
                "Learn vocabulary about animals",

            topicTitle3:
                "Lesson 3: Fruits",

            topicDescription3:
                "Learn vocabulary about fruits",

            topicTitle4:
                "Lesson 4: Familiar Objects",

            topicDescription4:
                "Learn vocabulary for familiar objects",

            watch:
                "Watch Video",

            totalTopicText:
                "Total Topics",

            completedTopicText:
                "Completed",

            signProgressText:
                "Learning Progress",

            streakText:
                "Streak"
        }

    };


    const t = text[lang];


    function set(id, value) {

        const element = document.getElementById(id);

        if (element) {
            element.innerHTML = value;
        }

    }


    /* ===== HEADER ===== */

    set("logoText", t.logo);

    set("menu-home", t.home);
    set("menu-learning", t.learning);
    set("menu-sign", t.sign);
    set("menu-games", t.games);
    set("menu-progress", t.progress);
    set("menu-resource", t.resources);


    /* ===== TIÊU ĐỀ ===== */

    set("signTitle", t.title);
    set("signDescription", t.description);


    /* ===== 4 BÀI HỌC ===== */

    set("topicTitle1", t.topicTitle1);
    set("topicDescription1", t.topicDescription1);

    set("topicTitle2", t.topicTitle2);
    set("topicDescription2", t.topicDescription2);

    set("topicTitle3", t.topicTitle3);
    set("topicDescription3", t.topicDescription3);

    set("topicTitle4", t.topicTitle4);
    set("topicDescription4", t.topicDescription4);


    /* ===== NÚT VIDEO ===== */

    document.querySelectorAll(".watch-btn").forEach(button => {

        if (!button.classList.contains("completed")) {
            button.innerHTML = t.watch;
        }

    });


    /* ===== THỐNG KÊ ===== */

    set("totalTopicText", t.totalTopicText);
    set("completedTopicText", t.completedTopicText);
    set("signProgressText", t.signProgressText);
    set("streakText", t.streakText);

}


// ==================================================
// ACTIVE MENU
// ==================================================

function activeMenu() {

    const currentPage =
        window.location.pathname
            .split("/")
            .pop();


    const links =
        document.querySelectorAll(
            ".nav-links a"
        );


    links.forEach(
        link => {

            link.classList.remove(
                "active"
            );


            if (
                link.getAttribute("href")
                === currentPage
            ) {

                link.classList.add(
                    "active"
                );

            }

        }
    );

}



// ==================================================
// KHI STREAK THAY ĐỔI TỪ TRANG KHÁC
// ==================================================

window.addEventListener(
    "storage",
    function(event) {

        if (
            event.key === "streak" ||
            event.key === "progressUpdated"
        ) {

            updateStreakNumber();

        }

    }
);


window.addEventListener(
    "progressUpdated",
    function() {

        updateStreakNumber();

    }
);