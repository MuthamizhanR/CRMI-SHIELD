import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc, deleteDoc } from "firebase/firestore";
// Need auth to test rules? We can't really do client auth easily in node without a service account (which bypasses rules).
