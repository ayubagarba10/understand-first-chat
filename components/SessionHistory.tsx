import React from 'react';
import { Session, Quiz, QuizStatus } from '../types';

interface SessionHistoryProps {
  sessions: Session[];
  quizzes: Quiz[];
  onExport: () => void;
}

export const SessionHistory: React.FC<SessionHistoryProps> = ({ sessions, quizzes, onExport }) => {
  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto h-full overflow-y-auto custom-scrollbar">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-slate-800">Learning History</h2>
          <p className="text-sm text-slate-500">Track your journey across all subjects</p>
        </div>
        <button 
          onClick={onExport}
          className="flex items-center justify-center gap-2 bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-md active:scale-95 text-sm"
        >
          Export Data
        </button>
      </div>

      {sessions.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-3xl p-8 md:p-12 text-center">
          <div className="text-5xl md:text-6xl mb-4">📚</div>
          <h3 className="text-xl font-bold text-slate-800">No sessions yet</h3>
          <p className="text-slate-500 max-w-xs mx-auto mt-2 text-sm">Your progress will appear here once you start learning.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:gap-6">
          {sessions.map(session => {
            const sessionQuizzes = quizzes.filter(q => q.sessionId === session.sessionId);
            const latestQuiz = sessionQuizzes.length > 0 ? sessionQuizzes[sessionQuizzes.length - 1] : null;

            return (
              <div key={session.sessionId} className="bg-white border border-slate-200 rounded-2xl md:rounded-3xl p-5 md:p-6 shadow-sm flex flex-col md:flex-row md:items-center gap-4 md:gap-6">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="bg-slate-100 text-slate-500 text-[9px] md:text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                      {new Date(session.createdAt).toLocaleDateString()}
                    </span>
                    {latestQuiz?.status === QuizStatus.PASSED && (
                      <span className="bg-green-100 text-green-700 text-[9px] md:text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                        Mastered
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg md:text-xl font-bold text-slate-800 mb-1">{session.topic}</h3>
                  <p className="text-xs md:text-sm text-slate-500 italic line-clamp-2">
                    {session.aiSummary || "Summary processing..."}
                  </p>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-6 border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6">
                  <div className="flex gap-6">
                    <div className="text-center">
                      <div className="text-xl md:text-2xl font-bold text-slate-800">{sessionQuizzes.length}</div>
                      <div className="text-[9px] md:text-[10px] text-slate-400 font-bold uppercase">Quizzes</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl md:text-2xl font-bold text-indigo-600">{latestQuiz?.score || '--'}%</div>
                      <div className="text-[9px] md:text-[10px] text-slate-400 font-bold uppercase">Score</div>
                    </div>
                  </div>
                  <button className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 transition-all">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 1.414L10.586 9H7a1 1 0 100 2h3.586l-1.293 1.293a1 1 0 101.414 1.414l3-3a1 1 0 000-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
