import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import api from "../services/api";

export default function HomeScreen() {
  const [mechanics, setMechanics] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchMechanics();
  }, []);

  const fetchMechanics = async () => {
    try {
      const response = await api.get("/mechanics");
      // Adjust based on your API structure (response.data.data or response.data)
      const data = response.data.data || response.data;
      setMechanics(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err.message || "Failed to connect to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🏍️ Rider Buddy API Test</Text>
      <Text style={styles.subtitle}>Connected to 192.168.100.6:8000</Text>

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#FF6600"
          style={{ marginTop: 20 }}
        />
      ) : error ? (
        <Text style={styles.errorText}>Error: {error}</Text>
      ) : (
        <FlatList
          data={mechanics}
          keyExtractor={(item) =>
            item.id?.toString() || Math.random().toString()
          }
          style={{ width: "100%", marginTop: 20 }}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>
                {item.name || item.shop_name || "Mechanic"}
              </Text>
              <Text style={styles.cardText}>
                {item.address || "Location available"}
              </Text>
            </View>
          )}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              No mechanics returned from database.
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FFF",
  },
  subtitle: {
    fontSize: 14,
    color: "#4CAF50",
    marginTop: 4,
  },
  errorText: {
    color: "#FF5252",
    marginTop: 20,
    fontSize: 16,
  },
  card: {
    backgroundColor: "#1E1E1E",
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#FF6600",
  },
  cardTitle: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  cardText: {
    color: "#AAA",
    fontSize: 14,
    marginTop: 4,
  },
  emptyText: {
    color: "#888",
    marginTop: 20,
    textAlign: "center",
  },
});
