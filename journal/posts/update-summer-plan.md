---
layout: post.njk
permalink: "journal/posts/update-summer-plan.html"
title: "Summer plan: research first, then build"
description: "Our summer kick-off: why we're researching before we build, who's looking into what, and what comes after."
category: "update"
date: 2026-11-26
weekLabel: "Summer week 1"
author: "naychi"
summary: "Our summer kick-off: why we're researching before we build, who's looking into what, and what comes after."
linkedin_url: "TODO"
images: []
readTime: 2
thumb: /media/gallery/ward-alarm-800.jpg
thumbAlt: "The Pulse nurse dashboard's ward view on simulated data: four bed tiles with pain, movement and posture readings, and an alarms panel listing a possible fall, high movement and high pain."
---

Our first summer meeting set the direction for the break. Pulse worked end to end at the showcase: cameras at each bed, pain and fall detection, and alerts on the nurse dashboard. Over summer we're focusing on computer vision, and on getting more out of the video, including vital signs.

<figure>
<picture>
<source srcset="/media/gallery/ward-alarm-800.webp 800w, /media/gallery/ward-alarm-full.webp 1440w" sizes="(min-width: 800px) 712px, 100vw" type="image/webp" />
<img src="/media/gallery/ward-alarm-800.jpg" srcset="/media/gallery/ward-alarm-800.jpg 800w, /media/gallery/ward-alarm-full.jpg 1440w" sizes="(min-width: 800px) 712px, 100vw" width="1440" height="900" alt="The Pulse nurse dashboard's ward view on simulated data: four bed tiles with pain, movement and posture readings, and an alarms panel listing a possible fall, high movement and high pain." loading="lazy" decoding="async" />
</picture>
<figcaption><span class="fig-num">Figure 1</span> · The nurse dashboard from the showcase, on simulated data.</figcaption>
</figure>

## Why research first

Our pain model isn't reliable enough yet. Most of the dataset shows people with no pain at all, so the model sees very few examples of real pain. Before changing anything, we're spending the first two to three weeks reading how other teams have tackled the same problems.

## Who's looking into what

- **Pain detection:** other approaches on the same dataset, ways to handle having so little pain data, and grouping pain into levels instead of predicting an exact score
- **Fall detection:** better datasets and models, including datasets that better represent older people and women
- **Heart rate from video (rPPG):** how small colour changes in the face can show a pulse, plus the datasets and models others use. We're also looking into why detection dropped off at a distance during the showcase
- **The device:** camera streaming from the Raspberry Pi into the dashboard, the device's face display, and CAD and 3D printing for the case

Each of us writes a one-page summary for every paper we read: the method, the data, the results, the limitations, and what Pulse should take from it.

## Then build

After the research sprint, we'll share what we found, pick the most promising approaches, and start building them into Pulse. We're also meeting fortnightly over summer.
