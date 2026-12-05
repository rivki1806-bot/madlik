// כתובת השרת הקטן של גוגל (רשימת תפוצה, טפסים וכניסות). ריק = הכול נשמר רק בדפדפן של כל גולש.
window.MADLIK_API = 'https://script.google.com/macros/s/AKfycbxq0SS-N5F4Ow486iAF_duuKiNO9R1zPG7Xd32KQrJqXbd5YlrbezkarkHOkiWsP4eUaw/exec';

// כתובת השרת הנוסף (העלאת תמונה, עריכה וספירת לחיצות על האתר). אפשר להשאיר ריק.
window.MADLIK_API2 = '';

// תשלום אוטומטי בעמוד הפרסום (סאמיט). מפעילים (true) רק אחרי שהקוד בגוגל עודכן והמפתחות הוגדרו.
window.MADLIK_PAY = false;

// קישורים לדפי תשלום בסאמיט (בלי API). ריק = הכפתור לתכנית הזו לא פעיל עדיין.
window.MADLIK_PAY_LINKS = {
  Basic: 'https://pay.sumit.co.il/xjje4g/17eusia/17eusib/payment/',
  Premium: 'https://pay.sumit.co.il/xjje4g/17eusm8/17eusm9/payment/',
  Access: 'https://pay.sumit.co.il/xjje4g/18sc9oa/18sc9ob/payment/', // גישה מלאה למשחקים ולהדפסות (10 ₪). ריק = התשלום עוד לא פתוח
  ControlRoom: '' // המשחק "חדר הבקרה של הרגשות" (20 ₪). ריק = הכפתור שולח מייל להזמנה, עד שדף התשלום בסאמיט מוכן
};

// קוד החזרה מדף התשלום של "חדר הבקרה של הרגשות". בדף התשלום בסאמיט, כתובת החזרה אחרי תשלום:
// https://madlik.autoclick.co.il/paid/?cr=crm46d3caa381
window.CONTROL_ROOM_CODE = 'crm46d3caa381';

// קוד החזרה מדף התשלום של הגישה המלאה. בדף התשלום בסאמיט, כתובת החזרה אחרי תשלום:
// https://madlik.autoclick.co.il/paid/?full=hk26mdlk
window.MADLIK_ACCESS_CODE = 'hk26mdlk';
