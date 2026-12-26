# توقعات تكتيكو بالعربي

منصة توقعات إحصائية لخمسة عشر دوريًا عالميًا وعربيًا، وست بطولات قارية للأندية، وكأس آسيا 2027 وتصفيات أمم أفريقيا.

- `site/` الموقع كما يراه الزائر. `engine.js` محرك التوقع، و`data/` الأرقام المحسوبة.
- `pipeline/fetch.mjs` يجلب النتائج، و`build.mjs` يحسب، و`test.mjs` يمنع نشر أرقام مكسورة.
- الموقع: https://ziedazzabi.github.io/tactico-ar/
- التحديث آلي أربع مرات يوميًا من `.github/workflows/update.yml`.
- لوحة الإدارة تكتب في `site/data/admin.json` برمز GitHub يملكه صاحب المستودع وحده.

المصادر: ويكيبيديا الإنجليزية والعربية (CC BY-SA 4.0)، openfootball (ملكية عامة)، martj42/international_results (CC0).
الخطوط: Cairo وBarlow Condensed (SIL OFL، انظر `site/fonts/LICENSE.txt`).

