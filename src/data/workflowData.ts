export type BranchId = 'crm' | 'ai' | 'omnichannel';
export type StepId =
  | 'trigger'
  | 'information'
  | 'condition'
  | 'branch'
  | 'caseAction'
  | 'actions'
  | 'pipeline'
  | 'dispatch'
  | 'booking';

export interface SpatialRect {
  x: number; // center X
  y: number; // center Y
  width: number;
  height: number;
}

export type CaseCoordKey =
  | 'case_02'
  | 'case_03'
  | 'case_04'
  | 'case_01'
  | 'case_05'
  | 'case_08'
  | 'case_09'
  | 'case_06'
  | 'case_07';

export type PipelineCoordKey = 'pipeline';
export type DispatchCoordKey = 'dispatch_email' | 'dispatch_prep' | 'dispatch_whatsapp';

export type NodeCoordKey =
  | 'trigger'
  | 'information'
  | 'condition'
  | 'branch_crm'
  | 'branch_ai'
  | 'branch_omnichannel'
  | CaseCoordKey
  | 'actions'
  | PipelineCoordKey
  | DispatchCoordKey
  | 'booking';

export interface SpatialLayout {
  canvasWidth: number;
  canvasHeight: number;
  nodes: Record<NodeCoordKey, SpatialRect>;
}

// Airy, uncrowded 9-step vertical workflow tree (21 connected nodes)
export const DESKTOP_LAYOUT: SpatialLayout = {
  canvasWidth: 3440,
  canvasHeight: 6260,
  nodes: {
    trigger: { x: 1720, y: 360, width: 600, height: 340 },
    information: { x: 1720, y: 980, width: 620, height: 360 },
    condition: { x: 1720, y: 1620, width: 650, height: 340 },
    branch_crm: { x: 600, y: 2290, width: 440, height: 330 },
    branch_ai: { x: 1720, y: 2290, width: 440, height: 330 },
    branch_omnichannel: { x: 2840, y: 2290, width: 440, height: 330 },
    // Step 5: 9 independent Case Action Nodes
    case_02: { x: 235, y: 2940, width: 340, height: 350 },
    case_03: { x: 600, y: 2940, width: 340, height: 350 },
    case_04: { x: 965, y: 2940, width: 340, height: 350 },
    case_01: { x: 1355, y: 2940, width: 340, height: 350 },
    case_05: { x: 1720, y: 2940, width: 340, height: 350 },
    case_08: { x: 2085, y: 2940, width: 340, height: 350 },
    case_09: { x: 2475, y: 2940, width: 340, height: 350 },
    case_06: { x: 2840, y: 2940, width: 340, height: 350 },
    case_07: { x: 3205, y: 2940, width: 340, height: 350 },
    // Step 6: Multi-Select Service Actions Node
    actions: { x: 1720, y: 3640, width: 720, height: 470 },
    // Step 7: Live Flow Blueprint & Simulator Node
    pipeline: { x: 1720, y: 4340, width: 660, height: 410 },
    // Step 8: 3 Widely Spaced Action Route Nodes (Left / Center / Right camera swoop)
    dispatch_email: { x: 780, y: 5030, width: 440, height: 340 },
    dispatch_prep: { x: 1720, y: 5030, width: 440, height: 340 },
    dispatch_whatsapp: { x: 2660, y: 5030, width: 440, height: 340 },
    // Step 9: Final Booking Node
    booking: { x: 1720, y: 5750, width: 660, height: 495 },
  },
};

