import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { observer } from 'mobx-react-lite';
import { useTranslation } from 'react-i18next';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import { useAuth } from '../../hooks/useAuth';
import Colors from '../../constants/colors';
import styles from './style';

const SignupScreen = observer(({ navigation }) => {
  const { t } = useTranslation();
  const { signup, isLoadingAuth, authError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Debug log to track isLoadingAuth and authError changes
  useEffect(() => {
    console.log('[SignupScreen] isLoadingAuth changed:', isLoadingAuth);
  }, [isLoadingAuth]);

  useEffect(() => {
    console.log('[SignupScreen] authError changed:', authError);
  }, [authError]);

  const handleSignup = async () => {
    console.log('[SignupScreen] handleSignup - START', { 
      email: email.trim(), 
      hasPassword: !!password.trim(),
      passwordsMatch: password === confirmPassword,
      isLoadingAuth 
    });
    
    if (!email.trim() || !password.trim()) {
      console.log('[SignupScreen] handleSignup - Validation failed: empty email or password');
      return;
    }
    if (password !== confirmPassword) {
      console.log('[SignupScreen] handleSignup - Validation failed: passwords do not match');
      return;
    }
    
    console.log('[SignupScreen] handleSignup - Calling signup function...');
    console.log('[SignupScreen] handleSignup - isLoadingAuth before call:', isLoadingAuth);
    console.log('[SignupScreen] handleSignup - authError before call:', authError);
    
    const result = await signup(email.trim(), password);
    
    // Check error immediately and after a short delay to catch MobX updates
    console.log('[SignupScreen] handleSignup - signup result:', result);
    console.log('[SignupScreen] handleSignup - isLoadingAuth after call:', isLoadingAuth);
    console.log('[SignupScreen] handleSignup - authError after call (immediate):', authError);
    
    // Use setTimeout to check error after React/MobX has updated
    setTimeout(() => {
      console.log('[SignupScreen] handleSignup - authError after delay:', authError);
    }, 200);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('signup.title')}</Text>
      <Text style={styles.subtitle}>{t('signup.subtitle')}</Text>

      {authError && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{authError}</Text>
          {authError.includes('configuration-not-found') && (
            <Text style={styles.errorHint}>
              Please ensure Firebase Authentication is enabled in Firebase Console.
            </Text>
          )}
          {authError.includes('network-request-failed') && (
            <Text style={styles.errorHint}>
              Network error. Please check your internet connection and try again.
            </Text>
          )}
        </View>
      )}

      <TextInput
        style={styles.input}
        placeholder={t('signup.email')}
        placeholderTextColor={Colors.textPlaceholder}
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />

      <View style={styles.passwordContainer}>
        <TextInput
          style={styles.passwordInput}
          placeholder={t('signup.password')}
          placeholderTextColor={Colors.textPlaceholder}
          secureTextEntry={!showPassword}
          value={password}
          onChangeText={setPassword}
        />
        <TouchableOpacity
          style={styles.eyeIcon}
          onPress={() => setShowPassword(!showPassword)}
        >
          <FontAwesome
            name={showPassword ? 'eye-slash' : 'eye'}
            size={20}
            color={Colors.textSecondary}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.passwordContainer}>
        <TextInput
          style={styles.passwordInput}
          placeholder={t('signup.confirmPassword')}
          placeholderTextColor={Colors.textPlaceholder}
          secureTextEntry={!showConfirmPassword}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
        />
        <TouchableOpacity
          style={styles.eyeIcon}
          onPress={() => setShowConfirmPassword(!showConfirmPassword)}
        >
          <FontAwesome
            name={showConfirmPassword ? 'eye-slash' : 'eye'}
            size={20}
            color={Colors.textSecondary}
          />
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[styles.button, isLoadingAuth && styles.buttonDisabled]}
        onPress={handleSignup}
        disabled={isLoadingAuth}
      >
        <Text style={styles.buttonText}>{t('signup.button')}</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.linkContainer}>
        <Text style={styles.linkText}>{t('signup.loginLink')}</Text>
      </TouchableOpacity>
    </View>
  );
});

export default SignupScreen;

