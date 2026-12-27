import type { UsuarioAutenticado } from './types';

declare global {
  namespace Express {
    interface Request {
      user?: UsuarioAutenticado;
    }
  }
}

export {};
