---
layout: post.njk
permalink: "journal/posts/update-summer-plan.html"
title: "Summer plan: research first, then build"
description: "Our summer kick-off: why we're researching before we build, who's looking into what, and how we'll know Pulse is getting better."
category: "update"
date: 2026-11-26
weekLabel: "Summer week 1"
author: "naychi"
summary: "Our summer kick-off: why we're researching before we build, who's looking into what, and how we'll know Pulse is getting better."
linkedin_url: "TODO"
images: []
readTime: 2
thumb: /media/gallery/ward-alarm-800.jpg
thumbAlt: "The Pulse nurse dashboard's ward view on simulated data: four bed tiles with pain, movement and posture readings, and an alarms panel listing a possible fall, high movement and high pain."
---

Our first summer meeting was a kick-off. Pulse worked end to end at the showcase: cameras at each bed, pain and fall detection, and alerts on the nurse dashboard. Over summer we want to make it more reliable, and move it towards a full contactless monitor.

<figure>
<picture>
<source srcset="/media/gallery/ward-alarm-800.webp 800w, /media/gallery/ward-alarm-full.webp 1440w" sizes="(min-width: 800px) 712px, 100vw" type="image/webp" />
<img src="/media/gallery/ward-alarm-800.jpg" srcset="/media/gallery/ward-alarm-800.jpg 800w, /media/gallery/ward-alarm-full.jpg 1440w" sizes="(min-width: 800px) 712px, 100vw" width="1440" height="900" alt="The Pulse nurse dashboard's ward view on simulated data: four bed tiles with pain, movement and posture readings, and an alarms panel listing a possible fall, high movement and high pain." loading="lazy" decoding="async" />
</picture>
<figcaption><span class="fig-num">Figure 1</span> · The nurse dashboard from the showcase, on simulated data.</figcaption>
</figure>

## Why research first

Our pain model isn't reliable enough yet for alerts we'd trust. Most of the data shows people with no pain at all, so the model sees very few examples of real pain. Before changing anything, we're spending the first two to three weeks reading how other teams have tackled the same problems.

## Who's looking into what

- **The pain model:** better architectures, and how others deal with having so little pain data
- **Other signs:** heart and breathing rate from video, which signs relate to pain or a patient getting worse, and how nurses assess pain
- **Falls and movement:** better fall detection, fewer false alarms in low light, and finding the face when it's small or turned away
- **The device:** building it, streaming its camera to the dashboard, and finding out which models it can run

Each of us writes a one-page summary for every paper we read: what they did, how they tested it, what worked, and what Pulse should take from it.

## How we'll know it's better

We agreed on one set of rules before building anything: test on people the model has never seen, use the same measures every time, and test on our own recordings, not just public datasets.

## Then build

After the research sprint, we'll pick the most promising ideas and build them. Later in the summer, we're looking at adding more contactless sensors, such as thermal, while keeping Pulse wearable-free.
