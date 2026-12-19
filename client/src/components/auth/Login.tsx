import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useLoginUserMutation } from '../../redux/api/user.api';
import { userExists } from '../../redux/reducers/user.reducer';
import { AppDispatch } from '../../redux/store';
import { notify } from '../../utils/util';

const LoginPage: React.FC = () => {
    const [password, setPassword] = useState('');
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const [loginUser] = useLoginUserMutation();
    const dispatch = useDispatch<AppDispatch>();

    const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!email) {
            notify('Email is required', 'error');
            return;
        }

        setIsLoading(true);
        try {
            const response = await loginUser({
                password,
                email,
            }).unwrap();

            if (response.user) {
                dispatch(userExists(response.user));
                notify('Login successful', 'success');
            } else {
                notify('Login failed', 'error');
            }
        } catch (error: any) {
            const errorMessage = error.data?.message || 'An unknown error occurred';
            notify(errorMessage, 'error');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center">
            <div className="w-full max-w-md bg-white rounded-lg p-6 ">
                <h4 className="text-xl font-bold text-center mb-8">Login</h4>
                <form onSubmit={handleLogin}>
                    <div className="mb-4">
                        <label className="block text-sm font-bold mb-2" htmlFor="email">Email</label>
                        <input
                            type="email"
                            id="email"
                            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <div className="mb-5">
                        <label htmlFor="password" className="block text-sm font-bold mb-2">Password</label>
                        <input id="password" type="password" autoComplete="current-password" required minLength={8} maxLength={128}
                            className="border rounded w-full py-2 px-3" placeholder="At least 8 characters"
                            value={password} onChange={e => setPassword(e.target.value)} />
                    </div>
                    <button
                        className={`bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline w-full ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                        type="submit"
                        disabled={isLoading}
                    >
                        {isLoading ? 'Logging in...' : 'Login'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default LoginPage;