// firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// AQUI ESTÁ O SEGREDO: APAGUE ESTE BLOCO ABAIXO E COLE O SEU PRÓPRIO firebaseConfig DO GOOGLE!
const firebaseConfig = {
  apiKey: "AIzaSyBV6UiMXY5EE8cArast3lZ8rwZ3tZyPy6M",
  authDomain: "lapcit-site.firebaseapp.com",
  projectId: "lapcit-site",
  storageBucket: "lapcit-site.firebasestorage.app",
  messagingSenderId: "656737620014",
  appId: "1:656737620014:web:391e112b8ca33a62034fbf"
};

// Estas linhas ativam a ligação
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };