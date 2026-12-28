'use client';

import { loginAction, registerAction, resetAction } from '@/app/actions/login/login.actions';
import { LoginFormSchema, LoginRegisterFormSchema, LoginResetFormSchema } from '@/shared/schemas';
import { useState, useTransition } from 'react';

interface UseAuthHandlersProps {
  onLoginSuccess?: (params: LoginFormSchema) => void;
  onRegisterSuccess?: (params: LoginRegisterFormSchema) => void;
  onResetPasswordSuccess?: (params: LoginResetFormSchema) => void;
}

export const useAuthHandlers = (callbacks?: UseAuthHandlersProps) => {
  const [loading, startTransition] = useTransition();
  const [error, setError] = useState({
    login: null as string | null,
    register: null as string | null,
    reset: null as string | null
  });

  const handleLogin = (params: LoginFormSchema) => {
    startTransition(async () => {
      const res = await loginAction(params);
      if (res.success) {
        setError({ ...error, login: null });
        callbacks?.onLoginSuccess?.(params);
      } else {
        setError({ ...error, login: res.message });
      }
    });
  };

  const handleRegister = async (params: LoginRegisterFormSchema) => {
    startTransition(async () => {
      const res = await registerAction(params);
      if (res.success) {
        setError({ ...error, register: null });
        callbacks?.onRegisterSuccess?.(params);
      } else {
        setError({ ...error, register: res.message });
      }
    });
  };

  const handleReset = async (params: LoginResetFormSchema) => {
    startTransition(async () => {
      const res = await resetAction(params);
      if (res.success) {
        setError({ ...error, reset: null });
        callbacks?.onResetPasswordSuccess?.(params);
      } else {
        setError({ ...error, reset: res.message });
      }
    });
  };

  return {
    loading,
    error,
    handleLogin,
    handleRegister,
    handleReset
  };
};