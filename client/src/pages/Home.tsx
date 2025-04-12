import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { useEpub } from '@/hooks/useEpub';
import { useIsMobile } from '@/hooks/use-mobile';
import Sidebar from '@/components/Sidebar';
import UploadArea from '@/components/UploadArea';
import Editor from '@/components/Editor';
import Preview from '@/components/Preview';
import Metadata from '@/components/Metadata';
import ErrorDialog from '@/components/ErrorDialog';
import SaveConfirmation from '@/components/SaveConfirmation';
import { Menu, Eye, Edit, Info, FilePlus } from 'lucide-react';

export default function Home() {
  const isMobile = useIsMobile();
  const [activeTab, setActiveTab] = useState('editor');
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);
  const [errorDialog, setErrorDialog] = useState({ show: false, message: '' });
  const [saveConfirmation, setSaveConfirmation] = useState(false);
  const [fileInputRef, setFileInputRef] = useState<HTMLInputElement | null>(null);
  
  const {
    epub,
    isLoading,
    error,
    currentHref,
    currentChapterContent,
    currentChapterTitle,
    setCurrentHref,
    uploadEpub,
    isUploading,
    updateContent,
    isUpdatingContent,
    updateMetadata,
    isUpdatingMetadata,
    downloadEpub,
  } = useEpub();

  // Ensure sidebar is closed on mobile by default
  useEffect(() => {
    setSidebarOpen(!isMobile);
  }, [isMobile]);

  // Show error dialog if there's an error
  useEffect(() => {
    if (error) {
      setErrorDialog({
        show: true,
        message: (error as Error).message || 'An unexpected error occurred',
      });
    }
  }, [error]);

  const handleSidebarToggle = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleFileUploadClick = () => {
    fileInputRef?.click();
  };

  const handleFileUpload = (file: File, onProgress: (progress: number) => void) => {
    try {
      uploadEpub({ file, onProgress });
    } catch (error) {
      setErrorDialog({
        show: true,
        message: (error as Error).message || 'Failed to upload ePub file',
      });
    }
  };

  const handleChapterClick = (href: string) => {
    setCurrentHref(href);
    if (isMobile) {
      setSidebarOpen(false);
    }
  };

  const getAdjacentChapter = (direction: 'next' | 'prev') => {
    if (!epub || !currentHref) return null;
    
    // Flatten the TOC structure
    const flatToc = epub.toc.reduce((acc: any[], chapter) => {
      acc.push(chapter);
      if (chapter.children) {
        acc.push(...chapter.children);
      }
      return acc;
    }, []);
    
    const currentIndex = flatToc.findIndex(chapter => chapter.href === currentHref);
    
    if (currentIndex === -1) return null;
    
    const targetIndex = direction === 'next' 
      ? Math.min(currentIndex + 1, flatToc.length - 1) 
      : Math.max(currentIndex - 1, 0);
    
    return flatToc[targetIndex].href;
  };

  const navigateToPreviousChapter = () => {
    const prevChapter = getAdjacentChapter('prev');
    if (prevChapter) {
      setCurrentHref(prevChapter);
    }
  };

  const navigateToNextChapter = () => {
    const nextChapter = getAdjacentChapter('next');
    if (nextChapter) {
      setCurrentHref(nextChapter);
    }
  };

  const handleTitleChange = (title: string) => {
    if (!epub || !currentHref) return;
    
    // Find the chapter in TOC and update its title
    const updatedToc = epub.toc.map(chapter => {
      if (chapter.href === currentHref) {
        return { ...chapter, title };
      }
      return chapter;
    });
    
    // Update metadata with new TOC
    updateMetadata({ toc: updatedToc });
  };

  const handleContentChange = (content: string) => {
    if (!currentHref) return;
    
    // Save changes to the chapter content
    updateContent({ href: currentHref, content });
    setSaveConfirmation(true);
  };

  const handleSaveMetadata = (metadata: any) => {
    updateMetadata(metadata);
    setSaveConfirmation(true);
  };

  const handleFullscreen = () => {
    const element = document.documentElement;
    
    if (!document.fullscreenElement) {
      element.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <Sidebar
        epub={epub}
        isLoading={isLoading}
        currentHref={currentHref}
        onUploadClick={handleFileUploadClick}
        onChapterClick={handleChapterClick}
        onSaveClick={() => setSaveConfirmation(true)}
        onDownloadClick={downloadEpub}
        isMobile={isMobile}
        isSidebarOpen={sidebarOpen}
        onToggleSidebar={handleSidebarToggle}
      />
      
      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white shadow-sm h-16 flex items-center px-4 sticky top-0 z-10">
          {isMobile && (
            <Button 
              variant="ghost" 
              size="icon" 
              className="mr-2 lg:hidden" 
              onClick={handleSidebarToggle}
            >
              <Menu className="h-5 w-5" />
            </Button>
          )}
          
          {!epub ? (
            <p className="text-neutral-500">Upload an ePub file to begin editing</p>
          ) : (
            <div className="w-full">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-lg font-medium">{epub.title}</h1>
                  <p className="text-sm text-neutral-500">{epub.author}</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="hidden md:flex gap-2">
                    <Button 
                      variant={activeTab === 'preview' ? 'default' : 'ghost'} 
                      className="flex items-center gap-1" 
                      onClick={() => setActiveTab('preview')}
                    >
                      <Eye className="h-4 w-4" />
                      <span className="text-sm">Preview</span>
                    </Button>
                    <Button 
                      variant={activeTab === 'editor' ? 'default' : 'ghost'} 
                      className="flex items-center gap-1"
                      onClick={() => setActiveTab('editor')}
                    >
                      <Edit className="h-4 w-4" />
                      <span className="text-sm">Edit</span>
                    </Button>
                    <Button 
                      variant={activeTab === 'metadata' ? 'default' : 'ghost'} 
                      className="flex items-center gap-1"
                      onClick={() => setActiveTab('metadata')}
                    >
                      <Info className="h-4 w-4" />
                      <span className="text-sm">Metadata</span>
                    </Button>
                  </div>
                  <Link href="/convert">
                    <Button variant="outline" className="flex items-center gap-1">
                      <FilePlus className="h-4 w-4" />
                      <span className="text-sm">Convert Documents</span>
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </header>
        
        {/* Content Area */}
        <div className="flex-1 overflow-auto p-4">
          {!epub ? (
            <div className="space-y-6">
              <UploadArea
                onUpload={handleFileUpload}
                isUploading={isUploading}
              />
              <div className="text-center">
                <p className="mb-4">Or convert a document to ePub format:</p>
                <Link href="/convert">
                  <Button className="flex items-center gap-1">
                    <FilePlus className="h-4 w-4" />
                    <span>Convert Documents to ePub</span>
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="mb-4 w-full md:hidden">
                <TabsTrigger value="editor" className="flex-1">Edit</TabsTrigger>
                <TabsTrigger value="preview" className="flex-1">Preview</TabsTrigger>
                <TabsTrigger value="metadata" className="flex-1">Metadata</TabsTrigger>
              </TabsList>
              
              <TabsContent value="editor">
                <Editor
                  title={currentChapterTitle || ''}
                  content={currentChapterContent || ''}
                  isLoading={isLoading}
                  onNavigatePrev={navigateToPreviousChapter}
                  onNavigateNext={navigateToNextChapter}
                  onTitleChange={handleTitleChange}
                  onContentChange={handleContentChange}
                  onFullscreen={handleFullscreen}
                />
              </TabsContent>
              
              <TabsContent value="preview">
                <Preview
                  title={currentChapterTitle || ''}
                  content={currentChapterContent || ''}
                  isLoading={isLoading}
                />
              </TabsContent>
              
              <TabsContent value="metadata">
                <Metadata
                  metadata={epub}
                  isLoading={isLoading}
                  onSave={handleSaveMetadata}
                  isSaving={isUpdatingMetadata}
                />
              </TabsContent>
            </Tabs>
          )}
        </div>
      </main>
      
      {/* Hidden file input */}
      <input 
        type="file" 
        accept=".epub" 
        className="hidden" 
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            handleFileUpload(e.target.files[0], () => {});
          }
        }}
        ref={(input) => setFileInputRef(input)}
      />
      
      {/* Error Dialog */}
      <ErrorDialog
        isOpen={errorDialog.show}
        message={errorDialog.message}
        onClose={() => setErrorDialog({ show: false, message: '' })}
      />
      
      {/* Save Confirmation Dialog */}
      <SaveConfirmation
        isOpen={saveConfirmation}
        onClose={() => setSaveConfirmation(false)}
        onDownload={downloadEpub}
      />
    </div>
  );
}
