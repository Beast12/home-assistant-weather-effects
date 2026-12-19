# Weather Effects for Home Assistant

Bring the current outdoor weather onto your Home Assistant screen. Rain falls across the frontend, fog drifts in, and clear nights show a few stars. The effect updates when your weather entity changes. You can still click and tap through the overlay, and devices with Reduce Motion enabled skip it.

## Effect previews

These frames show the actual effects on a sample dashboard. Rain, snow, hail, clouds, fog, and wind animate in Home Assistant.

| Rain | Downpour | Thunderstorm with rain |
| --- | --- | --- |
| ![Thin diagonal rain streaks](previews/rainy.webp) | ![Dense rain with a dim haze](previews/pouring.webp) | ![Heavy rain under dark cloud cover](previews/lightning-rainy.webp) |

| Snow | Sleet | Hail |
| --- | --- | --- |
| ![Soft white flakes across the dashboard](previews/snowy.webp) | ![A mix of snowflakes and rain streaks](previews/snowy-rainy.webp) | ![Small bright ice pellets](previews/hail.webp) |

| Cloudy | Fog | Thunderstorm |
| --- | --- | --- |
| ![Soft cloud cover across the top](previews/cloudy.webp) | ![Bands of mist across the lower dashboard](previews/fog.webp) | ![Dark cloud cover across the top](previews/lightning.webp) |

| Sunny | Partly cloudy | Clear night |
| --- | --- | --- |
| ![Warm light in the upper right](previews/sunny.webp) | ![Warm light with clouds](previews/partlycloudy.webp) | ![Faint stars across the upper dashboard](previews/clear-night.webp) |

| Partly cloudy at night | Wind | Wind and clouds |
| --- | --- | --- |
| ![Faint stars behind drifting cloud cover](previews/partly-cloudy-night.webp) | ![Short horizontal gust streaks](previews/windy.webp) | ![Horizontal gusts and overhead clouds](previews/windy-variant.webp) |

## Install

1. Copy `weather-effects.js` into your Home Assistant configuration folder under `www/`. Create that folder if needed.
2. In **Tools → States** (called **Developer Tools** on older releases), find the `weather.*` entity that reports your current outdoor conditions. If it differs from `weather.forecast_home`, edit `weatherEntity` at the top of the JavaScript file.
3. In **Settings → Devices & services → Helpers**, create a **Toggle** named **Weather effects**. Its entity ID should be `input_boolean.weather_effects`. If Home Assistant assigns a different ID, edit `toggleEntity` at the top of the JavaScript file.
4. Add the module to `configuration.yaml`. If you already have a `frontend:` or `extra_module_url:` section, add to the existing section.

   ```yaml
   frontend:
     extra_module_url:
       - /local/weather-effects.js?v=1
   ```

5. Check the configuration and restart Home Assistant. **Refresh the browser page or reload the Companion app frontend after the restart.** Turn on the **Weather effects** helper.

The switch applies to everyone using this Home Assistant instance. Each client honors its own Reduce Motion preference.

## What you’ll see

| Current conditions | Effect |
| --- | --- |
| Rain or downpour | Drops vary in size and speed. Stronger reported winds angle the rain, and downpours bring more drops and haze. |
| Snow, sleet, or hail | Drifting flakes, mixed rain and snow, or faster ice pellets |
| Cloud or fog | Layered drifting cloud cover or low mist |
| Wind | Horizontal streaks |
| Thunderstorm | Dark drifting clouds, with rain when reported |
| Sun or clear night | A warm glow or faint stars |

If the switch is on and the overlay is missing, refresh the frontend first. Then check the weather entity's current state and your device’s Reduce Motion setting. Unknown or unavailable weather leaves the overlay blank. If you edit the JavaScript later and see an older version after refreshing, change the number after `?v=` in the module URL and restart.

To uninstall, remove the module URL from `configuration.yaml`, restart, and refresh. You can then remove the JavaScript file and the helper.

[Home Assistant frontend configuration](https://www.home-assistant.io/integrations/frontend/) · [Weather entity states](https://www.home-assistant.io/integrations/weather/)
