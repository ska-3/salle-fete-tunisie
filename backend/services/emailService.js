import nodemailer from 'nodemailer';

// Configuration du transporteur email
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Template de base
const baseTemplate = (content) => `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #f17315 0%, #ff8c42 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
    .content { background: white; padding: 30px; border: 1px solid #eee; }
    .footer { background: #f5f5f5; padding: 20px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 10px 10px; }
    .button { display: inline-block; padding: 12px 30px; background: #f17315; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
    .info-box { background: #f0f9ff; border-left: 4px solid #3b82f6; padding: 15px; margin: 15px 0; }
    .warning-box { background: #fff7ed; border-left: 4px solid #f59e0b; padding: 15px; margin: 15px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🎉 Salle Fête Tunisie</h1>
    </div>
    <div class="content">
      ${content}
    </div>
    <div class="footer">
      <p>© 2024 Salle Fête Tunisie - Tous droits réservés</p>
      <p>Vous recevez cet email car vous avez un compte sur notre plateforme.</p>
    </div>
  </div>
</body>
</html>
`;

// Email de nouvelle réservation (au propriétaire)
export const sendNewReservationEmail = async (proprietaire, client, reservation, salle) => {
  const content = `
    <h2>Nouvelle réservation reçue !</h2>
    <p>Bonjour ${proprietaire.prenom},</p>
    <p>Vous avez reçu une nouvelle demande de réservation pour votre salle <strong>${salle.nom}</strong>.</p>
    
    <div class="info-box">
      <h3>Détails de la réservation :</h3>
      <p><strong>Client :</strong> ${client.prenom} ${client.nom}</p>
      <p><strong>Téléphone :</strong> ${client.telephone}</p>
      <p><strong>Email :</strong> ${client.email}</p>
      <p><strong>Dates :</strong> Du ${new Date(reservation.dateDebut).toLocaleDateString('fr-FR')} au ${new Date(reservation.dateFin).toLocaleDateString('fr-FR')}</p>
      <p><strong>Nombre de personnes :</strong> ${reservation.nombrePersonnes}</p>
      <p><strong>Type d'événement :</strong> ${reservation.typeFete}</p>
      <p><strong>Prix total :</strong> ${reservation.prixTotal} DT</p>
    </div>
    
    ${reservation.commentaire ? `<p><strong>Commentaire du client :</strong><br>${reservation.commentaire}</p>` : ''}
    
    <div class="warning-box">
      <p>⚠️ Cette réservation est en attente de votre confirmation.</p>
    </div>
    
    <p>Connectez-vous à votre espace pour accepter ou refuser cette réservation.</p>
  `;

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: proprietaire.email,
    subject: `Nouvelle réservation pour ${salle.nom}`,
    html: baseTemplate(content)
  });
};

// Email de confirmation (au client)
export const sendConfirmationEmail = async (client, reservation, salle, proprietaire) => {
  const content = `
    <h2>✅ Réservation confirmée !</h2>
    <p>Bonjour ${client.prenom},</p>
    <p>Bonne nouvelle ! Votre réservation pour <strong>${salle.nom}</strong> a été confirmée.</p>
    
    <div class="info-box">
      <h3>Récapitulatif :</h3>
      <p><strong>Salle :</strong> ${salle.nom}</p>
      <p><strong>Adresse :</strong> ${salle.adresse.rue}, ${salle.adresse.ville}</p>
      <p><strong>Dates :</strong> Du ${new Date(reservation.dateDebut).toLocaleDateString('fr-FR')} au ${new Date(reservation.dateFin).toLocaleDateString('fr-FR')}</p>
      <p><strong>Nombre de personnes :</strong> ${reservation.nombrePersonnes}</p>
      <p><strong>Prix total :</strong> ${reservation.prixTotal} DT</p>
    </div>
    
    <h3>Contact du propriétaire :</h3>
    <p><strong>Nom :</strong> ${proprietaire.prenom} ${proprietaire.nom}</p>
    <p><strong>Téléphone :</strong> ${proprietaire.telephone}</p>
    <p><strong>Email :</strong> ${proprietaire.email}</p>
    
    <div class="warning-box">
      <p>💡 N'oubliez pas de contacter le propriétaire pour finaliser les détails de votre événement.</p>
    </div>
  `;

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: client.email,
    subject: `Réservation confirmée - ${salle.nom}`,
    html: baseTemplate(content)
  });
};

