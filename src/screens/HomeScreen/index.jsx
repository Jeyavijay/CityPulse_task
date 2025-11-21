import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { observer } from 'mobx-react-lite';
import { useTranslation } from 'react-i18next';
import { useEvents } from '../../hooks/useEvents';
import { useDebounce } from '../../hooks/useDebounce';
import Header from '../../components/Header';
import SearchBar from '../../components/SearchBar';
import EventCard from '../../components/EventCard';
import Colors from '../../constants/colors';
import styles from './style';

const HomeScreen = observer(({ navigation }) => {
  const { t } = useTranslation();
  const [keyword, setKeyword] = useState('');
  const [city, setCity] = useState('');
  
  // Debounce keyword and city changes with 300ms delay
  const debouncedKeyword = useDebounce(keyword, 300);
  const debouncedCity = useDebounce(city, 300);
  
  const { events, loading, error, hasMore, searchEvents, loadMore } = useEvents(debouncedKeyword, debouncedCity);

  // Trigger search when debounced values change
  useEffect(() => {
    if (debouncedKeyword || debouncedCity) {
      searchEvents(debouncedKeyword, debouncedCity, 0);
    } else {
      // Clear events if both are empty
      searchEvents('', '', 0);
    }
  }, [debouncedKeyword, debouncedCity, searchEvents]);

  const handleSearch = () => {
    // Use current (non-debounced) values for manual refresh
    if (keyword || city) {
      searchEvents(keyword, city, 0);
    } else {
      searchEvents('', '', 0);
    }
  };

  const renderEvent = ({ item }) => (
    <EventCard
      event={item}
      onPress={() => navigation.navigate('EventDetails', { event: item })}
    />
  );

  const renderFooter = () => {
    if (!loading) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={Colors.primary} />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Header title={t('home.title')} showBackButton={false} />
      <SearchBar
        keyword={keyword}
        city={city}
        onKeywordChange={setKeyword}
        onCityChange={setCity}
      />
      
      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {loading && events.length === 0 ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={events}
          renderItem={renderEvent}
          keyExtractor={(item) => item.id}
          onEndReached={hasMore ? loadMore : null}
          onEndReachedThreshold={0.5}
          ListFooterComponent={renderFooter}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>{t('home.noEvents')}</Text>
            </View>
          }
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={handleSearch} />
          }
        />
      )}
    </View>
  );
});

export default HomeScreen;

