/* eslint-env node */
/* global process */
import { parse } from 'cookie';
import jwt from 'jsonwebtoken';

export default function handler(req, res) {
  const cookies = parse(req.headers.cookie || '');
  const token = cookies.auth_token;

  if (!token) {
    return res.status(200).json({ user: null });
  }

  try {
    const secret = process.env.JWT_SECRET || 'segredo_ultra_secreto';
    const decoded = jwt.verify(token, secret);
    return res.status(200).json({ user: decoded });
  } catch {
    return res.status(200).json({ user: null });
  }
}