import React, { useState } from 'react';
import supabase from '../config';
import Swal from 'sweetalert2';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, ArrowRight } from 'lucide-react';
import { useDispatch } from 'react-redux'; // 1. Dispatch import karein
import { loginSuccess } from "../features/authSlice";

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const dispatch = useDispatch(); // 3. Initialize dispatch

  const handleLogin = async (e) => {
    e.preventDefault();
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password.trim(),
      });

      if (error) {
        Swal.fire({ 
          icon: 'error', 
          title: 'Access Denied', 
          text: error.message, 
          background: '#1e293b', 
          color: '#fff',
          confirmButtonColor: '#10b981'
        });
      } else if (data.user) {
        // 4. REDUX UPDATE: Ye line 'isAuthenticated' ko true karegi
        // Apne authSlice mein check karein ke payload mein kya ja raha hai
        dispatch(loginSuccess(data.user)); 

        // 5. Navigate to Home (Home ka path '/' hai toh wahi likhein)
        navigate('/', { replace: true });
      }
    } catch (err) {
      console.error("Unexpected Error:", err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f172a] p-6 font-sans relative overflow-hidden">
      <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-emerald-600/20 rounded-full blur-[120px]"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-emerald-600/10 rounded-full blur-[120px]"></div>

      <div className="max-w-md w-full bg-slate-900/50 backdrop-blur-xl rounded-[2.5rem] p-10 border border-white/10 shadow-2xl z-10">
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-500/30">
            <Lock className="text-white w-8 h-8" />
          </div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">Secure Login</h2>
          <p className="text-slate-400 mt-2">Welcome back to your digital vault</p>
        </div>

        <form onSubmit={handleLogin} method="POST" className="space-y-6">
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
            <input 
              type="email" 
              name="user_email"
              id="user_email"
              placeholder="Email Address" 
              autoComplete="username"
              className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-800/50 border border-slate-700 text-white focus:border-emerald-500 outline-none transition-all"
              onChange={(e) => setEmail(e.target.value)} 
              required 
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
            <input 
              type="password" 
              name="user_password"
              id="user_password"
              placeholder="Password" 
              autoComplete="current-password"
              className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-800/50 border border-slate-700 text-white focus:border-emerald-500 outline-none transition-all"
              onChange={(e) => setPassword(e.target.value)} 
              required 
            />
          </div>

          <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl shadow-emerald-600/20 transition-all transform active:scale-[0.98]">
            Sign In <ArrowRight className="w-5 h-5" />
          </button>
        </form>

        <p className="mt-10 text-center text-slate-400">
          New Member? <Link to="/signup" className="text-emerald-400 font-bold hover:text-emerald-300 transition-colors">Create Account</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;