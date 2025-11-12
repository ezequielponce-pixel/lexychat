import { Icons } from '@/components/icons';

export function Footer() {
  return (
    <footer className="mt-auto border-t bg-background">
      <div className="container flex h-16 items-center justify-center">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Icons.techhouse className="h-5 w-5" />
          <span>Powered by TechHouse</span>
        </div>
      </div>
    </footer>
  );
}
