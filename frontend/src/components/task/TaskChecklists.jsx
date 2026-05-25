import { useState } from 'react';
import { CheckSquare, Check, Trash2, Plus, X } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function TaskChecklists({
    task,
    checklists,
    localChecklists,
    showAddChecklist,
    setShowAddChecklist,
    newChecklistTitle,
    setNewChecklistTitle,
    newItemContent,
    setNewItemContent,
    toggleItemMutation,
    handleToggleLocalItem,
    deleteItemMutation,
    handleDeleteLocalItem,
    deleteChecklistMutation,
    handleDeleteLocalChecklist,
    addItemMutation,
    handleAddLocalItem,
    updateChecklistMutation,
    handleUpdateLocalChecklist,
    updateItemMutation,
    handleUpdateLocalItem,
    createChecklistMutation,
    handleAddLocalChecklist
}) {
    const list = task ? checklists : localChecklists;

    if (!list.length && !showAddChecklist) {
        return null;
    }

    return (
        <div className="space-y-4">
            {list.map((checklist) => (
                <ChecklistSection
                    key={checklist.id}
                    checklist={checklist}
                    onToggleItem={(itemId) => task ? toggleItemMutation.mutate(itemId) : handleToggleLocalItem(itemId)}
                    onDeleteItem={(itemId) => task ? deleteItemMutation.mutate(itemId) : handleDeleteLocalItem(itemId)}
                    onDeleteChecklist={() => task ? deleteChecklistMutation.mutate(checklist.id) : handleDeleteLocalChecklist(checklist.id)}
                    onAddItem={(content) => task ? addItemMutation.mutate({ checklistId: checklist.id, content }) : handleAddLocalItem(checklist.id, content)}
                    onUpdateChecklist={(title) => task ? updateChecklistMutation.mutate({ checklistId: checklist.id, title }) : handleUpdateLocalChecklist(checklist.id, title)}
                    onUpdateItem={(itemId, data) => task ? updateItemMutation.mutate({ itemId, ...data }) : handleUpdateLocalItem(itemId, data)}
                    newItemContent={newItemContent[checklist.id] || ''}
                    setNewItemContent={(val) => setNewItemContent({ ...newItemContent, [checklist.id]: val })}
                />
            ))}

            {showAddChecklist ? (
                <div className="bg-surface/50 rounded-xl p-4">
                    <input
                        type="text"
                        value={newChecklistTitle}
                        onChange={(e) => setNewChecklistTitle(e.target.value)}
                        placeholder="Nama checklist..."
                        className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-white text-sm focus:outline-none focus:border-primary mb-3"
                        autoFocus
                    />
                    <div className="flex gap-2">
                        <button
                            onClick={() => {
                                if (newChecklistTitle.trim()) {
                                    if (task) {
                                        createChecklistMutation.mutate(newChecklistTitle);
                                    } else {
                                        handleAddLocalChecklist(newChecklistTitle);
                                    }
                                }
                            }}
                            disabled={task && createChecklistMutation.isPending}
                            className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90"
                        >
                            Tambah
                        </button>
                        <button
                            onClick={() => { setShowAddChecklist(false); setNewChecklistTitle(''); }}
                            className="px-4 py-2 text-text-muted hover:text-white text-sm"
                        >
                            Batal
                        </button>
                    </div>
                </div>
            ) : (
                <button
                    onClick={() => setShowAddChecklist(true)}
                    className="flex items-center gap-2 text-text-muted hover:text-white text-sm py-2"
                >
                    <CheckSquare className="w-4 h-4" />
                    Tambah Checklist
                </button>
            )}
        </div>
    );
}

