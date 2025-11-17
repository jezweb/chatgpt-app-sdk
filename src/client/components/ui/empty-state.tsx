import { FolderOpen } from 'lucide-react';

/**
 * EmptyState - Shows when no projects available
 */
export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <FolderOpen className="h-16 w-16 text-muted-foreground mb-4" />
      <h3 className="text-lg font-semibold mb-2">No Projects Available</h3>
      <p className="text-sm text-muted-foreground max-w-sm">
        It looks like there are no portfolio projects to display right now.
        Check back soon!
      </p>
    </div>
  );
}
