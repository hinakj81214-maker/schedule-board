/* ============================================================
   ピースフルボード 通知受け取り用サービスワーカー
   （firebase-messaging-sw.js）

   ボードを開いていないときに Firebase Cloud Messaging の通知を
   受け取り、端末に表示するための小さなファイル。
   ボード本体（index.html）側で登録される。

   置き場所はボードと同階層（firebase-messaging-sw.js）が本命で、
   この assets/ 配下のものは同梱用の同一内容。どちらに置いても
   通知タップでボードを開けるよう、自分の置き場所から
   ボードの場所を割り出している。
   ============================================================ */
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyCXuqQVnKYUFG8wr5p5B5Gq7obO9C_xhHc",
  authDomain: "schedule-152a0.firebaseapp.com",
  projectId: "schedule-152a0",
  storageBucket: "schedule-152a0.firebasestorage.app",
  messagingSenderId: "763769642435",
  appId: "1:763769642435:web:e528500250a659c545f176"
});

const messaging = firebase.messaging();

function boardUrl() {
  // assets/ 配下に置かれている場合は1つ上がボードの場所、
  // ボードと同階層に置かれている場合はその場所がボードの場所
  const inAssets = /\/assets\/firebase-messaging-sw\.js$/.test(self.location.pathname);
  return new URL(inAssets ? "../" : "./", self.location.href).href;
}

messaging.onBackgroundMessage(function (payload) {
  const notification = (payload && payload.notification) || {};
  const data = (payload && payload.data) || {};
  const title = notification.title || data.title || "ピースフルボード";
  const body = notification.body || data.body || "";
  const url = data.url || (payload && payload.fcmOptions && payload.fcmOptions.link) || boardUrl();
  self.registration.showNotification(title, {
    body: body,
    tag: data.tag || "peaceful-board",
    data: { url: url }
  });
});

self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || boardUrl();
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (windowClients) {
      for (let i = 0; i < windowClients.length; i++) {
        const client = windowClients[i];
        if (client.url.indexOf(boardUrl()) === 0 && "focus" in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(target);
      return null;
    })
  );
});

self.addEventListener("install", function () {
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(clients.claim());
});
