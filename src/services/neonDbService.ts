import { neon } from '@neondatabase/serverless';
import type { ChatStudioSession } from '../types';

export class NeonDbService {
  private connectionString: string;
  private sql: any = null;

  constructor() {
    this.connectionString = (
      import.meta.env.VITE_NEON_DATABASE_URL ||
      import.meta.env.VITE_POSTGRES_URL ||
      ''
    ).trim();

    if (this.connectionString && this.connectionString.startsWith('postgres')) {
      try {
        this.sql = neon(this.connectionString);
      } catch (err) {
        console.warn('Could not initialize Neon SQL client:', err);
        this.sql = null;
      }
    }
  }

  public isConfigured(): boolean {
    return Boolean(this.sql && this.connectionString);
  }

  /**
   * Automatically initializes all tables in your Vercel Neon Postgres database
   */
  public async initializeSchema(): Promise<{ success: boolean; message: string }> {
    if (!this.sql) {
      return {
        success: false,
        message: 'Neon connection string not provided. Set VITE_NEON_DATABASE_URL in .env'
      };
    }

    try {
      await this.sql`
        CREATE TABLE IF NOT EXISTS users (
            id VARCHAR(64) PRIMARY KEY,
            email VARCHAR(255) UNIQUE NOT NULL,
            password_hash VARCHAR(255),
            full_name VARCHAR(128) NOT NULL,
            avatar_url TEXT,
            plan VARCHAR(32) DEFAULT 'pro',
            preferred_language VARCHAR(16) DEFAULT 'as',
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );
      `;

      await this.sql`
        CREATE TABLE IF NOT EXISTS chat_sessions (
            id VARCHAR(64) PRIMARY KEY,
            user_id VARCHAR(64),
            title VARCHAR(255) NOT NULL,
            task_type VARCHAR(32) DEFAULT 'general',
            language VARCHAR(16) DEFAULT 'as',
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );
      `;

      await this.sql`
        CREATE TABLE IF NOT EXISTS chat_messages (
            id VARCHAR(64) PRIMARY KEY,
            session_id VARCHAR(64),
            sender VARCHAR(16) NOT NULL,
            content TEXT NOT NULL,
            task_type VARCHAR(32) DEFAULT 'general',
            model_used VARCHAR(64),
            creation_data JSONB,
            translated_content JSONB,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );
      `;

      await this.sql`
        CREATE TABLE IF NOT EXISTS saved_creations (
            id VARCHAR(64) PRIMARY KEY,
            user_id VARCHAR(64),
            title VARCHAR(255) NOT NULL,
            task_type VARCHAR(32) NOT NULL,
            payload JSONB NOT NULL,
            preview_url TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );
      `;

      return {
        success: true,
        message: 'Successfully initialized Vercel Neon database schema (users, chat_sessions, chat_messages, saved_creations).'
      };
    } catch (err: any) {
      console.error('Failed to initialize Neon schema:', err);
      return {
        success: false,
        message: err.message || 'Error executing schema creation in Neon'
      };
    }
  }

  /**
   * Save or sync a chat session into Neon Postgres
   */
  public async syncSession(session: ChatStudioSession, userId?: string): Promise<boolean> {
    if (!this.sql) return false;
    try {
      await this.sql`
        INSERT INTO chat_sessions (id, user_id, title, task_type, language, updated_at)
        VALUES (${session.id}, ${userId || 'guest'}, ${session.title}, ${session.taskType}, ${session.language}, NOW())
        ON CONFLICT (id) DO UPDATE
        SET title = ${session.title}, task_type = ${session.taskType}, language = ${session.language}, updated_at = NOW();
      `;

      for (const msg of session.messages) {
        await this.sql`
          INSERT INTO chat_messages (id, session_id, sender, content, task_type, model_used, creation_data, translated_content)
          VALUES (
            ${msg.id},
            ${session.id},
            ${msg.sender},
            ${msg.content},
            ${msg.taskType || 'general'},
            ${msg.modelUsed || null},
            ${msg.creationData ? JSON.stringify(msg.creationData) : null}::jsonb,
            ${msg.translatedContent ? JSON.stringify(msg.translatedContent) : null}::jsonb
          )
          ON CONFLICT (id) DO NOTHING;
        `;
      }
      return true;
    } catch (err) {
      console.warn('Neon Postgres syncSession error:', err);
      return false;
    }
  }

  /**
   * Fetch sessions from Neon Postgres
   */
  public async fetchSessions(userId?: string): Promise<ChatStudioSession[]> {
    if (!this.sql) return [];
    try {
      const rows = await this.sql`
        SELECT s.id, s.title, s.task_type, s.language, s.created_at, s.updated_at
        FROM chat_sessions s
        WHERE s.user_id = ${userId || 'guest'}
        ORDER BY s.updated_at DESC
        LIMIT 50;
      `;

      const sessions: ChatStudioSession[] = [];
      for (const row of rows) {
        const msgRows = await this.sql`
          SELECT id, sender, content, task_type, model_used, creation_data, translated_content, created_at
          FROM chat_messages
          WHERE session_id = ${row.id}
          ORDER BY created_at ASC;
        `;

        sessions.push({
          id: row.id,
          title: row.title,
          taskType: row.task_type,
          language: row.language,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
          messages: msgRows.map((m: any) => ({
            id: m.id,
            sender: m.sender,
            content: m.content,
            timestamp: new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            taskType: m.task_type,
            modelUsed: m.model_used,
            creationData: m.creation_data,
            translatedContent: m.translated_content
          }))
        });
      }
      return sessions;
    } catch (err) {
      console.warn('Neon Postgres fetchSessions error:', err);
      return [];
    }
  }
}

export const neonDbService = new NeonDbService();
