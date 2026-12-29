# Rondo

App para encontrar partido y gente con quien jugar al fútbol en cualquier ciudad. Next.js, TypeScript y Firebase.

## Arrancar

```bash
npm install
npm run dev
```

Sin configurar nada arranca en **modo demo**: jugadores y partidos inventados, guardados en tu navegador.

## Firebase

El proyecto es `soccer-match-11` (`.firebaserc`). La configuración web va en `.env.local`, que no se sube a Git; en otro ordenador, copia `.env.example` y rellénalo. En Firebase App Hosting no hace falta: `next.config.ts` lee la que inyecta la plataforma al compilar.

1. En la consola: activa **Google** y **Correo electrónico/contraseña** en Authentication > Sign-in method, crea la base de datos de **Firestore** y, en Authentication > Settings > Authorized domains, comprueba que están `localhost` y tu dominio.
2. Sube reglas e índices: `npx firebase-tools login` y `npx firebase-tools deploy --only firestore`

### Datos de prueba

Descarga una clave en Configuración del proyecto > Cuentas de servicio > Generar nueva clave privada, y guárdala fuera del repositorio.

```bash
export GOOGLE_APPLICATION_CREDENTIALS=/ruta/a/la/clave.json
npm run seed -- --dry            # enseña lo que haría, sin escribir
npm run seed                     # todas las ciudades
npm run seed -- valencia madrid  # solo algunas
npm run seed:clean               # borra lo inventado
```

- Los partidos se crean para los próximos días. Vuelve a ejecutarlo cuando caduquen; los que ya existen no se tocan.
- Ejecútalo otra vez después de crear tu perfil: así algunos jugadores inventados "querrán jugar" contigo y podrás probar los chats.
- Los jugadores inventados no contestan. Ejecuta `seed:clean` antes de abrir la app al público.

## Dónde está cada cosa

| Ruta | Qué hay |
| --- | --- |
| `lib/backend/types.ts` | Contrato de datos que usan todas las pantallas |
| `lib/backend/demo.ts` | Datos inventados del modo demo |
| `lib/backend/firebase.ts` | Implementación real con Firestore |
| `firestore.rules` | Quién puede leer y escribir qué |
| `lib/cities.ts` | Ciudades disponibles, una línea por ciudad |
| `lib/football.ts` | Formatos, posiciones y formaciones |
| `lib/ratings.ts` | Acabado (bronce, plata, oro) y siglas de las cartas |
| `components/fut-card.tsx` | La carta de jugador |
| `components/deck.tsx` | La baraja que se desliza |

## Antes de abrirla al público

- Las reglas y la conexión con Firebase no se han probado contra un proyecto real. Haz una prueba con dos cuentas.
- Alguien tiene que revisar la colección `reports`: las denuncias llegan ahí, pero no avisan a nadie.
- Faltan avisos push, borrado de cuenta desde la app, política de privacidad y condiciones de uso.
- La edad solo se declara, no se verifica.
