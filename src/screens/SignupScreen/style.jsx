import { StyleSheet } from 'react-native';
import { getFontSize, getDimension } from '../../utils/responsive';
import Colors from '../../constants/colors';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: getDimension(24),
    justifyContent: 'center',
    backgroundColor: Colors.background,
  },
  title: {
    fontSize: getFontSize(32),
    fontWeight: 'bold',
    marginBottom: getDimension(8),
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: getFontSize(16),
    color: Colors.textSecondary,
    marginBottom: getDimension(32),
  },
  input: {
    backgroundColor: Colors.backgroundLight,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: getDimension(8),
    padding: getDimension(16),
    marginBottom: getDimension(16),
    fontSize: getFontSize(16),
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.backgroundLight,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: getDimension(8),
    marginBottom: getDimension(16),
  },
  passwordInput: {
    flex: 1,
    padding: getDimension(16),
    fontSize: getFontSize(16),
  },
  eyeIcon: {
    padding: getDimension(16),
    paddingLeft: getDimension(8),
  },
  button: {
    backgroundColor: Colors.primary,
    borderRadius: getDimension(8),
    padding: getDimension(16),
    alignItems: 'center',
    marginTop: getDimension(8),
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: Colors.textWhite,
    fontSize: getFontSize(16),
    fontWeight: '600',
  },
  linkContainer: {
    marginTop: getDimension(24),
    alignItems: 'center',
  },
  linkText: {
    color: Colors.primary,
    fontSize: getFontSize(14),
  },
  errorContainer: {
    backgroundColor: Colors.errorBackground,
    padding: getDimension(12),
    borderRadius: getDimension(8),
    marginBottom: getDimension(16),
    borderWidth: 1,
    borderColor: Colors.error,
  },
  errorText: {
    color: Colors.error,
    fontSize: getFontSize(14),
    fontWeight: '600',
    marginBottom: getDimension(4),
  },
  errorHint: {
    color: Colors.errorDark,
    fontSize: getFontSize(12),
    fontStyle: 'italic',
  },
});

export default styles;

