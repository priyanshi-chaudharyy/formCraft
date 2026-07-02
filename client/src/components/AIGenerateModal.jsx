import React, { useState } from "react";
import { Sparkles, X, Wand2, Loader2, Check, RotateCcw } from "lucide-react";
import { Button } from "./ui/button";
import api from "../lib/api";

const SUGGESTIONS = [
  "Customer Feedback Survey",
  "Job Application Form",
  "Event Registration",
  "Employee Onboarding",
  "Product Order Form",
  "Contact Us Form",
];

const TYPE_LABELS = {
  SHORT_TEXT: "Short Text",
  LONG_TEXT: "Long Text",
  MULTIPLE_CHOICE: "Multiple Choice",
  CHECKBOX: "Checkbox",
  DROPDOWN: "Dropdown",
  RATING: "Rating",
  DATE: "Date",
  FILE_UPLOAD: "File Upload",
};

const TYPE_COLORS = {
  SHORT_TEXT: "bg-blue-100 text-blue-700",
  LONG_TEXT: "bg-purple-100 text-purple-700",
  MULTIPLE_CHOICE: "bg-emerald-100 text-emerald-700",
  CHECKBOX: "bg-amber-100 text-amber-700",
  DROPDOWN: "bg-pink-100 text-pink-700",
  RATING: "bg-orange-100 text-orange-700",
  DATE: "bg-cyan-100 text-cyan-700",
  FILE_UPLOAD: "bg-rose-100 text-rose-700",
};

export default function AIGenerateModal({ isOpen, onClose, onConfirm, existingQuestions = [] }) {
  const [prompt, setPrompt] = useState("");
  const [aiData, setAiData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setLoading(true);
    setError("");
    setAiData(null);

    try {
      const { data } = await api.post("/ai/generate-form", { 
        prompt,
        existingQuestions: existingQuestions.map(q => ({ label: q.label, type: q.type })) // only send necessary fields to save tokens
      });
      setAiData(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to generate. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = () => {
    if (aiData && aiData.questions) {
      onConfirm(aiData, prompt);
      // Reset state
      setPrompt("");
      setAiData(null);
      setError("");
    }
  };

  const handleClose = () => {
    setPrompt("");
    setAiData(null);
    setError("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl mx-4 max-h-[85vh] flex flex-col overflow-hidden animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-200">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">AI Form Generator</h2>
              <p className="text-xs text-slate-500">Describe your form and let AI build it for you</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="text-slate-400 hover:text-slate-600 transition-colors p-1 rounded-lg hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {/* Prompt Input */}
          <div className="mb-4">
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Describe your form
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., Create a customer feedback survey for a restaurant with questions about food quality, service, ambiance, and overall experience..."
              className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none transition-shadow"
              rows={3}
              disabled={loading}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleGenerate();
                }
              }}
            />
          </div>

          {/* Suggestion Chips */}
          {!aiData && (
            <div className="mb-5">
              <p className="text-xs text-slate-500 mb-2">Quick suggestions:</p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => setPrompt(s)}
                    disabled={loading}
                    className="px-3 py-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-full transition-colors border border-indigo-100"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="relative">
                <div className="absolute inset-0 bg-indigo-500 rounded-2xl animate-ping opacity-20"></div>
                <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-200">
                  <Sparkles className="w-7 h-7 text-white animate-pulse" />
                </div>
              </div>
              <p className="text-sm font-semibold text-slate-700 mt-6">AI is crafting your form...</p>
              <p className="text-xs text-slate-400 mt-1">Analyzing requirements and selecting questions</p>
            </div>
          )}

          {/* Generated Questions Preview */}
          {aiData && aiData.questions && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-semibold text-slate-700">
                  Generated {aiData.questions.length} questions (inserting at position {aiData.insertIndex + 1})
                </p>
                <button
                  onClick={() => { setAiData(null); setError(""); }}
                  className="flex items-center gap-1 text-xs text-slate-500 hover:text-indigo-600 transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  Regenerate
                </button>
              </div>
              <div className="space-y-2 max-h-[40vh] overflow-y-auto pr-1">
                {aiData.questions.map((q, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100 hover:border-indigo-100 transition-colors"
                  >
                    <span className="text-xs font-bold text-slate-400 mt-0.5 min-w-[20px]">
                      {i + 1}.
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800">{q.label}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${TYPE_COLORS[q.type] || "bg-slate-100 text-slate-600"}`}>
                          {TYPE_LABELS[q.type] || q.type}
                        </span>
                        {q.required && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-red-50 text-red-500">
                            Required
                          </span>
                        )}
                        {q.options?.length > 0 && (
                          <span className="text-[10px] text-slate-400">
                            {q.options.length} options
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50/50">
          <Button
            variant="outline"
            onClick={handleClose}
            className="text-slate-600 border-slate-200"
          >
            Cancel
          </Button>
          {!aiData ? (
            <Button
              onClick={handleGenerate}
              disabled={!prompt.trim() || loading}
              className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white shadow-lg shadow-indigo-200 gap-2"
            >
              <Wand2 className="w-4 h-4" />
              {loading ? "Generating..." : "Generate"}
            </Button>
          ) : (
            <Button
              onClick={handleConfirm}
              className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-lg shadow-emerald-200 gap-2"
            >
              <Check className="w-4 h-4" />
              Use These Questions
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
