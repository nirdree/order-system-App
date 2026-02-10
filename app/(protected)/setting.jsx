// app/(protected)/settings.jsx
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
  Settings as SettingsIcon,
  Plus,
  Edit,
  Trash2,
  X,
  Save,
  CheckCircle,
  AlertCircle,
  MapPin,
  Building2,
  ShoppingCart,
  Navigation,
} from 'lucide-react-native';
import * as Location from 'expo-location';
import { settingsAPI } from '../../lib/api-client';
import { useUser } from '../../context/UserContext';
import { useRouter } from 'expo-router';
import PageHeader from '../../components/PageHeader';
import StatsCards from '../../components/StatsCards';

const SettingsManagement = () => {
  const router = useRouter();
  const { user, loading } = useUser();
  const [settings, setSettings] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentSettings, setCurrentSettings] = useState(null);
  const [notification, setNotification] = useState({ show: false, type: '', message: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const currentUserRole = user?.role || '';

  const [formData, setFormData] = useState({
    locationAddress: '',
    locationLongitude: '',
    locationLatitude: '',
    locationAccuracy: '',
    businessName: '',
    orderLimit: '',
    isActive: true,
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  useEffect(() => {
    if (!loading) {
      if (!user || !['admin', 'owner', 'manager'].includes(currentUserRole)) {
        router.replace('/login');
        return;
      }
      loadSettings();
    }
  }, [loading, user]);

  const loadSettings = async () => {
    try {
      setIsLoading(true);
      const response = await settingsAPI.getAllSettings();
      if (response.success) {
        setSettings(response.data);
      } else {
        showNotification('error', 'Failed to load settings');
      }
    } catch (error) {
      console.error('Error loading settings:', error);
      showNotification('error', 'Failed to load settings');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadSettings();
  };

  const showNotification = (type, message) => {
    setNotification({ show: true, type, message });
    setTimeout(() => {
      setNotification({ show: false, type: '', message: '' });
    }, 3000);
  };

  // Get Current Location using expo-location
  const getCurrentLocation = async () => {
    try {
      setIsGettingLocation(true);

      // Request permission
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        showNotification('error', 'Location permission denied');
        setIsGettingLocation(false);
        return;
      }

      // Get current position
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const { latitude, longitude, accuracy } = location.coords;

      // Update form data with coordinates
      setFormData((prev) => ({
        ...prev,
        locationLatitude: latitude.toFixed(6),
        locationLongitude: longitude.toFixed(6),
        locationAccuracy: accuracy?.toFixed(2) || '10.00',
      }));

      // Try to get address from coordinates using reverse geocoding
      try {
        const addressResponse = await Location.reverseGeocodeAsync({
          latitude,
          longitude,
        });

        if (addressResponse && addressResponse.length > 0) {
          const addr = addressResponse[0];
          const formattedAddress = [
            addr.name,
            addr.street,
            addr.city,
            addr.region,
            addr.country,
            addr.postalCode,
          ]
            .filter(Boolean)
            .join(', ');

          setFormData((prev) => ({
            ...prev,
            locationAddress: formattedAddress,
          }));
        }

        showNotification('success', 'Location retrieved successfully');
      } catch (error) {
        console.error('Error getting address:', error);
        showNotification('success', 'Location coordinates retrieved');
      }

      setIsGettingLocation(false);
    } catch (error) {
      setIsGettingLocation(false);
      console.error('Error getting location:', error);
      showNotification('error', 'Failed to get location');
    }
  };

  const validateLocationAddress = (address) => {
    if (!address) return 'Location address is required';
    if (address.length < 5) return 'Address must be at least 5 characters';
    return '';
  };

  const validateLongitude = (longitude) => {
    if (!longitude) return 'Longitude is required';
    const num = parseFloat(longitude);
    if (isNaN(num)) return 'Longitude must be a number';
    if (num < -180 || num > 180) return 'Longitude must be between -180 and 180';
    return '';
  };

  const validateLatitude = (latitude) => {
    if (!latitude) return 'Latitude is required';
    const num = parseFloat(latitude);
    if (isNaN(num)) return 'Latitude must be a number';
    if (num < -90 || num > 90) return 'Latitude must be between -90 and 90';
    return '';
  };

  const validateAccuracy = (accuracy) => {
    if (!accuracy) return 'Accuracy is required';
    const num = parseFloat(accuracy);
    if (isNaN(num)) return 'Accuracy must be a number';
    if (num < 0) return 'Accuracy must be a positive number';
    return '';
  };

  const validateBusinessName = (name) => {
    if (!name) return 'Business name is required';
    if (name.length < 2) return 'Business name must be at least 2 characters';
    return '';
  };

  const validateOrderLimit = (limit) => {
    if (limit && limit < 0) return 'Order limit must be a positive number';
    return '';
  };

  const validateField = (name, value) => {
    let error = '';
    switch (name) {
      case 'locationAddress':
        error = validateLocationAddress(value);
        break;
      case 'locationLongitude':
        error = validateLongitude(value);
        break;
      case 'locationLatitude':
        error = validateLatitude(value);
        break;
      case 'locationAccuracy':
        error = validateAccuracy(value);
        break;
      case 'businessName':
        error = validateBusinessName(value);
        break;
      case 'orderLimit':
        error = validateOrderLimit(value);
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
    const addressError = validateLocationAddress(formData.locationAddress);
    const longitudeError = validateLongitude(formData.locationLongitude);
    const latitudeError = validateLatitude(formData.locationLatitude);
    const accuracyError = validateAccuracy(formData.locationAccuracy);
    const businessNameError = validateBusinessName(formData.businessName);
    const orderLimitError = validateOrderLimit(formData.orderLimit);

    const newErrors = {
      locationAddress: addressError,
      locationLongitude: longitudeError,
      locationLatitude: latitudeError,
      locationAccuracy: accuracyError,
      businessName: businessNameError,
      orderLimit: orderLimitError,
    };

    setErrors(newErrors);
    setTouched({
      locationAddress: true,
      locationLongitude: true,
      locationLatitude: true,
      locationAccuracy: true,
      businessName: true,
      orderLimit: true,
    });

    return !Object.values(newErrors).some((error) => error !== '');
  };

  const openAddModal = () => {
    if (settings.length >= 1) {
      showNotification('error', 'Only one setting configuration is allowed');
      return;
    }
    setIsEditMode(false);
    setCurrentSettings(null);
    setFormData({
      locationAddress: '',
      locationLongitude: '',
      locationLatitude: '',
      locationAccuracy: '',
      businessName: '',
      orderLimit: '',
      isActive: true,
    });
    setErrors({});
    setTouched({});
    setIsModalOpen(true);
  };

  const openEditModal = (settingsData) => {
    setIsEditMode(true);
    setCurrentSettings(settingsData);
    setFormData({
      locationAddress: settingsData.locationAddress || '',
      locationLongitude: settingsData.locationLongitude?.toString() || '',
      locationLatitude: settingsData.locationLatitude?.toString() || '',
      locationAccuracy: settingsData.locationAccuracy?.toString() || '',
      businessName: settingsData.businessName || '',
      orderLimit: settingsData.orderLimit?.toString() || '',
      isActive: settingsData.isActive,
    });
    setErrors({});
    setTouched({});
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setIsEditMode(false);
    setCurrentSettings(null);
    setFormData({
      locationAddress: '',
      locationLongitude: '',
      locationLatitude: '',
      locationAccuracy: '',
      businessName: '',
      orderLimit: '',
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
      const settingsData = {
        locationAddress: formData.locationAddress,
        locationLongitude: parseFloat(formData.locationLongitude),
        locationLatitude: parseFloat(formData.locationLatitude),
        locationAccuracy: parseFloat(formData.locationAccuracy),
        businessName: formData.businessName,
        orderLimit: formData.orderLimit ? parseInt(formData.orderLimit) : 0,
        isActive: formData.isActive,
      };

      if (isEditMode) {
        const response = await settingsAPI.updateSettings(currentSettings._id, settingsData);
        if (response.success) {
          showNotification('success', 'Settings updated successfully');
          await loadSettings();
          closeModal();
        } else {
          showNotification('error', response.message || 'Failed to update settings');
        }
      } else {
        const response = await settingsAPI.createSettings(settingsData);
        if (response.success) {
          showNotification('success', 'Settings created successfully');
          await loadSettings();
          closeModal();
        } else {
          showNotification('error', response.message || 'Failed to create settings');
        }
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      showNotification('error', 'An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = (settingsId) => {
    Alert.alert('Delete Settings?', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => confirmDelete(settingsId),
      },
    ]);
  };

  const confirmDelete = async (settingsId) => {
    try {
      setIsLoading(true);
      const response = await settingsAPI.deleteSettings(settingsId);
      if (response.success) {
        showNotification('success', 'Settings deleted successfully');
        await loadSettings();
      } else {
        showNotification('error', response.message || 'Failed to delete settings');
      }
    } catch (error) {
      console.error('Error deleting settings:', error);
      showNotification('error', 'Failed to delete settings');
    } finally {
      setIsLoading(false);
    }
  };

  const settingsStats = [
    {
      icon: Building2,
      label: 'Business Name',
      value: settings[0]?.businessName || 'Not Set',
      color: 'blue',
    },
    {
      icon: MapPin,
      label: 'Location Set',
      value: settings[0]?.locationAddress ? 'Yes' : 'No',
      color: 'green',
    },
    {
      icon: ShoppingCart,
      label: 'Order Limit',
      value: settings[0]?.orderLimit || 0,
      color: 'orange',
    },
    {
      icon: CheckCircle,
      label: 'Status',
      value: settings[0]?.isActive ? 'Active' : 'Inactive',
      color: settings[0]?.isActive ? 'green' : 'red',
    },
  ];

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
            icon={SettingsIcon}
            title="Settings Management"
            subtitle="Configure business settings"
            showAddButton={currentUserRole === 'admin' && settings.length === 0}
            onAddClick={openAddModal}
            showAddButtonCondition={currentUserRole === 'admin'}
          />

          {/* Stats Cards */}
          <StatsCards stats={settingsStats} columns={4} />

          {/* Settings Display */}
          {isLoading ? (
            <View className="items-center justify-center h-48">
              <ActivityIndicator size="large" color="#f59e0b" />
            </View>
          ) : settings.length === 0 ? (
            <View className="items-center py-12 bg-white rounded-xl shadow-md border border-amber-100">
              <SettingsIcon size={48} color="#9ca3af" />
              <Text className="text-base text-gray-600 font-medium mt-3">
                No settings configured
              </Text>
              <Text className="text-sm text-gray-500 mt-1">
                Click "Add Settings" to create configuration
              </Text>
            </View>
          ) : (
            <View className="bg-white rounded-xl shadow-md border border-amber-100 p-4">
              {settings.map((settingsData) => (
                <View key={settingsData._id} className="gap-4">
                  {/* Business Info */}
                  <View className="border-b border-gray-200 pb-4">
                    <View className="flex-row items-center justify-between mb-4">
                      <View className="flex-row items-center gap-2 flex-1">
                        <Building2 size={20} color="#d97706" />
                        <Text className="text-xl font-bold text-gray-900" numberOfLines={1}>
                          {settingsData.businessName}
                        </Text>
                      </View>
                      <View
                        className={`px-3 py-1 rounded-full ${
                          settingsData.isActive ? 'bg-green-100' : 'bg-red-100'
                        }`}
                      >
                        <Text
                          className={`text-xs font-semibold ${
                            settingsData.isActive ? 'text-green-700' : 'text-red-700'
                          }`}
                        >
                          {settingsData.isActive ? 'Active' : 'Inactive'}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Location Details */}
                  <View className="gap-4">
                    <View className="gap-3">
                      <View className="flex-row items-center gap-2">
                        <MapPin size={16} color="#d97706" />
                        <Text className="font-semibold text-gray-700">Location Information</Text>
                      </View>
                      <View className="bg-gray-50 rounded-lg p-3 gap-2">
                        <View>
                          <Text className="text-xs text-gray-500 mb-1">Address</Text>
                          <Text className="text-sm font-medium text-gray-900">
                            {settingsData.locationAddress}
                          </Text>
                        </View>
                        <View className="flex-row gap-2">
                          <View className="flex-1">
                            <Text className="text-xs text-gray-500 mb-1">Longitude</Text>
                            <Text className="text-sm font-medium text-gray-900">
                              {settingsData.locationLongitude}
                            </Text>
                          </View>
                          <View className="flex-1">
                            <Text className="text-xs text-gray-500 mb-1">Latitude</Text>
                            <Text className="text-sm font-medium text-gray-900">
                              {settingsData.locationLatitude}
                            </Text>
                          </View>
                        </View>
                        <View>
                          <Text className="text-xs text-gray-500 mb-1">Accuracy (meters)</Text>
                          <Text className="text-sm font-medium text-gray-900">
                            {settingsData.locationAccuracy}
                          </Text>
                        </View>
                      </View>
                    </View>

                    <View className="gap-3">
                      <View className="flex-row items-center gap-2">
                        <ShoppingCart size={16} color="#d97706" />
                        <Text className="font-semibold text-gray-700">Order Configuration</Text>
                      </View>
                      <View className="bg-gray-50 rounded-lg p-3">
                        <View>
                          <Text className="text-xs text-gray-500 mb-1">Order Limit</Text>
                          <Text className="text-2xl font-bold text-amber-600">
                            {settingsData.orderLimit || 0}
                          </Text>
                          <Text className="text-xs text-gray-500 mt-1">
                            Maximum concurrent orders
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>

                  {/* Actions */}
                  {['admin', 'owner', 'manager'].includes(currentUserRole) && (
                    <View className="flex-row gap-2 pt-4 border-t border-gray-100">
                      <TouchableOpacity
                        onPress={() => openEditModal(settingsData)}
                        className="flex-1 px-4 py-2 bg-blue-50 rounded-lg flex-row items-center justify-center gap-2"
                      >
                        <Edit size={16} color="#2563eb" />
                        <Text className="text-blue-600 text-sm font-medium">Edit Settings</Text>
                      </TouchableOpacity>
                      {currentUserRole === 'admin' && (
                        <TouchableOpacity
                          onPress={() => handleDelete(settingsData._id)}
                          className="flex-1 px-4 py-2 bg-red-50 rounded-lg flex-row items-center justify-center gap-2"
                        >
                          <Trash2 size={16} color="#dc2626" />
                          <Text className="text-red-600 text-sm font-medium">Delete</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  )}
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
                    {isEditMode ? 'Edit Settings' : 'Add New Settings'}
                  </Text>
                </View>
                <TouchableOpacity onPress={closeModal} className="p-1.5">
                  <X size={20} color="#ffffff" />
                </TouchableOpacity>
              </View>

              {/* Modal Body */}
              <ScrollView className="p-4">
                <View className="gap-3">
                  {/* Business Name */}
                  <View>
                    <Text className="text-sm font-semibold text-gray-700 mb-1">
                      Business Name *
                    </Text>
                    <View className="relative">
                      <View className="absolute left-3 top-3 z-10">
                        <Building2 size={16} color="#9ca3af" />
                      </View>
                      <TextInput
                        value={formData.businessName}
                        onChangeText={(text) => handleInputChange('businessName', text)}
                        onBlur={() => handleBlur('businessName')}
                        placeholder="My Awesome Cafe"
                        className={`w-full pl-9 pr-3 py-2.5 text-sm bg-gray-50 border rounded-lg ${
                          errors.businessName && touched.businessName
                            ? 'border-red-400'
                            : 'border-gray-200'
                        }`}
                        placeholderTextColor="#9ca3af"
                      />
                    </View>
                    {errors.businessName && touched.businessName && (
                      <View className="flex-row items-center gap-1 mt-1">
                        <AlertCircle size={12} color="#dc2626" />
                        <Text className="text-xs text-red-600">{errors.businessName}</Text>
                      </View>
                    )}
                  </View>

                  {/* Get Current Location Button */}
                  <View className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <TouchableOpacity
                      onPress={getCurrentLocation}
                      disabled={isGettingLocation}
                      className={`w-full px-4 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex-row items-center justify-center gap-2 ${
                        isGettingLocation ? 'opacity-50' : ''
                      }`}
                    >
                      {isGettingLocation ? (
                        <>
                          <ActivityIndicator size="small" color="#ffffff" />
                          <Text className="text-white font-semibold text-sm">
                            Getting Location...
                          </Text>
                        </>
                      ) : (
                        <>
                          <Navigation size={16} color="#ffffff" />
                          <Text className="text-white font-semibold text-sm">
                            Get Current Location
                          </Text>
                        </>
                      )}
                    </TouchableOpacity>
                    <Text className="text-xs text-gray-600 mt-2 text-center">
                      Click to automatically fill location fields with your current position
                    </Text>
                  </View>

                  {/* Location Address */}
                  <View>
                    <Text className="text-sm font-semibold text-gray-700 mb-1">
                      Location Address *
                    </Text>
                    <View className="relative">
                      <View className="absolute left-3 top-3 z-10">
                        <MapPin size={16} color="#9ca3af" />
                      </View>
                      <TextInput
                        value={formData.locationAddress}
                        onChangeText={(text) => handleInputChange('locationAddress', text)}
                        onBlur={() => handleBlur('locationAddress')}
                        placeholder="123 Main Street, City, Country"
                        multiline
                        numberOfLines={2}
                        className={`w-full pl-9 pr-3 py-2.5 text-sm bg-gray-50 border rounded-lg ${
                          errors.locationAddress && touched.locationAddress
                            ? 'border-red-400'
                            : 'border-gray-200'
                        }`}
                        placeholderTextColor="#9ca3af"
                        textAlignVertical="top"
                      />
                    </View>
                    {errors.locationAddress && touched.locationAddress && (
                      <View className="flex-row items-center gap-1 mt-1">
                        <AlertCircle size={12} color="#dc2626" />
                        <Text className="text-xs text-red-600">{errors.locationAddress}</Text>
                      </View>
                    )}
                  </View>

                  {/* Longitude & Latitude */}
                  <View className="flex-row gap-3">
                    <View className="flex-1">
                      <Text className="text-sm font-semibold text-gray-700 mb-1">
                        Longitude *
                      </Text>
                      <TextInput
                        value={formData.locationLongitude}
                        onChangeText={(text) => handleInputChange('locationLongitude', text)}
                        onBlur={() => handleBlur('locationLongitude')}
                        placeholder="73.8567"
                        keyboardType="decimal-pad"
                        className={`w-full px-3 py-2.5 text-sm bg-gray-50 border rounded-lg ${
                          errors.locationLongitude && touched.locationLongitude
                            ? 'border-red-400'
                            : 'border-gray-200'
                        }`}
                        placeholderTextColor="#9ca3af"
                      />
                      {errors.locationLongitude && touched.locationLongitude && (
                        <View className="flex-row items-center gap-1 mt-1">
                          <AlertCircle size={12} color="#dc2626" />
                          <Text className="text-xs text-red-600">{errors.locationLongitude}</Text>
                        </View>
                      )}
                    </View>

                    <View className="flex-1">
                      <Text className="text-sm font-semibold text-gray-700 mb-1">Latitude *</Text>
                      <TextInput
                        value={formData.locationLatitude}
                        onChangeText={(text) => handleInputChange('locationLatitude', text)}
                        onBlur={() => handleBlur('locationLatitude')}
                        placeholder="18.5204"
                        keyboardType="decimal-pad"
                        className={`w-full px-3 py-2.5 text-sm bg-gray-50 border rounded-lg ${
                          errors.locationLatitude && touched.locationLatitude
                            ? 'border-red-400'
                            : 'border-gray-200'
                        }`}
                        placeholderTextColor="#9ca3af"
                      />
                      {errors.locationLatitude && touched.locationLatitude && (
                        <View className="flex-row items-center gap-1 mt-1">
                          <AlertCircle size={12} color="#dc2626" />
                          <Text className="text-xs text-red-600">{errors.locationLatitude}</Text>
                        </View>
                      )}
                    </View>
                  </View>

                  {/* Accuracy & Order Limit */}
                  <View className="flex-row gap-3">
                    <View className="flex-1">
                      <Text className="text-sm font-semibold text-gray-700 mb-1">
                        Location Accuracy (m) *
                      </Text>
                      <TextInput
                        value={formData.locationAccuracy}
                        onChangeText={(text) => handleInputChange('locationAccuracy', text)}
                        onBlur={() => handleBlur('locationAccuracy')}
                        placeholder="10"
                        keyboardType="decimal-pad"
                        className={`w-full px-3 py-2.5 text-sm bg-gray-50 border rounded-lg ${
                          errors.locationAccuracy && touched.locationAccuracy
                            ? 'border-red-400'
                            : 'border-gray-200'
                        }`}
                        placeholderTextColor="#9ca3af"
                      />
                      {errors.locationAccuracy && touched.locationAccuracy && (
                        <View className="flex-row items-center gap-1 mt-1">
                          <AlertCircle size={12} color="#dc2626" />
                          <Text className="text-xs text-red-600">{errors.locationAccuracy}</Text>
                        </View>
                      )}
                    </View>

                    <View className="flex-1">
                      <Text className="text-sm font-semibold text-gray-700 mb-1">
                        Order Limit
                      </Text>
                      <View className="relative">
                        <View className="absolute left-3 top-3 z-10">
                          <ShoppingCart size={16} color="#9ca3af" />
                        </View>
                        <TextInput
                          value={formData.orderLimit}
                          onChangeText={(text) => handleInputChange('orderLimit', text)}
                          onBlur={() => handleBlur('orderLimit')}
                          placeholder="50"
                          keyboardType="numeric"
                          className={`w-full pl-9 pr-3 py-2.5 text-sm bg-gray-50 border rounded-lg ${
                            errors.orderLimit && touched.orderLimit
                              ? 'border-red-400'
                              : 'border-gray-200'
                          }`}
                          placeholderTextColor="#9ca3af"
                        />
                      </View>
                      {errors.orderLimit && touched.orderLimit && (
                        <View className="flex-row items-center gap-1 mt-1">
                          <AlertCircle size={12} color="#dc2626" />
                          <Text className="text-xs text-red-600">{errors.orderLimit}</Text>
                        </View>
                      )}
                    </View>
                  </View>

                  {/* Active Status */}
                  <TouchableOpacity
                    onPress={() => handleInputChange('isActive', !formData.isActive)}
                    className="flex-row items-center gap-2 py-2"
                  >
                    <View
                      className={`w-5 h-5 rounded border-2 items-center justify-center ${
                        formData.isActive
                          ? 'bg-amber-600 border-amber-600'
                          : 'bg-white border-gray-300'
                      }`}
                    >
                      {formData.isActive && <CheckCircle size={12} color="#ffffff" />}
                    </View>
                    <Text className="text-sm font-semibold text-gray-700">Active Settings</Text>
                  </TouchableOpacity>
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

export default SettingsManagement;