export const MOBILE_LAYOUT: SpatialLayout = {
  canvasWidth: 3560,
  canvasHeight: 7020,
  nodes: {
    trigger: { x: 1780, y: 370, width: 344, height: 390 },
    information: { x: 1780, y: 1020, width: 344, height: 440 },
    condition: { x: 1780, y: 1720, width: 344, height: 440 },
    branch_crm: { x: 620, y: 2460, width: 344, height: 360 },
    branch_ai: { x: 1780, y: 2460, width: 344, height: 360 },
    branch_omnichannel: { x: 2940, y: 2460, width: 344, height: 360 },
    case_02: { x: 246, y: 3140, width: 344, height: 380 },
    case_03: { x: 620, y: 3140, width: 344, height: 380 },
    case_04: { x: 994, y: 3140, width: 344, height: 380 },
    case_01: { x: 1406, y: 3140, width: 344, height: 380 },
    case_05: { x: 1780, y: 3140, width: 344, height: 380 },
    case_08: { x: 2154, y: 3140, width: 344, height: 380 },
    case_09: { x: 2566, y: 3140, width: 344, height: 380 },
    case_06: { x: 2940, y: 3140, width: 344, height: 380 },
    case_07: { x: 3314, y: 3140, width: 344, height: 380 },
    actions: { x: 1780, y: 4030, width: 344, height: 830 },
    pipeline: { x: 1780, y: 4860, width: 344, height: 500 },
    dispatch_email: { x: 780, y: 5560, width: 344, height: 360 },
    dispatch_prep: { x: 1780, y: 5560, width: 344, height: 360 },
    dispatch_whatsapp: { x: 2780, y: 5560, width: 344, height: 360 },
    booking: { x: 1780, y: 6360, width: 344, height: 780 },
  },
};

export function getSpatialLayout(isMobile: boolean): SpatialLayout {
  return isMobile ? MOBILE_LAYOUT : DESKTOP_LAYOUT;
}

export const WORKFLOW_STEPS: { id: StepId; index: string; label: string; shortLabel: string }[] = [
  { id: 'trigger', index: '01', label: 'Start', shortLabel: 'Start' },
  { id: 'information', index: '02', label: 'About Me', shortLabel: 'About' },
  { id: 'condition', index: '03', label: 'Choose Focus', shortLabel: 'Focus' },
  { id: 'branch', index: '04', label: 'Pick Example', shortLabel: 'Examples' },
  { id: 'caseAction', index: '05', label: 'Real Project', shortLabel: 'Project' },
  { id: 'actions', index: '06', label: 'Select Services', shortLabel: 'Services' },
  { id: 'pipeline', index: '07', label: 'Plan Preview', shortLabel: 'Plan' },
  { id: 'dispatch', index: '08', label: 'Next Step', shortLabel: 'Connect' },
  { id: 'booking', index: '09', label: 'Book a Call', shortLabel: 'Book' },
];

export const PROFILE_CONTACT = {
  name: 'Muhammad Abdullah',
  role: 'CRM, AI Voice & Automation Specialist · PKT',
  email: 'heisthemanofgod@gmail.com',
  phoneDisplay: '+92 312 9229106',
  phoneDigits: '923129229106',
  linkedinUrl: 'https://www.linkedin.com/in/abdullahriyaz/',
  portraitUrl: '/assets/abdullah-portrait.jpg',
};

export const TRIGGER_DATA = {
  stepTitle: 'Step 1 · Start Here',
  headline: 'Make your business systems work better together.',
  subheadline:
    "I'm Muhammad Abdullah. I connect CRMs, AI voice agents, and workflows so leads never wait.",
  primaryCta: 'Start Tour',
  secondaryCta: 'Book a Call',
  guideHint: 'Scroll down, use arrow keys, or click any step to explore',
  stackSummary: 'GoHighLevel · Zoho CRM & Books · HubSpot · Retell AI · n8n',
};

export const ABOUT_DATA = {
  stepTitle: 'Step 2 · About Me',
  title: 'Calm systems instead of scattered tools.',
  bio: 'Teams come to me with messy spreadsheets and missed follow-ups. I connect everything into one clear CRM and automation setup.',
  pillars: [
    {
      index: '01',
      title: 'CRM Systems',
      description: 'GoHighLevel, HubSpot & Zoho.',
    },
    {
      index: '02',
      title: 'AI Voice & Inbox',
      description: 'Retell AI calls & smart replies.',
    },
    {
      index: '03',
      title: 'Workflow Links',
      description: 'n8n, Zapier & custom APIs.',
    },
  ],
};

export const CONDITION_PROMPT = {
  stepTitle: 'Step 3 · What Do You Need?',
  title: 'What would you like to automate?',
  subtitle: 'Pick one area below—examples and services update automatically to match.',
};

export interface CaseStudyItem {
  num: string;
  coordKey: CaseCoordKey;
  branchId: BranchId;
  routeLabel: string;
  title: string;
  summary: string;
  challenge: string;
  architecture: string;
  flow: string[];
  tools: string;
  linkedServiceId: string;
}

