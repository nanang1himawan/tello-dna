import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useMutation, useQuery } from '@tanstack/react-query';
import { usersApi, departmentsApi } from '../lib/api';
import {
    User,
    Bell,
    Settings as SettingsIcon,
    Lock,
    Check,
    Loader2,
    Briefcase,
    X,
    Eye,
    EyeOff
} from 'lucide-react';
import { cn, getInitials, getRoleBadgeColor } from '../lib/utils';

export default function Settings() {
    const { user: currentUser, updateUser } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // --- Profile Tab State ---
    const [profileForm, setProfileForm] = useState({
        name: currentUser?.name || '',
        email: currentUser?.email || '',
        department_id: currentUser?.department_id || '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    // --- Notification Tab State ---
    const [notifications, setNotifications] = useState({
        taskAssigned: localStorage.getItem('notif_task_assigned') !== 'false',
        mentions: localStorage.getItem('notif_mentions') !== 'false',
        dueDate: localStorage.getItem('notif_due_date') !== 'false',
        comments: localStorage.getItem('notif_comments') !== 'false',
    });

    // Fetch departments
    const { data: deptData } = useQuery({
        queryKey: ['departments'],
        queryFn: () => departmentsApi.getAll(),
    });
    const departments = deptData?.data?.data || [];

    // Profile update mutation
    const updateProfileMutation = useMutation({
        mutationFn: (data) => usersApi.update(currentUser.id, data),
        onSuccess: () => {
            // Get updated user details
            const updatedUser = {
                ...currentUser,
                name: profileForm.name,
                email: profileForm.email,
                department_id: profileForm.department_id,
                department_name: departments.find(d => d.id == profileForm.department_id)?.name || currentUser?.department_name
            };
            updateUser(updatedUser);
            setSuccessMessage('Profil Anda berhasil diperbarui.');
            // Clear passwords
            setProfileForm(prev => ({
                ...prev,
                currentPassword: '',
                newPassword: '',
                confirmPassword: ''
            }));
            setTimeout(() => setSuccessMessage(''), 4000);
        },
        onError: (err) => {
            setErrorMessage(err.response?.data?.message || 'Gagal memperbarui profil.');
            setTimeout(() => setErrorMessage(''), 4000);
        }
    });

    const handleProfileSubmit = (e) => {
        e.preventDefault();
        setErrorMessage('');
        setSuccessMessage('');

        if (profileForm.newPassword) {
            if (profileForm.newPassword !== profileForm.confirmPassword) {
                setErrorMessage('Password baru dan konfirmasi password tidak cocok.');
                return;
            }
            if (!profileForm.currentPassword) {
                setErrorMessage('Password saat ini wajib diisi untuk mengubah password.');
                return;
            }
        }

        const submitData = {
            name: profileForm.name,
            email: profileForm.email,
            department_id: profileForm.department_id || null,
        };

        if (profileForm.newPassword) {
            submitData.password = profileForm.newPassword;
            submitData.current_password = profileForm.currentPassword;
        }

        updateProfileMutation.mutate(submitData);
    };

    const handleToggleNotification = (key) => {
        const nextValue = !notifications[key];
        setNotifications(prev => ({ ...prev, [key]: nextValue }));
        localStorage.setItem(`notif_${key.replace(/([A-Z])/g, '_$1').toLowerCase()}`, nextValue ? 'true' : 'false');
        
        setSuccessMessage('Pengaturan notifikasi berhasil diperbarui.');
        setTimeout(() => setSuccessMessage(''), 3000);
    };

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                    <SettingsIcon className="w-6 h-6 text-primary" />
                    Pengaturan
                </h1>
                <p className="text-text-muted">Konfigurasikan profil personal dan preferensi notifikasi Anda</p>
            </div>

            {/* Notification Banner */}
            {successMessage && (
                <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm rounded-xl p-4 flex items-center gap-2 transition-all">
                    <Check className="w-4 h-4 flex-shrink-0" />
                    {successMessage}
                </div>
            )}
            {errorMessage && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-xl p-4 flex items-center gap-2 transition-all">
                    <X className="w-4 h-4 flex-shrink-0" />
                    {errorMessage}
                </div>
            )}

            {/* Content Layout */}
            <div className="flex flex-col lg:flex-row gap-6">
                {/* Tabs Sidebar */}
                <div className="lg:w-64 flex-shrink-0">
                    <div className="glass rounded-2xl p-4 space-y-1">
                        <button
                            onClick={() => setActiveTab('profile')}
                            className={cn(
                                "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200",
                                activeTab === 'profile'
                                    ? "bg-primary text-white shadow-lg shadow-primary/20"
                                    : "text-text-muted hover:text-white hover:bg-surface/50"
                            )}
                        >
                            <User className="w-4 h-4" />
                            Profil Saya
                        </button>
                        <button
                            onClick={() => setActiveTab('notifications')}
                            className={cn(
                                "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200",
                                activeTab === 'notifications'
                                    ? "bg-primary text-white shadow-lg shadow-primary/20"
                                    : "text-text-muted hover:text-white hover:bg-surface/50"
                            )}
                        >
                            <Bell className="w-4 h-4" />
                            Notifikasi
                        </button>
                    </div>
                </div>

                {/* Tabs Panel */}
                <div className="flex-1">
                    <div className="glass rounded-2xl p-6 lg:p-8">
                        {/* --- Tab 1: Profile --- */}
                        {activeTab === 'profile' && (
                            <form onSubmit={handleProfileSubmit} className="space-y-6">
                                <div className="flex flex-col sm:flex-row items-center gap-5 pb-6 border-b border-border">
                                    <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center text-primary text-2xl font-bold border border-primary/30">
                                        {getInitials(currentUser?.name || 'U')}
                                    </div>
                                    <div className="text-center sm:text-left space-y-1">
                                        <h3 className="text-lg font-semibold text-white">{currentUser?.name}</h3>
                                        <div className="flex flex-wrap justify-center sm:justify-start gap-2 items-center">
                                            <span className={cn("px-2 py-0.5 rounded text-xs font-semibold uppercase tracking-wider border", getRoleBadgeColor(currentUser?.role))}>
                                                {currentUser?.role}
                                            </span>
                                            {currentUser?.department_name && (
                                                <span className="bg-surface border border-border text-text-muted px-2 py-0.5 rounded text-xs font-medium flex items-center gap-1">
                                                    <Briefcase className="w-3.5 h-3.5" />
                                                    {currentUser.department_name}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-text-muted">Nama Lengkap</label>
                                        <input
                                            type="text"
                                            value={profileForm.name}
                                            onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                                            className="w-full px-4 py-3 bg-surface border border-border rounded-xl text-white focus:outline-none focus:border-primary transition-all"
                                            required
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-text-muted">Alamat Email</label>
                                        <input
                                            type="email"
                                            value={profileForm.email}
                                            onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                                            className="w-full px-4 py-3 bg-surface border border-border rounded-xl text-white focus:outline-none focus:border-primary transition-all"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="pt-6 border-t border-border space-y-4">
                                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                                        <Lock className="w-4 h-4 text-primary" />
                                        Ganti Password
                                    </h4>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium text-text-muted">Password Saat Ini</label>
                                            <div className="relative">
                                                <input
                                                    type={showCurrentPassword ? "text" : "password"}
                                                    value={profileForm.currentPassword}
                                                    onChange={(e) => setProfileForm({ ...profileForm, currentPassword: e.target.value })}
                                                    className="w-full pl-4 pr-10 py-3 bg-surface border border-border rounded-xl text-white focus:outline-none focus:border-primary transition-all"
                                                    placeholder="••••••••"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-white transition-colors"
                                                >
                                                    {showCurrentPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                                </button>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium text-text-muted">Password Baru</label>
                                            <div className="relative">
                                                <input
                                                    type={showNewPassword ? "text" : "password"}
                                                    value={profileForm.newPassword}
                                                    onChange={(e) => setProfileForm({ ...profileForm, newPassword: e.target.value })}
                                                    className="w-full pl-4 pr-10 py-3 bg-surface border border-border rounded-xl text-white focus:outline-none focus:border-primary transition-all"
                                                    placeholder="Minimal 6 karakter"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowNewPassword(!showNewPassword)}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-white transition-colors"
                                                >
                                                    {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                                </button>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium text-text-muted">Konfirmasi Password Baru</label>
                                            <div className="relative">
                                                <input
                                                    type={showConfirmPassword ? "text" : "password"}
                                                    value={profileForm.confirmPassword}
                                                    onChange={(e) => setProfileForm({ ...profileForm, confirmPassword: e.target.value })}
                                                    className="w-full pl-4 pr-10 py-3 bg-surface border border-border rounded-xl text-white focus:outline-none focus:border-primary transition-all"
                                                    placeholder="Ulangi password baru"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-white transition-colors"
                                                >
                                                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-6 flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={updateProfileMutation.isPending}
                                        className="px-6 py-3 gradient-primary text-white font-medium rounded-xl btn-hover flex items-center gap-2 disabled:opacity-50"
                                    >
                                        {updateProfileMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                                        Simpan Perubahan
                                    </button>
                                </div>
                            </form>
                        )}

                        {/* --- Tab 2: Notifications --- */}
                        {activeTab === 'notifications' && (
                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-lg font-semibold text-white">Saluran Pemberitahuan</h3>
                                    <p className="text-sm text-text-muted">Pilih aktivitas kapan Anda ingin menerima notifikasi aplikasi</p>
                                </div>

                                <div className="space-y-3">
                                    <div className="flex items-center justify-between p-4 bg-surface/50 border border-border rounded-xl">
                                        <div className="space-y-0.5 pr-4">
                                            <span className="font-semibold text-white block text-sm">Penugasan Tugas (Assignee)</span>
                                            <span className="text-xs text-text-muted">Kirimkan notifikasi ketika saya ditambahkan sebagai penerima tugas di kartu.</span>
                                        </div>
                                        <button
                                            onClick={() => handleToggleNotification('taskAssigned')}
                                            className={cn(
                                                "w-11 h-6 rounded-full transition-all duration-300 relative focus:outline-none flex items-center",
                                                notifications.taskAssigned ? "bg-primary" : "bg-zinc-700"
                                            )}
                                        >
                                            <div className={cn(
                                                "w-5 h-5 rounded-full bg-white transition-all absolute shadow",
                                                notifications.taskAssigned ? "left-5.5" : "left-0.5"
                                            )} />
                                        </button>
                                    </div>

                                    <div className="flex items-center justify-between p-4 bg-surface/50 border border-border rounded-xl">
                                        <div className="space-y-0.5 pr-4">
                                            <span className="font-semibold text-white block text-sm">Mentions (@nama)</span>
                                            <span className="text-xs text-text-muted">Beri tahu saya jika seseorang menyebut saya di komentar kartu.</span>
                                        </div>
                                        <button
                                            onClick={() => handleToggleNotification('mentions')}
                                            className={cn(
                                                "w-11 h-6 rounded-full transition-all duration-300 relative focus:outline-none flex items-center",
                                                notifications.mentions ? "bg-primary" : "bg-zinc-700"
                                            )}
                                        >
                                            <div className={cn(
                                                "w-5 h-5 rounded-full bg-white transition-all absolute shadow",
                                                notifications.mentions ? "left-5.5" : "left-0.5"
                                            )} />
                                        </button>
                                    </div>

                                    <div className="flex items-center justify-between p-4 bg-surface/50 border border-border rounded-xl">
                                        <div className="space-y-0.5 pr-4">
                                            <span className="font-semibold text-white block text-sm">Komentar Baru</span>
                                            <span className="text-xs text-text-muted">Pemberitahuan ketika ada komentar baru di tugas yang saya ikuti / kerjakan.</span>
                                        </div>
                                        <button
                                            onClick={() => handleToggleNotification('comments')}
                                            className={cn(
                                                "w-11 h-6 rounded-full transition-all duration-300 relative focus:outline-none flex items-center",
                                                notifications.comments ? "bg-primary" : "bg-zinc-700"
                                            )}
                                        >
                                            <div className={cn(
                                                "w-5 h-5 rounded-full bg-white transition-all absolute shadow",
                                                notifications.comments ? "left-5.5" : "left-0.5"
                                            )} />
                                        </button>
                                    </div>

                                    <div className="flex items-center justify-between p-4 bg-surface/50 border border-border rounded-xl">
                                        <div className="space-y-0.5 pr-4">
                                            <span className="font-semibold text-white block text-sm">Tenggat Waktu (Due Date)</span>
                                            <span className="text-xs text-text-muted">Kirim pengingat H-1 atau H-3 sebelum tenggat tugas jatuh tempo.</span>
                                        </div>
                                        <button
                                            onClick={() => handleToggleNotification('dueDate')}
                                            className={cn(
                                                "w-11 h-6 rounded-full transition-all duration-300 relative focus:outline-none flex items-center",
                                                notifications.dueDate ? "bg-primary" : "bg-zinc-700"
                                            )}
                                        >
                                            <div className={cn(
                                                "w-5 h-5 rounded-full bg-white transition-all absolute shadow",
                                                notifications.dueDate ? "left-5.5" : "left-0.5"
                                            )} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
