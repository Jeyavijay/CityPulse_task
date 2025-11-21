import React, { useState } from 'react';
import { TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { observer } from 'mobx-react-lite';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import { useFavourites } from '../hooks/useFavourites';
import { getDimension } from '../utils/responsive';
import Colors from '../constants/colors';

const FavouriteButton = observer(({ event }) => {
  const { toggleFavourite, favourites } = useFavourites();
  const [isToggling, setIsToggling] = useState(false);
  
  // Access favourites array directly to ensure MobX tracks it
  // Check if event.id exists in favourites array
  // This ensures the component re-renders when favourites change
  const favourited = Array.isArray(favourites) && favourites.includes(event.id);

  const handleToggle = async () => {
    setIsToggling(true);
    await toggleFavourite(event);
    setIsToggling(false);
  };

  return (
    <TouchableOpacity
      style={styles.button}
      onPress={handleToggle}
      disabled={isToggling}
      activeOpacity={0.7}
    >
      {isToggling ? (
        <ActivityIndicator size="small" color={favourited ? Colors.favourite : Colors.textSecondary} />
      ) : (
        <FontAwesome
          name={favourited ? 'heart' : 'heart-o'}
          size={getDimension(22)}
          color={favourited ? Colors.favourite : Colors.textSecondary}
        />
      )}
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  button: {
    width: getDimension(36),
    height: getDimension(36),
    borderRadius: getDimension(18),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.transparent,
  },
});

export default FavouriteButton;

