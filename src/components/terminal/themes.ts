// Temas de color de la terminal. Cada tema reemplaza las variables --color-term-*
// que usan las clases de Tailwind (text-term-green, bg-term-bg, etc.).

import { useSyncExternalStore } from 'react'

type Palette = {
  bg: string
  panel: string
  line: string
  text: string
  dim: string
  green: string
  cyan: string
  yellow: string
  magenta: string
  red: string
  orange: string
}

export type ThemeName = 'default' | 'matrix' | 'amber' | 'dracula' | 'nord' | 'cyberpunk' | 'paper'

export const THEMES: Record<ThemeName, { es: string; en: string; palette: Palette }> = {
  default: {
    es: 'el de siempre',
    en: 'the classic one',
    palette: { bg: '#07090d', panel: '#0c1016', line: '#1b222c', text: '#c9d1d9', dim: '#6e7681', green: '#7ee787', cyan: '#79c0ff', yellow: '#e3b341', magenta: '#d2a8ff', red: '#ff7b72', orange: '#ffa657' },
  },
  matrix: {
    es: 'despierta, Neo',
    en: 'wake up, Neo',
    palette: { bg: '#000a02', panel: '#03120a', line: '#0b2a14', text: '#a6ffb4', dim: '#3f8f50', green: '#39ff6a', cyan: '#86ffa8', yellow: '#d0ff7a', magenta: '#5fe08a', red: '#ff5f56', orange: '#b4ff6e' },
  },
  amber: {
    es: 'monitor de fósforo ámbar de los 80',
    en: '80s amber phosphor monitor',
    palette: { bg: '#0f0900', panel: '#170e02', line: '#2e1d05', text: '#ffc35a', dim: '#9a6b22', green: '#ffb000', cyan: '#ffd27f', yellow: '#ffe08a', magenta: '#ff9e3d', red: '#ff6a3d', orange: '#ff8c1a' },
  },
  dracula: {
    es: 'oscuro y elegante',
    en: 'dark and stylish',
    palette: { bg: '#21222c', panel: '#282a36', line: '#343746', text: '#f8f8f2', dim: '#8492c4', green: '#50fa7b', cyan: '#8be9fd', yellow: '#f1fa8c', magenta: '#ff79c6', red: '#ff5555', orange: '#ffb86c' },
  },
  nord: {
    es: 'frío, como Neiva nunca',
    en: 'arctic, unlike Neiva',
    palette: { bg: '#2e3440', panel: '#3b4252', line: '#434c5e', text: '#d8dee9', dim: '#98a5bd', green: '#a3be8c', cyan: '#88c0d0', yellow: '#ebcb8b', magenta: '#b48ead', red: '#bf616a', orange: '#d08770' },
  },
  cyberpunk: {
    es: 'neón de Night City',
    en: 'Night City neon',
    palette: { bg: '#0d0221', panel: '#150535', line: '#2a1257', text: '#e6e1ff', dim: '#8072b3', green: '#00ff9f', cyan: '#00d4ff', yellow: '#fcee0a', magenta: '#ff2a6d', red: '#ff3864', orange: '#ff9f1c' },
  },
  paper: {
    es: 'claro, para los valientes',
    en: 'light mode, for the brave',
    palette: { bg: '#fdf6e3', panel: '#f3ecd6', line: '#e2d9bf', text: '#3d4f55', dim: '#677577', green: '#5f7d00', cyan: '#1f73b7', yellow: '#a77d00', magenta: '#c42f7d', red: '#d03b38', orange: '#c2521a' },
  },
}

export const THEME_NAMES = Object.keys(THEMES) as ThemeName[]
const KEY = 'portfolio:term-theme'

export function savedTheme(): ThemeName {
  const t = localStorage.getItem(KEY) as ThemeName | null
  return t && isTheme(t) ? t : 'default'
}

export function isTheme(name: string): name is ThemeName {
  return Object.hasOwn(THEMES, name)
}

/** Aplica las variables del tema en <html>. */
export function applyTheme(name: ThemeName) {
  const root = document.documentElement
  const p = THEMES[name].palette
  for (const [k, v] of Object.entries(p)) root.style.setProperty(`--color-term-${k}`, v)
  root.dataset.termTheme = name
  root.style.colorScheme = name === 'paper' ? 'light' : 'dark'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', p.panel)
}

/** Quita el tema (al volver al modo moderno). */
export function clearTheme() {
  const root = document.documentElement
  for (const k of Object.keys(THEMES.default.palette)) root.style.removeProperty(`--color-term-${k}`)
  delete root.dataset.termTheme
  root.style.colorScheme = ''
}

const listeners = new Set<() => void>()
const subscribe = (cb: () => void) => {
  listeners.add(cb)
  return () => void listeners.delete(cb)
}

/** Tema actual; quien lo use se actualiza al cambiarlo. */
export const useTheme = () => useSyncExternalStore(subscribe, savedTheme)

type ViewTransitionDoc = Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } }
let switchId = 0

/** Cambia de tema con una transición suave y lo guarda. */
export function switchTheme(name: ThemeName) {
  localStorage.setItem(KEY, name)
  listeners.forEach((cb) => cb())
  const doc = document as ViewTransitionDoc
  const root = document.documentElement
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!doc.startViewTransition || reduce) return applyTheme(name)
  // Si se cambian dos temas seguidos, solo el último limpia la marca de la animación.
  const id = ++switchId
  root.dataset.themeSwitch = ''
  doc
    .startViewTransition(() => {
      // Se pudo salir de la terminal antes de que empezara la transición.
      if (root.dataset.mode === 'terminal') applyTheme(name)
    })
    .finished.finally(() => {
      if (id === switchId) delete root.dataset.themeSwitch
    })
}
