import { useState, useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { tasksApi, usersApi, commentsApi, attachmentsApi } from '../lib/api';

const API_BASE = `${import.meta.env.VITE_API_URL || 'http://localhost:8080/project-gemini/project-03/backend'}/api`;

export function useTaskModal({ task, columnId, boardId, currentUser, onClose }) {
    const queryClient = useQueryClient();
    const [isEditing, setIsEditing] = useState(!task);
    const [formData, setFormData] = useState({
        title: task?.title || '',
        description: task?.description || '',
        type: task?.type || 'task',
        severity: task?.severity || 'minor',
        start_date: task?.start_date || '',
        due_date: task?.due_date || '',
        assignee_id: task?.assignee_id || '',
        column_id: columnId,
    });
    const [error, setError] = useState('');
    const [newComment, setNewComment] = useState('');
    const [newChecklistTitle, setNewChecklistTitle] = useState('');
    const [showAddChecklist, setShowAddChecklist] = useState(false);
    const [newItemContent, setNewItemContent] = useState({});
    const [isUploading, setIsUploading] = useState(false);
    const [previewImage, setPreviewImage] = useState(null);
    const [activeTab, setActiveTab] = useState('details');
    const [editingCommentId, setEditingCommentId] = useState(null);
    const [editCommentContent, setEditCommentContent] = useState('');
    const [editCommentAttachment, setEditCommentAttachment] = useState(null);
    const [editCommentExistingAttachment, setEditCommentExistingAttachment] = useState(null);
    const [commentAttachment, setCommentAttachment] = useState(null);
    const [isUploadingComment, setIsUploadingComment] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState({ show: false, type: null, id: null, title: '' });
    const [showLabels, setShowLabels] = useState(false);
    const [showDependencies, setShowDependencies] = useState(false);

    const fileInputRef = useRef(null);
    const commentFileRef = useRef(null);
    const editCommentFileRef = useRef(null);
    const commentTextRef = useRef(null);
    const editCommentTextRef = useRef(null);
    const [localChecklists, setLocalChecklists] = useState([]);
    const assigneeRef = useRef(null);
    const dueDateRef = useRef(null);

    // Helper functions for local checklists (when creating a new task)
    const handleAddLocalChecklist = (title) => {
        const newCl = {
            id: 'local_' + Date.now() + '_' + Math.random(),
            title,
            items: [],
            total_items: 0,
            completed_items: 0
        };
        setLocalChecklists([...localChecklists, newCl]);
        setNewChecklistTitle('');
        setShowAddChecklist(false);
    };

    const handleAddLocalItem = (checklistId, content) => {
        setLocalChecklists(localChecklists.map(cl => {
            if (cl.id === checklistId) {
                const newItems = [...cl.items, {
                    id: 'local_item_' + Date.now() + '_' + Math.random(),
                    content,
                    is_completed: false,
                    progress: 0
                }];
                return {
                    ...cl,
                    items: newItems,
                    total_items: newItems.length,
                    completed_items: newItems.filter(i => i.is_completed).length
                };
            }
            return cl;
        }));
    };

    const handleToggleLocalItem = (itemId) => {
        setLocalChecklists(localChecklists.map(cl => {
            const itemExists = cl.items.some(i => i.id === itemId);
            if (itemExists) {
                const newItems = cl.items.map(i => {
                    if (i.id === itemId) {
                        const nextCompleted = !i.is_completed;
                        return { ...i, is_completed: nextCompleted, progress: nextCompleted ? 100 : 0 };
                    }
                    return i;
                });
                return {
                    ...cl,
                    items: newItems,
                    total_items: newItems.length,
                    completed_items: newItems.filter(i => i.is_completed).length
                };
            }
            return cl;
        }));
    };

    const handleDeleteLocalItem = (itemId) => {
        setLocalChecklists(localChecklists.map(cl => {
            const itemExists = cl.items.some(i => i.id === itemId);
            if (itemExists) {
                const newItems = cl.items.filter(i => i.id !== itemId);
                return {
                    ...cl,
                    items: newItems,
                    total_items: newItems.length,
                    completed_items: newItems.filter(i => i.is_completed).length
                };
            }
            return cl;
        }));
    };

    const handleDeleteLocalChecklist = (checklistId) => {
        setLocalChecklists(localChecklists.filter(cl => cl.id !== checklistId));
    };

    const handleUpdateLocalChecklist = (checklistId, title) => {
        setLocalChecklists(localChecklists.map(cl => {
            if (cl.id === checklistId) {
                return { ...cl, title };
            }
            return cl;
        }));
    };

    const handleUpdateLocalItem = (itemId, data) => {
        setLocalChecklists(localChecklists.map(cl => {
            const itemExists = cl.items.some(i => i.id === itemId);
            if (itemExists) {
                const newItems = cl.items.map(i => {
                    if (i.id === itemId) {
                        const updated = { ...i, ...data };
                        if (data.progress !== undefined) {
                            updated.is_completed = data.progress >= 100;
                        }
                        return updated;
                    }
                    return i;
                });
                return {
                    ...cl,
                    items: newItems,
                    total_items: newItems.length,
                    completed_items: newItems.filter(i => i.is_completed).length
                };
            }
            return cl;
        }));
    };

    // Rich text formatting helper
    const insertFormat = (prefix, suffix = '') => {
        const textarea = commentTextRef.current;
        if (!textarea) return;

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const text = newComment;
        const selectedText = text.substring(start, end);

        const newText = text.substring(0, start) + prefix + selectedText + suffix + text.substring(end);
        setNewComment(newText);

        setTimeout(() => {
            textarea.focus();
            textarea.setSelectionRange(start + prefix.length, end + prefix.length);
        }, 0);
    };

    // Rich text formatting for edit mode
    const insertEditFormat = (prefix, suffix = '') => {
        const textarea = editCommentTextRef.current;
        if (!textarea) return;

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const text = editCommentContent;
        const selectedText = text.substring(start, end);

        const newText = text.substring(0, start) + prefix + selectedText + suffix + text.substring(end);
        setEditCommentContent(newText);

        setTimeout(() => {
            textarea.focus();
            textarea.setSelectionRange(start + prefix.length, end + prefix.length);
        }, 0);
    };

    // Handle comment update with attachment
    const handleUpdateComment = async (commentId) => {
        if (!editCommentContent.trim() && !editCommentAttachment && !editCommentExistingAttachment) return;

        setIsUploadingComment(true);
        try {
            let attachmentName = editCommentExistingAttachment?.name || null;
            let attachmentPath = editCommentExistingAttachment?.path || null;

            if (editCommentAttachment) {
                const formData = new FormData();
                formData.append('file', editCommentAttachment);
                formData.append('task_id', task.id);

                const uploadRes = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8080/project-gemini/project-03/backend'}/api/attachments/upload.php`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('access_token')}`
                    },
                    body: formData
                });

                const uploadData = await uploadRes.json();
                if (uploadRes.ok && uploadData.data) {
                    attachmentName = uploadData.data.original_name || editCommentAttachment.name;
                    attachmentPath = uploadData.data.file_path;
                }
            }

            updateCommentMutation.mutate({
                id: commentId,
                content: editCommentContent || '📎 Attachment',
                attachment_name: attachmentName,
                attachment_path: attachmentPath
            });
        } catch (err) {
            console.error('Failed to update comment:', err);
        } finally {
            setIsUploadingComment(false);
        }
    };

    // Handle comment submission with attachment
    const handleSubmitComment = async () => {
        if (!newComment.trim() && !commentAttachment) return;

        setIsUploadingComment(true);
        try {
            let attachmentName = null;
            let attachmentPath = null;

            if (commentAttachment) {
                const formData = new FormData();
                formData.append('file', commentAttachment);
                formData.append('task_id', task.id);

                const uploadRes = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8080/project-gemini/project-03/backend'}/api/attachments/upload.php`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('access_token')}`
                    },
                    body: formData
                });

                const uploadData = await uploadRes.json();
                if (uploadRes.ok && uploadData.data) {
                    attachmentName = uploadData.data.original_name || commentAttachment.name;
                    attachmentPath = uploadData.data.file_path;
                }
            }

            const commentData = {
                task_id: task.id,
                content: newComment || '📎 Attachment',
                attachment_name: attachmentName,
                attachment_path: attachmentPath
            };

            await commentsApi.create(commentData);

            setNewComment('');
            setCommentAttachment(null);
            refetchComments();
        } catch (err) {
            console.error('Failed to submit comment:', err);
        } finally {
            setIsUploadingComment(false);
        }
    };

    const canEdit = !task ||
        currentUser?.role === 'admin' ||
        currentUser?.role === 'manager' ||
        task?.created_by == currentUser?.id ||
        task?.assignee_id == currentUser?.id;

    // Fetch users
    const { data: usersData } = useQuery({
        queryKey: ['users-basic'],
        queryFn: () => usersApi.getBasicList(),
    });
    const users = usersData?.data?.data?.users || [];

    // Fetch checklists
    const { data: checklistsData, refetch: refetchChecklists } = useQuery({
        queryKey: ['checklists', task?.id],
        queryFn: () => fetch(`${API_BASE}/checklists/index.php?task_id=${task.id}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('access_token')}` }
        }).then(res => res.json()),
        enabled: !!task?.id,
    });
    const checklists = checklistsData?.data || [];

    // Fetch comments
    const { data: commentsData, refetch: refetchComments } = useQuery({
        queryKey: ['comments', task?.id],
        queryFn: () => commentsApi.getByTask(task.id),
        enabled: !!task?.id,
    });
    const comments = commentsData?.data?.data || [];

    // Fetch attachments
    const { data: attachmentsData, refetch: refetchAttachments } = useQuery({
        queryKey: ['attachments', task?.id],
        queryFn: () => attachmentsApi.getByTask(task.id),
        enabled: !!task?.id,
    });
    const attachments = attachmentsData?.data?.data || [];

    // Calculate total checklist progress
    const totalItems = checklists.reduce((acc, cl) => acc + (cl.total_items || 0), 0);
    const completedItems = checklists.reduce((acc, cl) => acc + (cl.completed_items || 0), 0);
    const checklistProgress = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

    // Mutations
    const createTaskMutation = useMutation({
        mutationFn: (data) => tasksApi.create(data),
        onSuccess: async (res) => {
            const createdTask = res.data?.data;
            const newTaskId = createdTask?.id;

            if (newTaskId && localChecklists.length > 0) {
                for (const cl of localChecklists) {
                    try {
                        const clRes = await fetch(`${API_BASE}/checklists/create.php`, {
                            method: 'POST',
                            headers: {
                                Authorization: `Bearer ${localStorage.getItem('access_token')}`,
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({ task_id: newTaskId, title: cl.title })
                        });
                        const clData = await clRes.json();
                        const newClId = clData.data?.id;

                        if (newClId && cl.items?.length > 0) {
                            for (const item of cl.items) {
                                const itemRes = await fetch(`${API_BASE}/checklists/add-item.php`, {
                                    method: 'POST',
                                    headers: {
                                        Authorization: `Bearer ${localStorage.getItem('access_token')}`,
                                        'Content-Type': 'application/json'
                                    },
                                    body: JSON.stringify({ checklist_id: newClId, content: item.content })
                                });
                                const itemData = await itemRes.json();
                                const newItemId = itemData.data?.id;

                                if (newItemId && (item.progress > 0 || item.is_completed)) {
                                    await fetch(`${API_BASE}/checklists/update-item.php?id=${newItemId}`, {
                                        method: 'PUT',
                                        headers: {
                                            Authorization: `Bearer ${localStorage.getItem('access_token')}`,
                                            'Content-Type': 'application/json'
                                        },
                                        body: JSON.stringify({ progress: item.progress })
                                    });
                                }
                            }
                        }
                    } catch (e) {
                        console.error('Failed to save local checklist:', e);
                    }
                }
            }
            queryClient.invalidateQueries(['board', boardId]);
            onClose();
        },
        onError: (err) => setError(err.response?.data?.message || 'Gagal membuat task'),
    });

    const updateTaskMutation = useMutation({
        mutationFn: (data) => tasksApi.update(task.id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['board', boardId]);
            setIsEditing(false);
        },
        onError: (err) => setError(err.response?.data?.message || 'Gagal update task'),
    });

    const deleteTaskMutation = useMutation({
        mutationFn: () => tasksApi.delete(task.id),
        onSuccess: () => {
            queryClient.invalidateQueries(['board', boardId]);
            onClose();
        },
    });

    const updateCommentMutation = useMutation({
        mutationFn: ({ id, content, attachment_name, attachment_path }) => commentsApi.update(id, { content, attachment_name, attachment_path }),
        onSuccess: () => {
            setEditingCommentId(null);
            setEditCommentContent('');
            setEditCommentAttachment(null);
            setEditCommentExistingAttachment(null);
            refetchComments();
        },
    });

    const deleteCommentMutation = useMutation({
        mutationFn: (id) => commentsApi.delete(id),
        onSuccess: () => refetchComments(),
    });

    const createChecklistMutation = useMutation({
        mutationFn: (title) => fetch(`${API_BASE}/checklists/create.php`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${localStorage.getItem('access_token')}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ task_id: task.id, title })
        }),
        onSuccess: () => {
            setNewChecklistTitle('');
            setShowAddChecklist(false);
            refetchChecklists();
        },
    });

    const deleteChecklistMutation = useMutation({
        mutationFn: (checklistId) => fetch(`${API_BASE}/checklists/delete.php?id=${checklistId}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${localStorage.getItem('access_token')}` }
        }),
        onSuccess: () => refetchChecklists(),
    });

    const addItemMutation = useMutation({
        mutationFn: ({ checklistId, content }) => fetch(`${API_BASE}/checklists/add-item.php`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${localStorage.getItem('access_token')}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ checklist_id: checklistId, content })
        }),
        onSuccess: () => refetchChecklists(),
    });

    const toggleItemMutation = useMutation({
        mutationFn: async (itemId) => {
            const res = await fetch(`${API_BASE}/checklists/toggle-item.php?id=${itemId}`, {
                method: 'PUT',
                headers: { Authorization: `Bearer ${localStorage.getItem('access_token')}` }
            });
            return res.json();
        },
        onSuccess: () => {
            refetchChecklists();
            queryClient.invalidateQueries(['board', boardId]);
        },
    });

    const deleteItemMutation = useMutation({
        mutationFn: (itemId) => fetch(`${API_BASE}/checklists/delete-item.php?id=${itemId}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${localStorage.getItem('access_token')}` }
        }),
        onSuccess: () => refetchChecklists(),
    });

    const updateChecklistMutation = useMutation({
        mutationFn: ({ checklistId, title }) => fetch(`${API_BASE}/checklists/update.php?id=${checklistId}`, {
            method: 'PUT',
            headers: {
                Authorization: `Bearer ${localStorage.getItem('access_token')}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ title })
        }),
        onSuccess: () => refetchChecklists(),
    });

    const updateItemMutation = useMutation({
        mutationFn: ({ itemId, content, progress }) => fetch(`${API_BASE}/checklists/update-item.php?id=${itemId}`, {
            method: 'PUT',
            headers: {
                Authorization: `Bearer ${localStorage.getItem('access_token')}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ content, progress })
        }),
        onSuccess: () => {
            refetchChecklists();
            queryClient.invalidateQueries(['board', boardId]);
        },
    });

    const uploadAttachmentMutation = useMutation({
        mutationFn: (file) => attachmentsApi.upload(task.id, file),
        onSuccess: () => {
            refetchAttachments();
            setIsUploading(false);
        },
        onError: (err) => {
            setError(err.response?.data?.message || 'Gagal upload file');
            setIsUploading(false);
        },
    });

    const deleteAttachmentMutation = useMutation({
        mutationFn: (id) => attachmentsApi.delete(id),
        onSuccess: () => refetchAttachments(),
    });

    const handleFileUpload = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            setIsUploading(true);
            uploadAttachmentMutation.mutate(file);
        }
        e.target.value = '';
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.title.trim()) {
            setError('Judul task wajib diisi');
            return;
        }
        if (task) {
            updateTaskMutation.mutate(formData);
        } else {
            createTaskMutation.mutate(formData);
        }
    };

    return {
        isEditing,
        setIsEditing,
        formData,
        setFormData,
        error,
        setError,
        newComment,
        setNewComment,
        newChecklistTitle,
        setNewChecklistTitle,
        showAddChecklist,
        setShowAddChecklist,
        newItemContent,
        setNewItemContent,
        isUploading,
        setIsUploading,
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
        setLocalChecklists,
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
        updateCommentMutation,
        deleteCommentMutation,
        createChecklistMutation,
        deleteChecklistMutation,
        addItemMutation,
        toggleItemMutation,
        deleteItemMutation,
        updateChecklistMutation,
        updateItemMutation,
        uploadAttachmentMutation,
        deleteAttachmentMutation,
        handleFileUpload,
        handleSubmit,
        refetchChecklists,
        refetchComments,
        refetchAttachments,
    };
}
