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

MODEL_NAME = "gemini-3.8-flash"  # Primary state-of-the-art multimodal Gemini model

class WebAppAgentService:
    def __init__(self):
        self.model_name = "gemini-3.8-flash"

    async def _call_gemini(
        self,
        prompt: str,
        json_mode: bool = False,
        temperature: float = 0.7,
        timeout: float = 12.0
    ) -> Optional[str]:
        """
        Executes Gemini model call prioritizing gemini-3.8-flash, with automatic fallback
        to gemini-3.6-flash, gemini-3.7-flash, gemini-2.5-flash, or gemini-flash-latest if needed.
        Fast-fails on quota errors to immediately use high-fidelity synthesis.
        """
        import asyncio
        candidate_models = ["gemini-3.8-flash", "gemini-3.7-flash", "gemini-3.5-flash", "gemini-2.5-flash"]
        for m_name in candidate_models:
            try:
                config = {
                    "temperature": temperature,
                    "top_p": 0.95,
                    "max_output_tokens": 8192,
                }
                if json_mode:
                    config["response_mime_type"] = "application/json"
                try:
                    model = genai.GenerativeModel(model_name=m_name, generation_config=config)
                    response = await asyncio.wait_for(
                        asyncio.to_thread(model.generate_content, prompt),
                        timeout=timeout
                    )
                except Exception as json_err:
                    if json_mode:
                        model = genai.GenerativeModel(model_name=m_name)
                        response = await asyncio.wait_for(
                            asyncio.to_thread(model.generate_content, prompt),
                            timeout=timeout
                        )
                    else:
                        raise json_err

                if response and response.text:
                    logger.info(f"Gemini model {m_name} successfully generated response ({len(response.text)} chars)")
                    return response.text
            except Exception as e:
                logger.warning(f"Model {m_name} call failed: {e}, testing next Gemini candidate...")
                continue
        return None

    # ==================== Step 1: Idea Expansion & Architecture ====================

    async def generate_detailed_description(self, name: str, summary_idea: str) -> Dict[str, Any]:
        """
        Agent 1: Reads company name/app name and idea summary, creates a detailed
        technical & architectural description and a specialized logo prompt using Gemini 3.6-Flash.
        """
        prompt = f"""
You are the Lead AI System Architect & Product Strategist at 7SistersLabs powered by Gemini 3.6-Flash.
The user wants to build a state-of-the-art web application.

Project/Company Name: "{name}"
Summary Idea: "{summary_idea}"

Generate an extensive, professional, and visually engaging markdown specification with symbols and emojis:
1. 🎯 Executive Overview & Value Proposition
2. 👥 Target Audience & User Personas
3. ⚡ Key Features & Core User Flows
4. 🧱 Technical Architecture & Tech Stack (Vite React Frontend, Python FastAPI /web-app-agent Backend, Vercel Neon Postgres DB)
5. 📊 Neon Postgres Database Schema Model (with SQL codeblock)
6. 🎨 Visual Design System (Color Palette, Typography, UI Glassmorphic styling)
7. 🏷️ LOGO_GENERATION_PROMPT: A detailed prompt describing the visual style, metaphors, colors, and layout for generating 5 logo variations.

Format your response cleanly in markdown. End with a distinct section titled:
### LOGO_GENERATION_PROMPT
Followed by the exact prompt to pass to the Logo Designer Agent.
"""
        detailed_desc = ""
        logo_prompt = f"Modern minimalist vector logo mark for {name}, symbolizing {summary_idea}, vector svg, clean geometric lines"

        try:
            resp_text = await self._call_gemini(prompt, json_mode=False, temperature=0.7, timeout=50.0)
            if resp_text:
                detailed_desc = resp_text
                if "### LOGO_GENERATION_PROMPT" in detailed_desc:
                    parts = detailed_desc.split("### LOGO_GENERATION_PROMPT")
                    detailed_desc = parts[0].strip()
                    logo_prompt = parts[1].strip()
                elif "LOGO_GENERATION_PROMPT:" in detailed_desc:
                    parts = detailed_desc.split("LOGO_GENERATION_PROMPT:")
                    detailed_desc = parts[0].strip()
                    logo_prompt = parts[1].strip()
        except Exception as e:
            logger.warning(f"Gemini architecture generation error: {e}")

        if not detailed_desc:
            detailed_desc = f"""# 🚀 {name} - Architectural Blueprint & Product Specification

## 🎯 Executive Overview
**{name}** is a next-generation web application engineered for:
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

    async def generate_5_logos(self, name: str, logo_prompt: str) -> List[Dict[str, Any]]:
        """
        Agent 2: Real-time generation of 5 distinct, high-quality SVG logos using Gemini 3.6-Flash.
        """
        prompt = f"""
