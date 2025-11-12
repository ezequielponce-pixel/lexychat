'use client';

import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Project } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { TranscriptionEditor } from '@/components/project/transcription-editor';
import { ChatView } from '@/components/project/chat-view';
import { AnalysisView } from '@/components/project/analysis-view';

export default function ProjectPage({ params }: { params: { id: string } }) {
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'projects', params.id), (doc) => {
      if (doc.exists()) {
        setProject({ id: doc.id, ...doc.data() } as Project);
      } else {
        // Handle not found
        console.error('Project not found');
      }
      setLoading(false);
    });

    return () => unsub();
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!project) {
    return <div className="text-center">Project not found.</div>;
  }

  return (
    <div className="mx-auto grid max-w-6xl flex-1 auto-rows-max gap-4">
      <div className="flex items-center gap-4">
        <h1 className="font-headline flex-1 shrink-0 whitespace-nowrap text-xl font-semibold tracking-tight sm:grow-0">
          {project.name}
        </h1>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <div className="lg:col-span-4 flex flex-col gap-4">
          <ChatView project={project} />
        </div>
        <div className="lg:col-span-3 flex flex-col gap-4">
          <TranscriptionEditor project={project} />
          <AnalysisView project={project} />
        </div>
      </div>
    </div>
  );
}
