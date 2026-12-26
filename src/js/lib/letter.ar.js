/* The project form and its letter in Arabic. The keys on the left are the answers in lib/brief.js. */
import { KIND } from './brief.js';
export const LANGUAGE = 'ar';
const SAY = {
  'An academy': 'أكاديمية', 'A model portfolio': 'موقع عارض أزياء', 'A professional portfolio': 'موقع مهني', 'A store': 'متجر', 'A landing page': 'صفحة هبوط', 'An app': 'تطبيق', 'I’m not sure yet': 'لست متأكدًا بعد',
  'What do you teach?': 'ماذا تدرّس؟', Languages: 'اللغات', 'School subjects': 'المواد المدرسية', University: 'في الجامعة', 'A craft or trade': 'حرفة أو مهنة', 'Professional training': 'التكوين المهني',
  'Where are you in your career?': 'أين وصلت في مسارك؟', 'Just starting': 'في البداية', 'With an agency': 'مع وكالة', Freelance: 'بشكل مستقل', 'I run an agency': 'أدير وكالة',
  'What do you do?': 'ما مجال عملك؟', Health: 'الصحة', Law: 'القانون', 'Architecture or design': 'الهندسة المعمارية أو التصميم', 'Research or teaching': 'البحث أو التدريس', 'Business or consulting': 'الأعمال أو الاستشارة', 'Something else': 'شيء آخر',
  'What do you sell?': 'ماذا تبيع؟', Fashion: 'الأزياء', Food: 'الأطعمة', 'Files or courses': 'ملفات أو دورات', 'Things made to order': 'منتجات حسب الطلب',
  'What should people do on the page?': 'ماذا تريد أن يفعل الزوار على الصفحة؟', Buy: 'الشراء', Book: 'الحجز', 'Sign up': 'التسجيل', 'Call or message me': 'الاتصال بي أو مراسلتي', 'Get a ticket': 'الحصول على تذكرة',
  'What does it replace?': 'ماذا سيعوّض؟', 'A spreadsheet': 'جدول إكسل', Paper: 'الورق', 'WhatsApp messages': 'رسائل واتساب', 'An old program': 'برنامج قديم', 'Nothing yet': 'لا شيء بعد',
  'What would make this worth it for you?': 'ما الذي يجعل المشروع يستحق بالنسبة لك؟', 'More clients': 'عملاء أكثر', 'Teaching online': 'التدريس عن بعد', 'Selling online': 'البيع على الإنترنت', 'Looking more professional': 'صورة أكثر مهنية', 'Less time on admin': 'وقت أقل في الأعمال الإدارية',
  'What should it have?': 'ماذا ينبغي أن تضم؟', 'Video lessons': 'دروس بالفيديو', Quizzes: 'أسئلة سريعة', Flashcards: 'بطاقات مراجعة', Exams: 'اختبارات', Certificates: 'شهادات', 'Live classes': 'حصص مباشرة', Payments: 'مدفوعات', 'A study assistant': 'مساعد للدراسة', 'A parents’ view': 'فضاء للآباء',
  'What should your page include?': 'ماذا ينبغي أن تضم صفحتك؟', 'My book': 'صوري', 'Comp card': 'بطاقة تعريف', 'Full sizes': 'القياسات الكاملة', '3D figure': 'مجسم ثلاثي الأبعاد', 'Booking calendar': 'جدول للحجز', 'Private agency link': 'رابط خاص للوكالات', Reel: 'فيديو قصير',
  'What should people find?': 'ماذا ينبغي أن يجد الناس؟', 'Certificates to open': 'شهادات يمكن فتحها', 'Papers and talks': 'أبحاث ومحاضرات', 'Past work': 'أعمال سابقة', 'Online booking': 'حجز المواعيد', 'Résumé to download': 'سيرة ذاتية للتحميل', Articles: 'مقالات',
  'What does the store need?': 'ماذا يحتاج المتجر؟', '3D products': 'منتجات ثلاثية الأبعاد', 'Card payments': 'الدفع بالبطاقة', 'Cash on delivery': 'الدفع عند التسليم', 'Delivery by city': 'التوصيل حسب المدينة', 'Discount codes': 'رموز تخفيض', 'Stock tracking': 'متابعة المخزون',
  'What is it for?': 'ما الغرض منها؟', 'A launch': 'إطلاق', 'An advert': 'إعلان', 'An event': 'فعالية', 'Testing an idea': 'تجربة فكرة', 'A waiting list': 'لائحة انتظار',
  'Who will use it?': 'من سيستعمله؟', 'Only me': 'أنا فقط', 'My team': 'فريقي', 'My clients': 'عملائي', 'My suppliers': 'المورّدون', Anyone: 'الجميع',
  'What do you have to show?': 'ماذا لديك لتعرضه؟', Photographs: 'صور', Products: 'منتجات', 'Lessons or courses': 'دروس أو دورات', 'Past projects': 'مشاريع سابقة', 'Not much yet': 'ليس الكثير بعد',
  'A web address': 'عنوان على الإنترنت', 'A logo': 'شعار', Texts: 'نصوص', 'A website already': 'موقع حالي', French: 'الفرنسية', English: 'الإنجليزية', Arabic: 'العربية', 'Another one': 'لغة أخرى',
  'As soon as possible': 'في أقرب وقت ممكن', 'In a month or two': 'خلال شهر أو شهرين', 'For a date': 'في موعد محدد', 'I’m only exploring': 'أستكشف فقط'
};
export const say = (x) => SAY[x] || x;
export const guess = (what, kind) => `من أجل ${say(what)}، يبدأ أغلب الناس بـ<b>${say(KIND[kind][0])}</b>.`;

