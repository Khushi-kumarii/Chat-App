import React from "react";
import { View, Text, Button, StyleSheet } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

// 1. Define your stack param list
type RootStackParamList = {
  Login: undefined;
  QRScan: undefined;
};

// 2. Type the props for this screen
type Props = NativeStackScreenProps<RootStackParamList, "Login">;

export default function LoginScreen({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        Open your Web app and go to "Login on Mobile" to scan the QR code.
      </Text>

      <Button
        title="Scan QR Code"
        onPress={() => navigation.navigate("QRScan")}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
  text: { fontSize: 18, marginBottom: 20, textAlign: "center" },
});
