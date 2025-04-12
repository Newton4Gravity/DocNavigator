import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { X, Menu, FileUp, Save, Download, FileText, ChevronDown, ChevronRight } from 'lucide-react';
import { Epub, EpubChapter } from '@/types/epub';

interface SidebarProps {
  epub: Epub | undefined;
  isLoading: boolean;
  currentHref: string | null;
  onUploadClick: () => void;
  onChapterClick: (href: string) => void;
  onSaveClick: () => void;
  onDownloadClick: () => void;
  isMobile: boolean;
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
}

export default function Sidebar({
  epub,
  isLoading,
  currentHref,
  onUploadClick,
  onChapterClick,
  onSaveClick,
  onDownloadClick,
  isMobile,
  isSidebarOpen,
  onToggleSidebar
}: SidebarProps) {
  const [collapsedChapters, setCollapsedChapters] = useState<Record<string, boolean>>({});

  const toggleCollapse = (id: string) => {
    setCollapsedChapters(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const renderChapter = (chapter: EpubChapter) => {
    const isActive = currentHref === chapter.href;
    const hasChildren = chapter.children && chapter.children.length > 0;
    const isCollapsed = collapsedChapters[chapter.id];

    return (
      <div key={chapter.id} className="py-1">
        <div 
          className={`flex items-center text-sm cursor-pointer ${isActive ? 'text-primary font-medium' : 'hover:text-primary'}`}
          onClick={() => onChapterClick(chapter.href)}
        >
          {hasChildren && (
            <button
              className="p-1 mr-1"
              onClick={(e) => {
                e.stopPropagation();
                toggleCollapse(chapter.id);
              }}
            >
              {isCollapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </button>
          )}
          <FileText className="h-3 w-3 mr-1" />
          <span className="truncate">{chapter.title}</span>
        </div>
        
        {hasChildren && !isCollapsed && (
          <div className="pl-4 mt-1">
            {chapter.children?.map(child => renderChapter(child))}
          </div>
        )}
      </div>
    );
  };

  return (
    <aside className={`w-64 bg-white shadow-md h-full fixed lg:relative z-20 transition-transform duration-300 ${
      isMobile && !isSidebarOpen ? '-translate-x-full' : 'translate-x-0'
    }`}>
      <div className="p-4 border-b border-neutral-100">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold text-primary">ePub Editor</h1>
          {isMobile && (
            <Button variant="ghost" size="icon" onClick={onToggleSidebar} className="lg:hidden">
              <X className="h-5 w-5" />
            </Button>
          )}
        </div>
      </div>
      
      {!epub ? (
        <div className="p-4">
          <p className="text-neutral-500 text-sm mb-4">No document loaded</p>
          <Button 
            className="w-full flex items-center gap-2"
            onClick={onUploadClick}
          >
            <FileUp className="h-4 w-4" />
            <span>Upload ePub</span>
          </Button>
        </div>
      ) : (
        <>
          <div className="p-4 border-b border-neutral-100">
            <div className="font-medium truncate">{epub.title}</div>
            <div className="text-sm text-neutral-500 truncate">{epub.author}</div>
          </div>
          
          <div className="p-4 border-b border-neutral-100">
            <div className="flex justify-between items-center mb-2">
              <h2 className="text-sm font-medium text-neutral-700">Table of Contents</h2>
              <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                <ChevronDown className="h-4 w-4" />
              </Button>
            </div>
            
            <ScrollArea className="h-[calc(100vh-300px)]">
              {epub.toc.map(chapter => renderChapter(chapter))}
            </ScrollArea>
          </div>
          
          <div className="p-4">
            <h2 className="text-sm font-medium text-neutral-700 mb-2">Actions</h2>
            <div className="space-y-2">
              <Button 
                className="w-full flex items-center gap-2"
                onClick={onSaveClick}
              >
                <Save className="h-4 w-4" />
                <span>Save Changes</span>
              </Button>
              <Button 
                variant="outline" 
                className="w-full flex items-center gap-2"
                onClick={onDownloadClick}
              >
                <Download className="h-4 w-4" />
                <span>Export ePub</span>
              </Button>
            </div>
          </div>
        </>
      )}
    </aside>
  );
}
