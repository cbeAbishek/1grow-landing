"use client";

import type {
  UseCaseCategory,
  UseCaseCategoryId,
} from "@/data/useCases";

interface CategoryPaginationDotsProps {
  categories: UseCaseCategory[];
  activeId: UseCaseCategoryId;
  onSelect: (id: UseCaseCategoryId) => void;
}

/**
 * Centered pagination dots below the detail panel with 44px touch targets
 * and 12px visual spacing between circles.
 */
export function CategoryPaginationDots({
  categories,
  activeId,
  onSelect,
}: CategoryPaginationDotsProps) {
  return (
    <div
      className="mt-5 flex items-center justify-center md:mt-[28px]"
      role="group"
      aria-label="Category pagination"
    >
      {categories.map((cat) => {
        const isActive = cat.id === activeId;
        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelect(cat.id)}
            aria-label={`Show ${cat.label}`}
            aria-current={isActive ? "true" : undefined}
            className="group relative -mx-[8px] flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--uc-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF4EE]"
          >
            <span
              aria-hidden="true"
              className="block rounded-full transition-all duration-200"
              style={{
                width: isActive ? "16px" : "14px",
                height: isActive ? "16px" : "14px",
                backgroundColor: isActive
                  ? "var(--uc-accent)"
                  : "var(--uc-dot-inactive)",
              }}
            />
          </button>
        );
      })}
    </div>
  );
}
