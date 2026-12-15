'use client'

import { useServerInsertedHTML } from 'next/navigation'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react'

type Attribute = 'class' | `data-${string}`

export interface ThemeProviderProps {
  children?: ReactNode
  themes?: string[]
  forcedTheme?: string
  enableSystem?: boolean
  disableTransitionOnChange?: boolean
  enableColorScheme?: boolean
  storageKey?: string
  defaultTheme?: string
  attribute?: Attribute | Attribute[]
  value?: Record<string, string>
  nonce?: string
}

export interface UseThemeProps {
  themes: string[]
  forcedTheme?: string
  setTheme: Dispatch<SetStateAction<string>>
  theme?: string
  resolvedTheme?: string
  systemTheme?: 'dark' | 'light'
}

const COLOR_SCHEMES = ['light', 'dark'] as const
const DEFAULT_THEMES = ['light', 'dark']
const MEDIA_QUERY = '(prefers-color-scheme: dark)'
const isServer = typeof window === 'undefined'

const ThemeContext = createContext<UseThemeProps | undefined>(undefined)

const fallbackThemeContext: UseThemeProps = {
  setTheme: () => {},
  themes: [],
}

export function useTheme(): UseThemeProps {
  return useContext(ThemeContext) ?? fallbackThemeContext
}

function getStoredTheme(key: string, fallback?: string): string | undefined {
  if (isServer) return undefined
  let stored: string | undefined
  try {
    stored = localStorage.getItem(key) || undefined
  } catch {
    // Ignore storage access errors (e.g. private mode / disabled storage)
  }
  return stored || fallback
}

function getSystemTheme(mediaQuery?: MediaQueryList | MediaQueryListEvent): 'dark' | 'light' {
  const mql = mediaQuery ?? window.matchMedia(MEDIA_QUERY)
  return mql.matches ? 'dark' : 'light'
}

function disableTransitionsTemporarily(nonce?: string) {
  const css = document.createElement('style')
  if (nonce) css.setAttribute('nonce', nonce)
  css.appendChild(
    document.createTextNode(
      '*,*::before,*::after{-webkit-transition:none!important;-moz-transition:none!important;-o-transition:none!important;-ms-transition:none!important;transition:none!important}'
    )
  )
  document.head.appendChild(css)

  return () => {
    window.getComputedStyle(document.body)
    setTimeout(() => {
      document.head.removeChild(css)
    }, 1)
  }
}

/**
 * Serialized and executed inline before hydration on SSR to apply the initial
 * theme attribute and prevent a flash of unstyled content.
 */
function themeInitScript(
  attribute: Attribute | Attribute[],
  storageKey: string,
  defaultTheme: string,
  forcedTheme: string | undefined,
  themes: string[],
  value: Record<string, string> | undefined,
  enableSystem: boolean,
  enableColorScheme: boolean
) {
  const el = document.documentElement
  const colorSchemes = ['light', 'dark']

  function updateColorScheme(name: string) {
    if (enableColorScheme && colorSchemes.includes(name)) {
      el.style.colorScheme = name
    }
  }

  function applyTheme(name: string) {
    const attrs = Array.isArray(attribute) ? attribute : [attribute]
    const resolvedValue = value && value[name] ? value[name] : name
    attrs.forEach((attr) => {
      const isClass = attr === 'class'
      const classes = isClass && value ? themes.map((t) => value[t] || t) : themes
      if (isClass) {
        el.classList.remove(...classes)
        el.classList.add(resolvedValue)
      } else {
        el.setAttribute(attr, resolvedValue)
      }
    })
    updateColorScheme(name)
  }

  if (forcedTheme) {
    applyTheme(forcedTheme)
    return
  }

  try {
    const themeName = localStorage.getItem(storageKey) || defaultTheme
    const isSystem = enableSystem && themeName === 'system'
    const resolved = isSystem
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
      : themeName
    applyTheme(resolved)
  } catch {
    // Ignore storage access errors
  }
}

