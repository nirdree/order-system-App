// components/ViewControls.jsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import {
  LayoutGrid,
  List,
  Search,
  Filter,
  ChevronDown,
  RotateCcw,
} from 'lucide-react-native';

const ViewControls = ({
  // Title
  title,
  itemCount,

  // View mode
  viewMode = 'grid',
  onViewModeChange,
  showViewToggle = true,

  // Grid columns
  gridColumns = 3,
  onGridColumnsChange,
  availableColumns = [2, 3, 4, 5],

  // Search
  searchValue = '',
  onSearchChange,
  searchPlaceholder = 'Search...',
  showSearch = true,

  // Filters
  filters = [],

  // Reset
  onReset,
  showReset = true,

  // Custom content
  customFilters,
}) => {
  const [showFilterPanel, setShowFilterPanel] = useState(false);

  // Grid column icons - simplified for React Native
  const getColumnIcon = (cols) => {
    return (
      <View className="flex-row gap-0.5">
        {Array.from({ length: Math.min(cols, 4) }).map((_, i) => (
          <View key={i} className="w-1 h-3 bg-gray-700 rounded-sm" />
        ))}
      </View>
    );
  };

  return (
    <View className="mb-3">
      <View className="bg-white rounded-xl p-3 shadow-lg border border-amber-100">
        {/* Top Row: Title & View Controls */}
        <View className="flex-row justify-between items-center gap-2 mb-3">
          {/* Title - Left side */}
          <Text className="text-sm font-bold text-gray-900 flex-1">
            {title} {itemCount !== undefined && `(${itemCount})`}
          </Text>

          {/* Right side controls */}
          <View className="flex-row items-center gap-2">
            {/* View Controls */}
            {showViewToggle && (
              <View className="flex-row items-center gap-1 bg-gray-100 p-1 rounded-lg">
                <TouchableOpacity
                  onPress={() => onViewModeChange?.('grid')}
                  className={`p-2 rounded ${viewMode === 'grid' ? 'bg-white' : ''}`}
                >
                  <LayoutGrid size={16} color="#374151" />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => onViewModeChange?.('table')}
                  className={`p-2 rounded ${viewMode === 'table' ? 'bg-white' : ''}`}
                >
                  <List size={16} color="#374151" />
                </TouchableOpacity>
              </View>
            )}

            {/* Grid Column Selector */}
            {viewMode === 'grid' && availableColumns.length > 0 && (
              <View className="flex-row items-center gap-1 bg-gray-100 p-1 rounded-lg">
                {availableColumns.slice(0, 4).map((cols) => (
                  <TouchableOpacity
                    key={cols}
                    onPress={() => onGridColumnsChange?.(cols)}
                    className={`p-2 rounded ${gridColumns === cols ? 'bg-white' : ''}`}
                  >
                    {getColumnIcon(cols)}
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Filter Toggle Button */}
            {(showSearch || filters.length > 0 || customFilters) && (
              <TouchableOpacity
                onPress={() => setShowFilterPanel(!showFilterPanel)}
                className="p-2 bg-gray-100 rounded-lg"
              >
                <Filter size={16} color="#374151" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Bottom Row: Filters */}
        {(showSearch || filters.length > 0 || customFilters) && showFilterPanel && (
          <View className="gap-2">
            {/* Search Input */}
            {showSearch && (
              <View className="relative">
                <View className="absolute left-3 top-3 z-10">
                  <Search size={16} color="#9CA3AF" />
                </View>
                <TextInput
                  placeholder={searchPlaceholder}
                  value={searchValue ?? ''}
                  onChangeText={(text) => onSearchChange?.(text)}
                  className="w-full pl-9 pr-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg"
                  placeholderTextColor="#9CA3AF"
                />
              </View>
            )}

            {/* Dynamic Filters */}
            {filters.map((filter, index) => (
              <FilterInput key={`filter-${index}-${filter.value || ''}`} {...filter} />
            ))}

            {/* Custom Filters */}
            {customFilters}

            {/* Reset Button */}
            {showReset && onReset && (
              <TouchableOpacity
                onPress={onReset}
                className="px-3 py-2.5 bg-gray-100 rounded-lg flex-row items-center justify-center gap-1.5"
              >
                <RotateCcw size={16} color="#374151" />
                <Text className="text-sm text-gray-700 font-semibold">Reset</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    </View>
  );
};

// Filter Input Component
const FilterInput = ({
  type = 'select',
  icon: Icon = Filter,
  placeholder = 'Filter...',
  value,
  onChange,
  options = [],
}) => {
  const [showPicker, setShowPicker] = useState(false);

  if (type === 'text') {
    return (
      <View className="relative">
        <View className="absolute left-3 top-3 z-10">
          <Icon size={16} color="#9CA3AF" />
        </View>
        <TextInput
          placeholder={placeholder}
          value={value ?? ''}
          onChangeText={(text) => onChange?.(text)}
          className="w-full pl-9 pr-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg"
          placeholderTextColor="#9CA3AF"
        />
      </View>
    );
  }

  if (type === 'date') {
    return (
      <View className="relative">
        <View className="absolute left-3 top-3 z-10">
          <Icon size={16} color="#9CA3AF" />
        </View>
        <TextInput
          placeholder={placeholder}
          value={value ?? ''}
          onChangeText={(text) => onChange?.(text)}
          className="w-full pl-9 pr-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg"
          placeholderTextColor="#9CA3AF"
        />
      </View>
    );
  }

  // Select type
  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <View>
      <TouchableOpacity
        onPress={() => setShowPicker(!showPicker)}
        className="relative"
      >
        <View className="absolute left-3 top-3 z-10">
          <Icon size={16} color="#9CA3AF" />
        </View>
        <View className="w-full pl-9 pr-8 py-2.5 bg-gray-50 border border-gray-200 rounded-lg flex-row items-center justify-between">
          <Text className="text-sm text-gray-700">
            {selectedOption?.label || placeholder}
          </Text>
          <ChevronDown size={16} color="#9CA3AF" />
        </View>
      </TouchableOpacity>

      {showPicker && (
        <View className="mt-1 bg-white border border-gray-200 rounded-lg shadow-lg">
          <ScrollView className="max-h-48">
            {options.map((option, idx) => (
              <TouchableOpacity
                key={`${option.value}-${idx}`}
                onPress={() => {
                  onChange?.(option.value);
                  setShowPicker(false);
                }}
                className={`px-3 py-2.5 border-b border-gray-100 ${
                  value === option.value ? 'bg-amber-50' : ''
                }`}
              >
                <Text
                  className={`text-sm ${
                    value === option.value
                      ? 'text-amber-700 font-semibold'
                      : 'text-gray-700'
                  }`}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
};

export default ViewControls;