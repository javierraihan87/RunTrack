# Pre-Lab Modul 5 – Automated Testing (RunTrack)

## Aktivitas 1 – Platform & SUT
| Item | Isi |
|---|---|
| Platform | Web → **Cypress** |
| SUT | RunTrack – Running Tracker (HTML/CSS/JS, data di localStorage) |
| Target | `http://127.0.0.1:8080` (disajikan lokal oleh `http-server` dari folder project) |
| Role under test | Runner/User |

## Aktivitas 3 – Test Scenario (aktor → aksi → satu hasil)
> Ganti kolom "Test Case Manual" dengan ID test case manual kamu yang sebenarnya, supaya traceable.

| ID Script | Scenario | Business rule | Test Case Manual |
|---|---|---|---|
| TC-RT-001 | Runner baru mendaftar, lalu login dengan kredensial benar dan masuk ke dashboard (+ negatif: password < 8, email ganda, password salah) | Password min 8, email unik | (isi) |
| TC-RT-002 | Runner mencatat lari 5 km / 32 menit dan riwayat menampilkan pace 6:24 serta statistik terbarui (+ negatif: jarak/durasi 0) | Jarak & durasi > 0, pace otomatis | (isi) |
| TC-RT-003 | Runner mengedit durasi aktivitas, lalu menghapusnya setelah konfirmasi (+ batal hapus) | Hapus setelah konfirmasi | (isi) |
| TC-RT-004 | Runner mencari/memfilter riwayat dan hanya melihat aktivitas miliknya, tanpa data terhapus | Filter hanya tampilan; data per-user | (isi) |

Total: 4 spec, 21 test.

## Data uji
- USER_A `runner1@test.com` / `password123`, USER_B `runner2@test.com` / `password456`
- Data diisi lewat localStorage (`cy.openApp`) dan Cypress mereset localStorage tiap test → antar test terisolasi.
- Aplikasi tidak punya akun bawaan; tidak ada reset manual yang diperlukan.

## Cara menjalankan
```bash
# di folder RunTrack (taruh file ini bersama index.html, script.js, style.css)
node --version && npm --version      # screenshot (Aktivitas 2)
npm install
npx cypress --version                # screenshot
npm run test:open                    # pengembangan: pilih E2E → Chrome → klik spec
npm test                             # headless, server otomatis menyala
```
Screenshot bukti otomatis masuk ke `cypress/screenshots/` dengan nama diawali ID test.

## Checklist bukti (Aktivitas 2, 5, 6)
- [ ] `node --version`, `npm --version`, `npx cypress --version`
- [ ] Screenshot Launchpad/Spec list yang menampilkan 4 spec
- [ ] Output `npm test` (summary: tests, passing, failing, durasi)
- [ ] Jalankan ulang dari state bersih → hasil sama
- [ ] Rekam layar dari runner mulai → summary akhir → upload YouTube (unlisted)
- [ ] Report + link video diupload ke ILAB paling lambat H-1