export interface BranchOption {
  id: BranchId;
  pathLabel: string;
  conditionLabel: string;
  shortTitle: string;
  questionAnswer: string;
  tools: string;
  actionHeading: string;
  actionSubtitle: string;
  bookingHeading: string;
  caseStudies: CaseStudyItem[];
}

export const BRANCH_OPTIONS: BranchOption[] = [
  {
    id: 'crm',
    pathLabel: 'Option 1',
    conditionLabel: 'CRM & Migrations',
    shortTitle: 'CRM & Migrations',
    questionAnswer: 'GoHighLevel, HubSpot & Zoho CRM',
    tools: 'GoHighLevel · HubSpot · Zoho',
    actionHeading: 'CRM Services',
    actionSubtitle: 'Tap the services you want included—select one or several.',
    bookingHeading: 'Book your CRM & Migration call',
    caseStudies: [
      {
        num: '02',
        coordKey: 'case_02',
        branchId: 'crm',
        routeLabel: 'Example A',
        title: 'HubSpot to GoHighLevel',
        summary: 'Migrated deals, contacts, and history cleanly with zero lost data.',
        challenge: 'Messy legacy fields and duplicate contacts.',
        architecture: 'Mapped custom fields and ran verified imports.',
        flow: ['HubSpot Export', 'Field Mapping', 'GHL Import'],
        tools: 'HubSpot · GoHighLevel',
        linkedServiceId: 'crm-migrations',
      },
      {
        num: '03',
        coordKey: 'case_03',
        branchId: 'crm',
        routeLabel: 'Example B',
        title: 'Property Sales Tracking',
        summary: 'Linked buyers, listings, and closing milestones inside GoHighLevel.',
        challenge: 'Contacts could not track multiple property deals.',
        architecture: 'Built custom property objects with stage reminders.',
        flow: ['Property Form', 'Linked Objects', 'Stage Alerts'],
        tools: 'GoHighLevel · Custom Objects',
        linkedServiceId: 'crm-setup',
      },
      {
        num: '04',
        coordKey: 'case_04',
        branchId: 'crm',
        routeLabel: 'Example C',
        title: 'Zoho CRM & Books Sync',
        summary: 'Synced Zoho CRM deals straight into Zoho Books invoices via Zoho Flow.',
        challenge: 'Manual invoice entry between CRM and billing.',
        architecture: 'Connected CRM stages to auto-create Zoho Books invoices.',
        flow: ['Zoho Deal', 'Zoho Flow', 'Zoho Books'],
        tools: 'Zoho CRM · Zoho Flow · Books',
        linkedServiceId: 'zoho-billing',
      },
    ],
  },
  {
    id: 'ai',
    pathLabel: 'Option 2',
    conditionLabel: 'AI Voice & Workflows',
    shortTitle: 'AI Voice & Workflows',
    questionAnswer: 'Retell AI calls, OCR & Smart Inbox',
    tools: 'Retell AI · OCR · n8n',
    actionHeading: 'AI & Automation Services',
    actionSubtitle: 'Tap the services you want included—select one or several.',
    bookingHeading: 'Book your AI & Automation call',
    caseStudies: [
      {
        num: '01',
        coordKey: 'case_01',
        branchId: 'ai',
        routeLabel: 'Example A',
        title: 'AI Voice & Enrolment',
        summary: 'Retell AI calls new enquiries in seconds and books advisor callbacks.',
        challenge: 'High enquiry volume slowed manual phone calls.',
        architecture: 'CRM triggers Retell AI qualification and logs call notes.',
        flow: ['New Enquiry', 'Retell AI Call', 'Advisor Handoff'],
        tools: 'Retell AI · CRM Voice',
        linkedServiceId: 'ai-voice',
      },
      {
        num: '05',
        coordKey: 'case_05',
        branchId: 'ai',
        routeLabel: 'Example B',
        title: 'OCR Document Approvals',
        summary: 'Reads PDF forms into CRM fields and sends one-click approval alerts.',
        challenge: 'Staff re-typed scanned PDFs by hand every day.',
        architecture: 'OCR extracts fields to CRM and alerts managers.',
        flow: ['PDF Upload', 'OCR Extract', '1-Click Approval'],
        tools: 'OCR · CRM · Approvals',
        linkedServiceId: 'forms-ocr',
      },
      {
        num: '08',
        coordKey: 'case_08',
        branchId: 'ai',
        routeLabel: 'Example C',
        title: 'AI Email Responder',
        summary: 'Reads incoming questions, replies clearly, and logs threads to CRM.',
        challenge: 'Hours wasted answering repetitive email quotes.',
        architecture: 'Inbox triggers AI responder with full CRM logging.',
        flow: ['Incoming Email', 'AI Reply', 'CRM Logged'],
        tools: 'AI Responder · CRM Inbox',
        linkedServiceId: 'workflow-automation',
      },
    ],
  },
  {
    id: 'omnichannel',
    pathLabel: 'Option 3',
    conditionLabel: 'Email, SMS & Social',
    shortTitle: 'Email, SMS & Social',
    questionAnswer: 'Meta & TikTok DMs, SMS & Bookings',
    tools: 'Meta · TikTok · Email & SMS',
    actionHeading: 'Outreach & Booking Services',
    actionSubtitle: 'Tap the services you want included—select one or several.',
    bookingHeading: 'Book your Outreach & Booking call',
    caseStudies: [
      {
        num: '09',
        coordKey: 'case_09',
        branchId: 'omnichannel',
        routeLabel: 'Example A',
        title: 'Meta & TikTok Auto Reply',
        summary: 'Turns post comments into automatic replies and DM lead conversations.',
        challenge: 'Ad comments went unanswered and lost warm leads.',
        architecture: 'GHL auto-replies on comments and opens DM capture.',
        flow: ['Post Comment', 'Auto Reply', 'DM Capture'],
        tools: 'GoHighLevel · Meta · TikTok',
        linkedServiceId: 'social-email',
      },
      {
        num: '06',
        coordKey: 'case_06',
        branchId: 'omnichannel',
        routeLabel: 'Example B',
        title: 'Massage Centre Booking',
        summary: 'Online room and staff slot booking paired with SMS and email reminders.',
        challenge: 'Phone scheduling caused double bookings and no-shows.',
        architecture: 'Automated slot selection, staff routing, and reminders.',
        flow: ['Slot Selection', 'Roster Sync', 'SMS Reminders'],
        tools: 'Calendar Sync · SMS & Email',
        linkedServiceId: 'booking-reminders',
      },
      {
        num: '07',
        coordKey: 'case_07',
        branchId: 'omnichannel',
        routeLabel: 'Example C',
        title: 'Pipeline & Email Nurture',
        summary: 'Clean deal stages paired with automated email sequences and tasks.',
        challenge: 'Warm leads stalled with no structured follow-up.',
        architecture: 'Stage triggers launch timed email nurture and alerts.',
        flow: ['Stage Entry', 'Email Nurture', 'Auto Follow-Up'],
        tools: 'Pipelines · Email Nurture',
        linkedServiceId: 'email-nurture',
      },
    ],
  },
];

