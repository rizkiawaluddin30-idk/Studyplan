# RANCANG BANGUN SISTEM MANAJEMEN DAN PRIORITISASI TUGAS AKADEMIK MAHASISWA BERBASIS WEB (*STUDYPLAN*)

**Disusun oleh:**  
Rizki Awaluddin — [NIM]  

**PROGRAM STUDI [NAMA PROGRAM STUDI]**  
**FAKULTAS [NAMA FAKULTAS]**  
**UNIVERSITAS PEMBANGUNAN NASIONAL "VETERAN" JAKARTA**  
**2026**

---

## BAB I  
## LATAR BELAKANG

### 1.1 Pendahuluan
Perkuliahan di tingkat perguruan tinggi menuntut mahasiswa untuk mengelola berbagai mata kuliah secara bersamaan, lengkap dengan tugas mingguan, proyek kelompok maupun individu, kuis, serta ujian dengan tenggat waktu (*deadline*) yang saling berdekatan. Pengelolaan tugas yang masih dilakukan secara manual—seperti mencatat di kertas, aplikasi catatan umum, atau mengandalkan ingatan—sering kali membuat mahasiswa kesulitan menentukan tugas mana yang harus dikerjakan terlebih dahulu.

Untuk menjawab kebutuhan tersebut, dikembangkan **Studyplan**, sebuah aplikasi web manajemen dan prioritisasi tugas akademik mahasiswa (*Student Academic Task Management and Prioritization System*). Aplikasi ini tidak hanya berfungsi sebagai daftar tugas (*to-do list*), tetapi juga dilengkapi mesin rekomendasi prioritas otomatis yang menghitung skor urgensi setiap tugas berdasarkan kedekatan tenggat waktu, estimasi beban kerja, tingkat kesulitan, dan bobot nilai akademik.

### 1.2 Masalah
Berdasarkan observasi terhadap pola pengelolaan tugas mahasiswa, ditemukan beberapa permasalahan utama:
1. **Kesulitan menentukan prioritas pengerjaan:** Mahasiswa sering mengerjakan tugas yang mudah terlebih dahulu dan menunda tugas dengan tenggat dekat atau bobot nilai besar.
2. **Tersebarnya informasi tugas dan mata kuliah:** Data tenggat waktu, catatan tugas, dan progres pengerjaan tidak terpusat dalam satu sistem yang terstruktur.
3. **Kurangnya visibilitas beban kerja mingguan:** Mahasiswa sulit melihat distribusi beban jam kerja dan progres penyelesaian tugas per mata kuliah secara menyeluruh.

### 1.3 Solusi yang Diperlukan
Diperlukan sebuah aplikasi web terpadu yang ringan, responsif (desktop maupun mobile), dan mudah digunakan oleh mahasiswa untuk:
1. Mencatat dan mengelola tugas akademik beserta mata kuliahnya dalam satu basis data terpusat.
2. Menghitung **skor prioritas (0–100)** secara otomatis dan memberikan rekomendasi tugas berikutnya (*Recommended Next Task*) beserta alasannya.
3. Menyediakan tampilan kalender bulanan, pelacakan progres (*checklist* & catatan pribadi), statistik produktivitas, serta pengingat tenggat waktu melalui email.

### 1.4 Tujuan Pengembangan Sistem
1. Merancang dan membangun aplikasi web **Studyplan** menggunakan arsitektur *full-stack* modern (React, Tailwind CSS, Express.js, dan MySQL).
2. Mengimplementasikan algoritma penilaian prioritas tugas berbasis 4 faktor: urgensi tenggat waktu, estimasi durasi, tingkat kesulitan, dan bobot nilai.
3. Menerapkan sistem autentikasi pengguna dengan verifikasi 2FA (*Email OTP*) dan notifikasi pengingat tenggat waktu otomatis.
4. Melakukan *deployment* aplikasi ke lingkungan produksi pada domain `https://studyplan.cloud`.

