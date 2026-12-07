'use client';

import { ShieldCheck } from 'lucide-react';
import { StaggerItem, StaggerList } from '@/components/motion/ScrollEffects';
import { Button, Card, RiskBadge, riskLevelFromScore } from '@/components/ui';
import { contractStatusLabels, type ContractStatus, type VaultContract } from '@/lib/mock/freelancer';

const GROUPS: ContractStatus[] = ['review', 'active', 'archived'];

interface ContractVaultProps {
  contracts: VaultContract[];
  onCheck: (contractId: string) => void;
}

export function ContractVault({ contracts, onCheck }: ContractVaultProps) {
  return (
    <div className="flex flex-col gap-2">
      <p className="mb-4 max-w-[68ch] text-small leading-[1.6] text-ink-muted">
        Seluruh kontrak Anda tersimpan di satu tempat. Kontrak yang perlu ditinjau muncul paling atas.
      </p>

      {GROUPS.map((status) => {
        const items = contracts.filter((c) => c.status === status);
        if (items.length === 0) return null;
        return (
          <section key={status} aria-labelledby={`vault-${status}`} className="mb-6">
            {/* Label bagian menempel di bawah header selama grup ini melintas */}
            <h3
              id={`vault-${status}`}
              className="sticky top-16 z-10 flex items-baseline gap-2 bg-canvas py-3 text-small font-semibold"
            >
              {contractStatusLabels[status]}
              <span className="font-normal tabular-nums text-ink-muted">{items.length}</span>
            </h3>
            <Card padding="none" className="overflow-hidden">
              <StaggerList as="ul" className="divide-y divide-line">
                {items.map((c) => (
                  <StaggerItem
                    as="li"
                    key={c.id}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between md:px-6"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-small font-medium">{c.title}</p>
                      <p className="text-caption text-ink-muted">
                        {c.company}, {c.value}, ditambahkan {c.added}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <RiskBadge size="sm" level={riskLevelFromScore(c.riskScore)} />
                      {status !== 'archived' && (
                        <Button variant="secondary" size="sm" leftIcon={<ShieldCheck />} onClick={() => onCheck(c.id)}>
                          Cek risiko
                        </Button>
                      )}
                    </div>
                  </StaggerItem>
                ))}
              </StaggerList>
            </Card>
          </section>
        );
      })}
    </div>
  );
}