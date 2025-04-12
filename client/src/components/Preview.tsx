import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ZoomIn, ZoomOut } from 'lucide-react';

interface PreviewProps {
  title: string;
  content: string;
  isLoading: boolean;
}

export default function Preview({ title, content, isLoading }: PreviewProps) {
  const [zoomLevel, setZoomLevel] = useState(100);
  const [viewMode, setViewMode] = useState('continuous');

  const increaseZoom = () => {
    setZoomLevel((prev) => Math.min(prev + 10, 200));
  };

  const decreaseZoom = () => {
    setZoomLevel((prev) => Math.max(prev - 10, 50));
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm">
        <div className="border-b border-neutral-200 p-3 flex justify-between items-center">
          <Skeleton className="h-6 w-36" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-8 rounded" />
            <Skeleton className="h-8 w-8 rounded" />
            <Skeleton className="h-8 w-24 rounded" />
          </div>
        </div>
        <div className="p-6 min-h-[500px]">
          <Skeleton className="h-8 w-3/4 mb-4" />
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
        <div className="font-medium">Preview Mode</div>
        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={increaseZoom}
            title="Zoom In"
          >
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={decreaseZoom}
            title="Zoom Out"
          >
            <ZoomOut className="h-4 w-4" />
          </Button>
          <Select value={viewMode} onValueChange={setViewMode}>
            <SelectTrigger className="w-32 h-8 text-xs">
              <SelectValue placeholder="View Mode" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="page">Page View</SelectItem>
              <SelectItem value="continuous">Continuous</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div 
        className={`p-6 min-h-[500px] content-area prose max-w-none font-serif ${
          viewMode === 'page' ? 'max-h-[800px] overflow-auto' : ''
        }`}
        style={{ 
          fontSize: `${zoomLevel}%`,
        }}
      >
        <h1 className="text-2xl font-bold mb-4">{title}</h1>
        <div dangerouslySetInnerHTML={{ __html: content }} />
      </div>
    </div>
  );
}
