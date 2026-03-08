import { createSlice } from '@reduxjs/toolkit';

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    isAuthenticated: false,
  },
  reducers: {
    // Jab login kamyab ho jaye
    loginSuccess: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = true;
    },
    // Logout ke liye ye action zarori hai
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
    },
  },
});

// Dono actions ko export karein
export const { loginSuccess, logout } = authSlice.actions;

export default authSlice.reducer;