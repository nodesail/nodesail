'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { Download, Upload, Loader2, Info, RefreshCw, Trash2, Power, ChevronLeft, ChevronRight } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface GoogleDriveStatus {
  connected: boolean;
  email?: string;
  lastBackup?: string;
  folderName?: string;
}

interface BackupFile {
  id: string;
  name: string;
  size: string;
  created: string;
  webViewLink?: string;
}

export default function BackupRestore() {
  const [googleDriveStatus, setGoogleDriveStatus] = useState<GoogleDriveStatus>({ connected: false });
  const [isLoadingStatus, setIsLoadingStatus] = useState(true);
  const [isBackingUpToDrive, setIsBackingUpToDrive] = useState(false);
  const [backupFiles, setBackupFiles] = useState<BackupFile[]>([]);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [scheduleEnabled, setScheduleEnabled] = useState(false);
  const [scheduleTime, setScheduleTime] = useState('0 2 * * *'); // Cron format
  const [isUpdatingSchedule, setIsUpdatingSchedule] = useState(false);
  const [nextBackupTime, setNextBackupTime] = useState<string | null>(null);
  const [nextBackupTimestamp, setNextBackupTimestamp] = useState<Date | null>(null);
  const [timeUntilBackup, setTimeUntilBackup] = useState<string>('');

  // Pagination & Selection
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());
  const [isDeletingBulk, setIsDeletingBulk] = useState(false);
  const [isUploadingManual, setIsUploadingManual] = useState(false);
  const [isDownloadingLocal, setIsDownloadingLocal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const itemsPerPage = 20;

  useEffect(() => {
    fetchGoogleDriveStatus();
    fetchBackupSchedule();
  }, []);

  const fetchBackupSchedule = async () => {
    try {
      const response = await fetch('/api/backup/schedule');
      if (response.ok) {
        const data = await response.json();
        setScheduleEnabled(data.enabled);
        setScheduleTime(data.cron);
        updateNextBackupTime(data.cron, data.enabled);
      }
    } catch (error) {
      console.error('Failed to fetch backup schedule:', error);
    }
  };

  const calculateNextBackupTime = (cron: string): Date | null => {
    const now = new Date();

    if (cron === '*/1 * * * *') {
      // Every 1 minute
      return new Date(now.getTime() + 60 * 1000);
    } else if (cron === '*/5 * * * *') {
      // Every 5 minutes
      const minutes = now.getMinutes();
      const nextMinute = Math.ceil((minutes + 1) / 5) * 5;
      const next = new Date(now);
      next.setMinutes(nextMinute, 0, 0);
      if (next <= now) next.setTime(next.getTime() + 5 * 60 * 1000);
      return next;
    } else if (cron === '0 */6 * * *') {
      // Every 6 hours
      const hours = now.getHours();
      const nextHour = Math.ceil((hours + 1) / 6) * 6;
      const next = new Date(now);
      next.setHours(nextHour, 0, 0, 0);
      if (next <= now) next.setTime(next.getTime() + 6 * 60 * 60 * 1000);
      return next;
    } else if (cron === '0 2 * * *') {
      // Daily at 2:00 AM
      const next = new Date(now);
      next.setHours(2, 0, 0, 0);
      if (next <= now) next.setDate(next.getDate() + 1);
      return next;
    } else if (cron === '0 3 * * *') {
      // Daily at 3:00 AM
      const next = new Date(now);
      next.setHours(3, 0, 0, 0);
      if (next <= now) next.setDate(next.getDate() + 1);
      return next;
    } else if (cron === '0 0 * * 0') {
      // Weekly (Sunday at midnight)
      const next = new Date(now);
      next.setHours(0, 0, 0, 0);
      const daysUntilSunday = (7 - next.getDay()) % 7;
      next.setDate(next.getDate() + (daysUntilSunday || 7));
      return next;
    } else if (cron === '0 0 1 * *') {
      // Monthly (1st day at midnight)
      const next = new Date(now);
      next.setDate(1);
      next.setHours(0, 0, 0, 0);
      if (next <= now) {
        next.setMonth(next.getMonth() + 1);
      }
      return next;
    }

    return null;
  };

  const updateNextBackupTime = (cron: string, enabled: boolean) => {
    if (!enabled) {
      setNextBackupTime(null);
      setNextBackupTimestamp(null);
      return;
    }

    const nextTime = calculateNextBackupTime(cron);
    setNextBackupTimestamp(nextTime);

    // Set initial display text
    if (cron === '*/1 * * * *') {
      setNextBackupTime('Every 1 minute');
    } else if (cron === '*/5 * * * *') {
      setNextBackupTime('Every 5 minutes');
    } else if (cron === '0 */6 * * *') {
      setNextBackupTime('Every 6 hours');
    } else if (cron === '0 2 * * *') {
      setNextBackupTime('Daily at 2:00 AM');
    } else if (cron === '0 3 * * *') {
      setNextBackupTime('Daily at 3:00 AM');
    } else if (cron === '0 0 * * 0') {
      setNextBackupTime('Weekly (Sunday)');
    } else if (cron === '0 0 1 * *') {
      setNextBackupTime('Monthly (1st day)');
    } else {
      setNextBackupTime('According to schedule');
    }
  };

  // Real-time countdown timer
  useEffect(() => {
    if (!scheduleEnabled || !nextBackupTimestamp) {
      setTimeUntilBackup('');
      return;
    }

    const updateCountdown = () => {
      const now = new Date();
      const diff = nextBackupTimestamp.getTime() - now.getTime();

      if (diff <= 0) {
        // Backup should have run, recalculate next time
        const newNextTime = calculateNextBackupTime(scheduleTime);
        setNextBackupTimestamp(newNextTime);
        setTimeUntilBackup('Running now...');
        return;
      }

      const seconds = Math.floor(diff / 1000);
      const minutes = Math.floor(seconds / 60);
      const hours = Math.floor(minutes / 60);
      const days = Math.floor(hours / 24);

      if (days > 0) {
        setTimeUntilBackup(`in ${days}d ${hours % 24}h`);
      } else if (hours > 0) {
        setTimeUntilBackup(`in ${hours}h ${minutes % 60}m`);
      } else if (minutes > 0) {
        setTimeUntilBackup(`in ${minutes}m ${seconds % 60}s`);
      } else {
        setTimeUntilBackup(`in ${seconds}s`);
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [scheduleEnabled, nextBackupTimestamp, scheduleTime]);

  const handleScheduleToggle = async (enabled: boolean) => {
    setIsUpdatingSchedule(true);
    console.log(`[FRONTEND] Toggling schedule - enabled: ${enabled}, cron: ${scheduleTime}`);
    try {
      const response = await fetch('/api/backup/schedule', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          enabled,
          cron: scheduleTime,
        }),
      });

      if (!response.ok) throw new Error('Failed to update schedule');

      setScheduleEnabled(enabled);
      updateNextBackupTime(scheduleTime, enabled);

      toast({
        title: enabled ? 'Schedule Enabled ✅' : 'Schedule Disabled',
        description: enabled
          ? `Automatic backups will run ${nextBackupTime || 'according to schedule'}`
          : 'Automatic backups have been disabled',
      });
    } catch (error) {
      console.error('Failed to update schedule:', error);
      toast({
        title: 'Update Failed',
        description: 'Failed to update backup schedule',
        variant: 'destructive',
      });
    } finally {
      setIsUpdatingSchedule(false);
    }
  };

  const handleScheduleTimeChange = async (newTime: string) => {
    console.log(`[FRONTEND] Frequency changed to: ${newTime}`);
    setScheduleTime(newTime);
    updateNextBackupTime(newTime, scheduleEnabled);

    if (scheduleEnabled) {
      // Update schedule immediately if enabled
      try {
        const response = await fetch('/api/backup/schedule', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            enabled: true,
            cron: newTime,
          }),
        });

        if (response.ok) {
          toast({
            title: 'Schedule Updated',
            description: `Backup schedule changed successfully`,
          });
        }
      } catch (error) {
        console.error('Failed to update schedule time:', error);
      }
    }
  };

  useEffect(() => {
    if (googleDriveStatus.connected) {
      fetchBackupFiles();
    }
  }, [googleDriveStatus.connected]);

  const fetchGoogleDriveStatus = async () => {
    try {
      const response = await fetch('/api/backup/google-drive/status');
      if (response.ok) {
        const data = await response.json();
        setGoogleDriveStatus(data);
      }
    } catch (error) {
      console.error('Failed to fetch Google Drive status:', error);
    } finally {
      setIsLoadingStatus(false);
    }
  };

  const fetchBackupFiles = async () => {
    setIsLoadingFiles(true);
    try {
      const response = await fetch('/api/backup/google-drive/list');
      const data = await response.json();
      
      if (response.ok) {
        setBackupFiles(data.files || []);
      } else {
        // Handle specific error types
        if (data.errorType === 'INSUFFICIENT_SCOPES' || data.errorType === 'AUTH_EXPIRED') {
          toast({
            title: 'Reconnection Required',
            description: data.error || 'Please disconnect and reconnect Google Drive to restore access.',
            variant: 'destructive',
          });
          // Optionally auto-disconnect
          setGoogleDriveStatus({ connected: false });
        } else if (data.errorType === 'RATE_LIMIT') {
          toast({
            title: 'Rate Limit Exceeded',
            description: 'Too many requests. Please wait a few minutes and try again.',
            variant: 'destructive',
          });
        } else if (data.errorType === 'NETWORK_ERROR') {
          toast({
            title: 'Network Error',
            description: 'Unable to connect to Google Drive. Check your internet connection.',
            variant: 'destructive',
          });
        } else if (data.errorType === 'FOLDER_NOT_FOUND') {
          // Not an error, just empty
          setBackupFiles([]);
        } else {
          toast({
            title: 'Error Loading Backups',
            description: data.error || 'Failed to load backup files. Please try again.',
            variant: 'destructive',
          });
        }
      }
    } catch (error) {
      console.error('Failed to fetch backup files:', error);
      toast({
        title: 'Connection Error',
        description: 'Unable to reach the server. Please check your connection.',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingFiles(false);
    }
  };

  const handleConnectGoogleDrive = async () => {
    try {
      const response = await fetch('/api/backup/google-drive/auth-url');
      if (!response.ok) throw new Error('Failed to get auth URL');

      const { url } = await response.json();
      window.location.href = url;
    } catch (error) {
      console.error('Failed to connect Google Drive:', error);
      toast({
        title: 'Connection Failed',
        description: 'Failed to connect to Google Drive. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleDisconnectGoogleDrive = async () => {
    try {
      const response = await fetch('/api/backup/google-drive/disconnect', {
        method: 'POST',
      });

      if (!response.ok) throw new Error('Failed to disconnect');

      setGoogleDriveStatus({ connected: false });
      setBackupFiles([]);
      toast({
        title: 'Disconnected',
        description: 'Google Drive has been disconnected successfully.',
      });
    } catch (error) {
      console.error('Failed to disconnect Google Drive:', error);
      toast({
        title: 'Disconnection Failed',
        description: 'Failed to disconnect Google Drive. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleBackupToGoogleDrive = async () => {
    setIsBackingUpToDrive(true);

    try {
      const response = await fetch('/api/backup/google-drive/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to backup to Google Drive');
      }

      toast({
        title: 'Backup Successful',
        description: `Backup has been uploaded to Google Drive successfully.`,
      });

      await fetchGoogleDriveStatus();
      await fetchBackupFiles();
    } catch (error) {
      console.error('Backup to Google Drive error:', error);
      toast({
        title: 'Backup Failed',
        description: error instanceof Error ? error.message : 'Failed to backup to Google Drive',
        variant: 'destructive',
      });
    } finally {
      setIsBackingUpToDrive(false);
    }
  };

  const handleManualUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.name.endsWith('.json')) {
      toast({
        title: 'Invalid File',
        description: 'Please select a valid JSON backup file.',
        variant: 'destructive',
      });
      return;
    }

    // Validate file size (max 50MB)
    const maxSize = 50 * 1024 * 1024; // 50MB
    if (file.size > maxSize) {
      toast({
        title: 'File Too Large',
        description: 'Backup file must be less than 50MB.',
        variant: 'destructive',
      });
      return;
    }

    // Confirm restore action
    if (!confirm(`Are you sure you want to restore from "${file.name}"? This will overwrite all existing data in the database.`)) {
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    setIsUploadingManual(true);

    try {
      // Read and validate JSON structure
      const fileContent = await file.text();
      let backupData;
      
      try {
        backupData = JSON.parse(fileContent);
      } catch (parseError) {
        throw new Error('Invalid JSON file format');
      }

      // Validate backup structure
      if (!backupData.version || !backupData.timestamp || !backupData.databases) {
        throw new Error('Invalid backup file structure. Missing required fields (version, timestamp, databases).');
      }

      // Upload and restore directly from local file
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/backup/restore-local', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to restore backup');
      }

      const result = await response.json();

      toast({
        title: 'Restore Successful ✅',
        description: `Database restored from "${file.name}". ${result.recordsRestored || 0} records restored.`,
      });

      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      // Refresh the page after 2 seconds to show updated data
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    } catch (error) {
      console.error('Manual restore error:', error);
      toast({
        title: 'Restore Failed',
        description: error instanceof Error ? error.message : 'Failed to restore backup',
        variant: 'destructive',
      });
      
      // Reset file input on error
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } finally {
      setIsUploadingManual(false);
    }
  };

  const handleDownloadLocalBackup = async () => {
    setIsDownloadingLocal(true);

    try {
      const response = await fetch('/api/backup/download-local', {
        method: 'POST',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create backup');
      }

      // Get the blob from response
      const blob = await response.blob();
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      
      // Generate filename with timestamp
      const timestamp = new Date().toISOString().split('T')[0];
      const timeString = new Date().toISOString().split('T')[1].split('.')[0].replace(/:/g, '-');
      a.download = `nodesail.com-backup-${timestamp}-${timeString}.json`;
      
      document.body.appendChild(a);
      a.click();
      
      // Cleanup
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: 'Download Started',
        description: 'Backup file is being downloaded to your computer.',
      });
    } catch (error) {
      console.error('Download local backup error:', error);
      toast({
        title: 'Download Failed',
        description: error instanceof Error ? error.message : 'Failed to download backup',
        variant: 'destructive',
      });
    } finally {
      setIsDownloadingLocal(false);
    }
  };

  const handleDownloadBackup = async (fileId: string, fileName: string) => {
    try {
      const response = await fetch(`/api/backup/google-drive/download/${fileId}`);
      if (!response.ok) throw new Error('Failed to download backup');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: 'Download Started',
        description: 'Backup file is being downloaded.',
      });
    } catch (error) {
      console.error('Download error:', error);
      toast({
        title: 'Download Failed',
        description: 'Failed to download backup file.',
        variant: 'destructive',
      });
    }
  };

  const handleRestoreBackup = async (fileId: string, fileName: string) => {
    if (!confirm(`Are you sure you want to restore from ${fileName}? This will overwrite all existing data.`)) {
      return;
    }

    try {
      const response = await fetch(`/api/backup/google-drive/restore/${fileId}`, {
        method: 'POST',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to restore backup');
      }

      const result = await response.json();

      toast({
        title: 'Restore Successful',
        description: `Database restored successfully. ${result.recordsRestored || 0} records restored.`,
      });
    } catch (error) {
      console.error('Restore error:', error);
      toast({
        title: 'Restore Failed',
        description: error instanceof Error ? error.message : 'Failed to restore backup',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteBackup = async (fileId: string, fileName: string) => {
    if (!confirm(`Are you sure you want to delete ${fileName}?`)) {
      return;
    }

    try {
      const response = await fetch(`/api/backup/google-drive/delete/${fileId}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete backup');

      toast({
        title: 'Backup Deleted',
        description: 'Backup file has been deleted successfully.',
      });

      await fetchBackupFiles();
      setSelectedFiles(new Set());
    } catch (error) {
      console.error('Delete error:', error);
      toast({
        title: 'Delete Failed',
        description: 'Failed to delete backup file.',
        variant: 'destructive',
      });
    }
  };

  const handleBulkDelete = async () => {
    if (selectedFiles.size === 0) return;

    if (!confirm(`Are you sure you want to delete ${selectedFiles.size} backup file(s)?`)) {
      return;
    }

    setIsDeletingBulk(true);
    let successCount = 0;
    let failCount = 0;

    try {
      for (const fileId of selectedFiles) {
        try {
          const response = await fetch(`/api/backup/google-drive/delete/${fileId}`, {
            method: 'DELETE',
          });

          if (response.ok) {
            successCount++;
          } else {
            failCount++;
          }
        } catch (error) {
          failCount++;
        }
      }

      if (successCount > 0) {
        toast({
          title: 'Bulk Delete Complete',
          description: `${successCount} backup(s) deleted successfully${failCount > 0 ? `, ${failCount} failed` : ''}.`,
        });
      }

      await fetchBackupFiles();
      setSelectedFiles(new Set());
    } catch (error) {
      console.error('Bulk delete error:', error);
      toast({
        title: 'Bulk Delete Failed',
        description: 'Failed to delete selected backups.',
        variant: 'destructive',
      });
    } finally {
      setIsDeletingBulk(false);
    }
  };

  const toggleFileSelection = (fileId: string) => {
    const newSelection = new Set(selectedFiles);
    if (newSelection.has(fileId)) {
      newSelection.delete(fileId);
    } else {
      newSelection.add(fileId);
    }
    setSelectedFiles(newSelection);
  };

  const toggleSelectAll = () => {
    if (selectedFiles.size === paginatedFiles.length) {
      setSelectedFiles(new Set());
    } else {
      setSelectedFiles(new Set(paginatedFiles.map(f => f.id)));
    }
  };

  // Pagination calculations
  const totalPages = Math.ceil(backupFiles.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedFiles = backupFiles.slice(startIndex, endIndex);

  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Backup & Restore</h1>
        <p className="text-muted-foreground mt-1">Backup and restore data using Google Drive</p>
      </div>

      {/* Google Drive Backup Section */}
      <div className="bg-card border rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold">Google Drive Backup</h2>
            {isLoadingStatus ? (
              <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                <Loader2 className="h-3 w-3 animate-spin" />
                Loading status...
              </p>
            ) : googleDriveStatus.connected ? (
              <p className="text-sm text-muted-foreground mt-1">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-green-500"></span>
                  Connected to "{googleDriveStatus.folderName || 'Database Backups'}" folder
                </span>
              </p>
            ) : (
              <p className="text-sm text-muted-foreground mt-1">Not connected</p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={handleDownloadLocalBackup}
              disabled={isDownloadingLocal || isBackingUpToDrive || isUploadingManual}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              {isDownloadingLocal ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Downloading...
                </>
              ) : (
                <>
                  <Download className="mr-2 h-4 w-4" />
                  Download Backup
                </>
              )}
            </Button>
            <Button
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploadingManual || isBackingUpToDrive || isDownloadingLocal}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              {isUploadingManual ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Restoring...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Restore from File
                </>
              )}
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleManualUpload}
              className="hidden"
            />
            {googleDriveStatus.connected ? (
              <>
                <Button
                  onClick={handleBackupToGoogleDrive}
                  disabled={isBackingUpToDrive || isUploadingManual || isDownloadingLocal}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {isBackingUpToDrive ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Download className="mr-2 h-4 w-4" />
                      Backup to Drive
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={handleDisconnectGoogleDrive}
                  className="border-gray-600 text-gray-300 hover:bg-gray-700"
                >
                  Disconnect
                </Button>
              </>
            ) : (
              <Button
                onClick={handleConnectGoogleDrive}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                Connect Google Drive
              </Button>
            )}
          </div>
        </div>

        {/* Automatic Backup Schedule */}
        {googleDriveStatus.connected && (
          <div className="mt-6">
            <div className="flex items-center justify-between mb-3">
              <div>
                <label className="text-sm font-medium">Automatic Backup Schedule</label>
                {scheduleEnabled && (
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-xs text-muted-foreground">
                      {nextBackupTime}
                    </p>
                    {timeUntilBackup && (
                      <span className="text-xs font-mono bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded">
                        {timeUntilBackup}
                      </span>
                    )}
                  </div>
                )}
                <p className="text-xs text-muted-foreground mt-1">
                  💡 Automatically keeps only the 50 most recent backups
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Select value={scheduleTime} onValueChange={handleScheduleTimeChange} disabled={scheduleEnabled || isUpdatingSchedule}>
                <SelectTrigger className="w-[240px]">
                  <SelectValue placeholder="Select frequency..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="*/1 * * * *">🧪 Every 1 minute (Test)</SelectItem>
                  <SelectItem value="*/5 * * * *">⚡ Every 5 minutes (Test)</SelectItem>
                  <SelectItem value="0 */6 * * *">⏰ Every 6 hours</SelectItem>
                  <SelectItem value="0 2 * * *">🌙 Daily at 2:00 AM</SelectItem>
                  <SelectItem value="0 3 * * *">🌙 Daily at 3:00 AM</SelectItem>
                  <SelectItem value="0 0 * * 0">📅 Weekly (Sunday)</SelectItem>
                  <SelectItem value="0 0 1 * *">📅 Monthly (1st day)</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant={scheduleEnabled ? "destructive" : "default"}
                size="sm"
                onClick={() => handleScheduleToggle(!scheduleEnabled)}
                disabled={isUpdatingSchedule}
                className={scheduleEnabled ? "" : "bg-green-600 hover:bg-green-700"}
              >
                {isUpdatingSchedule ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : scheduleEnabled ? (
                  <>
                    <Power className="mr-2 h-4 w-4" />
                    Disable
                  </>
                ) : (
                  <>
                    <Power className="mr-2 h-4 w-4" />
                    Enable
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Connect Google Drive Info Box */}
      {!googleDriveStatus.connected && (
        <div className="bg-blue-950/30 border border-blue-900/50 rounded-lg p-6">
          <div className="flex gap-3">
            <Info className="h-5 w-5 text-blue-400 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-medium text-blue-100 mb-1">Connect Google Drive to Enable Backups</h3>
              <p className="text-sm text-blue-200/80">
                All backups are stored in Google Drive. Connect your account to start backing up your data.
              </p>
              <Button
                onClick={handleConnectGoogleDrive}
                className="mt-4 bg-blue-600 hover:bg-blue-700"
              >
                Connect Google Drive
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Google Drive Backups Table */}
      {googleDriveStatus.connected && (
        <div className="bg-card border rounded-lg">
          <div className="flex items-center justify-between p-6 border-b">
            <div className="flex items-center gap-4">
              <h2 className="text-xl font-semibold">Google Drive Backups</h2>
              {backupFiles.length > 0 && (
                <span className={`text-sm ${backupFiles.length >= 50 ? 'text-orange-500 font-medium' : 'text-muted-foreground'}`}>
                  ({backupFiles.length}/50 backups)
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {selectedFiles.size > 0 && (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleBulkDelete}
                  disabled={isDeletingBulk}
                >
                  {isDeletingBulk ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete ({selectedFiles.size})
                    </>
                  )}
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={fetchBackupFiles}
                disabled={isLoadingFiles}
              >
                {isLoadingFiles ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
                <span className="ml-2">Refresh</span>
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr className="border-b">
                  <th className="w-12 p-4">
                    {backupFiles.length > 0 && (
                      <Checkbox
                        checked={selectedFiles.size === paginatedFiles.length && paginatedFiles.length > 0}
                        onCheckedChange={toggleSelectAll}
                      />
                    )}
                  </th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground uppercase">Name</th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground uppercase">Size</th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground uppercase">Created</th>
                  <th className="text-right p-4 text-sm font-medium text-muted-foreground uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoadingFiles ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-muted-foreground">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                      Loading backups...
                    </td>
                  </tr>
                ) : backupFiles.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-muted-foreground">
                      No backups found. Create your first backup to get started.
                    </td>
                  </tr>
                ) : (
                  paginatedFiles.map((file) => (
                    <tr key={file.id} className="border-b hover:bg-muted/30 transition-colors">
                      <td className="p-4">
                        <Checkbox
                          checked={selectedFiles.has(file.id)}
                          onCheckedChange={() => toggleFileSelection(file.id)}
                        />
                      </td>
                      <td className="p-4 font-mono text-sm">{file.name}</td>
                      <td className="p-4 text-sm text-muted-foreground">{file.size}</td>
                      <td className="p-4 text-sm text-muted-foreground">{file.created}</td>
                      <td className="p-4">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDownloadBackup(file.id, file.name)}
                            title="Download"
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRestoreBackup(file.id, file.name)}
                            title="Restore"
                          >
                            <Upload className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteBackup(file.id, file.name)}
                            title="Delete"
                            className="text-red-500 hover:text-red-600 hover:bg-red-500/10"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {backupFiles.length > itemsPerPage && (
            <div className="flex items-center justify-between p-4 border-t">
              <div className="text-sm text-muted-foreground">
                Showing {startIndex + 1} to {Math.min(endIndex, backupFiles.length)} of {backupFiles.length} backups
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                    // Show first page, last page, current page, and pages around current
                    if (
                      page === 1 ||
                      page === totalPages ||
                      (page >= currentPage - 1 && page <= currentPage + 1)
                    ) {
                      return (
                        <Button
                          key={page}
                          variant={currentPage === page ? "default" : "outline"}
                          size="sm"
                          onClick={() => goToPage(page)}
                          className="w-9"
                        >
                          {page}
                        </Button>
                      );
                    } else if (page === currentPage - 2 || page === currentPage + 2) {
                      return <span key={page} className="px-1">...</span>;
                    }
                    return null;
                  })}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
