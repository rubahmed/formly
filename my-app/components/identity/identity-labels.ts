export type IdentityLabels = {
  open: string;
  title: string;
  subtitle: string;
  close: string;
  tabName: string;
  tabDate: string;
  // date
  dateLabel: string;
  datePlaceholder: string;
  calendarLabel: string;
  calendars: Record<
    "gregorian" | "islamic-umalqura" | "persian" | "ethiopic" | "buddhist",
    string
  >;
  orderLabel: string;
  orderAuto: string;
  orderDMY: string;
  orderMDY: string;
  writeThis: string;
  dateRuleNote: string;
  // name
  fullNameLabel: string;
  fullNamePlaceholder: string;
  traditionLabel: string;
  traditions: Record<"auto" | "arab" | "hispanic" | "east_asian" | "single" | "other", string>;
  passportSurname: string;
  passportGiven: string;
  passportHint: string;
  suggest: string;
  suggesting: string;
  family: string;
  given: string;
  middle: string;
  none: string;
  useThis: string;
  checkThese: string;
  otherNames: string;
  confirmedTitle: string;
  confirmedBody: string;
  remove: string;
  copy: string;
  copied: string;
  aiNote: string;
  error: string;
};

export const IDENTITY_LABELS: Record<string, IdentityLabels> = {
  en: {
    open: "Names & dates helper",
    title: "Your name and dates on U.S. forms",
    subtitle: "Suggestions only. The form wants your legal name (as on your birth certificate); your passport usually shows the right spelling. Nothing is filled in for you.",
    close: "Close",
    tabName: "Name",
    tabDate: "Date",
    dateLabel: "Date, the way you write it",
    datePlaceholder: "e.g. 15/03/1990",
    calendarLabel: "Calendar",
    calendars: {
      gregorian: "Gregorian (most passports)",
      "islamic-umalqura": "Hijri (Islamic)",
      persian: "Solar Hijri (Persian)",
      ethiopic: "Ethiopian",
      buddhist: "Thai Buddhist",
    },
    orderLabel: "Which comes first?",
    orderAuto: "Work it out",
    orderDMY: "Day first",
    orderMDY: "Month first",
    writeThis: "Write this on the form",
    dateRuleNote: "U.S. forms use month/day/year. This is a fixed rule, so no AI is used.",
    fullNameLabel: "Your full name, the way you write it",
    fullNamePlaceholder: "e.g. Omar Khalid Hassan Al-Masri",
    traditionLabel: "Naming tradition",
    traditions: {
      auto: "Not sure",
      arab: "Arab",
      hispanic: "Spanish / Latin American",
      east_asian: "East Asian (family name first)",
      single: "I have only one name",
      other: "Other",
    },
    passportSurname: "Surname line in your passport (optional)",
    passportGiven: "Given names line in your passport (optional)",
    passportHint: "If you add these, the first suggestion matches them. If your birth certificate is different, mention it under Other Names Used and check with a professional.",
    suggest: "Suggest how to split it",
    suggesting: "Thinking…",
    family: "Family name (last)",
    given: "Given name (first)",
    middle: "Middle name",
    none: "(leave blank)",
    useThis: "Use this spelling",
    checkThese: "Check before you choose",
    otherNames: "You may also need to list these under \"Other Names Used\"",
    confirmedTitle: "Your confirmed name",
    confirmedBody: "Use this exact spelling on every form. It is saved only on this device.",
    remove: "Remove",
    copy: "Copy",
    copied: "Copied",
    aiNote: "AI suggestion. Names can be split more than one way, so you choose.",
    error: "Couldn't get suggestions. Try again in a moment.",
  },
  es: {
    open: "Ayuda con nombres y fechas",
    title: "Su nombre y fechas en formularios de EE. UU.",
    subtitle: "Solo sugerencias. El formulario pide su nombre legal (como en su acta de nacimiento); su pasaporte suele mostrar la ortografía correcta. No se llena nada por usted.",
    close: "Cerrar",
    tabName: "Nombre",
    tabDate: "Fecha",
    dateLabel: "Fecha, como usted la escribe",
    datePlaceholder: "ej. 15/03/1990",
    calendarLabel: "Calendario",
    calendars: {
      gregorian: "Gregoriano (la mayoría de pasaportes)",
      "islamic-umalqura": "Hégira (islámico)",
      persian: "Hégira solar (persa)",
      ethiopic: "Etíope",
      buddhist: "Budista tailandés",
    },
    orderLabel: "¿Qué va primero?",
    orderAuto: "Detectar",
    orderDMY: "Primero el día",
    orderMDY: "Primero el mes",
    writeThis: "Escriba esto en el formulario",
    dateRuleNote: "Los formularios de EE. UU. usan mes/día/año. Es una regla fija; no se usa IA.",
    fullNameLabel: "Su nombre completo, como lo escribe",
    fullNamePlaceholder: "ej. María José García López",
    traditionLabel: "Tradición de nombres",
    traditions: {
      auto: "No estoy seguro",
      arab: "Árabe",
      hispanic: "Español / latinoamericano",
      east_asian: "Asia oriental (apellido primero)",
      single: "Tengo un solo nombre",
      other: "Otra",
    },
    passportSurname: "Línea de apellidos en su pasaporte (opcional)",
    passportGiven: "Línea de nombres en su pasaporte (opcional)",
    passportHint: "Si los agrega, la primera sugerencia coincidirá con ellos. Si su acta de nacimiento es distinta, indíquelo en Other Names Used y consulte a un profesional.",
    suggest: "Sugerir cómo dividirlo",
    suggesting: "Pensando…",
    family: "Apellido (Family name)",
    given: "Nombre (Given name)",
    middle: "Segundo nombre (Middle name)",
    none: "(dejar en blanco)",
    useThis: "Usar esta ortografía",
    checkThese: "Revise antes de elegir",
    otherNames: "Quizás también deba poner estos en \"Other Names Used\"",
    confirmedTitle: "Su nombre confirmado",
    confirmedBody: "Use exactamente esta ortografía en todos los formularios. Solo se guarda en este dispositivo.",
    remove: "Quitar",
    copy: "Copiar",
    copied: "Copiado",
    aiNote: "Sugerencia de IA. Un nombre puede dividirse de varias formas; usted elige.",
    error: "No se pudieron obtener sugerencias. Intente de nuevo.",
  },
  zh: {
    open: "姓名和日期助手",
    title: "您的姓名和日期在美国表格上怎么写",
    subtitle: "仅为建议。表格要求填写法定姓名（与出生证明一致）；护照通常显示正确的拼写。不会替您自动填写。",
    close: "关闭",
    tabName: "姓名",
    tabDate: "日期",
    dateLabel: "按您的习惯写的日期",
    datePlaceholder: "例如 15/03/1990",
    calendarLabel: "历法",
    calendars: {
      gregorian: "公历（大多数护照）",
      "islamic-umalqura": "伊斯兰历",
      persian: "波斯历",
      ethiopic: "埃塞俄比亚历",
      buddhist: "泰国佛历",
    },
    orderLabel: "哪个在前？",
    orderAuto: "自动判断",
    orderDMY: "日在前",
    orderMDY: "月在前",
    writeThis: "在表格上写这个",
    dateRuleNote: "美国表格使用 月/日/年。这是固定规则，不使用 AI。",
    fullNameLabel: "您的全名（按您的习惯写）",
    fullNamePlaceholder: "例如 王小明",
    traditionLabel: "命名习惯",
    traditions: {
      auto: "不确定",
      arab: "阿拉伯",
      hispanic: "西班牙 / 拉丁美洲",
      east_asian: "东亚（姓在前）",
      single: "我只有一个名字",
      other: "其他",
    },
    passportSurname: "护照上的姓（可选）",
    passportGiven: "护照上的名（可选）",
    passportHint: "填写后，第一个建议会与之一致。如果出生证明不同，请在 Other Names Used 中注明，并咨询专业人士。",
    suggest: "建议如何拆分",
    suggesting: "思考中…",
    family: "姓 (Family name)",
    given: "名 (Given name)",
    middle: "中间名 (Middle name)",
    none: "（留空）",
    useThis: "使用这个拼写",
    checkThese: "选择前请核对",
    otherNames: "您可能还需要在 \"Other Names Used\" 中列出这些",
    confirmedTitle: "您确认的姓名",
    confirmedBody: "每份表格都用完全相同的拼写。仅保存在此设备上。",
    remove: "删除",
    copy: "复制",
    copied: "已复制",
    aiNote: "AI 建议。姓名可能有多种拆分方式，由您决定。",
    error: "无法获取建议，请稍后再试。",
  },
  ar: {
    open: "مساعد الأسماء والتواريخ",
    title: "اسمك وتواريخك في النماذج الأمريكية",
    subtitle: "اقتراحات فقط. يطلب النموذج اسمك القانوني (كما في شهادة الميلاد)، وجواز السفر يُظهر عادةً الإملاء الصحيح. لا يُملأ أي شيء نيابةً عنك.",
    close: "إغلاق",
    tabName: "الاسم",
    tabDate: "التاريخ",
    dateLabel: "التاريخ كما تكتبه",
    datePlaceholder: "مثال: 15/03/1990",
    calendarLabel: "التقويم",
    calendars: {
      gregorian: "ميلادي (معظم الجوازات)",
      "islamic-umalqura": "هجري",
      persian: "هجري شمسي (فارسي)",
      ethiopic: "إثيوبي",
      buddhist: "بوذي تايلندي",
    },
    orderLabel: "ما الذي يأتي أولًا؟",
    orderAuto: "اكتشف تلقائيًا",
    orderDMY: "اليوم أولًا",
    orderMDY: "الشهر أولًا",
    writeThis: "اكتب هذا في النموذج",
    dateRuleNote: "النماذج الأمريكية تستخدم شهر/يوم/سنة. هذه قاعدة ثابتة، ولا يُستخدم الذكاء الاصطناعي.",
    fullNameLabel: "اسمك الكامل كما تكتبه",
    fullNamePlaceholder: "مثال: عمر خالد حسن المصري",
    traditionLabel: "نظام التسمية",
    traditions: {
      auto: "لست متأكدًا",
      arab: "عربي",
      hispanic: "إسباني / أمريكي لاتيني",
      east_asian: "شرق آسيوي (اسم العائلة أولًا)",
      single: "لدي اسم واحد فقط",
      other: "آخر",
    },
    passportSurname: "سطر اللقب في جوازك (اختياري)",
    passportGiven: "سطر الاسم الأول في جوازك (اختياري)",
    passportHint: "إذا أضفتهما، سيطابقهما الاقتراح الأول. إذا كانت شهادة ميلادك مختلفة فاذكر ذلك في Other Names Used واستشر مختصًا.",
    suggest: "اقترح طريقة التقسيم",
    suggesting: "جارٍ التفكير…",
    family: "اسم العائلة (Family name)",
    given: "الاسم الأول (Given name)",
    middle: "الاسم الأوسط (Middle name)",
    none: "(اتركه فارغًا)",
    useThis: "استخدم هذا الإملاء",
    checkThese: "تحقق قبل أن تختار",
    otherNames: "قد تحتاج أيضًا إلى كتابة هذه في \"Other Names Used\"",
    confirmedTitle: "اسمك المؤكد",
    confirmedBody: "استخدم هذا الإملاء نفسه في كل نموذج. يُحفظ على هذا الجهاز فقط.",
    remove: "إزالة",
    copy: "نسخ",
    copied: "تم النسخ",
    aiNote: "اقتراح من الذكاء الاصطناعي. يمكن تقسيم الاسم بأكثر من طريقة، والقرار لك.",
    error: "تعذّر الحصول على اقتراحات. حاول مرة أخرى بعد قليل.",
  },
  fr: {
    open: "Aide noms et dates",
    title: "Votre nom et vos dates sur les formulaires américains",
    subtitle: "Suggestions seulement. Le formulaire demande votre nom légal (comme sur l'acte de naissance) ; votre passeport montre en général la bonne orthographe. Rien n'est rempli à votre place.",
    close: "Fermer",
    tabName: "Nom",
    tabDate: "Date",
    dateLabel: "La date, comme vous l'écrivez",
    datePlaceholder: "ex. 15/03/1990",
    calendarLabel: "Calendrier",
    calendars: {
      gregorian: "Grégorien (la plupart des passeports)",
      "islamic-umalqura": "Hégirien (islamique)",
      persian: "Hégirien solaire (persan)",
      ethiopic: "Éthiopien",
      buddhist: "Bouddhiste thaïlandais",
    },
    orderLabel: "Qu'est-ce qui vient en premier ?",
    orderAuto: "Détecter",
    orderDMY: "Le jour d'abord",
    orderMDY: "Le mois d'abord",
    writeThis: "Écrivez ceci sur le formulaire",
    dateRuleNote: "Les formulaires américains utilisent mois/jour/année. C'est une règle fixe : aucune IA n'est utilisée.",
    fullNameLabel: "Votre nom complet, comme vous l'écrivez",
    fullNamePlaceholder: "ex. Fatou Aminata Diallo",
    traditionLabel: "Tradition de nommage",
    traditions: {
      auto: "Je ne sais pas",
      arab: "Arabe",
      hispanic: "Espagnol / latino-américain",
      east_asian: "Asie de l'Est (nom de famille d'abord)",
      single: "Je n'ai qu'un seul nom",
      other: "Autre",
    },
    passportSurname: "Ligne du nom dans votre passeport (facultatif)",
    passportGiven: "Ligne des prénoms dans votre passeport (facultatif)",
    passportHint: "Si vous les ajoutez, la première suggestion leur correspondra. Si votre acte de naissance diffère, indiquez-le dans Other Names Used et demandez à un professionnel.",
    suggest: "Proposer un découpage",
    suggesting: "Réflexion…",
    family: "Nom de famille (Family name)",
    given: "Prénom (Given name)",
    middle: "Deuxième prénom (Middle name)",
    none: "(laisser vide)",
    useThis: "Utiliser cette orthographe",
    checkThese: "À vérifier avant de choisir",
    otherNames: "Vous devrez peut-être aussi les indiquer dans \"Other Names Used\"",
    confirmedTitle: "Votre nom confirmé",
    confirmedBody: "Utilisez exactement cette orthographe sur chaque formulaire. Enregistré seulement sur cet appareil.",
    remove: "Supprimer",
    copy: "Copier",
    copied: "Copié",
    aiNote: "Suggestion de l'IA. Un nom peut se découper de plusieurs façons ; c'est vous qui choisissez.",
    error: "Impossible d'obtenir des suggestions. Réessayez dans un instant.",
  },
};
