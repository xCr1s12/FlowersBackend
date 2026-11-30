// Pantalla: Login
// Uso: npm run q:login -- [usuario] [contraseña]
import argon2 from "argon2";
import { User } from "../schema/index.js";
import {
  ejecutar, titulo, mostrar, arg, DEFAULT_USERNAME, DEFAULT_PASSWORD,
} from "./_helpers.js";

await ejecutar(async () => {
  const username = arg(2, DEFAULT_USERNAME);
  const password = arg(3, DEFAULT_PASSWORD);

  titulo(`1. Buscar usuario "${username}" (por usernameLower, con índice único)`);
  const user = await User.findOne({ usernameLower: username.toLowerCase() })
    .select("+passwordHash"); 

  if (!user) {
    console.log("Usuario no encontrado= la pantalla muestra 'Usuario o contraseña incorrectos'");
    return;
  }
  console.log(`Encontrado: ${user.username} (${user.email})`);

  titulo("2. Verificar la contraseña contra el hash");
  console.log(`Contraseña ingresada correcta:   ${await argon2.verify(user.passwordHash, password)}`);
  console.log(`Contraseña 'incorrecta' correcta: ${await argon2.verify(user.passwordHash, "incorrecta")}`);

  if (!(await argon2.verify(user.passwordHash, password))) {
    console.log("Contraseña incorrecta= no se inicia sesión");
    return;
  }

  titulo("3. Registrar el acceso");
  const r = await User.updateOne({ _id: user._id }, { $set: { lastLoginAt: new Date() } });
  console.log(`Documentos modificados: ${r.modifiedCount}`);

  titulo("4. Datos que recibe la app");
  mostrar(user.toJSON());
});