### 1.5 Manfaat Pengembangan Sistem
- **Bagi Mahasiswa:** Membantu mengatur waktu belajar lebih terencana, mengurangi risiko keterlambatan pengumpulan tugas, dan memantau progres akademik per semester.
- **Bagi Pengembang / Akademik:** Menjadi implementasi nyata penerapan rekayasa perangkat lunak berbasis web, perancangan basis data relasional, serta integrasi layanan *cloud* modern.

---

## BAB II  
## TINJAUAN PUSTAKA

### 2.1 Sistem Manajemen Tugas (*Task Management System*)
Sistem manajemen tugas merupakan perangkat lunak yang dirancang untuk membantu pengguna merencanakan, melacak, dan menyelesaikan pekerjaan secara terstruktur. Dalam konteks akademik, sistem manajemen tugas membantu mahasiswa memecah beban kerja semester menjadi unit tugas yang terukur.

### 2.2 Prioritisasi Tugas Akademik
Penentuan prioritas tugas tidak cukup hanya melihat tanggal jatuh tempo. Tugas dengan bobot nilai 25% dan estimasi pengerjaan 4 jam membutuhkan waktu mulai yang lebih awal dibandingkan tugas kecil berbobot 5%. Oleh karena itu, pendekatan *multi-factor scoring* digunakan untuk menghasilkan peringkat objektif.

### 2.3 Pengembangan Web Modern (*React, Tailwind CSS, Express.js*)
- **React & Vite:** Pustaka antarmuka berbasis komponen (*component-based UI*) yang memungkinkan pembaruan tampilan secara reaktif dan cepat.
- **Tailwind CSS:** *Utility-first CSS framework* yang mempercepat pembangunan antarmuka yang konsisten, bersih, serta mendukung mode terang/gelap (*Light/Dark Mode*) dan desain responsif.
- **Node.js & Express.js:** *Runtime* dan *framework* backend ringan untuk membangun REST API yang menghubungkan antarmuka dengan basis data.

### 2.4 Basis Data Relasional (*MySQL*)
MySQL digunakan sebagai sistem manajemen basis data relasional (*RDBMS*) untuk menyimpan data pengguna (`users`), mata kuliah (`subjects`), tugas (`tasks`), daftar periksa subtugas (`task_checklist`), serta kode verifikasi OTP (`email_otps`) dengan integritas referensial (*foreign key*).

### 2.5 Penelitian Terkait
Beberapa aplikasi produktivitas populer seperti Todoist dan Linear menawarkan manajemen tugas yang rapi, namun bersifat umum dan tidak memiliki perhitungan bobot nilai mata kuliah maupun indeks prioritas akademik khusus mahasiswa. **Studyplan** mengisi celah tersebut dengan menggabungkan antarmuka produktivitas modern dan rumus prioritas khusus konteks perkuliahan.

### 2.6 Kerangka Pemikiran
```text
[Masalah: Tugas menumpuk, sulit menentukan prioritas, tidak ada pengingat terpusat]
        │
        ▼
[Input Data: Mata Kuliah, Tenggat Waktu, Estimasi Jam, Kesulitan, Bobot Nilai]
        │
        ▼
[Proses: Algoritma Skor Prioritas (0–100) + REST API Express + MySQL]
        │
        ▼
[Output: Dashboard Rekomendasi, Tabel Tugas, Kalender, Statistik & Email OTP/Reminder]
```

---

## BAB III  
## DESAIN SISTEM

### 3.1 Konsep Sistem
**Studyplan** dirancang dengan arsitektur *client-server* terpisah:
- **Frontend (`client/`):** Aplikasi *Single Page Application* (SPA) berbasis React 19 + Tailwind CSS v4 yang mendukung tampilan desktop (`1440×900`) dan *mobile* (*responsive drawer*), tema *Light/Dark/System*, serta dwibahasa (*English* & *Bahasa Indonesia*).
- **Backend (`server/`):** REST API berbasis Express.js yang menangani autentikasi (hashing password `scrypt` + 2FA Email OTP), perhitungan skor prioritas, serta operasi CRUD ke MySQL.
- **Database & Layanan Email:** MySQL untuk penyimpanan persisten dan **Resend API** untuk pengiriman email verifikasi OTP dan pengingat tenggat waktu dari domain `noreply@studyplan.cloud`.

