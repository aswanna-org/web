import { X, ExternalLink, Paperclip } from 'lucide-react';
import { sanitizeHtml } from '../../../utils/sanitize';
import type { Loan } from './types';

interface LoanViewModalProps {
  loan: Loan;
  onClose: () => void;
  onEdit: (loan: Loan) => void;
}

interface BilingualRichSectionProps {
  title: string;
  si?: string | null;
  en?: string | null;
  fallback?: string | null;
}

function BilingualRichSection({ title, si, en, fallback }: BilingualRichSectionProps) {
  if (!si && !en && !fallback) return null;

  const hasSinhalaBlock = Boolean(si || (!en && fallback));
  const hasBoth = Boolean((si || fallback) && en);

  return (
    <div>
      <span className="font-bold text-gray-900 block mb-1">{title}</span>
      <div className={hasBoth ? 'grid grid-cols-1 md:grid-cols-2 gap-2' : 'space-y-2'}>
        {hasSinhalaBlock && (
          <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
            <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wide block mb-1">
              🇱🇰 Sinhala (සිංහල)
            </span>
            <div
              className="text-gray-700 leading-relaxed prose prose-xs max-w-none text-xs"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(si || fallback || '') }}
            />
          </div>
        )}
        {en && (
          <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
            <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wide block mb-1">
              🇬🇧 English
            </span>
            <div
              className="text-gray-700 leading-relaxed prose prose-xs max-w-none text-xs"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(en) }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default function LoanViewModal({ loan, onClose, onEdit }: LoanViewModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl border border-gray-100 overflow-hidden animate-in fade-in zoom-in-95">
        {/* Header with Cover or Gradient */}
        <div className="relative h-28 bg-gradient-to-r from-emerald-900 to-teal-800 text-white p-4 flex items-end">
          {loan.coverBannerUrl && (
            <img
              src={loan.coverBannerUrl}
              alt=""
              className="absolute inset-0 w-full h-full object-cover opacity-30"
            />
          )}
          <div className="relative z-10 flex items-center gap-3">
            {loan.logoBadgeUrl && (
              <img
                src={loan.logoBadgeUrl}
                alt=""
                className="w-12 h-12 rounded-lg bg-white p-1 object-contain shadow-md"
              />
            )}
            <div>
              <h2 className="text-base font-bold text-white drop-shadow-sm">
                {loan.programNameSi}
              </h2>
              <p className="text-xs text-white/80">{loan.programNameEn || loan.institutionName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 text-white/80 hover:text-white p-1 rounded-full bg-black/30 hover:bg-black/50 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Details Content */}
        <div className="p-5 flex-1 overflow-y-auto space-y-4 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-gray-50 p-3 rounded-xl border border-gray-100">
            <div>
              <span className="text-[10px] text-gray-400 uppercase font-bold block">
                Institution
              </span>
              <span className="font-semibold text-gray-800">{loan.institutionName}</span>
            </div>
            <div>
              <span className="text-[10px] text-gray-400 uppercase font-bold block">
                Max Amount
              </span>
              <span className="font-semibold text-emerald-700">
                {loan.maxLoanAmount || 'N/A'}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-gray-400 uppercase font-bold block">
                Interest Rate
              </span>
              <span className="font-semibold text-gray-800">
                {loan.annualInterestRate || 'N/A'}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-gray-400 uppercase font-bold block">
                Repayment Period
              </span>
              <span className="font-semibold text-gray-800">
                {loan.repaymentPeriod || 'N/A'}
              </span>
            </div>
          </div>

          {loan.additionalDetails && (
            <div className="p-3 bg-purple-50/70 rounded-xl border border-purple-100">
              <span className="text-[10px] font-bold text-purple-800 uppercase tracking-wide block mb-0.5">
                අමතර විස්තර (Additional Details)
              </span>
              <p className="text-gray-800">{loan.additionalDetails}</p>
            </div>
          )}

          <BilingualRichSection
            title="විස්තරය (Program Overview / Description)"
            si={loan.descriptionSi}
            en={loan.descriptionEn}
            fallback={loan.description}
          />
          <BilingualRichSection
            title="Eligibility Criteria (සුදුසුකම්)"
            si={loan.eligibilityCriteriaSi}
            en={loan.eligibilityCriteriaEn}
            fallback={loan.eligibilityCriteria}
          />
          <BilingualRichSection
            title="Required Documents (අවශ්‍ය ලියකියවිලි)"
            si={loan.requiredDocumentsSi}
            en={loan.requiredDocumentsEn}
            fallback={loan.requiredDocuments}
          />
          <BilingualRichSection
            title="How to Apply (අයදුම් කරන ආකාරය)"
            si={loan.howToApplySi}
            en={loan.howToApplyEn}
            fallback={loan.howToApply}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-gray-100">
            <div>
              <span className="text-[10px] text-gray-400 uppercase font-bold block">
                Official Contacts
              </span>
              <div className="text-gray-700 space-y-0.5">
                {loan.hotline && <div>Hotline: {loan.hotline}</div>}
                {loan.email && <div>Email: {loan.email}</div>}
                {loan.website && (
                  <a
                    href={loan.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-700 hover:underline flex items-center gap-1"
                  >
                    <span>Visit Website</span>
                    <ExternalLink size={11} />
                  </a>
                )}
              </div>
            </div>

            <div>
              <span className="text-[10px] text-gray-400 uppercase font-bold block">
                Attached Documents
              </span>
              <div className="text-gray-700">
                {loan.pdfAttachments && loan.pdfAttachments.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {loan.pdfAttachments.map((att) => (
                      <a
                        key={att.id}
                        href={att.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 bg-blue-50 text-blue-700 rounded border border-blue-200 hover:bg-blue-100"
                      >
                        <Paperclip size={10} />
                        <span>{att.name}</span>
                      </a>
                    ))}
                  </div>
                ) : (
                  <span className="text-gray-400">None attached</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-gray-200 bg-gray-50 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(loan);
            }}
            className="px-4 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
          >
            Edit Scheme
          </button>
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
