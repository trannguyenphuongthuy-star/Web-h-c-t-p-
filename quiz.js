// ==================================================
//                      QUIZ.JS
//   TRÒ CHƠI TRẮC NGHIỆM PHÁT ÂM 3 LEVEL (+10Đ/CÂU ĐÚNG)
// ==================================================
import { auth } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";

let currentLanguage = localStorage.getItem("language") || "vi";
const QUESTIONS_PER_LEVEL = 6;

// ==================================================
// NGÂN HÀNG CÂU HỎI PHONG PHÚ CHO 3 LEVEL (RANDOM MỖI LƯỢT)
// ==================================================

const QUIZ_LEVELS = {
    1: {
        titleVi: "Level 1: Nhận biết chữ cái, dấu thanh & từ vựng",
        titleEn: "Level 1: Letters, Tone Marks & Vocabulary",
        questions: [
            {
                visual: "🎧",
                promptVi: "Nghe âm thanh chữ cái và chọn chữ cái đúng",
                promptEn: "Listen to the letter sound and pick the right letter",
                speakVi: "Chữ A",
                speakEn: "Letter A",
                options: ["A", "Ă", "Â", "O"],
                answer: "A",
                explainVi: "Âm thanh phát ra là chữ 'A' (không có dấu mũ hay dấu á)."
            },
            {
                visual: "🎧",
                promptVi: "Nghe âm thanh chữ cái và chọn chữ cái đúng",
                promptEn: "Listen to the letter sound and pick the right letter",
                speakVi: "Chữ B",
                speakEn: "Letter B",
                options: ["B", "C", "D", "F"],
                answer: "B",
                explainVi: "Âm thanh phát ra là chữ 'B'."
            },
            {
                visual: "🎧",
                promptVi: "Nghe âm thanh chữ cái và chọn chữ cái đúng",
                promptEn: "Listen to the letter sound and pick the right letter",
                speakVi: "Chữ Ô",
                speakEn: "Letter O circumflex",
                options: ["Ô", "O", "Ơ", "U"],
                answer: "Ô",
                explainVi: "Âm thanh phát ra là chữ 'Ô' tròn môi có dấu mũ."
            },
            {
                visual: "🎧",
                promptVi: "Nghe từ mẫu và chọn dấu thanh đúng cho tiếng 'ba'",
                promptEn: "Listen to the sample word and pick the right tone mark",
                speakVi: "Bà",
                speakEn: "Ba with grave tone",
                options: ["Dấu huyền (à)", "Dấu sắc (á)", "Dấu hỏi (ả)", "Dấu ngã (ã)"],
                answer: "Dấu huyền (à)",
                explainVi: "Tiếng 'bà' đọc hạ giọng đều là dấu huyền."
            },
            {
                visual: "🎧",
                promptVi: "Nghe từ mẫu và chọn dấu thanh đúng cho tiếng 'ma'",
                promptEn: "Listen to the sample word and pick the right tone mark",
                speakVi: "Má",
                speakEn: "Ma with acute tone",
                options: ["Dấu sắc (á)", "Dấu huyền (à)", "Dấu hỏi (ả)", "Dấu nặng (ạ)"],
                answer: "Dấu sắc (á)",
                explainVi: "Tiếng 'má' nâng giọng rõ là dấu sắc."
            },
            {
                visual: "🎧",
                promptVi: "Nghe từ mẫu và chọn dấu thanh đúng",
                promptEn: "Listen and identify the right tone mark",
                speakVi: "Quả ổi",
                speakEn: "Guava",
                options: ["Dấu hỏi (ổi)", "Dấu sắc (ối)", "Dấu huyền (ồi)", "Dấu nặng (ội)"],
                answer: "Dấu hỏi (ổi)",
                explainVi: "'Quả ổi' dùng dấu hỏi ở tiếng 'ổi'."
            },
            {
                visual: "🎧",
                promptVi: "Nghe từ mẫu và chọn dấu thanh đúng",
                promptEn: "Listen and identify the right tone mark",
                speakVi: "Cái mũ",
                speakEn: "Hat",
                options: ["Dấu ngã (ũ)", "Dấu huyền (ù)", "Dấu hỏi (ủ)", "Dấu sắc (ú)"],
                answer: "Dấu ngã (ũ)",
                explainVi: "'Cái mũ' dùng dấu ngã ở tiếng 'mũ'."
            },
            {
                visual: "🎧",
                promptVi: "Nghe tên con vật và chọn đáp án đúng",
                promptEn: "Listen to the animal name and choose the correct answer",
                speakVi: "Con mèo",
                speakEn: "Cat",
                options: ["🐱 Con mèo", "🐶 Con chó", "🐦 Con chim", "🐟 Con cá"],
                answer: "🐱 Con mèo",
                explainVi: "Âm thanh đọc là 'Con mèo'."
            },
            {
                visual: "🎧",
                promptVi: "Nghe tên con vật và chọn đáp án đúng",
                promptEn: "Listen to the animal name and choose the correct answer",
                speakVi: "Con voi",
                speakEn: "Elephant",
                options: ["🐘 Con voi", "🐴 Con ngựa", "🐄 Con bò", "🐔 Con gà"],
                answer: "🐘 Con voi",
                explainVi: "Âm thanh đọc là 'Con voi'."
            },
            {
                visual: "🎧",
                promptVi: "Nghe tên con vật và chọn đáp án đúng",
                promptEn: "Listen to the animal name and choose the correct answer",
                speakVi: "Con thỏ",
                speakEn: "Rabbit",
                options: ["🐰 Con thỏ", "🐸 Con ếch", "🐢 Con rùa", "🦆 Con vịt"],
                answer: "🐰 Con thỏ",
                explainVi: "Âm thanh đọc là 'Con thỏ'."
            },
            {
                visual: "🎧",
                promptVi: "Nghe tên loại trái cây và chọn đáp án đúng",
                promptEn: "Listen to the fruit name and choose the correct answer",
                speakVi: "Quả chuối",
                speakEn: "Banana",
                options: ["🍌 Quả chuối", "🍎 Quả táo", "🍊 Quả cam", "🍉 Quả dưa hấu"],
                answer: "🍌 Quả chuối",
                explainVi: "Âm thanh đọc là 'Quả chuối' với dấu sắc ở 'chuối'."
            },
            {
                visual: "🎧",
                promptVi: "Nghe tên loại trái cây và chọn đáp án đúng",
                promptEn: "Listen to the fruit name and choose the correct answer",
                speakVi: "Quả xoài",
                speakEn: "Mango",
                options: ["🥭 Quả xoài", "🍇 Quả nho", "🍓 Quả dâu tây", "🥝 Quả kiwi"],
                answer: "🥭 Quả xoài",
                explainVi: "Âm thanh đọc là 'Quả xoài' với dấu huyền ở 'xoài'."
            },
            {
                visual: "🎧",
                promptVi: "Nghe tên đồ vật quen thuộc và chọn đáp án đúng",
                promptEn: "Listen to the object name and choose the correct answer",
                speakVi: "Cuốn sách",
                speakEn: "Book",
                options: ["📖 Cuốn sách", "✏️ Cây bút", "🪑 Cái bàn", "⏰ Đồng hồ"],
                answer: "📖 Cuốn sách",
                explainVi: "Âm thanh đọc là 'Cuốn sách'."
            },
            {
                visual: "🎧",
                promptVi: "Nghe tên đồ vật quen thuộc và chọn đáp án đúng",
                promptEn: "Listen to the object name and choose the correct answer",
                speakVi: "Chiếc dép",
                speakEn: "Slipper",
                options: ["🩴 Chiếc dép", "🎒 Cặp sách", "💡 Cái đèn", "☂️ Cái ô"],
                answer: "🩴 Chiếc dép",
                explainVi: "Âm thanh đọc là 'Chiếc dép'."
            }
        ]
    },
    2: {
        titleVi: "Level 2: Nghe đánh vần & điền chữ cái còn thiếu",
        titleEn: "Level 2: Listen & Fill Missing Letters",
        questions: [
            {
                visual: "🎧",
                promptVi: "Nghe đánh vần và chọn chữ cái còn thiếu",
                promptEn: "Listen to spelling and pick the missing letter",
                speakVi: "A o ao tờ ao tao sắc táo. Quả táo",
                speakEn: "Quả táo",
                segments: ["T", "_", "O"],
                missingIndex: 1,
                choices: ["Á", "À", "Ả"],
                correctLetter: "Á",
                options: ["🍎 Quả táo", "Quả tào", "Quả tảo", "Quả tạo"],
                answer: "🍎 Quả táo",
                explainVi: "Điền chữ 'Á' để tạo từ 'TÁO' trong 'Quả táo'."
            },
            {
                visual: "🎧",
                promptVi: "Nghe đánh vần và chọn chữ cái còn thiếu",
                promptEn: "Listen to spelling and pick the missing letter",
                speakVi: "Chờ o cho sắc chó. Con chó",
                speakEn: "Con chó",
                segments: ["C", "H", "_"],
                missingIndex: 2,
                choices: ["Ó", "Ò", "Ỏ"],
                correctLetter: "Ó",
                options: ["🐶 Con chó", "🐱 Con mèo", "🦆 Con vịt", "🐷 Con lợn"],
                answer: "🐶 Con chó",
                explainVi: "Điền 'Ó' để tạo thành 'CHÓ' trong 'Con chó'."
            },
            {
                visual: "🎧",
                promptVi: "Nghe đánh vần và chọn chữ cái còn thiếu",
                promptEn: "Listen to spelling and pick the missing letter",
                speakVi: "A nờ an bờ an ban huyền bàn. Cái bàn",
                speakEn: "Cái bàn",
                segments: ["B", "_", "N"],
                missingIndex: 1,
                choices: ["À", "Á", "Ả"],
                correctLetter: "À",
                explainVi: "Điền 'À' để tạo thành 'BÀN' trong 'Cái bàn'."
            },
            {
                visual: "🎧",
                promptVi: "Nghe đánh vần và chọn chữ cái còn thiếu",
                promptEn: "Listen to spelling and pick the missing letter",
                speakVi: "A mờ am cờ am cam. Quả cam",
                speakEn: "Quả cam",
                segments: ["C", "_", "M"],
                missingIndex: 1,
                choices: ["A", "Ă", "Â"],
                correctLetter: "A",
                explainVi: "Điền 'A' để tạo thành 'CAM' trong 'Quả cam'."
            },
            {
                visual: "🎧",
                promptVi: "Nghe đánh vần và chọn chữ cái còn thiếu",
                promptEn: "Listen to spelling and pick the missing letter",
                speakVi: "E o eo kờ eo keo sắc kéo. Cái kéo",
                speakEn: "Cái kéo",
                segments: ["K", "_", "O"],
                missingIndex: 1,
                choices: ["È", "E", "É"],
                correctLetter: "É",
                explainVi: "Điền 'É' để tạo thành 'KÉO' trong 'Cái kéo'."
            },
            {
                visual: "🎧",
                promptVi: "Nghe đánh vần và chọn chữ cái còn thiếu",
                promptEn: "Listen to spelling and pick the missing letter",
                speakVi: "I tờ ít vờ ít vít nặng vịt. Con vịt",
                speakEn: "Con vịt",
                segments: ["V", "_", "T"],
                missingIndex: 1,
                choices: ["Ị", "Í", "Ì"],
                correctLetter: "Ị",
                explainVi: "Điền 'Ị' để tạo thành 'VỊT' trong 'Con vịt'."
            },
            {
                visual: "🎧",
                promptVi: "Nghe đánh vần và chọn chữ cái còn thiếu",
                promptEn: "Listen to spelling and pick the missing letter",
                speakVi: "Nhờ o nho. Quả nho",
                speakEn: "Quả nho",
                segments: ["N", "H", "_"],
                missingIndex: 2,
                choices: ["O", "Ô", "Ơ"],
                correctLetter: "O",
                explainVi: "Điền 'O' để tạo thành 'NHO' trong 'Quả nho'."
            },
            {
                visual: "🎧",
                promptVi: "Nghe đánh vần và chọn chữ cái còn thiếu",
                promptEn: "Listen to spelling and pick the missing letter",
                speakVi: "E nờ en đờ en đen huyền đèn. Cái đèn",
                speakEn: "Cái đèn",
                segments: ["Đ", "_", "N"],
                missingIndex: 1,
                choices: ["È", "É", "Ẻ"],
                correctLetter: "È",
                explainVi: "Điền 'È' để tạo thành 'ĐÈN' trong 'Cái đèn'."
            },
            {
                visual: "🎧",
                promptVi: "Nghe đánh vần và chọn chữ cái còn thiếu",
                promptEn: "Listen to spelling and pick the missing letter",
                speakVi: "Gờ a huyền gà. Con gà",
                speakEn: "Con gà",
                segments: ["G", "_"],
                missingIndex: 1,
                choices: ["À", "Á", "Ả"],
                correctLetter: "À",
                explainVi: "Điền 'À' để tạo thành 'GÀ' trong 'Con gà'."
            },
            {
                visual: "🎧",
                promptVi: "Nghe đánh vần và chọn chữ cái còn thiếu",
                promptEn: "Listen to spelling and pick the missing letter",
                speakVi: "Bờ ơ bơ. Quả bơ",
                speakEn: "Quả bơ",
                segments: ["B", "_"],
                missingIndex: 1,
                choices: ["Ơ", "O", "Ô"],
                correctLetter: "Ơ",
                explainVi: "Điền 'Ơ' để tạo thành 'BƠ' trong 'Quả bơ'."
            },
            {
                visual: "🎧",
                promptVi: "Nghe đánh vần và chọn chữ cái còn thiếu",
                promptEn: "Listen to spelling and pick the missing letter",
                speakVi: "Ô cờ ốc cờ ốc cốc sắc cốc. Cái cốc",
                speakEn: "Cái cốc",
                segments: ["C", "_", "C"],
                missingIndex: 1,
                choices: ["Ố", "Ộ", "Ô"],
                correctLetter: "Ố",
                explainVi: "Điền 'Ố' để tạo thành 'CỐC' trong 'Cái cốc'."
            },
            {
                visual: "🎧",
                promptVi: "Nghe đánh vần và chọn chữ cái còn thiếu",
                promptEn: "Listen to spelling and pick the missing letter",
                speakVi: "Cờ a ca sắc cá. Con cá",
                speakEn: "Con cá",
                segments: ["C", "_"],
                missingIndex: 1,
                choices: ["Á", "À", "Ả"],
                correctLetter: "Á",
                explainVi: "Điền 'Á' để tạo thành 'CÁ' trong 'Con cá'."
            }
        ]
    },
    3: {
        titleVi: "Level 3: Phân biệt dấu thanh & âm cuối dễ nhầm",
        titleEn: "Level 3: Distinguish Tricky Tones & Endings",
        questions: [
            {
                visual: "🎧",
                promptVi: "Nghe kỹ âm đọc và chọn từ đúng dấu thanh",
                promptEn: "Listen carefully and choose the right tone word",
                speakVi: "Quả dừa",
                speakEn: "Coconut",
                options: ["🥥 Quả dừa", "Quả dứa", "Quả dưa", "Quả dửa"],
                answer: "🥥 Quả dừa",
                explainVi: "Âm đọc trầm, hạ giọng đều là 'Quả dừa' (dấu huyền), khác với 'Quả dứa' (dấu sắc)."
            },
            {
                visual: "🎧",
                promptVi: "Nghe kỹ âm đọc và chọn cách viết đúng",
                promptEn: "Listen carefully and choose the correct spelling",
                speakVi: "Cái ghế",
                speakEn: "Chair",
                options: ["💺 Cái ghế", "Cái ghề", "Cái ghẻ", "Cái ghe"],
                answer: "💺 Cái ghế",
                explainVi: "'Cái ghế' có dấu sắc ở tiếng 'ghế'."
            },
            {
                visual: "🎧",
                promptVi: "Nghe kỹ âm đọc và chọn từ có thanh sắc đúng",
                promptEn: "Listen carefully and pick the word with rising tone",
                speakVi: "Quả chuối",
                speakEn: "Banana",
                options: ["Quả chuối", "Quả chuỗi", "Quả chuôi", "Quả chuổi"],
                answer: "Quả chuối",
                explainVi: "'Quả chuối' dùng dấu sắc ở 'chuối', không phải dấu ngã 'chuỗi'."
            },
            {
                visual: "🎧",
                promptVi: "Nghe kỹ âm cuối và chọn từ đúng",
                promptEn: "Listen to the ending sound and pick the right word",
                speakVi: "Cái quạt",
                speakEn: "Fan",
                options: ["Cái quạt", "Cái quát", "Cái quàng", "Cái quạu"],
                answer: "Cái quạt",
                explainVi: "'Cái quạt' kết thúc bằng âm '-t' với dấu nặng."
            },
            {
                visual: "🎧",
                promptVi: "Nghe kỹ cách đọc và chọn con vật đúng",
                promptEn: "Listen carefully and choose the right animal",
                speakVi: "Con hổ",
                speakEn: "Tiger",
                options: ["Con hổ", "Con hố", "Con hồ", "Con hộ"],
                answer: "Con hổ",
                explainVi: "Âm thanh đọc là 'Con hổ' (dấu hỏi ở 'hổ')."
            },
            {
                visual: "🎧",
                promptVi: "Nghe kỹ cách đọc và chọn đồ vật đúng",
                promptEn: "Listen carefully and choose the right object",
                speakVi: "Chìa khóa",
                speakEn: "Key",
                options: ["Chìa khóa", "Chìa khòa", "Chìa khỏa", "Chìa khoa"],
                answer: "Chìa khóa",
                explainVi: "'Chìa khóa' có 'chìa' thanh huyền và 'khóa' thanh sắc."
            },
            {
                visual: "🎧",
                promptVi: "Nghe kỹ âm đọc và chọn từ đúng thanh huyền",
                promptEn: "Listen carefully and choose the right grave-tone word",
                speakVi: "Cái bàn",
                speakEn: "Table",
                options: ["Cái bàn", "Cái bán", "Cái bản", "Cái bạn"],
                answer: "Cái bàn",
                explainVi: "'Cái bàn' hạ giọng đều theo thanh huyền."
            },
            {
                visual: "🎧",
                promptVi: "Nghe kỹ âm cuối và chọn từ đúng",
                promptEn: "Listen to the ending sound and pick the right word",
                speakVi: "Cây bút",
                speakEn: "Pen",
                options: ["Cây bút", "Cây bụt", "Cây bục", "Cây búc"],
                answer: "Cây bút",
                explainVi: "'Cây bút' đọc thanh sắc và khép âm cuối '-t' gọn gàng."
            },
            {
                visual: "🎧",
                promptVi: "Nghe kỹ cách đọc và chọn loại trái cây đúng",
                promptEn: "Listen carefully and choose the right fruit",
                speakVi: "Quả dứa",
                speakEn: "Pineapple",
                options: ["Quả dứa", "Quả dừa", "Quả dưa", "Quả dửa"],
                answer: "Quả dứa",
                explainVi: "'Quả dứa' nâng giọng rõ theo thanh sắc ở 'dứa'."
            },
            {
                visual: "🎧",
                promptVi: "Nghe kỹ âm đọc và chọn từ đúng thanh ngang",
                promptEn: "Listen carefully and choose the right level-tone word",
                speakVi: "Quả cam",
                speakEn: "Orange",
                options: ["Quả cam", "Quả cảm", "Quả cám", "Quả càm"],
                answer: "Quả cam",
                explainVi: "'Quả cam' giữ giọng bằng phẳng thanh ngang."
            },
            {
                visual: "🎧",
                promptVi: "Nghe kỹ âm cuối và chọn đồ vật đúng",
                promptEn: "Listen to the ending sound and pick the right object",
                speakVi: "Chiếc dép",
                speakEn: "Slipper",
                options: ["Chiếc dép", "Chiếc dẹp", "Chiếc dét", "Chiếc giép"],
                answer: "Chiếc dép",
                explainVi: "'Chiếc dép' đọc thanh sắc và khép môi ở âm cuối '-p'."
            },
            {
                visual: "🎧",
                promptVi: "Nghe kỹ cách đọc và chọn con vật đúng",
                promptEn: "Listen carefully and choose the right animal",
                speakVi: "Con ngựa",
                speakEn: "Horse",
                options: ["Con ngựa", "Con ngừa", "Con ngửa", "Con ngữ"],
                answer: "Con ngựa",
                explainVi: "'Con ngựa' đọc thanh nặng dứt khoát ở tiếng 'ngựa'."
            }
        ]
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

function getStore() {
    return isLoggedIn() ? localStorage : getGuestStorage();
}

function shuffleArray(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function buildRandomSessionQuestions(levelNum) {
    const pool = (QUIZ_LEVELS[levelNum] && QUIZ_LEVELS[levelNum].questions) || [];
    const picked = shuffleArray(pool).slice(0, QUESTIONS_PER_LEVEL);

    return picked.map((q) => ({
        ...q,
        options: shuffleArray(q.options || []),
        choices: Array.isArray(q.choices) ? shuffleArray(q.choices) : q.choices
    }));
}

// ==================================================
// LƯU TRỮ ĐIỂM & TRẠNG THÁI MỞ KHÓA LEVEL
// ==================================================

function getTotalScore() {
    if (!isLoggedIn()) {
        return Number(getGuestStorage().getItem("gameTotalScore") || 0) || 0;
    }
    return Number(localStorage.getItem("gameTotalScore") || 0) || 0;
}

function addScorePoints(points) {
    const nextScore = getTotalScore() + points;
    if (isLoggedIn()) {
        localStorage.setItem("gameTotalScore", String(nextScore));
    } else {
        getGuestStorage().setItem("gameTotalScore", String(nextScore));
    }
    renderTotalScoreUI();
    if (isLoggedIn() && typeof window.syncProgressToCloud === "function") {
        window.syncProgressToCloud(true);
    } else if (typeof window.markStudyActivity === "function") {
        window.markStudyActivity();
    }
}

function markQuizPlayedBefore() {
    if (isLoggedIn()) {
        localStorage.setItem("quizHasPlayedBefore", "1");
    } else {
        getGuestStorage().setItem("quizHasPlayedBefore", "1");
    }
}

function unlockNextLevelIfNeeded(finishedLevel) {
    markQuizPlayedBefore();

    const currentUnlocked = getUnlockedLevel();
    const nextUnlocked = Math.min(3, Math.max(currentUnlocked, finishedLevel + 1));
    if (isLoggedIn()) {
        localStorage.setItem("quizUnlockedLevel", String(nextUnlocked));
    } else {
        getGuestStorage().setItem("quizUnlockedLevel", String(nextUnlocked));
    }
    renderLevelTabs();
}

function getUnlockedLevel() {
    if (!isLoggedIn()) {
        const lv = Number(getGuestStorage().getItem("quizUnlockedLevel") || 1) || 1;
        return Math.min(3, Math.max(1, lv));
    }

    const playedBefore = localStorage.getItem("quizHasPlayedBefore") === "1";
    if (playedBefore) {
        return 3;
    }

    const lv = Number(localStorage.getItem("quizUnlockedLevel") || 1) || 1;
    return Math.min(3, Math.max(1, lv));
}

function getCompletedQuizLevels() {
    if (!isLoggedIn()) {
        return [];
    }

    const raw = localStorage.getItem("quizCompletedLevels") || "[]";
    try {
        const arr = JSON.parse(raw);
        return Array.isArray(arr) ? arr.map(Number) : [];
    } catch {
        return [];
    }
}

function markLevelCompleted(levelNum) {
    const lv = Number(levelNum);
    if (!isLoggedIn()) return;

    const completed = getCompletedQuizLevels();
    if (!completed.includes(lv)) {
        completed.push(lv);
    }
    localStorage.setItem("quizCompletedLevels", JSON.stringify(completed));
}

function renderTotalScoreUI() {
    const el = document.getElementById("totalGameScore");
    if (el) el.textContent = getTotalScore();
}

// ==================================================
// ÂM THANH ĐÚNG / SAI & ĐỌC CÂU HỎI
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

function speakCurrentQuestion() {
    const q = getCurrentQuestion();
    if (!q) return;

    if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const text = currentLanguage === "vi" ? q.speakVi : (q.speakEn || q.speakVi);
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = currentLanguage === "vi" ? "vi-VN" : "en-US";
        utter.rate = 0.88;
        window.speechSynthesis.speak(utter);
    }
}

// ==================================================
// ĐIỀU KHIỂN MÀN HÌNH CHƠI TRẮC NGHIỆM
// ==================================================

let activeLevel = 1;
let sessionQuestions = [];
let currentQIndex = 0;
let levelCorrectCount = 0;
let levelEarnedPoints = 0;
let pickedMissingLetter = "";
let questionAnswered = false;

function getCurrentQuestion() {
    return sessionQuestions[currentQIndex] || null;
}

function renderLevelTabs() {
    const unlocked = getUnlockedLevel();
    const completedLevels = getCompletedQuizLevels();

    [1, 2, 3].forEach((lv) => {
        const tab = document.getElementById(`tabLevel${lv}`);
        if (!tab) return;

        const isUnlocked = lv <= unlocked;
        const isCompleted = completedLevels.includes(lv);

        tab.disabled = !isUnlocked;
        tab.classList.toggle("locked", !isUnlocked);
        tab.classList.toggle("completed", isCompleted);
        tab.classList.toggle("active", lv === activeLevel);

        const badge = tab.querySelector(".tab-badge");
        if (badge) {
            badge.textContent = isUnlocked
                ? (isCompleted ? `✅ Level ${lv}` : `Level ${lv}`)
                : `🔒 Level ${lv}`;
        }
    });
}

function startLevel(levelNum) {
    const targetLv = Number(levelNum) || 1;
    if (targetLv > getUnlockedLevel()) return;

    activeLevel = targetLv;
    sessionQuestions = buildRandomSessionQuestions(targetLv);
    currentQIndex = 0;
    levelCorrectCount = 0;
    levelEarnedPoints = 0;
    pickedMissingLetter = "";
    questionAnswered = false;

    const stageCard = document.getElementById("quizStageCard");
    const summaryCard = document.getElementById("levelSummaryCard");
    if (stageCard) stageCard.style.display = "block";
    if (summaryCard) summaryCard.style.display = "none";

    renderLevelTabs();
    renderQuestion();
}

function renderFillBlankUI(q) {
    const box = document.getElementById("fillBlankBox");
    const slotsEl = document.getElementById("wordSlots");
    const choicesEl = document.getElementById("letterChoices");
    const statusEl = document.getElementById("fillStatusText");
    const optionsGrid = document.getElementById("optionsGrid");

    if (!q.segments) {
        if (box) box.style.display = "none";
        if (optionsGrid) optionsGrid.style.display = "grid";
        return;
    }

    if (box) box.style.display = "block";
    if (optionsGrid) optionsGrid.style.display = "none";
    pickedMissingLetter = "";

    let submitBtn = document.getElementById("btnSubmitFillAnswer");
    if (!submitBtn && box) {
        submitBtn = document.createElement("button");
        submitBtn.type = "button";
        submitBtn.id = "btnSubmitFillAnswer";
        submitBtn.className = "btn-submit-answer";
        submitBtn.textContent = "✓ Trả lời";
        box.appendChild(submitBtn);
    }

    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.style.pointerEvents = "auto";
        submitBtn.style.background = "#cbd5e1";
        submitBtn.style.color = "#64748b";
        submitBtn.style.cursor = "not-allowed";
    }

    if (slotsEl) {
        slotsEl.innerHTML = "";
        q.segments.forEach((seg, idx) => {
            const slot = document.createElement("div");
            const isMissing = idx === q.missingIndex;
            slot.className = "char-slot" + (isMissing ? " missing" : "");
            slot.textContent = isMissing ? "?" : seg;
            slot.dataset.missing = isMissing ? "1" : "0";
            slotsEl.appendChild(slot);
        });
    }

    if (choicesEl) {
        choicesEl.innerHTML = "";
        (q.choices || []).forEach((ch) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "letter-pick-btn";
            btn.textContent = ch;
            btn.onclick = () => {
                if (questionAnswered) return;

                pickedMissingLetter = ch;
                choicesEl.querySelectorAll(".letter-pick-btn").forEach((b) => b.classList.remove("selected"));
                btn.classList.add("selected");

                const missingSlot = slotsEl ? slotsEl.querySelector('[data-missing="1"]') : null;
                if (missingSlot) {
                    missingSlot.textContent = ch;
                }

                if (statusEl) {
                    statusEl.textContent = `Đã điền chữ "${ch}". Bấm "✓ Trả lời" để chấm điểm hoặc chọn lại chữ khác nhé!`;
                }

                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.style.background = "linear-gradient(135deg, #2589f5, #1d4ed8)";
                    submitBtn.style.color = "#ffffff";
                    submitBtn.style.cursor = "pointer";
                }
            };
            choicesEl.appendChild(btn);
        });
    }

    if (submitBtn) {
        submitBtn.onclick = () => {
            if (questionAnswered || !pickedMissingLetter) return;
            questionAnswered = true;

            submitBtn.disabled = true;
            submitBtn.style.background = "#cbd5e1";
            submitBtn.style.color = "#64748b";
            submitBtn.style.cursor = "default";

            choicesEl?.querySelectorAll(".letter-pick-btn").forEach((b) => {
                b.disabled = true;
                if (b.textContent === q.correctLetter) {
                    b.classList.add("selected");
                }
            });

            const isCorrect = pickedMissingLetter === q.correctLetter;
            playResultSound(isCorrect);

            const feedbackEl = document.getElementById("feedbackBanner");
            if (feedbackEl) feedbackEl.classList.add("show");

            if (isCorrect) {
                levelCorrectCount += 1;
                levelEarnedPoints += 10;
                addScorePoints(10);

                if (statusEl) {
                    statusEl.textContent = `Đã điền chữ "${pickedMissingLetter}" — Chính xác!`;
                }
                if (feedbackEl) {
                    feedbackEl.classList.remove("is-wrong");
                    feedbackEl.classList.add("is-correct");
                    feedbackEl.textContent = `✅ Chính xác! +10 điểm. ${q.explainVi || ""}`;
                }
            } else {
                if (statusEl) {
                    statusEl.textContent = `Đã điền chữ "${pickedMissingLetter}" (0 điểm trừ). Đáp án đúng là "${q.correctLetter}".`;
                }
                if (feedbackEl) {
                    feedbackEl.classList.remove("is-correct");
                    feedbackEl.classList.add("is-wrong");
                    feedbackEl.textContent = `❌ Chưa đúng (0 điểm trừ). Chữ còn thiếu đúng là "${q.correctLetter}". ${q.explainVi || ""}`;
                }
            }

            const totalQ = sessionQuestions.length || QUESTIONS_PER_LEVEL;
            const scoreNote = document.getElementById("levelScoreNote");
            if (scoreNote) {
                scoreNote.textContent = `Điểm level này: ${levelEarnedPoints} / ${totalQ * 10}`;
            }

            const nextBtn = document.getElementById("btnNextQuestion");
            if (nextBtn) {
                nextBtn.disabled = false;
                nextBtn.classList.add("ready");
                nextBtn.style.background = "linear-gradient(135deg, #2589f5, #1d4ed8)";
                nextBtn.style.color = "#ffffff";
                nextBtn.style.cursor = "pointer";
            }
        };
    }

    if (statusEl) {
        statusEl.textContent = "Hãy chọn chữ cái còn thiếu để tạo thành từ có nghĩa nhé!";
    }
}

