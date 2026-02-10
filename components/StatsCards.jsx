// components/StatsCards.jsx
import React from 'react';
import { View, Text, ScrollView } from 'react-native';

const StatsCards = ({ stats, columns = 4 }) => {
  // Determine grid layout based on columns
  const getFlexBasis = () => {
    switch (columns) {
      case 1:
        return '100%';
      case 2:
        return '48%';
      case 3:
        return '31%';
      case 4:
        return '23%';
      case 5:
        return '18%';
      case 6:
        return '15%';
      default:
        return '23%';
    }
  };

  return (
    <View className="max-w-7xl mx-auto mb-3">
      <View className="flex-row flex-wrap gap-2">
        {stats.map((stat, index) => (
          <View
            key={index}
            style={{ flexBasis: getFlexBasis() }}
            className="min-w-[100px]"
          >
            <StatCard {...stat} columns={columns} />
          </View>
        ))}
      </View>
    </View>
  );
};

const StatCard = ({
  icon: Icon,
  label,
  value,
  color = 'blue',
  columns,
}) => {
  // Color variants for different stat types
  const colorClasses = {
    blue: {
      border: 'border-blue-200',
      iconBg: 'bg-blue-100',
      iconColor: '#3b82f6',
      textColor: 'text-blue-700',
    },
    red: {
      border: 'border-red-200',
      iconBg: 'bg-red-100',
      iconColor: '#ef4444',
      textColor: 'text-red-700',
    },
    green: {
      border: 'border-green-200',
      iconBg: 'bg-green-100',
      iconColor: '#10b981',
      textColor: 'text-green-700',
    },
    orange: {
      border: 'border-orange-200',
      iconBg: 'bg-orange-100',
      iconColor: '#f97316',
      textColor: 'text-orange-700',
    },
    yellow: {
      border: 'border-yellow-200',
      iconBg: 'bg-yellow-100',
      iconColor: '#eab308',
      textColor: 'text-yellow-700',
    },
    purple: {
      border: 'border-purple-200',
      iconBg: 'bg-purple-100',
      iconColor: '#a855f7',
      textColor: 'text-purple-700',
    },
    gray: {
      border: 'border-gray-200',
      iconBg: 'bg-gray-100',
      iconColor: '#6b7280',
      textColor: 'text-gray-700',
    },
  };

  const colors = colorClasses[color] || colorClasses.blue;

  return (
    <View
      className={`bg-white border-2 ${colors.border} rounded-xl p-3 shadow`}
    >
      <View className="flex-row items-center gap-2 mb-1.5">
        <View className={`${colors.iconBg} p-1.5 rounded-lg`}>
          <Icon size={16} color={colors.iconColor} />
        </View>
        <Text className="text-xs font-semibold text-gray-600 flex-1" numberOfLines={1}>
          {label}
        </Text>
      </View>
      <Text className={`text-xl font-bold ${colors.textColor}`}>
        {value}
      </Text>
    </View>
  );
};

export default StatsCards;