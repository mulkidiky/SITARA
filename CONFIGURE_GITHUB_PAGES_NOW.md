# 🚨 HARUS LAKUKAN INI SEKARANG! (COPY-PASTE EXACT STEPS)

## ❌ Masalah:
GitHub Pages settings BELUM dikonfigurasi untuk gh-pages branch. Itu sebabnya website masih blank/404.

---

## ✅ SOLUSI (LANGKAH DEMI LANGKAH):

### **STEP 1: Buka GitHub Pages Settings**

**COPY-PASTE link ini ke browser:**
```
https://github.com/multidiky/SITARA/settings/pages
```

Atau buka manual:
1. Ke: https://github.com/multidiky/SITARA
2. Click **Settings** (tab di atas)
3. Click **Pages** (di sidebar kiri)

---

### **STEP 2: Configure Build and Deployment**

Di halaman Pages, Anda akan lihat section **"Build and deployment"**

Di situ ada pilihan **"Source"**, dengan 2 opsi:
- GitHub Actions
- Deploy from a branch  ← **PILIH INI**

---

### **STEP 3: Select Branch**

Setelah pilih "Deploy from a branch", akan muncul field baru:

**Branch**: Pilih **`gh-pages`** (bukan main)

**Folder**: Pilih **`/ (root)`**

---

### **STEP 4: Save**

Click tombol **"Save"** (biasanya biru)

---

### **STEP 5: Tunggu & Test**

1. Tunggu 2-3 menit
2. Buka: https://multidiky.github.io/SITARA/
3. **Hard Refresh**: Ctrl+Shift+R (PENTING! Bukan Ctrl+R biasa)
4. Jika masih blank, buka **Incognito** (Ctrl+Shift+N)

---

## 📸 SCREENSHOT REFERENCE:

Seharusnya seperti ini di GitHub Pages Settings:

```
Build and deployment
Source
⚪ GitHub Actions
🔵 Deploy from a branch  ← HARUS INI

Branch: [gh-pages ▼]  ← HARUS INI
        [/ (root) ▼]  ← HARUS INI

[Save]
```

---

## 🎯 Checklist:

- [ ] Buka Settings > Pages
- [ ] Source = "Deploy from a branch"
- [ ] Branch = "gh-pages"
- [ ] Folder = "/ (root)"
- [ ] Click Save
- [ ] Tunggu 2-3 menit
- [ ] Hard refresh (Ctrl+Shift+R)
- [ ] Cek: https://multidiky.github.io/SITARA/

---

## ⚠️ PENTING:

Jangan pilih "GitHub Actions" - itu untuk automatic deployment. Kita pakai gh-pages manual.

Jika sudah benar dan tetap blank:
1. Check console (F12)
2. Screenshot error & tag saya
