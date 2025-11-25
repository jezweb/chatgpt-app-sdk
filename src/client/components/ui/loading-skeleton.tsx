import { Skeleton } from '@/client/components/ui/skeleton';

/**
 * LoadingSkeleton - Shows while window.openai.toolOutput is loading
 */
export function LoadingSkeleton() {
  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-4">
      <div className="flex gap-3 overflow-hidden">
        {[1, 2, 3].map((i) => (
          <div key={i} className="w-full min-w-0 flex-shrink-0 basis-1/2 lg:basis-1/3">
            {/* Image skeleton */}
            <Skeleton className="h-28 w-full rounded-t-lg" />
            {/* Title skeleton */}
            <Skeleton className="h-4 w-3/4 mt-3 mb-2" />
            {/* Description lines */}
            <Skeleton className="h-3 w-full mb-1" />
            <Skeleton className="h-3 w-5/6 mb-2" />
            {/* Tech badges */}
            <div className="flex gap-1 mb-2">
              <Skeleton className="h-4 w-12" />
              <Skeleton className="h-4 w-14" />
              <Skeleton className="h-4 w-10" />
            </div>
            {/* Button */}
            <Skeleton className="h-8 w-full rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
