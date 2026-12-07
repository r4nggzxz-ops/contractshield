import Link from 'next/link';
import { Wordmark } from '@/components/brand/Wordmark';

const groups = [
  { title: 'Produk', links: ['Analisis risiko', 'Pembuat kontrak', 'Skrining pelamar'] },
  { title: 'Perusahaan', links: ['Kebijakan privasi', 'Syarat layanan', 'Kontak'] },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-[1200px] gap-8 px-4 py-12 md:grid-cols-4 md:px-8">
        <div className="md:col-span-2">
          <Wordmark />
          <p className="mt-4 max-w-[48ch] text-small leading-[1.6] text-ink-muted">
            ContractShield membantu meninjau kontrak dan bukan pengganti nasihat hukum dari penasihat berlisensi.
          </p>
        </div>
        {groups.map((group) => (
          <div key={group.title}>
            <p className="mb-3 text-small font-semibold">{group.title}</p>
            <ul className="flex flex-col gap-1">
              {group.links.map((label) => (
                <li key={label}>
                  <Link
                    href="#"
                    className="flex min-h-11 items-center text-small text-ink-muted transition-colors duration-200 ease-luxe hover:text-ink active:text-ink md:min-h-8"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mx-auto max-w-[1200px] px-4 pb-8 text-caption text-ink-muted md:px-8">
        © 2026 ContractShield. Nama perusahaan dan kutipan pada halaman ini adalah data contoh.
      </p>
    </footer>
  );
}
