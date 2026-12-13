export interface ArticleBlock {
  h?: string
  p?: string
  ul?: string[]
  /** Internal links shown under the block. */
  links?: { to: string; label: string }[]
}

export interface Article {
  /** URL segment: /resources/<slug>. Never change a published slug - links and search results point at it. */
  slug: string
  icon: string
  type: string
  title: string
  desc: string
  body: ArticleBlock[]
}

export const articles: Article[] = [
  {
    slug: 'choosing-a-school-erp',
    icon: 'doc', type: 'Evaluation guide',
    title: 'What to ask before choosing a school ERP',
    desc: 'A practical checklist for a more useful software demonstration.',
    body: [
      { p: "A useful evaluation begins with your school's workflows. List the tasks that create repeated work or leave important information unclear." },
      { h: '1. Bring real scenarios', ul: [
        'Can we follow one student from admission to fees, assessment and behaviour?',
        'Can the finance team produce the class-wise reports our principal uses?',
        'Can teachers find their planning, homework and assessment work in one place?',
      ] },
      { h: '2. Check fit, not just features', p: 'Ask which capabilities are included in your proposed plan. Discuss campuses, user roles, curriculum structure and specialised needs such as Hifz or Tarbiyah.' },
      { h: '3. Understand the commitment', p: 'Confirm pricing, taxes, billing dates, cancellation terms, support coverage and any setup or migration work in writing.' },
      { h: '4. Ask about your information', p: 'Discuss access permissions, hosting, backups, exports and how the school retrieves its records if it leaves.' },
      { h: '5. Define a useful pilot', p: 'Choose a small group of staff, a real workflow and a clear review date. Assess whether the tool makes the work clearer before widening adoption.' },
    ],
  },
  {
    slug: 'preparing-your-team',
    icon: 'people', type: 'Getting started',
    title: 'Prepare your team for a connected school',
    desc: 'A simple starting plan for records, responsibilities and adoption.',
    body: [
      { p: 'Implementation is an organisational change. Start by agreeing ownership and preparing consistent information.' },
      { h: 'Before setup', ul: [
        'Name a school lead and one owner for each initial workflow.',
        'Review student names, admission identifiers, classes and sections.',
        'Check guardian details and sibling connections.',
        'Agree the academic year, campus structure and staff roles.',
      ] },
      { h: 'Start with a focused scope', p: 'Choose the first workflows with your team. Record what success looks like, who will review the output and how staff will raise questions.' },
      { h: 'Build a daily rhythm', p: 'Give staff a short practical orientation using their actual tasks. Check records regularly and keep a shared list of issues to discuss with support.' },
      { h: 'Review before expanding', p: 'Verify the first reports and access permissions. Expand only when staff can consistently complete the initial workflows.' },
    ],
  },
  {
    slug: 'character-and-the-student-record',
    icon: 'heart', type: 'School leadership',
    title: 'Bring character into the student conversation',
    desc: 'Connect academic records with purposeful development and family partnership.',
    body: [
      { p: 'A whole-child view helps a school consider learning alongside behaviour, responsibility and personal growth.' },
      { h: 'Record observations with context', p: "Use specific, observable descriptions. Separate the action observed from assumptions about a child's intention or personality." },
      { h: 'Support development, not labelling', p: 'Records should help teachers recognise progress, coordinate support and agree constructive next steps with families.' },
      { h: 'Make values practical', p: "For Tarbiyah-oriented schools, link values to everyday responsibilities and habits. Qaida and Nazrah progress records can support follow-up without claiming to measure a learner's sincerity or spiritual worth." },
      { h: 'Review access thoughtfully', p: "Agree which staff need access to sensitive observations. Keep conversations respectful and focused on the child's growth." },
    ],
  },
  {
    slug: 'reduce-fee-defaulters',
    icon: 'wallet', type: 'Fee management',
    title: 'How to cut fee defaulters before the new session',
    desc: 'A respectful, practical plan for schools to recover arrears and stop new ones from building up.',
    body: [
      { p: 'Fee defaults are easier to prevent than to recover. A family that is one month behind can usually catch up; a family that is four months behind often cannot, and the conversation becomes harder for everyone. The weeks before a new session are the best time to act: families are planning, re-enrolment is on their mind, and the school can start the year with a clean slate.' },
      { h: '1. Know exactly who is behind, and by how long', p: 'A single “defaulters list” hides the real picture. Group families by how long their fees have been overdue — 1–30, 31–60, 61–90 and more than 90 days — and look at each group differently.', ul: [
        'Separate the family that is occasionally late from the one that is falling further behind every month.',
        'Total the outstanding amount by class and section, so the principal and owner see where the problem sits.',
        'Check the list against your records first: a payment made at the bank but not yet recorded should never become a reminder.',
      ] },
      { h: '2. Make the fee clear before it is due', p: 'Many defaults start with confusion rather than refusal. Before the session, put the important facts in writing and share them with every family.', ul: [
        'The fee for each class, what each fee head covers and when each instalment is due.',
        'The late fee, if any, and from which date it applies.',
        'Sibling discounts, concessions and scholarships, and how a family can ask about them.',
        'Any increase for the new session, explained early and with its reason, not discovered on the first challan.',
      ] },
      { h: '3. Remind early, talk privately', p: 'A polite reminder a few days before the due date prevents more defaults than a stern notice afterwards. Once a fee is overdue, move from a reminder to a personal call, and from a call to a meeting if the balance keeps growing.', ul: [
        'Keep fee conversations between the office and the parent. Do not call children out in class, send messages through them or display names.',
        'Agree your school’s fee policy in writing and apply it the same way to every family, so no one feels singled out.',
        'Record every conversation and what was agreed, so the next person who calls knows the history.',
      ] },
      { h: '4. Offer a realistic payment plan', p: 'For a family with a large balance, a plan they can keep is worth more than a demand they cannot meet. Split the arrears into instalments with clear dates, write the plan down and follow it: mark each instalment as paid or missed, and talk again as soon as one is missed rather than waiting for the next.' },
      { h: '5. Support families in genuine hardship', p: 'Some families fall behind because of illness, a lost job or a death in the family. Decide in advance how your school responds: a concession policy, a scholarship, or support from a Zakat or Sadaqah fund where your school has one — with the decision taken by the people your governance names, and kept confidential.' },
      { h: '6. Settle arrears before re-enrolment', p: 'Arrears that roll silently into the new session are the hardest to recover. Make re-enrolment the moment to settle them: each family with a balance either clears it or agrees a payment plan before their child’s place is confirmed for the new year.' },
      { h: '7. Review the numbers every month', p: 'Put four figures in front of the owner and principal every month: fees collected, fees outstanding, how the overdue groups have moved since last month, and how many payment plans were kept or missed. If one class or campus keeps appearing, look at how fees are communicated and followed up there.' },
      { h: 'Doing this in Eldermin', p: 'Eldermin’s defaulters list groups families by how long fees are overdue, sends fee reminders by email to one family or many, and lets you agree a payment plan in instalments and mark each one paid or missed. Parents can see their child’s dues in the parent portal, and class and section reports show the owner where fees stand. WhatsApp and SMS reminders are not available in Eldermin yet; until they are, a personal message from the office to parents who have agreed to be contacted that way works well.', links: [
        { to: '/school-fee-management-software', label: 'How fee management works in Eldermin' },
      ] },
      { h: 'Checklist for the next four weeks', ul: [
        'Group every family with a balance by how long it has been overdue.',
        'Send every family the new session’s fee schedule, due dates and late-fee policy.',
        'Call each family more than 60 days behind and agree a next step.',
        'Put families with large balances on written payment plans.',
        'Agree how the school supports families in genuine hardship.',
        'Make settling arrears part of re-enrolment.',
        'Start a monthly fee review with the owner and principal.',
      ] },
    ],
  },
  {
    slug: 'excel-to-school-erp',
    icon: 'grid', type: 'Getting started',
    title: 'Moving from Excel and registers to a school ERP: a checklist',
    desc: 'What to decide, clean and check before your school’s records move into a new system.',
    body: [
      { p: 'Most schools that move to a school ERP are not starting from nothing. They have years of registers, an admission book, fee ledgers and a set of Excel files that only one or two people fully understand. A move goes wrong when those files are copied across as they are, all at once, with no one responsible for checking them. It goes well when the school decides what to move, cleans it first and moves it in stages.' },
      { h: '1. Decide what to move, and what to keep as an archive', ul: [
        'Move what the school needs to run from day one: campuses, classes and sections, current students and their guardians, staff, fee structures and each family’s outstanding balance.',
        'Keep older years — past results, old fee ledgers, students who have left — as a read-only archive rather than moving every year of history.',
        'Choose a cut-off date, ideally the start of a term or a month, and treat everything before it as the old system and everything after it as the new one.',
      ] },
      { h: '2. Clean the lists before you move them', p: 'Ten minutes of cleaning per class saves days of correcting records later.', ul: [
        'One row per student, with a unique admission (GR) number. Look for the same child entered twice.',
        'One spelling for every class and section. “Class 1”, “Grade 1” and “I” should become one name before you start.',
        'Guardian phone numbers in one format, such as 03XX-XXXXXXX, and siblings linked to the same guardian.',
        'Dates of birth and admission in one date format.',
        'Students who have left marked as left, not mixed in with current students.',
      ] },
      { h: '3. Agree the fee picture at the cut-off date', ul: [
        'Confirm every family’s outstanding balance at the cut-off date, checked against bank deposits and signed off by the accountant.',
        'Write down each fee structure, and every concession, sibling discount and scholarship, with the reason it was given.',
        'Decide how unpaid amounts from previous sessions will be shown, so parents see one figure they recognise.',
      ] },
      { h: '4. Name an owner for each list', p: 'Give each list one person who prepares it and answers questions about it: students and guardians with the admissions office, fees with the accountant, staff with HR. Add a school lead who tracks the whole move, and a date for each list.' },
      { h: '5. Move in stages, and check each one', p: 'Start with the school’s structure — campuses, the academic year, classes and sections — then students and guardians, then staff, then fee structures and assignments, and finally opening balances. After each stage, check simple counts before moving on: the number of students in each class should match the register, and the total of balances should match the fee ledger.' },
      { h: '6. Run old and new side by side, briefly', p: 'For the first few weeks, keep the old fee register and attendance register alongside the new system. Compare totals each week. When they match for a few weeks running, stop the old register and tell staff the new system is the record.' },
      { h: '7. Train by task, not by menu', p: 'Show each role how to do its own daily work: the accountant recording a payment and printing a receipt, the teacher taking attendance and entering marks, the office admitting a new student. Short sessions with real tasks work better than one long tour of every screen.', links: [
        { to: '/resources/preparing-your-team', label: 'Prepare your team for a connected school' },
      ] },
      { h: 'Doing this in Eldermin', p: 'Eldermin can import your student list from Excel or CSV using its template: it shows a preview of every row with any problems, and asks how to treat possible duplicates before anything is saved. Staff can be imported from CSV or Excel, fee structures can be assigned to a whole class, section or campus and adjusted in bulk, and the chart of accounts and bank statements can be imported for the accounts team. Opening balances, fee history and anything else from your old system are agreed with the Eldermin team as part of your migration plan, before you go live.', links: [
        { to: '/school-management-software-pakistan', label: 'School management software for Pakistan' },
      ] },
      { h: 'Checklist', ul: [
        'Choose a cut-off date and what moves versus what is archived.',
        'Clean student lists: unique GR numbers, one class naming, one phone format.',
        'Agree and sign off every family’s balance at the cut-off date.',
        'Write down fee structures, concessions and discounts.',
        'Name an owner and a date for each list.',
        'Move in stages and check counts after each one.',
        'Run old and new registers side by side for a few weeks.',
        'Train each role on its own daily tasks.',
      ] },
    ],
  },
]
