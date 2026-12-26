---
lang: es
permalink: /es/projects/hd-map-visualizer/
title: Visualizador de mapas 3D de alta definición
summary: Los vehículos autónomos dependen de mapas 3D detallados que quedan desactualizados cuando cambian las calles. Este sistema alinea con el mapa los datos en vivo de cámaras y LiDAR para ayudar a mantenerlo.
result: Mapa con error promedio menor a 18 cm. Publicado en Sensors, 2026.
metrics:
  - value: Menos de 18 cm
    label: de error absoluto promedio del mapa
  - value: De 0.75 a 2.4 m
    label: de error de posición del vehículo en tres recorridos con tráfico
dates: Diciembre de 2024 a junio de 2025
where: NODE Lab, Universidad de Alberta
stack: [LiDAR, Cámaras Basler, GNSS, OpenDriveMap]
image: assets/img/projects/hd-map.png
image_shape: tall
image_alt: Mapa 3D de una intersección con un auto blanco, cruces peatonales, semáforos y puntos LiDAR superpuestos.
caption: Puntos LiDAR sobre el mapa 3D de una intersección.
links:
  - label: Artículo en Sensors
    url: https://www.mdpi.com/1424-8220/26/4/1344
order: 6
home: brief
---

## El problema

Un mapa de alta definición le dice al vehículo dónde están los carriles, los cruces y los semáforos. Solo sirve si coincide con la calle real y se actualiza cuando la calle cambia.

## Resultado

Los elementos del mapa están, en promedio, a menos de 18 cm de su posición real. En tres recorridos con tráfico real por el campus norte de la Universidad de Alberta, el error de posición con cámara fue menor a 2.5 m, y menor a 1 m en el mejor de ellos.

## En qué trabajé

En el sistema de percepción que combina datos de cámara y LiDAR para mantener el mapa al día, y en su alineación con GNSS.
