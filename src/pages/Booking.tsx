import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { Calendar, Users, CreditCard, CheckCircle } from 'lucide-react';

const Booking: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  
  const [formData, setFormData] = useState({
    roomId: searchParams.get('room') || '',
    checkIn: '',
    checkOut: '',
    guests: '1',
    customerName: user?.name || '',
    customerEmail: user?.email || '',
    customerPhone: '',
    specialRequests: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const rooms = [
    { id: '1', name: 'Phòng Standard', price: 1500000 },
    { id: '2', name: 'Phòng Deluxe', price: 2500000 },
    { id: '3', name: 'Suite VIP', price: 4000000 },
    { id: '4', name: 'Phòng Standard Plus', price: 1800000 },
    { id: '5', name: 'Phòng Deluxe Premium', price: 3200000 },
    { id: '6', name: 'Presidential Suite', price: 6000000 }
  ];

  const selectedRoom = rooms.find(room => room.id === formData.roomId);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price);
  };

  const calculateNights = () => {
    if (!formData.checkIn || !formData.checkOut) return 0;
    const checkIn = new Date(formData.checkIn);
    const checkOut = new Date(formData.checkOut);
    const diffTime = Math.abs(checkOut.getTime() - checkIn.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const calculateTotal = () => {
    if (!selectedRoom) return 0;
    return selectedRoom.price * calculateNights();
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!isAuthenticated) {
      setError('Vui lòng đăng nhập để đặt phòng');
      return;
    }

    if (!formData.roomId) {
      setError('Vui lòng chọn phòng');
      return;
    }

    if (!formData.checkIn || !formData.checkOut) {
      setError('Vui lòng chọn ngày check-in và check-out');
      return;
    }

    if (new Date(formData.checkIn) >= new Date(formData.checkOut)) {
      setError('Ngày check-out phải sau ngày check-in');
      return;
    }

    if (new Date(formData.checkIn) < new Date()) {
      setError('Ngày check-in không thể là quá khứ');
      return;
    }

    setLoading(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Store booking in localStorage (in real app, this would be API call)
      const booking = {
        id: Date.now().toString(),
        ...formData,
        roomName: selectedRoom?.name,
        totalPrice: calculateTotal(),
        status: 'confirmed',
        createdAt: new Date().toISOString()
      };
      
      const existingBookings = JSON.parse(localStorage.getItem('hotel_bookings') || '[]');
      existingBookings.push(booking);
      localStorage.setItem('hotel_bookings', JSON.stringify(existingBookings));
      
      setSuccess(true);
    } catch (err) {
      setError('Đã có lỗi xảy ra khi đặt phòng. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="text-center">
            <CardContent className="py-12">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Đặt phòng thành công!
              </h2>
              <p className="text-gray-600 mb-6">
                Cảm ơn bạn đã đặt phòng. Chúng tôi sẽ liên hệ với bạn trong thời gian sớm nhất để xác nhận.
              </p>
              <div className="space-y-2">
                <Button onClick={() => navigate('/management')}>
                  Xem đặt phòng của tôi
                </Button>
                <Button variant="outline" onClick={() => navigate('/rooms')}>
                  Đặt thêm phòng khác
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Đặt Phòng</h1>
          <p className="text-lg text-gray-600">Điền thông tin để hoàn tất việc đặt phòng</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Booking Form */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Calendar className="mr-2 h-5 w-5" />
                  Thông tin đặt phòng
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {error && (
                    <Alert variant="destructive">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  {!isAuthenticated && (
                    <Alert>
                      <AlertDescription>
                        Bạn cần đăng nhập để đặt phòng.{' '}
                        <Button variant="link" className="p-0 h-auto" onClick={() => navigate('/login')}>
                          Đăng nhập ngay
                        </Button>
                      </AlertDescription>
                    </Alert>
                  )}

                  {/* Room Selection */}
                  <div>
                    <Label htmlFor="room">Chọn phòng</Label>
                    <Select value={formData.roomId} onValueChange={(value) => handleInputChange('roomId', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Chọn loại phòng" />
                      </SelectTrigger>
                      <SelectContent>
                        {rooms.map((room) => (
                          <SelectItem key={room.id} value={room.id}>
                            {room.name} - {formatPrice(room.price)}/đêm
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Dates */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="checkIn">Ngày check-in</Label>
                      <Input
                        id="checkIn"
                        type="date"
                        value={formData.checkIn}
                        onChange={(e) => handleInputChange('checkIn', e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="checkOut">Ngày check-out</Label>
                      <Input
                        id="checkOut"
                        type="date"
                        value={formData.checkOut}
                        onChange={(e) => handleInputChange('checkOut', e.target.value)}
                        min={formData.checkIn || new Date().toISOString().split('T')[0]}
                        required
                      />
                    </div>
                  </div>

                  {/* Guests */}
                  <div>
                    <Label htmlFor="guests">Số khách</Label>
                    <Select value={formData.guests} onValueChange={(value) => handleInputChange('guests', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[1, 2, 3, 4, 5, 6].map((num) => (
                          <SelectItem key={num} value={num.toString()}>
                            {num} khách
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Customer Info */}
                  <div className="border-t pt-6">
                    <h3 className="text-lg font-semibold mb-4 flex items-center">
                      <Users className="mr-2 h-5 w-5" />
                      Thông tin khách hàng
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="customerName">Họ và tên</Label>
                        <Input
                          id="customerName"
                          value={formData.customerName}
                          onChange={(e) => handleInputChange('customerName', e.target.value)}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="customerEmail">Email</Label>
                        <Input
                          id="customerEmail"
                          type="email"
                          value={formData.customerEmail}
                          onChange={(e) => handleInputChange('customerEmail', e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    
                    <div className="mt-4">
                      <Label htmlFor="customerPhone">Số điện thoại</Label>
                      <Input
                        id="customerPhone"
                        type="tel"
                        placeholder="Nhập số điện thoại"
                        value={formData.customerPhone}
                        onChange={(e) => handleInputChange('customerPhone', e.target.value)}
                        required
                      />
                    </div>
                    
                    <div className="mt-4">
                      <Label htmlFor="specialRequests">Yêu cầu đặc biệt (tuỳ chọn)</Label>
                      <Textarea
                        id="specialRequests"
                        placeholder="Ví dụ: Giường thêm, view biển, tầng cao..."
                        value={formData.specialRequests}
                        onChange={(e) => handleInputChange('specialRequests', e.target.value)}
                        rows={3}
                      />
                    </div>
                  </div>

                  <Button type="submit" className="w-full" disabled={loading || !isAuthenticated}>
                    {loading ? 'Đang xử lý...' : 'Xác nhận đặt phòng'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Booking Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <CreditCard className="mr-2 h-5 w-5" />
                  Chi tiết đặt phòng
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {selectedRoom && (
                  <>
                    <div>
                      <h4 className="font-semibold">{selectedRoom.name}</h4>
                      <p className="text-sm text-gray-600">{formatPrice(selectedRoom.price)}/đêm</p>
                    </div>
                    
                    {formData.checkIn && formData.checkOut && (
                      <div className="border-t pt-4">
                        <div className="flex justify-between text-sm">
                          <span>Check-in:</span>
                          <span>{new Date(formData.checkIn).toLocaleDateString('vi-VN')}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Check-out:</span>
                          <span>{new Date(formData.checkOut).toLocaleDateString('vi-VN')}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Số đêm:</span>
                          <span>{calculateNights()} đêm</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Số khách:</span>
                          <span>{formData.guests} khách</span>
                        </div>
                      </div>
                    )}
                    
                    {calculateNights() > 0 && (
                      <div className="border-t pt-4">
                        <div className="flex justify-between text-sm">
                          <span>Phòng × {calculateNights()} đêm:</span>
                          <span>{formatPrice(calculateTotal())}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Thuế & phí:</span>
                          <span>Đã bao gồm</span>
                        </div>
                        <div className="flex justify-between font-bold text-lg border-t pt-2 mt-2">
                          <span>Tổng cộng:</span>
                          <span className="text-blue-600">{formatPrice(calculateTotal())}</span>
                        </div>
                      </div>
                    )}
                  </>
                )}
                
                {!selectedRoom && (
                  <p className="text-gray-500 text-center py-4">
                    Chọn phòng để xem chi tiết giá
                  </p>
                )}
                
                <div className="text-xs text-gray-500">
                  <p>✓ Miễn phí hủy trong vòng 24h</p>
                  <p>✓ Không phí thêm</p>
                  <p>✓ Xác nhận ngay lập tức</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Booking;