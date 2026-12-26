---
lang: es
permalink: /es/projects/drone-photo-mapping/
title: Mapas con fotos de drones
summary: Las fotos de un dron caen en el mapa solo de forma aproximada, así que las calles y los edificios no coinciden. Trabajo para que un vuelo completo encaje con precisión y rapidez.
result: Error de posición reducido a menos de la mitad y tiempo de procesamiento reducido en 37%.
metrics:
  - value: De 9.3 m a 4.3 m
    label: error mediano de posición en las esquinas de las fotos
  - value: 37% menos tiempo
    label: para procesar un vuelo de 240 fotos, de 10.3 a 6.5 minutos
dates: Octubre de 2026 a la actualidad
where: Robotic Air Systems
stack_label: Habilidades
stack: [Visión por computadora, Python, Optimización de rendimiento]
image: assets/img/projects/drone-mapping.png
image_alt: Dos cuadrículas de fotos aéreas de la misma calle. A la izquierda la calle se corta en cada borde; a la derecha es continua.
caption: Las mismas seis fotos antes de alinearlas (izquierda) y después (derecha). Es una ilustración, no datos de vuelo.
links:
  - label: Aerial Fences
    url: https://aerialfences.ai/
order: 1
home: large
---

## Por qué importa

Antes de medir una distancia o comparar dos fechas, cada foto tiene que estar en su lugar correcto sobre el terreno. Cuanto antes esté listo un vuelo, antes se puede actuar.

## Cómo se midió

Ambos resultados provienen de un vuelo de prueba de 240 fotos sobre terreno con relieve. El error de posición es la diferencia con un mapa de referencia hecho con otro software, así que mide la coincidencia con ese mapa y no con puntos medidos en el terreno. Las dos mejoras se midieron por separado.

Es un trabajo en equipo en Robotic Air Systems. Los métodos son privados de la empresa.
