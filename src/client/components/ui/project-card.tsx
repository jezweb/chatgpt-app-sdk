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
            className="w-full h-28 object-cover rounded-t-lg cursor-pointer"
            onClick={onClick}
            loading="lazy"
          />
        ) : (
          <div
            className="w-full h-28 bg-muted rounded-t-lg flex items-center justify-center cursor-pointer"
            onClick={onClick}
          >
            <span className="text-muted-foreground text-xs">No image</span>
          </div>
        )}
        <div className="px-4 pt-3 pb-2">
          <CardTitle className="text-base leading-tight line-clamp-1">
            {project.project_url ? (
              <a
                href={project.project_url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
                onClick={(e) => e.stopPropagation()}
              >
                {project.title}
              </a>
            ) : (
              project.title
            )}
          </CardTitle>
        </div>
      </CardHeader>

      <CardContent className="flex-grow px-4 pb-3 pt-0">
        <CardDescription className="line-clamp-2 mb-2 text-xs">
          {project.description}
        </CardDescription>

        <div className="flex flex-wrap gap-1">
          {project.technologies.slice(0, 3).map((tech) => (
            <Badge key={tech} variant="secondary" className="text-[10px] px-1.5 py-0">
              {tech}
            </Badge>
          ))}
          {project.technologies.length > 3 && (
            <Badge variant="outline" className="text-[10px] px-1.5 py-0">
              +{project.technologies.length - 3}
            </Badge>
          )}
        </div>
      </CardContent>

      <CardFooter className="px-4 pb-3 pt-0">
        <Button onClick={onClick} variant="default" size="sm" className="w-full h-8 text-xs">
          View Details
        </Button>
      </CardFooter>
    </Card>
  );
}
