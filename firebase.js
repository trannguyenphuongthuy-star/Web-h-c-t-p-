//=========================================
// FIREBASE CONFIG
//=========================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

const firebaseConfig = {

    apiKey: "AIzaSyBDqmVRg0Qh7n3poeTzvZN1a4B3kzRwTGE",

    authDomain: "math-learning-fdaf7.firebaseapp.com",

    projectId: "math-learning-fdaf7",

    storageBucket: "math-learning-fdaf7.firebasestorage.app",

    messagingSenderId: "207210048213",

    appId: "1:207210048213:web:18f32e7d6a038774c5905c",

    measurementId: "G-CCHETS00NS"

};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);

const db = getFirestore(app);

export { auth, db };