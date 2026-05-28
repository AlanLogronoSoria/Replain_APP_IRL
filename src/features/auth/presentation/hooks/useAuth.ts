import { useMutation } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { LoginUseCase } from "../../application/use-cases/LoginUseCase";
import { RegisterUseCase } from "../../application/use-cases/RegisterUseCase";
import { SupabaseAuthRepository } from "../../infrastructure/repositories/SupabaseAuthRepository";
import { useAuthStore } from "../store/authStore";

// Definición de tipos para el registro
type RegisterDto = { 
  email: string; 
  password: string; 
  username: string; 
  role: 'cliente' | 'vendedor' 
};

// En src/features/auth/presentation/hooks/useAuth.ts
const authRepo = new SupabaseAuthRepository();
// Asegúrate de que loginUseCase reciba el repositorio correcto
const loginUseCase = new LoginUseCase(authRepo); 
const registerUseCase = new RegisterUseCase(authRepo);

export function useAuth() {
  const { user, setUser } = useAuthStore();
  const router = useRouter();

  // Login con TanStack Query
  const loginMutation = useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      loginUseCase.execute(email, password),
    onSuccess: (user) => {
      setUser(user);
      router.replace("/(app)");
    },
  });

  // Registro con TanStack Query
  const registerMutation = useMutation({
    mutationFn: (data: RegisterDto) =>
      registerUseCase.execute(data.email, data.password, data.username, data.role),
    onSuccess: (user) => {
      setUser(user);
      router.replace("/(app)");
    },
  });

  // Logout
  const logout = async () => {
    try {
      await authRepo.logout();
    } finally {
      setUser(null);
      router.replace("/(auth)/login");
    }
  };

  const loading = loginMutation.isPending || registerMutation.isPending;

  return {
    user,
    login: loginMutation.mutate,
    register: registerMutation.mutate,
    logout,
    loginWithGoogle: undefined as (() => Promise<void>) | undefined,
    isLoading: loading,
    loading,
    error: loginMutation.error?.message ?? registerMutation.error?.message ?? null,
  };
}