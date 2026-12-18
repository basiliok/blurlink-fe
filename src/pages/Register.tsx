import { InteractionStatus } from '@azure/msal-browser';
import { useMsal } from '@azure/msal-react';
import { Link } from 'react-router-dom';
import { signUpRequest } from '../config/msal';

export const Register = () => {
    const { instance, inProgress } = useMsal();
    const isInteractionInProgress = inProgress !== InteractionStatus.None;

    const handleSignUp = () => {
        instance.loginRedirect(signUpRequest).catch((error: unknown) => console.error(error));
    };

    return (
        <div className="text-primary-text flex h-full flex-col justify-between">
            <div className="mt-25 flex flex-col items-center gap-6">
                <div className="flex flex-col items-center gap-1">
                    <img src="/peluchin.png" alt="Logo" className="h-16 w-16" />
                    <h1 className="text-size-5 leading-none font-semibold">Sign up</h1>
                </div>
                <div className="flex w-80 flex-col gap-4">
                    <button
                        type="button"
                        onClick={handleSignUp}
                        disabled={isInteractionInProgress}
                        className="bg-button-bg hover:bg-button-hover-bg text-size-2 w-full cursor-pointer rounded-md py-2 font-semibold disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {isInteractionInProgress ? 'Redirecting...' : 'Sign up'}
                    </button>

                    <p className="text-secondary-text text-size-2 text-center">
                        Already have an account?{' '}
                        <Link to="/" className="text-primary-text hover:underline">
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>
            <footer className="flex flex-col items-center gap-3 pb-4">
                <p className="text-secondary-text text-size-2 max-w-80 text-center">
                    This project is still in development and, for now, is intended for personal use only.
                </p>
            </footer>
        </div>
    );
};
