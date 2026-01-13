export interface User {
  id: string;
  email: string;
  password: string;
  name: string; // Полное имя для обратной совместимости
  first_name?: string;
  last_name?: string;
  middle_name?: string;
  phone: string;
  login?: string; // Логин для проверки прав доступа
  date_of_birth?: string; // Дата рождения
}

export interface Car {
  id: string;
  brand: string;
  model: string;
  year: number;
  price: number;
  mileage: number;
  fuelType: 'Бензин' | 'Дизель' | 'Электрический' | 'Гибрид';
  transmission: 'Автомат' | 'Механика';
  color: string;
  description: string;
  image: string;
  available: boolean;
}

export interface News {
  id: string;
  title: string;
  content: string;
  image: string;
  date: string;
  author: string;
}

export interface Booking {
  id: string;
  carId: string;
  userId: string;
  startDate: string;
  endDate: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  totalPrice: number;
  createdAt: string;
}




