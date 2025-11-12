'use client';

import { doc } from 'firebase/firestore';
import { useDoc, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import type { Project } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { TranscriptionEditor } from '@/components/project/transcription-editor';
import { ChatView } from '@/components/project/chat-view';
import { AnalysisView } from '@/components/project/analysis-view';
import React from 'react';

export default function ProjectPage({ params }: { params: { id: string } }) {
  const { user } = useUser();
  const firestore = useFirestore();
  const resolvedParams = React.use(params);

  const projectRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'users', user.uid, 'chatProjects', resolvedParams.id);
  }, [firestore, user, resolvedParams.id]);

  const { data: project, isLoading } = useDoc<Omit<Project, 'id'>>(projectRef);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!project) {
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
