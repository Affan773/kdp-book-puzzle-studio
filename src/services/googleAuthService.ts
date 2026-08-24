import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  signOut,
  GoogleAuthProvider,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { GoogleAuditLogService } from './googleAuditLogService';
import { GoogleScopeValidationResult } from '../types/googleSync';

// Initialize Firebase App singleton safely
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);

// Cache the OAuth access token and scope validation exclusively in memory (never localStorage per security rules)
let cachedAccessToken: string | null = null;
let cachedUser: User | null = null;
let cachedScopeValidation: GoogleScopeValidationResult | null = null;
let isSigningIn = false;
let authListeners: Array<(user: User | null, token: string | null, scopeValidation: GoogleScopeValidationResult | null) => void> = [];

/**
 * Service to manage Google OAuth authentication state, access tokens, and scope validation
 */
export class GoogleAuthService {
  /**
   * Register a listener for auth changes
   */
  public static addAuthListener(
    listener: (user: User | null, token: string | null, scopeValidation: GoogleScopeValidationResult | null) => void
  ): () => void {
    authListeners.push(listener);
    // Trigger immediately with current state
    listener(cachedUser, cachedAccessToken, cachedScopeValidation);
    return () => {
      authListeners = authListeners.filter(l => l !== listener);
    };
  }

  private static notifyListeners(
    user: User | null,
    token: string | null,
    scopeValidation: GoogleScopeValidationResult | null
  ) {
    authListeners.forEach(listener => {
      try {
        listener(user, token, scopeValidation);
      } catch (err) {
        console.error('Error in auth listener:', err);
      }
    });
  }

  /**
   * Validates access token against Google OAuth2 tokeninfo endpoint
   * Confirms both Docs and Drive File scopes are present
   */
  public static async validateGoogleScopes(token?: string | null): Promise<GoogleScopeValidationResult> {
    const accessToken = token || cachedAccessToken;
    if (!accessToken) {
      const result: GoogleScopeValidationResult = {
        docs: false,
        driveFile: false,
        userEmail: false,
        valid: false,
        error: 'No active Google access token.',
      };
      cachedScopeValidation = result;
      return result;
    }

    try {
      const res = await fetch(
        `https://www.googleapis.com/oauth2/v1/tokeninfo?access_token=${encodeURIComponent(accessToken)}`
      );
      if (!res.ok) {
        const errorText = await res.text();
        const result: GoogleScopeValidationResult = {
          docs: false,
          driveFile: false,
          userEmail: false,
          valid: false,
          error: `Token verification failed (HTTP ${res.status}): ${errorText}`,
        };
        cachedScopeValidation = result;
        return result;
      }

      const data = await res.json();
      const scopeString = (data.scope || '').toLowerCase();

      const docs =
        scopeString.includes('https://www.googleapis.com/auth/documents') ||
        scopeString.includes('googleapis.com/auth/documents');
      const driveFile =
        scopeString.includes('https://www.googleapis.com/auth/drive.file') ||
        scopeString.includes('googleapis.com/auth/drive.file') ||
        scopeString.includes('https://www.googleapis.com/auth/drive') ||
        scopeString.includes('googleapis.com/auth/drive');
      const userEmail =
        scopeString.includes('userinfo.email') ||
        scopeString.includes('userinfo.profile') ||
        scopeString.includes('openid');

      const valid = docs && driveFile;

      const result: GoogleScopeValidationResult = {
        docs,
        driveFile,
        userEmail,
        valid,
        scopeString: data.scope,
        error: valid
          ? undefined
          : 'Google Docs and Google Drive file permissions are incomplete. Re-authorization required.',
      };

      cachedScopeValidation = result;
      return result;
    } catch (err: any) {
      const result: GoogleScopeValidationResult = {
        docs: false,
        driveFile: false,
        userEmail: false,
        valid: false,
        error: err?.message || 'Network error verifying Google token scopes.',
      };
      cachedScopeValidation = result;
      return result;
    }
  }

  /**
   * Initializes Firebase Auth state listener.
   */
  public static initAuth(
    onSuccess?: (user: User, token: string, scopeValidation: GoogleScopeValidationResult) => void,
    onFailure?: () => void
  ): () => void {
    return onAuthStateChanged(auth, async (user: User | null) => {
      cachedUser = user;
      if (user) {
        if (cachedAccessToken) {
          const validation = await this.validateGoogleScopes(cachedAccessToken);
          this.notifyListeners(user, cachedAccessToken, validation);
          if (onSuccess) onSuccess(user, cachedAccessToken, validation);
        } else if (!isSigningIn) {
          // Token needs fresh interactive acquisition or popup
          this.notifyListeners(user, null, null);
          if (onFailure) onFailure();
        }
      } else {
        cachedAccessToken = null;
        cachedScopeValidation = null;
        this.notifyListeners(null, null, null);
        if (onFailure) onFailure();
      }
    });
  }

