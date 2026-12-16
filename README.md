# MOTION LAB – Virtual Laboratory of Straight Motion

Aplikasi pembelajaran fisika berbasis web interaktif untuk siswa SMA pada materi **Gerak Lurus Beraturan (GLB)** dan **Gerak Lurus Berubah Beraturan (GLBB)**.

## Fitur Utama
- **Halaman Utama**: Pengantar edukatif, ilustrasi kereta & mobil bergaya pastel, serta navigasi cepat ke GLB, GLBB, MATERI, GRAFIK, dan LATIHAN.
- **Laboratorium GLB (Simulasi Kereta Api)**: Pengaturan kecepatan `0–120 km/jam` (dikonversi ke satuan SI `m/s`), percepatan `0 m/s²`, kontrol `PLAY`, `PAUSE`, `RESUME`, `RESET`, serta data real-time (`v`, `s`, `t`, `a`).
- **Laboratorium GLBB (Simulasi Mobil)**: Mode **GLBB Dipercepat** dan **GLBB Diperlambat** (berhenti di `vₜ = 0` tanpa lanjut ke nilai negatif), kontrol `PLAY`, `PAUSE`, `RESUME`, `RESET`, serta data `v₀`, `vₜ`, `a`, `s`, dan `t`.
- **Grafik Interaktif (`s-t`, `v-t`, `a-t`)**: Visualisasi kurva real-time berbasis Canvas beserta penjelasan singkat.
- **Narator Suara (Web Speech API)**: Dukungan `PLAY VOICE`, `PAUSE VOICE`, `STOP VOICE`, dan `MUTE` berbahasa Indonesia sesuai halaman aktif.
- **Materi & Rumus**: Penjelasan konsep, ciri-ciri, perbedaan GLB & GLBB, satuan SI, dan contoh soal beserta pembahasan.
- **Latihan Soal**: 15 soal pilihan ganda (`data.json`) dengan umpan balik langsung, pembahasan, nilai akhir, dan tombol ulangi latihan.

## Struktur Proyek
```text
motion-lab-glb-glbb/
├── index.html
├── style.css
├── script.js
├── data.json
├── README.md
└── assets/
    ├── images/
    ├── icons/
    └── audio/
```

## Publikasi di GitHub Pages
1. Unggah seluruh isi folder `motion-lab-glb-glbb` ke repositori GitHub (misalnya `https://github.com/<username>/motion-lab-glb-glbb` atau `https://github.com/<username>/<username>.github.io`).
2. Masuk ke tab **Settings** $\rightarrow$ **Pages**.
3. Pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
4. Tunggu 1–2 menit hingga tautan GitHub Pages aktif dan dapat diakses di browser.
