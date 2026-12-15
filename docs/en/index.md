---
layout: home

hero:
  name: ModAVD
  text: Run Android apps and games on Windows
  tagline: ModAVD is an Android emulator for Windows, with more platforms planned.
  image:
    src: /images/home/hero.webp
    alt: The ModAVD character holding a screen with a volcano
  actions:
    - theme: brand
      text: Download for Windows
      link: https://github.com/ModAVD/ModAVD/releases/latest
    - theme: alt
      text: Get started
      link: /en/guide/install

features:
  - title: Open source and ad-free
    details: The code is on GitHub. It's free and shows no ads.
  - title: Run headless
    details: You can boot without a window from the command line or AUTO-MAS, which suits running scripts; to see the screen, start with a window from the manager.
    link: /en/guide/manager
    linkText: Learn more
  - title: Automation tools
    details: Tools such as MAA and AUTO-MAS can connect directly; screenshots go through shared memory, a few milliseconds each.
    link: /en/guide/automation
    linkText: Learn more
  - title: Per-app proxy
    details: Only the games and apps you choose go through the proxy software on this computer; other apps and the computer itself are unaffected.
    link: /en/guide/app-proxy
    linkText: Learn more
  - title: Import games from MuMu or LDPlayer
    details: Move the games installed there, and optionally the resources they already downloaded, so there is less to download again.
    link: /en/guide/apps
    linkText: Learn more
  - title: New engine (preview)
    details: "An optional second instance type, the new engine with Android 17; the first release supports Arknights and Reverse: 1999."
    link: /en/guide/next-engine
    linkText: Learn more
  - title: Clone instances
    details: A cloned instance comes with the original instance's games, sign-in state, and settings.
---

## Screenshots {#screenshots}

<div style="display: flex; flex-wrap: wrap; gap: 24px">
  <figure style="flex: 1 1 16rem; min-width: 0">
    <img src="/images/home/manager-settings.png" alt="Instance settings in the manager" width="400" height="603" loading="lazy">
    <figcaption>Instance settings: name, memory, CPU, frame rate, resolution, DPI, and orientation.</figcaption>
  </figure>
  <figure style="flex: 2 1 28rem; min-width: 0">
    <img src="/images/home/instance-window.png" alt="ModAVD window showing Android Settings" width="1280" height="756" loading="lazy">
    <figcaption>Emulator window: the title bar has buttons for screenshots, rotation, maximizing, and volume.</figcaption>
  </figure>
</div>
