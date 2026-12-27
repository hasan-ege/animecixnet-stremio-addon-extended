# 🎬 AnimeciX Stremio Eklentisi (Stremio Addon)

<p align="center">
  <img src="static/images/animecix.png" alt="AnimeciX Logo" width="120" />
</p>

<p align="center">
  <strong>AnimeciX üzerindeki binlerce anime dizi ve filmini Türkçe altyazılı olarak Stremio'ya getiren resmi olmayan eklenti.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Versiyon-1.4.2-8A5AAB.svg" alt="Versiyon" />
  <img src="https://img.shields.io/badge/Node.js-20+-green.svg" alt="Node" />
  <img src="https://img.shields.io/badge/Docker-Destekli-blue.svg" alt="Docker" />
  <img src="https://img.shields.io/badge/Stremio-v4%20%2F%20v5-purple.svg" alt="Stremio" />
</p>

---

## ✨ Özellikler

- 🌐 **Evrensel Kitsu & IMDb (Cinemeta) Akış Desteği**:
  - Stremio'da Kitsu, Cinemeta, Cyberflix veya Anime Kitsu üzerinden açılan herhangi bir animenin detay sayfasında AnimeciX Türkçe altyazılı yayın kaynakları otomatik olarak listelenir.
  - `kitsu:` ve `tt` (IMDb) kimlikleri arka planda akıllı eşleme ile AnimeciX veritabanına bağlanır.
- 📅 **Canlı Yayın Takvimi (Stremio Kategori Takvimi)**:
  - Türkiye saatine (`Europe/Istanbul`) göre çalışan haftalık anime yayın takvimi.
  - Stremio arayüzünden doğrudan kategori olarak seçilebilir: **Bugün**, **Pazartesi**, **Salı**, **Çarşamba**, **Perşembe**, **Cuma**, **Cumartesi**, **Pazar** ve **Tüm Hafta**.
  - 5 dakikalık akıllı önbellek ile gün geçişlerinde ve yeni bölüm yayınlandığında otomatik güncellenir.
- 📺 **Geniş Arşiv (Diziler, Filmler & Animeler)**:
  - 2500'den fazla anime dizisi ve 500'den fazla anime filmi.
  - Stremio'nun hem "Diziler", hem "Filmler", hem de "Anime" sekmelerinde doğrudan listelenir.
  - 39 farklı türe (Aksiyon, Dram, Komedi, Isekai, Shounen, Seinen, Romantik vb.) göre listeleme ve filtreleme.
- 🎯 **Özel Keşfet Koleksiyonları**:
  - **Son Çıkanlar**: Platforma yeni eklenen ve güncellenen animeler.
  - **Sezonun İncileri**: İçinde bulunulan sezonun popüler yapımları.
  - **En Yüksek Puanlılar**: MyAnimeList ve TMDB puanlarına göre sıralı başyapıtlar.
- 📝 **Türkçe Bölüm Adları & Kitsu/TMDB Görselleri**:
  - Bölümler Türkçeleştirilmiş isimleriyle, kapak görselleri ve bölüm özetleriyle sunulur.
  - Otomatik `.ass` -> `.srt` altyazı dönüştürme ve çoklu kaynak desteği.
- 🔍 **Kapsamlı Arama**:
  - Anime adıyla arama veya takvim içinde anlık filtreleme.

---

## 🚀 Hızlı Kurulum & Canlı Bağlantılar

Eklentiyi Stremio'ya eklemek için aşağıdaki bağlantıları kullanabilirsiniz:

### 🔗 Canlı Eklenti URL'leri

