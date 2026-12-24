import { studio, waLink } from './content'
import { Contact } from './components/Bits'
import { Footer, Nav } from './components/Rest'
import { CalmProvider, useCalm } from './lib/hooks'
import { useTone } from './lib/tone'

/* תאריך העדכון האחרון של ההצהרה. לעדכן אחרי כל שינוי מהותי באתר. */
const UPDATED = '24 בדצמבר 2026'

function Page() {
  const { calm } = useCalm()
  useTone(calm)
  return (
    <>
      <a className="skip" href="#main">דילוג לתוכן</a>
      <Nav page="accessibility" />
      <main id="main" tabIndex={-1} className="statement" data-tone="0.968,0.96">
        <h1>הצהרת נגישות</h1>
        <p>חשוב לי שכל אחת ואחד יוכלו להשתמש באתר הזה, לקרוא על הטיפולים ולקבוע תור. ההתאמות נעשו לפי העקרונות של התקן הישראלי ת״י 5568 ושל הנחיות WCAG ברמה AA.</p>

        <h2>מה יש באתר</h2>
        <ul>
          <li>תפריט נגישות קבוע בצד המסך: הגדלת טקסט, ניגודיות גבוהה, הדגשת קישורים, ריווח טקסט ועצירת אנימציות. הבחירה נשמרת במכשיר שלך.</li>
          <li>אפשר להשתמש בכל האתר במקלדת, ויש קישור לדילוג ישר לתוכן.</li>
          <li>כותרות, טפסים, תמונות וכפתורים מסומנים לקוראי מסך.</li>
          <li>הצבעים נבדקו לניגודיות מול הרקע בכל שלב בגלילה.</li>
          <li>אם במכשיר שלך מוגדרת הפחתת תנועה, האנימציות נעצרות לבד.</li>
        </ul>

        <h2>מה עדיין מוגבל</h2>
        <ul>
          <li>הציורים המונפשים הם המחשה. הם מתוארים לקוראי מסך במשפט קצר, והמידע עצמו כתוב לידם.</li>
          <li>ציור הגבה באזור המיקרובליידינג נעשה בעכבר או באצבע. במקלדת אפשר להשתמש בכפתור ״תציירו בשבילי״.</li>
          <li>וואטסאפ ואינסטגרם נפתחים באתרים חיצוניים, והנגישות שם לא בשליטתי.</li>
        </ul>

        <h2>נתקלת בבעיה?</h2>
        <p>אפשר לפנות אליי ואטפל בזה. כדאי לציין באיזה עמוד זה קרה ובאיזה מכשיר או תוכנה השתמשת.</p>
        <p>{studio.fullName}, טלפון <a href={`tel:${studio.phone.replace('-', '')}`}><bdi>{studio.phone}</bdi></a> או <a href={waLink('היי ירין, יש לי פנייה בנושא נגישות האתר')} target="_blank" rel="noreferrer">הודעה בוואטסאפ (נפתח בחלון חדש)</a>.</p>
        <p className="statement__date">ההצהרה עודכנה ב־{UPDATED}.</p>
      </main>
      <Footer page="accessibility" />
      <Contact />
    </>
  )
}

export default function Accessibility() {
  return <CalmProvider><Page /></CalmProvider>
}
