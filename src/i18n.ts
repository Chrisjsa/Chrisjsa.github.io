// UI strings and path helpers for the two languages of the site.
export const LANGS = ['en', 'es'] as const;
export type Lang = (typeof LANGS)[number];

// Planned, not built: flip to true when the live API demo exists (docs/LIVE_DEMO_PLAN.md).
export const SHOW_LIVE_DEMO = false;

export const LINKS = {
  github: 'https://github.com/Chrisjsa',
  linkedin: 'https://linkedin.com/in/chrisjsa',
};

export function homePath(lang: Lang): string {
  return lang === 'en' ? '/' : '/es/';
}

export function experiencePath(lang: Lang): string {
  return lang === 'en' ? '/experience/' : '/es/experience/';
}

export function cvPdf(lang: Lang): string {
  return lang === 'en' ? '/Christian-Suarez-CV.pdf' : '/Christian-Suarez-CV-ES.pdf';
}

export function casePath(lang: Lang, slug: string): string {
  return lang === 'en' ? `/cases/${slug}/` : `/es/cases/${slug}/`;
}

/** Splits a collection id like "es/valet-api" into its language and slug. */
export function splitId(id: string): { lang: Lang; slug: string } {
  const [lang, ...rest] = id.split('/');
  return { lang: lang as Lang, slug: rest.join('/') };
}

