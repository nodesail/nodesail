"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/components/ui/use-toast"
import { 
  Download, 
  Upload, 
  Users, 
  Database, 
  CheckCircle, 
  FileText,
  Play,
  Loader2
} from "lucide-react"

export default function UserImportExportDemo() {
  const { toast } = useToast()
  const [isGenerating, setIsGenerating] = useState(false)

  // Generate sample users for testing
  const generateSampleUsers = async () => {
    setIsGenerating(true)
    try {
      const sampleUsers = []

      // Create the import data structure
      const importData = { users: sampleUsers }
      
      // Create and download the file
      const blob = new Blob([JSON.stringify(importData, null, 2)], { type: 'application/json' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'sample-users-with-services.json'
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      toast({
        title: "Empty template generated",
        description: "Downloaded empty template file for user import",
      })
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error generating sample data",
        description: "There was an error creating the sample file",
      })
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Import/Export Demo & Testing
          </CardTitle>
          <CardDescription>
            Test the user import/export functionality
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <h4 className="font-medium flex items-center gap-2">
                <Download className="h-4 w-4 text-green-600" />
                Export Features
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Export all users with services</li>
                <li>• JSON and CSV format support</li>
                <li>• Optional service data inclusion</li>
                <li>• Automatic file download</li>
              </ul>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="text-green-600 border-green-200">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  JSON Format
                </Badge>
                <Badge variant="outline" className="text-green-600 border-green-200">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  CSV Format
                </Badge>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium flex items-center gap-2">
                <Upload className="h-4 w-4 text-blue-600" />
                Import Features
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Bulk user creation with services</li>
                <li>• Create, Update, or Upsert modes</li>
                <li>• Automatic password hashing</li>
                <li>• Detailed import results</li>
              </ul>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="text-blue-600 border-blue-200">
                  <Users className="h-3 w-3 mr-1" />
                  Bulk Users
                </Badge>
                <Badge variant="outline" className="text-blue-600 border-blue-200">
                  <Database className="h-3 w-3 mr-1" />
                  With Services
                </Badge>
              </div>
            </div>
          </div>

          <div className="border-t pt-4">
            <h4 className="font-medium mb-3">Import Template</h4>
            <p className="text-sm text-muted-foreground mb-4">
              Download an empty JSON template to create your own import file
            </p>
            <Button 
              onClick={generateSampleUsers}
              disabled={isGenerating}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 mr-2" />
                  Download Template
                </>
              )}
            </Button>
          </div>

          <div className="bg-muted/50 p-4 rounded-lg">
            <h5 className="font-medium mb-2 flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Sample Data Structure
            </h5>
            <pre className="text-xs bg-background p-3 rounded border overflow-x-auto">
{`{
  "users": [
    {
      "name": "Alice Johnson",
      "email": "alice@example.com",
      "role": "user",
      "password": "password123",
      "emailVerified": "2024-01-10T08:30:00Z",
      "services": [
        {
          "name": "Personal Website",
          "status": "active",
          "plan": "basic",
          "serviceTypeName": "Web Hosting",
          "resource": {
            "customFields": {
              "domain": "alice-portfolio.com",
              "storage": "5GB"
            }
          },
          "expiresAt": "2025-12-31T23:59:59Z"
        }
      ]
    }
  ]
}`}
            </pre>
          </div>

          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
            <h5 className="font-medium mb-2 text-blue-800 dark:text-blue-200">
              How to Use:
            </h5>
            <ol className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
              <li>1. Click "Download Template" to get empty JSON structure</li>
              <li>2. Fill the template with your user data</li>
              <li>3. Use the "Import" button to import your data</li>
              <li>4. Use the "Export" button to backup current users</li>
              <li>5. Test different import modes (Create, Update, Upsert)</li>
            </ol>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}