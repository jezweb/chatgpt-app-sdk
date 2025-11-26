import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/client/components/ui/dialog';
import { Badge } from '@/client/components/ui/badge';
import { ExternalLink } from 'lucide-react';
import { ContactForm } from '@/client/components/ui/contact-form';
import type { Project } from '@/client/types/project';

interface ProjectDialogProps {
  project: Project | null;
  projectsViewed: string[];
  onClose: () => void;
}

/**
 * ProjectDialog - Contact form with project screenshot
 * Side-by-side layout: form on left, screenshot on right
 */
export function ProjectDialog({ project, projectsViewed, onClose }: ProjectDialogProps) {
  if (!project) return null;

  const handleContactSuccess = () => {
    // Close dialog after success
    setTimeout(() => {
      onClose();
    }, 3000);
  };

  return (
    <Dialog open={!!project} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl p-0 overflow-hidden" style={{ height: '85vh' }}>
        <div className="grid grid-cols-1 md:grid-cols-[2fr_3fr] h-full">
          {/* Left side - contact form */}
          <div className="flex flex-col p-6 overflow-y-auto">
            <DialogHeader className="mb-2">
              <DialogTitle className="text-xl">{project.title}</DialogTitle>
            </DialogHeader>

            <Badge variant="outline" className="capitalize w-fit mb-3">
              {project.category.replace('-', ' ')}
            </Badge>

            {/* External link */}
            {project.project_url && (
              <a
                href={project.project_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline inline-flex items-center gap-2 text-sm mb-4"
              >
                View Project <ExternalLink className="w-4 h-4" />
              </a>
            )}

            {/* Contact Form - always shown */}
            <div className="border-t pt-4">
              <ContactForm
                projectId={project.id}
                projectTitle={project.title}
                projectsViewed={projectsViewed}
                onSuccess={handleContactSuccess}
                onError={(error) => console.error('Contact form error:', error)}
              />
            </div>
          </div>

          {/* Right side - full-height screenshot (overflow hidden, starts from top) */}
          <div className="hidden md:block overflow-hidden bg-muted" style={{ height: '85vh' }}>
            {(project.screenshot_url || project.image_url) ? (
              <img
                src={project.screenshot_url || project.image_url}
                alt={project.title}
                className="w-full h-auto"
                style={{ objectPosition: 'top' }}
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span className="text-muted-foreground">No image available</span>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
