import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { db } from '../firebaseConfig';
import { collection, addDoc, getDocs, query, orderBy, serverTimestamp, where } from 'firebase/firestore';


export default function PesquisaScreen() {
  const [busca, setBusca] = useState('');
  const [carros, setCarros] = useState([]);
  const [loading, setLoading] = useState(false);

  const buscarCarros = async () => {
    setLoading(true);
    try {
      const colRef = collection(db, 'carros'); // mesma coleção do cadastro
      let q = query(colRef, orderBy('timestamp', 'desc'));

      if (busca.trim() !== '') {
        q = query(colRef, where('placa', '==', busca.trim().toUpperCase()));
      }

      const snapshot = await getDocs(q);
      const lista = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setCarros(lista);
    } catch (error) {
      console.error('Erro ao buscar:', error);
      alert(`Erro: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    buscarCarros();
  }, []);

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View style={styles.searchContainer}>
        <TextInput
          placeholder="Buscar pela placa"
          value={busca}
          onChangeText={setBusca}
          style={styles.input}
          autoCapitalize="characters"
        />
        <TouchableOpacity style={styles.button} onPress={buscarCarros}>
          <Ionicons name="search" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#2196F3" />
      ) : (
        <FlatList
          data={carros}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.item}>
              <Text style={styles.placa}>{item.placa}</Text>
              <Text>{item.nome}</Text>
              <Text>{item.marca} {item.modelo}</Text>
            </View>
          )}
          ListEmptyComponent={<Text style={styles.empty}>Nenhum carro encontrado</Text>}
        />
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa', padding: 16 },
  searchContainer: { flexDirection: 'row', marginBottom: 16 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 10,
    backgroundColor: '#fff',
  },
  button: {
    backgroundColor: '#2196F3',
    padding: 10,
    borderRadius: 8,
    marginLeft: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  item: {
    backgroundColor: '#fff',
    padding: 12,
    marginBottom: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#eee',
  },
  placa: { fontSize: 16, fontWeight: 'bold', color: '#e74c3c' },
  empty: { textAlign: 'center', color: '#888', marginTop: 20 },
});
