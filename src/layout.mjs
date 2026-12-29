import { days, hours, site, week } from './data.mjs';
import { context, day, esc, fullLogo, icon, logoShapes, mark, range, wordmark } from './ui.mjs';

export const nav = [
  ['membership', ['Membership', 'الاشتراكات']],
  ['services', ['Services', 'الخدمات']],
  ['classes', ['Classes schedule', 'جدول الحصص']],
  ['trainers', ['Trainers', 'المدربون']],
  ['opening-hours', ['Opening hours', 'أوقات الدوام']],
  ['contact', ['Contact us', 'تواصل معنا']],
];
/** Under "More" on wide screens. */
export const navMore = [
  ['fitness-tools', ['Fitness tools', 'حاسبات اللياقة']],
  ['gallery', ['Gallery', 'الصور']],
  ['careers', ['Careers', 'الوظائف']],
];
const home = ['index', ['Home', 'الرئيسية']];

/** Strings the browser script needs. */
const strings = (c) => ({
  open: c.t(['Open now, until {t}', 'مفتوح الآن حتى {t}']),
  opensToday: c.t(['Closed now, opens at {t}', 'مغلق الآن، يفتح الساعة {t}']),
  opensLater: c.t(['Closed now, opens {d} at {t}', 'مغلق الآن، يفتح {d} الساعة {t}']),
  am: c.t(['AM', 'صباحاً']), pm: c.t(['PM', 'مساءً']),
  soundOn: c.t(['Sound on', 'الصوت شغال']), soundOff: c.t(['Sound off', 'الصوت مكتوم']),
  play: c.t(['Play video', 'تشغيل الفيديو']), pause: c.t(['Pause video', 'إيقاف الفيديو']),
  required: c.t(['Fill in this field.', 'هذه الخانة مطلوبة.']),
  phone: c.t(['Enter a phone number, for example 0791234567.', 'اكتب رقم هاتف صحيح، مثل 0791234567.']),
  email: c.t(['Enter an email address, for example name@mail.com.', 'اكتب بريداً صحيحاً، مثل name@mail.com.']),
  fileType: c.t(['Choose an image, a PDF or a Word file.', 'اختر صورة أو ملف PDF أو Word.']),
  fileSize: c.t(['This file is over 10 MB. Choose a smaller one.', 'حجم الملف أكبر من 10 ميغابايت. اختر ملفاً أصغر.']),
  waDone: c.t(['WhatsApp is opening with your details. Press send there to finish.', 'يتم فتح واتساب وفيه تفاصيلك. اضغط إرسال هناك لإكمال الطلب.']),
  waCv: c.t(['WhatsApp is opening with your details. Attach your CV in the chat, then press send.', 'يتم فتح واتساب وفيه تفاصيلك. أرفق السيرة الذاتية في المحادثة ثم اضغط إرسال.']),
  waAgain: c.t(['Open WhatsApp', 'افتح واتساب']),
  sending: c.t(['Sending', 'جارٍ الإرسال']),
  sent: c.t(['We received your details and will call you.', 'وصلتنا تفاصيلك وسنتصل بك.']),
  failed: c.t([`This did not send. Check your connection and try again, or call ${site.phone}.`, `لم يتم الإرسال. تأكد من الاتصال وحاول مرة أخرى، أو اتصل على ${site.phone}.`]),
  days: days.map((d) => c.t(d)),
  save: c.t(['{n} JOD less than paying monthly', 'أقل بـ {n} دينار من الدفع شهرياً']),
  bmi: c.t([['Underweight', 'Healthy range', 'Overweight', 'Obese range'], ['تحت الوزن', 'ضمن الوزن الصحي', 'وزن زائد', 'ضمن نطاق السمنة']]),
  kcal: c.t(['kcal', 'سعرة']),
});

