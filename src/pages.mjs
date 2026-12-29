import { bookingTypes, classes, hours, included, packs, schedule, site, terms, trainers, week } from './data.mjs';
import { clock, context, day, esc, fill, icon, img, range, sample } from './ui.mjs';

const btn = (href, label, kind = '') => `<a class="btn ${kind}" href="${href}">${label}${kind.includes('ghost') ? '' : icon.arrow}</a>`;
/** shape: what the light strands form beside the title (see assets/field.js). */
const opening = (c, shape, lines, text, extra = '') => `
<section class="opening wrap" data-shape="${shape}">
  ${fill('h1', lines, 'load')}
  <div class="opening-text"><p>${text}</p>${extra}</div>
</section>`;

/* Photos, in walking order: from the wall sign to the washrooms. */
const photos = [
  ['sign', ['The Vision Gym sign on the wall', 'لوحة Vision Gym على الجدار'], ['Entrance', 'المدخل']],
  ['reception', ['Reception desk with the neon logo', 'مكتب الاستقبال وعليه الشعار المضيء'], ['Reception', 'الاستقبال']],
  ['floor', ['Gym floor with cable machines and cardio', 'صالة التدريب والأجهزة'], ['Gym floor', 'صالة التدريب']],
  ['dumbbell', ['A 7.5 kg dumbbell on the rack', 'دمبل 7.5 كغ على الحامل'], ['Free weights', 'الأوزان الحرة']],
  ['coaching', ['A trainer spotting a dumbbell press', 'مدرب يساعد متدرباً في تمرين الدمبل'], ['Personal training', 'التدريب الشخصي']],
  ['kettlebells', ['Kettlebells under blue light', 'كيتل بل تحت الإضاءة الزرقاء'], ['Kettlebells', 'الكيتل بل']],
  ['washroom', ['Washroom with a long mirror and two basins', 'دورة المياه بمرآة طويلة ومغسلتين'], ['Washrooms', 'دورات المياه']],
];

const services = [
  { id: 'pt', image: 'coaching', name: ['Personal training', 'التدريب الشخصي'],
    line: ['One trainer, one client, an hour at a time', 'مدرب واحد لك وحدك، ساعة في كل جلسة'],
    text: ['You train alone with one trainer. They write your plan, stand beside you for every set, note the weight you lifted and raise it when you are ready.', 'تتمرّن وحدك مع مدرب واحد. يكتب خطتك، ويقف بجانبك في كل مجموعة، ويسجّل الوزن الذي رفعته، ويزيده عندما تكون جاهزاً.'] },
  { id: 'ems', image: 'ems-trainer', name: ['EMS training', 'تدريب EMS'],
    line: ['20 minutes in the Visionbody suit, with a trainer', '20 دقيقة ببدلة Visionbody ومعك مدرب'],
    text: ['A Visionbody suit sends light electrical pulses to your muscles while you move. Sessions take 20 minutes, once or twice a week, always with a trainer.', 'بدلة Visionbody ترسل نبضات كهربائية خفيفة إلى عضلاتك أثناء الحركة. الجلسة 20 دقيقة، مرة أو مرتين في الأسبوع، ودائماً مع مدرب.'] },
  { id: 'class', image: 'kettlebells', name: ['Group classes', 'الحصص الجماعية'],
    line: ['Strength, HIIT, kettlebell, core, mobility and boxing', 'قوة وHIIT وكيتل بل ووسط ومرونة وملاكمة'],
    text: ['Strength, HIIT, kettlebell, core, mobility and boxing fit. Classes run every day and last 45 to 60 minutes.', 'قوة وHIIT وكيتل بل وعضلات الوسط ومرونة ولياقة الملاكمة. في كل يوم حصص، ومدة الحصة من 45 إلى 60 دقيقة.'] },
  { id: 'membership', image: 'floor', name: ['Gym floor', 'صالة التدريب'],
    line: ['Free weights, cables and cardio', 'أوزان حرة وأجهزة وكارديو'],
    text: ['Dumbbells, plates, cable machines, a boxing bag and cardio, open to members every day of the week.', 'دمبلز وأوزان وأجهزة كيبل وكيس ملاكمة وكارديو، مفتوحة للمشتركين كل أيام الأسبوع.'] },
];

