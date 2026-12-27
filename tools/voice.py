"""Speaks the sentences of tools/voice.json into public/assets/voice/{en,fr}-{id}.mp3.

The voice is computer made: Kokoro 82M (Apache 2.0), voices af_heart and ff_siwis.
Download kokoro-v1.0.onnx and voices-v1.0.bin from the releases of github.com/thewh1teagle/kokoro-onnx, then:

    pip install kokoro-onnx soundfile imageio-ffmpeg
    python tools/voice.py kokoro-v1.0.onnx voices-v1.0.bin [id ...]
"""
import json, pathlib, subprocess, sys, tempfile
import imageio_ffmpeg, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

here = pathlib.Path(__file__).parent
out = here.parent / 'public/assets/voice'
voice, only = Kokoro(sys.argv[1], sys.argv[2]), sys.argv[3:]
out.mkdir(parents=True, exist_ok=True)

for name, (en, fr) in json.loads((here / 'voice.json').read_text()).items():
    if only and name not in only:
        continue
    lesson = name.startswith('eng-')  # the English lesson is spoken in English on the French page too
    for lang, text, who, code, speed in (('en', en, 'af_heart', 'en-us', .98), ('fr', en if lesson else fr, 'af_heart' if lesson else 'ff_siwis', 'en-us' if lesson else 'fr-fr', .98 if lesson else .94)):
        a, rate = voice.create(text.replace('’', "'").replace(' ?', '?').replace(' !', '!'), voice=who, speed=speed, lang=code)
        loud = np.where(np.abs(a) > .012)[0]
        a = np.concatenate([a[max(0, loud[0] - 600):loud[-1] + 2400], np.zeros(1200)])
        with tempfile.NamedTemporaryFile(suffix='.wav') as f:
            sf.write(f.name, a / np.abs(a).max() * .86, rate)
            subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-y', '-loglevel', 'error', '-i', f.name, '-ac', '1', '-ar', '24000', '-b:a', '48k', '-map_metadata', '-1', str(out / f'{lang}-{name}.mp3')], check=True)
