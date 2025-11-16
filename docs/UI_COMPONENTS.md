# UI Components: ChatGPT Portfolio App

**Framework**: React 19
**Styling**: Tailwind v4 + shadcn/ui
**Component Library**: Radix UI primitives

---

## Component Hierarchy

```
PortfolioWidget (main entry point)
├── LoadingSkeleton (while data loads)
├── EmptyState (if no projects)
└── Carousel (shadcn)
    ├── CarouselContent
    │   └── CarouselItem (forEach project)
    │       └── ProjectCard
    │           ├── Card (shadcn)
    │           │   ├── CardHeader
    │           │   │   ├── Image (project screenshot)
    │           │   │   └── CardTitle (project name)
    │           │   ├── CardContent
    │           │   │   ├── CardDescription (brief description)
    │           │   │   └── TechnologyBadges
    │           │   └── CardFooter
    │           │       └── Button (View Details)
    ├── CarouselPrevious (nav button)
    └── CarouselNext (nav button)

ProjectDialog (opened from ProjectCard click)
└── Dialog (shadcn)
    ├── DialogContent
    │   ├── DialogHeader
    │   │   ├── DialogTitle (project name)
    │   │   └── DialogClose (X button)
    │   ├── ProjectImage (larger version)
    │   ├── ProjectDetails
    │   │   ├── Category badge
    │   │   ├── Long description
    │   │   ├── Technology list (all, not truncated)
    │   │   └── External links (project_url)
    │   └── DialogFooter
    │       └── ContactFormTrigger (button)
    │           └── ContactForm (nested dialog)

ContactForm (nested inside ProjectDialog)
└── Dialog (shadcn)
    ├── DialogContent
    │   ├── DialogHeader
    │   │   └── DialogTitle ("Contact About This Project")
    │   ├── Form (React Hook Form + Zod)
    │   │   ├── FormField (name)
    │   │   │   ├── FormLabel
    │   │   │   ├── FormControl (Input)
    │   │   │   └── FormMessage (validation errors)
    │   │   ├── FormField (email)
    │   │   ├── FormField (phone)
    │   │   ├── FormField (organisation)
    │   │   └── FormField (comment)
    │   │       └── Textarea
    │   └── DialogFooter
    │       ├── Button (Cancel)
    │       └── Button (Submit, with loading spinner)
    └── SuccessMessage (toast or inline)
```

---

## Core Components

### PortfolioWidget

**File**: `src/client/widgets/PortfolioWidget.tsx`
**Purpose**: Main widget component, reads `window.openai.toolOutput` and renders carousel

**Props**: None (reads from window.openai)

**State**:
```typescript
const [projects, setProjects] = useState<Project[]>([]);
const [loading, setLoading] = useState(true);
const [viewedProjects, setViewedProjects] = useState<string[]>([]);
const [selectedProject, setSelectedProject] = useState<Project | null>(null);
```

**Key Responsibilities**:
- Read `window.openai.toolOutput.structuredContent.projects`
- Track which projects user has viewed (for contact form)
- Handle loading and empty states
- Render Carousel with ProjectCard components
- Open ProjectDialog when card clicked

**Example**:
```typescript
export default function PortfolioWidget() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewedProjects, setViewedProjects] = useState<string[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  useEffect(() => {
    // Read data from window.openai
    if (window.openai?.toolOutput?.structuredContent?.projects) {
      setProjects(window.openai.toolOutput.structuredContent.projects);
      setLoading(false);
    }

    // Listen for updates (if tool called again)
    const handleUpdate = (event: CustomEvent) => {
      if (event.detail?.toolOutput?.structuredContent?.projects) {
        setProjects(event.detail.toolOutput.structuredContent.projects);
        setLoading(false);
      }
    };

    window.addEventListener('openai:set_globals', handleUpdate as EventListener);
    return () => window.removeEventListener('openai:set_globals', handleUpdate as EventListener);
  }, []);

  const handleProjectClick = (project: Project) => {
    setViewedProjects(prev => [...new Set([...prev, project.id])]);
    setSelectedProject(project);
  };

  if (loading) return <LoadingSkeleton />;
  if (projects.length === 0) return <EmptyState />;

  return (
    <>
      <Carousel className="w-full max-w-5xl mx-auto">
        <CarouselContent>
          {projects.map((project) => (
            <CarouselItem key={project.id}>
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

      {selectedProject && (
        <ProjectDialog
          project={selectedProject}
          viewedProjects={viewedProjects}
          onClose={() => setSelectedProject(null)}
        />
      )}
    </>
  );
}
```

---

### ProjectCard

**File**: `src/client/components/ui/project-card.tsx`
**Purpose**: Display project in carousel (image, title, description, tech badges)

