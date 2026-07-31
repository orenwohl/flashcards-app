'use client';

import { useState } from 'react';
import { FlashcardViewer } from './flashcard-viewer';
import { SelectorRow } from './selector-row';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { usePackCards } from '@/hooks/use-pack-cards';
import type { TaxonomyDto } from '@/types/flashcards';

interface FlashcardsScreenProps {
  taxonomy: TaxonomyDto;
}

export function FlashcardsScreen({ taxonomy }: FlashcardsScreenProps) {
  const [tierId, setTierId] = useState<number | null>(null);
  const [levelId, setLevelId] = useState<number | null>(null);
  const [packId, setPackId] = useState<number | null>(null);

  const tier = taxonomy.tiers.find((t) => t.id === tierId) ?? null;
  const level = tier?.levels.find((l) => l.id === levelId) ?? null;
  const hasTypes = (level?.packs.length ?? 0) > 1;
  // Single-pack levels resolve immediately; typed levels wait for a pack choice.
  const resolvedPackId = level ? (hasTypes ? packId : (level.packs[0]?.id ?? null)) : null;

  const { status, cards, retry } = usePackCards(resolvedPackId);

  return (
    <section className="flex w-full flex-col items-center gap-10">
      <SelectorRow
        taxonomy={taxonomy}
        tierId={tierId}
        levelId={levelId}
        packId={packId}
        onTierChange={(id) => {
          setTierId(id);
          setLevelId(null);
          setPackId(null);
        }}
        onLevelChange={(id) => {
          setLevelId(id);
          setPackId(null);
        }}
        onPackChange={setPackId}
      />

      {status === 'idle' && (
        <p className="text-muted-foreground">
          Pick a tier and level - yalla, let&apos;s practice!
        </p>
      )}
      {status === 'loading' && <Skeleton className="h-72 w-full max-w-xl rounded-lg" />}
      {status === 'error' && (
        <div className="flex flex-col items-center gap-3">
          <p className="text-destructive">
            Couldn&apos;t load this deck - please try again.
          </p>
          <Button variant="outline" onClick={retry}>
            Try again
          </Button>
        </div>
      )}
      {status === 'ready' && cards.length > 0 && (
        <FlashcardViewer key={resolvedPackId} cards={cards} />
      )}
      {status === 'ready' && cards.length === 0 && (
        <p className="text-muted-foreground">This deck has no cards yet.</p>
      )}
    </section>
  );
}
