// app/index.jsx
import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useUser } from '../context/UserContext';

export default function Index() {
  const { user, loading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (user) {
        // User is logged in - redirect based on role
        if (user.role === 'owner' || user.role === 'admin') {
          router.replace('/dashboard');
        } else if (user.role === 'staff' || user.role === 'manager') {
          router.replace('/orders');
        } else {
          router.replace('/dashboard');
        }
      } else {
        // User is not logged in - redirect to login
        router.replace('/login');
      }
    }
  }, [loading, user]);

  // Show loading spinner while checking auth
  return (
    <View className="flex-1 items-center justify-center bg-white">
      <ActivityIndicator size="large" color="#f59e0b" />
    </View>
  );
}