export const ALL_CASE_STUDIES: CaseStudyItem[] = BRANCH_OPTIONS.flatMap((b) => b.caseStudies);

export interface ServiceSpec {
  num: string;
  id: string;
  branchId: BranchId;
  title: string;
  summary: string;
  tools: string;
  iconName: 'database' | 'workflow' | 'phone' | 'sync' | 'file' | 'message';
}

// 6 cohesive, branch-matched services per condition path
export const SERVICES_LIST: ServiceSpec[] = [
  // CRM & Migrations branch
  {
    num: '01',
    id: 'crm-setup',
    branchId: 'crm',
    title: 'CRM Setup & Pipelines',
    summary: 'Clean deal stages, custom objects, and reporting.',
    tools: 'GoHighLevel · HubSpot · Zoho',
    iconName: 'database',
  },
  {
    num: '02',
    id: 'crm-migrations',
    branchId: 'crm',
    title: 'CRM Data Migrations',
    summary: 'Zero-loss HubSpot to GoHighLevel & CRM transfers.',
    tools: 'Field Mapping · Deduping',
    iconName: 'sync',
  },
  {
    num: '03',
    id: 'zoho-billing',
    branchId: 'crm',
    title: 'Zoho CRM & Books Sync',
    summary: 'Link CRM deals straight to invoices via Zoho Flow.',
    tools: 'Zoho Flow · Zoho Books',
    iconName: 'workflow',
  },
  {
    num: '04',
    id: 'crm-custom-objects',
    branchId: 'crm',
    title: 'Custom Objects & Tagging',
    summary: 'Connect properties, bookings, and multi-deal contacts.',
    tools: 'Custom Schema · Routing',
    iconName: 'database',
  },
  {
    num: '05',
    id: 'crm-lead-scoring',
    branchId: 'crm',
    title: 'Lead Scoring & SLA Alerts',
    summary: 'Auto-assign warm deals and ping reps if overdue.',
    tools: 'Round Robin · Task Triggers',
    iconName: 'workflow',
  },
  {
    num: '06',
    id: 'crm-audit-cleanup',
    branchId: 'crm',
    title: 'Pipeline Audit & Cleanup',
    summary: 'Fix broken workflows, duplicate records, and tags.',
    tools: 'Deduplication · Dashboards',
    iconName: 'sync',
  },
  // AI Voice & Workflows branch
  {
    num: '01',
    id: 'ai-voice',
    branchId: 'ai',
    title: 'AI Voice Agents',
    summary: '24/7 outbound & inbound call qualification and booking.',
    tools: 'Retell AI · Calendar Sync',
    iconName: 'phone',
  },
  {
    num: '02',
    id: 'forms-ocr',
    branchId: 'ai',
    title: 'PDF OCR & Approvals',
    summary: 'Extract document data straight into CRM records.',
    tools: 'OCR · 1-Click Alerts',
    iconName: 'file',
  },
  {
    num: '03',
    id: 'workflow-automation',
    branchId: 'ai',
    title: 'n8n, AI Inbox & CRM',
    summary: 'Context-aware email replies, webhook routing, and CRM logging.',
    tools: 'n8n · AI Responder · CRM',
    iconName: 'workflow',
  },
  {
    num: '04',
    id: 'ai-api-webhooks',
    branchId: 'ai',
    title: 'Webhooks & API Bridges',
    summary: 'Connect web forms, Stripe, and custom apps seamlessly.',
    tools: 'n8n · Zapier · Make APIs',
    iconName: 'sync',
  },
  {
    num: '05',
    id: 'ai-lead-triage',
    branchId: 'ai',
    title: 'AI Lead Qualification',
    summary: 'Score incoming forms and route hot leads instantly.',
    tools: 'AI Triage · Smart Routing',
    iconName: 'database',
  },
  {
    num: '06',
    id: 'ai-slack-approvals',
    branchId: 'ai',
    title: 'Slack & Manager Alerts',
    summary: 'One-tap approval buttons wired back into CRM stages.',
    tools: 'Slack · Email · Webhooks',
    iconName: 'message',
  },
  // Email, SMS & Social branch
  {
    num: '01',
    id: 'social-email',
    branchId: 'omnichannel',
    title: 'Meta & TikTok Auto-Reply',
    summary: 'Turn post comments into instant DM lead chats.',
    tools: 'GoHighLevel · Meta · TikTok',
    iconName: 'message',
  },
  {
    num: '02',
    id: 'booking-reminders',
    branchId: 'omnichannel',
    title: 'Booking & SMS Reminders',
    summary: 'Automated slot booking with SMS confirmations.',
    tools: 'Calendars · SMS · WhatsApp',
    iconName: 'phone',
  },
  {
    num: '03',
    id: 'email-nurture',
    branchId: 'omnichannel',
    title: 'Email Nurture Sequences',
    summary: 'Timed follow-ups triggered by pipeline stage.',
    tools: 'Email Flows · CRM Tasks',
    iconName: 'sync',
  },
  {
    num: '04',
    id: 'missed-call-sms',
    branchId: 'omnichannel',
    title: 'Missed-Call Text Back',
    summary: 'Instant SMS reply whenever a prospect call is missed.',
    tools: 'SMS · Auto Callback',
    iconName: 'message',
  },
  {
    num: '05',
    id: 'review-winback',
    branchId: 'omnichannel',
    title: 'Reviews & Win-Back Flows',
    summary: 'Automated Google review invites and cold lead reactivation.',
    tools: 'SMS · Email Campaigns',
    iconName: 'workflow',
  },
  {
    num: '06',
    id: 'whatsapp-capture',
    branchId: 'omnichannel',
    title: 'WhatsApp Lead Capture',
    summary: 'Sync WhatsApp enquiries straight into CRM pipelines.',
    tools: 'WhatsApp · GHL Inbox',
    iconName: 'phone',
  },
];

