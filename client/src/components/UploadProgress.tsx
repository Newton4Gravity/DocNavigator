import React from 'react';
import { Progress } from '@/components/ui/progress';

interface UploadProgressProps {
  isOpen: boolean;
  progress: number;
}

export default function UploadProgress({ isOpen, progress }: UploadProgressProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg max-w-md w-full text-center">
        <h3 className="text-lg font-medium mb-4">Uploading ePub File</h3>
        <div className="mb-4">
          <Progress value={progress} className="h-2" />
        </div>
        <p className="text-neutral-500 text-sm">
          {progress < 30 ? "Reading file..." : 
           progress < 50 ? "Parsing metadata..." : 
           progress < 90 ? "Processing content..." : 
           "Finalizing upload..."}
        </p>
      </div>
    </div>
  );
}
