import { useState } from 'react';
import api from '../api/axios';
import { toast } from 'react-toastify';
import { FiCreditCard } from 'react-icons/fi';

const PaymentButton = ({ reservationId, amount }) => {
  const [loading, setLoading] = useState(false);

  const handlePayment = async () => {
    console.log('🔵 Début paiement pour réservation:', reservationId);
    setLoading(true);

    try {
      console.log('🔵 Appel API création session...');
      const { data } = await api.post('/payment/create-checkout-session', {
        reservationId
      });

      console.log('✅ Session reçue:', data.sessionId);
      console.log('✅ URL Stripe:', data.url);

      // Méthode moderne : redirection directe vers l'URL
      window.location.href = data.url;
      
    } catch (error) {
      console.error('❌ Erreur paiement:', error);
      toast.error(error.response?.data?.message || 'Erreur lors du paiement');
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handlePayment}
      disabled={loading}
      className="btn-primary flex items-center justify-center space-x-2 disabled:opacity-50"
    >
      <FiCreditCard />
      <span>{loading ? 'Redirection...' : `Payer ${amount} DT`}</span>
    </button>
  );
};

export default PaymentButton;
