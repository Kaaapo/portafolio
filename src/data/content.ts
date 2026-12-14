// Única fuente de verdad del portafolio. Los dos modos (moderno y terminal)
// leen de aquí. En los textos, **así** marca lo que se resalta (métricas, tecnologías clave).

export type Lang = 'es' | 'en'

export const links = {
  email: 'juancamilobarrancotejada@gmail.com',
  linkedin: 'https://www.linkedin.com/in/juancamilobarrancotejada',
  linkedinLabel: 'linkedin.com/in/juancamilobarrancotejada',
  github: 'https://github.com/Kaaapo',
  githubLabel: 'github.com/Kaaapo',
  cv: {
    es: '/cv/Juan-Camilo-Barranco-Tejada-CV-ES.pdf',
    en: '/cv/Juan-Camilo-Barranco-Tejada-CV-EN.pdf',
  } satisfies Record<Lang, string>,
}

export type Stat = { value: string; label: string }

export type Job = {
  id: string
  role: string
  company: string
  mode?: string
  period: string
  current?: boolean
  summary: string
  bullets: string[]
  stack: string[]
}

export type Project = {
  id: string
  name: string
  tagline: string
  description: string
  bullets: string[]
  stack: string[]
  features: string[]
  numbers: Stat[]
  links: { label: string; href: string }[]
  note?: string
}

export type SkillGroup = { id: string; title: string; items: string[] }
export type Education = { title: string; place: string; period: string }
export type Fact = { label: string; value: string }

export type Content = {
  name: string
  firstName: string
  role: string
  location: string
  availability: string
  tagline: string
  intro: string
  stats: Stat[]
  about: string[]
  facts: Fact[]
  jobs: Job[]
  projects: Project[]
  skills: SkillGroup[]
  education: Education[]
  languages: { name: string; level: string }[]
}

const avantechStack = ['Java', 'Spring Boot', 'Spring WebFlux', 'Project Reactor', 'RabbitMQ', 'Redis', 'Spring Security', 'JWT', 'Azure DevOps']
const sigmaStack = ['Java', 'Spring Boot', 'Spring Batch', 'AWS Lambda', 'JUnit 5', 'Mockito', 'Testcontainers', 'Docker', 'Dokploy', 'React', 'Tailwind CSS']
const freelanceStack = ['Java 21', 'JavaFX', 'SQLite', 'Apache POI', 'OpenPDF', 'jpackage']
const taskflowStack = ['Java 21', 'Spring Boot 4', 'Spring Security', 'JPA/Hibernate', 'PostgreSQL', 'Flyway', 'React 19', 'Vite', 'TanStack Query', 'Tailwind CSS', 'shadcn/ui', 'Vitest', 'Docker', 'Cloudflare R2']

const taskflowLinks = (live: string, back: string, front: string) => [
  { label: live, href: 'https://dev.inmero.co/taskflow' },
  { label: back, href: 'https://github.com/Server-IA/Task_backend' },
  { label: front, href: 'https://github.com/Server-IA/Task_frontend' },
]