**Props**:
```typescript
interface ProjectCardProps {
  project: Project;
  onClick: () => void;
}
```

**Structure**:
```typescript
export function ProjectCard({ project, onClick }: ProjectCardProps) {
  return (
    <Card className="cursor-pointer hover:scale-[1.02] transition-transform">
      <CardHeader>
        {project.image_url && (
          <img
            src={project.image_url}
            alt={project.title}
            className="w-full h-48 object-cover rounded-t-lg"
            loading="lazy"
          />
        )}
        <CardTitle>{project.title}</CardTitle>
      </CardHeader>

      <CardContent>
        <CardDescription className="line-clamp-3">
          {project.description}
        </CardDescription>

        <div className="flex flex-wrap gap-2 mt-4">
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

      <CardFooter>
        <Button onClick={onClick} variant="default" className="w-full">
          View Details
        </Button>
      </CardFooter>
    </Card>
  );
}
```

**Styling Notes**:
- Image: 16:9 aspect ratio (h-48 on w-full)
- Description: `line-clamp-3` (max 3 lines with ellipsis)
- Tech badges: Show first 4, "+N more" for rest
- Hover effect: Slight scale (`hover:scale-[1.02]`)

---

### ProjectDialog

**File**: `src/client/components/ui/project-dialog.tsx`
**Purpose**: Full project details modal (larger image, full description, all tech, contact button)

**Props**:
```typescript
interface ProjectDialogProps {
  project: Project;
  viewedProjects: string[];
  onClose: () => void;
}
```

**Structure**:
```typescript
export function ProjectDialog({ project, viewedProjects, onClose }: ProjectDialogProps) {
  const [showContactForm, setShowContactForm] = useState(false);

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{project.title}</DialogTitle>
        </DialogHeader>

        {project.image_url && (
          <img
            src={project.image_url}
            alt={project.title}
            className="w-full h-64 object-cover rounded-lg"
          />
        )}

        <div className="space-y-4">
          <Badge variant="outline">{project.category}</Badge>

          <p className="text-sm text-muted-foreground">
            {project.long_description || project.description}
          </p>

          <div>
            <h4 className="font-semibold mb-2">Technologies</h4>
            <div className="flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <Badge key={tech} variant="secondary">
                  {tech}
                </Badge>
              ))}
            </div>
          </div>

          {project.project_url && (
            <a
              href={project.project_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline inline-flex items-center gap-2"
            >
              View Project <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>

        <DialogFooter>
          <Button
            onClick={() => setShowContactForm(true)}
            variant="default"
            className="w-full"
          >
            Contact About This Project
          </Button>
        </DialogFooter>

        {showContactForm && (
          <ContactForm
            projectId={project.id}
            projectTitle={project.title}
            viewedProjects={viewedProjects}
            onClose={() => setShowContactForm(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
```

**Layout Notes**:
- Max width: `max-w-3xl` (readable width)
- Max height: `max-h-[90vh]` with `overflow-y-auto` (scrollable on mobile)
- Image: Larger (h-64) than card version
- Technologies: All shown (not truncated)

---

### ContactForm

**File**: `src/client/components/ui/contact-form.tsx`
**Purpose**: Contact form with validation (name, email, phone, org, comment)

**Props**:
```typescript
interface ContactFormProps {
  projectId?: string;
  projectTitle?: string;
  viewedProjects: string[];
  onClose: () => void;
}
```

**Form Schema** (Zod):
```typescript
import { z } from 'zod';

const contactFormSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Invalid email address'),
  phone: z.string().regex(/^\+?[\d\s()-]+$/, 'Invalid phone format').optional().or(z.literal('')),
  organisation: z.string().max(100).optional().or(z.literal('')),
  comment: z.string().max(1000).optional().or(z.literal(''))
});

type ContactFormData = z.infer<typeof contactFormSchema>;
```

**Structure** (React Hook Form + Zod):
```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

export function ContactForm({ projectId, projectTitle, viewedProjects, onClose }: ContactFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const form = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      organisation: '',
      comment: ''
    }
  });

  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true);

    try {
      await window.openai.callTool('contact_about_project', {
        project_id: projectId,
        ...data,
        projects_viewed: viewedProjects
      });

      setSuccess(true);

      // Close after showing success message
      setTimeout(() => {
        onClose();
      }, 3000);
    } catch (error) {
      console.error('Failed to submit form:', error);
      form.setError('root', { message: 'Failed to submit. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <Dialog open={true} onOpenChange={onClose}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Message Sent!</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Thanks for your inquiry! I'll get back to you within 24 hours.
          </p>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            Contact About {projectTitle || 'This Project'}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name *</FormLabel>
                  <FormControl>
                    <Input placeholder="Your name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email *</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="your@email.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone</FormLabel>
                  <FormControl>
                    <Input type="tel" placeholder="+61 400 000 000" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="organisation"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Organisation</FormLabel>
                  <FormControl>
                    <Input placeholder="Company name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="comment"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Message</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Tell me about your project..."
                      rows={4}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {form.formState.errors.root && (
              <p className="text-sm text-destructive">
                {form.formState.errors.root.message}
              </p>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  'Send Message'
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
```

