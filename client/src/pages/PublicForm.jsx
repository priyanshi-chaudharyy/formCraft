import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";

import api from "../lib/api";

export default function PublicForm() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [answers, setAnswers] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState(null);
  const [uploadingFile, setUploadingFile] = useState(null);
  const startTimeRef = useRef(null);

  useEffect(() => {
    const fetchForm = async () => {
      try {
        const { data } = await api.get(`/public/forms/${slug}`);
        setForm(data);
        startTimeRef.current = Date.now(); // Start tracking fill time
      } catch (err) {
        if (err.response?.status === 403) {
          setError("This form is currently closed to new responses.");
        } else if (err.response?.status === 404) {
          setError("Form not found.");
        } else {
          setError("Failed to load form.");
        }
        console.error("Failed to fetch public form", err);
      }
    };
    fetchForm();
  }, [slug]);

  const handleAnswerChange = (questionId, value) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleFileUpload = async (questionId, file) => {
    if (!file) return;
    
    setUploadingFile(questionId);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await api.post(`/public/forms/${slug}/upload`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      // Set the returned public URL as the answer value
      handleAnswerChange(questionId, response.data.url);
    } catch (error) {
      alert("Failed to upload file. Please try again.");
      console.error(error);
    } finally {
      setUploadingFile(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Validate required fields
    const missingRequired = form.questions.filter(q => q.required && !answers[q.id]);
    if (missingRequired.length > 0) {
      alert("Please fill in all required fields.");
      setIsSubmitting(false);
      return;
    }

    try {
      // Transform answers into array format expected by backend: { questionId, value }
      const formattedAnswers = Object.keys(answers).map(key => ({
        questionId: key,
        value: answers[key]
      }));

      // Calculate duration in seconds
      const duration = startTimeRef.current
        ? Math.round((Date.now() - startTimeRef.current) / 1000)
        : null;

      await api.post(`/public/forms/${slug}/responses`, { answers: formattedAnswers, duration });
      setIsSubmitted(true);
    } catch (error) {
      alert(error.response?.data?.message || "An error occurred while submitting.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5f6fa] p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-sm border border-slate-200 p-10 text-center relative overflow-hidden">
          <div className="h-1.5 w-full absolute top-0 left-0 bg-slate-400" />
          <div className="w-14 h-14 bg-slate-50 text-slate-400 rounded-2xl flex items-center justify-center mx-auto mb-5 border border-slate-100">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">Form Unavailable</h2>
          <p className="text-sm text-slate-500 mb-8 px-4">{error}</p>
          <div className="text-xs text-slate-400 mt-6 pt-5 border-t border-slate-100 flex items-center justify-center gap-1.5">
            Powered by <img src="/logo.png" alt="FormCraft" className="w-3.5 h-3.5 opacity-40 grayscale" /> <span className="font-semibold text-slate-500">FormCraft</span>
          </div>
        </div>
      </div>
    );
  }

  if (!form) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500">
        <div className="flex flex-col items-center">
          <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-500 rounded-full animate-spin mb-3"></div>
          <p>Loading form...</p>
        </div>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center relative overflow-hidden">
          <div className="h-2 w-full absolute top-0 left-0" style={{ backgroundColor: form.theme }} />
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Thank You!</h2>
          <p className="text-slate-500 mb-8">Your response has been recorded successfully.</p>
          <div className="text-xs text-slate-400 mt-8 pt-6 border-t border-slate-100 flex items-center justify-center gap-1.5">
            Powered by <img src="/logo.png" alt="FormCraft" className="w-4 h-4 opacity-50 grayscale" /> <span className="font-semibold text-slate-500">FormCraft</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 py-12 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto space-y-6">
        
        {/* Form Header */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden relative">
          <div className="h-3 w-full absolute top-0 left-0" style={{ backgroundColor: form.theme }} />
          <div className="p-8 pt-10">
            <h1 className="text-3xl font-bold text-slate-900 mb-3">{form.title}</h1>
            {form.description && (
              <p className="text-slate-600 whitespace-pre-wrap">{form.description}</p>
            )}
            <div className="text-xs text-slate-400 mt-6 pt-6 border-t border-slate-100 flex items-center gap-1.5">
              Powered by <img src="/logo.png" alt="FormCraft" className="w-4 h-4 opacity-50 grayscale" /> <span className="font-semibold text-slate-500">FormCraft</span>
            </div>
          </div>
        </div>

        {/* Questions Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {form.questions.map((q) => (
            <div key={q.id} className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
              <label className="block text-base font-semibold text-slate-900 mb-4">
                {q.label}
                {q.required && <span className="text-red-500 ml-1">*</span>}
              </label>

              {q.type === "SHORT_TEXT" && (
                <input
                  type="text"
                  required={q.required}
                  value={answers[q.id] || ""}
                  onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow"
                  placeholder="Your answer"
                />
              )}

              {q.type === "LONG_TEXT" && (
                <textarea
                  required={q.required}
                  value={answers[q.id] || ""}
                  onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow resize-y min-h-[100px]"
                  placeholder="Your answer"
                />
              )}

              {q.type === "MULTIPLE_CHOICE" && (
                <div className="space-y-3">
                  {q.options.map((opt, idx) => (
                    <label key={idx} className="flex items-center gap-3 cursor-pointer group">
                      <div className="relative flex items-center justify-center">
                        <input
                          type="radio"
                          name={`question_${q.id}`}
                          required={q.required && !answers[q.id]}
                          value={opt}
                          checked={answers[q.id] === opt}
                          onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                          className="w-5 h-5 border-slate-300 text-indigo-600 focus:ring-indigo-500 peer appearance-none rounded-full border-2 checked:border-indigo-600 cursor-pointer transition-colors"
                        />
                        <div className="w-2.5 h-2.5 bg-indigo-600 rounded-full absolute opacity-0 peer-checked:opacity-100 transition-opacity" />
                      </div>
                      <span className="text-slate-700 group-hover:text-slate-900 transition-colors">{opt}</span>
                    </label>
                  ))}
                </div>
              )}

              {q.type === "CHECKBOX" && (
                <div className="space-y-3">
                  {q.options.map((opt, idx) => {
                    const selectedValues = answers[q.id] ? answers[q.id].split(",") : [];
                    return (
                      <label key={idx} className="flex items-center gap-3 cursor-pointer group">
                        <input
                          type="checkbox"
                          value={opt}
                          checked={selectedValues.includes(opt)}
                          onChange={(e) => {
                            let newValues;
                            if (e.target.checked) {
                              newValues = [...selectedValues, opt];
                            } else {
                              newValues = selectedValues.filter(v => v !== opt);
                            }
                            handleAnswerChange(q.id, newValues.join(","));
                          }}
                          className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer transition-colors"
                        />
                        <span className="text-slate-700 group-hover:text-slate-900 transition-colors">{opt}</span>
                      </label>
                    );
                  })}
                </div>
              )}

              {q.type === "DROPDOWN" && (
                <select
                  required={q.required}
                  value={answers[q.id] || ""}
                  onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow bg-white text-slate-700"
                >
                  <option value="" disabled>Select an option</option>
                  {q.options.map((opt, idx) => (
                    <option key={idx} value={opt}>{opt}</option>
                  ))}
                </select>
              )}

              {q.type === "RATING" && (
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => handleAnswerChange(q.id, String(star))}
                      className={`w-10 h-10 rounded-lg border-2 text-lg font-bold transition-all ${
                        Number(answers[q.id]) >= star
                          ? "border-amber-400 bg-amber-50 text-amber-500"
                          : "border-slate-200 bg-white text-slate-300 hover:border-amber-300 hover:text-amber-400"
                      }`}
                    >
                      ★
                    </button>
                  ))}
                  {answers[q.id] && (
                    <span className="ml-2 text-sm text-slate-500">{answers[q.id]} / 5</span>
                  )}
                </div>
              )}

              {q.type === "DATE" && (
                <input
                  type="date"
                  required={q.required}
                  value={answers[q.id] || ""}
                  onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow"
                />
              )}

              {q.type === "FILE_UPLOAD" && (
                <div className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                  uploadingFile === q.id ? "border-indigo-400 bg-indigo-50" : "border-slate-300 hover:border-indigo-300"
                }`}>
                  <input
                    type="file"
                    disabled={uploadingFile === q.id}
                    onChange={(e) => handleFileUpload(q.id, e.target.files[0])}
                    className="hidden"
                    id={`file_${q.id}`}
                  />
                  <label htmlFor={`file_${q.id}`} className={uploadingFile === q.id ? "cursor-wait" : "cursor-pointer"}>
                    <div className="text-slate-400 mb-2">
                      {uploadingFile === q.id ? (
                        <div className="w-8 h-8 mx-auto border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
                      ) : (
                        <svg className="w-8 h-8 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
                      )}
                    </div>
                    <p className="text-sm text-slate-500">
                      {uploadingFile === q.id ? "Uploading file..." : "Click to upload a file"}
                    </p>
                    {answers[q.id] && !uploadingFile && (
                      <a 
                        href={answers[q.id]} 
                        target="_blank" 
                        rel="noreferrer"
                        className="text-xs text-indigo-500 mt-2 block hover:underline"
                        onClick={(e) => e.stopPropagation()}
                      >
                        File uploaded successfully (Click to view)
                      </a>
                    )}
                  </label>
                </div>
              )}
            </div>
          ))}

          <div className="flex items-center justify-between pt-4">
            <Button
              type="submit"
              disabled={isSubmitting}
              style={{ backgroundColor: form.theme }}
              className="px-8 py-2.5 text-white font-medium rounded-lg hover:brightness-90 transition-all shadow-sm disabled:opacity-70"
            >
              {isSubmitting ? "Submitting..." : "Submit Response"}
            </Button>
            <p className="text-xs text-slate-400">Never submit passwords through forms.</p>
          </div>
        </form>
      </div>
    </div>
  );
}
