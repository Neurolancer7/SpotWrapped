'use client';

import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Music,
  Upload,
  X,
  CheckCircle,
  AlertCircle,
  Loader,
  Info,
} from 'lucide-react';
import type { WrappedStats } from '@/types';

// ─── Constants ──────────────────────────────────────────────────────────────
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
const MAX_TOTAL_SIZE = 150 * 1024 * 1024; // 150MB
const MAX_FILES = 10;

// ─── Types ──────────────────────────────────────────────────────────────────
interface ValidatedFile {
  file: File;
  id: string;
  sizeFormatted: string;
}

interface UploadResponse {
  success: boolean;
  message: string;
  errors: string[];
  warnings: string[];
  processedFiles: number;
  totalEntries: number;
  stats: WrappedStats | null;
  wrappedId?: string;
}

interface UploadAreaProps {
  onSuccess: (stats: WrappedStats) => void;
}

// ─── Utility: Format file size ───────────────────────────────────────────────
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

// ─── Utility: Validate files before upload ──────────────────────────────────
const validateFilesLocal = (
  files: File[]
): { valid: boolean; error?: string } => {
  if (files.length === 0) return { valid: false, error: 'No files selected' };

  if (files.length > MAX_FILES) {
    return { valid: false, error: `Maximum ${MAX_FILES} files allowed` };
  }

  let totalSize = 0;
  for (const file of files) {
    if (!file.name.endsWith('.json')) {
      return { valid: false, error: `"${file.name}" is not a JSON file` };
    }

    if (file.size > MAX_FILE_SIZE) {
      return {
        valid: false,
        error: `"${file.name}" exceeds 50MB limit (${formatFileSize(file.size)})`,
      };
    }

    totalSize += file.size;
  }

  if (totalSize > MAX_TOTAL_SIZE) {
    return {
      valid: false,
      error: `Total size exceeds 150MB limit (${formatFileSize(totalSize)})`,
    };
  }

  return { valid: true };
};

// ─── FileListItem Component ─────────────────────────────────────────────────
interface FileListItemProps {
  file: ValidatedFile;
  onRemove: (id: string) => void;
}

const FileListItem = ({ file, onRemove }: FileListItemProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 10 }}
      transition={{ duration: 0.2 }}
      className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10 hover:border-green-500/30 transition-colors"
    >
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <div className="flex-shrink-0">
          <Music className="w-5 h-5 text-green-400" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-white truncate">
            {file.file.name}
          </p>
          <p className="text-xs text-gray-400">{file.sizeFormatted}</p>
        </div>
      </div>
      <button
        onClick={() => onRemove(file.id)}
        className="flex-shrink-0 ml-2 p-1 hover:bg-red-500/20 rounded transition-colors"
        title="Remove file"
      >
        <X className="w-4 h-4 text-gray-400 hover:text-red-400" />
      </button>
    </motion.div>
  );
};

// ─── UploadProgress Component ────────────────────────────────────────────────
interface UploadProgressProps {
  progress: number;
  message: string;
}

const UploadProgress = ({ progress, message }: UploadProgressProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full"
    >
      <div className="flex items-center gap-3 mb-3">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        >
          <Loader className="w-5 h-5 text-green-400" />
        </motion.div>
        <p className="text-sm font-medium text-gray-300">{message}</p>
      </div>
      <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-green-400 to-emerald-500"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>
      <p className="text-xs text-gray-400 mt-2">{Math.round(progress)}%</p>
    </motion.div>
  );
};

// ─── SuccessMessage Component ────────────────────────────────────────────────
interface SuccessMessageProps {
  year: number;
  stats: WrappedStats;
  onViewResults: () => void;
}

const SuccessMessage = ({ year, stats, onViewResults }: SuccessMessageProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="w-full p-6 rounded-2xl bg-gradient-to-br from-green-500/20 to-emerald-500/10 border border-green-500/30"
    >
      <div className="flex items-start gap-4">
        <CheckCircle className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
        <div className="flex-1">
          <h3 className="text-lg font-bold text-green-300 mb-1">
            Success! Your {year} Wrapped is ready
          </h3>
          <p className="text-sm text-gray-300 mb-4">
            Analyzed {stats.totalSongsPlayed.toLocaleString()} tracks with{' '}
            {stats.totalMinutes.toLocaleString()} minutes of listening.
          </p>
          <button
            onClick={onViewResults}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-green-500 hover:bg-green-600 text-white font-medium transition-colors"
          >
            View Your Stats
          </button>
        </div>
      </div>
    </motion.div>
  );
};

// ─── ErrorMessage Component ─────────────────────────────────────────────────
interface ErrorMessageProps {
  title: string;
  errors: string[];
  onRetry: () => void;
}

