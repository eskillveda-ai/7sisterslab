import type { ChatStudioSession, CreationItem, TaskType } from '../types';
import { authService } from './authService';
import { saveLastChatTurnToBackend, getLastChatTurnFromBackend } from './pythonBackendClient';

const SESSIONS_STORAGE_KEY = '7sisters_chat_studio_sessions';
const CREATIONS_STORAGE_KEY = '7sisters_chat_studio_creations';


class StorageService {
  /**
   * Fetch all saved chat sessions
   */
  public getSessions(): ChatStudioSession[] {
    try {
      const raw = localStorage.getItem(SESSIONS_STORAGE_KEY);
      if (!raw) return [];
      return JSON.parse(raw);
    } catch (e) {
      console.error('Failed to load chat sessions from local storage:', e);
      return [];
    }
  }

  /**
   * Get single session by ID
   */
  public getSessionById(id: string): ChatStudioSession | undefined {
    const sessions = this.getSessions();
    return sessions.find(s => s.id === id);
  }

  /**
   * Save or update a session (and persist only the last chat turn to Vercel Postgres)
   */
  public saveSession(session: ChatStudioSession): void {
    try {
      const sessions = this.getSessions();
      const existingIdx = sessions.findIndex(s => s.id === session.id);
      if (existingIdx >= 0) {
        sessions[existingIdx] = { ...session, updatedAt: new Date().toISOString() };
      } else {
        sessions.unshift(session);
      }
      localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions));

      // Persist ONLY last chat turn to Vercel Postgres via Python backend
      const currentUser = authService.getCurrentUser();
      if (currentUser && currentUser.id && session.messages && session.messages.length > 0) {
        const lastUserMsg = [...session.messages].reverse().find(m => m.sender === 'user');
        const lastAsstMsg = [...session.messages].reverse().find(m => m.sender === 'assistant');
        if (lastUserMsg) {
          saveLastChatTurnToBackend({
            userId: currentUser.id,
            userPrompt: lastUserMsg.content,
            replyText: lastAsstMsg ? lastAsstMsg.content : 'Response in progress...',
            taskType: session.taskType,
            language: session.language,
            modelUsed: lastAsstMsg?.modelUsed || 'gemini-3.6-flash',
            creationData: lastAsstMsg?.creationData
          }).catch(err => console.warn('Could not sync last chat to Vercel DB:', err));
        }
      }
    } catch (e) {
      console.error('Failed to save session:', e);
    }
  }

  /**
   * Load only the last chat history from Vercel Postgres for authenticated user
   */
  public async loadLastChatFromVercelDb(userId: string): Promise<ChatStudioSession | null> {
    try {
      const data = await getLastChatTurnFromBackend(userId);
      if (data && data.status === 'success' && data.messages && data.messages.length > 0) {
        const remoteSession = data.session || {};
        const restoredSession: ChatStudioSession = {
          id: remoteSession.id || `sess_last_${userId}`,
          title: remoteSession.title || 'Previous Session',
          taskType: remoteSession.task_type || 'general',
          language: remoteSession.language || 'as',
          createdAt: remoteSession.created_at || new Date().toISOString(),
          updatedAt: remoteSession.updated_at || new Date().toISOString(),
          messages: data.messages.map((m: any) => ({
            id: m.id,
            sender: m.sender,
            content: m.content,
            timestamp: m.created_at ? new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recently',
            taskType: m.task_type,
            modelUsed: m.model_used,
            creationData: m.creation_data
          }))
        };
        // Update local session with last turn
        this.saveSession(restoredSession);
        return restoredSession;
      }
    } catch (err) {
      console.warn('Error loading last chat from Vercel DB:', err);
    }
    return null;
  }


  /**
   * Delete a session
   */
  public deleteSession(id: string): void {
    try {
      const sessions = this.getSessions().filter(s => s.id !== id);
      localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions));
    } catch (e) {
      console.error('Failed to delete session:', e);
    }
  }

  /**
   * Clear all sessions
   */
  public clearAllSessions(): void {
    localStorage.removeItem(SESSIONS_STORAGE_KEY);
  }

  /**
   * Fetch saved creations (resumes, slides, songs, images, carousels, posters)
   */
  public getCreations(taskType?: TaskType): CreationItem[] {
    try {
      const raw = localStorage.getItem(CREATIONS_STORAGE_KEY);
      if (!raw) return [];
      const creations: CreationItem[] = JSON.parse(raw);
      if (taskType && taskType !== 'general') {
        return creations.filter(c => c.taskType === taskType);
      }
      return creations;
    } catch (e) {
      console.error('Failed to load creations:', e);
      return [];
    }
  }

  /**
   * Save a creation
   */
  public saveCreation(item: CreationItem): void {
    try {
      const creations = this.getCreations();
      const existingIdx = creations.findIndex(c => c.id === item.id);
      if (existingIdx >= 0) {
        creations[existingIdx] = item;
      } else {
        creations.unshift(item);
      }
      localStorage.setItem(CREATIONS_STORAGE_KEY, JSON.stringify(creations));
    } catch (e) {
      console.error('Failed to save creation:', e);
    }
  }

  /**
   * Delete a creation
   */
  public deleteCreation(id: string): void {
    try {
      const creations = this.getCreations().filter(c => c.id !== id);
      localStorage.setItem(CREATIONS_STORAGE_KEY, JSON.stringify(creations));
    } catch (e) {
      console.error('Failed to delete creation:', e);
    }
  }
}

export const storageService = new StorageService();
