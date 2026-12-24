/* כל התוכן של האתר במקום אחד. לשינוי מחיר, טלפון או טקסט עורכים רק כאן. */

export const studio = {
  name: 'ירין',
  fullName: 'ירין רפאל',
  tagline: 'עיצוב וטיפוח גבות',
  phone: '053-3202986',
  phoneIntl: '972533202986',
  /* למלא כשיהיו פרטים. שדה ריק לא מוצג באתר. */
  address: '',
  hours: '',
  instagram: '',
}

export type IconName = 'brow' | 'lip' | 'tint' | 'nose' | 'chin' | 'cheek' | 'neck'

export interface Service {
  id: string
  name: string
  text: string
  price: number
  icon: IconName
}

export const services: Service[] = [
  { id: 'brow', name: 'עיצוב גבות', text: 'עיצוב, מיתוח ופינצטה', price: 60, icon: 'brow' },
  { id: 'tint', name: 'צבע בגבות', text: 'צביעת גבות מקצועית', price: 10, icon: 'tint' },
  { id: 'lip', name: 'שפם', text: 'הסרת שיער בשפם', price: 10, icon: 'lip' },
  { id: 'nose', name: 'אף', text: 'הסרת שיער באף', price: 10, icon: 'nose' },
  { id: 'chin', name: 'סנטר', text: 'הסרת שיער באזור הסנטר', price: 20, icon: 'chin' },
  { id: 'cheek', name: 'פאות / לחיים', text: 'הסרת שיער באזור הפאות והלחיים', price: 20, icon: 'cheek' },
  { id: 'neck', name: 'קו סנטר', text: 'הסרת שיער בקו התחתון של הצוואר', price: 20, icon: 'neck' },
]

export const microblading = {
  id: 'microblading',
  name: 'מיקרובליידינג',
  price: 1200,
  includes: 'שני טיפולים: טיפול ראשון וטיפול השלמה',
}

export const steps = [
  { title: 'משרטטים', text: 'מודדים איפה הגבה מתחילה, איפה הקשת ואיפה היא נגמרת, לפי האף והעין שלך.' },
  { title: 'מותחים', text: 'חוט אחד עובר לאורך הגבה ומנקה את השיער שמסביב לקו שנקבע.' },
  { title: 'מדייקים', text: 'פינצטה וסירוק. כל שערה מקבלת כיוון, והקצוות נשארים רכים.' },
  { title: 'צובעים', text: 'צבע בגוון שמתאים לשיער שלך ממלא את החללים ונותן לגבה נוכחות.' },
]

export interface Work { id: string; title: string; focus: string; desk?: string }
/* focus: איזה חלק של התמונה רואים במסך צר */
export const works: Work[] = [
  { id: '07', title: 'ראש הגבה, לפני ואחרי סידור', focus: '62% 50%' },
  { id: '04', title: 'גבות בהירות שקיבלו נוכחות', focus: '84% 50%' },
  { id: '02', title: 'גבות דלילות שקיבלו קו ברור', focus: '16% 50%' },
  { id: '13', title: 'מסגרת מלאה, מבט בעיניים עצומות', focus: '96% 50%' },
  { id: '10', title: 'קשת מאוזנת בשני הצדדים', focus: '92% 50%' },
  { id: '11', title: 'מקרוב: קו הקשת והזנב', focus: '50% 40%', desk: '50% 32%' },
]

export interface FaceShape {
  id: string
  name: string
  title: string
  text: string
  /* arch: גובה הקשת, thick: עובי, drop: ירידת הזנב, peak: מיקום הקשת לאורך הגבה */
  brow: { arch: number; thick: number; drop: number; peak: number }
  /* רוחב במצח, בלחיים, בלסת, וגובה הסנטר */
  face: { brow: number; cheek: number; jaw: number; chin: number }
}

