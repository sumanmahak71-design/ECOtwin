import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Clock, HelpCircle, Trophy } from 'lucide-react';
import { useEco } from '../context/EcoContext';
import { QUIZ_CONTESTS } from '../data/seedData';
import { QuizContest } from '../types/ecotwin';

export function QuizSection() {
  const { t, language, currentUser, quizAttempts, recordQuizAttempt } = useEco();
  const [activeQuiz, setActiveQuiz] = useState<QuizContest | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [finishedResult, setFinishedResult] = useState<{
    score: number;
    total: number;
    pointsEarned: number;
  } | null>(null);

  useEffect(() => {
    if (!activeQuiz || finishedResult) return;
    if (secondsLeft <= 0) {
      finishContest(correctCount);
      return;
    }
    const timer = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(timer);
  }, [activeQuiz, secondsLeft, finishedResult]);

  const startContest = (contest: QuizContest) => {
    setActiveQuiz(contest);
    setQuestionIndex(0);
    setSelectedOption(null);
    setAnswered(false);
    setCorrectCount(0);
    setSecondsLeft(contest.durationSeconds);
    setFinishedResult(null);
  };

  const finishContest = async (finalCorrect: number) => {
    if (!activeQuiz || finishedResult) return;
    const earned = activeQuiz.basePoints + finalCorrect * activeQuiz.bonusPerCorrect;
    const elapsed = Math.max(1, activeQuiz.durationSeconds - secondsLeft);
    setFinishedResult({
      score: finalCorrect,
      total: activeQuiz.questions.length,
      pointsEarned: earned,
    });
    await recordQuizAttempt({
      quizId: activeQuiz.id,
      quizTitle: language === 'hi' ? activeQuiz.titleHi : activeQuiz.title,
      cadence: activeQuiz.cadence,
      score: finalCorrect,
      totalQuestions: activeQuiz.questions.length,
      pointsEarned: earned,
      timeTakenSeconds: elapsed,
    });
  };

  const handleLockAnswer = () => {
    if (selectedOption === null || !activeQuiz || answered) return;
    const q = activeQuiz.questions[questionIndex];
    const isCorrect = selectedOption === q.correctIndex;
    setAnswered(true);
    if (isCorrect) {
      setCorrectCount((c) => c + 1);
    }
  };

  const handleNext = () => {
    if (!activeQuiz) return;
    if (questionIndex + 1 < activeQuiz.questions.length) {
      setQuestionIndex((i) => i + 1);
      setSelectedOption(null);
      setAnswered(false);
    } else {
      finishContest(correctCount);
    }
  };

  const userAttempts = quizAttempts.filter((a) => a.userId === currentUser.uid);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          {t.quiz.title}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{t.quiz.subtitle}</p>
      </div>

      {/* Active Quiz Runner */}
      {activeQuiz && (
        <div className="bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-800 rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase">
                {activeQuiz.cadence}
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {language === 'hi' ? activeQuiz.titleHi : activeQuiz.title}
              </h3>
            </div>
            <div className="flex items-center gap-4">
              {!finishedResult && (
                <div className="flex items-center gap-1.5 font-mono-num text-sm font-semibold text-amber-700 dark:text-amber-400">
                  <Clock className="w-4 h-4" />
                  <span>
                    {t.quiz.timeLeft}: {secondsLeft}s
                  </span>
                </div>
              )}
              <button
                onClick={() => setActiveQuiz(null)}
                className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
              >
                Close
              </button>
            </div>
          </div>

          {finishedResult ? (
            <div className="py-6 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <h4 className="font-display text-xl font-bold">{t.quiz.scoreResult}</h4>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Score: <strong className="font-mono-num">{finishedResult.score}/{finishedResult.total}</strong> · Earned{' '}
                <strong className="font-mono-num text-emerald-700 dark:text-emerald-400">
                  +{finishedResult.pointsEarned} Green Points
                </strong>
              </p>
              <button
                onClick={() => setActiveQuiz(null)}
                className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800"
              >
                Back to Contests
              </button>
            </div>
          ) : (
            (() => {
              const q = activeQuiz.questions[questionIndex];
              const qText = language === 'hi' ? q.questionHi : q.question;
              const opts = language === 'hi' ? q.optionsHi : q.options;
              const explanation = language === 'hi' ? q.explanationHi : q.explanation;

              return (
                <div className="space-y-4">
                  <div className="text-xs text-slate-500 font-mono-num">
                    {t.quiz.questionOf} {questionIndex + 1} / {activeQuiz.questions.length}
                  </div>
                  <div className="text-base font-semibold text-slate-900 dark:text-white">{qText}</div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {opts.map((opt, idx) => {
                      const isSelected = selectedOption === idx;
                      const isRight = idx === q.correctIndex;
                      let style =
                        'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700';
                      if (answered) {
                        if (isRight) {
                          style = 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-100';
                        } else if (isSelected) {
                          style = 'border-red-500 bg-red-50 dark:bg-red-950/50 text-red-900 dark:text-red-100';
                        }
                      } else if (isSelected) {
                        style = 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40';
                      }

                      return (
                        <button
                          key={idx}
                          disabled={answered}
                          onClick={() => setSelectedOption(idx)}
                          className={`p-3.5 rounded-xl border text-left text-sm font-medium eco-transition ${style}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {answered && (
                    <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-300">
                      {explanation}
                    </div>
                  )}

                  <div className="flex justify-end gap-3 pt-2">
                    {!answered ? (
                      <button
                        disabled={selectedOption === null}
                        onClick={handleLockAnswer}
                        className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-xs font-semibold"
                      >
                        {t.quiz.submitAnswer}
                      </button>
                    ) : (
                      <button
                        onClick={handleNext}
                        className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
                      >
                        {questionIndex + 1 < activeQuiz.questions.length
                          ? t.quiz.nextQuestion
                          : t.quiz.finishQuiz}
                      </button>
                    )}
                  </div>
                </div>
              );
            })()
          )}
        </div>
      )}

      {/* Contest Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {QUIZ_CONTESTS.map((contest) => (
          <div
            key={contest.id}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-semibold text-emerald-700 dark:text-emerald-400 capitalize">
                  {contest.cadence}
                </span>
                <span className="font-mono-num">
                  {contest.questions.length} Qs · {contest.durationSeconds}s
                </span>
              </div>
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                {language === 'hi' ? contest.titleHi : contest.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {language === 'hi' ? contest.descriptionHi : contest.description}
              </p>
              <div className="text-xs font-medium text-emerald-800 dark:text-emerald-300 pt-1">
                {language === 'hi' ? contest.prizeSummaryHi : contest.prizeSummary}
              </div>
            </div>

            <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="text-xs text-slate-500 font-medium">{t.quiz.contestWinners}</div>
              <div className="space-y-1">
                {contest.winners.map((w, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <span className="text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Trophy className="w-3 h-3 text-amber-500" /> {w.name}
                    </span>
                    <span className="font-mono-num text-slate-500">{w.reward}</span>
                  </div>
                ))}
              </div>
              <button
                onClick={() => startContest(contest)}
                className="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center justify-center gap-2 eco-transition"
              >
                <HelpCircle className="w-4 h-4" />
                <span>{t.quiz.startQuiz}</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Attempt History */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Award className="w-4 h-4 text-emerald-600" />
          <span>{t.quiz.recentAttempts}</span>
        </h3>
        {userAttempts.length === 0 ? (
          <p className="text-sm text-slate-500">Complete any contest above to record your first quiz score.</p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {userAttempts.map((a) => (
              <div key={a.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                <div>
                  <div className="font-semibold text-slate-900 dark:text-slate-100">{a.quizTitle}</div>
                  <div className="text-slate-500 mt-0.5 capitalize">
                    {a.cadence} · {a.timeTakenSeconds}s
                  </div>
                </div>
                <div className="text-right font-mono-num">
                  <div className="font-semibold text-emerald-700 dark:text-emerald-400">
                    +{a.pointsEarned} pts
                  </div>
                  <div className="text-slate-500">
                    {a.score}/{a.totalQuestions}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