| Yöntem | Bağlantı | Açıklama |
|---|---|---|
| **🌐 Tek Tıkla Kurulum (Önerilen)** | [https://pi.tail817ad6.ts.net](https://pi.tail817ad6.ts.net) | Tarayıcıda açıldığında Stremio uygulamasını otomatik tetikler ve kurar |
| **🎬 Stremio Protokolü** | [stremio://pi.tail817ad6.ts.net/manifest.json](stremio://pi.tail817ad6.ts.net/manifest.json) | Masaüstü veya mobil Stremio uygulamasını doğrudan başlatır |
| **🌍 Stremio Web** | [Stremio Web'de Aç ve Kur](https://web.stremio.com/#/addons?addon=https%3A%2F%2Fpi.tail817ad6.ts.net%2Fmanifest.json) | Tarayıcı tabanlı Stremio Web oynatıcısına doğrudan ekler |
| **📋 Manifest JSON URL** | `https://pi.tail817ad6.ts.net/manifest.json` | Stremio arama çubuğuna yapıştırarak ekleyebilirsiniz |

> [!TIP]
> [https://pi.tail817ad6.ts.net](https://pi.tail817ad6.ts.net) adresini tarayıcınızda açtığınızda eklenti otomatik olarak Stremio'ya yönlenir. Açılmazsa sayfadaki **"Stremio ile Kur"** butonuna tıklayabilirsiniz.
>
> Kendi sunucunuzda çalıştırıyorsanız bu adresi kendi adresinizle (ör. yerel ağda `http://192.168.1.50:7000`) değiştirin.
>
> **Sabit ve herkese açık adres (Tailscale Funnel):** Sunucuda Tailscale kuruluysa, yönetim panelinden Funnel'ı etkinleştirip
> `sudo tailscale funnel --bg 7000` komutunu bir kez çalıştırın. Eklenti VPN gerektirmeden `https://<cihaz>.<tailnet>.ts.net`
> adresinden erişilebilir olur; ayar yeniden başlatmalarda korunur. `.env` içindeki `HOSTING_URL`'i bu adres yapın.

---

## 📱 Android Uygulaması (Sunucusuz)

`android/` klasörü, eklentiyi Node.js ile birlikte tek bir APK'ya paketler. Uygulama açılınca sunucu telefonun içinde
başlar; Nuvio'ya veya Stremio'ya `http://127.0.0.1:7000/manifest.json` adresini ekleyin. Sunucuya ağdaki diğer cihazlar erişemez.

```bash
android/build.sh          # android/build/animecix-arm64-v8a.apk
```

Gerekenler betiğin başında yazılı. Uygulama ilk açılışta bildirim ve pil muafiyeti izinlerini ister; telefon yeniden başlayınca kendiliğinden açılır. Güncellemeyi eskisinin
üzerine kurabilmek için APK'yı hep aynı imza anahtarıyla derleyin (varsayılan: `~/.android/debug.keystore`).

---

## 📱 Telefonda Yerel Çalıştırma (Termux, Android)

Sunucu olmadan, eklentinin kendisini telefonda çalıştırır. [Termux](https://f-droid.org/packages/com.termux/)'u
F-Droid'den kurun ve içinde şunu çalıştırın (ilk seferde kurar, sonraki seferlerde günceller ve başlatır):

```bash
curl -fsSL https://raw.githubusercontent.com/hasan-ege/animecixnet-stremio-addon-extended/main/termux.sh -o ~/animecix.sh && bash ~/animecix.sh
```

Sonra Nuvio'ya veya Stremio'ya `http://127.0.0.1:7000/manifest.json` adresini ekleyin. Sonraki açılışlarda sadece
`bash ~/animecix.sh` yeterli. Termux açık kalmalı; Android ayarlarında Termux için pil optimizasyonunu kapatın.

---

## 📱 Nuvio Eklentisi (Sunucusuz, Deneysel)

`nuvio/` klasöründe, Nuvio uygulamasının içinde çalışan bir eklenti (plugin) var. Sunucu gerektirmez; telefon
AnimeciX'e doğrudan bağlanır. Sadece kaynak (stream) sağlar: katalog, yayın takvimi ve bölüm listesi
Nuvio'nun kendi TMDB verisinden gelir.

Nuvio'da **Ayarlar → Eklentiler (Plugins) → Repo ekle** bölümüne şu adresi girin:

```text
https://raw.githubusercontent.com/hasan-ege/animecixnet-stremio-addon-extended/main/nuvio/manifest.json
```

> [!WARNING]
> AnimeciX'in API'si Cloudflare bot korumasının arkasında ve tarayıcı olmayan istemcileri zaman zaman engelliyor.
> Eklenti bu durumda kaynak döndürmez. Eklenti sistemi sadece Nuvio'nun GitHub'dan indirilen tam sürümünde vardır.

---

## 🛠️ Kendi Sunucunuzda / Bilgisayarınızda Çalıştırma

### Yöntem A: Docker ile Çalıştırma (Önerilen)

Projeyi Docker ile sıfırdan derleyip çalıştırmak için:

#### 1. Docker Compose ile (En Pratik Yol):
```bash
# Arka planda derleyip başlatır
docker compose up -d --build

# Logları canlı izlemek için
docker compose logs -f

# Durdurmak için
docker compose down
```

#### 2. Standart Docker Komutları ile:
```bash
# İmajı oluşturun
docker build -t animecix-addon .

# Konteyneri başlatın (512MB RAM limiti ve otomatik yeniden başlatma ile)
docker run -d \
  --name animecix-stremio \
  -p 7000:7000 \
  -m 512m \
  --restart unless-stopped \
  --env-file .env \
  animecix-addon
```

---

### Yöntem B: Node.js ile Kaynak Koddan Çalıştırma

Gereksinim: **Node.js 18+**

1. Depoyu klonlayın ve klasöre girin:
   ```bash
   git clone https://github.com/hasan-ege/animecixnet-stremio-addon-extended.git
   cd animecixnet-stremio-addon-extended
   ```

2. Bağımlılıkları yükleyin:
   ```bash
   npm install
   ```

3. `.env` dosyasını oluşturun / düzenleyin:
   ```env
   PORT=7000
   HOSTING_URL=http://localhost:7000
   API_HOST=https://animecix.tv/secure
   ```

4. Sunucuyu başlatın:
   ```bash
   npm start
   ```

5. Stremio'ya ekleyin:
   Stremio eklenti arama kutusuna şu bağlantıyı yapıştırın:
   ```text
   http://127.0.0.1:7000/manifest.json
   ```

---

## ⚙️ Ortam Değişkenleri (`.env`)

| Değişken | Varsayılan | Açıklama |
|---|---|---|
| `PORT` | `7000` | Eklenti sunucusunun dinleyeceği port |
| `HOSTING_URL` | `http://localhost:7000` | Eklentiye dış ağdan erişilen tam adres (IP veya alan adı) |
| `API_HOST` | `https://animecix.tv/secure` | AnimeciX API adresi |
| `SUBTITLEAI_URL`| `https://tau-video.xyz` | Altyazı ve video kaynak çözümleme servisi |
| `USERAGENT` | Chrome User Agent | İsteklerde kullanılan tarayıcı kimliği |
| `ADMIN_TOKEN` | _(boş)_ | Tanımlıysa `/stats` panelindeki "Sıfırla" yalnızca `/stats?token=<ADMIN_TOKEN>` ile çalışır |

---

## 📁 Proje Mimarisi

```text
├── index.js                  # Express sunucusu, Stremio rota tanımları, otomatik yönlendirici
├── manifest.js               # Stremio Addon manifestosu (kataloglar, türler, versiyon)
├── header.js                 # API istekleri için yapılandırılmış başlıklar
├── docker-compose.yml        # Addon konteyner tanımı
├── Dockerfile                # Konteyner derleme talimatları
├── .github/workflows/        # Portainer ve GitHub Container Registry (GHCR) CI/CD akışları
└── src/
    ├── connectionTracker.js  # Canlı aktif kullanıcı, anlık istek ve cihaz takipçisi
    ├── calendarService.js    # Yayın takvimi veri çekme, önbellekleme ve Stremio meta formatlama
    ├── titleBrowseService.js # 2500+ Dizi & Film arşivinin sayfalanmış katalog servisi
    ├── episodeService.js     # Bölüm listesi ve Türkçe bölüm isimleri çözümleme
    ├── homepage.js           # Son çıkanlar, en iyiler ve sezon incileri katalogları
    ├── signer.js             # AnimeciX API istek imzalama ve doğrulama servisi
    ├── kitsu.js              # Kitsu meta ve kapak görseli entegrasyonu
    ├── search.js             # Video arama ve detay çözümleme
    └── videos.js             # Oynatma kaynakları ve altyazı stream yönlendirmeleri
```

---

## 📊 Canlı Bağlantı ve İstatistik Takibi

Eklenti, bağlanan kullanıcıları ve anlık HTTP isteklerini gerçek zamanlı olarak izler:

- **Canlı Log İzleme:**
  ```bash
  docker compose logs -f animecix-addon
  ```
  Örnek canlı çıktı:
  ```text
  ✨ [Yeni Bağlantı] 🟢 Yeni kullanıcı bağlandı: 78.177.161.*** (Stremio (Windows)) | 👥 Toplam Aktif: 2
  📡 [GET] /stream/series/0-7696-6-1.json — 👥 2 aktif kullanıcı | ⚡ 1 anlık istek
  📊 [Canlı Durum] 👥 2 aktif kullanıcı (Son 5 dk: 2, Son 1 dk: 1) | ⚡ 1 anlık istek | 📈 Toplam: 45 istek
  ```

- **Canlı Web Arayüzü & İstatistik Paneli (Dashboard UI):**
  `https://pi.tail817ad6.ts.net/stats` (veya yerelde `http://localhost:7000/stats`) adresini herhangi bir tarayıcıda açtığınızda; sayfa yenilemeye gerek kalmadan **SSE (Server-Sent Events) ile anlık akan** görsel panel açılır:
  - 👥 **Anlık Aktif Kullanıcılar** (Son 1 dk & 5 dk)
  - 📱 **Bağlı Cihaz Dağılımı** (Android, Windows, Smart TV, Web, iOS, Linux)
  - 🎬 **Son Yapılan Eylemler** (Hangi animenin izlendiği, takvim gezintisi veya arama)
  - ⚡ **Canlı İstek Akışı (Feed)** & Sistem RAM / Uptime monitörü
  - 📋 Ham JSON API çıktısı için: `https://pi.tail817ad6.ts.net/api/stats` veya `/stats?json=true`

---

- ⭐ Projeyi beğendiyseniz GitHub üzerinden bir yıldız bırakabilirsiniz!

---

## ⚖️ Yasal Uyarı / Disclaimer

Bu proje resmi bir AnimeciX veya Stremio eklentisi değildir. Herhangi bir video barındırmaz veya depolamaz. Yalnızca kamuya açık kaynaklardan elde edilen meta verileri ve akış bağlantılarını Stremio protokolüne dönüştürür.
