const express = require("express");
const cron = require("node-cron");
const { initializeApp, cert } = require("firebase-admin/app");
const { getMessaging } = require("firebase-admin/messaging");
const { getFirestore } = require("firebase-admin/firestore");

// Initialisation Firebase
initializeApp({
  credential: cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
  })
});

const db = getFirestore();
const app = express();

async function sendNotif() {
  try {
    const doc = await db.collection('users').doc('julie').get();
    if (!doc.exists || !doc.data().token) {
      console.log('❌ Pas de token trouvé dans Firestore');
      return;
    }

    const token = doc.data().token;
    const message = {
      notification: {
        title: "Mon cœur 💊",
        body: "C'est l'heure de ta pilule, ma reine ❤️"
      },
      token
    };

    const res = await getMessaging().send(message);
    console.log('✅ Notif envoyée :', res);
  } catch (err) {
    console.error('❌ Erreur :', err);
  }
}

// 21h heure française
cron.schedule("0 21 * * *", () => {
  console.log("⏰ Cron 21h déclenché");
  sendNotif();
}, { timezone: "Europe/Paris" });

app.get("/", (req, res) => res.send("✅ Serveur actif"));
app.get("/test", (req, res) => { sendNotif(); res.send("✅ Notif test envoyée !"); });

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Serveur démarré sur le port ${PORT}`));
