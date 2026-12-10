# 🛒 Tienda Electrónica & Hardware — Frontend (React + Vite)

Frontend desarrollado con **React 18**, **Vite 5**, **React Router v6**, **Lucide Icons**, **CSS3** y componentes animados inspirados en **React Bits** (`BlurText`, `ShinyText`, `GradientText`, `DecryptedText`, `CountUp`, `SpotlightCard`, `AuroraBackground`, `Magnet`).

## 🚀 Instalación y Ejecución

Desde la raíz del repositorio:

1. **Ingresar a la carpeta del frontend e instalar dependencias:**
   ```bash
   cd frontend
   npm install
   ```

2. **Iniciar el servidor de desarrollo (puerto 3000):**
   ```bash
   npm run dev
   ```
   La aplicación quedará disponible en `http://localhost:3000` y consumirá la API REST del backend en `http://localhost:4000/api` (configurable mediante la variable de entorno `VITE_API_URL` en `frontend/.env`).

   > Si el backend en `http://localhost:4000` no está encendido, el frontend activa automáticamente un **modo de respaldo local** con datos precargados para evitar interrupciones visuales.

3. **Compilar para producción (opcional):**
   ```bash
   npm run build
   ```

## 🔑 Credenciales de Administrador (Seed del Backend)
* **Email:** `admin@tienda.com`
* **Contraseña:** `admin123`
