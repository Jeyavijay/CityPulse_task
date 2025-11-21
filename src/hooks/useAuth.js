import { observer } from 'mobx-react-lite';
import { useStore } from '../stores/StoreContext';

/**
 * Custom hook for authentication
 * 
 * Usage:
 * const { login, signup, logout, user, isLoadingAuth, authError } = useAuth();
 */
export const useAuth = () => {
  const store = useStore();

  // Return observable values directly - the component using this hook should be wrapped with observer
  return {
    user: store.user,
    login: store.login,
    signup: store.signup,
    logout: store.logout,
    isLoadingAuth: store.isLoading,
    authError: store.error,
  };
};