const list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join('، ')} و${a[a.length - 1]}`), all = (a) => list(a.map(say));
const TWO = {
  Languages: 'أدرّس اللغات.', 'School subjects': 'أدرّس المواد المدرسية.', University: 'أدرّس في الجامعة.', 'A craft or trade': 'أدرّس حرفة أو مهنة.', 'Professional training': 'أكوّن المهنيين.',
  'Just starting': 'أنا في بداية مساري في عرض الأزياء.', 'With an agency': 'أعمل مع وكالة.', Freelance: 'أعمل بشكل مستقل.', 'I run an agency': 'أدير وكالة لعارضي الأزياء.',
  Health: 'أعمل في مجال الصحة.', Law: 'أعمل في مجال القانون.', 'Architecture or design': 'أعمل في الهندسة المعمارية أو التصميم.', 'Research or teaching': 'أعمل في البحث أو التدريس.', 'Business or consulting': 'أعمل في الأعمال أو الاستشارة.',
  Fashion: 'أبيع الأزياء.', Food: 'أبيع الأطعمة.', 'Files or courses': 'أبيع ملفات أو دورات.', 'Things made to order': 'أبيع منتجات تُصنع حسب الطلب.',
  Buy: 'أريد أن يتمكن الزوار من الشراء.', Book: 'أريد أن يتمكن الزوار من الحجز.', 'Sign up': 'أريد أن يتمكن الزوار من التسجيل.', 'Call or message me': 'أريد أن يتمكن الزوار من الاتصال بي أو مراسلتي.', 'Get a ticket': 'أريد أن يتمكن الزوار من الحصول على تذكرة.',
  'A spreadsheet': 'سيعوّض جدول إكسل.', Paper: 'سيعوّض الورق.', 'WhatsApp messages': 'سيعوّض رسائل واتساب.', 'An old program': 'سيعوّض برنامجًا قديمًا.', 'Nothing yet': 'إنها فكرة جديدة.',
  'More clients': 'أهم شيء بالنسبة لي هو عملاء أكثر.', 'Teaching online': 'أهم شيء بالنسبة لي هو التدريس عن بعد.', 'Selling online': 'أهم شيء بالنسبة لي هو البيع على الإنترنت.', 'Looking more professional': 'أهم شيء بالنسبة لي هو صورة أكثر مهنية.', 'Less time on admin': 'أهم شيء بالنسبة لي هو وقت أقل في الأعمال الإدارية.'
};
const two = (A) => (A.teach === 'Something else' ? (A.kind === 'store' ? 'سأخبركم بما أبيعه أدناه.' : 'سأحدثكم عن عملي أدناه.') : TWO[A.teach]);
const three = (A) => { const n = A.need; if (A.kind === 'landing') return `الغرض منها: ${all(n)}.`; if (A.kind === 'app') { const rest = n.filter((x) => x !== 'Only me').map(say); return n.length === rest.length ? `سيستعمله ${list(rest)}.` : rest.length ? `سأستعمله أنا و${list(rest)}.` : 'سأستعمله وحدي.'; } if (A.kind === 'unsure') return n.includes('Not much yet') ? 'ليس لدي الكثير لأعرضه بعد.' : `لدي ما أعرضه: ${all(n)}.`; return `أريد فيه: ${all(n)}.`.replace('فيه', ['academy', 'model'].includes(A.kind) ? 'فيها' : 'فيه'); };
const when = (A) => ({ 'As soon as possible': 'الموعد: في أقرب وقت ممكن.', 'In a month or two': 'الموعد: خلال شهر أو شهرين.', 'For a date': A.date ? `الموعد: ${new Date(A.date + 'T12:00').toLocaleDateString('ar-MA', { day: 'numeric', month: 'long', year: 'numeric' })}.` : 'الموعد: تاريخ محدد.', 'I’m only exploring': 'لست في عجلة، أستكشف فقط.' }[A.when]);
export function letter(A, u = (s) => s, gap = () => '') {
  const L = [], put = (ok, s, w) => L.push(ok ? s() : gap(w));
  L.push(A.kind === 'unsure' ? `مرحبًا، أريد موقعًا، و${u('لست متأكدًا بعد')} من نوعه.` : `مرحبًا، أريد إنشاء ${A.kind ? u(say(KIND[A.kind][0])) : gap(9)}.`);
  if (A.kind) { put(A.teach, () => u(two(A)), 12); put(A.need.length, () => u(three(A)), 14); }
  put(A.have.length, () => (A.have.includes('Nothing yet') ? u('سأبدأ من الصفر.') : `لدي بالفعل: ${u(all(A.have))}.`), 10);
  put(A.lang.length, () => `لغات الموقع: ${u(all(A.lang))}.`, 8); put(A.when, () => u(when(A)), 9);
  return { text: L.filter(Boolean).join(' '), more: [A.note.trim() && u(A.note.trim()), A.link.trim() && `هذا رابط: ${u(A.link.trim())}`].filter(Boolean), sig: [A.name.trim() ? u(A.name.trim()) : gap(8), A.email.trim() ? u(A.email.trim()) : gap(10)].filter(Boolean) };
}
export const subject = (A) => `مشروع جديد: ${!A.kind || A.kind === 'unsure' ? 'موقع' : say(KIND[A.kind][0])}، ${A.name.trim()}`;
