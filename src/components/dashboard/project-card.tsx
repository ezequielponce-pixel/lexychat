import Link from 'next/link';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Project } from '@/lib/types';
import { FileText, Bot, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { DeleteProjectButton } from './delete-project-button';

type ProjectCardProps = {
  project: Project;
};

export function ProjectCard({ project }: ProjectCardProps) {
  const createdAtDate = project.createdAt?.toDate();
  const timeAgo = createdAtDate ? formatDistanceToNow(createdAtDate, { addSuffix: true }) : 'N/A';

  const analysisStatus = project.analysisResult ? 'Completed' : 'Pending';

  return (
    <Card className="flex flex-col">
      <CardHeader className="grid grid-cols-[1fr_auto_auto] items-start gap-4 space-y-0">
        <div className="space-y-1">
          <CardTitle className="font-headline text-xl">
             <Link href={`/dashboard/project/${project.id}`} className="hover:underline">
              {project.name}
            </Link>
          </CardTitle>
          <CardDescription>
            Created {timeAgo}
          </CardDescription>
        </div>
        <div className="flex items-center justify-end space-x-1 rounded-md bg-transparent text-secondary-foreground">
          <Button asChild variant="secondary" size="sm">
            <Link href={`/dashboard/project/${project.id}`}>View</Link>
          </Button>
        </div>
         <DeleteProjectButton projectId={project.id} />
      </CardHeader>
      <CardContent className="flex-grow space-y-4 text-sm text-muted-foreground">
        <div className="flex items-center">
            <FileText className="mr-2 h-4 w-4" />
            <span>Contains {project.originalChat.split('\n').length} lines of chat history.</span>
        </div>
        <div className="flex items-center">
            <Bot className="mr-2 h-4 w-4" />
            <span>AI Analysis: </span>
            <Badge variant={analysisStatus === 'Completed' ? 'default' : 'outline'} className="ml-2 bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary-foreground">{analysisStatus}</Badge>
        </div>
      </CardContent>
      <CardFooter>
          <div className="text-xs text-muted-foreground flex items-center">
              <Clock className="mr-1 h-3 w-3" />
              Last updated {project.updatedAt ? formatDistanceToNow(project.updatedAt.toDate(), { addSuffix: true }) : timeAgo}
          </div>
      </CardFooter>
    </Card>
  );
}
