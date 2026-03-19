import http from './http.js';
import { generateCodigo } from '@/utils/codigo.util.js';

const endpoint = '/lotes';

const getAll = () => http.get(endpoint);
const getById = (id) => http.get(`${endpoint}/${id}`);
const getByProductoId = (productoId) => http.get(`${endpoint}?productoId=${productoId}`);
const create = (data) => http.post(endpoint, data);
const update = (id, data) => http.put(`${endpoint}/${id}`, data);
const patch = (id, data) => http.patch(`${endpoint}/${id}`, data);
const remove = (id) => http.delete(`${endpoint}/${id}`);
const genCodigo = () => generateCodigo(getAll, 'LT', 'codigoLote');

export default { getAll, getById, getByProductoId, create, update, patch, remove, genCodigo };