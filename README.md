# مغزستان (PWA)

## ۱) Supabase
1. در supabase.com یک پروژه بساز.
2. SQL Editor → محتوای `supabase/schema.sql` را اجرا کن.
3. Project Settings → API: مقدار `Project URL` و `anon public key` را در `index.html` (بلوک MOGHZ_CONFIG) بگذار.

## ۲) GitHub
```bash
git init && git add . && git commit -m "init"
git branch -M main
git remote add origin https://github.com/<USER>/<REPO>.git
git push -u origin main
```
سپس: Settings → Pages → Source = **GitHub Actions**. بعد از اولین اجرای workflow، آدرس سایت نمایش داده می‌شود (HTTPS خودکار، که برای PWA لازم است).

## ۳) نصب
- Chrome/Edge (ویندوز، مک، لینوکس، اندروید): بنر «نصب» ظاهر می‌شود؛ آیکون روی دسکتاپ/استارت/صفحه‌ی اصلی ساخته می‌شود.
- iPhone/iPad: Safari → Share → Add to Home Screen.
- Mac Safari: File → Add to Dock.

## نکته
بعد از هر تغییر در فایل‌ها، `VERSION` را در `sw.js` بالا ببر تا کاربران نسخه‌ی جدید را بگیرند.
