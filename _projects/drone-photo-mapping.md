---
title: Drone photo mapping
summary: Drone photos land on the map only roughly, so roads and buildings don't line up. I work on making a whole flight line up, accurately and quickly.
result: Position error cut by more than half, and processing time by 37%.
metrics:
  - value: 9.3 m to 4.3 m
    label: median position error at photo corners
  - value: 37% faster
    label: processing for a 240-photo flight, from 10.3 to 6.5 minutes
dates: October 2026 to present
where: Robotic Air Systems
stack_label: Skills
stack: [Computer vision, Python, Performance engineering]
image: assets/img/projects/drone-mapping.png
image_alt: Two grids of aerial photos of the same road. On the left the road is broken at every photo edge; on the right it is continuous.
caption: The same six photos before alignment (left) and after (right). Illustration, not flight data.
links:
  - label: Aerial Fences
    url: https://aerialfences.ai/
order: 1
home: large
---

## Why it matters

Before anyone can measure a distance or compare two dates, each photo has to sit in the right place on the ground. The sooner a flight is ready, the sooner someone can act on it.

## How it was measured

Both results come from one 240-photo test flight over hilly terrain. Position error is the difference from a reference map made with separate software, so it measures agreement with that map, not with surveyed ground points. The two improvements were measured separately.

This is team work at Robotic Air Systems. The methods are private to the company.
