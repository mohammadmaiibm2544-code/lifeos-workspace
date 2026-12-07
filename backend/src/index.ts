import express from 'express';
import cors from 'cors';
import { config } from './config/env.js';
import { authMiddleware } from './middleware/auth.js';
import { errorHandler } from './middleware/errorHandler.js';
import { financeRoutes } from './modules/finance/finance.routes.js';
import { studyRoutes } from './modules/study/study.routes.js';
import { projectsRoutes } from './modules/projects/projects.routes.js';
import { productivityRoutes } from './modules/productivity/productivity.routes.js';
import { orchestratorRoutes } from './modules/orchestrator/orchestrator.routes.js';
import { intelligenceRoutes } from './modules/intelligence/intelligence.routes.js';
import { initializeScheduledJobs } from './jobs/dailyInsight.job.js';

const app = express();

// Middleware
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Root Route - Friendly Info & Link to Frontend
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>AI LifeOS Backend API</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f8fafc; color: #0f172a; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; }
        .card { background: white; border: 1px solid #e2e8f0; border-radius: 24px; padding: 40px; max-width: 520px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); text-align: center; }
        .badge { display: inline-block; background: #ecfdf5; color: #047857; font-weight: 700; font-size: 12px; padding: 4px 12px; border-radius: 9999px; border: 1px solid #a7f3d0; margin-bottom: 16px; }
        h1 { font-size: 24px; font-weight: 800; margin: 0 0 8px; }
        p { color: #64748b; font-size: 14px; line-height: 1.6; margin: 0 0 24px; }
        .btn { display: inline-flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #2563eb, #4f46e5); color: white; text-decoration: none; font-weight: 700; font-size: 14px; padding: 14px 28px; border-radius: 14px; box-shadow: 0 4px 12px rgba(37,99,235,0.25); transition: opacity 0.2s; }
        .btn:hover { opacity: 0.9; }
        .endpoints { margin-top: 24px; padding-top: 20px; border-top: 1px solid #f1f5f9; text-align: left; font-size: 12px; color: #64748b; }
        code { background: #f1f5f9; padding: 2px 6px; border-radius: 6px; font-family: monospace; color: #0f172a; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="badge">● Backend Server Online (Port 5000)</div>
        <h1>AI LifeOS API Server</h1>
        <p>You are viewing the backend REST API server. To open the full interactive user interface and dashboard, go to the frontend web app on <strong>Port 3000</strong>.</p>
        <a href="http://localhost:3000" class="btn">👉 Open Frontend UI (http://localhost:3000)</a>
        <div class="endpoints">
          <strong>Health Endpoint:</strong> <code>GET /api/health</code><br>
          <strong>API Base:</strong> <code>http://localhost:5000/api/*</code>
        </div>
      </div>
    </body>
    </html>
  `);
});

// Health Check
app.get('/api/health', (req, res) => {
  const isRealValue = (val: string | undefined, placeholders: string[]) =>
    Boolean(val && val.trim() !== '' && !placeholders.some((p) => val.includes(p)));

  res.json({
    status: 'healthy',
    platform: 'LifeOS Personal Workspace',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    integrations: {
      gemini: isRealValue(config.ai.geminiApiKey, ['demo_gemini_key', 'your_gemini_api_key']),
      groq: isRealValue(config.ai.groqApiKey, ['your_groq_api_key']),
      supabase:
        isRealValue(config.supabase.url, ['mock.supabase.co', 'your-project']) &&
        isRealValue(config.supabase.anonKey, ['mock-anon-key', 'your-supabase']),
      github: isRealValue(config.github.token, ['your_github']),
      googleCalendar:
        isRealValue(config.google.clientId, ['your_google']) &&
        isRealValue(config.google.clientSecret, ['your_google']),
    },
  });
});

// Protect all /api routes with Supabase Auth Middleware (with Demo Fallback)
app.use('/api', authMiddleware);

// API Routes
app.use('/api/finance', financeRoutes);
app.use('/api/study', studyRoutes);
app.use('/api/projects', projectsRoutes);
app.use('/api/productivity', productivityRoutes);
app.use('/api/orchestrator', orchestratorRoutes);
app.use('/api/intelligence', intelligenceRoutes);

// Error Handling
app.use(errorHandler);

// Start Background Scheduled Jobs
initializeScheduledJobs();

// Start Server
app.listen(config.port, () => {
  console.log(`=======================================================`);
  console.log(`🚀 AI LifeOS Backend Server listening on port ${config.port}`);
  console.log(`📡 URL: http://localhost:${config.port}`);
  console.log(`🤖 AI Engine: Gemini / Multi-Agent Orchestrator Ready`);
  console.log(`=======================================================`);
});

export default app;
