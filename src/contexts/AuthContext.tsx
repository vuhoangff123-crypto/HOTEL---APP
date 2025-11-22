import React, { createContext, useContext, useState, useEffect } from 'react';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'guest' | 'admin';
}

interface DemoUser extends User {
  password: string;
}

interface AuthContextType {
  user: User | null;                         // user hiện tại (null nếu chưa đăng nhập)
  login: (email: string, password: string) => Promise<boolean>;  // hàm đăng nhập
  register: (email: string, password: string, name: string) => Promise<boolean>; // đăng ký
  logout: () => void;                       // đăng xuất
  isAuthenticated: boolean;                 // đã đăng nhập hay chưa
}


const AuthContext = createContext<AuthContextType | null>(null);


export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // State lưu thông tin user
  const [user, setUser] = useState<User | null>(null);

  
  useEffect(() => {
    const storedUser = localStorage.getItem('hotel_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser)); 
    }
  }, []);

  // Hàm đăng nhập
  const login = async (email: string, password: string): Promise<boolean> => {
    await new Promise(resolve => setTimeout(resolve, 1000)); 

    // Danh sách user demo
    const demoUsers: DemoUser[] = [
      { id: '1', email: 'admin@hotel.com', password: 'admin123', name: 'Admin User', role: 'admin' },
    ];

    
    const foundUser = demoUsers.find(u => u.email === email && u.password === password);

    if (foundUser) {
      const { password: _pw, ...userWithoutPassword } = foundUser; 
      const safeUser: User = userWithoutPassword;

      setUser(safeUser); 
      localStorage.setItem('hotel_user', JSON.stringify(safeUser)); 

      return true;
    }

    return false; // sai tài khoản
  };

  
  const register = async (email: string, password: string, name: string): Promise<boolean> => {
    await new Promise(resolve => setTimeout(resolve, 1000));

    const newUser: User = {
      id: Date.now().toString(), 
      email,
      name,
      role: 'guest' 
    };

    setUser(newUser); 
    localStorage.setItem('hotel_user', JSON.stringify(newUser));

    return true;
  };

  // Đăng xuất
  const logout = () => {
    setUser(null); // xóa user khỏi state
    localStorage.removeItem('hotel_user'); // xóa khỏi localStorage
  };

  return (
    <AuthContext.Provider value={{
      user,
      login,
      register,
      logout,
      isAuthenticated: !!user // true nếu user != null
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
};