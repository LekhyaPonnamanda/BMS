import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

function PaymentCheckout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { cart, snacks, userPoints, pointsToUse, total, remainingToPay, bookingId } = location.state || {};

  const [paymentMethod, setPaymentMethod] = useState('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [paymentStep, setPaymentStep] = useState('method'); // method, details, processing, success
  const [pointsNotification, setPointsNotification] = useState(null); // {old, new, deducted}
  
  // New state for booking and delivery details
  const [seatNumbers, setSeatNumbers] = useState('Loading...');
  const [showDetails, setShowDetails] = useState(null);
  const [deliveryTiming, setDeliveryTiming] = useState('during-movie'); // delivery timing preference
  const [loadingBookingDetails, setLoadingBookingDetails] = useState(true);
  
  // Card details
  const [cardDetails, setCardDetails] = useState({
    number: '',
    name: '',
    expiry: '',
    cvv: ''
  });

  // 🎫 Fetch booking & show details on component mount
  useEffect(() => {
    console.log('🔍 PaymentCheckout mounted with props:', {
      bookingId,
      cartItems: cart?.length,
      userPoints,
      pointsToUse,
      total,
      remainingToPay
    });
    
    const fetchBookingDetails = async () => {
      try {
        if (!bookingId) {
          console.log('❌ No bookingId provided');
          setLoadingBookingDetails(false);
          return;
        }

        console.log('📡 Fetching booking details for ID:', bookingId);

        // Fetch booking details (includes show info)
        const bookingResponse = await axios.get(`http://localhost:8090/api/bookings/${bookingId}`);
        const bookingData = bookingResponse.data;

        console.log('✅ Booking data received:', bookingData);

        // Try to get seats from delivery API
        try {
          const seatsResponse = await axios.get(`http://localhost:8090/delivery/seats/${bookingId}`);
          setSeatNumbers(seatsResponse.data.seatNumbers || 'N/A');
          console.log('✅ Seat numbers:', seatsResponse.data.seatNumbers);
        } catch (seatErr) {
          console.warn('⚠️ Could not fetch seat numbers from delivery API:', seatErr.message);
          setSeatNumbers('N/A');
        }

        // Extract show details from booking data
        if (bookingData && bookingData.show) {
          const show = bookingData.show;
          console.log('🎬 Show data:', show);

          let movieName = 'N/A';
          let theatreName = 'N/A';
          let showTime = null;
          let duration = 120;

          // Get movie details
          if (show.movie) {
            movieName = show.movie.name || 'N/A';
            duration = show.movie.duration || 120;
            console.log('🎬 Movie:', movieName);
          }

          // Get theatre details
          if (show.theatre) {
            theatreName = show.theatre.name || 'N/A';
            console.log('🏢 Theatre:', theatreName);
          }

          // Get show time
          if (show.showTime) {
            showTime = show.showTime;
            console.log('⏰ Show time:', showTime);
          }

          setShowDetails({
            movieName: movieName,
            theatreName: theatreName,
            showTime: showTime,
            duration: duration
          });

          console.log('✅ Show details set successfully:', { movieName, theatreName, showTime });
        } else {
          console.warn('⚠️ Booking has no show data. Booking:', bookingData);
          setShowDetails({
            movieName: 'N/A',
            theatreName: 'N/A',
            showTime: null,
            duration: 120
          });
        }

        setLoadingBookingDetails(false);
      } catch (err) {
        console.error('❌ Error fetching booking details:', err);
        console.error('Error details:', {
          message: err.message,
          response: err.response?.data,
          status: err.response?.status
        });
        
        setSeatNumbers('N/A');
        setShowDetails({
          movieName: 'N/A',
          theatreName: 'N/A',
          showTime: null,
          duration: 120
        });
        setLoadingBookingDetails(false);
      }
    };

    fetchBookingDetails();
  }, [bookingId]);

  const handleCardChange = (field, value) => {
    if (field === 'number') {
      value = value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim();
    }
    if (field === 'expiry') {
      // Remove all non-digits
      value = value.replace(/\D/g, '');
      // Format as MM/YY (limit to 4 digits)
      if (value.length >= 2) {
        value = value.slice(0, 2) + '/' + value.slice(2, 4);
      }
    }
    if (field === 'cvv') {
      value = value.replace(/\D/g, '').slice(0, 3);
    }
    setCardDetails(prev => ({ ...prev, [field]: value }));
  };

  const validateCardDetails = () => {
    if (!cardDetails.number || cardDetails.number.replace(/\s/g, '').length !== 16) {
      setError('Card number must be 16 digits');
      return false;
    }
    if (!cardDetails.name) {
      setError('Cardholder name is required');
      return false;
    }
    if (!cardDetails.expiry || cardDetails.expiry.length !== 5) {
      setError('Expiration date must be MM/YY');
      return false;
    }
    if (!cardDetails.cvv || cardDetails.cvv.length !== 3) {
      setError('CVV must be 3 digits');
      return false;
    }
    return true;
  };

  // 🎬 Helper function to format show time
  const formatShowTime = (dateTimeString) => {
    if (!dateTimeString) return 'N/A';
    const date = new Date(dateTimeString);
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  // 📍 Helper function to get delivery timing description
  const getDeliveryTimingDescription = () => {
    const timings = {
      'before-movie': '🎬 Before Movie Starts',
      'during-movie': '🍿 During Movie (with break)',
      'after-movie': '🎞️ After Movie Ends'
    };
    return timings[deliveryTiming] || 'During Movie';
  };

  // ⏱️ Calculate delivery window based on show time and timing preference
  const getDeliveryWindow = () => {
    if (!showDetails?.showTime) return '';
    
    const showTime = new Date(showDetails.showTime);
    const duration = showDetails.duration || 120;
    const intervalTime = Math.floor(duration / 2);

    let deliveryStart, deliveryEnd;

    if (deliveryTiming === 'before-movie') {
      deliveryStart = new Date(showTime.getTime() - 15 * 60000); // 15 mins before
      deliveryEnd = new Date(showTime.getTime()); // at show start
    } else if (deliveryTiming === 'during-movie') {
      deliveryStart = new Date(showTime.getTime() + intervalTime * 60000 - 5 * 60000); // 5 mins before interval
      deliveryEnd = new Date(showTime.getTime() + intervalTime * 60000 + 10 * 60000); // 10 mins into interval
    } else if (deliveryTiming === 'after-movie') {
      deliveryStart = new Date(showTime.getTime() + duration * 60000); // after movie ends
      deliveryEnd = new Date(showTime.getTime() + duration * 60000 + 15 * 60000); // +15 mins
    }

    if (deliveryStart && deliveryEnd) {
      return `${formatShowTime(deliveryStart.toString())} - ${formatShowTime(deliveryEnd.toString())}`;
    }
    return '';
  };

  const processPayment = async () => {
    setError(null);
    
    // ✅ Only validate card details if actual payment is required
    if (remainingToPay > 0 && paymentMethod === 'card' && !validateCardDetails()) return;

    setIsProcessing(true);
    setPaymentStep('processing');

    // 💫 INSTANT NAVBAR UPDATE: Deduct points BEFORE payment processing
    // This provides immediate visual feedback to the user
    if (pointsToUse > 0) {
      const newRemainingPoints = Math.max(0, userPoints - pointsToUse);
      console.log('⚡ INSTANT POINTS UPDATE in navbar');
      console.log('🔍 DEBUG: userPoints=' + userPoints + ', pointsToUse=' + pointsToUse + ', newRemaining=' + newRemainingPoints);
      console.log('Points: ' + userPoints + ' → ' + newRemainingPoints);
      
      // 💾 PERSIST to localStorage immediately
      localStorage.setItem(`snackPoints_${user.id}`, JSON.stringify({
        points: newRemainingPoints,
        timestamp: Date.now()
      }));
      console.log('💾 Points saved to localStorage:', newRemainingPoints);
      
      // Update navbar immediately (optimistic UI)
      console.log('📡 About to call updateSnackPointsImmediately with:', newRemainingPoints);
      console.log('   window.updateSnackPointsImmediately exists:', typeof window.updateSnackPointsImmediately);
      if (window.updateSnackPointsImmediately) {
        window.updateSnackPointsImmediately(newRemainingPoints);
        console.log('✅ Navbar update function called!');
      } else {
        console.log('❌ FAILED: window.updateSnackPointsImmediately not defined');
      }
      
      // Dispatch custom event for any listeners (e.g., SnacksOrderingWidget)
      window.dispatchEvent(new CustomEvent('pointsUpdated', { 
        detail: { newPoints: newRemainingPoints, deducted: pointsToUse }
      }));
      console.log('📢 pointsUpdated event dispatched');
      
      // Show points notification
      setPointsNotification({
        old: userPoints,
        new: newRemainingPoints,
        deducted: pointsToUse
      });
    } else {
      console.log('⏭️ Skipping points update: pointsToUse not greater than 0 (pointsToUse=' + pointsToUse + ')');
    }

    try {
      // Simulate payment processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Simulate payment success (99.9% success - very high reliability)
      const isSuccessful = Math.random() > 0.001;

      if (!isSuccessful) {
        throw new Error('Payment declined by bank. Please try again.');
      }

      // Place snack order after successful payment
      let orderResponse = null;
      try {
        const response = await axios.post('http://localhost:8090/snacks/order', {
          userId: user.id,
          bookingId,
          items: cart,
          pointsToUse,
          seatNumbers: seatNumbers,
          deliveryTiming: deliveryTiming,
          deliveryWindow: getDeliveryWindow()
        });
        orderResponse = response.data;
        console.log('✅ Order placed successfully:', orderResponse);
        console.log('📊 Remaining points from backend:', orderResponse.remainingPoints);
      } catch (orderErr) {
        // If backend fails, create a demo response for demo purposes
        console.warn('Backend order failed, using demo response:', orderErr.message);
        
        // Create dummy order response for demo mode
        orderResponse = {
          id: Math.floor(Math.random() * 10000),
          userId: user.id,
          bookingId: bookingId,
          totalAmount: total,
          pointsUsed: pointsToUse,
          moneyPaid: remainingToPay,
          orderTime: new Date().toISOString(),
          message: 'Order placed successfully (Demo Mode)',
          remainingPoints: Math.max(0, userPoints - pointsToUse)
        };
      }

      // Store order details for display
      const orderDataToDisplay = orderResponse;
      
      // ULTRA-FAST UI UPDATE: Calculate new points immediately
      const newRemainingPoints = orderResponse.remainingPoints !== undefined ? 
        orderResponse.remainingPoints : Math.max(0, userPoints - pointsToUse);
      
      const updateStartTime = performance.now();
      console.log('💾 Order placed! Points used: ' + pointsToUse + ', New balance: ' + newRemainingPoints);
      
      // SYNCHRONOUS Update 1: Update global navbar points (< 1ms)
      if (pointsToUse > 0 && window.updateSnackPointsImmediately) {
        window.updateSnackPointsImmediately(newRemainingPoints);
      }
      
      // SYNCHRONOUS Update 2: Set notification before showing success screen
      if (pointsToUse > 0) {
        setPointsNotification({
          old: userPoints,
          new: newRemainingPoints,
          deducted: pointsToUse
        });
      }
      
      // SYNCHRONOUS Update 3: Show success screen with updated state
      setPaymentStep('success');
      
      const updateEndTime = performance.now();
      console.log('⚡ Total UI update time: ' + (updateEndTime - updateStartTime).toFixed(2) + 'ms');
      
      // NOTE: Do NOT refresh from backend here!
      // The backend endpoint returns EARNED points, not REMAINING points after deductions
      // Points are already persisted to localStorage by updateSnackPointsImmediately()
      // Calling refreshSnackPoints() would restore the original earned points, losing the deductions
      
      // Navigate to order success after 3 seconds
      setTimeout(() => {
        navigate('/order-success', { 
          state: { 
            orderData: orderDataToDisplay,
            orderDetails: {
              items: cart,
              snacks: snacks,
              total: total,
              pointsUsed: orderResponse.pointsUsed || pointsToUse,
              moneyPaid: orderResponse.moneyPaid || remainingToPay
            }
          } 
        });
      }, 3000);
    } catch (paymentErr) {
      // Payment simulation failed
      console.error('❌ Payment failed:', paymentErr.message);
      // NOTE: Points are NOT reverted - they stay deducted even if payment fails
      // Points will only be restored by the backend if order is cancelled
      
      setError(paymentErr.message || 'Payment processing failed. Please try again.');
      setPaymentStep('method');
      setIsProcessing(false);
    }
  };

  if (!location.state) {
    return (
      <div className="container mt-5 text-center">
        <p>No cart found. Please start shopping.</p>
        <button className="btn btn-primary" onClick={() => navigate('/snacks')}>
          Back to Snacks
        </button>
      </div>
    );
  }

  // Validate that all booking details are filled
  const validateBookingDetails = () => {
    // Check movie name - reject empty or N/A
    if (!showDetails?.movieName || showDetails.movieName.trim() === '' || showDetails.movieName === 'N/A') {
      setError('🎬 Movie name is required. Please select a valid movie.');
      return false;
    }
    // Check theatre name - reject empty or N/A
    if (!showDetails?.theatreName || showDetails.theatreName.trim() === '' || showDetails.theatreName === 'N/A') {
      setError('📍 Theatre location is required. Please select a valid theatre.');
      return false;
    }
    // Check show time - reject empty or N/A or invalid
    if (!showDetails?.showTime || showDetails.showTime.trim() === '' || showDetails.showTime === 'N/A') {
      setError('⏰ Show time is required. Please select a valid show time.');
      return false;
    }
    return true;
  };

  return (
    <div className="container mt-5 mb-5">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          {/* Header */}
          <div className="mb-4">
            <h2>💳 Secure Checkout</h2>
            <p className="text-muted">Complete your payment to confirm your order</p>
          </div>

          {/* Payment Steps Indicator */}
          <div className="mb-4">
            <div className="d-flex justify-content-between mb-3">
              <div className={`step ${paymentStep !== 'method' ? 'completed' : 'active'}`}>
                <div className="step-number">1</div>
                <div className="step-label">Payment Method</div>
              </div>
              <div className={`step ${paymentStep === 'success' ? 'completed' : paymentStep === 'processing' ? 'active' : ''}`}>
                <div className="step-number">2</div>
                <div className="step-label">Processing</div>
              </div>
              <div className={`step ${paymentStep === 'success' ? 'completed' : ''}`}>
                <div className="step-number">3</div>
                <div className="step-label">Confirmation</div>
              </div>
            </div>
            <div className="progress" style={{ height: '4px' }}>
              <div
                className="progress-bar bg-success"
                style={{ width: paymentStep === 'method' ? '33%' : paymentStep === 'processing' ? '66%' : '100%' }}
              ></div>
            </div>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="alert alert-danger alert-dismissible fade show" role="alert">
              {error}
              <button type="button" className="btn-close" onClick={() => setError(null)}></button>
            </div>
          )}

          {/* Processing State */}
          {paymentStep === 'processing' && (
            <div className="card shadow-sm mb-4">
              <div className="card-body text-center p-5">
                <div className="spinner-border text-success mb-3" role="status">
                  <span className="visually-hidden">Processing...</span>
                </div>
                <h5>Processing Your Payment</h5>
                <p className="text-muted">Please wait while we secure your payment...</p>
                <small className="text-muted d-block mt-3">Do not close this window</small>
              </div>
            </div>
          )}

          {/* Success State */}
          {paymentStep === 'success' && (
            <>
              <div className="card shadow-sm mb-4 border-success">
                <div className="card-body text-center p-5">
                  <div style={{ fontSize: '80px', marginBottom: '20px' }}>✅</div>
                  <h4 className="text-success mb-2">Payment Successful!</h4>
                  <p className="text-muted mb-3">Your order has been confirmed.</p>
                  {pointsNotification && (
                    <div className="alert alert-info mt-3 mb-3">
                      <strong>🪙 Cine-Milestone Points Updated!</strong>
                      <br />
                      <small>
                        <span className="text-danger">-{pointsNotification.deducted} points</span> used in this order
                        <br />
                        Balance: <span className="text-success">{pointsNotification.new} points</span> remaining
                      </small>
                    </div>
                  )}
                  <p className="small text-muted">Redirecting to order details...</p>
                </div>
              </div>
            </>
          )}

          {/* Payment Method Selection */}
          {paymentStep === 'method' && (
            <>
              {/* Booking & Delivery Details */}
              <div className="card shadow-sm mb-4" style={{ borderLeft: '4px solid #667eea' }}>
                <div className="card-header bg-light">
                  <h5 className="mb-0">🎫 Booking & Delivery Details</h5>
                </div>
                <div className="card-body">
                  {loadingBookingDetails ? (
                    <p className="text-muted mb-0">Loading booking details...</p>
                  ) : (
                    <>
                      {/* Booking Information - Editable Fields */}
                      <div className="row mb-3">
                        <div className="col-md-6">
                          <div className="mb-3">
                            <label className="form-label fw-bold">🎬 Movie Name <span className="text-danger">*</span></label>
                            <input
                              type="text"
                              className={`form-control ${!showDetails?.movieName || showDetails.movieName.trim() === '' || showDetails.movieName === 'N/A' ? 'border-danger' : ''}`}
                              required
                              value={showDetails?.movieName || ''}
                              onChange={(e) => setShowDetails({...showDetails, movieName: e.target.value})}
                              placeholder="Enter movie name"
                              style={{backgroundColor: '#f8f9fa'}}
                            />
                            {showDetails?.movieName && showDetails.movieName.trim() !== '' && showDetails.movieName !== 'N/A' && (
                              <small className="text-success d-block mt-1">✓ Movie set</small>
                            )}
                            {(!showDetails?.movieName || showDetails.movieName.trim() === '' || showDetails.movieName === 'N/A') && error?.includes('Movie') && (
                              <small className="text-danger d-block mt-1">❌ Movie name is required. Please select a valid movie.</small>
                            )}
                          </div>
                        </div>
                        <div className="col-md-6">
                          <div className="mb-3">
                            <label className="form-label fw-bold">📍 Theatre Location <span className="text-danger">*</span></label>
                            <input
                              type="text"
                              className={`form-control ${!showDetails?.theatreName || showDetails.theatreName.trim() === '' || showDetails.theatreName === 'N/A' ? 'border-danger' : ''}`}
                              required
                              value={showDetails?.theatreName || ''}
                              onChange={(e) => setShowDetails({...showDetails, theatreName: e.target.value})}
                              placeholder="Enter theatre location"
                              style={{backgroundColor: '#f8f9fa'}}
                            />
                            {showDetails?.theatreName && showDetails.theatreName.trim() !== '' && showDetails.theatreName !== 'N/A' && (
                              <small className="text-success d-block mt-1">✓ Location set</small>
                            )}
                            {(!showDetails?.theatreName || showDetails.theatreName.trim() === '' || showDetails.theatreName === 'N/A') && error?.includes('Theatre') && (
                              <small className="text-danger d-block mt-1">❌ Theatre location is required. Please select a valid theatre.</small>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Show Time Field - Dropdown with predefined times */}
                      <div className="row mb-3">
                        <div className="col-md-6">
                          <div className="mb-3">
                            <label className="form-label fw-bold">⏰ Show Time <span className="text-danger">*</span></label>
                            <select
                              className={`form-control ${!showDetails?.showTime || showDetails.showTime === '' || showDetails.showTime === 'N/A' ? 'border-danger' : ''}`}
                              required
                              value={showDetails?.showTime || ''}
                              onChange={(e) => setShowDetails({...showDetails, showTime: e.target.value})}
                              style={{backgroundColor: '#f8f9fa'}}
                            >
                              <option value="">-- Select Show Time --</option>
                              <option value="09:30">9:30 AM</option>
                              <option value="12:30">12:30 PM</option>
                              <option value="16:30">4:30 PM</option>
                              <option value="20:30">8:30 PM</option>
                              <option value="23:30">11:30 PM</option>
                            </select>
                            {showDetails?.showTime && showDetails.showTime !== '' && showDetails.showTime !== 'N/A' && (
                              <small className="text-success d-block mt-1">
                                ✓ Time set: {showDetails.showTime}
                              </small>
                            )}
                            {(!showDetails?.showTime || showDetails.showTime === '' || showDetails.showTime === 'N/A') && error?.includes('Show') && (
                              <small className="text-danger d-block mt-1">❌ Show time is required. Please select a valid time.</small>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Seats Information */}
                      <div className="mb-3 p-3 bg-light rounded-3">
                        <label className="form-label fw-bold">🪑 Your Seats</label>
                        <div style={{
                          fontSize: '1.3rem',
                          fontWeight: 'bold',
                          color: '#667eea',
                          letterSpacing: '2px'
                        }}>
                          {seatNumbers}
                        </div>
                        <small className="text-muted d-block mt-2">Snacks will be delivered to these seats</small>
                      </div>

                      {/* Delivery Timing Selection */}
                      <div className="mb-3">
                        <label className="form-label fw-bold">📦 When Should We Deliver?</label>
                        <div className="delivery-timing-options">
                          <div className="form-check mb-3 p-3 border rounded cursor-pointer" style={{ cursor: 'pointer' }}>
                            <input
                              className="form-check-input"
                              type="radio"
                              name="deliveryTiming"
                              id="before-movie"
                              value="before-movie"
                              checked={deliveryTiming === 'before-movie'}
                              onChange={(e) => setDeliveryTiming(e.target.value)}
                            />
                            <label className="form-check-label" htmlFor="before-movie">
                              <strong>🎬 Before Movie Starts</strong>
                              <br />
                              <small className="text-muted">Get snacks ready before the movie begins</small>
                            </label>
                          </div>

                          <div className="form-check mb-3 p-3 border rounded cursor-pointer" style={{ cursor: 'pointer' }}>
                            <input
                              className="form-check-input"
                              type="radio"
                              name="deliveryTiming"
                              id="during-movie"
                              value="during-movie"
                              checked={deliveryTiming === 'during-movie'}
                              onChange={(e) => setDeliveryTiming(e.target.value)}
                            />
                            <label className="form-check-label" htmlFor="during-movie">
                              <strong>🍿 During Movie Break (Most Popular)</strong>
                              <br />
                              <small className="text-muted">Snacks delivered during the interval</small>
                            </label>
                          </div>

                          <div className="form-check p-3 border rounded cursor-pointer" style={{ cursor: 'pointer' }}>
                            <input
                              className="form-check-input"
                              type="radio"
                              name="deliveryTiming"
                              id="after-movie"
                              value="after-movie"
                              checked={deliveryTiming === 'after-movie'}
                              onChange={(e) => setDeliveryTiming(e.target.value)}
                            />
                            <label className="form-check-label" htmlFor="after-movie">
                              <strong>🎞️ After Movie Ends</strong>
                              <br />
                              <small className="text-muted">Delivered after the movie finishes</small>
                            </label>
                          </div>
                        </div>
                        
                        {/* Delivery Time Window */}
                        {getDeliveryWindow() && (
                          <div className="alert alert-info mt-3 mb-0">
                            <strong>⏱️ Expected Delivery Time:</strong> {getDeliveryWindow()}
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Order Summary */}
              <div className="card shadow-sm mb-4">
                <div className="card-header bg-light">
                  <h5 className="mb-0">📦 Order Summary</h5>
                </div>
                <div className="card-body">
                  <div className="d-flex justify-content-between mb-2">
                    <span>Snacks Total:</span>
                    <strong>₹{total}</strong>
                  </div>
                  {pointsToUse > 0 && (
                    <div className="d-flex justify-content-between mb-2 text-success">
                      <span>Points Used:</span>
                      <strong>- ₹{pointsToUse}</strong>
                    </div>
                  )}
                  <hr />
                  <div className="d-flex justify-content-between">
                    <h6>Amount to Pay:</h6>
                    <h5 className="text-danger">₹{remainingToPay}</h5>
                  </div>

                  {/* ✅ NEW: Show message if points cover everything */}
                  {remainingToPay === 0 && (
                    <div className="alert alert-success mb-0 mt-3">
                      <div style={{ fontSize: '1.3rem', marginBottom: '10px' }}>✅</div>
                      <strong>Great News!</strong>
                      <p className="mb-0 mt-2">Your Cine-Milestone points are sufficient to cover the entire order. No additional payment required!</p>
                    </div>
                  )}
                </div>
              </div>

              {/* ✅ NEW: Only show payment methods if payment is needed */}
              {remainingToPay > 0 && (
              <>
              {/* Payment Methods */}
              <div className="card shadow-sm mb-4">
                <div className="card-header bg-light">
                  <h5 className="mb-0">💳 Payment Method</h5>
                </div>
                <div className="card-body">
                  <div className="form-check mb-3 p-3 border rounded cursor-pointer" style={{ cursor: 'pointer' }}>
                    <input
                      className="form-check-input"
                      type="radio"
                      name="payment"
                      id="card"
                      value="card"
                      checked={paymentMethod === 'card'}
                      onChange={e => setPaymentMethod(e.target.value)}
                    />
                    <label className="form-check-label" htmlFor="card">
                      <strong>💳 Credit / Debit Card</strong> (Visa, MasterCard, RuPay)
                    </label>
                  </div>

                  <div className="form-check mb-3 p-3 border rounded cursor-pointer" style={{ cursor: 'pointer' }}>
                    <input
                      className="form-check-input"
                      type="radio"
                      name="payment"
                      id="upi"
                      value="upi"
                      checked={paymentMethod === 'upi'}
                      onChange={e => setPaymentMethod(e.target.value)}
                    />
                    <label className="form-check-label" htmlFor="upi">
                      <strong>📱 UPI</strong> (Google Pay, PhonePe, Paytm)
                    </label>
                  </div>

                  <div className="form-check p-3 border rounded cursor-pointer" style={{ cursor: 'pointer' }}>
                    <input
                      className="form-check-input"
                      type="radio"
                      name="payment"
                      id="wallet"
                      value="wallet"
                      checked={paymentMethod === 'wallet'}
                      onChange={e => setPaymentMethod(e.target.value)}
                    />
                    <label className="form-check-label" htmlFor="wallet">
                      <strong>💰 Wallet</strong> (PayPal, Amazon Pay)
                    </label>
                  </div>
                </div>
              </div>

              {/* Card Details (Only show for card method) */}
              {paymentMethod === 'card' && (
                <div className="card shadow-sm mb-4">
                  <div className="card-header bg-light">
                    <h5 className="mb-0">💳 Card Details</h5>
                  </div>
                  <div className="card-body">
                    <div className="mb-3">
                      <label className="form-label">Card Number</label>
                      <input
                        type="text"
                        className="form-control form-control-lg"
                        placeholder="1234 5678 9012 3456"
                        value={cardDetails.number}
                        onChange={e => handleCardChange('number', e.target.value)}
                        maxLength="19"
                        disabled={isProcessing}
                      />
                      <small className="text-muted">For demo, use any 16-digit number</small>
                    </div>

                    <div className="mb-3">
                      <label className="form-label">Cardholder Name</label>
                      <input
                        type="text"
                        className="form-control form-control-lg"
                        placeholder="John Doe"
                        value={cardDetails.name}
                        onChange={e => handleCardChange('name', e.target.value)}
                        disabled={isProcessing}
                      />
                    </div>

                    <div className="row mb-3">
                      <div className="col-md-6">
                        <label className="form-label">Expiration (MM/YY)</label>
                        <input
                          type="text"
                          className="form-control form-control-lg"
                          placeholder="12/25"
                          value={cardDetails.expiry}
                          onChange={e => handleCardChange('expiry', e.target.value)}
                          maxLength="5"
                          disabled={isProcessing}
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">CVV</label>
                        <input
                          type="password"
                          className="form-control form-control-lg"
                          placeholder="123"
                          value={cardDetails.cvv}
                          onChange={e => handleCardChange('cvv', e.target.value)}
                          maxLength="3"
                          disabled={isProcessing}
                        />
                      </div>
                    </div>

                    <div className="form-check mb-3">
                      <input className="form-check-input" type="checkbox" id="saveCard" />
                      <label className="form-check-label" htmlFor="saveCard">
                        Save this card for future transactions
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* Security Info */}
              <div className="alert alert-info mb-4">
                <strong>🔒 Your Payment is Secure</strong>
                <p className="mb-0 small mt-2">Your payment information is encrypted and secure. We never store your complete card details.</p>
              </div>
              </>
              )}

              {/* Action Buttons */}
              <div className="d-flex gap-2 mb-5">
                <button
                  className="btn btn-outline-secondary btn-lg flex-grow-1"
                  onClick={() => navigate(-1)}
                  disabled={isProcessing}
                >
                  ← Back to Cart
                </button>
                <button
                  className="btn btn-success btn-lg flex-grow-1"
                  onClick={() => {
                    // Validate booking details first
                    if (!validateBookingDetails()) {
                      console.error('❌ Booking details validation failed');
                      return;
                    }
                    // Proceed to payment
                    processPayment();
                  }}
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Processing...
                    </>
                  ) : remainingToPay === 0 ? (
                    '✅ Confirm Order (Points Only)'
                  ) : (
                    `💳 Pay ₹${remainingToPay}`
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <style>{`
        .step {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          position: relative;
          flex: 1;
        }

        .step.active .step-number {
          background-color: #0d6efd;
          color: white;
        }

        .step.completed .step-number {
          background-color: #28a745;
          color: white;
        }

        .step-number {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          border: 2px solid #dee2e6;
          background-color: #f8f9fa;
        }

        .step-label {
          font-size: 12px;
          text-align: center;
          color: #666;
        }

        .cursor-pointer {
          cursor: pointer;
        }

        .cursor-pointer:hover {
          background-color: #f8f9fa;
        }
      `}</style>
    </div>
  );
}

export default PaymentCheckout;
