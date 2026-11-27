import { auth } from "./firebase.js";

import {
    signInWithEmailAndPassword,
    sendPasswordResetEmail
} 

from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";

const form = document.getElementById("loginForm");

form.addEventListener("submit", loginUser);

async function loginUser(e){

    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    try{

        await signInWithEmailAndPassword(
            auth,
            email,
            password
        );

        window.location.href = "index.html";

    }

    catch(error){

        switch(error.code){

            case "auth/invalid-email":
                alert("Email không hợp lệ!");
                break;

            case "auth/user-not-found":
                alert("Không tìm thấy tài khoản!");
                break;

            case "auth/wrong-password":
            case "auth/invalid-credential":
                alert("Sai mật khẩu!");
                break;

            default:
                alert(error.message);

        }

    }

}
// ==================================================
// QUÊN MẬT KHẨU (GỬI EMAIL ĐẶT LẠI MẬT KHẨU)
// ==================================================

const forgotPasswordLink = document.getElementById("forgotPasswordLink");
const resetNotice = document.getElementById("resetNotice");

function showResetNotice(message, isSuccess) {
    if (!resetNotice) {
        alert(message);
        return;
    }
    resetNotice.style.display = "block";
    resetNotice.textContent = message;
    resetNotice.style.background = isSuccess ? "#dcfce7" : "#fee2e2";
    resetNotice.style.color = isSuccess ? "#166534" : "#991b1b";
}

if (forgotPasswordLink) {
    forgotPasswordLink.addEventListener("click", async (e) => {
        e.preventDefault();

        const emailInput = document.getElementById("email");
        let targetEmail = emailInput ? emailInput.value.trim() : "";

        // Nếu người dùng chưa gõ email ở ô trên thì hiện khung hỏi
        if (!targetEmail) {
            const prompted = prompt("Nhập địa chỉ Email bạn đã dùng để đăng ký tài khoản:");
            if (!prompted) return;
            targetEmail = prompted.trim();
            if (emailInput) emailInput.value = targetEmail;
        }

        try {
            await sendPasswordResetEmail(auth, targetEmail);
            showResetNotice(
                "✅ Đã gửi liên kết đặt lại mật khẩu tới " + targetEmail + ". Hãy kiểm tra hộp thư đến (hoặc mục Thư rác/Spam) để tạo mật khẩu mới nhé!",
                true
            );
        } catch (error) {
            if (error.code === "auth/user-not-found") {
                showResetNotice("❌ Email này chưa được đăng ký tài khoản trên hệ thống.", false);
            } else if (error.code === "auth/invalid-email") {
                showResetNotice("❌ Địa chỉ Email không đúng định dạng.", false);
            } else if (error.code === "auth/too-many-requests") {
                showResetNotice("⚠️ Bạn đã gửi yêu cầu quá nhiều lần. Vui lòng thử lại sau ít phút.", false);
            } else {
                showResetNotice("❌ Không thể gửi email đặt lại mật khẩu: " + error.message, false);
            }
        }
    });
}