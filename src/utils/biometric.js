import { Platform } from 'react-native';

const BIOMETRIC_STORAGE_KEY = '@CityPulse:biometricEnabled';

// Lazy load biometric functions to handle cases where native module is not available
let biometricModule = null;
let isModuleLoaded = false;

const getBiometricModule = async () => {
  // Return cached module if available
  if (isModuleLoaded && biometricModule) {
    return biometricModule;
  }
  
  // If we've already tried and failed, return null
  if (isModuleLoaded && !biometricModule) {
    return null;
  }
  
  try {
    // The package exports named functions: isSensorAvailable, simplePrompt, etc.
    const module = await import('@sbaiahmed1/react-native-biometrics');
    
    // Verify the module has the required functions
    if (module && typeof module.isSensorAvailable === 'function' && typeof module.simplePrompt === 'function') {
      biometricModule = module;
      isModuleLoaded = true;
      console.log('[Biometric] Module loaded successfully');
      return biometricModule;
    } else {
      console.warn('[Biometric] Module loaded but required functions not found', {
        hasModule: !!module,
        hasIsSensorAvailable: module ? typeof module.isSensorAvailable : false,
        hasSimplePrompt: module ? typeof module.simplePrompt : false,
        moduleKeys: module ? Object.keys(module) : [],
      });
      isModuleLoaded = true;
      biometricModule = null;
      return null;
    }
  } catch (error) {
    console.error('[Biometric] Error loading biometric module:', error);
    isModuleLoaded = true;
    biometricModule = null;
    return null;
  }
};

/**
 * Check if biometric authentication is available on the device
 * @returns {Promise<{available: boolean, biometryType: string|null, error: string|null}>}
 */
export const checkBiometricAvailability = async () => {
  try {
    const module = await getBiometricModule();
    
    if (!module) {
      console.warn('[Biometric] Module not available - native module may not be linked. Please run: cd ios && pod install && cd .. && rebuild the app');
      return {
        available: false,
        biometryType: null,
        error: 'Biometric module not available. Please rebuild the app after installing pods.',
      };
    }

    // Call isSensorAvailable directly (it's a named export function)
    const result = await module.isSensorAvailable();

    return {
      available: result.available || false,
      biometryType: result.biometryType || null,
      error: result.error || null,
    };
  } catch (error) {
    console.error('[Biometric] Error checking biometric availability:', error);
    // Check if it's a native module linking issue
    if (error.message && (error.message.includes('undefined') || error.message.includes('null'))) {
      return {
        available: false,
        biometryType: null,
        error: 'Native module not linked. Please rebuild the app after running: cd ios && pod install',
      };
    }
    return {
      available: false,
      biometryType: null,
      error: error.message || 'Unknown error',
    };
  }
};

/**
 * Authenticate using biometrics (Face ID, Touch ID, or Fingerprint) with passcode fallback
 * @param {string} reason - Reason for authentication (shown to user)
 * @param {boolean} allowPasscodeFallback - Whether to allow fallback to device PIN/passcode (default: true)
 * @returns {Promise<{success: boolean, error: string|null, cancelled: boolean}>}
 */
export const authenticateWithBiometric = async (reason = 'Authenticate to continue', allowPasscodeFallback = true) => {
  try {
    const { available, biometryType } = await checkBiometricAvailability();
    
    if (!available) {
      // If biometric not available but passcode fallback is allowed, try to use authenticateWithOptions
      if (allowPasscodeFallback) {
        return await authenticateWithPasscodeFallback(reason);
      }
      return {
        success: false,
        error: 'Biometric authentication is not available on this device',
        cancelled: false,
      };
    }

    const module = await getBiometricModule();
    
    if (!module) {
      return {
        success: false,
        error: 'Biometric module not available',
        cancelled: false,
      };
    }

    // Use authenticateWithOptions if available for passcode fallback support
    // Otherwise fall back to simplePrompt
    if (allowPasscodeFallback && typeof module.authenticateWithOptions === 'function') {
      try {
        // authenticateWithOptions accepts an options object
        // On iOS, it automatically shows passcode fallback if biometric fails
        // On Android, allowDeviceCredentials enables PIN/pattern/password fallback
        const result = await module.authenticateWithOptions({
          promptMessage: reason,
          cancelButtonText: 'Cancel',
          // iOS: Shows "Enter Passcode" button when biometric fails
          // Android: allowDeviceCredentials enables PIN/pattern/password
          allowDeviceCredentials: true,
        });

        if (result.success) {
          return {
            success: true,
            error: null,
            cancelled: false,
          };
        } else {
          // Check if user cancelled
          const errorMsg = result.error || '';
          const isCancelled = errorMsg.includes('UserCancel') || 
                             errorMsg.includes('userCancel') ||
                             errorMsg.includes('cancel') ||
                             errorMsg.includes('Cancel');
          return {
            success: false,
            error: errorMsg || 'Authentication failed',
            cancelled: isCancelled,
          };
        }
      } catch (optionsError) {
        console.warn('[Biometric] authenticateWithOptions failed, falling back to simplePrompt:', optionsError);
        // Fall through to simplePrompt
      }
    }

    // Fallback to simplePrompt if authenticateWithOptions is not available or failed
    const result = await module.simplePrompt(reason);

    if (result.success) {
      return {
        success: true,
        error: null,
        cancelled: false,
      };
    } else {
      // Check if user cancelled
      const isCancelled = result.error && (
        result.error.includes('UserCancel') || 
        result.error.includes('UserCancel') ||
        result.error.includes('cancel')
      );
      
      // If cancelled and passcode fallback is allowed, try passcode authentication
      if (isCancelled && allowPasscodeFallback) {
        return await authenticateWithPasscodeFallback(reason);
      }
      
      return {
        success: false,
        error: result.error || 'Authentication failed',
        cancelled: isCancelled,
      };
    }
  } catch (error) {
    console.error('Error during biometric authentication:', error);
    const isCancelled = error.message && (
      error.message.includes('UserCancel') || 
      error.message.includes('cancel')
    );
    return {
      success: false,
      error: error.message || 'Authentication error',
      cancelled: isCancelled,
    };
  }
};