function ChecklistSection({ checklist, onToggleItem, onDeleteItem, onDeleteChecklist, onAddItem, onUpdateChecklist, onUpdateItem, newItemContent, setNewItemContent }) {
    const [showAddItem, setShowAddItem] = useState(false);
    const [editingTitle, setEditingTitle] = useState(false);
    const [titleValue, setTitleValue] = useState(checklist.title);
    const [editingItemId, setEditingItemId] = useState(null);
    const [editItemContent, setEditItemContent] = useState('');

    const progress = checklist.total_items > 0
        ? Math.round((checklist.completed_items / checklist.total_items) * 100)
        : 0;

    const handleAddItem = () => {
        if (newItemContent.trim()) {
            onAddItem(newItemContent);
            setNewItemContent('');
            setShowAddItem(false);
        }
    };

    const handleSaveTitle = () => {
        if (titleValue.trim() && titleValue !== checklist.title) {
            onUpdateChecklist(titleValue.trim());
        }
        setEditingTitle(false);
    };

    const handleStartEditItem = (item) => {
        setEditingItemId(item.id);
        setEditItemContent(item.content);
    };

    const handleSaveItem = (itemId) => {
        if (editItemContent.trim()) {
            onUpdateItem(itemId, { content: editItemContent.trim() });
        }
        setEditingItemId(null);
        setEditItemContent('');
    };

    const handleProgressChange = (itemId, newProgress) => {
        onUpdateItem(itemId, { progress: newProgress });
    };

    return (
        <div className="bg-surface/30 rounded-xl p-4">
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 flex-1">
                    <CheckSquare className="w-4 h-4 text-text-muted" />
                    {editingTitle ? (
                        <input
                            type="text"
                            value={titleValue}
                            onChange={(e) => setTitleValue(e.target.value)}
                            onBlur={handleSaveTitle}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') handleSaveTitle();
                                if (e.key === 'Escape') {
                                    setTitleValue(checklist.title);
                                    setEditingTitle(false);
                                }
                            }}
                            className="flex-1 px-2 py-1 bg-surface border border-primary rounded text-white text-sm focus:outline-none"
                            autoFocus
                        />
                    ) : (
                        <h4
                            className="font-medium text-white cursor-pointer hover:text-primary transition-colors"
                            onClick={() => setEditingTitle(true)}
                            title="Click to edit"
                        >
                            {checklist.title}
                        </h4>
                    )}
                </div>
                <button
                    onClick={onDeleteChecklist}
                    className="text-text-muted hover:text-red-400 text-xs"
                >
                    Delete
                </button>
            </div>

            {/* Progress */}
            {checklist.total_items > 0 && (
                <div className="flex items-center gap-2 mb-3">
                    <span className="text-xs text-text-muted w-8">{progress}%</span>
                    <div className="flex-1 h-2 bg-surface rounded-full overflow-hidden">
                        <div
                            className={cn(
                                "h-full rounded-full transition-all",
                                progress === 100 ? "bg-green-500" : "bg-primary"
                            )}
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>
            )}

            {/* Items */}
            <div className="space-y-2 mb-3">
                {checklist.items?.map((item) => {
                    const isCompleted = item.is_completed === true || item.is_completed === 1 || item.is_completed === '1';
                    const itemProgress = parseInt(item.progress) || 0;

                    return (
                        <div key={item.id} className="group bg-surface/50 rounded-lg p-2">
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => onToggleItem(item.id)}
                                    className={cn(
                                        "w-4 h-4 rounded border flex items-center justify-center transition-colors flex-shrink-0",
                                        isCompleted
                                            ? "bg-green-500 border-green-500"
                                            : "border-border hover:border-primary"
                                    )}
                                >
                                    {isCompleted && <Check className="w-3 h-3 text-white" />}
                                </button>

                                {editingItemId === item.id ? (
                                    <input
                                        type="text"
                                        value={editItemContent}
                                        onChange={(e) => setEditItemContent(e.target.value)}
                                        onBlur={() => handleSaveItem(item.id)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') handleSaveItem(item.id);
                                            if (e.key === 'Escape') {
                                                setEditingItemId(null);
                                                setEditItemContent('');
                                            }
                                        }}
                                        className="flex-1 px-2 py-1 bg-background border border-primary rounded text-white text-sm focus:outline-none"
                                        autoFocus
                                    />
                                ) : (
                                    <span
                                        className={cn(
                                            "flex-1 text-sm cursor-pointer hover:text-primary transition-colors",
                                            isCompleted ? "text-text-muted line-through" : "text-white"
                                        )}
                                        onClick={() => handleStartEditItem(item)}
                                        title="Click to edit"
                                    >
                                        {item.content}
                                    </span>
                                )}

                                <button
                                    onClick={() => onDeleteItem(item.id)}
                                    className="opacity-0 group-hover:opacity-100 text-text-muted hover:text-red-400 transition-opacity"
                                >
                                    <Trash2 className="w-3 h-3" />
                                </button>
                            </div>

                            {/* Progress Slider */}
                            <div className="flex items-center gap-2 mt-2 pl-6">
                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    step="10"
                                    value={itemProgress}
                                    onChange={(e) => handleProgressChange(item.id, parseInt(e.target.value))}
                                    className="flex-1 h-1.5 bg-surface rounded-full appearance-none cursor-pointer accent-primary"
                                    style={{
                                        background: `linear-gradient(to right, ${itemProgress >= 100 ? '#22c55e' : '#6366f1'} ${itemProgress}%, #1e1e2e ${itemProgress}%)`
                                    }}
                                />
                                <span className={cn(
                                    "text-xs w-10 text-right font-medium",
                                    itemProgress >= 100 ? "text-green-400" : "text-text-muted"
                                )}>
                                    {itemProgress}%
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Add Item */}
            {showAddItem ? (
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={newItemContent}
                        onChange={(e) => setNewItemContent(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleAddItem()}
                        placeholder="Tambah item..."
                        className="flex-1 px-3 py-2 bg-surface border border-border rounded-lg text-white text-sm focus:outline-none focus:border-primary"
                        autoFocus
                    />
                    <button
                        onClick={handleAddItem}
                        className="px-3 py-2 bg-primary text-white rounded-lg text-sm"
                    >
                        Add
                    </button>
                    <button
                        onClick={() => { setShowAddItem(false); setNewItemContent(''); }}
                        className="px-3 py-2 text-text-muted text-sm"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            ) : (
                <button
                    onClick={() => setShowAddItem(true)}
                    className="flex items-center gap-1 text-text-muted hover:text-white text-sm py-1"
                >
                    <Plus className="w-3 h-3" />
                    Add an item
                </button>
            )}
        </div>
    );
}
