# 🚀 Instruksi Deploy ke GitHub Pages

## ✅ Perbaikan Sudah Dilakukan

Masalah **blank putih** pada website GitHub Pages SUDAH DIPERBAIKI dengan:
- ✅ File `404.html` untuk menangani SPA routing
- ✅ File `.nojekyll` untuk konfigurasi GitHub Pages
- ✅ Base path di `vite.config.ts` sudah dikonfigurasi ke `/tabungan-pesantren-salafiyah-syafi'iyah/`
- ✅ `index.html` sudah include SPA routing script
- ✅ GitHub Actions workflow (`deploy.yml`) sudah siap

---

## 🎯 Cara Deploy (PALING MUDAH)

### 1. Pastikan semua perubahan sudah di-commit
```bash
git add .
git commit -m "Fix GitHub Pages deployment config"
```

### 2. Push ke main branch
```bash
git push origin main
```

### 3. GitHub Actions akan otomatis:
- Build aplikasi
- Deploy ke GitHub Pages

### 4. Configure GitHub Repository Settings
1. Buka repository di GitHub.com
2. Go to **Settings > Pages**
3. Pilih:
   - **Source**: GitHub Actions
   - Click **Save**

4. Website akan tersedia di: 
   ```
   https://username.github.io/tabungan-pesantren-salafiyah-syafi'iyah/
   ```

---

## 🔍 Verifikasi Locally (Sebelum Push)

```bash
npm run build
npm run preview
```

Buka: `http://localhost:4173/tabungan-pesantren-salafiyah-syafi'iyah/`

Website harus tampil normal dengan semua assets dan styling.

---

## ❓ Troubleshooting

### ❌ Masalah: Masih blank putih setelah deploy
**Solusi:**
- Buka DevTools (F12) → Console → lihat error message
- Clear browser cache (Ctrl+Shift+Delete)
- Tunggu 2-3 menit untuk propagasi

### ❌ Masalah: GitHub Actions workflow tidak berjalan
**Solusi:**
- Check: Repository Settings > Actions > Workflow permissions
- Pastikan set ke "Read and write permissions"

### ❌ Masalah: Assets tidak muncul
**Solusi:**
- Pastikan sudah `npm run build` untuk generate dist folder
- Check vite.config.ts sudah punya base path yang benar

---

## 📝 File-File Penting yang Sudah Dibuat

| File | Fungsi |
|------|--------|
| `.github/workflows/deploy.yml` | GitHub Actions untuk auto-deploy |
| `public/404.html` | Handle SPA routing pada GitHub Pages |
| `public/.nojekyll` | Config untuk GitHub Pages |
| `vite.config.ts` | Updated dengan base path |
| `index.html` | Updated dengan routing script |
