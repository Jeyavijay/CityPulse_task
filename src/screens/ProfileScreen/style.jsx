import { StyleSheet } from 'react-native';
import { getFontSize, getDimension } from '../../utils/responsive';
import Colors from '../../constants/colors';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: getDimension(16),
  },
  section: {
    backgroundColor: Colors.backgroundLight,
    padding: getDimension(16),
    marginBottom: getDimension(12),
    borderRadius: getDimension(8),
  },
  label: {
    fontSize: getFontSize(14),
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: getDimension(8),
    textTransform: 'uppercase',
  },
  value: {
    fontSize: getFontSize(18),
    color: Colors.textPrimary,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  switchLabelContainer: {
    flex: 1,
    marginRight: getDimension(8),
  },
  switchLabel: {
    fontSize: getFontSize(16),
    color: Colors.textPrimary,
  },
  switchSubLabel: {
    fontSize: getFontSize(12),
    color: Colors.textSecondary,
    marginTop: getDimension(4),
  },
  logoutButton: {
    backgroundColor: Colors.error,
    borderRadius: getDimension(8),
    padding: getDimension(16),
    alignItems: 'center',
    marginTop: getDimension(24),
  },
  logoutText: {
    color: Colors.textWhite,
    fontSize: getFontSize(16),
    fontWeight: '600',
  },
});

export default styles;

