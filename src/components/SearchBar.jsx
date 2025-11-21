import React from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import { useTranslation } from 'react-i18next';
import { getFontSize, getDimension } from '../utils/responsive';
import Colors from '../constants/colors';

const SearchBar = ({ keyword, city, onKeywordChange, onCityChange }) => {
  const { t } = useTranslation();
  
  return (
    <View style={styles.container}>
      <View style={styles.inputContainer}>
        <FontAwesome name="search" size={getDimension(16)} color={Colors.primary} style={styles.searchIcon} />
        <TextInput
          style={styles.input}
          placeholder={t('home.searchKeyword')}
          placeholderTextColor={Colors.textPlaceholder}
          value={keyword}
          onChangeText={onKeywordChange}
        />
      </View>
      <View style={styles.inputContainer}>
        <FontAwesome name="map-marker" size={getDimension(16)} color={Colors.primary} style={styles.searchIcon} />
        <TextInput
          style={styles.input}
          placeholder={t('home.searchCity')}
          placeholderTextColor={Colors.textPlaceholder}
          value={city}
          onChangeText={onCityChange}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: getDimension(16),
    backgroundColor: Colors.backgroundLight,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.backgroundGrey,
    borderRadius: getDimension(12),
    marginBottom: getDimension(12),
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: getDimension(12),
  },
  searchIcon: {
    marginRight: getDimension(10),
  },
  input: {
    flex: 1,
    padding: getDimension(14),
    fontSize: getFontSize(16),
    color: Colors.textPrimary,
  },
});

export default SearchBar;

