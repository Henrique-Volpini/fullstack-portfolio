import type { texts } from "./texts";

export const english: typeof texts = {
  locale: "en-US",

  meta: {
    title: "Henrique Volpini",
    shareTitle: "Henrique Volpini · Full-stack developer",
    description:
      "Henrique Volpini, full-stack developer building web applications from architecture to user interface with Python, Django, Django REST Framework, and TypeScript.",
    shareImageAlt: "Profile card showing Henrique Volpini’s name, photo, and title, Full-stack developer.",
    ogLocale: "en_US",
  },

  header: {
    navLabel: "Main navigation",
    logo: "Henrique Volpini",
    logoLabel: "Back to the top",
    switchLanguage: "Switch to Portuguese",
    links: {
      inicio: "Home",
      about: "About",
      stack: "Stack",
      contato: "Contact",
    },
  },

  theme: {
    names: {
      noite: "Midnight",
      cianotipo: "Cyanotype",
      prancheta: "Artboard",
      anil: "Indigo",
    },
    label: (current: string, next: string) => `Current theme is ${current}. Switch to ${next}`,
    title: (next: string) => `Switch to ${next}`,
  },

  hero: {
    eyebrow: "Full-stack developer",
    firstName: "Henrique",
    lastName: "Volpini",
    description: "Building web applications from architecture to user interface.",
    technologies: ["Django", "Django REST", "TypeScript", "Python"],
    photoAlt: "Portrait of Henrique Volpini",
  },

  about: {
    eyebrow: "About",
    title: "About me",
    tabsLabel: "Topics about me",
    companyLogoAlt: "Banestes - Banco do Estado do Espírito Santo",
    companyCaption: "Current role",
    sections: {
      profile: {
        label: "Profile",
        paragraphs: [
          "I’m a computer science student at FAESA and an intern at Banestes, where I work alongside the technology team on everyday IT challenges.",
          "My main interest is full-stack development. I use Python, Django, Django REST Framework, TypeScript, and JavaScript to build web applications and APIs.",
          "I also use Python, Power Automate, and Excel to automate workflows and cut down on repetitive tasks.",
          "Beyond web development, I’m interested in software architecture, artificial intelligence, game development, and emerging technologies. I use personal projects to try out new tools and turn ideas into working applications.",
        ],
        details: [
          { term: "Education", description: "Computer Science — FAESA" },
          { term: "Current role", description: "Intern — Banestes" },
          { term: "Focus", description: "Full-stack development" },
          { term: "Core tools", description: "Python / Django / TypeScript" },
        ],
      },
      education: {
        label: "Education",
        paragraphs: [
          "I started studying computer science at FAESA in early 2022 and am now finishing my degree.",
          "During the program, I worked with Python and Java and built a foundation in algorithms, data structures, object-oriented programming, databases, and software engineering.",
          "I also studied the fundamentals of networking, operating systems, and computer architecture, which helped me understand how the parts of a system fit together.",
          "I put these concepts into practice at work and in personal projects, using software development to reinforce what I learn.",
        ],
        details: [
          { term: "Started", description: "2022" },
          { term: "Major", description: "Computer Science" },
          { term: "Institution", description: "FAESA" },
          { term: "Status", description: "Nearing graduation" },
        ],
      },
      work: {
        label: "Work",
        paragraphs: [
          "I’m a full-stack development intern at Banestes. Django is my main tool for day-to-day development.",
          "I help build an internal website where teams can collaborate and find the information they need.",
          "I work on both the backend and the user interface, using Django, JavaScript, HTML, and CSS every day.",
          "Solving problems that colleagues face helps me learn how to structure an application and find simpler ways to support internal processes with software.",
        ],
        details: [
          { term: "Company", description: "Banestes" },
          { term: "Role", description: "Full-stack development intern" },
          { term: "Main tool", description: "Django" },
          { term: "Product", description: "Internal web application" },
        ],
      },
      focus: {
        label: "Focus",
        paragraphs: [
          "I focus on full-stack development. I start by understanding the problem, then design the backend and build an interface that’s easy to use.",
          "I build complete applications to deepen my understanding of Python, Django, APIs, TypeScript, and software architecture.",
          "I also explore automation, artificial intelligence, game development, and emerging technologies alongside my main studies.",
        ],
        details: [
          { term: "Field", description: "Full-stack development" },
          { term: "Backend", description: "Python / Django / APIs" },
          { term: "Frontend", description: "TypeScript / JavaScript" },
          { term: "Goal", description: "Build complete applications" },
        ],
      },
    },
  },

  stack: {
    title: "Stack",
    technologies: [
      {
        name: "Python",
        description:
          "My go-to language for backend development and automation. I learned it in college and kept using it at work and in personal projects.",
      },
      {
        name: "Django",
        description:
          "My main tool at Banestes. I use it every day to build the bank’s internal web application.",
      },
      {
        name: "Django REST Framework",
        description:
          "I use it in this portfolio’s API to validate data and handle signups, sign-ins, and chat for the frontend.",
      },
      {
        name: "TypeScript",
        description:
          "I use it with React in this portfolio’s frontend to define types for components, API data, and chat state.",
      },
      {
        name: "JavaScript",
        description:
          "I use it every day at Banestes to make the internal application’s interface respond to user actions.",
      },
      {
        name: "HTML",
        description:
          "I use it daily at work to structure pages and organize the application’s content.",
      },
      {
        name: "CSS",
        description:
          "I use it daily at work to style interfaces and build layouts that adapt to different screen sizes.",
      },
    ],
  },

  contact: {
    title: "Contact",
    eyebrow: "Let’s talk",
    heading: "Direct links. No forms.",
    description: "Choose the best way to reach me or download my résumé as a PDF.",
    github: {
      kind: "GitHub",
      label: "Henrique Volpini’s GitHub profile (opens in a new tab)",
      copy: "Copy GitHub link",
    },
    linkedin: {
      kind: "LinkedIn",
      label: "Henrique Volpini Gonçalves’s LinkedIn profile (opens in a new tab)",
      copy: "Copy LinkedIn link",
    },
    whatsapp: {
      kind: "WhatsApp",
      label: "Chat with Henrique on WhatsApp at +55 27 99789 9584 (opens in a new tab)",
      copy: "Copy WhatsApp link",
    },
    email: {
      kind: "Email",
      label: "Email Henrique at henriquev.comp@gmail.com",
      copy: "Copy email address",
    },
    resume: {
      kind: "Résumé",
      action: "Download PDF",
      copy: "Copy résumé link",
    },
  },

  copyLink: {
    copiedTitle: "Copied!",
    copiedStatus: "Copied",
  },

  footer: {
    copyright: (year: number) => `© ${year} Henrique Volpini`,
  },

  privacy: {
    open: "Privacy",
    title: "Privacy",
    close: "Close privacy notice",
    contact: "Contact",
    items: [
      {
        term: "What I store",
        text: "I store your username, a protected version of your password, your email address if you provide it, and your chat messages. When you sign in with Google, I receive your email address, name, and account ID. Your password stays with Google. I also record your IP address and browser at sign-in solely to prevent abuse. I use this data only to let you sign in and chat.",
      },
      {
        term: "The assistant and Google",
        text: "When the automated assistant is active, it sends your message and the most recent messages in that conversation (up to 12 in total) to Google through the Gemini API. Google uses them to generate replies about the professional information published in this portfolio. Direct messages to me bypass Google. Please avoid sharing personal information with the assistant.",
      },
      {
        term: "In your browser",
        text: "Your browser remembers your theme and language choices until you clear the site data. When you sign in, the current tab stores your access token and removes it when you sign out or close the tab. If you close the tab, the session stays active on the server until the token expires or the server confirms sign-out. I use no cookies or visitor analytics. The Google sign-in button loads a script from Google, which is subject to Google’s privacy policy.",
      },
      {
        term: "Retention and deletion",
        text: "I keep your data for as long as your account exists. Deletion is manual. To delete your account and all your messages, send me an email.",
      },
    ],
  },

  auth: {
    panelLabel: "Chat",
    miniPanelLabel: "Chat",
    preview: {
      label: "CHAT",
      expired: "Your session expired. Sign in again to continue.",
      open: "Sign up / Sign in",
      serverDown: "Server starting up… Please wait a moment.",
      serverDownButton: "Server starting up…",
      serverOk: "Chat with me or my portfolio assistant.",
    },
    dialogLabel: "ACCOUNT",
    close: "Close sign-in and registration window",
    tabsLabel: "Sign in or create an account",
    login: {
      title: "Sign in to chat.",
      description: "Sign in to your account to start a conversation.",
      tab: "Sign in",
      submit: "Sign in",
      submitting: "Signing in…",
      wait: "Please wait while we verify your sign-in…",
    },
    signup: {
      title: "Create your account.",
      description: "Choose a username and password to get started.",
      tab: "Sign up",
      submit: "Create account",
      submitting: "Creating account…",
      wait: "Please wait while we create your account…",
    },
    fields: {
      username: "Username",
      usernamePlaceholder: "Your username",
      password: "Password",
      passwordPlaceholder: "Your password",
      email: "Email",
      optional: "(optional)",
      emailPlaceholder: "you@example.com",
    },
    fieldErrorPrefixes: {
      username: "Username: ",
      email: "Email: ",
      password: "Password: ",
    },
    sessionExpired: "Your session expired. Sign in again to continue.",
    missingFields: "Enter your username and password.",
    serverUnavailable: "The server may be starting up. Try again in a moment.",
    invalidLogin: "Incorrect username or password.",
    blockedLogin: "Sign-in is temporarily locked. Try again later.",
    usernameTaken: "This username is already in use.",
    invalidUsername: "Check your username and try again.",
    invalidPassword: "Choose a stronger password with at least 8 characters.",
    invalidEmail: "Enter a valid email address.",
    requestFailed: "We couldn’t complete your request. Please try again.",
    requestFailedShort: "We couldn’t complete your request.",
    invalidResponse: "The server returned an invalid response. Please try again.",
    loginNotConfirmed: "The server couldn’t confirm your sign-in. Please try again.",
    timeout: "The server took too long to respond. Please try again.",
    offline: "We couldn’t reach the server. Check your connection and try again.",
    accountCreatedLoginFailed: (reason: string) =>
      `Your account was created, but automatic sign-in failed. ${reason} Sign in to continue.`,
    maybeCreated: (reason: string) => `${reason} If your account was already created, try signing in.`,
    logoutNotConfirmed:
      "You’ve signed out of this browser, but the server hasn’t confirmed that your session ended. A copy of your access token may still work until the session expires.",
    google: {
      loading: "Loading Google Sign-In…",
      loadFailed: "We couldn’t load Google Sign-In.",
      retry: "Try again",
      divider: "or",
      wait: "Please wait while we verify your sign-in with Google…",
      missingCredential: "We couldn’t get your Google credential. Please try again.",
      rejected: "Google couldn’t confirm your sign-in. Please try again.",
      tooManyAttemptsIn: (seconds: number) => `Too many sign-in attempts. Try again in ${seconds} s.`,
      tooManyAttempts: "Too many sign-in attempts. Wait a moment and try again.",
      unavailable: "Google Sign-In is unavailable right now. Try again in a moment.",
      invalidCredential: "We couldn’t verify your Google credential. Please try again.",
      failed: "We couldn’t sign you in with Google. Please try again.",
      failedShort: "We couldn’t sign you in with Google.",
    },
  },

  chat: {
    label: "CHAT",
    operatorLabel: "SUPPORT",
    conversation: "Conversation",
    inbox: "Inbox",
    inboxTitle: "Inbox.",
    visitor: "visitor",
    recipients: {
      henrique: "Henrique",
      assistente: "Assistant",
    },
    recipientInSentence: (id: string, name: string) => (id === "assistente" ? `the ${name}` : name),
    visitorTitle: (recipient: string) => `Chat with ${recipient}.`,
    recipientTabsLabel: "Choose who to chat with",
    filterLabel: "Filter conversations",
    filterAll: "All",
    unread: (count: number) => `${count} unread`,
    link: {
      live: "Live",
      connecting: "Connecting",
      polling: "Updating",
    },
    today: "Today",
    yesterday: "Yesterday",
    restore: "Restore chat",
    minimize: "Minimize chat",
    expand: "Open chat in full screen",
    close: "Close chat window",
    logout: "SIGN OUT",
    loggingOut: "SIGNING OUT…",
    retry: "TRY AGAIN",
    threadLabel: (recipient: string) => `Conversation with ${recipient}`,
    backLabel: "Back to inbox",
    assistantNote:
      "Automatic replies are off. Your message is saved so Henrique can reply here.",
    loading: "Loading…",
    olderMessages: "Older messages",
    empty: "No messages yet.",
    emptyOperatorHint: "Waiting for the first message.",
    emptyVisitorHint: (recipient: string) => `Say hello to ${recipient}.`,
    jumpToLatest: "Latest messages",
    operatorHint: "Replying as Henrique",
    replyPlaceholder: "Write a reply",
    messagePlaceholder: (recipient: string) => `Message ${recipient}`,
    messageLabel: "Message",
    send: "Send message",
    sending: "Sending…",
    assistantReplying: "Assistant is typing…",
    notSent: "Message not sent.",
    retryMessage: "Try again",
    discard: "Discard",
    seen: "Seen",
    noConversations: "No conversations yet.",
    noConversationsHint: "Messages from visitors will appear here.",
    previewFromAssistant: "Assistant: ",
    previewFromMe: "You: ",
    moreConversations: "Show more conversations",
    unavailableTitle: "Chat unavailable.",
    crashed: "Chat encountered an unexpected error. You can still use the rest of the site.",
    errors: {
      sessionExpired: "Your session expired. Sign in again.",
      invalidMessage: "Enter a message between 1 and 4,000 characters long.",
      badRequest: "We couldn’t process your request.",
      forbidden: "You don’t have permission to do that.",
      notFound: "Conversation not found.",
      conflict: "A different version of this message was already sent.",
      tooManyRequestsIn: (seconds: number) => `Too many requests. Try again in ${seconds} s.`,
      tooManyRequests: "Too many requests. Wait a moment and try again.",
      unavailable: "Chat is temporarily unavailable. Please try again.",
      failed: "We couldn’t complete your request.",
      timeout: "The server took too long to respond.",
      offline: "Lost connection to the server.",
      invalidResponse: "The server returned an invalid response.",
      needsReload: "Please reload the conversation.",
    },
  },
};
