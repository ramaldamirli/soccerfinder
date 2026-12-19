# SoccerFinder (Vercel Full-Stack + PostgreSQL)

Ödənişsiz / walletsiz, mobil-first dizaynlı Next.js (App Router) + Prisma + PostgreSQL futbol oyunu tapma platforması.

## Xüsusiyyətlər
- **Oyunlar (Matches):** 5v5–11v11 format filtrasiyası, axtarış, real-time doluluq göstəricisi, 1 toxunuşla qoşulma/çıxma.
- **Meydançalar (Pitches):** Bakı üzrə meydança kataloqu və yeni meydança əlavə etmə.
- **Hesab sistemi:** Cookie əsaslı təhlükəsiz qeydiyyat/giriş (əlavə OAuth açarına ehtiyac yoxdur).
- **Mobil-First UI:** Alt naviqasiya menyusu, toxunuş üçün uyğun düymələr, responsive kartlar.
- **Ödəniş/Wallet yoxdur:** Bütün ödəniş və balans modulları tamamilə çıxarılıb.

## Lokal işə salma
1. Paketləri yüklə:
   ```bash
   npm install
   ```
2. `.env.example` faylını `.env` kimi kopyala və PostgreSQL (`DATABASE_URL`, `DIRECT_URL`) və `SESSION_SECRET` dəyərlərini yaz.
3. Cədvəlləri bazaya yaz və ilkin məlumatları (Bakı meydançaları + demo hesab) əlavə et:
   ```bash
   npm run db:push
   npm run db:seed
   ```
4. Serveri başlat:
   ```bash
   npm run dev
   ```

## Vercel-də yayım (5 dəqiqəyə)
1. **PostgreSQL bazası yarat:** [Neon.tech](https://neon.tech) və ya [Supabase](https://supabase.com) üzərində pulsuz PostgreSQL layihəsi yarat və `DATABASE_URL` (pooled) + `DIRECT_URL` (direct) linklərini götür.
2. **GitHub-a yüklə:** Bu qovluğu yeni GitHub repozitoriyasına push et.
3. **Vercel-ə qoş:** Vercel panelində **Add New Project** → GitHub repozitoriyasını seç.
4. **Environment Variables əlavə et:**
   - `DATABASE_URL`
   - `DIRECT_URL`
   - `SESSION_SECRET` (ən azı 32 simvolluq təsadüfi mətn)
5. **Deploy** düyməsini sıx.
6. Deploy bitdikdən sonra lokal terminaldan (həmin `.env` ilə) cədvəlləri və ilkin datanı bazaya göndər:
   ```bash
   npx prisma db push
   npm run db:seed
   ```
