"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ArrowLeft,
  BookOpenText,
  GripVertical,
  Loader2,
  NotebookPen,
  Clock,
} from "lucide-react";
import { StudyBeeNavbar } from "@/components/layout/StudyBeeNavbar";
import { HoneycombPattern } from "@/components/ui/honeycomb-pattern";
import { ReadingTestResultSummary } from "./ReadingTestResultSummary";
import {
  getReadingTestDetail,
  startReadingAttempt,
  submitReadingAttempt,
  getReadingAttemptResult,
} from "@/lib/reading";
import type {
  ReadingTestDetail,
  ReadingPassageDetail,
  ReadingQuestionWithOptions,
  ReadingAttemptResult,
  UserReadingAnswer,
  ReadingQuestionAnswer,
  ReadingPassageSection,
  Tool,
  Annotation,
  SelectionPopup,
  AnnotationPopup,
} from "@/lib/reading.types";
import { supabase } from "@/lib/supabase";
import { DICTIONARY, type DictionaryEntry } from "@/lib/reading.dictionary";
import { QuestionCard, ReviewQuestionCard } from "./QuestionCard";
import { PassageContent } from "./PassageContent";
import {
  ToolSidebar,
  NotesPanel,
  NoteComposerPopup,
  AnnotationActionsPopup,
  DictionaryPanel,
  SelectionMenuPopup,
} from "./WorkspaceTools";

type DictionaryPanelState = DictionaryEntry;