// Email d'annulation (au client)
export const sendCancellationEmail = async (client, reservation, salle) => {
  const content = `
    <h2>Réservation annulée</h2>
    <p>Bonjour ${client.prenom},</p>
    <p>Nous vous informons que votre réservation pour <strong>${salle.nom}</strong> a été annulée.</p>
    
    <div class="info-box">
      <p><strong>Dates :</strong> Du ${new Date(reservation.dateDebut).toLocaleDateString('fr-FR')} au ${new Date(reservation.dateFin).toLocaleDateString('fr-FR')}</p>
      <p><strong>Montant :</strong> ${reservation.prixTotal} DT</p>
    </div>
    
    <p>Si vous avez des questions, n'hésitez pas à nous contacter.</p>
    <p>Nous espérons vous revoir bientôt sur notre plateforme !</p>
  `;

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: client.email,
    subject: `Annulation de réservation - ${salle.nom}`,
    html: baseTemplate(content)
  });
};

// Email de rappel 24h avant
export const sendReminderEmail = async (client, reservation, salle, proprietaire) => {
  const content = `
    <h2>🔔 Rappel : Votre événement approche !</h2>
    <p>Bonjour ${client.prenom},</p>
    <p>Votre événement à <strong>${salle.nom}</strong> aura lieu demain !</p>
    
    <div class="info-box">
      <h3>Détails :</h3>
      <p><strong>Date :</strong> ${new Date(reservation.dateDebut).toLocaleDateString('fr-FR')}</p>
      <p><strong>Lieu :</strong> ${salle.adresse.rue}, ${salle.adresse.ville}</p>
      <p><strong>Nombre de personnes :</strong> ${reservation.nombrePersonnes}</p>
    </div>
    
    <h3>Contact du propriétaire :</h3>
    <p><strong>Téléphone :</strong> ${proprietaire.telephone}</p>
    
    <div class="warning-box">
      <p>💡 N'oubliez pas de confirmer l'heure d'arrivée avec le propriétaire.</p>
    </div>
    
    <p>Nous vous souhaitons un excellent événement ! 🎉</p>
  `;

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: client.email,
    subject: `Rappel : Votre événement demain à ${salle.nom}`,
    html: baseTemplate(content)
  });
};

// Email de bienvenue
export const sendWelcomeEmail = async (user) => {
  const content = `
    <h2>Bienvenue sur Salle Fête Tunisie ! 🎉</h2>
    <p>Bonjour ${user.prenom},</p>
    <p>Merci de vous être inscrit sur notre plateforme !</p>
    
    ${user.role === 'client' ? `
      <h3>En tant que client, vous pouvez :</h3>
      <ul>
        <li>Rechercher des salles de fête partout en Tunisie</li>
        <li>Consulter les disponibilités en temps réel</li>
        <li>Réserver en quelques clics</li>
        <li>Laisser des avis après vos événements</li>
      </ul>
    ` : `
      <h3>En tant que propriétaire, vous pouvez :</h3>
      <ul>
        <li>Ajouter vos salles avec photos</li>
        <li>Gérer vos réservations</li>
        <li>Communiquer avec vos clients</li>
        <li>Suivre vos revenus</li>
      </ul>
    `}
    
    <p>Nous sommes ravis de vous compter parmi nous !</p>
  `;

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: user.email,
    subject: 'Bienvenue sur Salle Fête Tunisie ! 🎉',
    html: baseTemplate(content)
  });
};

export default transporter;
