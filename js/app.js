/**
 * ============================================================================
 * TAMP v1.1 — Alpine.js State Machine & Portal Controller
 * TERECONET Academic Meeting Portal (https://meetings.tereconet.com)
 * ============================================================================
 */
window.tampApp = function () {
  var CFG = window.TAMP_CONFIG;
  var API = window.TAMP_API;

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function splitLines(txt) {
    return String(txt || '')
      .split('\n')
      .map(function (s) { return s.trim(); })
      .filter(Boolean);
  }

  function joinLines(arr) {
    return Array.isArray(arr) ? arr.join('\n') : '';
  }

  function emptySubmissionDraft(meeting, currentUser) {
    var m = meeting || CFG.FALLBACK_SAMPLE_MEETING;
    var subSchema = (m && m.submissionForm) || CFG.DEFAULT_SUBMISSION_FORM;
    var formats = Array.isArray(subSchema.formats) ? subSchema.formats : [];
    var tracks = Array.isArray(subSchema.tracks) ? subSchema.tracks : [];
    var fields = Array.isArray(subSchema.fields) ? subSchema.fields : [];
    var answers = {};
    fields.forEach(function (f) {
      answers[f.id] = f.type === 'checkbox' ? [] : '';
    });

    return {
      submissionId: '',
      meetingId: m.meetingId,
      meetingCode: m.meetingCode || '',
      meetingTitle: m.title || '',
      status: 'DRAFT',
      title: '',
      requestedFormat: formats[0] || '',
      track: tracks[0] || '',
      authors: [
        {
          name: (currentUser && currentUser.fullName) || '',
          affiliation: (currentUser && currentUser.affiliation) || '',
          email: (currentUser && currentUser.email) || '',
          isPresenting: true
        }
      ],
      presenterBios: '',
      tereconetFunded: 'NO',
      tereconetGrantRef: '',
      blindAnswers: answers,
      revisionNote: ''
    };
  }

  function buildMeetingEditorForm(m) {
    var src = m || null;
    var subForm = deepClone((src && src.submissionForm) || CFG.DEFAULT_SUBMISSION_FORM);
    var revForm = deepClone((src && src.reviewForm) || CFG.DEFAULT_REVIEW_FORM);

    // Prepare editable optionsText on fields/criteria for smooth editing in UI
    (subForm.fields || []).forEach(function (f) {
      f.optionsText = Array.isArray(f.options) ? f.options.join('\n') : '';
    });
    (revForm.criteria || []).forEach(function (c) {
      c.optionsText = Array.isArray(c.options) ? c.options.join('\n') : '';
    });

    var ov = (src && src.overviewCfp) || {};
    var cm = (src && src.committeeInfo) || {};

    return {
      meetingId: src ? src.meetingId : '',
      meetingCode: src ? src.meetingCode : '',
      title: src ? src.title : '',
      subtitle: src ? src.subtitle : '',
      meetingType: src ? src.meetingType : 'Symposium',
      mode: src ? src.mode : 'Online',
      venueSummary: src ? src.venueSummary : '',
      startDate: src && src.startDateDisplay !== 'TBA' ? src.startDateDisplay : '',
      endDate: src && src.endDateDisplay !== 'TBA' ? src.endDateDisplay : '',
      cfpOpenDate: src && src.cfpOpenDisplay !== 'TBA' ? src.cfpOpenDisplay : '',
      cfpCloseDate: src && src.cfpCloseDisplay !== 'TBA' ? src.cfpCloseDisplay : '',
      notificationDate: src && src.notificationDisplay !== 'TBA' ? src.notificationDisplay : '',
      rsvpDeadline: src && src.rsvpDeadlineDisplay !== 'TBA' ? src.rsvpDeadlineDisplay : '',
      registrationDeadline: src && src.registrationDeadlineDisplay !== 'TBA' ? src.registrationDeadlineDisplay : '',
      attendeeRegistrationUrl: src ? src.attendeeRegistrationUrl : 'https://tereconet.com',
      senderName: src ? (src.senderName || (src.title + ' Secretariat')) : 'TERECONET Symposium Secretariat',
      contactEmail: src ? (src.contactEmail || 'tereconet.management@gmail.com') : 'tereconet.management@gmail.com',
      status: src ? src.status : 'CALL_OPEN',
      visibility: src ? src.visibility : 'PUBLIC',
      summaryText: ov.summary || '',
      themesText: joinLines(ov.themes || []),
      guidelinesText: joinLines(ov.guidelines || []),
      importantNotesText: ov.importantNotes || '',
      organisingCommitteeText: joinLines(cm.organisingCommittee || []),
      scientificCommitteeText: joinLines(cm.scientificCommittee || []),
      venueAccessNotesText: cm.venueAccessNotes || '',
      formatsText: joinLines(subForm.formats || []),
      tracksText: joinLines(subForm.tracks || []),
      customFields: subForm.fields || [],
      reviewCriteria: revForm.criteria || [],
      recommendationOptions: revForm.recommendationOptions || deepClone(CFG.DEFAULT_REVIEW_FORM.recommendationOptions)
    };
  }

  return {
    config: CFG,
    backendConfigured: API.isBackendConfigured(),
    busy: false,
    banner: { message: '', type: 'info' },

    // Primary navigation: PUBLIC_HOME | MEETING_MICROSITE | MY_SUBMISSIONS | SUBMISSION_EDITOR | MY_REVIEWS | MANAGE_PORTAL | PRINT_BOOKLET
    activeView: 'PUBLIC_HOME',
    micrositeTab: 'CFP', // CFP | SPEAKERS | PROGRAMME | COMMITTEES
    homeTypeFilter: 'ALL', // ALL | Symposium | Miniconference | ARCHIVED
    programmeDayFilter: 'ALL',
    expandedTalkIds: {},

    // Auth & Session State
    googleClientId: CFG.FALLBACK_GOOGLE_CLIENT_ID || '',
    user: null,
    showSignInModal: false,
    authMode: 'LOGIN', // LOGIN | REGISTER
    loginForm: { email: '', password: '' },
    registerForm: { fullName: '', affiliation: '', email: '', password: '' },
    showProfileModal: false,
    profileForm: { fullName: '', affiliation: '', newPassword: '' },

    // Public Portal Data
    publicMeetings: [deepClone(CFG.FALLBACK_SAMPLE_MEETING)],
    currentMicrosite: deepClone(CFG.FALLBACK_SAMPLE_MEETING),

    // Authenticated / Workspace Data
    workspaceMeetings: [],
    mySubmissions: [],
    myReviews: [],
    managedData: null,

    // Submission Form Editor State
    submissionDraft: emptySubmissionDraft(CFG.FALLBACK_SAMPLE_MEETING, null),
    activeSubmissionMeeting: deepClone(CFG.FALLBACK_SAMPLE_MEETING),

    // RSVP Modal State
    showRsvpModal: false,
    rsvpForm: {
      submissionId: '',
      title: '',
      meetingMode: 'Hybrid',
      attendeeRegistrationUrl: '',
      rsvpDeadlineDisplay: '',
      registrationDeadlineDisplay: '',
      rsvpStatus: 'CONFIRMED',
      attendanceMode: 'Online',
      presentingAuthorConfirmed: '',
      externalRegConfirmed: false
    },

    // Reviewer Magic Link / Active Review Evaluation State
    activeReviewToken: '',
    guestReviewerInfo: null,
    selectedReviewAssignment: null,
    reviewDraft: {
      answers: {},
      recommendation: '',
      commentsToAuthor: '',
      confidentialComments: ''
    },

    // Convenor & Admin Management State
    manageSubTab: 'SUBMISSIONS', // SUBMISSIONS | MEETING_SETTINGS | PROGRAMME_BUILDER | SYSTEM_ADMIN
    selectedManageMeetingId: '',
    subFilterStatus: 'ALL',
    expandedManagedSubId: '',
    meetingEditor: buildMeetingEditorForm(CFG.FALLBACK_SAMPLE_MEETING),
    convenorRowsEditor: [],
    deleteConfirmCode: '',

    // Reviewer Invite Form (inside expanded managed submission)
    inviteForm: {
      reviewerSlot: 1,
      reviewerEmail: '',
      reviewerName: '',
      reviewerAffiliation: '',
      acceptDueDate: '',
      reviewDueDate: ''
    },
    convenorRecForm: {
      recommendation: 'ACCEPT_REQUESTED',
      suggestedFormat: '',
      synthesisNote: ''
    },
    chairDecisionForm: {
      decision: 'ACCEPTED',
      allocatedFormat: '',
      chairDecisionNote: ''
    },

    // Speaker & Session Editor Forms
    speakerForm: {
      speakerId: '',
      name: '',
      roleLabel: 'Keynote Speaker',
      affiliation: '',
      talkTitle: '',
      bio: '',
      photoUrl: '',
      sessionTag: '',
      sortOrder: 1
    },
    sessionForm: {
      sessionId: '',
      dayDate: '',
      timeSlot: '09:00 - 10:30',
      title: '',
      sessionType: 'PAPER_PANEL',
      roomOrLinkNote: '',
      moderator: '',
      customDescription: '',
      sortOrder: 1
    },
    sessionAssignmentMap: {}, // submissionId -> { sessionId, sessionOrder }

    // Custom Reminder Modal
    showReminderModal: false,
    reminderForm: { meetingId: '', toEmail: '', subject: '', message: '' },

    // System Admin Forms
    settingsForm: {
      portalBaseUrl: 'https://meetings.tereconet.com',
      googleClientId: '',
      adminNotifyEmail: 'tereconet.management@gmail.com',
      systemSenderName: 'TERECONET Academic Meetings Secretariat'
    },
    roleManageForm: {
      email: '',
      fullName: '',
      affiliation: '',
      isGlobalAdmin: false,
      tempPassword: '',
      status: 'ACTIVE'
    },
    selectedTemplateKey: 'SUBMISSION_RECEIPT',
    templateEditor: { triggerKey: 'SUBMISSION_RECEIPT', subjectTemplate: '', bodyTemplate: '' },

    // ========================================================================
    // Lifecycle Initialisation
    // ========================================================================
    async init() {
      var params = new URLSearchParams(window.location.search);
      var urlMeeting = params.get('meeting') || '';
      var urlRevToken = params.get('reviewToken') || '';

      if (urlRevToken) {
        this.activeReviewToken = urlRevToken;
        localStorage.setItem(CFG.STORAGE_KEYS.PENDING_REVIEW_TOKEN, urlRevToken);
      }

      if (!this.backendConfigured) {
        this.showBanner('Preview Mode: Paste your deployed Google Apps Script Web App URL into js/config.js to connect your live Google Sheet database.', 'info');
        if (urlMeeting) this.activeView = 'MEETING_MICROSITE';
        return;
      }

      this.busy = true;
      try {
        var pubData = await API.call('getPublicPortal', { meetingCode: urlMeeting });
        if (pubData.googleClientId) this.googleClientId = pubData.googleClientId;
        if (Array.isArray(pubData.meetings)) {
          this.publicMeetings = pubData.meetings;
        }

        var storedSession = localStorage.getItem(CFG.STORAGE_KEYS.SESSION_TOKEN) || '';
        if (storedSession) {
          try {
            await this.loadWorkspace();
          } catch (sessErr) {
            localStorage.removeItem(CFG.STORAGE_KEYS.SESSION_TOKEN);
            this.user = null;
          }
        }

        if (urlRevToken) {
          await this.openMagicReviewToken(urlRevToken);
        } else if (urlMeeting) {
          await this.openMeetingMicrosite(urlMeeting, 'CFP');
        }

        this.initGoogleButton();
      } catch (err) {
        this.showBanner(err.message || 'Could not load portal data.', 'error');
      } finally {
        this.busy = false;
      }
    },

    showBanner(msg, type) {
      this.banner = { message: msg || '', type: type || 'info' };
      if (msg && type === 'success') {
        var self = this;
        setTimeout(function () {
          if (self.banner.message === msg) self.banner.message = '';
        }, 6500);
      }
    },

    formatDate(val) {
      return API.formatDDMMYYYY(val);
    },

    countWords(txt) {
      return API.countWords(txt);
    },

    statusBadgeClass(st) {
      var s = String(st || '').toUpperCase();
      if (['CALL_OPEN', 'ACCEPTED', 'CONFIRMED', 'PROGRAMME_LIVE', 'SUBMITTED'].indexOf(s) !== -1) return 'badge-open';
      if (['UPCOMING', 'UNDER_REVIEW', 'INVITED', 'REVISED_SUBMITTED'].indexOf(s) !== -1) return 'badge-royal';
      if (['REVISE_ABSTRACT', 'AWAITING_CHAIR_DECISION', 'PENDING'].indexOf(s) !== -1) return 'badge-amber';
      if (['DECLINED', 'WITHDRAWN', 'EXPIRED'].indexOf(s) !== -1) return 'badge-danger';
      return 'badge-ice';
    },

    statusLabel(st) {
      var map = {
        DRAFT: 'Draft',
        UPCOMING: 'Upcoming',
        CALL_OPEN: 'Call Open',
        UNDER_REVIEW: 'Under Peer Review',
        PROGRAMME_LIVE: 'Programme Published',
        ARCHIVED: 'Archived',
        SUBMITTED: 'Submitted',
        REVISED_SUBMITTED: 'Revised Abstract Submitted',
        AWAITING_CHAIR_DECISION: 'Convenor Rec. Submitted',
        ACCEPTED: 'Accepted',
        REVISE_ABSTRACT: 'Revision Invited',
        DECLINED: 'Declined',
        WITHDRAWN: 'Withdrawn',
        INVITED: 'Invitation Pending',
        CONFIRMED: 'Confirmed Speaker',
        PENDING: 'RSVP Pending'
      };
      return map[String(st || '').toUpperCase()] || st;
    },

    // ========================================================================
    // Public Portal & Multi-Tab Event Microsites
    // ========================================================================
    get filteredPublicMeetings() {
      var filter = this.homeTypeFilter;
      return this.publicMeetings.filter(function (m) {
        if (filter === 'ARCHIVED') return m.status === 'ARCHIVED';
        if (m.status === 'ARCHIVED') return false;
        if (filter === 'ALL') return true;
        return String(m.meetingType || '').toLowerCase() === filter.toLowerCase();
      });
    },

    get archivedMeetingsCount() {
      return this.publicMeetings.filter(function (m) { return m.status === 'ARCHIVED'; }).length;
    },

    async goHome() {
      this.activeView = 'PUBLIC_HOME';
      if (window.history && window.history.replaceState && !this.activeReviewToken) {
        window.history.replaceState({}, '', window.location.pathname);
      }
      if (this.backendConfigured) {
        try {
          var pubData = await API.call('getPublicPortal', {});
          if (Array.isArray(pubData.meetings)) {
            this.publicMeetings = pubData.meetings;
          }
        } catch (e) {}
      }
    },

    async openMeetingMicrosite(meetingIdOrCode, subTab) {
      this.micrositeTab = subTab || 'CFP';
      this.programmeDayFilter = 'ALL';
      if (!this.backendConfigured) {
        this.currentMicrosite = deepClone(CFG.FALLBACK_SAMPLE_MEETING);
        this.activeView = 'MEETING_MICROSITE';
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      this.busy = true;
      try {
        var detail = await API.call('getPublicMeetingDetail', { meetingId: meetingIdOrCode });
        this.currentMicrosite = detail;
        this.activeView = 'MEETING_MICROSITE';
        if (window.history && window.history.replaceState && detail.meetingCode) {
          window.history.replaceState({}, '', window.location.pathname + '?meeting=' + encodeURIComponent(detail.meetingCode));
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (err) {
        this.showBanner(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    get micrositeProgrammeDays() {
      var sessions = (this.currentMicrosite && this.currentMicrosite.programmeSessions) || [];
      var days = [];
      sessions.forEach(function (s) {
        if (s.dayDateDisplay && s.dayDateDisplay !== 'TBA' && days.indexOf(s.dayDateDisplay) === -1) {
          days.push(s.dayDateDisplay);
        }
      });
      return days;
    },

    get filteredMicrositeSessions() {
      var sessions = (this.currentMicrosite && this.currentMicrosite.programmeSessions) || [];
      var f = this.programmeDayFilter;
      if (f === 'ALL') return sessions;
      return sessions.filter(function (s) { return s.dayDateDisplay === f; });
    },

    toggleTalkAbstract(subId) {
      this.expandedTalkIds[subId] = !this.expandedTalkIds[subId];
    },

    openPrintableBookOfAbstracts() {
      this.activeView = 'PRINT_BOOKLET';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    triggerBrowserPrint() {
      window.print();
    },

    // ========================================================================
    // Authentication (Google Sign-In + Password Credentials)
    // ========================================================================
    openAuthModal(mode) {
      this.authMode = mode || 'LOGIN';
      this.showSignInModal = true;
      var self = this;
      setTimeout(function () { self.initGoogleButton(); }, 120);
    },

    initGoogleButton() {
      var self = this;
      if (!this.googleClientId || !window.google || !window.google.accounts || !window.google.accounts.id) {
        return;
      }
      try {
        window.google.accounts.id.initialize({
          client_id: this.googleClientId,
          callback: function (resp) { self.handleGoogleCredential(resp); }
        });
        var btnContainer = document.getElementById('tamp-google-signin-btn');
        if (btnContainer) {
          btnContainer.innerHTML = '';
          window.google.accounts.id.renderButton(btnContainer, {
            theme: 'outline',
            size: 'large',
            width: 320,
            text: 'signin_with'
          });
        }
      } catch (e) {
        console.warn('Google Sign-In init warning:', e);
      }
    },

    async handleGoogleCredential(response) {
      if (!response || !response.credential) return;
      this.busy = true;
      try {
        var pendingRev = localStorage.getItem(CFG.STORAGE_KEYS.PENDING_REVIEW_TOKEN) || this.activeReviewToken || '';
        var res = await API.call('googleLogin', {
          credential: response.credential,
          reviewToken: pendingRev
        }, '');
        localStorage.setItem(CFG.STORAGE_KEYS.SESSION_TOKEN, res.sessionToken);
        this.user = res.user;
        this.showSignInModal = false;
        await this.loadWorkspace();

        if (!this.user.profileComplete) {
          this.openProfileModal();
          this.showBanner('Welcome! Please confirm your Full Name and Institutional Affiliation.', 'info');
        } else {
          this.showBanner('Signed in as ' + (this.user.fullName || this.user.email) + '.', 'success');
        }
      } catch (err) {
        this.showBanner(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    async submitPasswordLogin() {
      this.busy = true;
      try {
        var pendingRev = localStorage.getItem(CFG.STORAGE_KEYS.PENDING_REVIEW_TOKEN) || this.activeReviewToken || '';
        var res = await API.call('passwordLogin', {
          email: this.loginForm.email,
          password: this.loginForm.password,
          reviewToken: pendingRev
        }, '');
        localStorage.setItem(CFG.STORAGE_KEYS.SESSION_TOKEN, res.sessionToken);
        this.user = res.user;
        this.loginForm.password = '';
        this.showSignInModal = false;
        await this.loadWorkspace();
        this.showBanner('Signed in successfully.', 'success');
      } catch (err) {
        this.showBanner(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    async submitPasswordRegister() {
      this.busy = true;
      try {
        var pendingRev = localStorage.getItem(CFG.STORAGE_KEYS.PENDING_REVIEW_TOKEN) || this.activeReviewToken || '';
        var res = await API.call('registerPasswordAccount', {
          fullName: this.registerForm.fullName,
          affiliation: this.registerForm.affiliation,
          email: this.registerForm.email,
          password: this.registerForm.password,
          reviewToken: pendingRev
        }, '');
        localStorage.setItem(CFG.STORAGE_KEYS.SESSION_TOKEN, res.sessionToken);
        this.user = res.user;
        this.registerForm.password = '';
        this.showSignInModal = false;
        await this.loadWorkspace();
        this.showBanner('Account created and signed in.', 'success');
      } catch (err) {
        this.showBanner(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    async signOut() {
      try {
        if (this.backendConfigured) await API.call('logout', {});
      } catch (e) {}
      localStorage.removeItem(CFG.STORAGE_KEYS.SESSION_TOKEN);
      this.user = null;
      this.mySubmissions = [];
      this.myReviews = [];
      this.managedData = null;
      this.activeView = 'PUBLIC_HOME';
      this.showBanner('You have signed out.', 'info');
    },

    openProfileModal() {
      if (!this.user) return;
      this.profileForm = {
        fullName: this.user.fullName || '',
        affiliation: this.user.affiliation || '',
        newPassword: ''
      };
      this.showProfileModal = true;
    },

    async saveProfile() {
      this.busy = true;
      try {
        var res = await API.call('updateProfile', {
          fullName: this.profileForm.fullName,
          affiliation: this.profileForm.affiliation
        });
        this.user = res.user;
        if (this.profileForm.newPassword) {
          await API.call('changePassword', { newPassword: this.profileForm.newPassword });
          this.profileForm.newPassword = '';
        }
        this.showProfileModal = false;
        this.showBanner('Profile updated.', 'success');
      } catch (err) {
        this.showBanner(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    // ========================================================================
    // Workspace Loader
    // ========================================================================
    async loadWorkspace() {
      var data = await API.call('getWorkspaceData', {});
      this.user = data.user;
      this.workspaceMeetings = data.meetings || [];
      this.mySubmissions = data.mySubmissions || [];
      this.myReviews = data.myReviews || [];
      this.managedData = data.managed || null;

      if (this.managedData) {
        var selfRef = this;
        var manageable = this.manageableMeetings;
        var currentStillExists = Boolean(
          this.selectedManageMeetingId &&
          manageable.some(function (m) { return m.meetingId === selfRef.selectedManageMeetingId; })
        );
        if (!currentStillExists) {
          if (manageable.length > 0) {
            this.selectManageMeeting(manageable[0].meetingId);
          } else {
            this.selectedManageMeetingId = '';
            this.meetingEditor = buildMeetingEditorForm(null);
            this.convenorRowsEditor = [];
            this.deleteConfirmCode = '';
          }
        } else {
          this.syncManageFormsForSelectedMeeting();
        }

        if (this.user.isGlobalAdmin && this.managedData.systemSettings) {
          var s = this.managedData.systemSettings;
          this.settingsForm = {
            portalBaseUrl: s.PORTAL_BASE_URL || 'https://meetings.tereconet.com',
            googleClientId: s.GOOGLE_CLIENT_ID || '',
            adminNotifyEmail: s.ADMIN_NOTIFY_EMAIL || 'tereconet.management@gmail.com',
            systemSenderName: s.SYSTEM_SENDER_NAME || 'TERECONET Academic Meetings Secretariat'
          };
          this.loadTemplateIntoEditor(this.selectedTemplateKey);
        }
      }
    },

    // ========================================================================
    // Presenter Proposal Submission & Revision Workflow
    // ========================================================================
    startNewProposal(meeting) {
      var target = meeting || this.currentMicrosite;
      if (!this.backendConfigured) {
        this.showBanner('Connect your Google Apps Script Web App URL in js/config.js before submitting proposals.', 'info');
        return;
      }
      if (!this.user) {
        this.openAuthModal('LOGIN');
        this.showBanner('Please sign in or create an account to submit a proposal.', 'info');
        return;
      }
      var fullMtg = this.workspaceMeetings.filter(function (wm) { return wm.meetingId === target.meetingId; })[0] || target;
      this.activeSubmissionMeeting = deepClone(fullMtg);
      this.submissionDraft = emptySubmissionDraft(fullMtg, this.user);
      this.activeView = 'SUBMISSION_EDITOR';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    editExistingSubmission(sub) {
      var fullMtg = this.workspaceMeetings.filter(function (wm) { return wm.meetingId === sub.meetingId; })[0] || this.currentMicrosite;
      this.activeSubmissionMeeting = deepClone(fullMtg);
      var draft = emptySubmissionDraft(fullMtg, this.user);
      draft.submissionId = sub.submissionId;
      draft.status = sub.status;
      draft.title = sub.title || '';
      draft.requestedFormat = sub.requestedFormat || draft.requestedFormat;
      draft.track = sub.track || draft.track;
      draft.authors = sub.authors && sub.authors.length ? deepClone(sub.authors) : draft.authors;
      draft.presenterBios = sub.presenterBios || '';
      draft.tereconetFunded = sub.tereconetFunded || 'NO';
      draft.tereconetGrantRef = sub.tereconetGrantRef || '';
      draft.blindAnswers = Object.assign(draft.blindAnswers, deepClone(sub.blindAnswers || {}));
      draft.revisionNote = sub.revisionNote || '';
      this.submissionDraft = draft;
      this.activeView = 'SUBMISSION_EDITOR';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    addAuthorRow() {
      this.submissionDraft.authors.push({ name: '', affiliation: '', email: '', isPresenting: false });
    },

    removeAuthorRow(idx) {
      if (this.submissionDraft.authors.length <= 1) return;
      this.submissionDraft.authors.splice(idx, 1);
    },

    toggleCheckboxAnswer(fieldId, optVal) {
      if (!Array.isArray(this.submissionDraft.blindAnswers[fieldId])) {
        this.submissionDraft.blindAnswers[fieldId] = [];
      }
      var arr = this.submissionDraft.blindAnswers[fieldId];
      var idx = arr.indexOf(optVal);
      if (idx === -1) arr.push(optVal);
      else arr.splice(idx, 1);
    },

    async saveProposal(isFinal) {
      this.busy = true;
      try {
        var action = isFinal ? 'submitProposal' : 'saveSubmissionDraft';
        await API.call(action, this.submissionDraft);
        await this.loadWorkspace();
        this.activeView = 'MY_SUBMISSIONS';
        this.showBanner(
          isFinal
            ? 'Your presentation proposal has been submitted! A confirmation receipt has been emailed to you.'
            : 'Draft saved successfully.',
          'success'
        );
      } catch (err) {
        this.showBanner(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    async withdrawMySubmission(sub) {
      if (!confirm('Withdraw proposal "' + sub.title + '"? This will remove it from consideration or the programme.')) return;
      this.busy = true;
      try {
        await API.call('withdrawSubmission', { submissionId: sub.submissionId });
        await this.loadWorkspace();
        this.showBanner('Proposal withdrawn.', 'info');
      } catch (err) {
        this.showBanner(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    openPresenterRsvpModal(sub) {
      var presentingNames = (sub.authors || [])
        .filter(function (a) { return a.isPresenting; })
        .map(function (a) { return a.name; })
        .join(', ');
      if (!presentingNames && sub.authors && sub.authors.length) {
        presentingNames = sub.authors[0].name;
      }
      this.rsvpForm = {
        submissionId: sub.submissionId,
        title: sub.title,
        meetingMode: sub.meetingMode || 'Hybrid',
        attendeeRegistrationUrl: sub.attendeeRegistrationUrl || '',
        rsvpDeadlineDisplay: sub.rsvpDeadlineDisplay || 'TBA',
        registrationDeadlineDisplay: sub.registrationDeadlineDisplay || 'TBA',
        rsvpStatus: sub.rsvpStatus === 'CONFIRMED' ? 'CONFIRMED' : 'CONFIRMED',
        attendanceMode: sub.rsvpAttendanceMode || (sub.meetingMode === 'Hybrid' ? 'In-Person' : (sub.meetingMode || 'Online')),
        presentingAuthorConfirmed: sub.presentingAuthorConfirmed || presentingNames,
        externalRegConfirmed: Boolean(sub.externalRegConfirmed)
      };
      this.showRsvpModal = true;
    },

    async submitPresenterRsvp() {
      this.busy = true;
      try {
        await API.call('confirmPresenterRSVP', this.rsvpForm);
        this.showRsvpModal = false;
        await this.loadWorkspace();
        this.showBanner('Presenter participation & registration confirmation recorded!', 'success');
      } catch (err) {
        this.showBanner(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    // ========================================================================
    // Double-Blind Peer Reviewer Workspace & One-Click Magic Links
    // ========================================================================
    async openMagicReviewToken(token) {
      this.busy = true;
      try {
        var res = await API.call('getReviewByToken', { reviewToken: token });
        this.guestReviewerInfo = {
          name: res.reviewerName,
          email: res.reviewerEmail
        };
        this.selectReviewForEvaluation(res.assignment);
        this.activeView = 'MY_REVIEWS';
      } catch (err) {
        this.showBanner(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    selectReviewForEvaluation(assignment) {
      this.selectedReviewAssignment = deepClone(assignment);
      var ev = (assignment && assignment.myEvaluation) || {};
      var ans = deepClone(ev.answers || {});
      var criteria = (assignment.reviewFormSchema && assignment.reviewFormSchema.criteria) || [];
      criteria.forEach(function (c) {
        if (ans[c.id] === undefined) ans[c.id] = '';
      });
      this.reviewDraft = {
        answers: ans,
        recommendation: ev.recommendation || '',
        commentsToAuthor: ev.commentsToAuthor || '',
        confidentialComments: ev.confidentialComments || ''
      };
    },

    get liveCalculatedRubricScore() {
      if (!this.selectedReviewAssignment || !this.selectedReviewAssignment.reviewFormSchema) return null;
      var criteria = this.selectedReviewAssignment.reviewFormSchema.criteria || [];
      var wSum = 0;
      var wTotal = 0;
      var ans = this.reviewDraft.answers || {};
      criteria.forEach(function (c) {
        if (String(c.type || '').indexOf('score') === 0 && ans[c.id] !== '' && ans[c.id] !== undefined) {
          var v = Number(ans[c.id]);
          var maxS = Number(c.maxScore) || (c.type === 'score_10' ? 10 : 5);
          var wt = Number(c.weight) || 1;
          if (!isNaN(v)) {
            wSum += ((v / maxS) * 5) * wt;
            wTotal += wt;
          }
        }
      });
      if (wTotal === 0) return null;
      return (wSum / wTotal).toFixed(2);
    },

    getBlindFieldLabel(fieldId) {
      if (!this.selectedReviewAssignment || !this.selectedReviewAssignment.submissionFormSchema) return fieldId;
      var fields = this.selectedReviewAssignment.submissionFormSchema.fields || [];
      for (var i = 0; i < fields.length; i++) {
        if (fields[i].id === fieldId) return fields[i].label;
      }
      return fieldId;
    },

    async respondToReviewInvite(decision) {
      if (!this.selectedReviewAssignment) return;
      this.busy = true;
      try {
        await API.call('respondReviewerInvite', {
          reviewId: this.selectedReviewAssignment.reviewId,
          reviewToken: this.activeReviewToken,
          response: decision
        });
        this.selectedReviewAssignment.status = decision === 'ACCEPT' ? 'ACCEPTED' : 'DECLINED';
        if (this.user) await this.loadWorkspace();
        this.showBanner(
          decision === 'ACCEPT'
            ? 'Thank you for accepting! You may now complete the double-blind evaluation below.'
            : 'You have declined this review invitation.',
          'success'
        );
      } catch (err) {
        this.showBanner(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    async submitPeerReview() {
      if (!this.selectedReviewAssignment) return;
      this.busy = true;
      try {
        var res = await API.call('submitReview', {
          reviewId: this.selectedReviewAssignment.reviewId,
          reviewToken: this.activeReviewToken,
          answers: this.reviewDraft.answers,
          recommendation: this.reviewDraft.recommendation,
          commentsToAuthor: this.reviewDraft.commentsToAuthor,
          confidentialComments: this.reviewDraft.confidentialComments
        });
        this.selectedReviewAssignment.status = 'SUBMITTED';
        this.selectedReviewAssignment.myEvaluation.numericScoreAvg = res.numericScoreAvg;
        if (this.user) await this.loadWorkspace();
        this.showBanner('Thank you! Your double-blind peer review has been recorded.', 'success');
      } catch (err) {
        this.showBanner(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    // ========================================================================
    // Convenor & Portal Admin Management Workspace
    // ========================================================================
    get manageableMeetings() {
      if (!this.user) return [];
      var self = this;
      return this.workspaceMeetings.filter(function (m) {
        return self.user.isGlobalAdmin || (self.user.convenorMeetingIds || []).indexOf(m.meetingId) !== -1;
      });
    },

    get currentManageMeeting() {
      var id = this.selectedManageMeetingId;
      return this.manageableMeetings.filter(function (m) { return m.meetingId === id; })[0] || null;
    },

    selectManageMeeting(meetingId) {
      if (!meetingId) {
        this.startCreateNewMeeting();
        return;
      }
      this.selectedManageMeetingId = meetingId;
      this.expandedManagedSubId = '';
      this.deleteConfirmCode = '';
      this.syncManageFormsForSelectedMeeting();
    },

    syncManageFormsForSelectedMeeting() {
      var m = this.currentManageMeeting;
      if (!m) return;
      this.meetingEditor = buildMeetingEditorForm(m);
      var convs = (this.managedData && this.managedData.convenorsByMeeting && this.managedData.convenorsByMeeting[m.meetingId]) || [];
      this.convenorRowsEditor = deepClone(convs);

      // Sync session assignment map for accepted talks
      var map = {};
      var subs = this.managedSubmissionsForMeeting;
      subs.forEach(function (s) {
        map[s.submissionId] = {
          sessionId: s.sessionId || '',
          sessionOrder: s.sessionOrder || 1
        };
      });
      this.sessionAssignmentMap = map;
      this.sessionForm.dayDate = m.startDateDisplay !== 'TBA' ? m.startDateDisplay : '';
    },

    startCreateNewMeeting() {
      this.selectedManageMeetingId = '';
      this.meetingEditor = buildMeetingEditorForm(null);
      this.convenorRowsEditor = [];
      this.deleteConfirmCode = '';
      this.manageSubTab = 'MEETING_SETTINGS';
    },

    get managedSubmissionsForMeeting() {
      if (!this.managedData || !this.selectedManageMeetingId) return [];
      var mId = this.selectedManageMeetingId;
      var stFilter = this.subFilterStatus;
      return (this.managedData.submissions || []).filter(function (s) {
        if (s.meetingId !== mId) return false;
        if (stFilter !== 'ALL' && s.status !== stFilter) return false;
        return true;
      });
    },

    get acceptedSubmissionsForMeeting() {
      if (!this.managedData || !this.selectedManageMeetingId) return [];
      var mId = this.selectedManageMeetingId;
      return (this.managedData.submissions || []).filter(function (s) {
        return s.meetingId === mId && s.status === 'ACCEPTED' && s.rsvpStatus !== 'WITHDRAWN';
      });
    },

    get managedSpeakersForMeeting() {
      if (!this.managedData || !this.selectedManageMeetingId) return [];
      var mId = this.selectedManageMeetingId;
      return (this.managedData.speakers || []).filter(function (sp) { return sp.meetingId === mId; });
    },

    get managedSessionsForMeeting() {
      if (!this.managedData || !this.selectedManageMeetingId) return [];
      var mId = this.selectedManageMeetingId;
      return (this.managedData.sessions || []).filter(function (se) { return se.meetingId === mId; });
    },

    toggleManagedSubmission(sub) {
      if (this.expandedManagedSubId === sub.submissionId) {
        this.expandedManagedSubId = '';
        return;
      }
      this.expandedManagedSubId = sub.submissionId;
      var nextSlot = ((sub.reviews && sub.reviews.length) || 0) + 1;
      this.inviteForm = {
        reviewerSlot: nextSlot,
        reviewerEmail: '',
        reviewerName: '',
        reviewerAffiliation: '',
        acceptDueDate: '',
        reviewDueDate: ''
      };
      var cr = sub.convenorRec || {};
      this.convenorRecForm = {
        recommendation: cr.recommendation || 'ACCEPT_REQUESTED',
        suggestedFormat: cr.suggestedFormat || sub.requestedFormat || '',
        synthesisNote: cr.synthesisNote || ''
      };
      this.chairDecisionForm = {
        decision: sub.status === 'DECLINED' ? 'DECLINED' : (sub.status === 'REVISE_ABSTRACT' ? 'REVISE_ABSTRACT' : 'ACCEPTED'),
        allocatedFormat: sub.allocatedFormat || cr.suggestedFormat || sub.requestedFormat || '',
        chairDecisionNote: sub.chairDecisionNote || cr.synthesisNote || ''
      };
    },

    async sendReviewerInvitation(sub) {
      if (!API.isValidDateInput(this.inviteForm.acceptDueDate) || !API.isValidDateInput(this.inviteForm.reviewDueDate)) {
        this.showBanner('Please enter dates strictly in dd/mm/yyyy format (e.g., 25/03/2027).', 'error');
        return;
      }
      this.busy = true;
      try {
        await API.call('inviteReviewer', {
          submissionId: sub.submissionId,
          reviewerSlot: this.inviteForm.reviewerSlot,
          reviewerEmail: this.inviteForm.reviewerEmail,
          reviewerName: this.inviteForm.reviewerName,
          reviewerAffiliation: this.inviteForm.reviewerAffiliation,
          acceptDueDate: this.inviteForm.acceptDueDate,
          reviewDueDate: this.inviteForm.reviewDueDate
        });
        await this.loadWorkspace();
        this.inviteForm.reviewerEmail = '';
        this.inviteForm.reviewerName = '';
        this.inviteForm.reviewerAffiliation = '';
        this.showBanner('Reviewer invited via one-click magic link.', 'success');
      } catch (err) {
        this.showBanner(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    async saveConvenorRec(sub) {
      this.busy = true;
      try {
        await API.call('submitConvenorRecommendation', {
          submissionId: sub.submissionId,
          recommendation: this.convenorRecForm.recommendation,
          suggestedFormat: this.convenorRecForm.suggestedFormat,
          synthesisNote: this.convenorRecForm.synthesisNote
        });
        await this.loadWorkspace();
        this.showBanner('Convenor recommendation submitted to Portal Admin.', 'success');
      } catch (err) {
        this.showBanner(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    async submitFinalChairDecision(sub) {
      if (!confirm('Issue official decision (' + this.chairDecisionForm.decision + ') and email the author now?')) return;
      this.busy = true;
      try {
        await API.call('recordChairDecision', {
          submissionId: sub.submissionId,
          decision: this.chairDecisionForm.decision,
          allocatedFormat: this.chairDecisionForm.allocatedFormat,
          chairDecisionNote: this.chairDecisionForm.chairDecisionNote
        });
        await this.loadWorkspace();
        this.showBanner('Official Chair Decision recorded and emailed to the presenter.', 'success');
      } catch (err) {
        this.showBanner(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    openCustomReminder(meetingId, toEmail, defaultSubj) {
      this.reminderForm = {
        meetingId: meetingId,
        toEmail: toEmail || '',
        subject: defaultSubj || '[TERECONET Meeting] Friendly Reminder',
        message: 'Dear Colleague,\n\nThis is a gentle reminder regarding our upcoming TERECONET academic meeting.\n\nWarm regards,\nTERECONET Secretariat'
      };
      this.showReminderModal = true;
    },

    async sendReminderNow() {
      this.busy = true;
      try {
        await API.call('sendCustomReminder', this.reminderForm);
        this.showReminderModal = false;
        this.showBanner('Email dispatched via tereconet.management@gmail.com.', 'success');
      } catch (err) {
        this.showBanner(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    exportConfirmedPresentersCsv() {
      var m = this.currentManageMeeting;
      if (!m) return;
      var subs = this.acceptedSubmissionsForMeeting;
      var headers = [
        'Submission_ID', 'Title', 'Allocated_Format', 'Track', 'RSVP_Status',
        'Attendance_Mode', 'Confirmed_Presenting_Speaker', 'External_Event_Reg_Confirmed',
        'Submitter_Email', 'All_Authors_And_Affiliations', 'TERECONET_Funded', 'Grant_Ref'
      ];
      var rows = subs.map(function (s) {
        var authStr = (s.authors || []).map(function (a) {
          return a.name + ' (' + a.affiliation + ')' + (a.isPresenting ? ' [Presenter]' : '');
        }).join('; ');
        return [
          s.submissionId, s.title, s.allocatedFormat || s.requestedFormat, s.track,
          s.rsvpStatus, s.rsvpAttendanceMode, s.presentingAuthorConfirmed,
          s.externalRegConfirmed ? 'YES' : 'NO', s.submitterEmail, authStr,
          s.tereconetFunded, s.tereconetGrantRef
        ];
      });
      API.downloadCsvFile((m.meetingCode || 'TAMP') + '_Presenters_Logistics.csv', headers, rows);
    },

    // ========================================================================
    // Custom Form Builders & Meeting Settings Save
    // ========================================================================
    addCustomSubmissionField() {
      var nextIdx = (this.meetingEditor.customFields.length || 0) + 1;
      this.meetingEditor.customFields.push({
        id: 'custom_field_' + nextIdx + '_' + Math.floor(Math.random() * 900 + 100),
        label: 'New Proposal Question ' + nextIdx,
        helpText: '',
        type: 'textarea',
        optionsText: '',
        required: true,
        minWords: 0,
        maxWords: 250
      });
    },

    removeCustomSubmissionField(idx) {
      this.meetingEditor.customFields.splice(idx, 1);
    },

    addCustomReviewCriterion() {
      var nextIdx = (this.meetingEditor.reviewCriteria.length || 0) + 1;
      this.meetingEditor.reviewCriteria.push({
        id: 'criterion_' + nextIdx + '_' + Math.floor(Math.random() * 900 + 100),
        label: nextIdx + '. New Evaluation Criterion',
        helpText: '',
        type: 'score_5',
        maxScore: 5,
        weight: 1,
        optionsText: '',
        required: true
      });
    },

    removeCustomReviewCriterion(idx) {
      this.meetingEditor.reviewCriteria.splice(idx, 1);
    },

    addRecommendationOption() {
      this.meetingEditor.recommendationOptions.push({
        value: 'CUSTOM_REC_' + (this.meetingEditor.recommendationOptions.length + 1),
        label: 'Custom Recommendation Option'
      });
    },

    removeRecommendationOption(idx) {
      if (this.meetingEditor.recommendationOptions.length <= 2) return;
      this.meetingEditor.recommendationOptions.splice(idx, 1);
    },

    async saveMeetingConfiguration() {
      var ed = this.meetingEditor;
      var dateCheckFields = [
        ['Start Date', ed.startDate],
        ['End Date', ed.endDate],
        ['CFP Open Date', ed.cfpOpenDate],
        ['CFP Close Date', ed.cfpCloseDate],
        ['Notification Date', ed.notificationDate],
        ['Presenter RSVP Deadline', ed.rsvpDeadline],
        ['Participant Registration Deadline', ed.registrationDeadline]
      ];
      for (var i = 0; i < dateCheckFields.length; i++) {
        if (!API.isValidDateInput(dateCheckFields[i][1])) {
          this.showBanner(dateCheckFields[i][0] + ' must follow dd/mm/yyyy format (e.g., 15/05/2027).', 'error');
          return;
        }
      }

      var payload = {
        meetingId: ed.meetingId,
        meetingCode: ed.meetingCode,
        title: ed.title,
        subtitle: ed.subtitle,
        meetingType: ed.meetingType,
        mode: ed.mode,
        venueSummary: ed.venueSummary,
        startDate: ed.startDate,
        endDate: ed.endDate,
        cfpOpenDate: ed.cfpOpenDate,
        cfpCloseDate: ed.cfpCloseDate,
        notificationDate: ed.notificationDate,
        rsvpDeadline: ed.rsvpDeadline,
        registrationDeadline: ed.registrationDeadline,
        attendeeRegistrationUrl: ed.attendeeRegistrationUrl,
        senderName: ed.senderName,
        contactEmail: ed.contactEmail,
        status: ed.status,
        visibility: ed.visibility,
        overviewCfp: {
          summary: ed.summaryText,
          themes: splitLines(ed.themesText),
          guidelines: splitLines(ed.guidelinesText),
          importantNotes: ed.importantNotesText
        },
        committeeInfo: {
          organisingCommittee: splitLines(ed.organisingCommitteeText),
          scientificCommittee: splitLines(ed.scientificCommitteeText),
          venueAccessNotes: ed.venueAccessNotesText
        },
        submissionForm: {
          formats: splitLines(ed.formatsText),
          tracks: splitLines(ed.tracksText),
          fields: ed.customFields.map(function (f) {
            return {
              id: f.id,
              label: f.label,
              helpText: f.helpText,
              type: f.type,
              options: splitLines(f.optionsText),
              required: Boolean(f.required),
              minWords: Number(f.minWords) || 0,
              maxWords: Number(f.maxWords) || 0
            };
          })
        },
        reviewForm: {
          criteria: ed.reviewCriteria.map(function (c) {
            return {
              id: c.id,
              label: c.label,
              helpText: c.helpText,
              type: c.type,
              maxScore: c.type === 'score_10' ? 10 : 5,
              weight: Number(c.weight) || 1,
              options: splitLines(c.optionsText),
              required: Boolean(c.required)
            };
          }),
          recommendationOptions: ed.recommendationOptions
        }
      };

      this.busy = true;
      try {
        var res = await API.call('saveMeeting', payload);
        this.selectedManageMeetingId = res.meeting.meetingId;
        await this.loadWorkspace();
        var pubData = await API.call('getPublicPortal', {});
        if (pubData.meetings) this.publicMeetings = pubData.meetings;
        this.showBanner('Meeting settings and custom forms saved!', 'success');
      } catch (err) {
        this.showBanner(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    addConvenorRow() {
      this.convenorRowsEditor.push({ fullName: '', email: '' });
    },

    removeConvenorRow(idx) {
      this.convenorRowsEditor.splice(idx, 1);
    },

    async saveMeetingConvenorsList() {
      if (!this.selectedManageMeetingId) return;
      this.busy = true;
      try {
        await API.call('saveMeetingConvenors', {
          meetingId: this.selectedManageMeetingId,
          convenors: this.convenorRowsEditor
        });
        await this.loadWorkspace();
        this.showBanner('Meeting Convenors updated.', 'success');
      } catch (err) {
        this.showBanner(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    async quickSetMeetingLifecycle(nextStatus) {
      if (!this.selectedManageMeetingId) return;
      this.meetingEditor.status = nextStatus;
      await this.saveMeetingConfiguration();
    },

    async deleteSelectedMeeting() {
      var m = this.currentManageMeeting;
      if (!m || !this.selectedManageMeetingId) return;
      var typed = String(this.deleteConfirmCode || '').trim().toUpperCase();
      var expected = String(m.meetingCode || '').trim().toUpperCase();
      if (typed !== expected) {
        this.showBanner('Please type "' + expected + '" in the confirmation box to unlock permanent deletion.', 'error');
        return;
      }
      if (!confirm('PERMANENTLY DELETE "' + m.title + '" (' + expected + ')?\n\nThis will permanently remove the meeting along with all associated Convenor roles, Speakers, Sessions, Proposals, and Peer Reviews. This cannot be undone.')) {
        return;
      }

      this.busy = true;
      try {
        var res = await API.call('deleteMeeting', {
          meetingId: m.meetingId,
          confirmMeetingCode: typed
        });
        this.deleteConfirmCode = '';
        this.selectedManageMeetingId = '';
        await this.loadWorkspace();
        var pubData = await API.call('getPublicPortal', {});
        if (Array.isArray(pubData.meetings)) this.publicMeetings = pubData.meetings;
        if (!this.selectedManageMeetingId) this.manageSubTab = 'MEETING_SETTINGS';
        var c = res.deletedCounts || {};
        this.showBanner(
          'Permanently deleted meeting ' + res.meetingCode + ' (' +
          (c.submissions || 0) + ' proposal(s), ' + (c.reviews || 0) + ' review(s), ' +
          (c.sessions || 0) + ' session(s), ' + (c.speakers || 0) + ' speaker(s) removed).',
          'info'
        );
      } catch (err) {
        this.showBanner(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    // ========================================================================
    // Speakers & Programme Session Scheduler
    // ========================================================================
    editSpeakerItem(sp) {
      this.speakerForm = deepClone(sp);
    },

    resetSpeakerForm() {
      this.speakerForm = {
        speakerId: '',
        name: '',
        roleLabel: 'Keynote Speaker',
        affiliation: '',
        talkTitle: '',
        bio: '',
        photoUrl: '',
        sessionTag: '',
        sortOrder: (this.managedSpeakersForMeeting.length || 0) + 1
      };
    },

    async saveSpeakerItem() {
      if (!this.selectedManageMeetingId) return;
      this.busy = true;
      try {
        var p = deepClone(this.speakerForm);
        p.meetingId = this.selectedManageMeetingId;
        await API.call('saveSpeaker', p);
        this.resetSpeakerForm();
        await this.loadWorkspace();
        this.showBanner('Speaker profile saved.', 'success');
      } catch (err) {
        this.showBanner(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    async deleteSpeakerItem(speakerId) {
      if (!confirm('Remove this speaker card?')) return;
      this.busy = true;
      try {
        await API.call('deleteSpeaker', { speakerId: speakerId });
        await this.loadWorkspace();
        this.showBanner('Speaker removed.', 'info');
      } catch (err) {
        this.showBanner(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    editSessionItem(se) {
      this.sessionForm = {
        sessionId: se.sessionId,
        dayDate: se.dayDateDisplay !== 'TBA' ? se.dayDateDisplay : '',
        timeSlot: se.timeSlot || '',
        title: se.title || '',
        sessionType: se.sessionType || 'PAPER_PANEL',
        roomOrLinkNote: se.roomOrLinkNote || '',
        moderator: se.moderator || '',
        customDescription: se.customDescription || '',
        sortOrder: se.sortOrder || 1
      };
    },

    resetSessionForm() {
      var m = this.currentManageMeeting;
      this.sessionForm = {
        sessionId: '',
        dayDate: m && m.startDateDisplay !== 'TBA' ? m.startDateDisplay : '',
        timeSlot: '09:00 - 10:30',
        title: '',
        sessionType: 'PAPER_PANEL',
        roomOrLinkNote: '',
        moderator: '',
        customDescription: '',
        sortOrder: (this.managedSessionsForMeeting.length || 0) + 1
      };
    },

    async saveSessionItem() {
      if (!this.selectedManageMeetingId) return;
      if (!API.isValidDateInput(this.sessionForm.dayDate)) {
        this.showBanner('Session Day Date must follow dd/mm/yyyy format.', 'error');
        return;
      }
      this.busy = true;
      try {
        var p = deepClone(this.sessionForm);
        p.meetingId = this.selectedManageMeetingId;
        await API.call('saveSession', p);
        this.resetSessionForm();
        await this.loadWorkspace();
        this.showBanner('Programme session block saved.', 'success');
      } catch (err) {
        this.showBanner(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    async deleteSessionItem(sessionId) {
      if (!confirm('Delete this session block? Assigned talks will become unassigned.')) return;
      this.busy = true;
      try {
        await API.call('deleteSession', { sessionId: sessionId });
        await this.loadWorkspace();
        this.showBanner('Session deleted.', 'info');
      } catch (err) {
        this.showBanner(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    async saveAllSessionAssignments() {
      if (!this.selectedManageMeetingId) return;
      var assignments = [];
      var map = this.sessionAssignmentMap;
      Object.keys(map).forEach(function (subId) {
        assignments.push({
          submissionId: subId,
          sessionId: map[subId].sessionId || '',
          sessionOrder: Number(map[subId].sessionOrder) || 1
        });
      });

      this.busy = true;
      try {
        await API.call('assignSubmissionsToSession', {
          meetingId: this.selectedManageMeetingId,
          assignments: assignments
        });
        await this.loadWorkspace();
        this.showBanner('Presentation session assignments saved!', 'success');
      } catch (err) {
        this.showBanner(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    async togglePublishProgramme(publishState) {
      if (!this.selectedManageMeetingId) return;
      this.busy = true;
      try {
        await API.call('toggleProgrammePublished', {
          meetingId: this.selectedManageMeetingId,
          programmePublished: publishState
        });
        await this.loadWorkspace();
        this.showBanner(
          publishState
            ? 'Programme is now LIVE on the public meeting microsite!'
            : 'Programme unpublished (hidden from public tab).',
          'success'
        );
      } catch (err) {
        this.showBanner(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    // ========================================================================
    // System Settings, Global Users & Email Templates (Portal Admin)
    // ========================================================================
    async saveSystemSettings() {
      this.busy = true;
      try {
        await API.call('updateSystemSettings', this.settingsForm);
        await this.loadWorkspace();
        this.showBanner('System settings saved.', 'success');
      } catch (err) {
        this.showBanner(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    async saveUserRoleAdmin() {
      this.busy = true;
      try {
        await API.call('manageUserRoles', this.roleManageForm);
        this.roleManageForm = { email: '', fullName: '', affiliation: '', isGlobalAdmin: false, tempPassword: '', status: 'ACTIVE' };
        await this.loadWorkspace();
        this.showBanner('User account & role updated.', 'success');
      } catch (err) {
        this.showBanner(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    loadTemplateIntoEditor(triggerKey) {
      this.selectedTemplateKey = triggerKey;
      var list = (this.managedData && this.managedData.emailTemplates) || [];
      var found = list.filter(function (t) { return t.Trigger_Key === triggerKey; })[0];
      if (found) {
        this.templateEditor = {
          triggerKey: found.Trigger_Key,
          subjectTemplate: found.Subject_Template,
          bodyTemplate: found.Body_Template
        };
      }
    },

    async saveTemplateNow() {
      this.busy = true;
      try {
        var res = await API.call('saveEmailTemplate', this.templateEditor);
        if (this.managedData) this.managedData.emailTemplates = res.templates;
        this.showBanner('Email template updated.', 'success');
      } catch (err) {
        this.showBanner(err.message, 'error');
      } finally {
        this.busy = false;
      }
    }
  };
};
