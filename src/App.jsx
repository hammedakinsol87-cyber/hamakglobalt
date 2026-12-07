import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  Bot,
  CheckCheck,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  LogOut,
  Mail,
  MessageSquare,
  Printer,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  User,
  Users,
  X
} from 'lucide-react';
import { cloudClient } from './supabaseClient';
import { buildSubjectCurriculum, RAW_SUBJECTS } from './curriculumData';

const SUBJECTS_CATALOG = RAW_SUBJECTS.map(buildSubjectCurriculum);

const ONLINE_STALE_MS = 2 * 60 * 1000; // 2 minutes without heartbeat counts as offline

function getRegisteredName(row) {
  const raw = (row?.display_name || '').trim();
  return raw || 'Registered Student';
}

function resolveAuthRegistrationName(authUser, fallbackName = '') {
  const candidates = [
    fallbackName,
    authUser?.user_metadata?.full_name,
    authUser?.user_metadata?.name,
    authUser?.email ? authUser.email.split('@')[0] : ''
  ];
  for (const c of candidates) {
    const cleaned = (c || '').trim();
    if (cleaned) return cleaned;
  }
  return 'Student';
}

function isStudentCurrentlyOnline(row, livePresenceIds) {
  if (!row) return false;
  if (livePresenceIds.has(row.user_id)) return true;
  if (!row.is_online) return false;
  if (!row.last_seen_at) return false;
  return Date.now() - new Date(row.last_seen_at).getTime() <= ONLINE_STALE_MS;
}

function formatLastSeen(isoString, isOnline) {
  if (isOnline) return 'Online now';
  if (!isoString) return 'Offline';
  const diffMs = Math.max(0, Date.now() - new Date(isoString).getTime());
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Last seen just now';
  if (mins < 60) return `Last seen ${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `Last seen ${hrs}h ago`;
  return `Last seen on ${new Date(isoString).toLocaleDateString()}`;
}

function formatMessageTime(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatFullSentStamp(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  return `${d.toLocaleDateString([], { month: 'short', day: 'numeric' })} at ${d.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  })}`;
}

function evaluateMathExpression(raw) {
  const cleaned = raw
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/\^/g, '**')
    .replace(/[^0-9+\-*/().\s**]/g, '')
    .trim();

  if (!cleaned || !/[0-9]/.test(cleaned) || !/[+\-*/**]/.test(cleaned)) {
    return null;
  }

  if (/[+\-*/]{3,}/.test(cleaned)) return null;

  try {
    const val = Function(`"use strict"; return (${cleaned});`)();
    if (typeof val === 'number' && Number.isFinite(val)) {
      return Number.isInteger(val) ? val : Number(val.toFixed(4));
    }
    return null;
  } catch {
    return null;
  }
}

function generateAcademicResponse(prompt, activeSubject) {
  const trimmed = prompt.trim();
  const q = trimmed.toLowerCase();

  if (
    /^(what is|define|explain|tell me about)\s+(the\s+)?english(\s+language)?\??$/i.test(trimmed) ||
    q.includes('what is english') ||
    q.includes('whats english')
  ) {
    return (
      `**What is English?**\n\n` +
      `• **Definition**: **English** is a West Germanic language within the Indo-European language family that originated in early medieval Britain and is now spoken worldwide as a first, second, and foreign language.\n` +
      `• **Global Role**: It functions widely as an international *lingua franca* across global business, science, academia, aviation, diplomacy, and digital communication.\n` +
      `• **Grammar & Writing**: Written in the 26-letter Latin alphabet, standard English typically uses **Subject–Verb–Object (SVO)** word order and draws vocabulary from Germanic roots alongside heavy lexical influence from French, Latin, and Greek.\n` +
      `• **Four Core Pillars**: Proficiency spans **reading**, **writing**, **speaking**, and **listening**.\n\n` +
      `You can also open **English Language & Literature** in Hamak Global to review rhetoric, figurative devices, and grammar or take the 30-question exam.`
    );
  }

  const siMatch = q.match(
    /(?:simple interest|si)\b[^0-9]*([0-9]+(?:\.[0-9]+)?)[^0-9]+([0-9]+(?:\.[0-9]+)?)%?\s*(?:for|over)?\s*([0-9]+(?:\.[0-9]+)?)/i
  );
  if (siMatch) {
    const p = parseFloat(siMatch[1]);
    const r = parseFloat(siMatch[2]);
    const t = parseFloat(siMatch[3]);
    const si = (p * r * t) / 100;
    const total = p + si;
    return (
      `**Simple Interest Calculation:**\n` +
      `• Formula: $SI = \\frac{P \\times R \\times T}{100}$\n` +
      `• Working: $\\frac{${p} \\times ${r} \\times ${t}}{100} = \\mathbf{${Number(si.toFixed(4))}}$\n` +
      `• Total Amount ($P + SI$): **${Number(total.toFixed(4))}**`
    );
  }

  const pctMatch = q.match(/([0-9]+(?:\.[0-9]+)?)\s*%\s*(?:of)\s*([0-9]+(?:\.[0-9]+)?)/i);
  if (pctMatch) {
    const pct = parseFloat(pctMatch[1]);
    const base = parseFloat(pctMatch[2]);
    const result = (pct / 100) * base;
    return (
      `**Percentage Calculation:**\n` +
      `• ${pct}% of ${base} = $\\frac{${pct}}{100} \\times ${base} = \\mathbf{${Number(result.toFixed(4))}}$`
    );
  }

  const mathCandidate = q.replace(/^(what is|calculate|solve|evaluate|find)\s+/i, '').trim();
  const evaluated = evaluateMathExpression(mathCandidate);
  if (evaluated !== null) {
    return (
      `**Calculation Result:**\n` +
      `• Expression: \`${mathCandidate}\`\n` +
      `• Exact Answer: **${evaluated}**`
    );
  }

  for (const subj of SUBJECTS_CATALOG) {
    for (const item of subj.studyQuestions) {
      const qWords = item.q
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .split(/\s+/)
        .filter((w) => w.length > 3);
      const overlap = qWords.filter((w) => q.includes(w)).length;
      if (overlap >= 3 || (qWords.length > 0 && overlap / qWords.length >= 0.65)) {
        const correctOpt = item.options[item.answer];
        return (
          `**${subj.title} — Study & Exam Answer:**\n` +
          `• **Question:** ${item.q}\n` +
          `• **Correct Answer:** **${correctOpt}**\n` +
          `• **Explanation:** ${item.explanation}`
        );
      }
    }
  }

  if (q.includes('how many') && (q.includes('question') || q.includes('exam') || q.includes('study'))) {
    return (
      `Each of the **${SUBJECTS_CATALOG.length} subjects** on **Hamak Global** includes:\n` +
      `• **10 Study Questions** (with instant answer & explanation toggles) for active learning\n` +
      `• **30 Examination Questions** derived directly from the platform's lessons and study materials\n` +
      `• Score **70% or higher** on the exam to earn your printable certificate.`
    );
  }

  const matchedSubject = SUBJECTS_CATALOG.find(
    (s) => q.includes(s.title.toLowerCase()) || q.includes(s.id.replace('-', ' '))
  );

  if (matchedSubject) {
    const keywords = q.split(/\W+/).filter((w) => w.length > 3);
    const scoredLessons = matchedSubject.lessons
      .map((lesson) => {
        const text = `${lesson.title} ${lesson.content}`.toLowerCase();
        const score = keywords.reduce((acc, kw) => acc + (text.includes(kw) ? 1 : 0), 0);
        return { lesson, score };
      })
      .sort((a, b) => b.score - a.score);

    const topLessons =
      scoredLessons[0].score > 0
        ? scoredLessons.filter((item) => item.score > 0).slice(0, 2).map((item) => item.lesson)
        : matchedSubject.lessons;

    const lessonSummary = topLessons
      .map((l, idx) => `${idx + 1}. **${l.title}**: ${l.content}`)
      .join('\n\n');

    return (
      `**${matchedSubject.title}** (${matchedSubject.category} • ${matchedSubject.studyQuestions.length} Study Qs • ${matchedSubject.questions.length} Exam Qs):\n\n` +
      `${lessonSummary}`
    );
  }

  const queryTokens = q.split(/\W+/).filter((w) => w.length > 3);
  if (queryTokens.length > 0) {
    let bestMatch = null;
    let bestScore = 0;

    for (const subj of SUBJECTS_CATALOG) {
      for (const lesson of subj.lessons) {
        const hay = `${subj.title} ${lesson.title} ${lesson.content}`.toLowerCase();
        const score = queryTokens.reduce((sum, tok) => sum + (hay.includes(tok) ? 1 : 0), 0);
        if (score > bestScore) {
          bestScore = score;
          bestMatch = { subj, lesson };
        }
      }
    }

    if (bestMatch && bestScore >= 1) {
      return (
        `**${bestMatch.subj.title} — ${bestMatch.lesson.title}:**\n` +
        `${bestMatch.lesson.content}`
      );
    }
  }

  if (activeSubject) {
    return (
      `You're currently in **${activeSubject.title}** (${activeSubject.studyQuestions.length} study questions and ${activeSubject.questions.length} exam questions). Ask a specific question about this topic, another subject, or a calculation.`
    );
  }

  return (
    `Ask me general academic definitions (such as *"what is english"*), subject concepts across all **${SUBJECTS_CATALOG.length} subjects**, exam questions, percentages, simple interest, or math calculations.`
  );
}

