// מדליק – גישה מלאה למשחקים ולהדפסות בתשלום חד פעמי. קובץ נפרד בפרויקט, לצד Code.gs ו־Pay.gs.
// משתמש בפונקציות של Pay.gs (sumit_, okStatus_, SITE_URL) ושל Code.gs (json_, valid_, newId_, tab_, rowOf_, fmt_, esc_, clean_).
// בטבלה "access": id, תאריך, סטטוס, תקציר, JSON, טוקן.

const ACCESS_PRICE = 10; // כולל מע"מ
const accSheet_ = () => tab_('גישה מלאה', ['מזהה', 'תאריך', 'סטטוס', 'סיכום', 'נתונים', 'טוקן']);

// 1. הגולש הכניס מייל ולחץ "לתשלום": שומרים בקשה "ממתין לתשלום" ומחזירים כתובת של דף התשלום
function accessStart_(d) {
  const email = String(d.email || '').trim().toLowerCase(), name = String(d.name || '').trim().slice(0, 80);
  if (!valid_(email)) return json_({ ok: false, error: 'צריך כתובת מייל תקינה' });
  if (!prop_('SUMIT_API_KEY') || !prop_('SUMIT_COMPANY_ID')) return json_({ ok: false, error: 'התשלום עוד לא הוגדר' });
  const cache = CacheService.getScriptCache(), tk = 'acc_' + email, n = Number(cache.get(tk) || 0);
  if (n >= 5) return json_({ ok: false, error: 'נסו שוב בעוד כמה דקות' });
  cache.put(tk, String(n + 1), 600);
  const id = newId_(), sh = accSheet_();
  sh.appendRow([id, new Date(), 'ממתין לתשלום', [name, email].filter(Boolean).join(' · '), JSON.stringify({ email: email, name: name }), '']);
  const r = sumit_('/billing/payments/beginredirect/', {
    Customer: { Name: name || email, EmailAddress: email, SearchMode: 0 },
    Items: [{ Item: { Name: 'גישה מלאה למשחקים ולהדפסות באתר מדליק', Description: 'תשלום חד פעמי' }, Quantity: 1, UnitPrice: ACCESS_PRICE, Currency: 0 }],
    VATIncluded: true,
    ExternalIdentifier: 'acc' + id,
    RedirectURL: SITE_URL + '/paid/?acc=' + id,
    CancelRedirectURL: SITE_URL + '/#/pay',
    SendUpdateByEmailAddress: email,
    UpdateOrganizationOnSuccess: true,
    UpdateCustomerOnSuccess: true,
    DocumentDescription: 'גישה מלאה למשחקים ולהדפסות באתר מדליק',
    ExpirationHours: 72
  });
  if (!okStatus_(r) || !r.Data || !r.Data.RedirectURL) {
    const row = rowOf_(sh, id); if (row) sh.getRange(row, 3).setValue('שגיאה בפתיחת תשלום');
    return json_({ ok: false, error: 'לא הצלחנו לפתוח את דף התשלום. נסו שוב בעוד רגע' });
  }
  return json_({ ok: true, url: r.Data.RedirectURL });
}