export const ui = {
  en: {
    siteTitle: 'Chris Suárez · Senior Backend Developer',
    siteDescription:
      'Senior backend developer: Python, Django/DRF, MongoDB, MySQL, Celery, Docker and Linux. Case studies of production backends.',
    role: 'Senior Backend Developer',
    pitch:
      'I design and ship backends end to end: data model, authentication, multi-tenancy, money, tests, CI and deployment on Linux. My best work lives in private repositories, so this site shows how I think: the problem, the architecture, the decisions and what each one cost.',
    navCases: 'Case studies',
    navExperience: 'Experience',
    expTitle: 'Experience · Chris Suárez',
    expIntro: 'Stable roles, most recent first. The case studies show the systems in depth.',
    navHow: 'How I work',
    navStack: 'Stack',
    navContact: 'Contact',
    switchLabel: 'Español',
    howTitle: 'How I work',
    how: [
      ['Decisions before code', 'Each decision is written down with its trade-offs and a change log, so it can be audited months later.'],
      ['Rules enforced by tests', 'Style, the single clock, settings, docstrings and the dependency lock fail the CI when broken.'],
      ['Real verification', 'Tested against real databases and services, not only mocks. Every report says what was not verified.'],
      ['Simple over clever', 'Plain functions, few layers, code that is easy to read and to hand over.'],
      ['AI agents under rules', 'I use Claude Code as a delivery engine: I set the architecture and the rules (rule file per repo, skills, guardrails enforced by tests) and I review every change.'],
    ],
    casesTitle: 'Case studies',
    casesIntro: 'Three private systems, described without publishing their code.',
    readCase: 'Read the case study',
    stackTitle: 'Stack',
    stack: [
      ['Languages', 'Python · Bash · JavaScript · SQL'],
      ['Backend', 'Django 5 · Django REST Framework · Celery · Flask · pytest'],
      ['Data', 'MongoDB (aggregation pipelines, mongoengine, pymongo) · MySQL / MariaDB · SQLite'],
      ['Operations', 'Docker (multi-arch) · gunicorn · nginx · Apache · GitHub Actions · Linux servers · RabbitMQ'],
      ['Tooling', 'uv · ruff · mypy · Git · Postman · Claude Code'],
    ],
    demoTitle: 'Live API demo',
    demoText: 'A small public API written from scratch, so you can call it yourself. Coming soon.',
    contactTitle: 'Contact',
    contactText: 'Open to senior backend roles and contract work. A code walkthrough of any case study is available on request.',
    footer: 'Built with Astro, served by GitHub Pages.',
    back: '← All case studies',
    problem: 'The problem',
    architecture: 'Architecture',
    decisions: 'Key decisions',
    decisionLabel: 'Decision',
    tradeoffLabel: 'Trade-off',
    stackLabel: 'Stack',
    results: 'Results',
    notVerified: 'Not verified yet',
    roleLabel: 'Role',
    statusLabel: 'Status',
    privateNote: 'The code is private. I can walk you through it in a call.',
  },
  es: {
    siteTitle: 'Chris Suárez · Desarrollador Backend Senior',
    siteDescription:
      'Desarrollador backend senior: Python, Django/DRF, MongoDB, MySQL, Celery, Docker y Linux. Casos de estudio de backends en producción.',
    role: 'Desarrollador Backend Senior',
    pitch:
      'Diseño y entrego backends de principio a fin: modelo de datos, autenticación, multi-tenancy, dinero, tests, CI y despliegue en Linux. Mi mejor trabajo está en repositorios privados, así que este sitio muestra cómo pienso: el problema, la arquitectura, las decisiones y lo que costó cada una.',
    navCases: 'Casos',
    navExperience: 'Experiencia',
    expTitle: 'Experiencia · Chris Suárez',
    expIntro: 'Puestos estables, del más reciente al más antiguo. Los casos de estudio muestran los sistemas en profundidad.',
    navHow: 'Cómo trabajo',
    navStack: 'Stack',
    navContact: 'Contacto',
    switchLabel: 'English',
    howTitle: 'Cómo trabajo',
    how: [
      ['Decisiones antes del código', 'Cada decisión queda escrita con sus pros y contras y un registro de cambios, para auditarla meses después.'],
      ['Reglas que hacen cumplir los tests', 'El estilo, el reloj único, la configuración, los docstrings y el lock de dependencias rompen la CI si no se cumplen.'],
      ['Verificación real', 'Pruebo contra bases de datos y servicios reales, no solo mocks. Cada informe dice qué no se verificó.'],
      ['Simple antes que ingenioso', 'Funciones simples, pocas capas, código fácil de leer y de entregar a otra persona.'],
      ['Agentes de IA con reglas', 'Uso Claude Code como motor de entrega: yo fijo la arquitectura y las reglas (archivo de reglas por repo, skills, límites que vigilan los tests) y reviso cada cambio.'],
    ],
    casesTitle: 'Casos de estudio',
    casesIntro: 'Tres sistemas privados, descritos sin publicar su código.',
    readCase: 'Leer el caso',
    stackTitle: 'Stack',
    stack: [
      ['Lenguajes', 'Python · Bash · JavaScript · SQL'],
      ['Backend', 'Django 5 · Django REST Framework · Celery · Flask · pytest'],
      ['Datos', 'MongoDB (pipelines de agregación, mongoengine, pymongo) · MySQL / MariaDB · SQLite'],
      ['Operación', 'Docker (multi-arquitectura) · gunicorn · nginx · Apache · GitHub Actions · servidores Linux · RabbitMQ'],
      ['Herramientas', 'uv · ruff · mypy · Git · Postman · Claude Code'],
    ],
    demoTitle: 'Demo de API en vivo',
    demoText: 'Una API pública pequeña, escrita desde cero, para que la llames tú mismo. Próximamente.',
    contactTitle: 'Contacto',
    contactText: 'Disponible para puestos de backend senior y trabajo por contrato. Puedo mostrar el código de cualquier caso en una llamada.',
    footer: 'Hecho con Astro, servido por GitHub Pages.',
    back: '← Todos los casos',
    problem: 'El problema',
    architecture: 'Arquitectura',
    decisions: 'Decisiones clave',
    decisionLabel: 'Decisión',
    tradeoffLabel: 'Coste',
    stackLabel: 'Stack',
    results: 'Resultados',
    notVerified: 'Aún sin verificar',
    roleLabel: 'Rol',
    statusLabel: 'Estado',
    privateNote: 'El código es privado. Puedo enseñártelo en una llamada.',
  },
} as const;
