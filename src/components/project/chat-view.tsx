'use client';

import type { Project } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { FileText, Download } from 'lucide-react';
import { Button } from '../ui/button';

type ChatViewProps = {
  project: Project;
};

export function ChatView({ project }: ChatViewProps) {
  const getConsolidatedChat = () => {
    let consolidated = project.originalChat;
    project.transcriptions?.forEach(item => {
        const placeholder = `<${item.id}>`;
        const transcriptionText = `[Transcripción de audio: ${item.text || '...'}]`;
        consolidated = consolidated.replace(placeholder, transcriptionText);
    });
    return consolidated;
  }
  
  const chatContent = getConsolidatedChat();

  const handleDownload = () => {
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
            <Button variant="outline" size="sm" onClick={handleDownload}>
                <Download className="mr-2 h-4 w-4" />
                Download TXT
            </Button>
        </div>
        <CardDescription>
          The original chat with audio transcriptions included.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-grow min-h-0">
        <ScrollArea className="h-full rounded-md border p-4 font-mono text-sm">
           <div className="whitespace-pre-wrap">
            {chatContent}
           </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
