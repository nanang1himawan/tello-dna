import { Paperclip, FileText, Loader2, Plus } from 'lucide-react';
import { getTimeAgo } from '../../lib/utils';

export default function TaskAttachments({
    task,
    attachments,
    fileInputRef,
    handleFileUpload,
    setPreviewImage,
    canEdit,
    deleteAttachmentMutation,
    isUploading
}) {
    if (!task) return null;

    return (
        <div>
            <div className="flex items-center gap-2 mb-4">
                <Paperclip className="w-4 h-4 text-text-muted" />
                <p className="text-xs text-text-muted font-medium">ATTACHMENTS</p>
            </div>
            <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileUpload}
                className="hidden"
                accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt,.zip"
            />

            {attachments.length > 0 && (
                <div className="space-y-4 mb-4">
                    {attachments.map((attachment) => {
                        const isImage = attachment.file_type?.startsWith('image/') || attachment.mime_type?.startsWith('image/');
                        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/project-gemini/project-03/backend';
                        const fileUrl = `${API_URL}/${attachment.file_path}`;
                        const timeAgo = getTimeAgo(attachment.created_at);

                        return (
                            <div key={attachment.id} className="flex gap-4">
                                {/* Thumbnail */}
                                {isImage ? (
                                    <button
                                        onClick={() => setPreviewImage({ url: fileUrl, name: attachment.original_name || attachment.filename })}
                                        className="w-28 h-20 rounded-lg bg-surface overflow-hidden flex-shrink-0 hover:opacity-80 transition-opacity"
                                    >
                                        <img
                                            src={fileUrl}
                                            alt={attachment.original_name || attachment.filename}
                                            className="w-full h-full object-cover"
                                        />
                                    </button>
                                ) : (
                                    <div className="w-28 h-20 rounded-lg bg-surface flex items-center justify-center flex-shrink-0">
                                        <FileText className="w-8 h-8 text-text-muted" />
                                    </div>
                                )}

                                {/* Info & Actions */}
                                <div className="flex-1 min-w-0 py-1">
                                    <div className="flex items-center gap-1 mb-1">
                                        <a
                                            href={fileUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-sm font-medium text-white hover:underline truncate"
                                        >
                                            {attachment.original_name || attachment.filename}
                                        </a>
                                        <span className="text-text-muted">↗</span>
                                    </div>
                                    <p className="text-xs text-text-muted mb-2">
                                        {timeAgo}
                                        {attachment.file_size && ` • ${(attachment.file_size / 1024).toFixed(1)} KB`}
                                    </p>
                                    <div className="flex items-center gap-3 text-xs">
                                        <a
                                            href={fileUrl}
                                            download
                                            className="text-text-muted hover:text-white hover:underline"
                                        >
                                            Download
                                        </a>
                                        {canEdit && (
                                            <button
                                                onClick={() => {
                                                    if (confirm('Hapus attachment ini?')) {
                                                        deleteAttachmentMutation.mutate(attachment.id);
                                                    }
                                                }}
                                                className="text-text-muted hover:text-red-400 hover:underline"
                                            >
                                                Delete
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Add Attachment Button */}
            <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="flex items-center gap-2 px-4 py-2 bg-surface hover:bg-surface-light rounded-lg text-white text-sm transition-colors disabled:opacity-50"
            >
                {isUploading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                    <Plus className="w-4 h-4" />
                )}
                Add an attachment
            </button>
        </div>
    );
}
