import type { Project } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { FileText } from 'lucide-react';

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

  return (
    <Card className="h-[600px] flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline">
            <FileText />
            Consolidated Chat
        </CardTitle>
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
