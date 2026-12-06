"""Builds the static sub-pages: product pages, legal pages, 404, sitemap.xml and robots.txt.

Run: python3 _build/pages.py   (after _build/illus.py has produced _build/out/*.svg)
Copy rules: only facts that already appear on the site or general industry knowledge.
No paper bags anywhere. No "4 sides" printing. Lamination, not BOPP.
"""
import os, json, re, sys
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, '_build'))
from legal_content import ACC, PRIV  # noqa: E402
from content import GUIDES, INDUSTRIES  # noqa: E402
from guides_more import MORE_GUIDES  # noqa: E402
from guides_research import RESEARCH_GUIDES  # noqa: E402
GUIDES = GUIDES + MORE_GUIDES + RESEARCH_GUIDES

SITE = 'https://www.galmit.co.il'
CSS_V = '93'
TODAY = date.today().isoformat()
PHONE_HREF = 'tel:+97286167890'
PHONE = '08-6167890'
MAIL = 'bags@pashutyarok.co.il'
WA = 'https://wa.me/97286167890?text='

from urllib.parse import quote


def svg(name, strip=False):
    s = open(os.path.join(ROOT, '_build', 'out', name + '.svg'), encoding='utf-8').read()
    if strip:
        s = re.sub(r'<path class="il-lead"[^>]*/>', '', s)
        s = re.sub(r'<circle class="il-dot"[^>]*/>', '', s)
        s = re.sub(r'<g class="il-mark"[^>]*>.*?</g>', '', s, flags=re.S)
    return s


