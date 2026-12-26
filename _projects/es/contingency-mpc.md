---
lang: es
permalink: /es/projects/contingency-mpc/
title: Política aprendida para planificación de contingencia
summary: La planificación de contingencia mantiene lista una salida segura mientras el auto conduce con normalidad. Una política aprendida ajusta ese planificador en marcha, según la situación.
dates: Julio de 2024 a agosto de 2026
where: Universidad de Alberta
stack: [Python, Stable-Baselines3, CARLA, MPC]
order: 8
home: brief
---

## El problema

Los demás conductores pueden hacer varias cosas distintas a continuación. El control predictivo por modelo (MPC) de contingencia planifica para más de una a la vez, pero su desempeño depende de cómo se ajusten sus parámetros.

## Resultado

Un planificador que se adapta a la situación mientras conduce, en lugar de depender de ajustes fijos, entrenado en muchas simulaciones de CARLA en paralelo.
