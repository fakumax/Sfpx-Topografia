import { User } from "../../entities";
import { MOCK_USER_ROLE } from "./mockConfig";

// Datos mock de usuarios
const mockUsuarios: User[] = [
  new User({
    Id: 1,
    Title: "Juan Pérez",
    Name: "Juan Pérez",
    EMail: "juan.perez@demo.com",
  }),
  new User({
    Id: 2,
    Title: "María García",
    Name: "María García",
    EMail: "maria.garcia@demo.com",
  }),
  new User({
    Id: 3,
    Title: "Carlos López",
    Name: "Carlos López",
    EMail: "carlos.lopez@demo.com",
  }),
  new User({
    Id: 4,
    Title: "Ana Martínez",
    Name: "Ana Martínez",
    EMail: "ana.martinez@demo.com",
  }),
  new User({
    Id: 5,
    Title: "Roberto Sánchez",
    Name: "Roberto Sánchez",
    EMail: "roberto.sanchez@demo.com",
  }),
  new User({
    Id: 6,
    Title: "Laura Fernández",
    Name: "Laura Fernández",
    EMail: "laura.fernandez@demo.com",
  }),
  new User({
    Id: 7,
    Title: "Admin Sistema",
    Name: "Admin Sistema",
    EMail: "admin@demo.com",
  }),
];

// Usuario actual para modo demo
const currentMockUser = mockUsuarios[0];

export default class UserMock {
  /**
   * Obtiene el usuario actual (simulado)
   */
  public static getCurrentUser(): Promise<User> {
    console.log("👤 [MOCK] Obteniendo usuario actual...");
    return Promise.resolve(currentMockUser);
  }

  /**
   * Obtiene todos los usuarios (para selectores, etc.)
   */
  public static getUsers(): Promise<User[]> {
    console.log("👥 [MOCK] Obteniendo lista de usuarios...");
    return Promise.resolve([...mockUsuarios]);
  }

  /**
   * Busca usuarios por nombre
   */
  public static searchUsers(query: string): Promise<User[]> {
    console.log("🔍 [MOCK] Buscando usuarios...", query);
    const filtered = mockUsuarios.filter(
      (u) =>
        u.Name?.toLowerCase().includes(query.toLowerCase()) ||
        u.EMail.toLowerCase().includes(query.toLowerCase())
    );
    return Promise.resolve(filtered);
  }

  /**
   * Obtiene un usuario por ID
   */
  public static getById(id: number): Promise<User> {
    console.log("🔍 [MOCK] Obteniendo usuario por ID...", id);
    const user = mockUsuarios.find((u) => u.Id === id);
    return Promise.resolve(user || mockUsuarios[0]);
  }

  /**
   * Obtiene un usuario por email
   */
  public static getByEmail(email: string): Promise<User | undefined> {
    console.log("🔍 [MOCK] Obteniendo usuario por email...", email);
    const user = mockUsuarios.find(
      (u) => u.EMail.toLowerCase() === email.toLowerCase()
    );
    return Promise.resolve(user);
  }

  /**
   * Verifica si el usuario pertenece a un grupo (simulado)
   * En modo demo, el usuario pertenece a todos los grupos
   */
  public static isUserInGroup(groupName: string): Promise<boolean> {
    console.log("🔐 [MOCK] Verificando pertenencia a grupo...", groupName);
    return Promise.resolve(true);
  }

  /**
   * Obtiene los grupos del usuario actual (simulado)
   * Devuelve el rol configurado en MOCK_USER_ROLE primero
   */
  public static getCurrentUserGroups(): Promise<string[]> {
    console.log(`🔐 [MOCK] Rol actual: ${MOCK_USER_ROLE}`);
    // El primer grupo es el rol activo
    return Promise.resolve([MOCK_USER_ROLE]);
  }
}

// Exportar también los datos mock para uso directo
export { mockUsuarios, currentMockUser };
