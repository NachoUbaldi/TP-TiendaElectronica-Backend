# 🛒 Plataforma Web para Pequeños Comercios — Tienda de Electrónica & Hardware

> **Materia:** Aplicaciones Interactivas | **Cátedra:** TPO Segundo Cuatrimestre 2026 (UADE)  
> **Rubro del Comercio:** Tienda de Electrónica, Hardware, Simracing, Domótica y Conectividad  
> **Arquitectura:** Full-Stack Monorepo (Backend API REST en raíz + Frontend React en `/frontend`)

---

## 📌 1. Descripción Funcional del Sistema

La plataforma web es una solución integral destinada a un comercio del rubro tecnológico (**Tienda Electrónica & Hardware**). El sistema se divide en dos áreas según el rol de usuario:

### 🌐 A. Sitio Público (Visitantes — Sin registro)
Cualquier visitante puede:
* Conocer la **información institucional** del comercio (descripción, dirección, horarios de atención, teléfonos, email y redes sociales).
* Explorar la **página de inicio** con buscador rápido, categorías y **productos destacados**.
* Navegar el **catálogo de publicaciones** (23 productos precargados en 4 categorías) con **buscador por palabra clave** y filtros por **categoría**, **disponibilidad** y **rango de precio**.
* Visualizar el **detalle de cada producto** con su descripción técnica, galería de múltiples imágenes, precio y estado de disponibilidad.
* Enviar consultas mediante el **formulario de contacto** (accesible desde la barra de navegación y desde una **burbuja flotante** persistente en todas las vistas), con validaciones, almacenamiento en MongoDB y notificación por email.

### 🔒 B. Backoffice / Panel de Administración (Administrador — JWT)
Los usuarios con rol `admin` disponen de un panel privado (`/admin`) protegido con rutas privadas (`ProtectedRoute`) y autenticación JWT:
* **Autenticación segura:** Registro, inicio de sesión con JWT (24h), cierre de sesión con **lista negra de tokens** (`data/token-blacklist.json`), recuperación de contraseña con token temporal (1h) y edición de **Mi Perfil**.
* **Dashboard con métricas:** Resumen en tiempo real de publicaciones (totales, activas, pausadas y destacadas), categorías y bandeja de consultas por estado.
* **Gestión de Productos y Servicios:** Crear, editar, eliminar, destacar (`destacado`) y **activar/pausar publicaciones** (`disponible: true/false`) sin borrarlas de la base de datos, con soporte para múltiples imágenes.
* **Gestión de Categorías:** Crear, editar y eliminar categorías (con **control de integridad referencial** para impedir eliminar categorías que tengan productos asociados).
* **Gestión de Consultas con Anotaciones Internas:** Bandeja filtrable por estado (`pendiente`, `leida`, `respondida`), cambio de estado, eliminación y **anotaciones internas privadas (`notaAdmin`)** debajo de cada consulta para registrar detalles y seguimiento personal del administrador.
* **Información Institucional:** Modificar en vivo los datos públicos y redes sociales del comercio.

---

## 🗄️ 2. Modelo de Datos (MongoDB + Mongoose)

La base de datos NoSQL (`tienda_electronica`) utiliza esquemas tipados y validados con **Mongoose**:

```mermaid
erDiagram
    CATEGORY ||--o{ PRODUCT : "agrupa (1 a N)"
    USER {
        ObjectId _id PK
        string name
        string apellido
        string email UK
        string telefono
        string password
        string role "admin | usuario"
        string resetPasswordToken
        date resetPasswordExpires
        date date
    }
    CATEGORY {
        ObjectId _id PK
        string name UK
        string description
        date createdAt
        date updatedAt
    }
    PRODUCT {
        ObjectId _id PK
        string nombre
        ObjectId categoria FK
        string descripcion
        array imagenes
        number precio
        boolean disponible
        boolean destacado
        date createdAt
        date updatedAt
    }
    CONSULTA {
        ObjectId _id PK
        string nombre
        string email
        string telefono
        string asunto
        string mensaje
        string estado "pendiente | leida | respondida"
        string notaAdmin "anotacion interna solo admin"
        date createdAt
        date updatedAt
    }
    INFO_COMERCIO {
        ObjectId _id PK
        string nombre
        string descripcion
        string direccion
        string telefono
        string email
        object redesSociales
        string horarios
        date createdAt
        date updatedAt
    }
```