const ErrorMessage = ({ title, errors, onRetry }: ErrorMessageProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="w-full p-6 rounded-2xl bg-gradient-to-br from-red-500/20 to-orange-500/10 border border-red-500/30"
    >
      <div className="flex items-start gap-4">
        <AlertCircle className="w-6 h-6 text-red-400 flex-shrink-0 mt-1" />
        <div className="flex-1">
          <h3 className="text-lg font-bold text-red-300 mb-2">{title}</h3>
          <ul className="space-y-1 mb-4">
            {errors.map((error, idx) => (
              <li key={idx} className="text-sm text-gray-300">
                • {error}
              </li>
            ))}
          </ul>
          <button
            onClick={onRetry}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white font-medium transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    </motion.div>
  );
};

// ─── InfoBox Component ───────────────────────────────────────────────────────
const InfoBox = () => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <motion.div
      className="w-full rounded-lg bg-blue-500/10 border border-blue-500/30 p-4 cursor-pointer"
      onClick={() => setIsExpanded(!isExpanded)}
    >
      <div className="flex items-center gap-3">
        <Info className="w-5 h-5 text-blue-400 flex-shrink-0" />
        <p className="text-sm text-blue-300 font-medium">
          How to get your data
        </p>
      </div>
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="mt-3 text-sm text-gray-300 space-y-2"
          >
            <ol className="list-decimal list-inside space-y-1">
              <li>Go to Spotify account settings</li>
              <li>
                Privacy &rarr; &ldquo;Download extended streaming history&rdquo; (takes 30 days)
              </li>
              <li>Extract the downloaded .zip file</li>
              <li>Upload all StreamingHistory*.json files here</li>
            </ol>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// ─── Main UploadArea Component ───────────────────────────────────────────────
