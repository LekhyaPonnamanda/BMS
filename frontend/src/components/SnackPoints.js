import React, { useEffect, useState, useCallback, forwardRef, useImperativeHandle, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import PointsAnimation from './PointsAnimation';

const SnackPoints = forwardRef(function SnackPoints(props, ref) {
  const { user } = useAuth();
  const [points, setPoints] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [animationActive, setAnimationActive] = useState(false);
  const [animationPoints, setAnimationPoints] = useState(0);
  const lastUpdateTimeRef = useRef(null);  // Use ref instead of state to avoid dependency issues

  const fetchPoints = useCallback((forceRefresh = false) => {
    if (!user?.id) return;
    
    setLoading(true);
    setError(null);
    console.log('🪙 Fetching points for userId:', user.id, forceRefresh ? '(FORCE REFRESH)' : '');
    
    fetch(`http://localhost:8090/api/rewards/points/${user.id}`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch points');
        return res.json();
      })
      .then((data) => {
        console.log('✅ Points fetched from backend:', data);
        
        // Check if we have recently deducted points in localStorage
        const cached = localStorage.getItem(`snackPoints_${user.id}`);
        let shouldUseBackendValue = true;
        
        // If forceRefresh is true (after booking), always use backend value
        if (forceRefresh) {
          console.log('🎯 Force refresh: using backend total', data);
          shouldUseBackendValue = true;
        } else if (cached) {
          try {
            const cachedData = JSON.parse(cached);
            const timeSinceUpdate = Date.now() - cachedData.timestamp;
            
            // If localStorage was updated recently (within last 5 minutes), it likely has deductions
            // Don't override with backend value which shows original earned points
            if (timeSinceUpdate < 5 * 60 * 1000) {
              console.log('⚠️ Recent deductions detected. Using cached value:', cachedData.points);
              setPoints(cachedData.points);
              shouldUseBackendValue = false;
            }
          } catch (e) {
            console.error('Error parsing cached points:', e);
          }
        }
        
        // Only use backend value if cache is old or doesn't exist
        if (shouldUseBackendValue) {
          setPoints(data);
          // Update localStorage with backend value
          localStorage.setItem(`snackPoints_${user.id}`, JSON.stringify({
            points: data,
            timestamp: Date.now()
          }));
        }
        
        lastUpdateTimeRef.current = Date.now();
        setError(null);
      })
      .catch((err) => {
        console.error('❌ Error fetching points:', err);
        setError(err.message);
        // Fallback to localStorage
        const cached = localStorage.getItem(`snackPoints_${user.id}`);
        if (cached) {
          const { points: cachedPoints } = JSON.parse(cached);
          console.log('📦 Using cached points:', cachedPoints);
          setPoints(cachedPoints);
          setError(null);
        }
      })
      .finally(() => setLoading(false));
  }, [user?.id]);

  useImperativeHandle(ref, () => ({
    refresh: (forceRefresh = false) => {
      console.log('🔄 SnackPoints.refresh() called explicitly', forceRefresh ? '(FORCE)' : '');
      fetchPoints(forceRefresh);
    },
    forceRefresh: () => {
      // Special method to force refresh after booking (ignores cache)
      console.log('🎯 SnackPoints.forceRefresh() called - will get latest backend points');
      fetchPoints(true);
    },
    updatePoints: (newPoints) => {
      // Synchronous state update - fastest possible WITH PERSISTENCE
      const startTime = performance.now();
      setPoints(newPoints);
      lastUpdateTimeRef.current = Date.now();  // Update ref instead of state
      setError(null);
      
      // 💾 PERSIST to localStorage immediately
      localStorage.setItem(`snackPoints_${user.id}`, JSON.stringify({
        points: newPoints,
        timestamp: Date.now()
      }));
      
      const endTime = performance.now();
      console.log('⚡ updatePoints() completed in ' + (endTime - startTime).toFixed(3) + 'ms');
      console.log('💾 Points persisted to localStorage:', newPoints);
    },
    // NEW: Trigger animation when points are awarded
    triggerPointsAnimation: (earnedPoints) => {
      console.log('🎉 Triggering animation for', earnedPoints, 'points');
      setAnimationPoints(earnedPoints);
      setAnimationActive(true);
    },
    // Expose animation state
    getAnimationState: () => ({
      isActive: animationActive,
      points: animationPoints
    })
  }), [user?.id, animationActive, animationPoints]);

  useEffect(() => {
    // Load from localStorage first for instant display
    if (user?.id) {
      const cached = localStorage.getItem(`snackPoints_${user.id}`);
      if (cached) {
        try {
          const { points: cachedPoints, timestamp } = JSON.parse(cached);
          console.log('📦 Loaded points from localStorage:', cachedPoints);
          setPoints(cachedPoints);
          lastUpdateTimeRef.current = timestamp;  // Use ref instead of state
        } catch (e) {
          console.error('Error loading from localStorage:', e);
        }
      }
    }
    
    // Then fetch from backend
    fetchPoints();
    
    // Auto-refresh from backend every 30 seconds (but don't override recent updates)
    // This protects deducted points from snack orders being restored
    const interval = setInterval(() => {
      const timeSinceUpdate = Date.now() - (lastUpdateTimeRef.current || 0);
      // Only refresh if more than 5 seconds have passed since last update
      // This prevents backend (earned points) from overwriting deducted points
      if (!lastUpdateTimeRef.current || timeSinceUpdate > 5000) {
        console.log('🔄 Auto-refreshing points from backend');
        fetchPoints();
      } else {
        console.log('⏭️ Skipping refresh - recent deduction or update detected');
      }
    }, 30000); // 30 seconds
    
    return () => clearInterval(interval);
  }, [user?.id, fetchPoints]);  // Removed lastUpdateTime from dependencies

  if (!user?.id) return null;
  if (loading && points === null) return <span title="Loading snack points...">🪙 ...</span>;
  if (error && points === null) return <span title={error}>🪙 ?</span>;
  return (
    <>
      <PointsAnimation 
        isActive={animationActive}
        points={animationPoints}
        onAnimationComplete={() => setAnimationActive(false)}
      />
      <span title="Your active snack points" style={{fontWeight: 'bold'}}>🪙 {points}</span>
    </>
  );
});

export default SnackPoints;