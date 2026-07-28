import {
  Dimensions,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { forwardRef, useState, useEffect } from 'react';

type AndroidPromptProps = {
  onCancelPress: () => void;
};

export const AndroidPrompt = forwardRef(
  ({ onCancelPress }: AndroidPromptProps, ref) => {
    const [isVisible, setIsVisible] = useState<boolean>(false);
    const [hintText, setHintText] = useState<string>('');

    const handleCancel = () => {
      setIsVisible(false);
      setHintText('');
      onCancelPress();
    };

    useEffect(() => {
      if (ref) {
        (ref as any).current = {
          setIsVisible,
          setHintText,
        };
      }
    }, [ref]);

    return (
      <Modal visible={isVisible} transparent={true}>
        <View style={styles.content}>
          <View style={[styles.backdrop, StyleSheet.absoluteFill]} />
          <View style={styles.prompt}>
            <Text style={styles.hint}>
              {hintText || 'Hold your phone close to the tag'}
            </Text>
            <TouchableOpacity style={styles.btn} onPress={handleCancel}>
              <Text>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  },
);

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  backdrop: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  prompt: {
    position: 'absolute',
    bottom: 0,
    left: 20,
    width: Dimensions.get('window').width - 2 * 20,
    backgroundColor: 'white',
    borderRadius: 8,
    paddingVertical: 60,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hint: {
    fontSize: 24,
    marginBottom: 20,
  },
  btn: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 15,
  },
});
