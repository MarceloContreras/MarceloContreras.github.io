---
lang: es
permalink: /es/projects/decision-perceiver/
title: Toma de decisiones aprendida para el tráfico
summary: Una política de conducción que decide cuándo cambiar de carril, acelerar o frenar según cómo podría afectarla cada vehículo cercano, con un costo que se mantiene manejable cuando el tráfico aumenta.
result: 15% más de velocidad promedio que el siguiente mejor método en intersecciones simuladas.
metrics:
  - value: 15% más rápido
    label: que el siguiente mejor método en intersecciones, 8.2 m/s en promedio
  - value: 0% interrumpidas
    label: en rotondas, frente a cerca de 5% en los dos métodos más simples
  - value: 29.3 m/s
    label: en autopista, la mayor velocidad de los cuatro métodos evaluados
dates: Julio a agosto de 2025
where: Instituto de Medición y Control (MRT), Karlsruhe
stack: [Python, Stable-Baselines3, Transformers, PPO]
image: assets/img/projects/decision-perceiver.png
image_shape: tall
image_alt: Diagrama de una intersección. Líneas de distinto grosor unen el vehículo verde con otros cuatro autos.
caption: El auto verde evalúa a cada uno de los otros vehículos antes de girar a la izquierda. Una línea más gruesa indica una interacción más fuerte.
links:
  - label: Preprint en arXiv (aceptado en IEEE ITSC 2026)
    url: https://arxiv.org/abs/2607.09725
order: 4
home: large
---

## El problema

La cantidad de vehículos alrededor de un auto cambia todo el tiempo. Las redes simples lo manejan, pero ignoran cómo los vehículos influyen entre sí. Las redes de atención modelan esa influencia, pero su costo crece de forma cuadrática con el tráfico.

## Resultado

La probé en 500 recorridos simulados en cada uno de tres escenarios: autopista, intersección y rotonda. Tuvo la mayor velocidad promedio en autopista e intersecciones.

La desventaja está en las intersecciones, donde 43% de sus recorridos terminaron antes de tiempo, frente a entre 27% y 33% con los otros métodos. En rotondas fue 1% más lenta que el método más rápido, pero ninguno de sus recorridos terminó antes de tiempo.

![Tres escenas simuladas: una autopista, una intersección y una rotonda, con el auto controlado en verde](/assets/img/projects/decision-perceiver-scenarios.png)

## Qué desarrollé

DecisionPerceiver, una política de conducción que maneja cualquier cantidad de vehículos cercanos, y un planificador de trayectorias que funciona en tiempo real.
