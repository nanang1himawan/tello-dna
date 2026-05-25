import {
    CheckSquare,
    Calendar,
    User,
    Paperclip,
    Tag,
    Link2,
    Trash2,
    Loader2
} from 'lucide-react';
import { WatchButton } from '../MembersDropdown';
import VoteButton from '../VoteButton';
import LabelsManager from '../LabelsManager';
import TaskDependencies from '../TaskDependencies';
import { cn } from '../../lib/utils';

export default function TaskSidebar({
    task,
    boardId,
    showAddChecklist,
    setShowAddChecklist,
    setIsEditing,
    dueDateRef,
    assigneeRef,
    fileInputRef,
    isUploading,
    showLabels,
    setShowLabels,
    showDependencies,
    setShowDependencies,
    totalItems,
    completedItems,
    checklistProgress,
    isEditingState,
    handleSubmit,
    createTaskMutation,
    updateTaskMutation,
    canEdit,
    setDeleteConfirm
}) {
    return (
        <div className="lg:w-56 p-6 lg:border-l border-border space-y-4">
            <div>
                <p className="text-xs text-text-muted font-medium mb-3">ADD TO CARD</p>
                <div className="space-y-2">
                    <button
                        onClick={() => setShowAddChecklist(true)}
                        className="w-full flex items-center gap-2 px-3 py-2 bg-surface hover:bg-surface-light rounded-lg text-white text-sm transition-colors"
                    >
                        <CheckSquare className="w-4 h-4" />
                        Checklist
                    </button>
                    <button
                        onClick={() => {
                            setIsEditing(true);
                            setTimeout(() => {
                                dueDateRef.current?.focus();
                                dueDateRef.current?.showPicker?.();
                            }, 100);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 bg-surface hover:bg-surface-light rounded-lg text-white text-sm transition-colors"
                    >
                        <Calendar className="w-4 h-4" />
                        Due Date
                    </button>
                    <button
                        onClick={() => {
                            setIsEditing(true);
                            setTimeout(() => {
                                assigneeRef.current?.focus();
                            }, 100);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 bg-surface hover:bg-surface-light rounded-lg text-white text-sm transition-colors"
                    >
                        <User className="w-4 h-4" />
                        Assignee
                    </button>
                    {task && (
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isUploading}
                            className="w-full flex items-center gap-2 px-3 py-2 bg-surface hover:bg-surface-light rounded-lg text-white text-sm transition-colors"
                        >
                            <Paperclip className="w-4 h-4" />
                            Attachment
                        </button>
                    )}
                    {task && (
                        <div className="relative">
                            <button
                                onClick={() => setShowLabels(!showLabels)}
                                className="w-full flex items-center gap-2 px-3 py-2 bg-surface hover:bg-surface-light rounded-lg text-white text-sm transition-colors"
                            >
                                <Tag className="w-4 h-4" />
                                Labels
                            </button>
                            {showLabels && (
                                <div className="absolute right-0 top-full mt-2 z-50">
                                    <LabelsManager
                                        boardId={boardId}
                                        taskId={task.id}
                                        taskLabels={task.labels || []}
                                        onClose={() => setShowLabels(false)}
                                    />
                                </div>
                            )}
                        </div>
                    )}
                    {task && (
                        <div className="relative">
                            <button
                                onClick={() => setShowDependencies(!showDependencies)}
                                className="w-full flex items-center gap-2 px-3 py-2 bg-surface hover:bg-surface-light rounded-lg text-white text-sm transition-colors"
                            >
                                <Link2 className="w-4 h-4" />
                                Dependencies
                            </button>
                            {showDependencies && (
                                <div className="absolute right-0 top-full mt-2 z-50">
                                    <TaskDependencies
                                        taskId={task.id}
                                        boardId={boardId}
                                        onClose={() => setShowDependencies(false)}
                                    />
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Watch & Vote */}
            {task && (
                <div>
                    <p className="text-xs text-text-muted font-medium mb-3">ENGAGEMENT</p>
                    <div className="flex gap-2">
                        <WatchButton taskId={task.id} className="flex-1" />
                        <VoteButton taskId={task.id} className="flex-1" />
                    </div>
                </div>
            )}

            {/* Checklist Progress */}
            {totalItems > 0 && (
                <div>
                    <p className="text-xs text-text-muted font-medium mb-2">PROGRESS</p>
                    <div className="flex items-center gap-2 mb-1">
                        <div className="flex-1 h-2 bg-surface rounded-full overflow-hidden">
                            <div
                                className="h-full bg-green-500 rounded-full transition-all"
                                style={{ width: `${checklistProgress}%` }}
                            />
                        </div>
                        <span className="text-xs text-white">{checklistProgress}%</span>
                    </div>
                    <p className="text-xs text-text-muted">{completedItems}/{totalItems} items</p>
                </div>
            )}

            {/* Actions */}
            {isEditingState && (
                <div className="pt-4 border-t border-border space-y-2">
                    <button
                        onClick={handleSubmit}
                        disabled={createTaskMutation.isPending || updateTaskMutation.isPending}
                        className="w-full px-4 py-2 gradient-primary text-white rounded-lg text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                        {(createTaskMutation.isPending || updateTaskMutation.isPending) && (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        )}
                        {task ? 'Simpan' : 'Buat Task'}
                    </button>
                    {task && (
                        <button
                            onClick={() => setIsEditing(false)}
                            className="w-full px-4 py-2 bg-surface text-white rounded-lg text-sm"
                        >
                            Batal
                        </button>
                    )}
                </div>
            )}

            {task && canEdit && !isEditingState && (
                <div className="pt-4 border-t border-border">
                    <p className="text-xs text-text-muted font-medium mb-3">ACTIONS</p>
                    <button
                        onClick={() => setIsEditing(true)}
                        className="w-full flex items-center gap-2 px-3 py-2 bg-surface hover:bg-surface-light rounded-lg text-white text-sm transition-colors mb-2"
                    >
                        Edit Card
                    </button>
                    <button
                        onClick={() => {
                            setDeleteConfirm({
                                show: true,
                                type: 'task',
                                id: task.id,
                                title: 'Delete Task'
                            });
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 bg-red-500/10 hover:bg-red-500/20 rounded-lg text-red-400 text-sm transition-colors"
                    >
                        <Trash2 className="w-4 h-4" />
                        Delete
                    </button>
                </div>
            )}
        </div>
    );
}
