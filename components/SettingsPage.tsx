import React, { useState } from 'react';
import { Settings, Difficulty } from '../types';

interface SettingsPageProps {
  settings: Settings;
  onSave: (settings: Settings) => void;
  onReset: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ settings, onSave, onReset }) => {
  const [localSettings, setLocalSettings] = useState(settings);

  const handleSave = () => {
    onSave(localSettings);
    alert("Settings saved successfully!");
  };

  return (
    <div className="p-8 max-w-2xl mx-auto h-full overflow-y-auto custom-scrollbar">
      <h2 className="text-3xl font-bold text-slate-800 mb-8">Settings</h2>
      
      <div className="space-y-8">
        <section className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Quiz Configuration</h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <label className="block text-sm font-bold text-slate-700">Strict Gating</label>
                <p className="text-xs text-slate-500">Disable chat until quiz is passed.</p>
              </div>
              <button 
                onClick={() => setLocalSettings({...localSettings, strictModeDefault: !localSettings.strictModeDefault})}
                className={`w-12 h-6 rounded-full p-1 transition-colors ${localSettings.strictModeDefault ? 'bg-indigo-600' : 'bg-slate-300'}`}
              >
                <div className={`w-4 h-4 bg-white rounded-full transition-transform ${localSettings.strictModeDefault ? 'translate-x-6' : ''}`}></div>
              </button>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <label className="block text-sm font-bold text-slate-700 mb-2">Quiz Length ({localSettings.quizLengthDefault} questions)</label>
              <input 
                type="range" min="3" max="10" 
                value={localSettings.quizLengthDefault}
                onChange={(e) => setLocalSettings({...localSettings, quizLengthDefault: parseInt(e.target.value)})}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>

            <div className="pt-4 border-t border-slate-100">
              <label className="block text-sm font-bold text-slate-700 mb-2">Timer per Question ({localSettings.timerDefault}s)</label>
              <select 
                value={localSettings.timerDefault}
                onChange={(e) => setLocalSettings({...localSettings, timerDefault: parseInt(e.target.value)})}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value={0}>No Timer</option>
                <option value={30}>30 Seconds</option>
                <option value={45}>45 Seconds</option>
                <option value={60}>60 Seconds</option>
              </select>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <label className="block text-sm font-bold text-slate-700 mb-2">Default Difficulty</label>
              <div className="grid grid-cols-3 gap-2">
                {Object.values(Difficulty).map(d => (
                  <button
                    key={d}
                    onClick={() => setLocalSettings({...localSettings, difficultyDefault: d})}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                      localSettings.difficultyDefault === d 
                      ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' 
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {d.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Data Management</h3>
          <div className="space-y-4">
            <p className="text-sm text-slate-500">Your data is currently stored locally in your browser. Clearing your data will permanently delete your session history and progress.</p>
            <button 
              onClick={onReset}
              className="px-4 py-2 border border-red-200 text-red-600 rounded-xl text-sm font-bold hover:bg-red-50 transition-colors"
            >
              Reset All Data
            </button>
          </div>
        </section>

        <div className="flex justify-end gap-4 mt-8">
          <button 
            onClick={handleSave}
            className="px-10 py-3 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg hover:bg-indigo-700 active:scale-95 transition-all"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};
