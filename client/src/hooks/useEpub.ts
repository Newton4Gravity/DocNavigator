import { useState, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Epub, EpubMetadata } from '@/types/epub';
import { parseEpub } from '@/lib/epub';

export function useEpub(id?: number) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [currentHref, setCurrentHref] = useState<string | null>(null);

  // Fetch a specific epub by ID
  const { data: epub, isLoading, error } = useQuery<Epub>({
    queryKey: id ? [`/api/epubs/${id}`] : ['noop'],
    enabled: !!id,
  });

  // Set current chapter when epub loads
  useEffect(() => {
    if (epub?.toc?.length > 0 && !currentHref) {
      setCurrentHref(epub.toc[0].href);
    }
  }, [epub, currentHref]);

  // Get current chapter content
  const currentChapterContent = currentHref && epub?.content ? epub.content[currentHref] : '';
  
  // Get current chapter title
  const currentChapterTitle = currentHref && epub?.toc 
    ? epub.toc.find(chapter => chapter.href === currentHref)?.title 
    : '';

  // Upload a new epub file
  const uploadMutation = useMutation({
    mutationFn: async ({ file, onProgress }: { file: File, onProgress: (progress: number) => void }) => {
      try {
        // Parse the epub file
        const epubData = await parseEpub(file, onProgress);
        
        // Create FormData for the file upload
        const formData = new FormData();
        formData.append('file', file);
        
        // Add the parsed data as JSON
        formData.append('data', JSON.stringify(epubData));
        
        // Upload to server
        const response = await fetch('/api/epubs', {
          method: 'POST',
          body: formData,
          credentials: 'include',
        });
        
        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(errorText || response.statusText);
        }
        
        return await response.json();
      } catch (error) {
        console.error('Error uploading epub:', error);
        throw error;
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/epubs'] });
      toast({
        title: 'Success',
        description: 'ePub file uploaded successfully',
      });
      return data;
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: `Failed to upload ePub: ${error.message}`,
        variant: 'destructive',
      });
    },
  });

  // Update content of a chapter
  const updateContentMutation = useMutation({
    mutationFn: async ({ href, content }: { href: string, content: string }) => {
      const contentData = { content: { [href]: content } };
      return await apiRequest('PATCH', `/api/epubs/${id}/content`, contentData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/epubs/${id}`] });
      toast({
        title: 'Success',
        description: 'Content updated successfully',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: `Failed to update content: ${error.message}`,
        variant: 'destructive',
      });
    },
  });

  // Update metadata
  const updateMetadataMutation = useMutation({
    mutationFn: async (metadata: Partial<EpubMetadata>) => {
      return await apiRequest('PATCH', `/api/epubs/${id}/metadata`, metadata);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/epubs/${id}`] });
      toast({
        title: 'Success',
        description: 'Metadata updated successfully',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: `Failed to update metadata: ${error.message}`,
        variant: 'destructive',
      });
    },
  });

  // Download the epub file
  const downloadEpub = async () => {
    if (!id) return;
    
    try {
      const response = await fetch(`/api/epubs/${id}/download`, {
        credentials: 'include',
      });
      
      if (!response.ok) {
        throw new Error('Failed to download ePub');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = epub?.filename || 'download.epub';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      
      toast({
        title: 'Success',
        description: 'ePub downloaded successfully',
      });
    } catch (error) {
      console.error('Error downloading epub:', error);
      toast({
        title: 'Error',
        description: 'Failed to download ePub',
        variant: 'destructive',
      });
    }
  };

  return {
    epub,
    isLoading,
    error,
    currentHref,
    currentChapterContent,
    currentChapterTitle,
    setCurrentHref,
    uploadEpub: uploadMutation.mutate,
    isUploading: uploadMutation.isPending,
    updateContent: updateContentMutation.mutate,
    isUpdatingContent: updateContentMutation.isPending,
    updateMetadata: updateMetadataMutation.mutate,
    isUpdatingMetadata: updateMetadataMutation.isPending,
    downloadEpub,
  };
}
