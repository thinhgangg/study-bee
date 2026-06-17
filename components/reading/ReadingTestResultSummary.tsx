"use client";

import React, { useMemo, useState } from "react";
import {
  Award,
  Clock,
  CheckCircle2,
  XCircle,
  HelpCircle,
  RotateCcw,
  BookOpen,
  ChevronRight,
  ThumbsUp,
  ThumbsDown,
  Sparkles,
  Trophy,
  BarChart2,
} from "lucide-react";
import type { ReadingAttemptResult, ReadingTestDetail } from "@/lib/reading.types";

interface ReadingTestResultSummaryProps {
  results: ReadingAttemptResult[];
  test: ReadingTestDetail;
  onReview: () => void;
  onTryAgain: () => void;
}

const QUESTION_TYPE_LABELS: Record<string, string> = {
  multiple_choice: "Trắc nghiệm (Multiple Choice)",
  true_false_not_given: "Đúng / Sai / Không đề cập (True/False/Not Given)",
  matching_headings: "Nối tiêu đề (Matching Headings)",
  matching_information: "Nối thông tin (Matching Information)",
  summary_completion: "Hoàn thành đoạn tóm tắt (Summary Completion)",
  sentence_completion: "Hoàn thành câu (Sentence Completion)",
  diagram_labeling: "Nhãn sơ đồ (Diagram Labeling)",
};

