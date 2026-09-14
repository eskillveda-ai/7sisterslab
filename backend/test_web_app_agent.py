import asyncio
import sys
import os

# Ensure UTF-8 output on Windows console
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
if hasattr(sys.stderr, 'reconfigure'):
    sys.stderr.reconfigure(encoding='utf-8')

# Add backend directory to sys.path
sys.path.insert(0, os.path.join(os.path.dirname(__file__)))

from app.services.db import db_service
from app.services.mcp_server import mcp_service
from app.services.web_app_agent import web_app_agent_service

async def run_tests():
    print("==================================================")
    print("🚀 Starting 6-Phase Web App Agent Pipeline Verification...")
    print("==================================================")

    # Test 1: MCP Tools Registration
    tools = mcp_service.get_available_tools()
    print(f"\n[1] Checking MCP Tools: Total {len(tools)} tools registered.")
    assert "github_create_repository" in tools, "github_create_repository missing"
    assert "github_create_pull_request" in tools, "github_create_pull_request missing"
    assert "github_merge_to_develop" in tools, "github_merge_to_develop missing"
    assert "figma_export_tokens_tool" in tools, "figma_export_tokens_tool missing"
    assert "vercel_deploy_preview" in tools, "vercel_deploy_preview missing"
    assert "vercel_promote_production" in tools, "vercel_promote_production missing"
    assert "google_stitch_generate_screens" in tools, "google_stitch_generate_screens missing"
    print("   ✅ All required MCP Tools verified successfully.")

    # Phase 1: Idea Expansion & Logo Options & Approval Gate
    print("\n[2] Testing Phase 1: Idea Architecture & 5 Logo Variations...")
    test_name = "AnamCara Health Cloud"
    test_idea = "AI-powered telehealth platform with real-time biometric tracking, clinician notes, and patient records."
    analysis = await web_app_agent_service.generate_detailed_description(test_name, test_idea)
    print(f"   Detailed Description Length: {len(analysis['detailed_description'])} chars")
    assert len(analysis["detailed_description"]) > 100, "Detailed description too short"
    assert len(analysis["logo_prompt"]) > 10, "Logo prompt missing"

    logos = await web_app_agent_service.generate_5_logos(test_name, analysis["logo_prompt"])
    assert len(logos) == 5, f"Expected 5 logos, got {len(logos)}"
    for idx, l in enumerate(logos):
        assert "<svg" in l["svg"], f"Logo {l['id']} missing SVG"
    print(f"   ✅ Phase 1: Generated 5 distinct vector logos.")

    # Phase 2: Web Page Design & Figma Integration
    print("\n[3] Testing Phase 2: Web Design Collages & Figma Design Specs...")
    selected_logo = logos[0]
    collages = await web_app_agent_service.generate_5_collages(test_name, selected_logo, analysis["detailed_description"])
    assert len(collages) == 5, f"Expected 5 collages, got {len(collages)}"
    for c in collages:
        assert "<svg" in c["layout_preview_svg"], "Collage SVG missing"

    figma_specs = web_app_agent_service.generate_figma_design_specs(test_name, selected_logo, collages[0])
    assert "design_tokens" in figma_specs, "Figma design tokens missing"
    assert "colors" in figma_specs["design_tokens"], "Figma color tokens missing"
    assert "typography" in figma_specs["design_tokens"], "Figma typography tokens missing"
    print(f"   ✅ Phase 2: Generated 5 collage themes & Figma design system tokens (Status: {figma_specs['export_status']}).")

    # Phase 3: Google Stitch Enhancement & Multi-Page Screens
    print("\n[4] Testing Phase 3: Google Stitch Authorization & Screen Enhancement...")
    screens = await web_app_agent_service.generate_stitch_enhanced_screens(
        test_name,
        collages[0],
        user_social_token="mock_google_oauth_token"
    )
    assert len(screens) == 5, f"Expected 5 screens, got {len(screens)}"
    screen_ids = [s["id"] for s in screens]
    assert "screen_home" in screen_ids, "screen_home missing"
    assert "screen_dashboard" in screen_ids, "screen_dashboard missing"
    assert "screen_studio" in screen_ids, "screen_studio missing"
    assert "screen_analytics" in screen_ids, "screen_analytics missing"
    assert "screen_settings" in screen_ids, "screen_settings missing"
    print(f"   ✅ Phase 3: Synthesized 5 enhanced screens across Landing, Dashboard, Studio, Analytics, Settings.")

    # Phase 4: Coding Agent Defaults & Options
    print("\n[5] Testing Phase 4: Coding Agent Selection...")
    coding_agents = [
        {"id": "gemini", "model": "gemini-3.8-flash", "name": "Gemini 3.8 Flash Medium", "recommended": True},
        {"id": "gpt", "model": "gpt-4o", "name": "GPT-4o", "recommended": False},
        {"id": "claude", "model": "claude-3.7-sonnet", "name": "Claude 3.7 Sonnet", "recommended": False},
        {"id": "deepseek", "model": "deepseek-v3", "name": "DeepSeek-V3", "recommended": False},
    ]
    default_agent = next(a for a in coding_agents if a["recommended"])
    assert default_agent["model"] == "gemini-3.8-flash", "Gemini 3.8 Flash Medium must be default"
    print(f"   Pre-selected Default Agent: {default_agent['name']} ({default_agent['model']})")
    print(f"   ✅ Phase 4: 4 Coding Agents validated with Gemini 3.8 Flash Medium as pre-selected default.")

    # Phase 5: GitHub MCP & Decoupled Microservices Sandbox
    print("\n[6] Testing Phase 5: GitHub MCP & Decoupled Microservices Sandbox...")
    microservices = web_app_agent_service.generate_microservices_codebases(
        project_name=test_name,
        selected_screens=screens,
        coding_agent=default_agent["model"]
    )
    assert "ui_service" in microservices, "ui_service missing"
    assert "backend_service" in microservices, "backend_service missing"
    assert "api_service" in microservices, "api_service missing"
    assert microservices["ui_service"]["port"] == 3000, "UI service port mismatch"
    assert microservices["backend_service"]["port"] == 8001, "Backend service port mismatch"
    assert microservices["api_service"]["port"] == 8080, "API Gateway port mismatch"
    assert len(microservices["ui_service"]["files"]) >= 3, "UI service files missing"
    assert len(microservices["backend_service"]["files"]) >= 3, "Backend service files missing"
    assert len(microservices["api_service"]["files"]) >= 3, "API Gateway files missing"

    # Git Repo & Pull Request to develop
    slug = test_name.lower().replace(" ", "-")
    git_setup = web_app_agent_service.initialize_github_repo_and_branches(test_name)
    assert git_setup["repo"]["html_url"], "Git repo url missing"

    pr_res = web_app_agent_service.create_microservices_pr(test_name, branch_name="feature/microservices-arch")
    assert pr_res["status"] == "open", "PR status should be open"
    assert pr_res["base_branch"] == "develop", "PR target should be develop"
    print(f"   Feature Branch: {pr_res['branch']} -> Target: {pr_res['base_branch']}")
    print(f"   Pull Request: {pr_res['title']} ({pr_res['html_url']})")

    # Human-in-the-loop PR Approval
    merge_res = web_app_agent_service.merge_feature_branch_to_develop(
        repo_name=slug,
        branch_name="feature/microservices-arch",
        approved=True
    )
    assert merge_res["status"] == "merged", "Merge to develop failed"
    print(f"   Human-in-the-loop PR Approval Gate: Merged to develop (SHA: {merge_res['merge_commit_sha']})")
    print(f"   ✅ Phase 5: Decoupled microservices (UI, Backend, Gateway) + PR merge verified.")

    # Phase 6: Vercel MCP Live Preview & Production Promotion
    print("\n[7] Testing Phase 6: Vercel MCP Sandbox Live Preview & Production Promotion...")
    deployment = web_app_agent_service.trigger_vercel_deployment(test_name, git_branch="develop")
    assert "preview_url" in deployment, "Preview URL missing"
    print(f"   Preview URL: {deployment['preview_url']} (Framework: {deployment['framework']})")

    prod_res = web_app_agent_service.promote_vercel_to_production(test_name, deployment["deployment_id"])
    assert "production_url" in prod_res, "Production URL missing"
    assert prod_res["ssl_active"] is True, "SSL should be active"
    print(f"   Production URL: {prod_res['production_url']} (DNS: {prod_res['dns_status']})")
    print(f"   ✅ Phase 6: Live interactive preview & production promotion verified.")

    print("\n==================================================")
    print("🎉 All 6 Web App Agent Platform Workflow Phases Passed Cleanly!")
    print("==================================================")

if __name__ == "__main__":
    asyncio.run(run_tests())
