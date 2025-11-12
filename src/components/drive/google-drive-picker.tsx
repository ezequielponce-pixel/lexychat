'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { FileText, UploadCloud, Star, Users, Clock, Folder } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';

type DrivePickerProps = {
  selectedFile: string | null;
  onFileSelect: (fileName: string) => void;
};

const mockFiles = [
    { name: 'WhatsApp Chat - Caso 101.txt', owner: 'John Doe', lastModified: 'May 14, 2024' },
    { name: 'Backup de Conversación Legal.txt', owner: 'Jane Smith', lastModified: 'May 12, 2024' },
    { name: '_chat.txt', owner: 'me', lastModified: 'May 10, 2024' },
    { name: 'WhatsApp Chat with Client.txt', owner: 'me', lastModified: 'April 28, 2024' },
];

export function GoogleDrivePicker({ selectedFile, onFileSelect }: DrivePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [pickerSelectedFile, setPickerSelectedFile] = useState<string | null>(selectedFile);

  const handleSelectAndClose = () => {
    if (pickerSelectedFile) {
      onFileSelect(pickerSelectedFile);
    }
    setIsOpen(false);
  };

  return (
    <>
      <Button type="button" variant="outline" className="w-full justify-start text-left font-normal" onClick={() => setIsOpen(true)}>
        <UploadCloud className="mr-2 h-4 w-4" />
        {selectedFile || 'Select file from Google Drive (Simulated)'}
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-[800px] h-[600px] flex flex-col">
          <DialogHeader>
            <DialogTitle>Select a file</DialogTitle>
            <DialogDescription>
              This is a simulated Google Drive picker. Choose a mock file to proceed.
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex-grow flex min-h-0">
            <div className="w-1/4 pr-4 border-r">
                <nav className="flex flex-col gap-2 text-sm">
                    <Button variant="ghost" className="justify-start"><Folder className="mr-2 h-4 w-4" /> My Drive</Button>
                    <Button variant="ghost" className="justify-start"><Users className="mr-2 h-4 w-4" /> Shared with me</Button>
                    <Button variant="ghost" className="justify-start"><Clock className="mr-2 h-4 w-4" /> Recent</Button>
                    <Button variant="ghost" className="justify-start"><Star className="mr-2 h-4 w-4" /> Starred</Button>
                </nav>
            </div>
            <div className="w-3/4 pl-4 flex flex-col">
                <p className="text-sm font-medium mb-2">Files in "My Drive"</p>
                <ScrollArea className="flex-grow">
                    <div className="space-y-2">
                    {mockFiles.map((file) => (
                        <div
                        key={file.name}
                        onClick={() => setPickerSelectedFile(file.name)}
                        className={`flex items-center gap-4 p-2 rounded-md cursor-pointer ${
                            pickerSelectedFile === file.name ? 'bg-accent' : 'hover:bg-accent/50'
                        }`}
                        >
                        <FileText className="h-6 w-6 text-muted-foreground" />
                        <div className="flex-grow">
                            <p className="text-sm font-medium">{file.name}</p>
                            <p className="text-xs text-muted-foreground">
                                Owned by {file.owner} • Last modified: {file.lastModified}
                            </p>
                        </div>
                        </div>
                    ))}
                    </div>
                </ScrollArea>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
            <Button onClick={handleSelectAndClose} disabled={!pickerSelectedFile}>
              Select
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