function ThemeProviderInner({
  forcedTheme,
  disableTransitionOnChange = false,
  enableSystem = true,
  enableColorScheme = true,
  storageKey = 'theme',
  themes = DEFAULT_THEMES,
  defaultTheme = enableSystem ? 'system' : 'light',
  attribute = 'data-theme',
  value,
  children,
  nonce,
}: ThemeProviderProps) {
  const [theme, setThemeState] = useState<string | undefined>(() =>
    getStoredTheme(storageKey, defaultTheme)
  )
  const [resolvedTheme, setResolvedTheme] = useState<'dark' | 'light' | string | undefined>(() =>
    theme === 'system' ? getSystemTheme() : theme
  )

  const attrs = useMemo(
    () => (value ? Object.values(value) : themes),
    [value, themes]
  )

  const applyTheme = useCallback(
    (nextTheme: string | undefined) => {
      let resolved = nextTheme
      if (!resolved) return

      if (resolved === 'system' && enableSystem) {
        resolved = getSystemTheme()
      }

      const mappedName = value ? value[resolved] : resolved
      const enableTransitions = disableTransitionOnChange
        ? disableTransitionsTemporarily(nonce)
        : null
      const el = document.documentElement

      const handleAttribute = (attr: Attribute) => {
        if (attr === 'class') {
          el.classList.remove(...attrs)
          if (mappedName) el.classList.add(mappedName)
        } else if (attr.startsWith('data-')) {
          if (mappedName) {
            el.setAttribute(attr, mappedName)
          } else {
            el.removeAttribute(attr)
          }
        }
      }

      if (Array.isArray(attribute)) {
        attribute.forEach(handleAttribute)
      } else {
        handleAttribute(attribute)
      }

      if (enableColorScheme) {
        const fallback = COLOR_SCHEMES.includes(defaultTheme as 'light' | 'dark')
          ? defaultTheme
          : null
        const colorScheme = COLOR_SCHEMES.includes(resolved as 'light' | 'dark')
          ? resolved
          : fallback
        el.style.colorScheme = colorScheme ?? ''
      }

      enableTransitions?.()
    },
    [attribute, attrs, defaultTheme, disableTransitionOnChange, enableColorScheme, enableSystem, nonce, value]
  )

  const setTheme = useCallback<Dispatch<SetStateAction<string>>>(
    (nextValue) => {
      const resolvedValue =
        typeof nextValue === 'function' ? nextValue(theme ?? defaultTheme) : nextValue
      setThemeState(resolvedValue)
      try {
        localStorage.setItem(storageKey, resolvedValue)
      } catch {
        // Ignore storage access errors
      }
    },
    [defaultTheme, storageKey, theme]
  )

  const handleMediaQuery = useCallback(
    (e: MediaQueryList | MediaQueryListEvent) => {
      const system = getSystemTheme(e)
      setResolvedTheme(system)
      if (theme === 'system' && enableSystem && !forcedTheme) {
        applyTheme('system')
      }
    },
    [applyTheme, enableSystem, forcedTheme, theme]
  )

  useEffect(() => {
    const media = window.matchMedia(MEDIA_QUERY)
    const onChange = (e: MediaQueryListEvent) => handleMediaQuery(e)
    media.addEventListener('change', onChange)
    setResolvedTheme(getSystemTheme(media))
    return () => media.removeEventListener('change', onChange)
  }, [handleMediaQuery])

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key !== storageKey) return
      if (!e.newValue) {
        setTheme(defaultTheme)
      } else {
        setThemeState(e.newValue)
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [defaultTheme, setTheme, storageKey])

  useEffect(() => {
    applyTheme(forcedTheme ?? theme)
  }, [applyTheme, forcedTheme, theme])

  // Inject the blocking FOUC-prevention script only during SSR so React 19
  // never encounters a raw <script> element during client-side renders.
  const isScriptInserted = useRef(false)
  useServerInsertedHTML(() => {
    if (isScriptInserted.current) return null
    isScriptInserted.current = true
    const args = JSON.stringify([
      attribute,
      storageKey,
      defaultTheme,
      forcedTheme,
      themes,
      value,
      enableSystem,
      enableColorScheme,
    ]).slice(1, -1)

    return (
      <script
        id="theme-init"
        nonce={nonce}
        dangerouslySetInnerHTML={{
          __html: `(${themeInitScript.toString()})(${args})`,
        }}
      />
    )
  })

  const providerValue = useMemo<UseThemeProps>(
    () => ({
      theme,
      setTheme,
      forcedTheme,
      resolvedTheme: theme === 'system' ? resolvedTheme : theme,
      themes: enableSystem ? [...themes, 'system'] : themes,
      systemTheme: enableSystem ? (resolvedTheme as 'dark' | 'light' | undefined) : undefined,
    }),
    [enableSystem, forcedTheme, resolvedTheme, setTheme, theme, themes]
  )

  return <ThemeContext.Provider value={providerValue}>{children}</ThemeContext.Provider>
}

export function ThemeProvider(props: ThemeProviderProps) {
  const existingContext = useContext(ThemeContext)
  if (existingContext) {
    return <>{props.children}</>
  }
  return <ThemeProviderInner {...props} />
}
