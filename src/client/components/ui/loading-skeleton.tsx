import { Skeleton } from '@/client/components/ui/skeleton';

/**
 * LoadingSkeleton - Shows while window.openai.toolOutput is loading
 */
export function LoadingSkeleton() {
  return (
    <div className="w-full max-w-5xl mx-auto px-4">
      <div className="flex gap-4 overflow-hidden">
        {[1, 2, 3].map((i) => (
          <div key={i} className="w-full min-w-0 flex-shrink-0">
            {/* Image skeleton */}
            <Skeleton className="h-48 w-full rounded-lg mb-4" />
            {/* Title skeleton */}
            <Skeleton className="h-6 w-3/4 mb-2" />
            {/* Description lines */}
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-5/6 mb-4" />
            {/* Tech badges */}
            <div className="flex gap-2">
              <Skeleton className="h-6 w-16" />
              <Skeleton className="h-6 w-20" />
              <Skeleton className="h-6 w-14" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
