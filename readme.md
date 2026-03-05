# M6-6-Servidor web en Node -1

# Descripción

MovieFlix es un proyecto de práctica de desarrollo web que permite gestionar un catálogo de películas y series al estilo Netflix. Los usuarios pueden visualizar listas, agregar nuevas películas o series y, si se desea, eliminarlas. Todo se almacena en archivos locales y se accede mediante un servidor web en Node.js que expone una API REST en formato JSON.

# Tecnologias Utilizadas
- Front-End: HTML5, CSS3.
- Node.js.
- Express.js para crear el servidor y manejar rutas REST.
- Body-parser para recibir datos en JSON.
- CORS para permitir peticiones desde el frontend
- File System (fs) para almacenar y leer los datos de películas y series.

# Funcionalidades

- API REST
- GET /catalogo?tipo=movie → Devuelve lista de películas en JSON
- GET /catalogo?tipo=series → Devuelve lista de series en JSON
- POST /catalogo?tipo=movie → Agrega una nueva película (valida campos: nombre, director, año)
- POST /catalogo?tipo=series → Agrega una nueva serie (valida campos: nombre, año, temporadas)
- DELETE /catalogo/:tipo/:nombre → Elimina una película o serie por nombre
- Solo se permiten los métodos GET, POST y DELETE; cualquier otro método devuelve un error 405 “Método no permitido”.