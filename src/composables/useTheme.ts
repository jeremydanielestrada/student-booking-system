import { ref } from 'vue'

type Theme = 'light' | 'dark'

const theme = ref<Theme>('light')
const storageKey = 'student-booking-theme'
let initialized = false

function applyTheme(value: Theme): void {
  theme.value = value
  document.documentElement.classList.toggle('dark', value === 'dark')
}

function initializeTheme(): void {
  if (initialized) return

  const savedTheme = localStorage.getItem(storageKey)
  const initialTheme =
    savedTheme === 'light' || savedTheme === 'dark'
      ? savedTheme
      : window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'

  applyTheme(initialTheme)
  initialized = true
}

function toggleTheme(): void {
  const nextTheme = theme.value === 'dark' ? 'light' : 'dark'
  applyTheme(nextTheme)
  localStorage.setItem(storageKey, nextTheme)
}

export function useTheme() {
  return { theme, initializeTheme, toggleTheme }
}
