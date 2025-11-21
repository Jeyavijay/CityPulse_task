import React, { Component } from 'react';
import { StatusBar, StyleSheet, useColorScheme, LogBox, ErrorBoundary, View, Text } from 'react-native';
import { I18nextProvider } from 'react-i18next';
import './src/i18n'; // Initialize i18n
import i18n from './src/i18n';
import AppNavigator from './src/navigation/AppNavigator';
import { StoreProvider } from './src/stores/StoreContext';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

LogBox.ignoreLogs(['Setting a timer']);

// Error Boundary Component
class ErrorBoundaryClass extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('App Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
          <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 10 }}>
            Something went wrong
          </Text>
          <Text style={{ fontSize: 14, color: 'red', marginBottom: 20 }}>
            {this.state.error?.toString()}
          </Text>
          <Text style={{ fontSize: 12, color: 'gray' }}>
            Please restart the app
          </Text>
        </View>
      );
    }

    return this.props.children;
  }
}

const App = () => {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <ErrorBoundaryClass>
      <I18nextProvider i18n={i18n}>
        <StoreProvider>
          <SafeAreaProvider>
            <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
            <SafeAreaView
              style={styles.container}
              edges={['top', 'bottom', 'left', 'right']}
            >
              <AppNavigator />
            </SafeAreaView>
          </SafeAreaProvider>
        </StoreProvider>
      </I18nextProvider>
    </ErrorBoundaryClass>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;
