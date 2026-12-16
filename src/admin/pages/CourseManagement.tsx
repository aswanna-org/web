import { useState, useEffect, useRef } from 'react';
import {
  Plus, Edit, Trash2, X, Search, BookOpen, Upload,
  Clock, MapPin, Award, CheckCircle, DollarSign, Users, ExternalLink,
  Layers, FileText, Eye, Calendar,
  ChevronUp, ChevronDown, Check, UserCheck, AlertCircle,
  Phone, Mail, MessageSquare, CheckCircle2, XCircle,
  Briefcase, Sparkles, Lock, Megaphone, Globe,
  GraduationCap, Landmark, RotateCcw
} from 'lucide-react';
import Pagination from '../../components/admin/Pagination';
import RichTextEditor from '../components/RichTextEditor';
import AgroLoader from '../../components/common/AgroLoader';
import { useConfirm } from '../components/ConfirmDialog';
import { sanitizeHtml } from '../../utils/sanitize';
import {
  courseService,
  type Course,
  type CourseApplication,
  type CourseCategory,
  type CourseLevel,
  type CourseModule,
  type EducationType,
  type Instructor,
  type RelatedJob,
} from '../../services/course.service';

export type { EducationType };

// ==========================================
// CONSTANTS & ENUMS (User Specified)
// ==========================================
export const QUALIFICATION_LEVELS = [
  'NVQ Level 3 (Certificate)',
  'NVQ Level 4 (Craft Certificate)',
  'NVQ Level 5 (Diploma)',
  'NVQ Level 6 (Higher Diploma)',
  'NVQ 7 / SLQF 6 (Bachelor\'s Degree)',
  'SLQF 7 (Postgraduate Certificate)',
  'SLQF 8 (Postgraduate Diploma)',
  'SLQF 9 (Master\'s by Coursework)',
  'SLQF 10 (Master\'s with Research)',
  'SLQF 11 (Master of Philosophy - M.Phil)',
  'SLQF 12 (Doctor of Philosophy - Ph.D)'
];

export const DELIVERY_MODES = [
  { value: 'Physical_Farm', label: 'Physical Farm' },
  { value: 'Hybrid_Blended', label: 'Hybrid (Blended)' },
  { value: 'Online_Lectures', label: 'Online Lectures' },
  { value: 'Full_Time_Residential', label: 'Full Time Residential' }
];

export const DURATION_UNITS = [
  { value: 'Hours', label: 'Hours' },
  { value: 'Days', label: 'Days' },
  { value: 'Weeks', label: 'Weeks' },
  { value: 'Months', label: 'Months' },
  { value: 'Years', label: 'Years' }
];

export const MEDIUM_OPTIONS = ['Sinhala', 'English', 'Tamil'];
export const STATUS_OPTIONS = ['Draft', 'Published', 'Archived'];

export const MONTH_OPTIONS = [
  { value: '', label: '-- Select Month --' },
  { value: 'January', label: 'January' },
  { value: 'February', label: 'February' },
  { value: 'March', label: 'March' },
  { value: 'April', label: 'April' },
  { value: 'May', label: 'May' },
  { value: 'June', label: 'June' },
  { value: 'July', label: 'July' },
  { value: 'August', label: 'August' },
  { value: 'September', label: 'September' },
  { value: 'October', label: 'October' },
  { value: 'November', label: 'November' },
  { value: 'December', label: 'December' },
  { value: 'Every Month', label: 'Every Month' },
  { value: 'Quarterly', label: 'Quarterly' },
  { value: 'Bi-Annually', label: 'Bi-Annually' },
  { value: 'On Demand', label: 'On Demand' }
];

export const TYPE_ICON_OPTIONS = [
  { value: 'GraduationCap', label: 'Graduation Cap (අධ්‍යයන පාඨමාලා)' },
  { value: 'Clock', label: 'Clock (කෙටිකාලීන හා ප්‍රායෝගික පුහුණු)' },
  { value: 'FileText', label: 'File Text (පර්යේෂණ පත්‍රිකා)' },
  { value: 'BookOpen', label: 'Book Open (කෘෂි ප්‍රකාශන සහ අත්පොත්)' },
  { value: 'Layers', label: 'Layers (කෘෂි ව්‍යාප්ති ඉගෙනුම් ද්‍රව්‍ය)' },
  { value: 'Landmark', label: 'Landmark (කෘෂිකාර්මික අධ්‍යාපන ආයතන)' }
];

export const renderTypeIcon = (iconName?: string | null, size = 18, className = '') => {
  switch (iconName) {
    case 'GraduationCap':
    case 'fa-graduation-cap':
      return <GraduationCap size={size} className={className} />;
    case 'Clock':
    case 'fa-clock':
      return <Clock size={size} className={className} />;
    case 'FileText':
    case 'fa-file-text':
      return <FileText size={size} className={className} />;
    case 'BookOpen':
    case 'fa-book-open':
      return <BookOpen size={size} className={className} />;
    case 'Layers':
    case 'fa-layer-group':
      return <Layers size={size} className={className} />;
    case 'Landmark':
    case 'fa-landmark':
      return <Landmark size={size} className={className} />;
    default:
      return <BookOpen size={size} className={className} />;
  }
};

const defaultFormData = {
  courseCode: '',
  titleEn: '',
  titleSi: '',
  slug: '',
  categoryId: '',
  educationTypeId: '',
  instructorId: '',
  courseLevel: 'NVQ Level 4 (Craft Certificate)',
  deliveryMode: 'Physical_Farm',
  mediums: ['සිංහල'],
  descriptionEn: '',
  descriptionSi: '',
  durationValue: 3,
  durationUnit: 'Months',
  startDate: '',
  deadlineDate: '',
  applicationCallingMonth: '',
  enrollmentMonth: '',
  startMonth: '',
  classSchedule: '',
  venueLocation: '',
  venueLocations: [''],
  entryRequirements: '',
  certificateType: 'රජයේ පිළිගත් නිපුණතා සහතිකය',
  accreditedBy: 'TVEC / කෘෂිකර්ම දෙපාර්තමේන්තුව',
  courseFee: 0,
  applyUrl: '',
  applicationFileUrl: '',
  bannerImageUrl: '',
  status: 'Draft',
  institutionType: 'Government',
  institutionTypeSi: 'රාජ්‍ය',
  institutionTypeEn: 'Government',
  applicationCalled: false,
  relatedJobIds: [] as string[],
  internalNotes: '',
};

const COURSE_DRAFT_CREATE_KEY = 'aswanna_course_draft_create';
const getCourseDraftKey = (courseId: string | null) =>
  courseId ? `aswanna_course_draft_edit_${courseId}` : COURSE_DRAFT_CREATE_KEY;

type CourseModalTab = 'basic' | 'classification' | 'schedule' | 'requirements' | 'modules';

interface CourseDraftPayload {
  form: typeof defaultFormData;
  modules: CourseModule[];
  activeTab: CourseModalTab;
  updatedAt: string;
}

const readCourseDraft = (key: string): CourseDraftPayload | null => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CourseDraftPayload>;
    if (!parsed || typeof parsed !== 'object' || !parsed.form) return null;
    return {
      form: { ...defaultFormData, ...parsed.form },
      modules: Array.isArray(parsed.modules) && parsed.modules.length > 0
        ? parsed.modules
        : [{ moduleOrder: 1, moduleTitle: '', moduleDescription: '' }],
      activeTab: parsed.activeTab || 'basic',
      updatedAt: parsed.updatedAt || new Date().toISOString(),
    };
  } catch {
    return null;
  }
};