const es: Content = {
  name: 'Juan Camilo Barranco Tejada',
  firstName: 'Juan Camilo',
  role: 'Desarrollador Backend Java',
  location: 'Neiva, Huila, Colombia',
  availability: 'Abierto a trabajo remoto o híbrido',
  tagline: 'Construyo backends en Java rápidos, seguros y bien probados.',
  intro:
    'Más de 3 años diseñando microservicios multi-tenant con Spring Boot, WebFlux y RabbitMQ: arquitectura hexagonal, seguridad con JWT y RBAC, y pipelines de CI/CD que despliegan en minutos.',
  stats: [
    { value: '3+', label: 'años de experiencia' },
    { value: '~70%', label: 'menos tiempo de respuesta de la API' },
    { value: '<10 min', label: 'por despliegue (antes horas)' },
    { value: '~3x', label: 'más peticiones concurrentes con WebFlux' },
  ],
  about: [
    'Soy desarrollador backend Java de **Neiva, Colombia**. Llevo más de 3 años construyendo plataformas multi-tenant con **microservicios en Spring Boot**, servicios reactivos con **Spring WebFlux** y comunicación orientada a eventos con **RabbitMQ**.',
    'Me importa que el código se pueda mantener y que aguante: aplico **arquitectura hexagonal** y **Clean Architecture**, aseguro las APIs con **Spring Security (JWT, RBAC)** y respaldo lo que construyo con pruebas automatizadas (**JUnit 5, Mockito, Testcontainers**). Cuando hace falta, también construyo el frontend con **React**.',
    'Estoy terminando **Ingeniería de Software** en la Universidad Surcolombiana y estoy abierto a trabajo **remoto o híbrido**.',
  ],
  facts: [
    { label: 'Ubicación', value: 'Neiva, Huila, Colombia (UTC-5)' },
    { label: 'Modalidad', value: 'Remoto o híbrido' },
    { label: 'Idiomas', value: 'Español (nativo) · Inglés (B1)' },
    { label: 'Formación', value: 'Ingeniería de Software · USCO' },
  ],
  jobs: [
    {
      id: 'freelance',
      role: 'Desarrollador de Software Freelance',
      company: 'Independiente',
      period: 'Feb 2026 – Actualidad',
      current: true,
      summary: 'Software a la medida para consultorios y pequeñas empresas: gestión de clientes, cuentas y citas.',
      bullets: [
        'Entregué un **sistema de escritorio para un consultorio odontológico** con Java 21, JavaFX y SQLite: pacientes, citas y controles, reglas de agenda y **recordatorios por WhatsApp** con plantillas por procedimiento.',
        'Incluí **reportes en Excel y PDF** e importación de pacientes desde Excel (Apache POI, OpenPDF), **copias de seguridad diarias automáticas** e instalador para Windows con jpackage.',
      ],
      stack: freelanceStack,
    },
    {
      id: 'avantech',
      role: 'Desarrollador Backend Java',
      company: 'Avantech',
      mode: 'Híbrido',
      period: 'Feb 2024 – Feb 2026',
      summary: 'Plataforma multi-tenant de gestión de proyectos para equipos de software.',
      bullets: [
        'Construí el backend principal con **microservicios y APIs REST en Spring Boot**, aplicando **arquitectura hexagonal** (puertos y adaptadores) y comunicación orientada a eventos entre servicios con **RabbitMQ**.',
        'Desarrollé servicios reactivos no bloqueantes con **Spring WebFlux y Project Reactor**, soportando **~3x más solicitudes concurrentes** en endpoints de alta demanda que el enfoque bloqueante.',
        'Reduje **~70% los tiempos de respuesta** de la API con caché en **Redis y Spring Cache** para las consultas recurrentes de proyectos y empresas.',
        'Reduje el tiempo de despliegue **de horas a menos de 10 minutos** con pipelines **CI/CD en Azure DevOps** para compilación, pruebas automatizadas y despliegue continuo.',
        'Creé **mocks dinámicos de la API** que permitieron al equipo de frontend integrarse en paralelo, acortando **~40% los tiempos de integración**.',
        'Aseguré la plataforma con **Spring Security y JWT**, hashing con **BCrypt** y cifrado **AES** para datos sensibles, además de **RBAC a nivel de endpoint** que aísla la información entre empresas y usuarios.',
      ],
      stack: avantechStack,
    },
    {
      id: 'sigma',
      role: 'Desarrollador Full Stack y QA',
      company: 'SIGMA',
      mode: 'Híbrido',
      period: 'Ene 2023 – Ene 2024',
      summary: 'Software de gestión de maquinaria y nómina para trabajadores rurales y de campo.',
      bullets: [
        'Diseñé la arquitectura principal del sistema de maquinaria y nómina en **Java y Spring Boot**, aplicando **Clean Architecture** en los módulos de mantenimiento, telemetría y pagos.',
        'Automaticé el cálculo de nómina y horas trabajadas con procesos programados en **Spring Batch**, reduciendo **~90% el tiempo** frente al proceso manual.',
        'Ejecuté procesos bajo demanda en funciones serverless con **AWS Lambda**, reduciendo **~40% los costos de infraestructura** de esos procesos.',
        'Alcancé **~90% de cobertura de pruebas (100% en la capa de dominio)** con JUnit 5, Mockito y Testcontainers, con el backend completamente aislado de dependencias externas.',
        'Protegí la información de pagos y empleados con **Spring Security y JWT**, y configuré **pipelines CI/CD con Docker** desde las ramas de funcionalidades hasta Dokploy.',
        'Construí el frontend con **React y Vite** organizado por dominios de negocio, con una librería de **más de 30 componentes** reutilizables en Tailwind CSS y vistas basadas en roles.',
      ],
      stack: sigmaStack,
    },
  ],
  projects: [
    {
      id: 'taskflow',
      name: 'TaskFlow',
      tagline: 'Gestor de proyectos ágiles open source, al estilo de Jira o Plane.',
      description:
        'Una plataforma completa para equipos ágiles: tableros Kanban, sprints, retrospectivas e historias de usuario, con roles personalizados y actualizaciones en tiempo real. La construí de punta a punta y está en producción.',
      bullets: [
        'API REST con **Java 21, Spring Boot 4, Spring Security, JPA/Hibernate, PostgreSQL y Flyway**, con roles personalizados sobre **47 permisos granulares**.',
        '**Refresh tokens JWT rotativos con detección de reuso**, rate limiting con **Bucket4j**, tiempo real con **Server-Sent Events**, archivos en **Cloudflare R2** con URLs firmadas e integración con una **GitHub App**.',
        'SPA en **React 19 + Vite** (TanStack Query, Tailwind CSS, shadcn/ui) con **939 pruebas en Vitest** e importación desde Jira, Trello, Linear y Asana; desplegada con **Docker en Dokploy**.',
      ],
      stack: taskflowStack,
      features: ['Kanban', 'Sprints', 'Retrospectivas', 'Historias de usuario', 'Roles y permisos', 'Tiempo real (SSE)', 'GitHub App', 'Importación'],
      numbers: [
        { value: '47', label: 'permisos granulares' },
        { value: '939', label: 'pruebas en Vitest' },
        { value: '4', label: 'importadores' },
      ],
      links: taskflowLinks('Ver en vivo', 'Backend', 'Frontend'),
    },
    {
      id: 'consultorio',
      name: 'Consultorio odontológico',
      tagline: 'Sistema de escritorio para la gestión de un consultorio dental.',
      description:
        'Proyecto freelance entregado a un cliente real: agenda de citas y controles, pacientes, reglas de agenda y recordatorios por WhatsApp con plantillas por procedimiento.',
      bullets: [
        'Aplicación de escritorio con **Java 21, JavaFX y SQLite**: pacientes, citas, controles y reglas de agenda.',
        '**Recordatorios por WhatsApp** con plantillas por procedimiento, **reportes en Excel y PDF** e importación de pacientes desde Excel.',
        '**Copias de seguridad diarias automáticas** e instalador para Windows con **jpackage**.',
      ],
      stack: freelanceStack,
      features: ['Agenda', 'Pacientes', 'WhatsApp', 'Reportes', 'Backups', 'Instalador'],
      numbers: [
        { value: 'Excel + PDF', label: 'reportes' },
        { value: 'Diarias', label: 'copias de seguridad' },
        { value: 'Windows', label: 'instalador con jpackage' },
      ],
      links: [{ label: 'Código', href: 'https://github.com/Kaaapo/appdesktop_consultorio' }],
      note: 'Proyecto freelance',
    },
  ],
  skills: [
    { id: 'backend', title: 'Backend', items: ['Java 21', 'Spring Boot', 'Spring WebFlux', 'Project Reactor', 'Spring Security', 'Spring Batch', 'JPA/Hibernate', 'Flyway', 'MapStruct', 'APIs REST', 'Microservicios', 'OpenAPI/Swagger'] },
    { id: 'architecture', title: 'Arquitectura y mensajería', items: ['Arquitectura hexagonal', 'Clean Architecture', 'Orientada a eventos', 'RabbitMQ', 'Server-Sent Events'] },
    { id: 'security', title: 'Seguridad', items: ['JWT', 'RBAC', 'BCrypt', 'AES', 'Rate limiting (Bucket4j)'] },
    { id: 'data', title: 'Bases de datos y caché', items: ['SQL', 'PostgreSQL', 'MongoDB', 'SQLite', 'Redis', 'Spring Cache'] },
    { id: 'devops', title: 'Cloud y DevOps', items: ['AWS Lambda', 'Cloudflare R2', 'Docker', 'CI/CD (Azure DevOps)', 'Dokploy', 'Railway', 'Git', 'Maven/Gradle'] },
    { id: 'testing', title: 'Pruebas', items: ['JUnit 5', 'Mockito', 'Testcontainers', 'Vitest'] },
    { id: 'frontend', title: 'Frontend y escritorio', items: ['React', 'Vite', 'Tailwind CSS', 'TanStack Query', 'shadcn/ui', 'JavaFX'] },
    { id: 'methods', title: 'Metodologías', items: ['Agile/Scrum'] },
  ],
  education: [
    { title: 'Ingeniería de Software (pregrado)', place: 'Universidad Surcolombiana, Neiva', period: 'Grado: ene 2027' },
    { title: 'Diplomado en Desarrollo de Software', place: 'MinTIC', period: 'Jun 2022 – Oct 2022' },
  ],
  languages: [
    { name: 'Español', level: 'Nativo' },
    { name: 'Inglés', level: 'B1 – intermedio' },
  ],
}

