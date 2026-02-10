// app/(protected)/_layout.jsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Modal,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useSegments, Slot } from 'expo-router';
import { useUser } from '../../context/UserContext';
import {
  Menu,
  X,
  LayoutDashboard,
  ShoppingCart,
  Receipt,
  MenuSquare,
  UtensilsCrossed,
  Users,
  Settings,
  LogOut,
  TrendingUp,
  ChartCandlestick,
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ProtectedLayout() {
  const { user, loading, logout } = useUser();
  const router = useRouter();
  const segments = useSegments();
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [loading, user]);

  // Show loading while checking auth
  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-amber-50">
        <ActivityIndicator size="large" color="#f59e0b" />
      </View>
    );
  }

  // Don't render if no user
  if (!user) {
    return null;
  }

  // Define menu items based on user role
  const getMenuItems = () => {
    const baseItems = [
      { name: 'Orders', route: '/orders', icon: Receipt, roles: ['owner', 'admin', 'manager', 'staff'] },
      { name: 'Table Orders', route: '/tablesorders', icon: ShoppingCart, roles: ['owner', 'admin', 'manager', 'staff'] },
    ];

    const managerItems = [
      { name: 'Dashboard', route: '/dashboard', icon: LayoutDashboard, roles: ['owner', 'admin'] },
      { name: 'Menu Management', route: '/menu', icon: MenuSquare, roles: ['owner', 'admin', 'manager'] },
      { name: 'Tables Management', route: '/tables', icon: UtensilsCrossed, roles: ['owner', 'admin', 'manager'] },
      { name: 'User Management', route: '/users', icon: Users, roles: ['owner', 'admin', 'manager'] },
      { name: 'Sales & Explanations', route: '/sales-explanations', icon: TrendingUp, roles: ['owner', 'admin', 'manager'] },
      { name: 'Explanations', route: '/explanations', icon: ChartCandlestick, roles: ['owner', 'admin', 'manager'] },
    ];

    const adminItems = [
      { name: 'Settings', route: '/setting', icon: Settings, roles: ['admin'] },
    ];

    return [...baseItems, ...managerItems, ...adminItems].filter(item =>
      item.roles.includes(user.role)
    );
  };

  const menuItems = getMenuItems();

  // Get current route
  const currentRoute = segments[1] ? `/${segments[1]}` : '/dashboard';

  const handleLogout = async () => {
    setDrawerOpen(false);
    await logout();
  };

  const navigateTo = (route) => {
    setDrawerOpen(false);
    router.push(route);
  };

  return (
    <SafeAreaView className="flex-1 bg-amber-50">
    <View className="flex-1 bg-amber-50">
      {/* Header */}
      <View className="bg-white shadow-md px-4 py-3 flex-row items-center justify-between">
        <TouchableOpacity
          onPress={() => setDrawerOpen(true)}
          className="p-2"
        >
          <Menu color="#92400e" size={24} />
        </TouchableOpacity>
        
        <Text className="text-lg font-bold text-amber-900">
          {user?.settings?.businessName || 'POKKET CAFE'}
        </Text>
        
        <View className="w-10" />
      </View>

      {/* Main Content */}
      <Slot />

      {/* Drawer Modal */}
      <Modal
        visible={drawerOpen}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setDrawerOpen(false)}
      >
        <View className="flex-1 flex-row">
          {/* Drawer Content */}
          <View className="w-4/5 bg-white h-full shadow-2xl">
            <ScrollView className="flex-1">
              {/* Drawer Header */}
              <View className="bg-gradient-to-r from-amber-500 to-orange-600 p-6 pb-8">
                <TouchableOpacity
                  onPress={() => setDrawerOpen(false)}
                  className="self-end mb-4"
                >
                  <X color="white" size={24} />
                </TouchableOpacity>
                
                <View className="items-center">
                  <View className="w-16 h-16 bg-white rounded-full items-center justify-center mb-3">
                    <Text className="text-2xl font-bold text-amber-600">
                      {user.name?.charAt(0).toUpperCase() || 'U'}
                    </Text>
                  </View>
                  <Text className="text-white font-bold text-lg">{user.name}</Text>
                  <Text className="text-amber-100 text-sm mt-1 capitalize">
                    {user.role}
                  </Text>
                </View>
              </View>

              {/* Menu Items */}
              <View className="p-4">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentRoute === item.route;

                  return (
                    <TouchableOpacity
                      key={item.route}
                      onPress={() => navigateTo(item.route)}
                      className={`flex-row items-center px-4 py-4 rounded-xl mb-2 ${
                        isActive
                          ? 'bg-amber-100 border-2 border-amber-500'
                          : 'bg-gray-50'
                      }`}
                    >
                      <Icon
                        color={isActive ? '#f59e0b' : '#6b7280'}
                        size={22}
                      />
                      <Text
                        className={`ml-3 text-base ${
                          isActive
                            ? 'text-amber-900 font-bold'
                            : 'text-gray-700 font-medium'
                        }`}
                      >
                        {item.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Logout Button */}
              <View className="p-4 border-t border-gray-200 mt-auto">
                <TouchableOpacity
                  onPress={handleLogout}
                  className="flex-row items-center px-4 py-4 rounded-xl bg-red-50"
                >
                  <LogOut color="#dc2626" size={22} />
                  <Text className="ml-3 text-base text-red-600 font-bold">
                    Logout
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>

          {/* Overlay - clicking closes drawer */}
          <Pressable
            className="flex-1 bg-black/50"
            onPress={() => setDrawerOpen(false)}
          />
        </View>
      </Modal>
    </View>
    </SafeAreaView>
  );
}