function renderQuestion() {
    const levelObj = QUIZ_LEVELS[activeLevel];
    const q = getCurrentQuestion();
    const totalQ = sessionQuestions.length || QUESTIONS_PER_LEVEL;
    if (!levelObj || !q) return;

    questionAnswered = false;

    const counterEl = document.getElementById("questionCounter");
    if (counterEl) {
        counterEl.textContent =
            currentLanguage === "vi"
                ? `Câu ${currentQIndex + 1} / ${totalQ}`
                : `Question ${currentQIndex + 1} / ${totalQ}`;
    }

    const levelTagEl = document.getElementById("currentLevelLabel");
    if (levelTagEl) {
        levelTagEl.textContent = currentLanguage === "vi" ? levelObj.titleVi : levelObj.titleEn;
    }

    const visualEl = document.getElementById("questionVisual");
    if (visualEl) visualEl.textContent = q.visual || "🔊";

    const promptEl = document.getElementById("questionPrompt");
    if (promptEl) promptEl.textContent = currentLanguage === "vi" ? q.promptVi : q.promptEn;

    const scoreNoteEl = document.getElementById("levelScoreNote");
    if (scoreNoteEl) {
        scoreNoteEl.textContent = `Điểm level này: ${levelEarnedPoints} / ${totalQ * 10}`;
    }

    const feedbackEl = document.getElementById("feedbackBanner");
    if (feedbackEl) {
        feedbackEl.className = "feedback-banner";
        feedbackEl.textContent = "";
    }

    const nextBtn = document.getElementById("btnNextQuestion");
    if (nextBtn) {
        nextBtn.disabled = true;
        nextBtn.classList.remove("ready");
        nextBtn.style.background = "#cbd5e1";
        nextBtn.style.color = "#64748b";
        nextBtn.style.cursor = "not-allowed";
        nextBtn.textContent =
            currentQIndex + 1 === totalQ
                ? "Xem kết quả Level →"
                : "Câu tiếp theo →";
    }

    renderFillBlankUI(q);

    const optionsGrid = document.getElementById("optionsGrid");
    if (optionsGrid) {
        optionsGrid.innerHTML = "";
        if (!q.segments) {
            optionsGrid.style.display = "grid";
            const list = Array.isArray(q.options) && q.options.length > 0
                ? q.options
                : (q.answer ? [q.answer] : []);

            list.forEach((opt) => {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "option-btn";
                btn.textContent = opt;
                btn.addEventListener("click", () => handleSelectOption(opt, btn, q));
                optionsGrid.appendChild(btn);
            });
        } else {
            optionsGrid.style.display = "none";
        }
    }

    setTimeout(() => speakCurrentQuestion(), 250);
}

