import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { db } from '../firebaseConfig';
import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore';

export default function CadastroScreen() {
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [marca, setMarca] = useState('');
  const [modelo, setModelo] = useState('');
  const [placa, setPlaca] = useState('');
  const [cor, setCor] = useState('');
  const [ano, setAno] = useState('');
  const [vaga, setVaga] = useState('');
  const [observacao, setObservacao] = useState('');
  const [carros, setCarros] = useState([]);
  const [loading, setLoading] = useState(false);
  const [cadastrando, setCadastrando] = useState(false);
  const [editandoId, setEditandoId] = useState(null);

  // --- Função para formatar o telefone ---
  const formatarTelefone = (text) => {
    const numbers = text.replace(/\D/g, '');
    if (numbers.length <= 11) {
      let formatted = numbers;
      if (numbers.length > 2)
        formatted = `(${numbers.substring(0, 2)}) ${numbers.substring(2)}`;
      if (numbers.length > 7)
        formatted = `(${numbers.substring(0, 2)}) ${numbers.substring(
          2,
          7
        )}-${numbers.substring(7, 11)}`;
      return formatted;
    }
    return numbers.substring(0, 15);
  };

  const formatarTelefoneExibicao = (tel) => {
    const numbers = tel.replace(/\D/g, '');
    if (numbers.length === 11)
      return `(${numbers.substring(0, 2)}) ${numbers.substring(
        2,
        7
      )}-${numbers.substring(7)}`;
    if (numbers.length === 10)
      return `(${numbers.substring(0, 2)}) ${numbers.substring(
        2,
        6
      )}-${numbers.substring(6)}`;
    return tel;
  };

  // --- Cadastrar ou Atualizar ---
  const executarCadastro = async () => {
    if (!nome || !telefone || !marca || !modelo || !placa || !vaga) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    const telefoneNumeros = telefone.replace(/\D/g, '');
    if (telefoneNumeros.length < 10) {
      Alert.alert('Erro', 'Telefone inválido.');
      return;
    }

    setCadastrando(true);

    try {
      if (editandoId) {
        // Atualizar
        const docRef = doc(db, 'carros', editandoId);
        await updateDoc(docRef, {
          nome: nome.trim(),
          telefone: telefoneNumeros,
          marca: marca.trim(),
          modelo: modelo.trim(),
          placa: placa.trim().toUpperCase(),
          cor: cor.trim(),
          ano: ano.trim(),
          vaga: vaga.trim(),
          observacao: observacao.trim(),
        });
        Alert.alert('✏️ Atualizado', 'Dados do carro atualizados com sucesso!');
      } else {
        // Novo cadastro
        await addDoc(collection(db, 'carros'), {
          nome: nome.trim(),
          telefone: telefoneNumeros,
          marca: marca.trim(),
          modelo: modelo.trim(),
          placa: placa.trim().toUpperCase(),
          cor: cor.trim(),
          ano: ano.trim(),
          vaga: vaga.trim(),
          observacao: observacao.trim(),
          timestamp: serverTimestamp(),
        });
        Alert.alert('✅ Sucesso', 'Carro cadastrado com sucesso!');
      }

      limparCampos();
      carregarCarros();
    } catch (error) {
      console.error('Erro ao salvar:', error);
      Alert.alert('Erro ao salvar', error.message);
    } finally {
      setCadastrando(false);
    }
  };

  const limparCampos = () => {
    setNome('');
    setTelefone('');
    setMarca('');
    setModelo('');
    setPlaca('');
    setCor('');
    setAno('');
    setVaga('');
    setObservacao('');
    setEditandoId(null);
  };

  // --- Carregar carros ---
  const carregarCarros = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'carros'), orderBy('timestamp', 'desc'));
      const snapshot = await getDocs(q);
      const lista = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setCarros(lista);
    } catch (error) {
      Alert.alert('Erro ao carregar carros', error.message);
    } finally {
      setLoading(false);
    }
  };

  // --- Excluir carro ---
  const excluirCarro = async (id) => {
    Alert.alert('Excluir', 'Tem certeza que deseja excluir este carro?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteDoc(doc(db, 'carros', id));
            Alert.alert('🗑️ Excluído', 'Carro removido com sucesso!');
            carregarCarros();
          } catch (error) {
            Alert.alert('Erro ao excluir', error.message);
          }
        },
      },
    ]);
  };

  // --- Editar carro ---
  const editarCarro = (carro) => {
    setNome(carro.nome);
    setTelefone(formatarTelefoneExibicao(carro.telefone));
    setMarca(carro.marca);
    setModelo(carro.modelo);
    setPlaca(carro.placa);
    setCor(carro.cor || '');
    setAno(carro.ano || '');
    setVaga(carro.vaga || '');
    setObservacao(carro.observacao || '');
    setEditandoId(carro.id);
  };

  useEffect(() => {
    carregarCarros();
  }, []);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.title}>
          {editandoId ? '✏️ Editar Veículo' : '🚗 Cadastro de Carros'}
        </Text>

        <View style={styles.form}>
          <TextInput placeholder="Nome do proprietário" value={nome} onChangeText={setNome} style={styles.input} />
          <TextInput placeholder="Telefone" value={telefone} onChangeText={(t) => setTelefone(formatarTelefone(t))} style={styles.input} keyboardType="phone-pad" />
          <TextInput placeholder="Marca" value={marca} onChangeText={setMarca} style={styles.input} />
          <TextInput placeholder="Modelo" value={modelo} onChangeText={setModelo} style={styles.input} />
          <TextInput placeholder="Placa" value={placa} onChangeText={setPlaca} style={styles.input} maxLength={7} autoCapitalize="characters" />
          <TextInput placeholder="Cor" value={cor} onChangeText={setCor} style={styles.input} />
          <TextInput placeholder="Ano" value={ano} onChangeText={setAno} style={styles.input} keyboardType="numeric" />
          <TextInput placeholder="Número da vaga" value={vaga} onChangeText={setVaga} style={styles.input} keyboardType="numeric" />
          <TextInput placeholder="Observações" value={observacao} onChangeText={setObservacao} style={[styles.input, { height: 60 }]} multiline />

          {cadastrando ? (
            <ActivityIndicator size="large" color="#2196F3" />
          ) : (
            <>
              <Button
                title={editandoId ? 'Salvar Alterações' : 'Cadastrar'}
                onPress={executarCadastro}
                color={editandoId ? '#FF9800' : '#2196F3'}
              />
              {editandoId && (
                <View style={{ marginTop: 10 }}>
                  <Button title="Cancelar edição" onPress={limparCampos} color="#9E9E9E" />
                </View>
              )}
            </>
          )}
        </View>

        <View>
          <Text style={styles.subtitle}>📋 Carros cadastrados: {carros.length}</Text>
          {loading ? (
            <ActivityIndicator size="small" color="#666" />
          ) : carros.length === 0 ? (
            <Text style={styles.empty}>Nenhum carro cadastrado</Text>
          ) : (
            carros.map((carro) => (
              <View key={carro.id} style={styles.carroItem}>
                <Text style={styles.placa}>{carro.placa}</Text>
                <Text>👤 {carro.nome}</Text>
                <Text>📞 {formatarTelefoneExibicao(carro.telefone)}</Text>
                <Text>🚘 {carro.marca} {carro.modelo}</Text>
                {carro.cor ? <Text>🎨 Cor: {carro.cor}</Text> : null}
                {carro.ano ? <Text>📅 Ano: {carro.ano}</Text> : null}
                {carro.vaga ? <Text>🅿️ Vaga: {carro.vaga}</Text> : null}
                {carro.observacao ? <Text>🗒️ {carro.observacao}</Text> : null}

                <View style={styles.buttonsRow}>
                  <TouchableOpacity
                    style={[styles.btn, styles.btnEdit]}
                    onPress={() => editarCarro(carro)}
                  >
                    <Text style={styles.btnText}>✏️ Editar</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.btn, styles.btnDelete]}
                    onPress={() => excluirCarro(carro.id)}
                  >
                    <Text style={styles.btnText}>🗑️ Excluir</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  scrollContainer: { padding: 16 },
  title: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginVertical: 20 },
  form: { backgroundColor: '#fff', padding: 20, borderRadius: 10, marginBottom: 20 },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 10, marginBottom: 10, borderRadius: 8 },
  subtitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  carroItem: { backgroundColor: '#fff', padding: 12, marginBottom: 10, borderRadius: 8, borderWidth: 1, borderColor: '#eee' },
  placa: { fontSize: 16, fontWeight: 'bold', color: '#e74c3c' },
  empty: { textAlign: 'center', color: '#888', fontStyle: 'italic', marginTop: 20 },
  buttonsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  btn: { flex: 1, padding: 8, borderRadius: 6, alignItems: 'center', marginHorizontal: 5 },
  btnEdit: { backgroundColor: '#FFC107' },
  btnDelete: { backgroundColor: '#E53935' },
  btnText: { color: '#fff', fontWeight: 'bold' },
});
