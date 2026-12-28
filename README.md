# توقعات تكتيكو بالعربي

منصة توقعات إحصائية لخمسة عشر دوريًا عالميًا وعربيًا، وست بطولات قارية للأندية، وكأس آسيا 2027 وتصفيات أمم أفريقيا.

- `site/` الموقع كما يراه الزائر. `engine.js` محرك التوقع، و`data/` الأرقام المحسوبة.
- `pipeline/fetch.mjs` يجلب النتائج، و`build.mjs` يحسب، و`test.mjs` يمنع نشر أرقام مكسورة.
- الموقع: https://tacticoarb.pages.dev/
- التحديث آلي أربع مرات يوميًا من `.github/workflows/update.yml`.
- لوحة الإدارة تكتب في `site/data/admin.json` برمز GitHub يملكه صاحب المستودع وحده.

المصادر: PitchAPI (نتائج 12 دوريًا ومواعيدها، عبر `functions/api/season.js`، وتُدمج في `pipeline/api.mjs`)، ويكيبيديا الإنجليزية والعربية (CC BY-SA 4.0)، openfootball (ملكية عامة)، martj42/international_results (CC0).
الخطوط: Cairo وBarlow Condensed (SIL OFL، انظر `site/fonts/LICENSE.txt`).


## النتائج المباشرة
`functions/api/live.js` دالة Cloudflare تقرأ PitchAPI بمفتاح محفوظ سرًّا باسم `FOOTBALL_KEY`، و`site/live.js` يعرضها. بلا مفتاح لا يظهر القسم. لا تضع المفتاح في المستودع.

## تحدَّ تكتيكو ونبض المباراة
- `pipeline/extras.mjs` يبني جولة اللعبة (`site/data/game.json`) والسجل (`log.json`) ومفاجأة الأسبوع (`week.json`). توقعات الجولة تُثبَّت عند فتحها.
- `site/play.js` واجهة اللعبة، و`site/more.js` النبض والسجل و«ماذا يحتاج فريقك؟»، و`site/score.js` قواعد النقاط المشتركة بين المتصفح والخادم.
- `functions/api/match.js` أحداث مباراة واحدة. `functions/api/game.js` الأسماء والتوقعات والترتيب ودوريات الأصدقاء.
- الترتيب يحتاج قاعدة Cloudflare D1 مربوطة بالمشروع باسم `DB`. الجداول تُنشأ تلقائيًا، ومن دونها تعمل اللعبة على جهاز الزائر وحده.
- لحجب اسم من الترتيب أضف معرّفه إلى `ban` في `site/data/admin.json`.