export function ReadingTestPracticePage({ slug }: { slug: string }) {
  const router = useRouter();
  const panelsRef = useRef<HTMLDivElement>(null);
  const passageRef = useRef<HTMLDivElement>(null);
  const questionRefs = useRef(new Map<string, HTMLDivElement>());
  
  const [test, setTest] = useState<ReadingTestDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [loadingAuth, setLoadingAuth] = useState(true);
  
  const [activePassageIndex, setActivePassageIndex] = useState(0);
  const [passageWidth, setPassageWidth] = useState(50);
  const [activeTool, setActiveTool] = useState<Tool | null>(null);
  const [notesOpen, setNotesOpen] = useState(false);
  const [annotations, setAnnotations] = useState<Record<string, Annotation[]>>({});
  
  const [noteDraft, setNoteDraft] = useState("");
  const [noteComposer, setNoteComposer] = useState<SelectionPopup | null>(null);
  const [annotationPopup, setAnnotationPopup] = useState<AnnotationPopup | null>(null);
  const [dictionaryPopup, setDictionaryPopup] = useState<DictionaryPanelState | null>(null);
  const [savedWords, setSavedWords] = useState<string[]>([]);
  
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [attemptIds, setAttemptIds] = useState<Record<string, string>>({}); // Mapping passageId -> attemptId
  const [submitting, setSubmitting] = useState(false);
  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null);
  const [selectionMenu, setSelectionMenu] = useState<SelectionPopup | null>(null);
  const [viewMode, setViewMode] = useState<"practice" | "summary" | "review">("practice");
  const [attemptResults, setAttemptResults] = useState<ReadingAttemptResult[]>([]);
  const [filterIncorrectOnly, setFilterIncorrectOnly] = useState(false);
  const [highlightedSectionId, setHighlightedSectionId] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<"passage" | "questions">("passage");
  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  const activePassage = test?.passages[activePassageIndex] || null;
  const activeAnnotations = activePassage ? (annotations[activePassage.id] || []) : [];

  const answersRef = useRef(answers);
  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  // List of all questions in sequential order
  const allQuestions = useMemo(() => {
    if (!test) return [];
    return test.passages.flatMap((p, pIdx) =>
      p.reading_questions.map((q) => ({
        ...q,
        passageIndex: pIdx,
        passageNumber: p.passage_number,
      }))
    );
  }, [test]);

  const totalQuestions = allQuestions.length;

  const userAnswersMap = useMemo(() => {
    const map = new Map<string, any>();
    attemptResults.forEach((res) => {
      res.user_reading_answers.forEach((ans) => {
        map.set(ans.question_id, ans);
      });
    });
    return map;
  }, [attemptResults]);

  const correctCount = useMemo(() => {
    return attemptResults.reduce((acc, res) => acc + res.correct_count, 0);
  }, [attemptResults]);

  const skippedCount = useMemo(() => {
    let count = 0;
    attemptResults.forEach((res) => {
      count += res.user_reading_answers.filter(
        (ans) => !ans.user_answer || ans.user_answer.trim() === ""
      ).length;
    });
    return count;
  }, [attemptResults]);

  const incorrectCount = totalQuestions - correctCount - skippedCount;

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [nextTest, sessionResult] = await Promise.all([
          getReadingTestDetail(slug),
          supabase.auth.getSession(),
        ]);
        if (!active) return;
        setTest(nextTest);
        setUserEmail(sessionResult.data.session?.user.email ?? "");
        
        if (!nextTest) {
          setError("Không tìm thấy bài Full Test này.");
        } else {
          // Initialize empty annotations map
          const initialAnnotations: Record<string, Annotation[]> = {};
          nextTest.passages.forEach((p) => {
            if (typeof window !== "undefined") {
              const stored = window.localStorage.getItem(`studybee:reading:annotations:${p.slug}`);
              initialAnnotations[p.id] = stored ? (JSON.parse(stored) as Annotation[]) : [];
            } else {
              initialAnnotations[p.id] = [];
            }
          });
          setAnnotations(initialAnnotations);

          // Initialize saved words
          if (typeof window !== "undefined") {
            const stored = window.localStorage.getItem("studybee:reading:saved-words");
            setSavedWords(stored ? (JSON.parse(stored) as string[]) : []);
          }
        }
      } catch (err: unknown) {
        if (active) {
          setError(err instanceof Error ? err.message : "Không thể tải đề thi.");
        }
      } finally {
        if (active) {
          setLoading(false);
          setLoadingAuth(false);
        }
      }
    }

    void load();
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user.email ?? "");
      setLoadingAuth(false);
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [slug]);

  // Countdown timer for 60 minutes
  useEffect(() => {
    if (viewMode !== "practice" || !test) {
      setTimeLeft(null);
      return;
    }

    const durationSeconds = test.estimated_time * 60;
    setTimeLeft(durationSeconds);

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          clearInterval(interval);
          void handleSubmit(true); // Auto submit
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [viewMode, test, userEmail]);

  const formatTime = (seconds: number | null) => {
    if (seconds === null) return "";
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  function persistAnnotations(passageId: string, nextAnnotations: Annotation[]) {
    setAnnotations((prev) => ({
      ...prev,
      [passageId]: nextAnnotations,
    }));
    const passageObj = test?.passages.find((p) => p.id === passageId);
    if (passageObj) {
      window.localStorage.setItem(
        `studybee:reading:annotations:${passageObj.slug}`,
        JSON.stringify(nextAnnotations),
      );
    }
  }

  function readSelection(): SelectionPopup | null {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
      return null;
    }
    const range = selection.getRangeAt(0);
    if (!passageRef.current?.contains(range.commonAncestorContainer)) return null;
    const selectedWords = Array.from(
      passageRef.current.querySelectorAll<HTMLElement>("[data-word-index]"),
    ).filter((word) => selection.containsNode(word, true));
    if (selectedWords.length === 0) return null;

    const start = Number(selectedWords[0].dataset.wordIndex);
    const end = Number(selectedWords[selectedWords.length - 1].dataset.wordIndex);
    const startWord = passageRef.current.querySelector<HTMLElement>(`[data-word-index="${start}"]`);
    const endWord = passageRef.current.querySelector<HTMLElement>(`[data-word-index="${end}"]`);
    if (!startWord || !endWord) return null;

    const snappedRange = document.createRange();
    snappedRange.setStartBefore(startWord);
    snappedRange.setEndAfter(endWord);
    selection.removeAllRanges();
    selection.addRange(snappedRange);
    const rect = snappedRange.getBoundingClientRect();

    return {
      start,
      end,
      quote: snappedRange.toString().trim(),
      ...getPopupPosition(rect, 320, 170),
    };
  }

  function addHighlight(selection: SelectionPopup) {
    if (!activePassage) return;
    const passageAnnotations = annotations[activePassage.id] || [];
    if (
      passageAnnotations.some(
        (ann) => ann.type === "highlight" && ann.start === selection.start && ann.end === selection.end,
      )
    ) {
      window.getSelection()?.removeAllRanges();
      return;
    }
    persistAnnotations(activePassage.id, [
      ...passageAnnotations,
      {
        id: crypto.randomUUID(),
        type: "highlight",
        start: selection.start,
        end: selection.end,
        quote: selection.quote,
        note: "",
      },
    ]);
    window.getSelection()?.removeAllRanges();
  }

  function openDictionaryForWord(word: string) {
    const key = word.toLowerCase().replace(/[^a-z-]/g, "");
    const known = DICTIONARY[key];
    setDictionaryPopup({
      word,
      phonetic: known?.phonetic ?? "/ pronunciation /",
      partOfSpeech: known?.partOfSpeech ?? "word or phrase",
      meaning: known?.meaning ?? "Nghĩa đang được cập nhật",
      contextMeaning: known?.contextMeaning ?? `“${word}” được dùng trong bài đọc. Tra cứu ngữ cảnh nâng cao.`,
      example: known?.example ?? `Create your own sentence with “${word}”.`,
    });
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement;
      if (target.matches("input, textarea, [contenteditable=true]")) return;

      if (event.key.toLowerCase() === "h") setActiveTool((curr) => (curr === "highlight" ? null : "highlight"));
      if (event.key.toLowerCase() === "n") setActiveTool((curr) => (curr === "notes" ? null : "notes"));
      if (event.key.toLowerCase() === "t") setActiveTool((curr) => (curr === "dictionary" ? null : "dictionary"));
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      const target = event.target as HTMLElement;
      if (noteComposer && !target.closest('[data-reading-popup="note-composer"]')) {
        setNoteComposer(null);
        setNoteDraft("");
      }
      if (annotationPopup && !target.closest('[data-reading-popup="annotation-actions"]')) {
        setAnnotationPopup(null);
      }
      if (selectionMenu && !target.closest('[data-reading-popup="selection-menu"]')) {
        setSelectionMenu(null);
      }
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [annotationPopup, noteComposer, selectionMenu]);

  function handlePassageMouseUp() {
    if (activeTool === "dictionary") return;
    window.setTimeout(() => {
      const selection = readSelection();
      if (!selection) return;
      if (activeTool === "highlight") {
        addHighlight(selection);
      } else if (activeTool === "notes") {
        setNoteDraft("");
        setNoteComposer(selection);
      } else if (!activeTool) {
        setSelectionMenu(selection);
      }
    }, 0);
  }

  function handlePassageDoubleClick(event: React.MouseEvent<HTMLDivElement>) {
    if (activeTool !== "highlight") return;
    const wordElement = (event.target as HTMLElement).closest<HTMLElement>("[data-word-index]");
    if (!wordElement) return;
    const index = Number(wordElement.dataset.wordIndex);
    addHighlight({
      start: index,
      end: index,
      quote: wordElement.textContent ?? "",
      ...getPopupPosition(wordElement.getBoundingClientRect(), 320, 170),
    });
  }

  function handlePassageClick(event: React.MouseEvent<HTMLDivElement>) {
    const wordElement = (event.target as HTMLElement).closest<HTMLElement>("[data-word-index]");
    if (!wordElement) return;

    if (activeTool === "dictionary") {
      openDictionaryForWord(wordElement.textContent?.replace(/^[^\p{L}]+|[^\p{L}-]+$/gu, "") ?? "");
      return;
    }

    if (activeTool) return;
    const annotationId = wordElement.dataset.annotationId;
    if (!annotationId) return;
    setAnnotationPopup({
      annotationId,
      ...getPopupPosition(wordElement.getBoundingClientRect(), 300, 180),
    });
  }

  function handleDividerPointerDown(event: ReactPointerEvent<HTMLButtonElement>) {
    const panels = panelsRef.current;
    if (!panels || window.innerWidth < 1024) return;
    const activePanels = panels;
    event.currentTarget.setPointerCapture(event.pointerId);

    function resize(pointerEvent: PointerEvent) {
      const rect = activePanels.getBoundingClientRect();
      const offset = pointerEvent.clientX - rect.left;
      setPassageWidth(Math.min(70, Math.max(30, (offset / rect.width) * 100)));
    }

    function stop() {
      window.removeEventListener("pointermove", resize);
      window.removeEventListener("pointerup", stop);
    }

    window.addEventListener("pointermove", resize);
    window.addEventListener("pointerup", stop);
  }

  async function chooseAnswer(questionId: string, value: string) {
    setActiveQuestionId(questionId);
    setAnswers((current) => ({ ...current, [questionId]: value }));
    
    // Check if we need to start attempts in database for the passages
    if (!userEmail || !test) return;
    
    // Identify which passage this question belongs to
    const targetPassage = test.passages.find((p) => p.reading_questions.some((q) => q.id === questionId));
    if (!targetPassage) return;
    
    if (!attemptIds[targetPassage.id]) {
      try {
        const nextAttemptId = await startReadingAttempt(targetPassage.id);
        setAttemptIds((prev) => ({ ...prev, [targetPassage.id]: nextAttemptId }));
      } catch (e) {
        // Fallback to offline/state-only save if connection fails
      }
    }
  }

  function addNote() {
    if (!activePassage || !noteComposer || !noteDraft.trim()) return;
    const passageAnnotations = annotations[activePassage.id] || [];
    persistAnnotations(activePassage.id, [
      ...passageAnnotations,
      {
        id: crypto.randomUUID(),
        type: "note",
        start: noteComposer.start,
        end: noteComposer.end,
        quote: noteComposer.quote,
        note: noteDraft.trim(),
      },
    ]);
    setNoteDraft("");
    setNoteComposer(null);
    window.getSelection()?.removeAllRanges();
  }

  function removeNote(id: string) {
    if (!activePassage) return;
    const passageAnnotations = annotations[activePassage.id] || [];
    persistAnnotations(
      activePassage.id,
      passageAnnotations.filter((ann) => ann.id !== id),
    );
    setAnnotationPopup(null);
  }

  function removeAllHighlights() {
    if (!activePassage) return;
    const passageAnnotations = annotations[activePassage.id] || [];
    persistAnnotations(
      activePassage.id,
      passageAnnotations.filter((ann) => ann.type !== "highlight"),
    );
    setAnnotationPopup(null);
  }

  function addNoteToAnnotation(annotation: Annotation) {
    const word = passageRef.current?.querySelector<HTMLElement>(`[data-word-index="${annotation.start}"]`);
    if (!word) return;
    setNoteDraft("");
    setNoteComposer({
      start: annotation.start,
      end: annotation.end,
      quote: annotation.quote,
      ...getPopupPosition(word.getBoundingClientRect(), 320, 170),
    });
    setAnnotationPopup(null);
  }

  function saveDictionaryWord() {
    if (!dictionaryPopup) return;
    const nextWords = [...new Set([...savedWords, dictionaryPopup.word])];
    setSavedWords(nextWords);
    window.localStorage.setItem("studybee:reading:saved-words", JSON.stringify(nextWords));
  }

  async function handleSubmit(isAuto = false) {
    if (!test) return;
    if (!userEmail) {
      router.push(`/login?next=/reading/test/${slug}`);
      return;
    }

    const currentAnswers = answersRef.current;
    if (Object.keys(currentAnswers).length === 0 && !isAuto) return;

    setSubmitting(true);
    try {
      // 1. Submit attempts in parallel for the 3 passages
      const submitPromises = test.passages.map(async (p) => {
        let currentAttemptId = attemptIds[p.id];
        if (!currentAttemptId) {
          currentAttemptId = await startReadingAttempt(p.id);
        }
        
        const passageAnswers = p.reading_questions.map((q) => ({
          questionId: q.id,
          answer: currentAnswers[q.id] || "",
        }));

        await submitReadingAttempt(currentAttemptId, passageAnswers);
        return currentAttemptId;
      });

      const submittedAttemptIds = await Promise.all(submitPromises);

      // 2. Fetch detailed results for each attempt
      const resultPromises = submittedAttemptIds.map((id) => getReadingAttemptResult(id));
      const detailedResults = await Promise.all(resultPromises);

      setAttemptResults(detailedResults.filter(Boolean) as ReadingAttemptResult[]);
      setViewMode("summary");
      
      if (isAuto) {
        alert("Hết thời gian làm bài! Bài thi của bạn đã được tự động nộp.");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Không thể nộp bài thi.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleTryAgain() {
    setAnswers({});
    setAttemptIds({});
    setAttemptResults([]);
    setViewMode("practice");
    setActivePassageIndex(0);
    setHighlightedSectionId(null);
  }

  function handleLocateEvidence(explanation: string | null) {
    if (!activePassage) return;
    const sectionId = findEvidenceSection(explanation, activePassage.reading_passage_sections);
    if (sectionId) {
      setHighlightedSectionId(sectionId);
      setMobileTab("passage");

      window.setTimeout(() => {
        const sectionEl = passageRef.current?.querySelector(`[data-section-id="${sectionId}"]`);
        if (sectionEl) {
          sectionEl.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 50);

      window.setTimeout(() => {
        setHighlightedSectionId((curr) => (curr === sectionId ? null : curr));
      }, 4000);
    }
  }

  const answeredCount = allQuestions.filter((q) => answers[q.id]).length;

  if (loading) return <PracticeLoading />;

  if (!test) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FFFBEB] px-5">
        <div className="rounded-3xl border border-yellow-100 bg-white p-8 text-center shadow-lg">
          <BookOpenText className="mx-auto h-10 w-10 text-yellow-600" />
          <h1 className="mt-4 font-heading text-2xl font-bold">Không thể mở đề thi</h1>
          <p className="mt-2 text-sm text-gray-500">{error}</p>
          <Link href="/reading" className="mt-5 inline-flex rounded-full bg-gray-900 px-5 py-2.5 text-sm font-bold text-yellow-300">
            Quay lại danh sách
          </Link>
        </div>
      </main>
    );
  }

  if (viewMode === "summary" && attemptResults.length > 0) {
    return (
      <ReadingTestResultSummary
        results={attemptResults}
        test={test}
        onReview={() => setViewMode("review")}
        onTryAgain={handleTryAgain}
      />
    );
  }

  return (
    <main className="relative h-screen overflow-hidden bg-[#FFFBEB] text-gray-900">
      <HoneycombPattern />
      <StudyBeeNavbar
        userEmail={userEmail}
        loadingAuth={loadingAuth}
        showAuthActions
        onSignOut={async () => {
          await supabase.auth.signOut();
          router.push("/reading");
        }}
      />

      <div className="fixed inset-x-0 bottom-16 top-16 z-10 flex flex-col">
        {/* Header containing details, timer and note controls */}
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-yellow-100 bg-white/95 px-4 backdrop-blur-sm">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => {
                if (viewMode === "review") {
                  setViewMode("summary");
                } else {
                  router.push("/reading");
                }
              }}
              aria-label="Quay lại"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full hover:bg-yellow-50 outline-none"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{test.title}</p>
              <p className="text-[11px] text-gray-400">
                Full Test · Band {Number(test.difficulty).toFixed(1)}
              </p>
            </div>
          </div>

          {timeLeft !== null && (
            <div className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-black border transition-all ${
              timeLeft < 180 
                ? "bg-rose-50 text-rose-600 border-rose-200 animate-pulse" 
                : "bg-amber-50 text-amber-700 border-amber-200"
            }`}>
              <Clock className="w-4 h-4" />
              <span>{formatTime(timeLeft)}</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => setNotesOpen((current) => !current)}
            className="flex items-center gap-2 rounded-full border border-yellow-100 px-3 py-1.5 text-xs font-bold hover:bg-yellow-50 outline-none"
          >
            <NotebookPen className="h-4 w-4 text-yellow-600" />{" "}
            {notesOpen ? "Ẩn note" : "Xem note"} ({activeAnnotations.filter((a) => a.type === "note").length})
          </button>
        </div>

        {/* Tab Navigation for 3 passages */}
        <div className="flex h-10 shrink-0 border-b border-yellow-100 bg-white px-2 items-center gap-1 shadow-sm">
          {test.passages.map((p, idx) => (
            <button
              key={p.id}
              onClick={() => {
                setActivePassageIndex(idx);
                setMobileTab("passage");
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all outline-none ${
                activePassageIndex === idx
                  ? "bg-yellow-100 text-yellow-800"
                  : "text-gray-500 hover:text-gray-800"
              }`}
            >
              Passage {p.passage_number} ({p.reading_questions.length} câu)
            </button>
          ))}
        </div>

        <div className="relative flex min-h-0 flex-1 flex-col lg:flex-row">
          <ToolSidebar activeTool={activeTool} onToggle={(tool) => setActiveTool((curr) => (curr === tool ? null : tool))} />

          <div ref={panelsRef} className="flex min-h-0 min-w-0 flex-1 flex-col lg:flex-row">
            {/* Mobile Tab segmented control */}
            <div className="flex h-12 shrink-0 items-center justify-center border-b border-yellow-100 bg-white px-4 lg:hidden">
              <div className="flex w-full max-w-sm rounded-xl bg-amber-50 p-1 border border-amber-100/50">
                <button
                  type="button"
                  onClick={() => setMobileTab("passage")}
                  className={`flex-1 rounded-lg py-1.5 text-center text-xs font-bold transition-all ${
                    mobileTab === "passage"
                      ? "bg-white text-gray-900 shadow-sm border border-amber-100"
                      : "text-gray-500 hover:text-gray-900"
                  }`}
                >
                  📖 Bài đọc {activePassage?.passage_number}
                </button>
                <button
                  type="button"
                  onClick={() => setMobileTab("questions")}
                  className={`flex-1 rounded-lg py-1.5 text-center text-xs font-bold transition-all ${
                    mobileTab === "questions"
                      ? "bg-white text-gray-900 shadow-sm border border-amber-100"
                      : "text-gray-500 hover:text-gray-900"
                  }`}
                >
                  ✍️ Câu hỏi ({answeredCount}/{totalQuestions})
                </button>
              </div>
            </div>

            {/* Passage Pane */}
            {activePassage && (
              <section
                className={`flex min-h-0 flex-col border-b border-amber-100 bg-[rgb(255,250,246)] transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:border-b-0 ${
                  mobileTab === "passage" ? "flex" : "hidden lg:flex"
                }`}
                style={{ "--passage-width": `${passageWidth}%` } as CSSProperties}
              >
                <div
                  ref={passageRef}
                  onMouseUp={handlePassageMouseUp}
                  onDoubleClick={handlePassageDoubleClick}
                  onClick={handlePassageClick}
                  className="reading-scrollbar mx-auto min-h-0 w-full max-w-3xl flex-1 overflow-y-auto px-6 py-8 sm:px-10 lg:px-12 cursor-text self-center"
                >
                  <div className="mb-8">
                    <h1 className="font-heading text-xl font-bold">Reading Passage {activePassage.passage_number}</h1>
                    <p className="mt-2 text-[15px] leading-7 text-gray-700">
                      You should spend about 20 minutes on questions based on Reading Passage {activePassage.passage_number} below.
                    </p>
                    <h2 className="mt-7 text-center font-heading text-2xl font-bold sm:text-3xl">
                      {activePassage.title}
                    </h2>
                  </div>
                  <div className="space-y-5 text-[15px] leading-7 text-gray-700 selection:bg-yellow-200 selection:text-gray-900">
                    <PassageContent
                      passage={activePassage}
                      annotations={activeAnnotations}
                      highlightedSectionId={highlightedSectionId}
                    />
                  </div>
                </div>

                {dictionaryPopup && (
                  <DictionaryPanel
                    entry={dictionaryPopup}
                    saved={savedWords.includes(dictionaryPopup.word)}
                    onClose={() => setDictionaryPopup(null)}
                    onSave={saveDictionaryWord}
                  />
                )}
              </section>
            )}

            {/* Column Resizer */}
            <button
              type="button"
              aria-label="Kéo để thay đổi độ rộng hai panel"
              onPointerDown={handleDividerPointerDown}
              className="group relative hidden w-6 shrink-0 touch-none cursor-ew-resize items-center justify-center bg-[rgb(255,250,246)] lg:flex outline-none"
            >
              <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-amber-250/70 transition-all duration-300 group-hover:w-0.5 group-hover:bg-amber-350" />
              <span className="relative z-10 flex h-14 w-5 items-center justify-center rounded-2xl border border-amber-200 bg-white shadow-md transition-all duration-300 group-hover:scale-105 group-hover:border-amber-300 group-hover:bg-amber-50/50">
                <GripVertical className="h-4 w-4 text-amber-600 transition-colors group-hover:text-amber-700" />
              </span>
            </button>

            {/* Questions Pane */}
            {activePassage && (
              <section
                className={`reading-scrollbar min-h-0 min-w-0 flex-1 overflow-y-auto bg-[rgb(255,250,246)] ${
                  mobileTab === "questions" ? "block" : "hidden lg:block"
                }`}
              >
                <div className="mx-auto max-w-3xl px-6 py-8 sm:px-9">
                  <p className="text-xs font-bold uppercase tracking-wider text-yellow-700">
                    Passage {activePassage.passage_number} Questions
                  </p>
                  <h2 className="mt-2 font-heading text-2xl font-bold">
                    {viewMode === "review" ? "Xem lại bài làm" : "Trả lời các câu hỏi"}
                  </h2>
                  
                  <div className="mt-2 text-sm text-gray-500 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-100 pb-4">
                    <span>
                      {viewMode === "review" ? "Phân tích cách giải chi tiết." : "Hoàn thành các câu hỏi của đoạn này."}
                    </span>

                    {viewMode === "review" && (
                      <div className="flex gap-1.5 rounded-xl bg-amber-50 border border-amber-100 p-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setFilterIncorrectOnly(false)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                            !filterIncorrectOnly
                              ? "bg-white text-gray-900 shadow-sm border border-amber-100"
                              : "text-gray-500 hover:text-gray-900"
                          }`}
                        >
                          Tất cả ({activePassage.reading_questions.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setFilterIncorrectOnly(true)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                            filterIncorrectOnly
                              ? "bg-white text-rose-600 shadow-sm border border-amber-100"
                              : "text-gray-500 hover:text-rose-600"
                          }`}
                        >
                          Sai/Bỏ qua
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="mt-7 space-y-6">
                    {viewMode === "review"
                      ? activePassage.reading_questions
                          .filter((q) => {
                            if (!filterIncorrectOnly) return true;
                            const ansObj = userAnswersMap.get(q.id);
                            return !ansObj || !ansObj.is_correct;
                          })
                          .map((question) => {
                            const globalNum = allQuestions.findIndex((aq) => aq.id === question.id) + 1;
                            const ansObj = userAnswersMap.get(question.id);
                            return (
                              <ReviewQuestionCard
                                key={question.id}
                                question={question}
                                number={globalNum}
                                userAnswerObj={ansObj}
                                onLocate={handleLocateEvidence}
                                refCallback={(node) => {
                                  if (node) questionRefs.current.set(question.id, node);
                                }}
                              />
                            );
                          })
                      : activePassage.reading_questions.map((question) => {
                          const globalNum = allQuestions.findIndex((aq) => aq.id === question.id) + 1;
                          return (
                            <QuestionCard
                              key={question.id}
                              question={question}
                              number={globalNum}
                              answer={answers[question.id]}
                              onAnswer={(value) => chooseAnswer(question.id, value)}
                              refCallback={(node) => {
                                if (node) questionRefs.current.set(question.id, node);
                              }}
                            />
                          );
                        })}
                  </div>
                </div>
              </section>
            )}
          </div>

          {/* Notes Sidebar */}
          <div
            className={`absolute inset-y-0 right-0 z-30 overflow-hidden transition-[width,opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:relative lg:z-auto lg:shrink-0 ${
              notesOpen
                ? "w-[min(340px,92vw)] translate-x-0 opacity-100 lg:w-80"
                : "pointer-events-none w-0 translate-x-8 opacity-0"
            }`}
          >
            {activePassage && (
              <NotesPanel
                notes={activeAnnotations.filter((a) => a.type === "note")}
                onRemove={removeNote}
                onClose={() => setNotesOpen(false)}
              />
            )}
          </div>
        </div>
      </div>

      {/* Bottom Question Navigator Bar */}
      <QuestionNavigator
        questions={allQuestions}
        answers={answers}
        answeredCount={answeredCount}
        submitting={submitting}
        result={viewMode === "summary" ? { correct: correctCount, total: totalQuestions } : null}
        viewMode={viewMode}
        userAnswersMap={userAnswersMap}
        timeLeft={timeLeft}
        formatTime={formatTime}
        activePassageIndex={activePassageIndex}
        activeQuestionId={activeQuestionId}
        onQuestion={(questionId, passageIndex) => {
          setActiveQuestionId(questionId);
          setActivePassageIndex(passageIndex);
          setMobileTab("questions");
          window.setTimeout(() => {
            questionRefs.current.get(questionId)?.scrollIntoView({ behavior: "smooth", block: "center" });
          }, 100);
        }}
        onSubmit={() => void handleSubmit()}
        onBackToSummary={() => setViewMode("summary")}
      />

      {noteComposer && (
        <NoteComposerPopup
          selection={noteComposer}
          value={noteDraft}
          onChange={setNoteDraft}
          onSave={addNote}
          onClose={() => setNoteComposer(null)}
        />
      )}

      {selectionMenu && (
        <SelectionMenuPopup
          selection={selectionMenu}
          onHighlight={() => {
            addHighlight(selectionMenu);
            setSelectionMenu(null);
          }}
          onAddNote={() => {
            setNoteDraft("");
            setNoteComposer(selectionMenu);
            setSelectionMenu(null);
          }}
          onLookup={() => {
            const firstWord = selectionMenu.quote.split(/\s+/)[0] || "";
            openDictionaryForWord(firstWord.replace(/^[^\p{L}]+|[^\p{L}-]+$/gu, ""));
            setSelectionMenu(null);
            window.getSelection()?.removeAllRanges();
          }}
          onClose={() => {
            setSelectionMenu(null);
            window.getSelection()?.removeAllRanges();
          }}
        />
      )}

      {annotationPopup &&
        (() => {
          const ann = activeAnnotations.find((item) => item.id === annotationPopup.annotationId);
          return ann ? (
            <AnnotationActionsPopup
              annotation={ann}
              position={annotationPopup}
              onAddNote={() => addNoteToAnnotation(ann)}
              onDelete={() => removeNote(ann.id)}
              onDeleteAll={removeAllHighlights}
              onClose={() => setAnnotationPopup(null)}
            />
          ) : null;
        })()}

      <style jsx global>{`
        .reading-dictionary-mode [data-word-index]:hover {
          text-decoration: underline;
          text-decoration-color: #ca8a04;
          text-decoration-thickness: 2px;
          text-underline-offset: 3px;
        }
        .reading-scrollbar {
          scrollbar-color: #d8bd72 transparent;
          scrollbar-width: thin;
        }
        .reading-scrollbar::-webkit-scrollbar {
          width: 5px;
          height: 5px;
        }
        .reading-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .reading-scrollbar::-webkit-scrollbar-thumb {
          border-radius: 9999px;
          background: #d8bd72;
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        @media (min-width: 1024px) {
          section[style*="--passage-width"] {
            width: var(--passage-width);
            flex: none;
          }
        }
      `}</style>
    </main>
  );
}

