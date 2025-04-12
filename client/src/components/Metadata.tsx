import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EpubMetadata } from '@/types/epub';

interface MetadataProps {
  metadata: Partial<EpubMetadata>;
  isLoading: boolean;
  onSave: (metadata: Partial<EpubMetadata>) => void;
  isSaving: boolean;
}

export default function Metadata({ metadata, isLoading, onSave, isSaving }: MetadataProps) {
  const [formData, setFormData] = useState<Partial<EpubMetadata>>({
    title: '',
    author: '',
    publisher: '',
    publicationDate: '',
    language: '',
    isbn: '',
    description: '',
    coverImage: '',
  });

  useEffect(() => {
    if (metadata) {
      setFormData({
        title: metadata.title || '',
        author: metadata.author || '',
        publisher: metadata.publisher || '',
        publicationDate: metadata.publicationDate || '',
        language: metadata.language || '',
        isbn: metadata.isbn || '',
        description: metadata.description || '',
        coverImage: metadata.coverImage || '',
      });
    }
  }, [metadata]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (value: string) => {
    setFormData(prev => ({ ...prev, language: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      
      reader.onloadend = () => {
        setFormData(prev => ({ 
          ...prev, 
          coverImage: reader.result as string 
        }));
      };
      
      reader.readAsDataURL(file);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Card>
          <CardContent className="p-6">
            <h2 className="text-lg font-semibold mb-4">Book Metadata</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Skeleton className="h-4 w-16 mb-2" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div>
                <Skeleton className="h-4 w-16 mb-2" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div>
                <Skeleton className="h-4 w-16 mb-2" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div>
                <Skeleton className="h-4 w-16 mb-2" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="md:col-span-2">
                <Skeleton className="h-4 w-24 mb-2" />
                <Skeleton className="h-24 w-full" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <h2 className="text-lg font-semibold mb-4">Cover Image</h2>
            <div className="flex items-center gap-4">
              <Skeleton className="w-32 h-40" />
              <div className="flex-1">
                <Skeleton className="h-10 w-32 mb-2" />
                <Skeleton className="h-4 w-48" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <div className="flex justify-end">
          <Skeleton className="h-10 w-32" />
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Card>
        <CardContent className="p-6">
          <h2 className="text-lg font-semibold mb-4">Book Metadata</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input 
                id="title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                required
              />
            </div>
            <div>
              <Label htmlFor="author">Author</Label>
              <Input 
                id="author"
                name="author"
                value={formData.author}
                onChange={handleInputChange}
                required
              />
            </div>
            <div>
              <Label htmlFor="publisher">Publisher</Label>
              <Input 
                id="publisher"
                name="publisher"
                value={formData.publisher}
                onChange={handleInputChange}
              />
            </div>
            <div>
              <Label htmlFor="publicationDate">Publication Date</Label>
              <Input 
                id="publicationDate"
                name="publicationDate"
                type="date"
                value={formData.publicationDate}
                onChange={handleInputChange}
              />
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="description">Description</Label>
              <Textarea 
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                className="h-24"
              />
            </div>
            <div>
              <Label htmlFor="language">Language</Label>
              <Select 
                value={formData.language} 
                onValueChange={handleSelectChange}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select language" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="fr">French</SelectItem>
                  <SelectItem value="es">Spanish</SelectItem>
                  <SelectItem value="de">German</SelectItem>
                  <SelectItem value="it">Italian</SelectItem>
                  <SelectItem value="ja">Japanese</SelectItem>
                  <SelectItem value="zh">Chinese</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="isbn">ISBN</Label>
              <Input 
                id="isbn"
                name="isbn"
                value={formData.isbn}
                onChange={handleInputChange}
              />
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <h2 className="text-lg font-semibold mb-4">Cover Image</h2>
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="w-32 h-40 bg-neutral-100 rounded-md flex items-center justify-center overflow-hidden">
              {formData.coverImage ? (
                <img 
                  src={formData.coverImage} 
                  alt="Book Cover" 
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-sm text-center text-neutral-400 p-2">No cover image</div>
              )}
            </div>
            <div className="flex-1">
              <label className="block">
                <Button 
                  type="button" 
                  className="mb-2 w-full sm:w-auto"
                  onClick={() => document.getElementById('cover-upload')?.click()}
                >
                  Replace Cover
                </Button>
                <input
                  id="cover-upload"
                  type="file"
                  className="hidden"
                  accept="image/jpeg,image/png,image/gif"
                  onChange={handleFileChange}
                />
              </label>
              <p className="text-xs text-neutral-500">Recommended size: 1400 x 2100 pixels. JPG, PNG or GIF.</p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <div className="mt-4 flex justify-end">
        <Button type="submit" disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Save Metadata'}
        </Button>
      </div>
    </form>
  );
}
