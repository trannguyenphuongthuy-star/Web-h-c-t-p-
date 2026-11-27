//=========================================
// IMPORT FIREBASE
//=========================================
import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";

import {
    doc,
    getDoc,
    updateDoc,
    increment,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

//=========================================
// LANGUAGE
//=========================================

let language = localStorage.getItem("language") || "vi";

window.changeLanguage = changeLanguage;

document.addEventListener("DOMContentLoaded", () => {

    changeLanguage(language);

});


//=========================================
// CHANGE LANGUAGE
//=========================================

function changeLanguage(lang){

    language = lang;

    localStorage.setItem("language", lang);

    const text = {

        vi:{
            logo:"Học Tập",
            title:"Chào Mừng Đến Với<br>Hành Trình Học Tập<br>Của Bạn",
            description:"Một nền tảng học tập giúp bạn phát triển kỹ năng mỗi ngày.",
            explore:"Khám Phá Ngay",
            journey:"Hành Trình Học Tập",
            home:"Trang Chủ",
            learning:"Trung Tâm Học Tập",
            sign:"Phòng luyện phát âm",
            games:"Trò Chơi",
            progress:"Tiến Độ",
            resources:"Tài Nguyên",
            login:"Đăng nhập",
            register:"Đăng ký",
            card1:"Học Tập",
            card2:"Chơi",
            card3:"Tiến Độ",
            card4:"Phần Thưởng",
            lesson:"Bài Học",
            student:"Người Học",
            game:"Trò Chơi",
            logout:"Đăng xuất",
        },

        en:{
            logo:"Learning",
            title:"Welcome To<br>Your Learning Journey",
            description:"A learning platform to improve your skills every day.",
            explore:"Explore Now",
            journey:"Learning Journey",
            home:"Home",
            learning:"Learning Center",
            sign:"Pronunciation Practice",
            games:"Games",
            progress:"Progress",
            resources:"Resources",
            login:"Login",
            register:"Sign Up",
            card1:"Learning",
            card2:"Games",
            card3:"Progress",
            card4:"Rewards",
            lesson:"Lessons",
            student:"Learners",
            game:"Games",
            logout:"Logout",
        }

    };

    const t = text[lang];

    function set(id,value){

        const e=document.getElementById(id);

        if(e){

            e.innerHTML=value;

        }

    }

    set("logoText",t.logo);
    set("title",t.title);
    set("description",t.description);

    set("exploreBtn",t.explore);
    set("journeyBtn",t.journey);

    set("menu-home",t.home);
    set("menu-learning",t.learning);
    set("menu-sign",t.sign);
    set("menu-games",t.games);
    set("menu-progress",t.progress);
    set("menu-resource",t.resources);

    set("card1",t.card1);
    set("card2",t.card2);
    set("card3",t.card3);
    set("card4",t.card4);

    set("lessonText",t.lesson);
    set("studentText",t.student);
    set("gameText",t.game);

    set("loginBtn",t.login);
    set("registerBtn",t.register);
// Nếu đang đăng nhập thì đổi chữ nút Logout
const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.textContent = lang === "vi" ? "Đăng xuất" : "Logout";
}
}
window.changeLanguage = changeLanguage;
//=========================================
// ACCOUNT
//=========================================

const accountArea = document.getElementById("accountArea");

onAuthStateChanged(auth, async(user)=>{

    if(!accountArea) return;

    if(user){

        try{

            const snap = await getDoc(doc(db,"users",user.uid));

            let name = "User";

            if(snap.exists()){

                name = snap.data().name;

            }

            const logoutText =
                language==="vi"
                ? "Đăng xuất"
                : "Logout";

            accountArea.innerHTML = `

                <div class="account-box">

                    <div class="user-avatar">

                        👤

                    </div>

                    <span class="user-name">

                        ${name}

                    </span>

                    <button
                        class="logout-btn"
                        id="logoutBtn">

                        ${logoutText}

                    </button>

                </div>

            `;

            document
            .getElementById("logoutBtn")
            .addEventListener("click",logoutUser);

        }

        catch(error){

            console.log(error);

        }

    }

    else{

        showLoginButtons();

    }

});


//=========================================
// LOGIN BUTTONS
//=========================================

function showLoginButtons(){

    if(!accountArea) return;

    accountArea.innerHTML = `

        <a
            href="login.html"
            class="login-btn"
            id="loginBtn">

            ${language==="vi"
                ? "Đăng nhập"
                : "Login"}

        </a>

        <a
            href="register.html"
            class="register-btn"
            id="registerBtn">

            ${language==="vi"
                ? "Đăng ký"
                : "Sign Up"}

        </a>

    `;

}


//=========================================
// LOGOUT
//=========================================
async function logoutUser(){

    try{

        await signOut(auth);

        showLoginButtons();

    }

    catch(error){

        console.log(error);

    }

}




//=========================================
// UPDATE STREAK
//=========================================

