'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { TaxonomyDto } from '@/types/flashcards';

// Official Citizen Café tier copy — presentation only, not stored in the DB.
const TIER_TAGLINES: Record<string, string> = {
  Foundation: 'Build a strong base & practice speaking Hebrew from your very first class',
  Flow: 'Expand your Hebrew knowledge and improve your communication skills',
  Freedom: 'Fine-tune your fluency and become an amazing conversationalist',
};

interface SelectorRowProps {
  taxonomy: TaxonomyDto;
  tierId: number | null;
  levelId: number | null;
  packId: number | null;
  onTierChange: (tierId: number) => void;
  onLevelChange: (levelId: number) => void;
  onPackChange: (packId: number) => void;
}

export function SelectorRow({
  taxonomy,
  tierId,
  levelId,
  packId,
  onTierChange,
  onLevelChange,
  onPackChange,
}: SelectorRowProps) {
  const tier = taxonomy.tiers.find((t) => t.id === tierId) ?? null;
  const level = tier?.levels.find((l) => l.id === levelId) ?? null;
  const showPackSelect = (level?.packs.length ?? 0) > 1;
  // Curriculum-wide level numbering (1-12): cumulative position across all
  // tiers in DTO order, not a hardcoded name lookup.
  const allLevels = taxonomy.tiers.flatMap((t) => t.levels);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex flex-wrap items-end justify-center gap-4">
        <Select
          value={tierId?.toString() ?? ''}
          onValueChange={(value) => onTierChange(Number(value))}
        >
          <SelectTrigger className="w-44" aria-label="Tier">
            <SelectValue placeholder="Tier">
              {(value: string) =>
                taxonomy.tiers.find((t) => t.id.toString() === value)?.name ?? 'Tier'
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {taxonomy.tiers.map((t) => (
              <SelectItem key={t.id} value={t.id.toString()}>
                {t.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {tier && (
          <Select
            value={levelId?.toString() ?? ''}
            onValueChange={(value) => onLevelChange(Number(value))}
          >
            <SelectTrigger className="w-44" aria-label="Level">
              <SelectValue placeholder="Level">
                {(value: string) =>
                  tier.levels.find((l) => l.id.toString() === value)?.name ?? 'Level'
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {tier.levels.map((l) => (
                <SelectItem key={l.id} value={l.id.toString()}>
                  <span className="flex items-center gap-2">
                    <span
                      className="size-2.5 rounded-full"
                      style={{ backgroundColor: l.color }}
                    />
                    {l.name} · Level {allLevels.findIndex((lvl) => lvl.id === l.id) + 1}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {showPackSelect && level && (
          <Select
            value={packId?.toString() ?? ''}
            onValueChange={(value) => onPackChange(Number(value))}
          >
            <SelectTrigger className="w-44" aria-label="Type">
              <SelectValue placeholder="Type">
                {(value: string) => {
                  const p = level.packs.find((pk) => pk.id.toString() === value);
                  return p ? (p.name ?? level.name) : 'Type';
                }}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {level.packs.map((p) => (
                <SelectItem key={p.id} value={p.id.toString()}>
                  {p.name ?? level.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {tier && (
        <p className="max-w-md text-center text-sm text-muted-foreground">
          {TIER_TAGLINES[tier.name]}
        </p>
      )}
    </div>
  );
}
