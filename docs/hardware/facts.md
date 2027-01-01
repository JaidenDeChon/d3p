# Hardware facts

Read 2026-12-31. Estimates are Claude's own and marked. Some figures given aloud on the day the deck was designed didn't hold up, and these replace them.

## The computer

- **Power input:** the Mac mini takes only 100 to 240 volts from a wall, by Apple's specifications. Inside, its supply makes about 12.6 volts, by ChargerLAB's teardown, which is why a 12-volt conversion is possible. One service charges $249.95 for it, voids Apple's warranty and is sold out.
- **Memory:** $899 buys 16 GB. 24 GB is $1,099 and 32 GB is $1,299, by a December price guide. It can't be added later. The $599 model from earlier is discontinued.
- **What it runs:** see [Models](../models.md#on-the-computers-looked-at).
- **Power use:** Apple measures 4 W idle and 70 W at most. A reviewer saw the chip peak at about 38 W running a model. With the screen, keyboard and losses, about 61 to 72 W from the battery (estimate).
- **Moving parts:** it has a fan.
- **A comparable one that runs off USB-C:** the Minisforum AI X1 Pro-370 takes 65 to 100 W over USB-C and costs $1,255 with 32 GB and 1 TB. It wouldn't need an inverter. Its 1 TB is too small for the whole library.

## The inverter

For [HW-13](../decisions/hardware.md#hw-13-a-small-inverter-powers-the-mac-mini). **None is confirmed yet**, see [W-16](../work-items.md#w-16-find-an-inverter-that-fits).

- **What it needs:** to fit about 216 x 117 mm behind the Mac (estimate) with room for air, and to accept a full battery. A four-in-a-row 18650 pack reaches 16.8 volts, more than most 12-volt inverters take.
- **Best match so far:** the [Bestek 300 W pure sine](https://www.bestek.com/products/bestek-300w-pure-sine-wave-power-inverter-dc-12v-to-ac-110v), $65.88, with its own case, outlets and fan. An [older manual](https://www.notice-facile.com/en/manual/2128976/bestek+mrz3011hu) gives 161 x 98.5 x 57.5 mm and says it shuts off above 15 to 16 volts. Newer store listings say it accepts up to 17. The current version's size and limit are unconfirmed.
- **A way around the voltage:** a ready-made 12-volt lithium iron phosphate battery tops out at about 14.6 volts, so it works with any of them. See [The ready-made one](battery-safety.md#the-ready-made-one).

Ruled out:

- **Mean Well NTS-250P:** small enough, but [its manual](https://www.meanwell.com/Upload/PDF/NTS,NTU-E.pdf) asks for 15 cm of open space at both ends, and it can shut off from 16.2 volts.
- **Victron Phoenix 12/250:** accepts 17 volts, but is too long at 255 mm.
- **The Samlex and Cotek models checked:** they don't fit.

## Battery life and solar

28 Samsung 35E cells hold about 338 Wh. All of these are estimates.

| Use, with 28 cells | Mac on an inverter | Mac converted to 12 V |
|---|---|---|
| AI answering nonstop | about 4 hours | 5 hours |
| Answering about half the time | about 6 hours | 7.5 hours |

The inverter column assumes a full pack and the Bestek, which one buyer measured at 82% efficient, using 8.6 W with nothing plugged in. Six hours of nonstop answers would take about 40 cells with it, or 34 without an inverter.

The solar figures are for a sunny desert climate, with about 5 hours of full-strength sun a day in December and 7.8 in May.

- **Charging by day:** a 100 W panel stores roughly 350 Wh a day in December and 550 in May, so it fills the pack in either.
- **Running from the sun:** a reviewer got 78 W from a 100 W panel at noon, and 62 W on a 100°F day. That carries mixed use around midday, not nonstop answers.
- **Day and night on sun alone:** about 340 W of panels in December, or 220 W in May (estimates).
- **The input:** through USB-C that panel gives only about 42 W (source not written down). A 12-volt input gets the full amount.

## Fit in the Pelican 1450

Inside it is 14.66 x 10.24 x 6.12 inches (372 x 260 x 155 mm).

- **Screen:** fits. The one checked is a 14-inch Lenovo M14d, 314 x 215 mm. The lined lid has about 356 x 244 mm.
- **Computer and battery:** fit side by side under the keyboard. The pack needs about 140 mm of width and the Mac 127, which leaves about 89 mm beside them. [An inverter](#the-inverter) would go behind the Mac.
- **Closing the lid:** works with a low-profile keyboard. There is about 40 mm between the keys and the screen (estimate), so skipping the cover looks fine.
- **Trackpad:** a 65% keyboard is at least 305 mm wide. With the lining in, that leaves about 50 mm beside it. The space below it hasn't been measured. A small Perixx trackpad is 86 mm. The Pelican 1500 leaves about 100 mm.
- **Weight:** about 16 pounds (estimate). The solar panel adds 4.

## EMP lining

Call the deck "shielded for storage", never "EMP-proof".

- **It can work** if the lining is unbroken and a conductive gasket joins the lid to the base all the way around. No published test of a home-lined Pelican was found, so treat it as a precaution.
- **No holes through the wall.** A socket through the shell would let the pulse in, so the power input goes inside.
- **It only counts shut and unplugged.** Federal guidance for spare electronics says to unplug them and switch them off.
- **A shielded bag** has lab results behind it, but can't go around a deck built into its case.

## Heat

- With the lid open, the lining makes little difference as long as nothing covers the vents under the Mac. The keyboard plate needs openings for air in and out.
- Apple rates the Mac for use at 50 to 95°F and storage up to 116°F. A desert summer day or a parked car can pass both.
