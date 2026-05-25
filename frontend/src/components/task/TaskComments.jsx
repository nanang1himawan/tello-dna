import {
    X,
    Bold,
    Italic,
    Link,
    List,
    Paperclip,
    Send,
    Loader2,
    Edit3,
    Trash2,
    Check,
    MessageSquare
} from 'lucide-react';
import MentionTextarea from '../MentionTextarea';
import { getInitials, getTimeAgo, formatMarkdown } from '../../lib/utils';

export default function TaskComments({
    task,
    currentUser,
    users,
    comments,
    newComment,
    setNewComment,
    commentAttachment,
    setCommentAttachment,
    isUploadingComment,
    editingCommentId,
    setEditingCommentId,
    editCommentContent,
    setEditCommentContent,
    editCommentAttachment,
    setEditCommentAttachment,
    editCommentExistingAttachment,
    setEditCommentExistingAttachment,
    insertFormat,
    insertEditFormat,
    handleSubmitComment,
    handleUpdateComment,
    setDeleteConfirm,
    commentFileRef,
    commentTextRef,
    editCommentFileRef,
    editCommentTextRef
}) {
    if (!task) return null;

    return (
        <div className="space-y-4">
            {/* Add Comment */}
            <div className="flex gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary text-sm font-medium flex-shrink-0">
                    {getInitials(currentUser?.name || 'U')}
                </div>
                <div className="flex-1">
                    {/* Rich Text Toolbar */}
                    <div className="flex items-center gap-1 mb-2 p-2 bg-surface/50 rounded-lg border border-border">
                        <button
                            onClick={() => insertFormat('**', '**')}
                            className="p-1.5 hover:bg-surface rounded text-text-muted hover:text-white transition-colors"
                            title="Bold"
                        >
                            <Bold className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => insertFormat('_', '_')}
                            className="p-1.5 hover:bg-surface rounded text-text-muted hover:text-white transition-colors"
                            title="Italic"
                        >
                            <Italic className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => insertFormat('[', '](url)')}
                            className="p-1.5 hover:bg-surface rounded text-text-muted hover:text-white transition-colors"
                            title="Link"
                        >
                            <Link className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => insertFormat('\n- ', '')}
                            className="p-1.5 hover:bg-surface rounded text-text-muted hover:text-white transition-colors"
                            title="List"
                        >
                            <List className="w-4 h-4" />
                        </button>
                        <div className="ml-auto flex items-center gap-2">
                            <input
                                type="file"
                                ref={commentFileRef}
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) setCommentAttachment(file);
                                }}
                                className="hidden"
                            />
                            <button
                                onClick={() => commentFileRef.current?.click()}
                                className="flex items-center gap-1 px-2 py-1 text-xs text-primary hover:bg-primary/10 rounded transition-colors"
                            >
                                <Paperclip className="w-3 h-3" />
                                Attach
                            </button>
                        </div>
                    </div>

                    <MentionTextarea
                        ref={commentTextRef}
                        value={newComment}
                        onChange={(val) => setNewComment(val)}
                        users={users}
                        placeholder="Write a comment... (use @mention, **bold**, _italic_)"
                        rows={3}
                        className="w-full px-4 py-3 bg-surface border border-border rounded-xl text-white text-sm focus:outline-none focus:border-primary resize-none"
                    />

                    {commentAttachment && (
                        <div className="flex items-center gap-2 p-2 bg-primary/10 border border-primary/30 rounded-lg mt-2">
                            <Paperclip className="w-4 h-4 text-primary" />
                            <span className="text-xs text-white flex-1 truncate">{commentAttachment.name}</span>
                            <button
                                onClick={() => setCommentAttachment(null)}
                                className="p-1 hover:bg-surface rounded text-text-muted hover:text-red-400"
                            >
                                <X className="w-3 h-3" />
                            </button>
                        </div>
                    )}

                    <div className="flex justify-between items-center mt-2">
                        <p className="text-xs text-text-muted">Markdown formatting supported</p>
                        <button
                            onClick={handleSubmitComment}
                            disabled={(!newComment.trim() && !commentAttachment) || isUploadingComment}
                            className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2"
                        >
                            {isUploadingComment ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <Send className="w-4 h-4" />
                            )}
                            Send
                        </button>
                    </div>
                </div>
            </div>

            {/* Comments List */}
            {comments.length > 0 ? (
                <div className="space-y-4">
                    {comments.map((comment) => {
                        const isOwner = comment.user_id == currentUser?.id;
                        const isEditing = editingCommentId === comment.id;

                        return (
                            <div key={comment.id} className="flex gap-3 group">
                                <div className="w-10 h-10 rounded-full bg-surface flex items-center justify-center text-white text-sm font-medium flex-shrink-0">
                                    {getInitials(comment.author_name || comment.user_name || 'User')}
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-white text-sm font-medium">{comment.author_name || comment.user_name || 'User'}</span>
                                        <span className="text-text-muted text-xs">{getTimeAgo(comment.created_at)}</span>
                                        {isOwner && !isEditing && (
                                            <div className="ml-auto flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                                                <button
                                                    onClick={() => {
                                                        setEditingCommentId(comment.id);
                                                        setEditCommentContent(comment.content);
                                                        if (comment.attachment_name && comment.attachment_path) {
                                                            setEditCommentExistingAttachment({
                                                                name: comment.attachment_name,
                                                                path: comment.attachment_path
                                                            });
                                                        }
                                                    }}
                                                    className="p-1 hover:bg-surface rounded text-text-muted hover:text-white"
                                                    title="Edit"
                                                >
                                                    <Edit3 className="w-3 h-3" />
                                                </button>
                                                <button
                                                    onClick={() => setDeleteConfirm({
                                                        show: true,
                                                        type: 'comment',
                                                        id: comment.id,
                                                        title: 'Delete Comment'
                                                    })}
                                                    className="p-1 hover:bg-surface rounded text-text-muted hover:text-red-400"
                                                    title="Delete"
                                                >
                                                    <Trash2 className="w-3 h-3" />
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    {isEditing ? (
                                        <div className="space-y-2">
                                            {/* Edit Toolbar */}
                                            <div className="flex items-center gap-1 p-2 bg-surface/50 rounded-lg border border-border">
                                                <button
                                                    onClick={() => insertEditFormat('**', '**')}
                                                    className="p-1.5 hover:bg-surface rounded text-text-muted hover:text-white transition-colors"
                                                    title="Bold"
                                                >
                                                    <Bold className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => insertEditFormat('_', '_')}
                                                    className="p-1.5 hover:bg-surface rounded text-text-muted hover:text-white transition-colors"
                                                    title="Italic"
                                                >
                                                    <Italic className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => insertEditFormat('[', '](url)')}
                                                    className="p-1.5 hover:bg-surface rounded text-text-muted hover:text-white transition-colors"
                                                    title="Link"
                                                >
                                                    <Link className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => insertEditFormat('\n- ', '')}
                                                    className="p-1.5 hover:bg-surface rounded text-text-muted hover:text-white transition-colors"
                                                    title="List"
                                                >
                                                    <List className="w-4 h-4" />
                                                </button>
                                                <div className="ml-auto flex items-center gap-2">
                                                    <input
                                                        type="file"
                                                        ref={editCommentFileRef}
                                                        onChange={(e) => {
                                                            const file = e.target.files?.[0];
                                                            if (file) {
                                                                setEditCommentAttachment(file);
                                                                setEditCommentExistingAttachment(null);
                                                            }
                                                        }}
                                                        className="hidden"
                                                    />
                                                    <button
                                                        onClick={() => editCommentFileRef.current?.click()}
                                                        className="flex items-center gap-1 px-2 py-1 text-xs text-primary hover:bg-primary/10 rounded transition-colors"
                                                    >
                                                        <Paperclip className="w-3 h-3" />
                                                        Attach
                                                    </button>
                                                </div>
                                            </div>

                                            <MentionTextarea
                                                ref={editCommentTextRef}
                                                value={editCommentContent}
                                                onChange={(val) => setEditCommentContent(val)}
                                                users={users}
                                                rows={3}
                                                placeholder="Write a comment... (use @mention, **bold**, _italic_)"
                                                className="w-full px-4 py-3 bg-surface border border-border rounded-xl text-white text-sm focus:outline-none focus:border-primary resize-none"
                                            />

                                            {/* New attachment preview */}
                                            {editCommentAttachment && (
                                                <div className="flex items-center gap-2 p-2 bg-primary/10 border border-primary/30 rounded-lg">
                                                    <Paperclip className="w-4 h-4 text-primary" />
                                                    <span className="text-xs text-white flex-1 truncate">{editCommentAttachment.name}</span>
                                                    <button
                                                        onClick={() => setEditCommentAttachment(null)}
                                                        className="p-1 hover:bg-surface rounded text-text-muted hover:text-red-400"
                                                    >
                                                        <X className="w-3 h-3" />
                                                    </button>
                                                </div>
                                            )}

                                            {/* Existing attachment preview */}
                                            {editCommentExistingAttachment && !editCommentAttachment && (
                                                <div className="flex items-center gap-2 p-2 bg-surface/50 rounded-lg">
                                                    <Paperclip className="w-4 h-4 text-text-muted" />
                                                    <span className="text-xs text-white flex-1 truncate">{editCommentExistingAttachment.name}</span>
                                                    <button
                                                        onClick={() => setEditCommentExistingAttachment(null)}
                                                        className="p-1 hover:bg-surface rounded text-text-muted hover:text-red-400"
                                                        title="Remove attachment"
                                                    >
                                                        <X className="w-3 h-3" />
                                                    </button>
                                                </div>
                                            )}

                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => {
                                                        setEditingCommentId(null);
                                                        setEditCommentContent('');
                                                        setEditCommentAttachment(null);
                                                        setEditCommentExistingAttachment(null);
                                                    }}
                                                    className="px-3 py-1.5 text-sm text-text-muted hover:text-white"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    onClick={() => handleUpdateComment(comment.id)}
                                                    disabled={(!editCommentContent.trim() && !editCommentAttachment && !editCommentExistingAttachment) || isUploadingComment}
                                                    className="px-4 py-1.5 text-sm bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2"
                                                >
                                                    {isUploadingComment ? (
                                                        <Loader2 className="w-3 h-3 animate-spin" />
                                                    ) : (
                                                        <Check className="w-3 h-3" />
                                                    )}
                                                    Save
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <div
                                                className="text-white text-sm bg-surface/50 px-4 py-3 rounded-xl"
                                                dangerouslySetInnerHTML={{ __html: formatMarkdown(comment.content) }}
                                            />
                                            {comment.attachment_name && comment.attachment_path && (
                                                <a
                                                    href={`${import.meta.env.VITE_API_URL || 'http://localhost:8080/project-gemini/project-03/backend'}/${comment.attachment_path}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-surface hover:bg-surface-light rounded-lg text-xs text-white transition-colors"
                                                >
                                                    <Paperclip className="w-3 h-3" />
                                                    {comment.attachment_name}
                                                </a>
                                            )}
                                        </>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="text-center py-8">
                    <MessageSquare className="w-12 h-12 text-text-muted mx-auto mb-3 opacity-50" />
                    <p className="text-text-muted">No comments yet</p>
                    <p className="text-text-muted text-sm">Be the first to comment</p>
                </div>
            )}
        </div>
    );
}
