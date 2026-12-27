import React from 'react';
import {StatusBar} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {NoticeProvider} from './src/components/UI';
import {AppProvider} from './src/context/AppContext';
import Shell from './src/screens/Shell';
export default function App(){
  return <SafeAreaProvider><StatusBar barStyle="dark-content"/><NoticeProvider><AppProvider><Shell/></AppProvider></NoticeProvider></SafeAreaProvider>;
}
