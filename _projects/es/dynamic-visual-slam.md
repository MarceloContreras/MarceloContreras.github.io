---
lang: es
permalink: /es/projects/dynamic-visual-slam/
title: SLAM visual dinámico
summary: La mayoría del software de localización supone que el mundo está quieto. Este sistema permite que un vehículo siga su propia posición con una cámara estéreo mientras autos y personas se mueven a su alrededor.
result: Deriva relativa de pose menor a 2 cm, con un tiempo promedio de 30 ms.
metrics:
  - value: Menos de 2 cm
    label: de deriva relativa de pose
  - value: 30 ms
    label: de tiempo promedio, unas 33 actualizaciones por segundo
dates: Mayo de 2024 a julio de 2026
where: NODE Lab, Universidad de Alberta
stack: [C++, Ceres, Sophus, OpenCV]
image: assets/img/projects/dynamic-slam.png
image_alt: Vista de una calle de Edmonton desde un auto. Los edificios y el tronco de un árbol están en verde; los autos en movimiento, no.
caption: Máscaras semánticas sobre datos de conducción en Edmonton, del artículo anterior DynaNav-SVO. El verde marca las partes estáticas de la escena.
links:
  - label: Demostración 3D interactiva (en inglés)
    url: /dynanavslam/
  - label: Artículo de DynaNav-SVO (IEEE T-IV)
    url: https://ieeexplore.ieee.org/abstract/document/10561598
  - label: Primera versión (IEEE ITSC 2023)
    url: https://ieeexplore.ieee.org/abstract/document/10421981
order: 3
home: large
---

## El problema

Un vehículo que navega con cámara calcula su movimiento observando cómo cambia la escena entre una imagen y otra. Cuando buena parte de esa escena es tráfico, el cálculo falla sin avisar: el vehículo no distingue su propio movimiento del de los demás.

## Resultado

El sistema mantiene la deriva relativa de pose por debajo de 2 cm y funciona en tiempo real, con 30 ms en promedio. Lo evalué en dos bancos de prueba públicos, KITTI Tracking y OMD, y con datos de conducción de la Universidad de Alberta.

## Míralo en acción

La [demostración 3D interactiva](/dynanavslam/) (en inglés) muestra dos grabaciones reales: un recorrido por un cruce con tráfico y [cuatro cajas que se balancean](/dynanavslam/#boxes) alrededor de una cámara en movimiento. En cada una, el video avanza junto a la escena 3D y los resultados se comparan con mediciones de referencia.

## Qué desarrollé

El sistema completo en C++, desde las imágenes de la cámara hasta la posición del vehículo, incluido el seguimiento de los objetos en movimiento a su alrededor.
