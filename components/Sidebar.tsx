import React from 'react';
import { Session } from '../types';

interface SidebarProps {
  sessions: Session[];
  activeSessionId: string | null;
  onSelectSession: (id: string) => void;
  onDeleteSession: (id: string) => void;
  onNewTopic: () => void;
  isOpen: boolean;
  onToggle: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  sessions,
  activeSessionId,
  onSelectSession,
  onDeleteSession,
  onNewTopic,
  isOpen,
  onToggle
}) => {
  return (
    <div className={`
      fixed inset-y-0 left-0 z-40 w-72 bg-white border-r border-slate-200 flex flex-col transition-transform duration-300 transform
      ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      lg:relative lg:translate-x-0
    `}>
      <div className="p-4 border-b border-slate-100 flex items-center justify-between shrink-0">
        <h2 className="font-bold text-slate-800 text-sm uppercase tracking-widest">My Topics</h2>
        <button onClick={onToggle} className="lg:hidden p-1 text-slate-400">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="p-4 shrink-0">
        <button
          onClick={onNewTopic}
          className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 transition-all shadow-md active:scale-95"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
          </svg>
          New Topic
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
        {sessions.length === 0 ? (
          <div className="text-center py-10 opacity-50">
            <p className="text-xs text-slate-500 italic">No topics yet.</p>
          </div>
        ) : (
          sessions.sort((a, b) => b.lastActivityAt - a.lastActivityAt).map((session) => (
            <div key={session.sessionId} className="group relative">
              <button
                onClick={() => onSelectSession(session.sessionId)}
                className={`w-full text-left p-3 pr-10 rounded-xl transition-all border ${
                  activeSessionId === session.sessionId
                    ? 'bg-indigo-50 border-indigo-200'
                    : 'bg-white border-transparent hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
                    session.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {session.status || 'Active'}
                  </span>
                  <span className="text-[9px] text-slate-400 font-medium">
                    {new Date(session.lastActivityAt).toLocaleDateString()}
                  </span>
                </div>
                <h4 className={`text-sm font-bold truncate ${
                  activeSessionId === session.sessionId ? 'text-indigo-700' : 'text-slate-700'
                }`}>
                  {session.topic}
                </h4>
                <p className="text-[10px] text-slate-400 line-clamp-1 mt-1 font-medium">
                  {session.aiSummary || "Just started..."}
                </p>
              </button>
              
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  onDeleteSession(session.sessionId);
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all z-10 opacity-100 lg:opacity-0 lg:group-hover:opacity-100"
                title="Delete Topic"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
