import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Image, ActivityIndicator, TouchableOpacity } from 'react-native';
import { observer } from 'mobx-react-lite';
import { useTranslation } from 'react-i18next';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import i18n from '../../i18n';
import MapView, { Marker } from 'react-native-maps';
import GetLocation from 'react-native-get-location';
import { useLocationPermission } from '../../hooks/useLocationPermission';
import { calculateDistance, formatDistance } from '../../utils/distance';
import Header from '../../components/Header';
import FavouriteButton from '../../components/FavouriteButton';
import { getFontSize, getDimension } from '../../utils/responsive';
import Colors from '../../constants/colors';
import styles from './style';

const EventDetailsScreen = observer(({ route, navigation }) => {
  const { t } = useTranslation();
  const { event } = route.params || {};
  
  // Safety check - if event is not available, show error or return early
  if (!event) {
    return (
      <View style={styles.container}>
        <Header title={t('eventDetails.error') || 'Error'} showBackButton={true} onBackPress={() => navigation.goBack()} />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
          <Text style={{ color: Colors.error }}>Event details not available</Text>
        </View>
      </View>
    );
  }
  const { isGranted, requestPermission } = useLocationPermission({ autoRequest: true, required: false });
  const [currentLocation, setCurrentLocation] = useState(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [distance, setDistance] = useState(null);

  // Get current location when permission is granted
  useEffect(() => {
    if (isGranted) {
      getCurrentLocation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isGranted]);

  // Calculate distance when both locations are available
  useEffect(() => {
    const venueLocation = getVenueLocation();
    if (currentLocation && venueLocation) {
      const dist = calculateDistance(
        parseFloat(currentLocation.latitude),
        parseFloat(currentLocation.longitude),
        parseFloat(venueLocation.latitude),
        parseFloat(venueLocation.longitude)
      );
      setDistance(dist);
    } else {
      setDistance(null);
    }
  }, [currentLocation, event._embedded?.venues?.[0]?.location]);

  const getCurrentLocation = async () => {
    setIsLoadingLocation(true);
    try {
      const location = await GetLocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 15000,
      });
      setCurrentLocation({
        latitude: location.latitude,
        longitude: location.longitude,
      });
      console.log('[EventDetails] Current location:', location);
    } catch (error) {
      console.error('[EventDetails] Error getting current location:', error);
    } finally {
      setIsLoadingLocation(false);
    }
  };

  const getEventImage = () => {
    if (!event?.images || !Array.isArray(event.images) || event.images.length === 0) {
      return null;
    }
    return event.images[0]?.url || event.images[event.images.length - 1]?.url || null;
  };

  const getVenueLocation = () => {
    const venue = event._embedded?.venues?.[0];
    if (venue?.location) {
      return {
        latitude: parseFloat(venue.location.latitude),
        longitude: parseFloat(venue.location.longitude),
      };
    }
    return null;
  };

  const getVenueAddress = () => {
    const venue = event._embedded?.venues?.[0];
    if (venue) {
      const address = venue.address?.line1 || '';
      const city = venue.city?.name || '';
      const state = venue.state?.name || '';
      return [address, city, state].filter(Boolean).join(', ');
    }
    return t('eventDetails.addressNotAvailable');
  };

  const getEventDate = () => {
    if (event.dates?.start?.localDate) {
      const date = new Date(event.dates.start.localDate);
      const locale = i18n.language === 'ar' ? 'ar-SA' : 'en-US';
      return date.toLocaleDateString(locale, {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    }
    return t('eventDetails.dateNotAvailable');
  };

  const getEventTime = () => {
    if (event.dates?.start?.localTime) {
      const time = event.dates.start.localTime;
      const [hours, minutes] = time.split(':');
      const hour12 = parseInt(hours) % 12 || 12;
      const ampm = parseInt(hours) >= 12 ? 'PM' : 'AM';
      return `${hour12}:${minutes} ${ampm}`;
    }
    return null;
  };

  const getMapRegion = () => {
    const venueLocation = getVenueLocation();
    if (!venueLocation) return null;

    if (currentLocation && venueLocation) {
      // Calculate region that includes both locations
      const minLat = Math.min(currentLocation.latitude, venueLocation.latitude);
      const maxLat = Math.max(currentLocation.latitude, venueLocation.latitude);
      const minLon = Math.min(currentLocation.longitude, venueLocation.longitude);
      const maxLon = Math.max(currentLocation.longitude, venueLocation.longitude);

      const latDelta = (maxLat - minLat) * 1.5 + 0.01; // Add padding
      const lonDelta = (maxLon - minLon) * 1.5 + 0.01; // Add padding

      return {
        latitude: (minLat + maxLat) / 2,
        longitude: (minLon + maxLon) / 2,
        latitudeDelta: Math.max(latDelta, 0.01),
        longitudeDelta: Math.max(lonDelta, 0.01),
      };
    }

    // Default to venue location only
    return {
      latitude: venueLocation.latitude,
      longitude: venueLocation.longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    };
  };

  const venueLocation = getVenueLocation();
  const mapRegion = getMapRegion();

  return (
    <View style={styles.container}>
      <Header title={event.name} showBackButton={true} onBackPress={() => navigation.goBack()} />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.imageContainer}>
          {getEventImage() ? (
            <Image source={{ uri: getEventImage() }} style={styles.image} resizeMode="cover" />
          ) : (
            <View style={[styles.image, { backgroundColor: Colors.backgroundGrey, justifyContent: 'center', alignItems: 'center' }]}>
              <FontAwesome name="picture-o" size={getDimension(60)} color={Colors.primary} />
            </View>
          )}
          <View style={styles.favouriteContainer}>
            <FavouriteButton event={event} />
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.titleSection}>
            <Text style={styles.title}>{event.name}</Text>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <FontAwesome name="calendar" size={getDimension(16)} color={Colors.primary} />
              <Text style={styles.label}>{t('eventDetails.date')}</Text>
            </View>
            <Text style={styles.value}>{getEventDate()}</Text>
            {getEventTime() && (
              <View style={styles.dateTimeContainer}>
                <View style={styles.dateTimeItem}>
                  <FontAwesome name="clock" size={getDimension(14)} color={Colors.accent} />
                  <Text style={styles.dateTimeText}>{getEventTime()}</Text>
                </View>
              </View>
            )}
            <View style={styles.gradientBar} />
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <FontAwesome name="map-marker" size={getDimension(16)} color={Colors.primary} />
              <Text style={styles.label}>{t('eventDetails.venue')}</Text>
            </View>
            <Text style={styles.value}>{event._embedded?.venues?.[0]?.name || t('eventDetails.venueNotAvailable')}</Text>
            <Text style={styles.address}>{getVenueAddress()}</Text>
            <View style={styles.gradientBar} />
          </View>

          {event.info && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <FontAwesome name="info-circle" size={getDimension(16)} color={Colors.primary} />
                <Text style={styles.label}>{t('eventDetails.description')}</Text>
              </View>
              <Text style={styles.description}>{event.info}</Text>
              <View style={styles.gradientBar} />
            </View>
          )}

          {venueLocation && (
            <View style={styles.section}>
              <View style={styles.locationHeader}>
                <View style={styles.sectionHeader}>
                  <FontAwesome name="location-arrow" size={getDimension(16)} color={Colors.primary} />
                  <Text style={styles.label}>{t('eventDetails.location')}</Text>
                </View>
                {distance !== null && (
                  <View style={styles.distanceBadge}>
                    <FontAwesome name="map-marker" size={getDimension(12)} color={Colors.textWhite} />
                    <Text style={styles.distanceText}>
                      {formatDistance(distance)} {t('eventDetails.distanceAway')}
                    </Text>
                  </View>
                )}
              </View>
              {!isGranted && (
                <TouchableOpacity onPress={requestPermission} style={styles.enableLocationButton}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                    <FontAwesome name="location-arrow" size={getDimension(14)} color={Colors.textWhite} />
                    <Text style={[styles.enableLocationText, { marginLeft: getDimension(6) }]}>{t('eventDetails.enableLocation')}</Text>
                  </View>
                </TouchableOpacity>
              )}
              {isGranted && isLoadingLocation && (
                <View style={{ alignItems: 'center', padding: getDimension(12) }}>
                  <ActivityIndicator size="small" color={Colors.primary} />
                </View>
              )}
              {mapRegion && venueLocation && (
                <MapView
                  style={styles.map}
                  initialRegion={mapRegion}
                  region={mapRegion}
                  loadingEnabled={true}
                  loadingIndicatorColor={Colors.primary}
                >
                  {/* Event/Venue Marker */}
                  <Marker
                    coordinate={venueLocation}
                    title={event._embedded?.venues?.[0]?.name || 'Event Location'}
                    pinColor={Colors.primaryDark}
                  />
                  {/* Current Location Marker */}
                  {currentLocation && (
                    <Marker
                      coordinate={currentLocation}
                      title="Your Location"
                      pinColor={Colors.primary}
                    />
                  )}
                </MapView>
              )}
              <View style={styles.gradientBar} />
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
});

export default EventDetailsScreen;

