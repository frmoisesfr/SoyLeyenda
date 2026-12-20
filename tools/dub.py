"""Sintetizar los diálogos de Soy Leyenda con referencias ficticias locales."""
import argparse
import json
from pathlib import Path
import subprocess
import time
import mlx.core as mx
import soundfile as sf
from mlx_audio.tts.utils import load_model

HERE = Path(__file__).resolve().parent
REFERENCE = HERE / 'reparto'
MODEL = 'mlx-community/Qwen3-TTS-12Hz-0.6B-Base-4bit'


def role(take):
    return take['who'] + ('*' if take['young'] else '')


def dialogue(take):
    line = take['text']
    for label, pronunciation in [('MotoGP', 'Moto ge pe'), ('Moto2', 'Moto dos'),
                                 ('Moto3', 'Moto tres'), ('Moto4', 'Moto cuatro'),
                                 ('MotoJunior', 'Moto Júnior'), ('MotoMini', 'Moto Mini'),
                                 ('Apex Wear', 'Éipex Uér'), ('de el sonido', 'del sonido')]:
        line = line.replace(label, pronunciation)
    return line if line.endswith(('!', '?', '.', '…')) else line + '.'


def render(root, seed, selected):
    target = root / 'wav'
    target.mkdir(exist_ok=True, parents=True)
    cast = json.loads((REFERENCE / 'roles.json').read_text())
    takes = json.loads(subprocess.check_output(['node', HERE / 'voice-lines.cjs']))
    todo = {}
    for take in takes:
        name = Path(take['file']).stem
        if not selected and (HERE.parent / take['file']).exists():
            continue
        if selected and name not in selected:
            continue
        if not selected and (target / (name + '.wav')).exists():
            continue
        todo.setdefault(role(take), []).append((name, dialogue(take)))
    mx.set_cache_limit(1024**3)
    mx.set_memory_limit(12*1024**3)
    model = load_model(MODEL)
    total = sum(map(len, todo.values()))
    start, count = time.time(), 0
    for actor, lines in todo.items():
        voice, reference = cast[actor]
        lines.sort(key=lambda t: len(t[1]))
        for offset in range(0, len(lines), 20):
            group = lines[offset:offset+20]
            mx.random.seed(seed + offset + int(voice))
            limit = max(60, int(len(group[-1][1]) * 1.15) + 32)
            for audio in model.batch_generate(
                    texts=[line for _, line in group], lang_code='Spanish',
                    ref_audio=str(REFERENCE / (voice+'.wav')), ref_text=reference,
                    temperature=.64, max_tokens=limit):
                name, line = group[audio.sequence_idx]
                tmp = target / (name + '.tmp.wav')
                sf.write(tmp, audio.audio, audio.sample_rate)
                tmp.replace(target / (name + '.wav'))
                count += 1
                if audio.token_count >= limit-1:
                    print('Revisar', name, line, flush=True)
            print(actor, count, '/', total, round(time.time()-start, 1), flush=True)
            mx.clear_cache()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('out', type=Path)
    parser.add_argument('--seed', type=int, default=116)
    parser.add_argument('--repeat', nargs='+', help='Repetir solo estas tomas, sin extensión')
    args = parser.parse_args()
    render(args.out, args.seed, args.repeat)
