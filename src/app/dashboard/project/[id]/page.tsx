'use client';

import React from 'react';
import { doc } from 'firebase/firestore';
import { useDoc, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import type { Project } from '@/lib/types';
import { TranscriptionEditor } from '@/components/project/transcription-editor';
import { ChatView } from '@/components/project/chat-view';
import { AnalysisView } from '@/components/project/analysis-view';
import { Progress } from '@/components/ui/progress';

export default function ProjectPage({ params }: { params: { id: string } }) {
  const { user } = useUser();
  const firestore = useFirestore();
  const resolvedParams = React.use(params);

  const projectRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'users', user.uid, 'chatProjects', resolvedParams.id);
  }, [firestore, user, resolvedParams.id]);

  const { data: project, isLoading } = useDoc<Omit<Project, 'id'>>(projectRef);
  const [progress, setProgress] = React.useState(0);

  React.useEffect(() => {
    if (isLoading) {
      setProgress(0);
      const timer = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 95) {
            clearInterval(timer);
            return prev;
          }
          return prev + 5;
        });
      }, 100);
      return () => clearInterval(timer);
    } else {
      setProgress(100);
    }
  }, [isLoading]);

  if (isLoading || !project) {
    return (
      <div className="flex flex-col h-screen w-full items-center justify-center gap-4">
        <p className="text-muted-foreground">Loading Project...</p>
        <Progress value={progress} className="w-1/4" />
      </div>
    );
  }


  if (!project && !isLoading) {
    return <div className="text-center">Project not found.</div>;
  }

  const fullProject = { ...project, id: resolvedParams.id } as Project;

  return (
    <div className="mx-auto grid max-w-6xl flex-1 auto-rows-max gap-4">
      <div className="flex items-center gap-4">
        <h1 className="font-headline flex-1 shrink-0 whitespace-nowrap text-xl font-semibold tracking-tight sm:grow-0">
          {project.name}
        </h1>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <div className="lg:col-span-4 flex flex-col gap-4">
          <ChatView project={fullProject} />
        </div>
        <div className="lg:col-span-3 flex flex-col gap-4">
          <TranscriptionEditor project={fullProject} />
          <AnalysisView project={fullProject} />
        </div>
      </div>
    </div>
  );
}
