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
    print("🚀 Starting Web App Agent Backend Verification...")
    print("==================================================")

    # Test 1: MCP Tools Registration
    tools = mcp_service.get_available_tools()
    print(f"\n[1] Checking MCP Tools: Total {len(tools)} tools registered.")
    assert "github_create_repository" in tools, "github_create_repository missing"
    assert "github_merge_to_develop" in tools, "github_merge_to_develop missing"
    assert "vercel_deploy_preview" in tools, "vercel_deploy_preview missing"
    assert "vercel_promote_production" in tools, "vercel_promote_production missing"
    assert "google_stitch_generate_screens" in tools, "google_stitch_generate_screens missing"
    print("   ✅ MCP Tools verified successfully.")

    # Test 2: Agent 1 (Idea Expansion with Gemini 3.6-Flash)
    print("\n[2] Testing Agent 1: Idea Expansion & Technical Description...")
    test_name = "Assam SilkTech"
    test_idea = "A direct-to-consumer digital marketplace for authentic Assam Muga silk with provenance verification and weavers portal."
    analysis = await web_app_agent_service.generate_detailed_description(test_name, test_idea)
    print(f"   Detailed Description Length: {len(analysis['detailed_description'])} chars")
    print(f"   Logo Prompt: {analysis['logo_prompt']}")
    assert len(analysis["detailed_description"]) > 100, "Detailed description was too short"
    assert len(analysis["logo_prompt"]) > 10, "Logo prompt missing"
    print("   ✅ Agent 1 Idea Architecture completed.")

    # Test 3: Agent 2 (5 Real-Time Vector Logos via Gemini 3.6-Flash)
    print("\n[3] Testing Agent 2: 5 Logo Variations Generator...")
    logos = await web_app_agent_service.generate_5_logos(test_name, analysis["logo_prompt"])
    print(f"   Logos Generated: {len(logos)}")
    assert len(logos) == 5, f"Expected 5 logos, got {len(logos)}"
    for idx, l in enumerate(logos):
        print(f"     Logo {idx+1}: {l['name']} ({l['style']})")
        assert "<svg" in l["svg"], f"Logo {l['id']} does not contain SVG"
    print("   ✅ Agent 2 generated 5 valid vector logos.")

    # Test 4: Neon DB Project Persistence
    print("\n[4] Testing Neon DB / Database Project Creation & Logging...")
    proj_id = "test_prj_silktech_001"
    saved_proj = await db_service.create_web_app_project(
        project_id=proj_id,
        user_id="test_user_01",
        name=test_name,
        summary_idea=test_idea,
        detailed_description=analysis["detailed_description"],
        logo_prompt=analysis["logo_prompt"],
        logos=logos
    )
    assert saved_proj["id"] == proj_id, "Project ID mismatch"
    assert len(saved_proj["logos"]) == 5, "Logos count mismatch in DB"
    print(f"   Saved project in DB with status: {saved_proj['status']}, current_step: {saved_proj['current_step']}")

    # Test 5: Agent 3 (5 Real-Time Collage Layouts via Gemini 3.6-Flash)
    print("\n[5] Testing Agent 3: Web App Collage Page Generator...")
    collages = await web_app_agent_service.generate_5_collages(test_name, logos[0], analysis["detailed_description"])
    assert len(collages) == 5, f"Expected 5 collages, got {len(collages)}"
    for c in collages:
        print(f"     Collage: {c['title']} - {c['theme']}")
        assert "<svg" in c["layout_preview_svg"], "Collage SVG missing"
    print("   ✅ Agent 3 generated 5 diverse web collage themes.")

    # Test 6: Agent 4 (Google Stitch Enhancement)
    print("\n[6] Testing Agent 4: Google Stitch Authorization & Screen Enhancement...")
    screens = await web_app_agent_service.generate_stitch_enhanced_screens(test_name, collages[0], user_social_token="test_google_token")
    assert len(screens) == 5, f"Expected 5 screens, got {len(screens)}"
    for s in screens:
        print(f"     Screen: {s['page_name']} - {s['purpose'][:50]}...")
    print("   ✅ Agent 4 generated 5 enhanced web screens.")

    # Test 7: Agent 5 (GitHub MCP & Human-in-the-Loop Branching)
    print("\n[7] Testing Agent 5: GitHub MCP Repository & Feature Branches...")
    git_setup = web_app_agent_service.initialize_github_repo_and_branches(test_name)
    assert git_setup["repo"]["html_url"], "Git repo url missing"
    assert len(git_setup["branches"]) == 4, "Expected 4 feature branches"
    print(f"   Git Repo: {git_setup['repo']['html_url']}")
    for b in git_setup["branches"]:
        print(f"     Branch: {b['name']} ({b['status']})")

    # Test Human-in-the-loop branch merge
    merge_res = web_app_agent_service.merge_feature_branch_to_develop(
        repo_name="assam-silktech",
        branch_name="feature/stitch-design-screens",
        approved=True
    )
    assert merge_res["status"] == "merged", "Merge failed"
    print(f"   Human-in-the-loop merged feature/stitch-design-screens to develop: SHA {merge_res['merge_commit_sha']}")

    # Test 8: Agent 6 (Vercel MCP Deployment & Promotion)
    print("\n[8] Testing Agent 6: Vercel MCP Preview Deployment & Production Promotion...")
    deployment = web_app_agent_service.trigger_vercel_deployment(test_name, git_branch="develop")
    assert "preview_url" in deployment, "Vercel preview url missing"
    print(f"   Vercel Preview URL: {deployment['preview_url']}")

    prod_res = web_app_agent_service.promote_vercel_to_production(test_name, deployment["deployment_id"])
    assert "production_url" in prod_res, "Production url missing"
    print(f"   Vercel Production URL: {prod_res['production_url']}")
    print("   ✅ Agent 6 Vercel deployment pipeline verified.")

    # Clean up test project
    await db_service.delete_web_app_project(proj_id)
    print(f"\n[9] Cleaned up test project {proj_id}.")

    print("\n==================================================")
    print("🎉 All Web App Agent Platform Tests Passed Cleanly!")
    print("==================================================")

if __name__ == "__main__":
    asyncio.run(run_tests())
