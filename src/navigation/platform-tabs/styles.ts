import { StyleSheet } from 'react-native';
import Colors from '../../constants/Colors';
import { scale } from '../../constants/Layout';

const styles = StyleSheet.create({
  iosTabBarLabel: {
    fontSize: scale(9.5),
    fontWeight: '600',
  },
  androidContainer: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  androidTabBarStyle: {
    paddingBottom: 0,
    height: scale(65),
    elevation: 0,
    shadowColor: Colors.surface,
    backgroundColor: Colors.surface,
    borderTopWidth: 0,
    borderTopLeftRadius: scale(25),
    borderTopRightRadius: scale(25),
  },
  androidTabBarLabel: {
    fontSize: scale(12),
    fontWeight: '600',
    marginTop: scale(5),
  },
  androidTabBarIcon: {
    marginTop: scale(10),
  },
  topIndicator: {
    position: 'absolute',
    width: '100%',
    height: scale(3),
    backgroundColor: Colors.indigo,
    alignSelf: 'center',
    top: scale(-15),
    borderRadius: scale(30),
  },
});

export default styles;
