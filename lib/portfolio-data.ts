// ============================================================================
// EDIT YOUR PORTFOLIO CONTENT HERE
// This file is the single source of truth. Update the values below to change
// what appears on the site — no need to touch the components.
// ============================================================================

export const profile = {
  name: 'Jehosue Biscarra',
  role: 'Web Developer',
  location: 'La Union, Philippines',
  email: 'jehosuebiscarra@gmail.com',
  avatarUrl: '/images/profile.png',
  phone: '+63 9923314755',
  resumeUrl: '/documents/Jeho-Update-Resume.pdf',
  // Fill in your social URLs below — leave empty to hide the icon
  githubUrl: 'https://github.com/Jehooooo',
  linkedinUrl: 'https://www.linkedin.com/in/jehosue-biscarra-447a2a25b',
  instagramUrl: 'https://www.instagram.com/capt.jehoooo/',
}

export interface SupportConfig {
  enabled: boolean
  buttonText: string
  heading: string
  message: string
  recipientName: string
  gcashNumber: string
  qrCodeUrl: string
}

export const supportConfig: SupportConfig = {
  enabled: true,
  buttonText: 'Buy Me a Coffee',
  heading: 'Buy Me a Coffee',
  message:
    'Enjoying my work? You can support me with a coffee through GCash. Every little bit is appreciated!',
  recipientName: 'JE****E B.',
  gcashNumber: '09923314755',
  qrCodeUrl: '/images/gcash-qr.png',
}

export type ProjectCategory =
  | 'Full-Stack Web'
  | 'IoT & Mobile'
  | 'AI Systems'
  | 'Frontend & UI'
  | 'Web Development'
  | 'Python'
  | 'Java'
  | 'Academic'
  | 'Other'

export type ProjectStatus = 'Completed' | 'In Progress' | 'Planned'

export type WorkflowStep = {
  step: string
  status: string
  desc?: string
}

export type FeatureDetail = {
  title: string
  details: string[]
}

export type ArchitectureDetail = {
  layer: string
  items: string[]
}

export type DatabaseTable = {
  tableName: string
  description: string
  columns: string[]
}

export type DetailedTech = {
  category: string
  tech: string
}

export type ProjectScreenshot = {
  src: string
  alt: string
  caption: string
  tag?: string
}

export type ProjectMetric = {
  label: string
  value: string
}

export type Project = {
  id?: string
  title: string
  subtitle?: string
  description: string
  overview?: string
  year?: string
  featured?: boolean
  // Optional image fallback (used when there is no video). Add files to /public.
  image?: string
  // Optional media. Provide ONE of: a local mp4 path, a YouTube URL, or a Vimeo URL.
  video?: string
  videoLabel?: string
  bottomVideo?: string
  youtube?: string
  vimeo?: string
  screenshots?: ProjectScreenshot[]
  metrics?: ProjectMetric[]
  workflowTitle?: string
  technologies: string[]
  detailedTech?: DetailedTech[]
  workflow?: WorkflowStep[]
  features?: Array<string | FeatureDetail>
  architecture?: ArchitectureDetail[]
  databaseSchema?: DatabaseTable[]
  security?: string[]
  role: string
  categories: ProjectCategory[]
  status: ProjectStatus
  projectUrl?: string
}