function handleSelectOption(selectedOpt, clickedBtn, q) {
    if (questionAnswered) return;
    questionAnswered = true;

    const allOptionBtns = document.querySelectorAll("#optionsGrid .option-btn");
    allOptionBtns.forEach((b) => {
        b.disabled = true;
        if (b.textContent === q.answer) {
            b.classList.add("correct");
        }
    });

    const isCorrect = selectedOpt === q.answer;
    playResultSound(isCorrect);

    const feedbackEl = document.getElementById("feedbackBanner");
    if (feedbackEl) feedbackEl.classList.add("show");

    if (isCorrect) {
        clickedBtn.classList.add("correct");
        levelCorrectCount += 1;
        levelEarnedPoints += 10;
        addScorePoints(10);

        if (feedbackEl) {
            feedbackEl.classList.remove("is-wrong");
            feedbackEl.classList.add("is-correct");
            feedbackEl.textContent = `✅ Chính xác! +10 điểm. ${q.explainVi || ""}`;
        }
    } else {
        clickedBtn.classList.add("wrong");
        if (feedbackEl) {
            feedbackEl.classList.remove("is-correct");
            feedbackEl.classList.add("is-wrong");
            feedbackEl.textContent = `❌ Chưa đúng (0 điểm trừ). Đáp án đúng là "${q.answer}". ${q.explainVi || ""}`;
        }
    }

    const totalQ = sessionQuestions.length || QUESTIONS_PER_LEVEL;
    const scoreNoteEl = document.getElementById("levelScoreNote");
    if (scoreNoteEl) {
        scoreNoteEl.textContent = `Điểm level này: ${levelEarnedPoints} / ${totalQ * 10}`;
    }

    const nextBtn = document.getElementById("btnNextQuestion");
    if (nextBtn) {
        nextBtn.disabled = false;
        nextBtn.classList.add("ready");
        nextBtn.style.background = "linear-gradient(135deg, #2589f5, #1d4ed8)";
        nextBtn.style.color = "#ffffff";
        nextBtn.style.cursor = "pointer";
    }
}

