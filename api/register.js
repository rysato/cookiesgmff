/* global process */
import { serialize } from 'cookie';
import jwt from 'jsonwebtoken';

export default function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { username, password } = req.body;

  if (!username || !password) return res.status(400).send('Dados incompletos');

  const secret = process.env.JWT_SECRET || 'segredo_ultra_secreto';
  const token = jwt.sign({ username }, secret, { expiresIn: '7d' });

  const cookie = serialize('auth_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 60 * 60 * 24 * 7,
    path: '/'
  });

  res.setHeader('Set-Cookie', cookie);
  res.status(200).json({ message: 'Registrado com sucesso', user: { username } });
}