PRODUCTS = [
    dict(slug='big-bag', photos=['faran-loader', 'madgar-rows', 'alman-sand-rows', 'faran-forklift', 'madgar-gravel', 'alman-closeup'], key='bulk', short='ביג בג', tile='tile-bulk', art='bulk', strip=True,
         title='ביג בג: שקי ענק לתעשייה בהתאמה אישית | חמו גלמית',
         h1='ביג בג (שקי ענק FIBC) בהתאמה אישית',
         desc='ביג בג (שקי ענק FIBC) לאריזה ולשינוע של חומרים בתפזורת. מידה, מבנה, פיות מילוי וריקון, בד לבן או בצבע, הגנת UV מובנית והדפסה. עיצוב גרפי בחינם.',
         lead='שקי ענק לאריזה, לאחסון ולשינוע של חומרים בכמויות גדולות. כל שק נבנה לפי הקו שלכם, עד התפר האחרון: מידה, מבנה, פיות, צבע הבד והדפסה. ואת הגרפיקה אנחנו מעצבים בחינם.',
         sections=[
             ('מה זה ביג בג?', '''<p>ביג בג, שנקרא גם שק ענק או FIBC (Flexible Intermediate Bulk Container), הוא שק גדול מפוליפרופילן ארוג עם לולאות הרמה. הוא מיועד לאריזה, לאחסון ולשינוע של חומרים בתפזורת: ממלאים אותו מלמעלה, מרימים אותו במלגזה או בעגורן בעזרת הלולאות, ומרוקנים אותו כשמגיעים ליעד.</p>
<p>בזכות הגודל שלו, ביג בג אחד מחליף עשרות שקים קטנים. זה חוסך זמן מילוי, חוסך מקום על המשטח ומקל על ההעמסה והפריקה במפעל.</p>'''),
             ('מה מתאימים בשק', 'SPEC'),
             ('איך בוחרים ביג בג נכון', '''<p>הנתון הראשון שצריך לדעת הוא העומס שהשק צריך לשאת, שנקרא SWL (Safe Working Load). זה המשקל המרבי שמותר להעמיס על השק בשימוש רגיל. לצדו מקובל להגדיר מקדם בטיחות: בתעשייה נהוג יחס של 5:1 לשק לשימוש חד־פעמי ו-6:1 לשק שמיועד לשימוש חוזר.</p>
<p>אחרי העומס בוחרים את המבנה: איך ממלאים (פתח פתוח או פיית מילוי), איך מרוקנים (פיית ריקון בתחתית או בלי), ואיפה השק יאוחסן. שק שעומד בחוץ לאורך זמן צריך הגנת UV, ושק לחומרים עדינים צריך בד ותפרים שמתאימים להם.</p>
<p>לא חייבים להגיע עם כל הנתונים. ספרו לנו מה אתם אורזים, באיזו כמות ואיך השק ימולא, ונגדיר יחד את המפרט המדויק.</p>'''),
             ('למי זה מתאים', '''<ul class="pg-uses"><li>טחנות קמח ומפעלי מזון</li><li>סוכר ומלח</li><li>גרגרים, זרעים ומספוא</li><li>חול וחומרי בנייה</li><li>כל מפעל שמשנע חומרים בתפזורת</li></ul>'''),
         ],
         spec=[('מידה ומבנה', 'בהתאמה אישית, לפי החומר, הכמות ומקום האחסון'),
               ('פיית מילוי', 'עם או בלי, לפי קו המילוי'),
               ('פיית ריקון', 'עם או בלי, לפי אופן הפריקה'),
               ('בד', 'פוליפרופילן ארוג, לא ממוחזר'),
               ('צבע הבד', 'לבן או בצבע'),
               ('הגנת UV', 'כלולה בכל ביג בג'),
               ('הדפסה', 'הדפסה איכותית על השק, לפי הגרפיקה שלכם'),
               ('עיצוב גרפי', 'בחינם')],
         faq=[('מה ההבדל בין ביג בג לשק רגיל?', 'ביג בג נועד לכמויות גדולות ומורם במלגזה או בעגורן בעזרת לולאות. שק רגיל נועד לכמויות קטנות שמרימים ביד. אם אתם אורזים בתפזורת, ביג בג חוסך זמן ומקום.'),
              ('אפשר להזמין ביג בג בצבע?', 'כן. הבד הסטנדרטי לבן, ואפשר להזמין גם בד בצבע. בד צבעוני מעלה את המחיר ודורש כמות מינימום. את העיצוב הגרפי לשק אנחנו עושים בחינם.'),
              ('האם יש בביג בג הגנת UV?', 'בביג בג הגנת UV היא חובה, והיא כלולה בכל שק שלנו. השמש מחלישה את הבד, ובישראל שקים עומדים בחוץ הרבה זמן.'),
              ('יש ביג בג במלאי?', 'חלק ממידות הביג בג זמינות במלאי השוטף. שקים בהתאמה אישית מייצרים לפי הזמנה, ונתאם איתכם כמויות ולוחות זמנים.')]),

    dict(slug='valve-bags', key='valve', short='שקי פייה', tile='tile-valve', art='valve-flat',
         title='שקי פייה (Valve) למילוי במכונה | חמו גלמית',
         h1='שקי פייה למילוי במכונה',
         desc='שקי פייה (Valve) מבד ארוג לא ממוחזר, עם תחתית מרובעת שעומדת יציב על המשטח. מילוי מהיר ונקי במכונה, הדפסה איכותית ואפשרות ללמינציה.',
         lead='שקי פייה (Valve) למילוי מהיר ונקי במכונה. תחתית מרובעת שעומדת יציב על המשטח, בד ארוג לא ממוחזר, והדפסה איכותית עם אפשרות ללמינציה.',
         sections=[
             ('מה זה שק פייה?', '''<p>שק פייה הוא שק סגור עם פתח קטן בפינה העליונה, שנקרא פייה (Valve). מכונת המילוי מזריקה את החומר דרך הפייה, ואחרי המילוי הפייה נסגרת, כך שלא צריך לתפור או להדביק את השק.</p>
<p>בגלל זה שקי פייה מתאימים במיוחד לקווי מילוי אוטומטיים של אבקות וחומרים דקים: המילוי מהיר, יש פחות אבק סביב המכונה, והשק יוצא סגור ומסודר.</p>'''),
             ('מה מתאימים בשק', 'SPEC'),
             ('למה תחתית מרובעת?', '''<p>שק עם תחתית מרובעת מקבל צורה של קופסה אחרי המילוי. הוא עומד יציב, נערם בצורה ישרה על המשטח ומנצל את המקום טוב יותר. זה גם נראה טוב יותר על המדף ובמחסן של הלקוח, וזה מקום טוב להדפסה ברורה של המותג.</p>'''),
             ('למי זה מתאים', '''<ul class="pg-uses"><li>קמח ואבקות</li><li>סוכר ומלח</li><li>חול וחומרי בנייה</li><li>מפעלים עם קו מילוי במכונה</li></ul>'''),
         ],
         spec=[('מבנה', 'שק סגור עם פיית מילוי ותחתית מרובעת'),
               ('בד', 'בד ארוג, לא ממוחזר'),
               ('מידות', 'מגוון מידות, לפי המשקל שאתם ממלאים'),
               ('הדפסה', 'הדפסה איכותית על השק'),
               ('למינציה', 'אופציונלית: שכבת ציפוי מודפסת למראה חד וצבעוני'),
               ('עיצוב גרפי', 'בחינם')],
         faq=[('מה ההבדל בין שק פייה לשק פתוח?', 'שק פתוח ממלאים מלמעלה וסוגרים בתפירה. שק פייה מגיע סגור, ממלאים אותו דרך הפייה במכונה, והוא נסגר בלי תפירה. זה מהיר ונקי יותר בקו מילוי אוטומטי.'),
              ('מה זו למינציה?', 'שכבת ציפוי מודפסת על השק. היא נותנת לגרפיקה מראה חד, צבעוני ובולט, ומתאימה כשהשק נמכר או מוצג ללקוח הסופי.'),
              ('באילו מידות יש שקי פייה?', 'שקי הפייה מגיעים במגוון מידות. ספרו לנו כמה ממלאים בכל שק ובאיזו מכונה, ונתאים את המידה.')]),

    dict(slug='pp-woven-bags', photos=['faran-sacks', 'madgar-sacks', 'faran-pair'], key='pp', short='שקי פוליפרופילן', tile='tile-pp', art='pp',
         title='שקי פוליפרופילן ארוג (שקי רפיה) בכל גודל | חמו גלמית',
         h1='שקי פוליפרופילן ארוג',
         desc='שקי פוליפרופילן ארוג (שקי רפיה, שקי PP) במגוון מידות ומשקלים, לתבואה, מספוא, זרעים, חול וסוכר. הדפסה איכותית ואפשרות ללמינציה מודפסת.',
         lead='שקים ארוגים מפוליפרופילן לאריזה ולשינוע של חומרים בכמויות קטנות יותר. מגוון מידות ומשקלים, הדפסה איכותית ואפשרות ללמינציה מודפסת.',
         sections=[
             ('מה זה שק פוליפרופילן ארוג?', '''<p>שק פוליפרופילן ארוג, שנקרא גם שק רפיה או שק PP, עשוי סרטים דקים של פוליפרופילן שנארגים לבד. הבד חזק ביחס למשקל שלו, עמיד בקריעה, ומתאים לחומרים גרגיריים ולשימוש יומיומי במפעל, בשדה ובמחסן.</p>
<p>אלה השקים שרואים בכל מקום: בשקי תבואה, מספוא, זרעים, חול וסוכר. הם קלים לטיפול ביד, נערמים היטב ומחזיקים מעמד גם בשינוע.</p>'''),
             ('מה מתאימים בשק', 'SPEC'),
             ('איך בוחרים את השק הנכון', '''<p>מתחילים מהחומר ומהמשקל שממלאים בכל שק. לפי זה קובעים את המידה ואת משקל הבד. אחר כך מחליטים על המראה: הדפסה רגילה לשק שמשמש בתוך המפעל, או למינציה מודפסת לשק שנמכר ללקוח ומוצג על המדף.</p>'''),
             ('למי זה מתאים', '''<ul class="pg-uses"><li>תבואה וגרגרים</li><li>זרעים ומספוא</li><li>סוכר ומלח</li><li>חול וחומרי בנייה</li><li>חקלאות ומשקים</li></ul>'''),
         ],
         spec=[('בד', 'פוליפרופילן ארוג'),
               ('מידות', 'מגוון מידות לפי צורכי הלקוח'),
               ('משקלים', 'מגוון משקלים'),
               ('הדפסה', 'הדפסה איכותית על השק'),
               ('למינציה', 'אופציונלית: למינציה מודפסת למראה חד וצבעוני'),
               ('עיצוב גרפי', 'בחינם')],
         faq=[('שק רפיה ושק פוליפרופילן זה אותו דבר?', 'כן. שק רפיה, שק PP ושק פוליפרופילן ארוג הם שמות שונים לאותו סוג שק, שעשוי בד ארוג מסרטי פוליפרופילן.'),
              ('אפשר להדפיס לוגו על השק?', 'כן. אנחנו מדפיסים לפי הגרפיקה שלכם, ואם אין לכם גרפיקה מוכנה, הצוות יעצב אותה בחינם. אפשר להוסיף למינציה מודפסת למראה חד וצבעוני.'),
              ('מה ההבדל בין שק פוליפרופילן לביג בג?', 'שק פוליפרופילן נועד לכמויות קטנות יותר שמרימים ביד. ביג בג נועד לכמויות גדולות ומורם במלגזה או בעגורן.')]),

    dict(slug='charcoal-bags', key='coal', short='שקי פחם', tile='tile-coal', art='coal', strip=True,
         title='שקי פחם עם ידית ושקי פחם מודפסים | חמו גלמית',
         h1='שקי פחם עם ידית',
         desc='שקי פחם במגוון מידות ומשקלים, זמינים במלאי השוטף. ידית אחיזה בשקים עד 4 ק״ג וגרפיקה בעיצוב אישי בלי עלות.',
         lead='שקי פחם במגוון מידות, למשקלים שונים, זמינים במלאי השוטף. ידית אחיזה בשקים עד 4 ק״ג, וגרפיקה בעיצוב אישי בלי עלות.',
         sections=[
             ('שק פחם שנוח לקחת', '''<p>שק פחם צריך להחזיק את הפחם בלי להיקרע, להיות נוח לסחיבה ולהיראות טוב על המדף. בשקים עד 4 ק״ג יש ידית אחיזה, כך שהלקוח מרים את השק ביד אחת ישר מהמדף לרכב.</p>
<p>השקים זמינים במגוון מידות במלאי השוטף, כך שאפשר להתחיל לעבוד מהר ולהזמין שוב בלי לחכות.</p>'''),
             ('מה מתאימים בשק', 'SPEC'),
             ('המותג שלכם על השק', '''<p>שק הפחם הוא מה שהלקוח רואה בחנות. שלחו לנו לוגו או סקיצה, והצוות יעצב את הגרפיקה לשק בלי עלות. מקבלים שק שנראה מקצועי ומזוהה עם המותג שלכם.</p>'''),
             ('למי זה מתאים', '''<ul class="pg-uses"><li>יצרני ומשווקי פחם</li><li>מותגים פרטיים של רשתות וחנויות</li><li>משווקים שצריכים כמה משקלים במקביל</li></ul>'''),
         ],
         spec=[('מידות', 'מגוון מידות במלאי, למשקלים שונים'),
               ('ידית אחיזה', 'בשקים עד 4 ק״ג'),
               ('הדפסה', 'הדפסה איכותית על השק'),
               ('עיצוב גרפי', 'בעיצוב אישי, בלי עלות'),
               ('זמינות', 'מלאי שוטף')],
         faq=[('אילו משקלים יש?', 'שקי הפחם מגיעים במגוון מידות למשקלים שונים. בשקים עד 4 ק״ג יש ידית אחיזה. ספרו לנו אילו משקלים אתם משווקים ונתאים.'),
              ('אפשר להדפיס את הלוגו שלנו?', 'כן, והעיצוב עלינו בלי עלות. שלחו לוגו או סקיצה והצוות יכין גרפיקה לשק.'),
              ('השקים זמינים מיד?', 'שקי הפחם זמינים במגוון מידות במלאי השוטף. שקים מודפסים בעיצוב אישי מתאמים לפי הזמנה.')]),

    dict(slug='sewing-thread', key='thread', short='חוטי תפירה', tile='tile-thread', art='thread',
         title='חוט תפירה לשקים ולמכונות סגירה | חמו גלמית',
         h1='חוטי תפירה לסגירת שקים',
         desc='חוטי פוליאתילן לתפירה ולסגירה של שקים, למכונות תפירה ידניות ואוטומטיות. מגוון משקלים במלאי וצבעים שונים לפי הזמנה.',
         lead='חוטי פוליאתילן לתפירה ולסגירה של שקים, למכונות ידניות ואוטומטיות. מגוון משקלים במלאי, וצבעים שונים לפי הזמנה.',
         sections=[
             ('החוט שסוגר את העבודה', '''<p>אחרי המילוי, שקים פתוחים נסגרים בתפירה. חוט טוב נתפר בלי להיקרע, לא נתקע במכונה ומחזיק את השק סגור לאורך כל השינוע. חוט חלש עוצר את הקו ופותח שקים בדרך.</p>
<p>חוטי הפוליאתילן שלנו מתאימים למכונות תפירה ידניות (ניידות) ולמכונות סגירה אוטומטיות בקו המילוי.</p>'''),
             ('מה אפשר לבחור', 'SPEC'),
             ('למי זה מתאים', '''<ul class="pg-uses"><li>מפעלים שסוגרים שקים בתפירה</li><li>קווי מילוי עם מכונת סגירה אוטומטית</li><li>עבודה עם מכונת תפירה ידנית</li></ul>'''),
         ],
         spec=[('חומר', 'פוליאתילן'),
               ('מכונות', 'מכונות תפירה ידניות ואוטומטיות'),
               ('משקלים', 'מגוון משקלים במלאי'),
               ('צבעים', 'צבעים שונים לפי הזמנה')],
         faq=[('לאיזו מכונה החוט מתאים?', 'למכונות תפירה ידניות ולמכונות סגירה אוטומטיות. ספרו לנו באיזו מכונה אתם עובדים ונתאים את משקל החוט.'),
              ('אפשר להזמין חוט בצבע?', 'כן, צבעים שונים לפי הזמנה. צבע חוט שונה עוזר לפעמים להבחין בין מוצרים בקו.'),
              ('החוטים קיימים במלאי?', 'כן, חוטי התפירה קיימים במלאי במגוון משקלים.')]),

    dict(slug='printing', photos=['alman-closeup', 'madgar-gravel', 'faran-pair', 'faran-sacks', 'madgar-sacks', 'madgar-rows'], key=None, short='הדפסה ועיצוב', tile='tile-bulk', art='print',
         title='שקים מודפסים עם לוגו ועיצוב גרפי בחינם | חמו גלמית',
         h1='הדפסה על שקים ועיצוב גרפי בחינם',
         desc='שקים מודפסים עם הלוגו שלכם: הדפסה איכותית על ביג בג, שקי פייה ושקי פחם, אפשרות ללמינציה, ועיצוב גרפי בחינם. הזמנה דחופה? מדפיסים כאן בארץ.',
         lead='השק הוא חלק מהמותג שלכם. אנחנו מעצבים את הגרפיקה בחינם, מדפיסים באיכות גבוהה עם אפשרות ללמינציה, ובמקרה דחוף מדפיסים כאן בארץ.',
         sections=[
             ('עיצוב גרפי בחינם', '''<p>שלחו לוגו או סקיצה, והצוות יעצב את הגרפיקה לשק בלי עלות. אין לכם גרפיקה בכלל? גם זה בסדר: נבנה יחד משהו פשוט וברור שמתאים למוצר. השירות מתאים לביג בג, לשקי פייה ולשקי פחם.</p>'''),
             ('הדפסה איכותית ולמינציה', '''<p>ההדפסה נעשית לפי הגרפיקה שאושרה, כך שהשק יוצא נקי וברור. בשקי פייה ובשקי פוליפרופילן אפשר להוסיף למינציה: שכבת ציפוי מודפסת שנותנת לשק מראה חד, צבעוני ובולט על המדף.</p>'''),
             ('הזמנה דחופה? מדפיסים בארץ', '''<p>ההזמנה מתעכבת או שצריך משהו דחוף? יש לנו מדפסת כאן בארץ, כך שלא צריך לחכות למשלוח. זה פתרון מהיר שמגשר על הזמן עד שההזמנה המלאה מגיעה.</p>'''),
             ('איך זה עובד', '''<ol class="pg-steps"><li><strong>שולחים לוגו או סקיצה.</strong> בוואטסאפ, במייל או בטופס.</li><li><strong>אנחנו מעצבים.</strong> הצוות מכין גרפיקה לשק, בחינם.</li><li><strong>מאשרים.</strong> רואים את העיצוב ומבקשים שינויים אם צריך.</li><li><strong>מדפיסים ומספקים.</strong> מתאמים כמויות ולוחות זמנים.</li></ol>'''),
         ],
         spec=None,
         faq=[('כמה עולה העיצוב הגרפי?', 'העיצוב הגרפי לשק הוא בחינם.'),
              ('מה צריך לשלוח כדי להתחיל?', 'לוגו או סקיצה, וסוג השק שאתם צריכים. אם יש לכם הנחיות מיתוג, צרפו אותן.'),
              ('מה זו למינציה?', 'שכבת ציפוי מודפסת על השק שנותנת לגרפיקה מראה חד, צבעוני ובולט. היא מתאימה במיוחד לשק שנמכר ומוצג ללקוח הסופי.'),
              ('מה עושים כשההזמנה מתעכבת?', 'יש לנו מדפסת כאן בארץ. אם ההזמנה מתעכבת או שצריך משהו דחוף, אפשר להדפיס כאן בלי לחכות למשלוח.')]),
]