---

## 🧭 3. Diagrama de Navegación del Sistema

```mermaid
flowchart TD
    subgraph Publico["Área Pública (Visitantes)"]
        Home["/ — Inicio y Destacados"]
        Catalogo["/catalogo — Catálogo, Buscador y Filtros"]
        Detalle["/producto/:id — Detalle y Galería"]
        Contacto["/contacto — Institucional y Contacto"]
        Burbuja(["Burbuja flotante 'Consultanos'"])

        Home --> Catalogo
        Home --> Detalle
        Home --> Contacto
        Catalogo --> Detalle
        Detalle --> Contacto
        Burbuja -.-> Contacto
    end

    subgraph Auth["Autenticación"]
        Login["/login — Iniciar Sesión"]
        Registro["/registro — Registro Admin"]
        Forgot["/recuperar-clave — Solicitar Recuperación"]
        Reset["/reset-password — Restablecer Contraseña"]

        Login <--> Registro
        Login --> Forgot
        Forgot --> Reset
        Reset --> Login
    end

    subgraph Admin["Área Privada — Backoffice (/admin - Token JWT)"]
        Dashboard["/admin — Dashboard y Métricas"]
        ABMProductos["/admin/productos — Gestión de Productos"]
        ABMCategorias["/admin/categorias — Gestión de Categorías"]
        BandejaConsultas["/admin/consultas — Consultas y Anotaciones Internas"]
        AdminInfo["/admin/comercio — Info Institucional"]
        AdminPerfil["/admin/perfil — Mi Perfil"]

        Dashboard --- ABMProductos
        Dashboard --- ABMCategorias
        Dashboard --- BandejaConsultas
        Dashboard --- AdminInfo
        Dashboard --- AdminPerfil
    end

    Home --> Login
    Login -.->|Token JWT + role: admin| Dashboard
```

---

## 📁 4. Estructura del Proyecto

```text
TP-TiendaElectronica-Backend/
├── app.js                  # Servidor Express + conexión MongoDB (puerto 4000)
├── package.json            # Dependencias y scripts del Backend
├── .env.example            # Plantilla de variables de entorno
├── auth/                   # Middleware JWT, control de rol admin y blacklist
├── controllers/            # Controladores REST (Product, Category, Consulta, InfoComercio, users)
├── models/                 # Modelos Mongoose
├── routes/                 # Rutas /api/*
├── services/               # Servicios de usuarios (bcrypt/JWT) y correo (nodemailer)
├── seed/
│   └── seed.js             # Script de inicialización y carga de datos de prueba
└── frontend/               # Aplicación Frontend (React 18 + Vite 5 + React Router 6, puerto 3000)
```

---

## 🚀 5. Manual de Instalación y Puesta en Marcha (Desde Cero)

### Prerrequisitos
* **Node.js** (v18 o superior) y **npm**.
* **MongoDB:** una instancia local (`mongodb://127.0.0.1:27017`) o una cadena de conexión de **MongoDB Atlas**.

### Paso 1: Obtener el código e instalar dependencias del Backend
En la carpeta raíz del proyecto:
```bash
npm install
```

### Paso 2: Configurar variables de entorno del Backend
Crear un archivo `.env` en la raíz tomando como referencia `.env.example`:
```env
PORT=4000
SECRET=supersecret
FRONTEND_URL=http://localhost:3000

# Base de datos (elegir MongoDB local o MongoDB Atlas):
MONGO_URI=mongodb://127.0.0.1:27017/tienda_electronica
# MONGO_URI="mongodb+srv://<usuario>:<password>@<cluster>.mongodb.net/tienda_electronica"

# Opcional: SMTP para envío real de emails (si se omite, los avisos se muestran en consola)
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
SMTP_FROM=
STORE_EMAIL=
```