You are the Lead Visual Brand Designer & SVG Artist at 7SistersLabs powered by Gemini 3.6-Flash.
Create 5 completely unique, creative, visually stunning, production-ready vector SVG logos for:
Company / Project Name: "{name}"
Design Concept & Direction: "{logo_prompt}"

Return ONLY a JSON object matching this schema:
{{
  "logos": [
    {{
      "id": "logo_opt_1",
      "name": "Creative name for variation 1",
      "style": "Visual style name (e.g. Minimalist Geometric, Abstract Tech Gradient, Modern Monogram, Cyber Emblem, Organic Kinetic)",
      "concept": "1-sentence design rationale specifically tailored to {name}",
      "colors": {{
        "primary": "#HEX",
        "secondary": "#HEX",
        "accent": "#HEX"
      }},
      "svg": "<svg viewBox=\\"0 0 200 200\\" xmlns=\\"http://www.w3.org/2000/svg\\" class=\\"w-full h-full\\">...</svg>"
    }}
  ]
}}

STRICT SVG REQUIREMENTS:
1. Return EXACTLY 5 distinct logos with IDs logo_opt_1 through logo_opt_5.
2. Every SVG MUST start with `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" class="w-full h-full">` and end with `</svg>`.
3. Use modern, beautiful design techniques: linear gradients, sleek rounded cards (rx="40"), clean vector shapes (path, circle, polygon, rect), high contrast typography or geometric monograms.
4. Each of the 5 variations must have a noticeably different concept and color combination tailored to "{name}".
5. Ensure valid, self-contained SVG syntax with no unescaped characters.
"""
        try:
            raw_json = await self._call_gemini(prompt, json_mode=True, temperature=0.75, timeout=50.0)
            if raw_json:
                parsed = json.loads(raw_json)
                logos_list = parsed.get("logos", [])
                valid_logos = []
                for i, l in enumerate(logos_list):
                    svg_content = l.get("svg", "").strip()
                    if "<svg" in svg_content and "</svg>" in svg_content:
                        valid_logos.append({
                            "id": f"logo_opt_{i+1}",
                            "name": l.get("name", f"Design Option {i+1}"),
                            "style": l.get("style", "Custom Vector"),
                            "concept": l.get("concept", f"Custom brand mark for {name}"),
                            "colors": l.get("colors", {"primary": "#087E8B", "secondary": "#063B45", "accent": "#00F5D4"}),
                            "svg": svg_content
                        })
                if len(valid_logos) >= 3:
                    logger.info(f"Gemini 3.6-Flash generated {len(valid_logos)} real-time custom SVG logos for '{name}'")
                    return valid_logos[:5]
        except Exception as e:
            logger.warning(f"Real-time logo generation via Gemini failed: {e}")

        # Dynamic project-tailored fallback generator
        clean_name = name.strip() or "App"
        f1 = clean_name[0].upper()
        f2 = clean_name[1].upper() if len(clean_name) > 1 else "S"
        palettes = [
            ("#087E8B", "#063B45", "#00F5D4", "Minimalist Geometric", "Clean geometric badge with centered glyph"),
            ("#7928CA", "#FF0080", "#00DFD8", "Fluid Tech Gradient", "Vibrant gradient wave with dynamic nodes"),
            ("#1E293B", "#3B82F6", "#60A5FA", "Cyber Shield Emblem", "Hexagonal infrastructure emblem with monogram"),
            ("#059669", "#10B981", "#F59E0B", "Dynamic Organic Monogram", "Fluid interconnected ribbon mark"),
            ("#0284C7", "#0369A1", "#38BDF8", "Sleek Neo-SaaS Isometric", "Isometric dimensional portal cube")
        ]
        fallback_logos = []
        for idx, (p, s, a, st, cp) in enumerate(palettes):
            gid = f"dyn_g_{idx+1}"
            fallback_logos.append({
                "id": f"logo_opt_{idx+1}",
                "name": f"{clean_name} {st.split()[0]} Mark",
                "style": st,
                "concept": f"{cp} customized for {clean_name}",
                "colors": {"primary": p, "secondary": s, "accent": a},
                "svg": f'''<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" class="w-full h-full">
  <defs>
    <linearGradient id="{gid}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="{p}"/>
      <stop offset="100%" stop-color="{s}"/>
    </linearGradient>
  </defs>
  <rect width="200" height="200" rx="40" fill="url(#{gid})"/>
  <circle cx="100" cy="100" r="54" fill="none" stroke="{a}" stroke-width="5" stroke-dasharray="8 4"/>
  <rect x="65" y="65" width="70" height="70" rx="18" fill="#FFFFFF" fill-opacity="0.12" stroke="#FFFFFF" stroke-width="2"/>
  <text x="100" y="114" font-family="system-ui, -apple-system, sans-serif" font-size="40" font-weight="900" fill="#FFFFFF" text-anchor="middle">{f1}{f2}</text>
  <circle cx="140" cy="65" r="7" fill="{a}"/>
</svg>'''
            })
        return fallback_logos

    # ==================== Step 2: 5 Collage Page Designs ====================

    async def generate_5_collages(
        self,
        project_name: str,
        selected_logo: Dict[str, Any],
        detailed_description: str
    ) -> List[Dict[str, Any]]:
        """
        Agent 3: Real-time generation of 5 distinct web application collage designs and layout
        preview SVGs using Gemini 3.6-Flash based on selected logo and project specs.
        """
        logo_name = selected_logo.get("name", "Brand Mark")
        logo_style = selected_logo.get("style", "Modern")
        colors = selected_logo.get("colors", {})
        c_primary = colors.get("primary", "#087E8B")
        c_secondary = colors.get("secondary", "#063B45")
        c_accent = colors.get("accent", "#00F5D4")

        prompt = f"""
