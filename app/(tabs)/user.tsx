import { useEffect, useState } from "react";
import { Button, FlatList, StyleSheet, Text, View } from "react-native";
import { addUser, getUsers } from "../api/UserService";

type User = {
  id: number | string;
  name: string;
  password: string;
  lastOnlineDate?: string;
};

export default function UserScreen() {
  const [users, setUsers] = useState<User[]>([]);

  const loadUsers = async () => {
    try {
      const data = await getUsers();
      console.log("Fetched users:", data);
      setUsers(data);
    } catch (err) {
      if (err instanceof Error) {
        console.error("Error fetching users:", err.message);
      } else {
        console.error("Error fetching users:", String(err));
      }
    }
  };

  const addTestUser = async () => {
    console.log("Add Test User button pressed");
    const newUser = {
      id:2,
      name: "ugur",
      password: "1234",
      lastOnlineDate: new Date().toISOString(),
    };
    console.log("Adding", newUser);
    await addUser(newUser);
    loadUsers();
  };

  useEffect(() => {
    loadUsers();
  }, []);

  return (
    <View style={styles.container}>
      <Button title="Add Test User" onPress={addTestUser} />
      <FlatList<User>
        data={users}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <Text style={styles.item}>{item.name} ({item.password})</Text>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, marginTop: 50 },
  item: { fontSize: 16, marginVertical: 8 },
});