/**
 * Authenticate using device PIN/passcode as fallback
 * @param {string} reason - Reason for authentication
 * @returns {Promise<{success: boolean, error: string|null, cancelled: boolean}>}
 */
const authenticateWithPasscodeFallback = async (reason) => {
  try {
    const module = await getBiometricModule();
    
    if (!module) {
      return {
        success: false,
        error: 'Biometric module not available',
        cancelled: false,
      };
    }

    // Try authenticateWithOptions with device credentials enabled
    if (typeof module.authenticateWithOptions === 'function') {
      const result = await module.authenticateWithOptions({
        promptMessage: reason,
        cancelButtonText: 'Cancel',
        allowDeviceCredentials: true, // This enables PIN/passcode fallback on Android
        // On iOS, the system automatically shows passcode option when biometric fails
      });

      if (result.success) {
        return {
          success: true,
          error: null,
          cancelled: false,
        };
      } else {
        const errorMsg = result.error || '';
        const isCancelled = errorMsg.includes('UserCancel') || 
                           errorMsg.includes('userCancel') ||
                           errorMsg.includes('cancel') ||
                           errorMsg.includes('Cancel');
        return {
          success: false,
          error: errorMsg || 'Passcode authentication failed',
          cancelled: isCancelled,
        };
      }
    }

    // If authenticateWithOptions not available, return error
    return {
      success: false,
      error: 'Passcode fallback not available',
      cancelled: false,
    };
  } catch (error) {
    console.error('Error during passcode authentication:', error);
    const isCancelled = error.message && (
      error.message.includes('UserCancel') || 
      error.message.includes('cancel')
    );
    return {
      success: false,
      error: error.message || 'Passcode authentication error',
      cancelled: isCancelled,
    };
  }
};

/**
 * Get biometric preference from AsyncStorage
 * @returns {Promise<boolean>}
 */
export const getBiometricPreference = async () => {
  try {
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    const value = await AsyncStorage.getItem(BIOMETRIC_STORAGE_KEY);
    return value === 'true';
  } catch (error) {
    console.error('Error getting biometric preference:', error);
    return false;
  }
};

/**
 * Save biometric preference to AsyncStorage
 * @param {boolean} enabled
 * @returns {Promise<boolean>}
 */
export const saveBiometricPreference = async (enabled) => {
  try {
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    await AsyncStorage.setItem(BIOMETRIC_STORAGE_KEY, enabled ? 'true' : 'false');
    return true;
  } catch (error) {
    console.error('Error saving biometric preference:', error);
    return false;
  }
};

/**
 * Get human-readable biometric type name
 * @param {string} biometryType
 * @returns {string}
 */
export const getBiometricTypeName = (biometryType) => {
  if (!biometryType) return 'Biometric';
  
  const type = biometryType.toLowerCase();
  if (type.includes('face')) return 'Face ID';
  if (type.includes('touch') || type.includes('fingerprint')) return 'Touch ID';
  if (type.includes('fingerprint')) return 'Fingerprint';
  return 'Biometric';
};

export default {
  checkBiometricAvailability,
  authenticateWithBiometric,
  getBiometricPreference,
  saveBiometricPreference,
  getBiometricTypeName,
  BIOMETRIC_STORAGE_KEY,
};

