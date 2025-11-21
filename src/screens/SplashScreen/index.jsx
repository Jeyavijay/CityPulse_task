import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import Colors from '../../constants/colors';
import styles from './style';

// Splash screen is now controlled by RootNavigator
// It just displays the splash UI - navigation is handled at the navigator level
const SplashScreen = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>CityPulse</Text>
      <ActivityIndicator size="large" color={Colors.textWhite} style={styles.loader} />
    </View>
  );
};

export default SplashScreen;

