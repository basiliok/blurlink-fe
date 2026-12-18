import { InteractionStatus } from '@azure/msal-browser';
import { useMsal } from '@azure/msal-react';
import { Link } from 'react-router-dom';
import { GitHubIcon } from '../assets/icons/GitHubIcon';
import { loginRequest } from '../config/msal';

export const Login = () => {
    const { instance, inProgress } = useMsal();
    const isInteractionInProgress = inProgress !== InteractionStatus.None;

    const handleSignIn = () => {
        instance.loginRedirect(loginRequest).catch((error: unknown) => console.error(error));
    };

    return (
        <div className="text-primary-text flex h-full flex-col justify-between">
            <div className="mt-25 flex flex-col items-center gap-6">
                <div className="flex flex-col items-center gap-1">
                    <img src="/peluchin.png" alt="Logo" className="h-16 w-16" />
                    <h1 className="text-size-5 leading-none font-semibold">Sign in</h1>
                </div>
                <div className="flex w-80 flex-col gap-4">
                    <button
                        type="button"
                        onClick={handleSignIn}
                        disabled={isInteractionInProgress}
                        className="bg-button-bg hover:bg-button-hover-bg text-size-2 w-full cursor-pointer rounded-md py-2 font-semibold disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {isInteractionInProgress ? 'Redirecting...' : 'Sign in'}
                    </button>

                    <p className="text-secondary-text text-size-2 text-center">
                        Don't have an account?{' '}
                        <Link to="/register" className="text-primary-text hover:underline">
                            Sign up
                        </Link>
                    </p>
                </div>
            </div>
            <footer className="text-secondary-text text-size-2 flex justify-center pb-4">
                <div className="hover:text-primary-text flex cursor-pointer flex-row items-center justify-center gap-1 transition-colors">
                    <GitHubIcon size={24} />
                    <a href="https://github.com/basiliok" target="_blank" rel="noopener noreferrer">
                        basiliok
                    </a>
                </div>
            </footer>
        </div>
    );
};
