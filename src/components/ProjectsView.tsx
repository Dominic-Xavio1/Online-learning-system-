import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckSquare,
  ExternalLink,
  Square,
  Wrench,
  X,
} from 'lucide-react';
import { HARDWARE_PROJECTS } from '../data/projects';
import { HardwareProject, ProjectProgressRecord, ProjectStatus } from '../types';
import { CodeHighlighter } from './CodeHighlighter';
import { InteractiveCircuit } from './InteractiveCircuit';

interface ProjectsViewProps {
  projectProgress: Record<string, ProjectProgressRecord>;
  focusedProjectId: string | null;
  onClearFocus: () => void;
  onUpdateProject: (
    projectId: string,
    patch: Partial<Pick<ProjectProgressRecord, 'status' | 'checkedBom' | 'notes'>>,
    xpReward?: number
  ) => void;
}

type FilterOption = 'all' | 'Beginner' | 'Intermediate' | 'Advanced' | ProjectStatus;

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  projectProgress,
  focusedProjectId,
  onClearFocus,
  onUpdateProject,
}) => {
  const [filter, setFilter] = useState<FilterOption>('all');
  const [activeProject, setActiveProject] = useState<HardwareProject | null>(null);
  const [draftNotes, setDraftNotes] = useState('');

  useEffect(() => {
    if (focusedProjectId) {
      const found = HARDWARE_PROJECTS.find((p) => p.id === focusedProjectId);
      if (found) {
        setActiveProject(found);
        setDraftNotes(projectProgress[found.id]?.notes || '');
      }
      onClearFocus();
    }
  }, [focusedProjectId, onClearFocus, projectProgress]);

  const filtered = useMemo(() => {
    if (filter === 'all') return HARDWARE_PROJECTS;
    if (filter === 'Beginner' || filter === 'Intermediate' || filter === 'Advanced') {
      return HARDWARE_PROJECTS.filter((p) => p.difficulty === filter);
    }
    return HARDWARE_PROJECTS.filter((p) => (projectProgress[p.id]?.status || 'planned') === filter);
  }, [filter, projectProgress]);

  const openModal = (proj: HardwareProject) => {
    setActiveProject(proj);
    setDraftNotes(projectProgress[proj.id]?.notes || '');
  };

  const toggleBomItem = (proj: HardwareProject, item: string) => {
    const current = projectProgress[proj.id]?.checkedBom || [];
    const next = current.includes(item)
      ? current.filter((x) => x !== item)
      : [...current, item];
    onUpdateProject(proj.id, { checkedBom: next });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
            Hardware Projects
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Hands-on ESP32 builds curated from Random Nerd Tutorials with BOM checklists and wiring guides.
          </p>
        </div>
        <a
          href="https://randomnerdtutorials.com/projects-esp32/"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
        >
          <span>Browse Full RNT Archive</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Filter Segmented Controls */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(
          [
            ['all', 'All Builds'],
            ['Beginner', 'Beginner'],
            ['Intermediate', 'Intermediate'],
            ['Advanced', 'Advanced'],
            ['in_progress', 'In Progress'],
            ['completed', 'Completed'],
          ] as [FilterOption, string][]
        ).map(([val, label]) => (
          <button
            key={val}
            type="button"
            onClick={() => setFilter(val)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              filter === val
                ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900'
                : 'bg-white dark:bg-[#161B22] border border-gray-200 dark:border-[#28303C] text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Projects Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#161B22] border border-gray-200 dark:border-[#28303C] p-10 text-center space-y-2">
          <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
            No projects match this filter yet
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Open any build and update its status to track it here.
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((proj) => {
            const prog = projectProgress[proj.id];
            const status = prog?.status || 'planned';
            const checkedCount = prog?.checkedBom?.length || 0;

            return (
              <button
                key={proj.id}
                type="button"
                onClick={() => openModal(proj)}
                className="text-left group rounded-2xl bg-white dark:bg-[#161B22] border border-gray-200 dark:border-[#28303C] overflow-hidden hover:border-sky-400 dark:hover:border-sky-500/60 transition-colors flex flex-col"
              >
                {proj.imageUrl ? (
                  <div className="aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-[#0D1117]">
                    <img
                      src={proj.imageUrl}
                      alt={proj.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  </div>
                ) : (
                  <div className="aspect-[4/3] bg-gradient-to-br from-slate-100 via-sky-50 to-slate-200 dark:from-[#161B22] dark:via-[#0F2438] dark:to-[#1C222B] p-6 flex flex-col justify-between">
                    <Wrench className="w-7 h-7 text-sky-600 dark:text-sky-400" />
                    <div className="text-xs font-mono text-gray-600 dark:text-gray-300">
                      {proj.bom[0]}
                    </div>
                  </div>
                )}

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-1.5">
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {proj.difficulty} · {proj.buildTime} · +{proj.xpReward} XP
                    </div>
                    <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                      {proj.title}
                    </h3>
                    <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2 leading-relaxed">
                      {proj.summary}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-gray-100 dark:border-[#262C36] flex items-center justify-between text-xs">
                    <span className="font-mono tabular-nums text-gray-500 dark:text-gray-400">
                      BOM {checkedCount}/{proj.bom.length}
                    </span>
                    <span
                      className={`font-medium ${
                        status === 'completed'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : status === 'in_progress'
                            ? 'text-sky-600 dark:text-sky-400'
                            : 'text-gray-500 dark:text-gray-400'
                      }`}
                    >
                      {status === 'completed'
                        ? 'Completed'
                        : status === 'in_progress'
                          ? 'In Progress'
                          : 'Planned'}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Project Workbench Modal / Sheet */}
      {activeProject && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6">
          <div
            className="absolute inset-0 bg-black/55 backdrop-blur-sm"
            onClick={() => setActiveProject(null)}
          />
          <div className="relative bg-white dark:bg-[#161B22] w-full sm:max-w-4xl max-h-[92vh] rounded-t-3xl sm:rounded-2xl border border-gray-200 dark:border-[#28303C] flex flex-col overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-gray-200 dark:border-[#28303C]">
              <div className="min-w-0">
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {activeProject.difficulty} · {activeProject.buildTime} · +{activeProject.xpReward} XP
                </div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 truncate">
                  {activeProject.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                className="p-2 rounded-lg text-gray-500 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-[#212A36]"
                aria-label="Close project"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="p-5 overflow-y-auto space-y-6">
              {/* Status Selector */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1 p-1 rounded-xl bg-gray-100 dark:bg-[#0D1117] border border-gray-200 dark:border-[#28303C]">
                  {(['planned', 'in_progress', 'completed'] as ProjectStatus[]).map((st) => {
                    const currentStatus = projectProgress[activeProject.id]?.status || 'planned';
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() =>
                          onUpdateProject(activeProject.id, { status: st }, activeProject.xpReward)
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                          currentStatus === st
                            ? 'bg-white dark:bg-[#212A36] text-gray-900 dark:text-white shadow-sm'
                            : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
                        }`}
                      >
                        {st === 'planned' ? 'Planned' : st === 'in_progress' ? 'In Progress' : 'Completed'}
                      </button>
                    );
                  })}
                </div>

                <a
                  href={activeProject.rntUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline"
                >
                  <span>Open Random Nerd Tutorial</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                {activeProject.summary}
              </p>

              {/* BOM Checklist */}
              <div className="grid md:grid-cols-2 gap-5">
                <div className="space-y-2.5">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Bill of Materials (Check as you gather)
                  </h3>
                  <div className="rounded-xl border border-gray-200 dark:border-[#28303C] divide-y divide-gray-100 dark:divide-[#262C36]">
                    {activeProject.bom.map((item) => {
                      const checked = (projectProgress[activeProject.id]?.checkedBom || []).includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => toggleBomItem(activeProject, item)}
                          className="w-full text-left px-3.5 py-2.5 flex items-center gap-2.5 text-xs text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#1C222B]"
                        >
                          {checked ? (
                            <CheckSquare className="w-4 h-4 text-emerald-500 shrink-0" />
                          ) : (
                            <Square className="w-4 h-4 text-gray-400 shrink-0" />
                          )}
                          <span className={checked ? 'line-through text-gray-400' : ''}>{item}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Key Learning Goals
                  </h3>
                  <ul className="space-y-2 text-xs text-gray-600 dark:text-gray-300 leading-relaxed list-disc pl-4">
                    {activeProject.learningGoals.map((g, idx) => (
                      <li key={idx}>{g}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <InteractiveCircuit scenario={activeProject.circuitScenario} />

              <CodeHighlighter
                code={activeProject.starterCode}
                language="cpp"
                caption="Starter sketch"
              />

              {/* Build Notes */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-900 dark:text-gray-100 block">
                  Bench Log &amp; Build Notes
                </label>
                <textarea
                  value={draftNotes}
                  onChange={(e) => setDraftNotes(e.target.value)}
                  rows={3}
                  placeholder="Record measured voltages, I2C scanner addresses, or wiring tweaks..."
                  className="w-full rounded-xl bg-gray-50 dark:bg-[#0D1117] border border-gray-200 dark:border-[#28303C] px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => onUpdateProject(activeProject.id, { notes: draftNotes })}
                    className="min-h-[40px] px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold transition-colors"
                  >
                    Save Build Notes
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
