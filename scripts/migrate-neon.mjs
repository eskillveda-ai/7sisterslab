// Migration script to initialize Vercel Neon Postgres tables
import { neon } from '@neondatabase/serverless';
import * as fs from 'fs';
import * as path from 'path';

let connectionString = process.env.POSTGRES_URL || process.env.DATABASE_URL || process.argv[2];

// Try reading from .env if not set in process.env
if (!connectionString) {
  try {
    const envPath = path.resolve(process.cwd(), '.env');
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, 'utf8');
      for (const line of content.split('\n')) {
        if (line.startsWith('POSTGRES_URL=') || line.startsWith('VITE_NEON_DATABASE_URL=')) {
          connectionString = line.split('=')[1]?.trim();
          break;
        }
      }
    }
  } catch (e) {
    // ignore
  }
}

if (!connectionString || !connectionString.startsWith('postgres')) {
  console.error('\n❌ No valid Neon Postgres connection string found.');
  console.log('\nUsage:');
  console.log('  node scripts/migrate-neon.mjs "postgres://user:password@ep-sample.us-east-1.aws.neon.tech/neondb"');
  console.log('Or set POSTGRES_URL in your .env file.\n');
  process.exit(1);
}

console.log('Connecting to Vercel Neon Postgres...');
const sql = neon(connectionString);

async function run() {
  try {
    console.log('Creating tables: users, chat_sessions, chat_messages, saved_creations...');

    await sql`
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

    await sql`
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

    await sql`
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

    await sql`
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

    console.log('✅ Success! All 4 tables created and ready in your Vercel Neon Postgres database.\n');
  } catch (err) {
    console.error('❌ Migration failed:', err);
    process.exit(1);
  }
}

run();
