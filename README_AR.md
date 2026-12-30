# بوت AmeeroSMP على Discord

## التجهيز
1. فك ضغط الملف.
2. انسخ `.env.example` وسمّ النسخة `.env`.
3. املأ TOKEN وCLIENT_ID وGUILD_ID. لا تشارك TOKEN مع أحد.
4. املأ اختياريًا WELCOME_CHANNEL_ID وAPPLICATION_CHANNEL_ID وMC_ADDRESS.
5. افتح CMD داخل المجلد وشغّل:
   ```bash
   npm install
   npm start
   ```

## الأوامر
- `/ping` فحص البوت.
- `/ip` عنوان سيرفر ماينكرافت.
- `/rules` القوانين.
- `/announce` إعلان (يتطلب Manage Server).
- `/founder-request` طلب Founder.
- `/admin-request` طلب Admin.

## الترحيب
من Discord Developer Portal > Bot فعّل Server Members Intent.
امنح البوت View Channels وSend Messages وEmbed Links في قنوات الترحيب والطلبات.
