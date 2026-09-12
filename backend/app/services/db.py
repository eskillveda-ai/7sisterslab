import os
import re
import ssl
import json
import logging
from typing import Optional, Dict, Any, List
import asyncpg
from app.config import settings

logger = logging.getLogger("7sisterslabs.db")

class VercelDatabaseService:
    def __init__(self):
        self.pool: Optional[asyncpg.Pool] = None
        self._schema_initialized = False

    def get_dsn(self) -> str:
        url = (settings.POSTGRES_URL or "").strip()
        if not url:
            return ""
        # asyncpg requires postgresql:// rather than postgres://
        if url.startswith("postgres://"):
            url = "postgresql://" + url[len("postgres://"):]
        return url

    def is_configured(self) -> bool:
        dsn = self.get_dsn()
        return bool(dsn and "postgres" in dsn)

    async def get_pool(self) -> Optional[asyncpg.Pool]:
        if not self.is_configured():
            logger.warning("Vercel Postgres URL is not configured. Database operations will be skipped or simulated.")
            return None

        if self.pool is None:
            dsn = self.get_dsn()
            try:
                # Setup SSL context for Neon / Vercel Postgres
                ssl_ctx = ssl.create_default_context()
                ssl_ctx.check_hostname = False
                ssl_ctx.verify_mode = ssl.CERT_NONE

                self.pool = await asyncpg.create_pool(
                    dsn=dsn,
                    min_size=1,
                    max_size=10,
                    ssl=ssl_ctx,
                    command_timeout=20.0
                )
                logger.info("Successfully established asyncpg connection pool to Vercel Postgres.")
                await self.init_schema()
            except Exception as e:
                logger.error(f"Failed to connect to Vercel Postgres: {e}")
                self.pool = None
                return None

        return self.pool

    async def init_schema(self):
        if self._schema_initialized or not self.pool:
            return

        schema_sql = """
        CREATE TABLE IF NOT EXISTS users (
            id VARCHAR(64) PRIMARY KEY,
            email VARCHAR(255) UNIQUE NOT NULL,
            password_hash VARCHAR(255),
            full_name VARCHAR(128) NOT NULL,
            avatar_url TEXT,
            provider VARCHAR(32) DEFAULT 'google',
            plan VARCHAR(32) DEFAULT 'pro',
            preferred_language VARCHAR(16) DEFAULT 'as',
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS chat_sessions (
            id VARCHAR(64) PRIMARY KEY,
            user_id VARCHAR(64) REFERENCES users(id) ON DELETE CASCADE,
            title VARCHAR(255) NOT NULL,
            task_type VARCHAR(32) DEFAULT 'general',
            language VARCHAR(16) DEFAULT 'as',
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS chat_messages (
            id VARCHAR(64) PRIMARY KEY,
            session_id VARCHAR(64) REFERENCES chat_sessions(id) ON DELETE CASCADE,
            sender VARCHAR(16) NOT NULL,
            content TEXT NOT NULL,
            task_type VARCHAR(32) DEFAULT 'general',
            model_used VARCHAR(64),
            creation_data JSONB,
            translated_content JSONB,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS saved_creations (
            id VARCHAR(64) PRIMARY KEY,
            user_id VARCHAR(64) REFERENCES users(id) ON DELETE CASCADE,
            title VARCHAR(255) NOT NULL,
            task_type VARCHAR(32) NOT NULL,
            payload JSONB NOT NULL,
            preview_url TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_chat_sessions_user_id ON chat_sessions(user_id);
        CREATE INDEX IF NOT EXISTS idx_chat_messages_session_id ON chat_messages(session_id);
        """
        try:
            async with self.pool.acquire() as conn:
                await conn.execute(schema_sql)
            self._schema_initialized = True
            logger.info("Vercel Postgres schema verified successfully.")
        except Exception as e:
            logger.error(f"Error initializing Vercel Postgres schema: {e}")

    # ==================== User Operations ====================

    async def upsert_user(
        self,
        user_id: str,
        email: str,
        full_name: str,
        avatar_url: Optional[str] = None,
        provider: str = "google",
        preferred_language: str = "as"
    ) -> Dict[str, Any]:
        """
        Saves or updates user profile in Vercel Postgres on login.
        """
        pool = await self.get_pool()
        now_str = None
        if not pool:
            # Fallback mock profile when DB is not yet connected
            return {
                "id": user_id,
                "email": email,
                "full_name": full_name,
                "avatar_url": avatar_url,
                "provider": provider,
                "plan": "pro",
                "preferred_language": preferred_language,
                "source": "fallback_local"
            }

        async with pool.acquire() as conn:
            # Upsert user record
            query = """
            INSERT INTO users (id, email, full_name, avatar_url, provider, preferred_language, updated_at)
            VALUES ($1, $2, $3, $4, $5, $6, NOW())
            ON CONFLICT (email) DO UPDATE SET
                full_name = EXCLUDED.full_name,
                avatar_url = COALESCE(EXCLUDED.avatar_url, users.avatar_url),
                provider = EXCLUDED.provider,
                preferred_language = EXCLUDED.preferred_language,
                updated_at = NOW()
            RETURNING id, email, full_name, avatar_url, provider, plan, preferred_language, created_at, updated_at;
            """
            row = await conn.fetchrow(
                query,
                user_id,
                email.strip().lower(),
                full_name.strip(),
                avatar_url or "",
                provider,
                preferred_language
            )
            if row:
                return dict(row)
            return {
                "id": user_id,
                "email": email,
                "full_name": full_name,
                "avatar_url": avatar_url,
                "provider": provider,
                "plan": "pro"
            }

    async def get_user_by_id(self, user_id: str) -> Optional[Dict[str, Any]]:
        pool = await self.get_pool()
        if not pool:
            return None
        async with pool.acquire() as conn:
            row = await conn.fetchrow(
                "SELECT id, email, full_name, avatar_url, provider, plan, preferred_language, created_at, updated_at FROM users WHERE id = $1",
                user_id
            )
            return dict(row) if row else None

    # ==================== Last Chat History Operations ====================

    async def save_last_chat_turn(
        self,
        user_id: str,
        user_prompt: str,
        reply_text: str,
        task_type: str = "general",
        language: str = "as",
        model_used: str = "gemini-3.6-flash",
        creation_data: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Stores ONLY the last chat history (single conversation turn) for the user in Vercel Postgres.
        Any previous messages for the user's primary session are cleared so only the latest interaction exists.
        """
        session_id = f"sess_last_{user_id}"
        pool = await self.get_pool()
        
        if not pool:
            return {
                "status": "stored_memory_fallback",
                "session_id": session_id,
                "user_prompt": user_prompt,
                "reply_text": reply_text,
                "task_type": task_type,
                "model_used": model_used
            }

        async with pool.acquire() as conn:
            async with conn.transaction():
                # 1. Ensure user exists (if user wasn't registered first, create placeholder)
                user_exists = await conn.fetchval("SELECT id FROM users WHERE id = $1", user_id)
                if not user_exists:
                    await conn.execute(
                        """
                        INSERT INTO users (id, email, full_name, avatar_url, provider)
                        VALUES ($1, $2, $3, $4, 'social')
                        ON CONFLICT (id) DO NOTHING;
                        """,
                        user_id,
                        f"{user_id}@user.7sisterslabs.ai",
                        "Active User",
                        ""
                    )

                # 2. Upsert the single persistent session for this user
                title = (user_prompt[:50] + "...") if len(user_prompt) > 50 else user_prompt
                await conn.execute(
                    """
                    INSERT INTO chat_sessions (id, user_id, title, task_type, language, updated_at)
                    VALUES ($1, $2, $3, $4, $5, NOW())
                    ON CONFLICT (id) DO UPDATE SET
                        title = EXCLUDED.title,
                        task_type = EXCLUDED.task_type,
                        language = EXCLUDED.language,
                        updated_at = NOW();
                    """,
                    session_id, user_id, title, task_type, language
                )

                # 3. Clear ANY older messages for this session to enforce "SAVE ONLY LAST CHAT HISTORY"
                await conn.execute(
                    "DELETE FROM chat_messages WHERE session_id = $1",
                    session_id
                )

                # 4. Insert the latest user message
                user_msg_id = f"msg_u_{int(os.times().system * 1000)}"
                await conn.execute(
                    """
                    INSERT INTO chat_messages (id, session_id, sender, content, task_type, model_used, created_at)
                    VALUES ($1, $2, 'user', $3, $4, $5, NOW());
                    """,
                    user_msg_id, session_id, user_prompt, task_type, model_used
                )

                # 5. Insert the latest assistant message
                asst_msg_id = f"msg_a_{int(os.times().system * 1000) + 1}"
                creation_data_json = json.dumps(creation_data) if creation_data else None
                await conn.execute(
                    """
                    INSERT INTO chat_messages (id, session_id, sender, content, task_type, model_used, creation_data, created_at)
                    VALUES ($1, $2, 'assistant', $3, $4, $5, $6::jsonb, NOW());
                    """,
                    asst_msg_id, session_id, reply_text, task_type, model_used, creation_data_json
                )

        return {
            "status": "success",
            "session_id": session_id,
            "user_id": user_id,
            "policy": "only_last_chat_retained",
            "user_message_id": user_msg_id,
            "assistant_message_id": asst_msg_id
        }

    async def get_last_chat_turn(self, user_id: str) -> Optional[Dict[str, Any]]:
        """
        Retrieves the latest chat turn for the specified user.
        """
        session_id = f"sess_last_{user_id}"
        pool = await self.get_pool()
        if not pool:
            return None

        async with pool.acquire() as conn:
            session_row = await conn.fetchrow(
                "SELECT id, user_id, title, task_type, language, updated_at FROM chat_sessions WHERE id = $1",
                session_id
            )
            if not session_row:
                return None

            messages = await conn.fetch(
                """
                SELECT id, sender, content, task_type, model_used, creation_data, created_at
                FROM chat_messages
                WHERE session_id = $1
                ORDER BY created_at ASC
                LIMIT 2;
                """,
                session_id
            )

            return {
                "session": dict(session_row),
                "messages": [
                    {
                        "id": m["id"],
                        "sender": m["sender"],
                        "content": m["content"],
                        "task_type": m["task_type"],
                        "model_used": m["model_used"],
                        "creation_data": json.loads(m["creation_data"]) if m["creation_data"] else None,
                        "created_at": m["created_at"].isoformat() if m["created_at"] else None
                    }
                    for m in messages
                ]
            }

db_service = VercelDatabaseService()
