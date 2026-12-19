import { InteractionStatus } from '@azure/msal-browser';
import { useMsal } from '@azure/msal-react';
import { SignOutIcon } from '../assets/icons';
import { queryPersister } from '../config/queryPersister';
import { Dropdown } from './Dropdown/Dropdown';
import { GenericIcon } from './GenericIcon/GenericIcon';
import { Line } from './Line';

export const UserMenu = () => {
    const { instance, inProgress } = useMsal();
    const isInteractionInProgress = inProgress !== InteractionStatus.None;
    const activeAccount = instance.getActiveAccount();
    const username = activeAccount?.username ?? null;

    const handleSignOut = async () => {
        await queryPersister.removeClient();
        instance.logoutRedirect({ account: activeAccount }).catch((error: unknown) => console.error(error));
    };

    return (
        <Dropdown trigger={<GenericIcon name={username} size="small3" radius="round" />}>
            <div className="px-2 py-1.5">
                <span className="text-sm text-[#989ea7]">{username}</span>
            </div>

            <Line />

            <button
                type="button"
                onClick={handleSignOut}
                disabled={isInteractionInProgress}
                className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-[#D1D7E0] hover:bg-[#2D333B] disabled:cursor-not-allowed disabled:opacity-50"
            >
                <SignOutIcon size="1.25rem" />
                Sign out
            </button>
        </Dropdown>
    );
};
