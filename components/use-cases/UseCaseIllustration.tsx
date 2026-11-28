import type { UseCaseIllustrationId } from "@/data/useCases";

/**
 * Renders a crisp, workflow-specific editorial mini-UI illustration for each
 * of the 10 1Grow business use cases.
 */
export function UseCaseIllustration({
  id,
  accent,
}: {
  id: UseCaseIllustrationId;
  accent: string;
}) {
  switch (id) {
    case "fee-collection":
      return (
        <svg viewBox="0 0 120 88" fill="none" aria-hidden="true" className="w-full h-full">
          <rect x="14" y="14" width="66" height="62" rx="12" fill="#FFFFFF" stroke="#FED2B8" strokeWidth="1.5" />
          <rect x="24" y="24" width="26" height="5" rx="2.5" fill="#FDE6D8" />
          <rect x="24" y="34" width="44" height="10" rx="5" fill="#FFF4EE" />
          <text x="29" y="42" fontSize="9" fontWeight="800" fill={accent}>₹ 4,500</text>
          <rect x="24" y="50" width="38" height="4" rx="2" fill="#EAECEF" />
          <rect x="24" y="58" width="28" height="4" rx="2" fill="#EAECEF" />
          <circle cx="86" cy="52" r="20" fill={accent} />
          <path d="M78 52.5L83.5 58L95 46.5" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case "student-management":
      return (
        <svg viewBox="0 0 120 88" fill="none" aria-hidden="true" className="w-full h-full">
          <rect x="14" y="16" width="92" height="58" rx="12" fill="#FFFFFF" stroke="#DDD6FE" strokeWidth="1.5" />
          <circle cx="34" cy="36" r="10" fill="#EDE9FE" />
          <circle cx="34" cy="34" r="4" fill={accent} />
          <path d="M27 43C29 39.5 39 39.5 41 43" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <rect x="52" y="29" width="38" height="5" rx="2.5" fill="#1E2338" opacity="0.82" />
          <rect x="52" y="39" width="26" height="4" rx="2" fill="#94A3B8" opacity="0.55" />
          <rect x="24" y="54" width="24" height="11" rx="5.5" fill="#EDE9FE" />
          <rect x="53" y="54" width="22" height="11" rx="5.5" fill="#DCFCE7" />
          <rect x="80" y="54" width="16" height="11" rx="5.5" fill="#FFE9DC" />
        </svg>
      );

    case "attendance":
      return (
        <svg viewBox="0 0 120 88" fill="none" aria-hidden="true" className="w-full h-full">
          <rect x="16" y="16" width="88" height="58" rx="12" fill="#FFFFFF" stroke="#DDD6FE" strokeWidth="1.5" />
          <rect x="16" y="16" width="88" height="16" rx="12" fill="#EDE9FE" />
          <rect x="34" y="11" width="6" height="10" rx="3" fill={accent} />
          <rect x="80" y="11" width="6" height="10" rx="3" fill={accent} />
          {[0, 1, 2, 3].map((col) => (
            <rect
              key={col}
              x={26 + col * 18}
              y="40"
              width="12"
              height="12"
              rx="3.5"
              fill={col === 2 ? "#FEE2E2" : "#DCFCE7"}
            />
          ))}
          <path d="M29 46L31.5 48.5L36 43.5" stroke="#16A34A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M47 46L49.5 48.5L54 43.5" stroke="#16A34A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M65 44L71 50M71 44L65 50" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" />
          <path d="M83 46L85.5 48.5L90 43.5" stroke="#16A34A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="26" y="58" width="66" height="6" rx="3" fill="#F1F5F9" />
          <rect x="26" y="58" width="52" height="6" rx="3" fill={accent} opacity="0.85" />
        </svg>
      );

    case "whatsapp-notifications":
      return (
        <svg viewBox="0 0 120 88" fill="none" aria-hidden="true" className="w-full h-full">
          <rect x="14" y="16" width="66" height="28" rx="10" fill="#FFFFFF" stroke="#FED2B8" strokeWidth="1.5" />
          <circle cx="27" cy="30" r="6" fill="#22C55E" />
          <rect x="38" y="25" width="32" height="4" rx="2" fill="#1E2338" opacity="0.8" />
          <rect x="38" y="33" width="22" height="3.5" rx="1.75" fill="#94A3B8" opacity="0.7" />
          <rect x="34" y="48" width="72" height="28" rx="10" fill="#1E2338" />
          <rect x="44" y="57" width="44" height="4" rx="2" fill="#FFFFFF" opacity="0.9" />
          <rect x="44" y="65" width="28" height="3.5" rx="1.75" fill="#FDBA74" />
          <circle cx="96" cy="24" r="9" fill={accent} />
          <path d="M96 19.5V24.5M96 27.5H96.01" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case "branch-management":
      return (
        <svg viewBox="0 0 120 88" fill="none" aria-hidden="true" className="w-full h-full">
          <path d="M60 32V46M60 46H29V56M60 46H91V56M60 46V56" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          <rect x="42" y="14" width="36" height="20" rx="6" fill={accent} />
          <rect x="50" y="21" width="20" height="5" rx="2.5" fill="#FFFFFF" />
          {[16, 47, 78].map((x) => (
            <g key={x}>
              <rect x={x} y="54" width="26" height="20" rx="6" fill="#FFFFFF" stroke="#FED2B8" strokeWidth="1.5" />
              <rect x={x + 6} y="61" width="14" height="4" rx="2" fill="#1E2338" opacity="0.7" />
              <rect x={x + 6} y="67" width="10" height="3" rx="1.5" fill={accent} opacity="0.6" />
            </g>
          ))}
        </svg>
      );

    case "rental-business":
      return (
        <svg viewBox="0 0 120 88" fill="none" aria-hidden="true" className="w-full h-full">
          <rect x="16" y="18" width="54" height="54" rx="12" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="1.5" />
          <path d="M43 27L59 35V53L43 61L27 53V35L43 27Z" fill="#E0F2FE" stroke={accent} strokeWidth="2" strokeLinejoin="round" />
          <path d="M27 35L43 43L59 35M43 43V61" stroke={accent} strokeWidth="2" strokeLinejoin="round" />
          <rect x="64" y="22" width="42" height="22" rx="8" fill="#0284C7" />
          <circle cx="74" cy="33" r="3.5" fill="#4ADE80" />
          <rect x="81" y="30.5" width="18" height="4.5" rx="2.25" fill="#FFFFFF" />
          <rect x="64" y="48" width="42" height="18" rx="7" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="1.5" />
          <rect x="72" y="55" width="26" height="4" rx="2" fill="#64748B" opacity="0.55" />
        </svg>
      );

    case "certificate-generation":
      return (
        <svg viewBox="0 0 120 88" fill="none" aria-hidden="true" className="w-full h-full">
          <rect x="16" y="16" width="88" height="54" rx="10" fill="#FFFFFF" stroke="#DDD6FE" strokeWidth="1.5" />
          <rect x="24" y="24" width="72" height="38" rx="6" stroke="#EDE9FE" strokeWidth="1.5" />
          <rect x="34" y="32" width="38" height="5" rx="2.5" fill="#1E2338" opacity="0.82" />
          <rect x="34" y="42" width="28" height="4" rx="2" fill="#94A3B8" opacity="0.6" />
          <circle cx="84" cy="48" r="11" fill={accent} />
          <path d="M80 57L78 72L84 68L90 72L88 57" fill="#8B5CF6" />
          <path d="M80.5 48L83 50.5L88 45.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case "crm-enquiry-tracking":
      return (
        <svg viewBox="0 0 120 88" fill="none" aria-hidden="true" className="w-full h-full">
          <rect x="14" y="16" width="92" height="58" rx="12" fill="#FFFFFF" stroke="#FED2B8" strokeWidth="1.5" />
          <rect x="22" y="26" width="22" height="38" rx="5" fill="#FFF4EE" />
          <rect x="49" y="26" width="22" height="38" rx="5" fill="#FFE9DC" />
          <rect x="76" y="26" width="22" height="38" rx="5" fill="#DCFCE7" />
          <rect x="25" y="31" width="16" height="8" rx="2.5" fill="#FFFFFF" stroke={accent} strokeWidth="1.2" />
          <rect x="25" y="43" width="16" height="8" rx="2.5" fill="#FFFFFF" stroke={accent} strokeWidth="1.2" />
          <rect x="52" y="31" width="16" height="8" rx="2.5" fill={accent} />
          <rect x="79" y="31" width="16" height="10" rx="2.5" fill="#16A34A" />
        </svg>
      );

    case "staff-management":
      return (
        <svg viewBox="0 0 120 88" fill="none" aria-hidden="true" className="w-full h-full">
          <rect x="16" y="16" width="88" height="58" rx="12" fill="#FFFFFF" stroke="#FED2B8" strokeWidth="1.5" />
          {[26, 44, 62].map((y, idx) => (
            <g key={y}>
              <circle cx="32" cy={y + 4} r="5.5" fill={idx === 0 ? accent : "#FDBA74"} />
              <rect x="44" y={y} width="32" height="4" rx="2" fill="#1E2338" opacity="0.8" />
              <rect x="44" y={y + 6.5} width="20" height="3" rx="1.5" fill="#94A3B8" opacity="0.6" />
              <rect x="82" y={y + 1} width="14" height="8" rx="4" fill={idx === 1 ? "#E0F2FE" : "#FFE9DC"} />
            </g>
          ))}
        </svg>
      );

    case "event-management":
      return (
        <svg viewBox="0 0 120 88" fill="none" aria-hidden="true" className="w-full h-full">
          <rect x="16" y="16" width="88" height="58" rx="12" fill="#FFFFFF" stroke="#FBCFE8" strokeWidth="1.5" />
          <rect x="24" y="24" width="44" height="16" rx="5" fill="#FCE7F3" />
          <rect x="30" y="30" width="32" height="4" rx="2" fill={accent} />
          <circle cx="88" cy="32" r="10" fill={accent} />
          <path d="M88 27L89.6 30.2L93 30.7L90.5 33.1L91.1 36.5L88 34.9L84.9 36.5L85.5 33.1L83 30.7L86.4 30.2L88 27Z" fill="#FFFFFF" />
          <rect x="24" y="48" width="72" height="8" rx="4" fill="#FDF2F8" />
          <rect x="24" y="60" width="50" height="6" rx="3" fill="#E2E8F0" />
        </svg>
      );
  }
}
