/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import {
  StatusBar,
  StyleSheet,
  useColorScheme,
  View,
  Text,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import NfcManager, { NfcTech } from 'react-native-nfc-manager';
import { useEffect, useRef, useState } from 'react';
import { AndroidPrompt } from './AndroidPrompt';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <AppContent />
    </SafeAreaProvider>
  );
}

function AppContent() {
  const [counter, setCounter] = useState<number>(0);
  const [listOfTags, setListOfTags] = useState<string[]>([]);
  const [hasNFC, setHasNFC] = useState<boolean>(false);
  const [hasNFCEnabled, setHasNFCEnabled] = useState<boolean>(false);
  const promptRef = useRef<any>(null);

  const clearTags = () => {
    setListOfTags([]);
  };

  const clearCounter = () => {
    setCounter(0);
  };

  async function readNdef() {
    try {
      if (Platform.OS === 'android') {
        promptRef.current?.setIsVisible(true);
        promptRef.current?.setHintText('Hold your phone close to the tag');
      }
      // register for the NFC tag with NDEF in it
      await NfcManager.requestTechnology(NfcTech.Ndef);
      // the resolved tag object will contain `ndefMessage` property
      const tag = await NfcManager.getTag();
      console.warn('Tag found', tag);
      setListOfTags(prev => {
        if (tag?.id) {
          return [...prev, tag.id];
        }
        return prev;
      });
      setCounter(prev => prev + 1);
    } catch (ex) {
      console.warn('Oops!', ex);
    } finally {
      // stop the nfc scanning
      NfcManager.cancelTechnologyRequest();
      promptRef.current?.setIsVisible(false);
    }
  }

  const handleCancelPress = () => {
    NfcManager.cancelTechnologyRequest();
  };

  const restart = () => {
    clearTags();
    clearCounter();
  };

  useEffect(() => {
    const checkNFC = async () => {
      const isSupported = await NfcManager.isSupported();
      if (isSupported) {
        await NfcManager.start();
        const isEnabled = await NfcManager.isEnabled();
        setHasNFCEnabled(isEnabled);
      }
      setHasNFC(isSupported);
    };
    checkNFC();
  }, []);

  if (!hasNFC) {
    return (
      <View style={styles.container}>
        <Text>NFC is not supported on this device</Text>
      </View>
    );
  }

  if (!hasNFCEnabled) {
    return (
      <View style={styles.container}>
        <Text>NFC is not enabled on this device</Text>
        <TouchableOpacity
          style={styles.button}
          onPress={() => NfcManager.goToNfcSetting()}
        >
          <Text style={styles.buttonText}>Enable NFC</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.button}
          onPress={async () => {
            const isEnabled = await NfcManager.isEnabled();
            setHasNFCEnabled(isEnabled);
          }}
        >
          <Text style={styles.buttonText}>Check Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text>Counter: {counter}</Text>
      <Text>Tags: {listOfTags.length}</Text>
      {listOfTags.map((tag, index) => (
        <Text key={index}>{tag}</Text>
      ))}
      <TouchableOpacity style={styles.button} onPress={readNdef}>
        <Text style={styles.buttonText}>Scan a Tag</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.button}
        onPress={restart}
        disabled={counter === 0 && listOfTags.length === 0}
      >
        <Text style={styles.buttonText}>Restart</Text>
      </TouchableOpacity>
      <AndroidPrompt ref={promptRef} onCancelPress={handleCancelPress} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  button: {
    padding: 10,
    backgroundColor: '#007AFF',
    borderRadius: 5,
  },
  buttonText: {
    color: 'white',
  },
});

export default App;