function getPopupPosition(
  rect: DOMRect,
  preferredWidth: number,
  preferredHeight: number,
) {
  const width = Math.min(preferredWidth, window.innerWidth - 24);
  const x = Math.max(12, Math.min(rect.left, window.innerWidth - width - 12));
  const y =
    rect.bottom + preferredHeight + 20 < window.innerHeight
      ? rect.bottom + 10
      : Math.max(76, rect.top - preferredHeight - 10);
  return { x, y };
}

function findEvidenceSection(
  explanation: string | null,
  sections: ReadingPassageSection[]
): string | null {
  if (!explanation) return null;
  const normalized = explanation.toLowerCase();
  
  for (const sec of sections) {
    const label = sec.label.toLowerCase();
    const patterns = [
      `paragraph ${label}`,
      `đoạn ${label}`,
      `đoạn văn ${label}`,
      `bước ${label}`,
      `section ${label}`
    ];
    if (patterns.some(pattern => normalized.includes(pattern))) {
      return sec.id;
    }
  }
  
  const paragraphMatch = normalized.match(/(paragraph|đoạn|section)\s+([a-g])/i);
  if (paragraphMatch && paragraphMatch[2]) {
    const targetLabel = paragraphMatch[2].toUpperCase();
    const matchedSec = sections.find(s => s.label.toUpperCase() === targetLabel);
    if (matchedSec) return matchedSec.id;
  }
  return null;
}

function PracticeLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FFFBEB]">
      <div className="text-center">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-yellow-600" />
        <p className="mt-3 text-sm font-semibold text-slate-500">Đang chuẩn bị đề thi Full Test...</p>
      </div>
    </main>
  );
}

interface QuestionNavigatorProps {
  questions: Array<ReadingQuestionWithOptions & { passageIndex: number; passageNumber: number | null }>;
  answers: Record<string, string>;
  answeredCount: number;
  submitting: boolean;
  result: { correct: number; total: number } | null;
  timeLeft: number | null;
  formatTime: (sec: number | null) => string;
  viewMode: "practice" | "review" | "summary";
  userAnswersMap?: Map<string, UserReadingAnswer>;
  activePassageIndex: number;
  activeQuestionId?: string | null;
  onQuestion: (id: string, passageIndex: number) => void;
  onSubmit: () => void;
  onBackToSummary?: () => void;
}

function QuestionNavigator({
  questions,
  answers,
  answeredCount,
  submitting,
  result,
  timeLeft,
  formatTime,
  viewMode,
  userAnswersMap,
  activePassageIndex,
  activeQuestionId,
  onQuestion,
  onSubmit,
  onBackToSummary,
}: QuestionNavigatorProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!activeQuestionId || !scrollContainerRef.current) return;
    const activeBtn = scrollContainerRef.current.querySelector(
      `[data-question-id="${activeQuestionId}"]`
    );
    if (activeBtn) {
      activeBtn.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  }, [activeQuestionId]);

  return (
    <footer className="fixed inset-x-0 bottom-0 z-50 flex h-16 items-center border-t border-yellow-100 bg-white/95 px-3 backdrop-blur sm:px-5">
      <div className="mx-auto flex w-full max-w-7xl items-center gap-3 justify-between">
        
        {/* Navigation list */}
        <div 
          ref={scrollContainerRef}
          className="reading-scrollbar no-scrollbar flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto py-1 mr-3"
        >
          {questions.map((question, index) => {
            let btnStyle = "border-gray-200 bg-white text-slate-500 hover:border-amber-200 hover:bg-amber-50";
            
            if (viewMode === "review" && userAnswersMap) {
              const ansObj = userAnswersMap.get(question.id);
              if (ansObj) {
                if (ansObj.is_correct) {
                  btnStyle = "border-emerald-200 bg-emerald-100 text-emerald-800 hover:bg-emerald-200/60";
                } else if (!ansObj.user_answer || ansObj.user_answer.trim() === "") {
                  btnStyle = "border-gray-300 bg-gray-100 text-gray-600 hover:bg-gray-200/60";
                } else {
                  btnStyle = "border-rose-200 bg-rose-100 text-rose-800 hover:bg-rose-200/60";
                }
              }
            } else if (answers[question.id]) {
              btnStyle = "border-amber-200 bg-amber-200 text-amber-950";
            }

            // Highlight if question belongs to currently active passage tab
            const isActivePassageQuestion = question.passageIndex === activePassageIndex;
            const borderGlow = isActivePassageQuestion ? "ring-2 ring-amber-400 ring-offset-1" : "";
            const isActive = question.id === activeQuestionId;
            const activeRing = isActive ? "ring-2 ring-amber-500 ring-offset-2 scale-105 z-10" : "";

            return (
              <button
                key={question.id}
                type="button"
                data-question-id={question.id}
                onClick={() => onQuestion(question.id, question.passageIndex)}
                title={`Passage ${question.passageNumber ?? index + 1}`}
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition-all duration-300 ${btnStyle} ${borderGlow} ${activeRing} outline-none`}
              >
                {index + 1}
              </button>
            );
          })}
        </div>

        {/* Action Button & Timer section */}
        <div className="flex items-center gap-3 shrink-0">
          {timeLeft !== null && viewMode === "practice" && (
             <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-yellow-100 bg-amber-50 text-amber-800 text-xs font-bold">
              <Clock className="w-3.5 h-3.5 animate-pulse text-amber-600" />
              <span>{formatTime(timeLeft)}</span>
            </div>
          )}

          {viewMode === "review" ? (
            <button
              type="button"
              onClick={onBackToSummary}
              className="flex shrink-0 items-center gap-2 rounded-full bg-gray-950 px-5 py-2.5 text-sm font-bold text-yellow-300 hover:bg-gray-800 transition-colors outline-none"
            >
              Quay lại Bảng điểm
            </button>
          ) : result ? (
            <div className="shrink-0 rounded-full bg-emerald-100 px-4 py-2 text-sm font-bold text-emerald-700">
              {result.correct}/{result.total} đúng
            </div>
          ) : (
            <button
              type="button"
              disabled={answeredCount === 0 || submitting}
              onClick={onSubmit}
              className="flex shrink-0 items-center gap-2 rounded-full bg-gray-900 px-5 py-2.5 text-sm font-bold text-yellow-300 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400 outline-none"
            >
              Nộp bài
              <span className="hidden sm:inline">
                ({answeredCount}/{questions.length})
              </span>
            </button>
          )}
        </div>
        
      </div>
    </footer>
  );
}

