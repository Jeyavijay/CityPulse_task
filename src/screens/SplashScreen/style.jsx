import { StyleSheet } from 'react-native';
import { getFontSize, getDimension } from '../../utils/responsive';
import Colors from '../../constants/colors';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.primary,
  },
  title: {
    fontSize: getFontSize(42),
    fontWeight: '800',
    color: Colors.textWhite,
    marginBottom: getDimension(24),
    letterSpacing: 1,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  loader: {
    marginTop: getDimension(20),
  },
});

export default styles;