export const projects: Project[] = [
  {
    id: 'bayanihan-hub',
    title: 'Bayanihan Hub',
    subtitle:
      'Community Donation, Barter Exchange & Biometric Verification Platform for Local Barangays',
    description:
      'Full-stack mutual-aid platform enabling neighbors to donate surplus goods, propose fair item swaps, post urgent requests, verify identity with Philippine IDs & facial biometrics, and query a live MySQL-backed AI assistant.',
    overview:
      'Bringing the Filipino spirit of Bayanihan online, Bayanihan Hub connects local community members across barangays to share unused household items, fulfill urgent community requests, and execute safe item-for-item barter exchanges. Built on React 19, TypeScript, Tailwind CSS v4, Python FastAPI, and a 49-table normalized MySQL 8.4 schema, it integrates live geolocation mapping (Google Maps / Leaflet), real-time neighbor messaging, a 5-step Philippine government ID + facial biometric onboarding engine, and a Gemini-powered Community AI Assistant connected to live database metrics.',
    year: 'Nov 2026',
    featured: true,
    image: '/images/projects/bayanihan-home.webp',
    video: '/videos/bayanihan-hub-demo.mp4',
    videoLabel: 'Platform Walkthrough (0:21)',
    screenshots: [
      {
        src: '/images/projects/bayanihan-home.webp',
        alt: 'Bayanihan Hub hero landing page showing donation card and community impact metrics',
        caption: 'Community-first landing experience highlighting verified local donations, zero-waste sharing, and live platform trust metrics.',
        tag: 'Landing',
      },
      {
        src: '/images/projects/bayanihan-browse.webp',
        alt: 'Bayanihan Hub Browse Available Items screen with category, condition, and distance filters',
        caption: 'Multi-faceted discovery feed filtering active donations and requests by category, condition, distance radius, and recency.',
        tag: 'Item Discovery',
      },
      {
        src: '/images/projects/bayanihan-biometric.webp',
        alt: 'Bayanihan Hub 5-step account creation and Philippine ID biometric verification flow',
        caption: '5-step neighbor onboarding pipeline supporting 16 valid Philippine government IDs and facial biometric cross-verification.',
        tag: 'Biometric KYC',
      },
      {
        src: '/images/projects/bayanihan-ai.webp',
        alt: 'Bayanihan AI Assistant chat overlay querying live MySQL community data',
        caption: 'Built-in Bayanihan AI Community Assistant powered by Google Gemini and live MySQL database statistics.',
        tag: 'AI Assistant',
      },
    ],
    metrics: [
      { value: '49 Tables', label: '3NF MySQL 8.4 Schema' },
      { value: '16 PH IDs', label: 'Facial Biometric KYC' },
      { value: 'Live Maps', label: 'Google Maps & Leaflet' },
      { value: 'Gemini AI', label: 'Live MySQL Assistant' },
    ],
    workflowTitle: 'Verified Community Donation & Exchange Workflow',
    technologies: [
      'React 19',
      'TypeScript',
      'Vite',
      'Tailwind CSS v4',
      'Zustand',
      'TanStack Query',
      'Python (FastAPI)',
      'SQLAlchemy 2.0',
      'MySQL 8.4',
      'Google Maps API',
      'Google Gemini AI',
    ],
    detailedTech: [
      { category: 'Frontend', tech: 'React 19 + TypeScript + Vite 8' },
      { category: 'Styling & Charts', tech: 'Tailwind CSS v4, Lucide React, Recharts' },
      { category: 'State & Data', tech: 'Zustand, TanStack React Query, React Hook Form + Zod' },
      { category: 'Maps & Location', tech: 'Google Maps JS API, Leaflet & MapLibre GL' },
      { category: 'Backend API', tech: 'Python FastAPI + Uvicorn + Pydantic v2' },
      { category: 'Database & ORM', tech: 'MySQL 8.4 (49-table 3NF) + SQLAlchemy 2.0 / PyMySQL' },
      { category: 'Biometric Engine', tech: 'Custom Python Biometric Matcher (Pluggable AWS/GCP Vision)' },
      { category: 'AI & Security', tech: 'Google Gemini SDK, Bcrypt, SlowAPI Rate Limiting' },
    ],
    workflow: [
      { step: 'Biometric KYC Onboarding', status: 'Verified', desc: 'Neighbors register with barangay details, select from 16 valid Philippine IDs, and pass facial selfie cross-check.' },
      { step: 'Geo-Tagged Posting', status: 'Listed', desc: 'Users post donations, barter listings, or urgent requests with photos and interactive live map coordinates.' },
      { step: 'Direct Chat & Swap Offers', status: 'In Exchange', desc: 'Neighbors coordinate safe local pickups via direct messaging and structured item-to-item exchange proposals.' },
      { step: 'Trust Ratings & Moderation', status: 'Completed', desc: 'Completed handoffs build community trust scores under an Admin Dashboard overseeing reports and approvals.' },
    ],
    architecture: [
      {
        layer: 'React 19 Feature Modules',
        items: [
          'Feature-sliced SPA (landing, auth, items, requests, exchange, messaging, profile, admin)',
          'Zustand global stores paired with TanStack Query caching and Zod schema validation',
          'Interactive live-location picker using browser Geolocation + Google Maps / Leaflet',
        ],
      },
      {
        layer: 'FastAPI & Biometric Verification',
        items: [
          'High-performance async Python FastAPI backend with OpenAPI/Swagger docs',
          'Biometric verification engine comparing 16 Philippine ID documents against live selfies with liveness & expiry checks',
          'Pluggable provider architecture supporting Core Engine, AWS Rekognition, and Google Cloud Vision',
        ],
      },
      {
        layer: '3NF MySQL & Community AI',
        items: [
          'Normalized 49-table MySQL 8.4 schema backing listings, exchanges, messaging, reports, and verifications',
          'Bayanihan AI Assistant combining Google Gemini with live SQL statistics for neighborhood guidance',
          'Admin moderation suite managing user approvals, flagged content, and audit logs',
        ],
      },
    ],
    databaseSchema: [
      {
        tableName: 'users & verifications',
        description: 'Community accounts, masked Philippine ID metadata, biometric match status, and roles.',
        columns: ['id', 'full_name', 'email', 'password_hash', 'barangay', 'verified', 'id_type', 'role'],
      },
      {
        tableName: 'items',
        description: 'Geo-tagged donation and barter listings with condition, category, and photos.',
        columns: ['id', 'user_id', 'title', 'category', 'condition', 'listing_type', 'latitude', 'longitude', 'status'],
      },
      {
        tableName: 'requests & exchanges',
        description: 'Urgent community assistance requests and structured item-to-item swap offers.',
        columns: ['id', 'requester_id', 'item_id', 'offered_item_id', 'urgency', 'status', 'created_at'],
      },
      {
        tableName: 'conversations & messages',
        description: 'Direct neighbor-to-neighbor messaging threads with read receipts and actions.',
        columns: ['id', 'conversation_id', 'sender_id', 'receiver_id', 'content', 'is_read', 'created_at'],
      },
      {
        tableName: 'reports & notifications',
        description: 'Community safety flags, saved favorites, and real-time activity alerts.',
        columns: ['id', 'reporter_id', 'target_id', 'reason', 'status', 'notification_type', 'created_at'],
      },
    ],
    features: [
      {
        title: '1. Donations, Barter Exchanges & Urgent Requests',
        details: [
          'Unified catalog supporting free giveaways, structured item-for-item swap proposals, and community assistance calls.',
          'Category, item condition, distance radius, and recency filtering with saved favorites.',
        ],
      },
      {
        title: '2. 5-Step Philippine ID & Facial Biometric KYC',
        details: [
          'Validates 16 official Philippine government IDs with legal name token matching, expiration verification, and clarity checks.',
          'Cross-compares ID document portrait against live selfie with automatic sensitive ID number masking.',
        ],
      },
      {
        title: '3. Live Geolocation Mapping & Direct Messaging',
        details: [
          'Interactive map-click pin selection and browser geolocation for accurate barangay pickup radius.',
          'Built-in messaging threads, notifications, and trust ratings for safe local handoffs.',
        ],
      },
      {
        title: '4. Bayanihan AI Assistant & Admin Command Panel',
        details: [
          'Gemini-powered chatbot answering community questions using live MySQL platform statistics.',
          'Full Admin panel for neighbor approval workflows, content moderation, and safety reports.',
        ],
      },
    ],
    security: [
      'Bcrypt password hashing with zero-downtime re-hashing and anti-bot honeypot registration guard',
      'SlowAPI request rate limiting on authentication and sensitive verification endpoints',
      'Automatic masking of sensitive government ID numbers (mask_id_number) prior to storage/display',
      'Hardened HTTP response headers (nosniff, X-Frame-Options, HSTS) and strict Pydantic/Zod input validation',
    ],
    role: 'Lead Full-Stack Developer',
    categories: ['Full-Stack Web', 'AI Systems'],
    status: 'Completed',
  },
  {
    id: 'dmmmsu-disaster-system',
    title: 'DMMMSU Disaster/Emergency Reports Management System',
    subtitle:
      'Centralized Enterprise Incident Management Platform for Don Mariano Marcos Memorial State University – South La Union Campus (DMMMSU-SLUC)',
    description:
      'Digitizing campus emergency reporting, automating administrative response workflows, tracking live incident analytics, and dispatching real-time Email/Telegram alerts with standardized PDF exports.',
    overview:
      'The DMMMSU-SLUC Disaster/Emergency Incident Reports Management System replaces manual, paper-based incident logging across campus grounds with an automated full-stack workflow. When emergencies or safety hazards occur (severe weather damage, electrical issues, fire hazards, or facility accidents), staff log reports immediately while administrators triage severity, transition statuses from Pending to Solved, analyze weekly and monthly trends, and export standardized PDF audit documentation.',
    year: 'Apr 2026',
    image: '/images/dmmmsu-incident.png',
    video: '/videos/0809.mp4',
    videoLabel: 'Full System Demo (1:41)',
    bottomVideo: '/videos/0809.mp4',
    screenshots: [
      {
        src: '/images/dmmmsu-incident.png',
        alt: 'DMMMSU-SLUC role-based login portal for Admin and Staff',
        caption: 'Dual-role entry portal separating Administrator command workflows and Staff incident reporting.',
        tag: 'Auth Portal',
      },
      {
        src: '/images/projects/dmmmsu-dashboard.webp',
        alt: 'DMMMSU Admin Dashboard showing total incidents, status counters, and frequency charts',
        caption: 'Live Admin Command Dashboard with real-time incident tallies, weekly frequency graphs, and status breakdown charts.',
        tag: 'Analytics',
      },
      {
        src: '/images/projects/dmmmsu-incident-modal.webp',
        alt: 'DMMMSU Incident Details modal with status transition and Download PDF button',
        caption: 'Detailed case inspector supporting instant status transitions and one-click standardized PDF report export.',
        tag: 'Workflow & PDF',
      },
      {
        src: '/images/projects/dmmmsu-reports-table.webp',
        alt: 'All Incidents monitoring table with search, date, location, cause, and status badges',
        caption: 'Searchable campus-wide incident registry tracking report IDs, timestamps, locations, causes, and active resolution statuses.',
        tag: 'Incident Registry',
      },
      {
        src: '/images/projects/dmmmsu-settings.webp',
        alt: 'Staff account security and password management settings',
        caption: 'Role-scoped account security, notification preferences, and dark/light appearance controls.',
        tag: 'RBAC & Settings',
      },
    ],
    metrics: [
      { value: 'Admin & Staff', label: 'Role-Based Portals' },
      { value: 'Real-Time', label: 'Email + Telegram Alerts' },
      { value: '1-Click', label: 'ReportLab PDF Export' },
      { value: 'Aiven Cloud', label: 'Normalized MySQL DB' },
    ],
    workflowTitle: 'Structured Incident Reporting Workflow',
    technologies: [
      'React 18',
      'TypeScript',
      'Vite',
      'Tailwind CSS',
      'Python (Flask)',
      'SQLAlchemy',
      'MySQL (Aiven)',
      'JWT Auth',
      'ReportLab PDF',
    ],
    detailedTech: [
      { category: 'Framework', tech: 'React 18 + TypeScript' },
      { category: 'Build Tool', tech: 'Vite' },
      { category: 'Styling', tech: 'Tailwind CSS' },
      { category: 'Routing & State', tech: 'React Router DOM, React Context API' },
      { category: 'API Framework', tech: 'Python (Flask) with Flask-CORS' },
      { category: 'Database & ORM', tech: 'Aiven Cloud MySQL, SQLAlchemy / PyMySQL' },
      { category: 'Authentication', tech: 'JWT (Flask-JWT-Extended) + Werkzeug Hashing' },
      { category: 'Document Engine', tech: 'ReportLab PDF & python-docx' },
      { category: 'Notifications', tech: 'Gmail SMTP + Telegram Bot API Fallback' },
    ],
    workflow: [
      { step: 'Staff Files Incident', status: 'Pending', desc: 'Staff logs an incident report with hazard category, location, cause, and timestamp.' },
      { step: 'Admin Reviews & Assigns', status: 'In Progress', desc: 'Admin triages case severity and assigns campus response personnel.' },
      { step: 'Responder Resolves Case', status: 'Solved', desc: 'Designated responders mitigate the hazard and log resolution notes.' },
      { step: 'Automated Export & Alerts', status: 'PDF & Alerts', desc: 'System generates standardized PDF audit reports and dispatches Email/Telegram alerts.' },
    ],
    architecture: [
      {
        layer: 'Frontend Client',
        items: [
          'React 18 + TypeScript SPA built with Vite and Tailwind CSS',
          'Role-specific dashboards for Administrators and Campus Staff',
          'Interactive weekly frequency bar charts, monthly trend lines, and status donut analytics',
        ],
      },
      {
        layer: 'Flask REST API & Automation',
        items: [
          'Modular Python Flask API secured with JWT bearer tokens and CORS policies',
          'Automated ReportLab PDF report synthesis and DOCX document handling',
          'Dual-channel notification service: Gmail SMTP primary with Telegram Bot fallback',
        ],
      },
      {
        layer: 'Cloud Relational Data',
        items: [
          '3NF MySQL database hosted on Aiven Cloud (dmmmsu-incident-reports)',
          'Database-driven staff contact directory eliminating hardcoded alert recipients',
          'Audit timeline tracking every status change, assignee, and attachment',
        ],
      },
    ],
    databaseSchema: [
      {
        tableName: 'users',
        description: 'Role-scoped Administrator and Staff accounts.',
        columns: ['id', 'name', 'email', 'password_hash', 'role', 'created_at'],
      },
      {
        tableName: 'incidents',
        description: 'Core campus emergency & hazard reports.',
        columns: ['id', 'reporter_id', 'title', 'location', 'cause', 'status', 'assigned_to', 'created_at'],
      },
      {
        tableName: 'incident_updates',
        description: 'Timestamped audit trail of status transitions and notes.',
        columns: ['id', 'incident_id', 'user_id', 'status_change', 'note', 'timestamp'],
      },
      {
        tableName: 'documents',
        description: 'Uploaded evidence attachments and exported reports.',
        columns: ['id', 'incident_id', 'filename', 'file_type', 'file_path', 'uploaded_by'],
      },
      {
        tableName: 'staff_contacts',
        description: 'Normalized responder contact directory for dynamic alert routing.',
        columns: ['id', 'user_id', 'phone', 'email', 'department', 'position'],
      },
      {
        tableName: 'notifications',
        description: 'Email and Telegram dispatch delivery records.',
        columns: ['id', 'user_id', 'incident_id', 'sent_via', 'message', 'read'],
      },
    ],
    features: [
      {
        title: '1. Structured Incident Reporting Lifecycle',
        details: [
          'End-to-end state pipeline from Pending → In Progress → Solved with timestamped audit logs.',
          'Structured capture of location, hazard category, root cause, reporter, and evidence files.',
        ],
      },
      {
        title: '2. Live Analytics Command Dashboard',
        details: [
          'Real-time counters for Total, Pending Review, In Progress, and Resolved campus incidents.',
          'Weekly incident frequency bar charts, monthly trend tracking, and status breakdown charts.',
        ],
      },
      {
        title: '3. Automated Dual-Channel Alerts (Email & Telegram)',
        details: [
          'Instant Gmail SMTP notifications sent to database-managed staff contacts on new reports and updates.',
          'Automatic Telegram Bot dispatch fallback ensuring urgent alerts never fail silently.',
        ],
      },
      {
        title: '4. One-Click PDF & Safety Audit Reporting',
        details: [
          'Individual incident PDF dossier downloads generated server-side via ReportLab.',
          'Compiled campus safety audit reports and DOCX document storage.',
        ],
      },
      {
        title: '5. Role-Based Access Control (RBAC)',
        details: [
          'Dedicated portals separating Administrator management from Staff field reporting.',
          'Admin user lifecycle management to create, edit, and deactivate accounts.',
        ],
      },
    ],
    security: [
      'JWT authentication via Flask-JWT-Extended with role-based route protection',
      'Werkzeug salted password hashing for all admin and staff credentials',
      'Database-backed staff contact resolution with zero hardcoded personal credentials',
      'Strict CORS origin policies and parameterized SQLAlchemy queries preventing SQL injection',
    ],
    role: 'Lead Full-Stack Developer & Team Lead',
    categories: ['Full-Stack Web', 'Python'],
    status: 'Completed',
  },
  {
    id: 'smart-chicken-feeder',
    title: 'Smart Mobile-Based Solar-Powered Chicken Feeding System',
    subtitle:
      'Off-Grid Solar Embedded IoT Hardware Controller (ESP32 38-Pin) + Cross-Platform Flutter Mobile & PWA Application',
    description:
      'Automated solar-powered poultry feeding platform pairing an ESP32 controller, DS-S020A-C 30kg digital gate servo, DS3231 offline RTC scheduling, dual-mode Cloud/SoftAP connectivity, and a Liquid Glass Flutter app.',
    overview:
      'Engineered to eliminate inconsistent feeding schedules, feed wastage, and power-outage disruptions for rural poultry farms. The machine pairs an off-grid 12V solar-powered ESP32 38-Pin controller (driven by a ZENOVA 12V 12Ah 3S Lithium BMS pack and dual LM2596S buck rails at 7.4V for the DS-S020A-C 30kg digital servo gate and 5.0V for logic, plus a ZS-042 DS3231 RTC on GPIO 25/26) with a cross-platform Flutter Android/iOS/PWA app. It dispenses feed through calibrated 1s-5s timed gate durations (bench-tested 550g-2.3kg ranges), switches directly between Firebase Realtime Database and a zero-internet ESP32 SoftAP local REST network (192.168.4.1), and exports feeding logs to UTF-8 CSV for Chapter IV analysis.',
    year: 'Nov 2026',
    image: '/images/projects/feeder-cover.webp',
    video: '/videos/smart-chicken-feeder-demo.mp4',
    videoLabel: 'Live App Walkthrough (0:14)',
    screenshots: [
      {
        src: '/images/projects/feeder-cover.webp',
        alt: 'Smart Chicken Feeder Liquid Glass Dark Forest UI across Schedules, Live Dashboard, and Logs',
        caption: 'Liquid Glass Dark Forest mobile interface uniting live dispensing controls, automated routines, and feeding logs.',
        tag: 'App Suite',
      },
      {
        src: '/images/projects/feeder-dashboard-schedules.webp',
        alt: 'Smart Chicken Feeder live dashboard and configured daily feeding schedules',
        caption: 'Calibrated 1s–5s portion controls, daylight solar status, manual feed trigger, and DS3231-synced daily routines.',
        tag: 'Dashboard & Schedules',
      },
      {
        src: '/images/projects/feeder-analytics-settings.webp',
        alt: 'Chapter IV feeding logs and dual-mode hardware transport settings',
        caption: 'Chapter IV dispensing records with one-tap UTF-8 CSV export, plus Firebase Cloud / Direct SoftAP Wi-Fi provisioning.',
        tag: 'Logs & IoT Config',
      },
    ],
    metrics: [
      { value: '32 Tests', label: 'Automated QA Suite' },
      { value: 'Dual-Mode', label: 'Cloud + Off-Grid SoftAP' },
      { value: 'DS-S020A-C', label: '30kg Servo • 12V Solar' },
      { value: 'DS3231 RTC', label: 'Offline Auto-Schedules' },
    ],
    workflowTitle: 'Dual-Mode Timed Dispensing & Sync Pipeline',
    technologies: [
      'Flutter 3',
      'Dart',
      'ESP32 (C++)',
      'PlatformIO',
      'Firebase RTDB',
      'Firebase Auth',
      'SoftAP REST API',
      'DS-S020A-C 30kg Servo',
      'DS3231 RTC',
    ],
    detailedTech: [
      { category: 'Mobile & PWA', tech: 'Flutter 3.x (Dart) | Android & Web PWA' },
      { category: 'Embedded MCU', tech: 'ESP32 Dual-Core 38-Pin (C++ / PlatformIO / Arduino)' },
      { category: 'Cloud Sync', tech: 'Firebase Auth + Firebase RTDB (asia-southeast1)' },
      { category: 'Off-Grid Transport', tech: 'ESP32 SoftAP (SmartFeeder-AP @ 192.168.4.1:80)' },
      { category: 'Actuator & Gate', tech: 'DS-S020A-C 30kg Digital Servo (GPIO 18 • 7.4V • 30°→0°)' },
      { category: 'Timekeeping & Power', tech: 'ZS-042 DS3231 RTC (3.3V) + 12V Solar + 3S Li-Ion BMS + Dual LM2596S (7.4V / 5.0V)' },
      { category: 'Logs & Export', tech: 'Chapter IV Performance Metrics & UTF-8 CSV Export (Excel / Sheets / SPSS)' },
      { category: 'Quality Assurance', tech: '32 Automated Unit, Widget & Loopback Socket Tests' },
    ],
    workflow: [
      { step: 'App or RTC Trigger', status: 'Command', desc: 'Operator triggers a 1s–5s manual feed (Cloud or SoftAP) or onboard DS3231 RTC fires a scheduled alarm.' },
      { step: 'Pre-Actuation Lock', status: 'Safety Check', desc: 'ESP32 deletes /commands/dispense and locks the command ID in NVS flash before moving the servo.' },
      { step: 'Calibrated Gate Sweep', status: 'Active', desc: 'DS-S020A-C 30kg servo smoothly ramps 30° → 0° (5° steps) for the programmed duration, then seats closed at 30°.' },
      { step: 'Alerts & CSV Log Sync', status: 'Synced', desc: 'Local OS notification + 1s chicken cluck fires, FeedingLog syncs to Firebase/NVS, and CSV records update.' },
    ],
    architecture: [
      {
        layer: 'Solar Embedded Hardware',
        items: [
          '12V solar panel + PWM charge controller + ZENOVA 12V 12Ah 3S Lithium pack with built-in BMS',
          'Dual isolated LM2596S buck rails: Left 7.4V (DS-S020A-C 30kg servo) and Right 5.0V (ESP32) sharing common GND',
          'ZS-042 DS3231 I2C RTC (GPIO 25/26 @ 3.3V) keeping UTC+8 time offline for autonomous daily schedules',
        ],
      },
      {
        layer: 'Dual-Mode Hybrid Transport',
        items: [
          'Strategy-pattern HardwareAdapter switching directly between Firebase RTDB Cloud and Direct SoftAP HTTP',
          'Simultaneous WIFI_AP_STA mode broadcasting SmartFeeder-AP (192.168.4.1:80) with wireless 2.4 GHz Wi-Fi provisioning',
          'Pre-actuation queue deletion + NVS lastCmdId & lastSchSlot deduplication preventing duplicate feeds on reboot',
        ],
      },
      {
        layer: 'Flutter Liquid Glass Client',
        items: [
          'iOS 26 Dark Forest glassmorphic UI with Dashboard, Schedules, History & Logs, and Gate Diagnostics',
          'Bench-calibrated 1s–5s time-based portion ranges (550g–600g up to 1.6kg–2.3kg) + Offline Simulation Mode',
          'Local OS notifications (flutter_local_notifications) with 1s audio cluck alert and one-tap UTF-8 CSV export',
        ],
      },
    ],
    databaseSchema: [
      {
        tableName: '/telemetry',
        description: 'Live controller heartbeat, operating state, and DS3231 daylight solar status pushed every 10s.',
        columns: ['lastHeartbeat', 'status', 'isSolarCharging', 'lastFedTimestamp', 'lastFedGrams'],
      },
      {
        tableName: '/commands/*',
        description: 'Ephemeral dispense inbox, fast-path /stop abort, gate test actions, and controller /ack status.',
        columns: ['id', 'action', 'durationSeconds', 'targetGrams', 'servoAngle', 'status', 'timestamp'],
      },
      {
        tableName: '/schedules/{id}',
        description: 'Up to 16 daily autonomous routines mirrored across Flutter, Firebase, and ESP32 NVS flash.',
        columns: ['id', 'label', 'hour', 'minute', 'durationSeconds', 'targetGrams', 'isEnabled'],
      },
      {
        tableName: '/logs/{logId}',
        description: 'Indexed historical dispensing records exportable to UTF-8 CSV for Chapter IV evaluation.',
        columns: ['timestamp', 'triggerType', 'durationSeconds', 'targetGrams', 'actualGrams', 'isSuccess'],
      },
    ],
    features: [
      {
        title: '1. Calibrated High-Torque Timed Gate Dispensing',
        details: [
          'DS-S020A-C 30kg digital servo (GPIO 18, 7.4V rail) sweeps 30° closed → 0° open with smooth 5° step ramping to prevent power spikes.',
          'Maps 1s–5s gate durations to bench-tested weight ranges: 1s (550g–600g), 2s (1kg–1.1kg), 3s (1.1kg–1.3kg), 4s (1.6kg–1.9kg), and 5s (1.6kg–2.3kg).',
        ],
      },
      {
        title: '2. Dual-Mode Cloud & Zero-Internet SoftAP Control',
        details: [
          'Remote monitoring and feeding via Firebase Realtime Database (asia-southeast1) with auto strongest-RSSI 2.4 GHz Wi-Fi selection.',
          'Instant switch to Direct Wi-Fi SoftAP (SmartFeeder-AP @ 192.168.4.1) for off-grid feeding, gate testing, and wireless Wi-Fi provisioning.',
        ],
      },
      {
        title: '3. Autonomous Off-Grid DS3231 RTC Scheduling',
        details: [
          'Caches up to 16 daily feeding routines in ESP32 NVS Flash timed by a CR2032-backed DS3231 RTC in UTC+8.',
          'Executes schedules reliably on time even without Wi-Fi or utility grid power, with minute-slot deduplication.',
        ],
      },
      {
        title: '4. Real-Time Alerts, Gate Diagnostics & CSV Export',
        details: [
          'Built-in Controller & Gate Diagnostics screen for live 30° Close, 0° Open (10s safety auto-close), and 1s Pulse tests.',
          'Instant local OS notifications with 1s chicken cluck cue, Offline Simulation preview mode, and UTF-8 CSV export for Excel/SPSS.',
        ],
      },
    ],
    security: [
      'Authenticated Firebase RTDB security rules (auth != null) with strict command range validation and 45-minute token refresh',
      'Pre-actuation command deletion, 60s stale command rejection, and NVS ID deduplication preventing duplicate dispensing',
      'Dual isolated LM2596S buck rails (7.4V servo / 5.0V ESP32) with 30° boot gate seating, 10s bench test auto-close, and 30s hard timeout',
      'Fast-path mid-dispense /commands/stop polling every 800ms for immediate emergency gate closure',
    ],
    role: 'Lead Developer, Firmware Engineer & Mobile Architect',
    categories: ['IoT & Mobile', 'Academic'],
    status: 'Completed',
  },
  {
    id: 'itneg-english-nmt-thesis',
    title: 'Itneg-to-English Neural Machine Translation (Thesis)',
    subtitle:
      'Development of a Neural Machine Translation Model for Itneg-to-English Translation in a Low-Resource Language Setting',
    description:
      'Undergraduate CS thesis at DMMMSU-SLUC building a reproducible low-resource Neural Machine Translation pipeline for Itneg (Tinggian) to English using cross-lingual transfer learning (NLLB-200 via Ilocano), leak-free native-validated splits, and SacreBLEU/chrF++ evaluation.',
    overview:
      'Itneg is an indigenous Northern Luzon Philippine language with scarce digital corpora and virtually no support in mainstream translation tools or LLMs. This undergraduate Computer Science thesis designs an auditable, reproducible low-resource Neural Machine Translation (NMT) pipeline that fine-tunes facebook/nllb-200-distilled-600M via Ilocano cross-lingual transfer (ilo_Latn → eng_Latn) against zero-shot and comparative multilingual Seq2Seq baselines on a provenance-tagged, group-split, native-speaker-validated Itneg-English parallel corpus, evaluated with SacreBLEU (BLEU, chrF++, TER) and human Adequacy/Fluency scoring, plus a lightweight local defense translator demo.',
    year: 'Dec 2026 – Present',
    image: '/images/projects/itneg-nmt-thesis.webp',
    screenshots: [
      {
        src: '/images/projects/itneg-nmt-thesis.webp',
        alt: 'Itneg-to-English Neural Machine Translation Thesis architecture and research pipeline overview',
        caption: 'End-to-end low-resource NMT research architecture spanning corpus provenance, NLLB-200 cross-lingual transfer, SacreBLEU/chrF++ benchmarking, and local quantized inference.',
        tag: 'Research Architecture',
      },
    ],
    metrics: [
      { value: 'NLLB-200', label: 'ilo_Latn Cross-Lingual Transfer' },
      { value: 'BLEU · chrF++', label: 'SacreBLEU + TER + Human Eval' },
      { value: 'LoRA / PEFT', label: 'Colab GPU + Local Quantized Demo' },
      { value: 'Zero-Leakage', label: 'Native-Validated Gold Splits' },
    ],
    workflowTitle: 'Low-Resource NMT Research & Evaluation Pipeline',
    technologies: [
      'Python 3.13',
      'PyTorch',
      'Hugging Face Transformers',
      'NLLB-200',
      'PEFT (LoRA)',
      'SentencePiece',
      'SacreBLEU',
      'Datasets',
      'Gradio / FastAPI',
    ],
    detailedTech: [
      { category: 'Language & Runtime', tech: 'Python 3.13, PyTorch' },
      { category: 'NMT Backbone', tech: 'facebook/nllb-200-distilled-600M (ilo_Latn → eng_Latn)' },
      { category: 'Fine-Tuning & Tokenization', tech: 'Hugging Face Transformers, PEFT (LoRA), SentencePiece' },
      { category: 'Data Engineering', tech: 'Hugging Face Datasets, Pandas, Unicode NFC + Group Splits' },
      { category: 'Evaluation Metrics', tech: 'SacreBLEU (BLEU, chrF++, TER) + Human Adequacy & Fluency (1–5)' },
      { category: 'Compute & Inference', tech: 'Google Colab / Kaggle GPU Training + FP16/INT8 Local Inference' },
      { category: 'Defense Interface', tech: 'Gradio / FastAPI Lightweight Side-by-Side Translator Demo' },
    ],
    workflow: [
      { step: 'RRL & Corpus Curation', status: 'In Progress', desc: 'Synthesize 2022–2026 low-resource NMT literature and catalog provenance-tagged Itneg-English parallel texts.' },
      { step: 'Leak-Free Gold Splits', status: 'Planned', desc: 'Apply Unicode NFC normalization, deduplication, and group-aware train/val/test splitting validated by native Itneg speakers.' },
      { step: 'Comparative Fine-Tuning', status: 'Planned', desc: 'Train and compare Zero-Shot NLLB-200, fine-tuned NLLB-200 (ilo_Latn transfer), and a secondary multilingual Seq2Seq baseline.' },
      { step: 'Benchmarking & Live Demo', status: 'Planned', desc: 'Log SacreBLEU (BLEU, chrF++, TER) + human evaluation scores and serve live side-by-side translation for thesis defense.' },
    ],
    architecture: [
      {
        layer: 'Provenance-Tagged Corpus Pipeline',
        items: [
          'Ingests public parallel sources (dictionaries, parallel texts) and native-speaker elicitations into normalized JSONL',
          'Enforces Unicode NFC normalization, exact/near deduplication, and group/document-aware splitting',
          'Freezes native-speaker-verified gold val/test splits strictly isolated from training data',
        ],
      },
      {
        layer: 'Comparative Transfer Learning',
        items: [
          'Baseline 0: Zero-shot facebook/nllb-200-distilled-600M (ilo_Latn → eng_Latn) establishing the evaluation floor',
          'Primary Model: Fine-tuned NLLB-200 leveraging Northern Luzon Ilocano-Itneg cross-lingual transfer (LoRA/PEFT or full fine-tune)',
          'Comparative Baseline 2: Secondary multilingual Seq2Seq model evaluated on identical splits and decoding settings',
        ],
      },
      {
        layer: 'Evaluation & Local Defense Demo',
        items: [
          'Reproducible SacreBLEU harness capturing BLEU, chrF++ (morphological fidelity), TER, and exact SacreBLEU signatures',
          'Zero-DB versionable experiment tracking via runs/experiments.json and stratified human evaluation exports',
          'Lightweight Gradio / FastAPI translator running FP16/INT8 inference locally with baseline vs. fine-tuned comparison',
        ],
      },
    ],
    features: [
      {
        title: '1. Indigenous Language Preservation Focus',
        details: [
          'Targets Itneg (Tinggian), an underrepresented Northern Luzon Philippine language absent from mainstream MT engines.',
          'Documents dialect/variety scope, orthography conventions, and source provenance across every parallel sentence pair.',
        ],
      },
      {
        title: '2. Cross-Lingual Transfer via Closely Related Ilocano',
        details: [
          'Initializes NLLB-200 fine-tuning from ilo_Latn token embeddings to overcome extreme data scarcity and reduce overfitting.',
          'Benchmarks improvements systematically against zero-shot NLLB-200 and a comparative multilingual baseline.',
        ],
      },
      {
        title: '3. Rigorous Automatic & Native-Speaker Evaluation',
        details: [
          'Pairs word-level BLEU with character n-gram chrF++ and TER to fairly measure agglutinative Philippine morphology.',
          'Includes structured 1–5 Adequacy and Fluency human evaluation by native Itneg speakers.',
        ],
      },
      {
        title: '4. Reproducible Zero-DB Research & Defense Demo',
        details: [
          'Versionable JSONL corpus splits and runs/experiments.json audit trail with automated pytest anti-leakage checks.',
          'One-command local Gradio/FastAPI interface letting thesis panelists compare live translations and verified metrics.',
        ],
      },
    ],
    security: [
      'Strict zero train/val/test data leakage enforced via group-aware splitting and automated pytest checks',
      'Zero unverified synthetic or back-translated sentences permitted inside frozen gold validation/test splits',
      'Reproducible SacreBLEU signature logging and fixed random seeds across every comparative experiment run',
      'Ethical handling of community linguistic sources with explicit provenance tracking and zero private informant PII in Git',
    ],
    role: 'Lead Researcher & ML/NLP Developer',
    categories: ['AI Systems', 'Python', 'Academic'],
    status: 'In Progress',
  },
]

