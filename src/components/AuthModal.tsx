import React, { useState } from 'react';
import { Mail, Lock, User, ArrowRight, ShieldCheck, Globe } from 'lucide-react';
import { authService } from '../services/authService';
import type { UserProfile } from '../types';
import { ALL_SUPPORTED_LANGUAGES } from '../services/sarvamService';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (user: UserProfile) => void;
  initialMode?: 'signin' | 'signup';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialMode = 'signin'
}) => {
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [preferredLang, setPreferredLang] = useState('as');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleClick = async () => {
    setLoading(true);
    setError(null);
    try {
      const user = await authService.signInWithGoogle();
      if (onSuccess) onSuccess(user);
      onClose();
    } catch (err: any) {
      console.warn('Google sign-in error:', err);
      setError(err.message || 'Google sign-in could not be completed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      let user: UserProfile;
      if (mode === 'signin') {
        user = await authService.login(email, password);
      } else {
        user = await authService.register(name || 'Innovator', email, password);
      }
      if (onSuccess) onSuccess(user);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = () => {
    const user = authService.guestLogin();
    if (onSuccess) onSuccess(user);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'signin' ? 'Welcome Back to 7Sisters' : 'Create 7Sisters AI Account'}
      description="Unlock sovereign AI chatting, Sarvam Indic translations, and creative task generators."
      maxWidth="md"
    >
      <div className="space-y-4">
        {/* Tab Switch */}
        <div className="flex rounded-xl bg-(--bg-elevated) p-1 border border-(--border-subtle)">
          <button
            type="button"
            onClick={() => { setMode('signin'); setError(null); }}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              mode === 'signin'
                ? 'bg-(--bg-surface) text-(--text-primary) shadow-xs'
                : 'text-(--text-secondary) hover:text-(--text-primary)'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode('signup'); setError(null); }}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              mode === 'signup'
                ? 'bg-(--bg-surface) text-(--text-primary) shadow-xs'
                : 'text-(--text-secondary) hover:text-(--text-primary)'
            }`}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-(--danger-muted) border border-(--danger)/30 text-(--danger) text-xs flex items-center gap-2">
            <span className="font-bold">Error:</span> {error}
          </div>
        )}

        {/* Prominent Real Google Authentication Action */}
        <div className="space-y-2">
          <button
            type="button"
            id="google-auth-button"
            disabled={loading}
            onClick={handleGoogleClick}
            className="w-full py-2.5 px-4 rounded-xl border border-gray-300 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-600 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-800 dark:text-gray-100 font-semibold flex items-center justify-center gap-3 shadow-xs hover:shadow-sm transition-all cursor-pointer disabled:opacity-60 text-sm select-none"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
              <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
            </svg>
            <span>
              {loading
                ? 'Connecting to Google...'
                : mode === 'signin'
                  ? 'Sign in with Google'
                  : 'Sign up with Google'}
            </span>
          </button>
        </div>

        {/* Divider */}
        <div className="relative my-3">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-(--border-default)" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-(--bg-surface) px-2 text-(--text-muted) font-semibold text-[10px] tracking-wider">
              {mode === 'signin' ? 'or continue with email' : 'or register with email'}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-semibold text-(--text-secondary) mb-1">Full Name</label>
              <div className="relative">
                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-(--text-muted)" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Bhupen Hazarika"
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-xl bg-(--bg-surface) text-(--text-primary) border border-(--border-default) focus:outline-none focus:border-(--border-focus) focus:ring-1 focus:ring-(--border-focus)"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-(--text-secondary) mb-1">Email Address</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-(--text-muted)" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full pl-9 pr-3 py-2 text-sm rounded-xl bg-(--bg-surface) text-(--text-primary) border border-(--border-default) focus:outline-none focus:border-(--border-focus) focus:ring-1 focus:ring-(--border-focus)"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-(--text-secondary) mb-1">Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-(--text-muted)" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2 text-sm rounded-xl bg-(--bg-surface) text-(--text-primary) border border-(--border-default) focus:outline-none focus:border-(--border-focus) focus:ring-1 focus:ring-(--border-focus)"
              />
            </div>
          </div>

          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-semibold text-(--text-secondary) mb-1">Preferred Language</label>
              <div className="relative">
                <Globe size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-(--text-muted)" />
                <select
                  value={preferredLang}
                  onChange={(e) => setPreferredLang(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-xl bg-(--bg-surface) text-(--text-primary) border border-(--border-default) focus:outline-none focus:border-(--border-focus)"
                >
                  {ALL_SUPPORTED_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code} className="bg-(--bg-surface) text-(--text-primary)">
                      {l.name} ({l.nativeName}){l.isNortheast ? ' (Northeast)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={loading}
            className="w-full justify-center shadow-md font-semibold"
          >
            {loading ? (
              <span>Authenticating...</span>
            ) : (
              <>
                <span>{mode === 'signin' ? 'Sign In & Start Chatting' : 'Create Free Account'}</span>
                <ArrowRight size={16} />
              </>
            )}
          </Button>
        </form>

        {/* Divider */}
        <div className="relative my-3">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-(--border-default)" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-(--bg-surface) px-2 text-(--text-muted) font-semibold text-[10px] tracking-wider">
              or sign in with social
            </span>
          </div>
        </div>

        {/* Social Sign-in Buttons */}
        <div className="grid grid-cols-5 gap-2">
          {/* Google */}
          <button
            type="button"
            disabled={loading}
            onClick={handleGoogleClick}
            className="flex items-center justify-center p-2.5 rounded-xl border border-(--border-default) hover:bg-(--bg-elevated) transition-all cursor-pointer shadow-xs"
            title="Sign in with Google"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
              <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
            </svg>
          </button>

          {/* Facebook */}
          <button
            type="button"
            disabled={loading}
            onClick={async () => {
              setLoading(true);
              try {
                const user = await authService.loginWithSocial('facebook');
                if (onSuccess) onSuccess(user);
                onClose();
              } finally {
                setLoading(false);
              }
            }}
            className="flex items-center justify-center p-2.5 rounded-xl border border-(--border-default) hover:bg-(--bg-elevated) transition-all cursor-pointer shadow-xs"
            title="Sign in with Facebook"
          >
            <svg className="w-4 h-4 fill-[#1877F2]" viewBox="0 0 24 24">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
            </svg>
          </button>

          {/* LinkedIn */}
          <button
            type="button"
            disabled={loading}
            onClick={async () => {
              setLoading(true);
              try {
                const user = await authService.loginWithSocial('linkedin');
                if (onSuccess) onSuccess(user);
                onClose();
              } finally {
                setLoading(false);
              }
            }}
            className="flex items-center justify-center p-2.5 rounded-xl border border-(--border-default) hover:bg-(--bg-elevated) transition-all cursor-pointer shadow-xs"
            title="Sign in with LinkedIn"
          >
            <svg className="w-4 h-4 fill-[#0A66C2]" viewBox="0 0 24 24">
              <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
            </svg>
          </button>

          {/* GitHub */}
          <button
            type="button"
            disabled={loading}
            onClick={async () => {
              setLoading(true);
              try {
                const user = await authService.loginWithSocial('github');
                if (onSuccess) onSuccess(user);
                onClose();
              } finally {
                setLoading(false);
              }
            }}
            className="flex items-center justify-center p-2.5 rounded-xl border border-(--border-default) hover:bg-(--bg-elevated) transition-all cursor-pointer shadow-xs text-(--text-primary)"
            title="Sign in with GitHub"
          >
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
            </svg>
          </button>

          {/* Instagram */}
          <button
            type="button"
            disabled={loading}
            onClick={async () => {
              setLoading(true);
              try {
                const user = await authService.loginWithSocial('instagram');
                if (onSuccess) onSuccess(user);
                onClose();
              } finally {
                setLoading(false);
              }
            }}
            className="flex items-center justify-center p-2.5 rounded-xl border border-(--border-default) hover:bg-(--bg-elevated) transition-all cursor-pointer shadow-xs"
            title="Sign in with Instagram"
          >
            <svg className="w-4 h-4 fill-[#E4405F]" viewBox="0 0 24 24">
              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
            </svg>
          </button>
        </div>

        {/* Guest access option */}
        <div className="pt-2 border-t border-(--border-default) flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={handleGuestLogin}
            className="text-(--text-secondary) hover:text-(--text-primary) font-medium underline flex items-center gap-1 cursor-pointer"
          >
            <span>Continue as Guest</span>
          </button>

          <span className="text-[11px] text-(--success) flex items-center gap-1 font-semibold">
            <ShieldCheck size={13} /> Encrypted & Private
          </span>
        </div>
      </div>
    </Modal>
  );
};
