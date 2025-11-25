import { FolderOpen } from 'lucide-react';

/**
 * EmptyState - Shows when no projects available
 */
export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-6 px-4 text-center">
      <FolderOpen className="h-10 w-10 text-muted-foreground mb-2" />
      <h3 className="text-sm font-semibold mb-1">No Projects Available</h3>
      <p className="text-xs text-muted-foreground max-w-xs">
        No portfolio projects to display right now.
      </p>
    </div>
  );
}
