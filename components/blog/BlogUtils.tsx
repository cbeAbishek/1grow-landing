import React from 'react'

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

export function formatBlogDate(isoDate: string): string {
  const parsed = new Date(isoDate)
  if (Number.isNaN(parsed.getTime())) return isoDate
  return dateFormatter.format(parsed)
}

export interface CategoryBadgeStyle {
  text: string
  bg: string
  darkText: string
  darkBg: string
}

const CATEGORY_STYLE_MAP: Record<string, CategoryBadgeStyle> = {
  'How-To Guides': {
    text: '#6d28d9',
    bg: '#ede9fe',
    darkText: '#c4b5fd',
    darkBg: 'rgba(139, 92, 246, 0.22)',
  },
  'How-To Guide': {
    text: '#6d28d9',
    bg: '#ede9fe',
    darkText: '#c4b5fd',
    darkBg: 'rgba(139, 92, 246, 0.22)',
  },
  'Product Updates': {
    text: '#1d4ed8',
    bg: '#dbeafe',
    darkText: '#93c5fd',
    darkBg: 'rgba(59, 130, 246, 0.22)',
  },
  'Product Update': {
    text: '#1d4ed8',
    bg: '#dbeafe',
    darkText: '#93c5fd',
    darkBg: 'rgba(59, 130, 246, 0.22)',
  },
  'Industry Insights': {
    text: '#a21caf',
    bg: '#fae8ff',
    darkText: '#f0abfc',
    darkBg: 'rgba(217, 70, 239, 0.22)',
  },
  'Industry Insight': {
    text: '#a21caf',
    bg: '#fae8ff',
    darkText: '#f0abfc',
    darkBg: 'rgba(217, 70, 239, 0.22)',
  },
  'Case Studies': {
    text: '#0f766e',
    bg: '#ccfbf1',
    darkText: '#5eead4',
    darkBg: 'rgba(20, 184, 166, 0.22)',
  },
  'Case Study': {
    text: '#0f766e',
    bg: '#ccfbf1',
    darkText: '#5eead4',
    darkBg: 'rgba(20, 184, 166, 0.22)',
  },
}

const DEFAULT_BADGE: CategoryBadgeStyle = {
  text: '#6d28d9',
  bg: '#ede9fe',
  darkText: '#c4b5fd',
  darkBg: 'rgba(139, 92, 246, 0.22)',
}

export function getCategoryBadgeStyle(category: string): CategoryBadgeStyle {
  return CATEGORY_STYLE_MAP[category] ?? DEFAULT_BADGE
}

export function PurpleSquiggle({
  className,
  animated = false,
}: {
  className?: string
  animated?: boolean
}) {
  return (
    <svg
      viewBox="0 0 180 18"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M4 12C34 4 64 14 94 8C124 2 150 13 176 7"
        stroke="var(--bl-primary)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={animated ? 'bl-anim-squiggle' : undefined}
      />
    </svg>
  )
}
