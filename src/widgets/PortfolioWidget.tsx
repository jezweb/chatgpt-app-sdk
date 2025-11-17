import { useState, useEffect } from 'react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from '@/client/components/ui/carousel';
import { ProjectCard } from '@/client/components/ui/project-card';
import { ProjectDialog } from '@/client/components/ui/project-dialog';
import { LoadingSkeleton } from '@/client/components/ui/loading-skeleton';
import { EmptyState } from '@/client/components/ui/empty-state';
import type { Project } from '@/client/types/project';

/**
 * PortfolioWidget - Main widget component for ChatGPT
 * Reads data from window.openai.toolOutput and displays interactive carousel
 */
export default function PortfolioWidget() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [viewedProjects, setViewedProjects] = useState<string[]>([]); // Track projects user views for contact form

  useEffect(() => {
    // Small delay to avoid skeleton flicker if data loads quickly
    const skeletonTimer = setTimeout(() => {
      setLoading(true);
    }, 200);

    // Read data from window.openai (injected by ChatGPT)
    const loadData = () => {
      if (window.openai?.toolOutput?.structuredContent?.projects) {
        const projectData = window.openai.toolOutput.structuredContent.projects;
        setProjects(projectData);
        clearTimeout(skeletonTimer);
        setLoading(false);
      }
    };

    // Initial load
    loadData();

    // Listen for updates (if tool called again)
    const handleUpdate = (event: Event) => {
      const customEvent = event as CustomEvent;
      if (customEvent.detail?.toolOutput?.structuredContent?.projects) {
        setProjects(customEvent.detail.toolOutput.structuredContent.projects);
        clearTimeout(skeletonTimer);
        setLoading(false);
      }
    };

    window.addEventListener('openai:set_globals', handleUpdate);

    return () => {
      clearTimeout(skeletonTimer);
      window.removeEventListener('openai:set_globals', handleUpdate);
    };
  }, []);

  const handleProjectClick = (project: Project) => {
    // Track viewed projects for contact form
    setViewedProjects((prev) => [...new Set([...prev, project.id])]);
    setSelectedProject(project);
  };

  const handleCloseDialog = () => {
    setSelectedProject(null);
  };

  // Loading state
  if (loading && projects.length === 0) {
    return <LoadingSkeleton />;
  }

  // Empty state
  if (!loading && projects.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="w-full py-8">
      <Carousel
        opts={{
          align: 'start',
          loop: true,
        }}
        className="w-full max-w-6xl mx-auto px-12"
      >
        <CarouselContent className="-ml-4">
          {projects.map((project) => (
            <CarouselItem
              key={project.id}
              className="pl-4 md:basis-1/2 lg:basis-1/3"
            >
              <ProjectCard
                project={project}
                onClick={() => handleProjectClick(project)}
              />
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>

      <ProjectDialog
        project={selectedProject}
        projectsViewed={viewedProjects}
        onClose={handleCloseDialog}
      />
    </div>
  );
}
