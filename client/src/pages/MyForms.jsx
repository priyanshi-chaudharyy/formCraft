import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FileText, Users, Clock, Plus, Trash2, BarChart3, Eye, ArrowUpRight } from "lucide-react";
import DashboardLayout from "../components/layout/DashboardLayout";
import api from "../lib/api";

export default function MyForms() {
  const navigate = useNavigate();
  const [forms, setForms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchForms = async () => {
      try {
        const { data } = await api.get("/forms");
        if (data.length > 0) {
          setForms(data[0].forms || []);
        }
      } catch (error) {
        if (error.response?.status === 401) navigate("/login");
      } finally {
        setLoading(false);
      }
    };
    fetchForms();
  }, [navigate]);

  const handleCreateForm = async () => {
    try {
      const { data: workspaces } = await api.get("/forms");
      const workspaceId = workspaces[0].id;
      const { data: newForm } = await api.post("/forms", { title: "Untitled Form", description: "", workspaceId });
      navigate(`/forms/${newForm.id}/edit`);
    } catch (error) {
      alert(error.response?.data?.message || "Failed to create form");
    }
  };

  const handleDeleteForm = async (formId, formTitle) => {
    if (!window.confirm(`Delete "${formTitle}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/forms/${formId}`);
      setForms(forms.filter(f => f.id !== formId));
    } catch (error) {
      alert("Failed to delete form.");
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-screen">
          <div className="animate-pulse text-slate-400">Loading forms...</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-[#f5f6fa]">
        <div className="border-b border-slate-200/60 bg-white/70 backdrop-blur-sm sticky top-0 z-10">
          <div className="px-8 py-5 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight" style={{ fontFamily: "'Bricolage Grotesque',sans-serif" }}>My Forms</h1>
              <p className="text-sm text-slate-500 mt-0.5">{forms.length} form{forms.length !== 1 ? "s" : ""} total</p>
            </div>
            <button onClick={handleCreateForm} className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-all shadow-[0_8px_30px_rgb(0,0,0,0.12)]">
              <Plus className="w-4 h-4" /> New Form
            </button>
          </div>
        </div>

        <div className="px-8 py-8">
          {forms.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-slate-300" />
              </div>
              <p className="font-medium text-slate-600 mb-1">No forms yet</p>
              <p className="text-sm text-slate-400 mb-6">Create your first form to get started.</p>
              <button onClick={handleCreateForm} className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-xl transition-colors shadow-[0_8px_30px_rgb(0,0,0,0.12)]">
                Create Form
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="px-6 py-4 rounded-tl-2xl">Form Title</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Responses</th>
                    <th className="px-6 py-4">Created</th>
                    <th className="px-6 py-4 rounded-tr-2xl text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {forms.map((form) => (
                    <tr key={form.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-8 rounded-full" style={{ background: form.theme }} />
                          <Link to={`/forms/${form.id}/edit`} className="font-semibold text-slate-800 text-sm hover:text-indigo-600 transition-colors">
                            {form.title}
                          </Link>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md ${form.isOpen ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-500"}`}>
                          {form.isOpen ? "open" : "closed"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-sm text-slate-600">
                          <Users className="w-4 h-4 text-slate-400" />
                          {form._count?.responses || 0}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500">
                        {new Date(form.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Link to={`/forms/${form.id}/edit`} className="p-2 text-indigo-500 hover:bg-indigo-50 rounded-lg transition-colors tooltip-trigger" title="Edit">
                            <Eye className="w-4 h-4" />
                          </Link>
                          <Link to={`/forms/${form.id}/responses`} className="p-2 text-emerald-500 hover:bg-emerald-50 rounded-lg transition-colors tooltip-trigger" title="Responses">
                            <Users className="w-4 h-4" />
                          </Link>
                          <Link to={`/forms/${form.id}/analytics`} className="p-2 text-purple-500 hover:bg-purple-50 rounded-lg transition-colors tooltip-trigger" title="Analytics">
                            <BarChart3 className="w-4 h-4" />
                          </Link>
                          <button onClick={() => handleDeleteForm(form.id, form.title)} className="p-2 text-slate-400 hover:bg-red-50 hover:text-red-500 rounded-lg transition-colors" title="Delete">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
