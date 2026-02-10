// app/(protected)/tables.jsx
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
  Image,
} from 'react-native';
import {
  UtensilsCrossed,
  Plus,
  Edit,
  Trash2,
  Search,
  Filter,
  X,
  Save,
  MapPin,
  Users,
  CheckCircle,
  AlertCircle,
  QrCode,
  Download,
  FileDown,
  Power,
  PowerOff,
} from 'lucide-react-native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { tablesAPI } from '../../lib/api-client';
import { useUser } from '../../context/UserContext';
import { useRouter } from 'expo-router';
import PageHeader from '../../components/PageHeader';
import StatsCards from '../../components/StatsCards';
import ViewControls from '../../components/ViewControls';

const TableManagement = () => {
  const router = useRouter();
  const { user, loading } = useUser();
  const [tables, setTables] = useState([]);
  const [filteredTables, setFilteredTables] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentTable, setCurrentTable] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterFloor, setFilterFloor] = useState('all');
  const [filterQrOrders, setFilterQrOrders] = useState('all');
  const [notification, setNotification] = useState({ show: false, type: '', message: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [qrModal, setQrModal] = useState({ show: false, table: null, qrDataUrl: '' });

  // View Mode
  const [viewMode, setViewMode] = useState('grid');
  const [gridColumns, setGridColumns] = useState(2);

  const [formData, setFormData] = useState({
    tableNumber: '',
    floorNumber: '',
    capacity: '',
    status: 'available',
    location: '',
    isActive: true,
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  useEffect(() => {
    if (!loading) {
      if (!user || user.role === 'staff') {
        router.replace('/login');
        return;
      }
      loadTables();
    }
  }, [loading, user]);

  useEffect(() => {
    filterTables();
  }, [searchTerm, filterStatus, filterFloor, filterQrOrders, tables]);

  const loadTables = async () => {
    try {
      setIsLoading(true);
      const response = await tablesAPI.getAllTables();
      if (response.success) {
        setTables(response.data);
        setFilteredTables(response.data);
      } else {
        showNotification('error', 'Failed to load tables');
      }
    } catch (error) {
      console.error('Error loading tables:', error);
      showNotification('error', 'Failed to load tables');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadTables();
  };

  const filterTables = () => {
    let filtered = [...tables];
    if (searchTerm) {
      filtered = filtered.filter(
        (table) =>
          table.tableNumber.toString().includes(searchTerm) ||
          table.location?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    if (filterStatus !== 'all') {
      filtered = filtered.filter((table) => table.status === filterStatus);
    }
    if (filterFloor !== 'all') {
      filtered = filtered.filter((table) => table.floorNumber === parseInt(filterFloor));
    }
    if (filterQrOrders !== 'all') {
      filtered = filtered.filter((table) =>
        filterQrOrders === 'enabled' ? table.isActive : !table.isActive
      );
    }
    setFilteredTables(filtered);
  };

  const showNotification = (type, message) => {
    setNotification({ show: true, type, message });
    setTimeout(() => {
      setNotification({ show: false, type: '', message: '' });
    }, 3000);
  };

  const validateTableNumber = (tableNumber) => {
    if (!tableNumber) return 'Table number is required';
    if (tableNumber < 1) return 'Table number must be positive';
    const duplicate = tables.find(
      (t) =>
        t.tableNumber === parseInt(tableNumber) &&
        (!isEditMode || t._id !== currentTable._id)
    );
    if (duplicate) return 'Table number already exists';
    return '';
  };

  const validateFloorNumber = (floorNumber) => {
    if (!floorNumber) return 'Floor number is required';
    if (floorNumber < 1) return 'Floor number must be positive';
    return '';
  };

  const validateCapacity = (capacity) => {
    if (!capacity) return 'Capacity is required';
    if (capacity < 1) return 'Capacity must be at least 1';
    return '';
  };

  const validateField = (name, value) => {
    let error = '';
    switch (name) {
      case 'tableNumber':
        error = validateTableNumber(value);
        break;
      case 'floorNumber':
        error = validateFloorNumber(value);
        break;
      case 'capacity':
        error = validateCapacity(value);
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
    const tableNumberError = validateTableNumber(formData.tableNumber);
    const floorNumberError = validateFloorNumber(formData.floorNumber);
    const capacityError = validateCapacity(formData.capacity);

    const newErrors = {
      tableNumber: tableNumberError,
      floorNumber: floorNumberError,
      capacity: capacityError,
    };

    setErrors(newErrors);
    setTouched({
      tableNumber: true,
      floorNumber: true,
      capacity: true,
    });

    return !Object.values(newErrors).some((error) => error !== '');
  };

  const openAddModal = () => {
    setIsEditMode(false);
    setCurrentTable(null);
    setFormData({
      tableNumber: '',
      floorNumber: '',
      capacity: '',
      status: 'available',
      location: '',
      isActive: true,
    });
    setErrors({});
    setTouched({});
    setIsModalOpen(true);
  };

  const openEditModal = (table) => {
    setIsEditMode(true);
    setCurrentTable(table);
    setFormData({
      tableNumber: table.tableNumber.toString(),
      floorNumber: table.floorNumber.toString(),
      capacity: table.capacity.toString(),
      status: table.status,
      location: table.location || '',
      isActive: table.isActive,
    });
    setErrors({});
    setTouched({});
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setIsEditMode(false);
    setCurrentTable(null);
    setFormData({
      tableNumber: '',
      floorNumber: '',
      capacity: '',
      status: 'available',
      location: '',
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
          tableNumber: parseInt(formData.tableNumber),
          floorNumber: parseInt(formData.floorNumber),
          capacity: parseInt(formData.capacity),
          status: formData.status,
          location: formData.location,
          isActive: formData.isActive,
        };

        const response = await tablesAPI.updateTable(currentTable._id, updateData);

        if (response.success) {
          showNotification('success', 'Table updated successfully');
          await loadTables();
          closeModal();
        } else {
          showNotification('error', response.message || 'Failed to update table');
        }
      } else {
        const newTableData = {
          tableNumber: parseInt(formData.tableNumber),
          floorNumber: parseInt(formData.floorNumber),
          capacity: parseInt(formData.capacity),
          status: formData.status,
          location: formData.location,
          isActive: formData.isActive,
        };

        const response = await tablesAPI.createTable(newTableData);

        if (response.success) {
          showNotification('success', 'Table created successfully');
          await loadTables();
          closeModal();
        } else {
          showNotification('error', response.message || 'Failed to create table');
        }
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      showNotification('error', 'An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = (tableId) => {
    Alert.alert('Delete Table?', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => confirmDelete(tableId),
      },
    ]);
  };

  const confirmDelete = async (tableId) => {
    try {
      setIsLoading(true);
      const response = await tablesAPI.deleteTable(tableId);

      if (response.success) {
        showNotification('success', 'Table deleted successfully');
        await loadTables();
      } else {
        showNotification('error', response.message || 'Failed to delete table');
      }
    } catch (error) {
      console.error('Error deleting table:', error);
      showNotification('error', 'Failed to delete table');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleTableStatus = async (tableId) => {
    const table = tables.find((t) => t._id === tableId);
    const newStatus = table.status === 'available' ? 'occupied' : 'available';

    // Optimistic update
    setTables((prev) =>
      prev.map((t) => (t._id === tableId ? { ...t, status: newStatus } : t))
    );

    try {
      const response = await tablesAPI.updateTable(tableId, { status: newStatus });

      if (response.success) {
        showNotification('success', 'Table status updated successfully');
      } else {
        showNotification('error', response.message || 'Failed to update table status');
        // Revert on failure
        setTables((prev) =>
          prev.map((t) => (t._id === tableId ? { ...t, status: table.status } : t))
        );
      }
    } catch (error) {
      console.error('Error toggling table status:', error);
      showNotification('error', 'Failed to update table status');
      // Revert on error
      setTables((prev) =>
        prev.map((t) => (t._id === tableId ? { ...t, status: table.status } : t))
      );
    }
  };

  const toggleQROrders = async (tableId) => {
    const table = tables.find((t) => t._id === tableId);
    const newIsActive = !table.isActive;

    // Optimistic update
    setTables((prev) =>
      prev.map((t) => (t._id === tableId ? { ...t, isActive: newIsActive } : t))
    );

    try {
      const response = await tablesAPI.updateTable(tableId, {
        isActive: newIsActive,
      });

      if (response.success) {
        showNotification(
          'success',
          `QR Orders ${newIsActive ? 'enabled' : 'disabled'} successfully`
        );
      } else {
        showNotification('error', response.message || 'Failed to update QR Orders status');
        // Revert on failure
        setTables((prev) =>
          prev.map((t) => (t._id === tableId ? { ...t, isActive: table.isActive } : t))
        );
      }
    } catch (error) {
      console.error('Error toggling QR Orders:', error);
      showNotification('error', 'Failed to update QR Orders status');
      // Revert on error
      setTables((prev) =>
        prev.map((t) => (t._id === tableId ? { ...t, isActive: table.isActive } : t))
      );
    }
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setFilterStatus('all');
    setFilterFloor('all');
    setFilterQrOrders('all');
  };

  const generateQRCode = async (table) => {
    try {
      // Note: For React Native, you'll need to use a QR code generation library
      // that works with React Native, such as 'react-native-qrcode-svg'
      // For now, we'll use a placeholder API
      const frontendUrl = process.env.EXPO_PUBLIC_FRONTEND_URL || 'https://your-app.com';
      const qrUrl = `${frontendUrl}/menu/${table._id}`;
      
      // Using a QR code API service as placeholder
      const qrDataUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(qrUrl)}`;

      setQrModal({ show: true, table, qrDataUrl });
    } catch (error) {
      console.error('Error generating QR code:', error);
      showNotification('error', 'Failed to generate QR code');
    }
  };

  const downloadQRCode = async () => {
    try {
      const filename = `table-${qrModal.table.tableNumber}-qr.png`;
      const fileUri = FileSystem.documentDirectory + filename;

      const downloadResult = await FileSystem.downloadAsync(qrModal.qrDataUrl, fileUri);

      if (downloadResult.status === 200) {
        const canShare = await Sharing.isAvailableAsync();
        if (canShare) {
          await Sharing.shareAsync(downloadResult.uri);
          showNotification('success', 'QR Code ready to share');
        } else {
          showNotification('success', 'QR Code saved');
        }
      }
    } catch (error) {
      console.error('Error downloading QR code:', error);
      showNotification('error', 'Failed to download QR code');
    }
  };

  const tableStats = [
    {
      icon: UtensilsCrossed,
      label: 'Total Tables',
      value: tables.length,
      color: 'blue',
    },
    {
      icon: CheckCircle,
      label: 'Available',
      value: tables.filter((t) => t.status === 'available').length,
      color: 'green',
    },
    {
      icon: AlertCircle,
      label: 'Occupied',
      value: tables.filter((t) => t.status === 'occupied').length,
      color: 'red',
    },
    {
      icon: QrCode,
      label: 'QR Orders Active',
      value: tables.filter((t) => t.isActive).length,
      color: 'purple',
    },
  ];

  const uniqueFloors = [...new Set(tables.map((t) => t.floorNumber))].sort((a, b) => a - b);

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
            icon={UtensilsCrossed}
            title="Table Management"
            subtitle="Manage tables & seating"
            showAddButton={true}
            onAddClick={openAddModal}
          />

          {/* Stats Cards */}
          <StatsCards stats={tableStats} columns={4} />

          {/* Filters & View Controls */}
          <ViewControls
            title="Tables"
            itemCount={filteredTables.length}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            gridColumns={gridColumns}
            onGridColumnsChange={setGridColumns}
            availableColumns={[1, 2, 3, 4]}
            searchValue={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder="Search tables..."
            filters={[
              {
                type: 'select',
                icon: Filter,
                value: filterStatus,
                onChange: setFilterStatus,
                options: [
                  { value: 'all', label: 'All Status' },
                  { value: 'available', label: 'Available' },
                  { value: 'occupied', label: 'Occupied' },
                ],
              },
              {
                type: 'select',
                icon: Filter,
                value: filterFloor,
                onChange: setFilterFloor,
                options: [
                  { value: 'all', label: 'All Floors' },
                  ...uniqueFloors.map((floor) => ({
                    value: floor.toString(),
                    label: `Floor ${floor}`,
                  })),
                ],
              },
              {
                type: 'select',
                icon: QrCode,
                value: filterQrOrders,
                onChange: setFilterQrOrders,
                options: [
                  { value: 'all', label: 'All QR Orders' },
                  { value: 'enabled', label: 'QR Enabled' },
                  { value: 'disabled', label: 'QR Disabled' },
                ],
              },
            ]}
            onReset={handleResetFilters}
          />

          {/* Tables Display */}
          {isLoading ? (
            <View className="items-center justify-center h-48">
              <ActivityIndicator size="large" color="#f59e0b" />
            </View>
          ) : filteredTables.length === 0 ? (
            <View className="items-center py-12 bg-white rounded-xl shadow-md border border-amber-100">
              <UtensilsCrossed size={48} color="#9ca3af" />
              <Text className="text-base text-gray-600 font-medium mt-3">No tables found</Text>
              <Text className="text-sm text-gray-500 mt-1">
                Try adjusting your filters or add a new table
              </Text>
            </View>
          ) : (
            <View className="flex-row flex-wrap gap-2">
              {filteredTables.map((table) => (
                <View
                  key={table._id}
                  style={{ flexBasis: getFlexBasis() }}
                  className="min-w-[150px]"
                >
                  <View className="bg-white rounded-xl border-2 border-gray-200 p-3 shadow-md">
                    {/* Header */}
                    <View className="flex-row items-center justify-between mb-3">
                      <View className="flex-row items-center gap-2 flex-1">
                        <View className="bg-gradient-to-br from-amber-400 to-orange-500 p-2 rounded-lg">
                          <UtensilsCrossed size={16} color="#ffffff" />
                        </View>
                        <View className="flex-1">
                          <Text className="text-sm font-bold text-gray-900" numberOfLines={1}>
                            Table {table.tableNumber}
                          </Text>
                          <Text className="text-xs text-gray-500">Floor {table.floorNumber}</Text>
                        </View>
                      </View>
                      <TouchableOpacity
                        onPress={() => generateQRCode(table)}
                        className="p-1.5 bg-blue-100 rounded-lg"
                      >
                        <QrCode size={14} color="#2563eb" />
                      </TouchableOpacity>
                    </View>

                    {/* Details */}
                    <View className="gap-2 mb-3">
                      <View className="flex-row items-center gap-1.5">
                        <Users size={14} color="#9ca3af" />
                        <Text className="text-xs text-gray-700">
                          Capacity: <Text className="font-bold">{table.capacity}</Text>
                        </Text>
                      </View>
                      {table.location && (
                        <View className="flex-row items-center gap-1.5">
                          <MapPin size={14} color="#9ca3af" />
                          <Text className="text-xs text-gray-700" numberOfLines={1}>
                            {table.location}
                          </Text>
                        </View>
                      )}
                      <View
                        className={`px-2.5 py-1.5 rounded-lg border ${
                          table.status === 'available'
                            ? 'bg-green-100 border-green-200'
                            : 'bg-red-100 border-red-200'
                        }`}
                      >
                        <Text
                          className={`text-xs font-bold text-center ${
                            table.status === 'available' ? 'text-green-700' : 'text-red-700'
                          }`}
                        >
                          {table.status === 'available' ? 'Available' : 'Occupied'}
                        </Text>
                      </View>
                    </View>

                    {/* QR Orders Toggle */}
                    <View className="mb-3 pb-3 border-b border-gray-100">
                      <TouchableOpacity
                        onPress={() => toggleQROrders(table._id)}
                        className={`w-full px-3 py-2 rounded-lg flex-row items-center justify-center gap-2 ${
                          table.isActive ? 'bg-purple-500' : 'bg-gray-300'
                        }`}
                      >
                        {table.isActive ? (
                          <>
                            <Power size={14} color="#ffffff" />
                            <Text className="text-white text-xs font-semibold">QR Orders ON</Text>
                          </>
                        ) : (
                          <>
                            <PowerOff size={14} color="#4b5563" />
                            <Text className="text-gray-700 text-xs font-semibold">
                              QR Orders OFF
                            </Text>
                          </>
                        )}
                      </TouchableOpacity>
                    </View>

                    {/* Actions */}
                    <View className="flex-row gap-2">
                      <TouchableOpacity
                        onPress={() => openEditModal(table)}
                        className="flex-1 px-2 py-1.5 bg-blue-50 rounded-lg flex-row items-center justify-center gap-1"
                      >
                        <Edit size={14} color="#2563eb" />
                        <Text className="text-blue-600 text-xs font-medium">Edit</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => handleDelete(table._id)}
                        className="flex-1 px-2 py-1.5 bg-red-50 rounded-lg flex-row items-center justify-center gap-1"
                      >
                        <Trash2 size={14} color="#dc2626" />
                        <Text className="text-red-600 text-xs font-medium">Delete</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* QR Code Modal */}
      <Modal
        visible={qrModal.show}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setQrModal({ show: false, table: null, qrDataUrl: '' })}
      >
        <View className="flex-1 bg-black/50 items-center justify-center p-4">
          <View className="bg-white rounded-xl p-4 max-w-md w-full shadow-xl max-h-[90vh]">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-bold text-gray-900">Table QR Code</Text>
              <TouchableOpacity
                onPress={() => setQrModal({ show: false, table: null, qrDataUrl: '' })}
                className="p-1.5"
              >
                <X size={20} color="#4b5563" />
              </TouchableOpacity>
            </View>

            <View className="items-center mb-4">
              <View className="bg-gradient-to-br from-amber-50 to-orange-50 p-4 rounded-lg mb-3 border border-amber-200">
                <Image
                  source={{ uri: qrModal.qrDataUrl }}
                  style={{ width: 250, height: 250 }}
                  resizeMode="contain"
                />
              </View>
              <Text className="text-gray-900 font-bold text-base">
                Table {qrModal.table?.tableNumber}
              </Text>
              <Text className="text-sm text-gray-600">
                Floor {qrModal.table?.floorNumber} • {qrModal.table?.capacity} Seats
              </Text>
              <Text className="text-xs text-gray-500 mt-1">Scan to view digital menu</Text>
            </View>

            <View className="gap-2">
              <TouchableOpacity
                onPress={downloadQRCode}
                className="w-full px-4 py-2.5 bg-gradient-to-r from-amber-500 to-orange-600 rounded-lg flex-row items-center justify-center gap-2"
              >
                <Download size={16} color="#ffffff" />
                <Text className="text-white font-semibold text-sm">Download & Share</Text>
              </TouchableOpacity>
            </View>

            <View className="mt-4 p-3 bg-amber-50 rounded-lg border border-amber-200">
              <Text className="text-xs text-gray-700 text-center">
                💡 <Text className="font-bold">Tip:</Text> Download and share the QR code to place
                on your table!
              </Text>
            </View>
          </View>
        </View>
      </Modal>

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
              <View className="bg-gradient-to-r from-amber-500 to-orange-600 px-4 py-3 flex-row items-center justify-between rounded-t-xl">
                <View className="flex-row items-center gap-2">
                  <View className="bg-white/20 p-1.5 rounded-lg">
                    {isEditMode ? (
                      <Edit size={16} color="#ffffff" />
                    ) : (
                      <Plus size={16} color="#ffffff" />
                    )}
                  </View>
                  <Text className="text-lg font-bold text-white">
                    {isEditMode ? 'Edit Table' : 'Add New Table'}
                  </Text>
                </View>
                <TouchableOpacity onPress={closeModal} className="p-1.5">
                  <X size={20} color="#ffffff" />
                </TouchableOpacity>
              </View>

              {/* Modal Body */}
              <ScrollView className="p-4">
                <View className="gap-3">
                  {/* Table Number */}
                  <View>
                    <Text className="text-sm font-semibold text-gray-700 mb-1">
                      Table Number *
                    </Text>
                    <TextInput
                      value={formData.tableNumber}
                      onChangeText={(text) => handleInputChange('tableNumber', text)}
                      onBlur={() => handleBlur('tableNumber')}
                      placeholder="1"
                      keyboardType="numeric"
                      className={`w-full px-3 py-2.5 text-sm bg-gray-50 border rounded-lg ${
                        errors.tableNumber && touched.tableNumber
                          ? 'border-red-400'
                          : 'border-gray-200'
                      }`}
                      placeholderTextColor="#9ca3af"
                    />
                    {errors.tableNumber && touched.tableNumber && (
                      <View className="flex-row items-center gap-1 mt-1">
                        <AlertCircle size={12} color="#dc2626" />
                        <Text className="text-xs text-red-600">{errors.tableNumber}</Text>
                      </View>
                    )}
                  </View>

                  {/* Floor Number */}
                  <View>
                    <Text className="text-sm font-semibold text-gray-700 mb-1">
                      Floor Number *
                    </Text>
                    <TextInput
                      value={formData.floorNumber}
                      onChangeText={(text) => handleInputChange('floorNumber', text)}
                      onBlur={() => handleBlur('floorNumber')}
                      placeholder="1"
                      keyboardType="numeric"
                      className={`w-full px-3 py-2.5 text-sm bg-gray-50 border rounded-lg ${
                        errors.floorNumber && touched.floorNumber
                          ? 'border-red-400'
                          : 'border-gray-200'
                      }`}
                      placeholderTextColor="#9ca3af"
                    />
                    {errors.floorNumber && touched.floorNumber && (
                      <View className="flex-row items-center gap-1 mt-1">
                        <AlertCircle size={12} color="#dc2626" />
                        <Text className="text-xs text-red-600">{errors.floorNumber}</Text>
                      </View>
                    )}
                  </View>

                  {/* Capacity */}
                  <View>
                    <Text className="text-sm font-semibold text-gray-700 mb-1">Capacity *</Text>
                    <View className="relative">
                      <View className="absolute left-3 top-3 z-10">
                        <Users size={16} color="#9ca3af" />
                      </View>
                      <TextInput
                        value={formData.capacity}
                        onChangeText={(text) => handleInputChange('capacity', text)}
                        onBlur={() => handleBlur('capacity')}
                        placeholder="4"
                        keyboardType="numeric"
                        className={`w-full pl-9 pr-3 py-2.5 text-sm bg-gray-50 border rounded-lg ${
                          errors.capacity && touched.capacity
                            ? 'border-red-400'
                            : 'border-gray-200'
                        }`}
                        placeholderTextColor="#9ca3af"
                      />
                    </View>
                    {errors.capacity && touched.capacity && (
                      <View className="flex-row items-center gap-1 mt-1">
                        <AlertCircle size={12} color="#dc2626" />
                        <Text className="text-xs text-red-600">{errors.capacity}</Text>
                      </View>
                    )}
                  </View>

                  {/* Status - Using custom picker */}
                  <View>
                    <Text className="text-sm font-semibold text-gray-700 mb-1">Status *</Text>
                    <View className="flex-row gap-2">
                      <TouchableOpacity
                        onPress={() => handleInputChange('status', 'available')}
                        className={`flex-1 px-3 py-2.5 rounded-lg border ${
                          formData.status === 'available'
                            ? 'bg-green-100 border-green-500'
                            : 'bg-gray-50 border-gray-200'
                        }`}
                      >
                        <Text
                          className={`text-sm text-center font-semibold ${
                            formData.status === 'available' ? 'text-green-700' : 'text-gray-700'
                          }`}
                        >
                          Available
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => handleInputChange('status', 'occupied')}
                        className={`flex-1 px-3 py-2.5 rounded-lg border ${
                          formData.status === 'occupied'
                            ? 'bg-red-100 border-red-500'
                            : 'bg-gray-50 border-gray-200'
                        }`}
                      >
                        <Text
                          className={`text-sm text-center font-semibold ${
                            formData.status === 'occupied' ? 'text-red-700' : 'text-gray-700'
                          }`}
                        >
                          Occupied
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* Location */}
                  <View>
                    <Text className="text-sm font-semibold text-gray-700 mb-1">Location</Text>
                    <View className="relative">
                      <View className="absolute left-3 top-3 z-10">
                        <MapPin size={16} color="#9ca3af" />
                      </View>
                      <TextInput
                        value={formData.location}
                        onChangeText={(text) => handleInputChange('location', text)}
                        placeholder="Near window, Corner, etc."
                        className="w-full pl-9 pr-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg"
                        placeholderTextColor="#9ca3af"
                      />
                    </View>
                  </View>

                  {/* QR Orders Toggle */}
                  <View className="p-3 bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg border-2 border-purple-200">
                    <TouchableOpacity
                      onPress={() => handleInputChange('isActive', !formData.isActive)}
                      className="flex-row items-center gap-2"
                    >
                      <View
                        className={`w-5 h-5 rounded border-2 items-center justify-center ${
                          formData.isActive
                            ? 'bg-purple-600 border-purple-600'
                            : 'bg-white border-purple-300'
                        }`}
                      >
                        {formData.isActive && <CheckCircle size={12} color="#ffffff" />}
                      </View>
                      <View className="flex-1">
                        <View className="flex-row items-center gap-2">
                          <QrCode size={20} color="#9333ea" />
                          <Text className="text-sm font-bold text-gray-900">
                            Enable QR Orders
                          </Text>
                        </View>
                        <Text className="text-xs text-gray-600 mt-1 ml-7">
                          Allow customers to scan QR code and place orders from this table
                        </Text>
                      </View>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Form Actions */}
                <View className="flex-row gap-2 mt-4 pt-4 border-t border-gray-100">
                  <TouchableOpacity
                    onPress={closeModal}
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg"
                  >
                    <Text className="text-center font-medium text-gray-700 text-sm">Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleSubmit}
                    disabled={isLoading}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-amber-500 to-orange-600 rounded-lg flex-row items-center justify-center gap-1.5"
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

export default TableManagement;