---
title: Collaborative SLAM
summary: Robots that explore separately and share one map. When two of them cross the same place, a central server lines up their maps and corrects both.
result: Trajectory error fell by 31% and 36% for the two agents after their maps merged.
metrics:
  - value: 31% lower
    label: trajectory error for the first agent after merging
  - value: 36% lower
    label: trajectory error for the second
dates: February to March 2025
where: University of Alberta
stack: [C++, ROS, Ceres, OpenCV, Jetson Nano Super]
image: assets/img/projects/collaborative-slam.png
image_alt: Two views of the same two robot paths. On the left the paths disagree; on the right they overlap.
caption: Two robot paths before merging (left) and after (right). Red marks where the server recognized the same place.
links:
  - label: Project report (PDF)
    url: /assets/pdf/MEC_E_652_Final_report.pdf
order: 5
home: brief
---

## The problem

One robot mapping alone accumulates error with distance. Several robots can correct each other, but only if something recognizes that they have seen the same place.

## Result

Measured against LiDAR localization, absolute translation error dropped by 31% for the first agent and 36% for the second after their maps merged. The two agents were simulated from trajectories recorded over the same area with one car.

## What we built

We connected our own stereo visual SLAM to an open-source map-merging server, and ran it onboard an RC car with a Jetson Nano Super.