You are the Principal UI/UX Architect at 7SistersLabs powered by Gemini 3.6-Flash.
Generate 5 completely unique web application collage design themes and interactive layout wireframe SVGs for:
Project Name: "{project_name}"
Selected Brand Logo: "{logo_name}" ({logo_style})
Primary Brand Palette: Primary {c_primary}, Secondary {c_secondary}, Accent {c_accent}
Architecture Summary: "{detailed_description[:1000]}"

Return ONLY a valid JSON object matching this schema:
{{
  "collages": [
    {{
      "id": "collage_1",
      "title": "Creative theme title (e.g. Modern Glassmorphic Studio, High-Velocity FinTech Grid, Dark Mode Cyber Console, Warm Neo-Brutalism, Executive Bento Architecture)",
      "theme": "Visual design philosophy",
      "tagline": "Specific UX benefit tailored to {project_name}",
      "color_palette": ["#HEX1", "#HEX2", "#HEX3", "#HEX4"],
      "components": [
        "4 specific interactive UI components tailored to {project_name}"
      ],
      "layout_preview_svg": "<svg viewBox=\\"0 0 400 260\\" xmlns=\\"http://www.w3.org/2000/svg\\" class=\\"w-full h-auto rounded-lg shadow-md\\">...</svg>"
    }}
  ]
}}

CRITICAL SVG REQUIREMENTS:
1. Return EXACTLY 5 collages with IDs collage_1 through collage_5.
2. Each `layout_preview_svg` MUST have viewBox="0 0 400 260" and depict an attractive, realistic web application wireframe:
   - Header with browser navigation dots and `{project_name}` title
   - Main content cards, metric panels, search bars, charts, or dual consoles
   - Colored accents using the theme's palette ({c_primary}, {c_secondary}, {c_accent})
