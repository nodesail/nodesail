"use client";

/**
 * Client-side utility functions for authentication
 * 
 * Note: We don't check admin credentials in client code
 * The server should handle this securely and set the role field
 */
export const isAdmin = (user: any) => {
  // Only rely on the role assigned by the server
  // Never hardcode emails or check specific email values
  return user?.role === "admin";
}; 