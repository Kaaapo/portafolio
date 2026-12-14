import type { Lang } from './content'

// Textos de la interfaz (no del CV).
const es = {
  nav: { about: 'Sobre mí', experience: 'Experiencia', projects: 'Proyectos', skills: 'Habilidades', contact: 'Contacto' },
  mode: { label: 'Modo de vista', modern: 'Moderno', terminal: 'Terminal' },
  lang: { label: 'Idioma' },
  menu: 'Menú',
  close: 'Cerrar',
  hero: {
    seeProjects: 'Ver proyectos',
    downloadCv: 'Descargar CV',
    terminalHint: '¿Eres más de consola? Prueba el modo terminal',
  },
  sections: {
    about: 'Sobre mí',
    experience: 'Experiencia',
    experienceSub: 'Dónde he trabajado y qué he logrado.',
    projects: 'Proyectos',
    projectsSub: 'Cosas que he construido de principio a fin.',
    skills: 'Habilidades',
    skillsSub: 'Las herramientas con las que trabajo a diario.',
    education: 'Formación',
    languages: 'Idiomas',
    contact: '¿Hablamos?',
    contactSub: 'Estoy abierto a trabajo remoto o híbrido. Escríbeme y te respondo pronto.',
  },
  current: 'Actual',
  featured: 'Destacado',
  moreOnGithub: 'Más proyectos en GitHub',
  moreOnGithubSub: 'Backends, pruebas técnicas y experimentos.',
  copy: 'Copiar',
  copied: '¡Copiado!',
  footer: 'Hecho con React, Vite y Tailwind CSS.',
  footerTerminal: 'Pulsa ` para abrir la terminal',
}

type UI = typeof es

const en: UI = {
  nav: { about: 'About', experience: 'Experience', projects: 'Projects', skills: 'Skills', contact: 'Contact' },
  mode: { label: 'View mode', modern: 'Modern', terminal: 'Terminal' },
  lang: { label: 'Language' },
  menu: 'Menu',
  close: 'Close',
  hero: {
    seeProjects: 'See projects',
    downloadCv: 'Download CV',
    terminalHint: 'More of a console person? Try terminal mode',
  },
  sections: {
    about: 'About me',
    experience: 'Experience',
    experienceSub: "Where I've worked and what I've achieved.",
    projects: 'Projects',
    projectsSub: "Things I've built from start to finish.",
    skills: 'Skills',
    skillsSub: 'The tools I work with every day.',
    education: 'Education',
    languages: 'Languages',
    contact: "Let's talk",
    contactSub: "I'm open to remote or hybrid roles. Drop me a line and I'll get back to you soon.",
  },
  current: 'Current',
  featured: 'Featured',
  moreOnGithub: 'More projects on GitHub',
  moreOnGithubSub: 'Backends, technical tests and experiments.',
  copy: 'Copy',
  copied: 'Copied!',
  footer: 'Built with React, Vite and Tailwind CSS.',
  footerTerminal: 'Press ` to open the terminal',
}

export const ui: Record<Lang, UI> = { es, en }
