import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { 
  DndContext, 
  closestCenter, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors 
} from "@dnd-kit/core";
import { 
  arrayMove, 
  SortableContext, 
  sortableKeyboardCoordinates, 
  verticalListSortingStrategy 
} from "@dnd-kit/sortable";
import { 
  ArrowLeft, Save, Eye, Settings, Type, List, CheckSquare, AlignLeft, Calendar, Upload, Plus, ChevronDown, Star, Users, Sparkles, BarChart3, X, Copy, Check 
} from "lucide-react";
import { Button } from "../components/ui/button";
import { SortableQuestion } from "../components/builder/SortableQuestion";
import AIGenerateModal from "../components/AIGenerateModal";
import api from "../lib/api";

const questionTypes = [
  { id: "SHORT_TEXT", label: "Short Text", icon: Type },
  { id: "LONG_TEXT", label: "Long Text", icon: AlignLeft },
  { id: "MULTIPLE_CHOICE", label: "Multiple Choice", icon: List },
  { id: "CHECKBOX", label: "Checkbox", icon: CheckSquare },
  { id: "DROPDOWN", label: "Dropdown", icon: ChevronDown },
  { id: "RATING", label: "Rating", icon: Star },
  { id: "DATE", label: "Date", icon: Calendar },
  { id: "FILE_UPLOAD", label: "File Upload", icon: Upload },
];

