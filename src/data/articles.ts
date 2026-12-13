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
]
