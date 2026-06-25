const express = require("express");
const cron = require("node-cron");
const admin = require("firebase-admin");

// Initialisation Firebase depuis les variables d'environnement Render
admin.initializeApp({
  credential: admin.credential.cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
  })
});

const db = admin.firestore();
const app = express();

async function sendNotif() {
  try {
    // Lit le token de Julie depuis Firestore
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

    const res = await admin.messaging().send(message);
    console.log('✅ Notif envoyée :', res);
  } catch (err) {
    console.error('❌ Erreur envoi notif :', err);
  }
}

// ⏰ 21h heure française = 19h UTC
cron.schedule("0 19 * * *", () => {
  console.log("⏰ Cron 21h déclenché");
  sendNotif();
}, { timezone: "Europe/Paris" });

// Route santé
app.get("/", (req, res) => {
  res.send("✅ Serveur actif — rappel Julie en place");
});

// Route test manuel (pour vérifier que ça marche)
app.get("/test", (req, res) => {
  sendNotif();
  res.send("✅ Notif test envoyée !");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Serveur démarré sur le port ${PORT}`));