const en: Content = {
  name: 'Juan Camilo Barranco Tejada',
  firstName: 'Juan Camilo',
  role: 'Java Backend Developer',
  location: 'Neiva, Huila, Colombia',
  availability: 'Open to remote or hybrid roles',
  tagline: 'I build fast, secure, well-tested Java backends.',
  intro:
    '3+ years designing multi-tenant microservices with Spring Boot, WebFlux and RabbitMQ: hexagonal architecture, JWT and RBAC security, and CI/CD pipelines that deploy in minutes.',
  stats: [
    { value: '3+', label: 'years of experience' },
    { value: '~70%', label: 'lower API response times' },
    { value: '<10 min', label: 'per deploy (down from hours)' },
    { value: '~3x', label: 'more concurrent requests with WebFlux' },
  ],
  about: [
    "I'm a Java backend developer from **Neiva, Colombia**. For 3+ years I've been building multi-tenant platforms with **Spring Boot microservices**, reactive services with **Spring WebFlux** and event-driven communication with **RabbitMQ**.",
    'I care about code that lasts and holds up under load: I apply **hexagonal** and **clean architecture**, secure APIs with **Spring Security (JWT, RBAC)** and back what I build with automated tests (**JUnit 5, Mockito, Testcontainers**). When needed, I also build the frontend with **React**.',
    "I'm finishing my **Software Engineering** degree at Universidad Surcolombiana and I'm open to **remote or hybrid** roles.",
  ],
  facts: [
    { label: 'Location', value: 'Neiva, Huila, Colombia (UTC-5)' },
    { label: 'Work mode', value: 'Remote or hybrid' },
    { label: 'Languages', value: 'Spanish (native) · English (B1)' },
    { label: 'Education', value: 'Software Engineering · USCO' },
  ],
  jobs: [
    {
      id: 'freelance',
      role: 'Freelance Software Developer',
      company: 'Self-employed',
      period: 'Feb 2026 – Present',
      current: true,
      summary: 'Custom software for medical practices and small businesses: client, account and appointment management.',
      bullets: [
        'Delivered a **desktop management system for a dental practice** with Java 21, JavaFX and SQLite: patients, appointments and follow-ups, scheduling rules and **WhatsApp reminders** with per-procedure message templates.',
        'Added **Excel/PDF reports** and Excel patient import (Apache POI, OpenPDF), **automatic daily backups** and a Windows installer built with jpackage.',
      ],
      stack: freelanceStack,
    },
    {
      id: 'avantech',
      role: 'Java Backend Developer',
      company: 'Avantech',
      mode: 'Hybrid',
      period: 'Feb 2024 – Feb 2026',
      summary: 'Multi-tenant project management platform for software teams.',
      bullets: [
        'Built the core backend as **Spring Boot microservices and REST APIs**, applying **hexagonal architecture** (ports and adapters) and event-driven communication between services with **RabbitMQ**.',
        'Developed non-blocking reactive services with **Spring WebFlux and Project Reactor**, handling **~3x more concurrent requests** on high-demand endpoints than the blocking approach.',
        'Cut **API response times by ~70%** by caching recurring project and company queries with **Redis and Spring Cache**.',
        'Reduced deployment time **from hours to under 10 minutes** by building **Azure DevOps CI/CD pipelines** for builds, automated tests and continuous deployment.',
        'Built **dynamic API mocks** that let the frontend team integrate in parallel, cutting **integration time by ~40%**.',
        'Secured the platform with **Spring Security and JWT**, **BCrypt** password hashing and **AES** encryption for sensitive data, plus **endpoint-level RBAC** that isolates data between tenant companies and users.',
      ],
      stack: avantechStack,
    },
    {
      id: 'sigma',
      role: 'Full Stack Developer & QA',
      company: 'SIGMA',
      mode: 'Hybrid',
      period: 'Jan 2023 – Jan 2024',
      summary: 'Machinery management and payroll software for rural and field workers.',
      bullets: [
        'Designed the core architecture of the machinery and payroll system in **Java and Spring Boot**, applying **Clean Architecture** across the maintenance, telemetry and payments modules.',
        'Automated payroll and worked-hours calculations with scheduled **Spring Batch** jobs, reducing **processing time by ~90%** compared to the manual process.',
        'Ran on-demand processes on serverless **AWS Lambda** functions, cutting **infrastructure costs by ~40%** for those processes.',
        'Reached **~90% overall test coverage (100% on the domain layer)** with JUnit 5, Mockito and Testcontainers, running the backend fully isolated from external dependencies.',
        'Secured payment and employee data with **Spring Security and JWT**, and set up **Docker-based CI/CD pipelines** from feature branches to Dokploy.',
        'Built the **React and Vite** frontend organized by business domain, including a library of **30+ reusable components** in Tailwind CSS and role-based views.',
      ],
      stack: sigmaStack,
    },
  ],
  projects: [
    {
      id: 'taskflow',
      name: 'TaskFlow',
      tagline: 'Open-source agile project management app, Jira/Plane-style.',
      description:
        'A full platform for agile teams: Kanban boards, sprints, retrospectives and user stories, with custom roles and real-time updates. I built it end to end and it runs in production.',
      bullets: [
        'REST API with **Java 21, Spring Boot 4, Spring Security, JPA/Hibernate, PostgreSQL and Flyway**, with custom roles over **47 granular permissions**.',
        '**Rotating JWT refresh tokens with reuse detection**, **Bucket4j** rate limiting, real-time updates via **Server-Sent Events**, **Cloudflare R2** uploads with signed URLs and a **GitHub App** integration.',
        '**React 19 + Vite** SPA (TanStack Query, Tailwind CSS, shadcn/ui) with **939 Vitest tests** and imports from Jira, Trello, Linear and Asana; deployed with **Docker on Dokploy**.',
      ],
      stack: taskflowStack,
      features: ['Kanban', 'Sprints', 'Retrospectives', 'User stories', 'Roles & permissions', 'Real time (SSE)', 'GitHub App', 'Imports'],
      numbers: [
        { value: '47', label: 'granular permissions' },
        { value: '939', label: 'Vitest tests' },
        { value: '4', label: 'importers' },
      ],
      links: taskflowLinks('Live demo', 'Backend', 'Frontend'),
    },
    {
      id: 'consultorio',
      name: 'Dental practice manager',
      tagline: 'Desktop system to run a dental practice.',
      description:
        'A freelance project delivered to a real client: appointment and follow-up scheduling, patient records, scheduling rules and WhatsApp reminders with per-procedure templates.',
      bullets: [
        'Desktop app built with **Java 21, JavaFX and SQLite**: patients, appointments, follow-ups and scheduling rules.',
        '**WhatsApp reminders** with per-procedure templates, **Excel and PDF reports** and Excel patient import.',
        '**Automatic daily backups** and a Windows installer built with **jpackage**.',
      ],
      stack: freelanceStack,
      features: ['Scheduling', 'Patients', 'WhatsApp', 'Reports', 'Backups', 'Installer'],
      numbers: [
        { value: 'Excel + PDF', label: 'reports' },
        { value: 'Daily', label: 'automatic backups' },
        { value: 'Windows', label: 'installer via jpackage' },
      ],
      links: [{ label: 'Code', href: 'https://github.com/Kaaapo/appdesktop_consultorio' }],
      note: 'Freelance project',
    },
  ],
  skills: [
    { id: 'backend', title: 'Backend', items: ['Java 21', 'Spring Boot', 'Spring WebFlux', 'Project Reactor', 'Spring Security', 'Spring Batch', 'JPA/Hibernate', 'Flyway', 'MapStruct', 'REST APIs', 'Microservices', 'OpenAPI/Swagger'] },
    { id: 'architecture', title: 'Architecture & messaging', items: ['Hexagonal architecture', 'Clean Architecture', 'Event-driven', 'RabbitMQ', 'Server-Sent Events'] },
    { id: 'security', title: 'Security', items: ['JWT', 'RBAC', 'BCrypt', 'AES', 'Rate limiting (Bucket4j)'] },
    { id: 'data', title: 'Databases & caching', items: ['SQL', 'PostgreSQL', 'MongoDB', 'SQLite', 'Redis', 'Spring Cache'] },
    { id: 'devops', title: 'Cloud & DevOps', items: ['AWS Lambda', 'Cloudflare R2', 'Docker', 'CI/CD (Azure DevOps)', 'Dokploy', 'Railway', 'Git', 'Maven/Gradle'] },
    { id: 'testing', title: 'Testing', items: ['JUnit 5', 'Mockito', 'Testcontainers', 'Vitest'] },
    { id: 'frontend', title: 'Frontend & desktop', items: ['React', 'Vite', 'Tailwind CSS', 'TanStack Query', 'shadcn/ui', 'JavaFX'] },
    { id: 'methods', title: 'Methodologies', items: ['Agile/Scrum'] },
  ],
  education: [
    { title: "Bachelor's Degree in Software Engineering", place: 'Universidad Surcolombiana, Neiva', period: 'Graduation: Jan 2027' },
    { title: 'Diploma in Software Development', place: 'MinTIC', period: 'Jun 2022 – Oct 2022' },
  ],
  languages: [
    { name: 'Spanish', level: 'Native' },
    { name: 'English', level: 'B1 – Intermediate' },
  ],
}

export const content: Record<Lang, Content> = { es, en }