export const layout = (page, lang, version) => {
  const c = context(lang);
  const { t, base } = c;
  const file = page.slug === 'index' ? './' : `${page.slug}.html`;
  const other = c.ar ? `../${file === './' ? '' : file}` : `ar/${file === './' ? '' : file}`;
  const title = page.slug === 'index' ? t(page.title) : `${t(page.title)} | Vision Gym`;
  const abs = (dir) => `${site.url}${dir}${file === './' ? '' : file}`;
  const link = ([slug, label]) => `<li><a href="${slug === 'index' ? './' : `${slug}.html`}"${slug === page.slug ? ' aria-current="page"' : ''}>${t(label)}</a></li>`;
  const trial = (label) => `<a class="btn" href="contact.html?type=trial">${label}</a>`;
  const forms = ['contact', 'careers'].includes(page.slug);
  const chat = `<a class="wa" href="https://wa.me/${site.phoneIntl}" aria-label="${t(['Message us on WhatsApp', 'راسلنا على واتساب'])}">${icon.whatsapp}</a>`;
  const business = {
    '@context': 'https://schema.org', '@type': 'HealthClub', name: 'Vision Gym Jordan', url: site.url,
    telephone: `+${site.phoneIntl}`, email: site.email, address: { '@type': 'PostalAddress', addressLocality: 'Amman', addressCountry: 'JO' },
    hasMap: site.map, sameAs: [site.instagram, site.facebook],
    openingHoursSpecification: week.map((d) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: days[d][0], opens: `${String(hours[d][0]).padStart(2, '0')}:00`, closes: `${hours[d][1]}:00` })),
  };
  // 404 is served at any depth, so its links must not depend on the current folder.
  const baseTag = page.slug === '404' ? `<base href="${site.url}${c.ar ? 'ar/' : ''}">` : '';

  return `<!DOCTYPE html>
<html lang="${lang}" dir="${c.ar ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${baseTag}
<title>${title}</title>
<meta name="description" content="${esc(t(page.description))}">
${site.preview || page.slug === '404' ? '<meta name="robots" content="noindex">' : ''}
<meta name="theme-color" content="#050607">
<link rel="canonical" href="${abs(c.ar ? 'ar/' : '')}">
<link rel="alternate" hreflang="en" href="${abs('')}">
<link rel="alternate" hreflang="ar" href="${abs('ar/')}">
<link rel="alternate" hreflang="x-default" href="${abs('')}">
<meta property="og:url" content="${abs(c.ar ? 'ar/' : '')}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(t(page.description))}">
<meta property="og:image" content="${site.url}assets/img/share-logo.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Vision Gym Jordan">
<meta name="twitter:card" content="summary_large_image">
<meta property="og:type" content="website">
<link rel="icon" href="${base}assets/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${base}assets/apple-touch-icon.png">
${(c.ar ? ['almarai-300', 'almarai-400', 'anybody'] : ['anybody']).map((f) => `<link rel="preload" href="${base}assets/fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n')}
<link rel="stylesheet" href="${base}assets/site.css?v=${version}">
<script>(d=>{d.add('js','move');try{if(!sessionStorage.greeted&&!location.hash&&!document.hidden&&!matchMedia('(prefers-reduced-motion: reduce)').matches)d.add('hello');sessionStorage.greeted=1}catch(e){}})(document.documentElement.classList)</script>
<script type="speculationrules">{"prefetch":[{"where":{"href_matches":"/*"},"eagerness":"moderate"}]}</script>
<script type="application/ld+json">${JSON.stringify(business)}</script>
</head>
<body class="page-${page.slug}">
<a class="skip" href="#main">${t(['Skip to content', 'انتقل إلى المحتوى'])}</a>
${logoShapes}
<canvas class="strands" aria-hidden="true"></canvas>
<div class="hello-name" aria-hidden="true">${wordmark}</div>
<header class="top">
  <div class="bar">
    <a class="brand" href="./" aria-label="Vision Gym, ${t(['home', 'الرئيسية'])}">${mark()}${wordmark}</a>
    <nav id="menu" class="menu" aria-label="${t(['Main', 'القائمة الرئيسية'])}"><ul>${nav.map(link).join('')}<li class="more${navMore.some(([n]) => n === page.slug) ? ' here' : ''}"><button type="button" aria-expanded="false" aria-controls="more">${t(['More', 'المزيد'])}${icon.down}</button><ul id="more">${navMore.map(link).join('')}</ul></li></ul><i class="lens" aria-hidden="true"></i>
      <div class="menu-end">${trial(t(['Book a free trial', 'احجز جلسة مجانية']))}<a class="btn ghost" href="tel:+${site.phoneIntl}">${icon.phone}<span dir="ltr">${site.phone}</span></a></div></nav>
    <a class="lang" href="${other || './'}" lang="${c.ar ? 'en' : 'ar'}" hreflang="${c.ar ? 'en' : 'ar'}" aria-label="${c.ar ? 'EN, switch the site to English' : 'عربي، تحويل الموقع إلى العربية'}"><i></i><span lang="en">EN</span><span lang="ar">عربي</span></a>
    ${page.slug === 'contact' ? '' : trial(t(['Book a free trial', 'احجز جلسة مجانية']))}
    <button class="burger" type="button" aria-expanded="false" aria-controls="menu" aria-label="${t(['Menu', 'القائمة'])}"><i></i><i></i></button>
  </div>
</header>
<main id="main">
${page.body(c)}
</main>
<footer>
  <div class="wrap foot">
    <div>${fullLogo}<p class="status" data-status></p></div>
    <nav aria-label="${t(['Footer', 'روابط أسفل الصفحة'])}"><ul>${[home, ...nav, ...navMore].map(link).join('')}</ul></nav>
    <address>
      <a href="tel:+${site.phoneIntl}" dir="ltr">${site.phone}</a>
      <a href="mailto:${site.email}">${site.email}</a>
      <a href="${site.map}">${t(['Amman, Jordan', 'عمّان، الأردن'])}</a>
      <a href="${site.instagram}">Instagram</a>
      <a href="${site.facebook}">Facebook</a>
    </address>
    <dl class="foot-hours">
      <div><dt>${t(['Saturday to Wednesday', 'السبت إلى الأربعاء'])}</dt><dd>${range(c, 6)}</dd></div>
      <div><dt>${day(c, 4)}</dt><dd>${range(c, 4)}</dd></div>
      <div><dt>${day(c, 5)}</dt><dd>${range(c, 5)}</dd></div>
    </dl>
  </div>
</footer>
<aside class="dock" aria-label="${t(['Quick contact', 'تواصل سريع'])}">${forms ? '' : trial(t(['Book a free trial', 'احجز جلسة مجانية']))}${chat}</aside>
<script type="application/json" id="cfg">${JSON.stringify({ hours, wa: site.phoneIntl, endpoint: site.formEndpoint, s: strings(c) })}</script>
<script src="${base}assets/site.js?v=${version}" defer></script>
<script src="${base}assets/field.js?v=${version}" defer></script>
</body>
</html>
`;
};