export default function CourseManagement() {
  const { confirm } = useConfirm();
  // Top View Mode
  const [viewMode, setViewMode] = useState<'courses' | 'applications' | 'types'>('courses');

  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<CourseCategory[]>([]);
  const [educationTypes, setEducationTypes] = useState<EducationType[]>([]);
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [relatedJobs, setRelatedJobs] = useState<RelatedJob[]>([]);
  const [dbLevels, setDbLevels] = useState<CourseLevel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Course Pagination & Filters
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterEducationType, setFilterEducationType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterLevel, setFilterLevel] = useState('all');
  const [filterInstitutionType, setFilterInstitutionType] = useState('all');
  const [kpis, setKpis] = useState({ total: 0, published: 0, draft: 0, archived: 0, free: 0 });

  // Applications State
  const [applications, setApplications] = useState<CourseApplication[]>([]);
  const [appLoading, setAppLoading] = useState(false);
  const [appCurrentPage, setAppCurrentPage] = useState(1);
  const [appTotalPages, setAppTotalPages] = useState(1);
  const [appSearch, setAppSearch] = useState('');
  const [appFilterStatus, setAppFilterStatus] = useState('all');
  const [appFilterCourse, setAppFilterCourse] = useState('all');
  const [appKpis, setAppKpis] = useState({ total: 0, pending: 0, approved: 0, contacted: 0, rejected: 0 });
  const [selectedApp, setSelectedApp] = useState<CourseApplication | null>(null);
  const [isAppDetailModalOpen, setIsAppDetailModalOpen] = useState(false);

  // Education Types Tab & Modal State
  const [typesSearch, setTypesSearch] = useState('');
  const [isTypeModalOpen, setIsTypeModalOpen] = useState(false);
  const [editingType, setEditingType] = useState<EducationType | null>(null);
  const [typeForm, setTypeForm] = useState({
    nameSi: '',
    nameEn: '',
    slug: '',
    description: '',
    image: '',
    iconClass: 'GraduationCap',
    order: 1,
    isActive: true,
  });
  const [isTypeSlugCustomized, setIsTypeSlugCustomized] = useState(false);
  const [typeImageFile, setTypeImageFile] = useState<File | null>(null);
  const [typeImagePreview, setTypeImagePreview] = useState<string | null>(null);
  const [isSubmittingType, setIsSubmittingType] = useState(false);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingCourseSnapshot, setEditingCourseSnapshot] = useState<Course | null>(null);
  const [activeTab, setActiveTab] = useState<CourseModalTab>('basic');
  const [form, setForm] = useState(defaultFormData);
  const [modules, setModules] = useState<CourseModule[]>([]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [applicationFile, setApplicationFile] = useState<File | null>(null);
  const [hasSavedDraft, setHasSavedDraft] = useState(false);
  const [hasCreateDraft, setHasCreateDraft] = useState(() => Boolean(readCourseDraft(COURSE_DRAFT_CREATE_KEY)));
  const isDraftHydratedRef = useRef(false);

  // Quick Modals for Category, Instructor, & Related Jobs
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [newCatForm, setNewCatForm] = useState({ categoryNameSi: '', categoryNameEn: '', slug: '', iconClass: 'fa-leaf' });

  const [isInstructorModalOpen, setIsInstructorModalOpen] = useState(false);
  const [newInsForm, setNewInsForm] = useState({ fullName: '', designation: '', phone: '', whatsappNumber: '', email: '', bio: '' });

  const [isJobModalOpen, setIsJobModalOpen] = useState(false);
  const [newJobName, setNewJobName] = useState('');
  const [editingJobId, setEditingJobId] = useState<string | null>(null);
  const [editingJobName, setEditingJobName] = useState('');
  const [isSubmittingJob, setIsSubmittingJob] = useState(false);
  const [jobSearch, setJobSearch] = useState('');

  // Preview Modal
  const [previewCourse, setPreviewCourse] = useState<Course | null>(null);

  const fetchCourses = async (page = 1) => {
    setIsLoading(true);
    try {
      const { items, pagination, kpis: nextKpis } = await courseService.getAdminCourses({
        page,
        limit: 12,
        search,
        categoryId: filterCategory,
        educationTypeId: filterEducationType,
        status: filterStatus,
        courseLevel: filterLevel,
        institutionType: filterInstitutionType,
      });
      setCourses(items);
      setTotalPages(pagination.totalPages);
      if (nextKpis) setKpis(nextKpis);
    } catch (err) {
      console.error('Failed to fetch courses:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleCourseStatus = async (courseId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'Published' ? 'Draft' : 'Published';
    try {
      await courseService.updateCourseFields(courseId, { status: nextStatus });
      setCourses(prev => prev.map(c => c.id === courseId ? { ...c, status: nextStatus } : c));
      if (previewCourse && previewCourse.id === courseId) {
        setPreviewCourse(prev => prev ? { ...prev, status: nextStatus } : null);
      }
      fetchCourses(currentPage);
    } catch (err) {
      console.error('Failed to toggle course status:', err);
    }
  };

  const handleToggleApplicationCalled = async (courseId: string, currentVal: boolean) => {
    const nextVal = !currentVal;
    try {
      await courseService.updateCourseFields(courseId, { applicationCalled: nextVal });
      setCourses(prev => prev.map(c => c.id === courseId ? { ...c, applicationCalled: nextVal } : c));
      if (previewCourse && previewCourse.id === courseId) {
        setPreviewCourse(prev => prev ? { ...prev, applicationCalled: nextVal } : null);
      }
      setSuccessMsg(nextVal ? 'Application intake marked as Called!' : 'Application intake marked as Closed.');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      console.error('Failed to toggle application called status:', err);
    }
  };

  const fetchApplications = async (page = 1) => {
    setAppLoading(true);
    try {
      const { items, pagination, kpis: nextAppKpis } = await courseService.getAdminApplications({
        page,
        limit: 12,
        search: appSearch,
        status: appFilterStatus,
        courseId: appFilterCourse,
      });
      setApplications(items);
      setAppTotalPages(pagination.totalPages);
      if (nextAppKpis) setAppKpis(nextAppKpis);
    } catch (err) {
      console.error('Failed to fetch applications:', err);
    } finally {
      setAppLoading(false);
    }
  };

  const handleUpdateAppStatus = async (appId: string, status: string, remarks?: string) => {
    try {
      const updated = await courseService.updateApplication(appId, {
        status,
        ...(remarks !== undefined ? { remarks } : {}),
      });
      setApplications(prev => prev.map(a => a.id === appId ? { ...a, status: updated.status, remarks: updated.remarks } : a));
      if (selectedApp && selectedApp.id === appId) {
        setSelectedApp(prev => prev ? { ...prev, status: updated.status, remarks: updated.remarks } : null);
      }
      setSuccessMsg(`Status updated to "${status}".`);
      setTimeout(() => setSuccessMsg(''), 3000);
      fetchApplications(appCurrentPage);
    } catch (err) {
      console.error('Failed to update application status:', err);
    }
  };

  const handleDeleteApp = async (appId: string, applicantName: string) => {
    if (!await confirm({
      title: 'Delete Application',
      subtitle: 'අයදුම්පත ස්ථිරවම ඉවත් කිරීම',
      message: `Are you sure you want to delete the application from "${applicantName}"?`,
      confirmText: 'Delete Application'
    })) return;
    try {
      await courseService.deleteApplication(appId);
      setSuccessMsg('Application deleted successfully.');
      setTimeout(() => setSuccessMsg(''), 3000);
      if (isAppDetailModalOpen && selectedApp?.id === appId) {
        setIsAppDetailModalOpen(false);
      }
      fetchApplications(appCurrentPage);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchEducationTypes = async () => {
    try {
      const types = await courseService.getEducationTypes();
      setEducationTypes(types);
    } catch (err) {
      console.error('Failed to fetch education types:', err);
    }
  };

  const fetchCategoriesAndInstructors = async () => {
    try {
      const lookups = await courseService.getLookups();
      setCategories(lookups.categories);
      setInstructors(lookups.instructors);
      setRelatedJobs(lookups.relatedJobs);
      setDbLevels(lookups.levels);
      setEducationTypes(lookups.educationTypes);
    } catch (err) {
      console.error(err);
    }
  };

  const availableLevels = dbLevels.length > 0 ? dbLevels.map(l => l.name) : QUALIFICATION_LEVELS;

  useEffect(() => {
    fetchCourses(currentPage);
  }, [currentPage, search, filterCategory, filterEducationType, filterStatus, filterLevel, filterInstitutionType]);

  useEffect(() => {
    fetchApplications(appCurrentPage);
  }, [appCurrentPage, appSearch, appFilterStatus, appFilterCourse]);

  useEffect(() => {
    fetchCategoriesAndInstructors();
  }, []);

  const handleCreateRelatedJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newJobName.trim()) return;
    setIsSubmittingJob(true);
    try {
      const created = await courseService.createRelatedJob(newJobName.trim());
      setRelatedJobs(prev => [...prev, created]);
      setForm(prev => ({ ...prev, relatedJobIds: [...(prev.relatedJobIds || []), created.id] }));
      setNewJobName('');
      setSuccessMsg('Job created successfully!');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      console.error(err);
      alert(err instanceof Error ? err.message : 'Failed to create job.');
    } finally {
      setIsSubmittingJob(false);
    }
  };

  const handleUpdateRelatedJob = async (id: string) => {
    if (!editingJobName.trim()) return;
    try {
      const updated = await courseService.updateRelatedJob(id, editingJobName.trim());
      setRelatedJobs(prev => prev.map(j => j.id === id ? { ...j, name: updated.name } : j));
      setEditingJobId(null);
      setEditingJobName('');
      setSuccessMsg('Job updated successfully!');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      console.error(err);
      alert(err instanceof Error ? err.message : 'Failed to update job.');
    }
  };

  const handleDeleteRelatedJob = async (id: string, name: string, coursesCount = 0) => {
    const confirmMsg = coursesCount > 0
      ? `"${name}" රැකියාව දැනට පාඨමාලා ${coursesCount} කට සම්බන්ධ කර ඇත. මෙය පද්ධතියෙන්ම ස්ථිරවම මකා දැමීමට අවශ්‍ය බව තහවුරු කරන්නද? (Warning: This job is linked to ${coursesCount} courses. Are you sure you want to permanently delete it from the system?)`
      : `Are you sure you want to permanently delete job "${name}" from the system?`;
    if (!await confirm({
      title: 'Delete Related Job',
      subtitle: 'සම්බන්ධිත රැකියාව ස්ථිරවම ඉවත් කිරීම',
      message: confirmMsg,
      confirmText: 'Delete Job'
    })) return;
    try {
      await courseService.deleteRelatedJob(id);
      setRelatedJobs(prev => prev.filter(j => j.id !== id));
      setForm(prev => ({ ...prev, relatedJobIds: (prev.relatedJobIds || []).filter(jId => jId !== id) }));
      setSuccessMsg('Job deleted successfully.');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      console.error(err);
      alert(err instanceof Error ? err.message : 'Failed to delete job.');
    }
  };

  const handleToggleJobSelection = (jobId: string) => {
    setForm(prev => {
      const current = prev.relatedJobIds || [];
      if (current.includes(jobId)) {
        return { ...prev, relatedJobIds: current.filter(id => id !== jobId) };
      } else {
        return { ...prev, relatedJobIds: [...current, jobId] };
      }
    });
  };

  const buildFormFromCourse = (course: Course) => ({
    courseCode: course.courseCode || '',
    titleEn: course.titleEn || course.title || '',
    titleSi: course.titleSi || '',
    slug: course.slug || '',
    categoryId: course.categoryId || '',
    educationTypeId: course.educationTypeId || '',
    instructorId: course.instructorId || '',
    courseLevel: course.courseLevel || 'NVQ 4 (ශිල්පීය සහතිකය)',
    deliveryMode: course.deliveryMode || 'Physical_Farm',
    mediums: Array.isArray(course.mediums) ? course.mediums : ['සිංහල'],
    descriptionEn: course.descriptionEn || course.description || '',
    descriptionSi: course.descriptionSi || '',
    durationValue: course.durationValue || 3,
    durationUnit: course.durationUnit || 'Months',
    startDate: course.startDate ? course.startDate.split('T')[0] : '',
    deadlineDate: course.deadlineDate ? course.deadlineDate.split('T')[0] : '',
    applicationCallingMonth: course.applicationCallingMonth || '',
    enrollmentMonth: course.enrollmentMonth || '',
    startMonth: course.startMonth || '',
    classSchedule: course.classSchedule || '',
    venueLocation: course.venueLocation || '',
    venueLocations: (course.venueLocations && Array.isArray(course.venueLocations) && course.venueLocations.length > 0)
      ? course.venueLocations
      : (course.venueLocation ? [course.venueLocation] : ['']),
    entryRequirements: course.entryRequirements || '',
    certificateType: course.certificateType || 'රජයේ පිළිගත් නිපුණතා සහතිකය',
    accreditedBy: course.accreditedBy || 'TVEC / කෘෂිකර්ම දෙපාර්තමේන්තුව',
    courseFee: course.courseFee || 0,
    applyUrl: course.applyUrl || '',
    applicationFileUrl: course.applicationFileUrl || '',
    bannerImageUrl: course.bannerImageUrl || '',
    status: course.status || 'Draft',
    institutionType: course.institutionType || 'Government',
    institutionTypeSi: course.institutionTypeSi || (course.institutionType === 'Private' ? 'පුද්ගලික' : course.institutionType === 'Semi-Government' ? 'අර්ධ රාජ්‍ය' : 'රාජ්‍ය'),
    institutionTypeEn: course.institutionTypeEn || course.institutionType || 'Government',
    applicationCalled: Boolean(course.applicationCalled),
    relatedJobIds: course.relatedJobs?.map(j => j.id) || [],
    internalNotes: course.internalNotes || '',
  });

  const buildModulesFromCourse = (course: Course): CourseModule[] => {
    if (course.modules && course.modules.length > 0) {
      return course.modules.map(m => ({
        id: m.id,
        moduleOrder: m.moduleOrder,
        moduleTitle: m.moduleTitle,
        moduleDescription: m.moduleDescription || ''
      }));
    }
    return [{ moduleOrder: 1, moduleTitle: '', moduleDescription: '' }];
  };

  // Continuously persist entered form data to localStorage until submitted or explicitly cleared
  useEffect(() => {
    if (!isModalOpen || !isDraftHydratedRef.current) return;
    const key = getCourseDraftKey(editingId);
    try {
      const payload: CourseDraftPayload = {
        form,
        modules,
        activeTab,
        updatedAt: new Date().toISOString(),
      };
      localStorage.setItem(key, JSON.stringify(payload));
      setHasSavedDraft(true);
      if (!editingId) {
        setHasCreateDraft(true);
      }
    } catch {
      // ignore storage quota errors
    }
  }, [isModalOpen, editingId, form, modules, activeTab]);

  const clearCurrentDraft = () => {
    const key = getCourseDraftKey(editingId);
    try {
      localStorage.removeItem(key);
    } catch {
      // ignore storage errors
    }
    setHasSavedDraft(false);
    if (!editingId) {
      setHasCreateDraft(false);
    }
  };

  const handleResetDraft = () => {
    isDraftHydratedRef.current = false;
    clearCurrentDraft();
    if (editingId && editingCourseSnapshot) {
      setForm(buildFormFromCourse(editingCourseSnapshot));
      setModules(buildModulesFromCourse(editingCourseSnapshot));
      setImageFile(null);
      setImagePreview(editingCourseSnapshot.bannerImageUrl || null);
      setApplicationFile(null);
    } else {
      setForm({
        ...defaultFormData,
        categoryId: categories.length > 0 ? categories[0].id : '',
        educationTypeId: '',
        instructorId: instructors.length > 0 ? instructors[0].id : '',
        applicationCalled: false,
        relatedJobIds: [],
      });
      setModules([{ moduleOrder: 1, moduleTitle: '', moduleDescription: '' }]);
      setImageFile(null);
      setImagePreview(null);
      setApplicationFile(null);
    }
    setActiveTab('basic');
    setErrorMsg('');
    setTimeout(() => {
      isDraftHydratedRef.current = true;
    }, 0);
  };

  const openCreateModal = () => {
    isDraftHydratedRef.current = false;
    const savedDraft = readCourseDraft(COURSE_DRAFT_CREATE_KEY);
    if (savedDraft) {
      setForm({
        ...savedDraft.form,
        categoryId: savedDraft.form.categoryId || (categories.length > 0 ? categories[0].id : ''),
      });
      setModules(savedDraft.modules);
      setActiveTab(savedDraft.activeTab);
      setHasSavedDraft(true);
      setHasCreateDraft(true);
      if (editingId !== null) {
        setImageFile(null);
        setImagePreview(savedDraft.form.bannerImageUrl || null);
        setApplicationFile(null);
      } else if (!imageFile) {
        setImagePreview(savedDraft.form.bannerImageUrl || null);
      }
    } else {
      setForm({
        ...defaultFormData,
        categoryId: categories.length > 0 ? categories[0].id : '',
        educationTypeId: '',
        instructorId: instructors.length > 0 ? instructors[0].id : '',
        applicationCalled: false,
        relatedJobIds: [],
      });
      setModules([
        { moduleOrder: 1, moduleTitle: '', moduleDescription: '' }
      ]);
      setImageFile(null);
      setImagePreview(null);
      setApplicationFile(null);
      setActiveTab('basic');
      setHasSavedDraft(false);
    }
    setEditingId(null);
    setEditingCourseSnapshot(null);
    setErrorMsg('');
    setIsModalOpen(true);
    setTimeout(() => {
      isDraftHydratedRef.current = true;
    }, 0);
  };

  const openEditModal = (course: Course) => {
    isDraftHydratedRef.current = false;
    const savedDraft = readCourseDraft(getCourseDraftKey(course.id));
    if (savedDraft) {
      setForm(savedDraft.form);
      setModules(savedDraft.modules);
      setActiveTab(savedDraft.activeTab);
      setHasSavedDraft(true);
      if (editingId !== course.id) {
        setImageFile(null);
        setImagePreview(savedDraft.form.bannerImageUrl || course.bannerImageUrl || null);
        setApplicationFile(null);
      }
    } else {
      setForm(buildFormFromCourse(course));
      setModules(buildModulesFromCourse(course));
      setImageFile(null);
      setImagePreview(course.bannerImageUrl || null);
      setApplicationFile(null);
      setActiveTab('basic');
      setHasSavedDraft(false);
    }
    setEditingId(course.id);
    setEditingCourseSnapshot(course);
    setErrorMsg('');
    setIsModalOpen(true);
    setTimeout(() => {
      isDraftHydratedRef.current = true;
    }, 0);
  };

  const handleEnglishTitleChange = (val: string) => {
    let slug = val
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/^-+|-+$/g, '');

    if (!slug && form.courseCode) {
      slug = form.courseCode
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/^-+|-+$/g, '');
    }

    setForm(prev => ({ ...prev, titleEn: val, slug: editingId ? prev.slug : slug }));
  };

  const handleMediumToggle = (medium: string) => {
    setForm(prev => {
      const current = [...prev.mediums];
      if (current.includes(medium)) {
        if (current.length === 1) return prev;
        return { ...prev, mediums: current.filter(m => m !== medium) };
      } else {
        return { ...prev, mediums: [...current, medium] };
      }
    });
  };

  const addModule = () => {
    setModules(prev => [
      ...prev,
      { moduleOrder: prev.length + 1, moduleTitle: '', moduleDescription: '' }
    ]);
  };

  const updateModule = (index: number, field: keyof CourseModule, value: any) => {
    setModules(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const removeModule = (index: number) => {
    setModules(prev => {
      const filtered = prev.filter((_, i) => i !== index);
      return filtered.map((m, idx) => ({ ...m, moduleOrder: idx + 1 }));
    });
  };

  const moveModule = (index: number, direction: 'up' | 'down') => {
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === modules.length - 1)) return;
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const updated = [...modules];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    setModules(updated.map((m, idx) => ({ ...m, moduleOrder: idx + 1 })));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.courseCode.trim() || !form.titleEn.trim() || !form.categoryId) {
      setActiveTab('basic');
      setErrorMsg('Course Code, English Title, and Category are required.');
      return;
    }
    setIsSubmitting(true);
    setErrorMsg('');

    try {
      let cleanSlug = (form.slug || '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

      if (!cleanSlug) {
        cleanSlug = (form.titleEn || '')
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '');
      }

      if (!cleanSlug && form.courseCode) {
        cleanSlug = form.courseCode
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '');
      }

      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'slug') {
          fd.append('slug', cleanSlug);
        } else if (k === 'mediums' || k === 'venueLocations' || k === 'relatedJobIds') {
          fd.append(k, JSON.stringify(v));
        } else if (k === 'applicationCalled') {
          fd.append(k, String(v));
        } else if (v !== null && v !== undefined) {
          fd.append(k, String(v));
        }
      });

      const validModules = modules.filter(m => m.moduleTitle.trim() !== '');
      fd.append('modules', JSON.stringify(validModules));

      if (imageFile) {
        fd.append('image', imageFile);
      }
      if (applicationFile) {
        fd.append('applicationFile', applicationFile);
      }

      await courseService.saveCourse(fd, editingId);

      isDraftHydratedRef.current = false;
      clearCurrentDraft();
      setImageFile(null);
      setImagePreview(null);
      setApplicationFile(null);
      setEditingCourseSnapshot(null);

      setSuccessMsg(editingId ? 'Course updated successfully!' : 'Course created successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
      setIsModalOpen(false);
      fetchCourses(currentPage);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'An error occurred while saving.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!await confirm({
      title: 'Delete Course',
      subtitle: 'පාඨමාලාව ස්ථිරවම ඉවත් කිරීම',
      message: `Are you sure you want to delete "${title}"? This action cannot be undone.`,
      confirmText: 'Delete Course'
    })) return;
    try {
      await courseService.deleteCourse(id);
      setSuccessMsg('Course deleted successfully.');
      setTimeout(() => setSuccessMsg(''), 4000);
      fetchCourses(currentPage);
    } catch (err) {
      console.error(err);
      alert(err instanceof Error ? err.message : 'Failed to delete course.');
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const newCat = await courseService.createCategory(newCatForm);
      setCategories(prev => [...prev, newCat]);
      setForm(prev => ({ ...prev, categoryId: newCat.id }));
      setIsCategoryModalOpen(false);
      setNewCatForm({ categoryNameSi: '', categoryNameEn: '', slug: '', iconClass: 'fa-leaf' });
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error creating category.');
    }
  };

  const handleCreateInstructor = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const newIns = await courseService.createInstructor(newInsForm);
      setInstructors(prev => [...prev, newIns]);
      setForm(prev => ({ ...prev, instructorId: newIns.id }));
      setIsInstructorModalOpen(false);
      setNewInsForm({ fullName: '', designation: '', phone: '', whatsappNumber: '', email: '', bio: '' });
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error creating instructor.');
    }
  };

  const openCreateTypeModal = () => {
    setEditingType(null);
    setTypeForm({
      nameSi: '',
      nameEn: '',
      slug: '',
      description: '',
      image: '',
      iconClass: 'GraduationCap',
      order: educationTypes.length + 1,
      isActive: true,
    });
    setIsTypeSlugCustomized(false);
    setTypeImageFile(null);
    setTypeImagePreview(null);
    setErrorMsg('');
    setIsTypeModalOpen(true);
  };

  const openEditTypeModal = (type: EducationType) => {
    setEditingType(type);
    setTypeForm({
      nameSi: type.nameSi || '',
      nameEn: type.nameEn || '',
      slug: type.slug || '',
      description: type.description || '',
      image: type.image || '',
      iconClass: type.iconClass || 'GraduationCap',
      order: type.order || 1,
      isActive: type.isActive !== false,
    });
    setIsTypeSlugCustomized(true);
    setTypeImageFile(null);
    setTypeImagePreview(type.image || null);
    setErrorMsg('');
    setIsTypeModalOpen(true);
  };

  const handleSaveType = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!typeForm.nameSi.trim() || !typeForm.nameEn.trim()) {
      setErrorMsg('Sinhala and English names are required.');
      return;
    }
    setIsSubmittingType(true);
    setErrorMsg('');

    try {
      const fd = new FormData();
      fd.append('nameSi', typeForm.nameSi.trim());
      fd.append('nameEn', typeForm.nameEn.trim());
      fd.append('slug', typeForm.slug.trim());
      fd.append('description', typeForm.description.trim());
      fd.append('iconClass', typeForm.iconClass);
      fd.append('order', String(typeForm.order));
      fd.append('isActive', String(typeForm.isActive));
      if (typeForm.image) {
        fd.append('image', typeForm.image);
      }
      if (typeImageFile) {
        fd.append('image', typeImageFile);
      }

      await courseService.saveEducationType(fd, editingType?.id);

      setSuccessMsg(editingType ? 'Education type updated successfully!' : 'Education type created successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
      setIsTypeModalOpen(false);
      await fetchEducationTypes();
      await fetchCourses(currentPage);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Error saving education type.');
    } finally {
      setIsSubmittingType(false);
    }
  };

  const handleToggleTypeActive = async (type: EducationType) => {
    try {
      const nextVal = !type.isActive;
      await courseService.toggleEducationTypeActive(type.id, nextVal);
      setEducationTypes(prev => prev.map(t => t.id === type.id ? { ...t, isActive: nextVal } : t));
    } catch (err) {
      console.error('Failed to toggle active status:', err);
    }
  };

  const handleDeleteType = async (type: EducationType) => {
    const count = type._count?.courses || type.coursesCount || 0;
    if (!await confirm({
      title: 'Delete Education Type',
      subtitle: 'අධ්‍යාපනික වර්ගය ස්ථිරවම ඉවත් කිරීම',
      message: `Are you sure you want to delete "${type.nameSi} (${type.nameEn})"?${count > 0 ? `\nWarning: ${count} course(s) are linked to this type. Their education type will be reset to None.` : ''}`,
      confirmText: 'Delete Type'
    })) {
      return;
    }
    try {
      await courseService.deleteEducationType(type.id);
      setSuccessMsg('Education type deleted successfully.');
      setTimeout(() => setSuccessMsg(''), 4000);
      await fetchEducationTypes();
      await fetchCourses(currentPage);
    } catch (err) {
      console.error('Delete error:', err);
      alert(err instanceof Error ? err.message : 'Failed to delete education type.');
    }
  };

  return (
    <div className="space-y-6">
      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Course Management</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage course curriculum, qualification standards, syllabus modules, and admissions
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setIsJobModalOpen(true)}
            className="flex items-center gap-1.5 bg-white hover:bg-gray-50 text-gray-700 px-3.5 py-2 rounded-lg font-medium text-xs border border-gray-200 shadow-sm transition-colors cursor-pointer"
          >
            <Briefcase size={15} /> Related Jobs ({relatedJobs.length})
          </button>
          <button
            onClick={() => setIsCategoryModalOpen(true)}
            className="flex items-center gap-1.5 bg-white hover:bg-gray-50 text-gray-700 px-3.5 py-2 rounded-lg font-medium text-xs border border-gray-200 shadow-sm transition-colors cursor-pointer"
          >
            <Layers size={15} /> New Category
          </button>
          <button
            onClick={() => setIsInstructorModalOpen(true)}
            className="flex items-center gap-1.5 bg-white hover:bg-gray-50 text-gray-700 px-3.5 py-2 rounded-lg font-medium text-xs border border-gray-200 shadow-sm transition-colors cursor-pointer"
          >
            <UserCheck size={15} /> New Instructor
          </button>
          <button
            onClick={openCreateTypeModal}
            className="flex items-center gap-1.5 bg-white hover:bg-emerald-50 text-emerald-800 hover:text-emerald-900 border border-emerald-300 hover:border-emerald-400 px-3.5 py-2 rounded-lg font-medium text-xs shadow-sm transition-colors cursor-pointer"
          >
            <GraduationCap size={15} className="text-emerald-600" /> New Education Type
          </button>
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-lg font-medium text-sm shadow-sm transition-colors cursor-pointer"
          >
            <Plus size={18} />
            <span>{hasCreateDraft ? 'Resume Course Draft' : 'Add Course'}</span>
            {hasCreateDraft && (
              <span className="bg-amber-400 text-amber-950 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                Draft
              </span>
            )}
          </button>
        </div>
      </div>

      {/* ── View Switcher: Courses vs Applications vs Education Types ── */}
      <div className="flex border-b border-gray-200 gap-2 overflow-x-auto">
        <button
          onClick={() => setViewMode('courses')}
          className={`flex items-center gap-2 pb-3.5 px-4 text-sm font-bold border-b-2 transition-all cursor-pointer shrink-0 ${viewMode === 'courses'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300'
            }`}
        >
          <BookOpen size={17} />
          <span>Courses</span>
          <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${viewMode === 'courses' ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-600'}`}>
            {kpis.total}
          </span>
        </button>

        <button
          onClick={() => {
            setViewMode('applications');
            fetchApplications(1);
          }}
          className={`flex items-center gap-2 pb-3.5 px-4 text-sm font-bold border-b-2 transition-all cursor-pointer relative shrink-0 ${viewMode === 'applications'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300'
            }`}
        >
          <UserCheck size={17} />
          <span>Applications</span>
          <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${viewMode === 'applications' ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-600'}`}>
            {appKpis.total}
          </span>
          {appKpis.pending > 0 && (
            <span className="bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse">
              {appKpis.pending} New
            </span>
          )}
        </button>

        <button
          onClick={() => setViewMode('types')}
          className={`flex items-center gap-2 pb-3.5 px-4 text-sm font-bold border-b-2 transition-all cursor-pointer shrink-0 ${viewMode === 'types'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300'
            }`}
        >
          <Layers size={17} />
          <span>Education Types (අධ්‍යාපන අංශ)</span>
          <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${viewMode === 'types' ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-600'}`}>
            {educationTypes.length}
          </span>
        </button>
      </div>

      {/* ── Success Alert ── */}
      {successMsg && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex items-center gap-2.5 text-xs font-medium">
          <CheckCircle size={18} className="text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* ==================================================================== */}
      {/* ── VIEW 1: COURSES MANAGEMENT ── */}
      {/* ==================================================================== */}
      {viewMode === 'courses' && (
        <div className="space-y-6">
          {/* ── KPI Widgets (Courses) ── */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-gray-100 text-gray-700 flex items-center justify-center shrink-0">
                <BookOpen size={20} />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Total Courses</p>
                <p className="text-xl font-bold text-gray-900">{kpis.total}</p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                <CheckCircle size={20} />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Published</p>
                <p className="text-xl font-bold text-emerald-700">{kpis.published}</p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                <FileText size={20} />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Drafts</p>
                <p className="text-xl font-bold text-amber-700">{kpis.draft}</p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                <Award size={20} />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Free Courses</p>
                <p className="text-xl font-bold text-blue-700">{kpis.free}</p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-3.5 col-span-2 lg:col-span-1">
              <div className="w-10 h-10 rounded-lg bg-gray-100 text-gray-700 flex items-center justify-center shrink-0">
                <Users size={20} />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Instructors</p>
                <p className="text-xl font-bold text-gray-900">{instructors.length}</p>
              </div>
            </div>
          </div>

          {/* ── Course Filters Bar ── */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
              <div className="relative">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search title, code..."
                  value={search}
                  onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
                  className="w-full pl-9 pr-3.5 py-2 bg-white border border-gray-200 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-emerald-600 focus:border-emerald-600"
                />
              </div>

              <div>
                <select
                  value={filterEducationType}
                  onChange={e => { setFilterEducationType(e.target.value); setCurrentPage(1); }}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-emerald-600 font-medium text-emerald-800"
                >
                  <option value="all">All Education Types (සියලු අංශ)</option>
                  {educationTypes.map(t => (
                    <option key={t.id} value={t.id}>{t.nameSi} ({t.nameEn})</option>
                  ))}
                </select>
              </div>

              <div>
                <select
                  value={filterCategory}
                  onChange={e => { setFilterCategory(e.target.value); setCurrentPage(1); }}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-emerald-600"
                >
                  <option value="all">All Categories</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.categoryNameEn}</option>
                  ))}
                </select>
              </div>

              <div>
                <select
                  value={filterLevel}
                  onChange={e => { setFilterLevel(e.target.value); setCurrentPage(1); }}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-emerald-600"
                >
                  <option value="all">All Qualification Levels</option>
                  {availableLevels.map(lvl => (
                    <option key={lvl} value={lvl}>{lvl}</option>
                  ))}
                </select>
              </div>

              <div>
                <select
                  value={filterInstitutionType}
                  onChange={e => { setFilterInstitutionType(e.target.value); setCurrentPage(1); }}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-emerald-600"
                >
                  <option value="all">All Institutions (ආයතන)</option>
                  <option value="Government">Government (රාජ්‍ය)</option>
                  <option value="Private">Private (පුද්ගලික)</option>
                  <option value="Semi-Government">Semi-Government (අර්ධ රාජ්‍ය)</option>
                </select>
              </div>

              <div>
                <select
                  value={filterStatus}
                  onChange={e => { setFilterStatus(e.target.value); setCurrentPage(1); }}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-emerald-600"
                >
                  <option value="all">All Statuses</option>
                  <option value="Published">Published</option>
                  <option value="Draft">Draft</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>
            </div>
          </div>

          {/* ── Courses Table ── */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            {isLoading ? (
              <div className="flex justify-center items-center py-20">
                <AgroLoader message="Loading courses..." />
              </div>
            ) : courses.length === 0 ? (
              <div className="text-center py-16 px-4">
                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3 text-gray-400">
                  <GraduationCap size={24} />
                </div>
                <h3 className="text-sm font-semibold text-gray-800">No courses found</h3>
                <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                  Try adjusting your search or filters, or add a new course.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[800px] text-left text-xs text-gray-700">
                  <thead className="bg-gray-50/90 border-b border-gray-200 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap">
                    <tr>
                      <th className="px-3 py-2">Course</th>
                      <th className="px-3 py-2">Code</th>
                      <th className="px-3 py-2">Category</th>
                      <th className="px-3 py-2">Institution</th>
                      <th className="px-3 py-2">Duration</th>
                      <th className="px-3 py-2">Fee</th>
                      <th className="px-3 py-2 text-center">Status</th>
                      <th className="px-3 py-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {courses.map(course => (
                      <tr key={course.id} className="hover:bg-gray-50/70 transition-colors">
                        <td className="px-3 py-1.5 whitespace-nowrap">
                          <div className="flex items-center gap-2 max-w-xs">
                            {course.bannerImageUrl ? (
                              <img src={course.bannerImageUrl} alt="" className="w-6 h-6 rounded object-cover shrink-0 border border-gray-200" />
                            ) : (
                              <div className="w-6 h-6 rounded bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
                                <BookOpen size={12} />
                              </div>
                            )}
                            <span className="font-semibold text-gray-900 truncate" title={course.title}>
                              {course.title}
                            </span>
                          </div>
                        </td>

                        <td className="px-3 py-1.5 whitespace-nowrap font-mono text-[11px] text-gray-500">
                          {course.courseCode || '-'}
                        </td>

                        <td className="px-3 py-1.5 whitespace-nowrap text-gray-700">
                          <span className="truncate max-w-[140px] inline-block" title={course.category?.categoryNameEn || '-'}>
                            {course.category?.categoryNameEn || '-'}
                          </span>
                        </td>

                        <td className="px-3 py-1.5 whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                            course.institutionType === 'Private' || course.institutionTypeEn === 'Private'
                              ? 'bg-purple-50 text-purple-700 border-purple-200'
                              : course.institutionType === 'Semi-Government' || course.institutionTypeEn === 'Semi-Government'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : 'bg-blue-50 text-blue-700 border-blue-200'
                          }`}>
                            <span>
                              {course.institutionType === 'Private' || course.institutionTypeEn === 'Private'
                                ? `🏢 ${course.institutionTypeSi || 'පුද්ගලික'}`
                                : course.institutionType === 'Semi-Government' || course.institutionTypeEn === 'Semi-Government'
                                ? `🏛️ ${course.institutionTypeSi || 'අර්ධ රාජ්‍ය'}`
                                : `🏛️ ${course.institutionTypeSi || 'රාජ්‍ය'}`}
                            </span>
                          </span>
                        </td>

                        <td className="px-3 py-1.5 whitespace-nowrap text-gray-700">
                          {course.durationValue} {course.durationUnit}
                        </td>

                        <td className="px-3 py-1.5 whitespace-nowrap font-bold text-emerald-700">
                          {course.courseFee === 0 ? 'Free' : `Rs. ${course.courseFee.toLocaleString()}`}
                        </td>

                        <td className="px-3 py-1.5 text-center whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleToggleCourseStatus(course.id, course.status)}
                            title={course.status === 'Published' ? "Click to set as Draft" : "Click to Publish"}
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border transition-all cursor-pointer ${course.status === 'Published'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                                : 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
                              }`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${course.status === 'Published' ? 'bg-emerald-600' : 'bg-amber-600'}`} />
                            <span>{course.status}</span>
                          </button>
                        </td>

                        <td className="px-3 py-1.5 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => setPreviewCourse(course)}
                              className="p-1 text-gray-500 hover:text-emerald-600 hover:bg-emerald-50 rounded transition-colors cursor-pointer"
                              title="Preview Course"
                            >
                              <Eye size={15} />
                            </button>
                            <button
                              onClick={() => openEditModal(course)}
                              className="p-1 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors cursor-pointer"
                              title="Edit Course"
                            >
                              <Edit size={15} />
                            </button>
                            <button
                              onClick={() => handleDelete(course.id, course.title)}
                              className="p-1 text-gray-500 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                              title="Delete Course"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {courses.length > 0 && (
              <div className="border-t border-gray-100 bg-gray-50/50">
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalItems={kpis.total}
                  pageSize={12}
                  onPageChange={setCurrentPage}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* ── VIEW 2: COURSE APPLICATIONS MANAGEMENT ── */}
      {/* ==================================================================== */}
      {viewMode === 'applications' && (
        <div className="space-y-6">
          {/* ── KPI Widgets (Applications) ── */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-gray-100 text-gray-700 flex items-center justify-center shrink-0">
                <Users size={20} />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Total Applications</p>
                <p className="text-xl font-bold text-gray-900">{appKpis.total}</p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-amber-200 bg-amber-50/30 shadow-sm flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                <Clock size={20} />
              </div>
              <div>
                <p className="text-[11px] font-bold text-amber-800 uppercase tracking-wider">Pending Review</p>
                <p className="text-xl font-bold text-amber-900">{appKpis.pending}</p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-emerald-200 bg-emerald-50/30 shadow-sm flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                <CheckCircle2 size={20} />
              </div>
              <div>
                <p className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">Approved / Enrolled</p>
                <p className="text-xl font-bold text-emerald-900">{appKpis.approved}</p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-blue-200 bg-blue-50/30 shadow-sm flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center shrink-0">
                <Phone size={20} />
              </div>
              <div>
                <p className="text-[11px] font-bold text-blue-800 uppercase tracking-wider">Contacted</p>
                <p className="text-xl font-bold text-blue-900">{appKpis.contacted}</p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-3.5 col-span-2 sm:col-span-1">
              <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-700 flex items-center justify-center shrink-0">
                <XCircle size={20} />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Rejected</p>
                <p className="text-xl font-bold text-rose-700">{appKpis.rejected}</p>
              </div>
            </div>
          </div>

          {/* ── Applications Filters Bar ── */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-3.5">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div className="relative md:col-span-2">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search applicant name, phone, email, NIC, course code..."
                  value={appSearch}
                  onChange={e => { setAppSearch(e.target.value); setAppCurrentPage(1); }}
                  className="w-full pl-9 pr-3.5 py-2 bg-white border border-gray-200 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-emerald-600 focus:border-emerald-600"
                />
              </div>

              <div>
                <select
                  value={appFilterStatus}
                  onChange={e => { setAppFilterStatus(e.target.value); setAppCurrentPage(1); }}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-emerald-600"
                >
                  <option value="all">All Application Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div>
                <select
                  value={appFilterCourse}
                  onChange={e => { setAppFilterCourse(e.target.value); setAppCurrentPage(1); }}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-emerald-600"
                >
                  <option value="all">All Courses</option>
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>{c.courseCode} - {c.title}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* ── Applications Data Table ── */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            {appLoading ? (
              <div className="flex justify-center items-center py-20">
                <AgroLoader message="Loading applications..." />
              </div>
            ) : applications.length === 0 ? (
              <div className="text-center py-16 px-4">
                <div className="w-12 h-12 bg-gray-100 text-gray-400 rounded-xl flex items-center justify-center mx-auto mb-2">
                  <UserCheck size={24} />
                </div>
                <h3 className="text-base font-bold text-gray-800">No Applications Received Yet</h3>
                <p className="text-xs text-gray-500 mt-1">When students apply for courses through the website, their applications will appear here.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[800px] text-left text-xs text-gray-700">
                  <thead className="bg-gray-50/90 border-b border-gray-200 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap">
                    <tr>
                      <th className="px-3 py-2">Applicant</th>
                      <th className="px-3 py-2">Phone</th>
                      <th className="px-3 py-2">Applied Course</th>
                      <th className="px-3 py-2">District</th>
                      <th className="px-3 py-2">Applied Date</th>
                      <th className="px-3 py-2 text-center">Status</th>
                      <th className="px-3 py-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {applications.map(app => (
                      <tr key={app.id} className="hover:bg-gray-50/70 transition-colors">
                        {/* Applicant Name */}
                        <td className="px-3 py-1.5 whitespace-nowrap font-medium text-gray-900">
                          {app.applicantName}
                        </td>

                        {/* Contact details */}
                        <td className="px-3 py-1.5 whitespace-nowrap font-mono text-gray-700">
                          <a href={`tel:${app.applicantPhone}`} className="hover:underline">
                            {app.applicantPhone}
                          </a>
                        </td>

                        {/* Course */}
                        <td className="px-3 py-1.5 whitespace-nowrap text-gray-700">
                          <span className="truncate max-w-[200px] inline-block" title={app.course?.title || '-'}>
                            {app.course?.title || '-'}
                          </span>
                        </td>

                        {/* District */}
                        <td className="px-3 py-1.5 whitespace-nowrap text-gray-600">
                          {app.applicantDistrict || '-'}
                        </td>

                        {/* Applied Date */}
                        <td className="px-3 py-1.5 whitespace-nowrap text-gray-600">
                          {new Date(app.appliedAt).toLocaleDateString()}
                        </td>

                        {/* Status dropdown */}
                        <td className="px-3 py-1.5 text-center whitespace-nowrap">
                          <select
                            value={app.status}
                            onChange={e => handleUpdateAppStatus(app.id, e.target.value)}
                            className={`px-2 py-0.5 rounded text-[10px] font-semibold border transition-all cursor-pointer outline-none ${app.status === 'Approved'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-300 focus:ring-1 focus:ring-emerald-500'
                                : app.status === 'Pending'
                                  ? 'bg-amber-50 text-amber-800 border-amber-300 focus:ring-1 focus:ring-amber-500'
                                  : app.status === 'Contacted'
                                    ? 'bg-blue-50 text-blue-800 border-blue-300 focus:ring-1 focus:ring-blue-500'
                                    : 'bg-rose-50 text-rose-800 border-rose-300 focus:ring-1 focus:ring-rose-500'
                              }`}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Contacted">Contacted</option>
                            <option value="Approved">Approved</option>
                            <option value="Rejected">Rejected</option>
                          </select>
                        </td>

                        {/* Actions */}
                        <td className="px-3 py-1.5 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => { setSelectedApp(app); setIsAppDetailModalOpen(true); }}
                              className="p-1 text-gray-500 hover:text-emerald-600 hover:bg-emerald-50 rounded transition-colors cursor-pointer"
                              title="View Application Details"
                            >
                              <Eye size={15} />
                            </button>
                            <button
                              onClick={() => handleDeleteApp(app.id, app.applicantName)}
                              className="p-1 text-gray-500 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                              title="Delete Application"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {applications.length > 0 && (
              <div className="border-t border-gray-100 bg-gray-50/50">
                <Pagination
                  currentPage={appCurrentPage}
                  totalPages={appTotalPages}
                  totalItems={appKpis.total}
                  pageSize={12}
                  onPageChange={setAppCurrentPage}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* ── VIEW 3: EDUCATION TYPES MANAGEMENT ── */}
      {/* ==================================================================== */}
      {viewMode === 'types' && (
        <div className="space-y-6">
          {/* Top Bar: Title, Subtitle, Search, Add Type Button */}
          <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="p-2.5 bg-emerald-100 text-emerald-700 rounded-xl">
                  <GraduationCap size={22} />
                </span>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">
                    කෘෂි අධ්‍යාපන අංශ කළමනාකරණය (Education Types & Programs)
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    පාඨමාලා සහ අධ්‍යාපනික සම්පත් වර්ගීකරණය වන ප්‍රධාන අංශ 6 (Academic Courses, Short Courses, Research Papers ආදිය)
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search education types..."
                  value={typesSearch}
                  onChange={e => setTypesSearch(e.target.value)}
                  className="pl-9 pr-3.5 py-2 bg-white border border-gray-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-emerald-600 focus:border-emerald-600 w-52 sm:w-64"
                />
              </div>
              <button
                type="button"
                onClick={openCreateTypeModal}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl font-medium text-xs sm:text-sm transition-colors cursor-pointer shadow-sm shrink-0"
              >
                <Plus size={16} />
                <span>Add Type</span>
              </button>
            </div>
          </div>

          {/* Cards Grid: 6 Education Types */}
          {educationTypes.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-gray-100 text-gray-400 flex items-center justify-center mx-auto mb-3">
                <Layers size={24} />
              </div>
              <h4 className="font-bold text-gray-800 text-base">No Education Types Found</h4>
              <p className="text-xs text-gray-500 mt-1 mb-4">No education types are registered in the system.</p>
              <button
                onClick={openCreateTypeModal}
                className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-lg hover:bg-emerald-700"
              >
                <Plus size={14} /> Add First Type
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {educationTypes
                .filter(t => {
                  if (!typesSearch.trim()) return true;
                  const q = typesSearch.toLowerCase();
                  return (
                    t.nameSi.toLowerCase().includes(q) ||
                    t.nameEn.toLowerCase().includes(q) ||
                    t.slug.toLowerCase().includes(q)
                  );
                })
                .map(type => {
                  const linkedCount = type._count?.courses || type.coursesCount || 0;
                  return (
                    <div
                      key={type.id}
                      className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-all flex flex-col group"
                    >
                      {/* Image Banner with Badges */}
                      <div className="relative h-44 w-full bg-slate-900 overflow-hidden shrink-0">
                        {type.image ? (
                          <img
                            src={type.image}
                            alt={type.nameEn}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-linear-to-br from-emerald-800 to-teal-950 text-white/50">
                            {renderTypeIcon(type.iconClass, 48)}
                          </div>
                        )}
                        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/25 to-transparent" />

                        {/* Top Badges */}
                        <div className="absolute top-3 inset-x-3 flex items-center justify-between">
                          <span className="font-mono text-[10px] font-bold px-2.5 py-1 bg-black/60 backdrop-blur-md text-white rounded-lg border border-white/20">
                            Order #{type.order}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleToggleTypeActive(type)}
                            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold backdrop-blur-md border transition-all cursor-pointer ${type.isActive
                                ? 'bg-emerald-500/80 text-white border-emerald-400/50 hover:bg-emerald-600/90'
                                : 'bg-gray-700/80 text-gray-200 border-gray-600/50 hover:bg-gray-600/90'
                              }`}
                            title="Click to toggle status"
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${type.isActive ? 'bg-white animate-pulse' : 'bg-gray-400'}`} />
                            <span>{type.isActive ? 'Active' : 'Inactive'}</span>
                          </button>
                        </div>

                        {/* Icon & Title at bottom of banner */}
                        <div className="absolute bottom-3 inset-x-3.5 flex items-end gap-3">
                          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-lg shrink-0 border border-white/20">
                            {renderTypeIcon(type.iconClass, 20)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <h4 className="font-bold text-white text-base truncate leading-snug drop-shadow-sm">
                              {type.nameSi}
                            </h4>
                            <p className="text-xs text-emerald-200 font-medium truncate drop-shadow-sm">
                              {type.nameEn}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-4 flex-1 flex flex-col justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[11px] text-gray-500 bg-gray-100 px-2 py-0.5 rounded-md truncate max-w-[180px]">
                              slug: {type.slug}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setFilterEducationType(type.id);
                                setViewMode('courses');
                              }}
                              className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 hover:underline flex items-center gap-1 cursor-pointer shrink-0"
                              title="Filter courses by this type"
                            >
                              <BookOpen size={12} />
                              <span>{linkedCount} Courses</span>
                            </button>
                          </div>

                          <p className="text-xs text-gray-600 leading-relaxed line-clamp-3">
                            {type.description || <span className="italic text-gray-400">No description provided.</span>}
                          </p>
                        </div>

                        {/* Card Action Buttons */}
                        <div className="flex items-center gap-2 pt-3 mt-3 border-t border-gray-100">
                          <button
                            type="button"
                            onClick={() => {
                              setFilterEducationType(type.id);
                              setViewMode('courses');
                            }}
                            className="flex-1 py-1.5 px-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Eye size={13} />
                            <span>View Courses</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditTypeModal(type)}
                            className="p-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors cursor-pointer"
                            title="Edit"
                          >
                            <Edit size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteType(type)}
                            className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-colors cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* ── EXTRA LARGE, ULTRA-WIDE POPUP MODAL (w-[96vw] max-w-7xl h-[94vh]) ── */}
      {/* ==================================================================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 overflow-hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => !isSubmitting && setIsModalOpen(false)}
          />

          {/* Modal Container: Extra Wide max-w-7xl (almost full screen), Height 94vh */}
          <div className="bg-white rounded-2xl w-[96vw] max-w-7xl h-[94vh] relative z-10 shadow-2xl overflow-hidden flex flex-col border border-gray-200 animate-in fade-in zoom-in-95 duration-150">

            {/* Clean Modal Header */}
            <div className="flex items-center justify-between px-8 py-4 border-b border-gray-200 bg-white shrink-0 gap-4">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="text-xl font-bold text-gray-900">
                    {editingId ? 'Edit Course Details' : 'Add New Course'}
                  </h2>
                  {hasSavedDraft && (
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      Draft auto-saved
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  Enter curriculum details, NVQ/SLQF qualification standards, syllabus modules, schedule and fees.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {hasSavedDraft && (
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleResetDraft}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-600 hover:text-red-700 hover:bg-red-50 border border-gray-200 hover:border-red-200 rounded-lg transition-colors cursor-pointer"
                    title={editingId ? 'Discard unsaved draft changes' : 'Clear saved draft and reset form'}
                  >
                    <RotateCcw size={13} />
                    {editingId ? 'Discard Draft' : 'Clear Draft'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
                >
                  <X size={22} />
                </button>
              </div>
            </div>

            {/* Error Message */}
            {errorMsg && (
              <div className="mx-8 mt-4 p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2 shrink-0 font-medium">
                <AlertCircle size={16} className="shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Clean Tab Navigation */}
            <div className="flex border-b border-gray-200 bg-gray-50/80 px-8 overflow-x-auto shrink-0 gap-2 pt-2.5">
              <button
                type="button"
                onClick={() => setActiveTab('basic')}
                className={`flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold rounded-t-xl transition-all border-b-2 ${activeTab === 'basic'
                    ? 'border-emerald-600 text-emerald-950 bg-white font-bold shadow-sm'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                  }`}
              >
                <BookOpen size={16} /> 1. Basic Info
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('classification')}
                className={`flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold rounded-t-xl transition-all border-b-2 ${activeTab === 'classification'
                    ? 'border-emerald-600 text-emerald-950 bg-white font-bold shadow-sm'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                  }`}
              >
                <Award size={16} /> 2. Level & Mode
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('schedule')}
                className={`flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold rounded-t-xl transition-all border-b-2 ${activeTab === 'schedule'
                    ? 'border-emerald-600 text-emerald-950 bg-white font-bold shadow-sm'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                  }`}
              >
                <Clock size={16} /> 3. Schedule & Venue
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('requirements')}
                className={`flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold rounded-t-xl transition-all border-b-2 ${activeTab === 'requirements'
                    ? 'border-emerald-600 text-emerald-950 bg-white font-bold shadow-sm'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                  }`}
              >
                <DollarSign size={16} /> 4. Fees & Requirements
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('modules')}
                className={`flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold rounded-t-xl transition-all border-b-2 ${activeTab === 'modules'
                    ? 'border-emerald-600 text-emerald-950 bg-white font-bold shadow-sm'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                  }`}
              >
                <Layers size={16} /> 5. Syllabus Modules ({modules.length})
              </button>
            </div>

            {/* Modal Body Form - Spacious with smooth scrolling */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-8 py-6 space-y-6">

              {/* ── TAB 1: BASIC INFO ── */}
              {activeTab === 'basic' && (
                <div className="space-y-6">
                  <div>
                    <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider mb-2">
                      Course Title (English) *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Commercial Organic Gardening and Greenhouse Technology"
                      value={form.titleEn}
                      onChange={e => handleEnglishTitleChange(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-emerald-600 focus:border-emerald-600 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider mb-2">
                      Course Title (Sinhala)
                    </label>
                    <input
                      type="text"
                      value={form.titleSi}
                      onChange={e => setForm(prev => ({ ...prev, titleSi: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm font-sinhala focus:ring-1 focus:ring-emerald-600 focus:border-emerald-600 outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider mb-2">
                        Course Code *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. AGRI-ORG-2026"
                        value={form.courseCode}
                        onChange={e => {
                          const val = e.target.value;
                          setForm(prev => {
                            const codeSlug = val.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/^-+|-+$/g, '');
                            return {
                              ...prev,
                              courseCode: val,
                              slug: (!prev.slug && !editingId) ? codeSlug : prev.slug
                            };
                          });
                        }}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm font-mono focus:ring-1 focus:ring-emerald-600 focus:border-emerald-600 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider mb-2">
                        URL Slug (SEO Identifier) *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="commercial-organic-gardening-2026"
                        value={form.slug}
                        onChange={e => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm font-mono text-gray-600 focus:ring-1 focus:ring-emerald-600 focus:border-emerald-600 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider mb-2">
                        Publication Status *
                      </label>
                      <select
                        value={form.status}
                        onChange={e => setForm({ ...form, status: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm font-semibold focus:ring-1 focus:ring-emerald-600 focus:border-emerald-600 outline-none bg-white"
                      >
                        <option value="Draft">Draft (Internal use only)</option>
                        <option value="Published">Published (Visible on website)</option>
                        <option value="Archived">Archived</option>
                      </select>
                    </div>

                    {/* Institution Type Section (Bilingual Sinhala & English) */}
                    <div className="md:col-span-3 bg-gray-50/80 p-4 rounded-xl border border-gray-200">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                        <div>
                          <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider">
                            Institution Type (ආයතන වර්ගය) *
                          </label>
                          <p className="text-[11px] text-gray-500">
                            තෝරන්න හෝ සිංහල සහ ඉංග්‍රීසි භාෂා දෙකෙන්ම ආයතන වර්ගය සකසන්න.
                          </p>
                        </div>
                        {/* Quick Presets */}
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <button
                            type="button"
                            onClick={() => setForm({ ...form, institutionType: 'Government', institutionTypeEn: 'Government', institutionTypeSi: 'රාජ්‍ය' })}
                            className={`px-2.5 py-1 text-xs rounded-lg font-semibold border transition-all cursor-pointer ${
                              form.institutionType === 'Government'
                                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
                            }`}
                          >
                            🏛️ Government (රාජ්‍ය)
                          </button>
                          <button
                            type="button"
                            onClick={() => setForm({ ...form, institutionType: 'Private', institutionTypeEn: 'Private', institutionTypeSi: 'පුද්ගලික' })}
                            className={`px-2.5 py-1 text-xs rounded-lg font-semibold border transition-all cursor-pointer ${
                              form.institutionType === 'Private'
                                ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
                            }`}
                          >
                            🏢 Private (පුද්ගලික)
                          </button>
                          <button
                            type="button"
                            onClick={() => setForm({ ...form, institutionType: 'Semi-Government', institutionTypeEn: 'Semi-Government', institutionTypeSi: 'අර්ධ රාජ්‍ය' })}
                            className={`px-2.5 py-1 text-xs rounded-lg font-semibold border transition-all cursor-pointer ${
                              form.institutionType === 'Semi-Government'
                                ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
                            }`}
                          >
                            🏛️ Semi-Gov (අර්ධ රාජ්‍ය)
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                            English Type Name *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Government, Private, Semi-Government"
                            value={form.institutionTypeEn || form.institutionType || ''}
                            onChange={e => setForm({ ...form, institutionTypeEn: e.target.value, institutionType: e.target.value })}
                            className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-lg text-xs sm:text-sm focus:ring-1 focus:ring-emerald-600 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                            Sinhala Type Name (සිංහල නම) *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="උදා: රාජ්‍ය, පුද්ගලික, අර්ධ රාජ්‍ය"
                            value={form.institutionTypeSi || ''}
                            onChange={e => setForm({ ...form, institutionTypeSi: e.target.value })}
                            className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-lg text-xs sm:text-sm focus:ring-1 focus:ring-emerald-600 outline-none font-sinhala"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider">
                          Course Category *
                        </label>
                        <button
                          type="button"
                          onClick={() => setIsCategoryModalOpen(true)}
                          className="text-xs text-emerald-700 hover:underline font-semibold"
                        >
                          + New Category
                        </button>
                      </div>
                      <select
                        required
                        value={form.categoryId}
                        onChange={e => setForm({ ...form, categoryId: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-emerald-600 focus:border-emerald-600 outline-none bg-white"
                      >
                        <option value="">-- Select Category --</option>
                        {categories.map(c => (
                          <option key={c.id} value={c.id}>{c.categoryNameEn}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider">
                          Primary Instructor
                        </label>
                        <button
                          type="button"
                          onClick={() => setIsInstructorModalOpen(true)}
                          className="text-xs text-emerald-700 hover:underline font-semibold"
                        >
                          + New Instructor
                        </button>
                      </div>
                      <select
                        value={form.instructorId || ''}
                        onChange={e => setForm({ ...form, instructorId: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-emerald-600 focus:border-emerald-600 outline-none bg-white"
                      >
                        <option value="">-- Select Instructor (Optional) --</option>
                        {instructors.map(ins => (
                          <option key={ins.id} value={ins.id}>{ins.fullName} ({ins.designation || ins.phone})</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider mb-2">
                        Banner Image
                      </label>
                      <div className="flex items-center gap-3">
                        <label className="flex-1 flex items-center gap-2.5 px-4 py-3 border border-dashed border-gray-300 hover:border-gray-400 rounded-xl cursor-pointer bg-gray-50/60 hover:bg-gray-100 transition-colors text-xs text-gray-600">
                          <Upload size={16} className="text-gray-400 shrink-0" />
                          <span className="truncate">{imageFile ? imageFile.name : 'Upload file to S3...'}</span>
                          <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                        </label>
                        {imagePreview && (
                          <img src={imagePreview} alt="" className="w-12 h-11 object-cover rounded-lg border border-gray-200 shrink-0" />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Highlighted Application Called Toggle Box */}
                  <div className="bg-gradient-to-r from-blue-50/80 via-indigo-50/50 to-emerald-50/40 p-4 sm:p-5 rounded-2xl border border-blue-200/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-2xs">
                    <div className="flex items-start sm:items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                        <Sparkles size={20} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                            Application Called Status
                          </p>
                          <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${form.applicationCalled
                              ? 'bg-blue-600 text-white border-blue-600'
                              : 'bg-gray-200 text-gray-700 border-gray-300'
                            }`}>
                            {form.applicationCalled ? 'ACTIVE (Calling Open)' : 'CLOSED (Calling Closed)'}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 mt-1">
                          When enabled, the "Application Called" badge will appear on this course card and details page.
                        </p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={form.applicationCalled}
                        onChange={e => setForm({ ...form, applicationCalled: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-12 h-6.5 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[3px] after:left-[3px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 shadow-inner"></div>
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider mb-2">
                      Description & Objectives (English)
                    </label>
                    <RichTextEditor
                      value={form.descriptionEn || ''}
                      onChange={value => setForm({ ...form, descriptionEn: value })}
                      placeholder="Enter full course description, curriculum overview, learning objectives and practical training methodology..."
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider mb-2">
                      Description & Objectives (Sinhala)
                    </label>
                    <RichTextEditor
                      value={form.descriptionSi || ''}
                      onChange={value => setForm({ ...form, descriptionSi: value })}
                      placeholder="පාඨමාලා හැඳින්වීම, අරමුණු සහ පුහුණු විස්තර ඇතුළත් කරන්න..."
                    />
                  </div>
                </div>
              )}

              {/* ── TAB 2: CLASSIFICATION & MEDIUMS ── */}
              {activeTab === 'classification' && (
                <div className="space-y-6">
                  <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200">
                    <label className="block text-xs font-bold text-gray-900 uppercase tracking-wider mb-2.5">
                      Course / Qualification Level *
                    </label>
                    <select
                      value={form.courseLevel}
                      onChange={e => setForm({ ...form, courseLevel: e.target.value })}
                      className="w-full px-4 py-3.5 border border-gray-300 rounded-xl text-sm font-semibold text-gray-900 bg-white focus:ring-1 focus:ring-emerald-600 outline-none"
                    >
                      {availableLevels.map(lvl => (
                        <option key={lvl} value={lvl}>{lvl}</option>
                      ))}
                    </select>
                    <p className="text-xs text-gray-500 mt-2">
                      Select the recognized qualification level in accordance with NVQ and SLQF framework standards.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider mb-2">
                        Delivery Mode *
                      </label>
                      <select
                        value={form.deliveryMode}
                        onChange={e => setForm({ ...form, deliveryMode: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-emerald-600 focus:border-emerald-600 outline-none bg-white"
                      >
                        {DELIVERY_MODES.map(mode => (
                          <option key={mode.value} value={mode.value}>{mode.label}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider mb-2">
                        Mediums of Instruction *
                      </label>
                      <div className="flex flex-wrap gap-2.5 pt-0.5">
                        {MEDIUM_OPTIONS.map(med => {
                          const isSelected = form.mediums.includes(med);
                          return (
                            <button
                              key={med}
                              type="button"
                              onClick={() => handleMediumToggle(med)}
                              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all border ${isSelected
                                  ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                                }`}
                            >
                              {isSelected && <Check size={15} />} {med}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* ── RELATED JOBS SELECTION SECTION ── */}
                  <div className="bg-white p-6 rounded-2xl border border-gray-200 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-gray-100 pb-3">
                      <div>
                        <label className="block text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2">
                          <Briefcase size={16} className="text-emerald-700" />
                          Related Jobs / Career Pathways
                        </label>
                        <p className="text-xs text-gray-500 mt-0.5">
                          Select career opportunities and jobs relevant to this course.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsJobModalOpen(true)}
                        className="inline-flex items-center gap-1.5 text-xs text-emerald-700 hover:text-emerald-800 font-bold bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-xl border border-emerald-200 transition-colors shrink-0"
                      >
                        <Plus size={14} /> Manage Master Job Pool
                      </button>
                    </div>

                    {/* Safety & Architecture Callout */}
                    <div className="bg-blue-50/70 border border-blue-200/70 rounded-xl p-3 text-xs text-blue-900 flex items-start gap-2.5">
                      <div className="w-5 h-5 rounded-md bg-blue-600 text-white flex items-center justify-center shrink-0 mt-0.5 text-[11px] font-bold">
                        i
                      </div>
                      <p className="leading-relaxed">
                        <strong>Independent Master Job Pool:</strong> Click jobs below to link/unlink them with this course. Removing a job from this course or deleting the course will never delete the job from the master system pool.
                      </p>
                    </div>

                    {relatedJobs.length === 0 ? (
                      <div className="p-6 bg-gray-50 rounded-xl border border-dashed border-gray-300 text-center space-y-2">
                        <Briefcase size={28} className="mx-auto text-gray-400" />
                        <p className="text-xs text-gray-600 font-medium">No job roles added yet.</p>
                        <button
                          type="button"
                          onClick={() => setIsJobModalOpen(true)}
                          className="inline-flex items-center gap-1 text-xs bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-1.5 rounded-xl font-bold transition shadow-xs"
                        >
                          <Plus size={13} /> Add First Job
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex flex-wrap gap-2.5">
                          {relatedJobs.map(job => {
                            const isSelected = (form.relatedJobIds || []).includes(job.id);
                            return (
                              <button
                                key={job.id}
                                type="button"
                                onClick={() => handleToggleJobSelection(job.id)}
                                title={isSelected ? 'Click to remove from this course' : 'Click to add to this course'}
                                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${isSelected
                                    ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm shadow-emerald-700/20 scale-[1.02]'
                                    : 'bg-gray-50/80 text-gray-700 border-gray-200 hover:border-emerald-300 hover:bg-emerald-50/40 hover:text-emerald-900'
                                  }`}
                              >
                                {isSelected ? (
                                  <Check size={14} className="stroke-[3] text-white" />
                                ) : (
                                  <Briefcase size={13} className="text-gray-400" />
                                )}
                                <span>{job.name}</span>
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex items-center justify-between text-xs pt-1 text-gray-500">
                          <span>
                            {(form.relatedJobIds || []).length > 0 ? (
                              <strong className="text-emerald-700 font-bold">
                                {(form.relatedJobIds || []).length} job(s) selected for this course
                              </strong>
                            ) : (
                              'No jobs selected for this course.'
                            )}
                          </span>
                          <button
                            type="button"
                            onClick={() => setIsJobModalOpen(true)}
                            className="text-xs text-emerald-700 font-bold hover:underline"
                          >
                            + Add New Job to Master Pool
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider mb-2">
                      Internal Notes (Confidential)
                    </label>
                    <textarea
                      rows={4}
                      placeholder="Institutional internal notes (never shown to public users)..."
                      value={form.internalNotes || ''}
                      onChange={e => setForm({ ...form, internalNotes: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-emerald-600 focus:border-emerald-600 outline-none"
                    />
                  </div>
                </div>
              )}

              {/* ── TAB 3: SCHEDULE & VENUE ── */}
              {activeTab === 'schedule' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider mb-2">
                        Duration *
                      </label>
                      <div className="flex gap-2.5">
                        <input
                          type="number"
                          min="1"
                          required
                          value={form.durationValue}
                          onChange={e => setForm({ ...form, durationValue: parseInt(e.target.value) || 1 })}
                          className="w-32 px-4 py-3 border border-gray-300 rounded-xl text-sm font-bold focus:ring-1 focus:ring-emerald-600 outline-none"
                        />
                        <select
                          value={form.durationUnit}
                          onChange={e => setForm({ ...form, durationUnit: e.target.value })}
                          className="flex-1 px-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-emerald-600 outline-none bg-white"
                        >
                          {DURATION_UNITS.map(u => (
                            <option key={u.value} value={u.value}>{u.label}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider mb-2">
                        Class Schedule
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Every Saturday 9:00 AM - 4:00 PM"
                        value={form.classSchedule || ''}
                        onChange={e => setForm({ ...form, classSchedule: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-emerald-600 outline-none"
                      />
                    </div>

                    {/* 3 Month Selector Fields */}
                    <div>
                      <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider mb-2">
                        Application Calling Month
                      </label>
                      <select
                        value={form.applicationCallingMonth || ''}
                        onChange={e => setForm({ ...form, applicationCallingMonth: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm font-semibold focus:ring-1 focus:ring-emerald-600 outline-none bg-white"
                      >
                        {MONTH_OPTIONS.map(m => (
                          <option key={m.value} value={m.value}>{m.label}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider mb-2">
                        Enrollment Month
                      </label>
                      <select
                        value={form.enrollmentMonth || ''}
                        onChange={e => setForm({ ...form, enrollmentMonth: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm font-semibold focus:ring-1 focus:ring-emerald-600 outline-none bg-white"
                      >
                        {MONTH_OPTIONS.map(m => (
                          <option key={m.value} value={m.value}>{m.label}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider mb-2">
                        Course Start Month
                      </label>
                      <select
                        value={form.startMonth || ''}
                        onChange={e => setForm({ ...form, startMonth: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm font-semibold focus:ring-1 focus:ring-emerald-600 outline-none bg-white"
                      >
                        {MONTH_OPTIONS.map(m => (
                          <option key={m.value} value={m.value}>{m.label}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider mb-2">
                        Application Deadline Date
                      </label>
                      <input
                        type="date"
                        value={form.deadlineDate}
                        onChange={e => setForm({ ...form, deadlineDate: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-emerald-600 outline-none"
                      />
                    </div>

                    <div className="md:col-span-2 space-y-3 bg-gray-50/90 p-5 rounded-2xl border border-gray-200">
                      <div className="flex items-center justify-between">
                        <div>
                          <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider">
                            Venue Locations
                          </label>
                          <p className="text-xs text-gray-500 mt-0.5">
                            If practical sessions take place at multiple locations, click "+ Add Location" to specify each venue.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setForm(prev => ({ ...prev, venueLocations: [...prev.venueLocations, ''] }))}
                          className="flex items-center gap-1.5 text-xs bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-bold px-3 py-1.5 rounded-lg transition-colors shadow-xs shrink-0"
                        >
                          <Plus size={14} /> + Add Location
                        </button>
                      </div>

                      <div className="space-y-2.5">
                        {form.venueLocations.map((loc, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <div className="relative flex-1">
                              <MapPin size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-700" />
                              <input
                                type="text"
                                placeholder={`Venue location ${idx + 1}: e.g. National Agriculture Training Center, Peradeniya`}
                                value={loc}
                                onChange={e => {
                                  const newLocs = [...form.venueLocations];
                                  newLocs[idx] = e.target.value;
                                  setForm(prev => ({
                                    ...prev,
                                    venueLocations: newLocs,
                                    venueLocation: newLocs[0] || ''
                                  }));
                                }}
                                className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-600 outline-none transition-all"
                              />
                            </div>
                            {form.venueLocations.length > 1 && (
                              <button
                                type="button"
                                onClick={() => {
                                  const newLocs = form.venueLocations.filter((_, i) => i !== idx);
                                  setForm(prev => ({
                                    ...prev,
                                    venueLocations: newLocs.length > 0 ? newLocs : [''],
                                    venueLocation: newLocs[0] || ''
                                  }));
                                }}
                                className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors shrink-0"
                                title="Remove Location"
                              >
                                <Trash2 size={16} />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ── TAB 4: FEES & REQUIREMENTS ── */}
              {activeTab === 'requirements' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider mb-2">
                        Course Fee (LKR) * (Enter 0 for Free courses)
                      </label>
                      <div className="relative">
                        <DollarSign size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={form.courseFee}
                          onChange={e => setForm({ ...form, courseFee: parseFloat(e.target.value) || 0 })}
                          className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-xl text-sm font-bold focus:ring-1 focus:ring-emerald-600 outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider mb-2">
                        Certificate Type
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. NVQ National Vocational Certificate"
                        value={form.certificateType || ''}
                        onChange={e => setForm({ ...form, certificateType: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-emerald-600 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider mb-2">
                        Accredited Body
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. TVEC / Department of Agriculture"
                        value={form.accreditedBy || ''}
                        onChange={e => setForm({ ...form, accreditedBy: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-emerald-600 outline-none"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider mb-2">
                        Application Form URL (Apply Online Link)
                      </label>
                      <div className="relative">
                        <ExternalLink size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          type="url"
                          placeholder="https://forms.gle/..."
                          value={form.applyUrl || ''}
                          onChange={e => setForm({ ...form, applyUrl: e.target.value })}
                          className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-emerald-600 outline-none"
                        />
                      </div>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider mb-2">
                        Application Form Document (PDF / Word Upload)
                      </label>
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                        <label className="flex-1 flex items-center gap-2.5 px-4 py-3 border border-dashed border-gray-300 hover:border-emerald-500 rounded-xl cursor-pointer bg-gray-50/60 hover:bg-emerald-50/40 transition-colors text-xs text-gray-600">
                          <Upload size={16} className="text-emerald-700 shrink-0" />
                          <span className="truncate font-medium">
                            {applicationFile ? applicationFile.name : (form.applicationFileUrl ? 'Application document uploaded (Click to replace)' : 'Select PDF or Document file (Upload PDF / Doc)...')}
                          </span>
                          <input
                            type="file"
                            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                            className="hidden"
                            onChange={e => {
                              const f = e.target.files?.[0];
                              if (f) setApplicationFile(f);
                            }}
                          />
                        </label>
                        {form.applicationFileUrl && (
                          <a
                            href={form.applicationFileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 rounded-xl transition-all shrink-0"
                          >
                            <FileText size={14} /> View / Download
                          </a>
                        )}
                        {(applicationFile || form.applicationFileUrl) && (
                          <button
                            type="button"
                            onClick={() => {
                              setApplicationFile(null);
                              setForm(prev => ({ ...prev, applicationFileUrl: '' }));
                            }}
                            className="px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50 rounded-xl transition-all shrink-0"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <p className="text-[11px] text-gray-400 mt-1.5">
                        Upload an application form document (PDF / Word format) for students to download and fill.
                      </p>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider mb-2">
                        Entry Requirements &amp; Further Information (ඇතුළත් වීමේ සුදුසුකම් සහ වැඩිදුර තොරතුරු)
                      </label>
                      <RichTextEditor
                        value={form.entryRequirements || ''}
                        onChange={value => setForm({ ...form, entryRequirements: value })}
                        placeholder="Minimum educational qualifications, prior experience or general interest in agriculture (Supports bullet points, bold, etc.)..."
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* ── TAB 5: SYLLABUS MODULES BUILDER ── */}
              {activeTab === 'modules' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm md:text-base">Syllabus Modules</h4>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Add, reorder and structure the lessons/topics taught in this training program.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={addModule}
                      className="flex items-center gap-2 bg-gray-900 hover:bg-gray-800 text-white px-4 py-2.5 rounded-xl text-xs font-semibold transition-all shadow-sm"
                    >
                      <Plus size={15} /> Add Module
                    </button>
                  </div>

                  <div className="space-y-4">
                    {modules.map((mod, idx) => (
                      <div key={idx} className="p-5 bg-gray-50 rounded-2xl border border-gray-200 space-y-3.5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <span className="w-7 h-7 rounded-lg bg-gray-800 text-white font-bold text-xs flex items-center justify-center">
                              {idx + 1}
                            </span>
                            <span className="text-xs font-bold text-gray-800">Module #{idx + 1}</span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => moveModule(idx, 'up')}
                              disabled={idx === 0}
                              className="p-1.5 text-gray-400 hover:text-gray-700 disabled:opacity-30 rounded-lg hover:bg-gray-200 transition-colors"
                              title="Move Up"
                            >
                              <ChevronUp size={18} />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveModule(idx, 'down')}
                              disabled={idx === modules.length - 1}
                              className="p-1.5 text-gray-400 hover:text-gray-700 disabled:opacity-30 rounded-lg hover:bg-gray-200 transition-colors"
                              title="Move Down"
                            >
                              <ChevronDown size={18} />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeModule(idx)}
                              className="p-1.5 text-red-500 hover:text-red-700 rounded-lg hover:bg-red-50 transition-colors ml-1"
                              title="Remove Module"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>

                        <div>
                          <input
                            type="text"
                            placeholder="Module Title / Topic *"
                            value={mod.moduleTitle}
                            onChange={e => updateModule(idx, 'moduleTitle', e.target.value)}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm font-semibold focus:ring-1 focus:ring-emerald-600 outline-none bg-white"
                          />
                        </div>

                        <div>
                          <textarea
                            rows={3}
                            placeholder="Module description and summary of topics covered..."
                            value={mod.moduleDescription || ''}
                            onChange={e => updateModule(idx, 'moduleDescription', e.target.value)}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-xs focus:ring-1 focus:ring-emerald-600 outline-none bg-white"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Modal Footer Controls */}
              <div className="flex items-center justify-between pt-5 border-t border-gray-200 shrink-0">
                <div className="flex items-center gap-3">
                  {activeTab !== 'basic' && (
                    <button
                      type="button"
                      onClick={() => {
                        if (activeTab === 'classification') setActiveTab('basic');
                        else if (activeTab === 'schedule') setActiveTab('classification');
                        else if (activeTab === 'requirements') setActiveTab('schedule');
                        else if (activeTab === 'modules') setActiveTab('requirements');
                      }}
                      className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-xl text-xs font-semibold hover:bg-gray-50 transition-colors"
                    >
                      ← Previous Step
                    </button>
                  )}
                  {activeTab !== 'modules' && (
                    <button
                      type="button"
                      onClick={() => {
                        if (activeTab === 'basic') setActiveTab('classification');
                        else if (activeTab === 'classification') setActiveTab('schedule');
                        else if (activeTab === 'schedule') setActiveTab('requirements');
                        else if (activeTab === 'requirements') setActiveTab('modules');
                      }}
                      className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl text-xs font-semibold transition-colors"
                    >
                      Next Step →
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setIsModalOpen(false)}
                    className="px-5 py-2.5 border border-gray-300 rounded-xl text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-7 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs sm:text-sm font-bold shadow-sm disabled:opacity-50 transition-all flex items-center gap-2"
                  >
                    {isSubmitting && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                    {editingId ? 'Update Course' : 'Create Course'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* ── COURSE PREVIEW MODAL ── */}
      {/* ==================================================================== */}
      {previewCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setPreviewCourse(null)} />
          <div className="bg-white rounded-3xl w-[92vw] max-w-5xl max-h-[92vh] relative z-10 shadow-2xl overflow-hidden flex flex-col border border-gray-200 animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-emerald-900 to-slate-900 text-white">
              <div className="flex items-center gap-4">
                {previewCourse.bannerImageUrl && (
                  <img
                    src={previewCourse.bannerImageUrl}
                    alt=""
                    className="w-16 h-16 rounded-xl object-cover border-2 border-white/20 shadow-sm shrink-0"
                  />
                )}
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    {previewCourse.educationType && (
                      <span className="text-xs font-bold text-amber-300 uppercase tracking-wider bg-white/10 px-2.5 py-0.5 rounded-full border border-amber-300/30">
                        {previewCourse.educationType.nameSi}
                      </span>
                    )}
                    <span className={`text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                      previewCourse.institutionType === 'Private'
                        ? 'bg-purple-900/40 text-purple-200 border-purple-400/40'
                        : previewCourse.institutionType === 'Semi-Government'
                        ? 'bg-amber-900/40 text-amber-200 border-amber-400/40'
                        : 'bg-blue-900/40 text-blue-200 border-blue-400/40'
                    }`}>
                      {previewCourse.institutionType === 'Private' ? '🏢 Private' : previewCourse.institutionType === 'Semi-Government' ? '🏛️ Semi-Gov' : '🏛️ Government'}
                    </span>
                    <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider bg-white/10 px-2.5 py-0.5 rounded-full">
                      {previewCourse.category?.categoryNameEn || 'Course'}
                    </span>
                    <span className="text-xs text-slate-300 font-mono">
                      {previewCourse.courseCode}
                    </span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-white mt-1 leading-snug">{previewCourse.title}</h3>
                </div>
              </div>
              <button
                onClick={() => setPreviewCourse(null)}
                className="p-2 text-white/70 hover:text-white rounded-xl hover:bg-white/10 transition-colors"
              >
                <X size={22} />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-6 sm:p-8 overflow-y-auto space-y-6 text-sm">
              {/* Status Banner with Quick Action */}
              <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${previewCourse.status === 'Published'
                  ? 'bg-emerald-50/90 border-emerald-200 text-emerald-900'
                  : 'bg-amber-50/90 border-amber-200 text-amber-900'
                }`}>
                <div className="flex items-start gap-3">
                  {previewCourse.status === 'Published' ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-bold text-sm">
                        Status: {previewCourse.status === 'Published' ? 'Published (Live on Website)' : 'Draft (Hidden from Public)'}
                      </p>
                      {previewCourse.applicationCalled ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-amber-500 text-white font-bold text-[11px] rounded-full shadow-xs">
                          <Sparkles size={11} />
                          <span>Application Called</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-gray-200 text-gray-700 font-semibold text-[11px] rounded-full">
                          <span>Application Closed</span>
                        </span>
                      )}
                    </div>
                    <p className="text-xs opacity-80 mt-0.5">
                      {previewCourse.status === 'Published'
                        ? 'This course is currently live and visible to visitors on the public website (/education).'
                        : 'This course is currently saved as a draft and is hidden from public visitors. Click "Publish Now" to make it visible.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleApplicationCalled(previewCourse.id, !!previewCourse.applicationCalled)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold transition-all shadow-xs shrink-0 flex items-center justify-center gap-1.5 ${previewCourse.applicationCalled
                        ? 'bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                      }`}
                  >
                    {previewCourse.applicationCalled ? (
                      <>
                        <XCircle size={14} className="shrink-0" />
                        <span>Mark App Closed</span>
                      </>
                    ) : (
                      <>
                        <Megaphone size={14} className="shrink-0" />
                        <span>Mark App Called</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleCourseStatus(previewCourse.id, previewCourse.status)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold transition-all shadow-xs shrink-0 flex items-center justify-center gap-1.5 ${previewCourse.status === 'Published'
                        ? 'bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                      }`}
                  >
                    {previewCourse.status === 'Published' ? (
                      <>
                        <Lock size={14} className="shrink-0" />
                        <span>Set as Draft</span>
                      </>
                    ) : (
                      <>
                        <Globe size={14} className="shrink-0" />
                        <span>Publish Now</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* ── 3 Month Schedule & Important Months Card ── */}
              <div className="bg-gradient-to-br from-emerald-50 via-teal-50/40 to-slate-50 p-5 rounded-2xl border border-emerald-200/80 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 uppercase tracking-wider">
                  <Calendar className="w-4 h-4 text-emerald-700" />
                  <span>Course Intake Months & Schedule</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-white p-3.5 rounded-xl border border-emerald-100 shadow-2xs">
                    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">1. Application Calling Month</span>
                    <p className="font-bold text-gray-900 text-sm mt-1 text-emerald-900">
                      {previewCourse.applicationCallingMonth || <span className="text-gray-400 font-normal italic">Not specified</span>}
                    </p>
                  </div>

                  <div className="bg-white p-3.5 rounded-xl border border-emerald-100 shadow-2xs">
                    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">2. Enrollment Month</span>
                    <p className="font-bold text-gray-900 text-sm mt-1 text-teal-900">
                      {previewCourse.enrollmentMonth || <span className="text-gray-400 font-normal italic">Not specified</span>}
                    </p>
                  </div>

                  <div className="bg-white p-3.5 rounded-xl border border-emerald-100 shadow-2xs">
                    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">3. Course Start Month</span>
                    <p className="font-bold text-gray-900 text-sm mt-1 text-indigo-900">
                      {previewCourse.startMonth || <span className="text-gray-400 font-normal italic">Not specified</span>}
                    </p>
                  </div>
                </div>

                {previewCourse.deadlineDate && (
                  <div className="text-xs text-gray-600 bg-white/80 p-2.5 rounded-lg border border-emerald-100 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-rose-500" />
                    <span>Application Deadline: <strong>{new Date(previewCourse.deadlineDate).toLocaleDateString()}</strong></span>
                  </div>
                )}
              </div>

              {/* ── Key Metrics Grid ── */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 bg-gray-50 p-4 rounded-2xl border border-gray-200 text-xs">
                <div>
                  <p className="text-gray-400 font-medium">Institution</p>
                  <p className="font-bold text-gray-900 mt-0.5">{previewCourse.institutionType || 'Government'}</p>
                </div>
                <div>
                  <p className="text-gray-400 font-medium">Qualification Level</p>
                  <p className="font-bold text-gray-900 mt-0.5">{previewCourse.courseLevel}</p>
                </div>
                <div>
                  <p className="text-gray-400 font-medium">Duration</p>
                  <p className="font-bold text-gray-900 mt-0.5">{previewCourse.durationValue} {previewCourse.durationUnit}</p>
                </div>
                <div>
                  <p className="text-gray-400 font-medium">Course Fee</p>
                  <p className="font-bold text-gray-900 mt-0.5">
                    {previewCourse.courseFee === 0 ? <span className="text-emerald-700 font-bold">Free</span> : `Rs. ${previewCourse.courseFee.toLocaleString()} LKR`}
                  </p>
                </div>
                <div>
                  <p className="text-gray-400 font-medium">Delivery Mode</p>
                  <p className="font-bold text-gray-900 mt-0.5">{previewCourse.deliveryMode.replace(/_/g, ' ')}</p>
                </div>
              </div>

              {/* ── Venues & Location Section ── */}
              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-gray-700 uppercase tracking-wider">
                  <MapPin className="w-4 h-4 text-emerald-700" />
                  <span>Venue Locations</span>
                </div>
                {previewCourse.venueLocations && previewCourse.venueLocations.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                    {previewCourse.venueLocations.map((loc, idx) => (
                      <div key={idx} className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-gray-200 text-xs font-medium text-gray-800">
                        <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-[10px] shrink-0">
                          {idx + 1}
                        </span>
                        <span>{loc}</span>
                      </div>
                    ))}
                  </div>
                ) : previewCourse.venueLocation ? (
                  <p className="text-xs text-gray-800 font-medium bg-white px-3 py-2 rounded-xl border border-gray-200">{previewCourse.venueLocation}</p>
                ) : (
                  <p className="text-xs text-gray-400 italic">No venue locations specified.</p>
                )}
              </div>

              {/* ── Download Application File & Accreditation ── */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Application File */}
                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200 space-y-2">
                  <span className="text-xs font-bold text-gray-700 uppercase tracking-wider block">Application Document</span>
                  {previewCourse.applicationFileUrl ? (
                    <a
                      href={previewCourse.applicationFileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold transition shadow-xs"
                    >
                      <FileText className="w-4 h-4" />
                      <span>Download Application PDF</span>
                      <ExternalLink className="w-3.5 h-3.5 ml-1" />
                    </a>
                  ) : (
                    <p className="text-xs text-gray-400 italic">No application document uploaded.</p>
                  )}
                </div>

                {/* Accreditation */}
                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200 space-y-1.5 text-xs">
                  <span className="text-xs font-bold text-gray-700 uppercase tracking-wider block">Accreditation & Certification</span>
                  <p className="text-gray-800"><strong>Certificate:</strong> {previewCourse.certificateType || 'Government Recognized Certificate'}</p>
                  <p className="text-gray-800"><strong>Accreditation:</strong> {previewCourse.accreditedBy || 'TVEC / Department of Agriculture'}</p>
                </div>
              </div>

              {/* ── Rich Text Description ── */}
              {previewCourse.description && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase text-gray-600 tracking-wider">Course Description</h4>
                  <div
                    className="p-5 bg-gray-50 rounded-2xl border border-gray-200 text-xs sm:text-sm text-gray-800 leading-relaxed max-w-none prose prose-emerald"
                    dangerouslySetInnerHTML={{ __html: sanitizeHtml(previewCourse.description) }}
                  />
                </div>
              )}

              {/* ── Entry Requirements & Further Information ── */}
              {previewCourse.entryRequirements && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase text-gray-600 tracking-wider">
                    Entry Requirements &amp; Further Information (ඇතුළත් වීමේ සුදුසුකම් සහ වැඩිදුර තොරතුරු)
                  </h4>
                  <div
                    className="p-5 bg-gray-50 rounded-2xl border border-gray-200 text-xs sm:text-sm text-gray-800 leading-relaxed max-w-none prose prose-emerald"
                    dangerouslySetInnerHTML={{ __html: sanitizeHtml(previewCourse.entryRequirements) }}
                  />
                </div>
              )}

              {/* ── Curriculum Modules ── */}
              {previewCourse.modules && previewCourse.modules.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase text-gray-600 tracking-wider">
                    Syllabus Modules ({previewCourse.modules.length} Modules)
                  </h4>
                  <div className="space-y-2">
                    {previewCourse.modules.map((m, i) => (
                      <div key={i} className="p-3.5 bg-gray-50 rounded-xl border border-gray-200 text-xs">
                        <p className="font-bold text-gray-900 text-sm">
                          <span className="text-emerald-700 mr-2">Module {m.moduleOrder || (i + 1)}:</span>
                          {m.moduleTitle}
                        </p>
                        {m.moduleDescription && (
                          <p className="text-gray-600 mt-1 leading-relaxed">{m.moduleDescription}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ── Related Jobs ── */}
              {previewCourse.relatedJobs && previewCourse.relatedJobs.length > 0 && (
                <div className="bg-gradient-to-br from-blue-50/70 to-indigo-50/50 p-5 rounded-2xl border border-blue-100 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-blue-900 uppercase tracking-wider">
                    <Briefcase className="w-4 h-4 text-blue-700" />
                    <span>Career Pathways & Related Jobs ({previewCourse.relatedJobs.length} Related Jobs)</span>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {previewCourse.relatedJobs.map((job) => (
                      <span
                        key={job.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-blue-200 text-blue-900 rounded-xl text-xs font-bold shadow-2xs"
                      >
                        <Briefcase size={12} className="text-blue-600" />
                        {job.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* ── Instructor Info ── */}
              {previewCourse.instructor && (
                <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-100 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-emerald-700 text-white flex items-center justify-center font-bold text-lg shrink-0">
                    {previewCourse.instructor.fullName.charAt(0)}
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">Lead Instructor / Resource Person</span>
                    <h5 className="font-bold text-gray-900 text-sm">{previewCourse.instructor.fullName}</h5>
                    <p className="text-xs text-gray-600">{previewCourse.instructor.designation} • {previewCourse.instructor.phone}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-5 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setPreviewCourse(null)}
                className="px-5 py-2.5 border border-gray-300 rounded-xl text-xs font-semibold text-gray-700 hover:bg-gray-100 transition"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const toEdit = previewCourse;
                  setPreviewCourse(null);
                  openEditModal(toEdit);
                }}
                className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-sm"
              >
                <Edit size={14} />
                <span>Edit This Course</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* ── QUICK ADD CATEGORY MODAL ── */}
      {/* ==================================================================== */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsCategoryModalOpen(false)} />
          <div className="bg-white rounded-2xl w-full max-w-md relative z-10 shadow-2xl p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-gray-900">Add Course Category</h3>
              <button onClick={() => setIsCategoryModalOpen(false)} className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateCategory} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Category Name (Sinhala) *</label>
                <input
                  required
                  placeholder="e.g. කාබනික කෘෂිකර්මය"
                  value={newCatForm.categoryNameSi}
                  onChange={e => setNewCatForm({ ...newCatForm, categoryNameSi: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-emerald-600 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Category Name (English) *</label>
                <input
                  required
                  placeholder="Organic Agriculture"
                  value={newCatForm.categoryNameEn}
                  onChange={e => setNewCatForm({ ...newCatForm, categoryNameEn: e.target.value, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-emerald-600 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Slug *</label>
                <input
                  required
                  placeholder="organic-agriculture"
                  value={newCatForm.slug}
                  onChange={e => setNewCatForm({ ...newCatForm, slug: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm font-mono text-gray-600 focus:ring-1 focus:ring-emerald-600 outline-none"
                />
              </div>
              <div className="flex gap-2.5 pt-2">
                <button type="button" onClick={() => setIsCategoryModalOpen(false)} className="flex-1 py-2.5 border border-gray-300 rounded-lg text-xs font-semibold text-gray-700">
                  Cancel
                </button>
                <button type="submit" className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold">
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* ── ADD / EDIT EDUCATION TYPE MODAL ── */}
      {/* ==================================================================== */}
      {isTypeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => !isSubmittingType && setIsTypeModalOpen(false)} />
          <div className="bg-white rounded-2xl w-full max-w-lg relative z-10 shadow-2xl p-6 border border-gray-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <GraduationCap size={18} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">
                    {editingType ? 'Edit Education Type' : 'Add Education Type'}
                  </h3>
                  <p className="text-[11px] text-gray-500">
                    කෘෂි අධ්‍යාපන වර්ගීකරණ අංශය (Academic, Short Course, Research ආදිය)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsTypeModalOpen(false)}
                className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveType} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Type Name (Sinhala) *
                </label>
                <input
                  required
                  placeholder="e.g. අධ්‍යයන පාඨමාලා"
                  value={typeForm.nameSi}
                  onChange={e => setTypeForm({ ...typeForm, nameSi: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-emerald-600 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Type Name (English) *
                </label>
                <input
                  required
                  placeholder="e.g. Academic Courses"
                  value={typeForm.nameEn}
                  onChange={e => {
                    const val = e.target.value;
                    setTypeForm(prev => ({
                      ...prev,
                      nameEn: val,
                      slug: isTypeSlugCustomized ? prev.slug : val.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-')
                    }));
                  }}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-emerald-600 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Slug (URL Identifier) *
                </label>
                <input
                  required
                  placeholder="academic-courses"
                  value={typeForm.slug}
                  onChange={e => {
                    setIsTypeSlugCustomized(true);
                    setTypeForm({ ...typeForm, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') });
                  }}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm font-mono text-gray-700 focus:ring-1 focus:ring-emerald-600 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Display Icon
                  </label>
                  <select
                    value={typeForm.iconClass}
                    onChange={e => setTypeForm({ ...typeForm, iconClass: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs font-medium focus:ring-1 focus:ring-emerald-600 outline-none bg-white"
                  >
                    {TYPE_ICON_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={typeForm.order}
                    onChange={e => setTypeForm({ ...typeForm, order: parseInt(e.target.value) || 1 })}
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-xs focus:ring-1 focus:ring-emerald-600 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Short description of this education category..."
                  value={typeForm.description}
                  onChange={e => setTypeForm({ ...typeForm, description: e.target.value })}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-xs focus:ring-1 focus:ring-emerald-600 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Banner Image
                </label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2.5 px-3.5 py-2.5 border border-dashed border-gray-300 hover:border-gray-400 rounded-xl cursor-pointer bg-gray-50/60 hover:bg-gray-100 transition-colors text-xs text-gray-600">
                    <Upload size={15} className="text-gray-400 shrink-0" />
                    <span className="truncate">{typeImageFile ? typeImageFile.name : 'Upload banner photo...'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={e => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setTypeImageFile(file);
                          setTypeImagePreview(URL.createObjectURL(file));
                        }
                      }}
                    />
                  </label>
                  {typeImagePreview && (
                    <div className="relative w-full h-28 rounded-xl overflow-hidden border border-gray-200">
                      <img src={typeImagePreview} alt="Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => {
                          setTypeImageFile(null);
                          setTypeImagePreview(null);
                          setTypeForm({ ...typeForm, image: '' });
                        }}
                        className="absolute top-1.5 right-1.5 p-1 bg-black/60 hover:bg-black/80 text-white rounded-full cursor-pointer"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  )}
                  {!typeImagePreview && (
                    <input
                      type="url"
                      placeholder="Or enter Image URL (https://...)"
                      value={typeForm.image}
                      onChange={e => {
                        setTypeForm({ ...typeForm, image: e.target.value });
                        setTypeImagePreview(e.target.value || null);
                      }}
                      className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-xs text-gray-600 focus:ring-1 focus:ring-emerald-600 outline-none"
                    />
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="typeIsActive"
                  checked={typeForm.isActive}
                  onChange={e => setTypeForm({ ...typeForm, isActive: e.target.checked })}
                  className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer"
                />
                <label htmlFor="typeIsActive" className="text-xs font-semibold text-gray-700 cursor-pointer select-none">
                  Active (ප්‍රදර්ශනය සක්‍රියයි)
                </label>
              </div>

              <div className="flex gap-2.5 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsTypeModalOpen(false)}
                  className="flex-1 py-2.5 border border-gray-300 rounded-xl text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingType}
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer shadow-sm"
                >
                  {isSubmittingType ? (
                    <span>Saving...</span>
                  ) : (
                    <span>{editingType ? 'Update Type' : 'Save Education Type'}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* ── QUICK ADD INSTRUCTOR MODAL ── */}
      {/* ==================================================================== */}
      {isInstructorModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsInstructorModalOpen(false)} />
          <div className="bg-white rounded-2xl w-full max-w-lg relative z-10 shadow-2xl p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-gray-900">Add Instructor / Resource Person</h3>
              <button onClick={() => setIsInstructorModalOpen(false)} className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateInstructor} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Full Name *</label>
                <input
                  required
                  placeholder="e.g. Dr. Nimal Senaratne"
                  value={newInsForm.fullName}
                  onChange={e => setNewInsForm({ ...newInsForm, fullName: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-emerald-600 outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Designation</label>
                  <input
                    placeholder="e.g. Senior Agricultural Officer"
                    value={newInsForm.designation}
                    onChange={e => setNewInsForm({ ...newInsForm, designation: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-emerald-600 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Phone *</label>
                  <input
                    required
                    placeholder="+94771234567"
                    value={newInsForm.phone}
                    onChange={e => setNewInsForm({ ...newInsForm, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-emerald-600 outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">WhatsApp</label>
                  <input
                    placeholder="+94771234567"
                    value={newInsForm.whatsappNumber}
                    onChange={e => setNewInsForm({ ...newInsForm, whatsappNumber: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-emerald-600 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    placeholder="instructor@domain.lk"
                    value={newInsForm.email}
                    onChange={e => setNewInsForm({ ...newInsForm, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-emerald-600 outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Bio / Experience</label>
                <textarea
                  rows={2}
                  placeholder="Short bio, qualifications and practical training background..."
                  value={newInsForm.bio}
                  onChange={e => setNewInsForm({ ...newInsForm, bio: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-emerald-600 outline-none"
                />
              </div>
              <div className="flex gap-2.5 pt-2">
                <button type="button" onClick={() => setIsInstructorModalOpen(false)} className="flex-1 py-2.5 border border-gray-300 rounded-lg text-xs font-semibold text-gray-700">
                  Cancel
                </button>
                <button type="submit" className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold">
                  Save Instructor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* ── MANAGE RELATED JOBS MODAL ── */}
      {/* ==================================================================== */}
      {isJobModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsJobModalOpen(false)} />
          <div className="bg-white rounded-2xl w-full max-w-lg relative z-10 shadow-2xl p-6 border border-gray-200 max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold">
                  <Briefcase size={18} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">Manage Related Jobs</h3>
                  <p className="text-[11px] text-gray-500">Manage master career pathways and job opportunities linked to courses</p>
                </div>
              </div>
              <button
                onClick={() => setIsJobModalOpen(false)}
                className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Create New Job Form */}
            <form onSubmit={handleCreateRelatedJob} className="pt-4 pb-3 shrink-0">
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Create New Related Job
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  placeholder="e.g. Organic Farm Manager"
                  value={newJobName}
                  onChange={e => setNewJobName(e.target.value)}
                  className="flex-1 px-3.5 py-2.5 border border-gray-300 rounded-xl text-xs sm:text-sm focus:ring-1 focus:ring-emerald-600 focus:border-emerald-600 outline-none"
                />
                <button
                  type="submit"
                  disabled={isSubmittingJob || !newJobName.trim()}
                  className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 shadow-xs"
                >
                  <Plus size={15} />
                  <span>{isSubmittingJob ? 'Adding...' : 'Add Job'}</span>
                </button>
              </div>
            </form>

            {/* Search Filter for Jobs */}
            <div className="py-2 shrink-0">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search existing jobs..."
                  value={jobSearch}
                  onChange={e => setJobSearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs outline-none focus:bg-white focus:border-blue-500"
                />
              </div>
            </div>

            {/* Job Items List */}
            <div className="overflow-y-auto flex-1 my-2 divide-y divide-gray-100 pr-1 space-y-1">
              {relatedJobs
                .filter(j => !jobSearch || j.name.toLowerCase().includes(jobSearch.toLowerCase()))
                .length === 0 ? (
                <div className="text-center py-8 px-4 text-gray-400">
                  <Briefcase className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  <p className="text-xs">No career opportunities found.</p>
                  <p className="text-[11px] mt-0.5">Enter a new job above to add to the pool.</p>
                </div>
              ) : (
                relatedJobs
                  .filter(j => !jobSearch || j.name.toLowerCase().includes(jobSearch.toLowerCase()))
                  .map(job => (
                    <div
                      key={job.id}
                      className="py-2.5 px-3 rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-between gap-3 group"
                    >
                      {editingJobId === job.id ? (
                        <div className="flex items-center gap-2 flex-1">
                          <input
                            type="text"
                            value={editingJobName}
                            onChange={e => setEditingJobName(e.target.value)}
                            onKeyDown={e => {
                              if (e.key === 'Enter') handleUpdateRelatedJob(job.id);
                              if (e.key === 'Escape') { setEditingJobId(null); setEditingJobName(''); }
                            }}
                            autoFocus
                            className="flex-1 px-2.5 py-1.5 border border-blue-400 rounded-lg text-xs font-medium outline-none focus:ring-1 focus:ring-blue-500"
                          />
                          <button
                            type="button"
                            onClick={() => handleUpdateRelatedJob(job.id)}
                            className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                            title="Save changes"
                          >
                            <Check size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => { setEditingJobId(null); setEditingJobName(''); }}
                            className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                            title="Cancel"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                            <span className="text-xs font-semibold text-gray-800 truncate">{job.name}</span>
                            {job._count?.courses !== undefined && (
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${job._count.courses > 0
                                  ? 'bg-blue-50 text-blue-800 border-blue-200'
                                  : 'bg-gray-100 text-gray-500 border-gray-200'
                                }`}>
                                {job._count.courses} {job._count.courses === 1 ? 'course' : 'courses'}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1 shrink-0 opacity-80 group-hover:opacity-100">
                            <button
                              type="button"
                              onClick={() => { setEditingJobId(job.id); setEditingJobName(job.name); }}
                              className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Edit Job Name"
                            >
                              <Edit size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteRelatedJob(job.id, job.name, job._count?.courses || 0)}
                              className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                              title="Delete Job from Master Pool"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ))
              )}
            </div>

            {/* Modal Footer */}
            <div className="pt-3 border-t border-gray-100 flex justify-between items-center shrink-0">
              <span className="text-[11px] text-gray-500 font-medium">
                Total Jobs: {relatedJobs.length}
              </span>
              <button
                type="button"
                onClick={() => setIsJobModalOpen(false)}
                className="px-4 py-2 border border-gray-300 rounded-xl text-xs font-semibold text-gray-700 hover:bg-gray-100 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* ── APPLICATION DETAIL MODAL ── */}
      {/* ==================================================================== */}
      {isAppDetailModalOpen && selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={() => setIsAppDetailModalOpen(false)} />
          <div className="bg-white rounded-2xl w-full max-w-2xl relative z-10 shadow-2xl p-6 sm:p-8 border border-gray-200 animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-gray-100 pb-4 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-lg shrink-0">
                  {selectedApp.applicantName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{selectedApp.applicantName}</h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-gray-500">
                      Applied: {new Date(selectedApp.appliedAt).toLocaleString()}
                    </span>
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${selectedApp.status === 'Approved'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                        : selectedApp.status === 'Pending'
                          ? 'bg-amber-50 text-amber-800 border-amber-300'
                          : selectedApp.status === 'Contacted'
                            ? 'bg-blue-50 text-blue-800 border-blue-300'
                            : 'bg-rose-50 text-rose-800 border-rose-300'
                      }`}>
                      {selectedApp.status}
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setIsAppDetailModalOpen(false)}
                className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content Details Grid */}
            <div className="space-y-4 text-xs sm:text-sm">
              {/* Applicant Personal Info Card */}
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-2.5">
                <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Applicant Details</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-gray-700">
                  <div>
                    <span className="text-gray-400 text-xs block">Phone Number:</span>
                    <div className="flex items-center gap-2 font-mono font-bold text-gray-900 text-sm mt-0.5">
                      <Phone size={14} className="text-emerald-700" />
                      <span>{selectedApp.applicantPhone}</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-400 text-xs block">Email Address:</span>
                    <div className="flex items-center gap-2 font-medium text-gray-900 text-sm mt-0.5 truncate">
                      <Mail size={14} className="text-gray-500" />
                      <span>{selectedApp.applicantEmail || 'Not provided'}</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-400 text-xs block">National ID (NIC):</span>
                    <span className="font-mono font-bold text-gray-900">{selectedApp.applicantNic || 'Not provided'}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 text-xs block">District / Location:</span>
                    <span className="font-semibold text-gray-900">{selectedApp.applicantDistrict || 'Not provided'}</span>
                  </div>
                </div>
              </div>

              {/* Course Info Card */}
              <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-200/80 space-y-2">
                <p className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">Applied Course Information</p>
                {selectedApp.course ? (
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 bg-emerald-800 text-white rounded">
                        {selectedApp.course.courseCode}
                      </span>
                      <span className="text-xs font-semibold text-emerald-900 bg-emerald-100/70 px-2 py-0.5 rounded">
                        {selectedApp.course.courseLevel}
                      </span>
                    </div>
                    <h4 className="font-bold text-gray-900 text-sm">{selectedApp.course.title}</h4>
                    <p className="text-xs text-gray-600">
                      Fee: <strong>{selectedApp.course.courseFee === 0 ? 'Free' : `Rs. ${selectedApp.course.courseFee.toLocaleString()} LKR`}</strong>
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-gray-500 italic">Course ID: {selectedApp.courseId}</p>
                )}
              </div>

              {/* Remarks Box */}
              {selectedApp.remarks && (
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
                  <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Remarks / Special Notes</p>
                  <p className="text-gray-700 leading-relaxed text-xs sm:text-sm whitespace-pre-wrap">{selectedApp.remarks}</p>
                </div>
              )}

              {/* Status Updater Buttons */}
              <div className="pt-2">
                <p className="text-xs font-bold text-gray-700 mb-2">Change Application Status:</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    onClick={() => handleUpdateAppStatus(selectedApp.id, 'Pending')}
                    className={`py-2 px-3 rounded-xl font-bold text-xs border transition-all flex items-center justify-center gap-1.5 ${selectedApp.status === 'Pending'
                        ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                        : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                      }`}
                  >
                    <Clock size={13} className="shrink-0" />
                    <span>Pending</span>
                  </button>
                  <button
                    onClick={() => handleUpdateAppStatus(selectedApp.id, 'Contacted')}
                    className={`py-2 px-3 rounded-xl font-bold text-xs border transition-all flex items-center justify-center gap-1.5 ${selectedApp.status === 'Contacted'
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-blue-50 text-blue-800 border-blue-200 hover:bg-blue-100'
                      }`}
                  >
                    <Phone size={13} className="shrink-0" />
                    <span>Contacted</span>
                  </button>
                  <button
                    onClick={() => handleUpdateAppStatus(selectedApp.id, 'Approved')}
                    className={`py-2 px-3 rounded-xl font-bold text-xs border transition-all flex items-center justify-center gap-1.5 ${selectedApp.status === 'Approved'
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                        : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                      }`}
                  >
                    <CheckCircle2 size={13} className="shrink-0" />
                    <span>Approved</span>
                  </button>
                  <button
                    onClick={() => handleUpdateAppStatus(selectedApp.id, 'Rejected')}
                    className={`py-2 px-3 rounded-xl font-bold text-xs border transition-all flex items-center justify-center gap-1.5 ${selectedApp.status === 'Rejected'
                        ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                        : 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
                      }`}
                  >
                    <XCircle size={13} className="shrink-0" />
                    <span>Rejected</span>
                  </button>
                </div>
              </div>

              {/* Direct Action Bar */}
              <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-100">
                <a
                  href={`tel:${selectedApp.applicantPhone}`}
                  className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Phone size={14} /> Call Phone
                </a>
                <a
                  href={`https://wa.me/${selectedApp.applicantPhone.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                >
                  <MessageSquare size={14} /> WhatsApp
                </a>
                {selectedApp.applicantEmail && (
                  <a
                    href={`mailto:${selectedApp.applicantEmail}`}
                    className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Mail size={14} /> Email
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => handleDeleteApp(selectedApp.id, selectedApp.applicantName)}
                  className="py-2.5 px-3 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

