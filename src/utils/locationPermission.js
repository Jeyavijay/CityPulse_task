/**
 * Location Permission Utility
 *
 * Common utility for requesting and managing location permissions.
 * This is a must-have feature, so it handles all permission states including
 * when user disables or selects "never ask again".
 */

import { Platform, PermissionsAndroid, Alert, Linking } from 'react-native';
import { NativeModules } from 'react-native';

export const PERMISSION_RESULTS = {
  GRANTED: 'granted',
  DENIED: 'denied',
  BLOCKED: 'blocked',
  UNAVAILABLE: 'unavailable',
};

/**
 * Request location permission
 * @returns {Promise<string>} - Permission result: 'granted', 'denied', 'blocked', or 'unavailable'
 */
export const requestLocationPermission = async () => {
  try {
    if (Platform.OS === 'android') {
      return await requestAndroidLocationPermission();
    } else {
      return await requestIOSLocationPermission();
    }
  } catch (error) {
    console.error('❌ Error requesting location permission:', error);
    return PERMISSION_RESULTS.DENIED;
  }
};

/**
 * Check location permission status
 * @returns {Promise<string>} - Current permission status
 */
export const checkLocationPermission = async () => {
  try {
    if (Platform.OS === 'android') {
      return await checkAndroidLocationPermission();
    } else {
      return await checkIOSLocationPermission();
    }
  } catch (error) {
    console.error('❌ Error checking location permission:', error);
    return PERMISSION_RESULTS.DENIED;
  }
};

/**
 * Request Android location permission
 * @returns {Promise<string>} - Permission result
 */
const requestAndroidLocationPermission = async () => {
  try {
    // Check if permission is already granted
    const checkResult = await PermissionsAndroid.check(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    );

    if (checkResult) {
      console.log('✅ Location permission already granted');
      return PERMISSION_RESULTS.GRANTED;
    }

    // Request permission
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      {
        title: 'Location Permission Required',
        message:
          'We need your location to show your position on the map and calculate distances to events.',
        buttonNeutral: 'Ask Me Later',
        buttonNegative: 'Cancel',
        buttonPositive: 'Allow',
      },
    );

    if (granted === PermissionsAndroid.RESULTS.GRANTED) {
      console.log('✅ Location permission granted');
      return PERMISSION_RESULTS.GRANTED;
    } else if (granted === PermissionsAndroid.RESULTS.DENIED) {
      console.log('⚠️ Location permission denied');
      return PERMISSION_RESULTS.DENIED;
    } else if (granted === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
      console.log('❌ Location permission is blocked (Never Ask Again)');
      showLocationPermissionRequiredAlert();
      return PERMISSION_RESULTS.BLOCKED;
    }

    return PERMISSION_RESULTS.DENIED;
  } catch (err) {
    console.error('❌ Error requesting Android location permission:', err);
    return PERMISSION_RESULTS.DENIED;
  }
};

/**
 * Check Android location permission status
 * @returns {Promise<string>} - Permission status
 */
const checkAndroidLocationPermission = async () => {
  try {
    const hasPermission = await PermissionsAndroid.check(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    );

    if (hasPermission) {
      return PERMISSION_RESULTS.GRANTED;
    }

    return PERMISSION_RESULTS.DENIED;
  } catch (err) {
    console.error('❌ Error checking Android location permission:', err);
    return PERMISSION_RESULTS.DENIED;
  }
};

/**
 * Request iOS location permission
 * @returns {Promise<string>} - Permission result
 */
const requestIOSLocationPermission = async () => {
  try {
    const {
      PERMISSIONS,
      request,
      check,
      RESULTS,
    } = require('react-native-permissions');

    const locationPermission = PERMISSIONS.IOS.LOCATION_WHEN_IN_USE;
    const checkResult = await check(locationPermission);

    if (checkResult === RESULTS.UNAVAILABLE) {
      console.log('📍 Location permission is not available on this device');
      return PERMISSION_RESULTS.UNAVAILABLE;
    }

    if (checkResult === RESULTS.GRANTED) {
      console.log('✅ Location permission already granted');
      return PERMISSION_RESULTS.GRANTED;
    }

    if (checkResult === RESULTS.BLOCKED) {
      console.log('❌ Location permission is blocked');
      showLocationPermissionRequiredAlert();
      return PERMISSION_RESULTS.BLOCKED;
    }

    if (checkResult === RESULTS.DENIED) {
      // Request permission
      const requestResult = await request(locationPermission);
      if (requestResult === RESULTS.GRANTED) {
        console.log('✅ Location permission granted');
        return PERMISSION_RESULTS.GRANTED;
      } else if (requestResult === RESULTS.BLOCKED) {
        console.log('❌ Location permission is blocked');
        showLocationPermissionRequiredAlert();
        return PERMISSION_RESULTS.BLOCKED;
      } else {
        console.log('⚠️ Location permission denied');
        return PERMISSION_RESULTS.DENIED;
      }
    }

    return PERMISSION_RESULTS.DENIED;
  } catch (iosError) {
    // If react-native-permissions is not available, log and return denied
    console.warn(
      '⚠️ react-native-permissions not available for iOS:',
      iosError.message,
    );
    return PERMISSION_RESULTS.DENIED;
  }
};

