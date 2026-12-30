import React, { useMemo } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Cpu,
  Flame,
  Layers,
  Wifi,
  Wrench,
  Zap,
} from 'lucide-react';
import {
  ALL_LESSONS,
  CURRICULUM_MODULES,
  HERO_WORKBENCH_IMAGE,
} from '../data/curriculum';
import { HARDWARE_PROJECTS } from '../data/projects';
import { ACHIEVEMENT_BADGES } from '../data/pinoutAndBadges';
import {
  AchievementBadge,
  LessonProgressRecord,
  ProjectProgressRecord,
  UserProfile,
} from '../types';

interface DashboardViewProps {
  profile: UserProfile;
  lessonProgress: Record<string, LessonProgressRecord>;
  projectProgress: Record<string, ProjectProgressRecord>;
  onOpenLesson: (lessonId: string) => void;
  onOpenProject: (projectId: string) => void;
  onNavigate: (view: 'course' | 'projects' | 'circuits' | 'notebook') => void;
}

function BadgeIcon({ icon, className }: { icon: AchievementBadge['icon']; className?: string }) {
  switch (icon) {
    case 'zap':
      return <Zap className={className} />;
    case 'flame':
      return <Flame className={className} />;
    case 'cpu':
      return <Cpu className={className} />;
    case 'book':
      return <BookOpen className={className} />;
    case 'wrench':
      return <Wrench className={className} />;
    case 'wifi':
      return <Wifi className={className} />;
    case 'layers':
      return <Layers className={className} />;
    default:
      return <Award className={className} />;
  }
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  lessonProgress,
  projectProgress,
  onOpenLesson,
  onOpenProject,
  onNavigate,
}) => {
  const completedLessonsCount = useMemo(
    () => ALL_LESSONS.filter((l) => lessonProgress[l.id]?.completed).length,
    [lessonProgress]
  );

  const notebookCopiedCount = useMemo(
    () => ALL_LESSONS.filter((l) => lessonProgress[l.id]?.notebookCopied).length,
    [lessonProgress]
  );

  const completedModulesCount = useMemo(
    () =>
      CURRICULUM_MODULES.filter((m) =>
        m.lessons.every((l) => lessonProgress[l.id]?.completed)
      ).length,
    [lessonProgress]
  );

  const completedProjectsCount = useMemo(
    () =>
      HARDWARE_PROJECTS.filter((p) => projectProgress[p.id]?.status === 'completed')
        .length,
    [projectProgress]
  );

  const nextLesson = useMemo(
    () => ALL_LESSONS.find((l) => !lessonProgress[l.id]?.completed) || ALL_LESSONS[0],
    [lessonProgress]
  );

  const upcomingProjects = useMemo(() => {
    const active = HARDWARE_PROJECTS.filter(
      (p) => projectProgress[p.id]?.status !== 'completed'
    );
    return active.slice(0, 3);
  }, [projectProgress]);

  const unlockedBadges = useMemo(() => {
    const mod1Done = CURRICULUM_MODULES[0].lessons.every((l) => lessonProgress[l.id]?.completed);
    const mod4Done = CURRICULUM_MODULES[3].lessons.every((l) => lessonProgress[l.id]?.completed);
    return new Set<string>([
      ...(completedLessonsCount >= 1 ? ['badge-first-spark'] : []),
      ...(notebookCopiedCount >= 3 ? ['badge-notebook'] : []),
      ...(profile.streakCount >= 3 ? ['badge-streak-3'] : []),
      ...(mod1Done ? ['badge-gpio-master'] : []),
      ...(mod4Done ? ['badge-wireless'] : []),
      ...(completedProjectsCount >= 1 ? ['badge-first-project'] : []),
      ...(completedLessonsCount >= 9 ? ['badge-scholar'] : []),
      ...(profile.xp >= 1500 ? ['badge-pro'] : []),
    ]);
  }, [
    completedLessonsCount,
    notebookCopiedCount,
    profile.streakCount,
    profile.xp,
    completedProjectsCount,
    lessonProgress,
  ]);

  // Last 28 calendar days for streak activity strip
  const activityDays = useMemo(() => {
    const set = new Set(profile.studyDates);
    const days: { iso: string; active: boolean; label: string }[] = [];
    for (let i = 27; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      days.push({
        iso,
        active: set.has(iso),
        label: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      });
    }
    return days;
  }, [profile.studyDates]);

  const level = Math.floor(profile.xp / 400) + 1;
  const xpIntoLevel = profile.xp % 400;
  const overallPct = Math.round((completedLessonsCount / ALL_LESSONS.length) * 100);

  return (
    <div className="space-y-6">
      {/* Hero Resume Banner */}
      <section className="relative rounded-2xl overflow-hidden border border-gray-200 dark:border-[#28303C] bg-[#0F172A] min-h-[240px] flex items-end">
        <img
          src={HERO_WORKBENCH_IMAGE}
          alt="ESP32 development board beside a breadboard, OLED module, and engineering notebook"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F15]/95 via-[#0B0F15]/55 to-[#0B0F15]/20" />
        <div className="relative z-10 w-full p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-2xl space-y-2">
            <div className="text-xs font-medium text-sky-300">
              Level {level} · {overallPct}% Curriculum Complete · Grounded in Random Nerd Tutorials
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Continue: {nextLesson.title}
            </h1>
            <p className="text-sm text-gray-200/90 max-w-xl leading-relaxed">
              {nextLesson.overview}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenLesson(nextLesson.id)}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 active:scale-[0.98] text-slate-950 font-semibold text-sm transition-all whitespace-nowrap shrink-0"
          >
            <span>{completedLessonsCount === 0 ? 'Start Learning' : 'Resume Lesson'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 4-Column Metric Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#161B22] border border-gray-200 dark:border-[#28303C] p-4 sm:p-5">
          <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Daily Streak</div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-gray-900 dark:text-gray-100">
              {profile.streakCount}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              days · best {profile.longestStreak}
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#161B22] border border-gray-200 dark:border-[#28303C] p-4 sm:p-5">
          <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Completed Modules</div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-gray-900 dark:text-gray-100">
              {completedModulesCount}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              of {CURRICULUM_MODULES.length} modules
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#161B22] border border-gray-200 dark:border-[#28303C] p-4 sm:p-5">
          <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Lessons Finished</div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-gray-900 dark:text-gray-100">
              {completedLessonsCount}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              of {ALL_LESSONS.length} · {notebookCopiedCount} in book
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#161B22] border border-gray-200 dark:border-[#28303C] p-4 sm:p-5">
          <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Experience Points</div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-gray-900 dark:text-gray-100">
              {profile.xp}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {xpIntoLevel}/400 to Lv {level + 1}
            </span>
          </div>
        </div>
      </section>

      {/* Main Split Grid: Curriculum Modules + Upcoming Hardware Projects */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Modules Roadmap */}
        <section className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#161B22] border border-gray-200 dark:border-[#28303C] overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-[#262C36]">
            <div>
              <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                ESP32 Mastery Roadmap
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                6 structured phases from GPIO fundamentals to FreeRTOS and OTA
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('course')}
              className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
            >
              Open Course
            </button>
          </div>

          <div className="divide-y divide-gray-100 dark:divide-[#262C36]">
            {CURRICULUM_MODULES.map((mod) => {
              const done = mod.lessons.filter((l) => lessonProgress[l.id]?.completed).length;
              const pct = Math.round((done / mod.lessons.length) * 100);
              const firstIncomplete =
                mod.lessons.find((l) => !lessonProgress[l.id]?.completed) || mod.lessons[0];

              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => onOpenLesson(firstIncomplete.id)}
                  className="w-full text-left px-5 py-4 hover:bg-gray-50 dark:hover:bg-[#1C222B] transition-colors flex items-center justify-between gap-4"
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {mod.phase} · {mod.estimatedHours}
                    </div>
                    <div className="text-sm font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                      <span className="truncate">
                        {mod.number}. {mod.title}
                      </span>
                      {done === mod.lessons.length && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      )}
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-gray-100 dark:bg-[#262C36] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          done === mod.lessons.length ? 'bg-emerald-500' : 'bg-sky-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-mono tabular-nums font-medium text-gray-700 dark:text-gray-300">
                      {done}/{mod.lessons.length}
                    </div>
                    <div className="text-[11px] text-gray-400 dark:text-gray-500">lessons</div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right Column: Upcoming Projects & Activity */}
        <div className="lg:col-span-5 space-y-6">
          {/* Upcoming Hardware Projects */}
          <section className="rounded-2xl bg-white dark:bg-[#161B22] border border-gray-200 dark:border-[#28303C] overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-[#262C36]">
              <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                Upcoming Hardware Projects
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
              >
                All Projects
              </button>
            </div>
            <div className="divide-y divide-gray-100 dark:divide-[#262C36]">
              {upcomingProjects.map((proj) => {
                const state = projectProgress[proj.id]?.status || 'planned';
                return (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => onOpenProject(proj.id)}
                    className="w-full text-left px-5 py-3.5 hover:bg-gray-50 dark:hover:bg-[#1C222B] transition-colors flex items-center gap-3.5"
                  >
                    {proj.imageUrl ? (
                      <img
                        src={proj.imageUrl}
                        alt={proj.title}
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 rounded-lg object-cover shrink-0 border border-gray-200 dark:border-[#28303C]"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-slate-100 to-sky-100 dark:from-[#1E293B] dark:to-[#0C4A6E] flex items-center justify-center shrink-0">
                        <Wrench className="w-5 h-5 text-sky-700 dark:text-sky-300" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                        {proj.title}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        {proj.difficulty} · {proj.buildTime} ·{' '}
                        {state === 'in_progress' ? 'In Progress' : 'Planned'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 28-Day Streak Calendar */}
          <section className="rounded-2xl bg-white dark:bg-[#161B22] border border-gray-200 dark:border-[#28303C] p-5 space-y-3">
            <div className="flex items-baseline justify-between">
              <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                28-Day Study Activity
              </h2>
              <span className="text-xs font-mono tabular-nums text-gray-500 dark:text-gray-400">
                {profile.studyDates.length} active days
              </span>
            </div>
            <div className="grid grid-cols-14 gap-1.5">
              {activityDays.map((day) => (
                <div
                  key={day.iso}
                  title={`${day.label}: ${day.active ? 'Studied' : 'No activity'}`}
                  className={`aspect-square rounded-[4px] transition-colors ${
                    day.active
                      ? 'bg-sky-500 dark:bg-sky-400'
                      : 'bg-gray-100 dark:bg-[#212A36]'
                  }`}
                />
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Achievement Badges */}
      <section className="rounded-2xl bg-white dark:bg-[#161B22] border border-gray-200 dark:border-[#28303C] p-5 space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
            Achievement Badges
          </h2>
          <span className="text-xs font-mono tabular-nums text-gray-500 dark:text-gray-400">
            {unlockedBadges.size} / {ACHIEVEMENT_BADGES.length} unlocked
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {ACHIEVEMENT_BADGES.map((badge) => {
            const unlocked = unlockedBadges.has(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-xl p-3.5 border transition-colors ${
                  unlocked
                    ? 'bg-sky-50/60 dark:bg-sky-500/10 border-sky-200 dark:border-sky-500/30'
                    : 'bg-gray-50/50 dark:bg-[#1C222B]/50 border-gray-200/80 dark:border-[#262C36] opacity-65'
                }`}
              >
                <BadgeIcon
                  icon={badge.icon}
                  className={`w-5 h-5 mb-2 ${
                    unlocked ? 'text-sky-600 dark:text-sky-400' : 'text-gray-400 dark:text-gray-500'
                  }`}
                />
                <div className="text-xs font-semibold text-gray-900 dark:text-gray-100">
                  {badge.title}
                </div>
                <div className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 leading-snug">
                  {badge.criteria}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
