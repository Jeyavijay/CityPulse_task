import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

/**
 * Get dynamic font size based on screen width
 * @param {number} baseSize - Base font size (for iPhone width 375)
 * @returns {number} - Scaled font size
 */
export const getFontSize = (baseSize) => {
  return (width / 375) * baseSize; // 375 is base iPhone width
};

/**
 * Get dynamic dimension (width/height) based on screen width
 * @param {number} baseSize - Base dimension size (for iPhone width 375)
 * @returns {number} - Scaled dimension
 */
export const getDimension = (baseSize) => {
  return (width / 375) * baseSize;
};

/**
 * Get screen dimensions
 * @returns {Object} - { width, height }
 */
export const getScreenDimensions = () => {
  return { width, height };
};

export default {
  getFontSize,
  getDimension,
  getScreenDimensions,
  width,
  height,
};