**Validation Behavior**:
- Name: Required, 2-100 chars
- Email: Required, valid format
- Phone: Optional, but if provided must match regex
- Organisation: Optional, max 100 chars
- Comment: Optional, max 1000 chars

**Submit Flow**:
1. Client-side validation with Zod
2. Call `window.openai.callTool('contact_about_project', ...)`
3. Show loading state (button disabled, spinner)
4. On success: Show success message for 3 seconds, then close
5. On error: Show error message below form

---

## Utility Components

### LoadingSkeleton

**Purpose**: Show while `window.openai.toolOutput` is loading

```typescript
export function LoadingSkeleton() {
  return (
    <div className="w-full max-w-5xl mx-auto">
      <div className="flex gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="w-full">
            <Skeleton className="h-48 w-full rounded-lg mb-4" />
            <Skeleton className="h-6 w-3/4 mb-2" />
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        ))}
      </div>
    </div>
  );
}
```

**When to show**: While `projects` array is empty AND `loading === true`

---

### EmptyState

**Purpose**: Show when no projects available

```typescript
export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <FolderOpen className="h-16 w-16 text-muted-foreground mb-4" />
      <h3 className="text-lg font-semibold mb-2">No Projects Available</h3>
      <p className="text-sm text-muted-foreground max-w-sm">
        It looks like there are no portfolio projects to display right now.
        Check back soon!
      </p>
    </div>
  );
}
```

**When to show**: When `projects.length === 0` AND `loading === false`

---

## shadcn/ui Components Used

### Install Commands

```bash
pnpm dlx shadcn@latest add button
pnpm dlx shadcn@latest add card
pnpm dlx shadcn@latest add carousel
pnpm dlx shadcn@latest add dialog
pnpm dlx shadcn@latest add form
pnpm dlx shadcn@latest add input
pnpm dlx shadcn@latest add label
pnpm dlx shadcn@latest add separator
pnpm dlx shadcn@latest add badge
pnpm dlx shadcn@latest add skeleton
pnpm dlx shadcn@latest add textarea
```

### Component Breakdown

**Button**:
- Variants: `default`, `outline`, `ghost`, `destructive`
- Sizes: `default`, `sm`, `lg`, `icon`
- Usage: "View Details", "Contact", "Submit", "Cancel"

**Card**:
- Parts: `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`
- Usage: ProjectCard container

**Carousel**:
- Parts: `Carousel`, `CarouselContent`, `CarouselItem`, `CarouselPrevious`, `CarouselNext`
- Engine: Embla Carousel (built-in)
- Usage: Project slideshow

**Dialog**:
- Parts: `Dialog`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter`, `DialogClose`
- Usage: ProjectDialog, ContactForm (nested dialogs)

**Form**:
- Parts: `Form`, `FormField`, `FormItem`, `FormLabel`, `FormControl`, `FormMessage`
- Integration: React Hook Form + Zod
- Usage: ContactForm validation

**Input**:
- Types: `text`, `email`, `tel`
- Usage: Form fields

**Textarea**:
- Usage: Comment field

**Badge**:
- Variants: `default`, `secondary`, `outline`, `destructive`
- Usage: Technology badges, category badge

**Skeleton**:
- Usage: Loading placeholders

**Separator**:
- Orientation: `horizontal`, `vertical`
- Usage: Optional (between sections in dialog)

---

## Styling Guidelines

### Semantic Colors (Tailwind v4)

✅ **Use**:
```typescript
className="bg-background text-foreground"
className="bg-primary text-primary-foreground"
className="bg-secondary text-secondary-foreground"
className="bg-muted text-muted-foreground"
className="bg-accent text-accent-foreground"
className="bg-card text-card-foreground"
className="bg-destructive text-destructive-foreground"
className="border-border"
```

❌ **Avoid**:
```typescript
className="bg-blue-500 text-white"        // Not theme-aware
className="bg-purple-600 text-gray-100"   // Breaks dark mode
```

### Responsive Design

**Mobile-First Approach**:
```typescript
className="w-full md:w-1/2 lg:w-1/3"
```

**Breakpoints** (Tailwind defaults):
- `sm`: 640px (mobile landscape)
- `md`: 768px (tablet)
- `lg`: 1024px (desktop)
- `xl`: 1280px (large desktop)

**Carousel Responsive**:
- Mobile (< 768px): 1 card visible
- Tablet (768-1024px): 2 cards visible
- Desktop (>= 1024px): 3 cards visible

**Dialog Responsive**:
- Mobile: Full width (`w-full`)
- Desktop: Max width (`max-w-3xl` for ProjectDialog, `max-w-md` for ContactForm)

### Animations

**Hover Effects**:
```typescript
className="hover:scale-[1.02] transition-transform duration-200"
```

**Loading Spinner** (Button):
```typescript
<Loader2 className="mr-2 h-4 w-4 animate-spin" />
```

**Fade In**:
```typescript
className="animate-in fade-in duration-300"
```

**Dialog Animation** (built into shadcn Dialog):
- Fade in + scale from 95% to 100%
- Backdrop fade in

---

## TypeScript Types

### Project

```typescript
interface Project {
  id: string;
  title: string;
  description: string;
  long_description?: string;
  category: string;
  image_url?: string;
  project_url?: string;
  technologies: string[];  // Parsed from JSON
  featured: boolean;
  created_at: number;
}
```

### window.openai

```typescript
declare global {
  interface Window {
    openai: {
      toolOutput: {
        structuredContent: {
          projects: Project[];
        };
      };
      callTool: (name: string, params: any) => Promise<any>;
    };
  }
}
```

### Contact Form Data

```typescript
interface ContactFormData {
  name: string;
  email: string;
  phone?: string;
  organisation?: string;
  comment?: string;
}

