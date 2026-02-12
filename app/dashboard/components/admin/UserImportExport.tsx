"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { useToast } from "@/components/ui/use-toast"
import { 
  Download, 
  Upload, 
  FileText, 
  Database, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Loader2,
  FileJson,
  FileSpreadsheet
} from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"

interface ImportResult {
  total: number;
  created: number;
  updated: number;
  skipped: number;
  errors: string[];
  details: any[];
}

interface UserImportExportProps {
  onImportComplete?: () => void;
}

export default function UserImportExport({ onImportComplete }: UserImportExportProps) {
  const { toast } = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  // Export states
  const [isExportDialogOpen, setIsExportDialogOpen] = useState(false)
  const [exportFormat, setExportFormat] = useState<'json' | 'csv'>('json')
  const [includeServices, setIncludeServices] = useState(true)
  const [isExporting, setIsExporting] = useState(false)
  
  // Import states
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false)
  const [importMode, setImportMode] = useState<'create' | 'update' | 'upsert'>('upsert')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isImporting, setIsImporting] = useState(false)
  const [importResult, setImportResult] = useState<ImportResult | null>(null)
  const [showImportResult, setShowImportResult] = useState(false)

  // Handle export
  const handleExport = async () => {
    setIsExporting(true)
    try {
      const params = new URLSearchParams({
        format: exportFormat,
        includeServices: includeServices.toString()
      })
      
      const response = await fetch(`/api/export/users?${params}`)
      
      if (!response.ok) {
        throw new Error('Export failed')
      }
      
      // Get filename from response headers or create default
      const contentDisposition = response.headers.get('content-disposition')
      const filename = contentDisposition?.match(/filename="(.+)"/)?.[1] || 
        `users-export-${new Date().toISOString().split('T')[0]}.${exportFormat}`
      
      // Download file
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      
      toast({
        title: "Export successful",
        description: `Users exported to ${filename}`,
      })
      
      setIsExportDialogOpen(false)
    } catch (error) {
      console.error('Export error:', error)
      toast({
        variant: "destructive",
        title: "Export failed",
        description: "There was an error exporting users",
      })
    } finally {
      setIsExporting(false)
    }
  }

  // Handle file selection
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      if (file.type === 'application/json' || file.name.endsWith('.json')) {
        setSelectedFile(file)
      } else {
        toast({
          variant: "destructive",
          title: "Invalid file type",
          description: "Please select a JSON file",
        })
      }
    }
  }

  // Handle import
  const handleImport = async () => {
    if (!selectedFile) return
    
    setIsImporting(true)
    try {
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('mode', importMode)
      
      const response = await fetch('/api/import/users', {
        method: 'POST',
        body: formData
      })
      
      const result = await response.json()
      
      if (!response.ok) {
        throw new Error(result.error || 'Import failed')
      }
      
      setImportResult(result.results)
      setShowImportResult(true)
      
      toast({
        title: "Import completed",
        description: `Processed ${result.results.total} users`,
      })
      
      // Call callback to refresh user list
      if (onImportComplete) {
        onImportComplete()
      }
      
    } catch (error) {
      console.error('Import error:', error)
      toast({
        variant: "destructive",
        title: "Import failed",
        description: error instanceof Error ? error.message : "There was an error importing users",
      })
    } finally {
      setIsImporting(false)
    }
  }

  // Reset import dialog
  const resetImportDialog = () => {
    setSelectedFile(null)
    setImportResult(null)
    setShowImportResult(false)
    setIsImportDialogOpen(false)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // Generate sample data for download
  const downloadSampleData = () => {
    const sampleData = {
      users: [
        {
          name: "John Doe",
          email: "john.doe@example.com",
          role: "user",
          password: "password123",
          emailVerified: "2024-01-15T10:30:00Z", // Verified user
          services: [
            {
              name: "Web Hosting Service",
              status: "active",
              plan: "premium",
              serviceTypeName: "Web Hosting",
              resource: {
                customFields: {
                  domain: "example.com",
                  storage: "10GB"
                }
              },
              expiresAt: "2025-12-31T23:59:59Z"
            }
          ]
        },
        {
          name: "Jane Smith",
          email: "jane.smith@example.com",
          role: "admin",
          password: "admin123",
          emailVerified: null // Unverified user
        }
      ]
    }
    
    const blob = new Blob([JSON.stringify(sampleData, null, 2)], { type: 'application/json' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'sample-users-import.json'
    document.body.appendChild(a)
    a.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
  }

  return (
    <div className="flex gap-2">
      {/* Export Button */}
      <Button 
        onClick={() => setIsExportDialogOpen(true)}
        variant="outline"
        className="bg-green-50 border-green-200 text-green-700 hover:bg-green-100 dark:bg-green-900/20 dark:border-green-800 dark:text-green-400"
      >
        <Download className="h-4 w-4 mr-2" />
        Export
      </Button>

      {/* Import Button */}
      <Button 
        onClick={() => setIsImportDialogOpen(true)}
        variant="outline"
        className="bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-400"
      >
        <Upload className="h-4 w-4 mr-2" />
        Import
      </Button>

      {/* Export Dialog */}
      <Dialog open={isExportDialogOpen} onOpenChange={setIsExportDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Download className="h-5 w-5" />
              Export Users
            </DialogTitle>
            <DialogDescription>
              Export user data with optional service information
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Export Format</Label>
              <Select value={exportFormat} onValueChange={(value: 'json' | 'csv') => setExportFormat(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="json">
                    <div className="flex items-center gap-2">
                      <FileJson className="h-4 w-4" />
                      JSON Format
                    </div>
                  </SelectItem>
                  <SelectItem value="csv">
                    <div className="flex items-center gap-2">
                      <FileSpreadsheet className="h-4 w-4" />
                      CSV Format
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="includeServices" 
                checked={includeServices}
                onCheckedChange={(checked) => setIncludeServices(checked as boolean)}
              />
              <Label htmlFor="includeServices" className="text-sm">
                Include user services data
              </Label>
            </div>
            
            <div className="bg-muted/50 p-3 rounded-lg">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Database className="h-4 w-4" />
                Export will include all users and their associated data
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsExportDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleExport} disabled={isExporting}>
              {isExporting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Exporting...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Import Dialog */}
      <Dialog open={isImportDialogOpen} onOpenChange={resetImportDialog}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Import Users
            </DialogTitle>
            <DialogDescription>
              Import users and their services from a JSON file
            </DialogDescription>
          </DialogHeader>
          
          {!showImportResult ? (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Import Mode</Label>
                <Select value={importMode} onValueChange={(value: 'create' | 'update' | 'upsert') => setImportMode(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="create">Create Only (skip existing users)</SelectItem>
                    <SelectItem value="update">Update Only (skip new users)</SelectItem>
                    <SelectItem value="upsert">Create & Update (recommended)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Select JSON File</Label>
                <Input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  onChange={handleFileSelect}
                  className="cursor-pointer"
                />
                {selectedFile && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <FileText className="h-4 w-4" />
                    {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                  </div>
                )}
              </div>
              
              <div className="bg-muted/50 p-3 rounded-lg space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <AlertCircle className="h-4 w-4" />
                  Import Requirements
                </div>
                <ul className="text-sm text-muted-foreground space-y-1 ml-6">
                  <li>• JSON file with users array</li>
                  <li>• Each user must have name and email</li>
                  <li>• Services are optional but will be created if provided</li>
                  <li>• Passwords will be hashed automatically</li>
                </ul>
                <Button 
                  variant="link" 
                  size="sm" 
                  onClick={downloadSampleData}
                  className="p-0 h-auto text-primary"
                >
                  Download sample format
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4 py-4">
              <div className="text-center">
                <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Import Completed</h3>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg text-center">
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {importResult?.created || 0}
                  </div>
                  <div className="text-sm text-green-600 dark:text-green-400">Created</div>
                </div>
                <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg text-center">
                  <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    {importResult?.updated || 0}
                  </div>
                  <div className="text-sm text-blue-600 dark:text-blue-400">Updated</div>
                </div>
                <div className="bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-lg text-center">
                  <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                    {importResult?.skipped || 0}
                  </div>
                  <div className="text-sm text-yellow-600 dark:text-yellow-400">Skipped</div>
                </div>
                <div className="bg-red-50 dark:bg-red-900/20 p-3 rounded-lg text-center">
                  <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                    {importResult?.errors?.length || 0}
                  </div>
                  <div className="text-sm text-red-600 dark:text-red-400">Errors</div>
                </div>
              </div>
              
              {importResult?.errors && importResult.errors.length > 0 && (
                <div className="bg-red-50 dark:bg-red-900/20 p-3 rounded-lg">
                  <div className="flex items-center gap-2 text-sm font-medium text-red-600 dark:text-red-400 mb-2">
                    <XCircle className="h-4 w-4" />
                    Errors ({importResult.errors.length})
                  </div>
                  <div className="max-h-32 overflow-y-auto space-y-1">
                    {importResult.errors.map((error, index) => (
                      <div key={index} className="text-xs text-red-600 dark:text-red-400">
                        {error}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          
          <DialogFooter>
            {!showImportResult ? (
              <>
                <Button variant="outline" onClick={resetImportDialog}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleImport} 
                  disabled={!selectedFile || isImporting}
                >
                  {isImporting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Importing...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 mr-2" />
                      Import Users
                    </>
                  )}
                </Button>
              </>
            ) : (
              <Button onClick={resetImportDialog}>
                Close
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}