/**
 * Cache Health Check Endpoint
 * 
 * Provides information about cache status and allows manual cache clearing
 * 
 * GET /api/cache-health - Get cache status
 * POST /api/cache-health - Clear all caches
 */

import { NextRequest, NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';
import path from 'path';

const execAsync = promisify(exec);

interface CacheStatus {
  timestamp: string;
  environment: string;
  caches: {
    nextCache: {
      exists: boolean;
      size?: string;
      path: string;
    };
    nodeModulesCache: {
      exists: boolean;
      size?: string;
      path: string;
    };
  };
  recommendations: string[];
}

/**
 * Get directory size
 */
async function getDirectorySize(dirPath: string): Promise<string> {
  try {
    if (!fs.existsSync(dirPath)) {
      return '0 MB';
    }

    const command = process.platform === 'win32'
      ? `powershell -command "(Get-ChildItem -Path '${dirPath}' -Recurse | Measure-Object -Property Length -Sum).Sum / 1MB"`
      : `du -sm "${dirPath}" | cut -f1`;

    const { stdout } = await execAsync(command);
    const sizeMB = parseFloat(stdout.trim());
    
    if (sizeMB > 1024) {
      return `${(sizeMB / 1024).toFixed(2)} GB`;
    }
    return `${sizeMB.toFixed(2)} MB`;
  } catch (error) {
    return 'Unknown';
  }
}

/**
 * Clear cache directories
 */
async function clearCaches(): Promise<{ success: boolean; message: string; cleared: string[] }> {
  const cacheDirs = [
    { name: '.next', path: path.join(process.cwd(), '.next') },
    { name: 'node_modules/.cache', path: path.join(process.cwd(), 'node_modules', '.cache') },
  ];

  const cleared: string[] = [];
  const errors: string[] = [];

  for (const cache of cacheDirs) {
    try {
      if (fs.existsSync(cache.path)) {
        const command = process.platform === 'win32'
          ? `rmdir /s /q "${cache.path}"`
          : `rm -rf "${cache.path}"`;

        await execAsync(command);
        cleared.push(cache.name);
      }
    } catch (error) {
      errors.push(`${cache.name}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  if (errors.length > 0) {
    return {
      success: false,
      message: `Failed to clear some caches: ${errors.join(', ')}`,
      cleared,
    };
  }

  return {
    success: true,
    message: `Successfully cleared ${cleared.length} cache(s)`,
    cleared,
  };
}

/**
 * GET - Get cache status
 */
export async function GET(request: NextRequest) {
  try {
    const nextCachePath = path.join(process.cwd(), '.next');
    const nodeModulesCachePath = path.join(process.cwd(), 'node_modules', '.cache');

    const nextCacheExists = fs.existsSync(nextCachePath);
    const nodeModulesCacheExists = fs.existsSync(nodeModulesCachePath);

    const status: CacheStatus = {
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'unknown',
      caches: {
        nextCache: {
          exists: nextCacheExists,
          size: nextCacheExists ? await getDirectorySize(nextCachePath) : undefined,
          path: nextCachePath,
        },
        nodeModulesCache: {
          exists: nodeModulesCacheExists,
          size: nodeModulesCacheExists ? await getDirectorySize(nodeModulesCachePath) : undefined,
          path: nodeModulesCachePath,
        },
      },
      recommendations: [],
    };

    // Add recommendations
    if (process.env.NODE_ENV === 'development') {
      if (nextCacheExists) {
        status.recommendations.push('Consider clearing .next cache if experiencing issues');
      }
      status.recommendations.push('Use npm run cache:clear for manual cache clearing');
    }

    return NextResponse.json(status, { status: 200 });
  } catch (error) {
    console.error('Cache health check error:', error);
    return NextResponse.json(
      { error: 'Failed to check cache status', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

/**
 * POST - Clear all caches
 */
export async function POST(request: NextRequest) {
  try {
    // Only allow in development or with proper authentication
    if (process.env.NODE_ENV === 'production') {
      // In production, require authentication
      // Add your authentication logic here
      return NextResponse.json(
        { error: 'Cache clearing is restricted in production' },
        { status: 403 }
      );
    }

    const result = await clearCaches();

    return NextResponse.json(result, { 
      status: result.success ? 200 : 500 
    });
  } catch (error) {
    console.error('Cache clearing error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to clear caches', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}
