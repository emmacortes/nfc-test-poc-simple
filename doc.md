# Installation

## Android Setup
1.- Add NFC permission to `android/app/src/main/AndroidManifest.xml`
    ```xml
    <uses-permission android:name="android.permission.NFC" />
    ```
## iOS Setup
1.- Create/Update the application identity for the app with NFC capability (*NFC Tag Reading*)
2.- In Xcode, change the application identity to the one created in step 1 if needed
3.- In Xcode, make sure to select the correct team in **Signing & Capabilities** section
4.- Here add the NFC capability clicking on the **+ Capability** button (*Near Field Communication Tag Reading*, with this changes you should see an entitlements file)
5.- Edit the info.plist file and add the NFC capability *Privacy - NFC Scan Usage Description*

## Install Dependencies
1.- Run `yarn add react-native-nfc-manager`
2.- Run `cd ios && pod install`

## Differences between Android and iOS
### Android:
- The native NFC manager can be disabled by the user, so we need to check if it's enabled before starting the NFC feature
- Android doesn't have a built-in scan UI to show the user that the NFC is being scanned (create our own would be a plus for the UX)
#### iOS: 
- The native NFC manager is always enabled
- iOS has a built-in scan UI to show the user that the NFC is being scanned (but it's not customizable)