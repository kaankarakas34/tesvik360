# Teşvik360 - Teşvik Danışmanlığı Platformu

## Proje Açıklaması
Teşvik360, şirketlerin teşvik başvurularını kolaylaştıran ve uzman danışmanlarla buluşturan modern bir platformdur.

## Teknoloji Stack
- **Backend**: Node.js + Express.js + TypeScript + Prisma ORM
- **Database**: PostgreSQL
- **Web Frontend**: React.js + TypeScript + Tailwind CSS
- **Mobile App**: React Native + TypeScript
- **Authentication**: JWT + bcrypt
- **Real-time Chat**: Socket.io
- **Payment**: Stripe/PayTR
- **File Storage**: AWS S3
- **Email**: Nodemailer

## Proje Yapısı
```
tesvik360/
├── backend/          # Node.js API Backend
├── frontend/         # React Web Uygulaması
├── mobile/           # React Native Mobile App
├── docker/           # Docker konfigürasyonları
├── docs/             # Dokümantasyon
└── shared/           # Ortak tipler ve utilities
```

## Kurulum
1. Repository'yi klonlayın
2. Docker ile veritabanını başlatın: `docker-compose up -d`
3. Backend bağımlılıklarını yükleyin: `cd backend && npm install`
4. Frontend bağımlılıklarını yükleyin: `cd frontend && npm install`
5. Mobile bağımlılıklarını yükleyin: `cd mobile && npm install`

## Geliştirme
- Backend: `cd backend && npm run dev`
- Frontend: `cd frontend && npm start`
- Mobile: `cd mobile && npm start`

## Özellikler
- 🏢 Şirket Paneli (Teşvik Checkup, Başvuru Sistemi)
- 👨‍💼 Danışman Paneli (Başvuru Yönetimi, Q&A)
- 🔐 Admin Paneli (Kullanıcı Yönetimi, Onaylar)
- 💬 Real-time Chat Sistemi
- 💳 Kredi Sistemi ve Ödeme Entegrasyonu
- 📱 iOS ve Android Uyumlu Mobile App
- 🎨 Modern Kırmızı Temalı UI/UX Tasarım

## Lisans
MIT License