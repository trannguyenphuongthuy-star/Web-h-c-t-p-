//=========================================
// IMPORT FIREBASE
//=========================================

import { auth, db } from "./firebase.js";

import {
    createUserWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";

import {
    doc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";


//=========================================
// FORM
//=========================================

const form = document.getElementById("registerForm");
console.log(form);

form.addEventListener("submit", registerUser);
//=========================================
// REGISTER USER
//=========================================

async function registerUser(e){
    console.log("Đã bấm nút đăng ký");
    

    e.preventDefault();

    const name = document.getElementById("name").value.trim();

    const email = document.getElementById("email").value.trim();

    const password = document.getElementById("password").value;

    const confirmPassword = document.getElementById("confirmPassword").value;

    if(name === ""){

        alert("Vui lòng nhập họ tên!");

        return;

    }

    if(password !== confirmPassword){

        alert("Mật khẩu xác nhận không khớp!");

        return;

    }

    if(password.length < 6){

        alert("Mật khẩu phải có ít nhất 6 ký tự!");

        return;

    }

    try{

        const userCredential =
            await createUserWithEmailAndPassword(
                auth,
                email,
                password
            );

        const user = userCredential.user;
                //=========================================
        // SAVE USER TO FIRESTORE
        //=========================================

        await setDoc(doc(db, "users", user.uid), {

            name: name,

            email: email,

            progress: 0,

            streak: 0,

            completedLessons: [],

            lastStudy: "",

            createdAt: serverTimestamp(),

            updatedAt: serverTimestamp()

        });

        alert("Đăng ký thành công!");

        window.location.href = "index.html";

    }
        catch(error){

        console.log(error);

        switch(error.code){

            case "auth/email-already-in-use":

                alert("Email này đã được sử dụng!");

                break;

            case "auth/invalid-email":

                alert("Email không hợp lệ!");

                break;

            case "auth/weak-password":

                alert("Mật khẩu quá yếu!");

                break;

            case "auth/network-request-failed":

                alert("Không có kết nối Internet!");

                break;

            default:

                alert("Đăng ký thất bại!\n\n" + error.message);

                break;

        }

    }

}