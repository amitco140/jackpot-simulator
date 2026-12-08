import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const [msg, setMsg] = useState('');

  const [showPassword, setShowPassword] = useState(false);

  const [signup, setSignup] = useState(false);

  useEffect(() => {
    if (signup) {
      setMsg('Please do not create duplicate accounts.');
    } else {
      setMsg('');
    }
  }, [signup]);

  // reload the page after login using react-router-dom
  const navigate = useNavigate();

  const login = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await fetch(
        signup ? '/api/auth/register' : '/api/auth/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ username, password }),
        },
      );

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('token', data.access_token);

        navigate(0);
      } else {
        setMsg(data.message || 'Username or password is incorrect');
      }
    } catch (error) {
      console.error('Error logging in:', error);
      setMsg('An error occurred while logging in. Please try again later.');
    }
  };

  return (
    <div className='flex items-center justify-center min-h-[80vh] px-4'>
      <Card className='w-full max-w-md p-8 shadow-2xl animate-in zoom-in-95 duration-500'>
        <h1 className='text-center text-4xl font-extrabold mb-8 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent pb-1'>
          {signup ? 'Create Account' : 'Welcome Back'}
        </h1>
        <form className='space-y-6' onSubmit={login}>
          {msg && <div className='text-center text-accent font-medium'>{msg}</div>}
          <div className='space-y-2'>
            <label htmlFor='username' className='block text-sm font-medium text-text-muted'>
              Username
            </label>
            <Input
              type='text'
              id='username'
              name='username'
              required
              onChange={(e) => setUsername(e.target.value)}
              value={username}
            />
          </div>
          <div className='space-y-2'>
            <label htmlFor='password' className='block text-sm font-medium text-text-muted'>
              Password
            </label>
            <div className='relative'>
              <Input
                type={showPassword ? 'text' : 'password'}
                id='password'
                name='password'
                required
                className='pr-10'
                onChange={(e) => setPassword(e.target.value)}
                value={password}
              />
              <button
                type='button'
                className='absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-white transition-colors'
                onMouseDown={() => setShowPassword(true)}
                onMouseUp={() => setShowPassword(false)}
                onMouseLeave={() => setShowPassword(false)}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
          </div>
          <Button
            type='submit'
            variant='primary'
            className='w-full py-6 text-lg font-bold mt-2'
          >
            {signup ? 'Sign Up' : 'Login'}
          </Button>
          <div className='text-center mt-6 text-text-muted text-sm'>
            {signup ? 'Already have an account?' : "Don't have an account?"}
            <button
              type='button'
              className='ml-2 text-primary font-bold hover:underline transition-colors'
              onClick={() => {
                setSignup((prev) => !prev);
              }}
            >
              {signup ? 'Sign In' : 'Sign Up'}
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
}
