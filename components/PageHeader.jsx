// components/PageHeader.jsx
import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Plus, RefreshCw } from 'lucide-react-native';

const PageHeader = ({
  icon: Icon,
  title,
  subtitle,
  showAddButton = false,
  addButtonText = 'Add',
  onAddClick,
  showRefreshButton = false,
  onRefreshClick,
  isRefreshing = false,
  customActions,
  showAddButtonCondition = true,
}) => {
  return (
    <View className="max-w-7xl mx-auto mb-3">
      <View className="bg-white rounded-xl p-3 shadow-md border border-amber-100">
        <View className="flex-row items-center justify-between gap-3">
          {/* Left side - Icon, Title, Subtitle */}
          <View className="flex-row items-center gap-2 flex-1">
            <View className="bg-gradient-to-br from-amber-500 to-orange-600 p-2.5 rounded-lg">
              <Icon size={20} color="#ffffff" />
            </View>
            <View className="flex-1">
              <Text className="text-lg font-bold text-gray-900" numberOfLines={1}>
                {title}
              </Text>
              {subtitle && (
                <Text className="text-xs text-gray-600" numberOfLines={1}>
                  {subtitle}
                </Text>
              )}
            </View>
          </View>

          {/* Right side - Actions */}
          <View className="flex-row items-center gap-2">
            {/* Refresh Button */}
            {showRefreshButton && (
              <TouchableOpacity
                onPress={onRefreshClick}
                disabled={isRefreshing}
                className="p-2.5 rounded-lg bg-gray-100"
              >
                <RefreshCw
                  size={20}
                  color="#4b5563"
                  className={isRefreshing ? 'animate-spin' : ''}
                />
              </TouchableOpacity>
            )}

            {/* Add Button */}
            {showAddButton && showAddButtonCondition && (
              <TouchableOpacity
                onPress={onAddClick}
                className="flex-row items-center gap-1.5 bg-gradient-to-r from-amber-500 to-orange-600 px-3 py-2 rounded-lg"
              >
                <Plus size={16} color="#ffffff" />
                <Text className="text-white font-semibold text-sm">
                  {addButtonText}
                </Text>
              </TouchableOpacity>
            )}

            {/* Custom Actions */}
            {customActions}
          </View>
        </View>
      </View>
    </View>
  );
};

export default PageHeader;