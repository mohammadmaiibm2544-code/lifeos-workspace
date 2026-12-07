'use client';

import React, { useState, useEffect } from 'react';
import {
  FolderGit2,
  CheckCircle2,
  Circle,
  Plus,
  TrendingUp,
  Star,
  Layers,
  ListChecks,
} from 'lucide-react';
import {
  getProjects,
  createProject,
  getIssues,
  createIssue,
  toggleIssueState,
  getGithubRepos,
  syncGithubRepo,
  breakdownGoalWithAI,
  getProjectVelocity,
} from '@/lib/api';
import { Project, Issue, GithubRepo, ProjectVelocity } from '@/lib/types';

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [issues, setIssues] = useState<Issue[]>([]);
  const [repos, setRepos] = useState<GithubRepo[]>([]);
  const [velocity, setVelocity] = useState<ProjectVelocity | null>(null);

  const [showGoalModal, setShowGoalModal] = useState(false);
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [showNewProjModal, setShowNewProjModal] = useState(false);
  const [showNewIssueModal, setShowNewIssueModal] = useState(false);

  const [goalText, setGoalText] = useState('');
  const [deconstructing, setDeconstructing] = useState(false);

  const [repoInput, setRepoInput] = useState('');
  const [syncing, setSyncing] = useState(false);

  const [newProjName, setNewProjName] = useState('');
  const [newProjDesc, setNewProjDesc] = useState('');
  const [newProjDate, setNewProjDate] = useState('');

  const [issueTitle, setIssueTitle] = useState('');
  const [issueHours, setIssueHours] = useState('2');

  const fetchData = async () => {
    try {
      const [projs, rep] = await Promise.all([getProjects(), getGithubRepos()]);
      if (projs) setProjects(projs);
      if (rep) setRepos(rep);

      const targetId = selectedProjectId || projs?.[0]?.id || '';
      if (targetId) {
        setSelectedProjectId(targetId);
        const [iss, vel] = await Promise.all([
          getIssues(targetId),
          getProjectVelocity(targetId),
        ]);
        if (iss) setIssues(iss);
        if (vel) setVelocity(vel);
      }
    } catch (err) {
      console.warn('Failed loading projects data');
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedProjectId]);

  const handleSelectProject = async (id: string) => {
    setSelectedProjectId(id);
    const [iss, vel] = await Promise.all([getIssues(id), getProjectVelocity(id)]);
    if (iss) setIssues(iss);
    if (vel) setVelocity(vel);
  };

  const handleToggleIssue = async (id: string) => {
    try {
      await toggleIssueState(id);
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSyncRepo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repoInput.trim()) return;
    setSyncing(true);
    try {
      await syncGithubRepo(repoInput.trim(), selectedProjectId);
      setRepoInput('');
      setShowSyncModal(false);
      await fetchData();
    } catch (err) {
      console.error(err);
    } finally {
      setSyncing(false);
    }
  };

  const handleGoalDeconstruction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalText.trim()) return;
    setDeconstructing(true);
    try {
      await breakdownGoalWithAI(goalText.trim(), selectedProjectId);
      await fetchData();
      setShowGoalModal(false);
    } catch (err) {
      console.error(err);
    } finally {
      setDeconstructing(false);
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjName.trim()) return;
    try {
      await createProject({
        name: newProjName,
        description: newProjDesc,
        target_date: newProjDate,
        status: 'active',
        progress: 0,
      });
      setNewProjName('');
      setNewProjDesc('');
      setShowNewProjModal(false);
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueTitle.trim()) return;
    try {
      await createIssue({
        project_id: selectedProjectId,
        title: issueTitle,
        estimated_hours: parseFloat(issueHours),
        state: 'open',
        labels: ['feature'],
      });
      setIssueTitle('');
      setShowNewIssueModal(false);
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const selectedProj = projects.find((p) => p.id === selectedProjectId) || projects[0];

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900">
            Projects & Milestones
          </h1>
          <p className="text-sm text-slate-500 mt-1.5">
            GitHub issue syncing, delivery velocity estimates, and goal breakdown.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setShowGoalModal(true)}
            className="flex items-center space-x-1.5 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 transition shadow-sm shadow-amber-600/20"
          >
            <ListChecks className="h-4 w-4" />
            <span>Break Down Goal</span>
          </button>
          <button
            onClick={() => setShowSyncModal(true)}
            className="flex items-center space-x-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
          >
            <FolderGit2 className="h-4 w-4 text-amber-600" />
            <span>Sync GitHub</span>
          </button>
          <button
            onClick={() => setShowNewProjModal(true)}
            className="flex items-center space-x-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
          >
            <Plus className="h-4 w-4 text-blue-600" />
            <span>New Project</span>
          </button>
        </div>
      </div>

      {/* Project Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {projects.map((proj) => (
          <button
            key={proj.id}
            onClick={() => handleSelectProject(proj.id)}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
              selectedProjectId === proj.id
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {proj.name}
          </button>
        ))}
      </div>

      {/* Velocity & Repos */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {velocity && (
          <div className="lg:col-span-2 studio-card p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
              <div className="flex items-center space-x-2.5">
                <TrendingUp className="h-4 w-4 text-amber-600" />
                <h3 className="text-base font-semibold text-slate-900">Velocity & Completion Estimate</h3>
              </div>
              <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-xs text-amber-800 font-mono border border-amber-200 tabular-nums font-semibold">
                {velocity.completionRate}% done
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <p className="text-xs text-slate-500 font-medium">Weekly Pace</p>
                <p className="text-xl font-bold text-slate-900 mt-1 tabular-nums">
                  {velocity.weeklyVelocity} issues/wk
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <p className="text-xs text-slate-500 font-medium">Open Issues</p>
                <p className="text-xl font-bold text-amber-600 mt-1 tabular-nums">
                  {velocity.openIssues} open
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <p className="text-xs text-slate-500 font-medium">Time Left</p>
                <p className="text-xl font-bold text-slate-900 mt-1 tabular-nums">
                  ~{velocity.estimatedWeeksToCompletion} wks
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <p className="text-xs text-slate-500 font-medium">Estimated Finish</p>
                <p className="text-xl font-bold text-emerald-600 mt-1 tabular-nums">
                  {velocity.predictedCompletionDate}
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-600 border-l-4 border-amber-500 pl-4 py-1 bg-amber-50/30 rounded-r-lg">
              Based on current pace, milestone completion is projected for{' '}
              <strong className="text-slate-900">{velocity.predictedCompletionDate}</strong>.
            </p>
          </div>
        )}

        <div className="studio-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center space-x-2">
              <FolderGit2 className="h-4 w-4 text-amber-600" />
              <h3 className="text-sm font-semibold text-slate-900">Linked Repositories</h3>
            </div>
            <button
              onClick={() => setShowSyncModal(true)}
              className="text-xs text-blue-600 font-medium hover:underline"
            >
              + Link
            </button>
          </div>

          <div className="space-y-2.5">
            {repos.map((r) => (
              <div
                key={r.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-sm space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-800">{r.repo_name}</span>
                  <span className="flex items-center gap-1 text-amber-600 font-mono text-xs font-medium">
                    <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" /> {r.stars_count}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Branch: {r.default_branch}</span>
                  <span>{r.open_issues_count} open</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Issues Board */}
      <div className="studio-card p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
          <div className="flex items-center space-x-2.5">
            <Layers className="h-4 w-4 text-blue-600" />
            <h3 className="text-base font-semibold text-slate-900">
              Issues & Deliverables ({selectedProj?.name || 'Project'})
            </h3>
          </div>
          <button
            onClick={() => setShowNewIssueModal(true)}
            className="flex items-center space-x-1 text-sm text-blue-600 font-medium hover:underline"
          >
            <Plus className="h-4 w-4" />
            <span>Add Issue</span>
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {issues.map((issue) => (
            <div
              key={issue.id}
              onClick={() => handleToggleIssue(issue.id)}
              className="flex items-center justify-between py-3.5 px-2.5 rounded-xl text-sm cursor-pointer hover:bg-slate-50 transition"
            >
              <div className="flex items-center space-x-3">
                <button className="text-slate-400 hover:text-emerald-600">
                  {issue.state === 'closed' ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Circle className="h-4 w-4 text-slate-400" />
                  )}
                </button>

                <div>
                  <p
                    className={`font-medium ${
                      issue.state === 'closed' ? 'line-through text-slate-400' : 'text-slate-800'
                    }`}
                  >
                    {issue.title}
                  </p>
                  <div className="flex items-center space-x-2 text-xs text-slate-500 mt-0.5">
                    {issue.github_issue_id && <span>{issue.github_issue_id}</span>}
                    <span>{issue.estimated_hours} hrs est.</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                {issue.labels?.map((label, lIdx) => (
                  <span
                    key={lIdx}
                    className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-mono text-slate-600"
                  >
                    {label}
                  </span>
                ))}
                <span
                  className={`rounded-md px-2.5 py-0.5 text-xs font-mono uppercase ${
                    issue.state === 'closed'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}
                >
                  {issue.state}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modals */}
      {showGoalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-xl studio-card p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-semibold text-slate-900">Break Down Project Goal</h3>
            <p className="text-sm text-slate-500">
              Describe a high-level goal to split it into actionable tasks and estimates.
            </p>
            <form onSubmit={handleGoalDeconstruction} className="space-y-4 text-sm">
              <textarea
                rows={3}
                required
                placeholder="e.g. Build Stripe subscription billing checkout with webhook handling..."
                value={goalText}
                onChange={(e) => setGoalText(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-3 text-slate-900 focus:outline-none focus:border-amber-600"
              />
              <div className="flex justify-end space-x-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setShowGoalModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={deconstructing || !goalText.trim()}
                  className="px-4 py-2 rounded-xl bg-amber-600 text-white font-medium hover:bg-amber-700 disabled:opacity-50"
                >
                  {deconstructing ? 'Splitting...' : 'Generate Tasks'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showSyncModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md studio-card p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-semibold text-slate-900">Sync GitHub Repository</h3>
            <form onSubmit={handleSyncRepo} className="space-y-4 text-sm">
              <div>
                <label className="text-slate-600 font-medium block mb-1">Repository (owner/repo)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. moin/meridian"
                  value={repoInput}
                  onChange={(e) => setRepoInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>
              <div className="flex justify-end space-x-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setShowSyncModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={syncing}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-50"
                >
                  {syncing ? 'Syncing...' : 'Sync Repo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showNewProjModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md studio-card p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-semibold text-slate-900">New Project</h3>
            <form onSubmit={handleCreateProject} className="space-y-4 text-sm">
              <div>
                <label className="text-slate-600 font-medium block mb-1">Project Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mobile App Redesign"
                  value={newProjName}
                  onChange={(e) => setNewProjName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-slate-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-slate-600 font-medium block mb-1">Target Date</label>
                <input
                  type="date"
                  value={newProjDate}
                  onChange={(e) => setNewProjDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-slate-900 focus:outline-none"
                />
              </div>
              <div className="flex justify-end space-x-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setShowNewProjModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showNewIssueModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md studio-card p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-semibold text-slate-900">Add Issue</h3>
            <form onSubmit={handleCreateIssue} className="space-y-4 text-sm">
              <div>
                <label className="text-slate-600 font-medium block mb-1">Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Implement webhook retry queue"
                  value={issueTitle}
                  onChange={(e) => setIssueTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-slate-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-slate-600 font-medium block mb-1">Estimated Hours</label>
                <input
                  type="number"
                  step="0.5"
                  value={issueHours}
                  onChange={(e) => setIssueHours(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-slate-900 focus:outline-none"
                />
              </div>
              <div className="flex justify-end space-x-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setShowNewIssueModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700"
                >
                  Add Issue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
