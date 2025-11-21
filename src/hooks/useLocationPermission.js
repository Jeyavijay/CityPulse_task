/**
 * useLocationPermission Hook
 * 
 * Custom hook for managing location permissions.
 * Automatically requests permission and handles all states.
 */

import { useState, useEffect, useCallback } from 'react';
import {
  ensureLocationPermission,
  checkLocationPermission,
  isLocationPermissionGranted,
  PERMISSION_RESULTS,
} from '../utils/locationPermission';

/**
 * Custom hook for location permission
 * @param {Object} options - Configuration options
 * @param {boolean} options.autoRequest - Automatically request permission on mount (default: true)
 * @param {boolean} options.required - Whether permission is required (shows alert if blocked, default: true)
 * @returns {Object} - { isGranted, status, requestPermission, checkPermission }
 */
export const useLocationPermission = (options = {}) => {
  const { autoRequest = true, required = true } = options;

  const [isGranted, setIsGranted] = useState(false);
  const [status, setStatus] = useState(PERMISSION_RESULTS.DENIED);
  const [isChecking, setIsChecking] = useState(false);

  // Check permission status
  const checkPermission = useCallback(async () => {
    setIsChecking(true);
    try {
      const currentStatus = await checkLocationPermission();
      const granted = await isLocationPermissionGranted();
      
      setStatus(currentStatus);
      setIsGranted(granted);
      
      return { status: currentStatus, isGranted: granted };
    } catch (error) {
      console.error('❌ Error checking location permission:', error);
      setStatus(PERMISSION_RESULTS.DENIED);
      setIsGranted(false);
      return { status: PERMISSION_RESULTS.DENIED, isGranted: false };
    } finally {
      setIsChecking(false);
    }
  }, []);

  // Request permission
  const requestPermission = useCallback(async () => {
    setIsChecking(true);
    try {
      if (required) {
        const granted = await ensureLocationPermission();
        const currentStatus = await checkLocationPermission();
        
        setStatus(currentStatus);
        setIsGranted(granted);
        
        return { status: currentStatus, isGranted: granted };
      } else {
        const { requestLocationPermission } = require('../utils/locationPermission');
        const currentStatus = await requestLocationPermission();
        const granted = currentStatus === PERMISSION_RESULTS.GRANTED;
        
        setStatus(currentStatus);
        setIsGranted(granted);
        
        return { status: currentStatus, isGranted: granted };
      }
    } catch (error) {
      console.error('❌ Error requesting location permission:', error);
      setStatus(PERMISSION_RESULTS.DENIED);
      setIsGranted(false);
      return { status: PERMISSION_RESULTS.DENIED, isGranted: false };
    } finally {
      setIsChecking(false);
    }
  }, [required]);

  // Auto-request on mount if enabled
  useEffect(() => {
    if (autoRequest) {
      requestPermission();
    } else {
      checkPermission();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    isGranted,
    status,
    isChecking,
    requestPermission,
    checkPermission,
    PERMISSION_RESULTS,
  };
};

export default useLocationPermission;

