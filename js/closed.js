/* סגירת האתר לגולשים. כדי לפתוח מחדש: משנים את CLOSED ל-false (ומעלים את מספר הגרסה). דף הניהול לא נטען מכאן ולכן תמיד פתוח */
(function(){
  var CLOSED = true;
  if(!CLOSED) return;
  var p = location.pathname.replace(/index\.html$/, '');
  if(p !== '/'){ location.replace('/'); return; } // כל דף אחר באתר חוזר לעמוד הסגירה
  window.MADLIK_CLOSED = true;
  document.documentElement.classList.add('is-closed');
  var s = document.createElement('style');
  s.textContent = 'html.is-closed body>*:not(#app):not(script):not(style):not(link){display:none!important}html.is-closed body{overflow:auto!important;position:static!important}html.is-closed body.bn-lock{overflow:auto!important}';
  document.head.appendChild(s);
})();
