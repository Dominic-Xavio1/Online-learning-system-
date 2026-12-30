import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Cpu,
  Flame,
  GraduationCap,
  Home,
  LogIn,
  LogOut,
  Moon,
  Sun,
  Wrench,
} from 'lucide-react';
import { ALL_LESSONS } from './data/curriculum';
import { useLearningStore } from './hooks/useLearningStore';
import { NavView } from './types';
import { DashboardView } from './components/DashboardView';
import { CourseStudioView } from './components/CourseStudioView';
import { ProjectsView } from './components/ProjectsView';
import { CircuitLabView } from './components/CircuitLabView';
import { NotebookView } from './components/NotebookView';

const NAV_ITEMS: { id: NavView; label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: Home },
  { id: 'course', label: 'Course Studio', shortLabel: 'Course', icon: GraduationCap },
  { id: 'projects', label: 'Projects', shortLabel: 'Projects', icon: Wrench },
  { id: 'circuits', label: 'Circuit Lab', shortLabel: 'Circuits', icon: Cpu },
  { id: 'notebook', label: 'My Notebook', shortLabel: 'Notes', icon: BookOpen },
];

export default function App() {
  const store = useLearningStore();
  const [view, setView] = useState<NavView>('dashboard');
  const [selectedLessonId, setSelectedLessonId] = useState<string>(ALL_LESSONS[0].id);
  const [focusedProjectId, setFocusedProjectId] = useState<string | null>(null);

  const completedCount = useMemo(
    () => ALL_LESSONS.filter((l) => store.lessonProgress[l.id]?.completed).length,
    [store.lessonProgress]
  );

  const handleOpenLesson = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    setView('course');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenProject = (projectId: string) => {
    setFocusedProjectId(projectId);
    setView('projects');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNav = (next: NavView) => {
    setView(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeLabel = NAV_ITEMS.find((n) => n.id === view)?.label || 'Dashboard';

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F4F5F7] dark:bg-[#0D1117] text-[#111827] dark:text-[#E6EDF3]">
      {/* macOS-Style Frosted Sidebar (Desktop / Tablet Landscape) */}
      <aside className="hidden md:flex md:flex-col md:w-[244px] md:shrink-0 md:sticky md:top-0 md:h-screen bg-white/85 dark:bg-[#11161D]/90 backdrop-blur-xl border-r border-gray-200 dark:border-[#242B36] p-3.5 justify-between no-print">
        <div className="space-y-6">
          {/* Brand */}
          <div className="px-2 pt-1.5">
            <button
              type="button"
              onClick={() => handleNav('dashboard')}
              className="text-lg font-bold tracking-tight text-gray-900 dark:text-white whitespace-nowrap shrink-0 font-display"
            >
              CircuitBench
            </button>
          </div>

          {/* Primary Navigation */}
          <nav className="space-y-1" aria-label="Primary">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-sky-500/12 text-sky-700 dark:bg-sky-400/15 dark:text-sky-300'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-[#1C222B] hover:text-gray-900 dark:hover:text-gray-100'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Compact Progress Summary */}
          <div className="mx-1 rounded-xl bg-gray-50 dark:bg-[#161B22] border border-gray-200/80 dark:border-[#262C36] p-3 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-gray-700 dark:text-gray-200">
                <Flame className="w-3.5 h-3.5 text-amber-500" />
                <span className="tabular-nums">{store.profile.streakCount} day streak</span>
              </span>
              <span className="font-mono tabular-nums text-sky-600 dark:text-sky-400 font-medium">
                {store.profile.xp} XP
              </span>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-gray-500 dark:text-gray-400">
                <span>Curriculum</span>
                <span className="font-mono tabular-nums">
                  {completedCount}/{ALL_LESSONS.length}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-gray-200 dark:bg-[#262C36] overflow-hidden">
                <div
                  className="h-full bg-sky-500 rounded-full transition-all duration-300"
                  style={{ width: `${Math.round((completedCount / ALL_LESSONS.length) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Controls: Theme + Auth */}
        <div className="space-y-2 pt-3 border-t border-gray-200/80 dark:border-[#242B36]">
          <button
            type="button"
            onClick={store.toggleTheme}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#1C222B] transition-colors"
          >
            <span>{store.isDark ? 'Light Mode' : 'Dark Mode'}</span>
            {store.isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-gray-500" />}
          </button>

          {store.user ? (
            <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#161B22]">
              <div className="min-w-0">
                <div className="text-xs font-medium text-gray-900 dark:text-gray-100 truncate">
                  {store.user.displayName || 'Synced Learner'}
                </div>
                <div className="text-[11px] text-emerald-600 dark:text-emerald-400">
                  Cloud Sync On
                </div>
              </div>
              <button
                type="button"
                onClick={store.logout}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                aria-label="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={store.signInWithGoogle}
              className="w-full min-h-[38px] inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-xs font-semibold hover:opacity-90 transition-opacity"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sync with Google</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky Top Bar (Desktop breadcrumb + iPhone compact top bar) */}
        <header className="sticky top-0 z-30 h-[52px] md:h-14 px-4 md:px-7 bg-white/85 dark:bg-[#0D1117]/85 backdrop-blur-xl border-b border-gray-200 dark:border-[#242B36] flex items-center justify-between gap-4 no-print">
          {/* Mobile Brand / Desktop Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <span className="md:hidden text-base font-bold tracking-tight text-gray-900 dark:text-white font-display whitespace-nowrap shrink-0">
              CircuitBench
            </span>
            <span className="hidden md:inline text-sm font-semibold text-gray-900 dark:text-gray-100 whitespace-nowrap shrink-0">
              {activeLabel}
            </span>
          </div>

          {/* Right Quick Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={store.toggleTheme}
              className="md:hidden min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#1C222B] transition-colors"
              aria-label="Toggle dark mode"
            >
              {store.isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            {!store.user && (
              <button
                type="button"
                onClick={store.signInWithGoogle}
                className="md:hidden min-h-[36px] px-3 py-1.5 rounded-lg bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-xs font-semibold whitespace-nowrap shrink-0"
              >
                Sign In
              </button>
            )}

            <button
              type="button"
              onClick={() => handleNav(view === 'course' ? 'circuits' : 'course')}
              className="hidden md:inline-flex items-center px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              {view === 'course' ? 'Open Circuit Lab' : 'Go to Lessons'}
            </button>
          </div>
        </header>

        {store.authError && (
          <div className="mx-4 md:mx-7 mt-4 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 px-4 py-2.5 text-xs text-red-700 dark:text-red-300">
            {store.authError}
          </div>
        )}

        {/* Active View Canvas */}
        <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 md:px-7 py-5 md:py-7 pb-24 md:pb-10">
          {view === 'dashboard' && (
            <DashboardView
              profile={store.profile}
              lessonProgress={store.lessonProgress}
              projectProgress={store.projectProgress}
              onOpenLesson={handleOpenLesson}
              onOpenProject={handleOpenProject}
              onNavigate={handleNav}
            />
          )}

          {view === 'course' && (
            <CourseStudioView
              selectedLessonId={selectedLessonId}
              onSelectLesson={setSelectedLessonId}
              lessonProgress={store.lessonProgress}
              onUpdateProgress={store.upsertLessonProgress}
            />
          )}

          {view === 'projects' && (
            <ProjectsView
              projectProgress={store.projectProgress}
              focusedProjectId={focusedProjectId}
              onClearFocus={() => setFocusedProjectId(null)}
              onUpdateProject={store.upsertProjectProgress}
            />
          )}

          {view === 'circuits' && <CircuitLabView />}

          {view === 'notebook' && (
            <NotebookView
              notes={store.notes}
              lessonProgress={store.lessonProgress}
              onCreateNote={store.createNote}
              onUpdateNote={store.updateNote}
              onDeleteNote={store.deleteNote}
              onToggleLessonNotebook={(lessonId, moduleId, copied) =>
                store.upsertLessonProgress(lessonId, moduleId, { notebookCopied: copied })
              }
            />
          )}
        </main>
      </div>

      {/* iPhone-Style Fixed Bottom Tab Bar (Mobile Only, <= 15% Viewport Cap) */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-[60px] pb-safe bg-white/90 dark:bg-[#11161D]/92 backdrop-blur-xl border-t border-gray-200 dark:border-[#242B36] grid grid-cols-5 items-center no-print"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                active
                  ? 'text-sky-600 dark:text-sky-400'
                  : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium tracking-tight leading-none">
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
