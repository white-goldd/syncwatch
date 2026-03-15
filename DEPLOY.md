# 🎬 SyncWatch — Deploy Rehberi

## Yerel Test
```bash
npm install
node server.js
# http://localhost:3000
```

---

## 🚀 Railway ile Deploy (En Kolay — Ücretsiz)

1. https://railway.app → GitHub ile giriş yap
2. "New Project" → "Deploy from GitHub repo"
3. Bu klasörü GitHub'a yükle ve seç
4. Railway otomatik deploy eder — canlı link verir!
5. Linki arkadaşına gönder, iOS'ta açar, hazır!

```bash
# GitHub'a yüklemek için:
git init
git add .
git commit -m "SyncWatch deploy"
git remote add origin https://github.com/KULLANICI/syncwatch.git
git push -u origin main
```

---

## 🌐 Render ile Deploy (Ücretsiz)

1. https://render.com → kayıt ol
2. "New Web Service" → GitHub repo bağla
3. Build Command: `npm install`
4. Start Command: `node server.js`
5. Deploy! Link gelir → arkadaşına gönder

---

## ⚡ Heroku ile Deploy

```bash
npm install -g heroku
heroku login
heroku create syncwatch-benim
git push heroku main
heroku open
```

---

## 📱 iOS'ta Ana Ekrana Ekle (PWA)

1. Safari'de sitenin linkini aç
2. Paylaş butonu → "Ana Ekrana Ekle"
3. Uygulama gibi açılır! Tam ekran, durum çubuğu temiz

---

## 🏗 Proje Yapısı

```
syncwatch/
├── server.js          ← Node.js + Socket.io backend
├── public/
│   └── index.html     ← Tek dosya frontend (iOS uyumlu PWA)
├── package.json
└── README.md
```

## 🔌 Socket Olayları

| Olay | Yön | Açıklama |
|------|-----|----------|
| `create_room` | C→S | Oda oluştur |
| `join_room` | C→S | Odaya katıl |
| `video_state` | ↔ | Play/Pause sync |
| `seek` | ↔ | Video konumu |
| `chat` | ↔ | Mesaj |
| `reaction` | ↔ | Emoji |
| `typing` | ↔ | Yazıyor bildirimi |
| `ping_sw` | ↔ | Gecikme ölçümü |
