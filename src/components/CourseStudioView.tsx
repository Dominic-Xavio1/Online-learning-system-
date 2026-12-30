import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookCheck,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  ExternalLink,
  List,
  Printer,
  X,
} from 'lucide-react';
import { ALL_LESSONS, CURRICULUM_MODULES } from '../data/curriculum';
import { LessonProgressRecord } from '../types';
import { CodeHighlighter } from './CodeHighlighter';
import { InteractiveCircuit } from './InteractiveCircuit';

interface CourseStudioViewProps {
  selectedLessonId: string;
  onSelectLesson: (id: string) => void;
  lessonProgress: Record<string, LessonProgressRecord>;
  onUpdateProgress: (
    lessonId: string,
    moduleId: string,
    patch: Partial<Pick<LessonProgressRecord, 'completed' | 'notebookCopied' | 'quizPassed' | 'languagePref'>>,
    xpReward?: number
  ) => void;
}

export const CourseStudioView: React.FC<CourseStudioViewProps> = ({
  selectedLessonId,
  onSelectLesson,
  lessonProgress,
  onUpdateProgress,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<string | null>(null);

  const lessonIdx = Math.max(
    0,
    ALL_LESSONS.findIndex((l) => l.id === selectedLessonId)
  );
  const lesson = ALL_LESSONS[lessonIdx];
  const parentModule = useMemo(
    () => CURRICULUM_MODULES.find((m) => m.id === lesson.moduleId) || CURRICULUM_MODULES[0],
    [lesson.moduleId]
  );

  const progress = lessonProgress[lesson.id];
  const lang = progress?.languagePref || 'cpp';
  const prevLesson = lessonIdx > 0 ? ALL_LESSONS[lessonIdx - 1] : null;
  const nextLesson = lessonIdx < ALL_LESSONS.length - 1 ? ALL_LESSONS[lessonIdx + 1] : null;

  const handleLessonPick = (id: string) => {
    onSelectLesson(id);
    setSelectedChoice(null);
    setQuizFeedback(null);
    setDrawerOpen(false);
  };

  const handleCopySummary = async () => {
    const text = [
      `${parentModule.number}.${lesson.order} ${lesson.title}`,
      ...lesson.notebookSummary.map(
        (s) => `- ${s.heading}: ${s.detail}${s.formula ? ` [${s.formula}]` : ''}`
      ),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 1800);
    } catch {
      setCopiedSummary(false);
    }
  };

  const handleCheckQuiz = () => {
    if (selectedChoice === null) return;
    if (selectedChoice === lesson.quiz.correctIndex) {
      setQuizFeedback(`Correct! ${lesson.quiz.explanation}`);
      onUpdateProgress(lesson.id, lesson.moduleId, { quizPassed: true, completed: true }, lesson.xpReward);
    } else {
      setQuizFeedback(`Not quite — try again. Hint: review the notebook summary above.`);
    }
  };

  const syllabusContent = (
    <div className="space-y-4">
      {CURRICULUM_MODULES.map((mod) => (
        <div key={mod.id} className="space-y-1">
          <div className="px-2.5 text-[11px] font-semibold text-gray-500 dark:text-gray-400">
            Module {mod.number} · {mod.title}
          </div>
          <div className="space-y-0.5">
            {mod.lessons.map((l) => {
              const active = l.id === lesson.id;
              const done = lessonProgress[l.id]?.completed;
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => handleLessonPick(l.id)}
                  className={`w-full text-left flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs transition-colors ${
                    active
                      ? 'bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 font-semibold'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#1C222B]'
                  }`}
                >
                  <CheckCircle2
                    className={`w-3.5 h-3.5 shrink-0 ${
                      done ? 'text-emerald-500' : 'text-gray-300 dark:text-gray-600'
                    }`}
                  />
                  <span className="truncate flex-1">{l.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Mobile Lesson Switcher Trigger */}
      <div className="xl:hidden flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#161B22] border border-gray-200 dark:border-[#28303C] text-sm font-medium text-gray-800 dark:text-gray-200 max-w-full"
        >
          <List className="w-4 h-4 shrink-0 text-sky-600 dark:text-sky-400" />
          <span className="truncate">
            Mod {parentModule.number} · {lesson.title}
          </span>
          <ChevronDown className="w-4 h-4 shrink-0 text-gray-400" />
        </button>

        <span className="text-xs font-mono tabular-nums text-gray-500 dark:text-gray-400 shrink-0">
          {lessonIdx + 1}/{ALL_LESSONS.length}
        </span>
      </div>

      {/* Mobile Bottom Sheet Syllabus */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 xl:hidden flex flex-col justify-end">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative bg-white dark:bg-[#161B22] rounded-t-3xl border-t border-gray-200 dark:border-[#28303C] max-h-[80vh] flex flex-col">
            <div className="w-10 h-1.5 rounded-full bg-gray-300 dark:bg-gray-600 mx-auto mt-3 mb-2" />
            <div className="flex items-center justify-between px-5 pb-3 border-b border-gray-100 dark:border-[#262C36]">
              <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                Course Syllabus
              </h3>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-2 rounded-lg text-gray-500 hover:text-gray-900 dark:hover:text-gray-100"
                aria-label="Close syllabus"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto">{syllabusContent}</div>
          </div>
        </div>
      )}

      {/* Desktop 3-Column Codecademy-Style Studio */}
      <div className="grid xl:grid-cols-12 gap-5 items-start">
        {/* Left Syllabus Rail (Desktop XL) */}
        <aside className="hidden xl:block xl:col-span-3 rounded-2xl bg-white dark:bg-[#161B22] border border-gray-200 dark:border-[#28303C] p-3 sticky top-20 max-h-[calc(100vh-6.5rem)] overflow-y-auto">
          {syllabusContent}
        </aside>

        {/* Center + Right Split Workspace */}
        <div className="xl:col-span-9 grid lg:grid-cols-12 gap-5 items-start">
          {/* Theory, Notebook Summary & Quiz */}
          <div className="lg:col-span-6 space-y-5 print-area">
            <article className="rounded-2xl bg-white dark:bg-[#161B22] border border-gray-200 dark:border-[#28303C] p-5 sm:p-6 space-y-5">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500 dark:text-gray-400">
                  <span>
                    Module {parentModule.number}.{lesson.order} · {lesson.durationMin} min · +{lesson.xpReward} XP
                  </span>
                  <a
                    href={lesson.rntUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 hover:underline no-print"
                  >
                    <span>RNT Guide</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                  {lesson.title}
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                  {lesson.overview}
                </p>
              </div>

              <div className="space-y-4 pt-2 border-t border-gray-100 dark:border-[#262C36]">
                {lesson.concepts.map((c, idx) => (
                  <div key={idx} className="space-y-1">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                      {c.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                      {c.body}
                    </p>
                  </div>
                ))}
              </div>

              {/* Notebook Summary Card */}
              <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#1C222B] border border-gray-200 dark:border-[#2D3643] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-gray-100">
                    <BookOpen className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                    <span>Write in Your Notebook</span>
                  </div>
                  <div className="flex items-center gap-1.5 no-print">
                    <button
                      type="button"
                      onClick={handleCopySummary}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-200/70 dark:hover:bg-[#28303C] transition-colors"
                    >
                      {copiedSummary ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedSummary ? 'Copied' : 'Copy'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="p-1.5 rounded-md text-gray-500 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-200/70 dark:hover:bg-[#28303C] transition-colors"
                      aria-label="Print summary sheet"
                    >
                      <Printer className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <ul className="space-y-2.5">
                  {lesson.notebookSummary.map((item, idx) => (
                    <li key={idx} className="text-xs leading-relaxed text-gray-700 dark:text-gray-300">
                      <span className="font-semibold text-gray-900 dark:text-gray-100">
                        {idx + 1}. {item.heading}:
                      </span>{' '}
                      {item.detail}
                      {item.formula && (
                        <div className="mt-1 font-mono text-[11px] px-2.5 py-1 rounded-md bg-white dark:bg-[#0D1117] border border-gray-200 dark:border-[#28303C] text-sky-700 dark:text-sky-300 inline-block">
                          {item.formula}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() =>
                    onUpdateProgress(lesson.id, lesson.moduleId, {
                      notebookCopied: !progress?.notebookCopied,
                    })
                  }
                  className={`no-print w-full min-h-[40px] flex items-center justify-center gap-2 rounded-lg text-xs font-medium border transition-colors ${
                    progress?.notebookCopied
                      ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                      : 'bg-white dark:bg-[#161B22] border-gray-200 dark:border-[#28303C] text-gray-700 dark:text-gray-300 hover:border-sky-400'
                  }`}
                >
                  <BookCheck className="w-4 h-4" />
                  <span>
                    {progress?.notebookCopied
                      ? 'Written in My Physical Book'
                      : 'Mark Written in My Book'}
                  </span>
                </button>
              </div>

              {/* Inline Concept Check Quiz */}
              <div className="pt-2 border-t border-gray-100 dark:border-[#262C36] space-y-3 no-print">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Quick Check
                </h3>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  {lesson.quiz.prompt}
                </p>
                <div className="space-y-2">
                  {lesson.quiz.options.map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setSelectedChoice(idx);
                        setQuizFeedback(null);
                      }}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs sm:text-sm border transition-colors ${
                        selectedChoice === idx
                          ? 'bg-sky-50 dark:bg-sky-500/15 border-sky-400 text-sky-900 dark:text-sky-100 font-medium'
                          : 'bg-gray-50/60 dark:bg-[#1C222B] border-gray-200 dark:border-[#28303C] text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-[#394452]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={selectedChoice === null}
                    onClick={handleCheckQuiz}
                    className="min-h-[40px] px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 disabled:opacity-45 text-white text-xs font-semibold transition-colors"
                  >
                    Check Answer
                  </button>
                  {progress?.quizPassed && (
                    <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      Passed
                    </span>
                  )}
                </div>
                {quizFeedback && (
                  <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed bg-gray-50 dark:bg-[#1C222B] p-3 rounded-lg border border-gray-200 dark:border-[#28303C]">
                    {quizFeedback}
                  </p>
                )}
              </div>
            </article>

            {/* Bottom Lesson Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 no-print">
              <button
                type="button"
                disabled={!prevLesson}
                onClick={() => prevLesson && handleLessonPick(prevLesson.id)}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#161B22] border border-gray-200 dark:border-[#28303C] text-xs font-medium text-gray-700 dark:text-gray-300 disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-[#1C222B] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onUpdateProgress(
                    lesson.id,
                    lesson.moduleId,
                    { completed: !progress?.completed },
                    lesson.xpReward
                  )
                }
                className={`inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  progress?.completed
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:opacity-90'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{progress?.completed ? 'Completed' : `Mark Complete (+${lesson.xpReward} XP)`}</span>
              </button>

              <button
                type="button"
                disabled={!nextLesson}
                onClick={() => nextLesson && handleLessonPick(nextLesson.id)}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#161B22] border border-gray-200 dark:border-[#28303C] text-xs font-medium text-gray-700 dark:text-gray-300 disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-[#1C222B] transition-colors"
              >
                <span>Next</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Right Pane: Interactive Circuit + Syntax-Highlighted C/C++ + Wiring Table */}
          <div className="lg:col-span-6 space-y-5 lg:sticky lg:top-20">
            <InteractiveCircuit scenario={lesson.circuitScenario} compact />

            <CodeHighlighter
              code={lang === 'cpp' ? lesson.cppCode : lesson.cCode}
              altCode={lang === 'cpp' ? lesson.cCode : lesson.cppCode}
              language={lang}
              onLanguageChange={(nextLang) =>
                onUpdateProgress(lesson.id, lesson.moduleId, { languagePref: nextLang })
              }
              caption={lesson.codeCaption}
              compact
            />

            {/* Wiring Table */}
            <div className="rounded-xl bg-white dark:bg-[#161B22] border border-gray-200 dark:border-[#28303C] overflow-hidden">
              <div className="px-4 py-2.5 border-b border-gray-100 dark:border-[#262C36] text-xs font-semibold text-gray-800 dark:text-gray-200">
                Pin Wiring Reference
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-gray-50 dark:bg-[#1C222B] text-gray-500 dark:text-gray-400">
                    <tr>
                      <th className="px-4 py-2 font-medium">ESP32 Pin</th>
                      <th className="px-4 py-2 font-medium">Connects To</th>
                      <th className="px-4 py-2 font-medium">Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-[#262C36]">
                    {lesson.wiringTable.map((row, idx) => (
                      <tr key={idx}>
                        <td className="px-4 py-2 font-mono text-sky-700 dark:text-sky-300 whitespace-nowrap">
                          {row.espPin}
                        </td>
                        <td className="px-4 py-2 font-medium text-gray-800 dark:text-gray-200">
                          {row.target}
                        </td>
                        <td className="px-4 py-2 text-gray-500 dark:text-gray-400">
                          {row.note}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
