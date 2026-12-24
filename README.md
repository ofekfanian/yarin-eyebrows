# האתר של ירין רפאל, עיצוב וטיפוח גבות

React + TypeScript + Vite. אנימציות: `motion` ומנוע ציור גבות על canvas.

```bash
npm install
npm run dev      # פיתוח
npm run build    # גרסה להעלאה, נוצרת בתיקייה dist
```

## איפה משנים מה
- **טקסטים, מחירים, טלפון, כתובת, שעות, אינסטגרם, ביקורות:** `src/content.ts`. שדה ריק לא מוצג באתר.
- **דף הקורסים:** `src/courses-content.ts`. מחיר, משך, מועד, קבוצה, ערכה ותעודה נמצאים בשדות `facts` של כל קורס, ומופיעים באתר רק אחרי שממלאים אותם.
- **צבעים:** כל האתר הוא גוון אחד, `HUE` בקובץ `src/lib/tone.ts`. כמה בהיר או כהה כל אזור נקבע ב-`data-tone="התחלה,סוף"` על האזור (0 כהה, 1 בהיר).
- **הכפתור הזוהר:** `src/components/ui/shiny-button.tsx`.
- **מנוע הגבות** (צפיפות, זוויות, אורך שערה): `src/lib/brow.ts`.
- **תמונות:** `public/images`. לכל זוג יש `-before` ו-`-after` באותו גודל ובאותו יישור.

## האתר באוויר
https://ofekfanian.com/yarin-eyebrows/

כל `git push` לענף `main` בונה ומעלה את האתר לבד (GitHub Actions). כשיהיה דומיין משלה, משנים את `VITE_SITE` בקובץ `.env`.
