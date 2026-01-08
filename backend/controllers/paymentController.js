import Stripe from 'stripe';
import Reservation from '../models/Reservation.js';

const stripe = new Stripe('sk_test_51SmzR0DSuWXkeB9hHccgM4wK84gMbzr7Haol5r8S3ZaN3Svm6OZiCH4ZxG49kPvvKdQtKl8bD3XeSLjPO0S8OzpJ00th9HdFHp');

console.log('✅ Stripe initialisé avec USD');

export const createCheckoutSession = async (req, res) => {
  try {
    console.log('📤 Création session Stripe...');
    
    const { reservationId } = req.body;

    const reservation = await Reservation.findById(reservationId)
      .populate('salle')
      .populate('client');

    if (!reservation) {
      return res.status(404).json({ message: 'Réservation non trouvée' });
    }

    if (reservation.client._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Non autorisé' });
    }

    // Convertir TND en USD (taux approximatif: 1 TND ≈ 0.32 USD)
    const montantUSD = Math.round(reservation.prixTotal * 0.32 * 100); // En centimes

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `Réservation - ${reservation.salle.nom}`,
              description: `Du ${new Date(reservation.dateDebut).toLocaleDateString('fr-FR')} au ${new Date(reservation.dateFin).toLocaleDateString('fr-FR')} | Prix: ${reservation.prixTotal} TND (≈ ${(reservation.prixTotal * 0.32).toFixed(2)} USD)`,
              images: reservation.salle.images?.[0]?.url ? [reservation.salle.images[0].url] : []
            },
            unit_amount: montantUSD
          },
          quantity: 1
        }
      ],
      mode: 'payment',
      success_url: 'http://localhost:3000/payment/success?session_id={CHECKOUT_SESSION_ID}',
      cancel_url: 'http://localhost:3000/payment/cancel',
      metadata: {
        reservationId: reservation._id.toString(),
        userId: req.user._id.toString(),
        montantTND: reservation.prixTotal.toString(),
        montantUSD: (reservation.prixTotal * 0.32).toFixed(2)
      }
    });

    console.log('✅ Session Stripe créée:', session.id);
    console.log(`💰 Montant: ${reservation.prixTotal} TND → $${(reservation.prixTotal * 0.32).toFixed(2)} USD`);

    res.json({ 
      success: true,
      sessionId: session.id,
      url: session.url 
    });
  } catch (error) {
    console.error('❌ Erreur création session:', error.message);
    res.status(500).json({ message: error.message });
  }
};

export const stripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('❌ Webhook error:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const reservationId = session.metadata.reservationId;
    
    await Reservation.findByIdAndUpdate(reservationId, {
      'paiement.statut': 'paye',
      'paiement.montant': parseFloat(session.metadata.montantTND),
      'paiement.methode': 'stripe',
      'paiement.transactionId': session.payment_intent
    });

    console.log('✅ Paiement confirmé pour réservation:', reservationId);
  }

  res.json({ received: true });
};

export const getSessionStatus = async (req, res) => {
  try {
    const session = await stripe.checkout.sessions.retrieve(req.params.sessionId);
    
    res.json({
      success: true,
      status: session.payment_status,
      reservationId: session.metadata.reservationId
    });
  } catch (error) {
    console.error('❌ Erreur récupération session:', error.message);
    res.status(500).json({ message: error.message });
  }
};
