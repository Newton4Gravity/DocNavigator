import React, { useState, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Upload, FileUp } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface UploadAreaProps {
  onUpload: (file: File, onProgress: (progress: number) => void) => void;
  isUploading: boolean;
}

export default function UploadArea({ onUpload, isUploading }: UploadAreaProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    if (!file) return;
    
    // Check if file is an ePub
    if (!file.name.toLowerCase().endsWith('.epub')) {
      toast({
        title: 'Invalid File',
        description: 'Please upload an ePub file (.epub)',
        variant: 'destructive',
      });
      return;
    }
    
    // Check file size (10MB limit)
    const fileSizeInMB = file.size / (1024 * 1024);
    if (fileSizeInMB > 10) {
      toast({
        title: 'File Too Large',
        description: 'Maximum file size is 10MB',
        variant: 'destructive',
      });
      return;
    }
    
    setProgress(0);
    onUpload(file, setProgress);
  };

  const handleButtonClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div className="flex items-center justify-center h-full">
      <div className="max-w-lg w-full">
        <div 
          className={`rounded-lg p-8 bg-white text-center cursor-pointer hover:bg-neutral-50 transition border-2 border-dashed ${
            isDragging ? 'border-primary bg-primary/5' : 'border-neutral-200'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={handleButtonClick}
        >
          {isUploading ? (
            <div>
              <Upload className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
              <h2 className="text-xl font-medium mb-4">Uploading ePub File</h2>
              <div className="w-full mb-4">
                <Progress value={progress} className="h-2" />
              </div>
              <p className="text-neutral-500 text-sm">Processing file...</p>
            </div>
          ) : (
            <div>
              <Upload className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
              <h2 className="text-xl font-medium mb-2">Upload ePub File</h2>
              <p className="text-neutral-500 mb-4">Drag and drop an ePub file here, or click to browse</p>
              <button 
                className="bg-primary hover:bg-primary-dark text-white py-2 px-4 rounded-md transition"
              >
                Choose File
              </button>
              <input 
                ref={fileInputRef}
                id="file-upload" 
                type="file" 
                accept=".epub" 
                className="hidden" 
                onChange={handleFileInputChange}
              />
            </div>
          )}
        </div>
        <div className="mt-4 text-sm text-neutral-500 text-center">
          <p>Supported file: .epub</p>
          <p className="mt-1">Maximum file size: 10MB</p>
        </div>
      </div>
    </div>
  );
}
