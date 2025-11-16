import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, useNavigate, Navigate, Outlet } from 'react-router-dom';
import { LayoutDashboard, Bus, Ticket, Wallet, Settings, Moon, Sun, LogOut } from 'lucide-react';

// ------------------------- Simple Auth (localStorage) -------------------------
const AUTH_KEY = 'flybus_admin_auth';
const BUSES_KEY = 'flybus_buses';

function authLogin(email, password) {
  // dummy credentials — change to Firebase / API later
  if (email === 'admin@example.com' && password === 'admin123') {
    const token = { email, role: 'admin', token: 'dummy-token' };
    localStorage.setItem(AUTH_KEY, JSON.stringify(token));
    return token;
  }
  return null;
}

function authLogout() {
  localStorage.removeItem(AUTH_KEY);
}

function getAuth() {
  try {
    return JSON.parse(localStorage.getItem(AUTH_KEY));
  } catch (e) { return null; }
}

function saveBuses(buses) {
  localStorage.setItem(BUSES_KEY, JSON.stringify(buses));
}
function loadBuses() {
  try { return JSON.parse(localStorage.getItem(BUSES_KEY)) || []; }
  catch (e) { return []; }
}

// ------------------------- Error Boundary (catch uncaught errors) -------------------------
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, info) {
    // You can log to an error reporting service here
    console.error('Unhandled error:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="p-8">
          <h2 className="text-2xl font-bold">Something went wrong</h2>
          <pre className="mt-4 text-sm text-red-600">{String(this.state.error)}</pre>
          <button onClick={() => window.location.reload()} className="mt-4 p-2 bg-blue-600 text-white rounded">Reload</button>
        </div>
      );
    }
    return this.props.children;
  }
}

// ------------------------- App Shell -------------------------
function AppShell() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          {/* Protected admin area */}
          <Route path="/admin" element={<RequireAuth><AdminPanel /></RequireAuth>}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="buses" element={<BusManagement />} />
            <Route path="bookings" element={<BookingManagement />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          {/* fallback */}
          <Route path="/" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

// ------------------------- RequireAuth -------------------------
function RequireAuth({ children }) {
  const auth = getAuth();
  if (!auth) return <Navigate to="/login" replace />;
  // user exists — could check role here
  return children;
}

// ------------------------- Login Page -------------------------
function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (getAuth()) navigate('/admin/dashboard', { replace: true });
  }, [navigate]);

  function submit(e) {
    e.preventDefault();
    const token = authLogin(email.trim(), password);
    if (token) {
      navigate('/admin/dashboard');
    } else {
      setError('Invalid credentials — try admin@example.com / admin123');
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-100 to-white p-6">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
        <h1 className="text-2xl font-bold mb-4 text-center">FlyBus Admin Login</h1>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" className="w-full p-3 rounded-xl border" />
          <input value={password} onChange={e => setPassword(e.target.value)} type="password" placeholder="Password" className="w-full p-3 rounded-xl border" />
          {error && <div className="text-sm text-red-600">{error}</div>}
          <button type="submit" className="w-full p-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold">Login</button>
        </form>

        <div className="mt-4 text-sm text-gray-600">
          <strong>Demo credentials:</strong>
          <div>admin@example.com / admin123</div>
        </div>
      </div>
    </div>
  );
}

