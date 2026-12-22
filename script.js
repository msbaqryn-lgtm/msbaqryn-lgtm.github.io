'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

/* ===== قائمة الجوال ===== */
const menuToggle = $('#menuToggle');
const navLinks = $('#navLinks');

function setMenu(open) {
  navLinks.classList.toggle('open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
}

menuToggle.addEventListener('click', () => setMenu(!navLinks.classList.contains('open')));
navLinks.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
document.addEventListener('click', (e) => { if (!e.target.closest('#navbar')) setMenu(false); });

/* ===== ظل الشريط والرابط النشط ===== */
const sections = $$('main > section');
const links = $$('a', navLinks);

function onScroll() {
  $('#navbar').classList.toggle('scrolled', window.scrollY > 10);

  const atBottom = window.innerHeight + window.scrollY >= document.body.scrollHeight - 4;
  let current = sections[0];
  sections.forEach((s) => { if (s.getBoundingClientRect().top <= window.innerHeight * 0.35) current = s; });
  if (atBottom) current = sections[sections.length - 1];

  links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + current.id));
}

window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ===== حركة الظهور عند التمرير ===== */
const revealItems = $$('.reveal');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1 });
  revealItems.forEach((el) => observer.observe(el));
} else {
  revealItems.forEach((el) => el.classList.add('visible'));
}

/* ===== تصفية المشاريع ===== */
const filters = $$('.filter');
const projects = $$('.project');

filters.forEach((button) => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    filters.forEach((b) => {
      b.classList.toggle('active', b === button);
      b.setAttribute('aria-pressed', String(b === button));
    });
    projects.forEach((card) => {
      card.hidden = filter !== 'all' && card.dataset.category !== filter;
      if (!card.hidden) card.classList.add('visible');
    });
  });
});

/* ===== النافذة المنبثقة ===== */
const modal = $('#modal');

function openModal(card) {
  const action = $('.action', card);
  const handle = $('.handle', card);

  $('#modalTag').textContent = $('.tag', card).textContent;
  $('#modalTitle').textContent = $('h3', card).textContent + (handle ? ' (\u2066' + handle.textContent.trim() + '\u2069)' : '');
  $('#modalDesc').textContent = $('.desc', card).textContent;
  $('#modalStack').replaceChildren(...$$('.stack li', card).map((li) => li.cloneNode(true)));
  $('#modalAction').href = action.href;
  $('#modalAction').textContent = action.textContent;

  modal.showModal();
  document.body.classList.add('modal-open');
}

// الضغط على أي مكان في البطاقة يفتح التفاصيل، ما عدا زر التحميل/المعاينة
projects.forEach((card) => {
  card.addEventListener('click', (e) => { if (!e.target.closest('a')) openModal(card); });
});

$('#modalClose').addEventListener('click', () => modal.close());
modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });
modal.addEventListener('close', () => document.body.classList.remove('modal-open'));

/* ===== نموذج التواصل =====
   GitHub Pages لا يشغّل خادماً، لذا يفتح النموذج تطبيق البريد برسالة جاهزة */
$('#contactForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const data = new FormData(e.target);
  const subject = `رسالة من ${data.get('name').trim()} عبر الموقع`;
  const body = `${data.get('message').trim()}\n\nالاسم: ${data.get('name').trim()}\nالبريد: ${data.get('email').trim()}`;

  window.location.href = `mailto:m.s.baqryn@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  $('#formStatus').textContent = 'اضغط «إرسال» في تطبيق البريد لإتمام الإرسال. إن لم يفتح، راسلني على m.s.baqryn@gmail.com';
});
