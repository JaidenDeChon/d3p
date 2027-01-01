# Hardware facts

Read 2026-12-31. Estimates are Claude's own and marked. Some figures given aloud on the day the deck was designed didn't hold up, and these replace them.

## The computer

It is [a Mac mini Jaiden already has](../decisions/hardware.md#hw-14-the-deck-uses-a-mac-mini-jaiden-already-has). These facts are for the small model sold since late 2024, 127 mm square. Older ones are 197 mm square, which with the 70 mm battery behind them is too deep for the 260 mm case. [Check which one it is](../work-items.md#w-21-note-which-mac-it-is) first.

- **Power input:** the Mac mini takes only 100 to 240 volts from a wall, by Apple's specifications. Inside, its supply makes about 12.6 volts, by ChargerLAB's teardown, which is why a 12-volt conversion is possible. One service charges $249.95 for it, voids Apple's warranty and is sold out.
- **Memory:** it can't be added later, so what the Mac has now decides which models run. A new one is $899 with 16 GB, $1,099 with 24 GB and $1,299 with 32 GB, by a December price guide.
- **What it runs:** see [Models](../models.md#on-the-computers-looked-at).
- **Power use:** Apple measures 4 W idle and 70 W at most. A reviewer saw the chip peak at about 38 W running a model. With the screen, keyboard and losses, about 61 to 72 W from the battery (estimate).
- **Moving parts:** it has a fan.
- **A comparable one that runs off USB-C:** the Minisforum AI X1 Pro-370 takes 65 to 100 W over USB-C and costs $1,255 with 32 GB and 1 TB. It wouldn't need an inverter. Its 1 TB is too small for the whole library.

## The inverter

For [HW-13](../decisions/hardware.md#hw-13-a-small-inverter-powers-the-mac-mini), the [Bestek MRZ3011HU](https://www.bestek.com/products/bestek-300w-power-inverter-pure-sine-wave) takes a full battery and fits on paper. It hasn't been bought or measured.

- **Voltage:** a full pack is four cells in a row at 4.2 volts, or 16.8. [Bestek's current manual](https://cdn.shopify.com/s/files/1/0847/2510/4888/files/bestek-pilot-manual20261127641116-7f7aafb3.pdf) says it accepts 11 to 17 volts and shuts off at 17 to 18. That leaves 0.2 volts to spare.
- **Check the label when it arrives:** an [older manual](https://www.notice-facile.com/en/manual/2128976/bestek+mrz3011hu) for the same model number says it shuts off at 15 to 16 volts, and old stock could still be on sale. The label or manual has to say 17.
- **Power:** a pure sine wave, rated for 300 W nonstop. The Mac draws 70 W at most.
- **Size:** Bestek doesn't publish one. Two sellers give 206 x 135 x 66 mm, and the older manual gives 161 x 98.5 x 57.5.
- **Fit, at the sellers' size:** beside the Mac with about 23 mm to spare, only if the battery is built long and flat behind them, about 294 x 70 x 42 mm. It stands taller than the Mac, which leaves about 25 mm between the keys and the screen. Bestek asks for clear space around the vents without giving a distance. **Measure the real one before building the battery.**
- **Connection:** it has a car plug and no battery clamps, so the case needs a 12-volt socket.
- **More room on voltage:** a ready-made 12-volt lithium iron phosphate battery tops out at about 14.6 volts. See [The ready-made one](battery-safety.md#the-ready-made-one).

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
- **Day and night on sun alone:** about 340 W of panels in December, or 220 W in May, and a battery about three times this size, which won't fit in the case (estimates).
- **The charger:** a panel can't be wired straight to a lithium pack. The [Genasun GV-5-Li-16.7V](https://sunforgellc.com/product/gv-5/) is made for four lithium cells in a row, costs $104 and can be used with up to 100 W of panels, though it is rated for 75. It stops at 16.7 volts. Its maker recommends panels with an open-circuit voltage of 22 or less. Whether it's in stock couldn't be confirmed.
- **The panel:** the [BougeRV 100 W](https://www.bougerv.com/products/100w-portable-solar-panel) is rated at 21 volts open-circuit and weighs 6.9 pounds. Folded it is 23 x 22 inches, so it travels outside the case. A cheaper FlexSolar panel gives no voltage, so it can't be matched to the charger.
- **The input:** through USB-C the FlexSolar panel gives only about 42 W (source not written down). A 12-volt input gets the full amount.

## Fit in the Pelican 1450

Inside it is 14.66 x 10.24 x 6.12 inches (372 x 260 x 155 mm).

- **Screen:** fits. The one checked is a 14-inch Lenovo M14d, 314 x 215 mm. The lined lid has about 356 x 244 mm.
- **Computer and battery:** fit side by side under the keyboard. The pack needs about 140 mm of width and the Mac 127, which leaves about 89 mm. That isn't enough for [the inverter](#the-inverter), which needs the battery laid out differently.
- **Closing the lid:** works with a low-profile keyboard. There is about 40 mm between the keys and the screen (estimate), or 25 mm above [the inverter](#the-inverter), so skipping the cover looks fine.
- **Trackpad:** [below the keyboard](../decisions/hardware.md#hw-15-a-normal-trackpad-below-the-keyboard). A Keychron K7 is 97.5 mm deep and the Perixx trackpad is 86 x 75 mm, so together they use about 173 of the 244 mm. That leaves about 70 mm for air openings and the power input (estimate). Beside the keyboard only about 50 mm is left.
- **Weight:** about 16 pounds (estimate). The solar panel adds about 7.

## EMP lining

Call the deck "shielded for storage", never "EMP-proof".

- **It can work** if the lining is unbroken and a conductive gasket joins the lid to the base all the way around. No published test of a home-lined Pelican was found, so treat it as a precaution.
- **No holes through the wall.** A socket through the shell would let the pulse in, so the power input goes inside.
- **It only counts shut and unplugged.** Federal guidance for spare electronics says to unplug them and switch them off.
- **A shielded bag** has lab results behind it, but can't go around a deck built into its case.

## Heat

- With the lid open, the lining makes little difference as long as nothing covers the vents under the Mac. The keyboard plate needs openings for air in and out.
- Apple rates the Mac for use at 50 to 95°F and storage up to 116°F. A desert summer day or a parked car can pass both.
