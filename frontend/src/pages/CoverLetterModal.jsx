import React, { useState, useEffect, useCallback } from "react";
import api from "../services/api";
import Button from "../components/ui/Button";
import { X, FileText, Download, Printer, RefreshCw, Loader2 } from "lucide-react";

const CoverLetterModal = ({ isOpen, onClose, jobId, jobTitle, companyName }) => {
  const [letterText, setLetterText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generateLetter = useCallback(async () => {
    if (!jobId) return;
    setLoading(true);
    setError("");
    setLetterText("");
    try {
      const res = await api.post("/applications/cover-letter", { jobId });
      setLetterText(res.data.data.coverLetter);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to generate Cover Letter via AI.");
    } finally {
      setLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    if (isOpen && jobId) {
      generateLetter();
    }
  }, [isOpen, jobId, generateLetter]);

  const handlePrint = () => {
    if (!letterText) return;
    const printWindow = window.open("", "_blank");
    printWindow.document.write(`
      <html>
        <head>
          <title>Cover Letter - ${jobTitle} at ${companyName}</title>
          <style>
            body {
              font-family: 'Times New Roman', Times, serif;
              padding: 40px 60px;
              line-height: 1.6;
              font-size: 12pt;
              color: #111;
              max-width: 800px;
              margin: 0 auto;
              white-space: pre-wrap;
            }
          </style>
        </head>
        <body>${letterText}</body>
      </html>
    `);
    printWindow.document.close();
    // Wait for content load to trigger print prompt
    printWindow.focus();
    printWindow.print();
  };

  const handleDownloadTxt = () => {
    if (!letterText) return;
    const element = document.createElement("a");
    const file = new Blob([letterText], { type: "text/plain;charset=utf-8" });
    element.href = URL.createObjectURL(file);
    element.download = `CoverLetter_${companyName.replace(/\s+/g, "_")}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/50 backdrop-blur-xs p-4 animate-fade-in">
      <div className="bg-white border border-[#EADBCA] rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#EADBCA] px-5 py-4 bg-[#FAF0DA]/50">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-xl bg-[#FAF0DA] border border-[#EADBCA] text-[#78350F] shadow-2xs">
              <FileText className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#1C1917] font-heading">Cover Letter Draft</h3>
              <p className="text-[11px] text-[#57534E] mt-0.5 font-medium">
                Tailored for <strong className="text-[#1C1917]">{jobTitle}</strong> at <strong className="text-[#1C1917]">{companyName}</strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-[#78716C] hover:text-[#1C1917] hover:bg-[#FAF0DA] transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-3">
          <div className="bg-[#FFF9EE] border border-[#F0DFCA] rounded-xl p-3 text-xs text-[#44403C] leading-relaxed font-medium">
            Review and edit your generated letter before copying or printing. You can customize paragraphs directly in the text area below.
          </div>

          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center py-16 gap-3">
              <Loader2 className="h-7 w-7 animate-spin text-[#B45309]" />
              <p className="text-xs text-[#78716C] font-semibold">Generating customized cover letter...</p>
            </div>
          ) : error ? (
            <div className="bg-[#FFF1F2] border border-[#FECDD3] text-[#BE123C] rounded-xl p-3.5 text-xs font-semibold shadow-2xs">
              {error}
            </div>
          ) : (
            <textarea
              value={letterText}
              onChange={(e) => setLetterText(e.target.value)}
              className="flex-1 min-h-[280px] md:min-h-[350px] w-full rounded-xl bg-[#FAF0DA]/25 border border-[#DECFC0] p-4 text-[#1C1917] font-mono text-xs leading-relaxed focus:outline-none focus:border-[#1C1917] focus:ring-2 focus:ring-[#1C1917]/10 transition-colors resize-none shadow-2xs"
              placeholder="Cover letter text will appear here..."
            />
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-[#EADBCA] px-5 py-3.5 bg-[#FAF0DA]/50 flex flex-wrap items-center justify-between gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={generateLetter}
            disabled={loading}
            iconBefore={<RefreshCw className="h-3.5 w-3.5" />}
          >
            Regenerate
          </Button>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleDownloadTxt}
              disabled={loading || !letterText}
              iconBefore={<Download className="h-3.5 w-3.5" />}
            >
              Export TXT
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handlePrint}
              disabled={loading || !letterText}
              iconBefore={<Printer className="h-3.5 w-3.5" />}
            >
              Print / Save PDF
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoverLetterModal;
