import { initializeApp } from "firebase/app";
import { getFirestore, enableMultiTabIndexedDbPersistence } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  projectId: "valid-reducer-jds98",
  appId: "1:592870624557:web:8cf195e24e012dc0ea57a4",
  apiKey: "AIzaSyB5PuxzwPw2MCa3kSgklao16H4C2tW1v5M",
  authDomain: "valid-reducer-jds98.firebaseapp.com",
  storageBucket: "valid-reducer-jds98.firebasestorage.app",
  messagingSenderId: "592870624557",
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, "ai-studio-internticketings-706e1806-be96-4c7d-af43-4e9ef5282daa");

enableMultiTabIndexedDbPersistence(db).catch((err) => {
  if (err.code === 'failed-precondition') {
    console.warn('Multiple tabs open, offline persistence can only be enabled in one tab at a time.');
  } else if (err.code === 'unimplemented') {
    console.warn('The current browser does not support all of the features required to enable offline persistence.');
  }
});

export const auth = getAuth(app);
