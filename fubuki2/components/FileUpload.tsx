
import React, { useRef, useState } from 'react';
import { Attachment, KnowledgeItem } from '../types';

interface FileUploadProps {
  onFilesSelect?: (files: Attachment[]) => void;
  onKnowledgeItemsSelect?: (items: KnowledgeItem[]) => void;
  disabled?: boolean;
  multiple?: boolean;
  mode?: 'attachment' | 'knowledge';
}

const FileUpload: React.FC<FileUploadProps> = ({ 
  onFilesSelect, 
  onKnowledgeItemsSelect,
  disabled, 
  multiple = true,
  mode = 'attachment'
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'done'>('idle');
  const [progress, setProgress] = useState(0);
  const [fileCount, setFileCount] = useState(0);

  const processFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    setStatus('uploading');
    setProgress(0);
    setFileCount(files.length);

    const results: any[] = [];
    const totalFiles = files.length;

    for (let i = 0; i < totalFiles; i++) {
      const file = files[i];
      const data = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = (event) => resolve(event.target?.result as string);
        reader.readAsDataURL(file);
      });

      if (mode === 'attachment') {
        results.push({
          name: file.name,
          mimeType: file.type,
          data: data,
        });
      } else {
        results.push({
          id: Math.random().toString(36).substr(2, 9),
          name: file.name,
          type: 'file',
          source: 'Local Upload',
          data: data,
          mimeType: file.type || 'application/pdf',
          isActive: true
        });
      }
      // Artificial slight delay for visual satisfaction if processing is too fast
      await new Promise(r => setTimeout(r, 50)); 
      setProgress(((i + 1) / totalFiles) * 100);
    }

    setStatus('done');
    
    // Hand off files
    setTimeout(() => {
      if (mode === 'attachment' && onFilesSelect) onFilesSelect(results);
      if (mode === 'knowledge' && onKnowledgeItemsSelect) onKnowledgeItemsSelect(results);
      
      // Reset after a delay so user sees "Done"
      setTimeout(() => {
        setStatus('idle');
        setProgress(0);
        setFileCount(0);
      }, 1500);
    }, 500);

    if (fileInputRef.current) fileInputRef.current.value = '';
    if (folderInputRef.current) folderInputRef.current.value = '';
  };

  const radius = 10;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="flex items-center gap-2">
      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => processFiles(e.target.files)}
        className="hidden"
        multiple={multiple}
        accept="application/pdf,image/png,image/jpeg,image/webp,text/plain"
        disabled={disabled || status === 'uploading'}
      />
      <input
        type="file"
        ref={folderInputRef}
        onChange={(e) => processFiles(e.target.files)}
        className="hidden"
        // @ts-ignore
        webkitdirectory=""
        directory=""
        multiple
        disabled={disabled || status === 'uploading'}
      />
      
      <div className="relative flex items-center gap-3">
        {status !== 'idle' && (
           <div className="flex flex-col items-end">
             <div className="flex items-center gap-2 mb-1">
               <span className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest">
                 {status === 'uploading' ? `Loading ${fileCount} files...` : `Ready`}
               </span>
               <div className="w-16 h-1 bg-zinc-800 rounded-full overflow-hidden">
                 <div 
                   className={`h-full transition-all duration-300 ${status === 'done' ? 'bg-green-500' : 'bg-white'}`} 
                   style={{ width: `${progress}%` }}
                 ></div>
               </div>
             </div>
           </div>
        )}

        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled || status === 'uploading'}
          title={mode === 'knowledge' ? "Upload PDFs (Handwritten supported)" : "Attach File"}
          className={`relative p-2 transition-all flex items-center justify-center rounded-full border ${status === 'done' ? 'bg-green-500 text-black border-green-500' : 'bg-zinc-900/50 text-zinc-500 hover:text-white border-zinc-800'}`}
        >
            {status === 'done' ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
              </svg>
            )}
        </button>
      </div>

      {mode === 'knowledge' && (
        <button
          onClick={() => folderInputRef.current?.click()}
          disabled={disabled || status === 'uploading'}
          title="Upload Folder (Recursive)"
          className="relative p-2 text-zinc-500 hover:text-white transition-colors disabled:opacity-50 flex items-center justify-center bg-zinc-900/50 rounded-full border border-zinc-800"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
          </svg>
        </button>
      )}
    </div>
  );
};

export default FileUpload;
