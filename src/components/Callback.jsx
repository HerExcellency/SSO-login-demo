import { useEffect, useState, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { exchangeCodeForTokens } from '../utils/auth';
import './Callback.css';

function Callback() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [error, setError] = useState(null);
  const processedRef = useRef(false);

  useEffect(() => {
    // Prevent double execution in React StrictMode
    if (processedRef.current) return;
    processedRef.current = true;

    const handleCallback = async () => {
      const code = searchParams.get('code');
      const state = searchParams.get('state');
      const errorParam = searchParams.get('error');

      // Check for errors from OAuth provider
      if (errorParam) {
        setError(searchParams.get('error_description') || errorParam);
        return;
      }

      // Verify state matches
      const savedState = sessionStorage.getItem('oauth_state');
      if (state !== savedState) {
        setError('Invalid state parameter. Please try again.');
        return;
      }

      if (!code) {
        setError('No authorization code received');
        return;
      }

      try {
        // Exchange code for tokens
        const tokenData = await exchangeCodeForTokens(code);

        // Store user data
        if (tokenData.user) {
          localStorage.setItem('user', JSON.stringify(tokenData.user));
        } else if (tokenData.access_token) {
          // Store token data if user object not provided
          localStorage.setItem('user', JSON.stringify(tokenData));
        }

        // Redirect to dashboard
        navigate('/dashboard');
      } catch (err) {
        console.error('Token exchange error:', err);
        setError('Failed to complete login. Please try again.');
      }
    };

    handleCallback();
  }, [searchParams, navigate]);

  if (error) {
    return (
      <div className="callback-container">
        <div className="callback-card error">
          <h2>Login Failed</h2>
          <p>{error}</p>
          <button onClick={() => navigate('/')}>Back to Login</button>
        </div>
      </div>
    );
  }

  return (
    <div className="callback-container">
      <div className="callback-card">
        <div className="spinner"></div>
        <p>Completing login...</p>
      </div>
    </div>
  );
}

export default Callback;
