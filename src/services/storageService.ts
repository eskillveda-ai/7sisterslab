import type { ChatStudioSession, CreationItem, TaskType } from '../types';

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
   * Save or update a session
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
    } catch (e) {
      console.error('Failed to save session:', e);
    }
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