// ------------------------- Admin Panel (Layout) -------------------------
function AdminPanel() {
  const [dark, setDark] = useState(false);
  const navigate = useNavigate();

  function logout() {
    authLogout();
    navigate('/login');
  }

  return (
    <div className={dark ? 'dark' : ''}>
      <div className="flex min-h-screen bg-gradient-to-br from-gray-100 via-white to-gray-200 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 text-gray-900 dark:text-white transition-all duration-500">

        {/* Sidebar */}
        <aside className="w-72 bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl shadow-2xl p-6 space-y-8 rounded-r-3xl border-r border-gray-300 dark:border-gray-700">
          <h1 className="text-3xl font-extrabold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent tracking-wide">FlyBus Admin</h1>

          <nav className="space-y-2">
            <NavItem to="/admin/dashboard" icon={<LayoutDashboard />} text="Dashboard" />
            <NavItem to="/admin/buses" icon={<Bus />} text="Bus Management" />
            <NavItem to="/admin/bookings" icon={<Ticket />} text="Booking Management" />
            <NavItem to="/admin/settings" icon={<Settings />} text="Settings" />
          </nav>

          <div className="mt-6 space-y-3">
            <button onClick={() => setDark(!dark)} className="w-full p-3 rounded-2xl bg-gray-200 dark:bg-gray-700 flex items-center justify-center gap-3">
              {dark ? <Sun /> : <Moon />} {dark ? 'Light Mode' : 'Dark Mode'}
            </button>

            <button onClick={logout} className="w-full p-3 rounded-2xl bg-red-600 text-white flex items-center justify-center gap-2">
              <LogOut /> Logout
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function NavItem({ to, icon, text }) {
  return (
    <Link to={to} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition">
      {icon}
      <span className="font-medium">{text}</span>
    </Link>
  );
}

// ------------------------- Dashboard -------------------------
function Dashboard() {
  const buses = loadBuses();
  const bookingsCount = 0; // placeholder
  const revenue = buses.reduce((s, b) => s + (Number(b.price || 0)), 0);

  return (
    <div>
      <h2 className="text-4xl font-bold mb-8 text-blue-700 dark:text-blue-400">Dashboard Overview</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <SmallCard title="Total Buses" value={buses.length} />
        <SmallCard title="Total Bookings" value={bookingsCount} />
        <SmallCard title="Total Revenue" value={`₹${revenue}`} />
      </div>

      <div className="mt-8">
        <h3 className="text-2xl font-semibold mb-4">Latest Buses</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {buses.slice().reverse().map((b, idx) => (
            <div key={idx} className="p-4 bg-white/80 dark:bg-gray-800/80 rounded-xl shadow">
              <h4 className="font-semibold">{b.name}</h4>
              <div className="text-sm text-gray-600">{b.type} • {b.route}</div>
              <div className="mt-2 font-bold">₹{b.price}</div>
            </div>
          ))}
          {buses.length === 0 && <div className="text-gray-500">No buses yet — go to Bus Management to add.</div>}
        </div>
      </div>
    </div>
  );
}

function SmallCard({ title, value }) {
  return (
    <div className="p-6 bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-2xl shadow-md border">
      <div className="text-sm text-gray-600">{title}</div>
      <div className="text-3xl font-extrabold">{value}</div>
    </div>
  );
}

// ------------------------- Bus Management (Add + Show) -------------------------
function BusManagement() {
  const [buses, setBuses] = useState(loadBuses());
  const [form, setForm] = useState({ name: '', type: 'AC', route: '', price: '' });

  useEffect(() => { saveBuses(buses); }, [buses]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  function addBus(e) {
    e.preventDefault();
    const newBus = { ...form, id: Date.now() };
    setBuses(prev => [...prev, newBus]);
    setForm({ name: '', type: 'AC', route: '', price: '' });
  }

  function removeBus(id) {
    setBuses(prev => prev.filter(b => b.id !== id));
  }

  return (
    <div>
      <h2 className="text-4xl font-bold mb-6 text-purple-700">Bus Management</h2>

      <div className="p-6 bg-white/80 dark:bg-gray-800/80 rounded-3xl shadow mb-8">
        <h3 className="text-2xl font-semibold mb-4">Add New Bus</h3>
        <form className="grid grid-cols-1 md:grid-cols-3 gap-4" onSubmit={addBus}>
          <input name="name" value={form.name} onChange={handleChange} placeholder="Bus Name" className="p-3 rounded-xl border" />
          <select name="type" value={form.type} onChange={handleChange} className="p-3 rounded-xl border">
            <option>AC</option>
            <option>Sleeper</option>
            <option>Seater</option>
            <option>Volvo</option>
          </select>
          <input name="route" value={form.route} onChange={handleChange} placeholder="Route (From - To)" className="p-3 rounded-xl border" />
          <input name="price" value={form.price} onChange={handleChange} placeholder="Price" className="p-3 rounded-xl border md:col-span-1" />

          <button className="col-span-1 md:col-span-3 p-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold">Add Bus</button>
        </form>
      </div>

      <div>
        <h3 className="text-2xl font-semibold mb-4">All Buses</h3>
        <div className="space-y-4">
          {buses.map(b => (
            <div key={b.id} className="p-4 bg-white/80 dark:bg-gray-800/80 rounded-xl shadow flex items-center justify-between">
              <div>
                <div className="font-semibold">{b.name} <span className="text-sm text-gray-500">• {b.type}</span></div>
                <div className="text-sm text-gray-600">{b.route}</div>
                <div className="mt-1 font-bold">₹{b.price}</div>
              </div>
              <div className="space-x-2">
                <button onClick={() => navigator.clipboard?.writeText(JSON.stringify(b))} className="px-3 py-2 rounded-lg border">Copy</button>
                <button onClick={() => removeBus(b.id)} className="px-3 py-2 rounded-lg bg-red-600 text-white">Remove</button>
              </div>
            </div>
          ))}
          {buses.length === 0 && <div className="text-gray-500">No buses added yet.</div>}
        </div>
      </div>
    </div>
  );
}

// ------------------------- Booking Management (placeholder) -------------------------
function BookingManagement() {
  return (
    <div>
      <h2 className="text-3xl font-bold mb-4">Booking Management</h2>
      <div className="text-gray-600">Booking table, filters & pagination will be added here (next step).</div>
    </div>
  );
}

function SettingsPage() {
  return (
    <div>
      <h2 className="text-3xl font-bold mb-4">Settings</h2>
      <div className="text-gray-600">Role management & integrations (Firebase / Mongo) go here.</div>
    </div>
  );
}

// ------------------------- Mount -------------------------
const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<AppShell />);
}

export default AppShell;

// EOF — change later to integrate Firebase or MongoDB backends.