import { useState, useRef } from 'react';
import { Paperclip, X, Plus, Upload, ExternalLink, Trash2 } from 'lucide-react';
import { useConfirm } from '../ConfirmDialog';
import { loanService } from '../../../services/loan.service';
import type { Loan, LoanPdfType } from './types';

interface LoanAttachmentsModalProps {
  loan: Loan;
  pdfTypes: LoanPdfType[];
  onClose: () => void;
  onLoanUpdated: (updatedLoan: Loan) => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

export default function LoanAttachmentsModal({
  loan,
  pdfTypes,
  onClose,
  onLoanUpdated,
  onSuccess,
  onError,
}: LoanAttachmentsModalProps) {
  const { confirm } = useConfirm();
  const [attachmentName, setAttachmentName] = useState('');
  const [attachmentPdfTypeId, setAttachmentPdfTypeId] = useState(pdfTypes[0]?.id || '');
  const [attachmentFile, setAttachmentFile] = useState<File | null>(null);
  const [attachmentFileUrl, setAttachmentFileUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAddAttachment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!attachmentName.trim() || !attachmentPdfTypeId) {
      onError('Attachment title and document type are required');
      return;
    }
    if (!attachmentFile && !attachmentFileUrl.trim()) {
      onError('Please select a file or provide a file URL');
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('name', attachmentName.trim());
      formData.append('pdfTypeId', attachmentPdfTypeId);
      if (attachmentFile) formData.append('file', attachmentFile);
      if (attachmentFileUrl.trim()) formData.append('fileUrl', attachmentFileUrl.trim());

      await loanService.addAttachment(loan.id, formData);
      onSuccess('PDF attachment added successfully');

      setAttachmentName('');
      setAttachmentFile(null);
      setAttachmentFileUrl('');
      if (fileInputRef.current) fileInputRef.current.value = '';

      const freshLoan = await loanService.getLoanById(loan.id);
      if (freshLoan) {
        onLoanUpdated(freshLoan);
      }
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Error uploading attachment');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteAttachment = async (attachmentId: string) => {
    const confirmed = await confirm({
      title: 'Delete Attachment?',
      message: 'Are you sure you want to delete this PDF document?',
      confirmText: 'Delete Document',
      type: 'danger',
    });
    if (!confirmed) return;

    try {
      await loanService.deleteAttachment(attachmentId);
      onSuccess('Attachment removed');

      const freshLoan = await loanService.getLoanById(loan.id);
      if (freshLoan) {
        onLoanUpdated(freshLoan);
      }
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Error deleting attachment');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl border border-gray-100 overflow-hidden animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-gray-200 flex items-center justify-between bg-gray-50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
              <Paperclip size={18} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-900">PDF Documents & Attachments</h2>
              <p className="text-[10px] text-gray-500 font-medium">
                {loan.programNameEn || loan.programNameSi}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-200/60 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Area */}
        <div className="p-5 flex-1 overflow-y-auto space-y-4 text-xs">
          {/* Form to add attachment */}
          <form
            onSubmit={handleAddAttachment}
            className="border border-blue-200 bg-blue-50/40 rounded-xl p-3.5 space-y-3"
          >
            <span className="font-bold text-xs text-blue-900 flex items-center gap-1.5">
              <Plus size={14} className="text-blue-700" />
              <span>Upload or Attach PDF Document</span>
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  Document Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Loan Application Form (English)"
                  value={attachmentName}
                  onChange={(e) => setAttachmentName(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  Document Type <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={attachmentPdfTypeId}
                  onChange={(e) => setAttachmentPdfTypeId(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-blue-500 cursor-pointer"
                >
                  <option value="">Select Document Type</option>
                  {pdfTypes.map((pt) => (
                    <option key={pt.id} value={pt.id}>
                      {pt.nameEn} ({pt.nameSi})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-bold text-gray-700">
                    Choose PDF File
                  </label>
                  {attachmentFile && (
                    <button
                      type="button"
                      onClick={() => {
                        setAttachmentFile(null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="text-rose-600 hover:text-rose-700 text-[10px] flex items-center gap-0.5 font-medium cursor-pointer"
                    >
                      <X size={11} />
                      <span>Clear file</span>
                    </button>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setAttachmentFile(e.target.files[0]);
                    }
                  }}
                  className="text-xs text-gray-500 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-[11px] file:font-semibold file:bg-blue-100 file:text-blue-800 hover:file:bg-blue-200 cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  Or Direct File URL
                </label>
                <input
                  type="text"
                  placeholder="https://..."
                  value={attachmentFileUrl}
                  onChange={(e) => setAttachmentFileUrl(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={isUploading}
                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
              >
                {isUploading ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Uploading Document...</span>
                  </>
                ) : (
                  <>
                    <Upload size={13} />
                    <span>Upload & Attach</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* List of existing attachments */}
          <div>
            <span className="font-bold text-xs text-gray-800 mb-2 block">
              Current Attachments ({loan.pdfAttachments?.length || 0})
            </span>

            <div className="border border-gray-200 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs text-gray-700">
                <thead className="bg-gray-50/90 border-b border-gray-200">
                  <tr>
                    <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap">
                      Document
                    </th>
                    <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap">
                      Type
                    </th>
                    <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap">
                      Size
                    </th>
                    <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {!loan.pdfAttachments || loan.pdfAttachments.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-3 py-6 text-center text-gray-400">
                        No PDF documents attached yet.
                      </td>
                    </tr>
                  ) : (
                    loan.pdfAttachments.map((att) => (
                      <tr key={att.id} className="hover:bg-gray-50/60">
                        <td
                          className="px-3 py-1.5 font-medium text-gray-900 truncate max-w-[200px]"
                          title={att.name}
                        >
                          {att.name}
                        </td>
                        <td className="px-3 py-1.5 whitespace-nowrap">
                          <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-blue-50 text-blue-700">
                            {att.pdfType?.nameEn || 'Document'}
                          </span>
                        </td>
                        <td className="px-3 py-1.5 text-gray-500 font-mono text-[10px] whitespace-nowrap">
                          {att.fileSize || '—'}
                        </td>
                        <td className="px-3 py-1.5 text-right whitespace-nowrap">
                          <a
                            href={att.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1 hover:bg-gray-100 text-blue-600 rounded transition-colors inline-block mr-1"
                            title="Open / Download PDF"
                          >
                            <ExternalLink size={14} />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleDeleteAttachment(att.id)}
                            className="p-1 hover:bg-rose-50 text-rose-600 rounded transition-colors cursor-pointer"
                            title="Delete document"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-gray-200 bg-gray-50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 text-xs font-semibold cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