function handleNextStep() {
    if (!questionAnswered) return;

    const totalQ = sessionQuestions.length || QUESTIONS_PER_LEVEL;
    if (currentQIndex + 1 < totalQ) {
        currentQIndex += 1;
        renderQuestion();
    } else {
        showLevelSummary();
    }
}

function showLevelSummary() {
    const totalQ = sessionQuestions.length || QUESTIONS_PER_LEVEL;
    markLevelCompleted(activeLevel);
    unlockNextLevelIfNeeded(activeLevel);

    document.getElementById("quizStageCard").style.display = "none";
    document.getElementById("levelSummaryCard").style.display = "block";

    document.getElementById("summaryTitle").textContent = `Hoàn thành Level ${activeLevel}!`;
    document.getElementById("summaryDesc").textContent =
        activeLevel < 3
            ? `Tuyệt vời! Bé đã mở khóa Level ${activeLevel + 1}.`
            : "Chúc mừng bé đã hoàn thành cả 3 Level trắc nghiệm phát âm!";

    document.getElementById("summaryCorrect").textContent =
        `${levelCorrectCount} / ${totalQ}`;
    document.getElementById("summaryPoints").textContent = `+${levelEarnedPoints}đ`;
    document.getElementById("summaryTotalScore").textContent = `${getTotalScore()}đ`;

    const nextLevelBtn = document.getElementById("btnGoNextLevel");
    if (activeLevel < 3) {
        nextLevelBtn.style.display = "inline-block";
        nextLevelBtn.textContent = `Qua Level ${activeLevel + 1} →`;
    } else {
        nextLevelBtn.style.display = "none";
    }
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
        quizMainTitle: vi ? "📝 Trắc Nghiệm Phát Âm" : "📝 Pronunciation Quiz",
        quizMainSub: vi
            ? "Hoàn thành từng Level để mở khóa chặng tiếp theo. Mỗi câu đúng +10 điểm, sai không bị trừ điểm!"
            : "Finish each level to unlock the next. +10 points per correct answer, no penalty for wrong answers!"
    };

    Object.entries(map).forEach(([id, text]) => {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
    });

    if (document.getElementById("quizStageCard")?.style.display !== "none" && sessionQuestions.length > 0) {
        renderQuestion();
    }
};

