# R53 garage diorama

A whole 2005 Cooper S on stands in a small garage, built around the engine model in `site/`.

Open the hood, doors and hatch, switch the lights, change the paint, slice the car open, x-ray or explode it, and click any part.

## What this adds

- Car body, cabin, suspension, steering, brakes, exhaust, fuel tank and garage
- 2005 six-speed gearing and the limited-slip differential
- Reworked charge pipes, intercooler ducts, throttle hose and oil filter position, placed from workshop photos
- Moving hood and hatch struts, strut towers, bulkhead partitions and the hood release lever

The folder holds only the new files. The engine meshes, part data and sound load from `../site/`, so nothing there is changed or copied.

## Run it

Start the server from the top of the repository, not from this folder:

    python3 -m http.server 8000

Then open http://localhost:8000/diorama/.

## Files

| File | What it holds |
|---|---|
| `app.js`, `index.html` | The engine page's viewer, extended for the whole car |
| `r53-2005.js` | Changes to the engine and engine bay parts at load time |
| `car.js`, `car.json`, `car-lite.json` | Body, lights, doors and paint. Phones load the lite file |
| `cabin.js`, `chassis.js`, `garage.js`, `kit.js` | Cabin, running gear, garage and shared shape tools |

Many shapes and positions are estimated from photos. Do not use this as a repair reference.