/**
 * Check iOS location permission status
 * @returns {Promise<string>} - Permission status
 */
const checkIOSLocationPermission = async () => {
  try {
    const { PERMISSIONS, check, RESULTS } = require('react-native-permissions');

    const locationPermission = PERMISSIONS.IOS.LOCATION_WHEN_IN_USE;
    const checkResult = await check(locationPermission);

    if (checkResult === RESULTS.GRANTED) {
      return PERMISSION_RESULTS.GRANTED;
    } else if (checkResult === RESULTS.BLOCKED) {
      return PERMISSION_RESULTS.BLOCKED;
    } else if (checkResult === RESULTS.DENIED) {
      return PERMISSION_RESULTS.DENIED;
    } else if (checkResult === RESULTS.UNAVAILABLE) {
      return PERMISSION_RESULTS.UNAVAILABLE;
    }

    return PERMISSION_RESULTS.DENIED;
  } catch (iosError) {
    console.warn(
      '⚠️ react-native-permissions not available for iOS:',
      iosError.message,
    );
    return PERMISSION_RESULTS.DENIED;
  }
};

/**
 * Open app settings/permissions page
 */
export const openAppPermissionSettings = async () => {
  try {
    if (Platform.OS === 'android') {
      const packageName = 'com.citypulse.uae.com';
      try {
        const intentUrl = `android.settings.APPLICATION_DETAILS_SETTINGS`;
        const packageUri = `package:${packageName}`;
        const fullIntent = `intent://${packageUri}#Intent;scheme=package;action=${intentUrl};end`;
        const canOpen = await Linking.canOpenURL(fullIntent);
        if (canOpen) {
          await Linking.openURL(fullIntent);
          return;
        }
      } catch (e) {
        console.log('⚠️ Could not open app info page with intent, trying alternative method');
      }
      try {
        const settingsUrl = `package:${packageName}`;
        await Linking.openURL(settingsUrl);
        return;
      } catch (e) {
        console.log('⚠️ Alternative method failed, using openSettings fallback');
      }
      await Linking.openSettings();
    } else {
      await Linking.openSettings();
    }
  } catch (error) {
    console.error('❌ Error opening permission settings:', error);
    try {
      await Linking.openSettings();
    } catch (err) {
      console.error('❌ Error opening settings:', err);
    }
  }
};

/**
 * Show alert when location permission is required (blocked/never ask again)
 */
const showLocationPermissionRequiredAlert = () => {
  Alert.alert(
    'Location Permission Required',
    'Location access is required to show your position on the map. Please enable location permission in your device settings.',
    [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Open Settings',
        onPress: () => {
          openAppPermissionSettings();
        },
      },
    ],
    { cancelable: false },
  );
};

/**
 * Check if location permission is granted
 * @returns {Promise<boolean>} - True if granted, false otherwise
 */
export const isLocationPermissionGranted = async () => {
  const status = await checkLocationPermission();
  return status === PERMISSION_RESULTS.GRANTED;
};

/**
 * Ensure location permission is granted (request if not)
 * Shows alert and opens settings if blocked
 * @returns {Promise<boolean>} - True if granted, false otherwise
 */
export const ensureLocationPermission = async () => {
  const status = await checkLocationPermission();

  if (status === PERMISSION_RESULTS.GRANTED) {
    return true;
  }

  if (status === PERMISSION_RESULTS.BLOCKED) {
    showLocationPermissionRequiredAlert();
    return false;
  }

  // Request permission if denied
  const requestStatus = await requestLocationPermission();
  return requestStatus === PERMISSION_RESULTS.GRANTED;
};

export default {
  requestLocationPermission,
  checkLocationPermission,
  isLocationPermissionGranted,
  ensureLocationPermission,
  openAppPermissionSettings,
  PERMISSION_RESULTS,
};

