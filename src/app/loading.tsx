import { Skeleton } from '@/components/ui/skeleton';

export default function Loading() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center gap-12 px-6 py-16">
      <Skeleton className="h-14 w-full max-w-2xl" />
      <div className="flex flex-col items-center gap-10">
        <div className="flex flex-wrap items-end justify-center gap-4">
          <Skeleton className="h-9 w-44" />
          <Skeleton className="h-9 w-44" />
        </div>
        <Skeleton className="h-72 w-full max-w-xl rounded-lg" />
      </div>
    </main>
  );
}
