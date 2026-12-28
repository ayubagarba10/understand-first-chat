import React, { useState, useEffect, useRef } from 'react';
import { Quiz, Question, QuizStatus } from '../types';
import { COACH_AVATAR } from '../constants';

interface QuizModalProps {
  quiz: Quiz;
  onFinish: (score: number, wrongAnswers: Question[]) => void;
  timerDuration: number;
}

export const QuizModal: React.FC<QuizModalProps> = ({ quiz, onFinish, timerDuration }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(timerDuration);
  const [wrongAnswers, setWrongAnswers] = useState<Question[]>([]);
  const [questionQueue, setQuestionQueue] = useState<Question[]>(quiz.questions);
  const [finished, setFinished] = useState(false);
  
  const currentQuestion = questionQueue[currentIndex];
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (finished) return;
    
    if (timerDuration > 0) {
      setTimeLeft(timerDuration);
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleAutoSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [currentIndex, finished]);

  const handleAutoSubmit = () => {
    if (!isAnswered) {
      handleAnswer(-1);
    }
  };

  const handleAnswer = (idx: number) => {
    if (isAnswered) return;
    if (timerRef.current) clearInterval(timerRef.current);

    setSelectedChoice(idx);
    setIsAnswered(true);

    const isCorrect = idx === currentQuestion.correctIndex;
    
    if (isCorrect) {
      setScore(prev => prev + 1);
    } else {
      setWrongAnswers(prev => [...prev, currentQuestion]);
      setQuestionQueue(prev => [...prev, { ...currentQuestion, attemptsCount: currentQuestion.attemptsCount + 1 }]);
    }
  };

  const nextQuestion = () => {
    if (currentIndex < questionQueue.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedChoice(null);
      setIsAnswered(false);
    } else {
      setFinished(true);
    }
  };

  const progress = ((currentIndex) / questionQueue.length) * 100;

  if (finished) {
    const finalScorePercent = Math.round((quiz.questions.length / (questionQueue.length)) * 100);
    return (
      <div className="fixed inset-0 z-50 bg-slate-900 md:bg-slate-900/90 md:backdrop-blur-md flex items-center justify-center">
        <div className="bg-white md:rounded-3xl w-full h-full md:h-auto md:max-w-lg p-6 md:p-8 text-center shadow-2xl overflow-y-auto flex flex-col justify-center">
          <div className="text-5xl md:text-6xl mb-4">🎉</div>
          <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-2">Quiz Complete!</h2>
          <p className="text-sm md:text-base text-slate-500 mb-8">You've successfully verified your understanding.</p>
          
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <div className="text-[10px] text-slate-400 font-bold uppercase mb-1">Status</div>
              <div className="text-lg md:text-xl font-bold text-green-600">PASSED</div>
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <div className="text-[10px] text-slate-400 font-bold uppercase mb-1">Efficiency</div>
              <div className="text-lg md:text-xl font-bold text-indigo-600">{finalScorePercent}%</div>
            </div>
          </div>

          <button
            onClick={() => onFinish(finalScorePercent, wrongAnswers)}
            className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold text-base md:text-lg hover:bg-indigo-700 shadow-lg active:scale-95 transition-all mt-auto md:mt-0"
          >
            Return to Learning
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900 md:bg-slate-900/90 md:backdrop-blur-md flex items-center justify-center">
      <div className="bg-white md:rounded-3xl w-full h-full md:h-auto md:max-w-2xl overflow-hidden shadow-2xl flex flex-col md:max-h-[90vh]">
        {/* Progress Bar */}
        <div className="h-1.5 w-full bg-slate-100 shrink-0">
          <div 
            className="h-full bg-indigo-500 transition-all duration-500" 
            style={{ width: `${progress}%` }}
          ></div>
        </div>

        <div className="p-5 md:p-8 flex-1 overflow-y-auto custom-scrollbar flex flex-col">
          <div className="flex justify-between items-center mb-6 md:mb-8 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 md:w-10 md:h-10 bg-indigo-100 rounded-xl flex items-center justify-center text-xl md:text-2xl">
                {COACH_AVATAR}
              </div>
              <div>
                <span className="block text-[10px] font-bold text-slate-400 uppercase">Q {currentIndex + 1} / {questionQueue.length}</span>
                <span className="text-slate-800 font-bold text-sm md:text-base">Concept Check</span>
              </div>
            </div>
            
            {timerDuration > 0 && (
              <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-mono font-bold text-sm md:text-lg ${
                timeLeft < 10 ? 'bg-red-50 text-red-600 animate-pulse-timer' : 'bg-slate-100 text-slate-600'
              }`}>
                {timeLeft}s
              </div>
            )}
          </div>

          <h3 className="text-lg md:text-2xl font-bold text-slate-800 mb-6 md:mb-8 leading-tight">
            {currentQuestion.text}
          </h3>

          <div className="grid gap-3 md:gap-4 flex-1">
            {currentQuestion.choices.map((choice, idx) => {
              const isCorrect = idx === currentQuestion.correctIndex;
              const isSelected = idx === selectedChoice;
              let btnClass = "bg-white border-2 border-slate-100 text-slate-700 hover:border-indigo-200 active:bg-slate-50";
              
              if (isAnswered) {
                if (isCorrect) btnClass = "bg-green-50 border-green-500 text-green-700";
                else if (isSelected) btnClass = "bg-red-50 border-red-500 text-red-700";
                else btnClass = "bg-slate-50 border-slate-100 text-slate-300 opacity-60";
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleAnswer(idx)}
                  disabled={isAnswered}
                  className={`w-full text-left p-3.5 md:p-5 rounded-2xl text-sm md:text-base font-medium transition-all flex items-center gap-3 md:gap-4 ${btnClass}`}
                >
                  <span className={`w-7 h-7 md:w-8 md:h-8 rounded-lg flex items-center justify-center flex-shrink-0 font-bold text-xs md:text-sm ${
                    isSelected ? 'bg-current text-white' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {String.fromCharCode(65 + idx)}
                  </span>
                  {choice}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div className={`mt-6 p-5 rounded-2xl animate-in fade-in slide-in-from-bottom-2 duration-300 shrink-0 ${
              selectedChoice === currentQuestion.correctIndex ? 'bg-green-50 border border-green-100' : 'bg-red-50 border border-red-100'
            }`}>
              <div className="flex items-start gap-3">
                <span className="text-xl">
                  {selectedChoice === currentQuestion.correctIndex ? '✅' : '❌'}
                </span>
                <div>
                  <h4 className={`font-bold mb-1 text-sm ${
                    selectedChoice === currentQuestion.correctIndex ? 'text-green-800' : 'text-red-800'
                  }`}>
                    {selectedChoice === currentQuestion.correctIndex ? 'Perfect!' : 'Not quite right...'}
                  </h4>
                  <p className={`text-xs md:text-sm leading-relaxed ${
                    selectedChoice === currentQuestion.correctIndex ? 'text-green-700' : 'text-red-700'
                  }`}>
                    {currentQuestion.explanation}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 md:p-6 border-t border-slate-100 bg-white flex justify-end shrink-0">
          <button
            onClick={nextQuestion}
            disabled={!isAnswered}
            className={`w-full md:w-auto px-10 py-3.5 rounded-xl font-bold transition-all shadow-md text-sm md:text-base ${
              isAnswered 
              ? 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95' 
              : 'bg-slate-100 text-slate-300 cursor-not-allowed'
            }`}
          >
            {currentIndex === questionQueue.length - 1 ? 'Finish Quiz' : 'Continue'}
          </button>
        </div>
      </div>
    </div>
  );
};
