import http from './http.js';
import { generateCodigo } from '@/utils/codigo.util.js';

const endpoint = '/solicitudes';

const getAll = () => http.get(endpoint);
const getById = (id) => http.get(`${endpoint}/${id}`);
const getByOllaId = (ollaId) => http.get(`${endpoint}?ollaId=${ollaId}`);
const create = (data) => http.post(endpoint, data);
const update = (id, data) => http.put(`${endpoint}/${id}`, data);
const patch = (id, data) => http.patch(`${endpoint}/${id}`, data);
const remove = (id) => http.delete(`${endpoint}/${id}`);
const genCodigo = () => generateCodigo(getAll, 'SOL', 'codigo');

const checkDuplicada = async (ollaId, periodo, excludeId) => {
    const response = await getAll();
    return response.data.some(
        (s) => s.ollaId === ollaId && s.periodo === periodo && s.estado !== 'Cancelada' && s.id !== excludeId
    );
};

export default { getAll, getById, getByOllaId, create, update, patch, remove, genCodigo, checkDuplicada };