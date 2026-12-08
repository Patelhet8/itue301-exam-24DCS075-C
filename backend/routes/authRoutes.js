const r = require('express').Router();
const C = require('../models/Customer');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const auth = require('../middleware/authGuard');
const { wrap, fail } = require('./util');

r.post('/register', wrap(async (req, res) => {
  const { name, email, password, phone } = req.body;
  if (typeof password !== 'string' || password.length < 6) return fail(res, 400, 'Password needs 6 characters');
  const c = await C.create({ name, email, phone, password: await bcrypt.hash(password, 10), role: 'customer' });
  res.status(201).json({ id: c.id, name: c.name, email: c.email, role: c.role });
}));

r.post('/login', wrap(async (req, res) => {
  const { email, password } = req.body;
  if (typeof email !== 'string' || typeof password !== 'string') return fail(res, 400, 'Email and password required');
  const c = await C.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!c || !await bcrypt.compare(password, c.password)) return fail(res, 401, 'Invalid credentials');
  res.json({
    customer: { id: c.id, name: c.name, email: c.email },
    role: c.role,
    token: jwt.sign({ id: c.id, role: c.role }, process.env.JWT_SECRET, { expiresIn: '1h' })
  });
}));

r.get('/me', auth, wrap(async (req, res) => {
  const c = await C.findById(req.user.id).select('name email phone role');
  if (!c) return fail(res, 404, 'Account not found');
  res.json({ id: c.id, name: c.name, email: c.email, phone: c.phone || '', role: c.role });
}));

r.patch('/me', auth, wrap(async (req, res) => {
  const { name, email, phone } = req.body;
  if (
    typeof name !== 'string' ||
    !name.trim() ||
    typeof email !== 'string' ||
    !/^\S+@\S+\.\S+$/.test(email.trim()) ||
    (phone !== undefined && typeof phone !== 'string')
  ) return fail(res, 400, 'Enter a valid name, email and phone');
  const c = await C.findByIdAndUpdate(
    req.user.id,
    { $set: { name: name.trim(), email: email.trim().toLowerCase(), phone: phone || '' } },
    { new: true, runValidators: true }
  ).select('name email phone role');
  if (!c) return fail(res, 404, 'Account not found');
  res.json({ id: c.id, name: c.name, email: c.email, phone: c.phone || '', role: c.role });
}));

module.exports = r;