# ---------------------------------------------------------------- shared chrome
ORG = {
    "@type": ["Organization", "LocalBusiness"],
    "@id": SITE + "/#org",
    "name": "חמו גלמית בע״מ",
    "alternateName": ["חמו גלמית", "גלמית אריזות"],
    "url": SITE + "/",
    "logo": SITE + "/assets/brand/logo.png",
    "image": SITE + "/assets/brand/og.jpg?v=2",
    "description": "ייצור, ייבוא ושיווק של אריזות לתעשייה: ביג בג, שקי פייה, שקי פוליפרופילן, שקי פחם וחוטי תפירה.",
    "telephone": "+972-8-6167890",
    "email": MAIL,
    "address": {"@type": "PostalAddress", "streetAddress": "רחוב אסיף, אזור התעשייה באר טוביה",
                "addressLocality": "באר טוביה", "addressCountry": "IL"},
    "areaServed": "IL",
}


def head(title, desc, path, extra_ld=None, robots='index, follow'):
    url = SITE + path
    ld = [json.dumps(x, ensure_ascii=False) for x in (extra_ld or [])]
    ld_html = ''.join(f'\n<script type="application/ld+json">{x}</script>' for x in ld)
    return f'''<!doctype html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="robots" content="{robots}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:locale" content="he_IL">
<meta property="og:site_name" content="חמו גלמית אריזות">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}/assets/brand/og.jpg?v=2">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#c9dff0">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/assets/brand/favicon.svg?v=2" type="image/svg+xml">
<link rel="icon" href="/assets/brand/icon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/telaviv-brutalist-bold.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/telaviv-modernist.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/fonts.css?v=62">
<link rel="stylesheet" href="/css/main.css?v={CSS_V}">
<link rel="stylesheet" href="/css/pages.css?v={CSS_V}">
<link rel="stylesheet" href="/css/v2.css?v={CSS_V}">{ld_html}
<script defer src="/_vercel/insights/script.js"></script>
</head>
<body class="pg">
<a class="skip" href="#main">דלגו לתוכן</a>
<header class="pg-top">
  <div class="wrap pg-top__in">
    <a class="pg-brand" href="/" aria-label="חמו גלמית בע״מ, לעמוד הבית"><span class="logo logo--arizot" aria-hidden="true"></span></a>
    <nav class="pg-nav" aria-label="ניווט ראשי">
      <ul>
        <li><a href="/#products">מוצרים</a></li>
        <li><a href="/printing">הדפסה ועיצוב</a></li>
        <li><a href="/guides">מדריכים</a></li>
        <li><a href="/build-your-bag">בנו שק</a></li>
        <li><a href="/#faq">שאלות</a></li>
      </ul>
    </nav>
    <div class="pg-top__act">
      <a class="pg-phone" href="{PHONE_HREF}"><span class="sr-only">טלפון: </span><bdi dir="ltr">{PHONE}</bdi></a>
      <a class="btn btn--small btn--light" href="/#contact">דברו איתנו</a>
    </div>
  </div>
</header>
'''


