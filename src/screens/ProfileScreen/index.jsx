import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Switch, Alert, I18nManager } from 'react-native';
import { observer } from 'mobx-react-lite';
import { useTranslation } from 'react-i18next';
import RNRestart from 'react-native-restart';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../../hooks/useAuth';
import { useStore } from '../../stores/StoreContext';
import { useBiometric } from '../../hooks/useBiometric';
import Header from '../../components/Header';
import styles from './style';

const LANGUAGE_STORAGE_KEY = '@CityPulse:language';

const ProfileScreen = observer(({ navigation }) => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const store = useStore();
  const { isAvailable, isEnabled, biometryTypeName, toggleBiometric } = useBiometric();
  const [isRTL, setIsRTL] = useState(i18n.language === 'ar');
  const [pendingLanguage, setPendingLanguage] = useState(null);
  const [biometricEnabled, setBiometricEnabled] = useState(isEnabled);

  // Load saved language preference on mount and sync switch state
  useEffect(() => {
    const loadSavedLanguage = async () => {
      try {
        const savedLanguage = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
        const currentLang = savedLanguage || i18n.language || 'en';
        const isArabic = currentLang === 'ar';
        setIsRTL(isArabic);
        
        // Ensure i18n and RTL are in sync
        if (i18n.language !== currentLang) {
          i18n.changeLanguage(currentLang);
        }
        I18nManager.forceRTL(isArabic);
        I18nManager.allowRTL(isArabic);
        
        // Save to storage if not already saved
        if (!savedLanguage) {
          await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, currentLang);
        }
      } catch (error) {
        console.error('Error loading saved language:', error);
      }
    };
    loadSavedLanguage();
  }, []);

  // Update RTL state when language changes (from external sources)
  useEffect(() => {
    const isArabic = i18n.language === 'ar';
    if (!pendingLanguage) {
      // Only update if there's no pending language change
      setIsRTL(isArabic);
    }
  }, [i18n.language, pendingLanguage]);

  // Sync biometric enabled state with hook
  useEffect(() => {
    setBiometricEnabled(isEnabled);
  }, [isEnabled]);

  const handleLogout = () => {
    Alert.alert(
      t('profile.logout'),
      t('profile.logoutConfirm'),
      [
        { text: t('profile.logoutCancel'), style: 'cancel' },
        {
          text: t('profile.logout'),
          style: 'destructive',
          onPress: async () => {
            await logout();
            navigation.replace('Login');
          },
        },
      ]
    );
  };

  const handleToggleBiometric = async (value) => {
    console.log('[ProfileScreen] handleToggleBiometric called with value:', value);
    console.log('[ProfileScreen] Current isEnabled:', isEnabled);
    console.log('[ProfileScreen] Current biometricEnabled state:', biometricEnabled);
    
    // Update local state immediately for UI responsiveness
    setBiometricEnabled(value);
    
    if (value) {
      // When enabling, authenticate first
      const { authenticateWithBiometric } = require('../../utils/biometric');
      const result = await authenticateWithBiometric(t('profile.biometricAuthReason'));
      
      console.log('[ProfileScreen] Biometric auth result:', result);
      
      if (result.success) {
        const saved = await toggleBiometric(true);
        console.log('[ProfileScreen] Toggle result:', saved);
        if (saved) {
          // State already updated, just show alert
          Alert.alert(t('profile.biometricEnabled'), t('profile.biometricEnabledMessage'));
        } else {
          // Revert if save failed
          setBiometricEnabled(false);
          Alert.alert(t('profile.biometricError'), t('profile.biometricAuthFailed'));
        }
      } else {
        // If authentication fails, revert the switch
        setBiometricEnabled(false);
        Alert.alert(t('profile.biometricError'), result.error || t('profile.biometricAuthFailed'));
      }
    } else {
      // When disabling, just save preference
      const saved = await toggleBiometric(false);
      console.log('[ProfileScreen] Disable result:', saved);
      if (!saved) {
        // Revert if save failed
        setBiometricEnabled(true);
        Alert.alert(t('profile.biometricError'), 'Failed to disable biometric authentication');
      }
    }
  };

  const toggleLanguage = async (value) => {
    const newLanguage = value ? 'ar' : 'en';
    const currentLanguage = i18n.language;
    
    // If switching to the same language, do nothing
    if (newLanguage === currentLanguage) {
      return;
    }

    // Store pending language change
    setPendingLanguage(newLanguage);
    
    // Temporarily change language to show preview
    i18n.changeLanguage(newLanguage);
    const isArabic = newLanguage === 'ar';
    setIsRTL(isArabic);
    I18nManager.forceRTL(isArabic);
    I18nManager.allowRTL(isArabic);

    // Show alert with restart option
    Alert.alert(
      t('profile.languageChanged'),
      t('profile.languageChangedMessage'),
      [
        {
          text: t('profile.cancel'),
          style: 'cancel',
          onPress: async () => {
            // Revert language change
            i18n.changeLanguage(currentLanguage);
            const wasArabic = currentLanguage === 'ar';
            setIsRTL(wasArabic);
            I18nManager.forceRTL(wasArabic);
            I18nManager.allowRTL(wasArabic);
            setPendingLanguage(null);
          },
        },
        {
          text: t('profile.restart'),
          onPress: async () => {
            // Save language preference to AsyncStorage
            try {
              await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, newLanguage);
              setPendingLanguage(null);
              // Restart app
              RNRestart.restart();
            } catch (error) {
              console.error('Error saving language preference:', error);
              // Still restart even if save fails
              RNRestart.restart();
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Header title={t('profile.title')} showBackButton={false} />

      <View style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.label}>{t('profile.email')}</Text>
          <Text style={styles.value}>{user?.email || t('profile.notAvailable')}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>{t('profile.userId')}</Text>
          <Text style={styles.value}>{user?.uid || t('profile.notAvailable')}</Text>
        </View>

        <View style={styles.section}>
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>{t('profile.arabicRTL')}</Text>
            <Switch value={isRTL} onValueChange={toggleLanguage} />
          </View>
        </View>

        {isAvailable && (
          <View style={styles.section}>
            <View style={styles.switchRow}>
              <View style={styles.switchLabelContainer}>
                <Text style={styles.switchLabel}>{t('profile.biometric')}</Text>
                <Text style={styles.switchSubLabel}>
                  {biometricEnabled ? `${biometryTypeName} ${t('profile.enabled')}` : t('profile.disabled')}
                </Text>
              </View>
              <Switch value={biometricEnabled} onValueChange={handleToggleBiometric} />
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.label}>{t('profile.favourites')}</Text>
          <Text style={styles.value}>{store.favourites.length} {t('profile.events')}</Text>
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>{t('profile.logout')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
});

export default ProfileScreen;

