import { supabase } from "../../../../shared/infrastructure/supabase/client";
import { User } from "../../domain/entities/User";
import { IAuthRepository } from "../../domain/repositories/IAuthRepository";

export class SupabaseAuthRepository implements IAuthRepository {
  
  // 1. Login con Email
  async loginWithEmail(email: string, password: string): Promise<User> {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) throw new Error(error?.message || "Error al iniciar sesión");

    return await this.getUserProfile(data.user.id, data.user.email!);
  }

  // 2. Registro con Email
  async registerWithEmail(email: string, password: string, username: string, role: 'cliente' | 'vendedor'): Promise<User> {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { username, role } },
    });
    
    if (error) throw error;
    if (!data.user) throw new Error("No se pudo crear el usuario");
    
    // Crear perfil inicial
    const { error: profileError } = await supabase
      .from("profiles")
      .insert({ id: data.user.id, username, role });
      
    if (profileError) throw new Error(profileError.message);
    
    return await this.getUserProfile(data.user.id, data.user.email!);
  }

  // 3. Login con Google
  async loginWithGoogle(idToken: string): Promise<User> {
    const { data, error } = await supabase.auth.signInWithIdToken({
      provider: 'google',
      token: idToken,
    });

    if (error) throw new Error(`Error en Google Login: ${error.message}`);
    return await this.getUserProfile(data.user!.id, data.user!.email!);
  }

  // 4. Logout
  async logout(): Promise<void> {
    await supabase.auth.signOut();
  }

  // 5. Obtener usuario actual
  async getCurrentUser(): Promise<User | null> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;
    return await this.getUserProfile(user.id, user.email!);
  }

  // Método auxiliar para obtener el perfil completo desde la tabla 'profiles'
  private async getUserProfile(id: string, email: string): Promise<User> {
    const { data: profile } = await supabase
      .from("profiles")
      .select("username, avatar_url, role, created_at")
      .eq("id", id)
      .single();

    return {
      id,
      email,
      username: profile?.username ?? "Usuario",
      avatarUrl: profile?.avatar_url ?? undefined,
      role: profile?.role ?? 'cliente',
      createdAt: profile?.created_at ? new Date(profile.created_at) : new Date(),
    };
  }
}