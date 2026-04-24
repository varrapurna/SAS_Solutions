import { useState, useEffect } from 'react';
import { 
  Users, 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Shield,
  User,
  CheckCircle,
  XCircle,
  X,
  Loader2
} from 'lucide-react';
import { toast } from 'sonner';
import { fetchApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import type { UserRole } from '@/types';

interface UserData {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  avatar: string;
  created_at: string; // Backend field
  last_login?: string; // Backend field
  is_active: boolean;
}

export function UserManagement() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<UserData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  
  // For now we just implement Delete and Status Toggle. Edit can be added later or reused Add modal logic.
  // const [, setEditingUser] = useState<UserData | null>(null);

  const [newUser, setNewUser] = useState({
    username: '',
    email: '',
    role: 'user' as UserRole,
    password: '',
    password_confirm: '',
  });

  const [showEditModal, setShowEditModal] = useState(false);
  const [editingUser, setEditingUser] = useState<UserData | null>(null);
  const [editForm, setEditForm] = useState({ username: '', email: '', role: 'user' as UserRole });
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const fetchUsers = async () => {
    try {
        const res = await fetchApi('/auth/users/');
        if (res.ok) {
            const data = await res.json();
            // Map backend data if necessary, or just use it.
            // Backend sends snake_case.
            setUsers(data.results || data); // Handle pagination result or list
        }
    } catch (error) {
        toast.error("Failed to fetch users");
    } finally {
        setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = users.filter(user => 
    user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddUser = async () => {
    if (!newUser.username || !newUser.email || !newUser.password || !newUser.password_confirm) {
      toast.error('Please fill in all fields');
      return;
    }

    if (newUser.password !== newUser.password_confirm) {
      toast.error('Passwords do not match');
      return;
    }

    setIsAdding(true);
    
    try {
        const res = await fetchApi('/auth/users/', {
            method: 'POST',
            body: JSON.stringify(newUser)
        });

        if (res.ok) {
            toast.success('User added successfully!');
            setShowAddModal(false);
            setNewUser({ username: '', email: '', role: 'user', password: '', password_confirm: '' });
            fetchUsers();
        } else {
            const err = await res.json();
            toast.error(err.username?.[0] || err.email?.[0] || "Failed to add user");
        }
    } catch (error) {
        toast.error("Error adding user");
    } finally {
        setIsAdding(false);
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (id === currentUser?.id) {
      toast.error('You cannot delete your own account');
      return;
    }
    
    if(!confirm("Are you sure you want to delete this user?")) return;

    try {
        const res = await fetchApi(`/auth/users/${id}/`, {
            method: 'DELETE'
        });
        
        if (res.ok) {
            toast.success('User deleted');
            setUsers(users.filter(u => u.id !== id));
        } else {
            toast.error("Failed to delete user");
        }
    } catch (error) {
        toast.error("Error deleting user");
    }
  };

  const handleToggleStatus = async (user: UserData) => {
    try {
        const res = await fetchApi(`/auth/users/${user.id}/`, {
            method: 'PATCH',
            body: JSON.stringify({ is_active: !user.is_active })
        });
        
        if (res.ok) {
            setUsers(users.map(u => 
                u.id === user.id ? { ...u, is_active: !u.is_active } : u
            ));
            toast.success('User status updated');
        } else {
            toast.error("Failed to update status");
        }
    } catch (error) {
        toast.error("Error updating status");
    }
  };

  const handleOpenEdit = (user: UserData) => {
    setEditingUser(user);
    setEditForm({ username: user.username, email: user.email, role: user.role });
    setShowEditModal(true);
  };

  const handleSaveEdit = async () => {
    if (!editingUser) return;
    setIsSavingEdit(true);
    try {
      const res = await fetchApi(`/auth/users/${editingUser.id}/`, {
        method: 'PATCH',
        body: JSON.stringify({ username: editForm.username, email: editForm.email, role: editForm.role }),
      });
      if (res.ok) {
        const updated = await res.json();
        setUsers(users.map(u => u.id === editingUser.id ? { ...u, ...updated } : u));
        toast.success('User updated successfully');
        setShowEditModal(false);
        setEditingUser(null);
      } else {
        const err = await res.json();
        toast.error(err.email?.[0] || err.username?.[0] || 'Failed to update user');
      }
    } catch {
      toast.error('Error updating user');
    } finally {
      setIsSavingEdit(false);
    }
  };

  // Helper for generating avatar (if backend doesn't provide one, or we use defaults)
  const getAvatar = (username: string) => `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-bold text-sas-text">User Management</h1>
          <p className="text-sas-text-secondary">Manage user accounts and permissions.</p>
        </div>
        
        <button 
          onClick={() => setShowAddModal(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add User
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: users.length.toString(), icon: Users },
          { label: 'Active Users', value: users.filter(u => u.is_active).length.toString(), icon: CheckCircle },
          { label: 'Admins', value: users.filter(u => u.role === 'admin').length.toString(), icon: Shield },
          { label: 'Inactive', value: users.filter(u => !u.is_active).length.toString(), icon: XCircle },
        ].map((stat, i) => (
          <div key={i} className="glass-card p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-sas-lavender/20 flex items-center justify-center">
                <stat.icon className="w-5 h-5 text-sas-lavender" />
              </div>
              <p className="text-sm text-sas-text-secondary">{stat.label}</p>
            </div>
            <p className="text-2xl font-heading font-bold text-sas-text">{isLoading ? '-' : stat.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-sas-text-secondary" />
          <input
            type="text"
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 rounded-xl bg-sas-navy/50 border border-sas-lavender/10 text-sas-text placeholder:text-sas-text-secondary/50 focus:outline-none focus:border-sas-lavender/30"
          />
        </div>
        
        {/* Helper filters could be implemented here */}
      </div>

      {/* Users List */}
      <div className="glass-card overflow-hidden">
        <table className="w-full">
          <thead className="bg-sas-navy/50">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-sas-text">User</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-sas-text">Role</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-sas-text">Status</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-sas-text">Created</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-sas-text">Last Login</th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-sas-text">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sas-lavender/10">
            {isLoading ? (
                <tr>
                    <td colSpan={6} className="text-center py-8 text-sas-text-secondary">Loading users...</td>
                </tr>
            ) : filteredUsers.length === 0 ? (
                <tr>
                    <td colSpan={6} className="text-center py-8 text-sas-text-secondary">No users found.</td>
                </tr>
            ) : filteredUsers.map((user) => (
              <tr key={user.id} className="hover:bg-sas-navy/30 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <img 
                      src={user.avatar || getAvatar(user.username)}
                      alt={user.username}
                      className="w-10 h-10 rounded-full bg-sas-navy-light"
                    />
                    <div>
                      <p className="text-sas-text font-medium">{user.username}</p>
                      <p className="text-sm text-sas-text-secondary">{user.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm ${
                    user.role === 'admin' 
                      ? 'bg-sas-lavender/20 text-sas-lavender' 
                      : 'bg-sas-navy text-sas-text-secondary'
                  }`}>
                    {user.role === 'admin' && <Shield className="w-3.5 h-3.5" />}
                    {user.role === 'user' && <User className="w-3.5 h-3.5" />}
                    {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <button 
                    onClick={() => handleToggleStatus(user)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm transition-colors ${
                      user.is_active 
                        ? 'bg-sas-teal/20 text-sas-teal' 
                        : 'bg-red-500/20 text-red-400'
                    }`}
                  >
                    {user.is_active ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                    {user.is_active ? 'Active' : 'Inactive'}
                  </button>
                </td>
                <td className="px-6 py-4 text-sas-text-secondary">{new Date(user.created_at).toLocaleDateString()}</td>
                <td className="px-6 py-4 text-sas-text-secondary">{user.last_login ? new Date(user.last_login).toLocaleDateString() : 'Never'}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => handleOpenEdit(user)}
                      className="p-2 rounded-lg text-sas-text-secondary hover:bg-sas-navy hover:text-sas-text transition-colors"
                      title="Edit"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDeleteUser(user.id)}
                      className="p-2 rounded-lg text-sas-text-secondary hover:bg-red-500/20 hover:text-red-400 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit User Modal */}
      {showEditModal && editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowEditModal(false)} />
          <div className="relative glass-card w-full max-w-md">
            <div className="p-6 border-b border-sas-lavender/10 flex items-center justify-between">
              <h2 className="text-xl font-heading font-semibold text-sas-text">Edit User</h2>
              <button onClick={() => setShowEditModal(false)} className="p-2 rounded-lg text-sas-text-secondary hover:bg-sas-navy transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-sas-text mb-2">Username</label>
                <input
                  type="text"
                  value={editForm.username}
                  onChange={(e) => setEditForm({ ...editForm, username: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-sas-navy/50 border border-sas-lavender/10 text-sas-text focus:outline-none focus:border-sas-lavender/30"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-sas-text mb-2">Email</label>
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-sas-navy/50 border border-sas-lavender/10 text-sas-text focus:outline-none focus:border-sas-lavender/30"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-sas-text mb-2">Role</label>
                <select
                  value={editForm.role}
                  onChange={(e) => setEditForm({ ...editForm, role: e.target.value as UserRole })}
                  className="w-full px-4 py-3 rounded-xl bg-sas-navy/50 border border-sas-lavender/10 text-sas-text focus:outline-none focus:border-sas-lavender/30"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>
            <div className="p-6 border-t border-sas-lavender/10 flex justify-end gap-3">
              <button onClick={() => setShowEditModal(false)} className="btn-secondary">Cancel</button>
              <button onClick={handleSaveEdit} disabled={isSavingEdit} className="btn-primary flex items-center gap-2">
                {isSavingEdit ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-black/50"
            onClick={() => setShowAddModal(false)}
          />
          <div className="relative glass-card w-full max-w-md">
            <div className="p-6 border-b border-sas-lavender/10 flex items-center justify-between">
              <h2 className="text-xl font-heading font-semibold text-sas-text">Add New User</h2>
              <button 
                onClick={() => setShowAddModal(false)}
                className="p-2 rounded-lg text-sas-text-secondary hover:bg-sas-navy transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-sas-text mb-2">Username</label>
                <input
                  type="text"
                  value={newUser.username}
                  onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                  placeholder="johndoe"
                  className="w-full px-4 py-3 rounded-xl bg-sas-navy/50 border border-sas-lavender/10 text-sas-text placeholder:text-sas-text-secondary/50 focus:outline-none focus:border-sas-lavender/30"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-sas-text mb-2">Email</label>
                <input
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  placeholder="john@company.com"
                  className="w-full px-4 py-3 rounded-xl bg-sas-navy/50 border border-sas-lavender/10 text-sas-text placeholder:text-sas-text-secondary/50 focus:outline-none focus:border-sas-lavender/30"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-sas-text mb-2">Password</label>
                <input
                  type="password"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-xl bg-sas-navy/50 border border-sas-lavender/10 text-sas-text placeholder:text-sas-text-secondary/50 focus:outline-none focus:border-sas-lavender/30"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-sas-text mb-2">Confirm Password</label>
                <input
                  type="password"
                  value={newUser.password_confirm}
                  onChange={(e) => setNewUser({ ...newUser, password_confirm: e.target.value })}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-xl bg-sas-navy/50 border border-sas-lavender/10 text-sas-text placeholder:text-sas-text-secondary/50 focus:outline-none focus:border-sas-lavender/30"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-sas-text mb-2">Role</label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value as UserRole })}
                  className="w-full px-4 py-3 rounded-xl bg-sas-navy/50 border border-sas-lavender/10 text-sas-text focus:outline-none focus:border-sas-lavender/30"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>
            
            <div className="p-6 border-t border-sas-lavender/10 flex justify-end gap-3">
              <button 
                onClick={() => setShowAddModal(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button 
                onClick={handleAddUser}
                disabled={isAdding}
                className="btn-primary flex items-center gap-2"
              >
                {isAdding ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    Add User
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
