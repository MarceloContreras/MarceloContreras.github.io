---
title: Dynamic visual SLAM
summary: Most localization software assumes the world stands still. This system lets a vehicle track its own position from a stereo camera while cars and people move around it.
result: Relative pose drift below 2 cm at a 30 ms average runtime.
metrics:
  - value: Under 2 cm
    label: relative pose drift
  - value: 30 ms
    label: average runtime, about 33 updates a second
dates: May 2024 to July 2026
where: NODE Lab, University of Alberta
stack: [C++, Ceres, Sophus, OpenCV]
image: assets/img/projects/dynamic-slam.png
image_alt: Street view from a car in Edmonton. Buildings and a tree trunk are shaded green; the moving cars are not.
caption: Semantic masks on Edmonton driving data, from the earlier DynaNav-SVO paper. Green marks static parts of the scene.
links:
  - label: Interactive 3D replay
    url: /dynanavslam/
  - label: DynaNav-SVO paper (IEEE T-IV)
    url: https://ieeexplore.ieee.org/abstract/document/10561598
  - label: First version (IEEE ITSC 2023)
    url: https://ieeexplore.ieee.org/abstract/document/10421981
order: 3
home: large
---

## The problem

A vehicle that navigates by camera works out its own motion by watching how the scene shifts between frames. When much of that scene is other traffic, the calculation quietly goes wrong: the vehicle can't tell its own motion from everyone else's.

## Result

The system keeps relative pose drift below 2 cm and runs in real time, at 30 ms on average. I evaluated it on two public benchmarks, KITTI Tracking and OMD, and on driving data from the University of Alberta.

## See it run

The [interactive 3D replay](/dynanavslam/) shows two real recordings: a drive through a busy junction, and [four boxes swinging](/dynanavslam/#boxes) around a moving camera. Each one plays the video beside the 3D scene and compares the results with reference measurements.

## What I built

The full pipeline in C++, from camera images to the vehicle's position, including tracking of the moving objects around it.
