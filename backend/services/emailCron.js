import cron from 'node-cron';
import Reservation from '../models/Reservation.js';
import { sendReminderEmail } from './emailService.js';

// Tâche cron qui s'exécute tous les jours à 10h00
export const startEmailCron = () => {
  cron.schedule('0 10 * * *', async () => {
    try {
      console.log('🔔 Vérification des rappels d\'événements...');

      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);

      const dayAfterTomorrow = new Date(tomorrow);
      dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);

      // Trouver les réservations confirmées qui commencent demain
      const reservations = await Reservation.find({
        statut: 'confirmee',
        dateDebut: {
          $gte: tomorrow,
          $lt: dayAfterTomorrow
        },
        reminderSent: { $ne: true }
      })
      .populate('client')
      .populate('salle')
      .populate({
        path: 'salle',
        populate: { path: 'proprietaire' }
      });

      console.log(`📧 Envoi de ${reservations.length} emails de rappel...`);

      for (const reservation of reservations) {
        try {
          await sendReminderEmail(
            reservation.client,
            reservation,
            reservation.salle,
            reservation.salle.proprietaire
          );

          // Marquer le rappel comme envoyé
          reservation.reminderSent = true;
          await reservation.save();

          console.log(`✅ Rappel envoyé à ${reservation.client.email}`);
        } catch (error) {
          console.error(`❌ Erreur envoi rappel à ${reservation.client.email}:`, error.message);
        }
      }

      console.log('✅ Vérification des rappels terminée');
    } catch (error) {
      console.error('❌ Erreur dans le cron des rappels:', error.message);
    }
  });

  console.log('⏰ Cron job des emails de rappel démarré (tous les jours à 10h)');
};