export const UploadArea = ({ onSuccess }: UploadAreaProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFiles, setSelectedFiles] = useState<ValidatedFile[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<
    'idle' | 'success' | 'error'
  >('idle');
  const [uploadResponse, setUploadResponse] = useState<UploadResponse | null>(
    null
  );

  // Handle file selection from input
  const handleFileSelect = useCallback(
    (files: FileList | null) => {
      if (!files) return;

      const fileArray = Array.from(files);
      const validation = validateFilesLocal(fileArray);

      if (!validation.valid) {
        setValidationError(validation.error || 'Invalid files');
        setSelectedFiles([]);
        return;
      }

      const validatedFiles = fileArray.map((file) => ({
        file,
        id: Math.random().toString(36),
        sizeFormatted: formatFileSize(file.size),
      }));

      setSelectedFiles(validatedFiles);
      setValidationError(null);

      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    },
    []
  );

  // Handle drag events
  const handleDrag = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();

      if (e.type === 'dragenter' || e.type === 'dragover') {
        setDragActive(true);
      } else if (e.type === 'dragleave') {
        setDragActive(false);
      }
    },
    []
  );

  // Handle drop
  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);

      const files = e.dataTransfer.files;
      handleFileSelect(files);
    },
    [handleFileSelect]
  );

  // Remove file from selection
  const removeFile = useCallback((id: string) => {
    setSelectedFiles((prev) => prev.filter((f) => f.id !== id));
    setValidationError(null);
  }, []);

  // Handle upload
  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;

    setIsUploading(true);
    setUploadProgress(0);
    setUploadStatus('idle');

    try {
      const formData = new FormData();
      selectedFiles.forEach((validatedFile) => {
        formData.append('files', validatedFile.file);
      });

      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          const newProgress = prev + Math.random() * 20;
          return Math.min(newProgress, 90);
        });
      }, 300);

      const response = await fetch('/api/wrapped/upload', {
        method: 'POST',
        body: formData,
      });

      clearInterval(progressInterval);
      setUploadProgress(95);

      const data: UploadResponse = await response.json();
      setUploadResponse(data);

      if (data.success && data.stats) {
        setUploadProgress(100);
        setUploadStatus('success');
        onSuccess(data.stats);
      } else {
        setUploadStatus('error');
      }
    } catch (error) {
      setUploadStatus('error');
      setUploadResponse({
        success: false,
        message: 'Upload failed',
        errors: [
          error instanceof Error
            ? error.message
            : 'Unknown error occurred',
        ],
        warnings: [],
        processedFiles: 0,
        totalEntries: 0,
        stats: null,
      });
    } finally {
      setIsUploading(false);
    }
  };

  // Retry upload
  const handleRetry = () => {
    setUploadStatus('idle');
    setUploadResponse(null);
    setUploadProgress(0);
  };

  const totalSize = selectedFiles.reduce((sum, f) => sum + f.file.size, 0);
  const isValid =
    selectedFiles.length > 0 && !validationError && !isUploading;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-3xl mx-auto"
    >
      {/* Hero Section */}
      <div className="mb-12 text-center">
        <h1 className="text-5xl md:text-6xl font-black mb-4 bg-gradient-to-r from-green-400 to-emerald-500 bg-clip-text text-transparent">
          Upload Your Spotify Data
        </h1>
        <p className="text-lg md:text-xl text-gray-300 font-light max-w-2xl mx-auto">
          Get your personal Wrapped stats &amp; deeper insights &mdash; 100% private, no
          Spotify login needed.
        </p>
      </div>

      {/* Main Content */}
      <div className="space-y-6">
        {/* Upload Status States */}
        {isUploading && (
          <UploadProgress
            progress={uploadProgress}
            message="Processing your Spotify history..."
          />
        )}

        {uploadStatus === 'success' && uploadResponse?.stats && (
          <SuccessMessage
            year={uploadResponse.stats.year}
            stats={uploadResponse.stats}
            onViewResults={() => {
              // Scroll to stats or trigger navigation
              const statsElement = document.querySelector(
                '[data-scroll-to-stats]'
              );
              if (statsElement) {
                statsElement.scrollIntoView({ behavior: 'smooth' });
              }
            }}
          />
        )}

        {uploadStatus === 'error' && uploadResponse && (
          <ErrorMessage
            title={uploadResponse.message}
            errors={uploadResponse.errors}
            onRetry={handleRetry}
          />
        )}

        {uploadStatus === 'idle' && !isUploading && (
          <>
            {/* Drag and Drop Zone */}
            <motion.div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              animate={{
                borderColor: dragActive ? 'rgb(74, 222, 128)' : 'rgba(255, 255, 255, 0.1)',
                backgroundColor: dragActive
                  ? 'rgba(74, 222, 128, 0.05)'
                  : 'transparent',
              }}
              className="relative w-full p-12 rounded-2xl border-2 border-dashed transition-colors cursor-pointer overflow-hidden"
            >
              {/* Background gradient on hover */}
              <div
                className={`absolute inset-0 transition-opacity duration-300 ${
                  dragActive ? 'opacity-100' : 'opacity-0'
                }`}
                style={{
                  background:
                    'radial-gradient(circle at center, rgba(74, 222, 128, 0.1), transparent)',
                }}
              />

              {/* Content */}
              <div className="relative z-10 text-center">
                <motion.div
                  animate={{ y: dragActive ? -4 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Upload
                    className={`w-12 h-12 mx-auto mb-4 transition-colors ${
                      dragActive ? 'text-green-400' : 'text-gray-400'
                    }`}
                  />
                </motion.div>

                <h3 className="text-xl font-bold text-white mb-2">
                  Drop your files here
                </h3>
                <p className="text-gray-400 mb-4">
                  or{' '}
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="text-green-400 hover:text-green-300 font-semibold underline"
                  >
                    browse
                  </button>
                </p>
                <p className="text-sm text-gray-500">
                  JSON files up to 50MB each (max 150MB total)
                </p>
              </div>

              {/* Hidden input */}
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".json,application/json"
                onChange={(e) => handleFileSelect(e.target.files)}
                className="hidden"
                aria-label="Select Spotify history files"
              />
            </motion.div>

            {/* Validation Error */}
            <AnimatePresence>
              {validationError && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex items-center gap-3 p-4 rounded-lg bg-red-500/20 border border-red-500/30"
                >
                  <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                  <p className="text-sm text-red-300">{validationError}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Selected Files List */}
            <AnimatePresence>
              {selectedFiles.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {selectedFiles.length} file
                        {selectedFiles.length !== 1 ? 's' : ''} selected
                      </p>
                      <p className="text-xs text-gray-400">
                        Total: {formatFileSize(totalSize)}
                      </p>
                    </div>
                    <button
                      onClick={() => setSelectedFiles([])}
                      className="text-xs text-gray-400 hover:text-gray-300 transition-colors"
                    >
                      Clear all
                    </button>
                  </div>

                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {selectedFiles.map((file) => (
                      <FileListItem
                        key={file.id}
                        file={file}
                        onRemove={removeFile}
                      />
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Upload Button */}
            <motion.button
              onClick={handleUpload}
              disabled={!isValid}
              whileHover={isValid ? { scale: 1.02 } : {}}
              whileTap={isValid ? { scale: 0.98 } : {}}
              className={`w-full py-3 px-6 rounded-xl font-bold text-lg transition-all duration-200 flex items-center justify-center gap-2 ${
                isValid
                  ? 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-lg'
                  : 'bg-gray-700 text-gray-400 cursor-not-allowed'
              }`}
            >
              <Music className="w-5 h-5" />
              Analyze My Data
            </motion.button>

            {/* Info Box */}
            <InfoBox />
          </>
        )}
      </div>
    </motion.div>
  );
};
