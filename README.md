# Planner de Cami

Calendario privado para armar el contenido de TikTok e Instagram. Una sola cuenta. Los posts y las ideas se guardan en el servidor, así que el celular y la computadora muestran lo mismo.

El ritmo de la semana es lunes video, miércoles carrusel y viernes video. Cada post está pensado para las dos redes.

## Datos

Los posts y las ideas están en Supabase. Solo puede verlos la cuenta `englishclasseswcami@gmail.com`. Antes de publicar el sitio hay que correr, en este orden, los SQL de `supabase/migrations/`.

En Authentication → Providers → Email, apagá **Confirm email** si Cami tiene que entrar apenas crea la contraseña. Si esa opción queda prendida, Supabase manda un mail a esa casilla y la sesión empieza recién después de abrirlo.

## Entrar la primera vez

1. Abrí el planner.
2. El email ya está puesto: `englishclasseswcami@gmail.com`.
3. Elegí una contraseña de 8 caracteres o más y tocá **Crear cuenta**.
4. Si no pidió confirmar el mail, ya entra. Si lo pidió, abrí el mensaje y después tocá **Entrar** con la misma contraseña.

## Cambiar la contraseña

1. Tocá **Cuenta**.
2. Escribí la contraseña actual y la nueva dos veces.
3. Tocá **Guardar**.

En el otro dispositivo hay que entrar de nuevo. Los posts no se borran. El email de la cuenta no se cambia: si cambia, deja de ver los posts.

## Qué hay en cada pantalla

- **Semana.** Los siete días, con el ritmo marcado. Agregá un post, editalo, movelo de día o traé una idea del banco. En el teléfono, tocá la idea y después **Soltar acá**. En la computadora también podés arrastrar.
- **Mes.** El mes entero. Tocá un día para ver y agregar posts.
- **Publicados.** Lo que ya salió, filtrado por pilar, formato y fechas. Los posts viejos de noviembre dicen **Completar** para que les pongas el tema.
- **Ideas.** El banco. Una idea asignada sale del banco y queda en el calendario, con estado Idea.
- **Cuenta.** Email, contraseña y salir.

Cada post tiene fecha, formato (video o carrusel), pilar, gancho, descripción, láminas, CTA, notas y estado: idea, grabado, publicado en TikTok, publicado en Instagram o publicado en las dos.

## Armar el sitio estático

Hace falta Node 22. Completá `.env.local` con los nombres de `.env.example` antes de armar.

```bash
npm install
npm test
npm run build
```

El sitio queda en la carpeta `out/`. En GitHub Pages el sitio vive bajo `/planificador-cami/`, y el build ya usa esa ruta. Las dos variables de `.env.example` se leen al armar. El workflow `.github/workflows/pages.yml` las pone en el build de Actions.

Para probar en la computadora: `npm run dev` y abrí http://127.0.0.1:3847.
