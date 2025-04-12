import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeft, ChevronRight, Maximize } from 'lucide-react';

interface EditorProps {
  title: string;
  content: string;
  isLoading: boolean;
  onNavigatePrev: () => void;
  onNavigateNext: () => void;
  onTitleChange: (title: string) => void;
  onContentChange: (content: string) => void;
  onFullscreen: () => void;
}

export default function Editor({
  title,
  content,
  isLoading,
  onNavigatePrev,
  onNavigateNext,
  onTitleChange,
  onContentChange,
  onFullscreen
}: EditorProps) {
  const [editedTitle, setEditedTitle] = useState(title);
  const [editedContent, setEditedContent] = useState(content);

  useEffect(() => {
    setEditedTitle(title);
    setEditedContent(content);
  }, [title, content]);

  const handleTitleBlur = () => {
    if (editedTitle !== title) {
      onTitleChange(editedTitle);
    }
  };

  const handleContentBlur = () => {
    if (editedContent !== content) {
      onContentChange(editedContent);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm">
        <div className="border-b border-neutral-200 p-3 flex justify-between items-center">
          <Skeleton className="h-6 w-48" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-8 rounded" />
            <Skeleton className="h-8 w-8 rounded" />
            <Skeleton className="h-8 w-8 rounded" />
          </div>
        </div>
        <div className="p-6 min-h-[500px]">
          <Skeleton className="h-10 w-full mb-4" />
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-11/12 mb-2" />
          <Skeleton className="h-4 w-10/12 mb-2" />
          <Skeleton className="h-4 w-full mb-2" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm">
      <div className="border-b border-neutral-200 p-3 flex justify-between items-center">
        <div className="font-medium truncate">{title}</div>
        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="icon"
            title="Previous Chapter"
            onClick={onNavigatePrev}
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon"
            title="Next Chapter"
            onClick={onNavigateNext}
          >
            <ChevronRight className="h-5 w-5" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon"
            title="Full Screen"
            onClick={onFullscreen}
          >
            <Maximize className="h-5 w-5" />
          </Button>
        </div>
      </div>
      <div className="p-6 min-h-[500px]">
        <div className="mb-4">
          <Input 
            type="text" 
            value={editedTitle} 
            className="w-full p-2 text-lg font-semibold font-serif"
            onChange={(e) => setEditedTitle(e.target.value)}
            onBlur={handleTitleBlur}
          />
        </div>
        <div 
          className="content-area prose max-w-none focus:outline-none font-serif p-2 border border-transparent hover:border-neutral-200 focus:border-primary focus:ring-1 focus:ring-primary rounded-md min-h-[400px]" 
          contentEditable={true}
          suppressContentEditableWarning={true}
          onBlur={handleContentBlur}
          onInput={(e) => setEditedContent((e.target as HTMLDivElement).innerHTML)}
          dangerouslySetInnerHTML={{ __html: editedContent }}
        />
      </div>
    </div>
  );
}
