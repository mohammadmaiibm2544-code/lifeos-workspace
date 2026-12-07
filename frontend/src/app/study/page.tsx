'use client';

import React, { useState, useEffect } from 'react';
import {
  UploadCloud,
  Layers,
  CheckCircle2,
  XCircle,
  RotateCw,
  Award,
  Calendar,
  AlertTriangle,
  Loader2,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  FileText,
  RefreshCw,
} from 'lucide-react';
import {
  getStudyMaterials,
  getFlashcards,
  getMCQs,
  getStudyAnalytics,
  getStudySchedule,
  uploadStudyMaterial,
  reviewFlashcard,
  submitQuizAnswer,
} from '@/lib/api';
import { StudyMaterial, Flashcard, MCQ, StudyAnalytics } from '@/lib/types';

export default function StudyPage() {
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [mcqs, setMCQs] = useState<MCQ[]>([]);
  const [analytics, setAnalytics] = useState<StudyAnalytics | null>(null);
  const [schedule, setSchedule] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [docTitle, setDocTitle] = useState('');
  const [rawTextInput, setRawTextInput] = useState('');

  const [currentCardIdx, setCurrentCardIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [reviewingCard, setReviewingCard] = useState(false);

  const [currentQuizIdx, setCurrentQuizIdx] = useState(0);
  const [selectedOptionIdx, setSelectedOptionIdx] = useState<number | null>(null);
  const [quizResult, setQuizResult] = useState<{
    isCorrect: boolean;
    explanation: string;
    correctIndex: number;
  } | null>(null);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);
  const [refreshingSchedule, setRefreshingSchedule] = useState(false);

  const fetchData = async () => {
    try {
      setErrorMsg(null);
      const [mats, fcs, qs, an, sch] = await Promise.all([
        getStudyMaterials(),
        getFlashcards(),
        getMCQs(),
        getStudyAnalytics(),
        getStudySchedule(),
      ]);
      if (Array.isArray(mats)) setMaterials(mats);
      if (Array.isArray(fcs)) {
        setFlashcards(fcs);
        setCurrentCardIdx((prev) => (fcs.length === 0 ? 0 : Math.min(prev, fcs.length - 1)));
      }
      if (Array.isArray(qs)) {
        setMCQs(qs);
        setCurrentQuizIdx((prev) => (qs.length === 0 ? 0 : Math.min(prev, qs.length - 1)));
      }
      if (an) setAnalytics(an);
      if (sch && Array.isArray(sch.schedule)) setSchedule(sch.schedule);
    } catch (err: any) {
      setErrorMsg('Cannot connect to backend on port 5000. Start the backend server and refresh.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleFileUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile && !rawTextInput.trim()) return;

    setUploading(true);
    setErrorMsg(null);
    setStatusMsg(null);

    const formData = new FormData();
    if (selectedFile) formData.append('file', selectedFile);
    formData.append(
      'title',
      docTitle.trim() || (selectedFile ? selectedFile.name.replace(/\.[^/.]+$/, '') : 'Study Notes')
    );
    if (rawTextInput.trim()) formData.append('text', rawTextInput.trim());

    try {
      const res = await uploadStudyMaterial(formData);
      setSelectedFile(null);
      setDocTitle('');
      setRawTextInput('');
      setCurrentCardIdx(0);
      setIsFlipped(false);
      setCurrentQuizIdx(0);
      setSelectedOptionIdx(null);
      setQuizResult(null);
      await fetchData();
      setStatusMsg(
        `Processed "${res?.material?.title || 'Material'}": added ${res?.flashcards?.length ?? 0} flashcards and ${res?.mcqs?.length ?? 0} quiz questions.`
      );
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.error || err?.message || 'Failed to process study material.');
    } finally {
      setUploading(false);
    }
  };

  const handleCardReview = async (quality: 'again' | 'hard' | 'good' | 'easy') => {
    if (flashcards.length === 0 || reviewingCard) return;
    const card = flashcards[currentCardIdx];
    if (!card) return;

    setReviewingCard(true);
    setErrorMsg(null);
    try {
      const updated = await reviewFlashcard(card.id, quality);
      setIsFlipped(false);
      if (currentCardIdx < flashcards.length - 1) {
        setCurrentCardIdx((prev) => prev + 1);
      } else {
        setCurrentCardIdx(0);
      }
      setStatusMsg(
        `Reviewed "${card.topic}" (${quality}) — scheduled again in ${updated?.interval_days ?? 1} day(s).`
      );
      await fetchData();
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.error || 'Could not save flashcard review.');
    } finally {
      setReviewingCard(false);
    }
  };

  const currentQuiz = mcqs[currentQuizIdx];

  const handleQuizSelect = (idx: number) => {
    setSelectedOptionIdx(idx);
    setQuizResult(null);
  };

  const handleQuizSubmit = async () => {
    if (!currentQuiz || selectedOptionIdx === null || submittingQuiz) return;
    setSubmittingQuiz(true);
    setErrorMsg(null);
    try {
      const res = await submitQuizAnswer(currentQuiz.id, selectedOptionIdx);
      setQuizResult(res);
      await fetchData();
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.error || 'Failed submitting quiz answer.');
    } finally {
      setSubmittingQuiz(false);
    }
  };

  const handleNextQuestion = () => {
    if (mcqs.length === 0) return;
    setCurrentQuizIdx((prev) => (prev + 1) % mcqs.length);
    setSelectedOptionIdx(null);
    setQuizResult(null);
  };

  const handlePrevQuestion = () => {
    if (mcqs.length === 0) return;
    setCurrentQuizIdx((prev) => (prev > 0 ? prev - 1 : mcqs.length - 1));
    setSelectedOptionIdx(null);
    setQuizResult(null);
  };

  const handleRefreshSchedule = async () => {
    setRefreshingSchedule(true);
    try {
      const sch = await getStudySchedule();
      if (sch && Array.isArray(sch.schedule)) setSchedule(sch.schedule);
    } catch {
      setErrorMsg('Failed refreshing study schedule.');
    } finally {
      setRefreshingSchedule(false);
    }
  };

  const currentCard = flashcards[currentCardIdx];

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900">
            Study & Active Recall
          </h1>
          <p className="text-sm text-slate-500 mt-1.5">
            Upload PDFs or notes to generate flashcards, practice quizzes, and adaptive review plans.
          </p>
        </div>

        {analytics && (
          <div className="flex flex-wrap items-center gap-2.5 text-sm">
            <span className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-medium text-slate-700 tabular-nums">
              {analytics.totalFlashcards} cards · {analytics.totalMCQs} quiz questions
            </span>
            <span className="rounded-xl border border-violet-200 bg-violet-50 px-3.5 py-2 font-semibold text-violet-700 tabular-nums">
              Accuracy: {analytics.overallAccuracy}%
            </span>
          </div>
        )}
      </div>

      {/* Status & Error Banners */}
      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg(null)} className="text-rose-700 font-medium hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {statusMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm text-emerald-900 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>{statusMsg}</span>
          </div>
          <button onClick={() => setStatusMsg(null)} className="text-emerald-700 font-medium hover:underline">
            Close
          </button>
        </div>
      )}

      {/* Upload & Weak Topics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 studio-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
            <div className="flex items-center space-x-2.5">
              <UploadCloud className="h-4 w-4 text-violet-600" />
              <h3 className="text-base font-semibold text-slate-900">Import Study Material</h3>
            </div>
            <span className="text-xs text-slate-400">PDF up to 10MB or text notes</span>
          </div>

          <form onSubmit={handleFileUpload} className="space-y-4 text-sm">
            <div>
              <label className="text-slate-700 font-medium block mb-1.5">Subject or Document Title</label>
              <input
                type="text"
                placeholder="e.g. Operating Systems — Virtual Memory"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-3 text-slate-900 focus:outline-none focus:border-violet-600"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-slate-700 font-medium block mb-1.5">PDF File (Optional)</label>
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setSelectedFile(e.target.files[0]);
                    }
                  }}
                  className="w-full text-sm text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border file:border-violet-200 file:text-xs file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100 transition cursor-pointer"
                />
                {selectedFile && (
                  <p className="text-xs text-violet-700 mt-1.5 truncate">Selected: {selectedFile.name}</p>
                )}
              </div>

              <div>
                <label className="text-slate-700 font-medium block mb-1.5">Or Paste Notes</label>
                <textarea
                  rows={2}
                  placeholder="Paste lecture notes or key concepts..."
                  value={rawTextInput}
                  onChange={(e) => setRawTextInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-3 text-slate-900 focus:outline-none focus:border-violet-600"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={uploading || (!selectedFile && !rawTextInput.trim())}
              className="flex items-center justify-center space-x-2 w-full rounded-xl bg-violet-600 py-3 text-sm font-semibold text-white hover:bg-violet-700 transition shadow-sm shadow-violet-600/20 disabled:opacity-50"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Processing document & building flashcards...</span>
                </>
              ) : (
                <>
                  <BookOpen className="h-4 w-4" />
                  <span>Create Flashcards & Quiz</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Weak Topics */}
        <div className="studio-card p-6 space-y-3.5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center space-x-2 text-sm font-semibold text-slate-900">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              <span>Topics to Review</span>
            </div>
            <span className="text-xs text-slate-400 tabular-nums">
              {analytics?.quizzesAttempted ?? 0} attempts
            </span>
          </div>

          <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
            {analytics?.weakTopics && analytics.weakTopics.length > 0 ? (
              analytics.weakTopics.map((w, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-sm space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-800">{w.topic}</span>
                    <span
                      className={`text-xs font-mono font-semibold tabular-nums ${
                        w.failureRate > 0 ? 'text-rose-600' : 'text-emerald-600'
                      }`}
                    >
                      {w.failureRate}% miss rate
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className={`h-full rounded-full ${w.failureRate > 0 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                      style={{ width: `${Math.max(8, w.failureRate)}%` }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400 py-4 text-center">
                Answer practice quiz questions below to track weak topics.
              </p>
            )}
          </div>

          <div className="pt-2.5 border-t border-slate-100">
            <p className="text-xs text-slate-600">
              Recommended focus:{' '}
              <span className="text-violet-700 font-semibold">
                {analytics?.recommendedFocus?.join(', ') || 'Raft Consensus'}
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Flashcard Deck */}
      <div className="studio-card p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
          <div className="flex items-center space-x-2.5">
            <Layers className="h-4 w-4 text-violet-600" />
            <h3 className="text-base font-semibold text-slate-900">Spaced Repetition Deck</h3>
            <span className="rounded-md bg-violet-50 px-2.5 py-0.5 text-xs text-violet-700 border border-violet-200 font-mono tabular-nums">
              {flashcards.length > 0 ? currentCardIdx + 1 : 0} / {flashcards.length}
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                setIsFlipped(false);
                setCurrentCardIdx((prev) => (prev > 0 ? prev - 1 : flashcards.length - 1));
              }}
              disabled={flashcards.length === 0}
              className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => {
                setIsFlipped(false);
                setCurrentCardIdx((prev) => (prev < flashcards.length - 1 ? prev + 1 : 0));
              }}
              disabled={flashcards.length === 0}
              className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-10 text-sm text-slate-500 gap-2">
            <Loader2 className="h-4 w-4 animate-spin text-violet-600" /> Loading flashcards...
          </div>
        ) : currentCard ? (
          <div className="flex flex-col items-center space-y-4">
            <div
              onClick={() => setIsFlipped(!isFlipped)}
              className="w-full max-w-2xl min-h-[14rem] cursor-pointer rounded-2xl border border-violet-200 bg-gradient-to-br from-white to-violet-50/40 p-7 transition hover:border-violet-400 hover:shadow-md flex flex-col justify-between select-none"
            >
              <div className="flex justify-between items-center text-xs">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-violet-100/70 px-2.5 py-0.5 font-mono font-medium text-violet-800 border border-violet-200">
                    {currentCard.topic}
                  </span>
                  <span className="text-slate-400 font-mono">
                    {currentCard.difficulty || 'medium'} · {currentCard.interval_days}d interval
                  </span>
                </div>
                <span className="text-slate-400 uppercase font-mono">
                  {isFlipped ? 'Answer' : 'Prompt'}
                </span>
              </div>

              <div className="py-6 text-center">
                <p className="text-lg md:text-xl font-medium text-slate-900 leading-relaxed">
                  {isFlipped ? currentCard.answer : currentCard.question}
                </p>
              </div>

              <div className="text-center text-xs text-slate-400 flex items-center justify-center gap-1.5">
                <RotateCw className="h-3.5 w-3.5" /> {isFlipped ? 'Rate recall below or click to flip back' : 'Click card to reveal answer'}
              </div>
            </div>

            {isFlipped && (
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <button
                  disabled={reviewingCard}
                  onClick={() => handleCardReview('again')}
                  className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2 text-sm font-medium text-rose-800 hover:bg-rose-100 disabled:opacity-50"
                >
                  Again (1d)
                </button>
                <button
                  disabled={reviewingCard}
                  onClick={() => handleCardReview('hard')}
                  className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2 text-sm font-medium text-amber-800 hover:bg-amber-100 disabled:opacity-50"
                >
                  Hard (2d)
                </button>
                <button
                  disabled={reviewingCard}
                  onClick={() => handleCardReview('good')}
                  className="rounded-xl bg-blue-50 border border-blue-200 px-4 py-2 text-sm font-medium text-blue-800 hover:bg-blue-100 disabled:opacity-50"
                >
                  Good (3d)
                </button>
                <button
                  disabled={reviewingCard}
                  onClick={() => handleCardReview('easy')}
                  className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2 text-sm font-medium text-emerald-800 hover:bg-emerald-100 disabled:opacity-50"
                >
                  Easy (5d)
                </button>
              </div>
            )}
          </div>
        ) : (
          <p className="text-sm text-slate-400 text-center py-8">No flashcards yet. Import notes above to create a deck.</p>
        )}
      </div>

      {/* Active Recall Quiz & Study Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="studio-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
            <div className="flex items-center space-x-2.5">
              <Award className="h-4 w-4 text-violet-600" />
              <h3 className="text-base font-semibold text-slate-900">Active Recall Quiz</h3>
              {mcqs.length > 0 && (
                <span className="rounded-md bg-violet-50 px-2.5 py-0.5 text-xs text-violet-700 border border-violet-200 font-mono tabular-nums">
                  Q{currentQuizIdx + 1} / {mcqs.length}
                </span>
              )}
            </div>

            <div className="flex items-center space-x-1.5">
              <button
                onClick={handlePrevQuestion}
                disabled={mcqs.length <= 1}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={handleNextQuestion}
                disabled={mcqs.length <= 1}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {currentQuiz ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 space-y-4 text-sm">
              <div className="flex justify-between items-start gap-2">
                <p className="font-semibold text-slate-900 leading-snug">{currentQuiz.question}</p>
                <span className="rounded-md bg-white px-2.5 py-0.5 text-xs text-violet-700 font-mono border border-violet-200 shrink-0">
                  {currentQuiz.topic}
                </span>
              </div>

              <div className="space-y-2">
                {currentQuiz.options.map((opt, oIdx) => {
                  const isSelected = selectedOptionIdx === oIdx;
                  const isAnsweredCorrect = quizResult && quizResult.correctIndex === oIdx;
                  const isAnsweredWrong = quizResult && isSelected && !quizResult.isCorrect;

                  return (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => handleQuizSelect(oIdx)}
                      className={`w-full text-left rounded-xl p-3 border transition ${
                        isAnsweredCorrect
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-950 font-medium'
                          : isAnsweredWrong
                          ? 'border-rose-400 bg-rose-50 text-rose-950 font-medium'
                          : isSelected
                          ? 'border-violet-600 bg-violet-50 text-violet-950 font-medium'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {String.fromCharCode(65 + oIdx)}. {opt}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={handleQuizSubmit}
                  disabled={submittingQuiz || selectedOptionIdx === null}
                  className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50"
                >
                  {submittingQuiz ? 'Checking...' : 'Check Answer'}
                </button>

                {mcqs.length > 1 && (
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="text-sm font-medium text-violet-700 hover:underline"
                  >
                    Next Question →
                  </button>
                )}
              </div>

              {quizResult && (
                <div
                  className={`rounded-xl p-3.5 text-sm space-y-1 border ${
                    quizResult.isCorrect
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-rose-50 border-rose-200 text-rose-900'
                  }`}
                >
                  <div className="flex items-center space-x-1.5 font-semibold">
                    {quizResult.isCorrect ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                    <span>{quizResult.isCorrect ? 'Correct!' : 'Incorrect'}</span>
                  </div>
                  <p className="text-xs leading-relaxed">{quizResult.explanation}</p>
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-slate-400 text-center py-8">No quiz questions available yet.</p>
          )}
        </div>

        {/* Study Schedule */}
        <div className="studio-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
            <div className="flex items-center space-x-2.5">
              <Calendar className="h-4 w-4 text-blue-600" />
              <h3 className="text-base font-semibold text-slate-900">Adaptive Study Schedule</h3>
            </div>
            <button
              onClick={handleRefreshSchedule}
              disabled={refreshingSchedule}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 text-blue-600 ${refreshingSchedule ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {schedule.length > 0 ? (
              schedule.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-sm space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900">{item.day}</span>
                    <span className="text-xs text-blue-700 font-mono tabular-nums font-medium">
                      {item.duration_minutes} mins
                    </span>
                  </div>
                  <p className="text-slate-800 font-medium">{item.focus_topic}</p>
                  <p className="text-xs text-slate-500">Drill: {item.active_recall_drill}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400 text-center py-8">No schedule generated yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* Imported Study Materials & Summaries */}
      {materials.length > 0 && (
        <div className="studio-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
            <div className="flex items-center space-x-2.5">
              <FileText className="h-4 w-4 text-violet-600" />
              <h3 className="text-base font-semibold text-slate-900">Imported Materials & Summaries</h3>
            </div>
            <span className="text-xs text-slate-400 tabular-nums">{materials.length} saved</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {materials.map((mat) => (
              <div
                key={mat.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-semibold text-slate-900">{mat.title}</h4>
                  <span className="rounded-md bg-violet-50 px-2.5 py-0.5 text-xs font-mono text-violet-700 border border-violet-200 shrink-0">
                    {mat.topic}
                  </span>
                </div>
                {mat.summary && (
                  <p className="text-xs text-slate-600 leading-relaxed">{mat.summary}</p>
                )}
                {mat.key_concepts && mat.key_concepts.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {mat.key_concepts.map((c, idx) => (
                      <span
                        key={idx}
                        className="rounded-md bg-white px-2.5 py-0.5 text-xs text-slate-700 border border-slate-200"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
