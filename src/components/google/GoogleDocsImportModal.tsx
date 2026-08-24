import React, { useState, useEffect } from 'react';
import {
  FileText,
  Search,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  RefreshCw,
  Sparkles,
  ArrowRight,
  Download,
  BookOpen,
  Layers,
  Tag,
  Folder,
  X,
  Check,
  Zap,
  Sliders,
  ShieldCheck,
  User,
  Hash,
  Copy,
  ChevronRight,
  Info,
  Calendar,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { GoogleAuthService } from '../../services/googleAuthService';
import {
  GoogleDocsImportService,
  GoogleDriveDocSummary,
  KdpGoogleDocsImportResult,
  KdpMappedFields,
  SAMPLE_GOOGLE_DOC_TEMPLATES,
} from '../../services/googleDocsImportService';
import { Project, DocumentModel, TrimSize } from '../../types/project';
import { StorageService } from '../../services/storageService';

interface GoogleDocsImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetProject?: Project | null;
  onConfirmAndExport?: (updatedProject: Project) => void;
  onAppliedToProject?: (updatedProject: Project) => void;
}

export const GoogleDocsImportModal: React.FC<GoogleDocsImportModalProps> = ({
  isOpen,
  onClose,
  targetProject,
  onConfirmAndExport,
  onAppliedToProject,
}) => {
  const {
    projects,
    activeProject,
    updateProject,
    createProject,
    openProjectInEditor,
    refreshProjects,
    showToast,
    settings,
  } = useApp();

  const currentTarget = targetProject || activeProject || projects[0] || null;

  // Auth state
  const [isConnected, setIsConnected] = useState(GoogleAuthService.isConnected());
  const [connectedEmail, setConnectedEmail] = useState(GoogleAuthService.getConnectedEmail());
  const [isConnecting, setIsConnecting] = useState(false);

  // Tab & Selection State
  const [activeTab, setActiveTab] = useState<'drive' | 'link' | 'templates'>('drive');
  const [docUrlOrId, setDocUrlOrId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [driveDocs, setDriveDocs] = useState<GoogleDriveDocSummary[]>([]);
  const [isLoadingDocs, setIsLoadingDocs] = useState(false);
  const [isParsing, setIsParsing] = useState(false);

  // Parsed Result State
  const [importResult, setImportResult] = useState<KdpGoogleDocsImportResult | null>(null);
  const [editableFields, setEditableFields] = useState<KdpMappedFields | null>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('sample-word-search-80s');

  // Listen for auth changes
  useEffect(() => {
    const unsub = GoogleAuthService.addAuthListener((user, token) => {
      const connected = Boolean(user && token);
      setIsConnected(connected);
      setConnectedEmail(user?.email || null);
      if (connected && token && isOpen) {
        fetchRecentDriveDocs(token);
      }
    });

    return unsub;
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && isConnected) {
      GoogleAuthService.getAccessToken().then(token => {
        if (token) fetchRecentDriveDocs(token);
      });
    }
  }, [isOpen, isConnected]);

  if (!isOpen) return null;

  const fetchRecentDriveDocs = async (token: string, search: string = '') => {
    setIsLoadingDocs(true);
    try {
      const docs = await GoogleDocsImportService.listRecentGoogleDocs(token, search);
      setDriveDocs(docs);
    } catch (err: any) {
      console.warn('Could not list drive docs:', err);
    } finally {
      setIsLoadingDocs(false);
    }
  };

  const handleConnectGoogle = async () => {
    setIsConnecting(true);
    try {
      const res = await GoogleAuthService.signInWithGoogle();
      if (res) {
        setIsConnected(true);
        setConnectedEmail(res.user.email);
        showToast({
          type: 'success',
          title: 'Google Connected',
          message: `Logged in as ${res.user.email}. Ready to import documents.`,
        });
        fetchRecentDriveDocs(res.accessToken);
      }
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Connection Failed',
        message: err?.message || 'Could not connect Google account.',
      });
    } finally {
      setIsConnecting(false);
    }
  };

  const handleSelectDriveDoc = async (doc: GoogleDriveDocSummary) => {
    const token = await GoogleAuthService.getAccessToken();
    if (!token) {
      handleConnectGoogle();
      return;
    }

    setIsParsing(true);
    try {
      const result = await GoogleDocsImportService.fetchAndParseDocument(doc.id, token);
      setImportResult(result);
      setEditableFields({ ...result.mappedFields });
      showToast({
        type: 'success',
        title: 'Document Parsed Successfully',
        message: `Extracted metadata, 7 keywords, and categories from "${doc.name}".`,
      });
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Import Failed',
        message: err?.message || 'Could not parse Google Document.',
      });
    } finally {
      setIsParsing(false);
    }
  };

  const handleFetchFromUrlOrId = async () => {
    if (!docUrlOrId.trim()) {
      showToast({
        type: 'warning',
        title: 'Enter Document URL',
        message: 'Please paste a Google Doc link or document ID.',
      });
      return;
    }

    const token = await GoogleAuthService.getAccessToken();
    if (!token) {
      showToast({
        type: 'info',
        title: 'Sign-in Required',
        message: 'Please connect your Google Account to read Google Docs.',
      });
      handleConnectGoogle();
      return;
    }

    setIsParsing(true);
    try {
      const result = await GoogleDocsImportService.fetchAndParseDocument(docUrlOrId, token);
      setImportResult(result);
      setEditableFields({ ...result.mappedFields });
      showToast({
        type: 'success',
        title: 'Document Parsed Successfully',
        message: `Extracted all KDP Studio fields from "${result.docTitle}".`,
      });
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Import Failed',
        message: err?.message || 'Could not fetch or parse Google Doc.',
      });
    } finally {
      setIsParsing(false);
    }
  };

  const handleSelectSampleTemplate = (tplId: string) => {
    setSelectedTemplateId(tplId);
    const tpl = SAMPLE_GOOGLE_DOC_TEMPLATES.find(t => t.id === tplId);
    if (!tpl) return;

    const parsed = GoogleDocsImportService.parseDocumentContent(tpl.sampleContent, tpl.name);
    const mockResult: KdpGoogleDocsImportResult = {
      documentId: tpl.id,
      docTitle: tpl.name,
      docUrl: 'https://docs.google.com/document/d/sample-kdp-template',
      detectedSourceType: parsed.detectedSourceType,
      mappedFields: parsed.mappedFields,
      confidence: parsed.confidence,
      rawTextPreview: tpl.sampleContent.slice(0, 1000),
      importedAt: new Date().toISOString(),
    };

    setImportResult(mockResult);
    setEditableFields({ ...parsed.mappedFields });
    showToast({
      type: 'info',
      title: 'Template Loaded',
      message: `Loaded KDP field mapping for "${tpl.name}".`,
    });
  };

  // Keyword update handler
  const handleKeywordChange = (index: number, value: string) => {
    if (!editableFields) return;
    const updated = [...editableFields.keywords];
    updated[index] = value;
    setEditableFields({
      ...editableFields,
      keywords: updated,
    });
  };

  // Category update handler
  const handleCategoryChange = (index: number, value: string) => {
    if (!editableFields) return;
    const updated = [...editableFields.categories];
    updated[index] = value;
    setEditableFields({
      ...editableFields,
      categories: updated,
    });
  };

  // Action: Apply to Current Project
  const handleApplyToCurrentProject = () => {
    if (!editableFields || !currentTarget) return;

    const updated = GoogleDocsImportService.applyMappedFieldsToProject(currentTarget, editableFields, {
      documentId: importResult?.documentId,
      docUrl: importResult?.docUrl,
    });

    updateProject(updated);
    refreshProjects();

    showToast({
      type: 'success',
      title: 'KDP Fields Updated',
      message: `Applied Title, Subtitle, Author, Description, Keywords, and Categories to "${updated.name}".`,
    });

    if (onAppliedToProject) {
      onAppliedToProject(updated);
    }
    onClose();
  };

  // Action: One-Tap Confirm & Proceed to Export
  const handleOneTapConfirmAndExport = () => {
    if (!editableFields || !currentTarget) return;

    const updated = GoogleDocsImportService.applyMappedFieldsToProject(currentTarget, editableFields, {
      documentId: importResult?.documentId,
      docUrl: importResult?.docUrl,
    });

    // Mark as approved and exported-ready
    if (updated.kdpConfig) {
      updated.kdpConfig.metadataApprovalStatus = 'APPROVED';
      updated.kdpConfig.publicationStatus = 'METADATA_READY';
    }

    updateProject(updated);
    refreshProjects();

    showToast({
      type: 'success',
      title: 'KDP Metadata Approved & Confirmed',
      message: 'All fields mapped and approved. Opening KDP Export Package builder...',
    });

    if (onConfirmAndExport) {
      onConfirmAndExport(updated);
    }
    onClose();
  };

  // Action: Create Brand New Project from Doc
  const handleCreateNewBookFromDoc = () => {
    if (!editableFields) return;

    const newProjectId = `proj-${Date.now()}`;
    const newDocId = `doc-${Date.now()}`;
    const title = editableFields.title || 'New Imported Book';
    const subtitle = editableFields.subtitle || '';

    const trimObj: TrimSize = {
      id: editableFields.trimSize.replace(/[^a-zA-Z0-9.]/g, ''),
      name: editableFields.trimSize,
      width: editableFields.trimSize.includes('6" × 9"') ? 6 : 8.5,
      height: editableFields.trimSize.includes('6" × 9"') ? 9 : 11,
      category: editableFields.trimSize.includes('6" × 9"') ? 'Standard' : 'Large',
      isPopular: true,
    };

    const newProject: Project = {
      id: newProjectId,
      name: title,
      type: 'Puzzle Book',
      description: editableFields.description,
      pageCount: editableFields.pageCount || 80,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'Draft',
      ownerId: 'user-default-1',
      isFavorite: false,
      documentId: newDocId,
      kdpSettings: {
        trimSize: trimObj,
        orientation: 'Portrait',
        pageCount: editableFields.pageCount || 80,
        margins: { top: 0.5, bottom: 0.5, left: 0.5, right: 0.5 },
        bleed: editableFields.bleed || 'No Bleed',
        paperType: editableFields.paperType === 'Color-compatible option' ? 'White' : editableFields.paperType || 'White',
        spineWidthInches: 0.18,
        coverWidthInches: 17.43,
        coverHeightInches: 11.25,
      },
      metadata: {
        subtitle: subtitle,
        author: editableFields.author,
        category: editableFields.categories[0] || 'Puzzle Book',
        keywords: editableFields.keywords,
        language: editableFields.language,
        seriesName: editableFields.seriesName,
        edition: editableFields.editionNumber,
      },
      kdpConfig: {
        bookId: newProjectId,
        title: title,
        subtitle: subtitle,
        authorName: editableFields.author,
        contributorName: editableFields.contributorName,
        contributorType: editableFields.contributorType,
        description: editableFields.descriptionHtml || editableFields.description,
        keywords: editableFields.keywords,
        categories: editableFields.categories,
        bookType: 'Puzzle Book',
        format: 'Paperback',
        trimSize: editableFields.trimSize,
        pageCount: editableFields.pageCount || 80,
        interiorType: editableFields.interiorType,
        paperType: editableFields.paperType,
        bleed: editableFields.bleed,
        coverFinish: editableFields.coverFinish,
        isbnType: 'Free KDP ISBN',
        aiContentType: editableFields.aiContentType,
        marketplace: editableFields.marketplace || 'amazon.com',
        publicationStatus: 'METADATA_READY',
        validationStatus: 'PASS',
        validationErrors: [],
        validationWarnings: [],
        metadataApprovalStatus: 'APPROVED',
        isPartOfSeries: editableFields.isPartOfSeries,
        seriesName: editableFields.seriesName,
        seriesNumber: editableFields.seriesNumber,
        editionNumber: editableFields.editionNumber,
        editionNotes: editableFields.editionNotes,
        readingAge: editableFields.readingAge,
        gradeRange: editableFields.gradeRange,
        language: editableFields.language,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      googleIntegration: importResult?.documentId
        ? {
            googleDocumentId: importResult.documentId,
            googleDocUrl: importResult.docUrl,
            googleLastSyncedAt: new Date().toISOString(),
            googleSyncStatus: 'synced',
            googleCreatedByStudio: false,
          }
        : undefined,
    };

    const initialDoc: DocumentModel = {
      id: newDocId,
      projectId: newProjectId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      pages: [
        {
          id: `page-${newProjectId}-1`,
          pageNumber: 1,
          backgroundColor: '#FFFFFF',
          notes: 'Title Page',
          elements: [
            {
              id: `el-text-title`,
              type: 'text',
              content: title.toUpperCase(),
              x: 100,
              y: 220,
              width: 600,
              height: 90,
              fontSize: 32,
              fontFamily: 'Outfit',
              fontWeight: 'bold',
              textAlign: 'center',
              color: '#111827',
              rotation: 0,
              opacity: 1,
              zIndex: 1,
              locked: false,
            },
            {
              id: `el-text-subtitle`,
              type: 'text',
              content: subtitle,
              x: 120,
              y: 320,
              width: 560,
              height: 50,
              fontSize: 16,
              fontFamily: 'Plus Jakarta Sans',
              fontWeight: 'normal',
              textAlign: 'center',
              color: '#4B5563',
              rotation: 0,
              opacity: 1,
              zIndex: 2,
              locked: false,
            },
            {
              id: `el-text-author`,
              type: 'text',
              content: `By ${editableFields.author}`,
              x: 120,
              y: 420,
              width: 560,
              height: 40,
              fontSize: 18,
              fontFamily: 'Plus Jakarta Sans',
              fontWeight: 'bold',
              textAlign: 'center',
              color: '#1F2937',
              rotation: 0,
              opacity: 1,
              zIndex: 3,
              locked: false,
            },
          ],
        },
      ],
    };

    createProject(newProject, initialDoc);
    showToast({
      type: 'success',
      title: 'New Book Created from Google Doc',
      message: `Created "${title}" with complete KDP metadata and specifications.`,
    });
    onClose();
    openProjectInEditor(newProjectId);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/70 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-5xl max-h-[92vh] flex flex-col bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl shadow-2xl overflow-hidden">
        {/* MODAL HEADER */}
        <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between bg-neutral-50/50 dark:bg-neutral-900/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shadow-xs">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-neutral-900 dark:text-white font-display">
                  Import from Google Docs
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 uppercase tracking-wider">
                  Auto-Mapper
                </span>
              </div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Automatically map Title, Subtitle, Author, Description, Keywords, & Categories into KDP Studio.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isConnected ? (
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="truncate max-w-[150px]">{connectedEmail}</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleConnectGoogle}
                disabled={isConnecting}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-xs"
              >
                {isConnecting ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Zap className="w-3.5 h-3.5" />
                )}
                <span>Connect Google</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* MODAL BODY */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* STEP 1: DOCUMENT SELECTION TABS */}
          {!importResult && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('drive')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                      activeTab === 'drive'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                    }`}
                  >
                    <Folder className="w-3.5 h-3.5" />
                    <span>My Google Drive Docs</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('link')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                      activeTab === 'link'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                    }`}
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Paste Doc Link / ID</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('templates')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                      activeTab === 'templates'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Sample KDP Metadata Docs</span>
                  </button>
                </div>

                {activeTab === 'drive' && isConnected && (
                  <button
                    type="button"
                    onClick={() => {
                      GoogleAuthService.getAccessToken().then(t => t && fetchRecentDriveDocs(t, searchQuery));
                    }}
                    disabled={isLoadingDocs}
                    className="text-xs text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300 flex items-center gap-1 font-semibold"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoadingDocs ? 'animate-spin' : ''}`} />
                    <span>Refresh</span>
                  </button>
                )}
              </div>

              {/* TAB 1: GOOGLE DRIVE DOCS LIST */}
              {activeTab === 'drive' && (
                <div className="space-y-3">
                  {!isConnected ? (
                    <div className="p-8 text-center rounded-2xl bg-neutral-50 dark:bg-neutral-800/40 border border-dashed border-neutral-300 dark:border-neutral-700 space-y-4">
                      <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto">
                        <FileText className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                          Connect Your Google Account
                        </h3>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-md mx-auto mt-1">
                          Grant read access to your Google Docs so KDP Studio can load and auto-fill your book metadata in real-time.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleConnectGoogle}
                        disabled={isConnecting}
                        className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-md inline-flex items-center gap-2"
                      >
                        {isConnecting ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <Zap className="w-4 h-4" />
                        )}
                        <span>Sign in with Google</span>
                      </button>
                    </div>
                  ) : (
                    <>
                      {/* Search bar */}
                      <div className="relative">
                        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={e => {
                            setSearchQuery(e.target.value);
                            GoogleAuthService.getAccessToken().then(
                              t => t && fetchRecentDriveDocs(t, e.target.value)
                            );
                          }}
                          placeholder="Search Google Docs in your Drive..."
                          className="w-full pl-10 pr-4 py-2 text-xs bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      {/* Docs list */}
                      {isLoadingDocs ? (
                        <div className="py-12 text-center text-xs text-neutral-500 flex flex-col items-center gap-2">
                          <RefreshCw className="w-5 h-5 animate-spin text-blue-500" />
                          <span>Loading your Google Docs...</span>
                        </div>
                      ) : driveDocs.length === 0 ? (
                        <div className="py-8 text-center text-xs text-neutral-500 border border-dashed border-neutral-200 dark:border-neutral-800 rounded-2xl">
                          No Google Docs found matching your query.
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[360px] overflow-y-auto pr-1">
                          {driveDocs.map(doc => (
                            <div
                              key={doc.id}
                              onClick={() => handleSelectDriveDoc(doc)}
                              className="group p-3.5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-850 hover:border-blue-500/50 hover:bg-blue-50/20 dark:hover:bg-blue-950/20 cursor-pointer transition-all flex items-start gap-3 shadow-xs"
                            >
                              <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                                <FileText className="w-4 h-4" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <h4 className="text-xs font-bold text-neutral-900 dark:text-white truncate group-hover:text-blue-600 dark:group-hover:text-blue-400">
                                    {doc.name}
                                  </h4>
                                  {doc.isStudioManaged && (
                                    <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 shrink-0">
                                      Studio
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5 truncate">
                                  Modified: {new Date(doc.modifiedTime).toLocaleDateString()}
                                  {doc.ownerName ? ` • ${doc.ownerName}` : ''}
                                </p>
                              </div>
                              <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all shrink-0 mt-2" />
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* TAB 2: PASTE LINK OR ID */}
              {activeTab === 'link' && (
                <div className="space-y-4 p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200 dark:border-neutral-800">
                  <div>
                    <label className="block text-xs font-bold text-neutral-800 dark:text-neutral-200 mb-1.5">
                      Google Doc URL or Document ID
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={docUrlOrId}
                        onChange={e => setDocUrlOrId(e.target.value)}
                        placeholder="https://docs.google.com/document/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit"
                        className="flex-1 px-3.5 py-2.5 text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <button
                        type="button"
                        onClick={handleFetchFromUrlOrId}
                        disabled={isParsing || !docUrlOrId.trim()}
                        className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-1.5 shrink-0"
                      >
                        {isParsing ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Zap className="w-3.5 h-3.5" />
                        )}
                        <span>Fetch & Map Fields</span>
                      </button>
                    </div>
                  </div>
                  <div className="text-[11px] text-neutral-500 flex items-start gap-1.5">
                    <Info className="w-3.5 h-3.5 text-blue-500 shrink-0 mt-0.5" />
                    <span>
                      You can paste any Google Docs link that your connected Google account has permission to view.
                    </span>
                  </div>
                </div>
              )}

              {/* TAB 3: SAMPLE TEMPLATES */}
              {activeTab === 'templates' && (
                <div className="space-y-3">
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    Test the automatic field mapping and one-tap export engine instantly with these pre-formatted KDP book records:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {SAMPLE_GOOGLE_DOC_TEMPLATES.map(tpl => (
                      <div
                        key={tpl.id}
                        onClick={() => handleSelectSampleTemplate(tpl.id)}
                        className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between space-y-3 ${
                          selectedTemplateId === tpl.id
                            ? 'border-blue-500 bg-blue-50/30 dark:bg-blue-950/30 shadow-xs ring-2 ring-blue-500/20'
                            : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-850 hover:border-neutral-300'
                        }`}
                      >
                        <div>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                            {tpl.category}
                          </span>
                          <h4 className="text-xs font-bold text-neutral-900 dark:text-white mt-2">
                            {tpl.name}
                          </h4>
                          <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1 line-clamp-2">
                            {tpl.description}
                          </p>
                        </div>
                        <button
                          type="button"
                          className="w-full py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-colors flex items-center justify-center gap-1.5"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Load & Parse</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 2: REVIEW & EDIT EXTRACTED KDP FIELDS */}
          {importResult && editableFields && (
            <div className="space-y-6 animate-fadeIn">
              {/* STATUS BANNER */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-blue-500/5 to-purple-500/10 border border-emerald-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                        Mapped from: {importResult.docTitle}
                      </h3>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                        {importResult.confidence.overall}% Confidence
                      </span>
                    </div>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                      All fields extracted. You can fine-tune any values below before confirming.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setImportResult(null);
                    setEditableFields(null);
                  }}
                  className="text-xs text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300 font-semibold underline self-start sm:self-auto"
                >
                  Choose another doc
                </button>
              </div>

              {/* TWO COLUMN MAPPING FORM */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* LEFT COLUMN: TITLE, SUBTITLE, AUTHOR, SPECS */}
                <div className="space-y-4">
                  {/* TITLE */}
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-xs font-bold text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5 text-blue-500" />
                        <span>KDP Book Title</span>
                      </label>
                      <span className="text-[10px] text-neutral-400">
                        {editableFields.title.length}/200 chars
                      </span>
                    </div>
                    <input
                      type="text"
                      value={editableFields.title}
                      onChange={e => setEditableFields({ ...editableFields, title: e.target.value })}
                      className="w-full px-3 py-2 text-xs font-bold bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* SUBTITLE */}
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-xs font-bold text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
                        <span>Subtitle</span>
                      </label>
                      <span className="text-[10px] text-neutral-400">
                        {editableFields.subtitle.length}/200 chars
                      </span>
                    </div>
                    <input
                      type="text"
                      value={editableFields.subtitle}
                      onChange={e => setEditableFields({ ...editableFields, subtitle: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* AUTHOR & CONTRIBUTOR */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-neutral-800 dark:text-neutral-200 mb-1">
                        Primary Author / Pen Name
                      </label>
                      <input
                        type="text"
                        value={editableFields.author}
                        onChange={e => setEditableFields({ ...editableFields, author: e.target.value })}
                        className="w-full px-3 py-2 text-xs bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-neutral-800 dark:text-neutral-200 mb-1">
                        Contributor (Optional)
                      </label>
                      <input
                        type="text"
                        value={editableFields.contributorName}
                        onChange={e =>
                          setEditableFields({ ...editableFields, contributorName: e.target.value })
                        }
                        placeholder="e.g. Alex Rivers (Illustrator)"
                        className="w-full px-3 py-2 text-xs bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  {/* CATEGORIES */}
                  <div>
                    <label className="block text-xs font-bold text-neutral-800 dark:text-neutral-200 mb-1.5 flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-amber-500" />
                      <span>KDP Categories (Browse Nodes)</span>
                    </label>
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={editableFields.categories[0] || ''}
                        onChange={e => handleCategoryChange(0, e.target.value)}
                        placeholder="Primary Category: e.g. Games & Activities / Puzzles"
                        className="w-full px-3 py-2 text-xs bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl"
                      />
                      <input
                        type="text"
                        value={editableFields.categories[1] || ''}
                        onChange={e => handleCategoryChange(1, e.target.value)}
                        placeholder="Secondary Category: e.g. Activity Books / General"
                        className="w-full px-3 py-2 text-xs bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl"
                      />
                    </div>
                  </div>

                  {/* PRINT SPECS CHIPS */}
                  <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700 space-y-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                      Detected Print & Format Specifications
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      <div className="p-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
                        <span className="text-[10px] text-neutral-400 block">Trim Size</span>
                        <span className="font-bold">{editableFields.trimSize}</span>
                      </div>
                      <div className="p-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
                        <span className="text-[10px] text-neutral-400 block">Pages</span>
                        <span className="font-bold">{editableFields.pageCount}p</span>
                      </div>
                      <div className="p-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
                        <span className="text-[10px] text-neutral-400 block">Interior</span>
                        <span className="font-bold">{editableFields.interiorType}</span>
                      </div>
                      <div className="p-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
                        <span className="text-[10px] text-neutral-400 block">Cover Finish</span>
                        <span className="font-bold">{editableFields.coverFinish}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* RIGHT COLUMN: DESCRIPTION & 7 KEYWORDS */}
                <div className="space-y-4">
                  {/* DESCRIPTION */}
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-xs font-bold text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-purple-500" />
                        <span>KDP Book Description (HTML Formatted)</span>
                      </label>
                      <span className="text-[10px] text-neutral-400">
                        {editableFields.description.length}/4000 chars
                      </span>
                    </div>
                    <textarea
                      rows={6}
                      value={editableFields.descriptionHtml || editableFields.description}
                      onChange={e =>
                        setEditableFields({
                          ...editableFields,
                          description: e.target.value.replace(/<[^>]+>/g, ' '),
                          descriptionHtml: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 text-xs font-mono bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* 7 KEYWORDS BOXES */}
                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="text-xs font-bold text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
                        <Hash className="w-3.5 h-3.5 text-emerald-500" />
                        <span>7 KDP Search Keyword Slots</span>
                      </label>
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">
                        {editableFields.keywords.filter(Boolean).length}/7 Slots Active
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {editableFields.keywords.map((kw, i) => (
                        <div key={i} className="relative">
                          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-neutral-400">
                            #{i + 1}
                          </span>
                          <input
                            type="text"
                            value={kw}
                            onChange={e => handleKeywordChange(i, e.target.value)}
                            maxLength={50}
                            placeholder={`Keyword Box ${i + 1}`}
                            className="w-full pl-8 pr-10 py-1.5 text-xs bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl focus:ring-2 focus:ring-blue-500"
                          />
                          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] text-neutral-400">
                            {kw.length}/50
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* MODAL FOOTER WITH ONE-TAP CONFIRMATION BUTTONS */}
        <div className="px-6 py-4 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-neutral-500 dark:text-neutral-400">
            {currentTarget ? (
              <span>Target Book: <b>{currentTarget.name}</b></span>
            ) : (
              <span>Ready to create or update book</span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 text-xs font-bold hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              Cancel
            </button>

            {editableFields && (
              <>
                <button
                  type="button"
                  onClick={handleCreateNewBookFromDoc}
                  className="px-4 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-800 dark:text-neutral-200 text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Create as New Book</span>
                </button>

                <button
                  type="button"
                  onClick={handleApplyToCurrentProject}
                  className="px-4 py-2.5 rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 text-xs font-bold hover:opacity-90 transition-all flex items-center gap-1.5 shadow-xs"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Apply to KDP Studio</span>
                </button>

                {/* HIGHLIGHTED ONE-TAP CONFIRMATION BEFORE EXPORT */}
                <button
                  type="button"
                  onClick={handleOneTapConfirmAndExport}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-bold transition-all shadow-md flex items-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>One-Tap Confirm & Export</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