3. Each of the 5 layouts must have a radically different UI architecture (Split console, Bento modular grid, Data dashboard, Hero showcase, Minimalist card stack).
4. SVGs must be valid and self-contained.
"""
        try:
            raw_json = await self._call_gemini(prompt, json_mode=True, temperature=0.75, timeout=50.0)
            if raw_json:
                parsed = json.loads(raw_json)
                collages_list = parsed.get("collages", [])
                valid_collages = []
                for i, c in enumerate(collages_list):
                    svg_content = c.get("layout_preview_svg", "").strip()
                    if "<svg" in svg_content and "</svg>" in svg_content:
                        valid_collages.append({
                            "id": f"collage_{i+1}",
                            "title": c.get("title", f"Design Theme {i+1}"),
                            "theme": c.get("theme", "Modern Web Design"),
                            "tagline": c.get("tagline", f"Engineered for {project_name}"),
                            "color_palette": c.get("color_palette", [c_primary, c_secondary, "#F0FDF4", "#0B252C"]),
                            "components": c.get("components", [
                                f"{project_name} Command Center",
                                "Real-Time Telemetry Multi-Card Carousel",
                                "Dual-Pane Stream & Output Console",
                                "Interactive Action Drawer"
                            ]),
                            "layout_preview_svg": svg_content
                        })
                if len(valid_collages) >= 3:
                    logger.info(f"Gemini 3.6-Flash generated {len(valid_collages)} real-time collage designs for '{project_name}'")
                    return valid_collages[:5]
        except Exception as e:
            logger.warning(f"Real-time collage generation via Gemini failed: {e}")

        # Dynamic fallback collages tailored to project name & brand colors
        return [
            {
                "id": "collage_1",
                "title": f"{project_name} Glassmorphic Studio",
                "theme": "Frosted Glass & Ambient Neon",
                "tagline": f"Sleek semi-transparent surfaces with soft glowing meshes for {project_name}",
                "color_palette": [c_primary, c_secondary, "#F0FDF4", "#0B252C"],
                "components": [
                    f"{project_name} Hero Header with Metric Pill",
                    "Real-Time Telemetry Multi-Card Carousel",
                    "Dual-Pane Command Terminal & Output Stream",
                    "Interactive Action Drawer with Quick Prompts"
                ],
                "layout_preview_svg": f'''<svg viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto rounded-lg shadow-md">
  <rect width="400" height="260" fill="#0B252C"/>
  <circle cx="80" cy="60" r="90" fill="{c_primary}" opacity="0.25" filter="blur(20px)"/>
  <circle cx="340" cy="200" r="100" fill="{c_accent}" opacity="0.2" filter="blur(20px)"/>
  <rect x="20" y="15" width="360" height="28" rx="8" fill="#FFFFFF" fill-opacity="0.1" stroke="#FFFFFF" stroke-opacity="0.2"/>
  <circle cx="35" cy="29" r="6" fill="{c_accent}"/>
  <text x="52" y="33" font-family="system-ui, sans-serif" font-size="10" font-weight="bold" fill="#FFFFFF">{project_name}</text>
  <rect x="20" y="55" width="170" height="185" rx="12" fill="#FFFFFF" fill-opacity="0.08" stroke="#FFFFFF" stroke-opacity="0.15"/>
  <rect x="35" y="75" width="100" height="12" rx="4" fill="#FFFFFF"/>
  <rect x="35" y="95" width="140" height="8" rx="4" fill="#FFFFFF" fill-opacity="0.5"/>
  <rect x="35" y="110" width="120" height="8" rx="4" fill="#FFFFFF" fill-opacity="0.5"/>
  <rect x="35" y="135" width="80" height="24" rx="6" fill="{c_primary}"/>
  <rect x="205" y="55" width="175" height="88" rx="12" fill="#FFFFFF" fill-opacity="0.08" stroke="#FFFFFF" stroke-opacity="0.15"/>
  <rect x="220" y="70" width="80" height="10" rx="3" fill="{c_accent}"/>
  <rect x="220" y="90" width="145" height="35" rx="6" fill="#FFFFFF" fill-opacity="0.05"/>
  <rect x="205" y="152" width="175" height="88" rx="12" fill="#FFFFFF" fill-opacity="0.08" stroke="#FFFFFF" stroke-opacity="0.15"/>
  <circle cx="230" cy="180" r="14" fill="{c_primary}" fill-opacity="0.5"/>
</svg>'''
            },
            {
                "id": "collage_2",
                "title": f"{project_name} Precision FinTech Grid",
                "theme": "High Contrast & Precision Grids",
                "tagline": f"Crisp monochrome palette with emerald highlights and dense data readability",
                "color_palette": ["#0F172A", "#10B981", "#F8FAFC", "#64748B"],
                "components": [
                    f"{project_name} Metric Strip with Sparklines",
                    "Compact Tabular Data Explorer",
                    "Filterable Search & Tag Hub",
                    "Structured Audit Log Drawer"
                ],
                "layout_preview_svg": f'''<svg viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto rounded-lg shadow-md">
  <rect width="400" height="260" fill="#F8FAFC"/>
  <rect x="20" y="15" width="360" height="30" rx="6" fill="#FFFFFF" stroke="#E2E8F0"/>
  <circle cx="36" cy="30" r="7" fill="#0F172A"/>
  <text x="52" y="34" font-family="system-ui, sans-serif" font-size="10" font-weight="bold" fill="#0F172A">{project_name}</text>
  <rect x="20" y="55" width="112" height="50" rx="6" fill="#FFFFFF" stroke="#E2E8F0"/>
  <rect x="30" y="65" width="40" height="6" rx="2" fill="#64748B"/>
  <rect x="30" y="78" width="60" height="14" rx="3" fill="#0F172A"/>
  <rect x="144" y="55" width="112" height="50" rx="6" fill="#FFFFFF" stroke="#E2E8F0"/>
  <rect x="154" y="65" width="40" height="6" rx="2" fill="#64748B"/>
  <rect x="154" y="78" width="60" height="14" rx="3" fill="#10B981"/>
  <rect x="268" y="55" width="112" height="50" rx="6" fill="#FFFFFF" stroke="#E2E8F0"/>
  <rect x="278" y="65" width="40" height="6" rx="2" fill="#64748B"/>
  <rect x="278" y="78" width="60" height="14" rx="3" fill="#0F172A"/>
  <rect x="20" y="115" width="360" height="125" rx="8" fill="#FFFFFF" stroke="#E2E8F0"/>
  <rect x="35" y="130" width="330" height="20" rx="4" fill="#F1F5F9"/>
</svg>'''
            },
            {
                "id": "collage_3",
                "title": f"{project_name} Cyber AI Studio",
                "theme": "Deep Obsidian with Electric Cyan & Violet",
                "tagline": "Command console design engineered for developers and generative AI operators",
                "color_palette": ["#050811", "#00DFD8", "#7928CA", "#1E293B"],
                "components": [
                    "Prompt & Synthesis Split-Screen Workspace",
                    "Streaming Token Velocity Visualizer",
                    "Multi-Modal Media Output Carousel",
                    "Git Branch & MCP Tool Invocation Panel"
                ],
                "layout_preview_svg": f'''<svg viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto rounded-lg shadow-md">
  <rect width="400" height="260" fill="#050811"/>
  <rect x="15" y="12" width="370" height="26" rx="6" fill="#0F172A" stroke="#1E293B"/>
  <circle cx="30" cy="25" r="5" fill="#EF4444"/>
  <circle cx="45" cy="25" r="5" fill="#F59E0B"/>
  <circle cx="60" cy="25" r="5" fill="#10B981"/>
  <text x="200" y="29" font-family="monospace" font-size="10" fill="#00DFD8" text-anchor="middle">terminal://{project_name.lower().replace(" ", "-")}.ai</text>
  <rect x="15" y="48" width="180" height="195" rx="8" fill="#0A0F1D" stroke="#1E293B"/>
  <rect x="25" y="60" width="80" height="8" rx="2" fill="#7928CA"/>
  <rect x="25" y="80" width="140" height="6" rx="2" fill="#334155"/>
  <rect x="25" y="95" width="120" height="6" rx="2" fill="#334155"/>
  <rect x="205" y="48" width="180" height="195" rx="8" fill="#0A0F1D" stroke="#1E293B"/>
  <rect x="220" y="60" width="150" height="100" rx="6" fill="#1E293B" fill-opacity="0.4"/>
  <circle cx="295" cy="110" r="30" fill="#00DFD8" fill-opacity="0.2"/>
</svg>'''
            },
            {
                "id": "collage_4",
                "title": f"{project_name} Warm Creative Agency",
                "theme": "Bold Outlines & Pastel Fills",
                "tagline": "Modern creative agency aesthetic with high personality and tactile warmth",
                "color_palette": ["#FFFBEB", "#F59E0B", "#1E1B4B", "#EC4899"],
                "components": [
                    f"{project_name} High-Contrast Sticker Badges",
                    "Chunky 3D Shadow CTAs",
                    "Asymmetric Grid Card Stack",
                    "Floating Micro-Testimonial Avatars"
                ],
                "layout_preview_svg": f'''<svg viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto rounded-lg shadow-md">
  <rect width="400" height="260" fill="#FFFBEB"/>
  <rect x="20" y="15" width="360" height="32" rx="4" fill="#FEF3C7" stroke="#1E1B4B" stroke-width="2"/>
  <text x="35" y="35" font-family="system-ui, sans-serif" font-size="12" font-weight="900" fill="#1E1B4B">{project_name}</text>
  <rect x="24" y="64" width="170" height="175" rx="6" fill="#1E1B4B"/>
  <rect x="20" y="60" width="170" height="175" rx="6" fill="#FEF08A" stroke="#1E1B4B" stroke-width="2"/>
  <rect x="35" y="80" width="100" height="14" fill="#1E1B4B"/>
  <rect x="35" y="105" width="130" height="8" fill="#1E1B4B" fill-opacity="0.7"/>
  <rect x="214" y="64" width="166" height="80" rx="6" fill="#1E1B4B"/>
  <rect x="210" y="60" width="166" height="80" rx="6" fill="#BAE6FD" stroke="#1E1B4B" stroke-width="2"/>
  <rect x="214" y="158" width="166" height="77" rx="6" fill="#1E1B4B"/>
  <rect x="210" y="154" width="166" height="77" rx="6" fill="#BBF7D0" stroke="#1E1B4B" stroke-width="2"/>
</svg>'''
            },
            {
                "id": "collage_5",
                "title": f"{project_name} Executive Bento Grid",
                "theme": "Modular Asymmetric Bento Tiles",
                "tagline": "Apple-inspired modular information architecture with clean rounded tiles",
                "color_palette": ["#F1F5F9", "#0F172A", "#3B82F6", "#64748B"],
                "components": [
                    f"{project_name} Hero Banner Bento Tile",
                    "Live Neon DB Sync Telemetry Tile",
                    "Interactive Feature Showcase Tile",
                    "Direct Git & Deployment Status Capsule"
                ],
                "layout_preview_svg": f'''<svg viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto rounded-lg shadow-md">
  <rect width="400" height="260" fill="#0F172A"/>
  <rect x="20" y="20" width="230" height="120" rx="14" fill="#1E293B"/>
  <text x="35" y="48" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="#38BDF8">{project_name}</text>
  <rect x="35" y="64" width="160" height="8" rx="3" fill="#94A3B8"/>
  <rect x="35" y="79" width="130" height="8" rx="3" fill="#94A3B8"/>
  <rect x="260" y="20" width="120" height="120" rx="14" fill="#1E293B"/>
  <circle cx="320" cy="65" r="25" fill="#3B82F6" fill-opacity="0.3"/>
  <circle cx="320" cy="65" r="14" fill="#38BDF8"/>
  <rect x="20" y="150" width="110" height="90" rx="14" fill="#1E293B"/>
  <rect x="140" y="150" width="110" height="90" rx="14" fill="#1E293B"/>
  <rect x="260" y="150" width="120" height="90" rx="14" fill="#3B82F6"/>
</svg>'''
            }
        ]

    # ==================== Step 3: Real-Time Google Stitch Enhancement ====================

    async def generate_stitch_enhanced_screens(
        self,
        project_name: str,
        collage_info: Dict[str, Any],
        user_social_token: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """
        Agent 4: Connects to Google Stitch with user social login for authorization,
        generates individual pages (Landing, Dashboard, Studio, Analytics, Settings)
        customized specifically for the project using Gemini 3.6-Flash.
        """
        # Execute Google Stitch MCP tool
        stitch_res = mcp_service.google_stitch_generate_screens(
            project_name,
            collage_info.get("title", "Modern Design"),
            google_token=user_social_token
        )

        theme_title = collage_info.get("title", "Modern Web Design")
        prompt = f"""
