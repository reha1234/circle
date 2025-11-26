import React from "react";

export const ThreadHeader: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  // Jika ThreadHeader perlu user data, harus dapat dari context atau props
  return (
    <div className="flex items-center gap-3 mb-6">
      <button
        onClick={onBack}
        className="text-gray-400 hover:text-white transition-colors"
      >
        ← Back
      </button>
      <h1 className="text-xl font-semibold">Thread</h1>
    </div>
  );
};
