import type { UserProfile } from '../types';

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
        this.currentUser = JSON.parse(data);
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
    return this.currentUser !== null;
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
    // Simulated or Vercel DB authentication
    const cleanEmail = email.trim().toLowerCase();
    const namePart = cleanEmail.split('@')[0];
    const formattedName = namePart.charAt(0).toUpperCase() + namePart.slice(1);

    const user: UserProfile = {
      id: `usr_${Date.now()}`,
      email: cleanEmail,
      name: formattedName,
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${cleanEmail}`,
      plan: 'pro',
      preferredLanguage: 'as',
      createdAt: new Date().toISOString()
    };

    this.currentUser = user;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    this.notify();
    return user;
  }

  public async register(name: string, email: string, _password?: string): Promise<UserProfile> {
    const cleanEmail = email.trim().toLowerCase();
    const user: UserProfile = {
      id: `usr_${Date.now()}`,
      email: cleanEmail,
      name: name.trim() || 'Innovator',
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${cleanEmail}`,
      plan: 'free',
      preferredLanguage: 'as',
      createdAt: new Date().toISOString()
    };

    this.currentUser = user;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    this.notify();
    return user;
  }

  public getGoogleClientId(): string {
    return (
      (import.meta.env as any).VITE_GOOGLE_CLIENT_ID ||
      '540488678852-5f9cns0om18sr17l1kklc9itj1tv7phu.apps.googleusercontent.com'
    );
  }

  private async ensureGoogleScriptLoaded(): Promise<boolean> {
    if (typeof window === 'undefined') return false;
    if ((window as any).google?.accounts) return true;

    return new Promise((resolve) => {
      const existing = document.querySelector('script[src*="accounts.google.com/gsi/client"]');
      if (existing) {
        existing.addEventListener('load', () => resolve(true));
        if ((window as any).google?.accounts) return resolve(true);
        setTimeout(() => resolve(Boolean((window as any).google?.accounts)), 1200);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.head.appendChild(script);
      setTimeout(() => resolve(Boolean((window as any).google?.accounts)), 2000);
    });
  }

  public handleGoogleCredential(credential: string): UserProfile {
    try {
      const base64Url = credential.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      const payload = JSON.parse(jsonPayload);

      const user: UserProfile = {
        id: `google_${payload.sub}`,
        name: payload.name || payload.email?.split('@')[0] || 'Google User',
        email: payload.email || 'user@gmail.com',
        avatar: payload.picture || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(payload.email || 'google')}`,
        provider: 'google',
        providerUsername: `@${(payload.name || 'google').toLowerCase().replace(/\s+/g, '')}`,
        plan: 'pro',
        preferredLanguage: 'as',
        createdAt: new Date().toISOString()
      };

      this.currentUser = user;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      this.notify();
      return user;
    } catch (err: any) {
      console.error('Failed to parse Google JWT credential:', err);
      throw new Error('Failed to verify Google sign-in response.');
    }
  }

  public async signInWithGoogle(): Promise<UserProfile> {
    const clientId = this.getGoogleClientId();
    await this.ensureGoogleScriptLoaded();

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
                if (desc === 'invalid_client' || desc.includes('origin')) {
                  reject(
                    new Error(
                      `Google OAuth 401 error: ${window.location.origin} is not added to Authorized JavaScript origins in Google Cloud Console.`
                    )
                  );
                } else {
                  reject(new Error(`Google Sign-In error: ${desc}`));
                }
                return;
              }

              try {
                // Fetch verified profile from Google's userinfo API
                const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                  headers: { Authorization: `Bearer ${tokenResponse.access_token}` }
                });
                if (!res.ok) throw new Error('Failed to fetch verified user profile from Google');
                const profile = await res.json();

                const user: UserProfile = {
                  id: `google_${profile.sub}`,
                  name: profile.name || profile.email?.split('@')[0] || 'Google User',
                  email: profile.email,
                  avatar: profile.picture || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(profile.email)}`,
                  provider: 'google',
                  providerUsername: `@${(profile.name || 'google').toLowerCase().replace(/\s+/g, '')}`,
                  plan: 'pro',
                  preferredLanguage: 'as',
                  createdAt: new Date().toISOString()
                };

                this.currentUser = user;
                localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
                this.notify();
                resolve(user);
              } catch (err: any) {
                reject(err);
              }
            },
            error_callback: (err: any) => {
              console.warn('GIS TokenClient error_callback:', err);
              reject(
                new Error(
                  err?.message ||
                  `Google OAuth Error: Verify ${window.location.origin} is added to Authorized JavaScript origins in Google Cloud Console.`
                )
              );
            }
          });

          client.requestAccessToken({ prompt: 'select_account' });
          return;
        } catch (err: any) {
          console.warn('GIS oauth2 tokenClient failed, trying popup fallback:', err);
        }
      });
    }

    // 2. Direct Google OAuth 2.0 Web Popup Window Fallback
    if (typeof window !== 'undefined') {
      return new Promise<UserProfile>((resolve, reject) => {
        const redirectUri = window.location.origin;
        const oauthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(
          clientId
        )}&redirect_uri=${encodeURIComponent(
          redirectUri
        )}&response_type=token&scope=email%20profile%20openid&prompt=select_account`;
        const width = 500;
        const height = 620;
        const left = window.screenX + (window.outerWidth - width) / 2;
        const top = window.screenY + (window.outerHeight - height) / 2;
        const popup = window.open(
          oauthUrl,
          'GoogleSignIn',
          `width=${width},height=${height},left=${left},top=${top},menubar=no,toolbar=no`
        );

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
              const user: UserProfile = {
                id: `google_${profile.sub}`,
                name: profile.name || profile.email?.split('@')[0] || 'Google User',
                email: profile.email,
                avatar: profile.picture || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(profile.email)}`,
                provider: 'google',
                providerUsername: `@${(profile.name || 'google').toLowerCase().replace(/\s+/g, '')}`,
                plan: 'pro',
                preferredLanguage: 'as',
                createdAt: new Date().toISOString()
              };
              this.currentUser = user;
              localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
              this.notify();
              resolve(user);
            }
          } catch (crossOriginErr) {
            // Still waiting on OAuth redirect
          }
        }, 500);
      });
    }

    throw new Error('Google Sign-In is unavailable in this environment.');
  }

  public async loginWithSocial(
    provider: 'google' | 'facebook' | 'linkedin' | 'github' | 'instagram'
  ): Promise<UserProfile> {
    if (provider === 'google') {
      return this.signInWithGoogle();
    }

    const providerMeta: Record<string, { defaultName: string; defaultEmail: string; avatarBg: string }> = {
      google: {
        defaultName: 'Google User',
        defaultEmail: 'user@gmail.com',
        avatarBg: '4285F4'
      },
      facebook: {
        defaultName: 'Meta Facebook Explorer',
        defaultEmail: 'user@facebook.com',
        avatarBg: '1877F2'
      },
      linkedin: {
        defaultName: 'LinkedIn Professional',
        defaultEmail: 'member@linkedin.com',
        avatarBg: '0A66C2'
      },
      github: {
        defaultName: 'GitHub Developer',
        defaultEmail: 'developer@github.com',
        avatarBg: '24292E'
      },
      instagram: {
        defaultName: 'Instagram Creator',
        defaultEmail: 'creator@instagram.com',
        avatarBg: 'E1306C'
      }
    };

    const meta = providerMeta[provider] || providerMeta.google;
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);

    const socialUser: UserProfile = {
      id: `${provider}_${Date.now()}`,
      name: `${meta.defaultName} #${randomSuffix}`,
      email: `${provider}.${randomSuffix}@7sisterslabs.ai`,
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${provider}_${randomSuffix}`,
      provider,
      providerUsername: `@${provider}_user${randomSuffix}`,
      plan: 'pro',
      preferredLanguage: 'as',
      createdAt: new Date().toISOString()
    };

    this.currentUser = socialUser;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(socialUser));
    this.notify();
    return socialUser;
  }

  public guestLogin(): UserProfile {
    const guestUser: UserProfile = {
      id: `guest_${Date.now().toString().slice(-4)}`,
      email: 'explorer@7sisterslabs.ai',
      name: 'Northeast Explorer',
      avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=7SistersGuest',
      provider: 'guest',
      plan: 'pro',
      preferredLanguage: 'as',
      createdAt: new Date().toISOString()
    };

    this.currentUser = guestUser;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(guestUser));
    this.notify();
    return guestUser;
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
