import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Download, Trash2, ChevronDown, ChevronUp, Users, Clock, FileText, Search } from "lucide-react";
import { Button } from "../components/ui/button";
import api from "../lib/api";

export default function Responses() {
  const { formId } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedRow, setExpandedRow] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchResponses = async () => {
      try {
        const { data } = await api.get(`/forms/${formId}/responses`);
        setForm(data.form);
        setResponses(data.responses);
      } catch (error) {
        console.error("Failed to fetch responses:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchResponses();
  }, [formId]);

  const handleExportCSV = async () => {
    try {
      const response = await api.get(`/forms/${formId}/responses/export`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${form?.title || 'responses'}_export.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      if (error.response?.data instanceof Blob) {
        const text = await error.response.data.text();
        const json = JSON.parse(text);
        alert(json.message || "Failed to export CSV");
      } else {
        alert(error.response?.data?.message || "Failed to export CSV");
      }
    }
  };

  const handleDeleteResponse = async (responseId) => {
    if (!window.confirm("Delete this response?")) return;
    try {
      await api.delete(`/forms/${formId}/responses/${responseId}`);
      setResponses(responses.filter((r) => r.id !== responseId));
    } catch (error) {
      alert("Failed to delete response");
    }
  };

  const filteredResponses = responses.filter((resp) => {
    if (!searchTerm) return true;
    return resp.answers.some((a) => a.value?.toLowerCase().includes(searchTerm.toLowerCase()));
  });

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5f6fa]">
        <div className="animate-pulse text-slate-400">Loading responses...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f6fa]">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="text-slate-400 hover:text-slate-600 transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="h-6 w-px bg-slate-200" />
            <div>
              <h1 className="text-lg font-bold text-slate-900 tracking-tight" style={{ fontFamily: "'Bricolage Grotesque',sans-serif" }}>
                {form?.title || "Form"} — Responses
              </h1>
              <p className="text-xs text-slate-500">
                {responses.length} total {responses.length === 1 ? "response" : "responses"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={handleExportCSV} disabled={responses.length === 0} className="text-slate-600 border-slate-200 gap-2 hover:bg-slate-50">
              <Download className="w-4 h-4" /> Export CSV
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Stats Bar */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
              <Users className="w-5 h-5 text-indigo-500" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-900">{responses.length}</p>
              <p className="text-xs text-slate-500">Total Responses</p>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
              <FileText className="w-5 h-5 text-emerald-500" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-900">{form?.questions?.length || 0}</p>
              <p className="text-xs text-slate-500">Questions</p>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
              <Clock className="w-5 h-5 text-amber-500" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-900">
                {responses.length > 0 ? formatDate(responses[0].createdAt) : "—"}
              </p>
              <p className="text-xs text-slate-500">Latest Response</p>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="mb-4">
          <div className="relative max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search responses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
            />
          </div>
        </div>

        {/* Responses Table */}
        {filteredResponses.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-16 text-center">
            <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
              <Users className="w-7 h-7 text-slate-400" />
            </div>
            <h3 className="text-slate-800 font-semibold mb-1">
              {searchTerm ? "No matching responses" : "No responses yet"}
            </h3>
            <p className="text-sm text-slate-500">
              {searchTerm ? "Try adjusting your search term." : "Share your form to start collecting responses."}
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3 w-12">#</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Submitted</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Preview</th>
                  <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3 w-20">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredResponses.map((resp, idx) => {
                  const isExpanded = expandedRow === resp.id;
                  const firstAnswer = resp.answers[0];
                  return (
                    <React.Fragment key={resp.id}>
                      <tr
                        className="border-b border-slate-50 hover:bg-slate-50/50 cursor-pointer transition-colors"
                        onClick={() => setExpandedRow(isExpanded ? null : resp.id)}
                      >
                        <td className="px-4 py-3 text-sm text-slate-400 font-mono">{idx + 1}</td>
                        <td className="px-4 py-3 text-sm text-slate-700">{formatDate(resp.createdAt)}</td>
                        <td className="px-4 py-3 text-sm text-slate-500 max-w-sm">
                          <div className="truncate">
                            {resp.answers.slice(0, 2).map((a, i) => (
                              <span key={a.id}>
                                {i > 0 && <span className="text-slate-300 mx-1">·</span>}
                                <span className="text-slate-400">{a.question?.label}:</span>{" "}
                                <span className="text-slate-600">{a.value}</span>
                              </span>
                            ))}
                            {resp.answers.length > 2 && <span className="text-slate-300 ml-1">+{resp.answers.length - 2} more</span>}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button className="px-2 py-1 text-xs font-medium text-indigo-500 hover:bg-indigo-50 rounded-md transition-colors">
                              {isExpanded ? "Collapse" : "View"}
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); handleDeleteResponse(resp.id); }}
                              className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
                              title="Delete response"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr className="bg-slate-50/80">
                          <td colSpan={4} className="px-4 py-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {resp.answers.map((ans) => (
                                <div key={ans.id} className="bg-white rounded-lg border border-slate-100 p-3">
                                  <p className="text-xs font-semibold text-slate-500 mb-1">{ans.question?.label || "Unknown"}</p>
                                  <p className="text-sm text-slate-800">
                                    {ans.value ? (
                                      ans.value.startsWith("http://") || ans.value.startsWith("https://") ? (
                                        <a href={ans.value} target="_blank" rel="noreferrer" className="text-indigo-500 hover:underline">
                                          {ans.value}
                                        </a>
                                      ) : (
                                        ans.value
                                      )
                                    ) : (
                                      "—"
                                    )}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
