'use client';

import { useState } from 'react';
import { Mic } from 'lucide-react';
import type { Project, TranscriptionItem } from '@/lib/types';
import { revalidateProjectPath } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { useFirestore, useUser, updateDocumentNonBlocking } from '@/firebase';
import { doc, serverTimestamp } from 'firebase/firestore';

type TranscriptionEditorProps = {
  project: Project;
};

export function TranscriptionEditor({ project }: TranscriptionEditorProps) {
  const [transcriptions, setTranscriptions] = useState<TranscriptionItem[]>(project.transcriptions || []);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();
  const firestore = useFirestore();
  const { user } = useUser();

  const handleTextChange = (id: string, text: string) => {
    setTranscriptions(current =>
      current.map(item => (item.id === id ? { ...item, text } : item))
    );
  };

  const handleSave = async () => {
    if (!user) {
      toast({ variant: 'destructive', title: 'Not authenticated' });
      return;
    }
    setIsSaving(true);
    try {
      const projectRef = doc(firestore, 'users', user.uid, 'chatProjects', project.id);
      updateDocumentNonBlocking(projectRef, {
        transcriptions,
        updatedAt: serverTimestamp(),
      });
      await revalidateProjectPath(project.id);
      toast({
        title: 'Transcriptions Saved',
        description: 'Your changes have been saved successfully.',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Save Failed',
        description: 'Could not save transcriptions.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (!project.transcriptions || project.transcriptions.length === 0) {
    return (
        <Card>
            <CardHeader>
                 <CardTitle className="flex items-center gap-2 font-headline"><Mic />Audio Transcription</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-muted-foreground">No audio files found in this chat to transcribe.</p>
            </CardContent>
        </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline"><Mic />Audio Transcription</CardTitle>
        <CardDescription>
          Simulate audio transcription by filling in the text for each audio file.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {transcriptions.map((item, index) => (
          <div key={item.id} className="space-y-2">
            <Label htmlFor={item.id}>Audio File #{index + 1} ({item.id})</Label>
            <Textarea
              id={item.id}
              value={item.text}
              onChange={(e) => handleTextChange(item.id, e.target.value)}
              placeholder={`Enter transcription for audio file ${index + 1}...`}
              className="min-h-[60px]"
            />
          </div>
        ))}
        <Button onClick={handleSave} disabled={isSaving} className="w-full">
            {isSaving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</> : 'Save Transcriptions'}
        </Button>
      </CardContent>
    </Card>
  );
}