document.addEventListener("DOMContentLoaded", () => {
    renderTotalScoreUI();
    renderLevelTabs();

    document.querySelectorAll(".level-tab").forEach((tab) => {
        tab.addEventListener("click", () => {
            const lv = Number(tab.dataset.level);
            startLevel(lv);
        });
    });

    document.getElementById("btnPlayQuestionAudio")?.addEventListener("click", speakCurrentQuestion);
    document.getElementById("btnNextQuestion")?.addEventListener("click", handleNextStep);
    document.getElementById("btnReplayLevel")?.addEventListener("click", () => startLevel(activeLevel));
    document.getElementById("btnGoNextLevel")?.addEventListener("click", () => {
        if (activeLevel < 3) startLevel(activeLevel + 1);
    });

    window.addEventListener("progressUpdated", renderTotalScoreUI);
    window.changeLanguage(currentLanguage);
    startLevel(1);
});

onAuthStateChanged(auth, (user) => {
    if (!user) {
        const guest = getGuestStorage();
        guest.removeItem("quizCompletedLevels");
        guest.removeItem("quizUnlockedLevel");
        guest.removeItem("quizHasPlayedBefore");
        guest.removeItem("gameTotalScore");
        activeLevel = 1;
        renderTotalScoreUI();
        renderLevelTabs();
        if (document.getElementById("quizStageCard")?.style.display !== "none") {
            startLevel(1);
        }
        return;
    }

    renderTotalScoreUI();
    renderLevelTabs();
});