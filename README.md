# Traffic Twin

**One 3D map of the whole world, with city traffic twins you can step into.**

Open **[traffictwin.themovingdot.com](https://traffictwin.themovingdot.com)**, pick a city or just zoom into one, and watch a simulated weekday of traffic in 3D: every road, bus, metro and train, and hundreds of thousands of car, van and lorry trips. Ask the built-in Copilot questions in plain English, such as *"Where is traffic slowest in Riyadh?"*.

![The Traffic Twin world map](docs/img/globe.jpg)

## Cities

| City | What is simulated | Open the twin |
|---|---|---|
| Birmingham | A full 24-hour weekday, 4,949 km of road, about 2.4 million vehicle trips | [birminghamtraffictwin.themovingdot.com](https://birminghamtraffictwin.themovingdot.com/) |
| Inner London | Weekday morning peak, 7,384 km of road, Underground, Overground, DLR and rail | [londontraffictwin.themovingdot.com](https://londontraffictwin.themovingdot.com/) |
| Dubai | Weekday morning, the whole emirate, Metro Red and Green lines | [dubaitraffictwin.themovingdot.com](https://dubaitraffictwin.themovingdot.com/) |
| Abu Dhabi | Weekday morning, from the islands to Musaffah and Khalifa City | [abudhabitraffictwin.themovingdot.com](https://abudhabitraffictwin.themovingdot.com/) |
| Riyadh | Weekday morning across the whole city, every Metro line | [riyadhtraffictwin.themovingdot.com](https://riyadhtraffictwin.themovingdot.com/) |
| Doha | Weekday morning, Greater Doha, Doha Metro and Lusail Tram | [dohatraffictwin.themovingdot.com](https://dohatraffictwin.themovingdot.com/) |

Coming next: Amsterdam, Madrid, Dublin and Sydney.

## What you can do

- **Seamless world to city.** One globe for the whole earth in the same 3D look. Zoom into a twin city and its full simulation appears in place.
- **3D and 2D.** Switch between a 3D city view and a flat map at any time, with a camera bar to turn, tilt and orbit.
- **Copilot.** Ask about any city: the slowest roads, how the day changes, compare cities. A question about a city opens that city's twin and answers there.
- **Reach and access.** How far you can get in 15 minutes on foot, by bike or by car, and access to every metro station.
- **Works on a phone.** No install, no account.

![Doha in the world map](docs/img/doha.jpg)

## How it is built

- Traffic is **simulated** from public open data (census travel patterns, OpenStreetMap roads and public transport timetables) and compared with public road counts where they exist. It shows a typical weekday, not today's traffic.
- Each city is a "city pack": its 3D style, behaviour, data layers, simulated day and Copilot settings. New cities reuse the same template.
- Map: OpenFreeMap and OpenStreetMap contributors. 3D rendering: MapLibre and deck.gl.

## About

Traffic Twin is a research demonstrator by **[The Moving Dot Lab](https://themovingdot.com)**, transport modelling and data analysis. Interested in a twin for your city or scheme? Get in touch through the website.

The simulated figures are illustrative and are not official statistics.
