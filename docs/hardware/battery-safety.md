# Battery safety

**The safest battery is a ready-made one.** A hand-built lithium pack can catch fire if a cell shorts, is overcharged or is damaged. The US Consumer Product Safety Commission tells people not to use loose 18650 cells separated from battery packs.

Jaiden's design calls for [a pack built from 18650 cells](../decisions/hardware.md#hw-4-the-battery-is-built-into-the-case-from-18650-cells). That still stands. This page is here so the choice is made knowing the risk.

## If it is built by hand

These make it much safer, but not as safe as a tested pack.

- **Cells:** new, identical, from one batch and a known maker, bought from a battery specialist. Never salvaged or mixed.
- **Protection board:** made for four cells in series. It balances them and cuts off overcharge, over-discharge and short circuits.
- **Fuses:** one on each parallel cell, so its neighbors can't feed a shorted one, and a main fuse at the pack.
- **Joints:** spot-welded nickel strip or proper holders. The cell seller says never to solder directly to a cell.
- **Spacing:** plastic holders that keep the cells apart, inside a closed box that doesn't conduct.
- **Distance from the EMP lining:** the lining conducts electricity, and its maker says it is flammable. No bare terminal can be able to touch it.
- **Charging:** only through a charger set for this pack, stopping at about 16.4 volts for [the inverter](facts.md#the-inverter), with the lid open, on a surface that won't burn, while someone is there. Stop below 0°C (32°F) and above 45°C (113°F).

## In storage

Samsung rates its 35E cells for up to one year of storage, below 25°C (77°F) and about 30 to 40% charged. Plan on a yearly check and top-up.

## The ready-made one

Bioenno's 12-volt, 256 Wh lithium iron phosphate battery is $193, with protection built in. At 160 x 108 x 83 mm it should fit beside a Mac mini. It would run about 3.4 hours of nonstop AI answers, or 5 hours of mixed use (estimates). [HW-3](../decisions/hardware.md#hw-3-four-to-six-hours-on-battery) asks for 4 to 6.
