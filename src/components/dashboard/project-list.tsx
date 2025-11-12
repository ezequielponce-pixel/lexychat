'use client';

import { useMemo } from 'react';
import { collection, query, orderBy } from 'firebase/firestore';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import type { Project } from '@/lib/types';
import { ProjectCard } from './project-card';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader } from '../ui/card';

const ProjectSkeleton = () => (
  <Card>
    <CardHeader>
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
    </CardHeader>
    <CardContent className="space-y-4">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
    </CardContent>
  </Card>
);

export function ProjectList() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const projectsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(
      collection(firestore, 'users', user.uid, 'chatProjects'),
      orderBy('createdAt', 'desc')
    );
  }, [firestore, user]);

  const { data: projects, isLoading: loadingProjects } = useCollection<Omit<Project, 'id'>>(projectsQuery);

  const isLoading = isUserLoading || loadingProjects;

  if (isLoading) {
    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <ProjectSkeleton />
            <ProjectSkeleton />
            <ProjectSkeleton />
        </div>
    );
  }

  if (!projects || projects.length === 0) {
    return (
      <div
        className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm"
        x-chunk="dashboard-02-chunk-1"
      >
        <div className="flex flex-col items-center gap-1 text-center">
          <h3 className="text-2xl font-bold tracking-tight font-headline">
            You have no projects
          </h3>
          <p className="text-sm text-muted-foreground">
            Get started by creating a new project.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {projects.map((project) => (
        <ProjectCard key={project.id} project={project as Project} />
      ))}
    </div>
  );
}
