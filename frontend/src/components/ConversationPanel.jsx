import React from 'react';

const ConversationPanel = ({ messages, conversationState, weatherInfo }) => {
  return (
    <div className="conversation-panel">
      <div className="messages-container">
        {messages.map((msg, index) => (
          <div key={index} className={`message ${msg.role}`}>
            <div className="message-content">
              <strong>{msg.role === 'user' ? 'You' : 'Agent'}:</strong>
              <span>{msg.content}</span>
            </div>
          </div>
        ))}
      </div>

      {Object.keys(conversationState).length > 0 && (
        <div className="booking-summary">
          <h3>Booking Details</h3>
          <div className="booking-details">
            {conversationState.customerName && (
              <div className="detail-item">
                <span className="label">Name:</span>
                <span className="value">{conversationState.customerName}</span>
              </div>
            )}
            {conversationState.numberOfGuests && (
              <div className="detail-item">
                <span className="label">Guests:</span>
                <span className="value">{conversationState.numberOfGuests}</span>
              </div>
            )}
            {conversationState.bookingDate && (
              <div className="detail-item">
                <span className="label">Date:</span>
                <span className="value">{conversationState.bookingDate}</span>
              </div>
            )}
            {conversationState.bookingTime && (
              <div className="detail-item">
                <span className="label">Time:</span>
                <span className="value">{conversationState.bookingTime}</span>
              </div>
            )}
            {conversationState.cuisinePreference && (
              <div className="detail-item">
                <span className="label">Cuisine:</span>
                <span className="value">{conversationState.cuisinePreference}</span>
              </div>
            )}
            {conversationState.seatingPreference && (
              <div className="detail-item">
                <span className="label">Seating:</span>
                <span className="value">{conversationState.seatingPreference}</span>
              </div>
            )}
            {conversationState.specialRequests && (
              <div className="detail-item">
                <span className="label">Special Requests:</span>
                <span className="value">{conversationState.specialRequests}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {weatherInfo && (
        <div className="weather-info">
          <h3>Weather Information</h3>
          <div className="weather-details">
            <p>Temperature: {weatherInfo.temperature}°C</p>
            <p>Condition: {weatherInfo.condition}</p>
            <p>Description: {weatherInfo.description}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConversationPanel;