export const faceShapes: FaceShape[] = [
  { id: 'oval', name: 'אובליות', title: 'שומרים על הקו הטבעי', text: 'כמעט כל מבנה מתאים. קשת רכה ועובי מאוזן ישמרו על הפרופורציה שכבר יש.', brow: { arch: 0.1, thick: 0.15, drop: 0.13, peak: 0.6 }, face: { brow: 138, cheek: 150, jaw: 104, chin: 408 } },
  { id: 'round', name: 'עגולות', title: 'קשת גבוהה שמאריכה', text: 'קשת מוגדרת מעט יותר מושכת את המבט כלפי מעלה ומאריכה את הפנים.', brow: { arch: 0.17, thick: 0.14, drop: 0.2, peak: 0.64 }, face: { brow: 146, cheek: 170, jaw: 132, chin: 384 } },
  { id: 'square', name: 'מרובעות', title: 'קשת מעוגלת שמרככת', text: 'עיגול עדין וגבה מלאה מאזנים לסת חזקה בלי להסתיר אותה.', brow: { arch: 0.13, thick: 0.18, drop: 0.16, peak: 0.52 }, face: { brow: 156, cheek: 160, jaw: 146, chin: 392 } },
  { id: 'heart', name: 'לב', title: 'קשת נמוכה ועדינה', text: 'קו רך ולא עבה מדי מאזן מצח רחב וסנטר צר.', brow: { arch: 0.07, thick: 0.125, drop: 0.12, peak: 0.55 }, face: { brow: 162, cheek: 154, jaw: 84, chin: 410 } },
  { id: 'long', name: 'ארוכות', title: 'גבה ישרה שמרחיבה', text: 'קו אופקי וזנב ארוך מוסיפים רוחב ומקצרים את הפנים.', brow: { arch: 0.03, thick: 0.155, drop: 0.07, peak: 0.6 }, face: { brow: 130, cheek: 136, jaw: 108, chin: 436 } },
]

export const healing = [
  { when: 'טיפול ראשון', text: 'שרטוט, אישור שלך על הצורה, בחירת גוון וציור השערות.' },
  { when: 'השבוע הראשון', text: 'הצבע נראה כהה מהתוצאה הסופית. קילוף קל הוא חלק מההחלמה, ולא נוגעים בו.' },
  { when: 'בדרך כלל אחרי 4 עד 6 שבועות', text: 'טיפול השלמה: ממלאים שערות שלא נקלטו ומאזנים את הסימטריה.' },
]

export const faq = [
  { q: 'מה כולל עיצוב גבות?', a: 'עיצוב, מיתוח ופינצטה, ב־60 ₪. אפשר להוסיף צבע לגבות ב־10 ₪ נוספים.' },
  { q: 'למה במיקרובליידינג צריך שני טיפולים?', a: 'חלק מהפיגמנט דוהה בזמן ההחלמה. בטיפול ההשלמה ממלאים שערות שלא נקלטו, מחזקים את הגוון ומאזנים את הסימטריה. שני הטיפולים כלולים במחיר של 1,200 ₪.' },
  { q: 'כמה זמן מיקרובליידינג מחזיק?', a: 'בדרך כלל בין שנה לשנתיים. זה תלוי בסוג העור, בחשיפה לשמש ובטיפוח. בעור שמן הצבע נוטה לדהות מהר יותר.' },
  { q: 'איך מתכוננים למיקרובליידינג?', a: 'בשבוע שלפני לא מורטים ולא מעצבים את הגבות, ונמנעים משיזוף. ביום הטיפול לא שותים אלכוהול. אם יש שימוש ברטינול, בחומצות או בתרופות קבועות, חשוב לספר מראש.' },
  { q: 'ממה נמנעים אחרי מיקרובליידינג?', a: 'בשבוע הראשון לא מרטיבים את הגבות, לא מתאפרים עליהן ולא מקלפים. נמנעים גם מבריכה, ים, סאונה ואימון מזיע. ההנחיה הקובעת היא זו שתקבלי בסטודיו.' },
  { q: 'למי מיקרובליידינג לא מתאים?', a: 'לא עושים בהיריון. בהנקה, בנטייה לצלקות, במחלת עור פעילה באזור או בטיפול תרופתי קבוע צריך להתייעץ קודם עם רופא או רופאה.' },
]

/* ביקורות אמיתיות בלבד. כשיהיו, מוסיפים כאן והאזור יופיע באתר לבד. */
export const reviews: { name: string; text: string }[] = []

export const waLink = (text: string) => `https://wa.me/${studio.phoneIntl}?text=${encodeURIComponent(text)}`
