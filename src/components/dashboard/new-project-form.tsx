'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2, UploadCloud } from 'lucide-react';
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
import { mockChat } from '@/lib/mock-data';
import type { TranscriptionItem } from '@/lib/types';
import { revalidateDashboard } from '@/lib/actions';

const formSchema = z.object({
  name: z.string().min(3, { message: 'Project name must be at least 3 characters.' }),
});

export function NewProjectForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [isCreating, setIsCreating] = useState(false);
  const [fileSelected, setFileSelected] = useState(false);
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
    },
  });

  const handleSimulatedUpload = () => {
    setFileSelected(true);
    toast({
      title: "File 'backup.txt' selected",
      description: "This is a simulated file selection from Google Drive.",
    });
  };

  async function createProject(name: string): Promise<string | null> {
    if (!user) {
      throw new Error('User not authenticated.');
    }
  
    const originalChat = mockChat;
    const audioPlaceholders = [...originalChat.matchAll(/<(.*?-AUDIO-.*?\.opus)>/g)];
    const transcriptions: TranscriptionItem[] = audioPlaceholders.map(match => ({
      id: match[1],
      text: '',
    }));
    
    let chatWithPlaceholders = originalChat;
    audioPlaceholders.forEach(match => {
      chatWithPlaceholders = chatWithPlaceholders.replace(match[0], `<${match[1]}>`);
    });
  
    const projectData = {
      userId: user.uid,
      name,
      originalChat: chatWithPlaceholders,
      transcriptions,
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
    if (!fileSelected) {
      toast({
        variant: 'destructive',
        title: 'No file selected',
        description: 'Please select a chat file to upload.',
      });
      return;
    }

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
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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
        
        <div className="space-y-2">
            <FormLabel>Chat Backup File</FormLabel>
            <Button type="button" variant="outline" className="w-full" onClick={handleSimulatedUpload}>
                <UploadCloud className="mr-2 h-4 w-4" />
                {fileSelected ? "WhatsApp-Chat.txt" : "Select file from Google Drive (Simulated)"}
            </Button>
        </div>

        <Button type="submit" className="w-full" disabled={isCreating || isUserLoading}>
          {isCreating ? (
            <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating...</>
          ) : (
            'Create Project'
          )}
        </Button>
      </form>
    </Form>
  );
}
