import { X, User, Calendar, AlignLeft, Download } from 'lucide-react';
import ConfirmModal from './ConfirmModal';
import ActivityLog from './ActivityLog';
import { useTaskModal } from '../hooks/useTaskModal';
import TaskSidebar from './task/TaskSidebar';
import TaskChecklists from './task/TaskChecklists';
import TaskComments from './task/TaskComments';
import TaskAttachments from './task/TaskAttachments';
import { cn, formatDate, getInitials, getSeverityColor } from '../lib/utils';

const typeConfig = {
    epic: { emoji: '⚡', color: 'bg-purple-500/20 text-purple-400 border-purple-500/50', label: 'Epic' },
    story: { emoji: '📖', color: 'bg-green-500/20 text-green-400 border-green-500/50', label: 'Story' },
    task: { emoji: '✅', color: 'bg-blue-500/20 text-blue-400 border-blue-500/50', label: 'Task' },
    bug: { emoji: '🐛', color: 'bg-red-500/20 text-red-400 border-red-500/50', label: 'Bug' },
};

export default function TaskModal({ task, columnId, boardId, currentUser, onClose }) {
    const {
        isEditing,
        setIsEditing,
        formData,
        setFormData,
        error,
        newComment,
        setNewComment,
        newChecklistTitle,
        setNewChecklistTitle,
        showAddChecklist,
        setShowAddChecklist,
        newItemContent,
        setNewItemContent,
        isUploading,
        previewImage,
        setPreviewImage,
        activeTab,
        setActiveTab,
        editingCommentId,
        setEditingCommentId,
        editCommentContent,
        setEditCommentContent,
        editCommentAttachment,
        setEditCommentAttachment,
        editCommentExistingAttachment,
        setEditCommentExistingAttachment,
        commentAttachment,
        setCommentAttachment,
        isUploadingComment,
        deleteConfirm,
        setDeleteConfirm,
        showLabels,
        setShowLabels,
        showDependencies,
        setShowDependencies,
        fileInputRef,
        commentFileRef,
        editCommentFileRef,
        commentTextRef,
        editCommentTextRef,
        localChecklists,
        assigneeRef,
        dueDateRef,
        handleAddLocalChecklist,
        handleAddLocalItem,
        handleToggleLocalItem,
        handleDeleteLocalItem,
        handleDeleteLocalChecklist,
        handleUpdateLocalChecklist,
        handleUpdateLocalItem,
        insertFormat,
        insertEditFormat,
        handleUpdateComment,
        handleSubmitComment,
        canEdit,
        users,
        checklists,
        comments,
        attachments,
        totalItems,
        completedItems,
        checklistProgress,
        createTaskMutation,
        updateTaskMutation,
        deleteTaskMutation,
        deleteCommentMutation,
        createChecklistMutation,
        deleteChecklistMutation,
        addItemMutation,
        toggleItemMutation,
        deleteItemMutation,
        updateChecklistMutation,
        updateItemMutation,
        deleteAttachmentMutation,
        handleFileUpload,
        handleSubmit,
    } = useTaskModal({ task, columnId, boardId, currentUser, onClose });

    const type = typeConfig[formData.type] || typeConfig.task;
    const assignee = users.find(u => u.id == formData.assignee_id);

    const handleBackdropClick = (e) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    return (
        <div 
            onClick={handleBackdropClick} 
            className="fixed inset-0 bg-black/70 flex items-start justify-center content-center align-items-center z-50 p-4 pt-16 overflow-y-auto"
        >
            <div className="glass rounded-2xl w-full max-w-3xl animate-fadeIn mb-8">
                {/* Header */}
                <div className="flex items-start justify-between p-6 border-b border-border">
                    <div className="flex items-start gap-3 flex-1">
                        <span className={cn("text-lg px-2 py-1 rounded", type.color)}>
                            {type.emoji}
                        </span>
                        <div className="flex-1">
                            {isEditing ? (
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    placeholder="Masukkan Judul Task Baru..."
                                    className="w-full text-lg font-bold bg-surface border border-border/80 hover:border-primary/50 focus:border-primary text-white rounded-xl px-4 py-2.5 focus:outline-none transition-all shadow-inner placeholder:text-text-muted/60"
                                    autoFocus
                                />
                            ) : (
                                <h2 className="text-xl font-bold text-white">{task?.title}</h2>
                            )}
                            {task?.column_name && (
                                <p className="text-sm text-text-muted mt-1">
                                    Status: <span className="text-white">{task.column_name}</span>
                                </p>
                            )}
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-surface rounded-lg transition-colors">
                        <X className="w-5 h-5 text-text-muted" />
                    </button>
                </div>

                {error && (
                    <div className="mx-6 mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
                        {error}
                    </div>
                )}

                {/* Tab Navigation */}
                {task && (
                    <div className="flex items-center gap-6 px-6 border-b border-border">
                        <button
                            onClick={() => setActiveTab('details')}
                            className={cn(
                                "py-3 text-sm font-medium border-b-2 transition-colors",
                                activeTab === 'details'
                                    ? "text-primary border-primary"
                                    : "text-text-muted border-transparent hover:text-white"
                            )}
                        >
                            Details
                        </button>
                        <button
                            onClick={() => setActiveTab('comments')}
                            className={cn(
                                "py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2",
                                activeTab === 'comments'
                                    ? "text-primary border-primary"
                                    : "text-text-muted border-transparent hover:text-white"
                            )}
                        >
                            Comments ({comments.length})
                        </button>
                        <button
                            onClick={() => setActiveTab('activity')}
                            className={cn(
                                "py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2",
                                activeTab === 'activity'
                                    ? "text-primary border-primary"
                                    : "text-text-muted border-transparent hover:text-white"
                            )}
                        >
                            Activity
                        </button>
                    </div>
                )}

                {/* Content - 2 Column Layout */}
                <div className="flex flex-col lg:flex-row">
                    {/* Main Content */}
                    <div className="flex-1 p-6 space-y-6">
                        {/* Details Tab Content */}
                        {activeTab === 'details' && (
                            <>
                                {/* Members & Type Row */}
                                <div className="flex flex-wrap items-center gap-4">
                                    {/* Assignee */}
                                    <div>
                                        <p className="text-xs text-text-muted mb-2">ASSIGNEE</p>
                                        {isEditing ? (
                                            <select
                                                ref={assigneeRef}
                                                value={formData.assignee_id}
                                                onChange={(e) => setFormData({ ...formData, assignee_id: e.target.value })}
                                                className="px-3 py-2 bg-surface border border-border rounded-lg text-white text-sm"
                                            >
                                                <option value="">-- Pilih --</option>
                                                {users.map((u) => (
                                                    <option key={u.id} value={u.id}>{u.name}</option>
                                                ))}
                                            </select>
                                        ) : (
                                            <div className="flex items-center gap-2">
                                                {assignee ? (
                                                    <>
                                                        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-sm font-medium">
                                                            {getInitials(assignee.name)}
                                                        </div>
                                                        <span className="text-white text-sm">{assignee.name}</span>
                                                    </>
                                                ) : task?.assignee_name ? (
                                                    <>
                                                        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-sm font-medium">
                                                            {getInitials(task.assignee_name)}
                                                        </div>
                                                        <span className="text-white text-sm">{task.assignee_name}</span>
                                                    </>
                                                ) : (
                                                    <button onClick={() => setIsEditing(true)} className="flex items-center gap-1 text-text-muted hover:text-white text-sm">
                                                        <User className="w-4 h-4" /> Assign
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    {/* Type */}
                                    <div>
                                        <p className="text-xs text-text-muted mb-2">TYPE</p>
                                        {isEditing ? (
                                            <div className="flex flex-wrap gap-2">
                                                {Object.entries(typeConfig).map(([key, cfg]) => (
                                                    <button
                                                        key={key}
                                                        type="button"
                                                        onClick={() => setFormData({ ...formData, type: key })}
                                                        className={cn(
                                                            "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all",
                                                            formData.type === key
                                                                ? cfg.color + " border-transparent ring-2 ring-primary/30"
                                                                : "bg-surface border-border text-text-muted hover:text-white hover:border-primary/50"
                                                        )}
                                                    >
                                                        <span>{cfg.emoji}</span>
                                                        <span>{cfg.label}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        ) : (
                                            <span className={cn("text-xs px-2 py-1 rounded border", type.color)}>
                                                {type.emoji} {type.label}
                                            </span>
                                        )}
                                    </div>

                                    {/* Priority */}
                                    <div>
                                        <p className="text-xs text-text-muted mb-2">PRIORITY</p>
                                        {isEditing ? (
                                            <select
                                                value={formData.severity}
                                                onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                                                className="px-3 py-2 bg-surface border border-border rounded-lg text-white text-sm"
                                            >
                                                <option value="minor">Minor</option>
                                                <option value="major">Major</option>
                                                <option value="critical">Critical</option>
                                            </select>
                                        ) : (
                                            <span className={cn("text-xs px-2 py-1 rounded border", getSeverityColor(formData.severity))}>
                                                {formData.severity}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Dates - Start & Due */}
                                <div className="flex flex-wrap gap-4">
                                    {/* Start Date */}
                                    {(isEditing || formData.start_date) && (
                                        <div>
                                            <p className="text-xs text-text-muted mb-2">START DATE</p>
                                            {isEditing ? (
                                                <input
                                                    type="date"
                                                    value={formData.start_date}
                                                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                                                    className="px-3 py-2 bg-surface border border-border rounded-lg text-white text-sm"
                                                />
                                            ) : (
                                                <span className="flex items-center gap-1 text-sm text-white">
                                                    <Calendar className="w-4 h-4" />
                                                    {formatDate(formData.start_date)}
                                                </span>
                                            )}
                                        </div>
                                    )}

                                    {/* Due Date */}
                                    {(isEditing || formData.due_date) && (
                                        <div>
                                            <p className="text-xs text-text-muted mb-2">DUE DATE</p>
                                            {isEditing ? (
                                                <input
                                                    ref={dueDateRef}
                                                    type="date"
                                                    value={formData.due_date}
                                                    onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                                                    className="px-3 py-2 bg-surface border border-border rounded-lg text-white text-sm"
                                                />
                                            ) : (
                                                <span className={cn(
                                                    "flex items-center gap-1 text-sm",
                                                    new Date(formData.due_date) < new Date() ? "text-red-400" : "text-white"
                                                )}>
                                                    <Calendar className="w-4 h-4" />
                                                    {formatDate(formData.due_date)}
                                                </span>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Description */}
                                <div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <AlignLeft className="w-4 h-4 text-text-muted" />
                                        <p className="text-xs text-text-muted font-medium">DESCRIPTION</p>
                                        {!isEditing && canEdit && (
                                            <button onClick={() => setIsEditing(true)} className="text-xs text-primary hover:underline">Edit</button>
                                        )}
                                    </div>
                                    {isEditing ? (
                                        <textarea
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            placeholder="Tambahkan deskripsi..."
                                            rows={4}
                                            className="w-full px-4 py-3 bg-surface border border-border rounded-xl text-white focus:outline-none focus:border-primary resize-none"
                                        />
                                    ) : (
                                        <p className="text-white text-sm whitespace-pre-wrap">
                                            {task?.description || <span className="text-text-muted italic">Tidak ada deskripsi</span>}
                                        </p>
                                    )}
                                </div>

                                {/* Checklists */}
                                <TaskChecklists
                                    task={task}
                                    checklists={checklists}
                                    localChecklists={localChecklists}
                                    showAddChecklist={showAddChecklist}
                                    setShowAddChecklist={setShowAddChecklist}
                                    newChecklistTitle={newChecklistTitle}
                                    setNewChecklistTitle={setNewChecklistTitle}
                                    newItemContent={newItemContent}
                                    setNewItemContent={setNewItemContent}
                                    toggleItemMutation={toggleItemMutation}
                                    handleToggleLocalItem={handleToggleLocalItem}
                                    deleteItemMutation={deleteItemMutation}
                                    handleDeleteLocalItem={handleDeleteLocalItem}
                                    deleteChecklistMutation={deleteChecklistMutation}
                                    handleDeleteLocalChecklist={handleDeleteLocalChecklist}
                                    addItemMutation={addItemMutation}
                                    handleAddLocalItem={handleAddLocalItem}
                                    updateChecklistMutation={updateChecklistMutation}
                                    handleUpdateLocalChecklist={handleUpdateLocalChecklist}
                                    updateItemMutation={updateItemMutation}
                                    handleUpdateLocalItem={handleUpdateLocalItem}
                                    createChecklistMutation={createChecklistMutation}
                                    handleAddLocalChecklist={handleAddLocalChecklist}
                                />

                                {/* Attachments */}
                                <TaskAttachments
                                    task={task}
                                    attachments={attachments}
                                    fileInputRef={fileInputRef}
                                    handleFileUpload={handleFileUpload}
                                    setPreviewImage={setPreviewImage}
                                    canEdit={canEdit}
                                    deleteAttachmentMutation={deleteAttachmentMutation}
                                    isUploading={isUploading}
                                />
                            </>
                        )}

                        {/* Comments Tab Content */}
                        {activeTab === 'comments' && task && (
                            <TaskComments
                                task={task}
                                currentUser={currentUser}
                                users={users}
                                comments={comments}
                                newComment={newComment}
                                setNewComment={setNewComment}
                                commentAttachment={commentAttachment}
                                setCommentAttachment={setCommentAttachment}
                                isUploadingComment={isUploadingComment}
                                editingCommentId={editingCommentId}
                                setEditingCommentId={setEditingCommentId}
                                editCommentContent={editCommentContent}
                                setEditCommentContent={setEditCommentContent}
                                editCommentAttachment={editCommentAttachment}
                                setEditCommentAttachment={setEditCommentAttachment}
                                editCommentExistingAttachment={editCommentExistingAttachment}
                                setEditCommentExistingAttachment={setEditCommentExistingAttachment}
                                insertFormat={insertFormat}
                                insertEditFormat={insertEditFormat}
                                handleSubmitComment={handleSubmitComment}
                                handleUpdateComment={handleUpdateComment}
                                setDeleteConfirm={setDeleteConfirm}
                                commentFileRef={commentFileRef}
                                commentTextRef={commentTextRef}
                                editCommentFileRef={editCommentFileRef}
                                editCommentTextRef={editCommentTextRef}
                            />
                        )}

                        {/* Activity Tab Content */}
                        {activeTab === 'activity' && task && (
                            <div className="py-2">
                                <ActivityLog taskId={task.id} />
                            </div>
                        )}
                    </div>

                    {/* Sidebar Actions */}
                    {activeTab === 'details' && (
                        <TaskSidebar
                            task={task}
                            boardId={boardId}
                            showAddChecklist={showAddChecklist}
                            setShowAddChecklist={setShowAddChecklist}
                            setIsEditing={setIsEditing}
                            dueDateRef={dueDateRef}
                            assigneeRef={assigneeRef}
                            fileInputRef={fileInputRef}
                            isUploading={isUploading}
                            showLabels={showLabels}
                            setShowLabels={setShowLabels}
                            showDependencies={showDependencies}
                            setShowDependencies={setShowDependencies}
                            totalItems={totalItems}
                            completedItems={completedItems}
                            checklistProgress={checklistProgress}
                            isEditingState={isEditing}
                            handleSubmit={handleSubmit}
                            createTaskMutation={createTaskMutation}
                            updateTaskMutation={updateTaskMutation}
                            canEdit={canEdit}
                            setDeleteConfirm={setDeleteConfirm}
                        />
                    )}
                </div>
            </div>

            {/* Image Preview Lightbox */}
            {previewImage && (
                <div
                    className="fixed inset-0 bg-black/90 flex items-center justify-center z-[60] p-4"
                    onClick={() => setPreviewImage(null)}
                >
                    <button
                        onClick={() => setPreviewImage(null)}
                        className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
                    >
                        <X className="w-6 h-6 text-white" />
                    </button>
                    <div className="max-w-4xl max-h-[80vh] flex flex-col items-center">
                        <img
                            src={previewImage.url}
                            alt={previewImage.name}
                            className="max-w-full max-h-[70vh] object-contain rounded-lg shadow-2xl"
                            onClick={(e) => e.stopPropagation()}
                        />
                        <p className="text-white text-sm mt-4">{previewImage.name}</p>
                        <a
                            href={previewImage.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm hover:bg-primary/90"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <Download className="w-4 h-4" />
                            Download
                        </a>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            <ConfirmModal
                isOpen={deleteConfirm.show}
                onClose={() => setDeleteConfirm({ show: false, type: null, id: null, title: '' })}
                onConfirm={() => {
                    if (deleteConfirm.type === 'comment') {
                        deleteCommentMutation.mutate(deleteConfirm.id);
                    } else if (deleteConfirm.type === 'task') {
                        deleteTaskMutation.mutate();
                    }
                    setDeleteConfirm({ show: false, type: null, id: null, title: '' });
                }}
                title={deleteConfirm.title}
                message={
                    deleteConfirm.type === 'comment'
                        ? 'Are you sure you want to delete this comment? This action cannot be undone.'
                        : 'Are you sure you want to delete this task? All comments, attachments, and checklists will be permanently removed.'
                }
                confirmText="Delete"
                variant="danger"
            />
        </div>
    );
}