  /**
   * Interactive Sign-In with Google using official popup flow
   * @param forceConsent When true, forces Google consent prompt with 'prompt: consent select_account'
   */
  public static async signInWithGoogle(
    forceConsent: boolean = false
  ): Promise<{ user: User; accessToken: string; scopeValidation: GoogleScopeValidationResult } | null> {
    try {
      isSigningIn = true;
      const provider = new GoogleAuthProvider();
      provider.addScope('https://www.googleapis.com/auth/documents');
      provider.addScope('https://www.googleapis.com/auth/drive.file');
      provider.addScope('https://www.googleapis.com/auth/userinfo.email');
      provider.addScope('https://www.googleapis.com/auth/userinfo.profile');

      if (forceConsent) {
        // Force the consent dialog to ensure Google grants all requested scopes even if previously authorized with fewer scopes
        provider.setCustomParameters({
          prompt: 'consent select_account',
          access_type: 'offline',
        });
      } else {
        provider.setCustomParameters({
          prompt: 'select_account',
        });
      }

      const result = await signInWithPopup(auth, provider);
      const credential = GoogleAuthProvider.credentialFromResult(result);

      if (!credential?.accessToken) {
        throw new Error('Failed to obtain access token from Google authentication credential.');
      }

      cachedAccessToken = credential.accessToken;
      cachedUser = result.user;

      // Validate scopes on newly acquired token
      const scopeValidation = await this.validateGoogleScopes(credential.accessToken);

      GoogleAuditLogService.log({
        operation: forceConsent ? 'Google Permissions Updated' : 'Google Account Connected',
        result: scopeValidation.valid ? 'success' : 'warning',
        authenticatedUserEmail: result.user.email || undefined,
        details: scopeValidation.valid
          ? `Successfully authorized Google account ${result.user.email} with Docs & Drive permissions.`
          : `Connected ${result.user.email}, but Docs/Drive permissions are incomplete. Scope update required.`,
      });

      this.notifyListeners(cachedUser, cachedAccessToken, scopeValidation);
      return { user: result.user, accessToken: cachedAccessToken, scopeValidation };
    } catch (error: any) {
      console.error('Google Sign-in / Permission update failed:', error);
      GoogleAuditLogService.log({
        operation: forceConsent ? 'Google Permissions Updated' : 'Google Account Connected',
        result: 'failed',
        details: error?.message || 'Google account sign-in was cancelled or failed.',
      });
      throw error;
    } finally {
      isSigningIn = false;
    }
  }

  /**
   * Forces re-authorization with full consent prompt to upgrade scopes
   */
  public static async updateGooglePermissions(): Promise<{
    user: User;
    accessToken: string;
    scopeValidation: GoogleScopeValidationResult;
  } | null> {
    return this.signInWithGoogle(true);
  }

  /**
   * Disconnects Google account and flushes in-memory credentials
   */
  public static async signOutGoogle(): Promise<void> {
    const userEmail = cachedUser?.email;
    try {
      await signOut(auth);
      cachedAccessToken = null;
      cachedUser = null;
      cachedScopeValidation = null;

      GoogleAuditLogService.log({
        operation: 'Google Account Disconnected',
        result: 'success',
        authenticatedUserEmail: userEmail || undefined,
        details: `Disconnected Google account ${userEmail || ''}. Stored tokens cleared from memory.`,
      });

      this.notifyListeners(null, null, null);
    } catch (error: any) {
      console.error('Google Sign-out error:', error);
      cachedAccessToken = null;
      cachedUser = null;
      cachedScopeValidation = null;
      this.notifyListeners(null, null, null);
      throw error;
    }
  }

  /**
   * Retrieves active in-memory access token
   */
  public static async getAccessToken(): Promise<string | null> {
    return cachedAccessToken;
  }

  /**
   * Checks if user is authenticated with a valid access token in memory
   */
  public static isConnected(): boolean {
    return Boolean(cachedUser && cachedAccessToken);
  }

  /**
   * Checks if scopes are verified and valid
   */
  public static isScopeValid(): boolean {
    return Boolean(cachedScopeValidation?.valid);
  }

  /**
   * Gets cached scope validation result
   */
  public static getScopeValidation(): GoogleScopeValidationResult | null {
    return cachedScopeValidation;
  }

  /**
   * Gets current connected user
   */
  public static getCurrentUser(): User | null {
    return cachedUser;
  }

  /**
   * Gets connected user email
   */
  public static getConnectedEmail(): string | null {
    return cachedUser?.email || null;
  }
}