### 3.2 Blok Diagram Sistem
```text
┌─────────────────────────┐      HTTPS / REST API      ┌──────────────────────────┐
│   Frontend (React+TW)   │ ─────────────────────────► │  Backend (Express.js)    │
│  https://studyplan.cloud│ ◄───────────────────────── │  studyplan-taupe.vercel  │
└─────────────────────────┘         JSON Response      └────────────┬─────────────┘
                                                                    │
                                          ┌─────────────────────────┴─────────────────────────┐
                                          ▼                                                   ▼
                            ┌──────────────────────────┐                        ┌──────────────────────────┐
                            │   MySQL Cloud Database   │                        │   Resend Email Service   │
                            │  (users, subjects, tasks,│                        │  (2FA OTP & Deadline     │
                            │   checklist, email_otps) │                        │   Reminder Emails)       │
                            └──────────────────────────┘                        └──────────────────────────┘
```

### 3.3 Komponen Sistem
1. **Perangkat Lunak & Layanan:**
   - **Frontend:** React 19, Vite 7, Tailwind CSS v4.
   - **Backend:** Node.js, Express.js, `mysql2/promise`, `crypto` (`scrypt`), `cors`, `dotenv`.
   - **Database:** MySQL (lokal via XAMPP untuk pengembangan; Filess.io untuk produksi).
   - **Desain UI/UX:** Figma (seluruh 10 layar didesain dengan sistem komponen dan token warna konsisten).
   - **Infrastruktur Deployment:** GitHub, Vercel (hosting frontend & backend), Cloudflare (DNS & SSL), DomaiNesia (`studyplan.cloud`), dan Resend (email transaksional).

2. **Rumus Skor Prioritas (0–100):**
   | Faktor | Bobot Maksimal | Formula |
   |---|---|---|
   | Urgensi Tenggat Waktu | 40 | `40 × clamp(1 − daysLeft / 14)` |
   | Estimasi Beban Kerja | 20 | `20 × clamp(estimatedHours / 6)` |
   | Tingkat Kesulitan | 20 | Easy: 7 · Medium: 13 · Hard: 20 |
   | Bobot Nilai Akademik | 20 | `20 × clamp(weightPercent / 25)` |
   - **Kategori:** `High` (≥ 75), `Medium` (50–74), `Low` (< 50).

### 3.4 Cara Kerja Sistem
1. **Autentikasi & 2FA:** Pengguna masuk atau mendaftar pada halaman *Login/Register*. Server memvalidasi kredensial, membuat kode OTP 6 digit ke tabel `email_otps`, dan mengirimkannya ke email pengguna melalui Resend. Setelah OTP terverifikasi, sesi pengguna aktif menggunakan `user_id` masing-masing.
2. **Pengelolaan Data:** Pengguna dapat menambah mata kuliah (*My Subjects*) dan tugas (*Add New Task* dengan *live Priority Preview*).
3. **Prioritisasi & Monitoring:** Setiap kali data dimuat, backend menghitung skor prioritas terbaru, menampilkan tugas teratas pada kartu **Recommended Next Task** di *Dashboard*, serta memperbarui grafik **Weekly Productivity**, **Calendar**, **Task Detail** (subtugas & catatan), dan **Statistics**.

---

## BAB IV  
## DATA, HASIL, DAN PEMBAHASAN

