import http from './http.js';

const endpoint = '/movimientos';

const getAll = () => http.get(endpoint);
const getByProductoId = (productoId) => http.get(`${endpoint}?productoId=${productoId}`);
const getByLoteId = (loteId) => http.get(`${endpoint}?loteId=${loteId}`);
const create = (data) => http.post(endpoint, data);

export default { getAll, getByProductoId, getByLoteId, create };