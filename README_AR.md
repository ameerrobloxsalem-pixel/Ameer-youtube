# بوت Ameer_youtube — AmeeroSMP

بوت Discord باستخدام JavaScript وdiscord.js v14.

## المميزات
- ترحيب تلقائي عند دخول عضو جديد.
- رسالة مغادرة عند خروج عضو.
- أوامر: `/ping`, `/ip`, `/rules`, `/ranks`, `/server`.
- إعلان عبر `/announce` للمستخدمين الذين لديهم صلاحية Manage Server.
- استقبال طلبات Founder وAdmin عبر `/founder-request` و`/admin-request`.

## متغيرات الاستضافة المطلوبة

أضف هذه القيم في Railway > مشروعك > Variables:

| Variable | المطلوب | الوصف |
|---|---|---|
| `TOKEN` | نعم | Bot Token من Discord Developer Portal |
| `CLIENT_ID` | نعم | Application ID |
| `GUILD_ID` | نعم | Server ID لسيرفر Discord |
| `WELCOME_CHANNEL_ID` | اختياري | معرّف قناة الترحيب |
| `GOODBYE_CHANNEL_ID` | اختياري | معرّف قناة المغادرة |
| `APPLICATION_CHANNEL_ID` | اختياري | معرّف قناة طلبات الرتب |
| `MC_ADDRESS` | اختياري | عنوان سيرفر Minecraft |
| `SERVER_RULES` | اختياري | قوانين السيرفر، ويمكن فصلها بأسطر جديدة |

## تشغيل Railway
- اربط مستودع GitHub هذا بمشروع Railway.
- Build Command: اتركه فارغاً أو استخدم `npm install`.
- Start Command: `npm start`.
- يحتاج البوت Node.js 20 أو أحدث؛ Railway يقرأ `package.json` ويثبت المكتبات تلقائياً.

## إعداد Discord
1. من Discord Developer Portal > Bot، فعّل **Server Members Intent** ضمن Privileged Gateway Intents.
2. ادعُ البوت إلى السيرفر باستخدام OAuth2 scopes: `bot` و`applications.commands`.
3. امنحه View Channels وSend Messages وEmbed Links في قنوات الترحيب والمغادرة والطلبات.
4. تأكد أن البوت يستطيع مشاهدة القنوات التي وضعت معرّفاتها في المتغيرات.

## ملاحظات الأمان
- لا ترفع ملف `.env` أو Bot Token إلى GitHub.
- أضف الأسرار في Railway Variables فقط.
- إذا انكشف التوكن، أعد ضبطه من Discord Developer Portal فوراً.
- لا يمكن إرسال الترحيب أو المغادرة حتى تضبط معرّف القناة المناسب.
