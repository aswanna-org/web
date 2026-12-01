import { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  X,
  Check,
  AlertCircle,
  Loader2,
  CheckCircle2,
  ArrowRight,
  Upload,
  FileText,
  Trash2,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type {
  AgriOpportunityItem,
  AgriOpportunityApplicationItem,
} from '../../admin/components/agriTrainingOpportunity/types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const STANDARD_QUALIFICATIONS = [
  'NVQ Level 4',
  'NVQ Level 5',
  'National Diploma in Agriculture (NDA)',
  'HND in Agriculture',
  'BSc in Agriculture',
  'G.C.E. A/L (Bio Science / Agriculture)',
  'Other',
];

const getDefaultStartMonth = (): string => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

interface AgriTrainingApplyModalProps {
  isOpen: boolean;
  opportunity: AgriOpportunityItem;
  onClose: () => void;
  onSubmitted: (application: AgriOpportunityApplicationItem) => void;
}

export default function AgriTrainingApplyModal({
  isOpen,
  opportunity,
  onClose,
  onSubmitted,
}: AgriTrainingApplyModalProps) {
  const { i18n } = useTranslation();
  const isSinhala = i18n.language.startsWith('si');
  const { user, token } = useAuth();

  const qualificationOptions = useMemo(() => {
    const fromOpportunity = (opportunity.qualifications || [])
      .map((q) =>
        isSinhala
          ? q.qualification?.nameSi || q.qualification?.nameEn || ''
          : q.qualification?.nameEn || q.qualification?.nameSi || ''
      )
      .filter(Boolean);

    const merged = [...STANDARD_QUALIFICATIONS];
    fromOpportunity.forEach((label) => {
      if (!merged.some((m) => m.toLowerCase() === label.toLowerCase())) {
        merged.unshift(label);
      }
    });
    return merged;
  }, [opportunity.qualifications, isSinhala]);

  const [studentFullName, setStudentFullName] = useState('');
  const [educationalInstitute, setEducationalInstitute] = useState('');
  const [qualificationLevel, setQualificationLevel] = useState('NVQ Level 4');
  const [phoneWhatsapp, setPhoneWhatsapp] = useState('');
  const [availableStartMonth, setAvailableStartMonth] = useState(getDefaultStartMonth);
  const [specialNotes, setSpecialNotes] = useState('');
  const [cvUrl, setCvUrl] = useState<string | null>(null);
  const [cvFileName, setCvFileName] = useState<string | null>(null);
  const [uploadingCv, setUploadingCv] = useState(false);
  const cvInputRef = useRef<HTMLInputElement | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedApp, setSubmittedApp] = useState<AgriOpportunityApplicationItem | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStudentFullName((prev) => prev || user?.name || '');
      setPhoneWhatsapp((prev) => prev || user?.phone || '');
      setQualificationLevel((prev) => prev || qualificationOptions[0] || 'NVQ Level 4');
      setAvailableStartMonth((prev) => prev || getDefaultStartMonth());
      setErrorMsg(null);
      setSubmittedApp(null);
    }
  }, [isOpen, user?.name, user?.phone, qualificationOptions]);

  const handleCvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedExts = ['.pdf', '.doc', '.docx'];
    const lowerName = file.name.toLowerCase();
    if (!allowedExts.some((ext) => lowerName.endsWith(ext))) {
      setErrorMsg(
        isSinhala
          ? 'කරුණාකර PDF, DOC හෝ DOCX ගොනුවක් පමණක් තෝරන්න.'
          : 'Please attach a PDF, DOC, or DOCX file only.'
      );
      if (cvInputRef.current) cvInputRef.current.value = '';
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg(
        isSinhala
          ? 'CV ගොනුව 10MB ට වඩා අඩු විය යුතුය.'
          : 'CV file size must be less than 10MB.'
      );
      if (cvInputRef.current) cvInputRef.current.value = '';
      return;
    }

    setErrorMsg(null);
    setUploadingCv(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const authToken = token || localStorage.getItem('admin_token') || localStorage.getItem('token') || '';
      const res = await fetch(`${API_BASE_URL}/upload/document`, {
        method: 'POST',
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
        body: formData,
      });

      const json = await res.json();
      if (!res.ok || !json.url) {
        throw new Error(
          json.error ||
            (isSinhala
              ? 'CV ගොනුව උඩුගත කිරීමට නොහැකි විය.'
              : 'Failed to upload CV file. Please try again.')
        );
      }

      setCvUrl(json.url);
      setCvFileName(json.originalName || file.name);
    } catch (err: any) {
      setErrorMsg(
        err.message ||
          (isSinhala
            ? 'CV ගොනුව උඩුගත කිරීමේදී දෝෂයක් ඇති විය.'
            : 'An error occurred while uploading your CV.')
      );
    } finally {
      setUploadingCv(false);
      if (cvInputRef.current) cvInputRef.current.value = '';
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const instituteName = isSinhala
    ? opportunity.instituteNameSi || opportunity.instituteNameEn
    : opportunity.instituteNameEn || opportunity.instituteNameSi;

  const positionTitle = isSinhala
    ? opportunity.positionTitleSi || opportunity.positionTitleEn
    : opportunity.positionTitleEn || opportunity.positionTitleSi;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (
      !studentFullName.trim() ||
      !educationalInstitute.trim() ||
      !qualificationLevel.trim() ||
      !phoneWhatsapp.trim() ||
      !availableStartMonth.trim()
    ) {
      setErrorMsg(
        isSinhala
          ? 'කරුණාකර අනිවාර්ය (*) ක්ෂේත්‍ර සියල්ල නිවැරදිව සම්පූර්ණ කරන්න.'
          : 'Please complete all required (*) fields before submitting.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const authToken = token || localStorage.getItem('admin_token') || localStorage.getItem('token') || '';
      const res = await fetch(`${API_BASE_URL}/agri-training-opportunity-applications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          opportunityId: opportunity.id,
          studentFullName: studentFullName.trim(),
          educationalInstitute: educationalInstitute.trim(),
          qualificationLevel: qualificationLevel.trim(),
          phoneWhatsapp: phoneWhatsapp.trim(),
          availableStartMonth: availableStartMonth.trim(),
          specialNotes: specialNotes.trim() || null,
          cvUrl: cvUrl || null,
          cvFileName: cvFileName || null,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(
          json.error ||
            (isSinhala
              ? 'අයදුම්පත යොමු කිරීමට නොහැකි විය. නැවත උත්සාහ කරන්න.'
              : 'Failed to submit application. Please try again.')
        );
      }

      const created: AgriOpportunityApplicationItem = json.data || json;
      setSubmittedApp(created);
      onSubmitted(created);
    } catch (err: any) {
      setErrorMsg(
        err.message ||
          (isSinhala
            ? 'අයදුම්පත යොමු කිරීමේදී දෝෂයක් ඇති විය.'
            : 'An unexpected error occurred while submitting.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="relative w-full max-w-xl bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-gray-100 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-5 sm:px-7 pt-5 sm:pt-6 pb-4 border-b border-gray-100 flex items-start justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-100/80 text-[#006837] text-[11px] font-bold">
              {isSinhala ? 'ඔන්ලයින් පුහුණු අයදුම්පත' : 'Online Training Application'}
            </span>
            <h2 className="text-lg sm:text-xl font-extrabold text-gray-900 leading-snug">
              {isSinhala ? 'ආයතනගත පුහුණුව සඳහා අයදුම් කිරීම' : 'Apply for Industrial Training'}
            </h2>
            <p className="text-xs sm:text-sm font-bold text-[#007a43] leading-snug">
              {instituteName}
            </p>
            <p className="text-[11px] text-gray-500 font-medium truncate">{positionTitle}</p>
          </div>

          <button
            type="button"
            onClick={() => !submitting && onClose()}
            className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-800 flex items-center justify-center shrink-0 transition cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        {submittedApp ? (
          <div className="px-6 sm:px-8 py-8 text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-[#008f5d] border border-emerald-200 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-lg font-extrabold text-gray-900">
                {isSinhala ? 'අයදුම්පත සාර්ථකව යොමු විය!' : 'Application Submitted Successfully!'}
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
                {isSinhala
                  ? 'ඔබගේ පුහුණු අයදුම්පත සමාලෝචනය සඳහා ලැබී ඇත. අනුමැතිය පිළිබඳ තත්ත්වය ඔබගේ User Dashboard හරහා ඕනෑම වේලාවක පරීක්ෂා කළ හැක.'
                  : 'Your training application has been received for review. You can track its approval status anytime in your User Dashboard.'}
              </p>
            </div>

            <div className="bg-gray-50 rounded-2xl border border-gray-200/70 p-4 text-left text-xs space-y-1.5 max-w-md mx-auto">
              <div className="flex justify-between gap-2">
                <span className="text-gray-500">{isSinhala ? 'අයදුම්කරු:' : 'Applicant:'}</span>
                <span className="font-bold text-gray-900">{submittedApp.studentFullName}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-gray-500">{isSinhala ? 'සුදුසුකම්:' : 'Qualification:'}</span>
                <span className="font-semibold text-gray-800">{submittedApp.qualificationLevel}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-gray-500">{isSinhala ? 'ආරම්භක මාසය:' : 'Start Month:'}</span>
                <span className="font-semibold text-gray-800">{submittedApp.availableStartMonth}</span>
              </div>
              {submittedApp.cvUrl && (
                <div className="flex justify-between items-center gap-2">
                  <span className="text-gray-500">{isSinhala ? 'ඇමුණූ CV:' : 'Attached CV:'}</span>
                  <a
                    href={submittedApp.cvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-[#006837] hover:underline truncate max-w-[200px]"
                  >
                    <FileText className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{submittedApp.cvFileName || 'View CV'}</span>
                  </a>
                </div>
              )}
              <div className="flex justify-between gap-2">
                <span className="text-gray-500">{isSinhala ? 'තත්ත්වය:' : 'Status:'}</span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px]">
                  {isSinhala ? 'සමාලෝචනය වෙමින් (Pending)' : 'Pending Review'}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
              <Link
                to="/dashboard/training-applications"
                onClick={onClose}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#008f5d] hover:bg-[#00734b] text-white font-bold text-xs sm:text-sm transition shadow-xs"
              >
                <span>{isSinhala ? 'මගේ අයදුම්පත් බලන්න' : 'View My Applications'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-bold text-xs sm:text-sm transition cursor-pointer"
              >
                {isSinhala ? 'වසන්න' : 'Close'}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="px-5 sm:px-7 py-5 space-y-4">
            {errorMsg && (
              <div className="flex items-start gap-2 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* 1. Student Full Name */}
            <div className="space-y-1.5">
              <label className="block text-xs sm:text-sm font-bold text-gray-800">
                {isSinhala ? 'සිසුවාගේ සම්පූර්ණ නම' : 'Student Full Name'}{' '}
                <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={studentFullName}
                onChange={(e) => setStudentFullName(e.target.value)}
                placeholder={
                  isSinhala
                    ? 'උදා: කේ. එම්. කසුන් මධුසංඛ'
                    : 'e.g., K. M. Kasun Madhusankha'
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/80 border border-gray-200 text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-[#008f5d] focus:ring-2 focus:ring-emerald-500/20 outline-none transition"
              />
            </div>

            {/* 2. Educational Institute + Qualification Level */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs sm:text-sm font-bold text-gray-800">
                  {isSinhala
                    ? 'අධ්‍යාපන ආයතනය / විශ්වවිද්‍යාලය'
                    : 'Educational Institute / University'}{' '}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={educationalInstitute}
                  onChange={(e) => setEducationalInstitute(e.target.value)}
                  placeholder={
                    isSinhala
                      ? 'උදා: කෘෂිකර්ම විද්‍යාලය - පැල්වෙහෙර'
                      : 'e.g., School of Agriculture - Pelwehera'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/80 border border-gray-200 text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-[#008f5d] focus:ring-2 focus:ring-emerald-500/20 outline-none transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs sm:text-sm font-bold text-gray-800">
                  {isSinhala ? 'සුදුසුකම් මට්ටම' : 'Qualification Level'}{' '}
                  <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={qualificationLevel}
                  onChange={(e) => setQualificationLevel(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/80 border border-gray-200 text-xs sm:text-sm font-medium text-gray-900 focus:bg-white focus:border-[#008f5d] focus:ring-2 focus:ring-emerald-500/20 outline-none transition"
                >
                  {qualificationOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* 3. Phone / WhatsApp + Available Start Month */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs sm:text-sm font-bold text-gray-800">
                  {isSinhala ? 'දුරකථන / WhatsApp අංකය' : 'Phone / WhatsApp Number'}{' '}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phoneWhatsapp}
                  onChange={(e) => setPhoneWhatsapp(e.target.value)}
                  placeholder="077-1234567"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/80 border border-gray-200 text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-[#008f5d] focus:ring-2 focus:ring-emerald-500/20 outline-none transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs sm:text-sm font-bold text-gray-800">
                  {isSinhala ? 'පුහුණුව ආරම්භ කළ හැකි මාසය' : 'Available Start Month'}{' '}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type="month"
                  required
                  value={availableStartMonth}
                  onChange={(e) => setAvailableStartMonth(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/80 border border-gray-200 text-xs sm:text-sm font-medium text-gray-900 focus:bg-white focus:border-[#008f5d] focus:ring-2 focus:ring-emerald-500/20 outline-none transition"
                />
              </div>
            </div>

            {/* 4. CV / Resume Attachment */}
            <div className="space-y-1.5">
              <label className="block text-xs sm:text-sm font-bold text-gray-800">
                {isSinhala
                  ? 'CV / ජීව දත්ත පත්‍රිකාව අමුණන්න (PDF / DOC / DOCX)'
                  : 'Attach CV / Resume (PDF, DOC, DOCX)'}
              </label>
              <input
                ref={cvInputRef}
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={handleCvUpload}
                className="hidden"
              />

              {cvUrl ? (
                <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-emerald-100 text-[#006837] flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-gray-900 truncate">
                        {cvFileName || 'Attached CV'}
                      </p>
                      <a
                        href={cvUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#006837] hover:underline"
                      >
                        <span>{isSinhala ? 'ගොනුව බලන්න' : 'Preview file'}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={uploadingCv}
                      onClick={() => cvInputRef.current?.click()}
                      className="px-2.5 py-1 rounded-lg bg-white border border-gray-200 hover:bg-gray-50 text-[11px] font-bold text-gray-700 transition cursor-pointer"
                    >
                      {isSinhala ? 'වෙනස් කරන්න' : 'Replace'}
                    </button>
                    <button
                      type="button"
                      disabled={uploadingCv}
                      onClick={() => {
                        setCvUrl(null);
                        setCvFileName(null);
                      }}
                      className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                      title={isSinhala ? 'ඉවත් කරන්න' : 'Remove CV'}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={uploadingCv}
                  onClick={() => cvInputRef.current?.click()}
                  className="w-full flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl border-2 border-dashed border-gray-200 hover:border-[#008f5d] bg-slate-50/70 hover:bg-emerald-50/40 text-gray-600 hover:text-[#006837] transition cursor-pointer disabled:opacity-60"
                >
                  {uploadingCv ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#008f5d]" />
                      <span className="text-xs font-bold">
                        {isSinhala ? 'CV ගොනුව උඩුගත වෙමින්...' : 'Uploading CV...'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 text-[#008f5d]" />
                      <span className="text-xs font-bold">
                        {isSinhala
                          ? 'CV ගොනුව තෝරන්න (උපරිම 10MB · PDF, DOC, DOCX)'
                          : 'Click to upload CV (Max 10MB · PDF, DOC, DOCX)'}
                      </span>
                    </>
                  )}
                </button>
              )}
            </div>

            {/* 5. Special Notes */}
            <div className="space-y-1.5">
              <label className="block text-xs sm:text-sm font-bold text-gray-800">
                {isSinhala
                  ? 'විශේෂ සටහන් (නේවාසික අවශ්‍යතා / පාඨමාලා විස්තර)'
                  : 'Special Notes (Accommodation needs / Course details)'}
              </label>
              <textarea
                rows={3}
                value={specialNotes}
                onChange={(e) => setSpecialNotes(e.target.value)}
                placeholder={
                  isSinhala
                    ? 'මාස 6ක NAITA ආයතනගත පුහුණුව සඳහා අවස්ථාවක් අපේක්ෂා කරමි...'
                    : 'e.g., Looking for a 6-month NAITA industrial training placement with accommodation...'
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/80 border border-gray-200 text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-[#008f5d] focus:ring-2 focus:ring-emerald-500/20 outline-none transition resize-y"
              />
            </div>

            {/* Footer Buttons */}
            <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-bold text-xs sm:text-sm transition cursor-pointer disabled:opacity-50"
              >
                {isSinhala ? 'අවලංගු කරන්න' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={submitting || uploadingCv}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#008f5d] hover:bg-[#00734b] text-white font-bold text-xs sm:text-sm transition shadow-sm cursor-pointer disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{isSinhala ? 'යොමු වෙමින්...' : 'Submitting...'}</span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4 stroke-[2.5]" />
                    <span>{isSinhala ? 'අයදුම්පත යොමු කරන්න' : 'Submit Application'}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
