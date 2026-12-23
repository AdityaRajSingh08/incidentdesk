import { Link, useLocation } from 'react-router';
import { AuthForm } from '../components/AuthForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const fields = [
  { name: 'name', label: 'Name', autoComplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  {
    name: 'password',
    label: 'Password',
    type: 'password',
    autoComplete: 'new-password',
    hint: 'At least 8 characters',
  },
];

export function Register() {
  const { register } = useAuth();
  const { state } = useLocation();

  return (
    <AuthForm
      title="Create an account"
      fields={fields}
      submitLabel="Create account"
      onSubmit={register}
      footer={<>Already have an account? <Link to="/login" state={state}>Log in</Link></>}
    />
  );
}
