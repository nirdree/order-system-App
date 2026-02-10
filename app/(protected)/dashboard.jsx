// app/(protected)/dashboard.jsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useUser } from '../../context/UserContext';
import { useRouter } from 'expo-router';
import {
  ShoppingBag,
  Clock,
  CheckCircle,
  Activity,
  Wallet,
  IndianRupee,
  Users,
  Package,
} from 'lucide-react-native';
import { dashboardAPI } from '../../lib/api-client';

// Stats Card Component
const StatCard = ({ icon: Icon, label, value, color }) => {
  const colorClasses = {
    blue: 'bg-blue-50 border-blue-200',
    yellow: 'bg-yellow-50 border-yellow-200',
    purple: 'bg-purple-50 border-purple-200',
    green: 'bg-green-50 border-green-200',
    red: 'bg-red-50 border-red-200',
  };

  const iconColors = {
    blue: '#3b82f6',
    yellow: '#eab308',
    purple: '#a855f7',
    green: '#10b981',
    red: '#ef4444',
  };

  return (
    <View className={`${colorClasses[color]} border-2 rounded-xl p-4 flex-1 min-w-[150px]`}>
      <Icon color={iconColors[color]} size={24} />
      <Text className="text-2xl font-bold text-gray-800 mt-2">{value}</Text>
      <Text className="text-sm text-gray-600 mt-1">{label}</Text>
    </View>
  );
};

export default function Dashboard() {
  const { user, loading } = useUser();
  const router = useRouter();

  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  // Load dashboard data
  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      const response = await dashboardAPI.getStats();
      console.log('Dashboard API response:', response);

      if (response.success) {
        setDashboardData(response.data);
        setError(null);
      } else {
        setError(response.error || 'Failed to load dashboard data');
      }
    } catch (err) {
      console.error('Error loading dashboard:', err);
      setError('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  // Handle refresh
  const onRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
  };

  // Auth check
  useEffect(() => {
    if (!loading) {
      if (!user || user.role === 'staff') {
        router.replace('/login');
        return;
      }
      loadDashboardData();
    }
  }, [loading, user]);

  if (loading || isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50">
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  if (!dashboardData) {
    return (
      <ScrollView className="flex-1 bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50">
        <View className="p-4">
          <Text className="text-2xl font-bold text-gray-800 mb-2">Dashboard Overview</Text>
          <View className="bg-red-50 border border-red-200 rounded-lg p-4 mt-4">
            <Text className="text-red-700">{error || 'No data available'}</Text>
          </View>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View className="p-4 space-y-4">
        {/* Header */}
        <View className="mb-4">
          <Text className="text-2xl font-bold text-gray-800">Dashboard Overview</Text>
          <Text className="text-sm text-gray-600 mt-1">
            Real-time overview of your business
          </Text>
        </View>

        {/* Order Metrics */}
        <View className="flex-row flex-wrap gap-3">
          <StatCard
            icon={ShoppingBag}
            label="Total Orders (30d)"
            value={dashboardData.orderMetrics.total}
            color="blue"
          />
          <StatCard
            icon={Clock}
            label="Pending"
            value={dashboardData.orderMetrics.pending}
            color="yellow"
          />
        </View>

        <View className="flex-row flex-wrap gap-3">
          <StatCard
            icon={Activity}
            label="Preparing"
            value={dashboardData.orderMetrics.preparing}
            color="purple"
          />
          <StatCard
            icon={CheckCircle}
            label="Completed"
            value={dashboardData.orderMetrics.completed}
            color="green"
          />
        </View>

        {/* Revenue Metrics */}
        <View className="flex-row flex-wrap gap-3 mt-4">
          <StatCard
            icon={Wallet}
            label="Total Revenue"
            value={`₹${(dashboardData.revenue.total / 1000).toFixed(1)}k`}
            color="green"
          />
          <StatCard
            icon={IndianRupee}
            label="Avg Order Value"
            value={`₹${dashboardData.revenue.avgOrderValue}`}
            color="blue"
          />
        </View>

        {/* Today's Stats */}
        {dashboardData.today && (
          <>
            <Text className="text-lg font-bold text-gray-800 mt-6 mb-2">Today's Stats</Text>
            <View className="flex-row flex-wrap gap-3">
              <StatCard
                icon={ShoppingBag}
                label="Today's Orders"
                value={dashboardData.today.orders}
                color="blue"
              />
              <StatCard
                icon={Wallet}
                label="Today's Revenue"
                value={`₹${(dashboardData.today.revenue / 1000).toFixed(1)}k`}
                color="green"
              />
            </View>
          </>
        )}

        {/* Tables Info */}
        <View className="bg-white rounded-lg p-4 shadow-sm mt-4">
          <View className="flex-row items-center gap-2 mb-3">
            <Package color="#3b82f6" size={20} />
            <Text className="text-base font-semibold text-gray-800">Tables</Text>
          </View>
          <View className="space-y-2">
            <View className="flex-row justify-between items-center">
              <Text className="text-sm text-gray-600">Total</Text>
              <Text className="text-lg font-bold text-gray-800">
                {dashboardData.tables.total}
              </Text>
            </View>
            <View className="flex-row justify-between items-center">
              <Text className="text-sm text-gray-600">Occupied</Text>
              <Text className="text-lg font-bold text-red-600">
                {dashboardData.tables.occupied}
              </Text>
            </View>
            <View className="flex-row justify-between items-center">
              <Text className="text-sm text-gray-600">Available</Text>
              <Text className="text-lg font-bold text-green-600">
                {dashboardData.tables.available}
              </Text>
            </View>
          </View>
        </View>

        {/* Sessions Info */}
        <View className="bg-white rounded-lg p-4 shadow-sm">
          <View className="flex-row items-center gap-2 mb-3">
            <Users color="#10b981" size={20} />
            <Text className="text-base font-semibold text-gray-800">Sessions</Text>
          </View>
          <View className="flex-row justify-between items-center">
            <Text className="text-sm text-gray-600">Active Sessions</Text>
            <Text className="text-lg font-bold text-green-600">
              {dashboardData.sessions.active}
            </Text>
          </View>
        </View>

        {/* Popular Items */}
        <View className="bg-white rounded-lg p-4 shadow-sm mb-6">
          <Text className="text-base font-semibold text-gray-800 mb-3">Top Selling Items</Text>
          {dashboardData.popularItems.length > 0 ? (
            <View className="space-y-2">
              {dashboardData.popularItems.map((item, index) => (
                <View
                  key={index}
                  className="flex-row items-center justify-between p-2 bg-gray-50 rounded"
                >
                  <View className="flex-row items-center gap-2 flex-1">
                    <View className="w-6 h-6 bg-blue-100 rounded-full items-center justify-center">
                      <Text className="text-xs font-semibold text-blue-600">
                        {index + 1}
                      </Text>
                    </View>
                    <Text className="text-sm text-gray-700 flex-1" numberOfLines={1}>
                      {item.name}
                    </Text>
                  </View>
                  <View className="ml-2">
                    <Text className="text-sm font-semibold text-gray-800">
                      ₹{(item.revenue / 1000).toFixed(1)}k
                    </Text>
                    <Text className="text-xs text-gray-500">{item.quantity} qty</Text>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <Text className="text-sm text-gray-500 text-center py-4">
              No items ordered yet
            </Text>
          )}
        </View>
      </View>
    </ScrollView>
  );
}