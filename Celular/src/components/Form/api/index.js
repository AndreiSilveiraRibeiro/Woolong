import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'https://beebop-bn2j.onrender.com';

const api = axios.create({
  
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  
});

api.interceptors.request.use(async (config) => {

  const token = await AsyncStorage.getItem('@Woolong:token');

  if (token) {

    config.headers.Authorization = `Bearer ${token}`;

  }

  return config;

});

export const login = async (nome, senha) => {

  const response = await api.post('/autenticacao/login', { nome, senha });

  return response.data;

};

export const cadastrar = async (dados) => {

  const response = await api.post('/autenticacao/registrar', dados);

  return response.data;
  
};

export const criarTransacaoPF = async (dados) => {

  const response = await api.post('/transacoes/pf', dados);

  return response.data;

};

export const criarTransacaoPJ = async (dados) => {

  const response = await api.post('/transacoes/pj', dados);
  return response.data;

};

export const  listarTransacoes = async () => {

  const response = await api.get('/transacoes');
  return response.data;

}

export default api;