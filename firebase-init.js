(function () {
  var firebaseConfig = window.FIREBASE_CONFIG || {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_AUTH_DOMAIN",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_STORAGE_BUCKET",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID",
    databaseURL: "YOUR_DATABASE_URL"
  };

  if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
  }

  var db = firebase.firestore();
  var auth = firebase.auth();
  var rtdb = firebase.database();
  var storage = firebase.storage();
  var functions = firebase.functions();

  try {
    db.settings({ ignoreUndefinedProperties: true });
  } catch (e) {}

  window.db = db;
  window.auth = auth;
  window.rtdb = rtdb;
  window.storage = storage;
  window.functions = functions;
})();


