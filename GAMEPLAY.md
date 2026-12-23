# What changes when you make a decision?

## What does playing Afterworld feel like?

Imagine a water pump breaks and the nearest river is two days away. If you send the scouts, they sleep outside and use fuel. If you stay, your water may run out. The interesting question comes after they return. Should you establish a supply line, move the settlement or give someone the power to ration what’s left?

[Paradox describes Afterworld](https://store.steampowered.com/app/4920230/Afterworld/) as a journey from keeping a few survivors alive to governing a much larger society. The two game comparisons describe different parts of that journey.

- **Crusader Kings** helps explain why it matters *who* you send. In [the developers’ account of bands](https://store.steampowered.com/news/app/4920230/view/702156393762783580), experience and shared values influence which new customs a group can adopt. Two groups can live in the same town and want different futures.
- **Frostpunk** is a useful analogy for shortages. Rationing can buy time. Who bears the cost can affect whether people still trust your leadership. [The designers distinguish physical health from motivation](https://store.steampowered.com/news/app/4920230/view/686397604216438834). A healthy band may still be furious with you.
- **Exploration** changes your plans. Finding a river can suggest irrigation. One short journey now has a lasting consequence for your food supply.

Those are examples from the announced design. The Texas campaign below has a fixed road map, its own rules and original guest advisors. You can learn every control you need in Eden.

## If this is your first strategy game

You can pause at any time. The map is there to answer two questions. Who can go out today? What do they need to get home safely?

On the title screen, choose **Play tutorial**. If you have a saved game, the same button reads **Tutorial**. You lead Eden, a settlement in Junction. Your Vault Watch can scout while the Field Medics keep working at home. A band is a group of people with a leader, priorities and gear. Sending the Watch to Brady costs a unit of fuel. Two clicks on **Next day** bring them there.

Look at what happened to shelter. When people are sleeping outside, decent supplies alone may not keep them happy. Surveying also earns Pride, and at 100 Pride the band gets three possible Customs. The choice can change how useful the group is on a future trip.

You now have a call from Mara Quill. Pay ten caps or promise to keep scouting. Appoint her to Field. She can help every newly discovered location earn more Pride. The next road crosses a river, which gives your society a new research option. When the council meets, decide if food today matters more than faster research later.

Want to start with your own people? Select the title illustration. Turn the dial or use **Browse**, then **Choose nation → Begin campaign → Guide me**. Your first expedition uses the actual band and roads you chose. On arrival, the guide shows a need that fell and how much Pride your band gained. Supplies you spend come from this campaign. You can stop at any time and reopen the guide in the Field manual.

A full campaign has no fixed order of tasks. Leave time to resupply, hear your bands and decide which problems can wait. Under **Manage → Goals**, choose a route toward the trade nodes. Under **Manage → Advisors**, [choose the people you want to rely on](ADVISORS.md).

## Try a decision

Choose **Try a moment** on the title screen, pick a scene and select **Take command**. To compare both answers, return to the title and start the same moment again. Each start repeats the same seed and orders. The game saves your most recent moment separately from your main campaign. A manual quick save still uses the shared manual slot.

**Try Crusher’s ultimatum first.** Check the two bands’ Trust after the vote, then open the field log. With the same opening and the same survivors, you can end up at war with Shale or keep the peace and lose the confidence of Austin’s civic band.

## Ten decisions you can play

These are the actual outcomes in the supplied positions. Further orders, different bands, an earlier change of laws or a different world seed may change the consequences in a full game.

| Moment | What to try | What happens here |
| --- | --- | --- |
| 01 · Water to Waco | Follow the Tech-Scribes with **F**. Advance two days, then inspect Iron Spur. | By day 9 the convoy has delivered 10 water, leaving 56 scrap and 34 caps at Waco. Iron Spur can choose Trail Finders, Rad-Hardened Scavengers or Crossing Watch. Each gives the band a different permanent benefit. |
| 02 · Blood on I-20 | Send the escort, then replay and pay the toll. | The escort spends eight ammo crates, clears Sweetwater and adds 20 Pride to each band. Paying costs 16 caps, brings 16 water and schedules a second toll for day 22. |
| 03 · Crusher’s ultimatum | Back Keats or hear Crusher out. | With Keats, Nightkin Trust falls from 71.7 to 56.7, Shale becomes hostile and an assembly is due on day 22. With Crusher, Nightkin Trust rises to 93.7, Civic Trust drops from 100 to 86 and Shale stays out of the war. |
| 04 · Houston Space Center | Share the uplink or give Törni priority. | Sharing consumes 12 scrap and improves Houston relations. Priority puts four laser rifles in your capital. Check the Scribes’ Trust in both cases. |
| 05 · The Houston assault | Order the attack and advance one day. Inspect **Log → Battles**. | Iron Spur takes the market, loses one survivor and spends four ammo crates and two fuel drums. Waiting leaves the Rockets in control. |
| 06 · The last repair | As Scarlet, advance one day. Look at the canopy at Junction. | The clinic completes, Eden reaches its final restoration stage on day 39 and the bands remember the repair. |
| 07 · The price of submission | As Dallas, refuse Shale or accept tribute. | On day 143, refusal starts a war. Accepting costs 12 Trust and makes the first 20 caps due on day 173. Select **Manage → Goals → Renounce tribute** to regain independence and fight for Fort Stockton. |
| 08 · Rusk’s last offer | Play as Shale. March on Dallas or pay the indemnity. | Three bands face Rusk on day 96. The military target is now Dallas. Paying defers war with the coalition until you miss a payment or choose **Stop paying Rusk** in **Goals**. The first 20 caps are due on day 126. The war with the Ironmongers continues. |
| 09 · A warning from Houston | Check **Hydration**, **Security** and **Standing** for the Tech-Scribes. | A drought doubles Hydration’s weight to four. Fighting one surveyed road away doubles Security’s weight to two. A gift spends 10 caps. Coercion doubles the weight of Trust and breaks an active pledge. |
| 10 · Below Big Bend | Preview both plans in 3D. Check the veterans’ equipment afterward. | Draining the entrance costs four fuel and provides shelter. Taking the stores gives 14 ammo, seven fuel and five Med-Stims, then closes the vault. Each choice is permanent for that campaign. |

## How the simulation works

- **People.** Each of the 39 openings has one settlement and two named bands. A band begins with a prominent leader, two distinct Core Norms, 85 Health, 70 Motivation and zero Pride. The leader, equipment, memories and recent actions influence the orders and promises that suit it. Press **R** to hear a proposal. A band remembers a broken promise.
- **Motivation.** Open **Bands** and select a Need. The panel shows Nutrition, Hydration, Shelter, Trust, Standing, Security and Medicine. The game computes a weighted mean and applies adjustments for health, trust and loyalty. Motivation moves at most three points per day toward the target. A reported raid must be local or one surveyed road away. Drought increases the importance of water. A rad-storm makes shelter five times as important.
- **Coercion.** The standard tiers are Disgruntled, Discontent, Willing and Inspired. Martial discipline changes them to Rebellious, Restive, Coerced and Dominated. Both bars change tier at 25, 50 and 80. Coercion immediately costs 13 Trust and sets a floor of 62 on combat will. Resentment can climb to a daily 7% mutiny chance at 70 and a guaranteed mutiny at 100. An armed revolt can wound another band at the same camp.
- **Customs.** Survival, trade, combat, salvage and pledges earn Pride. At 100, the band offers three traditions based on recent work, norms and memories. Choose one to reset Pride. Seven traditions can progress to rank III. Near the limit, an already mastered tradition can be celebrated for morale benefits.
- **Discovery.** Only the home region is surveyed at the start. A hollow map pin marks a place you can survey. Selecting it previews the route. Your supplies stay put until you issue the order. A river, first friendly meeting, military salvage, surviving severe weather or a mutant encounter can reveal an Idea. Research still costs scrap, caps and time. Restoring and dismantling rural sites reveal additional designs. You can learn up to 11 Ideas.
- **Supplies.** A rifle at the capital stays there until someone equips or hauls it. In **Equipment**, select 1 or 5 and use **+** or **−** to move weapons, armor, bikes, ammo, fuel and Med-Stims between the band and local stores. A fighting band with rifles consumes up to four ammo per engagement. Armor or bikes require up to two fuel, or one with Power Armor Logistics. Each exhausted resource required by the loadout reduces strength by 45%. Move stores by convoy, establish a new settlement or evacuate the old one.
- **Government.** Rationing, Governance, Mutant & Ghoul Status and Salvage Rights each offer three laws. Select a proposal to compare each band’s immediate changes in Trust and Standing. The same vote can improve one band’s Trust and anger the other. Enacting any law starts a five-day cooldown. A market charter counts alongside a held city. Losing independence, dropping below three nodes or falling below 60 average Motivation breaks a 30-day mandate.
- **Endings.** The five major markets are Dallas, Abilene, Austin, San Antonio and Houston. A mandate can win before mobilization. If the campaign continues, Shale and CALIX issue a demand between days 90 and 150. Shale faces a coalition led from Dallas. Taking the opposing capital after mobilization can end the conflict. Otherwise, the highest leadership score at the end of day 365 wins. Losing every settlement or every viable band ends your campaign.

## What is specific to this adaptation?

This is an original Texas strategy game. The playable rules follow the supplied scenario. There is no direct equivalence test against *Afterworld*. The timing, economy, rival strategies, geography, dialogue, combat formulas, win rates and presentation belong to this implementation.

The five principal governments have mobile bands. Selecting an additional origin adds a sixth active government. Other groups appear as garrisons, trading partners and encounters. The 39 selections include alternative histories and expeditions whose starting footholds can differ from their home seats. See [Texas sources](SOURCES.md).

The map joins 42 campaign locations to 84 more Texas towns with 332 roads. The named trade hubs and ruins occupy fixed places. Seeds change hazards, supplies, visiting markets, wandering camps and three hidden depots. One depot covers the unmarked storm vault. That encounter, leader promises and rural projects are original gameplay additions.

## Try an equipment transfer

Start a separate Dallas campaign with seed **2077**. Export any campaign you want to keep first. Dismiss the briefing and leave the game paused. Open **Manage → Equipment** or press **G**.

Iron Spur has ten scrap rifles. Another twelve are in Dallas. Select the picture of a scrap rifle to see what it does. A picture does not move the item. Choose **5** beside **Move**, then press **+5** on that row. Now seven rifles remain in Dallas and the band carries fifteen. Base strength rises from 279 to 294. Press **−5** to put those five rifles back.

Check your ammunition and fuel before you leave. The armor and rifle counts below the model represent everyone in the band. Each place has its own stock. Once a band leaves Dallas it needs supplies from the next stop or a delivery.

## Reproduce the checks

The [decision report](artifacts/phases/p7/decisions.json) records choices, inventory changes and state checksums. Run `node scripts/audit-gameplay.mjs` to regenerate it from normal orders. [The browser playthrough](artifacts/gate3/report.json) follows Dallas from its first day to the mandate and tests additional endings. The [annual sweep](artifacts/phases/p6/README.md) measures this game's automated opponents and keeps the first ending separate from continued observation through day 365.
