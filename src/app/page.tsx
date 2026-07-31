import { FlashcardsScreen } from '@/components/flashcards/flashcards-screen';
import { taxonomyService } from '@/services/taxonomy.service';

export const dynamic = 'force-dynamic'; // taxonomy comes from the DB, not the build

export default async function HomePage() {
  const taxonomy = await taxonomyService.getTaxonomy();

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center gap-12 px-6 py-16">
      <h1 className="text-center font-serif text-5xl text-foreground">
        Learn Hebrew, <span className="bg-primary px-2 text-primary-foreground">one card</span> at a time
      </h1>
      <FlashcardsScreen taxonomy={taxonomy} />
    </main>
  );
}
