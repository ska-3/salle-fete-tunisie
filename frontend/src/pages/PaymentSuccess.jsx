import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import { FiCheckCircle, FiLoader } from 'react-icons/fi';
import { toast } from 'react-toastify';

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    if (sessionId) {
      verifyPayment();
    }
  }, [sessionId]);

  const verifyPayment = async () => {
    try {
      console.log('🔍 Vérification paiement, session:', sessionId);
      
      const { data } = await api.get(`/payment/session/${sessionId}`);
      
      console.log('✅ Statut paiement:', data.status);
      console.log('✅ Réservation ID:', data.reservationId);

      if (data.status === 'paid') {
        await api.put(`/reservations/${data.reservationId}`, {
          'paiement.statut': 'paye',
          'paiement.methode': 'stripe'
        });
        
        console.log('✅ Réservation mise à jour');
        toast.success('Paiement confirmé avec succès !');
      }
      
      setLoading(false);
    } catch (error) {
      console.error('❌ Erreur vérification:', error);
      toast.error('Erreur lors de la vérification du paiement');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-xl p-8 max-w-md w-full text-center">
          <FiLoader className="text-6xl text-primary-600 mx-auto mb-4 animate-spin" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Vérification du paiement...
          </h1>
          <p className="text-gray-600">
            Veuillez patienter
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl p-8 max-w-md w-full text-center">
        <FiCheckCircle className="text-6xl text-green-500 mx-auto mb-4" />
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Paiement réussi !
        </h1>
        <p className="text-gray-600 mb-6">
          Votre réservation a été confirmée et payée avec succès.
        </p>
        <div className="space-y-3">
          <button
            onClick={() => navigate('/mes-reservations')}
            className="btn-primary w-full"
          >
            Voir mes réservations
          </button>
          <button
            onClick={() => navigate('/')}
            className="btn-secondary w-full"
          >
            Retour à l'accueil
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;
