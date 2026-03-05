import { Buffer } from "buffer"
import { useSQLiteContext } from "expo-sqlite"
import React, { FC, PropsWithChildren, useState } from "react"
import {
  Alert,
  Button,
  PermissionsAndroid,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native"
import {
  BLEPrinter,
  IBLEPrinter,
} from "react-native-thermal-receipt-printer-image-qr"

const sleep = (ms: number) => {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
};

export default function App() {
  const [printer, setPrinter] = useState<IBLEPrinter>();
  const db = useSQLiteContext();

  // Initialize and Find Printer
  const setupPrinter = async () => {
    try {
      await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      ]);

      await BLEPrinter.init();
      const devices = await BLEPrinter.getDeviceList();

      const target = devices.find(
        (d) => d.device_name.includes("210") || d.device_name.includes("MTP"),
      );

      if (target) {
        await BLEPrinter.connectPrinter(target.inner_mac_address);
        setPrinter(target);
        Alert.alert("Success", `Connected to ${target.device_name}`);
      } else {
        Alert.alert(
          "Not Found",
          "Please pair PT-210 in Android Bluetooth settings first.",
        );
      }
    } catch (err) {
      console.error("Setup Error:", err);
    }
  };

  const handlePrint = async (cmc: number) => {
    if (!printer) return Alert.alert("Connect first");

    const randomCard: {
      name: string;
      mana_cost: string;
      type_line: string;
      oracle_text: string;
      power: string;
      toughness: string;
      image: Uint8Array;
    } | null = await db.getFirstAsync(
      `SELECT * FROM cards WHERE cmc = ${cmc} ORDER BY RANDOM() LIMIT 1`,
    );

    if (!randomCard) {
      BLEPrinter.printText("Could not fetch card Sadge\n");
      return;
    }

    BLEPrinter.printText(`${randomCard.name}\n`);
    await sleep(50);
    if (randomCard.mana_cost.length !== 0) {
      BLEPrinter.printText(`${randomCard.mana_cost}\n`);
      await sleep(50);
    }
    BLEPrinter.printImageBase64(
      Buffer.from(randomCard.image).toString("base64"),
      {
        imageWidth: 384, // PT-210 printable area
        imageHeight: 280, // Adjust to your actual image height
      },
    );
    await sleep(50);
    BLEPrinter.printText(`${randomCard.type_line.replaceAll("—", "-")}\n`);
    await sleep(50);
    BLEPrinter.printText(
      `${randomCard.oracle_text.replaceAll("—", "-").replaceAll("•", "-")}\n`,
    );
    await sleep(50);
    BLEPrinter.printText(`${randomCard.power}/${randomCard.toughness}\n\n`);
  };

  return (
    <View
      style={{
        flex: 1,
        flexDirection: "column",
        paddingBlock: 64,
        paddingInline: 32,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "center",
          alignItems: "center",
          gap: 16,
          marginBottom: 16,
        }}
      >
        <Button
          title="Get Permissions"
          onPress={async () => {
            const granted = await PermissionsAndroid.requestMultiple([
              PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
              PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
              PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
            ]);

            Alert.alert(
              `${granted["android.permission.BLUETOOTH_SCAN"]}, ${granted["android.permission.BLUETOOTH_CONNECT"]}, ${granted["android.permission.ACCESS_FINE_LOCATION"]}`,
            );
          }}
        />
        <Button title="Connect Printer" onPress={setupPrinter} />
      </View>
      <View
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <Row>
          <CustomButton cmc={1} handler={handlePrint} />
          <CustomButton cmc={2} handler={handlePrint} />
          <CustomButton cmc={3} handler={handlePrint} />
        </Row>
        <Row>
          <CustomButton cmc={4} handler={handlePrint} />
          <CustomButton cmc={5} handler={handlePrint} />
          <CustomButton cmc={6} handler={handlePrint} />
        </Row>
        <Row>
          <CustomButton cmc={7} handler={handlePrint} />
          <CustomButton cmc={8} handler={handlePrint} />
          <CustomButton cmc={9} handler={handlePrint} />
        </Row>
        <Row>
          <CustomButton cmc={10} handler={handlePrint} />
          <CustomButton cmc={11} handler={handlePrint} />
          <CustomButton cmc={12} handler={handlePrint} />
        </Row>
        <Row>
          <CustomButton cmc={13} handler={handlePrint} />
          <CustomButton cmc={15} handler={handlePrint} />
          <CustomButton cmc={16} handler={handlePrint} />
        </Row>
      </View>
    </View>
  );
}

const Row: FC<PropsWithChildren> = ({ children }) => {
  return (
    <View
      style={{
        display: "flex",
        flexDirection: "row",
        justifyContent: "center",
        gap: 16,
      }}
    >
      {children}
    </View>
  );
};

const CustomButton: FC<{
  cmc: number;
  handler: (cmc: number) => void;
}> = ({ cmc, handler }) => {
  return (
    <TouchableOpacity
      onPress={() => handler(cmc)}
      style={styles.buttonContainer}
    >
      <Text style={styles.buttonText}>{cmc}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  buttonContainer: {
    backgroundColor: "#000", // Classic blue
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 8,
    elevation: 3, // Shadow for Android
    shadowColor: "#000", // Shadow for iOS
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
  },
});
