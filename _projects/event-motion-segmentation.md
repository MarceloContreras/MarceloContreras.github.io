---
title: Event-based motion segmentation
summary: Event cameras report brightness changes instead of full frames. This pipeline groups those changes into separate moving objects and refines the motion of each one.
result: Tested on two public benchmarks and one dataset recorded in-house.
dates: May to August 2026
where: University of Alberta
stack: [Event cameras, Expectation-maximization, Prophesee EVK4]
order: 7
home: brief
---

## The problem

Ordinary cameras blur fast motion. Event cameras handle it well, but they produce a stream of individual pixel changes with no notion of which object caused each one.

## Result

The pipeline separates moving objects and refines the motion of each. I evaluated it on the MVSEC and DSEC benchmarks and on our own recordings from a Prophesee EVK4.