export const stats = [
  { value: '13', label: 'Team Members Led' },
  { value: '20+', label: 'Videos Delivered' },
  { value: '10+', label: 'Clients' },
  { value: '2+', label: 'Programming Leadership Roles' },
]

export const skillGroups = [
  {
    title: 'Web Development & Frameworks',
    skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Django', 'Flask'],
  },
  {
    title: 'Programming',
    skills: ['Python', 'Java'],
  },
  {
    title: 'Database & Tools',
    skills: ['MongoDB', 'MySQL', 'Git', 'GitHub', 'Vercel'],
  },
  {
    title: 'Creative Tools',
    skills: ['Adobe Premiere Pro', 'Photoshop'],
  },
]

export type TimelineCategory = 'Experience' | 'Education' | 'Milestone'

export type TimelineItem = {
  id: string
  title: string
  period: string
  organization: string
  category: TimelineCategory
  description?: string
  highlights?: string[]
}

export const timelineItems: TimelineItem[] = [
  {
    id: '2',
    title: 'BS Computer Science',
    period: '2024 - 2028 (expected)',
    organization: 'Don Mariano Marcos Memorial State University - South La Union Campus',
    category: 'Education', 
    highlights: [
      '1st Year: Led two programming teams.',
      '2nd Year: Collaborated directly with a client while leading academic software projects.',
      '3rd Year: Led three community and academic software projects while collaborating directly with a client.',
    ],
  },
  {
    id: '3',
    title: 'Freelance Video Editor',
    period: '2022 - 2023',
    organization: 'Self-employed',
    category: 'Experience',
    highlights: [
      'Produced 20+ short-form and promotional videos for 10+ clients.',
      'Handled editing, color grading, motion graphics, and sound design in Premiere Pro & After Effects.',
      'Delivered drafts in 48-72 hours, optimized for YouTube, Facebook, and Instagram engagement.',
    ],
  },
  {
    id: '6',
    title: 'Hello World!',
    period: '2022',
    organization: 'The Beginning',
    category: 'Milestone',
    description:
      'Wrote my first line of code using Python.',
  },
]

