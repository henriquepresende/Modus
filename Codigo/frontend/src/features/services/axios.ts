import axios from 'axios';
import { API_BASE_URL } from '../../config/api.config';

export const axiosFabric = (headers = {}) => {
    const apiUrl = API_BASE_URL;
    const axiosIns = axios.create({
        baseURL: apiUrl,
        headers: {
            ...headers
        }
    });

    axiosIns.interceptors.request.use(
        async function (config) {
            try {
                const token = await localStorage.getItem('token');

                if (token) {
                    config.headers['Authorization'] = `Bearer ${token}`;
                }

                return config;
            } catch (error) {
                console.error('Erro ao recuperar token:', error);
                return config;
            }
        },
        function (error) {
            console.error('Erro no interceptor de request:', error);
            return Promise.reject(error);
        }
    );

    axiosIns.interceptors.response.use(
        response => response,
    );

    return axiosIns;
};

const axiosIns = axiosFabric();

export default axiosIns;