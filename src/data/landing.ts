/**
 * Search landing pages. Every claim here must be true of the live product (checked against the app) or
 * already stated elsewhere on this site — these pages are what a school owner reads before a demo.
 * Not live yet, so never claimed: WhatsApp/SMS fee reminders, online fee payment, bulk data import tools.
 */
import { plans } from './pricing'

export interface LandingSection {
  h: string
  p?: string
  ul?: string[]
  /** Numbered steps, rendered as an ordered list. */
  ol?: { t: string; d: string }[]
  /** Internal links shown under the section. */
  links?: { to: string; label: string }[]
}

export interface LandingPage {
  path: string
  crumb: string
  eyebrow: string
  h1: string
  lead: string
  sections: LandingSection[]
  faq: { q: string; a: string }[]
  /** A short Urdu summary, written in Urdu (not translated sentence by sentence). */
  urdu: { h: string; p: string[] }
  related: { to: string; label: string }[]
}

export const landingPages: LandingPage[] = [
  {
    path: '/school-management-software-pakistan',
    crumb: 'School management software',
    eyebrow: 'School management software · Pakistan',
    h1: 'School management software for schools in Pakistan',
    lead:
      'Eldermin brings admissions, fees, attendance, academics, HR and parent communication into one school management system, so owners, principals, accountants and teachers work from the same records.',
    sections: [
      {
        h: 'What a school management system should do for your school',
        p: 'Most schools run on registers, spreadsheets and separate tools that do not talk to each other. The same student is typed in three times, the fee register and the result sheet disagree, and the owner waits for someone to put a report together. A school management system should fix that by giving every role one shared record.',
        ul: [
          'Owners and directors: see fee collection, outstanding balances and how each class is doing without asking for a report.',
          'Principals: follow admissions, attendance, syllabus coverage, assessments and behaviour in one place.',
          'Accountants: set fee heads, issue challans, record payments and produce class-wise reports.',
          'Teachers: plan lessons, take attendance, set homework, keep the class diary and enter marks.',
          'Parents: see their child’s attendance, homework, results and dues through the parent portal.',
        ],
      },
      {
        h: 'One student record, from admission to report card',
        p: 'In Eldermin a student’s admission, fees, attendance, academic progress and behaviour are connected in one profile, with family and sibling links. When the accountant records a payment or a teacher enters marks, everyone who needs it sees the same, current information.',
      },
      {
        h: 'Modules for the whole school',
        p: 'Eldermin has 17 modules. Your plan decides how many you use, and you can start with the ones you need most.',
        ul: [
          'Admissions: application records, admission workflow and enrolment.',
          'Finance: fee invoicing and collection, class and section subtotals, summary and detailed reports.',
          'Students: unified student records, assessments, report cards, behaviour records.',
          'Academics: syllabus coverage, curriculum planning, class timetables and the library.',
          'People: staff profiles, leave, payroll, lesson plans, attendance and the teacher gradebook.',
          'Foundation: campuses and academic years, policies and approvals, documents and electronic signatures.',
          'Intelligence: cross-module analytics and AI-assisted report insights.',
        ],
        links: [{ to: '/modules', label: 'See all 17 modules' }],
      },
      {
        h: 'Built around how schools in Pakistan work',
        ul: [
          'Fees in rupees, with fee heads, due dates, late fees, concessions and bank fee challans.',
          'Academic years and terms, classes and sections, and more than one campus on the Enterprise plan.',
          'Class diary and exam papers can be written in Urdu as well as English.',
          'For Islamic schools: Salah attendance, Hifz and Nazrah progress, Tarbiyah reporting and prayer-time-aware timetables.',
        ],
        links: [{ to: '/school-fee-management-software', label: 'How fee management works in Eldermin' }],
      },
      {
        h: 'Moving from registers and spreadsheets',
        p: 'Start by sharing how your school keeps records today. The Eldermin team reviews what your setup needs and agrees data preparation, what will be moved across and the timing with you before you go live. We suggest starting with a small group of staff and one or two workflows, checking the first reports, then widening use.',
        links: [{ to: '/resources/choosing-a-school-erp', label: 'What to ask before choosing a school ERP' }],
      },
    ],
    faq: [
      {
        q: 'How much does Eldermin cost?',
        a: '__PRICING__',
      },
      {
        q: 'Is Eldermin only for large schools?',
        a: 'No. The Starter plan is built for a focused school team of up to 300 students; Growth covers up to 1,200 students; Enterprise is for school networks with more than one campus.',
      },
      {
        q: 'Can parents see fees and results?',
        a: 'Yes. Every plan includes the parent portal, where parents can see their child’s attendance, homework, results and dues.',
      },
      {
        q: 'Is Eldermin only for Islamic schools?',
        a: 'No. Eldermin serves any school that wants to connect operations, academics and student development. Islamic schools can also use the Tarbiyah, Hifz, Nazrah and Salah tools.',
      },
      {
        q: 'Can we see it before deciding?',
        a: 'Yes. Book a demonstration: share your role, school size and priorities, and the team will walk you through the workflows that matter to you.',
      },
    ],
    urdu: {
      h: 'اردو میں مختصراً',
      p: [
        'داخلہ، فیس، حاضری، رزلٹ اور اسٹاف — سب ایک ہی سسٹم میں۔ ایک بچے کا ریکارڈ ایک جگہ، تو مالک، پرنسپل، اکاؤنٹنٹ اور ٹیچر سب ایک ہی بات دیکھتے ہیں۔',
        'والدین بھی پیرنٹ پورٹل پر بچے کی حاضری، ہوم ورک، رزلٹ اور فیس دیکھ سکتے ہیں۔',
        'اپنے اسکول کے لیے ڈیمو بُک کریں، ہم آپ کو آپ کے اپنے کام کے حساب سے سسٹم دکھائیں گے۔',
      ],
    },
    related: [
      { to: '/school-fee-management-software', label: 'School fee management software' },
      { to: '/modules', label: 'All modules' },
      { to: '/pricing', label: 'Plans and pricing' },
    ],
  },
  {
    path: '/school-fee-management-software',
    crumb: 'Fee management',
    eyebrow: 'Fee management software',
    h1: 'School fee management software',
    lead:
      'Set up fee heads, generate fee challans, record payments and follow up defaulters — with class-wise reports your principal and owner can read at a glance.',
    sections: [
      {
        h: 'From fee structure to collected fee',
        ol: [
          { t: 'Set up fee heads', d: 'Tuition, admission, transport or any other head, charged monthly, quarterly, termly, yearly or once, each with its due date and late fee.' },
          { t: 'Assign fees to students', d: 'Assign a fee structure to a whole class, section or campus in one go, then adjust individual students for sibling discounts, concessions and scholarships.' },
          { t: 'Generate fee challans', d: 'Produce fee challans for the whole school, a campus, a class or a section in one batch, as a PDF ready to print and send home.' },
          { t: 'Record payments', d: 'Record full or part payments and give the parent a PDF receipt. Balances update straight away.' },
          { t: 'See what is outstanding', d: 'Receivables and defaulters update as payments come in, class by class and student by student.' },
        ],
      },
      {
        h: 'Follow up fee defaulters before the problem grows',
        ul: [
          'A defaulters list grouped by how long fees have been overdue: 1–30, 31–60, 61–90 and over 90 days.',
          'Send fee reminders by email to one family or to everyone you select.',
          'Agree a payment plan with a family, split the balance into instalments and mark each one paid or missed.',
          'Parents can see their child’s dues in the parent portal, so the amount is never a surprise.',
        ],
      },
      {
        h: 'Reports the owner and principal can use',
        ul: [
          'Fee collection and outstanding balances, with class and section subtotals.',
          'Summary and detailed reports, and a PDF report designer for your school’s own formats.',
          'Student ledgers, receivables ageing and bank reconciliation for the accounts team.',
        ],
      },
      {
        h: 'Part of one school system',
        p: 'Fees are part of the same student record as admissions, attendance, results and behaviour. When a family asks about dues, the accountant and the principal see the same figures.',
        links: [
          { to: '/school-management-software-pakistan', label: 'School management software for Pakistan' },
          { to: '/modules?category=Finance', label: 'Finance modules' },
        ],
      },
    ],
    faq: [
      {
        q: 'Can parents pay fees online through Eldermin?',
        a: 'Not yet. Online payment through a payment gateway is not switched on today. Parents pay by fee challan at the bank or at the school, and the payment is recorded in Eldermin so balances and reports stay correct.',
      },
      {
        q: 'Can Eldermin send fee reminders on WhatsApp or SMS?',
        a: 'Fee reminders are sent by email today. WhatsApp and SMS reminders need a messaging connection that is not live yet; ask the team about the timeline in your demonstration.',
      },
      {
        q: 'Can we give sibling discounts and concessions?',
        a: 'Yes. Apply the class fee structure, then adjust individual students for sibling discounts, special concessions and scholarships.',
      },
      {
        q: 'Which plans include fee management?',
        a: 'Fee invoicing and collection is part of the Financial module. Discuss which modules your plan should include during your demonstration.',
      },
    ],
    urdu: {
      h: 'اردو میں مختصراً',
      p: [
        'فیس کے ہیڈ بنائیں، پوری کلاس کے فیس چالان ایک ساتھ نکالیں، اور جو فیس آئے اس کی رسید دیں۔',
        'کس کی فیس کتنے دن سے رکی ہوئی ہے، ڈیفالٹر لسٹ میں سامنے آ جاتا ہے۔ والدین کو ای میل سے یاد دہانی بھیجیں، یا قسطیں طے کر کے ہر قسط کا حساب رکھیں۔',
        'اپنے اسکول کی فیس کا نظام دیکھنے کے لیے ڈیمو بُک کریں۔',
      ],
    },
    related: [
      { to: '/school-management-software-pakistan', label: 'School management software for Pakistan' },
      { to: '/pricing', label: 'Plans and pricing' },
      { to: '/contact?intent=demo', label: 'Book a demo' },
    ],
  },
]

/** "Starter PKR 180,000 a year (up to 300 students), ..." — straight from the Pricing page data. */
export function pricingSummary(): string {
  const priced = plans.filter((p) => /^\d[\d,]*$/.test(p.annual))
  const named = priced.map((p) => `${p.name} is PKR ${p.annual} a year (${p.features[0].toLowerCase()})`).join('; ')
  const custom = plans.find((p) => !/^\d/.test(p.annual))
  return `${named}, billed annually.${custom ? ` ${custom.name} is priced by proposal for school networks.` : ''} Compare what each plan includes on the pricing page.`
}