export const experience = [
  {
    title: 'Video Editor',
    company: 'Self Employed',
    period: 'Jul 2022 - Mar 2023',
    points: [
      'Produced 20+ short-form and promotional videos.',
      'Worked with 10+ clients.',
      'Managed projects from editing through final delivery.',
      'Worked with Adobe Premiere Pro and After Effects.',
      'Collaborated with clients and incorporated feedback.',
      'Delivered projects within 48-72 hours.',
    ],
  },
]

export const leadership = [
  {
    title: 'First Year - Project Leader',
    points: [
      'Acted as project leader for two groups.',
      "Handled approximately half of the section's programming projects.",
    ],
  },
  {
    title: 'Second Year - Team Lead',
    points: [
      'Collaborated with clients on software solutions.',
      'Led a team of 13 members.',
    ],
  },
]

export type CertificateCategory = 'AI' | 'Engineering' | 'Security'

export type CertificateIssuerKey =
  | 'neo4j'
  | 'mongodb'
  | 'anthropic'
  | 'mayerfeld'
  | 'freecodecamp'
  | 'cisco'

export type Certificate = {
  id: string
  title: string
  shortTitle?: string
  issuer: string
  issuerKey: CertificateIssuerKey
  category: CertificateCategory
  issuedDate?: string
  credentialId?: string
  verifyUrl?: string
  fileUrl: string
  fileType: 'pdf' | 'image'
  description?: string
}

