// Work history: source of the Experience page (both languages) and of the CV page (English).
// Only the stable jobs of the original CV; descriptions rewritten, nothing added.
// Never put a phone number, address or reference contacts here: this file is public.
import type { Lang } from '../i18n';

export interface Job {
  role: string;
  company: string;
  companyNote: string;
  start: string;
  end: string;
  bullets: string[];
  stack: string[];
}

export interface CvContent {
  headline: string;
  summary: string;
  jobs: Job[];
  skills: [string, string][];
  projects: { name: string; slug: string; text: string }[];
  education: { degree: string; school: string; dates: string };
  labels: {
    summary: string; experience: string; skills: string; projects: string; education: string;
    download: string; caseLink: string; present: string;
  };
}

const STACK_RSE = ['Python', 'Django', 'Django REST Framework', 'MySQL', 'MongoDB', 'Docker', 'Linux', 'Bitbucket', 'Jira'];
const STACK_UBII = ['Python', 'Flask', 'MySQL', 'REST APIs', 'GitHub', 'Trello'];
const STACK_CW = ['Python', 'MongoDB', 'Raspberry Pi', 'AWS', 'SSH', 'Linux'];

export const cv: Record<Lang, CvContent> = {
  en: {
    headline: 'Senior Backend Developer · Backend Team Lead',
    summary:
      'Backend developer and team lead with 5+ years building Python services: REST APIs with Django, Django REST Framework and Flask, data in MongoDB and MySQL, deployed with Docker on Linux. I lead the backend team at RSE Group, where we build CRM platforms, administrative dashboards, high-volume transaction processing and reporting. I work decisions-first: written trade-offs, rules enforced by tests in CI, verification against real databases.',
    jobs: [
      {
        role: 'Backend Team Lead',
        company: 'RSE Group Inc.',
        companyNote: 'Software solutions development company',
        start: 'Sep 2021',
        end: 'Present',
        bullets: [
          'Joined as a backend developer and was appointed to run the backend team when it was formed; confirmed as team lead within three months on the strength of results and the standards I set.',
          'Defined the team’s backend standards and workflow: coding conventions, version control in Bitbucket and task tracking in Jira.',
          'Build CRM and administrative dashboards on Django and Django REST Framework, with MySQL and MongoDB as data stores.',
          'Design high-volume transaction processing, bulk data loading and reporting pipelines.',
          'Ship what the team builds: Docker images, gunicorn behind nginx or Apache on Linux servers, and compiled bytecode packages for clients.',
        ],
        stack: STACK_RSE,
      },
      {
        role: 'Backend Developer',
        company: 'Ubiimarket',
        companyNote: 'Wholesale order management platform integrated with banking systems',
        start: 'Jul 2020',
        end: 'Nov 2020',
        bullets: [
          'Built REST APIs in Flask on MySQL, organised as independent modules following a model-controller pattern.',
          'Implemented order verification at the database level in MySQL.',
          'Integrated the platform with the Profit ERP system through its APIs (delivered Nov 2020).',
        ],
        stack: STACK_UBII,
      },
      {
        role: 'Developer / Operator',
        company: 'CityWallet',
        companyNote: 'Automated parking payment system',
        start: 'Feb 2018',
        end: 'Aug 2019',
        bullets: [
          'Developed and operated the Python modules of Raspberry Pi 3 point-of-sale units that controlled parking barriers: hardware control, data in MongoDB and communication with AWS.',
          'Designed and implemented an access-control mode that let each step of the process be tested on its own without affecting live operation (Apr 2019).',
          'Maintained and updated the units in the field over SSH.',
        ],
        stack: STACK_CW,
      },
    ],
    skills: [
      ['Programming', 'Python, SQL, Bash / Shell scripting, JavaScript'],
      ['Backend', 'Django, Django REST Framework, Flask, Celery, REST API design, JWT / OTP auth, multi-tenancy'],
      ['Databases', 'MongoDB (aggregation pipelines), MySQL / MariaDB, SQLite'],
      ['DevOps', 'Docker, Linux servers, gunicorn, nginx, Apache, CI/CD (GitHub Actions, Jenkins), Git'],
      ['Languages', 'Spanish (native), English (B1, EF SET)'],
      ['Testing and tools', 'pytest, real-database integration tests, Postman, Jira, Bitbucket, GitHub, Slack, Claude Code'],
    ],
    projects: [
      { name: 'Django API Core', slug: 'django-api-core', text: 'Base for multi-tenant REST APIs: generic CRUD, JWT/OTP auth, MongoDB + MySQL; 470 tests, CI.' },
      { name: 'Valet Parking Backend', slug: 'valet-parking-api', text: 'Ticket state machine, idempotent multi-currency charges, offline-tolerant cash shifts; 727 tests.' },
      { name: 'Deterministic Multi-node Trading System', slug: 'trading-system', text: 'SQLite outbox synced idempotently to MongoDB, event-driven backtester, multi-arch Docker.' },
    ],
    education: { degree: 'Informatics Engineering', school: 'Universidad Católica Andrés Bello (UCAB)', dates: '2011 – 2020' },
    labels: {
      summary: 'Summary', experience: 'Experience', skills: 'Skills', projects: 'Selected projects',
      education: 'Education', download: 'Download CV (PDF)', caseLink: 'case study', present: 'Present',
    },
  },
  es: {
    headline: 'Desarrollador Backend Senior · Líder del equipo backend',
    summary:
      'Desarrollador backend y líder de equipo con más de 5 años construyendo servicios en Python: APIs REST con Django, Django REST Framework y Flask, datos en MongoDB y MySQL, desplegados con Docker en Linux. Lidero el equipo backend de RSE Group, donde construimos CRM, paneles administrativos, procesamiento de transacciones de alto volumen e informes. Trabajo con las decisiones primero: los pros y contras por escrito, reglas del proyecto que vigilan los tests en la CI y verificación contra bases de datos reales antes de entregar.',
    jobs: [
      {
        role: 'Líder del equipo backend',
        company: 'RSE Group Inc.',
        companyNote: 'Empresa de desarrollo de soluciones de software',
        start: 'sep. 2021',
        end: 'Actualidad',
        bullets: [
          'Entré como desarrollador backend y me encargaron dirigir el equipo backend al formarse; en tres meses me confirmaron como líder por los resultados y los estándares que establecí.',
          'Definí los estándares y el flujo de trabajo del equipo backend: convenciones de código, control de versiones en Bitbucket y seguimiento de tareas en Jira.',
          'Construyo CRM y paneles administrativos con Django y Django REST Framework, sobre MySQL y MongoDB.',
          'Diseño el procesamiento de transacciones de alto volumen, la carga masiva de datos y los procesos de informes.',
          'Llevo a producción lo que construye el equipo: imágenes Docker, gunicorn detrás de nginx o Apache en servidores Linux y paquetes en bytecode para clientes.',
        ],
        stack: STACK_RSE,
      },
      {
        role: 'Desarrollador Backend',
        company: 'Ubiimarket',
        companyNote: 'Plataforma de pedidos mayoristas integrada con sistemas bancarios',
        start: 'jul. 2020',
        end: 'nov. 2020',
        bullets: [
          'Construí APIs REST en Flask sobre MySQL, organizadas como módulos independientes con un patrón modelo-controlador.',
          'Implementé la verificación de pedidos a nivel de base de datos en MySQL.',
          'Integré la plataforma con el ERP Profit a través de sus APIs (entregado en nov. 2020).',
        ],
        stack: STACK_UBII,
      },
      {
        role: 'Desarrollador / Operador',
        company: 'CityWallet',
        companyNote: 'Sistema automatizado de cobro de estacionamiento',
        start: 'feb. 2018',
        end: 'ago. 2019',
        bullets: [
          'Desarrollé y operé los módulos en Python de los puntos de venta en Raspberry Pi 3 que controlaban las barreras del estacionamiento: control del hardware, datos en MongoDB y comunicación con AWS.',
          'Diseñé e implementé un modo de control de acceso que permitía probar cada paso del proceso por separado sin afectar la operación (abr. 2019).',
          'Mantuve y actualicé los equipos en campo por SSH.',
        ],
        stack: STACK_CW,
      },
    ],
    skills: [
      ['Programación', 'Python, SQL, Bash / Shell scripting, JavaScript'],
      ['Backend', 'Django, Django REST Framework, Flask, Celery, diseño de APIs REST, auth JWT / OTP, multi-tenancy'],
      ['Bases de datos', 'MongoDB (pipelines de agregación), MySQL / MariaDB, SQLite'],
      ['DevOps', 'Docker, servidores Linux, gunicorn, nginx, Apache, CI/CD (GitHub Actions, Jenkins), Git'],
      ['Idiomas', 'Español (nativo), inglés (B1, EF SET)'],
      ['Pruebas y herramientas', 'pytest, tests de integración con bases reales, Postman, Jira, Bitbucket, GitHub, Slack, Claude Code'],
    ],
    projects: [
      { name: 'Core de API en Django', slug: 'django-api-core', text: 'Base de producción para APIs REST multi-tenant: capa CRUD genérica, auth sesión/JWT/OTP, MongoDB + MySQL, 470 tests, CI.' },
      { name: 'Backend de valet parking', slug: 'valet-parking-api', text: 'Máquina de estados de tickets, cobros idempotentes en varias monedas y turnos de caja tolerantes a la desconexión; 727 tests.' },
      { name: 'Sistema de trading determinista multi-nodo', slug: 'trading-system', text: 'Outbox en SQLite sincronizado de forma idempotente con un MongoDB central, backtester por eventos, imágenes Docker multi-arquitectura.' },
    ],
    education: { degree: 'Ingeniería Informática', school: 'Universidad Católica Andrés Bello (UCAB)', dates: '2011 – 2020' },
    labels: {
      summary: 'Resumen', experience: 'Experiencia', skills: 'Habilidades', projects: 'Proyectos destacados',
      education: 'Formación', download: 'Descargar CV (PDF, en inglés)', caseLink: 'caso de estudio', present: 'Actualidad',
    },
  },
};
