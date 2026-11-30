const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/T3LQ2XUSZZ';
const TG_LINK = 'https://t.me/oderzimie';
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = n => n.toLocaleString('ru-RU').replace(/ /g, ' ');
  const bar = $('#bar'); const fb = () => bar.classList.toggle('show', scrollY > 30);
  addEventListener('scroll', fb, { passive: true }); fb();
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const h = a.getAttribute('href'); if (h.length < 2) return; const t = $(h); if (!t) return;
    e.preventDefault(); scrollTo({ top: t.getBoundingClientRect().top + scrollY - 56, behavior: reduce ? 'auto' : 'smooth' });
  }));

  // ===== тахометр: стрелка растёт от 0 до 20 по этапам =====
  const NS = 'http://www.w3.org/2000/svg', CX = 200, CY = 210, R = 160, MAX = 20;
  const ang = v => Math.PI * (1 + v / MAX);
  const pt = (v, r) => [CX + r * Math.cos(ang(v)), CY + r * Math.sin(ang(v))];
  const arc = (a, b, r) => { const [x1, y1] = pt(a, r), [x2, y2] = pt(b, r); return 'M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'A' + r + ' ' + r + ' 0 0 1 ' + x2.toFixed(1) + ' ' + y2.toFixed(1); };
  try {
    $('#arcBase').setAttribute('d', arc(0, 16, R)); $('#arcRed').setAttribute('d', arc(16, 20, R));
    const tk = $('#ticks');
    for (let v = 0; v <= MAX; v++) {
      const big = v % 5 === 0, p1 = pt(v, R - 14), p2 = pt(v, R - (big ? 32 : 24));
      const l = document.createElementNS(NS, 'line');
      l.setAttribute('x1', p1[0].toFixed(1)); l.setAttribute('y1', p1[1].toFixed(1)); l.setAttribute('x2', p2[0].toFixed(1)); l.setAttribute('y2', p2[1].toFixed(1));
      l.setAttribute('stroke', v >= 16 ? '#e0262d' : '#14171b'); l.setAttribute('stroke-width', big ? 3 : 1.5); tk.appendChild(l);
      if (big) { const q = pt(v, R - 52), t = document.createElementNS(NS, 'text'); t.setAttribute('x', q[0].toFixed(1)); t.setAttribute('y', (q[1] + 6).toFixed(1)); t.setAttribute('text-anchor', 'middle'); t.setAttribute('font-size', '18'); t.setAttribute('font-weight', '700'); t.setAttribute('font-family', 'Onest,sans-serif'); t.textContent = v; tk.appendChild(t); }
    }
  } catch (e) { console.error(e); }
  const needle = $('#needle'), num = $('#num'), stages = [...document.querySelectorAll('#stages li')], scene = $('#scene');
  const stops = [0, 5, 10, 15, 20];
  let cur = 0, target = 0;
  const setN = v => { needle.setAttribute('transform', 'translate(' + CX + ' ' + CY + ') rotate(' + ((v / MAX) * 180 - 90) + ')'); num.textContent = Math.round(Math.min(MAX, Math.max(0, v))); };
  const progress = () => {
    const r = scene.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    const seg = Math.min(3, Math.floor(p * 4));
    target = p >= 0.97 ? 20 : stops[seg] + (stops[seg + 1] - stops[seg]) * Math.min(1, (p * 4 - seg) * 1.1);
    stages.forEach((s, k) => s.classList.toggle('on', k === seg));
    if (reduce) { cur = 20; setN(20); }
  };
  addEventListener('scroll', progress, { passive: true }); addEventListener('resize', progress); progress();
  if (reduce) setN(20); else {
    setN(0);
    const tick = () => { cur += (target - cur) * 0.12; if (Math.abs(target - cur) < 0.01) cur = target; setN(cur + (cur > 0 && cur < 20 ? Math.sin(performance.now() / 70) * 0.12 : 0)); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }

  // ===== калькулятор (цены только из брифа) =====
  const SVC = [['Создание сайтов и приложений', 100000], ['Брендинг и презентации', 50000], ['Реклама у блогеров и посевы', 300000], ['Авито реклама', 50000], ['Яндекс Директ', 100000], ['Внедрение AMO CRM и автоматизация отделов продаж', 100000], ['Настройка телефонии и внедрение роботов', 50000]];
  const list = $('#svcList'), total = $('#total'), note = $('#sumNote');
  SVC.forEach((it, i) => {
    const l = document.createElement('label'), c = document.createElement('input'), s = document.createElement('span'), b = document.createElement('b');
    c.type = 'checkbox'; c.value = i; s.textContent = it[0]; b.textContent = 'от ' + fmt(it[1]) + ' ₽'; l.append(c, s, b); list.appendChild(l);
  });
  let shown = 0, tgt = 0;
  const anim = () => { shown += (tgt - shown) * 0.25; if (Math.abs(tgt - shown) < 1) shown = tgt; total.textContent = fmt(Math.round(shown)); if (shown !== tgt) requestAnimationFrame(anim); };
  const calc = () => {
    const sel = [...list.querySelectorAll('input:checked')].map(c => SVC[c.value]);
    tgt = sel.reduce((a, s) => a + s[1], 0);
    note.textContent = sel.length ? 'Это минимальная сумма «от». Точную цену назовём после бесплатной диагностики.' : 'Отметьте услуги слева. Если не знаете, что нужно, начните с диагностики: она бесплатна.';
    if (reduce) { shown = tgt; total.textContent = fmt(tgt); } else requestAnimationFrame(anim);
    $('#cmt').dataset.svc = sel.map(s => s[0]).join('; ');
  };
  list.addEventListener('change', calc);
  $('#toForm').addEventListener('click', () => { const c = $('#cmt'), s = c.dataset.svc; if (s && !c.value) c.value = 'Интересует: ' + s; });

  // ===== форма =====
  const form = $('#leadForm');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]'), orig = btn.textContent, msg = $('#msg');
    const payload = {}; new FormData(form).forEach((v, k) => { payload[k] = v; });
    if (payload._gotcha) return;
    msg.textContent = '';
    if (!payload.name.trim() || !payload.contact.trim()) { msg.textContent = 'Укажите имя и телефон или Telegram.'; return; }
    if (!form.consent.checked) { msg.textContent = 'Отметьте согласие на обработку персональных данных.'; return; }
    payload.phone = payload.contact; payload.comment = 'Бесплатная диагностика. ' + (payload.comment || ''); delete payload.consent;
    const tgLink = TG_LINK + '?text=' + encodeURIComponent('Заявка с сайта. Имя: ' + payload.name + '. Контакт: ' + payload.contact + '. ' + payload.comment);
    btn.disabled = true; btn.textContent = 'Отправляем...';
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 8000);
    try {
      const r = await fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: ctrl.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      msg.textContent = 'Заявка отправлена. Скоро свяжемся.'; form.reset();
    } catch (err) {
      console.error(err);
      msg.textContent = 'Заявка не ушла автоматически. Отправьте её одним касанием в Telegram: ';
      const a = document.createElement('a'); a.href = tgLink; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'отправить в Telegram';
      msg.append(a, '. Текст уже готов, останется нажать «Отправить».');
    } finally { clearTimeout(timer); btn.disabled = false; btn.textContent = orig; }
  });
})();
