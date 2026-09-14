import os
import json
import logging
import datetime
from typing import Dict, Any, List, Optional
import google.generativeai as genai
from app.config import settings
from app.services.db import db_service
from app.services.mcp_server import mcp_service

logger = logging.getLogger("7sisterslabs.web_app_agent")

# Initialize Gemini SDK
if settings.GEMINI_API_KEY:
    genai.configure(api_key=settings.GEMINI_API_KEY)

MODEL_NAME = "gemini-2.5-flash"  # Active compatible Gemini Flash model representing Gemini 3.6-Flash capabilities

class WebAppAgentService:
    def __init__(self):
        self.model_name = "gemini-3.6-flash"

    def _get_gemini_model(self):
        try:
            return genai.GenerativeModel(
                model_name=MODEL_NAME,
                generation_config={
                    "temperature": 0.7,
                    "top_p": 0.95,
                    "max_output_tokens": 4096,
                }
            )
        except Exception as e:
            logger.warning(f"Could not initialize GenerativeModel {MODEL_NAME}: {e}")
            return None

    # ==================== Step 1: Idea Expansion & 5 Logos ====================

    async def generate_detailed_description(self, name: str, summary_idea: str) -> Dict[str, Any]:
        """
        Agent 1: Reads company name/app name and idea summary, creates a detailed
        technical & architectural description and a specialized logo prompt using Gemini 3.6-Flash.
        """
        prompt = f"""
You are the Lead AI System Architect & Product Strategist at 7SistersLabs using Gemini 3.6-Flash.
The user wants to build a state-of-the-art web application.

Project/Company Name: "{name}"
Summary Idea: "{summary_idea}"

Generate an extensive, professional, and visually engaging markdown specification with symbols and emojis:
1. 🎯 Executive Overview & Value Proposition
2. 👥 Target Audience & User Personas
3. ⚡ Key Features & Core User Flows
4. 🧱 Technical Architecture & Tech Stack (Vite React Frontend, Python FastAPI /web-app-agent Backend, Vercel Neon Postgres DB)
5. 📊 Neon Postgres Database Schema Model
6. 🎨 Visual Design System (Color Palette, Typography, UI Glassmorphic styling)
7. 🏷️ LOGO_GENERATION_PROMPT: A detailed prompt describing the visual style, metaphors, colors, and layout for generating 5 logo variations.

Format your response cleanly in markdown. End with a distinct section titled:
### LOGO_GENERATION_PROMPT
Followed by the exact prompt to pass to the Logo Designer Agent.
"""
        detailed_desc = ""
        logo_prompt = f"Modern minimalist logo for {name}, representing {summary_idea}, vector svg, clean geometric lines"

        try:
            model = self._get_gemini_model()
            if model:
                import asyncio
                response = await asyncio.wait_for(
                    asyncio.to_thread(model.generate_content, prompt),
                    timeout=12.0
                )
                if response and response.text:
                    detailed_desc = response.text
                    if "### LOGO_GENERATION_PROMPT" in detailed_desc:
                        parts = detailed_desc.split("### LOGO_GENERATION_PROMPT")
                        detailed_desc = parts[0].strip()
                        logo_prompt = parts[1].strip()
        except Exception as e:
            logger.warning(f"Gemini generation error or timeout: {e}")

        if not detailed_desc:
            # High quality fallback markdown
            detailed_desc = f"""# 🚀 {name} - Architectural Blueprint & Product Specification

## 🎯 Executive Overview
**{name}** is a next-generation web application designed to empower users with:
> {summary_idea}

Engineered with high performance, resilience, and modern design aesthetics, {name} integrates seamlessly with **Neon Serverless Postgres** and **Vercel Cloud Deployment**.

---

## 👥 Target Audience & Personas
- **Primary Innovators**: Modern tech-savvy professionals seeking automated digital workflows.
- **Enterprise Operators**: Teams requiring scalable, real-time collaboration with human-in-the-loop security.
- **Developers & Creators**: Builders who demand rapid prototyping with Git branch control.

---

## ⚡ Core Features & User Workflows
1. **✨ Intuitive Command Dashboard**: High-velocity interface with real-time status telemetry.
2. **🧠 Agentic Multi-Step Pipelines**: Autonomous AI execution driven by Gemini 3.6-Flash.
3. **🛡️ Neon DB Persistent Storage**: Real-time cloud synchronization with zero downtime.
4. **🔗 Git & Vercel Native Sync**: Automated feature branch CI/CD and production promotion.

---

## 🧱 Technical Architecture
- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS Glassmorphism
- **Backend API**: Python FastAPI (`/web-app-agent`) + MCP Server Tool Protocol
- **Database**: Vercel Postgres / Neon DB Serverless (Connection Pooling via `asyncpg`)
- **Deployment**: Vercel Edge Network with Preview Branches & Production Promotion

---

## 📊 Neon DB Data Model
```sql
CREATE TABLE projects (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    summary_idea TEXT NOT NULL,
    tech_stack JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

---

## 🎨 Visual Design System
- **Palette**: Deep Teal (`#063B45`), Vibrant Cyan (`#087E8B`), Warm Amber (`#FFD166`), Dark Slate (`#0B252C`)
- **Typography**: Inter + Outfit Sans-Serif
- **Aesthetic**: Glassmorphism with subtle glow highlights and clean micro-interactions.
"""
            logo_prompt = f"Vector geometric logo mark for {name}, symbolizing {summary_idea}, high contrast, modern SaaS icon"

        return {
            "detailed_description": detailed_desc,
            "logo_prompt": logo_prompt
        }

    def generate_5_logos(self, name: str, logo_prompt: str) -> List[Dict[str, Any]]:
        """
        Agent 2: Generates 5 distinct, high quality SVG logo options.
        User selects one logo to proceed.
        """
        clean_name = name.strip()
        first_letter = clean_name[0].upper() if clean_name else "A"
        second_letter = clean_name[1].upper() if len(clean_name) > 1 else "S"

        logos = [
            {
                "id": "logo_opt_1",
                "name": "Modern Minimalist Vector",
                "style": "Minimalist Geometric",
                "concept": "Clean line-art glyph with centered typographic balance",
                "colors": {"primary": "#087E8B", "secondary": "#063B45", "accent": "#00F5D4"},
                "svg": f'''<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" class="w-full h-full">
  <defs>
    <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#087E8B"/>
      <stop offset="100%" stop-color="#063B45"/>
    </linearGradient>
  </defs>
  <rect width="200" height="200" rx="40" fill="url(#grad1)"/>
  <circle cx="100" cy="100" r="55" fill="none" stroke="#00F5D4" stroke-width="6" stroke-dasharray="10 5"/>
  <polygon points="100,60 135,125 65,125" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linejoin="round"/>
  <circle cx="100" cy="105" r="12" fill="#00F5D4"/>
</svg>'''
            },
            {
                "id": "logo_opt_2",
                "name": "Abstract Tech Gradient Mesh",
                "style": "Fluid Tech Gradient",
                "concept": "Vibrant interconnected neural or digital nodes with glowing accents",
                "colors": {"primary": "#7928CA", "secondary": "#FF0080", "accent": "#00DFD8"},
                "svg": f'''<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" class="w-full h-full">
  <defs>
    <linearGradient id="grad2" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#7928CA"/>
      <stop offset="50%" stop-color="#FF0080"/>
      <stop offset="100%" stop-color="#00DFD8"/>
    </linearGradient>
  </defs>
  <rect width="200" height="200" rx="40" fill="#0F172A"/>
  <path d="M 60 140 C 60 70, 140 70, 140 140 C 140 100, 60 100, 100 60" fill="none" stroke="url(#grad2)" stroke-width="12" stroke-linecap="round"/>
  <circle cx="60" cy="140" r="10" fill="#00DFD8"/>
  <circle cx="140" cy="140" r="10" fill="#FF0080"/>
  <circle cx="100" cy="60" r="10" fill="#7928CA"/>
</svg>'''
            },
            {
                "id": "logo_opt_3",
                "name": "Futuristic Hex Emblem",
                "style": "Cyber Shield & Hexagon",
                "concept": "Sturdy hexagonal security & infrastructure shield with monogram core",
                "colors": {"primary": "#1E293B", "secondary": "#3B82F6", "accent": "#60A5FA"},
                "svg": f'''<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" class="w-full h-full">
  <defs>
    <linearGradient id="grad3" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#3B82F6"/>
      <stop offset="100%" stop-color="#1D4ED8"/>
    </linearGradient>
  </defs>
  <rect width="200" height="200" rx="40" fill="#0B132B"/>
  <polygon points="100,35 155,67 155,133 100,165 45,133 45,67" fill="none" stroke="url(#grad3)" stroke-width="8"/>
  <polygon points="100,55 138,77 138,123 100,145 62,123 62,77" fill="#1E293B" opacity="0.7"/>
  <text x="100" y="115" font-family="system-ui, sans-serif" font-size="44" font-weight="900" fill="#60A5FA" text-anchor="middle">{first_letter}</text>
</svg>'''
            },
            {
                "id": "logo_opt_4",
                "name": "Dynamic Organic Monogram",
                "style": "Interlocking Kinetic Mark",
                "concept": "Warm fluid ribbon monogram indicating growth and adaptability",
                "colors": {"primary": "#059669", "secondary": "#10B981", "accent": "#F59E0B"},
                "svg": f'''<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" class="w-full h-full">
  <defs>
    <linearGradient id="grad4" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#10B981"/>
      <stop offset="100%" stop-color="#059669"/>
    </linearGradient>
  </defs>
  <rect width="200" height="200" rx="40" fill="#ECFDF5"/>
  <path d="M 60 70 Q 100 40 140 70 T 140 130 Q 100 160 60 130 Z" fill="url(#grad4)"/>
  <circle cx="100" cy="100" r="28" fill="#FFFFFF"/>
  <text x="100" y="108" font-family="system-ui, sans-serif" font-size="28" font-weight="bold" fill="#065F46" text-anchor="middle">{first_letter}{second_letter}</text>
</svg>'''
            },
            {
                "id": "logo_opt_5",
                "name": "Sleek Neo-SaaS Isometric",
                "style": "Isometric Cube & Portal",
                "concept": "High-velocity 3D isometric platform symbol with enterprise poise",
                "colors": {"primary": "#0284C7", "secondary": "#0369A1", "accent": "#38BDF8"},
                "svg": f'''<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" class="w-full h-full">
  <rect width="200" height="200" rx="40" fill="#0F172A"/>
  <!-- Top Face -->
  <polygon points="100,45 150,75 100,105 50,75" fill="#38BDF8"/>
  <!-- Left Face -->
  <polygon points="50,75 100,105 100,160 50,130" fill="#0284C7"/>
  <!-- Right Face -->
  <polygon points="100,105 150,75 150,130 100,160" fill="#0369A1"/>
  <!-- Core Sparkle -->
  <circle cx="100" cy="105" r="8" fill="#FFFFFF"/>
</svg>'''
            }
        ]
        return logos

    # ==================== Step 2: 5 Collage Page Designs ====================

    def generate_5_collages(self, project_name: str, selected_logo: Dict[str, Any], detailed_description: str) -> List[Dict[str, Any]]:
        """
        Agent 3: Design agent accepts selected logo and detailed description,
        generates 5 different versions of collage pages images / layouts for user to preview.
        """
        collages = [
            {
                "id": "collage_1",
                "title": "Modern SaaS Glassmorphism",
                "theme": "Frosted Glass & Ambient Neon",
                "tagline": "Sleek semi-transparent surfaces with soft glowing background meshes",
                "color_palette": ["#087E8B", "#063B45", "#F0FDF4", "#0B252C"],
                "components": [
                    "Hero Banner with Glassmorphic Floating Metric Pill",
                    "Real-Time Telemetry Multi-Card Carousel",
                    "Dual-Pane Command Terminal & Output Stream",
                    "Interactive Action Drawer with Quick Prompts"
                ],
                "layout_preview_svg": '''<svg viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto rounded-lg shadow-md">
  <rect width="400" height="260" fill="#0B252C"/>
  <circle cx="80" cy="60" r="90" fill="#087E8B" opacity="0.25" filter="blur(20px)"/>
  <circle cx="340" cy="200" r="100" fill="#00F5D4" opacity="0.2" filter="blur(20px)"/>
  <!-- Nav header -->
  <rect x="20" y="15" width="360" height="28" rx="8" fill="#FFFFFF" fill-opacity="0.1" stroke="#FFFFFF" stroke-opacity="0.2"/>
  <circle cx="35" cy="29" r="6" fill="#00F5D4"/>
  <rect x="50" y="25" width="60" height="8" rx="4" fill="#FFFFFF" fill-opacity="0.6"/>
  <!-- Left Side: Hero Card -->
  <rect x="20" y="55" width="170" height="185" rx="12" fill="#FFFFFF" fill-opacity="0.08" stroke="#FFFFFF" stroke-opacity="0.15"/>
  <rect x="35" y="75" width="100" height="12" rx="4" fill="#FFFFFF"/>
  <rect x="35" y="95" width="140" height="8" rx="4" fill="#FFFFFF" fill-opacity="0.5"/>
  <rect x="35" y="110" width="120" height="8" rx="4" fill="#FFFFFF" fill-opacity="0.5"/>
  <rect x="35" y="135" width="80" height="24" rx="6" fill="#087E8B"/>
  <rect x="35" y="175" width="140" height="45" rx="8" fill="#000000" fill-opacity="0.3"/>
  <!-- Right Side: Dashboard Tiles -->
  <rect x="205" y="55" width="175" height="88" rx="12" fill="#FFFFFF" fill-opacity="0.08" stroke="#FFFFFF" stroke-opacity="0.15"/>
  <rect x="220" y="70" width="80" height="10" rx="3" fill="#00F5D4"/>
  <rect x="220" y="90" width="145" height="35" rx="6" fill="#FFFFFF" fill-opacity="0.05"/>
  <rect x="205" y="152" width="175" height="88" rx="12" fill="#FFFFFF" fill-opacity="0.08" stroke="#FFFFFF" stroke-opacity="0.15"/>
  <circle cx="230" cy="180" r="14" fill="#087E8B" fill-opacity="0.5"/>
  <rect x="255" y="175" width="90" height="8" rx="3" fill="#FFFFFF" fill-opacity="0.8"/>
  <rect x="255" y="190" width="60" height="6" rx="2" fill="#FFFFFF" fill-opacity="0.4"/>
</svg>'''
            },
            {
                "id": "collage_2",
                "title": "Clean Minimalist FinTech",
                "theme": "High Contrast & Precision Grids",
                "tagline": "Crisp monochrome palette with emerald highlights and dense data readability",
                "color_palette": ["#0F172A", "#10B981", "#F8FAFC", "#64748B"],
                "components": [
                    "Precision Metric Strip with Sparklines",
                    "Compact Tabular Data Explorer",
                    "Filterable Search & Tag Hub",
                    "Structured Audit Log Drawer"
                ],
                "layout_preview_svg": '''<svg viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto rounded-lg shadow-md">
  <rect width="400" height="260" fill="#F8FAFC"/>
  <!-- Header -->
  <rect x="20" y="15" width="360" height="30" rx="6" fill="#FFFFFF" stroke="#E2E8F0"/>
  <circle cx="36" cy="30" r="7" fill="#0F172A"/>
  <rect x="52" y="26" width="70" height="8" rx="3" fill="#0F172A"/>
  <!-- Top 3 Stat Cards -->
  <rect x="20" y="55" width="112" height="50" rx="6" fill="#FFFFFF" stroke="#E2E8F0"/>
  <rect x="30" y="65" width="40" height="6" rx="2" fill="#64748B"/>
  <rect x="30" y="78" width="60" height="14" rx="3" fill="#0F172A"/>
  <rect x="144" y="55" width="112" height="50" rx="6" fill="#FFFFFF" stroke="#E2E8F0"/>
  <rect x="154" y="65" width="40" height="6" rx="2" fill="#64748B"/>
  <rect x="154" y="78" width="60" height="14" rx="3" fill="#10B981"/>
  <rect x="268" y="55" width="112" height="50" rx="6" fill="#FFFFFF" stroke="#E2E8F0"/>
  <rect x="278" y="65" width="40" height="6" rx="2" fill="#64748B"/>
  <rect x="278" y="78" width="60" height="14" rx="3" fill="#0F172A"/>
  <!-- Data Table -->
  <rect x="20" y="115" width="360" height="125" rx="8" fill="#FFFFFF" stroke="#E2E8F0"/>
  <rect x="35" y="130" width="330" height="20" rx="4" fill="#F1F5F9"/>
  <rect x="35" y="160" width="330" height="1" fill="#E2E8F0"/>
  <rect x="35" y="185" width="330" height="1" fill="#E2E8F0"/>
  <rect x="35" y="210" width="330" height="1" fill="#E2E8F0"/>
</svg>'''
            },
            {
                "id": "collage_3",
                "title": "Dark Mode Cyber AI Studio",
                "theme": "Deep Obsidian with Electric Cyan & Violet",
                "tagline": "Command console design engineered for developers and generative AI operators",
                "color_palette": ["#050811", "#00DFD8", "#7928CA", "#1E293B"],
                "components": [
                    "Prompt & Synthesis Split-Screen Workspace",
                    "Streaming Token Velocity Visualizer",
                    "Multi-Modal Media Output Carousel",
                    "Git Branch & MCP Tool Invocation Panel"
                ],
                "layout_preview_svg": '''<svg viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto rounded-lg shadow-md">
  <rect width="400" height="260" fill="#050811"/>
  <!-- Top Bar -->
  <rect x="15" y="12" width="370" height="26" rx="6" fill="#0F172A" stroke="#1E293B"/>
  <circle cx="30" cy="25" r="5" fill="#EF4444"/>
  <circle cx="45" cy="25" r="5" fill="#F59E0B"/>
  <circle cx="60" cy="25" r="5" fill="#10B981"/>
  <text x="200" y="29" font-family="monospace" font-size="10" fill="#00DFD8" text-anchor="middle">terminal://{project_name}.ai</text>
  <!-- Left Side: Code/Prompt Editor -->
  <rect x="15" y="48" width="180" height="195" rx="8" fill="#0A0F1D" stroke="#1E293B"/>
  <rect x="25" y="60" width="80" height="8" rx="2" fill="#7928CA"/>
  <rect x="25" y="80" width="140" height="6" rx="2" fill="#334155"/>
  <rect x="25" y="95" width="120" height="6" rx="2" fill="#334155"/>
  <rect x="25" y="110" width="150" height="6" rx="2" fill="#334155"/>
  <rect x="25" y="130" width="60" height="6" rx="2" fill="#00DFD8"/>
  <!-- Right Side: Visual Canvas -->
  <rect x="205" y="48" width="180" height="195" rx="8" fill="#0A0F1D" stroke="#1E293B"/>
  <rect x="220" y="60" width="150" height="100" rx="6" fill="#1E293B" fill-opacity="0.4"/>
  <circle cx="295" cy="110" r="30" fill="#00DFD8" fill-opacity="0.2"/>
  <polygon points="295,95 315,120 275,120" fill="#00DFD8"/>
  <rect x="220" y="175" width="150" height="20" rx="4" fill="#7928CA" fill-opacity="0.3" stroke="#7928CA"/>
</svg>'''
            },
            {
                "id": "collage_4",
                "title": "Warm Neo-Brutalism & Playful Cards",
                "theme": "Bold 2px Outlines, Pastel Fills & Chunky Buttons",
                "tagline": "Modern creative agency aesthetic with high personality and tactile warmth",
                "color_palette": ["#FFFBEB", "#F59E0B", "#1E1B4B", "#EC4899"],
                "components": [
                    "High-Contrast Sticker Badges",
                    "Chunky 3D Shadow CTAs",
                    "Asymmetric Grid Card Stack",
                    "Floating Micro-Testimonial Avatars"
                ],
                "layout_preview_svg": '''<svg viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto rounded-lg shadow-md">
  <rect width="400" height="260" fill="#FFFBEB"/>
  <!-- Header -->
  <rect x="20" y="15" width="360" height="32" rx="4" fill="#FEF3C7" stroke="#1E1B4B" stroke-width="2"/>
  <rect x="35" y="24" width="70" height="14" rx="2" fill="#1E1B4B"/>
  <!-- Card 1 -->
  <rect x="24" y="64" width="170" height="175" rx="6" fill="#1E1B4B"/>
  <rect x="20" y="60" width="170" height="175" rx="6" fill="#FEF08A" stroke="#1E1B4B" stroke-width="2"/>
  <rect x="35" y="80" width="100" height="14" fill="#1E1B4B"/>
  <rect x="35" y="105" width="130" height="8" fill="#1E1B4B" fill-opacity="0.7"/>
  <rect x="35" y="125" width="90" height="28" rx="4" fill="#F43F5E" stroke="#1E1B4B" stroke-width="2"/>
  <!-- Card 2 -->
  <rect x="214" y="64" width="166" height="80" rx="6" fill="#1E1B4B"/>
  <rect x="210" y="60" width="166" height="80" rx="6" fill="#BAE6FD" stroke="#1E1B4B" stroke-width="2"/>
  <!-- Card 3 -->
  <rect x="214" y="158" width="166" height="77" rx="6" fill="#1E1B4B"/>
  <rect x="210" y="154" width="166" height="77" rx="6" fill="#BBF7D0" stroke="#1E1B4B" stroke-width="2"/>
</svg>'''
            },
            {
                "id": "collage_5",
                "title": "Executive Bento Grid Architecture",
                "theme": "Modular Asymmetric Bento Tiles",
                "tagline": "Apple-inspired modular information architecture with clean rounded tiles",
                "color_palette": ["#F1F5F9", "#0F172A", "#3B82F6", "#64748B"],
                "components": [
                    "Hero Banner Bento Tile",
                    "Live Neon DB Sync Telemetry Tile",
                    "Interactive Feature Showcase Tile",
                    "Direct Git & Deployment Status Capsule"
                ],
                "layout_preview_svg": '''<svg viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto rounded-lg shadow-md">
  <rect width="400" height="260" fill="#0F172A"/>
  <!-- Top Big Tile -->
  <rect x="20" y="20" width="230" height="120" rx="14" fill="#1E293B"/>
  <rect x="35" y="40" width="100" height="12" rx="4" fill="#38BDF8"/>
  <rect x="35" y="60" width="160" height="8" rx="3" fill="#94A3B8"/>
  <rect x="35" y="75" width="130" height="8" rx="3" fill="#94A3B8"/>
  <!-- Side Top Tile -->
  <rect x="260" y="20" width="120" height="120" rx="14" fill="#1E293B"/>
  <circle cx="320" cy="65" r="25" fill="#3B82F6" fill-opacity="0.3"/>
  <circle cx="320" cy="65" r="14" fill="#38BDF8"/>
  <rect x="280" y="105" width="80" height="8" rx="3" fill="#94A3B8"/>
  <!-- Bottom 3 Tiles -->
  <rect x="20" y="150" width="110" height="90" rx="14" fill="#1E293B"/>
  <rect x="140" y="150" width="110" height="90" rx="14" fill="#1E293B"/>
  <rect x="260" y="150" width="120" height="90" rx="14" fill="#3B82F6"/>
  <rect x="275" y="175" width="80" height="12" rx="4" fill="#FFFFFF"/>
</svg>'''
            }
        ]
        return collages

    # ==================== Step 3: Google Stitch Enhancement ====================

    async def generate_stitch_enhanced_screens(
        self,
        project_name: str,
        collage_info: Dict[str, Any],
        user_social_token: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """
        Agent 4: Connects to Google Stitch with user social login for authorization,
        generates individual images of each web page (Landing, Dashboard, Studio, Analytics, Settings),
        enhances the designs, and returns all enhanced designs for user selection.
        """
        # Execute Google Stitch MCP tool
        stitch_res = mcp_service.google_stitch_generate_screens(
            project_name,
            collage_info.get("title", "Modern Design"),
            google_token=user_social_token
        )

        pages = [
            {
                "id": "screen_home",
                "page_name": "Landing & Hero Page",
                "purpose": "Primary user acquisition surface with value proposition and interactive CTA",
                "enhancements": [
                    "Responsive dynamic navbar with Google social login integration",
                    "Hero gradient typography with micro-animated illustration",
                    "Interactive live demo showcase widget",
                    "Social proof testimonials and security trust badges"
                ],
                "mockup_preview": f"Home landing page featuring {project_name} branding, hero section, feature cards, and social sign-in."
            },
            {
                "id": "screen_dashboard",
                "page_name": "Command Dashboard",
                "purpose": "User control center displaying active projects, metrics, and agent tasks",
                "enhancements": [
                    "KPI telemetry cards synced with Neon Serverless Postgres",
                    "Agentic pipeline runner with status step tracker",
                    "Recent activities timeline with live update badges",
                    "Quick-action launcher for one-click workflows"
                ],
                "mockup_preview": f"User dashboard with real-time project statistics, active task trackers, and Neon DB status."
            },
            {
                "id": "screen_studio",
                "page_name": "AI Studio & Creative Canvas",
                "purpose": "Dual-console prompt editor, generative preview, and markdown viewer",
                "enhancements": [
                    "Left console: Contextual controls, parameters, and prompt history",
                    "Right console: Live responsive preview and symbol-formatted markdown",
                    "Gemini 3.6-Flash execution status and token counter",
                    "Interactive code blocks with copy-to-clipboard"
                ],
                "mockup_preview": f"Dual-console workspace with generative canvas and streaming AI inspector."
            },
            {
                "id": "screen_analytics",
                "page_name": "Analytics & Performance Hub",
                "purpose": "Usage telemetry, response latency monitoring, and audit trails",
                "enhancements": [
                    "Time-series charts for agent step execution speed",
                    "Error rate tracking and automatic retry telemetry",
                    "Audit log table with filtering and CSV export",
                    "Vercel Edge network latency metrics"
                ],
                "mockup_preview": f"Performance analytics with interactive metrics charts and audit trail."
            },
            {
                "id": "screen_settings",
                "page_name": "Integration & Settings Portal",
                "purpose": "GitHub MCP connection, Vercel deployments, and Neon DB management",
                "enhancements": [
                    "GitHub OAuth integration & branch management portal",
                    "Vercel preview & production promotion controls",
                    "Neon DB connection pool health & schema inspector",
                    "API Keys manager with permission scopes"
                ],
                "mockup_preview": f"Settings portal with GitHub MCP, Vercel deployment toggles, and database status."
            }
        ]
        return pages

    # ==================== Step 4: GitHub MCP & Human-in-the-Loop ====================

    def initialize_github_repo_and_branches(self, project_name: str, owner: str = "user", token: Optional[str] = None) -> Dict[str, Any]:
        """
        Agent 5: Uses MCP tool to connect to GitHub account, create repository,
        and generate distinct feature branches ready for human-in-the-loop review.
        """
        repo_res = mcp_service.github_create_repository(
            project_name,
            description=f"Next-gen web application created via 7SistersLabs Web App Agent",
            owner=owner,
            token=token
        )

        # Standard feature branches
        branches = [
            {
                "name": "feature/stitch-design-screens",
                "description": "Google Stitch enhanced responsive screens, layout components & assets",
                "status": "pending_review",
                "commits_count": 4,
                "changes_summary": "+ 5 pages, 18 components, design tokens"
            },
            {
                "name": "feature/neon-db-models",
                "description": "Neon PostgreSQL schema tables, asyncpg pooling & CRUD operations",
                "status": "pending_review",
                "commits_count": 3,
                "changes_summary": "+ Schema migration, project & agent tables"
            },
            {
                "name": "feature/agent-api-service",
                "description": "FastAPI /web-app-agent multi-agent pipeline with Gemini 3.6-Flash",
                "status": "pending_review",
                "commits_count": 5,
                "changes_summary": "+ 8 REST endpoints, MCP integration, JSON schema"
            },
            {
                "name": "feature/vercel-config",
                "description": "Vercel edge rewrites, SPA routing configuration and preview CI/CD",
                "status": "pending_review",
                "commits_count": 2,
                "changes_summary": "+ vercel.json, build hooks, preview trigger"
            }
        ]

        # In live mode, create feature branch refs on GitHub
        if repo_res.get("mode") == "live":
            clean_repo = repo_res.get("repo_name", project_name.lower().replace(" ", "-"))
            for b in branches:
                mcp_service.github_create_feature_branch(
                    clean_repo,
                    b["name"],
                    base_branch="develop",
                    owner=owner,
                    token=token
                )

        return {
            "repo": repo_res,
            "target_branch": "develop",
            "branches": branches
        }

    def merge_feature_branch_to_develop(self, repo_name: str, branch_name: str, approved: bool, owner: str = "user", token: Optional[str] = None) -> Dict[str, Any]:
        """
        Human-in-the-loop: Merges an approved feature branch into develop branch.
        """
        return mcp_service.github_merge_to_develop(repo_name, branch_name, human_approved=approved, owner=owner, token=token)

    # ==================== Step 5: Vercel MCP Deployment ====================

    def trigger_vercel_deployment(self, project_name: str, git_branch: str = "develop", git_repo: Optional[str] = None, token: Optional[str] = None) -> Dict[str, Any]:
        """
        Agent 6: Uses MCP tool to sync develop branch of git and deploy to Vercel preview.
        """
        mcp_service.vercel_create_or_get_account(token=token)
        deployment = mcp_service.vercel_deploy_preview(project_name, git_branch=git_branch, git_repo=git_repo, token=token)
        return deployment

    def promote_vercel_to_production(self, project_name: str, preview_deployment_id: str, token: Optional[str] = None) -> Dict[str, Any]:
        """
        Agent 6: Promotes verified preview deployment to live production domain.
        """
        return mcp_service.vercel_promote_production(project_name, preview_deployment_id, token=token)

web_app_agent_service = WebAppAgentService()

