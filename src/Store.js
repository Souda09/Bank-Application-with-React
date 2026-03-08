import { configureStore } from '@reduxjs/toolkit';
// './' ka matlab src, phir features folder, phir authSlice file
import authReducer from './features/authSlice'; 

export const store = configureStore({
  reducer: {
    auth: authReducer,
  },
});