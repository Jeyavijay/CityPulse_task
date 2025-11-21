import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import FavouriteButton from './FavouriteButton';
import { getFontSize, getDimension } from '../utils/responsive';
import Colors from '../constants/colors';

const EventCard = ({ event, onPress }) => {
  const getEventImage = () => {
    return event.images?.[0]?.url || event.images?.[event.images.length - 1]?.url || null;
  };

  const getEventDate = () => {
    if (event.dates?.start?.localDate) {
      const date = new Date(event.dates.start.localDate);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    }
    return 'Date TBA';
  };

  const getVenueName = () => {
    return event._embedded?.venues?.[0]?.name || 'Venue TBA';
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

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.imageContainer}>
        {getEventImage() ? (
          <>
            <Image source={{ uri: getEventImage() }} style={styles.image} resizeMode="cover" />
            <View style={styles.imageGradientOverlay} />
            <View style={styles.favouriteButtonContainer}>
              <FavouriteButton event={event} />
            </View>
            <View style={styles.dateBadge}>
              <Text style={styles.dateBadgeText}>{getEventDate()}</Text>
            </View>
          </>
        ) : (
          <View style={styles.placeholderImage}>
            <FontAwesome name="calendar" size={getDimension(40)} color={Colors.primary} />
            <View style={styles.favouriteButtonContainer}>
              <FavouriteButton event={event} />
            </View>
          </View>
        )}
      </View>
      
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {event.name}
        </Text>
        
        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <FontAwesome name="map-marker" size={getDimension(14)} color={Colors.primary} />
            <Text style={styles.venue} numberOfLines={1}>
              {getVenueName()}
            </Text>
          </View>
        </View>

        {getEventTime() && (
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <FontAwesome name="clock-o" size={getDimension(14)} color={Colors.accent} />
              <Text style={styles.time}>{getEventTime()}</Text>
            </View>
          </View>
        )}

        <View style={styles.gradientAccent} />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.backgroundLight,
    marginHorizontal: getDimension(16),
    marginVertical: getDimension(12),
    borderRadius: getDimension(20),
    overflow: 'hidden',
    shadowColor: Colors.shadowDark,
    shadowOffset: { width: 0, height: getDimension(8) },
    shadowOpacity: 0.15,
    shadowRadius: getDimension(12),
    elevation: 8,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  imageContainer: {
    width: '100%',
    height: getDimension(220),
    position: 'relative',
    backgroundColor: Colors.backgroundGrey,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageGradientOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    backgroundColor: Colors.backgroundGrey,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  favouriteButtonContainer: {
    position: 'absolute',
    top: getDimension(12),
    right: getDimension(12),
    zIndex: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: getDimension(20),
    padding: getDimension(4),
  },
  dateBadge: {
    position: 'absolute',
    bottom: getDimension(12),
    left: getDimension(12),
    backgroundColor: Colors.primary,
    paddingHorizontal: getDimension(12),
    paddingVertical: getDimension(6),
    borderRadius: getDimension(20),
    shadowColor: Colors.shadowDark,
    shadowOffset: { width: 0, height: getDimension(2) },
    shadowOpacity: 0.3,
    shadowRadius: getDimension(4),
    elevation: 4,
  },
  dateBadgeText: {
    color: Colors.textWhite,
    fontSize: getFontSize(12),
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  content: {
    padding: getDimension(18),
    backgroundColor: Colors.backgroundLight,
  },
  title: {
    fontSize: getFontSize(20),
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: getDimension(12),
    lineHeight: getDimension(26),
    letterSpacing: -0.3,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: getDimension(8),
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  venue: {
    fontSize: getFontSize(14),
    color: Colors.textSecondary,
    marginLeft: getDimension(8),
    flex: 1,
    fontWeight: '500',
  },
  time: {
    fontSize: getFontSize(14),
    color: Colors.accent,
    marginLeft: getDimension(8),
    fontWeight: '600',
  },
  gradientAccent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: getDimension(4),
    backgroundColor: Colors.primary,
    opacity: 0.8,
  },
});

export default EventCard;

