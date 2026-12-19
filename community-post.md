# Weather Effects for Home Assistant — like Winter Mode, but for the weather outside

I liked the falling snow in Home Assistant’s Winter Mode and wanted the screen to match what was happening outside. I made a small frontend module that reads a weather entity’s current condition and adds an effect across the screen.

When it rains, drops of different sizes fall across the dashboard. Stronger wind angles the rain, and a downpour brings denser streaks and a light haze. Snow, hail, fog, wind, sunshine, and clear nights have their own effects. You can still use all your controls through the overlay, and it respects your device’s Reduce Motion setting.

Installation takes one JavaScript file, a toggle helper, and one entry under `frontend.extra_module_url`. The README covers choosing your weather entity and setting it up. After restarting Home Assistant, **refresh the frontend** and turn on the **Weather effects** helper. I missed that refresh on my first try.

I’ve tried it with rain on my own Home Assistant. If you try it on a wall tablet or in the Companion app, I’d like to hear how it looks there.
