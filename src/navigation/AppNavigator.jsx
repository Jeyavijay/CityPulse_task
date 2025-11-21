import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet, Modal } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { observer } from 'mobx-react-lite';
import { useTranslation } from 'react-i18next';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import { useStore } from '../stores/StoreContext';
import Colors from '../constants/colors';
import SplashScreen from '../screens/SplashScreen';
import LoginScreen from '../screens/LoginScreen';
import SignupScreen from '../screens/SignupScreen';
import HomeScreen from '../screens/HomeScreen';
import EventDetailsScreen from '../screens/EventDetailsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { getDimension, getFontSize } from '../utils/responsive';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: Colors.background,
  },
};

// Home Stack Navigator (Home & Event Details)
const HomeStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Home" component={HomeScreen} />
    <Stack.Screen name="EventDetails" component={EventDetailsScreen} />
  </Stack.Navigator>
);

// Main Tabs Navigator (Dashboard)
const MainTabs = () => {
  const { t } = useTranslation();

  return (
    <Tab.Navigator
      initialRouteName="HomeTab"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textSecondary,
        tabBarStyle: {
          backgroundColor: Colors.backgroundLight,
          borderTopWidth: 1,
          borderTopColor: Colors.borderLight,
          height: getDimension(60),
          paddingBottom: getDimension(8),
          paddingTop: getDimension(8),
          shadowColor: Colors.shadowDark,
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: getDimension(8),
          elevation: 8,
        },
        tabBarLabelStyle: {
          fontSize: getFontSize(12),
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeStack}
        options={{
          title: t('home.tabTitle'),
          tabBarIcon: ({ color, size }) => (
            <FontAwesome name="home" size={getDimension(size)} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{
          title: t('profile.tabTitle'),
          tabBarIcon: ({ color, size }) => (
            <FontAwesome name="user" size={getDimension(size)} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

// Splash Stack Navigator
const SplashStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Splash" component={SplashScreen} />
  </Stack.Navigator>
);

// Auth Stack Navigator (Login & Signup)
const AuthStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Signup" component={SignupScreen} />
  </Stack.Navigator>
);

// Main Stack Navigator (Dashboard)
const MainStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Dashboard" component={MainTabs} />
  </Stack.Navigator>
);

// Root Navigator - conditionally renders based on auth state
const RootNavigator = observer(() => {
  const store = useStore();
  const [isSplashComplete, setIsSplashComplete] = useState(false);
  const [isBiometricVerified, setIsBiometricVerified] = useState(false);
  const [splashStartTime] = useState(Date.now());

  // Wait for auth state to be determined AND minimum 2 seconds
  useEffect(() => {
    const minSplashTime = 2000; // 2 seconds minimum

    const checkAndComplete = () => {
      const elapsed = Date.now() - splashStartTime;

      // Only complete if auth is ready AND minimum time has passed
      if (!store.isLoadingAuth && elapsed >= minSplashTime) {
        setIsSplashComplete(true);
      }
    };

    // Check periodically until both conditions are met
    const interval = setInterval(checkAndComplete, 50);

    // Also set a maximum timeout to ensure we don't wait forever
    const maxTimeout = setTimeout(() => {
      if (!store.isLoadingAuth) {
        setIsSplashComplete(true);
      }
    }, 5000);

    return () => {
      clearInterval(interval);
      clearTimeout(maxTimeout);
    };
  }, [store.isLoadingAuth, splashStartTime]);

  // Check biometric authentication if user is authenticated
  useEffect(() => {
    const checkBiometricAuth = async () => {
      if (!store.user || !isSplashComplete || isBiometricVerified) {
        return;
      }

      try {
        // Dynamically import to avoid issues if module not available
        const biometricUtils = require('../utils/biometric');
        const { getBiometricPreference, authenticateWithBiometric, checkBiometricAvailability } = biometricUtils;
        
        const isBiometricEnabled = await getBiometricPreference();
        
        if (isBiometricEnabled) {
          try {
            const { available } = await checkBiometricAvailability();
            
            if (available) {
              // Try biometric authentication with passcode fallback enabled
              // authenticateWithOptions with allowDeviceCredentials will automatically
              // show passcode option when Face ID is cancelled or fails
              const result = await authenticateWithBiometric('Authenticate to access CityPulse', true);
              
              if (result.success) {
                // Authentication successful (either biometric or PIN/passcode)
                setIsBiometricVerified(true);
              } else {
                // Authentication failed or cancelled - user must authenticate to proceed
                // The authenticateWithOptions should have shown passcode option automatically
                // If user cancelled, they need to try again - keep on splash screen
                console.log('[AppNavigator] Authentication required:', result.error);
                // Retry after a short delay to allow user to try again
                setTimeout(() => {
                  if (!isBiometricVerified) {
                    checkBiometricAuth();
                  }
                }, 1000);
              }
            } else {
              // Biometric not available, but still require passcode authentication
              const result = await authenticateWithBiometric('Enter your device passcode to access CityPulse', true);
              if (result.success) {
                setIsBiometricVerified(true);
              } else {
                // Passcode authentication required - retry
                console.log('[AppNavigator] Passcode authentication required:', result.error);
                setTimeout(() => {
                  if (!isBiometricVerified) {
                    checkBiometricAuth();
                  }
                }, 1000);
              }
            }
          } catch (biometricError) {
            console.error('[AppNavigator] Biometric check error:', biometricError);
            // If biometric check fails, allow access (graceful degradation)
            setIsBiometricVerified(true);
          }
        } else {
          // Biometric not enabled, allow access
          setIsBiometricVerified(true);
        }
      } catch (error) {
        console.error('[AppNavigator] Error checking biometric:', error);
        // On error, allow access (graceful degradation)
        setIsBiometricVerified(true);
      }
    };

    if (isSplashComplete && store.user) {
      checkBiometricAuth();
    }
  }, [isSplashComplete, store.user, isBiometricVerified]);

  // Show splash screen until auth is loaded and minimum time has passed
  if (!isSplashComplete || store.isLoadingAuth) {
    return <SplashStack />;
  }

  // Show auth stack if user is not logged in
  if (!store.user) {
    return <AuthStack />;
  }

  // Show splash until biometric is verified (if enabled)
  if (store.user && !isBiometricVerified) {
    return <SplashStack />;
  }

  // Show main stack if user is logged in and biometric verified (if required)
  return <MainStack />;
});

// Common Loader Component - Shows on top of all screens
const GlobalLoader = observer(() => {
  const store = useStore();
  
  // Debug log to verify isLoading state
  React.useEffect(() => {
    console.log('[GlobalLoader] isLoading changed:', store.isLoading);
  }, [store.isLoading]);
  
  return (
    <Modal
      transparent={true}
      animationType="fade"
      visible={store.isLoading}
      statusBarTranslucent={true}
    >
      <View style={loaderStyles.overlay}>
        <View style={loaderStyles.container}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      </View>
    </Modal>
  );
});

const AppNavigator = () => (
  <>
    <NavigationContainer theme={navTheme}>
      <RootNavigator />
    </NavigationContainer>
    <GlobalLoader />
  </>
);

const loaderStyles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
    elevation: 9999,
  },
  container: {
    backgroundColor: Colors.backgroundLight,
    borderRadius: getDimension(12),
    padding: getDimension(24),
    shadowColor: Colors.shadowDark,
    shadowOffset: { width: 0, height: getDimension(4) },
    shadowOpacity: 0.3,
    shadowRadius: getDimension(8),
    elevation: 8,
  },
});

export default AppNavigator;
