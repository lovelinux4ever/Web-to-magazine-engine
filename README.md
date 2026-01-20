# 📖 Proyecto: Revista Vector Esencial (Automated Editorial System)

[!abstract] **Descripción**
Sistema de automatización editorial basado en **Vivliostyle** que actúa como un "compilador" de contenidos. El sistema extrae artículos del blog generado por Lektor y los transforma en una revista digital PDF de alta calidad, aplicando reglas de maquetación profesional y manteniendo la identidad visual de la marca.

## 🏗️ Estructura del Proyecto
El sistema realiza un proceso de **ETL (Extract, Transform, Load)** para convertir contenido web en formato impreso:

1.  **Lektor /content**: El origen de los artículos.
2.  **magazine-engine.js**: El "cerebro" en Node.js que procesa el HTML y los metadatos.
3.  **Vivliostyle**: El motor que renderiza el resultado final en PDF profesional.

## 🧠 Lógica del Motor (magazine-engine.js)
El script automatiza las tareas más complejas de la edición:

* **Traducción de Fechas**: Convierte meses en español a inglés para filtrar correctamente los artículos por fecha en el sistema de archivos.
* **Escaneo Quirúrgico**: Extrae únicamente el contenido esencial dentro de las etiquetas `<article>`, eliminando scripts, anuncios y comentarios.
* **Optimización de Imágenes**: Localiza automáticamente el archivo `.png` de máxima calidad, eliminando atributos web (srcset, sizes) para garantizar nitidez en el PDF.
* **Ensamblado Dinámico**: Genera automáticamente un **Índice (TOC)** con enlaces internos y procesa variables como `{{MES}}` y `{{ANYO}}` en la portada.

## 🎨 Identidad Visual y Maquetación
El diseño se controla mediante `estilos-revista.css` utilizando el estándar **W3C Paged Media**:

* **Paginación Inteligente**: Control de saltos de página y numeración automática (la numeración real comienza tras la portada y el índice).
* **Tipografía y Color**: Uso de la paleta corporativa (Penn Blue y Mexican Pink) con tipografías optimizadas para lectura larga (Poppins e Inter).
* **Control de Medios**: Estandarización de imágenes a un máximo de 9cm de altura para mantener el flujo del texto.

## 🚀 Flujo de Trabajo
Para generar un nuevo número:
1.  Actualizar `config-revista.json` con el mes y año.
2.  Ejecutar `node magazine-engine.js`.
3.  Recoger el ejemplar terminado en la carpeta `revistasPDF/`.

---
#vector-esencial #vivliostyle #lektor #editorial #javascript #automation
