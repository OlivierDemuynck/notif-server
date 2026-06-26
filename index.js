const express = require("express");
const cron = require("node-cron");
const { initializeApp, cert } = require("firebase-admin/app");
const { getMessaging } = require("firebase-admin/messaging");

initializeApp({
  credential: cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
  })
});

const app = express();

async function sendNotif() {
  try {
    const token = process.env.FCM_TOKEN;
    if (!token) { console.log('❌ Pas de FCM_TOKEN'); return; }

    const res = await getMessaging().send({
      notification: {
        title: "C'est l'heure !",
        body: "Pense à ta pilule mon cœur, je t'aime ❤️"
      },
      token
    });
    console.log('✅ Notif envoyée :', res);
  } catch (err) {
    console.error('❌ Erreur :', err.message);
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