export function ReadingTestResultSummary({
  results,
  test,
  onReview,
  onTryAgain,
}: ReadingTestResultSummaryProps) {
  const [feedback, setFeedback] = useState<"like" | "dislike" | null>(null);
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  // Consolidated statistics
  const totalQuestions = useMemo(() => {
    return results.reduce((acc, r) => acc + r.total_questions, 0);
  }, [results]);

  const correctCount = useMemo(() => {
    return results.reduce((acc, r) => acc + r.correct_count, 0);
  }, [results]);

  const skippedCount = useMemo(() => {
    let skipped = 0;
    results.forEach((r) => {
      skipped += r.user_reading_answers.filter(
        (ans) => !ans.user_answer || ans.user_answer.trim() === ""
      ).length;
    });
    return skipped;
  }, [results]);

  const incorrectCount = totalQuestions - correctCount - skippedCount;
  const accuracyPercent = Math.round((correctCount / totalQuestions) * 100) || 0;

  // sum total time taken
  const timeTakenSeconds = useMemo(() => {
    return results.reduce((acc, r) => acc + (r.time_taken_seconds || 0), 0);
  }, [results]);

  const timeFormatted = useMemo(() => {
    const mins = Math.floor(timeTakenSeconds / 60);
    const secs = timeTakenSeconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }, [timeTakenSeconds]);

  // Calculate IELTS Band Score (scaled to 40 questions)
  const bandScore = useMemo(() => {
    if (totalQuestions === 0) return 1.0;
    const scaledCorrect = Math.round((correctCount / totalQuestions) * 40);
    
    if (scaledCorrect >= 39) return 9.0;
    if (scaledCorrect >= 37) return 8.5;
    if (scaledCorrect >= 35) return 8.0;
    if (scaledCorrect >= 32) return 7.5;
    if (scaledCorrect >= 30) return 7.0;
    if (scaledCorrect >= 27) return 6.5;
    if (scaledCorrect >= 23) return 6.0;
    if (scaledCorrect >= 19) return 5.5;
    if (scaledCorrect >= 15) return 5.0;
    if (scaledCorrect >= 13) return 4.5;
    if (scaledCorrect >= 10) return 4.0;
    if (scaledCorrect >= 6) return 3.5;
    if (scaledCorrect >= 4) return 3.0;
    return 2.5;
  }, [correctCount, totalQuestions]);

  const xpGained = correctCount * 25 + 50;

  // Breakdown by passage
  const passageBreakdown = useMemo(() => {
    return test.passages.map((p) => {
      const passageResult = results.find((r) => r.passage_id === p.id);
      const correct = passageResult?.correct_count ?? 0;
      const total = p.reading_questions.length;
      const pct = Math.round((correct / total) * 100) || 0;

      return {
        id: p.id,
        number: p.passage_number,
        title: p.title,
        correct,
        total,
        accuracy: pct,
      };
    });
  }, [results, test]);

  // Breakdown by question type
  const typeStats = useMemo(() => {
    const stats: Record<
      string,
      { total: number; correct: number; incorrect: number; skipped: number }
    > = {};

    // Map question ID to type
    const questionTypes: Record<string, string> = {};
    test.passages.forEach((p) => {
      p.reading_questions.forEach((q) => {
        questionTypes[q.id] = q.question_type;
      });
    });

    results.forEach((r) => {
      r.user_reading_answers.forEach((ans) => {
        const qType = questionTypes[ans.question_id] || "unknown";
        if (!stats[qType]) {
          stats[qType] = { total: 0, correct: 0, incorrect: 0, skipped: 0 };
        }
        
        stats[qType].total += 1;
        if (ans.is_correct) {
          stats[qType].correct += 1;
        } else if (!ans.user_answer || ans.user_answer.trim() === "") {
          stats[qType].skipped += 1;
        } else {
          stats[qType].incorrect += 1;
        }
      });
    });

    return Object.entries(stats).map(([type, counts]) => {
      const accuracy = Math.round((counts.correct / counts.total) * 100) || 0;
      let badge = "Cố gắng thêm nhé! 🍯";
      let badgeColor = "bg-amber-50 text-amber-600 border-amber-200";
      
      if (accuracy === 100) {
        badge = "Tuyệt đỉnh! 👑";
        badgeColor = "bg-emerald-50 text-emerald-600 border-emerald-200";
      } else if (accuracy >= 75) {
        badge = "Siêu đẳng! 🌟";
        badgeColor = "bg-yellow-50 text-yellow-600 border-yellow-200";
      } else if (accuracy >= 50) {
        badge = "Khá tốt! 👍";
        badgeColor = "bg-blue-50 text-blue-600 border-blue-200";
      }

      return {
        type,
        label: QUESTION_TYPE_LABELS[type] || type,
        ...counts,
        accuracy,
        badge,
        badgeColor,
      };
    });
  }, [results, test]);

  const handleFeedback = (type: "like" | "dislike") => {
    setSubmittingFeedback(true);
    setTimeout(() => {
      setFeedback(type);
      setSubmittingFeedback(false);
    }, 400);
  };

  // Progress ring variables
  const radius = 60;
  const strokeWidth = 12;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (accuracyPercent / 100) * circumference;

  return (
    <div className="min-h-screen bg-[#FFFDF5] text-gray-900 pb-16 px-4 pt-6 overflow-y-auto reading-scrollbar">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Celebration Header */}
        <div className="relative overflow-hidden rounded-3xl border-2 border-yellow-200 bg-white p-8 shadow-[0_8px_30px_rgb(250,204,21,0.06)] text-center">
          <div className="absolute top-2 right-4 text-yellow-300">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div className="absolute bottom-4 left-6 text-yellow-300">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>

          <div className="flex flex-col items-center">
            <div className="relative w-32 h-32 flex items-center justify-center bg-yellow-100 rounded-full">
              <Trophy className="w-16 h-16 text-yellow-600 animate-bounce" />
            </div>
            
            <h1 className="mt-5 font-bold text-3xl text-gray-900 tracking-tight">
              {bandScore >= 7.0 ? "Thành tích tuyệt đỉnh! 👑" : bandScore >= 5.5 ? "Kết quả rất tốt! 🎉" : "Hoàn thành thử thách! 👏"}
            </h1>
            <p className="mt-2 text-sm text-gray-500 max-w-lg">
              Chúc mừng bạn đã hoàn thành bài thi <span className="font-semibold text-yellow-700">{test.title}</span> gồm 3 Passages.
            </p>
          </div>
        </div>

        {/* IELTS score and stats */}
        <div className="grid md:grid-cols-5 gap-6">
          {/* Circular accuracy progress ring */}
          <div className="md:col-span-2 rounded-3xl border-2 border-yellow-200 bg-white p-6 shadow-[0_8px_30px_rgb(250,204,21,0.04)] flex flex-col items-center justify-center text-center">
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-6">Tỉ lệ chính xác</h2>
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  stroke="#F3F4F6"
                  strokeWidth={strokeWidth}
                  fill="transparent"
                />
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  stroke="#EAB308"
                  strokeWidth={strokeWidth}
                  fill="transparent"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  className="transition-[stroke-dashoffset] duration-1000 ease-out"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-black text-gray-800">{correctCount}/{totalQuestions}</span>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wide">câu trả lời đúng</span>
              </div>
            </div>

            <div className="mt-6 w-full grid grid-cols-3 gap-2 border-t border-gray-100 pt-4 text-[11px] font-semibold">
              <div className="flex flex-col items-center">
                <span className="flex items-center gap-1 text-emerald-600">
                  <CheckCircle2 className="w-3 h-3 shrink-0" /> Đúng
                </span>
                <span className="text-sm font-bold text-gray-800 mt-1">{correctCount}</span>
              </div>
              <div className="flex flex-col items-center border-x border-gray-100">
                <span className="flex items-center gap-1 text-rose-500">
                  <XCircle className="w-3 h-3 shrink-0" /> Sai
                </span>
                <span className="text-sm font-bold text-gray-800 mt-1">{incorrectCount}</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="flex items-center gap-1 text-gray-400">
                  <HelpCircle className="w-3 h-3 shrink-0" /> Bỏ qua
                </span>
                <span className="text-sm font-bold text-gray-800 mt-1">{skippedCount}</span>
              </div>
            </div>
          </div>

          {/* IELTS Band score & other actions */}
          <div className="md:col-span-3 grid grid-cols-2 gap-4">
            
            {/* Converted IELTS Band Score */}
            <div className="rounded-3xl border-2 border-yellow-200 bg-white p-5 shadow-[0_8px_30px_rgb(250,204,21,0.04)] flex flex-col justify-between relative overflow-hidden group">
              <div className="absolute -right-2 -bottom-2 text-yellow-100/70 group-hover:scale-110 transition-transform duration-300">
                <Award className="w-24 h-24 stroke-[1.5]" />
              </div>
              <div className="z-10">
                <div className="flex items-center justify-center w-10 h-10 rounded-2xl bg-yellow-100 text-yellow-600 mb-4 font-black text-sm">
                  IELTS
                </div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">IELTS Reading Band</p>
                <h3 className="text-4xl font-black text-yellow-600 mt-1">Band {bandScore.toFixed(1)}</h3>
              </div>
              <p className="text-[10px] text-gray-400 mt-4 z-10">Quy đổi ước tính dựa trên Academic Reading</p>
            </div>

            {/* Time Elapsed and XP Reward */}
            <div className="rounded-3xl border-2 border-yellow-200 bg-white p-5 shadow-[0_8px_30px_rgb(250,204,21,0.04)] flex flex-col justify-between relative overflow-hidden group">
              <div className="absolute -right-2 -bottom-2 text-amber-50/50 group-hover:scale-110 transition-transform duration-300">
                <Clock className="w-24 h-24 stroke-[1.5]" />
              </div>
              <div className="z-10">
                <div className="flex items-center justify-center w-10 h-10 rounded-2xl bg-amber-100 text-amber-600 mb-4">
                  <Clock className="w-5 h-5" />
                </div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Thời gian hoàn thành</p>
                <h3 className="text-3xl font-black text-gray-800 mt-1">{timeFormatted}</h3>
              </div>
              <p className="text-[10px] text-gray-400 mt-4 z-10">+{xpGained} XP thưởng điểm danh</p>
            </div>

            {/* Action buttons */}
            <div className="col-span-2 grid grid-cols-2 gap-3 mt-1">
              <button
                type="button"
                onClick={onReview}
                className="flex items-center justify-center gap-2 rounded-2xl bg-gray-900 hover:bg-gray-800 text-yellow-300 py-4 px-6 text-sm font-bold shadow-lg hover:shadow-yellow-100 transition-all duration-300 hover:-translate-y-0.5"
              >
                <BookOpen className="w-4 h-4 shrink-0" />
                Xem giải thích chi tiết
                <ChevronRight className="w-4 h-4 shrink-0 ml-1" />
              </button>
              <button
                type="button"
                onClick={onTryAgain}
                className="flex items-center justify-center gap-2 rounded-2xl border-2 border-yellow-300 hover:border-yellow-400 bg-white hover:bg-yellow-50/40 text-yellow-700 py-4 px-6 text-sm font-bold shadow-sm transition-all duration-300 hover:-translate-y-0.5"
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                Làm lại bài thi
              </button>
            </div>
          </div>
        </div>

        {/* Breakdown by Passage */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2 px-1">
            <BarChart2 className="w-5 h-5 text-yellow-500" />
            Chi tiết kết quả theo từng Passage
          </h2>
          
          <div className="grid md:grid-cols-3 gap-4">
            {passageBreakdown.map((pb) => (
              <div
                key={pb.id}
                className="rounded-2xl border-2 border-yellow-100 bg-white p-5 shadow-[0_4px_15px_rgb(250,204,21,0.02)] flex flex-col justify-between"
              >
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-yellow-600">Passage {pb.number}</h4>
                  <h3 className="text-sm font-bold text-gray-800 line-clamp-1 mt-1">{pb.title}</h3>
                  
                  <div className="mt-4 flex items-center gap-3 justify-between">
                    <div className="flex-1 bg-gray-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-yellow-400 h-full rounded-full transition-all duration-1000"
                        style={{ width: `${pb.accuracy}%` }}
                      />
                    </div>
                    <span className="text-sm font-black text-gray-700 shrink-0">{pb.accuracy}%</span>
                  </div>
                </div>
                <div className="mt-4 text-xs font-bold text-gray-500 border-t border-gray-50 pt-3 flex justify-between">
                  <span>Số câu đúng:</span>
                  <span className="text-yellow-700">{pb.correct} / {pb.total}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Breakdown by Question Type */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2 px-1">
            <Trophy className="w-5 h-5 text-yellow-500" />
            Phân tích năng lực theo dạng câu hỏi
          </h2>

          <div className="grid sm:grid-cols-2 gap-4">
            {typeStats.map((stat) => (
              <div 
                key={stat.type} 
                className="rounded-2xl border-2 border-yellow-100 bg-white p-5 shadow-[0_4px_15px_rgb(250,204,21,0.02)] flex flex-col justify-between hover:border-yellow-200 transition-colors duration-300"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-sm font-bold text-gray-800 leading-tight">{stat.label}</span>
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${stat.badgeColor} shrink-0`}>
                      {stat.badge}
                    </span>
                  </div>
                  
                  <div className="mt-4 flex items-center gap-4">
                    <div className="flex-1 bg-gray-100 h-2.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-yellow-400 h-full rounded-full transition-all duration-1000 ease-out" 
                        style={{ width: `${stat.accuracy}%` }}
                      />
                    </div>
                    <span className="text-sm font-black text-gray-700 shrink-0">{stat.accuracy}%</span>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-3 text-xs text-gray-400 font-semibold border-t border-gray-50 pt-3">
                  <span>Tổng: <strong className="text-gray-700">{stat.total} câu</strong></span>
                  <span>·</span>
                  <span className="text-emerald-600">Đúng: <strong>{stat.correct}</strong></span>
                  <span>·</span>
                  <span className="text-rose-500">Sai: <strong>{stat.incorrect}</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Suggestion / Recommendations */}
        <div className="rounded-3xl border-2 border-dashed border-yellow-300 bg-yellow-50/20 p-6 text-center">
          {feedback ? (
            <div className="flex flex-col items-center py-4">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-3">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-gray-800">Cảm ơn phản hồi của bạn! 🐝</h4>
              <p className="text-xs text-gray-500 mt-1">StudyBee sẽ liên tục tối ưu hóa độ khó đề thi phù hợp với bạn.</p>
            </div>
          ) : (
            <div>
              <h4 className="font-bold text-gray-800 text-sm">
                Bạn có thấy độ khó của bài thi thử này phù hợp với mục tiêu band score của mình không?
              </h4>
              <p className="text-xs text-gray-500 mt-1 mb-4">Hãy giúp chúng tôi cải thiện chất lượng học tập.</p>
              
              <div className="flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => handleFeedback("like")}
                  className="flex items-center gap-2 rounded-xl border border-yellow-200 bg-white hover:bg-yellow-50 px-4 py-2.5 text-xs font-bold text-yellow-800 transition-colors shadow-sm"
                >
                  <ThumbsUp className="w-4 h-4 text-yellow-600" />
                  Độ khó phù hợp
                </button>
                <button
                  type="button"
                  onClick={() => handleFeedback("dislike")}
                  className="flex items-center gap-2 rounded-xl border border-yellow-200 bg-white hover:bg-yellow-50 px-4 py-2.5 text-xs font-bold text-yellow-800 transition-colors shadow-sm"
                >
                  <ThumbsDown className="w-4 h-4 text-yellow-600" />
                  Quá dễ / Quá khó
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
