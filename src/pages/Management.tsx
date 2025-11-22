import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import { Calendar, Users, Settings, BarChart3, Hotel, Clock, CheckCircle, XCircle } from 'lucide-react';

interface Booking {
  id: string;
  roomId: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  guests: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  totalPrice: number;
  status: 'confirmed' | 'cancelled' | 'completed';
  createdAt: string;
  specialRequests?: string;
}

const Management: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filteredBookings, setFilteredBookings] = useState<Booking[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    if (isAuthenticated) {
      const storedBookings = JSON.parse(localStorage.getItem('hotel_bookings') || '[]');
      if (user?.role === 'admin') {
        setBookings(storedBookings);
      } else {
        // Guest users only see their own bookings
        const userBookings = storedBookings.filter((booking: Booking) => 
          booking.customerEmail === user?.email
        );
        setBookings(userBookings);
      }
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    let filtered = bookings;
    
    if (searchTerm) {
      filtered = filtered.filter(booking => 
        booking.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        booking.customerEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
        booking.roomName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(booking => booking.status === statusFilter);
    }
    
    setFilteredBookings(filtered);
  }, [bookings, searchTerm, statusFilter]);

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <Badge className="bg-green-100 text-green-800">Đã xác nhận</Badge>;
      case 'cancelled':
        return <Badge variant="destructive">Đã hủy</Badge>;
      case 'completed':
        return <Badge className="bg-blue-100 text-blue-800">Hoàn thành</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const updateBookingStatus = (bookingId: string, newStatus: 'confirmed' | 'cancelled' | 'completed') => {
    const updatedBookings = bookings.map(booking => 
      booking.id === bookingId ? { ...booking, status: newStatus } : booking
    );
    setBookings(updatedBookings);
    localStorage.setItem('hotel_bookings', JSON.stringify(updatedBookings));
  };

  const stats = {
    total: bookings.length,
    confirmed: bookings.filter(b => b.status === 'confirmed').length,
    cancelled: bookings.filter(b => b.status === 'cancelled').length,
    completed: bookings.filter(b => b.status === 'completed').length,
    revenue: bookings
      .filter(b => b.status === 'completed')
      .reduce((sum, b) => sum + b.totalPrice, 0)
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            {user?.role === 'admin' ? 'Quản Lý Khách Sạn' : 'Đặt Phòng Của Tôi'}
          </h1>
          <p className="text-lg text-gray-600">
            {user?.role === 'admin' 
              ? 'Quản lý đặt phòng và theo dõi hoạt động khách sạn'
              : 'Xem và quản lý các đặt phòng của bạn'
            }
          </p>
        </div>

        <Tabs defaultValue="bookings" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4">
            <TabsTrigger value="bookings" className="flex items-center">
              <Calendar className="mr-2 h-4 w-4" />
              Đặt phòng
            </TabsTrigger>
            {user?.role === 'admin' && (
              <>
                <TabsTrigger value="statistics" className="flex items-center">
                  <BarChart3 className="mr-2 h-4 w-4" />
                  Thống kê
                </TabsTrigger>
                <TabsTrigger value="rooms" className="flex items-center">
                  <Hotel className="mr-2 h-4 w-4" />
                  Phòng
                </TabsTrigger>
              </>
            )}
            <TabsTrigger value="profile" className="flex items-center">
              <Settings className="mr-2 h-4 w-4" />
              Tài khoản
            </TabsTrigger>
          </TabsList>

          {/* Bookings Tab */}
          <TabsContent value="bookings" className="space-y-6">
            {/* Filters */}
            <Card>
              <CardContent className="p-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="search">Tìm kiếm</Label>
                    <Input
                      id="search"
                      placeholder="Tên khách, email, phòng..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="status">Trạng thái</Label>
                    <select
                      id="status"
                      className="w-full h-10 px-3 py-2 border border-gray-300 rounded-md"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                    >
                      <option value="all">Tất cả</option>
                      <option value="confirmed">Đã xác nhận</option>
                      <option value="cancelled">Đã hủy</option>
                      <option value="completed">Hoàn thành</option>
                    </select>
                  </div>
                  <div className="flex items-end">
                    <Button variant="outline" onClick={() => {
                      setSearchTerm('');
                      setStatusFilter('all');
                    }}>
                      Xóa bộ lọc
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Bookings List */}
            <div className="grid gap-4">
              {filteredBookings.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-lg text-gray-500">
                      {bookings.length === 0 ? 'Chưa có đặt phòng nào' : 'Không tìm thấy đặt phòng phù hợp'}
                    </p>
                  </CardContent>
                </Card>
              ) : (
                filteredBookings.map((booking) => (
                  <Card key={booking.id}>
                    <CardContent className="p-6">
                      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-4 mb-2">
                            <h3 className="text-lg font-semibold">{booking.roomName}</h3>
                            {getStatusBadge(booking.status)}
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                            <div>
                              <p><strong>Khách hàng:</strong> {booking.customerName}</p>
                              <p><strong>Email:</strong> {booking.customerEmail}</p>
                              <p><strong>Điện thoại:</strong> {booking.customerPhone}</p>
                            </div>
                            <div>
                              <p><strong>Check-in:</strong> {formatDate(booking.checkIn)}</p>
                              <p><strong>Check-out:</strong> {formatDate(booking.checkOut)}</p>
                              <p><strong>Số khách:</strong> {booking.guests}</p>
                            </div>
                          </div>
                          
                          {booking.specialRequests && (
                            <div className="mt-2">
                              <p className="text-sm"><strong>Yêu cầu đặc biệt:</strong> {booking.specialRequests}</p>
                            </div>
                          )}
                        </div>
                        
                        <div className="mt-4 lg:mt-0 lg:ml-6 text-right">
                          <div className="text-2xl font-bold text-blue-600 mb-2">
                            {formatPrice(booking.totalPrice)}
                          </div>
                          
                          {user?.role === 'admin' && booking.status === 'confirmed' && (
                            <div className="space-x-2">
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => updateBookingStatus(booking.id, 'completed')}
                              >
                                <CheckCircle className="h-4 w-4 mr-1" />
                                Hoàn thành
                              </Button>
                              <Button 
                                size="sm" 
                                variant="destructive"
                                onClick={() => updateBookingStatus(booking.id, 'cancelled')}
                              >
                                <XCircle className="h-4 w-4 mr-1" />
                                Hủy
                              </Button>
                            </div>
                          )}
                          
                          <div className="text-xs text-gray-500 mt-2">
                            Đặt lúc: {formatDate(booking.createdAt)}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          {/* Statistics Tab - Admin Only */}
          {user?.role === 'admin' && (
            <TabsContent value="statistics" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center">
                      <Calendar className="h-8 w-8 text-blue-500" />
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-600">Tổng đặt phòng</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center">
                      <CheckCircle className="h-8 w-8 text-green-500" />
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-600">Đã xác nhận</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.confirmed}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center">
                      <Clock className="h-8 w-8 text-blue-500" />
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-600">Hoàn thành</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.completed}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center">
                      <BarChart3 className="h-8 w-8 text-green-500" />
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-600">Doanh thu</p>
                        <p className="text-lg font-bold text-gray-900">
                          {formatPrice(stats.revenue)}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          )}

          {/* Rooms Tab - Admin Only */}
          {user?.role === 'admin' && (
            <TabsContent value="rooms" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Quản Lý Phòng</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">Tính năng quản lý phòng sẽ được phát triển trong phiên bản tiếp theo.</p>
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Thông Tin Tài Khoản</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Họ và tên</Label>
                  <Input value={user?.name || ''} disabled />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input value={user?.email || ''} disabled />
                </div>
                <div>
                  <Label>Vai trò</Label>
                  <Input value={user?.role === 'admin' ? 'Quản trị viên' : 'Khách hàng'} disabled />
                </div>
                <p className="text-sm text-gray-500">
                  Để thay đổi thông tin tài khoản, vui lòng liên hệ bộ phận hỗ trợ.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Management;