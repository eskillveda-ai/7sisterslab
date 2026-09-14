import type { WebAppProject, WebAppLogo, WebAppCollage, WebAppScreen, AgentLogEntry } from '../types';

const API_BASE = 'http://localhost:8000/api/web-app-agent';

class WebAppAgentService {
  private localProjects: Record<string, WebAppProject> = {};
  private localLogs: Record<string, AgentLogEntry[]> = {};

  constructor() {
    // Load cached projects from localStorage if available
    try {
      const saved = localStorage.getItem('7s_web_app_projects');
      if (saved) {
        this.localProjects = JSON.parse(saved);
      }
    } catch (e) {
      // ignore
    }
  }

  private persistLocal() {
    try {
      localStorage.setItem('7s_web_app_projects', JSON.stringify(this.localProjects));
    } catch (e) {
      // ignore
    }
  }

  public async fetchProjects(userId: string = 'guest'): Promise<WebAppProject[]> {
    try {
      const res = await fetch(`${API_BASE}/projects?user_id=${encodeURIComponent(userId)}`);
      if (res.ok) {
        const data = await res.json();
        const list: WebAppProject[] = data.projects || [];
        // cache locally
        list.forEach(p => { this.localProjects[p.id] = p; });
        this.persistLocal();
        return list;
      }
    } catch (err) {
      console.warn('Backend /projects offline, loading from local memory:', err);
    }
    return Object.values(this.localProjects);
  }

