---
title: Learned policy for contingency planning
summary: Contingency planning keeps a safe way out ready while the car drives normally. A learned policy tunes that planner as it drives, to suit the situation around it.
dates: July 2024 to August 2026
where: University of Alberta
stack: [Python, Stable-Baselines3, CARLA, MPC]
order: 8
home: brief
---

## The problem

Other drivers may do one of several things next. Contingency model predictive control (MPC) plans for more than one of them at once, but how well it works depends on how its parameters are set.

## Result

A planner that adapts to the situation while it drives instead of relying on fixed settings, trained across many CARLA simulations running in parallel.
