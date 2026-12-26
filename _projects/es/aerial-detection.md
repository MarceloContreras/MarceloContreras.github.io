---
lang: es
permalink: /es/projects/aerial-detection/
title: Detección de objetos desde el aire
summary: Encontrar vehículos y otros objetos pequeños en fotos aéreas muy grandes, con la rapidez necesaria para funcionar en computadoras pequeñas a bordo. Trabajo en los modelos y en su puesta en uso.
result: Cuatro veces más rápido en hardware embebido, 1.3 segundos por foto de 60 megapíxeles.
metrics:
  - value: 1.3 s
    label: por foto de 60 megapíxeles en hardware embebido, antes 5.4 s
  - value: 4 veces más rápido
    label: encontrando la misma proporción de objetos
dates: Octubre de 2026 a la actualidad
where: Robotic Air Systems
stack_label: Habilidades
stack: [Visión por computadora, MLOps, Python, Despliegue en hardware embebido]
image: assets/img/projects/aerial-detection-es.png
image_alt: Vista aérea con cuatro vehículos enmarcados, junto a dos barras que muestran que el tiempo por foto baja de 5.4 a 1.3 segundos.
caption: Tiempo para analizar una foto de 60 megapíxeles en hardware embebido. La vista aérea es una ilustración, no datos de vuelo.
links:
  - label: Aerial Fences
    url: https://aerialfences.ai/
order: 2
home: large
---

## Por qué importa

En una foto aérea de alta resolución, un vehículo ocupa solo una parte mínima de la imagen. Analizarla completa toma tiempo, y a una computadora pequeña a bordo no le sobra.

## Cómo se midió

La velocidad es el tiempo estable por foto en la computadora embebida. La precisión se verificó con 41 fotos etiquetadas. La configuración rápida encuentra la misma proporción de objetos, pero genera más falsas alarmas, así que la más lenta sigue disponible cuando la precisión importa más que la velocidad.

Es un trabajo en equipo en Robotic Air Systems. Los métodos son privados de la empresa.
