# Imperial Palace Atlas · 宫阙千年

[简体中文](README.md) · [Visit the atlas](https://glengao1222.github.io/gongque-millennium-community/) · [Community Preview v0.1.0](https://github.com/glengao1222/gongque-millennium-community/releases/tag/v0.1.0)

Imperial Palace Atlas is a walkable 3D atlas of seven Chinese palace sites, from the Qin dynasty's Epang Palace to the Qing dynasty's Old Summer Palace. The project brings together geographic maps, historical timelines, and architectural reconstructions.

![The atlas homepage with a map and the seven-volume timeline](docs/media/atlas.jpg)

[Watch the interior tour (MP4)](https://github.com/glengao1222/gongque-millennium-community/releases/download/v0.1.0/interior-tour.mp4). The public preview includes the seven-volume map and three interactive interior studies in the Forbidden City: the Hall of Supreme Harmony, the Hall of Mental Cultivation, and the Grand Council Office.

| Volume | Site | Development status |
| --- | --- | --- |
| I | Epang Palace, Qin | In preparation |
| II | Palaces of Chang'an, Western Han | In preparation |
| III | Daming Palace, Tang | Local development build includes a palace overview and walking routes |
| IV | Bianjing, Northern Song | Researching the city plan, Imperial Avenue, and Zhou Bridge |
| V | Lin'an, Southern Song | In preparation |
| VI | Forbidden City, Ming and Qing | The public version includes interior studies. The local build also includes the central axis and 47 stops |
| VII | Old Summer Palace, Qing | In preparation |

## Run locally

Start a static server from the repository root:

```sh
python3 -m http.server 8178 --bind 127.0.0.1
```

Open [the atlas](http://127.0.0.1:8178/). The map and interior studies run with the assets in this repository. Full exterior scenes require model files with appropriate permissions.

## Contribute

We welcome historical sources, 3D assets, accessibility improvements, and feedback on the tours. For historical corrections, please include the site, claim, and a source. For models, include the period, scale, texture credits, and redistribution terms. For pull requests, include a short test procedure and screenshots where relevant. [Open an issue](https://github.com/glengao1222/gongque-millennium-community/issues/new).

The original source code is available under the [MIT License](LICENSE). External references and third-party components retain their own terms. The interiors are interpretive studies. The geographic base map uses [Natural Earth](https://www.naturalearthdata.com/) data.
