import { auth } from "./firebase.js";

import {

onAuthStateChanged,

signOut

}

from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";

import {

doc,

getDoc

}

from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

import { db } from "./firebase.js";


const accountArea=document.getElementById("accountArea");


onAuthStateChanged(auth,async(user)=>{

    if(user){

        const snap=await getDoc(doc(db,"users",user.uid));

        let name="";

        if(snap.exists()){

            name=snap.data().name;

        }

        accountArea.innerHTML=`

        <span class="user-name">

            👋 ${name}

        </span>

        <button class="logout-btn">

            Đăng xuất

        </button>

        `;

        document.querySelector(".logout-btn").onclick=async()=>{

            await signOut(auth);

        };

    }

});