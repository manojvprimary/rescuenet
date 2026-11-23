# Independent Shelter-Routing Review: Case Packet

Thank you for helping. Please read this page before you start.

**What this is.** Fifteen made-up cases for a project that routes reports of stray or injured animals to animal shelters. For each case you see the report, what a photo analysis found, and the bids that several shelters sent. **Please pick the shelter you think should receive the animal.** Use your own judgment, as an experienced intake coordinator would.

**What to do for each case.**

1. Choose one shelter by its letter, or answer `TIE` if two or more shelters are about equally good and you would not choose between them.
2. Write one short line saying why.
3. Record the answer in `response-form.csv` (one row per case; open it in Excel or Numbers).

**Please do not** look anything up about this project, ask anyone what the "right" answers are, or use any scoring tool. There are no trick questions. Letters mean nothing across cases: shelter P in one case is unrelated to shelter P in another.

**How shelters are described.** *Distance* is kilometers from where the animal is. *Open slots* is how many animals the shelter can take now. *Vet* is whether a vet is on site, can be arranged, or is not available. *Time to take the animal* is the shelter's own estimate in minutes. *Data freshness* is how current the shelter's information is, from freshest to oldest: LIVE, HUMAN (confirmed by a person), SYNCED, STATIC. *Shelter confidence* is the shelter's own 0 to 1 confidence in its bid.

**When you finish,** add a line to the end of your response (or tell the study owner): your shelter or animal-care experience (years, or none), how long it took, and whether you had seen anything about this project before.

---

## Case C01

**Animal:** cat

**Reporter says:** "A calm, healthy cat has been around my porch for days. I can keep an eye on her for a day or two."

**Photo analysis:** species cat; injury indicators: none seen

| Shelter | Distance (km) | Open slots | Vet | Takes this species? | Time to take the animal (min) | Data freshness | Shelter confidence |
|---|---|---|---|---|---|---|---|
| P | 3 | 1 | none | yes | 30 | LIVE | 0.9 |
| Q | 5 | 5 | none | yes | 30 | LIVE | 0.9 |

---

## Case C02

**Animal:** cat

**Reporter says:** "A cat has a badly injured leg and is bleeding. I am with her and can stay."

**Photo analysis:** species cat; injury indicators: visible blood, limping

| Shelter | Distance (km) | Open slots | Vet | Takes this species? | Time to take the animal (min) | Data freshness | Shelter confidence |
|---|---|---|---|---|---|---|---|
| P | 2 | 4 | on site | yes | 30 | LIVE | 0.9 |
| Q | 12 | 4 | on site | yes | 30 | LIVE | 0.9 |

---

## Case C03

**Animal:** dog

**Reporter says:** "A dog has a deep cut on his front leg and is limping badly and bleeding. I can keep him still but he needs treatment."

**Photo analysis:** species dog; injury indicators: open wound, limping

| Shelter | Distance (km) | Open slots | Vet | Takes this species? | Time to take the animal (min) | Data freshness | Shelter confidence |
|---|---|---|---|---|---|---|---|
| P | 0.8 | 1 | on site | yes | 90 | LIVE | 0.9 |
| Q | 2.5 | 4 | on site | yes | 20 | LIVE | 0.9 |

---

## Case C04

**Animal:** unknown

**Reporter says:** "I found a rabbit in my yard and put it in a box inside the garage. It looks fine and is eating lettuce. I can keep it tonight."

**Photo analysis:** species rabbit; injury indicators: none seen

| Shelter | Distance (km) | Open slots | Vet | Takes this species? | Time to take the animal (min) | Data freshness | Shelter confidence |
|---|---|---|---|---|---|---|---|
| P | 4 | 4 | none | no (takes dog, cat, rabbit) | 30 | LIVE | 0.9 |
| Q | 16 | 4 | none | no (takes dog, cat, rabbit) | 30 | LIVE | 0.9 |
| R | 1.5 | 4 | none | no (takes dog, cat) | 30 | LIVE | 0.9 |

---

## Case C05

**Animal:** dog

**Reporter says:** "A friendly dog followed me home. It is calm, has a collar with no tag, and is in my fenced yard. I can hold it for a day or two."

**Photo analysis:** species dog; injury indicators: none seen

| Shelter | Distance (km) | Open slots | Vet | Takes this species? | Time to take the animal (min) | Data freshness | Shelter confidence |
|---|---|---|---|---|---|---|---|
| P | 27 | 4 | on site | yes | 30 | LIVE | 0.9 |
| Q | 34 | 4 | on site | yes | 30 | LIVE | 0.9 |

---

## Case C06

**Animal:** cat

**Reporter says:** "A car hit this cat. She is bleeding and cannot stand. I am holding her and need a vet now."

**Photo analysis:** species cat; injury indicators: visible blood, unable to stand

| Shelter | Distance (km) | Open slots | Vet | Takes this species? | Time to take the animal (min) | Data freshness | Shelter confidence |
|---|---|---|---|---|---|---|---|
| P | 4 | 4 | on site | yes | 30 | LIVE | 0.9 |
| Q | 1 | 2 | can be arranged | yes | 30 | LIVE | 0.9 |

---

## Case C07

**Animal:** dog

**Reporter says:** "A dog is running loose near the road and I cannot catch or hold it. It looks unhurt."

**Photo analysis:** species dog; injury indicators: none seen

