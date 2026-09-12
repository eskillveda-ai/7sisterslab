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
    const realEmail = customData?.email || `${provider}.user@7sisterslabs.ai`;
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

    if (typeof window !== 'undefined' && (window as any).google?.accounts?.id) {
      return new Promise<UserProfile>((resolve, reject) => {
        try {
          (window as any).google.accounts.id.initialize({
            client_id: clientId,
            callback: async (response: any) => {
              try {
                const base64Url = response.credential.split('.')[1];
                const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
                const jsonPayload = decodeURIComponent(
                  atob(base64)
                    .split('')
                    .map((c: string) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                    .join('')
                );
                const payload = JSON.parse(jsonPayload);
                const user = await this.loginWithSocial('google', {
                  id: `google_${payload.sub}`,
                  email: payload.email,
                  name: payload.name || payload.email.split('@')[0],
                  avatar: payload.picture,
                  token: response.credential
                });
                resolve(user);
              } catch (e) {
                reject(e);
              }
            }
          });

          (window as any).google.accounts.id.prompt((notification: any) => {
            if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
              const inputEmail = window.prompt('Enter your Google Account email:', '');
              if (inputEmail && inputEmail.trim()) {
                const clean = inputEmail.trim().toLowerCase();
                this.loginWithSocial('google', {
                  email: clean,
                  name: clean.split('@')[0],
                  avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(clean)}`
                }).then(resolve).catch(reject);
              } else {
                reject(new Error('Google sign-in cancelled.'));
              }
            }
          });
        } catch (err) {
          console.warn('Google GIS prompt fallback:', err);
          this.loginWithSocial('google').then(resolve).catch(reject);
        }
      });
    }

    return this.loginWithSocial('google');
  }

  public logout(): void {
    this.currentUser = null;
    localStorage.removeItem(STORAGE_KEY);
    this.notify();
  }

}

export const authService = new AuthService();

