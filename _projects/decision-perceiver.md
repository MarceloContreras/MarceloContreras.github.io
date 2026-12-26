---
title: Learned decision making for traffic
summary: A driving policy that decides when to change lane, speed up or slow down by weighing how each nearby vehicle might affect it, at a cost that stays manageable as traffic gets denser.
result: 15% higher average speed than the next best method in simulated intersections.
metrics:
  - value: 15% faster
    label: than the next best method at intersections, 8.2 m/s on average
  - value: 0% ended early
    label: at roundabouts, against about 5% for the two simpler baselines
  - value: 29.3 m/s
    label: on the highway, the highest of the four methods tested
dates: July to August 2025
where: Institute of Measurement and Control Systems (MRT), Karlsruhe
stack: [Python, Stable-Baselines3, Transformers, PPO]
image: assets/img/projects/decision-perceiver.png
image_shape: tall
image_alt: Diagram of an intersection. Lines of varying thickness link the green ego vehicle to four other cars.
caption: The green car weighs each other vehicle before turning left. Thicker lines mean a stronger interaction.
links:
  - label: Preprint on arXiv (accepted at IEEE ITSC 2026)
    url: https://arxiv.org/abs/2607.09725
order: 4
home: large
---

## The problem

The number of vehicles around a car changes constantly. Simple networks cope with that but ignore how vehicles influence each other. Attention networks model the influence, but their cost grows quadratically with traffic.

## Result

I tested it over 500 simulated runs in each of three settings: highway, intersection and roundabout. It had the highest average speed on the highway and at intersections.

The trade-off is at intersections, where 43% of its runs ended early, against 27% to 33% for the other methods. At roundabouts it was 1% slower than the fastest baseline, but none of its runs ended early.

![Three simulated scenes: a highway, an intersection and a roundabout, with the controlled car in green](/assets/img/projects/decision-perceiver-scenarios.png)

## What I built

DecisionPerceiver, a driving policy that handles any number of nearby vehicles, and a trajectory planner that runs in real time.
