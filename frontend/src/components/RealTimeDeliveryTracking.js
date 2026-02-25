import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/DeliveryTracking.css';

function RealTimeDeliveryTracking({ orderId, autoRefresh = true }) {
  const [tracking, setTracking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshInterval, setRefreshInterval] = useState(null);

  const deliveryStatusConfig = {
    PENDING: { icon: '⏳', color: '#ffc107', title: 'Order Placed' },
    ASSIGNED: { icon: '👤', color: '#17a2b8', title: 'Delivery Person Assigned' },
    IN_TRANSIT: { icon: '🚶', color: '#fd7e14', title: 'On the Way' },
    DELIVERED: { icon: '✅', color: '#28a745', title: 'Delivered' },
    CANCELLED: { icon: '❌', color: '#6c757d', title: 'Cancelled' },
    FAILED: { icon: '⚠️', color: '#dc3545', title: 'Failed' }
  };

  useEffect(() => {
    fetchTrackingInfo();

    if (autoRefresh && tracking?.deliveryStatus !== 'DELIVERED') {
      const interval = setInterval(() => {
        fetchTrackingInfo();
      }, 5000); // Refresh every 5 seconds
      setRefreshInterval(interval);

      return () => clearInterval(interval);
    }
  }, [orderId, autoRefresh]);

  const fetchTrackingInfo = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:8090/delivery/track/${orderId}`);
      setTracking(response.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching tracking info:', err);
      setError('Unable to fetch tracking information');
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (dateTime) => {
    if (!dateTime) return 'N/A';
    const date = new Date(dateTime);
    return date.toLocaleString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      day: 'numeric',
      month: 'short'
    });
  };

  const getStatusProgress = () => {
    const statuses = ['PENDING', 'ASSIGNED', 'IN_TRANSIT', 'DELIVERED'];
    const currentIndex = statuses.indexOf(tracking?.deliveryStatus);
    return currentIndex >= 0 ? ((currentIndex + 1) / statuses.length) * 100 : 0;
  };

  if (loading && !tracking) {
    return <div className="tracking-container loading">Loading tracking information...</div>;
  }

  if (error && !tracking) {
    return <div className="tracking-container error">{error}</div>;
  }

  const statusConfig = deliveryStatusConfig[tracking?.deliveryStatus] || deliveryStatusConfig.PENDING;

  return (
    <div className="tracking-container">
      <div className="tracking-card">
        <div className="tracking-header">
          <h4>{statusConfig.icon} {statusConfig.title}</h4>
          <button 
            className="refresh-btn" 
            onClick={fetchTrackingInfo}
            title="Refresh tracking info"
          >
            🔄
          </button>
        </div>

        {/* Order Details */}
        <div className="order-info">
          <div className="info-row">
            <span className="label">Order ID:</span>
            <span className="value">#{tracking?.orderId}</span>
          </div>
          <div className="info-row">
            <span className="label">Your Seats:</span>
            <span className="value seat-highlight">{tracking?.seatNumbers}</span>
          </div>
          <div className="info-row">
            <span className="label">Movie:</span>
            <span className="value">{tracking?.movieName} - {tracking?.theatreName}</span>
          </div>
          <div className="info-row">
            <span className="label">Show Time:</span>
            <span className="value">{formatDateTime(tracking?.showTime)}</span>
          </div>
          
          {/* 📽️ Delivery Timing Info */}
          {tracking?.deliveryTimingPreference && (
            <>
              <div className="info-row">
                <span className="label">📽️ Delivery Preference:</span>
                <span className="value">
                  {tracking.deliveryTimingPreference === 'before-movie' && '🎬 Before Movie Starts'}
                  {tracking.deliveryTimingPreference === 'during-movie' && '🍿 During Movie Break'}
                  {tracking.deliveryTimingPreference === 'after-movie' && '🎞️ After Movie Ends'}
                </span>
              </div>
              {tracking?.deliveryWindow && (
                <div className="info-row">
                  <span className="label">⏱️ Expected Time Window:</span>
                  <span className="value" style={{ color: '#fd7e14', fontWeight: '600' }}>{tracking.deliveryWindow}</span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Status Timeline */}
        <div className="status-timeline">
          <div className="progress-bar-container">
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ 
                  width: `${getStatusProgress()}%`,
                  backgroundColor: statusConfig.color
                }}
              />
            </div>
          </div>

          {/* Status Indicators */}
          <div className="status-indicators">
            <div className={`status-indicator ${tracking?.deliveryStatus === 'PENDING' ? 'active' : ''}`}>
              <div className="indicator-dot">⏳</div>
              <span>Placed</span>
            </div>
            <div className={`status-indicator ${tracking?.deliveryStatus === 'ASSIGNED' ? 'active' : ''}`}>
              <div className="indicator-dot">👤</div>
              <span>Assigned</span>
            </div>
            <div className={`status-indicator ${tracking?.deliveryStatus === 'IN_TRANSIT' ? 'active' : ''}`}>
              <div className="indicator-dot">🚶</div>
              <span>Transit</span>
            </div>
            <div className={`status-indicator ${tracking?.deliveryStatus === 'DELIVERED' ? 'active' : ''}`}>
              <div className="indicator-dot">✅</div>
              <span>Delivered</span>
            </div>
          </div>
        </div>

        {/* Delivery Personnel Info */}
        {tracking?.deliveryPersonName && (
          <div className="delivery-personnel">
            <h5>👤 Your Delivery Person</h5>
            <div className="personnel-card">
              <p><strong>Name:</strong> {tracking.deliveryPersonName}</p>
              <p><strong>Phone:</strong> <a href={`tel:${tracking.deliveryPersonPhone}`}>{tracking.deliveryPersonPhone}</a></p>
              <p className="status-note">{statusConfig.title}</p>
            </div>
          </div>
        )}

        {/* Timing Information */}
        <div className="timing-info">
          <div className="timing-row">
            <span className="label">📦 Order Time:</span>
            <span className="value">{formatDateTime(tracking?.orderTime)}</span>
          </div>
          {tracking?.estimatedDeliveryTime && (
            <div className="timing-row">
              <span className="label">⏱️ Estimated Delivery:</span>
              <span className="value highlight">{formatDateTime(tracking?.estimatedDeliveryTime)}</span>
            </div>
          )}
          {tracking?.actualDeliveryTime && (
            <div className="timing-row">
              <span className="label">✅ Delivered:</span>
              <span className="value success">{formatDateTime(tracking?.actualDeliveryTime)}</span>
            </div>
          )}
        </div>

        {/* Order Items */}
        {tracking?.items && tracking.items.length > 0 && (
          <div className="order-items">
            <h5>🍿 Order Items</h5>
            <ul className="items-list">
              {tracking.items.map((item, idx) => (
                <li key={idx} className="item-row">
                  <span>{item.snackName}</span>
                  <span className="qty">x{item.quantity}</span>
                  <span className="price">Rs. {item.price * item.quantity}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Amount Breakdown */}
        <div className="amount-breakdown">
          <div className="breakdown-row">
            <span>Total Amount:</span>
            <span className="amount">Rs. {tracking?.totalAmount}</span>
          </div>
          <div className="breakdown-row">
            <span>Points Used:</span>
             <span className="amount">{tracking?.pointsUsed} pts</span>
          </div>
          <div className="breakdown-row">
            <span>Cash Paid:</span>
            <span className="amount">Rs. {tracking?.moneyPaid}</span>
          </div>
        </div>

        {/* Notes */}
        {tracking?.deliveryNotes && (
          <div className="delivery-notes">
            <p><strong>Notes:</strong> {tracking.deliveryNotes}</p>
          </div>
        )}

        {/* Delivery Complete Message */}
        {tracking?.deliveryStatus === 'DELIVERED' && (
          <div className="success-message">
            <h5>🎉 Enjoy Your Snacks!</h5>
            <p>Your order has been successfully delivered. We hope you enjoy! 🍿🥤🍕</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default RealTimeDeliveryTracking;