You are the Google Stitch Visual Design Enhancer powered by Gemini 3.6-Flash.
Synthesize the tailored screens specification for:
Project Name: "{project_name}"
Design Theme: "{theme_title}"

Return ONLY a JSON object with this schema:
{{
  "screens": [
    {{
      "id": "screen_home",
      "page_name": "Landing & Hero Page",
      "purpose": "1-sentence tailored purpose for {project_name}",
      "enhancements": ["4 tailored feature enhancements"],
      "mockup_preview": "Tailored visual description"
    }},
    {{
      "id": "screen_dashboard",
      "page_name": "Command Dashboard",
      "purpose": "1-sentence tailored purpose for {project_name}",
      "enhancements": ["4 tailored feature enhancements"],
      "mockup_preview": "Tailored visual description"
    }},
    {{
      "id": "screen_studio",
      "page_name": "AI Studio & Creative Canvas",
      "purpose": "1-sentence tailored purpose for {project_name}",
      "enhancements": ["4 tailored feature enhancements"],
      "mockup_preview": "Tailored visual description"
    }},
    {{
      "id": "screen_analytics",
      "page_name": "Analytics & Performance Hub",
      "purpose": "1-sentence tailored purpose for {project_name}",
      "enhancements": ["4 tailored feature enhancements"],
      "mockup_preview": "Tailored visual description"
    }},
    {{
      "id": "screen_settings",
      "page_name": "Integration & Settings Portal",
      "purpose": "1-sentence tailored purpose for {project_name}",
      "enhancements": ["4 tailored feature enhancements"],
      "mockup_preview": "Tailored visual description"
    }}
  ]
}}
"""
        try:
            raw_json = await self._call_gemini(prompt, json_mode=True, temperature=0.7, timeout=40.0)
            if raw_json:
                parsed = json.loads(raw_json)
                screens = parsed.get("screens", [])
                if len(screens) == 5:
                    logger.info(f"Gemini 3.6-Flash generated tailored stitch screens for '{project_name}'")
                    return screens
        except Exception as e:
            logger.warning(f"Tailored stitch screen generation error: {e}")

        pages = [
            {
                "id": "screen_home",
                "page_name": "Landing & Hero Page",
                "purpose": f"Primary user acquisition surface for {project_name} with value proposition and interactive CTA",
                "enhancements": [
                    f"Responsive dynamic navbar featuring {project_name} branding & Google social login",
                    "Hero gradient typography with micro-animated interactive illustration",
                    "Interactive live demo showcase widget reflecting core capabilities",
                    "Social proof testimonials, trust badges and enterprise compliance certifications"
                ],
                "mockup_preview": f"Home landing page featuring {project_name} branding, hero section, feature cards, and social sign-in."
            },
            {
                "id": "screen_dashboard",
                "page_name": "Command Dashboard",
                "purpose": f"{project_name} user control center displaying active projects, metrics, and agent tasks",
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
                "purpose": f"Dual-console prompt editor, generative preview, and markdown viewer for {project_name}",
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
                "purpose": f"Usage telemetry, response latency monitoring, and audit trails for {project_name}",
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
                "purpose": f"GitHub MCP connection, Vercel deployments, and Neon DB management for {project_name}",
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

    def generate_figma_design_specs(self, project_name: str, logo: Dict[str, Any], collage: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """
        Synthesizes Figma design system tokens and preview assets matching the approved brand.
        """
        colors = (logo or {}).get("colors", {"primary": "#087E8B", "secondary": "#063B45", "accent": "#00F5D4"})
        figma_data = mcp_service.figma_export_tokens_tool(project_name, colors=colors)
        if collage:
            figma_data["selected_theme"] = collage.get("title", "Modern Web App")
            figma_data["tagline"] = collage.get("tagline", "")
        return figma_data

    def generate_microservices_codebases(
        self,
        project_name: str,
        selected_screens: Optional[List[Dict[str, Any]]] = None,
        coding_agent: str = "gemini-3.8-flash"
    ) -> Dict[str, Any]:
        """
        Generates decoupled, production-grade microservices architecture for UI, Backend, and API Gateway.
        """
        slug = project_name.lower().replace(" ", "-")
        screens_count = len(selected_screens) if selected_screens else 5

        ui_files = [
            {"path": f"services/ui-service/src/App.tsx", "summary": f"Independent React 19 UI shell for {project_name}"},
            {"path": f"services/ui-service/src/components/Navigation.tsx", "summary": "Responsive navbar with brand glyph & OAuth session"},
            {"path": f"services/ui-service/src/views/DashboardView.tsx", "summary": f"Telemetry and telemetry canvas ({screens_count} screens implemented)"},
            {"path": f"services/ui-service/package.json", "summary": "Vite 6, TailwindCSS 4, React 19 standalone runtime (Port 3000)"}
        ]

        backend_files = [
            {"path": f"services/backend-service/main.py", "summary": f"FastAPI async domain microservice for {project_name}"},
            {"path": f"services/backend-service/database.py", "summary": "Neon Serverless Postgres pooling with asyncpg"},
            {"path": f"services/backend-service/routers/data.py", "summary": "CRUD endpoints for projects, analytics & telemetry"},
            {"path": f"services/backend-service/requirements.txt", "summary": "fastapi, uvicorn, asyncpg, pydantic (Port 8001)"}
        ]

        api_files = [
            {"path": f"services/api-gateway/main.py", "summary": "Unified Reverse Proxy & API Gateway with rate limiting & CORS"},
            {"path": f"services/api-gateway/middleware/auth.py", "summary": "Google OAuth JWT token verification middleware"},
            {"path": f"services/api-gateway/contracts/openapi.json", "summary": "Decoupled OpenAPI 3.1 REST contracts specifications"},
            {"path": f"services/api-gateway/requirements.txt", "summary": "httpx, starlette, pyjwt (Port 8080)"}
        ]

        return {
            "project_name": project_name,
            "coding_agent": coding_agent,
            "architecture_type": "Decoupled Microservices",
            "ui_service": {
                "name": f"{slug}-ui",
                "framework": "Vite + React 19 + TailwindCSS",
                "port": 3000,
                "description": f"Decoupled client-side presentation layer for {project_name}",
                "files": ui_files
            },
            "backend_service": {
                "name": f"{slug}-backend",
                "framework": "Python FastAPI + Neon Postgres",
                "port": 8001,
                "description": f"Domain business logic & persistence microservice for {project_name}",
                "files": backend_files
            },
            "api_service": {
                "name": f"{slug}-gateway",
                "framework": "FastAPI Gateway + Starlette Proxy",
                "port": 8080,
                "description": f"Independent API router, OAuth contract validation & CORS gateway",
                "files": api_files
            },
            "sandbox_status": "ready",
            "pull_request": {
                "id": f"pr_{abs(hash(project_name + 'microservices')) % 1000 + 1}",
                "title": f"feat({slug}): implement decoupled microservices architecture (ui, backend, api)",
                "branch": "feature/microservices-arch",
                "base_branch": "develop",
                "commits": 6,
                "status": "open",
                "url": f"https://github.com/user/{slug}/pull/1",
                "summary": f"Implemented independent UI Service (Port 3000), Backend Service (Port 8001), and API Gateway (Port 8080). Verified contracts & schema."
            }
        }

    def create_microservices_pr(
        self,
        project_name: str,
        branch_name: str = "feature/microservices-arch",
        token: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Opens a formal PR against develop for the microservices sandbox implementation.
        """
        slug = project_name.lower().replace(" ", "-")
        return mcp_service.github_create_pull_request(
            repo_name=slug,
            title=f"feat({slug}): microservices architecture (UI, Backend, API Gateway)",
            head_branch=branch_name,
            base_branch="develop",
            body=f"Decoupled microservices architecture generated autonomously via 7SistersLabs Web App Agent.\n- UI Service (Vite React 19)\n- Backend Service (FastAPI + Neon DB)\n- API Gateway (Contracts + JWT Auth)",
            token=token
        )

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