// 2. הגולש חזר מדף התשלום: מאמתים מול סאמיט, ורק אז פותחים גישה ומחזירים טוקן
function accessConfirm_(d) {
  const id = String(d.acc || ''), pid = Number(d.paymentId);
  if (!id || !pid) return json_({ ok: false, error: 'חסרים פרטים' });
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return json_({ ok: false, error: 'נסו שוב בעוד רגע' });
  try {
    const sh = accSheet_(), r = rowOf_(sh, id);
    if (!r) return json_({ ok: false, error: 'הבקשה לא נמצאה' });
    const row = sh.getRange(r, 1, 1, 6).getValues()[0]; let data = {}; try { data = JSON.parse(row[4]); } catch (err) {}
    if (row[2] === 'שולם' && row[5]) return json_({ ok: true, token: row[5], email: data.email });
    const rows = sh.getDataRange().getValues();
    for (let i = 1; i < rows.length; i++) { try { if (String(JSON.parse(rows[i][4]).payId) === String(pid) && String(rows[i][0]) !== id) return json_({ ok: false, error: 'התשלום כבר שויך לבקשה אחרת' }); } catch (err) {} }
    const g = sumit_('/billing/payments/get/', { PaymentID: pid }), p = g && g.Data && g.Data.Payment;
    if (!okStatus_(g) || !p || !p.ValidPayment) return json_({ ok: false, error: 'התשלום לא אושר' });
    if (Number(p.Amount) !== ACCESS_PRICE) return json_({ ok: false, error: 'סכום התשלום לא תואם' });
    if (String(p.ExternalIdentifier || '') !== 'acc' + id) return json_({ ok: false, error: 'התשלום לא שייך לבקשה הזו' });
    const token = Utilities.getUuid().replace(/-/g, '') + Math.random().toString(36).slice(2, 8);
    data.payId = pid; data.paidAt = fmt_(new Date());
    sh.getRange(r, 3).setValue('שולם'); sh.getRange(r, 5).setValue(JSON.stringify(data)); sh.getRange(r, 6).setValue(token);
    try {
      MailApp.sendEmail({ to: data.email, subject: 'הגישה שלך למדליק נפתחה', name: 'מדליק', htmlBody: accessMail_(data.name, token) });
      MailApp.sendEmail({ to: NOTIFY_COPY, subject: 'שולמה גישה מלאה במדליק (' + ACCESS_PRICE + ' ₪)', htmlBody: '<div dir="rtl">' + esc_(data.email) + (data.name ? ' · ' + esc_(data.name) : '') + '</div>' });
    } catch (err) {}
    return json_({ ok: true, token: token, email: data.email });
  } finally { lock.releaseLock(); }
}
function accessMail_(name, token) {
  const link = SITE_URL + '/#/access?t=' + token;
  return '<div dir="rtl" style="font-family:Arial,sans-serif;font-size:16px">שלום' + (name ? ' ' + esc_(name) : '') + ',<br>התשלום התקבל, וכל המשחקים וההדפסות באתר מדליק פתוחים בלי הגבלה.<br>' +
    'אם תרצו לפתוח את הגישה במכשיר אחר, או אם נמחקה מהמכשיר, אפשר ללחוץ כאן: <a href="' + link + '">פתיחת הגישה</a><br>' +
    '<small>שמרו את המייל הזה. החשבונית נשלחת ממערכת סאמיט.</small></div>';
}

// 3. בדיקה שהטוקן תקף (האתר בודק פעם ביום, ובפתיחת קישור מהמייל)
function accessCheck_(d) {
  const token = String(d.t || '');
  if (!/^[0-9a-z]{20,60}$/.test(token)) return json_({ ok: false, error: 'bad' });
  const cache = CacheService.getScriptCache();
  if (cache.get('accok_' + token)) return json_({ ok: true });
  const sh = accSheet_(), f = sh.createTextFinder(token).matchEntireCell(true).findNext();
  if (!f || f.getColumn() !== 6 || sh.getRange(f.getRow(), 3).getValue() !== 'שולם') return json_({ ok: false, error: 'invalid' });
  cache.put('accok_' + token, '1', 21600);
  return json_({ ok: true });
}

// 4. "כבר שילמתי": שולחים למייל קישור לפתיחת הגישה (תמיד עונים אותו דבר, כדי שלא ינחשו מי שילם)
function accessRestore_(d) {
  const email = String(d.email || '').trim().toLowerCase();
  if (!valid_(email)) return json_({ ok: false, error: 'צריך כתובת מייל תקינה' });
  const cache = CacheService.getScriptCache(), tk = 'accr_' + email, n = Number(cache.get(tk) || 0);
  if (n >= 3) return json_({ ok: false, error: 'נסו שוב בעוד כמה דקות' });
  cache.put(tk, String(n + 1), 900);
  const sh = accSheet_(), rows = sh.getDataRange().getValues();
  for (let i = rows.length - 1; i >= 1; i--) {
    if (rows[i][2] !== 'שולם' || !rows[i][5]) continue;
    let data = {}; try { data = JSON.parse(rows[i][4]); } catch (err) {}
    if (String(data.email || '').toLowerCase() !== email) continue;
    try { MailApp.sendEmail({ to: email, subject: 'קישור לפתיחת הגישה למדליק', name: 'מדליק', htmlBody: accessMail_(data.name, rows[i][5]) }); } catch (err) {}
    break;
  }
  return json_({ ok: true });
}
