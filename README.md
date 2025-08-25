## Dhaba Full‑Stack with Firebase

Steps to run:

1) Create a Firebase project, enable Authentication (Email/Password), Firestore, Realtime Database, and Storage.

2) Copy your config and set in `firebase-init.js` (or inject via `window.FIREBASE_CONFIG`).

3) Initialize Firebase CLI in this folder:
```
firebase login
firebase use YOUR_PROJECT_ID
```

4) Deploy security rules:
```
firebase deploy --only firestore:rules,database
```

5) Functions: set Razorpay keys and deploy:
```
cd functions
npm i
firebase functions:config:set razorpay.key_id="YOUR_KEY" razorpay.key_secret="YOUR_SECRET"
cd ..
firebase deploy --only functions
```

6) Hosting (optional):
```
firebase deploy --only hosting
```

Admin role: set `role: 'admin'` on a user doc `users/{uid}` to access `admin.html`.