async function updateStreak(){

    const user = auth.currentUser;

    if(!user) return;

    const ref = doc(db,"users",user.uid);

    const snap = await getDoc(ref);

    if(!snap.exists()) return;

    const data = snap.data();

    const today = new Date().toDateString();

    const lastStudy = data.lastStudy || "";

    if(lastStudy !== today){

        await updateDoc(ref,{

            streak: increment(1),

            lastStudy: today,

            updatedAt: serverTimestamp()

        });

    }

}


//=========================================
// COMPLETE LESSON
//=========================================

window.completeLesson = async function(lessonId){

    const user = auth.currentUser;

    if(!user){

        alert(language==="vi"
            ? "Vui lòng đăng nhập!"
            : "Please login!");

        return;
    }

    const ref = doc(db,"users",user.uid);

    const snap = await getDoc(ref);

    let completed = [];

    if(snap.exists()){

        completed = snap.data().completedLessons || [];

    }

    if(!completed.includes(lessonId)){

        completed.push(lessonId);

    }

    const progress = Math.round(
        completed.length / 18 * 100
    );

    await updateDoc(ref,{

        completedLessons: completed,

        progress: progress,

        updatedAt: serverTimestamp()

    });

    updateProgressUI(progress);

    updateStreak();

};


//=========================================
// LOAD PROGRESS
//=========================================

async function loadProgress(){

    const user = auth.currentUser;

    if(!user) return;

    const snap = await getDoc(doc(db,"users",user.uid));

    if(!snap.exists()) return;

    const data = snap.data();

    updateProgressUI(data.progress || 0);

    const streakElement = document.getElementById("streakNumber");

    if(streakElement){

        streakElement.innerHTML = data.streak || 0;

    }

}


//=========================================
// UPDATE UI
//=========================================

function updateProgressUI(percent){

    const bar = document.getElementById("progressBar");

    const text = document.getElementById("progressText");

    if(bar){

        bar.style.width = percent + "%";

    }

    if(text){

        text.innerHTML = percent + "%";

    }

}


//=========================================
// WHEN LOGIN
//=========================================

onAuthStateChanged(auth,(user)=>{

    if(user){

        loadProgress();

    }

});
//=========================================
// TOAST MESSAGE
//=========================================

window.showToast = function(message){

    let toast = document.createElement("div");

    toast.className = "toast";

    toast.innerHTML = message;

    document.body.appendChild(toast);

    setTimeout(()=>{

        toast.classList.add("show");

    },100);

    setTimeout(()=>{

        toast.classList.remove("show");

        setTimeout(()=>{

            toast.remove();

        },400);

    },2500);

};


//=========================================
// SEARCH LESSON
//=========================================

window.searchLesson = function(){

    const input = document
        .getElementById("searchInput")
        .value
        .toLowerCase();

    const cards = document.querySelectorAll(".lesson-card");

    cards.forEach(card=>{

        const title = card
            .querySelector("h3")
            .innerText
            .toLowerCase();

        if(title.includes(input)){

            card.style.display="flex";

        }

        else{

            card.style.display="none";

        }

    });

};


//=========================================
// DARK MODE
//=========================================

window.toggleDarkMode=function(){

    document.body.classList.toggle("dark-mode");

    const mode=document.body.classList.contains("dark-mode");

    localStorage.setItem("darkMode",mode);

};

document.addEventListener("DOMContentLoaded",()=>{

    if(localStorage.getItem("darkMode")=="true"){

        document.body.classList.add("dark-mode");

    }

});


//=========================================
// LOADING
//=========================================

window.addEventListener("load",()=>{

    const loading=document.getElementById("loading");

    if(loading){

        loading.style.opacity="0";

        setTimeout(()=>{

            loading.remove();

        },500);

    }

});


//=========================================
// GO TO TOP
//=========================================

window.onscroll=function(){

    const btn=document.getElementById("topBtn");

    if(!btn) return;

    if(document.documentElement.scrollTop>300){

        btn.style.display="flex";

    }

    else{

        btn.style.display="none";

    }

};

window.goTop=function(){

    window.scrollTo({

        top:0,

        behavior:"smooth"

    });

};


//=========================================
// PAGE READY
//=========================================

console.log("Math Learning Loaded Successfully");
document.addEventListener("DOMContentLoaded", function () {

    // Lấy tên file hiện tại
    let currentPage = window.location.pathname.split("/").pop();

    // Nếu mở localhost/ mà không ghi index.html
    if (currentPage === "") {
        currentPage = "index.html";
    }

    // Lấy tất cả menu
    const menuLinks = document.querySelectorAll(".nav-links a");

    menuLinks.forEach(link => {

        // Xóa active cũ
        link.classList.remove("active");

        // Nếu href trùng trang hiện tại
        if (link.getAttribute("href") === currentPage) {
            link.classList.add("active");
        }

    });

});