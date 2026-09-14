import type { UserProfile } from '../types';
import { syncSocialLoginWithBackend } from './pythonBackendClient';

const STORAGE_KEY = '7sisters_chat_auth_user';

type AuthListener = (user: UserProfile | null) => void;

class AuthService {
  private currentUser: UserProfile | null = null;
  private listeners: AuthListener[] = [];

  constructor() {
    this.loadPersistedUser();
  }

  private loadPersistedUser() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        // Strictly disallow guest accounts - enforce real authenticated users only
        if (parsed?.provider === 'guest' || parsed?.id?.startsWith('guest_')) {
          console.info('Clearing legacy guest account from storage. Real login required.');
          localStorage.removeItem(STORAGE_KEY);
          this.currentUser = null;
        } else {
          this.currentUser = parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to parse persisted user:', e);
      this.currentUser = null;
    }
  }

  public getCurrentUser(): UserProfile | null {
    return this.currentUser;
  }

  public isAuthenticated(): boolean {
    return this.currentUser !== null && this.currentUser.provider !== 'guest';
  }

  public subscribe(listener: AuthListener): () => void {
    this.listeners.push(listener);
    listener(this.currentUser);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach(l => l(this.currentUser));
  }

  public async login(email: string, _password?: string): Promise<UserProfile> {
    const cleanEmail = email.trim().toLowerCase();
    const namePart = cleanEmail.split('@')[0];
    const formattedName = namePart.charAt(0).toUpperCase() + namePart.slice(1);

    const user: UserProfile = {
      id: `usr_${cleanEmail.replace(/[^a-zA-Z0-9]/g, '_')}`,
      email: cleanEmail,
      name: formattedName,
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${cleanEmail}`,
      provider: 'email',
      plan: 'pro',
      preferredLanguage: 'as',
      createdAt: new Date().toISOString()
    };

    // Persist real user into Vercel Postgres via Python backend
    try {
      const dbUser = await syncSocialLoginWithBackend({
        provider: 'email',
        email: user.email,
        fullName: user.name,
        avatarUrl: user.avatar,
        userId: user.id,
        preferredLanguage: user.preferredLanguage
      });
      if (dbUser && dbUser.id) {
        user.id = dbUser.id;
        user.plan = dbUser.plan || user.plan;
      }
    } catch (err) {
      console.warn('Backend DB sync error on email login:', err);
    }

    this.currentUser = user;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    this.notify();
    return user;
  }

  public async register(name: string, email: string, _password?: string): Promise<UserProfile> {
    const cleanEmail = email.trim().toLowerCase();
    const user: UserProfile = {
      id: `usr_${cleanEmail.replace(/[^a-zA-Z0-9]/g, '_')}`,
      email: cleanEmail,
      name: name.trim() || 'Innovator',
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${cleanEmail}`,
      provider: 'email',
      plan: 'pro',
      preferredLanguage: 'as',
      createdAt: new Date().toISOString()
    };

    try {
      const dbUser = await syncSocialLoginWithBackend({
        provider: 'email',
        email: user.email,
        fullName: user.name,
        avatarUrl: user.avatar,
        userId: user.id,
        preferredLanguage: user.preferredLanguage
      });
      if (dbUser && dbUser.id) {
        user.id = dbUser.id;
      }
    } catch (err) {
      console.warn('Backend DB sync error on registration:', err);
    }

    this.currentUser = user;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    this.notify();
    return user;
  }

  public async loginWithSocial(
    provider: 'google' | 'facebook' | 'linkedin' | 'github' | 'instagram',
    customData?: { email?: string; name?: string; avatar?: string; token?: string; id?: string }
  ): Promise<UserProfile> {
    const providerMeta: Record<string, { defaultName: string; defaultEmailDomain: string }> = {
      google: {
        defaultName: 'Google Verified User',
        defaultEmailDomain: 'gmail.com'
      },
      facebook: {
        defaultName: 'Meta Facebook User',
        defaultEmailDomain: 'facebook.com'
      },
      linkedin: {
        defaultName: 'LinkedIn Professional',
        defaultEmailDomain: 'linkedin.com'
      },
      github: {
        defaultName: 'GitHub Developer',
        defaultEmailDomain: 'github.com'
      },
      instagram: {
        defaultName: 'Instagram Creator',
        defaultEmailDomain: 'instagram.com'
      }
    };

    const meta = providerMeta[provider] || providerMeta.google;
    const realEmail = customData?.email;
    if (!realEmail) {
      throw new Error(`Real authentication required: No verified email returned by ${provider}.`);
    }
    const realName = customData?.name || meta.defaultName;
    const realAvatar = customData?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(realEmail)}`;
    const userId = customData?.id || `${provider}_${realEmail.replace(/[^a-zA-Z0-9]/g, '_')}`;

    const socialUser: UserProfile = {
      id: userId,
      name: realName,
      email: realEmail,
      avatar: realAvatar,
      provider,
      providerUsername: `@${provider}_${realName.toLowerCase().replace(/\s+/g, '')}`,
      plan: 'pro',
      preferredLanguage: 'as',
      createdAt: new Date().toISOString()
    };

    // Sync real user record to Vercel Postgres through Python backend
    try {
      const dbUser = await syncSocialLoginWithBackend({
        provider,
        email: socialUser.email,
        fullName: socialUser.name,
        avatarUrl: socialUser.avatar,
        userId: socialUser.id,
        preferredLanguage: socialUser.preferredLanguage,
        token: customData?.token
      });

      if (dbUser && dbUser.id) {
        socialUser.id = dbUser.id;
        socialUser.plan = dbUser.plan || socialUser.plan;
      }
    } catch (err) {
      console.warn('Backend DB sync error on social login:', err);
    }

    this.currentUser = socialUser;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(socialUser));
    this.notify();
    return socialUser;
  }

  public async signInWithGoogle(): Promise<UserProfile> {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '540488678852-5f9cns0om18sr17l1kklc9itj1tv7phu.apps.googleusercontent.com';

    // 1. Google Identity Services (GIS) OAuth 2.0 Token Client (Authentic Google Popup Dialog)
    if (typeof window !== 'undefined' && (window as any).google?.accounts?.oauth2) {
      return new Promise<UserProfile>((resolve, reject) => {
        try {
          const client = (window as any).google.accounts.oauth2.initTokenClient({
            client_id: clientId,
            scope: 'email profile openid',
            callback: async (tokenResponse: any) => {
              if (tokenResponse.error) {
                console.warn('Google OAuth token error:', tokenResponse.error);
                const desc = tokenResponse.error_description || tokenResponse.error;
                reject(new Error(desc === 'invalid_client' 
                  ? 'Error 401 (invalid_client): Origin http://localhost:5173 is not added to Authorized JavaScript origins in Google Cloud Console.'
                  : desc
                ));
                return;
              }
              try {
                // Fetch verified profile from Google's userinfo API
                const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                  headers: { Authorization: `Bearer ${tokenResponse.access_token}` }
                });
                if (!res.ok) throw new Error('Failed to fetch verified user profile from Google');
                const profile = await res.json();

                const user = await this.loginWithSocial('google', {
                  id: `google_${profile.sub}`,
                  email: profile.email,
                  name: profile.name || profile.email.split('@')[0],
                  avatar: profile.picture,
                  token: tokenResponse.access_token
                });
                resolve(user);
              } catch (err: any) {
                reject(err);
              }
            },
            error_callback: (err: any) => {
              console.warn('GIS TokenClient error_callback:', err);
              reject(new Error(
                err?.message ||
                'Google OAuth 401 error: http://localhost:5173 is not authorized in Google Cloud Console Credentials.'
              ));
            }
          });

          client.requestAccessToken({ prompt: 'select_account' });
          return;
        } catch (err: any) {
          console.warn('GIS oauth2 tokenClient error, trying fallback:', err);
          reject(err);
        }
      });
    }

    // 2. Direct Google OAuth 2.0 Web Popup Window
    if (typeof window !== 'undefined') {
      return new Promise<UserProfile>((resolve, reject) => {
        const redirectUri = window.location.origin;
        const oauthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=token&scope=email%20profile%20openid&prompt=select_account`;
        const width = 500;
        const height = 620;
        const left = window.screenX + (window.outerWidth - width) / 2;
        const top = window.screenY + (window.outerHeight - height) / 2;
        const popup = window.open(oauthUrl, 'GoogleSignIn', `width=${width},height=${height},left=${left},top=${top},menubar=no,toolbar=no`);
        
        if (!popup) {
          reject(new Error('Browser popup blocked. Please allow popups for Google Sign In.'));
          return;
        }

        const checkTimer = setInterval(async () => {
          try {
            if (popup.closed) {
              clearInterval(checkTimer);
              reject(new Error('Google Sign-In popup was closed before completing.'));
              return;
            }
            const hash = popup.location.hash;
            if (hash && hash.includes('access_token=')) {
              clearInterval(checkTimer);
              popup.close();
              const params = new URLSearchParams(hash.substring(1));
              const accessToken = params.get('access_token');
              const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                headers: { Authorization: `Bearer ${accessToken}` }
              });
              if (!res.ok) throw new Error('Failed to retrieve verified Google profile.');
              const profile = await res.json();
              const user = await this.loginWithSocial('google', {
                id: `google_${profile.sub}`,
                email: profile.email,
                name: profile.name,
                avatar: profile.picture,
                token: accessToken || ''
              });
              resolve(user);
            }
          } catch (crossOriginErr) {
            // Wait for redirect to finish
          }
        }, 500);
      });
    }

    throw new Error('Google Sign-In is unavailable in this environment.');
  }

  public logout(): void {
    this.currentUser = null;
    localStorage.removeItem(STORAGE_KEY);
    this.notify();
  }

  // ==================== MCP Tool Credentials (GitHub & Vercel) ====================

  public getGitHubToken(): string {
    return localStorage.getItem('7sisters_github_token') || (import.meta.env as any).VITE_GITHUB_TOKEN || '';
  }

  public setGitHubToken(token: string): void {
    if (token.trim()) {
      localStorage.setItem('7sisters_github_token', token.trim());
    } else {
      localStorage.removeItem('7sisters_github_token');
    }
  }

  public clearGitHubToken(): void {
    localStorage.removeItem('7sisters_github_token');
  }

  public getVercelToken(): string {
    return localStorage.getItem('7sisters_vercel_token') || (import.meta.env as any).VITE_VERCEL_TOKEN || '';
  }

  public setVercelToken(token: string): void {
    if (token.trim()) {
      localStorage.setItem('7sisters_vercel_token', token.trim());
    } else {
      localStorage.removeItem('7sisters_vercel_token');
    }
  }

  public clearVercelToken(): void {
    localStorage.removeItem('7sisters_vercel_token');
  }
}

export const authService = new AuthService();

