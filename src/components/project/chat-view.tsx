'use client';

import type { Project } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { FileText, Download, Inbox } from 'lucide-react';
import { Button } from '../ui/button';

type ChatViewProps = {
  project: Project;
};

export function ChatView({ project }: ChatViewProps) {
  const chatContent = project.originalChat || '';

  const handleDownload = () => {
    if (!chatContent) return;
    const blob = new Blob([chatContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${project.name.replace(/\s+/g, '_')}_consolidado.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <Card className="h-[600px] flex flex-col">
      <CardHeader>
        <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 font-headline">
                <FileText />
                Consolidated Chat
            </CardTitle>
            {chatContent && (
              <Button variant="outline" size="sm" onClick={handleDownload}>
                  <Download className="mr-2 h-4 w-4" />
                  Download TXT
              </Button>
            )}
        </div>
        <CardDescription>
          This chat history is built from your transcribed audio files.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-grow min-h-0">
        {chatContent ? (
            <ScrollArea className="h-full rounded-md border p-4 font-mono text-sm">
            <div className="whitespace-pre-wrap">
                {chatContent}
            </div>
            </ScrollArea>
        ) : (
            <div className="flex h-full flex-col items-center justify-center rounded-md border border-dashed">
                <Inbox className="h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">Chat is Empty</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                    Transcribe an audio file to start building the chat history.
                </p>
            </div>
        )}
      </CardContent>
    </Card>
  );
}
