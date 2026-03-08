import React, { useState } from 'react';
import supabase from '../config'; 
import Swal from 'sweetalert2'; 
import { useNavigate, Link } from 'react-router-dom';
import { User, Phone, Mail, Lock, UserPlus } from 'lucide-react';

const Signup = () => {
  const [formData, setFormData] = useState({ 
    name: '', 
    contact: '', 
    email: '', 
    password: '' 
  });
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    const { name, contact, email, password } = formData;

    // Validation
    if (!name || !contact || !email || !password) {
      return Swal.fire({ 
        icon: 'error', 
        title: 'Missing Info', 
        text: 'Saray fields bharna zaroori hain', 
        background: '#1e293b', 
        color: '#fff' 
      });
    }

    try {
      // STEP 1: Supabase Auth Signup
      const { data, error: authError } = await supabase.auth.signUp({
        email: email,
        password: password,
      });

      if (authError) throw authError;

      // STEP 2: Bankprofiles table mein entry insert karna
      if (data.user) {
        const { error: profileError } = await supabase
          .from('Bankprofiles') 
          .insert([
            { 
              user_id: data.user.id, // Humne 'id' ki jagah 'user_id' column use kiya hai
              email: email, 
              full_name: name, 
              contact: contact,
              balance: 0 
            }
          ]);
          
        if (profileError) {
          console.error("Database Error:", profileError);
          throw new Error("Auth created but Database failed: " + profileError.message);
        }
      }

      // Signup ke baad foran signout (taake user login page se fresh start kare)
      await supabase.auth.signOut(); 

      Swal.fire({ 
        icon: 'success', 
        title: 'Account Created!', 
        text: 'Apka digital vault tayar hai. Ab login karein.', 
        background: '#1e293b',
        color: '#fff',
        confirmButtonColor: '#10b981' 
      });

      navigate('/login'); 

    } catch (err) {
      Swal.fire({ 
        icon: 'error', 
        title: 'Registration Failed', 
        text: err.message, 
        background: '#1e293b', 
        color: '#fff' 
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f172a] p-6 font-sans relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-emerald-600/20 rounded-full blur-[120px]"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-emerald-600/10 rounded-full blur-[120px]"></div>

      <div className="max-w-md w-full bg-slate-900/50 backdrop-blur-xl rounded-[2.5rem] p-10 border border-white/10 shadow-2xl z-10">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-500/30">
            <UserPlus className="text-white w-8 h-8" />
          </div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">Create Account</h2>
          <p className="text-slate-400 mt-2">Join our secure digital banking network</p>
        </div>

        <form onSubmit={handleSignup} className="space-y-4">
          {/* Full Name */}
          <div className="relative">
            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
            <input 
              type="text" 
              name="full_name"
              id="full_name"
              placeholder="Full Name" 
              className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-800/50 border border-slate-700 text-white focus:border-emerald-500 outline-none transition-all" 
              onChange={(e) => setFormData({...formData, name: e.target.value})} 
            />
          </div>

          {/* Contact Number */}
          <div className="relative">
            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
            <input 
              type="text" 
              name="contact"
              id="contact"
              placeholder="Contact Number" 
              className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-800/50 border border-slate-700 text-white focus:border-emerald-500 outline-none transition-all" 
              onChange={(e) => setFormData({...formData, contact: e.target.value})} 
            />
          </div>

          {/* Email */}
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
            <input 
              type="email" 
              name="email"
              id="email"
              placeholder="Email Address" 
              className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-800/50 border border-slate-700 text-white focus:border-emerald-500 outline-none transition-all" 
              onChange={(e) => setFormData({...formData, email: e.target.value})} 
            />
          </div>

          {/* Password */}
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
            <input 
              type="password" 
              name="password"
              id="password"
              placeholder="Password" 
              className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-800/50 border border-slate-700 text-white focus:border-emerald-500 outline-none transition-all" 
              onChange={(e) => setFormData({...formData, password: e.target.value})} 
            />
          </div>

          <button className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl shadow-emerald-600/20 transition-all transform active:scale-[0.98] mt-4">
            Register Now
          </button>
        </form>

        <p className="mt-8 text-center text-slate-400">
          Already a member? <Link to="/login" className="text-emerald-400 font-bold hover:text-emerald-300 transition-colors">Login Here</Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;