/** Service cards that pin and pile up on each other while the page scrolls. */
const serviceStack = (c, full) => `<ul class="stack" data-stack>${services.map((s) => {
  const { t } = c;
  const book = s.id === 'membership' ? btn('membership.html', t(['See memberships', 'شاهد الاشتراكات'])) : btn(`contact.html?type=${s.id}`, `${t(['Book a session', 'احجز جلسة'])}<span class="sr">: ${t(s.name)}</span>`);
  const more = !full ? btn(`services.html#${s.id}`, `${t(['Details', 'التفاصيل'])}<span class="sr"> ${t(s.name)}</span>`, 'ghost')
    : s.id === 'class' ? btn('classes.html', t(['See the classes schedule', 'شاهد جدول الحصص']), 'ghost')
      : s.id === 'ems' ? btn('./#ems', t(['How EMS works', 'كيف يعمل EMS']), 'ghost') : '';
  return `
  <li${full ? ` id="${s.id}"` : ''}><article>
    <div class="pic">${img(c, s.image, '', { sizes: '(max-width: 900px) 92vw, 620px' })}</div>
    <div class="say"><${full ? 'h2' : 'h3'}>${t(s.name)}</${full ? 'h2' : 'h3'}><p>${t(full ? s.text : s.line)}</p><div class="actions">${book}${more}</div></div>
    <i class="shade"></i>
  </article></li>`;
}).join('')}
</ul>`;

const steps = [
  ['ems-suit', ['You put on the suit', 'تلبس البدلة'], ['It is wireless and fitted, with pads over the large muscle groups: back, chest, core, arms and legs.', 'بدلة لاسلكية على قياسك، فيها وسائد فوق العضلات الكبيرة: الظهر والصدر والوسط والذراعين والساقين.'], ['Back of the EMS suit, with pads over the muscles', 'ظهر بدلة EMS وعليه الوسائد فوق العضلات']],
  ['ems-tablet', ['The trainer sets the level', 'المدرب يضبط الشدة'], ['Each muscle group has its own setting on the tablet. It starts light and goes up only when you say so.', 'لكل مجموعة عضلية إعداد خاص على التابلت. نبدأ بشدة خفيفة ولا نرفعها إلا بموافقتك.'], ['Trainer holding the tablet that controls the suit', 'المدرب يحمل التابلت الذي يتحكم بالبدلة']],
  ['ems-roller', ['You train for 20 minutes', 'تتمرّن 20 دقيقة'], ['Simple exercises while the pulses add work to every muscle. Then you rest for at least two days.', 'تمارين بسيطة بينما تزيد النبضات الجهد على كل عضلة. بعدها ترتاح يومين على الأقل.'], ['Training in the EMS suit on a foam roller', 'تمرين ببدلة EMS على الرولر']],
];

const emsSection = (c, tag = 'h2') => {
  const { t } = c;
  return `
<section class="ems" id="ems">
  <div class="wrap ems-open">
    <div class="ems-photo grow" data-p>${img(c, 'ems-trainer', t(['Trainer wearing the Visionbody EMS suit', 'مدرب يرتدي بدلة Visionbody']), { sizes: '(max-width: 900px) 92vw, 460px' })}</div>
    <div>
      ${fill(tag, t([['EMS training', 'in 20 minutes'], ['تدريب EMS', 'في 20 دقيقة']]), '', 'data-p')}
      <p class="lead">${t(['EMS stands for electrical muscle stimulation. The Visionbody suit sends small pulses that make your muscles contract while you exercise. One or two sessions a week is enough.', 'EMS تعني التحفيز الكهربائي للعضلات. تلبس بدلة Visionbody، ونبضات خفيفة تجعل عضلاتك تنقبض وأنت تتمرّن. تكفيك جلسة أو جلستان في الأسبوع.'])}</p>
      ${btn('contact.html?type=trial', t(['Book a free trial session', 'احجز جلسة تجريبية مجانية']))}
    </div>
  </div>
  <div class="demo" data-demo><div class="demo-pin"><div class="wrap">
    <h3>${t(['Move the level and watch the muscle contract', 'حرّك الشدة وشاهد العضلة تنقبض'])}</h3>
    <div class="level"><label for="level">${t(['Pulse level', 'شدة النبضة'])}</label><output for="level" data-level-out>3</output>
      <input id="level" type="range" min="0" max="10" step="1" value="3" data-level></div>
    <p class="note">${t(['A drawing of the idea, not a medical simulation. In the gym your trainer sets the level with you.', 'رسم يوضح الفكرة وليس محاكاة طبية. في النادي يضبط المدرب الشدة معك.'])}</p>
  </div></div></div>
  <div class="steps" data-steps>
    <div class="stage" aria-hidden="true"><div class="stage-in">${steps.map(([n], i) => img(c, n, '', { cls: i ? '' : 'on', sizes: '(max-width: 900px) 100vw, 620px' })).join('')}</div></div>
    <ol>${steps.map(([n, h, p, alt], i) => `
      <li><div class="panel step">${img(c, n, t(alt), { cls: 'inline' })}<h3><b>${i + 1}</b>${t(h)}</h3><p>${t(p)}</p></div></li>`).join('')}
    </ol>
  </div>
  <div class="wrap facts">
    <div><h3>${t(['What the research says', 'ماذا تقول الأبحاث'])}</h3>
      <p>${t(['A 2021 review of 16 studies with 897 people found large gains in muscle mass and strength. It found no significant change in body fat, so do not count on EMS alone to lose weight.', 'مراجعة علمية من 2021 شملت 16 دراسة و897 شخصاً وجدت زيادة كبيرة في الكتلة العضلية والقوة، ولم تجد تغيّراً مهماً في دهون الجسم. إذا كان هدفك إنزال الوزن، فلا تعتمد على EMS وحده.'])}
      <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7952886/">${t(['Read the review', 'اقرأ المراجعة'])}</a></p></div>
    <div><h3>${t(['Who should not use it', 'من لا يناسبه'])}</h3>
      <p>${t(['EMS is not for you if you are pregnant, have a pacemaker or another electrical implant, or have epilepsy, a neurological disease, a heart rhythm or circulation problem, or untreated high blood pressure. Tell your trainer about any condition, and ask your doctor if you are unsure.', 'لا يناسب EMS الحامل، ولا من لديه منظّم قلب أو أي جهاز كهربائي مزروع، أو صرع أو مرض عصبي، أو مشكلة في نظم القلب أو الدورة الدموية، أو ضغط مرتفع غير معالج. أخبر مدربك بأي حالة صحية، واسأل طبيبك إذا لم تكن متأكداً.'])}
      <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC11058671/">${t(['Medical guidance', 'الإرشادات الطبية'])}</a></p></div>
  </div>
