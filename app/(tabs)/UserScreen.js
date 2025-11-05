import { useEffect, useState } from "react";
import { Button, FlatList, StyleSheet, Text, View } from "react-native";
import { addUser, getUsers } from "../api/UserService";

export default function UserScreen() {
  const [users, setUsers] = useState([]);

  const loadUsers = async () => {
    try {
      const data = await getUsers();
      setUsers(data);
    } catch (err) {
      console.error("Error fetching users:", err.message);
    }
  };

  const addTestUser = async () => {
    const newUser = {
      name: "ugur",
      password: "1234",
      lastOnlineDate: new Date().toISOString(),
    };
    await addUser(newUser);
    loadUsers();
  };

  useEffect(() => {
    loadUsers();
  }, []);

  return (
    <View style={styles.container}>
      <Button title="Add Test User" onPress={addTestUser} />
      <FlatList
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
  container: { flex: 1, padding: 20 },
  item: { fontSize: 16, marginVertical: 8 },
});