### 4.1 Hasil
Aplikasi web **Studyplan** berhasil dibangun dan di-*deploy* secara penuh pada alamat **`https://studyplan.cloud`** dengan 10 halaman utama yang telah diuji fungsionalitasnya:
1. **Login & Register (dengan 2FA Email OTP):** Autentikasi berbasis email asli dengan kode OTP 6 digit dan toggle bahasa `EN | ID`.
2. **Dashboard:** Ringkasan 4 metrik utama, *Recommended Next Task* beserta penjelasan alasan prioritas, daftar *Upcoming Deadlines* dengan filter, grafik *Weekly Productivity*, dan *Task Progress*.
3. **My Tasks:** Tabel manajemen seluruh tugas dengan tab status (*All Tasks*, *To Do*, *In Progress*, *Completed*), pencarian, filter, pengurutan, dan aksi ubah status langsung.
4. **Add New Task:** Formulir pembuatan tugas 2 kolom yang dilengkapi kartu *Priority Preview* secara *real-time*.
5. **Task Detail:** Halaman detail tugas lengkap dengan informasi mata kuliah, pelacakan progres, *Task Checklist* (tambah/centang/hapus subtugas), *Personal Notes*, serta analisis 4 faktor prioritas.
6. **Calendar:** Kalender bulanan interaktif dengan indikator warna prioritas dan panel tugas pada tanggal terpilih.
7. **My Subjects:** Manajemen daftar mata kuliah (kode, dosen, semester, warna indikator, dan progres penyelesaian).
8. **Statistics:** Visualisasi tren penyelesaian mingguan, *donut chart* distribusi status, ringkasan beban kerja per minggu, performa per mata kuliah, dan *Productivity Insights*.
9. **Profile & Settings:** Pengaturan profil pengguna, pilihan tema (*Light Mode*, *Dark Mode*, *System Default*), pilihan bahasa (*English* / *Bahasa Indonesia*), dan keamanan akun.

### 4.2 Kesimpulan
1. Sistem manajemen dan prioritisasi tugas akademik **Studyplan** berhasil dirancang dan diimplementasikan sesuai kebutuhan mahasiswa menggunakan React, Tailwind CSS, Express.js, dan MySQL.
2. Algoritma penilaian prioritas 4 faktor mampu memberikan rekomendasi tugas yang objektif dan transparan kepada pengguna.
3. Integrasi autentikasi 2FA Email OTP melalui Resend dan *deployment* pada domain `studyplan.cloud` berjalan dengan baik untuk penggunaan desktop maupun mobile.

### 4.3 Saran
1. Untuk skala pengguna yang lebih banyak secara bersamaan di lingkungan *serverless*, disarankan menggunakan layanan MySQL *cloud* dengan batas koneksi bersamaan yang lebih tinggi (seperti Aiven atau VPS) agar tidak terkendala batas *max connections*.
2. Penambahan fitur pengingat berbasis *push notification* browser atau integrasi kalender eksternal (Google Calendar) dapat menjadi pengembangan lanjutan pada iterasi berikutnya.

### 4.4 Log Book Mingguan
| NO. | HARI/TGL | KEGIATAN | HASIL | PARAF DOSEN |
|---|---|---|---|---|
| 1 | | Perumusan masalah dan perancangan kebutuhan sistem | Dokumen kebutuhan fitur & alur pengguna | |
| 2 | | Perancangan desain UI/UX di Figma (Dashboard, My Tasks, Add Task) | Desain sistem & *wireframe* high-fidelity | |
| 3 | | Perancangan basis data MySQL (`users`, `subjects`, `tasks`) & backend Express | Skema SQL & REST API dasar berjalan di lokal | |
| 4 | | Implementasi halaman Dashboard, My Tasks, dan Add Task | Frontend terhubung ke MySQL lokal | |
| 5 | | Implementasi halaman Calendar, My Subjects, Task Detail, dan Statistics | Seluruh fitur CRUD & analitik berjalan | |
| 6 | | Implementasi Profile & Settings, Dark Mode, Dwibahasa (EN/ID), dan Login/Register | Autentikasi multi-user & preferensi tersimpan | |
| 7 | | Integrasi 2FA Email OTP & pengingat deadline via Resend + Deployment ke `studyplan.cloud` | Aplikasi live di `https://studyplan.cloud` & diuji | |

---

## DAFTAR PUSTAKA

1. Express.js. (2025). *Express 4.x API Reference*. OpenJS Foundation. https://expressjs.com/
2. Meta Platforms, Inc. (2025). *React Documentation*. https://react.dev/
3. Oracle Corporation. (2025). *MySQL 8.0 Reference Manual*. https://dev.mysql.com/doc/
4. Resend. (2025). *Resend Email API Documentation*. https://resend.com/docs
5. Tailwind Labs. (2025). *Tailwind CSS v4 Documentation*. https://tailwindcss.com/docs
6. Vercel Inc. (2025). *Vercel Serverless Functions Documentation*. https://vercel.com/docs
