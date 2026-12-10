/* מדליק – שער תשלום: הדפסה והורדה, וזמן ניסיון של 90 שניות בכל משחק על המסך.
   מי ששילם 10 ₪ מקבל טוקן שנשמר במכשיר, ואז הכול פתוח. נטען מ־app.js ומדפי הילדים להדפסה. */
(function(){
  if(window.madlikGate) return;
  var PRICE = 10, LIMIT = 90, AK = 'madlik_access', GK = 'madlik_gt', CK = 'madlik_access_chk';
  function ls(k, v){ try{ if(v === undefined) return localStorage.getItem(k); if(v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); }catch(e){} return null; }
  function isAdmin(){ try{ return !!sessionStorage.getItem('madlik_admin'); }catch(e){ return false; } }
  function token(){ var t = ls(AK) || ''; return (/^[0-9a-z]{20,60}$/.test(t) || /^pl[0-9a-z]{12,58}$/.test(t)) ? t : ''; } // קוד מדף התשלום שיצא קצר מדי מזוהה גם הוא
  function has(){ return isAdmin() || !!token(); }
  /* המתכונים והסטודיו למיתוג פתוחים לכולם בחינם, כולל הדפסה והורדה. התשלום רק על המשחקים */
  function freeHere(){ return !/\/kids\//.test(location.pathname) && /^#\/(recipes?|studio)(\/|\?|$)/.test(location.hash); }
  function ok(){ return has() || freeHere(); }
  function api(body){ var u = String(window.MADLIK_API || '').trim(); if(!u) return Promise.reject(new Error('no api')); return fetch(u, {method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body:JSON.stringify(body)}).then(function(r){ return r.json(); }); }
  function setToken(t){ ls(AK, t); ls(CK, String(Date.now())); document.documentElement.classList.add('has-access'); closeOverlay(); }
  /* בדיקה פעם ביום שהגישה עדיין תקפה. אם אין חיבור, הגישה נשארת */
  function recheck(){ var t = token(); if(!t || t.indexOf('pl') === 0) return; // גישה מדף תשלום (בלי API) לא נבדקת מול השרת
    var last = +ls(CK) || 0; if(Date.now() - last < 864e5) return;
    api({action:'accessCheck', t:t}).then(function(r){ if(r && r.ok) ls(CK, String(Date.now())); else if(r && r.error === 'invalid'){ ls(AK, null); document.documentElement.classList.remove('has-access'); } }).catch(function(){}); }
  if(has()) document.documentElement.classList.add('has-access');
  setTimeout(recheck, 4000);

  /* ---------- חלון ---------- */
  var css = '.mg-ov{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:16px;background:rgba(43,43,46,.62);backdrop-filter:blur(4px);font-family:"Varela Round","Rubik",Arial,sans-serif;direction:rtl}'
   + '.mg-card{position:relative;width:min(100%,430px);max-height:calc(100vh - 32px);overflow:auto;padding:28px 24px 22px;border-radius:26px;background:#FFFAF5;color:#2B2B2E;text-align:center;border:2px solid #F7DDE2}'
   + '.mg-ico{font-size:2.6rem;line-height:1;margin-bottom:8px}.mg-card h2{margin:0 0 8px;font-size:1.45rem;line-height:1.3}.mg-card p{margin:0 0 14px;line-height:1.55;font-size:1.02rem}'
   + '.mg-price{display:inline-block;margin:2px 0 12px;padding:6px 16px;border-radius:99px;background:#F7DDE2;font-weight:700}'
   + '.mg-btn{display:block;width:100%;box-sizing:border-box;margin:8px 0 0;padding:13px 16px;border-radius:99px;border:2px solid #F47A2E;background:#F47A2E;color:#fff;font:inherit;font-weight:700;font-size:1.05rem;cursor:pointer;text-decoration:none}'
   + '.mg-btn.alt{background:transparent;color:#2B2B2E;border-color:#d9cfc6}.mg-btn:focus-visible{outline:3px solid #2B2B2E;outline-offset:2px}.mg-small{margin-top:12px;font-size:.88rem;opacity:.75}'
   + '.mg-x{position:absolute;top:8px;left:10px;border:0;background:none;font-size:1.7rem;line-height:1;cursor:pointer;color:#2B2B2E}';
  function injectCss(){ if(document.getElementById('mgCss')) return; var s = document.createElement('style'); s.id = 'mgCss'; s.textContent = css; (document.head || document.documentElement).appendChild(s); }
  var ov = null;
  function closeOverlay(){ if(ov){ ov.remove(); ov = null; document.body.classList.remove('bn-lock'); } }
  function leave(){ closeOverlay(); closeGames(); try{ if(window.madlikPlayStop) window.madlikPlayStop(); }catch(e){} if(/\/kids\//.test(location.pathname)) location.href = '/'; else location.hash = '#/'; }
  function closeGames(){ try{ document.querySelectorAll('.gp-ov .gp-x, .overlay .close-x').forEach(function(b){ b.click(); }); document.querySelectorAll('.gp-ov, .overlay').forEach(function(e){ e.remove(); }); document.body.classList.remove('gp-lock'); }catch(e){} }
  window.madlikCloseGames = closeGames;
  function clearTop(){ try{ document.querySelectorAll('dialog[open]').forEach(function(d){ d.close(); }); }catch(e){} try{ if(document.fullscreenElement) document.exitFullscreen(); }catch(e){} }
  function show(kind){
    injectCss(); if(kind === 'time') clearTop(); if(ov && document.body.contains(ov)){ if(kind === 'time') document.body.appendChild(ov); return; }
    var timeUp = kind === 'time';
    var T = timeUp ? ['⏰', '90 שניות הניסיון במשחק הזה נגמרו'] : ['🖨️', 'הדפסה והורדה של המשחקים פתוחות למי ששילם'];
    var P = timeUp ? 'כדי להמשיך לשחק, ולקבל <b>את כל המשחקים בלי הגבלה, כולל הדפסה והורדה</b>, משלמים פעם אחת.' : 'משלמים פעם אחת, ואז <b>כל המשחקים פתוחים: משחק על המסך, הדפסה והורדה</b>, בלי הגבלה.';
    ov = document.createElement('div'); ov.className = 'mg-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-labelledby', 'mgT');
    ov.innerHTML = '<div class="mg-card">' + (timeUp ? '' : '<button type="button" class="mg-x" aria-label="סגירה">×</button>') + '<div class="mg-ico" aria-hidden="true">' + T[0] + '</div><h2 id="mgT">' + T[1] + '</h2><p>' + P + '</p><div class="mg-price">' + PRICE + ' ₪ · תשלום חד פעמי עד סוף ימי החנוכה</div>'
      + '<button type="button" class="mg-btn" data-a="pay">להמשך ב־' + PRICE + ' ₪</button>'
      + '<button type="button" class="mg-btn alt" data-a="' + (timeUp ? 'leave' : 'close') + '">' + (timeUp ? 'יציאה ליהנות משאר האתר' : 'חזרה לאתר') + '</button>'
      + '<p class="mg-small">הגישה נפתחת רק במכשיר שממנו משלמים</p><p class="mg-small">המתכונים והסטודיו למיתוג פתוחים לכולם בחינם, כולל הדפסה והורדה.</p></div>';
    document.body.appendChild(ov); document.body.classList.add('bn-lock');
    ov._time = timeUp;
    if(timeUp) try{ window.dispatchEvent(new Event('madlik:timeup')); }catch(e){}
    ov.addEventListener('click', function(e){ var b = e.target.closest('[data-a],.mg-x'); if(!b) return; var a = b.getAttribute('data-a') || 'close';
      if(a === 'pay' || a === 'restore'){ e.preventDefault(); toPay(a === 'restore'); } else if(a === 'leave') leave(); else closeOverlay(); });
    var f = ov.querySelector('.mg-btn'); if(f) try{ f.focus({preventScroll:true}); }catch(e){}
  }
  function toPay(restore){ var wasTime = !!(ov && ov._time); closeOverlay(); if(wasTime) closeGames(); var onSite = !!document.getElementById('app'); var h = '#/pay' + (restore ? '?restore=1' : ''); if(onSite) location.hash = h; else location.href = '/' + h; }

  /* ---------- שער להדפסה והורדה: מחזיר true אם מותר ---------- */
  window.madlikGate = function(kind){ if(ok()) return true; show(kind || 'print'); return false; };
  window.madlikHasAccess = has; window.madlikSetAccess = setToken; window.madlikApi = api;

  /* רשת ביטחון: כל window.print וכל הורדת קובץ שעוברים כאן, בלי תשלום, נעצרים */
  var op = window.print; window.print = function(){ if(!ok()){ show('print'); return; } return op.apply(this, arguments); };
  var oc = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function(){ if(this.hasAttribute && this.hasAttribute('download') && !ok() && !/^madlik-admin|\.csv$/i.test(this.getAttribute('download') || '') && !isAdmin()){ show('print'); return; } return oc.apply(this, arguments); };

  /* ---------- זמן ניסיון במשחק ---------- */
  var cur = null, timer = null, lastTick = 0;
  function used(){ try{ return JSON.parse(ls(GK) || '{}'); }catch(e){ return {}; } }
  function save(id, s){ var u = used(); u[id] = Math.round(s); ls(GK, JSON.stringify(u)); }
  function stop(){ if(timer){ clearInterval(timer); timer = null; } if(cur){ save(cur.id, cur.s); } cur = null; }
  function tick(){ if(!cur) return; var now = Date.now(); if(!document.hidden && lastTick) cur.s += Math.min(2, (now - lastTick) / 1000); lastTick = now;
    if(has()){ stop(); return; }
    if(cur.s >= LIMIT){ cur.s = LIMIT; save(cur.id, LIMIT); show('time'); } else if(Math.round(cur.s) % 5 === 0) save(cur.id, cur.s); }
  window.madlikPlayStart = function(id){ stop(); closeOverlayIfTime(); if(!id || has()) return; cur = {id:id, s:+(used()[id] || 0)}; lastTick = Date.now();
    if(cur.s >= LIMIT){ setTimeout(function(){ if(cur && cur.id === id) show('time'); }, 400); }
    timer = setInterval(tick, 1000); };
  window.madlikPlayStop = stop;
  /* שמירה: בלי תשלום, חלון משחק פתוח רק כשזמן הניסיון שלו נספר. אחרת (למשל אחרי יציאה מחלון התשלום) הוא נסגר */
  setInterval(function(){ if(has()) return; if(!document.querySelector('.gp-ov, .overlay')) return; if(!cur) closeGames(); else if(cur.s >= LIMIT && !(ov && ov._time && document.body.contains(ov))) show('time'); }, 1000);
  /* כשהזמן נגמר: מקשי המקלדת לא מגיעים למשחק שמאחורי החלון */
  ['keydown','keyup','keypress'].forEach(function(t){ document.addEventListener(t, function(e){ if(ov && ov._time && document.body.contains(ov) && !ov.contains(e.target)){ e.stopImmediatePropagation(); e.preventDefault(); } }, true); });
  function closeOverlayIfTime(){ if(ov && ov.querySelector('#mgT') && /נגמרו/.test(ov.querySelector('#mgT').textContent)) closeOverlay(); }
  addEventListener('pagehide', function(){ if(cur) save(cur.id, cur.s); });
  document.addEventListener('visibilitychange', function(){ lastTick = Date.now(); });

  /* חסימה מוקדמת של כפתורי הדפסה והורדה, לפני שמתחילה עבודה מיותרת */
  document.addEventListener('click', function(e){
    if(ok()) return;
    var b = e.target.closest && e.target.closest('#printHow,#doPrint,#mnPrintAll,#mnPdf,#mnGuidePrint,#mnGuidePdf,#fbnPrint,[data-needs-access]');
    if(b){ e.preventDefault(); e.stopImmediatePropagation(); show('print'); }
  }, true);
})();
/* בדפי הילדים להדפסה: גם הדפסה ישירה מהדפדפן (Ctrl+P) מציגה הודעה במקום החומר, למי שלא שילם */
(function(){ if(!/\/kids\//.test(location.pathname)) return; var s = document.createElement('style');
  s.textContent = '@media print{html:not(.has-access) body>*{display:none!important}html:not(.has-access) body::before{content:"ההדפסה פתוחה למי ששילם באתר מדליק";display:block;font:700 22pt Arial,sans-serif;text-align:center;padding:60mm 10mm;direction:rtl}}';
  (document.head || document.documentElement).appendChild(s); })();
