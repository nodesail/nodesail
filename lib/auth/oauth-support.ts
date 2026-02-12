import crypto from 'crypto';
import { userDb } from '@/lib/user-db';

// Generate a random state for CSRF protection
export const generateOAuthState = () => {
  return crypto.randomBytes(32).toString('hex');
};

// Store OAuth state with expiry time (10 minutes)
export const storeOAuthState = async (state: string, redirect_uri: string) => {
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes from now
  
  try {
    // First check if a token with this state already exists
    const existingToken = await userDb.verificationToken.findFirst({
      where: {
        identifier: 'oauth-state',
        token: state
      }
    });
    
    // If it exists, update it instead of creating a new one
    if (existingToken) {
      console.log(`Updating existing OAuth state token: ${state}`);
      
      await userDb.verificationToken.update({
        where: {
          identifier_token: {
            identifier: 'oauth-state',
            token: state
          }
        },
        data: {
          expires: expiresAt,
          metadata: JSON.stringify({ redirect_uri })
        }
      });
    } else {
      // Otherwise, create a new token
      console.log(`Creating new OAuth state token: ${state}`);
      
      await userDb.verificationToken.create({
        data: {
          identifier: 'oauth-state',
          token: state,
          expires: expiresAt,
          metadata: JSON.stringify({ redirect_uri })
        }
      });
    }
    
    return state;
  } catch (error) {
    console.error('Error storing OAuth state:', error);
    throw error;
  }
};

// Verify the OAuth state token
export const verifyOAuthState = async (state: string) => {
  try {
    const stateToken = await userDb.verificationToken.findFirst({
      where: {
        identifier: 'oauth-state',
        token: state,
        expires: {
          gt: new Date()
        }
      }
    });
    
    if (!stateToken) {
      return null;
    }
    
    // Delete the token (single use)
    await userDb.verificationToken.delete({
      where: {
        identifier_token: {
          identifier: 'oauth-state',
          token: state
        }
      }
    });
    
    // Return the stored metadata
    return stateToken.metadata ? JSON.parse(stateToken.metadata) : null;
  } catch (error) {
    console.error('Error verifying OAuth state:', error);
    return null;
  }
}; 