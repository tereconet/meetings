/**
 * ============================================================================
 * TAMP v1.0 — TERECONET Academic Meeting Portal Configuration
 * Domain: https://meetings.tereconet.com
 * Host & Notification Inbox: tereconet.management@gmail.com
 * ============================================================================
 */
window.TAMP_CONFIG = {
  // 1. Paste your deployed Google Apps Script Web App URL (/exec) below:
  GAS_WEB_APP_URL: 'https://script.google.com/macros/s/AKfycbylfoubPl9gHX52aAIJ2DvqhKvM-M6EnKcHm633alGDkSJbdu9d7qLehNoIEVf-xoUf2w/exec',

  // 2. Optional fallback Google OAuth Client ID (auto-loaded from Sheet 'Settings' tab if blank)
  FALLBACK_GOOGLE_CLIENT_ID: '',

  STORAGE_KEYS: {
    SESSION_TOKEN: 'tamp_v1_session_token',
    USER_CACHE: 'tamp_v1_user_cache',
    PENDING_REVIEW_TOKEN: 'tamp_v1_pending_review_token'
  },

  MEETING_TYPES: ['Symposium', 'Miniconference', 'Research Colloquium', 'Thematic Workshop'],
  MEETING_MODES: ['Online', 'In-Person', 'Hybrid'],
  MEETING_STATUSES: [
    { value: 'DRAFT', label: 'Draft (Hidden from Public)' },
    { value: 'UPCOMING', label: 'Upcoming (Call Not Yet Open)' },
    { value: 'CALL_OPEN', label: 'Call for Proposals Open' },
    { value: 'UNDER_REVIEW', label: 'Call Closed — Under Peer Review' },
    { value: 'PROGRAMME_LIVE', label: 'Programme Published & Live' },
    { value: 'ARCHIVED', label: 'Past Meeting (Archived)' }
  ],

  SESSION_TYPES: [
    { value: 'PAPER_PANEL', label: 'Parallel / Paper Presentation Panel' },
    { value: 'KEYNOTE', label: 'Keynote / Plenary Lecture' },
    { value: 'PLENARY', label: 'Roundtable / Panel Discussion' },
    { value: 'CEREMONY', label: 'Opening / Closing Remarks' },
    { value: 'BREAK', label: 'Networking / Refreshment Break' }
  ],

  MERGE_TAGS_HELP: [
    '{{RecipientName}}', '{{MeetingCode}}', '{{MeetingTitle}}', '{{SubmissionID}}',
    '{{Title}}', '{{RequestedFormat}}', '{{AllocatedFormat}}', '{{Track}}',
    '{{NotificationDate}}', '{{EventDates}}', '{{RSVPDeadline}}', '{{RegistrationDeadline}}',
    '{{AcceptDeadline}}', '{{ReviewDeadline}}', '{{ExternalRegistrationLink}}',
    '{{PortalLink}}', '{{ActionLink}}', '{{FeedbackBlock}}', '{{SenderName}}'
  ],

  DEFAULT_SUBMISSION_FORM: {
    formats: [
      'Individual Paper Presentation (20 mins + 5 mins Q&A)',
      'Lightning Talk / Practice Showcase (10 mins)',
      'Thematic Panel / Colloquium Proposal',
      'Poster / Interactive Demonstration'
    ],
    tracks: [
      'Pedagogical Innovation & Classroom Action Research',
      'Language Education Policy, Curriculum & Assessment',
      'Teacher Identity, Agency & Professional Learning Communities',
      'Technology-Mediated & AI-Enhanced Language Education'
    ],
    fields: [
      {
        id: 'abstract_body',
        label: 'Presentation Abstract',
        helpText: 'State your research context, aims/questions, methodology or pedagogical design, key findings, and takeaways for participants (150–350 words). Do NOT include author names or identifying details.',
        type: 'textarea',
        options: [],
        required: true,
        minWords: 150,
        maxWords: 350
      },
      {
        id: 'keywords',
        label: 'Keywords (3–5 keywords, comma-separated)',
        helpText: 'e.g., teacher professional development, action research, TESOL in Vietnam',
        type: 'text',
        options: [],
        required: true,
        minWords: 0,
        maxWords: 25
      },
      {
        id: 'engagement_takeaway',
        label: 'Key Implications & Audience Takeaway',
        helpText: 'Briefly explain how attendees will benefit from this presentation (30–150 words).',
        type: 'textarea',
        options: [],
        required: true,
        minWords: 30,
        maxWords: 150
      }
    ]
  },

  DEFAULT_REVIEW_FORM: {
    criteria: [
      {
        id: 'relevance_significance',
        label: '1. Relevance to Meeting Theme & Significance',
        helpText: 'Alignment with the symposium/miniconference focus and contribution to TESOL / educational inquiry.',
        type: 'score_5',
        maxScore: 5,
        weight: 1,
        options: [],
        required: true
      },
      {
        id: 'conceptual_methodological_rigour',
        label: '2. Conceptual Grounding & Methodological / Pedagogical Rigour',
        helpText: 'Clarity of theoretical framing, soundness of research design or classroom inquiry, and analytical coherence.',
        type: 'score_5',
        maxScore: 5,
        weight: 1,
        options: [],
        required: true
      },
      {
        id: 'clarity_organisation',
        label: '3. Clarity, Structure & Abstract Quality',
        helpText: 'Logical organisation, academic clarity, and readiness for inclusion in the Book of Abstracts.',
        type: 'score_5',
        maxScore: 5,
        weight: 1,
        options: [],
        required: true
      },
      {
        id: 'audience_impact',
        label: '4. Practical Value & Audience Engagement',
        helpText: 'Potential to stimulate meaningful scholarly and practitioner dialogue during the session.',
        type: 'score_5',
        maxScore: 5,
        weight: 1,
        options: [],
        required: true
      },
      {
        id: 'format_suitability',
        label: '5. Suitability of Requested Presentation Format',
        helpText: 'Is the requested presentation slot appropriate, or would another format fit better?',
        type: 'select',
        maxScore: 5,
        weight: 1,
        options: [
          'Highly suitable for requested format',
          'Better suited as a Lightning Talk / Short Presentation',
          'Better suited as a Poster / Interactive Showcase',
          'Not yet ready for presentation'
        ],
        required: true
      }
    ],
    recommendationOptions: [
      { value: 'ACCEPT_REQUESTED', label: 'Accept in Requested Format' },
      { value: 'ACCEPT_ALTERNATIVE_FORMAT', label: 'Accept in Alternative Format (e.g., Lightning Talk / Poster)' },
      { value: 'REVISE_ABSTRACT', label: 'Invite Minor Abstract Revision Before Acceptance' },
      { value: 'DECLINE', label: 'Decline Proposal' }
    ]
  },

  // Preview sample meeting displayed before GAS_WEB_APP_URL is connected
  FALLBACK_SAMPLE_MEETING: {
    meetingId: 'MTG-SYM2027',
    meetingCode: 'SYM-2027',
    title: 'TERECONET Symposium on Language Education & Teacher Inquiry 2027',
    subtitle: 'Connecting Classroom Practice, Policy Inquiry, and Collaborative Teacher Research',
    meetingType: 'Symposium',
    mode: 'Online',
    venueSummary: 'Online via TERECONET Virtual Auditorium (GMT+7)',
    startDateIso: '2027-05-15',
    endDateIso: '2027-05-15',
    startDateDisplay: '15/05/2027',
    endDateDisplay: '15/05/2027',
    cfpOpenDisplay: '10/12/2026',
    cfpCloseDisplay: '15/03/2027',
    notificationDisplay: '10/04/2027',
    rsvpDeadlineDisplay: '20/04/2027',
    registrationDeadlineDisplay: '05/05/2027',
    attendeeRegistrationUrl: 'https://tereconet.com',
    contactEmail: 'tereconet.management@gmail.com',
    status: 'CALL_OPEN',
    visibility: 'PUBLIC',
    programmePublished: false,
    shortSummary: 'The TERECONET Annual Symposium brings together teacher-researchers, university lecturers, postgraduate scholars, and educational leaders to share practice-oriented empirical studies, policy inquiries, and classroom innovations across TESOL and Applied Linguistics.',
    overviewCfp: {
      summary: 'The TERECONET Annual Symposium brings together teacher-researchers, university lecturers, postgraduate scholars, and educational leaders to share practice-oriented empirical studies, policy inquiries, and classroom innovations across TESOL and Applied Linguistics.',
      themes: [
        'Classroom-based action research and reflective teacher inquiry',
        'Language education policy, private language education, and curriculum transitions',
        'Teacher professional learning communities and mentoring',
        'Digital literacies and responsible AI integration in language pedagogy'
      ],
      guidelines: [
        'Proposals are submitted entirely via the online form (no Word or PDF attachments required) to guarantee rigorous double-blind peer review.',
        'Ensure your abstract (150–350 words) contains zero self-identifying references.',
        'If your study received funding from TERECONET (such as the TESS Research Grant), please indicate this in the funding declaration section—this metadata is hidden during blind peer review and highlighted in the published programme.',
        'Upon abstract acceptance, presenting authors must both confirm their speaking slot in this portal and complete participant registration via the TERECONET Event System link.'
      ],
      importantNotes: 'All dates strictly follow dd/mm/yyyy (Vietnam Time, GMT+7).'
    },
    committeeInfo: {
      organisingCommittee: [
        'TESOL Research Collaboration Network (TERECONET) Academic Team',
        'TERECONET Communications & Logistics Secretariat'
      ],
      scientificCommittee: [
        'TERECONET Peer Review Panel & Research Group Leads'
      ],
      venueAccessNotes: 'Hosted online with interactive panel sessions. Registered participants receive access links 48 hours prior to the symposium.'
    },
    speakers: [
      {
        speakerId: 'SPK-SAMPLE01',
        name: 'Keynote Speaker (To Be Announced)',
        roleLabel: 'Plenary Keynote Speaker',
        affiliation: 'TESOL Research Collaboration Network (TERECONET)',
        talkTitle: 'Building Sustainable Teacher-Researcher Ecosystems in Changing Educational Landscapes',
        bio: 'Keynote speaker profiles and talk abstracts can be managed directly from the Admin & Convenor Workspace.',
        photoUrl: '',
        sessionTag: 'Opening Plenary | 15/05/2027'
      }
    ],
    convenors: [],
    programmeSessions: []
  }
};
