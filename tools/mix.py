"""Preparar las tomas del estudio para reproducción en el navegador."""
import argparse
import json
from pathlib import Path
import subprocess

import numpy as np
import pyloudnorm as pyln
import soundfile as sf
from scipy import signal

HZ = 24000
METER = pyln.Meter(HZ)
HP = signal.butter(2, 60, btype='highpass', fs=HZ, output='sos')
GAME = Path(__file__).resolve().parents[1]


def trim(audio):
    # Recortar la espera del sintetizador sin quitar las aspiraciones.
    frames = len(audio) // 240
    power = np.mean(audio[:frames*240].reshape(-1, 240)**2, axis=1)
    active = np.flatnonzero(power > max(power.max()*0.00006, 1.e-7))
    if len(active) < 8:
        raise ValueError('Toma sin voz')
    start = max(0, (active[0]-6)*240)
    end = min(len(audio), (active[-1]+10)*240)
    take = audio[start:end].copy()
    take[:120] *= np.linspace(0, 1, 120)
    take[-192:] *= np.linspace(1, 0, 192)
    return take


def master(take, source, output):
    audio, rate = sf.read(source)
    if rate != HZ or audio.ndim != 1 or not np.isfinite(audio).all():
        raise ValueError(source)
    audio = trim(signal.sosfilt(HP, audio))
    # La sonoridad se mide por frase para que una réplica suave siga siendo
    # inteligible al volver de la música o del motor.
    level = METER.integrated_loudness(np.pad(audio, (0, max(0, HZ//2-len(audio)))))
    audio *= min(10**((-19-level)/20), 1.12 / np.max(np.abs(audio)))
    effects = []
    if take['young'] and take['who'] == 'Yo':
        # Registro de preadolescente con un ritmo ligeramente más ágil.
        effects += ['asetrate=20880', 'aresample=24000', 'atempo=1.23']
    effects += ['apad=pad_dur=0.045', 'alimiter=limit=0.88:level=false:latency=true']
    tmp = output.with_suffix('.tmp.mp3')
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(HZ),
                    '-ac','1','-i','pipe:0','-af',','.join(effects),'-c:a','libmp3lame',
                    '-b:a','80k',str(tmp)],input=audio.astype('<f4').tobytes(),check=True)
    tmp.replace(output)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('root', type=Path)
    parser.add_argument('--partial', action='store_true')
    args = parser.parse_args()
    output_dir = args.root / 'mp3'
    output_dir.mkdir(exist_ok=True)
    catalogue = json.loads(subprocess.check_output(['node', GAME/'tools/voice-lines.cjs']))
    total = 0
    for take in catalogue:
        target = output_dir / Path(take['file']).name
        source = args.root / 'wav' / (target.stem+'.wav')
        if args.partial and not source.exists():
            continue
        if not target.is_file() or target.stat().st_mtime < max(source.stat().st_mtime, Path(__file__).stat().st_mtime):
            master(take, source, target)
        total += 1
    print(total, 'tomas mezcladas')
