"""Renderizar desde la raíz con python tools/dub.py RUTA_MODELOS [procesos]."""
import json, sys, subprocess, re
from pathlib import Path
from multiprocessing import Pool
import onnxruntime as rt
from kokoro_onnx import Kokoro
import numpy as np

# Voz principal, matiz, proporción del matiz y cadencia de la interpretación.
cast = {
    'Jefe de equipo': ('em_santa','bm_george',.34,.94),
    'Representante': ('em_alex','em_santa',.5,1.08),
    'Papá': ('em_santa', 'em_alex', .18, .98),
    'Yo': ('em_alex', 'ef_dora', .17, 1.03),
    'Inés': ('ef_dora', 'af_bella', .30, 1.09),
    'Cruz': ('ef_dora', 'em_alex', .26, 1.03),
    'Berto': ('em_santa', 'am_onyx', .31, 1.09),
    'Nico Weber': ('em_alex', 'bm_daniel', .32, 1.10),
    'Mamá': ('ef_dora', 'ff_siwis', .32, .94),
    'Ari': ('ef_dora', 'af_sarah', .35, 1.13),
    'Leo': ('em_alex', 'af_heart', .31, 1.07),
    'Alma': ('ef_dora', 'bf_emma', .26, 1.06),
    'Mara': ('ef_dora', 'af_kore', .37, .97),
    'Lía': ('ef_dora', 'if_sara', .36, 1.04),
    'Alexis': ('em_santa', 'ef_dora', .25, 1.04),
    'Dani': ('em_alex', 'am_echo', .28, .96),
    'Vega': ('ef_dora', 'bf_lily', .39, 1.01),
    'Noa': ('ef_dora', 'af_heart', .34, .94),
    'Piloto': ('ef_dora', 'af_sky', .27, .93),
    'Marta': ('ef_dora', 'em_santa', .15, 1.07),
}

junior = {
    'Yo': ('em_alex','ef_dora',.51,.97),
    'Inés': ('ef_dora','af_bella',.44,1.02),
    'Leo': ('em_alex','af_heart',.56,1.01),
    'Ari': ('ef_dora','af_sarah',.43,1.06),
    'Nico Weber': ('em_alex','if_sara',.43,1.02),
    'Lía': ('ef_dora','if_sara',.47,.98),
}

def init(directory):
    global model, styles
    opts=rt.SessionOptions()
    opts.intra_op_num_threads=2
    session=rt.InferenceSession(str(directory/'kokoro-v1.0.onnx'),opts,providers=['CPUExecutionProvider'])
    model=Kokoro.from_session(session,str(directory/'voices-v1.0.bin'))
    styles={(who,young): (model.get_voice_style(a)*(1-x)+model.get_voice_style(b)*x,speed)
            for young,roles in [(False,cast),(True,junior)] for who,(a,b,x,speed) in roles.items()}

def speak(take):
    path=Path(take['file'])
    style,speed=styles[take['who'],take['young']]
    text=take['text'].replace('MotoGP','Moto ge pe').replace('Moto2','Moto dos').replace('Moto3','Moto tres').replace('Apex Wear','Éipex Uér')
    text=re.sub(r'\bbox\b','bocs',text)
    samples,hz=model.create(text,voice=style,speed=speed,lang='es')
    assert np.isfinite(samples).all() and np.max(np.abs(samples))>.001 and len(samples)>hz*.15,take
    # Calibrar volumen antes de codificar, sin recortar los picos.
    samples*=min(.94/np.max(np.abs(samples)),.098/np.sqrt(np.mean(samples**2)))
    temp=path.with_suffix('.tmp.mp3')
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(hz),'-ac','1',
                    '-i','pipe:0','-af','apad=pad_dur=0.12','-c:a','libmp3lame','-b:a','56k',str(temp)],
                   input=samples.astype('<f4').tobytes(),check=True)
    temp.replace(path)

if __name__=='__main__':
    Path('assets/voces').mkdir(parents=True,exist_ok=True)
    takes=json.loads(subprocess.check_output(['node','tools/voice-lines.cjs']))
    todo=[t for t in takes if not Path(t['file']).is_file()]
    print(len(todo),'tomas pendientes',flush=True)
    if todo:
        with Pool(int(sys.argv[2]) if len(sys.argv)>2 else 2,init,(Path(sys.argv[1]),)) as pool:
            for i,_ in enumerate(pool.imap_unordered(speak,todo),1):
                if i%25==0 or i==len(todo):
                    print(i,'/',len(todo),flush=True)
