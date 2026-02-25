# Ordered PRO Ultra (Static + Firebase)

## تفعيل إشعارات المخزن (Push)

المشروع يعمل على GitHub Pages (Static) لذلك لا يمكن وضع REST API Key داخل الكود.
لإرسال Push حقيقي نستخدم **Cloudflare Worker** (أو أي Backend آمن) يقوم بالإرسال إلى OneSignal.

### 1) أنشئ تطبيق OneSignal Web Push
- انسخ **App ID** وضعه في: `config.js` داخل `oneSignalAppId`

### 2) أنشئ Cloudflare Worker
- انسخ كود المثال من الملف:
`cloudflare_worker_onesignal_example.js`
- ضع القيم:
  - `ONESIGNAL_APP_ID`
  - `ONESIGNAL_REST_API_KEY`

ثم انشر Worker وخذ الرابط مثل:
`https://your-worker.yourname.workers.dev`

### 3) ضع رابط الـ Worker في `config.js`
داخل:
`workerUrl: "..."`

### 4) فعّل الإذن على موبايل المخزن
افتح صفحة `warehouse.html` واضغط **تفعيل الإشعارات** ثم Allow.

> ملاحظة مهمة:
> لدينا Service Worker واحد على Root وهو `OneSignalSDKWorker.js`
> وهو يجمع بين: OneSignal Push + Offline Cache.
> لذلك تم إيقاف تسجيل `sw.js` القديم.

---

## المخزون والكمية الافتتاحية
عند إضافة صنف من الأدمن يوجد حقل **الكمية الافتتاحية**:
- يتم إنشاء/تحديث `inventory/{productCode}` بـ `onHandQty`
- ويتم تسجيل حركة في `inventory_movements` بنوع `OPENING`

## تقرير حركة مادة
في الأدمن يوجد تبويب **حركة مادة**
- اكتب رقم الموديل
- حدد من/إلى
- اضغط تحديث


## مشاكل تسجيل الدخول (حل سريع)
إذا ضغطت دخول ولم يحدث شيء:
1) افتح Console في المتصفح وتأكد لا يوجد 404 لملفات Firebase.
2) في Firebase Console → Authentication → Settings → Authorized domains أضف الدومين:
   - moayeydsede.github.io
3) بعد نجاح تسجيل الدخول لأول مرة: أنشئ صلاحيات المستخدم في Firestore:
   Collection: users / Document ID = UID / role: admin / isActive: true
