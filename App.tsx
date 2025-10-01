import React, { useEffect, useState } from "react";
import { View, Text, TextInput, Button, FlatList, StyleSheet, Image } from "react-native";
import * as SQLite from "expo-sqlite"

export default function App() {

  type Contato = {
    id: number;
    nome: string;
    telefone: string;
    email: string;
  }

  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [contatos, setContatos] = useState<Contato[]>([]);
  const [db, setDb] = useState<SQLite.SQLiteDatabase | null>(null);

  useEffect(() => {
    const initDb = async () => {
      const database: SQLite.SQLiteDatabase =
        await SQLite.openDatabaseAsync("contatos.db");
      setDb(database);
      await database.execAsync(`
        CREATE TABLE IF NOT EXISTS contatos ( 
          id INTEGER PRIMARY KEY AUTOINCREMENT, 
          nome TEXT,
          telefone TEXT,
          email TEXT
        ); 
      `)
    };
    initDb();
  }, []);

  useEffect(() => {
    carregarContatos();
  }, [db]);

const adicionarContato = async () => {
  if (!db) return;
  if (nome.trim() === "" || telefone.trim() === "") return; // só nome e telefone são obrigatórios

  await db.runAsync(
    "INSERT INTO contatos(nome, telefone, email) VALUES (?,?,?);",
    [nome, telefone, email || null] // se email estiver vazio, insere null
  );

  setNome("");
  setTelefone("");
  setEmail("");
  carregarContatos();
};


  const carregarContatos = async () => {
    if (!db) return;
    const r = await db.getAllAsync<Contato>("SELECT * FROM contatos;");
    setContatos(r);
  }

  const atualizarContato = async (id: number, nome: string, telefone: string, email: string) => {
    if (!db) return;
    await db.runAsync(
      "UPDATE contatos SET nome = ?, telefone = ?, email = ? WHERE id = ?;",
      [nome, telefone, email, id]
    );
    carregarContatos();
  }

  const deletarContato = async (id: number) => {
    if (!db) return;
    await db.runAsync("DELETE FROM contatos WHERE id = ?;", [id]);
    carregarContatos();
  }

  return (
    <View style={styles.container}>
      <Image source={require('./assets/hornet.png')} style={styles.iconehornet} />
      <Text style={styles.titulo}>Meus Contatos</Text>
      <TextInput
        placeholder="Digite seu nome..."
        value={nome}
        onChangeText={setNome}
        style={styles.texto}
      />
      <TextInput
        placeholder="Digite seu telefone..."
        value={telefone}
        onChangeText={setTelefone}
        style={styles.texto}
      />
      <TextInput
        placeholder="Digite seu Email..."
        value={email}
        onChangeText={setEmail}
        style={styles.texto}
      />
      <Button title="Adicionar" onPress={adicionarContato} />

      <FlatList
        data={contatos}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.lista}>
            <View style={{ flexDirection: "column", flex: 1 }}>
              <Text style={styles.nome}>{item.nome}</Text>
              <Text>{item.telefone}</Text>
              <Text>{item.email}</Text>
            </View>

            <View style={{ flexDirection: "row", gap: 10 }}>
              <Button
                title="Editar"
                onPress={() =>
                  atualizarContato(item.id, "Novo nome", "0000-0000", "Novo email")
                }
              />
              <Button title="Excluir" onPress={() => deletarContato(item.id)} />
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  iconehornet: {
    width: 80,        // tamanho maior para destaque
    height: 80,
    borderRadius: 40, // circular
    alignSelf: "center", // centralizado
    marginBottom: 10, // espaço entre imagem e título
  },
  titulo: {
    fontSize: 20,
    marginBottom: 30,
    marginTop: 10,
    textAlign: "center",
    fontWeight: "bold",
  },
  lista: {
    flexDirection: "row", 
    justifyContent: "space-between",
    alignItems: "center",
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  texto: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 8,
    marginBottom: 10,
    borderRadius: 5,
  },
  nome: {
    fontWeight: "bold",
    marginBottom: 3,
  },
});
