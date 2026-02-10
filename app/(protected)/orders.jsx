// app/(protected)/orders.jsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {
  Search,
  Filter,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  Loader,
  X,
  Users,
  UtensilsCrossed,
  Package,
  Utensils,
  IndianRupee,
  ShoppingBag,
  Trash2,
} from 'lucide-react-native';
import { useUser } from '../../context/UserContext';
import { useRouter } from 'expo-router';
import PageHeader from '../../components/PageHeader';
import StatsCards from '../../components/StatsCards';
import ViewControls from '../../components/ViewControls';
import { ordersAPI } from '../../lib/api-client';

// ============= ORDER DETAIL MODAL COMPONENT =============
const OrderDetailModal = ({ order, isOpen, onClose, onStatusChange, onCancel }) => {
  const [isUpdating, setIsUpdating] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('');

  useEffect(() => {
    if (order) {
      setSelectedStatus(order.orderStatus);
    }
  }, [order]);

  if (!isOpen || !order) return null;

  const statusColors = {
    pending: { bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200' },
    preparing: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
    ready: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
    served: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
    completed: { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200' },
    cancelled: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
  };

  const handleStatusUpdate = async (newStatus) => {
    if (newStatus === order.orderStatus) return;
    setIsUpdating(true);
    await onStatusChange(order._id, newStatus);
    setIsUpdating(false);
  };

  const handleCancel = () => {
    Alert.alert('Cancel Order?', 'Are you sure you want to cancel this order?', [
      { text: 'No', style: 'cancel' },
      {
        text: 'Yes',
        style: 'destructive',
        onPress: async () => {
          setIsUpdating(true);
          await onCancel(order._id);
          setIsUpdating(false);
          onClose();
        },
      },
    ]);
  };

  const statusColor = statusColors[order.orderStatus];

  return (
    <Modal visible={isOpen} animationType="slide" transparent={true} onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <View className="flex-1 bg-black/60">
          <View className="flex-1 justify-end">
            <View className="bg-white rounded-t-xl max-h-[95vh]">
              {/* Header */}
              <View className="bg-amber-500 px-4 py-3 flex-row items-center justify-between rounded-t-xl">
                <View>
                  <Text className="text-lg font-bold text-white">{order.orderId}</Text>
                  <Text className="text-white text-xs">
                    {new Date(order.orderedAt).toLocaleString()}
                  </Text>
                </View>
                <TouchableOpacity onPress={onClose} className="p-2">
                  <X size={20} color="#ffffff" />
                </TouchableOpacity>
              </View>

              {/* Content */}
              <ScrollView className="flex-1 p-4">
                {/* Order Info */}
                <View className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-3">
                  <View className="flex-row flex-wrap gap-3">
                    <View className="flex-1 min-w-[120px]">
                      <Text className="text-gray-600 text-xs mb-1">Status</Text>
                      <View
                        className={`${statusColor.bg} ${statusColor.border} border px-2 py-1 rounded-lg self-start`}
                      >
                        <Text className={`${statusColor.text} text-xs font-bold`}>
                          {order.orderStatus}
                        </Text>
                      </View>
                    </View>
                    <View className="flex-1 min-w-[120px]">
                      <Text className="text-gray-600 text-xs mb-1">Type</Text>
                      <Text className="font-bold text-gray-900 text-sm">
                        {order.orderType === 'dine-in' ? 'Dine-In' : 'Counter'}
                      </Text>
                    </View>
                    <View className="flex-1 min-w-[120px]">
                      <Text className="text-gray-600 text-xs mb-1">Placed By</Text>
                      <Text className="font-bold text-gray-900 text-sm">
                        {order.placedBy}
                      </Text>
                    </View>
                    <View className="flex-1 min-w-[120px]">
                      <Text className="text-gray-600 text-xs mb-1">Est. Time</Text>
                      <Text className="font-bold text-gray-900 text-sm">
                        {order.estimatedTime || 0} min
                      </Text>
                    </View>
                    {order.table?.tableNumber && (
                      <View className="flex-1 min-w-[120px]">
                        <Text className="text-gray-600 text-xs mb-1">Table</Text>
                        <Text className="font-bold text-amber-600 text-sm">
                          Table {order.table.tableNumber}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>

                {/* Items */}
                <View className="mb-3">
                  <View className="flex-row items-center gap-2 mb-2">
                    <ShoppingBag size={20} color="#d97706" />
                    <Text className="text-base font-bold text-gray-900">
                      Order Items ({order.items?.length || 0})
                    </Text>
                  </View>
                  <View className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                    {/* Header */}
                    <View className="bg-gray-50 flex-row px-3 py-2 border-b border-gray-200">
                      <Text className="flex-1 text-xs font-semibold text-gray-700">Item</Text>
                      <Text className="w-12 text-center text-xs font-semibold text-gray-700">
                        Qty
                      </Text>
                      <Text className="w-16 text-right text-xs font-semibold text-gray-700">
                        Price
                      </Text>
                      <Text className="w-20 text-right text-xs font-semibold text-gray-700">
                        Total
                      </Text>
                    </View>

                    {/* Items */}
                    {order.items?.map((item, idx) => (
                      <View
                        key={idx}
                        className="flex-row items-center px-3 py-2 border-b border-gray-100"
                      >
                        <View className="flex-1 flex-row items-center gap-2">
                          {item.menuItem?.imgURL &&
                          item.menuItem.imgURL !== '/images/default-item.jpg' ? (
                            <Image
                              source={{ uri: item.menuItem.imgURL }}
                              className="w-8 h-8 rounded"
                            />
                          ) : (
                            <View className="w-8 h-8 rounded bg-amber-100 items-center justify-center">
                              <Utensils size={16} color="#d97706" />
                            </View>
                          )}
                          <Text className="font-medium text-gray-900 text-xs flex-1">
                            {item.name}
                          </Text>
                        </View>
                        <Text className="w-12 text-center font-semibold text-gray-700 text-xs">
                          {item.quantity}
                        </Text>
                        <Text className="w-16 text-right text-gray-600 text-xs">
                          ₹{item.price}
                        </Text>
                        <Text className="w-20 text-right font-bold text-amber-600 text-xs">
                          ₹{item.subtotal?.toFixed(2)}
                        </Text>
                      </View>
                    ))}

                    {/* Total */}
                    <View className="bg-amber-50 border-t-2 border-amber-200 flex-row items-center px-3 py-3">
                      <Text className="flex-1 text-right font-semibold text-gray-700 text-sm">
                        Total Amount:
                      </Text>
                      <Text className="w-20 text-right font-bold text-amber-600 text-lg">
                        ₹{order.orderAmount?.toFixed(2)}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Status Update */}
                <View className="mb-3">
                  <Text className="text-sm font-semibold text-gray-700 mb-2">
                    Update Status
                  </Text>
                  <View className="flex-row flex-wrap gap-2">
                    {['pending', 'preparing', 'served', 'cancelled'].map((status) => (
                      <TouchableOpacity
                        key={status}
                        onPress={() => handleStatusUpdate(status)}
                        disabled={
                          isUpdating ||
                          order.orderStatus === 'cancelled' ||
                          order.orderStatus === 'completed' ||
                          status === order.orderStatus
                        }
                        className={`px-4 py-2 rounded-lg border-2 ${
                          status === order.orderStatus
                            ? 'bg-amber-500 border-amber-500'
                            : 'bg-white border-gray-300'
                        } ${
                          isUpdating ||
                          order.orderStatus === 'cancelled' ||
                          order.orderStatus === 'completed'
                            ? 'opacity-50'
                            : ''
                        }`}
                      >
                        <Text
                          className={`text-sm font-bold capitalize ${
                            status === order.orderStatus ? 'text-white' : 'text-gray-700'
                          }`}
                        >
                          {status}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Cancel Button */}
                {order.orderStatus !== 'cancelled' && order.orderStatus !== 'completed' && (
                  <TouchableOpacity
                    onPress={handleCancel}
                    disabled={isUpdating}
                    className="bg-red-500 px-4 py-3 rounded-xl flex-row items-center justify-center gap-2"
                  >
                    {isUpdating ? (
                      <ActivityIndicator size="small" color="#ffffff" />
                    ) : (
                      <>
                        <Trash2 size={20} color="#ffffff" />
                        <Text className="text-white font-bold text-sm">Cancel Order</Text>
                      </>
                    )}
                  </TouchableOpacity>
                )}
              </ScrollView>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

// ============= MAIN ORDERS PAGE COMPONENT =============
export default function OrdersPage() {
  const { user, loading } = useUser();
  const router = useRouter();

  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [notification, setNotification] = useState({ show: false, type: '', message: '' });

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [filterTable, setFilterTable] = useState('');

  // View Mode
  const [viewMode, setViewMode] = useState('grid');
  const [gridColumns, setGridColumns] = useState(2);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(20);

  // Modal
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Stats
  const [metrics, setMetrics] = useState({
    total: 0,
    pending: 0,
    preparing: 0,
    ready: 0,
    served: 0,
    completed: 0,
    cancelled: 0,
  });

  const showNotification = (type, message) => {
    setNotification({ show: true, type, message });
    setTimeout(() => setNotification({ show: false, type: '', message: '' }), 3000);
  };

  const loadOrders = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const data = await ordersAPI.getAllOrders();

      if (data.success) {
        const ordersList = data.data.orders || [];
        setOrders(ordersList);

        const stats = {
          total: ordersList.length,
          pending: ordersList.filter((o) => o.orderStatus === 'pending').length,
          preparing: ordersList.filter((o) => o.orderStatus === 'preparing').length,
          ready: ordersList.filter((o) => o.orderStatus === 'ready').length,
          served: ordersList.filter((o) => o.orderStatus === 'served').length,
          completed: ordersList.filter((o) => o.orderStatus === 'completed').length,
          cancelled: ordersList.filter((o) => o.orderStatus === 'cancelled').length,
        };
        setMetrics(stats);
      }
    } catch (err) {
      console.error('Error loading orders:', err);
      setError(err.message);
      showNotification('error', 'Failed to load orders');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadOrders();
  };

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [loading, user]);

  useEffect(() => {
    let filtered = [...orders];

    if (searchTerm) {
      filtered = filtered.filter((order) =>
        order.orderId?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter((order) => order.orderStatus === filterStatus);
    }

    if (filterType !== 'all') {
      filtered = filtered.filter((order) => order.orderType === filterType);
    }

    if (filterTable) {
      filtered = filtered.filter((order) =>
        order.table?.tableNumber?.toString().includes(filterTable)
      );
    }

    setFilteredOrders(filtered);
    setCurrentPage(1);
  }, [searchTerm, filterStatus, filterType, filterTable, orders]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setFilterStatus('all');
    setFilterType('all');
    setFilterTable('');
  };

  const handleOrderClick = (order) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  const handleStatusChange = async (orderId, newStatus) => {
    const orderToUpdate = orders.find((o) => o._id === orderId);
    if (!orderToUpdate) return;

    const oldStatus = orderToUpdate.orderStatus;

    setOrders((prev) =>
      prev.map((o) => (o._id === orderId ? { ...o, orderStatus: newStatus } : o))
    );

    if (selectedOrder?._id === orderId) {
      setSelectedOrder((prev) => (prev ? { ...prev, orderStatus: newStatus } : null));
    }

    try {
      const data = await ordersAPI.updateOrderStatus(orderId, newStatus);

      if (data.success) {
        const updatedOrders = orders.map((o) =>
          o._id === orderId ? { ...o, orderStatus: newStatus } : o
        );
        const stats = {
          total: updatedOrders.length,
          pending: updatedOrders.filter((o) => o.orderStatus === 'pending').length,
          preparing: updatedOrders.filter((o) => o.orderStatus === 'preparing').length,
          ready: updatedOrders.filter((o) => o.orderStatus === 'ready').length,
          served: updatedOrders.filter((o) => o.orderStatus === 'served').length,
          completed: updatedOrders.filter((o) => o.orderStatus === 'completed').length,
          cancelled: updatedOrders.filter((o) => o.orderStatus === 'cancelled').length,
        };
        setMetrics(stats);
        showNotification('success', 'Order status updated');
      } else {
        setOrders((prev) =>
          prev.map((o) => (o._id === orderId ? { ...o, orderStatus: oldStatus } : o))
        );
        if (selectedOrder?._id === orderId) {
          setSelectedOrder((prev) => (prev ? { ...prev, orderStatus: oldStatus } : null));
        }
        showNotification('error', 'Failed to update status');
      }
    } catch (err) {
      console.error('Error updating order:', err);
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, orderStatus: oldStatus } : o))
      );
      if (selectedOrder?._id === orderId) {
        setSelectedOrder((prev) => (prev ? { ...prev, orderStatus: oldStatus } : null));
      }
      showNotification('error', 'Failed to update status');
    }
  };

  const handleCancelOrder = async (orderId) => {
    const orderToCancel = orders.find((o) => o._id === orderId);
    if (!orderToCancel) return;

    const oldStatus = orderToCancel.orderStatus;

    setOrders((prev) =>
      prev.map((o) => (o._id === orderId ? { ...o, orderStatus: 'cancelled' } : o))
    );

    if (selectedOrder?._id === orderId) {
      setSelectedOrder(null);
      setIsModalOpen(false);
    }

    try {
      const data = await ordersAPI.updateOrderStatus(orderId, 'cancelled');

      if (data.success) {
        const updatedOrders = orders.map((o) =>
          o._id === orderId ? { ...o, orderStatus: 'cancelled' } : o
        );
        const stats = {
          total: updatedOrders.length,
          pending: updatedOrders.filter((o) => o.orderStatus === 'pending').length,
          preparing: updatedOrders.filter((o) => o.orderStatus === 'preparing').length,
          ready: updatedOrders.filter((o) => o.orderStatus === 'ready').length,
          served: updatedOrders.filter((o) => o.orderStatus === 'served').length,
          completed: updatedOrders.filter((o) => o.orderStatus === 'completed').length,
          cancelled: updatedOrders.filter((o) => o.orderStatus === 'cancelled').length,
        };
        setMetrics(stats);
        showNotification('success', 'Order cancelled');
      } else {
        setOrders((prev) =>
          prev.map((o) => (o._id === orderId ? { ...o, orderStatus: oldStatus } : o))
        );
        showNotification('error', 'Failed to cancel order');
      }
    } catch (err) {
      console.error('Error cancelling order:', err);
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, orderStatus: oldStatus } : o))
      );
      showNotification('error', 'Failed to cancel order');
    }
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentOrders = filteredOrders.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);

  const statusColors = {
    pending: { bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200' },
    preparing: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
    ready: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
    served: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
    completed: { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200' },
    cancelled: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
  };

  const orderStats = [
    { icon: TrendingUp, label: 'Total', value: metrics.total, color: 'blue' },
    { icon: Clock, label: 'Pending', value: metrics.pending, color: 'yellow' },
    { icon: Loader, label: 'Preparing', value: metrics.preparing, color: 'blue' },
    { icon: CheckCircle, label: 'Ready', value: metrics.ready, color: 'green' },
    { icon: UtensilsCrossed, label: 'Served', value: metrics.served, color: 'purple' },
    { icon: CheckCircle, label: 'Completed', value: metrics.completed, color: 'gray' },
    { icon: XCircle, label: 'Cancelled', value: metrics.cancelled, color: 'red' },
  ];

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
            icon={ShoppingBag}
            title="Orders Management"
            subtitle="Track and manage all orders"
            showRefreshButton={true}
            onRefreshClick={loadOrders}
            isRefreshing={isLoading}
          />

          {/* Stats Cards */}
          <StatsCards stats={orderStats} columns={7} />

          {/* Filters & View Controls */}
          <ViewControls
            title="Orders"
            itemCount={filteredOrders.length}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            gridColumns={gridColumns}
            onGridColumnsChange={setGridColumns}
            availableColumns={[1, 2, 3]}
            searchValue={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder="Search Order ID..."
            filters={[
              {
                type: 'text',
                icon: Filter,
                placeholder: 'Table #...',
                value: filterTable,
                onChange: setFilterTable,
              },
              {
                type: 'select',
                icon: Filter,
                value: filterStatus,
                onChange: setFilterStatus,
                options: [
                  { value: 'all', label: 'All Status' },
                  { value: 'pending', label: 'Pending' },
                  { value: 'preparing', label: 'Preparing' },
                  { value: 'served', label: 'Served' },
                  { value: 'cancelled', label: 'Cancelled' },
                ],
              },
              {
                type: 'select',
                icon: Filter,
                value: filterType,
                onChange: setFilterType,
                options: [
                  { value: 'all', label: 'All Types' },
                  { value: 'dine-in', label: 'Dine-In' },
                  { value: 'counter', label: 'Counter' },
                ],
              },
            ]}
            onReset={handleResetFilters}
          />

          {/* Orders Display */}
          {isLoading ? (
            <View className="items-center justify-center h-48">
              <ActivityIndicator size="large" color="#f59e0b" />
            </View>
          ) : error ? (
            <View className="items-center py-12 bg-white rounded-xl shadow-md border border-red-200">
              <AlertCircle size={48} color="#ef4444" />
              <Text className="text-base text-gray-600 font-medium mt-3">{error}</Text>
            </View>
          ) : currentOrders.length === 0 ? (
            <View className="items-center py-12 bg-white rounded-xl shadow-md border border-amber-100">
              <Package size={48} color="#9ca3af" />
              <Text className="text-base text-gray-600 font-medium mt-3">
                No orders found
              </Text>
              <Text className="text-sm text-gray-500 mt-1">Try adjusting your filters</Text>
            </View>
          ) : (
            <View className="flex-row flex-wrap gap-2">
              {currentOrders.map((order) => {
                const statusColor = statusColors[order.orderStatus];
                return (
                  <TouchableOpacity
                    key={order._id}
                    onPress={() => handleOrderClick(order)}
                    style={{ flexBasis: getFlexBasis() }}
                    className="bg-white rounded-xl border-2 border-gray-200 p-3 shadow-md min-w-[150px]"
                  >
                    {/* Header */}
                    <View className="flex-row items-start justify-between mb-2">
                      <View>
                        <Text className="text-sm font-bold text-gray-900 mb-0.5">
                          {order.orderId}
                        </Text>
                        <View className="flex-row items-center gap-1">
                          <Clock size={12} color="#6b7280" />
                          <Text className="text-xs text-gray-500">
                            {new Date(order.orderedAt).toLocaleTimeString('en-US', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </Text>
                        </View>
                      </View>
                      <View
                        className={`${statusColor.bg} ${statusColor.border} border px-2 py-1 rounded-lg`}
                      >
                        <Text className={`${statusColor.text} text-xs font-bold`}>
                          {order.orderStatus}
                        </Text>
                      </View>
                    </View>

                    {/* Details */}
                    <View className="gap-2 mb-2">
                      {order.table?.tableNumber && (
                        <View className="flex-row items-center gap-1.5 bg-amber-50 px-2 py-1 rounded border border-amber-200">
                          <UtensilsCrossed size={14} color="#d97706" />
                          <Text className="text-xs font-semibold text-amber-700">
                            Table {order.table.tableNumber}
                          </Text>
                        </View>
                      )}
                      <View className="flex-row items-center justify-between">
                        <View className="flex-row items-center gap-1">
                          <Package size={14} color="#6b7280" />
                          <Text className="text-xs text-gray-600">
                            {order.items?.length || 0} items
                          </Text>
                        </View>
                        <View className="flex-row items-center gap-1">
                          <Clock size={14} color="#6b7280" />
                          <Text className="text-xs text-gray-600">
                            {order.estimatedTime || 0}m
                          </Text>
                        </View>
                      </View>
                    </View>

                    {/* Amount */}
                    <View className="pt-2 border-t border-gray-200">
                      <View className="flex-row items-center justify-between">
                        <Text className="text-xs text-gray-500">Total Amount</Text>
                        <View className="flex-row items-center gap-0.5">
                          <IndianRupee size={16} color="#d97706" />
                          <Text className="text-lg font-bold text-amber-600">
                            {order.orderAmount?.toFixed(2)}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <View className="mt-3 bg-white rounded-lg shadow-sm p-3 flex-row items-center justify-between border border-gray-200">
              <Text className="text-xs text-gray-600">
                Page <Text className="font-semibold">{currentPage}</Text> of{' '}
                <Text className="font-semibold">{totalPages}</Text>
                {'\n'}
                {filteredOrders.length} orders
              </Text>
              <View className="flex-row gap-2">
                <TouchableOpacity
                  onPress={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className={`px-3 py-1.5 rounded-lg flex-row items-center gap-1 ${
                    currentPage === 1 ? 'bg-gray-300' : 'bg-amber-500'
                  }`}
                >
                  <ChevronLeft size={14} color="#ffffff" />
                  <Text className="text-white text-sm font-semibold">Prev</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className={`px-3 py-1.5 rounded-lg flex-row items-center gap-1 ${
                    currentPage === totalPages ? 'bg-gray-300' : 'bg-amber-500'
                  }`}
                >
                  <Text className="text-white text-sm font-semibold">Next</Text>
                  <ChevronRight size={14} color="#ffffff" />
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Order Detail Modal */}
      <OrderDetailModal
        order={selectedOrder}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedOrder(null);
        }}
        onStatusChange={handleStatusChange}
        onCancel={handleCancelOrder}
      />
    </View>
  );
}