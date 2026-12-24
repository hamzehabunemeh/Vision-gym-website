// Everything the gym is likely to change lives in this file.
// Text is written as [English, Arabic]. After editing, run: node build.mjs

export const site = {
  // While true: search engines are told not to list the site, and invented
  // content (prices, trainers, class times) carries a "sample" note.
  preview: true,
  url: 'https://hamzehabunemeh.github.io/Vision-gym-website/',
  phone: '0798888711',
  phoneIntl: '962798888711',
  email: 'info@visionbodyjordan.com',
  instagram: 'https://www.instagram.com/visiongym.jordan',
  facebook: 'https://www.facebook.com/visiongymjordan',
  map: 'https://maps.app.goo.gl/o3AwcrWTq5u4PoTu7',
  // Address that receives form submissions. Empty: forms open WhatsApp instead.
  // Set it once email delivery is ready, for example '/api/forms'.
  formEndpoint: '',
};

// 0 = Sunday … 6 = Saturday. Times are 24-hour, Amman time.
export const hours = {
  6: [6, 22], 0: [6, 22], 1: [6, 22], 2: [6, 22], 3: [6, 22],
  4: [10, 18], 5: [10, 16],
};
export const week = [6, 0, 1, 2, 3, 4, 5];
export const days = [
  ['Sunday', 'الأحد'], ['Monday', 'الإثنين'], ['Tuesday', 'الثلاثاء'], ['Wednesday', 'الأربعاء'],
  ['Thursday', 'الخميس'], ['Friday', 'الجمعة'], ['Saturday', 'السبت'],
];

// SAMPLE prices, in Jordanian dinars.
export const terms = [
  { months: 1, price: 45, name: ['1 month', 'شهر'] },
  { months: 3, price: 120, name: ['3 months', '3 أشهر'] },
  { months: 6, price: 210, name: ['6 months', '6 أشهر'] },
  { months: 12, price: 360, name: ['12 months', '12 شهراً'] },
];
export const included = [
  ['Full use of the gym floor during opening hours', 'استخدام كامل لصالة التدريب خلال أوقات الدوام'],
  ['All group classes on the weekly schedule', 'كل الحصص الجماعية في الجدول الأسبوعي'],
  ['A first session with a trainer to set your program', 'جلسة أولى مع مدرب لوضع برنامجك'],
  ['Lockers and washrooms', 'الخزائن ودورات المياه'],
];
export const packs = [
  { name: ['EMS trial', 'جلسة EMS تجريبية'], detail: ['1 session, 20 minutes', 'جلسة واحدة، 20 دقيقة'], price: 0, book: 'trial' },
  { name: ['EMS, 8 sessions', '8 جلسات EMS'], detail: ['Once or twice a week', 'مرة أو مرتين في الأسبوع'], price: 160, book: 'ems' },
  { name: ['EMS, 16 sessions', '16 جلسة EMS'], detail: ['Once or twice a week', 'مرة أو مرتين في الأسبوع'], price: 290, book: 'ems' },
  { name: ['Personal training, 10 sessions', '10 جلسات تدريب شخصي'], detail: ['One trainer, one hour each', 'مدرب واحد، ساعة لكل جلسة'], price: 200, book: 'pt' },
];

// SAMPLE trainers.
export const trainers = [
  { name: ['Omar Haddad', 'عمر حداد'], role: ['Strength training', 'تدريب القوة'], bio: ['Barbell basics, done properly, then heavier.', 'أساسيات البار بشكل صحيح، ثم أوزان أثقل.'], days: [6, 0, 1, 2, 3] },
  { name: ['Lina Qasem', 'لينا قاسم'], role: ['EMS training', 'تدريب EMS'], bio: ['Runs suit sessions and adjusts every pulse to you.', 'جلسات البدلة، مع ضبط كل نبضة حسب جسمك.'], days: [6, 1, 3, 4] },
  { name: ['Yazan Khoury', 'يزن خوري'], role: ['Functional and conditioning', 'لياقة وتمارين وظيفية'], bio: ['Kettlebells, bag work and short, hard intervals.', 'كيتل بل وكيس ملاكمة وفترات قصيرة قوية.'], days: [0, 2, 3, 5] },
  { name: ['Dana Masri', 'دانا المصري'], role: ['Mobility and core', 'المرونة وعضلات الوسط'], bio: ['Better movement first. Everything else gets easier.', 'الحركة الصحيحة أولاً، وبعدها كل شيء أسهل.'], days: [6, 0, 2, 4] },
  { name: ['Tareq Nassar', 'طارق نصار'], role: ['Personal training', 'التدريب الشخصي'], bio: ['One plan, one client, checked every session.', 'خطة واحدة لكل متدرب، ومتابعة في كل جلسة.'], days: [0, 1, 2, 3, 4] },
  { name: ['Rania Saleh', 'رانيا صالح'], role: ['Group classes', 'الحصص الجماعية'], bio: ['Keeps a full room moving at its own pace.', 'تقود الحصة كاملة، وكل شخص على إيقاعه.'], days: [6, 1, 3, 5] },
];

// SAMPLE timetable. day: 0 = Sunday. t: trainer number in the list above, from 0.
export const classes = {
  strength: ['Strength', 'قوة'], hiit: ['HIIT', 'HIIT'], kettle: ['Kettlebell', 'كيتل بل'],
  core: ['Core', 'عضلات الوسط'], mobility: ['Mobility', 'مرونة'], box: ['Boxing fit', 'لياقة الملاكمة'],
};
export const schedule = [
  { day: 6, at: '07:00', min: 45, c: 'strength', t: 0 }, { day: 6, at: '18:00', min: 45, c: 'hiit', t: 5 }, { day: 6, at: '19:30', min: 45, c: 'mobility', t: 3 },
  { day: 0, at: '07:00', min: 45, c: 'kettle', t: 2 }, { day: 0, at: '18:00', min: 45, c: 'core', t: 3 }, { day: 0, at: '19:30', min: 60, c: 'strength', t: 0 },
  { day: 1, at: '07:00', min: 45, c: 'hiit', t: 5 }, { day: 1, at: '18:30', min: 60, c: 'strength', t: 0 },
  { day: 2, at: '07:00', min: 45, c: 'mobility', t: 3 }, { day: 2, at: '18:00', min: 45, c: 'box', t: 2 }, { day: 2, at: '19:30', min: 45, c: 'kettle', t: 2 },
  { day: 3, at: '07:00', min: 45, c: 'strength', t: 0 }, { day: 3, at: '18:00', min: 45, c: 'hiit', t: 5 }, { day: 3, at: '19:30', min: 45, c: 'box', t: 2 },
  { day: 4, at: '11:00', min: 45, c: 'core', t: 3 }, { day: 4, at: '16:30', min: 45, c: 'mobility', t: 3 },
  { day: 5, at: '11:00', min: 60, c: 'hiit', t: 5 }, { day: 5, at: '13:00', min: 45, c: 'kettle', t: 2 },
];

export const bookingTypes = {
  trial: ['Free trial session', 'جلسة تجريبية مجانية'],
  membership: ['Membership', 'اشتراك'],
  pt: ['Personal training', 'تدريب شخصي'],
  ems: ['EMS training', 'تدريب EMS'],
  class: ['Group class', 'حصة جماعية'],
  question: ['A question', 'سؤال'],
};
