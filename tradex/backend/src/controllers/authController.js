import User from '../models/User.js';
import { createToken } from '../utils/token.js';

const publicUser = (user) => ({ id: user._id, name: user.name, email: user.email, cashBalance: user.cashBalance });
export async function register(req, res) {
  try {
    const { name, email, password } = req.body;
    if (!name?.trim() || !email?.trim() || !password) return res.status(400).json({ message: 'Name, email and password are required.' });
    if (password.length < 6) return res.status(400).json({ message: 'Password must contain at least 6 characters.' });
    if (await User.findOne({ email: email.toLowerCase() })) return res.status(409).json({ message: 'An account with this email already exists.' });
    const user = await User.create({ name, email, password });
    res.status(201).json({ token: createToken(user._id), user: publicUser(user) });
  } catch (error) { res.status(500).json({ message: 'Could not create account.', error: error.message }); }
}
export async function login(req, res) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email?.toLowerCase() });
    if (!user || !(await user.comparePassword(password || ''))) return res.status(401).json({ message: 'Incorrect email or password.' });
    res.json({ token: createToken(user._id), user: publicUser(user) });
  } catch (error) { res.status(500).json({ message: 'Could not log in.', error: error.message }); }
}
export async function me(req, res) { res.json({ user: publicUser(await User.findById(req.user._id)) }); }
