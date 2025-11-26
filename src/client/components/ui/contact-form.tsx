import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { contactFormSchema, type ContactFormData } from '@/lib/db/schema';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/client/components/ui/form';
import { Input } from '@/client/components/ui/input';
import { Textarea } from '@/client/components/ui/textarea';
import { Button } from '@/client/components/ui/button';
import { Loader2 } from 'lucide-react';

interface ContactFormProps {
  projectId?: string;
  projectTitle?: string;
  projectsViewed: string[];
  onSuccess?: () => void;
  onError?: (error: string) => void;
}

/**
 * ContactForm - Form component for contacting about a project
 * Integrates with window.openai.callTool to send data via MCP
 */
export function ContactForm({
  projectId,
  projectTitle,
  projectsViewed,
  onSuccess,
  onError,
}: ContactFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const form = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      project_id: projectId || '',
      name: '',
      email: '',
      phone: '',
      organisation: '',
      comment: '',
      projects_viewed: projectsViewed,
    },
  });

  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true);
    setSubmitStatus('idle');
    setErrorMessage('');

    try {
      // Call direct API endpoint (bypasses MCP callTool which has issues)
      const apiBase = import.meta.env.PROD
        ? 'https://chatgpt-portfolio-app-production.webfonts.workers.dev'
        : '';

      const response = await fetch(`${apiBase}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = (await response.json()) as { success: boolean; error?: string; message?: string };

      if (!response.ok || !result.success) {
        throw new Error(result.error || result.message || 'Failed to submit contact form');
      }

      // Success!
      setSubmitStatus('success');
      form.reset();
      onSuccess?.();

      // Close form after 3 seconds
      setTimeout(() => {
        setSubmitStatus('idle');
      }, 3000);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'An unknown error occurred';
      setSubmitStatus('error');
      setErrorMessage(message);
      onError?.(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">
              Contact{projectTitle ? ` About ${projectTitle}` : ' Me'}
            </h3>
            <p className="text-sm text-muted-foreground">
              Fill out the form below and I'll get back to you soon.
            </p>
          </div>

          {/* Name */}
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

          {/* Email */}
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email *</FormLabel>
                <FormControl>
                  <Input type="email" placeholder="you@example.com" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Phone */}
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Phone</FormLabel>
                <FormControl>
                  <Input type="tel" placeholder="+61 400 000 000" {...field} />
                </FormControl>
                <FormDescription>Optional - include country code if international</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Organisation */}
          <FormField
            control={form.control}
            name="organisation"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Organisation</FormLabel>
                <FormControl>
                  <Input placeholder="Your company or organisation" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Comment */}
          <FormField
            control={form.control}
            name="comment"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Message</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Tell me about your project or inquiry..."
                    className="min-h-[100px]"
                    {...field}
                  />
                </FormControl>
                <FormDescription>Max 1000 characters</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Success Message */}
          {submitStatus === 'success' && (
            <div className="rounded-md bg-primary/10 p-4 text-sm text-primary">
              ✓ Thank you! Your message has been sent successfully.
            </div>
          )}

          {/* Error Message */}
          {submitStatus === 'error' && (
            <div className="rounded-md bg-destructive/10 p-4 text-sm text-destructive">
              ✗ {errorMessage}
            </div>
          )}

          {/* Submit Button */}
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Sending...
              </>
            ) : (
              'Send Message'
            )}
          </Button>
        </form>
      </Form>
    </div>
  );
}
