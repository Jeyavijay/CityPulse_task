import { StyleSheet } from 'react-native';
import { getFontSize, getDimension } from '../../utils/responsive';
import Colors from '../../constants/colors';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    padding: getDimension(16),
    backgroundColor: Colors.errorBackground,
    margin: getDimension(16),
    borderRadius: getDimension(8),
  },
  errorText: {
    color: Colors.error,
    fontSize: getFontSize(14),
  },
  emptyContainer: {
    padding: getDimension(32),
    alignItems: 'center',
  },
  emptyText: {
    fontSize: getFontSize(16),
    color: Colors.textSecondary,
  },
  footerLoader: {
    padding: getDimension(16),
    alignItems: 'center',
  },
});

export default styles;

