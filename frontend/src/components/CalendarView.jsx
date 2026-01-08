import { useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import frLocale from '@fullcalendar/core/locales/fr';

const CalendarView = ({ reservations, onEventClick }) => {
  const [showModal, setShowModal] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState(null);

  // Transformer les réservations en événements FullCalendar
  const events = reservations.map(reservation => {
    let backgroundColor, borderColor;
    
    switch(reservation.statut) {
      case 'en_attente':
        backgroundColor = '#FEF3C7';
        borderColor = '#F59E0B';
        break;
      case 'confirmee':
        backgroundColor = '#D1FAE5';
        borderColor = '#10B981';
        break;
      case 'annulee':
        backgroundColor = '#FEE2E2';
        borderColor = '#EF4444';
        break;
      case 'terminee':
        backgroundColor = '#E5E7EB';
        borderColor = '#6B7280';
        break;
      default:
        backgroundColor = '#E0E7FF';
        borderColor = '#6366F1';
    }

    return {
      id: reservation._id,
      title: `${reservation.salle?.nom || 'Salle'} - ${reservation.client?.prenom} ${reservation.client?.nom}`,
      start: reservation.dateDebut,
      end: reservation.dateFin,
      backgroundColor,
      borderColor,
      textColor: '#1F2937',
      extendedProps: {
        reservation: reservation
      }
    };
  });

  const handleEventClick = (info) => {
    const reservation = info.event.extendedProps.reservation;
    setSelectedReservation(reservation);
    setShowModal(true);
  };

  const getStatutLabel = (statut) => {
    const labels = {
      'en_attente': 'En attente',
      'confirmee': 'Confirmée',
      'annulee': 'Annulée',
      'terminee': 'Terminée'
    };
    return labels[statut] || statut;
  };

  const getStatutColor = (statut) => {
    const colors = {
      'en_attente': 'bg-yellow-100 text-yellow-800',
      'confirmee': 'bg-green-100 text-green-800',
      'annulee': 'bg-red-100 text-red-800',
      'terminee': 'bg-gray-100 text-gray-800'
    };
    return colors[statut] || 'bg-blue-100 text-blue-800';
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-4">Calendrier des réservations</h3>
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 rounded" style={{backgroundColor: '#FEF3C7', border: '2px solid #F59E0B'}}></div>
            <span className="text-sm text-gray-700">En attente</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 rounded" style={{backgroundColor: '#D1FAE5', border: '2px solid #10B981'}}></div>
            <span className="text-sm text-gray-700">Confirmée</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 rounded" style={{backgroundColor: '#FEE2E2', border: '2px solid #EF4444'}}></div>
            <span className="text-sm text-gray-700">Annulée</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 rounded" style={{backgroundColor: '#E5E7EB', border: '2px solid #6B7280'}}></div>
            <span className="text-sm text-gray-700">Terminée</span>
          </div>
        </div>
      </div>

      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        locale={frLocale}
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek,timeGridDay'
        }}
        buttonText={{
          today: "Aujourd'hui",
          month: 'Mois',
          week: 'Semaine',
          day: 'Jour'
        }}
        events={events}
        eventClick={handleEventClick}
        height="auto"
        slotMinTime="08:00:00"
        slotMaxTime="22:00:00"
        allDaySlot={true}
        weekends={true}
        eventTimeFormat={{
          hour: '2-digit',
          minute: '2-digit',
          hour12: false
        }}
      />

      {/* Modal détails réservation */}
      {showModal && selectedReservation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-2xl font-bold text-gray-900">
                  Détails de la réservation
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>

              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatutColor(selectedReservation.statut)}`}>
                    {getStatutLabel(selectedReservation.statut)}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Salle</p>
                    <p className="font-semibold text-lg">{selectedReservation.salle?.nom}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Client</p>
                    <p className="font-semibold">{selectedReservation.client?.prenom} {selectedReservation.client?.nom}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Date début</p>
                    <p className="font-semibold">{new Date(selectedReservation.dateDebut).toLocaleDateString('fr-FR', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Date fin</p>
                    <p className="font-semibold">{new Date(selectedReservation.dateFin).toLocaleDateString('fr-FR', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Nombre de personnes</p>
                    <p className="font-semibold">{selectedReservation.nombrePersonnes}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Type de fête</p>
                    <p className="font-semibold">{selectedReservation.typeFete}</p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-gray-600">Prix total</p>
                  <p className="text-2xl font-bold text-primary-600">{selectedReservation.prixTotal} DT</p>
                </div>

                {selectedReservation.commentaire && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 mb-2">Commentaire</p>
                    <p className="text-gray-800">{selectedReservation.commentaire}</p>
                  </div>
                )}

                <div>
                  <p className="text-sm text-gray-600">Contact</p>
                  <p className="font-semibold">{selectedReservation.client?.telephone}</p>
                  <p className="text-sm text-gray-600">{selectedReservation.client?.email}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-600">Paiement</p>
                  <p className={`font-semibold ${
                    selectedReservation.paiement?.statut === 'paye' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {selectedReservation.paiement?.statut === 'paye' ? 'Payé' : 'Non payé'}
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <button
                  onClick={() => setShowModal(false)}
                  className="w-full btn-secondary"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarView;