export default function App() {
  // User & Silent Cloud Sync State
  const [user, setUser] = useState(null);
  const [studentName, setStudentName] = useState('');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authFullName, setAuthFullName] = useState('');
  const [authError, setAuthError] = useState('');
  const [authInfo, setAuthInfo] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [syncStatus, setSyncStatus] = useState('ready');

  // Progress State
  const [progress, setProgress] = useState({});

  // Navigation & View State
  const [activeTab, setActiveTab] = useState('catalog');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSubject, setActiveSubject] = useState(null);
  const [studyMode, setStudyMode] = useState('notes');

  // Study Questions Reveal State
  const [revealedStudyQs, setRevealedStudyQs] = useState({});
  const [selectedStudyChoices, setSelectedStudyChoices] = useState({});

  // Exam State (30 Questions)
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [examResult, setExamResult] = useState(null);
  const [timeLeft, setTimeLeft] = useState(2100);

  // Real Registered Students, Live Presence, Real Messages & Real Notifications State (ZERO DEMO/MOCK DATA)
  const [allRegisteredDirectory, setAllRegisteredDirectory] = useState([]);
  const [registeredStudents, setRegisteredStudents] = useState([]);
  const [livePresenceIds, setLivePresenceIds] = useState(() => new Set());
  const [loadingDirectory, setLoadingDirectory] = useState(false);
  const [selectedPeerId, setSelectedPeerId] = useState(null);
  const [peerFilter, setPeerFilter] = useState('all'); // 'all' | 'online'
  const [peerSearch, setPeerSearch] = useState('');
  const [messages, setMessages] = useState([]); // Real rows from public.student_messages
  const [peerMessageInput, setPeerMessageInput] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);
  const [chatError, setChatError] = useState('');
  const [notifPopoverOpen, setNotifPopoverOpen] = useState(false);
  const [, setClockTick] = useState(0);
  const peerChatEndRef = useRef(null);

  // AI Tutor State
  const [chatMessages, setChatMessages] = useState([
    {
      role: 'ai',
      text: `Welcome to **Hamak Global**! Ask me universal academic questions (like *"what is english"*), subject concepts across all ${SUBJECTS_CATALOG.length} subjects, or math/percentage/interest problems.`
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const chatEndRef = useRef(null);

  const displayName = studentName || resolveAuthRegistrationName(user);

  // Periodic 30s tick so relative "Last seen Xm ago" timestamps stay fresh
  useEffect(() => {
    const interval = setInterval(() => setClockTick((t) => t + 1), 30000);
    return () => clearInterval(interval);
  }, []);

  // Upsert current authenticated user's online / offline presence & exact registration name in `student_presence`
  const syncMyPresence = useCallback(async (authUser, nameOverride, onlineFlag) => {
    if (!authUser) return;
    const resolvedName = resolveAuthRegistrationName(authUser, nameOverride);
    const nowIso = new Date().toISOString();

    try {
      await cloudClient.from('student_presence').upsert(
        {
          user_id: authUser.id,
          display_name: resolvedName,
          is_online: onlineFlag,
          last_seen_at: nowIso,
          updated_at: nowIso
        },
        { onConflict: 'user_id' }
      );
    } catch {
      // Next heartbeat retries
    }
  }, []);

  // Load real registered students (excluding self) directly from `student_presence` (supports server-side name search)
  const fetchRegisteredStudents = useCallback(async (myUserId, searchTerm = '') => {
    if (!myUserId) {
      setRegisteredStudents([]);
      setAllRegisteredDirectory([]);
      return;
    }
    setLoadingDirectory(true);
    try {
      let query = cloudClient
        .from('student_presence')
        .select('user_id, display_name, is_online, last_seen_at, updated_at')
        .neq('user_id', myUserId);

      const cleaned = searchTerm.trim();
      if (cleaned) {
        query = query.ilike('display_name', `%${cleaned}%`);
      }

      const { data, error } = await query.order('last_seen_at', { ascending: false });

      if (error) {
        setChatError(`Could not load registered students: ${error.message}`);
        return;
      }

      setChatError('');
      if (Array.isArray(data)) {
        setRegisteredStudents(data);
        if (!cleaned) {
          setAllRegisteredDirectory(data);
        } else {
          setAllRegisteredDirectory((prev) => {
            const map = new Map(prev.map((item) => [item.user_id, item]));
            data.forEach((item) => map.set(item.user_id, item));
            return Array.from(map.values());
          });
        }

        setSelectedPeerId((prev) => {
          if (prev && data.some((s) => s.user_id === prev)) return prev;
          return data.length > 0 ? data[0].user_id : null;
        });
      }
    } finally {
      setLoadingDirectory(false);
    }
  }, []);

  // Load real direct messages involving the signed-in user from `student_messages`
  const fetchUserMessages = useCallback(async (myUserId) => {
    if (!myUserId) {
      setMessages([]);
      return;
    }
    try {
      const { data, error } = await cloudClient
        .from('student_messages')
        .select('id, sender_id, recipient_id, body, sent_at, read_at')
        .or(`sender_id.eq.${myUserId},recipient_id.eq.${myUserId}`)
        .order('sent_at', { ascending: true });

      if (!error && Array.isArray(data)) {
        setMessages(data);
      }
    } catch {
      // Ignore transient fetch errors
    }
  }, []);

  // Mark incoming messages from a specific peer as read in `student_messages`
  const markThreadAsRead = useCallback(async (myUserId, peerId) => {
    if (!myUserId || !peerId) return;
    const nowIso = new Date().toISOString();

    setMessages((prev) =>
      prev.map((m) =>
        m.sender_id === peerId && m.recipient_id === myUserId && !m.read_at
          ? { ...m, read_at: nowIso }
          : m
      )
    );

    try {
      await cloudClient
        .from('student_messages')
        .update({ read_at: nowIso })
        .eq('sender_id', peerId)
        .eq('recipient_id', myUserId)
        .is('read_at', null);
    } catch {
      // Ignore
    }
  }, []);

  // Load student progress & return the authoritative registration name
  const loadStudentProgress = useCallback(async (authUser) => {
    if (!authUser) return '';
    let resolvedRegName = resolveAuthRegistrationName(authUser);

    try {
      const { data, error } = await cloudClient
        .from('hamak_progress')
        .select('progress_data, full_name')
        .eq('user_id', authUser.id)
        .maybeSingle();

      if (!error && data) {
        if (data.progress_data) {
          setProgress(data.progress_data);
        }
        if (data.full_name && data.full_name.trim()) {
          resolvedRegName = data.full_name.trim();
        }
      }
    } catch {
      const localUserProgress = localStorage.getItem(`hamak_progress_${authUser.id}`);
      if (localUserProgress) {
        setProgress(JSON.parse(localUserProgress));
      }
    }

    setStudentName(resolvedRegName);
    return resolvedRegName;
  }, []);

  // Initialize Auth Session
  useEffect(() => {
    let mounted = true;

    const initSession = async () => {
      try {
        const { data } = await cloudClient.auth.getSession();
        if (mounted && data?.session?.user) {
          const currentUser = data.session.user;
          setUser(currentUser);
          const regName = await loadStudentProgress(currentUser);
          await syncMyPresence(currentUser, regName, true);
          await Promise.all([
            fetchRegisteredStudents(currentUser.id, ''),
            fetchUserMessages(currentUser.id)
          ]);
        } else {
          const localSaved = localStorage.getItem('hamak_guest_progress');
          if (localSaved) setProgress(JSON.parse(localSaved));
        }
      } catch {
        const localSaved = localStorage.getItem('hamak_guest_progress');
        if (localSaved) setProgress(JSON.parse(localSaved));
      }
    };

    initSession();

    const { data: listener } = cloudClient.auth.onAuthStateChange(async (_event, session) => {
      if (!mounted) return;
      if (session?.user) {
        setUser(session.user);
        const regName = await loadStudentProgress(session.user);
        await syncMyPresence(session.user, regName, true);
        await Promise.all([
          fetchRegisteredStudents(session.user.id, ''),
          fetchUserMessages(session.user.id)
        ]);
      } else {
        setUser(null);
        setStudentName('');
        setRegisteredStudents([]);
        setAllRegisteredDirectory([]);
        setMessages([]);
        setSelectedPeerId(null);
        setLivePresenceIds(new Set());
      }
    });

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, [loadStudentProgress, syncMyPresence, fetchRegisteredStudents, fetchUserMessages]);

  // Query Supabase directly when typing in the Student Chat search bar or switching to Student Chat
  useEffect(() => {
    if (!user || activeTab !== 'chat') return;
    const timer = setTimeout(() => {
      fetchRegisteredStudents(user.id, peerSearch);
    }, 200);
    return () => clearTimeout(timer);
  }, [user, activeTab, peerSearch, fetchRegisteredStudents]);

  // Heartbeat & Tab-Close / Visibility Offline Tracking for Real Registered Users
  useEffect(() => {
    if (!user) return;

    const heartbeat = setInterval(() => {
      if (document.visibilityState === 'visible') {
        syncMyPresence(user, studentName, true);
      }
    }, 25000);

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        syncMyPresence(user, studentName, false);
      } else {
        syncMyPresence(user, studentName, true);
      }
    };

    const handleBeforeUnload = () => {
      syncMyPresence(user, studentName, false);
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      clearInterval(heartbeat);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [user, studentName, syncMyPresence]);

  // Realtime Postgres + Presence Subscription for Real Users, Last Seen & Incoming Messages
  useEffect(() => {
    if (!user) return;

    const channel = cloudClient
      .channel('hamak-live-students', {
        config: { presence: { key: user.id } }
      })
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        setLivePresenceIds(new Set(Object.keys(state)));
      })
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'student_presence' },
        (payload) => {
          const row = payload.new;
          if (!row || row.user_id === user.id) return;

          setAllRegisteredDirectory((prev) => {
            const exists = prev.some((s) => s.user_id === row.user_id);
            return exists
              ? prev.map((s) => (s.user_id === row.user_id ? row : s))
              : [row, ...prev];
          });

          setRegisteredStudents((prev) => {
            const matchesSearch =
              !peerSearch.trim() ||
              getRegisteredName(row).toLowerCase().includes(peerSearch.trim().toLowerCase());
            const exists = prev.some((s) => s.user_id === row.user_id);

            if (exists) {
              return matchesSearch
                ? prev.map((s) => (s.user_id === row.user_id ? row : s))
                : prev.filter((s) => s.user_id !== row.user_id);
            }
            return matchesSearch ? [row, ...prev] : prev;
          });

          setSelectedPeerId((prev) => prev || row.user_id);
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'student_messages' },
        (payload) => {
          const msg = payload.new;
          if (!msg) return;
          if (msg.sender_id !== user.id && msg.recipient_id !== user.id) return;

          setMessages((prev) => {
            if (prev.some((m) => m.id === msg.id)) return prev;
            return [...prev, msg];
          });

          if (msg.recipient_id === user.id && activeTab === 'chat' && selectedPeerId === msg.sender_id) {
            markThreadAsRead(user.id, msg.sender_id);
          } else if (
            msg.recipient_id === user.id &&
            typeof window !== 'undefined' &&
            'Notification' in window &&
            Notification.permission === 'granted' &&
            document.visibilityState !== 'visible'
          ) {
            new Notification('New Message on Hamak Global', { body: msg.body });
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'student_messages' },
        (payload) => {
          const updated = payload.new;
          if (!updated) return;
          setMessages((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
        }
      )
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({
            user_id: user.id,
            display_name: displayName,
            online_at: new Date().toISOString()
          });
        }
      });

    return () => {
      cloudClient.removeChannel(channel);
    };
  }, [user, displayName, peerSearch, activeTab, selectedPeerId, markThreadAsRead]);

  // Mark incoming messages read when opening a chat thread
  useEffect(() => {
    if (user && activeTab === 'chat' && selectedPeerId) {
      const hasUnread = messages.some(
        (m) => m.sender_id === selectedPeerId && m.recipient_id === user.id && !m.read_at
      );
      if (hasUnread) {
        markThreadAsRead(user.id, selectedPeerId);
      }
    }
  }, [user, activeTab, selectedPeerId, messages, markThreadAsRead]);

  const persistStudentProgress = async (updatedProgress, activeUser = user, activeName = studentName) => {
    setSyncStatus('saving');
    if (activeUser) {
      const regName = resolveAuthRegistrationName(activeUser, activeName);
      localStorage.setItem(`hamak_progress_${activeUser.id}`, JSON.stringify(updatedProgress));
      try {
        await cloudClient.from('hamak_progress').upsert(
          {
            user_id: activeUser.id,
            full_name: regName,
            progress_data: updatedProgress,
            updated_at: new Date().toISOString()
          },
          { onConflict: 'user_id' }
        );
      } catch {
        // Silently preserved locally
      }
    } else {
      localStorage.setItem('hamak_guest_progress', JSON.stringify(updatedProgress));
    }
    setTimeout(() => setSyncStatus('saved'), 400);
  };

  useEffect(() => {
    if (activeTab !== 'study' || studyMode !== 'exam') return;
    if (timeLeft <= 0) {
      handleSubmitExam();
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [activeTab, studyMode, timeLeft]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, aiDrawerOpen]);

  useEffect(() => {
    peerChatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, selectedPeerId, activeTab]);

  // Derived Real Student Directory, Online Counts & Real Unread Notifications
  const studentLookup = useMemo(() => {
    const map = {};
    allRegisteredDirectory.forEach((s) => {
      map[s.user_id] = s;
    });
    registeredStudents.forEach((s) => {
      map[s.user_id] = s;
    });
    return map;
  }, [allRegisteredDirectory, registeredStudents]);

  const onlineStudentsCount = useMemo(
    () => allRegisteredDirectory.filter((s) => isStudentCurrentlyOnline(s, livePresenceIds)).length,
    [allRegisteredDirectory, livePresenceIds]
  );

  const visibleStudents = useMemo(() => {
    return registeredStudents.filter((s) => {
      const online = isStudentCurrentlyOnline(s, livePresenceIds);
      if (peerFilter === 'online' && !online) return false;
      if (peerSearch.trim()) {
        const name = getRegisteredName(s).toLowerCase();
        if (!name.includes(peerSearch.trim().toLowerCase())) return false;
      }
      return true;
    });
  }, [registeredStudents, livePresenceIds, peerFilter, peerSearch]);

  const activePeer = useMemo(
    () =>
      registeredStudents.find((s) => s.user_id === selectedPeerId) ||
      allRegisteredDirectory.find((s) => s.user_id === selectedPeerId) ||
      null,
    [registeredStudents, allRegisteredDirectory, selectedPeerId]
  );

  const activePeerMessages = useMemo(() => {
    if (!user || !activePeer) return [];
    return messages.filter(
      (m) =>
        (m.sender_id === user.id && m.recipient_id === activePeer.user_id) ||
        (m.sender_id === activePeer.user_id && m.recipient_id === user.id)
    );
  }, [messages, user, activePeer]);

  // Real incoming notifications derived strictly from incoming `student_messages`
  const incomingNotifications = useMemo(() => {
    if (!user) return [];
    return messages
      .filter((m) => m.recipient_id === user.id)
      .slice()
      .sort((a, b) => new Date(b.sent_at).getTime() - new Date(a.sent_at).getTime())
      .slice(0, 25);
  }, [messages, user]);

  const unreadNotificationsCount = useMemo(
    () => incomingNotifications.filter((m) => !m.read_at).length,
    [incomingNotifications]
  );

  const handleMarkAllNotificationsRead = async () => {
    if (!user) return;
    const nowIso = new Date().toISOString();
    setMessages((prev) =>
      prev.map((m) => (m.recipient_id === user.id && !m.read_at ? { ...m, read_at: nowIso } : m))
    );
    try {
      await cloudClient
        .from('student_messages')
        .update({ read_at: nowIso })
        .eq('recipient_id', user.id)
        .is('read_at', null);
    } catch {
      // Ignore
    }
  };

  const handleSendPeerMessage = async (e) => {
    e.preventDefault();
    setChatError('');
    if (!user) {
      setAuthMode('login');
      setAuthModalOpen(true);
      return;
    }
    const trimmed = peerMessageInput.trim();
    if (!trimmed || !activePeer || sendingMessage) return;

    setSendingMessage(true);
    setPeerMessageInput('');

    try {
      const { data, error } = await cloudClient
        .from('student_messages')
        .insert({
          sender_id: user.id,
          recipient_id: activePeer.user_id,
          body: trimmed
        })
        .select('id, sender_id, recipient_id, body, sent_at, read_at')
        .single();

      if (error) {
        setChatError(error.message || 'Could not send message.');
        setPeerMessageInput(trimmed);
      } else if (data) {
        setMessages((prev) => (prev.some((m) => m.id === data.id) ? prev : [...prev, data]));
        await syncMyPresence(user, studentName, true);
      }
    } catch {
      setChatError('Network error while sending message.');
      setPeerMessageInput(trimmed);
    } finally {
      setSendingMessage(false);
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthInfo('');
    setAuthLoading(true);

    try {
      if (authMode === 'register') {
        const regName = authFullName.trim();
        if (!regName) {
          setAuthError(
            'Please enter your registration name so classmates and certificates display your real name.'
          );
          setAuthLoading(false);
          return;
        }
        const { data, error } = await cloudClient.auth.signUp({
          email: authEmail.trim(),
          password: authPassword,
          options: {
            data: {
              full_name: regName,
              name: regName
            }
          }
        });
        if (error) throw error;

        if (data?.user && data?.session) {
          setUser(data.user);
          setStudentName(regName);
          await persistStudentProgress(progress, data.user, regName);
          await syncMyPresence(data.user, regName, true);
          await fetchRegisteredStudents(data.user.id, '');
          setAuthModalOpen(false);
          setAuthEmail('');
          setAuthPassword('');
          setAuthFullName('');
        } else if (data?.user && !data?.session) {
          setAuthInfo(
            `Account created for ${regName}. Please check your email inbox to confirm your address, then sign in.`
          );
          setAuthMode('login');
          setAuthPassword('');
        }
      } else {
        const { data, error } = await cloudClient.auth.signInWithPassword({
          email: authEmail.trim(),
          password: authPassword
        });
        if (error) throw error;

        if (data?.user) {
          setUser(data.user);
          const regName = await loadStudentProgress(data.user);
          await syncMyPresence(data.user, regName, true);
          await Promise.all([
            fetchRegisteredStudents(data.user.id, ''),
            fetchUserMessages(data.user.id)
          ]);
          setAuthModalOpen(false);
          setAuthEmail('');
          setAuthPassword('');
        }
      }
    } catch (err) {
      setAuthError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    if (user) {
      await syncMyPresence(user, studentName, false);
    }
    await cloudClient.auth.signOut();
    setUser(null);
    setStudentName('');
    setProgress({});
    setRegisteredStudents([]);
    setAllRegisteredDirectory([]);
    setMessages([]);
    setSelectedPeerId(null);
    setLivePresenceIds(new Set());
  };

  const categories = useMemo(() => {
    const unique = Array.from(new Set(SUBJECTS_CATALOG.map((s) => s.category)));
    return ['All', ...unique];
  }, []);

  const filteredSubjects = useMemo(() => {
    return SUBJECTS_CATALOG.filter((subj) => {
      const matchesCat = selectedCategory === 'All' || subj.category === selectedCategory;
      const matchesQuery =
        subj.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        subj.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        subj.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCat && matchesQuery;
    });
  }, [selectedCategory, searchQuery]);

  const completedCount = Object.values(progress).filter((p) => p.passed).length;
  const certificatesList = useMemo(() => {
    return SUBJECTS_CATALOG.filter((s) => progress[s.id]?.passed).map((s) => ({
      subject: s,
      record: progress[s.id]
    }));
  }, [progress]);

  const openSubject = (subject, initialMode = 'notes') => {
    setActiveSubject(subject);
    setStudyMode(initialMode);
    setRevealedStudyQs({});
    setSelectedStudyChoices({});
    setCurrentQuestionIdx(0);
    setSelectedAnswers({});
    setExamResult(null);
    setTimeLeft(2100);
    setActiveTab('study');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStudyChoice = (qIdx, optIdx) => {
    setSelectedStudyChoices((prev) => ({ ...prev, [qIdx]: optIdx }));
    setRevealedStudyQs((prev) => ({ ...prev, [qIdx]: true }));
  };

  const handleSelectOption = (qIndex, optionIndex) => {
    setSelectedAnswers((prev) => ({ ...prev, [qIndex]: optionIndex }));
  };

  const handleSubmitExam = async () => {
    if (!activeSubject) return;
    let correct = 0;
    activeSubject.questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.answer) correct += 1;
    });

    const total = activeSubject.questions.length;
    const percentage = Math.round((correct / total) * 100);
    const passed = percentage >= 70;
    const certId =
      progress[activeSubject.id]?.certificateId ||
      `HG-${activeSubject.id.slice(0, 3).toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`;

    const resultObj = {
      completed: true,
      score: correct,
      total,
      percentage,
      passed,
      completedAt: new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      certificateId: certId
    };

    setExamResult(resultObj);
    setStudyMode('result');

    const prevBest = progress[activeSubject.id]?.percentage || 0;
    if (passed || percentage >= prevBest) {
      const updated = {
        ...progress,
        [activeSubject.id]: passed
          ? resultObj
          : {
              ...(progress[activeSubject.id] || {}),
              ...resultObj,
              passed: Boolean(progress[activeSubject.id]?.passed)
            }
      };
      setProgress(updated);
      await persistStudentProgress(updated);
    }
  };

  const handleSendChat = (e, customPrompt) => {
    if (e) e.preventDefault();
    const text = (customPrompt || chatInput).trim();
    if (!text) return;

    const userMsg = { role: 'user', text };
    const replyText = generateAcademicResponse(text, activeSubject);
    const aiMsg = { role: 'ai', text: replyText };

    setChatMessages((prev) => [...prev, userMsg, aiMsg]);
    if (!customPrompt) setChatInput('');
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-600 selection:text-white">
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #printable-certificate, #printable-certificate * { visibility: visible; }
          #printable-certificate {
            position: fixed;
            left: 0;
            top: 0;
            width: 100%;
            height: 100%;
            margin: 0;
            padding: 24px;
            background: white !important;
            box-shadow: none !important;
          }
          .no-print { display: none !important; }
        }
      `}</style>

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            onClick={() => {
              setActiveTab('catalog');
              setActiveSubject(null);
            }}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-700 flex items-center justify-center text-white shadow-md shadow-indigo-600/20 group-hover:scale-105 transition-transform">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-slate-900 via-indigo-900 to-blue-800 bg-clip-text text-transparent">
                Hamak Global
              </span>
              <span className="hidden sm:block text-[11px] font-medium text-slate-500 -mt-1">
                Academy & Exam Prep
              </span>
            </div>
          </button>

          <nav className="hidden lg:flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200/60">
            <button
              onClick={() => setActiveTab('catalog')}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${
                activeTab === 'catalog' || activeTab === 'study'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              Subjects ({SUBJECTS_CATALOG.length})
            </button>
            <button
              onClick={() => {
                setActiveTab('chat');
                if (user) {
                  fetchRegisteredStudents(user.id, peerSearch);
                  fetchUserMessages(user.id);
                }
              }}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${
                activeTab === 'chat'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              Student Chat
              {user && (
                <span className="px-1.5 py-0.5 text-[11px] rounded-full bg-emerald-100 text-emerald-700 font-bold">
                  {onlineStudentsCount} online
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('certificates')}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${
                activeTab === 'certificates'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Award className="w-4 h-4" />
              Certificates
              {completedCount > 0 && (
                <span className="px-1.5 py-0.5 text-xs rounded-full bg-emerald-100 text-emerald-700 font-bold">
                  {completedCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('tutor')}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${
                activeTab === 'tutor'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Bot className="w-4 h-4" />
              AI Study Tutor
            </button>
          </nav>

          <div className="flex items-center gap-2.5">
            {/* Real Notification Bell & Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifPopoverOpen((prev) => !prev)}
                title="Message Notifications"
                className="relative p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
              >
                <Bell className="w-4 h-4" />
                {user && unreadNotificationsCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-extrabold flex items-center justify-center">
                    {unreadNotificationsCount}
                  </span>
                )}
              </button>

              {notifPopoverOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden">
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                      Notifications {user ? `(${unreadNotificationsCount} unread)` : ''}
                    </span>
                    {user && unreadNotificationsCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllNotificationsRead}
                        className="text-xs font-semibold text-indigo-600 hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {!user ? (
                      <div className="p-6 text-center space-y-2">
                        <p className="text-xs text-slate-600">
                          Sign in to receive real-time message notifications from registered students.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setNotifPopoverOpen(false);
                            setAuthMode('login');
                            setAuthModalOpen(true);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold"
                        >
                          Sign In
                        </button>
                      </div>
                    ) : incomingNotifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-500">
                        No messages received yet.
                      </div>
                    ) : (
                      incomingNotifications.map((msg) => {
                        const sender = studentLookup[msg.sender_id];
                        const senderName = getRegisteredName(sender);
                        const isUnread = !msg.read_at;
                        return (
                          <button
                            key={msg.id}
                            type="button"
                            onClick={() => {
                              setSelectedPeerId(msg.sender_id);
                              markThreadAsRead(user.id, msg.sender_id);
                              setNotifPopoverOpen(false);
                              setActiveTab('chat');
                            }}
                            className={`w-full text-left p-3.5 hover:bg-slate-50 transition-colors flex items-start gap-2.5 ${
                              isUnread ? 'bg-indigo-50/50' : ''
                            }`}
                          >
                            <span
                              className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                                isUnread ? 'bg-indigo-600' : 'bg-slate-300'
                              }`}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-slate-900 truncate">
                                  {senderName}
                                </span>
                                <span className="text-[10px] text-slate-400 shrink-0">
                                  {formatMessageTime(msg.sent_at)}
                                </span>
                              </div>
                              <p className="text-xs text-slate-600 truncate mt-0.5">{msg.body}</p>
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            {user ? (
              <div className="flex items-center gap-2.5">
                <div className="hidden sm:flex flex-col items-end">
                  <span className="text-sm font-bold text-slate-800 leading-tight">
                    {displayName}
                  </span>
                  <span className="text-[11px] text-emerald-600 font-medium flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    {syncStatus === 'saving' ? 'Saving progress...' : 'Online • Synced'}
                  </span>
                </div>
                <div className="w-9 h-9 rounded-full bg-indigo-100 border border-indigo-200 text-indigo-700 font-bold flex items-center justify-center text-sm">
                  {displayName.charAt(0).toUpperCase()}
                </div>
                <button
                  onClick={handleSignOut}
                  title="Sign Out"
                  className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError('');
                    setAuthInfo('');
                    setAuthModalOpen(true);
                  }}
                  className="px-3.5 py-2 text-sm font-semibold text-slate-700 hover:text-indigo-700 transition-colors"
                >
                  Sign In
                </button>
                <button
                  onClick={() => {
                    setAuthMode('register');
                    setAuthError('');
                    setAuthInfo('');
                    setAuthModalOpen(true);
                  }}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm shadow-indigo-600/20 transition-all"
                >
                  Register Free
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile / Tablet Secondary Nav Bar */}
        <div className="flex lg:hidden items-center gap-1.5 px-4 pb-2.5 overflow-x-auto border-t border-slate-100 pt-2">
          <button
            onClick={() => setActiveTab('catalog')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
              activeTab === 'catalog' || activeTab === 'study'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            Subjects ({SUBJECTS_CATALOG.length})
          </button>
          <button
            onClick={() => {
              setActiveTab('chat');
              if (user) {
                fetchRegisteredStudents(user.id, peerSearch);
                fetchUserMessages(user.id);
              }
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'chat'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            Student Chat {user ? `(${onlineStudentsCount} online)` : ''}
          </button>
          <button
            onClick={() => setActiveTab('certificates')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
              activeTab === 'certificates'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            Certificates ({completedCount})
          </button>
          <button
            onClick={() => setActiveTab('tutor')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
              activeTab === 'tutor'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            AI Tutor
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* TAB 1: SUBJECT CATALOG */}
        {activeTab === 'catalog' && (
          <div className="space-y-8">
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-950 text-white p-8 sm:p-10 shadow-xl">
              <div className="relative z-10 grid lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-8 space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-indigo-200 text-xs font-semibold">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    {SUBJECTS_CATALOG.length} Subjects • 10 Study Qs & 30 Derived Exam Qs Each
                  </div>
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                    Master Every Subject. <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-indigo-300">
                      Ace Every Examination.
                    </span>
                  </h1>
                  <p className="text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
                    Study structured lessons and 10 study questions per subject, sit 30-question exams derived directly from what you study, chat live with registered classmates, and earn certificates.
                  </p>
                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    {!user && (
                      <button
                        onClick={() => {
                          setAuthMode('register');
                          setAuthError('');
                          setAuthInfo('');
                          setAuthModalOpen(true);
                        }}
                        className="px-5 py-3 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-bold text-sm shadow-lg transition-all flex items-center gap-2"
                      >
                        Create Student Account <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => setActiveTab('chat')}
                      className="px-5 py-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-300/30 text-emerald-100 font-semibold text-sm transition-all flex items-center gap-2"
                    >
                      <MessageSquare className="w-4 h-4 text-emerald-300" />
                      Student Chat {user ? `(${onlineStudentsCount} Online)` : ''}
                    </button>
                    <button
                      onClick={() => setActiveTab('tutor')}
                      className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm transition-all flex items-center gap-2"
                    >
                      <Bot className="w-4 h-4 text-cyan-300" /> Ask AI Study Tutor
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-4 bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-200">
                      Your Academic Dashboard
                    </span>
                    <Trophy className="w-5 h-5 text-amber-300" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-slate-900/50 rounded-xl p-3.5 border border-white/10">
                      <div className="text-2xl font-extrabold text-white">
                        {completedCount}/{SUBJECTS_CATALOG.length}
                      </div>
                      <div className="text-xs text-slate-300 mt-0.5">Subjects Passed</div>
                    </div>
                    <div className="bg-slate-900/50 rounded-xl p-3.5 border border-white/10">
                      <div className="text-2xl font-extrabold text-amber-300">
                        {certificatesList.length}
                      </div>
                      <div className="text-xs text-slate-300 mt-0.5">Certificates Earned</div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
                      selectedCategory === cat
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'bg-white text-slate-600 border border-slate-200 hover:border-indigo-300 hover:text-indigo-700'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="relative min-w-[270px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search subjects..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </section>

            <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSubjects.map((subject) => {
                const record = progress[subject.id];
                const isPassed = record?.passed;

                return (
                  <div
                    key={subject.id}
                    className="group bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-indigo-200 transition-all duration-300 flex flex-col justify-between overflow-hidden"
                  >
                    <div>
                      <div className={`h-2 w-full bg-gradient-to-r ${subject.color}`} />
                      <div className="p-6">
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span
                            className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${subject.badgeBg}`}
                          >
                            {subject.category}
                          </span>
                          {isPassed ? (
                            <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Certified ({record.percentage}%)
                            </span>
                          ) : (
                            <span className="text-xs font-medium text-slate-400 flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" /> {subject.duration}
                            </span>
                          )}
                        </div>

                        <h3 className="text-xl font-bold text-slate-900 group-hover:text-indigo-700 transition-colors">
                          {subject.title}
                        </h3>
                        <p className="text-sm text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                          {subject.description}
                        </p>

                        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                          <span>{subject.studyQuestions.length} Study Qs</span>
                          <span>{subject.questions.length} Exam Qs</span>
                        </div>
                      </div>
                    </div>

                    <div className="px-6 pb-6 pt-1 flex items-center gap-2">
                      <button
                        onClick={() => openSubject(subject, 'notes')}
                        className="flex-1 py-2.5 px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs sm:text-sm transition-colors flex items-center justify-center gap-1.5"
                      >
                        <BookOpen className="w-4 h-4" /> Study
                      </button>
                      <button
                        onClick={() => openSubject(subject, 'study-qs')}
                        className="flex-1 py-2.5 px-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-xs sm:text-sm transition-colors flex items-center justify-center gap-1.5"
                      >
                        10 Qs
                      </button>
                      <button
                        onClick={() => openSubject(subject, 'exam')}
                        className="flex-1 py-2.5 px-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs sm:text-sm shadow-sm transition-colors flex items-center justify-center gap-1.5"
                      >
                        <Target className="w-4 h-4" /> 30-Q Exam
                      </button>
                    </div>
                  </div>
                );
              })}
            </section>
          </div>
        )}

        {/* TAB 2: STUDY NOTES, 10 STUDY QUESTIONS, 30-QUESTION EXAM & CERTIFICATE */}
        {activeTab === 'study' && activeSubject && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <button
                onClick={() => setActiveTab('catalog')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-indigo-700"
              >
                <ArrowLeft className="w-4 h-4" /> All Subjects
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setStudyMode('notes')}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                    studyMode === 'notes'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  1. Study Notes
                </button>
                <button
                  onClick={() => setStudyMode('study-qs')}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                    studyMode === 'study-qs'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  2. Study Questions ({activeSubject.studyQuestions.length})
                </button>
                <button
                  onClick={() => {
                    setStudyMode('exam');
                    setCurrentQuestionIdx(0);
                    setSelectedAnswers({});
                    setTimeLeft(2100);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                    studyMode === 'exam'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  3. Exam ({activeSubject.questions.length} Qs)
                </button>
              </div>
            </div>

            {studyMode === 'notes' && (
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                <div className={`bg-gradient-to-r ${activeSubject.color} p-8 text-white`}>
                  <span className="text-xs font-bold uppercase tracking-wider bg-white/20 px-3 py-1 rounded-full">
                    {activeSubject.category} • {activeSubject.level}
                  </span>
                  <h2 className="text-3xl font-extrabold mt-3">{activeSubject.title}</h2>
                  <p className="text-white/90 mt-2 max-w-2xl">{activeSubject.description}</p>
                </div>

                <div className="p-6 sm:p-8 space-y-6">
                  {activeSubject.lessons.map((lesson, idx) => (
                    <div
                      key={idx}
                      className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <h3 className="text-lg font-bold text-slate-900">{lesson.title}</h3>
                      </div>
                      <p className="text-slate-700 leading-relaxed text-sm sm:text-base pl-9">
                        {lesson.content}
                      </p>
                    </div>
                  ))}

                  <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100">
                    <button
                      onClick={() => setStudyMode('study-qs')}
                      className="w-full sm:w-auto px-5 py-3 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-sm flex items-center justify-center gap-2"
                    >
                      Practice {activeSubject.studyQuestions.length} Study Questions{' '}
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => {
                        setStudyMode('exam');
                        setCurrentQuestionIdx(0);
                        setSelectedAnswers({});
                        setTimeLeft(2100);
                      }}
                      className="w-full sm:w-auto px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md flex items-center justify-center gap-2"
                    >
                      Take {activeSubject.questions.length}-Question Exam{' '}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {studyMode === 'study-qs' && (
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
                  <div>
                    <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                      {activeSubject.title} • Study Practice
                    </span>
                    <h2 className="text-2xl font-extrabold text-slate-900">
                      {activeSubject.studyQuestions.length} Study Questions
                    </h2>
                  </div>
                  <button
                    onClick={() => {
                      setStudyMode('exam');
                      setCurrentQuestionIdx(0);
                      setSelectedAnswers({});
                      setTimeLeft(2100);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold flex items-center gap-2"
                  >
                    Proceed to 30-Q Exam <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-5">
                  {activeSubject.studyQuestions.map((sq, idx) => {
                    const chosen = selectedStudyChoices[idx];
                    const isRevealed = Boolean(revealedStudyQs[idx]);
                    const correctOpt = sq.options[sq.answer];

                    return (
                      <div
                        key={idx}
                        className="p-5 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p className="font-bold text-slate-900 text-sm sm:text-base">
                            Study Q{idx + 1}: {sq.q}
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedStudyQs((prev) => ({ ...prev, [idx]: !prev[idx] }))
                            }
                            className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-1 shrink-0"
                          >
                            {isRevealed ? (
                              <EyeOff className="w-3.5 h-3.5" />
                            ) : (
                              <Eye className="w-3.5 h-3.5" />
                            )}
                            {isRevealed ? 'Hide' : 'Show Answer'}
                          </button>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-2">
                          {sq.options.map((opt, optIdx) => {
                            const isPicked = chosen === optIdx;
                            const isRight = optIdx === sq.answer;
                            let btnClass =
                              'bg-white border-slate-200 text-slate-700 hover:border-indigo-300';
                            if (isRevealed && isRight) {
                              btnClass =
                                'bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold';
                            } else if (isPicked && !isRight) {
                              btnClass = 'bg-rose-50 border-rose-400 text-rose-900';
                            }

                            return (
                              <button
                                key={optIdx}
                                type="button"
                                onClick={() => handleStudyChoice(idx, optIdx)}
                                className={`text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-all ${btnClass}`}
                              >
                                <span className="font-bold mr-2">
                                  {String.fromCharCode(65 + optIdx)}.
                                </span>
                                {opt}
                              </button>
                            );
                          })}
                        </div>

                        {isRevealed && (
                          <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-700">
                            <span className="font-bold text-emerald-700">
                              Answer: {correctOpt}
                            </span>{' '}
                            — {sq.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {studyMode === 'exam' && (
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                      {activeSubject.title} • Derived from Study Notes & Questions
                    </span>
                    <h2 className="text-xl font-extrabold text-slate-900">
                      Exam Question {currentQuestionIdx + 1} of {activeSubject.questions.length}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 font-mono font-bold text-sm">
                    <Clock className="w-4 h-4" /> {formatTime(timeLeft)}
                  </div>
                </div>

                <div className="grid grid-cols-10 sm:grid-cols-15 gap-1.5">
                  {activeSubject.questions.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setCurrentQuestionIdx(i)}
                      className={`h-7 rounded-md text-xs font-bold transition-all ${
                        i === currentQuestionIdx
                          ? 'bg-indigo-600 text-white'
                          : selectedAnswers[i] !== undefined
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>

                {(() => {
                  const qObj = activeSubject.questions[currentQuestionIdx];
                  return (
                    <div className="space-y-4 py-2">
                      <p className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
                        {qObj.q}
                      </p>

                      <div className="space-y-3">
                        {qObj.options.map((opt, optIdx) => {
                          const isSelected = selectedAnswers[currentQuestionIdx] === optIdx;
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() => handleSelectOption(currentQuestionIdx, optIdx)}
                              className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center gap-3.5 ${
                                isSelected
                                  ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950 font-semibold'
                                  : 'border-slate-200 hover:border-indigo-300 bg-white text-slate-700'
                              }`}
                            >
                              <span
                                className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold shrink-0 ${
                                  isSelected
                                    ? 'bg-indigo-600 text-white'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {String.fromCharCode(65 + optIdx)}
                              </span>
                              <span>{opt}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    disabled={currentQuestionIdx === 0}
                    onClick={() => setCurrentQuestionIdx((p) => p - 1)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-sm disabled:opacity-40"
                  >
                    Previous
                  </button>

                  {currentQuestionIdx < activeSubject.questions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setCurrentQuestionIdx((p) => p + 1)}
                      className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm flex items-center gap-2"
                    >
                      Next Question <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSubmitExam}
                      className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md flex items-center gap-2"
                    >
                      Submit 30-Q Exam <CheckCircle2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {studyMode === 'result' && examResult && (
              <div className="space-y-8">
                <div
                  className={`rounded-3xl p-8 text-center border shadow-sm ${
                    examResult.passed
                      ? 'bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 border-emerald-200'
                      : 'bg-amber-50 border-amber-200'
                  }`}
                >
                  <div
                    className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center mb-4 ${
                      examResult.passed
                        ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                        : 'bg-amber-500 text-white'
                    }`}
                  >
                    {examResult.passed ? (
                      <Trophy className="w-8 h-8" />
                    ) : (
                      <RefreshCw className="w-8 h-8" />
                    )}
                  </div>

                  {examResult.passed ? (
                    <>
                      <span className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold uppercase tracking-wider mb-2">
                        Examination Passed • Distinction Achieved
                      </span>
                      <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
                        Congratulations, {displayName}!
                      </h2>
                      <p className="text-slate-700 max-w-xl mx-auto mt-2 text-base">
                        You scored{' '}
                        <strong>
                          {examResult.score}/{examResult.total} ({examResult.percentage}%)
                        </strong>{' '}
                        in <strong>{activeSubject.title}</strong>.
                      </p>
                    </>
                  ) : (
                    <>
                      <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                        Keep Going, {displayName}!
                      </h2>
                      <p className="text-slate-700 max-w-xl mx-auto mt-2">
                        You scored{' '}
                        <strong>
                          {examResult.score}/{examResult.total} ({examResult.percentage}%)
                        </strong>
                        . A score of <strong>70% or higher</strong> is required for your certificate.
                      </p>
                      <button
                        onClick={() => {
                          setStudyMode('exam');
                          setCurrentQuestionIdx(0);
                          setSelectedAnswers({});
                          setTimeLeft(2100);
                        }}
                        className="mt-5 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm"
                      >
                        Retake {activeSubject.title} Exam
                      </button>
                    </>
                  )}
                </div>

                {examResult.passed && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between no-print">
                      <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                        <Award className="w-5 h-5 text-indigo-600" /> Official Credential Preview
                      </h3>
                      <button
                        onClick={() => window.print()}
                        className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold flex items-center gap-2 shadow-sm"
                      >
                        <Printer className="w-4 h-4" /> Print / Save as PDF
                      </button>
                    </div>

                    <div
                      id="printable-certificate"
                      className="bg-white border-[10px] border-double border-indigo-900/90 rounded-2xl p-8 sm:p-12 shadow-xl relative overflow-hidden text-center"
                    >
                      <div className="relative z-10 space-y-5">
                        <div className="flex items-center justify-center gap-2 text-indigo-900">
                          <GraduationCap className="w-9 h-9" />
                          <span className="text-2xl font-black tracking-widest uppercase">
                            Hamak Global Academy
                          </span>
                        </div>

                        <div className="text-xs font-bold uppercase tracking-[0.25em] text-amber-700">
                          Certificate of Academic Mastery
                        </div>

                        <p className="text-slate-600 text-sm">This is to proudly certify that</p>

                        <div className="text-3xl sm:text-5xl font-serif font-bold text-slate-900 border-b-2 border-slate-200 pb-3 max-w-xl mx-auto">
                          {displayName}
                        </div>

                        <p className="text-slate-600 text-sm max-w-lg mx-auto leading-relaxed">
                          has completed the curriculum and passed the 30-question examination in
                        </p>

                        <div className="text-2xl sm:text-3xl font-extrabold text-indigo-800">
                          {activeSubject.title}
                        </div>

                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                          <ShieldCheck className="w-4 h-4" /> Score: {examResult.score}/
                          {examResult.total} ({examResult.percentage}%)
                        </div>

                        <div className="pt-8 grid grid-cols-3 gap-4 items-end text-xs text-slate-500 max-w-2xl mx-auto">
                          <div className="text-left">
                            <div className="font-bold text-slate-800">{examResult.completedAt}</div>
                            <div className="border-t border-slate-300 mt-1 pt-1">Date Issued</div>
                          </div>

                          <div className="flex flex-col items-center">
                            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-white flex items-center justify-center shadow-md">
                              <Award className="w-8 h-8" />
                            </div>
                            <span className="mt-1 font-mono text-[10px] text-slate-500">
                              ID: {examResult.certificateId}
                            </span>
                          </div>

                          <div className="text-right">
                            <div className="font-serif italic text-base font-bold text-indigo-950">
                              Academic Senate
                            </div>
                            <div className="border-t border-slate-300 mt-1 pt-1">
                              Hamak Global Board
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: REAL REGISTERED STUDENT CHAT (NO DEMO OR MOCK DATA) */}
        {activeTab === 'chat' && (
          <>
            {!user ? (
              <div className="max-w-lg mx-auto bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-4 shadow-sm">
                <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
                  <Users className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-extrabold text-slate-900">
                  Sign In to Join Student Chat
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Only real registered students appear in Student Chat with their registration names. Create a free account or sign in to search classmates, see who is online, check last-seen timestamps, and chat live.
                </p>
                <div className="pt-2 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('login');
                      setAuthError('');
                      setAuthInfo('');
                      setAuthModalOpen(true);
                    }}
                    className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-800 font-bold text-sm hover:bg-slate-50"
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('register');
                      setAuthError('');
                      setAuthInfo('');
                      setAuthModalOpen(true);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-sm"
                  >
                    Register Free
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid lg:grid-cols-12 gap-6 h-[74vh] min-h-[540px]">
                {/* Left Sidebar: Real Registered Students, Registration Names, Online Status & Last Seen */}
                <aside className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
                  <div className="p-4 border-b border-slate-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="font-extrabold text-slate-900 text-base">
                        Registered Students
                      </h2>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {onlineStudentsCount} Online
                        </span>
                        <button
                          type="button"
                          onClick={() => fetchRegisteredStudents(user.id, peerSearch)}
                          title="Refresh registered students"
                          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                        >
                          <RefreshCw
                            className={`w-3.5 h-3.5 ${loadingDirectory ? 'animate-spin' : ''}`}
                          />
                        </button>
                      </div>
                    </div>

                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={peerSearch}
                        onChange={(e) => setPeerSearch(e.target.value)}
                        placeholder="Search by registration name..."
                        className="w-full pl-8 pr-7 py-1.5 rounded-xl bg-slate-100 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      {peerSearch && (
                        <button
                          type="button"
                          onClick={() => setPeerSearch('')}
                          aria-label="Clear search"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setPeerFilter('all')}
                        className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                          peerFilter === 'all'
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        All ({allRegisteredDirectory.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setPeerFilter('online')}
                        className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                          peerFilter === 'online'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        Online ({onlineStudentsCount})
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
                    {visibleStudents.length === 0 ? (
                      <div className="p-8 text-center text-xs text-slate-500 space-y-2">
                        <p className="font-semibold text-slate-700">
                          {peerSearch.trim()
                            ? `No registered student matching "${peerSearch.trim()}".`
                            : allRegisteredDirectory.length === 0
                            ? 'No other registered students found yet.'
                            : 'No students are currently online.'}
                        </p>
                        <p>
                          Every student who creates an account and confirms their registration appears here with their registration name.
                        </p>
                      </div>
                    ) : (
                      visibleStudents.map((peer) => {
                        const isSelected = activePeer?.user_id === peer.user_id;
                        const online = isStudentCurrentlyOnline(peer, livePresenceIds);
                        const peerName = getRegisteredName(peer);

                        const threadMsgs = messages.filter(
                          (m) =>
                            (m.sender_id === user.id && m.recipient_id === peer.user_id) ||
                            (m.sender_id === peer.user_id && m.recipient_id === user.id)
                        );
                        const lastMsg = threadMsgs[threadMsgs.length - 1];
                        const peerUnread = threadMsgs.filter(
                          (m) => m.sender_id === peer.user_id && m.recipient_id === user.id && !m.read_at
                        ).length;

                        return (
                          <button
                            key={peer.user_id}
                            type="button"
                            onClick={() => setSelectedPeerId(peer.user_id)}
                            className={`w-full text-left p-4 transition-colors flex items-start gap-3 ${
                              isSelected ? 'bg-indigo-50/80' : 'hover:bg-slate-50'
                            }`}
                          >
                            <div className="relative shrink-0">
                              <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-sm">
                                {peerName.charAt(0).toUpperCase()}
                              </div>
                              <span
                                className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white ${
                                  online ? 'bg-emerald-500' : 'bg-slate-400'
                                }`}
                              />
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-sm text-slate-900 truncate">
                                  {peerName}
                                </span>
                                {peerUnread > 0 && (
                                  <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-extrabold">
                                    {peerUnread}
                                  </span>
                                )}
                              </div>

                              <div className="text-[11px] font-medium flex items-center gap-1 mt-0.5">
                                {online ? (
                                  <span className="text-emerald-600 font-semibold">Online now</span>
                                ) : (
                                  <span className="text-slate-500">
                                    {formatLastSeen(peer.last_seen_at, false)}
                                  </span>
                                )}
                              </div>

                              {lastMsg && (
                                <p className="text-xs text-slate-500 truncate mt-1">
                                  {lastMsg.body} • {formatMessageTime(lastMsg.sent_at)}
                                </p>
                              )}
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </aside>

                {/* Right Pane: Active Real Conversation & Sent Timestamps */}
                <section className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
                  {!activePeer ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-slate-500">
                      <MessageSquare className="w-10 h-10 text-slate-300 mb-3" />
                      <h3 className="text-base font-bold text-slate-800">
                        Select a Registered Student
                      </h3>
                      <p className="text-xs max-w-sm mt-1">
                        Choose any registered student from the list to see their online status, last-seen time, and send real-time messages.
                      </p>
                    </div>
                  ) : (
                    <>
                      {(() => {
                        const peerOnline = isStudentCurrentlyOnline(activePeer, livePresenceIds);
                        const peerName = getRegisteredName(activePeer);
                        return (
                          <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <div className="relative">
                                <div className="w-10 h-10 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center">
                                  {peerName.charAt(0).toUpperCase()}
                                </div>
                                <span
                                  className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white ${
                                    peerOnline ? 'bg-emerald-500' : 'bg-slate-400'
                                  }`}
                                />
                              </div>
                              <div>
                                <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">
                                  {peerName}
                                </h3>
                                <p className="text-xs text-slate-600 flex items-center gap-1.5">
                                  <Circle
                                    className={`w-2.5 h-2.5 fill-current ${
                                      peerOnline ? 'text-emerald-500' : 'text-slate-400'
                                    }`}
                                  />
                                  <span>{formatLastSeen(activePeer.last_seen_at, peerOnline)}</span>
                                </p>
                              </div>
                            </div>
                          </div>
                        );
                      })()}

                      {chatError && (
                        <div className="px-5 py-2 bg-rose-50 border-b border-rose-200 text-rose-700 text-xs font-medium">
                          {chatError}
                        </div>
                      )}

                      <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/40">
                        {activePeerMessages.length === 0 ? (
                          <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 p-6">
                            <MessageSquare className="w-8 h-8 text-slate-300 mb-2" />
                            <p className="text-sm font-semibold text-slate-700">
                              No messages yet with {getRegisteredName(activePeer)}
                            </p>
                            <p className="text-xs mt-1">
                              Send a message below—every message records the exact timestamp it was sent.
                            </p>
                          </div>
                        ) : (
                          activePeerMessages.map((msg) => {
                            const isMine = msg.sender_id === user.id;
                            return (
                              <div
                                key={msg.id}
                                className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                              >
                                <div
                                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-xs ${
                                    isMine
                                      ? 'bg-indigo-600 text-white rounded-br-none'
                                      : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
                                  }`}
                                >
                                  <p>{msg.body}</p>
                                </div>
                                <span
                                  title={`Sent ${formatFullSentStamp(msg.sent_at)}`}
                                  className="text-[11px] text-slate-400 mt-1 px-1 flex items-center gap-1"
                                >
                                  Sent at {formatMessageTime(msg.sent_at)}
                                  {isMine && (
                                    <CheckCheck
                                      className={`w-3.5 h-3.5 ${
                                        msg.read_at ? 'text-emerald-500' : 'text-slate-400'
                                      }`}
                                    />
                                  )}
                                </span>
                              </div>
                            );
                          })
                        )}
                        <div ref={peerChatEndRef} />
                      </div>

                      <form
                        onSubmit={handleSendPeerMessage}
                        className="p-4 border-t border-slate-200 bg-white flex items-center gap-3"
                      >
                        <input
                          type="text"
                          value={peerMessageInput}
                          onChange={(e) => setPeerMessageInput(e.target.value)}
                          placeholder={`Message ${getRegisteredName(activePeer)}...`}
                          className="flex-1 px-4 py-3 rounded-xl bg-slate-100 border border-transparent focus:bg-white focus:border-indigo-500 focus:outline-none text-sm"
                        />
                        <button
                          type="submit"
                          disabled={sendingMessage || !peerMessageInput.trim()}
                          className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-sm flex items-center gap-2"
                        >
                          Send <Send className="w-4 h-4" />
                        </button>
                      </form>
                    </>
                  )}
                </section>
              </div>
            )}
          </>
        )}

        {/* TAB 4: CERTIFICATES */}
        {activeTab === 'certificates' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">Your Earned Certificates</h2>
              <p className="text-sm text-slate-600">
                Score 70% or higher on any 30-question subject exam to earn a certificate.
              </p>
            </div>

            {certificatesList.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
                  <Award className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">No Certificates Earned Yet</h3>
                <button
                  onClick={() => setActiveTab('catalog')}
                  className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm"
                >
                  Browse All {SUBJECTS_CATALOG.length} Subjects
                </button>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {certificatesList.map(({ subject, record }) => (
                  <div
                    key={subject.id}
                    className="bg-white rounded-2xl border-2 border-indigo-100 p-6 shadow-sm flex flex-col justify-between gap-4"
                  >
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                        Verified • {record.percentage}% Score
                      </span>
                      <h3 className="text-xl font-extrabold text-slate-900 mt-2">{subject.title}</h3>
                      <p className="text-xs text-slate-500 mt-1">
                        Issued to <strong>{displayName}</strong> on {record.completedAt}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setActiveSubject(subject);
                        setExamResult(record);
                        setStudyMode('result');
                        setActiveTab('study');
                      }}
                      className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm flex items-center justify-center gap-2"
                    >
                      <Printer className="w-4 h-4" /> View & Print Certificate
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: AI STUDY TUTOR */}
        {activeTab === 'tutor' && (
          <div className="max-w-4xl mx-auto bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[72vh]">
            <div className="bg-gradient-to-r from-indigo-700 to-blue-700 p-5 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
                  <Bot className="w-6 h-6 text-cyan-200" />
                </div>
                <div>
                  <h2 className="font-bold text-lg leading-tight">Hamak AI Study Tutor</h2>
                  <p className="text-xs text-indigo-100">
                    Universal Concepts, Subject Study Notes & Exam Help
                  </p>
                </div>
              </div>
            </div>

            <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex gap-2 overflow-x-auto">
              {[
                'What is English?',
                'What is 25% of 800?',
                'Simple interest on 5000 at 8% for 3 years',
                'How many study and exam questions are in each subject?'
              ].map((sample, i) => (
                <button
                  key={i}
                  onClick={() => handleSendChat(null, sample)}
                  className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white border border-slate-200 text-slate-700 hover:border-indigo-400 hover:text-indigo-700 whitespace-nowrap"
                >
                  {sample}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {chatMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                      msg.role === 'user'
                        ? 'bg-indigo-600 text-white rounded-br-none'
                        : 'bg-slate-100 text-slate-800 rounded-bl-none border border-slate-200/70'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            <form
              onSubmit={handleSendChat}
              className="p-4 border-t border-slate-200 bg-white flex items-center gap-3"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask 'what is english', any subject topic, or a calculation..."
                className="flex-1 px-4 py-3 rounded-xl bg-slate-100 border border-transparent focus:bg-white focus:border-indigo-500 focus:outline-none text-sm"
              />
              <button
                type="submit"
                className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm flex items-center gap-2"
              >
                Send <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </main>

      {/* Floating Quick AI Tutor Button */}
      {activeTab !== 'tutor' && (
        <div className="fixed bottom-5 right-5 z-40 no-print">
          {aiDrawerOpen ? (
            <div className="w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col h-[440px]">
              <div className="bg-indigo-700 text-white px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <Bot className="w-4 h-4 text-cyan-300" /> Hamak AI Study Assistant
                </div>
                <button
                  onClick={() => setAiDrawerOpen(false)}
                  className="text-white/80 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-xs">
                {chatMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-xl px-3 py-2 leading-relaxed whitespace-pre-line ${
                        msg.role === 'user'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-800'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>
              <form onSubmit={handleSendChat} className="p-2.5 border-t border-slate-200 flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask a study question..."
                  className="flex-1 px-3 py-2 rounded-lg bg-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  className="p-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          ) : (
            <button
              onClick={() => setAiDrawerOpen(true)}
              className="px-4 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 flex items-center gap-2 transition-transform hover:scale-105"
            >
              <Bot className="w-5 h-5 text-cyan-200" />
              <span>Ask AI Tutor</span>
            </button>
          )}
        </div>
      )}

      {/* Student Registration / Sign-In Modal */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative">
            <button
              onClick={() => setAuthModalOpen(false)}
              className="absolute right-5 top-5 text-slate-400 hover:text-slate-700"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-slate-900">
                  {authMode === 'register' ? 'Create Student Account' : 'Welcome Back'}
                </h3>
                <p className="text-xs text-slate-500">
                  Your registration name appears in Student Chat & on Certificates
                </p>
              </div>
            </div>

            {authError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {authError}
              </div>
            )}

            {authInfo && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
                {authInfo}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authMode === 'register' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Full Registration Name (Displayed to Classmates & on Certificates)
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={authFullName}
                      onChange={(e) => setAuthFullName(e.target.value)}
                      placeholder="Enter your full registration name"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="student@example.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md transition-all disabled:opacity-60"
              >
                {authLoading
                  ? 'Please wait...'
                  : authMode === 'register'
                  ? 'Register & Save Progress'
                  : 'Sign In to Account'}
              </button>
            </form>

            <div className="mt-5 text-center text-xs text-slate-600">
              {authMode === 'register' ? (
                <>
                  Already have a student account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('login');
                      setAuthError('');
                      setAuthInfo('');
                    }}
                    className="font-bold text-indigo-600 hover:underline"
                  >
                    Sign In
                  </button>
                </>
              ) : (
                <>
                  New to Hamak Global?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('register');
                      setAuthError('');
                      setAuthInfo('');
                    }}
                    className="font-bold text-indigo-600 hover:underline"
                  >
                    Register Free
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
