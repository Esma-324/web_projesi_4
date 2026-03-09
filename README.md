# 📝 Görev Yöneticisi (Task Manager)

Gelişmiş, modern ve kullanıcı dostu bir Görev Yönetimi (To-Do) uygulaması. React.js, Node.js ve MongoDB kullanılarak geliştirilmiştir.

![Görev Yöneticisi](https://raw.githubusercontent.com/yusufkrtlu/task-manager/main/client/public/preview.png)

## 🌟 Özellikler

*   **🔒 Kullanıcı Yetkilendirme (Auth)**: JWT tabanlı güvenli kayıt olma ve giriş yapma sistemi.
*   **📊 İstatistik Paneli**: Toplam, tamamlanan ve bekleyen görevlerinizi tek bir modern dashboard üzerinden takip edin.
*   **✅ Tam CRUD İşlemleri**: Görev ekleme, listeleme, güncelleme (tamamlandı/bekliyor işaretleme) ve silme.
*   **🔍 Dinamik Arama & Filtreleme**: Tüm görevleriniz arasında başlık veya açıklamaya göre anında arama yapın.
*   **📅 Takvim Görünümü**: Görevlerinizi takvim üzerinde noktalar halinde görün.
*   **📈 Zaman Yönetimi (Verimlilik)**: Son 7 günlük performansınızı ve tamamlanma oranınızı bar ve pasta (donut) grafiklerle analiz edin.
*   **🔔 Bildirim Sistemi**: İşlem yaptığınızda anında sağ altta beliren ve üst menüdeki zile biriken bildirimler.
*   **⚙️ Profil ve Ayarlar**: Kullanıcı adınızı/epostanızı güncelleyin; tema ve bildirim tercihlerini (UI olarak) ayarlayın.
*   **🎨 Modern Tasarım**: TailwindCSS'den tamamen bağımsız, pure (saf) CSS ile yazılmış özgün, "Glassmorphism" ve "Light Dashboard" estetiği harmonisi.

## 🛠 Kullanılan Teknolojiler

### 💻 Frontend (İstemci)
*   **React (Vite)** - Hızlı ve modern UI kütüphanesi
*   **Axios** - HTTP İstekleri için
*   **Flaticon Uicons** - Temiz ve tutarlı ikon seti
*   **Saf CSS** - Bağımsız ve özelleştirilebilir stil dosyası (`index.css` tek dosya mimarisi)

### ⚙️ Backend (Sunucu)
*   **Node.js & Express.js** - Hızlı ve esnek backend iskeleti
*   **MongoDB & Mongoose** - Esnek NoSQL veritabanı yönetimi
*   **JSON Web Token (JWT)** - Güvenli oturum yönetimi
*   **Bcrypt.js** - Şifreleme algoritmaları

---

## 🚀 Kurulum ve Çalıştırma

Bu projeyi kendi bilgisayarınızda çalıştırmak için aşağıdaki adımları takip edin:

### 1. Projeyi Klonlayın
```bash
git clone https://github.com/KULLANICI_ADINIZ/gorev-yoneticisi.git
cd gorev-yoneticisi
```

### 2. Backend (Sunucu) Kurulumu
```bash
cd server

# Gerekli paketleri yükleyin
npm install

# .env dosyası oluşturun (Aşağıdaki ayarlarla)
echo "PORT=5000" > .env
echo "MONGO_URI=mongodb://localhost:27017/taskmanager" >> .env
echo "JWT_SECRET=gizliAnahtariniz123" >> .env

# Sunucuyu başlatın
npm run dev
```

### 3. Frontend (İstemci) Kurulumu
Yeni bir terminal açın ve uygulamanın ana dizininden devam edin:
```bash
cd client

# Gerekli paketleri yükleyin
npm install

# İstemciyi başlatın
npm run dev
```

### 4. Tarayıcıda Açın
Tarayıcınızı açın ve aşağıdaki adrese gidin:
**`http://localhost:5173`**

---

## 📁 Proje Yapısı

```
📂 web_proje_4
├── 📂 client (React Frontend)
│   ├── 📂 src
│   │   ├── 📂 api         # Backend istekleri (Axios interceptor)
│   │   ├── 📂 components  # Modüler React bileşenleri
│   │   ├── App.jsx        # Ana sayfa ve routing mantığı
│   │   └── index.css      # Tüm uygulamanın Master CSS'i
│   └── index.html
└── 📂 server (Node.js Backend)
    ├── 📂 config          # Veritabanı bağlantı ayarları
    ├── 📂 controllers     # İş mantığı (User, Task)
    ├── 📂 middleware      # JWT Auth kontrolleri
    ├── 📂 models          # Mongoose Şemaları
    ├── 📂 routes          # Express Route'ları
    └── server.js          # Backend başlangıç noktası
```

---

## 🤝 Katkıda Bulunma

1. Bu projeyi Fork'layın
2. Yeni bir branch oluşturun (`git checkout -b ozellik/YeniOzellik`)
3. Değişikliklerinizi commit'leyin (`git commit -m 'Harika bir özellik eklendi'`)
4. Branch'inize push'layın (`git push origin ozellik/YeniOzellik`)
5. Bir Pull Request oluşturun

## 📄 Lisans
Bu proje açık kaynaktır ve **MIT Lisansı** altında dağıtılmaktadır.
