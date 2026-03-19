import axios from 'axios';

const http = axios.create({
    baseURL: 'https://api-fake-abastecimiento-entregas.onrender.com',
});

export default http;