// חיבור ל-Supabase.
// כל עוד השדות ריקים, האתר עובד ב"מצב הדגמה": השינויים נשמרים רק בדפדפן הזה.
// אחרי שמחברים פרויקט Supabase, ממלאים כאן את כתובת הפרויקט ואת המפתח הציבורי (publishable / anon).
// המפתח הציבורי מיועד להיות גלוי באתר. אף פעם לא שמים כאן את המפתח הסודי (service_role / secret).
window.SITE_CONFIG = {
  supabaseUrl: '',
  supabaseKey: '',
  // כל פנייה מהטופס נשלחת דרך גוגל (Apps Script) למייל של שאולי: ss0583251357@gmail.com. לשאולי אין וואטסאפ.
  // הסקריפט נמצא בחשבון הגוגל של יהושע, בפרויקט "טופס האתר - ראש שקט". הקוד שלו שמור ב-כלים/google-form.gs.
  // גוגל כמעט לא נחסם בסינונים, ולכן גם גולשים עם סינון יכולים לשלוח.
  leadEndpoint: 'https://script.google.com/macros/s/AKfycbzpy_U9iJben4jlLLCy2pTBztS5KWDp6A8gPkcizdvCe6_eRzWbeXHWf4exl99ZIcmJZA/exec'
};
