import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import '../styles/SnacksOrdering.css';

function SnacksOrderingWidget({ bookingId, showId, theatreId, onOrderPlaced }) {
  const { user } = useAuth();
  const [snacks, setSnacks] = useState([]);
  const [cart, setCart] = useState([]);
  const [userPoints, setUserPoints] = useState(0);
  const [seatNumbers, setSeatNumbers] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('both'); // 'both', 'points', 'money'
  const [pointsToUse, setPointsToUse] = useState(0);
  const [showOrderSummary, setShowOrderSummary] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    fetchSnacksAndInfo();
    
    // Listen for storage changes (when points are updated from other components)
    const handleStorageChange = (e) => {
      if (e.key === `snackPoints_${user?.id}`) {
        console.log('🔄 Points updated in storage, refreshing widget');
        fetchSnacksAndInfo();
      }
    };
    
    // Also listen for custom update events
    const handlePointsUpdate = () => {
      console.log('🔄 Custom points update event received');
      fetchSnacksAndInfo();
    };
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('pointsUpdated', handlePointsUpdate);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('pointsUpdated', handlePointsUpdate);
    };
  }, [bookingId, user?.id]);

  const fetchSnacksAndInfo = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch available snacks
      const snacksRes = await axios.get('http://localhost:8090/snacks/menu');
      setSnacks(snacksRes.data || []);

      // Fetch user points - prioritize localStorage (has deductions) over backend
      if (user?.id) {
        let pointsToUse = 0;
        
        // First try to get remaining points from localStorage (includes deductions)
        const cached = localStorage.getItem(`snackPoints_${user.id}`);
        
        if (cached) {
          try {
            const cachedData = JSON.parse(cached);
            pointsToUse = cachedData.points || 0;
            console.log('📦 Using REMAINING points from localStorage:', pointsToUse);
            setUserPoints(pointsToUse);
          } catch (e) {
            console.error('Error parsing cached points:', e);
            // Fall through to backend fetch
          }
        }
        
        // If no cached value, fetch from backend (first time user or no cache)
        if (pointsToUse === 0) {
          try {
            const pointsRes = await axios.get(`http://localhost:8090/api/rewards/points/${user.id}`);
            pointsToUse = pointsRes.data || 0;
            console.log('✅ No cache found. Fetched points from backend:', pointsToUse);
            setUserPoints(pointsToUse);
          } catch (err) {
            console.error('❌ Error fetching points from backend:', err);
          }
        }
      }

      // Fetch seat numbers
      if (bookingId) {
        const seatsRes = await axios.get(`http://localhost:8090/delivery/seats/${bookingId}`);
        setSeatNumbers(seatsRes.data.seatNumbers || 'Unknown');
      }
    } catch (err) {
      console.error('Error fetching snacks info:', err);
      setError('Failed to load snacks information');
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (snack) => {
    const existingItem = cart.find(item => item.snackId === snack.id);
    if (existingItem) {
      setCart(cart.map(item =>
        item.snackId === snack.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { snackId: snack.id, quantity: 1 }]);
    }
  };

  const removeFromCart = (snackId) => {
    setCart(cart.filter(item => item.snackId !== snackId));
  };

  const updateQuantity = (snackId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(snackId);
    } else {
      setCart(cart.map(item =>
        item.snackId === snackId ? { ...item, quantity } : item
      ));
    }
  };

  const calculateTotal = () => {
    return cart.reduce((sum, item) => {
      const snack = snacks.find(s => s.id === item.snackId);
      return sum + (snack?.price || 0) * item.quantity;
    }, 0);
  };

  const total = calculateTotal();
  const maxPoints = Math.min(userPoints, total);

  const handlePointsChange = (e) => {
    const value = Math.min(parseInt(e.target.value) || 0, maxPoints);
    setPointsToUse(Math.max(0, value));
  };

  const handlePlaceOrder = async () => {
    if (cart.length === 0) {
      setError('Cart is empty. Please add snacks!');
      return;
    }

    setIsProcessing(true);
    try {
      const orderData = {
        userId: user.id,
        bookingId: bookingId,
        items: cart,
        pointsToUse: pointsToUse,
      };

      const response = await axios.post('http://localhost:8090/snacks/order', orderData);
      
      if (response.data.status === 'SUCCESS') {
        // Assign delivery personnel
        await axios.post(`http://localhost:8090/delivery/assign/${response.data.id}`);
        
        // Trigger callback
        if (onOrderPlaced) {
          onOrderPlaced(response.data);
        }

        // Reset form
        setCart([]);
        setPointsToUse(0);
        setShowOrderSummary(false);
        alert('✅ Order placed successfully! Your snacks will be delivered to ' + seatNumbers);
      }
    } catch (err) {
      console.error('Error placing order:', err);
      setError(err.response?.data?.error || 'Failed to place order');
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) {
    return <div className="snacks-widget loading">Loading snacks...</div>;
  }

  return (
    <div className="snacks-widget">
      <div className="snacks-header">
        <h4>🍿 Order Snacks</h4>
        <span className="seat-info">Your seats: {seatNumbers}</span>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {/* Snacks Grid */}
      <div className="snacks-grid">
        {snacks.map(snack => (
          <div key={snack.id} className="snack-card">
            <div className="snack-image">
              <img src={snack.image || '/snack-placeholder.png'} alt={snack.name} />
            </div>
            <div className="snack-details">
              <h5>{snack.name}</h5>
              <p className="snack-price">Rs. {snack.price}</p>
              <button
                className="btn btn-sm btn-primary"
                onClick={() => addToCart(snack)}
              >
                Add to Cart
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Cart Summary */}
      {cart.length > 0 && (
        <div className="cart-summary">
          <h5>Cart ({cart.length} items)</h5>
          <div className="cart-items">
            {cart.map(item => {
              const snack = snacks.find(s => s.id === item.snackId);
              return (
                <div key={item.snackId} className="cart-item">
                  <span>{snack?.name}</span>
                  <div className="item-controls">
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => updateQuantity(item.snackId, parseInt(e.target.value))}
                      className="quantity-input"
                    />
                    <span>Rs. {(snack?.price || 0) * item.quantity}</span>
                    <button
                      className="btn-remove"
                      onClick={() => removeFromCart(item.snackId)}
                    >
                      ❌
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Payment Method Selection */}
          <div className="payment-section">
            <h6>Payment Method</h6>
            <div className="payment-options">
              <div className="points-section">
                <label>Available Rewards Points: {userPoints}</label>
                <input
                  type="number"
                  min="0"
                  max={maxPoints}
                  value={pointsToUse}
                  onChange={handlePointsChange}
                  placeholder="Points to use"
                />
                <small>{maxPoints - pointsToUse} points can be used</small>
              </div>

              <div className="payment-summary">
                <p>Total: <strong>Rs. {total}</strong></p>
                <p>Using Points: <strong>{pointsToUse}</strong></p>
                <p>Pay in Cash: <strong>Rs. {total - pointsToUse}</strong></p>
              </div>
            </div>
          </div>

          <button
            className="btn btn-success btn-block"
            onClick={handlePlaceOrder}
            disabled={isProcessing}
          >
            {isProcessing ? 'Processing...' : '✅ Place Order & Arrange Delivery'}
          </button>
        </div>
      )}
    </div>
  );
}

export default SnacksOrderingWidget;
