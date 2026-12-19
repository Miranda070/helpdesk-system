import type { HelpdeskApi } from '../types';
import { httpApi } from './http-api';
import { mockApi } from './mock';

export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

/** Único ponto de acesso a dados do app. Troque o mock pela API real no .env. */
export const api: HelpdeskApi = USE_MOCK ? mockApi : httpApi;