  public async getProject(projectId: string): Promise<WebAppProject | null> {
    try {
      const res = await fetch(`${API_BASE}/projects/${encodeURIComponent(projectId)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.project) {
          this.localProjects[projectId] = data.project;
          this.persistLocal();
          return data.project;
        }
      }
    } catch (err) {
      console.warn(`Backend /projects/${projectId} offline:`, err);
    }
    return this.localProjects[projectId] || null;
  }

  public async createProject(name: string, summaryIdea: string, userId: string = 'guest'): Promise<WebAppProject> {
    try {
      const res = await fetch(`${API_BASE}/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, name, summary_idea: summaryIdea })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.project) {
          this.localProjects[data.project.id] = data.project;
          this.persistLocal();
          return data.project;
        }
      }
    } catch (err) {
      console.warn('Backend create project offline, using client fallback:', err);
    }

    // Client fallback
    const mockId = `prj_${Date.now()}`;
    const newProj: WebAppProject = {
      id: mockId,
      user_id: userId,
      name,
      summary_idea: summaryIdea,
      detailed_description: `# 🚀 ${name} - Architectural Specification\n\n## 🎯 Executive Overview\n${summaryIdea}\n\n## ⚡ Core Features\n- Intuitive Dashboard\n- Gemini 3.6-Flash AI Engine\n- Neon DB Integration\n- Vercel CI/CD Preview`,
      logo_prompt: `Clean vector logo for ${name}, representing ${summaryIdea}`,
      current_step: 1,
      status: 'ideation',
      logos: [
        {
          id: 'logo_opt_1',
          name: 'Modern Minimalist Vector',
          style: 'Minimalist Geometric',
          concept: 'Clean line-art glyph with centered typographic balance',
          colors: { primary: '#087E8B', secondary: '#063B45', accent: '#00F5D4' },
          svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" class="w-full h-full"><rect width="200" height="200" rx="40" fill="#063B45"/><circle cx="100" cy="100" r="50" fill="none" stroke="#00F5D4" stroke-width="6"/><polygon points="100,65 135,125 65,125" fill="none" stroke="#FFFFFF" stroke-width="8"/></svg>`
        },
        {
          id: 'logo_opt_2',
          name: 'Abstract Tech Gradient',
          style: 'Fluid Tech Gradient',
          concept: 'Vibrant interconnected nodes with glowing accents',
          colors: { primary: '#7928CA', secondary: '#FF0080', accent: '#00DFD8' },
          svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" class="w-full h-full"><rect width="200" height="200" rx="40" fill="#0F172A"/><circle cx="100" cy="100" r="45" fill="#FF0080"/><circle cx="120" cy="100" r="30" fill="#00DFD8" opacity="0.8"/></svg>`
        },
        {
          id: 'logo_opt_3',
          name: 'Futuristic Hex Emblem',
          style: 'Cyber Shield & Hexagon',
          concept: 'Hexagonal security & infrastructure shield',
          colors: { primary: '#1E293B', secondary: '#3B82F6', accent: '#60A5FA' },
          svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" class="w-full h-full"><rect width="200" height="200" rx="40" fill="#0B132B"/><polygon points="100,35 155,67 155,133 100,165 45,133 45,67" fill="none" stroke="#3B82F6" stroke-width="8"/><text x="100" y="115" font-size="40" font-weight="bold" fill="#60A5FA" text-anchor="middle">S</text></svg>`
        },
        {
          id: 'logo_opt_4',
          name: 'Dynamic Organic Monogram',
          style: 'Interlocking Kinetic Mark',
          concept: 'Warm fluid ribbon monogram indicating growth',
          colors: { primary: '#059669', secondary: '#10B981', accent: '#F59E0B' },
          svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" class="w-full h-full"><rect width="200" height="200" rx="40" fill="#ECFDF5"/><circle cx="100" cy="100" r="45" fill="#10B981"/><text x="100" y="112" font-size="36" font-weight="bold" fill="#FFFFFF" text-anchor="middle">7S</text></svg>`
        },
        {
          id: 'logo_opt_5',
          name: 'Sleek Neo-SaaS Isometric',
          style: 'Isometric Cube & Portal',
          concept: 'High-velocity 3D isometric platform symbol',
          colors: { primary: '#0284C7', secondary: '#0369A1', accent: '#38BDF8' },
          svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" class="w-full h-full"><rect width="200" height="200" rx="40" fill="#0F172A"/><polygon points="100,45 150,75 100,105 50,75" fill="#38BDF8"/><polygon points="50,75 100,105 100,160 50,130" fill="#0284C7"/><polygon points="100,105 150,75 150,130 100,160" fill="#0369A1"/></svg>`
        }
      ],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    this.localProjects[mockId] = newProj;
    this.persistLocal();
    return newProj;
  }

  public async selectLogo(projectId: string, logo: WebAppLogo): Promise<WebAppProject> {
    try {
      const res = await fetch(`${API_BASE}/select-logo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: projectId,
          logo_id: logo.id,
          logo_data: logo
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.project) {
          this.localProjects[projectId] = data.project;
          this.persistLocal();
          return data.project;
        }
      }
    } catch (err) {
      console.warn('Backend select-logo offline, applying locally:', err);
    }

    const proj = this.localProjects[projectId];
    if (proj) {
      proj.selected_logo = logo;
      proj.current_step = 2;
      proj.status = 'design_collages';
      this.persistLocal();
    }
    return proj;
  }

  public async selectCollage(projectId: string, collage: WebAppCollage): Promise<WebAppProject> {
    try {
      const res = await fetch(`${API_BASE}/select-collage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: projectId,
          collage_id: collage.id,
          collage_data: collage
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.project) {
          this.localProjects[projectId] = data.project;
          this.persistLocal();
          return data.project;
        }
      }
    } catch (err) {
      console.warn('Backend select-collage offline, applying locally:', err);
    }

    const proj = this.localProjects[projectId];
    if (proj) {
      proj.selected_collage = collage;
      proj.current_step = 3;
      proj.status = 'stitch_enhancement';
      this.persistLocal();
    }
    return proj;
  }

  public async runStitchEnhance(projectId: string, userEmail?: string, userSocialToken?: string): Promise<{ project: WebAppProject; screens: WebAppScreen[] }> {
    try {
      const res = await fetch(`${API_BASE}/stitch-enhance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: projectId,
          user_email: userEmail,
          user_social_token: userSocialToken
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.project) {
          this.localProjects[projectId] = data.project;
          this.persistLocal();
          return { project: data.project, screens: data.stitch_screens || [] };
        }
      }
    } catch (err) {
      console.warn('Backend stitch-enhance offline, using fallback:', err);
    }

    const proj = this.localProjects[projectId];
    const screens: WebAppScreen[] = [
      { id: 'screen_home', page_name: 'Landing & Hero Page', purpose: 'User acquisition surface with responsive CTA', enhancements: ['Glassmorphic navigation bar', 'Dynamic gradient typography', 'Interactive live showcase'], mockup_preview: 'Clean responsive home page' },
      { id: 'screen_dashboard', page_name: 'Command Dashboard', purpose: 'Project telemetry and agent runner hub', enhancements: ['Neon DB synced KPI tiles', 'Live agent execution runner', 'Activity audit feed'], mockup_preview: 'Real-time telemetry dashboard' },
      { id: 'screen_studio', page_name: 'AI Studio Canvas', purpose: 'Dual-console workspace and generative canvas', enhancements: ['Left & Right console layout', 'Gemini 3.6-Flash inspector', 'Markdown symbols viewer'], mockup_preview: 'Generative dual-console workspace' },
      { id: 'screen_analytics', page_name: 'Analytics Hub', purpose: 'Telemetry and request latency charts', enhancements: ['Response velocity graph', 'Error rate zero monitor', 'Audit trail export'], mockup_preview: 'Performance analytics charts' },
      { id: 'screen_settings', page_name: 'Integration Portal', purpose: 'GitHub MCP & Vercel deployment portal', enhancements: ['GitHub branch approval interface', 'Vercel preview deployment toggles', 'Neon DB connection tester'], mockup_preview: 'Settings and deployment portal' }
    ];
    if (proj) {
      proj.stitch_screens = screens;
      proj.stitch_status = 'enhanced';
      this.persistLocal();
    }
    return { project: proj, screens };
  }

  public async selectFinalScreens(projectId: string, screens: WebAppScreen[]): Promise<WebAppProject> {
    try {
      const res = await fetch(`${API_BASE}/select-stitch-screens`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project_id: projectId, screens })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.project) {
          this.localProjects[projectId] = data.project;
          this.persistLocal();
          return data.project;
        }
      }
    } catch (err) {
      console.warn('Backend select-stitch-screens offline:', err);
    }

    const proj = this.localProjects[projectId];
    if (proj) {
      proj.selected_final_screens = screens;
      proj.current_step = 4;
      proj.status = 'github_integration';
      this.persistLocal();
    }
    return proj;
  }

  public async connectGitHubAndCreateRepo(projectId: string, repoName?: string, githubToken?: string): Promise<WebAppProject> {
    try {
      const res = await fetch(`${API_BASE}/github/create-repo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: projectId,
          repo_name: repoName,
          github_token: githubToken
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.project) {
          this.localProjects[projectId] = data.project;
          this.persistLocal();
          return data.project;
        }
      }
    } catch (err) {
      console.warn('Backend github/create-repo offline, mocking:', err);
    }

    const proj = this.localProjects[projectId];
    if (proj) {
      const clean = (repoName || proj.name).toLowerCase().replace(/\s+/g, '-');
      proj.github_repo = {
        tool: 'github_create_repository',
        status: 'success',
        mode: githubToken ? 'live' : 'sandbox',
        repo_name: clean,
        full_name: `user/${clean}`,
        html_url: `https://github.com/user/${clean}`,
        clone_url: `https://github.com/user/${clean}.git`,
        default_branch: 'main',
        created_at: new Date().toISOString()
      };
      proj.github_branches = [
        { name: 'feature/stitch-design-screens', description: 'Enhanced UI components & Google Stitch wireframes', status: 'pending_review', commits_count: 4, changes_summary: '+5 screens, 18 components' },
        { name: 'feature/neon-db-models', description: 'Neon PostgreSQL schema tables & asyncpg migration', status: 'pending_review', commits_count: 3, changes_summary: '+Schema migration, projects table' },
        { name: 'feature/agent-api-service', description: 'FastAPI /web-app-agent multi-agent pipeline with Gemini 3.6-Flash', status: 'pending_review', commits_count: 5, changes_summary: '+8 REST endpoints, MCP integration' },
        { name: 'feature/vercel-config', description: 'Vercel edge rewrites, SPA routing configuration and preview CI/CD', status: 'pending_review', commits_count: 2, changes_summary: '+vercel.json, build hooks' }
      ];
      this.persistLocal();
    }
    return proj;
  }

  public async mergeBranchToDevelop(projectId: string, branchName: string, approved: boolean = true, githubToken?: string): Promise<WebAppProject> {
    try {
      const res = await fetch(`${API_BASE}/github/merge-branch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: projectId,
          branch_name: branchName,
          approved_by_user: approved,
          github_token: githubToken
        })
      });
      if (res.ok) {
        await res.json();
        const proj = await this.getProject(projectId);
        return proj || this.localProjects[projectId];
      }
    } catch (err) {
      console.warn('Backend merge-branch offline:', err);
    }

    const proj = this.localProjects[projectId];
    if (proj && proj.github_branches) {
      proj.github_branches = proj.github_branches.map(b =>
        b.name === branchName ? { ...b, status: approved ? 'merged_to_develop' : 'rejected' } : b
      );
      this.persistLocal();
    }
    return proj;
  }

  public async deployVercelPreview(projectId: string, branch: string = 'develop', vercelToken?: string): Promise<WebAppProject> {
    try {
      const res = await fetch(`${API_BASE}/vercel/deploy`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: projectId,
          branch,
          vercel_token: vercelToken
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.project) {
          this.localProjects[projectId] = data.project;
          this.persistLocal();
          return data.project;
        }
      }
    } catch (err) {
      console.warn('Backend vercel/deploy offline:', err);
    }

    const proj = this.localProjects[projectId];
    if (proj) {
      const slug = proj.name.toLowerCase().replace(/\s+/g, '-');
      proj.vercel_project = {
        tool: 'vercel_deploy_preview',
        status: 'ready',
        mode: vercelToken ? 'live' : 'sandbox',
        project_name: slug,
        deployment_id: `dpl_${Date.now()}`,
        preview_url: `https://${slug}-preview.vercel.app`,
        branch,
        framework: 'Vite + React + Neon DB',
        target: 'preview',
        deployed_at: new Date().toISOString()
      };
      proj.current_step = 5;
      proj.status = 'vercel_preview_ready';
      this.persistLocal();
    }
    return proj;
  }

  public async promoteToProduction(projectId: string, previewDeploymentId?: string, vercelToken?: string): Promise<WebAppProject> {
    try {
      const res = await fetch(`${API_BASE}/vercel/promote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: projectId,
          preview_deployment_id: previewDeploymentId,
          vercel_token: vercelToken
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.project) {
          this.localProjects[projectId] = data.project;
          this.persistLocal();
          return data.project;
        }
      }
    } catch (err) {
      console.warn('Backend vercel/promote offline:', err);
    }

    const proj = this.localProjects[projectId];
    if (proj && proj.vercel_project) {
      const slug = proj.name.toLowerCase().replace(/\s+/g, '-');
      proj.vercel_project.production_url = `https://${slug}.vercel.app`;
      proj.vercel_project.status = 'promoted';
      proj.status = 'live_in_production';
      this.persistLocal();
    }
    return proj;
  }

  public async fetchMcpAuthStatus(tokens?: { githubToken?: string; vercelToken?: string; googleToken?: string }): Promise<any> {
    try {
      const params = new URLSearchParams();
      if (tokens?.githubToken) params.append('github_token', tokens.githubToken);
      if (tokens?.vercelToken) params.append('vercel_token', tokens.vercelToken);
      if (tokens?.googleToken) params.append('google_token', tokens.googleToken);

      const res = await fetch(`http://localhost:8000/api/mcp/auth-status?${params.toString()}`);
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn('Backend MCP auth status offline:', err);
    }
    return {
      status: 'offline',
      google: { connected: false, mode: 'session_auth' },
      github: { connected: false, mode: 'sandbox' },
      vercel: { connected: false, mode: 'sandbox' },
      database: { configured: false, provider: 'Neon Postgres' }
    };
  }

  public async connectGitHubToken(token: string): Promise<any> {
    try {
      const res = await fetch('http://localhost:8000/api/mcp/connect-github', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ github_token: token })
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn('Connect GitHub error:', err);
    }
    return { connected: false, mode: 'sandbox', error: 'Network error' };
  }

  public async connectVercelToken(token: string): Promise<any> {
    try {
      const res = await fetch('http://localhost:8000/api/mcp/connect-vercel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vercel_token: token })
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn('Connect Vercel error:', err);
    }
    return { connected: false, mode: 'sandbox', error: 'Network error' };
  }

  public async fetchAgentLogs(projectId: string): Promise<AgentLogEntry[]> {
    try {
      const res = await fetch(`${API_BASE}/logs/${encodeURIComponent(projectId)}`);
      if (res.ok) {
        const data = await res.json();
        return data.logs || [];
      }
    } catch (err) {
      // ignore
    }
    return this.localLogs[projectId] || [];
  }

  public async deleteProject(projectId: string): Promise<boolean> {
    try {
      await fetch(`${API_BASE}/projects/${encodeURIComponent(projectId)}`, { method: 'DELETE' });
    } catch (err) {
      // ignore
    }
    delete this.localProjects[projectId];
    this.persistLocal();
    return true;
  }
}

export const webAppAgentService = new WebAppAgentService();
