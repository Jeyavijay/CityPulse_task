import { useState, useEffect } from 'react';
import {
  checkBiometricAvailability,
  getBiometricPreference,
  saveBiometricPreference,
  getBiometricTypeName,
} from '../utils/biometric';

/**
 * Custom hook for biometric authentication
 * @returns {Object} - { isAvailable, isEnabled, biometryType, biometryTypeName, toggleBiometric, authenticate }
 */
export const useBiometric = () => {
  const [isAvailable, setIsAvailable] = useState(false);
  const [isEnabled, setIsEnabled] = useState(false);
  const [biometryType, setBiometryType] = useState(null);
  const [biometryTypeName, setBiometryTypeName] = useState('Biometric');
  const [isLoading, setIsLoading] = useState(true);

  // Check availability and load preference on mount
  useEffect(() => {
    const initializeBiometric = async () => {
      setIsLoading(true);
      try {
        // Check if biometric is available
        const { available, biometryType: type } = await checkBiometricAvailability();
        setIsAvailable(available);
        setBiometryType(type);
        
        if (type) {
          setBiometryTypeName(getBiometricTypeName(type));
        }

        // Load saved preference
        const savedPreference = await getBiometricPreference();
        setIsEnabled(savedPreference);
      } catch (error) {
        console.error('Error initializing biometric:', error);
        setIsAvailable(false);
        setIsEnabled(false);
      } finally {
        setIsLoading(false);
      }
    };

    initializeBiometric();
  }, []);

  const toggleBiometric = async (enabled) => {
    if (!isAvailable) {
      console.log('[useBiometric] Biometric not available, cannot toggle');
      return false;
    }

    console.log('[useBiometric] Toggling biometric to:', enabled);
    const saved = await saveBiometricPreference(enabled);
    console.log('[useBiometric] Save result:', saved);
    
    if (saved) {
      setIsEnabled(enabled);
      console.log('[useBiometric] State updated, isEnabled:', enabled);
      return true;
    }
    console.log('[useBiometric] Failed to save preference');
    return false;
  };

  return {
    isAvailable,
    isEnabled,
    biometryType,
    biometryTypeName,
    isLoading,
    toggleBiometric,
  };
};

export default useBiometric;

