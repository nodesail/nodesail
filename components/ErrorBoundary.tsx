"use client";

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import * as Icons from 'lucide-react';
import { cacheManager } from '@/lib/cache-manager';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  isClearing: boolean;
}

/**
 * Error Boundary with Auto-Cache-Clearing
 * 
 * Catches React errors and automatically clears caches to recover from:
 * - Webpack module federation errors
 * - Hydration mismatches
 * - Component loading failures
 * - Stale cache issues
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      isClearing: false,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorInfo: null,
      isClearing: false,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('🔴 Error Boundary Caught:', error, errorInfo);
    
    this.setState({
      error,
      errorInfo,
    });

    // Check if this is a cache-related error
    const isCacheError = this.isCacheRelatedError(error);
    
    if (isCacheError) {
      console.log('🧹 Cache-related error detected, auto-clearing...');
      this.handleClearCacheAndReload();
    }
  }

  /**
   * Detect if error is cache-related
   */
  private isCacheRelatedError(error: Error): boolean {
    const cacheErrorPatterns = [
      /Cannot read properties of undefined \(reading 'call'\)/i,
      /webpack/i,
      /chunk/i,
      /hydration/i,
      /module not found/i,
      /failed to fetch/i,
      /loading chunk/i,
      /unexpected token/i,
    ];

    const errorMessage = error.message || error.toString();
    return cacheErrorPatterns.some(pattern => pattern.test(errorMessage));
  }

  /**
   * Clear all caches and reload
   */
  private async handleClearCacheAndReload() {
    this.setState({ isClearing: true });

    try {
      // Clear all browser caches
      await cacheManager.invalidateAll();
      
      // Wait a moment for cache clearing to complete
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Force reload the page
      window.location.reload();
    } catch (error) {
      console.error('❌ Failed to clear cache:', error);
      this.setState({ isClearing: false });
    }
  }

  /**
   * Manual cache clear and reload
   */
  private handleManualClearCache = async () => {
    await this.handleClearCacheAndReload();
  };

  /**
   * Reset error boundary state
   */
  private handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      isClearing: false,
    });
  };

  render() {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return (
        <div className="min-h-screen bg-gradient-to-b from-red-50 to-white dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
          <Card className="max-w-2xl w-full border-red-500/20">
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="rounded-full bg-red-100 dark:bg-red-900/30 p-3">
                  <Icons.AlertTriangle className="h-8 w-8 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <CardTitle className="text-2xl">Something Went Wrong</CardTitle>
                  <CardDescription>
                    {this.isCacheRelatedError(this.state.error!) 
                      ? 'This appears to be a caching issue. We can fix this automatically.'
                      : 'An unexpected error occurred in the application.'}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Error Details */}
              <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4">
                <p className="text-sm font-mono text-red-600 dark:text-red-400 mb-2">
                  {this.state.error?.message || 'Unknown error'}
                </p>
                {process.env.NODE_ENV === 'development' && this.state.errorInfo && (
                  <details className="mt-2">
                    <summary className="text-xs text-gray-600 dark:text-gray-400 cursor-pointer hover:text-gray-800 dark:hover:text-gray-200">
                      Show stack trace
                    </summary>
                    <pre className="mt-2 text-xs text-gray-600 dark:text-gray-400 overflow-auto max-h-40">
                      {this.state.errorInfo.componentStack}
                    </pre>
                  </details>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                {this.state.isClearing ? (
                  <Button disabled className="flex-1">
                    <Icons.Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Clearing Cache...
                  </Button>
                ) : (
                  <>
                    <Button 
                      onClick={this.handleManualClearCache}
                      className="flex-1"
                      variant="default"
                    >
                      <Icons.RefreshCw className="h-4 w-4 mr-2" />
                      Clear Cache & Reload
                    </Button>
                    <Button 
                      onClick={this.handleReset}
                      className="flex-1"
                      variant="outline"
                    >
                      <Icons.RotateCcw className="h-4 w-4 mr-2" />
                      Try Again
                    </Button>
                  </>
                )}
              </div>

              {/* Help Text */}
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <div className="flex gap-2">
                  <Icons.Info className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-blue-800 dark:text-blue-200">
                    <p className="font-semibold mb-1">Quick Fixes:</p>
                    <ul className="list-disc list-inside space-y-1 text-xs">
                      <li>Click "Clear Cache & Reload" to fix most issues</li>
                      <li>If in development, restart the dev server</li>
                      <li>Check browser console for additional details</li>
                      <li>Contact support if the issue persists</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Back to Home */}
              <Button 
                onClick={() => window.location.href = '/'}
                variant="ghost"
                className="w-full"
              >
                <Icons.Home className="h-4 w-4 mr-2" />
                Go to Homepage
              </Button>
            </CardContent>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
