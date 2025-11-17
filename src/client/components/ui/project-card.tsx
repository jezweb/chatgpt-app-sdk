import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/client/components/ui/card';
import { Button } from '@/client/components/ui/button';
import { Badge } from '@/client/components/ui/badge';
import type { Project } from '@/client/types/project';

interface ProjectCardProps {
  project: Project;
  onClick: () => void;
}

/**
 * ProjectCard - Individual project card in carousel
 * Shows image, title, description (truncated), and first 4 tech badges
 */
export function ProjectCard({ project, onClick }: ProjectCardProps) {
  return (
    <Card className="cursor-pointer hover:scale-[1.02] transition-transform duration-200 h-full flex flex-col">
      <CardHeader className="p-0">
        {project.image_url ? (
          <img
            src={project.image_url}
            alt={project.title}
            className="w-full h-48 object-cover rounded-t-lg"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-48 bg-muted rounded-t-lg flex items-center justify-center">
            <span className="text-muted-foreground text-sm">No image</span>
          </div>
        )}
        <div className="p-6 pb-4">
          <CardTitle className="text-xl">{project.title}</CardTitle>
        </div>
      </CardHeader>

      <CardContent className="flex-grow p-6 pt-0">
        <CardDescription className="line-clamp-3 mb-4">
          {project.description}
        </CardDescription>

        <div className="flex flex-wrap gap-2">
          {project.technologies.slice(0, 4).map((tech) => (
            <Badge key={tech} variant="secondary" className="text-xs">
              {tech}
            </Badge>
          ))}
          {project.technologies.length > 4 && (
            <Badge variant="outline" className="text-xs">
              +{project.technologies.length - 4} more
            </Badge>
          )}
        </div>
      </CardContent>

      <CardFooter className="p-6 pt-0">
        <Button onClick={onClick} variant="default" className="w-full">
          View Details
        </Button>
      </CardFooter>
    </Card>
  );
}
