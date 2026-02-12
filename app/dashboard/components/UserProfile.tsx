'use client';

import { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from '@/components/ui/use-toast';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Loader2, Copy, Camera, Edit2, Check, X } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';


export default function UserProfile() {
  const { data: session, update } = useSession();
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isNameLoading, setIsNameLoading] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [editedName, setEditedName] = useState('');
  const [error, setError] = useState<string | null>(null);

  
  // Initialize edited name when session is available and set loading state
  useEffect(() => {
    if (session?.user?.name && !editedName) {
      setEditedName(session.user.name);
    }
    // Simulate initial loading for skeleton animation
    if (session) {
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [session?.user?.name, editedName, session]);
  
  const handleCancel = () => {
    setIsChangingPassword(false);
    setNewPassword('');
    setConfirmPassword('');
    setError(null);
  };
  
  const handleCancelNameEdit = () => {
    setIsEditingName(false);
    setEditedName(session?.user?.name || '');
    setError(null);
  };
  
  const handleNameSubmit = async () => {
    if (!editedName.trim()) {
      setError('Name cannot be empty');
      return;
    }
    
    if (editedName.trim() === session?.user?.name) {
      setIsEditingName(false);
      return;
    }
    
    setIsNameLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/users/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: editedName.trim()
        }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to update name');
      }
      
      // Update the session with new name
      await update({
        ...session,
        user: {
          ...session?.user,
          name: editedName.trim()
        }
      });
      
      toast({
        title: 'Name updated',
        description: 'Your name has been changed successfully.',
      });
      
      setIsEditingName(false);
    } catch (error: any) {
      setError(error.message || 'Failed to update name');
    } finally {
      setIsNameLoading(false);
    }
  };
  
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsNameLoading(true); // Use setIsNameLoading for form submission loading
    setError(null);
    
    // Validate password
    if (!newPassword) {
      setError('New password is required');
      setIsNameLoading(false);
      return;
    }
    
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match');
      setIsNameLoading(false);
      return;
    }
    
    try {
      const response = await fetch('/api/users/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          newPassword
        }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to update password');
      }
      
      toast({
        title: 'Password updated',
        description: 'Your password has been changed successfully.',
      });
      
      // Reset password fields and form state
      setNewPassword('');
      setConfirmPassword('');
      setIsChangingPassword(false);
    } catch (error: any) {
      setError(error.message || 'Failed to update password');
    } finally {
      setIsNameLoading(false);
    }
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await handlePasswordSubmit(e);
  };
  
  const copyUserId = () => {
    if (session?.user?.id) {
      navigator.clipboard.writeText(session.user.id);
      toast({
        title: "Copied!",
        description: "User ID copied to clipboard",
        duration: 2000,
      });
    }
  };


  
  return (
    <div className="w-full flex flex-col items-center justify-start min-h-screen pt-8 space-y-4 md:space-y-8">
      {error && (
        <Alert variant="destructive" className="mb-4 md:mb-6 w-full max-w-4xl">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Profile Header Section - Centered */}
      <div className="w-full max-w-4xl flex justify-center">
        <div className="p-4 md:p-8 w-full">
          {isLoading ? (
            /* Profile Header Skeleton - Centered */
            <div className="flex flex-col items-center space-y-4 animate-pulse">
              <div className="h-16 w-16 md:h-20 md:w-20 border-4 border-gray-300 dark:border-gray-600/50 rounded-full bg-gray-200 dark:bg-gray-700"></div>
              
              <div className="space-y-2 text-center">
                <div className="h-6 md:h-8 bg-gray-200 dark:bg-gray-700 rounded w-48 md:w-64 mx-auto"></div>
                <div className="h-4 md:h-5 bg-gray-200 dark:bg-gray-700 rounded w-56 md:w-72 mx-auto"></div>
                <div className="flex items-center gap-2 md:gap-3 justify-center">
                  <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-32"></div>
                  <div className="h-6 w-6 bg-gray-200 dark:bg-gray-700 rounded"></div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center space-y-4">
              <Avatar className="h-16 w-16 md:h-20 md:w-20 border-4 border-blue-300/60 dark:border-blue-700/50">
                <AvatarImage src={session?.user?.image || undefined} />
                <AvatarFallback className="bg-gradient-to-br from-blue-600 to-purple-600 text-white text-xl md:text-2xl font-bold">
                  {(session?.user?.name || 'U').charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              
              <div className="space-y-2 text-center">
                {isEditingName ? (
                  <div className="flex items-center justify-center gap-2 md:gap-3">
                    <Input
                      value={editedName}
                      onChange={(e) => setEditedName(e.target.value)}
                      className="bg-white dark:bg-gray-800 border-blue-300/60 dark:border-blue-700/50 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-blue-500/20 dark:focus:ring-blue-400/20 text-xl md:text-2xl font-bold w-48 md:w-64 shadow-sm text-center"
                      placeholder="Enter your full name"
                    />
                    <Button 
                      variant="ghost" 
                      size="icon"
                      className="h-8 w-8 md:h-9 md:w-9 text-green-600 hover:text-green-700 hover:bg-green-100/80 dark:text-green-400 dark:hover:text-green-300 dark:hover:bg-green-900/20 flex-shrink-0 shadow-sm border border-green-200 dark:border-green-800/50"
                      onClick={handleNameSubmit}
                      disabled={isNameLoading}
                    >
                      {isNameLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Check className="h-4 w-4" />
                      )}
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      className="h-8 w-8 md:h-9 md:w-9 text-gray-500 hover:text-gray-700 hover:bg-gray-100/80 dark:text-gray-400 dark:hover:text-gray-300 dark:hover:bg-gray-800/50 flex-shrink-0 shadow-sm border border-gray-200 dark:border-gray-700/50"
                      onClick={handleCancelNameEdit}
                      disabled={isNameLoading}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2 md:gap-3">
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100 text-center">{session?.user?.name || 'User'}</h1>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      className="h-6 w-6 md:h-7 md:w-7 text-blue-500 hover:text-blue-700 hover:bg-blue-100/80 dark:text-blue-400 dark:hover:text-blue-300 dark:hover:bg-blue-900/20 flex-shrink-0 transition-all duration-200 border border-blue-200/60 dark:border-blue-800/50 rounded-md"
                      onClick={() => setIsEditingName(true)}
                    >
                      <Edit2 className="h-3 w-3 md:h-4 md:w-4" />
                    </Button>
                  </div>
                )}
                
                <p className="text-gray-700 dark:text-gray-300 text-base md:text-lg font-medium text-center">{session?.user?.email}</p>
                
                <div className="flex items-center justify-center gap-2 md:gap-3 text-sm text-gray-600 dark:text-gray-400">
                  <span className="font-mono bg-blue-50 dark:bg-blue-950/30 px-2 py-1 md:px-3 md:py-1 rounded-md border border-blue-200/50 dark:border-blue-800/50 text-xs md:text-sm text-blue-700 dark:text-blue-300">
                    ID: {session?.user?.id}
                  </span>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-6 w-6 md:h-7 md:w-7 hover:bg-blue-100/60 dark:hover:bg-blue-900/20 transition-all duration-200 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300" 
                    onClick={copyUserId}
                  >
                    <Copy className="h-3 w-3" />
                    <span className="sr-only">Copy ID</span>
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Password Management Section - Small Container Only */}
      <div className="w-full max-w-2xl flex justify-center">
        {isLoading ? (
          /* Security Settings Skeleton */
          <div className="animate-pulse bg-blue-50/30 dark:bg-gray-800/30 rounded-lg p-4 md:p-6 border border-blue-200/50 dark:border-gray-700/30 shadow-inner w-full">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-3 md:space-y-0">
              <div>
                <div className="h-5 md:h-6 bg-gray-200 dark:bg-gray-700 rounded w-20 mb-1"></div>
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-64"></div>
              </div>
              <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-32"></div>
            </div>
          </div>
        ) : (
          <>
            {isChangingPassword ? (
              <div className="bg-blue-50/30 dark:bg-gray-800/40 rounded-lg p-4 md:p-6 border border-blue-200/50 dark:border-blue-800/30 shadow-inner w-full">
                <div className="flex justify-between items-center mb-4 md:mb-6">
                  <h3 className="text-base md:text-lg font-medium text-gray-800 dark:text-gray-100">Update Password</h3>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="text-gray-600 hover:text-gray-800 hover:bg-gray-100/80 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-700/50 transition-all duration-200"
                    onClick={handleCancel}
                  >
                    Cancel
                  </Button>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
                  <div className="space-y-4 md:grid md:grid-cols-2 md:gap-6 md:space-y-0">
                    <div className="space-y-2">
                      <Label htmlFor="newPassword" className="text-gray-800 dark:text-gray-200 font-medium">New Password</Label>
                      <Input
                        id="newPassword"
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="bg-white dark:bg-gray-800 border-blue-300/60 dark:border-blue-700/50 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-blue-500/20 dark:focus:ring-blue-400/20 h-10 md:h-11 shadow-sm"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword" className="text-gray-800 dark:text-gray-200 font-medium">Confirm Password</Label>
                      <Input
                        id="confirmPassword"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="bg-white dark:bg-gray-800 border-blue-300/60 dark:border-blue-700/50 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-blue-500/20 dark:focus:ring-blue-400/20 h-10 md:h-11 shadow-sm"
                      />
                    </div>
                  </div>
                  
                  <div className="pt-2 md:pt-4 border-t border-blue-200/50 dark:border-blue-800/30">
                    <Button 
                      type="submit" 
                      disabled={isNameLoading}
                      className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700 text-white px-6 md:px-8 py-2 font-medium transition-all duration-200 shadow-lg hover:shadow-blue-500/20 w-full md:w-auto md:ml-auto md:block"
                    >
                      {isNameLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Updating Password...
                        </>
                      ) : (
                        'Update Password'
                      )}
                    </Button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="bg-blue-50/30 dark:bg-gray-800/30 rounded-lg p-4 md:p-6 border border-blue-200/50 dark:border-blue-800/30 shadow-inner w-full">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-3 md:space-y-0">
                  <div>
                    <h3 className="text-base md:text-lg font-medium text-gray-800 dark:text-gray-100 mb-1">Password</h3>
                    <p className="text-gray-700 dark:text-gray-300 text-sm">Click "Change Password" to update your password</p>
                  </div>
                  <Button 
                    variant="outline" 
                    className="border-blue-500/70 text-blue-600 hover:bg-blue-100/80 hover:border-blue-600 dark:border-blue-600/50 dark:text-blue-400 dark:hover:bg-blue-600/10 dark:hover:border-blue-500 dark:bg-transparent transition-all duration-200 shadow-sm"
                    onClick={() => setIsChangingPassword(true)}
                  >
                    Change Password
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
} 