// app/(protected)/users.jsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  ActivityIndicator,
  RefreshControl,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {
  Users,
  Plus,
  Edit,
  Trash2,
  Search,
  Filter,
  X,
  Eye,
  EyeOff,
  Save,
  UserPlus,
  Mail,
  Phone,
  Calendar,
  CheckCircle,
  AlertCircle,
  User,
  Shield,
  IndianRupee,
} from 'lucide-react-native';
import { usersAPI } from '../../lib/api-client';
import { useUser } from '../../context/UserContext';
import { useRouter } from 'expo-router';
import PageHeader from '../../components/PageHeader';
import StatsCards from '../../components/StatsCards';
import ViewControls from '../../components/ViewControls';

const UserManagement = () => {
  const router = useRouter();
  const { user, loading } = useUser();
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showPassword, setShowPassword] = useState(false);
  const [notification, setNotification] = useState({ show: false, type: '', message: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const currentUserRole = user?.role || '';

  // View Mode
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'table'
  const [gridColumns, setGridColumns] = useState(2);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'staff',
    phone: '',
    salary: '',
    joiningDate: new Date().toISOString().split('T')[0],
    isActive: true,
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  useEffect(() => {
    if (!loading) {
      if (!user || currentUserRole === 'staff') {
        router.replace('/login');
        return;
      }
      loadUsers();
    }
  }, [loading, user]);

  useEffect(() => {
    filterUsers();
  }, [searchTerm, filterRole, filterStatus, users]);

  const loadUsers = async () => {
    try {
      setIsLoading(true);
      const response = await usersAPI.getAllUsers();
      if (response.success) {
        setUsers(response.data);
        setFilteredUsers(response.data);
      } else {
        showNotification('error', 'Failed to load users');
      }
    } catch (error) {
      console.error('Error loading users:', error);
      showNotification('error', 'Failed to load users');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadUsers();
  };

  const filterUsers = () => {
    let filtered = [...users];
    if (searchTerm) {
      filtered = filtered.filter(
        (user) =>
          user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.phone?.includes(searchTerm)
      );
    }
    if (filterRole !== 'all') {
      filtered = filtered.filter((user) => user.role === filterRole);
    }
    if (filterStatus !== 'all') {
      const isActive = filterStatus === 'active';
      filtered = filtered.filter((user) => user.isActive === isActive);
    }
    setFilteredUsers(filtered);
  };

  const showNotification = (type, message) => {
    setNotification({ show: true, type, message });
    setTimeout(() => {
      setNotification({ show: false, type: '', message: '' });
    }, 3000);
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setFilterRole('all');
    setFilterStatus('all');
  };

  const validateEmail = (email) => {
    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!email) return 'Email is required';
    if (!emailRegex.test(email)) return 'Please enter a valid email';
    const duplicate = users.find(
      (u) => u.email === email && (!isEditMode || u._id !== currentUser._id)
    );
    if (duplicate) return 'Email already exists';
    return '';
  };

  const validateName = (name) => {
    if (!name) return 'Name is required';
    if (name.length < 2) return 'Name must be at least 2 characters';
    return '';
  };

  const validatePassword = (password) => {
    if (!isEditMode && !password) return 'Password is required';
    if (password && password.length < 6)
      return 'Password must be at least 6 characters';
    return '';
  };

  const validatePhone = (phone) => {
    if (phone && !/^[+]?[\d\s-()]+$/.test(phone)) {
      return 'Please enter a valid phone number';
    }
    return '';
  };

  const validateSalary = (salary) => {
    if (salary && salary < 0) return 'Salary must be a positive number';
    return '';
  };

  const validateField = (name, value) => {
    let error = '';
    switch (name) {
      case 'name':
        error = validateName(value);
        break;
      case 'email':
        error = validateEmail(value);
        break;
      case 'password':
        error = validatePassword(value);
        break;
      case 'phone':
        error = validatePhone(value);
        break;
      case 'salary':
        error = validateSalary(value);
        break;
      default:
        break;
    }
    setErrors((prev) => ({ ...prev, [name]: error }));
    return error;
  };

  const handleInputChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (touched[name]) {
      validateField(name, value);
    }
  };

  const handleBlur = (name) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
    validateField(name, formData[name]);
  };

  const validateForm = () => {
    const nameError = validateName(formData.name);
    const emailError = validateEmail(formData.email);
    const passwordError = validatePassword(formData.password);
    const phoneError = validatePhone(formData.phone);
    const salaryError = validateSalary(formData.salary);

    const newErrors = {
      name: nameError,
      email: emailError,
      password: passwordError,
      phone: phoneError,
      salary: salaryError,
    };

    setErrors(newErrors);
    setTouched({
      name: true,
      email: true,
      password: true,
      phone: true,
      salary: true,
    });

    return !Object.values(newErrors).some((error) => error !== '');
  };

  const canEditUser = (targetUser) => {
    if (currentUserRole === 'admin') {
      return targetUser.role !== 'admin';
    } else if (currentUserRole === 'owner') {
      return targetUser.role === 'staff' || targetUser.role === 'manager';
    }
    return false;
  };

  const canDeleteUser = (targetUser) => {
    if (currentUserRole === 'admin') {
      return targetUser.role !== 'admin';
    } else if (currentUserRole === 'owner') {
      return targetUser.role === 'staff' || targetUser.role === 'manager';
    }
    return false;
  };

  const canToggleUserStatus = (targetUser) => {
    if (currentUserRole === 'admin') {
      return targetUser.role !== 'admin';
    } else if (currentUserRole === 'owner') {
      return targetUser.role === 'staff' || targetUser.role === 'manager';
    }
    return false;
  };

  const openAddModal = () => {
    setIsEditMode(false);
    setCurrentUser(null);
    setFormData({
      name: '',
      email: '',
      password: '',
      role: 'staff',
      phone: '',
      salary: '',
      joiningDate: new Date().toISOString().split('T')[0],
      isActive: true,
    });
    setErrors({});
    setTouched({});
    setShowPassword(false);
    setIsModalOpen(true);
  };

  const openEditModal = (targetUser) => {
    if (!canEditUser(targetUser)) {
      if (currentUserRole === 'admin' && targetUser.role === 'admin') {
        showNotification('error', 'Admin cannot edit other admin accounts');
      } else if (currentUserRole === 'owner') {
        showNotification('error', 'Owner can only edit staff and manager accounts');
      }
      return;
    }

    setIsEditMode(true);
    setCurrentUser(targetUser);
    setFormData({
      name: targetUser.name,
      email: targetUser.email,
      password: '',
      role: targetUser.role,
      phone: targetUser.phone || '',
      salary: targetUser.salary?.toString() || '',
      joiningDate: new Date(targetUser.joiningDate).toISOString().split('T')[0],
      isActive: targetUser.isActive,
    });
    setErrors({});
    setTouched({});
    setShowPassword(false);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setIsEditMode(false);
    setCurrentUser(null);
    setFormData({
      name: '',
      email: '',
      password: '',
      role: 'staff',
      phone: '',
      salary: '',
      joiningDate: new Date().toISOString().split('T')[0],
      isActive: true,
    });
    setErrors({});
    setTouched({});
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      showNotification('error', 'Please fix all errors before submitting');
      return;
    }

    setIsLoading(true);

    try {
      if (isEditMode) {
        const updateData = {
          name: formData.name,
          email: formData.email,
          role: formData.role,
          phone: formData.phone,
          salary: parseFloat(formData.salary) || 0,
          joiningDate: formData.joiningDate,
          isActive: formData.isActive,
        };
        if (formData.password) {
          updateData.password = formData.password;
        }
        const response = await usersAPI.updateUser(currentUser._id, updateData);
        if (response.success) {
          showNotification('success', 'User updated successfully');
          await loadUsers();
          closeModal();
        } else {
          showNotification('error', response.message || 'Failed to update user');
        }
      } else {
        const newUserData = {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: formData.role,
          phone: formData.phone,
          salary: parseFloat(formData.salary) || 0,
          joiningDate: formData.joiningDate,
          isActive: formData.isActive,
        };
        const response = await usersAPI.createUser(newUserData);
        if (response.success) {
          showNotification('success', 'User created successfully');
          await loadUsers();
          closeModal();
        } else {
          showNotification('error', response.message || 'Failed to create user');
        }
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      showNotification('error', 'An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = (userId) => {
    const targetUser = users.find((u) => u._id === userId);

    if (!canDeleteUser(targetUser)) {
      if (currentUserRole === 'admin' && targetUser.role === 'admin') {
        showNotification('error', 'Admin cannot delete other admin accounts');
      } else if (currentUserRole === 'owner') {
        showNotification('error', 'Owner can only delete staff and manager accounts');
      }
      return;
    }

    Alert.alert(
      'Delete User?',
      'This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => confirmDelete(userId),
        },
      ]
    );
  };

  const confirmDelete = async (userId) => {
    try {
      setIsLoading(true);
      const response = await usersAPI.deleteUser(userId);
      if (response.success) {
        showNotification('success', 'User deleted successfully');
        await loadUsers();
      } else {
        showNotification('error', response.message || 'Failed to delete user');
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      showNotification('error', 'Failed to delete user');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleUserStatus = async (userId) => {
    const targetUser = users.find((u) => u._id === userId);

    if (!canToggleUserStatus(targetUser)) {
      if (currentUserRole === 'admin' && targetUser.role === 'admin') {
        showNotification('error', 'Admin cannot change other admin status');
      } else if (currentUserRole === 'owner') {
        showNotification('error', 'Owner can only change staff and manager status');
      }
      return;
    }

    try {
      setIsLoading(true);
      const response = await usersAPI.updateUser(userId, {
        isActive: !targetUser.isActive,
      });
      if (response.success) {
        showNotification(
          'success',
          `User ${!targetUser.isActive ? 'activated' : 'deactivated'} successfully`
        );
        await loadUsers();
      } else {
        showNotification('error', response.message || 'Failed to update user status');
      }
    } catch (error) {
      console.error('Error toggling user status:', error);
      showNotification('error', 'Failed to update user status');
    } finally {
      setIsLoading(false);
    }
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'admin':
        return 'bg-red-500';
      case 'owner':
        return 'bg-purple-500';
      case 'manager':
        return 'bg-blue-500';
      case 'staff':
        return 'bg-green-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getRoleOptions = () => {
    if (currentUserRole === 'admin') {
      return [
        { value: 'staff', label: 'Staff' },
        { value: 'manager', label: 'Manager' },
        { value: 'owner', label: 'Owner' },
      ];
    } else if (currentUserRole === 'owner') {
      return [
        { value: 'staff', label: 'Staff' },
        { value: 'manager', label: 'Manager' },
      ];
    }
    return [{ value: 'staff', label: 'Staff' }];
  };

  const getFilterRoleOptions = () => {
    const baseOptions = [{ value: 'all', label: 'All Roles' }];

    if (currentUserRole === 'admin') {
      return [
        ...baseOptions,
        { value: 'admin', label: 'Admin' },
        { value: 'owner', label: 'Owner' },
        { value: 'manager', label: 'Manager' },
        { value: 'staff', label: 'Staff' },
      ];
    } else if (currentUserRole === 'owner') {
      return [
        ...baseOptions,
        { value: 'owner', label: 'Owner' },
        { value: 'manager', label: 'Manager' },
        { value: 'staff', label: 'Staff' },
      ];
    }
    return [...baseOptions, { value: 'staff', label: 'Staff' }];
  };

  const userStats = [
    {
      icon: Users,
      label: 'Total Users',
      value: users.length,
      color: 'blue',
    },
    {
      icon: CheckCircle,
      label: 'Active Users',
      value: users.filter((u) => u.isActive).length,
      color: 'green',
    },
    {
      icon: User,
      label: 'Managers',
      value: users.filter((u) => u.role === 'manager').length,
      color: 'orange',
    },
    {
      icon: User,
      label: 'Staff',
      value: users.filter((u) => u.role === 'staff').length,
      color: 'red',
    },
  ];

  if (currentUserRole === 'admin') {
    userStats.splice(1, 0, {
      icon: Shield,
      label: 'Admins',
      value: users.filter((u) => u.role === 'admin').length,
      color: 'red',
    });
  }

  const getFlexBasis = () => {
    switch (gridColumns) {
      case 1:
        return '100%';
      case 2:
        return '48%';
      case 3:
        return '31%';
      case 4:
        return '23%';
      default:
        return '48%';
    }
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50">
        <ActivityIndicator size="large" color="#f59e0b" />
        <Text className="text-sm text-gray-600 mt-3">Loading...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50">
      {/* Notification */}
      {notification.show && (
        <View
          className={`absolute top-3 right-3 z-50 ${
            notification.type === 'success' ? 'bg-green-500' : 'bg-red-500'
          } px-4 py-3 rounded-xl shadow-lg flex-row items-center gap-2`}
        >
          {notification.type === 'success' ? (
            <CheckCircle size={20} color="#ffffff" />
          ) : (
            <AlertCircle size={20} color="#ffffff" />
          )}
          <Text className="text-white font-semibold text-sm">{notification.message}</Text>
        </View>
      )}

      <ScrollView
        className="flex-1"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View className="p-3">
          {/* Header */}
          <PageHeader
            icon={Users}
            title="User Management"
            subtitle="Manage staff & team"
            showAddButton={true}
            onAddClick={openAddModal}
            showAddButtonCondition={['admin', 'owner'].includes(currentUserRole)}
          />

          {/* Stats Cards */}
          <StatsCards stats={userStats} columns={currentUserRole === 'admin' ? 5 : 4} />

          {/* Filters & View Controls */}
          <ViewControls
            title="Users"
            itemCount={filteredUsers.length}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            gridColumns={gridColumns}
            onGridColumnsChange={setGridColumns}
            availableColumns={[1, 2, 3]}
            searchValue={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder="Search users..."
            filters={[
              {
                type: 'select',
                icon: Filter,
                value: filterRole,
                onChange: setFilterRole,
                options: getFilterRoleOptions(),
              },
              {
                type: 'select',
                icon: Filter,
                value: filterStatus,
                onChange: setFilterStatus,
                options: [
                  { value: 'all', label: 'All Status' },
                  { value: 'active', label: 'Active' },
                  { value: 'inactive', label: 'Inactive' },
                ],
              },
            ]}
            onReset={handleResetFilters}
          />

          {/* Users Display */}
          {isLoading ? (
            <View className="items-center justify-center h-48">
              <ActivityIndicator size="large" color="#f59e0b" />
            </View>
          ) : filteredUsers.length === 0 ? (
            <View className="items-center py-12 bg-white rounded-xl shadow-md border border-amber-100">
              <Users size={48} color="#9ca3af" />
              <Text className="text-base text-gray-600 font-medium mt-3">
                No users found
              </Text>
              <Text className="text-sm text-gray-500 mt-1">Try adjusting your filters</Text>
            </View>
          ) : (
            <View className="flex-row flex-wrap gap-2">
              {filteredUsers.map((userData) => (
                <View
                  key={userData._id}
                  style={{ flexBasis: getFlexBasis() }}
                  className="min-w-[150px]"
                >
                  <View className="bg-white rounded-xl border-2 border-gray-200 p-3 shadow-md">
                    {/* Header */}
                    <View className="flex-row items-start justify-between mb-3">
                      <View className="flex-row items-center gap-2 flex-1">
                        <View
                          className={`${
                            userData.role === 'admin'
                              ? 'bg-red-500'
                              : 'bg-amber-500'
                          } p-2 rounded-lg`}
                        >
                          {userData.role === 'admin' ? (
                            <Shield size={16} color="#ffffff" />
                          ) : (
                            <User size={16} color="#ffffff" />
                          )}
                        </View>
                        <View className="flex-1">
                          <Text
                            className="text-sm font-bold text-gray-900"
                            numberOfLines={1}
                          >
                            {userData.name}
                          </Text>
                          <Text className="text-xs text-gray-500" numberOfLines={1}>
                            {userData.email}
                          </Text>
                        </View>
                      </View>
                      <View
                        className={`${getRoleBadgeColor(
                          userData.role
                        )} px-2 py-1 rounded-full ml-2`}
                      >
                        <Text className="text-white text-xs font-semibold uppercase">
                          {userData.role}
                        </Text>
                      </View>
                    </View>

                    {/* Details */}
                    <View className="gap-2 mb-3">
                      <View className="flex-row items-center gap-1.5">
                        <Phone size={14} color="#9ca3af" />
                        <Text className="text-xs text-gray-700">
                          {userData.phone || 'N/A'}
                        </Text>
                      </View>
                      <View className="flex-row items-center gap-1.5">
                        <IndianRupee size={14} color="#9ca3af" />
                        <Text className="text-xs text-gray-700">
                          Salary:{' '}
                          <Text className="font-bold">
                            ₹{userData.salary?.toLocaleString() || '0'}
                          </Text>
                        </Text>
                      </View>
                      <View className="flex-row items-center gap-1.5">
                        <Calendar size={14} color="#9ca3af" />
                        <Text className="text-xs text-gray-700">
                          Joined:{' '}
                          {new Date(userData.joiningDate).toLocaleDateString('en-IN')}
                        </Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => toggleUserStatus(userData._id)}
                        disabled={!canToggleUserStatus(userData)}
                        className={`w-full px-2.5 py-1.5 rounded-lg border ${
                          userData.isActive
                            ? 'bg-green-100 border-green-200'
                            : 'bg-red-100 border-red-200'
                        } ${!canToggleUserStatus(userData) ? 'opacity-50' : ''}`}
                      >
                        <Text
                          className={`text-xs font-bold text-center ${
                            userData.isActive ? 'text-green-700' : 'text-red-700'
                          }`}
                        >
                          {userData.isActive ? 'Active' : 'Inactive'}
                        </Text>
                      </TouchableOpacity>
                    </View>

                    {/* Actions */}
                    <View className="flex-row gap-2 pt-3 border-t border-gray-100">
                      <TouchableOpacity
                        onPress={() => openEditModal(userData)}
                        disabled={!canEditUser(userData)}
                        className={`flex-1 px-2 py-1.5 rounded-lg flex-row items-center justify-center gap-1 ${
                          !canEditUser(userData)
                            ? 'bg-gray-100'
                            : 'bg-blue-50'
                        }`}
                      >
                        <Edit
                          size={14}
                          color={!canEditUser(userData) ? '#9ca3af' : '#2563eb'}
                        />
                        <Text
                          className={`text-xs font-medium ${
                            !canEditUser(userData) ? 'text-gray-400' : 'text-blue-600'
                          }`}
                        >
                          Edit
                        </Text>
                      </TouchableOpacity>
                      {['admin', 'owner'].includes(currentUserRole) && (
                        <TouchableOpacity
                          onPress={() => handleDelete(userData._id)}
                          disabled={!canDeleteUser(userData)}
                          className={`flex-1 px-2 py-1.5 rounded-lg flex-row items-center justify-center gap-1 ${
                            !canDeleteUser(userData)
                              ? 'bg-gray-100'
                              : 'bg-red-50'
                          }`}
                        >
                          <Trash2
                            size={14}
                            color={!canDeleteUser(userData) ? '#9ca3af' : '#dc2626'}
                          />
                          <Text
                            className={`text-xs font-medium ${
                              !canDeleteUser(userData)
                                ? 'text-gray-400'
                                : 'text-red-600'
                            }`}
                          >
                            Delete
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Add/Edit Modal */}
      <Modal
        visible={isModalOpen}
        animationType="slide"
        transparent={true}
        onRequestClose={closeModal}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1"
        >
          <View className="flex-1 justify-end bg-black/50">
            <View className="bg-white rounded-t-xl max-h-[90vh]">
              {/* Modal Header */}
              <View className="bg-amber-500 px-4 py-3 flex-row items-center justify-between rounded-t-xl">
                <View className="flex-row items-center gap-2">
                  <View className="bg-white/20 p-1.5 rounded-lg">
                    {isEditMode ? (
                      <Edit size={16} color="#ffffff" />
                    ) : (
                      <UserPlus size={16} color="#ffffff" />
                    )}
                  </View>
                  <Text className="text-lg font-bold text-white">
                    {isEditMode ? 'Edit User' : 'Add New User'}
                  </Text>
                </View>
                <TouchableOpacity onPress={closeModal} className="p-1.5">
                  <X size={20} color="#ffffff" />
                </TouchableOpacity>
              </View>

              {/* Modal Body */}
              <ScrollView className="p-4">
                <View className="gap-3">
                  {/* Name */}
                  <View>
                    <Text className="text-sm font-semibold text-gray-700 mb-1">
                      Full Name *
                    </Text>
                    <TextInput
                      value={formData.name}
                      onChangeText={(text) => handleInputChange('name', text)}
                      onBlur={() => handleBlur('name')}
                      placeholder="John Doe"
                      className={`w-full px-3 py-2.5 text-sm bg-gray-50 border rounded-lg ${
                        errors.name && touched.name
                          ? 'border-red-400'
                          : 'border-gray-200'
                      }`}
                      placeholderTextColor="#9ca3af"
                    />
                    {errors.name && touched.name && (
                      <View className="flex-row items-center gap-1 mt-1">
                        <AlertCircle size={12} color="#dc2626" />
                        <Text className="text-xs text-red-600">{errors.name}</Text>
                      </View>
                    )}
                  </View>

                  {/* Email */}
                  <View>
                    <Text className="text-sm font-semibold text-gray-700 mb-1">
                      Email *
                    </Text>
                    <View className="relative">
                      <View className="absolute left-3 top-3 z-10">
                        <Mail size={16} color="#9ca3af" />
                      </View>
                      <TextInput
                        value={formData.email}
                        onChangeText={(text) => handleInputChange('email', text)}
                        onBlur={() => handleBlur('email')}
                        placeholder="john@cafe.com"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        className={`w-full pl-9 pr-3 py-2.5 text-sm bg-gray-50 border rounded-lg ${
                          errors.email && touched.email
                            ? 'border-red-400'
                            : 'border-gray-200'
                        }`}
                        placeholderTextColor="#9ca3af"
                      />
                    </View>
                    {errors.email && touched.email && (
                      <View className="flex-row items-center gap-1 mt-1">
                        <AlertCircle size={12} color="#dc2626" />
                        <Text className="text-xs text-red-600">{errors.email}</Text>
                      </View>
                    )}
                  </View>

                  {/* Password */}
                  <View>
                    <Text className="text-sm font-semibold text-gray-700 mb-1">
                      Password {!isEditMode && '*'}
                      {isEditMode && (
                        <Text className="text-gray-500 font-normal text-xs">
                          {' '}
                          (optional)
                        </Text>
                      )}
                    </Text>
                    <View className="relative">
                      <TextInput
                        value={formData.password}
                        onChangeText={(text) => handleInputChange('password', text)}
                        onBlur={() => handleBlur('password')}
                        placeholder="••••••••"
                        secureTextEntry={!showPassword}
                        className={`w-full px-3 pr-10 py-2.5 text-sm bg-gray-50 border rounded-lg ${
                          errors.password && touched.password
                            ? 'border-red-400'
                            : 'border-gray-200'
                        }`}
                        placeholderTextColor="#9ca3af"
                      />
                      <TouchableOpacity
                        onPress={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-3"
                      >
                        {showPassword ? (
                          <EyeOff size={16} color="#9ca3af" />
                        ) : (
                          <Eye size={16} color="#9ca3af" />
                        )}
                      </TouchableOpacity>
                    </View>
                    {errors.password && touched.password && (
                      <View className="flex-row items-center gap-1 mt-1">
                        <AlertCircle size={12} color="#dc2626" />
                        <Text className="text-xs text-red-600">{errors.password}</Text>
                      </View>
                    )}
                  </View>

                  {/* Phone */}
                  <View>
                    <Text className="text-sm font-semibold text-gray-700 mb-1">Phone</Text>
                    <View className="relative">
                      <View className="absolute left-3 top-3 z-10">
                        <Phone size={16} color="#9ca3af" />
                      </View>
                      <TextInput
                        value={formData.phone}
                        onChangeText={(text) => handleInputChange('phone', text)}
                        onBlur={() => handleBlur('phone')}
                        placeholder="+91 9876543210"
                        keyboardType="phone-pad"
                        className={`w-full pl-9 pr-3 py-2.5 text-sm bg-gray-50 border rounded-lg ${
                          errors.phone && touched.phone
                            ? 'border-red-400'
                            : 'border-gray-200'
                        }`}
                        placeholderTextColor="#9ca3af"
                      />
                    </View>
                    {errors.phone && touched.phone && (
                      <View className="flex-row items-center gap-1 mt-1">
                        <AlertCircle size={12} color="#dc2626" />
                        <Text className="text-xs text-red-600">{errors.phone}</Text>
                      </View>
                    )}
                  </View>

                  {/* Salary */}
                  <View>
                    <Text className="text-sm font-semibold text-gray-700 mb-1">
                      Salary (₹)
                    </Text>
                    <View className="relative">
                      <View className="absolute left-3 top-3 z-10">
                        <IndianRupee size={16} color="#9ca3af" />
                      </View>
                      <TextInput
                        value={formData.salary}
                        onChangeText={(text) => handleInputChange('salary', text)}
                        onBlur={() => handleBlur('salary')}
                        placeholder="25000"
                        keyboardType="numeric"
                        className={`w-full pl-9 pr-3 py-2.5 text-sm bg-gray-50 border rounded-lg ${
                          errors.salary && touched.salary
                            ? 'border-red-400'
                            : 'border-gray-200'
                        }`}
                        placeholderTextColor="#9ca3af"
                      />
                    </View>
                    {errors.salary && touched.salary && (
                      <View className="flex-row items-center gap-1 mt-1">
                        <AlertCircle size={12} color="#dc2626" />
                        <Text className="text-xs text-red-600">{errors.salary}</Text>
                      </View>
                    )}
                  </View>

                  {/* Active Status */}
                  <TouchableOpacity
                    onPress={() =>
                      handleInputChange('isActive', !formData.isActive)
                    }
                    className="flex-row items-center gap-2 py-2"
                  >
                    <View
                      className={`w-5 h-5 rounded border-2 items-center justify-center ${
                        formData.isActive
                          ? 'bg-amber-500 border-amber-500'
                          : 'bg-white border-gray-300'
                      }`}
                    >
                      {formData.isActive && <CheckCircle size={12} color="#ffffff" />}
                    </View>
                    <Text className="text-sm font-semibold text-gray-700">
                      Active User
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Form Actions */}
                <View className="flex-row gap-2 mt-4 pt-4 border-t border-gray-100">
                  <TouchableOpacity
                    onPress={closeModal}
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg"
                  >
                    <Text className="text-center font-medium text-gray-700 text-sm">
                      Cancel
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleSubmit}
                    disabled={isLoading}
                    className="flex-1 px-4 py-3 bg-amber-500 rounded-lg flex-row items-center justify-center gap-1.5"
                  >
                    {isLoading ? (
                      <ActivityIndicator size="small" color="#ffffff" />
                    ) : (
                      <Save size={16} color="#ffffff" />
                    )}
                    <Text className="text-white font-semibold text-sm">
                      {isEditMode ? 'Update' : 'Create'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

export default UserManagement;