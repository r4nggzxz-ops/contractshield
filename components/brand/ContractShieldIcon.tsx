interface ContractShieldIconProps {
  className?: string;
}

export function ContractShieldIcon({ className = 'h-16 w-16' }: ContractShieldIconProps) {
  return (
    <svg
      viewBox="0 0 100 112"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Lipatan sudut kanan atas (emas) */}
      <path d="M64 10L88 34H64V10Z" fill="#C9AE74" />
      <path
        d="M64 10L88 34V58C88 64 85 70 81 75"
        stroke="#A98B55"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M64 10V34H88"
        stroke="#A98B55"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Bingkai perisai utama (hijau tua) */}
      <path
        d="M64 10H14V58C14 81 32 95 50 104C68 95 86 81 86 58"
        stroke="#243B31"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Jabat tangan kiri (hijau tua) */}
      <path
        d="M16 64L30 50C35 45 43 45 48 50L66 68"
        stroke="#243B31"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M36 68L58 90"
        stroke="#243B31"
        strokeWidth="6"
        strokeLinecap="round"
      />

      {/* Jabat tangan kanan (emas) */}
      <path
        d="M84 64L70 50C65 45 57 45 52 50L44 58"
        stroke="#A98B55"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M62 66L36 92"
        stroke="#A98B55"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  );
}