</section>`;
};

/** Last block on a page. Each page asks the question its visitor is likely to have. */
const closing = (c, lines = [['The first session', 'is free'], ['الجلسة الأولى', 'مجانية']], text = ['Come in sports clothes, meet a trainer and try a session. You pay nothing.', 'تعال بملابس رياضية، وتعرّف على المدرب، وجرّب جلسة كاملة بدون أي دفعة.'], action = btn('contact.html?type=trial', c.t(['Book a free trial session', 'احجز جلسة تجريبية مجانية']))) => `
<section class="closing" data-p>
  <div class="wrap closing-in"><div>
    ${fill('h2', c.t(lines), '', 'data-p')}
    <p class="lead">${c.t(text)}</p>
    ${action}
  </div><div class="spot"></div></div>
</section>`;

const hoursChart = (c) => `
<ul class="week" data-week>${week.map((d) => `
  <li data-day="${d}" style="--o:${hours[d][0]};--c:${hours[d][1]}">
    <span class="d">${day(c, d)}</span>
    <span class="track"><i data-p></i></span>
    <span class="h">${range(c, d)}</span>
  </li>`).join('')}
</ul>`;

const field = (c, { id, label, type = 'text', req, cls = '', attrs = '', control }) => `
<div class="field ${cls}">
  <label for="${id}">${c.t(label)}${req ? '' : ` <small>${c.t(['(optional)', '(اختياري)'])}</small>`}</label>
  ${control || `<input id="${id}" name="${id}" type="${type}" ${req ? 'required' : ''} ${attrs} aria-describedby="${id}-e">`}
  <p class="err" id="${id}-e"></p>
</div>`;

const formEnd = (c, label, note) => `
<div class="form-end">
  <button class="btn" type="submit">${c.t(site.formEndpoint ? ['Send', 'إرسال'] : label)}</button>
  ${site.formEndpoint ? '' : `<p class="note">${c.t(note)}</p>`}
</div>
<p class="result" role="status" tabindex="-1" hidden></p>`;

export const pages = [
  {
    slug: 'index',
    title: ['Vision Gym Jordan | Power Driven Training in Amman', 'Vision Gym الأردن | تدريب تقوده القوة في عمّان'],
    description: ['Personal training, EMS sessions and group classes in Amman. Book a free trial session at Vision Gym.', 'تدريب شخصي وجلسات EMS وحصص جماعية في عمّان. احجز جلسة تجريبية مجانية في Vision Gym.'],
    body: (c) => {
      const { t, base } = c;
      return `
