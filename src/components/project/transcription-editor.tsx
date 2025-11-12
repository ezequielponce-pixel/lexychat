'use client';

import { useState, useRef } from 'react';
import { Mic, Loader2, UploadCloud, CheckCircle } from 'lucide-react';
import type { Project, TranscriptionItem } from '@/lib/types';
import { revalidateProjectPath } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useUser, updateDocumentNonBlocking } from '@/firebase';
import { doc, serverTimestamp } from 'firebase/firestore';
import { transcribeAudio } from '@/ai/flows/transcribe-audio';

type TranscriptionEditorProps = {
  project: Project;
};

type TranscriptionState = {
  isTranscribing: boolean;
  isUploaded: boolean;
};

export function TranscriptionEditor({ project }: TranscriptionEditorProps) {
  const [transcriptions, setTranscriptions] = useState<TranscriptionItem[]>(project.transcriptions || []);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();
  const firestore = useFirestore();
  const { user } = useUser();
  const fileInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [transcriptionStates, setTranscriptionStates] = useState<Record<string, TranscriptionState>>(
    Object.fromEntries(project.transcriptions.map(item => [item.id, { isTranscribing: false, isUploaded: false }]))
  );

  const handleTextChange = (id: string, text: string) => {
    setTranscriptions(current =>
      current.map(item => (item.id === id ? { ...item, text } : item))
    );
  };

  const handleFileSelectAndTranscribe = async (id: string, file: File) => {
    if (!file) return;

    // Allow .opus files and other common audio formats even if MIME type is not perfect
    const allowedExtensions = ['.opus', '.mp3', '.wav', '.m4a', '.ogg'];
    const fileExtension = file.name.substring(file.name.lastIndexOf('.'));
    const isValidAudio = file.type.startsWith('audio/') || allowedExtensions.includes(fileExtension);

    if (!isValidAudio) {
        toast({
            variant: 'destructive',
            title: 'Invalid File Type',
            description: 'Please select a valid audio file (e.g., .opus, .mp3, .wav).',
        });
        return;
    }

    setTranscriptionStates(prev => ({ ...prev, [id]: { isUploaded: true, isTranscribing: true } }));

    try {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = async () => {
            const audioDataUri = reader.result as string;
            
            const result = await transcribeAudio({ audioDataUri });
            const transcribedText = result.transcribedText;

            handleTextChange(id, transcribedText);
            toast({
                title: 'Transcription Complete',
                description: `Audio file has been transcribed successfully.`,
            });
        };
        reader.onerror = (error) => {
            throw new Error("Error reading file: " + error);
        }
    } catch (error) {
        console.error("Transcription failed", error);
        toast({
            variant: 'destructive',
            title: 'Transcription Failed',
            description: 'Could not transcribe the audio file.',
        });
        handleTextChange(id, "(Transcription failed. Please try again or enter manually.)");
    } finally {
        setTranscriptionStates(prev => ({ ...prev, [id]: { ...prev[id], isTranscribing: false } }));
    }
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
          Upload an audio file for each item to transcribe it automatically, or enter the text manually.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {transcriptions.map((item, index) => (
          <div key={item.id} className="space-y-2">
            <Label htmlFor={item.id}>Audio File #{index + 1} ({item.id})</Label>
            <div className="flex gap-2 items-start">
              <Textarea
                id={item.id}
                value={item.text}
                onChange={(e) => handleTextChange(item.id, e.target.value)}
                placeholder={
                    transcriptionStates[item.id]?.isTranscribing 
                    ? "Transcribing audio..." 
                    : "Upload an audio file or enter transcription manually."
                }
                className="min-h-[80px] flex-grow"
                disabled={transcriptionStates[item.id]?.isTranscribing}
              />
               <input
                type="file"
                ref={el => fileInputRefs.current[index] = el}
                onChange={(e) => e.target.files && handleFileSelectAndTranscribe(item.id, e.target.files[0])}
                className="hidden"
                accept="audio/*,.opus"
                />
              <Button
                variant="outline"
                size="icon"
                className='h-full w-20 flex-col gap-1 text-xs px-2'
                onClick={() => fileInputRefs.current[index]?.click()}
                disabled={transcriptionStates[item.id]?.isTranscribing}
                >
                {transcriptionStates[item.id]?.isTranscribing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                ) : transcriptionStates[item.id]?.isUploaded ? (
                    <>
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span>Uploaded</span>
                    </>
                ) : (
                    <>
                        <UploadCloud className="h-4 w-4" />
                        <span>Upload</span>
                    </>
                )}
                </Button>
            </div>
          </div>
        ))}
        <Button onClick={handleSave} disabled={isSaving} className="w-full">
            {isSaving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</> : 'Save Transcriptions'}
        </Button>
      </CardContent>
    </Card>
  );
}
