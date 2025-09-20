// Import the functions you need from the SDKs you need
import { initializeApp } from 'firebase/app';
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  projectId: 'listassist-we4zv',
  appId: '1:70685134837:web:91b210cc4b9a51a5fa5abc',
  storageBucket: 'listassist-we4zv.firebasestorage.app',
  apiKey: 'AIzaSyCjGnn7JGij3Pl9QSGDSYYZKvClTkMBY7w',
  // Este es el dominio gratuito asociado a tu proyecto.
  // Para uno más corto, se necesita crear un nuevo proyecto con un ID más corto.
  authDomain: "listassist-we4zv.web.app",
  measurementId: '',
  messagingSenderId: '70685134837',
};

// Initialize Firebase
export const firebaseApp = initializeApp(firebaseConfig);
