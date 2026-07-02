import React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Trash2, X, Plus } from "lucide-react";
import { Switch } from "../ui/switch";

export function SortableQuestion({ id, question, onUpdate, onDelete }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    opacity: isDragging ? 0.8 : 1,
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...(question.options || [])];
    newOptions[index] = value;
    onUpdate(id, { options: newOptions });
  };

  const addOption = () => {
    const newOptions = [...(question.options || []), `Option ${(question.options?.length || 0) + 1}`];
    onUpdate(id, { options: newOptions });
  };

  const removeOption = (index) => {
    const newOptions = question.options.filter((_, i) => i !== index);
    onUpdate(id, { options: newOptions });
  };

  return (
    <div ref={setNodeRef} style={style} className={`bg-white rounded-xl shadow-sm border ${isDragging ? 'border-indigo-500 shadow-lg scale-[1.02]' : 'border-slate-200'} p-6 transition-all duration-200 relative group`}>
      <div className="absolute left-2 top-1/2 -translate-y-1/2 p-2 cursor-grab active:cursor-grabbing text-slate-300 hover:text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity" {...attributes} {...listeners}>
        <GripVertical className="w-5 h-5" />
      </div>

      <div className="pl-6 space-y-4">
        <div className="flex justify-between items-center">
          <input type="text" value={question.label} onChange={(e) => onUpdate(id, { label: e.target.value })} className="flex-1 text-lg font-medium text-slate-900 border-none bg-transparent hover:bg-slate-50 px-2 py-1 -ml-2 rounded focus:outline-none focus:ring-0" placeholder="Question Title" />
          <div className="relative">
            <select value={question.type} onChange={(e) => onUpdate(id, { type: e.target.value })} className="appearance-none bg-slate-50 border border-slate-200 text-sm rounded-full pl-4 pr-10 py-2 text-slate-600 font-medium hover:bg-slate-100 transition-colors focus:outline-none focus:border-indigo-500 cursor-pointer">
              <option value="SHORT_TEXT">Short Text</option>
              <option value="LONG_TEXT">Long Text</option>
              <option value="MULTIPLE_CHOICE">Multiple Choice</option>
              <option value="CHECKBOX">Checkbox</option>
              <option value="DROPDOWN">Dropdown</option>
              <option value="RATING">Rating</option>
              <option value="DATE">Date</option>
              <option value="FILE_UPLOAD">File Upload</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
            </div>
          </div>
        </div>

        {["MULTIPLE_CHOICE", "CHECKBOX", "DROPDOWN"].includes(question.type) && (
          <div className="space-y-2 mt-4 ml-2">
            {question.options?.map((opt, i) => (
              <div key={i} className="flex items-center gap-2 group/opt">
                <div className={`w-4 h-4 border border-slate-300 ${question.type === 'CHECKBOX' ? 'rounded' : 'rounded-full'}`} />
                <input type="text" value={opt} onChange={(e) => handleOptionChange(i, e.target.value)} className="flex-1 border-none bg-transparent hover:bg-slate-50 px-2 py-1 rounded text-sm focus:outline-none" />
                <button onClick={() => removeOption(i)} className="text-slate-300 hover:text-red-500 opacity-0 group-hover/opt:opacity-100 transition-opacity"><X className="w-4 h-4" /></button>
              </div>
            ))}
            <button onClick={addOption} className="flex items-center gap-2 text-sm text-indigo-500 hover:text-indigo-600 font-medium mt-2 py-1 px-2 hover:bg-indigo-50 rounded transition-colors"><Plus className="w-4 h-4" /> Add Option</button>
          </div>
        )}

        {question.type === "SHORT_TEXT" && <div className="mt-4"><input type="text" disabled placeholder="Short answer text" className="w-[50%] bg-slate-50 border-b border-slate-200 px-0 py-2 text-sm text-slate-400 cursor-not-allowed" /></div>}
        {question.type === "LONG_TEXT" && <div className="mt-4"><textarea disabled placeholder="Long answer text" className="w-[80%] bg-slate-50 border-b border-slate-200 px-0 py-2 text-sm text-slate-400 h-20 resize-none cursor-not-allowed" /></div>}

        <div className="flex items-center justify-end gap-6 pt-6 mt-4 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-slate-600">Required</span>
            <Switch checked={question.required} onCheckedChange={(checked) => onUpdate(id, { required: checked })} />
          </div>
          <div className="w-px h-6 bg-slate-200" />
          <button onClick={() => onDelete(id)} className="text-slate-400 hover:text-red-500 transition-colors" title="Delete Question"><Trash2 className="w-5 h-5" /></button>
        </div>
      </div>
    </div>
  );
}
