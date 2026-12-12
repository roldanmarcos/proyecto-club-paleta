# Club Paleta

Club Paleta es una aplicación web para organizar y administrar partidos de pelota paleta.

Permite conectar a jugadores con canchas y facilitar la creación de partidos, las solicitudes de inscripción y el seguimiento de los encuentros. La aplicación cuenta con dos tipos de usuarios:

- **Jugador:** puede ver los partidos disponibles, crear encuentros, solicitar unirse a un partido y consultar sus partidos.
- **Canchero:** puede administrar partidos, determinar encuentros pendientes, cargar resultados y validar o ajustar las categorías de los jugadores.

## Funcionalidades

- Registro e inicio de sesión de jugadores y cancheros.
- Diferenciación de usuarios y acceso según su rol.
- Recuperación de contraseña.
- Creación de partidos por fecha, hora, cancha, categoría, cantidad de jugadores y posición.
- Consulta de partidos disponibles.
- Solicitudes de unión a partidos y gestión de inscripciones.
- Administración de partidos pendientes y carga de resultados.
- Validación y ajuste de categorías de jugadores.
- Sistema de notificaciones.

## Vistas de la aplicación

### Vista de jugador

![Vista de jugador](docs/screenshots/jugador.jpg)

### Vista de canchero

![Vista de canchero](docs/screenshots/canchero.jpg)

## Tecnologías

- **React 19** - Biblioteca para construir la interfaz de usuario.
- **React Router DOM 7** - Navegación y rutas de la aplicación.
- **Vite 7** - Entorno de desarrollo y empaquetado.
- **Tailwind CSS 4** - Estilos y diseño responsivo.
- **Supabase** - Autenticación, base de datos y almacenamiento de datos.
- **React Icons** - Iconografía.
- **Vitest** - Pruebas unitarias.
- **Testing Library** - Pruebas de componentes React.
- **ESLint** - Análisis y control de calidad del código.

## Requisitos

- Node.js 20.19 o superior.
- npm.
- Un proyecto de Supabase con las variables de entorno correspondientes.

## Instalación

1. Clonar el repositorio:

```bash
git clone https://github.com/roldanmarcos/proyecto-club-paleta.git
cd proyecto-club-paleta
```

2. Instalar las dependencias:

```bash
npm install
```

3. Crear un archivo `.env` en la raíz del proyecto con los datos de Supabase:

```env
VITE_SUPABASE_URL=tu_url_de_supabase
VITE_SUPABASE_ANON_KEY=tu_clave_publica_de_supabase
```

4. Iniciar la aplicación:

```bash
npm run dev
```

La aplicación estará disponible en la dirección indicada por Vite, normalmente `http://localhost:5173`.

## Scripts disponibles

```bash
npm run dev      # Inicia el servidor de desarrollo
npm run build    # Genera la versión de producción
npm run preview  # Ejecuta una vista previa del build
npm run lint     # Ejecuta ESLint
npm test         # Ejecuta las pruebas con Vitest
```
