import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import SallesList from './pages/SallesList';
import SalleDetails from './pages/SalleDetails';
import AddSalle from './pages/AddSalle';
import EditSalle from './pages/EditSalle';
import MesSalles from './pages/MesSalles';
import Reserver from './pages/Reserver';
import MesReservations from './pages/MesReservations';
import ReservationsSalles from './pages/ReservationsSalles';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/salles" element={<SallesList />} />
            <Route path="/salles/:id" element={<SalleDetails />} />
            <Route path="/mes-salles" element={<MesSalles />} />
            <Route path="/ajouter-salle" element={<AddSalle />} />
            <Route path="/modifier-salle/:id" element={<EditSalle />} />
            <Route path="/reserver" element={<Reserver />} />
            <Route path="/mes-reservations" element={<MesReservations />} />
            <Route path="/reservations-salles" element={<ReservationsSalles />} />
          </Routes>
          <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
          />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
