import type { User, UserWithPassword, LoginResponse } from '../../Types';

const API_URL = '/api';

export async function login(
  email: string,
  password: string
): Promise<LoginResponse> {
  const res = await fetch(
    `${API_URL}/users?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`
  );

  if (!res.ok) throw new Error('Network error');

  const users = (await res.json()) as UserWithPassword[];

  if (users.length === 0) throw new Error('Invalid credentials');

  const found = users[0];

  const { password: _pw, ...user } = found;

  const token = `fake-token-${user.id}`;
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));

  return { token, user };
};

export async function getMe(): Promise<User> {
  const token = localStorage.getItem('token');
  if (!token) throw new Error('No token');

  const userId = token.replace('fake-token-', '');
  if (!userId) throw new Error('Invalid token');

  const res = await fetch(`${API_URL}/users/${userId}`);

  if (!res.ok) throw new Error('Unauthorized');

  const found = (await res.json()) as UserWithPassword;
  const { password: _pw, ...user } = found;

  return user;
}

export async function register(
  name: string,
  email: string,
  password: string
): Promise<LoginResponse> {
  const check = await fetch(`${API_URL}/users?email=${encodeURIComponent(email)}`);
  if (!check.ok) throw new Error('Network error');

  const existing = (await check.json()) as UserWithPassword[];
  if (existing.length > 0) throw new Error('Email already exists');

  const res = await fetch(`${API_URL}/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });
  if (!res.ok) throw new Error('Network error');

  const created = (await res.json()) as UserWithPassword;
  const { password: _pw, ...user } = created;

  const token = `fake-token-${user.id}`;
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));

  return { token, user };
}