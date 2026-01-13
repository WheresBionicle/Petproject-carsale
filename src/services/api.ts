const API_BASE_URL = 'http://localhost:8000/api';

class ApiService {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      let errorMessage = `HTTP error! status: ${response.status}`;
      try {
        const error = await response.json();
        errorMessage = error.detail || error.error || error.message || errorMessage;
        if (Array.isArray(error.detail)) {
          errorMessage = error.detail.map((e: any) => e.msg || e.message).join(', ');
        }
      } catch {
        errorMessage = response.statusText || errorMessage;
      }
      throw new Error(errorMessage);
    }

    return response.json();
  }

  // Brands
  async getBrands() {
    return this.request<any[]>('/brands');
  }

  async getBrand(id: number) {
    return this.request<any>(`/brands/${id}`);
  }

  async createBrand(data: { name: string; description?: string }) {
    return this.request<any>('/brands', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateBrand(id: number, data: { name?: string; description?: string }) {
    return this.request<any>(`/brands/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteBrand(id: number) {
    return this.request<{ message: string }>(`/brands/${id}`, {
      method: 'DELETE',
    });
  }

  async getModels(brandId?: number) {
    const url = brandId ? `/models?brand_id=${brandId}` : '/models';
    return this.request<any[]>(url);
  }

  async getModel(id: number) {
    return this.request<any>(`/models/${id}`);
  }

  async createModel(data: { brand_id: number; model_name: string; car_year?: string }) {
    return this.request<any>('/models', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateModel(id: number, data: { brand_id?: number; model_name?: string; car_year?: string }) {
    return this.request<any>(`/models/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteModel(id: number) {
    return this.request<{ message: string }>(`/models/${id}`, {
      method: 'DELETE',
    });
  }

  async getTrims() {
    return this.request<any[]>('/trims');
  }

  async getTrim(id: number) {
    return this.request<any>(`/trims/${id}`);
  }

  async createTrim(data: { trim_type: string }) {
    return this.request<any>('/trims', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateTrim(id: number, data: { trim_type?: string }) {
    return this.request<any>(`/trims/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteTrim(id: number) {
    return this.request<{ message: string }>(`/trims/${id}`, {
      method: 'DELETE',
    });
  }

  async getCars(filters?: { model_id?: number; trim_id?: number; min_price?: number; max_price?: number }) {
    const params = new URLSearchParams();
    if (filters?.model_id) params.append('model_id', filters.model_id.toString());
    if (filters?.trim_id) params.append('trim_id', filters.trim_id.toString());
    if (filters?.min_price) params.append('min_price', filters.min_price.toString());
    if (filters?.max_price) params.append('max_price', filters.max_price.toString());
    const url = params.toString() ? `/cars?${params}` : '/cars';
    return this.request<any[]>(url);
  }

  async getCar(id: number) {
    return this.request<any>(`/cars/${id}`);
  }

  async createCar(data: { model_id: number; trim_id: number; price: number }) {
    return this.request<any>('/cars', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateCar(id: number, data: { model_id?: number; trim_id?: number; price?: number }) {
    return this.request<any>(`/cars/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteCar(id: number) {
    return this.request<{ message: string }>(`/cars/${id}`, {
      method: 'DELETE',
    });
  }

  async getStatuses() {
    return this.request<any[]>('/status');
  }

  async getStatus(id: number) {
    return this.request<any>(`/status/${id}`);
  }

  async createStatus(data: { status_name: string }) {
    return this.request<any>('/status', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateStatus(id: number, data: { status_name?: string }) {
    return this.request<any>(`/status/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteStatus(id: number) {
    return this.request<{ message: string }>(`/status/${id}`, {
      method: 'DELETE',
    });
  }

  async getUsers() {
    return this.request<any[]>('/users');
  }

  async getUser(id: number) {
    return this.request<any>(`/users/${id}`);
  }

  async createUser(data: {
    full_name?: string;
    email: string;
    login: string;
    password: string;
    date_of_birth?: string;
  }) {
    return this.request<any>('/users', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateUser(id: number, data: {
    first_name?: string;
    last_name?: string;
    middle_name?: string;
    full_name?: string;
    email?: string;
    login?: string;
    password?: string;
    date_of_birth?: string;
  }) {
    return this.request<any>(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteUser(id: number) {
    return this.request<{ message: string }>(`/users/${id}`, {
      method: 'DELETE',
    });
  }

  async login(data: { login: string; password: string }) {
    return this.request<{ message: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async register(data: {
    first_name?: string;
    last_name?: string;
    middle_name?: string;
    full_name?: string;
    email: string;
    login: string;
    password: string;
    date_of_birth?: string;
  }) {
    return this.request<{ message: string; user: any }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getReservations(filters?: { user_id?: number; status_id?: number; car_id?: number }) {
    const params = new URLSearchParams();
    if (filters?.user_id) params.append('user_id', filters.user_id.toString());
    if (filters?.status_id) params.append('status_id', filters.status_id.toString());
    if (filters?.car_id) params.append('car_id', filters.car_id.toString());
    const url = params.toString() ? `/reservations?${params}` : '/reservations';
    return this.request<any[]>(url);
  }

  async getReservation(id: number) {
    return this.request<any>(`/reservations/${id}`);
  }

  async createReservation(data: {
    model_id: number;
    user_id: number;
    status_id: number;
    start_date: string;
    end_date: string;
    car_ids?: number[];
  }) {
    return this.request<any>('/reservations', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateReservation(id: number, data: {
    status_id?: number;
    model_id?: number;
    user_id?: number;
    start_date?: string;
    end_date?: string;
  }) {
    return this.request<any>(`/reservations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteReservation(id: number) {
    return this.request<{ message: string }>(`/reservations/${id}`, {
      method: 'DELETE',
    });
  }

  async getCarBookedPeriods(car_id: number) {
    return this.request<{ car_id: number; booked_periods: Array<{
      reservation_id: number;
      start_date: string;
      end_date: string;
      status: string | null;
      status_id: number;
    }> }>(`/reservations/car/${car_id}/booked-periods`);
  }

  async getCarJournalPeriods(car_id: number) {
    return this.request<{ 
      car_id: number; 
      all_periods: Array<{
        journal_id: number;
        start_date: string;
        end_date: string;
        reservation_id: number | null;
        is_available: boolean;
        status: string | null;
        status_id: number | null;
      }>;
      available_periods: Array<{
        journal_id: number;
        start_date: string;
        end_date: string;
      }>;
      booked_periods: Array<{
        journal_id: number;
        start_date: string;
        end_date: string;
        reservation_id: number;
        is_available: boolean;
        status: string | null;
        status_id: number | null;
      }>;
    }>(`/reservations/car/${car_id}/journal-periods`);
  }

  async getJournalEntries(filters?: { car_id?: number }) {
    const params = new URLSearchParams();
    if (filters?.car_id !== undefined && filters?.car_id !== null) {
      params.append('car_id', filters.car_id.toString());
    }
    const url = params.toString() ? `/reservations/journal?${params}` : '/reservations/journal';
    return this.request<any[]>(url);
  }

  async createJournalEntry(data: { car_id: number; start_date: string; end_date: string }) {
    const payload = {
      car_id: data.car_id,
      start_date: data.start_date,
      end_date: data.end_date
    };
    
    console.log('Creating journal entry:', payload);
    
    return this.request<any>('/reservations/journal', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async updateJournalEntry(id: number, data: { car_id: number; start_date: string; end_date: string }) {
    return this.request<any>(`/reservations/journal/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteJournalEntry(id: number) {
    return this.request<{ message: string }>(`/reservations/journal/${id}`, {
      method: 'DELETE',
    });
  }

  async getTestDrives(filters?: { user_id?: number; model_id?: number }) {
    const params = new URLSearchParams();
    if (filters?.user_id) params.append('user_id', filters.user_id.toString());
    if (filters?.model_id) params.append('model_id', filters.model_id.toString());
    const url = params.toString() ? `/test-drives?${params}` : '/test-drives';
    return this.request<any[]>(url);
  }

  async getTestDrive(id: number) {
    return this.request<any>(`/test-drives/${id}`);
  }

  async createTestDrive(data: {
    model_id: number;
    user_id: number;
    test_drive_date: string;
  }) {
    return this.request<any>('/test-drives', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateTestDrive(id: number, data: {
    model_id?: number;
    user_id?: number;
    test_drive_date?: string;
  }) {
    return this.request<any>(`/test-drives/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteTestDrive(id: number) {
    return this.request<{ message: string }>(`/test-drives/${id}`, {
      method: 'DELETE',
    });
  }
}

export const apiService = new ApiService();

