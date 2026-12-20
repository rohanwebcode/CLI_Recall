# 🐧 ITNSA Debian CLI Simulator

**ITNSA Debian CLI Simulator** adalah aplikasi web simulatif untuk melatih dan mengingat kembali konfigurasi **Debian/Linux melalui command-line interface (CLI)**. Aplikasi ini cocok untuk pembelajaran mandiri, serta latihan konfigurasi sistem jaringan dan server secara terstruktur standar ITNSA.

> **Tujuan utama:** membantu pengguna memahami, mengingat kembali, dan menghafal urutan perintah, konfigurasi, serta hasil yang diharapkan tanpa harus selalu bergantung pada mesin Linux fisik.

---

## ✨ Fitur Utama

- **Simulator CLI berbasis web** — berlatih menjalankan perintah dengan antarmuka terminal virtual.
- **Manajemen soal** — membuat, mengedit, mengelompokkan, dan menghapus latihan konfigurasi.
- **Materi berbasis skenario** — soal dapat berisi kebutuhan konfigurasi, indikator penyelesaian, dan petunjuk.
- **Validasi hasil** — memeriksa perintah atau kondisi akhir sesuai dengan jawaban yang ditetapkan.
- **Riwayat penggunaan** — meninjau perkembangan dan hasil pengerjaan latihan.
- **Pencarian dan filter** — menemukan soal dengan cepat berdasarkan kategori atau kata kunci.
- **Import dan export data** — memindahkan soal atau konfigurasi antar perangkat.
- **Cadangan lokal** — membuat salinan data agar latihan tidak hilang saat browser atau perangkat berubah.
- **Tampilan responsif** — dapat digunakan melalui desktop maupun perangkat dengan layar lebih kecil.

---

## 🛠️ Tech Stack

| Bagian | Teknologi |
|---|---|
| Tampilan | HTML5, CSS3, dan JavaScript modern |
| Interaksi terminal | DOM dan JavaScript |
| Penyimpanan data | Penyimpanan browser seperti `localStorage` atau basis data browser |
| Format pertukaran data | JSON |
| Deployment | Hosting statis atau web server modern |

> Catatan: sesuaikan daftar teknologi di atas dengan framework atau pustaka yang benar-benar digunakan oleh proyek ini.

---

## 🚀 Memulai

### Jalankan secara langsung

1. Clone repository:

   ```bash
   git clone <URL-REPOSITORY-ANDA>
   cd itnsa_debian_simulator
   ```

2. Buka aplikasi melalui web server lokal atau buka file `index.html` apabila versi proyek mendukungnya.



## 💻 Cara Menggunakan Simulator

1. Pilih kategori atau modul latihan.
2. Baca skenario dan tujuan konfigurasi yang diberikan.
3. Masukkan perintah Debian pada terminal simulator.
4. Jalankan perintah dan amati hasilnya.
5. Periksa jawaban atau validasi kondisi akhir.
6. Jika kesulitan, gunakan petunjuk atau tinjau solusi yang tersedia.

## 📤 Export dan Import Data

### Export

Gunakan fitur **Export** untuk mengunduh data dalam format `.json`.

Data yang diekspor dapat mencakup:

- Daftar soal dan kategori.
- Perintah validasi.
- Tingkat kesulitan.
- Petunjuk dan solusi.
- Pengaturan aplikasi.

Hasil export dapat digunakan untuk:

- Memindahkan data ke browser atau perangkat lain.
- Membagikan kumpulan soal kepada pengguna lain.
- Membuat salinan sebelum melakukan perubahan besar.

### Import

Gunakan fitur **Import**, pilih file JSON yang kompatibel, lalu konfirmasi pemuatan data.

> Pastikan file berasal dari versi atau format aplikasi yang sama agar seluruh data dapat dibaca dengan benar.

Untuk menjaga soal lama, pilih salah satu metode berikut sesuai opsi yang tersedia:

- **Merge** — menggabungkan data lama dan data baru.
- **Replace** — mengganti data lama dengan data impor.
- **Preview** — memeriksa isi sebelum impor benar-benar dijalankan.

---

## 💾 Mencadangkan Data

1. Buka menu **Pengaturan** atau **Data**.
2. Pilih **Export / Backup**.
3. Simpan file JSON di lokasi aman.
4. Untuk memulihkan, pilih **Import / Restore** dan unggah file cadangan.

Disarankan membuat cadangan secara berkala, terutama sebelum:

- Memperbarui aplikasi.
- Menghapus banyak soal.
- Mengubah struktur data.
- Memindahkan data ke perangkat baru.

### Format cadangan sederhana

```json
{
  "version": "1.0",
  "exportedAt": "2025-01-01T00:00:00Z",
  "categories": [],
  "questions": [],
  "settings": {}
}
```

---

## 🔒 Catatan Keamanan

- Jalankan perintah simulasi tanpa menyimpan kredensial sensitif di soal publik.
- Cadangan JSON dapat berisi seluruh konfigurasi latihan; simpan seperti dokumen penting.
- Hindari menjalankan perintah destruktif pada mesin nyata berdasarkan hasil latihan.
- Gunakan terminal simulator hanya sebagai lingkungan praktik atau pembelajaran.

---

## 📁 Struktur Data Umum

```text
itnsa_debian_simulator/
├── index.html
├── assets/
│   ├── css/
│   └── js/
├── data/
│   └── soal.json
└── README.md
```

---

## 🤝 Kontribusi

Kontribusi dapat berupa:

1. Menambah soal dan skenario Debian CLI.
2. Memperbaiki validasi atau petunjuk.
3. Menambah kategori materi.
4. Memperbaiki antarmuka dan aksesibilitas.
5. Membuat dokumentasi penggunaan.

Alur kontribusi sederhana:

```bash
git checkout -b fitur/nama-fitur
# lakukan perubahan
git add .
git commit -m "Menambahkan fitur baru"
git push origin fitur/nama-fitur
```

Kemudian buka **Pull Request** pada repository.

---

## 🧠 Tujuan Pembelajaran

Website ini dibangun untuk membantu proses **recall ingatan**: mengenali perintah, urutan konfigurasi, parameter, dan alur pemeriksaan sistem secara cepat. Latihan yang berulang akan membantu pengguna membentuk pola pikir administrasi Linux dan meningkatkan kesiapan menghadapi skenario ITNSA.