def foot():
    prods = ''.join(f'<li><a href="/{p["slug"]}">{p["short"]}</a></li>' for p in PRODUCTS)
    more = ''.join(f'<li><a href="/{p["slug"]}">{p["short"]}</a></li>' for p in INDUSTRIES + GUIDES)
    return f'''<footer class="pg-foot">
  <div class="wrap pg-foot__grid">
    <div>
      <span class="logo logo--tagline" role="img" aria-label="חמו גלמית בע״מ, חושבים מחוץ לקופסה"></span>
    </div>
    <nav aria-label="מוצרים"><p class="pg-foot__h">מוצרים</p><ul>{prods}</ul></nav>
    <nav aria-label="מדריכים ותעשיות"><p class="pg-foot__h">מדריכים ותעשיות</p><ul>{more}</ul></nav>
    <div>
      <p class="pg-foot__h">יצירת קשר</p>
      <ul>
        <li><a href="{PHONE_HREF}"><bdi dir="ltr">{PHONE}</bdi></a></li>
        <li><a href="mailto:{MAIL}"><bdi dir="ltr">{MAIL}</bdi></a></li>
        <li>אזור התעשייה באר טוביה</li>
      </ul>
    </div>
  </div>
  <div class="wrap pg-foot__legal">
    <p>© חמו גלמית בע״מ</p>
    <p><a href="/accessibility">הצהרת נגישות</a> · <a href="/privacy">מדיניות פרטיות</a></p>
    <p>האיורים להמחשה בלבד ואינם מפרט טכני.</p>
  </div>
</footer>
<script src="/js/typeset.js?v=1" defer></script>
</body>
</html>
'''


