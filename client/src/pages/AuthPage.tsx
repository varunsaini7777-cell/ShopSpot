import { useState } from 'react';
import Login from '../components/auth/Login';
import Signup from '../components/auth/Signup';
import { Brand } from '../components/common/Header';

export default function AuthPage() {
  const [signup, setSignup] = useState(false);
  return <main className="access">
    <div className="authArt"><img src="/shoes.webp" alt=""/></div>
    <section><Brand/>{signup ? <Signup/> : <Login/>}
      <button onClick={() => setSignup(!signup)}>{signup ? 'Already registered? Sign in' : 'New to ShopSpot? Sign up'}</button>
    </section>
  </main>;
}
