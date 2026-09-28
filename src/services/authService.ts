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

  public async loginWithSocial(
    provider: 'google' | 'facebook' | 'linkedin' | 'github' | 'instagram'
  ): Promise<UserProfile> {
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
      id: `guest_${Date.now().toString().slice(- 4)}`,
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
}

export const authService = new AuthService();
