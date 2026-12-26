---
title: 3D HD map visualizer
summary: Autonomous vehicles rely on detailed 3D maps that go stale as streets change. This system lines up live camera and LiDAR data with the map to help maintain it over time.
result: Map accurate to under 18 cm on average. Published in Sensors, 2026.
metrics:
  - value: Under 18 cm
    label: mean absolute error of the map
  - value: 0.75 to 2.4 m
    label: vehicle position error over three drives in traffic
dates: December 2024 to June 2025
where: NODE Lab, University of Alberta
stack: [LiDAR, Basler cameras, GNSS, OpenDriveMap]
image: assets/img/projects/hd-map.png
image_shape: tall
image_alt: 3D map of a street intersection with a white car, crosswalks, traffic lights and LiDAR points overlaid.
caption: LiDAR points over the 3D map of an intersection.
links:
  - label: Paper in Sensors
    url: https://www.mdpi.com/1424-8220/26/4/1344
order: 6
home: brief
---

## The problem

A high-definition map tells a vehicle where lanes, crossings and signals are. It is only useful if it lines up with the real street and keeps up when the street changes.

## Result

The map's features sit within 18 cm of their true position on average. Over three drives around the University of Alberta's North Campus in live traffic, camera-based position error was below 2.5 m, and below 1 m on the best one.

## What I worked on

The perception system that combines camera and LiDAR data to keep the map current, and its alignment with GNSS.
