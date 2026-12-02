import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

export interface BlogBreadcrumbItem {
  label: string
  href?: string
}

export function BlogBreadcrumb({ items }: { items: BlogBreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4">
      <ol className="flex flex-wrap items-center gap-1.5 text-[14px] font-medium text-[var(--bl-ink-3)]">
        <li>
          <Link
            href="/"
            className="bl-focus-ring rounded transition-colors hover:text-[var(--bl-primary)]"
          >
            Home
          </Link>
        </li>
        {items.map((item, i) => (
          <li key={i} className="flex items-center gap-1.5">
            <ChevronRight className="size-3.5 shrink-0 opacity-70" aria-hidden="true" />
            {item.href ? (
              <Link
                href={item.href}
                className="bl-focus-ring rounded transition-colors hover:text-[var(--bl-primary)]"
              >
                {item.label}
              </Link>
            ) : (
              <span className="text-[var(--bl-ink-2)]" aria-current="page">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
