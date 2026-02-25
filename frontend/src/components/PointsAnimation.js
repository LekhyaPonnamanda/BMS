import React, { useState, useEffect, useRef } from 'react';
import '../styles/PointsAnimation.css';

/**
 * PointsAnimation Component
 * Creates floating coins animation when points are added to the reward system
 * Coins animate from various positions to the navbar points badge
 */
const PointsAnimation = ({ isActive, points, onAnimationComplete }) => {
  const [coins, setCoins] = useState([]);
  const containerRef = useRef(null);
  const animationTimeoutRef = useRef(null);

  useEffect(() => {
    if (!isActive || !points) return;

    // Create multiple coins - more coins for better visual effect
    const coinCount = Math.min(Math.max(points * 3, 8), 25); // 3 coins per point, min 8, max 25
    const newCoins = [];

    // Get navbar badge position
    const targetX = window.innerWidth - 150; // Right side of navbar
    const targetY = 55; // Navbar height

    for (let i = 0; i < coinCount; i++) {
      newCoins.push({
        id: `coin-${Date.now()}-${i}`,
        startX: Math.random() * window.innerWidth,
        startY: window.innerHeight * (0.6 + Math.random() * 0.3), // Start from lower portion
        targetX: targetX + (Math.random() - 0.5) * 100, // Scatter around target
        targetY: targetY,
        delay: i * 30, // Stagger the coins (30ms apart)
        duration: 1200 + Math.random() * 400, // 1.2 - 1.6 seconds
        randomRotation: Math.random() * 360,
      });
    }

    setCoins(newCoins);

    // Trigger sound effect
    playRewardSound();

    // Animation complete after all coins land
    const maxDuration = newCoins[newCoins.length - 1].duration + 
                       newCoins[newCoins.length - 1].delay + 300;
    
    animationTimeoutRef.current = setTimeout(() => {
      setCoins([]);
      if (onAnimationComplete) {
        onAnimationComplete();
      }
    }, maxDuration);

    return () => {
      if (animationTimeoutRef.current) {
        clearTimeout(animationTimeoutRef.current);
      }
    };
  }, [isActive, points, onAnimationComplete]);

  const playRewardSound = () => {
    // Create coin throw sound using Web Audio API
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      
      // Coin throw sound (ascending pitch)
      const throwOscillator = audioContext.createOscillator();
      const throwGain = audioContext.createGain();
      
      throwOscillator.connect(throwGain);
      throwGain.connect(audioContext.destination);
      
      throwOscillator.type = 'sine';
      throwOscillator.frequency.setValueAtTime(400, audioContext.currentTime);
      throwOscillator.frequency.exponentialRampToValueAtTime(600, audioContext.currentTime + 0.2);
      
      throwGain.gain.setValueAtTime(0.3, audioContext.currentTime);
      throwGain.gain.exponentialRampToValueAtTime(0.1, audioContext.currentTime + 0.2);
      
      throwOscillator.start(audioContext.currentTime);
      throwOscillator.stop(audioContext.currentTime + 0.2);
      
      // Coin landing sound (descending pitch with chime) - plays multiple times
      for (let i = 0; i < 3; i++) {
        setTimeout(() => {
          try {
            const landOscillator = audioContext.createOscillator();
            const landGain = audioContext.createGain();
            
            landOscillator.connect(landGain);
            landGain.connect(audioContext.destination);
            
            landOscillator.type = 'sine';
            landOscillator.frequency.setValueAtTime(800 - i * 100, audioContext.currentTime);
            landOscillator.frequency.exponentialRampToValueAtTime(400 - i * 50, audioContext.currentTime + 0.3);
            
            landGain.gain.setValueAtTime(0.2, audioContext.currentTime);
            landGain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.3);
            
            landOscillator.start(audioContext.currentTime);
            landOscillator.stop(audioContext.currentTime + 0.3);
          } catch (err) {
            console.log('Landing sound error:', err);
          }
        }, 600 + i * 150);
      }
    } catch (err) {
      console.log('Web Audio API not available:', err);
    }
  };

  if (!isActive || coins.length === 0) {
    return null;
  }

  return (
    <div className="points-animation-container" ref={containerRef}>
      {coins.map((coin) => (
        <div
          key={coin.id}
          className="floating-coin"
          style={{
            '--delay': `${coin.delay}ms`,
            '--duration': `${coin.duration}ms`,
            '--start-x': `${coin.startX}px`,
            '--start-y': `${coin.startY}px`,
            '--target-x': `${coin.targetX - coin.startX}px`,
            '--target-y': `${coin.targetY - coin.startY}px`,
            '--rotation': `${coin.randomRotation}deg`,
          }}
        >
          <div className="coin">
            💰
          </div>
        </div>
      ))}
      
      {/* Basket catch effect - positioned at navbar */}
      <div className="basket-catch">
        <div className="basket-glow"></div>
      </div>
    </div>
  );
};

export default PointsAnimation;
