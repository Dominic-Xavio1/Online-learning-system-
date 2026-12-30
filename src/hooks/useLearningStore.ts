import { useCallback, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  LessonProgressRecord,
  NotebookEntry,
  ProjectProgressRecord,
  ProjectStatus,
  UserProfile,
} from '../types';

function todayIso(): string {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

function yesterdayIso(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

const DEFAULT_LOCAL_PROFILE: UserProfile = {
  uid: 'local-guest',
  displayName: 'Embedded Learner',
  xp: 0,
  streakCount: 0,
  longestStreak: 0,
  lastStudyDate: '',
  studyDates: [],
  themePref: 'light',
};

export function useLearningStore() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const [profile, setProfile] = useState<UserProfile>(DEFAULT_LOCAL_PROFILE);
  const [lessonProgress, setLessonProgress] = useState<Record<string, LessonProgressRecord>>({});
  const [projectProgress, setProjectProgress] = useState<Record<string, ProjectProgressRecord>>({});
  const [notes, setNotes] = useState<NotebookEntry[]>([]);
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('cb_theme') === 'dark';
    } catch {
      return false;
    }
  });

  // Apply dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('cb_theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        // Restore guest local state gracefully
        try {
          const saved = localStorage.getItem('cb_guest_state');
          if (saved) {
            const parsed = JSON.parse(saved);
            if (parsed.profile) setProfile(parsed.profile);
            if (parsed.lessonProgress) setLessonProgress(parsed.lessonProgress);
            if (parsed.projectProgress) setProjectProgress(parsed.projectProgress);
            if (Array.isArray(parsed.notes)) setNotes(parsed.notes);
          }
        } catch {
          // ignore
        }
        return;
      }

      // Ensure user profile doc exists in Firestore
      const profileRef = doc(db, 'users', nextUser.uid);
      try {
        const snap = await getDoc(profileRef);
        if (!snap.exists()) {
          const initialName = (nextUser.displayName || 'Embedded Learner').slice(0, 80);
          await setDoc(profileRef, {
            uid: nextUser.uid,
            displayName: initialName,
            xp: 0,
            streakCount: 0,
            longestStreak: 0,
            lastStudyDate: '',
            studyDates: [],
            themePref: isDark ? 'dark' : 'light',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${nextUser.uid}`);
      }
    });
    return unsub;
  }, []);

  // Persist guest draft state to localStorage when not signed in
  useEffect(() => {
    if (!authReady || user) return;
    try {
      localStorage.setItem(
        'cb_guest_state',
        JSON.stringify({ profile, lessonProgress, projectProgress, notes })
      );
    } catch {
      // ignore
    }
  }, [authReady, user, profile, lessonProgress, projectProgress, notes]);

  // Real-time Firestore subscriptions when authenticated
  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid) return;

    const unsubProfile = onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (!snap.exists()) return;
        const d = snap.data();
        const nextProfile: UserProfile = {
          uid: d.uid,
          displayName: d.displayName || 'Embedded Learner',
          xp: Number(d.xp || 0),
          streakCount: Number(d.streakCount || 0),
          longestStreak: Number(d.longestStreak || 0),
          lastStudyDate: d.lastStudyDate || '',
          studyDates: Array.isArray(d.studyDates) ? d.studyDates : [],
          themePref: d.themePref === 'dark' ? 'dark' : 'light',
        };
        setProfile(nextProfile);
        setIsDark(nextProfile.themePref === 'dark');
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}`)
    );

    const lessonsPath = `users/${uid}/lessonProgress`;
    const unsubLessons = onSnapshot(
      query(collection(db, lessonsPath), where('ownerId', '==', uid), limit(60)),
      (snap) => {
        const next: Record<string, LessonProgressRecord> = {};
        snap.forEach((d) => {
          const data = d.data();
          next[d.id] = {
            lessonId: data.lessonId,
            moduleId: data.moduleId,
            completed: Boolean(data.completed),
            notebookCopied: Boolean(data.notebookCopied),
            quizPassed: Boolean(data.quizPassed),
            languagePref: data.languagePref === 'c' ? 'c' : 'cpp',
            ownerId: data.ownerId,
          };
        });
        setLessonProgress(next);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, lessonsPath)
    );

    const projectsPath = `users/${uid}/projectProgress`;
    const unsubProjects = onSnapshot(
      query(collection(db, projectsPath), where('ownerId', '==', uid), limit(40)),
      (snap) => {
        const next: Record<string, ProjectProgressRecord> = {};
        snap.forEach((d) => {
          const data = d.data();
          next[d.id] = {
            projectId: data.projectId,
            status: (data.status as ProjectStatus) || 'planned',
            checkedBom: Array.isArray(data.checkedBom) ? data.checkedBom : [],
            notes: data.notes || '',
            ownerId: data.ownerId,
          };
        });
        setProjectProgress(next);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, projectsPath)
    );

    const notesPath = `users/${uid}/notes`;
    const unsubNotes = onSnapshot(
      query(collection(db, notesPath), where('ownerId', '==', uid), limit(100)),
      (snap) => {
        const list: NotebookEntry[] = [];
        snap.forEach((d) => {
          const data = d.data();
          list.push({
            id: d.id,
            title: data.title,
            moduleId: data.moduleId,
            lessonId: data.lessonId || '',
            body: data.body,
            writtenInBook: Boolean(data.writtenInBook),
            ownerId: data.ownerId,
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : undefined,
            updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : undefined,
          });
        });
        list.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
        setNotes(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, notesPath)
    );

    return () => {
      unsubProfile();
      unsubLessons();
      unsubProjects();
      unsubNotes();
    };
  }, [authReady, uid]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    }
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
  }, []);

  // Helper to record XP + streak bump
  const bumpStudyStats = useCallback(
    async (xpDelta: number) => {
      const today = todayIso();
      const yest = yesterdayIso();
      const alreadyStudiedToday = profile.lastStudyDate === today;
      const nextStreak = alreadyStudiedToday
        ? Math.max(1, profile.streakCount)
        : profile.lastStudyDate === yest
          ? profile.streakCount + 1
          : 1;
      const nextLongest = Math.max(profile.longestStreak, nextStreak);
      const datesSet = new Set(profile.studyDates);
      datesSet.add(today);
      const nextDates = Array.from(datesSet).sort().slice(-60);
      const nextXp = Math.max(0, Math.min(100000, profile.xp + xpDelta));

      if (!uid) {
        setProfile((prev) => ({
          ...prev,
          xp: nextXp,
          streakCount: nextStreak,
          longestStreak: nextLongest,
          lastStudyDate: today,
          studyDates: nextDates,
        }));
        return;
      }

      const path = `users/${uid}`;
      try {
        await updateDoc(doc(db, path), {
          xp: nextXp,
          streakCount: nextStreak,
          longestStreak: nextLongest,
          lastStudyDate: today,
          studyDates: nextDates,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [profile, uid]
  );

  const toggleTheme = useCallback(async () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    const nextPref: 'light' | 'dark' = nextDark ? 'dark' : 'light';
    setProfile((prev) => ({ ...prev, themePref: nextPref }));
    if (!uid) return;
    try {
      await updateDoc(doc(db, 'users', uid), {
        themePref: nextPref,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
    }
  }, [isDark, uid]);

  const upsertLessonProgress = useCallback(
    async (
      lessonId: string,
      moduleId: string,
      patch: Partial<Pick<LessonProgressRecord, 'completed' | 'notebookCopied' | 'quizPassed' | 'languagePref'>>,
      xpReward = 0
    ) => {
      const existing = lessonProgress[lessonId];
      const next: LessonProgressRecord = {
        lessonId,
        moduleId,
        completed: patch.completed ?? existing?.completed ?? false,
        notebookCopied: patch.notebookCopied ?? existing?.notebookCopied ?? false,
        quizPassed: patch.quizPassed ?? existing?.quizPassed ?? false,
        languagePref: patch.languagePref ?? existing?.languagePref ?? 'cpp',
        ownerId: uid || 'local-guest',
      };

      const awardedCompletion = !existing?.completed && next.completed;

      if (!uid) {
        setLessonProgress((prev) => ({ ...prev, [lessonId]: next }));
        if (awardedCompletion && xpReward > 0) {
          await bumpStudyStats(xpReward);
        }
        return;
      }

      const docPath = `users/${uid}/lessonProgress/${lessonId}`;
      try {
        if (existing) {
          await updateDoc(doc(db, docPath), {
            completed: next.completed,
            notebookCopied: next.notebookCopied,
            quizPassed: next.quizPassed,
            languagePref: next.languagePref,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(doc(db, docPath), {
            ...next,
            updatedAt: serverTimestamp(),
          });
        }
        if (awardedCompletion && xpReward > 0) {
          await bumpStudyStats(xpReward);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, docPath);
      }
    },
    [lessonProgress, uid, bumpStudyStats]
  );

  const upsertProjectProgress = useCallback(
    async (
      projectId: string,
      patch: Partial<Pick<ProjectProgressRecord, 'status' | 'checkedBom' | 'notes'>>,
      xpReward = 0
    ) => {
      const existing = projectProgress[projectId];
      const next: ProjectProgressRecord = {
        projectId,
        status: patch.status ?? existing?.status ?? 'planned',
        checkedBom: (patch.checkedBom ?? existing?.checkedBom ?? []).slice(0, 24),
        notes: (patch.notes ?? existing?.notes ?? '').slice(0, 2000),
        ownerId: uid || 'local-guest',
      };

      const awardedCompletion = existing?.status !== 'completed' && next.status === 'completed';

      if (!uid) {
        setProjectProgress((prev) => ({ ...prev, [projectId]: next }));
        if (awardedCompletion && xpReward > 0) {
          await bumpStudyStats(xpReward);
        }
        return;
      }

      const docPath = `users/${uid}/projectProgress/${projectId}`;
      try {
        if (existing) {
          await updateDoc(doc(db, docPath), {
            status: next.status,
            checkedBom: next.checkedBom,
            notes: next.notes,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(doc(db, docPath), {
            ...next,
            updatedAt: serverTimestamp(),
          });
        }
        if (awardedCompletion && xpReward > 0) {
          await bumpStudyStats(xpReward);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, docPath);
      }
    },
    [projectProgress, uid, bumpStudyStats]
  );

  const createNote = useCallback(
    async (title: string, moduleId: string, lessonId: string, body: string) => {
      const cleanTitle = title.trim().slice(0, 120);
      const cleanBody = body.trim().slice(0, 4000);
      if (!cleanTitle || !cleanBody) return;

      const noteId = `note-${Date.now()}`;
      if (!uid) {
        const localNote: NotebookEntry = {
          id: noteId,
          title: cleanTitle,
          moduleId,
          lessonId,
          body: cleanBody,
          writtenInBook: false,
          ownerId: 'local-guest',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setNotes((prev) => [localNote, ...prev]);
        return;
      }

      const docPath = `users/${uid}/notes/${noteId}`;
      try {
        await setDoc(doc(db, docPath), {
          title: cleanTitle,
          moduleId,
          lessonId: lessonId.slice(0, 64),
          body: cleanBody,
          writtenInBook: false,
          ownerId: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, docPath);
      }
    },
    [uid]
  );

  const updateNote = useCallback(
    async (noteId: string, patch: Partial<Pick<NotebookEntry, 'title' | 'body' | 'writtenInBook' | 'moduleId' | 'lessonId'>>) => {
      const existing = notes.find((n) => n.id === noteId);
      if (!existing) return;
      const next = {
        title: (patch.title ?? existing.title).trim().slice(0, 120),
        moduleId: patch.moduleId ?? existing.moduleId,
        lessonId: (patch.lessonId ?? existing.lessonId).slice(0, 64),
        body: (patch.body ?? existing.body).trim().slice(0, 4000),
        writtenInBook: patch.writtenInBook ?? existing.writtenInBook,
      };
      if (!uid) {
        setNotes((prev) =>
          prev.map((n) => (n.id === noteId ? { ...n, ...next, updatedAt: new Date().toISOString() } : n))
        );
        return;
      }

      const docPath = `users/${uid}/notes/${noteId}`;
      try {
        await updateDoc(doc(db, docPath), {
          ...next,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, docPath);
      }
    },
    [notes, uid]
  );

  const deleteNote = useCallback(
    async (noteId: string) => {
      if (!uid) {
        setNotes((prev) => prev.filter((n) => n.id !== noteId));
        return;
      }
      const docPath = `users/${uid}/notes/${noteId}`;
      try {
        await deleteDoc(doc(db, docPath));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, docPath);
      }
    },
    [uid]
  );

  return {
    authReady,
    user,
    authError,
    profile,
    lessonProgress,
    projectProgress,
    notes,
    isDark,
    toggleTheme,
    signInWithGoogle,
    logout,
    upsertLessonProgress,
    upsertProjectProgress,
    createNote,
    updateNote,
    deleteNote,
  };
}
