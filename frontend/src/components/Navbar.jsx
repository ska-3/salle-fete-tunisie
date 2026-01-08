import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiUser, FiLogOut, FiCalendar, FiHome } from 'react-icons/fi';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <span className="text-2xl">🎉</span>
            <span className="text-xl font-display font-bold text-primary-600">
              FêteTunisie
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-8">
            <Link 
              to="/" 
              className="flex items-center space-x-1 text-gray-700 hover:text-primary-600 transition-colors"
            >
              <FiHome />
              <span>Accueil</span>
            </Link>
            <Link 
              to="/salles" 
              className="text-gray-700 hover:text-primary-600 transition-colors"
            >
              Nos Salles
            </Link>
            
            {isAuthenticated ? (
              <>
                <Link 
                  to="/mes-reservations" 
                  className="flex items-center space-x-1 text-gray-700 hover:text-primary-600 transition-colors"
                >
                  <FiCalendar />
                  <span>Mes Réservations</span>
                </Link>
                
                {user?.role === 'proprietaire' && (
                  <>
                    <Link 
                      to="/mes-salles" 
                      className="text-gray-700 hover:text-primary-600 transition-colors"
                    >
                      Mes Salles
                    </Link>
                    <Link 
                      to="/reservations-salles" 
                      className="text-gray-700 hover:text-primary-600 transition-colors"
                    >
                      Réservations
                    </Link>
                  </>
                )}
                
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2 text-gray-700">
                    <FiUser />
                    <span className="font-medium">{user?.prenom}</span>
                  </div>
                  <button
                    onClick={logout}
                    className="flex items-center space-x-1 text-red-600 hover:text-red-700 transition-colors"
                  >
                    <FiLogOut />
                    <span>Déconnexion</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-4">
                <Link 
                  to="/login" 
                  className="text-gray-700 hover:text-primary-600 transition-colors"
                >
                  Connexion
                </Link>
                <Link 
                  to="/register" 
                  className="btn-primary"
                >
                  S'inscrire
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button className="text-gray-700 hover:text-primary-600">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
