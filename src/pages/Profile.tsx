import { useEffect, useState } from 'react';
import { api } from '../api/client';
import type { Profile as ProfileData } from '../api/types';
import { ErrorBox, Loader } from '../components/Feedback';
import { longDate } from '../utils/format';

export function Profile() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<ProfileData>('/auth/profile').then(setProfile).catch((e) => setError(e.message));
  }, []);

  if (error) return <ErrorBox message={error} />;
  if (!profile) return <Loader />;

  const rows: [string, string][] = [
    ['Nombre', profile.name],
    ['Correo', profile.email],
    ['Rol', profile.role === 'ADMIN' ? 'Administrador' : 'Usuario'],
    ['Teléfono', profile.phone || '—'],
    ['Cuenta', profile.isActive ? 'Activa' : 'Desactivada'],
    ['Último acceso', profile.lastLogin ? longDate(profile.lastLogin) : '—'],
    ['Miembro desde', longDate(profile.createdAt)],
  ];

  return (
    <section className="profile">
      <div className="profile-head">
        <span className="avatar big">{profile.name.charAt(0).toUpperCase()}</span>
        <div>
          <h1>{profile.name}</h1>
          <span className={`badge ${profile.role === 'ADMIN' ? 'status-paid' : 'status-processing'}`}>
            {profile.role}
          </span>
        </div>
      </div>
      <dl className="card profile-list">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
