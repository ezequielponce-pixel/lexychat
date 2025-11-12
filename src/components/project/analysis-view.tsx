'use client';

import { useState } from 'react';
import { Bot, Loader2, Sparkles, Download } from 'lucide-react';
import type { Project } from '@/lib/types';
import { revalidateProjectPath } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { analyzeConsolidatedChat } from '@/ai/flows/analyze-consolidated-chat';
import { doc, serverTimestamp } from 'firebase/firestore';
import { useFirestore, useUser, updateDocumentNonBlocking } from '@/firebase';

type AnalysisViewProps = {
  project: Project;
};

export function AnalysisView({ project }: AnalysisViewProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(project.analysisResult || null);
  const { toast } = useToast();
  const firestore = useFirestore();
  const { user } = useUser();

  const getConsolidatedChat = () => {
    let consolidated = project.originalChat;
    project.transcriptions.forEach(item => {
        const placeholder = `<${item.id}>`;
        const transcriptionText = `[Transcripción de audio: ${item.text || '...'}]`;
        consolidated = consolidated.replace(placeholder, transcriptionText);
    });
    return consolidated;
  }

  const handleAnalysis = async () => {
    if (!user) {
      toast({ variant: 'destructive', title: 'Not authenticated' });
      return;
    }
    setIsLoading(true);
    try {
      const consolidatedChat = getConsolidatedChat();
      const result = await analyzeConsolidatedChat({ consolidatedChat });
      const newAnalysisResult = result.analysisResult;
      
      const projectRef = doc(firestore, 'users', user.uid, 'chatProjects', project.id);
      updateDocumentNonBlocking(projectRef, {
        analysisResult: newAnalysisResult,
        updatedAt: serverTimestamp(),
      });
      
      setAnalysisResult(newAnalysisResult);
      await revalidateProjectPath(project.id);
      
      toast({
        title: 'Analysis Complete',
        description: 'The AI has finished analyzing the chat.',
      });
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: 'Could not get analysis from AI.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (!analysisResult) return;
    const blob = new Blob([analysisResult], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${project.name.replace(/\s+/g, '_')}_analisis_IA.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 font-headline">
            <Bot />
            AI Analysis
          </CardTitle>
          {analysisResult && (
            <Button variant="outline" size="sm" onClick={handleDownload}>
                <Download className="mr-2 h-4 w-4" />
                Download TXT
            </Button>
          )}
        </div>
        <CardDescription>
          Analyze the consolidated chat for key topics and legal insights.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {analysisResult ? (
          <Alert>
            <Sparkles className="h-4 w-4" />
            <AlertTitle>Analysis Result</AlertTitle>
            <AlertDescription>
              <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
                  {analysisResult}
              </div>
            </AlertDescription>
          </Alert>
        ) : (
          <div className="text-center text-sm text-muted-foreground py-4">
            <p>No analysis has been performed yet.</p>
          </div>
        )}
        <Button onClick={handleAnalysis} disabled={isLoading} className="mt-4 w-full">
          {isLoading ? (
            <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyzing...</>
          ) : analysisResult ? (
            'Re-run AI Analysis'
          ) : (
            'Run AI Analysis'
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
