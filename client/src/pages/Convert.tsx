import React, { useState, useRef } from 'react';
import { useLocation } from 'wouter';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { AlertCircle, File, FileText, Upload, CheckCircle2, Download, ArrowRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

// Supported file formats
const SUPPORTED_FORMATS = [
  { label: 'PDF', value: 'pdf', icon: <File className="h-4 w-4" /> },
  { label: 'Word', value: 'docx', icon: <FileText className="h-4 w-4" /> },
  { label: 'Text', value: 'txt', icon: <FileText className="h-4 w-4" /> },
  { label: 'HTML', value: 'html', icon: <FileText className="h-4 w-4" /> },
];

export default function Convert() {
  const [selectedFormat, setSelectedFormat] = useState<string>('pdf');
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [conversionProgress, setConversionProgress] = useState(0);
  const [conversionComplete, setConversionComplete] = useState(false);
  const [convertedFile, setConvertedFile] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const handleFormatSelect = (format: string) => {
    setSelectedFormat(format);
    // Reset the form when changing format
    setFile(null);
    setConversionComplete(false);
    setConvertedFile(null);
    setError(null);
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    // Check file type matches selected format
    const extension = selectedFile.name.split('.').pop()?.toLowerCase();
    if (extension !== selectedFormat) {
      setError(`Please select a .${selectedFormat} file to match your selected format`);
      return;
    }

    setFile(selectedFile);
    setError(null);
  };

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);
    setUploadProgress(0);
    setConversionProgress(0);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('format', selectedFormat);

    try {
      // Upload progress simulation
      const uploadInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 100) {
            clearInterval(uploadInterval);
            return 100;
          }
          return prev + 5;
        });
      }, 100);

      // API call to convert document
      const response = await fetch('/api/convert', {
        method: 'POST',
        body: formData,
      });

      clearInterval(uploadInterval);
      setUploadProgress(100);

      // Conversion progress simulation
      const conversionInterval = setInterval(() => {
        setConversionProgress((prev) => {
          if (prev >= 100) {
            clearInterval(conversionInterval);
            return 100;
          }
          return prev + 2;
        });
      }, 100);

      // Process conversion response
      if (response.ok) {
        const data = await response.json();
        clearInterval(conversionInterval);
        setConversionProgress(100);
        setConversionComplete(true);
        setConvertedFile(data.fileUrl);
        toast({
          title: "Conversion successful",
          description: "Your file has been converted to EPUB format",
        });
      } else {
        clearInterval(conversionInterval);
        throw new Error('Conversion failed');
      }
    } catch (err) {
      setError('An error occurred during file conversion. Please try again.');
      toast({
        variant: "destructive",
        title: "Conversion failed",
        description: "There was a problem converting your file. Please try again.",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDownload = async () => {
    if (convertedFile) {
      try {
        // Fetch the file as a blob
        const response = await fetch(convertedFile);
        if (!response.ok) {
          throw new Error('Download failed');
        }
        
        // Get the filename from Content-Disposition header if available
        let filename = 'converted.epub';
        const contentDisposition = response.headers.get('Content-Disposition');
        if (contentDisposition) {
          const filenameMatch = contentDisposition.match(/filename="(.+)"/);
          if (filenameMatch && filenameMatch[1]) {
            filename = filenameMatch[1];
          }
        }
        
        // Convert to blob and create download link
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        
        // Create temporary link and trigger download
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        
        // Clean up
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        
        toast({
          title: "Download started",
          description: "Your EPUB file is being downloaded",
        });
      } catch (err) {
        console.error('Download error:', err);
        toast({
          variant: "destructive",
          title: "Download failed",
          description: "There was a problem downloading your file. Please try again.",
        });
      }
    }
  };

  const handleViewEbook = () => {
    navigate('/');
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4 md:p-8">
      <Card className="max-w-4xl w-full mx-auto shadow-lg">
        <CardContent className="p-6">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Convert to EPUB
            </h1>
            <p className="text-gray-500 mt-2">
              Transform your documents into EPUB format for e-readers
            </p>
          </div>

          <Tabs defaultValue="convert" className="w-full">
            <TabsList className="grid grid-cols-2 mb-8">
              <TabsTrigger value="convert">Convert Files</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
            </TabsList>

            <TabsContent value="convert" className="space-y-8">
              {/* Step 1: Select Format */}
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">1</div>
                  <h3 className="text-lg font-medium">Select your file format</h3>
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {SUPPORTED_FORMATS.map((format) => (
                    <Button
                      key={format.value}
                      variant={selectedFormat === format.value ? "default" : "outline"}
                      className={`flex items-center justify-center h-16 ${
                        selectedFormat === format.value ? 'border-2 border-blue-600' : ''
                      }`}
                      onClick={() => handleFormatSelect(format.value)}
                    >
                      <div className="flex flex-col items-center space-y-1">
                        {format.icon}
                        <span className="text-sm">{format.label}</span>
                      </div>
                    </Button>
                  ))}
                </div>
              </div>

              {/* Step 2: Upload File */}
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">2</div>
                  <h3 className="text-lg font-medium">Upload your {selectedFormat.toUpperCase()} file</h3>
                </div>
                
                <div 
                  className={`border-2 border-dashed rounded-lg p-8 text-center ${
                    file ? 'border-green-400 bg-green-50' : error ? 'border-red-400 bg-red-50' : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'
                  } transition-colors duration-200`}
                >
                  {file ? (
                    <div className="flex flex-col items-center space-y-2">
                      <CheckCircle2 className="h-12 w-12 text-green-500" />
                      <p className="font-medium">{file.name}</p>
                      <p className="text-sm text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center space-y-3">
                      <Upload className="h-12 w-12 text-gray-400" />
                      <div>
                        <p className="font-medium">Drag & drop your file here</p>
                        <p className="text-sm text-gray-500">or</p>
                      </div>
                      <Button onClick={handleBrowseClick} variant="outline">
                        Browse files
                      </Button>
                    </div>
                  )}
                  
                  {error && (
                    <div className="mt-4 flex items-center justify-center space-x-2 text-red-600">
                      <AlertCircle className="h-4 w-4" />
                      <p className="text-sm">{error}</p>
                    </div>
                  )}
                </div>
                
                <input
                  type="file"
                  className="hidden"
                  accept={`.${selectedFormat}`}
                  onChange={handleFileSelect}
                  ref={fileInputRef}
                />
              </div>

              {/* Step 3: Convert */}
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">3</div>
                  <h3 className="text-lg font-medium">Convert to EPUB</h3>
                </div>
                
                <div className="flex flex-col items-center space-y-4">
                  <div className="flex items-center w-full max-w-md justify-center space-x-4">
                    <div className="text-center">
                      <div className="p-3 bg-blue-100 rounded-full mb-2">
                        {SUPPORTED_FORMATS.find(f => f.value === selectedFormat)?.icon || <File className="h-4 w-4" />}
                      </div>
                      <p className="text-xs font-medium">{selectedFormat.toUpperCase()}</p>
                    </div>
                    
                    <ArrowRight className="text-gray-400" />
                    
                    <div className="text-center">
                      <div className="p-3 bg-blue-100 rounded-full mb-2">
                        <FileText className="h-4 w-4" />
                      </div>
                      <p className="text-xs font-medium">EPUB</p>
                    </div>
                  </div>
                  
                  {isUploading && (
                    <div className="w-full space-y-4">
                      <div className="space-y-1">
                        <Label className="text-sm">Uploading</Label>
                        <Progress value={uploadProgress} className="h-2" />
                      </div>
                      
                      <div className="space-y-1">
                        <Label className="text-sm">Converting</Label>
                        <Progress value={conversionProgress} className="h-2" />
                      </div>
                    </div>
                  )}
                  
                  <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                    <Button 
                      onClick={handleUpload} 
                      disabled={!file || isUploading || conversionComplete}
                      className="min-w-32"
                    >
                      {isUploading ? 'Converting...' : 'Convert Now'}
                    </Button>
                    
                    {conversionComplete && (
                      <>
                        <Button onClick={handleDownload} variant="outline" className="min-w-32">
                          <Download className="mr-2 h-4 w-4" />
                          Download EPUB
                        </Button>
                        
                        <Button onClick={handleViewEbook} variant="secondary" className="min-w-32">
                          View in Editor
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="settings" className="p-4">
              <div className="space-y-6">
                <h3 className="text-lg font-medium">Conversion Settings</h3>
                
                <div className="space-y-4">
                  <div className="space-y-1">
                    <Label htmlFor="chapter-detection">Chapter Detection</Label>
                    <select 
                      id="chapter-detection" 
                      className="w-full p-2 border rounded-md"
                      defaultValue="headings"
                    >
                      <option value="headings">Based on Headings</option>
                      <option value="pages">Based on Page Breaks</option>
                      <option value="paragraphs">Based on Paragraphs</option>
                    </select>
                  </div>
                  
                  <div className="space-y-1">
                    <Label htmlFor="css-profile">CSS Profile</Label>
                    <select 
                      id="css-profile" 
                      className="w-full p-2 border rounded-md"
                      defaultValue="default"
                    >
                      <option value="default">Default</option>
                      <option value="minimal">Minimal</option>
                      <option value="custom">Custom</option>
                    </select>
                  </div>
                  
                  <div className="space-y-1">
                    <Label htmlFor="metadata-extraction">Metadata Extraction</Label>
                    <select 
                      id="metadata-extraction" 
                      className="w-full p-2 border rounded-md"
                      defaultValue="auto"
                    >
                      <option value="auto">Automatic</option>
                      <option value="manual">Manual Input Only</option>
                    </select>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}