export const certificateCategories: CertificateCategory[] = [
  'AI',
  'Engineering',
  'Security',
]

export const certifications: Certificate[] = [
  {
    id: 'neo4j-generative-ai',
    title: 'Neo4j & Generative AI Certification',
    issuer: 'Neo4j GraphAcademy',
    issuerKey: 'neo4j',
    category: 'AI',
    issuedDate: 'Dec 2026',
    credentialId: '3fde2fd8-d76a-4576-8187-78ab3f617735',
    verifyUrl: 'https://graphacademy.neo4j.com/c/3fde2fd8-d76a-4576-8187-78ab3f617735/',
    fileUrl: '/documents/Neo4j_Generative_AI_Certification.pdf',
    fileType: 'pdf',
    description:
      'Verified GraphAcademy certification covering knowledge graphs, vector indexes, GraphRAG workflows, and Generative AI integration with Neo4j.',
  },
  {
    id: 'mongodb-rag-apps',
    title: 'Building RAG Apps Using MongoDB',
    issuer: 'MongoDB',
    issuerKey: 'mongodb',
    category: 'AI',
    issuedDate: 'Dec 2026',
    verifyUrl: 'https://www.credly.com/badges/3e1703d7-9c9a-48c4-b3d1-874f8d046afd',
    fileUrl: '/documents/MongoDB_Building_RAG_Apps.pdf',
    fileType: 'pdf',
    description:
      'Verified MongoDB skill credential covering Retrieval-Augmented Generation (RAG) architecture, embeddings, Atlas Vector Search, and AI application pipelines.',
  },
  {
    id: 'ai-fluency-anthropic',
    title: 'AI Fluency: Framework & Foundations',
    issuer: 'Anthropic',
    issuerKey: 'anthropic',
    category: 'AI',
    fileUrl: '/documents/AI_Fluency_Framework_and_Foundations.pdf',
    fileType: 'pdf',
    description:
      'Verified certificate of completion covering AI fluency frameworks, foundational AI principles, and effective human-AI collaboration.',
  },
  {
    id: 'mayerfeld-frontend-practicum',
    title: 'Mayerfeld Practicum Program® - Frontend Development',
    shortTitle: 'Frontend Development Practicum',
    issuer: 'Mayerfeld Consulting',
    issuerKey: 'mayerfeld',
    category: 'Engineering',
    issuedDate: 'Nov 2026',
    credentialId: 'cf756f5a-7135-425c-82fb-29b65c9eafc5',
    fileUrl: '/documents/Mayerfeld_Practicum_Frontend_Development.pdf',
    fileType: 'pdf',
    description:
      'Verified practicum certification in Frontend Development recognizing practical engineering execution and modern web interface development.',
  },
  {
    id: 'responsive-web-design',
    title: 'Responsive Web Design V8',
    issuer: 'freeCodeCamp',
    issuerKey: 'freecodecamp',
    category: 'Engineering',
    issuedDate: 'Dec 2024',
    verifyUrl: 'https://freecodecamp.org/certification/jehosue-bayle-biscarra/responsive-web-design',
    fileUrl: '/images/v8certi.png',
    fileType: 'image',
    description:
      'Verified freeCodeCamp certification proving mastery of HTML5, CSS3, responsive layouts, Flexbox, and CSS Grid.',
  },
  {
    id: 'python-2',
    title: 'Python Essentials 2',
    issuer: 'Cisco Networking Academy',
    issuerKey: 'cisco',
    category: 'Engineering',
    issuedDate: 'Feb 2026',
    fileUrl: '/documents/Python_Essentials_2.pdf',
    fileType: 'pdf',
    description:
      'Advanced Python certification covering Object-Oriented Programming (OOP), modules, packages, and exception handling.',
  },
  {
    id: 'python-1',
    title: 'Python Essentials 1',
    issuer: 'Cisco Networking Academy',
    issuerKey: 'cisco',
    category: 'Engineering',
    issuedDate: 'Dec 2025',
    fileUrl: '/documents/Python_Essentials_1.pdf',
    fileType: 'pdf',
    description:
      'Verified certification covering foundational Python programming concepts, control flow, functions, and data structures.',
  },
  {
    id: 'cybersecurity',
    title: 'Introduction to Cybersecurity',
    issuer: 'Cisco Networking Academy',
    issuerKey: 'cisco',
    category: 'Security',
    issuedDate: 'Apr 2024',
    credentialId: '0cb6af73-c8ef-4642-b5d5-782b6628da09',
    fileUrl: '/documents/Introduction_to_Cybersecurity_certificate.pdf',
    fileType: 'pdf',
    description:
      'Verified certification in foundational cybersecurity principles, network security, and threat defense strategies.',
  },
]

export const softSkills = [
  'Leadership',
  'Curiosity',
  'Problem Solving',
  'Initiative',
  'Goal Focus',
]

export const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Projects', href: '#projects' },
  { label: 'Skills', href: '#skills' },
  { label: 'Contact', href: '#contact' },
]