### Paso 3: Inicializar y poblar la Base de Datos (`seed`)
Ejecutar desde la carpeta raíz:
```bash
npm run seed
```
Este script crea/resetea las colecciones de contenido y precarga:
* **4 categorías** y **23 productos reales** con imágenes, descripciones, precios y productos destacados.
* **Información institucional** inicial del comercio.
* **Usuario administrador inicial:**
  * **Email:** `admin@tienda.com`
  * **Contraseña:** `admin123`

### Paso 4: Instalar dependencias del Frontend
```bash
cd frontend
npm install
```
*(Opcional)* Si el backend corre en otra URL distinta a `http://localhost:4000`, se puede configurar `VITE_API_URL` en `frontend/.env`.

### Paso 5: Levantar Backend y Frontend en paralelo

1. **Terminal 1 — Backend (desde la raíz):**
   ```bash
   npm start
   ```
   *(o `npm run dev` para modo desarrollo con recarga automática).*  
   Escucha en `http://localhost:4000`.

2. **Terminal 2 — Frontend (desde `/frontend`):**
   ```bash
   cd frontend
   npm run dev
   ```
   Abrir **`http://localhost:3000`** en el navegador.

---

## 📡 6. Resumen de Endpoints de la API REST (`/api`)

### Categorías (`/api/categories`)
* `GET /api/categories`: Listar todas las categorías (Público).
* `GET /api/categories/:id`: Obtener una categoría por ID (Público).
* `POST /api/categories`: Crear categoría (Admin).
* `PUT /api/categories/:id`: Modificar categoría (Admin).
* `DELETE /api/categories/:id`: Eliminar categoría (Admin — valida que no tenga productos asociados).

### Productos (`/api/products`)
* `GET /api/products`: Listar productos con filtros (`?nombre=`, `?search=` / `?q=`, `?categoria=`, `?disponible=`, `?destacado=`, `?minPrecio=`, `?maxPrecio=`) (Público).
* `GET /api/products/:id`: Detalle de producto por ID (Público).
* `POST /api/products`: Crear producto (Admin).
* `PUT /api/products/:id`: Modificar producto completo (Admin).
* `PATCH /api/products/:id/disponible`: Activar o pausar publicación (Admin).
* `DELETE /api/products/:id`: Eliminar publicación (Admin).

### Consultas de Contacto (`/api/consultas`)
* `POST /api/consultas`: Enviar mensaje de contacto (Público).
* `GET /api/consultas`: Listar bandeja de consultas, con filtro opcional `?estado=` (Admin).
* `PUT /api/consultas/:id`: Actualizar estado (`pendiente`, `leida`, `respondida`) y/o anotación interna (`notaAdmin`) (Admin).
* `PUT /api/consultas/:id/estado`: Actualizar estado de la consulta (Admin).
* `PUT /api/consultas/:id/nota`: Guardar/editar/limpiar anotación interna `notaAdmin` (Admin).
* `DELETE /api/consultas/:id`: Eliminar consulta (Admin).

### Información Institucional (`/api/info`)
* `GET /api/info`: Obtener datos institucionales del negocio (Público).
* `POST /api/info` y `PUT /api/info`: Crear o modificar datos institucionales (Admin).

### Usuarios y Autenticación (`/api/users`)
* `POST /api/users/registration`: Registro de cuenta administradora.
* `POST /api/users/login/`: Inicio de sesión (retorna token JWT y perfil).
* `POST /api/users/logout`: Cierre de sesión (invalida el token en la blacklist).
* `GET /api/users/profile`: Obtener perfil autenticado (Requiere Token).
* `PUT /api/users/update`: Modificar datos personales y/o contraseña (Requiere Token).
* `POST /api/users/forgot-password`: Solicitar token temporal de recuperación.
* `POST /api/users/reset-password`: Restablecer contraseña con token.
