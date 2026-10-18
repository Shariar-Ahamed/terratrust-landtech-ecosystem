import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../auth/AuthContext';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { apiService } from '../../services/api';
import type {
  OCRResponse,
  OCREngineStatus,
  OCRReadinessState,
  LandRecordCreatePayload
} from '../../types';
import {
  mapOcrFieldsToForm,
  INITIAL_CANDIDATE_FORM,
  type CandidateFormData,
  type CandidateScalarKey,
  type AutoFilledFieldMap,
} from '../../utils/ocrFieldMapper';
import {
  type LocalReviewStatus,
  type ReviewChecklist,
  type ReviewChecklistKey,
  INITIAL_REVIEW_CHECKLIST,
  validateCandidateFields,
  computeFieldModifications,
  canConfirmReview,
} from '../../utils/ocrReviewState';
import {
  Cpu,
  CheckCircle2,
  RotateCw,
  AlertTriangle,
  UploadCloud,
  FileImage,
  X,
  ShieldCheck,
  AlertCircle,
  Check,
  Sparkles,
  CheckSquare,
  Edit3,
  ClipboardCheck,
  Database,
  Copy,
  ExternalLink,
  Layers,
  FileScan,
  FileText,
} from 'lucide-react';



export const DigitizationPage: React.FC = () => {
  const { t, language } = useLanguage();
  const { currentRole } = useAuth();
  const isCitizen = currentRole === 'CITIZEN';

  // Role Restriction: Citizen has no permission to digitize or commit to registry
  if (isCitizen) {
    return (
      <div className="max-w-2xl mx-auto my-12 p-8 bg-white border border-[#CFE0D5] rounded-2xl shadow-sm text-center space-y-4 animate-in fade-in">
        <div className="w-14 h-14 rounded-2xl bg-[#E5F3EB] text-[#0B4D2C] border border-[#CFE0D5] flex items-center justify-center mx-auto shadow-inner">
          <FileScan className="w-7 h-7" />
        </div>
        <div className="space-y-1">
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-200">
            {language === 'bn' ? 'শুধুমাত্র কর্মকর্তাদের জন্য সংরক্ষিত' : 'Officer Workstation Only'}
          </span>
          <h2 className="text-xl font-bold text-[#1C2E24] pt-2">
            {language === 'bn' ? 'খতিয়ান ডিজিটাইজেশন ডেস্ক অ্যাক্সেস সীমাবদ্ধ' : 'Record Digitization Desk Restricted'}
          </h2>
          <p className="text-xs text-[#526659] leading-relaxed max-w-lg mx-auto">
            {language === 'bn'
              ? 'ঐতিহাসিক খতিয়ান স্ক্যান ও OCR ডিজিটাইজেশন মডিউলটি শুধুমাত্র ইউনিয়ন ভূমি কর্মকর্তা (Land Officer) এবং এসি ল্যান্ডের ব্যবহারের জন্য অনুমোদিত। সাধারণ নাগরিকের জন্য সরাসরি রেকর্ড এন্ট্রি বা রেজিস্ট্রিতে সেভ করার অনুমতি নেই।'
              : 'The Historical Record Digitization module is reserved for Union Land Officers and AC Land magistrates. Public citizens cannot commit records directly into the registry.'}
          </p>
        </div>
        <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="px-4 py-2 bg-[#F0F5F2] hover:bg-[#E5F3EB] text-[#0B4D2C] border border-[#CFE0D5] text-xs font-bold rounded-lg transition-colors"
          >
            {language === 'bn' ? 'নাগরিক ড্যাশবোর্ডে ফিরে যান' : 'Back to Citizen Dashboard'}
          </Link>
          <Link
            to="/mutation"
            className="px-4 py-2 bg-[#0B4D2C] hover:bg-[#07361E] text-white text-xs font-bold rounded-lg transition-colors shadow-xs"
          >
            {language === 'bn' ? 'আমার নামজারি আবেদনে যান' : 'My Mutations'}
          </Link>
        </div>
      </div>
    );
  }

  // File Upload & Input State
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [showUploadPromptModal, setShowUploadPromptModal] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [ocrCompleted, setOcrCompleted] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Real OCR Metadata State
  const [ocrMode, setOcrMode] = useState<string>('SYNTHETIC_SAMPLE');
  const isAiMode = ocrMode === 'AI_VISION_AUTOFILL';
  const [isSynthetic, setIsSynthetic] = useState<boolean>(true);
  const [docHash, setDocHash] = useState<string | null>(null);
  const [confidenceScore, setConfidenceScore] = useState<number | null>(null);
  const [rawOcrText, setRawOcrText] = useState<string>('');
  const [engineInfo, setEngineInfo] = useState<any>(null);
  const [preprocessingInfo, setPreprocessingInfo] = useState<any>(null);
  // OCR Engine Health & Status State (Step 3)

  const [readinessState, setReadinessState] = useState<OCRReadinessState>('CHECKING');
  const [engineStatus, setEngineStatus] = useState<OCREngineStatus | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [actionHint, setActionHint] = useState<string | null>(null);
  const [isRefreshingStatus, setIsRefreshingStatus] = useState<boolean>(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Form State for Structured Candidate Fields (Step 4)
  const [formData, setFormData] = useState<CandidateFormData>(INITIAL_CANDIDATE_FORM);
  const [autoFilledFields, setAutoFilledFields] = useState<AutoFilledFieldMap>({
    record_id: false,
    survey_type: false,
    district: false,
    upazila: false,
    mouza: false,
    jl_number: false,
    khatian_number: false,
    dag_number: false,
    land_type: false,
    land_area: false,
    owner_name: false,
    father_name: false,
    owner_nid: false,
    ownership_share: false,
  });
  const [autoFillStats, setAutoFillStats] = useState<{ count: number; total: number } | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  // Step 5: Human-in-the-Loop Review Workspace State
  const [localReviewStatus, setLocalReviewStatus] = useState<LocalReviewStatus>('PENDING_OCR');
  const [originalOcrFormData, setOriginalOcrFormData] = useState<CandidateFormData | null>(null);
  const [reviewChecklist, setReviewChecklist] = useState<ReviewChecklist>(INITIAL_REVIEW_CHECKLIST);
  const [reviewAcknowledged, setReviewAcknowledged] = useState<boolean>(false);

  // Step 6: MongoDB Persistence & Cryptographic Audit Ledger State
  const [persistenceStatus, setPersistenceStatus] = useState<'IDLE' | 'SAVING' | 'SUCCESS' | 'ERROR'>('IDLE');
  const [persistedData, setPersistedData] = useState<{
    record_id: string;
    survey_type: string;
    mouza: string;
    khatian_number: string;
    dag_number: string;
    audit_block_id: string;
    current_hash: string;
    previous_hash: string;
    timestamp: string;
  } | null>(null);
  const [persistenceError, setPersistenceError] = useState<string | null>(null);
  const [copiedHash, setCopiedHash] = useState<boolean>(false);


  // Query GET /api/v1/ocr/status with honest diagnostic reporting
  const fetchEngineStatus = async (isManualRefresh: boolean = false) => {
    if (isRefreshingStatus && isManualRefresh) return;

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setReadinessState('CHECKING');
    setIsRefreshingStatus(true);
    setStatusMessage(
      language === 'bn'
        ? 'OCR ইঞ্জিনের সার্বিক সক্রিয়তা পরীক্ষা করা হচ্ছে...'
        : 'Checking OCR engine status...'
    );
    setActionHint(null);

    try {
      const response = await apiService.getOcrStatus(controller.signal);
      const es = response?.engine_status;
      setEngineStatus(es || null);

      if (!es || !es.tesseract_available) {
        setReadinessState('UNAVAILABLE');
        setStatusMessage(
          es?.detail || (language === 'bn'
            ? 'Tesseract OCR এক্সিকিউটেবল হোস্ট সিস্টেমে পাওয়া যায়নি।'
            : 'Tesseract OCR executable not found on host.')
        );
        setActionHint(
          language === 'bn'
            ? 'সার্ভারে Tesseract ইঞ্জিন ইনস্টল করুন (docs/OCR_SETUP_GUIDE.md দেখুন)।'
            : 'Install Tesseract OCR on the server (see docs/OCR_SETUP_GUIDE.md).'
        );
      } else if (!es.bengali_language_pack || !es.english_language_pack) {
        setReadinessState('PARTIALLY_AVAILABLE');
        const missing = [];
        if (!es.bengali_language_pack) missing.push(language === 'bn' ? 'বাংলা (ben)' : 'Bengali (ben)');
        if (!es.english_language_pack) missing.push(language === 'bn' ? 'ইংরেজি (eng)' : 'English (eng)');
        setStatusMessage(
          language === 'bn'
            ? `Tesseract প্রস্তুত, কিন্তু প্রয়োজনীয় ভাষা প্যাক অনুপস্থিত: ${missing.join(', ')}`
            : `Tesseract is ready, but missing required language pack(s): ${missing.join(', ')}`
        );
        setActionHint(
          language === 'bn'
            ? 'backend/tessdata/ ফোল্ডারে অনুপস্থিত ভাষা প্যাক (যেমন: ben.traineddata) যুক্ত করুন।'
            : 'Add missing language data (e.g. ben.traineddata) into backend/tessdata/.'
        );
      } else {
        setReadinessState('READY');
        setStatusMessage(
          language === 'bn'
            ? `Tesseract v${es.version || '5.5'} সক্রিয় (বাংলা ও ইংরেজি উভয় ভাষা প্যাক প্রস্তুত)`
            : `Tesseract v${es.version || '5.5'} active (Both Bengali & English packs ready)`
        );
        setActionHint(null);
      }
    } catch (err: any) {
      if (err.name === 'AbortError') return;

      setReadinessState('UNAVAILABLE');
      setEngineStatus(null);
      const isTimeout = err.name === 'TimeoutError' || err.message?.includes('timeout');
      if (isTimeout) {
        setStatusMessage(
          language === 'bn'
            ? 'সার্ভার থেকে স্ট্যাটাস আনতে টাইমআউট হয়েছে (সার্ভার সাড়া দিচ্ছে না)।'
            : 'OCR status check timed out (server did not respond).'
        );
      } else {
        setStatusMessage(
          language === 'bn'
            ? 'ব্যাকএন্ড সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি (অফলাইন বা সংযোগ বিচ্ছিন্ন)।'
            : 'Cannot connect to backend server (offline or unreachable).'
        );
      }
      setActionHint(
        language === 'bn'
          ? 'ব্যাকএন্ড সার্ভার চালু আছে কিনা নিশ্চিত করুন (uvicorn app.main:app at 127.0.0.1:8000)।'
          : 'Ensure the backend server is running (uvicorn app.main:app at 127.0.0.1:8000).'
      );
    } finally {
      setIsRefreshingStatus(false);
    }
  };

  // Smart AI Auto-Fill State
  const [isAiProcessing, setIsAiProcessing] = useState<boolean>(false);
  const [aiSuccessNotice, setAiSuccessNotice] = useState<boolean>(false);

  const handleRunAiAutoFill = async () => {
    if (!selectedFile) {
      setShowUploadPromptModal(true);
      return;
    }

    setIsAiProcessing(true);
    setErrorMessage(null);
    setInfoMessage(null);
    setPersistenceStatus('IDLE');
    setPersistedData(null);
    setPersistenceError(null);

    try {
      const res = await apiService.testGeminiOcr(selectedFile);

      if (res.status === 'API_KEY_MISSING') {
        setErrorMessage(
          res.error || (language === 'bn'
            ? 'AI ইঞ্জিন কনফিগার করা নেই। backend/.env ফাইলে GEMINI_API_KEY সক্রিয় করুন।'
            : 'AI Engine not configured. Please set GEMINI_API_KEY in backend/.env.')
        );
        return;
      }

      if (res.status === 'FAILED' || res.status === 'MALFORMED_OUTPUT') {
        setErrorMessage(
          res.error || (language === 'bn'
            ? 'AI দিয়ে খতিয়ানের তথ্য পড়া যায়নি। সাধারণ OCR দিয়ে চেষ্টা করুন।'
            : 'AI extraction could not read document. Please try standard OCR.')
        );
        return;
      }

      // Map structured candidate fields safely using pure mapper
      const mappingResult = mapOcrFieldsToForm(res.extracted_fields, formData);

      // Ensure record_id is generated if not extracted
      if (!mappingResult.formData.record_id) {
        const survey = mappingResult.formData.survey_type || 'RS';
        mappingResult.formData.record_id = `REC-${survey}-AI-${Date.now().toString().slice(-4)}`;
        mappingResult.autoFilledFields.record_id = true;
        mappingResult.populatedCount++;
      }

      setFormData(mappingResult.formData);
      // Preserve immutable snapshot of original AI extraction for audit comparison
      setOriginalOcrFormData({ ...mappingResult.formData });
      setAutoFilledFields(mappingResult.autoFilledFields);
      setAutoFillStats({ count: mappingResult.populatedCount, total: mappingResult.totalFieldsCount });

      // Calculate confidence and completion
      const confidence =
        res.confidence_assessment === 'high' ? 0.95 :
        res.confidence_assessment === 'medium' ? 0.85 : 0.75;

      setConfidenceScore(confidence);
      setDocHash(res.sha256_hash || null);
      setRawOcrText(res.ocr_raw_text || '');
      setOcrMode('AI_VISION_AUTOFILL');
      setIsSynthetic(false);
      setEngineInfo({
        engine: 'Vision AI',
        model: res.model_used || 'Smart AI Vision',
        execution_time_ms: res.execution_time_ms
      });
      setPreprocessingInfo(null);
      setOcrCompleted(true);

      // Initialize Human-in-the-Loop review workspace
      setLocalReviewStatus('NEEDS_REVIEW');
      setReviewChecklist(INITIAL_REVIEW_CHECKLIST);
      setReviewAcknowledged(false);

      // Trigger beautiful visual confirmation
      setAiSuccessNotice(true);
      setTimeout(() => setAiSuccessNotice(false), 7000);

      // Smooth scroll to the candidate form on mobile/desktop
      const formEl = document.getElementById('candidate-review-form');
      if (formEl) {
        formEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

    } catch (err: any) {
      setErrorMessage(
        err.message || (language === 'bn'
          ? 'AI অটো-ফিল অনুরোধটি সম্পন্ন করা যায়নি। সার্ভার সংযোগ পরীক্ষা করুন।'
          : 'AI auto-fill request failed. Please check server connection.')
      );
    } finally {
      setIsAiProcessing(false);
    }
  };

  const getAutoFilledBadgeText = () => {
    if (isAiMode) {
      return language === 'bn' ? 'AI পূরণকৃত' : 'AI Auto-filled';
    }
    return language === 'bn' ? 'OCR পূরণকৃত' : 'OCR Auto-filled';
  };

  const getOriginalValueLabel = () => {
    if (isAiMode) {
      return language === 'bn' ? 'মূল AI:' : 'Raw AI:';
    }
    return t.reviewOriginalOcrValue;
  };

  useEffect(() => {
    fetchEngineStatus();

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // Separate effect for previewUrl cleanup
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);


  // Handle local file selection with client validation
  const handleFileChange = (file: File | null) => {
    if (!file) return;

    // Validate MIME / extension
    const validExtensions = ['image/jpeg', 'image/jpg', 'image/png'];
    const hasValidExt = /\.(jpe?g|png)$/i.test(file.name);
    if (!validExtensions.includes(file.type) && !hasValidExt) {
      setErrorMessage(
        language === 'bn'
          ? 'শুধুমাত্র JPG, JPEG বা PNG ফরম্যাটের ছবি আপলোড করা যাবে।'
          : 'Only JPG, JPEG, and PNG image files are supported.'
      );
      return;
    }

    // Validate size (<= 10MB)
    const MAX_SIZE = 10 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      setErrorMessage(
        language === 'bn'
          ? 'ফাইলের আকার ১০ মেগাবাইট (10MB)-এর বেশি হতে পারবে না।'
          : 'File size must not exceed 10 megabytes (10MB).'
      );
      return;
    }

    // Reset previous preview URL if any
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    const objectUrl = URL.createObjectURL(file);
    setSelectedFile(file);
    setPreviewUrl(objectUrl);
    setErrorMessage(null);
    setOcrCompleted(false);
  };

  const handleClearFile = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setOcrCompleted(false);
    setErrorMessage(null);
    setPersistenceStatus('IDLE');
    setPersistedData(null);
    setPersistenceError(null);
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  // Real OCR Processing Handler (Connects to backend POST /api/v1/ocr/process)
  const handleRunOcr = async () => {
    if (!selectedFile) {
      setShowUploadPromptModal(true);
      return;
    }

    setIsProcessing(true);
    setErrorMessage(null);
    setInfoMessage(null);
    setPersistenceStatus('IDLE');
    setPersistedData(null);
    setPersistenceError(null);

    try {
      const response: OCRResponse = await apiService.processOcr(selectedFile);

      setOcrCompleted(true);
      setRawOcrText(response.ocr_raw_text || '');
      setConfidenceScore(response.confidence_score ?? 0);
      setDocHash(response.sha256_hash);
      setOcrMode(response.ocr_mode);
      setIsSynthetic(response.is_synthetic);
      setEngineInfo(response.engine_info || null);
      setPreprocessingInfo(response.preprocessing || null);

      if (response.status === 'DEPENDENCY_UNAVAILABLE') {
        setErrorMessage(
          response.error || (language === 'bn'
            ? 'সিস্টেমে Tesseract OCR বাইনারি বা বাংলা ভাষা প্যাক পাওয়া যায়নি। (docs/OCR_SETUP_GUIDE.md দেখুন)'
            : 'Tesseract OCR engine or Bengali pack unavailable on host. See docs/OCR_SETUP_GUIDE.md.')
        );
      } else if (response.status === 'OCR_FAILED') {
        setErrorMessage(
          response.error || (language === 'bn'
            ? 'OCR প্রসেসিং সম্পন্ন করা যায়নি। অনুগ্রহ করে আরও স্পষ্ট ছবি দিয়ে চেষ্টা করুন।'
            : 'OCR processing failed. Please try again with a clearer document scan.')
        );
      } else {
        // Step 4: Map extracted fields safely using pure mapper
        const mappingResult = mapOcrFieldsToForm(response.extracted_fields, formData);
        setFormData(mappingResult.formData);
        // Step 5: Preserve immutable snapshot of original OCR extraction for comparison
        setOriginalOcrFormData({ ...mappingResult.formData });
        setAutoFilledFields(mappingResult.autoFilledFields);
        setAutoFillStats({ count: mappingResult.populatedCount, total: mappingResult.totalFieldsCount });

        // Step 5: Initialize Human-in-the-Loop review state to NEEDS_REVIEW
        setLocalReviewStatus('NEEDS_REVIEW');
        setReviewChecklist(INITIAL_REVIEW_CHECKLIST);
        setReviewAcknowledged(false);

        if (!mappingResult.hasExtractedFields) {
          setInfoMessage(
            language === 'bn'
              ? 'স্ক্যান করা নথি থেকে কোনো সুনির্দিষ্ট ফিল্ড আলাদা করা যায়নি। অনুগ্রহ করে স্ক্যান কপি দেখে ফর্মটি ম্যানুয়ালি পূরণ করুন।'
              : 'No structured candidate fields could be parsed. Please manually enter details below from the scan.'
          );
        } else {
          setInfoMessage(null);
        }
      }
    } catch (err: any) {
      console.error('OCR processing error:', err);
      setErrorMessage(
        err.message || (language === 'bn'
          ? 'OCR প্রসেসিং সম্পন্ন করা যায়নি। ব্যাকএন্ড সার্ভার চালু আছে কিনা নিশ্চিত করুন।'
          : 'OCR processing failed. Please ensure backend server is reachable.')
      );
    } finally {
      setIsProcessing(false);
    }
  };

  // Step 5: Field change handler that tracks manual corrections and updates review state
  const handleFieldChange = (fieldKey: keyof CandidateFormData, value: string) => {
    setFormData(prev => ({ ...prev, [fieldKey]: value }));
    if (localReviewStatus === 'NEEDS_REVIEW' || localReviewStatus === 'USER_CONFIRMED') {
      setLocalReviewStatus('IN_REVIEW');
    }
    if (persistenceStatus === 'SUCCESS') {
      setPersistenceStatus('IDLE');
      setPersistedData(null);
    }
  };

  // Step 5: Checklist toggle handler
  const handleToggleChecklist = (key: ReviewChecklistKey) => {
    setReviewChecklist(prev => ({
      ...prev,
      [key]: !prev[key],
    }));
    if (localReviewStatus === 'NEEDS_REVIEW') {
      setLocalReviewStatus('IN_REVIEW');
    }
  };

  // Step 5: Verify all checklist items
  const handleVerifyAllChecklist = () => {
    setReviewChecklist({
      survey_type: true,
      khatian_number: true,
      dag_number: true,
      mouza: true,
      jl_number: true,
      land_area: true,
      owner_name: true,
      owner_nid: true,
    });
    if (localReviewStatus === 'NEEDS_REVIEW') {
      setLocalReviewStatus('IN_REVIEW');
    }
  };

  // Step 5: Confirm Human Review
  const handleConfirmHumanReview = () => {
    const { canConfirm } = canConfirmReview(reviewChecklist, reviewAcknowledged);
    if (!canConfirm) return;

    setLocalReviewStatus('USER_CONFIRMED');
  };

  // Step 6: Persist reviewed record into MongoDB and establish audit ledger block
  const handleSaveToRegistry = async () => {
    if (localReviewStatus !== 'USER_CONFIRMED') {
      return;
    }
    if (persistenceStatus === 'SAVING') {
      return; // Prevent duplicate requests while in progress
    }

    setPersistenceStatus('SAVING');
    setPersistenceError(null);

    try {
      const payload: LandRecordCreatePayload = {
        record_id: formData.record_id?.trim() || undefined,
        survey_type: formData.survey_type || 'RS',
        district: formData.district || 'ঢাকা',
        upazila: formData.upazila || 'সাভার',
        mouza: formData.mouza || 'বিরুলিয়া',
        jl_number: String(formData.jl_number || '42'),
        khatian_number: String(formData.khatian_number || '512'),
        dag_number: String(formData.dag_number || '502'),
        land_type: formData.land_type || 'নাল',
        land_area: Number(formData.land_area) || 1.0,
        unit: 'decimal',
        owner_name: formData.owner_name || 'মালিক',
        owner_nid: formData.owner_nid || 'SYNTH-NID-1980010101',
        review_status: 'USER_CONFIRMED',
        source_doc_hash: docHash || undefined,
        ocr_confidence: confidenceScore ?? undefined,
        co_owners: formData.co_owners && formData.co_owners.length > 0
          ? formData.co_owners.map(c => ({
              name: c.name.trim(),
              share: parseFloat(c.share) || 1.0,
              relation: c.relation || 'শরিক',
              father_name: c.father_name?.trim() || undefined,
              nid: c.nid?.trim() || undefined
            }))
          : undefined,
        dag_numbers: formData.dag_numbers && formData.dag_numbers.length > 0 ? formData.dag_numbers : undefined,
      };

      const res = await apiService.createLandRecord(payload);

      setPersistedData({
        record_id: res.record.record_id,
        survey_type: res.record.survey_type,
        mouza: res.record.mouza,
        khatian_number: res.record.khatian_number,
        dag_number: res.record.dag_number,
        audit_block_id: res.audit_entry.record_id,
        current_hash: res.audit_entry.current_hash,
        previous_hash: res.audit_entry.previous_hash,
        timestamp: res.audit_entry.timestamp,
      });
      setPersistenceStatus('SUCCESS');
    } catch (err: any) {
      setPersistenceError(
        err.message || (language === 'bn'
          ? 'ডাটাবেজে সংরক্ষণ ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।'
          : 'Failed to persist record to database. Please retry.')
      );
      setPersistenceStatus('ERROR');
    }
  };

  const handleResetWorkspace = () => {
    setPersistenceStatus('IDLE');
    setPersistedData(null);
    setPersistenceError(null);
    setLocalReviewStatus('PENDING_OCR');
    setOcrCompleted(false);
    setRawOcrText('');
    setDocHash(null);
    setConfidenceScore(null);
    handleClearFile();
    setFormData(INITIAL_CANDIDATE_FORM);
    setOriginalOcrFormData(null);
    setReviewChecklist(INITIAL_REVIEW_CHECKLIST);
    setReviewAcknowledged(false);
  };


  // Step 5: Computed Review Workspace Values
  const validationFlags = ocrCompleted ? validateCandidateFields(formData) : [];
  const { modificationMap, modifiedCount } = computeFieldModifications(
    formData,
    originalOcrFormData,
    autoFilledFields
  );
  const { canConfirm, missingChecks } = canConfirmReview(reviewChecklist, reviewAcknowledged);

  // Format confidence score for display
  const formattedConfidence = confidenceScore !== null
    ? (confidenceScore <= 1.0 ? (confidenceScore * 100).toFixed(1) : Number(confidenceScore).toFixed(1))
    : null;


  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="border-b border-gov-border pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-gov-primary-light text-gov-primary font-bold">
              {language === 'bn' ? 'ভূমি রেকর্ড ডিজিটাইজেশন মডিউল' : 'Land Record Digitization Module'}
            </span>
            <Badge variant="info" size="sm">{language === 'bn' ? 'বাংলা OCR ও প্রশাসনিক যাচাই' : 'Bangla OCR & Official Review'}</Badge>
          </div>
          <h1 className="text-2xl font-bold text-gov-text mt-1">{t.p1Title}</h1>
          <p className="text-sm text-gov-muted">{t.p1Subtitle}</p>
        </div>

        {/* Integrity Notice */}
        <div className="text-xs bg-gov-surface border border-gov-border px-3.5 py-2.5 rounded-xl text-gov-muted max-w-sm shadow-2xs">
          <p className="font-semibold text-gov-primary flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{language === 'bn' ? 'প্রশাসনিক যাচাই ও নির্ভুলতা মান' : 'Dual Verification Standard'}</span>
          </p>
          <p className="text-[11px] mt-0.5 leading-relaxed">
            {language === 'bn'
              ? 'স্বয়ংক্রিয়ভাবে পঠিত তথ্য সংশ্লিষ্ট কর্মকর্তা কর্তৃক মূল স্ক্যানের সাথে যাচাই করার পর চূড়ান্ত সরকারি ডাটাবেজে অন্তর্ভুক্ত হয়।'
              : 'Machine-extracted fields must be visually inspected and confirmed against original physical scan before permanent entry.'}
          </p>
        </div>
      </div>

      {/* Citizen Advisory Notice */}
      {isCitizen && (
        <div className="bg-[#FEF5EA] border border-[#D4AF37]/50 rounded-xl p-4 text-xs text-[#9C5103] flex items-start gap-3 shadow-xs">
          <AlertTriangle className="w-5 h-5 text-[#9C5103] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-bold text-sm text-[#783E02]">
              {language === 'bn' ? 'নাগরিক সেবা নির্দেশিকা: অফিসিয়াল ডিজিটাইজেশন ডেক্স' : 'Notice: Official Digitization Desk'}
            </h4>
            <p className="leading-relaxed">
              {language === 'bn'
                ? 'এই মডিউলটি মূলত ইউনিয়ন ভূমি সহকারী কর্মকর্তা ও রাজস্ব রেকর্ড কিপারদের জন্য নির্ধারিত। একজন সাধারণ নাগরিক হিসেবে আপনি অনলাইনে নতুন নামজারি আবেদন করার সময় আপনার দলিল বা পর্চার স্ক্যান কপি সরাসরি আপলোড করতে পারবেন।'
                : 'This module is restricted to Land Officers for official record intake. As a citizen, you can attach scans during your e-Mutation submission.'}
            </p>
            <Link
              to="/mutation"
              className="inline-flex items-center gap-1 font-bold text-[#0B4D2C] hover:underline pt-1"
            >
              <span>{language === 'bn' ? 'আমার নামজারি আবেদন পেজে যান ➔' : 'Go to Mutation Application ➔'}</span>
            </Link>
          </div>
        </div>
      )}

      {/* Step 3: OCR Engine Health & Status Indicator */}
      <div
        className={`p-3.5 rounded-xl border transition-all ${
          readinessState === 'READY'
            ? 'border-emerald-200 bg-emerald-50/50 shadow-2xs'
            : readinessState === 'PARTIALLY_AVAILABLE'
            ? 'border-amber-200 bg-amber-50/50 shadow-2xs'
            : readinessState === 'UNAVAILABLE'
            ? 'border-rose-200 bg-rose-50/50 shadow-2xs'
            : 'border-gov-border bg-gov-surface shadow-2xs'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Status Title & Badge */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Visual Indicator Dot / Icon */}
            {readinessState === 'CHECKING' ? (
              <RotateCw className="w-4 h-4 text-gov-primary animate-spin" />
            ) : readinessState === 'READY' ? (
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-600"></span>
              </span>
            ) : readinessState === 'PARTIALLY_AVAILABLE' ? (
              <AlertTriangle className="w-4 h-4 text-amber-600" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600" />
            )}

            <span className="text-xs font-bold text-gov-text">
              {language === 'bn' ? 'OCR ইঞ্জিন স্ট্যাটাস:' : 'OCR Engine Status:'}
            </span>

            <Badge
              variant={
                readinessState === 'READY'
                  ? 'success'
                  : readinessState === 'PARTIALLY_AVAILABLE'
                  ? 'warning'
                  : readinessState === 'UNAVAILABLE'
                  ? 'danger'
                  : 'info'
              }
              size="sm"
            >
              {readinessState === 'READY'
                ? t.ocrEngineReady
                : readinessState === 'PARTIALLY_AVAILABLE'
                ? t.ocrEnginePartial
                : readinessState === 'UNAVAILABLE'
                ? t.ocrEngineUnavailable
                : t.ocrEngineChecking}
            </Badge>

            {/* Version & Language Data Availability Pills */}
            {engineStatus && (
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                {engineStatus.version && (
                  <span className="px-2 py-0.5 rounded-md font-mono bg-gov-surface border border-gov-border text-gov-text font-semibold">
                    v{engineStatus.version}
                  </span>
                )}
                <span
                  className={`px-2 py-0.5 rounded-md font-mono flex items-center gap-1 text-[11px] font-semibold ${
                    engineStatus.bengali_language_pack
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-rose-100 text-rose-800 border border-rose-300'
                  }`}
                  title={engineStatus.bengali_language_pack ? 'Bengali language pack installed' : 'Bengali language pack missing'}
                >
                  {engineStatus.bengali_language_pack ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                  {t.ocrLangBen}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-md font-mono flex items-center gap-1 text-[11px] font-semibold ${
                    engineStatus.english_language_pack
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-rose-100 text-rose-800 border border-rose-300'
                  }`}
                  title={engineStatus.english_language_pack ? 'English language pack installed' : 'English language pack missing'}
                >
                  {engineStatus.english_language_pack ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                  {t.ocrLangEng}
                </span>
                {engineStatus.opencv_available && (
                  <span className="px-2 py-0.5 rounded-md font-mono bg-gov-surface border border-gov-border text-gov-muted text-[11px]">
                    OpenCV Otsu
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Refresh Action Button */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => fetchEngineStatus(true)}
              disabled={isRefreshingStatus}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-gov-border bg-gov-surface hover:bg-gov-bg text-gov-text disabled:opacity-50 transition-all shadow-2xs"
              title={t.ocrRefreshStatus}
            >
              <RotateCw className={`w-3.5 h-3.5 text-gov-primary ${isRefreshingStatus ? 'animate-spin' : ''}`} />
              <span>{t.ocrRefreshStatus}</span>
            </button>
          </div>
        </div>

        {/* Diagnostic / Action Hint Bar */}
        {statusMessage && (
          <div className="mt-2.5 pt-2 border-t border-gov-border/50 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
            <p
              className={`text-[11px] leading-relaxed ${
                readinessState === 'READY'
                  ? 'text-emerald-800'
                  : readinessState === 'PARTIALLY_AVAILABLE'
                  ? 'text-amber-800'
                  : readinessState === 'UNAVAILABLE'
                  ? 'text-rose-800'
                  : 'text-gov-muted'
              }`}
            >
              {statusMessage}
            </p>
            {actionHint && (
              <p className="text-[11px] font-medium text-gov-muted bg-white/70 px-2 py-0.5 rounded border border-gov-border/50">
                <span className="font-semibold text-gov-primary">{language === 'bn' ? 'পরামর্শ:' : 'Action:'}</span> {actionHint}
              </p>
            )}
          </div>
        )}
      </div>


      {/* Error / Alert Message Banner */}
      {errorMessage && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-3.5 text-xs text-rose-800 flex items-start gap-2.5 shadow-2xs">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold">{language === 'bn' ? 'সতর্কতা / ত্রুটি:' : 'Notice / Error:'}</p>
            <p className="mt-0.5 leading-relaxed">{errorMessage}</p>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="text-rose-500 hover:text-rose-700 p-0.5 rounded"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Upload & Sample Selector Card */}
      <Card title={t.uploadBoxTitle} subtitle={t.uploadBoxHint}>
        <div className="space-y-4">
          {/* Real File Drag & Drop Upload Zone */}
          <div>
            <label className="text-xs font-semibold text-gov-text block mb-2">
              {language === 'bn' ? 'খতিয়ান বা দলিলের স্ক্যান কপি নির্বাচন করুন' : 'Select Scanned Land Document / Porcha'}
            </label>
            <input
              type="file"
              ref={fileInputRef}
              onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
              accept="image/png,image/jpeg,image/jpg"
              className="hidden"
            />

            {!selectedFile ? (
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
                  isDragOver
                    ? 'border-gov-primary bg-gov-primary-light/30 ring-2 ring-gov-primary/30'
                    : 'border-gov-border hover:border-gov-primary hover:bg-gov-surface/70'
                }`}
              >
                <div className="flex flex-col items-center justify-center gap-1.5">
                  <div className="w-10 h-10 rounded-full bg-gov-primary-light text-gov-primary flex items-center justify-center">
                    <UploadCloud className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-gov-primary hover:underline">
                      {language === 'bn' ? 'ফাইল নির্বাচন করতে ক্লিক করুন' : 'Click to browse files'}
                    </span>
                    <span className="text-xs text-gov-muted">
                      {language === 'bn' ? ' অথবা এখানে ড্র্যাগ করে এনে ছাড়ুন' : ' or drag and drop here'}
                    </span>
                  </div>
                  <p className="text-[11px] text-gov-muted">
                    {language === 'bn' ? 'সমর্থিত ফরম্যাট: JPG, JPEG, PNG (সর্বোচ্চ ১০ মেগাবাইট)' : 'Supported: JPG, JPEG, PNG (max 10MB)'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="border border-emerald-300 bg-emerald-50/60 rounded-xl p-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <FileImage className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-emerald-950 truncate">{selectedFile.name}</p>
                    <p className="text-[11px] text-emerald-700">
                      {(selectedFile.size / 1024).toFixed(1)} KB • {selectedFile.type || 'image/jpeg'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="success" size="sm">
                    {language === 'bn' ? 'ছবি প্রস্তুত' : 'File Ready'}
                  </Badge>
                  <button
                    type="button"
                    onClick={handleClearFile}
                    className="p-1 rounded-md text-emerald-700 hover:bg-emerald-100 transition-colors"
                    title={language === 'bn' ? 'ফাইল সরান' : 'Remove file'}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Action Trigger */}
          <div className="pt-2 flex flex-wrap items-center gap-3">
            {/* Primary: Smart AI Auto-Fill */}
            <button
              type="button"
              onClick={handleRunAiAutoFill}
              disabled={isAiProcessing || isProcessing}
              className={`relative group overflow-hidden inline-flex items-center gap-2.5 px-6 py-2.5 text-white text-sm font-semibold rounded-lg shadow-md transition-all active:scale-[0.98] ring-2 ring-emerald-500/25 ${
                isAiProcessing
                  ? 'bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-800 cursor-wait shadow-inner opacity-100'
                  : 'bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-700 hover:to-teal-800 hover:shadow-lg disabled:opacity-50'
              }`}
            >
              {isAiProcessing ? (
                <>
                  <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent animate-scan-glow pointer-events-none" />
                  <RotateCw className="w-4 h-4 animate-spin text-emerald-200 shrink-0" />
                  <span className="font-semibold text-emerald-50 tracking-wide">
                    {language === 'bn' ? 'AI দিয়ে খতিয়ান বিশ্লেষণ ও অটো-ফিল হচ্ছে...' : 'AI Scanning & Auto-filling Form...'}
                  </span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300 transition-transform group-hover:scale-110" />
                  <span>{language === 'bn' ? 'স্মার্ট AI দিয়ে অটো-ফিল করুন' : 'Smart AI Auto-Fill'}</span>
                </>
              )}
            </button>

            {/* Secondary: Standard OpenCV + Tesseract OCR */}
            <button
              type="button"
              onClick={handleRunOcr}
              disabled={isProcessing || isAiProcessing}
              className={`group relative inline-flex items-center gap-2.5 px-5 py-2.5 bg-white hover:bg-emerald-50/50 active:bg-emerald-100/60 border-2 border-slate-300 hover:border-emerald-600 text-slate-700 hover:text-emerald-900 text-sm font-semibold rounded-lg shadow-sm hover:shadow-md active:scale-[0.98] transition-all duration-150 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
                isProcessing ? 'cursor-wait bg-slate-50 border-emerald-400' : ''
              }`}
            >
              {isProcessing ? (
                <>
                  <RotateCw className="w-4 h-4 animate-spin text-emerald-600 shrink-0" />
                  <span className="font-semibold text-slate-700">
                    {language === 'bn' ? 'OpenCV ও Tesseract প্রসেস হচ্ছে...' : 'Processing OpenCV & OCR...'}
                  </span>
                </>
              ) : (
                <>
                  <span className="w-6 h-6 rounded-md bg-emerald-50 group-hover:bg-emerald-100 border border-emerald-200/80 flex items-center justify-center text-emerald-700 group-hover:text-emerald-800 transition-colors shrink-0">
                    <Cpu className="w-3.5 h-3.5 transition-transform group-hover:scale-110" />
                  </span>
                  <span className="tracking-tight">
                    {language === 'bn' ? 'স্ট্যান্ডার্ড OCR (Tesseract)' : 'Standard OCR (Tesseract)'}
                  </span>
                </>
              )}
            </button>

            {ocrCompleted && (
              <div className="flex flex-wrap items-center gap-2">
                <span className={`text-xs px-2.5 py-1 rounded-lg border font-semibold flex items-center gap-1.5 ${
                  (confidenceScore ?? 0) >= 0.7 || (confidenceScore ?? 0) >= 70
                    ? 'text-emerald-800 bg-emerald-50 border-emerald-200'
                    : 'text-amber-800 bg-amber-50 border-amber-200'
                }`}>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>
                    {language === 'bn'
                      ? (ocrMode === 'AI_VISION_AUTOFILL'
                          ? `AI স্ক্যান সফল (${formattedConfidence}% কনফিডেন্স)`
                          : `OCR সম্পন্ন (${formattedConfidence}% কনফিডেন্স)`)
                      : (ocrMode === 'AI_VISION_AUTOFILL'
                          ? `AI Vision Completed (${formattedConfidence}% Confidence)`
                          : `OCR Completed (${formattedConfidence}% Confidence)`)}
                  </span>
                </span>
                <Badge variant={isSynthetic ? "warning" : "success"} size="sm">
                  {isSynthetic
                    ? (language === 'bn' ? "প্রমিত নমুনা নথি" : "Standardized Sample Form")
                    : ocrMode === 'AI_VISION_AUTOFILL'
                    ? (language === 'bn' ? "✨ AI ভিশন ভেরিফাইড" : "✨ AI Vision Verified")
                    : (language === 'bn' ? "অফিসিয়াল OCR প্রসেসড" : "Official OCR Processed")}
                </Badge>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Side-by-Side Review Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Panel: Document Preview & Raw OCR */}
        <div className="space-y-4">
          <Card
            title={language === 'bn' ? 'ডকুমেন্ট প্রিভিউ (OpenCV প্রসেসড)' : 'Document Scan Preview (OpenCV Enhanced)'}
            action={
              ocrCompleted && (
                <Badge variant={isSynthetic ? "warning" : "success"} size="sm">
                  {isSynthetic ? "DEMO PREVIEW" : "REAL SCAN PREVIEW"}
                </Badge>
              )
            }
          >
            <div className="relative border border-gov-border rounded-lg bg-gray-50 overflow-hidden flex flex-col items-center justify-center p-4 min-h-[260px]">
              {previewUrl ? (
                <div className="flex flex-col items-center gap-2 w-full">
                  <img
                    src={previewUrl}
                    alt="Uploaded Land Document"
                    className="max-h-[340px] w-auto max-w-full rounded shadow-xs border border-gray-200 object-contain"
                  />
                  <p className="text-[11px] text-gov-muted">
                    {selectedFile?.name} ({(selectedFile?.size ? selectedFile.size / 1024 : 0).toFixed(1)} KB)
                  </p>
                </div>
              ) : (
                /* Authentic Pre-loaded Sample Mutation Khatian Form Image */
                <div className="flex flex-col items-center gap-2 w-full">
                  <div className="relative max-h-[340px] w-full flex items-center justify-center overflow-hidden rounded-lg bg-white border border-gray-200 shadow-xs">
                    <img
                      src="/images/Blank-Mutation-Khatian-web.webp"
                      alt="Blank Mutation Khatian Sample"
                      className="max-h-[320px] w-auto max-w-full object-contain rounded"
                      loading="eager"
                    />
                    <div className="absolute bottom-2 right-2">
                      <span className="text-[9px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded bg-white/90 text-gov-primary border border-gray-300 shadow-2xs">
                        {language === 'bn' ? 'নমুনা নামজারি খতিয়ান' : 'Sample Mutation Khatian'}
                      </span>
                    </div>
                  </div>
                  <p className="text-[11px] text-gov-muted">
                    {language === 'bn'
                      ? 'নামজারি খতিয়ানের নমুনা স্ক্যান (Blank Mutation Khatian)'
                      : 'Sample Mutation Khatian Standard Form'}
                  </p>
                </div>
              )}
            </div>

            {/* Cryptographic SHA-256 Hash Box */}
            {docHash && (
              <div className="mt-3 p-2.5 bg-gov-surface border border-gov-border rounded-lg text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-semibold text-gov-primary text-[11px]">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>
                    {language === 'bn' ? 'ডকুমেন্টের ডিজিটাল ফিঙ্গারপ্রিন্ট (SHA-256):' : 'Document Digital Fingerprint (SHA-256):'}
                  </span>
                </div>
                <p className="font-mono text-[10px] break-all text-gov-text bg-gov-bg p-1.5 rounded border border-gov-border/60">
                  {docHash}
                </p>
              </div>
            )}
          </Card>

          {/* Optical OCR Output Container */}
          <Card
            title={
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-gov-primary" />
                <span>
                  {isAiMode
                    ? (language === 'bn' ? 'AI ভিশন পাঠোদ্ধার বিবরণী' : 'AI Vision Extracted Stream')
                    : t.ocrRawHeader}
                </span>
              </div>
            }
            subtitle={
              language === 'bn'
                ? 'স্ক্যানকৃত মূল নথি থেকে অপটিক্যাল ইঞ্জিন দ্বারা পঠিত লাইভ টেক্সট'
                : 'Direct optical text stream recognized from the uploaded physical document scan'
            }
          >
            {ocrCompleted ? (
              <pre className="p-4 bg-gov-bg border border-gov-border rounded-lg font-mono text-xs text-gov-text leading-relaxed whitespace-pre-wrap overflow-x-auto max-h-64 shadow-inner">
                {rawOcrText || (language === 'bn' ? 'নথিতে কোনো পাঠযোগ্য টেক্সট শনাক্ত করা সম্ভব হয়নি।' : 'No readable text could be recognized from the scan.')}
              </pre>
            ) : (
              <div className="p-6 bg-gov-bg/60 border border-dashed border-gov-border rounded-xl text-center flex flex-col items-center justify-center gap-2">
                <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center shadow-2xs">
                  <FileText className="w-5 h-5 text-emerald-600" />
                </div>
                <p className="text-xs font-semibold text-gov-text">
                  {language === 'bn'
                    ? 'নথির টেক্সট প্রিভিউ এখনও তৈরি হয়নি'
                    : 'Document Text Preview Awaiting Scan'}
                </p>
                <p className="text-[11px] text-gov-muted max-w-md leading-relaxed">
                  {language === 'bn'
                    ? 'নথি আপলোড করে ওপরে "স্মার্ট AI দিয়ে অটো-ফিল করুন" বা "স্ট্যান্ডার্ড OCR" বাটনে ক্লিক করুন। অপটিক্যাল ইঞ্জিন দ্বারা পঠিত সম্পূর্ণ টেক্সট এখানে প্রদর্শিত হবে।'
                    : 'Upload a document scan and click "Smart AI Auto-Fill" or "Standard OCR" above to extract and stream recognized Bengali text here.'}
                </p>
              </div>
            )}

            {/* OCR Statistics and Preprocessing Pipeline Footer */}
            {ocrCompleted && (engineInfo || preprocessingInfo) && (
              <div className="mt-3 pt-2.5 border-t border-gov-border text-[11px] text-gov-muted flex flex-wrap items-center justify-between gap-2">
                {engineInfo?.engine && (
                  <span>ইঞ্জিন: <strong className="text-gov-text">{engineInfo.engine}</strong> {engineInfo.tesseract_version ? `v${engineInfo.tesseract_version}` : ''}</span>
                )}
                {engineInfo?.languages_used && (
                  <span>ভাষা: <strong className="text-gov-text">{engineInfo.languages_used}</strong></span>
                )}
                {engineInfo?.total_words_evaluated !== undefined && (
                  <span>শব্দ গণনা: <strong className="text-gov-text">{engineInfo.total_words_evaluated} টি</strong></span>
                )}
                {preprocessingInfo?.engine && (
                  <span>প্রিপ্রসেসিং: <strong className="text-gov-text">OpenCV Otsu</strong></span>
                )}
              </div>
            )}
          </Card>



          {/* Step 5 Comparison Table: Original OCR / AI Extraction vs Current Candidate Data */}
          {ocrCompleted && originalOcrFormData && (
            <Card
              title={
                language === 'bn'
                  ? (isAiMode ? 'মূল AI ও পর্যালোচিত তথ্যের নিরীক্ষা' : 'মূল OCR ও পর্যালোচিত তথ্যের নিরীক্ষা')
                  : (isAiMode ? 'Original AI vs Verified Record Audit' : 'Original OCR vs Verified Record Audit')
              }
              subtitle={
                language === 'bn'
                  ? 'স্বয়ংক্রিয়ভাবে পঠিত তথ্যের সাথে পর্যালোচিত তথ্যের তুলনামূলক নিরীক্ষা'
                  : 'Side-by-side audit of machine-extracted text against officially verified field values'
              }
              action={
                modifiedCount > 0 ? (
                  <Badge variant="info" size="sm">
                    <Edit3 className="w-3 h-3" />
                    <span>{language === 'bn' ? `${modifiedCount} টি ফিল্ড সংশোধিত` : `${modifiedCount} modified`}</span>
                  </Badge>
                ) : (
                  <Badge variant="success" size="sm">
                    <span>{language === 'bn' ? 'অপরিবর্তিত' : 'Unmodified'}</span>
                  </Badge>
                )
              }
            >
              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gov-border text-gov-muted text-[11px]">
                      <th className="pb-2 font-semibold">ফিল্ড (Field)</th>
                      <th className="pb-2 font-semibold">
                        {language === 'bn'
                          ? (isAiMode ? 'মূল AI পাঠোদ্ধার' : 'মূল OCR পাঠোদ্ধার')
                          : (isAiMode ? 'Original AI Reading' : 'Original OCR Reading')}
                      </th>
                      <th className="pb-2 font-semibold">বর্তমান মান (Candidate)</th>
                      <th className="pb-2 font-semibold text-right">স্ট্যাটাস</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gov-border/60">
                    {[
                      { key: 'survey_type', label: t.fieldSurveyType },
                      { key: 'khatian_number', label: t.fieldKhatianNo },
                      { key: 'dag_number', label: t.fieldDagNo },
                      { key: 'mouza', label: t.fieldMouza },
                      { key: 'jl_number', label: t.fieldJlNo },
                      { key: 'land_area', label: t.fieldLandArea },
                      { key: 'owner_name', label: t.fieldOwnerName },
                      { key: 'father_name', label: t.fieldFatherName },
                      { key: 'owner_nid', label: t.fieldOwnerNid },
                    ].map(({ key, label }) => {
                      const mod = modificationMap[key as CandidateScalarKey];
                      const origRaw = originalOcrFormData ? (originalOcrFormData as any)[key] : '';
                      const currRaw = (formData as any)[key];
                      const orig = typeof origRaw === 'string' ? origRaw : '';
                      const curr = typeof currRaw === 'string' ? currRaw : '';
                      return (
                        <tr key={key} className={mod?.isModified ? 'bg-blue-50/50' : ''}>
                          <td className="py-2 text-gov-text font-medium">{label}</td>
                          <td className="py-2 text-gov-muted font-mono text-[11px]">
                            {orig || <span className="italic text-gray-400 font-sans">{language === 'bn' ? '(অনুপস্থিত)' : '(Missing)'}</span>}
                          </td>
                          <td className="py-2 text-gov-text font-bold">
                            {curr || <span className="text-amber-600 font-normal italic font-sans">{language === 'bn' ? '(ফাঁকা)' : '(Empty)'}</span>}
                          </td>
                          <td className="py-2 text-right">
                            {mod?.isModified ? (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 font-medium border border-blue-200">
                                {language === 'bn' ? 'সংশোধিত' : 'Corrected'}
                              </span>
                            ) : mod?.origin === 'OCR' ? (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-medium border border-emerald-200">
                                {language === 'bn' ? (isAiMode ? 'AI অবিকৃত' : 'OCR অবিকৃত') : (isAiMode ? 'AI Original' : 'OCR Original')}
                              </span>
                            ) : (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 font-medium border border-amber-200">
                                {language === 'bn' ? 'ম্যানুয়াল' : 'Manual'}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>


        {/* Right Panel: Human-in-the-Loop Candidate Field Editor & Review Workspace */}
        <div>
          <Card
            title={t.structuredFieldsHeader}
            subtitle={
              language === 'bn'
                ? 'প্রয়োজনে ভুল সংশোধন করুন, চেকলিস্ট যাচাই করুন এবং রিভিউ নিশ্চিত করুন'
                : `Correct ${isAiMode ? 'AI' : 'OCR'} errors, verify checklist, and confirm human review`
            }
            action={
              ocrCompleted ? (
                localReviewStatus === 'USER_CONFIRMED' ? (
                  <Badge variant="success" size="sm">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{t.reviewStatusConfirmed}</span>
                  </Badge>
                ) : localReviewStatus === 'IN_REVIEW' ? (
                  <Badge variant="info" size="sm">
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>{t.reviewStatusInReview}</span>
                  </Badge>
                ) : (
                  <Badge variant="warning" size="sm">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>{t.reviewStatusNeedsReview}</span>
                  </Badge>
                )
              ) : null
            }
          >
            {/* AI Auto-Fill Live Scanner Animation */}
            {isAiProcessing && (
              <div className="relative overflow-hidden p-4 mb-4 rounded-xl border border-emerald-300/80 bg-gradient-to-br from-emerald-50/90 via-teal-50/70 to-emerald-100/40 shadow-xs transition-all">
                {/* Smooth laser shimmer sweep across the banner */}
                <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/45 to-transparent animate-scan-glow pointer-events-none" />

                {/* Animated bottom progress stream */}
                <div className="absolute inset-x-0 bottom-0 h-1 bg-emerald-100/80 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 w-1/3 rounded-full animate-indeterminate" />
                </div>

                <div className="flex items-center gap-3.5 relative z-10">
                  {/* AI Spinner Icon */}
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white flex items-center justify-center shrink-0 shadow-sm shadow-emerald-700/20">
                    <RotateCw className="w-5 h-5 animate-spin text-white" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                        <span>{language === 'bn' ? 'স্মার্ট AI খতিয়ান বিশ্লেষণ করছে...' : 'Smart AI scanning land record...'}</span>
                      </p>
                      <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-100/90 px-2.5 py-0.5 rounded-full border border-emerald-200/90 shrink-0">
                        Vision Processing
                      </span>
                    </div>
                    <p className="text-[11px] text-emerald-800/90 mt-1 leading-relaxed">
                      {language === 'bn'
                        ? 'মৌজা, দাগ, খতিয়ান, মালিকের নাম ও জমির পরিমাণ স্বয়ংক্রিয়ভাবে শনাক্ত ও বিশ্লেষণ করা হচ্ছে...'
                        : 'Auto-detecting and parsing mouza, dag, khatian, owner, and land area into form fields...'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* AI Auto-Fill Success Banner */}
            {aiSuccessNotice && (
              <div className="p-4 mb-4 rounded-xl border-2 border-emerald-500/40 bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 flex items-center justify-between gap-3 shadow-xs animate-fade-in">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Sparkles className="w-5 h-5 text-amber-300" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-emerald-950">
                      {language === 'bn' ? '✨ স্মার্ট AI সফলভাবে ফাঁকা বক্সগুলো পূরণ করেছে!' : '✨ Smart AI successfully auto-filled form fields!'}
                    </p>
                    <p className="text-[11px] text-emerald-700">
                      {language === 'bn'
                        ? 'শনাক্তকৃত তথ্যগুলো নিচের বক্সে বসানো হয়েছে। চূড়ান্ত অনুমোদনের পূর্বে প্রতিটি ফিল্ড যাচাই করুন।'
                        : 'Extracted details populated below. Please verify candidate details before final confirmation.'}
                    </p>
                  </div>
                </div>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 shrink-0">
                  Auto-Filled
                </span>
              </div>
            )}

            <form
              id="candidate-review-form"
              onSubmit={(e) => {
                e.preventDefault();
                handleConfirmHumanReview();
              }}
              className="space-y-4"
            >
              {/* Review Workspace Disclaimers & Status Alert */}
              {ocrCompleted && (
                <div className="space-y-3 mb-4">
                  {/* Status & Confidence Disclaimer */}
                  <div className={`p-3.5 rounded-xl border text-xs flex flex-col gap-2 ${
                    localReviewStatus === 'USER_CONFIRMED'
                      ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950'
                      : 'bg-amber-50/80 border-amber-300 text-amber-950'
                  }`}>
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        {localReviewStatus === 'USER_CONFIRMED' ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                        )}
                        <span className="font-bold text-xs">
                          {language === 'bn' ? 'রিভিউ স্ট্যাটাস:' : 'Review Status:'}{' '}
                          <span className="underline ml-1">
                            {localReviewStatus === 'NEEDS_REVIEW'
                              ? t.reviewStatusNeedsReview
                              : localReviewStatus === 'IN_REVIEW'
                              ? t.reviewStatusInReview
                              : t.reviewStatusConfirmed}
                          </span>
                        </span>
                      </div>
                      {modifiedCount > 0 && (
                        <span className="text-[11px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded font-semibold border border-blue-200">
                          {language === 'bn' ? `${modifiedCount} টি ফিল্ড সংশোধিত` : `${modifiedCount} manually corrected`}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-gov-muted leading-relaxed">
                      {isAiMode
                        ? (language === 'bn'
                            ? 'সতর্কবার্তা: AI কনফিডেন্স স্কোর কেবল পাঠোদ্ধারের সম্ভাব্য নির্ভুলতা নির্দেশ করে; এটি তথ্যের বাস্তব ও আইনি সত্যতা প্রমাণ করে না। মূল স্ক্যানের সাথে প্রতিটি ফিল্ড যাচাই করা আবশ্যক।'
                            : 'Notice: AI confidence score indicates text extraction clarity only; it does not guarantee factual or legal accuracy. Manual cross-verification against original scan is mandatory.')
                        : t.reviewConfidenceDisclaimer}
                    </p>
                    <div className="text-[10px] text-gov-muted/90 italic border-t border-amber-200/60 pt-1.5 flex items-start gap-1">
                      <ShieldCheck className="w-3 h-3 text-amber-700 shrink-0 mt-0.5" />
                      <span>{t.reviewLegalDisclaimer}</span>
                    </div>
                  </div>

                  {/* Validation Warnings / Incomplete Field Flags */}
                  {validationFlags.length > 0 && (
                    <div className="p-3 bg-red-50/90 border border-red-200 rounded-xl text-xs text-red-950 space-y-1.5">
                      <div className="flex items-center gap-1.5 font-bold text-red-800">
                        <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                        <span>{t.reviewFlagAlertsTitle} ({validationFlags.length} টি সতর্কবার্তা)</span>
                      </div>
                      <ul className="list-disc list-inside space-y-1 pl-1 text-[11px] text-red-900">
                        {validationFlags.map((flag, idx) => (
                          <li key={idx}>
                            <strong className="font-semibold">{flag.field}:</strong>{' '}
                            {language === 'bn' ? flag.messageBn : flag.messageEn}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Auto-fill Summary Banner */}
                  {autoFillStats && (
                    <div className={`p-3 rounded-lg border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                      autoFillStats.count > 0
                        ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                        : 'bg-amber-50/70 border-amber-200 text-amber-900'
                    }`}>
                      <div className="flex items-center gap-2">
                        {autoFillStats.count > 0 ? (
                          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                        )}
                        <span className="font-medium">
                          {language === 'bn'
                            ? (autoFillStats.count > 0
                                ? `${autoFillStats.count}/${autoFillStats.total} টি ক্যান্ডিডেট তথ্য ${isAiMode ? 'স্মার্ট AI' : 'OCR'} থেকে স্বয়ংক্রিয়ভাবে পূরণ করা হয়েছে।`
                                : 'নথি থেকে কোনো নির্দিষ্ট ফিল্ড আলাদা করা যায়নি। নিচের ফর্মে ম্যানুয়ালি তথ্য পূরণ করুন।')
                            : (autoFillStats.count > 0
                                ? `${autoFillStats.count} of ${autoFillStats.total} candidate fields auto-filled from ${isAiMode ? 'Smart AI' : 'OCR'}.`
                                : 'No candidate fields could be parsed. Please manually enter details below.')}
                        </span>
                      </div>
                      <span className="text-[10px] font-semibold text-gov-muted whitespace-nowrap bg-white/70 px-2 py-0.5 rounded border border-gov-border/60">
                        {language === 'bn' ? 'সম্পাদনাযোগ্য ক্যান্ডিডেট ড্রাফট' : 'Editable Candidate Draft'}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Informational Message Banner if Extraction Returned No Fields */}
              {infoMessage && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>{infoMessage}</span>
                </div>
              )}

              {/* Row 1: Record ID & Survey Type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1 gap-1">
                    <label className="text-xs font-semibold text-gov-text truncate">{t.fieldRecordId}</label>
                    {ocrCompleted && (
                      modificationMap.record_id?.isModified ? (
                        <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                          <Edit3 className="w-2.5 h-2.5 text-blue-600" />
                          {t.reviewManuallyEdited}
                        </span>
                      ) : autoFilledFields.record_id ? (
                        <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/90 px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                          <Sparkles className="w-2.5 h-2.5 text-emerald-600" />
                          {getAutoFilledBadgeText()}
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium text-amber-700 bg-amber-50 border border-amber-200/90 px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                          <AlertCircle className="w-2.5 h-2.5 text-amber-600" />
                          {language === 'bn' ? 'ম্যানুয়াল ইনপুট' : 'Manual Entry'}
                        </span>
                      )
                    )}
                  </div>
                  <input
                    type="text"
                    value={formData.record_id}
                    onChange={(e) => handleFieldChange('record_id', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gov-surface border border-gov-border rounded-lg font-mono focus:ring-1 focus:ring-gov-primary"
                    placeholder={language === 'bn' ? 'স্বয়ংক্রিয়ভাবে তৈরি হবে' : 'Auto-generated ID'}
                  />
                  {ocrCompleted && modificationMap.record_id?.isModified && (
                    <div className="text-[10px] text-gov-muted mt-1 flex items-center gap-1">
                      <span className="font-semibold text-gray-500">{getOriginalValueLabel()}</span>
                      <span className="font-mono bg-gray-100 px-1 py-0.5 rounded text-gray-700 border border-gray-200">{modificationMap.record_id.originalValue}</span>
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1 gap-1">
                    <label className="text-xs font-semibold text-gov-text truncate">{t.fieldSurveyType}</label>
                    {ocrCompleted && (
                      modificationMap.survey_type?.isModified ? (
                        <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                          <Edit3 className="w-2.5 h-2.5 text-blue-600" />
                          {t.reviewManuallyEdited}
                        </span>
                      ) : autoFilledFields.survey_type ? (
                        <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/90 px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                          <Sparkles className="w-2.5 h-2.5 text-emerald-600" />
                          {getAutoFilledBadgeText()}
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium text-amber-700 bg-amber-50 border border-amber-200/90 px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                          <AlertCircle className="w-2.5 h-2.5 text-amber-600" />
                          {language === 'bn' ? 'ম্যানুয়াল ইনপুট' : 'Manual Entry'}
                        </span>
                      )
                    )}
                  </div>
                  <select
                    value={formData.survey_type}
                    onChange={(e) => handleFieldChange('survey_type', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gov-surface border border-gov-border rounded-lg focus:ring-1 focus:ring-gov-primary"
                  >
                    <option value="CS">CS (Cadastral Survey)</option>
                    <option value="SA">SA (State Acquisition)</option>
                    <option value="RS">RS (Revisional Survey)</option>
                    <option value="BS">BS (Bangladesh Survey)</option>
                    <option value="CITY">CITY (City Survey)</option>
                    <option value="MUTATION">MUTATION (নামজারি খতিয়ান)</option>
                  </select>
                  {ocrCompleted && modificationMap.survey_type?.isModified && (
                    <div className="text-[10px] text-gov-muted mt-1 flex items-center gap-1">
                      <span className="font-semibold text-gray-500">{getOriginalValueLabel()}</span>
                      <span className="font-mono bg-gray-100 px-1 py-0.5 rounded text-gray-700 border border-gray-200">{modificationMap.survey_type.originalValue}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Row 2: District & Upazila */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1 gap-1">
                    <label className="text-xs font-semibold text-gov-text truncate">{t.fieldDistrict}</label>
                    {ocrCompleted && (
                      modificationMap.district?.isModified ? (
                        <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                          <Edit3 className="w-2.5 h-2.5 text-blue-600" />
                          {t.reviewManuallyEdited}
                        </span>
                      ) : autoFilledFields.district ? (
                        <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/90 px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                          <Sparkles className="w-2.5 h-2.5 text-emerald-600" />
                          {getAutoFilledBadgeText()}
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium text-amber-700 bg-amber-50 border border-amber-200/90 px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                          <AlertCircle className="w-2.5 h-2.5 text-amber-600" />
                          {language === 'bn' ? 'ম্যানুয়াল ইনপুট' : 'Manual Entry'}
                        </span>
                      )
                    )}
                  </div>
                  <input
                    type="text"
                    value={formData.district}
                    onChange={(e) => handleFieldChange('district', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gov-surface border border-gov-border rounded-lg focus:ring-1 focus:ring-gov-primary"
                    placeholder={language === 'bn' ? 'জেলার নাম লিখুন' : 'Enter district name'}
                  />
                  {ocrCompleted && modificationMap.district?.isModified && (
                    <div className="text-[10px] text-gov-muted mt-1 flex items-center gap-1">
                      <span className="font-semibold text-gray-500">{getOriginalValueLabel()}</span>
                      <span className="font-mono bg-gray-100 px-1 py-0.5 rounded text-gray-700 border border-gray-200">{modificationMap.district.originalValue}</span>
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1 gap-1">
                    <label className="text-xs font-semibold text-gov-text truncate">{t.fieldUpazila}</label>
                    {ocrCompleted && (
                      modificationMap.upazila?.isModified ? (
                        <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                          <Edit3 className="w-2.5 h-2.5 text-blue-600" />
                          {t.reviewManuallyEdited}
                        </span>
                      ) : autoFilledFields.upazila ? (
                        <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/90 px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                          <Sparkles className="w-2.5 h-2.5 text-emerald-600" />
                          {getAutoFilledBadgeText()}
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium text-amber-700 bg-amber-50 border border-amber-200/90 px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                          <AlertCircle className="w-2.5 h-2.5 text-amber-600" />
                          {language === 'bn' ? 'ম্যানুয়াল ইনপুট' : 'Manual Entry'}
                        </span>
                      )
                    )}
                  </div>
                  <input
                    type="text"
                    value={formData.upazila}
                    onChange={(e) => handleFieldChange('upazila', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gov-surface border border-gov-border rounded-lg focus:ring-1 focus:ring-gov-primary"
                    placeholder={language === 'bn' ? 'উপজেলার নাম লিখুন' : 'Enter upazila name'}
                  />
                  {ocrCompleted && modificationMap.upazila?.isModified && (
                    <div className="text-[10px] text-gov-muted mt-1 flex items-center gap-1">
                      <span className="font-semibold text-gray-500">{getOriginalValueLabel()}</span>
                      <span className="font-mono bg-gray-100 px-1 py-0.5 rounded text-gray-700 border border-gray-200">{modificationMap.upazila.originalValue}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Row 3: Mouza & JL Number */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1 gap-1">
                    <label className="text-xs font-semibold text-gov-text truncate">{t.fieldMouza}</label>
                    {ocrCompleted && (
                      modificationMap.mouza?.isModified ? (
                        <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                          <Edit3 className="w-2.5 h-2.5 text-blue-600" />
                          {t.reviewManuallyEdited}
                        </span>
                      ) : autoFilledFields.mouza ? (
                        <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/90 px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                          <Sparkles className="w-2.5 h-2.5 text-emerald-600" />
                          {getAutoFilledBadgeText()}
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium text-amber-700 bg-amber-50 border border-amber-200/90 px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                          <AlertCircle className="w-2.5 h-2.5 text-amber-600" />
                          {language === 'bn' ? 'ম্যানুয়াল ইনপুট' : 'Manual Entry'}
                        </span>
                      )
                    )}
                  </div>
                  <input
                    type="text"
                    value={formData.mouza}
                    onChange={(e) => handleFieldChange('mouza', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gov-surface border border-gov-border rounded-lg focus:ring-1 focus:ring-gov-primary"
                    placeholder={language === 'bn' ? 'মৌজার নাম লিখুন' : 'Enter mouza name'}
                  />
                  {ocrCompleted && modificationMap.mouza?.isModified && (
                    <div className="text-[10px] text-gov-muted mt-1 flex items-center gap-1">
                      <span className="font-semibold text-gray-500">{getOriginalValueLabel()}</span>
                      <span className="font-mono bg-gray-100 px-1 py-0.5 rounded text-gray-700 border border-gray-200">{modificationMap.mouza.originalValue}</span>
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1 gap-1">
                    <label className="text-xs font-semibold text-gov-text truncate">{t.fieldJlNo}</label>
                    {ocrCompleted && (
                      modificationMap.jl_number?.isModified ? (
                        <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                          <Edit3 className="w-2.5 h-2.5 text-blue-600" />
                          {t.reviewManuallyEdited}
                        </span>
                      ) : autoFilledFields.jl_number ? (
                        <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/90 px-1.5 py-0.5 rounded flex items-center gap-1 shadow-2xs shrink-0">
                          <Sparkles className="w-2.5 h-2.5 text-emerald-600" />
                          {getAutoFilledBadgeText()}
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium text-amber-700 bg-amber-50 border border-amber-200/90 px-1.5 py-0.5 rounded flex items-center gap-1 shadow-2xs shrink-0">
                          <AlertCircle className="w-2.5 h-2.5 text-amber-600" />
                          {language === 'bn' ? 'ম্যানুয়াল ইনপুট' : 'Manual Entry'}
                        </span>
                      )
                    )}
                  </div>
                  <input
                    type="text"
                    value={formData.jl_number}
                    onChange={(e) => handleFieldChange('jl_number', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gov-surface border border-gov-border rounded-lg font-bold text-gov-primary focus:ring-1 focus:ring-gov-primary"
                    placeholder={language === 'bn' ? 'জে.এল. নম্বর লিখুন' : 'Enter J.L. number'}
                  />
                  {ocrCompleted && modificationMap.jl_number?.isModified && (
                    <div className="text-[10px] text-gov-muted mt-1 flex items-center gap-1">
                      <span className="font-semibold text-gray-500">{getOriginalValueLabel()}</span>
                      <span className="font-mono bg-gray-100 px-1 py-0.5 rounded text-gray-700 border border-gray-200">{modificationMap.jl_number.originalValue}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Row 4: Khatian Number & Dag Number */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1 gap-1">
                    <label className="text-xs font-semibold text-gov-text truncate">{t.fieldKhatianNo}</label>
                    {ocrCompleted && (
                      modificationMap.khatian_number?.isModified ? (
                        <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                          <Edit3 className="w-2.5 h-2.5 text-blue-600" />
                          {t.reviewManuallyEdited}
                        </span>
                      ) : autoFilledFields.khatian_number ? (
                        <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/90 px-1.5 py-0.5 rounded flex items-center gap-1 shadow-2xs shrink-0">
                          <Sparkles className="w-2.5 h-2.5 text-emerald-600" />
                          {getAutoFilledBadgeText()}
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium text-amber-700 bg-amber-50 border border-amber-200/90 px-1.5 py-0.5 rounded flex items-center gap-1 shadow-2xs shrink-0">
                          <AlertCircle className="w-2.5 h-2.5 text-amber-600" />
                          {language === 'bn' ? 'ম্যানুয়াল ইনপুট' : 'Manual Entry'}
                        </span>
                      )
                    )}
                  </div>
                  <input
                    type="text"
                    value={formData.khatian_number}
                    onChange={(e) => handleFieldChange('khatian_number', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gov-surface border border-gov-border rounded-lg font-bold text-gov-primary focus:ring-1 focus:ring-gov-primary"
                    placeholder={language === 'bn' ? 'খতিয়ান নম্বর লিখুন' : 'Enter khatian number'}
                  />
                  {ocrCompleted && modificationMap.khatian_number?.isModified && (
                    <div className="text-[10px] text-gov-muted mt-1 flex items-center gap-1">
                      <span className="font-semibold text-gray-500">{getOriginalValueLabel()}</span>
                      <span className="font-mono bg-gray-100 px-1 py-0.5 rounded text-gray-700 border border-gray-200">{modificationMap.khatian_number.originalValue}</span>
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1 gap-1">
                    <label className="text-xs font-semibold text-gov-text truncate">{t.fieldDagNo}</label>
                    {ocrCompleted && (
                      modificationMap.dag_number?.isModified ? (
                        <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                          <Edit3 className="w-2.5 h-2.5 text-blue-600" />
                          {t.reviewManuallyEdited}
                        </span>
                      ) : autoFilledFields.dag_number ? (
                        <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/90 px-1.5 py-0.5 rounded flex items-center gap-1 shadow-2xs shrink-0">
                          <Sparkles className="w-2.5 h-2.5 text-emerald-600" />
                          {getAutoFilledBadgeText()}
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium text-amber-700 bg-amber-50 border border-amber-200/90 px-1.5 py-0.5 rounded flex items-center gap-1 shadow-2xs shrink-0">
                          <AlertCircle className="w-2.5 h-2.5 text-amber-600" />
                          {language === 'bn' ? 'ম্যানুয়াল ইনপুট' : 'Manual Entry'}
                        </span>
                      )
                    )}
                  </div>
                  <input
                    type="text"
                    value={formData.dag_number}
                    onChange={(e) => handleFieldChange('dag_number', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gov-surface border border-gov-border rounded-lg font-bold text-gov-primary focus:ring-1 focus:ring-gov-primary"
                    placeholder={language === 'bn' ? 'দাগ নম্বর লিখুন' : 'Enter plot / dag number'}
                  />
                  {ocrCompleted && modificationMap.dag_number?.isModified && (
                    <div className="text-[10px] text-gov-muted mt-1 flex items-center gap-1">
                      <span className="font-semibold text-gray-500">{getOriginalValueLabel()}</span>
                      <span className="font-mono bg-gray-100 px-1 py-0.5 rounded text-gray-700 border border-gray-200">{modificationMap.dag_number.originalValue}</span>
                    </div>
                  )}

                  {formData.dag_numbers && formData.dag_numbers.length > 1 && (
                    <div className="mt-2 p-2.5 bg-gradient-to-r from-emerald-50/90 via-teal-50/40 to-emerald-50/90 border border-emerald-300/80 rounded-xl text-[11px] space-y-2 shadow-2xs">
                      <div className="flex items-center justify-between gap-1 text-emerald-950 font-semibold">
                        <span className="flex items-center gap-1.5">
                          <Layers className="w-3.5 h-3.5 text-emerald-700" />
                          <span>{language === 'bn' ? `খতিয়ানের প্রাপ্ত ${formData.dag_numbers.length}টি দাগ:` : `Found ${formData.dag_numbers.length} plots in Khatian:`}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleFieldChange('dag_number', formData.dag_numbers!.join(', '))}
                          className="text-[10px] text-gov-primary hover:text-gov-primary-hover hover:underline font-bold px-2 py-0.5 rounded-md bg-white/90 border border-emerald-300/80 shadow-2xs transition-all"
                        >
                          {language === 'bn' ? '✓ সব দাগ নির্বাচন করুন' : '✓ Select all plots'}
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {formData.dag_numbers.map((d) => (
                          <button
                            key={d}
                            type="button"
                            onClick={() => handleFieldChange('dag_number', d)}
                            className={`px-2 py-1 rounded-lg font-mono text-[11px] transition-all flex items-center gap-1 ${
                              formData.dag_number === d
                                ? 'bg-gov-primary text-white font-bold shadow-xs ring-2 ring-emerald-500/40 border border-gov-primary'
                                : 'bg-white text-gov-text border border-emerald-300/80 hover:bg-emerald-100 hover:border-emerald-400 shadow-2xs'
                            }`}
                          >
                            <span>{language === 'bn' ? 'দাগ' : 'Plot'}</span>
                            <span className="font-bold">{d}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Row 5: Land Type & Land Area */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1 gap-1">
                    <label className="text-xs font-semibold text-gov-text truncate">{t.fieldLandType}</label>
                    {ocrCompleted && (
                      modificationMap.land_type?.isModified ? (
                        <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                          <Edit3 className="w-2.5 h-2.5 text-blue-600" />
                          {t.reviewManuallyEdited}
                        </span>
                      ) : autoFilledFields.land_type ? (
                        <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/90 px-1.5 py-0.5 rounded flex items-center gap-1 shadow-2xs shrink-0">
                          <Sparkles className="w-2.5 h-2.5 text-emerald-600" />
                          {getAutoFilledBadgeText()}
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium text-amber-700 bg-amber-50 border border-amber-200/90 px-1.5 py-0.5 rounded flex items-center gap-1 shadow-2xs shrink-0">
                          <AlertCircle className="w-2.5 h-2.5 text-amber-600" />
                          {language === 'bn' ? 'ম্যানুয়াল ইনপুট' : 'Manual Entry'}
                        </span>
                      )
                    )}
                  </div>
                  <input
                    type="text"
                    value={formData.land_type}
                    onChange={(e) => handleFieldChange('land_type', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gov-surface border border-gov-border rounded-lg focus:ring-1 focus:ring-gov-primary"
                    placeholder={language === 'bn' ? 'জমির শ্রেণি (নাল, বাড়ি, ভিটি ইত্যাদি)' : 'Enter land type (e.g. Nal, Viti)'}
                  />
                  {ocrCompleted && modificationMap.land_type?.isModified && (
                    <div className="text-[10px] text-gov-muted mt-1 flex items-center gap-1">
                      <span className="font-semibold text-gray-500">{getOriginalValueLabel()}</span>
                      <span className="font-mono bg-gray-100 px-1 py-0.5 rounded text-gray-700 border border-gray-200">{modificationMap.land_type.originalValue}</span>
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1 gap-1">
                    <label className="text-xs font-semibold text-gov-text truncate">{t.fieldLandArea}</label>
                    {ocrCompleted && (
                      modificationMap.land_area?.isModified ? (
                        <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                          <Edit3 className="w-2.5 h-2.5 text-blue-600" />
                          {t.reviewManuallyEdited}
                        </span>
                      ) : autoFilledFields.land_area ? (
                        <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/90 px-1.5 py-0.5 rounded flex items-center gap-1 shadow-2xs shrink-0">
                          <Sparkles className="w-2.5 h-2.5 text-emerald-600" />
                          {getAutoFilledBadgeText()}
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium text-amber-700 bg-amber-50 border border-amber-200/90 px-1.5 py-0.5 rounded flex items-center gap-1 shadow-2xs shrink-0">
                          <AlertCircle className="w-2.5 h-2.5 text-amber-600" />
                          {language === 'bn' ? 'ম্যানুয়াল ইনপুট' : 'Manual Entry'}
                        </span>
                      )
                    )}
                  </div>
                  <div className="relative flex items-center">
                    <input
                      type="text"
                      value={formData.land_area}
                      onChange={(e) => handleFieldChange('land_area', e.target.value)}
                      className="w-full pl-3 pr-16 py-2 text-xs bg-gov-surface border border-gov-border rounded-lg font-bold text-gov-primary focus:ring-1 focus:ring-gov-primary"
                      placeholder={language === 'bn' ? 'জমির পরিমাণ লিখুন' : 'Enter land area'}
                    />
                    <span className="absolute right-3 text-[11px] font-medium text-gov-muted pointer-events-none select-none">
                      {language === 'bn' ? 'শতক' : 'Decimal'}
                    </span>
                  </div>

                  {formData.land_area && (
                    <div className="flex items-center justify-between text-[10px] text-gov-muted mt-1 px-1">
                      <span>
                        {language === 'bn'
                          ? `≈ ${(Number(formData.land_area) / 100).toFixed(2)} একর`
                          : `≈ ${(Number(formData.land_area) / 100).toFixed(2)} Acres`}
                      </span>
                      <span className="font-mono text-gray-500" title={language === 'bn' ? 'খতিয়ানের ৮(খ) কলামের ৪-ডিজিট স্কেল মান' : '4-digit scale in DLRS Column 8(b)'}>
                        {language === 'bn' ? 'নথিতে: ৬০০০' : 'Raw: 6000'}
                      </span>
                    </div>
                  )}
                  {ocrCompleted && modificationMap.land_area?.isModified && (
                    <div className="text-[10px] text-gov-muted mt-1 flex items-center gap-1">
                      <span className="font-semibold text-gray-500">{getOriginalValueLabel()}</span>
                      <span className="font-mono bg-gray-100 px-1 py-0.5 rounded text-gray-700 border border-gray-200">{modificationMap.land_area.originalValue}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Row 6: Owner Name & Father/Husband Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1 gap-1">
                    <label className="text-xs font-semibold text-gov-text truncate">{t.fieldOwnerName}</label>
                    {ocrCompleted && (
                      modificationMap.owner_name?.isModified ? (
                        <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                          <Edit3 className="w-2.5 h-2.5 text-blue-600" />
                          {t.reviewManuallyEdited}
                        </span>
                      ) : autoFilledFields.owner_name ? (
                        <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/90 px-1.5 py-0.5 rounded flex items-center gap-1 shadow-2xs shrink-0">
                          <Sparkles className="w-2.5 h-2.5 text-emerald-600" />
                          {getAutoFilledBadgeText()}
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium text-amber-700 bg-amber-50 border border-amber-200/90 px-1.5 py-0.5 rounded flex items-center gap-1 shadow-2xs shrink-0">
                          <AlertCircle className="w-2.5 h-2.5 text-amber-600" />
                          {language === 'bn' ? 'ম্যানুয়াল ইনপুট' : 'Manual Entry'}
                        </span>
                      )
                    )}
                  </div>
                  <input
                    type="text"
                    value={formData.owner_name}
                    onChange={(e) => handleFieldChange('owner_name', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gov-surface border border-gov-border rounded-lg font-medium focus:ring-1 focus:ring-gov-primary"
                    placeholder={language === 'bn' ? 'জমির মালিকের পূর্ণ নাম লিখুন' : 'Enter owner / tenant full name'}
                  />
                  {ocrCompleted && modificationMap.owner_name?.isModified && (
                    <div className="text-[10px] text-gov-muted mt-1 flex items-center gap-1">
                      <span className="font-semibold text-gray-500">{getOriginalValueLabel()}</span>
                      <span className="font-mono bg-gray-100 px-1 py-0.5 rounded text-gray-700 border border-gray-200">{modificationMap.owner_name.originalValue}</span>
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1 gap-1">
                    <label className="text-xs font-semibold text-gov-text truncate">{t.fieldFatherName}</label>
                    {ocrCompleted && (
                      modificationMap.father_name?.isModified ? (
                        <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                          <Edit3 className="w-2.5 h-2.5 text-blue-600" />
                          {t.reviewManuallyEdited}
                        </span>
                      ) : autoFilledFields.father_name ? (
                        <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/90 px-1.5 py-0.5 rounded flex items-center gap-1 shadow-2xs shrink-0">
                          <Sparkles className="w-2.5 h-2.5 text-emerald-600" />
                          {getAutoFilledBadgeText()}
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium text-amber-700 bg-amber-50 border border-amber-200/90 px-1.5 py-0.5 rounded flex items-center gap-1 shadow-2xs shrink-0">
                          <AlertCircle className="w-2.5 h-2.5 text-amber-600" />
                          {language === 'bn' ? 'ম্যানুয়াল ইনপুট' : 'Manual Entry'}
                        </span>
                      )
                    )}
                  </div>
                  <input
                    type="text"
                    value={formData.father_name || ''}
                    onChange={(e) => handleFieldChange('father_name', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gov-surface border border-gov-border rounded-lg focus:ring-1 focus:ring-gov-primary"
                    placeholder={language === 'bn' ? 'পিতা বা স্বামীর নাম লিখুন' : 'Enter father or husband name'}
                  />
                  {ocrCompleted && modificationMap.father_name?.isModified && (
                    <div className="text-[10px] text-gov-muted mt-1 flex items-center gap-1">
                      <span className="font-semibold text-gray-500">{getOriginalValueLabel()}</span>
                      <span className="font-mono bg-gray-100 px-1 py-0.5 rounded text-gray-700 border border-gray-200">{modificationMap.father_name.originalValue}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Row 7: Ownership Share & Owner Synthetic NID */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1 gap-1">
                    <label className="text-xs font-semibold text-gov-text truncate">{t.fieldOwnerShare}</label>
                    {ocrCompleted && (
                      modificationMap.ownership_share?.isModified ? (
                        <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                          <Edit3 className="w-2.5 h-2.5 text-blue-600" />
                          {t.reviewManuallyEdited}
                        </span>
                      ) : autoFilledFields.ownership_share ? (
                        <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/90 px-1.5 py-0.5 rounded flex items-center gap-1 shadow-2xs shrink-0">
                          <Sparkles className="w-2.5 h-2.5 text-emerald-600" />
                          {getAutoFilledBadgeText()}
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium text-amber-700 bg-amber-50 border border-amber-200/90 px-1.5 py-0.5 rounded flex items-center gap-1 shadow-2xs shrink-0">
                          <AlertCircle className="w-2.5 h-2.5 text-amber-600" />
                          {language === 'bn' ? 'ম্যানুয়াল ইনপুট' : 'Manual Entry'}
                        </span>
                      )
                    )}
                  </div>
                  <div className="relative flex items-center">
                    <input
                      type="text"
                      value={formData.ownership_share}
                      onChange={(e) => handleFieldChange('ownership_share', e.target.value)}
                      className="w-full pl-3 pr-14 py-2 text-xs bg-gov-surface border border-gov-border rounded-lg font-mono focus:ring-1 focus:ring-gov-primary font-bold text-gov-primary"
                      placeholder={language === 'bn' ? 'মালিকানার অংশ (যেমন: ১.০০০০)' : 'Enter share (e.g. 1.0000)'}
                    />
                    <span className="absolute right-3 text-[10px] font-medium text-gov-muted pointer-events-none select-none">
                      {language === 'bn' ? 'হিস্যা' : 'Share'}
                    </span>
                  </div>
                  {ocrCompleted && modificationMap.ownership_share?.isModified && (
                    <div className="text-[10px] text-gov-muted mt-1 flex items-center gap-1">
                      <span className="font-semibold text-gray-500">{getOriginalValueLabel()}</span>
                      <span className="font-mono bg-gray-100 px-1 py-0.5 rounded text-gray-700 border border-gray-200">{modificationMap.ownership_share.originalValue}</span>
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1 gap-1">
                    <label className="text-xs font-semibold text-gov-text truncate">{t.fieldOwnerNid}</label>
                    {ocrCompleted && (
                      modificationMap.owner_nid?.isModified ? (
                        <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                          <Edit3 className="w-2.5 h-2.5 text-blue-600" />
                          {t.reviewManuallyEdited}
                        </span>
                      ) : autoFilledFields.owner_nid ? (
                        <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/90 px-1.5 py-0.5 rounded flex items-center gap-1 shadow-2xs shrink-0">
                          <Sparkles className="w-2.5 h-2.5 text-emerald-600" />
                          {getAutoFilledBadgeText()}
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium text-amber-700 bg-amber-50 border border-amber-200/90 px-1.5 py-0.5 rounded flex items-center gap-1 shadow-2xs shrink-0">
                          <AlertCircle className="w-2.5 h-2.5 text-amber-600" />
                          {language === 'bn' ? 'ম্যানুয়াল ইনপুট' : 'Manual Entry'}
                        </span>
                      )
                    )}
                  </div>
                  <input
                    type="text"
                    value={formData.owner_nid}
                    onChange={(e) => handleFieldChange('owner_nid', e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-gov-surface border border-gov-border rounded-lg font-mono focus:ring-1 focus:ring-gov-primary"
                    placeholder={language === 'bn' ? 'জাতীয় পরিচয়পত্র নম্বর (যদি থাকে)' : 'Enter national ID number (if available)'}
                  />
                  {ocrCompleted && modificationMap.owner_nid?.isModified && (
                    <div className="text-[10px] text-gov-muted mt-1 flex items-center gap-1">
                      <span className="font-semibold text-gray-500">{getOriginalValueLabel()}</span>
                      <span className="font-mono bg-gray-100 px-1 py-0.5 rounded text-gray-700 border border-gray-200">{modificationMap.owner_nid.originalValue}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Step 5: Mandatory Review Checklist & User Confirmation Section */}
              {ocrCompleted && (
                <div className="mt-6 space-y-4 bg-gov-surface/70 p-4 rounded-xl border border-gov-border">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-bold text-gov-text flex items-center gap-1.5">
                        <ClipboardCheck className="w-4 h-4 text-gov-primary" />
                        {t.reviewChecklistTitle}
                      </h4>
                      <p className="text-[11px] text-gov-muted mt-0.5">
                        {t.reviewChecklistDesc}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleVerifyAllChecklist}
                      className="text-[11px] text-gov-primary hover:underline font-semibold flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <CheckSquare className="w-3.5 h-3.5" />
                      {language === 'bn' ? 'সবগুলো ভেরিফাই করুন' : 'Check All Items'}
                    </button>
                  </div>

                  {/* Checklist Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {[
                      { key: 'survey_type', label: t.fieldSurveyType, val: formData.survey_type },
                      { key: 'khatian_number', label: t.fieldKhatianNo, val: formData.khatian_number },
                      { key: 'dag_number', label: t.fieldDagNo, val: formData.dag_number },
                      { key: 'mouza', label: t.fieldMouza, val: formData.mouza },
                      { key: 'jl_number', label: t.fieldJlNo, val: formData.jl_number },
                      { key: 'land_area', label: t.fieldLandArea, val: formData.land_area ? `${formData.land_area} শতক` : '' },
                      { key: 'owner_name', label: t.fieldOwnerName, val: formData.owner_name },
                      { key: 'owner_nid', label: t.fieldOwnerNid, val: formData.owner_nid },
                    ].map(({ key, label, val }) => {
                      const isChecked = reviewChecklist[key as ReviewChecklistKey];
                      return (
                        <div
                          key={key}
                          onClick={() => handleToggleChecklist(key as ReviewChecklistKey)}
                          className={`p-2 rounded-lg border flex items-start gap-2.5 cursor-pointer transition-all ${
                            isChecked
                              ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950 font-medium'
                              : 'bg-white border-gov-border text-gov-text hover:bg-gray-50'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {}}
                            className="mt-0.5 rounded text-gov-primary focus:ring-gov-primary w-3.5 h-3.5 pointer-events-none"
                          />
                          <div className="flex-1 min-w-0">
                            <span className="text-[11px] font-semibold block">{label}</span>
                            <span className="text-[10px] text-gov-muted truncate block">
                              {val ? String(val) : (language === 'bn' ? '(অনুপস্থিত/ফাঁকা)' : '(Empty/Missing)')}
                            </span>
                          </div>
                          {isChecked && <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />}
                        </div>
                      );
                    })}
                  </div>

                  {/* User Review Acknowledgment Statement Checkbox */}
                  <div className="p-3 bg-white border border-gov-border rounded-lg space-y-1">
                    <label className="flex items-start gap-2.5 cursor-pointer text-xs">
                      <input
                        type="checkbox"
                        checked={reviewAcknowledged}
                        onChange={(e) => {
                          setReviewAcknowledged(e.target.checked);
                          if (localReviewStatus === 'NEEDS_REVIEW') {
                            setLocalReviewStatus('IN_REVIEW');
                          }
                        }}
                        className="mt-0.5 rounded text-gov-primary focus:ring-gov-primary w-4 h-4 cursor-pointer"
                      />
                      <span className="font-semibold text-gov-text text-[11px] leading-relaxed">
                        {t.reviewAckStatement}
                      </span>
                    </label>
                  </div>

                  {/* Step 5 User Review Status / Feedback */}
                  {localReviewStatus === 'USER_CONFIRMED' && persistenceStatus !== 'SUCCESS' && (
                    <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-lg text-xs text-emerald-900 flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <p className="font-bold">{t.reviewStatusConfirmed}</p>
                        <p className="text-[11px] text-emerald-800">{t.reviewBtnConfirmedNotice}</p>
                      </div>
                    </div>
                  )}

                  {/* Confirmation Action Button (if not yet USER_CONFIRMED) */}
                  {localReviewStatus !== 'USER_CONFIRMED' && (
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
                      <span className="text-[11px] text-gov-muted">
                        {!reviewAcknowledged
                          ? (language === 'bn' ? '⚠️ প্রত্যয়ন বক্সে টিক দিন' : '⚠️ Certification checkbox required')
                          : missingChecks.length > 0
                          ? (language === 'bn' ? `⚠️ চেকলিস্টের বাকি ফিল্ডগুলো যাচাই করুন (${missingChecks.length} টি বাকি)` : `⚠️ Complete checklist (${missingChecks.length} remaining)`)
                          : (language === 'bn' ? '✓ রিভিউ নিশ্চিত করার জন্য প্রস্তুত' : '✓ Ready for review confirmation')}
                      </span>

                      <button
                        type="button"
                        disabled={!canConfirm}
                        onClick={handleConfirmHumanReview}
                        className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-lg shadow-sm transition-all ${
                          canConfirm
                            ? 'bg-gov-primary hover:bg-gov-primary-hover text-white cursor-pointer ring-2 ring-gov-primary/20'
                            : 'bg-gray-200 text-gray-500 cursor-not-allowed border border-gray-300'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{t.reviewBtnConfirm}</span>
                      </button>
                    </div>
                  )}

                  {/* Step 6: MongoDB Persistence & Cryptographic Audit Ledger Section (Unlocks after USER_CONFIRMED) */}
                  {localReviewStatus === 'USER_CONFIRMED' && (
                    <div className="mt-4 pt-4 border-t border-gov-border space-y-3">
                      {persistenceStatus === 'SUCCESS' && persistedData ? (
                        /* Step 6 Success State */
                        <div className="p-4 bg-emerald-950 text-emerald-100 rounded-xl border border-emerald-500/50 shadow-lg space-y-3">
                          <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                            <span>{t.persistSuccessTitle}</span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-emerald-900/40 p-3 rounded-lg border border-emerald-800">
                            <div>
                              <span className="text-emerald-400 text-[10px] block font-mono uppercase">{t.persistRecordIdLabel}</span>
                              <span className="font-mono font-bold text-white text-xs">{persistedData.record_id}</span>
                            </div>
                            <div>
                              <span className="text-emerald-400 text-[10px] block font-mono uppercase">{t.persistAuditBlockLabel}</span>
                              <span className="font-mono font-bold text-emerald-200 text-xs">{persistedData.audit_block_id}</span>
                            </div>
                            <div className="sm:col-span-2">
                              <span className="text-emerald-400 text-[10px] block font-mono uppercase">{t.persistCurrentHashLabel}</span>
                              <div className="flex items-center gap-1 font-mono text-[11px] text-emerald-300 bg-emerald-950/80 px-2 py-1 rounded border border-emerald-800/80">
                                <span className="truncate flex-1" title={persistedData.current_hash}>{persistedData.current_hash}</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    navigator.clipboard.writeText(persistedData.current_hash);
                                    setCopiedHash(true);
                                    setTimeout(() => setCopiedHash(false), 2000);
                                  }}
                                  className="text-emerald-400 hover:text-white shrink-0 p-1"
                                  title="Copy Hash"
                                >
                                  {copiedHash ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                                </button>
                              </div>
                            </div>
                            <div>
                              <span className="text-emerald-400 text-[10px] block font-mono uppercase">{t.colTimestamp}</span>
                              <span className="text-emerald-200 text-[11px]">{persistedData.timestamp}</span>
                            </div>
                            <div>
                              <span className="text-emerald-400 text-[10px] block font-mono uppercase">Consensus Status</span>
                              <span className="text-emerald-300 text-[11px] font-semibold flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                                {t.persistConsensusNotice}
                              </span>
                            </div>
                          </div>

                          <p className="text-[10px] text-emerald-400/90 italic border-t border-emerald-800/60 pt-2">
                            {t.persistLegalNotice}
                          </p>

                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <Link
                              to="/records"
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow transition-colors"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>{t.persistBtnViewRegistry}</span>
                            </Link>
                            <button
                              type="button"
                              onClick={handleResetWorkspace}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-900/60 hover:bg-emerald-800 text-emerald-200 border border-emerald-700 rounded-lg text-xs font-semibold transition-colors"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>{t.persistBtnDigitizeNew}</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        /* Step 6 Action Panel */
                        <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl space-y-2.5">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-2 font-bold text-xs text-blue-950">
                              <Database className="w-4 h-4 text-blue-700 shrink-0" />
                              <span>{t.persistSectionTitle}</span>
                            </div>
                            <span className="text-[10px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded font-mono font-semibold">
                              ROLE: {currentRole}
                            </span>
                          </div>

                          <p className="text-[11px] text-blue-900 leading-relaxed">
                            {t.persistSectionDesc}
                          </p>

                          {/* Role check notice if citizen or auditor */}
                          {(isCitizen || currentRole === 'AUDITOR') && (
                            <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-[11px] text-amber-900 flex items-start gap-1.5">
                              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                              <span>{t.persistRoleRequiredHint}</span>
                            </div>
                          )}

                          {/* Error message callout on persistence failure */}
                          {persistenceError && (
                            <div className="p-2.5 bg-red-50 border border-red-200 rounded-lg text-[11px] text-red-950 flex items-start gap-1.5">
                              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                              <div className="flex-1 space-y-1">
                                <p className="font-semibold">{persistenceError}</p>
                                <p className="text-[10px] text-red-800">
                                  {language === 'bn'
                                    ? 'ডাটাবেজে কোনো অপূর্ণাঙ্গ বা ডুপ্লিকেট রেকর্ড তৈরি হয়নি। পুনরায় চেষ্টা করতে পারেন।'
                                    : 'No duplicate or partial record was created. You may safely retry.'}
                                </p>
                              </div>
                            </div>
                          )}

                          {/* Persist Button */}
                          <div className="flex items-center justify-end pt-1">
                            <button
                              type="button"
                              disabled={persistenceStatus === 'SAVING' || isCitizen || currentRole === 'AUDITOR'}
                              onClick={handleSaveToRegistry}
                              className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-lg shadow-sm transition-all ${
                                persistenceStatus !== 'SAVING' && !isCitizen && currentRole !== 'AUDITOR'
                                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer ring-2 ring-emerald-500/20'
                                  : 'bg-gray-200 text-gray-500 cursor-not-allowed border border-gray-300'
                              }`}
                            >
                              {persistenceStatus === 'SAVING' ? (
                                <>
                                  <RotateCw className="w-4 h-4 animate-spin" />
                                  <span>{t.persistBtnSaving}</span>
                                </>
                              ) : persistenceStatus === 'ERROR' ? (
                                <>
                                  <RotateCw className="w-4 h-4" />
                                  <span>{t.persistRetryBtn}</span>
                                </>
                              ) : (
                                <>
                                  <Database className="w-4 h-4" />
                                  <span>{t.persistBtnSave}</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </form>
          </Card>
        </div>
      </div>
      {/* Upload Required Prompt Modal */}
      {showUploadPromptModal && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200"
          onClick={() => setShowUploadPromptModal(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl relative border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top decorative gradient bar */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-amber-500" />

            <button
              type="button"
              onClick={() => setShowUploadPromptModal(false)}
              className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Icon Header */}
            <div className="flex flex-col items-center text-center pt-2">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-100 border border-emerald-200 flex items-center justify-center text-emerald-700 shadow-inner mb-3.5">
                <UploadCloud className="w-8 h-8 text-emerald-600 animate-pulse" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 tracking-tight">
                {language === 'bn' ? 'কোনো দলিল বা ফাইল আপলোড করা হয়নি' : 'No Land Document Uploaded'}
              </h3>
              <p className="text-xs text-gray-600 mt-2 leading-relaxed max-w-sm">
                {language === 'bn'
                  ? 'OCR বা AI দিয়ে তথ্য স্বয়ংক্রিয়ভাবে এক্সট্র্যাক্ট করতে প্রথমে আপনার খতিয়ান, পর্চা বা দলিলের ছবি (JPG/PNG) অথবা PDF আপলোড করুন।'
                  : 'To run OCR or Smart AI auto-fill, please upload a scanned Khatian, Porcha, or deed document (JPG, PNG, PDF) first.'}
              </p>
            </div>

            {/* Primary Action: Direct File Upload */}
            <div className="mt-5">
              <button
                type="button"
                onClick={() => {
                  setShowUploadPromptModal(false);
                  fileInputRef.current?.click();
                }}
                className="w-full group p-4 rounded-xl border-2 border-dashed border-emerald-500/60 hover:border-emerald-600 bg-emerald-50/50 hover:bg-emerald-50 active:bg-emerald-100/60 transition-all flex items-center gap-3.5 text-left cursor-pointer shadow-xs hover:shadow-md"
              >
                <div className="w-11 h-11 rounded-lg bg-emerald-600 group-hover:bg-emerald-700 text-white flex items-center justify-center shrink-0 shadow-sm transition-transform group-hover:scale-105">
                  <UploadCloud className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold text-gray-900 group-hover:text-emerald-900">
                    {language === 'bn' ? 'ডিভাইস থেকে ফাইল আপলোড করুন' : 'Browse & Upload Document'}
                  </div>
                  <div className="text-[11px] text-gray-500 mt-0.5">
                    {language === 'bn' ? 'JPG, JPEG, PNG ফরম্যাট (সর্বোচ্চ ১০MB)' : 'JPG, JPEG, PNG (max 10MB)'}
                  </div>
                </div>
              </button>
            </div>

            {/* Modal Footer */}
            <div className="mt-5 pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setShowUploadPromptModal(false)}
                className="px-4 py-2 text-xs font-semibold text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors cursor-pointer"
              >
                {language === 'bn' ? 'বাতিল' : 'Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
