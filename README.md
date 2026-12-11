## The Well of Christ - Kingdom Dashboard

"But whosoever drinketh of the water that I shall give him shall never thirst..." — John 4:14

## Overview

The Well of Christ (WCM) is a browser-based application designed as a digital discipleship manual. It transforms static theological notes into an interactive "Kingdom Dashboard." The app guides users from "Milk to Meat" through 17 thematic zones, fostering intimacy with God through interactive study, prayer, and reflection.

## Key Features

Zone-Based Navigation: Modules are grouped into logical spiritual zones (Foundation, Intimacy, Warfare, Library).

Interactive Lessons: Features like Research Tasks, Word Studies, and Reflections move users from passive reading to active digging.

Kingdom UI: A "Spectacular" aesthetic using Glassmorphism, Royal Colors (Gold/Slate), and premium typography (Cinzel, Lora).

Localization: Fully bilingual (English / Sesotho).

Progress is stored in this browser for the current site origin. A different browser, device, or hostname has its own saved data. The app has no service worker or web app manifest.

## Quick start

Use Node 24 for the verified Windows setup.

~~~sh
git clone https://github.com/Sankofa-Digital-Studio/well-of-christ.git
cd well-of-christ
npm ci --include=dev
npm run dev
~~~

Run lint and build, then preview the built site locally.

~~~sh
npm run lint
npm run build
npm run preview -- --host 127.0.0.1
~~~

## Tech stack

- React and React DOM ^19.2.0 (lockfile 19.2.3)
- Vite ^7.2.4 (lockfile 7.3.1)
- Tailwind CSS, Lucide React, React Context and browser localStorage

## Project Lead

Designed and developed by Sankofa Digital.
Lead developer - Ntula Otto Thoso