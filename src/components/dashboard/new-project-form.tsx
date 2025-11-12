'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useFirestore, useUser, addDocumentNonBlocking } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';
import { revalidateDashboard } from '@/lib/actions';

const formSchema = z.object({
  name: z.string().min(3, { message: 'Project name must be at least 3 characters.' }),
});

export function NewProjectForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [isCreating, setIsCreating] = useState(false);
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
    },
  });

  async function createProject(name: string): Promise<string | null> {
    if (!user) {
      throw new Error('User not authenticated.');
    }
  
    const projectData = {
      userId: user.uid,
      name,
      fileName: 'Audio-based Project',
      originalChat: '',
      transcriptions: [],
      analysisResult: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
  
    const projectRef = await addDocumentNonBlocking(collection(firestore, 'users', user.uid, 'chatProjects'), projectData);
    if (!projectRef) return null;

    await revalidateDashboard();
    return projectRef.id;
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user && !isUserLoading) {
        toast({
            variant: 'destructive',
            title: 'Authentication Error',
            description: 'You must be logged in to create a project.',
        });
        return;
    }

    setIsCreating(true);
    try {
      const projectId = await createProject(values.name);
      if (projectId) {
        toast({
          title: 'Project Created',
          description: `Successfully created project: ${values.name}`,
        });
        router.push(`/dashboard/project/${projectId}`);
      } else {
        throw new Error('Failed to get project ID from server.');
      }
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error Creating Project',
        description: error.message || 'An unexpected error occurred.',
      });
       setIsCreating(false);
    }
  }

  return (
     <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <fieldset disabled={isCreating} className="space-y-6">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Project Name</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Case #123 Analysis" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button type="submit" className="w-full" disabled={isCreating || isUserLoading}>
              Create Project
          </Button>
        </fieldset>
         {isCreating && (
          <div className="flex items-center justify-center gap-2 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
            <p>Creating your project, please wait...</p>
          </div>
        )}
      </form>
    </Form>
  );
}
