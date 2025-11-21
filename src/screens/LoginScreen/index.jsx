import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { observer } from 'mobx-react-lite';
import { useTranslation } from 'react-i18next';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import { useAuth } from '../../hooks/useAuth';
import Colors from '../../constants/colors';
import styles from './style';

const LoginScreen = observer(({ navigation }) => {
  const { t } = useTranslation();
  const { login, isLoadingAuth, authError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      return;
    }
    // Navigation will be handled automatically by RootNavigator when auth state changes
    await login(email.trim(), password);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('login.title')}</Text>
      <Text style={styles.subtitle}>{t('login.subtitle')}</Text>

      {authError && <Text style={styles.errorText}>{authError}</Text>}

      <TextInput
        style={styles.input}
        placeholder={t('login.email')}
        placeholderTextColor={Colors.textPlaceholder}
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />

      <View style={styles.passwordContainer}>
        <TextInput
          style={styles.passwordInput}
          placeholder={t('login.password')}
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

      <TouchableOpacity
        style={[styles.button, isLoadingAuth && styles.buttonDisabled]}
        onPress={handleLogin}
        disabled={isLoadingAuth}
      >
        <Text style={styles.buttonText}>{t('login.button')}</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Signup')} style={styles.linkContainer}>
        <Text style={styles.linkText}>{t('login.signupLink')}</Text>
      </TouchableOpacity>
    </View>
  );
});

export default LoginScreen;

