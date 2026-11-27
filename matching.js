/* ==================================================
   MATCHING GAME
================================================== */

import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";

import {
    doc,
    getDoc,
    setDoc
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";


/* ==================================================
   RANDOM CONTENT
================================================== */

const levelData = {

    /* ================= LEVEL 1 ================= */

    1: [

        [
            ["🪑", "Ghế"],
            ["🛏️", "Giường"],
            ["📚", "Sách"],
            ["✏️", "Bút"],
            ["🥛", "Cốc"],
            ["🎒", "Cặp sách"],
            ["🧹", "Chổi"],
            ["⏰", "Đồng hồ"]
        ],

        [
            ["🧴", "Chai nước"],
            ["✂️", "Cây kéo"],
            ["🧴", "Hồ dán"],
            ["💡", "Đèn bàn"],
            ["🌀", "Cái quạt"],
            ["📒", "Vở"],
            ["📏", "Thước"],
            ["🖊️", "Bút"]
        ],

        [
            ["🍶", "Bình nước"],
            ["🧺", "Giỏ"],
            ["🖍️", "Bút màu"],
            ["📐", "Thước ê-ke"],
            ["🧮", "Bàn tính"],
            ["🗑️", "Thùng rác"],
            ["🔑", "Chìa khóa"],
            ["🕯️", "Đèn"]
        ],

        [
            ["📱", "Điện thoại"],
            ["💻", "Máy tính"],
            ["🎧", "Tai nghe"],
            ["🖨️", "Máy in"],
            ["📎", "Kẹp giấy"],
            ["✂️", "Kéo"],
            ["📝", "Giấy"],
            ["🧷", "Ghim"]
        ]

    ],


    /* ================= LEVEL 2 ================= */

    2: [

        [
            ["2 + 3", "5"],
            ["7 - 4", "3"],
            ["3 + 4", "7"],
            ["9 - 5", "4"],
            ["●", "Hình tròn"],
            ["■", "Hình vuông"],
            ["▲", "Hình tam giác"],
            ["▭", "Hình chữ nhật"]
        ],

        [
            ["1 + 4", "5"],
            ["8 - 5", "3"],
            ["5 + 2", "7"],
            ["6 - 2", "4"],
            ["⚪", "Hình tròn"],
            ["⬜", "Hình vuông"],
            ["🔺", "Hình tam giác"],
            ["▱", "Hình chữ nhật"]
        ],

        [
            ["6 - 1", "5"],
            ["10 - 7", "3"],
            ["2 + 5", "7"],
            ["8 - 4", "4"],
            ["⭕", "Hình tròn"],
            ["⬛", "Hình vuông"],
            ["🔻", "Hình tam giác"],
            ["▭", "Hình chữ nhật"]
        ],

        [
            ["3 + 2", "5"],
            ["5 - 2", "3"],
            ["4 + 3", "7"],
            ["7 - 3", "4"],
            ["⚪", "Hình tròn"],
            ["◼️", "Hình vuông"],
            ["🔺", "Hình tam giác"],
            ["▯", "Hình chữ nhật"]
        ]

    ],


    /* ================= LEVEL 3 ================= */

    3: [

        [
            ["🧊", "Hình lập phương"],
            ["⚽", "Hình cầu"],
            ["🥫", "Hình trụ"],
            ["🔺", "Hình nón"],
            ["🕐", "1 giờ"],
            ["🕒", "3 giờ"],
            ["🕕", "6 giờ"],
            ["🕘", "9 giờ"]
        ],

        [
            ["🎲", "Hình lập phương"],
            ["🏀", "Hình cầu"],
            ["🥫", "Hình trụ"],
            ["🍦", "Hình nón"],
            ["🕐", "1 giờ"],
            ["🕒", "3 giờ"],
            ["🕕", "6 giờ"],
            ["🕘", "9 giờ"]
        ],

        [
            ["🧊", "Hình lập phương"],
            ["🌐", "Hình cầu"],
            ["🥤", "Hình trụ"],
            ["🔻", "Hình nón"],
            ["🕐", "1 giờ"],
            ["🕒", "3 giờ"],
            ["🕕", "6 giờ"],
            ["🕘", "9 giờ"]
        ]

    ]
};


/* ==================================================
   VARIABLES
================================================== */

function getSharedTotalScore() {
    const useLocal = typeof window.isUserLoggedIn === "function" && window.isUserLoggedIn();
    const raw = useLocal
        ? (localStorage.getItem("gameTotalScore") ?? sessionStorage.getItem("gameTotalScore"))
        : (window.appStorage?.getItem("gameTotalScore") ?? localStorage.getItem("gameTotalScore") ?? sessionStorage.getItem("gameTotalScore"));
    return Number(raw ?? 0) || 0;
}

function setSharedTotalScore(value) {
    const clean = Math.max(0, Number(value) || 0);
    score = clean;
    localStorage.setItem("gameTotalScore", String(clean));
    sessionStorage.setItem("gameTotalScore", String(clean));
    if (window.appStorage && typeof window.appStorage.setItem === "function") {
        window.appStorage.setItem("gameTotalScore", String(clean));
    }
}

let currentLevel = 1;

let currentPairs = [];

let selectedImage = null;
let selectedWord = null;

let score = getSharedTotalScore();
let attempts = 0;
let matchedPairs = 0;

let loggedIn = false;

let completedLevels = [];

let gameFinished = false;

let language =
    localStorage.getItem("language") || "vi";


/* ==================================================
   SHUFFLE
================================================== */

function shuffle(array) {

    const arr = [...array];

    for (
        let i = arr.length - 1;
        i > 0;
        i--
    ) {

        const j =
            Math.floor(
                Math.random() * (i + 1)
            );

        [arr[i], arr[j]] =
            [arr[j], arr[i]];
    }

    return arr;
}


/* ==================================================
   CHOOSE RANDOM CONTENT
================================================== */

function chooseRandomContent() {

    const sets =
        levelData[currentLevel];

    const randomIndex =
        Math.floor(
            Math.random() * sets.length
        );

    currentPairs =
        sets[randomIndex].map(
            (item, index) => ({
                id: index + 1,
                image: item[0],
                word: item[1]
            })
        );
}


/* ==================================================
   LEVEL UNLOCK
================================================== */

function isLevelUnlocked(level) {

    if (level === 1)
        return true;

    if (gameFinished)
        return true;

    return completedLevels.includes(
        level - 1
    );
}


/* ==================================================
   UPDATE LEVEL BUTTONS
================================================== */

function updateLevelButtons() {

    const buttons = [
        {
            id: "level1Btn",
            level: 1,
            text: "Đồ vật"
        },

        {
            id: "level2Btn",
            level: 2,
            text: "Phép tính & hình học"
        },

        {
            id: "level3Btn",
            level: 3,
            text: "Hình khối & thời gian"
        }
    ];


    buttons.forEach(item => {

        const btn =
            document.getElementById(
                item.id
            );

        if (!btn)
            return;


        const unlocked =
            isLevelUnlocked(
                item.level
            );


        btn.disabled =
            !unlocked;


        btn.classList.toggle(
            "locked",
            !unlocked
        );


        btn.classList.toggle(
            "active",
            currentLevel === item.level
        );


        btn.innerHTML =
            `${unlocked ? "" : "🔒 "}` +
            `Level ${item.level}` +
            `<small>${item.text}</small>`;
    });
}


/* ==================================================
   SELECT LEVEL
================================================== */

function selectLevel(
    level,
    ask = true
) {

    if (!isLevelUnlocked(level)) {

        showMessage(
            "🔒 Hãy hoàn thành level trước để mở khóa level này.",
            "error"
        );

        return;
    }


    if (
        ask &&
        matchedPairs > 0 &&
        matchedPairs < 8
    ) {

        const ok =
            confirm(
                "Nếu thoát bạn sẽ phải chơi lại từ đầu ở level hiện tại, điểm số vẫn được giữ nguyên. Bạn có chắc chắn muốn thoát?"
            );

        if (!ok)
            return;
    }


    currentLevel = level;

    selectedImage = null;
    selectedWord = null;

    document.getElementById(
        "currentLevel"
    ).textContent = level;


    document
        .querySelectorAll(
            ".level-btn"
        )
        .forEach(btn =>
            btn.classList.remove(
                "active"
            )
        );


    const btn =
        document.getElementById(
            `level${level}Btn`
        );


    if (btn) {

        btn.classList.add(
            "active"
        );
    }


    resetLevel();
}


/* ==================================================
   RESET LEVEL
================================================== */

function resetLevel() {

    selectedImage = null;
    selectedWord = null;

    attempts = 0;
    matchedPairs = 0;

    document.getElementById(
        "attempts"
    ).textContent = 0;

    document.getElementById(
        "matched"
    ).textContent = 0;


    document.getElementById(
        "resultBox"
    ).classList.add(
        "hidden"
    );


    showMessage(
        "",
        ""
    );

    score = getSharedTotalScore();
    updateScore(false);

    chooseRandomContent();

    createCards();
}


/* ==================================================
   CREATE IMAGE CONTENT
================================================== */

function createImageContent(image) {

    if (
        typeof image === "string" &&
        /^[0-9]+\s*[+-]\s*[0-9]+$/.test(image)
    ) {

        const parts = image.split(/\s*([+-])\s*/);

        const number1 = parts[0];
        const operator = parts[1];
        const number2 = parts[2];

        return `
            <div class="math-card">

                <span class="math-number">
                    ${number1}
                </span>

                <span class="math-symbol">
                    ${operator === "+" ? "+" : "−"}
                </span>

                <span class="math-number">
                    ${number2}
                </span>

                <span class="math-equal">
                    = ?
                </span>

            </div>
        `;
    }


    return `
        <div class="card-image">
            ${image}
        </div>
    `;
}


/* ==================================================
   CREATE CARDS
================================================== */

function createCards() {

    const imageColumn =
        document.getElementById(
            "imageColumn"
        );

    const wordColumn =
        document.getElementById(
            "wordColumn"
        );


    if (
        !imageColumn ||
        !wordColumn
    )
        return;


    imageColumn.innerHTML = "";
    wordColumn.innerHTML = "";


    const images =
        shuffle(currentPairs);

    const words =
        shuffle(currentPairs);


    images.forEach(pair => {

        const card =
            document.createElement(
                "div"
            );

        card.className =
            "match-card image-card";

        card.dataset.id =
            pair.id;


        card.innerHTML =
            createImageContent(
                pair.image
            );


        card.addEventListener(
            "click",
            () => selectImage(card)
        );


        imageColumn.appendChild(
            card
        );
    });


    words.forEach(pair => {

        const card =
            document.createElement(
                "div"
            );

        card.className =
            "match-card word-card";

        card.dataset.id =
            pair.id;


        card.innerHTML = `
            <div class="card-word">
                ${pair.word}
            </div>
        `;


        card.addEventListener(
            "click",
            () => selectWord(card)
        );


        wordColumn.appendChild(
            card
        );
    });
}


/* ==================================================
   SELECT IMAGE
================================================== */

function selectImage(card) {

    if (
        card.classList.contains(
            "matched"
        )
    )
        return;


    document
        .querySelectorAll(
            ".image-card"
        )
        .forEach(c =>
            c.classList.remove(
                "selected"
            )
        );


    card.classList.add(
        "selected"
    );


    selectedImage = card;


    checkPair();
}


/* ==================================================
   SELECT WORD
================================================== */

function selectWord(card) {

    if (
        card.classList.contains(
            "matched"
        )
    )
        return;


    document
        .querySelectorAll(
            ".word-card"
        )
        .forEach(c =>
            c.classList.remove(
                "selected"
            )
        );


    card.classList.add(
        "selected"
    );


    selectedWord = card;


    checkPair();
}


/* ==================================================
   CHECK PAIR
================================================== */

function checkPair() {

    if (
        !selectedImage ||
        !selectedWord
    )
        return;


    attempts++;


    document.getElementById(
        "attempts"
    ).textContent =
        attempts;


    const imageID =
        selectedImage.dataset.id;

    const wordID =
        selectedWord.dataset.id;


    /* ================= ĐÚNG ================= */

    if (
        imageID === wordID
    ) {

        const updatedTotal = getSharedTotalScore() + 10;
        setSharedTotalScore(updatedTotal);

        matchedPairs++;


        selectedImage.classList.remove(
            "selected"
        );

        selectedWord.classList.remove(
            "selected"
        );


        selectedImage.classList.add(
            "matched"
        );

        selectedWord.classList.add(
            "matched"
        );


        document.getElementById(
            "matched"
        ).textContent =
            matchedPairs;


        updateScore(true);


        showMessage(
            "🎉 Chính xác! +10 điểm",
            "success"
        );


        if (loggedIn) {

            awaitSave();
        }


        selectedImage = null;
        selectedWord = null;


        if (
            matchedPairs === 8
        ) {

            setTimeout(
                completeLevel,
                500
            );
        }


        return;
    }


    /* ================= SAI ================= */

    showMessage(
        "Không sao, bé hãy chọn đáp án khác nhé",
        "error"
    );


    selectedImage.classList.add(
        "wrong"
    );

    selectedWord.classList.add(
        "wrong"
    );


    const image =
        selectedImage;

    const word =
        selectedWord;


    selectedImage = null;
    selectedWord = null;


    setTimeout(() => {

        image.classList.remove(
            "wrong"
        );

        word.classList.remove(
            "wrong"
        );

    }, 600);
}


/* ==================================================
   SAVE
================================================== */

async function awaitSave() {

    await saveAccountData();

    await saveLeaderboard();
}

/* ==================================================
   SCORE
================================================== */

function updateScore(shouldSync = true) {

    score = getSharedTotalScore();

    const scoreEl =
        document.getElementById(
            "score"
        );


    if (scoreEl) {

        scoreEl.textContent =
            score;
    }

    localStorage.setItem("gameTotalScore", String(score));
    sessionStorage.setItem("gameTotalScore", String(score));

    if (shouldSync) {
        if (typeof window.syncProgressToCloud === "function") {
            window.syncProgressToCloud(true);
        } else if (typeof window.markStudyActivity === "function") {
            window.markStudyActivity();
        }
    }

    window.dispatchEvent(new CustomEvent("progressUpdated"));
}


/* ==================================================
   MESSAGE
================================================== */

function showMessage(
    message,
    type
) {

    const el =
        document.getElementById(
            "gameMessage"
        );


    if (!el)
        return;


    el.textContent =
        message;


    el.className =
        "game-message " +
        (type || "");
}


/* ==================================================
   COMPLETE LEVEL
================================================== */

async function completeLevel() {

    if (
        !completedLevels.includes(
            currentLevel
        )
    ) {

        completedLevels.push(
            currentLevel
        );
    }


    gameFinished =
        completedLevels.includes(1) &&
        completedLevels.includes(2) &&
        completedLevels.includes(3);


    if (loggedIn) {

        await saveAccountData();

        await saveLeaderboard();
    }


    updateLevelButtons();


    const resultBox =
        document.getElementById(
            "resultBox"
        );

    const resultTitle =
        document.getElementById(
            "resultTitle"
        );

    const resultText =
        document.getElementById(
            "resultText"
        );

    const resultScore =
        document.getElementById(
            "resultScore"
        );

    const nextButton =
        document.getElementById(
            "nextLevelBtn"
        );


    if (!resultBox)
        return;


    if (resultScore)
        resultScore.textContent =
            getSharedTotalScore();


    if (currentLevel < 3) {

        if (resultTitle)
            resultTitle.textContent =
                "🎉 Chúc mừng!";


        if (resultText)
            resultText.textContent =
                `Bạn đã hoàn thành Level ${currentLevel}. Level ${currentLevel + 1} đã được mở khóa!`;


        if (nextButton)
            nextButton.classList.remove(
                "hidden"
            );

    } else {

        if (resultTitle)
            resultTitle.textContent =
                "🎉 Bạn đã hoàn thành tất cả!";


        if (resultText)
            resultText.textContent =
                "Chúc mừng! Bạn đã hoàn thành cả 3 level.";


        if (nextButton)
            nextButton.classList.add(
                "hidden"
            );
    }


    resultBox.classList.remove(
        "hidden"
    );
}


/* ==================================================
   NEXT LEVEL
================================================== */

function nextLevel() {

    if (
        currentLevel >= 3
    )
        return;


    const next =
        currentLevel + 1;


    if (
        !isLevelUnlocked(next)
    )
        return;


    selectLevel(
        next,
        false
    );
}


/* ==================================================
   RESTART
================================================== */

function restartLevel() {

    if (gameFinished) {

        const ok =
            confirm(
                "Bạn có chắc chắn muốn chơi lại từ Level 1?\n\nĐiểm hiện tại sẽ được giữ nguyên và điểm mới sẽ được cộng thêm."
            );


        if (!ok)
            return;


        currentLevel = 1;

        gameFinished = false;


        selectLevel(
            1,
            false
        );


        updateLevelButtons();

        return;
    }


    const ok =
        confirm(
            "Bạn có chắc chắn muốn chơi lại level này?\n\nTiến độ của level hiện tại sẽ được bắt đầu lại."
        );


    if (!ok)
        return;


    resetLevel();
}


/* ==================================================
   BACK
================================================== */

function goBackToGames() {

    if (
        matchedPairs > 0 &&
        matchedPairs < 8
    ) {

        const ok =
            confirm(
                "Nếu thoát bạn sẽ phải chơi lại từ đầu ở level hiện tại, điểm số vẫn được giữ nguyên. Bạn có chắc chắn muốn thoát?"
            );


        if (!ok)
            return;
    }


    window.location.href =
        "games.html";
}


/* ==================================================
   SAVE ACCOUNT
================================================== */

async function saveAccountData() {

    const user =
        auth.currentUser;


    if (!user)
        return;

    const totalNow = getSharedTotalScore();

    try {

        await setDoc(
            doc(
                db,
                "gameProgress",
                user.uid
            ),
            {
                score: totalNow,

                completedLevels:
                    completedLevels,

                updatedAt:
                    Date.now()
            },
            {
                merge: true
            }
        );

    } catch (error) {

        console.error(
            "Lỗi lưu tiến độ:",
            error
        );
    }
}


/* ==================================================
   SAVE LEADERBOARD
================================================== */

async function saveLeaderboard() {

    const user =
        auth.currentUser;


    if (!user)
        return;


    let name =
        user.displayName || "";


    if (!name.trim()) {

        try {

            const snap =
                await getDoc(
                    doc(
                        db,
                        "users",
                        user.uid
                    )
                );


            if (snap.exists()) {

                const data =
                    snap.data();


                name =
                    data.name || "";
            }

        } catch (error) {

            console.error(
                "Không lấy được tên:",
                error
            );
        }
    }


    if (!name.trim()) {

        name =
            "Người chơi";
    }

    const totalNow = getSharedTotalScore();

    try {

        await setDoc(
            doc(
                db,
                "leaderboard",
                user.uid
            ),
            {
                name:
                    name.trim(),

                score:
                    totalNow,

                game:
                    "matching",

                updatedAt:
                    Date.now()
            },
            {
                merge: true
            }
        );

    } catch (error) {

        console.error(
            "Lỗi lưu BXH:",
            error
        );
    }
}


/* ==================================================
   LOAD ACCOUNT
================================================== */

async function loadAccountData() {

    const user =
        auth.currentUser;


    if (!user)
        return;

    const localShared = getSharedTotalScore();

    try {

        const snap =
            await getDoc(
                doc(
                    db,
                    "gameProgress",
                    user.uid
                )
            );


        if (snap.exists()) {

            const data =
                snap.data();

            const cloudScore = Number(data.score || 0);
            const mergedScore = Math.max(localShared, cloudScore);
            setSharedTotalScore(mergedScore);

            completedLevels =
                Array.isArray(
                    data.completedLevels
                )
                    ? data.completedLevels
                    : [];

        } else {

            setSharedTotalScore(localShared);

            completedLevels = [];
        }


    } catch (error) {

        console.error(
            "Lỗi tải tiến độ:",
            error
        );

        setSharedTotalScore(localShared);

        completedLevels = [];
    }


    currentLevel = 1;


    gameFinished =
        completedLevels.includes(1) &&
        completedLevels.includes(2) &&
        completedLevels.includes(3);


    updateScore(false);

    updateLevelButtons();

    selectLevel(
        1,
        false
    );
}


/* ==================================================
   AUTH
================================================== */

onAuthStateChanged(
    auth,
    async user => {

        loggedIn =
            !!user;


        if (user) {

            await loadAccountData();

        } else {

            setSharedTotalScore(getSharedTotalScore());

            completedLevels = [];

            currentLevel = 1;

            gameFinished = false;


            updateScore(false);

            updateLevelButtons();

            resetLevel();
        }
    }
);


/* ==================================================
   LANGUAGE
================================================== */

function changeLanguage(
    lang
) {

    language =
        lang;


    localStorage.setItem(
        "language",
        lang
    );


    if (lang === "en") {

        const logo =
            document.getElementById(
                "logoText"
            );

        const title =
            document.getElementById(
                "gameTitle"
            );

        const description =
            document.getElementById(
                "gameDescription"
            );


        if (logo)
            logo.textContent =
                "Learning";


        if (title)
            title.textContent =
                "Matching";


        if (description)
            description.textContent =
                "Match the pictures with their corresponding words";

    } else {

        const logo =
            document.getElementById(
                "logoText"
            );

        const title =
            document.getElementById(
                "gameTitle"
            );

        const description =
            document.getElementById(
                "gameDescription"
            );


        if (logo)
            logo.textContent =
                "Học Tập";


        if (title)
            title.textContent =
                "Ghép Cặp";


        if (description)
            description.textContent =
                "Ghép đúng các cặp hình và từ với nhau";
    }


    updateLevelButtons();
}


/* ==================================================
   BEFORE UNLOAD
================================================== */

window.addEventListener(
    "beforeunload",
    event => {

        if (
            matchedPairs > 0 &&
            matchedPairs < 8
        ) {

            event.preventDefault();

            event.returnValue = "";
        }
    }
);


/* ==================================================
   DOM READY
================================================== */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        changeLanguage(
            language
        );


        updateScore(false);

        updateLevelButtons();

        resetLevel();
    }
);


/* ==================================================
   GLOBAL FUNCTIONS
================================================== */

window.changeLanguage =
    changeLanguage;

window.selectLevel =
    selectLevel;

window.restartLevel =
    restartLevel;

window.goBackToGames =
    goBackToGames;

window.nextLevel =
    nextLevel;