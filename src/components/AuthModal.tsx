import React, { useState, useEffect } from 'react';
import { X, Mail, Lock, User, Sparkles, ArrowRight, ShieldCheck, ChevronDown, ChevronUp } from 'lucide-react';
import { authService } from '../services/authService';
import type { UserProfile } from '../types';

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
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);


  // Initialize official Google Identity Services button if available
  useEffect(() => {
    if (!isOpen) return;

    const renderGoogleBtn = () => {
      if (typeof window !== 'undefined' && (window as any).google?.accounts?.id) {
        try {
          const clientId =
            import.meta.env.VITE_GOOGLE_CLIENT_ID ||
            '540488678852-5f9cns0om18sr17l1kklc9itj1tv7phu.apps.googleusercontent.com';

          (window as any).google.accounts.id.initialize({
            client_id: clientId,
            callback: async (response: any) => {
              setLoading(true);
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
                const user = await authService.loginWithSocial('google', {
                  id: `google_${payload.sub}`,
                  email: payload.email,
                  name: payload.name || payload.email.split('@')[0],
                  avatar: payload.picture,
                  token: response.credential
                });
                if (onSuccess) onSuccess(user);
                onClose();
              } catch (err: any) {
                setError(err.message || 'Google authentication failed');
              } finally {
                setLoading(false);
              }
            }
          });

          const targetDiv = document.getElementById('google-btn-official');
          if (targetDiv) {
            targetDiv.innerHTML = '';
            (window as any).google.accounts.id.renderButton(targetDiv, {
              theme: 'outline',
              size: 'large',
              text: 'continue_with',
              shape: 'pill',
              width: 340,
              logo_alignment: 'left'
            });
          }
        } catch (e) {
          console.warn('Google official renderButton error:', e);
        }
      }
    };

    const timer = setTimeout(renderGoogleBtn, 150);
    return () => clearTimeout(timer);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleGoogleClick = async () => {
    setLoading(true);
    setError(null);
    try {
      const user = await authService.signInWithGoogle();
      if (onSuccess) onSuccess(user);
      onClose();
    } catch (err: any) {
      console.warn('Google sign in action:', err);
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-[#063B45]/15 overflow-hidden transition-all">
        
        {/* Header Ribbon */}
        <div className="bg-gradient-to-r from-[#063B45] via-[#087E8B] to-[#0B252C] p-6 text-white text-center relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors"
          >
            <X size={18} />
          </button>
          
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-white/15 backdrop-blur-md mb-3 ring-1 ring-white/30">
            <Sparkles size={24} className="text-[#FFD166]" />
          </div>
          <h3 className="text-xl font-bold tracking-tight">
            Sign In to 7Sisters AI
          </h3>
          <p className="text-xs text-white/80 mt-1 max-w-xs mx-auto">
            Real user authentication with instant Vercel DB sync.
          </p>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4">
          {error && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-900 text-xs space-y-2 animate-fade-in">
              <div className="flex items-start gap-2">
                <span className="font-bold text-amber-700 shrink-0">Google OAuth Note:</span>
                <span>{error}</span>
              </div>
              {error.toLowerCase().includes('origin') || error.toLowerCase().includes('invalid_client') || error.toLowerCase().includes('401') ? (
                <div className="p-2.5 bg-white/80 rounded-lg border border-amber-200 text-[11px] text-gray-700 space-y-1.5">
                  <p className="font-semibold text-gray-900">How to fix in Google Cloud Console (project: eskillveda):</p>
                  <ol className="list-decimal list-inside space-y-1 text-gray-600">
                    <li>Open <strong>APIs & Services &gt; Credentials</strong></li>
                    <li>Click your OAuth 2.0 Web Client ID</li>
                    <li>Under <strong>Authorized JavaScript origins</strong>, add: <code className="bg-gray-100 px-1 py-0.5 rounded text-[#063B45] font-mono">http://localhost:5173</code> and <code className="bg-gray-100 px-1 py-0.5 rounded text-[#063B45] font-mono">http://localhost</code></li>
                    <li>Under <strong>Authorized redirect URIs</strong>, add: <code className="bg-gray-100 px-1 py-0.5 rounded text-[#063B45] font-mono">http://localhost:5173</code></li>
                    <li>Click <strong>Save</strong></li>
                  </ol>
                  <div className="pt-1 flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText('http://localhost:5173');
                        alert('Copied "http://localhost:5173" to clipboard! Paste it into Google Cloud Console.');
                      }}
                      className="px-2.5 py-1 rounded bg-[#063B45] text-white font-medium hover:bg-[#087E8B] transition-colors cursor-pointer text-[11px]"
                    >
                      Copy Origin (http://localhost:5173)
                    </button>
                    <a
                      href="https://console.cloud.google.com/apis/credentials?project=eskillveda"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 rounded border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors inline-flex items-center gap-1 text-[11px]"
                    >
                      Open Google Console &rarr;
                    </a>
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {/* Primary Action: Google Sign-In */}
          <div className="space-y-3">
            <label className="block text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
              Instant Social Sign-In
            </label>

            {/* Official GIS Render Target */}
            <div id="google-btn-official" className="w-full flex justify-center empty:hidden min-h-[44px]"></div>

            {/* Prominent Google Sign-In Button */}
            <button
              type="button"
              disabled={loading}
              onClick={handleGoogleClick}
              className="w-full py-3 px-4 rounded-xl border border-gray-200 hover:border-gray-400 bg-white hover:bg-gray-50 text-gray-800 font-semibold flex items-center justify-center gap-3 shadow-xs hover:shadow-md transition-all cursor-pointer group disabled:opacity-60"
            >
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
                <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
              </svg>
              <span className="text-sm font-semibold">
                {loading ? 'Connecting with Google...' : 'Continue with Google'}
              </span>
            </button>

            {/* Other Social Networks */}
            <div className="grid grid-cols-4 gap-2 pt-1">
              {/* Meta / Facebook */}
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
                className="flex items-center justify-center p-2.5 rounded-xl border border-gray-200 hover:border-[#1877F2]/40 hover:bg-blue-50/40 transition-all cursor-pointer shadow-2xs"
                title="Sign in with Facebook"
              >
                <svg className="w-4 h-4 fill-[#1877F2]" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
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
                className="flex items-center justify-center p-2.5 rounded-xl border border-gray-200 hover:border-gray-400 hover:bg-gray-100 transition-all cursor-pointer shadow-2xs"
                title="Sign in with GitHub"
              >
                <svg className="w-4 h-4 fill-[#24292e]" viewBox="0 0 24 24">
                  <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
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
                className="flex items-center justify-center p-2.5 rounded-xl border border-gray-200 hover:border-[#0A66C2]/40 hover:bg-blue-50/40 transition-all cursor-pointer shadow-2xs"
                title="Sign in with LinkedIn"
              >
                <svg className="w-4 h-4 fill-[#0A66C2]" viewBox="0 0 24 24">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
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
                className="flex items-center justify-center p-2.5 rounded-xl border border-gray-200 hover:border-pink-300 hover:bg-pink-50/40 transition-all cursor-pointer shadow-2xs"
                title="Sign in with Instagram"
              >
                <svg className="w-4 h-4 fill-[#E1306C]" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </button>
            </div>
          </div>

          {/* Real Authenticated Account Policy */}
          <div className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200/80 text-xs text-emerald-800 flex items-center justify-center gap-2 shadow-2xs">
            <ShieldCheck size={16} className="text-emerald-600 shrink-0" />
            <span className="font-semibold">Direct Google & Social Sign-In (Vercel DB Sync)</span>
          </div>

          {/* Collapsible Alternative: Email & Password */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setShowEmailForm(!showEmailForm)}
              className="w-full py-2 text-xs font-semibold text-gray-500 hover:text-gray-800 flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>{showEmailForm ? 'Hide Email & Password option' : 'Or use Email & Password instead'}</span>
              {showEmailForm ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>

            {showEmailForm && (
              <div className="pt-3 border-t border-gray-100 mt-2 animate-fade-in">
                {/* Tab switch for Email form */}
                <div className="flex border border-gray-200 rounded-lg p-0.5 bg-gray-50 mb-3">
                  <button
                    type="button"
                    onClick={() => setMode('signin')}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${
                      mode === 'signin' ? 'bg-white text-[#063B45] shadow-xs' : 'text-gray-500'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('signup')}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${
                      mode === 'signup' ? 'bg-white text-[#063B45] shadow-xs' : 'text-gray-500'
                    }`}
                  >
                    Create Account
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-3">
                  {mode === 'signup' && (
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Full Name</label>
                      <div className="relative">
                        <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your Name"
                          className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-gray-200 focus:outline-none focus:border-[#087E8B]"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Email</label>
                    <div className="relative">
                      <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@domain.com"
                        className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-gray-200 focus:outline-none focus:border-[#087E8B]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Password</label>
                    <div className="relative">
                      <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-gray-200 focus:outline-none focus:border-[#087E8B]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2 px-3 rounded-lg bg-[#063B45] hover:bg-[#087E8B] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                  >
                    <span>{mode === 'signin' ? 'Sign In with Email' : 'Create Account'}</span>
                    <ArrowRight size={14} />
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>

        {/* Footer info */}
        <div className="bg-gray-50 px-6 py-3 border-t border-gray-100 text-center text-[11px] text-gray-500">
          Protected by 7Sisters Sovereign AI Security & Vercel Storage
        </div>
      </div>
    </div>
  );
};
