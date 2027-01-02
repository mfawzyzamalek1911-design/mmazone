import 'dotenv/config';
import { PrismaClient, ServiceCategory, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const services = [
  // Software Solutions (7)
  {
    slug: 'website-development',
    category: ServiceCategory.SOFTWARE,
    icon: 'Globe',
    titleEn: 'Website Development',
    titleAr: 'تطوير المواقع الإلكترونية',
    summaryEn: 'Fast, responsive, SEO-ready corporate and commercial websites engineered for clarity and conversion.',
    summaryAr: 'مواقع إلكترونية سريعة ومتجاوبة ومهيأة لمحركات البحث تعكس هوية شركتك وتحقق أفضل أداء.',
    descriptionEn:
      'We design and engineer custom corporate websites, landing pages, and bilingual digital platforms built on modern web standards. Every build emphasizes mobile-first responsiveness, clean semantic markup, accessibility, fast load times, and straightforward content management.',
    descriptionAr:
      'نصمم ونطور مواقع إلكترونية احترافية للشركات وصفحات هبوط ومنصات رقمية ثنائية اللغة وفق أحدث معايير الويب. نركز في كل مشروع على التجاوب الكامل مع الأجهزة المحمولة، وسرعة التحميل، وتحسين محركات البحث، وإمكانية الوصول، وسهولة إدارة المحتوى.',
    featuresEn: [
      'Responsive mobile-first architecture',
      'Bilingual Arabic (RTL) and English (LTR) support',
      'Technical SEO and structured metadata',
      'Performance optimization and clean code',
    ],
    featuresAr: [
      'تصميم متجاوب يبدأ من الأجهزة المحمولة',
      'دعم ثنائي اللغة للعربية (RTL) والإنجليزية (LTR)',
      'تهيئة تقنية لمحركات البحث وبيانات وصفية منظمة',
      'تحسين الأداء وسرعة التحميل بشيفرة برمجية نظيفة',
    ],
    deliverablesEn: ['Design system & wireframes', 'Production website', 'CMS integration', 'Deployment & handover'],
    deliverablesAr: ['نظام التصميم والنماذج الأولية', 'الموقع جاهز للإطلاق', 'ربط نظام إدارة المحتوى', 'النشر وتسليم المشروع'],
    featured: true,
    sortOrder: 1,
  },
  {
    slug: 'web-applications',
    category: ServiceCategory.SOFTWARE,
    icon: 'Layers',
    titleEn: 'Web Applications',
    titleAr: 'تطبيقات الويب',
    summaryEn: 'Interactive, scalable browser-based platforms tailored for complex workflows and multi-user operations.',
    summaryAr: 'منصات وتطبيقات ويب تفاعلية وقابلة للتوسع لإدارة العمليات المعقدة وتعدد المستخدمين.',
    descriptionEn:
      'From client portals and SaaS platforms to internal operational hubs, we build secure full-stack web applications using modern React architectures, resilient REST APIs, and relational PostgreSQL databases with role-based access control.',
    descriptionAr:
      'من بوابات العملاء ومنصات البرمجيات كخدمة (SaaS) إلى الأنظمة التشغيلية الداخلية، نبني تطبيقات ويب متكاملة وآمنة باستخدام أحدث تقنيات React وواجهات برمجة التطبيقات وقواعد بيانات PostgreSQL مع نظام صلاحيات دقيق.',
    featuresEn: [
      'Role-based authentication and authorization',
      'Modular API-first architecture',
      'Real-time validation and state management',
      'Audit-friendly data modeling',
    ],
    featuresAr: [
      'مصادقة وتفويض مبني على الصلاحيات والأدوار',
      'معمارية مرنة مبنية على واجهات برمجة التطبيقات',
      'تحقق فوري من البيانات وإدارة حالة دقيقة',
      'نمذجة بيانات موثوقة وسهلة المراجعة',
    ],
    deliverablesEn: ['Technical architecture spec', 'Frontend & backend app', 'API documentation', 'Security hardening'],
    deliverablesAr: ['وثيقة المعمارية التقنية', 'الواجهة الأمامية والخلفية', 'توثيق واجهات البرمجة', 'تعزيز الحماية والأمان'],
    featured: true,
    sortOrder: 2,
  },
  {
    slug: 'desktop-applications',
    category: ServiceCategory.SOFTWARE,
    icon: 'Monitor',
    titleEn: 'Desktop Applications',
    titleAr: 'تطبيقات سطح المكتب',
    summaryEn: 'Reliable offline-capable desktop software engineered for speed, local hardware integration, and daily business workflows.',
    summaryAr: 'برامج سطح مكتب موثوقة تعمل بكفاءة وسرعة عالية مع إمكانية العمل دون إنترنت وربط الأجهزة الطرفية.',
    descriptionEn:
      'When browser workflows are not enough, we build robust desktop software tailored to point-of-sale environments, inventory stations, accounting desks, and enterprise workstations—supporting local storage, fast printing, barcode/hardware integration, and optional cloud synchronization.',
    descriptionAr:
      'عندما تتطلب بيئة العمل أداءً محلياً مستقراً، نطور تطبيقات سطح مكتب مخصصة لنقاط البيع، والمخازن، ومكاتب المحاسبة، ومحطات العمل، مع دعم التخزين المحلي، والطباعة السريعة، وربط أجهزة المسح الضوئي، والمزامنة السحابية عند الحاجة.',
    featuresEn: [
      'Fast native-grade responsiveness',
      'Offline-first operation with sync options',
      'Printer and peripheral device integration',
      'Automated backup and recovery workflows',
    ],
    featuresAr: [
      'أداء سريع واستجابة فورية مستقرة',
      'عمل دون اتصال مع خيارات المزامنة السحابية',
      'ربط الطابعات والأجهزة الطرفية وأنظمة الباركود',
      'آليات نسخ احتياطي واستعادة تلقائية للبيانات',
    ],
    deliverablesEn: ['Executable installer package', 'Local database setup', 'User documentation', 'Update workflow'],
    deliverablesAr: ['ملف التثبيت الجاهز للتشغيل', 'إعداد قاعدة البيانات المحلية', 'دليل استخدام مبسط', 'آلية تحديث منظمة'],
    featured: false,
    sortOrder: 3,
  },
  {
    slug: 'custom-business-systems',
    category: ServiceCategory.SOFTWARE,
    icon: 'Workflow',
    titleEn: 'Custom Business Systems',
    titleAr: 'أنظمة الأعمال المخصصة',
    summaryEn: 'Bespoke ERP, CRM, inventory, and operations systems modeled directly around how your organization works.',
    summaryAr: 'أنظمة مخصصة لإدارة الموارد والعملاء والمخزون والعمليات مصممة تماماً لتلائم طبيعة عملك.',
    descriptionEn:
      'Off-the-shelf tools force companies to adapt their operations to rigid templates. MMA Zone builds custom business systems that unify sales, purchasing, invoicing, HR, approvals, and executive reporting into one cohesive, dependable platform.',
    descriptionAr:
      'تجبر البرامج الجاهزة الشركات أحياناً على تغيير طريقة عملها لتناسب قوالب جامدة. تبني MMA Zone أنظمة أعمال مخصصة توحد المبيعات والمشتريات والفوترة والموافقات والتقارير التنفيذية في منصة واحدة متماسكة.',
    featuresEn: [
      'Process mapping matched to your workflows',
      'Multi-branch and multi-role permissions',
      'Integrated financial and operational tracking',
      'Exportable reports in standard formats',
    ],
    featuresAr: [
      'تحليل وتصميم متوافق مع إجراءات شركتك',
      'دعم الفروع المتعددة وتعدد مستويات الصلاحيات',
      'تتبع متكامل للعمليات التشغيلية والمالية',
      'تصدير التقارير بصيغ قياسية جاهزة',
    ],
    deliverablesEn: ['Requirements & workflow blueprint', 'Custom system modules', 'Data migration plan', 'Team onboarding'],
    deliverablesAr: ['مخطط المتطلبات وتدفق العمل', 'وحدات النظام المخصصة', 'خطة ترحيل البيانات', 'تدريب وتأهيل فريق العمل'],
    featured: true,
    sortOrder: 4,
  },
  {
    slug: 'admin-dashboards',
    category: ServiceCategory.SOFTWARE,
    icon: 'LayoutDashboard',
    titleEn: 'Admin Dashboards',
    titleAr: 'لوحات التحكم الإدارية',
    summaryEn: 'Clear, role-protected control panels that bring operational records, analytics, and team actions into one workspace.',
    summaryAr: 'لوحات تحكم واضحة ومحمية بالصلاحيات تجمع السجلات التشغيلية والمؤشرات وإجراءات الفريق في مكان واحد.',
    descriptionEn:
      'We craft executive and operational admin dashboards engineered for fast decision-making. Manage users, catalogs, orders, content, approvals, and performance metrics with clean tables, filtering, structured forms, and secure access logs.',
    descriptionAr:
      'نصمم لوحات تحكم إدارية وتشغيلية تسهل اتخاذ القرار السريع. تمكّنك من إدارة المستخدمين والخدمات والطلبات والمحتوى والموافقات والمؤشرات عبر جداول منظمة، وفلاتر دقيقة، ونماذج إدخال واضحة، وصلاحيات وصول آمنة.',
    featuresEn: [
      'Structured CRUD interfaces and smart filtering',
      'Clear KPI views built on real database records',
      'Multi-role access and protected routes',
      'Clean responsive layouts for desktop and tablet',
    ],
    featuresAr: [
      'واجهات إدارة منظمة مع بحث وتصفية متقدمة',
      'عرض مؤشرات أداء حقيقية مرتبطة بقاعدة البيانات',
      'مسارات محمية وصلاحيات متعددة للمستخدمين',
      'تصميم متجاوب ومريح لأجهزة الحاسوب والأجهزة اللوحية',
    ],
    deliverablesEn: ['Dashboard UI components', 'Protected backend APIs', 'Reporting & export views', 'Role configuration'],
    deliverablesAr: ['مكونات واجهة لوحة التحكم', 'واجهات برمجة خلفية محمية', 'شاشات التقارير والتصدير', 'إعداد الأدوار والصلاحيات'],
    featured: false,
    sortOrder: 5,
  },
  {
    slug: 'database-solutions',
    category: ServiceCategory.SOFTWARE,
    icon: 'Database',
    titleEn: 'Database Solutions',
    titleAr: 'حلول قواعد البيانات',
    summaryEn: 'Well-structured relational schema design, optimization, migration, and backup strategies built on PostgreSQL and modern ORMs.',
    summaryAr: 'تصميم وتحسين وهجرة قواعد البيانات العلائقية واستراتيجيات النسخ الاحتياطي باستخدام PostgreSQL وأحدث الأدوات.',
    descriptionEn:
      'Dependable software starts with sound data architecture. We design normalized schemas, eliminate query bottlenecks, execute safe migrations from legacy spreadsheets or older engines, and establish disciplined backup and integrity practices.',
    descriptionAr:
      'يبدأ النظام الموثوق من بنية بيانات سليمة. نصمم قواعد بيانات منظمة، ونعالج بطء الاستعلامات، وننفذ عمليات ترحيل آمنة من الجداول القديمة أو الأنظمة السابقة، مع وضع سياسات نسخ احتياطي وحماية سلامة البيانات.',
    featuresEn: [
      'Normalized relational schema engineering',
      'Indexing and query performance tuning',
      'Structured migration from legacy sources',
      'Integrity constraints and backup guidance',
    ],
    featuresAr: [
      'تصميم معماري منظم لقواعد البيانات العلائقية',
      'تحسين الفهارس وسرعة تنفيذ الاستعلامات',
      'ترحيل منظم وآمن من الأنظمة والملفات القديمة',
      'ضوابط سلامة البيانات وإرشادات النسخ الاحتياطي',
    ],
    deliverablesEn: ['Entity-relationship schema', 'Migration scripts', 'Query optimization report', 'Backup policy'],
    deliverablesAr: ['مخطط العلاقات والبيانات', 'ملفات وسكربتات الترحيل', 'تقرير تحسين الأداء', 'سياسة النسخ الاحتياطي'],
    featured: false,
    sortOrder: 6,
  },
  {
    slug: 'ui-ux-design',
    category: ServiceCategory.SOFTWARE,
    icon: 'PenTool',
    titleEn: 'UI/UX Design',
    titleAr: 'تصميم واجهات وتجربة المستخدم',
    summaryEn: 'Cohesive digital product interfaces, bilingual typography systems, and interactive prototypes grounded in usability.',
    summaryAr: 'تصميم واجهات رقمية متكاملة وأنظمة خطوط ثنائية اللغة ونماذج تفاعلية مبنية على سهولة الاستخدام.',
    descriptionEn:
      'We translate complex business logic into clear, accessible digital experiences. Every interface is crafted with deliberate visual hierarchy, reusable design tokens, crisp bilingual RTL/LTR parity, and intuitive navigation flows ready for development.',
    descriptionAr:
      'نحوّل إجراءات العمل المعقدة إلى تجارب رقمية واضحة وسلسة. نصمم كل واجهة بتسلسل بصري مدروس، ومكونات تصميم قابلة لإعادة الاستخدام، وتوافق كامل بين العربية والإنجليزية، وتدفقات تنقل جاهزة للتنفيذ البرمجي.',
    featuresEn: [
      'Information architecture and user flows',
      'Reusable component systems and tokens',
      'Bilingual RTL and LTR layout parity',
      'Accessible contrast and interaction states',
    ],
    featuresAr: [
      'هيكلة المعلومات وتخطيط رحلة المستخدم',
      'مكتبة مكونات تصميم موحدة وقابلة لإعادة الاستخدام',
      'توازن وتناسق كامل بين تصميم RTL وLTR',
      'تباين لوني مريح وحالات تفاعل واضحة',
    ],
    deliverablesEn: ['Wireframes & user flows', 'High-fidelity UI screens', 'Design token guide', 'Developer handoff specs'],
    deliverablesAr: ['المخططات الأولية وتدفقات الاستخدام', 'تصاميم واجهات عالية الدقة', 'دليل نظام التصميم والألوان', 'مواصفات التسليم للمطورين'],
    featured: false,
    sortOrder: 7,
  },

  // Accounting Services (6)
  {
    slug: 'electronic-invoicing',
    category: ServiceCategory.ACCOUNTING,
    icon: 'FileCheck2',
    titleEn: 'Electronic Invoicing',
    titleAr: 'الفاتورة الإلكترونية',
    summaryEn: 'Setup, compliance guidance, integration, and ongoing operational support for electronic invoicing workflows.',
    summaryAr: 'إعداد وتفعيل وربط ودعم مستمر لمنظومة الفاتورة الإلكترونية وفق المتطلبات التنظيمية.',
    descriptionEn:
      'We help companies transition smoothly to compliant electronic invoicing by organizing item coding, verifying tax data fields, connecting invoicing workflows to software systems, and supporting day-to-day issuance and reconciliation.',
    descriptionAr:
      'نساعد الشركات على الانتقال السلس إلى الفاتورة الإلكترونية من خلال تنظيم تكويد الأصناف والخدمات، ومراجعة دقة البيانات الضريبية، وربط مسارات الفوترة بالأنظمة البرمجية، ودعم عمليات الإصدار والمطابقة اليومية.',
    featuresEn: [
      'Workflow readiness and data validation',
      'Item and service coding organization',
      'Software-assisted invoice structuring',
      'Ongoing issuance review and reconciliation',
    ],
    featuresAr: [
      'تهيئة سير العمل والتحقق من سلامة البيانات',
      'تنظيم وتصنيف أكواد السلع والخدمات',
      'تسهيل ربط وتنظيم الفواتير بالأنظمة البرمجية',
      'مراجعة دورية لعمليات الإصدار والمطابقة',
    ],
    deliverablesEn: ['Readiness checklist', 'Structured invoicing workflow', 'Reconciliation routines', 'Team guidance'],
    deliverablesAr: ['قائمة جاهزية الفوترة الإلكترونية', 'دورة إصدار فواتير منظمة', 'آليات المطابقة الدورية', 'إرشاد وتدريب الفريق'],
    featured: true,
    sortOrder: 8,
  },
  {
    slug: 'tax-services',
    category: ServiceCategory.ACCOUNTING,
    icon: 'Receipt',
    titleEn: 'Tax Services',
    titleAr: 'الخدمات الضريبية',
    summaryEn: 'Structured tax preparation, periodic filing organization, compliance reviews, and proactive record readiness.',
    summaryAr: 'إعداد ومراجعة الإقرارات الضريبية وتنظيم الملفات والالتزام بالمتطلبات الضريبية الدورية بدقة.',
    descriptionEn:
      'Stay organized and compliant year-round. Our tax services cover VAT and corporate tax preparation support, documentation audits, filing schedules, and clear reconciliation between accounting ledgers and submitted declarations.',
    descriptionAr:
      'حافظ على انتظام والتزام شركتك الضريبي طوال العام. تشمل خدماتنا الضريبية دعم إعداد إقرارات ضريبة القيمة المضافة وضرائب الشركات، ومراجعة المستندات، وتنظيم جداول التقديم، والمطابقة الدقيقة بين الدفاتر المحاسبية والإقرارات.',
    featuresEn: [
      'Periodic tax return preparation support',
      'Documentation and invoice compliance checks',
      'Tax ledger reconciliation against filings',
      'Organized compliance calendar tracking',
    ],
    featuresAr: [
      'دعم إعداد الإقرارات الضريبية الدورية',
      'مراجعة استيفاء المستندات والفواتير للمتطلبات',
      'مطابقة الحسابات الضريبية مع الإقرارات المقدمة',
      'تنظيم تقويم الالتزامات والمواعيد الضريبية',
    ],
    deliverablesEn: ['Filing-ready schedules', 'Compliance review summary', 'Reconciliation sheets', 'Document archive structure'],
    deliverablesAr: ['جداول جاهزة لتقديم الإقرارات', 'ملخص مراجعة الالتزام الضريبي', 'كشوف المطابقة والتحقق', 'هيكلة أرشيف المستندات'],
    featured: true,
    sortOrder: 9,
  },
  {
    slug: 'bookkeeping',
    category: ServiceCategory.ACCOUNTING,
    icon: 'BookOpen',
    titleEn: 'Bookkeeping',
    titleAr: 'إمساك الدفاتر المحاسبية',
    summaryEn: 'Accurate daily recording, ledger classification, bank reconciliations, and clean payable/receivable tracking.',
    summaryAr: 'تسجيل يومي دقيق للقيود وتصنيف الحسابات ومطابقات البنوك ومتابعة الموردين والعملاء.',
    descriptionEn:
      'Reliable financial decisions depend on accurate books. We maintain structured charts of accounts, classify income and expenses consistently, reconcile bank and cash accounts, and track receivables and payables with audit-ready organization.',
    descriptionAr:
      'تعتمد القرارات المالية السليمة على دفاتر دقيقة ومنظمة. نتولى إعداد دليل الحسابات وتبويب الإيرادات والمصروفات، وإجراء مطابقات البنوك والخزينة، ومتابعة الذمم المدينة والدائنة بأسلوب منظم وجاهز للمراجعة.',
    featuresEn: [
      'Structured chart of accounts setup',
      'Transaction posting and expense classification',
      'Bank, cash, and wallet reconciliations',
      'Receivables and payables tracking',
    ],
    featuresAr: [
      'إعداد وتنظيم دليل الحسابات المعتمد',
      'تسجيل العمليات اليومية وتبويب المصروفات',
      'مطابقة حسابات البنوك والخزينة بشكل دوري',
      'متابعة أرصدة العملاء والموردين بدقة',
    ],
    deliverablesEn: ['Updated general ledger', 'Reconciliation statements', 'Aging reports', 'Monthly closing package'],
    deliverablesAr: ['دفتر أستاذ عام محدث', 'كشوف المطابقة البنكية', 'تقارير أعمار الديون', 'ملف الإقفال الشهري'],
    featured: false,
    sortOrder: 10,
  },
  {
    slug: 'financial-reporting',
    category: ServiceCategory.ACCOUNTING,
    icon: 'BarChart3',
    titleEn: 'Financial Reporting',
    titleAr: 'التقارير المالية',
    summaryEn: 'Decision-ready income statements, balance sheets, cash flow summaries, and management performance reports.',
    summaryAr: 'إعداد قوائم الدخل والمركز المالي والتدفقات النقدية وتقارير الأداء الداعمة للإدارة.',
    descriptionEn:
      'We transform raw transaction records into clear executive reports. Receive structured profit-and-loss views, balance sheet breakdowns, cash flow visibility, and variance notes written so leadership can act with confidence.',
    descriptionAr:
      'نحوّل البيانات المحاسبية اليومية إلى تقارير إدارية واضحة ومفهومة. نوفر قوائم الأرباح والخسائر، والمركز المالي، وحركة التدفقات النقدية، وتحليل الفروقات لتتمكن الإدارة من اتخاذ قراراتها بثقة.',
    featuresEn: [
      'Income statement and balance sheet preparation',
      'Cash flow tracking and liquidity summaries',
      'Period-over-period variance explanations',
      'Executive-friendly reporting packs',
    ],
    featuresAr: [
      'إعداد قوائم الدخل والمركز المالي الدورية',
      'متابعة التدفقات النقدية وموقف السيولة',
      'تحليل الفروقات ومقارنات الفترات المالية',
      'تقارير ملخصة واضحة للإدارة العليا',
    ],
    deliverablesEn: ['Monthly/quarterly statements', 'Cash flow summary', 'Management notes', 'Structured report templates'],
    deliverablesAr: ['قوائم مالية شهرية وربع سنوية', 'ملخص التدفقات النقدية', 'ملاحظات تحليلية للإدارة', 'قوالب تقارير منظمة'],
    featured: true,
    sortOrder: 11,
  },
  {
    slug: 'accounting-services',
    category: ServiceCategory.ACCOUNTING,
    icon: 'Calculator',
    titleEn: 'Accounting Services',
    titleAr: 'الخدمات المحاسبية الشاملة',
    summaryEn: 'End-to-end accounting cycle management, internal review procedures, and audit-ready financial documentation.',
    summaryAr: 'إدارة متكاملة للدورة المحاسبية وإجراءات المراجعة الداخلية وتنظيم المستندات المالية.',
    descriptionEn:
      'For growing companies that need dependable accounting operations without overhead, we provide complete cycle management—from designing internal controls and closing periods to organizing year-end files for external auditors.',
    descriptionAr:
      'للشركات النامية التي تحتاج إلى إدارة محاسبية موثوقة ومنظمة، نقدم إدارة شاملة للدورة المحاسبية بدءاً من وضع ضوابط الرقابة الداخلية وإقفال الفترات، وصولاً إلى تجهيز ملفات نهاية العام للمراجع الخارجي.',
    featuresEn: [
      'Complete accounting cycle execution',
      'Month-end and year-end closing support',
      'Internal control documentation',
      'External audit preparation support',
    ],
    featuresAr: [
      'تنفيذ وإدارة الدورة المحاسبية الكاملة',
      'دعم إقفال الفترات الشهرية والسنوية',
      'توثيق إجراءات وضوابط الرقابة الداخلية',
      'تجهيز الملفات والمستندات للمراجعة الخارجية',
    ],
    deliverablesEn: ['Chart & policy handbook', 'Closing trial balances', 'Audit preparation files', 'Periodic review log'],
    deliverablesAr: ['دليل السياسات والحسابات', 'موازين المراجعة المقفلة', 'ملفات جاهزية المراجعة', 'سجل المراجعات الدورية'],
    featured: false,
    sortOrder: 12,
  },
  {
    slug: 'business-financial-support',
    category: ServiceCategory.ACCOUNTING,
    icon: 'TrendingUp',
    titleEn: 'Business Financial Support',
    titleAr: 'الدعم المالي للأعمال',
    summaryEn: 'Practical budgeting, cost tracking, pricing reviews, and technology-aligned financial workflow support.',
    summaryAr: 'إعداد الموازنات التقديرية ومتابعة التكاليف ومراجعة التسعير ومواءمة الإجراءات المالية مع الأنظمة.',
    descriptionEn:
      'Because MMA Zone combines software engineering and financial expertise, we help businesses build disciplined financial workflows—supporting budgeting, cost structure clarity, operational KPIs, and smooth alignment between accounting teams and digital systems.',
    descriptionAr:
      'لأن MMA Zone تجمع بين الخبرة البرمجية والمحاسبية، نساعد الشركات على بناء بيئة مالية منضبطة تدعم إعداد الموازنات، وضبط هيكل التكاليف، وتحديد مؤشرات الأداء التشغيلية، وتحقيق التكامل السلس بين الفريق المالي والأنظمة الرقمية.',
    featuresEn: [
      'Operational budgeting and cost review',
      'Profitability and margin analysis',
      'Financial workflow digitization guidance',
      'Ongoing advisory support for management',
    ],
    featuresAr: [
      'إعداد الموازنات التشغيلية ومراجعة التكاليف',
      'تحليل الربحية وهوامش الأداء المالي',
      'توجيه رقمنة الإجراءات والدورة المالية',
      'دعم واستشارات دورية لدعم قرارات الإدارة',
    ],
    deliverablesEn: ['Budget framework', 'Cost & margin review sheet', 'Workflow recommendations', 'Management review brief'],
    deliverablesAr: ['إطار الموازنة التقديرية', 'تحليل التكاليف والهوامش', 'توصيات تطوير الدورة المالية', 'موجز مراجعة للإدارة'],
    featured: false,
    sortOrder: 13,
  },
];

const contentBlocks = [
  {
    key: 'hero.badge',
    section: 'hero',
    label: 'Hero Eyebrow Label',
    valueEn: 'Software Engineering & Professional Accounting',
    valueAr: 'تطوير البرمجيات والمحاسبة الاحترافية',
  },
  {
    key: 'hero.title',
    section: 'hero',
    label: 'Hero Main Headline',
    valueEn: 'Technology & Financial Precision Built for Modern Business',
    valueAr: 'تقنية متقدمة ودقة مالية مصممة للأعمال الحديثة',
  },
  {
    key: 'hero.subtitle',
    section: 'hero',
    label: 'Hero Description',
    valueEn:
      'MMA Zone partners with ambitious organizations to build reliable software systems, structured dashboards, and disciplined accounting workflows under one roof.',
    valueAr:
      'تتعاون MMA Zone مع الشركات الطموحة لبناء أنظمة برمجية موثوقة ولوحات تحكم منظمة ودورة محاسبية دقيقة تحت سقف واحد.',
  },
  {
    key: 'about.mission',
    section: 'about',
    label: 'Company Mission',
    valueEn:
      'To empower businesses with dependable digital systems and clear financial governance—eliminating the gap between operational technology and accounting accuracy.',
    valueAr:
      'تمكين الشركات بأنظمة رقمية موثوقة وحوكمة مالية واضحة، لسد الفجوة بين التقنية التشغيلية والدقة المحاسبية.',
  },
  {
    key: 'about.vision',
    section: 'about',
    label: 'Company Vision',
    valueEn:
      'To be a trusted long-term partner for organizations across the region seeking cohesive software engineering and structured business financial services.',
    valueAr:
      'أن نكون الشريك الموثوق طويل الأمد للمؤسسات الباحثة عن تكامل حقيقي بين هندسة البرمجيات والخدمات المالية الاحترافية.',
  },
  {
    key: 'about.story',
    section: 'about',
    label: 'About Overview',
    valueEn:
      'MMA Zone brings together software engineering and professional accounting because modern companies rarely need one without the other. From custom web platforms and business systems to electronic invoicing, tax readiness, and financial reporting, we deliver practical foundations that help teams work clearly and grow sustainably.',
    valueAr:
      'تجمع MMA Zone بين هندسة البرمجيات والمحاسبة الاحترافية لأن الشركات الحديثة تحتاج إليهما معاً. بدءاً من منصات الويب وأنظمة الأعمال المخصصة وحتى الفاتورة الإلكترونية والجاهزية الضريبية والتقارير المالية، نبني أسساً عملية تساعد الفرق على العمل بوضوح ونمو مستدام.',
  },
  {
    key: 'cta.title',
    section: 'cta',
    label: 'Contact CTA Headline',
    valueEn: 'Ready to build the right system or strengthen your financial workflows?',
    valueAr: 'هل أنت مستعد لبناء النظام المناسب أو تطوير أعمالك المالية؟',
  },
  {
    key: 'cta.subtitle',
    section: 'cta',
    label: 'Contact CTA Description',
    valueEn:
      'Share your requirements with the MMA Zone team. We will review your goals and respond with a clear, structured next step.',
    valueAr:
      'شارك متطلباتك مع فريق MMA Zone، وسنقوم بمراجعة أهدافك والتواصل معك بخطوة عملية واضحة ومنظمة.',
  },
];

async function main() {
  console.log('Seeding MMA Zone database...');

  // 1. Seed initial admin user (only if not already present)
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@mmazone.local').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMe!2026';
  const adminName = process.env.ADMIN_NAME || 'MMA Zone Administrator';

  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await prisma.user.create({
      data: {
        name: adminName,
        email: adminEmail,
        passwordHash,
        role: UserRole.ADMIN,
      },
    });
    console.log(`Created initial admin account: ${adminEmail}`);
  } else {
    console.log(`Admin account already exists: ${adminEmail}`);
  }

  // 2. Upsert the 13 core services (7 Software + 6 Accounting)
  for (const service of services) {
    await prisma.service.upsert({
      where: { slug: service.slug },
      update: {},
      create: service,
    });
  }
  console.log(`Seeded ${services.length} services.`);

  // 3. Ensure default SiteSetting row exists (no fake contact info or fake stats)
  const contactFields = {
    email: 'mfawzyzamalek1911@gmail.com',
    phone: '+201004995155',
    whatsapp: '+201004995155',
    addressEn: 'Capital Mall, behind the Court, Fifth Settlement, New Cairo, Cairo, Egypt',
    addressAr: 'كابيتال مول، خلف المحكمة، التجمع الخامس، القاهرة الجديدة، القاهرة',
  };

  await prisma.siteSetting.upsert({
    where: { id: 'default' },
    update: contactFields,
    create: {
      id: 'default',
      ...contactFields,
      companyName: 'MMA Zone',
      taglineEn: 'Technology & Business Solutions',
      taglineAr: 'حلول التكنولوجيا والأعمال',
      seoTitleEn: 'MMA Zone — Technology & Business Solutions',
      seoTitleAr: 'MMA Zone — حلول التكنولوجيا والأعمال',
      seoDescriptionEn:
        'MMA Zone provides custom software development, web and desktop applications, admin dashboards, electronic invoicing, tax services, bookkeeping, and financial reporting.',
      seoDescriptionAr:
        'تقدم MMA Zone تطوير البرمجيات، وتطبيقات الويب وسطح المكتب، ولوحات التحكم، والفاتورة الإلكترونية، والخدمات الضريبية، وإمساك الدفاتر، والتقارير المالية.',
    },
  });
  console.log('Ensured default site settings.');

  // 4. Seed editable bilingual content blocks
  for (const block of contentBlocks) {
    await prisma.contentBlock.upsert({
      where: { key: block.key },
      update: {},
      create: block,
    });
  }
  console.log(`Seeded ${contentBlocks.length} bilingual content blocks.`);


  // Team members: names and roles supplied by the owner. No photos, bios, titles,
  // experience claims or links — he provided only these.
  const teamMembers = [
    { nameEn: 'Mohamed Fawzy', nameAr: 'محمد فوزي', roleEn: 'Accountant & Finance Manager', roleAr: 'محاسب ومدير مالي', department: 'ACCOUNTING', sortOrder: 1 },
    { nameEn: 'Abdelfattah Hamed', nameAr: 'عبدالفتاح حامد', roleEn: 'Accountant', roleAr: 'محاسب', department: 'ACCOUNTING', sortOrder: 2 },
    { nameEn: 'Mahmoud Eissa', nameAr: 'محمود عيسي', roleEn: 'Software Engineer', roleAr: 'مهندس سوفت وير', department: 'SOFTWARE', sortOrder: 3 },
  ];

  for (const member of teamMembers) {
    const existing = await prisma.teamMember.findFirst({ where: { nameEn: member.nameEn } });
    if (existing) {
      await prisma.teamMember.update({ where: { id: existing.id }, data: member });
    } else {
      await prisma.teamMember.create({ data: member });
    }
  }
  console.log(`Seeded ${teamMembers.length} team members (names and roles only).`);

  // Intentionally DO NOT seed fabricated projects or fake client testimonials.
  // Real records are added exclusively through the protected Admin Dashboard.
  console.log('Seed completed cleanly (zero fabricated projects, testimonials, or team members).');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