ALMAN = 'אסעד אלמן ברזל וחומרי בניין'
FARAN = 'א.א פראן, כפר מעיליא'
MADGAR = 'מדגר, הבית לקבלן'
FIELD = {
    'alman-sand-rows': ('שורות של ביג בג לבנים עם ידיות ירוקות, מלאים בחול, מודפסים בלוגו אדום ושחור של אסעד אלמן', 'ביג בג מודפסים, מלאים בחול', ALMAN, '50% 50%'),
    'alman-closeup': ('ארבעה ביג בג מלאים בחול, הדפסה אדומה ושחורה עם לוגו ומספרי טלפון', 'הדפסה בשני צבעים על ביג בג', ALMAN, '50% 50%'),
    'alman-gravel': ('ביג בג מודפסים מלאים בחצץ, מסודרים בשורות ליד כביש', 'ביג בג מודפסים לאורך הכביש', ALMAN, '50% 60%'),
    'faran-pair': ('ביג בג ושק קטן באותו עיצוב כחול ושחור של א.א פראן, מלאים בחול', 'ביג בג ושק קטן באותו עיצוב', FARAN, '50% 55%'),
    'faran-forklift': ('ביג בג מלא בחול תלוי על מזלגות של מלגזה, עם הדפסה כחולה של א.א פראן', 'ביג בג מלא בהרמה על מלגזה', FARAN, '50% 85%'),
    'faran-loader': ('מלגזה מרימה ביג בג מודפס בחול בעזרת הלולאות', 'הרמה מהלולאות', FARAN, '30% 60%'),
    'madgar-rows': ('שורות של ביג בג לבנים עם ידיות כחולות, מלאים בחול ובחצץ, מודפסים בצהוב ושחור עם הלוגו של מדגר', 'ביג בג מודפסים, מוכנים לאספקה', MADGAR, '50% 50%'),
    'madgar-gravel': ('ביג בג מלאים בחצץ עם הדפסה צהובה ושחורה של מדגר, מספר טלפון וכתובות הסניפים', 'ביג בג מודפסים, מלאים בחצץ', MADGAR, '50% 50%'),
    'madgar-sacks': ('שקי פוליפרופילן לבנים מודפסים בצהוב עם הלוגו של מדגר, בתוך ארגז פלסטיק כחול', 'שקי פוליפרופילן קטנים מודפסים', MADGAR, '50% 50%'),
    'faran-sacks': ('ערימת שקי פוליפרופילן לבנים מלאים, מודפסים בכחול ושחור עם לוגו א.א פראן', 'שקי פוליפרופילן קטנים מודפסים', FARAN, '50% 55%'),
}


def field_html(keys, root='/'):
    items = ''.join(
        f'<li><figure><img src="{root}assets/field/{k}-800.webp" srcset="{root}assets/field/{k}-800.webp 800w, {root}assets/field/{k}-1400.webp 1400w" '
        f'sizes="(max-width: 700px) 100vw, 33vw" alt="{FIELD[k][0]}" loading="lazy" decoding="async" width="800" height="600" style="object-position:{FIELD[k][3]}">'
        f'<figcaption><b>{FIELD[k][1]}</b><br>{FIELD[k][2]}</figcaption></figure></li>' for k in keys)
    return f'<ul class="field-grid" role="list">{items}</ul>'


def field_section(keys, title='מהשטח: שקים שהדפסנו ללקוחות'):
    return f'<section class="pg-sec" aria-labelledby="field-h"><h2 id="field-h">{title}</h2>{field_html(keys)}<p class="pg-note">התמונות צולמו אצל הלקוחות ונשלחו אלינו מהשטח.</p></section>\n'


def crumbs(items):
    html = '<nav class="pg-crumbs" aria-label="נתיב"><ol>' + ''.join(
        (f'<li><a href="{u}">{n}</a></li>' if u else f'<li aria-current="page">{n}</li>') for n, u in items) + '</ol></nav>'
    ld = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, **({"item": SITE + u} if u else {})}
        for i, (n, u) in enumerate(items)]}
    return html, ld


