"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { cn } from "@/lib/utils";
import {
  X,
  Upload,
  Loader2,
  FileText,
  Trash2,
  RefreshCw,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
import Image from "next/image";

interface KBDocument {
  id: string;
  filename: string;
  title: string;
  fileType: string;
  fileSize: number;
  totalChunks: number;
  status: "pending" | "processing" | "ready" | "error";
  createdAt: string;
  errorMessage?: string;
}

interface KnowledgeBaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  schoolId?: string;
  onDocumentCountChange?: (count: number) => void;
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getFileIcon(fileType: string) {
  // Normalize to lowercase for comparison
  const type = fileType?.toLowerCase() || "";

  // Handle both file extensions and MIME types
  if (type === "pdf" || type === "application/pdf") {
    return <Image src="/integrations/pdf.webp" alt="PDF" width={20} height={20} className="w-5 h-5 object-contain" />;
  }

  if (
    type === "doc" ||
    type === "docx" ||
    type === "application/msword" ||
    type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    return <Image src="/integrations/googledocs.svg" alt="Document" width={20} height={20} className="w-5 h-5" />;
  }

  if (
    type === "xls" ||
    type === "xlsx" ||
    type === "csv" ||
    type === "application/vnd.ms-excel" ||
    type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
    type === "text/csv"
  ) {
    return <Image src="/integrations/googlesheets.svg" alt="Spreadsheet" width={20} height={20} className="w-5 h-5" />;
  }

  return <FileText className="w-5 h-5 text-gray-500" />;
}

function DocumentRow({
  document,
  onDelete,
  isDeleting,
}: {
  document: KBDocument;
  onDelete: (id: string) => void;
  isDeleting: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-4 border-b border-gray-100 dark:border-[#3a3a3a] last:border-0">
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <div className="flex-shrink-0">{getFileIcon(document.fileType)}</div>
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-gray-900 dark:text-[#e5e5e5] truncate">
            {document.title || document.filename}
          </h3>
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-[#e5e5e5]/50">
            <span>{formatFileSize(document.fileSize)}</span>
            <span>·</span>
            <span>{document.totalChunks || 0} chunks</span>
            <span>·</span>
            <span>{formatDate(document.createdAt)}</span>
          </div>
        </div>
        {/* Status indicator */}
        <div className="flex-shrink-0">
          {document.status === "processing" && (
            <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400 text-sm">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Processing
            </span>
          )}
          {document.status === "ready" && (
            <span className="flex items-center gap-1 text-green-600 dark:text-green-400 text-sm">
              <CheckCircle className="w-3.5 h-3.5" />
              Ready
            </span>
          )}
          {document.status === "error" && (
            <span
              className="flex items-center gap-1 text-red-600 dark:text-red-400 text-sm"
              title={document.errorMessage}
            >
              <AlertCircle className="w-3.5 h-3.5" />
              Failed
            </span>
          )}
        </div>
      </div>
      <button
        onClick={() => onDelete(document.id)}
        disabled={isDeleting}
        className="ml-4 p-2 text-gray-400 dark:text-[#e5e5e5]/50 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors disabled:opacity-50"
        title="Delete document"
      >
        {isDeleting ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Trash2 className="w-4 h-4" />
        )}
      </button>
    </div>
  );
}

export function KnowledgeBaseModal({
  isOpen,
  onClose,
  schoolId = "default-school",
  onDocumentCountChange,
}: KnowledgeBaseModalProps) {
  const [documents, setDocuments] = useState<KBDocument[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch documents
  const fetchDocuments = useCallback(async () => {
    try {
      setError(null);
      const response = await fetch(`/api/knowledge-base?schoolId=${schoolId}`);

      if (!response.ok) {
        throw new Error("Failed to fetch documents");
      }

      const data = await response.json();
      setDocuments(data.documents || []);
      onDocumentCountChange?.(data.documents?.length || 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load documents");
    } finally {
      setIsLoading(false);
    }
  }, [schoolId, onDocumentCountChange]);

  useEffect(() => {
    if (isOpen) {
      fetchDocuments();
    }
  }, [isOpen, fetchDocuments]);

  // Handle file upload
  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const file = files[0];
    const validTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
    ];

    if (!validTypes.includes(file.type)) {
      setError("Invalid file type. Please upload PDF, DOCX, or TXT files.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File too large. Maximum size is 10MB.");
      return;
    }

    setIsUploading(true);
    setError(null);
    setUploadProgress("Uploading...");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("schoolId", schoolId);

      const response = await fetch("/api/knowledge-base/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Upload failed");
      }

      setUploadProgress("Processing document...");
      await fetchDocuments();
      setUploadProgress(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setIsUploading(false);
      setUploadProgress(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  // Handle delete
  const handleDelete = async (documentId: string) => {
    setDeletingId(documentId);
    setError(null);

    try {
      const response = await fetch(
        `/api/knowledge-base/${documentId}?schoolId=${schoolId}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Delete failed");
      }

      await fetchDocuments();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeletingId(null);
    }
  };

  // Handle drag and drop
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    handleUpload(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  if (!isOpen) return null;

  const completedCount = documents.filter(
    (d) => d.status === "ready"
  ).length;

  return (
    <div className="fixed inset-0 z-50 bg-gray-50 dark:bg-[#171717] flex flex-col overflow-hidden">
      {/* Header */}
      <header className="flex-shrink-0 bg-white dark:bg-[#202123] border-b border-gray-200 dark:border-[#3a3a3a]">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg overflow-hidden">
              <svg
                width="32"
                height="32"
                viewBox="0 0 49 48"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect
                  x="0.25"
                  width="48"
                  height="48"
                  rx="12"
                  fill="url(#paint0_linear_kb)"
                />
                <path
                  d="M18.1746 18.3541H22.1289C25.5999 12.5952 31.0042 12.3754 34.2556 12.9909C34.7828 13.0788 35.1782 13.4744 35.2661 14.002C35.8812 17.2551 35.6615 22.6623 29.9058 26.1352V30.0917C29.9058 31.1907 29.2907 32.2457 28.324 32.8172L24.4576 35.1032C24.1061 35.2791 23.7106 35.323 23.4031 35.1032C23.0516 34.9274 22.8758 34.5757 22.8758 34.18V29.1685C22.8758 28.1574 22.4804 27.1902 21.7774 26.4869C21.0744 25.7835 20.1078 25.3878 19.0973 25.3878H14.0884C13.693 25.3878 13.3415 25.212 13.1657 24.8603C12.9461 24.5526 12.9461 24.1569 13.1657 23.8052L15.4505 19.9367C16.0217 18.9695 17.0761 18.3541 18.1746 18.3541ZM29.9058 16.5957C28.8952 16.5957 28.1483 17.387 28.1483 18.3541C28.1483 19.3652 28.8952 20.1125 29.9058 20.1125C30.8724 20.1125 31.6633 19.3652 31.6633 18.3541C31.6633 17.387 30.8724 16.5957 29.9058 16.5957Z"
                  fill="white"
                />
                <path
                  d="M20.328 33.3886C18.1751 35.5866 13.0345 35.2349 13.0345 35.2349C13.0345 35.2349 12.683 30.0915 14.8359 27.9374C16.3737 26.4427 18.8342 26.4427 20.328 27.9374C21.8219 29.4321 21.8219 31.8939 20.328 33.3886ZM18.263 30.0036C17.7797 29.476 16.9449 29.476 16.4616 30.0036C15.7146 30.7069 15.8465 32.4214 15.8465 32.4214C15.8465 32.4214 17.56 32.5533 18.263 31.806C18.7902 31.3224 18.7902 30.4871 18.263 30.0036Z"
                  fill="url(#paint1_linear_kb)"
                />
                <defs>
                  <linearGradient
                    id="paint0_linear_kb"
                    x1="46.823"
                    y1="0"
                    x2="2.19791"
                    y2="46.3463"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop stopColor="#5533E2" stopOpacity="0.909804" />
                    <stop offset="0.782165" stopColor="#2F1E7F" />
                  </linearGradient>
                  <linearGradient
                    id="paint1_linear_kb"
                    x1="20.1517"
                    y1="28.024"
                    x2="13.0309"
                    y2="34.6684"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0.112544" stopColor="#FF707E" />
                    <stop offset="0.949303" stopColor="#FFA3AC" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <h1 className="text-lg font-semibold text-gray-900 dark:text-[#e5e5e5]">
              Knowledge Base
            </h1>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-gray-400 dark:text-[#e5e5e5]/50 hover:text-gray-600 dark:hover:text-[#e5e5e5] hover:bg-gray-100 dark:hover:bg-[#3a3a3a] transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-6 py-8">
        {/* Description */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-[#e5e5e5] mb-2">
            Documents
          </h2>
          <p className="text-gray-500 dark:text-[#e5e5e5]/60">
            Upload institutional documents like course catalogs, policy handbooks,
            and degree requirements. The AI advisor will search these documents to
            provide accurate, source-backed answers.
          </p>
        </div>

        {/* Upload area */}
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          className={cn(
            "mb-6 border-2 border-dashed rounded-xl p-8 text-center transition-colors",
            isUploading
              ? "border-violet-300 dark:border-violet-500/50 bg-violet-50 dark:bg-violet-500/10"
              : "border-gray-200 dark:border-[#3a3a3a] hover:border-violet-300 dark:hover:border-violet-500/50"
          )}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
            onChange={(e) => handleUpload(e.target.files)}
            className="hidden"
            id="file-upload"
            disabled={isUploading}
          />
          {isUploading ? (
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
              <p className="text-sm text-gray-600 dark:text-[#e5e5e5]/70">
                {uploadProgress}
              </p>
            </div>
          ) : (
            <label
              htmlFor="file-upload"
              className="cursor-pointer flex flex-col items-center gap-2"
            >
              <Upload className="w-8 h-8 text-gray-400 dark:text-[#e5e5e5]/40" />
              <p className="text-sm text-gray-600 dark:text-[#e5e5e5]/70">
                <span className="text-violet-600 dark:text-violet-400 font-medium">
                  Click to upload
                </span>{" "}
                or drag and drop
              </p>
              <p className="text-xs text-gray-400 dark:text-[#e5e5e5]/40">
                PDF, DOCX, or TXT (max 10MB)
              </p>
            </label>
          )}
        </div>

        {/* Status bar */}
        <div className="flex items-center justify-between mb-6">
          <span className="text-sm text-gray-500 dark:text-[#e5e5e5]/50">
            {completedCount} of {documents.length} documents ready
          </span>
          <button
            onClick={() => {
              setIsLoading(true);
              fetchDocuments();
            }}
            disabled={isLoading}
            className="flex items-center gap-2 text-sm text-gray-500 dark:text-[#e5e5e5]/60 hover:text-gray-700 dark:hover:text-[#e5e5e5] transition-colors disabled:opacity-50"
          >
            <RefreshCw
              className={cn("w-4 h-4", isLoading && "animate-spin")}
            />
            Refresh
          </button>
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {error}
          </div>
        )}

        {/* Documents list */}
        <div className="bg-white dark:bg-[#202123] rounded-xl border border-gray-200 dark:border-[#3a3a3a] px-6">
          {isLoading ? (
            <div className="py-12 flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
            </div>
          ) : documents.length === 0 ? (
            <div className="py-12 text-center text-gray-500 dark:text-[#e5e5e5]/50">
              <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-[#3a3a3a]" />
              <p>No documents uploaded yet</p>
              <p className="text-sm mt-1">
                Upload your first document to get started
              </p>
            </div>
          ) : (
            documents.map((doc) => (
              <DocumentRow
                key={doc.id}
                document={doc}
                onDelete={handleDelete}
                isDeleting={deletingId === doc.id}
              />
            ))
          )}
        </div>

        {/* Help text */}
        <p className="mt-6 text-sm text-gray-400 dark:text-[#e5e5e5]/40 text-center">
          Documents are automatically processed and indexed for semantic search.
          The AI advisor can reference these documents when answering questions.
        </p>
        </div>
      </main>
    </div>
  );
}
