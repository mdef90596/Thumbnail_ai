import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export async function fetchChannelThumbnails(url) {
  const { data } = await api.post('/channel', { url });
  return data;
}

export async function fetchHistory() {
  const { data } = await api.get('/channel/history');
  return data;
}
