# SHELLS RIOT
لعبة إطلاق نار كوميدية ثلاثية الأبعاد في المتصفح، بأسلحة الخرطوش فقط (Three.js).

## الاستوديو
SMART COOKING™ — Made by Pablo with love MP001293 ✌

## أين تجد كل شيء
| المجلد | محتواه |
|---|---|
| `weapons/<اسم السلاح>` | كود السلاح ونموذجه وأصواته (`shared` للمشترك) |
| `characters/<اسم الشخصية>` | كود الشخصية ونموذجها (`shared` للجسم والحركة والبوتات) |
| `maps/<اسم الخريطة>` | الخرائط والحانة |
| `modes` | أطوار اللعب |
| `core` | المحرك والتحميل والأطوار |
| `ui` | القائمة والمتجر والأزرار والتصميم |

## كيف تضيف شيئاً جديداً
- **سلاح:** مجلد في `weapons/` فيه `weapon.js` ونموذجه، ثم أضف مساره إلى قائمة `FILES` في `core/boot.js`. طريقة حمله في `characters/shared/poses.js`، ونموذجه يُحمَّل في `core/main.js`.
- **شخصية:** مجلد في `characters/` فيه `character.js` ونموذجها، ثم المسار في `core/boot.js`، وشكلها وحركتها في `characters/shared/switch.js`.
- **خريطة:** مجلد في `maps/` فيه `map.js` والنموذج، ثم المسار في `core/boot.js`، وتحميلها في `core/main.js`.
- أضف كل ملف أصول جديد إلى قائمة `FALLBACK` في `core/loader.js`.

## التحكم
- **اللمس:** العصا للحركة، والسحب للنظر، والأزرار على الشاشة (ترتيبها من SETTINGS ثم EDIT BUTTONS).
- **الكمبيوتر:** WASD، الماوس للنظر والإطلاق، Space قفز، R تلقيم، Q رمي، F المطرقة، E الرخ، V المنظور، M القائمة.

## حقوق أصحاب النماذج (Credits)
- CQB Arena Setup — remyli (CC BY 4.0)
- [Low Poly Tavern Interior](https://sketchfab.com/3d-models/low-poly-tavern-interior-5a71f5639df14b7bb6a67cab93d22079) — i.we.d, CC BY 4.0 (reduced)
- [Jar & Glass Vessel Pack](https://sketchfab.com/3d-models/jar-glass-vessel-pack-40-base-meshes-free-24eb23b0f42047269aa254a97c3407d6) — HS, CC BY 4.0 (simplified)
- [Snow Arena TDM Shooting Map](https://sketchfab.com/3d-models/snow-arena-tdm-shooting-map-f97cf4d37f594e8880a7ec0d44d8ba9c) — 00amza, CC BY 4.0 (textures resized)
- Toy Hammer — DrKryzel (CC BY 4.0)
- Chess Board — Anthony Yanez (CC BY 4.0)
- Chess King — Amresh08_x_y_z (CC BY 4.0)
- [Ps1 Shotgun](https://sketchfab.com/borymaster3) — LL, CC BY 4.0
- Knight rig and animation: Marrow by bxzex (marrowrig.com)

## الترخيص
جميع الحقوق محفوظة، ما عدا الأصول المستوردة فهي لأصحابها. التفاصيل في ملف LICENSE.
