/* global process */
import { serialize } from 'cookie';
import jwt from 'jsonwebtoken';

async function parseJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;

  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
    });
    req.on('end', () => {
      if (!data) return resolve({});
      try {
        resolve(JSON.parse(data));
      } catch (error) {
        reject(error);
      }
    });
    req.on('error', reject);
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  let body = {};
  try {
    body = await parseJsonBody(req);
  } catch {
    return res.status(400).json({ message: 'JSON invalido' });
  }

  const { username, password } = body;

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