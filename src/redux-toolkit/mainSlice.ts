import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { User, Car, News, Booking } from "../interface/interface";

export interface initialMainSliceInterface {
  user: User | null;
  isAuthenticated: boolean;
  cars: Car[];
  news: News[];
  bookings: Booking[];
  loading: boolean;
}

const initialState: initialMainSliceInterface = {
  user: null,
  isAuthenticated: false,
  cars: [],
  news: [],
  bookings: [],
  loading: false,
};

const mainSlice = createSlice({
  name: "main",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User | null>) => {
      state.user = action.payload;
      state.isAuthenticated = !!action.payload;
    },
    updateUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
    },
    setCars: (state, action: PayloadAction<Car[]>) => {
      state.cars = action.payload;
    },
    addCar: (state, action: PayloadAction<Car>) => {
      state.cars.push(action.payload);
    },
    updateCar: (state, action: PayloadAction<Car>) => {
      const index = state.cars.findIndex((car) => car.id === action.payload.id);
      if (index !== -1) {
        state.cars[index] = action.payload;
      }
    },
    setNews: (state, action: PayloadAction<News[]>) => {
      state.news = action.payload;
    },
    addNews: (state, action: PayloadAction<News>) => {
      state.news.unshift(action.payload);
    },
    setBookings: (state, action: PayloadAction<Booking[]>) => {
      state.bookings = action.payload;
    },
    addBooking: (state, action: PayloadAction<Booking>) => {
      state.bookings.push(action.payload);
    },
    updateBooking: (state, action: PayloadAction<Booking>) => {
      const index = state.bookings.findIndex((booking) => booking.id === action.payload.id);
      if (index !== -1) {
        state.bookings[index] = action.payload;
      }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
    },
  },
});

export const {
  setUser,
  updateUser,
  setCars,
  addCar,
  updateCar,
  setNews,
  addNews,
  setBookings,
  addBooking,
  updateBooking,
  setLoading,
  logout,
} = mainSlice.actions;

export default mainSlice.reducer;
