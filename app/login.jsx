// app/login.jsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Coffee, Mail, Lock, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react-native';
import { authAPI } from '../lib/api-client';
import { useUser } from '../context/UserContext';

export default function LoginPage() {
  const { setUser } = useUser();
  const router = useRouter();

  const [formData, setFormData] = useState({
    email: 'ajinkyamhetre2003@gmail.com',
    password: 'Ajinkya@9090',
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [touched, setTouched] = useState({});

  // Email validation
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      return 'Email is required';
    }
    if (!emailRegex.test(email)) {
      return 'Please enter a valid email address';
    }
    return '';
  };

  // Password validation
  const validatePassword = (password) => {
    if (!password) {
      return 'Password is required';
    }
    if (password.length < 8) {
      return 'Password must be at least 8 characters long';
    }
    return '';
  };

  // Handle input change
  const handleChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear API error when user types
    setApiError('');
    setSuccessMessage('');

    // Validate on change if field has been touched
    if (touched[name]) {
      validateField(name, value);
    }
  };

  // Handle blur event
  const handleBlur = (name, value) => {
    setTouched((prev) => ({
      ...prev,
      [name]: true,
    }));
    validateField(name, value);
  };

  // Validate individual field
  const validateField = (name, value) => {
    let error = '';
    if (name === 'email') {
      error = validateEmail(value);
    } else if (name === 'password') {
      error = validatePassword(value);
    }

    setErrors((prev) => ({
      ...prev,
      [name]: error,
    }));
  };

  // Validate entire form
  const validateForm = () => {
    const emailError = validateEmail(formData.email);
    const passwordError = validatePassword(formData.password);

    setErrors({
      email: emailError,
      password: passwordError,
    });

    setTouched({
      email: true,
      password: true,
    });

    return !emailError && !passwordError;
  };

  // Handle form submission
  const handleSubmit = async () => {
    setApiError('');
    setSuccessMessage('');

    // Validate form
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const data = await authAPI.login(formData.email, formData.password);

      // Check for API errors
      if (data.error) {
        console.log('Login failed:', data.error);
        throw new Error(
          data?.error?.message || data?.error || data?.message || 'Login failed. Please try again......'
        );
      }

      if (!data.success) {
        setApiError('Invalid response from server');
        setIsLoading(false);
        return;
      }

      setUser(data.data.user);
      setSuccessMessage('Login successful! Redirecting...');
      console.log('User :', data.data);

      setIsLoading(false);
      if (data.data.user.role === 'owner' || data.data.user.role === 'admin') {
        router.replace('/(protected)/dashboard');
      } else if (data.data.user.role === 'staff') {
        router.replace('/(protected)/orders');
      } else if (data.data.user.role === 'manager') {
        router.replace('/(protected)/orders');
      } else {
        router.replace('/');
      }
    } catch (error) {
      setApiError(error.message || 'An error occurred. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1"
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        className="flex-1 bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50"
        keyboardShouldPersistTaps="handled"
      >
        <View className="flex-1 items-center justify-center px-4 py-12">
          <View className="max-w-md w-full">
            {/* Login Form Card */}
            <View className="bg-white/95 rounded-3xl shadow-2xl p-8 border-2 border-amber-100">
              <View className="items-center mb-8">
                <View className="mb-4">
                  <View className="bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 p-6 rounded-3xl shadow-2xl">
                    <Coffee color="white" size={40} />
                  </View>
                </View>
                <Text className="text-3xl font-black mb-2 text-amber-600">
                  POKKET CAFE
                </Text>
              </View>

              {/* Success Message */}
              {successMessage !== '' && (
                <View className="mb-6 bg-green-50 border-2 border-green-400 rounded-2xl p-4 flex-row items-start gap-3">
                  <CheckCircle color="#059669" size={20} />
                  <Text className="text-green-800 text-sm font-medium flex-1">
                    {successMessage}
                  </Text>
                </View>
              )}

              {/* API Error Message */}
              {apiError !== '' && (
                <View className="mb-6 bg-red-50 border-2 border-red-400 rounded-2xl p-4 flex-row items-start gap-3">
                  <AlertCircle color="#dc2626" size={20} />
                  <Text className="text-red-800 text-sm font-medium flex-1">
                    {apiError}
                  </Text>
                </View>
              )}

              {/* Email Field */}
              <View className="mb-6">
                <Text className="text-sm font-bold text-gray-700 mb-2">
                  Email Address
                </Text>
                <View className="relative">
                  <View className="absolute left-4 top-4 z-10">
                    <Mail
                      color={errors.email && touched.email ? '#ef4444' : '#9ca3af'}
                      size={20}
                    />
                  </View>
                  <TextInput
                    value={formData.email}
                    onChangeText={(text) => handleChange('email', text)}
                    onBlur={() => handleBlur('email', formData.email)}
                    placeholder="owner@cafe.com"
                    placeholderTextColor="#9ca3af"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    editable={!isLoading}
                    className={`w-full pl-12 pr-4 py-4 bg-gray-50 border-2 rounded-xl text-gray-900 ${
                      errors.email && touched.email
                        ? 'border-red-400'
                        : 'border-gray-200'
                    }`}
                  />
                </View>
                {errors.email && touched.email && (
                  <View className="mt-2 flex-row items-start gap-2">
                    <AlertCircle color="#dc2626" size={16} />
                    <Text className="text-red-600 text-sm font-medium flex-1">
                      {errors.email}
                    </Text>
                  </View>
                )}
              </View>

              {/* Password Field */}
              <View className="mb-6">
                <Text className="text-sm font-bold text-gray-700 mb-2">
                  Password
                </Text>
                <View className="relative">
                  <View className="absolute left-4 top-4 z-10">
                    <Lock
                      color={errors.password && touched.password ? '#ef4444' : '#9ca3af'}
                      size={20}
                    />
                  </View>
                  <TextInput
                    value={formData.password}
                    onChangeText={(text) => handleChange('password', text)}
                    onBlur={() => handleBlur('password', formData.password)}
                    placeholder="••••••••"
                    placeholderTextColor="#9ca3af"
                    secureTextEntry={!showPassword}
                    editable={!isLoading}
                    className={`w-full pl-12 pr-12 py-4 bg-gray-50 border-2 rounded-xl text-gray-900 ${
                      errors.password && touched.password
                        ? 'border-red-400'
                        : 'border-gray-200'
                    }`}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    disabled={isLoading}
                    className="absolute right-4 top-4"
                  >
                    {showPassword ? (
                      <EyeOff color="#9ca3af" size={20} />
                    ) : (
                      <Eye color="#9ca3af" size={20} />
                    )}
                  </TouchableOpacity>
                </View>
                {errors.password && touched.password && (
                  <View className="mt-2 flex-row items-start gap-2">
                    <AlertCircle color="#dc2626" size={16} />
                    <Text className="text-red-600 text-sm font-medium flex-1">
                      {errors.password}
                    </Text>
                  </View>
                )}
              </View>

              {/* Submit Button */}
              <TouchableOpacity
                onPress={handleSubmit}
                disabled={isLoading}
                className={`w-full bg-gradient-to-r from-amber-500 to-orange-600 py-4 rounded-xl shadow-lg flex-row items-center justify-center gap-2 ${
                  isLoading ? 'opacity-70' : ''
                }`}
              >
                {isLoading ? (
                  <>
                    <ActivityIndicator color="white" />
                    <Text className="text-white font-bold text-lg ml-2">
                      Signing In...
                    </Text>
                  </>
                ) : (
                  <>
                    <Coffee color="white" size={20} />
                    <Text className="text-white font-bold text-lg">Sign In</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}