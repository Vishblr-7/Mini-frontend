import { motion, AnimatePresence } from 'framer-motion';
import React, { useCallback, useRef, useState } from 'react';
import { Button } from './Button';

interface UploadCardProps {
  onFile: (file: File) => void;
  maxSizeInMB?: number;
  acceptedTypes?: string[];
}

type FileError = 'size' | 'type' | null;

const DEFAULT_ACCEPTED_TYPES = ['.pdf', 'application/pdf'];
const DEFAULT_MAX_SIZE_MB = 10;

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const FileIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className="text-primary-500"
  >
    <path
      d="M13 2H6C4.89543 2 4 2.89543 4 4V20C4 21.1046 4.89543 22 6 22H18C19.1046 22 20 21.1046 20 20V9M13 2L20 9M13 2V8C13 8.55228 13.4477 9 14 9H20"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const UploadIcon = () => (
  <svg
    width="40"
    height="40"
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className="text-primary-400"
  >
    <path
      d="M20 6.66667V33.3333M10 16.6667L20 6.66667L30 16.6667"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const UploadCard: React.FC<UploadCardProps> = ({
  onFile,
  maxSizeInMB = DEFAULT_MAX_SIZE_MB,
  acceptedTypes = DEFAULT_ACCEPTED_TYPES,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<FileError>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const maxSizeInBytes = maxSizeInMB * 1024 * 1024;

  const validateFile = (fileToValidate: File): FileError => {
    if (fileToValidate.size > maxSizeInBytes) return 'size';
    if (!acceptedTypes.some(type => 
      fileToValidate.type === type || 
      type.startsWith('.') && fileToValidate.name.endsWith(type)
    )) return 'type';
    return null;
  };

  const handleFile = useCallback((fileToHandle: File) => {
    const fileError = validateFile(fileToHandle);
    setError(fileError);
    const announceElement = document.getElementById('file-announce');
    if (fileError) {
      const msg = fileError === 'size' ? `File must be under ${maxSizeInMB}MB` : `Only PDF files are supported`;
      setErrorMessage(msg);
      if (announceElement) announceElement.textContent = msg;
      return;
    }

    // success
    setErrorMessage('');
    setFile(fileToHandle);
    // Announce file selection to screen readers
    if (announceElement) {
      announceElement.textContent = `File ready: ${fileToHandle.name}`;
    }
  }, [maxSizeInBytes, acceptedTypes]);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files?.length) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, [handleFile]);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fileInputRef.current?.click();
    } else if (e.key === 'Escape') {
      handleClear();
    }
  }, []);

  const handleClear = useCallback(() => {
    setFile(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    const announceElement = document.getElementById('file-announce');
    if (announceElement) announceElement.textContent = '';
    setErrorMessage('');
  }, []);

  const handleSubmit = useCallback(() => {
    if (file) onFile(file);
  }, [file, onFile]);

  return (
    <div className="w-full">
      <div
        className={`
          relative rounded-large p-8 
          border-2 border-dashed transition-all duration-200
          ${isDragging ? 'border-primary-400 shadow-lg bg-primary-50/50' : 'border-neutral-200 hover:border-primary-300'}
          flex flex-col items-center justify-center gap-4
          cursor-pointer
        `}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="button"
        aria-label="Click or drag and drop to upload a file"
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept={acceptedTypes.join(',')}
          onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])}
          aria-label="File upload input"
        />

        <AnimatePresence mode="wait">
          {!file ? (
            <motion.div
              key="upload-prompt"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col items-center gap-4 text-center"
            >
              <motion.div
                animate={{
                  scale: isDragging ? 1.05 : 1,
                }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
              >
                <UploadIcon />
              </motion.div>
              <div>
                <p className="text-lg font-medium text-neutral-700">
                  Drag and drop your file here
                </p>
                <p className="text-sm text-neutral-500 mt-1">
                  or click to browse (PDF up to {maxSizeInMB}MB)
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="file-preview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-center gap-3 text-left w-full max-w-md"
            >
              <FileIcon />
              <div className="flex-1 min-w-0">
                <p className="text-base font-medium text-neutral-700 truncate">
                  {file.name}
                </p>
                <p className="text-sm text-neutral-500">
                  {formatFileSize(file.size)}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error messages */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 5 }}
              className="absolute bottom-2 left-1/2 transform -translate-x-1/2 text-sm text-red-500 bg-white px-3 py-1 rounded-md shadow-sm"
            >
              {error === 'size' && `File must be under ${maxSizeInMB}MB`}
              {error === 'type' && 'Only PDF files are supported'}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Visible deterministic error element for tests and a11y */}
        {errorMessage && (
          <div role="alert" data-testid="upload-error" className="text-sm text-red-500 mt-2">
            {errorMessage}
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex justify-end gap-3 mt-4">
        {file && (
          <>
            <Button
              variant="secondary"
              onClick={(e) => {
                e.stopPropagation();
                handleClear();
              }}
            >
              Clear
            </Button>
            <Button
              variant="primary"
              onClick={(e) => {
                e.stopPropagation();
                handleSubmit();
              }}
            >
              Start Summarisation
            </Button>
          </>
        )}
      </div>

      {/* Screen reader announcements */}
      <div
        id="file-announce"
        role="status"
        aria-live="polite"
        className="sr-only"
      ></div>
    </div>
  );
};

UploadCard.displayName = 'UploadCard';