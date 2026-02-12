"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { AlertCircle, Loader2, Upload, CheckCircle2, XCircle } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

type PageSettings = {
  header: {
    title: string;
    description: string;
  };
  salesSupport: {
    email: string;
  };
};

export default function ReportIssuePage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // Form state
  const [email, setEmail] = useState('');
  const [description, setDescription] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Hardcoded settings
  const pageSettings: PageSettings = {
    header: {
      title: "Report an Issue",
      description: "Submit bug reports or technical issues directly to our team"
    },
    salesSupport: {
      email: "support@nodesail.com",
    }
  };

  // Handle file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];

      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Maximum file size is 5MB",
          variant: "destructive",
        });
        return;
      }

      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: "Invalid file type",
          description: "Only image files are allowed (JPEG, PNG, GIF, WebP)",
          variant: "destructive",
        });
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }

      setSelectedFile(file);
    }
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form
    if (!description) {
      toast({
        title: "Missing information",
        description: "Please provide a description of your issue",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      // Create form data
      const formData = new FormData();
      formData.append('description', description);

      if (email) {
        formData.append('email', email);
      }

      if (selectedFile) {
        formData.append('file', selectedFile);
      }

      // Submit form
      const response = await fetch('/api/issue-report', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit report');
      }

      // Success
      setSubmitSuccess(true);
      toast({
        title: "Report submitted",
        description: "Your issue report has been submitted successfully",
      });

      // Reset form
      setEmail('');
      setDescription('');
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

    } catch (error) {
      console.error('Error submitting report:', error);
      setSubmitError(error instanceof Error ? error.message : 'An unknown error occurred');
      toast({
        title: "Submission failed",
        description: error instanceof Error ? error.message : 'Failed to submit your report',
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container max-w-4xl mx-auto px-4 py-12">
      <div className="space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold">{pageSettings.header.title}</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {pageSettings.header.description}
          </p>
        </div>

        {/* Report Issue Card */}
        <Card className="border border-[rgba(var(--primary),0.2)]">
          <CardHeader>
            <CardTitle>Submit your issue</CardTitle>
            <CardDescription>
              Please provide details about the issue you're experiencing
            </CardDescription>
          </CardHeader>
          <CardContent>
            {submitSuccess ? (
              <div className="flex flex-col items-center justify-center py-8 text-center space-y-4">
                <div className="rounded-full bg-green-100 p-3">
                  <CheckCircle2 className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-xl font-medium">Thank you for your report!</h3>
                <p className="text-muted-foreground max-w-md">
                  We've received your issue report and will investigate it promptly.
                </p>
                <Button
                  variant="outline"
                  onClick={() => setSubmitSuccess(false)}
                  className="mt-4"
                >
                  Submit Another Report
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="email">Your Email (optional)</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="your.email@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Provide your email if you'd like us to follow up with you about this issue
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description" className="required">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Please describe the issue in detail..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={6}
                    required
                    className="resize-y"
                  />
                </div>

                {submitError && (
                  <div className="bg-destructive/10 text-destructive p-3 rounded-md flex items-start gap-2">
                    <AlertCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Submission failed</p>
                      <p className="text-sm">{submitError}</p>
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-end">
                  {/* Upload Section */}
                  <div className="flex-1 space-y-3">
                    <div className="space-y-2">
                      <Label htmlFor="screenshot">Screenshot (optional)</Label>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => fileInputRef.current?.click()}
                        className="flex items-center gap-2"
                      >
                        <Upload className="h-4 w-4" />
                        {selectedFile ? 'Change File' : 'Choose File'}
                      </Button>
                    </div>

                    <Input
                      id="screenshot"
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      accept="image/jpeg,image/png,image/gif,image/webp"
                      className="hidden"
                    />

                    {selectedFile && (
                      <div className="flex items-center gap-2 text-sm bg-muted/50 p-2 rounded-md">
                        <span className="font-medium truncate">{selectedFile.name}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-5 w-5 p-0"
                          onClick={() => {
                            setSelectedFile(null);
                            if (fileInputRef.current) fileInputRef.current.value = '';
                          }}
                        >
                          <XCircle className="h-3 w-3" />
                        </Button>
                        <span className="text-muted-foreground">
                          ({Math.round(selectedFile.size / 1024)} KB)
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Submit Button */}
                  <div className="flex-shrink-0">
                    <Button
                      type="submit"
                      variant="default"
                      className="px-8"
                      disabled={isSubmitting}
                      style={{ backgroundColor: '#3b82f6', color: 'white' }}
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        'Submit Report'
                      )}
                    </Button>
                  </div>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 