# Third-party files

The code in this repository is MIT-licensed (see LICENSE). These bundled files keep their own licences:

- **Fonts** in `skills/goat-felt-thread/fonts/` (AlegreyaSans-Medium.ttf, AlegreyaSans-Bold.ttf, AlegreyaSans-ExtraBold.ttf, Alegreya[wght].ttf): SIL Open Font License 1.1. Each family's licence text sits next to it as `OFL-AlegreyaSans.txt` and `OFL-Alegreya.txt`.
- **Sound effects** (`skills/goat-felt-thread/scripts/sfx/*.wav`): made in code by GOAT Academy (core/make_sfx.py, from the recipes in core/sfx.py), part of this repository's MIT code.
- **Prompt Motion recipes** in `skills/goat-felt-thread/references/scenes/`: prompts written by their creators on prompt-motion.com, copied verbatim with each creator's credit line and used with credit. The site gives no licence.

Downloaded or used at run time, not bundled:

- **HyperFrames** (https://github.com/heygen-com/hyperframes), run with `npx hyperframes@0.9.46`: Apache License 2.0, by HeyGen. It draws the frames in a private copy of Chrome, runs Whisper and the backup cut-out model locally, and installs ONNX Runtime.
- **MODNet** person cut-out model (https://github.com/ZHKKKe/MODNet), as the ONNX export at https://huggingface.co/Xenova/modnet, downloaded by this skill to `~/.cache/goat-editing/` and run on the user's computer: Apache License 2.0 (https://github.com/ZHKKKe/MODNet#license), by Zhanghan Ke, Jiayu Sun, Kaican Li, Qiong Yan and Rynson W.H. Lau.
- **ONNX Runtime** (onnxruntime-node, https://github.com/microsoft/onnxruntime), installed by HyperFrames and used by this skill to run MODNet: MIT License, by Microsoft.
- **u2net_human_seg** person cut-out model, downloaded by HyperFrames and used only if the MODNet cut-out fails: Apache License 2.0.
- **Whisper large-v3-turbo** speech model, downloaded by HyperFrames and run with whisper.cpp: MIT License, by OpenAI (model) and ggml-org (whisper.cpp).
- **GSAP** (https://gsap.com), loaded from jsDelivr by the template: GSAP's own standard licence (free to use).

The caption grouping, pause-cutting and pacing rules in `scripts/words.mjs` are adapted from Nate Herk's herk-edit-kit (https://github.com/nateherkai/herk-edit-kit), under this notice:

> MIT License
>
> Copyright (c) 2026 Nate Herk
>
> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

- **Poster** (`assets/poster.jpg`): rendered from a clip of Saran-Ochir Sergelen (GOAT Academy), used with his permission.
