'use client';

import { useState, useRef } from 'react';
import { Mic, Loader2, UploadCloud, PlusCircle } from 'lucide-react';
import type { Project, TranscriptionItem } from '@/lib/types';
import { revalidateProjectPath } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useUser, updateDocumentNonBlocking } from '@/firebase';
import { doc, serverTimestamp } from 'firebase/firestore';
import { transcribeAudio } from '@/ai/flows/transcribe-audio';
import { format } from 'date-fns';

type TranscriptionEditorProps = {
  project: Project;
};

export function TranscriptionEditor({ project }: TranscriptionEditorProps) {
  const [isTranscribing, setIsTranscribing] = useState(false);
  const { toast } = useToast();
  const firestore = useFirestore();
  const { user } = useUser();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileSelectAndTranscribe = async (file: File) => {
    if (!file) return;
    if (!user) {
        toast({ variant: 'destructive', title: 'Not authenticated' });
        return;
    }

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

    setIsTranscribing(true);

    try {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = async () => {
            const audioDataUri = reader.result as string;
            
            const result = await transcribeAudio({ audioDataUri });
            const transcribedText = result.transcribedText;
            const newTranscriptionId = `TRANSCRIPTION_${Date.now()}`;
            const timestamp = new Date();

            const newTranscriptionItem: TranscriptionItem = {
              id: newTranscriptionId,
              text: transcribedText,
            };

            const newChatMessage = `${format(timestamp, 'dd/MM/yy, HH:mm')} - Transcribed Audio: ${transcribedText}\n`;
            
            const updatedTranscriptions = [...(project.transcriptions || []), newTranscriptionItem];
            const updatedChat = `${project.originalChat}${newChatMessage}`;

            const projectRef = doc(firestore, 'users', user.uid, 'chatProjects', project.id);
            updateDocumentNonBlocking(projectRef, {
              transcriptions: updatedTranscriptions,
              originalChat: updatedChat,
              updatedAt: serverTimestamp(),
            });

            await revalidateProjectPath(project.id);
            
            toast({
                title: 'Transcription Complete',
                description: `Audio file has been transcribed and added to the chat.`,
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
    } finally {
        setIsTranscribing(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline"><Mic />Audio Transcription</CardTitle>
        <CardDescription>
          Add an audio file to transcribe it and add it to the chat history.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => e.target.files && handleFileSelectAndTranscribe(e.target.files[0])}
            className="hidden"
            accept="audio/*,.opus"
        />
        <Button 
            onClick={() => fileInputRef.current?.click()}
            disabled={isTranscribing} 
            className="w-full"
        >
            {isTranscribing ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Transcribing...</>
            ) : (
                <><PlusCircle className="mr-2 h-4 w-4" /> Add & Transcribe Audio</>
            )}
        </Button>
      </CardContent>
    </Card>
  );
}