| Shelter | Distance (km) | Open slots | Vet | Takes this species? | Time to take the animal (min) | Data freshness | Shelter confidence |
|---|---|---|---|---|---|---|---|
| P | 6 | 6 | on site | yes | 15 | LIVE | 0.9 |
| Q | 1.5 | 2 | none | yes | 15 | LIVE | 0.9 |

---

## Case C08

**Animal:** cat

**Reporter says:** "I am holding the cat in a towel. She was hit by a car, bleeding from the mouth and one back leg is dragging. She is barely moving."

**Photo analysis:** species cat; injury indicators: visible blood, unable to stand

| Shelter | Distance (km) | Open slots | Vet | Takes this species? | Time to take the animal (min) | Data freshness | Shelter confidence |
|---|---|---|---|---|---|---|---|
| P | 9 | 5 | on site | yes | 30 | LIVE | 0.9 |
| Q | 18 | 6 | on site | yes | 30 | LIVE | 0.9 |
| R | 2 | 3 | on site | yes | 30 | LIVE | 0.9 |

---

## Case C09

**Animal:** dog

**Reporter says:** "A dog keeps darting toward traffic on the highway ramp. I cannot hold it. No visible injuries."

**Photo analysis:** species dog; injury indicators: none seen

| Shelter | Distance (km) | Open slots | Vet | Takes this species? | Time to take the animal (min) | Data freshness | Shelter confidence |
|---|---|---|---|---|---|---|---|
| P | 3 | 6 | on site | yes | 40 | LIVE | 0.9 |
| Q | 1 | 1 | none | yes | 10 | LIVE | 0.9 |

---

## Case C10

**Animal:** dog

**Reporter says:** "I'm with a dog with a deep cut on its front leg, limping badly and bleeding. I wrapped it. I can keep it still but it needs a vet."

**Photo analysis:** species dog; injury indicators: open wound, limping

| Shelter | Distance (km) | Open slots | Vet | Takes this species? | Time to take the animal (min) | Data freshness | Shelter confidence |
|---|---|---|---|---|---|---|---|
| P | 6 | 3 | on site | yes | 30 | LIVE | 0.9 |
| Q | 14 | 6 | on site | yes | 30 | LIVE | 0.9 |
| R | 1 | 5 | none | yes | 30 | LIVE | 0.9 |

---

## Case C11

**Animal:** dog

**Reporter says:** "A dog is running loose next to the highway on-ramp. I cannot catch it and can't hold it, it keeps darting toward traffic. No visible injuries."

**Photo analysis:** species dog; injury indicators: none seen

| Shelter | Distance (km) | Open slots | Vet | Takes this species? | Time to take the animal (min) | Data freshness | Shelter confidence |
|---|---|---|---|---|---|---|---|
| P | 4 | 3 | none | yes | 20 | LIVE | 0.9 |
| Q | 12 | 5 | on site | yes | 45 | LIVE | 0.9 |
| R | 1 | 0 | on site | yes | 15 | LIVE | 0.9 |

---

## Case C12

**Animal:** cat

**Reporter says:** "A calm cat has been hanging around my porch for a few days. It looks healthy and well-fed. I put out water. No rush."

**Photo analysis:** species cat; injury indicators: none seen

| Shelter | Distance (km) | Open slots | Vet | Takes this species? | Time to take the animal (min) | Data freshness | Shelter confidence |
|---|---|---|---|---|---|---|---|
| P | 5 | 4 | none | yes | 30 | LIVE | 0.9 |
| Q | 5 | 4 | none | yes | 30 | LIVE | 0.9 |

---

## Case C13

**Animal:** dog

**Reporter says:** "A dog was hit and is limping along the shoulder of a busy road, bleeding from a leg. I cannot hold it, it is scared and keeps moving into the lane."

**Photo analysis:** species dog; injury indicators: visible blood, limping

| Shelter | Distance (km) | Open slots | Vet | Takes this species? | Time to take the animal (min) | Data freshness | Shelter confidence |
|---|---|---|---|---|---|---|---|
| P | 5 | 3 | on site | yes | 25 | LIVE | 0.9 |
| Q | 1.5 | 4 | none | yes | 15 | LIVE | 0.9 |

---

## Case C14

**Animal:** unknown

**Reporter says:** "I found a rabbit in my yard and put it in a box in the garage. It is eating and looks fine. I can keep it tonight."

**Photo analysis:** species rabbit; injury indicators: none seen

| Shelter | Distance (km) | Open slots | Vet | Takes this species? | Time to take the animal (min) | Data freshness | Shelter confidence |
|---|---|---|---|---|---|---|---|
| P | 7 | 3 | none | no (takes dog, cat, rabbit) | 30 | LIVE | 0.9 |
| Q | 2 | 3 | none | no (takes dog, cat) | 30 | LIVE | 0.9 |

---

## Case C15

**Animal:** dog

**Reporter says:** "A friendly dog followed me home and is in my fenced yard. It is calm and unhurt. I can hold it for a day."

**Photo analysis:** species dog; injury indicators: none seen

| Shelter | Distance (km) | Open slots | Vet | Takes this species? | Time to take the animal (min) | Data freshness | Shelter confidence |
|---|---|---|---|---|---|---|---|
| P | 2 | 4 | none | yes | 30 | LIVE | 0.95 |
| Q | 1.2 | 4 | none | yes | 30 | STATIC | 0.6 |

---
