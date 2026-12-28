import { useState, type MouseEvent } from 'react';
import { FUN_QUIZ } from '../data/birthdayData';

interface FunQuizSectionProps {
  onAnswerBurst: (x: number, y: number) => void;
  onComplete: () => void;
}

export function FunQuizSection({ onAnswerBurst, onComplete }: FunQuizSectionProps) {
  const [quizIdx, setQuizIdx] = useState(0);
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);

  const isDone = quizIdx >= FUN_QUIZ.length;
  const currentQuestion = !isDone ? FUN_QUIZ[quizIdx] : null;
  const pickedOption =
    currentQuestion && pickedIdx !== null ? currentQuestion.options[pickedIdx] : null;

  const handlePick = (optIdx: number, e: MouseEvent<HTMLButtonElement>) => {
    if (pickedIdx !== null) return;
    setPickedIdx(optIdx);
    const r = e.currentTarget.getBoundingClientRect();
    onAnswerBurst(r.left + r.width / 2, r.top);
  };

  const handleNext = () => {
    const nextIdx = quizIdx + 1;
    setQuizIdx(nextIdx);
    setPickedIdx(null);
    if (nextIdx >= FUN_QUIZ.length) {
      onComplete();
    }
  };

  const handleRestart = () => {
    setQuizIdx(0);
    setPickedIdx(null);
  };

  return (
    <section id="quizSection" className="section-wrap">
      <div className="sec-head reveal">
        <span className="sec-badge sb-sky">😄 মজার বার্থডে কুইজ</span>
        <h2 className="sec-title">
          <span className="font-en">18</span> বছরে হামজার ভাইব চেক!
        </h2>
        <p className="sec-desc">কোনো ভুল উত্তর নেই — শুধু মজা করে ট্যাপ করো!</p>
      </div>

      <div className="quiz-card reveal" id="quizCard">
        {isDone ? (
          <>
            <div className="q-done-badge" aria-hidden="true">
              🏆🎉
            </div>
            <h3 className="q-question">
              <span className="font-en">100/100</span>! হামজা অফিশিয়ালি আল্ট্রা-কুল{' '}
              <span className="font-en">18</span>!
            </h3>
            <p className="mb-4 text-[color:var(--ink-soft)]">
              সার্টিফিকেট:{' '}
              <strong>
                লেভেল <span className="font-en">18</span> চ্যাম্পিয়ন ভাই!
              </strong>{' '}
              মাশাআল্লাহ সবসময় এভাবেই হাসিখুশি থেকো।
            </p>
            <button
              id="restartQuizBtn"
              className="fun-pill-btn btn-violet"
              type="button"
              onClick={handleRestart}
            >
              আবার খেলো ↺
            </button>
          </>
        ) : (
          currentQuestion && (
            <>
              <span className="q-progress">
                প্রশ্ন{' '}
                <span className="font-en">
                  {quizIdx + 1} / {FUN_QUIZ.length}
                </span>
              </span>
              <h3 className="q-question">{currentQuestion.question}</h3>
              <div className="q-options">
                {currentQuestion.options.map((opt, idx) => (
                  <button
                    key={opt.text}
                    type="button"
                    className={`q-opt-btn${pickedIdx === idx ? ' picked' : ''}`}
                    onClick={(e) => handlePick(idx, e)}
                    aria-pressed={pickedIdx === idx}
                  >
                    {opt.text}
                  </button>
                ))}
              </div>

              {pickedOption && (
                <div id="qReactionBox">
                  <div className="q-reaction" role="status">
                    {pickedOption.reply}
                  </div>
                  <div className="mt-3">
                    <button
                      id="nextQuizBtn"
                      className="fun-pill-btn btn-coral"
                      type="button"
                      onClick={handleNext}
                    >
                      {quizIdx === FUN_QUIZ.length - 1 ? 'ফলাফল দেখো 🏆' : 'পরের প্রশ্ন →'}
                    </button>
                  </div>
                </div>
              )}
            </>
          )
        )}
      </div>
    </section>
  );
}
