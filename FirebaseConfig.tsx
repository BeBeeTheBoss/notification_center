import AsyncStorage from "@react-native-async-storage/async-storage";
import { getApp, getApps, initializeApp } from "firebase/app";
import {
  getAuth,
  getReactNativePersistence,
  initializeAuth
} from "firebase/auth";
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAEByp0ReqiHyhtR4hYQah2QqmTShHJyZ0",
  authDomain: "notification-center-400c7.firebaseapp.com",
  projectId: "notification-center-400c7",
  storageBucket: "notification-center-400c7.appspot.com",
  messagingSenderId: "674056251059",
  appId: "1:674056251059:web:7f29c178bbfe1e649032c6",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

let auth: any;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
  console.log(auth);
} catch (e) {
  auth = getAuth(app);

  console.log(auth);
}

export { auth, db };