export default function FormBuilder() {
  const { formId } = useParams();
  const navigate = useNavigate();
  
  // State
  const [title, setTitle] = useState("Untitled Form");
  const [description, setDescription] = useState("");
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [slug, setSlug] = useState("");
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [theme, setTheme] = useState("#6366f1");
  const [isFormOpen, setIsFormOpen] = useState(true);
  const [slugCopied, setSlugCopied] = useState(false);

  useEffect(() => {
    const fetchForm = async () => {
      try {
        const { data } = await api.get(`/forms/${formId}`);
        setTitle(data.title);
        setDescription(data.description || "");
        setQuestions(data.questions || []);
        setSlug(data.slug);
        setTheme(data.theme || "#6366f1");
        setIsFormOpen(data.isOpen !== false);
      } catch (error) {
        console.error("Failed to fetch form");
      } finally {
        setLoading(false);
      }
    };
    fetchForm();
  }, [formId]);

  // Handlers
  const handleSave = async (silent = false) => {
    setIsSaving(true);
    try {
      await api.put(`/forms/${formId}`, { title, description, theme, isOpen: isFormOpen });
      
      // Save all questions
      const formattedQuestions = questions.map((q, index) => ({
        id: (q.id.startsWith("q_") || q.id.startsWith("temp_")) ? undefined : q.id,
        type: q.type,
        label: q.label,
        required: q.required,
        options: q.options,
        order: index
      }));

      await api.post(`/forms/${formId}/questions/bulk`, { questions: formattedQuestions });

      if (silent !== true) {
        alert("Form saved successfully");
      }
    } catch (error) {
      console.error(error);
      alert("Failed to save form");
      throw error;
    } finally {
      setIsSaving(false);
    }
  };

  const handlePreview = async () => {
    const previewTab = window.open("about:blank", "_blank");
    const loaderHtml = `<!DOCTYPE html><html><head><title>Loading Preview...</title><style>body{display:flex;justify-content:center;align-items:center;height:100vh;margin:0;background:#f5f6fa;font-family:sans-serif;} .spinner{width:40px;height:40px;border:4px solid #e0e7ff;border-top:4px solid #6366f1;border-radius:50%;animation:spin 1s linear infinite;margin:0 auto;} @keyframes spin { 0% {transform: rotate(0deg);} 100% {transform: rotate(360deg);} } p {margin-top:20px;color:#64748b;font-weight:500;}</style></head><body><div style="text-align:center"><div class="spinner"></div><p>Saving form...</p></div></body></html>`;
    previewTab.document.write(loaderHtml);
    previewTab.document.close();
    try {
      await handleSave(true);
      previewTab.location.href = `/f/${slug}`;
    } catch (error) {
      previewTab.close();
    }
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      setQuestions((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const addQuestion = (type) => {
    const newQ = {
      id: `q_${Date.now()}`,
      type: type.id,
      label: `New ${type.label}`,
      required: false,
      options: type.id === "MULTIPLE_CHOICE" || type.id === "CHECKBOX" || type.id === "DROPDOWN" ? ["Option 1"] : []
    };
    setQuestions([...questions, newQ]);
  };

  const updateQuestion = (id, updates) => {
    setQuestions(questions.map(q => q.id === id ? { ...q, ...updates } : q));
  };

  const deleteQuestion = (id) => {
    setQuestions(questions.filter(q => q.id !== id));
  };

  const handleAIConfirm = (data) => {
    if (title === "Untitled Form" || !title) {
      if (data.title) setTitle(data.title);
      if (data.description) setDescription(data.description);
    }
    const generatedQuestions = Array.isArray(data) ? data : (data.questions || []);
    
    const newQuestions = generatedQuestions.map((q, idx) => ({
      ...q,
      id: `temp_${Date.now()}_${idx}`,
      isNew: true
    }));
    
    setQuestions(prev => {
      let newArr = [...prev];
      
      // Calculate target indices for all new questions
      const questionsWithTarget = newQuestions.map((q) => {
        let defaultIdx = typeof data.insertIndex === "number" ? data.insertIndex : newArr.length;
        if (data.insertPosition === "TOP") defaultIdx = 0;
        
        let targetIdx = typeof q.insertIndex === "number" ? q.insertIndex : defaultIdx;
        if (q.insertPosition === "TOP") targetIdx = 0;
        
        if (targetIdx < 0) targetIdx = 0;
        if (targetIdx > newArr.length) targetIdx = newArr.length;
        
        return { ...q, targetIdx };
      });
      
      // Sort ascending by targetIdx. This guarantees that the AI's requested index 
      // exactly matches the final absolute index of the question in the resulting form.
      questionsWithTarget.sort((a, b) => a.targetIdx - b.targetIdx);
      
      questionsWithTarget.forEach((q) => {
        newArr.splice(q.targetIdx, 0, q);
      });
      
      // Remove targetIdx property to keep state clean
      return newArr.map(q => {
        const { targetIdx, ...rest } = q;
        return rest;
      });
    });
    
    setIsAIModalOpen(false);
  };

  return (
    <div className="flex flex-col h-screen bg-[#f5f6fa]">
      {/* Builder Top Nav */}
      <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0 shadow-sm z-10">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="text-slate-400 hover:text-slate-600 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="h-6 w-px bg-slate-200" />
          <h1 className="font-semibold text-slate-800 text-lg truncate max-w-sm">{title}</h1>
        </div>
        
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            className={`gap-2 hover:bg-slate-50 ${showSettings ? 'bg-slate-100 text-indigo-600 border-indigo-200' : 'text-slate-600 border-slate-200'}`}
            onClick={() => setShowSettings(!showSettings)}
          >
            <Settings className="w-4 h-4" />
            Settings
          </Button>
          <Link to={`/forms/${formId}/responses`}>
            <Button variant="outline" className="text-emerald-600 border-emerald-100 hover:bg-emerald-50 gap-2">
              <Users className="w-4 h-4" />
              Responses
            </Button>
          </Link>
          <Link to={`/forms/${formId}/analytics`}>
            <Button variant="outline" className="text-slate-600 border-slate-200 hover:bg-slate-50 gap-2">
              <BarChart3 className="w-4 h-4" />
              Analytics
            </Button>
          </Link>
          <button 
            onClick={() => setIsAIModalOpen(true)}
            className="flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 rounded-lg transition-colors border border-slate-200 font-medium"
          >
            <Sparkles className="w-4 h-4" />
            AI Generate
          </button>
          <Button 
            variant="outline" 
            className="text-slate-600 border-slate-200 hover:bg-slate-50 gap-2 min-w-[100px]"
            onClick={() => handlePreview()}
            disabled={!slug || isSaving}
          >
            <Eye className="w-4 h-4" />
            {isSaving ? "Saving..." : "Preview"}
          </Button>
          <Button 
            onClick={() => handleSave(false)} 
            disabled={isSaving}
            className="bg-slate-900 hover:bg-slate-800 text-white gap-2 shadow-[0_8px_30px_rgb(0,0,0,0.12)] min-w-[120px] rounded-xl"
          >
            <Save className="w-4 h-4" />
            {isSaving ? "Saving..." : "Save Form"}
          </Button>
        </div>
      </header>

      {/* Builder Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Question Palette */}
        <aside className="w-64 bg-white border-r border-slate-200 flex flex-col shrink-0 z-10">
          <div className="p-4 border-b border-slate-100">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Add Elements</h2>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-1">
            {questionTypes.map((type) => {
              const Icon = type.icon;
              return (
                <button
                  key={type.id}
                  onClick={() => addQuestion(type)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all group"
                >
                  <div className="w-8 h-8 rounded-lg bg-slate-50 group-hover:bg-indigo-100 flex items-center justify-center transition-colors">
                    <Icon className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 transition-colors" />
                  </div>
                  <span className="font-medium">{type.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Builder Area */}
        <main className="flex-1 overflow-y-auto p-8 flex justify-center">
          <div className="w-full max-w-3xl space-y-6">
            
            {/* Form Header */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden relative">
              <div className="h-3 w-full absolute top-0 left-0" style={{ backgroundColor: theme }} />
              <div className="p-8 pt-10">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full text-3xl font-bold text-slate-900 border-none bg-transparent focus:outline-none focus:ring-0 placeholder-slate-300 mb-2 hover:bg-slate-50 px-2 -mx-2 rounded transition-colors"
                  placeholder="Form Title"
                />
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full text-slate-500 border-none bg-transparent focus:outline-none focus:ring-0 placeholder-slate-300 resize-none h-auto hover:bg-slate-50 px-2 -mx-2 rounded transition-colors"
                  placeholder="Form description..."
                />
              </div>
            </div>

            {/* Drag and Drop Context */}
            <DndContext 
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext 
                items={questions.map(q => q.id)}
                strategy={verticalListSortingStrategy}
              >
                {questions.map((q) => (
                  <SortableQuestion
                    key={q.id}
                    id={q.id}
                    question={q}
                    onUpdate={updateQuestion}
                    onDelete={deleteQuestion}
                  />
                ))}
              </SortableContext>
            </DndContext>

            {questions.length === 0 && (
              <div className="bg-white p-12 border-2 border-dashed border-slate-200 rounded-xl text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-indigo-50 mb-4">
                  <Plus className="w-6 h-6 text-indigo-400" />
                </div>
                <h3 className="text-slate-800 font-medium mb-1">Your form is empty</h3>
                <p className="text-sm text-slate-500">Click elements from the left panel to add them</p>
              </div>
            )}

            <div className="h-20" />
          </div>
        </main>

        {/* Settings Panel */}
        {showSettings && (
          <aside className="w-80 bg-white border-l border-slate-200 flex flex-col shrink-0 overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b border-slate-100">
              <h2 className="text-sm font-bold text-slate-800">Form Settings</h2>
              <button onClick={() => setShowSettings(false)} className="p-1 hover:bg-slate-100 rounded-md transition-colors">
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>

            <div className="p-4 space-y-6">
              {/* Theme Color */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Theme Color</label>
                <div className="flex items-center gap-3">
                  <input type="color" value={theme} onChange={(e) => setTheme(e.target.value)} className="w-10 h-10 rounded-lg border border-slate-200 cursor-pointer" />
                  <div className="flex flex-wrap gap-1.5">
                    {["#6366f1", "#8b5cf6", "#ec4899", "#f43f5e", "#f97316", "#eab308", "#22c55e", "#06b6d4", "#3b82f6", "#1e293b"].map(c => (
                      <button key={c} onClick={() => setTheme(c)} className={`w-6 h-6 rounded-full border-2 transition-all ${theme === c ? 'border-slate-800 scale-110' : 'border-transparent hover:scale-110'}`} style={{ backgroundColor: c }} />
                    ))}
                  </div>
                </div>
              </div>

              {/* Form Status */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Form Status</label>
                <div className="flex items-center justify-between bg-slate-50 rounded-xl p-3 border border-slate-100">
                  <div>
                    <p className="text-sm font-medium text-slate-700">{isFormOpen ? "Accepting responses" : "Closed"}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{isFormOpen ? "Anyone with the link can submit" : "No new submissions allowed"}</p>
                  </div>
                  <button
                    onClick={() => setIsFormOpen(!isFormOpen)}
                    className={`relative w-11 h-6 rounded-full transition-colors ${isFormOpen ? 'bg-emerald-500' : 'bg-slate-300'}`}
                  >
                    <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${isFormOpen ? 'left-[22px]' : 'left-0.5'}`} />
                  </button>
                </div>
              </div>

              {/* Share Link */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Share Link</label>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-600 truncate font-mono">
                    {window.location.origin}/f/{slug}
                  </div>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(`${window.location.origin}/f/${slug}`);
                      setSlugCopied(true);
                      setTimeout(() => setSlugCopied(false), 2000);
                    }}
                    className="p-2 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200"
                  >
                    {slugCopied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4 text-slate-400" />}
                  </button>
                </div>
              </div>

              {/* Form Info */}
              <div className="text-xs text-slate-400 pt-4 border-t border-slate-100 space-y-1">
                <p><span className="font-medium text-slate-500">Questions:</span> {questions.length}</p>
                <p><span className="font-medium text-slate-500">Form ID:</span> {formId}</p>
              </div>
            </div>
          </aside>
        )}
      </div>
      
      <AIGenerateModal
        isOpen={isAIModalOpen}
        onClose={() => setIsAIModalOpen(false)}
        onConfirm={handleAIConfirm}
        existingQuestions={questions}
      />
    </div>
  );
}
