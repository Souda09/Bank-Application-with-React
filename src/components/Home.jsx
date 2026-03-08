import React, { useEffect, useState } from 'react';
import supabase from '../config';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../features/authSlice';
import { 
  Wallet, LogOut, ArrowUpRight, ArrowDownLeft, 
  PlusCircle, MinusCircle, Send, History, 
  User, ShieldCheck, Zap, Globe, X, Menu, CreditCard
} from 'lucide-react';
import Swal from 'sweetalert2';

const Home = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [modal, setModal] = useState({ open: false, type: "", title: "" });
  const [formData, setFormData] = useState({ amount: "", email: "", desc: "" });

  useEffect(() => {
    if (!user) { navigate('/login'); return; }

    const fetchData = async () => {
      const { data: pData } = await supabase.from('Bankprofiles').select('*').eq('user_id', user.id).single();
      setProfile(pData);
      const { data: tData } = await supabase.from('Transactions')
        .select('*').or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
        .order('created_at', { ascending: false });
      setTransactions(tData || []);
    };

    fetchData();
    const sub = supabase.channel('bank-ref').on('postgres_changes', 
      { event: '*', schema: 'public', table: 'Bankprofiles' }, fetchData).subscribe();
    return () => supabase.removeChannel(sub);
  }, [user, navigate]);

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (!error) {
      dispatch(logout());
      navigate('/login');
    }
  };

  const processTransaction = async (e) => {
    e.preventDefault();
    const amt = Number(formData.amount);
    if (amt <= 0) return Swal.fire("Error", "Please enter a valid amount", "error");

    try {
      if (modal.type === "deposit") {
        await supabase.from('Bankprofiles').update({ balance: profile.balance + amt }).eq('user_id', user.id);
        await supabase.from('Transactions').insert([{ sender_id: user.id, amount: amt, type: 'deposit', description: formData.desc || "Self Deposit" }]);
      } 
      else if (modal.type === "withdraw") {
        if (amt > profile.balance) throw new Error("Insufficient account balance");
        await supabase.from('Bankprofiles').update({ balance: profile.balance - amt }).eq('user_id', user.id);
        await supabase.from('Transactions').insert([{ sender_id: user.id, amount: amt, type: 'withdraw', description: formData.desc || "Cash Withdrawal" }]);
      }
      else if (modal.type === "transfer") {
        const { data: receiver } = await supabase.from('Bankprofiles').select('*').eq('email', formData.email.trim()).single();
        if (!receiver) throw new Error("Recipient account not found");
        await supabase.from('Bankprofiles').update({ balance: profile.balance - amt }).eq('user_id', user.id);
        await supabase.from('Bankprofiles').update({ balance: receiver.balance + amt }).eq('user_id', receiver.user_id);
        await supabase.from('Transactions').insert([{ sender_id: user.id, receiver_id: receiver.user_id, amount: amt, type: 'transfer', description: formData.desc || `Transfer to: ${formData.email}` }]);
      }
      Swal.fire("Success", "Transaction Completed Successfully", "success");
      setModal({ open: false, type: "" });
      setFormData({ amount: "", email: "", desc: "" });
    } catch (err) {
      Swal.fire("Error", err.message, "error");
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0f1a] text-white font-sans overflow-x-hidden">
      
      {/* --- NAVBAR --- */}
      <nav className="p-5 flex justify-between items-center bg-slate-900/50 backdrop-blur-xl border-b border-white/5 sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="bg-emerald-600 p-2 rounded-lg"><Zap size={20} /></div>
          <span className="text-2xl font-black tracking-tighter text-emerald-500">ALFALAH <span className="text-white">DIGITAL</span></span>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => setIsSidebarOpen(true)} className="flex items-center gap-2 bg-emerald-600/10 text-emerald-500 px-4 py-2 rounded-full font-bold hover:bg-emerald-600 hover:text-white transition-all">
            <User size={18} /> User Dashboard
          </button>
        </div>
      </nav>

      {/* --- HERO SECTION --- */}
      <header className="relative py-20 px-6 text-center overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-emerald-600/10 rounded-full blur-[120px] -z-10"></div>
        <h1 className="text-5xl md:text-7xl font-black mb-6 leading-tight tracking-tight">Experience <span className="text-emerald-500">Modern Banking</span></h1>
        <p className="text-slate-400 max-w-2xl mx-auto text-lg mb-10">Secure, Instant, and Digital. Manage all your financial needs with a single click on Bank Alfalah Digital.</p>
        <div className="flex justify-center gap-4">
          <button onClick={() => setIsSidebarOpen(true)} className="bg-emerald-600 px-8 py-4 rounded-2xl font-bold shadow-lg shadow-emerald-600/30 hover:scale-105 transition-all">Start Your Journey</button>
          <button className="bg-white/5 px-8 py-4 rounded-2xl font-bold border border-white/10 hover:bg-white/10">Learn More</button>
        </div>
      </header>

      {/* --- FEATURES SECTION --- */}
      <section className="max-w-6xl mx-auto py-20 px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { icon: <ShieldCheck className="text-emerald-400" />, title: "Elite Security", desc: "Your assets are protected with state-of-the-art multi-layer encryption." },
          { icon: <Zap className="text-yellow-400" />, title: "Instant Transfers", desc: "Send money across accounts globally in the blink of an eye." },
          { icon: <Globe className="text-blue-400" />, title: "Global Connectivity", desc: "Access and manage your digital bank account from anywhere in the world." }
        ].map((f, i) => (
          <div key={i} className="bg-slate-900/50 p-8 rounded-[2rem] border border-white/5 hover:border-emerald-500/30 transition-all">
            <div className="mb-4">{f.icon}</div>
            <h3 className="text-xl font-bold mb-2">{f.title}</h3>
            <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </section>

      {/* --- DASHBOARD SIDEBAR --- */}
      <div className={`fixed inset-y-0 right-0 w-full md:w-[450px] bg-[#0f172a] shadow-2xl z-[100] transform ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'} transition-transform duration-500 ease-in-out border-l border-white/10`}>
        <div className="p-8 h-full flex flex-col">
          <div className="flex justify-between items-center mb-10">
            <h2 className="text-2xl font-black">Account <span className="text-emerald-500">Hub</span></h2>
            <button onClick={() => setIsSidebarOpen(false)} className="p-2 bg-slate-800 rounded-full text-slate-400"><X size={24} /></button>
          </div>

          <div className="mb-8">
            <p className="text-slate-500 mb-1 italic">Welcome back,</p>
            <h3 className="text-3xl font-bold uppercase tracking-tight">{profile?.full_name}</h3>
          </div>

          <div className="bg-gradient-to-br from-emerald-600 to-emerald-900 p-8 rounded-[2.5rem] mb-10 relative overflow-hidden group">
            <p className="text-white/60 text-sm">Available Balance</p>
            <h1 className="text-5xl font-black my-4 tracking-tighter">${profile?.balance?.toLocaleString()}</h1>
            <CreditCard className="absolute -bottom-6 -right-6 w-32 h-32 opacity-10 -rotate-12 group-hover:rotate-0 transition-transform" />
          </div>

          <div className="grid grid-cols-3 gap-3 mb-10">
            {[
              { type: 'deposit', icon: <PlusCircle />, label: 'Deposit', color: 'text-emerald-500' },
              { type: 'withdraw', icon: <MinusCircle />, label: 'Withdraw', color: 'text-red-500' },
              { type: 'transfer', icon: <Send />, label: 'Transfer', color: 'text-blue-500' }
            ].map(btn => (
              <button 
                key={btn.type}
                onClick={() => { setModal({ open: true, type: btn.type, title: btn.label }); setFormData({ amount: "", email: "", desc: "" }); }}
                className="flex flex-col items-center gap-2 p-4 bg-slate-800/50 rounded-2xl hover:bg-slate-800 transition-all border border-white/5"
              >
                <div className={btn.color}>{btn.icon}</div>
                <span className="text-[10px] font-bold uppercase tracking-widest">{btn.label}</span>
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto pr-2 space-y-4">
             <h4 className="font-bold flex items-center gap-2 mb-4"><History size={18} /> Transaction History</h4>
             {transactions.length > 0 ? transactions.map(t => (
               <div key={t.id} className="flex justify-between items-center p-4 bg-white/5 rounded-2xl border border-white/5">
                 <div className="flex items-center gap-3">
                    <div className={t.type === 'deposit' ? 'text-emerald-500' : 'text-red-500'}>
                      {t.type === 'deposit' ? <ArrowDownLeft size={16}/> : <ArrowUpRight size={16}/>}
                    </div>
                    <div>
                      <p className="text-xs font-bold capitalize">{t.type}</p>
                      <p className="text-[10px] text-slate-500">{t.description}</p>
                    </div>
                 </div>
                 <span className={`font-bold ${t.type === 'deposit' ? 'text-emerald-400' : 'text-red-400'}`}>
                   {t.type === 'deposit' ? '+' : '-'}${t.amount}
                 </span>
               </div>
             )) : <p className="text-center text-slate-500 text-sm italic py-10">No recent activity found.</p>}
          </div>

          <button onClick={handleLogout} className="mt-6 w-full flex items-center justify-center gap-2 bg-red-500/10 text-red-500 py-4 rounded-2xl font-bold hover:bg-red-500 hover:text-white transition-all">
            <LogOut size={20} /> Terminate Session
          </button>
        </div>
      </div>

      {/* --- TRANSACTION MODAL FORM --- */}
      {modal.open && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-[110] flex items-center justify-center p-6">
          <div className="bg-slate-900 border border-white/10 w-full max-w-md rounded-[2.5rem] p-10 shadow-2xl animate-in zoom-in-95 duration-300">
            <h2 className="text-3xl font-black mb-2 text-emerald-400">{modal.title} Details</h2>
            <p className="text-slate-400 text-sm mb-8 font-medium italic">Enter transaction details below.</p>
            
            <form onSubmit={processTransaction} className="space-y-5">
              {modal.type === "transfer" && (
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase ml-2 tracking-widest">Recipient Email</label>
                  <input type="email" placeholder="recipient@example.com" required
                    className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl focus:border-blue-500 outline-none"
                    value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                </div>
              )}
              
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase ml-2 tracking-widest">Amount ($)</label>
                <input type="number" placeholder="0.00" required
                  className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl text-2xl font-black focus:border-emerald-500 outline-none"
                  value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase ml-2 tracking-widest">Description (Optional)</label>
                <textarea placeholder="Add a note here..." 
                  className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl outline-none focus:border-emerald-500 h-24"
                  value={formData.desc} onChange={e => setFormData({...formData, desc: e.target.value})} />
              </div>

              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setModal({open: false})} className="flex-1 py-4 bg-slate-800 rounded-2xl font-bold uppercase text-xs tracking-widest">Cancel</button>
                <button type="submit" className="flex-1 py-4 bg-emerald-600 rounded-2xl font-bold uppercase text-xs tracking-widest">Process</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- FOOTER --- */}
      <footer className="bg-slate-950 py-16 border-t border-white/5 text-center mt-20">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-2xl font-bold mb-4 tracking-tighter">Alfalah Digital Global</h2>
          <p className="text-slate-500 text-sm mb-8 leading-relaxed font-medium">
            Licensed and regulated by the Central Banking Authority. Your financial privacy and data security are our highest priorities.
            <br /> © 2026 Alfalah Digital Bank. All Rights Reserved.
          </p>
          <div className="flex justify-center gap-8 text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em]">
            <a href="#" className="hover:text-emerald-500 transition-colors">Terms of Use</a>
            <a href="#" className="hover:text-emerald-500 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-emerald-500 transition-colors">Customer Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;