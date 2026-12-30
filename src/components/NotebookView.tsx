import React, { useMemo, useState } from 'react';
import {
  BookCheck,
  Plus,
  Printer,
  Trash2,
} from 'lucide-react';
import { CURRICULUM_MODULES } from '../data/curriculum';
import { LessonProgressRecord, NotebookEntry } from '../types';

interface NotebookViewProps {
  notes: NotebookEntry[];
  lessonProgress: Record<string, LessonProgressRecord>;
  onCreateNote: (title: string, moduleId: string, lessonId: string, body: string) => void;
  onUpdateNote: (
    noteId: string,
    patch: Partial<Pick<NotebookEntry, 'title' | 'body' | 'writtenInBook' | 'moduleId' | 'lessonId'>>
  ) => void;
  onDeleteNote: (noteId: string) => void;
  onToggleLessonNotebook: (lessonId: string, moduleId: string, copied: boolean) => void;
}

export const NotebookView: React.FC<NotebookViewProps> = ({
  notes,
  lessonProgress,
  onCreateNote,
  onUpdateNote,
  onDeleteNote,
  onToggleLessonNotebook,
}) => {
  const [tab, setTab] = useState<'summaries' | 'personal'>('summaries');
  const [moduleFilter, setModuleFilter] = useState<string>('all');

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [moduleId, setModuleId] = useState(CURRICULUM_MODULES[0].id);

  const visibleModules = useMemo(() => {
    if (moduleFilter === 'all') return CURRICULUM_MODULES;
    return CURRICULUM_MODULES.filter((m) => m.id === moduleFilter);
  }, [moduleFilter]);

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    onCreateNote(title, moduleId, '', body);
    setTitle('');
    setBody('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 no-print">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
            Engineering Notebook
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Concise, book-ready formulas and summaries alongside your own bench notes.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-white dark:bg-[#161B22] border border-gray-200 dark:border-[#28303C] text-xs font-medium text-gray-800 dark:text-gray-200 hover:border-sky-400 transition-colors whitespace-nowrap shrink-0"
        >
          <Printer className="w-4 h-4" />
          <span>Print Study Sheet</span>
        </button>
      </div>

      {/* Mode Switch + Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#161B22] border border-gray-200 dark:border-[#28303C]">
          <button
            type="button"
            onClick={() => setTab('summaries')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              tab === 'summaries'
                ? 'bg-sky-600 text-white'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            Lesson Summaries
          </button>
          <button
            type="button"
            onClick={() => setTab('personal')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              tab === 'personal'
                ? 'bg-sky-600 text-white'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            My Notes ({notes.length})
          </button>
        </div>

        {tab === 'summaries' && (
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="min-h-[38px] px-3 py-1.5 rounded-lg bg-white dark:bg-[#161B22] border border-gray-200 dark:border-[#28303C] text-xs text-gray-800 dark:text-gray-200"
          >
            <option value="all">All Modules</option>
            {CURRICULUM_MODULES.map((m) => (
              <option key={m.id} value={m.id}>
                Module {m.number}: {m.title}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Lesson Summaries View (Paper-ready for handwriting into notebook) */}
      {tab === 'summaries' && (
        <div className="space-y-6 print-area">
          {visibleModules.map((mod) => (
            <section key={mod.id} className="space-y-3">
              <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                Module {mod.number}. {mod.title}
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                {mod.lessons.map((lesson) => {
                  const copied = Boolean(lessonProgress[lesson.id]?.notebookCopied);
                  return (
                    <div
                      key={lesson.id}
                      className="rounded-2xl bg-white dark:bg-[#161B22] border border-gray-200 dark:border-[#28303C] p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          Lesson {mod.number}.{lesson.order} · {lesson.durationMin} min
                        </div>
                        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                          {lesson.title}
                        </h3>
                        <ul className="space-y-2">
                          {lesson.notebookSummary.map((pt, idx) => (
                            <li key={idx} className="text-xs leading-relaxed text-gray-700 dark:text-gray-300">
                              <span className="font-semibold text-gray-900 dark:text-gray-100">
                                {pt.heading}:
                              </span>{' '}
                              {pt.detail}
                              {pt.formula && (
                                <div className="mt-1 font-mono text-[11px] px-2 py-0.5 rounded bg-gray-50 dark:bg-[#0D1117] border border-gray-200 dark:border-[#28303C] text-sky-700 dark:text-sky-300 inline-block">
                                  {pt.formula}
                                </div>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        onClick={() => onToggleLessonNotebook(lesson.id, mod.id, !copied)}
                        className={`no-print w-full min-h-[38px] flex items-center justify-center gap-2 rounded-lg text-xs font-medium border transition-colors ${
                          copied
                            ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                            : 'bg-gray-50 dark:bg-[#1C222B] border-gray-200 dark:border-[#28303C] text-gray-700 dark:text-gray-300 hover:border-sky-400'
                        }`}
                      >
                        <BookCheck className="w-4 h-4" />
                        <span>{copied ? 'Written in Book' : 'Mark Written in Book'}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Personal Notes CRUD View */}
      {tab === 'personal' && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleAddNote}
            className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#161B22] border border-gray-200 dark:border-[#28303C] p-5 space-y-4 no-print"
          >
            <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
              Add Study Note
            </h2>
            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-600 dark:text-gray-400">Title</label>
              <input
                type="text"
                required
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. BME280 pull-up reminder"
                className="w-full rounded-xl bg-gray-50 dark:bg-[#0D1117] border border-gray-200 dark:border-[#28303C] px-3.5 py-2 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-600 dark:text-gray-400">Module</label>
              <select
                value={moduleId}
                onChange={(e) => setModuleId(e.target.value)}
                className="w-full rounded-xl bg-gray-50 dark:bg-[#0D1117] border border-gray-200 dark:border-[#28303C] px-3 py-2 text-sm text-gray-900 dark:text-gray-100"
              >
                {CURRICULUM_MODULES.map((m) => (
                  <option key={m.id} value={m.id}>
                    Module {m.number}: {m.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-600 dark:text-gray-400">Note Summary</label>
              <textarea
                required
                maxLength={4000}
                rows={5}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write concise bullet points, equations, or pin discoveries..."
                className="w-full rounded-xl bg-gray-50 dark:bg-[#0D1117] border border-gray-200 dark:border-[#28303C] px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Save to Notebook</span>
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {notes.length === 0 ? (
              <div className="rounded-2xl bg-white dark:bg-[#161B22] border border-gray-200 dark:border-[#28303C] p-8 text-center space-y-1">
                <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  No personal notes yet
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Capture wiring lessons, equations, and debugging notes as you study.
                </p>
              </div>
            ) : (
              notes.map((n) => {
                const mod = CURRICULUM_MODULES.find((m) => m.id === n.moduleId);
                return (
                  <div
                    key={n.id}
                    className="rounded-2xl bg-white dark:bg-[#161B22] border border-gray-200 dark:border-[#28303C] p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-0.5 min-w-0">
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {mod ? `Module ${mod.number}: ${mod.title}` : 'General Note'}
                        </div>
                        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                          {n.title}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteNote(n.id)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors no-print"
                        aria-label="Delete note"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                      {n.body}
                    </p>
                    <button
                      type="button"
                      onClick={() => onUpdateNote(n.id, { writtenInBook: !n.writtenInBook })}
                      className={`no-print inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        n.writtenInBook
                          ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                          : 'bg-gray-50 dark:bg-[#1C222B] border-gray-200 dark:border-[#28303C] text-gray-600 dark:text-gray-300'
                      }`}
                    >
                      <BookCheck className="w-3.5 h-3.5" />
                      <span>{n.writtenInBook ? 'Copied to Physical Book' : 'Mark Copied to Book'}</span>
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
