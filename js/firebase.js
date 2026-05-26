const firebaseConfig = {
  apiKey: "AIzaSyBbs2BxDLXNriDkC-CYjMAjFV9sFUVQoOc",
  authDomain: "skillnet-c88f4.firebaseapp.com",
  projectId: "skillnet-c88f4",
  storageBucket: "skillnet-c88f4.firebasestorage.app",
  messagingSenderId: "478145017220",
  appId: "1:478145017220:web:2bce584164ea163da959d1"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