def product_page(p):
    path = '/' + p['slug']
    wa = WA + quote(f'היי, הגעתי מהאתר של חמו גלמית, מעמוד {p["short"]}.')
    crumbs_html, crumbs_ld = crumbs([('דף הבית', '/'), (p['short'], None)])
    faq_ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in p['faq']]}
    page_ld = {"@context": "https://schema.org", "@type": "WebPage", "@id": SITE + path, "url": SITE + path,
               "name": p['h1'], "description": p['desc'], "inLanguage": "he",
               "isPartOf": {"@type": "WebSite", "url": SITE + "/", "name": "חמו גלמית אריזות"},
               "publisher": ORG}

    def spec_html():
        rows = ''.join(f'<tr><th scope="row">{k}</th><td>{v}</td></tr>' for k, v in p['spec'])
        return f'<table class="pg-spec"><caption class="sr-only">מה אפשר להתאים ב{p["short"]}</caption><thead><tr><th scope="col">פרמטר</th><th scope="col">מה אפשר לבחור</th></tr></thead><tbody>{rows}</tbody></table><p class="pg-note">את הנתונים המדויקים, כמו מידות ועומס, נגדיר יחד לפי מה שאתם אורזים.</p>'

    body = ''
    for i, (h, content) in enumerate(p['sections']):
        content = spec_html() if content == 'SPEC' else content
        body += f'<section class="pg-sec" aria-labelledby="s{i}"><h2 id="s{i}">{h}</h2>{content}</section>\n'

    faq = ''.join(f'<details class="pg-faq__item"><summary><h3>{q}</h3></summary><p>{a}</p></details>' for q, a in p['faq'])
    related = ''.join(
        f'<li><a class="pg-rel" href="/{o["slug"]}"><span class="pg-rel__img" aria-hidden="true">{svg(o["tile"]) if o["key"] else ""}</span><span>{o["short"]}</span></a></li>'
        for o in PRODUCTS if o['slug'] != p['slug'] and o['key'])

    html = head(p['title'], p['desc'], path, [page_ld, crumbs_ld, faq_ld]) + f'''<main id="main">
<section class="pg-hero">
  <div class="wrap">
    {crumbs_html}
    <div class="pg-hero__grid">
      <div class="pg-hero__text">
        <h1>{p['h1']}</h1>
        <p class="pg-lead">{p['lead']}</p>
        <div class="pg-cta">
          <a class="btn pg-btn" href="{wa}" target="_blank" rel="noopener">וואטסאפ</a>
          <a class="btn pg-btn--ghost" href="{PHONE_HREF}">חייגו <bdi dir="ltr">{PHONE}</bdi></a>
        </div>
      </div>
      <figure class="pg-hero__art">{svg(p['art'], p.get('strip'))}</figure>
    </div>
  </div>
</section>
<div class="wrap pg-body">
{body}{field_section(p['photos']) if p.get('photos') else ''}<section class="pg-sec pg-faq" aria-labelledby="faq-h"><h2 id="faq-h">שאלות נפוצות על {p['short']}</h2>{faq}</section>
</div>
<section class="pg-band" aria-labelledby="band-h">
  <div class="wrap pg-band__in">
    <div>
      <h2 id="band-h">ספרו לנו מה אתם אורזים.</h2>
      <p>נחזור אליכם עם הצעת מחיר, כיוון ואפשרויות התאמה.</p>
    </div>
    <div class="pg-cta">
      <a class="btn pg-btn" href="{wa}" target="_blank" rel="noopener">וואטסאפ</a>
      <a class="btn pg-btn--ghost" href="/#contact">להשאיר פרטים</a>
    </div>
  </div>
</section>
<section class="wrap pg-sec pg-related" aria-labelledby="rel-h">
  <h2 id="rel-h">מוצרים נוספים</h2>
  <ul class="pg-rel__list">{related}</ul>
</section>
</main>
''' + foot()
    open(os.path.join(ROOT, p['slug'] + '.html'), 'w', encoding='utf-8').write(html)


def simple_page(slug, title, desc, h1, inner, robots='index, follow', canonical=True):
    path = '/' + slug
    html = head(f'{title} | חמו גלמית בע״מ', desc, path, robots=robots) + f'''<main id="main" class="legal">
  <div class="wrap">
    <h1>{h1}</h1>
{inner}
  </div>
</main>
''' + foot()
    open(os.path.join(ROOT, slug + '.html'), 'w', encoding='utf-8').write(html)


BAGS = [
    ('open-flat', 'פתוח למעלה', 'תחתית שטוחה', 'ביג בג לבן פתוח למעלה עם תחתית שטוחה וארבע לולאות כחולות'),
    ('open-spout', 'פתוח למעלה', 'פיית פריקה', 'ביג בג לבן פתוח למעלה עם פיית פריקה בתחתית'),
    ('spout-spout', 'פיית מילוי', 'פיית פריקה', 'ביג בג לבן עם פיית מילוי למעלה ופיית פריקה למטה'),
    ('skirt-spout', 'חצאית', 'פיית פריקה', 'ביג בג לבן עם חצאית קשורה למעלה ופיית פריקה למטה'),
    ('skirt-flat', 'חצאית', 'תחתית שטוחה', 'ביג בג לבן עם חצאית קשורה למעלה ותחתית שטוחה'),
    ('flap-flat', 'מכסה', 'תחתית שטוחה', 'ביג בג לבן עם מכסה מתקפל ותחתית שטוחה'),
    ('open-fullopen', 'פתוח למעלה', 'תחתית נפתחת', 'ביג בג לבן פתוח למעלה עם תחתית שנפתחת לגמרי'),
    ('low-open', 'נמוך ופתוח', 'תחתית שטוחה', 'ביג בג לבן נמוך ורחב, פתוח למעלה'),
]


def bags_html(root='/'):
    items = ''.join(
        f'<li><figure><img src="{root}assets/bags/{k}-600.webp" srcset="{root}assets/bags/{k}-600.webp 600w, {root}assets/bags/{k}-1000.webp 1000w" '
        f'sizes="(max-width: 900px) 50vw, 25vw" alt="{alt}" loading="lazy" decoding="async" width="600" height="600">'
        f'<figcaption>{top}<span>{bot}</span></figcaption></figure></li>' for k, top, bot, alt in BAGS)
    return f'<ul class="bags-grid" role="list">{items}</ul>'


