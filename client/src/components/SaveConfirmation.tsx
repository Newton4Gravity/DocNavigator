import React from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Download } from 'lucide-react';

interface SaveConfirmationProps {
  isOpen: boolean;
  onClose: () => void;
  onDownload: () => void;
}

export default function SaveConfirmation({ isOpen, onClose, onDownload }: SaveConfirmationProps) {
  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2 text-success">
            <CheckCircle2 className="h-5 w-5" />
            Changes Saved
          </AlertDialogTitle>
          <AlertDialogDescription>
            Your changes have been saved successfully.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-col sm:flex-row gap-2">
          <Button 
            variant="outline" 
            className="w-full sm:w-auto flex items-center gap-2"
            onClick={onDownload}
          >
            <Download className="h-4 w-4" />
            Download ePub
          </Button>
          <AlertDialogAction 
            className="w-full sm:w-auto"
            onClick={onClose}
          >
            Continue Editing
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
