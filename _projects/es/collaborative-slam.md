---
lang: es
permalink: /es/projects/collaborative-slam/
title: SLAM colaborativo
summary: Robots que exploran por separado y comparten un mapa. Cuando dos de ellos pasan por el mismo lugar, un servidor central alinea sus mapas y corrige ambos.
result: El error de trayectoria bajó 31% y 36% en los dos agentes al unir sus mapas.
metrics:
  - value: 31% menos
    label: de error de trayectoria en el primer agente al unir los mapas
  - value: 36% menos
    label: de error de trayectoria en el segundo
dates: Febrero a marzo de 2025
where: Universidad de Alberta
stack: [C++, ROS, Ceres, OpenCV, Jetson Nano Super]
image: assets/img/projects/collaborative-slam.png
image_alt: Dos vistas de las trayectorias de los mismos dos robots. A la izquierda no coinciden; a la derecha se superponen.
caption: Trayectorias de dos robots antes de unir los mapas (izquierda) y después (derecha). En rojo, los puntos donde el servidor reconoció el mismo lugar.
links:
  - label: Informe del proyecto (PDF, en inglés)
    url: /assets/pdf/MEC_E_652_Final_report.pdf
order: 5
home: brief
---

## El problema

Un robot que crea un mapa solo acumula error con la distancia. Varios robots pueden corregirse entre sí, pero solo si algo reconoce que vieron el mismo lugar.

## Resultado

Medido frente a una localización con LiDAR, el error absoluto de traslación bajó 31% en el primer agente y 36% en el segundo al unir sus mapas. Los dos agentes se simularon con trayectorias grabadas en la misma zona con un solo auto.

## Qué desarrollamos

Conectamos nuestro propio SLAM visual estéreo a un servidor de código abierto que une mapas, y lo ejecutamos a bordo de un auto a control remoto con una Jetson Nano Super.