def build_page():
    path = '/build-your-bag'
    title = 'בנו שק: ביג בג או שק פוליפרופילן בתלת-ממד | חמו גלמית'
    desc = 'בונים ביג בג או שק פוליפרופילן בכמה בחירות: מידה, עומס, מבנה, ידיות, צבע והדפסת לוגו. רואים את השק בתלת-ממד ושולחים את המפרט בוואטסאפ להצעת מחיר.'
    crumbs_html, crumbs_ld = crumbs([('דף הבית', '/'), ('בנו את השק שלכם', None)])
    page_ld = {"@context": "https://schema.org", "@type": "WebPage", "@id": SITE + path, "url": SITE + path, "name": 'בנו את השק שלכם', "description": desc, "inLanguage": "he", "publisher": ORG}
    h = head(title, desc, path, [crumbs_ld, page_ld]).replace('<link rel="stylesheet" href="/css/v2.css', '<link rel="stylesheet" href="/css/builder.css?v=' + CSS_V + '">\n<link rel="stylesheet" href="/css/v2.css', 1)
    body = open(os.path.join(ROOT, '_build', 'builder_body.html'), encoding='utf-8').read()
    gallery = ('<section class="pg-sec bb-range" aria-labelledby="range-h"><div class="wrap"><h2 id="range-h">מבנים נפוצים</h2>'
               + bags_html() + '</div></section>\n')
    body = body.replace('</main>', gallery + '</main>', 1)
    scripts = '<script src="/js/vendor/three-r128.min.js?v=2" defer></script>\n<script src="/js/builder.js?v=' + CSS_V + '" defer></script>\n'
    html = h + body + foot().replace('</body>', scripts + '</body>', 1)
    open(os.path.join(ROOT, 'build-your-bag.html'), 'w', encoding='utf-8').write(html)


ALL = {}


def title_of(slug):
    for coll in (PRODUCTS, GUIDES, INDUSTRIES):
        for x in coll:
            if x['slug'] == slug:
                return x['short']
    if slug == 'build-your-bag':
        return 'בנו את השק שלכם'
    return slug


def ltr(t):
    """keep sizes like 50×50×70 and ratios like 5:1 in reading order inside Hebrew text"""
    return re.sub(r'(?<![\w>])(\d+(?:[.,]\d+)*(?:[×:]\d+(?:[.,]\d+)*)+)', r'<bdi dir="ltr">\1</bdi>', t)


