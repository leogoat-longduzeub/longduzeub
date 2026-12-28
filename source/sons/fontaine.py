# Refait commun/sons/bruits/fontaine.mp3 : huit notes de harpe égales, au passage de la souris sur un jeu. Mélodie originale.
# apt install fluidsynth fluid-soundfont-gm ffmpeg ; pip install numpy mido ; python fontaine.py
# Après un changement de son, changer aussi le nom du fichier : l'appli garde les anciens mp3 sur l'appareil.
import os, subprocess, tempfile, wave
import mido
import numpy as np

F = 44100; N = int(F * 2.4); t = np.arange(N) / F; R = np.random.default_rng(8)
D = tempfile.mkdtemp(); os.makedirs(D + "/w")
HAR, VIB, COR = 46, 11, 48                       # harpe, vibraphone, cordes
MELODIE, ECART = [69, 74, 78, 76, 73, 76, 81, 78], .15

def instrument(prog,notes,force=80,dur=2.6):
    m=mido.MidiFile(ticks_per_beat=1000);k=mido.MidiTrack();m.tracks.append(k);k.append(mido.MetaMessage('set_tempo',tempo=1000000));k.append(mido.Message('program_change',program=prog))
    for n in notes:k.append(mido.Message('note_on',note=n,velocity=force))
    for i,n in enumerate(notes):k.append(mido.Message('note_off',note=n,time=int(dur*1000) if i==0 else 0))
    b=f"{D}/w/x";m.save(b+".mid");subprocess.run(["fluidsynth","-ni","-q","-R","0","-C","0","-g","0.6","-r",str(F),"-F",b+".wav","/usr/share/sounds/sf2/FluidR3_GM.sf2",b+".mid"],check=True,capture_output=True)
    w=wave.open(b+".wav");x=np.frombuffer(w.readframes(w.getnframes()),"<i2").reshape(-1,2)/32768;a=np.nonzero(abs(x).max(1)>.002)[0][0];x=x[a:a+N];return np.vstack([x,np.zeros((N-len(x),2))])/abs(x).max()

def fondu(a,b,p=1.4): return (np.where(t<a,np.sin(np.pi*np.clip(t/a,0,1)/2)**2,np.cos(np.pi*np.clip((t-a)/(b-a),0,1)/2)**2)**p)[:,None]

def decale(x,s): n=int(s*F);return np.vstack([np.zeros((n,2)),x])[:N]

def doux(x,a): return x*np.clip(t/a,0,1)[:,None]**1.5      # enleve l'attaque du marteau

def coupe(x,bas,haut):
    q=np.fft.rfftfreq(N,1/F)[:,None];return np.fft.irfft(np.fft.rfft(x,axis=0)/np.sqrt(1+(q/haut)**4)/np.sqrt(1+(bas/np.maximum(q,1))**4),N,axis=0)

def salle(x,mel,long):
    n=int(F*long*5);k=np.arange(n)/F;r=R.normal(size=(n,2))*(np.exp(-k/long)*(1-np.exp(-k/.015)))[:,None];y=np.fft.irfft(np.fft.rfft(x,N+n,axis=0)*np.fft.rfft(r,N+n,axis=0),N+n,axis=0)[:N];y=coupe(y,300,6500);return x+mel*y*np.sqrt((x**2).sum()/(y**2).sum())

def echo(x,d,g): return x+g*decale(x[:,::-1],d)+g*g*decale(x,2*d)


def coup(n, g):  # une corde bien ronde : la harpe, son octave grave, un peu de vibraphone, un voile de cordes
    x = doux(instrument(HAR, [n], 68), .006) + .45 * doux(instrument(HAR, [n - 12], 55), .008) + .16 * doux(instrument(VIB, [n], 45), .02)
    return x * fondu(.012, .95, 1.1) * g + .10 * instrument(COR, [n - 12, n - 5], 45) * fondu(.16, .75)


R.normal(size=(16 * int(F * .20 * 5), 2))  # avance le hasard : c'est l'écho de la version choisie à l'oreille
y = sum(decale(coup(n, 1 - .05 * i), i * ECART) for i, n in enumerate(MELODIE))
y = coupe(salle(echo(y, .21, .16), .5, .20), 85, 5200) * np.clip((2.3 - t) / .4, 0, 1)[:, None]
y *= .10 / np.sqrt(np.convolve((y ** 2).mean(1), np.ones(1764) / 1764, "same")).max()
sortie = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../commun/sons/bruits/fontaine.mp3")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(F), "-ac", "2", "-i", "-", "-b:a", "160k", sortie],
               input=(y * 32767).astype("<i2").tobytes(), check=True)
