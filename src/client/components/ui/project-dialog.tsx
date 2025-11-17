import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/client/components/ui/dialog';
import { Button } from '@/client/components/ui/button';
import { Badge } from '@/client/components/ui/badge';
import { ExternalLink } from 'lucide-react';
import type { Project } from '@/client/types/project';

interface ProjectDialogProps {
  project: Project | null;
  onClose: () => void;
}

/**
 * ProjectDialog - Expanded project details modal
 * Shows larger image, full description, all technologies, external links
 */
export function ProjectDialog({ project, onClose }: ProjectDialogProps) {
  if (!project) return null;

  return (
    <Dialog open={!!project} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{project.title}</DialogTitle>
        </DialogHeader>

        {project.image_url ? (
          <img
            src={project.image_url}
            alt={project.title}
            className="w-full h-64 object-cover rounded-lg"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-64 bg-muted rounded-lg flex items-center justify-center">
            <span className="text-muted-foreground">No image available</span>
          </div>
        )}

        <div className="space-y-4">
          {/* Category badge */}
          <Badge variant="outline" className="capitalize">
            {project.category.replace('-', ' ')}
          </Badge>

          {/* Full description */}
          <p className="text-sm text-muted-foreground">
            {project.long_description || project.description}
          </p>

          {/* Technologies section */}
          <div>
            <h4 className="font-semibold mb-2 text-sm">Technologies</h4>
            <div className="flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <Badge key={tech} variant="secondary">
                  {tech}
                </Badge>
              ))}
            </div>
          </div>

          {/* External link */}
          {project.project_url && (
            <a
              href={project.project_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline inline-flex items-center gap-2 text-sm"
            >
              View Project <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>

        <DialogFooter>
          <Button
            onClick={onClose}
            variant="outline"
            className="w-full"
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
