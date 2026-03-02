import { SQLiteProvider } from "expo-sqlite"
import MyApp from "./App"

export default function App() {
  return (
    <SQLiteProvider
      databaseName="cards.db"
      assetSource={{
        assetId: require("../assets/cards.db"),
      }}
    >
      <MyApp />
    </SQLiteProvider>
  );
}