export const PROJECT_GOALS = [
  'Fix Existing Setup',
  'Build From Scratch',
  'Full System Migration',
] as const;

export const PROJECT_TIMELINES = [
  'ASAP (This Week)',
  'Within 2–4 Weeks',
  'Planning Ahead',
] as const;

export interface DispatchNodeSpec {
  coordKey: DispatchCoordKey;
  pathLabel: string;
  stepBadge: string;
  channel: 'email' | 'prep' | 'whatsapp';
  title: string;
  subtitle: string;
  actionLabel: string;
  secondaryLabel?: string;
}

export const DISPATCH_NODES: DispatchNodeSpec[] = [
  {
    coordKey: 'dispatch_email',
    pathLabel: 'Option 1',
    stepBadge: 'Email Summary',
    channel: 'email',
    title: 'Email Me This Plan',
    subtitle: 'Opens your email app pre-filled with the services you picked.',
    actionLabel: 'Open Email Draft',
    secondaryLabel: 'Copy Plan',
  },
  {
    coordKey: 'dispatch_prep',
    pathLabel: 'Option 2',
    stepBadge: 'Quick Questions',
    channel: 'prep',
    title: 'Quick Call Prep',
    subtitle: 'Optional—tell me your goal and timeline before picking a time.',
    actionLabel: 'Go to Calendar',
  },
  {
    coordKey: 'dispatch_whatsapp',
    pathLabel: 'Option 3',
    stepBadge: 'Direct Chat',
    channel: 'whatsapp',
    title: 'Chat on WhatsApp',
    subtitle: 'Message Abdullah directly with your selected services ready to send.',
    actionLabel: 'Chat on WhatsApp',
    secondaryLabel: 'Send SMS',
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQS_BY_BRANCH: Record<BranchId, FaqItem[]> = {
  crm: [
    {
      question: 'Can you work with our current CRM?',
      answer: 'Yes—I audit your existing setup and fix bottlenecks before suggesting a switch.',
    },
    {
      question: 'Do you migrate data safely?',
      answer: 'Yes, including HubSpot to GoHighLevel transfers with clean field mapping and zero lost history.',
    },
  ],
  ai: [
    {
      question: 'Can AI voice or email sync with our CRM?',
      answer: 'Yes—call notes, bookings, and AI email replies update your CRM pipeline automatically.',
    },
    {
      question: 'How fast does Retell AI call new leads?',
      answer: 'Within seconds of a form or ad submission, qualifying interest and booking calls.',
    },
  ],
  omnichannel: [
    {
      question: 'Do Meta & TikTok replies trigger inside GHL?',
      answer: 'Yes—comments trigger instant replies and DM qualification directly inside GoHighLevel.',
    },
    {
      question: 'Can reminders reduce booking no-shows?',
      answer: 'Yes—automated SMS, email, and WhatsApp reminders keep client attendance high.',
    },
  ],
};

export interface DaySlot {
  isoDate: string;
  dayShort: string;
  dateLabel: string;
  monthShort: string;
}

export function getUpcomingBusinessDays(count = 20): DaySlot[] {
  const days: DaySlot[] = [];
  const cursor = new Date();
  cursor.setHours(12, 0, 0, 0);

  while (days.length < count) {
    cursor.setDate(cursor.getDate() + 1);
    const dayOfWeek = cursor.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      const isoDate = cursor.toISOString().split('T')[0];
      days.push({
        isoDate,
        dayShort: cursor.toLocaleDateString('en-US', { weekday: 'short' }),
        dateLabel: cursor.toLocaleDateString('en-US', { day: 'numeric' }),
        monthShort: cursor.toLocaleDateString('en-US', { month: 'short' }),
      });
    }
  }
  return days;
}

export const TIME_SLOTS = [
  '10:00 AM',
  '11:30 AM',
  '01:00 PM',
  '02:30 PM',
  '04:00 PM',
  '05:00 PM',
];
