import { Link, useLocation } from 'react-router';
import { AuthForm } from '../components/AuthForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const fields = [
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'password', label: 'Password', type: 'password', autoComplete: 'current-password' },
];

export function Login() {
  const { login } = useAuth();
  const { state } = useLocation();

  return (
    <AuthForm
      title="Log in"
      fields={fields}
      submitLabel="Log in"
      onSubmit={login}
      footer={<>New here? <Link to="/register" state={state}>Create an account</Link></>}
    />
  );
}