<section class="hero" data-hero>
  <div class="hero-pin">
    <div class="wrap hero-in">
      <div class="hero-text">
        ${fill('h1', t([['Power', 'driven', 'training'], ['تدريب', 'تقوده', 'القوة']]), 'load huge')}
        <p class="lead">${t(['A gym in Amman for personal training, EMS and group classes. Open every day, and your first session is free.', 'نادٍ في عمّان للتدريب الشخصي وEMS والحصص الجماعية. مفتوح كل يوم، وأول جلسة مجانية.'])}</p>
        <div class="actions">${btn('contact.html?type=trial', t(['Book a free trial session', 'احجز جلسة تجريبية مجانية']))}${btn('membership.html', t(['See memberships', 'شاهد الاشتراكات']), 'ghost')}</div>
        <p class="status" data-status></p>
      </div>
      <div class="frame-move"><div class="frame" data-tilt>
        <div class="frame-in">
          <video poster="${base}assets/img/promo.webp" data-src="${base}assets/promo.mp4" width="720" height="1280" muted loop playsinline preload="none" aria-label="${t(['Short film of the gym', 'فيديو قصير عن النادي'])}"></video>
          <div class="controls"><button type="button" data-play aria-label="${t(['Play video', 'تشغيل الفيديو'])}">${icon.play}</button><button type="button" data-sound aria-pressed="false"><i class="knob"><b>${icon.sound}</b></i><span>${t(['Sound off', 'الصوت مكتوم'])}</span></button></div>
        </div>
      </div></div>
    </div>
    <div class="promise"><p data-words>${t(['Your trainer stands next to the rack, counts with you, stops you when your back starts to round, and hands you the 10 kg on the day the 7.5 kg gets easy.', 'يقف المدرب بجانبك عند الأوزان، ويعدّ معك، ويوقفك إذا بدأ ظهرك ينحني، ويعطيك دمبل 10 كيلو في اليوم الذي يصبح فيه 7.5 كيلو سهلاً عليك.'])}</p></div>
  </div>
</section>

<section class="walk" data-walk aria-label="${t(['A walk through the gym', 'جولة في النادي'])}">
  <div class="walk-pin">
    <div class="walk-row" tabindex="0" role="group" aria-label="${t(['Gym photos', 'صور النادي'])}">${photos.map(([n, a, place]) => `<figure>${img(c, n, t(a), { sizes: '(max-width: 900px) 64vw, 400px' })}<figcaption>${t(place)}</figcaption></figure>`).join('')}</div>
    <div class="walk-bar" aria-hidden="true"><i></i></div>
  </div>
</section>

${emsSection(c)}

<section class="wrap ways">
  ${fill('h2', t([['Ways to train'], ['طرق التدريب']]), '', 'data-p')}
  ${serviceStack(c, false)}
</section>

<section class="light visit">
  <div class="wrap visit-in">
    <div>
    ${fill('h2', t([['Open every day'], ['مفتوح كل يوم']]), '', 'data-p')}
    <p class="status" data-status></p>
    <ul class="hours">${week.map((d) => `<li data-day="${d}"><span>${day(c, d)}</span><span>${range(c, d)}</span></li>`).join('')}</ul>
    <div class="actions">${btn(site.map, t(['Get directions', 'الموقع على الخريطة']))}${btn('classes.html', t(['See the classes schedule', 'شاهد جدول الحصص']), 'ghost')}</div>
    </div>
    <div class="dial" aria-hidden="true">${[0, 6, 12, 18].map((h) => `<span>${clock(c, h)}</span>`).join('')}<i></i></div>
  </div>
</section>
${closing(c)}`;
    },
  },

  {
    slug: 'membership',
    title: ['Membership', 'الاشتراكات'],
    description: ['Membership lengths and session packs at Vision Gym, Amman.', 'مدد الاشتراك وباقات الجلسات في Vision Gym عمّان.'],
    body: (c) => {
      const { t } = c;
      const jod = t(['JOD', 'دينار']);
      return `
${opening(c, 'plates', t([['Membership'], ['الاشتراكات']]), t(['Every membership includes the same things. The longer you sign up for, the less you pay per month.', 'كل الاشتراكات تشمل الأشياء نفسها، وكلما طالت المدة قلّ السعر الشهري.']), sample(c, 'These prices are samples until the gym confirms them.', 'هذه الأسعار تجريبية إلى أن يؤكدها النادي.'))}
<section class="wrap plans">
  <form class="plan" data-terms>
    <fieldset><legend>${t(['How long?', 'كم المدة؟'])}</legend><div class="plates">
      ${terms.map((m, i) => `<label><input type="radio" name="term" value="${i}" data-months="${m.months}" data-price="${m.price}" data-save="${terms[0].price * m.months - m.price}" data-name="${esc(t(m.name))}" ${i === 2 ? 'checked' : ''}><span><b>${t(m.name)}</b><em>${Math.round(m.price / m.months)} ${jod} ${t(['a month', 'في الشهر'])}</em></span></label>`).join('')}
    </div></fieldset>
    <div class="price"><p aria-live="polite"><strong data-total>${terms[2].price}</strong> ${jod}</p>
      <p><span>${t(['Paid once, for', 'دفعة واحدة عن'])} <span data-term style="display:inline">${t(terms[2].name)}</span></span><span class="save" data-save></span></p>
      <a class="btn" data-join href="contact.html?type=membership">${t(['Ask to join', 'اطلب الاشتراك'])}${icon.arrow}</a></div>
  </form>
  <div class="gets"><h2>${t(['Included', 'يشمل الاشتراك'])}</h2><ul>${included.map((x) => `<li>${t(x)}</li>`).join('')}</ul></div>
