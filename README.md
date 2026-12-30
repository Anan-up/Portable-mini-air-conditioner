<p align="center">
  <img width="100%" src="https://repository-images.githubusercontent.com/1341332465/8efe2be4-aa52-4325-817e-fdcf241654f0" alt="Portable Mini Air Conditioner · Anan Island pixel art">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Built%20with-HTML-32699a?style=flat-square&amp;labelColor=1e3553" alt="Built with · HTML">
  <img src="https://img.shields.io/badge/Modes-Heat%20and%20cool-137768?style=flat-square&amp;labelColor=1e3553" alt="Modes · Heat and cool">
</p>

<p align="center">
  <strong><a href="https://game.anan666.cn/Portable-mini-air-conditioner/">Try it</a> · <a href="#user-content-guide">Guide</a> · <a href="index.html">Source</a> · <a href="LICENSE">License</a> · <a href="https://github.com/Anan-up#user-content-01-studio">Anan Island</a></strong><br>
  <sub>English · <a href="README_Simplified_Chinese.md">Simplified Chinese</a> · <a href="README_Classical_Chinese.md">Traditional Chinese</a></sub>
</p>

> **Design note** · The outdoor unit starts first. The breeze fades in 7.5 seconds later, so you can hear the machine waking up in stages.

<a name="guide"></a>

# Portable Mini Air Conditioner

A pocket-sized AC for your browser. Send a friend a cool breeze, complete with the sound of the fan.

<p align="center">
  <img src="all-files/Air-conditioner.png" width="420" alt="The mini AC in cooling mode with a 22°C setpoint and medium fan speed">
</p>

Download [index.html](index.html) from the repository root and open it in a browser. The graphics, digital font and three sound effects are embedded. It works offline without installation or a server.

## Remote control

| Button | Action | Shortcut |
| --- | --- | --- |
| Red power button | Turn the unit on or off and move the vent | P |
| 制冷 / 制热 | Select cooling or heating. The display and airflow change color. | — |
| ＋ / － | Adjust the setpoint in 1°C steps from 16°C to 31°C | ↑ / ↓ |
| Fan speed | Cycle through low, medium and high. The sound and animation follow the speed. | — |
| Sound | Mute or restore all sounds, even in standby | M |

The unit starts in standby. Use Tab to move between buttons and Space or Enter to activate them. The page follows the system color scheme and reduced motion preference.

## Settings and sound

- From November through February, the default is heating at 28°C. The rest of the year, it is cooling at 22°C. The browser saves mode, temperature, fan speed and mute preferences for 30 days after the last change. If storage is blocked, controls still work for the current session.
- Startup plays the complete original [outdoor unit recording](all-files/power.mp3) at its original speed (about 9.2 seconds). The wind fades in at 7.5 seconds. Changing speed, temperature or mode during startup keeps the recording playing.
- Audio loads on the first audible action. The wind loop uses a crossfade at the seam, changes speed smoothly and fades out on shutdown. The wind sound was adapted from the existing recording credited in its metadata to InspectorJ, “28.9.17”.

## Files

The root `index.html` and [all-files/index-single.html](all-files/index-single.html) are identical offline copies. The repository root can also serve as the entry point for a static site.

The editable version starts at [all-files/index.html](all-files/index.html). After changing the HTML, CSS, JavaScript or assets in that directory, developers can run `node all-files/build.mjs` to refresh both offline copies. The release includes the generated files.

## License

[MIT](LICENSE)
