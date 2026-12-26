---
title: Aerial object detection
summary: Finding vehicles and other small objects in very large aerial photos, fast enough to run on small onboard computers. I work on the models and on getting them into use.
result: Four times faster on embedded hardware, 1.3 seconds per 60-megapixel photo.
metrics:
  - value: 1.3 s
    label: per 60-megapixel photo on embedded hardware, down from 5.4 s
  - value: 4 times faster
    label: while finding the same share of objects
dates: October 2026 to present
where: Robotic Air Systems
stack_label: Skills
stack: [Computer vision, MLOps, Python, Embedded deployment]
image: assets/img/projects/aerial-detection.png
image_alt: An aerial view with four vehicles boxed, beside two bars showing time per photo falling from 5.4 seconds to 1.3 seconds.
caption: Time to search one 60-megapixel photo on embedded hardware. The aerial view is an illustration, not flight data.
links:
  - label: Aerial Fences
    url: https://aerialfences.ai/
order: 2
home: large
---

## Why it matters

In a high-resolution aerial photo, a vehicle covers only a tiny part of the frame. Searching all of it takes time, and a small onboard computer has little to spare.

## How it was measured

Speed is the steady time per photo on the embedded computer. Accuracy was checked on 41 labeled photos. The faster setting finds the same share of objects but raises more false alarms, so the slower one remains available when precision matters more than speed.

This is team work at Robotic Air Systems. The methods are private to the company.
