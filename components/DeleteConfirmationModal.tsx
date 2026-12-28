import React from 'react';

interface DeleteConfirmationModalProps {
  topicName: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const DeleteConfirmationModal: React.FC<DeleteConfirmationModalProps> = ({ 
  topicName, 
  onConfirm, 
  onCancel 
}) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onCancel}
      />
      
      {/* Modal Content */}
      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-sm p-6 md:p-8 animate-in zoom-in-95 fade-in duration-200">
        <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center text-3xl mb-6 mx-auto">
          ⚠️
        </div>
        
        <h3 className="text-xl font-bold text-slate-800 text-center mb-2">Delete Topic?</h3>
        <p className="text-slate-500 text-center text-sm mb-8 leading-relaxed">
          Are you sure you want to delete <span className="font-bold text-slate-700">"{topicName}"</span>? 
          This will permanently erase all chat history and quiz progress.
        </p>
        
        <div className="flex flex-col gap-3">
          <button
            onClick={onConfirm}
            className="w-full py-3.5 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 transition-all active:scale-95 shadow-lg shadow-red-200"
          >
            Yes, Delete Permanently
          </button>
          <button
            onClick={onCancel}
            className="w-full py-3.5 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-all active:scale-95"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