</section>
<section class="light"><div class="wrap">
  ${fill('h2', t([['Session packs'], ['باقات الجلسات']]), '', 'data-p')}
  <ul class="packs">${packs.map((p) => `<li><h3>${t(p.name)}</h3><p>${t(p.detail)}</p><b>${p.price ? `${p.price} ${jod}` : t(['Free', 'مجاناً'])}</b><a class="btn ghost" href="contact.html?type=${p.book}">${t(['Book', 'احجز'])}<span class="sr"> ${t(p.name)}</span></a></li>`).join('')}</ul>
</div></section>
${closing(c, [['Try it', 'before you pay'], ['جرّب', 'قبل أن تدفع']])}`;
    },
  },

  {
    slug: 'trainers',
    title: ['Trainers', 'المدربون'],
    description: ['Meet the trainers at Vision Gym, Amman.', 'تعرّف على مدربي Vision Gym في عمّان.'],
    body: (c) => {
      const { t } = c;
      return `
${opening(c, 'muscle', t([['The trainers'], ['المدربون']]), t(['Choose a trainer to book with them. The bright letters are the days they work.', 'اختر المدرب لتحجز معه. الأيام المضيئة هي أيام دوامه.']), sample(c, 'These names are samples. The real team and their photos go here.', 'هذه الأسماء تجريبية. هنا ستظهر أسماء الفريق الحقيقي وصوره.'))}
<section class="wrap"><ul class="team">${trainers.map((p) => `
  <li><a href="contact.html?type=pt&amp;with=${encodeURIComponent(t(p.name))}">
    <span class="who"><b>${t(p.name)}</b><em>${t(p.role)}</em></span>
    <span class="bio">${t(p.bio)}</span>
    <span class="on-days"><span class="sr">${p.days.map((d) => day(c, d)).join(t([', ', '، ']))}</span>${week.map((d) => `<i aria-hidden="true"${p.days.includes(d) ? ' class="in"' : ''}>${t([['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'], ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س']])[d]}</i>`).join('')}</span>
    <span class="go">${t(['Book', 'احجز'])}${icon.arrow}</span>
  </a></li>`).join('')}
</ul></section>
${closing(c, [['Not sure', 'who to pick?'], ['لا تعرف', 'من تختار؟']], ['Come to the free trial session. We will ask what you want to work on and introduce you to the right trainer.', 'تعال إلى الجلسة التجريبية المجانية. نسألك عن هدفك ونعرّفك على المدرب المناسب.'])}`;
    },
  },

  {
    slug: 'opening-hours',
    title: ['Opening hours', 'أوقات الدوام'],
    description: [
      `Vision Gym opening hours: Saturday to Wednesday ${range(context('en'), 6)}, Thursday ${range(context('en'), 4)}, Friday ${range(context('en'), 5)}.`,
      `أوقات دوام Vision Gym: السبت إلى الأربعاء ${range(context('ar'), 6)}، الخميس ${range(context('ar'), 4)}، الجمعة ${range(context('ar'), 5)}.`,
    ],
    body: (c) => {
      const { t } = c;
      return `
${opening(c, 'hours', t([['Opening hours'], ['أوقات الدوام']]), `<span class="status" data-status></span>`)}
<section class="light"><div class="wrap">
  ${hoursChart(c)}
  <div class="actions">${btn(site.map, t(['Get directions', 'الموقع على الخريطة']))}${btn(`tel:+${site.phoneIntl}`, t(['Call the gym', 'اتصل بالنادي']), 'ghost')}</div>
</div></section>
${closing(c)}`;
    },
  },

  {
    slug: 'services',
    title: ['Services', 'الخدمات'],
    description: ['Personal training, EMS, group classes and the gym floor at Vision Gym, Amman.', 'التدريب الشخصي وEMS والحصص الجماعية وصالة التدريب في Vision Gym عمّان.'],
    body: (c) => {
      const { t } = c;
      return `
${opening(c, 'kettlebell', t([['Services'], ['الخدمات']]), t(['Personal training, EMS, classes and the gym floor. You can combine them.', 'التدريب الشخصي وEMS والحصص وصالة التدريب، ويمكنك الجمع بينها.']))}
<div class="wrap ways">${serviceStack(c, true)}</div>
${closing(c)}`;
    },
  },

  {
    slug: 'classes',
    title: ['Classes schedule', 'جدول الحصص'],
    description: ['Weekly group class schedule at Vision Gym, Amman.', 'الجدول الأسبوعي للحصص الجماعية في Vision Gym عمّان.'],
    body: (c) => {
      const { t } = c;
      return `
${opening(c, 'wave', t([['Classes', 'this week'], ['حصص', 'هذا الأسبوع']]), t(['Tap a class to reserve a place. Classes are included in every membership.', 'اضغط على الحصة لتحجز مكانك. الحصص مشمولة في كل اشتراك.']), sample(c, 'These class times are samples until the gym confirms them.', 'أوقات الحصص هذه تجريبية إلى أن يؤكدها النادي.'))}
<section class="wrap" data-classes>
  <div class="chips" role="group" aria-label="${t(['Filter by class', 'تصفية حسب الحصة'])}"><button type="button" data-c="" aria-pressed="true">${t(['All classes', 'كل الحصص'])}</button>${Object.entries(classes).map(([k, n]) => `<button type="button" data-c="${k}" aria-pressed="false">${t(n)}</button>`).join('')}</div>
  <div class="timetable">${week.map((d) => `
    <section data-day="${d}"><h2>${day(c, d)}</h2><ul>${schedule.filter((s) => s.day === d).map((s) => {
      const [h, m] = s.at.split(':').map(Number);
      const when = clock(c, h, m);
      const q = new URLSearchParams({ type: 'class', class: t(classes[s.c]), day: d, at: when, h: h + m / 60 });
      return `<li data-c="${s.c}"><a href="contact.html?${esc(q)}"><time datetime="${s.at}">${when}</time><b>${t(classes[s.c])}</b><span>${t(trainers[s.t].name)}</span><span>${s.min} ${t(['min', 'دقيقة'])}</span></a></li>`;
    }).join('')}</ul></section>`).join('')}
  </div>
</section>
${closing(c)}`;
    },
  },

  {
    slug: 'fitness-tools',
    title: ['Fitness tools', 'حاسبات اللياقة'],
    description: ['BMI, BMR and TDEE calculators from Vision Gym.', 'حاسبات BMI وBMR وTDEE من Vision Gym.'],
    body: (c) => {
      const { t } = c;
      const slide = (id, label, min, max, val, unit) => `
<div class="slide"><label for="${id}">${t(label)}</label><span class="num"><input id="${id}-n" type="number" inputmode="decimal" min="${min}" max="${max}" value="${val}" aria-label="${t(label)}"> ${t(unit)}</span><input id="${id}" type="range" min="${min}" max="${max}" value="${val}"></div>`;
      return `
${opening(c, 'muscle', t([['BMI, BMR', 'and TDEE'], ['حاسبات', 'اللياقة']]), t(['Move the sliders to your age, height and weight. All three results change with them.', 'حرّك المؤشرات إلى عمرك وطولك ووزنك، فتظهر نتائج BMI وBMR وTDEE مباشرة.']))}
<section class="wrap calc" data-calc>
  <form>
    <fieldset class="seg"><legend>${t(['Sex', 'الجنس'])}</legend><div><label><input type="radio" name="sex" value="m" checked><i></i><span>${t(['Male', 'ذكر'])}</span></label><label><input type="radio" name="sex" value="f"><span>${t(['Female', 'أنثى'])}</span></label></div></fieldset>
    ${slide('age', ['Age', 'العمر'], 18, 80, 30, ['years', 'سنة'])}
    ${slide('height', ['Height', 'الطول'], 130, 215, 172, ['cm', 'سم'])}
    ${slide('weight', ['Weight', 'الوزن'], 35, 200, 75, ['kg', 'كغ'])}
    <div class="field"><label for="activity">${t(['Activity in a normal week', 'نشاطك في الأسبوع العادي'])}</label>
      <select id="activity">
        <option value="1.2">${t(['Little or no exercise', 'قليل أو بدون تمرين'])}</option>
        <option value="1.375">${t(['Light, 1 to 3 days', 'خفيف، 1 إلى 3 أيام'])}</option>
        <option value="1.55" selected>${t(['Moderate, 3 to 5 days', 'متوسط، 3 إلى 5 أيام'])}</option>
        <option value="1.725">${t(['Hard, 6 to 7 days', 'قوي، 6 إلى 7 أيام'])}</option>
        <option value="1.9">${t(['Very hard, or a physical job', 'قوي جداً أو عمل بدني'])}</option>
      </select></div>
  </form>
  <div class="results" aria-live="polite">
    <article class="bmi"><h2>BMI</h2><p>${t(['Your weight for your height', 'وزنك بالنسبة لطولك'])}</p><output data-o="bmi"></output><div class="scale" dir="ltr" aria-hidden="true"><i></i><i></i><i></i><i></i><b data-o="pin"></b></div><p class="verdict" data-o="band"></p></article>
    <article><h2>BMR</h2><p>${t(['Calories your body burns at rest in a day', 'السعرات التي يحرقها جسمك في اليوم وقت الراحة'])}</p><output data-o="bmr"></output></article>
    <article><h2>TDEE</h2><p>${t(['Calories you burn in a day with your activity', 'السعرات التي تحرقها في اليوم مع نشاطك'])}</p><output data-o="tdee"></output></article>
    <p class="note">${t(['These are estimates for adults, using the Mifflin-St Jeor formula. BMI does not separate muscle from fat. They do not replace medical advice.', 'هذه نتائج تقديرية للبالغين حسب معادلة Mifflin-St Jeor. لا يفرّق BMI بين العضل والدهون، ولا تغني النتائج عن استشارة الطبيب.'])}</p>
  </div>
</section>
${closing(c, [['What to do with', 'these numbers'], ['ماذا تفعل', 'بهذه الأرقام؟']], ['Bring them to a free trial session and a trainer will turn them into a training plan.', 'أحضرها معك إلى جلسة تجريبية مجانية، ويضع لك المدرب خطة تدريب على أساسها.'])}`;
    },
  },

  {
    slug: 'gallery',
    title: ['Gallery', 'الصور'],
    description: ['Photos of Vision Gym in Amman.', 'صور من Vision Gym في عمّان.'],
    body: (c) => {
      const { t } = c;
      return `
${opening(c, 'corridor', t([['Inside the gym'], ['داخل النادي']]), t(['Tap a photo to see it full size.', 'اضغط على أي صورة لعرضها بالحجم الكامل.']))}
<section class="wrap"><div class="slices" data-gallery>${photos.map(([n, a], i) => `<button type="button" data-i="${i}" ${i === 2 ? 'class="wide"' : ''}>${img(c, n, t(a), { sizes: '(max-width: 760px) 46vw, 440px', eager: i < 3 })}</button>`).join('')}</div></section>
<dialog class="viewer" aria-label="${t(['Photo', 'صورة'])}"><img alt="" width="941" height="1672"><div class="viewer-bar"><button type="button" data-prev>${t(['Previous', 'السابقة'])}</button><button type="button" data-next>${t(['Next', 'التالية'])}</button><button type="button" data-close>${t(['Close', 'إغلاق'])}</button></div></dialog>
${closing(c, [['Come and', 'see it'], ['تعال', 'وشاهده']], ['We are in Amman and open every day. The map link takes you to the door.', 'نحن في عمّان ومفتوحون كل يوم. رابط الخريطة يوصلك إلى الباب.'], btn(site.map, c.t(['Get directions', 'الموقع على الخريطة'])))}`;
    },
  },

  {
    slug: 'careers',
    title: ['Careers', 'الوظائف'],
    description: ['Apply for a job at Vision Gym, Amman.', 'قدّم على وظيفة في Vision Gym عمّان.'],
    body: (c) => {
      const { t } = c;
      return `
${opening(c, 'kettlebell', t([['Work with us'], ['اعمل معنا']]), t(['Write the job you want and attach your CV. You can apply even if we have not advertised it.', 'اكتب الوظيفة التي تريدها وأرفق سيرتك الذاتية. يمكنك التقديم حتى لو لم نعلن عنها.']))}
<section class="wrap narrow">
  <form class="form" data-form="careers" data-title="${t(['Job application', 'طلب توظيف'])}" novalidate>
    ${field(c, { id: 'name', label: ['Full name', 'الاسم الكامل'], req: true, attrs: 'autocomplete="name"' })}
    ${field(c, { id: 'phone', label: ['Phone', 'رقم الهاتف'], type: 'tel', req: true, attrs: 'autocomplete="tel" inputmode="tel" dir="ltr"' })}
    ${field(c, { id: 'email', label: ['Email', 'البريد الإلكتروني'], type: 'email', attrs: 'autocomplete="email" dir="ltr"' })}
    ${field(c, { id: 'job', label: ['Job you want', 'الوظيفة المطلوبة'], req: true, attrs: `autocomplete="off" placeholder="${t(['For example: trainer, reception', 'مثلاً: مدرب، استقبال'])}"` })}
    ${field(c, { id: 'message', label: ['About you', 'نبذة عنك'], cls: 'full', control: '<textarea id="message" name="message" rows="4"></textarea>' })}
    ${field(c, { id: 'cv', label: ['CV', 'السيرة الذاتية'], req: true, cls: 'full', control: `<div class="drop"><input id="cv" name="cv" type="file" required accept="image/*,.pdf,.doc,.docx" aria-describedby="cv-e"><img alt="" hidden>${icon.file}<span data-file data-empty="${t(['Add your CV. Image, PDF or Word, up to 10 MB.', 'أضف سيرتك الذاتية. صورة أو PDF أو Word، حتى 10 ميغابايت.'])}"></span></div>` })}
    ${formEnd(c, ['Apply on WhatsApp', 'قدّم عبر واتساب'], ['WhatsApp opens with your details already written. Attach your CV in the chat and press send.', 'سيُفتح واتساب وفيه تفاصيلك. أرفق السيرة الذاتية في المحادثة واضغط إرسال.'])}
  </form>
</section>`;
    },
  },

  {
    slug: 'contact',
    title: ['Contact us', 'تواصل معنا'],
    description: [`Book a session at Vision Gym, Amman, or ask a question. Phone and WhatsApp ${site.phone}.`, `احجز جلسة في Vision Gym عمّان أو اسألنا. هاتف وواتساب ${site.phone}.`],
    body: (c) => {
      const { t } = c;
      return `
${opening(c, 'logo', t([['Book a session'], ['احجز جلستك']]), t(['Your name and number are enough. We will call you to agree on a time.', 'يكفي اسمك ورقمك، وسنتصل بك لنتفق على الموعد.']))}
<section class="wrap contact">
  <form class="form" data-form="booking" data-title="${t(['Booking request', 'طلب حجز'])}" novalidate>
    <fieldset class="picks full"><legend>${t(['What would you like?', 'ماذا تريد؟'])}</legend><div>${Object.entries(bookingTypes).map(([k, n], i) => `<label><input type="radio" name="type" value="${k}" ${i ? '' : 'checked'}><span>${t(n)}</span></label>`).join('')}</div></fieldset>
    ${field(c, { id: 'name', label: ['Full name', 'الاسم الكامل'], req: true, attrs: 'autocomplete="name"' })}
    ${field(c, { id: 'phone', label: ['Phone', 'رقم الهاتف'], type: 'tel', req: true, attrs: 'autocomplete="tel" inputmode="tel" dir="ltr"' })}
    ${field(c, { id: 'date', label: ['Day', 'اليوم'], control: '<select id="date" name="date"></select>' })}
    ${field(c, { id: 'time', label: ['Time', 'الوقت'], control: '<select id="time" name="time"></select>' })}
    ${field(c, { id: 'message', label: ['Message', 'رسالتك'], cls: 'full', control: '<textarea id="message" name="message" rows="2"></textarea>' })}
    ${formEnd(c, ['Send on WhatsApp', 'أرسل عبر واتساب'], ['WhatsApp opens with your request already written. Press send there.', 'سيُفتح واتساب وفيه طلبك جاهزاً. اضغط إرسال هناك.'])}
    <template data-any>${t(['Any time', 'أي وقت'])}</template>
  </form>
  <aside>
    <p class="status" data-status></p>
    <ul class="reach">
      <li>${icon.phone}<p>${t(['Phone and WhatsApp', 'هاتف وواتساب'])}</p><div><a href="tel:+${site.phoneIntl}" dir="ltr">${site.phone}</a></div></li>
      <li>${icon.mail}<p>${t(['Email', 'البريد الإلكتروني'])}</p><div><a href="mailto:${site.email}">${site.email}</a></div></li>
      <li>${icon.pin}<p>${t(['Address', 'العنوان'])}</p><div><a href="${site.map}">${t(['Amman, open in Google Maps', 'عمّان، افتح على خرائط Google'])}</a></div></li>
      <li>${icon.social}<p>${t(['Follow us', 'تابعنا'])}</p><div><a href="${site.instagram}">Instagram</a>${t([', ', '، '])}<a href="${site.facebook}">Facebook</a></div></li>
    </ul>
    ${img(c, 'reception', t(['Reception desk with the neon logo', 'مكتب الاستقبال وعليه الشعار المضيء']), { sizes: '(max-width: 760px) 92vw, 380px' })}
  </aside>
</section>`;
    },
  },

  {
    slug: '404',
    title: ['Page not found', 'الصفحة غير موجودة'],
    description: ['This page does not exist.', 'هذه الصفحة غير موجودة.'],
    body: (c) => opening(c, 'wave', c.t([['This page', 'is not here'], ['هذه الصفحة', 'غير موجودة']]), c.t(['The link may be old. Start again from the home page.', 'قد يكون الرابط قديماً. ابدأ من الصفحة الرئيسية.']), btn('./', c.t(['Go to the home page', 'إلى الصفحة الرئيسية']))),
  },
];
