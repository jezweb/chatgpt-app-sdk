import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/client/components/ui/dialog';
import { Button } from '@/client/components/ui/button';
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
 * ProjectDialog - Expanded project details modal
 * Shows larger image, full description, all technologies, external links, and contact form
 */
export function ProjectDialog({ project, projectsViewed, onClose }: ProjectDialogProps) {
  const [showContactForm, setShowContactForm] = useState(false);

  if (!project) return null;

  const handleContactSuccess = () => {
    // Close form after success, then close dialog after delay
    setTimeout(() => {
      setShowContactForm(false);
      onClose();
    }, 3000);
  };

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

        {/* Contact Form Section */}
        {showContactForm ? (
          <div className="border-t pt-4 mt-4">
            <ContactForm
              projectId={project.id}
              projectTitle={project.title}
              projectsViewed={projectsViewed}
              onSuccess={handleContactSuccess}
              onError={(error) => console.error('Contact form error:', error)}
            />
          </div>
        ) : (
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button
              onClick={() => setShowContactForm(true)}
              className="w-full sm:w-auto"
            >
              Contact About This Project
            </Button>
            <Button
              onClick={onClose}
              variant="outline"
              className="w-full sm:w-auto"
            >
              Close
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