def article_page(a, kind):
    path = '/' + a['slug']
    is_guide = kind == 'guide'
    wa = WA + quote(f'היי, הגעתי מהאתר של חמו גלמית, מהעמוד "{a["short"]}".')
    trail = [('דף הבית', '/'), ('מדריכים', '/guides') if is_guide else ('תעשיות', None), (a['short'], None)]
    if not is_guide:
        trail = [('דף הבית', '/'), (a['short'], None)]
    crumbs_html, crumbs_ld = crumbs(trail)
    ld = [crumbs_ld]
    if is_guide:
        ld.append({"@context": "https://schema.org", "@type": "Article", "headline": a['h1'], "description": a['desc'],
                   "inLanguage": "he", "datePublished": TODAY, "dateModified": TODAY, "mainEntityOfPage": SITE + path,
                   "image": SITE + "/assets/brand/og.jpg?v=2", "author": {"@type": "Organization", "name": "חמו גלמית בע״מ", "url": SITE + "/"},
                   "publisher": {"@type": "Organization", "name": "חמו גלמית בע״מ", "logo": {"@type": "ImageObject", "url": SITE + "/assets/brand/logo.png"}}})
    else:
        ld.append({"@context": "https://schema.org", "@type": "WebPage", "@id": SITE + path, "url": SITE + path,
                   "name": a['h1'], "description": a['desc'], "inLanguage": "he", "publisher": ORG})
    faq_html = ''
    if a.get('faq'):
        ld.append({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": ans}} for q, ans in a['faq']]})
        faq_html = '<section class="pg-sec" aria-labelledby="faq-h"><h2 id="faq-h">שאלות נפוצות</h2><div class="pg-faq">' + ''.join(
            f'<details class="pg-faq__item"><summary>{ltr(q)}</summary><p>{ltr(ans)}</p></details>' for q, ans in a['faq']) + '</div></section>'
    src_html = ''
    if a.get('sources'):
        src_html = '<section class="pg-sec pg-sources" aria-labelledby="src-h"><h2 id="src-h">מקורות</h2><ol>' + ''.join(
            f'<li><a href="{u}" target="_blank" rel="noopener">{t}</a></li>' for t, u in a['sources']) + '</ol></section>'
        if is_guide:
            ld[-1 if not a.get('faq') else -2]['citation'] = [{"@type": "CreativeWork", "name": t, "url": u} for t, u in a['sources']]
    if a['slug'] == 'guides/big-bag-glossary':
        import re as _re
        terms = _re.findall(r'<dt>(.*?)</dt><dd>(.*?)</dd>', a['body'], _re.S)
        ld.append({"@context": "https://schema.org", "@type": "DefinedTermSet", "name": a['h1'], "url": SITE + path, "inLanguage": "he",
                   "hasDefinedTerm": [{"@type": "DefinedTerm", "name": _re.sub('<[^>]+>', '', t), "description": _re.sub('<[^>]+>', '', d)} for t, d in terms]})
    prods = ''
    if a.get('products'):
        prods = '<section class="pg-sec" aria-labelledby="prod-h"><h2 id="prod-h">המוצרים שמתאימים</h2><ul class="pg-rel__list">' + ''.join(
            f'<li><a class="pg-rel" href="/{p["slug"]}"><span class="pg-rel__img" aria-hidden="true">{svg(p["tile"])}</span><span>{p["short"]}</span></a></li>'
            for p in PRODUCTS if p['slug'] in a['products']) + '</ul></section>'
    clients = f'<p class="pg-clients">{a["clients"]}</p>' if a.get('clients') else ''
    rel = ''.join(f'<li><a href="/{r}">{title_of(r)}</a></li>' for r in a.get('related', []))
    html = head(a['title'], a['desc'], path, ld) + f'''<main id="main">
<section class="pg-hero pg-hero--text">
  <div class="wrap">
    {crumbs_html}
    <p class="pg-kicker">{'מדריך' if is_guide else 'פתרונות לפי תעשייה'}</p>
    <h1>{a['h1']}</h1>
    <p class="pg-lead">{a['lead']}</p>
    {clients}
  </div>
</section>
<div class="wrap pg-body pg-article">
{a['body']}
{field_section(a['photos']) if a.get('photos') else ''}
{faq_html}
{src_html}
{prods}
<section class="pg-sec" aria-labelledby="more-h"><h2 id="more-h">כדאי לקרוא גם</h2><ul class="pg-links">{rel}</ul></section>
</div>
<section class="pg-band" aria-labelledby="band-h">
  <div class="wrap pg-band__in">
    <div>
      <h2 id="band-h">ספרו לנו מה אתם אורזים.</h2>
      <p>נחזור אליכם עם הצעת מחיר, כיוון ואפשרויות התאמה.</p>
    </div>
    <div class="pg-cta">
      <a class="btn pg-btn" href="{wa}" target="_blank" rel="noopener">וואטסאפ</a>
      <a class="btn pg-btn--ghost" href="{PHONE_HREF}">חייגו <bdi dir="ltr">{PHONE}</bdi></a>
    </div>
  </div>
</section>
</main>
''' + foot()
    out = os.path.join(ROOT, a['slug'] + '.html')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, 'w', encoding='utf-8').write(html)


def guides_index():
    items = ''.join(f'<li><a class="pg-card" href="/{g["slug"]}"><span class="pg-card__k">מדריך</span><span class="pg-card__t">{g["h1"]}</span><span class="pg-card__d">{g["desc"]}</span></a></li>' for g in GUIDES)
    items += ''.join(f'<li><a class="pg-card" href="/{g["slug"]}"><span class="pg-card__k">תעשייה</span><span class="pg-card__t">{g["h1"]}</span><span class="pg-card__d">{g["desc"]}</span></a></li>' for g in INDUSTRIES)
    crumbs_html, crumbs_ld = crumbs([('דף הבית', '/'), ('מדריכים', None)])
    html = head('מדריכים לאריזה תעשייתית: ביג בג, שקי פייה והדפסה | חמו גלמית',
                'מדריכים קצרים לבחירת אריזה תעשייתית: איך בוחרים ביג בג, מה זה שק פייה, מה משפיע על המחיר ואיך לתכנן הדפסה על שק.',
                '/guides', [crumbs_ld]) + f'''<main id="main">
<section class="pg-hero pg-hero--text">
  <div class="wrap">
    {crumbs_html}
    <h1>מדריכים לאריזה תעשייתית</h1>
    <p class="pg-lead">תשובות קצרות וברורות לשאלות שעולות לפני שמזמינים אריזה: איזה שק מתאים, ממה הוא בנוי ומה משפיע על המחיר.</p>
  </div>
</section>
<div class="wrap pg-guides"><ul class="pg-cards">{items}</ul></div>
</main>
''' + foot()
    os.makedirs(os.path.join(ROOT, 'guides'), exist_ok=True)
    open(os.path.join(ROOT, 'guides.html'), 'w', encoding='utf-8').write(html)


def llms_txt():
    L = ['# חמו גלמית בע״מ (Hemo Galmit Packaging)', '',
         '> ייצור, ייבוא ושיווק של אריזות לתעשייה בישראל, למעלה מ-25 שנה: ביג בג (שקי ענק FIBC), שקי פייה (Valve), שקי פוליפרופילן ארוג, שקי פחם וחוטי תפירה. התאמה אישית של מידה, מבנה, פיות, צבע והדפסה, ועיצוב גרפי לשק בחינם. הזמנה דחופה? מדפיסים בארץ.', '',
         f'- טלפון: {PHONE}', f'- אימייל: {MAIL}', '- וואטסאפ: 08-6167890', '- מיקום: אזור התעשייה באר טוביה', '',
         '## מוצרים'] + [f'- [{p["h1"]}]({SITE}/{p["slug"]}): {p["desc"]}' for p in PRODUCTS] + ['', '## מדריכים'] + \
        [f'- [{g["h1"]}]({SITE}/{g["slug"]}): {g["desc"]}' for g in GUIDES] + ['', '## תעשיות'] + \
        [f'- [{g["h1"]}]({SITE}/{g["slug"]}): {g["desc"]}' for g in INDUSTRIES] + ['']
    open(os.path.join(ROOT, 'llms.txt'), 'w', encoding='utf-8').write('\n'.join(L))


def main():
    for p in PRODUCTS:
        product_page(p)
    for g in GUIDES:
        article_page(g, 'guide')
    for g in INDUSTRIES:
        article_page(g, 'industry')
    guides_index()
    build_page()
    llms_txt()
    simple_page('accessibility', 'הצהרת נגישות',
                'הצהרת הנגישות של אתר חמו גלמית: התאמה לתקן הישראלי ת״י 5568 ברמה AA, מה הותאם באתר ופרטים לפניות בנושא נגישות.',
                'הצהרת נגישות', '    <p class="updated">עודכן לאחרונה: 30 בנובמבר 2026</p>\n' + ACC)
    simple_page('privacy', 'מדיניות פרטיות',
                'מדיניות הפרטיות של אתר חמו גלמית: איזה מידע נאסף בטופס יצירת הקשר, למה הוא משמש, איפה הוא נשמר ומה הזכויות שלכם.',
                'מדיניות פרטיות', '    <p class="updated">עודכן לאחרונה: 30 בנובמבר 2026</p>\n' + PRIV)
    links = ''.join(f'<li><a href="/{p["slug"]}">{p["short"]}</a></li>' for p in PRODUCTS)
    simple_page('404', 'העמוד לא נמצא', 'העמוד שחיפשתם לא נמצא באתר חמו גלמית.', 'העמוד לא נמצא',
                f'''    <p>ייתכן שהקישור ישן או שנפלה טעות בכתובת. אפשר לחזור <a href="/">לדף הבית</a>, או לעבור ישר לאחד המוצרים:</p>
    <ul>{links}</ul>
    <p>או פשוט להתקשר: <a href="{PHONE_HREF}"><bdi dir="ltr">{PHONE}</bdi></a></p>''', robots='noindex, follow')

    urls = [('/', '1.0')] + [('/' + p['slug'], '0.8') for p in PRODUCTS] + [('/guides', '0.6'), ('/build-your-bag', '0.7')] + [('/' + g['slug'], '0.7') for g in INDUSTRIES + GUIDES] + [('/accessibility', '0.2'), ('/privacy', '0.2')]
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(
        f'  <url><loc>{SITE}{u}</loc><lastmod>{TODAY}</lastmod><priority>{pr}</priority></url>\n' for u, pr in urls) + '</urlset>\n'
    open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8').write(sm)
    open(os.path.join(ROOT, 'robots.txt'), 'w', encoding='utf-8').write(
        f'User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: {SITE}/sitemap.xml\n')
    print('pages:', len(PRODUCTS) + 3)


if __name__ == '__main__':
    main()
