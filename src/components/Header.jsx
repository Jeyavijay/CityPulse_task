import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import { getFontSize, getDimension } from '../utils/responsive';
import Colors from '../constants/colors';

const Header = ({ title = '', showBackButton = true, onBackPress }) => {
  const navigation = useNavigation();

  const handleBackPress = () => {
    if (onBackPress) {
      onBackPress();
    } else {
      navigation.goBack();
    }
  };

  return (
    <View style={styles.container}>
      {/* Back Button - Positioned absolutely on the left */}
      {showBackButton && (
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBackPress}
          activeOpacity={0.7}
        >
          <FontAwesome
            name="chevron-left"
            size={getDimension(16)}
            color={Colors.textPrimary}
          />
        </TouchableOpacity>
      )}
      {/* Title - Always centered with absolute positioning */}

      {title ? (
        <View style={styles.titleContainer}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: getDimension(60),
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.backgroundLight,
    paddingHorizontal: getDimension(10),
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backButton: {
    position: 'absolute',
    left: getDimension(1),
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    padding: getDimension(16),
    zIndex: 2,
  },
  titleContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
    paddingHorizontal: getFontSize(40),
  },
  title: {
    fontSize: getFontSize(20),
    fontWeight: 'bold',
    color: Colors.textPrimary,
    textAlign: 'center',
  },
});

export default Header;