interface ContactFormSubmission extends ContactFormData {
  project_id?: string;
  projects_viewed: string[];
}
```

---

## Accessibility

### Keyboard Navigation

- All interactive elements focusable with Tab
- Dialog closes with Escape key
- Carousel navigable with arrow keys (Embla default)
- Form submission with Enter key

### ARIA Labels

**Dialog**:
```typescript
<Dialog>
  <DialogContent aria-describedby="project-description">
    <DialogTitle id="project-title">{project.title}</DialogTitle>
    <p id="project-description">{project.description}</p>
  </DialogContent>
</Dialog>
```

**Form Fields**:
```typescript
<FormField
  control={form.control}
  name="email"
  render={({ field }) => (
    <FormItem>
      <FormLabel htmlFor="email">Email *</FormLabel>
      <FormControl>
        <Input
          id="email"
          type="email"
          aria-required="true"
          aria-invalid={!!form.formState.errors.email}
          {...field}
        />
      </FormControl>
      <FormMessage role="alert" />
    </FormItem>
  )}
/>
```

### Color Contrast

- Semantic colors meet WCAG AA standards
- Text on background: ≥ 4.5:1 contrast ratio
- Large text (≥ 18px): ≥ 3:1 contrast ratio

### Focus States

- Visible focus ring on all interactive elements
- Default: `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`

---

## Performance Optimizations

### Image Lazy Loading

```typescript
<img
  src={project.image_url}
  alt={project.title}
  loading="lazy"  // Native lazy loading
  className="w-full h-48 object-cover"
/>
```

### Code Splitting

Vite automatically code-splits by route. For widget:

```typescript
// vite.config.ts
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: './src/client/main.tsx',
        widget: './src/client/widgets/portfolio.html'
      }
    }
  }
});
```

### Carousel Performance

- Embla Carousel is lightweight (< 10KB gzipped)
- Only renders visible slides (+ 1 adjacent for smooth scroll)
- Hardware-accelerated transforms

---

## Testing Checklist

### Component Tests

- [ ] PortfolioWidget renders with mock data
- [ ] LoadingSkeleton shows while loading
- [ ] EmptyState shows when no projects
- [ ] ProjectCard displays all project fields
- [ ] ProjectCard hover effect works
- [ ] ProjectDialog opens on card click
- [ ] ProjectDialog shows full project details
- [ ] ContactForm validates required fields
- [ ] ContactForm shows errors on invalid input
- [ ] ContactForm submits successfully
- [ ] ContactForm shows success message

### Integration Tests

- [ ] Widget reads window.openai.toolOutput
- [ ] Widget updates when toolOutput changes
- [ ] Carousel navigation works (prev/next)
- [ ] Carousel swipe works on mobile
- [ ] Dialog closes on Escape/outside click
- [ ] Form submits via window.openai.callTool
- [ ] Viewed projects tracked correctly

### Visual Tests

- [ ] Layout responsive at 320px, 768px, 1024px
- [ ] Images load correctly (or show fallback)
- [ ] Dark mode styles apply correctly
- [ ] Light mode styles apply correctly
- [ ] Animations smooth (no janky transitions)
- [ ] Loading states don't flicker

---

**Last Updated**: November 2025
