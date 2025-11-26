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
  const [maxHeight, setMaxHeight] = useState<number | null>(null);
  const [displayMode, setDisplayMode] = useState<string>('inline');

  useEffect(() => {
    console.log('[PortfolioWidget] Initializing...');
    console.log('[PortfolioWidget] window.openai:', window.openai);

    // Read maxHeight constraint from ChatGPT
    if (window.openai?.maxHeight) {
      console.log('[PortfolioWidget] maxHeight:', window.openai.maxHeight);
      setMaxHeight(window.openai.maxHeight);
    }

    // Read initial displayMode
    if (window.openai?.displayMode) {
      console.log('[PortfolioWidget] displayMode:', window.openai.displayMode);
      setDisplayMode(window.openai.displayMode);
    }

    // Read data from window.openai (injected by ChatGPT)
    // ChatGPT passes structuredContent directly as toolOutput (not nested)
    const loadData = () => {
      console.log('[PortfolioWidget] Attempting to load data...');
      console.log('[PortfolioWidget] toolOutput:', window.openai?.toolOutput);

      // Try direct path first (ChatGPT passes structuredContent as toolOutput)
      const projects = window.openai?.toolOutput?.projects;
      // Fallback to nested path (in case it changes)
      const projectsFallback = window.openai?.toolOutput?.structuredContent?.projects;

      const projectData = projects || projectsFallback;

      if (projectData) {
        console.log('[PortfolioWidget] Data loaded:', projectData);
        setProjects(projectData);
        setLoading(false);
      } else {
        console.warn('[PortfolioWidget] No data available yet');
      }
    };

    // Try loading immediately
    loadData();

    // Also try after a short delay (ChatGPT might inject data after widget loads)
    const delayedLoad = setTimeout(loadData, 500);
    const secondDelayedLoad = setTimeout(loadData, 1000);

    // Listen for updates (if tool called again)
    // OpenAI SDK event structure: event.detail.globals.toolOutput (not event.detail.toolOutput)
    const handleUpdate = (event: Event) => {
      console.log('[PortfolioWidget] Received openai:set_globals event');
      const customEvent = event as CustomEvent;
      const globals = customEvent.detail?.globals;
      console.log('[PortfolioWidget] Event globals:', globals);

      // Update maxHeight if changed
      if (globals?.maxHeight !== undefined) {
        console.log('[PortfolioWidget] maxHeight updated:', globals.maxHeight);
        setMaxHeight(globals.maxHeight);
      }

      // Update displayMode if changed
      if (globals?.displayMode !== undefined) {
        console.log('[PortfolioWidget] displayMode updated:', globals.displayMode);
        setDisplayMode(globals.displayMode);
      }

      // Correct path per OpenAI SDK: event.detail.globals.toolOutput
      const toolOutput = globals?.toolOutput;
      if (toolOutput) {
        console.log('[PortfolioWidget] toolOutput from event:', toolOutput);
        const projectData = toolOutput.projects;
        if (projectData) {
          console.log('[PortfolioWidget] Event data loaded:', projectData);
          setProjects(projectData);
          setLoading(false);
        }
      }
    };

    window.addEventListener('openai:set_globals', handleUpdate);

    return () => {
      clearTimeout(delayedLoad);
      clearTimeout(secondDelayedLoad);
      window.removeEventListener('openai:set_globals', handleUpdate);
    };
  }, []);

  const handleProjectClick = async (project: Project) => {
    // Track viewed projects for contact form
    setViewedProjects((prev) => [...new Set([...prev, project.id])]);

    // Request fullscreen mode for better viewing experience
    if (displayMode !== 'fullscreen' && window.openai?.requestDisplayMode) {
      try {
        console.log('[PortfolioWidget] Requesting fullscreen mode...');
        const granted = await window.openai.requestDisplayMode({ mode: 'fullscreen' });
        console.log('[PortfolioWidget] Display mode granted:', granted);
      } catch (err) {
        console.warn('[PortfolioWidget] Failed to request fullscreen:', err);
      }
    }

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
    <div
      className="w-full py-2 overflow-hidden"
      style={maxHeight ? { maxHeight: `${maxHeight}px` } : undefined}
    >
      <Carousel
        opts={{
          align: 'start',
          loop: true,
        }}
        className="w-full max-w-5xl mx-auto px-2"
      >
        <CarouselContent className="-ml-3">
          {projects.map((project) => (
            <CarouselItem
              key={project.id}
              className="pl-3 basis-1/2 lg:basis-1/3"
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
