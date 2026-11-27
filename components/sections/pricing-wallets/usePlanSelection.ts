"use client";

import { useCallback, useState } from "react";

export function usePlanSelection(initialPlanId: string | null = null) {
  const [openPlanId, setOpenPlanId] = useState<string | null>(initialPlanId);

  const open = useCallback((planId: string) => {
    setOpenPlanId(planId);
  }, []);

  const close = useCallback(() => {
    setOpenPlanId(null);
  }, []);

  const toggle = useCallback((planId: string) => {
    setOpenPlanId((prev) => (prev === planId ? null : planId));
  }, []);

  return {
    openPlanId,
    open,
    close,
    toggle,
  };
}
